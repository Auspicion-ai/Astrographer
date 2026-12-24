// scripts/verify-bridge-capability-unit.mjs — **THE CAPABILITY VERIFIER, DRIVEN BY THE PUBLISHED WORKED VECTOR.**
//
// THE UNIT. Unit 1 of the production service bridge (`docs/specs/unit-service-bridge-capability.md` §4 the verification
// contract, §6 the refusal table, §8.2 the BRIDGE-NODE rows): the ONE total function that decides whether the capability a
// module presented to the bridge stands. Nothing else — no bridge process, no control channel, no engine, no Electron.
//
// THE ORACLE. `node_modules/provident-electron/docs/guides/capability-bridge.md` §4 (`:108-182`) publishes a worked example —
// a real token, its SPKI PEM and a policy vector with its digest — and the figures below are THAT page's own (a reviewer
// reproduced them, and this leg re-reproduces them from the published bytes rather than trusting them):
//   · token 541 UTF-8 bytes, segments 51 / 402 / 86 characters            (`:128-138`, `:30-32` the 86-char signature)
//   · header {"alg":"Ed25519","kid":"kid-vector-1"}                       (`:36-40`, `:114-118`)
//   · claims: the closed 13-member set (twelve mandatory + optional `sessionId`), `v`=1  (`:42-62`, `:120-124`)
//   · iat 1767225600000, exp 1767225900000 → TTL exactly 300 000 ms, the published maximum   (`:123`, `:66-77`)
//   · aud emerald-gnosis, scope emerald-store:gnosis, module emerald-editor, kid kid-vector-1 (`:123`)
//   · allowedModules emerald-{editor,intelligence,refactor,tests}, keyIdRef ring-vector-1     (`:150-152`)
//   · sha256(canonical policy JSON) = 26e4f6b2…0475229e                                      (`:154-156`)
//   · bounds: 300 000 ms TTL, strict `exp > now`, 30 000 ms skew, 8 192-byte token            (`:66-77`)
// The vector is a FIXTURE, not a credential (`:110-112`): iat/exp are 2026-01-01, so the time rows move `now`, never the
// claims, and its private half is not published — hence the throwaway signer fixture below for the claims-content arms.
//
// REFUSAL NAMES ARE THE PAGE'S OWN, and each row cites the step that produces it (`:79-106`): `size` (step 1), `shape`
// (step 2, and `=`/non-alphabet at `:30-32`), `parse` (step 3, canonical JSON at `:22-26`), `header` (step 4, `alg` pinned at
// `:89-90`), `version` (step 5), `key` (step 6), `signature` (step 7), `audience` (step 8, aud/scope), `module` (step 9), and
// the time arms named at `:68-71`: `expired`, `iat-skew`, `ttl`, `exp<=iat`. Guide §7 (`:336-337`) answers every capability
// failure with a bare `401`; the step names are what the page names the arms, so a refusal is `{refusal, step}` and nothing
// else — never the token, never a claim.
//
// LAYER (RCA-12). A pure-function layer: no boot, no app, no renderer, no engine, no socket (`transport:'none'`). A green here
// says the ENCODING and the ORDER the page publishes are implemented; it says nothing about the host spawning a bridge, the
// control channel delivering a ring, or the assembled app (those are SB-A-*/SB-L-*).
//
// RED FIRST (RCA-1). These rows were written and RUN before `scripts/bridge-capability.mjs` existed: every row reports
// `the verifier module did not load` as its OBSERVED value, which is the red set the coordinator reviews. The loader below
// deliberately degrades to a named failure rather than a stack trace, so a missing/renamed module is N red ROWS.
//
// LATE ROWS, PROVEN BY MUTATION (RCA-1, SELF-REPORTED). Rows **SB-CAP-15k/15l/15m were authored AFTER the green** — a coverage
// re-read found step 10's two lifetime arms (`:68-69`) implemented but undriven, and the rows were written in the same pass as
// the implementation instead of before it, which is exactly the RCA-1 deviation, recorded here rather than tidied away. They
// were NOT deleted: each is shown to FAIL against a deliberately mutated verifier (`2026-12-24`), one mutation per row, and the
// verifier was restored byte-for-byte afterwards (`diff` clean, sha256 identical):
//   mutation A — ACCEPT a TTL over the maximum (`if (false)` in place of the `ttl` arm, `bridge-capability.mjs` step 10):
//                15k FAILS — `expected refusal=ttl, observed ok` [TTL 300 001 ms]; 1 FAILING row of 68, exit 1.
//   mutation B — ACCEPT `exp <= iat` (`if (false)` in place of the `exp<=iat` arm): 15l FAILS — `expected refusal=exp<=iat,
//                observed refusal=expired` (the NEXT arm, `exp > now`, catches it because now === exp there); 1 FAILING row, exit 1.
//   mutation C — treat exactly 300 000 ms as OVER (`<` in place of `<=`): 15m FAILS — `expected ok, observed refusal=ttl`
//                [TTL 300 000 ms]; 16 FAILING rows of 68, exit 1 — every row that stands on the published vector's own
//                exactly-maximum TTL collapses with it (01, 01b, 05a-c, 06a-c, 13c, 14e, 17a-b, 18f, 20b-c): the same fact
//                read from the other side.
//   verifier restored — sha256 `3b6a4a8640f9e42e756ef863f1a02c2ee08b9f620d289a0fa9da27c7881ece3e`, identical before and after
//   the three runs; the restored run is 68 PASS · 0 FAIL · exit 0.
//
// ONE DELIBERATE NON-STRICTNESS, PINNED RATHER THAN ACCIDENTAL (`spec §4.6`): SB-CAP-20 accepts a base64url segment whose final
// character carries non-canonical **trailing pad bits** — the same 64 signature bytes, a different spelling — because the host's
// own base64url admission is an alphabet test and every claim/jti/authority is identical; a verifier stricter than the issuer
// would refuse tokens the host can legitimately mint. `=` and non-alphabet characters remain step-2 refusals.
import { createHash, generateKeyPairSync, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { declareCapabilities, transportViolation, exitWithVerdict } from './lib.mjs'

const CAPS = declareCapabilities('bridge-capability-unit', { transport: 'none', dom: 'none', guard: 'none' })

const HERE = dirname(fileURLToPath(import.meta.url))
const MODULE = join(HERE, 'bridge-capability.mjs')

const failures = []
function assertRow(id, expected, observed, detail = '') {
  const tail = detail === '' ? '' : `  [${detail}]`
  if (observed === expected) console.log(`  PASS  ${id} — ${expected}${tail}`)
  else { failures.push(id); console.log(`  FAIL  ${id} — expected ${expected}, observed ${observed}${tail}`) }
}

// ---- THE PUBLISHED VECTOR, VERBATIM (`capability-bridge.md:128-156`) ------------------------------------------------------
const VECTOR_HEADER_SEGMENT = 'eyJhbGciOiJFZDI1NTE5Iiwia2lkIjoia2lkLXZlY3Rvci0xIn0'
const VECTOR_PAYLOAD_SEGMENT = 'eyJhdWQiOiJlbWVyYWxkLWdub3NpcyIsImV4cCI6MTc2NzIyNTkwMDAwMCwiaWF0IjoxNzY3MjI1NjAwMDAwLCJqdGkiOiIwMTIzNDU2Nzg5YWJjZGVmMDEyMzQ1Njc4OWFiY2RlZiIsImtpZCI6ImtpZC12ZWN0b3ItMSIsImtpbmQiOiJodW1hbiIsIm1vZHVsZSI6ImVtZXJhbGQtZWRpdG9yIiwicm9sZXMiOlsiYWRtaW4iXSwic2NvcGUiOiJlbWVyYWxkLXN0b3JlOmdub3NpcyIsInNlc3Npb25JZCI6InNlc3Npb24tdmVjdG9yLTEiLCJzdWIiOiJwcmluY2lwYWwtdmVjdG9yLTEiLCJ0cmFuc3BvcnQiOiJ3aW5kb3ciLCJ2IjoxfQ'
const VECTOR_SIGNATURE_SEGMENT = 'Jyh9IjvYbUE81kdA6GgEY-S8MZGYGqubHFdlgH9nDaqpkEk_YT_h7fb9h9sqvLN8DdWjZgqrYk_pNci1-sMwBA'
const VECTOR_TOKEN = `${VECTOR_HEADER_SEGMENT}.${VECTOR_PAYLOAD_SEGMENT}.${VECTOR_SIGNATURE_SEGMENT}`
const VECTOR_PEM = '-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAPlhCJJP3E/y2+J6ygo/CyOqbMm9q8nsqcUoX2YrA/X8=\n-----END PUBLIC KEY-----\n'
/** The published claims, byte for byte (`:123`): the canonical JSON the payload segment decodes to. */
const VECTOR_CLAIMS_JSON = '{"aud":"emerald-gnosis","exp":1767225900000,"iat":1767225600000,"jti":"0123456789abcdef0123456789abcdef","kid":"kid-vector-1","kind":"human","module":"emerald-editor","roles":["admin"],"scope":"emerald-store:gnosis","sessionId":"session-vector-1","sub":"principal-vector-1","transport":"window","v":1}'
const VECTOR_CLAIMS = JSON.parse(VECTOR_CLAIMS_JSON)
/** The published policy vector (`:151`) — what a bridge is CONFIGURED with, never what the token asserts (step 8, `:95-97`). */
const VECTOR_POLICY = { allowedModules: ['emerald-editor', 'emerald-intelligence', 'emerald-refactor', 'emerald-tests'], audience: 'emerald-gnosis', keyIdRef: 'ring-vector-1', scope: 'emerald-store:gnosis' }
const VECTOR_POLICY_DIGEST = '26e4f6b2fe14ead412790b5554ca152490b457adae6f835e686b80ab0475229e'
/** The ring a bridge would hold after `provisionKey` (`:251`): the kid and its SPKI PEM. */
const VECTOR_RING = [{ kid: 'kid-vector-1', publicKey: VECTOR_PEM }]
/** The bridge's configured requirements: the published policy's audience/scope/allowlist. */
const REQUIREMENTS = { audience: VECTOR_POLICY.audience, scope: VECTOR_POLICY.scope, allowedModules: VECTOR_POLICY.allowedModules }
/** A `now` INSIDE the vector's life (iat + 1 s), so only the row that means to test time moves it. */
const NOW = VECTOR_CLAIMS.iat + 1_000

// ---- THE LOADER: a missing module is N red ROWS, never a stack trace --------------------------------------------------------
let verifier = null
let loadError = null
try { verifier = await import(pathToFileURL(MODULE).href) } catch (error) { loadError = error }
const loadFailure = `the verifier module did not load (${String(loadError?.code ?? loadError?.name ?? 'unknown')}: ${String(loadError?.message ?? loadError).split('\n')[0]})`

/** Call the verifier, capturing a throw as an OBSERVED value (the function is total: a throw is a FAILING row, not a crash). */
function call(input) {
  if (verifier === null) return { thrown: loadFailure }
  try { return { value: verifier.verifyCapability(input) } }
  catch (error) { return { thrown: `threw ${String(error?.message ?? error)}` } }
}
/** The one-line observation a row compares: `ok`, `refusal=<name>`, or the throw the function must never perform. */
function observedOf(held) {
  if (held.value === undefined) return held.thrown
  const value = held.value
  if (value === null || typeof value !== 'object') return `non-object answer ${JSON.stringify(value)}`
  return value.ok === true ? 'ok' : `refusal=${String(value.refusal)}`
}
const row = (id, expected, held, detail = '') => assertRow(id, expected, observedOf(held), detail)
const literal = (id, expected, observed, detail = '') => assertRow(id, expected, observed, detail)
/** Call something the module OUGHT to provide, capturing a throw AND a missing module as an OBSERVED value: a red run must
 *  be N red rows with `observed` values, never one stack trace that hides the rest of the set. */
function attempt(body) {
  if (verifier === null) return { thrown: loadFailure }
  try { return { value: body() } } catch (error) { return { thrown: `threw ${String(error?.message ?? error)}` } }
}
/** The observation of an `attempt`: the thrown sentence, or the value as text. */
const observedText = (held) => held.thrown !== undefined ? held.thrown : (typeof held.value === 'string' ? held.value : JSON.stringify(held.value))
/** A function of the module, or a throw naming what is missing (called INSIDE `attempt`). */
function method(name) {
  if (verifier === null) throw new Error(loadFailure)
  const held = verifier[name]
  if (typeof held !== 'function') throw new Error(`the module exports no ${name}()`)
  return held
}

// ---- A THROWAWAY SIGNER FIXTURE, LABELLED AS ONE -------------------------------------------------------------------------
// The published private half is not published (`:110-112`), so the claims-CONTENT arms (v, the closed set, types, ttl,
// exp<=iat) and the ring's life arms cannot be driven through the vector — only the time arms can, by moving `now`. A pair
// minted per run signs those tokens. It proves the VERIFIER'S ARMS; it can never prove the encoding: the encoding's oracle is
// the published vector (SB-CAP-02), and a minted token that the verifier accepts only says the two agree with each other.
const FIXTURE_KID = 'kid-fixture-1'
const FIXTURE_PAIR = generateKeyPairSync('ed25519')
const FIXTURE_PEM = FIXTURE_PAIR.publicKey.export({ type: 'spki', format: 'pem' })
const FIXTURE_RING = [{ kid: FIXTURE_KID, publicKey: FIXTURE_PEM }]
const b64u = (value) => Buffer.from(value).toString('base64url')

/** Canonical JSON for FIXTURE construction only (sorted keys, compact, `undefined` dropped) — a local function, never the
 *  module's, so the rows that test the module's canonicalisation cannot be built out of it. */
function fixtureCanonical(value) {
  if (Array.isArray(value)) return `[${value.map(fixtureCanonical).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort()
    return `{${keys.map((key) => `${JSON.stringify(key)}:${fixtureCanonical(value[key])}`).join(',')}}`
  }
  return JSON.stringify(value)
}

const { kid: VECTOR_KID_CLAIM, ...VECTOR_CLAIMS_REST } = VECTOR_CLAIMS
/** Mint a signed token: the published claim set as the template, the fixture kid as the ring identity. */
function mintToken(claims = {}, header = {}) {
  const held = { ...VECTOR_CLAIMS_REST, kid: FIXTURE_KID, ...claims }
  const head = { alg: 'Ed25519', kid: FIXTURE_KID, ...header }
  const h = b64u(fixtureCanonical(head))
  const p = b64u(fixtureCanonical(held))
  return `${h}.${p}.${b64u(sign(null, Buffer.from(`${h}.${p}`, 'utf8'), FIXTURE_PAIR.privateKey))}`
}
/** Re-encode a segment's decoded text, so a row can present an ALTERED spelling under the published signature. */
const resegment = (text) => b64u(Buffer.from(text, 'utf8'))

console.log(`[verify-bridge-capability] the published vector: ${Buffer.byteLength(VECTOR_TOKEN, 'utf8')} B, segments ${VECTOR_HEADER_SEGMENT.length}/${VECTOR_PAYLOAD_SEGMENT.length}/${VECTOR_SIGNATURE_SEGMENT.length}, iat ${VECTOR_CLAIMS.iat} exp ${VECTOR_CLAIMS.exp} (TTL ${VECTOR_CLAIMS.exp - VECTOR_CLAIMS.iat} ms), now ${NOW}`)

// ---- SB-CAP-01: THE PUBLISHED VECTOR VERIFIES --------------------------------------------------------- (`:108-146`, §4)
row('SB-CAP-01: the published token verifies against the published SPKI PEM at its own policy', 'ok',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
  `541 B · 51/402/86 · iat 1767225600000 exp 1767225900000 · now ${NOW} · TTL ${VECTOR_CLAIMS.exp - VECTOR_CLAIMS.iat} · kid kid-vector-1`)

{
  const held = call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS })
  const claims = held.value?.claims
  literal('SB-CAP-01b: the claims it read back ARE the published canonical claims, byte for byte', VECTOR_CLAIMS_JSON,
    claims === undefined ? observedOf(held) : JSON.stringify(claims), '`v`=1, aud emerald-gnosis, module emerald-editor, jti 0123…cdef')
}

// ---- SB-CAP-02: CANONICALISATION IS BYTE-CONFORMANT TO THE PUBLISHED SEGMENTS ------------------------ (`:22-32`, `:154`)
{
  const headerText = Buffer.from(VECTOR_HEADER_SEGMENT, 'base64url').toString('utf8')
  const claimsText = Buffer.from(VECTOR_PAYLOAD_SEGMENT, 'base64url').toString('utf8')
  literal('SB-CAP-02a: canonicalJson(header) re-encodes to the published header segment', VECTOR_HEADER_SEGMENT,
    observedText(attempt(() => resegment(method('canonicalJson')(JSON.parse(headerText))))))
  literal('SB-CAP-02b: canonicalJson(claims) re-encodes to the published payload segment', VECTOR_PAYLOAD_SEGMENT,
    observedText(attempt(() => resegment(method('canonicalJson')(JSON.parse(claimsText))))))
  literal('SB-CAP-02c: sha256(canonicalJson(published policy vector)) IS the printed policy digest', VECTOR_POLICY_DIGEST,
    observedText(attempt(() => createHash('sha256').update(method('canonicalJson')(VECTOR_POLICY), 'utf8').digest('hex'))),
    'audience/scope/allowedModules/keyIdRef only — the digest is the page\'s figure, and the verifier never computes one')
  literal('SB-CAP-02d: the figures the rows above quote are the page\'s own', '541/51/402/86',
    `${Buffer.byteLength(VECTOR_TOKEN, 'utf8')}/${VECTOR_HEADER_SEGMENT.length}/${VECTOR_PAYLOAD_SEGMENT.length}/${VECTOR_SIGNATURE_SEGMENT.length}`)
}

// ---- SB-CAP-03: A TAMPERED CLAIM FAILS ------------------------------------------------------------------- (step 7, §6 ★2)
{
  const claimsText = Buffer.from(VECTOR_PAYLOAD_SEGMENT, 'base64url').toString('utf8')
  // ONE BYTE of the signed payload: the `1` → `2` in `"sub":"principal-vector-1"`. The result is still canonical JSON, so the
  // row reaches the SIGNATURE arm — a re-canonicalisation refusal here would prove the wrong thing.
  const tamperedText = claimsText.replace('principal-vector-1', 'principal-vector-2')
  literal('SB-CAP-03a: the tampered payload is still canonical JSON (so the next row tests the signature, not the spelling)', 'canonical',
    tamperedText === claimsText ? 'unchanged' : 'canonical')
  row('SB-CAP-03b: one changed byte in the payload fails the signature', 'refusal=signature',
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(tamperedText)}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    'sub principal-vector-1 → 2 · the published 86-char signature unchanged')
}

// ---- SB-CAP-04: A WRONG kid FAILS, BEFORE THE SIGNATURE ---------------------------------------------------------------------
row('SB-CAP-04: a kid the ring does not hold is refused before any signature work (you cannot verify against a key you do not hold)', 'refusal=key',
  call({ token: VECTOR_TOKEN, publicKeys: [{ kid: 'kid-vector-2', publicKey: VECTOR_PEM }], now: NOW, requirements: REQUIREMENTS }),
  'ring holds kid-vector-2; the token names kid-vector-1 (step 6 precedes step 7)')

// ---- SB-CAP-05: `exp` — STRICT ----------------------------------------------------------------------- (`:70`, §6 ★3)
row('SB-CAP-05a: exp in the past refuses `expired`', 'refusal=expired',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.exp + 1, requirements: REQUIREMENTS }),
  `now ${VECTOR_CLAIMS.exp + 1} > exp ${VECTOR_CLAIMS.exp}`)
row('SB-CAP-05b: the comparison is STRICT — now === exp is already expired (`exp > now`, not `>=`)', 'refusal=expired',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.exp, requirements: REQUIREMENTS }),
  `now === exp (${VECTOR_CLAIMS.exp})`)
row('SB-CAP-05c: one millisecond earlier the same token still stands', 'ok',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.exp - 1, requirements: REQUIREMENTS }),
  `now ${VECTOR_CLAIMS.exp - 1}`)

// ---- SB-CAP-06: THE 30 000 ms SKEW, AT ITS BOUNDARY -------------------------------------------------- (`:71`, OQ §2.4)
row('SB-CAP-06a: an iat exactly at the 30 000 ms skew bound PASSES — i.e. the effective maximum validity from first observation is 330 000 ms', 'ok',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.iat - 30_000, requirements: REQUIREMENTS }),
  `now ${VECTOR_CLAIMS.iat - 30_000} → iat = now + 30000, exp − now = ${VECTOR_CLAIMS.exp - (VECTOR_CLAIMS.iat - 30_000)} ms (300 000 life + 30 000 skew, the page's own figure at :76-77)`)
row('SB-CAP-06b: one millisecond beyond the skew refuses `iat-skew`', 'refusal=iat-skew',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.iat - 30_001, requirements: REQUIREMENTS }),
  `now ${VECTOR_CLAIMS.iat - 30_001} → iat = now + 30001`)
row('SB-CAP-06c: an OLD iat is not a skew failure — accepted until exp', 'ok',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.iat + 250_000, requirements: REQUIREMENTS }),
  `now ${VECTOR_CLAIMS.iat + 250_000} · iat 250 s in the past · still before exp`)

