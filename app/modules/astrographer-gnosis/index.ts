// modules/astrographer-gnosis/index.ts — THE GNOSIS ENGINE SURFACE (SPEC-modular-split §1, unit U5 of the corrected order
// editors → corpus → stage → retrieval → GNOSIS → shell).
//
// WHAT IT OWNS (the declaration, read from `module.list`):
//   · `services: [{name: 'gnosis', endpoint: 'http://127.0.0.1:3788', methods: ['GET', 'POST']}]` — **ITS OWN DECLARATION**.
//     A service name is MODULE-SCOPED (`ctx.service(name)` resolves against the caller's own manifest), so the app's and the
//     retrieval module's declarations neither shadow nor are shadowed by this one; the census carries three rows and each
//     module calls its own. GET is the SSE stream (`/rag/stream`) and the status probe (`/engine/status`); POST is the query
//     and the whole wiki/document CRUD family.
//   · `tools` — the TWENTY-THREE engine tools under the SAME ids the app answers (`gnosis_status`, `gnosis_query`,
//     `gnosis_stream`, `gnosis_sync`, `gnosis_wiki_{list,get,create}`, `gnosis_document_{list,get,create,update,delete,
//     publish,unpublish,archive}`) plus C2-lite's two READ-ONLY graph reads (`gnosis_nodes`, `gnosis_edges` —
//     `SPEC-impact-cascade` §2: they read back what a chunked sync wrote), E1a's two READ-ONLY fact reads
//     (`gnosis_fact_list`, `gnosis_fact_get` — ER-01's served fact surface, `engine-requests/ER-01-fact-read-surface.md`),
//     E1c's ONE fact write (`gnosis_fact_create` — ER-01W's `POST /graph/facts`, which now also carries the fact's settable
//     HOME node), ER2's TWO lifecycle writes (`gnosis_fact_update`/`gnosis_fact_delete` — ER-02's
//     `POST /graph/facts/:fact_key/{update,delete}`, `ed6362b`) and **`gnosis_batch_preview`** (`SPEC-batched-commit` §6,
//     unit `batch-preview-1` — the engine's `POST /batch` under `dryRun:true`, preview-only: it writes nothing — and, since the
//     ENGINE COMMIT ARM, the BUS door that commits a bundle's write set under `dryRun:false` (`kind:'batch-commit'`;
//     `SPEC-batched-commit` §13)).
//     A duplicate BARE tool id is a logged `declaration-duplicate` (D-44); the handlers, the MCP names
//     (`module:astrographer-gnosis.<tool>`) and the public leaves are per-module, so nothing is shadowed.
//   · `publicTools` — the FIFTEEN `engine_*` leaves plus the reference `gnosis.*` names this module answers, C2-lite's
//     two graph leaves (`rag.gnosis_nodes`, `rag.gnosis_edges`), E1a's two fact leaves (`rag.gnosis_facts`,
//     `rag.gnosis_fact`), E1c's one write leaf (`rag.gnosis_fact_create`), ER2's two lifecycle leaves
//     (`rag.gnosis_fact_update`, `rag.gnosis_fact_delete`) and the batch preview's ONE leaf
//     (`rag.gnosis_batch_preview` — NOT `rag.batch`, which is the corpus's `edit_batch` alias), because one public name has
//     ONE owner: a duplicate leaf refuses the WHOLE module (`app-namespace-claimed`), and the app already owns every
//     `gnosis.*` public name (`rag.gnosis`, `rag.gnosis_status`, `rag.gnosis_documents`, …). Nothing here collides.
//   · `panes` — the FOUR engine panes under **THE MODULE'S OWN pane ids**: `pane-gnosis-engine-query`,
//     `pane-gnosis-engine-status`, `pane-gnosis-engine-documents`, `pane-gnosis-engine-wikis`. A same-id declaration
//     (`pane-gnosis-query`, …) would be a DEAD HANDLE: `paneDeclarationsOf` keeps both, the composition seats the first
//     declarer, and `paneBody(module, paneId)` answers only the FIRST owner, so this module's `render.pane(...)` would be
//     `render-foreign` at every mutation with no boot-time note (D-47). The ids are therefore prefixed, exactly as the
//     corpus module's are.
//   · `requests` — the TEN tools this module's CLIENT half calls (its panes) — the own-module call route (`ctx.call` never
//     leaves a module, `call-foreign`).
//   · NO templates, NO storage, NO addresses, NO settings, NO families, NO dialogues — and **NO `requires`**: this module
//     never calls another module's tool, and its corpus MIRROR is fed by `module:astrographer-corpus.corpus-changed` (the
//     only cross-module route the framework has: `D-375` lets a listener name ANY module event, `D-377` delivers it), so a
//     dependency edge would buy nothing and a bad range could refuse the whole module.
//
// **THE MIRROR, AND WHERE ITS AUTHORITY LIES.** The engine's store starts empty, so the module pushes each document as a
// graph document before a query — incremental by body/title hash, tracked by the engine's document id + revision. Those
// documents are NOT this module's: **the corpus belongs to `astrographer-corpus`** (spec §1). What moved here is the app's
// `gnosisMirror` OBJECT and its sync functions; what could not move is the app's private `byId` corpus it used to read. The
// authority is now the corpus module's OWN event: the mirror is seeded from the shared authored corpus (so a query answers
// before the first delta lands) and converges on the truth from `module:astrographer-corpus.corpus-changed` — full set,
// `changed`, `removed` — exactly the arm `astrographer-retrieval` uses for its own mirror.
//
// **C1b: THE PAYLOAD IS THE CHUNK GRAPH** (`SPEC-impact-cascade` §3, landed after C1a's corpus-side ledger). One `Content`
// node per LIVE chunk with `node_id` = the corpus-minted `<documentId>/c<n>` chunkId, the RETAINED ledger rows sent as
// `Content` nodes with `value:''` (a citation target that still RESOLVES — the engine refuses a DANGLING citation, P-SM-3),
// `NextSection` along the chain, `DocChild` where the ledger's `headingPath` nests, one `Link` per `links[]` entry to the
// TARGET'S HEAD CHUNK, **skipping an unresolved target** (a BROKEN link makes the whole document UNPUBLISHABLE,
// `gnosis.md:647`), exactly one `DocHead`/one `DocEnd` (the engine refuses any other count), and **no `body` node**. The
// sync's answer names the census it built (`chunks`, `tombstoned`, `skipped`, `sent`) **and the stale-precondition answers it
// met (`conflicts` — D-98, beside `skipped`, bounded at 20 with `conflictBound`/`conflictsDropped`)**, and its hash guard
// covers the chunk set + the link set + the resolution, not `body|title`.
//
// **D-98: THE TWO-STORE DIVERGENCE IS NAMED, AND REPAIRED ONCE.** The mirror's `revision` is the base the next write presents
// as `body.base_revision`, and ANY engine-side write (`gnosis_document_update`, a publish that bumps, another consumer) can
// outrun it. The engine's answer to a stale base is a 409 `conflict` and it writes NOTHING, so before this unit the module
// read it as "no result": the pass answered `{sent:N, skipped:[]}` with no reason, the engine kept its own text, a second
// pass answered `sent:0`, and the corpus kept its own — two stores disagreeing and no answer naming it. The resolution rule
// is that **the corpus is this deployment's source of truth**: on a `conflict` the pass re-reads the engine's CURRENT revision
// on the document read route and retries the same graph ONCE with that fresh base; a second 409 (or a refused re-read) is
// `conflict-unresolved` for that document, it is NOT counted as sent, and every answer carries the named conflict
// (`{documentId, engineRevision, heldRevision, outcome:'retried'|'unresolved'}`). One retry, then report — never a write-back
// loop, and never a weakened hash guard.
//
// **NO SECOND AUDIT RECORD** (U4's finding, and the review's §3 U5 invariant flag). The app's gnosis tools wrote its
// `queryAudit` RING; that ring is the SECOND writer of the one audit record and dies with the app at U6. The ONE record is
// `astrographer-retrieval`'s family (`retrieval-audit`). This module therefore writes NOTHING: an engine query is reported as
// `module:astrographer-gnosis.query-made` (quiet) — `{query, mode, filters, resultCount, outcome, store: 'gnosis',
// audited: false}` — so the provenance is visible on the bus without a second writer, and a consumer that wants it in the
// record forwards it to retrieval rather than this module minting a rival.
//
// **IT ALSO ANSWERS THE GRAPH VIEW'S CLUSTER REQUEST** (`FOUNDATION-UPDATE.md` HUNDRED-AND-SIXTEENTH). `provident-graph-view`
// cannot call this module's tools (`ctx.call` never leaves a module) and `gnosis-changed` carries ONE CRUD `{op, value}`,
// never the LIST — so the view ASKS `module:provident-graph-view.cluster-request {requestId, cluster:'gnosis'}` and this
// module's CLIENT half answers `module:astrographer-gnosis.cluster-reply {requestId, cluster:{nodes, edges}, reason?,
// truncated?}` **built from ITS OWN tools** (`gnosis_wiki_list` + `gnosis_document_list`, the same own-module `app.call`
// door its panes use): one node per wiki (`kind:'wiki'`), one per document (`kind:'document'`), one `contains` edge from the
// wiki to each document. The answer is CAPPED (60 wikis / 120 documents) and says so (`truncated`); an engine it cannot read
// answers an EMPTY cluster WITH `reason:'engine-unavailable'` — never silence, because the view has no absence signal on the
// wire and would otherwise wait for its own timeout (D-57). No storage/family/tool is added: the reply is a bus event, and
// the two tools were already declared in `requests` for the panes.
//
// THE STRANGLER (this unit does NOT swap anything): `astrographer-app` keeps its own gnosis mirror, its own fifteen tools,
// its own four panes, its own `gnosis.*` leaves and its own audit ring; this module is loaded beside it. **THE VISIBLE COST
// IS FOUR DUPLICATE PANES**: the right zone shows both the app's `pane-gnosis-{query,status,documents,wikis}` and this
// module's `pane-gnosis-engine-{query,status,documents,wikis}` — same content, two owners, until U6 deletes the app's four.
// The app's suites are untouched.
//
// **AND THE COST IS NOT ONLY VISIBLE — IT IS MEASURED, AND IT BLOCKS THE APP'S OWN HARNESS (U5's finding).** A pane is not
// free in the agent's read: `provident.get_rendered_html` answers `{renderedHtml, ssrHtml}`, and `ssrHtml` is 99.5% the
// `<style id="preempt-dynamic-styles">` block the SSR adapter accumulates — a rule per element minted, never purged when the
// element is removed (`SSRFragmentAdapter.removeEl` detaches the node and leaves its rule). So the fragment grows for the
// life of a session and the read crosses the MCP guard (1 MB) — at which point the tool answers a DIGEST with NO
// `renderedHtml` at all. Measured here: the app alone ends `scripts/verify.mjs` at 655 KB of SSR (727 KB of payload) — 273 KB
// of headroom — while FOUR MORE PANES cost ~146 KB at boot and ~450 KB across the same run, so the suite's read truncates at
// ~60% of its rows. **THIS MODULE'S FOUR PANES ARE THEREFORE ONE ORDERING DECISION AWAY FROM GREEN**: either the app's four
// duplicate gnosis panes retire in the same pass (the U6 pane half, which restores the pane count to 10), or the foundation
// purges the dynamic style buffer / streams the guarded read (DEFECTS D-54/D-55). The engine battery (`npm run verify:gnosis`,
// 45/45) and an isolated drive of this module's own rows are UNAFFECTED — they never reach the ceiling.
import type { AppModuleManifest } from '../module-types.js'
import { DOCS, paneBodyId, paneHeadId, paneNodeId } from '../shared/corpus.js'
import { CHUNKS_SOURCE } from '../shared/chunks.js'
import { button, input, pane } from '../shared/pane.js'

const DOC_JSON = JSON.stringify(DOCS)

// THE FOUR PANES, authored as the content-only shape the foundation composes (the host owns the container, the head row, the
// grip, the collapse control and the resize strip; this module contributes the title and the body). Every control id is
// prefixed `gnosis-engine-`, so the app's own gnosis controls keep their ids and neither pane can address the other's nodes.
const queryPane = pane({
  name: 'gnosis-engine-query',
  title: 'Gnosis · Query',
  body: [
    { type: 'div', css: { classes: ['hint'] }, content: 'Query the Gnosis engine (astrographer-gnosis)' },
    input('gnosis-engine-query-input', 'gnosis-engine-query-edit', 'input', { placeholder: 'Ask the engine…' }),
    button('gnosis-engine-query-submit', 'Submit', 'gnosis-engine-query-submit'),
  ],
})
const statusPane = pane({
  name: 'gnosis-engine-status',
  title: 'Gnosis · Status',
  body: [
    { type: 'div', css: { classes: ['hint'] }, content: 'Engine state' },
    button('gnosis-engine-status-refresh', 'Refresh', 'gnosis-engine-status-refresh'),
  ],
})
const documentsPane = pane({
  name: 'gnosis-engine-documents',
  title: 'Gnosis · Documents',
  body: [
    input('gnosis-engine-doc-title', 'gnosis-engine-doc-title-edit', 'input', { placeholder: 'document title' }),
    button('gnosis-engine-doc-create', 'Create', 'gnosis-engine-doc-create'),
    button('gnosis-engine-doc-publish', 'Publish', 'gnosis-engine-doc-publish'),
    button('gnosis-engine-doc-unpublish', 'Unpublish', 'gnosis-engine-doc-unpublish'),
    button('gnosis-engine-doc-archive', 'Archive', 'gnosis-engine-doc-archive'),
    button('gnosis-engine-doc-delete', 'Delete', 'gnosis-engine-doc-delete'),
    button('gnosis-engine-documents-refresh', 'Refresh', 'gnosis-engine-documents-refresh'),
  ],
})
const wikisPane = pane({
  name: 'gnosis-engine-wikis',
  title: 'Gnosis · Wikis',
  body: [
    input('gnosis-engine-wiki-name', 'gnosis-engine-wiki-name-edit', 'input', { placeholder: 'wiki name' }),
    button('gnosis-engine-wiki-create', 'Create', 'gnosis-engine-wiki-create'),
    button('gnosis-engine-wikis-refresh', 'Refresh', 'gnosis-engine-wikis-refresh'),
  ],
})

