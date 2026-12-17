# RCA — the runtime-tab adoption attempts (2026-12-08)

Scope: the four attempts to adopt CH-242's runtime tabs in `../Provident-Demo` during one session, their failures, and
what is an UPSTREAM defect rather than replica code. Evidence: `FOUNDATION-UPDATE.md` SIXTY-SEVENTH, `DEFECTS.md` D-35,
`foundation-requests/FR-17-runtime-page-scoped-lookup.md`, and the three probes that isolate the layers (`Tab probe`,
`Page probe`, the multi-page probe).

## 1. What happened (timeline)

| # | attempt | result |
|---|---|---|
| 1 | runtime `document` template (constraint + listener), one page per document, open → author | stage page-less: the author ran before any active row, `stagePage` answered null and the author was REFUSED; the rich checks lost their nodes |
| 2 | same + "diagnostic-first" (the open's answer in `stage-status`) + a static fallback focus | the suite's checks still named the static page (they had been reverted) and the rich path failed; the surfaced answer was not captured |
| 3 | the proven order (open → focus → author), `authorStage` on the active page, the suite's page ids moved to the runtime id | the open path, the strip row, the search-tab row and the mode switches all WORKED; the two rich checks failed (the rich page read as absent after the payload) |
| 4 | + empty the previous page before each author | identical result: the same two rich checks |

Reverted to the static Document tab each time so the repo stayed green (main 220/220, all batteries).

## 2. Root causes

### 2.1 The mechanism (why the page read as absent)

The probes prove the page is NOT withdrawn:

- `Tab probe`: the door round trip commits (`open`/`focus`/`list`/`close`), and `ctx.render.stage(pageId).author(...)` is
  accepted and reaches the DOM.
- `Page probe`: one document's full flow (open, author, mode switches, rich save, external edit) keeps its page.
- Multi-page probe: `home`, `architecture`, `workflow` accumulate three pages, each authored with the SAME authored ids;
  a rich save removes none.
- The adoption's own surfaced answer: `tab rich-note open=committed:astrographer-app:rich-note focus=committed page: true`
  — the row commits and the page stands AT THE OPEN.

So the rich document's page did not vanish: the module's DOM read (`document.getElementById('stage-rich')`, and the
`byId(tree, id)` walk) resolved the FIRST page carrying that authored id — an earlier document's page — whose editor was
empty; the no-arg rich read therefore wrote an empty value into the model, which then made the read view empty too. The
two failing checks were the only DOM-reading checks in that flow; every model-driven check passed.

**This is an upstream requirement gap (D-35 / FR-17):** the runtime-tab contract requires N pages to carry the same
authored node ids and offers no page-scoped node resolution, so a module cannot address the node it authored in the
active page.

### 2.2 The process (why it took four attempts)

1. **Tried the whole adoption before proving the primitives.** The door, the page mint and the author were only proven
   by a two-line probe AFTER two failed attempts. The primitive probe should have been step one.
2. **Diagnosed against a reverted model.** One debug run printed page/tab state while the module was already reverted to
   the static model; its reading was void and cost a cycle. Any diagnostic must state which model is deployed.
3. **No instrumentation on the failure path.** The client's `app.log` is invisible in the suite's stderr (zero
   `[provident-module]` lines in a whole run), so the `open`/`focus` refusals were silent; the answer had to be surfaced in
   a node to be seen. Surface the door's answers from the start.
4. **Test-state coupling.** The suite's page assertions named the static page (`stage-document`); when they were not moved
   with the model, failures were attributed to the code. Page identity must move with the page model in the same change.
5. **The single-variable rule was not followed.** The first attempt changed the manifest, the open path, the authoring,
   the delivery and the suite at once; each later attempt changed several things again. One variable per run (the
   multi-page DOM read) would have found the id collision in one cycle.

## 3. Corrective actions

- **Adopt the primitive-first order for every foundation feature:** (a) a probe proving the new surface from a UI action,
  (b) a probe proving the failure-mode reproduction, (c) only then the module flow, one variable per run.
- **Surface door answers in a node** (stage-status or a probe report) whenever a door is adopted; the client log is not a
  diagnostic channel in the suite.
- **Keep the probes as checks:** the `Tab probe` (door round trip) and `Page probe` (page lifecycle) stay in the module and
  the suite (3 checks), so a regression is caught without a full adoption.
- **File the gap:** D-35 + FR-17 (page-scoped node resolution). The adoption is one accessor away.
- **Keep the static model green** until the accessor lands; the runtime template + probes remain declared and exercised.

## 4. What is NOT a defect

The runtime tab door, the per-row label/target, the row id namespace, the page mint, the focus semantics, and the author
ordering are all sound as measured. The multi-page **accumulation** is correct (the rows and their pages are per-document
data). The replica's failures are: one upstream accessor gap (D-35) and the process defects above (all ours).

## 5. Resolution (2026-12-09, foundation `0ae41fc`)

The adoption is DONE. The accessor (CH-243/`D-504`) answers the guide's descriptor once it is read **after** the apply;
the two remaining rich failures were a host painter defect, not the lookup:

- the pipeline's apply re-installs the AUTHORED (empty) contenteditable (measured: empty at t=120 ms, painted at t=300 ms);
- `paintRich`'s caret guard (`activeElement === node`) skipped the repaint — the element stays focused while its content
  is replaced in place — leaving a blank editor over a non-empty model, and the no-arg DOM read then persisted `''`.

Fixes (host-side): `reconcileRich()` repaints only on drift, on every stage-rendered path and twice past a save; the rich
handler's no-arg read keeps the model's html when the DOM read is blank. Reds recorded: the two rich checks (+ the
search-row check while a probe overwrote the settings pane); greens: main **220/220** twice, event 15/15, panes 4/4,
display 5/5, durable 9/9, Gnosis 19/19.

**Probe lessons confirmed:** `view()` is the PARSED object (`renderedHtml` holds the HTML), and a probe must never render
into a pane a check asserts (the settings-list overwrite cost a check).
