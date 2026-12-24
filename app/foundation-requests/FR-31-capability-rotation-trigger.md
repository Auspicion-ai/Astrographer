# FR-31 — FR-30 published the rotation CONTRACT, and `0.5.1` has no way to INITIATE a rotation: `rotateRuntime` has no caller, the panel's capability write cannot provision a ring kid, so `overlapKey`/`retireKey` are published-but-unreachable for every consumer

**Filed:** `2026-12-23`.
**Defect:** **`D-132`** (`app/DEFECTS.md`), **OPEN / UPSTREAM**, MEDIUM — *the rotation path has no trigger*. This request is the
**ask** that row's "PROPOSED FIX SHAPE" names (`D-132:221-225`); it raises no new row.
**Consumer:** `docs/specs/unit-service-bridge-capability.md` — this app's production service-bridge unit, whose **rotation half** is
`BLOCKED ON D-132` (spec `:6`, `:13`; `docs/next-steps.md`'s ACTIVE bridge row) — and **every** consumer of the `auth:'host-capability'`
model, because the guide now asks each of them to implement `overlapKey`/`retireKey` handlers (`capability-bridge.md:302-309`) that
**no host action in `0.5.1` can ever send**.
**Priority:** **P1** — FR-30's acceptance row **A2** (*"a rotation takes effect on the NEXT request"*, `FR-30:209-211`) is **NO** as
measured (`FR-30:317-318`, `FOUNDATION-UPDATE.md:43-44`), and a handler that cannot be exercised is an **unexercisable declared
surface**, the class `docs/specs/unit-service-bridge-capability.md` §9.1 refuses to implement against by inference.

## Citation convention (read this before the tables)

- **`capability-bridge.md`** = `app/node_modules/provident-electron/docs/guides/capability-bridge.md` on the installed
  **`provident-electron@0.5.1`** (352 lines). **`services.md`** = the same `docs/guides/` directory's `services.md`. **A guide
  citation is the published contract.**
- **`main.mjs`** = `app/node_modules/provident-electron/dist/main/main.mjs` on the same install (**57,512 lines**;
  `FOUNDATION-UPDATE.md:20-24` records that `0.5.0` → `0.5.1` moved **no line number**, so these addresses are the `0.5.0`
  addresses too). Every citation into it is marked **`BUNDLE-READ — not the contract`**: a reading of the shipped implementation,
  not something a consumer may implement against, and not something this repo may patch (`AGENTS.md` item 7).
- Every "today" claim below carries a `file:line`; every guide claim cites the guide. **Nothing is invented** — §3's three
  alternatives are the *ask*, not a decision, and this filing takes none of them.
- The greps in §2 were run on the installed tree, in `dist/`, on all three shipped bundles together
  (`main/main.mjs`, `renderer/renderer.js`, `main/preload.cjs`) unless a row says otherwise.

---

## 1. The use case

`0.5.1` closed FR-30 by publishing the bridge contract (`capability-bridge.md`, new, 352 lines), and five of six deliverables
closed against the published text (`FR-30` §8; `FOUNDATION-UPDATE.md:29-41`). The sixth — **rotation** — closed **as a contract and
not as a feature**: the page publishes what `provisionKey`, `overlapKey` and `retireKey` *do* (`:302-309`) and the outcome A2 asserts
(`:315-317`), and asks every bridge to implement the receiving half. **Nothing in the release starts a rotation**, so a consumer
that builds the receiving half can never see the frame it is written for.

This is a **narrower request than FR-30** and it is deliberately **open about the answer**: the foundation may publish an operator
path, an automatic cadence, or a plain statement that rotation is not implemented in this line. All three close the finding; they
imply **different work for the consumer**, which is exactly why the choice cannot be inferred from the page.

**What is already true and is not asked for.** The rotation **mechanism** exists and is complete: one function provisions a fresh
kid, announces it, wraps the older kid in an overlap window, and schedules the retire (**`BUNDLE-READ — not the contract`**,
`main.mjs:40852-40881`). The missing piece is **one caller**, not one hundred lines. That is why a one-sentence answer is a
sufficient fix and a silence is not.

## 2. The current behaviour, with citations

### 2.1 The rotation routine exists, complete, and has no caller

| Reading | Evidence |
| --- | --- |
| `async function rotateRuntime(runtime)` is **defined** at `:40852` and does the whole rotation: snapshot the live ring, `provision` a fresh kid, send `provisionKey`, then `overlapKey` each older kid, then **schedule its own `retireKey`** | **`BUNDLE-READ — not the contract`**, `main.mjs:40852-40881` |
| the scheduled retire is a `setTimeout(…, REVOCATION_RETENTION_MS)` whose body calls `runtime.ring.retire(kid)` and sends `{op:"retireKey", kid}` | **`BUNDLE-READ`**, `:40873-40879` |
| that window is **330 000 ms** — `REVOCATION_RETENTION_MS = CAPABILITY_MAX_TTL_MS + CAPABILITY_MAX_SKEW_MS` (`:40157`), i.e. `3e5 + 3e4` (`:37522-37523`), the same floor the guide publishes for revocation retention (`capability-bridge.md:310-312`) | **`BUNDLE-READ`**, `:40157`, `:37522-37523` |
| it refuses cleanly when there is no control channel: `if (channel === null) return { ok: false, reason: "capability-control-unavailable" }` | **`BUNDLE-READ`**, `:40854` |
| `grep -n "rotateRuntime" main/main.mjs` answers **exactly two lines** — the definition (`:40852`) and the client handle's `rotate: () => rotateRuntime(service)` (`:40759`). `grep -rn "rotateRuntime" dist/` answers the **same two lines** and nothing else | **`BUNDLE-READ`**, `:40759`, `:40852` |
| `grep -n '\.rotate('` over all three bundles (`main/main.mjs`, `renderer/renderer.js`, `main/preload.cjs`) answers **nothing** (`exit 1`) — the handle's `rotate` is **never invoked** by anything that ships | **`BUNDLE-READ`**, grep over `dist/` |

**So the ring has exactly one lifecycle today: construction.** The ring object is built per service runtime
(`createCapabilityRing({ keyIdRef: capability.policy.keyIdRef, … })`, **`BUNDLE-READ`**, `:40247`), and its construction seeds
**one** kid — `provision()` is called once at `:39777`, inside the factory's closing lines (`:39765-39777`). The ring's ops are
`active` (`:39781`), `snapshot` (`:39785`), `overlap` (`:39790`), `retire` (`:39797`) and `issue` (`:39803`), plus `provision`
(`:39765`) — and after the seed, **`overlap`/`retire` are reached only from `rotateRuntime`** (`:40868`, `:40875-40876`). **The only
thing that writes a new kid into a live ring is the function with no caller.**

### 2.2 The panel's capability write cannot provision a RING kid

| Reading | Evidence |
| --- | --- |
| the IPC channel `provident:services:capability` (`IPC_SERVICE_CAPABILITY`, `:7335`) is handled at `:57095`, **admin-gated** (`session.roles.includes("admin")` → else `auth-forbidden`) | **`BUNDLE-READ`**, `:7335`, `:57095-57098` |
| its accepted actions are exactly **`provision-control-key`** (`:57104`) and **`approve`** (`:57122`); every other value is refused with *"the action is approve or provision-control-key"* (`:57140`) | **`BUNDLE-READ`**, `:57104`, `:57122`, `:57140` |
| **neither writes the capability ring.** `provision-control-key` mints an **Ed25519 control** pair, seals the private half as `control:<kid>` and writes `_control.<service>.controlPublicKeys[]` (`:57105-57121`); `approve` writes the **policy** (`audience`/`scope`/`keyIdRef`/`allowedModules`/`policyDigest`, `:57122-57139`). The ring is *"host-only in memory"* (`services.md:172-175`) and no IPC value addresses it | **`BUNDLE-READ`**, `:57104-57139` |
| the guide confirms the same shape from the published side: the panel's capability section shows *"the live ring kids"*, and *"Both writes are admin-gated in main and there is **no MCP tool** for them"* — the two writes being **Approve capability** and **Provision control key** | `services.md:190-193` |
| the guide's own two key tiers separate them: the **control key** is operator-provisioned and sealed; *"the **capability ring** is host-only in memory … A kid is provisioned/overlapped/retired over the live control channel"* | `services.md:170-175` |

**A control key is not a ring kid.** The control key signs `controlAuth` on the external arm (`capability-bridge.md:226-241`); the ring is
what a bridge verifies **each request** with (`capability-bridge.md:287-289`). The operator therefore has **no surface that produces a
`provisionKey`/`overlapKey`/`retireKey` frame**, and the one code path that would (`rotateRuntime`) has no entry point.

### 2.3 What IS reachable — revocation — so this is not "the handle is dead"

Named because it bounds the finding and because a foundation answer will reasonably ask it:

| Path | Evidence |
| --- | --- |
| the client handle's `revoke: (subject, reason) => revokeRuntime(service, subject, reason)` | **`BUNDLE-READ`**, `:40760` |
| the `release` path revokes on module release — `revokeRuntime(…, "module-released")` | **`BUNDLE-READ`**, `:40768` |
| the session-change hook revokes an ended session's subject — `revokeCapabilitySubject({ kind: "session", value: lastWindowSessionId }, "session-ended")` | **`BUNDLE-READ`**, `:56704` |
| and the guide publishes the bite | `capability-bridge.md:310-313` |

FR-30's **A3** row is a **YES in the runtime** for the same reason (`FR-30:319-324`). **Rotation is the one arm in this class**, which
is why the finding is a missing **trigger** and not a missing **implementation**.

### 2.4 The guide publishes the effect and never names a trigger

| Reading | Evidence |
| --- | --- |
| `grep -in 'trigger\|cadence\|interval'` over `capability-bridge.md` answers **zero hits** (`exit 1`) | the page, 352 lines |
| §6.3 publishes the *semantics of the three frames* — `provisionKey` adds a kid, `overlapKey` sets its `overlapUntil`, `retireKey` removes it **at the ack** — and the A2/A3 sentence, and says **nothing** about who sends them, on what event, or whether an operator can | `capability-bridge.md:302-309`, `:315-317` |
| §6.2 publishes `keyIdRef` as the **stable ring id** that a kid rotation *"does not change"* and that *"requires no operator re-approval"* | `capability-bridge.md:295-300` |
| `services.md` §8 likewise publishes the ring's *"provisioned/overlapped/retired over the live control channel"* with no actor named, and names **no** panel or MCP action for it | `services.md:170-175`, `:190-193` |

**The silence is the finding.** A consumer cannot tell *"rotation is a host policy"* from *"rotation is a panel action"* from
*"rotation is not wired yet"*, and the three imply different work (`D-132:217-219`).

### 2.5 Consequence for a consumer — measured against our own unit

This app's bridge unit is specified (`docs/specs/unit-service-bridge-capability.md`, committed `ab53d7f`) and its Status is
`UNBLOCKED` **with the rotation half blocked** (spec `:6`, `:13`; `docs/next-steps.md:46-52`). What it can and cannot do today:

1. **A spawned bridge receives exactly one `provisionKey` at spawn** — the snapshot replay sends one frame per key already in the
   ring (`for (const key of runtime.ring.snapshot(runtime.now()))` → `{op:"provisionKey", …}`, **`BUNDLE-READ`**, `:40295-40305`), and
   the ring has one kid (`:39777`). It will **never** see `overlapKey` or `retireKey`.
2. **It can implement the handlers and cannot exercise them, red or green.** No harness can make the host send the frame without
   calling `rotateRuntime`, which nothing exports and nothing invokes (§2.1). This is an **unexercisable declared surface**, not an
   untested one.
3. **It cannot tell whether rotation is operator-driven, automatic, or reserved**, so it cannot decide whether to ship the handlers
   now, park them, or refuse a `retireKey` it considers speculative — and the guide's `applied:false` rule (*"a bridge returning
   `false` must not pretend the state changed"*, `capability-bridge.md:260-262`) makes that decision load-bearing.

## 3. The requested contract — **any ONE of these three closes this filing**

The foundation picks; this request does not. Each is stated so that it can be published **without a wire change** (§6) and so that
the answer is a citation a consumer can implement against.

### (a) An OPERATOR PATH that provisions a ring kid and drives overlap → retire

Publish **one** operator-initiated action that reaches the ring, and document it:

- **A panel control** — a third admin-gated write on `provident:services:capability` beside `approve` and `provision-control-key`
  (`capability-bridge.md` gives the panel a capability section already; `services.md:190-193` names its two writes today), **or**
- an **admin-gated IPC member** with its channel name, payload shape, and refusals published in the same place the other two are.

**What the answer must state, beyond the name:** who may call it (the existing two are admin-gated, **`BUNDLE-READ`**, `:57097-57098`);
what it returns on success and on refusal; whether it is the *whole* rotation (`provision` + `overlap` + a scheduled `retire`, i.e.
the shape `rotateRuntime` already implements) or a **single step** the operator repeats; and whether the retire is scheduled by the
host or driven by a second operator action.

*This is the alternative `D-132:211-213` names as "a missing panel member", and A2 becomes testable by driving it.*

### (b) An AUTOMATIC CADENCE — the ring rotates on a documented interval

Publish **the interval** and the rule that governs it:

- the **cadence** (what period, and whether it is a fixed default or an operator setting);
- the **overlap window** (today the mechanism's own window is `REVOCATION_RETENTION_MS` = **330 000 ms**, **`BUNDLE-READ`**,
  `:40157`, `:40866`, `:40878` — a published number, or a published rule for deriving one, is what a bridge needs to size its
  verifier's key set);
- the **retire rule** (is the old kid retired at the end of the overlap automatically — which is what the timer at `:40873-40879`
  does — or on a condition?);
- whether an operator may **disable** it, and what the bridge sees if they do.

*Note for the foundation, offered as a reading and not a recommendation:* the mechanism already schedules its own retire
(**`BUNDLE-READ`**, `:40873-40879`), so this alternative may be **one interval that calls the existing function** — which is why
"automatic" is a plausible answer and why the cadence, not the code, is what a consumer is missing.

### (c) An explicit statement that ROTATION IS UNIMPLEMENTED and `retireKey` is RESERVED

If neither (a) nor (b) is intended for this line, say so **on the page**, in §6.3, in one of these shapes:

- *"`provisionKey`/`overlapKey`/`retireKey` are the reserved frame vocabulary; this release never sends `overlapKey` or `retireKey`,
  and a bridge that receives one should treat it as a future capability."*
- plus, if it applies, *"`retireKey` is reserved."*

**Then a consumer knows to ship without the rotation half**, keeps the handlers behind a documented "not yet exercisable" note, and —
decisively — **the guide stops implying it works**, which is today's actual defect: the page asks for handlers the runtime cannot
drive (`capability-bridge.md:302-309`, `:315-317`).

*This is the alternative `D-132:213-215` names as "unimplemented in the release". It closes the finding with a documentation edit and
no code.*

### 3.1 Either way, two facts must be confirmed for a DRIVEN rotation

**(i) In-flight tokens across overlap and retire — the guide says "at the ack", and it must hold for a driven rotation too.**
`capability-bridge.md:307-309` publishes: *"`retireKey` removes the kid **at the ack**: a token signed by that kid presented after the
`retireKey` ack is refused (`401`), even if its own `exp` is still in the future. **A request already authenticated before the ack may
finish; the next request is re-verified.**"* **Confirm that sentence is the contract for whoever drives the rotation** — an operator
action and a timer both end at a `retireKey` ack, and (§2.1's reading) the shipped mechanism's scheduled retire sends exactly that
frame (**`BUNDLE-READ`**, `:40873-40879`), so the same "at the ack" bite should apply unchanged. What a bridge still cannot derive
from the page is the **overlap window's published length** and whether a key inside its overlap must be accepted for tokens minted
**before** `provisionKey`'s ack as well as after it.

**(ii) `keyIdRef` stays stable under rotation — confirm the guide's claim.** `capability-bridge.md:297-300` says `keyIdRef` is the
stable **ring** id and *"a kid rotation inside the ring does not change `keyIdRef`"*. **Confirm it, and say what a bridge may
therefore pin.** The reading agrees (**`BUNDLE-READ`**, the ring exposes `keyIdRef: options.keyIdRef` at `:39780`, the ring is built
once per service at `:40247`, and every kid embeds the ring id as its **prefix** — `` `${options.keyIdRef}-${String(counter)}-${randomBytes3(3).toString("hex")}` `` at `:39769` — so the **kid** changes and the **ring id** does not), but a bundle reading is
**not** a contract, and a bridge that pins `keyIdRef` across a rotation needs the sentence.

## 4. Acceptance rows

Rows B1–B3 are **measurable without reading the bundle**, by an author who has read only `docs/guides/*` (§3's answer included).
Each is a reading of the **bridge's own** frame log and answers — never of `dist/`.

- **B1 — a consumer can rotate a ring and see the NEXT request verify under the NEW kid.** After the trigger §3 names, (i) the
  bridge's frame log contains a **`provisionKey`** for a kid it has not seen before, with `alg:"Ed25519"`, an SPKI PEM and a
  `notBefore`; (ii) the **next** capability presented on the wire carries that new `kid` in its header segment; (iii) the bridge
  verifies it under the public key from (i) and answers **not** `401`. **Measurement:** the frame log and the `kid` of the two
  adjacent requests — no bundle, no `dist/` reading.
- **B2 — the OLD kid is refused after its `retireKey` ack.** After the trigger's `retireKey` for the previous kid is acked
  (`applied:true`, `capability-bridge.md:245-246`), a **token minted under that kid** (held from before the rotation, `exp` still in
  the future) presented on the wire is refused **`401`** (`capability-bridge.md:307-308`, `:336-337`), while a token under the new
  kid **still verifies in the same connection** — no host restart, no re-approval, no app rebuild (`:315-317`). A request already
  authenticated before the ack may finish (`:308-309`). **Measurement:** two answers on one connection plus the retire ack.
- **B3 — a consumer that NEVER rotates sees no behaviour change.** Across **N ≥ 2** spawns and **M ≥ 10** requests with no trigger
  invoked, the `kid` in every token is **constant**, the frame log contains **no `overlapKey` and no `retireKey`**, at most one
  `provisionKey` per spawn, and every request verifies. **Measurement:** the same frame log and a `kid` census — this is the row that
  makes (b) and (c) *safe* answers and stops an automatic cadence from silently changing a consumer's key set.

**If the answer is (c),** B1 and B2 are **not applicable by contract** and B3 plus one new reading close the filing: the page states
which frames are reserved (§3(c)), and a bridge's handler set is documented as receiving no such frame in this release. **State that
in the answer** so the row set does not read as an unmet obligation.

## 5. Security notes

- **Rotation must not open an unverified window.** The one property that must be published with any trigger: a `provisionKey`'s kid is
  verifiable **from its `notBefore`**, and a bridge that refuses a token whose `kid` it does not yet hold (the correct fail-closed
  order, `capability-bridge.md:79-106`) must never be raced by a host that mints under a kid **before** the frame is acked. The
  guide's sequencing (*"a bridge must not accept a `provisionKey`/`overlapKey`/`retireKey`/`revoke` until the preceding frame is
  acked"*, `:260-262`) plus `applied:false` failing closed (`:260-262`) is the published half; the **trigger's** obligation — mint
  only after the `provisionKey` ack — is what the answer must add.
- **The overlap period is the only time TWO kids verify.** Any answer must say that, and must not widen it: the retire is the moment
  the set drops back to one (or zero-plus-new), and `retireKey`'s bite is *at the ack* (`:307-308`), not at `notAfter`.
- **The operator's approval is not bypassed.** A ring rotation needs **no re-approval** (`:299-300`) and must not become a covert
  policy change: the policy — `audience`, `scope`, `keyIdRef`, `allowedModules`, `policyDigest` — is a **separate frame**
  (`policyUpdate`, `:248-254`) and the digest guard refuses a rotated policy silently replacing an approved one
  (**`BUNDLE-READ`**, the digest comparison at `:40170`, and `policy-mismatch` at `:39455`). An operator path (§3(a)) should be
  **admin-gated like the existing two writes** (**`BUNDLE-READ`**, `:57097-57098`), and §3's answer should say so.
- **The capability is never logged.** No trigger may log a token, a `jti`, a private key or a sealed value. The shipped rotation path
  is the precedent to keep: it logs **kid + op only** (`logAll(runtime, "service-control-key", { service, kid, op })`,
  **`BUNDLE-READ`**, `:40857`, `:40869`). A published trigger should carry the same rule explicitly, so an operator-facing panel
  cannot be built that prints a token.
- **A cadence is an availability surface.** If the answer is (b), the interval must not be so short that a bridge's key set grows
  without bound between retires, and a failed rotation must not leave the ring with **no live kid** — the `issue` path already
  refuses that case by name (`capability-key-unavailable`, **`BUNDLE-READ`**, `:39812`) — the answer should say what a consumer
  sees if a rotation fails mid-way.

## 6. Compatibility

- **Additive; no wire change to `0.5.1`'s contract.** All three alternatives are publishable without a byte of format change: the five
  ops, the ack shape, the bounds and the claim set already exist and already work (`capability-bridge.md:8-10`, *"It adds no wire
  format: every rule below is the shipped one"*). (a) adds a host-side entry point and its documentation; (b) adds a caller and its
  cadence; (c) adds a sentence and subtracts an implication.
- **If the answer is (c), a CONSUMER'S GUIDE SENTENCE must change instead of the runtime.** Specifically §6.3's instruction set
  (`capability-bridge.md:302-309`) and the A2 half of `:315-317` would need the "reserved" qualifier — a documentation edit on the
  foundation's side, and on **our** side a documented "receiving half authored, unexercisable" note in
  `docs/specs/unit-service-bridge-capability.md`, not a runtime change. **No app byte changes in any of the three cases until the
  answer lands.**
- **No package is patched from this side** (`AGENTS.md` item 7). `app/node_modules/provident-electron/` and
  `../Provident-Electron/` are read-only here; the `main.mjs` citations in §2 are evidence of *where the fact lives today*, not a
  specification this app will implement against (`docs/specs/unit-service-bridge-capability.md` §9.1/§11 `PAD-2`).
- **This app's state until it lands:** the **direct spawn stays**, `D-116` stays open on our path, the bridge unit stays
  **`READY TO DESIGN (contract published)`** with its **rotation half blocked** (`docs/next-steps.md:46-52`), and nothing declares
  `auth:'host-capability'` (`FEATURE-MATRIX` §2a(ix): available-and-unconsumed).

## 7. Open questions for the foundation

1. **Which of (a)/(b)/(c) is this line's intent?** One sentence answers the filing; the three are not equivalent work for a
   consumer.
2. **If (a): what is the action called, who may call it, and is it one call or three?** The shipped mechanism is **one** call that
   provisions, overlaps **and** schedules the retire (**`BUNDLE-READ`**, `:40852-40881`) — publishing that shape is what makes A2
   testable by driving it.
3. **If (b): what is the cadence, the overlap window, and the disable story?** The mechanism's own window today is 330 000 ms
   (**`BUNDLE-READ`**, `:40157`, `:40866`, `:40878`); a bridge needs the published number or the rule, not the constant.
4. **If (c): which frames are reserved, and may we quote the sentence?** A consumer's spec will cite it, so it needs to be
   text, not a silence.
5. **Does a driven rotation mint under the new kid only after the `provisionKey` ack?** §5's first note; this is the one property that
   decides whether rotation can open an unverified window.
6. **Is a ring-key write admin-gated when it exists?** The two shipped capability writes are (**`BUNDLE-READ`**,
   `:57097-57098`); a rotation is a security-relevant write and should not be the exception.

---

**Nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` was touched.** No module, test or script was
edited by this filing; the only writes are this document and the four tracker/cross-reference edits named in the dispatch. The
`D-132` row keeps its status **OPEN / UPSTREAM** — this filing is the ask, not the fix.

---

## 8. ADDRESSED `2026-12-24` in `provident-electron@0.6.0` — **branch (a), the OPERATOR PATH**

**⟨CLOSING SECTION — written `2026-12-24`. Everything above this line is kept as filed.⟩**

**Where these figures were read.** `app/node_modules/provident-electron` is still **`0.5.1`** (`package.json:3`) and answers **zero**
hits for `rotate-capability-key` — so every `0.6.0` citation below is a reading of the **published tarball's extraction at
`/tmp/opencode/pack060/package/`** (sha256 `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries, `gitHead`
`e13be2f0`, published `2026-12-24T01:17:19Z`), never of the installed tree. **Nothing here is a run** (§8.4).

> **⟨RE-READ `2026-12-24` — THE INSTALLED PACKAGE IS NOW `0.6.0`; the provenance clause above is the closing's and is kept as filed.⟩**
> `0.6.0` is **ADOPTED** from the **published package** (pack sha256 `92f65a68…d2b57933`, **27 entries, 1,795,588 B**, `gitHead`
> `e13be2f0`; the tree at that commit packs to **9 entries** only because `dist/` is gitignored — **structural**, and the only text
> delta is the post-publish pointer commit **CH-362 `cd0a4177`**, README only). `app/package.json` `^0.6.0`, installed `0.6.0`,
> `npm run deploy` from the published package, the composed bundle reporting `0.6.0` at `app/runtime/main/main.mjs:34272`
> (byte-identical to the installed `dist/main/main.mjs`, sha256 `9b945068…62df4`), `typecheck` clean, profile reset, and the
> **double gate twice**: `1923 s` / `1650 s`, **18 legs, 17 green both** — `verify` **893/893**, `auth` **22/22**, `template`
> **15/15**, `display-1`/`display-2` **30/30**, `check` **1158 exit 0**, Unit 0 **42/42**, `rich` **226/226 twice** after the
> one-field settle fix (`777 s` / `511 s`, `GATE: EVERY SELECTED LEG PASSED`, zero `FAIL`, `did not settle` **0** per log). **So
> `rotate-capability-key` now HITS in the installed tree**, the addresses in §8.2 are the installed tree's own, and the five
> `main.mjs` shifts remain **non-uniform** (`+476`/`+528`/`+533`/`+493`/`+481`) — **no constant.** §8.4's rows were then DRIVEN as
> far as this app allows: see the annotation there.

### 8.1 The published answer — §3(a), one operator action, named

`node_modules/provident-electron/docs/guides/services.md:195-197`, in full:

> **Rotate capability key** provisions a fresh ring kid and overlaps the old one on the live control channel (`D-626`); the next token
> is signed by the new kid. Both writes are admin-gated in main and there is **no MCP tool** for them.

That is **§3(a)** — *"a panel control … a third admin-gated write on `provident:services:capability` beside `approve` and
`provision-control-key`"* — and it answers §3(a)'s four sub-questions by construction, each of which §8.2 confirms in the shipped code:

| §3(a) asks | the answer |
| --- | --- |
| **who may call it** | an **admin** session, the same gate as the other two writes (`main.mjs:57625-57627`: `if (!session.roles.includes("admin")) return { status: "refused", reason: "auth-forbidden", … }`) |
| **what it returns** | on success `{status:"answered", services: serviceStatus()}` (`:57653`); on refusal `{status:"refused", reason:"capability-control-unavailable", message: <the runtime's own reason>}` (`:57652`) |
| **the whole rotation, or a single step** | the **whole rotation** — provision, overlap **and** a host-scheduled retire, exactly the shape `rotateRuntime` already implemented (`:41328-41357`) |
| **who retires** | the **host**, on a timer of `REVOCATION_RETENTION_MS` (`:41349-41355`), not a second operator action — and the timer is `unref`'d (`:41355`), so it holds no exit open |

### 8.2 The chain, from the panel member to the kid (`BUNDLE-READ — not the contract`)

| link | evidence (`0.6.0`) |
| --- | --- |
| the panel member exists, per service row | `renderer.js:22472` — `{ type: "button", props: { id: `auth-admin-cap-rotate-${String(index)}` }, …, content: "Rotate capability key", handlers: [{ name: `auth-admin-cap-rotate-${String(index)}`, event: "click", body: capabilityRotate(row.service) }] }` |
| its handler calls the capability write | `renderer.js:22320-22328` — `var capabilityRotate = (service) => \`function (ctx) { var s = window.provident && window.provident.services; … s.capability({ service: …, action: 'rotate-capability-key' }).then(…) }\`` (the call itself at **`:22323`**) |
| the IPC member is admin-gated | `main.mjs:57623-57627` — `ipcMain.handle(IPC_SERVICE_CAPABILITY, async (_event, payload) => { const session = …; if (!session.roles.includes("admin")) return { status: "refused", reason: "auth-forbidden", …` |
| the action is dispatched | `main.mjs:57650-57654` — `if (payload?.action === "rotate-capability-key") { const rotated = await rotateCapabilityKey(service); if (!rotated.ok) return { status: "refused", reason: "capability-control-unavailable", message: rotated.reason ?? "the live runtime refused the rotation" }; return { status: "answered", services: serviceStatus() }; }` |
| the new action on the type contract | `dist/types/types.d.ts:857` — `export type ServiceCapabilityAction = 'approve' | 'provision-control-key' | 'rotate-capability-key';` (the one changed line in the file) |
| …to the service's runtime | `main.mjs:41375-41379` — `async function rotateCapabilityKey(service) { const runtime = RUNTIMES.get(service); if (runtime === void 0) return { ok: false, reason: "runtime-unavailable" }; return rotateRuntime(runtime); }` |
| …which is **`rotateRuntime`**, now at **`:41328`** (was `:40852`) | `:41330` refuses with no control channel (`capability-control-unavailable`); **provision** `:41332` (`runtime.ring.provision(runtime.now())`); the `provisionKey` send `:41334-41341`; **overlap** `:41343-41348` (`runtime.ring.overlap(key.kid, overlapUntil)` then the `overlapKey` send); the **scheduled retire** `:41349-41355` (`runtime.ring.retire(key.kid)` + `{op:"retireKey", kid}`); `return { ok: true }` `:41356` |
| the next token is signed by the new kid | `ring.issue` mints from the **newest active** kid — `main.mjs:40285-40286`: `const active = ring.active(instant); const key = active[active.length - 1];` |

**So the two readings of §2.1 are settled by the release:** (i) *a caller of `rotateRuntime` in `dist/`* now **hits** (`:41375-41378`,
behind the IPC at `:57650`), and (ii) *a panel/IPC member that provisions a ring kid* now **hits** (`:57650`, `renderer.js:22472`). The
answer is therefore **(a)** — operator-driven, one action, whole rotation, host-scheduled retire — and **not** (b) (no cadence is
published) and **not** (c) (the frames are not reserved).

### 8.3 §3.1's two facts, confirmed against the shipped code

- **(i) the retire bites "at the ack", and the driven rotation ends at the same frame.** The driven path's retire is the `retireKey`
  send at `:41352` inside the `setTimeout` `:41349-41355` — the same `{op:"retireKey", kid}` frame the 0.5.1 reading found, so
  `capability-bridge.md:307-309`'s *"removes the kid at the ack … a request already authenticated before the ack may finish"* is the
  contract for this trigger too, unchanged.
- **(ii) `keyIdRef` stays stable under rotation.** Unchanged by this release: the ring is still built per service with
  `keyIdRef: options.keyIdRef`, every kid embeds the ring id as its prefix, and `rotateRuntime` calls `ring.provision` on the **same**
  ring object (`:41332`) — the ring id is not re-derived and the operator's policy file is not rewritten by the rotation (the rotate
  branch writes nothing: `:57650-57654` has no `writeServiceConfig`). **Confirmed by reading; the guide's sentence at `:295-300` stands.**

### 8.4 The acceptance rows B1–B3 — now **drivable**, not **run**

**No row below was executed, and none may be reported as a pass on the strength of this section.** What changed is precisely and only
that the rows are **reachable**: before `0.6.0` they were unmeetable by any harness (§2.1's dead end), and now the trigger exists.

> **⟨RE-READ `2026-12-24` — THE TRIGGER HAS NOW BEEN DRIVEN ON THE ASSEMBLED APP, AND B1–B3 ARE PARKED WITH THE REASON MEASURED.
> See §8.7.⟩** Nothing in this section's rows is weakened by that: **B1/B2/B3 are still UNRUN and are NOT passes.**

- **B1 — a consumer can rotate a ring and see the NEXT request verify under the NEW kid — DRIVABLE.** Drive the panel member
  (`renderer.js:22472`) or the IPC (`main.mjs:57650`); the bridge's frame log then receives `provisionKey` for a kid it has not seen
  (`:41334-41341`), and the next capability carries it (`ring.issue` `:40285-40286`).
- **B2 — the OLD kid is refused after its `retireKey` ack — DRIVABLE, with one timing fact the row must budget for.** The retire is
  **host-scheduled** at `REVOCATION_RETENTION_MS` (`:41349-41355`), so the row's two answers are separated by that window, not by a
  second operator act. That is a **measurement constraint of the row**, not a defect — but a row that expects the retire in the same
  breath as the provision will read as a false red.
- **B3 — a consumer that NEVER rotates sees no behaviour change — DRIVABLE, and unchanged in substance:** the trigger is an operator
  act with no timer of its own (`grep` for a caller yields exactly the IPC path), so an unrotated ring still sees one `provisionKey` per
  spawn and no `overlapKey`/`retireKey`.
- **§4's "if the answer is (c)" branch does not apply** — the answer is (a).

### 8.5 TWO STALE STRINGS — observations, **not** adjudicated defects

Recorded so the next consumer does not implement against them; **neither is filed as a defect by this closing**, and neither is
patched here (`AGENTS.md` item 7):

1. **`main.mjs:57673`'s refusal text still names two actions while the handler accepts three:** `return { status: "refused", reason:
   "service-config-malformed", message: "the action is approve or provision-control-key" };` — `rotate-capability-key` is accepted above
   it at `:57650`. An operator (or a consumer mapping refusals by name) that reads only the message learns a closed set that is no longer
   closed.
2. **`services.md:196` still says "Both writes" of three.** The sentence names **Rotate capability key** in its own first clause
   (`:195-196`) and then counts *"Both writes are admin-gated in main"* — a count that was true of `0.5.1`'s two writes and is now one
   short. **The gate itself is right** (§8.2); only the numeral is stale.

**These are the same class as the shipped README's frozen release line** (`FOUNDATION-UPDATE.md`, HUNDRED-AND-SIXTY-SECOND): a string
written for the pre-change tree, frozen by the publish. **Suggested fix shape (upstream's):** the refusal message names no closed set,
or names it from one constant the three branches share; the guide's numeral is generated beside the panel's member list, not written
by hand.

### 8.6 What this closes here

**`D-132` is FIXED UPSTREAM (`0.6.0`, FR-31)** — `app/DEFECTS.md` carries the re-take, and its status is no longer `OPEN / UPSTREAM`.
**The bridge unit's rotation half is UNBLOCKED** (`docs/specs/unit-service-bridge-capability.md`, whose Status carried `BLOCKED ON
D-132`), with the caveat §8.4 states plainly: **unblocked is not verified** — B1–B3 remain ours to run, and this filing ran none of them.
⟨**RE-READ `2026-12-24`**: §8.7 is the run — **the trigger was driven and B1–B3 are PARKED with the reason measured**, so the caveat
stands with a reading behind it: `unblocked` here is `unblocked IN THIS APP'S STRUCTURE` (no capability-mode service to rotate), not
`verified`.⟩
FR-30's acceptance row **A2** (*"a rotation takes effect on the NEXT request"*) moves from **NO** to **drivable**, and stays a reading
until the bridge exists to measure it.

**Nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` was touched.** No module, test or script was
edited by this closing; the installed package remains **`0.5.1`**.
⟨**RE-READ `2026-12-24`**: the installed package is **`0.6.0`** — adopted from the published pack and gated twice (`1923 s`/`1650 s`,
18 legs, 17 green both). **This closing still touched nothing in `node_modules/` and nothing upstream**; only the ADOPTION did, and it
installed from the published package.⟩

### 8.7 THE TRIGGER WAS DRIVEN ON THE ASSEMBLED APP — `2026-12-24` (B1–B3 PARKED, with the reason measured)

**Written after the adoption, by a pass that is not the closing's.** `app/scripts/verify-acceptance-060.mjs` boots the deployed app
(disposable profile, per-run bearer, CDP + the app's HTTP MCP) and drives the trigger the way the panel member's body does.
**Layer: APP / assembled. Exit code: 0** (the driven rows passed; the five undrivable rows printed PARK — **a park is never a pass**).

| reading | value |
| --- | --- |
| `window.provident.services.status()` | **two** rows: `astrographer-gnosis.gnosis` (`mode:"local"`, `state:"stopped"`, `approval:"disabled"`, direct spawn) and `astrographer-retrieval.gnosis` (`mode:"remote"`, `state:"ready"`, `approval:"approved"`) |
| **rows carrying a `capability` record** | **0** — so the panel's capability block (and its Rotate control) is **not authored at all**: `...row.capability === void 0 ? [] : [...]`, `renderer.js:22437` |
| the panel, opened by `window.provident.auth.openAdmin()` | `#auth-admin-host` present, `data-open:"true"`, **`auth-admin-cap-rotate-*` controls 0**, `auth-admin-cap-provision-*` controls 0 — the section the release adds renders for a service with an approved policy, and none of ours has one |
| **the trigger, driven** (`window.provident.services.capability({service:'gnosis', action:'rotate-capability-key'})` — the exact call at `renderer.js:22323`) | **`{"status":"refused","reason":"capability-control-unavailable","message":"runtime-unavailable"}`** |
| why (the code path, re-read on the installed `0.6.0`) | `rotateCapabilityKey` returns `runtime-unavailable` when `RUNTIMES.get(service)` misses (`main.mjs:41375-41379`); `RUNTIMES` is populated only for `auth:'host-capability'` clients (`:41171-41186`); **no service of this app declares that mode** — the gnosis declaration is a DIRECT SPAWN with a `capture` credential (`app/modules/astrographer-gnosis/index.ts:3132-3170`) |

**So: the trigger EXISTS and ANSWERS (the release's new member is present and refused, not missing) — and this app has nothing for it
to rotate.** B1's measurement is *this bridge's* frame log; there is no bridge, no ring, and **no kid on any request's path** (the
engine door is authenticated by the captured transport token). Recorded as:

- **B1 — PARKED.** Trigger: the production bridge unit (`docs/specs/unit-service-bridge-capability.md`) declares capability mode +
  a control channel; B1 is then the first two kid readings of that bridge's log.
- **B2 — PARKED, on two counts.** The same one as B1, **plus** the row's own timing fact: the retire is host-scheduled at
  `REVOCATION_RETENTION_MS` = **330 000 ms** (`main.mjs:41349-41355`), so a driven B2 needs a bound **above 330 s** plus the retire
  ack. This leg's whole bound is 420 s and it would be spent on one row — **the window outlasted the bound is stated, not assumed
  away**.
- **B3 — PARKED.** There is no kid to census: the app's engine path carries the captured transport token, not a ring-signed
  capability, so *"the kid in every token is constant"* has no token to read.

**Reproduce:** `node app/scripts/verify-acceptance-060.mjs`. **Run twice on this commit: the same two `services.status()` rows, the same
**0** capability rows, the same **0** `auth-admin-cap-rotate-*` controls, and the same refusal verbatim — exit 0 both.**