// ---- the main half: the engine surface, the corpus MIRROR, and the fifteen tools ---------------------------------------
// The engine bodies are MOVED from `astrographer-app`, unchanged apart from (a) the module's name, (b) the mirror's feed (the
// corpus module's event instead of the app's private `byId`), and (c) the audit: no `auditRecord`, one quiet `query-made`.
const entry = `function (ctx) {
  var MODULE = 'astrographer-gnosis';
  var SEED = ${DOC_JSON};
  // **THIS ACTIVATION'S OWN TOKEN** (§10.1's ask correlation, and the corpus's own convention): minted once per activation so
  // two processes' \`policy-\`/reply ids can never collide, and so a late reply from a previous activation is ignorable.
  var EPOCH = String(Date.now()) + '-' + String(Math.floor(Math.random() * 1e6));

  // ---- THE CORPUS MIRROR: the authored seed, then the corpus module's OWN delta ------------------------------------
  // THIS MODULE OWNS NO CORPUS (spec §1: the corpus is the corpus module's). The engine store is fed from this mirror; the
  // mirror's authority is 'module:astrographer-corpus.corpus-changed' (the only cross-module route: 'D-375' lets a listener
  // name ANY module event, 'D-377' delivers it). The authored seed is the shared corpus the corpus module also seeds from, so
  // a query answers before the first delta lands; every later full emit and every delta converges the mirror on the truth.
  var byId = {};
  function normalizeDoc(d, old) {
    return {
      id: d.id,
      title: typeof d.title === 'string' ? d.title : (old && old.title) || '',
      folder: typeof d.folder === 'string' ? d.folder : (old && old.folder) || '',
      summary: typeof d.summary === 'string' ? d.summary : (old && typeof old.summary === 'string' ? old.summary : ''),
      body: typeof d.body === 'string' ? d.body : (old && typeof old.body === 'string' ? old.body : ''),
      links: Array.isArray(d.links) ? d.links.slice() : (old && Array.isArray(old.links) ? old.links.slice() : []),
      tags: Array.isArray(d.tags) ? d.tags.slice() : (old && Array.isArray(old.tags) ? old.tags.slice() : []),
      // **C1a: THE LEDGER CROSSES THE MIRROR.** This whitelist is what C1b builds the engine payload from, so a field it
      // does not name is dropped here and never reaches the wire: the corpus's chunkIds would exist only in the corpus.
      chunks: Array.isArray(d.chunks) ? d.chunks.slice() : (old && Array.isArray(old.chunks) ? old.chunks.slice() : []),
    };
  }
  function find(id) { return Object.prototype.hasOwnProperty.call(byId, id) ? byId[id] : null; }
  for (var seedIndex = 0; seedIndex < SEED.length; seedIndex++) byId[SEED[seedIndex].id] = normalizeDoc(SEED[seedIndex], null);
  function applyCorpusDelta(data) {
    if (!data || typeof data !== 'object') return;
    if (Array.isArray(data.documents)) {
      var next = {};
      for (var i = 0; i < data.documents.length; i++) {
        var doc = data.documents[i];
        if (!doc || typeof doc.id !== 'string' || doc.id === '') continue;
        next[doc.id] = normalizeDoc(doc, find(doc.id));
      }
      byId = next;
      return;
    }
    if (Array.isArray(data.changed)) {
      for (var c = 0; c < data.changed.length; c++) {
        var changed = data.changed[c];
        if (!changed || typeof changed.id !== 'string' || changed.id === '') continue;
        byId[changed.id] = normalizeDoc(changed, find(changed.id));
      }
    }
    if (Array.isArray(data.removed)) {
      for (var r = 0; r < data.removed.length; r++) {
        var gone = data.removed[r];
        if (typeof gone === 'string' && gone !== '') delete byId[gone];
      }
    }
  }
  ctx.events.on('module:astrographer-corpus.corpus-changed', function (event) {
    if (!event || !event.data) return;
    applyCorpusDelta(event.data);
  });

  // ---- the Gnosis engine: a DECLARED service (capabilities.services) ----
  // The tool door AWAITS an async handler (foundation CH-231 / D-493), so every engine call below is an async tool answering
  // its settled value: a query returns the engine's result envelope, a CRUD call returns its document/wiki view, and no
  // cache/pending marker stands between caller and answer.
  var gnosis = { report: null };
  function gnosisParsed(answer) {
    if (!answer || answer.status !== 'answered') return { state: 'Unreachable', reason: answer ? answer.reason : 'service-unreachable' };
    try {
      var held = JSON.parse(answer.body);
      return held !== null && typeof held === 'object' ? held : { state: 'Unreachable', reason: 'gnosis-malformed' };
    } catch (error) {
      return { state: 'Unreachable', reason: 'gnosis-malformed' };
    }
  }
  function gnosisRefresh() {
    return ctx.service('gnosis').request({ method: 'GET', path: '/engine/status' }).then(function (answer) {
      gnosis.report = gnosisParsed(answer);
      try { ctx.events.emit('gnosis-status', { report: gnosis.report }, { quiet: true }); } catch (error) { /* best effort */ }
      return gnosis.report;
    }).catch(function (error) {
      gnosis.report = { state: 'Unreachable', reason: String(error) };
      try { ctx.events.emit('gnosis-status', { report: gnosis.report }, { quiet: true }); } catch (error) { /* best effort */ }
      return gnosis.report;
    });
  }
  gnosisRefresh();
  // ---- THE SERVICE'S OWN STATE, ON THE SETTINGS PANE (D, \`provident-electron@0.4.0\`) -------------------------------
  // **WHAT THE HOST EXPOSES, AND WHAT IT DOES NOT.** 0.4.0's supervisor has ONE operator read — \`the preload's services.status() read\`
  // (the preload's member, \`state\`/\`mode\`/\`endpoint\`/\`pid\`/\`exitCode\`/\`reason\`/\`probe\`/\`digest\`/\`approval\`/\`logs\`) — and it is a
  // RENDERER read: no module-facing member carries it, and this module's own bus carries no service state either. What the
  // MAIN half DOES have is \`ctx.service(name).state()\` (\`ServiceStateView\`: \`status\`, \`endpoint?\`, \`code?\`, \`reason?\`, \`probe?\`),
  // and the supervisor emits \`service-ready\`/\`service-exited\`/\`service-stopped\`/\`service-refused\` on THIS module's bus. So the
  // operator's row is fed from those two, and it says exactly what they say — the state and the probe it waited on — with no
  // invented member (\`service-service-status\`'s absence is recorded in \`DEFECTS.md\`, not papered over).
  var SERVICE_STATE_EVENT = 'gnosis-service-state';
  function publishServiceState(why) {
    var view = null;
    try { view = ctx.service('gnosis').state(); } catch (error) { view = null; }
    try { ctx.events.emit(SERVICE_STATE_EVENT, { state: view, why: why }, { quiet: true }); } catch (error) { /* the pane's row is best effort */ }
  }
  // **THE PANE'S ASK IS ANSWERED (D, adversarial fix this pass)**: the activation snapshot can land before the shell's own
  // subscription (module order), and a service that never starts emits no host event — so the row asks and this half answers.
  try {
    ctx.events.on('module:astrographer-shell.service-state-request', function () { publishServiceState('ask'); });
  } catch (error) { ctx.log('service-state', 'state-ask subscription refused: ' + String(error)); }
  var SERVICE_EVENTS = ['service-ready', 'service-exited', 'service-stopped', 'service-refused'];
  for (var se = 0; se < SERVICE_EVENTS.length; se++) {
    try {
      ctx.events.on(SERVICE_EVENTS[se], function () { publishServiceState(SERVICE_EVENTS[se]); });
    } catch (error) { ctx.log('service-state', 'subscription refused for ' + SERVICE_EVENTS[se] + ': ' + String(error)); }
  }
  // THE ACTIVATION'S OWN SNAPSHOT: the spawn is QUEUED after this entry returns (\`D-596\`'s ruling 4), so the first state read
  // is \`starting\` (or \`stopped\`/\`approval-required\`, or \`ready\` for a legacy declaration) — which is the honest first answer.
  publishServiceState('activation');
  // **THE SECOND PUBLISH IS THE MEASURED FIX FOR THE BOOT-ORDER RACE**: the shell's client half mounts its subscription after this
  // entry, so a single emit can land in an empty room — and a service that never starts emits no host event at all, so the row would
  // sit at 'unknown' for the session. TWO publishes, and NO ask: an ask FROM the pane was the first shape and it cost a render turn on
  // every paint (measured by the display battery's idle-paint row).
  try { setTimeout(function () { publishServiceState('activation-late'); }, 900); } catch (error) { /* no timer: one publish stands */ }
  // ---- the Gnosis corpus mirror ---------------------------------------------------------------------------------
  // The mirror is incremental by body/title hash and tracked by the engine's document id + revision (the engine's
  // optimistic-concurrency base).
  var gnosisMirror = { wiki: null, docs: {} };
  function gnosisCall(path, method, payload) {
    var envelope = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: payload });
    return ctx.service('gnosis').request({ method: method, path: path, body: envelope }).then(function (answer) {
      if (!answer || answer.status !== 'answered') return null;
      try { return JSON.parse(answer.body); } catch (error) { return null; }
    }).catch(function () { return null; });
  }
  // **A REFUSAL NAMES ITS CAUSE — THE ENGINE'S AUTH TIER IS NOT AN ANONYMOUS \`refused\`** (DEFECTS D-106). \`gnosisCall\` above
  // answers the parsed envelope or \`null\`, which is right for the SYNC readers (they count what landed and say nothing when
  // nothing did) and wrong for the ten CRUD tools: \`gnosisCrudRun\` reduced EVERY non-answer to \`{status:'refused'}\`, so the
  // engine's \`401 {code:'unauthenticated'}\` and the host's \`service-unreachable\` were the same shape — and D-103's whole
  // symptom ("the door calls a host-spawned engine and gets 401") reached the operator as a refusal with no cause at all.
  //
  // The THREE arms are three different facts, and each carries the party that said it:
  //   · the DOOR refused (no answer): \`reason\` is the host's own word (\`service-disabled\`, \`service-approval-required\`,
  //     \`service-not-ready\`, \`service-unreachable\`, \`service-timeout\`), \`message\` the host's sentence;
  //   · the ENGINE refused at its AUTH TIER (\`401 {code:'unauthenticated'}\`): \`engine-unavailable\` — the class \`P9\` already
  //     ruled for the batch arm ("the engine's auth tier refused before anything was judged") — with \`engineCode\`;
  //   · the ENGINE refused the OPERATION (an envelope \`{payload:{method,error:{code,message}}}\`): \`engine-refused\`, with the
  //     engine's \`engineCode\` and its message verbatim (the refusal word is this module's, the sentence is the other party's).
  // A body that parses to no object at all is \`gnosis-malformed\`, the word this module already uses for it.
  function gnosisEngineRefusal(body, statusCode) {
    var held = body !== null && typeof body === 'object' && !Array.isArray(body) ? body : null;
    var code = held !== null && typeof held.code === 'string' ? held.code : '';
    var message = held !== null && typeof held.message === 'string' ? held.message : '';
    // **THE AUTH TIER IS DECIDED BY THE STATUS TOO** (adversarial finding, this pass): a \`401\` whose body is a bare sentence
    // (\`{"detail":"missing bearer token"}\`, plain text, an envelope that carries a \`payload\`) used to fall through to the
    // envelope tail and lose BOTH the tier and the cause. The status is the transport's own fact, so it decides first, and the
    // body only refines the sentence.
    if (code === 'unauthenticated' || statusCode === 401) {
      return {
        reason: 'engine-unavailable',
        engineCode: 'unauthenticated',
        message: 'the engine refused the request at its auth tier (' + (code === '' ? '401' : code) + '): '
          + (message !== '' ? message : 'a valid Bearer token is required')
          + ' — the service door presented no credential, which is what happens when the host starts a token-printing engine itself (DEFECTS D-103)',
      };
    }
    // **A BODY THE TRANSPORT HOST WROTE IS NOT THE ENGINE'S VOICE** (adversarial finding): \`bridge_path_refused\`,
    // \`bridge_unreachable\`, \`bridge_commit_refused\`, \`bridge_method_refused\` are the ADAPTER speaking — the engine never saw
    // the request — so they are the engine-unavailable class, exactly as the batch arm already rules (\`BATCH_HOST_CODES\`).
    if (BATCH_HOST_CODES[code] === true) {
      return {
        reason: 'engine-unavailable',
        engineCode: code,
        message: 'the transport host refused the request (' + code + '): ' + (message !== '' ? message : code),
      };
    }
    return {
      reason: 'engine-refused',
      ...(code === '' ? {} : { engineCode: code }),
      message: message !== '' ? message : 'the engine refused the request with no {code, message} body',
    };
  }
  /**
   * The CRUD arm's reader: the parsed envelope AND, when there is none, the named cause. Never \`null\`-for-everything — the
   * defect above — and never a thrown error out of a refusal (a door that refuses is not a failure of this module).
   */
  function gnosisCallNamed(path, method, payload) {
    var envelope = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: payload });
    return ctx.service('gnosis').request({ method: method, path: path, body: envelope }).then(function (answer) {
      if (!answer || answer.status !== 'answered') {
        // THE DOOR'S OWN WORD IS PASSED THROUGH, and the supervisor's closed set always carries one (\`service-disabled\`,
        // \`service-approval-required\`, \`service-not-ready\`, \`service-exited\`, \`service-start-failed\`,
        // \`service-auth-unavailable\`, \`service-body-refused\`, \`service-method-refused\`, \`service-path-refused\`,
        // \`service-timeout\`, \`service-unreachable\`, \`service-aborted\`). The fallback is for a shape the host does not
        // produce, and it is the neutral reading of "the door answered nothing usable".
        return {
          envelope: null,
          refusal: {
            reason: answer && typeof answer.reason === 'string' && answer.reason !== '' ? answer.reason : 'service-unreachable',
            ...(answer && typeof answer.message === 'string' && answer.message !== '' ? { message: answer.message } : {}),
          },
        };
      }
      var body = null;
      try { body = JSON.parse(answer.body); } catch (error) { body = null; }
      if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        // A NON-OBJECT BODY WITH A NON-2XX STATUS IS STILL THE ENGINE'S (an axum 401 is a plain sentence as often as it is a
        // JSON \`{code}\`); only a 2xx that parses to nothing is this module's own malformed reading.
        if (typeof answer.code === 'number' && answer.code >= 400) return { envelope: null, refusal: gnosisEngineRefusal({ message: typeof answer.body === 'string' ? answer.body.slice(0, 300) : '' }, answer.code) };
        return { envelope: null, refusal: { reason: 'gnosis-malformed' } };
      }
      // **THE ORDER IS THE CONTRACT** (adversarial finding, this pass): (1) a \`401\` is the AUTH TIER whatever the body looks
      // like — no result may be read out of it; (2) an ENVELOPE (a \`payload\` object) is the engine's OPERATION lane and the tail
      // decides, because its refusal rides \`payload.error\` and must not be flattened into a request-level sentence; (3) a
      // top-level \`{code}\` — or a NON-2XX body that is not an envelope — is the engine's request-level refusal; (4) anything
      // else is the envelope lane.
      var envelopeLike = body.payload !== null && typeof body.payload === 'object' && !Array.isArray(body.payload);
      if (answer.code === 401) return { envelope: null, refusal: gnosisEngineRefusal(body, 401) };
      if (envelopeLike) return { envelope: body, refusal: null };
      if (typeof body.code === 'string' || (typeof answer.code === 'number' && answer.code >= 400)) {
        return { envelope: null, refusal: gnosisEngineRefusal(body, answer.code) };
      }
      return { envelope: body, refusal: null };
    }, function (error) {
      return { envelope: null, refusal: { reason: 'service-unreachable', message: String(error) } };
    });
  }

  // **A FAILURE ENVELOPE HAS NO \`result\` MEMBER, AND \`undefined\` IS NOT \`null\` (D-98's mechanism).** A refusal arrives as
  // \`{payload:{method, error:{code,message}}}\` — \`payload.result\` is absent, not null — so returning it raw answered
  // \`undefined\` to every \`=== null\` guard downstream, and \`undefined.revision\` threw a TypeError that the pass's
  // per-document handler swallowed: that is WHY a refused sync write answered \`{sent:N}\` with no reason and the mirror never
  // learned. The reader answers \`null\` for "no result of any kind", so each caller's \`=== null\` means what it says.
  function gnosisResult(envelope) {
    var held = envelope && envelope.payload ? envelope.payload.result : null;
    return held === undefined ? null : held;
  }
  function gnosisEnsureWiki() {
    if (gnosisMirror.wiki !== null) return Promise.resolve(gnosisMirror.wiki);
    return gnosisCall('/wikis', 'POST', { method: 'listWikis', args: {} }).then(function (listed) {
      var held = gnosisResult(listed);
      var list = Array.isArray(held) ? held : (held && Array.isArray(held.wikis) ? held.wikis : []);
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].name === 'astrographer') { gnosisMirror.wiki = list[i].wiki_id; return gnosisMirror.wiki; }
      }
      return gnosisCall('/wikis', 'POST', { method: 'createWiki', args: { caller: 'astrographer', name: 'astrographer' } }).then(function (made) {
        var wiki = gnosisResult(made);
        gnosisMirror.wiki = wiki && wiki.wiki_id ? wiki.wiki_id : null;
        return gnosisMirror.wiki;
      });
    });
  }
  // ---- C1b: THE ENGINE PAYLOAD IS THE CHUNK GRAPH (\`SPEC-impact-cascade\` §3) ---------------------------------------
  // WHAT REPLACED WHAT. C1a made the corpus mint the ids — \`<documentId>/c<n>\`, minted once, never renumbered, a VANISHED
  // chunk's entry retained with \`hash:''\` — and the payload was still ONE \`Content\` node \`node_id:'body'\`. The engine does
  // NOT chunk (\`doc-head\`/\`next-section\`/\`doc-child\`/\`doc-end\` are DECLARED, \`../Gnosis/docs/specs/gnosis.md:279-284\`, and
  // written ONLY by consumers), so the chunk graph IS the consumer's payload:
  //   · ONE \`Content\` node per LIVE chunk, \`node_id\` = the corpus-minted chunkId, \`value\` = the chunk's text;
  //   · the RETAINED entries sent as \`Content\` nodes with \`value:''\` — a citation target that still RESOLVES. This is the
  //     ruling, not a second identity concept: the engine's facts refuse a DANGLING citation
  //     (\`docs/specs/4-3-facts-property-register.md\` P-SM-3) while its update path checks NO citation at all, so a
  //     vanished chunk that stopped being a node would orphan every fact citing it;
  //   · \`NextSection\` along the ledger's order, \`DocChild\` where the ledger's \`headingPath\` depth NESTS a section;
  //   · one \`Link\` per \`links[]\` entry, to the TARGET'S HEAD CHUNK — SKIPPED when the target does not resolve, because a
  //     BROKEN link makes the WHOLE document UNPUBLISHABLE (\`gnosis.md:647\`, the publish gate's \`UnresolvedReference\`);
  //   · **NO \`body\` NODE.** It is deleted on purpose: a node nothing reads is a citation target that silently resolves to
  //     nothing, and a \`body\` citation would have outlived the shape it named.
  // THE ENGINE'S TWO RULES THE PAYLOAD MUST SATISFY: EXACTLY one \`DocHead\` and one \`DocEnd\` per document
  // (\`../Gnosis/src/relate/store.rs:4027-4040\`: "graph must be a valid Provident graph (exactly one doc-head and one
  // doc-end)"), and a document whose graph is empty cannot be updated at all — so a document with NO chunks gets the head
  // chunk ALONE (\`chunk-empty\`), which is one node, one DocHead and one DocEnd.
  var CHUNKS = (${CHUNKS_SOURCE})();
  var reledger = CHUNKS.reledger;
  var hashOf = CHUNKS.hashOf;
  // THE CRUD DOOR'S OWN LEDGERS (an engine-owned document has no corpus record, so its ids are minted here — see the
  // \`gnosis_document_update\` comment): kept for the ACTIVATION, dropped when the engine document is deleted.
  var crudLedgers = {};
  function isList(value) { return Object.prototype.toString.call(value) === '[object Array]'; }
  // The ledger's own view: LIVE chunks (a real hash) in body order, then the RETAINED citation targets (\`hash:''\`).
  function gnosisLedgerOf(doc) {
    var held = doc && isList(doc.chunks) ? doc.chunks : [];
    var live = [];
    var gone = [];
    for (var i = 0; i < held.length; i++) {
      var row = held[i];
      if (row === null || typeof row !== 'object' || typeof row.chunkId !== 'string' || row.chunkId === '') continue;
      if (typeof row.hash === 'string' && row.hash !== '') live.push(row); else gone.push(row);
    }
    return { live: live, gone: gone };
  }
  // The ledger carries OFFSETS, not text: the chunk's text is the span it names in the body (the same slice the corpus
  // itself projects, so both halves derive one boundary).
  function gnosisChunkText(doc, entry) {
    var body = typeof doc.body === 'string' ? doc.body : '';
    var start = typeof entry.start === 'number' && entry.start >= 0 ? entry.start : 0;
    var end = typeof entry.end === 'number' && entry.end >= start ? entry.end : body.length;
    return body.slice(start, end);
  }
  // THE HEAD CHUNK a \`Link\` targets: the first LIVE chunk; a document whose ledger is entirely retained (an emptied body)
  // heads at its first retained entry; one with NO ledger heads at the synthesized \`chunk-empty\` id.
  function gnosisHeadChunk(doc, documentId) {
    var held = gnosisLedgerOf(doc);
    if (held.live.length > 0) return held.live[0].chunkId;
    if (held.gone.length > 0) return held.gone[0].chunkId;
    return String(documentId) + '/c1';
  }
  function gnosisContentNode(documentId, chunkId, value) {
    return { document_id: documentId, node_id: chunkId, kind: 'Content', value: value, fact_key: null, target: null };
  }
  function gnosisEdge(source, target, kind) {
    return { source: source, target: target, kind: kind, state: null, cross_wiki: false, relation_type: null };
  }
  // THE BUILDER. \`documentId\` is the ENGINE document id (the node \`document_id\` and the two sentinels' coordinates);
  // the node ids are the CORPUS's chunkIds. The answer carries the wire graph plus its census (\`chunks\`, \`tombstoned\`) and
  // the links it refused (\`skipped\`) — the census is what the sync reports, and it is computed from the MIRROR, so it
  // answers whether or not the engine can be reached.
  function gnosisGraph(doc, documentId) {
    var held = gnosisLedgerOf(doc);
    var nodes = [];
    var order = [];
    var paths = [];
    var edges = [];
    var skipped = [];
    var tombstoned = 0;
    var i;
    for (i = 0; i < held.live.length; i++) {
      nodes.push(gnosisContentNode(documentId, held.live[i].chunkId, gnosisChunkText(doc, held.live[i])));
      order.push(held.live[i].chunkId);
      paths.push(isList(held.live[i].headingPath) ? held.live[i].headingPath : []);
    }
    for (i = 0; i < held.gone.length; i++) {
      nodes.push(gnosisContentNode(documentId, held.gone[i].chunkId, ''));
      order.push(held.gone[i].chunkId);
      paths.push(isList(held.gone[i].headingPath) ? held.gone[i].headingPath : []);
      tombstoned += 1;
    }
    if (order.length === 0) {
      var lone = gnosisHeadChunk(doc, documentId);
      nodes.push(gnosisContentNode(documentId, lone, ''));
      order.push(lone);
      paths.push([]);
    }
    for (i = 1; i < order.length; i++) edges.push(gnosisEdge([documentId, order[i - 1]], [documentId, order[i]], 'NextSection'));
    // THE NESTING: \`headingPath\` IS the heading ancestry (the shared splitter's own field), so a chunk's parent is the
    // nearest EARLIER chunk carrying exactly its path minus its last element. A duplicate heading shares its parent with
    // its twin rather than nesting under it (an equal path is not a prefix), which is the honest reading of \`DocChild\`.
    for (i = 0; i < order.length; i++) {
      if (paths[i].length < 2) continue;
      var wanted = paths[i].slice(0, paths[i].length - 1);
      for (var p = i - 1; p >= 0; p--) {
        if (paths[p].length !== wanted.length) continue;
        var same = true;
        for (var k = 0; k < wanted.length; k++) if (paths[p][k] !== wanted[k]) { same = false; break; }
        if (!same) continue;
        edges.push(gnosisEdge([documentId, order[p]], [documentId, order[i]], 'DocChild'));
        break;
      }
    }
    var linksList = doc && isList(doc.links) ? doc.links : [];
    for (i = 0; i < linksList.length; i++) {
      var target = linksList[i];
      if (typeof target !== 'string' || target === '' || target === doc.id) continue;
      var linked = find(target);
      if (linked === null) { skipped.push({ documentId: doc.id, target: target, reason: 'broken-link-skipped' }); continue; }
      var mirrored = gnosisMirror.docs[target];
      if (!mirrored || typeof mirrored.documentId !== 'string' || mirrored.documentId === '') {
        skipped.push({ documentId: doc.id, target: target, reason: 'target-not-mirrored' });
        continue;
      }
      edges.push(gnosisEdge([documentId, order[0]], [mirrored.documentId, gnosisHeadChunk(linked, mirrored.documentId)], 'Link'));
    }
    edges.push(gnosisEdge([documentId, 'ROOT'], [documentId, order[0]], 'DocHead'));
    edges.push(gnosisEdge([documentId, order[order.length - 1]], [documentId, 'END'], 'DocEnd'));
    return { nodes: nodes, edges: edges, chunks: held.live.length, tombstoned: tombstoned, skipped: skipped };
  }
  // THE WIRE SHAPE IS THE ENGINE'S \`Graph\` AND NOTHING ELSE: \`{nodes, edges}\`. The census members stay in the module.
  function gnosisWireGraph(plan) { return { nodes: plan.nodes, edges: plan.edges }; }
  // **THE HASH GUARD'S NEW INPUTS (C1b)**: NOT \`body|title\` any more. The key is the CHUNK SET (each node's id and the
  // hash of its value), the EDGE SET (so a \`DocChild\` that appears or disappears moves the key), the LINK SET (every
  // \`links[]\` member, in list order) and the title the update body carries. The link's RESOLUTION is in the key because
  // the \`Link\` edge is: a link that was SKIPPED because its target was not mirrored yet changes the key the moment the
  // target's own document is mirrored, so the self-heal needs no extra bookkeeping — the pass AFTER the target lands
  // resends this document. **THE WIRE REPLACES** (\`POST /documents/:id/update\` deletes every edge and node of the document
  // and recreates them, \`../Gnosis/src/relate/store.rs:4184-4190\`), so when the key moves the WHOLE graph is sent and ID
  // STABILITY IS THE ONLY LEVER — which is why the ids are corpus-minted, minted once, and never renumbered.
  function gnosisGraphKey(doc, documentId, plan) {
    var parts = [String(documentId), String(doc.title || '')];
    var i;
    for (i = 0; i < plan.nodes.length; i++) parts.push('n:' + plan.nodes[i].node_id + ':' + hashOf(String(plan.nodes[i].value || '')));
    for (i = 0; i < plan.edges.length; i++) parts.push('e:' + plan.edges[i].kind + ':' + plan.edges[i].source[1] + '>' + plan.edges[i].target[0] + '/' + plan.edges[i].target[1]);
    var linksList = doc && isList(doc.links) ? doc.links : [];
    for (i = 0; i < linksList.length; i++) parts.push('l:' + String(linksList[i]));
    return hashOf(parts.join('|'));
  }
  // **D-98: THE ENGINE'S STALE-PRECONDITION ANSWER, NAMED RATHER THAN SWALLOWED.** A failure envelope carries
  // \`{payload:{method, error:{code, message}}}\` (the engine's own V-12 wire vector: \`code:'conflict'\`, "optimistic-concurrency
  // conflict: stale base revision"), and every non-result used to collapse into \`null\` — indistinguishable from "the engine
  // was unreachable" and from "the write landed". The code is what tells the ONE arm the sync can repair (a stale base) from
  // the arms it cannot.
  function gnosisErrorOf(envelope) {
    var held = envelope && envelope.payload && envelope.payload.error ? envelope.payload.error : null;
    if (held === null || typeof held !== 'object') return { code: '', message: '' };
    return { code: typeof held.code === 'string' ? held.code : '', message: typeof held.message === 'string' ? held.message : '' };
  }
  function gnosisWriteGraph(documentId, baseRevision, doc, plan) {
    var key = gnosisGraphKey(doc, documentId, plan);
    return gnosisCall('/documents/' + encodeURIComponent(documentId) + '/update', 'POST', {
      method: 'updateDocument',
      args: { caller: 'astrographer', documentId: documentId, body: { base_revision: baseRevision, graph: gnosisWireGraph(plan), title: doc.title, tags: doc.tags || [] } },
    }).then(function (updated) {
      var next = gnosisResult(updated);
      if (next === null) {
        // THE REFUSAL IS A NAMED OUTCOME (null stays reserved for "no answer of any kind": an unreachable service, a body
        // that is not an envelope, a transport refusal).
        if (gnosisErrorOf(updated).code === 'conflict') return { conflict: true };
        return null;
      }
      return { revision: typeof next.revision === 'number' ? next.revision : baseRevision, key: key };
    });
  }
  // **THE ONE REPAIR THE SYNC IS ENTITLED TO (D-98), AND ITS RESOLUTION RULE.**
  // RESOLUTION RULE: **the corpus is this deployment's source of truth.** The engine's document is a PROJECTION of the
  // corpus, so when the engine's stored revision is ahead of the mirror's, the STALE PARTY is the mirror's bookkeeping — not
  // the document. The pass therefore re-reads the engine's current revision on the document READ route (never a guess, never
  // a version bump) and retries the SAME graph ONCE with that fresh base, which is what makes the corpus's text land over
  // whatever the engine held. ONE retry, then the divergence is REPORTED: a second 409 (or a re-read that refuses) is
  // \`conflict-unresolved\` for that document, it is NOT counted as sent, and the answer carries
  // \`{documentId, engineRevision, heldRevision, outcome}\`. This is not a write-back loop: nothing is read from the engine
  // into the corpus, the retry count is a constant, and a re-read that names the mirror's OWN revision is not retried (the
  // same base would meet the same 409).
  var SYNC_CONFLICT_BOUND = 20;
  function gnosisEngineRevision(documentId) {
    return gnosisCall('/documents', 'POST', { method: 'getDocument', args: { documentId: documentId } }).then(function (read) {
      var current = gnosisResult(read);
      return current !== null && typeof current.revision === 'number' ? current.revision : null;
    });
  }
  // \`null\` = nothing was written and nothing is worth naming (unchanged behaviour for every non-conflict failure);
  // \`{revision, key}\` = the graph landed; \`{conflict:{documentId, engineRevision, heldRevision, outcome}}\` = the engine
  // refused, and (on \`retried\`) its next revision + key are beside it.
  function gnosisSyncWrite(documentId, baseRevision, doc, plan) {
    return gnosisWriteGraph(documentId, baseRevision, doc, plan).then(function (written) {
      if (written === null || written.conflict !== true) return written;
      return gnosisEngineRevision(documentId).then(function (engineRevision) {
        var named = { documentId: documentId, engineRevision: engineRevision, heldRevision: baseRevision, outcome: 'unresolved' };
        if (engineRevision === null || engineRevision === baseRevision) return { conflict: named };
        return gnosisWriteGraph(documentId, engineRevision, doc, plan).then(function (again) {
          if (again === null || again.conflict === true) return { conflict: named };
          named.outcome = 'retried';
          return { revision: again.revision, key: again.key, conflict: named };
        });
      });
    });
  }
  // ONE DOCUMENT'S PASS. The answer is always a row (the census is computed first so a sync with no engine still reports
  // what the next pass would send), and \`sent\` says whether this pass WROTE. **A REFUSED WRITE IS NOT A SILENT ONE (D-98):
  // a row carries \`conflict\` (the named stale-precondition answer) whenever the engine would not take the graph, and a
  // document the pass could not land is NEVER counted as sent.**
  function gnosisSyncDoc(wikiId, doc) {
    var held = gnosisMirror.docs[doc.id];
    var engineId = held && typeof held.documentId === 'string' && held.documentId !== '' ? held.documentId : null;
    var plan = gnosisGraph(doc, engineId === null ? doc.id : engineId);
    var row = { chunks: plan.chunks, tombstoned: plan.tombstoned, skipped: plan.skipped, sent: false };
    if (engineId !== null && held.hash === gnosisGraphKey(doc, engineId, plan)) return Promise.resolve(row);
    if (engineId === null) {
      return gnosisCall('/documents', 'POST', {
        method: 'createDocument',
        args: { caller: 'astrographer', wikiId: wikiId, body: { title: doc.title, tags: doc.tags || [], author: 'astrographer' } },
      }).then(function (created) {
        var document = gnosisResult(created);
        // **A CREATE THE ENGINE DID NOT ANSWER IS NAMED, NOT COUNTED AS UNCHANGED** (10.2's prepare needs the difference
        // between "nothing to send" and "the write did not land"): \`refused:true\` is that difference, and it is what the
        // bounded sync reports as \`sync-failed\`.
        if (!document || !document.document_id) { row.refused = true; return row; }
        // THE GRAPH IS BUILT AGAIN with the id the ENGINE minted: the node \`document_id\` and the two sentinel coordinates
        // are the engine's, while the node IDS stay the corpus's chunkIds.
        var fresh = gnosisGraph(doc, document.document_id);
        return gnosisSyncWrite(document.document_id, document.revision || 0, doc, fresh).then(function (written) {
          if (written === null) { row.refused = true; return row; }
          if (written.conflict) row.conflict = written.conflict;
          // A REVISION IS ADOPTED ONLY WHEN THE ENGINE ACCEPTED THE WRITE: an unresolved conflict leaves the mirror where it
          // stood, so the NEXT pass owes the document again instead of believing its text landed.
          if (typeof written.revision === 'number') {
            gnosisMirror.docs[doc.id] = { documentId: document.document_id, revision: written.revision, hash: written.key };
            row.sent = true;
          }
          return row;
        });
      });
    }
    return gnosisSyncWrite(engineId, held.revision, doc, plan).then(function (written) {
      if (written === null) { row.refused = true; return row; }
      if (written.conflict) row.conflict = written.conflict;
      if (typeof written.revision === 'number') {
        held.revision = written.revision;
        held.hash = written.key;
        row.sent = true;
      }
      return row;
    });
  }
  // THE CENSUS IS ENGINE-FREE: \`chunks\`/\`tombstoned\`/\`skipped\` are the LEDGER's and the MIRROR's facts, so they answer
  // even when the engine is unreachable. \`mirrored\` is the count of documents the ENGINE is known to hold.
  function gnosisCensus() {
    var ids = Object.keys(byId).sort();
    var report = { documents: ids.length, chunks: 0, tombstoned: 0, skipped: [] };
    for (var i = 0; i < ids.length; i++) {
      var plan = gnosisGraph(byId[ids[i]], byId[ids[i]].id);
      report.chunks += plan.chunks;
      report.tombstoned += plan.tombstoned;
      for (var s = 0; s < plan.skipped.length; s++) report.skipped.push(plan.skipped[s]);
    }
    return report;
  }
  // THE ORDER IS SORTED AND THEREFORE DETERMINISTIC (\`Object.keys\` order is an insertion artefact; a sync whose order
  // depended on it would resolve links differently after a reload). A link whose target is not mirrored YET is a SKIP,
  // never a failure: the target's own create lands in the same pass or a later one, and THE NEXT PASS of the source adds
  // the edge — the hash covers the resolution, so it cannot be skipped silently for ever.
  function gnosisSyncCorpus() {
    return gnosisEnsureWiki().then(function (wikiId) {
      if (!wikiId) return { census: gnosisCensus(), sent: 0, conflicts: [], conflictsDropped: 0 };
      var ids = Object.keys(byId).sort();
      var chain = Promise.resolve();
      var sent = 0;
      var conflicts = [];
      var dropped = 0;
      for (var i = 0; i < ids.length; i++) (function (id) {
        chain = chain.then(function () {
          return gnosisSyncDoc(wikiId, byId[id]).then(function (row) {
            if (row && row.sent === true) sent += 1;
            // THE DIVERGENCE IS CARRIED, NOT SWALLOWED (D-98): one row per document the engine refused, bounded at
            // SYNC_CONFLICT_BOUND so a pass that conflicts on hundreds of documents cannot cross the host's body limit —
            // and what the bound drops is COUNTED (\`conflictsDropped\`), never silently discarded.
            if (row && row.conflict) {
              if (conflicts.length < SYNC_CONFLICT_BOUND) conflicts.push(row.conflict); else dropped += 1;
            }
          }, function () { /* one document's failure never stops the pass; a later pass retries it */ });
        });
      })(ids[i]);
      // **THE CENSUS IS TAKEN AFTER THE PASS**, so \`skipped\` names what a LATER pass still owes rather than what this one
      // planned before its own writes (a target mirrored mid-pass resolves, and must not be reported as still skipped).
      // It asks the engine for nothing: the counts are the ledgers' and the mirror's.
      return chain.then(function () { return { census: gnosisCensus(), sent: sent, conflicts: conflicts, conflictsDropped: dropped }; });
    }, function () { return { census: gnosisCensus(), sent: 0, conflicts: [], conflictsDropped: 0 }; });
  }

  // ---- THE QUERY'S PROVENANCE, WITHOUT A SECOND AUDIT RECORD -------------------------------------------------------
  // The ONE record is the retrieval module's family. This module REPORTS each engine query on the bus ('query-made',
  // quiet) and writes nothing: a second writer on one address is the hazard U4 recorded, not a feature.
  function queryMade(entryValue) {
    var held = {
      query: typeof entryValue.query === 'string' ? entryValue.query : '',
      mode: typeof entryValue.mode === 'string' ? entryValue.mode : 'flat',
      filters: entryValue.filters === undefined ? null : entryValue.filters,
      resultCount: typeof entryValue.resultCount === 'number' ? entryValue.resultCount : 0,
      outcome: typeof entryValue.outcome === 'string' ? entryValue.outcome : 'unknown',
      store: 'gnosis',
      audited: false,
    };
    try { ctx.events.emit('query-made', held, { quiet: true }); } catch (error) { ctx.log(MODULE, 'query-made emit threw: ' + String(error)); }
    return held;
  }

  // ---- the engine CRUD surface: wikis and documents ----------------------------------------------
  // The service call is awaited by the door, so each tool answers the engine's settled result. Paths and methods are the
  // engine's wire names; the args use its camelCase envelope fields (and base_revision inside the frozen update body).
  function gnosisDocView(document) {
    if (!document) return null;
    return { id: document.document_id, title: document.title, state: document.state, revision: document.revision };
  }
  function gnosisChanged(op, value) {
    try { ctx.events.emit('gnosis-changed', { op: op, value: value }, { quiet: true }); } catch (error) { /* best effort */ }
  }
  async function gnosisCrudRun(path, method, args, map) {
    // **THE CAUSE IS CARRIED THROUGH, NOT COLLAPSED** (DEFECTS D-106, ours): the reader answers the envelope AND, when there
    // is none, the named reason (door / auth tier / operation). The success path below is byte-for-byte what it was.
    var outcome = await gnosisCallNamed(path, 'POST', { method: method, args: args });
    if (outcome.refusal !== null) return Object.assign({ status: 'refused' }, outcome.refusal);
    var envelope = outcome.envelope;
    // A success envelope carries result (a delete's is null); a failure carries error and no result key at all. The
    // difference decides answered vs refused, so the map runs for a null success (a delete answers with the deleted id).
    var held = envelope && envelope.payload ? envelope.payload : null;
    // AN ENVELOPE'S \`error\` IS THE OPERATION'S OWN REFUSAL — named like the request-level one (it used to vanish too). A
    // STRING \`error\` is the engine's sentence and is carried as one (adversarial finding: it used to be replaced by a
    // placeholder); \`error: null\` is NO error and falls through to the result test below.
    if (held !== null && held.error !== undefined && held.error !== null) {
      var inner = typeof held.error === 'object' && !Array.isArray(held.error) ? held.error : { message: String(held.error) };
      return Object.assign({ status: 'refused' }, gnosisEngineRefusal(inner, 400));
    }
    // **THE TAIL NAMES ITS CAUSE TOO, AND NEVER WEARS THE SUCCESS SHAPE** (adversarial finding, this pass): a payload with no
    // \`result\` (an empty payload, a method that answers nothing) used to return \`{status:'refused', value:null}\` — the SAME
    // \`value\` member a SUCCESS carries — with no \`reason\` at all. Nothing in the module reads \`'value' in answer\` as success
    // today, but a consumer could, so the refusal now says \`gnosis-malformed\` and carries no \`value\`.
    if (held === null || !Object.prototype.hasOwnProperty.call(held, 'result')) {
      return { status: 'refused', reason: 'gnosis-malformed', message: 'the engine answered an envelope with no \`payload.result\` for ' + method + ' — this module will not read a result out of it' };
    }
    var value = map ? map(held.result) : held.result;
    // A \`null\` RESULT IS THE DELETE'S OWN SUCCESS (its answer carries no object), so the map decides: a mapped value is
    // answered, and a map that answers \`null\` (a malformed record) is a named refusal rather than a silent \`refused\`.
    if (value === null) return { status: 'refused', reason: 'gnosis-malformed', message: 'the engine answered ' + method + ' with a result this module could not read' };
    return { status: 'answered', value: value };
  }
  ctx.tool('gnosis_wiki_list', async function () {
    return gnosisCrudRun('/wikis', 'listWikis', {}, function (result) {
      var list = Array.isArray(result) ? result : [];
      return { wikis: list.map(function (wiki) { return { id: wiki.wiki_id, name: wiki.name }; }) };
    });
  });
  ctx.tool('gnosis_wiki_get', async function (args) {
    var wikiId = args && typeof args.wikiId === 'string' ? args.wikiId : gnosisMirror.wiki;
    if (!wikiId) return { status: 'refused', reason: 'wiki-unknown' };
    return gnosisCrudRun('/wikis', 'getWiki', { wikiId: wikiId }, function (wiki) {
      return { id: wiki.wiki_id, name: wiki.name };
    });
  });
  ctx.tool('gnosis_wiki_create', async function (args) {
    var name = args && typeof args.name === 'string' && args.name !== '' ? args.name : '';
    if (name === '') return { status: 'refused', reason: 'wiki-malformed' };
    var made = await gnosisCrudRun('/wikis', 'createWiki', { caller: 'astrographer', name: name }, function (wiki) {
      return { id: wiki.wiki_id, name: wiki.name };
    });
    if (made.status === 'answered') gnosisChanged('createWiki', made.value);
    return made;
  });
  ctx.tool('gnosis_document_list', async function (args) {
    var wikiId = args && typeof args.wikiId === 'string' ? args.wikiId : gnosisMirror.wiki;
    if (!wikiId) return { status: 'refused', reason: 'wiki-unknown' };
    return gnosisCrudRun('/documents', 'listDocuments', { wikiId: wikiId, body: { page: 1, page_size: 50 } }, function (result) {
      var items = result && Array.isArray(result.items) ? result.items : [];
      return { documents: items.map(gnosisDocView), total: result && typeof result.total === 'number' ? result.total : items.length };
    });
  });
  ctx.tool('gnosis_document_get', async function (args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    if (documentId === '') return { status: 'refused', reason: 'document-unknown' };
    return gnosisCrudRun('/documents', 'getDocument', { documentId: documentId }, gnosisDocView);
  });
  ctx.tool('gnosis_document_create', async function (args) {
    var wikiId = args && typeof args.wikiId === 'string' ? args.wikiId : gnosisMirror.wiki;
    var title = args && typeof args.title === 'string' && args.title !== '' ? args.title : '';
    if (!wikiId || title === '') return { status: 'refused', reason: 'document-malformed' };
    var created = await gnosisCrudRun('/documents', 'createDocument', { caller: 'astrographer', wikiId: wikiId, body: { title: title, tags: [], author: 'astrographer' } }, gnosisDocView);
    if (created.status === 'answered') gnosisChanged('createDocument', created.value);
    return created;
  });
  ctx.tool('gnosis_document_delete', async function (args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    if (documentId === '') return { status: 'refused', reason: 'document-unknown' };
    var dropped = await gnosisCrudRun('/documents', 'deleteDocument', { caller: 'astrographer', documentId: documentId }, function () { return { deleted: documentId }; });
    // **THE MIRROR FORGETS A DOCUMENT THE ENGINE NO LONGER HOLDS (C1b).** The corpus never asks the engine (review §B2), so
    // a \`gnosis_document_delete\` can remove the engine's copy of a document the corpus keeps. Keeping the mirror's
    // \`{documentId, revision, hash}\` row would make the divergence PERMANENT (every later sync sees an unchanged hash and
    // sends nothing) and would leave every \`Link\` pointing at a node the engine does not have — a BROKEN edge, which makes
    // the LINKER unpublishable. Dropping the row makes the next sync RE-CREATE the document (the corpus is the authority)
    // under a fresh engine id, while the corpus-minted chunkIds it is addressed by stand.
    if (dropped.status === 'answered') {
      var ids = Object.keys(gnosisMirror.docs);
      for (var i = 0; i < ids.length; i++) {
        if (gnosisMirror.docs[ids[i]] && gnosisMirror.docs[ids[i]].documentId === documentId) delete gnosisMirror.docs[ids[i]];
      }
      delete crudLedgers[documentId];
      gnosisChanged('deleteDocument', dropped.value);
    }
    return dropped;
  });
  ctx.tool('gnosis_document_publish', async function (args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    if (documentId === '') return { status: 'refused', reason: 'document-unknown' };
    var published = await gnosisCrudRun('/documents/' + encodeURIComponent(documentId) + '/publish', 'publishDocument', { caller: 'astrographer', documentId: documentId }, gnosisDocView);
    if (published.status === 'answered') gnosisChanged('publishDocument', published.value);
    return published;
  });
  ctx.tool('gnosis_document_unpublish', async function (args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    if (documentId === '') return { status: 'refused', reason: 'document-unknown' };
    var unpublished = await gnosisCrudRun('/documents/' + encodeURIComponent(documentId) + '/unpublish', 'unpublishDocument', { caller: 'astrographer', documentId: documentId }, gnosisDocView);
    if (unpublished.status === 'answered') gnosisChanged('unpublishDocument', unpublished.value);
    return unpublished;
  });
  ctx.tool('gnosis_document_archive', async function (args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    if (documentId === '') return { status: 'refused', reason: 'document-unknown' };
    var archived = await gnosisCrudRun('/documents/' + encodeURIComponent(documentId) + '/archive', 'archiveDocument', { caller: 'astrographer', documentId: documentId }, gnosisDocView);
    if (archived.status === 'answered') gnosisChanged('archiveDocument', archived.value);
    return archived;
  });
  // THE CRUD DOOR BUILDS THE SAME CHUNK GRAPH (C1b). It writes an engine-OWNED document — one this module created through
  // \`gnosis_document_create\`, with no corpus record and therefore no corpus ledger — so the ids are minted HERE, by the same
  // shared \`reledger\` the corpus uses, and kept across calls in \`crudLedgers\` so an edit holds its ids (a rename of the
  // document's own headings keeps them; a section delete RETAINS the entry with \`hash:''\` exactly as the corpus does).
  // The ledger lives for the ACTIVATION: a relaunch re-mints positionally from the body, which is the same id set a first
  // mint produces (\`c1..cN\`) unless a heading was inserted mid-document before the restart.
  var crudLedgers = {};
  ctx.tool('gnosis_document_update', async function (args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    var body = args && typeof args.body === 'string' ? args.body : '';
    if (documentId === '') return { status: 'refused', reason: 'document-unknown' };
    var current = gnosisResult(await gnosisCall('/documents', 'POST', { method: 'getDocument', args: { documentId: documentId } }));
    if (!current) return { status: 'refused', reason: 'document-unknown' };
    var previous = crudLedgers[documentId];
    var held = reledger(documentId, body, previous ? previous.chunks : [], previous ? previous.body : '');
    crudLedgers[documentId] = { chunks: held.chunks, body: body };
    var graph = gnosisGraph({ id: documentId, title: current.title, body: body, chunks: held.chunks, links: [] }, documentId);
    var updated = gnosisResult(await gnosisCall('/documents/' + encodeURIComponent(documentId) + '/update', 'POST', {
      method: 'updateDocument',
      args: { caller: 'astrographer', documentId: documentId, body: { base_revision: current.revision, graph: gnosisWireGraph(graph), title: current.title, tags: current.tags || [] } },
    }));
    var view = gnosisDocView(updated);
    return { status: view === null ? 'refused' : 'answered', value: view };
  });

  // The engine's SSE surface (GET /rag/stream?query=…&topK=…): the frames arrive as an event line plus a data line plus a
  // blank line, and the tool returns them as the VALUE (the reference's gnosis.stream {chunks} shape) — no half-open stream
  // crosses the door.
  function gnosisSseChunks(text) {
    var chunks = [];
    var frames = String(text || '').split('\\n\\n');
    for (var i = 0; i < frames.length; i++) {
      if (frames[i] === '') continue;
      var lines = frames[i].split('\\n');
      var data = null;
      for (var l = 0; l < lines.length; l++) {
        if (lines[l].indexOf('data: ') === 0) data = lines[l].slice(6);
      }
      if (data === null) continue;
      try { chunks.push(JSON.parse(data)); } catch (error) { /* a malformed frame is skipped, never fatal */ }
    }
    return chunks;
  }
  // THE ENGINE'S QUERY VOCABULARY (the reference's fields, forwarded) and its answer normalised into the module's own
  // vocabulary: the wire is snake_case with an externally tagged trace (engine-requests/GNOSIS-WIRE-SHAPE.md, D-36/D-38),
  // so the mapping accepts both spellings and flattens the trace; the RAW envelope stays in the engine member.
  function gnosisQueryOptions(args) {
    var options = {};
    if (!args) return options;
    if (typeof args.mode === 'string' && ['flat', 'graph', 'vector', 'hybrid'].indexOf(args.mode) >= 0) options.mode = args.mode;
    if (typeof args.maxHops === 'number' && Number.isInteger(args.maxHops) && args.maxHops >= 1 && args.maxHops <= 5) options.maxHops = args.maxHops;
    if (args.expand === 'parent' || args.expand === 'none') options.expand = args.expand;
    if (typeof args.maxParentContext === 'number' && Number.isInteger(args.maxParentContext) && args.maxParentContext >= 1) options.maxParentContext = args.maxParentContext;
    if (args.filters !== undefined && args.filters !== null && typeof args.filters === 'object') options.filters = args.filters;
    return options;
  }
  function gnosisItem(row) {
    if (!row || typeof row !== 'object') return null;
    var documentId = typeof row.document_id === 'string' ? row.document_id : (typeof row.documentId === 'string' ? row.documentId : null);
    var nodeId = typeof row.node_id === 'string' ? row.node_id : (typeof row.nodeId === 'string' ? row.nodeId : null);
    if (documentId === null && nodeId === null) return null;
    var item = { documentId: documentId, nodeId: nodeId, score: typeof row.score === 'number' ? row.score : 0, snippet: typeof row.snippet === 'string' ? row.snippet : '', source: typeof row.source === 'string' ? row.source : 'engine' };
    var parent = row.parent && typeof row.parent === 'object' ? row.parent : null;
    if (parent !== null) {
      item.parent = {
        documentId: typeof parent.document_id === 'string' ? parent.document_id : parent.documentId,
        title: typeof parent.title === 'string' ? parent.title : '',
        snippet: typeof parent.snippet === 'string' ? parent.snippet : '',
        stale: parent.stale === true,
      };
    }
    if (typeof row.stale === 'boolean') item.stale = row.stale;
    return item;
  }
  // Section 17.2 of the engine's wire contract enumerates FOUR variants (Flat/Vector/Hybrid/Graph); a normaliser that knows
  // two of them reads the other two as 'flat' with a null trace. The variant is the object's single key; the inner mode/source
  // are PascalCase tokens and the wrapper has no mode.
  function gnosisTrace(trace) {
    if (!trace || typeof trace !== 'object') return null;
    if (trace.Flat && typeof trace.Flat === 'object') {
      return { mode: 'flat', engine: trace.Flat.engine, topK: trace.Flat.top_k !== undefined ? trace.Flat.top_k : trace.Flat.topK, source: trace.Flat.source };
    }
    if (trace.Vector && typeof trace.Vector === 'object') {
      return { mode: 'vector', engine: trace.Vector.engine, topK: trace.Vector.top_k !== undefined ? trace.Vector.top_k : trace.Vector.topK, source: trace.Vector.source };
    }
    if (trace.Hybrid && typeof trace.Hybrid === 'object') {
      return { mode: 'hybrid', engine: trace.Hybrid.engine, topK: trace.Hybrid.top_k !== undefined ? trace.Hybrid.top_k : trace.Hybrid.topK, legs: Array.isArray(trace.Hybrid.legs) ? trace.Hybrid.legs : [], source: trace.Hybrid.source };
    }
    if (trace.Graph !== undefined) return { mode: 'graph', entries: Array.isArray(trace.Graph) ? trace.Graph : [] };
    if (typeof trace.mode === 'string') return trace;
    return null;
  }
  function gnosisModeOf(tracePayload) {
    if (!tracePayload || typeof tracePayload !== 'object') return 'flat';
    if (tracePayload.Graph !== undefined) return 'graph';
    if (tracePayload.Vector !== undefined) return 'vector';
    if (tracePayload.Hybrid !== undefined) return 'hybrid';
    if (tracePayload.Flat !== undefined) return 'flat';
    return typeof tracePayload.mode === 'string' ? String(tracePayload.mode).toLowerCase() : 'flat';
  }
  function gnosisBlocked(list) {
    if (!Array.isArray(list) || list.length === 0) return undefined;
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var row = list[i] || {};
      out.push({ documentId: typeof row.document_id === 'string' ? row.document_id : row.documentId, nodeId: typeof row.node_id === 'string' ? row.node_id : row.nodeId, state: row.state });
    }
    return out;
  }
  // THE ENGINE'S ERROR PROJECTION IS {code, message} (section 5.5 of its wire contract): a body with a code and neither a query
  // nor results is a REFUSAL, never an answer with zero rows — swallowing it would report "nothing found" for a mode the
  // engine cannot serve.
  function gnosisEngineError(engine) {
    var payload = engine && engine.payload && typeof engine.payload === 'object' ? engine.payload : null;
    if (payload === null) return null;
    if (typeof payload.code !== 'string') return null;
    if (payload.results !== undefined || payload.query !== undefined) return null;
    return { code: payload.code, message: typeof payload.message === 'string' && payload.message !== '' ? payload.message : payload.code };
  }
  function gnosisAnswer(engine, code) {
    var payload = engine && engine.payload && typeof engine.payload === 'object' ? engine.payload : {};
    var rawResults = Array.isArray(payload.results) ? payload.results : [];
    var results = [];
    for (var i = 0; i < rawResults.length; i++) { var item = gnosisItem(rawResults[i]); if (item !== null) results.push(item); }
    var citations = Array.isArray(payload.citations) ? payload.citations : [];
    return {
      status: 'answered',
      code: code,
      mode: gnosisModeOf(payload.trace),
      results: results,
      citations: citations,
      trace: gnosisTrace(payload.trace),
      blockedBy: gnosisBlocked(payload.blocked_by !== undefined ? payload.blocked_by : payload.blockedBy),
      engine: engine,
    };
  }
  ctx.tool('gnosis_stream', async function (args) {
    var query = args && typeof args.query === 'string' ? args.query.trim() : '';
    var topK = args && args.topK !== undefined ? args.topK : 5;
    if (query === '') return { status: 'refused', reason: 'query-empty' };
    if (!Number.isInteger(topK) || topK < 1 || topK > 50) return { status: 'refused', reason: 'topk-malformed' };
    var streamOptions = gnosisQueryOptions(args);
    var path = '/rag/stream?query=' + encodeURIComponent(query) + '&topK=' + String(topK)
      + (streamOptions.mode !== undefined ? '&mode=' + encodeURIComponent(streamOptions.mode) : '')
      + (streamOptions.maxHops !== undefined ? '&maxHops=' + String(streamOptions.maxHops) : '')
      + (streamOptions.expand !== undefined ? '&expand=' + encodeURIComponent(streamOptions.expand) : '');
    var answer = await ctx.service('gnosis').request({ method: 'GET', path: path });
    if (!answer || answer.status !== 'answered' || typeof answer.body !== 'string') {
      queryMade({ query: query, mode: streamOptions.mode !== undefined ? streamOptions.mode : 'flat', filters: streamOptions.filters !== undefined ? streamOptions.filters : null, resultCount: 0, outcome: 'refused' });
      return { status: 'refused', reason: answer && answer.reason ? answer.reason : 'service-unreachable' };
    }
    var chunks = gnosisSseChunks(answer.body);
    var result = null;
    for (var c = 0; c < chunks.length; c++) {
      if (chunks[c] && chunks[c].type === 'result') { result = chunks[c]; break; }
    }
    var rows = result && result.result && Array.isArray(result.result.results) ? result.result.results.length : 0;
    // The stream is a RETRIEVAL too: it reports the same provenance the query path does — on the bus, not in the record.
    queryMade({ query: query, mode: streamOptions.mode !== undefined ? streamOptions.mode : 'flat', filters: streamOptions.filters !== undefined ? streamOptions.filters : null, resultCount: rows, outcome: 'answered' });
    return { chunks: chunks, mode: streamOptions.mode !== undefined ? streamOptions.mode : 'flat' };
  });
  ctx.tool('gnosis_sync', async function () {
    var pass = null;
    try { pass = await gnosisSyncCorpus(); } catch (error) { pass = null; }
    // **THE ANSWER NAMES THE CHUNK GRAPH (C1b, \`SPEC-impact-cascade\` §3)**: \`chunks\` — one \`Content\` node per LIVE chunk;
    // \`tombstoned\` — the retained ledger rows sent as \`Content\` nodes with \`value:''\` (a citation target that still
    // RESOLVES); \`skipped\` — the \`links[]\` entries no \`Link\` edge was emitted for, each naming WHY
    // (\`broken-link-skipped\`: the corpus has no such document and a BROKEN edge would make this document UNPUBLISHABLE;
    // \`target-not-mirrored\`: the engine has not seen the target yet, so the NEXT pass adds the edge); \`sent\` — how many
    // documents this pass actually WROTE (0 for an unchanged corpus, because the hash guard covers the chunk AND link sets).
    // The census is the mirror's, so it answers even when the engine is unreachable (then \`sent\` is 0 and \`mirrored\` says so).
    var census = pass !== null ? pass.census : gnosisCensus();
    var mirrored = Object.keys(gnosisMirror.docs).length;
    // \`conflicts\` — **THE STALE-PRECONDITION ANSWERS THIS PASS MET (D-98)**, beside \`skipped\` and with a DIFFERENT meaning:
    // a \`skipped\` row is a LINK no \`Link\` edge was emitted for (a census of the mirror, engine-free), while a \`conflicts\` row
    // is a WRITE the ENGINE refused, \`{documentId, engineRevision, heldRevision, outcome:'retried'|'unresolved'}\`. Bounded at
    // SYNC_CONFLICT_BOUND (20) per pass, \`conflictBound\` states that cap and \`conflictsDropped\` counts what it dropped, so a
    // crowded pass names its own truncation. An empty list is the calm answer, not an absent member: a consumer can tell
    // "no divergence" from "this engine did not report".
    var conflicts = pass !== null && isList(pass.conflicts) ? pass.conflicts : [];
    var answer = {
      status: 'synced',
      mirrored: mirrored,
      chunks: census.chunks,
      tombstoned: census.tombstoned,
      skipped: census.skipped,
      sent: pass !== null ? pass.sent : 0,
      conflicts: conflicts,
      conflictBound: SYNC_CONFLICT_BOUND,
      conflictsDropped: pass !== null && typeof pass.conflictsDropped === 'number' ? pass.conflictsDropped : 0,
    };
    try { ctx.events.emit('gnosis-sync', { documents: mirrored, chunks: answer.chunks, tombstoned: answer.tombstoned, skipped: answer.skipped.length, sent: answer.sent, conflicts: answer.conflicts.length }, { quiet: true }); } catch (error) { /* best effort */ }
    return answer;
  });

  // ---- THE GRAPH READS (C2-lite, SPEC-impact-cascade §2): the engine's own chunk graph, READ BACK ------------------------
  // 'GET /wikis/:id/nodes' and 'GET /wikis/:id/edges' are the engine's paged wiki-scoped reads, and the bridge ALREADY
  // forwards them (its allowlist is a prefix match on '/wikis/'), so this module adds NO route, NO service method, NO storage
  // and NO pane: two READ-ONLY tools over the one declaration, so C1's chunked sync can be verified by reading back what it
  // wrote. Nothing here writes, emits or mutates.
  //
  // THE WIRE IS SNAKE_CASE and the page is the engine's pinned six-field object; the mapping is this module's existing
  // camelCase style ('gnosis_document_list' maps document_id to id the same way): page_size → pageSize, document_id →
  // documentId, node_id → nodeId, fact_key → factKey, cross_wiki → crossWiki, relation_type → relationType.
  //
  // THE ANSWER IS THE PAGE WITH status:'answered' — the shape this module's other non-CRUD reads use ('gnosis_query',
  // 'gnosis_status'), so a refusal shares the 'status' member instead of inventing a second envelope.
  //
  // **'includeValue' DEFAULTS FALSE AND THE MEMBER IS OMITTED, NEVER TRUNCATED**: a 100-node page of chunk text is a
  // multi-hundred-KB answer against the host's 1 MB service-body bound, and a truncated value would be worse than none.
  var GRAPH_PAGE_SIZE = 20;
  var GRAPH_CURSOR = /^[0-9]{1,20}(?::[0-9]{1,20})?$/;
  function gnosisRead(path) {
    return ctx.service('gnosis').request({ method: 'GET', path: path }).then(function (answer) {
      if (!answer || answer.status !== 'answered') {
        return { state: 'unavailable', reason: answer && answer.reason ? String(answer.reason) : 'service-unreachable', message: answer && answer.message ? String(answer.message) : '' };
      }
      var held = null;
      try { held = JSON.parse(answer.body); } catch (error) { held = null; }
      return { state: 'settled', code: answer.code, body: held };
    }).catch(function (error) {
      return { state: 'unavailable', reason: 'service-unreachable', message: String(error) };
    });
  }
  // THE ENGINE'S REFUSAL BODY IS PLAIN {code, message} (no envelope): a 400 'validation_error' for BOTH bound failures —
  // ONE message, "page must be >= 1 and page_size must be in 1..=100", for two causes, so the SPECIFIC name is decided by
  // INSPECTING THE REQUEST — a 404 'wiki_not_found', and the 400 'resync_required' a cursor outside the retained window
  // earns. The engine's own message is carried through verbatim; anything unclassified is the availability arm.
  function gnosisGraphRefusal(body, asked) {
    var code = body && typeof body.code === 'string' ? body.code : '';
    var message = body && typeof body.message === 'string' ? body.message : '';
    if (code === 'validation_error') return { status: 'refused', reason: asked.pageSizeOut ? 'page-size-invalid' : 'page-invalid', message: message };
    if (code === 'wiki_not_found') return { status: 'refused', reason: 'wiki-unknown', message: message };
    if (code === 'resync_required') return { status: 'refused', reason: 'resync-required', message: message };
    return { status: 'refused', reason: 'engine-unavailable', message: message !== '' ? message : (code !== '' ? code : 'engine-malformed') };
  }
  function gnosisNodeItem(row, includeValue) {
    if (!row || typeof row !== 'object') return null;
    var item = {
      documentId: typeof row.document_id === 'string' ? row.document_id : null,
      nodeId: typeof row.node_id === 'string' ? row.node_id : null,
      kind: typeof row.kind === 'string' ? row.kind : null,
      factKey: typeof row.fact_key === 'string' ? row.fact_key : null,
      target: Array.isArray(row.target) && row.target.length === 2 ? [row.target[0], row.target[1]] : null,
    };
    if (includeValue === true) item.value = typeof row.value === 'string' ? row.value : null;
    return item;
  }
  function gnosisEdgeItem(row) {
    if (!row || typeof row !== 'object') return null;
    function pair(held) { return Array.isArray(held) && held.length === 2 ? [held[0], held[1]] : null; }
    return {
      source: pair(row.source),
      target: pair(row.target),
      kind: typeof row.kind === 'string' ? row.kind : null,
      state: typeof row.state === 'string' ? row.state : null,
      crossWiki: row.cross_wiki === true,
      relationType: typeof row.relation_type === 'string' ? row.relation_type : null,
    };
  }
  // The request's own shape first (so a malformed cursor or a non-integer bound is refused WITHOUT an engine ask), then the
  // page the engine answered.
  function gnosisGraphAsk(args) {
    var asked = { wikiId: args && typeof args.wikiId === 'string' && args.wikiId !== '' ? args.wikiId : gnosisMirror.wiki };
    if (!asked.wikiId) return { refusal: { status: 'refused', reason: 'wiki-unknown', message: 'no wikiId was named and this module has not resolved its mirrored wiki yet (a sync or a query resolves it)' } };
    asked.page = args && args.page !== undefined ? args.page : 1;
    asked.pageSize = args && args.pageSize !== undefined ? args.pageSize : GRAPH_PAGE_SIZE;
    if (!Number.isInteger(asked.page)) return { refusal: { status: 'refused', reason: 'page-invalid', message: 'page must be an integer' } };
    if (!Number.isInteger(asked.pageSize)) return { refusal: { status: 'refused', reason: 'page-size-invalid', message: 'pageSize must be an integer' } };
    // THE CURSOR IS THE ENGINE'S OWN PAGE TOKEN ('<watermark>:<page>', or a bare decimal sequence) and a token outside that
    // grammar is refused HERE: the engine answers case (iii) — the FIRST PAGE — for an unplaceable token, which turns a page
    // walk into a silent duplicate loop. That silence is exactly what a sync verification cannot afford.
    if (args && args.cursor !== undefined && args.cursor !== null) {
      if (typeof args.cursor !== 'string' || !GRAPH_CURSOR.test(args.cursor)) {
        return { refusal: { status: 'refused', reason: 'cursor-invalid', message: 'a cursor is the page token the engine answered: "<watermark>:<page>" or a decimal sequence' } };
      }
      asked.cursor = args.cursor;
    }
    asked.includeValue = !!(args && args.includeValue === true);
    return { asked: asked };
  }
  function gnosisGraphPath(route, asked) {
    return '/wikis/' + encodeURIComponent(asked.wikiId) + '/' + route
      + '?page=' + String(asked.page) + '&page_size=' + String(asked.pageSize)
      + (asked.cursor !== undefined ? '&cursor=' + encodeURIComponent(asked.cursor) : '');
  }
  function gnosisGraphPage(body, asked, itemOf) {
    var rows = Array.isArray(body.items) ? body.items : [];
    var page = {
      status: 'answered',
      items: [],
      total: typeof body.total === 'number' ? body.total : rows.length,
      page: typeof body.page === 'number' ? body.page : asked.page,
      pageSize: typeof body.page_size === 'number' ? body.page_size : asked.pageSize,
      cursor: typeof body.cursor === 'string' ? body.cursor : '',
      watermark: body.watermark === undefined || body.watermark === null ? '' : String(body.watermark),
    };
    for (var i = 0; i < rows.length; i++) { var item = itemOf(rows[i]); if (item !== null) page.items.push(item); }
    return page;
  }
  async function gnosisGraphRead(route, args, itemOf) {
    var prepared = gnosisGraphAsk(args);
    if (prepared.refusal) return prepared.refusal;
    var asked = prepared.asked;
    var read = await gnosisRead(gnosisGraphPath(route, asked));
    if (read.state === 'unavailable') return { status: 'refused', reason: 'engine-unavailable', message: read.message !== '' ? read.message : read.reason };
    var body = read.body;
    if (body === null || typeof body !== 'object') return { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a page' };
    if (typeof body.code === 'string' && !Array.isArray(body.items)) return gnosisGraphRefusal(body, { pageSizeOut: asked.pageSize < 1 || asked.pageSize > 100 });
    return gnosisGraphPage(body, asked, itemOf);
  }
  ctx.tool('gnosis_nodes', async function (args) {
    var includeValue = !!(args && args.includeValue === true);
    return gnosisGraphRead('nodes', args, function (row) { return gnosisNodeItem(row, includeValue); });
  });
  ctx.tool('gnosis_edges', async function (args) {
    return gnosisGraphRead('edges', args, gnosisEdgeItem);
  });

  // ---- THE FACT READS (E1a, \`engine-requests/ER-01-fact-read-surface.md\`) ------------------------------------------
  // ER-01's E1 added \`GET /wikis/:id/facts\` (paged) and \`GET /wikis/:id/facts/:fact_key\` to the engine, so the fact graph the
  // engine has always stored (\`create_fact\`/\`list_facts\` are in-process only) is finally readable over the wire. Two READ-ONLY
  // tools consume it, under the same two rules the graph reads use: NO route and NO service method is added (the bridge's
  // allowlist is a prefix match on '/wikis/'), and the answer is the ENGINE's page in this module's camelCase
  // (\`fact_key → factKey\`, \`document_id → documentId\`, \`node_id → nodeId\`, \`updated_at → updatedAt\`, \`page_size →
  // pageSize\`), with a citation as \`{documentId, nodeId}\`.
  //
  // **A FACT'S \`value\` IS ALWAYS PRESENT** — unlike a node's chunk text, whose omission is what keeps a 100-row page of
  // bodies under the host's 1 MB service-body bound. A fact IS its value; omitting it would leave an answer that names
  // keys and citations and no content. The page bound stays the engine's (\`pageSize ≤ 100\`, its own
  // "page must be >= 1 and page_size must be in 1..=100").
  //
  // **THE FILTERS ARE THE CONTRACT'S, AND ONE IS THE MODULE'S OWN**: \`documentId\` is a fact's HOME (its own document, never
  // a cited one); \`citedDocumentId\` is the REVERSE leg (any fact citing that document — the question the impact feature
  // asks); \`citedNodeId\` narrows it to the exact cited CHUNK, and is meaningful only as a pair with \`citedDocumentId\` —
  // the engine refuses the bare node with a 400, and this module refuses it BEFORE the ask (\`filter-invalid\`), because a
  // filter shape a consumer cannot use is not worth a round trip.
  //
  // **\`engine-too-old\` IS THE ARM THIS UNIT EXISTS FOR.** A copy of the engine that PREDATES the ER-01 merge (this project's
  // own was at \`f2ca801\` until the sync) serves neither route, so a consumer synced to such a copy must SAY SO rather than
  // answer \`wiki-unknown\` — which would be a lie about a wiki that exists. The two 404s are told apart by their BODY: the
  // engine's own misses carry a \`{code,message}\` object (\`wiki_not_found\`, \`fact_not_found\`) while a MISSING ROUTE answers
  // the status with an EMPTY body (measured: the pre-ER-01 build answers \`404 ""\` on this path, and 405 to the wrong verb).
  // A 404/405 with no engine error object is therefore \`engine-too-old\`; a 404 WITH one is the object miss it names.
  var FACT_PAGE_SIZE = 20;
  function gnosisFactItem(row) {
    if (!row || typeof row !== 'object') return null;
    var citations = [];
    var held = Array.isArray(row.citations) ? row.citations : [];
    for (var i = 0; i < held.length; i++) {
      var citation = held[i];
      if (!citation || typeof citation !== 'object') continue;
      citations.push({
        documentId: typeof citation.document_id === 'string' ? citation.document_id : null,
        nodeId: typeof citation.node_id === 'string' ? citation.node_id : null,
      });
    }
    var item = {
      factKey: typeof row.fact_key === 'string' ? row.fact_key : null,
      documentId: typeof row.document_id === 'string' ? row.document_id : null,
      nodeId: typeof row.node_id === 'string' ? row.node_id : null,
      value: typeof row.value === 'string' ? row.value : null,
      citations: citations,
      updatedAt: typeof row.updated_at === 'string' ? row.updated_at : null,
    };
    // THE A1 AUTHORSHIP RECORD IS READ, NEVER ARBITRATED: carried when the row has the two strings, OMITTED otherwise (an
    // older row must not be described as authored by nobody).
    if (row.authorship && typeof row.authorship === 'object'
      && typeof row.authorship.source === 'string' && typeof row.authorship.authority === 'string') {
      item.authorship = { source: row.authorship.source, authority: row.authorship.authority };
    }
    return item;
  }
  function gnosisFactAsk(args) {
    var asked = { wikiId: args && typeof args.wikiId === 'string' && args.wikiId !== '' ? args.wikiId : gnosisMirror.wiki };
    if (!asked.wikiId) return { refusal: { status: 'refused', reason: 'wiki-unknown', message: 'no wikiId was named and this module has not resolved its mirrored wiki yet (a sync or a query resolves it)' } };
    asked.page = args && args.page !== undefined ? args.page : 1;
    asked.pageSize = args && args.pageSize !== undefined ? args.pageSize : FACT_PAGE_SIZE;
    if (!Number.isInteger(asked.page)) return { refusal: { status: 'refused', reason: 'page-invalid', message: 'page must be an integer' } };
    if (!Number.isInteger(asked.pageSize)) return { refusal: { status: 'refused', reason: 'page-size-invalid', message: 'pageSize must be an integer' } };
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    var citedDocumentId = args && typeof args.citedDocumentId === 'string' ? args.citedDocumentId : '';
    var citedNodeId = args && typeof args.citedNodeId === 'string' ? args.citedNodeId : '';
    // A NODE WITHOUT ITS DOCUMENT IS NOT A FILTER: the engine's \`parse_fact_query\` refuses the pair-less node as a 400
    // ("cited_node_id requires cited_document_id"), so the module refuses the same shape by name and pays no round trip.
    if (citedNodeId !== '' && citedDocumentId === '') {
      return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'citedNodeId requires citedDocumentId: the exact cited chunk is a (document, node) PAIR' } };
    }
    if (documentId !== '') asked.documentId = documentId;
    if (citedDocumentId !== '') asked.citedDocumentId = citedDocumentId;
    if (citedNodeId !== '') asked.citedNodeId = citedNodeId;
    return { asked: asked };
  }
  function gnosisFactPath(asked) {
    var query = 'page=' + String(asked.page) + '&page_size=' + String(asked.pageSize);
    if (asked.documentId !== undefined) query += '&document_id=' + encodeURIComponent(asked.documentId);
    if (asked.citedDocumentId !== undefined) query += '&cited_document_id=' + encodeURIComponent(asked.citedDocumentId);
    if (asked.citedNodeId !== undefined) query += '&cited_node_id=' + encodeURIComponent(asked.citedNodeId);
    return '/wikis/' + encodeURIComponent(asked.wikiId) + '/facts?' + query;
  }
  // THE ROUTE IS ABSENT, THE OBJECT IS NOT: a 404/405 whose body is not an engine \`{code}\` object never reached a handler.
  function gnosisFactMissing(read) {
    if (read.code !== 404 && read.code !== 405) return false;
    var body = read.body;
    return body === null || typeof body !== 'object' || typeof body.code !== 'string';
  }
  function gnosisTooOld(path, code, method, era) {
    var verb = method === undefined ? 'GET' : method;
    var which = era === undefined ? (verb === 'GET' ? 'ER-01' : 'ER-02') : era;
    return {
      status: 'refused',
      reason: 'engine-too-old',
      message: verb + ' ' + path + ' answered ' + String(code) + ' with no {code,message} body, so the ROUTE is absent: this engine predates ' + which + ' (an engine miss on a served route carries its own {code,message})',
    };
  }
  function gnosisFactRefusal(body, asked, route) {
    var code = body && typeof body.code === 'string' ? body.code : '';
    var message = body && typeof body.message === 'string' ? body.message : '';
    if (code === 'validation_error') {
      // The list route's ONE message covers both bounds; the GET route's 400 can only be the key's own shape.
      if (route === 'get') return { status: 'refused', reason: 'filter-invalid', message: message };
      return { status: 'refused', reason: asked.pageSize < 1 || asked.pageSize > 100 ? 'page-size-invalid' : 'page-invalid', message: message };
    }
    if (code === 'wiki_not_found') return { status: 'refused', reason: 'wiki-unknown', message: message };
    if (code === 'fact_not_found') return { status: 'refused', reason: 'fact-unknown', message: message };
    return { status: 'refused', reason: 'engine-unavailable', message: message !== '' ? message : (code !== '' ? code : 'engine-malformed') };
  }
  // THE ANSWER IS THE PAGE WITH status:'answered' (this module's non-CRUD read shape, as the graph reads use): \`cursor\` is the
  // engine's snapshot token "<commit>:<page>" and \`watermark\` its raw COMMIT sequence — the fact surface has NO
  // \`resync_required\` (facts are not trimmed) and NO change-cursor to walk.
  async function gnosisFactList(args) {
    var prepared = gnosisFactAsk(args);
    if (prepared.refusal) return prepared.refusal;
    var asked = prepared.asked;
    var path = gnosisFactPath(asked);
    var read = await gnosisRead(path);
    if (read.state === 'unavailable') return { status: 'refused', reason: 'engine-unavailable', message: read.message !== '' ? read.message : read.reason };
    if (gnosisFactMissing(read)) return gnosisTooOld(path, read.code);
    var body = read.body;
    if (body === null || typeof body !== 'object') return { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a fact page' };
    if (typeof body.code === 'string' && !Array.isArray(body.items)) return gnosisFactRefusal(body, asked, 'list');
    var rows = Array.isArray(body.items) ? body.items : [];
    var page = {
      status: 'answered',
      items: [],
      total: typeof body.total === 'number' ? body.total : rows.length,
      page: typeof body.page === 'number' ? body.page : asked.page,
      pageSize: typeof body.page_size === 'number' ? body.page_size : asked.pageSize,
      cursor: typeof body.cursor === 'string' ? body.cursor : '',
      watermark: body.watermark === undefined || body.watermark === null ? '' : String(body.watermark),
    };
    for (var i = 0; i < rows.length; i++) { var item = gnosisFactItem(rows[i]); if (item !== null) page.items.push(item); }
    return page;
  }
  ctx.tool('gnosis_fact_list', async function (args) {
    return gnosisFactList(args);
  });
  // ONE FACT BY ITS EXACT KEY — the shared read the \`gnosis_fact_get\` tool and the lifecycle's "leave the omitted member
  // alone" arm both use (the engine's update REPLACES \`value\` and \`citations\`, so an omitted member has to be filled from
  // the STORED fact by reading it). The empty key is refused HERE: '/wikis/:id/facts/' would match the LIST route and answer
  // a page, and a "get one" that silently answered a page would be worse than a refusal.
  async function gnosisFactReadOne(wikiId, factKey) {
    if (factKey.trim() === '') return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'factKey must be a non-empty fact key' } };
    var path = '/wikis/' + encodeURIComponent(wikiId) + '/facts/' + encodeURIComponent(factKey);
    var read = await gnosisRead(path);
    if (read.state === 'unavailable') return { refusal: { status: 'refused', reason: 'engine-unavailable', message: read.message !== '' ? read.message : read.reason } };
    if (gnosisFactMissing(read)) return { refusal: gnosisTooOld(path, read.code) };
    var body = read.body;
    if (body === null || typeof body !== 'object') return { refusal: { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a fact' } };
    if (typeof body.code === 'string' && typeof body.fact_key !== 'string') {
      return { refusal: gnosisFactRefusal(body, { page: 1, pageSize: FACT_PAGE_SIZE }, 'get') };
    }
    var item = gnosisFactItem(body);
    if (item === null) return { refusal: { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a fact' } };
    return { item: item };
  }
  // ONE FACT BY ITS EXACT KEY, answered as \`value\` — this module's GET convention (\`gnosis_wiki_get\`/\`gnosis_document_get\`
  // answer \`value\` too), carrying the same item shape the list's \`items\` carry.
  ctx.tool('gnosis_fact_get', async function (args) {
    var factKey = args && typeof args.factKey === 'string' ? args.factKey : '';
    var wikiId = args && typeof args.wikiId === 'string' && args.wikiId !== '' ? args.wikiId : gnosisMirror.wiki;
    if (!wikiId) return { status: 'refused', reason: 'wiki-unknown', message: 'no wikiId was named and this module has not resolved its mirrored wiki yet (a sync or a query resolves it)' };
    var read = await gnosisFactReadOne(wikiId, factKey);
    if (read.refusal) return read.refusal;
    return { status: 'answered', value: read.item };
  });

  // ---- THE FACT CREATE (E1c, ER-01W W1): \`POST /graph/facts\` — with the HOME NODE (ER-02 W1/W2) ------------------------
  // E1a's named gap is closed upstream: the engine serves ONE fact write, \`POST /graph/facts\` with
  // \`payload.method = "createFact"\`, which folds the fact and its \`:Change\` row into ONE commit (the returned \`commitToken\`
  // is that row's cursor) and answers the SAME E1 FactView both read routes serve. This tool consumes it so a consumer can
  // MINT a fact — without it the reverse filters can only be proven to PARSE, never to SELECT.
  //
  // **THE HOME NODE IS SETTABLE NOW (ER-02, \`ed6362b\`), SO \`nodeId\` IS FORWARDED.** ER-01W's route had no node field and
  // the engine derived the home as \`fact-<factKey>\`; ER-02's W1 adds the optional \`nodeId\` to the same \`args\`, and the
  // register's gate is: **the node must resolve INSIDE \`documentId\`** — an unknown node AND a node of another document are
  // the citation-miss \`validation_error\` ("fact home node does not resolve in the home document"), and nothing is written.
  // An omitted \`nodeId\` keeps the derived default byte-for-byte, which is why this tool still accepts a create with none.
  // The answer's \`nodeId\` is therefore the CHUNK a caller named — the coordinate \`fact-home\` needs to become true.
  //
  // THE WIRE SHAPE. The answer is the E1 item in this module's camelCase — the same \`gnosisFactItem\` projection the reads
  // use (\`fact_key → factKey\`, \`document_id → documentId\`, \`node_id → nodeId\`, \`updated_at → updatedAt\`, a citation
  // \`{documentId, nodeId}\`, \`authorship\` OMITTED when the row carries none) — under \`status: 'created'\`, this module's
  // write convention, with \`value\` holding the fact and \`commitToken\` the row's decimal cursor (the precondition the
  // lifecycle tools take; absent only if a response carried none).
  //
  // \`authorship\` IS REQUIRED ON THE WIRE (the A1/A2 precedent) and OPTIONAL ON THE TOOL: an omitted record defaults to
  // \`{source:'Agent', authority:'Agent'}\` — the honest reading of "an agent asked for this fact" — and a named one is
  // forwarded verbatim over the A1 token set (\`Human|Agent|LlmHost|System\` × \`System|Agent|LlmHost|HumanJunior|HumanSenior\`),
  // never arbitrated here. An off-table token is refused \`value-invalid\` before the ask.
  //
  // THE REFUSAL NAMES (each carrying the ENGINE's own message): the register's \`ConflictError\` — a duplicate
  // \`(wiki, fact_key)\` — is \`fact-conflict\` (409); its ONE \`ValidationError\` covers several shapes and the MESSAGE names
  // which, so a citation-shaped text ("fact requires at least one citation", "citation does not resolve") or a home-node
  // miss ("fact home node does not resolve in the home document") is \`filter-invalid\` and the rest ("fact key and value
  // must be non-empty") is \`value-invalid\`; a missing wiki is \`wiki-unknown\` (404 \`wiki_not_found\`), a missing home
  // document is \`document-unknown\` (404 \`not_found\` — the write validates its home, so no fact lands invisible to the
  // list join); a 404/405 with NO engine error object is \`engine-too-old\` (the route itself is absent, told apart from an
  // object miss by the BODY, exactly as the reads decide it); a TOP-LEVEL \`{code}\` body is the transport HOST's refusal
  // (\`bridge_path_refused\`), named \`engine-unavailable\` with the host's own text — never an engine answer; anything
  // unreachable is \`engine-unavailable\`.
  var FACT_SOURCES = { Human: true, Agent: true, LlmHost: true, System: true };
  var FACT_AUTHORITIES = { System: true, Agent: true, LlmHost: true, HumanJunior: true, HumanSenior: true };
  var FACT_CITATION_TEXT = /citation/i;
  // A HOME-NODE MISS IS A REFERENCE PROBLEM, not a bad value: the register's own words are "fact home node does not resolve
  // in the home document" (ER-02 W1) — the same class as "citation does not resolve", and the same refusal name.
  var FACT_HOME_TEXT = /home node/i;
  // THE PRECONDITION IS A DECIMAL COMMIT TOKEN (ER-02's C4): the fact stores its latest :Change seq and compares it exactly,
  // so anything outside ^[0-9]+$ can never match and is refused before the round trip.
  var FACT_PRECONDITION = /^[0-9]+$/;
  function gnosisFactCreateAsk(args) {
    var wikiId = args && typeof args.wikiId === 'string' && args.wikiId !== '' ? args.wikiId : gnosisMirror.wiki;
    if (!wikiId) return { refusal: { status: 'refused', reason: 'wiki-unknown', message: 'no wikiId was named and this module has not resolved its mirrored wiki yet (a sync or a query resolves it)' } };
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    // THE HOME IS A DOCUMENT THE ENGINE HOLDS: an empty one is not a document the engine can miss, it is a request this
    // module can refuse without a round trip (the engine's list join needs it, so the write validates it).
    if (documentId.trim() === '') return { refusal: { status: 'refused', reason: 'document-unknown', message: 'documentId must name the HOME document of the fact — the engine validates it, and a fact whose home it cannot join is invisible to every page' } };
    var factKey = args && typeof args.factKey === 'string' ? args.factKey : '';
    var value = args && typeof args.value === 'string' ? args.value : '';
    // **THE HOME NODE (ER-02 W1)**: present, it must be a NON-EMPTY node id — the engine resolves it INSIDE documentId and
    // refuses a miss as a validation_error. Absent, the engine derives fact-<factKey>; the argument is FORWARDED now (it used
    // to be accepted and dropped, because the wire had no field for it).
    var nodeId = null;
    if (args && args.nodeId !== undefined && args.nodeId !== null) {
      if (typeof args.nodeId !== 'string' || args.nodeId.trim() === '') {
        return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'nodeId is the fact HOME NODE: a non-empty node id that resolves inside documentId, or omitted for the engine derived fact-<factKey> default' } };
      }
      nodeId = args.nodeId;
    }
    // A CITATION THE ENVELOPE CANNOT CARRY is refused HERE: the decoder wants {documentId,nodeId} strings, and a half pair
    // would come back as a 400 invalid_envelope (a shape a consumer should not have to learn by round trip). An EMPTY list
    // is left to the ENGINE ("fact requires at least one citation"), because that is the register's rule to state.
    var held = args && Array.isArray(args.citations) ? args.citations : [];
    var citations = [];
    for (var i = 0; i < held.length; i++) {
      var citation = held[i];
      if (!citation || typeof citation !== 'object'
        || typeof citation.documentId !== 'string' || citation.documentId === ''
        || typeof citation.nodeId !== 'string' || citation.nodeId === '') {
        return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'every citation is a {documentId, nodeId} pair of non-empty strings — a citation the engine cannot resolve is refused by the register, and a half pair is not a request at all' } };
      }
      citations.push({ documentId: citation.documentId, nodeId: citation.nodeId });
    }
    var authorship = { source: 'Agent', authority: 'Agent' };
    if (args && args.authorship !== undefined && args.authorship !== null) {
      var source = args.authorship && typeof args.authorship.source === 'string' ? args.authorship.source : '';
      var authority = args.authorship && typeof args.authorship.authority === 'string' ? args.authorship.authority : '';
      if (FACT_SOURCES[source] !== true || FACT_AUTHORITIES[authority] !== true) {
        return { refusal: { status: 'refused', reason: 'value-invalid', message: 'authorship is {source, authority} over the A1 tokens: source Human|Agent|LlmHost|System, authority System|Agent|LlmHost|HumanJunior|HumanSenior' } };
      }
      authorship = { source: source, authority: authority };
    }
    return { asked: { wikiId: wikiId, documentId: documentId, nodeId: nodeId, factKey: factKey, value: value, citations: citations, authorship: authorship } };
  }
  // THE WRITE REFUSALS, ONE MAP FOR THE THREE FACT-ACTION ROUTES (create/update/delete). Each name carries the ENGINE's own
  // message. **ONE ConflictError, TWO ROUTE MEANINGS**: the engine renders the SAME text for the create's duplicate key and
  // for the update/delete's stale precondition ("optimistic-concurrency conflict: stale base revision"), so the ROUTE is what
  // tells them apart — a create carries no precondition, so a 409 there is a duplicate key (fact-conflict), while update and
  // delete carry the precondition and it is the only ConflictError those paths raise (fact-stale). The engine's envelope
  // names the route as well (payload.method = createFact/updateFact/deleteFact), so no caller has to parse the message.
  function gnosisFactWriteRefusal(method, code, message) {
    var create = method === 'createFact';
    if (code === 'validation_error') {
      var reference = FACT_CITATION_TEXT.test(message) || FACT_HOME_TEXT.test(message);
      return { status: 'refused', reason: reference ? 'filter-invalid' : 'value-invalid', message: message };
    }
    if (code === 'conflict') return { status: 'refused', reason: create ? 'fact-conflict' : 'fact-stale', message: message };
    if (code === 'wiki_not_found') return { status: 'refused', reason: 'wiki-unknown', message: message };
    // **THE WIRE CODE IS not_found, NOT document_not_found** (measured 2026-12-17 on 13f9fda): the handler's doc comment
    // names document_not_found but StoreError::wire_code()'s row is not_found with the message "document not found"
    // (src/wire/error.rs:25), so both spellings are accepted and the message is carried. The drift is filed in
    // engine-requests/ER-01-fact-read-surface.md. On the lifecycle routes the create's missing home is meaningless (no body
    // home), so a not_found there is the FACT: the handler translates the store's DocumentNotFound into fact_not_found, and
    // this branch is only a belt for a body that spells it the old way.
    if (code === 'document_not_found' || code === 'not_found') return { status: 'refused', reason: create ? 'document-unknown' : 'fact-unknown', message: message };
    if (code === 'fact_not_found') return { status: 'refused', reason: 'fact-unknown', message: message };
    return { status: 'refused', reason: 'engine-unavailable', message: message !== '' ? message : (code !== '' ? code : 'engine-malformed') };
  }
  // THE THREE FACT-ACTION ROUTES' SHARED WRITE PATH. All three answer the same token-carrying envelope
  // ({payload:{method,resultVersion,result,commitToken}}) and refuse into the same {payload:{method,error}} shape, so ONE
  // reader decides answered vs refused — and the ROUTE it was told is what names the refusal.
  async function gnosisFactWrite(path, method, args) {
    var envelope = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: method, args: args } });
    var answer = null;
    try {
      answer = await ctx.service('gnosis').request({ method: 'POST', path: path, body: envelope });
    } catch (error) {
      return { refusal: { status: 'refused', reason: 'engine-unavailable', message: String(error) } };
    }
    if (!answer || answer.status !== 'answered') {
      return { refusal: { status: 'refused', reason: 'engine-unavailable', message: answer && answer.message ? String(answer.message) : 'the gnosis service did not answer ' + method } };
    }
    var body = null;
    try { body = JSON.parse(answer.body); } catch (error) { body = null; }
    var payload = body !== null && typeof body === 'object' && body.payload && typeof body.payload === 'object' ? body.payload : null;
    var error = payload !== null && payload.error && typeof payload.error === 'object' ? payload.error : null;
    // THE FAILURE ARM FIRST: a refusal arrives as the override family's {payload:{method,error:{code,message}}} envelope
    // (never a bare {code} at the top level).
    if (error !== null) {
      return { refusal: gnosisFactWriteRefusal(method, typeof error.code === 'string' ? error.code : '', typeof error.message === 'string' ? error.message : '') };
    }
    // THE TWO 404s, TOLD APART BY THE BODY (the reads' rule, and the whole point of engine-too-old): a missing ROUTE answers
    // the status with no engine error object anywhere; the engine's own miss carries {payload:{error:{code,message}}}.
    var loose = body !== null && typeof body === 'object' && typeof body.code === 'string' ? body : null;
    if ((answer.code === 404 || answer.code === 405) && loose === null && payload === null) {
      return { refusal: gnosisTooOld(path, answer.code, 'POST', method === 'createFact' ? 'ER-01W' : 'ER-02') };
    }
    // A TOP-LEVEL {code} IS THE TRANSPORT HOST'S OWN BODY (the bridge answers bridge_path_refused), never the engine's
    // object: a host refusal means the request never reached the engine, so it is engine-unavailable carrying the host's own
    // text — never engine-too-old (the route may well exist) and never fact-unknown (the engine said nothing at all).
    if (loose !== null) {
      return { refusal: { status: 'refused', reason: 'engine-unavailable', message: 'the transport host refused the write (' + loose.code + '): ' + (typeof loose.message === 'string' && loose.message !== '' ? loose.message : loose.code) } };
    }
    var result = payload !== null && payload.result !== undefined ? payload.result : null;
    var item = result !== null && typeof result === 'object' ? gnosisFactItem(result) : null;
    if (item === null) return { refusal: { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a ' + method + ' result (no payload.result)' } };
    return { item: item, token: payload !== null && typeof payload.commitToken === 'string' && payload.commitToken !== '' ? payload.commitToken : null };
  }
  ctx.tool('gnosis_fact_create', async function (args) {
    var prepared = gnosisFactCreateAsk(args);
    if (prepared.refusal) return prepared.refusal;
    var asked = prepared.asked;
    var writeArgs = {
      caller: 'astrographer',
      wikiId: asked.wikiId,
      documentId: asked.documentId,
      factKey: asked.factKey,
      value: asked.value,
      citations: asked.citations,
      authorship: asked.authorship,
    };
    if (asked.nodeId !== null) writeArgs.nodeId = asked.nodeId;
    var written = await gnosisFactWrite('/graph/facts', 'createFact', writeArgs);
    if (written.refusal) return written.refusal;
    // **A FACT WRITE IS A CORPUS-VISIBLE EVENT (E1b's cache rule).** The corpus caches a chunk-impact reply per
    // (revision, watermark), and a fact create moves NEITHER of the corpus's own key members — the corpus has no revision of
    // the engine's fact table. This module is the ONLY fact writer on this deployment, so it says so on the bus
    // (gnosis-changed {op:'createFact', value} — the EXISTING event, the panes' own repaint signal) and the corpus drops its
    // cached replies: the next rag_impact asks again and sees the new fact. Without this, a freshly created fact would be
    // invisible until an unrelated corpus edit bumped the revision.
    gnosisChanged('createFact', written.item);
    var answer = { status: 'created', value: written.item };
    if (written.token !== null) answer.commitToken = written.token;
    return answer;
  });

  // ---- THE FACT LIFECYCLE (ER2): UPDATE and DELETE, and what they mean downstream --------------------------------------
  // ER-02 landed on the engine's origin/main (ed6362b, PR #11) and closed the two gaps ER-01 left:
  //   · POST /graph/facts/:fact_key/update (payload.method = 'updateFact') with
  //     args={caller, wikiId, authorship, value, citations:[{documentId,nodeId}], precondition?}. The store's
  //     update_fact_changed runs the register's rules + the fact's STORED last_seq precondition + the update_fact :Change row
  //     in ONE transaction, answering the E1 FactView with that row's seq as commitToken. citations REPLACE the stored array
  //     (a re-point is an overwrite, never an append), value and citations are non-empty, every citation resolves, the KEY is
  //     the PATH and is never rewritten, and updated_at never decreases.
  //   · POST /graph/facts/:fact_key/delete (payload.method = 'deleteFact') with args={caller, wikiId, precondition?},
  //     answering the **RETIRED** FactView (the last projection before removal) and writing a delete_fact :Change row.
  //     **THE CLOSED kind SET GREW 20 -> 21** — its first growth — which is why a delete carries its own commitToken.
  //     **A DELETED FACT'S REFERENCES READ BROKEN** (ER-02's decision 2): the engine marks the reference nodes, it neither
  //     cascades nor refuses the delete, so the breakage is visible in the consistency report rather than silent.
  // THE TWO ROUTES ARE THE ONLY WAY A CONSUMER CAN ACT ON A CASCADE: fact-home/fact-citation name the fact, a re-point
  // repairs it, and the retire is what makes P-SM-4's document delete reachable again (a committed fact's HOME blocks it, so
  // a fact nothing could delete would block a document for ever).
  // **THE PRECONDITION IS THE TOKEN, NOT A TIMESTAMP** (ER-02's C4): the fact stores its latest :Change seq, and a token that
  // does not equal it is 409 conflict and writes NOTHING (no SET, no row, no cursor move).
  // NO PANE, NO REQUESTS ENTRY, NO NEW EVENT: the four engine panes read documents and wikis, never facts, and the cache
  // invalidation rides the EXISTING quiet gnosis-changed event with the two new op values.
  function gnosisFactLifecycleAsk(args, shape) {
    var wikiId = args && typeof args.wikiId === 'string' && args.wikiId !== '' ? args.wikiId : gnosisMirror.wiki;
    if (!wikiId) return { refusal: { status: 'refused', reason: 'wiki-unknown', message: 'no wikiId was named and this module has not resolved its mirrored wiki yet (a sync or a query resolves it)' } };
    var factKey = args && typeof args.factKey === 'string' ? args.factKey : '';
    // THE KEY IS THE PATH (the engine never rewrites it) and the pair member a wiki-scoped fact is addressed by. An empty one
    // would address the LIST route's shape, so it is refused HERE rather than forwarded as //update.
    if (factKey.trim() === '') {
      return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'factKey must name the fact to ' + shape + ' — the key is the PATH and a fact is addressed by its (wikiId, factKey) pair' } };
    }
    var precondition = null;
    if (args && args.precondition !== undefined && args.precondition !== null) {
      if (typeof args.precondition !== 'string' || FACT_PRECONDITION.test(args.precondition.trim()) !== true) {
        return { refusal: { status: 'refused', reason: 'value-invalid', message: 'precondition is a DECIMAL commit token (the string a create/update/delete answered as commitToken): a non-decimal value can never equal the stored last_seq, and the engine refuses it as a validation_error' } };
      }
      precondition = args.precondition.trim();
    }
    return { asked: { wikiId: wikiId, factKey: factKey, precondition: precondition } };
  }
  async function gnosisFactUpdateAsk(args) {
    var base = gnosisFactLifecycleAsk(args, 'update');
    if (base.refusal) return base;
    var asked = base.asked;
    var value;
    if (args && args.value !== undefined && args.value !== null) {
      if (typeof args.value !== 'string') return { refusal: { status: 'refused', reason: 'value-invalid', message: 'value is the fact text: a non-string is not a value this module forwards' } };
      value = args.value;
    }
    var citations = null;
    if (args && args.citations !== undefined && args.citations !== null) {
      if (!Array.isArray(args.citations)) return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'citations is the array that REPLACES the stored set: pass an array of {documentId, nodeId} pairs' } };
      citations = [];
      for (var i = 0; i < args.citations.length; i++) {
        var citation = args.citations[i];
        if (!citation || typeof citation !== 'object'
          || typeof citation.documentId !== 'string' || citation.documentId === ''
          || typeof citation.nodeId !== 'string' || citation.nodeId === '') {
          return { refusal: { status: 'refused', reason: 'filter-invalid', message: 'every citation is a {documentId, nodeId} pair of non-empty strings — a citation the engine cannot resolve is refused by the register, and a half pair is not a request at all' } };
        }
        citations.push({ documentId: citation.documentId, nodeId: citation.nodeId });
      }
    }
    var authorship = { source: 'Agent', authority: 'Agent' };
    if (args && args.authorship !== undefined && args.authorship !== null) {
      var source = args.authorship && typeof args.authorship.source === 'string' ? args.authorship.source : '';
      var authority = args.authorship && typeof args.authorship.authority === 'string' ? args.authorship.authority : '';
      if (FACT_SOURCES[source] !== true || FACT_AUTHORITIES[authority] !== true) {
        return { refusal: { status: 'refused', reason: 'value-invalid', message: 'authorship is {source, authority} over the A1 tokens: source Human|Agent|LlmHost|System, authority System|Agent|LlmHost|HumanJunior|HumanSenior' } };
      }
      authorship = { source: source, authority: authority };
    }
    // **THE ENGINE'S UPDATE REPLACES BOTH MEMBERS, SO 'LEAVE IT ALONE' HAS TO BE SAID BY READING.** A member the caller did not
    // name is filled from the STORED fact with ONE gnosis_fact_get — so {value} alone restates the value and keeps the
    // citations, and {citations} alone re-points them and keeps the value. A caller that names neither writes the current
    // state back (the register still records the authorship and moves the change cursor), which is a no-op with a token.
    if (value === undefined || citations === null) {
      var current = await gnosisFactReadOne(asked.wikiId, asked.factKey);
      if (current.refusal) return current;
      if (value === undefined) value = typeof current.item.value === 'string' ? current.item.value : '';
      if (citations === null) {
        citations = [];
        var stored = Array.isArray(current.item.citations) ? current.item.citations : [];
        for (var c = 0; c < stored.length; c++) {
          var row = stored[c];
          if (row && typeof row.documentId === 'string' && row.documentId !== '' && typeof row.nodeId === 'string' && row.nodeId !== '') {
            citations.push({ documentId: row.documentId, nodeId: row.nodeId });
          }
        }
      }
    }
    asked.value = value;
    asked.citations = citations;
    asked.authorship = authorship;
    return { asked: asked };
  }
  function gnosisFactLifecyclePath(factKey, action) {
    return '/graph/facts/' + encodeURIComponent(factKey) + '/' + action;
  }
  // THE ANSWER IS THIS MODULE'S WRITE CONVENTION: status 'updated'/'deleted' with value holding the fact (the E1 item, the
  // retired projection on a delete) and commitToken the row's decimal cursor. A RE-POINT OR A RETIRE IS A CACHE-RELEVANT FACT
  // WRITE, so the SAME quiet gnosis-changed event is emitted and the corpus drops its cached impact replies (E1b's rule,
  // widened from one fact op to three).
  ctx.tool('gnosis_fact_update', async function (args) {
    var prepared = await gnosisFactUpdateAsk(args);
    if (prepared.refusal) return prepared.refusal;
    var asked = prepared.asked;
    var writeArgs = { caller: 'astrographer', wikiId: asked.wikiId, value: asked.value, citations: asked.citations, authorship: asked.authorship };
    if (asked.precondition !== null) writeArgs.precondition = asked.precondition;
    var written = await gnosisFactWrite(gnosisFactLifecyclePath(asked.factKey, 'update'), 'updateFact', writeArgs);
    if (written.refusal) return written.refusal;
    gnosisChanged('updateFact', written.item);
    var answer = { status: 'updated', value: written.item };
    if (written.token !== null) answer.commitToken = written.token;
    return answer;
  });
  ctx.tool('gnosis_fact_delete', async function (args) {
    var prepared = gnosisFactLifecycleAsk(args, 'delete');
    if (prepared.refusal) return prepared.refusal;
    var asked = prepared.asked;
    var writeArgs = { caller: 'astrographer', wikiId: asked.wikiId };
    if (asked.precondition !== null) writeArgs.precondition = asked.precondition;
    var written = await gnosisFactWrite(gnosisFactLifecyclePath(asked.factKey, 'delete'), 'deleteFact', writeArgs);
    if (written.refusal) return written.refusal;
    gnosisChanged('deleteFact', written.item);
    var answer = { status: 'deleted', value: written.item };
    if (written.token !== null) answer.commitToken = written.token;
    return answer;
  });

  // ---- THE CORPUS'S CHUNK-IMPACT REQUEST (C3, SPEC-impact-cascade §4) ------------------------------------------------
  // \`rag_impact\`'s \`chunks\` basis needs the ENGINE's edges around one chunk, and the corpus cannot read them: 'ctx.call'
  // never leaves a module, so it ASKS on the bus and THIS module answers — the graph view's cluster pattern, in the other
  // direction. The request is \`module:astrographer-corpus.chunk-impact-request {requestId, documentId, nodeId, depth}\`
  // and the answer is \`module:astrographer-gnosis.chunk-impact-reply {requestId, neighbours:[{documentId, nodeId, kind,
  // direction, state?}], watermark?, reason?}\`, correlated by \`requestId\`; a request this module cannot answer still
  // answers, with \`reason:'engine-unavailable'\` (silence would leave the corpus waiting for its own 3000 ms timeout, D-57).
  //
  // WHY THE NODE ID IS ENOUGH: C1b sends the CORPUS-minted chunkIds as the engine's \`node_id\`, so a neighbour's document is
  // the id's own prefix (\`<documentId>/c<n>\`) — no engine-document translation is needed, and a neighbour whose node id is
  // not that shape (the \`ROOT\`/\`END\` sentinels, a foreign id) is not a document and is dropped. The EDGE LIST is
  // wiki-wide with no node filter (\`/wikis/:id/edges\`), so the walk is paged; the CORPUS caches the answer per
  // \`(revision, watermark)\`, which is what makes N documents cost one engine read.
  //
  // The answer is ONE HOP: 'Link'/'Crosslink' either way (crosslinked-by / crosslinks-to), the sibling 'NextSection', and
  // the 'DocChild' parent. A \`depth\` member rides the request for the contract's shape; the neighbourhood stays 1 hop, and
  // the answer is capped (60 rows) rather than pretending an unbounded page.
  var CHUNK_REQUEST = 'module:astrographer-corpus.chunk-impact-request';
  var CHUNK_REPLY = 'module:astrographer-gnosis.chunk-impact-reply';
  var CHUNK_EDGE_KINDS = { Link: true, Crosslink: true, NextSection: true, DocChild: true };
  var CHUNK_WALK_PAGES = 20;
  var CHUNK_MAX_NEIGHBOURS = 60;
  var CHUNK_MAX_FACTS = 60;
  function chunkDocumentOfNode(nodeId) {
    var held = typeof nodeId === 'string' ? nodeId : '';
    var cut = held.lastIndexOf('/c');
    if (cut <= 0) return '';
    if (!/^[1-9][0-9]*$/.test(held.slice(cut + 2))) return '';
    return held.slice(0, cut);
  }
  function chunkNeighboursOf(edges, nodeId) {
    var out = [];
    var seen = {};
    for (var i = 0; i < edges.length; i++) {
      var edge = edges[i];
      if (!edge || CHUNK_EDGE_KINDS[String(edge.kind)] !== true) continue;
      var source = Array.isArray(edge.source) ? edge.source : null;
      var target = Array.isArray(edge.target) ? edge.target : null;
      if (source === null || target === null) continue;
      var direction = '';
      var other = null;
      if (source[1] === nodeId) { direction = 'out'; other = target; }
      else if (target[1] === nodeId) { direction = 'in'; other = source; }
      else continue;
      var neighbourDocument = chunkDocumentOfNode(other[1]);
      if (neighbourDocument === '') continue;
      var key = neighbourDocument + '|' + String(edge.kind) + '|' + direction;
      if (seen[key] === true) continue;
      seen[key] = true;
      var row = { documentId: neighbourDocument, nodeId: String(other[1]), kind: String(edge.kind), direction: direction };
      if (typeof edge.state === 'string' && edge.state !== '') row.state = edge.state;
      out.push(row);
      if (out.length >= CHUNK_MAX_NEIGHBOURS) break;
    }
    return out;
  }
  // THE WALK: the engine's own paged edge read, up to 20 pages of 100, stopping when the page is empty or the engine's
  // \`total\` is covered. An unreachable engine is a REASON, never an exception on the bus.
  async function chunkEdgeWalk(wikiId) {
    var edges = [];
    var watermark = '';
    var total = 0;
    for (var page = 1; page <= CHUNK_WALK_PAGES; page += 1) {
      var read = await gnosisRead(gnosisGraphPath('edges', { wikiId: wikiId, page: page, pageSize: 100 }));
      if (read.state === 'unavailable') return { state: 'unavailable', edges: [], watermark: '' };
      var body = read.body;
      if (body === null || typeof body !== 'object' || typeof body.code === 'string') return { state: 'unavailable', edges: [], watermark: '' };
      var rows = Array.isArray(body.items) ? body.items : [];
      if (body.watermark !== undefined && body.watermark !== null) watermark = String(body.watermark);
      total = typeof body.total === 'number' ? body.total : rows.length;
      for (var i = 0; i < rows.length; i++) edges.push(rows[i]);
      if (rows.length === 0 || edges.length >= total) break;
    }
    return { state: 'settled', edges: edges, watermark: watermark };
  }
  // ---- E1b: THE FACT LEGS (the reply's \`facts:[…]\`, from the engine's own fact reads) ---------------------------------
  // The corpus's impact answer must name the FACTS that a chunk change puts at risk: the facts GROUNDED in the chunk (their
  // citations name it — C3's \`fact-citation\`) and the facts HOMED at it (they live there — \`fact-home\`). Both come from ONE
  // pass of the engine's own filtered fact reads, and both are asked HERE because this is the only module that can read the
  // engine:
  //
  //   · **THE CITATION LEG — 1 call.** \`gnosis_fact_list {citedDocumentId, citedNodeId}\` is the engine's reverse filter: the
  //     \`(document, node)\` PAIR narrows the whole wiki's fact table to the facts citing that exact chunk. That is the
  //     discrimination the feature depends on (a second fact citing a DIFFERENT chunk of the same document is not returned).
  //   · **THE HOME LEG — 1 call.** \`gnosis_fact_list {documentId}\` is the HOME filter: the facts whose own document this is.
  //     Among those, \`home:true\` marks the row whose home NODE is the asked node.
  //
  // **WHY THAT IS ≤2 CALLS, ALWAYS.** Both legs are engine-FILTERED reads, not scans: the engine selects, so there is no page
  // walk (unlike \`/wikis/:id/edges\`, which is wiki-wide with no node filter and therefore needs C3's paged walk). One page
  // each (the engine's own 100-row bound), the two lists deduplicated by \`factKey\`, and the reply bounded to
  // \`CHUNK_MAX_FACTS\` = 60 rows.
  //
  // **THE MEASURED LIMIT (recorded, not papered over): a fact CANNOT be homed at a chunk on this engine.** \`create_fact\`
  // DERIVES the home node as \`fact-<factKey>\` (\`../Gnosis/src/relate/store.rs:5279\`) and the wire's create route has no
  // \`node_id\` field, so \`home:true\` can only fire on a fact whose home node id IS the asked chunk — i.e. on a future engine
  // or a consumer-minted fact. The home leg is asked anyway (it is the only route by which the word can ever be true, and
  // C3's cache rule needs its watermark), and every live row therefore answers \`home:false\` honestly.
  function gnosisCorpusDocumentOf(engineDocumentId) {
    var ids = Object.keys(gnosisMirror.docs);
    for (var i = 0; i < ids.length; i++) {
      var held = gnosisMirror.docs[ids[i]];
      if (held !== null && typeof held === 'object' && held.documentId === engineDocumentId) return ids[i];
    }
    return '';
  }
  function chunkFactRow(item, nodeId) {
    var citations = [];
    for (var i = 0; i < item.citations.length; i++) {
      var citation = item.citations[i];
      // A CITATION'S DOCUMENT is projected into the corpus's coordinates from the NODE id where possible (C1b makes the engine's
      // node ids the corpus's chunkIds, so \`<doc>/c<n>\` names its own document) and from the mirror otherwise.
      var cited = chunkDocumentOfNode(citation.nodeId);
      if (cited === '') cited = gnosisCorpusDocumentOf(citation.documentId);
      citations.push({ documentId: cited, nodeId: citation.nodeId });
    }
    var citesChunk = false;
    for (var c = 0; c < citations.length; c++) if (citations[c].nodeId === nodeId) { citesChunk = true; break; }
    // THE ROW NAMES THE FACT'S HOME DOCUMENT IN THE CORPUS'S OWN IDS: that is the document a chunk edit puts at risk (its fact
    // is the thing that may need updating), and an engine document this corpus does not hold is left as \`''\` for the corpus to
    // drop rather than being attributed to the wrong one.
    var row = {
      factKey: item.factKey,
      documentId: gnosisCorpusDocumentOf(item.documentId),
      nodeId: item.nodeId,
      citations: citations,
      updatedAt: item.updatedAt,
      home: item.nodeId === nodeId,
      citesChunk: citesChunk,
    };
    if (typeof item.value === 'string') row.value = item.value;
    return row;
  }
  function chunkFactWatermark(edgeWatermark, factWatermark) {
    // **THE CACHE RULE (E1b).** The corpus caches a reply per \`(corpusRevision, watermark)\`, so the watermark NAMES everything
    // the reply depends on: the edge route's change cursor AND the fact page's own commit epoch (a fact write commits, so that
    // half moves; the edges' half does not). A composite is therefore the reply's epoch, and a reply built against a moved
    // fact table can never be mistaken for the one it replaced.
    // **The watermark ALONE cannot make a fact create miss**, and that is measured rather than assumed: the corpus only learns
    // a watermark FROM a reply, so a move it never observes cannot invalidate an entry. The invalidation is the WRITE EVENT —
    // this module emits its existing quiet \`gnosis-changed {op:'createFact'}\` and the corpus drops its cached replies
    // (measured in \`verify:gnosis\` and pinned deterministically in \`verify:corpus-unit\` E1b-12).
    var edge = typeof edgeWatermark === 'string' ? edgeWatermark : '';
    var fact = typeof factWatermark === 'string' && factWatermark !== '' ? factWatermark : '';
    if (fact === '') return edge;
    return (edge === '' ? 'e0' : 'e' + edge) + ':facts-' + fact;
  }
  async function chunkFactImpact(wikiId, documentId, nodeId) {
    var mirrored = documentId === '' ? null : gnosisMirror.docs[documentId];
    var engineDocumentId = mirrored !== null && typeof mirrored === 'object' && typeof mirrored.documentId === 'string' ? mirrored.documentId : '';
    if (engineDocumentId === '') return { facts: [], watermark: '', reason: '' };
    var citing = await gnosisFactList({ wikiId: wikiId, citedDocumentId: engineDocumentId, citedNodeId: nodeId, pageSize: 100 });
    if (citing === null || typeof citing !== 'object' || citing.status !== 'answered') {
      return { facts: [], watermark: '', reason: citing !== null && typeof citing === 'object' && typeof citing.reason === 'string' ? citing.reason : 'engine-unavailable' };
    }
    var homed = await gnosisFactList({ wikiId: wikiId, documentId: engineDocumentId, pageSize: 100 });
    if (homed === null || typeof homed !== 'object' || homed.status !== 'answered') {
      return { facts: [], watermark: '', reason: homed !== null && typeof homed === 'object' && typeof homed.reason === 'string' ? homed.reason : 'engine-unavailable' };
    }
    var facts = [];
    var seen = {};
    var lists = [citing.items, homed.items];
    for (var l = 0; l < lists.length && facts.length < CHUNK_MAX_FACTS; l++) {
      var rows = Array.isArray(lists[l]) ? lists[l] : [];
      for (var i = 0; i < rows.length && facts.length < CHUNK_MAX_FACTS; i++) {
        var item = rows[i];
        if (item === null || typeof item !== 'object' || typeof item.factKey !== 'string' || item.factKey === '') continue;
        if (Array.isArray(item.citations) !== true) continue;
        var row = chunkFactRow(item, nodeId);
        // A ROW THAT MATCHES NEITHER LEG IS NOT A MATCH: the home page returns every fact homed in the document, and only the
        // one whose home NODE is the asked node belongs here. (The home leg's page is also the only place \`home:true\` can
        // come from, so this filter is what keeps the word honest.)
        if (row.home !== true && row.citesChunk !== true) continue;
        if (row.documentId === '') continue;
        if (seen[row.factKey] === true) continue;
        seen[row.factKey] = true;
        facts.push(row);
      }
    }
    return { facts: facts, watermark: typeof citing.watermark === 'string' ? citing.watermark : '', reason: '' };
  }
  function replyChunkImpact(requestId, neighbours, watermark, reason, facts) {
    var payload = { requestId: requestId, kind: 'chunk-impact', neighbours: neighbours, facts: facts === undefined || facts === null ? [] : facts };
    if (typeof watermark === 'string' && watermark !== '') payload.watermark = watermark;
    if (typeof reason === 'string' && reason !== '') payload.reason = reason;
    try { ctx.events.emit(CHUNK_REPLY, payload, { quiet: true }); } catch (error) {
      ctx.log(MODULE, 'chunk-impact-reply emit threw: ' + String(error));
    }
  }
  function answerChunkImpact(data) {
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    var documentId = typeof data.documentId === 'string' ? data.documentId : '';
    var nodeId = typeof data.nodeId === 'string' ? data.nodeId : '';
    // AN EMPTY nodeId IS THE DOCUMENT'S HEAD CHUNK, resolved from the mirror's ledger — the same head a \`Link\` targets.
    if (nodeId === '') {
      var mirrored = documentId === '' ? null : find(documentId);
      if (mirrored !== null) nodeId = gnosisHeadChunk(mirrored, documentId);
    }
    if (nodeId === '') { replyChunkImpact(requestId, [], '', 'not-mirrored', []); return; }
    Promise.resolve(gnosisEnsureWiki()).then(function (wikiId) {
      if (!wikiId) { replyChunkImpact(requestId, [], '', 'engine-unavailable', []); return null; }
      return chunkEdgeWalk(wikiId).then(function (walk) {
        if (walk.state !== 'settled') { replyChunkImpact(requestId, [], '', 'engine-unavailable', []); return null; }
        var neighbours = chunkNeighboursOf(walk.edges, nodeId);
        // **E1b: THE FACT LEGS RIDE THIS SAME REPLY.** Two engine reads (the citation leg and the home leg), asked only once
        // the chunk half settled — an engine that cannot answer its edge route cannot answer its fact table either.
        return chunkFactImpact(wikiId, documentId, nodeId).then(function (factRead) {
          var facts = factRead.facts;
          var watermark = chunkFactWatermark(walk.watermark, factRead.watermark);
          // AN UNMIRRORED DOCUMENT HAS NO GRAPH THE ENGINE COULD ANSWER FROM: an empty list would read as "no neighbours",
          // which is a different claim, so the reason says which one it is.
          if (neighbours.length === 0 && facts.length === 0 && documentId !== '' && find(documentId) === null) { replyChunkImpact(requestId, [], walk.watermark, 'not-mirrored', []); return null; }
          // A REFUSED FACT READ IS A PARTIAL ANSWER AND SAYS SO (its own reason, carried verbatim): the chunk half still
          // rides, and the corpus turns the reason into \`engineState:'unavailable'\` rather than reporting an empty fact set.
          if (typeof factRead.reason === 'string' && factRead.reason !== '') { replyChunkImpact(requestId, neighbours, walk.watermark, factRead.reason, []); return null; }
          replyChunkImpact(requestId, neighbours, watermark, '', facts);
          return null;
        });
      });
    }).catch(function (error) {
      ctx.log(MODULE, 'chunk-impact-request threw: ' + String(error));
      replyChunkImpact(requestId, [], '', 'engine-unavailable', []);
    });
  }
  // **THE \`kind\` DISCRIMINATOR (SPEC-batched-commit §3/§8, unit \`batch-preview-1\` S5).** The request/reply PAIR stays the
  // chunk pair — no new event: a second pair would inherit D-58 and restate three rules (one ask per call, the consumer owns
  // absence, the cache is keyed by \`(revision, watermark)\`). What the pair gains is a DISCRIMINATOR, exactly as the E1b
  // precedent grew the reply's payload instead of forking the channel.
  //
  // **THE DEFAULT IS THE OLD WORD, AND IT IS READ BEFORE ANYTHING ELSE.** A \`kind\` member is new, so every request already in
  // the field carries none: the listener therefore defaults an ABSENT kind to \`'chunk-impact'\` and only then branches. Reading
  // it the other way round — treating an unknown/absent kind as "not mine" — would leave every existing chunk ask unanswered
  // with a green fake peer in the suite (the silent-failure class D-95/D-96/D-97/D-98 all belong to).
  var CHUNK_KIND = 'chunk-impact';
  var BATCH_PREVIEW_KIND = 'batch-preview';
  // **THE COMMIT'S OWN KIND (\`SPEC-batched-commit\` §10.3's second leg, §13 AS BUILT).** The preview and the commit are the
  // SAME wire envelope under \`dryRun:true\`/\`dryRun:false\`, and they ride the SAME pair — but they are two questions with two
  // answers (a preview answers result rows; a commit answers a RECEIPT), so the commit carries its own discriminator rather
  // than a \`dryRun\` member on the ask. A reply is never mistaken for the other kind: the corpus settles a \`batch-commit\`
  // reply before anything is believed, exactly as it does for a preview.
  var BATCH_COMMIT_KIND = 'batch-commit';
  // ---- THE PREPARE ANSWER (\`SPEC-batched-commit\` §10.2): COORDINATES, A BOUNDED SYNC, AND ONE RE-READ ------------------
  // The corpus asks for the bundle's coordinates BEFORE it commits, and this module is the only party that knows them
  // (\`gnosisMirror\` is module-private, its ids are the ENGINE's, and a corpus id is not an engine id). The answer is the
  // mirror's own bookkeeping, never the engine's — except for the sync, which WRITES the projection the corpus already holds:
  // that is what makes it safe to do automatically (pre-commit, idempotent, receipted by D-98's \`conflicts\`).
  //
  // THE BOUND IS THE CORPUS'S AND IS HONOURED HERE: at most \`sync.maxDocuments\` documents, serial, with \`sync.deadlineMs\`
  // checked BEFORE each document. What the bound leaves unmirrored is REPORTED (\`unmirrored\`) and the corpus decides (it
  // defers), because a bound silently exceeded is the class of failure this repo names.
  function gnosisCoordinatesOf(documents) {
    var coordinates = [];
    var unmirrored = [];
    for (var i = 0; i < documents.length; i++) {
      var documentId = documents[i];
      if (typeof documentId !== 'string' || documentId === '') continue;
      if (!Object.prototype.hasOwnProperty.call(byId, documentId)) { unmirrored.push(documentId); continue; }
      var held = gnosisMirror.docs[documentId];
      if (held === undefined || held === null || typeof held.documentId !== 'string' || held.documentId === '') { unmirrored.push(documentId); continue; }
      coordinates.push({ documentId: documentId, engineId: held.documentId, baseRevision: typeof held.revision === 'number' && isFinite(held.revision) ? held.revision : 0 });
    }
    return { coordinates: coordinates, unmirrored: unmirrored };
  }
  function gnosisPrepareBounds(value) {
    var held = value !== null && typeof value === 'object' ? value : {};
    return {
      maxDocuments: typeof held.maxDocuments === 'number' && isFinite(held.maxDocuments) && held.maxDocuments > 0 ? Math.floor(held.maxDocuments) : 0,
      deadlineMs: typeof held.deadlineMs === 'number' && isFinite(held.deadlineMs) && held.deadlineMs > 0 ? Math.floor(held.deadlineMs) : 0,
    };
  }
  // THE BOUNDED SYNC: the named documents only, in the ask's order, at most the cap, and never past the deadline.
  function gnosisPrepareSync(documents, bounds) {
    var started = Date.now();
    var cap = bounds.maxDocuments > 0 ? Math.min(bounds.maxDocuments, documents.length) : documents.length;
    var take = documents.slice(0, cap);
    var chain = Promise.resolve();
    var sent = 0;
    var conflicts = [];
    var deadlineHit = false;
    var failure = null;
    for (var i = 0; i < take.length; i++) (function (documentId) {
      chain = chain.then(function () {
        if (failure !== null) return null;
        if (bounds.deadlineMs > 0 && Date.now() - started > bounds.deadlineMs) { deadlineHit = true; return null; }
        var doc = byId[documentId];
        if (doc === undefined) return null;
        return gnosisSyncDoc(gnosisMirror.wiki, doc).then(function (row) {
          if (row && row.sent === true) sent += 1;
          if (row && row.conflict) { if (conflicts.length < SYNC_CONFLICT_BOUND) conflicts.push(row.conflict); }
          if (row && row.refused === true) failure = { documentId: documentId };
          return null;
        }, function (error) { failure = { documentId: documentId, message: String(error) }; return null; });
      });
    })(take[i]);
    return chain.then(function () {
      return { sent: sent, conflicts: conflicts, deadlineHit: deadlineHit, failure: failure, durationMs: Date.now() - started, attempted: take.length };
    });
  }
  function answerPrepareAsk(data) {
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    var documents = [];
    for (var i = 0; i < data.documents.length; i++) if (typeof data.documents[i] === 'string' && data.documents[i] !== '') documents.push(data.documents[i]);
    var bounds = gnosisPrepareBounds(data.sync);
    function reply(payload) {
      var body = { requestId: requestId, kind: BATCH_PREVIEW_KIND, phase: 'prepare' };
      for (var key in payload) if (Object.prototype.hasOwnProperty.call(payload, key)) body[key] = payload[key];
      body.kind = BATCH_PREVIEW_KIND;
      body.requestId = requestId;
      body.phase = 'prepare';
      try { ctx.events.emit(CHUNK_REPLY, body, { quiet: true }); } catch (error) {
        ctx.log(MODULE, 'prepare-reply emit threw: ' + String(error));
      }
    }
    var first = gnosisCoordinatesOf(documents);
    // NOTHING TO PREPARE: the coordinates ARE the answer, and no engine call is made at all.
    if (first.unmirrored.length === 0) {
      reply({ status: 'answered', coordinates: first.coordinates, unmirrored: [], prepared: { documents: 0, durationMs: 0, conflicts: [] }, sync: { attempted: false, documents: 0, deadlineMs: bounds.deadlineMs, deadlineHit: false, sent: 0 } });
      return;
    }
    // **THE MIRROR OWNER WITH NO STORE IS ABSENT, NOT REFUSING** (the boundary this unit draws, recorded in the spec): a
    // sync that could not even be asked is not a sync that failed. The answer says \`unavailable:true\`, the corpus commits
    // its own leg and reports the engine leg as outstanding (which is \`externalPending\`'s meaning); a sync the ENGINE
    // refused is \`sync-failed\`, and that is \`cascade-prepare-failed\`. The two are different facts and are named apart.
    function engineAbsent(why) {
      reply({
        status: 'answered',
        unavailable: true,
        unavailableReason: String(why),
        coordinates: first.coordinates,
        unmirrored: first.unmirrored,
        prepared: { documents: 0, durationMs: 0, conflicts: [] },
        sync: { attempted: false, unavailable: true, documents: 0, deadlineMs: bounds.deadlineMs, deadlineHit: false, sent: 0 },
      });
    }
    Promise.resolve(gnosisEnsureWiki()).then(function (wikiId) {
      if (!wikiId) return { sent: 0, conflicts: [], deadlineHit: false, absent: 'the engine accepted no wiki: the mirror has no store to prepare against', durationMs: 0, attempted: 0 };
      return gnosisPrepareSync(first.unmirrored, bounds);
    }).then(function (synced) {
      if (synced.absent !== undefined) { engineAbsent(synced.absent); return null; }
      if (synced.failure) {
        // **A FAILED SYNC IS \`cascade-prepare-failed\` ON THE CORPUS'S SIDE**: this answer names the document and what happened,
        // and nothing was committed anywhere (the corpus aborts before its own writes).
        reply({ status: 'refused', reason: 'sync-failed', documentId: synced.failure.documentId, message: synced.failure.message !== undefined ? String(synced.failure.message) : 'the engine did not take the document' });
        return null;
      }
      // **THE ONE RE-ASK** (the corpus asks ONE question; this side re-reads its own mirror after its own sync).
      var after = gnosisCoordinatesOf(documents);
      reply({
        status: 'answered',
        coordinates: after.coordinates,
        unmirrored: after.unmirrored,
        prepared: { documents: synced.sent, durationMs: synced.durationMs, conflicts: synced.conflicts },
        sync: { attempted: true, documents: synced.attempted, deadlineMs: bounds.deadlineMs, deadlineHit: synced.deadlineHit, sent: synced.sent },
      });
      return null;
    }).catch(function (error) {
      ctx.log(MODULE, 'prepare-ask threw: ' + String(error));
      reply({ status: 'refused', reason: 'prepare-failed', message: String(error) });
    });
  }
  // **THE COMMIT'S OWN ANSWER (\`SPEC-batched-commit\` §10.3's second leg, §13 AS BUILT).** The corpus asks for the engine leg
  // AFTER its own corpus leg has landed, on the same pair, with \`kind:'batch-commit'\`; this half owns the wire. The ask names
  // the corpus records the commit wrote (so the projection can never read a STALE mirror — the corpus's own text travels with
  // the ask) and the \`engineBases\` the \`commitIntent\` was made with (so the base the engine is asked to accept is the base the
  // record names, never one this half re-derives at commit time).
  //
  // ONCE, AND NEVER RETRIED. The whole reason this path exists apart from the preview is that a retry here is UNSAFE:
  // \`createDocument\` mints its own id, so a retry after a lost reply lands a SECOND document silently — the one op a bundle's
  // engine leg actually needs. A lost answer is therefore \`batch-commit-timeout\` and the rule is \`rederive\`, never \`retry\`.
  function answerBatchCommitAsk(data) {
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    Promise.resolve(gnosisBatchCommit({ documents: data.documents, engineBases: data.engineBases, wikiId: data.wikiId })).then(function (answer) {
      var payload = { requestId: requestId, status: answer.status };
      var key;
      for (key in answer) {
        if (!Object.prototype.hasOwnProperty.call(answer, key)) continue;
        if (key === 'status') continue;
        payload[key] = answer[key];
      }
      // THE SAME STAMP-AFTER-THE-COPY RULE as the preview's (S5/the adversarial pass): a future answer member named \`kind\` or
      // \`requestId\` must not be able to rewrite the discriminator the corpus's own guard branches on.
      payload.kind = BATCH_COMMIT_KIND;
      payload.requestId = requestId;
      try { ctx.events.emit(CHUNK_REPLY, payload, { quiet: true }); } catch (error) {
        ctx.log(MODULE, 'batch-commit-reply emit threw: ' + String(error));
      }
      return null;
    }).catch(function (error) {
      // A THROWING COMMIT IS ANSWERED, NOT SILENT (the sibling preview responder's catch): silence would leave the corpus to run
      // out its own commit clock for a fault that is ours — and the corpus may not retry it either way.
      ctx.log(MODULE, 'batch-commit-ask threw: ' + String(error));
      try { ctx.events.emit(CHUNK_REPLY, { requestId: requestId, kind: BATCH_COMMIT_KIND, status: 'refused', reason: 'engine-unavailable', message: String(error) }, { quiet: true }); } catch (thrown) {
        ctx.log(MODULE, 'batch-commit-failure reply emit threw: ' + String(thrown));
      }
      return null;
    });
  }
  function answerBatchPreviewAsk(data) {
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    // THE ASK CARRIES THE TOOL'S OWN ARGUMENTS (\`operations\` + an optional \`dryRun\`), so the bus answer and the MCP answer are
    // ONE mapping — the preview is never cached (a preview is a fact about NOW), and every local refusal (\`op-not-allowed\`,
    // \`approval-deferred\`, \`not-implemented\`, \`cascade-too-large\`) rides the reply verbatim.
    Promise.resolve(gnosisBatchPreview({ operations: data.operations, dryRun: data.dryRun, wikiId: data.wikiId })).then(function (answer) {
      var payload = { requestId: requestId, status: answer.status };
      var key;
      for (key in answer) {
        if (!Object.prototype.hasOwnProperty.call(answer, key)) continue;
        if (key === 'status') continue;
        payload[key] = answer[key];
      }
      // **THE DISCRIMINATOR AND THE CORRELATION ARE STAMPED AFTER THE COPY, NEVER BEFORE IT (adversarial finding).** A closed
      // copy loop that protected only \`status\` would let a future answer member named \`kind\` or \`requestId\` overwrite the two
      // members the corpus's guard and its correlation depend on — and a \`kind\` rewritten to \`'chunk-impact'\` would carry this
      // preview's answer into \`chunkCachePut\` as a chunk neighbourhood, which is exactly the S5 hole.
      payload.kind = BATCH_PREVIEW_KIND;
      payload.requestId = requestId;
      try { ctx.events.emit(CHUNK_REPLY, payload, { quiet: true }); } catch (error) {
        ctx.log(MODULE, 'batch-preview-reply emit threw: ' + String(error));
      }
      return null;
    }).catch(function (error) {
      // A THROWING PREVIEW IS ANSWERED, NOT SILENT (the sibling chunk responder has the same catch): silence would leave the
      // asker to run out its own 3000 ms clock and name the engine absent for a fault that is ours.
      ctx.log(MODULE, 'batch-preview-ask threw: ' + String(error));
      try { ctx.events.emit(CHUNK_REPLY, { requestId: requestId, kind: BATCH_PREVIEW_KIND, status: 'refused', reason: 'engine-unavailable', message: String(error) }, { quiet: true }); } catch (thrown) {
        ctx.log(MODULE, 'batch-preview-failure reply emit threw: ' + String(thrown));
      }
      return null;
    });
  }
  ctx.events.on(CHUNK_REQUEST, function (event) {
    var data = event && event.data ? event.data : null;
    if (data === null || typeof data !== 'object') return;
    // THE DEFAULT, THEN THE BRANCH (never the reverse).
    var kind = typeof data.kind === 'string' && data.kind !== '' ? data.kind : CHUNK_KIND;
    if (kind === CHUNK_KIND) { answerChunkImpact(data); return; }
    // **THE SAME KIND, TWO QUESTIONS** (10.2): a \`batch-preview\` ask that names \`documents\` asks for COORDINATES (the prepare
    // phase), while one that names \`operations\` asks for the engine's preview. The discriminator inside the discriminator is
    // the member, decided once, here.
    if (kind === BATCH_PREVIEW_KIND) {
      if (isList(data.documents)) { answerPrepareAsk(data); return; }
      answerBatchPreviewAsk(data);
      return;
    }
    // THE ENGINE LEG (10.3). Its own kind, its own answer shape, and its own rule: never retried.
    if (kind === BATCH_COMMIT_KIND) { answerBatchCommitAsk(data); return; }
    // AN UNRECOGNISED KIND IS ANSWERED, NOT SWALLOWED (D-57: the consumer owns absence, and silence would leave it waiting for
    // its own clock). The answer carries the discriminator it did not understand, so the peer can tell a stale listener from a
    // refused ask.
    var held = typeof data.requestId === 'string' ? data.requestId : '';
    if (held === '') return;
    try { ctx.events.emit(CHUNK_REPLY, { requestId: held, kind: kind, reason: 'unknown-kind' }, { quiet: true }); } catch (error) {
      ctx.log(MODULE, 'unknown-kind reply emit threw: ' + String(error));
    }
  });

  // ---- THE BATCH PREVIEW (\`SPEC-batched-commit\` §6, unit \`batch-preview-1\`) ------------------------------------------
  // THE ENGINE'S \`POST /batch\`, PREVIEW ONLY. \`dryRun:true\` runs the engine's own executor and post-state pass and then
  // ROLLS BACK (\`../Gnosis/docs/consumer-batch-guide.md\` §6), so this tool writes nothing anywhere: no engine row, no
  // corpus record, no bundle. It is the mapping probe the deferred set needs, and it is deliberately NOT a commit path —
  // \`dryRun:false\` is refused locally as \`not-implemented\` (P11), because a commit needs the authority decision (§4.4), the
  // durable \`commitIntent\`/\`committing\` state (§4.1) and an idempotency story for a lost reply (§4.2) — none of which this
  // unit decides.
  //
  // THE ENVELOPE IS THE WIRE'S (\`src/wire/batch.rs\`, \`decode_batch_request\`):
  //   \`{schemaVersion:1, idFormat:'opaque-string-v1', payload:{operations:[{method,args}], atomic:true, dryRun:true}}\`
  // **NO \`payload.method\`** — a batch body has none. The engine's dispatcher decodes the operation list, not a method, and a
  // consumer that added one would be answering a shape the wire does not decode. **\`atomic\` IS ALWAYS \`true\`**: the wire
  // accepts \`true\` or absent and refuses \`false\` with a request-level \`validation_error\` ("a batch is atomic by
  // construction"), so there is no mode for this module to expose.
  //
  // **\`dryRun\` DEFAULTS TO \`true\` HERE, AND THE OMISSION IS NEVER FORWARDED.** The wire's default is the OPPOSITE (\`None =>
  // false\`, batch.rs:224-233): a preview that dropped the flag whenever its caller omitted it would COMMIT everything it was
  // asked to preview. The stamp is therefore the module's own (\`gnosisBatchEnvelope\`'s \`dryRun !== false\`), and an omitted
  // argument still serializes \`true\`.
  //
  // **THE LOCAL OPS TABLE IS SEVEN OF THE WIRE'S EIGHT.** \`BATCH_METHODS\` (batch.rs:99-108) is closed at eight:
  // \`createDocument\`, \`updateDocument\`, \`deleteDocument\`, \`createFact\`, \`updateFact\`, \`deleteFact\`,
  // \`assignOntologyInstance\`, \`approveFact\`. The eighth — the fiat approval — is **deferred** (\`SPEC-batched-commit\` §4.4:
  // who may approve is OPEN, the engine performs NO policy check, and an attestation is unrevocable), so \`approveFact\` is
  // refused here by name (\`approval-deferred\`) rather than forwarded. Nothing else is filtered: a method outside the eight
  // is \`op-not-allowed\` at its index, which is a claim about the WIRE's closed list, not about this unit's policy.
  //
  // **THE PRE-FLIGHT SERIALISES THE REAL REQUEST (SPEC §5).** The engine's limits are 100 operations and 1 MiB of UTF-8
  // JSON (guide §9), and the second one binds on the NEW bytes this module's own caps (50 items / 64 KB of pre-images) never
  // measure — so the check is the byte length of the body actually sent, never a sum of pre-images. Both refusals ride the
  // \`cascade-too-large\` family that already exists in this module (\`index.ts\`'s 50-item / 64 KB rows): \`bound\` stays the
  // NUMBER it always was, and \`boundKind\` names which bound it is (\`'ops'\` / \`'request-bytes'\`).
  //
  // **THE REFUSAL MAP, AND WHY THE BODY IS READ BEFORE THE STATUS (§1.10).** There are THREE bare refusal shapes on this
  // route, not two: the engine's own request-level \`{code,message}\`; the transport HOST's \`bridge_path_refused\` (a path the
  // bridge does not forward); and the host's \`bridge_unreachable\`. Only the first is the engine speaking. The host's body is
  // a TOP-LEVEL \`{code}\` exactly like the engine's, and it can arrive at 400 — the very status the engine uses for its own
  // request-level refusal — so a reader that branched on the STATUS first would call a host refusal \`batch-rejected\`. The
  // discriminator is therefore the fact writer's own host guard (\`index.ts\`, the \`loose\` guard in \`gnosisFactWrite\`): the
  // BODY decides, the status never does.
  var BATCH_PATH = '/batch';
  var BATCH_MAX_OPERATIONS = 100;
  var BATCH_MAX_BYTES = 1024 * 1024;
  // THE WIRE'S CLOSED EIGHT, MINUS THE DEFERRED APPROVAL.
  var BATCH_LOCAL_METHODS = {
    createDocument: true, updateDocument: true, deleteDocument: true,
    createFact: true, updateFact: true, deleteFact: true,
    assignOntologyInstance: true,
  };
  // THE TRANSPORT HOST'S OWN CODES (\`scripts/gnosis-bridge.mjs\`): the bodies on this route that are NOT the engine's.
  // \`bridge_commit_refused\` is the same host speaking: while this deployment is preview-only, the bridge refuses a \`/batch\`
  // body that is not a preview, so no loopback client reaches the engine's COMMIT path around the module (the path the
  // deferred \`approval-deferred\` op exists to keep closed is not left open at the transport either).
  var BATCH_HOST_CODES = { bridge_path_refused: true, bridge_unreachable: true, bridge_commit_refused: true, bridge_method_refused: true };
  // ---- THE APPROVAL AUTHORITY (\`SPEC-batched-commit\` §10.1, decided \`2026-12-20\`) --------------------------------
  // THE ENGINE RECORDS, THE SHELL ENFORCES. \`approveFact\` is the ONE op whose record cannot be revoked and cannot be
  // attributed after the fact, so WHO MAY APPROVE is a rule of the deployment, not of the wire — and the decision makes it
  // CONFIGURABLE rather than constant:
  //   · the CEILING is declarative (\`capabilities.auth.gates.tools.gnosis_batch_preview: ['user','admin']\`): the host
  //     withholds this tool from a session that fails it, and this half re-checks the SAME floor at the op, because the
  //     policy record is a store value and a value cannot raise a declaration;
  //   · the POLICY is the shell's \`workspace.policy\` record (\`{approval:{requireSession, agentMayApprove}}\`), read HERE over
  //     the bus and CACHED WITH THE SESSION IDENTITY. An absent or malformed answer is \`policy-unavailable\`: the module never
  //     falls back to a permissive default, because a policy that cannot be read is not a policy;
  //   · the three refusals are LOCAL and at the OP INDEX (\`approval-denied\` / \`approval-needs-human\` /
  //     \`approval-needs-session\`): the engine is never asked, so a refusal costs zero requests and leaves no attestation
  //     anywhere for a later reader to mistake for an act.
  // The runtime policy may only NARROW the ceiling: the guest case is \`approval-denied\` whatever the record says.
  var POLICY_REQUEST = 'policy-request';
  var POLICY_REPLY = 'module:astrographer-shell.policy-reply';
  // THE ASK'S OWN CLOCK (D-57: the consumer owns absence). Short, because the shell is in this same app and a policy that
  // takes longer than this is a policy this act will not wait for — and refusing is free.
  var POLICY_ASK_TIMEOUT_MS = 1500;
  var APPROVAL_CEILING = ['user', 'admin'];
  var APPROVE_FACT = 'approveFact';
  function sessionRoles() {
    try {
      var held = ctx.auth && typeof ctx.auth.roles === 'function' ? ctx.auth.roles() : [];
      return isList(held) ? held.slice() : [];
    } catch (error) { return []; }
  }
  // THE SESSION IDENTITY THE CACHE IS KEYED BY: the sorted role set. A role set that changes (a sign-in, a sign-out, a token
  // swap) IS a different session, and a policy read under one identity is not evidence under another.
  function sessionSignature() { return sessionRoles().slice().sort().join('|'); }
  function sessionPassesCeiling() {
    var roles = sessionRoles();
    for (var i = 0; i < APPROVAL_CEILING.length; i++) if (roles.indexOf(APPROVAL_CEILING[i]) >= 0) return true;
    return false;
  }
  // THE POLICY'S VALUE SHAPE, AS THE FAMILY DECLARES IT. A record that does not name both knobs with a lawful value is not a
  // policy this module will act on (\`policy-unavailable\`): guessing a default here would be the permissive fallback §10.1
  // forbids, and a permissive guess is the worse side of the coin.
  function policyShapeOf(value) {
    if (value === null || typeof value !== 'object' || isList(value)) return null;
    var approval = value.approval;
    if (approval === null || typeof approval !== 'object' || isList(approval)) return null;
    if (typeof approval.requireSession !== 'boolean') return null;
    var knob = approval.agentMayApprove;
    if (knob !== 'deny' && knob !== 'propose' && knob !== 'direct') return null;
    return { requireSession: approval.requireSession, agentMayApprove: knob };
  }
  var policyCache = null;
  // **A POLICY CHANGE DROPS THE CACHE (adversarial fix, this pass)**: the cache was keyed by the SESSION identity only, so an
  // operator moving agentMayApprove to 'deny' did not stop the next approval in the same session - the shell announces every
  // change on its own 'policy-changed' event, and this half listens for it now. (The corpus does not cache the engine policy at
  // all, so only this reader is affected.)
  try {
    ctx.events.on('module:astrographer-shell.policy-changed', function () { policyCache = null; });
  } catch (error) { ctx.log('policy', 'policy-changed subscription refused: ' + String(error)); }
  var policySeq = 0;
  var policyPending = {};
  function policyAsk() {
    policySeq += 1;
    var requestId = 'policy-' + String(policySeq) + '-' + EPOCH;
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        delete policyPending[requestId];
        ctx.log(MODULE, 'no policy answer to ' + requestId + ' inside ' + String(POLICY_ASK_TIMEOUT_MS) + 'ms — answering policy-unavailable');
        resolve({ ok: false, reason: 'policy-unavailable' });
      }, POLICY_ASK_TIMEOUT_MS);
      policyPending[requestId] = function (value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete policyPending[requestId];
        resolve(value);
      };
      try {
        // ONE ask per act (P14's rule for this pair): the session identity rides the ask so the shell's answer can name the
        // session it answered for, and nothing else about the caller is asked for or sent.
        ctx.events.emit(POLICY_REQUEST, { requestId: requestId, session: sessionRoles() }, { quiet: true });
      } catch (error) {
        policyPending[requestId]({ ok: false, reason: 'policy-unavailable' });
      }
    });
  }
  try {
    ctx.events.on(POLICY_REPLY, function (event) {
      var data = event && event.data ? event.data : null;
      if (data === null || typeof data !== 'object') return;
      var requestId = typeof data.requestId === 'string' ? data.requestId : '';
      var pending = policyPending[requestId];
      if (pending === undefined) return;
      if (data.status !== 'answered') { pending({ ok: false, reason: 'policy-unavailable' }); return; }
      var shaped = policyShapeOf(data.policy);
      if (shaped === null) {
        ctx.log(MODULE, 'the shell answered a policy this module cannot act on — answering policy-unavailable');
        pending({ ok: false, reason: 'policy-unavailable' });
        return;
      }
      policyCache = { policy: shaped, session: sessionSignature(), at: Date.now() };
      pending({ ok: true, policy: shaped });
    });
  } catch (error) { ctx.log(MODULE, 'policy-reply subscription refused: ' + String(error)); }
  // A SESSION CHANGE DROPS THE CACHE (the host's own seam: \`ctx.auth.onChange\`), so the next approval reads the policy under
  // the identity it is actually acting as.
  try {
    if (ctx.auth && typeof ctx.auth.onChange === 'function') ctx.auth.onChange(function () { policyCache = null; });
  } catch (error) { ctx.log(MODULE, 'auth subscription refused: ' + String(error)); }
  function approvalPolicy() {
    var signature = sessionSignature();
    if (policyCache !== null && policyCache.session === signature) return Promise.resolve({ ok: true, policy: policyCache.policy });
    return policyAsk();
  }
  // THE DECISION, IN ONE PLACE, IN THIS ORDER: the knob's words first (they are the admin's narrowing), then the ceiling (the
  // floor the record cannot move). \`requireSession\` is the only knob that can be satisfied by the module's own identity, so
  // it is asked in its own arm; with it false, the ceiling alone decides.
  function approvalDecision(decisionPolicy) {
    if (decisionPolicy === null) return { reason: 'policy-unavailable' };
    if (decisionPolicy.agentMayApprove === 'deny') return { reason: 'approval-denied', knob: 'agentMayApprove' };
    if (decisionPolicy.agentMayApprove === 'propose') return { reason: 'approval-needs-human', knob: 'agentMayApprove' };
    if (decisionPolicy.requireSession === true && !sessionPassesCeiling()) return { reason: 'approval-needs-session', knob: 'requireSession' };
    if (!sessionPassesCeiling()) return { reason: 'approval-denied', ceiling: APPROVAL_CEILING.join('|') };
    return { granted: true, authority: 'Agent', ceiling: APPROVAL_CEILING.join('|') };
  }
  // THE REFUSAL'S OWN WORDS, one per word, so a caller can tell a policy that says no from a session that may not ask.
  function approvalRefusal(index, decision) {
    var refusal = { status: 'refused', reason: decision.reason, failedOp: index, ceiling: APPROVAL_CEILING.join('|') };
    if (typeof decision.knob === 'string') refusal.knob = decision.knob;
    var where = 'operation ' + String(index) + ': ';
    if (decision.reason === 'approval-needs-human') {
      refusal.message = where + '\`approval.agentMayApprove\` is \\'propose\\': an agent may stage an approval, but the operation that LANDS it needs a human act, and none has been recorded';
    } else if (decision.reason === 'approval-needs-session') {
      refusal.message = where + '\`approval.requireSession\` is true and this request carries no authenticated operator session (a \`user\` or \`admin\` one): the policy narrowed the approval shut';
    } else if (decision.reason === 'approval-denied') {
      refusal.message = where + (decision.knob === undefined
        ? 'the approval surface requires a \`' + APPROVAL_CEILING.join('\` or \`') + '\` session (its declarative ceiling), and this session does not pass it — a runtime policy may narrow that floor, never widen it'
        : '\`approval.agentMayApprove\` is \\'deny\\': no approval is issued from this app at all');
    } else {
      refusal.message = where + 'the shell answered no usable \`workspace.policy\` (\`policy-unavailable\`): who may approve is the shell\\'s rule, and this module will not invent one';
    }
    return refusal;
  }
  // THE ONE WRAPPER (P2): the preview and the future commit differ ONLY by \`dryRun\`, so both are built here and nothing else
  // may differ between them.
  function gnosisBatchEnvelope(operations, dryRun) {
    return {
      schemaVersion: 1,
      idFormat: 'opaque-string-v1',
      payload: { operations: operations, atomic: true, dryRun: dryRun !== false },
    };
  }
  // THE UTF-8 BYTE LENGTH OF THE SERIALIZED BODY, measured exactly (\`TextEncoder\` is not guaranteed in a module's host
  // realm, and the engine measures BYTES, not characters: a multi-byte title must not slip under the 1 MiB bound).
  function gnosisBatchBytes(text) {
    var bytes = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length
        && text.charCodeAt(i + 1) >= 0xdc00 && text.charCodeAt(i + 1) <= 0xdfff) { bytes += 4; i += 1; }
      else bytes += 3;
    }
    return bytes;
  }
  // **THE OP PROJECTION: THE MODULE SUPPLIES THE IDENTITY, THE CALLER NEVER DOES.** \`caller\` and \`authorship\` are the
  // module's own (\`'astrographer'\`; \`{source:'Agent', authority:'Agent'}\` — the same default every fact write already
  // carries), so a caller-supplied value is OVERWRITTEN rather than forwarded: this deployment has no caller table, and an
  // op arg that chose its own authority is the exact hole §4.4 leaves open. A preview persists nothing, but the projection
  // is the shape the commit unit will reuse, so it is fixed here rather than at the write path.
  // Three adversarial-pass rules hold the shape together: **the method is read ONCE** (a getter that answered the allowlist
  // check with one word and the projection with another would ship an \`approveFact\` op under \`dryRun:true\`), the copied args
  // object has a NULL PROTOTYPE (so an own \`__proto__\` key stays an ordinary key instead of re-pointing the object the future
  // commit path would hand to a setter), and an op that names no \`wikiId\` of its own inherits the tool's (\`wikiId\`, else the
  // module's resolved mirror wiki) — the batch is asked about ONE wiki, and a fact op carries no path segment to say which.
  var BATCH_WIKI_METHODS = { createDocument: true, createFact: true, updateFact: true, deleteFact: true };
  function gnosisBatchOps(operations, wikiId) {
    var out = [];
    for (var i = 0; i < operations.length; i++) {
      var held = operations[i];
      if (held === null || typeof held !== 'object' || isList(held)) { out.push(held); continue; }
      var method = typeof held.method === 'string' ? held.method : held.method;
      var copy = { method: method, args: held.args };
      if (held.args !== null && typeof held.args === 'object' && !isList(held.args)) {
        var args = Object.create(null);
        for (var key in held.args) if (Object.prototype.hasOwnProperty.call(held.args, key)) args[key] = held.args[key];
        args.caller = 'astrographer';
        if (BATCH_WIKI_METHODS[method] === true && (typeof args.wikiId !== 'string' || args.wikiId === '') && typeof wikiId === 'string' && wikiId !== '') args.wikiId = wikiId;
        // THE APPROVAL'S OWN IDENTITY IS THE MODULE'S, AND IT IS CAPPED AT \`Agent\` (§10.1): a policy may grant the act, and
        // nothing in the record can raise the authority the act is recorded under.
        if (method === 'createFact' || method === 'updateFact' || method === APPROVE_FACT) args.authorship = { source: 'Agent', authority: 'Agent' };
        else delete args.authorship;
        copy.args = args;
      }
      out.push(copy);
    }
    return out;
  }
  // THE LOCAL PRE-FLIGHT. Answers \`{refusal}\` or \`{body}\` — the body being the SERIALIZED request, measured on its own bytes.
  // \`approval\` is the decision the caller already read (\`null\` when the batch carries no approval at all).
  function gnosisBatchPreflight(operations, dryRun, wikiId, approval, allowCommit) {
    if (dryRun !== undefined && typeof dryRun !== 'boolean') {
      return { refusal: { status: 'refused', reason: 'value-invalid', message: 'dryRun is a boolean or absent: this tool previews (\`true\`), and an absent flag is stamped \`true\` by this module — never forwarded as a commit' } };
    }
    // P11: THE PREVIEW TOOL IS PREVIEW-ONLY, AND THE REFUSAL IS LOCAL. A commit body is never serialized by
    // \`gnosis_batch_preview\`, so no MCP caller can reach the engine's write path through it. The COMMIT path (§10.3's second
    // leg) is a different door — it arrives on the bus, from the corpus, carrying a \`commitIntent\` that already exists — and
    // it says so with \`allowCommit:true\`, which is the ONE thing that turns this refusal off.
    if (dryRun === false && allowCommit !== true) {
      return { refusal: { status: 'refused', reason: 'not-implemented', message: 'this TOOL previews only: a commit arrives on the bus from the corpus (\`kind:\\'batch-commit\\'\`), after its \`commitIntent\` and \`\\'committing\\'\` state are durable, because a commit needs an intent to be accountable to (§4.1), the authority the op is recorded under (§4.4) and an answer to a lost reply (§4.2)' } };
    }
    if (isList(operations)) {
      // THE LOCAL ORDER IS THE MODULE'S OWN, NOT THE WIRE'S (the engine measures the BYTE length first, batch.rs:179-188, then
      // the envelope, \`atomic\`, \`dryRun\`, the array, the COUNT and finally the ops). Here the count is answered before the ops
      // because a limit is a claim about the REQUEST while an op refusal is a claim about one member; the byte length can only
      // be measured once the body is serialized, so it is the LAST check, on the real body.
      if (operations.length > BATCH_MAX_OPERATIONS) {
        return { refusal: { status: 'refused', reason: 'cascade-too-large', boundKind: 'ops', bound: BATCH_MAX_OPERATIONS, operations: operations.length, message: 'a batch carries at most ' + String(BATCH_MAX_OPERATIONS) + ' operations; this one carries ' + String(operations.length) + ' (100 ops binds at 34 cascade items with two fact ops each, and at 50 with one)' } };
      }
      for (var i = 0; i < operations.length; i++) {
        var op = operations[i];
        var method = op !== null && typeof op === 'object' && !isList(op) && typeof op.method === 'string' ? op.method : '';
        // **THE APPROVAL IS AN AUTHORIZED OP NOW (§10.1), AND ITS REFUSALS ARE LOCAL AT ITS INDEX.** Two checks, in this
        // order: the op may not name its OWN identity (the module supplies \`caller\`/\`authorship\`, and an op that chose its own
        // authority is the exact hole the deferred word existed to keep shut), then the policy's decision. A \`null\` decision
        // means the policy could not be read at all — never permissive.
        if (method === APPROVE_FACT) {
          var approvalArgs = op.args !== null && typeof op.args === 'object' && !isList(op.args) ? op.args : null;
          if (approvalArgs !== null) {
            var named = [];
            if (Object.prototype.hasOwnProperty.call(approvalArgs, 'caller')) named.push('caller');
            if (Object.prototype.hasOwnProperty.call(approvalArgs, 'authorship')) named.push('authorship');
            if (named.length > 0) {
              return { refusal: { status: 'refused', reason: 'value-invalid', failedOp: i, ceiling: APPROVAL_CEILING.join('|'), message: 'operation ' + String(i) + ': an approval op does not carry \`' + named.join('\`/\`') + '\` — the module supplies both from the session, and the authority it records is capped at \`Agent\`' } };
            }
          }
          if (approval === null || approval === undefined || approval.granted !== true) return { refusal: approvalRefusal(i, approval === null || approval === undefined ? { reason: 'policy-unavailable' } : approval) };
          continue;
        }
        if (BATCH_LOCAL_METHODS[method] !== true) {
          return { refusal: { status: 'refused', reason: 'op-not-allowed', failedOp: i, message: 'operation ' + String(i) + ': ' + (method === '' ? 'an operation is {method, args} with a string method' : JSON.stringify(method) + ' is not on the batch allowlist createDocument, updateDocument, deleteDocument, createFact, updateFact, deleteFact, assignOntologyInstance (approveFact is deferred; ontology declarations/migrations are not v1 batch operations)') } };
        }
      }
    }
    var body = JSON.stringify(gnosisBatchEnvelope(isList(operations) ? gnosisBatchOps(operations, wikiId) : operations, dryRun));
    var bytes = gnosisBatchBytes(body);
    // THE ENGINE'S 1 MiB BOUND, MEASURED ON THE REAL BODY (SPEC §5): the pre-image cap never sees the document graph a
    // cascade sends, so only the serialized request can find this one.
    if (bytes > BATCH_MAX_BYTES) {
      return { refusal: { status: 'refused', reason: 'cascade-too-large', boundKind: 'request-bytes', bound: BATCH_MAX_BYTES, bytes: bytes, message: 'a batch request carries at most ' + String(BATCH_MAX_BYTES) + ' bytes of JSON; this one carries ' + String(bytes) } };
    }
    return { body: body };
  }
  // THE ONE ANSWER MAP (P4/P8/P7). The BODY is read first: an op-level refusal is \`{failedOp, error:{code,message}, applied}\`
  // (guide §5), a top-level \`{code}\` is the engine's REQUEST-level refusal unless the code is one of the transport host's,
  // and a preview success is \`{valid:true, results}\` — whose \`valid\` is NOT forwarded (the answer's status carries validity,
  // P12) and which carries no \`commitTokens\` and no \`cursor\` at all.
  function gnosisBatchAnswer(answer, commit) {
    var isCommit = commit === true;
    if (!answer || answer.status !== 'answered') {
      var reason = answer && typeof answer.reason === 'string' ? answer.reason : '';
      var lost = /timeout|timed-out|no-reply/i.test(reason);
      // THE TRANSPORT'S OWN REASON RIDES THE MESSAGE: the service door refuses an answer over its own body bound
      // (\`service-body-refused\`) as well as a slow one (\`service-timeout\`), and a caller told only "did not answer" cannot
      // tell a preview whose RESULT ROWS were too large from an absent engine.
      var detail = answer && answer.message ? String(answer.message) : (reason !== '' ? reason : 'no answer');
      if (isCommit) {
        // **A LOST COMMIT ANSWER IS ITS OWN WORD, AND THE RULE IS SAID OUT LOUD** (§8 (b)): a retried \`createDocument\` mints a
        // SECOND document silently, so the recovery is to RE-DERIVE (read the engine, rebuild the write set), never to retry
        // a body whose fate is unknown.
        return {
          status: 'refused',
          reason: lost ? 'batch-commit-timeout' : 'engine-unavailable',
          message: 'the gnosis service did not answer the batch commit (' + detail + ')'
            + (lost ? ' — a lost commit answer is NEVER retried: the engine may have applied it, and a retried createDocument mints a second document silently. Re-derive the write set (read the engine) instead of retrying; this answer names \`rederive\` for that reason, never \`retry\`' : ''),
        };
      }
      return { status: 'refused', reason: lost ? 'batch-preview-timeout' : 'engine-unavailable', message: 'the gnosis service did not answer the batch preview (' + detail + ')' };
    }
    var body = null;
    try { body = JSON.parse(answer.body); } catch (error) { body = null; }
    if (body === null || typeof body !== 'object' || isList(body)) return { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a batch envelope' };
    var applied = body.applied === true;
    // AN OP-LEVEL REFUSAL: the index and the wire's code are the engine's own; \`conflict\` is the ONE arm this deployment names
    // separately (\`batch-conflict\`, P7), because a stale \`base_revision\` is a precondition a consumer can repair and the rest
    // are rejections. **A BODY THAT NAMES NO CODE IS STILL NAMED**: an empty \`engineCode\` would be a phantom wire word, so the
    // member is OMITTED and the message says what the engine left out.
    if (body.failedOp !== undefined && body.failedOp !== null) {
      var inner = body.error !== null && typeof body.error === 'object' ? body.error : {};
      var innerCode = typeof inner.code === 'string' ? inner.code : '';
      var innerMessage = typeof inner.message === 'string' ? inner.message : '';
      if (isCommit) {
        // **THE COMMIT KEEPS THE WIRE'S OWN FAILURE SHAPE** (\`{failedOp, failedItem?, error, applied}\`): a consumer repairing a
        // commit reads the engine's \`error\`, not a local paraphrase. \`applied:true\` is the PARTIAL arm — the graph landed and a
        // post-commit side effect failed — and it is NEVER retried, because there is nothing left to commit.
        var failure = { status: 'refused', reason: applied ? 'batch-partial' : (innerCode === 'conflict' ? 'batch-conflict' : 'batch-rejected'), applied: applied };
        if (typeof body.failedOp === 'number') failure.failedOp = body.failedOp;
        if (typeof body.failedItem === 'string' && body.failedItem !== '') failure.failedItem = body.failedItem;
        if (innerCode !== '' || innerMessage !== '') failure.error = { code: innerCode, message: innerMessage };
        failure.message = applied
          ? 'the engine APPLIED the batch and a post-commit side effect then failed' + (innerMessage !== '' ? ' (' + innerMessage + ')' : '') + ': the graph LANDED, so this is \`batch-partial\` — never retried, because there is nothing left for a retry to commit'
          : (innerMessage !== '' ? innerMessage : 'the engine refused operation ' + String(body.failedOp) + ' with no {code, message} body');
        return failure;
      }
      var row = { status: 'refused', reason: innerCode === 'conflict' ? 'batch-conflict' : 'batch-rejected', applied: applied };
      if (typeof body.failedOp === 'number') row.failedOp = body.failedOp;
      if (innerCode !== '') row.engineCode = innerCode;
      row.message = innerMessage !== '' ? innerMessage : 'the engine refused operation ' + String(body.failedOp) + ' with no {code, message} body';
      return row;
    }
    // A TOP-LEVEL \`{code}\`: the ENGINE's request-level refusal, or the HOST's body. The code decides — never the status. This
    // is the SAME three-shape discriminator on both paths: a commit's request-level refusal is the wire's bare \`{code,message}\`
    // exactly as a preview's is, and the host's \`bridge_commit_refused\` is the host speaking, never the engine.
    if (typeof body.code === 'string') {
      var message = typeof body.message === 'string' ? body.message : '';
      if (BATCH_HOST_CODES[body.code] === true) {
        return { status: 'refused', reason: 'engine-unavailable', message: 'the transport host refused the batch request (' + body.code + '): ' + (message !== '' ? message : body.code) };
      }
      // **A 401 IS THE ENGINE-UNUSABLE CLASS, NOT A REJECTED BATCH (P9).** The transport tier refuses before the dispatcher ever
      // sees the operation list, so nothing about the batch was judged: naming it batch-rejected would send a consumer off to
      // repair a request the engine never read. The engine serves {code:'unauthenticated'} there (guide §1), and the status is
      // the same fact — both are read from the body the engine sent, and neither overrides the host test above.
      if (body.code === 'unauthenticated' || answer.code === 401) {
        return { status: 'refused', reason: 'engine-unavailable', message: 'the engine refused the request at its auth tier (' + body.code + '): ' + (message !== '' ? message : 'a valid Bearer token is required') };
      }
      return { status: 'refused', reason: 'batch-rejected', engineCode: body.code, message: message };
    }
    var payload = body.payload !== null && typeof body.payload === 'object' && !isList(body.payload) ? body.payload : null;
    var results = payload !== null && isList(payload.results) ? payload.results : null;
    if (results === null) return { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a batch preview (no payload.results)' };
    // **A \`valid:false\` 200 IS NOT A PREVIEW SUCCESS.** The wire pins a preview's \`valid\` at \`true\` and says a preview that
    // WOULD fail answers the FAILURE shape (guide §6), so an explicit \`false\` here is a body that contradicts the contract:
    // reporting it as \`answered\` would hand a caller a result list the engine itself refused to stand behind.
    if (payload.valid === false) return { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a preview body with \`valid:false\`, a shape the wire does not produce (a preview that would fail answers the failure body instead)' };
    if (isCommit) {
      // **THE COMMIT'S SUCCESS BODY IS THE WIRE'S RECEIPT** (\`encode_batch_commit\`, batch.rs:608-629): \`{results, commitTokens,
      // cursor}\` — and a preview never carries the last two. A body without them is not a commit, and reporting it as one would
      // hand the corpus an empty receipt to write onto the bundle. \`valid\` is NOT forwarded (the status carries validity).
      var tokens = isList(payload.commitTokens) ? payload.commitTokens : null;
      var cursor = typeof payload.cursor === 'string' ? payload.cursor : null;
      if (tokens === null || cursor === null) {
        return { status: 'refused', reason: 'engine-unavailable', message: 'the engine answered a body that is not a batch COMMIT: a commit carries {results, commitTokens, cursor}, and this body carries no receipt (a preview is {valid, results} and is not one)' };
      }
      return { status: 'answered', dryRun: false, results: results, commitTokens: tokens, cursor: cursor };
    }
    // \`dryRun: true\` IS THE ANSWER'S OWN MARKER: a preview's result rows are byte-identical to a committed run's (the wire's
    // preview-equality rule), so without it neither an agent nor the commit path can tell a WOULD-BE id from a durable one by
    // shape alone. \`valid\`/cursor/token members are still absent (P12): the status carries validity.
    return { status: 'answered', dryRun: true, results: results };
  }
  // **THE COMMIT'S OP PROJECTION (\`SPEC-batched-commit\` §13).** ONE op per corpus document the commit wrote, in the ask's
  // order: \`updateDocument\` at the engine id the \`commitIntent\` recorded, with the base revision the intent was made with and
  // the graph this module projects from the record the corpus SENT (never from the mirror's copy — the corpus's text travels
  // with the ask, so a mirror that has not yet seen the commit's own delta cannot project a stale document). The base is never
  // invented: a document the bases do not cover is refused by name (\`value-invalid\`), because a commit that guessed a base
  // would write over whatever the engine held.
  function gnosisCommitOperations(documents, engineBases) {
    var bases = engineBases !== null && typeof engineBases === 'object' && !isList(engineBases) ? engineBases : {};
    var operations = [];
    for (var i = 0; i < documents.length; i++) {
      var doc = documents[i];
      if (doc === null || typeof doc !== 'object' || isList(doc) || typeof doc.id !== 'string' || doc.id === '') {
        return { refusal: { status: 'refused', reason: 'value-invalid', message: 'a batch commit names its documents as corpus records with a string \`id\` (the corpus\\'s own projection of what it wrote)' } };
      }
      var held = Object.prototype.hasOwnProperty.call(bases, doc.id) ? bases[doc.id] : null;
      var engineId = held !== null && typeof held === 'object' && typeof held.documentId === 'string' ? held.documentId : '';
      if (engineId === '') {
        return { refusal: { status: 'refused', reason: 'value-invalid', documentId: doc.id, message: 'the commit named no engine base for \`' + doc.id + '\`: a batch commit never invents a base revision (the prepare phase owns the coordinates, and the intent owns the bases)' } };
      }
      // **A BASE REVISION THAT IS NOT A FINITE NUMBER IS REFUSED, NEVER DEFAULTED** (adversarial pass): the guide's own
      // \`base_revision\` is an integer, and a silent \`0\` is an invented base — the one thing this projection promises never to do.
      if (held === null || typeof held.revision !== 'number' || !isFinite(held.revision)) {
        return { refusal: { status: 'refused', reason: 'value-invalid', documentId: doc.id, message: 'the engine base for \`' + doc.id + '\` carries no finite revision, and a batch commit refuses to invent one' } };
      }
      var base = held.revision;
      var plan = gnosisGraph(doc, engineId);
      operations.push({
        method: 'updateDocument',
        args: {
          caller: 'astrographer',
          documentId: engineId,
          body: { base_revision: base, graph: gnosisWireGraph(plan), title: doc.title, tags: isList(doc.tags) ? doc.tags : [] },
        },
      });
    }
    return { operations: operations };
  }
  async function gnosisBatchCommit(args) {
    var asked = args !== null && typeof args === 'object' && !isList(args) ? args : {};
    var documents = isList(asked.documents) ? asked.documents : [];
    // AN EMPTY COMMIT ASKS THE ENGINE NOTHING (guide §9's "nothing was asked is not a successful write"): the corpus refuses an
    // empty write set long before this, and a bus message that names no document is answered rather than forwarded.
    if (documents.length === 0) {
      return { status: 'refused', reason: 'value-invalid', message: 'a batch commit names the documents it commits (\`documents\`): an empty list is not a write, and the engine answers it \`{results:[]}\` with nothing done' };
    }
    var projected = gnosisCommitOperations(documents, asked.engineBases);
    if (projected.refusal) return projected.refusal;
    var wikiId = typeof asked.wikiId === 'string' && asked.wikiId !== '' ? asked.wikiId : gnosisMirror.wiki;
    var prepared = gnosisBatchPreflight(projected.operations, false, wikiId, null, true);
    if (prepared.refusal) return prepared.refusal;
    var answer = null;
    try {
      answer = await ctx.service('gnosis').request({ method: 'POST', path: BATCH_PATH, body: prepared.body });
    } catch (error) {
      return { status: 'refused', reason: 'engine-unavailable', message: String(error) };
    }
    return gnosisBatchAnswer(answer, true);
  }
  async function gnosisBatchPreview(args) {
    var asked = args !== null && typeof args === 'object' && !isList(args) ? args : {};
    // THE ARGUMENT IS THE WIRE'S WORD (§8, last rows): \`operations\`. \`ops\` is the CORPUS's own spelling (its \`edit_batch\`, the
    // \`rag.batch\` alias), one letter away from this leaf, so a caller coming from there is answered HERE with the name it
    // should have used instead of a round trip that blames the engine for a shape it never saw.
    if (asked.operations === undefined && asked.ops !== undefined) {
      return { status: 'refused', reason: 'value-invalid', message: 'this tool takes \`operations\` (the wire\\'s word for the batch\\'s {method, args} list), not \`ops\` — \`ops\` is the corpus edit_batch argument and the two leaves are different tools' };
    }
    var wikiId = typeof asked.wikiId === 'string' && asked.wikiId !== '' ? asked.wikiId : gnosisMirror.wiki;
    // **THE POLICY IS READ ONLY WHEN THE BATCH CARRIES AN APPROVAL** (\`SPEC-batched-commit\` §10.1): a preview of documents and
    // facts asks the shell nothing, so the ordinary path keeps its request count. A \`dryRun:false\` ask is refused by the
    // preflight before any ask could matter, and the read is skipped for it so P11's zero-requests claim covers the bus too.
    var approval = null;
    if (isList(asked.operations) && asked.dryRun !== false) {
      for (var a = 0; a < asked.operations.length; a++) {
        var heldOp = asked.operations[a];
        if (heldOp === null || typeof heldOp !== 'object' || isList(heldOp) || heldOp.method !== APPROVE_FACT) continue;
        var read = await approvalPolicy();
        approval = read.ok === true ? approvalDecision(read.policy) : { reason: 'policy-unavailable' };
        break;
      }
    }
    var prepared = gnosisBatchPreflight(asked.operations, asked.dryRun, wikiId, approval);
    if (prepared.refusal) return prepared.refusal;
    var answer = null;
    try {
      answer = await ctx.service('gnosis').request({ method: 'POST', path: BATCH_PATH, body: prepared.body });
    } catch (error) {
      return { status: 'refused', reason: 'engine-unavailable', message: String(error) };
    }
    var mapped = gnosisBatchAnswer(answer);
    // THE DECISION RIDES A GRANTED ANSWER: a caller can tell a preview that carried an approval from one that did not, and the
    // authority it names is the cap the op was recorded under (never the caller's, never the policy's).
    if (approval !== null && approval !== undefined && approval.granted === true && mapped && mapped.status === 'answered') {
      mapped.approval = { decision: 'granted', authority: approval.authority, ceiling: approval.ceiling };
    }
    return mapped;
  }
  ctx.tool('gnosis_batch_preview', async function (args) {
    return gnosisBatchPreview(args);
  });
  ctx.tool('gnosis_status', async function () {
    return { status: 'answered', engine: await gnosisRefresh() };
  });
  ctx.tool('gnosis_query', async function (args) {
    var query = args && typeof args.query === 'string' ? args.query : '';
    var topK = args && typeof args.topK === 'number' ? args.topK : 5;
    var options = gnosisQueryOptions(args);
    var envelope = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: Object.assign({ query: query, topK: topK }, options) });
    try { await gnosisSyncCorpus(); } catch (error) { /* the request below reports the outcome */ }
    var answer = await ctx.service('gnosis').request({ method: 'POST', path: '/rag/query', body: envelope });
    var engine = null;
    if (answer && answer.status === 'answered') {
      try { engine = JSON.parse(answer.body); } catch (error) { engine = null; }
    }
    var refusal = answer && answer.status !== 'answered' ? answer.reason : null;
    var engineError = engine === null ? null : gnosisEngineError(engine);
    queryMade({
      query: query,
      mode: options.mode !== undefined ? options.mode : (engine === null ? 'flat' : gnosisModeOf(engine.payload && engine.payload.trace)),
      filters: options.filters !== undefined ? options.filters : null,
      resultCount: engine === null || engineError !== null ? 0 : (Array.isArray(engine.payload && engine.payload.results) ? engine.payload.results.length : 0),
      outcome: engine === null ? 'refused' : (engineError !== null ? 'engine-error' : 'answered'),
    });
    try { ctx.events.emit('gnosis-result', { query: query, code: answer ? answer.code : 0, body: engine, refusal: engine === null ? (refusal || 'gnosis-malformed') : null }, { quiet: true }); } catch (error) { /* best effort */ }
    if (engine === null) return { status: 'refused', reason: refusal || 'gnosis-malformed' };
    if (engineError !== null) {
      return { status: 'refused', reason: engineError.code, message: engineError.message, mode: options.mode !== undefined ? options.mode : 'flat', engine: engine };
    }
    var normalised = gnosisAnswer(engine, answer.code);
    if (options.expand !== undefined) normalised.expand = options.expand;
    if (options.filters !== undefined) normalised.filters = options.filters;
    if (options.maxHops !== undefined) normalised.maxHops = options.maxHops;
    return normalised;
  });
  ctx.log(MODULE, 'gnosis main: twenty-three engine tools (fifteen query/CRUD + the two graph reads + the three fact reads/writes + the two fact lifecycle writes + the batch preview), the corpus mirror fed by module:astrographer-corpus.corpus-changed, the payload a CHUNK GRAPH (one Content per live chunk, tombstones as value:"" citation targets, one DocHead/DocEnd, Links skipped when unresolved), the corpus chunk-impact request answered from /wikis/:id/edges AND the two engine-filtered fact reads (chunk-impact-reply: one hop, + facts <=60, reason when the engine cannot answer), the batch preview answered from POST /batch under dryRun:true (it writes nothing: approveFact is deferred locally, dryRun:false is not-implemented, and the 100-op / 1 MiB caps are measured on the real body), queries reported as query-made (no audit write)');
}`

