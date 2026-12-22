# SPEC — the batched-commit surface for cascades (proposal **v2**, 2026-12-20)

**Status:** **UNIT 1 LANDED** (`batch-preview-1`, `2026-12-20` — see §9 for the red→green set, the gate, the adversarial findings and the
documentation review). The proposal's write path is still pre-code: gate 3 (change analysis) ran and its corrections are §8, and the commit
half remains a later unit.

**Provenance.** The batch surface landed on `../Gnosis` `origin/main` at **`c25b51a`** (PR #14, tip `bfeada7`); `20ffcd6` is a later docs tip that
contains it, and our copy is synced there (`verify:gnosis` **135/135**, `verify:gnosis-unit` **12/12**, recorded `2026-12-20` **before this
unit — after it, and after the review gates, the same batteries read 141 PASS rows and 31/31**).
Contract: `docs/consumer-batch-guide.md` §1–§13, `docs/specs/engine-wire-contract.md` §14.10, `docs/specs/commit-batched-writes-review.md`.
Consumer-side evidence: the F1 falsifier (`/tmp/opencode/f1/`), D-98, D-96, D-97.

---

## 0. What v1 got wrong (kept visible)

| v1 said | measured | v2 |
|---|---|---|
| "the corpus leg is reversible" | **false as implemented** — pre-images were filtered, the apply was not (D-96, fixed) | fixed; the ordering conclusion is now earned |
| "`dryRun` ⇒ zero engine-side risk" | a preview takes the **three exclusive relate write locks** and holds them for its duration | "persists nothing; blocks every writer" |
| `POST /batch` was reachable | **`404 bridge_path_refused`** — the bridge never forwarded it | a hard precondition (§1.1) |
| P12: empty batch = `nothing-asked` | the wire answers `200 {results:[], commitTokens:[], valid:true, cursor:<prior>}` | Rule A shape; the vocabulary belongs to the **corpus** (shipped: D-97) |
| P6: validate `caller` against "our token tables" | **no caller table exists**; the engine accepts any string, `""` included | `approveFact` **deferred** until the authority rule exists (§4.4) |
| a bundle's op list is total | **no** — 0 of 3 items expressible (F1) | **one batch + a deferred set** (§3) |
| `externalPending` retired because "FEATURE-MATRIX says it can be discharged" | FEATURE-MATRIX says the **opposite**; the claim lives in `SPEC-impact-cascade.md:191`, `ER-02:63` and a **battery label** (`verify-gnosis-live.mjs:1259`) | citation corrected; retirement still out of scope |

---

## 1. The surface (as it will be consumed)

1. **Route and auth.** `POST /batch`, route 34, POST-only, Bearer required; missing/wrong → **401 `unauthenticated`**. On this deployment the
   **bridge must forward it** — today it answers `404 bridge_path_refused` (`F1-D6`). The arm is **exact-match** (`/batch` alone), with a
   negative control in the style of `FACT_ACTION`, because a prefix would over-admit.
2. **Atomicity.** One relate transaction, **one store**, final-state validation. Explicitly **not** cross-store.
3. **The eight ops**, in order, `atomic: true` or absent (`false` → `400 validation_error`).
4. **Preconditions.** `updateDocument` → `body.base_revision`; `updateFact`/`deleteFact` → the fact's `precondition` (its `last_seq` as a
   decimal string; `"0"` refused); fact tokens snapshotted **once, before the first op**. **Measured real on our data** (409 at its op, and
   inside a real batch with a verified rollback).
5. **Failure.** `failedOp` = the zero-based index of the **emitting op** — "never the flattened effect index" (guide §5) — which matters
   because `applied:true` means the graph landed and a post-commit side effect then failed. `applied:false` = nothing landed, complete rollback,
   no journal gap.
6. **Preview.** `{valid, results}`, **no `commitTokens`, no `cursor`**; a preview that would fail is the failure shape, not a `{valid:false}` 200.
   Nothing persists: no `:Change` row, no document/fact/bookmark/epoch/floor move, no sidecar. It **does** serialise against writers.
7. **Approval.** The engine records `caller`/`authorship` and performs **no policy check**; *who may approve is the shell's rule*. Seven
   attestation keys; the tag is not the gate; a superseded attestation is **deletable**.
8. **Empty batch.** `200` with `results: []`, **`commitTokens: []` (present, empty)**, `valid: true`, and a **required `cursor` equal to the
   prior cursor** (guide §12(a)). Never present it as a successful write.
