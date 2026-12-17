# ER-01 — a FACT READ surface on the wire (list/get), without which no consumer can see the fact graph

**Status:** E1 **LANDED** on `origin/main` (`ab10d6a`) and consumed downstream as E1a `2026-12-16` — see the write-route follow-up at the end — filed from `provident-electron@0.1.10` + `../Gnosis` at `verify/ontology-migration` (`2b8b8ab`).
**Priority:** P1 for the impact/cascade feature; the engine already stores everything, it just cannot be read.
**Blocks:** `SPEC-impact-cascade.md` §4 (the `facts` basis of `rag_impact`) — currently **cut** rather than shipped with a single
`engine-unavailable` arm.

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

