# SPEC — the modular split: retrieval · stage · generic mode editors · event-driven render

**Status:** REVIEWED — `SPEC-modular-split-review.md` (accepted with changes; corrections applied below)
**Date:** 2026-12-14 · **Supersedes:** the single `astrographer-app` module (v3.0.0)
**Invariants that must survive:** the shell owns chrome/zones/tabs/realm; modules own content + declared data; one authority per
address; the agent surface is the module tools; a UI value must live in the producing graph; no consumer patches the foundation or
the engine.

---

## 1. Target module map

| module | kind | owns (data) | renders | depends on |
| --- | --- | --- | --- | --- |
| **`astrographer-corpus`** | full-stack | the durable **corpus** family, links/tags/folders, the journal address, templates **by reference** | documents pane, cross-links pane, history pane, search pane | — |
| **`astrographer-retrieval`** | full-stack | the **query audit** record (its own family/root) | the search **result list** and the *flags* it emits (below) | corpus (public tools) |
| **`astrographer-gnosis`** | full-stack | nothing durable (the engine is the store) | the three engine panes (query/status/documents/wikis) | the declared `gnosis` service |
| **`astrographer-template`** | full-stack (unchanged) | the durable **template** record | the template pane | — |
| **`provident-stage`** | **generic, reusable** | the **render handoff** (see §3) | the stage shell: title/summary/status/actions, the page frame, the mode routing | the editor modules (below) |
| **`provident-editor-markdown`** | **generic, reusable** | nothing (stateless view + local caret state) | a markdown textarea surface | — |
| **`provident-editor-html`** | **generic, reusable** | nothing (stateless view + local caret state) | an HTML contenteditable surface + sanitized read view | — |
| **`astrographer-shell`** (thin) | full-stack | the **workspace/session** families (settings + display state) | the settings pane, the tab/landing wiring, **the mode selection** | the stage + editors |

Host modules stay as they are: `menus`, `tiles` (adopted), `workspace` (disabled).

**Why these seams.** Each row is a *data authority* boundary the current build already draws: corpus records; the query audit;
the engine service; the template record; the render handoff; the two editors (pure views); and the settings/display families. The
existing seams inside `astrographer-app` (tool groups, families, panes) map 1:1 onto them, so the split is a move, not a rewrite.

---

## 2. The generic editor contract (reusable in other apps)

Both editors are **panes-less view modules** driven entirely by declared inputs, so another app can consume them unchanged:

```
capabilities.panes:  []                      // the STAGE hosts them; they declare no chrome
capabilities.tools:  ['editor_*']            // a tiny surface: set value, get value, sanitize, focus
capabilities.settings: []                     // no operator settings of their own
```

| module | input | output | owns |
| --- | --- | --- | --- |
| `provident-editor-markdown` | `{ documentId, text, caret?, scroll? }` via a **public tool** (`editor_set`) or an **event** (§3) | `{ documentId, text, caret, scroll, dirty }` on `input`/`blur` (public tool `editor_read`, event `editor-changed`) | nothing durable; caret/scroll are local, reported to the host |
| `provident-editor-html` | `{ documentId, html, caret? }` | `{ documentId, html, text, caret, dirty }` — sanitized by the editor (tags + `http(s)` href) before it is reported | nothing durable; it is the sanitizer's owner |

Both are mode-agnostic about *where* the value goes: they never write a family. The consumer decides (here: the corpus module).
That is what makes them reusable.

---

## 3. The render handoff (retrieval flags, stage reformats)

