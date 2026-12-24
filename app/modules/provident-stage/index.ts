// modules/provident-stage/index.ts — THE GENERIC STAGE (SPEC-modular-split §1/§3, unit U3 of the corrected order
// editors → corpus → STAGE → retrieval → gnosis → shell).
//
// WHAT IT IS. The stage is the ONE writer of its own pages: it owns the page shells (title/summary/mode/status/actions and
// the read + editor surfaces), the landing page, the tab templates those pages hang off, and the **render handoff** — the
// protocol the review settled as EVENT-FIRST (§3 of the spec + §4 of the review: `ctx.call` never leaves the caller's
// module, so the bus is the only cross-module route; `D-375` lets a listener name ANY module event, and an emit stays
// namespaced to the emitter).
//
// THE DECLARATION (deliberately small, so the module is reusable in another app):
//   · `panes: []` — a panes-less module has NO render space (`render.pane` is `render-foreign`); what it owns is its own
//     stage page, declared by template. It hosts the editors' SURFACES as its own authored nodes and never a pane.
//   · `templates` — THREE pages it owns, each with its OWN key and target (a duplicate `target` across modules has no
//     guard — the review's §2 gap — so a shared target would be a silent last-writer-wins):
//       `stage-workspace` → page `stage-workspace` (the landing: no document open);
//       `stage-doc`       → page `stage-doc`       (the document shell, for the DECLARED row);
//       `stage-runtime`   → page `stage-doc` + a CONSTRAINT, which is the authorization a runtime row needs (`D-503`).
//     The app`s own keys/targets (`doc-current`, `document`, `search-current` / `stage-document`, `stage-search') are
//     untouched; the visible cost of the strangler is a SECOND Document tab, stated in the unit report.
//   · `tools` + `publicTools` — `stage_*` only (a public leaf has ONE owner; a duplicate refuses the whole module).
//   · NO storage, families, addresses, settings, services or dialogues: the stage owns no durable record. It READS the
//     workspace setting (`stageMode`) — reads are not scoped — and the single-source rule (`stageMode` has ONE source) is
//     kept by ASKING its owner to write it (U6c): the `workspace` family belongs to `astrographer-shell`, so a write here
//     would be `store-foreign` by name. The stage REQUESTS the mode on the bus, the shell writes, and the stage adopts the
//     answer — so the setting (not a page-local seed) is what the stage's mode IS.
//   · `requires` — the two editor modules, for TWO reasons: the resolver`s order makes the editors` `editor-set`
//     subscription stand BEFORE the stage can emit into it (a dependency-gated activation), and admission refuses the stage
//     when the mode routing has no target. A caret/tilde range would refuse the whole stage on a major bump, so `>=1`.
//
// THE EVENT CONTRACT (the heart of the unit):
//   SUBSCRIBES  `module:astrographer-corpus.corpus-changed`      → re-paints the CURRENT document from the delta (the
//                                                                  stage works from the event, not from a call);
//               `module:astrographer-retrieval.retrieval-result` → accepts the payload and its `render` FLAG, but the
//                                                                  SETTING decides the surface (§3 rule 2);
//               its own `module:provident-stage.stage-{accept,set,show,mode}` (the main half`s tools are the agent`s door;
//                                                                  the client half is the half that can paint);
//               `module:provident-editor-{markdown,html}.editor-changed` → the caret the operator left (reported);
//               `module:astrographer-shell.mode-applied`   → the ANSWER to the stage's mode request: `ok:true` adopts the
//                                                                  mode the shell WROTE, `ok:false` keeps the previous one
//                                                                  and names the reason.
//   EMITS       `module:provident-stage.mode-request`   {documentId, mode, requester} when the operator (or `stage_mode`)
//                                                       asks for a mode: the SHELL is the `workspace` family's ONE writer.
//                                                       **S1: the OPERATOR's control for that setting is the SHELL's settings
//                                                       pane** (three authored options — Markdown / HTML / Read); this page
//                                                       authors NO mode button. Its route is the SAME one: `stage_mode` emits
//                                                       `stage-mode`, the client requests, the shell writes, `mode-applied`
//                                                       comes back and the page re-routes. The page keeps the MODE LINE.
//               `module:provident-stage.editor-set`     {documentId, text|html, caret?, scroll?, mode, editor, flag} to the
//                                                       mode-selected editor — BOTH editors subscribe to exactly that name;
//               `module:provident-stage.stage-handoff`  {documentId, mode, editor, lines, caret, source, flag, lossy,
//                                                       conversion, pageId, rowId, surfaces} when it has painted;
//               `module:provident-stage.stage-status`   the mode/setting report (the write outcome, the seeded page-mode).
import type { AppModuleManifest } from '../module-types.js'

/** The page ids, the authored node ids and the two editor surfaces: ONE authored copy for BOTH halves, so a name cannot
 *  drift between the half that paints and the half that reports. */
const NAMES = `
  var PAGE_WORKSPACE = 'stage-workspace';
  var PAGE_DOCUMENT = 'stage-doc';
  var ROW_DECLARED_WORKSPACE = 'stage-workspace';
  var ROW_DECLARED_DOCUMENT = 'stage-doc';
  var ROW_RUNTIME_KEY = 'stage-runtime';
  var ID_TITLE = 'stage-shell-title';
  var ID_SUMMARY = 'stage-shell-summary';
  var ID_MODE = 'stage-shell-mode';
  var ID_STATUS = 'stage-shell-status';
  // **THE CHROME'S PLACEMENT (S2, re-anchored by S2c)**: the mode and status lines stay the SAME nodes with the SAME
  // content, but they are no longer two in-flow lines (measured: 44 px of layout height on a 456 px stage — the operator's
  // "too much vertical space"). They are chips inside ONE zero-height STICKY row, absolutely positioned at its bottom-left
  // and bottom-right, so they cost NO height. The row is authored at the END of the page on purpose: a bottom-pinned
  // (bottom:0) sticky box pins to the scrollport only while its own place in the flow is BELOW the fold (authored beside
  // the summary it would sit at the TOP corners and scroll away — measured). **S2c:** being LAST was necessary but not
  // sufficient — on a SHORT page the row's flow place is only a few px under the body, so it rested there (measured 60 px
  // above the stage's bottom edge: the operator's "the chips are at the bottom of the BODY, not the STAGE"), which is why
  // the page is now a flex COLUMN and the row takes the free space (margin-top:auto, sheet rule .stage-overlays) — its
  // flow place is the page's content bottom in every state, below the fold while there is free space and at the flow's end
  // when there is none.
  var ID_OVERLAYS = 'stage-shell-overlays';
  // **THE DIVIDER (S2)**: one authored hr between the title/summary block and whichever surface stands. It is authored in
  // EVERY mode (the arms carry the display, never the divider), so the header block and the body are always parted.
  var ID_DIVIDER = 'stage-shell-divider';
  // **NO MODE CONTROL ID HERE (S1)**: the operator's editing-mode control MOVED to the shell's settings pane — the setting
  // is a per-app PREFERENCE, so it belongs where the other preferences are, not on the document page. This page keeps the
  // MODE LINE (it names the setting and whether it was writable/refused) and the status; the retired stage-mode-control id
  // is authored nowhere, is no list_targets row and answers no action (stage_mode is the agent's door, unchanged).
  var ID_READ = 'stage-shell-read';
  // **THE EDITORS' SURFACES** (the U1 handoff: the stage authors them under these ids; the editors paint them and own the
  // behaviour/sanitizer). The ACTIONS they carry are the editors' own ('editor-md-set' / 'editor-html-set').
  var ID_MD_SURFACE = 'editor-md-surface';
  var ID_HTML_SURFACE = 'editor-html-surface';
  // **THE TWO ARMS EACH EDITOR CARRIES (W1 → W2)**: the RENDERED document (a contenteditable the module paints, so the
  // operator edits the formatted document in place) and the SOURCE arm (the raw text textarea, the escape hatch). BOTH are
  // authored on every page for BOTH editors; which one is DISPLAYED is the page-local 'surfaceMode'. The toggle is the
  // operator's door to it.
  var ID_MD_SOURCE = 'editor-md-source';
  var ID_HTML_SOURCE = 'editor-html-source';
  // **THE READ ARM'S RENDERED FORM (W2)**: the html module paints the SANITIZED document here when an HTML document is open in
  // 'read'. The stage never sanitizes (one writer per node, one sanitizer home — the html editor owns it): it forwards the
  // document on 'editor-read' and this module paints its own authored node. NOT editable: reading is not editing.
  var ID_HTML_READ = 'editor-html-read';
  var ID_SURFACE_TOGGLE = 'stage-surface-toggle';
`

/** The format helpers: the payload normalization, the html↔text conversion (the two directions the mode routing needs)
 *  and the line count the handoff receipt names. One copy, both halves. */
