# Gnosis engine — wire-shape reports from the Astrographer replica

**Location of the reports:** this file (`engine-requests/GNOSIS-WIRE-SHAPE.md`), mirrored in `DEFECTS.md` as **D-36** and
**D-38** (the catalogue's engine entries). Both are **documentation/shape only** — no capability is missing.

**Engine tested:** `../Gnosis` @ **`67c35a1`** (U14 — the status latch flips on a mid-session embed failure, clears on
success), tree clean, `cargo build --bin gnosis-server` up to date. Bridge: the replica's own
(`Provident-Demo/scripts/gnosis-bridge.mjs`, stub embeddings). Engine **READY**, subsystems
`{store, graph, lexical, vector, embedding}` true, `reranker` false, `lastError: null`.

**Integration state:** the replica's live battery (`npm run verify:gnosis`) is **25/25 green** against this engine — status,
mirrored query with real snippets, the app's two-store fan-out (corpus + engine) and its pane, the engine-only store
address, the SSE stream via the bridge, the audit entry, and the wiki+document CRUD family. **The findings below do not
affect that battery**; they affect a consumer that trusts the contract's prose.

---

## D-36 — the JSON wire is snake_case while the DTO comments (and the reference contract) spell camelCase

**Measured (with data).** `/rag/query` → `payload.results[i]` = `{document_id, node_id, score, snippet, source, parent?, stale?}`.

**Measured (empty store, the whole envelope).**

```json
{"schemaVersion":1,"idFormat":"opaque-string-v1","payload":{
  "query":"architecture","results":[],"engine":"gnosis","citations":[],
  "trace":{"Flat":{"mode":"Flat","engine":"gnosis","top_k":3,"source":"Local"}},
  "blocked_by":null}}
```

So `top_k` and `blocked_by` join `document_id`/`node_id` in the same class.

**Ask (one of):** state the ACTUAL wire spelling in the DTO comments; or add
`#[serde(rename_all = "camelCase")]` (with `rename` where a name is frozen); or publish the wire schema beside the prose.

**Why it matters:** a consumer written from the contract binds `documentId`/`nodeId`/`topK`/`blockedBy` and silently reads
`undefined`. The replica's mapper accepts both spellings (that is why it works), but a downstream should not have to guess.

---

## D-38 — the answer's `trace` is an externally tagged enum, not the documented flat object

**Measured.** Flat mode: `trace: {"Flat":{"mode":"Flat","engine":"gnosis","top_k":3,"source":"Local"}}`.
Graph mode (`mode:"graph"`, `maxHops:1`): `trace: {"Graph":[]}`.

**The contract (reference):** `trace: {mode: 'flat'|'graph', engine, topK, source}`.

**Consequence.** `payload.trace.mode` is `undefined` in both modes; a consumer must know the Rust enum's variant tagging AND
the intra-variant `mode` spelling (`"Flat"`/`"Graph"`, capitalised).

**Ask (one of):** flatten the trace to the contract's object (variant as a `mode` string); or document the tagged shape
(with the variant names and their inner members) beside the prose; or add a `#[serde(tag = "mode", rename_all = "lowercase")]`
so the wire matches the contract.

**Also noted (not a defect):** the engine **accepts** the reference's query options — `mode`, `maxHops`, `expand`, `filters`
all parse and take effect (the trace reflects `Graph` vs `Flat`) — so the two findings above are NAMING/SHAPE, not missing
capability. The engine's `blocked_by` is `null` when nothing blocked (the reference's `blockedBy` is absent) — a consumer
should treat both as "none".

---

## How to reproduce

```bash
# engine + bridge (the replica's bridge injects the engine's Bearer token and serves a loopback proxy)
cd Provident-Demo && node scripts/gnosis-bridge.mjs &
# a FRESH bridge has an EMPTY store: sync first (the app's own route) or the query answers zero results
curl -s -X POST localhost:3788/rag/query -H 'content-type: application/json' \
  -d '{"schemaVersion":1,"idFormat":"opaque-string-v1","payload":{"query":"architecture","topK":3,"mode":"graph","maxHops":1}}'
```

The replica's full integration run is `npm run verify:gnosis` (25 checks; the contract probe above is deliberately separate
because the battery drives the app, not the wire).

---

## Engine-side resolution (2026-12-10)

Both findings are closed on the engine side **by documentation and a conformance
pin**, not by renaming: a camelCase or flattened-trace wire would be a breaking
contract amendment, and no engine bytes changed, so the replica's 25/25 battery is
unaffected.

- **Engine:** `Auspicion-ai/Gnosis`, `cleanup/residuals` @ `ca1750c` (based on the
  merged `main` `1d951aa`).
- **Contract:** `docs/specs/engine-wire-contract.md` **§17** — the per-surface
  spelling rule and the `trace` encoding.
- **Pin:** `tests/wire_shape.rs` (2 tests) — fails if the result keys or the trace
  encoding drift.
- **DTO comments:** `RagResultItem`, `RagResult`, `RagTrace`, `TraceDescriptor`,
  `RagQueryOptions` now point at §17.

**D-36 — the spelling, stated.** Request options and CRUD args are camelCase
(`topK`, `maxHops`, `wikiId`, `documentId`); body/result models are snake_case
(`document_id`, `node_id`, `top_k`, `blocked_by`, `wiki_id`, `created_at`);
status/health and the change feed are camelCase; SSE chunks carry `type` plus the
body above. `blocked_by` is present and `null` when nothing blocked.

**D-38 — the trace, documented.** Externally tagged:
`{"Flat":{mode,engine,top_k,source}}`, `{"Vector":{…}}`,
`{"Hybrid":{mode,engine,legs,top_k,source}}`, `{"Graph":[{from,to,edge,state}]}`;
the wrapper has no `mode`; the inner `mode`/`source` are PascalCase tokens.

Consumers should bind the actual keys; the replica's dual-spelling mapper remains
correct.

---

## Consumer-side resolution (2026-12-11) — what the pin exposed here

The engine's resolution (`ca1750c`, `docs/specs/engine-wire-contract.md` §17, `tests/wire_shape.rs` 2/2) closes both
findings: the spelling rule is stated per surface and the tagged trace is documented with all four variants. Verified from
this side: §17.1/§17.2 present, the pin tests green, and **no wire byte changed**.

Reading §17.2 against this consumer found two things the earlier prose had hidden, both now fixed here:

1. **Four trace variants, not two.** The normaliser knew `Flat` and `Graph` and silently read `Vector`/`Hybrid` as
   `flat` with a `null` trace. It now handles all four (`{mode, engine, topK, legs?, source}` / `{mode:'graph', entries}`)
   and derives `mode` from the variant key.
2. **The error projection is a refusal, not an empty answer.** `mode:'vector'/'hybrid'` on this bridge answers
   `payload: {"code":"embedding_unavailable","message":"embedding provider unreachable"}` — and this consumer was treating
   ANY parseable body as an answered query, so it reported `results: []` instead of the engine's refusal. It now answers
   `{status:'refused', reason:<code>, message, mode, engine}` and audits the attempt (mode + 0 rows).

**Harness note (ours, not the engine's):** the bridge's stub embeddings let the engine boot READY but not serve
`vector`/`hybrid` at query time (`embedding provider unreachable`), so the four-variant path cannot be exercised live until
the bridge's provider matches what the engine expects. Recorded as the next harness task; the flat/graph path is covered.

**Consumer state:** `verify:gnosis` 34/34 (flat + graph, expand/filters/mode forwarding, the tagged-trace normalisation on
the reachable variants, and the honest refusal for the unreachable ones).