**The protocol — EVENT-FIRST (the review's answer: it is the ONLY cross-module route; tools cannot cross).** A module's `ctx.events` is its own bus, so the handoff is defined twice
and the review must settle which is primary:

```
retrieval emits:   'retrieval-result'
                   { query, mode, filters,
                     results: [{documentId, nodeId, score, snippet}],
                     citations, trace, blockedBy, stores,
                     render: 'markdown' | 'html' | 'read' }        // the FLAG: what the result WANTS
stage receives:    the same payload (subscription OR `stage_accept` tool call)
stage decides:     the SETTING (workspace.stageMode: read|markdown|rich) selects the module:
                     read     → its own read view (sanitized html or text)
                     markdown → provident-editor-markdown
                     rich     → provident-editor-html
stage emits:       'stage-rendered'
                   { documentId, mode, editor, lines, caret, source: 'retrieval' | 'open' }
```

Rules:

1. **The retrieval module never formats for display.** It emits the data and a `render` flag (what the payload *is*:
   `markdown` text, `html`, or plain `read`). It does not know the stage's mode.
2. **The stage intercepts the final render.** Its `stage_accept` handler reads the workspace setting (`stageMode`), routes to the
   matching editor module, and reformats the payload for it — markdown→text for `editor-markdown`, html→sanitized for
   `editor-html`, plain→its own read view. The setting, not the payload, decides the surface.
3. **The flag is advisory.** If the payload says `render:'html'` and the setting says `markdown`, the stage converts (html→text,
   lossy, and it says so in `stage-rendered.source`); the payload never dictates the mode.
4. **One writer per page.** Only the stage authors the stage page; the editors author nothing outside their own node. (This keeps
   the page-scoped handle rule intact: one author, one page.)

**Answered by the review (event-first, D-375/D-377):** is a module bus event *addressable by another module* in this host, or is the
event private and the ``stage_accept` **tool** the only route? **No — the reverse:** a listener may name ANY module event (`D-375`), emit stays namespaced, and the far side is delivered unconditionally (`D-377`); the tool route does not exist in either direction (`call-foreign`, `request-undeclared`, no main-half `call`). `stage_accept` survives only as the AGENT-facing public alias. Two consequences: a subscription is a hard dependency on another module's event NAME (assert `unrouted` is zero), and a receiving module must paint itself in its handler.

---

## 4. Migration phases (strangler; each its own red→green unit)

**Progress:** **U1 LANDED** (363/363) · **U2 LANDED** (387/387) · **U3 LANDED** (425/425 twice) — `provident-stage` owns its
pages and the event-first handoff (the setting decides the surface; the flag only names the payload). **U4 LANDED** (459/459 twice) — retrieval owns the engine, the audit FAMILY and the real `retrieval-result` producer. **U5 LANDED** (`verify:gnosis` 45/45 twice; main suite BLOCKED at the 1 MB read ceiling — D-54/D-55, the duplicate pane sets are the constraint).
**U6a DONE `2026-12-14`** (482/482; duplicate gnosis panes retired, rows re-pointed, the read guard added). **U6b DONE `2026-12-14`** (493/493): `astrographer-shell` landed and `astrographer-app` DELETED — 87 ids / 167 leaves, one owner per
id, the reference leaves re-declared on the answering modules; display state = the stage reports, the shell writes; the gnosis boot read is
fixed. **U6c DONE `2026-12-14`** (512/512): **the SETTING is the stage's mode** — the stage REQUESTS
(`module:provident-stage.mode-request`), the shell (the `workspace` family's ONE writer) validates, read-then-writes `stageMode` carrying
`topK`/`defaultDocumentId`, and answers `module:astrographer-shell.mode-applied`; the stage adopts the answer, re-routes the page, and
reports `writable` honestly (a refusal keeps the standing mode and names the reason).
**All units landed — the split is COMPLETE.** Carried: the shell still carries the search/editor UI and three duplicate corpus-content
panes (a U7 port to the stage).

| unit | move | acceptance (each must keep the whole suite green) |
| --- | --- | --- |
| **U1 ✅ LANDED `2026-12-14`** | `provident-editor-markdown` + `provident-editor-html` as standalone modules with the §2 tool surface AND the event surface (they are dead code without it) | both install and answer their tools; `editor-changed` emits and `module:provident-stage.editor-set` is subscribed by a stub stage; sanitizer refuses `<script>`/`javascript:`/`onerror`; caret round-trips; `module.list` shows both with `panes` empty; a fixture consumes them with every astrographer module absent |
| **U2** | `provident-stage` (generic) with the §3 `stage_accept`/`stage-rendered` protocol and the setting-driven routing | the stage renders the same document in all three modes through the editors; the flag/`stageMode` precedence rows |
| **U3** | `astrographer-retrieval` extracted (query tools + audit + the result list) | retrieval tools move; `rag_query` answers unchanged; the audit lands in the retrieval module's own root; `retrieval-result` carries the `render` flag |
| **U4** | `astrographer-corpus` extracted (documents/links/tags/journal/history panes) | corpus tools move; every corpus row of the feature matrix still passes; cross-module calls go through public aliases |
| **U5** | `astrographer-gnosis` extracted (the three engine panes + engine tools) | engine battery unchanged (34/34); the service declaration moves with it |
| **U6** | `astrographer-shell` (settings/session/tabs/landing) and **the deletion of `astrographer-app`** | settings writes still land (the operator lane's bodyless handler); per-document display state still restores; the deployed set is the final map; `app.modules.json` is the record |

**Ordering rationale (corrected by the review):** editors → **corpus** → **stage** → retrieval → gnosis → shell. The stage comes AFTER its first producer (corpus), because its acceptance rows are unmeasurable without a producer, and the setting it routes on arrives only at U6.

## 5. Acceptance rows (falsifiable, per unit)

- **A1** each new module installs, is listed by `module.list` as loaded, and declares exactly the capabilities in §1 (a census row
  per module naming panes/tools/families).
- **A2** the editors are reusable **because they own no data**: uninstalling every astrographer module leaves them loadable and
  their tools answering (a fixture module consumes them).
- **A3** the stage routes by SETTING, not payload: same payload + three settings → three different editors, and the payload's flag
  is visible in the receipt (`stage-rendered.source`).
- **A4** retrieval never formats: with the stage absent, `retrieval-result`/`rag_query` still answers raw data + flag (no html, no
  markdown conversion).
- **A5** the agent surface is unchanged: all 37 reference counterparts still resolve, and the UI↔MCP pins still hold, per module.
  (The old §2a/§2b citation pointed at a pre-split appendix that no longer exists; that material is this file's §1 and §2.)
- **A6** the batteries stay green at every unit: main 335+, event 15, panes 4, display 5, durable 9, live UI 35, gnosis 34, with
  the capability table extended by the new modules. *(U-time thresholds. Measured `2026-12-15` on the published
  `provident-electron@0.1.10`: main **701**, event **15**, panes **4**, display **7**, live rich **148**, gnosis **50**, and
  `verify:template` **7/9** — the two third-boot rows are red, **D-70**.)*

## 6. Risks and their mitigations

| risk | mitigation |
| --- | --- |
| the split fragments the corpus and breaks display state | corpus keeps the session/display families until U6; the shell takes them last with the display battery as the gate (no undo state is in scope: the undo/redo stacks were the shell's own pane and are retired in U7a) |
| cross-module event addressing does not exist (UR-08) | tool-first (`stage_accept` public alias); the review settles it before U2 |
| the page-scoped handle rule breaks with two authors | one writer per page: only the stage authors the page; editors author a single node under it |
| nine modules × batteries = slow suites | the capability table and per-module batteries keep runs focused; the gate chain is unchanged |
| settings/operator lane regressions | the operator lane's bodyless-handler rule is carried by the shell module and pinned by the existing live checks |

---

## 7. What this spec deliberately does NOT change

The shell boundary; the realm records; the agent grant model; the packaged foundation; the engine contract; the deployment shape
(`app.modules.json` + composed `runtime/`). The split is a **re-composition of module data and authorship**, not a new framework.

---

## Post-split addition (2026-12-15) — the fourth generic module

`provident-graph-view` joins the map with the same shape as the two editors (owns no data; loads with every astrographer module absent,
fed by `graph_show`) and the stage's page rule applied to it: a module that RENDERS owns a PAGE via `templates` + its own `target`
(`graph-view` → `stage-graph`), `panes: []`, and a page-scoped handle read AFTER the apply. Its data intake is the review's §4 answer in
practice: a SUBSCRIPTION to another module's event name, with a `graph_show` feed for anything the corpus does not own.

**New acceptance row A7:** a graph view renders a feed of N nodes / M edges with deterministic positions, its zoom/pan answers agree with
the authored transform, and `graph_read` is bounded (`truncated`) so a large feed cannot spend the agent read's guard.

**A7 extended `2026-12-15` — the graph view's SECOND cluster is a bus REQUEST/REPLY.** `gnosis-changed` carries one CRUD `{op,value}`
(never the list) and `ctx.call` cannot cross a module, so the view emits `module:provident-graph-view.cluster-request {requestId,
cluster:'gnosis'}` and the engine's owner answers `module:astrographer-gnosis.cluster-reply {requestId, cluster:{nodes,edges}, reason?,
truncated?}` built from ITS OWN tools, capped 60/120 and honest about the cut. The view correlates by id, adopts a LATE reply, and times
out for itself in ~3000 ms (`engineState:'unavailable'`, `reason:'no-reply'`) because the wire carries no delivery/absence signal (D-57).
Acceptance: one request per paint turn and a reply re-asks nothing; the adopted cluster is authored (wiki/document classes,
`data-label="contains"`, every element a `list_targets` row); the MERGED graph obeys 120/240 with `counts`; `graph_read.clusters` names
the corpus size, the engine counts and the state; an unknown requestId is ignored. Main 574/574, gnosis 50/50.

**A7 extended `2026-12-15` — the graph view's INPUT MAP is part of the contract.** The page's viewport is focusable (`tabindex="0"`) and
all key handling is bound to it, never to `window`; `wheel` pans (unmodified → y, shift → x), arrows pan `PAN_STEP` 40 px (×4 shift),
`+`/`=`/`-`/`_` zoom ×1.1 at 4 dp (the buttons keep ×1.25), `ctrl/meta+wheel` zooms anchored at the cursor, a background drag pans
anchored to the pointer and a press on a NODE never pans, and `graph-zoom-bar`/`graph-zoom-thumb` sets the zoom by position over
[0.25, 3] anchored to the viewport centre. One `nextState` produces every route (a gesture and a tool cannot disagree), `graph_read`
still answers `{zoom,x,y,…}`, and a malformed `graph_zoom` member is refused `zoom-invalid` without changing the state. Acceptance: the
node rows for the arithmetic/bar/transform **and** the live rows for real CDP wheel/key/drag input with `graph_read` agreeing after each
gesture; the assembled page is re-asserted before each gesture because of **D-60**. Main 584/584, rich 63, on the published
`provident-electron@0.1.9` (whose `dist` is byte-identical to the source tree at `d78e5ae`).

**W1 addition `2026-12-15` — the markdown editor's surface is the DOCUMENT.** The markdown module's contract is unchanged and extended
in place: its surface is the **rendered document** (`renderMarkdown(text)` painted into the stage-authored contenteditable) and the
operator's DOM is **serialized back to markdown** on every edit through the module's own allow-list, so `text` stays the source of truth
and its answers ADD `html` (additive). The optional `source` arm is chosen by the **STAGE's** page-local `surfaceMode`
(`wysiwyg`|`source`) — view state, never the `workspace` family (the shell is its only writer) — set by the authored
`stage-surface-toggle` or by `stage_surface {mode}`. The renderer/serializer are module-local and bounded (h1–h6, paragraphs,
bold/italic/inline code, fenced blocks, one list nesting level, blockquote, http(s) links, hr; everything else is literal text;
script/style/iframe/object dropped with content; no attribute but an `http(s)` href survives). `ctrl+b`/`ctrl+i` are the WYSIWYG
minimum, bound to the painted node, never to `window`. Acceptance: the node rows for the renderer/serializer/round-trip/toggle/refusals
plus the live rows for a real keystroke, `ctrl+b`, both arms and the caret surviving a repaint. Main 645/645, rich 85.

**G2 `2026-12-15` — the graph page's authored surface and its controls.** The page is `graph-title` → `graph-status` →
`graph-viewport` → (`graph-canvas`, `graph-hud` → (`graph-zoom-bar` → `graph-zoom-thumb`, `graph-reset`)). The `graph-controls` row and
the six zoom/pan buttons are RETIRED (their gestures are the wheel, shift+wheel, the arrows, `+`/`-`, ctrl/meta+wheel, the background
drag and the slider); RESET lives inside the HUD and ALSO as a background double-click (never on a node or on the HUD); the HUD is a
SIBLING of the canvas, positioned **top-right** by the module sheet (`right:8px; top:8px`) so it is visible at `scrollTop 0`, and owns
the pointer inside it (press, wheel, double-click). `graph_read` and `graph-status` are unchanged; the `list_targets` surface is
`graph-hud`, `graph-zoom-bar`, `graph-zoom-thumb`, `graph-reset`. Acceptance: the node rows for ancestry/sheet/no-orphan-ids and the live
rows for on-screen hit-testing at scrollTop 0, HUD pointer ownership, the background reset, and `graph_read` agreeing after each. Main
651/651, rich 99.

**0.1.10 adoption `2026-12-15` — the shell's LAYOUT is a measured contract on the deployment.** The deployment is the published
`provident-electron@0.1.10` (dist byte-identical to the source tree at `7863a53`), whose CH-296/D-560 makes the four zone-collapse lanes
**14×14 absolute overlays claiming zero axis length** and whose CH-294/D-557 re-drives the tile plan on a **window** resize. Acceptance is
LIVE, because no node/dom-shim row can see it (RCA-12): the row's axis budget is fully claimed (`gap ≤ 1`), each lane is an absolute
14×14 box whose centre hit-tests to the lane, a **collapsed** lane stays an overlay (never the sheet's in-flow band), the pane's BODY
(not the zone) carries its own scroll, a pane shrunk by a record write keeps its figure, and a viewport change re-drives the plan so the
stage takes the width the window gained. A collapsed zone hides its panes' bodies by the foundation sheet — the rail keeps only its
rotated heads (D-64). Main 651/651, rich 109.

**§2 amendment `2026-12-15` (W1 → W2 — both editors at parity).** The editor contract's SHAPE is unchanged (`tools:
['editor_set','editor_read']`, one public leaf each, `panes: []`, nothing durable) and the answer members are unchanged
(`{documentId, text|html, caret, scroll, dirty, sanitized}`). What the stage now authors, for BOTH editors, is THREE roles per editor,
all authored nodes / `list_targets` rows: (1) the RENDERED document — a `contenteditable` the module paints (`editor-md-surface` for
markdown text, `editor-html-surface` for sanitized html), edited in place while the model stays the document's format; (2) the SOURCE
arm — a textarea of the raw format (`editor-md-source` = markdown, `editor-html-source` = raw html, applied THROUGH the module's own
serializer/sanitizer); which of the two is DISPLAYED is the STAGE's page-local `surfaceMode` (`wysiwyg`|`source`), flipped by the
authored `stage-surface-toggle` or by `stage_surface {mode}`; (3) the READ arm — `editor-html-read` is the html module's sanitized
RENDERED paint for an HTML document opened in `read` (routed on `module:provident-stage.editor-read`), so `read` is non-editable and
shows the document, not its escaped text. A set from the stage NAMES the `editor` it is for and an editor ignores a mismatch (one editor
per payload). The html editor remains the sanitizer's ONE owner; the stage never sanitizes html and never writes into the editors'
nodes. Acceptance: the node rows for the arms/toggle/sanitizer/adoption plus the live rows for the rendered read arm's geometry, a real
keystroke, the source arm's value, the script strip, the flip-back render and the caret surviving a repaint. Main 681/681, rich 134.

**D-95 amendment `2026-12-18` — the rich route CONVERTS, and a blank never overwrites a model on ANY door.** The `editor-set` contract
gains two clauses and loses no member. (1) **The value delivered is the conversion the receipt names.** A MARKDOWN document holds
NO html of its own — the shell's save of a markdown edit carries the body only and the corpus module's `edit_set_content` clears the
record's html (the body is the truth; a stale html would make a later read show markup the operator no longer has) — so the rich arm's
value is the UP-CONVERSION `textToHtml(doc.text)`, exactly the `conversion:'text-to-html'` the receipt already reported, and `lines`
counts the DELIVERED document. `routeFor` in `provident-stage` is the one place that decides it, so a mode switch, an arm toggle and
a first paint all hand the html editor a document. (2) **The HTML editor's model refuses a blank over content, by name.** The
rendered arm's DOM door already refused an empty DOM read against a non-empty model (the page's own apply re-installs the authored
empty node, so an empty read is the paint); that rule now stands in the module's `applyTo`, which is where EVERY path meets — the
stage's `editor-set`, the raw-html source arm, the agent's `editor_set` and the main-half mirror — and the refusal is
`{status:'refused', reason:'blank-over-content'}`, comparing the TEXT (an empty string and `'<p></p>'` are the same empty document)
against the model's text. The client half PAINTS THE STANDING MODEL into the freshly authored node when it refuses, so a refusal can
never trade a lost record for an empty surface, and names the event on the console (`blank-over-content`, document + model size). The
shell is deliberately NOT patched: its save is the record's one writer and a `body:''` refusal there would also refuse a legitimate
clear through the markdown SOURCE arm. Acceptance: the node rows for the route (after a markdown save echo), the tool door and the
event door; the live rows for the operator's exact five steps (the corpus body must not move, the html surface must paint, the markdown
model must survive, a re-open must show the typed character); and the companion geometry row (below). Main **870** (869 PASS / 1 FAIL, D-92
item 3), rich **217** (red first: **205 PASS / 11 FAIL** on the pre-fix artifact — the sequence reproduced verbatim, body 243 → 0; the
adoption row was then added, which is the 217th).

**D-95 companion `2026-12-18` — a page's forest can land at the MOUNT ROOT while the answer says `accepted` (D-60's class through
the surface contract), so the stage MEASURES its page.** Measured on `0.3.0`: after a TOOL-driven `stage_surface` round trip,
`author()` answers `{status:'accepted', revision}`, the descriptor arrives with that revision and the right `nodeId`, every
page-scoped handle resolves — and `#stage-doc` holds 0 children while the eleven authored roots stand as direct children of `#app`
(overlay row `offsetParent` `app`, both chips 74 px BELOW the stage's bottom: 720 vs 646). Nothing refuses. The stage therefore
checks, after every settle, that the page element holds the overlay row it authored (`pageStanding()`), and re-shows the page
(`tabs.focus` + re-author) when it does not — bounded at three attempts, each named (`page-reassert attempt n`), with
`refused: page-not-mine (<pageId>)` in the status line if three fail. The foundation ask is `foundation-requests/FR-25-page-apply-target-at-mount-root.md`;
the re-assert is deleted the day the host resolves the target at apply time (or refuses by name, or states the condition on the
descriptor). Proving row: `verify:rich` `D-95 live` — six tool-driven flips, the row inside the page and both chips within 2 px of
the stage's bottom at every one.

**S1 note `2026-12-15` — where a setting's CONTROL lives.** *"The setting decides the surface"* is a rule about the WRITE ROUTE (the
`workspace` family's one writer, the stage's `mode-request`, `mode-applied`) and, since S1, also about PLACEMENT: a per-app preference's
control belongs in the **settings pane**, and the stage MODULE's document page authors none — it keeps only the mode LINE (naming the
setting and any refusal) and its status. *(Measured `2026-12-15`: a TREE CLICK still composes the SHELL's carried `doc-<id>` page, whose
`button#stage-mode` cycles a shell-local mode and writes no record — **D-71**; the §4 U7 port is what closes it.)* The pane's options are a second DOOR to the same writer, never a second writer: they call the owner's
`applyStageMode` directly (no bus hop is owed from inside the owning module), and the agent's door (`stage_mode`) keeps the request route.
Three options express a three-value domain explicitly; a cycle control expresses it by position and cannot state which value stands.
Page-local view state (`surfaceMode`, the surface toggle, `stage_surface`) stays on the page — it is not a setting. Acceptance: the node
rows for the authored group/one-writer/route/refusals plus the live rows for a real press per option, the durable record, the value row
following, and the no-reload re-route of the stage's surface. Main 701/701, rich 148.