const FORMAT_HELPERS = `
  var NL = String.fromCharCode(10);
  var MODES = ['read', 'markdown', 'rich'];
  // **THE SURFACE ARM'S VOCABULARY (W1)**: 'wysiwyg' is the rendered document, 'source' the raw markdown textarea. It is
  // STAGE-LOCAL VIEW STATE (per page, in memory) — NOT the workspace family, whose only writer is the shell.
  var SURFACE_MODES = ['wysiwyg', 'source'];
  var SURFACE_DEFAULT = 'wysiwyg';
  function surfaceModeOf(value) {
    return value === 'wysiwyg' || value === 'source' ? value : '';
  }
  function documentIdOf(args) {
    if (!args || typeof args.documentId !== 'string') return '';
    return args.documentId.trim();
  }
  function modeOf(value) {
    return value === 'read' || value === 'markdown' || value === 'rich' ? value : '';
  }
  // HTML → TEXT: block closers and <br> become newlines, the remaining tags are dropped, entities decode ONCE. This is the
  // LOSSY direction (the markup is gone) and the receipt says so; the sanitizer is the html EDITOR's, not this module's.
  function textFromHtml(html) {
    var marked = String(html === null || html === undefined ? '' : html)
      .replace(new RegExp('</(p|div|li|h1|h2|h3|blockquote|pre)>', 'gi'), NL)
      .replace(new RegExp('<br[^>]*>', 'gi'), NL);
    var decoded = marked.replace(new RegExp('<[^>]*>', 'g'), '')
      .split('&lt;').join('<').split('&gt;').join('>')
      .split('&quot;').join('"').split('&#39;').join(String.fromCharCode(39))
      .split('&apos;').join(String.fromCharCode(39)).split('&nbsp;').join(' ')
      .split('&amp;').join('&');
    return decoded.split(String.fromCharCode(160)).join(' ')
      .replace(new RegExp(NL + '{3,}', 'g'), NL + NL)
      .replace(new RegExp('^' + NL + '+|' + NL + '+$', 'g'), '');
  }
  // TEXT → HTML: the inverse direction (escape, then one <p> per blank-line paragraph), so the rich surface can show a
  // markdown payload. Nothing is lost: the conversion is additive.
  function textToHtml(text) {
    var escaped = String(text === null || text === undefined ? '' : text)
      .split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;');
    var paragraphs = escaped.split(NL + NL);
    var out = [];
    for (var i = 0; i < paragraphs.length; i = i + 1) out.push('<p>' + paragraphs[i].split(NL).join('<br>') + '</p>');
    return out.join('');
  }
  function lineCount(value) {
    var held = String(value === null || value === undefined ? '' : value);
    if (held === '') return 0;
    return held.split(NL).length;
  }
  // THE FLAG IS WHAT THE PAYLOAD *IS* (never what the stage will show): stated, else derived from the members present.
  function flagOf(args, html, text) {
    if (!args) return 'read';
    if (args.render === 'markdown' || args.render === 'html' || args.render === 'read') return args.render;
    if (html !== '') return 'html';
    if (text !== '') return 'markdown';
    return 'read';
  }
  // ONE NORMALIZATION for every route in (a retrieval event, the agent's accept, an open): the receipt and the routing
  // can never disagree about what arrived.
  function normalizePayload(args) {
    if (!args || typeof args !== 'object') return { status: 'refused', reason: 'payload-required' };
    var id = documentIdOf(args);
    if (id === '') return { status: 'refused', reason: 'document-required' };
    var html = typeof args.html === 'string' ? args.html : '';
    var text = typeof args.text === 'string' ? args.text : (typeof args.body === 'string' ? args.body : '');
    var flag = flagOf(args, html, text);
    if (flag === 'html' && html === '') return { status: 'refused', reason: 'html-required' };
    if (flag === 'html' && text === '') text = textFromHtml(html);
    if (html === '' && text !== '') html = textToHtml(text);
    var title = typeof args.title === 'string' && args.title !== '' ? args.title : (typeof args.name === 'string' && args.name !== '' ? args.name : id);
    var caret = typeof args.caret === 'number' && isFinite(args.caret) && args.caret >= 0 ? Math.floor(args.caret) : 0;
    // **THE DISPLAY STATE'S SECOND MEMBER (U7a)**: the shell owns the 'session.display' record ({caret, scroll} per document)
    // and hands both members over on its 'document-open' event; the page carries them back to the editor that owns the
    // surface, which is the only half that can put a caret AND a scroll offset back. A missing member is the family's 0.
    var scroll = typeof args.scroll === 'number' && isFinite(args.scroll) && args.scroll >= 0 ? Math.round(args.scroll) : 0;
    return {
      status: 'ok',
      document: {
        id: id,
        title: title,
        summary: typeof args.summary === 'string' ? args.summary : '',
        text: text,
        html: html,
        flag: flag,
        caret: caret,
        scroll: scroll,
        runtime: args.runtime === true,
        source: typeof args.source === 'string' ? args.source : 'open',
      },
    };
  }
  // **THE SETTING DECIDES THE SURFACE; THE FLAG ONLY SAYS WHAT THE PAYLOAD IS** (§3 rules 1–3). The conversion is named
  // and its loss is stated: an html payload shown as text is LOSSY (markup dropped), a text payload shown as html is an
  // up-conversion, everything else is identity.
  function routeFor(doc, target) {
    var mode = modeOf(target) === '' ? 'read' : target;
    var editor = mode === 'markdown' ? 'provident-editor-markdown' : mode === 'rich' ? 'provident-editor-html' : 'stage';
    var lossy = mode !== 'rich' && doc.flag === 'html';
    // **THE CONVERSION THE RECEIPT NAMES IS THE ONE THE ROUTE PERFORMS (D-95).** A MARKDOWN document holds NO html of its own:
    // the shell's save of a markdown edit carries the body and an EMPTY html, so 'edit_set_content' clears the record's html
    // on purpose (the body is the truth, and a stale html would make a later read show markup the operator no longer has).
    // The rich arm's value is therefore the UP-CONVERSION of the text — the conversion 'conversion' already announced. Before
    // this, the route said 'text-to-html' while the payload was doc.html's emptiness: the stage handed the html editor
    // {html:''}, the editor adopted it (an empty DOM read over nothing is indistinguishable from a fresh document), it
    // reported {html:'', text:''}, and the shell's save wrote {body:''} over the open record — measured 243 -> 0 characters,
    // unrecoverable by a re-open. One value, one writer: the conversion happens HERE, where the receipt says it does.
    var richValue = doc.flag === 'html' ? doc.html : textToHtml(doc.text);
    var value = mode === 'rich' ? richValue : doc.text;
    var conversion = lossy ? 'html-to-text' : (mode === 'rich' && doc.flag !== 'html' ? 'text-to-html' : 'identity');
    return {
      mode: mode,
      editor: editor,
      value: value,
      lossy: lossy,
      conversion: conversion,
      flag: doc.flag,
      // THE LINE COUNT IS THE DELIVERED DOCUMENT'S, not a different member's: a rich arm that up-converts the text is ONE
      // document with its own lines (measured before the fix: lines 0 for a 243-character document shown as html).
      lines: lineCount(mode === 'rich' ? textFromHtml(richValue) : doc.text),
    };
  }
`

/** The main half: the agent's door (five tools), the event OUT, and the receipt the client reported back. */
const entry = `function (ctx) {
  var MODULE = 'provident-stage';
  ${NAMES}
  ${FORMAT_HELPERS}
  // **THE RECEIPT IS MIRRORED, NOT INVENTED**: the client half is the half that paints, so the main half's 'stage_read'
  // answers what the client last reported on the bus — a read of a paint that HAPPENED, never a prediction of one.
  var state = {
    documentId: '',
    mode: 'read',
    editor: '',
    flag: '',
    lossy: false,
    conversion: '',
    pageId: '',
    rowId: '',
    lines: 0,
    caret: 0,
    surfaces: {},
    // **THE SURFACE ARM (W1)**: stage-local view state, mirrored from the client half's report (the client is the half that
    // owns the page). 'wysiwyg' is the rendered document; 'source' the raw markdown textarea.
    surfaceMode: SURFACE_DEFAULT,
    // 'writable' is a DESIGN-TIME fact, not a paint: the 'workspace' family has an owner (the shell) that answers a mode
    // request, so the mode IS writable through the request route. false is reserved for a refusal the owner reported, and
    // 'reason' names it (U6c).
    setting: { mode: 'read', writable: true, reason: '' },
    note: '',
    receipt: null,
    paints: 0,
    refused: 0,
  };
  function announce(name, data) {
    try { ctx.events.emit(name, data, { quiet: true }); return true; } catch (error) { return false; }
  }
  ctx.events.on('stage-handoff', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    state.receipt = data;
    state.paints = state.paints + 1;
    state.documentId = typeof data.documentId === 'string' ? data.documentId : state.documentId;
    state.mode = modeOf(data.mode) === '' ? state.mode : data.mode;
    state.editor = typeof data.editor === 'string' ? data.editor : state.editor;
    state.flag = typeof data.flag === 'string' ? data.flag : state.flag;
    state.lossy = data.lossy === true;
    state.conversion = typeof data.conversion === 'string' ? data.conversion : state.conversion;
    state.pageId = typeof data.pageId === 'string' ? data.pageId : state.pageId;
    state.rowId = typeof data.rowId === 'string' ? data.rowId : state.rowId;
    state.lines = typeof data.lines === 'number' ? data.lines : state.lines;
    state.caret = typeof data.caret === 'number' ? data.caret : state.caret;
    state.surfaces = data.surfaces && typeof data.surfaces === 'object' ? data.surfaces : state.surfaces;
    if (surfaceModeOf(data.surfaceMode) !== '') state.surfaceMode = data.surfaceMode;
    if (data.setting && typeof data.setting === 'object') state.setting = data.setting;
  });
  ctx.events.on('stage-status', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    state.mode = modeOf(data.mode) === '' ? state.mode : data.mode;
    state.documentId = typeof data.documentId === 'string' ? data.documentId : state.documentId;
    state.pageId = typeof data.pageId === 'string' ? data.pageId : state.pageId;
    state.rowId = typeof data.rowId === 'string' ? data.rowId : state.rowId;
    state.note = typeof data.note === 'string' ? data.note : state.note;
    if (surfaceModeOf(data.surfaceMode) !== '') state.surfaceMode = data.surfaceMode;
    if (data.setting && typeof data.setting === 'object') state.setting = data.setting;
    if (data.surfaces && typeof data.surfaces === 'object') state.surfaces = data.surfaces;
  });
  // **THE HANDOFF IN** ('stage_accept'): the §3 payload — the retrieval flag, the document members, the caret. The stage
  // normalizes, hands the payload to its own client half (the half that can paint), and answers the verdict.
  ctx.tool('stage_accept', function (args) {
    var normalized = normalizePayload(args);
    if (normalized.status === 'refused') { state.refused = state.refused + 1; return { status: 'refused', reason: normalized.reason }; }
    var doc = normalized.document;
    var accepted = {
      documentId: doc.id, title: doc.title, summary: doc.summary, text: doc.text, html: doc.html,
      render: doc.flag, caret: doc.caret, runtime: doc.runtime, source: 'retrieval',
    };
    var emitted = announce('stage-accept', accepted);
    return { status: emitted ? 'accepted' : 'refused', reason: emitted ? undefined : 'bus-unavailable', documentId: doc.id, render: doc.flag, source: 'retrieval' };
  });
  // **THE STAGE'S OWN OPEN** ('stage_set'): the app's 'openDocument' stays the app's; this is the stage's, so the unit is
  // measurable without a caller in another module. 'runtime: true' exercises the runtime template's constraint.
  ctx.tool('stage_set', function (args) {
    var normalized = normalizePayload(args);
    if (normalized.status === 'refused') { state.refused = state.refused + 1; return { status: 'refused', reason: normalized.reason }; }
    var doc = normalized.document;
    var emitted = announce('stage-set', {
      documentId: doc.id, title: doc.title, summary: doc.summary, text: doc.text, html: doc.html,
      render: doc.flag, caret: doc.caret, runtime: doc.runtime, source: 'open',
    });
    return { status: emitted ? 'accepted' : 'refused', reason: emitted ? undefined : 'bus-unavailable', documentId: doc.id, render: doc.flag, runtime: doc.runtime, source: 'open' };
  });
  // **THE PAGE THE OPERATOR ASKS FOR** ('stage_show'): 'workspace' (the landing, nothing open) or 'document' (the current
  // document, or the landing when none). Showing the workspace also releases the runtime rows, so the unit leaves no
  // residue in the tab record.
  ctx.tool('stage_show', function (args) {
    var page = args && args.page === 'document' ? 'document' : 'workspace';
    var emitted = announce('stage-show', { page: page });
    return { status: emitted ? 'requested' : 'refused', page: page };
  });
  // **THE MODE CONTROL'S AGENT DOOR** ('stage_mode'): request a mode (or the next one). The SETTING's write is the
  // 'workspace' family's owner's act (the shell), so the client half REQUESTS it on the bus and the owner answers; the
  // outcome is reported on 'stage-status' and read back by 'stage_read' — a request is not an outcome, so this answer says
  // 'requested' and names the ask. **THE ASK IS FORWARDED AS ASKED**: the owner validates (one validator, in the writer), so
  // an invalid mode is refused BY NAME there instead of being silently repaired here. Since S1 this is ALSO the only
  // in-module door to the mode: the page's stage-mode-control button retired (the operator's control is the shell's
  // settings pane, which runs the same apply through the same writer).
  ctx.tool('stage_mode', function (args) {
    var explicit = args && typeof args.mode === 'string' && args.mode !== '';
    var cycle = args && args.cycle === true;
    if (explicit !== true && cycle !== true) return { status: 'refused', reason: 'mode-required' };
    var asked = explicit ? args.mode : '';
    var emitted = announce('stage-mode', { mode: asked, cycle: cycle });
    return { status: emitted ? 'requested' : 'refused', mode: asked === '' ? 'cycle' : asked };
  });
  // **THE SURFACE ARM'S AGENT DOOR** ('stage_surface', W1): the rendered document or the raw-markdown textarea. The value is
  // VALIDATED HERE (the vocabulary is the stage's own — unlike \`stageMode\`, which the shell owns and validates) and then
  // requested on the bus: the client half owns the page, so it is the half that flips the arm and repaints. A refusal names
  // the reason and changes nothing.
  ctx.tool('stage_surface', function (args) {
    var asked = args && typeof args.mode === 'string' ? args.mode : '';
    if (asked === '') return { status: 'refused', reason: 'surface-mode-required' };
    if (surfaceModeOf(asked) === '') return { status: 'refused', reason: 'surface-mode-invalid', mode: asked };
    var emitted = announce('stage-surface', { mode: asked });
    return { status: emitted ? 'requested' : 'refused', reason: emitted ? undefined : 'bus-unavailable', surfaceMode: asked };
  });
  // **THE READ** ('stage_read'): the mirrored state, the last receipt (with the page-scoped wire ids the client resolved
  // AFTER the apply: CH-243), and the setting's own value beside the page's.
  ctx.tool('stage_read', function () {
    return {
      status: 'answered',
      documentId: state.documentId,
      mode: state.mode,
      editor: state.editor,
      flag: state.flag,
      lossy: state.lossy,
      conversion: state.conversion,
      pageId: state.pageId,
      rowId: state.rowId,
      lines: state.lines,
      caret: state.caret,
      surfaces: state.surfaces,
      setting: state.setting,
      surfaceMode: state.surfaceMode,
      note: state.note,
      receipt: state.receipt,
      paints: state.paints,
      refused: state.refused,
    };
  });
  ctx.log('provident-stage', 'stage: 6 tools (stage_accept/set/show/mode/surface/read), emits stage-handoff + editor-set, no panes');
}`

