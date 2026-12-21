// modules/astrographer-shell/index.ts — THE SHELL (SPEC-modular-split §1, unit U6b — the last unit: the strangler's
// `astrographer-app` is DELETED and this module is what remains of it).
//
// WHAT THE SHELL OWNS. The app's shell seams, and only them:
//   · the `workspace` + `private` + `session` FAMILIES with their shape constraints (the settings record, the module-only
//     family the agent may not write, and the session record: current/display — its collapsed/recent members retired to
//     `astrographer-corpus`'s own `corpus-view` family in U7b), and the workspace store
//     LISTENER (D-470/§4.1: the store's own delivery repaints the surface when the agent writes);
//   · `WORKSPACE_STORE_HANDLE` (the module's own `module:<name>:store:workspace` handle);
//   · the SETTINGS pane + its actions + the OPERATOR SECTION fill (`settings-astrographer-shell-search`, the pinned
//     `settings-<module>-<id>` spelling, a BODYLESS named handler per D-505) — INCLUDING the STAGE'S EDITING-MODE CONTROL
//     (S1): `settings-stage-mode-{label,value,markdown,html,read}`, three authored options behind ONE apply (the family's
//     one writer), because `workspace.stageMode` is a per-app preference and decides which surface stands;
//   · `ensureWorkspace`/`ensureSession`/`persistSession`/`sessionValue` — the record's read/repair/write;
//   · the TAB/LANDING wiring it still needs: the landing page (`tabs-landing-page`), the declared templates
//     (`doc-current`, the constrained runtime `document` key, `search-current`), the tab door and the pages they show;
//   · the surfaces no extracted module owns: the search pane and the search page (the editor pane and the document page
//     retired to `provident-stage` in U7a; the documents tree, the cross-links pane and the history pane retired to
//     `astrographer-corpus` in U7b — the shell declares TWO panes, `search` and `settings`).
//
// WHAT IT NO LONGER OWNS (and therefore no longer declares): the corpus tools and `ctx.storage('corpus')` (the corpus
// module), the query engine and the query audit (retrieval), the engine tools/leaves/service (gnosis), the template tools
// (the template module), the `gnosis` service (two declarers stand: retrieval + gnosis), the journal address + the three
// file dialogues (the corpus module), the three corpus-content panes and their forests/paints/actions (U7b — the corpus
// module paints them from the OWNER's model), and the 72 duplicated tool ids the extracted modules already answer. **The
// shell declares NO tools at all**: every id the app answered is answered by its owning module after the deletion, and the
// shell's own client half reaches that data through the BUS (a module cannot `ctx.call` a foreign tool — the review's §4),
// never through a duplicated id.
//
// THE CROSS-MODULE ROUTES (the review's §4: an event is the ONLY route):
//   · IN  `module:astrographer-corpus.corpus-changed` — the shell's model (documents) is the corpus module's event, not a
//     call: the open document's record and the search's fallback set repaint from it. **NO JOURNAL MIRROR (U7b)**: the
//     history pane is the corpus module's, so the shell keeps no copy of the journal (`data.journal` is not read).
//   · IN  `module:astrographer-corpus.document-pick {documentId}` — THE OPEN ROUTE (U7b): the tree/cross-links/recent rows
//     belong to the corpus module, which cannot call this module, so a row press is that module's own quiet event and the
//     shell answers it on its EXISTING open path (`openDocument` → `document-open`). ONE new name, payload on both sides.
//   · OUT `save` {requestId, documentId, body, html} → the corpus module's client writes through ITS OWN tool and reports
//     `save-result`; the shell paints the status line from that answer (a request with a reply, not a one-way hope).
//   · OUT `search` {requestId, args} → the retrieval module's client runs ITS OWN `rag_query` and reports
//     `module:astrographer-retrieval.search-answer`; the shell paints the result list, the grounding set and the trace.
//   · OUT `module:astrographer-shell.document-open {documentId, title, summary, body, html, mode, caret, scroll, source}` —
//     THE DOCUMENT ROUTE (U7a): the shell authors NO document page. An open (a documents-pane click, or the boot open of the
//     persisted default/session document) is this QUIET EVENT, and `provident-stage` adopts it on the same path its own
//     `stage_show {page:'document'}` uses — it becomes the stage's `current` and the module paints `stage-doc`. The shell
//     stays the one writer of the records the event carries (the corpus mirror is the corpus module's data, `mode` is the
//     `workspace` setting, `caret`/`scroll` are `session.display`).
//   · IN  `module:provident-stage.stage-handoff` / both editors' `editor-changed` — THE DISPLAY-STATE DECISION (the
//     review's U6 flag): the session record holds the SURFACE's display state, so the shell does NOT read another module's
//     DOM. The STAGE REPORTS (caret/scroll on its handoff), the EDITORS report (caret/scroll/mode on `editor-changed`), and
//     the shell is the ONE writer of `session.display`; the value goes back to the page owner on `document-open`. The same
//     report is the shell's CONTENT source: an edit the operator makes in the module's surface is written to the corpus
//     through the shell's save request (deduped against what the shell last saw, so an open writes nothing).
//   · IN  `module:provident-stage.mode-request` → OUT `mode-applied` — THE MODE ROUTE (U6c): the stage's page-mode IS the
//     `workspace` setting, and this module is that family's ONE writer. The stage asks
//     `{documentId, mode, requester}`, the shell validates the mode, reads the record, carries the members it does not own
//     (topK, defaultDocumentId) and writes `stageMode`, then answers `{mode, ok, reason?}` with the store's own verdict. A
//     refusal is a value the stage reports; the family never has a second writer. **S1 adds a second DOOR, not a second
//     writer**: the settings pane's three options (Markdown / HTML / Read) call the SAME apply directly (this module is the
//     family's owner, so no bus hop is owed) and the stage adopts the same `mode-applied`.
//
// THE DOCUMENT PAGE BELONGS TO `provident-stage` (U7a, D-71 closed): the shell's `stage-document` page and its whole
// editor forest (`stage-title`/`stage-summary`/`stage-mode-text`/`stage-mode`/`stage-edit`/`stage-rich`/`stage-view`/
// `stage-diff`/`stage-diff-toggle`/`stage-undo`/`stage-redo`/`stage-overwrite`/`stage-status`/`stage-conflict`), their
// actions and their DOM reads RETIRED — a page authored here would be a second writer holding stale content beside the
// owner's (D-71's three-states-disagree). One writer per page: the stage keeps `stage-doc`, the shell keeps `workspace`
// (the landing and the search page stay the shell's). `surfaceMode`/`stage_surface` remain page-local to the stage.
import type { AppModuleManifest } from '../module-types.js'
import { DOCS, paneBodyId, paneHeadId, paneNodeId } from '../shared/corpus.js'
import { button, input, pane } from '../shared/pane.js'

const DOC_JSON = JSON.stringify(DOCS)
const NOOP = `function (ctx) {
  void ctx;
}`

// **THE SHELL'S THREE CORPUS-CONTENT PANES ARE RETIRED (U7b)** — `navPane` ("Documents"), `crossPane` ("Links") and
// `historyPane` ("History") authored here stood in the SAME zones as `astrographer-corpus`'s
// `pane-corpus-doc-nav`/`-crosslinks`/`-history` (left/left/bottom) and painted the same rows from this module's MIRROR of
// the corpus, so every corpus delta was painted twice, `list_targets` named each concept twice (`history-log` beside
// `corpus-history-title`, `nav-slot-*` beside `corpus-nav-slot-*`), and this module — which does not own the corpus — kept a
// second copy of the journal purely to paint a pane its owner already paints. The shell ends with TWO panes (search and
// settings); the three surfaces, their forests, their paints (`renderNav`/`renderCross`/`renderHistory`), their actions
// (`nav-row`/`cross-row`/`recent-row`/`refresh-ui`) and the journal mirror are GONE. What the shell's versions uniquely
// provided moved into `astrographer-corpus` BEFORE the removal: the Recent section, the persisted folder collapse (its own
// `corpus-view` family) and the row-open route (`module:astrographer-corpus.document-pick {documentId}` → this module's
// existing `openDocument` → `document-open` → the stage). The row/pane CSS classes stay in this sheet because the shell
// still authors rows itself (the search pane's rows and the search page's result rows) and `astrographer-gnosis` reuses them.
const searchPane = pane({
  name: 'search',
  title: 'Search',
  body: [
    { type: 'div', css: { classes: ['hint'] }, content: 'Title, summary and body' },
    {
      type: 'input',
      css: { id: 'search-input' },
      props: { id: 'search-input', placeholder: 'Search documents…' },
      handlers: [{ name: 'search-run', event: 'input', body: NOOP }],
    },
    { type: 'div', css: { classes: ['hint'], style: { marginTop: '0.4rem' } }, content: 'Result limit' },
    {
      type: 'input',
      css: { id: 'search-topk' },
      props: { id: 'search-topk', placeholder: '10' },
      handlers: [{ name: 'search-topk', event: 'input', body: NOOP }],
    },
    { type: 'button', css: { id: 'search-reset', classes: ['btn'] }, content: 'Reset limit', handlers: [{ name: 'search-reset', event: 'click', body: NOOP }] },
    { type: 'button', css: { id: 'search-mode', classes: ['btn'] }, content: 'Toggle mode', handlers: [{ name: 'search-mode', event: 'click', body: NOOP }] },
    { type: 'button', css: { id: 'search-store', classes: ['btn'] }, content: 'Toggle store', handlers: [{ name: 'search-store', event: 'click', body: NOOP }] },
    { type: 'button', css: { id: 'search-expand', classes: ['btn'] }, content: 'Open tab', handlers: [{ name: 'search-expand', event: 'click', body: NOOP }] },
  ],
})

const landing: Record<string, unknown> = {
  type: 'section',
  css: { id: 'tabs-landing-page', classes: ['card', 'tabs-page'], style: { display: 'block', margin: '0.75rem 1rem' } },
  props: { id: 'tabs-landing-page', role: 'page', 'data-stage': 'landing' },
  children: [
    { type: 'h1', content: 'Astrographer' },
    { type: 'p', css: { classes: ['hint'] }, content: 'A document workspace — replicated as modules on the unchanged foundation.' },
    { type: 'p', content: 'Open a document from the tree on the left, or search on the right.' },
  ],
}

// **THE SHELL'S DOCUMENT PAGE IS RETIRED (U7a, D-71)**: `stage-document` and the whole editor forest it carried
// (`stage-title`/`stage-summary`/`stage-mode-text`/`stage-mode`/`stage-edit`/`stage-rich`/`stage-view`/`stage-diff`/
// `stage-diff-toggle`/`stage-undo`/`stage-redo`/`stage-overwrite`/`stage-status`/`stage-conflict`) are GONE — page, actions
// and DOM reads with them. The operator's document page is `provident-stage`'s declared `stage-doc` page, composed by the
// module that owns it; a second page here would be a second writer holding stale content beside the owner's (the exact
// three-states-disagree failure D-71 measured). The shell keeps its panes, the landing page and the search page.

// THE SEARCH TAB'S STAGE PAGE (the reference's search tab): a declared template's target page, painted by its
// own stage builder from the client's search state.
const stageSearch: Record<string, unknown> = {
  type: 'section',
  css: { id: 'stage-search', classes: ['card'], style: { display: 'none' } },
  props: { id: 'stage-search', role: 'page' },
  // EMPTY like the document page: the active template's stage page is authored whole (ctx.render.stage()).
  children: [],
}

// **THE 'Document' PANE RETIRES WITH THE PAGE (U7a)**: its whole body was the retired document surface's controls
// (`stage-mode`/`stage-undo`/`stage-redo`/`stage-diff-toggle`/`stage-overwrite`/`stage-status`), so a pane left behind would
// be an empty 100 px box over a surface the shell no longer owns. **U7b**: the documents/cross-links/history panes retired to
// `astrographer-corpus`; the shell keeps the search and settings panes only, and the stage keeps the document page.

// THE FOUR GNOSIS PANES RETIRED (`U6a`): `astrographer-gnosis` OWNS the engine surface now — its four panes
// (`pane-gnosis-engine-{query,status,documents,wikis}`), its own controls and its own paints. The app keeps its fifteen
// gnosis TOOLS, its `gnosis.*` leaves and its service declaration (until U6b moves them), and this client declares no
// gnosis pane and paints none: a pane set with two owners costs the agent's read ~110 KB per pane across a suite run
// (DEFECTS D-54/D-55), which is what put the suite over the foundation's 1 MB guard.
// The reference's Settings pane (operator scope there; an app pane here): the search top-K, the default
// document the stage shows with nothing open, and the editing mode — all persisted in the `workspace`
// family and repaired at birth by its shape.
const settingsPane = pane({
  name: 'settings',
  title: 'Settings',
  // **THE PAINTED STATUS ROW MOUNTS UNDER AN AUTHORED GROUP INSIDE THE DECLARED BODY** (FR-23 §3, `provident-electron@0.2.1`,
  // `D-69`): the mount parent used to be the declared body itself, which is also the space the host prunes — so the row could
  // not sit beside anything. The group is authored in the declared body, and a repaint replaces the GROUP's rows: the group
  // and the pane's authored controls stand.
  list: [{ type: 'div', css: { id: 'settings-pane-status-group' }, props: { id: 'settings-pane-status-group' } }],
  body: [
    // **THE STAGE'S EDITING MODE LIVES HERE (S1)** — the operator's words: "move the markdown/html toggle to the settings
    // pane". `workspace.stageMode` is a PER-APP PREFERENCE that DECIDES which surface stands, so its control is a settings
    // control and the document page authors none (the stage's `stage-mode-control` retires with this move). THREE options,
    // not two: with the page's cycle button gone, `read` must stay reachable by the operator. The group is FIRST in the
    // pane and its rows are STATIC AUTHORED nodes, for two measured reasons: (a) the control has to stand inside the pane
    // body's FIRST viewport at `bodyScrollTop 0` (G2's lesson — a control the operator cannot reach is not a control), and
    // only the authored container holds the pane's first rows (the painted `settings-list` is its declared body and stands
    // after them); (b) a static row is never re-minted, so the mode control's ids, handlers and hit boxes survive every
    // repaint — the state is painted INTO them (`paintStageModeGroup`).
    // **MEASURED FIT, AT THE SIZE THIS UNIT SETS (§10.1 grew the pane to 380, so the body is 352 px at 980×720)**: the mode
    // group is authored at 0.8rem — label 29 px (it wraps in the 60 px-wide body), each option 18 px, the value row 29 px:
    // 118 px — and it stands FIRST in the body, so it is inside the body's first viewport at `bodyScrollTop 0` with the value
    // row no longer a scroll below the fold. **0.8rem IS THE WIDTH'S CEILING, NOT A STYLE CHOICE**: the rail body is 60 px
    // wide at the 90 px right zone, and "Markdown" measures 59 px at 12.8 px (it measured 74 at the inherited 16 px, which
    // clipped). The live rows pin all of it (`verify:rich`'s S1 block).
    { type: 'div', css: { id: 'settings-stage-mode-label', classes: ['hint', 'settings-mode-head'] }, props: { id: 'settings-stage-mode-label' }, content: 'Stage mode' },
    button('settings-stage-mode-markdown', 'Markdown', 'settings-stage-mode-markdown', 'click', ['btn', 'settings-mode-option']),
    button('settings-stage-mode-html', 'HTML', 'settings-stage-mode-html', 'click', ['btn', 'settings-mode-option']),
    button('settings-stage-mode-read', 'Read', 'settings-stage-mode-read', 'click', ['btn', 'settings-mode-option', 'is-selected']),
    { type: 'div', css: { id: 'settings-stage-mode-value', classes: ['hint', 'settings-mode-value'] }, props: { id: 'settings-stage-mode-value', 'data-mode': 'read' }, content: 'mode: read' },
    // **THE APPROVAL POLICY (§10.1) — TWO AUTHORED CONTROLS, THE PANE'S OWN IDIOM.** The policy is a `workspace` member and
    // the shell is that family's one writer, so its controls live here (the S1 precedent: a per-app preference belongs in the
    // settings pane, not on a document page). Each knob is a labelled row plus its options as BUTTONS (`is-selected` marks the
    // standing value, painted in place — the group is authored, never re-minted) and the value row states both knobs. Static
    // authored nodes for the same two measured reasons the mode group gives: the rows must stand inside the body's first
    // viewport, and a re-mounted forest would re-mint the ids `list_targets` names.
    { type: 'div', css: { id: 'settings-policy-require-session', classes: ['hint', 'settings-mode-head'] }, props: { id: 'settings-policy-require-session', 'data-knob': 'approval.requireSession', 'data-value': 'true' }, content: 'Approval · session' },
    button('settings-policy-require-session-on', 'Require', 'settings-policy-require-session-on', 'click', ['btn', 'settings-policy-option']),
    button('settings-policy-require-session-off', 'Any', 'settings-policy-require-session-off', 'click', ['btn', 'settings-policy-option']),
    { type: 'div', css: { id: 'settings-policy-agent-approval', classes: ['hint', 'settings-mode-head'] }, props: { id: 'settings-policy-agent-approval', 'data-knob': 'approval.agentMayApprove', 'data-value': 'propose' }, content: 'Approval · agent' },
    button('settings-policy-agent-approval-deny', 'Deny', 'settings-policy-agent-approval-deny', 'click', ['btn', 'settings-policy-option']),
    button('settings-policy-agent-approval-propose', 'Propose', 'settings-policy-agent-approval-propose', 'click', ['btn', 'settings-policy-option', 'is-selected']),
    button('settings-policy-agent-approval-direct', 'Direct', 'settings-policy-agent-approval-direct', 'click', ['btn', 'settings-policy-option']),
        // **THE VALUE ROW NAMES THE TWO APPROVAL KNOBS, AND THE ENGINE WORD LIVES ON ITS OWN KNOB ROW**: the value row is the row the
    // pane's first-viewport budget is measured in, and a third member wrapped it past the fold (measured: the engine control first
    // grew the pane to 470, which pushed the WHOLE pane past the rail). `settings-policy-engine`'s `data-value` and the selected
    // option state the engine word, which is where an agent's `list_targets` read finds it too.
    { type: 'div', css: { id: 'settings-policy-value', classes: ['hint', 'settings-mode-value'] }, props: { id: 'settings-policy-value' }, content: 'session: required · agent: propose' },
    // **THE ENGINE LEG'S ONE CONTROL (B, 2026-12-20)** — the same idiom as the approval pair (a labelled row, its options as
    // authored buttons with `is-selected` painted in place), placed AFTER the value row ON PURPOSE: the mode group and the policy
    // group are the rows the pane's FIRST-VIEWPORT rule pins (`verify:rich`), and a third knob group would have pushed the policy
    // value row out of a 380 px pane's first viewport. The engine control is instead proven REACHABLE by a scrolled live row
    // (present in the body, hit-testable, and its press moves the durable record) — a control an operator can reach, which is what
    // the rule exists for, without pretending it stands above the fold.
    { type: 'div', css: { id: 'settings-policy-engine', classes: ['hint', 'settings-mode-head'] }, props: { id: 'settings-policy-engine', 'data-knob': 'engine', 'data-value': 'required' }, content: 'Engine' },
    button('settings-policy-engine-required', 'Required', 'settings-policy-engine-required', 'click', ['btn', 'settings-policy-option', 'is-selected']),
    button('settings-policy-engine-optional', 'Optional', 'settings-policy-engine-optional', 'click', ['btn', 'settings-policy-option']),
    // **THE ENGINE'S SERVICE STATE (D, `provident-electron@0.4.0`)**: 0.4.0 makes the host the engine's SUPERVISOR, so the
    // operator needs the state the supervisor holds — `stopped / starting / ready / exited / refused / approval-required /
    // unreachable`, the probe it waited on, and the pid it holds. The host's own read is the preload's
    // the preload's `services.status()` read (a RENDERER member with no module-facing sibling); the declaring module
    // (`astrographer-gnosis`) reads `ctx.service('gnosis').state()` and emits it on the bus, and this row paints what it heard.
    // The words are the host's, never this module's: an absent answer says so (a row that invented a state would be worse than
    // no row).
    { type: 'div', css: { id: 'settings-engine-service', classes: ['hint', 'settings-mode-head'] }, props: { id: 'settings-engine-service', 'data-state': 'unknown' }, content: 'Engine · service' },
    { type: 'div', css: { id: 'settings-engine-service-value', classes: ['hint', 'settings-mode-value'] }, props: { id: 'settings-engine-service-value' }, content: 'state: (not heard yet)' },
    { type: 'div', css: { classes: ['hint'] }, content: 'Search top-K (1-50)' },
    input('settings-pane-topk', 'settings-pane-topk-edit', 'input', { placeholder: '10' }),
    button('settings-pane-topk-apply', 'Apply', 'settings-pane-topk-apply'),
    { type: 'div', css: { classes: ['hint'], style: { marginTop: '0.4rem' } }, content: 'Default document (id, empty to clear)' },
    input('settings-pane-default', 'settings-pane-default-edit', 'input', { placeholder: 'workflow' }),
    button('settings-pane-default-apply', 'Apply', 'settings-pane-default-apply'),
    button('tab-probe', 'Tab probe', 'tab-probe'),
    button('tab-page-probe', 'Page probe', 'tab-page-probe'),
  ],
})