**U7a note `2026-12-15` — the operator's route is the module's page.** An open is the shell's quiet
`module:astrographer-shell.document-open {documentId,title,summary,body,html,mode,caret,scroll,source}`; `provident-stage` adopts it on
its own `stage_show {page:'document'}` path and paints `stage-doc` (the rendered WYSIWYG surface, the source arm, the mode routing).
The shell authors NO document page — the retired ids/actions must stay absent (authored, composed, `list_targets`, action) — and it
remains the only writer of `workspace`/`session`: the display state arrives from the editors' `editor-changed` reports and is handed back
inside the open, restored through a bounded window so a re-composition cannot lose the caret. Acceptance: the node rows for the route and
the absences, `verify:template` 9/9 on the new owner's ids, `verify:display` 7/7 with the same claims, and the live rows for a real pane
click, a real keystroke reaching the model AND the corpus, the restored caret, and a mode press that re-routes the surface while the
document survives (D-72). Main 708/708, rich 150.

**DECIDED `2026-12-15` — undo/redo is NOT a stage capability.** `provident-stage` has never carried an undo API, a stack or an undo
control; the per-document undo/redo stacks lived in the SHELL's `pane-editor` ("Document") and were retired with that pane in U7a. The
stage's contract is the document VIEW and its editing surfaces; undo at the text level belongs to the browser on the rendered
contenteditable (the host menu's `role: "undo"`), and `rag_diff` remains the agent's diff route. Do not add an undo surface to the stage;
if a document-level history is ever wanted it is a separate, spec'd unit with its own owner.

## STATE OF THE U7 PORT `2026-12-15` (handover)

**Done.** **U7a** — the operator's document page is the STAGE module's: the shell authors no document page (its `stage-document` page,
forest, 7 actions, DOM reads and the `pane-editor` pane are retired) and an open is the quiet
`module:astrographer-shell.document-open {documentId,title,summary,body,html,mode,caret,scroll,source}` → `provident-stage` paints
`stage-doc` (rendered WYSIWYG surface, source arm, mode routing). The display state reaches the shell from the editors' `editor-changed`
reports and is restored through a bounded window. **D-70/D-71/D-72 CLOSED.**
**Done after U7a.** **U7b** — the shell's three duplicate corpus-content panes (Documents/Links/History) are RETIRED as one port; the
shell's unique features were moved into `astrographer-corpus` first (Recent, durable fold, row-open, status line), the tree's row click
is routed `corpus → document-pick → shell opens`, and the tree's view state lives in the owner's own `corpus-view` family. The shell now
declares two panes; boot payload fell 23.7 %.
**Blind re-run + documentation review DONE `2026-12-15`** (RCA-4/RCA-6 for the pair, run from the DOCS only by an agent who wrote neither
unit): all seven claims measured on the assembled published `0.1.10` — one opener/one page (`stage-doc` + `stage-shell-title`, the retired
shell page absent from the DOM and `list_targets`), the shell's **2** panes + the corpus's **3**, the fold with its `corpus-view` record and
the restore, the Recent section + a cross-link open, three mode presses re-routing the surface with the document standing (the record at the
durable tier), the typed caret in `session.display` restored on reopen, boot payload **137,653 B**, and a 120-node graph feed at
**206,597 B**. Batteries, sequentially: main **729**, event **15**, panes **4**, display **7**, rich **156**, gnosis **50**, template **12**.
Two figures corrected in `DEFECTS.md`: the pane set is 10 across the four modules **instead of 13** (plus the host's `pane-menus`), and the
settings pane is **still 6th of 7** in the right rail — the earlier "stale" note was wrong.
**Then owed.** Nothing on the U7 port. **Next:** the parked upstream asks — **D-66/D-67 CLOSED `2026-12-17`** (`A1`:
`provident-electron@0.1.11`, published, `types.d.ts:514` `order` + the declared `height` at the mint; the shell declares `order` 0/1 and
`height: 160`), D-68/D-69/FR-21's neighbours still owed on the deployed package — and D-62/D-63/D-58's obligations for any new surface.

**Read this before touching the deployment** ⟨UPDATED `2026-12-18` (blind doc review): the deployment is now the PUBLISHED
`provident-electron@0.3.0` (P31; `^0.3.0`, `dist.fileCount` 24, `runtime/main` + `runtime/renderer` byte-identical to it) — the
`0.1.11` figures below are the U7-era snapshot and are kept as the record of that pass. `provident-stage` is **1.4.0** (D-95,
`2026-12-18`), `provident-editor-html` **1.2.0** (D-95) and `astrographer-shell` **1.4.0** (D-95) today.⟩
It was composed from the PUBLISHED `provident-electron@0.1.11`
(`[deploy] artifact source: the published package`; `dist` byte-identical to the foundation tree at `7d68d83`, `CH-299`);
`../Provident-Electron` and `../Gnosis` are read-only. Gate = `build-modules` +
`deploy --no-build` → `preflight` → `typecheck` → `verify` → `verify:event` → `verify:panes` → `verify:display` → `verify:rich` →
`verify:gnosis` → `verify:template`, sequentially, one instance at a time, every instance shut down. **Baseline after U7a:** main 708,
event 15, panes 4, display 7, rich 150, gnosis 50, template 9/9; boot payload 180,440. **Baseline after U7b (re-measured `2026-12-15`,
sequentially):** main 729, event 15, panes 4, display 7, rich 156, gnosis 50, template 12; boot payload **137,653** (`renderedHtml` 46,105
· `ssrHtml` 83,003), clear of both the 900 KB working bound and the 1 MB guard.
Writes are POLLED to `committed` (D-61: the realm data port comes up seconds after readiness), and the page assembly is re-asserted
before gestures (D-60/D-63).

**Open upstream asks (do not patch the package)** ⟨RE-RECONCILED `2026-12-18` (blind doc review) against `DEFECTS.md` and the
published `0.3.0`⟩: ~~D-66~~ **CLOSED `2026-12-17`** (a declared pane height is applied at the mint — `0.1.11`); ~~D-67~~ **CLOSED
`2026-12-17`** (a declaration states its place via `order` — `0.1.11`); ~~D-68~~ **ANSWERED BY SHAPE 3 `2026-12-17`** (`0.2.1`
documents the dispatch-retry obligation, which `verify.mjs`'s `dispatchRow` implements); ~~D-69~~ **FIXED `2026-12-17`**
(`0.2.1`; `render.mount` accepts an authored descendant, and the settings status row mounts into `#settings-pane-status-group`);
~~D-63~~ **CLOSED `2026-12-18`** (`0.3.0`; a composition descriptor is emitted, and P30's proving rows replaced the 150 ms
re-settle); ~~D-65~~ **FIXED `2026-12-18`** (`0.3.0` ships `docs/guides` — the guides are in the artifact and
`verify:paths` asserts it); ~~D-86~~ **FIXED `2026-12-18`** (`0.3.0` serves the guest tier under `allowGuest`). **Still open:**
**D-62** (a textarea's `.value` is in no agent read), **D-58** (an emit cannot address one subscriber), **D-91** (a pane action that
returns its `ctx.call` promise deadlocks the dispatch — the guide still does not say "answer synchronously"), **D-80**
(the module-side log style of a value-shaped refusal; the package halves are answered), **D-79/D-78's engine halves** and the
engine-side items in `engine-requests/`. `foundation-requests/FR-21-pane-order-and-size.md` carries the layout pair's record, now
ANSWERED in the published package.

**Decided, do not re-litigate:** undo/redo is NOT a stage capability and is not to be added (see the DECIDED line above); `surfaceMode`
stays page-local view state; the settings pane owns the mode control; the three duplicate panes go in one port.

**U7b note `2026-12-15` — the corpus panes have ONE owner, and the open route moves with the tree.** The shell's `doc-nav`/`crosslinks`/
`history` panes are retired (pane, forest, paint, action, journal mirror): one pane body has one owner, and the three surfaces stand in
`astrographer-corpus` under its own ids, in the same zones, painted from the OWNER's model — one paint of each concept instead of two.
Whatever the shell's versions uniquely provided was PORTED into the owner before the removal (the Recent section, the durable folder fold,
the row-open route, the history status line); a port that drops a feature is a review finding. The open route: a row press is the corpus
module's own quiet `module:astrographer-corpus.document-pick {documentId}` and the shell — the one writer of `session.current` and the one
caller of `document-open` — opens it on its existing path; modules still do not call each other. **State ownership is unchanged where it
matters:** `session` stays the shell's family and its only writer, with `display` and `current` behaving exactly as after U7a; the tree's
VIEW state (`collapsed`, `recent`) lives in the tree owner's module-only `corpus-view` family — no duplicated state, one writer per family.
Undo/redo remains out of scope and unported. Acceptance: the node rows for the declaration/absences/`unresolved target`/pick route/fold
record/history ownership/no-orphan ids plus the live rows for a real tree press (open), a real folder press (fold + record + restore) and a
real cross-link press (open), on a budget that went DOWN. Main 729/729, event 15, panes 4, display 7, rich 156, gnosis 50, template 12.

**S2 note `2026-12-16` — the document page's chrome is PLACEMENT, not markup state.** `stage-shell-mode` and `stage-shell-status` keep their ids
and their exact content and move into one authored zero-height **sticky** row (`stage-shell-overlays`, `position:sticky; bottom:0; height:0`)
authored at the page's **flow end** — a bottom-pinned sticky box pins only while its own flow position is below the fold, so beside the summary
it would sit at the top corners and scroll away. The chips are absolutely positioned bottom-left / bottom-right at 0.7rem on a translucent pill,
`pointer-events:none` on the row and both chips (a press inside a chip reaches the body beneath it, proven). The summary is a lede class
(italic, muted, `max-width:62ch`), and `hr#stage-shell-divider` separates the header block from whichever surface stands, in every mode.
`stage_read`'s shape and `surfaces` are deliberately unchanged. Acceptance: the node rows for the two new authored elements, the page order
(title < summary < divider < read), the row's placement after every body surface, the sheet rules, plus the live rows for the header block's
height (title+summary+divider only), the chips' corners/size/pointer-events, their visibility at `scrollTop 0`/mid/end, the click-through, and
the summary's italic + capped measure. Main 804/804, rich 168 (156 + 12 live).

**DONE `2026-12-16` — S2b (stage chrome, operator-requested): the chips moved into the MARGIN and the page fills the stage.** Measured: a short document's page is **456 px in a 456 px scrollport** with `scrollHeight == clientHeight` (no scrollbar; `border-box` is the
answer to the old calc() overflow), the body carries a **36 px** bottom inset (the measured 17 px chip + a 19 px gap) so a long document scrolled
to the very end has its last text line's bottom at **575** against chip tops at **612**, and the chips are inset past the content box
(`mode.left 135 < text.left 151`; `status.right 860 > text.right 757`, both inside the page). (1) **Fill:** `section#stage-doc` becomes `box-sizing: border-box; min-height: 100%` so a short document's page reaches the
stage's bottom edge (the earlier refusal of a `calc()` min-height is answered by `border-box`, which is what made the overflow appear); the
body region gains `padding-bottom` ≥ the chip height + gap, so the **last text line can never sit under a chip** — proven by a live row that
scrolls a long document to the very end and asserts the last body line's `bottom` < the chips' `top`. (2) **Margin:** the chips move out of the
text column into the page's padding/margin box (`left`/`right` set past the content edge), so they align with the stage's edge rather than
with the first character of a line — proven by a live row asserting each chip's `left` < the body text's `left` (and `right` > its `right`).
Unchanged by contract: the ids and their exact content, `pointer-events:none`, the 0.7rem type, the zero-height sticky row, the divider, the
lede summary, `stage_read`'s shape, and the hidden-page rule.

**DONE `2026-12-16` — S2c (stage chrome): the chips stand on the STAGE's bottom edge.** Measured before (`chip.bottom − scrollport.bottom`,
stage bottom **646**): short page at rest **−36**, long at `scrollTop 0` **0**, at the END **−16.8**, mid **0** — S2's recorded limit (a
`bottom:0` sticky box pins only while its flow place is below the fold) plus the card's 1 rem bottom padding as the sticky clamp (the row's
containing block is the page's content box). The fix is three sheet rules and no node: the page carries **no bottom padding** (the clamp floor
is gone), the page is a **flex column** (`.stage-doc-page[style*="display: block"]{display:flex!important;flex-direction:column}` — the host
writes the page's `display` inline on every activation, so a plain rule computes `block`; the attribute condition keeps the hide path intact),
and the row takes the free space (**`margin-top:auto`**) so its flow place is the page's content bottom in every state. Measured after:
**−1 / 0 / −1.4 / 0**. Unchanged by contract: the ids and exact content, `pointer-events:none`, 0.7rem, the **zero-height** row (page height
identical with it hidden: 456/456 and 1759/1759), the last line's clearance (590.9 < 627.4), the chips outside the text column (135 < 151;
860 > 815.8), no scrollbar on a short page, the divider, the lede summary, `stage_read`'s shape, the hidden-page rule. Acceptance: the node rows
for the three sheet rules + the toggle's `align-self` (envelope) and the live rows for the four states (assembled renderer) plus the re-asserted
S2/S2b invariants. Main 824/824, rich 193/193.