/** The client half: owns the pages, paints them, routes the handoff by the SETTING, and reports what it painted. */
const client = `function (ctx) {
  var MODULE = 'provident-stage';
  ${NAMES}
  ${FORMAT_HELPERS}
  // **THE SUBSCRIPTION NAMES ARE THE CONTRACT** ('D-375'): written out in full, because a rename on either side is a
  // silent dead wire (the battery asserts the round trip, not the spelling).
  var CORPUS_CHANGED = 'module:astrographer-corpus.corpus-changed';
  var RETRIEVAL_RESULT = 'module:astrographer-retrieval.retrieval-result';
  var OWN_ACCEPT = 'module:provident-stage.stage-accept';
  var OWN_SET = 'module:provident-stage.stage-set';
  var OWN_SHOW = 'module:provident-stage.stage-show';
  var OWN_MODE = 'module:provident-stage.stage-mode';
  var OWN_SURFACE = 'module:provident-stage.stage-surface';
  var EDITOR_MD_CHANGED = 'module:provident-editor-markdown.editor-changed';
  var EDITOR_HTML_CHANGED = 'module:provident-editor-html.editor-changed';
  // **THE ONE NAME BOTH EDITORS SUBSCRIBE TO** ('module:provident-stage.editor-set') and the receipt's own event.
  var EDITOR_SET = 'module:provident-stage.editor-set';
  var HANDOFF = 'module:provident-stage.stage-handoff';
  var STATUS = 'module:provident-stage.stage-status';
  // **THE MODE ROUTE (U6c)**: the stage REQUESTS, the 'workspace' family's OWNER (the shell) writes and answers. The two
  // names are written out in full for the same reason the others are: a rename on either side is a silent dead wire.
  var MODE_APPLIED = 'module:astrographer-shell.mode-applied';
  // **THE OPERATOR'S OPEN (U7a)**: the shell OWNS no document page any more, so a documents-pane click (or a boot open of
  // the persisted default) is a QUIET EVENT naming the document, its record and the mode the setting holds. This module
  // adopts it on the SAME path \stage_show {page:'document'}\ uses (acceptPayload → openDocument), so the operator's page and
  // the agent's page are one owner, one paint, one receipt. The name is written out in full: a rename on either side is a
  // silent dead wire (D-375).
  var SHELL_OPEN = 'module:astrographer-shell.document-open';

  var current = null;                                   // {id,title,summary,text,html,flag,caret,source}
  // 'writable' is true BECAUSE THE FAMILY HAS A WRITER (the shell answers a request): it is not a claim that this module
  // may write it. A refusal from the owner sets it false and names the reason, and the page keeps its previous mode.
  var setting = { mode: 'read', writable: true, reason: '', topK: 10, defaultDocumentId: '' };
  var pageMode = 'read';                                // THE SETTING'S value; a request is adopted from the owner's answer
  var requested = '';                                   // the mode asked for and not yet answered ('' = none in flight)
  var pageId = '';                                      // the active page's id
  // **THE SURFACE ARM IS PAGE-LOCAL VIEW STATE (W1)** — in memory, one entry per PAGE (\stage-doc\ / a runtime page), never a
  // workspace member: the 'workspace' family's only writer is the shell, and this is not a setting. A page that has never been
  // toggled answers the default.
  var surfaceModes = {};
  var paintDirty = false;                               // a paint the hidden-page rule deferred (flushed on the next show)
  var rowId = '';                                       // the runtime row id, when a runtime page is active
  var template = '';                                    // the declared KEY, or the runtime row id
  var surfaceIds = {};                                  // the page-scoped wire ids (CH-243), read AFTER the apply
  var lastHandoffKey = '';
  // **THE OPEN'S ONE-SHOT CARET/SCROLL RESTORE (U7a)**: raised by an open (the shell's event, the agent's 'stage_set', the
  // retrieval handoff), consumed by the one editor-set it was raised for.
  var restorePending = false;
  // **THE SETTLE WINDOW (U7a, the shell's retired 'restoreUntil' idea)**: an open's page can be authored more than once (the
  // open's own paint and the host's composition, D-60), and each re-install resets the freshly composed node's selection. The
  // record's caret/scroll is therefore re-placed for a SHORT BOUNDED window after an open rather than by one set — and
  // placement never moves a live caret (a focused surface keeps the offset the operator has).
  var restoreUntil = 0;
  var paints = 0;
  // **THE PAINT'S OWN NUMBER, AND THE APPLY IT IS WAITING FOR** (FR-23 §1's order rule, P30): every paintDocument call gets a
  // number, the accepted author answer's revision is remembered against it, and the descriptor that carries BOTH is what
  // says "the apply for THIS paint has landed". The number is in every line the stage logs about a settle or a delivery, so a
  // battery reads the order from the console instead of inferring it from a delay.
  var paintSeq = 0;
  var pendingPaint = 0;
  var pendingRevision = 0;
  var statusLine = 'ready';
  var app = ctx;
  function log(line, detail) { try { ctx.log(line, detail); } catch (error) { /* contained */ } }

  // ---- the workspace setting: READ always, and the mode is REQUESTED (the shell is the family's ONE writer) ----------
  // The single-source rule (the review's §2 last row): the SETTING is what routing reads. The stage OWNS no family — the
  // 'workspace' record is the shell's — so a write here is 'store-foreign' by name. U6c replaced that refused
  // write with the bus: the mode change is a REQUEST, the family's owner writes it and answers with the mode that LANDED,
  // and the stage adopts that. The page-mode therefore IS the setting's value, never a seed standing beside it.
  function memberOf(node, member) {
    var held = node && typeof node === 'object' ? node[member] : undefined;
    return held && typeof held === 'object' && 'value' in held ? held.value : held;
  }
  function readSetting() {
    try {
      app.store.readTiered(['workspace']).then(function (node) {
        var held = memberOf(node, 'stageMode');
        var topK = memberOf(node, 'topK');
        var defaultDocumentId = memberOf(node, 'defaultDocumentId');
        setting.mode = modeOf(held) === '' ? 'read' : held;
        setting.topK = typeof topK === 'number' && isFinite(topK) ? topK : 10;
        setting.defaultDocumentId = typeof defaultDocumentId === 'string' ? defaultDocumentId : '';
        // THE READ SEEDS ONLY WHERE NO CHANGE IS IN FLIGHT: an answer already adopted is the newer fact.
        if (requested === '') pageMode = setting.mode;
        setting.writable = true;
        setting.reason = '';
        reportStatus();
      }).catch(function (error) { log('setting-read-failed', String(error)); });
    } catch (error) { log('setting-read-threw', String(error)); }
  }
  function reportStatus() {
    try {
      app.events.emit('stage-status', {
        mode: pageMode,
        setting: { mode: setting.mode, writable: setting.writable, reason: setting.reason },
        documentId: current ? current.id : '',
        pageId: pageId,
        rowId: rowId,
        surfaceMode: surfaceModeNow(),
        surfaces: surfaceIds,
        note: statusLine,
      }, { quiet: true });
    } catch (error) { /* best effort */ }
  }
  // **THE SUBJECT'S SURFACE ARM** (W1): the page-local value, defaulted. '' is a page that has never been toggled, and a page
  // that HAS been toggled keeps its arm across a mode change (the arm is a view choice, not the routing decision).
  function surfaceModeNow() {
    var held = surfaceModeOf(surfaceModes[pageId]);
    return held === '' ? SURFACE_DEFAULT : held;
  }
  // **THE FLIP**: validated against the stage's own vocabulary, stored for the CURRENT page, reported, and painted — both arms
  // are authored on the page, so the paint is what makes the display follow (the markdown module paints the content).
  function setSurfaceMode(asked) {
    var target = surfaceModeOf(asked);
    if (target === '') {
      return { status: 'refused', reason: asked === '' || asked === undefined || asked === null ? 'surface-mode-required' : 'surface-mode-invalid' };
    }
    surfaceModes[pageId] = target;
    statusLine = 'surface ' + target;
    paintDirty = false;
    reportStatus();
    if (current) paintDocument(); else paintLanding();
    return { status: 'applied', surfaceMode: target };
  }
  function nextMode(from) {
    return from === 'read' ? 'markdown' : from === 'markdown' ? 'rich' : 'read';
  }
  // **THE REQUEST** ('module:provident-stage.mode-request'): the only route to the setting, because the family is not this
  // module's. '' is the CONTROL'S CYCLE (the next mode); anything else is forwarded AS ASKED — the family's owner is the ONE
  // validator, so the stage never invents a mode and never repairs one the owner would refuse.
  function requestMode(asked) {
    var target = asked === '' ? nextMode(requested === '' ? pageMode : requested) : String(asked);
    requested = target;
    statusLine = 'mode ' + target + ' requested (the setting owner writes it)';
    try {
      app.events.emit('mode-request', { documentId: current ? current.id : '', mode: target, requester: MODULE }, { quiet: true });
    } catch (error) {
      log('mode-request-threw', String(error));
      statusLine = 'mode ' + target + ' requested (the bus is unavailable)';
    }
    reportStatus();
  }
  // **THE ANSWER**: 'ok:true' means the SETTING now holds this mode, so the page adopts it and re-routes under it (the same
  // three routing rules as before — only the source of the value changed). 'ok:false' means the setting was NOT written: the
  // previous mode stands and the owner's own message is named. No repaint on the refusal arm — a blank page would claim a
  // change that never landed.
  app.events.on(MODE_APPLIED, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    var answered = modeOf(data.mode) === '' ? '' : data.mode;
    if (data.ok !== true) {
      setting.writable = false;
      setting.reason = typeof data.reason === 'string' && data.reason !== '' ? data.reason : 'refused';
      statusLine = 'mode ' + (answered === '' ? (requested === '' ? pageMode : requested) : answered) + ' refused: ' + setting.reason;
      requested = '';
      reportStatus();
      return;
    }
    var target = answered === '' ? requested : answered;
    if (modeOf(target) === '') return;
    pageMode = target;
    setting.mode = target;
    setting.writable = true;
    setting.reason = '';
    requested = '';
    statusLine = 'mode ' + target + ' written to the workspace setting';
    // A MODE CHANGE IS A DISTINCT PAINT: the receipt's de-duplication must not swallow the re-routed handoff.
    lastHandoffKey = '';
    reportStatus();
    try { repaintForMode(); } catch (error) { log('repaint-threw', String(error)); }
  });
  // **D-72'S FIX: A MODE PRESS RE-ROUTES THE SURFACE AND NEVER REPLACES A PAGE.** Before U7a the fall-through was
  // 'else showWorkspace()', which is why a settings mode press while the OPERATOR's document stood (the shell's page, so this
  // module's 'current' was null) replaced the document with the landing page. Since U7a the operator's document IS this
  // module's 'current' (the shell emits 'document-open' and this module adopts it), so the standing document repaints under
  // the new mode; and with nothing open the landing is repainted ONLY while it is the standing page — a mode change is a
  // routing change, never a navigation. A document the corpus closed leaves 'current' null and the landing standing, which
  // is the one case the old arm was ever right about.
  function repaintForMode() {
    if (current) { paintDocument(); return; }
    if (pageId === PAGE_WORKSPACE || pageId === '') paintLanding();
  }

  // ---- the pages: authored whole, through the pipeline (one writer, one page) -----------------------------------
  // A PAGE SHELL carries NO STATIC CHILDREN (the app's hard-won 'children: []' lesson): the whole content is ONE authored
  // render intent, so the pipeline replaces it and a stale static child cannot stand beside an authored node.
  var workspacePage = {
    type: 'section',
    css: { id: PAGE_WORKSPACE, classes: ['card', 'tabs-page'], style: { display: 'none', margin: '0.75rem 1rem' } },
    props: { id: PAGE_WORKSPACE, role: 'page', 'data-stage': 'provident-stage' },
    children: [],
  };
  var documentPage = {
    type: 'section',
    // **THE PAGE FILLS THE STAGE (S2b) AND IS THE COLUMN THAT CARRIES THE ROW TO ITS EDGE (S2c)**: the \stage-doc-page\
    // class is the module sheet's hook for \box-sizing: border-box; min-height: 100%\ — the card is CONTENT-box with 1rem
    // padding + a 1px border, so a bare percentage min-height would push 2rem + 2px past the scrollport and buy a scrollbar
    // on every short document (measured: 379 px page in a 456 px stage before, 456 px in 456 px after). The fill is a CLASS,
    // not an inline style: an inline \min-height\ would ride on every paint and into every agent read (D-54, the 1 MB
    // guard). **S2c adds three presentation facts, no node:** the page is a flex COLUMN, its bottom padding is 0 (the
    // sticky row is clamped to its containing block, so the card's 1rem was the 17 px that stopped the chips short at the
    // very end) and the row takes the free space (\margin-top:auto\). The column is authored in the sheet as
    // \.stage-doc-page[style*="display: block"]{display:flex!important}\ and NOT as a plain \.stage-doc-page{display:flex}\:
    // the HOST replaces the page's whole \css.style\ with \display: block|none\ on every activation (measured: the authored
    // \margin\ is discarded too, and a plain sheet \display:flex\ computes as \block\ — probed), so the column can only win
    // with \!important\, and conditioning it on the host's OWN shown value is what keeps the host's hide path intact (a
    // hidden page's inline style is \display: none\, which that selector does not match).
    css: { id: PAGE_DOCUMENT, classes: ['card', 'stage-doc-page'], style: { display: 'none', margin: '0.75rem 1rem' } },
    props: { id: PAGE_DOCUMENT, role: 'page', 'data-stage': 'provident-stage' },
    children: [],
  };
  app.graph({ parent: 'stage', nodes: [workspacePage, documentPage] });

  function landingForest() {
    return [
      { type: 'h1', css: { id: PAGE_WORKSPACE + '-title' }, props: { id: PAGE_WORKSPACE + '-title' }, content: 'Astrographer — stage' },
      { type: 'p', css: { id: PAGE_WORKSPACE + '-hint', classes: ['hint'] }, props: { id: PAGE_WORKSPACE + '-hint' }, content: 'No document is open. The stage module owns this page: the shell (title, summary, mode, status, actions) and the mode-selected surface.' },
      { type: 'div', css: { id: PAGE_WORKSPACE + '-mode', classes: ['hint'] }, props: { id: PAGE_WORKSPACE + '-mode' }, content: modeLine() },
      { type: 'div', css: { id: PAGE_WORKSPACE + '-status', classes: ['hint'] }, props: { id: PAGE_WORKSPACE + '-status' }, content: statusLine },
    ];
  }
  function modeLine() {
    return 'mode: ' + pageMode + ' (setting: ' + setting.mode + (setting.writable ? '' : ' · refused: ' + (setting.reason === '' ? 'not written' : setting.reason)) + ')';
  }
  function shellForest(doc) {
    var onMarkdown = pageMode === 'markdown';
    var onRich = pageMode === 'rich';
    var renderedShown = onMarkdown && surfaceModeNow() === 'wysiwyg';
    var sourceShown = onMarkdown && surfaceModeNow() === 'source';
    // **THE SAME page-local ARM GOVERN BOTH EDITORS (W2)**: 'rich' is the html editor's mode, so its rendered arm and its
    // source arm are governed by the SAME 'surfaceMode' the markdown mode reads — one option, two editors, one toggle.
    var htmlRenderedShown = onRich && surfaceModeNow() === 'wysiwyg';
    var htmlSourceShown = onRich && surfaceModeNow() === 'source';
    // **THE READ ARM IS THE DOCUMENT FOR AN HTML DOCUMENT (W2)**: the html module paints the SANITIZED rendered form into
    // 'editor-html-read'; the plain read surface stays for a text/markdown payload (routing unchanged).
    var readShown = pageMode === 'read' && doc.flag !== 'html';
    var htmlReadShown = pageMode === 'read' && doc.flag === 'html';
    return [
      { type: 'h1', css: { id: ID_TITLE }, props: { id: ID_TITLE }, content: doc.title },
      // **THE SUMMARY IS A LEDE (S2)**: its own sheet class (italic, muted, 1.5 line-height, a 62ch measure and a margin
      // that keeps it off the title) — it is still a \<p>\, so the block's shape is unchanged.
      { type: 'p', css: { id: ID_SUMMARY, classes: ['stage-summary'] }, props: { id: ID_SUMMARY }, content: doc.summary === '' ? '' : doc.summary },
      // **THE DIVIDER (S2)**: the title/summary block is parted from the body by ONE authored rule, in every mode (the
      // arms below carry the \display\; the divider is authored unconditionally, so it stands over whichever surface does).
      { type: 'hr', css: { id: ID_DIVIDER, classes: ['stage-divider'] }, props: { id: ID_DIVIDER } },
      // **THE MODE CONTROL IS NOT ON THIS PAGE (S1)**: stage-mode-control retires. workspace.stageMode is a per-app
      // preference that DECIDES which surface stands, so its control lives in the shell's SETTINGS PANE (three authored
      // options — Markdown / HTML / Read), where the shell runs the SAME apply this module's mode-request route reaches. The
      // page keeps the mode line (now a chip in the overlay row at the bottom), which names the setting's value and any
      // refusal, and the agent keeps stage_mode.
      // **THE SURFACE TOGGLE (W1, W2)**: the operator's door to the OTHER arm. Shown in BOTH editor modes, and its label names the
      // arm the press will reach — 'Source' while the rendered document stands, 'WYSIWYG' while the raw source does.
      {
        type: 'button',
        css: { id: ID_SURFACE_TOGGLE, classes: ['btn', 'stage-surface-toggle'], style: { display: onMarkdown || onRich ? 'inline-block' : 'none' } },
        props: { id: ID_SURFACE_TOGGLE },
        content: surfaceModeNow() === 'wysiwyg' ? 'Source' : 'WYSIWYG',
        handlers: [{ name: 'stage-surface-toggle', event: 'click' }],
      },
      // THE READ SURFACE: authored CONTENT (plain text), so the pipeline applies it — no post-apply DOM write. This is the arm a
      // TEXT/plain payload reads in; an HTML payload's arm is the next node (the sanitizer owner's paint).
      // **THE BODY REGION CARRIES THE CHIPS' INSET (S2b)**: every surface that can stand as the body carries the
      // \stage-body\ class, and ONE sheet rule (\.stage-doc-page .stage-body{padding-bottom:2.25rem}\) puts the
      // last text line above the chips on every page — the measured chip is 17 px tall, so 36 px is the chip + a
      // 19 px gap. The inset lives on the BODY, not on the page, because the overlay row sits at the flow's END:
      // a page's own bottom padding would sit BELOW the row and leave the last line under the chips.
      { type: 'div', css: { id: ID_READ, classes: ['stage-body'], style: { lineHeight: '1.5', margin: '0.5rem 0', display: readShown ? 'block' : 'none' } }, props: { id: ID_READ }, content: doc.text },
      // **THE HTML READ ARM (W2)**: authored EMPTY on purpose — the html MODULE paints the sanitized rendered document into it
      // (one writer per node, one sanitizer home). No handler and no contenteditable: it is a READING surface.
      {
        type: 'div',
        css: { id: ID_HTML_READ, classes: ['html-doc', 'stage-body'], style: { display: htmlReadShown ? 'block' : 'none' } },
        props: { id: ID_HTML_READ },
        content: '',
      },
      // **THE RENDERED DOCUMENT (W1)**: the surface IS the document. Its authored content is EMPTY on purpose — the markdown
      // module paints the rendered markdown into it (and repaints it after every apply, because this authored node replaces
      // the old one). A contenteditable gets NO value argument from the host bridge, so the handler reads the DOM.
      // **DR-8's TWO RULES ARE AUTHORED HERE** (\`SPEC\` §11.3, UNBLOCKED \`2026-12-24\` by \`FR-29\` in
      // \`provident-electron@0.6.0\`): the Backspace-at-marker rule and the composition gate are DEFS on this array — data,
      // re-authored on every paint, so the node's re-mint (D-63/D-60) re-binds them by construction and no listener has to be
      // re-attached (which is why DR-8 ruled this home and not a raw \`addEventListener\`). The def NAMES are the editor module's
      // actions; the stage still selects, authors, strips and styles nothing (N1/N2), and the composition pair is TWO defs
      // because a def binds ONE event name.
      {
        type: 'div',
        css: { id: ID_MD_SURFACE, classes: ['md-doc', 'stage-body'], style: { display: renderedShown ? 'block' : 'none' } },
        props: { id: ID_MD_SURFACE, contenteditable: 'true' },
        content: '',
        handlers: [
          { name: 'editor-md-set', event: 'input' },
          { name: 'editor-md-marker-backspace', event: 'keydown' },
          { name: 'editor-md-composition', event: 'compositionstart' },
          { name: 'editor-md-composition', event: 'compositionend' },
        ],
      },
      // **THE SOURCE ARM (W1)**: the raw markdown, a real textarea (so the host bridge passes its value), kept in sync by the
      // markdown module. It is authored on EVERY page — the display is what decides, never the presence of the node.
      {
        type: 'textarea',
        css: { id: ID_MD_SOURCE, classes: ['md-source', 'stage-body'], style: { display: sourceShown ? 'block' : 'none' } },
        props: { id: ID_MD_SOURCE },
        content: doc.text,
        handlers: [{ name: 'editor-md-source-set', event: 'input' }],
      },
      // **THE HTML RENDERED ARM (W2)**: the contenteditable the html module paints with the SANITIZED document (unchanged
      // behaviour, W1's shared 'html-doc' typography), now displayed only while the page-local arm is 'wysiwyg'.
      {
        type: 'div',
        css: { id: ID_HTML_SURFACE, classes: ['html-doc', 'stage-body'], style: { display: htmlRenderedShown ? 'block' : 'none' } },
        props: { id: ID_HTML_SURFACE, contenteditable: 'true' },
        content: '',
        handlers: [{ name: 'editor-html-set', event: 'input' }],
      },
      // **THE HTML SOURCE ARM (W2)**: raw HTML in a real textarea, kept in sync by the html module, and applied THROUGH THE
      // SANITIZER (so a \<script>\ typed here never stands in the rendered arm nor in the model).
      {
        type: 'textarea',
        css: { id: ID_HTML_SOURCE, classes: ['md-source', 'stage-body'], style: { display: htmlSourceShown ? 'block' : 'none' } },
        props: { id: ID_HTML_SOURCE },
        content: doc.html,
        handlers: [{ name: 'editor-html-source-set', event: 'input' }],
      },
      // **THE CHROME IS AN OVERLAY (S2, re-anchored by S2c)**: ONE authored zero-height sticky row at the END of the page (see
      // ID_OVERLAYS: a bottom-pinned sticky box pins only while its flow position is below the fold), holding the two lines as
      // its absolutely-positioned children — \stage-shell-mode\ bottom-LEFT and \stage-shell-status\ bottom-RIGHT. The IDS AND
      // THE CONTENT ARE UNCHANGED (every caller reads them); what moved is the PLACEMENT, and placement is the module
      // sheet's (\.stage-overlays\ / \.stage-overlay*\), so neither the row nor a chip carries an inline style. Both are
      // \pointer-events: none\, so they can never block a click or a text selection on the body under them. S2c keeps every
      // one of those facts and only makes the row's FLOW PLACE the page's content bottom (\margin-top:auto\ on the page's
      // flex column), which is what puts the chips on the STAGE's edge instead of the body's.
      {
        type: 'div',
        css: { id: ID_OVERLAYS, classes: ['stage-overlays'] },
        props: { id: ID_OVERLAYS },
        children: [
          { type: 'div', css: { id: ID_MODE, classes: ['stage-overlay', 'stage-overlay-mode'] }, props: { id: ID_MODE }, content: modeLine() },
          { type: 'div', css: { id: ID_STATUS, classes: ['stage-overlay', 'stage-overlay-status'] }, props: { id: ID_STATUS }, content: statusLine },
        ],
      },
    ];
  }

  // ---- the page-scoped lookup (CH-243 / D-504): the wire id INSIDE the active page -------------------------------
  function handleOf(authoredId) {
    if (pageId === '' || template === '') return null;
    try {
      return app.node({ kind: 'stage', module: MODULE, template: template, nodeId: authoredId, pageId: pageId });
    } catch (error) { return null; }
  }
  function resolveSurfaces() {
    var wanted = {
      title: ID_TITLE, summary: ID_SUMMARY, mode: ID_MODE, status: ID_STATUS,
      read: ID_READ, htmlRead: ID_HTML_READ,
      markdown: ID_MD_SURFACE, markdownSource: ID_MD_SOURCE,
      html: ID_HTML_SURFACE, htmlSource: ID_HTML_SOURCE,
      toggle: ID_SURFACE_TOGGLE,
    };
    var held = {};
    var keys = Object.keys(wanted);
    for (var i = 0; i < keys.length; i++) {
      var handle = handleOf(wanted[keys[i]]);
      if (handle !== null && typeof handle.nodeId === 'string' && handle.nodeId !== '') held[keys[i]] = handle.nodeId;
      else held[keys[i]] = '';
    }
    // **THE MODE-SCOPED NAMES (W2)**: 'surface' and 'source' answer the arm the STANDING MODE toggles, so a caller reads one
    // pair whatever the editor. The per-editor names above stay beside them (a caller that wants the markdown arm still has it).
    held.surface = pageMode === 'rich' ? held.html : (pageMode === 'markdown' ? held.markdown : '');
    held.source = pageMode === 'rich' ? held.htmlSource : held.markdownSource;
    return held;
  }

  function paintLanding() {
    try {
      var answer = app.render.stage(PAGE_WORKSPACE).author(landingForest());
      if (answer && answer.status === 'refused') log('landing-author-refused', String(answer.reason));
      return answer;
    } catch (error) { log('landing-author-threw', String(error)); return null; }
  }
  function paintDocument() {
    if (!current || pageId === '') return null;
    try {
      var answer = app.render.stage(pageId).author(shellForest(current));
      if (answer && answer.status === 'refused') log('document-author-refused', String(answer.reason));
      if (answer && answer.status === 'accepted') paints = paints + 1;
      paintSeq = paintSeq + 1;
      pendingPaint = paintSeq;
      pendingRevision = typeof (answer && answer.revision) === 'number' ? answer.revision : 0;
      log('paint-authored', 'paint ' + paintSeq + ' page ' + pageId + ' revision ' + pendingRevision + ' status ' + String(answer && answer.status));
      // **THE SET FOLLOWS THE APPLY, NOT THE AUTHOR CALL (FR-23 §1's order rule, provident-electron@0.3.0).** author() only
      // RECORDS the intent: the apply lands on a microtask and REPLACES the page's layer, so a set resolved here names the
      // OUTGOING layer's ids — live at that instant, dead one turn later — and the editor's paint lands in nodes nobody will
      // see (the blank surface this stage carried a 150 ms re-settle for). The settle therefore waits for the descriptor the
      // apply itself emits: the page's own descriptor (nodeId === pageId) carrying THIS paint's revision (see the
      // stage-rendered subscription). A paint the pipeline REFUSED at author time schedules no apply, so no descriptor can
      // ever arrive for it: that arm settles here, after naming the refusal, and its settle is the one that reports
      // surfaces-missing — a named refusal, never a silent blank.
      if (!answer || answer.status !== 'accepted') settleSurfaces(0, pendingPaint);
      return answer;
    } catch (error) { log('document-author-threw', String(error)); return null; }
  }
  // **IS THE PAGE ON SCREEN?** (D-54's rule): a page the operator cannot see (a hidden section: no client rects) is not worth
  // a forest. \true\ when there is no DOM to ask (the main-side/twin paths keep their behaviour).
  function pageOnScreen() {
    if (typeof document === 'undefined') return true;
    if (pageId === '') return true;
    var node = typeof document.getElementById === 'function' ? document.getElementById(pageId) : null;
    if (!node || typeof node.getClientRects !== 'function') return true;
    return node.getClientRects().length > 0;
  }
  // **THE PAGE IS MEASURED, NOT ASSUMED — AND THAT IS D-60'S CLASS REACHED THROUGH THIS MODULE'S OWN SURFACE CONTRACT
  // (D-95's companion).** The host can apply a page's forest at the MOUNT ROOT while the page element is re-minted by a
  // composition between the author intent and its apply: author() still answers {status:'accepted', revision:n} and the
  // descriptor still arrives, so NOTHING on the bus says the page is empty — the only witness is the DOM. Measured
  // (stage_surface round trip, 980x720, fresh profile): the roots stood as direct children of #app, the page section
  // held 0 children, the overlay row's offsetParent became 'app' and both chips painted 74 px BELOW the stage's bottom.
  // The measurement is the page element and the ONE authored node every document forest carries (the overlay row); a page
  // that does not hold it is RE-SHOWN — the catalogue's own consumer arm (D-60: re-show after a composition) — bounded, and
  // every attempt is named on the console so a silent loop is impossible. The foundation ask (resolve the target by the
  // CURRENT element at apply time, or refuse render-target-unknown instead of minting at the root) is filed with it.
  function pageStanding() {
    if (typeof document === 'undefined') return true;
    if (pageId === '') return true;
    // ONLY A DOCUMENT PAGE AUTHORS THE OVERLAY ROW: the landing page (PAGE_WORKSPACE) deliberately does not, and 'current'
    // still names a document while the landing stands, so the page id — not 'current' — is what decides.
    if (pageId === PAGE_WORKSPACE) return true;
    if (current === null) return true;
    if (typeof document.getElementById !== 'function') return true;
    var page = document.getElementById(pageId);
    if (!page || typeof page.querySelector !== 'function') return false;
    return page.querySelector('[id="' + ID_OVERLAYS + '"]') !== null;
  }
  var reasserts = 0;
  function checkPageStanding() {
    if (pageStanding() === true) { reasserts = 0; return true; }
    if (reasserts >= 3) {
      statusLine = 'refused: page-not-mine (' + pageId + ')';
      reportStatus();
      log('page-reassert-failed', 'page ' + pageId + ' holds none of its authored roots after ' + reasserts + ' re-show(s)');
      return false;
    }
    reasserts = reasserts + 1;
    log('page-reassert', 'page ' + pageId + ' holds none of its authored roots (the apply landed outside it) — re-showing it, attempt ' + reasserts);
    var focused = rowId === '' ? app.tabs.focus(ROW_DECLARED_DOCUMENT) : app.tabs.focus(rowId);
    Promise.resolve(focused).then(function () {
      // THE RE-SHOW IS A PAINT (the descriptor it triggers re-checks): no timer, no polling loop.
      if (pageId !== '') paintDocument();
    }).catch(function (error) { log('page-reassert-threw', String(error)); });
    return false;
  }
  // **THE POST-APPLY READ** ('D-487'/CH-243): the page-scoped handle answers only once the apply landed, so the receipt is
  // built from a read of the APPLIED page — the wire ids the test then checks, never the authored ids.
  function settleSurfaces(attempt, forPaint, appliedLanded) {
    // **A RETRY BELONGS TO THE PAINT THAT STARTED IT** (measured): a chain armed by a composition descriptor can still be
    // walking its 40 ms steps when the operator's own paint replaces the layer, and a delivery from that chain would name the
    // replaced layer's ids. A newer paint took the page, so the chain stops — the newer paint's own descriptor settles it.
    if (typeof forPaint === 'number' && forPaint !== pendingPaint) {
      log('surfaces-settle', 'paint ' + forPaint + ' attempt ' + attempt + ' page ' + pageId + ' abandoned (a newer paint took the page)');
      return;
    }
    var held = resolveSurfaces();
    var complete = held.title !== '' && held.read !== '' && held.markdown !== '' && held.html !== ''
      && held.htmlRead !== '' && held.markdownSource !== '' && held.htmlSource !== '' && held.toggle !== '';
    log('surfaces-settle', 'paint ' + (typeof forPaint === 'number' ? forPaint : pendingPaint) + ' attempt ' + attempt + ' page ' + pageId + ' complete ' + complete + ' at ' + String(Date.now() % 1000000));
    if (!complete) {
      if (attempt < 12) setTimeout(function () { settleSurfaces(attempt + 1, forPaint, appliedLanded); }, 40);
      else {
        // **THE STAGE NAMES ITS OWN REFUSAL** (the review's "mode routes to an absent editor → a NAMED refusal"): a page it
        // could not read back is stated in the status line and reported, never left as a blank surface with no evidence.
        statusLine = 'refused: surfaces-missing (' + Object.keys(held).filter(function (key) { return held[key] === ''; }).join(',') + ')';
        surfaceIds = held;
        reportStatus();
        log('surfaces-missing', JSON.stringify(held));
      }
      return;
    }
    surfaceIds = held;
    reportStatus();
    deliver();
    // **THE PAGE IS MEASURED WHEN OUR OWN APPLY HAS LANDED (D-95's companion)**: the surfaces resolved, the set was delivered —
    // and the only remaining question the bus cannot answer is whether the forest landed INSIDE the page. The measurement is
    // taken ONLY on our own apply's descriptor (appliedLanded): a COMPOSITION descriptor arrives while the host is re-minting
    // the page, when an empty page is the transient intermediate state, not a break (measured: checking there produced three
    // needless re-shows on every flip, and the page was standing a frame later). A page that does not hold its own overlay row
    // after OUR apply is re-shown (bounded, logged by name); the paint this triggers comes back through this function, so the
    // retry is the pipeline's own turn, never a timer.
    if (appliedLanded === true) checkPageStanding();
  }

  function deliver() {
    if (!current) return;
    var routed = routeFor(current, pageMode);
    // **THE EDITOR SET** — the only cross-module route into a surface ('module:provident-stage.editor-set'): the payload is
    // shaped for the mode-selected editor and emitted QUIET (a set must not make the host re-emit a render event, D-461).
    if (routed.mode === 'markdown' || routed.mode === 'rich') {
      var payload = {
        documentId: current.id,
        caret: current.caret,
        // **THE RECORD'S SCROLL RIDES WITH THE CARET (U7a)**: the shell handed it over on 'document-open', so the editor that
        // owns the surface can put the operator back where they were reading/typing.
        scroll: typeof current.scroll === 'number' ? current.scroll : 0,
        // **THE ONE-SHOT RESTORE**: an OPEN asks the editor to place the caret/scroll it was handed; a repaint does not (a
        // repaint under a live caret must keep the operator's own position, which the editors already reconcile).
        restore: restorePending === true || (restoreUntil !== 0 && Date.now() < restoreUntil),
        mode: routed.mode,
        // **THE ROUTE IS NAMED** (W2): both editors subscribe to this ONE event name, so the payload says WHICH module it was
        // shaped for — the receiving editor ignores a set addressed to the other one instead of adopting a foreign document
        // (the html document's plain text must never become the markdown model, and vice versa).
        editor: routed.editor,
        flag: routed.flag,
        lossy: routed.lossy,
        // **THE PAGE-SCOPED WIRE IDS (W1, D-504's duplicate-id hazard)**: a runtime page and the declared page can BOTH carry
        // \editor-md-surface\, and \document.getElementById\ answers the earlier one — so the stage tells the editor WHICH node
        // this paint belongs to (the element carries the wire id as \data-node-id\). The ids are resolved AFTER the apply.
        // W1's own pair ('surfaceId'/'sourceId') stays the MARKDOWN arm's, because the markdown module reads those names; the
        // html editor's arms travel in their own fields (W2).
        surfaceId: surfaceIds.markdown || '',
        sourceId: surfaceIds.markdownSource || '',
        htmlSurfaceId: surfaceIds.html || '',
        htmlSourceId: surfaceIds.htmlSource || '',
        htmlReadId: surfaceIds.htmlRead || '',
        // ... AND THE PAGE ITSELF, so a stale wire id (a composition re-mints the page after the apply, D-60) is not a dead
        // end: the module falls back to the authored id INSIDE this page instead of painting nothing.
        pageId: pageId,
      };
      if (routed.mode === 'markdown') payload.text = routed.value;
      else payload.html = routed.value;
      // THE FLAG IS CONSUMED BY THE ONE SET IT WAS RAISED FOR: a descriptor settle (or a repaint) re-delivers, it never re-opens.
      restorePending = false;
      try { app.events.emit('editor-set', payload, { quiet: true }); } catch (error) { log('editor-set-threw', String(error)); }
    }
    // **THE READ ARM IS THE HTML MODULE'S PAINT (W2)**: an HTML document read in 'read' must show the RENDERED, SANITIZED
    // document, and the stage is not a sanitizer (one writer per node, one sanitizer home). So the stage FORWARDS the document
    // on its own event and the html module sanitizes + paints its authored 'editor-html-read'. A distinct event name (not
    // 'editor-set') is what keeps the markdown editor out of a read it has nothing to do with.
    if (routed.mode === 'read' && current.flag === 'html' && current.html !== '') {
      try {
        app.events.emit('editor-read', {
          documentId: current.id,
          html: current.html,
          text: current.text,
          pageId: pageId,
          readId: surfaceIds.htmlRead || '',
        }, { quiet: true });
      } catch (error) { log('editor-read-threw', String(error)); }
    }
    var receipt = {
      documentId: current.id,
      mode: routed.mode,
      editor: routed.editor,
      lines: routed.lines,
      caret: current.caret,
      // THE ORIGIN IS THE RECEIPT'S 'source' (§3); the payload's flag is named separately so both facts are readable.
      source: current.source,
      flag: routed.flag,
      lossy: routed.lossy,
      conversion: routed.conversion,
      setting: { mode: setting.mode, writable: setting.writable, reason: setting.reason },
      pageId: pageId,
      rowId: rowId,
      surfaceMode: surfaceModeNow(),
      surfaces: surfaceIds,
    };
    // ONE RECEIPT PER DISTINCT PAINT: the host can re-deliver events, and a receipt that repeats is noise, not evidence.
    var key = [receipt.documentId, receipt.mode, receipt.surfaceMode, receipt.source, receipt.flag, String(receipt.lines), String(receipt.caret), receipt.pageId, receipt.surfaces.title || '', receipt.surfaces.read || ''].join('|');
    if (key === lastHandoffKey) return;
    lastHandoffKey = key;
    try { app.events.emit('stage-handoff', receipt, { quiet: true }); } catch (error) { log('handoff-threw', String(error)); }
  }

  // ---- the two ways a page becomes active: the declared row, or a runtime row (the constraint authorizes it) -----
  function pageIdFor(documentId) {
    return 'stage-runtime-' + String(documentId).replace(new RegExp('[^A-Za-z0-9_-]', 'g'), '-');
  }
  function showDeclared(documentId) {
    rowId = '';
    template = ROW_DECLARED_DOCUMENT;
    pageId = PAGE_DOCUMENT;
    return app.tabs.focus(ROW_DECLARED_DOCUMENT).then(function (answer) {
      if (!answer || answer.status !== 'committed') log('declared-row-refused', String(answer && answer.reason));
      paintDocument();
      // **AN EARLY OPEN IS NOW VISIBLE ON ITS OWN (D-81, provident-electron@0.3.0).** This used to start a bounded
      // settlePageFocus watch: the host's per-ROW display drive let the LAST row naming the page win, so an inactive sibling
      // row (stage-runtime) hid a page the document's own row was showing, and the module had to re-focus until it stayed up.
      // 0.3.0 drives display once per PAGE (block iff ANY row targeting it is active), so the page an open brings up stays
      // up and the watch is DELETED — verify:display's P30-C rows drive three idle layout paints and require the page on
      // screen after every one, and the boot rows that used to need the re-focus are green without it.
      return answer;
    });
  }
  function showRuntime(doc) {
    var wanted = pageIdFor(doc.id);
    return app.tabs.open(ROW_RUNTIME_KEY, { target: wanted, label: doc.title, id: doc.id }).then(function (opened) {
      if (!opened || opened.status !== 'committed' || typeof opened.id !== 'string') {
        // THE FALLBACK IS THE DECLARED PAGE (the app's own open arm): a refused runtime row must not blank the stage.
        log('runtime-row-refused', String(opened && opened.reason));
        return showDeclared(doc.id);
      }
      rowId = opened.id;
      template = opened.id;
      pageId = wanted;
      paintDocument();
      return app.tabs.focus(opened.id);
    }).catch(function (error) {
      log('runtime-row-threw', String(error));
      return showDeclared(doc.id);
    });
  }
  function openDocument(doc) {
    current = doc;
    statusLine = 'opened ' + doc.id;
    lastHandoffKey = '';
    reasserts = 0;
    restorePending = true;
    restoreUntil = Date.now() + 700;
    if (doc.runtime === true) return showRuntime(doc);
    return showDeclared(doc.id);
  }
  function showWorkspace() {
    var closeRow = rowId === '' ? Promise.resolve(null) : app.tabs.close(rowId).catch(function () { return null; });
    rowId = '';
    template = '';
    pageId = PAGE_WORKSPACE;
    return closeRow.then(function () {
      paintLanding();
      return app.tabs.focus(ROW_DECLARED_WORKSPACE);
    }).catch(function (error) { log('workspace-show-threw', String(error)); });
  }

  // ---- the event IN: the payload the stage was handed --------------------------------------------------------
  function acceptPayload(payload) {
    var normalized = normalizePayload(payload);
    if (normalized.status === 'refused') { statusLine = 'refused: ' + normalized.reason; reportStatus(); return; }
    var doc = normalized.document;
    openDocument(doc);
  }
  // **THE RETRIEVAL HANDOFF** (§3): the payload's own 'render' flag arrives here; the SETTING decides the surface. The
  // stage adopts the payload's document members when it carries them, else its FIRST result — a result set is data, and
  // the stage shows the top row rather than inventing a document.
  function documentFromRetrieval(payload) {
    var direct = payload && typeof payload.documentId === 'string' && payload.documentId !== '';
    if (!direct) {
      var rows = payload && Array.isArray(payload.results) ? payload.results : [];
      var top = rows.length > 0 && rows[0] && typeof rows[0] === 'object' ? rows[0] : null;
      if (top === null) return null;
      return {
        documentId: typeof top.documentId === 'string' ? top.documentId : '',
        title: typeof top.title === 'string' ? top.title : (typeof top.documentId === 'string' ? top.documentId : ''),
        summary: typeof top.snippet === 'string' ? top.snippet : '',
        text: typeof top.text === 'string' ? top.text : (typeof top.snippet === 'string' ? top.snippet : ''),
        html: typeof top.html === 'string' ? top.html : undefined,
        render: payload.render,
        caret: 0,
        source: 'retrieval',
      };
    }
    return {
      documentId: payload.documentId,
      title: payload.title,
      summary: payload.summary,
      text: payload.text,
      html: payload.html,
      render: payload.render,
      caret: payload.caret,
      source: 'retrieval',
    };
  }
  app.events.on(RETRIEVAL_RESULT, function (event) {
    if (!event || !event.data) return;
    var doc = documentFromRetrieval(event.data);
    if (doc === null) { statusLine = 'refused: retrieval-result carried no document'; reportStatus(); return; }
    acceptPayload(doc);
  });
  // **THE CORPUS EVENT**: the stage is NOT the corpus's caller — it listens. A delta that names the CURRENT document
  // re-paints title and body from the delta; a removal returns the stage to the landing. This is the app's
  // 'onCorpusChanged', scoped to the one document the stage shows.
  app.events.on(CORPUS_CHANGED, function (event) {
    if (!event || !event.data) return;
    var data = event.data;
    if (!current) return;
    var rows = [];
    if (Array.isArray(data.changed)) rows = rows.concat(data.changed);
    if (Array.isArray(data.documents)) rows = rows.concat(data.documents);
    var found = null;
    for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i].id === current.id) found = rows[i];
    if (found !== null) {
      // **THE ECHO OF THE OPERATOR'S OWN EDIT IS NOT A CHANGE (U7a)**: the shell writes what the editor reports (it is the
      // record's one writer), and the store's 'corpus-changed' comes back with that very body. Repainting on it would re-author
      // the page under a live caret on EVERY keystroke — so a record that already equals this page's model is acknowledged and
      // dropped. A record that DIFFERS (an agent's write, an import) still repaints, which is the rule this handler exists for.
      var heldBody = typeof found.body === 'string' ? found.body : (typeof found.text === 'string' ? found.text : '');
      var heldHtml = typeof found.html === 'string' ? found.html : '';
      var heldTitle = typeof found.title === 'string' ? found.title : (current.title || '');
      // THE TITLE IS PART OF THE DOCUMENT: a RENAME carries the same body, and a body-only guard would swallow it.
      if (heldBody === (current.text || '') && heldTitle === (current.title || '')) {
        // A MARKDOWN WRITE CLEARS THE RECORD'S html (the shell saves the body it was handed), so an equal body with a
        // different html is OUR OWN echo as well: the html is taken from the record WITHOUT a repaint. (D-95: that empty
        // html is a FACT — a markdown document holds no html — and it is why the rich route UP-CONVERTS the text in
        // routeFor; the routing is the one place that value is manufactured, so this echo cannot empty a document.)
        if (heldHtml !== (current.html || '')) current.html = heldHtml;
        reportStatus();
        return;
      }
      adoptRecord(found);
      statusLine = 'corpus-changed: ' + current.id;
      // **A HIDDEN PAGE IS NOT REPAINTED** (D-54's rule): the delta is already in the model, and a page the operator cannot
      // see does not need a new forest — its cost is paid by every agent read (the SSR adapter's never-purged buffer). The
      // next show/focus/mode change paints it through the ordinary path.
      if (pageOnScreen() === false) { paintDirty = true; reportStatus(); return; }
      paintDirty = false;
      paintDocument();
      return;
    }
    if (Array.isArray(data.removed) && data.removed.indexOf(current.id) >= 0) {
      current = null;
      statusLine = 'closed (removed by the corpus module)';
      showWorkspace();
    }
  });
  function adoptRecord(record) {
    // ONE NORMALIZATION FOR THE EVENT PATH TOO: a corpus record carries 'body'/'html'; the routing needs BOTH shapes
    // (the rich surface is the html, so a text-only record is up-converted here rather than at paint time).
    var normalized = normalizePayload({
      documentId: String(record.id),
      title: typeof record.title === 'string' ? record.title : current.title,
      summary: typeof record.summary === 'string' ? record.summary : '',
      body: typeof record.body === 'string' ? record.body : (typeof record.text === 'string' ? record.text : ''),
      html: typeof record.html === 'string' ? record.html : '',
      render: typeof record.html === 'string' && record.html !== '' ? 'html' : 'markdown',
      caret: current.caret,
    });
    if (normalized.status !== 'ok') return;
    var doc = normalized.document;
    doc.source = 'corpus';
    doc.runtime = current.runtime;
    doc.caret = current.caret;
    current = doc;
    lastHandoffKey = '';
  }
  app.events.on(OWN_ACCEPT, function (event) { if (event && event.data) acceptPayload(event.data); });
  app.events.on(OWN_SET, function (event) { if (event && event.data) acceptPayload(event.data); });
  // **THE OPERATOR'S OPEN (U7a)**: the shell names the document (its own quiet \document-open\), this module adopts it on the
  // SAME path the agent's door uses. The payload carries the document's record (the shell's corpus mirror), the caret/scroll
  // the session record holds, and the mode the workspace setting holds — so the operator's page opens in the SAVED mode even
  // when this module's own setting read has not answered yet (the boot race D-70 measured), and it opens AT THE POSITION the
  // record holds. The mode is adopted only where no request is in flight: an answer already awaited is the newer fact.
  app.events.on(SHELL_OPEN, function (event) {
    if (!event || !event.data) return;
    var payload = event.data;
    var normalized = normalizePayload(payload);
    if (normalized.status === 'refused') { statusLine = 'refused: ' + normalized.reason; reportStatus(); return; }
    var asked = modeOf(payload.mode);
    if (asked !== '' && requested === '') { pageMode = asked; setting.mode = asked; }
    acceptPayload(payload);
  });
  app.events.on(OWN_SHOW, function (event) {
    var page = event && event.data && event.data.page === 'document' ? 'document' : 'workspace';
    if (page === 'workspace' || !current) { showWorkspace(); return; }
    openDocument(current);
  });
  app.events.on(OWN_MODE, function (event) {
    if (!event || !event.data) return;
    requestMode(typeof event.data.mode === 'string' ? event.data.mode : '');
  });
  // **THE SURFACE ARM'S BUS DOOR** (\stage_surface\): the agent asked, the page-local state flips, the page re-authors.
  app.events.on(OWN_SURFACE, function (event) {
    if (!event || !event.data) return;
    setSurfaceMode(typeof event.data.mode === 'string' ? event.data.mode : '');
  });
  // THE OPERATOR'S CARET: the editors own the surface and report what the operator left; the stage keeps the record so the
  // next set carries it back (the app's per-document display state, scoped to the surface it paints).
  app.events.on(EDITOR_MD_CHANGED, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || !current || data.documentId !== current.id) return;
    if (typeof data.caret === 'number' && isFinite(data.caret)) current.caret = Math.max(0, Math.floor(data.caret));
    // **THE OPERATOR'S MARKDOWN IS THE PAGE'S MODEL (W1)**: the markdown module owns the surface, so an edit it reports is the
    // newest fact about the document. The stage carries it so the SOURCE arm shows what was typed, the toggle back re-renders
    // it, and a re-apply cannot write a stale body under a live surface. (The rich arm's derived text is the html editor's own
    // business and is NOT adopted here: this is the markdown model, one source.)
    if (typeof data.text === 'string' && data.text !== current.text) {
      current.text = data.text;
      current.html = textToHtml(data.text);
      lastHandoffKey = '';
    }
  });
  app.events.on(EDITOR_HTML_CHANGED, function (event) {
    if (!event || !event.data || !current || event.data.documentId !== current.id) return;
    if (typeof event.data.caret === 'number' && isFinite(event.data.caret)) current.caret = Math.max(0, Math.floor(event.data.caret));
    // **AN ADOPTION IS NOT AN EDIT (D-95), AND THAT IS WHAT KEEPS A MODE SWITCH A ROUTING CHANGE.** This report is the value
    // THIS stage handed the surface: routeFor UP-CONVERTS a markdown document's text for the rich arm, so the surface
    // reporting it back is the routing's reflection, not the document's format. The caret above is kept; the CONTENT and the
    // FLAG are not touched — a markdown document stays markdown (its record carries no html, its read arm is its text, and
    // the rich arm is derived again on the next route). The operator's own doors (the rendered arm's input, the source arm's
    // input) report adopted:false and DO become the document, which is the rule below.
    if (event.data.adopted === true) return;
    // **THE OPERATOR'S HTML IS THE PAGE'S MODEL (W2)**: the html module owns the surface and the sanitizer, so a change it
    // reports is the newest fact about the document — and the value it reports is ALREADY sanitized (the module's answer is
    // 'sanitized: true'), which is why the stage adopts it verbatim and never re-sanitizes. Carrying it is what makes the read
    // arm, the source arm and the agent's read ONE document: a toggle re-renders the edit, and a re-apply cannot write a stale
    // body under a live surface.
    if (typeof event.data.html === 'string' && event.data.html !== current.html) {
      current.html = event.data.html;
      current.text = typeof event.data.text === 'string' ? event.data.text : textFromHtml(event.data.html);
      // **THE DOCUMENT IS HTML NOW, AND THE READ ARM MUST SHOW IT AS ONE (U7a)**: the shell persists the html the editor
      // reported, so the corpus record that comes back carries html — announcing the same flag here keeps the in-memory
      // document and the stored one the same document (an HTML payload's read arm is the sanitizer owner's rendered form).
      if (current.html !== '') current.flag = 'html';
      lastHandoffKey = '';
    }
  });

  // ---- the template stage builders: the page id each declared key shows ('C-10': a NAME resolved by the composition) --
  app.action('stage-page-workspace', function () { return PAGE_WORKSPACE; });
  app.action('stage-page-document', function () { return PAGE_DOCUMENT; });
  // **THE PAGE'S MODE BUTTON RETIRED WITH ITS ACTION (S1)**: stage-mode-control is gone — the operator's control is the
  // shell's settings-pane option now. THE REQUEST ROUTE SURVIVES because it is the AGENT'S door as well: stage_mode (the
  // tool) emits stage-mode, this handler forwards to requestMode, the shell writes and answers mode-applied.
  // **THE SURFACE TOGGLE (W1)**: one authored control, one page-local flip. The label the operator sees names the arm the
  // press reaches, so the state and the affordance cannot drift.
  app.action('stage-surface-toggle', function () {
    var next = surfaceModeNow() === 'wysiwyg' ? 'source' : 'wysiwyg';
    return setSurfaceMode(next);
  });
  // **A COMPOSITION RE-MINTS THE PAGE AFTER THE APPLY** (D-60): the host's tab composition can replace the stage page once
  // the stage has already painted it, so the wire ids a receipt carries may name DESTROYED nodes — and an editor that resolves
  // them finds nothing to paint (a blank surface with no refusal). Re-resolving and re-delivering puts the paint on the nodes
  // the operator is looking at; quiet emits mean this cannot loop (the handler authors nothing).
  // **AND THE DESCRIPTOR IS ALSO THE APPLY'S OWN SIGNAL** (FR-23 §1, provident-electron@0.3.0): the host hands it to the
  // AUTHORING module, keys it on the applied space's TARGET (so nodeId === pageId names THIS page and no sibling template
  // key can hide it), and carries the applied revision — which is what lets the stage tell an APPLY (settle, the layer the
  // set must address is the new one) from a COMPOSITION (no revision: re-mint, re-settle) without a timer.
  app.events.on('stage-rendered', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    if (!current || pageId === '') return;
    if (data.nodeId !== pageId) return;
    var applied = typeof data.revision === 'number' ? data.revision : 0;
    // **A COMPOSITION MAY ONLY RE-SETTLE WHEN NO APPLY OF OURS IS OUTSTANDING** (measured): a composition descriptor that
    // arrives between the author call and its apply would otherwise settle against the OUTGOING layer — complete ids, delivered
    // to the editor, dead one microtask later. While pendingRevision stands the apply is still coming, so the composition is
    // held and the apply's own descriptor does the settling. Once the apply has answered (pendingRevision consumed) a later
    // composition re-mints the page and DOES settle (D-60's race).
    var forThisPaint = applied === 0 ? pendingRevision === 0 : applied === pendingRevision;
    log('stage-rendered-settle', 'template ' + String(data.template) + ' revision ' + String(data.revision));
    log('stage-rendered-accepted', 'paint ' + pendingPaint + ' template ' + String(data.template) + ' nodeId ' + String(data.nodeId)
      + ' revision ' + String(data.revision) + ' settle ' + forThisPaint);
    if (forThisPaint !== true) return;
    // THE APPLY HAS ANSWERED: the revision is consumed, so a later composition descriptor is a NEW re-mint and settles.
    if (applied !== 0) pendingRevision = 0;
    // THE DEFERRED DELTA (the hidden-page rule) IS FLUSHED HERE WHEN THE PAGE IS BACK: a composition means the page stands.
    if (paintDirty === true) { paintDirty = false; paintDocument(); return; }
    // THE APPLY FOR THIS PAINT HAS LANDED (the descriptor carries its revision): this is the one settle that may MEASURE the page.
    settleSurfaces(0, pendingPaint, applied !== 0);
  });
  // THE LANDING CONTROL: a page button that returns to the landing (and releases the runtime rows).
  app.action('stage-workspace-control', function () { showWorkspace(); return { status: 'requested' }; });

  readSetting();
  reportStatus();
  log('provident-stage', 'stage client: pages ' + PAGE_WORKSPACE + '/' + PAGE_DOCUMENT + ', subscribes corpus-changed + retrieval-result + shell.mode-applied, requests modes');
}`