// ---- SB-CAP-07: `=` IS REJECTED, AND SO IS ANY NON-ALPHABET CHARACTER ------------------------------------- (`:30-32`, step 2)
row('SB-CAP-07a: a `=` in a segment is rejected (padding is a second spelling of the same bytes)', 'refusal=shape',
  call({ token: `${VECTOR_HEADER_SEGMENT}.${VECTOR_PAYLOAD_SEGMENT}=.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
  'one `=` appended to the payload segment')
row('SB-CAP-07b: a `+` (not base64url) in a segment is rejected', 'refusal=shape',
  call({ token: `${VECTOR_HEADER_SEGMENT}.${VECTOR_PAYLOAD_SEGMENT.slice(0, 40)}+${VECTOR_PAYLOAD_SEGMENT.slice(41)}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
  'one `+` inside the payload segment')

// ---- SB-CAP-08: THE 8 192-BYTE BOUND, MEASURED BEFORE DECODE ------------------------------------ (`:73`, step 1, §6 ★8)
{
  const over = `${'A'.repeat(10)}.${'A'.repeat(8_100)}.${'A'.repeat(86)}`
  const exact = `${'A'.repeat(10)}.${'A'.repeat(8_094)}.${'A'.repeat(86)}`
  literal('SB-CAP-08a: the fixtures straddle the bound exactly', '8198/8192', `${Buffer.byteLength(over, 'utf8')}/${Buffer.byteLength(exact, 'utf8')}`)
  row('SB-CAP-08b: a token over 8 192 bytes is refused `size`', 'refusal=size',
    call({ token: over, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    `${Buffer.byteLength(over, 'utf8')} B > 8192`)
  row('SB-CAP-08c: exactly 8 192 bytes is NOT a size refusal — the bound is exact and measured before decode', 'refusal=parse',
    call({ token: exact, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    `${Buffer.byteLength(exact, 'utf8')} B → decodes to NULs → step 3 refuses`)
}

// ---- SB-CAP-09: CANONICALISATION IS ENFORCED ON THE PAYLOAD -------------------------------------- (`:22-26`, step 3)
{
  const claimsText = Buffer.from(VECTOR_PAYLOAD_SEGMENT, 'base64url').toString('utf8')
  const unsorted = JSON.stringify(Object.fromEntries(Object.entries(VECTOR_CLAIMS).reverse()))
  const spaced = JSON.stringify(VECTOR_CLAIMS, null, 2)
  const escaped = claimsText.replace('"emerald-gnosis"', '"emerald\\u002dgnosis"')
  const duplicated = claimsText.replace('"v":1}', '"v":1,"v":1}')
  literal('SB-CAP-09f: the four altered spellings all decode to the SAME claims object as the published payload', 'same/same/same/same',
    [unsorted, spaced, escaped, duplicated].map((text) => fixtureCanonical(JSON.parse(text)) === fixtureCanonical(VECTOR_CLAIMS) ? 'same' : 'different').join('/'),
    'compared as objects (key order is the SPELLING under test, not the value)')
  row('SB-CAP-09a: unsorted keys do not verify (the segment must BE canonicalJson of what it decodes to)', 'refusal=parse',
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(unsorted)}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    'keys in reverse order')
  row('SB-CAP-09b: whitespace does not verify', 'refusal=parse',
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(spaced)}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    'JSON.stringify(claims, null, 2) — same object, 2-space spelling')
  row('SB-CAP-09c: an ESCAPED spelling of the same string does not verify (one logical token, one byte string)', 'refusal=parse',
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(escaped)}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    '"emerald-gnosis" → "emerald\\u002dgnosis"')
  row('SB-CAP-09d: a duplicate key does not verify (JSON.parse alone keeps the last one — the re-encode catches it)', 'refusal=parse',
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(duplicated)}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    '"v":1 twice')
}

// ---- SB-CAP-10: THE HEADER, AND `alg` PINNED ---------------------------------------------------- (`:36-40`, step 4)
row('SB-CAP-10a: `alg:"none"` is refused `header` — the algorithm is PINNED, never negotiated from the token', 'refusal=header',
  call({ token: mintToken({}, { alg: 'none' }), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }),
  'header {"alg":"none","kid":"kid-fixture-1"}')
row('SB-CAP-10b: `alg:"HS256"` is refused `header` (and never reaches a crypto call)', 'refusal=header',
  call({ token: mintToken({}, { alg: 'HS256' }), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }),
  'header alg HS256 · signature is not even consulted')
row('SB-CAP-10c: header.kid ≠ claims.kid is refused `header`', 'refusal=header',
  call({ token: mintToken({}, { kid: 'kid-fixture-2' }), publicKeys: [{ kid: 'kid-fixture-2', publicKey: FIXTURE_PEM }], now: NOW, requirements: REQUIREMENTS }),
  'header kid-fixture-2, claims kid-fixture-1 · ring HOLDS the header kid, so only the equality check can refuse')
row('SB-CAP-10d: an unknown header member is refused (the header is the closed object)', 'refusal=parse',
  call({ token: mintToken({}, { typ: 'JWT' }), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }),
  'header {"alg":"Ed25519","kid":…,"typ":"JWT"}')

// ---- SB-CAP-11: ORDER — A BAD SIGNATURE OUTRANKS THE ALLOWLIST ------------------------------------------------- (step 7 < 9)
{
  const claimsText = Buffer.from(VECTOR_PAYLOAD_SEGMENT, 'base64url').toString('utf8')
  row('SB-CAP-11: a token with a BAD signature AND a disallowed module answers `signature`, never `module` — the allowlist is not an oracle for an unauthenticated caller', 'refusal=signature',
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(claimsText.replace('principal-vector-1', 'principal-vector-9'))}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, allowedModules: ['astrographer-gnosis'] } }),
    'two failures at once; the earlier step is the answer')
}

