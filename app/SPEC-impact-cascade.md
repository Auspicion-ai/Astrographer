# SPEC — impact detection and atomic update cascades (v2, post-review, 2026-12-16)

**Status:** CONTRACT for **Slice 0** (corpus-only). Later units (C1/C2-lite/C3/C5) were gated on Slice 0 landing; **all five have now
landed** (Slice 0 `2026-12-16`, C1a/C1b `2026-12-16`, C2-lite `2026-12-16`, C3 `2026-12-16`, C5 `2026-12-17` — see §5 and §8).
**Provenance:** the goal is the project owner's (2026-12-15): *"use the graph/vector relationship mapping to flag for the agent/user what
related documents/paragraphs/facts etc. may need to be updated when a change is made, and to bundle those update cascades as related
work that should be committed or rolled back atomically."* It is not quoted from a repo document — none states it.
**Reviews:** `SPEC-impact-cascade-review.md` (validity → critique → change-analysis, three read-only passes). Every ruling below is one
of theirs; the ones that reversed an earlier draft are marked ⚠.

---

## 0. What the reviews changed

| earlier draft | ruled | why |
|---|---|---|
| "the engine already chunks documents" | ⚠ **the engine does not chunk** | `next-section`/`doc-child`/`doc-head`/`doc-end` are declared (`../Gnosis/docs/specs/gnosis.md:279-284`) and written **only by consumers**; no chunker exists in `src/` |
| C1 sends a **diff** | ⚠ **id-stable full replacement** | `POST /documents/:id/update` deletes every edge/node of the document and recreates them (`../Gnosis/src/relate/store.rs:4184-4190`); a diff payload is not expressible |
| facts basis + `gnosis_fact_*` tools | ⚠ **cut, filed as an engine request** | no fact route exists on the wire; `:Fact` never appears in `/wikis/:id/nodes` |
| `DocumentInUse` protects a renamed chunk | ⚠ **false** — it guards document delete only | the update path checks `base_revision` + one-DocHead/one-DocEnd and **nothing else**; a vanished chunk orphans its citations silently |
| node identity A/B/C (heading/ordinal/hash) | ⚠ **scheme D** — corpus-minted `chunkId`s + a per-document ledger | identity must live in the ids, in the payload, across a replace-only wire; a rename becomes a `headingPath` update on the same id, so **no tombstone exists** |
| review block on the stage page | ⚠ **refused by construction** — a module authors only its own page | `renderer.js:10374-10386`; and the per-item block measured ~5× the read budget |
| `engineState:'pending'` | ⚠ **unreachable in a tool answer** | use `'ok'|'unavailable'` + `{reason, timedOut, waitedMs}` |
| `cascade-stale` with no mechanism | ⚠ **needs `corpusRevision` + `epoch`** | `batchRestore` replaces the whole map; without a revision a rollback is a data-loss tool |
| "atomic" on a fire-and-forget write | ⚠ **false today** | `persist` swallows the failure and the host's refusal is a *resolved* answer, not a rejection |

---

## 1. Slice 0 — impact + atomic bundles, corpus-only (THE CONTRACT)

One module, one realm, one store, **no engine**, no new event, no new pane, no node identity.

### 1.1 `rag_impact` (links basis)

```
in : { documentId, depth?: 1..3 (default 1), intent?: 'edit'|'delete' (default 'edit') }
out: { status:'answered', documentId, title, depth, intent, revision, epoch,
       items:[{ documentId, title, reason, basis:'link', distance, path:[documentId,…] }],
       counts:{…}, truncated:bool }
refuse by name: document-unknown | depth-invalid | intent-invalid |
                basis-unavailable (chunks/facts — this slice has links only) | corpus-loading
```

Reasons: **`links-to`** (outgoing), **`linked-from`** (incoming), **`broken-link`** (an unresolved member of either set), **`blocks-delete`**
(only under `intent:'delete'`; without the argument the reason is dropped rather than left undefined). One item per **document**, BFS
`depth ≤ 3`, `≤ 120` items + `truncated`, `path` naming the chain that implicates it, starting at the queried document and ending at the
implicated one in **both** directions.

**RULED `2026-12-16` — bidirectional pairs and the precedence of reasons.** The seed corpus links `home ↔ architecture` in BOTH
directions, so "one item per document" needs a stated precedence or the reason words lie. Precedence, strongest first:
**`broken-link` → `blocks-delete` (delete intent only) → `links-to` → `linked-from`**. And because a single reason under-reports a pair that
is implicated both ways, every item ALSO carries **`directions: ['out'] | ['in'] | ['out','in']`** — the reason names the strongest basis,
`directions` tells the whole truth, and `counts` counts DIRECTIONS (an edge may be counted once per direction). A row that pins a reason on
a bidirectional pair must pin `directions` too; a row that pins only `reason` must use a **one-way** pair.

`rag_impact` is the **only** surface that adds `reason`/`path`/`truncated` — `rag_related` and `rag_backlinks` stay as they are (reference
parity), and the impact row must not become a third spelling of them.

The answer rides the existing `corpus-changed` as an extra member `impact` (a new event is **not** added).

### 1.2 The `cascades` family and its tools

```js
families: [ { root:'corpus-view', durable:true },
            { root:'cascades', record:{ version:1, seq:0, bundles:{} } } ]   // module-only; NOT durable — see the note
```