const manifest: AppModuleManifest = {
  name: 'provident-stage',
  // 1.4.0 — D-95 (2026-12-18): routeFor PERFORMS the conversion its receipt names (a MARKDOWN document's html arm is
  // `textToHtml(doc.text)`, never the record's empty html) and `lines` counts the delivered document; the page is MEASURED
  // after every settle (`pageStanding`) and re-shown, bounded and named, when its forest landed outside it (D-60's class —
  // `foundation-requests/FR-25`). No tool, no event and no answer member changed.
  // 1.5.0 — DR-8's two authored defs (2026-12-24, `SPEC` §11.3 UNBLOCKED by FR-29 in `provident-electron@0.6.0`): the
  // `editor-md-surface` handler array gains the Backspace-at-marker def and the composition pair. Additive only: no tool, no
  // event, no payload member, no route, and the stage still authors no document byte (N1/N2) and drives no retag (N3).
  version: '1.5.0',
  // THE DEPENDENCY EDGE, AND WHY: an 'editor-set' emitted before the editors' subscription stands is a lost wire, and the
  // resolver orders a dependency BEFORE its dependent — so the two editors activate first. Admission also refuses the
  // stage when the mode routing has no target. '>=1' (not caret) keeps a major bump from refusing the WHOLE module.
  requires: {
    modules: [
      { name: 'provident-editor-markdown', versionRange: '>=1' },
      { name: 'provident-editor-html', versionRange: '>=1' },
    ],
  },
  capabilities: {
    // A panes-less module has NO render space (the review's §1(b)): what this module owns is its own STAGE PAGES, declared
    // by template and authored through the page-scoped pipeline call. 'panes: []' says "no chrome" out loud.
    panes: [],
    // THREE KEYS, THREE OWN TARGETS (a duplicate 'target' has no guard — D-47's sibling — so a shared target would be a
    // silent last-writer-wins). 'stage-runtime' carries the CONSTRAINT that authorizes a runtime target ('D-503'): without
    // one, 'tabs.open' answers 'tabs-runtime-unvalidated'.
    templates: [
      { key: 'stage-workspace', label: 'Stage', target: 'stage-workspace', stage: 'stage-page-workspace' },
      { key: 'stage-doc', label: 'Document (stage)', target: 'stage-doc', stage: 'stage-page-document' },
      {
        key: 'stage-runtime',
        label: 'Documents (stage)',
        target: 'stage-doc',
        stage: 'stage-page-document',
        constraint: { address: ['tabs', 'stage-runtime'], id: 'stage-runtime-rows', constraint: 'function (ctx) { void ctx; return true; }' },
      },
    ],
    tools: ['stage_accept', 'stage_set', 'stage_show', 'stage_mode', 'stage_surface', 'stage_read'],
    publicTools: [
      { tool: 'stage_accept', name: 'stage_accept' },
      { tool: 'stage_set', name: 'stage_set' },
      { tool: 'stage_show', name: 'stage_show' },
      { tool: 'stage_mode', name: 'stage_mode' },
      { tool: 'stage_surface', name: 'stage_surface' },
      { tool: 'stage_read', name: 'stage_read' },
    ],
    // **ONE SHEET, PRESENTATION ONLY**: the source arms' textarea (a raw-text editor is monospace and scrolls) and the
    // toggle's own spacing ride here rather than on every authored node, because a per-element inline style is repeated on
    // every paint and the agent read (the 1 MB guard, D-54) pays for it. The class is shared by BOTH source arms (the
    // markdown one and, since W2, the html one): it is the STAGE's source-arm chrome, not an editor's. The DOCUMENT's
    // typography is the editors' sheets — they render those elements — and this one never styles the document.
    styles: [{
      id: 'provident-stage-surface-sheet',
      text: '.md-source{width:100%;box-sizing:border-box;min-height:10rem;font-family:monospace;font-size:13px;'
        + 'line-height:1.45;border:1px solid #ccc;border-radius:4px;padding:0.4rem}'
        + '.md-source:focus{outline:2px solid #7fa6d0;outline-offset:2px}'
        + '.stage-surface-toggle{margin:0.25rem 0 0.5rem;align-self:flex-start}'
        // **THE CHROME'S PLACEMENT AND THE DOCUMENT PAGE'S THREE RULES (S2)** — presentation only, no state: the page's
        // header block (title + lede summary + divider) and the overlay row's geometry. A per-element inline style here
        // would ride on EVERY paint and into every agent read (the read budget, D-54), so all of it lives in this sheet.
        //   · .stage-summary — the lede look: italic, muted, 1.5 line-height, a 62ch measure, and a margin that keeps it
        //     off the title (so the two blocks never collapse into one another).
        //   · .stage-divider — a 1px muted rule between the title/summary block and the body, in every mode.
        //   · .stage-overlays — the ZERO-HEIGHT STICKY row the two chips hang off: height: 0 means it claims no layout
        //     height (measured: the page is the same height with the row shown and hidden), position: sticky; bottom: 0
        //     keeps it in the bottom corners of the visible stage while the page scrolls, and pointer-events: none (the
        //     row AND the chips) means it can never eat a click or a text selection on the body under it.
        //   · .stage-overlay — the chip itself: small type, a muted colour and a SUBTLE TRANSLUCENT ground (light enough
        //     that the line it floats over stays legible), absolutely positioned at the row's bottom edge.
        //   · **S2b — THE FILL, THE MARGIN AND THE INSET** (the operator's follow-up: the chip still covered the last
        //     line). (a) .stage-doc-page makes the PAGE fill the stage: box-sizing: border-box is the whole answer,
        //     because the card is content-box, so a min-height that already subtracted its 2rem padding + 2px border
        //     ADDED them back and bought a scrollbar (measured then: 379 px page in a 456 px scrollport). With
        //     border-box the border box IS 100 % of the scrollport (measured: 456 in 456, scrollHeight == clientHeight).
        //     (b) .stage-overlay-mode / .stage-overlay-status are inset PAST the content box (-1rem, the card's own
        //     padding), so each chip aligns with the page's edge instead of the first/last character of a line: measured
        //     mode.left 135 against a text column starting at 151, status.right 860 against text ending at 844, both
        //     still inside the page's box (134…861). (c) .stage-body is the BODY REGION's bottom inset — 2.25rem
        //     (36 px) = the measured 17 px chip + a 19 px gap — and it belongs to the body rather than to the page
        //     because the overlay row stands at the flow's END: a page's own bottom padding would sit BELOW the row and
        //     leave the last line where it was. Measured at the very end of a 48-paragraph page: last line bottom 575
        //     against chip tops 612 (before S2b: 608 against 611 — a 3 px miss).
        //   · **S2c — THE ROW STANDS ON THE PAGE's CONTENT BOTTOM** (the operator: "the chips still render at the bottom
        //     of the displayed BODY, not the bottom of the entire STAGE"). Three rules, no node:
        //     (a) .stage-doc-page{padding-bottom:0} — the sticky row is CLAMPED to its containing block (the page's
        //     content box), so the card's 1rem bottom padding is a floor 17 px above the stage's edge: measured at the
        //     very end of the long page, the chips stopped 16.8 px short. The bottom padding is invisible anyway (the
        //     body's own 36 px inset stands over it, and the row is the last flow item).
        //     (b) .stage-doc-page[style*="display: block"]{display:flex!important;flex-direction:column} — the COLUMN
        //     whose free space the row claims (see the documentPage note: the host writes the page's display inline on
        //     every activation, so the rule is conditioned on the host's own shown value and the hide path is untouched).
        //     (c) .stage-overlays{margin-top:auto} — the row's flow place becomes the page's content bottom, which is
        //     BELOW the fold while the page has free space (the state sticky needs to pin at all) and the flow's end when
        //     it does not. Measured after: short page at rest −1 px, long page at scrollTop 0 0, at the end −1.4, at
        //     mid-scroll 0 (before: −60 / 0 / −16.8 / 0).
        //     The toggle keeps its shrink-to-fit width as a flex item (align-self:flex-start); one measured cost of the
        //     column is that sibling margins no longer COLLAPSE, so the gap divider→body grows by 14.3 px.
        + '.stage-summary{font-style:italic;color:#6b7785;line-height:1.5;max-width:62ch;margin:0.3rem 0 0.7rem}'
        + '.stage-divider{border:0;border-top:1px solid #d5dbe2;margin:0.6rem 0}'
        + '.stage-doc-page{box-sizing:border-box;min-height:100%;padding-bottom:0}'
        + '.stage-doc-page[style*="display: block"]{display:flex!important;flex-direction:column}'
        + '.stage-doc-page .stage-body{padding-bottom:2.25rem}'
        + '.stage-overlays{position:sticky;bottom:0;height:0;display:flex;justify-content:space-between;pointer-events:none;margin-top:auto}'
        + '.stage-overlay{position:absolute;bottom:0;z-index:2;font-size:0.7rem;line-height:1.25;color:#6b7785;'
        + 'background:rgba(247,249,251,0.62);padding:0.1rem 0.4rem;border-radius:0.25rem;pointer-events:none;white-space:nowrap}'
        + '.stage-overlay-mode{left:-1rem}'
        + '.stage-overlay-status{right:-1rem}',
    }],
  },
  entry,
  client,
}

export default manifest