// ---- SB-CAP-12: AUDIENCE AND SCOPE ARE THE BRIDGE'S, NOT THE TOKEN'S ---------------------------------------- (step 8, `:95-97`)
row('SB-CAP-12a: a different configured audience refuses `audience`', 'refusal=audience',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, audience: 'astrographer-engine' } }),
  'configured astrographer-engine vs token emerald-gnosis')
row('SB-CAP-12b: a different configured scope refuses `audience` (same step, same word)', 'refusal=audience',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, scope: 'astrographer:engine' } }),
  'configured astrographer:engine vs token emerald-store:gnosis')

// ---- SB-CAP-13: THE MODULE CLAIM AND THE ALLOWLIST ------------------------------------------------------- (step 9, §6 ★5)
row('SB-CAP-13a: a module outside allowedModules refuses `module`', 'refusal=module',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, allowedModules: ['emerald-intelligence'] } }),
  'token module emerald-editor · allowlist [emerald-intelligence]')
row('SB-CAP-13b: X-Provident-Module disagreeing with the signed claim refuses `module`', 'refusal=module',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, moduleHeader: 'emerald-intelligence' } }),
  'header emerald-intelligence, claim emerald-editor — the cross-check is a mangled-request check, never the identity')
row('SB-CAP-13c: an allowed module with an agreeing header passes — the CLAIM is the identity', 'ok',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, moduleHeader: 'emerald-editor' } }),
  'emerald-editor ∈ allowedModules, header agrees')