// ---- the client half: the four panes the module OWNS, repainted from the module's own events ---------------------------
const client = `function (app) {
  var MODULE = 'astrographer-gnosis';
  var engineQuery = '';
  var engineStatusText = 'engine: asking…';
  // The CRUD panes' model: the engine's documents, its wikis, and the row each pane has selected.
  var engineDocs = [];
  var engineWikis = [];
  var engineDocsError = '';
  var engineWikisError = '';
  var selectedDocId = '';
  var selectedWikiId = '';
  var engineDocTitle = '';
  var engineWikiName = '';

  // THE PANE FORESTS ARE CONTRIBUTED AT THE MODULE'S OWN EVALUATION (the static composition path), then PAINTED into the
  // bodies the host composed for them. A body's list container is the render space this module owns: 'mount' resolves it
  // through the pane body the host composed for THIS module, so a foreign space answers a refusal VALUE and the pane keeps
  // the last paint.
  var paneContributions = ${JSON.stringify([queryPane, statusPane, documentsPane, wikisPane])};
  for (var paneIndex = 0; paneIndex < paneContributions.length; paneIndex++) {
    var halves = paneContributions[paneIndex];
    for (var half = 0; half < halves.length; half++) app.graph(halves[half]);
  }
  function renderForest(listId, forest) {
    try { return app.render.mount(listId, forest); } catch (error) { return { status: 'contained' }; }
  }
  function textNode(id, content, classes, style) {
    var css = { id: id, classes: classes };
    if (style) css.style = style;
    return { type: 'div', css: css, props: { id: id }, content: content };
  }

  // EVERY PAINT IS A PIPELINE MOUNT UNDER THE PANE'S OWN LIST (no authored slot), and every read is this module's OWN async
  // tool through 'app.call' (the own-module route; a request this module did not declare answers a named refusal).
  function paintQuery() {
    if (engineStatusText === '') return;
    return renderForest('gnosis-engine-query-list', [
      textNode('gnosis-engine-query-status', engineStatusText, ['hint'], { marginTop: '0.4rem', whiteSpace: 'pre-wrap' }),
    ]);
  }
  function paintStatus() {
    return renderForest('gnosis-engine-status-list', [
      textNode('gnosis-engine-status-line', engineStatusText, ['hint'], { whiteSpace: 'pre-wrap' }),
    ]);
  }
  function paintDocuments() {
    var rows = [];
    for (var i = 0; i < engineDocs.length && i < 50; i++) {
      var doc = engineDocs[i] || {};
      var id = String(doc.id || '');
      rows.push({
        type: 'div',
        css: { id: 'gnosis-engine-doc-slot-' + i, classes: ['astro-row', id === selectedDocId ? 'is-current' : ''] },
        props: { id: 'gnosis-engine-doc-slot-' + i, 'data-gnosis-doc': id },
        content: String(doc.title || id) + ' · ' + String(doc.state || '') + ' · r' + String(doc.revision == null ? 0 : doc.revision),
        handlers: [{ name: 'gnosis-engine-doc-row', event: 'click' }],
      });
    }
    if (rows.length === 0) rows.push(textNode('gnosis-engine-doc-empty', engineDocsError === '' ? 'no documents' : engineDocsError, ['hint']));
    return renderForest('gnosis-engine-documents-list', rows);
  }
  function paintWikis() {
    var rows = [];
    for (var i = 0; i < engineWikis.length && i < 50; i++) {
      var wiki = engineWikis[i] || {};
      var id = String(wiki.id || '');
      rows.push({
        type: 'div',
        css: { id: 'gnosis-engine-wiki-slot-' + i, classes: ['astro-row', id === selectedWikiId ? 'is-current' : ''] },
        props: { id: 'gnosis-engine-wiki-slot-' + i, 'data-gnosis-wiki': id },
        content: String(wiki.name || id),
        handlers: [{ name: 'gnosis-engine-wiki-row', event: 'click' }],
      });
    }
    if (rows.length === 0) rows.push(textNode('gnosis-engine-wiki-empty', engineWikisError === '' ? 'no wikis' : engineWikisError, ['hint']));
    return renderForest('gnosis-engine-wikis-list', rows);
  }
  function paintAll() {
    paintQuery();
    paintStatus();
    paintDocuments();
    paintWikis();
  }

  /// The engine's answer, as the pane says it: a refusal by name, an engine error by code, an answer by its rows.
  function engineTextOf(value) {
    if (!value) return 'engine: no answer';
    if (value.status === 'refused') return 'refused: ' + String(value.reason || 'unknown');
    var engine = value.engine;
    if (engine === undefined || engine === null) return 'engine: no answer';
    var payload = engine.payload;
    if (payload && payload.code) return 'engine: ' + String(payload.code) + ' — ' + String(payload.message || '');
    if (payload && Array.isArray(payload.results)) {
      var lines = [String(payload.results.length) + ' result(s) for "' + String(engineQuery) + '"'];
      for (var r = 0; r < payload.results.length && r < 5; r++) {
        var row = payload.results[r] || {};
        lines.push('· ' + String(row.title || row.document_id || row.node_id || 'untitled'));
      }
      return lines.join(String.fromCharCode(10));
    }
    return 'engine: ' + String(engine.state || 'Unreachable') + (engine.reason ? ' (' + String(engine.reason) + ')' : '') + (engine.subsystems ? ' · vector:' + (engine.subsystems.vector ? 'on' : 'off') + ' · ' + String(engine.durability || '') : '');
  }
  function loadEngineStatus() {
    app.call('gnosis_status', {}).then(function (answer) {
      if (answer && answer.status === 'answered' && answer.value && answer.value.status === 'answered') engineStatusText = engineTextOf({ status: 'answered', engine: answer.value.engine });
      else engineStatusText = 'refused: ' + String((answer && (answer.reason || (answer.value && answer.value.reason))) || 'unavailable');
      paintStatus();
      paintQuery();
    }).catch(function () { engineStatusText = 'refused: unavailable'; paintStatus(); paintQuery(); });
  }
  function loadEngineDocuments() {
    app.call('gnosis_document_list', {}).then(function (answer) {
      var value = answer && answer.value;
      if (answer && answer.status === 'answered' && value && value.status === 'answered') { engineDocs = value.value.documents || []; engineDocsError = ''; }
      else { engineDocs = []; engineDocsError = 'unavailable'; }
      paintDocuments();
    }).catch(function () { engineDocs = []; engineDocsError = 'unavailable'; paintDocuments(); });
  }
  function loadEngineWikis() {
    app.call('gnosis_wiki_list', {}).then(function (answer) {
      var value = answer && answer.value;
      if (answer && answer.status === 'answered' && value && value.status === 'answered') { engineWikis = value.value.wikis || []; engineWikisError = ''; }
      else { engineWikis = []; engineWikisError = 'unavailable'; }
      paintWikis();
    }).catch(function () { engineWikis = []; engineWikisError = 'unavailable'; paintWikis(); });
  }

  // TARGETED PAINT: the module's OWN events are the receivers (D-461). The main half emits them quiet, so the host asks for
  // no pane re-emission — this half authors the next forest itself, in ITS OWN four panes, and nowhere else. An agent's tool
  // call therefore repaints a pane with no action dispatched, which is the whole reason the events exist.
  app.events.on('module:astrographer-gnosis.gnosis-status', function (event) {
    var report = event && event.data ? event.data.report : null;
    if (report) { engineStatusText = engineTextOf({ status: 'answered', engine: report }); paintQuery(); paintStatus(); }
  });
  app.events.on('module:astrographer-gnosis.gnosis-result', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    engineStatusText = data.refusal ? 'refused: ' + String(data.refusal) : engineTextOf({ status: 'answered', engine: data.body });
    paintQuery();
  });
  // An agent's CRUD call asks the panes to re-read (the tools emit a quiet gnosis-changed event).
  app.events.on('module:astrographer-gnosis.gnosis-changed', function () { loadEngineDocuments(); loadEngineWikis(); loadEngineStatus(); });

  // ---- THE GRAPH VIEW'S CLUSTER REQUEST: the bus REQUEST/REPLY pair (U6c's shape) ---------------------------------
  // THE VIEW CANNOT ASK THIS MODULE'S TOOLS ('ctx.call' never leaves the caller's module, 'call-foreign') and
  // 'gnosis-changed' carries ONE CRUD '{op,value}', never the LIST — so the graph view ASKS on the bus and THIS half answers
  // FROM ITS OWN TOOLS (the same own-module 'app.call' door the four panes use). The answer is a CLUSTER: one node per WIKI
  // ('kind:'wiki''), one per DOCUMENT ('kind:'document''), and one 'contains' edge from the wiki to each document.
  //
  // **THE CUT IS STATED, NOT SILENT**: the answer is capped (60 wikis / 120 documents) and 'truncated:true' names it — and
  // the engine's own 'total' is a second, free signal (the document list is ONE page of 50, so 'total > rows' means the
  // engine holds more than this answer carries). **THE UNAVAILABLE ARM IS HONEST**: no answer at all would leave the view
  // waiting for its timeout, so an engine this module cannot read answers '{nodes:[], edges:[], reason:'engine-unavailable'}'
  // — an empty cluster WITH a reason.
  var CLUSTER_REQUEST = 'module:provident-graph-view.cluster-request';
  var CLUSTER_REPLY = 'module:astrographer-gnosis.cluster-reply';
  var CLUSTER_MAX_WIKIS = 60;
  var CLUSTER_MAX_DOCS = 120;
  function answeredValueOf(answer) {
    if (!answer || answer.status !== 'answered') return null;
    var value = answer.value;
    if (!value || value.status !== 'answered') return null;
    return value.value === undefined ? null : value.value;
  }
  function replyCluster(requestId, cluster, reason, truncated) {
    var payload = { requestId: requestId, cluster: cluster };
    if (typeof reason === 'string' && reason !== '') payload.reason = reason;
    if (truncated === true) payload.truncated = true;
    try { app.events.emit(CLUSTER_REPLY, payload, { quiet: true }); } catch (error) {
      // A reply that cannot be emitted is a request the view times out on — contained here so one bad turn cannot take the
      // panes down with it.
      app.log(MODULE, 'cluster-reply emit threw: ' + String(error));
    }
  }
  function answerClusterRequest(requestId) {
    Promise.resolve(app.call('gnosis_wiki_list', {})).then(function (wikiAnswer) {
      var wikiValue = answeredValueOf(wikiAnswer);
      var wikiRows = wikiValue && Array.isArray(wikiValue.wikis) ? wikiValue.wikis : null;
      if (wikiRows === null) {
        replyCluster(requestId, { nodes: [], edges: [] }, 'engine-unavailable', false);
        return null;
      }
      // THE HOME WIKI is the one this module mirrors the corpus into ('astrographer'); the edge's SOURCE must be a wiki the
      // answer actually sends, so the document list is asked for THAT wiki by id (a cold mirror answers 'wiki-unknown' for
      // an implicit wiki, which is why the id is named here).
      var home = null;
      for (var w = 0; w < wikiRows.length; w++) {
        var wiki = wikiRows[w];
        if (!wiki || typeof wiki.id !== 'string' || wiki.id === '') continue;
        if (home === null || (typeof wiki.name === 'string' && wiki.name === 'astrographer')) home = wiki;
      }
      var asked = home === null ? Promise.resolve(null) : Promise.resolve(app.call('gnosis_document_list', { wikiId: home.id }));
      return asked.then(function (docAnswer) {
        var docValue = answeredValueOf(docAnswer);
        var documents = docValue && Array.isArray(docValue.documents) ? docValue.documents : [];
        var total = docValue && typeof docValue.total === 'number' ? docValue.total : documents.length;
        var nodes = [];
        var edges = [];
        var wikisSent = 0;
        var docsSent = 0;
        var truncated = documents.length < total;
        var i;
        for (i = 0; i < wikiRows.length; i++) {
          var row = wikiRows[i];
          if (!row || typeof row.id !== 'string' || row.id === '') continue;
          if (wikisSent >= CLUSTER_MAX_WIKIS) { truncated = true; continue; }
          wikisSent = wikisSent + 1;
          nodes.push({ id: row.id, label: typeof row.name === 'string' && row.name !== '' ? row.name : row.id, kind: 'wiki' });
        }
        for (i = 0; i < documents.length; i++) {
          var doc = documents[i];
          if (!doc || typeof doc.id !== 'string' || doc.id === '') continue;
          if (docsSent >= CLUSTER_MAX_DOCS) { truncated = true; continue; }
          docsSent = docsSent + 1;
          nodes.push({ id: doc.id, label: typeof doc.title === 'string' && doc.title !== '' ? doc.title : doc.id, kind: 'document' });
          if (home !== null) edges.push({ source: home.id, target: doc.id, label: 'contains' });
        }
        // THE DOCUMENTS' OWN REFUSAL IS NAMED (an engine that answers wikis but not documents is not an answer about the
        // documents): the wiki nodes still stand, and the reason says what could not be read.
        replyCluster(requestId, { nodes: nodes, edges: edges }, docValue === null ? 'engine-unavailable' : '', truncated);
        return null;
      });
    }).catch(function (error) {
      app.log(MODULE, 'cluster-request threw: ' + String(error));
      replyCluster(requestId, { nodes: [], edges: [] }, 'engine-unavailable', false);
    });
  }
  // THE SUBSCRIPTION NAMES THE VIEW'S OWN EVENT (D-375: a listener may name ANY module event; the EMITTER is namespaced,
  // which is why the reply is this module's to emit and the request is the view's to emit).
  app.events.on(CLUSTER_REQUEST, function (event) {
    var data = event && event.data ? event.data : {};
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    if (data.cluster !== undefined && data.cluster !== 'gnosis') return;
    answerClusterRequest(requestId);
  });

  // THE PREFIXED ACTIONS: action names are GLOBAL in the renderer's name table, so every one of this module's carries its
  // own prefix — a bare 'gnosis-query-submit' would be the app's, and a collision resolves silently.
  app.action('gnosis-engine-query-edit', function (ctx, value) {
    void ctx;
    engineQuery = value == null ? '' : String(value);
    engineStatusText = 'query: ' + engineQuery;
    paintQuery();
    return { status: 'typed' };
  });
  app.action('gnosis-engine-query-submit', function (ctx) {
    void ctx;
    if (engineQuery === '') {
      engineStatusText = 'engine: type a query first';
      paintQuery();
      return { status: 'empty' };
    }
    engineStatusText = 'engine: querying…';
    paintQuery();
    app.call('gnosis_query', { query: engineQuery, topK: 5, requester: 'ui' }).then(function (answer) {
      if (answer && answer.status === 'answered' && answer.value) {
        engineStatusText = engineTextOf(answer.value);
        paintQuery();
      }
    }).catch(function () { /* the gnosis-result event carries the outcome */ });
    return { status: 'querying' };
  });
  app.action('gnosis-engine-status-refresh', function () { loadEngineStatus(); return { status: 'refreshing' }; });
  app.action('gnosis-engine-documents-refresh', function () { loadEngineDocuments(); return { status: 'refreshing' }; });
  app.action('gnosis-engine-wikis-refresh', function () { loadEngineWikis(); return { status: 'refreshing' }; });
  app.action('gnosis-engine-doc-title-edit', function (ctx, value) { void ctx; engineDocTitle = value == null ? '' : String(value); return { status: 'typed' }; });
  app.action('gnosis-engine-wiki-name-edit', function (ctx, value) { void ctx; engineWikiName = value == null ? '' : String(value); return { status: 'typed' }; });
  app.action('gnosis-engine-doc-create', function () {
    if (String(engineDocTitle).trim() === '') { engineStatusText = 'document: type a title first'; paintStatus(); return { status: 'empty' }; }
    app.call('gnosis_document_create', { title: String(engineDocTitle).trim() }).then(function () { loadEngineDocuments(); });
    return { status: 'creating' };
  });
  app.action('gnosis-engine-doc-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    var held = props['data-gnosis-doc'];
    if (typeof held === 'string' && held !== '') { selectedDocId = held; paintDocuments(); }
    return { status: 'selected', documentId: selectedDocId };
  });
  function docAct(tool, label) {
    if (selectedDocId === '') { engineStatusText = label + ': select a document first'; paintStatus(); return { status: 'empty' }; }
    var held = selectedDocId;
    app.call(tool, { documentId: held }).then(function () { loadEngineDocuments(); loadEngineStatus(); });
    return { status: label };
  }
  app.action('gnosis-engine-doc-publish', function () { return docAct('gnosis_document_publish', 'publishing'); });
  app.action('gnosis-engine-doc-unpublish', function () { return docAct('gnosis_document_unpublish', 'unpublishing'); });
  app.action('gnosis-engine-doc-archive', function () { return docAct('gnosis_document_archive', 'archiving'); });
  app.action('gnosis-engine-doc-delete', function () { return docAct('gnosis_document_delete', 'deleting'); });
  app.action('gnosis-engine-wiki-create', function () {
    if (String(engineWikiName).trim() === '') { engineStatusText = 'wiki: type a name first'; paintStatus(); return { status: 'empty' }; }
    app.call('gnosis_wiki_create', { name: String(engineWikiName).trim() }).then(function () { loadEngineWikis(); });
    return { status: 'creating' };
  });
  app.action('gnosis-engine-wiki-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    var held = props['data-gnosis-wiki'];
    if (typeof held === 'string' && held !== '') { selectedWikiId = held; paintWikis(); }
    return { status: 'selected', wikiId: selectedWikiId };
  });

  // THE BOOT PAINT: the seed the panes start from, THEN EACH PANE'S OWN READ (the U6b module-owned fix: 'paintAll()' alone
  // leaves the documents and wikis panes saying "no documents"/"no wikis" until an action runs, because neither list has a
  // registration-time read of its own — the two 'refresh' controls were the workaround U6a's rows drove. The reads are
  // 'ctx.call's on this module's own tools (declared in 'requests'), the same door the actions use, so a boot paints what an
  // operator would see after pressing Refresh).
  paintAll();
  loadEngineDocuments();
  loadEngineWikis();
  app.log(MODULE, 'gnosis client: four owned panes, repainted from module:astrographer-gnosis.{gnosis-status,gnosis-result,gnosis-changed}');
}`

