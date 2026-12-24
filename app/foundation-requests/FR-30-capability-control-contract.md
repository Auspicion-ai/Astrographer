# FR-30 — A consumer cannot implement a host-capability BRIDGE from the published documentation: the capability ENCODING, the key-distribution/rotation story and the control-frame GRAMMAR exist only in the shipped bundle

**Filed:** `2026-12-23`.
**Defect:** **none — a capability/documentation gap, not a misbehaviour.** Nothing here contradicts a published sentence; the missing
thing is the sentence. No `app/DEFECTS.md` row is raised by this filing (and this pass writes no tracker other than the four
named in the dispatch).
**Consumer:** `docs/specs/unit-service-bridge-capability.md` — the app's production service-bridge unit, whose §7 OQ-1/OQ-2/OQ-3 are
this filing's source — and **every** consumer of the `auth:'host-capability'` model, because the mode's verifier *is* the bridge
(`app/node_modules/provident-electron/docs/guides/services.md:130-132`).
**Priority:** **P1** — the model publishes a request side (a closed `capability:{audience,scope,keyIdRef}` request, an operator
snapshot, a per-call token) whose **only** consumer is a verifier nobody can write from the documentation. Until this lands the mode
is declarable and un-consumable, and this app's bridge unit is **BLOCKED-ON-UPSTREAM**.
⟨**RE-READ `2026-12-24` — THIS FILING'S ASKS LANDED AND THE INSTALLED PACKAGE IS NOW `0.6.0`.** `BLOCKED-ON-UPSTREAM` is the
FILING's state, not today's: (a)–(f) are answered from the published guides (five of six ADDRESSED in `0.5.1`, the sixth — rotation —
ADDRESSED as a runtime in `0.6.0`, PARTIAL only in that the trigger is published on `services.md:195-197` and not on
`capability-bridge.md` §6.3). `0.6.0` was ADOPTED from the published pack (sha256
`92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries, 1,795,588 B, `gitHead` `e13be2f0`; installed
`0.6.0`; composed at `app/runtime/main/main.mjs:34272`; double gate `1923 s`/`1650 s`, 18 legs, 17 green both), so the guide
citations in this file are the installed tree's too. **What is NOT closed here: the CONSUMER — the bridge unit is still not built,
`D-116` still live on our path, and its rotation half's acceptance rows B1–B3 are OURS and UNRUN** (driven as far as this app allows
`2026-12-24`: the trigger answers `capability-control-unavailable` because no service here declares capability mode — FR-31 §8.7).⟩

## Citation convention (read this before the tables)

- **`services.md` / `modules.md`** = `app/node_modules/provident-electron/docs/guides/{services,modules}.md` on the **installed
  `provident-electron@0.5.0`** (`package.json` version `0.5.0`; `dist/main/main.mjs` sha256
  `bffc19652a29cf449e469987f5bbab4f4c96a9f0e62000cbe85263ff7b487b01`). **A guide citation is the published contract.**
- **`main.mjs`** = `app/node_modules/provident-electron/dist/main/main.mjs` on the same install. Every citation into it is marked
  **`BUNDLE-READ — not the contract`**: it is a reading of the shipped implementation, it may change in any patch release, and it is
  **not** what a consumer may implement against. Where a bundle reading is the *only* source for a fact, that is the finding, not a
  substitution.
- Every "today" claim below carries a `file:line`. Nothing is invented; the section-7 questions stay questions.

---

## 1. The use case

The architect decided (`2026-12-23`) that this app will build a **production bridge** on the capability model: the host signs a
per-call Ed25519 capability from the live invocation handle, the bridge verifies it, the bridge holds the engine's own transport
credential and forwards. The unit is specified — `docs/specs/unit-service-bridge-capability.md` (committed `ab53d7f`) — and
**not one line of it can be written from the documentation**, because a bridge must answer three questions before its first
statement and the guides answer none of them:

1. **What bytes do I verify?** Without the signing input, a bridge can decode a token and has nothing to check a signature over.
2. **Where does the verifying key come from, and how does a rotation reach me?** Without a channel, a bridge cannot verify anything
   even once it knows the bytes.
3. **What do I read on fd3 and what must I write on fd4?** Without the frame grammar, a bridge cannot complete the handshake that
   delivers the key ring it needs for (2).

The three are one blocker with three faces: (1) names the bytes, (2) names the key, (3) names the channel that carries (2). This
request asks that the contract be **published** — not that the implementation change.

## 2. The current behaviour, with citations

### 2.1 Fact one — the capability encoding is a bundle detail, not a published one

**What is published** is one sentence and three header names:

| Fact | Published where |
| --- | --- |
| "the host signs a short-lived Ed25519 capability per service request from the live invocation, and the **bridge verifies it**" | `services.md:130-132` |
| the transport headers are `Authorization: Bearer <token>`, `X-Provident-Module`, `X-Provident-Correlation` (audit-only) | `services.md:187-189` |
| the bridge's own `401` is the answer (`code: 401`) | `services.md:189` |
| `keyIdRef` is "the stable ring id the digest covers"; kids are rotated inside it | `services.md:172-175` |

**What is NOT published anywhere in `docs/guides/*`** — and exists **only** in the shipped bundle
(**`BUNDLE-READ — not the contract`** in every row):

| Wire fact | Bundle-only evidence |
| --- | --- |
| the signing input is `base64url(canonicalJson(header)) + "." + base64url(canonicalJson(claims))`; the token is that string `+ "." + base64url(signature)` (Ed25519 signature over the UTF-8 bytes of the signing input) | `main.mjs:37569-37574` |
| "canonical JSON" = object keys sorted, `undefined` members dropped, non-finite numbers refused | `main.mjs:37529-37549` |
| base64url **without padding**, alphabet `A–Z a–z 0–9 - _` (a hand-rolled encoder, not `Buffer.toString('base64url')`) | `main.mjs:37550-37568` |
| the token's own header segment is exactly `{ alg: "Ed25519", kid }` | `main.mjs:39816` |
| `v` is minted as `1`; the claim set is `v, aud, scope, sub, module, roles[], kind, transport, sessionId? (omitted when absent), iat, exp, jti, kid`; `roles` normalised to `guest`/`user`/`admin` in that order, `[]` for an agent, `["guest"]` for a human with no role | `main.mjs:39814-39831`, `:37586-37589` |
| bounds: TTL `≤ 300000` ms, clock skew `iat ≤ now + 30000` ms, token `≤ 8192` bytes | `main.mjs:37522-37524`, enforced `:37631-37640`, `:39806-39807`, `:39836-39837` |
| the time rules — `exp > iat`, `exp - iat ≤ TTL`, `exp > now`, `iat ≤ now + skew`, with the named problems `iat`/`exp`/`exp<=iat`/`ttl`/`expired`/`iat-skew` — are one shared checker, used by the host's capability minting **and** its `controlAuth` minting | `main.mjs:37631-37640` |
| **the host never verifies a capability.** The only `verify()` call in the whole main bundle checks the **bridge's** hello signature on the external arm (`provident-control-hello.<service>.<connNonce>` against `bridgePublicKeys[]`) | `main.mjs:40338-40355` |

**And there is no receiving-side counterpart even in the bundle.** Every row above is *minting* code, and the last one is decisive: the
bundle mints capabilities and **never verifies one** — its single `verify()` (the external-arm hello check, `:40338-40355`) verifies
the bridge's identity, not a capability. Nothing anywhere in it checks `v`, `typ`, `sub`, `roles` or even a capability's signature
against a presented token, because **the verifier is the bridge, and the bridge does not exist in the bundle** (`services.md:130-132`).
So the claims above are what the host *writes*; **no published or shipped artefact says what a verifier must *require*** — which is a
larger hole than a missing paragraph: there is no reference implementation of the verification anywhere.

**Stated plainly: a bridge written from the guides alone is impossible.** The one published sentence names a verification ("the
bridge verifies it") and publishes **none** of the bytes, none of the bounds and none of the claims that verification is over. A
reader who wants to know what a valid capability looks like today has to read `app/node_modules/provident-electron/dist/main/main.mjs`
— a **minified 57 k-line bundle** — and then decide, on their own authority, that a `dist/` artefact is a contract. That decision is
exactly what `docs/specs/unit-service-bridge-capability.md` §9.1 refuses to make, and it is the reason this app's bridge is on hold.

*(One precision, because the rest of this section is precise: the guide **does** name the header that carries the token —
`Authorization: Bearer <token>`, `services.md:187-189`. What it does not name is the token's own three-segment syntax and its
`{alg,kid}` header segment. A bridge author who read "Authorization: Bearer <token>" and stopped would have a token they cannot
parse.)*

### 2.2 Fact two — how a bridge is given the verifying key, and how a rotation reaches it

**What is published:** the operator's file carries the keys — `capabilityPolicies._control.<service>.controlPublicKeys[]` with
`kid`/`publicKey`/`notBefore` (`services.md:154-160` in the JSON sample, `:172-175` in prose) — and the manifest's request names
`keyIdRef` (`services.md:176-193`, the `capability:{audience,scope,keyIdRef}` sample at `:138-140`). The capability ring is
"host-only in memory" and "a kid is provisioned/overlapped/retired over the live control channel" (`services.md:172-175`).

**What is NOT published is the channel by which any of that reaches the bridge at spawn.** The readings
(**`BUNDLE-READ — not the contract`**) close the easy answers one by one:

| Candidate channel | Reading | Verdict |
| --- | --- | --- |
| the **spawn environment** | the child's env is built from `RESERVED_ENV` + `lifecycle.env` + `PORT` only (`main.mjs:40437-40446`); no key, no path, no service id | carries no key |
| the **argv** | `args` is `lifecycle.args` with `{PORT}` substituted (`main.mjs:40447-40448`); the consumer authors it, so it carries no host key | carries no key |
| the **control snapshot** | `sendSnapshot` is sent **after** `controlAuth` has been acked (`main.mjs:40282-40316`; the call is at `:40373`, after `channel.start()` at `:40368-40369`) — but `controlAuth` is the frame the key would have authenticated (`services.md:182-186`) | arrives too late to authorise the handshake it would be needed for |

**The three candidate answers, none of them stated anywhere:**

1. **The bridge reads the operator's file itself** (`<userData>/provident-services.json`) and takes `controlPublicKeys[]` from
   `_control.<service>` at boot. Nothing passes it the `<userData>` path — the env list above carries none — so it would have to
   guess one.
2. **The operator provisions a second copy of the key out of band** for the bridge, e.g. through `lifecycle.env`. That channel
   exists, but the env is inside the effective-config digest (`main.mjs:39468-39482`), so every rotation becomes a **re-approval
   event** — which contradicts the guide's own "rotating kids inside it needs no re-approval" (`services.md:172-175`) read at the
   control-key tier.
3. **`controlAuth` is not meant to be verified on the local arm at all** — the anonymity of the fd3 pipe is the authentication — and
   `controlPublicKeys[]` is meaningful only for the external loopback arm (`services.md:179-186`, the `bridgePublicKeys[]`
   direction). The asymmetry is real: the external arm's *other* direction is documented (the host verifies the bridge's
   `bridgePublicKeys[]` identity, `services.md:181-186`), and nothing says the reverse is required on either arm.

**We cannot tell which**, and the difference is not cosmetic: candidate 1 needs a path nobody passes, candidate 2 re-approves on
every rotation, candidate 3 tells a bridge to skip a verification step the guide's prose appears to require.

### 2.3 Fact three — the control channel's frame grammar

**What is published** (`services.md:179-186`, complete):

- the spawned bridge reads JSON-line frames on **fd3** and writes acks on **fd4** (stdout/stderr remain log-only pipes);
- the bridge opens with `controlHello {connNonce}` (and, on the external arm, `{bridgeKid, bridgeSignature}`);
- the host answers `controlAuth` — "a signed control capability bound to that nonce";
- only then is "the full policy/key/revocation snapshot" re-sent, "each frame acked in `seq` order";
- the bridge identity's signature is Ed25519 over `provident-control-hello.<service>.<connNonce>`, base64url-no-pad;
- a restart is new pipes, a new nonce, a new `controlAuth` and a fresh snapshot.

**What is NOT published** — and is again bundle-only (**`BUNDLE-READ — not the contract`**):

| Grammar member | Bundle-only evidence |
| --- | --- |
| the snapshot's five ops, named **nowhere** in the guide: `policyUpdate`, `provisionKey`, `overlapKey`, `retireKey`, `revoke` | `main.mjs:40282-40316` (the host's own `send` calls) |
| `policyUpdate`'s fields: `{policyDigest, audience, scope, allowedModules[], keyIdRef}` | `main.mjs:40286-40294` |
| `provisionKey`'s fields: `{kid, alg:"Ed25519", publicKey (SPKI PEM), notBefore (ISO), notAfter? (ISO)}` | `main.mjs:40296-40304` |
| `revoke`'s fields: `{subject:{kind,value}, at, retainUntil, reason?}` | `main.mjs:40307-40315` |
| the **ack** shape: `{seq, applied, error?}` — `seq` an integer `≥ 1`, `applied` a boolean, `error` a non-empty string when present; an ack for an unknown seq is a resync, not a success | `main.mjs:39939-39955` |
| the inbound dispatch: a frame with `op:"controlHello"` is a hello, a frame with `seq` and no `op` is an ack, a frame with `seq` and `applied` is an ack, **anything else** is `control-malformed` | `main.mjs:40007-40010` |
| the frame bound: **65 536 bytes**, over which the channel reports `control-oversize`; the read buffer is cut at twice that | `main.mjs:37525`, enforced `:39998`, `:40021`, `:40030` |
| the failure vocabulary the bridge must expect: `control-hello-timeout`, `control-auth-timeout`, `control-hello-duplicate`, `control-hello-malformed`, `control-bridge-unauthenticated`, `control-malformed`, `control-oversize`, `control-resync-required`, `control-auth-unavailable:<reason>`, `control-auth-refused:<reason>` | `main.mjs:39958-40010` |
| `controlAuth` is itself a `{seq, op:"controlAuth", capability}` frame — i.e. the host's own first outbound frame is **not** a snapshot op and carries the same `seq` discipline | `main.mjs:39990-39991` |

**A bridge cannot be written from the guide alone.** It knows there is "a snapshot" and "acks in `seq` order" and nothing else: not
one field name, not one op name, not the ack's shape, not the bound, not which frame means what.

### 2.4 Three smaller items the same contract should settle

**(i) The complete refusal-name set for capabilities.** The guide publishes **six** reasons for `approval-required`
(`services.md:167-169`): `policy-missing`, `policy-digest`, `module-not-allowed`, `policy-mismatch`, `control-key`,
`control-endpoint`. The bundle yields **five more**, none of them in any guide (**`BUNDLE-READ — not the contract`**):
`policy-request` and `policy-malformed` (`main.mjs:39446-39450`), `capability-service-conflict` (a refusal, `:40699`),
`capability-control-unavailable` (a refusal at `:40707`, `:40746`, `:40854`, and a fail reason at `:40537`, `:40562`, `:40599`,
`:40616`, `:40687`, `:40692`), and `service-capability-refused` (the host's log line at `:41472`). A consumer that maps refusals by
name — `docs/specs/unit-service-bridge-capability.md` §6 does exactly that — needs the whole set, and today it cannot have it.

**(ii) Is `mode:'remote'` + `auth:'host-capability'` admissible *without* `capture`?** The guide is **silent**: its remote arm is
documented for the plain service door only (`services.md:85-99`), and §8 never says whether the external control arm combines with
the capability mode. The bundle **admits it** — capability mode sets `external = mode !== "local"`, and the gate is a non-empty
`controlPublicKeys[]` plus, for the external arm, a `controlEndpoint` **and** a non-empty `bridgePublicKeys[]`, else
`control-endpoint` (`main.mjs:39440`, `:39456-39457`) — which is a fact a consumer discovers only by reading the bundle.

**(iii) May a bridge be a module (`handler(args, invocation)`), or must it be a host-spawned script?** **Our reading says script**,
and every step of that reading is bundle-side (**`BUNDLE-READ — not the contract`**): capability mode needs a `lifecycle` for the
local arm (`main.mjs:39423`); the control channel is `child.stdio[3]`/`[4]` of a **spawned child** (`main.mjs:40451-40458`,
`:40534-40565`, and the guide's own "the **spawned** bridge reads JSON-line frames on fd3", `services.md:179-180`); and a module's
main half has neither an inherited fd3/fd4 nor a listen surface — the service door is egress-only (`modules.md:622-634`) and
`handler(args, invocation)` is the **caller-side** form (`modules.md:646-655`). **The guide never says it**, and "a module with a
`lifecycle`" is not a shape the docs rule out.

## 3. The requested contract

Six deliverables. Each is a publication, not an implementation change; the consumer will implement against whichever shape the
foundation publishes.

- **(a) Publish the capability encoding.** The exact signed bytes (canonicalisation rules included), the header segment, the complete
  claim set with each claim's semantics, the bounds (TTL, skew, size) as **contract values**, and a **worked example** — a header,
  a claim set, the signing input string and a verifying recipe a bridge can follow step by step. State whether the format *is* a
  compact JWS or merely resembles one, and what `alg` is allowed to be.
- **(b) Publish the control-frame grammar.** Every op (`policyUpdate`, `provisionKey`, `overlapKey`, `retireKey`, `revoke`, hello,
  auth, ack), every field with its type and encoding, the ack shape and what `applied:false` obliges, the size bound, the ordering
  rules (what may the host send before the auth ack; what must the bridge do with an out-of-order or duplicate `seq`), and the
  channel's failure vocabulary with each name's disposition.
- **(c) Publish the key-distribution and rotation story for a bridge.** Where the verifying key(s) come from **at spawn** (one of
  §2.2's three, named), what `keyIdRef` selects (the ring, not the kid — and where a bridge sees it), and what a bridge must do
  across `overlapKey` → `retireKey` and across `revoke`, including whether a retired kid refuses an already-issued token and, if so,
  from which instant.
- **(d) Publish the complete refusal-name set** for the capability mode and the control channel — the guide's six plus the bundle's
  five — with each name's meaning and the layer that emits it.
- **(e) Answer the bridge-is-a-script-or-module question.** One sentence: a bridge must be a host-spawned script (and then the fd3/fd4
  requirement follows), or a bridge may be a module (and then the control channel's carrier needs publishing).
- **(f) Answer the `mode:'remote'` question.** Whether the external control arm combines with `auth:'host-capability'`, what it
  requires of the bridge (`controlEndpoint`, `bridgePublicKeys[]`, the hello's `bridgeKid`/`bridgeSignature`), and whether `capture`
  is admissible beside it.

## 4. Acceptance rows

Rows A1–A3 are the architect's, and each is **testable without reading the bundle**, by an author who has read only
`docs/guides/*`.

- **A1 — a bridge can be written from the guides alone.** From the guide text and (a)'s worked example, an implementer who has never
  opened `dist/main/main.mjs` writes a verifier that accepts a capability the host mints and refuses each of: a one-byte-mutated
  signing input; a padded base64url segment; a token over the published size bound; an `aud`/`scope` that is not the snapshot's; a
  `kid` not in the provisioned set; `exp <= now`; `iat` beyond the published skew; `exp - iat` beyond the published TTL.
  **Measurement:** the verifier is written from the guides in a session whose transcript contains no `main.mjs` citation.
- **A2 — a rotation takes effect on the NEXT request.** After `provisionKey` of a new kid and `retireKey` of the old, the **next**
  capability minted is signed by the new kid and verifies; a capability signed by the retired kid is refused from the instant (c)
  names. No host restart, no re-approval, no app rebuild.
- **A3 — a revocation takes effect on the NEXT request.** After `revoke {subject, at, retainUntil}` for a session (or a module), the
  **next** capability carrying that subject is refused, while a capability for a different subject still verifies — in the same
  connection, without a restart.
- **A4 — the frame grammar is sufficient.** A bridge written from (b) completes `controlHello → controlAuth → snapshot` and acks in
  `seq` order; a frame of `bound + 1` bytes is refused with the published name, and (b) states whether the connection survives it.
- **A5 — the key arrives.** A bridge started by the host obtains its verifying key(s) by exactly the step (c) names, and by no
  other — no `<userData>` path guess, no hand-provisioned copy, no reading of the operator's file.
- **A6 — the refusal set is closed.** Every refusal the mode or the channel can emit appears in (d), and a bridge can map each to a
  status/answer without an unnamed fall-through.
- **A7 — the shape question is answered.** (e) and (f) each answer in one sentence, so the unit's `§7 OQ-6` (script or module) and
  `OQ-5` (`mode:'remote'`) close without an inference.

## 5. Security notes

- **Publishing the encoding does not weaken it; a loose verifier does.** The signature covers exact bytes, so the publication must
  state the **strict** rules with the same prominence as the shape: the padding-free base64url (a verifier that accepts padding
  accepts a second spelling of the same token), the pinned `alg` (a verifier that honours a token-supplied `alg` has the classic
  JWS confusion bug), the kid-before-signature order (you cannot verify against a key you do not hold), and `aud`/`scope` equality
  against the **operator's** snapshot rather than against the token's own `aud` (self-asserted audience is no audience). Publishing
  the shape without the strictness would manufacture permissive bridges.
- **No secret is in the request.** Everything asked for is public data: signing input rules, claim names, bounds, frame grammar,
  key *distribution*. The private halves stay where the guide already puts them — the control key's private half sealed in the vault
  as `control:<kid>` (`services.md:172-175`) and the capability ring "host-only in memory" (same). Nothing here asks for a private
  key, a sealed value, or a token's `jti` history.
- **A worked example is a test vector, not a credential.** The example in (a) should carry a throwaway key and a past `exp`, so it
  cannot be replayed — and the publication should say so, or consumers will paste it into production.
- **If the fd3 pipe is the authentication (§2.2 candidate 3), say so plainly.** A bridge author who assumes the pipe authenticates
  will skip `controlAuth` verification; a bridge author who assumes it does not will build a key-distribution story nobody asked for.
  Either way the answer is load-bearing, and leaving it implicit invites both mistakes at once.
- **The refusal set is a security surface.** (d) exists so a consumer can distinguish *unauthenticated* (`401`) from *not permitted*
  (`403`) from *misconfigured* (`approval-required` reasons) without inventing a mapping — the exact mistake
  `docs/specs/unit-service-bridge-capability.md` §4.3 has to work around today.

## 6. Compatibility

- **Additive documentation only.** Nothing requested here changes a byte, a default, a wire format or a file. The five ops, the ack
  shape, the bounds and the claim set already exist and already work; the ask is that they be **published** so a consumer may treat
  them as a contract.
- **No package is patched from this side** (`AGENTS.md` item 7). `app/node_modules/provident-electron/` and `../Provident-Electron/`
  are read-only here; this document is a request, and the bundle citations in §2 are evidence of *where a reader currently has to
  go*, not a specification this app will implement against.
- **This app's state until it lands:** the **direct spawn stays**, with `capture` exactly as it is today
  (`app/profile-engine/provident-services.json:3-19`; `app/modules/astrographer-gnosis/index.ts:3132-3157`). **No bridge exists**, no
  declaration changes, and **`D-116` remains live** on this path (a manifest `capture` the operator cannot redirect). The unit's spec
  is `docs/specs/unit-service-bridge-capability.md` (**Status: `BLOCKED-ON-UPSTREAM (FR-30)`**); its rows (`SB-U-*`, `SB-A-*`,
  `SB-L-*`) are authored and unrun.
  ⟨**RE-READ `2026-12-24`**: that Status is the filing's; the spec now reads **`UNBLOCKED`** on both halves, with the rotation half
  annotated **`FIXED UPSTREAM (0.6.0, FR-31) — acceptance B1–B3 OURS`**. Its rows are still **authored and unrun**, and the
  `0.6.0` acceptance leg ran only what this app can reach (FR-29 A4 green; B1–B3 parked — FR-31 §8.7).⟩
- **A version-pinned bundle reading is NOT the alternative.** `docs/specs/unit-service-bridge-capability.md` §9.1/§11 PAD-2 records
  the option and refuses it without an explicit architect ruling: implementing an unpublished format means every patch release can
  break the bridge silently, and the consumer would hold a second authority over a value the host owns.

## 7. Open questions for the foundation

1. **Is the capability a compact JWS (RFC 7515) or a private format that resembles one?** It has three dot-separated base64url-no-pad
   segments and an `{alg, kid}` header. If it is JWS, say so and cite; if not, say what `alg`/`typ` mean here and what a verifier must
   refuse.
2. **Which claim subset may a bridge check without breaking a future host?** A bridge that checks `roles` or `kind` will refuse a
   valid capability the day the host adds a role or a kind. Which claims are the verifier's business, and which are the bridge's to
   ignore?
3. **Does `keyIdRef` appear in the token, or only in the policy?** The minted claim set carries `kid` and no `keyIdRef`
   (**`BUNDLE-READ — not the contract`**, `main.mjs:39817-39831`), so what is `keyIdRef` to a verifier — a selection the *host* made,
   or something the bridge must confirm?
4. **On `retireKey`, from which instant is a retired kid refused** — at the retire ack, or at that key's `notAfter`? And may an
   already-accepted capability be honoured for the rest of its TTL, or must the bridge re-check on every request? The guide's
   "rotating kids inside it needs no re-approval" (`services.md:172-175`) implies an overlap window whose bounds are not stated.
5. **Is `controlAuth` verification required on the local arm?** If the fd3 pipe authenticates, say so; if not, name the channel that
   delivers `controlPublicKeys[]` before the handshake (§2.2).
6. **Is `mode:'remote'` + `auth:'host-capability'` a supported combination**, and if so what does the bridge owe the loopback control
   endpoint beyond presenting `bridgeKid`/`bridgeSignature` at `controlHello`?
7. **May a bridge be a module** (`handler(args, invocation)`) rather than a host-spawned script? Our reading is script (§2.4(iii)),
   and we would rather be told we are wrong than ship an inference.
8. **Will the refusal-name set be published as a closed list**, so a consumer's mapping is testable against it rather than against a
   bundle revision?

---

**Nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` was touched.** No module, test or script was
edited by this filing; the only writes are this document and the four tracker/cross-reference edits named in the dispatch.

---

## 8. ADDRESSED `2026-12-23` in `provident-electron@0.5.1` — five of the six deliverables close against the published guide, and the ROTATION half has no trigger (D-132)

**⟨CLOSING SECTION — written `2026-12-23` after `0.5.1` was installed. Everything above this line is kept as filed.⟩**

**The publication.** `0.5.1` ships a new guide page, `node_modules/provident-electron/docs/guides/capability-bridge.md` (**352 lines**,
the fifth page under `docs/guides/` and covered by the `files[]` entry that already ships that directory). It is a **documentation-only patch** — *"It adds no wire
format: every rule below is the shipped one"* (`capability-bridge.md:8-10`) — and it answers §3's six deliverables as follows.
**Every citation below is into that page on the installed `0.5.1`**; the `BUNDLE-READ` citations in §2 stay as filed and are no longer
the only source for any of them.

| §3 deliverable | Verdict | The guide's own words, with the lines |
| --- | --- | --- |
| **(a) the capability encoding** | **ADDRESSED** | canonical JSON `:22-26`; base64url-no-pad and the `=` refusal `:28-32`; the closed header `{"alg":"Ed25519","kid"}` `:36-40` and the closed thirteen-claim table `:42-62`; the bounds as **contract values** `:64-77` (300 000 ms lifetime, 30 000 ms skew, 8 192-byte token, 65 536-byte frame, effective maximum 330 000 ms `:76-77`); the strict twelve-step order `:79-106`; and the **worked vector** — header/claims `:114-124`, the three base64url segments and the signing input `:126-138`, the SPKI verifying key `:140-146`, the policy vector and its digest `sha256 = 26e4f6b2…5229e` `:148-156`, and a Node recipe `:161-182`. §7 OQ-1 is answered in one sentence at `:9-10` (**"It is not RFC 7515 compact JWS"**) and OQ-2 at `:103-106` (`sub`/`roles`/`kind`/`transport`/`sessionId` are **policy inputs, not mandatory rejection predicates**; `v` is the schema gate) |
| **(b) the control-frame grammar** | **ADDRESSED** | the two transports, fd3/fd4 vs the loopback socket `:188-194`, the 65 536-byte line bound with **+1 refused** and "a line over the bound closes the channel" `:193-194`; `controlHello`/`controlAuth`/ack with `seq` **starting at 1 for `controlAuth`** `:196-241`; the control capability's closed claim set `:226-238`; the five-op table `policyUpdate`/`provisionKey`/`overlapKey`/`retireKey`/`revoke` with every field `:248-254`; the ack `{"seq","applied","error"?}` `:245-246`; the **resync ordering rule** — duplicate ack idempotent, gap/out-of-order/unknown-seq is a resync that closes and re-hellos `:256-258`; `applied:false` fails the host closed `:260-262`; the closed failure vocabulary `:266-278` |
| **(c) key distribution and rotation, as a contract** | **ADDRESSED AS A CONTRACT — and see THE GAP below** | the ring arrives **as `provisionKey` frames on the authenticated snapshot** `:287-289`; **no key from env, argv or `<userData>`** — *"a bridge must not read `<userData>/provident-services.json` to find them"* `:284-286`; `keyIdRef` is **not a token claim**, it is the stable **ring** id and a kid rotation inside it needs no re-approval `:295-300` (OQ-3 answered); `provisionKey`/`overlapKey`/`retireKey` semantics `:304-309`, with **`retireKey` biting at the ack** — a token under the retired kid is refused after it *"even if its own `exp` is still in the future"*, while *"a request already authenticated before the ack may finish; the next request is re-verified"* (OQ-4 answered); `revoke` `:310-313` with the subject mapping and the 330 000 ms retain floor; the `jti` replay/revocation cache `:313` |
| **(d) the complete refusal-name set** | **ADDRESSED — the eleven** | §7 `:319-337`. Approval/start (host, `state: approval-required` or a start refusal): `policy-request`, `policy-malformed`, `policy-missing`, `policy-digest`, `module-not-allowed`, `policy-mismatch`, `control-key`, `control-endpoint`, `capability-service-conflict`, `capability-control-unavailable` — **ten**, with the host log/event name for a refused capability start, `service-capability-refused`, as the **eleventh** `:324-327`. §2.4(i)'s five bundle-only names are all four-plus-one of these. The service-door set `:329-332` (**thirteen** names), "control channel: §5.4's closed list" `:334`, and the bridge's own answer `401` for **any** capability failure `:336-337` (OQ-8 answered) complete the layered set. §6's table maps each by layer |
| **(e) a bridge is a script or a module** | **ADDRESSED** | `:341-345`: *"A bridge is a host-spawned script for the local arm, or an external process listening on `controlEndpoint`; **it is never a module**"* — the module's `handler(args, invocation)` is the caller-side form and has neither fd3/fd4 nor a listen surface. §2.4(iii)'s inference is now the published sentence (OQ-6 answered) |
| **(f) `mode:'remote'` + `auth:'host-capability'`** | **ADDRESSED** | `:347-352`: **supported**, requiring the operator entry enabled/approved, a non-empty `controlPublicKeys[]`, and for the external arm a `controlEndpoint` **and** a non-empty `bridgePublicKeys[]`, else `approval-required` with `control-key`/`control-endpoint`; `bridgeKid`/`bridgeSignature` at `controlHello` and `controlAuth` verification `:351-352`. **`capture` and the operator's vault `auth` are mutually exclusive with the capability mode** — *"admission refuses the conflict; there is no precedence"* `:349-351`, which documents `D-116` as intended behaviour rather than a defect (OQ-5 answered) |

**THE ACCEPTANCE ROWS, MEASURED AGAINST THE PUBLISHED TEXT.**

- **A1 — a bridge can be written from the guides alone: YES.** The reviewer reproduced **both** published vectors without reading
  `dist/main/main.mjs`: the Ed25519 signature at `:131` over the signing input `:129-130` against the SPKI key `:140-146`, and the
  policy digest `26e4f6b2fe14ead412790b5554ca152490b457adae6f835e686b80ab0475229e` (`:155`) over the canonical policy (`:151`). The
  encoding, the order, the bounds, the key selection and the answer shape all come from the page.
- **A2 — a rotation takes effect on the NEXT request: NO.** The **contract** says it does (`:304-309`, `:315-317`) and the **runtime**
  never initiates one. See THE GAP.
- **A3 — a revocation takes effect on the NEXT request: YES, IN THE RUNTIME.** `revoke` is implemented and reachable — the client
  handle's `revoke: (subject, reason) => revokeRuntime(service, subject, reason)` at `main.mjs:40760` (`:40768` is the `release` path's own
  `revokeRuntime(…, "module-released")`; `:56704` is the session-change hook that revokes an ended session's subject — **not an IPC
  path**) — and
  the guide publishes the bite (`:310-313`). It is **not exercised by this app** (no capability declaration, so no bridge, so
  nothing to revoke); the row is a reading of the shipped surface, not a run.
- **A4/A5/A6/A7** — answered by (b), (c), (d) and (e)+(f) respectively; each is a publication, and each is now a citation rather than
  an inference.

**THE GAP — the rotation path has no trigger, so `overlapKey`/`retireKey` cannot be exercised by ANY consumer (`D-132`).** This is the
one deliverable that closes as *published but unreachable*. The guide states the rotation contract (`:302-317`) and asks a bridge to
implement the receiving half; nothing in `0.5.1` ever **initiates** one:

- `rotateRuntime` — the only function that would provision a fresh kid and overlap the older — is defined at **`main.mjs:40852`** and
  the client handle exposes it as `rotate` at **`:40759`**, and **neither has a caller**: `grep -n "rotateRuntime" main.mjs` answers
  exactly those two lines, and `.rotate(` appears in **no** file of `dist/main/main.mjs`, `dist/renderer/renderer.js` or
  `dist/main/preload.cjs`.
- The panel's capability write surface — `provident:services:capability` (**`main.mjs:57095`**) — accepts exactly **`approve`**
  (`:57122`) and **`provision-control-key`** (`:57104`), and refuses anything else with *"the action is approve or
  provision-control-key"* (`:57140`). A **control** key is not a **ring kid**: the ring is what a bridge verifies requests with, and
  nothing provisions into it.

**So a handler can be written and cannot be exercised.** The guide does not say whether rotation is meant to be operator-driven (a
panel action that does not exist), automatic (a host policy with no trigger either), or simply unimplemented in this line — and the
difference decides whether A2 is "blocked on a missing panel member" or "blocked on the feature". Filed as **`D-132`
(`app/DEFECTS.md`), OPEN / UPSTREAM**, with the two readings that would separate them.

**TWO NITS, RECORDED SO THE NEXT CONSUMER DOES NOT INHERIT THEM.**

1. **The recipe's parser is weaker than the page's own rule.** `:87-88` requires a verifier to *"reject duplicate keys… `JSON.parse`
   alone does not reject duplicate keys; use a parser or pre-scan that does"* — and the Node recipe then calls **`JSON.parse`** on both
   segments (`:174-175`) with no pre-scan. The recipe verifies the **vector** correctly; it is not a copy-paste-strict verifier, and a
   bridge that lifts it verbatim has the duplicate-key hole the same page warns about.
2. **The host's actual issued TTL is not published.** The page publishes the **ceiling** (`exp - iat <= 300000`, `:68`) and the
   effective maximum from first observation (`330 000 ms`, `:76-77`), but the host's default is **`DEFAULT_TTL_MS = 6e4`** — 60 000 ms —
   at `main.mjs:39759`, used for both minting paths (`:39805`, `:39846`). A bridge that budgets for the ceiling budgets five times the
   real lifetime; a consumer sizing a `jti` cache or a clock-skew window wants the default published beside the bound.

**What this filing does NOT do, restated for the closing.** It does not authorise implementation against any remaining bundle-only
detail — after this page there is none for (a)–(f) — and it does not touch the package. The one item it leaves open is `D-132`, which is
**upstream's** to answer and this app's to wait on.

---

## 9. `2026-12-24` — the SIXTH deliverable becomes **PARTIAL**: the RUNTIME half landed, the BRIDGE PAGE did not move

**⟨CLOSING SECTION — written `2026-12-24`. §8 above is kept as filed; this section amends exactly one of its six cells.⟩**

**Where these figures were read.** `app/node_modules/provident-electron` is still **`0.5.1`** (`package.json:3`); every `0.6.0` citation
below is a reading of the **published tarball's extraction at `/tmp/opencode/pack060/package/`** (sha256
`92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries, `gitHead` `e13be2f0`). **No run.**

**THE AMENDMENT.** §8's verdict table gave **(c) key distribution and rotation** the verdict *"ADDRESSED AS A CONTRACT — and see THE
GAP below"*, with the gap being that nothing initiates a rotation. `0.6.0` closes the **gap** and leaves the **page** alone, in the
direction §8 did not predict: the trigger is **not** published on the page that carries the contract.

| half | `0.6.0` | evidence |
| --- | --- | --- |
| **the RUNTIME** — an operator path that drives provision → overlap → retire | **LANDED** | the panel member at `renderer.js:22472`, the IPC action at `main.mjs:57650-57654`, `rotateCapabilityKey` `:41375-41379`, `rotateRuntime` `:41328-41357`, and the new action on the type contract `types.d.ts:857` — the full chain is `FR-31` §8.2 |
| **the BRIDGE PAGE** — `capability-bridge.md` §6.3 naming who sends the three frames | **UNCHANGED** | the page is **byte-identical to `0.5.1`**: still **352 lines** (its last line, `:352`, is the same `mode:'remote'` sentence §8 quotes), still ends §6.3 at `:302-309` with the *effects* of `provisionKey`/`overlapKey`/`retireKey` and **no actor**, and `grep -in 'trigger\|cadence\|interval\|Rotate capability key'` over it answers **zero hits** |

**So deliverable (c) is PARTIAL, and the split is the opposite of what the filing assumed.** §3(c) asked for *"the key-distribution
and rotation story for a bridge"*; what `0.6.0` changed is the **implementation** of a trigger, and the story of the trigger is
published **somewhere else**: on the **operator** page, `services.md:195-197` (*"**Rotate capability key** provisions a fresh ring kid
and overlaps the old one on the live control channel (`D-626`); the next token is signed by the new kid. Both writes are admin-gated in
main and there is **no MCP tool** for them."*). A bridge author who reads the page this filing asked for — the one `0.5.1` created for
them — still cannot tell who sends `overlapKey`, and one who reads `services.md` §8 can.

**Why this is PARTIAL and not ADDRESSED.** The consumer's question in §2.4 was *"who sends them, on what event, or whether an operator
can"*, and the release answers it — but **off the contract page**, in an operator-facing guide that a bridge author is not sent to by
`capability-bridge.md` and that `capability-bridge.md` does not cross-reference from §6.3. The **answer exists**; the **publication
surface §3(c) named does not carry it**. Two consequences, both recorded as observations and **not adjudicated as defects** here:

1. **The page's own A2 sentence is now reachable but still unattributed.** `capability-bridge.md:315-317` says a rotation takes effect on
   the next request; §6.3 still does not say *by whose act*. A consumer reading only this page concludes, as `0.5.1` forced it to, that
   rotation is unimplemented or reserved — the exact misreading §3(c) existed to prevent.
2. **`services.md:196`'s numeral is now stale** (*"Both writes"*, of three) — `FR-31` §8.5 records it with the other stale string; it is
   the same class as the shipped README's frozen release line.

**What a PARTIAL verdict means for the acceptance rows.** §4's **A2** (*"a rotation takes effect on the NEXT request"*) is **no longer
blocked**: the runtime path exists and `FR-31`'s B1–B3 are drivable. A2 stays a **reading** until this app has a bridge to measure it —
and the reading is now of a **published operator act** (`services.md:195-197`) plus a shipped implementation (`FR-31` §8.2), not of an
unreachable function. **A1 and A3–A7 are unchanged** from §8.

**Nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` was touched**, and the installed package remains
`0.5.1`. No module, test or script was edited by this section.
