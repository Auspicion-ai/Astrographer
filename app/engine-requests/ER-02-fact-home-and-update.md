# ER-02 — a settable fact HOME node, and a fact UPDATE surface (the two gaps ER-01 left)

**Status:** OPEN (2026-12-17) — filed from `provident-electron@0.1.11` + `../Gnosis` at `origin/main` **`13f9fda`**
**Priority:** **P1 for update** — a cascade that can only say *"go fix it somewhere else"* is not a cascade. **P2 for the home node** — it completes a basis, but nothing is blocked meanwhile.
**Consumer evidence:** `DEFECTS.md` has nothing here (these are capability gaps, not defects); the measured downstream arms are in `FOUNDATION-UPDATE.md` HUNDRED-AND-FORTIETH (E1b) and HUNDRED-AND-THIRTY-EIGHTH (E1c).
**Blocks:** `SPEC-impact-cascade.md` §4's `fact-home` reason word (live rows answer `home:false` by name) and any consumer-side re-pointing of a citation after a chunk rename.

---

## 1. A fact's home node cannot be named

**Measured.** `createFact`'s arguments are `{wikiId, documentId, factKey, value, citations, authorship}` — there is **no `node_id`**. The engine derives the home as a synthetic node, `fact-<fact_key>` (`../Gnosis/src/relate/store.rs:5279`). The read surface returns that derived id as `node_id`, and it can never be a content chunk.

**What that costs downstream.** A fact has two coordinates: where it **lives** (`document_id`/`node_id`) and what it is **grounded in** (`citations`). With a derived home, "the fact lives in this paragraph" is unrepresentable — so a change to that paragraph can only implicate the fact through its *citations*. Our impact answer carries the word **`fact-home`** for exactly that case and every live row reports `home:false`, because no input can make it true. The word is pinned against a scripted reply and cannot be demonstrated end to end.

**Ask (either shape).**

1. `createFact` accepts **`node_id`** (a home node that must resolve inside `document_id`; a miss is the same `validation_error` a citation miss raises); the derived `fact-<key>` remains the default when it is absent.
2. or a `home: {document_id, node_id}` object on the same route, with the same resolution rule.

Either way the read surface needs no change — it already returns `node_id`.

## 2. A fact cannot be updated or deleted over the wire

**Measured.** `Store::update_fact` / `delete_fact` exist **in-process only** (`src/store/mod.rs`); the CRUD enum has no fact variant, and the route table's only fact rows are the two reads plus `POST /graph/facts` (**create**, `13f9fda`) and `POST /graph/facts/merge` (de-duplication, which requires the keys to exist and cannot change a value). So a consumer can **mint** a fact and never repair or retire one.

**What that costs downstream.** The impact feature's whole point is the second half of the sentence — *flag what may need updating* **and act on it**. Today the answer can name the fact (`facts:[{factKey, value, citesChunk, home}]`) and the cascade can mark the document, but the repair itself has no route: a citation pointing at a chunk that was **renamed** (C1a's documented case — a rename keeps the `chunkId`, a *section split* does not) cannot be re-pointed, and a fact whose value the change falsified cannot be corrected. The operator has to leave the app, and the bundle records `externalPending` work that nothing can discharge.

**Ask.** `POST /graph/facts/:fact_key` (or an `updateFact` method on `/graph/facts`) taking
`{value?, citations?, node_id?, authorship?}` and honouring the §4.3 register's own rules:

- `fact_key` is never rewritten (`P-TP-1`);
- `updated_at` never decreases;
- `value` and `citations` are replaced **verbatim** (a re-point is an overwrite of the array, not an append — that is already the measured register behaviour);
- a citation that does not resolve, or an empty citation set, is the same `validation_error` create raises (`P-SM-3`);
- an optional **precondition** (`expected_updated_at` or the `commitToken` create already returns) so two writers cannot silently lose one — the create route already answers `409 conflict` for a duplicate key, so the vocabulary exists.

**And, if the lifecycle is to be complete, a delete:** `DELETE /wikis/:id/facts/:fact_key`. `P-SM-4` already refuses a *document* delete when a committed fact cites a node in it; without a fact delete there is no way to retire the fact that makes the document in-use. Note the consumer consequence too: our live batteries currently leave their created facts in the store because nothing can remove them (the bridge mints a fresh store per run, which is why it does not hurt — a real deployment has no such reset).

## 3. What the consumer will do when either lands

| surface | consumer change | proof row it enables |
|---|---|---|
| settable **home node** | `gnosis_fact_create {nodeId}` passes it through | `fact-home` demonstrated live: a fact homed in `doc/c2` implicates `doc` when `c2` changes |
| **update** | `gnosis_fact_update {factKey, value?, citations?, nodeId?}` → the same `FactView` | a cascade re-points a citation from `doc/c1` to `doc/c2` and the impact answer moves the fact's reason from `fact-citation` to nothing for `c1` |
| **delete** | `gnosis_fact_delete {factKey}` | the `externalPending` count can reach zero — the property today's bundle can only report |

None of the three changes the read surface: `gnosis_fact_list`/`gnosis_fact_get` stay as they are (E1a), and the reverse filters (`cited_document_id`, `cited_node_id`) already select correctly (E1c).

## 4. Consumer-side status

`SPEC-impact-cascade.md` §4 is **closed** for the consumer side: bases `links`/`chunks`/`facts`, one ask, ≤2 engine calls, the composite cache key with the create-event invalidation, and the discrimination proven. The two gaps above are the only remaining distance between *"this paragraph's meaning changed and three facts depend on it"* and *"here are the three facts, re-point them"*.
