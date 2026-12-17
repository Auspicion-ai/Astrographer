# Review record — `SPEC-modular-split.md` (three-agent gate: validity → critique → change-analysis)

**Date:** 2026-12-14 · **Verdict:** spec ACCEPTED WITH CHANGES — the plan's core (split + generic editors + handoff) is sound; the
ROUTE (tool-first) is wrong, two map rows mis-state what the code owns, and the phase order must change. Corrections applied to the
spec in the same pass.

---

## 1. Validity — per decision

| item | verdict | evidence |
| --- | --- | --- |
| `astrographer-template` row | **VALID** | already a separate module owning `ctx.storage('templates')` |
| `astrographer-gnosis` row | **VALID as service owner, WRONG as "nothing durable"** | keeps `gnosisMirror` in memory and WRITES the query audit today |
| `astrographer-corpus` row | **WRONG as stated** | the corpus is `ctx.storage('corpus')`, not a family; links/tags/folders are members of that blob |
| `astrographer-retrieval` row | **WRONG as stated** | the audit is an in-memory ring buffer, and the GNOSIS tools write it too — "its own family/root" would invent a second writer |
| pane ownership ("corpus renders the search pane; retrieval the result list") | **NOT-EXPRESSIBLE** | a pane body has exactly ONE owner (`paneBody(module,paneId)`; `render.pane` → `render-foreign`). The rows cannot split one pane body. |
| dependency column | **MISSING edges** | retrieval calls the gnosis SERVICE and fans out to the gnosis store; gnosis reads the corpus (`gnosisSyncCorpus`) and writes the audit → the drawn graph is a CYCLE at admission |
| generic editors §2 (`panes: []`) | **NOT-EXPRESSIBLE as written** | a panes-less module has NO render space: `render.pane` → `render-foreign`, `render.mount` → "not this module's to mount under", `render.stage` needs its own row/template. "The stage hosts them" has no mechanism. |
| `editor_set` as a public tool | **NOT-EXPRESSIBLE** | `ctx.call` is own-module; `requests` must name the module's own tool; the main half has no `call` key; `publicTools` is the AGENT namespace |
| render handoff §3 — precedence policy (flag advisory, setting decides) | **VALID** | — but the setting has TWO sources today (`workspace.stageMode` and a module-local cycle control that does not write it) |
| render handoff §3 — route | **WRONG-DEFAULT** | see §4 below: an event is the ONLY route |
| event name `stage-rendered` | **COLLIDES** | the host emits `module:<owner>.stage-rendered`; rename (spec now uses `stage-handoff`) |
| U1 acceptance ("the current stage drives them by direct call") | **NOT-EXPRESSIBLE** | that call cannot be written; U1 must ship the event wiring |
| phase order U1..U6 | **WRONG-DEFAULT** | U2 before its producers makes A3/A4 unmeasurable; order: editors → corpus → stage → retrieval → gnosis → shell |
| A1/A2/A4/A5 | **VALID** (A5 needs: public leaf names are globally unique — a duplicate refuses the WHOLE module) | — |
| A3 | **NOT-EXPRESSIBLE** until §2 is settled | reworded to "three distinct authored node sets / three pages" |
| A6 counts | **STALE** | display is 8 not 5; durable 10 not 9; live UI 36 (omitted); panes 4, event 15, gnosis 34 correct |

## 2. Critique — shared state the spec must name

Main half: `byId`, `journal` (+ the `astrographer-journal` address and its shape guard), `queryAudit`, `gnosisMirror`,
`STORE_REGISTRY`. Client half: one flat model — `docs`, `current`, `collapsed`, `stacks`, `baselines`, `conflicts`, `displayState`,
`stageMode`, `diffState`, `pendingText/conflictText`, the `search*` block, `recent`, `workspaceSettings`, `activePageId/activeRowId`.
Three functions cross every proposed boundary: `onCorpusChanged` (writes ALL of them from one event), `openDocument` (corpus →
session → tabs → stage in one body), `saveCurrent`/`stage-rich` (mutates `docs[]` while owning the editor model).
**`sessionValue()` packs four owners' state into ONE family write** — the hardest cut in the split.

### Worst failure modes and the cheapest instrumentation

| failure | why silent | instrument |
| --- | --- | --- |
| a module renders into a space it does not own | refusals are values/log lines | boot-log assertion: zero `render-foreign`/`render-target-unknown`; one DOM-presence check per pane/page |
| action-name collision across modules (nodes resolve through a global name map) | one `console.error` | static uniqueness check over `ctx.action` names; fail on that console line |
| a repaint stops (listener in the wrong module) | nothing errors, the tree is stale | the journal records `unrouted` — assert zero for `corpus-changed`/`retrieval-result`/`editor-changed` |
| two declared templates with the same `target` (no uniqueness check) | last author wins, intermittent | static deploy check: no duplicate `templates[].target` |
| duplicate public leaf → the WHOLE module refused (`app-namespace-claimed`) | only `module.list` shows `loaded:false` | extend the census check to every new row + a static leaf-uniqueness check |
| mode routes to an absent editor → blank page | empty page, no refusal | the stage must answer a NAMED refusal and author a fallback node; assert with the editor withdrawn |
| two writers on one address (audit, session) | a silently refused write | assert zero `store-foreign`; assert one writer per address in the journal projection |

### The three questions settled from the guide/code

