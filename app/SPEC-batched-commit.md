# SPEC — the batched-commit surface for cascades (proposal v1, 2026-12-20)

**Status:** PROPOSAL — pre-code. Requires the three read-only reviews (validity → critique → change-analysis) before any unit starts,
per `AGENTS.md` item 8: this changes the MCP contract and activates a parked policy.

**Provenance.** The engine's `provident-electron`-independent batch surface landed at `../Gnosis` `origin/main` `20ffcd6`; its contract is
`docs/consumer-batch-guide.md` (§1–§13) with `docs/specs/engine-wire-contract.md` §14.10 and `docs/specs/commit-batched-writes-review.md`.
Our engine copy is synced to `20ffcd6` and `verify:gnosis` is green against it. The consumer review that produced this proposal is recorded
here in its conclusions; every claim below is traceable to a guide section or a line in our own modules.

---

## 1. What `POST /batch` guarantees

| property | guarantee | source |
|---|---|---|
| route | route 34, POST-only, Bearer required; missing/wrong → **401 `unauthenticated`** | guide §1 |
| atomicity | "commits every op in **one** relate transaction and validates the **final** state once" — **one store, not cross-store** ("Non-goals: distributed/cross-store batches") | wire §14.10; review §2 |
| operations | exactly **eight**: `createDocument`, `updateDocument`, `deleteDocument`, `createFact`, `updateFact`, `deleteFact`, `assignOntologyInstance`, `approveFact`. No reads, no wiki ops, **no revocation op** | guide §2 |
| ordering | executed **in order**; `atomic` must be `true` or absent — `false` is `400 validation_error` | guide §1 |
| preconditions | `updateDocument` → `body.base_revision`; `updateFact`/`deleteFact` → the fact's `last_seq` as a decimal string; `"0"` refused; fact tokens snapshotted **once, before the first op** | guide §4 |
| failure | `failedOp` = zero-based op index; `applied:false` ⇒ "nothing landed", complete rollback inside the engine, no journal gap; `applied:true` ⇒ the graph landed and a post-commit side effect failed (**do not blindly retry**) | guide §5 |
| preview | `dryRun` runs the same executor and rolls back: `{valid, results}`, **no `commitTokens`, no `cursor`**; a preview that would fail answers the failure shape | guide §6 |
| approval | "The engine records the caller and the authorship and performs **no policy check**. Who may approve is the shell's rule." `attestation` = seven keys `{document_id,node_id,reason,authorship,caller,at,replaced}`; the tag is not the gate; a superseded attestation is **deletable** | guide §7 |
| empty batch | **200 no-op** — "nothing was asked"; do not present as a successful write | guide §9 |
| limits | **100 ops / 1 MiB**, refused with the limit and the measured size | guide §9 |
| refusal asymmetry | op-level `{failedOp, error, applied}` vs request-level **bare** `{code,message}` with no `failedOp`/`applied` | guide §8, §12 |

Shell obligations that land on us (should-have guide §7): three refusal **placements** mapped by route family; `watermark` is a snapshot token,
never a paging cursor; a record's `commitToken` and the `/changes` cursor are two value spaces — never compared, mixed or stored in one column.

## 2. Our cascade, measured (and one correction to our own docs)

**Atomic and durable (corpus):** `snapshotText()` → a **synchronous** apply (no await between snapshot and loop) → `restoreText` on the first
failing op with `cascade-failed` + `failedIndex` → one `commitDurable` whose receipt gates `revision`; `commitRevision` + per-activation
`EPOCH` refuse cross-activation rollback; bounds 50 items / 64 KB of pre-images; one journal entry, one delta.

**Not atomic, not reported (engine):** `cascade_commit` makes **zero** engine calls. Documents reach the engine through a separate
`gnosis_sync` chain of per-document requests (one document costs up to two), and a fact re-point costs up to **2 N**. No ordering, no rollback,
no record in the bundle.

