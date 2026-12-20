# SPEC — the batched-commit surface for cascades (proposal **v2**, 2026-12-20)

**Status:** PROPOSAL v2 — pre-code. Gate 1 (validity) returned *VALID WITH CORRECTIONS* (11) and gate 2 (critique) three blockers;
v1 was corrected and **re-measured by a falsifier** whose verdict changed the shape. Gate 3 (change-analysis) is still owed, over this version.

**Provenance.** The batch surface landed on `../Gnosis` `origin/main` at **`c25b51a`** (PR #14, tip `bfeada7`); `20ffcd6` is a later docs tip that
contains it, and our copy is synced there (`verify:gnosis` **135/135**, `verify:gnosis-unit` **12/12**, recorded `2026-12-20`).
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
    (`astrographer-gnosis:1214-1225`). A host refusal must never map to an engine rejection.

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
   post-commit corpus). So the bundle gets **`state:'committing'`** plus a durable **`intent`** written and receipted **first**:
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
   from the session, exactly as it already hard-codes `caller:'astrographer'` for every other write, with `authority` capped at `Agent` until
   this is decided. Nothing in this proposal enables `approveFact`; its preview is deferred with it. The sharp statement, per correction C-7:
   **the parked `allowGuest` trigger is already met** (108 module tools reachable by a tokenless reader, `cascade_commit` among them); what this
   proposal would add is the first writer whose record **cannot be revoked and cannot be attributed**. The census moves **108 → 109** on the new
   leaf, recorded in `pending.md`, `FR-24` and the module's census line in the same pass.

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
| P1 | the tool is registered and publishes its leaf; the census grows by exactly one **and** the new leaf's guest reachability is recorded (108 → 109) | envelope | absent |
| P2 | the **request builder** produces the identical body for preview and commit with only `dryRun` removed — over op effects with the clock fields stripped | envelope | absent, and it is the only row that binds the future commit path |
| P3 | the serialized body carries `payload.atomic === true` and `dryRun === true` | envelope | absent |
| P4 | `atomic:false` is **forwarded** and answers the wire's request-level `validation_error` (no local third vocabulary) | envelope | absent |
| P5 | an op outside the eight refuses **locally** as `op-not-allowed` naming the index, **zero requests** | envelope | absent |
| P6 | the `failedOp ↔ failedItem` table: every refusal carries `{failedOp, failedItem, reason, applied}`, and the two index spaces (batch op vs our write index) are kept apart | envelope | absent |
| P7 | a `409` at op 2 maps to `{status:'refused', reason:'batch-conflict', failedOp:2, failedItem, applied:false}` | **live** (real `base_revision`) | absent |
| P8 | a request-level bare `{code,message}` maps to `batch-rejected` **with `failedOp` absent**; a **host** body (`bridge_path_refused` / `bridge_unreachable`) maps to `engine-unavailable` and **never** to `batch-rejected` | envelope | absent |
| P9 | a 401 maps to the engine-unavailable class, **never** `batch-rejected` — **stub-only** (the bridge injects the boot token) | stub | absent |
| P10 | one size family: 101 ops and an oversized body each refuse with `cascade-too-large` + `bound` + the measured value | envelope | absent |
| P11 | `dryRun:false` refuses `not-implemented`; **zero** requests | envelope | absent |
| P12 | the preview answer carries **no** `commitTokens`/`cursor` and **no** `valid` member (the status carries validity) | envelope | absent |
| P13 | **`approveFact` is refused outright** (`approval-deferred`) until §4.4 — no attestation block is ever returned by this unit | envelope | absent |
| P14 | the bus ask is **one per call**, **uncached**, times out as `batch-preview-timeout`, and a late reply is never adopted | envelope | absent |
| P15 | the engine's final state after the preview equals its state before (nodes, edges, revision read back) | **live** | absent |

**Harness required:** no node harness drives the gnosis module's `entry` with a scripted `ctx.service` today (the cluster fixture replaces the
whole module). The unit names or builds it, in the `verify-gnosis-unit` style that D-98 just added.

**Out of scope:** `cascade_commit`/`rollback`/`bundleView` and the state machine; `intent`/`committing`; `externalPending`; the ordering; the
authority policy; `approveFact`; every engine op's semantics.

**Layer (RCA-12):** P7, P15 are live; P9 is stub-only; the rest are envelope. **No app-green may be claimed from this unit** — the assembled
claim needs the corpus write + the engine batch from one operator action, and that is a later unit by design.

## 7. Open questions for gate 3