const manifest: AppModuleManifest = {
  name: 'astrographer-gnosis',
  version: '2.2.0',
  // 2.1.0 — the ENGINE COMMIT ARM (`2026-12-20`, `SPEC-batched-commit` §10.3's second leg, §13 AS BUILT). It adds NO tool, NO
  // leaf, NO pane, NO `requests` entry and NO service declaration: the commit path is a BUS door (`kind:'batch-commit'` on the
  // pair the chunk/prepare asks already ride), because the act it performs belongs to a bundle the CORPUS owns — the corpus
  // arrives with a durable `commitIntent`, its own leg already landed, and an answer it must be able to record. This half owns
  // the wire: ONE `POST /batch` with the SAME wrapper as the preview and `dryRun:false`, one `updateDocument` per document the
  // ask names, at the engine id and BASE REVISION the ask's `engineBases` carry (a base is never invented). The mapping is the
  // wire's own: success `{results, commitTokens, cursor}` (a receipt a preview never carries), an op-level failure
  // `{failedOp, failedItem?, error, applied}`, `applied:true` → `batch-partial` (the graph landed; never retried), the
  // request-level bare bodies through the same three-shape discriminator as the preview, and a 401 as `engine-unavailable`. A
  // lost answer is `batch-commit-timeout` — its OWN word — and the rule it names is `rederive`, never `retry`, because a retried
  // `createDocument` mints a second document silently. `gnosis_batch_preview` is UNCHANGED (the commit never travels through
  // the MCP tool); `dryRun:false` still refuses `not-implemented` THERE.
  // 1.8.0 — `batch-preview-1` (`2026-12-20`, `SPEC-batched-commit` §6/§8): the engine's `POST /batch` under `dryRun:true`.
  // ONE tool (`gnosis_batch_preview` → `rag.gnosis_batch_preview`), 22 → 23 tools and 41 → 42 leaves. It writes nothing, so
  // no pane, no `requests` entry, no event and no service declaration changes. The body is the wire's
  // (`{schemaVersion, idFormat, payload:{operations, atomic:true, dryRun:true}}`, **no `payload.method`**), the `dryRun` stamp
  // is the module's own (an omitted argument still serializes `true`, because the wire's default is the opposite), `approveFact`
  // is refused in the LOCAL ops table (`approval-deferred` — §4.4 is undecided), `dryRun:false` is `not-implemented`, the 100-op
  // and 1 MiB caps ride the existing `cascade-too-large` family (`boundKind` beside the numeric `bound`), and a refusal is
  // `batch-rejected` ONLY when the BODY is the engine's own `{code,message}` — the host's `bridge_*` bodies are
  // `engine-unavailable`, decided by the body before the status.
  // 1.7.0 — ER2 (`2026-12-17`): ER-02 landed on the engine's `origin/main` (`ed6362b`, PR #11) and the two lifecycle paths are
  // consumed — `gnosis_fact_update` (`POST /graph/facts/:fact_key/update`, `updateFact`) and `gnosis_fact_delete`
  // (`POST /graph/facts/:fact_key/delete`, `deleteFact`, whose `delete_fact` row grew the closed `kind` set **20 → 21**), and
  // `gnosis_fact_create` now FORWARDS the settable HOME node (`nodeId`, ER-02's W1: it must resolve inside `documentId`). All
  // three answer `commitToken` (the row's decimal cursor, the update/delete precondition). No pane, no `requests` entry and no
  // new event: the corpus's cache-drop rides the existing quiet `gnosis-changed` with two more ops.
  // 1.6.0 — E1b (`2026-12-17`): the corpus's `chunk-impact-reply` is EXTENDED with `facts:[{factKey, documentId, nodeId,
  // value?, citations, updatedAt, home, citesChunk}]` (≤60), derived from TWO engine-filtered fact reads — the citation leg
  // (`citedDocumentId` + `citedNodeId`) and the home leg (`documentId`) — and the reply's `watermark` becomes the composite
  // `e<edge>:facts-<commit>`, so a FACT CREATE moves it and the corpus's cache MISSES. No tool, pane, event or `requests`
  // change: the same ONE request, a wider answer.
  capabilities: {
    // **THE DECLARATIVE CEILING (`SPEC-batched-commit` §10.1 (1), `2026-12-20`)**: the approval SURFACE is this module's
    // batch tool (`gnosis_batch_preview` — the only leaf whose operation list can carry `approveFact`), and it is gated
    // `user|admin` in the MANIFEST. This is the static floor: the host refuses to admit the tool to a session whose roles do
    // not pass, and the module re-checks the same floor at the op (a record can narrow it, never widen it). The auth block
    // is deliberately ONE gate and nothing else — no default, no roles, no providers, so no other surface moves.
    auth: {
      gates: { tools: { gnosis_batch_preview: ['user', 'admin'] } },
    },
    // THE FOUR ENGINE PANES, UNDER THE MODULE'S OWN IDS (D-47: a same-id declaration is resolved by census order and the
    // later declarer would hold four DEAD handles). The visible cost of the strangler is exactly these four beside the app's
    // four until U6 deletes the app.
    panes: [
      { paneId: paneNodeId('gnosis-engine-query'), zone: 'right', head: paneHeadId('gnosis-engine-query'), body: paneBodyId('gnosis-engine-query') },
      { paneId: paneNodeId('gnosis-engine-status'), zone: 'right', head: paneHeadId('gnosis-engine-status'), body: paneBodyId('gnosis-engine-status') },
      { paneId: paneNodeId('gnosis-engine-documents'), zone: 'right', head: paneHeadId('gnosis-engine-documents'), body: paneBodyId('gnosis-engine-documents') },
      { paneId: paneNodeId('gnosis-engine-wikis'), zone: 'right', head: paneHeadId('gnosis-engine-wikis'), body: paneBodyId('gnosis-engine-wikis') },
    ],
    // THE TWENTY-THREE ENGINE TOOLS, under the ids the app also answers ('declaration-duplicate' is a log line, D-44; the
    // handlers, the MCP names and the public leaves are per-module, so nothing is shadowed). C2-lite adds the two READ-ONLY
    // graph reads (`gnosis_nodes`/`gnosis_edges`, `SPEC-impact-cascade` §2) so a chunked sync can be verified by reading back
    // what it wrote; **E1a adds the two READ-ONLY fact reads** (`gnosis_fact_list`/`gnosis_fact_get`) over ER-01's served fact
    // surface (`GET /wikis/:id/facts` + `/facts/:fact_key`); **E1c adds the ONE fact create** (`gnosis_fact_create` →
    // `POST /graph/facts`, ER-01W W1, with ER-02's settable home node); **ER2 adds the two lifecycle writes**
    // (`gnosis_fact_update`/`gnosis_fact_delete` → ER-02's `POST /graph/facts/:fact_key/{update,delete}`), which are what a
    // cascade can ACT on — a re-point repairs a stale citation and a retire frees the document a fact homes in; and
    // **`batch-preview-1` adds the ONE preview** (`gnosis_batch_preview` → `POST /batch` under `dryRun:true`,
    // `SPEC-batched-commit` §6), which writes nothing and is the mapping probe a correct cascade engine leg needs.
    tools: [
      'gnosis_status', 'gnosis_query', 'gnosis_stream', 'gnosis_sync',
      'gnosis_wiki_list', 'gnosis_wiki_get', 'gnosis_wiki_create',
      'gnosis_document_list', 'gnosis_document_get', 'gnosis_document_create', 'gnosis_document_update',
      'gnosis_document_delete', 'gnosis_document_publish', 'gnosis_document_unpublish', 'gnosis_document_archive',
      'gnosis_nodes', 'gnosis_edges', 'gnosis_fact_list', 'gnosis_fact_get', 'gnosis_fact_create',
      'gnosis_fact_update', 'gnosis_fact_delete', 'gnosis_batch_preview',
    ],
    // THE 'engine_*' LEAVES: a duplicate leaf refuses the WHOLE module ('app-namespace-claimed'), so the agent's own
    // spelling of this surface is 'rag.engine_*'.
    publicTools: [
      { tool: 'gnosis_status', name: 'engine_status' },
      { tool: 'gnosis_query', name: 'engine_query' },
      { tool: 'gnosis_stream', name: 'engine_stream' },
      { tool: 'gnosis_sync', name: 'engine_sync' },
      { tool: 'gnosis_wiki_list', name: 'engine_wikis' },
      { tool: 'gnosis_wiki_get', name: 'engine_wiki' },
      { tool: 'gnosis_wiki_create', name: 'engine_wiki_create' },
      { tool: 'gnosis_document_list', name: 'engine_documents' },
      { tool: 'gnosis_document_get', name: 'engine_document' },
      { tool: 'gnosis_document_create', name: 'engine_document_create' },
      { tool: 'gnosis_document_update', name: 'engine_document_update' },
      { tool: 'gnosis_document_delete', name: 'engine_document_delete' },
      { tool: 'gnosis_document_publish', name: 'engine_document_publish' },
      { tool: 'gnosis_document_unpublish', name: 'engine_document_unpublish' },
      { tool: 'gnosis_document_archive', name: 'engine_document_archive' },
      // **THE REFERENCE'S OWN LEAVES** (U6b): the app published every 'gnosis.*' name and the app is DELETED, so each one is
      // re-declared HERE, on the module that ANSWERS its tool — the MCP parity pin (§2b: 'gnosis.query', 'gnosis.status',
      // the wiki/document family) keeps every counterpart. Two names on one tool is a spelling; a duplicate NAME would
      // refuse the whole module, and nothing here collides with the 'engine_*' set or with another module.
      { tool: 'gnosis_wiki_list', name: 'gnosis_wikis' },
      { tool: 'gnosis_wiki_get', name: 'gnosis_wiki' },
      { tool: 'gnosis_wiki_create', name: 'gnosis_wiki_create' },
      { tool: 'gnosis_document_list', name: 'gnosis_documents' },
      { tool: 'gnosis_document_get', name: 'gnosis_document' },
      { tool: 'gnosis_document_create', name: 'gnosis_document_create' },
      { tool: 'gnosis_document_update', name: 'gnosis_document_update' },
      { tool: 'gnosis_document_delete', name: 'gnosis_document_delete' },
      { tool: 'gnosis_document_publish', name: 'gnosis_document_publish' },
      { tool: 'gnosis_document_unpublish', name: 'gnosis_document_unpublish' },
      { tool: 'gnosis_document_archive', name: 'gnosis_document_archive' },
      { tool: 'gnosis_stream', name: 'gnosis_stream' },
      { tool: 'gnosis_status', name: 'gnosis_status' },
      { tool: 'gnosis_wiki_list', name: 'gnosis_wiki_list' },
      { tool: 'gnosis_wiki_get', name: 'gnosis_wiki_get' },
      { tool: 'gnosis_document_list', name: 'gnosis_document_list' },
      { tool: 'gnosis_document_get', name: 'gnosis_document_get' },
      { tool: 'gnosis_query', name: 'gnosis' },
      { tool: 'gnosis_sync', name: 'gnosis_sync' },
      // **C2-lite's TWO GRAPH LEAVES** (`SPEC-impact-cascade` §2): the contract names them `rag.gnosis_nodes` and
      // `rag.gnosis_edges`, the prefix this module's reference-style leaves already use. Neither name is in the reference's
      // 37-tool surface, so no parity counterpart is implied — they are this module's own agent-facing read surface, and no
      // leaf name is claimed twice (`app-namespace-claimed` would refuse the WHOLE module).
      { tool: 'gnosis_nodes', name: 'gnosis_nodes' },
      { tool: 'gnosis_edges', name: 'gnosis_edges' },
      // **E1a's TWO FACT LEAVES**, the same rule: `rag.gnosis_facts` (the paged read) and `rag.gnosis_fact` (one by key),
      // spelled the way this module's own pair reads (`gnosis_documents`/`gnosis_document`, `gnosis_wikis`/`gnosis_wiki`).
      // No name is claimed twice and neither collides with the `engine_*` set.
      { tool: 'gnosis_fact_list', name: 'gnosis_facts' },
      { tool: 'gnosis_fact_get', name: 'gnosis_fact' },
      // **E1c's ONE FACT WRITE LEAF**: `rag.gnosis_fact_create`. **ER2's TWO LIFECYCLE LEAVES** ride beside it now that the
      // engine serves the routes (`ed6362b`): `rag.gnosis_fact_update` (a re-point or a restated value) and
      // `rag.gnosis_fact_delete` (the retire whose `delete_fact` row is the kind set's 21st member). All three names are new
      // and collide with nothing.
      { tool: 'gnosis_fact_create', name: 'gnosis_fact_create' },
      { tool: 'gnosis_fact_update', name: 'gnosis_fact_update' },
      { tool: 'gnosis_fact_delete', name: 'gnosis_fact_delete' },
      // **THE BATCH PREVIEW'S ONE LEAF** (`SPEC-batched-commit` §8, last row): `rag.gnosis_batch_preview`. NOT
      // `rag.batch` — that name is already taken by the corpus's `edit_batch` alias (`astrographer-corpus`, `name:'batch'`),
      // and one public name has one owner. The `gnosis_` prefix is this module's own convention for the tools the app does
      // not answer, and no name is claimed twice.
      { tool: 'gnosis_batch_preview', name: 'gnosis_batch_preview' },
    ],
    // THE CLIENT HALF'S OWN-MODULE CALLS (the four panes). A request this list does not name is 'request-undeclared';
    // 'ctx.call' never leaves a module ('call-foreign'), so this is a declaration of the panes' surface, not a dependency.
    requests: [
      { tool: 'gnosis_status' },
      { tool: 'gnosis_query' },
      { tool: 'gnosis_wiki_list' },
      { tool: 'gnosis_wiki_create' },
      { tool: 'gnosis_document_list' },
      { tool: 'gnosis_document_create' },
      { tool: 'gnosis_document_delete' },
      { tool: 'gnosis_document_publish' },
      { tool: 'gnosis_document_unpublish' },
      { tool: 'gnosis_document_archive' },
    ],
    // **THE ENGINE, DECLARED BY THIS MODULE** (module-scoped: the app and retrieval declare theirs; no shadowing). GET is
    // '/engine/status' + the SSE '/rag/stream'; POST is '/rag/query' + the wiki/document CRUD family.
    // **THE ENGINE'S LIFECYCLE, DECLARED (C, `provident-electron@0.4.0` / FR-25).** The service used to be a RESOLUTION: an
    // endpoint the module called and nothing started, so every consumer hand-ran `scripts/gnosis-bridge.mjs`. The declaration
    // now carries `lifecycle`, and the HOST starts it, gates on its readiness, supervises its restarts and stops it on quit.
    //   · `command` is ABSOLUTE and `~`-rooted (the host expands `~`; the engine build cache is the one outside-the-repo
    //     location `scripts/lib.mjs` documents) — never composed at run time, never run through a shell;
    //   · `args` names the port the endpoint names: **3788 IS FIXED, NOT ALLOCATED**, and the reason is a measured constraint
    //     of this deployment: TWO modules declare `gnosis` (`astrographer-gnosis` here and `astrographer-retrieval`'s fan-out),
    //     and 0.4.0's `port:{from:'allocated'}` is PER MODULE — a host-allocated `${PORT}` here would strand the retrieval
    //     declarer on a dead endpoint and mint a second engine store. `port` is therefore omitted and the engine binds the
    //     declared endpoint's port;
    //   · `cwd` is the closed `userData` token, so the engine's store lands inside the app's own profile;
    //   · `ready` is an HTTP probe on the engine's one UNAUTHENTICATED route (`/engine/status` is exempt from the transport
    //     token, `src/auth.rs`), 15 s bounded: expiry is a named refusal (`service-not-ready`), never a hang;
    //   · **THE CREDENTIAL IS `capture`, AND ON THIS DECLARATION IT IS THE DEPLOYMENT'S MEMBER, NOT THE MANIFEST'S**
    //     (`provident-electron@0.4.2`, FR-27 §1's `capture` member — `D-605`). The engine prints
    //     `gnosis-server: transport token: <hex>` on its framed stdout line BEFORE it binds and requires it on every route but
    //     `/engine/status`; `0.4.0`/`0.4.1` captured that line for REDACTION only, so the host spawned a service it could not
    //     call (D-103) and this deployment shipped the operator's ADAPTER override instead. `0.4.2` reads the same line through
    //     `capture:{from:'stdout', prefix, expect?, header, scheme?, maxChars?}` — a PERMANENT observer armed at every start,
    //     INDEPENDENT of `ready` — and the door sends `header: scheme + ' ' + value` unless an operator `auth` stands (which
    //     still WINS). The value never reaches an event, a `state()`, a `status()` row or a log line, and a request before the
    //     frame arrives is `service-auth-unavailable` rather than an unauthenticated call. So the DIRECT SPAWN below is the
    //     production form (the adapter override is DELETED), and the capture lives in the operator's field-wise override:
    //     `provident-services.json`'s `services['astrographer-gnosis'].gnosis.override.capture` (written by
    //     `scripts/lib.mjs`'s `approveService`, and the approval digest covers it). **WHY NOT HERE — MEASURED:** a capture in
    //     the MANIFEST makes the release refuse EVERY operator redirect of the same service (`capture.mode`, DEFECTS D-116),
    //     and this app's live engine battery depends on that escape (`verify:gnosis` points the same declaration at its own
    //     bridge with `mode:'remote'` so each run gets a fresh engine store). The trade is stated, not hidden: the manifest is
    //     the engine's DECLARATION, the deployment's file is the CREDENTIAL's, and the day the dev bridge retires (the
    //     release's own "consumer adoption" item) the capture moves up here and D-116 goes away;
    //   · `stop:'sigterm'` with the host's 5 s grace and `SIGKILL` after, and a bounded `restart` (two attempts, 500 ms apart).
    // The operator still ENABLES it (`provident-services.json`, `enabled` + the approved effective-config digest): a module
    // install is not consent, and a service nobody enabled does not start (`service-disabled` at every call).
    services: [{
      name: 'gnosis',
      endpoint: 'http://127.0.0.1:3788',
      methods: ['GET', 'POST'],
      lifecycle: {
        command: '~/.cache/gnosis-local/target/debug/gnosis-server',
        args: ['--port', '3788'],
        cwd: 'userData',
        // **THE ENGINE'S EMBEDDING PROVIDER IS THE OPERATOR'S SERVICE, AND THE DECLARATION NAMES IT** (measured while adopting
        // the direct spawn): the engine reads `GNOSIS_SERVER_OLLAMA_URL`/`_MODEL`/`_TIMEOUT_MS` at boot and its own state is
        // the projection of the probe — ABSENT is `Unavailable` (every query refuses `engine_unavailable`, which is what the
        // direct spawn did before this member existed), UNREACHABLE is `Degraded`, REACHABLE is `Ready`; the engine's QUERY
        // route requires READY, so this member is what makes a query answer at all. With a local Ollama serving
        // `embeddinggemma-2:270m` the engine is Ready; without one it says so on `/engine/status` — never silently unusable. The
        // timeout is bounded because the provider probe runs BEFORE the engine prints its transport token (D-43), and the
        // host's readiness gate is 15 s.
        env: {
          GNOSIS_SERVER_OLLAMA_URL: 'http://127.0.0.1:11434',
          GNOSIS_SERVER_OLLAMA_MODEL: 'embeddinggemma-2:270m',
          GNOSIS_SERVER_OLLAMA_TIMEOUT_MS: '5000',
        },
        ready: { probe: 'http', path: '/engine/status', timeoutMs: 15000 },
        stop: 'sigterm',
        restart: { max: 2, backoffMs: 500 },
      },
    }],
  },
  entry,
  client,
}

export default manifest