**E1a `2026-12-16` — the fact reads.** `astrographer-gnosis` answers **nineteen** engine tools and publishes **38** leaves: C2-lite's
`gnosis_nodes`/`gnosis_edges` plus `gnosis_fact_list`/`gnosis_fact_get` (`rag.gnosis_facts`, `rag.gnosis_fact`). Still no template, storage,
address, setting, family, dialogue or `requires`; `requests` (10), panes (4) and `services` unchanged. `engine-too-old` names a **missing
route** (a 404/405 whose body is not an `{code,message}` object) so a copy that predates the ER-01 merge degrades honestly instead of
reporting `wiki-unknown`. **The `facts` basis of `rag_impact` is not enabled here** — C3's `chunks`/`links` stand and `basis:['facts']` still
refuses `basis-unavailable`; E1b is the unit that wires it.

**E1c `2026-12-17` — the fact write (CREATE ONLY *at `13f9fda`; SUPERSEDED by ER2, below*).** `astrographer-gnosis` **1.5.0** answers **twenty** engine tools and publishes **39**
leaves: E1a's four additions (above) plus `gnosis_fact_create` (`rag.gnosis_fact_create`) → `POST /graph/facts` (ER-01W W1, `origin/main`
`13f9fda`). The answer is the E1 FactView in the module's camelCase under `status:'created'`; the refusal names are `fact-conflict`,
`filter-invalid`/`value-invalid` (the register's ONE `ValidationError`, split by its MESSAGE — a citation-shaped text is a filter
problem), `wiki-unknown`, `document-unknown`, `engine-unavailable` and `engine-too-old`. **The engine's fact UPDATE and DELETE were lib-only
(no route) at `13f9fda`, so this unit spells neither** — the surface is create + the two reads. **SUPERSEDED `2026-12-17` by ER2:**
ER-02 landed on `origin/main` `ed6362b` and `astrographer-gnosis` **1.7.0** answers **twenty-two** tools / **41** leaves ⟨CORRECTED `2026-12-20`: `astrographer-gnosis` is **1.8.0 / 23 tools / 42 leaves** since `batch-preview-1`⟩ —
`gnosis_fact_update`/`gnosis_fact_delete` (`POST /graph/facts/:fact_key/{update,delete}`; the delete's `delete_fact` row is the closed
`kind` set's 20 → 21 growth) and `gnosis_fact_create`'s settable home node (`nodeId`, which must resolve inside `documentId`). The
bridge gains two EXACT paths (a `/graph/facts` prefix would over-admit `/graph/facts/merge`), `requests`/panes/services stay unchanged,
and the corpus's cache-drop op set widens to the three fact ops on the SAME quiet `gnosis-changed` event. Still no template, storage, address, setting, family,
dialogue or `requires`; `requests` (10), panes (4) and `services` (the ONE `gnosis` GET/POST declaration) unchanged, and **no event** is
emitted: no pane reads a fact. The consumer transport host — not the module — gains the one path (`/graph/facts`), exactly as it already
forwarded `/engine/status`, `/rag/*`, `/documents` and `/wikis`. The `facts` basis of `rag_impact` remains parked with E1b, and the E3
Cites edge with it.