```
{ id:'cs-<seq>', rootDocumentId, createdAt, revision, epoch, state:'open'|'committed'|'rolled-back',
  depth, intent, items:[{documentId,title,reason,basis,distance,directions,path,state:'pending'|'written'|'skipped'|'external'}],
  preImages:{ <documentId>: <record> } | null,     // ONLY the bundle's own items — never all()
  commitRevision, externalPending }
```

Tools: `cascade_create {documentId, depth?, intent?}` · `cascade_add` · `cascade_remove` · `cascade_get` · `cascade_list {state?}` ·
`cascade_commit {cascadeId, writes:[{documentId, body?, links?, tags?}]}` · `cascade_rollback {cascadeId}`.
Leaves: `rag.corpus_impact`, `rag.corpus_cascade_*`. Bounds: `≤ 50` items **and** `≤ 64 KB` of pre-images → `cascade-too-large`.

**Commit order (every step named so its failure arm is testable):** pre-flight and the readiness/busy gates → snapshot the **pre-images**
of the written documents → apply through the existing `batchApplyOp` (one write vocabulary) → write the bundle `committed` → **await** the
corpus durability receipt → on a corpus refusal: `batchRestore`, re-mark `open`, `corpus-write-failed` → *then* one `journalAdd`. **No
`await` sits between the snapshot and the in-memory apply** (the current `edit_batch` is synchronous, which is what makes it exclusive on
the single-threaded main process).

**Rollback** restores only `preImages`, refuses `cascade-stale` when `commitRevision !== corpusRevision`, `cascade-not-committed` for an
open/rolled-back bundle. It never replaces the whole corpus.

**External items** are reported (`externalPending: n`) — the engine has no cross-process transaction and this spec does not invent one.

### 1.3 The four fixes this slice must land first (they are the atomicity, and they are pre-existing hazards)

| # | fix | why |
|---|---|---|
| **F1** | **an awaited durability receipt**: `persist` returns a promise, `commitDurable` awaits it, checks `answer.status === 'answered'`, and answers `corpus-write-failed` + `hostReason` | the host's refusal is a *resolved* answer (`main.mjs:38707-38729`), so the current `.catch` can never fire; no failed write is observable today |
| **F2** | **`corpusRevision` + `epoch`**: one bump per committed state change (and per restore), stored in the bundle as `commitRevision`; `epoch` pairs the revision with the activation so a durable bundle is not silently trusted across a relaunch | `cascade-stale` needs a mechanism, and a bare revision compares a durable `revision:7` against a fresh activation's `revision:1` |
| **F3** | **a `loaded` readiness gate on every mutating tool** (`corpus-loading`; `corpus-busy` while a commit is in flight), surfaced as `rag_health.corpusState/revision/epoch/lastWrite` | until the async read settles, `byId` is the authored **seed**; a commit in that window persists the seed over the durable corpus |
| **F4** | **journal AFTER the durable corpus write** | every mutation journals first; a refused corpus write then leaves durable history claiming an edit that never landed |

### 1.4 The surface (the module's own panes only)

Painted into `corpus-crosslinks-list` (impact rows) and `corpus-history-list` (cascade state, items, Commit/Rollback), **appended after**
the existing rows so `corpus-cross-slot-0` stays the links row:

`corpus-impact-title` · `corpus-impact-slot-<0..11>` (+`data-doc`, `data-reason`, handler `corpus-impact-row`) ·
`corpus-cascade-state` · `corpus-cascade-slot-<0..11>` (handler `corpus-cascade-row`) · `corpus-cascade-commit` · `corpus-cascade-rollback`.

`≤ 26` new authored elements (~14 KB `ssrHtml`) — the item text lives in the **tool answer**, not the DOM. The controls call
`app.call('cascade_commit'|'cascade_rollback')` (declared in `capabilities.requests`); a row press reuses the existing `document-pick`.

### 1.5 Acceptance (red first, per unit)

**S0-a — `scripts/verify-corpus-unit.mjs` (NEW harness; the only deterministic pin for F1–F3):** a mutation before the storage read
settles answers `corpus-loading`; after `settle()` it applies and writes **once**; a refused read settles as `in-memory`, never a permanent
`corpus-loading`; a refused write answers `lastWrite.ok:false` + `hostReason`; `edit_batch` on a refused write answers
`{ok:false,reason:'corpus-write-failed',restored:true}` and every document reads back unchanged; two overlapping commits → the second
answers `corpus-busy`, exactly one write lands; the revision increments once per commit and per restore, never decreases; the file's
bytes parse to the revision the last receipt reported.

**S0-b — `scripts/verify.mjs`:** the census declares the 7 tools and the `cascades` family (panes still exactly three); the 7 leaves
exist; `rag_impact {home}` yields `architecture`/`workflow` as `links-to` with a `path`; `{architecture}` yields `home` `linked-from`
and `storage` `links-to`; a dangling target is `broken-link`; `intent:'delete'` yields `blocks-delete`; `depth:0|4`, `basis:['facts']`,
an unknown id each refuse by name; 130 links → 120 items + `truncated`; create/get/list; a 2-write commit changes both documents, emits
**one** journal entry and **one** delta with one revision bump; a failing write → `cascade-failed` + nothing changed; rollback restores
byte-for-byte; an edit between commit and rollback → `cascade-stale`; `cascade-not-committed`; 51 items → `cascade-too-large`; a
duplicate add → `cascade-duplicate`; the painted rows stand and `corpus-cross-slot-0` is still the link row; the Commit control moves the
state line; an agent write to `['cascades']` answers `read-only`.