const client = `function (app) {
  var DOCS = ${DOC_JSON};
  var docs = DOCS.map(function (d) { return { id: d.id, title: d.title, folder: d.folder, summary: d.summary, body: d.body, links: d.links.slice(), tags: [] }; });
  var current = null;
  var query = '';
  // **NO TREE FOREST, NO JOURNAL COPY, NO VIEW STATE (U7b)**: 'navDirty'/'navSlotById'/'navCurrentSlot'/'collapsed'/'recent'
  // and the 'journal' mirror existed to paint the three panes this module no longer declares. The tree's view state (the
  // fold and the visit order) is 'astrographer-corpus''s own 'corpus-view' family and the journal rows are painted by that
  // module from its own record — this module reads neither, so it can hold no stale second copy of either.
  // **THE DISPLAY STATE (the reference's per-document caret/scroll) IS STILL THE SHELL'S RECORD (U7a)**: the shell can no
  // longer read a DOM node it does not own — the operator's document page belongs to 'provident-stage' — so the caret/scroll
  // arrive from the module that DOES own the surface (both editors' 'editor-changed', plus the stage's handoff), and the
  // shell stays the ONE writer of 'session.display'. The record shape is unchanged: one {caret, scroll} entry per document,
  // handed back to the page owner on the shell's own 'document-open' event so an open lands where the operator left off.
  var displayState = {};
  // **THE CONTENT THE SHELL LAST SAW PER DOCUMENT** (the dedupe that keeps the record's writer honest): the editors report on
  // every changed set, and an open's own paint is not an edit — a report that matches what the shell already holds requests
  // no write, so opening a document never appends a journal row.
  var lastContent = {};
  // **THE EDITOR'S HTML HELPERS RETIRE WITH THE EDITOR (U7a)**: 'sanitizeHtml'/'textFromHtml'/'textToHtml' existed for the
  // shell's own rich surface ('stage-rich') and its read view. The surface now belongs to 'provident-editor-html', which owns
  // the ONE sanitizer (and the stage forwards the document to it), so a second sanitizer here would be a second allow-list
  // deciding a document the shell does not own.
  // THE PAGE-SCOPED STAGE LOOKUP (CH-243, D-504): runtime pages reuse authored ids, so a stage node is resolved
  // through ctx.node with the row + pageId — the handle's nodeId is the exact wire id, unique in the DOM.
  // **NO PAGE-SCOPED STAGE LOOKUP, NO DOM READS (U7a)**: 'stageHandle'/'stageEl'/'paintRich'/'reconcileRich'/'paintView' and
  // the caret helpers resolved and mutated nodes of a page this module no longer authors. A module does not read another
  // module's DOM (the review's §4) — the surface's own module reports what it painted and where the operator's caret is.
  var runtime = null;
  var pending = false;
  var panesPainted = false;
  var DEFAULT_TOP_K = 10;
  var topK = DEFAULT_TOP_K;
  // The persisted operator settings (the workspace family): the search top-K, the default document the
  // stage shows with nothing open, the editing mode a fresh stage starts in, and — §10.1 — the APPROVAL POLICY.
  // THE POLICY'S DEFAULT IS THE DECIDED ONE: an approval needs an operator session, and an agent may PROPOSE one (never land
  // it). The value is the RECORD's; the defaults here are what a record that carries no policy reads as.
  // **THE ENGINE LEG IS A POLICY, NOT A HABIT (B, 2026-12-20)**: \`engine:'required'\` — the DEFAULT — means the corpus's commit
  // refuses \`engine-required\` when no mirror owner is present, instead of committing the corpus leg alone; \`'optional'\` keeps
  // the engine-less deployment lawful. The value is the RECORD's; a record that carries none reads as \`'required'\` (the honest
  // side: an absent member is not a licence to skip the engine).
  var DEFAULT_POLICY = { requireSession: true, agentMayApprove: 'propose', engine: 'required' };
  var workspaceSettings = { topK: DEFAULT_TOP_K, defaultDocumentId: '', stageMode: 'read', policy: { requireSession: true, agentMayApprove: 'propose', engine: 'required' } };
  // THE POLICY BRANCH IS WRITTEN WHOLE (the family root is one record): every writer below composes it HERE, so a member the
  // policy gains is carried by every write instead of being dropped by the next top-K press.
  function policyRecordOf(policy) { return { approval: { requireSession: policy.requireSession, agentMayApprove: policy.agentMayApprove }, engine: policy.engine }; }
  // **THE SETTINGS STATUS PAINT'S SPACE IS AN AUTHORED DESCENDANT OF THE DECLARED BODY** (FR-23 §3, provident-electron 0.2.1,
  // D-69): every status paint below (the record row, the two write refusals, the probe report) mounts into this group, which
  // the pane authors INSIDE its declared body. A repaint replaces the group's rows; the group, the pane's authored controls and
  // the body's siblings stand. Before 0.2.1 the group could not be a mount parent at all (render-target-unknown).
  var SETTINGS_STATUS_SPACE = 'settings-pane-status-group';
  // THE BOUNDED REPAINT COUNT (see paintSettings): a refused mount is retried by re-running the paint, never by re-mounting
  // a captured forest, so a late retry can never land text the model has moved past.
  var settingsRepaints = 0;
  // **THE BOOT OPEN (D-70, D-77)**: 'bootOpened' was a ONE-SHOT cleared on the first stage handle, which fired before the
  // corpus list was readable — so a persisted default document was never opened. It is now an assessment driven by the
  // COMPLETION OF THE READS IT DEPENDS ON (the corpus event, the workspace record, the session record), with a bounded
  // timer as the slow path only (see the block below). It opens the SESSION's last document first, then the persisted
  // default, and the only terminal state is a document actually opened.
  var bootOpened = false;
  // **THE BOOT OPEN WAITS FOR THE CORPUS, NOT FOR THE AUTHORED SEED (U7a)**: 'docs' starts as the module's authored seed and
  // is replaced by the corpus module's first 'corpus-changed'. Opening the persisted document from the seed would paint (and
  // then WRITE) the seed's body over the operator's stored text — measured as the seeded body returning after an edit in a run
  // where a client re-load re-seeded the mirror. The first corpus event is therefore the open's readiness signal.
  var corpusReady = false;
  var bootOpenTimer = null;
  var bootOpenTries = 0;
  var bootOpenUntil = 0;
  // THE READS' OWN OUTCOMES ('pending' | 'answered' | 'refused: <why>'): the decision waits for BOTH to settle, so an
  // unanswered record cannot be read as an empty one (and a refusal is an answer).
  var bootReads = { workspace: 'pending', session: 'pending' };
  // A concluded assessment (nothing to open, or the budget expired): the timers stop. A READ COMPLETING revives it.
  var bootOpenSettled = false;
  var sessionCurrentId = null;
  // NO ACTIVE-PAGE MODEL (U7a): the shell addresses no runtime page — its own pages are declared and unique, and the
  // operator's document page belongs to the stage module.
  var settingsTopKInput = '';
  var settingsDefaultInput = '';
  var searchStatus = '';
  var searchResults = null;
  // The assembled grounding set the answer carries beside its rows (context/markdown/lineMap): the search page renders
  // it with a line citation per node, so an operator cites what the retrieval actually grounded on.
  var searchContext = [];
  var searchRanges = [];
  var searchMarkdown = '';
  // The retrieval MODE and the graph pass's provenance (the reference's search surface): flat or graph, the hop trace
  // the walk took, and anything that BLOCKED it.
  var searchMode = 'flat';
  var searchTrace = [];
  var searchBlocked = [];
  // THE STORE ADDRESSING (the reference's U-F3 fan-out, on the surface): the default store, ALL of them (a qualified
  // answer with per-store contexts), or one named store. The pane names which it asked and shows what came back.
  var searchStore = 'corpus';
  var searchStores = [];
  // An ADDRESSED STORE that cannot answer is its own error line: the top-K/reset messages share the status node and must
  // not be cleared by a query that merely re-ran.
  var searchStoreError = '';
  var searchTotal = 0;
  var searchSeq = 0;
  var WORKSPACE_STORE_HANDLE = 'module:astrographer-shell:store:workspace';
  // The shape is registered at the module's first instant — before any action, graph or boot read —
  // so the host's family seed and every later write are already under it.
  installWorkspaceConstraint();
  installWorkspaceListener();
  installSessionConstraint();

  function byId(tree, id) {
    var all = tree.allNodes();
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if (n && ((n.props && n.props.id === id) || (n.css && n.css.id === id))) return n;
    }
    return null;
  }
  // **THE AUTHORED-NODE WRITES RETIRE WITH THEIR IDS (U7b)**: 'setContent'/'setStyle'/'setClasses' wrote the shell's own
  // panes' nodes by authored id ('history-log' was their only remaining target, a pane the corpus module paints now). What
  // is left of the shell's DOM writing is the settings group's own paint ('paintStageModeGroup'), which resolves its authored
  // rows through 'byId' on the pane's LIVE handle — one target, one writer, no stale-id write.
  function docById(id) {
    for (var i = 0; i < docs.length; i++) if (docs[i].id === id) return docs[i];
    return null;
  }
  // **THE PAGE DIFF RETIRES WITH THE PAGE (U7a)**: the shell computed it from its own baseline and its own textarea. The
  // corpus module keeps 'rag_diff' (the agent's door and the reference's), and the operator's page owns no diff surface.

  // ---- the runtime forest surface (D-464) ------------------------------------------------
  // The lists are not an authored slot pool any more: each render replaces the pane body's
  // previous forest with the rows the model currently holds. render is the host's own merge
  // (prune the old ids, compose the new ones); every top-level node carries its own id.
  function renderForest(listId, forest) {
    // CH-221/CH-222: the incremental pipeline REPLACES the space's roots, so each pane's controls
    // live in its authored body and the rows are MOUNTED under the module's own list container.
    // **A REFUSED MOUNT IS NAMED, NEVER SWALLOWED** (FR-23 §3): the answer is a value, and a parent the host will not admit
    // (or an authored group that does not stand yet) must leave a line instead of an empty box. The RETRY is the caller's
    // (the settings paint re-runs ITSELF, never a captured forest — a stale re-mount was measured overwriting a fresh one).
    var answer = null;
    try { answer = app.render.mount(listId, forest); } catch (error) { return { status: 'contained' }; }
    if (answer && answer.status === 'refused') app.log('render', 'mount refused: ' + String(listId) + ': ' + String(answer.reason));
    return answer;
  }
  function textNode(id, content, classes) {
    return { type: 'div', css: { id: id, classes: classes }, props: { id: id }, content: content };
  }
  function rowNode(prefix, index, content, classes, data) {
    var id = prefix + '-slot-' + index;
    var props = { id: id };
    if (data && typeof data.doc === 'string') props['data-doc'] = data.doc;
    if (data && typeof data.folder === 'string') props['data-folder'] = data.folder;
    return { type: 'div', css: { id: id, classes: classes }, props: props, content: content, handlers: [{ name: prefix + '-row', event: 'click' }] };
  }

  // **THE TREE, THE CROSS-LINKS AND THE HISTORY PAINTS ARE GONE (U7b)**: 'renderNav'/'renderCross'/'renderHistory' authored
  // the shell's three duplicate panes from its MIRROR of the corpus. The owner paints them ('renderForest' over its own
  // 'corpus-doc-nav-list'/'corpus-crosslinks-list'/'corpus-history-list'), so the shell's remaining forests are the SEARCH
  // pane's rows, the settings status and the search page. 'rowNode' stays: the search rows are still the shell's.

  // Query modifiers: folder:<name> and tag:<name> narrow the set; the remaining words are the
  // text match. The main half's rag_query parses the same grammar, so the pane and the tool agree.
  function parseQuery(raw) {
    var words = String(raw || '').trim().split(/\\s+/);
    var text = [], folder = null, tags = [];
    for (var i = 0; i < words.length; i++) {
      var word = words[i];
      if (word === '') continue;
      if (word.indexOf('folder:') === 0) folder = word.slice(7);
      else if (word.indexOf('tag:') === 0) tags.push(word.slice(4));
      else text.push(word);
    }
    return { text: text.join(' ').toLowerCase(), folder: folder, tags: tags };
  }
  function matchesQuery(doc, parsed) {
    if (parsed.folder && String(doc.folder || '') !== parsed.folder) return false;
    if (parsed.tags.length > 0) {
      var held = doc.tags || [];
      for (var t = 0; t < parsed.tags.length; t++) if (held.indexOf(parsed.tags[t]) < 0) return false;
    }
    if (parsed.text === '') return true;
    return String(doc.title).toLowerCase().indexOf(parsed.text) >= 0
      || String(doc.summary || '').toLowerCase().indexOf(parsed.text) >= 0
      || String(doc.body || '').toLowerCase().indexOf(parsed.text) >= 0;
  }
  function runSearch() {
    var raw = String(query || '').trim();
    searchSeq += 1;
    var seq = searchSeq;
    if (raw === '') { searchResults = null; searchTotal = 0; searchContext = []; searchRanges = []; searchMarkdown = ''; renderSearch(); paintSearchTab(); return; }
    var addressed = {};
    if (searchStore === 'all') addressed.stores = 'all';
    else if (searchStore === 'gnosis') addressed.store = 'gnosis';
    // The pane asks for the answer's PARENT CONTEXT too: a hit's cluster is what the operator reads to judge where it
    // came from, so the surface requests what it displays.
    // **THE QUERY IS THE RETRIEVAL MODULE'S** (the review's §4: no 'ctx.call' leaves this module): the request goes out on
    // the bus and the answer arrives as 'search-answer', painted by the handler beside this function. 'requester: 'ui'' is
    // carried so the audit names the surface, and so the retrieval module does NOT hand this answer to the stage — a pane
    // query must not move the other surface's tab (two pages, two writers).
    try {
      app.events.emit('search', { requestId: seq, args: Object.assign({ query: raw, limit: topK, mode: searchMode, expand: 'parent', requester: 'ui' }, addressed) });
    } catch (error) {
      app.log('search', 'emit threw: ' + String(error));
      searchResults = null;
      searchStoreError = 'search: bus-unavailable';
      renderSearch();
    }
  }
  function renderSearch() {
    var raw = String(query || '').trim();
    var forest = [];
    if (searchStatus !== '') forest.push(textNode('search-status', searchStatus, ['hint']));
    forest.push(textNode('search-mode-text', 'Mode: ' + searchMode, ['hint']));
    forest.push(textNode('search-store-text', 'Stores: ' + searchStore, ['hint']));
    if (searchStoreError !== '') forest.push(textNode('search-error', searchStoreError, ['hint']));
    if (raw === '') {
      searchResults = null;
      searchTotal = 0;
      searchContext = [];
      searchRanges = [];
      searchMarkdown = '';
      searchTrace = [];
      searchBlocked = [];
      searchStores = [];
      forest.push(textNode('search-count', 'Type to search', ['hint']));
      return renderForest('search-list', forest);
    }
    var rows;
    if (searchResults !== null) {
      rows = searchResults;
    } else {
      // The tool is authoritative; this is the local fallback while a reply is in flight.
      var parsed = parseQuery(raw);
      rows = [];
      for (var i = 0; i < docs.length; i++) if (matchesQuery(docs[i], parsed)) rows.push(docs[i]);
    }
    var shown = rows.slice(0, topK);
    for (var s = 0; s < shown.length; s++) {
      var meta = shown[s].folder || '';
      if (shown[s].tags && shown[s].tags.length > 0) meta += ' · ' + shown[s].tags.join(', ');
      var storeTag = searchStore !== 'corpus' && shown[s].store ? ' · ' + String(shown[s].store) : '';
      var parentTag = shown[s].parent && typeof shown[s].parent.title === 'string' && shown[s].parent.title !== '' ? ' · parent: ' + shown[s].parent.title : '';
      forest.push(rowNode('search', s, shown[s].title + ' · ' + meta + storeTag + parentTag, ['is-clickable', 'astro-row'], { doc: shown[s].id }));
    }
    var total = searchResults !== null ? searchTotal : rows.length;
    var summary = shown.length < total
      ? shown.length + ' of ' + total + ' results'
      : total + ' result' + (total === 1 ? '' : 's');
    forest.push(textNode('search-count', summary + ' for "' + raw + '"', ['hint']));
    // The graph pass's PROVENANCE, on the pane where the operator asked for it: each hop the walk took, then each
    // traversal a dangling link blocked (the answer's own blockedBy).
    if (searchMode === 'graph') {
      for (var t = 0; t < searchTrace.length; t++) forest.push(textNode('search-trace-' + t, String(searchTrace[t].from) + ' → ' + String(searchTrace[t].to) + ' · hop ' + String(searchTrace[t].hop), ['hint']));
    }
    for (var b = 0; b < searchBlocked.length; b++) forest.push(textNode('search-blocked-' + b, 'blocked: ' + String(searchBlocked[b].documentId) + ' → ' + String(searchBlocked[b].nodeId) + ' (' + String(searchBlocked[b].state) + ')', ['hint']));
    // A QUALIFIED ANSWER'S STORE CONTEXTS (default-first): what each store contributed, on the pane that asked for it.
    for (var q = 0; q < searchStores.length; q++) forest.push(textNode('search-store-' + q, String(searchStores[q].store) + ' · ' + String(searchStores[q].results) + (Number(searchStores[q].results) === 1 ? ' result' : ' results'), ['hint']));
    return renderForest('search-list', forest);
  }

  // ---- the settings record (D-466): a realm family whose EXISTENCE is enforced by the shape's repair ----
  // capabilities.families declares the root (and durability) only; the default lives in the repair.
  // The shape's three arms are the store's: true (a legal record), {message, repair} (absent root or
  // missing topK -> write the default and re-check), {message} (a wrong type -> refuse).
  function checkTopK(limited) {
    if (typeof limited !== 'number' || !isFinite(limited) || limited < 1 || limited > 50) {
      return { message: "workspace: 'topK' must be a number from 1 to 50" };
    }
    return true;
  }
  // **THE MODE'S OWN DOMAIN IS THE RECORD'S SHAPE TOO** (S1's adversarial finding, fixed here): the family admits the
  // AGENT's write, so a stageMode no surface can route must be refused BY NAME at the shape — otherwise the record holds a
  // value every reader coerces to 'read', and "the setting decides the surface" is decided by whichever reader speaks last.
  // ONE predicate, asked at the root write and at the member write (the two addresses the data route uses).
  function checkStageMode(value) {
    if (value !== 'read' && value !== 'markdown' && value !== 'rich') {
      return { message: "workspace: 'stageMode' must be 'read', 'markdown' or 'rich'" };
    }
    return true;
  }
  // **THE APPROVAL POLICY'S SHAPE (§10.1, the S1 lesson applied to a LOAD-BEARING preference).** The family admits the agent's
  // write (\`module+agent\`), so a policy the module cannot act on must be REFUSED BY NAME at the shape — never accepted into
  // the record and then either guessed at or ignored by the reader. \`policy-invalid\` names the offending member and the two
  // lawful value sets; the standing policy survives the attempt.
  function policyRefusal(why) { return { message: 'policy-invalid: ' + why }; }
  function checkPolicy(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return policyRefusal("'policy' must be an object {approval:{requireSession, agentMayApprove}, engine}");
    var approval = value.approval;
    if (approval === null || typeof approval !== 'object' || Array.isArray(approval)) return policyRefusal("'policy.approval' must be an object {requireSession, agentMayApprove}");
    if (typeof approval.requireSession !== 'boolean') return policyRefusal("'policy.approval.requireSession' must be true or false");
    if (approval.agentMayApprove !== 'deny' && approval.agentMayApprove !== 'propose' && approval.agentMayApprove !== 'direct') return policyRefusal("'policy.approval.agentMayApprove' must be 'deny', 'propose' or 'direct'");
    // **THE ENGINE LEG'S SHAPE (\`B\`)**: the corpus's commit acts on it, so a value the reader cannot honour is refused BY NAME
    // here — a record holding \`engine:'maybe'\` would be a policy decided by whichever reader speaks last. An ABSENT member is
    // lawful (the readers default it to 'required'); a present one must be one of the two words.
    if (value.engine !== undefined && value.engine !== 'required' && value.engine !== 'optional') return policyRefusal("'policy.engine' must be 'required' or 'optional'");
    var keys = [];
    for (var key in approval) if (Object.prototype.hasOwnProperty.call(approval, key)) keys.push(key);
    for (var k = 0; k < keys.length; k++) {
      if (keys[k] !== 'requireSession' && keys[k] !== 'agentMayApprove') return policyRefusal("'policy.approval." + keys[k] + "' is not a knob (the two are requireSession and agentMayApprove)");
    }
    return true;
  }
  function repairWrite(context, address, value) {
    var write = context && typeof context.write === 'function' ? context.write : null;
    if (write === null) return { ok: false, message: 'workspace: the repair reached no write route' };
    var receipt = write(address, 'file', value);
    return { ok: true, op: receipt && receipt.op ? receipt.op : null };
  }
  function workspaceShape(context) {
    var address = context && Array.isArray(context.address) ? context.address : [];
    var value = context && context.value;
    if (address[0] !== 'workspace') return true;
    if (address.length === 1) {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return {
          message: 'workspace: the settings record does not stand',
          repair: function (ctx) { return repairWrite(ctx, ['workspace'], { topK: DEFAULT_TOP_K }); },
        };
      }
      if (value.topK === undefined) {
        // The repair writes the RECORD (a registration-instant repair's supported address is the
        // root), merging the declared default with whatever members the caller already set.
        var repaired = { topK: DEFAULT_TOP_K };
        for (var key in value) if (Object.prototype.hasOwnProperty.call(value, key) && key !== 'topK') repaired[key] = value[key];
        return {
          message: "workspace: 'topK' is missing",
          repair: function (ctx) { return repairWrite(ctx, ['workspace'], repaired); },
        };
      }
      // THE MODE, WHEN THE RECORD CARRIES ONE (an absent member is lawful: the readers default it to 'read').
      if (value.stageMode !== undefined) {
        var modeHeld = checkStageMode(value.stageMode);
        if (modeHeld !== true) return modeHeld;
      }
      // THE APPROVAL POLICY, WHEN THE RECORD CARRIES ONE (an absent member is lawful: every reader falls back to the decided
      // default, and the module refuses \`policy-unavailable\` rather than guess when the record itself is silent).
      if (value.policy !== undefined) {
        var policyHeld = checkPolicy(value.policy);
        if (policyHeld !== true) return policyHeld;
      }
      return checkTopK(value.topK);
    }
    if (address.length === 2 && address[1] === 'topK') return checkTopK(value);
    if (address.length === 2 && address[1] === 'stageMode') return checkStageMode(value);
    if (address.length === 2 && address[1] === 'policy') return checkPolicy(value);
    // **THE DEEPER ADDRESS THE DATA ROUTE ACCEPTS IS CHECKED TOO (adversarial fix, this pass)**: the
    // ['workspace','policy','engine'] address was lawful to write and unvalidated, so the member the commit ACTS ON could hold a
    // word no reader honours — the documented "one predicate, asked at the member write" was true only two segments deep.
    if (address.length === 3 && address[1] === 'policy' && address[2] === 'engine') {
      if (value !== 'required' && value !== 'optional') return policyRefusal("'policy.engine' must be 'required' or 'optional'");
      return true;
    }
    return true;
  }
  function installWorkspaceConstraint() {
    try {
      app.store.addConstraint({ id: 'workspace-shape', address: ['workspace'] }, workspaceShape).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('workspace', 'constraint refused: ' + answer.message);
      }).catch(function (error) { app.log('workspace', 'constraint install failed: ' + String(error)); });
    } catch (error) { app.log('workspace', 'constraint install threw: ' + String(error)); }
  }
  // The store listener (D-470/§4.1): the store's own delivery repaints the UI when another writer
  // (the agent's data route) changes the workspace. The handler runs inside the delivery, so the
  // read/repaint is scheduled after it settles.
  function installWorkspaceListener() {
    try {
      app.store.listen(WORKSPACE_STORE_HANDLE, [['workspace']], 'workspace-changed').then(function (answer) {
        if (answer && answer.status === 'refused') app.log('workspace', 'listener refused: ' + answer.message);
      }).catch(function (error) { app.log('workspace', 'listener failed: ' + String(error)); });
      app.store.register(WORKSPACE_STORE_HANDLE, function (address, name) {
        if (name !== 'workspace-changed') return;
        Promise.resolve().then(function () { return app.store.readTiered(['workspace']); }).then(function (node) {
          var held = readWorkspaceSettings(node);
          topK = held.topK;
          workspaceSettings = held;
          // **THE POLICY IS OBSERVED ON EVERY DELIVERY, WHOEVER WROTE IT (§10.1's audit hook).** A change the shell did not make
          // (an AGENT's own \`provident.data.write\` on the family) is attributed to that writer here, so no policy change is
          // silent; a change the shell DID make is attributed to the operator and emits nothing extra (the apply emits its own
          // row on the write's victory, and \`policySeen\` is already current).
          observePolicy(held.policy);
          paintSettings();
          // A DEFAULT DOCUMENT WRITTEN AFTER THE BOOT IS STILL AN OPEN (D-70's own scenario: the record arrives when the realm
          // read answers, seconds after the window is up), so the boot assessment is re-run by THIS READ'S COMPLETION — the
          // third of the three dependencies, and the one a late record always takes (D-77: a completed read revives a
          // concluded assessment, so a record that lands after the boot gave up still opens its document).
          bootOpenRead('workspace', 'answered');
          if (runtime) runSearch();
        }).catch(function (error) {
          app.log('workspace', 'listener read failed: ' + (error && error.message ? error.message : String(error)));
          bootOpenRead('workspace', 'refused: ' + (error && error.message ? error.message : String(error)));
        });
      }).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('workspace', 'listener register refused: ' + answer.message);
      }).catch(function (error) { app.log('workspace', 'listener register failed: ' + String(error)); });
    } catch (error) { app.log('workspace', 'listener install threw: ' + String(error)); }
  }
  // ---- the session family: the display state, repaired to a default at birth -------------------
  // The family record is a PLAIN OBJECT (the host's family repair requires one); the constraint
  // seeds the default at registration and guards the members at later writes.
  // **THE SESSION RECORD IS 'current' AND 'display' (U7b)**: 'collapsed' and 'recent' were the tree's view state, and the
  // tree is 'astrographer-corpus''s (its own 'corpus-view' family). Dropping them here is what keeps ONE writer per family and
  // no duplicated state; a stored record from an older run may still carry them, so the shape accepts but adopts neither.
  function defaultSession() { return { current: null, display: {} }; }
  function sessionValue() {
    return { current: current ? current.id : null, display: displayState };
  }
  function sessionShapeCheck(context) {
    var address = context && Array.isArray(context.address) ? context.address : [];
    if (address[0] !== 'session' || address.length > 1) return true;
    var value = context && context.value;
    var repair = function (ctx) { return repairWrite(ctx, ['session'], defaultSession()); };
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return { message: 'session: the record must be an object', repair: repair };
    if (value.current !== null && typeof value.current !== 'string') return { message: "session: 'current' must be a string or null", repair: repair };
    // **'collapsed'/'recent' ARE TOLERATED, NOT VALIDATED (U7b)**: they belonged to the tree this module no longer paints and
    // a record written before the port may still carry them; a WRITE from this module never emits them again (sessionValue).
    if (value.display !== undefined) {
      if (!value.display || typeof value.display !== 'object' || Array.isArray(value.display)) return { message: "session: 'display' must be an object", repair: repair };
      for (var doc in value.display) {
        if (!Object.prototype.hasOwnProperty.call(value.display, doc)) continue;
        var entry = value.display[doc];
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return { message: "session: 'display." + doc + "' must be an object", repair: repair };
        if (typeof entry.caret !== 'number' || !isFinite(entry.caret) || entry.caret < 0) return { message: "session: 'display." + doc + ".caret' must be a non-negative number", repair: repair };
        if (typeof entry.scroll !== 'number' || !isFinite(entry.scroll) || entry.scroll < 0) return { message: "session: 'display." + doc + ".scroll' must be a non-negative number", repair: repair };
      }
    }
    return true;
  }
  function installSessionConstraint() {
    try {
      app.store.addConstraint({ id: 'session-shape', address: ['session'] }, sessionShapeCheck).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('session', 'constraint refused: ' + answer.message);
      }).catch(function (error) { app.log('session', 'constraint install failed: ' + String(error)); });
    } catch (error) { app.log('session', 'constraint install threw: ' + String(error)); }
  }
  function persistSessionFor(id) {
    var began = Date.now();
    try {
      app.store.write(['session'], 'file', { current: id, display: displayState }).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('session', 'write refused: ' + answer.message);
        app.log('open-profile', 'session-write=' + (Date.now() - began) + 'ms');
      }).catch(function (error) { app.log('session', 'write failed: ' + String(error)); });
    } catch (error) { app.log('session', 'write threw: ' + String(error)); }
  }
  // **THE SHELL NO LONGER CAPTURES OR RESTORES A CARET FROM A NODE IT DOES NOT OWN (U7a)**: 'captureDisplay' read the shell's
  // own 'stage-edit' before an open and 'restoreDisplay' wrote it back after one. Both retire with the page: the editors
  // REPORT the caret/scroll they own ('editor-changed'), the shell writes the record, and the record is handed back to the
  // page owner on 'document-open', which is the half that can put the position back. One writer, one route, no DOM read
  // across modules.
  function persistSession(startedAt) {
    var began = Date.now();
    try {
      app.store.write(['session'], 'file', sessionValue()).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('session', 'write refused: ' + answer.message);
        app.log('open-profile', 'session-write=' + (Date.now() - began) + 'ms');
      }).catch(function (error) { app.log('session', 'write failed: ' + String(error)); });
    } catch (error) { app.log('session', 'write threw: ' + String(error)); }
  }
  // **THE STAGE PAINTS ITSELF (U7a)**: 'paintStageFromHandle' resolved the shell's 'stage-document' handle and repainted it.
  // There is no shell document page to repaint — the stage module paints its own page from the model it adopted.
  function ensureSession() {
    try {
      app.store.readTiered(['session']).then(function (node) {
        // AN ANSWER WITH NO RECORD IS STILL AN ANSWER (D-77): the outcome is recorded BEFORE the early return, so the boot
        // assessment never waits on a read that already settled.
        if (!node || typeof node !== 'object') { bootOpenRead('session', 'answered'); return; }
        var currentHeld = node.current;
        var saved = currentHeld && typeof currentHeld === 'object' ? currentHeld.value : currentHeld;
        // **THE SESSION RECORD IS 'current' AND 'display' ONLY (U7b)**: its 'collapsed'/'recent' members existed for the tree
        // this module no longer paints; they are the corpus module's own 'corpus-view' family now, so a stored copy from an
        // older run is IGNORED here (the shape admits it, no reader adopts it) rather than migrated into a second writer.
        var displayHeld = node.display;
        var displayMap = displayHeld && typeof displayHeld === 'object' && !Array.isArray(displayHeld) ? displayHeld : null;
        if (displayMap !== null) {
          for (var docId in displayMap) {
            if (!Object.prototype.hasOwnProperty.call(displayMap, docId)) continue;
            var entryHeld = displayMap[docId];
            if (!entryHeld || typeof entryHeld !== 'object') continue;
            var caretHeld = entryHeld.caret;
            var scrollHeld = entryHeld.scroll;
            displayState[docId] = {
              caret: typeof caretHeld === 'number' ? caretHeld : (caretHeld && typeof caretHeld === 'object' && typeof caretHeld.value === 'number' ? caretHeld.value : 0),
              scroll: typeof scrollHeld === 'number' ? scrollHeld : (scrollHeld && typeof scrollHeld === 'object' && typeof scrollHeld.value === 'number' ? scrollHeld.value : 0),
            };
          }
        }
        // **THE SESSION'S LAST OPEN IS REMEMBERED, NOT OPENED HERE (U7a/D-70)**: the open needs the corpus (the record's own
        // text), so the id is kept and the BOOT ASSESSMENT opens it once the corpus is readable — the same assessment that
        // opens the persisted default. A saved id the corpus no longer holds is dropped by that assessment, by name.
        if (typeof saved === 'string' && saved !== '') sessionCurrentId = saved;
        bootOpenRead('session', 'answered');
      }).catch(function (error) {
        app.log('session', 'read failed: ' + (error && error.message ? error.message : String(error)));
        bootOpenRead('session', 'refused: ' + (error && error.message ? error.message : String(error)));
      });
    } catch (error) {
      app.log('session', 'read threw: ' + String(error));
      bootOpenRead('session', 'refused: ' + String(error && error.message ? error.message : error));
    }
  }
  function readWorkspaceTopK(node) {
    var held = node && typeof node === 'object' ? node.topK : undefined;
    var limited = held && typeof held === 'object' ? held.value : held;
    return typeof limited === 'number' && isFinite(limited) ? limited : null;
  }
  // **THE STORE'S TWO WRAPPERS, BOTH UNWRAPPED HERE.** A read answers a BRANCH wrapper at every object address
  // (\`{_tier, ...members}\`) and a LEAF wrapper at every scalar (\`{_tier, value}\`); a reader that unwraps only the leaf reads a
  // BRANCH as if it were the value and quietly falls back to a default. That is exactly how the first cut of §10.1's policy read
  // answered the DEFAULTS over a record that held \`deny\` (measured live): the fix is one pair of helpers used by every member.
  function leafMember(held) {
    return held !== null && typeof held === 'object' && !Array.isArray(held) && Object.prototype.hasOwnProperty.call(held, '_tier')
      ? (Object.prototype.hasOwnProperty.call(held, 'value') ? held.value : held)
      : held;
  }
  function workspaceMember(node, member) {
    var held = node && typeof node === 'object' ? node[member] : undefined;
    return leafMember(held);
  }
  function readWorkspaceSettings(node) {
    var limited = readWorkspaceTopK(node);
    var defaultDocumentId = workspaceMember(node, 'defaultDocumentId');
    var stageMode = workspaceMember(node, 'stageMode');
    var policyBranch = leafMember(workspaceMember(node, 'policy'));
    // A member write leaves a LEAF at \`policy\`; a root write leaves the record's own object. Both are read the same way.
    var policyBody = policyBranch !== null && typeof policyBranch === 'object' && !Array.isArray(policyBranch) && Object.prototype.hasOwnProperty.call(policyBranch, 'approval')
      ? policyBranch
      : leafMember(policyBranch);
    var approval = policyBody !== null && typeof policyBody === 'object' && !Array.isArray(policyBody) ? leafMember(policyBody.approval) : null;
    var heldKnobs = approval !== null && typeof approval === 'object' && !Array.isArray(approval) ? approval : null;
    // THE ENGINE WORD'S OWN PRE-CONDITION (see the note at the returned policy): the approval branch must be LAWFUL.
    // **EVERY MEMBER IS READ THROUGH leafMember** (measured this pass): the store's ROOT read answers a BRANCH wrapper whose
    // members are LEAF wrappers, so a bare typeof check on a member is FALSE on the record a delivery receives - which read the
    // engine word as required in every delivery (no audit row, a stale paint) and let the next writer persist required over an
    // operator's optional. The two approval knobs already read this way.
    var approvalLawful = heldKnobs !== null && typeof leafMember(heldKnobs.requireSession) === 'boolean'
      && ['deny', 'propose', 'direct'].indexOf(String(leafMember(heldKnobs.agentMayApprove))) >= 0;
    return {
      topK: limited === null ? DEFAULT_TOP_K : limited,
      defaultDocumentId: typeof defaultDocumentId === 'string' ? defaultDocumentId : '',
      stageMode: stageMode === 'markdown' || stageMode === 'rich' ? stageMode : 'read',
      // A MALFORMED POLICY READS AS THE DEFAULT (the shape refuses one by name, so this is the record-before-the-shape arm
      // and nothing else; the module's own read refuses rather than default — a writer's silence is not a reader's licence).
      policy: {
        requireSession: typeof leafMember(heldKnobs === null ? undefined : heldKnobs.requireSession) === 'boolean' ? leafMember(heldKnobs.requireSession) : DEFAULT_POLICY.requireSession,
        agentMayApprove: ['deny', 'propose', 'direct'].indexOf(String(leafMember(heldKnobs === null ? undefined : heldKnobs.agentMayApprove))) >= 0 ? String(leafMember(heldKnobs.agentMayApprove)) : DEFAULT_POLICY.agentMayApprove,
        // **AN ABSENT ENGINE MEMBER READS AS \`'required'\`** (B): the record-before-the-shape arm and nothing else — the shape
        // refuses a value this reader could not honour, so the only reachable fallback is an absent member. **AND \`'optional'\`
        // IS HONOURED ONLY OUT OF A LAWFUL APPROVAL BRANCH** (adversarial fix, this pass): a partial record written in the boot
        // window (before the shape's constraint stands, or on a host with no renderer) would otherwise admit an ENGINE-LESS
        // commit from a record the shape never saw — the one direction this knob must never fail open.
        engine: approvalLawful && leafMember(policyBody === null || typeof policyBody !== 'object' ? undefined : policyBody.engine) === 'optional' ? 'optional' : 'required',
      },
    };
  }
  // ---- THE STAGE MODE GROUP (S1): the pane's three authored options, ONE writer behind them ---------------------------
  // THE OPTION'S LABEL AND THE RECORD'S VOCABULARY ARE NOT THE SAME WORDS, ON PURPOSE: the operator reads Markdown / HTML /
  // Read, while the family stores markdown / rich / read (the html EDITOR's mode is 'rich' — the stage routes on it). The
  // value row names the stored value and, for the html arm, its label, so the two readings cannot drift.
  var STAGE_MODE_OPTIONS = [
    { mode: 'markdown', option: 'markdown' },
    { mode: 'rich', option: 'html' },
    { mode: 'read', option: 'read' },
  ];
  // THE STATE IS PAINTED INTO THE AUTHORED ROWS, not into a re-mounted forest: the five nodes stand in the pane's authored
  // container for the life of the app, so the operator's hit boxes, the ids list_targets names and the handlers never
  // re-mint (a re-mint is what D-60/D-63 make visible as a lost paint, and the pane's declared body is reserved for the
  // status paint). The value row's CONTENT is the standing mode; the selected option carries the sheet's is-selected class
  // — so the choice is stated in the authored shape and the styling stays in the shell's sheet (no inline style, D-54).
  function paintStageModeGroup(tree, api) {
    var held = tree && api ? { tree: tree, api: api } : null;
    if (held === null) {
      // THE PANE'S OWN LIVE HANDLE (D-457): the pane body a module declares is the one node its descriptor may address.
      try {
        var paneHandle = app.node({ kind: 'pane', module: 'astrographer-shell', template: 'pane-settings', nodeId: 'settings-list' });
        if (paneHandle !== null && paneHandle !== undefined) held = { tree: paneHandle.tree, api: paneHandle.clientAPI };
      } catch (error) { held = null; }
    }
    if (held === null && runtime) held = { tree: runtime.tree, api: runtime.api };
    if (held === null) return { status: 'deferred' };
    var context = held;
    function applyAuthored(id, prop, value) {
      var node = byId(context.tree, id);
      if (!node) return false;
      try { context.api.apply(node.id, [{ targetProp: prop, mode: 'replace', value: value }]); return true; } catch (error) { return false; }
    }
    var standing = workspaceSettings.stageMode;
    var painted = applyAuthored('settings-stage-mode-value', 'content', 'mode: ' + standing + (standing === 'rich' ? ' (HTML)' : ''));
    for (var i = 0; i < STAGE_MODE_OPTIONS.length; i++) {
      var spec = STAGE_MODE_OPTIONS[i];
      var classes = workspaceSettings.stageMode === spec.mode
        ? ['btn', 'settings-mode-option', 'is-selected']
        : ['btn', 'settings-mode-option'];
      if (applyAuthored('settings-stage-mode-' + spec.option, 'css.classes', classes)) painted = true;
    }
    return { status: painted ? 'painted' : 'deferred' };
  }
  // ---- THE ENGINE'S SERVICE STATE (D): what the declaring module heard from the supervisor, painted in place ----------
  // The row is AUTHORED (a label and a value row, like every other control in this pane) and it paints the LAST state the
  // bus carried. \`service-service-status\` does not exist in 0.4.0 (see DEFECTS.md), so this is not a second authority: the
  // words are \`ServiceStateView\`'s own (\`status/endpoint/code/reason/probe\`), and nothing is derived from them.
  var engineService = null;
  // THE ROW'S TEXT IS BOUNDED (adversarial fix): the endpoint comes from the operator's file and the guide bounds no length, so
  // an over-long one must not paint a value row that pushes every later rendered-HTML read past the host's 1 MB guard.
  var ENGINE_ROW_MAX = 160;
  function engineServiceText() {
    if (engineService === null || typeof engineService !== 'object') return 'state: (not heard yet)';
    var view = engineService.state !== null && typeof engineService.state === 'object' ? engineService.state : {};
    var words = 'state: ' + String(view.status ?? 'unknown');
    if (typeof view.probe === 'string' && view.probe !== '') words += ' · probe: ' + view.probe;
    if (typeof view.endpoint === 'string' && view.endpoint !== '') words += ' · ' + view.endpoint;
    if (typeof view.reason === 'string' && view.reason !== '') words += ' · ' + view.reason;
    if (typeof view.code === 'number') words += ' · exit ' + String(view.code);
    return words.length > ENGINE_ROW_MAX ? words.slice(0, ENGINE_ROW_MAX) + '…' : words;
  }
  function paintEngineServiceGroup(tree, api) {
    var held = tree && api ? { tree: tree, api: api } : null;
    if (held === null) {
      try {
        var paneHandle = app.node({ kind: 'pane', module: 'astrographer-shell', template: 'pane-settings', nodeId: 'settings-list' });
        if (paneHandle !== null && paneHandle !== undefined) held = { tree: paneHandle.tree, api: paneHandle.clientAPI };
      } catch (error) { held = null; }
    }
    if (held === null && runtime) held = { tree: runtime.tree, api: runtime.api };
    if (held === null) return { status: 'deferred' };
    var context = held;
    function applyAuthored(id, prop, value) {
      var node = byId(context.tree, id);
      if (!node) return false;
      try { context.api.apply(node.id, [{ targetProp: prop, mode: 'replace', value: value }]); return true; } catch (error) { return false; }
    }
    var status = engineService !== null && typeof engineService === 'object' && engineService.state !== null && typeof engineService.state === 'object' ? String(engineService.state.status ?? 'unknown') : 'unknown';
    var painted = applyAuthored('settings-engine-service', 'props.data-state', status);
    if (applyAuthored('settings-engine-service-value', 'content', engineServiceText())) painted = true;
    return { status: painted ? 'painted' : 'deferred' };
  }
  // **THE ROW LISTENS; THE DECLARING MODULE PUBLISHES** (adversarial fix, corrected by a MEASURED one): the module emits its
  // snapshot at activation AND once more shortly after (its activation can precede this half's subscription), and it re-emits on
  // every host service-* event. An ASK from here was the first shape and it was WRONG: each ask is a module event, the host
  // re-emits its render events on every one, and the display battery's idle-paint row measured the extra turn (the resize's own
  // write no longer changed the stage style). No ask, two publishes.
  try {
    app.events.on('module:astrographer-gnosis.gnosis-service-state', function (event) {
      engineService = event && event.data ? event.data : null;
      try { paintEngineServiceGroup(null, null); } catch (error) { app.log('service-state', 'paint threw: ' + String(error)); }
    });
  } catch (error) { app.log('service-state', 'subscription refused: ' + String(error)); }

  // ---- THE POLICY GROUP (§10.1): the two knobs, authored once, painted in place ------------------------------------
  // THE STATE IS THE RECORD'S. The two head rows state their knob and its value (\`data-value\`, so an agent reading the graph
  // sees the same words the value row shows), each option carries \`is-selected\` when its value stands, and the value row
  // names both knobs. A press writes the family (this module is its one writer) and the SAME paint follows.
  var POLICY_KNOBS = [
    { knob: 'requireSession', row: 'settings-policy-require-session', values: ['true', 'false'], labels: { true: 'on', false: 'off' } },
    { knob: 'agentMayApprove', row: 'settings-policy-agent-approval', values: ['deny', 'propose', 'direct'], labels: { deny: 'deny', propose: 'propose', direct: 'direct' } },
    { knob: 'engine', row: 'settings-policy-engine', values: ['required', 'optional'], labels: { required: 'required', optional: 'optional' } },
  ];
  function policyOptionId(knob, value) {
    if (knob === 'requireSession') return 'settings-policy-require-session-' + (value === true || value === 'true' ? 'on' : 'off');
    if (knob === 'engine') return 'settings-policy-engine-' + String(value);
    return 'settings-policy-agent-approval-' + String(value);
  }
  function paintPolicyGroup(tree, api) {
    var held = tree && api ? { tree: tree, api: api } : null;
    if (held === null) {
      try {
        var paneHandle = app.node({ kind: 'pane', module: 'astrographer-shell', template: 'pane-settings', nodeId: 'settings-list' });
        if (paneHandle !== null && paneHandle !== undefined) held = { tree: paneHandle.tree, api: paneHandle.clientAPI };
      } catch (error) { held = null; }
    }
    if (held === null && runtime) held = { tree: runtime.tree, api: runtime.api };
    if (held === null) return { status: 'deferred' };
    var context = held;
    function applyAuthored(id, prop, value) {
      var node = byId(context.tree, id);
      if (!node) return false;
      try { context.api.apply(node.id, [{ targetProp: prop, mode: 'replace', value: value }]); return true; } catch (error) { return false; }
    }
    var painted = false;
    var policy = workspaceSettings.policy;
    for (var i = 0; i < POLICY_KNOBS.length; i++) {
      var spec = POLICY_KNOBS[i];
      var standing = spec.knob === 'requireSession' ? (policy.requireSession === true ? 'true' : 'false') : (spec.knob === 'engine' ? String(policy.engine) : String(policy.agentMayApprove));
      if (applyAuthored(spec.row, 'props.data-value', standing)) painted = true;
      for (var v = 0; v < spec.values.length; v++) {
        var classes = spec.values[v] === standing
          ? ['btn', 'settings-policy-option', 'is-selected']
          : ['btn', 'settings-policy-option'];
        if (applyAuthored(policyOptionId(spec.knob, spec.values[v]), 'css.classes', classes)) painted = true;
      }
    }
    if (applyAuthored('settings-policy-value', 'content', 'session: ' + (policy.requireSession ? 'required' : 'optional') + ' · agent: ' + String(policy.agentMayApprove))) painted = true;
    return { status: painted ? 'painted' : 'deferred' };
  }
  function paintSettings(tree, api) {
    var answer = renderForest(SETTINGS_STATUS_SPACE, [
      { type: 'div', css: { id: 'settings-pane-status', classes: ['hint'], style: { whiteSpace: 'pre-wrap' } }, props: { id: 'settings-pane-status' }, content: 'topK ' + String(workspaceSettings.topK) + ' · default ' + (workspaceSettings.defaultDocumentId === '' ? 'none' : workspaceSettings.defaultDocumentId) + ' · mode ' + workspaceSettings.stageMode },
    ]);
    // **A PAINT THAT RACES THE AUTHORED GROUP RE-RUNS THE PAINT, BOUNDED** (FR-23 §3): the status space is an authored
    // DESCENDANT of the declared body, so a paint issued before this module's own pane contribution stands answers
    // render-target-unknown. The retry calls THIS FUNCTION again — it re-reads workspaceSettings at its own turn — because a
    // retry that re-mounted a captured forest was measured landing STALE text (the boot seed's retry overwrote the record's
    // paint with 'mode read'). Bounded at four, and any accepted paint clears the count.
    if (answer && answer.status === 'refused' && answer.reason === 'render-target-unknown' && settingsRepaints < 4) {
      settingsRepaints = settingsRepaints + 1;
      try { setTimeout(function () { paintSettings(); }, 150 * settingsRepaints); } catch (error) { /* no timer: the next paint settles */ }
    } else if (answer && answer.status !== 'refused') settingsRepaints = 0;
    // THE MODE GROUP PAINTS WITH EVERY SETTINGS PAINT (S1): the value row and the selected option are the RECORD's answer, so
    // a mode change (from this pane, from the stage's request, or from the agent's write) can never leave the pane naming a
    // value the family does not hold.
    paintStageModeGroup(tree, api);
    // §10.1's group paints on the same rule: the two knobs' \`is-selected\` and the value row follow the RECORD, whoever wrote it.
    paintPolicyGroup(tree, api);
    // D's row paints on the same rule: the engine's service state is the SUPERVISOR's answer, cached as it was heard.
    paintEngineServiceGroup(tree, api);
  }
  function writeWorkspaceSettings(done) {
    try {
      // **THE RECORD IS READ AT THE WRITE (adversarial fix, this pass)**: composed from the cached copy, a write raced a concurrent
      // change (an agent's or the operator's) and silently REVERTED it — with no audit row, because the value it restored matched
      // what the delivery had already observed. ApplyPolicy has always read first; this writer now does the same.
      // THIS PRESS OWNS topK AND defaultDocumentId (the caller set them); every OTHER member is refreshed from the record,
      // so a concurrent write is carried rather than reverted — and the value this press is FOR is never overwritten by the read.
      var pending = { topK: workspaceSettings.topK, defaultDocumentId: workspaceSettings.defaultDocumentId };
      app.store.readTiered(['workspace']).then(function (node) {
        var held = node === undefined || node === null ? workspaceSettings : readWorkspaceSettings(node);
        workspaceSettings = { topK: pending.topK, defaultDocumentId: pending.defaultDocumentId, stageMode: held.stageMode, policy: held.policy };
        topK = pending.topK;
        return app.store.write(['workspace'], 'file', {
          topK: pending.topK,
          defaultDocumentId: pending.defaultDocumentId,
          stageMode: held.stageMode,
          policy: policyRecordOf(held.policy),
        });
      }).then(function (answer) {
        if (answer && answer.status === 'refused') { done(false, answer.message || answer.reason || 'refused'); return; }
        done(true, '');
      }).catch(function (error) { done(false, error && error.message ? error.message : String(error)); });
    } catch (error) { done(false, String(error)); }
  }
  function ensureWorkspace() {
    // The family's REPAIR owns existence: the host's repair writes the memberless seed and this
    // shape's repair fills the default at the registration instant. The client only reads it; if
    // the read races the repair, the same default stands in memory.
    try {
      app.store.readTiered(['workspace']).then(function (node) {
        workspaceSettings = readWorkspaceSettings(node);
        topK = workspaceSettings.topK;
        paintSettings();
        if (runtime) renderSearch();
        // **THE RECORD'S OWN READ IS THE BOOT OPEN'S SECOND DEPENDENCY (D-70, D-77)**: this is the read that answers
        // 'defaultDocumentId', so ITS COMPLETION runs the assessment directly — a slow realm read is a delay, not a missed
        // open, and a record that lands after the boot concluded still opens its document.
        bootOpenRead('workspace', 'answered');
      }).catch(function (error) {
        app.log('workspace', 'settings read failed: ' + (error && error.message ? error.message : String(error)));
        bootOpenRead('workspace', 'refused: ' + (error && error.message ? error.message : String(error)));
      });
    } catch (error) {
      app.log('workspace', 'settings read threw: ' + (error && error.message ? error.message : String(error)));
      bootOpenRead('workspace', 'refused: ' + String(error && error.message ? error.message : error));
    }
  }
  function writeWorkspace(limited, done) {
    try {
      // **A TOP-K WRITE CARRIES THE RECORD'S OTHER MEMBERS** (§10.1): the family root is written WHOLE, so a write that named
      // only 'topK' would drop the mode and the policy — and a dropped policy is a policy the approval module cannot read
      // (policy-unavailable). **AND IT READS THE RECORD AT THE WRITE** (adversarial fix, this pass): composed from the cached
      // copy, a write raced a concurrent change and silently reverted it with no audit row.
      app.store.readTiered(['workspace']).then(function (node) {
        var held = node === undefined || node === null ? workspaceSettings : readWorkspaceSettings(node);
        workspaceSettings = held;
        topK = held.topK;
        return app.store.write(['workspace'], 'file', {
          topK: limited,
          defaultDocumentId: workspaceSettings.defaultDocumentId,
          stageMode: workspaceSettings.stageMode,
          policy: policyRecordOf(workspaceSettings.policy),
        });
      }).then(function (answer) {
        if (answer && answer.status === 'refused') { done(false, answer.message || answer.reason || 'refused'); return; }
        done(true, '');
      }).catch(function (error) { done(false, error && error.message ? error.message : String(error)); });
    } catch (error) { done(false, String(error)); }
  }

  // **THE DOCUMENT FOREST AND ITS PAINT RETIRE (U7a, D-71)**: 'hideDiff'/'stageEditorFocused'/'docPageId'/'stageForestFor'/
  // 'stageForest'/'authorStage'/'renderStage' authored and repainted the shell's own document page (title, summary, mode
  // line, read view, markdown textarea, rich contenteditable, diff, status). The stage module owns that page and its forest;
  // the shell's remaining stage work is the SEARCH page (its own, below) and the landing's visibility.
  // Set while a render-event paint runs. The paint must not emit onRender: every module event
  // makes the host re-emit the pane/stage render events (D-461), so a paint that emitted would
  // re-enter its own render event forever.
  var painting = false;

  // **THE SHELL PAINTS ITS TWO PANES AND ITS SEARCH PAGE ONLY (U7b)**: 'renderAll'/'renderForOpen' also painted the tree, the
  // cross-links and the history line — panes this module no longer declares. An open now paints NOTHING here: the corpus
  // module adopts the shell's 'document-open' (its current marker, its cross-links, its history status) and the stage module
  // paints the document page, each from its own model.

  // The host re-emits the pane/stage render event after every module-namespaced event
  // (D-461/CH-198). The event carries a portable descriptor; app.node(descriptor) resolves it to
  // the LIVE handle for this module's own pane/stage in the CURRENT renderer. That is the paint
  // turn: the model changed on corpus-changed, and these handlers write the rendered result.
  // **THE STAGE RENDER EVENT NO LONGER DRIVES A SHELL PAINT (U7a)**: the shell kept the last stage descriptor so it could
  // repaint its own page from the event. It has none to repaint; the stage module re-settles its surfaces from the same
  // event on its own side (D-60/D-63), which is where the paint belongs.
  function paintFromEvent(event, paint) {
    if (!event || !event.data) return;
    var live = app.node(event.data);
    if (!live) return;
    painting = true;
    try { paint(live.tree, live.clientAPI); } catch (error) { /* the host contains; keep the turn */ } finally { painting = false; }
  }

  function onPaneRendered(event) {
    probeStep('onPaneRendered');
    // THE FIRST COMPOSITION IS THE BOOT PAINT: the host reports the pane it applied, so the space exists and a paint lands.
    // Once the model has a paint (panesPainted), painting from here would author again - a loop - so it is once only.
    if (!panesPainted && event && event.data) {
      // THE BOOT PAINT KEEPS THE HANDLE (S1): the composed pane's own tree/api paints the authored mode rows in place, so the
      // value row names the record at first composition instead of waiting for the next store turn.
      var live = app.node(event.data);
      paintModelPanels(live ? live.tree : null, live ? live.clientAPI : null);
    }
  }

  function onStageRendered(event) {
    probeStep('onStageRendered');
    // **THE STAGE RENDER EVENT IS NOT A BOOT-OPEN DEPENDENCY (D-77)**: it drove a re-arm of the old poll, but a render
    // says nothing about the records the open waits for (the corpus list, the workspace record, the session record) — those
    // re-arm it from their own completions, which is the one place the answer can change. There is no shell document page
    // to repaint either (it belongs to the stage module, which re-settles its own surfaces from the same event).
    // THE BOOT PAINT: the hydration finished before any handle stood, so the deferred paint rides the FIRST stage render
    // event — resolved through the event's own descriptor. The pending flag makes it once.
    if (pending && event && event.data) {
      var boot = app.node(event.data);
      if (boot) { runtime = { tree: boot.tree, api: boot.clientAPI }; pending = false; paintModelPanels(runtime.tree, runtime.api); }
    }
  }

  // The realm registers these once. The host keeps a standing module's event surface across the
  // ready-handshake registration re-send (D-462/CH-199, FR-15), so no re-subscribe workaround is
  // needed; a changed client source or a withdrawal is the only thing that clears it.
  // THE PROBE HOOK: the perf probes stamp which module step is running so a flush observed on the
  // runtime's side can be attributed to it. Absent (window.__astroSteps is not an array) it costs one
  // type check; present, one push. Never a render path of its own.
  function probeStep(name) {
    try {
      if (typeof window !== 'undefined' && window !== null && Array.isArray(window.__astroSteps)) window.__astroSteps.push({ name: name, at: performance.now() });
    } catch (error) { /* the probe is absent */ }
  }
  app.events.on('module:astrographer-shell.pane-rendered', onPaneRendered);
  app.events.on('module:astrographer-shell.stage-rendered', onStageRendered);
  // **THE CORPUS IS THE CORPUS MODULE'S EVENT** (the review's §4: 'ctx.call' never leaves the caller's module, so the
  // document records this module mirrors for the open's payload and the search's fallback arrive on the module bus). The
  // payload is unchanged — the whole corpus on the initial load and a delta per mutation — but this module reads NEITHER the
  // journal rows it also carries (U7b: the history pane is the corpus module's) nor any pane it no longer declares.
  app.events.on('module:astrographer-corpus.corpus-changed', onCorpusChanged);

  // ---- THE CROSS-MODULE ROUTES (see the header): the shell asks, the owning module answers --------------------------
  // SAVE: the shell's editor owns no corpus record, so the write is a REQUEST the corpus module performs with ITS own tool.
  // The request carries an id and the reply names it, so a slow answer can never be painted as the newest one.
  var SEARCH_ANSWER = 'module:astrographer-retrieval.search-answer';
  var SAVE_RESULT = 'module:astrographer-corpus.save-result';
  var saveSeq = 0;
  var saves = {};
  function requestSave(documentId, body, html) {
    saveSeq += 1;
    var requestId = saveSeq;
    saves[requestId] = { documentId: documentId, body: body };
    try {
      app.events.emit('save', { requestId: requestId, documentId: documentId, body: body, html: html === undefined ? '' : html });
    } catch (error) {
      app.log('save', 'emit threw: ' + String(error));
    }
    return requestId;
  }
  app.events.on(SAVE_RESULT, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.requestId !== 'number') return;
    var asked = saves[data.requestId];
    if (asked === undefined) return;
    delete saves[data.requestId];
    asked.stored = data.status === 'applied';
    asked.reason = typeof data.reason === 'string' ? data.reason : '';
    // **NO STATUS NODE ON A PAGE THIS MODULE DOES NOT OWN (U7a)**: the shell's 'stage-status' retired with its page, so the
    // outcome is the LOG (the corpus module's own refusal names itself there) — an operator-visible status line belongs to
    // the surface's owner, and the stage's own status line reports the paint it performed.
    if (asked.stored !== true) app.log('save', 'refused for ' + asked.documentId + ': ' + (asked.reason === '' ? 'not-applied' : asked.reason));
  });
  // THE SEARCH ANSWER: the retrieval module ran the query through its own tool and reports the whole answer (the rows, the
  // assembled grounding set, the line map, the trace, the blocked names and the per-store contexts) — the same value the
  // app read from its own copy, so every surface below paints from one shape.
  app.events.on(SEARCH_ANSWER, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || data.requestId !== searchSeq) return;
    var raw = data.answer || null;
    var answer = raw && raw.status === 'answered' ? raw.value : null;
    if (answer && Array.isArray(answer.results)) {
      searchResults = answer.results;
      searchTotal = typeof answer.total === 'number' ? answer.total : searchResults.length;
      searchContext = Array.isArray(answer.context) ? answer.context : [];
      searchRanges = answer.lineMap && Array.isArray(answer.lineMap.ranges) ? answer.lineMap.ranges : [];
      searchMarkdown = typeof answer.markdown === 'string' ? answer.markdown : '';
      searchTrace = Array.isArray(answer.trace) ? answer.trace : [];
      searchBlocked = Array.isArray(answer.blockedBy) ? answer.blockedBy : [];
      searchStores = Array.isArray(answer.storeContexts) ? answer.storeContexts : [];
      searchStoreError = '';
    } else {
      searchResults = null;
      searchTotal = 0;
      searchContext = [];
      searchRanges = [];
      searchMarkdown = '';
      searchTrace = [];
      searchBlocked = [];
      searchStores = [];
      // An addressed store that cannot answer says so ON THE PANE (never an empty list pretending to be a result): the
      // refusal is the retrieval module's own answer ('{status:'refused', reason}'), named with its reason.
      searchStoreError = raw && raw.status === 'refused' ? 'search: ' + String(raw.reason || 'refused') : '';
    }
    renderSearch();
    // THE OPEN SEARCH TAB REPAINTS WITH EVERY QUERY: it is authored on the declared page, so it can be painted while
    // hidden — otherwise an operator who leaves the tab open reads the PREVIOUS query's rows until they re-open it.
    paintSearchTab();
  });
  // ---- THE DISPLAY STATE THE STAGE REPORTS (the review's U6 flag) -----------------------------------------------
  // The session record holds the STAGE's display state, and the stage's page is not this module's to read: the stage reports
  // the caret/scroll it painted ('stage-handoff') and the editors report the caret the operator left ('editor-changed'), so
  // the shell stays the ONE writer of 'session.display' without touching another module's DOM.
  // THE RECORD IS WRITTEN, NOT ONLY HELD: a reported caret/scroll is persisted to the session family on a trailing timer (the
  // editors report per keystroke; a write per keystroke would be a store turn per keystroke), so a restart restores what the
  // surface last reported.
  var displayWriteTimer = null;
  function noteDisplay(documentId, caret, scroll) {
    if (typeof documentId !== 'string' || documentId === '') return;
    if (typeof caret !== 'number' || !isFinite(caret) || caret < 0) return;
    var held = displayState[documentId] || { caret: 0, scroll: 0 };
    var nextScroll = typeof scroll === 'number' && isFinite(scroll) && scroll >= 0 ? Math.round(scroll) : Math.round(Number(held.scroll) || 0);
    var next = { caret: Math.floor(caret), scroll: nextScroll };
    var unchanged = held.caret === next.caret && held.scroll === next.scroll;
    displayState[documentId] = next;
    if (unchanged) return;
    try {
      if (displayWriteTimer !== null) clearTimeout(displayWriteTimer);
      displayWriteTimer = setTimeout(function () { displayWriteTimer = null; persistSession(); }, 400);
    } catch (error) { /* the timer is best effort */ }
  }
  app.events.on('module:provident-stage.stage-handoff', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    noteDisplay(data.documentId, data.caret, undefined);
  });
  // **THE RECORD'S CONTENT WRITER, DRIVEN BY THE SURFACE'S OWNER (U7a)**: the shell no longer has an editor to read, so the
  // module that OWNS the surface reports the change ('editor-changed' carries text for the markdown arm, html beside it for
  // the html arm, plus the caret/scroll it just painted). The shell — the writer the corpus module's save route answers —
  // requests the write from that report, exactly as it did from its own textarea. A report that matches what the shell
  // already holds (the page's own paint on open, a repaint, the echo of our write) requests NOTHING.
  app.events.on('module:provident-editor-markdown.editor-changed', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    noteDisplay(data.documentId, data.caret, data.scroll);
    if (typeof data.text === 'string') noteContent(data.documentId, data.text, '');
  });
  app.events.on('module:provident-editor-html.editor-changed', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    noteDisplay(data.documentId, data.caret, data.scroll);
    // **AN ADOPTION IS NOT AN EDIT (D-95)**: a set the STAGE handed the html editor comes back as adopted:true — it is the
    // routing's reflection (for a MARKDOWN document the html arm is the UP-CONVERSION of its text), so it requests NO record
    // write. The record already holds the document; writing the conversion would change the document's FORMAT (the record's
    // html) and re-route its read arm after a mere visit to the rich surface. The operator's own doors report
    // adopted:false and DO write. The display record above still follows the report, because the position is real.
    if (data.adopted === true) return;
    if (typeof data.html === 'string') noteContent(data.documentId, typeof data.text === 'string' ? data.text : '', data.html);
  });

  // ---- THE DOCUMENT ROUTE (U7a): THE SHELL NAMES THE DOCUMENT, THE STAGE MODULE OWNS THE PAGE ----------------------
  // THE EVENT OUT is the whole crossing: 'module:astrographer-shell.document-open' carries the document's record (this
  // mirror is the corpus module's own data), the mode the workspace setting holds and the caret/scroll the session record
  // holds. The stage adopts it on the same path its own 'stage_show {page:'document'}' uses, so an operator's open and an
  // agent's open are ONE owner, one paint and one receipt. No cross-module call is made (the review's §4).
  function announceDocumentOpen(doc) {
    if (doc === null || doc === undefined) return false;
    var held = displayState[doc.id] || { caret: 0, scroll: 0 };
    try {
      app.events.emit('document-open', {
        documentId: doc.id,
        title: doc.title,
        summary: doc.summary || '',
        body: doc.body || '',
        html: doc.html || '',
        // THE MODE IS THE SETTING'S (the shell is the 'workspace' family's one writer, so it is the authority here too): the
        // page lands in the saved mode instead of waiting for the module's own setting read to answer (D-70's mode race).
        mode: workspaceSettings.stageMode,
        caret: typeof held.caret === 'number' && isFinite(held.caret) ? Math.max(0, Math.floor(held.caret)) : 0,
        scroll: typeof held.scroll === 'number' && isFinite(held.scroll) ? Math.max(0, Math.round(held.scroll)) : 0,
        source: 'shell',
      }, { quiet: true });
      return true;
    } catch (error) { app.log('document-open', 'emit threw: ' + String(error)); return false; }
  }
  // **THE CONTENT THE SHELL HAS SEEN, PER DOCUMENT**: the dedupe that makes the editors' reports a RECORD WRITE only when the
  // document actually changed. An open seeds it with the corpus record, so the page's own first paint writes nothing.
  function rememberContent(documentId, body, html) {
    lastContent[documentId] = { body: typeof body === 'string' ? body : '', html: typeof html === 'string' ? html : '' };
  }
  function noteContent(documentId, body, html) {
    if (typeof documentId !== 'string' || documentId === '') return;
    var next = { body: typeof body === 'string' ? body : '', html: typeof html === 'string' ? html : '' };
    var held = lastContent[documentId] || null;
    if (held !== null && held.body === next.body && held.html === next.html) return;
    lastContent[documentId] = next;
    // THE MIRROR FOLLOWS THE REPORT: the shell's 'docs' model is its own copy of the corpus module's record, so the tree, the
    // search and the next open read what the operator just wrote (the corpus event confirms the same value a turn later).
    var doc = docById(documentId);
    if (doc !== null) { doc.body = next.body; if (next.html !== '') doc.html = next.html; }
    if (current !== null && current.id === documentId) { current.body = next.body; if (next.html !== '') current.html = next.html; }
    scheduleContentSave(documentId);
  }
  // **A TRAILING WRITE, NOT A WRITE PER KEYSTROKE**: the editors report per change; the corpus module pays a tool turn for
  // each save and emits 'corpus-changed' for it, so the write is coalesced (the same discipline as the display record's).
  var contentSaveTimer = null;
  var contentSaveId = '';
  function scheduleContentSave(documentId) {
    contentSaveId = documentId;
    try {
      if (contentSaveTimer !== null) clearTimeout(contentSaveTimer);
      contentSaveTimer = setTimeout(function () {
        contentSaveTimer = null;
        var id = contentSaveId;
        var held = lastContent[id];
        if (id === '' || held === undefined) return;
        requestSave(id, held.body, held.html);
      }, 250);
    } catch (error) { /* the timer is best effort */ }
  }
  // **THE BOOT OPEN IS RE-ARMED BY THE READS IT WAITS FOR, NOT BY A BUDGET (D-70, D-77)**. The gate it replaces was a
  // bounded WALL-CLOCK poll (300 ms × 100 from the first arm): a 'workspace' record that landed after the budget was
  // never opened — the poll had already concluded — and the surface stayed on the landing page for the rest of the run
  // with no line saying why. The boot open has exactly THREE dependencies, and each one's COMPLETION re-runs the
  // assessment directly (a promise continuation, never a timer):
  //
  //   (1) THE CORPUS EVENT ('module:astrographer-corpus.corpus-changed') — the MIRROR 'docById' answers from. 'docs' starts
  //       as this module's authored seed, and opening the persisted document from the seed paints (and then WRITES) the
  //       seed's body over the operator's stored text, so the first corpus event is the readiness signal for the BODY.
  //   (2) THE WORKSPACE RECORD'S READ — 'defaultDocumentId' (the persisted default), or the SAME read re-run by the store
  //       listener when another writer (the agent's data route) lands it later (D-470).
  //   (3) THE SESSION RECORD'S READ — 'current', the last document the operator had open, which OUTRANKS the default.
  //
  // The DECISION waits for (2) and (3) to SETTLE (answered or refused — a refusal is an answer) before it opens anything,
  // so the session's precedence is a fact rather than a race. The TIMER BELOW IS THE SLOW PATH ONLY, and it covers the two
  // cases a completion cannot: a read that never settles, and a named id the corpus has not delivered YET (a later delta
  // may). It is bounded (BOOT_OPEN_BUDGET_MS) and it names what it waited for when it gives up.
  //
  // GIVING UP IS NOT FINAL: it stops the timers (no infinite retry) and logs the reason, but a read completing afterwards is
  // NEW INFORMATION and revives the assessment — so a record that lands after the boot concluded still opens its document.
  // 'bootOpened' (a document actually opened) is the only terminal state.
  var BOOT_OPEN_BUDGET_MS = 30000;
  var BOOT_OPEN_RETRY_MS = 300;
  // THE SLOW PATH: the ONLY timer in this path. It is armed while something is still owed, never as the primary gate.
  function bootOpenSlow() {
    if (bootOpened || bootOpenSettled) return;
    if (bootOpenUntil === 0) bootOpenUntil = Date.now() + BOOT_OPEN_BUDGET_MS;
    if (bootOpenTimer !== null) return;
    try {
      // THE TIMER'S OWN CALLBACK CLEARS ITS OWN POINTER: the assessment is ALSO called directly by every read's completion,
      // and a direct call must not forget a timer that is still armed (that leak is a second wake-up, not a second open).
      bootOpenTimer = setTimeout(function () { bootOpenTimer = null; bootOpenAttempt(); }, BOOT_OPEN_RETRY_MS);
    } catch (error) { bootOpenTimer = null; }
  }
  function bootOpenDisarm() {
    if (bootOpenTimer !== null) { try { clearTimeout(bootOpenTimer); } catch (error) { /* the timer is best effort */ } bootOpenTimer = null; }
  }
  // THE ONE ASSESSMENT. Called DIRECTLY by each dependency's completion (the primary path) and by the slow-path timer.
  function bootOpenAttempt() {
    if (bootOpened) return;
    if (current !== null) { bootOpened = true; bootOpenDisarm(); return; }
    if (bootOpenSettled) return;
    bootOpenTries += 1;
    // THE IDS THE READS NAMED: the session's last open first, then the persisted default. Read from the SETTLED reads only,
    // so an unanswered read cannot be mistaken for 'the record names nothing'.
    var saved = bootReads.session === 'answered' && sessionCurrentId !== null ? sessionCurrentId : null;
    var fallback = bootReads.workspace === 'answered' ? workspaceSettings.defaultDocumentId : '';
    var owed = [];
    if (bootReads.workspace === 'pending') owed.push('the workspace record read');
    if (bootReads.session === 'pending') owed.push('the session record read');
    var expired = bootOpenExpired();
    // **THE DECISION WAITS FOR BOTH RECORDS' ANSWERS**: the session's last open OUTRANKS the persisted default, so opening
    // the default while the session read is still in flight could open the wrong document and then call the boot done.
    // THE SLOW PATH'S EXPIRY IS THE ESCAPE: a read that never answers must not cost the operator the document that IS
    // readable, so past the budget the settled reads alone decide.
    if (owed.length === 0 || expired) {
      if (corpusReady === true) {
        if (saved !== null && docById(saved) !== null) { bootOpenFire(saved); return; }
        if (fallback !== '' && docById(fallback) !== null) { bootOpenFire(fallback); return; }
      }
    }
    // (1) A READ IS STILL OUTSTANDING: the boot has no full answer to act on. The completion re-runs this directly; the
    // timer below only keeps the case where one never answers from hanging the boot silently.
    if (owed.length > 0) {
      if (expired) bootOpenGiveUp('still waiting on ' + owed.join(' + ') + ' after ' + BOOT_OPEN_BUDGET_MS + 'ms');
      else bootOpenSlow();
      return;
    }
    // (2) BOTH READS SETTLED AND NOTHING IS NAMED: the record is absent or empty, or its read was refused. That is a
    // CONCLUSION, not a miss — it settles at once and says why (a 30 s wait would name nothing an operator could act on).
    var named = saved !== null ? saved : (fallback !== '' ? fallback : null);
    if (named === null) { bootOpenGiveUp(bootOpenWhy()); return; }
    // (3) NAMED BUT NOT READABLE YET: the corpus list has not landed, or it does not hold the id yet and a delta may
    // deliver it. That IS the slow path, and it is bounded.
    if (expired) bootOpenGiveUp('the corpus never made ' + named + ' readable');
    else bootOpenSlow();
  }
  function bootOpenFire(id) {
    bootOpened = true;
    bootOpenSettled = false;
    bootOpenDisarm();
    app.log('boot-open', 'opening ' + id + ' after ' + bootOpenTries + ' attempt(s)');
    openDocument(id);
  }
  function bootOpenExpired() {
    if (bootOpenUntil === 0) bootOpenUntil = Date.now() + BOOT_OPEN_BUDGET_MS;
    return Date.now() > bootOpenUntil;
  }
  // THE GIVE-UP NAMES ITS REASON (D-77's no-flake arm): timers stop, and 'bootOpenSettled' keeps them stopped until a READ
  // completes (which is a new fact, not a retry). The reason is composed from the reads' own outcomes, so a refused read is
  // reported as refused instead of as an empty record.
  function bootOpenGiveUp(reason) {
    bootOpenSettled = true;
    bootOpenDisarm();
    app.log('boot-open', 'gave up after ' + bootOpenTries + ' attempt(s): ' + reason);
  }
  function bootOpenWhy() {
    var parts = [];
    if (bootReads.workspace === 'pending') parts.push('the workspace record read never answered');
    else if (bootReads.workspace.indexOf('refused') === 0) parts.push('the workspace record read was ' + bootReads.workspace);
    else parts.push('the workspace record names no default document');
    if (bootReads.session === 'pending') parts.push('the session record read never answered');
    else if (bootReads.session.indexOf('refused') === 0) parts.push('the session record read was ' + bootReads.session);
    else parts.push('the session record names no last document');
    return 'nothing to open: ' + parts.join(', ');
  }
  // **THE ASSESSMENT RUNS OFF THE TRIGGER'S OWN TURN** (measured): an OPEN delivered synchronously inside a store read's
  // continuation (or inside an event delivery) puts the STAGE's tab turn in the middle of the host's own store turn, and the
  // host then settles its landing row over the page — stage-doc authored and correct, and 'display:none' a beat later with
  // nothing left to re-focus it. One promise hop is the whole fix: it is the SAME job, in the same turn's microtask queue,
  // with NO timer and NO delay (the timer below stays the slow path's, and only the slow path's).
  function bootOpenAssess() {
    Promise.resolve().then(function () { bootOpenAttempt(); });
  }
  // A READ COMPLETED: the PRIMARY signal. It records the outcome ('answered' / 'refused: <why>'), REVIVES a concluded
  // assessment (a late record is a new fact) and re-runs the assessment on this same turn — no timer is involved.
  function bootOpenRead(readName, outcome) {
    bootReads[readName] = outcome;
    bootOpenSettled = false;
    bootOpenUntil = 0;
    bootOpenAssess();
  }
  // THE CORPUS LIST ARRIVED (or a delta did): readiness for the BODY. A concluded assessment is revived only when an id is
  // NAMED (otherwise the same conclusion would be re-logged for every delta of an empty record).
  function bootOpenCorpus() {
    corpusReady = true;
    if (bootOpened) return;
    var saved = bootReads.session === 'answered' && sessionCurrentId !== null ? sessionCurrentId : null;
    var fallback = bootReads.workspace === 'answered' ? workspaceSettings.defaultDocumentId : '';
    if (bootOpenSettled && saved === null && fallback === '') return;
    bootOpenSettled = false;
    bootOpenUntil = 0;
    bootOpenAssess();
  }

  // ---- THE MODE ROUTE (U6c): the STAGE requests, the SHELL writes — ONE writer per family --------------------------
  // 'workspace' is this module's family, so the stage's mode change cannot be a write there ('store-foreign' by name): it is
  // a REQUEST on the bus ('module:provident-stage.mode-request {documentId, mode, requester}') and this module — the
  // family's OWNER — validates the mode, READS the record, CARRIES the members the mode does not own (topK, the default
  // document) and writes 'stageMode'. It then answers ('module:astrographer-shell.mode-applied {mode, ok, reason?}') with
  // the store's own verdict: 'ok:false' names the store's message, and the stage keeps the mode it had. The request is
  // handled OFF the delivery (a realm store turn inside an event delivery is the listener's own rule, §4.1).
  // **S1: THE SETTINGS PANE'S THREE OPTIONS RUN THE SAME APPLY.** They are this module's OWN controls, so they have no bus
  // hop to make: their handler calls applyStageMode DIRECTLY — the same function the request handler calls. That is the
  // fewest new names (zero new events, zero new modules), and it keeps the family's one-writer rule intact: the same module
  // reads, validates, writes and announces, so a mode change cannot arrive from two places with two behaviours. The stage
  // still adopts the answer from mode-applied exactly as it does for its own request.
  var MODE_REQUEST = 'module:provident-stage.mode-request';
  function answerMode(ok, mode, reason) {
    var payload = { mode: mode, ok: ok === true };
    if (ok !== true) payload.reason = String(reason === undefined || reason === null || reason === '' ? 'refused' : reason);
    try { app.events.emit('mode-applied', payload, { quiet: true }); }
    catch (error) { app.log('mode', 'apply emit threw: ' + String(error)); }
  }
  function applyStageMode(asked, done) {
    var finish = typeof done === 'function' ? done : function () {};
    // THE MODE DOMAIN IS VALIDATED HERE, ONCE (the writer): a request that names no legal mode is refused by name and the
    // standing setting mode is answered, so the requester never adopts a mode the record does not hold.
    if (asked !== 'read' && asked !== 'markdown' && asked !== 'rich') {
      answerMode(false, workspaceSettings.stageMode, 'mode-invalid: ' + JSON.stringify(asked));
      finish(false, 'mode-invalid');
      return;
    }
    Promise.resolve().then(function () {
      return app.store.readTiered(['workspace']);
    }).then(function (node) {
      // READ-THEN-WRITE: the record is read at the turn it is written, so a member another writer just changed (the
      // operator's top-K, the default document) is carried instead of being clobbered by a stale cached value.
      var held = readWorkspaceSettings(node);
      workspaceSettings = held;
      topK = held.topK;
      return app.store.write(['workspace'], 'file', { topK: held.topK, defaultDocumentId: held.defaultDocumentId, stageMode: asked, policy: policyRecordOf(held.policy) });
    }).then(function (write) {
      if (write && write.status === 'refused') {
        // THE STORE'S OWN MESSAGE, VERBATIM: the requester names a refusal it can act on, not a summary of one.
        answerMode(false, workspaceSettings.stageMode, write.message || write.reason || 'refused');
        finish(false, write.message || write.reason || 'refused');
        return;
      }
      workspaceSettings.stageMode = asked;
      try { paintSettings(); } catch (error) { app.log('mode', 'settings paint threw: ' + String(error)); }
      answerMode(true, asked);
      finish(true, '');
    }).catch(function (error) {
      var message = error && error.message ? error.message : String(error);
      answerMode(false, workspaceSettings.stageMode, message);
      finish(false, message);
    });
  }
  app.events.on(MODE_REQUEST, function (event) {
    var data = event && event.data ? event.data : null;
    // '' is the CONTROL'S CYCLE for a requester; the family's owner is the ONE validator, so an out-of-vocabulary ask is
    // forwarded AS ASKED and refused by name (it is never repaired into a legal mode here).
    applyStageMode(data && typeof data.mode === 'string' ? data.mode : '', null);
  });

  // ---- THE APPROVAL POLICY'S TWO DOORS (§10.1): the pane's controls WRITE, the module READS ---------------------------
  // ONE writer, no second route: the pane's option handlers call \`applyPolicy\` directly (this module owns the family, so no bus
  // hop is owed), and an approval-capable module ASKS over the bus (\`module:astrographer-gnosis.policy-request\`) and is answered
  // here from the record. **AN AUDIT ROW ON EVERY CHANGE** is the third hook §10.1 names: the shell emits
  // \`module:astrographer-shell.policy-changed {who, knob, from, to}\` and the CORPUS module (the journal's owner) writes it, so a
  // change cannot be made silently — including the one nobody pressed, an AGENT's own \`provident.data.write\` on the family,
  // which the store listener sees and attributes as \`who:'agent'\`.
  // **THE ASK IS HEARD FROM EVERY MODULE THAT DECIDES ON THE POLICY** (B): the gnosis module asks who may approve; the
  // corpus asks whether the engine leg is required. Both are the same record, so the shell answers both with ONE reply shape.
  var POLICY_REQUESTS = ['module:astrographer-gnosis.policy-request', 'module:astrographer-corpus.policy-request'];
  var POLICY_REPLY = 'policy-reply';
  // The change the shell itself is making right now (so its own write is audited as the OPERATOR's, not the agent's), and the
  // policy the shell last SAW — the difference between the two is what an audit row is made of.
  var policyAttribution = null;
  // **THE BASELINE IS THE FIRST ACCEPTED RECORD, NOT THE COMPILE-TIME DEFAULT (adversarial fix, this pass)**: seeded with the
  // defaults, the first change after a boot over a record persisted at 'optional' moved NOTHING against a required baseline
  // (an INVISIBLE change), while whatever wrote next emitted a PHANTOM required -> optional row for a value nobody had moved.
  // policySeenReady makes the first observation a SILENT baseline.
  var policySeen = { requireSession: true, agentMayApprove: 'propose', engine: 'required' };
  var policySeenReady = false;
  function policyWords(policy) { return 'requireSession:' + (policy.requireSession ? 'true' : 'false') + ' agentMayApprove:' + String(policy.agentMayApprove) + ' engine:' + String(policy.engine); }
  function auditPolicyChange(who, knob, from, to) {
    try { app.events.emit('policy-changed', { who: String(who), knob: String(knob), from: String(from), to: String(to), at: Date.now() }, { quiet: true }); }
    catch (error) { app.log('policy', 'audit emit threw: ' + String(error)); }
  }
  // THE DIFFERENCE THE RECORD'S OWN DELIVERY SHOWS: one row per knob that MOVED, attributed to the operator when this module is
  // the writer and to the agent otherwise. Nothing is emitted when the record's policy equals what was last seen, so a repaint
  // of an unchanged record never invents history.
  // **THE ONE AUDIT DOOR IS THE RECORD'S OWN DELIVERY** (a measured correction: an emit from the write path raced the delivery
  // and produced TWO rows for one press, the first of them naming the wrong \`from\` because the in-memory record had already been
  // advanced). So the apply only MARKS its intent (\`policyAttribution\`), and the row is emitted here, from what the record
  // actually holds, with the previous OBSERVED value as \`from\`. \`policySeen\` advances only when a row is emitted, so a stale
  // read of the old value is a no-op rather than a phantom change.
  function observePolicy(next) {
    var moved = [];
    if (next.requireSession !== policySeen.requireSession) moved.push({ knob: 'approval.requireSession', from: policySeen.requireSession ? 'true' : 'false', to: next.requireSession ? 'true' : 'false' });
    if (next.agentMayApprove !== policySeen.agentMayApprove) moved.push({ knob: 'approval.agentMayApprove', from: String(policySeen.agentMayApprove), to: String(next.agentMayApprove) });
    // **THE ENGINE KNOB IS AUDITED LIKE THE OTHER TWO** (B): a rule the commit refuses on is a rule whose change belongs in the
    // journal, whoever wrote it.
    if (next.engine !== policySeen.engine) moved.push({ knob: 'engine', from: String(policySeen.engine), to: String(next.engine) });
    if (policySeenReady !== true) {
      policySeenReady = true;
      policySeen = { requireSession: next.requireSession, agentMayApprove: next.agentMayApprove, engine: next.engine };
      policyAttribution = null;
      return;
    }
    if (moved.length === 0) return;
    var who = policyAttribution === null ? 'agent' : 'operator';
    policySeen = { requireSession: next.requireSession, agentMayApprove: next.agentMayApprove, engine: next.engine };
    for (var i = 0; i < moved.length; i++) auditPolicyChange(who, moved[i].knob, moved[i].from, moved[i].to);
    policyAttribution = null;
  }
  function applyPolicy(knob, asked) {
    if (knob !== 'requireSession' && knob !== 'agentMayApprove' && knob !== 'engine') return { status: 'refused', reason: 'policy-invalid: unknown knob ' + JSON.stringify(knob) };
    if (knob === 'requireSession' && typeof asked !== 'boolean') return { status: 'refused', reason: "policy-invalid: 'requireSession' must be true or false" };
    if (knob === 'agentMayApprove' && asked !== 'deny' && asked !== 'propose' && asked !== 'direct') return { status: 'refused', reason: "policy-invalid: 'agentMayApprove' must be 'deny', 'propose' or 'direct'" };
    // **THE ENGINE KNOB REFUSES BY NAME TOO** (B): an unknown word here is the corpus's commit rule, so it is not accepted into
    // the record and left for a reader to guess at.
    if (knob === 'engine' && asked !== 'required' && asked !== 'optional') return { status: 'refused', reason: "policy-invalid: 'engine' must be 'required' or 'optional'" };
    Promise.resolve().then(function () { return app.store.readTiered(['workspace']); }).then(function (node) {
      var held = readWorkspaceSettings(node);
      workspaceSettings = held;
      topK = held.topK;
      var next = { requireSession: held.policy.requireSession, agentMayApprove: held.policy.agentMayApprove, engine: held.policy.engine };
      next[knob] = asked;
      policyAttribution = knob;
      return app.store.write(['workspace'], 'file', { topK: held.topK, defaultDocumentId: held.defaultDocumentId, stageMode: held.stageMode, policy: policyRecordOf(next) }).then(function (write) {
        if (write && write.status === 'refused') {
          policyAttribution = null;
          app.log('policy', 'write refused: ' + String(write.message || write.reason || 'refused'));
          try { renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'settings-pane-status', classes: ['hint'] }, props: { id: 'settings-pane-status' }, content: 'policy write refused: ' + String(write.message || write.reason || 'refused') }]); } catch (error) { /* best effort */ }
          return;
        }
        // **THE AUDIT ROW IS THE DELIVERY'S** (\`observePolicy\`, above): this write only says WHO is writing, so the row names
        // the operator and the from/to come from the record's own before/after rather than from a captured copy. A refused write
        // clears the mark and appends no history (the F4 rule the journal already keeps: durable first, entry after).
        workspaceSettings.policy = next;
        try { paintSettings(); } catch (error) { app.log('policy', 'settings paint threw: ' + String(error)); }
      });
    }).catch(function (error) {
      policyAttribution = null;
      app.log('policy', 'write failed: ' + (error && error.message ? error.message : String(error)));
    });
    return { status: 'applied', knob: knob, value: asked };
  }
  // **THE ANSWER IS READ AT THE ASK TURN (adversarial fix, this pass).** Served from the cached record, it answered the LAST
  // delivery this module saw — so a TIGHTENING written a moment earlier (engine optional -> required) could be answered
  // optional to a commit already asking, which is the one direction a stale read must never take. The tiered read is the same
  // one every writer here does first; a read that fails falls back to the cache (the record this module holds).
  function answerPolicyAsk(event) {
    var data = event && event.data ? event.data : null;
    var requestId = data && typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    function reply() {
      try {
        var policy = answering !== null && typeof answering === 'object' ? answering.policy : workspaceSettings.policy;
        app.events.emit(POLICY_REPLY, { requestId: requestId, status: 'answered', policy: policyRecordOf(policy), session: data.session }, { quiet: true });
      } catch (error) { app.log('policy', 'reply emit threw: ' + String(error)); }
    }
    var held = null;
    var answering = null;
    try { held = app.store.readTiered(['workspace']); } catch (error) { held = null; }
    Promise.resolve(held).then(function (node) {
      // **THE READ ANSWERS THE ASK; IT DOES NOT MOVE THE CACHE** (adversarial fix): reassigning the
      // record from here raced the module's own optimistic write (applyPolicy sets the new value before the store answers), so a
      // press could be answered with the NEW word and then repainted with the OLD one. The cache's one writer is the store's own
      // delivery; an answer is bounded by the record it read.
      if (node !== undefined && node !== null) {
        try { answering = readWorkspaceSettings(node); } catch (error) { answering = null; }
      }
      reply();
    }).catch(reply);
  }
  for (var pr = 0; pr < POLICY_REQUESTS.length; pr++) app.events.on(POLICY_REQUESTS[pr], answerPolicyAsk);


  // THE FIRST PAINT OF THE PANES IS MOUNT-BASED: app.render.mount resolves each pane's own space, so
  // the boot model paints as soon as the hydration lands, with no tree/api handle and no dependency on
  // a render event's re-emission (the model-only events are quiet now). The stage needs no boot paint:
  // with no document open, the authored landing shows and the stage page is hidden.
  function paintModelPanels(tree, api) {
    probeStep('paintModelPanels');
    // THE MOUNT'S OWN ANSWER DECIDES THE FLAG (U6b's boot fix): a paint issued while the host is still composing the pane
    // spaces has NOWHERE to land, so it must not claim the boot paint - the app's first paint was an async tool call, which
    // arrived after composition; the shell's model is an event, which can arrive before it. **U7b: the answer comes from the
    // SEARCH pane's forest — the only pane forest this module still mounts.**
    var answer = renderSearch();
    paintSettings(tree, api);
    pending = false;
    if (answer && answer.status === 'accepted') panesPainted = true;
    return panesPainted;
  }
  function refreshAll() {
    probeStep('refreshAll');
    // **THE MODEL ARRIVES BY EVENT, NOT BY CALL** (the review's §4): the authored seed paints first, the corpus module's
    // first 'corpus-changed' brings the durable corpus, and every later delta repaints the same surface. The shell holds no
    // corpus record of its own — this is the corpus module's data, mirrored for the search fallback and the open's payload.
    if (current) current = docById(current.id);
    paintModelPanels(runtime ? runtime.tree : null, runtime ? runtime.api : null);
  }

  function begin(ctx) {
    runtime = { tree: ctx.tree, api: ctx.clientAPI };
    if (!panesPainted) paintModelPanels();
    if (pending) { pending = false; paintModelPanels(runtime.tree, runtime.api); }
  }

  // **THE OPERATOR'S OPEN IS A QUIET EVENT (U7a)** — the port that makes W1/W2 visible where the operator looks. The shell
  // no longer paints a document page: an open updates the SHELL's model (the tree's current marker, the cross-links pane,
  // the history line, the session record) and NAMES the document on 'module:astrographer-shell.document-open'. The stage
  // module adopts it on the SAME path its own 'stage_show {page:'document'}' uses (it becomes the stage's 'current' and the
  // module composes and paints 'stage-doc'), so the operator's page and the agent's page are one owner, one paint, one
  // receipt. The payload carries the record (this mirror IS the corpus module's own data), the mode the workspace setting
  // holds (so the page lands in the saved mode) and the caret/scroll the session record holds for the document (so it lands
  // where the operator left off) — the shell is still the ONLY writer of those two records.
  // **THE ONE OPEN PATH (U7b)**: the tree's rows reach it through the corpus module's 'document-pick', the search pane's rows
  // and the search page's rows through their own actions, and the boot through the polled attempt — ONE function, so an
  // operator's open and the boot's open cannot drift apart. It paints nothing itself: the corpus module adopts its
  // 'document-open' for the tree/cross-links/history and the stage module composes the document page.
  function openDocument(id) {
    probeStep('openDocument');
    var openedAt = Date.now();
    var openedDoc = docById(id);
    if (openedDoc === null) {
      app.log('open', 'no document in the corpus mirror: ' + id);
      return { status: 'missing', id: id };
    }
    persistSessionFor(id);
    current = openedDoc;
    // THE CONTENT THE SHELL HAS SEEN IS SEEDED AT THE OPEN: the page's own first paint is NOT an edit, so the editor's report
    // of the document it was handed must not request a corpus write (that would append a journal row per open).
    rememberContent(current.id, current.body || '', current.html || '');
    announceDocumentOpen(current);
    app.log('open-profile', 'total=' + (Date.now() - openedAt) + 'ms (model + document-open; the stage module composes the page)');
    return { status: 'opening', id: id };
  }

  // The host composes each pane's container and chrome (CH-212); the module contributes its title and
  // body content into the host's slots, so the pane keeps the foundation's grip, drops, collapse,
  // strip and title lane (the legacy container arm gets none of them).
  var paneContributions = ${JSON.stringify([searchPane, settingsPane])};
  for (var paneIndex = 0; paneIndex < paneContributions.length; paneIndex++) {
    var halves = paneContributions[paneIndex];
    for (var half = 0; half < halves.length; half++) app.graph(halves[half]);
  }
  // **NO DOCUMENT PAGE HERE (U7a)**: the shell authors the landing and the search pages only; the operator's document page is
  // the stage module's ('stage-doc'), and the two tab keys below name it, so the tab door stays the shell's and the page's one
  // writer is the stage.
  app.graph({ parent: 'stage', nodes: [${JSON.stringify(landing)}, ${JSON.stringify(stageSearch)}] });
  // **NO MENU ITEM HERE** (U6b): the File menu's import item is the CORPUS module's ('role="module:astrographer-corpus.import_file"'
  // — its own declared tool). The app contributed a second item for the same job; a module may only name a tool it declares,
  // and the shell declares none, so the duplicate retires with the app instead of being re-pointed at a foreign role.

  // One action per list. A rendered row carries its document (or folder) in props, and the
  // handler's own node is the clicked row — so a dynamic forest needs no per-row registration.
  // **THE SHELL'S OWN ROW ACTIONS (U7b)**: 'search-row' (the search pane) and 'stage-search-row' (the search page) remain —
  // the shell authors those rows. 'nav-row', 'cross-row' and 'recent-row' retired with their panes; the corpus module's
  // rows route through its own 'document-pick' event, which the handler below answers with THIS function.
  function openRow(ctx) {
    begin(ctx);
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    var id = props['data-doc'];
    if (typeof id !== 'string' || id === '') return { status: 'empty' };
    openDocument(id);
    return { status: 'opening', id: id };
  }
  app.action('search-row', openRow);

  // **THE OPEN ROUTE THE TREE MOVED WITH (U7b)**: 'astrographer-corpus' cannot call this module (the review's §4), so a row
  // press in its tree/cross-links/recent section is its own QUIET event 'document-pick {documentId}' and this module — the
  // one writer of 'session.current' and the one caller of 'document-open' — opens that document on its single open path.
  // No second open logic exists: the same 'openDocument' the boot attempt and the search rows use.
  app.events.on('module:astrographer-corpus.document-pick', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.documentId !== 'string' || data.documentId === '') return;
    openDocument(data.documentId);
  });

  // ---- the Settings pane's actions ---------------------------------------------------------------
  app.action('settings-pane-topk-edit', function (ctx, value) { begin(ctx); settingsTopKInput = value == null ? '' : String(value).trim(); return { status: 'typed' }; });
  app.action('settings-pane-default-edit', function (ctx, value) { begin(ctx); settingsDefaultInput = value == null ? '' : String(value).trim(); return { status: 'typed' }; });
  app.action('settings-pane-topk-apply', function (ctx) {
    begin(ctx);
    var held = settingsTopKInput;
    var limited = Number(held);
    if (held === '' || !isFinite(limited) || limited < 1 || limited > 50 || Math.floor(limited) !== limited) {
      renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'settings-pane-status', classes: ['hint'] }, props: { id: 'settings-pane-status' }, content: 'topK: a whole number from 1 to 50' }]);
      return { status: 'refused' };
    }
    workspaceSettings.topK = limited;
    topK = limited;
    writeWorkspaceSettings(function (ok, message) {
      paintSettings(ctx.tree, ctx.clientAPI);
      if (ok) runSearch();
      else renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'settings-pane-status', classes: ['hint'] }, props: { id: 'settings-pane-status' }, content: 'topK write refused: ' + message }]);
    });
    return { status: 'applied' };
  });
  app.action('settings-pane-default-apply', function (ctx) {
    begin(ctx);
    var held = settingsDefaultInput;
    if (held !== '' && !docById(held)) {
      renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'settings-pane-status', classes: ['hint'] }, props: { id: 'settings-pane-status' }, content: 'default: no document "' + held + '"' }]);
      return { status: 'refused' };
    }
    workspaceSettings.defaultDocumentId = held;
    writeWorkspaceSettings(function (ok, message) {
      if (ok) paintSettings(ctx.tree, ctx.clientAPI);
      else renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'settings-pane-status', classes: ['hint'] }, props: { id: 'settings-pane-status' }, content: 'default write refused: ' + message }]);
    });
    return { status: 'applied' };
  });


  // **'tab-page-probe' RETIRES (U7a)**: it opened the shell's runtime document page and authored the retired document
  // forest into it, which is exactly the second writer this unit removes. 'tab-probe' (the runtime tab door's own probe)
  // stays: it authors a page of its own and closes the row again.

  app.action('tab-probe', function (ctx) {
    begin(ctx);
    var report = { open: null, focus: null, list: null, error: null };
    var paint = function () {
      renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'tab-probe-report' }, props: { id: 'tab-probe-report' }, content: 'tab-probe ' + JSON.stringify(report) }]);
    };
    app.tabs.open('document', { target: 'probe-page', label: 'Probe Row', id: 'probe' }).then(function (opened) {
      report.open = opened;
      if (opened && opened.status === 'committed' && typeof opened.id === 'string') return app.tabs.focus(opened.id);
      return null;
    }).then(function (focused) {
      report.focus = focused;
      // THE PAGE AUTHORING PROBE: the row's target page, authored through the stage surface.
      try { report.author = app.render.stage('probe-page').author([{ type: 'div', css: { id: 'probe-content' }, props: { id: 'probe-content' }, content: 'probe page body' }]); } catch (error) { report.author = 'threw: ' + String(error); }
      return app.tabs.list();
    }).then(function (list) {
      report.list = list;
      // The probe LEAVES NO RESIDUE: its runtime row is closed (the foundation withdraws the page with it).
      return app.tabs.close('astrographer-shell:probe').then(function (closed) { report.close = closed; });
    }).then(function () {
      return app.tabs.list().then(function (after) { report.after = after; paint(); });
    }).catch(function (error) {
      report.error = String(error && error.message ? error.message : error);
      paint();
    });
    return { status: 'probing' };
  });

  // ---- THE THREE MODE OPTIONS (S1) ---------------------------------------------------------------
  // One handler per option, each named exactly as its authored row (the list_targets row and the action are ONE name, so an
  // orphan can never stand). The handler does NOT write a record: it calls applyStageMode — the family's one apply, the same
  // one module:provident-stage.mode-request runs — so the settings pane is a second DOOR to one writer, never a second
  // writer. A refusal is painted by the settings paint the apply itself runs (the store's own message).
  function settingsModeOption(mode) {
    return function (ctx) {
      begin(ctx);
      applyStageMode(mode, null);
      return { status: 'requested', mode: mode };
    };
  }
  app.action('settings-stage-mode-markdown', settingsModeOption('markdown'));
  app.action('settings-stage-mode-html', settingsModeOption('rich'));
  app.action('settings-stage-mode-read', settingsModeOption('read'));

  // ---- THE POLICY OPTIONS (§10.1): five buttons, five actions, one writer -----------------------------
  // Same rule as the mode group: each handler is named exactly as its authored row, and it calls \`applyPolicy\` — the family's
  // one apply. The press is the OPERATOR's, so the audit row is emitted with \`who:'operator'\` once the write's own victory is
  // known (never before: a refused write appends no history).
  function policyOption(knob, value) {
    return function (ctx) {
      begin(ctx);
      var answer = applyPolicy(knob, value);
      return { status: answer.status === 'applied' ? 'requested' : 'refused', knob: knob, value: value, reason: answer.reason };
    };
  }
  app.action('settings-policy-require-session-on', policyOption('requireSession', true));
  app.action('settings-policy-require-session-off', policyOption('requireSession', false));
  app.action('settings-policy-agent-approval-deny', policyOption('agentMayApprove', 'deny'));
  app.action('settings-policy-agent-approval-propose', policyOption('agentMayApprove', 'propose'));
  app.action('settings-policy-agent-approval-direct', policyOption('agentMayApprove', 'direct'));
  app.action('settings-policy-engine-required', policyOption('engine', 'required'));
  app.action('settings-policy-engine-optional', policyOption('engine', 'optional'));

  app.action('search-run', function (ctx, value) {
    begin(ctx);
    query = value == null ? '' : String(value).trim();
    runSearch();
    return { query: query };
  });

  app.action('search-reset', function (ctx) {
    begin(ctx);
    // A memberless record is the repairable arm: the shape's repair writes the default and the
    // store re-checks. The read-back proves the default came from the repair.
    try {
      app.store.write(['workspace'], 'file', { topK: DEFAULT_TOP_K }).then(function () {
        return app.store.readTiered(['workspace']);
      }).then(function (node) {
        var filled = readWorkspaceTopK(node);
        topK = filled === null ? DEFAULT_TOP_K : filled;
        searchStatus = 'reset to ' + topK;
        runSearch();
      }).catch(function (error) { searchStatus = error && error.message ? error.message : String(error); renderSearch(); });
    } catch (error) { searchStatus = String(error); renderSearch(); }
    return { status: 'resetting' };
  });

  app.action('search-topk', function (ctx, value) {
    begin(ctx);
    var next = Number(value);
    // The write goes through the store constraint. A bad value (NaN, 0, 51) is refused by the shape;
    // the status carries the store's own message and the previous limit stands.
    writeWorkspace(next, function (ok, message) {
      if (!ok) { searchStatus = message; renderSearch(); return; }
      topK = next;
      searchStatus = 'limit ' + next;
      runSearch();
    });
    return { status: 'writing' };
  });

  app.action('settings-topk', function (ctx, value) {
    // THE OPERATOR LANE CALLS THIS ACTION WITH NO DISPATCH CTX (D-505/D-506: the host's body invokes the module action
    // directly), so nothing here may dereference ctx: the status is painted through the module's OWN pane surface, and
    // the answer is what the host's section line shows (a refusal names its message; a success clears it).
    if (ctx) begin(ctx);
    var next = Number(value);
    function paintStatus(text) {
      try { renderForest(SETTINGS_STATUS_SPACE, [{ type: 'div', css: { id: 'settings-pane-status', classes: ['hint'] }, props: { id: 'settings-pane-status' }, content: text }]); } catch (error) { /* the pane is the best effort */ }
    }
    return new Promise(function (resolve) {
      writeWorkspace(next, function (ok, message) {
        if (!ok) {
          paintStatus('topK write refused: ' + message);
          resolve({ status: 'refused', reason: 'range', message: message });
          return;
        }
        topK = next;
        paintStatus('limit ' + next);
        runSearch();
        resolve({ status: 'ok' });
      });
    });
  });
  // **THE RETIRED DOCUMENT ACTIONS (U7a)**: 'stage-edit', 'stage-rich', 'stage-overwrite', 'stage-mode', 'stage-diff-toggle',
  // 'stage-undo' and 'stage-redo' are GONE with the page they served (D-71's second writer, the page-local mode cycle, the
  // diff view, the commit guard and the undo stacks). The mode's door is the SETTINGS pane (one writer, the workspace
  // family), the surface's edits are the editors' own actions, and the diff is the corpus module's 'rag_diff'.

  // **'refresh-ui' RETIRES WITH THE HISTORY PANE (U7b)**: the refresh control is 'corpus-refresh-ui', on the pane that owns
  // the journal rows, and it re-paints THAT module's panes (a refresh of a surface this module does not author would be a
  // second writer). The shell's own panes repaint from their model changes.

  // THE SEARCH TAB'S PAINT: the query, its count and the current result rows (each row opens the document).
  // The page is the ACTIVE template's stage page, so the whole page is authored through ctx.render.stage().
  function paintSearchTab() {
    var forest = [];
    if (searchResults === null) {
      forest.push({ type: 'div', css: { id: 'stage-search-empty', classes: ['hint'] }, props: { id: 'stage-search-empty' }, content: 'type a query in the Search pane' });
    } else {
      forest.push({ type: 'h1', css: { id: 'stage-search-title' }, props: { id: 'stage-search-title' }, content: 'Search: ' + query });
      forest.push({ type: 'div', css: { id: 'stage-search-count', classes: ['hint'] }, props: { id: 'stage-search-count' }, content: String(searchTotal) + (searchTotal === 1 ? ' result' : ' results') });
      for (var i = 0; i < searchResults.length; i++) {
        var row = searchResults[i] || {};
        forest.push({
          type: 'div',
          css: { id: 'stage-search-row-' + i, classes: ['astro-row'] },
          props: { id: 'stage-search-row-' + i, 'data-doc': String(row.id || '') },
          content: String(row.title || row.id || '') + ' · ' + String(row.folder || '') + (row.parent && typeof row.parent.title === 'string' && row.parent.title !== '' ? ' · parent: ' + row.parent.title : ''),
          handlers: [{ name: 'stage-search-row', event: 'click' }],
        });
      }
      // THE GROUNDING SET (the reference's rag.query context/lineMap): one citation per context node, its line span in
      // the rendered markdown, then the markdown itself as TEXT (a pre, so authored content is never re-parsed as HTML).
      if (searchContext.length > 0) {
        forest.push({ type: 'h2', css: { id: 'stage-search-context-head' }, props: { id: 'stage-search-context-head' }, content: 'Context' });
        for (var c = 0; c < searchContext.length; c++) {
          var range = searchRanges[c] || null;
          var label = String(searchContext[c].id) + (range ? ' · lines ' + String(range.startLine + 1) + '-' + String(range.endLine + 1) : '');
          forest.push({ type: 'div', css: { id: 'stage-search-context-' + c, classes: ['hint'] }, props: { id: 'stage-search-context-' + c }, content: label });
        }
      }
      if (searchMarkdown !== '') {
        forest.push({ type: 'pre', css: { id: 'stage-search-markdown' }, props: { id: 'stage-search-markdown' }, content: searchMarkdown });
      }
    }
    try {
      // THE SEARCH PAGE IS THE DECLARED TEMPLATE'S OWN PAGE, never "whatever page is active": focusing the tab and
      // authoring in the same turn can land BEFORE the focus applies, and the content then renders inside the document
      // page (hidden — the visible search page stays empty, and only a synthetic dispatch could reach the rows).
      var target = app.render.stage('stage-search');
      return typeof target.author === 'function' ? target.author(forest) : target.render(forest);
    } catch (error) { app.log('search', 'stage author refused: ' + String(error)); }
  }
  app.action('tab-view-search', function (ctx) {
    // The host calls the builder with NO ctx at composition time; its answer is the template's page id. With a
    // ctx (the tab activated) the module authors the page; the FOUNDATION drives the page visibility from the
    // active tab (driveStageDisplay), so the module does not toggle the other pages itself.
    if (ctx) {
      begin(ctx);
      paintSearchTab();
    }
    return 'stage-search';
  });
  app.action('search-store', function (ctx) {
    begin(ctx);
    // The reference's store addressing, cycled on the pane: the default store → ALL stores (the qualified fan-out with
    // per-store contexts) → the engine store alone. The query re-runs in the new addressing.
    searchStore = searchStore === 'corpus' ? 'all' : searchStore === 'all' ? 'gnosis' : 'corpus';
    renderSearch();
    runSearch();
    return { status: searchStore };
  });
  app.action('search-mode', function (ctx) {
    begin(ctx);
    // The reference's query mode, on the surface the operator searches from: flat (BM25) or graph (hop expansion). The
    // pane repaints the mode immediately and the query runs again in the new mode.
    searchMode = searchMode === 'flat' ? 'graph' : 'flat';
    renderSearch();
    runSearch();
    return { status: searchMode };
  });
  app.action('search-expand', function (ctx) {
    begin(ctx);
    // The activation first: the stage surface authors the ACTIVE template's page, so the paint must follow
    // the focus, never precede it.
    app.tabs.focus('search-current').then(function () { paintSearchTab(); }).catch(function () { /* the door's own refusal */ });
    return { status: 'tab' };
  });
  app.action('stage-search-row', function (ctx) {
    begin(ctx);
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    var id = props['data-doc'];
    if (typeof id !== 'string' || id === '') return { status: 'empty' };
    openDocument(id);
    return { status: 'opening', id: id };
  });

  app.action('tab-view-current', function (ctx) {
    // **THE DOCUMENT TAB'S BUILDER NAMES THE STAGE MODULE'S PAGE (U7a)**: the host calls a builder with no ctx at
    // composition time and its answer is the template's PAGE id, so both document keys (the declared row and the
    // constrained runtime one) answer 'stage-doc' — the page 'provident-stage' owns and paints. The shell authors nothing
    // on it, and with a ctx there is no shell paint to perform (the stage's own 'stage-rendered' handler re-settles).
    if (ctx) begin(ctx);
    return 'stage-doc';
  });

  function normalizeDoc(d, old) {
    return {
      id: d.id,
      title: d.title,
      folder: d.folder,
      summary: d.summary != null ? d.summary : old && old.summary != null ? old.summary : '',
      body: d.body != null ? d.body : old && old.body != null ? old.body : '',
      html: d.html != null ? d.html : old && old.html != null ? old.html : '',
      links: Array.isArray(d.links) ? d.links.slice() : old && Array.isArray(old.links) ? old.links.slice() : [],
      tags: Array.isArray(d.tags) ? d.tags.slice() : [],
    };
  }
  function onCorpusChanged(event) {
    probeStep('onCorpusChanged');
    corpusReady = true;
    // The event is a delta for a tool mutation and the whole corpus for the initial load. This
    // handler only updates the MODEL; the host re-emits the targeted pane/stage render events
    // right after the module event (D-461/CH-198), and those handlers paint.
    var data = event && event.data ? event.data : {};
    var oldById = {};
    for (var i = 0; i < docs.length; i++) oldById[docs[i].id] = docs[i];
    if (Array.isArray(data.documents)) {
      docs = data.documents.map(function (d) { return normalizeDoc(d, oldById[d.id]); });
    } else {
      if (Array.isArray(data.changed)) {
        for (var c = 0; c < data.changed.length; c++) {
          var changed = data.changed[c];
          if (!changed || typeof changed.id !== 'string') continue;
          var normalized = normalizeDoc(changed, oldById[changed.id]);
          var replaced = false;
          for (var j = 0; j < docs.length; j++) if (docs[j].id === changed.id) { docs[j] = normalized; replaced = true; break; }
          if (!replaced) docs.push(normalized);
          oldById[changed.id] = normalized;
        }
      }
      if (Array.isArray(data.removed)) {
        docs = docs.filter(function (doc) { return data.removed.indexOf(doc.id) < 0; });
      }
    }
    // **THE JOURNAL MIRROR IS GONE (U7b)**: 'journal = data.journal' kept a second copy of a record this module does not own
    // purely to paint a history pane its owner already paints. The payload's journal rows are the corpus module's, painted by
    // the corpus module; nothing here reads them (proved by the suite: the history pane's rows are 'corpus-journal-slot-*').
    if (current) {
      var incoming = docById(current.id);
      // **NO COMMIT GUARD HERE ANY MORE (U7a)**: it compared the shell's own textarea against an incoming record. The shell
      // holds no editor, and the page's own module decides what a delta does to the document it shows (its corpus handler
      // repaints on a record that DIFFERS from its model and drops the echo of the operator's own write).
      current = incoming || null;
      if (current !== null) rememberContent(current.id, current.body || '', current.html || '');
    }
    // **A RECEIVING MODULE PAINTS ITSELF** (D-461 re-emits only the EMITTER's spaces, and the emitter here is the corpus
    // module): the delta can move the OPEN document's record (which the search fallback and the next open read), so the shell
    // repaints its search list while one is active. The tree/cross-links/history are the corpus module's own panes and it
    // repaints them from the same event on its side.
    if (runtime === null) { paintModelPanels(); }
    else if (query !== '' || searchResults !== null) { renderSearch(); }
    // THE CORPUS ARRIVING IS THE BOOT OPEN'S FIRST DEPENDENCY (D-70, D-77): it is the MIRROR 'docById' answers from, so
    // this event's own arrival runs the assessment directly (and a later delta can deliver an id the record already named).
    bootOpenCorpus();
    try { app.events.emit('corpus-applied', { documents: docs.length }, { quiet: true }); } catch (error) { /* best effort */ }
  }

  ensureWorkspace();
  ensureSession();
  refreshAll(); // hydrate the model; the initial paints follow
  // WARM-UP (measured): the FIRST client-to-main call of each kind pays a ~700 ms warm-up (a tool
  // call, a realm-store write, a tab-door call); later calls are ~0 ms. Pay it once, off the
  // interaction path, so the first document open is not charged for it.
  // KEEP-ALIVE (measured D-31): the first client-to-main call after the renderer has been idle
  // pays a wake-up (measured ~380 ms after 12 s, ~810 ms after boot) even though the tool answers
  // in the same millisecond. A no-op frame loop keeps the page's task pipeline active while the
  // window is visible, so a click after reading is not charged that wake-up.
  if (typeof requestAnimationFrame === 'function') {
    (function keepAlive() { requestAnimationFrame(keepAlive); })();
  }
  // THE OPERATOR FILL (D-505/D-506). TWO RULES, BOTH MEASURED:
  // 1. THE HANDLER IS BODYLESS. A handler with a body is the MODULE's own and the host never replaces it (CH-246's rule,
  //    and the reason this lane was inert for a pass): the pane installs a body-only-when-bodyless handler from the
  //    contributing module's action table, so the body here shadowed the action and ran a no-op instead.
  // 2. NO STATUS NODE IN THE FILL. The action's ctx is the MAIN graph, so it cannot paint an isolated fill's node; the
  //    host's line (settings-status-<module>-<id>) is the section's refusal/success display, and the module's own
  //    status node lives in its own Settings pane (main graph), which it CAN paint.
  // It is contributed LAST so every app.action(...) it resolves against is already registered.
  try {
    app.graph({ parent: 'settings-astrographer-shell-search', nodes: [
      { type: 'div', css: { classes: ['hint'] }, content: 'Search result limit (1-50)' },
      { type: 'input', css: { id: 'settings-topk' }, props: { id: 'settings-topk', placeholder: '10' }, handlers: [{ name: 'settings-topk', event: 'input' }] },
    ] });
  } catch (error) { app.log('settings', 'graph refused: ' + String(error)); }
  app.log('astrographer-shell', 'client half: two slot-rendered panes, one stage view, event repaint');
}`