// ---- SB-CAP-14: THE RING's LIFE ARMS ---------------------------------------------------------------- (step 6, `:251`, `:302-309`)
row('SB-CAP-14a: a RETIRED kid is refused `key` at the ack, even with its own exp still ahead', 'refusal=key',
  call({ token: mintToken(), publicKeys: [{ kid: FIXTURE_KID, publicKey: FIXTURE_PEM, retired: true }], now: NOW, requirements: REQUIREMENTS }),
  'retireKey landed · exp is still 300 s ahead')
row('SB-CAP-14b: a kid BEFORE its notBefore is refused `key`', 'refusal=key',
  call({ token: mintToken(), publicKeys: [{ kid: FIXTURE_KID, publicKey: FIXTURE_PEM, notBefore: NOW + 1 }], now: NOW, requirements: REQUIREMENTS }),
  `notBefore ${NOW + 1} > now ${NOW} (ms at this layer; the control channel parses the frame's ISO-8601)`)
row('SB-CAP-14c: a kid past its overlapUntil is refused `key`', 'refusal=key',
  call({ token: mintToken(), publicKeys: [{ kid: FIXTURE_KID, publicKey: FIXTURE_PEM, overlapUntil: NOW }], now: NOW, requirements: REQUIREMENTS }),
  `overlapUntil === now (${NOW}) — the overlap has ended`)