**S0-c — `scripts/verify-template-persist.mjs`:** boot 2 edits a document, boot 3 reads the edit **and** `rag_health.revision > 1`
(the blob is durable and the load is not the seed).

**Rows that must change:** `verify.mjs:636` (`pinFields rag_health` gains `corpusState`/`revision`/`epoch`/`lastWrite`, each with a matrix
row or a `NON-UI` ruling). Everything else survives (tools/leaves are superset checks; panes are an exact set, so **no new pane**).

---

## 2. Unit C2-lite — graph reads (next)

`gnosis_nodes {wikiId, page, pageSize, includeValue?: false}` and `gnosis_edges {wikiId, page, pageSize}` over the routes the bridge
**already** forwards (the allowlist is a prefix match on `/wikis/`). Shapes are the engine's: `{items,total,page,page_size,cursor,watermark}`;
node `{document_id,node_id,kind,value,fact_key,target}`; edge `{source,target,kind,state,cross_wiki,relation_type}`. Refusals quote the
engine's own text (`page must be >= 1 and page_size must be in 1..=100`) plus `resync_required` for a cursor outside the retained window.
`includeValue` defaults **false** (a 100-node page of chunk text is a multi-hundred-KB answer). `/changes` is cut (SSE, not allowlisted).

## 3. Unit C1 — the ledger and the chunked sync

- **`modules/shared/chunks.ts`**: `splitChunks(body)` (the same splitter as `rag_toc`), `hashOf(text)`, `reledger(documentId, body, prev)`.
  ⚠ The corpus's existing "sections" are **blank-line paragraph blocks**, not headings — the splitter must be shared so both halves derive
  the same boundaries.
- **Ledger** `<documentId>/c<n>`, minted once, never renumbered: match by `headingPath`; a matched chunk keeps its id even when its hash
  moves (the point of the scheme); a new chunk gets `maxOrdinal+1`; a **vanished** chunk keeps its ledger entry with `hash:''` (⚠ the
  reviews' finding: the update path has **no** citation guard, so this retained entry is the only thing standing between a section delete
  and a silently orphaned fact).
- **One** body-write helper (`setBody`) routes all **13** body-write sites through `reledger`; `list()` carries `chunks`; `rag_import_json`
  accepts a record without a ledger (mints) and validates one that has it.
- **`graphNodes`/`graphNodeRef`** speak `<doc>/c<n>` and accept `<doc>/p<n>` as an **alias** (the four pinned rows keep passing as alias
  proofs); the head node stays `documentId`.
- **The engine payload** (`gnosisGraph`): one `Content` per chunk, `node_id = chunkId`, **exactly one** `DocHead` and **exactly one**
  `DocEnd` (the engine refuses otherwise), `NextSection` along the chain, `DocChild` where a section nests, one `Link` per `links[]` entry
  to the target's head chunk — **skipping an unresolved target** (`broken-link-skipped`), because a `BROKEN` link makes the whole document
  **unpublishable** (`gnosis.md:647`). `body` as a node disappears. `normalizeDoc` must carry `chunks` or the mirror never sees the ledger.
- `Reference` nodes: **deferred with a decision** — the engine's dependency walk roots at `Reference` nodes only, so a consumer that wants
  engine-side traversal must mint them. Slice 0 and C1 deliver the graph; minting References is a separate, spec'd step.

## 4. Unit C3 — the chunk basis (after C1)