const manifest: AppModuleManifest = {
  name: 'astrographer-shell',
  // 1.3.0 — P21 / FR-23 §3: the settings status paint mounts into an AUTHORED GROUP inside the pane's declared body
  // (`settings-pane-status-group`, authored through `PaneSpec.list`), the D-69 single-mountable-parent workaround retired, and a
  // refused mount is named instead of leaving an empty box. (1.2.0 — U7b: the three duplicate corpus-content panes retired to
  // `astrographer-corpus`; the tree's rows reach this module's one open path through that module's `document-pick` event, and the
  // session record is `current` + `display` only.)
  // 1.4.0 — D-95 (`2026-12-18`): the html editor's report carries `adopted`, and an ADOPTION (a set the STAGE handed the
  // surface) requests NO record write — a mode switch is a routing change, not a write. The display record still follows the
  // report's position. No family, tool, event or answer shape changed.
  version: '1.6.0',
  capabilities: {
    // THE THREE FAMILIES THE APP DECLARED, moved whole: the settings record (the agent may write it — 'module+agent'),
    // the module-only family on the same omitted-host route (the agent's write must answer 'read-only'), and the session
    // record (current/display; module-only, repaired at birth by its own shape — U7b moved its tree members out).
    families: [
      { root: 'workspace', durable: true, authority: 'module+agent' },
      { root: 'private', durable: true },
      { root: 'session', durable: true },
    ],
    // NO tools, NO publicTools, NO requests, NO services, NO storage, NO addresses, NO dialogues: every member of those the
    // app declared belongs to an extracted module now (see the header). A shell tool id would be a SECOND answer for an id
    // the corpus/retrieval/gnosis modules already own, and the census must name ONE module per id.
    styles: [{
      id: 'astrographer',
      // THE MODE GROUP'S OWN RULES (S1, A1): label, three options and the value row at 0.8rem — the largest type size the
      // 60 px-wide rail body holds ("Markdown" measures 59 px at it; the inherited 16 px measured 74 and clipped), inside the
      // height the pane DECLARES (160 px → a 132 px body), and the SELECTED option is stated in the sheet rather than as a
      // per-element inline style (D-54: an inline style is repeated on every paint and every agent read). The label WRAPS: at
      // 0.8rem a `nowrap` line overflows the body's width (72 px measured), and an overflowing label is not a readable one.
      // **THE ROW CLASSES STAY AND `.astro-doc` RETIRES (U7b)**: `.astro-row`/`.astro-row.is-current`/`.astro-folder` are still
      // AUTHORED BY THIS MODULE (the search pane's result rows and the search page's result rows) and reused by the corpus
      // module's tree and the gnosis module's lists, so they are the app's row typography, not a retired pane's rule.
      // `.astro-doc` was the shell's document-page container and its page is gone — an orphan rule is removed, not left.
      text: '.astro-row { padding: 0.15rem 0; color: var(--provident-ink, var(--fg)); }\n.astro-row.is-current { font-weight: 700; color: var(--provident-ink, var(--fg)); }\n.astro-folder { margin-top: 0.5rem; font-weight: 700; }\n.settings-mode-head { display: block; margin: 0; font-size: 0.8rem; line-height: 1.15; }\n.settings-mode-value { display: block; margin: 0.1rem 0 0 0; font-size: 0.8rem; line-height: 1.15; }\n.settings-mode-option { display: block; width: 100%; margin: 0.08rem 0 0 0; padding: 0; font-size: 0.8rem; line-height: 1.1; text-align: left; }\n.settings-mode-option.is-selected { font-weight: 700; outline: 1px solid var(--provident-ink, var(--fg)); }\n.settings-policy-option { display: block; width: 100%; margin: 0.08rem 0 0 0; padding: 0; font-size: 0.8rem; line-height: 1.1; text-align: left; }\n.settings-policy-option.is-selected { font-weight: 700; outline: 1px solid var(--provident-ink, var(--fg)); }',
    }],
    // THE OPERATOR SECTION: the frame is the host's, the fill is the module's ('settings-astrographer-shell-search').
    settings: [{ id: 'search', label: 'Search' }],
    templates: [
      // The declared Document tab the open path focuses (the shell's own page), the CONSTRAINED runtime key the tab door
      // opens ('document'), and the Search tab's page.
      // **BOTH DOCUMENT KEYS TARGET THE STAGE MODULE'S PAGE (U7a)**: a template is a tab ROW, not content, so the shell keeps
      // the tab door (the declared Document row and the constrained runtime key the probes use) while the PAGE each row shows
      // is `stage-doc` — authored, painted and owned by `provident-stage`. There is no shell page to hold stale content.
      { key: 'doc-current', label: 'Document', target: 'stage-doc', stage: 'tab-view-current' },
      {
        key: 'document',
        label: 'Documents',
        target: 'stage-doc',
        stage: 'tab-view-current',
        constraint: { address: ['tabs', 'document'], id: 'document-runtime', constraint: 'function (ctx) { void ctx; return true; }' },
      },
      { key: 'search-current', label: 'Search', target: 'stage-search', stage: 'tab-view-search' },
    ],
    // **TWO PANES (U7b)**: `search` and `settings` — the surfaces no extracted module owns. The documents/cross-links/history
    // panes (`pane-doc-nav`/`pane-crosslinks`/`pane-history`) are GONE, with their forests, paints and actions: they stood in
    // the same zones as `astrographer-corpus`'s own three panes painting the same rows from this module's mirror.
    // NO GNOSIS PANE HERE (U6a): astrographer-gnosis declares the four engine panes and authors their bodies.
    // `height`/`order` ARE DECLARED BELOW (A1): `0.1.10` created every pane at the foundation's own 100 px however it was
    // declared (D-66/D-67); `0.1.11` honours both members at the mint, and this module states them.
    panes: [
      // **A1: THE SHELL'S PANES STATE THEIR PLACE AND THEIR SIZE** (`provident-electron@0.1.11`, `CH-297`/`D-561`; the app's
      // D-66/D-67). The declaration's `order` is written as the record's creation `index` and its `height` as the record's
      // creation figure; the stored `index`/figures remain the OPERATOR's after that (a drag rewrites them and wins — nothing
      // in this module reads or rewrites the record). Order 0/1 puts the settings pane FIRST in the right rail and the search
      // pane second, so the stage-mode control (S1) is reachable at the rail's `scrollTop 0` instead of at the rail's whole
      // 244 px of scroll (the pre-A1 measurement: 6th of 7 panes, y=690 in a 456 px viewport).
    // **THE HEIGHT IS 380 BECAUSE THE TWO GROUPS NEED IT (§10.1 grew the pane)**: the pane's head row takes 28 px, so the body
    // is 352 px. The mode group measures 118 px (label 29 + three options 18 each + value 29); the policy group adds two
    // labelled rows, five options and a value row at the same 0.8rem (measured live: 29 + 36 + 29 + 54 + 59 = 207 px, the value row wrapping to three lines in the 60 px-wide body). 352 px holds both
    // groups inside the body's FIRST viewport at `bodyScrollTop 0` — the S1 lesson's rule (a control the operator cannot reach
    // is not a control) is what makes this a height change rather than a scrolling story. At the family's 100 px the body was
    // 72 px, which is why the sheet was compacted to 0.7rem before this unit; the mode group's `verify:rich` rows re-measure
    // both groups at this figure.
      { paneId: paneNodeId('search'), zone: 'right', order: 1, head: paneHeadId('search'), body: paneBodyId('search') },
      // **THE HEIGHT STAYS 380 (B, `0.4.0`)**: 352 px of body holds the mode group (118 px) and the policy group (two labelled rows,
      // five options and the value row, 207 px measured) inside the FIRST viewport — and 470 was MEASURED to push the pane past the
      // rail's own view. The engine control sits after the value row and is proven reachable by a scrolled live row.
      { paneId: paneNodeId('settings'), zone: 'right', order: 0, height: 380, head: paneHeadId('settings'), body: paneBodyId('settings') },
      // NO 'editor' PANE (U7a): its body was the retired document surface's controls.
      // NO corpus-content PANE (U7b): the tree, the cross-links and the history are the corpus module's three.
    ],
  },
  client,
}

export default manifest
