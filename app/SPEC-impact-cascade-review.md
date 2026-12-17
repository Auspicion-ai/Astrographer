# SPEC-impact-cascade — three-agent review record (2026-12-15/16)

**Target:** `SPEC-impact-cascade.md` v1 (proposal). **Outcome:** VALID WITH CORRECTIONS; the contract was rewritten as v2 and **Slice 0**
(corpus-only) is the only unit now open. Steps 1 and 2 were run independently; step 3 consumed both.

## Step 1 — validity (read-only)

**Verdict: VALID WITH CORRECTIONS.** The deployment gap is real (`gnosisGraph` sends one `Content` node + one `DocHead` + one `DocEnd`,
`modules/astrographer-gnosis/index.ts:234-242`; `links[]` never become edges; no facts; no chunk reads). Four premises were wrong:

1. **"The engine already chunks documents."** False — no chunker exists in `../Gnosis/src/`; `declareSegment` has no implementation. The
   edge kinds are *declared* (`docs/specs/gnosis.md:279-284`) and **written only by consumers** (its own tests write them by hand). C1 is
   right about who writes, wrong about what exists.
2. **"Diff, never replace."** Not expressible: `POST /documents/:id/update` deletes every edge and node of the document then recreates them
   (`src/relate/store.rs:4184-4190`). Only **stable ids** survive.
3. **Fact tools.** No fact route exists anywhere on the wire (`src/wire/crud.rs` has 11 CRUD methods, none fact-related; `:Fact` never
   appears in `/wikis/:id/nodes`). `POST /graph/facts/merge` is a write and requires existing keys.
4. **"The bridge never proxies `/wikis/:id/nodes`."** It does — the allowlist is a prefix match (`scripts/gnosis-bridge.mjs:168-171`).
   `/changes` and `/graph/*` are the refused ones.

Also: `/changes` is an **SSE stream**, not a paged read; the identity question is already answered by the data (the corpus's nodes are
**blank-line paragraph blocks**, ids positional `<doc>/pN`, documented as renumbering — `modules/astrographer-corpus/index.ts:250-283`), so
the proposal's heading-path table compared schemes against a model the app does not have; `rag_query {mode:'graph', maxHops:1..5}` already
does bounded forward multi-hop with `trace`/`citations`; and **C2 as specified is an unnecessary middle layer** — the corpus derives the
same graph locally.

## Step 2 — critique (read-only)

**Verdict: the load-bearing units rest on three absent capabilities, and the cost unit does not fit the budget.**

| id | finding |
|---|---|
| B1 | C1's diff is impossible on a replace-only wire, and the "held set" has no home (the mirror is `{documentId,revision,hash}`; the module declares no storage) |
| B2 | **`DocumentInUse` protects a document delete only** — a node rename/removal has *no* citation check (`store.rs:4921-4949` vs the update path). The delete gate is also wider than assumed: **incoming `Link` edges block it regardless of state**, so C1's link edges make three of five seed documents engine-undeletable. And `delete_document` never asks the engine, so the divergence is permanent |
| B3 | No fact route: both fact tools and the `facts` basis are unimplementable |
| B4 | C4's rollback is a blind whole-map overwrite; `cascade-stale` has **no mechanism** (no revision anywhere) |
| B5 | "Atomic" is false against the store: `persist` is fire-and-forget with an empty `.catch`; the host's refusal is a **resolved** answer; the **journal is written before** the corpus |
| B6 | The boot window leaves `byId` at the authored **seed**; a commit in the first seconds persists the seed over the durable corpus |
| S1 | `edit_batch`'s atomicity is *synchronous* — an `await` between snapshot and persist breaks the exclusivity |
| S2 | `gnosisCrudRun` drops the engine's `error` (boolean use), so `engine-in-use` cannot be produced |
| S3 | Two id namespaces (`/pN` vs heading paths) and C1 *coarsens* granularity below the app's own projection |
| S7 | A module may author only its **own** stage page → the proposed review block is refused by construction |
| S9 | The per-item review block measures ≈33 B markup / ≈550 B `ssrHtml` per element per paint; 50 items ≈ 110 KB against a 20.9–22.4 KB spare — **5× over**, and the row that would fail is the read guard itself |
| S10 | A cascade-sized delta is unreadable in the journal (`[over-cap]`, D-59) |
| ruling | **Scheme D** — corpus-minted `chunkId`s + a per-document ledger; a rename is a `headingPath` update on the same id, so **no tombstone**; duplicate headings refuse rather than renumber; cited-chunk removal becomes detectable. Cut: facts basis/tools, tombstone, `pending`, the diff, the stage block, `/changes`. Ship **Slice 0** first. |

## Step 3 — change analysis (read-only)

Slice 0 is implementable as one unit **only after** a refactor of `persist` (30 mutation tools gain a gate at handler entry) **and** a new
node-side harness. Findings that extended the two reviews:

| id | finding |
|---|---|
| 7.1 | The journal is a second durable record written **before** the corpus — a refused corpus write leaves history claiming an edit that never landed (R6a's sibling hole) |
| 7.2 | The update path has **no** fact/citation check at all, so a vanished chunk orphans its citations silently — the corpus must retain the ledger entry as the only guard |
| 7.3 | A revision alone is unsafe across a relaunch — it needs an `epoch` (activation token) |
| 7.4 | The rollback snapshot must be **per-item pre-images**, never `JSON.stringify(all())` |
| 7.5 | An unresolved `Link` makes the document **unpublishable** (`gnosis.md:647`) — C1 must skip unresolved targets |
| 7.9 | `pinFields` makes "just add a field" a red row: `rag_health`'s extension costs one battery edit plus matrix rows |
| 7.10 | **No node-side harness exists** — `corpus-loading`/`corpus-busy` are unfalsifiable through MCP; a gate that is authored and never run is RCA-11/12's class |

## Landed as

- `SPEC-impact-cascade.md` **v2** — Slice 0 is the contract; C2-lite → C1 → C3 → C5 sequenced; the four atomicity fixes (F1–F4) are Slice 0's
  first work, because they are pre-existing data-loss hazards, not feature work.
- `DEFECTS.md` **D-74/D-75/D-76** — the durable-write blindness, the boot-seed window, and the journal-before-corpus ordering.
- `engine-requests/ER-01-fact-read-surface.md` — the fact read surface the `facts` basis needs.

**Not landed, deliberately:** no code changes in this pass (the gate ends at the contract), and the `Reference`-node decision is deferred to
its own step because the engine's dependency walk roots at `Reference` nodes only and minting them changes what the engine can traverse.
