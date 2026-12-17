# ER-01 — a FACT READ surface on the wire (list/get), without which no consumer can see the fact graph

**Status:** E1 **LANDED** on `origin/main` (`ab10d6a`) and consumed downstream as E1a `2026-12-16`; the write follow-up **LANDED** too (ER-01W W1, `d1f3736`, merged as `origin/main` **`13f9fda`**) and is consumed downstream as **E1c `2026-12-17`**. **E1b `2026-12-17` CLOSED the consumer side: the `facts` basis of `rag_impact` is landed.** **The successor ER-02 `2026-12-17` LANDED on `origin/main` `ed6362b` and is consumed as ER2** — the settable fact home node (`createFact`'s `nodeId`), the fact update/delete routes (the `delete_fact` kind, 20 → 21) and the home-document gate — so **nothing on this surface is open and no capability gap remains** (`ER-02-fact-home-and-update.md`, `FOUNDATION-UPDATE.md` HUNDRED-AND-FORTY-SECOND).
**Priority:** P1 for the impact/cascade feature; the engine already stores everything, it just cannot be read. *(Historical: the read surface landed; this line records why it was P1.)*
**Blocks:** NOTHING downstream any more — `SPEC-impact-cascade.md` §4 is closed by E1b. *(Historical: the `facts` basis was cut until this landed.)*

## The gap (measured)

`Store::create_fact` / `get_fact` / `list_facts` / `update_fact` / `propose_candidate_fact` exist in-process
(`src/store/mod.rs:1570,1606`; `src/relate/store.rs:5108,5203,5231`) and the §4.3 register proves their invariants (`P-SM-1..5`,
`P-TP-1..2`). **None of it is reachable over HTTP:**

- the route table (`src/bin/gnosis_server.rs:1320-1365`) has no fact path except `POST /graph/facts/merge`, which is a **write** and
  requires existing keys (`:807-833`) — it cannot bootstrap or read one;
- the CRUD method enum has 11 variants, none fact-related (`src/wire/crud.rs:44-60`);
- `/wikis/:id/nodes` reads `MATCH (n:N {wiki_id: $wiki})` (`src/relate/store.rs:7431`), so a `:Fact` node never appears in it.

Consequence: a consumer that wants "which facts cite this chunk" — the exact question the impact feature must answer at paragraph
granularity — has no route. This deployment consequently ships **no** fact tool and no facts basis rather than a tool whose only answer is
`engine-unavailable`.

## Ask

Two read routes, wiki-scoped and paged in the shape the §7.2 reads already use (`{items,total,page,page_size,cursor,watermark}`):

- `GET /wikis/:id/facts?document_id=&page=&page_size=` → `{fact_key, document_id, value, citations:[{document_id,node_id}], updated_at}`
- `GET /wikis/:id/facts/:fact_key` → one fact with its citations

Refusals in the engine's existing vocabulary (`wiki_not_found`, the paging `validation_error` text, `resync_required` for a stale cursor).
A `citations` **reverse** filter (`?cited_document_id=&cited_node_id=`) would answer the impact question in one call and save the consumer a
scan; without it a consumer must page every fact and filter locally.

## Consumer-side status

`SPEC-impact-cascade.md` cuts the facts basis and both fact tools until this lands. No consumer change is planned against it otherwise —
the corpus already owns the link half of impact (Slice 0).

---

## Follow-up `2026-12-16` (NEW, blocks the last live fact rows) — there is still **no fact WRITE on the wire**

E1 landed the reads; a consumer still cannot **mint** a fact. Checked and rejected: `POST /graph/facts/merge` merges **existing** keys only
(`merge_facts_checked`); the CRUD enum has 11 variants and none is fact-related; `POST /documents/:id/update` writes `:Content`/edge rows and
never a `:Fact`; `/wikis/:id/nodes` never lists `:Fact`; `/engine/maintenance` only rebuilds the lexical index; and hand-authoring the WAL'd
relate store is reverse-engineering a foreign on-disk format, not a fixture.

**Consequence downstream:** a battery can only pin an **answered-but-empty page plus the schema**, and the two reverse filters
(`cited_document_id`, `cited_node_id`) can be proven to be **served** but not to **select**.

**Ask:** a `POST /graph/facts` (or a `createFact` in the CRUD enum / override set) taking
`{document_id, node_id, fact_key, value, citations:[{document_id,node_id}], authorship}` and returning the same `FactView` this surface reads.


---

## Status `2026-12-17` — the WRITE landed (ER-01W W1), consumed as **E1c**; UPDATE/DELETE were still lib-only *(SUPERSEDED `2026-12-17` by ER-02, `ed6362b` — both routes exist and ER2 consumes them; the sentence stands as the `13f9fda` record)*

`origin/main` is **`13f9fda`** (merge of `d1f3736`, "W1: the C-3 fact create — POST /graph/facts (row 31)"). The engine's copy in this
project was synced and rebuilt (`node scripts/sync-engine.mjs`; `--check`: `head=13f9fda main=13f9fda branch=(detached) dirty=false`).

**What is served now — one route, CREATE only.** `POST /graph/facts`, `payload.method = "createFact"`,
`args = {caller, wikiId, documentId, factKey, value, citations:[{documentId,nodeId}], authorship:{source,authority}}` → `200`,
`resultVersion:2`, `commitToken` (the `:Change.seq` the create's own commit wrote) and `result` = the E1 `FactView`. `caller` and
`authorship` are REQUIRED on the wire; a duplicate `(wiki, factKey)` is `409 {"code":"conflict"}` with no token; an unresolvable citation
or a blank key/value is `400 {"code":"validation_error"}`; an unknown wiki is `404 wiki_not_found`; an unknown HOME document is
`404 not_found` (see the drift below). `POST /documents/:id/update` still writes `:Content`/edge rows only, `/wikis/:id/nodes` still never
lists `:Fact`, and there is **no fact UPDATE and no fact DELETE route** — `update_fact`/the delete remain in-process only, so this
consumer spells neither.

**The consequence downstream is CLOSED.** E1a could only pin an answered-but-empty page plus the schema; E1c's live battery now creates
facts citing real mirrored chunks and proves the filters **select**: `cited_document_id` returns the fact, `(cited_document_id,
cited_node_id)` narrows to the exact chunk, the home `document_id` returns it, `gnosis_fact_get {factKey}` reads it back with its
citations, and a second fact citing a DIFFERENT chunk of the SAME document is **not** returned by the first chunk's filter (and vice
versa) — the discrimination, not one presence row. Cleanup: no fact delete route exists, so the created facts stand; the bridge mints a
fresh store per run, so nothing leaks between batteries.

**Engine documentation drift (measured `2026-12-17`, no code change asked).** `create_fact_handler`'s doc comment
(`src/bin/gnosis_server.rs:1370`) says the home-document miss is `404 document_not_found`, but `StoreError::wire_code()`'s row
(`src/wire/error.rs:25`) is **`not_found`**, with the message "document not found". The consumer maps BOTH spellings to
`document-unknown`, so this is a comment-vs-table mismatch in the engine, filed here rather than papered over.

**Still parked (unchanged):** E3's `Cites` edge; fact UPDATE/DELETE *(SUPERSEDED `2026-12-17` by ER-02 `ed6362b` — both routes exist)*; the `facts` basis of `rag_impact` *(landed by E1b)*.

---

## Status `2026-12-17` — E1b: the `facts` basis is LANDED; the fact READ surface has no consumer gap left

`astrographer-corpus` **1.6.0** + `astrographer-gnosis` **1.6.0**: `rag_impact`/`cascade_create` take
`basis:['links','chunks','facts']` (all three by default), and the corpus's ONE impact request is answered with the extended
`chunk-impact-reply.facts:[…]` (≤60) from **two** of this module's own filtered fact reads — the reverse `(citedDocumentId,
citedNodeId)` leg and the home `documentId` leg. The reverse filters ER-01 asked for are now load-bearing, not merely served: a fact
citing `<doc>/c1` is returned for `c1` and NOT for `<doc>/c2` (measured live, `verify:gnosis` **112/112**). **No engine ask remains open
on this surface** — except the one recorded below.

**A capability gap found while wiring the basis (filed, not worked around).** A fact's **home node is not settable**: `create_fact` DERIVES
it as `fact-<factKey>` (`src/relate/store.rs:5279`) and `POST /graph/facts`'s args carry no `node_id`, while the home FILTER is on the home
**document**. Consequently a fact can never be homed AT a chunk, so an impact answer can never honestly say "this fact lives in this
chunk" about engine-stored facts: the consumer's `fact-home` reason word is reachable only on a reply whose fact row says `home:true`, which
this engine cannot produce. The consumer ships the word anyway (the precedence, the counts and the reason are pinned deterministically in
`verify:corpus-unit` against a scripted reply) and each live row answers `home:false` by name. **Ask (low priority, its own unit):** let
`createFact` take an optional `nodeId` as the fact's home LOCATION (with `fact-<factKey>` the default), or document that a fact is
document-scoped by construction — either answer closes the gap; only the first makes a chunk-homed fact expressible. *(ANSWERED `2026-12-17` by ER-02 `ed6362b`: the first shape — `createFact` takes the optional `nodeId`, which must resolve inside `documentId`; `fact-home` is live in `verify:gnosis`.)*

**Still parked (unchanged):** E3's `Cites` edge; fact UPDATE/DELETE *(SUPERSEDED `2026-12-17` by ER-02 `ed6362b` — both routes exist and ER2 consumes them, with `fact-home` live)*.

**Successor `2026-12-17`:** the two gaps this surface left — a settable fact **home node** and a fact **update/delete** — are filed as
`ER-02-fact-home-and-update.md`. E1c consumed create (`13f9fda`); ER-02 is what turns *"this fact needs re-pointing"* into something a
consumer can actually do.

