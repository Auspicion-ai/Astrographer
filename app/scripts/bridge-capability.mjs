// scripts/bridge-capability.mjs — **THE CAPABILITY VERIFIER, AS ONE PURE FUNCTION.**
//
// WHY HERE, AND NOT IN `modules/`. The thing that presents this verifier is a **host-spawned script**, and the published
// contract says so in one sentence: a bridge "is a host-spawned script for the local arm, or an external process listening on
// `controlEndpoint`; **it is never a module**" (`docs/guides/capability-bridge.md:339-345`). `app/modules/` is this app's
// provident module tree — every directory there is a module manifest whose `entry`/`client` halves the host evaluates — so a
// non-module helper would be a category error in that tree, and a `.ts` file would need a build step and leave a COMPILED TWIN
// of the bytes that decide an authenticated request. This file is the same shape the repo already uses for a pure bridge rule
// (`scripts/bridge-admission.mjs`: extracted so the rule is "MEASURABLE twice"), and being plain ESM both the bridge script and
// the node-only battery import the SAME bytes, with no clock to stub.
//
// THE CONTRACT IT IMPLEMENTS (`docs/guides/capability-bridge.md`, `provident-electron@0.6.0`):
//   · the encoding (`:20-32`): `base64url-no-pad(canonicalJson(header)) + "." + base64url-no-pad(canonicalJson(claims))`, the
//     Ed25519 signature over the UTF-8 bytes of that string; canonical JSON = sorted keys, compact, no whitespace, `undefined`
//     dropped, non-finite numbers and lone surrogates refused; **`=` or any non-alphabet character is a refusal**, because
//     padding is a second spelling of the same bytes;
//   · the closed header `{alg:"Ed25519", kid}` and the closed 13-member claim set (`:34-62`; twelve of them mandatory — the
//     optional `sessionId` makes thirteen, never fourteen);
//   · the strict order (`:79-106`), size → shape → parse → header → version → key → signature → audience/scope → module →
//     time, refusing on the FIRST failure, with `alg` PINNED (never honoured from the token) and audience/scope compared
//     against the bridge's CONFIGURED values, never against anything the token asserts;
//   · the bounds (`:66-77`): TTL ≤ 300 000 ms, `exp > now` STRICT, `iat ≤ now + 30 000 ms`, raw token ≤ 8 192 UTF-8 bytes.
//
// WHAT IT DELIBERATELY DOES NOT DO.
//   · **No I/O, no clock, no logging, no state.** The time is the caller's `now` (injected, never read here); the ring and the
//     configured requirements arrive as arguments; nothing is written anywhere. Step 11 of the published order — the `jti`
//     replay cache and the retained revocations — is STATE the bridge holds across requests, so it belongs to the caller,
//     which consults it after an `ok`; this function is total and stateless on purpose, so a verifier can never be a place a
//     revocation is forgotten. Step 12 (invoke) is likewise the caller's.
//   · **Never the capability, never a claim.** A refusal is `{ok:false, refusal, step}`: a published name and the order number
//     that produced it. The token is not echoed, truncated or hashed into the answer, and the claims are not quoted — the log
//     line the bridge writes names `jti`/`kid`, and this function writes no log line at all (spec §4.5, SB-U-12).
//   · **No algorithm negotiation.** `alg` is compared to the pinned constant at step 4 and the signature is checked with
//     `verify(null, …)` — pure Ed25519, no digest parameter, nothing taken from the token's own header.
//   · **NOT the trailing PAD BITS of a base64url segment — accepted on purpose** (the one place this verifier is deliberately
//     less strict than a reader of `:30-32` might expect, and a ruling rather than an oversight). Base64url spends 6 bits per
//     character; the signature segment is 86 characters for 64 bytes, so its final character carries 2 significant bits and 4
//     **pad** bits — sixteen spellings decode to the very same 64 signature bytes, and only one of them is the canonical
//     encoder's. The host's own admission check for a base64url string is an alphabet test (`/^[A-Za-z0-9_-]*$/`, the installed
//     `main.mjs:12604`'s `base64url`, applied through `isValidBase64URL` at `:13616-13622`), not a re-encode, so it ACCEPTS that
//     variant: the host could legitimately issue it. Every claim, `jti` and authority is identical in it — the decoded bytes are
//     the same bytes — so a verifier that re-encoded the segments and refused the variant would be **stricter than the issuer**,
//     rejecting a capability the host minted for a reason the host would never learn. We therefore pin the acceptance with a row
//     (SB-CAP-20: the variant verifies and yields the SAME claims object) so the behaviour is CHOSEN, not accidental. What IS
//     enforced is the canonical JSON SPELLING inside each segment (step 3) — padding, `=`, and non-alphabet characters stay
//     refusals (step 2), because those are spellings the host's encoder never emits at all.
//
// REFUSAL NAMES are the page's own, one per arm it names: `size` (`:73`/step 1), `shape` (`:30-32`/step 2), `parse`
// (`:22-26`/step 3), `header` (`:89-90`/step 4), `version` (`:91`/step 5), `key` (`:92-93`/step 6), `signature`
// (`:94`/step 7), `audience` (`:95-97`/step 8, aud OR scope), `module` (`:97`/step 9), and the time arms (`:68-71`/step 10):
// `exp<=iat`, `ttl`, `expired`, `iat-skew`. Guide §7 (`:336-337`) gives the WIRE answer (a bare `401`); these are the arms of
// the sequence a bridge logs and a battery asserts.
import { createPublicKey, verify } from 'node:crypto'