- **"One writer per page"** holds for RUNTIME pages (`tabs.open` refuses a foreign key; `stagePage` requires the row's module) and is
  UNENFORCED for DECLARED pages. And "an editor authors a single node under the stage's page" is not a mechanism: a foreign module's
  `ctx.node({kind:'stage',…})` resolves **null** (dead handle).
- **Cross-module `stage` builders**: a declared template's `stage` is resolved by BARE NAME over all modules — so a builder can live
  elsewhere (order-dependent, ambiguous on duplicates) — **but the PAGE stays the template-declaring module's to author**. Hence
  "the stage routes to the editor module" can only mean: (1) the stage authors all three surfaces itself, or (2) three declared
  templates with three targets whose builders live in the editors + `tabs.focus` on the mode. Decision recorded in the spec: **(1)
  for the stage's own page** (one writer, one page), with the editors contributing their SURFACE as the stage's authored nodes via
  the event contract — the editors own the *behaviour and sanitizer*, not a page.
- **`stageMode`**: the setting is the source of truth; the in-pane cycle control must WRITE the setting (spec corrected).

## 3. Change-analysis (per unit)

- **U1** new `provident-editor-markdown`, `provident-editor-html`: move `sanitizeHtml`, `textFromHtml`, `textToHtml`,
  `richCaretOffset`/`setRichCaret`/`reconcileRich`; capabilities = tools + publicTools + NO panes/templates/storage/families/
  addresses/requires/settings; events `editor-changed` (emit) + `module:provident-stage.editor-set` (subscribe). Tests: tool
  round-trip, sanitizer refusals, caret round-trip, `module.list` shows them loaded with `panes` empty, and a fixture that consumes
  them with every astrographer module absent (A2).
- **U2** new `provident-stage`: move the landing + `stageDocument` + `stageSearch` shells (keep `children: []`), the templates block
  incl. the runtime `document` key and its constraint, `stageForestFor`, `authorStage`, `renderStage`, `paintView`/`paintRich`,
  `stageHandle`/`stageEl`, `activePageId/activeRowId`; event `stage-handoff` (NOT `stage-rendered`).
- **U3** new `astrographer-retrieval`: `rag_query`/`rag_stream`/`get_query_audit_log`/`runQuery`/audit + the engine fan-out; declares
  the gnosis service (SECOND declarer — invariant flag) and a real audit family; client `search*`, `runSearch` — but
  `paintSearchTab` belongs to the stage's page after U2.
- **U4** new `astrographer-corpus`: `byId`/list/find/slug, the journal address + guard, `ctx.storage('corpus')`, ~48 tools, three
  dialogues, three panes, `renderNav`/`renderCross`/`renderHistory`/`onCorpusChanged`, the menu item. **`openDocument` cannot move
  here**: `tabs.open('document')` needs the template declared in the minting module — the mint stays in the stage, the id arrives by
  event.
- **U5** new `astrographer-gnosis`: 15 tools, the service declaration, mirror + sync, four panes, `gnosis-*` events. Invariant flag:
  needs corpus reads and audit writes → either `requires` (two writers per address) or the audit moves with retrieval.
- **U6** new `astrographer-shell`, delete `astrographer-app`: families, `install*Constraint`/`Listener`, `WORKSPACE_STORE_HANDLE`,
  the settings pane + the operator fill (renamed `settings-astrographer-shell-search`), settings actions, session persistence.
  Flag: the session record holds the STAGE's `displayState` — the shell would write what the stage observes.

**Census/deploy:** no `app.modules.json` change; `deploy.mjs` needs no edit (auto-discovery; the output dir is wiped) — but two
verdict additions are worth it (no duplicate `templates[].target`, no duplicate public leaf). `npm run reset` after U6 (a stale
`astrographer-app` census row otherwise). Docs to touch: `FEATURE-MATRIX` (§2a/§2b pins, "78 module tools"), `ARCHITECTURE-ownership`
(the module list + §5), README, DEFECTS, BUG-REPORT, FOUNDATION-UPDATE.

**Foundation-side gaps to CATALOGUE (never patch):** `composeStageTable`'s bare-name action resolution (ambiguous on duplicate
names); no duplicate-`target` guard on declared templates; `modules.md` §2/§6 do not document cross-module subscriptions (only the
L2 record and `D-375` state it).

## 4. The blocking question — answered: EVENT-FIRST is the only cross-module route

`module-broker.ts`: emit is namespaced to the emitter; **subscribe is not** — *"A LISTENER MAY NAME ANY MODULE EVENT (`D-375`): the
bus is module-to-module"*; `D-377` delivers to every local listener and sends to the far side unconditionally. So a main-half emit
reaches a renderer-half listener and vice versa — exactly how `corpus-changed` crosses today. The TOOL route does not exist in
either direction (`call-foreign`, `request-undeclared`, no main-half `call`). Two consequences the spec now states: a subscription is
a **hard dependency on another module's event name** (a rename is a silent dead wire — assert `unrouted` is zero), and a receiving
module must paint itself in its handler (`D-461` re-emits only the emitter's own spaces).

## 5. Spec corrections applied

Event-first handoff; `stage-handoff` naming; the corrected map (gnosis keeps its mirror + audit writer role until U5 settles it;
corpus owns storage not a family; retrieval's audit becomes a real family only at U3); pane ownership honest (one pane body = one
owner; the editors contribute behaviour/sanitizer, the stage authors surfaces); `stageMode` single source (the control writes the
setting); phase order editors → corpus → stage → retrieval → gnosis → shell; A3 reworded; A6 counts corrected; U1 acceptance = the
event round-trip against a stub stage; the three foundation gaps added to the catalogue list.