9. **Limits.** **100 ops / 1 MiB**, refused naming the limit and the measured size.
10. **Three bare refusal shapes, not two.** (a) the engine's request-level `{code,message}`; (b) the **host's** `bridge_path_refused`; (c) the
    host's `bridge_unreachable`. Only (a) is the engine speaking — the discriminator is the host guard our fact writer already applies
    (**`gnosisFactWrite`'s `loose` guard, `astrographer-gnosis/index.ts:1311-1320`**; **as built** the batch adds two more host bodies —
    `bridge_commit_refused` / `bridge_method_refused`, the transport's preview-only guard, §9.2). A host refusal must never map to an engine
    rejection.

## 2. Our cascade today

**Corpus leg:** atomic and durable — text snapshot, synchronous apply, full-snapshot restore, one receipted durable write, `commitRevision` +
per-activation `EPOCH`, 50 items / 64 KB pre-images, one journal entry, one delta. **D-96/D-97 shipped:** a write outside the bundle refuses by
name at its index, and an empty commit refuses `cascade-empty`, so `restored` is true by construction.

**Engine leg:** `cascade_commit` makes **zero** engine calls; documents reach the engine through a separate `gnosis_sync` chain (one document
costs one or two requests) and a fact re-point costs one write plus, when a member is omitted, **one read**. **D-98 shipped:** a 409 is now a
named `conflicts[]` outcome with a single retry, because ten passes previously reported `sent:0` while the two stores disagreed.

**`externalPending` is vestigial** — initialised `0`, reset `0`, only reported; nothing increments it. Retiring it is a separate row-bearing
change (its offenders: `SPEC-impact-cascade.md:191`, `ER-02:63`, and the battery label at `verify-gnosis-live.mjs:1259`).

## 3. The shape: **one batch + a deferred set** (falsified, then decided)

The falsifier built a routine bundle `rag_impact {f1a, basis:['links']}` — three items, **none** expressible as the corpus's committed state:

| item | why not | class |
|---|---|---|
| `f1b` (links-to) | its `Link` targets `f1c`, which is **unmirrored**; the sync skips the edge, so the op lands with a graph **missing the corpus's own link** | `deferred:target-not-mirrored` |
| `ghost-f1` (broken-link) | exists in neither store; `updateDocument` 404s, `createDocument` would mint a document nobody authored | `deferred:broken-link-skipped` |
| `f1c` (unmirrored) | `createDocument` is allowed but **mints its own id** (a supplied one is ignored), yields **0 nodes/0 edges**, and a later op in the same batch **404s at `failedOp:1`** | `cannot-express` |

Sending the dangling edge anyway is accepted as `Broken`, and that document then **cannot be published** (`422 unresolved_reference`) — so the
skip is the only publishable choice and the divergence is **structural**. Therefore:

- a bundle carries a **`deferred` member** per item, recording: the corpus id; the **engine document id + `base_revision` at preview**;
  **which of its `links[]` targets are unresolved and why** (with each target's corpus id); and the **expected committed edge set**, so a
  commit can prove the engine's final state matches it minus the permanently deferred broken links;
- **which half knows what is measured, not assumed:** `broken-link-skipped` is corpus-knowable (the item already says `reason:'broken-link'`);
  **`target-not-mirrored` is only knowable by the mirror's owner** — `gnosisMirror` is module-private with **no read tool**
  (`gnosis_document_get('f1b')` → `refused`; a corpus id is not an engine id). So the preview's coordinates **must come over the bus from
  `astrographer-gnosis`** — the existing request/reply pair, extended with a `kind` discriminator (`'chunk-impact' | 'batch-preview'`), per the
  E1b precedent. **No new event**: a second pair would inherit D-58 and restate three rules (`one ask per call`, `the consumer owns absence`,
  `cache keyed by (revision, watermark)`) — and then invert the third, because **a preview must never be cached**.

## 4. The decisions that gate the write path

1. **Ordering + a mandatory third state.** No order is recoverable in both directions: two failures in a row leave the bundle reading
   `committed` with the engine unwritten, and death before the persistence step destroys rollback silently (a re-commit re-snapshots the
   post-commit corpus). So the bundle gets **`state:'committing'`** plus a durable **`commitIntent`** (§8 row 1 — `intent` is already the bundle's `'edit'|'delete'` string) written and receipted **first**:
   `{ops, corpusRevision, engineBases, deferred, at}`. Then corpus → engine → `'committed'`. On relaunch a `committing` bundle is **nameable**
   and the probe compares against `intent` in both directions.
2. **The response can be lost two ways**, and both are priced: process death, and a **bus ask that times out** (the repo's own D-57 rule: the
   consumer owns absence). A commit sent over the bus inherits `3000 ms → engineState:'unavailable', reason:'no-reply'` — with its own refusal
   name (`batch-preview-timeout` / `batch-commit-timeout`), distinct from `no-reply`, and **no cache** on either.
3. **The `dryRun` stamp.** A preview is only meaningful if the commit cannot silently become a different one. The stamp carries the corpus
   `revision`+`epoch` **and** `engineBases:{documentId: base_revision}` read from the mirror at preview time — the engine has a **second
   revision space** the corpus stamp cannot see. **Decision: the stamp is a freshness check; the commit re-derives its own bases** (a re-read),
   so a moved base is a named 409 resolved by D-98's rule, never a silent overwrite.
4. **Who may approve — OPEN, and it gates the write path.** The tool's args carry **no `caller` and no `authorship`**: the module supplies them
   from the session, exactly as it already hard-codes `caller:'astrographer'` for every other write, with `authority` set to `Agent` until
   this is decided. **Measured correction `2026-12-20` (the unit's adversarial pass):** the *existing* fact writers do NOT cap authority —
   `gnosis_fact_create`/`gnosis_fact_update` forward a caller-named `{source, authority}` over the full five-token set (`index.ts:1251-1259`,
   `1415-1423`), which is documented behaviour and therefore not this unit's to change. The cap is the BATCH projection's own rule
   (`gnosisBatchOps`), and it buys nothing while the single-write path stays open: capping *there* is an authority decision (§4.4) and is
   parked in `docs/pending.md`. Nothing in this proposal enables `approveFact`; its preview is deferred with it. The sharp statement, per correction C-7:
   **the parked `allowGuest` trigger is already met** (109 module tools reachable by a tokenless reader since this unit's leaf; 108 when this row was written — `cascade_commit` among them); what this
   proposal would add is the first writer whose record **cannot be revoked and cannot be attributed**. The census moves **108 → 109** on the new
   leaf, recorded in `pending.md`, `DEFECTS.md`, `FEATURE-MATRIX.md`, `README.md`, `FOUNDATION-UPDATE.md` and the module's census line in the same pass.

## 5. One size family, measured (no fourth spelling)

`cascade-too-large` with a **`bound` discriminator** — `'ops' | 'request-bytes' | 'pre-images'` — and the measured value. From our caps:
`ops = items + factOps`, so **100 ops binds at 34 items** with two fact ops each (and exactly 50 items with one); our `64 KB` pre-image cap
binds far earlier for content-heavy bundles, while the engine's **1 MiB** binds on the **new** bytes our caps never measure. A pre-flight must
**serialise the real request** (not sum pre-images), and the unit ships a **bench** — 1 / 2 / 10 / 50-op previews with request bytes measured —
because "request-count, not latency" is otherwise an assertion of exactly the class §2 retires.

## 6. Unit 1 — `batch-preview-1`, rescoped (the mirror-side mapping probe)

A **preview-only** path on `astrographer-gnosis`, asked over the extended bus pair, that answers the coordinates the deferred set needs. It writes
nothing in the engine (it blocks writers), records no caller, approves nothing, and touches no bundle.

**Rows (red first; layer labelled):**

| # | row | layer | red because |
|---|---|---|---|
| P1 | the tool is registered and publishes its leaf; the census grows by exactly one **and** the new leaf's guest reachability is recorded (108 → 109) — **as built: P1a (artifact census + leaf) is a green ROW in `verify-gnosis-unit`; P1b is the recorded guest-reachability note (the boot-C figure in `verify:auth`, printed as a NOTE and asserted nowhere, plus the doc rows) and is NOT a brittle assertion** | envelope | absent |
| P2 | the **request builder** produces the identical body for preview and commit with only `dryRun` removed — **as built: over the module's own op projection (caller/authorship supplied by the module, a caller's overwritten), not "clock fields stripped"; the clock-field rule belongs to the engine's preview-EQUALITY property (guide §6), which this unit does not assert** | envelope | absent, and it is the only row that binds the future commit path |
| P3 | the serialized body carries `payload.atomic === true` and `dryRun === true` — **as built: two checks, the second being that an OMITTED `dryRun` still serializes `true`** | envelope | absent |
| P4 | ~~`atomic:false` is **forwarded** and answers the wire's request-level `validation_error`~~ **⟶ SUPERSEDED by §8 row 3, and not constructible as built: the leaf takes no `atomic` argument and `gnosisBatchEnvelope` hard-sets `atomic: true`. The wire's own `atomic:false` arm is pinned by the harness's fidelity row (H-1) instead** | — | — |
| P5 | an op outside the eight refuses **locally** as `op-not-allowed` naming the index, **zero requests** | envelope | absent |
| P6 | the `failedOp ↔ failedItem` table: every refusal carries `{failedOp, failedItem, reason, applied}`, and the two index spaces (batch op vs our write index) are kept apart — **as built: `failedItem` is DEFERRED to the commit unit; it is a CORPUS write index and this leaf's argument is the WIRE's `operations` list, so the preview's answer carries `{failedOp, applied, engineCode, message}` and no item index exists in its coordinate system** | envelope | absent |
| P7 | a `409` at op 2 maps to `{status:'refused', reason:'batch-conflict', failedOp:2, failedItem, applied:false}` — **as built, live: `{failedOp:2, applied:false, engineCode:'conflict', message}` (`failedItem` deferred, P6)** | **live** (real `base_revision`) | absent |
| P8 | a request-level bare `{code,message}` maps to `batch-rejected` **with `failedOp` absent**; a **host** body (`bridge_path_refused` / `bridge_unreachable`) maps to `engine-unavailable` and **never** to `batch-rejected` — **as built: three checks, the third placing a host body at the ENGINE's own 400** | envelope | absent |
| P9 | a 401 maps to the engine-unavailable class, **never** `batch-rejected` — **the MAPPING is an envelope row (`answered(401,{code:'unauthenticated'})`); no stub battery row exists, because a 401 is structurally unreachable through this transport (the bridge injects the boot token)** | envelope | absent |
| P10 | one size family: 101 ops and an oversized body each refuse with `cascade-too-large` + `bound` + the measured value — **as built: `boundKind:'ops'`/`'request-bytes'` beside the numeric `bound`, plus `operations`/`bytes`** | envelope | absent |
| P11 | `dryRun:false` refuses `not-implemented`; **zero** requests | envelope | absent |
| P12 | the preview answer carries **no** `commitTokens`/`cursor` and **no** `valid` member (the status carries validity) — **as built: the answer carries `dryRun:true` as its own marker (a preview row is byte-identical to a committed one)** | envelope | absent |
| P13 | **`approveFact` is refused outright** (`approval-deferred`) until §4.4 — no attestation block is ever returned by this unit | envelope | absent |
| P14 | the bus ask is **one per call**, **uncached**, times out as `batch-preview-timeout`, and a late reply is never adopted — **⟶ MOVED to the corpus-consumer unit (§8): the 3000 ms clock, the cache and the `no-reply` rule all live in the corpus, and here gnosis is the RESPONDER. As built, gnosis keeps only the timeout WORD on its service door** | — | — |
| P15 | the engine's final state after the preview equals its state before (nodes, edges, revision read back) — **as built: three live checks, one per read, plus the answer's absence set** | **live** | absent |

**Harness required (as built):** the harness EXISTS — `scripts/verify-gnosis-unit.mjs`, D-98's engine-free battery, which evaluates the deployed
artifact's `entry` against a scripted `ctx` whose `gnosis` service the test owns. It gains a `POST /batch` arm written to `src/wire/batch.rs`
(the constants, the `atomic`/`dryRun`/`operations` decode order, the request-level vs op-level failure encodings, and the preview body), because
a scripted engine written to OUR intent would let P3/P4 go green on a body the wire refuses.

**Out of scope:** `cascade_commit`/`rollback`/`bundleView` and the state machine; `commitIntent`/`committing` (§8 row 1 renamed it); `externalPending`; the ordering; the
authority policy; `approveFact`; every engine op's semantics.

**Layer (RCA-12):** P7 and P15 are live rows; P9's mapping is envelope and its "stub half" does not exist (see its cell); the rest are envelope.
**No app-green may be claimed from this unit** — the assembled claim needs the corpus write + the engine batch from one operator action, and that
is a later unit by design.

## 7. Open questions for gate 3

1. Is `commitIntent` (§8 row 1's name for `intent`) written by the **corpus** (it owns the bundle) or by a **third record**, given the engine's leg is the mirror owner's? The
   deferred set crosses that boundary, so the record has to be readable by both.
2. Does the bus pair's `kind` discriminator survive a **commit** (a long-held ask) or does the commit need its own correlation and timeout?
3. P2's request-builder row assumes commit and preview share a builder; if the commit path grows a deferred retry (it will), is the shared body
   still identical, or does the builder take the deferred set as an input?
4. `state:'committing'` is a **bundle** state; the deferred set is per **item**. Is `committing` + `deferred` sufficient, or does an item need its
   own `state:'deferred'` written durably (which would be a second writer on the same record)?

---

## 8. v2.1 — corrections from gate 3 (change analysis, `2026-12-20`)

Gate 3 ran over v2 and contradicted five of its names. The names lose; the shapes stand. **Apply these before any code.**

| # | v2 | corrected |
|---|---|---|
| 1 | `intent: {ops, corpusRevision, engineBases, deferred, at}` | **`commitIntent`** — `intent` is already a **string** (`'edit' \| 'delete'`) on the bundle, pinned by `verify.mjs:1315` and present in both corpus-unit fixtures. Retyping it would red the unit for an unrelated reason. One writer (`persistCascades`), one receipt, no third record |
| 2 | `bound: 'ops' \| 'request-bytes' \| 'pre-images'` | `bound` is already a **NUMBER** in the `cascade-too-large` family — those five rows are the CORPUS module's (`astrographer-corpus/index.ts:1585/1624/1649/1657/1776` as this unit left them; they read 1567/1606/1631/1639/1758 before it) — and this module has none of its own. Keep the number; add **`boundKind`** as the discriminator |
| 3 | P4 forwards `atomic:false`; P8 maps request-level bare bodies separately | one body shape, one local name: `{status:'refused', reason:'batch-rejected', engineCode:'validation_error', message}`, the wire's code kept as a member (the ONE exception is deliberate and P7's: an op-level `conflict` keeps its own repairable name, `batch-conflict`) |
| 4 | P13 "refuses `approveFact`" | there is **no `approveFact` TOOL** in the module (before this unit the word appeared nowhere; now the only occurrences are the local refusal at `index.ts:1871`, its comments, and the spec). The row refuses `{method:'approveFact'}` in the **local ops table** as `approval-deferred`, and asserts **no attestation member appears anywhere** (`grep attestation` = two hits, both message/comment text) |
| 5 | "the census grows 108 → 109" | **108 is docs-only and asserted in zero batteries** (`verify:auth` PRINTS the module-tool census as a note every run and asserts nothing). The single census pin is **`verify.mjs:3881-3896`** — before S3 it was 3887-3894, hard-coded **22** names with a "(twenty-two)" label; **S3 discharged it**: 23 names, "(twenty-three)". P1 splits: **P1a** artifact census (envelope red/green, shipped) and **P1b** the recorded guest-reachability note — as built it is the boot-C figure **printed** by `verify:auth` plus the doc rows (`pending.md`, `DEFECTS.md`), NOT a brittle assertion for an unadopted policy |

**Two baseline facts the plan must carry.**

- **`npm run check` does not reach the unit harness**: the chain is `&&` and `verify.mjs` exits 1 on D-92 (`24 + 872 = 896`; **871 PASS / 1 FAIL on a fresh profile**, **867 / 5 on a standing one**, measured `2026-12-20` on this unit's gate — the extra reds are the search-count rows of D-92's profile-history class plus a retryable `realm-timeout`, D-85/D-93's class), so `verify-corpus-unit`, `verify-gnosis-unit` and `verify-event` did not run in the recorded pass. Until D-92 is fixed, **every DONE row names the battery it invoked directly**.
- **A batch body has no `payload.method`**, and the existing harness dispatches on `payload.method` and 404s everything else — so S1's `/batch` arm must dispatch on `Array.isArray(payload.operations)` **first**, or every batch looks like a missing route in the only harness that can test it.

**Rows corrected.**

- **P2 splits.** *P2 (now):* for a fixed operations list, the preview and commit envelopes differ **only** by `dryRun`. *P2b (the commit unit):* the op projection emits one op per **expressible** item and none for a deferred one, and a deferred retry sends the same wrapper over the smaller list. Leaving P2 as one row invites it to be quietly weakened when the retry lands.
- **P9's layer:** the *mapping* is an envelope row (`answered(401,{code:'unauthenticated'})`), and a 401 is **structurally unreachable** through this deployment's transport (the bridge injects the boot token). **No stub half exists**: a 401 cannot be produced through this transport, so the row is engine-free and says so.
- **P14 moves** to the corpus-consumer unit: the 3000 ms clock, the cache and the `no-reply` rule all live in the corpus; gnosis is the responder here.
- **`createDocument` is already a corpus op word** (`edit_batch`, `astrographer-corpus/index.ts:2447-2522`) with a different meaning — the preview's argument is **`operations`** (the wire's word), never `ops`.
- **The leaf is `rag.gnosis_batch_preview`** — `rag.batch` is taken (the corpus's `edit_batch` alias, `astrographer-corpus/index.ts:3177`).

**Silent failures to pin deliberately** (the class of D-95/96/97/98): the **scripted engine's fidelity to `batch.rs`** (write it to the engine's decoder, not to our intent, or P3/P4 go green on a body the wire refuses); the **missing-`kind` default** (the gnosis listener must default `kind` absent → `chunk-impact` **before** the corpus starts sending one, or every chunk ask in the field dies with a green fake peer); the **reply-side `kind`** (the chunk cache's put is gated only on `reason === ''`, so a preview reply would be served later as a chunk neighbourhood); and **`verify.mjs`'s census pin** (the only one that exists).

**§7's four questions, answered.**

- **(a) Who writes the durable marker: the corpus, in the bundle record, as `commitIntent`** — one writer, one receipt. A third record would be a second writer on one transaction, which is what the `cascades.json` split already cost (D-79). "Readable by both" is satisfied by the **answer**, not a shared file: the cross-boundary datum (`engineBases`, `unresolvedTargets`) is small, one-directional, and only the mirror owner can produce it — which is why Unit 1 is the prerequisite for a correct `commitIntent`.
- **(b) `kind` survives the PREVIEW; the COMMIT needs its own namespace, a stated longer timeout and a no-retry rule.** A retried commit is unsafe on this wire: `createDocument` mints its own id, so a retry after a lost reply creates a **second document silently** — the one op a bundle's engine leg actually needs. Answer word: `batch-commit-timeout`, rule: **never retry; re-derive**.
- **(c) The wrapper survives; the projection must take the deferred set** — hence P2/P2b.
- **(d) `state:'committing'` + `commitIntent` on the bundle, `state:'deferred'` on the item's EXISTING member, one writer.** Two rules make it real: `cascade_commit` must **refuse** a `deferred` item named in `writes` by name (or the deferred half is committed anyway — D-97's shape), and the pane's Commit filter (`astrographer-corpus/index.ts:2985`, today only `skipped`/`external`) must skip `deferred` too. New `state` words need a §2a row and a corpus-unit fixture carrying them; keep the members **optional and validated when present**, because `loadCascades` checks only `epoch`+`state`.

**Steps, in red→green order:** **S1** harness + rows (P1a×2, P2, P3×2, P5, P10×2, P11, P12, P13, P4/P8×3 — the 14 the red run reported; P9's mapping row joined in S6) → **S2** the tool → **S3** the census pin at `verify.mjs:3887` → **S4** the bridge arm (the **only** skippable step) → **S5** the `kind` extension (gnosis first, tolerant of absence) → **S6** live P7/P15 above the stub bind → **S7** docs + the unit's own adversarial and doc-review gates.


---

## 9. Unit 1 AS BUILT (`batch-preview-1`, `2026-12-20`): red → green, the gate, and the two review gates

### 9.1 The red→green table (every row RUN, in this order)

| step | red (measured) | green (measured) |
|---|---|---|
| **S1** rows (the parent pass's TestWriter) | `verify-gnosis-unit` **14 FAIL / 14 PASS** — every red an `unavailable/tool-missing` answer, i.e. red for the right reason: P1a×2, P2, P3×2, P5, P10×2, P11, P12, P13, P4/P8×3. The 12 D-98 rows and the two `batch.rs` harness-fidelity rows (`H-1`/`H-2`) were green before and after | — |
| **S2** the tool (`index.ts` 1.8.0) | the same 14 | `verify-gnosis-unit` **28/28** (31/31 after the review gates' two argument rows) |
| **S3** the census pin (`scripts/verify.mjs`) | the pin held 22 names and a "(twenty-two)" label | `npm run verify`'s census row PASS (the rest of that battery: 871 PASS / 1 FAIL on a fresh profile, 867 / 5 on a standing one — all documented) |
| **S4** the bridge arm (`|| path === '/batch'`, exact) | **measured against a stripped copy of the bridge**: `POST /batch` → `404 {"code":"bridge_path_refused"}` | the engine's own `payload{valid:true, results:[]}`; `/batch/`, `/batches`, `/batch?probe=1` still `bridge_path_refused` |
| **S5a** the gnosis listener's `kind` default (committed ALONE, corpus untouched) | — (a structural default; the failure mode is a dead chunk ask, which the C3 rows would show) | `verify-corpus-unit` **114/114** against the untouched corpus module, and `verify:gnosis`'s live C3 rows green |
| **S5b** the corpus side (`kind` on the ask; the discriminator on the reply) | with the guard disabled: `C3-19` read `{"cache":"hit","watermark":"w-foreign","items":"workflow"}` — the preview reply SERVED as the chunk neighbourhood | `C3-18..20` green, corpus-unit **114/114** |
| **S6** live P7 / P15 / P9 | P9's mapping row: `answered(401,{code:'unauthenticated'})` → `batch-rejected` (WRONG class) | P9 green; `verify:gnosis` **141 PASS rows**, exit 0 — P7 answers `batch-conflict` at op 2, P15 reads nodes/edges/revision back unchanged, and the bridge's preview-only guard refuses a commit body |

### 9.2 The unit's ADVERSARIAL pass (read-only, after the greens) — findings and their fixes

The pass attacked authorization, malformed inputs, the byte counter, the refusal map, the response half, the `kind` discriminator and the bridge
arm. **FIXED in the same pass (host-side):**

1. **The reply's answer-copy loop could overwrite `kind`/`requestId`** (only `status` was protected): a future answer member named `kind` would
   rewrite the discriminator to `'chunk-impact'` and carry a preview answer into `chunkCachePut` — the exact S5 hole. **Fixed:** both members are
   stamped AFTER the copy.
2. **The bus branch had no rejection path** (its chunk sibling has one): a throwing preview left the asker to time out and raised an unhandled
   rejection. **Fixed:** a `.catch` answers `engine-unavailable` on the pair.
3. **`op.method` was read twice** (gate, then projection): a getter could pass the allowlist and project another method. **Fixed:** one read.
4. **The copied `args` inherited `Object.prototype`**: an own `__proto__` key re-pointed the object's prototype and vanished from the body — the
   preview then described an op the caller did not send, and the object handed to the future commit path was poisoned. **Fixed:**
   `Object.create(null)`.
5. **An op-level refusal with no `error` object** answered `engineCode:''` + `message:''` — a phantom wire code. **Fixed:** the member is omitted
   and the message says what the engine left out; a non-numeric `failedOp` is omitted rather than nulled.
6. **A `200 {valid:false, results}` was reported `answered`** (unreachable today — the wire pins `valid:true` and answers failures in the failure
   shape). **Fixed:** refused, named as a body that contradicts the wire.
7. **A preview row is byte-identical to a committed one.** **Fixed:** the answer carries `dryRun:true` as its own marker (P12's absences hold).
8. **The transport's own refusal reason was dropped** (`service-body-refused` vs an absent engine are different problems). **Fixed:** the reason
   rides the message.
9. **The bridge forwarded `/batch` unexamined**, so ANY loopback client could reach the engine's COMMIT path — including `approveFact`, the op
   §4.4 defers — around the module. **Fixed (with a recorded decision):** the host now requires `POST` and a body whose `payload.dryRun` **is
   `true`**, answering `bridge_method_refused` (405) / `bridge_commit_refused` (403). This is the ONE arm of the bridge that inspects a body, it
   is the transport enforcing the contract's own preview-only rule, and **the unit that lands the commit path deletes it** — §13
   REPLACED it with the opt-in admission (the same refusal word, the env named, one pure function behind it).
10. **`{ops: [...]}`** (the corpus `edit_batch` argument, one letter away) cost a round trip that blamed the engine. **Fixed:** a local
    `value-invalid` naming `operations`.
11. **`wikiId` was documented and unread.** **Fixed:** it fills an op that names no wiki of its own (a batch is asked about ONE wiki; a fact op
    carries no path segment), and an op's own `args.wikiId` is never overwritten.

**Recorded, NOT fixed (they are decisions, not defects):** the existing fact writers forward a caller-named `authority` over five tokens while
this unit's batch projection caps it at `Agent` — capping the single-write path is §4.4's authority decision and is parked (`docs/pending.md`).
**No package defect was found** in `../Gnosis`: `batch.rs` behaves exactly as the guide says (byte-first limits, `dryRun` defaulting to `false`,
`{valid,results}` with no tokens, `skip_serializing_if` on `attestation`), so no handoff entry is warranted. One **host-package** observation is
recorded in `DEFECTS.md`: `provident-electron`'s `SERVICE_BODY_LIMIT` is exactly the batch request cap (1 MiB), so a legal near-1 MiB preview
whose RESULT ROWS are large is refused by the service door and can only be named `engine-unavailable`.

### 9.3 The unit's DOCUMENTATION review (read-only, after the adversarial pass) — drift found and fixed in the same pass

The reviewer reconciled this spec, the five active trackers and the three cross-spec files against the source and the deployed artifact. **Fixed
here:** §6's P4 (superseded, not constructible), P6/P7 (`failedItem` deferred — a corpus index space this leaf does not have), P2 (the op
projection, not "clock fields"), P14 (moved), the "no harness exists" paragraph (it does — D-98's), P9's "stub half" (there is none); §8's row 2
(the five `cascade-too-large` rows are the CORPUS's and moved +18 with this unit's own edit), row 3 (`batch-conflict` named as the one
exception), row 4 (`grep = 0` was falsified by this unit's own refusal), row 5 (the pin is `verify.mjs:3881-3896`, 23 names, "(twenty-three)",
and 108 is asserted in zero batteries while `verify:auth` PRINTS it); §1.10's guard citation (1311-1320, never 1214-1225); the `intent` →
`commitIntent` annotations; the `externalPending` battery citation (`verify-gnosis-live.mjs:1313`); the corpus line numbers this unit moved
(2447-2522, 3177, 2985); the baseline arithmetic (872 checks; 871 PASS / 1 FAIL fresh, 867 / 5 standing); this section's provenance figures. **Also fixed in the
trackers:** a dated FEATURE-MATRIX block this pass had wrongly rewritten (restored — dated records are not renumbered), its 29-row
arithmetic, the `107`-distinct-NAMES label, the `boundKind` claim about `'pre-images'` (nothing emits it), two missing §2a(i) rows
(`value-invalid`, `unknown-kind`), README's 871→872 and its `verify:gnosis`/`verify:gnosis-unit` descriptions, DEFECTS' D-92 re-measurement for
this pass, the FR-24 request file's 108→109, and the stale `1.7.0 / 22 / 41` present-tense claims in `SPEC-impact-cascade.md`,
`SPEC-modular-split.md` and `ER-02`. The review records are archived under `archive/reviews/2026-12-20-batch-preview-1-*.md`.

**What the unit does NOT claim (RCA-12).** No app-green: no UI element moved (the four engine panes, the ten `requests` entries and the one
service declaration are unchanged), so the assembled-app claim has no subject. The commit half — an operator action that writes through the
batch with `commitIntent`/`committing` — is a later unit, and nothing in this one can write.

---

## 10. DECISIONS `2026-12-20` (owner) — the three open questions, answered

### 10.1 Authority is CONFIGURABLE, not a constant

Two knobs, admin-controlled, with the **engine recording and the shell enforcing** unchanged:

| knob | values | default | effect |
|---|---|---|---|
| `approval.requireSession` | `true` / `false` | **`true`** | when `true`, an `approveFact` op is refused unless the request carries an authenticated operator session; when `false`, the module's own identity is sufficient |
| `approval.agentMayApprove` | `'deny'` / `'propose'` / `'direct'` | **`'propose'`** | `deny` → no approval from the app at all; `propose` → an agent may stage an approval but the commit of that op needs a human act; `direct` → an agent may approve as itself, with `authority` capped at `Agent` |

**Where the policy lives.** The shell is the authenticated session's owner and the sole writer of the `workspace` family, so the policy is a **`policy` member on `workspace`** (persisted, one writer), surfaced as two authored controls in the **settings pane** (the S1 precedent: a per-app preference belongs there, not on a document page). The approval-issuing module reads it over the bus and **caches it with the session identity**, refusing by name when it is absent (`policy-unavailable`), never falling back to a permissive default.

**The hook shape** (what "expose hooks" means concretely):

1. a **declarative ceiling** in each approval-capable module's manifest (`capabilities.auth` gate: approval surfaces require `user|admin`) — the static floor no record can raise;
2. a **runtime policy read** from `workspace.policy` — the admin's variable setting, which may only *narrow* the ceiling, never widen it;
3. an **audit row on change** (who changed which knob, from what to what), because a policy you can change silently is not a policy.

**Enforcement points, each a refusal by name:** `approval-denied` (knob `deny`), `approval-needs-human` (`propose` and no human act), `approval-needs-session` (`requireSession` and no session). All three are **local** refusals at the op index — the engine is never asked.

### 10.2 `gnosis_sync` runs AUTOMATICALLY before a commit — as a named pre-phase

The owner's challenge is correct: refusing a bundle because the engine has not caught up teaches the operator to run a command we can run ourselves. The rule becomes:

1. **Phase 0 — prepare.** Before `commitIntent` is written, the corpus asks the mirror owner for the bundle's coordinates; if any item is not mirrored, it runs a **bounded sync** (bounded by document count and by a stated deadline) and re-asks **once**.
2. **The sync's effects are pre-commit and idempotent** — that is what makes it safe to do automatically: it writes only the projection the corpus already holds, it is receipted (D-98's `conflicts[]`), and a failure there aborts **before** anything is committed, answering `cascade-prepare-failed` with the document and the reason.
3. **What still refuses:** an item that is *still* unmirrored after the sync, and any item whose `links[]` carry a **broken target** (corpus-knowable — the engine would answer `422 unresolved_reference` on publish). That is `cascade-deferred` with the item list, unchanged in shape from option B — now reached only when automatic preparation could not make the bundle expressible.
4. **Cost, stated:** up to two engine calls per unmirrored document, serial, before the commit's clock starts. The pre-phase therefore reports its own duration and document count, and a commit's total budget is *prepare + batch*, not one number.

**Why not hide it inside the batch:** the eight ops cannot mirror a target (measured: `createDocument` mints its own id, yields 0 nodes/0 edges, and a later op in the same batch 404s), so the preparation physically cannot be part of the transaction. Naming it a phase is the honest version.

### 10.3 `commitIntent` + `committing` — option **A** (decided)

A `commitIntent` **object** member on the bundle (`{operations, corpusRevision, engineBases, deferred, prepared:{documents, durationMs, conflicts}, at}`), with `state:'committing'` written and **receipted before either leg**, one writer (`persistCascades`), one receipt. Then corpus → engine → `'committed'`. A relaunch finds a `committing` bundle, and `cascade_get` says **"started, unconfirmed"**; the probe compares against `commitIntent` in both directions. A commit over a `committing` bundle **refuses** (`cascade-committing`) rather than re-snapshotting. Name it `commitIntent` — `intent` is already a string on the record.


---

## 11. AS BUILT — Part 1: configurable authority (§10.1), `2026-12-20`

### 11.1 The red→green set (envelope layer first)

| row | red (measured) | green (measured) |
|---|---|---|
| **POL-0** the artifact's declarative ceiling: `capabilities.auth.gates.tools.gnosis_batch_preview === ['user','admin']` | red — `capabilities.auth` absent | green |
| **POL-1** no policy over the bus → `policy-unavailable` at the op index, zero requests | red — `approval-deferred` (the pre-unit word) | green |
| **POL-2** `agentMayApprove:'deny'` → `approval-denied` at its index, zero requests | red | green |
| **POL-3** the DEFAULT `propose` → `approval-needs-human`, zero requests | red | green |
| **POL-4** `direct` + `requireSession:true` + no operator session → `approval-needs-session` | red | green |
| **POL-5** `direct` + `requireSession:false` + an operator session → the op is ACCEPTED, the preview forwarded with `dryRun:true`, the projected op carries `caller:'astrographer'` and `authorship:{source:'Agent',authority:'Agent'}` (the cap), and the answer names `approval:{decision:'granted',authority:'Agent'}` | red | green |
| **POL-6** the ceiling cannot be WIDENED by the record: `direct`+`requireSession:false` + a guest session → `approval-denied` naming `ceiling:'user|admin'` | red | green |
| **POL-7** an approval op that supplies its own `caller`/`authorship` → `value-invalid` at its index, zero requests, no `attestation` anywhere | red | green |
| **POL-8** the policy is cached WITH the session identity (one ask per session) and a session change asks again (exactly once) | red | green |
| **POL-9** a malformed policy answer is `policy-unavailable`, never a guess | red | green |
| **P13 (superseded wording)** §8 row 4's "no approval surface" becomes two measured halves: a GRANTED approval's preview DOES carry the engine's `attestation` block (so the arm is real) and the default policy's refusal carries none | red (the old row expected `approval-deferred`) | green |
| **POL-AUDIT** (corpus-unit) a policy change writes ONE durable journal row naming who/knob/from→to; an agent-authored change is `who: agent`; an event naming no knob writes nothing | red (no listener) | green |
| **POL1** (verify, assembled) the settings pane AUTHORS the two knob rows, the value row and five option buttons, each a `list_targets` row with its own handler; a real press writes `workspace.policy` and the pane repaints (`is-selected` + value row); the change lands an audit row `propose → deny (who: operator)`; the second knob moves independently; an AGENT's data-route write is audited as `who: agent`; an unactionable policy is `policy-invalid` at BOTH addresses and the standing policy survives; the pane restores the defaults | red (no authored rows) | green (9 rows) |
| **POL1 live** (verify:rich) the whole group stands in the pane body's FIRST viewport at `bodyScrollTop 0`, every option is hit-testable to itself, and a REAL mouse press moves the durable record (`deny`) and the paint | red | green (5 rows) |

**Measured figures.** `verify-gnosis-unit` **31 → 42** rows; `verify-corpus-unit` **114 → 117**; `verify` gains **9** POL1 rows; `verify:rich` gains **5** POL1-live rows (**217 → 222**); `verify:auth` gains **1** ceiling row (**20 → 21**) and its census note moves **109 → 108** module tools for a guest. The gnosis module is **1.8.0 → 1.9.0**, the shell **1.4.0 → 1.5.0**.

### 11.2 Where each hook landed

1. **The ceiling** is the manifest (`capabilities.auth.gates.tools.gnosis_batch_preview`) **and** a re-check in the module (`ctx.auth.roles()`), because the policy is a store value and a value cannot raise a declaration.
2. **The policy** is `workspace.policy` — `{approval:{requireSession:boolean, agentMayApprove:'deny'|'propose'|'direct'}}`, defaults `{true,'propose'}` — validated by the family's shape (`policy-invalid: …`, both addresses, the member named). The shell writes it (two authored controls); the gnosis module reads it over the bus (`module:astrographer-gnosis.policy-request` → `module:astrographer-shell.policy-reply`), caches it with the session signature, drops the cache on `ctx.auth.onChange`, and refuses `policy-unavailable` on absence or a malformed answer.
3. **The audit row** is the corpus's: the shell emits `module:astrographer-shell.policy-changed {who,knob,from,to}` and the corpus appends `policy-changed` to its journal immediately (`appendJournal`, not the queued `journalAdd`). The ONE audit door is the record's own delivery (`observePolicy`), so a press and an agent's `provident.data.write` are attributed by the same code and the `from` is the previous OBSERVED value.

### 11.3 Adversarial pass (read-only, after the greens) — findings and their fixes

1. **The reader unwrapped the LEAF and read the BRANCH as the value** — measured live: over a record holding `deny` the shell answered the DEFAULTS (`propose`), so the pane never repainted, the audit emitted nothing, and the NEXT knob's read-then-write wrote `propose` back over `deny`. **Fixed:** one pair of helpers (`leafMember`) applied at every level; POL1's "second knob" row is the regression test.
2. **Two audit rows for one press, one of them naming the wrong `from`** — the write path emitted its own row from a captured copy while the store delivery emitted another from the record; the in-memory record had already advanced, so the operator row read `deny → deny`. **Fixed:** the write path only MARKS who is writing (`policyAttribution`); the delivery emits, and `policySeen` advances only when a row is emitted (so a stale read is a no-op).
3. **A top-K write could DROP the policy** — the family root is written whole, and `writeWorkspace`/`writeWorkspaceSettings`/`applyStageMode` each named a subset. **Fixed:** every writer carries `policy`, so a stale top-K write cannot leave the approval module answering `policy-unavailable`.
4. **The policy record is `module+agent`, so an AGENT can write it.** Recorded, **not** a package defect and **not** an escalation: the module checks BOTH the ceiling and the policy, so a widened record cannot admit a session the manifest gate refuses (POL-6), and the change is audited as `who: agent` (POL-AUDIT). Left as the family's declared authority; noted in `docs/pending.md`.
5. **The settings pane had to grow** (160 → 380 px, i.e. a 352 px body) for the two groups to sit in the body's first viewport: a control below the fold is the G2 failure. Re-measured live (mode group 118 px, policy group 207 px, the value row wrapping to three lines in the 60 px-wide body) and the pins in `verify` A1 and `verify:rich` were re-stated.

**No package defect was found** (`provident-electron@0.3.0`) — the `ctx.auth` seam (`roles`/`has`/`onChange`) is exactly what this rule needed, and a role gate on one tool removes it from the guest's list without touching any other surface.

---

## 12. AS BUILT — Parts 2 and 3 (§10.2 automatic preparation, §10.3 `commitIntent` + `committing`), `2026-12-20`

### 12.1 The red→green set

| step | red (measured) | green (measured) |
|---|---|---|
| **the pre-phase's arrival** | `verify-corpus-unit` **16 FAIL** the hour the phase shipped — every engine-free commit answered `cascade-prepare-failed` because the harness's world had no mirror owner to ask | with the harness peer + the 8 rows below: **125/125** |
| **PREPARE-1..4** | red (no ask, no receipt, no `prepared` on the answer) | one ask per commit on the existing pair with the sync's two bounds; the answer carries `{documents, durationMs, conflicts}`; the commit lands one durable write and bumps the revision once; the corpus never asks twice |
| **PREPARE-5..8** | red | a broken target refuses `cascade-deferred` `broken-link-skipped`; a sync refusal answers `cascade-prepare-failed` naming the document and the reason; an item still unmirrored refuses `cascade-deferred` `target-not-mirrored` (receipt with D-98's `conflicts`); the deferred set is SCOPED TO THE WRITES |
| **PREP-1..3** (gnosis) | red (no prepare answer existed: the ask fell through to "an unrecognised kind") | coordinates from the mirror with zero engine calls when everything is mirrored; a bounded sync honouring BOTH bounds with the ONE mirror re-read; `sync-failed` naming the document |
| **INTENT-1..3** | red (no `committing` snapshot, no `commitIntent`) | the intent is persisted and receipted BEFORE the corpus leg, complete and pre-image-free, with the engine bases and the bundle's `intent` string untouched |
| **INTENT-4..6** | red (no `stateNote`, no `cascade-committing`, no `prepared.unavailable`) | a `committing` record is nameable across a relaunch ("started, unconfirmed"); a re-commit refuses `cascade-committing` and keeps the FIRST intent; a mirror owner with no store is absent and the corpus leg commits |

**Two rows re-stated deliberately, because the decision moved their subject.** `verify-corpus-unit`'s **S0-a22** ("two overlapping
commits: the second answers `corpus-busy`") now reads `cascade-committing`: the first commit's `commitIntent` is written and the
bundle flipped to `committing` BEFORE the corpus leg, so the second commit meets a STATE, not just a busy door — it is refused by
the more precise word and still lands nothing. **D-79-10** ("a commit whose RECORD write is refused names `cascade-record-failed`
on a `committed` answer") is unreachable by design now: the intent IS the record write that comes first, so a refused record refuses
the COMMIT and the corpus never lands with an unrecorded act.

**Measured counts.** `verify-gnosis-unit` **42 → 47** (5 PREP), `verify-corpus-unit` **117 → 131** (8 PREPARE + 6 INTENT + 1
unavailable row folded into INTENT-6), `astrographer-gnosis` **1.9.0 → 2.0.0**, `astrographer-corpus` **1.9.0 → 1.10.0**. No tool,
leaf, pane, `requests` entry or family is added by either part: the census does not move.

### 12.2 The boundary this unit drew, and why it is recorded rather than hidden

§10.2 says a failed sync "aborts before anything commits". It does not say what a mirror owner with **no store at all** should
answer, and the two cases are different facts:

- **the engine REFUSED** a sync write → `{status:'refused', reason:'sync-failed', documentId, message}` → the corpus answers
  `cascade-prepare-failed` and nothing commits (decided; PREPARE-6);
- **the mirror owner has no store to prepare against** (no wiki the engine will accept) → `{status:'answered', unavailable:true,
  sync:{unavailable:true}}` → the corpus commits ITS OWN leg and reports the engine leg as outstanding
  (`prepared.unavailable:true`; INTENT-6). This is the one case the decision does not name, and it is the case D-79 already rules
  on ("the corpus leg makes zero engine calls" — an engine-less deployment still commits), so the unit keeps D-79 and names the
  absence on the receipt instead of turning a missing engine into a refusal that says "the engine refused".

**Consequence, stated:** with §10.2's phase in place, a bundle whose items are unmirrored and whose engine REFUSES the sync cannot
be committed. That is the decided cost (the commit's engine leg must not silently diverge), and `verify:cascade-persist` — which
proves the corpus leg's durability with no engine at all — stays green because that arm is the ABSENT one.

### 12.3 Part 3's shape, and what it does NOT ship

`commitIntent` = `{operations, corpusRevision, engineBases, deferred, prepared, at}`; `state:'committing'` beside it, both written
by `persistCascades` and receipted (`intentWrite`) before the corpus leg. `operations` is the CORPUS projection of the writes
(`cascadeWriteOps` flattened, `{op, documentId, …}`), `corpusRevision` the revision the intent was prepared at, `engineBases` the
mirror's coordinates keyed by CORPUS id (`{<corpusId>:{documentId, revision}}`), `deferred` present and empty (a bundle that carries
a deferred item is refused at PREPARE, before the intent), `prepared` the pre-phase's receipt.

> **SUPERSEDED `2026-12-20` by §13** (kept as filed — dated records are not renumbered). The engine's batch COMMIT is SHIPPED:
> §13 replaces the preview-only bridge guard with a DELIBERATE, OPT-IN admission (`PROVIDENT_ALLOW_BATCH_COMMIT=1`), sends the batch
> over the bus (`kind:'batch-commit'`), and inherits exactly what this paragraph promised — `batch-commit-timeout` with a NO-RETRY
> rule (`createDocument` mints its own id, so a retry after a lost reply creates a second document silently: the rule is `rederive`).

**The engine's batch COMMIT was NOT shipped in THIS unit.** The bridge still refuses a `/batch` body whose `payload.dryRun` is not
`true`
(§9.2 finding 9), so the corpus → engine leg of option A has no transport: the bundle reaches `committed` when the CORPUS leg lands
(and the engine leg is the prepare's own projection, pre-commit). **The unit that lands the batch commit deletes that bridge guard
and adds its own deliberate arm** — a commit sent over this app's bus inherits `batch-commit-timeout` and a NO-RETRY rule
(`createDocument` mints its own id, so a retry after a lost reply creates a second document silently).

### 12.4 Adversarial findings (read-only, after the greens) — fixed in the same pass

1. **The prepare answer's `kind` could be rewritten by the copy loop** — it cannot: the responder stamps `kind`/`requestId`/`phase`
   AFTER copying the payload (the S5 rule, reused).
2. **A prepare reply could be adopted as a chunk neighbourhood** — the corpus's reply handler settles `kind === 'batch-preview'`
   BEFORE the chunk arms, with no watermark move and no cache put; a stray prepare reply for an un-issued id is ignored.
3. **The bounded sync could exceed its own bound** — the cap is `min(maxDocuments, documents.length)` and the deadline is checked
   BEFORE each document; what the bound leaves unmirrored is REPORTED, never silently dropped (PREP-2b).
4. **A sync's "nothing to send" and "the write did not land" were the same row shape** — `gnosisSyncDoc` now sets `refused:true`
   when the engine answered nothing, which is what makes `sync-failed` possible (and what keeps a failed document from being
   counted as sent).
5. **An engine-free commit had two possible wrong answers** (a silent commit or a false "refused") — named apart: absent vs
   refused (`unavailable`), recorded in §12.2.
6. **`commitIntent` could be adopted from a malformed record** — `adoptCascades` validates it when present (an object with a
   numeric `at` and an `operations` array) and refuses the record by name otherwise; the bundle's `intent` STRING is untouched.

---

## 13. AS BUILT — the ENGINE COMMIT ARM (§10.3's second leg), `2026-12-20`

§12.3 ended with a promise: "the unit that lands the batch commit deletes that bridge guard and adds its own deliberate arm". This
is that unit, and it is the LAST piece of option A. It adds **no tool, no leaf, no pane, no family, no `requests` entry and no
service declaration** — the census is unmoved, and the module versions move instead (`astrographer-gnosis` **2.0.0 → 2.1.0**,
`astrographer-corpus` **1.10.0 → 1.11.0**).

### 13.1 The red→green set (every row RUN, in this order)

| part | red (measured) | green (measured) |
|---|---|---|
| **BRIDGE** (`scripts/bridge-admission.mjs`, the admission extracted from the proxy) | `BRIDGE-1`/`BRIDGE-2` FAIL — the module does not exist, so no decision can be driven engine-free | `verify-gnosis-unit` **BRIDGE-1/2** PASS (the default refusal, the 405, an admitted preview, the opt-in positive, the opt-in's ONE spelling, the omitted-`dryRun` arm and the GET on an opted-in deployment) |
| **GCOMMIT** (the module's commit door) | `GCOMMIT-1..7` FAIL — every ask answered `{reason:'unknown-kind'}`: the listener has no `batch-commit` arm | `verify-gnosis-unit` **57/57** (47 → 57: BRIDGE×2 + GCOMMIT×8 rows — GCOMMIT-1, -2, -2b, -3, -4, -5, -6, -7) |
| **COMMIT** (the corpus leg) | `COMMIT-1..4` FAIL (no ask at all: `commitAsks()` is empty and the receipt is absent) | `verify-corpus-unit` **COMMIT-1, -1b, -1c, -2, -2b, -2c, -3, -4** PASS |
| **DEFER** (the per-item set) | `DEFER-1..3` FAIL (no `deferred` member is written, no `cascade-item-deferred`, the pane filter knows two words) | `verify-corpus-unit` **151/151** (131 → 151: COMMIT×16 + DEFER×4) |
| **live** (`verify:gnosis`) | the OPT-IN row was authored before the implementation and first run against a bridge that still refused it | `batch-commit-1 live` PASS: the second real bridge (env set) forwards an explicit `dryRun:false` and the ENGINE answers its own COMMIT envelope `{results, commitTokens, cursor, valid}` — and **the live run CORRECTED the row's first claim**: the wire's commit body DOES carry `valid` (batch.rs:608-629); what a preview cannot carry is the RECEIPT |
| **live, COMPOSED** (`verify:gnosis`, three rows) | authored after the adversarial pass found the joined path unmeasured (its finding 16) | the whole chain, once per deployment: DEFAULT → `cascade-failed` naming the host, the corpus restored, the intent DROPPED and the SAME bundle accepted for another attempt; OPTED IN (a second bridge on the same ports, same engine store) → `committed` with `engineReceipt {commitTokens:['327'], cursor:'327'}`, the bundle `committed`, the ENGINE's revision `1 → 2` and its Content node holding `# C6 opted leaf\nTHE ENGINE MUST HOLD THIS` |

**Measured counts.** `verify-gnosis-unit` **47 → 57**; `verify-corpus-unit` **131 → 151**; `verify:gnosis` **141 → 145** rows
(exit 0). `verify`'s assembled rows are unchanged in count (the corpus's engine leg is the ABSENT arm there — no bridge, so the
prepare answers `unavailable` and no ask is made), and `verify:auth`'s census note is unmoved (no tool was added).

**One row re-stated deliberately.** `PREPARE-5` used to claim `cascade-deferred` leaves "the corpus, the journal and the bundle
untouched". The bundle is no longer untouched — the ITEM now carries `state:'deferred'` — so the row says what is true: the corpus,
the revision and the journal are untouched and the bundle stays `open` with the deferred mark on the item.

**One row re-stated by measurement.** `COMMIT-2` first claimed the restore leaves the revision unchanged. It does not: a restore is
a WRITE (the record genuinely changes back), and a revision is never reused for different content (the chunk cache is keyed by it),
so the corpus's revision advances by two across a refused commit (the leg, then the restore). The row now asserts the snapshot's
CONTENT byte for byte plus the monotonic counter.

### 13.2 The bridge arm — deliberate, and off by default

The `batch-preview-1` guard (a `/batch` body must say `dryRun:true`) was ONE arm of the host that inspected a body. §9.2 finding 9
said the unit landing the commit deletes it; **it is replaced, not deleted**, because the hole it closed (a loopback client
speaking to the proxy directly, around the module's local refusals) is still there:

| deployment | method | body | answer |
|---|---|---|---|
| default (no opt-in) | POST | `payload.dryRun: true` | **forwarded** (a preview writes nothing) |
| default (no opt-in) | POST | `payload.dryRun: false` **or absent** (the wire's default is a COMMIT) | **403 `bridge_commit_refused`**, the sentence naming `PROVIDENT_ALLOW_BATCH_COMMIT=1` |
| default (no opt-in) | GET | anything | **405 `bridge_method_refused`** |
| `PROVIDENT_ALLOW_BATCH_COMMIT=1` | POST | `payload.dryRun: false` **explicitly** | **forwarded** — the engine's own commit envelope comes back |
| `PROVIDENT_ALLOW_BATCH_COMMIT=1` | POST | `payload.dryRun` **absent** | still **403**: the opt-in admits an explicit commit, never an omission |
| `PROVIDENT_ALLOW_BATCH_COMMIT=true` (any other spelling) | POST | `payload.dryRun: false` | still **403**: one switch, one value |

The decision is ONE pure function (`scripts/bridge-admission.mjs`, `batchAdmission({env, method, body})`) so it is measurable
twice: exhaustively, engine-free, in `verify-gnosis-unit` (BRIDGE-1/2), and END TO END in `verify-gnosis-live`
(`batch-preview-1 live (bridge, PREVIEW-ONLY)` = the default refusal; `batch-commit-1 live (bridge, OPT-IN POSITIVE)` = a SECOND
real bridge, spawned with the env set on its own ports, forwarding an explicit commit whose body is the wire's pinned empty batch —
`operations: []`, which writes nothing). The proxy parses the SAME bytes it forwards: the admission takes the body as the STRING
that arrived, never a re-serialized object.

### 13.3 The module's commit door (the mirror owner's half)

`kind:'batch-commit'` on the EXISTING pair (a second pair would inherit D-58 and restate three rules). The ask carries what the
engine leg needs and nothing else:

- `documents`: the CORPUS records the commit wrote, so the projection can never read a stale mirror (the corpus's own text travels
  with the ask — the mirror's copy is updated by a `corpus-changed` delta that this leg must not race);
- `engineBases`: the `commitIntent`'s own bases (`{<corpusId>:{documentId, revision}}`), so the base the engine is asked to accept
  is the base the RECORD names. A document the bases do not cover is `value-invalid` naming it, with ZERO requests: a commit never
  invents a base revision;
- one `updateDocument` per document, at the engine id the intent recorded, with the graph this module projects from the record
  (`gnosisGraph`/`gnosisWireGraph`) — the same projection the sync sends, in ONE batch.

The mapping is the wire's own, and the answer says which arm it took:

| engine | the module's answer |
|---|---|
| `{results, commitTokens, cursor, valid}` | `{status:'answered', dryRun:false, results, commitTokens, cursor}` — `valid` is NOT forwarded (the status carries validity); a body with `results` but NO receipt is `engine-unavailable` ("not a batch COMMIT") |
| `{failedOp, failedItem?, error, applied:false}` | `{status:'refused', reason: applied? 'batch-partial' : (error.code==='conflict' ? 'batch-conflict' : 'batch-rejected'), failedOp, failedItem?, error:{code,message}, applied}` — the wire's shape, kept |
| `{failedOp, …, applied:true}` | **`batch-partial`**: the graph LANDED and a post-commit side effect failed — never retried, because there is nothing left to commit |
| the engine's bare `{code,message}` | `batch-rejected` + `engineCode` (the request-level arm) |
| the transport host's `bridge_path_refused`/`bridge_unreachable`/`bridge_commit_refused`/`bridge_method_refused` | `engine-unavailable`, naming the host body |
| `401 {code:'unauthenticated'}` | `engine-unavailable` (the auth tier refused before the dispatcher read the batch) |
| no answer (`timeout`/`no-reply`/a throw) | **`batch-commit-timeout`** — the commit's OWN word — with the rule in the sentence: `rederive`, never `retry` |

**The clock is stated ONCE, at the asking side**: `COMMIT_TIMEOUT_MS = 12000` in the corpus (longer than the prepare's 6000, because
a commit is a batch of up to 100 ops over documents preparation has already mirrored). The module's own arm names the same word
when the TRANSPORT loses the reply, because the service door's bound can expire first — one word, one number, no second clock.

**`gnosis_batch_preview` is unchanged.** The commit never travels through the MCP tool: `dryRun:false` THERE is still
`not-implemented`, with ZERO requests, and its message now says why (a commit arrives on the bus from the corpus, after its intent).

### 13.4 The corpus leg — and the four outcomes that decide the record

After `commitIntent` + `committing` and the corpus leg (order unchanged, §10.3's "corpus → engine → `'committed'`"):

1. **clean** → `commitFinish`: the bundle is `committed`, `engineReceipt {commitTokens, cursor, appliedAt}` is written ON the
   record and on the answer, ONE journal row (`cascade-committed`), ONE delta, ONE revision bump. The journal row is queued AFTER
   the engine's answer (it used to be queued before the corpus write) so history can never claim an act the engine refused.
2. **`applied:false`** → `commitRestore`: the corpus goes back to the snapshot **byte for byte** (a durable write, its delta naming
   the documents that went back), the bundle is re-marked `open`, `preImages`/`commitRevision` are cleared, the INTENT STANDS, and
   the answer is `cascade-failed` with `{failedOp, engineCode, applied:false}` + `restored`. NO journal row.
3. **`applied:true`** → `cascade-partial`: the corpus leg AND the graph landed, so the bundle IS `committed` and
   `enginePartial {appliedAt, applied:true, failedOp?, failedItem?, error?, message?}` names the side effect that failed; the
   answer is `{status:'committed', partial:true, reason:'cascade-partial', enginePartial}`. Never retried.
4. **no answer** → the bundle STAYS `committing` (the engine may have applied it), the corpus leg stands, and the answer is
   `batch-commit-timeout` naming `rederive`. Nothing is retried anywhere on this path.
5. **an absent mirror owner** (`prepared.unavailable`, §12.2's boundary) → NO ask at all: the corpus leg commits, the answer keeps
   `prepared.unavailable:true` and carries no receipt. D-79's engine-less deployment is unchanged, and it stays FAST: the engine
   leg is skipped, never waited for.

**A standing intent refuses a re-commit whatever the state word says.** `cascade_commit` refuses `cascade-committing` when the bundle
is `committing` **or** when it is `open` and still carries a `commitIntent` (the `applied:false` aftermath): an act that has an
intent is never re-snapshotted. S0-a22 (two overlapping commits → `cascade-committing`) is unchanged.

### 13.5 The deferred set, PER ITEM (§8 (d))

§10.2's option B refused the BUNDLE. The per-item half is what makes the refusal enforceable later:

| rule | where |
|---|---|
| an item preparation could not make expressible carries **`state:'deferred'`** on its EXISTING member (one writer, `persistCascades`, the same record), written BEFORE the `cascade-deferred` refusal goes out; a record already carrying the mark is not rewritten | `cascadePrepare` |
| a written item the prepare answer **did not place** (absent from `unmirrored` AND from the coordinates) is deferred too — the engine leg is built from those coordinates, and an unplaced item is a base that would have to be invented | `cascadePrepare` |
| `cascade_commit` **refuses** a write naming a deferred item, BY NAME at its index (`cascade-item-deferred`), LOCALLY — zero asks — and the rest of the bundle is untouched (a write naming an expressible item still commits) | `cascadeCommit` |
| the pane's Commit filter **skips** `deferred` (it skipped only `skipped`/`external`) | the corpus client half |

Re-deriving is the recovery: a new bundle takes fresh items, and `cascade_add`/`cascade_remove` write `pending`/absent.

### 13.6 What this unit does NOT claim (RCA-12)

No UI element was added, moved or resized: the four engine panes, the ten `requests` entries and the one service declaration are
unchanged. The **envelope layer** is what the 151 + 57 rows prove; the **pane layer** gains one paint arm (`PARTIAL`, on the
history status line) proved by SOURCE rows (COMMIT-3b and DEFER-3) rather than by a live press, because no battery's app runs
an engine during a cascade commit — `verify:gnosis` runs the engine but exercises the PREVIEW, not the operator's commit control.
The assembled-app claim therefore has no new subject; the live evidence is the bridge's (opt-in positive + default refusal measured
through real proxies).

### 13.7 The unit's ADVERSARIAL pass (read-only, after the greens) — findings and their fixes

The pass attacked the bus door's authorization, malformed asks and answers, the state machine across a failed commit, the
accounting, and the bridge's admission byte-for-byte. **FIXED in the same pass (host-side)** — each with its row:

1. **The prepare window was a second door (HIGH).** `commitIntent`/`committing` are written AFTER the prepare ask, so for up to
   `PREPARE_TIMEOUT_MS` a bundle still reads `open` with no intent — and a double press, a retrying agent or two concurrent calls
   would both prepare, both apply, both write an intent (the second overwriting the first) and both send a batch at the same base
   revision, leaving the first write un-undoable (`cascade-stale`). **Fixed:** an in-flight registry keyed by bundle id, set BEFORE
   the prepare await and released on every exit; a second commit answers `corpus-busy` naming the bundle. Rows: **COMMIT-6**,
   **COMMIT-6b** (the mark is released when the first attempt times out — a third commit is admitted).
2. **A transport refusal retired a bundle for a reason that never reached the engine (HIGH).** Every refusal was recorded as an
   engine refusal: the corpus was restored, the bundle re-marked `open` … with the intent KEPT, i.e. permanently
   `cascade-committing`. On the SHIPPED DEFAULT deployment (the bridge refuses commits) every cascade commit therefore dead-ended.
   **Fixed:** the two facts are named apart (§12.2's rule, applied to this leg) — an op-level `applied:false` keeps the intent (the
   engine judged the act), a transport/auth class (`engine-unavailable`) DROPS it, so the bundle is committable again once the
   deployment or the transport is fixed. The reason rides the answer as **`engineReason`**. Measured live, COMPOSED, on the default
   deployment (`batch-commit live (DEFAULT deployment, COMPOSED)` ×2) and at the envelope layer (COMMIT-7/7b/7c).
3. **A reply that is not a commit receipt was believed (MEDIUM).** `commitSettle` accepted any `status:'answered'`, so the
   PREVIEW's own answer (`{dryRun:true, results}`, no receipt) would have recorded an empty `engineReceipt` and marked the bundle
   `committed` for a batch nobody wrote. **Fixed:** a commit reply must carry `dryRun:false` AND both `commitTokens` and `cursor`, or
   it is `engine-unavailable` (nothing recorded). Row: COMMIT-7.
4. **`open` + a standing intent was silent, and the pane offered a press the tool always refuses (MEDIUM).** `cascade_get` annotated
   only `committing`. **Fixed:** the aftermath is named (`stateNote:'refused, intent kept'`, with the re-derive rule in its message).
   Row: COMMIT-2d. *(A tool that ABANDONS a standing intent is a NEW TOOL and therefore out of this unit's contract — recorded as an
   open item in the trackers, not silently invented.)*
5. **An invented base revision (LOW).** `gnosisCommitOperations` defaulted a missing/non-finite `revision` to `0`, contradicting this
   unit's own "never invents a base". **Fixed:** `value-invalid` naming the document. The corpus's own coordinate/bases maps now also
   refuse a `__proto__` key. Rows: GCOMMIT-7 (the missing-base arm) and the prepare's "a written item the answer did not place is
   deferred" arm.
6. **A refused RECORD write left durable history claiming a committed act (LOW).** `commitFinish` flushed the journal row BEFORE
   `persistCascades`. **Fixed:** the record first, the row only when the record landed — and the ONE delta a commit owes is emitted
   after both, carrying the documents it wrote AND the state it ended in (which also fixes the paint: a commit used to publish
   `committing` and never publish `committed`, caught by `verify`'s assembled press row and fixed here).
7. **The bridge decoded each chunk independently (MEDIUM).** `body += chunk` on a Buffer decodes per chunk, so a multi-byte character
   straddling the 64 KiB boundary became U+FFFD in both the admission's parse and the forwarded body — and the commit body is this
   app's largest. **Fixed:** `request.setEncoding('utf8')`.
8. **`PROVIDENT_ENGINE_STORE` was documented and unread (MEDIUM, a real defect — D-101).** The bridge's comment promised the alias and
   the code only checked the engine's own `GNOSIS_SERVER_STORE_PATH`, so a caller reusing a store got a fresh random one. Found by
   the COMPOSED live row, which needs a second bridge over the same engine state. **Fixed in the bridge** (the alias wins when the
   engine's name is absent).
9. **A body that is not a batch envelope was refused with the COMMIT sentence (NIT).** An empty/truncated/non-object body now says so
   by name (still 403, still nothing forwarded).

**Recorded, NOT fixed (each a decision or a pre-existing class, parked in the trackers):** the bus door has **no `ctx.auth` check**
(its authority is the corpus's `cascade_commit`, which is not gated either — a per-tool ceiling there is a §4.4 authority question, and
the manifest ceiling cannot reach a bus door); the bridge forwards the OTHER write routes (`/documents`, `/wikis/*`, `/graph/facts`)
without an `Origin`/content-type test, so a local page could CSRF them (pre-existing, and now the same port also commits when opted
in); the bridge buffers a request body before any bound and has no `error`/`aborted` handling; and the broker bounds no event payload
size, so the corpus's full document records cross IPC on every commit ask.

**No package defect was found** in `provident-electron@0.3.0` — and one **load-bearing property** was confirmed and is now recorded:
the package's emit-namespace rule (`emittedEventName` returns `null` for an event naming another module) is what makes the bus door
unspoofable by a foreign module, and it is the ONLY thing standing behind "the commit ask can only come from the corpus".

## 14. AS BUILT — the ENGINE-LESS POLICY and the host's LIFECYCLE adoption (`provident-electron@0.4.0`), `2026-12-20`

This section records the ONE change the 0.4.0 adoption makes to THIS spec's commit contract, plus the lifecycle facts the commit's
engine leg now rests on. It is as-built, not a proposal.

**14.1 — `workspace.policy.engine` gates the engine-less commit.** §10.2's boundary ("a mirror owner with NO STORE is ABSENT, not
refusing — the corpus leg commits and the receipt says `prepared.unavailable`") is now the OPERATOR's decision, not a default:

- the policy record gains **`engine:'required'|'optional'`**; an ABSENT member reads as **`'required'`** (an absence is not a licence
  to skip the engine), and the family's shape refuses any other word by name (`policy-invalid: 'policy.engine' must be 'required' or
  'optional'`);
- the corpus asks the shell for the policy over the SAME pair the gnosis module already uses
  (`module:astrographer-corpus.policy-request` → `module:astrographer-shell.policy-reply`, 1500 ms, and NO ANSWER MEANS `'required'`),
  and it asks ONLY when the prepare answered `unavailable` — the normal path costs no extra ask;
- with `'required'` and no override the commit REFUSES **`engine-required`** carrying `{policy:{engine, answered},
  override:'PROVIDENT_ALLOW_ENGINE_LESS'}`: nothing is applied, no journal row, no bundle state change — the refusal happens on the
  same instant the old code took to commit the corpus leg alone;
- `PROVIDENT_ALLOW_ENGINE_LESS=1` is the ONE override and it is an explicit act: every engine-less battery declares it and prints it
  (`verify`, `verify:cascade-persist`, corpus-unit's `INTENT-7`/`COMMIT-5`). `'optional'` in the policy needs no environment at all.
- **Rows:** `INTENT-6` (default refuses), `INTENT-6b` (the refusal wrote nothing and asked once), `INTENT-7` (declared override
  commits with `prepared.unavailable`), `INTENT-8` (`optional` commits with no override), `COMMIT-5` (the engine-less leg still makes
  ZERO `batch-commit` asks), `POL1-ENGINE` **×5** in `verify` (the control writes the record, the value row follows, the audit row names the
  knob, a bad word is refused by name at the member AND at the three-segment address, a top-K write carries the members, the pane
  restores `required`) plus the three `D:` service-row checks.

**14.2 — the host now OWNS the engine process, and the engine leg's transport is the operator's choice.** The service declaration
carries `lifecycle` (see `FEATURE-MATRIX` §2a(iv)); the host spawns it, gates on `/engine/status`, supervises restarts and stops it on
quit. **0.4.0 does NOT inject the ready token** (D-103), so the app's production path is the same declaration under the operator's
field-wise override (`command` = the app's interpreter, `args` = the transport adapter) — and the commit's `/batch` leg passes the
adapter's own admission — whose opt-in (`PROVIDENT_ALLOW_BATCH_COMMIT=1`) the batteries set in the bridge's own spawn env; the
production override does NOT carry it yet, so an engine COMMIT under the host-supervised adapter is refused `bridge_commit_refused`
until that variable is added to the override's `env` (recorded, not silently assumed). The batteries keep the
adapter in the TEST-ONLY role (`verify:gnosis` starts it and the app's policy is the release's `mode:'remote'` redirect to it), and
`verify:engine-lifecycle` proves the host's spawn is the production path (`sent:5` through the door with the adapter under the host,
the 401 without it).

**14.2a — THE BOUNDARY THIS RULE DOES AND DOES NOT DRAW (measured by the adversarial pass, stated here so no reader over-reads it).**
`engine:'required'` gates the arm where **no mirror owner answered the prepare** — the instant before the corpus leg is written. It is
NOT a transaction over the two legs: §10.2/§10.3 order the corpus leg FIRST and the engine leg last, so a LIVE-then-DEAD engine reaches
the corpus leg legitimately and is refused (or timed out) at the ENGINE leg, where the existing rules already apply — a clean transport
refusal restores the corpus and drops the intent (`cascade-failed` + `engineReason`), and a lost answer leaves the bundle `committing`
(`batch-commit-timeout`, never retried). A commit that must not land its corpus half without the engine needs a different contract (an
engine-first order, or a two-phase commit), and this pass does not invent one.

**14.3 — what did NOT change.** `commitIntent`'s members, `committing`, the `batch-commit` wire, the corpus leg's order (record first,
journal row second, one delta), the deferred set, the clocks (`PREPARE_TIMEOUT_MS` 6000, `COMMIT_TIMEOUT_MS` 12000) and every word §13
ruled. The engine-less refusal is the ONE new branch, and it sits exactly where §10.2's `unavailable` arm was.

**14.4 — the LIFECYCLE's two remaining arms, triaged (`2026-12-21`).** §14.2's "0.4.0 does NOT inject the ready token (D-103)" now has
its owner, its `file:line` and its REQUEST: the capture is `dist/main/main.mjs:39591` (inside `startLocal`'s `ready.probe:'stdout'`
arm), its only reader is `:39387` (log redaction), and the door's header block `:39718-39729` injects `effective.auth` or nothing —
so the defect hits the DIRECT spawn, while the shipped override (the host supervises the adapter, the adapter injects the Bearer)
answers the whole authenticated chain (`verify:engine-lifecycle` B2a/B2b/B2c: `sent:5`, a query, a fact read). `FR-27` asks for the
credential as DECLARATION DATA (`auth:{from:'stdout',prefix,header,scheme}`) because the capture is bound to the readiness probe
today and this engine prints its credential BEFORE it binds, so `probe:'stdout'` cannot be the readiness gate. D-104 (`app.exit(0)`
on stdin close skips `will-quit`, `main.mjs:55507`/`:55590`) gets the same request's §2, and the app's adapter now guards itself
(D-107). The commit's engine leg is unaffected: it speaks to the adapter on the declared port, and every commit row's transport is
unchanged. **`2026-12-21` (`0.4.1` adopted):** the readings above are the **`0.4.0` bundle's** and the two arms are UNCHANGED by
`CH-333` — on the installed `0.4.1` bundle the capture is `:39666`, its only reader `:39462`, the door's header block
`:39793-39803`, and the stdin-close arms `:55631`/`:55635` (the inverse `:55720`). **`2026-12-22` (`0.4.2` adopted): BOTH SECTIONS CLOSED** — see §14.5 below; the `file:line` readings above stay as the filing's record.

**14.5 — `2026-12-22` (`provident-electron@0.4.2` ADOPTED): the commit's engine leg is unchanged, and the TRANSPORT it rides is
now the DECLARED one.** This section is as-built, not a proposal.

- **The commit contract did not move.** §10.2's policy gate (`workspace.policy.engine`, `INTENT-6`/`6b`/`7`/`8`, `COMMIT-5`),
  `commitIntent`'s members, `committing`, the `batch-commit` wire, the corpus leg's order, the deferred set and both clocks
  (`PREPARE_TIMEOUT_MS` 6000, `COMMIT_TIMEOUT_MS` 12000) are untouched by the bump. What moved is the process the engine leg
  speaks TO.
- **§14.2's "the production override does NOT carry `PROVIDENT_ALLOW_BATCH_COMMIT`" is SUPERSEDED, by deletion of the shape it
  described.** `0.4.2`'s `capture` member makes the DIRECT spawn authenticated (FR-27 §1; on this declaration the member is the
  deployment's `override.capture` — D-116), so the deployment's process IS the manifest's `lifecycle.command` and the operator's field-wise override is GONE (`modules/astrographer-gnosis/index.ts:3115`; rows
  `A3a`/`A3b`/`A3c` of `verify:engine-lifecycle` measure the authenticated chain on the direct spawn, `A3d` is the control that a
  bare request is still `401`). The engine leg therefore reaches `POST /batch` on the declared endpoint THROUGH THE DOOR,
  authenticated by the captured credential — no adapter, and no bridge admission in the path.
- **The `/batch` OPT-IN is a TEST-ONLY arm now (D-115).** `scripts/bridge-admission.mjs`'s rule still exists and is still
  exhaustively measured (`verify:gnosis-unit`'s `BRIDGE-2`, `verify:gnosis-live`'s opt-in positive/negative pair), because the
  adapter still ships for those batteries. In PRODUCTION the guard that a commit cannot be reached by a loopback client is the
  TRANSPORT TOKEN the host captured and injects at the door: nothing but the door holds it, so `/batch` is reachable exactly as
  every other engine route is — from a module's own declaration — and the commit's own gates are this app's policy/approval rules
  plus the bundle receipt (§10.2/§10.3, §13). An operator who redirects with `mode:'remote'` back at an old bridge gets the
  admission back by definition.
- **The quit inverse changed a battery's shape, not the contract.** §14.4's "the app's adapter now guards itself (D-107)" stays
  true of the adapter, and the FOUNDATION now runs its own stop on the stdio disconnect (`createStopThenExit`, `main.mjs:40002`,
  the arms at `:55749`/`:55754`, the fatal catch at `:55835`). `verify:engine-lifecycle`'s row `A5` is the measurement: with the
  DIRECT spawn approved, closing the MCP client leaves no engine pid and a closed port. The batch batteries' own teardown is
  unaffected (they quit through the app's window/CDP path, §14.2's `B3` precedent — now `A4`).
- **Citations.** The `0.4.0`/`0.4.1` `file:line` readings in §14.4 are kept as the filing's record; on the INSTALLED `0.4.2`
  bundle the capture lives at `:39635-39648` (armed `:39687`), the door's header block at `:39893-39903`, the quit helper at
  `:40002` and the stdio arms at `:55749`/`:55754`.