/** The published contract bounds, in one place, so a caller cannot carry its own copy. */
export const CAPABILITY_BOUNDS = Object.freeze({ maxTtlMs: 300_000, maxSkewMs: 30_000, maxTokenBytes: 8_192 })

/** The one pinned algorithm (`:89-90`): a token naming anything else is refused at step 4, never negotiated. */
const PINNED_ALG = 'Ed25519'
/** The unpadded RFC 4648 §5 alphabet (`:30-32`): `+` requires at least one character, so it rejects `=` and every non-member. */
const BASE64URL = /^[A-Za-z0-9_-]+$/
const MODULE_NAME = /^[a-z][a-z0-9-]{0,63}$/
const JTI = /^[0-9a-f]{32}$/
const SESSION_ID = /^[A-Za-z0-9._:-]{1,128}$/
const ROLES = new Set(['guest', 'user', 'admin'])
const KINDS = new Set(['human', 'agent'])
const TRANSPORTS = new Set(['stdio', 'http', 'window'])
const HEADER_KEYS = new Set(['alg', 'kid'])
const CLAIM_KEYS = new Set(['v', 'aud', 'scope', 'sub', 'module', 'roles', 'kind', 'transport', 'sessionId', 'iat', 'exp', 'jti', 'kid'])
const REQUIRED_CLAIMS = ['v', 'aud', 'scope', 'sub', 'module', 'roles', 'kind', 'transport', 'iat', 'exp', 'jti', 'kid']
/** A lone surrogate is not a JSON string (`:24`): neither `JSON.stringify` nor the published canonicaliser may carry one. */
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/

/** The internal refusal signal — not exported, so a caller can only ever see `{ok:false, refusal, step}`. */
class Refusal extends Error {
  constructor(refusal, step) {
    super(refusal)
    this.refusal = refusal
    this.step = step
  }
}

/**
 * **CANONICAL JSON** (`:22-26`): object keys sorted, compact separators, UTF-8, no whitespace, `undefined` members dropped,
 * non-finite numbers and lone surrogates REFUSED (thrown, never written). Arrays keep their order — `roles` is a set a verifier
 * must not re-order, and its wire order is the host's, so sorting an array would be a second spelling of a signed value.
 *
 * Exported because the published vector is a conformance fixture (`:108-182`) and a battery must be able to re-derive its
 * segments and its policy digest from THIS implementation rather than from a private copy.
 */
export function canonicalJson(value) {
  if (value === null) return 'null'
  if (typeof value === 'string') return JSON.stringify(wellFormed(value))
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('canonicalJson: a non-finite number has no canonical JSON spelling')
    return JSON.stringify(value)
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (Array.isArray(value)) return `[${value.map((member) => canonicalJson(member)).join(',')}]`
  if (typeof value === 'object') {
    const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort()
    return `{${keys.map((key) => `${JSON.stringify(wellFormed(key))}:${canonicalJson(value[key])}`).join(',')}}`
  }
  throw new TypeError(`canonicalJson: ${typeof value} has no JSON spelling`)
}

function wellFormed(text) {
  if (LONE_SURROGATE.test(text)) throw new TypeError('canonicalJson: a lone surrogate is not a JSON string')
  return text
}