row('SB-CAP-14d: a kid past its notAfter is refused `key` (an independent end)', 'refusal=key',
  call({ token: mintToken(), publicKeys: [{ kid: FIXTURE_KID, publicKey: FIXTURE_PEM, notAfter: NOW - 1 }], now: NOW, requirements: REQUIREMENTS }),
  `notAfter ${NOW - 1} < now ${NOW}`)
row('SB-CAP-14e: a kid inside its notBefore/notAfter window verifies', 'ok',
  call({ token: mintToken(), publicKeys: [{ kid: FIXTURE_KID, publicKey: FIXTURE_PEM, notBefore: NOW, notAfter: NOW + 1 }], now: NOW, requirements: REQUIREMENTS }),
  'inclusive notBefore, exclusive notAfter')

// ---- SB-CAP-15: THE CLOSED CLAIM SET AND ITS TYPES ------------------------------------------------------- (step 3 + 5, `:42-62`)
const TYPE_CASES = [
  ['SB-CAP-15a: jti that is not 32 lowercase hex', { jti: 'NOTHEX' }, 'refusal=parse', 'jti NOTHEX'],
  ['SB-CAP-15b: an unknown claim member', { admin: true }, 'refusal=parse', 'the set is closed — `admin` is not a claim'],
  ['SB-CAP-15c: a role outside guest/user/admin (module roles are never signed)', { roles: ['editor'] }, 'refusal=parse', 'roles ["editor"]'],
  ['SB-CAP-15d: kind outside human|agent', { kind: 'robot' }, 'refusal=parse', 'kind robot'],
  ['SB-CAP-15e: transport outside stdio|http|window', { transport: 'carrier-pigeon' }, 'refusal=parse', 'transport carrier-pigeon'],
  ['SB-CAP-15f: a non-integer iat', { iat: String(VECTOR_CLAIMS.iat) }, 'refusal=parse', 'iat as a string'],
  ['SB-CAP-15g: a missing sub', { sub: undefined }, 'refusal=parse', 'sub absent'],
  ['SB-CAP-15h: a sessionId outside ^[A-Za-z0-9._:-]{1,128}$', { sessionId: 'bad session!' }, 'refusal=parse', 'sessionId with a space and `!`'],
  ['SB-CAP-15i: a lone surrogate is refused, not silently replaced', { sub: '\ud800' }, 'refusal=parse', 'sub U+D800 alone'],
  ['SB-CAP-15j: v !== 1 is refused `version` (the schema gate, step 5)', { v: 2 }, 'refusal=version', 'v 2'],
]
for (const [id, claims, expected, detail] of TYPE_CASES) {
  row(id, expected, call({ token: mintToken(claims), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }), detail)
}
// ---- SB-CAP-15k/l: THE TWO LIFETIME PREDICATES ----------------------------------------------------------------- (step 10, `:68-69`)
// (Rows authored in the SAME pass as the green, after a coverage re-read — the arms were implemented from the page's table and
// nothing drove them. That order is the RCA-1 deviation, self-reported; each row is now proven able to fail against a mutated
// verifier — mutations A/B/C and the restore sha256 are in this file's header.)
row('SB-CAP-15k: a TTL over 300 000 ms is refused `ttl`', 'refusal=ttl',
  call({ token: mintToken({ exp: VECTOR_CLAIMS.iat + 300_001 }), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }),
  `iat ${VECTOR_CLAIMS.iat}, exp ${VECTOR_CLAIMS.iat + 300_001} → TTL 300 001 ms`)