**Correction `2026-12-20`: `externalPending` is vestigial.** It is initialised to `0`, reset to `0` on commit and only *reported* — nothing
increments it. Earlier text here (and in `FEATURE-MATRIX`, ER-02) claimed it "can now be discharged"; it never counted anything. Its
retirement needs its own row-bearing change and is **out of scope** for this proposal.

## 3. Decision: shape A — the cascade is ONE batch

> "the batch surface is a transition API: it commits several writes as one ordered, atomic unit and judges validity on the **final** state."

Shape B (a separate commit-set surface the cascade opens and bookkeeps) is rejected: it needs what the guide's scope forbids ("no new route, no
new batch op"), it duplicates a lifecycle we already own (`open → committed → rolled-back`, pre-images, failure taxonomy), and it invites the
irreversible leg to go first.

**One-writer constraint:** the corpus owns the corpus write; `astrographer-gnosis` owns the wire call. The corpus therefore **asks on the bus**
(the `chunk-impact-request`/`-reply` precedent) and never calls `/batch` itself.

## 4. The four decisions that must be settled before a write path exists

1. **Cross-store ordering: corpus first, engine second.** The engine leg is irreversible (no `revokeApproval`; a superseded attestation is
   deletable; a committed fact row can only be superseded). The corpus leg is reversible (pre-images + `restoreText`, one file). The guide
   **declines** the question and our spec says the engine has no cross-process transaction, so **the order is ours and must be written down**
   — or the next unit invents the reverse.
   > **CORRECTED `2026-12-20` (landed with D-96/D-97): the premise "the corpus leg is reversible" was FALSE AS IMPLEMENTED.** The
   > pre-image loop was filtered to the bundle's own items and the **apply loop was not**, so a commit naming a document the bundle never
   > listed was APPLIED with no pre-image and `cascade_rollback` then answered `rolled-back` / `restored:0` without restoring it
   > (`DEFECTS.md` **D-96**, HIGH) — the reversible leg was the one that leaked. And an **empty batch** committed nothing while answering
   > `committed` and bumping the revision (D-97, HIGH; the pane's own Commit control sent exactly `writes: []`). **Both are FIXED now:**
   > the commit refuses a non-item **by name at its index** (`cascade-foreign-document`, checked before any pre-image or apply) and
   > refuses an empty / no-op list (`cascade-empty`), and the control sends the bundle's own items. This row's argument — corpus first,
   > engine second — stands **on a measured property now, not on a premise**; the conclusion is unchanged, what changed is that it is
   > earned. Pinned by `verify:corpus-unit` D-96-1..5 / D-97-1..5 and by `verify`'s pane-press rows.
2. **Process death mid-commit is unpriced.** Engine wrote, the response (the only carrier of `cursor`/`commitTokens`) is lost, the on-disk
   bundle says `open`, the epoch moved, and a re-commit 409s on the pre-batch `last_seq`. The surface has **no idempotency key**. Adoption
   needs a named recovery probe (`gnosis_fact_get`'s `updated_at`/`last_seq`, or the attestation document's existence) and a defect row.
   > **D-98 (`2026-12-20`) is this row's smallest live instance, already in shipped code:** a sync write that presents the mirror's held
   > revision met a 409 the module read as silence (two stores disagreeing, no answer naming it); it is now repaired once and REPORTED
   > (`conflicts:[{documentId, engineRevision, heldRevision, outcome}]`), which is what a single-document sync can do — the bundle's
   > `committing`/`intent` state owes that same divergence **per item** (which op landed, which refused, on which base), because a
   > mid-commit death has no pass to re-read it.
3. **`dryRun` drift needs a stamp.** A preview built at `revision:7` and committed at `revision:9` is a silently different batch. The preview
   must carry `revision` + `epoch`, and the commit must refuse on a mismatch. `cascade-stale` is rollback-only and would not catch it.
4. **Who may approve — OPEN, and it gates the write path.** `cascade_commit` takes `{cascadeId, writes}` and collects **no** `caller`, no
   `authorship`. Wiring an approval without an authority check lets a tokenless local reader approve as `"operator:alice"` /
   `authority:"HumanSenior"` and leave a permanent attestation. This **meets the parked `allowGuest` revisit trigger** (`FR-24 C1`, 108
   ungated module tools). The authority rule must be decided here, not at the call site.

## 5. Unit 1 — `batch-preview-1`: a `dryRun`-only batch tool (the only thing to build first)

A new tool on `astrographer-gnosis` that performs previews and **writes nothing**: no approval decision, no ordering rule, no idempotency
story, no bundle change. Why first: `dryRun` "runs the same executor and the same post-state pass, then rolls back" and "no row, document,
fact, annotation, bookmark or feed frame persists", so it exercises the whole mapping under zero engine-side risk.

**Rows (red first; envelope layer):**

| # | row | red because |
|---|---|---|
| P1 | the tool is registered and publishes its leaf; the census grows by exactly one | absent |
| P2 | a 2-op `[updateDocument(base_revision), approveFact]` preview answers `status:'preview'`, `valid:true`, `results.length === 2`, and carries **no** `commitTokens`/`cursor` | absent |
| P3 | the serialized request body has `payload.atomic === true` and `payload.dryRun === true` | absent |
| P4 | `atomic:false` from a caller is refused **locally** as `value-invalid`, zero requests | absent |
| P5 | an op outside the eight (`listDocuments`, `updateWiki`, `retireRule`) is refused **locally** as `op-not-allowed` naming the **index**, zero requests | absent |
| P6 | `approveFact` with missing/off-table `caller`/`authorship` is refused at its index as `value-invalid` by our own token tables | absent |
| P7 | the `attestation` block passes through **unchanged and complete** — seven keys, no camelCase rewrite, no dropped member | absent |
| P8 | a `409` at op 2 maps to `{status:'refused', reason:'batch-conflict', failedOp:2, applied:false}` | absent |
| P9 | a request-level 400 maps to `reason:'batch-rejected'` **with `failedOp` absent** — the asymmetry asserted, not smoothed | absent |
| P10 | a 401 maps to the engine-unavailable class, **never** to `batch-rejected` | absent |
| P11 | 101 ops → `batch-too-large` naming `100`; a body over 1 MiB → refused naming the bytes | absent |
| P12 | `operations: []` answers a fourth status `nothing-asked`, no results, no tokens | absent |
| P13 | `dryRun:false` is refused as `not-implemented`; the transport records zero requests | absent |

**Out of scope for this unit:** `cascade_commit`/`cascade_rollback`/`bundleView` and the bundle state machine; `externalPending`'s retirement;
the durable-corpus revision/epoch corridor; the cross-store ordering; the approval **authority** policy and the guest gate (this unit cannot
activate it — a preview approves nothing); any engine route/method/field; and every one of the eight op semantics, which are the engine's.

**Layer (RCA-12):** every row above is **envelope/host-node** — it proves our mapping and our refusals, not that the assembled app commits a
cascade. The app-green claim needs an assembly test plus a live block, and cannot be made from a node-green.

## 6. Open questions for the review gate

1. Is `dryRun`-only genuinely "no engine-side risk"? (§2) — a preview still **reads and validates**, so it holds locks and costs; quantify.
2. Does preview-only earn its keep before the authority decision, or is it better to settle #4.4 first and build preview+commit together?
3. Should the bus ask be a **new event** (`batch-preview-request`/`-reply`) or should the gnosis module expose the tool and the corpus not
   participate at all (the cascade keeping its own preview call for a later unit)?
4. `nothing-asked` as a fourth status: does that vocabulary hold when the same tool later commits?
5. Is the `attestation` pass-through a **preview-only** concern, or should the tool refuse `approveFact` outright until #4.4 is decided?