/**
 * **VERIFY A CAPABILITY.** Total: it answers, and never throws.
 *
 * `input` is `{token, publicKeys, now, requirements}`:
 *   · `token` — the value of `Authorization: Bearer <token>` WITHOUT the scheme (the bridge strips it; §4.1 of the unit spec);
 *   · `publicKeys` — the capability ring as the control channel provisioned it (`:251`): an array of
 *     `{kid, publicKey (SPKI PEM), notBefore?, notAfter?, overlapUntil?, retired?}`. The three instants are epoch MILLISECONDS
 *     here: the control channel parses the frame's ISO-8601 at its edge, so this function holds no date parsing;
 *   · `now` — the caller's clock, epoch milliseconds. Read nowhere else (`:70-71` are the only time predicates);
 *   · `requirements` — what the BRIDGE is configured with, never what the token asserts: `{audience, scope, allowedModules}`,
 *     plus optional `moduleHeader` when the caller wants the `X-Provident-Module` cross-check of step 9.
 *
 * Answers `{ok:true, claims, header}` or `{ok:false, refusal, step}` — the second carrying no part of the capability.
 */
export function verifyCapability(input) {
  const held = input !== null && typeof input === 'object' ? input : {}
  try {
    return { ok: true, ...decide(held) }
  } catch (error) {
    if (error instanceof Refusal) return { ok: false, refusal: error.refusal, step: error.step }
    // Unreachable by construction (every arm below converts its own throw into that arm's refusal), kept because TOTALITY is
    // the contract: a verifier that could throw is a request that hangs an authenticated call instead of refusing it.
    return { ok: false, refusal: 'parse', step: 3 }
  }
}