1. Is `intent` written by the **corpus** (it owns the bundle) or by a **third record**, given the engine's leg is the mirror owner's? The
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
| 2 | `bound: 'ops' \| 'request-bytes' \| 'pre-images'` | `bound` is already a **NUMBER** in the `cascade-too-large` family (`index.ts:1567/1606/1631/1639/1758`). Keep the number; add **`boundKind`** as the discriminator |
| 3 | P4 forwards `atomic:false`; P8 maps request-level bare bodies separately | one body shape, one local name: `{status:'refused', reason:'batch-rejected', engineCode:'validation_error', message}`, the wire's code kept as a member |
| 4 | P13 "refuses `approveFact`" | there is **no `approveFact` surface** in the module (grep = 0). The row refuses `{method:'approveFact'}` in the **local ops table** as `approval-deferred`, and asserts **no attestation member appears anywhere** |
| 5 | "the census grows 108 → 109" | **108 is docs-only and in zero batteries.** The single census pin is **`verify.mjs:3887-3894`** (hard-coded 22 names, sorted-join, "(twenty-two)" label). P1 splits: **P1a** artifact census (envelope red/green) and **P1b** the recorded guest-reachability note (assembled-app observation + the five doc rows), not a brittle assertion for an unadopted policy |

**Two baseline facts the plan must carry.**

- **`npm run check` does not reach the unit harness**: the chain is `&&` and `verify.mjs` exits 1 on D-92 (`24 + 871 = 895`), so `verify-corpus-unit`, `verify-gnosis-unit` and `verify-event` did not run in the recorded pass. Until D-92 is fixed, **every DONE row names the battery it invoked directly**.
- **A batch body has no `payload.method`**, and the existing harness dispatches on `payload.method` and 404s everything else — so S1's `/batch` arm must dispatch on `Array.isArray(payload.operations)` **first**, or every batch looks like a missing route in the only harness that can test it.

**Rows corrected.**

- **P2 splits.** *P2 (now):* for a fixed operations list, the preview and commit envelopes differ **only** by `dryRun`. *P2b (the commit unit):* the op projection emits one op per **expressible** item and none for a deferred one, and a deferred retry sends the same wrapper over the smaller list. Leaving P2 as one row invites it to be quietly weakened when the retry lands.
- **P9's layer:** the *mapping* is an envelope row (`answered(401,{code:'unauthenticated'})`), and a 401 is **structurally unreachable** through this deployment's transport (the bridge injects the boot token). The stub half proves a different claim and is labelled so.
- **P14 moves** to the corpus-consumer unit: the 3000 ms clock, the cache and the `no-reply` rule all live in the corpus; gnosis is the responder here.
- **`createDocument` is already a corpus op word** (`edit_batch`, `index.ts:2429-2504`) with a different meaning — the preview's argument is **`operations`** (the wire's word), never `ops`.
- **The leaf is `rag.gnosis_batch_preview`** — `rag.batch` is taken (the corpus's `edit_batch` alias, `index.ts:3159`).

**Silent failures to pin deliberately** (the class of D-95/96/97/98): the **scripted engine's fidelity to `batch.rs`** (write it to the engine's decoder, not to our intent, or P3/P4 go green on a body the wire refuses); the **missing-`kind` default** (the gnosis listener must default `kind` absent → `chunk-impact` **before** the corpus starts sending one, or every chunk ask in the field dies with a green fake peer); the **reply-side `kind`** (the chunk cache's put is gated only on `reason === ''`, so a preview reply would be served later as a chunk neighbourhood); and **`verify.mjs`'s census pin** (the only one that exists).

**§7's four questions, answered.**

- **(a) Who writes the durable marker: the corpus, in the bundle record, as `commitIntent`** — one writer, one receipt. A third record would be a second writer on one transaction, which is what the `cascades.json` split already cost (D-79). "Readable by both" is satisfied by the **answer**, not a shared file: the cross-boundary datum (`engineBases`, `unresolvedTargets`) is small, one-directional, and only the mirror owner can produce it — which is why Unit 1 is the prerequisite for a correct `commitIntent`.
- **(b) `kind` survives the PREVIEW; the COMMIT needs its own namespace, a stated longer timeout and a no-retry rule.** A retried commit is unsafe on this wire: `createDocument` mints its own id, so a retry after a lost reply creates a **second document silently** — the one op a bundle's engine leg actually needs. Answer word: `batch-commit-timeout`, rule: **never retry; re-derive**.
- **(c) The wrapper survives; the projection must take the deferred set** — hence P2/P2b.
- **(d) `state:'committing'` + `commitIntent` on the bundle, `state:'deferred'` on the item's EXISTING member, one writer.** Two rules make it real: `cascade_commit` must **refuse** a `deferred` item named in `writes` by name (or the deferred half is committed anyway — D-97's shape), and the pane's Commit filter (`index.ts:2967`, today only `skipped`/`external`) must skip `deferred` too. New `state` words need a §2a row and a corpus-unit fixture carrying them; keep the members **optional and validated when present**, because `loadCascades` checks only `epoch`+`state`.

**Steps, in red→green order:** **S1** harness + rows (P2, P3, P5, P10, P11, P12, P13) → **S2** the tool → **S3** the census pin at `verify.mjs:3887` → **S4** the bridge arm (the **only** skippable step) → **S5** the `kind` extension (gnosis first, tolerant of absence) → **S6** live P7/P15 above the stub bind → **S7** docs + the unit's own adversarial and doc-review gates.