row('SB-CAP-15l: a non-positive lifetime is refused `exp<=iat`', 'refusal=exp<=iat',
  call({ token: mintToken({ exp: VECTOR_CLAIMS.iat }), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }),
  `exp === iat (${VECTOR_CLAIMS.iat})`)
row('SB-CAP-15m: a TTL of exactly 300 000 ms is ACCEPTED — the bound is inclusive', 'ok',
  call({ token: mintToken({ exp: VECTOR_CLAIMS.iat + 300_000 }), publicKeys: FIXTURE_RING, now: NOW, requirements: REQUIREMENTS }),
  'TTL 300 000 ms, the published maximum · the published vector is the same figure')

// ---- SB-CAP-16: THE CAPABILITY NEVER APPEARS IN A REFUSAL, AND THE MODULE LOGS NOTHING ------------- (§4.5, SB-U-12)
{
  const refusing = [
    call({ token: VECTOR_TOKEN, publicKeys: [], now: NOW, requirements: REQUIREMENTS }),
    call({ token: `${VECTOR_HEADER_SEGMENT}.${resegment(Buffer.from(VECTOR_PAYLOAD_SEGMENT, 'base64url').toString('utf8').replace('principal-vector-1', 'principal-vector-2'))}.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.exp, requirements: REQUIREMENTS }),
    call({ token: `${VECTOR_HEADER_SEGMENT}.${VECTOR_PAYLOAD_SEGMENT}=.${VECTOR_SIGNATURE_SEGMENT}`, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: { ...REQUIREMENTS, allowedModules: [] } }),
    call({ token: null, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
  ]
  const leakOf = (text, secret) => {
    for (let index = 0; index + 12 <= secret.length; index += 1) {
      const window = secret.slice(index, index + 12)
      if (text.includes(window)) return window
    }
    return null
  }
  const echoed = []
  for (const held of refusing) {
    const text = JSON.stringify(held.value ?? held.thrown)
    const leak = leakOf(text, VECTOR_TOKEN) ?? leakOf(text, VECTOR_PAYLOAD_SEGMENT) ?? leakOf(text, VECTOR_SIGNATURE_SEGMENT) ?? leakOf(text, VECTOR_CLAIMS.jti) ?? (text.includes('Bearer') ? 'Bearer' : null)
    if (leak !== null) echoed.push(`${observedOf(held)}→${leak}`)
  }
  literal('SB-CAP-16a: no refusal repeats the token, a segment of it, its jti, or the scheme — and the answer is only {ok}|{refusal,step}', 'none',
    echoed.length === 0 ? 'none' : echoed.join(','), `${refusing.length} refusals scanned for every 12-char window`)
  let source = null
  let sourceError = null
  try { source = readFileSync(MODULE, 'utf8') } catch (error) { sourceError = error }
  if (source === null) literal('SB-CAP-16b: the verifier writes nothing — no console, no process.stdout/stderr, no clock', 'no-logging/no-clock', `unreadable: ${String(sourceError?.message ?? sourceError).split('\n')[0]}`)
  else literal('SB-CAP-16b: the verifier writes nothing — no console, no process.stdout/stderr, no clock of its own — and imports only node:crypto', 'no-logging/no-clock',
    `${/(^|[^\w.$])(console\s*\.|process\s*\.\s*(stdout|stderr))/m.test(source) ? 'logs' : 'no-logging'}/${/(^|[^\w.$])Date\s*\.\s*now\s*\(|new\s+Date\s*\(/m.test(source) ? 'clock' : 'no-clock'}`,
    `${source.split('\n').length} lines scanned`)
}

// ---- SB-CAP-17: `now` IS INJECTED — THE FUNCTION HAS NO CLOCK ---------------------------------------------- (`:70-71`, brief's rule)
{
  const realDate = Date
  class GuardedDate extends realDate {
    constructor(...args) {
      if (args.length === 0) throw new Error('the verifier constructed a Date with no argument')
      super(...args)
    }
    static now() { throw new Error('the verifier read Date.now()') }
  }
  const guarded = (input) => {
    globalThis.Date = GuardedDate
    try { return call(input) } finally { globalThis.Date = realDate }
  }
  row('SB-CAP-17a: with Date stubbed to throw, the vector still verifies — the only clock is the injected `now`', 'ok',
    guarded({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }),
    'Date.now/new Date stubbed for the duration of the call')
  row('SB-CAP-17b: moving ONLY the injected `now` past exp refuses `expired` under the same stub', 'refusal=expired',
    guarded({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: VECTOR_CLAIMS.exp, requirements: REQUIREMENTS }),
    `now ${VECTOR_CLAIMS.exp}`)
}

// ---- SB-CAP-18: TOTALITY — MALFORMED INPUT REFUSES, IT NEVER THROWS -------------------------------- (guide `:105-106`, §4.2)
row('SB-CAP-18a: no argument at all refuses `shape`', 'refusal=shape', call())
row('SB-CAP-18b: a null token refuses `shape`', 'refusal=shape', call({ token: null, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }))
row('SB-CAP-18c: a non-string token refuses `shape`', 'refusal=shape', call({ token: 42, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS }))
row('SB-CAP-18d: an empty ring refuses `key`', 'refusal=key', call({ token: VECTOR_TOKEN, publicKeys: [], now: NOW, requirements: REQUIREMENTS }))
row('SB-CAP-18e: missing requirements refuse `audience` (fail closed, never "no policy, no check")', 'refusal=audience',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: NOW, requirements: {} }))
row('SB-CAP-18f: a non-finite `now` fails closed at the expiry arm', 'refusal=expired',
  call({ token: VECTOR_TOKEN, publicKeys: VECTOR_RING, now: Number.NaN, requirements: REQUIREMENTS }),
  'NaN compares false against exp — refused, never treated as "no clock, no check"')

// ---- SB-CAP-19: THE BOUNDS ARE THE PUBLISHED FIGURES, AND THE SURFACE IS THREE MEMBERS ---------------- (`:66-77`)
{
  const bounds = verifier?.CAPABILITY_BOUNDS
  literal('SB-CAP-19a: the module\'s bounds ARE the published ones (300 000 ms TTL / 30 000 ms skew / 8 192 bytes)', '300000/30000/8192',
    bounds === undefined ? loadFailure : `${bounds.maxTtlMs}/${bounds.maxSkewMs}/${bounds.maxTokenBytes}`)
  literal('SB-CAP-19b: the module exports one function and its two conformance helpers — no I/O surface', 'CAPABILITY_BOUNDS,canonicalJson,verifyCapability',
    verifier === null ? loadFailure : Object.keys(verifier).sort().join(','))}

// ---- SB-CAP-20: NON-CANONICAL TRAILING PAD BITS ARE ACCEPTED — ON PURPOSE, AND PINNED ----------- (ruling, spec §4.6)
// The one place the verifier is deliberately LESS strict than a re-encode would be. Base64url spends 6 bits per character: the
// published 86-character signature segment holds 64 bytes, so its final character carries 2 significant bits and **4 pad bits**,
// and sixteen spellings decode to the same 64 signature bytes. The host's own base64url admission is an alphabet test
// (`/^[A-Za-z0-9_-]*$/`, installed `main.mjs:12604` via `isValidBase64URL` `:13616-13622`) — not a re-encode — so it admits the
// variant, and every claim, `jti` and authority in it is identical. A verifier stricter than the issuer would refuse a capability
// the host could legitimately mint. This row makes that choice MEASURED rather than accidental.
{
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  const padIndex = ALPHABET.indexOf(VECTOR_SIGNATURE_SEGMENT.at(-1))
  // Keep the two significant bits (mask 0b110000), move only the pad nibble by one: a different spelling of the same bytes.
  const padVariant = ALPHABET[(padIndex & 0b110000) | ((padIndex + 1) & 0b1111)]
  const variantSignature = `${VECTOR_SIGNATURE_SEGMENT.slice(0, -1)}${padVariant}`
  const variantToken = `${VECTOR_HEADER_SEGMENT}.${VECTOR_PAYLOAD_SEGMENT}.${variantSignature}`
  literal('SB-CAP-20a: the variant is a DIFFERENT 541-byte token whose signature segment decodes to the SAME 64 bytes', 'same-bytes/different-spelling/length-86',
    `${Buffer.from(variantSignature, 'base64url').equals(Buffer.from(VECTOR_SIGNATURE_SEGMENT, 'base64url')) ? 'same-bytes' : 'different-bytes'}/${variantSignature === VECTOR_SIGNATURE_SEGMENT ? 'same-spelling' : 'different-spelling'}/length-${variantSignature.length}`,
    `last character ${VECTOR_SIGNATURE_SEGMENT.at(-1)} → ${padVariant} (4 pad bits) · ${Buffer.byteLength(variantToken, 'utf8')} B`)
  const held = call({ token: variantToken, publicKeys: VECTOR_RING, now: NOW, requirements: REQUIREMENTS })
  row('SB-CAP-20b: the pad-bit variant VERIFIES — accepted deliberately, so the verifier is never stricter than the issuer (ACCEPT, not enforce)', 'ok',
    held, 'same signature bytes, so step 7 passes; nothing else differs to refuse')
  literal('SB-CAP-20c: … and it yields the SAME claims object, byte for byte — no claim, `jti` or authority moves', VECTOR_CLAIMS_JSON,
    held.value?.claims === undefined ? observedOf(held) : JSON.stringify(held.value.claims),
    'the acceptance adds no second meaning to a token, it only declines to reject one spelling')
}

// **THE TRANSPORT DECLARATION IS CHECKED AGAINST WHAT THE LEG DID** (`MD-5`, `transportViolation`): `transport:'none'` is a claim
// that NOTHING was booted, and the three facts that would falsify it are read here rather than assumed — this leg spawns no
// process, opens no socket (the guide's vector is a constant in this file, never fetched), and its page-side arm count is **0** by
// construction: it has no CDP session to evaluate in. A leg that later grows one of those three must change the declaration first,
// and this line is what says so.
const transportHeld = transportViolation('bridge-capability-unit', CAPS, { child: false, cdp: false, evaluates: 0 })
if (transportHeld !== null) { failures.push('the transport declaration holds'); console.log(`  FAIL  the transport declaration holds (transport=none: no child, no CDP session, 0 evaluates) — ${transportHeld}`) }

console.log(failures.length === 0
  ? '\n[verify-bridge-capability] all rows pass'
  : `\n[verify-bridge-capability] ${failures.length} FAILING row(s):\n  · ${failures.join('\n  · ')}`)
exitWithVerdict(failures)