function decide(input) {
  const token = input.token

  // STEP 1 — SIZE, before any decode (`:73`, `:84`): the bound is on the RAW bytes, exact.
  if (typeof token !== 'string') throw new Refusal('shape', 2)
  if (Buffer.byteLength(token, 'utf8') > CAPABILITY_BOUNDS.maxTokenBytes) throw new Refusal('size', 1)

  // STEP 2 — SHAPE (`:85-86`): three non-empty unpadded-base64url segments; the 64-byte signature is 86 characters.
  const segments = token.split('.')
  if (segments.length !== 3) throw new Refusal('shape', 2)
  for (const segment of segments) if (!BASE64URL.test(segment)) throw new Refusal('shape', 2)
  const [headerSegment, claimsSegment, signatureSegment] = segments
  if (signatureSegment.length !== 86) throw new Refusal('shape', 2)

  // STEP 3 — PARSE, each segment as CANONICAL JSON (`:87-88`): invalid UTF-8, a duplicate key, an unknown key, a type the
  // closed set does not allow, a lone surrogate and a non-canonical SPELLING are all refused here — before any signature work,
  // so a payload written with different keys order or whitespace is a refusal, not a second valid encoding of one token.
  const header = readCanonical(headerSegment)
  const claims = readCanonical(claimsSegment)
  for (const key of Object.keys(header)) if (!HEADER_KEYS.has(key)) throw new Refusal('parse', 3)
  for (const key of Object.keys(claims)) if (!CLAIM_KEYS.has(key)) throw new Refusal('parse', 3)
  for (const key of REQUIRED_CLAIMS) if (claims[key] === undefined) throw new Refusal('parse', 3)
  if (!isText(claims.aud) || !isText(claims.scope) || !isText(claims.sub) || !isText(claims.kid)) throw new Refusal('parse', 3)
  if (typeof claims.module !== 'string' || !MODULE_NAME.test(claims.module)) throw new Refusal('parse', 3)
  if (!Array.isArray(claims.roles) || new Set(claims.roles).size !== claims.roles.length || claims.roles.some((role) => !ROLES.has(role))) throw new Refusal('parse', 3)
  if (!KINDS.has(claims.kind) || !TRANSPORTS.has(claims.transport)) throw new Refusal('parse', 3)
  if (claims.sessionId !== undefined && (typeof claims.sessionId !== 'string' || !SESSION_ID.test(claims.sessionId))) throw new Refusal('parse', 3)
  if (!Number.isInteger(claims.iat) || !Number.isInteger(claims.exp)) throw new Refusal('parse', 3)
  if (typeof claims.jti !== 'string' || !JTI.test(claims.jti)) throw new Refusal('parse', 3)

  // STEP 4 — HEADER (`:89-90`): exactly `{alg, kid}`, `alg` PINNED, and the header's kid IS the claims' kid.
  if (header.alg !== PINNED_ALG) throw new Refusal('header', 4)
  if (typeof header.kid !== 'string' || header.kid === '') throw new Refusal('header', 4)
  if (header.kid !== claims.kid) throw new Refusal('header', 4)

  // STEP 5 — VERSION (`:91`): the schema gate; any other value, including a future one, is refused.
  if (claims.v !== 1) throw new Refusal('version', 5)

  // STEP 6 — KEY (`:92-93`): the kid must be one the snapshot provisioned, live now — not retired, inside its
  // notBefore/notAfter window, and not past an overlap end. A key we cannot load or one that is not an Ed25519 public key is
  // the same answer: we do not hold a usable key for this kid.
  const ring = Array.isArray(input.publicKeys) ? input.publicKeys : []
  const entry = ring.find((candidate) => candidate !== null && typeof candidate === 'object' && candidate.kid === header.kid)
  if (entry === undefined) throw new Refusal('key', 6)
  const now = input.now
  if (entry.retired === true) throw new Refusal('key', 6)
  if (typeof entry.notBefore === 'number' && !(now >= entry.notBefore)) throw new Refusal('key', 6)
  if (typeof entry.notAfter === 'number' && !(now < entry.notAfter)) throw new Refusal('key', 6)
  if (typeof entry.overlapUntil === 'number' && !(now < entry.overlapUntil)) throw new Refusal('key', 6)
  let key = null
  try { key = createPublicKey(String(entry.publicKey ?? '')) } catch { throw new Refusal('key', 6) }
  if (key.asymmetricKeyType !== 'ed25519') throw new Refusal('key', 6)

  // STEP 7 — SIGNATURE (`:94`): Ed25519 over the exact UTF-8 signing input, `null` as the digest argument — no algorithm or
  // digest is ever taken from the token. NOTHING BELOW THIS LINE MAY BE READ AS EVIDENCE BEFORE IT PASSES.
  let signed = false
  try { signed = verify(null, Buffer.from(`${headerSegment}.${claimsSegment}`, 'utf8'), key, Buffer.from(signatureSegment, 'base64url')) } catch { signed = false }
  if (signed !== true) throw new Refusal('signature', 7)

  // STEP 8 — AUDIENCE / SCOPE, against the CONFIGURED values, never the token's own (`:95-97`).
  const requirements = input.requirements !== null && typeof input.requirements === 'object' ? input.requirements : {}
  if (claims.aud !== requirements.audience || claims.scope !== requirements.scope) throw new Refusal('audience', 8)

  // STEP 9 — MODULE (`:97`): the `X-Provident-Module` cross-check (a mangled-request check, never the identity) and then the
  // operator's allowlist, on the SIGNED claim — which is why this sits after the signature: an unsigned module name is not
  // evidence, and the allowlist must never be an oracle for an unauthenticated caller.
  const allowed = Array.isArray(requirements.allowedModules) ? requirements.allowedModules : []
  if (requirements.moduleHeader !== undefined && requirements.moduleHeader !== claims.module) throw new Refusal('module', 9)
  if (!allowed.includes(claims.module)) throw new Refusal('module', 9)

  // STEP 10 — TIME (`:68-71`, `:98`): positive lifetime, then the published maximum, then STRICT expiry, then the skew. An OLD
  // `iat` is not a failure of any of them — a token is good until its `exp`.
  if (!(claims.exp > claims.iat)) throw new Refusal('exp<=iat', 10)
  if (!(claims.exp - claims.iat <= CAPABILITY_BOUNDS.maxTtlMs)) throw new Refusal('ttl', 10)
  if (!(claims.exp > now)) throw new Refusal('expired', 10)
  if (!(claims.iat <= now + CAPABILITY_BOUNDS.maxSkewMs)) throw new Refusal('iat-skew', 10)

  return { claims, header: { alg: header.alg, kid: header.kid } }
}

/** A segment as an object, or step 3's refusal: invalid UTF-8, unparseable JSON, not an object, or not the CANONICAL spelling
 *  of what it decodes to (the check that makes unsorted keys, whitespace, escapes and duplicate keys one answer). **The base64url
 *  SPELLING of the bytes is not re-derived here** — a segment's trailing pad bits are accepted deliberately (see the header's
 *  "NOT the trailing PAD BITS" bullet and SB-CAP-20): the check below is on the JSON text, and `=`/non-alphabet stay step 2's. */
function readCanonical(segment) {
  const bytes = Buffer.from(segment, 'base64url')
  const text = bytes.toString('utf8')
  if (!Buffer.from(text, 'utf8').equals(bytes)) throw new Refusal('parse', 3)
  let parsed = null
  try { parsed = JSON.parse(text) } catch { throw new Refusal('parse', 3) }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Refusal('parse', 3)
  let canonical = null
  try { canonical = canonicalJson(parsed) } catch { throw new Refusal('parse', 3) }
  if (canonical !== text) throw new Refusal('parse', 3)
  return parsed
}

const isText = (value) => typeof value === 'string' && value.length >= 1 && value.length <= 128