`rag_impact {basis:['links','chunks']}` adds the engine's neighbouring chunks around `(documentId, chunkId)`: incoming `Link`/`Crosslink`,
sibling `NextSection`, parent `DocChild`. Asked of `astrographer-gnosis` over a request/reply event (the cluster channel's pattern),
**one ask per call ever**, correlated by `requestId`, 3000 ms consumer timeout, `engineState:'ok'|'unavailable'` + `reason:'no-reply'`.
Because `/wikis/:id/edges` is wiki-wide with no node filter, the corpus **caches** the edge list per `(revision, watermark)` and answers
from the cache; a loop over N documents costs one request, not N.
⚠ *(superseded `2026-12-17` by E1b — the read route landed and the basis is built; see the note below.)* The **facts** basis stays cut until an engine fact read route exists (`engine-requests/ER-01-fact-read-surface.md`).

**CLOSED `2026-12-17` (E1b) — the `facts` basis is landed; §4 now has all three bases.** `rag_impact` and `cascade_create` take
`basis:['links','chunks','facts']` with **all three as the DEFAULT** (an engine-free call stays honest: `engineState:'unavailable'` +
`engineReason`, facts and chunks zero, links in full). **ONE ask, an EXTENDED reply** — no second request: the existing
`module:astrographer-gnosis.chunk-impact-reply` gains `facts:[{factKey, documentId, nodeId, value?, citations:[{documentId,nodeId}],
updatedAt, home:boolean, citesChunk:boolean}]`, **bounded to 60**, derived by the answerer from **TWO** of its own filtered fact reads —
one reverse-filtered to the exact chunk (`citedDocumentId` + `citedNodeId`) and one home-filtered (`documentId`); the engine's filters do
the selection, so there is no page walk (why it is ≤2 calls, not N: the fact route is *filtered*, unlike the wiki-wide edge route).
**Two reason words, wired into the ruled precedence** (`broken-link > blocks-delete > links-to > linked-from > **fact-home** >
**fact-citation** > crosslinked-by > crosslinks-to > sibling-section > parent-section`): `fact-home` = the fact LIVES at the asked node
(its text changed), `fact-citation` = it is GROUNDED there (its grounding changed). Both carry `basis:'fact'`, union into the item's
`bases`, attach the matched rows to the item (`item.facts`), and count as `counts.factHome`/`counts.factCitation`.
**A real merged answer** (`verify:gnosis`, the E1b fixture): the item is the document, `reason:'fact-citation'`, `bases:['chunk','fact']`,
`facts:[{factKey:'e1b-fact-c1-only', home:false, citesChunk:true, value:'grounded in the FIRST chunk'}]` — the sibling-section chunk word
lost to the fact word (it is ranked lower), and the fact citing `c2` is absent.
**A fact item does NOT mark the bundle `externalPending`** (its meaning is unchanged): the fact's home DOCUMENT is a corpus document, so a
commit writes and lands it; what has no route at all is the fact's own value update (ER-01W: UPDATE/DELETE are lib-only), which no bundle
count could ever discharge — so the fact-derived bundle item carries its fact KEYS (`facts:[factKey…]`, an optional ninth member, absent
on every other item) as its evidence instead. *(SUPERSEDED `2026-12-17` by the ER2 note below: the fact update/delete routes landed, so a
bundle's `externalPending` CAN now be discharged — that is what `gnosis_fact_update`/`gnosis_fact_delete` are for.)*
⚠ **The measured limit, recorded not papered over: `fact-home` has no LIVE arm on this engine.** `create_fact` derives a fact's home node
as `fact-<factKey>` (`../Gnosis/src/relate/store.rs:5279`) and the create route carries no `node_id`, so no fact can be homed AT a chunk;
the home leg is still asked (it is the only route by which the word can ever be true) and every live row answers `home:false` honestly. The
reason word, its precedence and its counts are pinned deterministically in `verify-corpus-unit` against a scripted reply. The engine ask is
filed in `engine-requests/ER-01-fact-read-surface.md`.

**SUPERSEDED `2026-12-17` (ER2 — `fact-home` IS LIVE, and a cascade can now ACT).** ER-02 landed on the engine's `origin/main`
**`ed6362b`** (PR #11) and both halves of the limit above are gone: **the create's home node is settable** (`createFact`'s optional
`nodeId`, which must resolve inside the home document — "fact home node does not resolve in the home document" is the citation-miss
`validation_error`), and **the fact UPDATE/DELETE routes exist** (`POST /graph/facts/:fact_key/{update,delete}`; the delete's
`delete_fact` row is the closed `kind` set's **20 → 21** growth). `astrographer-gnosis` **1.7.0** consumes all of it ⟨CORRECTED `2026-12-20`: `astrographer-gnosis` is **1.8.0 / 23 tools / 42 leaves** since `batch-preview-1`⟩:
`gnosis_fact_create {nodeId}` now FORWARDS the home, and two tools join it — `gnosis_fact_update {factKey, value?, citations?,
precondition?, authorship?}` (the engine REPLACES `value` + `citations`, so an omitted member is filled from ONE read of the stored fact)
and `gnosis_fact_delete {factKey, precondition?}` (answers the **retired** FactView; a deleted fact's references read **`BROKEN`** —
ER-02 decision 2, marked by the engine, never a cascade and never a refusal). **`fact-home` is demonstrated live** (`verify:gnosis`): a
fact homed at `c2`, asked at `c2`, answers `reason:'fact-home'` with `home:true` on the row and `counts.factHome:1` — the word E1b could
only pin against a scripted reply. **The re-point is the other half of the cascade's sentence:** a fact grounded in `c1` has its
citation array replaced with `c2` under the create's `commitToken`, and from then on the `c1` ask no longer answers it while the `c2`
ask does (measured; the row the update route exists to make reachable). A **stale** precondition (a spent token) refuses `fact-stale`
and WRITES NOTHING (re-read, measured). The document-delete gate is live as well: a committed fact HOMED in a document blocks its
delete (`P-SM-4` amended to "cites **or homes**", decision 4's option A), and the new fact delete is the mitigation.
**Cache rule, widened not changed:** the same quiet `gnosis-changed` event now carries three fact ops (`createFact`/`updateFact`/
`deleteFact`) and the corpus drops its cached replies on any of them — a re-point moves a citation the cached reply names, and a retire
removes the fact outright (`verify-corpus-unit` E1b-13; `updateDocument` remains the negative control). No new event, no pane, no
`requests` entry: **22 tools / 41 leaves** ⟨CORRECTED `2026-12-20`: `astrographer-gnosis` is **1.8.0 / 23 tools / 42 leaves** since `batch-preview-1`⟩. The residual, not covered here: the engine's 409 text is the SAME string for the create's
duplicate key and the lifecycle's stale precondition ("optimistic-concurrency conflict: stale base revision"), and the word is told
apart by the ROUTE (the engine's `payload.method` names it; a create has no precondition, update/delete have no duplicate key).
**The cache rule, and the fact-create MISS.** The per-document cache is still keyed `(corpusRevision, watermark)`; the reply's `watermark`
is now the COMPOSITE `e<edge-cursor>:facts-<commit-epoch>`, so the epoch names both reads it depends on. A fact create cannot move either
member the corpus observes (the corpus learns a watermark only FROM a reply), so the invalidation is the WRITE EVENT: `gnosis_fact_create`
emits its existing quiet `gnosis-changed {op:'createFact', value}` and the corpus drops every cached reply — the next `rag_impact` asks
again and the new fact is visible at once (measured live; pinned deterministically in `verify:corpus-unit` E1b-12). A fact written by a
process outside this app is invisible to the cache (it is as fresh as the last thing the app observed) — a foreign writer is caught only by
the next revision bump or another document's reply.

## 5. Unit C5 — markers (last, cheap)

Affected **documents** (C3's items aggregate to their document — the graph paints document nodes) get `graph-node-affected` +
`data-impact="<basis>"`; `data-label` is **never** overloaded (every edge already carries its own label); `graph_read.cascades` answers
`{open, committed, items, truncated}` from a member on the existing feed. Markers are near-free (a class on an already-minted element);
there is **no** per-item block — that measured ~5× the budget and was refused by the page-ownership rule anyway.

**C5 LANDED `2026-12-17`** (`provident-graph-view` 1.3.0, `astrographer-corpus` 1.7.0). What the contract above left open, RULED here:

1. **The wire is the existing event, and the two missing members are named and added.** The view subscribes
   `module:astrographer-corpus.corpus-changed` already; the newest of its `impact`/`cascade` members IS the marked set. Two members were
   missing and were added to the corpus's emit (no event added): `impact.counts` + `impact.truncated` (with `impact.items` widened from
   the pane's first **12** to the WHOLE bounded set ≤120, each row projected — no fact ROWS, fact KEYS only), and
   `cascade.counts.items` + `cascade.truncated` + `cascade.engineState`/`engineReason` (with `cascade.items` the whole bundle ≤50,
   each row projected to `{documentId,title,reason,basis,state,facts?[factKey]}`). **Why projected:** the broker journal projects a
   record's `data` at **2048 B** and answers `"[over-cap]"` past it (`provident-electron` `dist/main/main.mjs:50038-50047`), which the
   wider items broke (the pinned commit-delta row went unreadable); the projection restores that row AND shrinks the member, and the
   durable record keeps its eight-member evidence for `cascade_get`/`cascade_list`.
2. **The precedence is NOT re-applied here.** An item's `basis` is already the winner of §1.1's ruled precedence (computed in the
   corpus, `fact-home`/`fact-citation` included); the view reports the word it was handed and never re-ranks, and it keeps ONE row per
   document (an unknown basis word degrades to `link`). An implicated document's edges take the same pair, `data-impact` = the SOURCE's
   basis when the source is implicated, else the target's — `data-label` is never written by the marker.
3. **`graph_read.cascades` = `{open, committed, items, truncated, engineState?}`**, from the same member, mirrored in the main half off
   the same event (the read and the paint are two readings of one wire fact). `open`/`committed` are a BUNDLE's id (null on an impact
   member, or when the bundle is in the other state); `items` are `{documentId, basis, reason, facts?}`.
4. **A stale marker CLEARS**: the member REPLACES the previous one, so a document that left the set loses the class and the attribute on
   the next paint, and an impact with no items clears the page. Markers are recomputed per paint from the member, never accumulated.
5. **Caps, budget, hidden page: unchanged.** A marker adds NO element (the painted census is identical before/after), so 120 nodes/240
   edges cannot move; MEASURED cost **105.3 B/marker** (renderedHtml 78,210 → 79,052 B for 8 markers) and the battery logs it every run;
   a hidden page is still not repainted (D-54).
6. **A test-side ruling worth keeping:** the "no marker stands" assertion must be **NODE-SCOPED**. A bare `/graph-node-affected/` test
   matches the composed SHEET text, so it reads a cleared page as still marked (the first version of the live row failed exactly that
   way).
7. **Rows:** `verify` **854** (845 + 9), `verify:gnosis` **118** (112 + 6), `rm -rf profile && npm run check` exit 0 (**987** PASS rows);
   red first: 9 rows, **7 FAIL / 2 PASS-by-design** (see FOUNDATION-UPDATE HUNDRED-AND-FORTY-FIRST, including why the red set was measured
   through a focused extraction of the same rows: the box was at load-average ~15 and the full suite kept hitting the MCP SDK's 60 s
   request timeout before the graph block).

---

## 6. Risks

1. **Identity drift** — any of the 13 body-write sites that forgets `reledger` rotates ids silently; one helper, one row per path.
2. **The retained-ledger rule** is the only citation guard; removing it re-opens silent orphaning.
3. **Engine publishability** — a `Link` to a missing target refuses publish; skip unresolved targets and report them.
4. **Budget** — Slice 0's surface is ~26 elements (~14 KB); the graph markers are free; nothing else is authored.
5. **Readiness** — F3 gates mutations only; gating a read would freeze the operator.
6. **Durability is still best-effort against a torn write** (no temp+rename in the storage port) — a crash mid-write can revert to the seed;
   recorded as a defect, not fixed here.

---

## 7. Red set recorded `2026-12-16` (TestWriter, tests only — no implementation)

| file | rows | red |
|---|---|---|
| `scripts/verify-corpus-unit.mjs` (**NEW**) | 30 | **30** — the harness over the module half (fake `ctx`, storage door with answered/refused/**pending** write and a manually settled read) |
| `scripts/verify.mjs` (Slice 0 block) + the changed `pinFields` row | 39 + 1 | **38 + 1** (one pass-by-design: "no new pane", a refusal pin that must stay green) |
| `scripts/verify-template-persist.mjs` | 1 | **1** — the body half already passes (the blob IS durable under the door's bound); the red is entirely `rag_health.revision` |

Measured: `verify:corpus-unit` 30 FAIL; `verify` **728 PASS / 40 FAIL** (end payload 618,651, `truncated:false`); `verify:template`
9 PASS / 1 FAIL. The red rows pin the four fixes directly: a mutation before the read settles applies today (**D-75**), a refused write is
swallowed and the journal still records the edit (**D-74/D-76**), two writes land where one should, and `rag_health` carries none of the
four new fields.

**Interpretations the implementer inherits (recorded, not guessed):** `intent:'delete'` replaces `linked-from` with `blocks-delete` on the
items that BLOCK a delete (the documents linking to the root), never on the root's outgoing items; `path` starts at the queried document in
both directions; the cascade record's envelope should be `{status:…, cascade:{…}}`; a refused single mutation answers
`{status:'refused', reason:'corpus-write-failed', hostReason}` while `edit_batch` keeps `{ok:false, reason, restored:true}`; rollback's
success word is open (the row asserts restoration + `state:'rolled-back'` + "not a refusal"); the journal action word is unspecified (the
row counts ENTRIES, never the action); the persisted blob must still READ a bare JSON array (existing profiles) and the row accepts the
revision as `revision`/`corpusRevision`/`meta.revision`.

**RULED `2026-12-16` — the bundle item carries its EVIDENCE, not just its reason.** A cascade is a durable review artifact: it is read by
`cascade_get` after the impact answer is long gone, sometimes days later, and after the corpus has moved. A `reason` alone ("links-to")
cannot be audited; `directions` (which way the relationship ran) and `path` (the chain that implicated the document) can. So the bundle
item's record is **eight** members, the six the first draft enumerated plus `directions` and `path` copied from the impact item it was
created from. This is additive and it is what makes the committed bundle defensible when someone asks months later why a document was in
the set.

**Landed `2026-12-16`.** Slice 0 implemented as §1 specifies; F1–F4 verified by `verify:corpus-unit` (**31/31**; main **768/768**, template **13/13**). Two red rows were
**unsatisfiable as authored** and were corrected by adjudication, not worked around: (1) `verify.mjs`'s `blocks-delete` row expected one
blocker for `architecture`, but `home` **and** `storage` both link to it — the row now asserts the two-id set; (2) `verify-corpus-unit.mjs`
S0-a21 expected two items for `cascade_create {home}` over a fixture whose root has one neighbour — the row now asserts one item (with
`directions:['out','in']`, since the fixture links both ways) plus a second, two-neighbour fixture that proves the set follows the impact
answer. The bundle's `items` are the impact's **per-document** set with `rootDocumentId` excluded; a root-inclusive or per-direction variant
breaks the workflow bundle's pinned count, so the rule stands as specified.

---

## 8. State of the port `2026-12-16` (handover — read this first)

**Done — Slice 0 (the contract in §1), fully green.** `astrographer-corpus` 1.2.0. `rag_impact` (links basis, both directions, ruled reason
precedence + `directions`, `path`, ≤120 + `truncated`), the `cascades` family with 7 tools (per-document items, **eight** members incl.
`directions`/`path`, ≤50 items / ≤64 KB of the bundle's own pre-images, one synchronous apply, one journal entry, one delta, one revision
bump, `cascade-stale` on revision **or** epoch), the pane rows in the owner's own lists, and the four fixes **F1–F4** (awaited durability
receipt; `corpusRevision` + `epoch` with the on-disk `{version,revision,documents}` that still reads a bare array; `corpus-loading`/
`corpus-busy` gates on all **31** corpus-writing tools + `rag_health` readiness; journal queued and flushed only after an answered durable
write). Measured: `verify:corpus-unit` **31/31**, `verify` **768/768**, `verify:template` **13/13**, event 15, panes 4, display 7, rich 156,
gnosis 50, preflight GREEN, typecheck clean; boot payload **137,669**, end **621,145** (`truncated:false`).

**In flight — C2-lite (§2):** `gnosis_nodes` + `gnosis_edges` on `astrographer-gnosis`, reading the routes the bridge already forwards. It
exists so C1 can be verified by reading back what it wrote; today's read is the **one-blob baseline** (one `Content` node `node_id:'body'`
plus one `DocHead`/`DocEnd` per document) and the live row says so by name.

**Next — C1 (§3), the enabling unit.** The corpus mints stable `chunkId`s (`<doc>/c<n>`) and keeps a per-document ledger
(`{chunkId, headingPath, hash, start, end}`); **one** `setBody` helper routes all **13** body-write sites through `reledger`; `list()`
carries the ledger and `normalizeDoc` must not strip it; `graphNodes`/`graphNodeRef` speak `<doc>/c<n>` with `<doc>/p<n>` as an **alias**
(four pinned rows prove the alias); the engine payload becomes a chunk graph with **exactly one** `DocHead` and one `DocEnd`, `NextSection`
along the chain, `DocChild` where a section nests, and one `Link` per `links[]` entry to the target's head chunk — **skipping unresolved
targets** (`broken-link-skipped`), because a BROKEN link makes a document **unpublishable**. A vanished chunk **keeps its ledger entry**
(`hash:''`): that entry is the only thing standing between a section delete and a silently orphaned fact (the engine's update path has no
citation check). The splitter is shared as `modules/shared/chunks.ts` — the corpus's "sections" are blank-line paragraph blocks, not
headings, so both halves must derive the same boundaries.

**Then — C3 (§4)** the chunk basis, cached per `(revision, watermark)`, one ask per call, `engineState:'ok'|'unavailable'` only;
**C5 (§5)** the `graph-node-affected` markers on already-minted document nodes (never overload `data-label`). **Both have LANDED**
(C3 `2026-12-16`, C5 `2026-12-17`) — **the impact/cascade slice is CLOSED**: §5's markers, `graph_read.cascades` and the two feed
members' extension are the last of it, and nothing in §1–§5 remains unbuilt except the items ruled upstream (ER-01's settable fact home,
ER-01W's fact update/delete, D-74's host half).

**Blocked upstream — ER-01** (`engine-requests/ER-01-fact-read-surface.md`): the engine stores facts with citations and protects them, but
exposes **no read route** (`/graph/facts/merge` is a write and requires existing keys), so the facts basis stays cut and no fact tool ships
with a single `engine-unavailable` arm. **Also upstream — D-74's host half:** the storage door answers a refusal instead of rejecting it,
and writes are not temp+rename, so a torn write can still revert to the corpus seed.

**Decisions not to re-litigate:** identity is scheme D (corpus-minted ids + ledger, **no tombstone**); the bundle's item carries its
evidence (eight members); the review block lives in the corpus's own panes (a module authors only its own stage page, and a per-item block
measured ~5× the read budget); facts are parked behind ER-01; `Reference` nodes are deferred (the engine's dependency walk roots at
`Reference` nodes only — minting them is its own spec'd step).

**C2-lite landed `2026-12-16`.** `gnosis_nodes`/`gnosis_edges` on `astrographer-gnosis` 1.1.0 (leaves `rag.gnosis_nodes` /
`rag.gnosis_edges`), answering the engine's page with `status:'answered'` in the module's camelCase; `includeValue` false by default with
`value` OMITTED (1,683 → 523 B on five 230-byte bodies). Refusals carry the engine's message. **Two deliberate deviations:** `cursor-invalid`
is decided by the MODULE — the engine answers an unplaceable token with the first page, which turns a page walk into a silent duplicate loop;
and `resync-required` is reachable only past the server's 256-row retention window (no route, no knob), so its row pays 240 measured commits.
**C1's baseline is pinned by a named row:** today one `Content` node `node_id:'body'` per document plus exactly one `DocHead`/one `DocEnd`;
the chunked `<doc>/c<n>` shape is C1's and that row changes then. The two new answers are documented in `FEATURE-MATRIX` §2a (all fields
NON-UI — no pane calls these reads); their `pinFields` enforcement lands with C1's battery pass, since C1 changes the very ids those rows
would pin.

**C1a landed `2026-12-16` (§3, corpus side).** `modules/shared/chunks.ts` is the one splitter and id authority: headings when the document
has them (ancestry in `headingPath`, a preamble chunk at `#pre/1`), blank-line blocks only when it has none (`#pre/<n>`, positional and
documented unstable). Ids `<documentId>/c<n>` are minted once, never renumbered; matching is by `headingPath`, a rename is a REPORTED move on
the same id, and a vanished chunk keeps its entry with `hash:''`. All 13 body-write sites go through one `setBody`; `list()` carries `chunks`;
`graphNodes` speaks `c<n>` with `p<n>` as an alias. **The engine payload is unchanged** — C1b flips it, and the C2-lite baseline row failing
is the intended signal. Two carry-forwards: a `#pre/<n>` id is positional (a mid-document delete slides it, so a citing fact needs re-checking
after such an edit — this is C3's text), and `corpus-busy` can fire when the shell's coalesced trailing save overlaps an agent mutation (the
gate answers correctly; the coalescing window is the thing to shorten if it recurs).

**C1b landed `2026-12-16` (§3, engine side).** The payload is the chunk graph: one `Content` per live chunk (`node_id` = the corpus-minted
chunkId), retained rows as `value:''` citation targets (`tombstoned`), exactly one `DocHead`/one `DocEnd`, `NextSection` along the chain,
`DocChild` from `headingPath` depth, one `Link` per `links[]` entry to the target's head chunk with an unresolved target **skipped**
(`broken-link-skipped` / `target-not-mirrored`), `chunk-empty` for a document with no chunks, and **no `body` node**. The sync guard hashes
the chunk set + edge set + link set (resolutions included) + title, so an unchanged document sends nothing and a link whose target lands later
is added on the next pass; the order is sorted. `gnosis_document_update` builds the same graph (per-activation ledger). C2-lite's
one-`body`-node baseline row was its predecessor and is rewritten in `verify-gnosis-live.mjs`. Measured: `verify:gnosis` **72/72**,
`verify` **786/786**. **Carried forward for C3:** a `#pre/<n>` id stays positional, and an engine-side `archive` of a linked target makes its
linkers unpublishable (delete is healed, archive is not — **D-78**).

**C3 landed `2026-12-16` (§4).** `rag_impact` takes `basis:['links','chunks']` (default both) and an optional `nodeId` (default: the
document's head chunk). The `chunks` basis asks `astrographer-gnosis` over `module:astrographer-corpus.chunk-impact-request {requestId,
documentId, nodeId, depth}` and merges `module:astrographer-gnosis.chunk-impact-reply {requestId, neighbours, watermark?, reason?}` into the
SAME per-document item set (bases/directions unioned, `path` from the winning basis), precedence extended by `crosslinked-by >
crosslinks-to > sibling-section > parent-section`. The neighbourhood is ONE hop (the request always carries `depth:1`). **One ask per call,
ever**; a per-document cache keyed `(corpusRevision, watermark)`, bounded to 32 documents, observable as `cache:'hit'|'miss'`; the consumer
owns absence — 3000 ms → `engineState:'unavailable'` + `engineReason:'no-reply'`, and a late reply fills the NEXT call's cache only. A
chunk item carries `basis:'chunk'`, `bases`, and `unstable:true` for a `#pre/` chunk. `cascade_create` takes the same basis, records
`engineState`/`engineReason` (M4), and keeps excluding the root. **`facts` stays cut (ER-01)** *(superseded `2026-12-17` by E1b)*. Measured: `verify` 813/813, corpus-unit 64/64,
gnosis 79/79. **Open defect D-79:** `persistCascades` never lands (a durable family root written through the address door), so bundles are
activation-local until that is fixed.

**D-79 fixed `2026-12-16` — the bundle record's DURABLE HOME is the module's own storage record `cascades.json`** (`{version, seq, bundles}`,
written through `ctx.storage('corpus')` with an awaited receipt, read at activation, absence answered as empty text). The **family is reduced**
(no `durable`): it is the agent's read-only boundary and the record's seed shape, nothing more. A refused record write answers
`cascade-record-failed` + `hostReason` on the tool that caused it (and `recordWrite` on commit/rollback) with the bundle kept in memory.
`cascade_list` marks a foreign-epoch bundle `stale:true` while `cascade_rollback` still refuses `cascade-stale`. Measured: a two-boot relaunch
reads the committed bundle back (`verify:cascade-persist` 10/10), corpus-unit 84/84, `verify` 820/820. **Why the record moved:** the store's JS
crossing admits no `null`, and an open bundle has `preImages: null` — `ValueRefusedAtBoundary`, not a family-root refusal (D-79's corrected
cause; the unprintable refusal is D-80).


**E1b landed `2026-12-17` (§4 closed) — the `facts` basis, and the last clause of the goal.** `astrographer-corpus` **1.6.0** +
`astrographer-gnosis` **1.6.0**. `rag_impact`/`cascade_create` take `basis:['links','chunks','facts']` (all three by DEFAULT — an
engine-free call answers in full for links, zero for chunks/facts, with `engineState`/`engineReason` on the answer). The facts ride the
EXISTING one request: the reply gains `facts:[…]` (≤60) from **two** engine-filtered fact reads (the reverse `(citedDocumentId,
citedNodeId)` leg and the home `documentId` leg), the precedence gains `fact-home > fact-citation` between `linked-from` and
`crosslinked-by`, `counts` gains `factHome`/`factCitation`, the impact item carries its matched fact rows and a bundle item its fact KEYS.
**Measured:** `verify:corpus-unit` **99/99** (87 + 12: the third basis, both reason words, the precedence, the counts, the untrusted-row
filter, the one-ask rule, the cache hit/bump/fact-create arms, the old-peer arm, the two degradation arms and the two cascade arms),
`verify` **845/845**, `verify:gnosis` **112/112** (105 + 7), cascade-persist 10, event 15, panes 4, display 7, rich 195, template 14,
paths 19, preflight GREEN, typecheck clean, **`rm -rf profile && npm run check` exit 0 (978 PASS rows)**. Red first: corpus-unit
**11 FAIL** (of 98), `verify` **4 FAIL** (of 845 — the two facts-basis rows, the default-basis row and the cascade row that asks it),
`verify:gnosis` **5 FAIL** (of 112). **Two adjudications:** (1) `fact-home` has **no live arm** — the engine derives a fact's home node as
`fact-<factKey>` (`../Gnosis/src/relate/store.rs:5279`) and the create route has no `node_id`, so no fact can be homed at a chunk; the
live row measures the honest `home:false` and the word is pinned in the node harness against a scripted reply, with the ask filed in
`engine-requests/ER-01-fact-read-surface.md`; (2) **the cache's fact-create miss is an EVENT, not a watermark move** — the corpus only
learns a watermark from a reply, so `gnosis_fact_create` emits its existing quiet `gnosis-changed {op:'createFact'}` and the corpus drops
its cached replies (the composite watermark still names both reads the reply depends on).
