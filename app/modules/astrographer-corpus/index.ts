// modules/astrographer-corpus/index.ts — THE CORPUS AUTHORITY (SPEC-modular-split §1, unit U2 of the corrected order
// editors → CORPUS → stage → retrieval → gnosis → shell).
//
// WHAT IT OWNS (the declaration, read from `module.list`):
//   · `storage: [{ name: 'corpus' }]` — the durable corpus blob (the same `<userData>/modules/<module>/corpus/` door the
//     app uses: a module's roots are per-module, so this is the corpus module's OWN durability, not a second writer on the
//     app's);
//   · `addresses: [['astrographer-journal']]` — the main-store journal, with the shape guard installed as a constraint
//     pair whose id is the module's own (`corpus-journal-shape`), because a pair id belongs to the module that created it;
//   · `panes` — the three corpus panes IN THE PANE DECLARATION SENSE: one pane body has exactly ONE owner
//     (`paneBody(module, paneId)`; a foreign author is `render-foreign`), so this module declares ITS OWN pane ids
//     (`pane-corpus-doc-nav` / `pane-corpus-crosslinks` / `pane-corpus-history`) and authors their bodies;
//   · `tools` — the corpus tools, under the SAME tool ids the app answers (a duplicate BARE tool id is a logged
//     `declaration-duplicate`, D-44, and both handlers still answer);
//   · `publicTools` — NEW leaves (`corpus_*`) because one public name has ONE owner: a duplicate leaf refuses the WHOLE
//     module (`app-namespace-claimed`), so the app's `rag.*` leaves stay exactly as they are;
//   · `dialogues` — the three pickers those tools open; and the `menu-file` item via `requires: menus` (the guide's own
//     rule: a menu contribution needs the dependency edge and names the contributing module's OWN tool).
//   · `requests: [{ tool: 'rag_toc' }]` is deliberately ABSENT: the halves never call across a module boundary. The two
//     halves of THIS module talk on the module bus (`corpus-changed`, emitted by the main half and subscribed by its own
//     client half — D-375/D-377) because that is the only cross-half route the framework has (`ctx.call` is own-module).
//
// THE STRANGLER (this unit does NOT swap anything): `astrographer-app` keeps its own corpus, its own tools and its own
// three panes; this module is a SECOND authority with its own storage root, its own journal guard, its own panes and its
// own leaves. Both are loaded, both work, and the app's suites are untouched. U6 deletes the app.
import type { AppModuleManifest } from '../module-types.js'
import { DOCS, FOLDERS, paneBodyId, paneHeadId, paneNodeId } from '../shared/corpus.js'
import { CHUNKS_SOURCE } from '../shared/chunks.js'
import { pane } from '../shared/pane.js'

const DOC_JSON = JSON.stringify(DOCS)
const FOLDER_JSON = JSON.stringify(FOLDERS)

// THE THREE PANES, authored as the content-only shape the foundation composes (the host owns the container, the head row,
// the grip, the collapse control and the resize strip; this module contributes the title and the body): exactly the
// `pane()` helper the app uses, under ids the app does not declare.
const navPane = pane({
  name: 'corpus-doc-nav',
  title: 'Corpus · Documents',
  // THE TREE'S FULL SURFACE (U7b): the shell's retired `doc-nav` pane painted folders, counts, the collapse, the current
  // marker and a Recent section over a MIRROR of this corpus; the owner paints the same rows from ITS OWN model, so the
  // authored body keeps the hint line and the rows are a runtime forest (D-464) under the declared list.
  body: [{ type: 'div', css: { classes: ['hint'] }, content: 'Folders and documents' }],
})
const crossPane = pane({
  name: 'corpus-crosslinks',
  title: 'Corpus · Links',
  body: [],
})
const historyPane = pane({
  name: 'corpus-history',
  title: 'Corpus · History',
  // The authored hint row, then the journal rows painted into `corpus-history-list`. `corpus-history-status` is the
  // first painted row (the shell's retired `history-log`: the open/refresh feedback line).
  body: [{ type: 'div', css: { id: 'corpus-history-title', classes: ['hint'], style: { fontFamily: 'monospace' } }, props: { id: 'corpus-history-title' }, content: 'Activity (this session)' }],
})

// ---- the main half: the corpus, the journal, and the tools that own them ---------------------------------------------
// The corpus model, the journal (with its address and shape guard), the markdown splitter, the graph projection and every
// corpus tool are MOVED here from `astrographer-app` (the bodies are the app's own, unchanged apart from the emit's
// `quiet` option and the module's name), so the two authorities answer identically while the app still stands.
const entry = `function (ctx) {
  var SEED = ${DOC_JSON};
  var byId = {};
  // ==== C1a — THE CHUNK LEDGER AND THE ID AUTHORITY (SPEC-impact-cascade §3, scheme D) ==========================
  // The ONE splitter and the ONE id authority, INLINED here as SOURCE: a module's halves are function strings the host
  // compiles at boot, so an ordinary import cannot reach them. '../shared/chunks.ts' is the single source of truth (read
  // it for the boundary rule, the rename test and why a vanished chunk keeps its entry).
  //
  // WHY THE IDS, AND NOT AN ORDINAL: the engine's update route REPLACES a document's whole node set, so a fact's citation
  // has to survive a body edit by ID. \`<documentId>/c<n>\` is minted ONCE, never renumbered, never reused; the head node
  // stays \`<documentId>\` (four pinned rows depend on it).
  var CHUNKS = (${CHUNKS_SOURCE})();
  var splitChunks = CHUNKS.splitChunks;
  var hashOf = CHUNKS.hashOf;
  var reledger = CHUNKS.reledger;
  // The ledger's own entry shape: \`{chunkId, headingPath, hash, start, end}\`. A VANISHED chunk keeps its row with
  // \`hash:''\` — the only guard against orphaning a citation, because the engine's update path checks none.
  function ledgerCopy(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (row === null || typeof row !== 'object') continue;
      out.push({
        chunkId: String(row.chunkId),
        headingPath: Object.prototype.toString.call(row.headingPath) === '[object Array]' ? row.headingPath.slice() : [],
        hash: typeof row.hash === 'string' ? row.hash : '',
        start: typeof row.start === 'number' ? row.start : -1,
        end: typeof row.end === 'number' ? row.end : -1,
      });
    }
    return out;
  }
  // A ledger is WELL-FORMED only when every id is this document's own \`/c<n>\`, unique, and every path/hash/offset is
  // typed. An import carrying anything else is \`corpus-malformed\` and adopts NOTHING (the standing corpus stands).
  function ledgerValid(documentId, list) {
    if (Object.prototype.toString.call(list) !== '[object Array]') return false;
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (row === null || typeof row !== 'object' || Object.prototype.toString.call(row) === '[object Array]') return false;
      if (typeof row.chunkId !== 'string' || row.chunkId.indexOf(String(documentId) + '/c') !== 0) return false;
      if (!/^[1-9][0-9]*$/.test(row.chunkId.slice(String(documentId).length + 2))) return false;
      if (seen[row.chunkId] === true) return false;
      seen[row.chunkId] = true;
      if (Object.prototype.toString.call(row.headingPath) !== '[object Array]') return false;
      for (var h = 0; h < row.headingPath.length; h++) if (typeof row.headingPath[h] !== 'string') return false;
      if (typeof row.hash !== 'string') return false;
      if (typeof row.start !== 'number' || !isFinite(row.start)) return false;
      if (typeof row.end !== 'number' || !isFinite(row.end)) return false;
    }
    return true;
  }
  // **THE ONE BODY-WRITE HELPER (the risk this unit exists to close: a site that forgets the ledger rotates ids
  // silently)**: every body mutation routes here, so the body and its ledger move together. The PREVIOUS body is read
  // before the write because the ledger carries no text — without it the ≥60 % rename test is impossible.
  function setBody(doc, text) {
    var before = typeof doc.body === 'string' ? doc.body : '';
    var after = typeof text === 'string' ? text : String(text == null ? '' : text);
    var held = reledger(doc.id, after, Object.prototype.toString.call(doc.chunks) === '[object Array]' ? doc.chunks : [], before);
    doc.body = after;
    doc.chunks = held.chunks;
    return held;
  }
  // ADOPTION (the durable read, or an old profile written before this unit): a record WITHOUT a valid ledger mints one
  // from its own body; a valid ledger is kept AS IT STANDS (ids are identity — adoption never renumbers them).
  function hydrate(doc) {
    if (ledgerValid(doc.id, doc.chunks)) { doc.chunks = ledgerCopy(doc.chunks); return doc; }
    doc.chunks = [];
    setBody(doc, typeof doc.body === 'string' ? doc.body : '');
    return doc;
  }
  // The LIVE chunks, in body order. A \`hash:''\` row is a RETAINED citation target, not a node: it has no text to paint.
  function activeChunks(doc) {
    var held = Object.prototype.toString.call(doc.chunks) === '[object Array]' ? doc.chunks : [];
    var out = [];
    for (var i = 0; i < held.length; i++) if (held[i] && typeof held[i].hash === 'string' && held[i].hash !== '') out.push(held[i]);
    return out;
  }
  function chunkText(doc, entry) {
    var body = typeof doc.body === 'string' ? doc.body : '';
    var start = typeof entry.start === 'number' && entry.start >= 0 ? entry.start : 0;
    var end = typeof entry.end === 'number' && entry.end >= entry.start ? entry.end : body.length;
    return body.slice(start, end);
  }
  for (var seedIndex = 0; seedIndex < SEED.length; seedIndex++) {
    var seeded = { id: SEED[seedIndex].id, title: SEED[seedIndex].title, folder: SEED[seedIndex].folder, summary: SEED[seedIndex].summary, body: '', links: SEED[seedIndex].links.slice(), tags: [] };
    setBody(seeded, SEED[seedIndex].body); // the authored seed is ADOPTED, not special: it mints a ledger like any import
    byId[seeded.id] = seeded;
  }
  var store = ctx.storage('corpus');
  // ---- SLICE 0: THE FOUR ATOMICITY FIXES (SPEC-impact-cascade §1.3) --------------------------------------------
  // F2 — ONE revision per committed state change (and per restore) plus an ACTIVATION token, so a durable bundle is
  // never silently trusted across a relaunch. F3 — the readiness gate ('corpus-loading') and the exclusivity gate
  // ('corpus-busy'). F1 — an AWAITED durability receipt. F4 — the corpus write precedes the journal entry.
  var EPOCH = 'ep-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  var revision = 1;
  var corpusState = 'loading';
  var lastWrite = { ok: false, reason: 'no-write-yet', revision: 1, at: 0 };
  var busy = false;
  var writeStartedAt = 0; // when the durable write now in flight began (the busy gate's own receipt)
  var writeBy = ''; // WHICH tool started that write (the gate's receipt names it, so a refusal is attributable)
  var journalQueue = [];
  var pendingDelta = null;
  var pendingLabel = '';
  var IMPACT_CAP = 120;
  var CASCADE_ITEM_CAP = 50;
  // THE EVENT VIEW'S OWN BOUND (C5): the \`cascade\` member's item window is the bundle bound itself (a bundle is refused
  // past CASCADE_ITEM_CAP), so the member is never cut in practice — \`truncated\` exists so that a hand-written or future
  // wider record is REPORTED rather than silently short.
  var CASCADE_VIEW_ITEMS = CASCADE_ITEM_CAP;
  var CASCADE_BYTE_CAP = 65536;
  // THE IN-FLIGHT REGISTRY: which bundle ids THIS activation is mid-commit on. It is not the record's state (that is written
  // once the prepare answered) and it is not durable (it dies with the activation, which is exactly right — a dead activation's
  // in-flight act is named by its \`commitIntent\`, not by this table).
  var commitInFlight = {};
  // **THE ITEM'S OWN WORD FOR "PREPARATION COULD NOT EXPRESS THIS DOCUMENT" (10.3/§8 (d)).** It rides the item's EXISTING
  // \`state\` member (one writer, the same record — never a second record): a bundle-level refusal was option B, and the
  // per-ITEM mark is what makes the refusal enforceable later, by name, from the bundle the operator holds.
  var DEFERRED_STATE = 'deferred';
  // ==== C3 — THE CHUNK BASIS AND ITS REQUEST/REPLY CHANNEL (SPEC-impact-cascade §4) =================================
  // The \`chunks\` basis asks the ENGINE (through \`astrographer-gnosis\`, the only module that can read it) for the chunk
  // neighbourhood of \`(documentId, nodeId)\`: incoming Link/Crosslink, the sibling NextSection, the parent DocChild. The
  // channel is the graph view's cluster pattern — a quiet REQUEST the consumer emits and a quiet REPLY the owner answers,
  // correlated by \`requestId\` — because \`ctx.call\` never leaves a module (D-375/D-377: the bus is the only route).
  // The three rules a cross-module wire forces, and each is a test row:
  //   · **ONE ask per call, ever.** Several implicated documents never multiply the requests (a storm is a defect).
  //   · **The CONSUMER owns absence (D-57).** No reply in 3000 ms answers \`engineState:'unavailable'\` +
  //     \`engineReason:'no-reply'\`, never a hang and never an invented item; a LATE reply still feeds the NEXT call's cache
  //     and is never retro-applied to an answer that already went out.
  //   · **A cache keyed by \`(corpusRevision, watermark)\`.** The engine's edge route is wiki-wide with no node filter, so a
  //     loop over N documents must cost ONE engine read, not N. The cache is bounded to the 32 most recent documents, a hit
  //     is OBSERVABLE (\`cache:'hit'|'miss'\`), and a stale revision or a moved watermark MISSES rather than lying.
  var CHUNK_REQUEST = 'module:astrographer-corpus.chunk-impact-request';
  var CHUNK_REPLY = 'module:astrographer-gnosis.chunk-impact-reply';
  // **THE \`kind\` DISCRIMINATOR (unit \`batch-preview-1\` S5, \`SPEC-batched-commit\` §3/§8).** The pair is SHARED now: the gnosis
  // module answers a \`batch-preview\` ask on the same two events, because a second pair would inherit D-58 and restate three
  // rules this one already keeps (one ask per call, the consumer owns absence, the cache is keyed by \`(revision, watermark)\`).
  // The request therefore NAMES ITSELF (\`kind\`), and the reply is checked for the discriminator **before any cache put** — the
  // chunk cache's put is gated only on \`reason === ''\`, so a preview reply (which carries \`results\`/a refusal and no
  // neighbourhood at all) would otherwise be stored as this document's chunk neighbourhood and served later as one, with a
  // green suite. An ABSENT kind is \`chunk-impact\` on both sides: the word is new, so every message already in the field
  // carries none, and treating absence as "not mine" would kill every chunk ask against a peer that has not been updated.
  var CHUNK_KIND = 'chunk-impact';
  var CHUNK_TIMEOUT_MS = 3000;
  var CHUNK_CACHE_DOCUMENTS = 32;
  var CHUNK_KINDS = { Link: true, Crosslink: true, NextSection: true, DocChild: true };
  // **E1b — THE FACTS BASIS RIDES THE SAME ASK.** The peer's reply gains \`facts:[{factKey, documentId, nodeId, value?,
  // citations, updatedAt, home, citesChunk}]\` (bounded to 60), derived from the engine's OWN fact reads: the facts whose
  // CITATIONS name the asked chunk and the facts whose HOME is that node. One ask, an extended reply — a second request
  // would be a second correlation, a second timeout and a second cache to keep honest.
  var CHUNK_FACT_CAP = 60;
  var chunkCache = {};
  var chunkCacheOrder = [];
  var chunkAskSeq = 0;
  var chunkAsks = [];
  var chunkPending = {};
  var chunkWatermark = '';
  // The audit journal is the app's history: an append-only, bounded list persisted through its
  // own storage root. The event carries the newest rows so the History pane repaints on the same
  // turn as the tree and stage.
  var journal = [];
  function recentJournal(size) { var take = size || 8; return journal.slice(Math.max(0, journal.length - take)).reverse(); }
  function journalDocument(list) { return JSON.stringify(list.slice(-50)); }
  function journalEntryOf(action, doc, detail) {
    return { at: Date.now(), action: action, documentId: doc ? doc.id : null, title: doc ? doc.title : '', detail: detail == null ? '' : String(detail) };
  }
  // THE JOURNAL'S SHAPE, as a store constraint (D-467): the main half's ctx.store is the host's
  // profile store, so the record is validated on every write instead of only by our own code.
  function journalShapeCheck(context) {
    var value = context && context.value;
    if (typeof value !== 'string') return { message: 'journal: the record must be a JSON string' };
    var list;
    try { list = JSON.parse(value); } catch (error) { return { message: 'journal: the record is not valid JSON' }; }
    if (Object.prototype.toString.call(list) !== '[object Array]') return { message: 'journal: the record must be an array' };
    if (list.length > 50) return { message: 'journal: at most 50 entries' };
    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return { message: 'journal: entry ' + i + ' must be an object' };
      if (typeof entry.at !== 'number' || !isFinite(entry.at)) return { message: "journal: entry " + i + " 'at' must be a finite number" };
      if (typeof entry.action !== 'string' || entry.action === '') return { message: "journal: entry " + i + " 'action' must be a non-empty string" };
      if (entry.documentId !== null && typeof entry.documentId !== 'string') return { message: "journal: entry " + i + " 'documentId' must be a string or null" };
      if (typeof entry.title !== 'string') return { message: "journal: entry " + i + " 'title' must be a string" };
      if (typeof entry.detail !== 'string') return { message: "journal: entry " + i + " 'detail' must be a string" };
    }
    return true;
  }
  function writeJournal(list) {
    try {
      var receipt = ctx.store.write(['astrographer-journal'], 'file', journalDocument(list));
      var opId = receipt && receipt.op && receipt.op.opId ? receipt.op.opId : '';
      ctx.log('journal', 'main-store receipt ' + (opId || 'none'));
      return { ok: true, opId: opId };
    } catch (error) { return { ok: false, message: error && error.message ? error.message : String(error) }; }
  }
  function installJournalShape() {
    try {
      ctx.store.addConstraint({ id: 'corpus-journal-shape', address: ['astrographer-journal'] }, journalShapeCheck);
      ctx.log('journal', 'shape constraint installed');
    } catch (error) { ctx.log('journal', 'shape constraint refused: ' + String(error)); }
  }
  function appendJournal(entry) {
    var next = journal.concat([entry]);
    if (next.length > 50) next = next.slice(next.length - 50);
    var answer = writeJournal(next);
    if (answer.ok) journal = next;
    return answer;
  }
  // **F4 — THE JOURNAL IS QUEUED, NOT WRITTEN** (D-76): a tool appends its entry to this queue and the entry is flushed
  // only AFTER a durable corpus write is answered. A refused write therefore leaves durable history claiming nothing.
  function journalAdd(action, doc, detail) {
    journalQueue.push(journalEntryOf(action, doc, detail));
  }
  function flushJournal() {
    if (journalQueue.length === 0) return;
    var held = journalQueue;
    journalQueue = [];
    for (var i = 0; i < held.length; i++) {
      var answer = appendJournal(held[i]);
      if (!answer.ok) ctx.log('journal', 'entry refused: ' + answer.message);
    }
  }
  // **THE POLICY'S AUDIT ROW (§10.1 (3): "a policy you can change silently is not a policy").** The shell owns the
  // \`workspace\` family and emits \`module:astrographer-shell.policy-changed {who, knob, from, to}\` on every write it makes and
  // on every change its record delivery sees (so an AGENT's own \`provident.data.write\` is attributed to the agent). The journal
  // is THIS module's (its address, its guard, its pane), so the row is written here — durable, one per change, naming who moved
  // which knob and from what to what. It is written IMMEDIATELY (\`appendJournal\`, not the queued \`journalAdd\`): an audit entry
  // owes no corpus write, and a refused journal write is logged by name rather than swallowed.
  function policyAudit(knob, who, from, to) {
    var detail = String(knob) + ': ' + String(from) + ' → ' + String(to) + ' (who: ' + String(who) + ')';
    var answer = appendJournal(journalEntryOf('policy-changed', null, detail));
    if (!answer.ok) { ctx.log('journal', 'policy audit entry refused: ' + answer.message); return { status: 'refused', reason: 'journal-write-failed', message: answer.message }; }
    // The History pane paints the newest rows from the event's own \`journal\` member; an empty delta keeps the paint O(1).
    emitChanged({ changed: [] });
    return { status: 'audited', knob: String(knob), who: String(who), from: String(from), to: String(to), detail: detail };
  }
  try {
    ctx.events.on('module:astrographer-shell.policy-changed', function (event) {
      var data = event && event.data ? event.data : null;
      if (data === null || typeof data !== 'object') return;
      var knob = typeof data.knob === 'string' ? data.knob : '';
      if (knob === '') { ctx.log('journal', 'a policy-changed event named no knob — nothing to audit'); return; }
      policyAudit(knob, typeof data.who === 'string' && data.who !== '' ? data.who : 'unknown', typeof data.from === 'string' ? data.from : '', typeof data.to === 'string' ? data.to : '');
    });
  } catch (error) { ctx.log('journal', 'policy-changed subscription refused: ' + String(error)); }
  function all() { return Object.keys(byId).map(function (id) { return byId[id]; }); }  function emitChanged(delta) {
    try {
      // The event is a DELTA where a tool changed one record (changed/removed) and the whole
      // corpus only for the initial load. The client merges, so a mutation is O(change) on the wire.
      // **F2/F3's SURFACE (review §7.9)**: readiness and the revision ride EVERY event, because the History pane's status
      // row paints them and a corpus that cannot persist must never be silent. impact/cascade are extra members on the
      // SAME event — Slice 0 adds no new event name.
      var body = { journal: recentJournal(8), revision: revision, corpusState: corpusState };
      if (delta && Array.isArray(delta.changed)) body.changed = delta.changed;
      if (delta && Array.isArray(delta.removed)) body.removed = delta.removed;
      if (delta && delta.impact !== undefined && delta.impact !== null) body.impact = delta.impact;
      if (delta && delta.cascade !== undefined && delta.cascade !== null) body.cascade = delta.cascade;
      if (!body.changed && !body.removed && !body.impact && !body.cascade) body.documents = list();
      ctx.events.emit('corpus-changed', body, { quiet: true });
    } catch (error) { ctx.log('corpus', 'emit threw', String(error)); }
  }
  // ---- THE DURABILITY CORRIDOR (F1/F2/F4) -----------------------------------------------------------------------
  function hostReasonOf(answer) {
    if (answer === null || typeof answer !== 'object') return 'storage-refused: the door answered no value';
    var reason = typeof answer.reason === 'string' && answer.reason !== '' ? answer.reason : 'storage-refused';
    var message = typeof answer.message === 'string' && answer.message !== '' ? answer.message : '';
    return message === '' ? reason : reason + ': ' + message;
  }
  // THE ON-DISK SHAPE (F2): an ENVELOPE carrying the revision beside the documents. A BARE ARRAY is still READ (an existing
  // profile was written that way), so the change is forward-only and no operator's corpus is lost.
  function corpusPayload(nextRevision) {
    return JSON.stringify({ version: 1, revision: nextRevision, documents: all() });
  }
  function snapshotText() { return JSON.stringify(all()); }
  function restoreText(text) {
    if (typeof text !== 'string' || text === '') return false;
    try {
      var parsed = JSON.parse(text);
      if (Object.prototype.toString.call(parsed) !== '[object Array]') return false;
      var next = {};
      for (var i = 0; i < parsed.length; i++) { hydrate(parsed[i]); next[parsed[i].id] = parsed[i]; }
      byId = next;
      return true;
    } catch (error) { ctx.log('corpus', 'restore refused: ' + String(error)); return false; }
  }
  function adoptText(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (error) { return false; }
    var list = parsed;
    var heldRevision = null;
    if (parsed !== null && typeof parsed === 'object' && Object.prototype.toString.call(parsed) !== '[object Array]') {
      list = Object.prototype.toString.call(parsed.documents) === '[object Array]' ? parsed.documents : null;
      if (typeof parsed.revision === 'number' && isFinite(parsed.revision)) heldRevision = parsed.revision;
      else if (typeof parsed.corpusRevision === 'number' && isFinite(parsed.corpusRevision)) heldRevision = parsed.corpusRevision;
      else if (parsed.meta && typeof parsed.meta.revision === 'number' && isFinite(parsed.meta.revision)) heldRevision = parsed.meta.revision;
    }
    if (list === null) return false;
    var next = {};
    // **THE LEDGER IS ADOPTED, NEVER RE-MINTED** (C1a): a record written by this unit carries a valid ledger and keeps its
    // ids EXACTLY; a record written before this unit (an old profile) has none and mints one from its own body. A re-mint
    // on every boot would rotate every chunkId a fact cites — the failure mode the ledger exists to prevent.
    for (var i = 0; i < list.length; i++) if (list[i] && typeof list[i].id === 'string') next[list[i].id] = hydrate(list[i]);
    byId = next;
    // THE REVISION NEVER DECREASES: a durable record above this activation's floor is adopted, a record below it is not.
    if (heldRevision !== null && heldRevision >= revision) revision = Math.floor(heldRevision);
    return true;
  }
  function refuseWrite(hostReason, before) {
    if (before !== null && before !== undefined) restoreText(before);
    journalQueue = [];
    var reasonText = String(hostReason);
    lastWrite = { ok: false, reason: 'corpus-write-failed', hostReason: reasonText, at: Date.now(), revision: revision };
    ctx.log('corpus', 'durable write refused: ' + reasonText);
    return { ok: false, reason: 'corpus-write-failed', hostReason: reasonText };
  }
  // ONE awaited durable write: corpus → receipt → journal → delta. The host's storage door answers a RESOLVED refusal
  // (D-74), so the answer is CHECKED — a .catch can never see it.
  function commitDurable(delta, before, options) {
    if (busy) return Promise.resolve({ ok: false, reason: 'corpus-busy' });
    var nextRevision = revision + 1;
    var text;
    try { text = corpusPayload(nextRevision); } catch (error) { return Promise.resolve(refuseWrite('corpus-serialize-failed: ' + String(error), before)); }
    var answer;
    busy = true;
    writeStartedAt = Date.now();
    writeBy = pendingLabel;
    try { answer = store.write('corpus.json', text); }
    catch (error) {
      busy = false;
      writeStartedAt = 0;
      writeBy = '';
      return Promise.resolve(refuseWrite(String(error && error.message ? error.message : error), before));
    }
    return Promise.resolve(answer).then(function (settled) {
      busy = false;
      writeStartedAt = 0;
      writeBy = '';
      if (!settled || settled.status !== 'answered') return refuseWrite(hostReasonOf(settled), before);
      revision = nextRevision;
      if (corpusState === 'loading') corpusState = 'ready';
      lastWrite = { ok: true, revision: revision, at: Date.now() };
      flushJournal();
      // **A QUIET WRITE IS ONE WHOSE DELTA IS EMITTED BY ITS CALLER** (the commit's engine leg): a commit's corpus write can no
      // longer tell the panes "committed" before the engine has answered, and the ONE delta a commit owes must carry BOTH the
      // documents it wrote and the state it ended in. Nothing else is skipped: the revision, the journal and the receipt stand.
      if (options === null || typeof options !== 'object' || options.quiet !== true) emitChanged(delta === null || delta === undefined ? {} : delta);
      return { ok: true, revision: revision };
    }, function (error) {
      busy = false;
      writeStartedAt = 0;
      writeBy = '';
      return refuseWrite(String(error && error.message ? error.message : error), before);
    });
  }
  // The tools ask for a write; the MUTATING wrapper performs it after the handler answered, so the handler stays
  // SYNCHRONOUS (edit_batch's atomicity is synchronous exclusivity on a single-threaded main process).
  function persist(delta) {
    pendingDelta = delta === undefined ? {} : delta;
    return { ok: true };
  }
  // THE BUSY GATE'S RECEIPT: when a mutation is refused \`corpus-busy\`, the operator (and the battery) can see WHICH tool
  // hit it and HOW LONG the write in flight had been pending — a healthy write is single-digit ms, so a three-digit
  // number names a stuck door rather than normal jitter. \`note\` is the retry's own receipt (D-82): the first look says
  // how long the retry will wait, the second says the writer is stuck.
  function busyReceipt(toolLabel, note) {
    var pendingMs = writeStartedAt === 0 ? -1 : Date.now() - writeStartedAt;
    ctx.log('corpus', 'gate: corpus-busy on ' + String(toolLabel) + (typeof note === 'string' && note !== '' ? ' (' + note + ')' : '') + ' — the write started by ' + String(writeBy) + ' has been pending ' + String(pendingMs) + 'ms');
    return pendingMs;
  }
  function gateForMutation(toolLabel) {
    if (corpusState === 'loading') return { status: 'refused', reason: 'corpus-loading' };
    if (busy) { busyReceipt(toolLabel, ''); return { status: 'refused', reason: 'corpus-busy' }; }
    return null;
  }
  function refusalFor(answer, receipt) {
    if (answer !== null && typeof answer === 'object' && answer.ok === true) {
      return { ok: false, reason: receipt.reason, hostReason: receipt.hostReason, restored: true };
    }
    return { status: 'refused', reason: receipt.reason, hostReason: receipt.hostReason };
  }
  function settleMutation(answer, before) {
    if (pendingDelta === null) return answer;
    var delta = pendingDelta;
    pendingDelta = null;
    return commitDurable(delta, before).then(function (receipt) {
      if (receipt.ok) return answer;
      return refusalFor(answer, receipt);
    });
  }
  // **THE GATE ON EVERY MUTATING TOOL (F3/D-75)**: one wrapper, so no corpus write can happen against the authored seed
  // while the durable read is in flight, and no second mutation can interleave with a commit that is await-ing its receipt.
  // **D-82 — ONE BOUNDED RETRY ON \`corpus-busy\`.** The only ASYNCHRONOUS corpus writer is the shell's coalesced trailing
  // content save (250 ms \`scheduleContentSave\` → \`module:astrographer-shell.save\` → this module's \`edit_set_content\`),
  // which the boot-open paint schedules and every \`corpus-changed\` repaint re-schedules — so an AGENT mutation can arrive
  // while that write is 1 ms old. On a fresh profile that killed \`verify\` at check 183 (\`create_document\` refused, the
  // next line read \`undefined.id\`). A healthy write is single-digit ms, so ONE retry after a SHORT BOUNDED backoff
  // (\`BUSY_RETRY_MS\` = 60 ms) lets the in-flight write settle. A write still in flight on the SECOND look is a genuinely
  // stuck door and STILL answers \`corpus-busy\`: the retry is a grace, never a disabled gate, and \`corpus-loading\` is
  // never retried (a seed-time readiness gate is not transient). The cascade tools keep the immediate gate (D-82 is about
  // the mutating wrapper; the unit battery pins the cascade's refusal unchanged).
  var BUSY_RETRY_MS = 60;
  function attemptMutation(name, handler, args, retried) {
    if (corpusState === 'loading') return { status: 'refused', reason: 'corpus-loading' };
    if (busy) {
      busyReceipt(name, retried ? 'the second look still finds it — a stuck writer' : 'retrying once in ' + String(BUSY_RETRY_MS) + 'ms');
      if (retried) return { status: 'refused', reason: 'corpus-busy' };
      return new Promise(function (resolve) { setTimeout(resolve, BUSY_RETRY_MS); }).then(function () {
        return attemptMutation(name, handler, args, true);
      });
    }
    var before = snapshotText();
    pendingDelta = null;
    pendingLabel = name;
    var answer = handler(args);
    if (answer !== null && typeof answer === 'object' && typeof answer.then === 'function') {
      return answer.then(function (value) { return settleMutation(value, before); });
    }
    return settleMutation(answer, before);
  }
  function mutating(name, handler) {
    ctx.tool(name, function (args) { return attemptMutation(name, handler, args, false); });
  }
  // **F3 — THE READINESS GATE'S SOURCE** (D-75). Until this read SETTLES, byId is the authored SEED; a mutation in that
  // window would persist the seed over the durable corpus, so every mutating tool is refused corpus-loading until it
  // settles. A REFUSED read settles as 'in-memory' (never a permanent 'corpus-loading'): the operator is not frozen.
  store.read('corpus.json').then(function (answer) {
    if (!answer || answer.status !== 'answered') {
      corpusState = 'in-memory';
      lastWrite = { ok: false, reason: 'storage-read-refused', hostReason: hostReasonOf(answer), at: Date.now(), revision: revision };
      ctx.log('corpus', 'storage refused — in-memory only' + (answer && answer.reason ? ': ' + String(answer.reason) : ''));
      return;
    }
    var text = typeof answer.text === 'string' ? answer.text : '';
    if (text === '') {
      // No durable corpus yet: the authored seed IS the record, and it is written once (with the envelope's revision).
      corpusState = 'ready';
      return commitDurable(null, null).then(function (receipt) {
        if (!receipt.ok) corpusState = 'in-memory';
      });
    }
    if (!adoptText(text)) {
      corpusState = 'in-memory';
      ctx.log('corpus', 'stored corpus unreadable — using the authored seed');
      return;
    }
    corpusState = 'ready';
    emitChanged();
    ctx.log('corpus', 'durable corpus loaded', String(Object.keys(byId).length) + ' rev ' + String(revision));
  }, function (error) {
    corpusState = 'in-memory';
    ctx.log('corpus', 'storage unavailable — in-memory only', String(error));
  });
  try {
    var heldJournal = ctx.store.readLiteral(['astrographer-journal']);
    if (typeof heldJournal === 'string' && heldJournal !== '') {
      var stored = JSON.parse(heldJournal);
      if (Object.prototype.toString.call(stored) === '[object Array]') journal = stored;
    }
  } catch (error) { /* the journal starts empty */ }
  // The first write marks the address as this activation's, so the shape can be installed on it.
  if (journalShapeCheck({ value: journalDocument(journal) }) !== true) {
    ctx.log('journal', 'stored journal malformed — starting a new one');
    journal = [];
  }
  writeJournal(journal);
  installJournalShape();

  function list() { return Object.keys(byId).map(function (id) { var d = byId[id]; return { id: d.id, title: d.title, folder: d.folder, summary: d.summary || '', body: d.body || '', html: d.html || '', links: d.links || [], tags: d.tags || [], chunks: ledgerCopy(d.chunks) }; }); }
  function find(id) { return Object.prototype.hasOwnProperty.call(byId, id) ? byId[id] : null; }
  function slug(title) { return String(title || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'; }
  function uniqueId(base) { var id = base; var n = 2; while (find(id)) { id = base + '-' + n; n += 1; } return id; }
  // THE MARKDOWN FORMAT (the reference's file export): one '# Title' per document, its body verbatim. The split is
  // LINE-WISE and FENCE-AWARE, so a body that carries a level-1 heading (or a fenced block holding one) stays ONE
  // document — a regex split on the heading alone silently cut such a body into imaginary documents. Text BEFORE the
  // first heading cannot be attributed to a document, so it is REFUSED rather than invented into one.
  function splitMarkdown(text) {
    var lines = String(text || '').split('\\n');
    var parts = [];
    var preamble = [];
    var current = null;
    var fenced = false;
    // The fence token is built from char codes: the entry half lives in a template literal, so a literal triple
    // backtick here would CLOSE it (the build would fail with an unterminated template).
    var fenceToken = String.fromCharCode(96, 96, 96);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.replace(/^\\s+/, '').indexOf(fenceToken) === 0) fenced = !fenced;
      if (!fenced && /^# /.test(line)) {
        if (current !== null) parts.push(current);
        current = { title: line.slice(2).trim(), body: [] };
        continue;
      }
      if (current === null) { preamble.push(line); continue; }
      current.body.push(line);
    }
    if (current !== null) parts.push(current);
    return { parts: parts, preamble: preamble.join('\\n').trim() };
  }
  function importText(text) {
    var parsed = splitMarkdown(text);
    if (parsed.preamble !== '') return { status: 'refused', reason: 'markdown-malformed' };
    var imported = [];
    for (var i = 0; i < parsed.parts.length; i++) {
      var title = parsed.parts[i].title !== '' ? parsed.parts[i].title : 'Untitled';
      var id = uniqueId(slug(title));
      var record = { id: id, title: title, folder: 'Imported', summary: 'Imported markdown', body: '', links: [], tags: [] };
      setBody(record, parsed.parts[i].body.join('\\n').trim());
      byId[id] = record;
      journalAdd('imported', byId[id]);
      imported.push(id);
    }
    persist();
    return { status: 'imported', documentIds: imported };
  }

  ctx.tool('rag_list_documents', function () { return { documents: list() }; });
  ctx.tool('rag_get_document', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    // THE REFERENCE'S SUBTREE SHAPE: the document record PLUS its nodes and edges from the graph
    // projection (the head, its sections, the document flow and its crosslinks).
    var nodes = [];
    var allNodes = graphNodes();
    for (var ni = 0; ni < allNodes.length; ni++) if (allNodes[ni].documentId === doc.id) nodes.push(allNodes[ni]);
    var edges = [];
    var allEdges = graphEdges('');
    for (var ei = 0; ei < allEdges.length; ei++) {
      var edge = allEdges[ei];
      if (edge.source === doc.id || (Array.isArray(edge.documentIds) && edge.documentIds.indexOf(doc.id) >= 0)) edges.push(edge);
    }
    return { document: { id: doc.id, title: doc.title, body: doc.body, html: doc.html || '', links: doc.links, folder: doc.folder, summary: doc.summary, tags: doc.tags || [], chunks: ledgerCopy(doc.chunks) }, nodes: nodes, edges: edges };
  });
  // ---- the document graph projection (the reference's rag.list_nodes / rag.get_edges) ----------
  // The replica's corpus is documents with bodies; the reference's store is nodes + edges. This
  // projection derives the reference's SHAPE over the corpus: one head node per document (the document
  // itself, type h1), one p node per CHUNK, a doc-head edge from the head to the first chunk, a
  // next-section edge along the chain, and a crosslink per document link (RESOLVED, or BROKEN when the
  // target is absent). Content previews are sliced to 80 characters — the reference's own bound. The
  // reference's separate root/head split is NOT replicated: the document IS the head here.
  // **C1a: the section ids are the CORPUS-MINTED chunkIds (\`<doc>/c<n>\`), not positional \`/pN\` ones** — a citation has to
  // survive the next edit, and a positional id renumbers on the first insertion. \`graphNodeRef\` still ACCEPTS \`/p<n>\` as
  // an ALIAS for the same INDEX (four pinned rows in \`verify.mjs\` are that alias's proof).
  function graphSections(doc) {
    var active = activeChunks(doc);
    var out = [];
    for (var i = 0; i < active.length; i++) out.push(chunkText(doc, active[i]));
    return out;
  }
  function graphNodes() {
    var ids = Object.keys(byId);
    var nodes = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var active = activeChunks(doc);
      nodes.push({ id: doc.id, type: 'h1', nodeKind: 'content', content: String(doc.title || '').slice(0, 80), ownedNodeIds: active.length, documentId: doc.id });
      for (var s = 0; s < active.length; s++) {
        nodes.push({ id: active[s].chunkId, type: 'p', nodeKind: 'content', content: chunkText(doc, active[s]).slice(0, 80), ownedNodeIds: 0, documentId: doc.id });
      }
    }
    return nodes;
  }
  function graphEdges(nodeId) {
    var ids = Object.keys(byId);
    var edges = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var active = activeChunks(doc);
      if (active.length > 0) {
        edges.push({ id: doc.id + '#doc-head', kind: 'doc-head', edgeType: 'link', state: 'RESOLVED', source: doc.id, target: active[0].chunkId, documentIds: [doc.id] });
      }
      for (var s = 1; s < active.length; s++) {
        edges.push({ id: doc.id + '#next-' + s, kind: 'next-section', edgeType: 'link', state: 'RESOLVED', source: active[s - 1].chunkId, target: active[s].chunkId, documentIds: [doc.id] });
      }
      var links = doc.links || [];
      for (var l = 0; l < links.length; l++) {
        var target = links[l];
        if (typeof target !== 'string' || target === '' || target === doc.id) continue;
        edges.push({ id: doc.id + '#cross-' + target, kind: 'crosslink', edgeType: 'link', state: find(target) ? 'RESOLVED' : 'BROKEN', source: doc.id, target: target, documentIds: [doc.id] });
      }
    }
    if (typeof nodeId === 'string' && nodeId !== '') {
      edges = edges.filter(function (edge) { return edge.source === nodeId || edge.target === nodeId; });
    }
    return edges;
  }
  // ---- the node-level edit family (the reference's edit.* node ops) -----------------------------
  // The graph is a PROJECTION of the document body, so a node mutation is expressed as a body edit: a
  // created node appends a section, a deleted node removes one, an edge is a document link, and
  // merge/split fold or cut a section.
  // **C1a — TWO SPELLINGS, ONE INDEX**: \`<doc>/c<n>\` names a CHUNK ID (the ledger's identity: it survives an edit);
  // \`<doc>/p<n>\` is an ALIAS for the same INDEX in the live chunk list — the reference's positional spelling, kept
  // because four pinned rows in \`verify.mjs\` are that alias's proof. \`section: 0\` is the document HEAD. An id the ledger
  // does not hold LIVE (a retained \`hash:''\` entry, or a stale id) is \`missing\`: no positional guess is made for it.
  function graphNodeRef(nodeId) {
    var held = typeof nodeId === 'string' ? nodeId : '';
    var cut = held.lastIndexOf('/');
    if (cut > 0) {
      var documentId = held.slice(0, cut);
      var tail = held.slice(cut + 1);
      var spelling = tail.slice(0, 1);
      var rest = tail.slice(1);
      if ((spelling === 'c' || spelling === 'p') && /^[1-9][0-9]*$/.test(rest)) {
        var doc = find(documentId);
        var active = doc ? activeChunks(doc) : [];
        if (spelling === 'p') {
          var index = Number(rest);
          return { documentId: documentId, section: index, chunkId: index <= active.length ? active[index - 1].chunkId : '', missing: false };
        }
        for (var i = 0; i < active.length; i++) if (active[i].chunkId === held) return { documentId: documentId, section: i + 1, chunkId: active[i].chunkId, missing: false };
        return { documentId: documentId, section: 0, chunkId: '', missing: true };
      }
    }
    if (held !== '' && find(held)) return { documentId: held, section: 0, chunkId: '', missing: false };
    return null;
  }
  function graphWriteSections(doc, sections) {
    setBody(doc, sections.join('\\n\\n'));
    doc.html = '';
  }
  mutating('edit_create_node', function (args) {
    var ref = null;
    if (args && typeof args.parentId === 'string') ref = graphNodeRef(args.parentId);
    if (ref === null && args && typeof args.documentId === 'string') ref = graphNodeRef(args.documentId);
    if (ref === null) return { status: 'refused', reason: 'document-unknown' };
    if (ref.missing === true) return { status: 'refused', reason: 'node-unknown' };
    var doc = find(ref.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var type = args && typeof args.type === 'string' && args.type !== '' ? args.type : 'p';
    if (type !== 'p') return { status: 'refused', reason: 'type-unsupported' };
    if (!args || typeof args.content !== 'string') return { status: 'refused', reason: 'content-required' };
    var sections = graphSections(doc);
    sections.push(args.content);
    graphWriteSections(doc, sections);
    journalAdd('node-created', doc, type);
    persist({ changed: [doc] });
    // THE ANSWER NAMES THE CHUNK THAT HOLDS THE CONTENT, never a guessed ordinal: on a document WITHOUT headings the
    // appended paragraph mints a new chunk, and on a document WITH headings it joins the last section's text — either
    // way the ledger's id is the honest answer.
    var active = activeChunks(doc);
    return { status: 'created', node: { id: active.length > 0 ? active[active.length - 1].chunkId : '', type: type, content: args.content, documentId: doc.id } };
  });
  mutating('edit_delete_node', function (args) {
    var ref = graphNodeRef(args && args.nodeId);
    if (ref === null) return { status: 'refused', reason: 'node-unknown' };
    if (ref.missing === true) return { status: 'refused', reason: 'node-unknown' };
    var doc = find(ref.documentId);
    if (!doc) return { status: 'refused', reason: 'node-unknown' };
    if (ref.section === 0) return { status: 'refused', reason: 'head-not-removable' };
    var sections = graphSections(doc);
    if (ref.section > sections.length) return { status: 'absent', removed: false };
    sections.splice(ref.section - 1, 1);
    graphWriteSections(doc, sections);
    journalAdd('node-deleted', doc, typeof args.nodeId === 'string' ? args.nodeId : '');
    persist({ changed: [doc] });
    return { status: 'deleted', removed: true, documentId: doc.id, nodeId: args.nodeId };
  });
  mutating('edit_set_edge', function (args) {
    var kind = args && typeof args.kind === 'string' && args.kind !== '' ? args.kind : 'crosslink';
    if (kind !== 'crosslink') return { status: 'refused', reason: 'kind-unsupported' };
    var source = args && typeof args.source === 'string' ? args.source : '';
    var target = args && typeof args.target === 'string' ? args.target : '';
    if (source === target) return { status: 'refused', reason: 'self-referential' };
    var doc = find(source);
    if (!doc || !find(target)) return { status: 'refused', reason: 'document-unknown' };
    var links = (doc.links || []).slice();
    if (links.indexOf(target) < 0) links.push(target);
    doc.links = links;
    journalAdd('linked', doc, target);
    persist({ changed: [doc] });
    return { status: 'applied', edge: { id: source + '#cross-' + target, kind: 'crosslink', edgeType: 'link', state: 'RESOLVED', source: source, target: target, documentIds: [source] } };
  });
  mutating('edit_merge_node', function (args) {
    var from = graphNodeRef(args && args.sourceId);
    var into = graphNodeRef(args && args.targetId);
    if (from === null || into === null) return { status: 'refused', reason: 'node-unknown' };
    if (from.missing === true || into.missing === true) return { status: 'refused', reason: 'node-unknown' };
    if (from.documentId !== into.documentId) return { status: 'refused', reason: 'document-mismatch' };
    var doc = find(from.documentId);
    if (!doc) return { status: 'refused', reason: 'node-unknown' };
    if (from.section === 0 || into.section === 0) return { status: 'refused', reason: 'head-not-mergable' };
    if (from.section === into.section) return { status: 'refused', reason: 'self-merge' };
    var sections = graphSections(doc);
    if (from.section > sections.length || into.section > sections.length) return { status: 'refused', reason: 'node-unknown' };
    var merged = sections[into.section - 1] + '\\n\\n' + sections[from.section - 1];
    var next = [];
    for (var i = 0; i < sections.length; i++) {
      if (i === from.section - 1) continue;
      next.push(i === into.section - 1 ? merged : sections[i]);
    }
    graphWriteSections(doc, next);
    journalAdd('node-merged', doc, String(args.sourceId) + ' -> ' + String(args.targetId));
    persist({ changed: [doc] });
    return { status: 'applied', documentId: doc.id, sourceId: args.sourceId, targetId: args.targetId };
  });
  mutating('edit_split_node', function (args) {
    var ref = graphNodeRef(args && args.nodeId);
    if (ref === null) return { status: 'refused', reason: 'node-unknown' };
    if (ref.missing === true) return { status: 'refused', reason: 'node-unknown' };
    var doc = find(ref.documentId);
    if (!doc) return { status: 'refused', reason: 'node-unknown' };
    if (ref.section === 0) return { status: 'refused', reason: 'head-not-splittable' };
    var sections = graphSections(doc);
    if (ref.section > sections.length) return { status: 'refused', reason: 'node-unknown' };
    var content = sections[ref.section - 1];
    var at = args && typeof args.at === 'number' && Number.isInteger(args.at) ? args.at : -1;
    if (at < 1 || at >= content.length) return { status: 'refused', reason: 'offset-invalid' };
    sections[ref.section - 1] = content.slice(0, at);
    sections.push(content.slice(at));
    graphWriteSections(doc, sections);
    journalAdd('node-split', doc, String(args.nodeId) + '@' + String(at));
    persist({ changed: [doc] });
    return { status: 'split', documentId: doc.id, nodeId: args.nodeId, offset: at };
  });
  ctx.tool('rag_list_nodes', function (args) {
    var held = graphNodes();
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    if (documentId === '') return { nodes: held };
    var scoped = [];
    for (var i = 0; i < held.length; i++) if (held[i].documentId === documentId) scoped.push(held[i]);
    return { nodes: scoped };
  });
  ctx.tool('rag_get_edges', function (args) {
    return { edges: graphEdges(args && typeof args.nodeId === 'string' ? args.nodeId : '') };
  });
  ctx.tool('rag_backlinks', function (args) {
    var target = args && args.documentId;
    var sources = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var d = byId[ids[i]];
      if (d.id !== target && d.links.indexOf(target) >= 0) sources.push({ id: d.id, title: d.title });
    }
    return { documentId: target || null, backlinks: sources };
  });
  mutating('rag_bulk_tag', function (args) {
    var ids = Array.isArray(args && args.documentIds) ? args.documentIds : [];
    var incoming = Array.isArray(args && args.tags) ? args.tags.filter(function (tag) { return typeof tag === 'string' && tag !== ''; }) : [];
    var changed = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = find(ids[i]);
      if (!doc) continue;
      var tags = (doc.tags || []).slice();
      for (var t = 0; t < incoming.length; t++) if (tags.indexOf(incoming[t]) < 0) tags.push(incoming[t]);
      doc.tags = tags;
      journalAdd('tagged', doc, incoming.join(','));
      changed.push(doc);
    }
    if (changed.length > 0) persist({ changed: changed });
    return { status: changed.length > 0 ? 'applied' : 'empty', documents: changed.map(function (doc) { return doc.id; }) };
  });
  mutating('rag_bulk_delete', function (args) {
    var ids = Array.isArray(args && args.documentIds) ? args.documentIds : [];
    var removed = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = find(ids[i]);
      if (!doc) continue;
      journalAdd('deleted', doc);
      delete byId[doc.id];
      removed.push(doc.id);
    }
    if (removed.length > 0) persist({ removed: removed });
    return { status: removed.length > 0 ? 'deleted' : 'empty', documents: removed };
  });
  ctx.tool('rag_folders', function () {
    var counts = {};
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) { var folder = String(byId[ids[i]].folder || ''); counts[folder] = (counts[folder] || 0) + 1; }
    return { folders: Object.keys(counts).map(function (folder) { return { folder: folder, count: counts[folder] }; }) };
  });
  mutating('rag_replace_in_corpus', function (args) {
    var findText = args && typeof args.find === 'string' ? args.find : '';
    var replaceText = args && typeof args.replace === 'string' ? args.replace : '';
    if (findText === '') return { status: 'refused', reason: 'find-malformed' };
    var changed = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      if (String(doc.body || '').indexOf(findText) < 0) continue;
      setBody(doc, String(doc.body || '').split(findText).join(replaceText));
      journalAdd('replaced', doc, findText + ' -> ' + replaceText);
      changed.push(doc);
    }
    if (changed.length > 0) persist({ changed: changed });
    return { status: changed.length > 0 ? 'applied' : 'empty', documents: changed.map(function (doc) { return doc.id; }) };
  });
  // ==== SLICE 0 — IMPACT DETECTION (SPEC-impact-cascade §1.1) ====================================================
  // The LINKS basis over the corpus's own graph. The walk follows BOTH directions (an outgoing links-to and an incoming
  // linked-from), BFS to depth ≤ 3; path always STARTS at the queried document and ENDS at the implicated one, in
  // both directions; an unresolved target is a broken-link item (it is never traversed past).
  function impactEdges(rootId, maxDepth) {
    var rows = [];
    var seenEdge = {};
    var visited = {};
    var queue = [{ id: rootId, path: [rootId], distance: 0 }];
    visited[rootId] = true;
    while (queue.length > 0) {
      var node = queue.shift();
      if (node.distance >= maxDepth) continue;
      var held = find(node.id);
      if (held) {
        var links = held.links || [];
        for (var i = 0; i < links.length; i++) {
          var target = links[i];
          if (typeof target !== 'string' || target === '' || target === node.id) continue;
          var outKey = node.id + ' > ' + target;
          if (seenEdge[outKey] !== true) {
            seenEdge[outKey] = true;
            var outPath = node.path.concat([target]);
            rows.push({ documentId: target, direction: 'out', distance: node.distance + 1, path: outPath, broken: find(target) === null });
          }
          if (find(target) !== null && visited[target] !== true) {
            visited[target] = true;
            queue.push({ id: target, path: node.path.concat([target]), distance: node.distance + 1 });
          }
        }
      }
      var ids = Object.keys(byId);
      for (var j = 0; j < ids.length; j++) {
        var other = byId[ids[j]];
        if (other.id === node.id) continue;
        if ((other.links || []).indexOf(node.id) < 0) continue;
        var inKey = other.id + ' < ' + node.id;
        if (seenEdge[inKey] === true) continue;
        seenEdge[inKey] = true;
        rows.push({ documentId: other.id, direction: 'in', distance: node.distance + 1, path: node.path.concat([other.id]), broken: false });
        if (visited[other.id] !== true) {
          visited[other.id] = true;
          queue.push({ id: other.id, path: node.path.concat([other.id]), distance: node.distance + 1 });
        }
      }
    }
    return rows;
  }
  // ONE ITEM PER DOCUMENT, with the RULED reason precedence (SPEC §1.1, 2026-12-16) and the whole truth in directions:
  // broken-link > blocks-delete (delete intent only) > links-to > linked-from.
  function impactWalk(rootId, depth, intent) {
    var rows = impactEdges(rootId, depth);
    var order = [];
    var held = {};
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var item = held[row.documentId];
      if (item === undefined) {
        var record = find(row.documentId);
        item = {
          documentId: row.documentId,
          title: record ? String(record.title || row.documentId) : row.documentId,
          reason: '',
          basis: 'link',
          distance: row.distance,
          path: row.path,
          directions: [],
          broken: row.broken === true,
          resolved: record !== null,
        };
        held[row.documentId] = item;
        order.push(item);
      }
      if (item.directions.indexOf(row.direction) < 0) item.directions.push(row.direction);
      if (item.distance > row.distance) { item.distance = row.distance; item.path = row.path; }
      if (row.broken === true) item.broken = true;
    }
    for (var s = 0; s < order.length; s++) {
      var entry = order[s];
      var directions = [];
      if (entry.directions.indexOf('out') >= 0) directions.push('out');
      if (entry.directions.indexOf('in') >= 0) directions.push('in');
      entry.directions = directions;
      if (entry.broken === true) entry.reason = 'broken-link';
      else if (intent === 'delete' && directions.indexOf('in') >= 0) entry.reason = 'blocks-delete';
      else if (directions.indexOf('out') >= 0) entry.reason = 'links-to';
      else entry.reason = 'linked-from';
    }
    return order;
  }
  function impactArguments(args) {
    var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
    var doc = documentId === '' ? null : find(documentId);
    if (doc === null) return { refusal: { status: 'refused', reason: 'document-unknown', documentId: documentId } };
    var depth = args && args.depth !== undefined && args.depth !== null ? args.depth : 1;
    if (typeof depth !== 'number' || !isFinite(depth) || Math.floor(depth) !== depth || depth < 1 || depth > 3) {
      return { refusal: { status: 'refused', reason: 'depth-invalid', depth: args && args.depth } };
    }
    var intent = args && args.intent !== undefined && args.intent !== null ? args.intent : 'edit';
    if (intent !== 'edit' && intent !== 'delete') return { refusal: { status: 'refused', reason: 'intent-invalid', intent: intent } };
    // **THE NODE IS THE CHUNK THE CALLER MEANS** (C3): the engine's edges are addressed by \`(documentId, chunkId)\`, so the
    // chunk basis needs one. A caller names it (\`nodeId\`) or the document's HEAD chunk is the default — never a guessed
    // ordinal, and never another document's id.
    var nodeId = args && typeof args.nodeId === 'string' ? args.nodeId : '';
    if (nodeId !== '' && nodeId.indexOf(documentId + '/') !== 0) return { refusal: { status: 'refused', reason: 'node-unknown', nodeId: nodeId } };
    if (nodeId === '') {
      var active = activeChunks(doc);
      nodeId = active.length > 0 ? active[0].chunkId : '';
    }
    return { documentId: documentId, doc: doc, depth: depth, intent: intent, nodeId: nodeId };
  }
  // THE BASIS WORD IS THE CALLER'S, THE ORDER IS THE PRECEDENCE'S: 'links' → 'chunks' → 'facts', deduplicated, all three
  // by DEFAULT. \`facts\` (E1b) is asked of the same peer request as \`chunks\`: the engine's fact reads and its edge read are
  // two different answers, the request/reply channel is one.
  function impactBasisRefusal(args) {
    var basis = args && args.basis !== undefined && args.basis !== null ? args.basis : null;
    if (basis === null) return null;
    var list = Object.prototype.toString.call(basis) === '[object Array]' ? basis : [basis];
    for (var i = 0; i < list.length; i++) {
      if (list[i] !== 'links' && list[i] !== 'chunks' && list[i] !== 'facts') return { status: 'refused', reason: 'basis-unavailable', basis: String(list[i]), available: ['links', 'chunks', 'facts'] };
    }
    return null;
  }
  function impactBases(args) {
    var basis = args && args.basis !== undefined && args.basis !== null ? args.basis : null;
    if (basis === null) return ['links', 'chunks', 'facts'];
    var list = Object.prototype.toString.call(basis) === '[object Array]' ? basis : [basis];
    var out = [];
    if (list.indexOf('links') >= 0) out.push('links');
    if (list.indexOf('chunks') >= 0) out.push('chunks');
    if (list.indexOf('facts') >= 0) out.push('facts');
    return out;
  }
  // ---- THE ASK: one request, one correlation, the CONSUMER's own clock --------------------------------------------------
  function chunkCacheGet(documentId, nodeId) {
    var held = chunkCache[documentId];
    if (held === undefined || held === null) return null;
    if (held.nodeId !== nodeId) return null;
    if (held.revision !== revision) return null;
    if (held.watermark !== chunkWatermark) return null;
    return held;
  }
  function chunkCachePut(documentId, nodeId, neighbours, watermark, facts) {
    chunkCache[documentId] = { nodeId: nodeId, revision: revision, watermark: watermark, neighbours: neighbours, facts: facts, at: Date.now() };
    var kept = [];
    for (var i = 0; i < chunkCacheOrder.length; i++) if (chunkCacheOrder[i] !== documentId) kept.push(chunkCacheOrder[i]);
    kept.push(documentId);
    while (kept.length > CHUNK_CACHE_DOCUMENTS) delete chunkCache[kept.shift()];
    chunkCacheOrder = kept;
  }
  // A reply's rows are UNTRUSTED INPUT (the peer is another module, and a malformed row must never reach the item set): the
  // kind must be one of the four, the document id a non-empty string, and the direction exactly 'in' or 'out'.
  function chunkNeighbourRows(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (row === null || typeof row !== 'object') continue;
      var kind = typeof row.kind === 'string' ? row.kind : '';
      if (CHUNK_KINDS[kind] !== true) continue;
      if (typeof row.documentId !== 'string' || row.documentId === '') continue;
      var held = { documentId: row.documentId, nodeId: typeof row.nodeId === 'string' ? row.nodeId : '', kind: kind, direction: row.direction === 'in' ? 'in' : 'out' };
      if (typeof row.state === 'string' && row.state !== '') held.state = row.state;
      out.push(held);
    }
    return out;
  }
  // A REPLY'S FACT ROWS ARE UNTRUSTED IN THE SAME WAY (E1b). The row must name a fact key and a corpus document, and it must
  // say WHY it matched (\`home\` and/or \`citesChunk\`) — a row that claims neither is not a match and would be an INVENTED item.
  // The \`value\` is carried through when the peer sent one (the flag is meant to be actionable in a single read).
  function chunkFactRows(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (row === null || typeof row !== 'object') continue;
      var factKey = typeof row.factKey === 'string' ? row.factKey : '';
      if (factKey === '') continue;
      var home = row.home === true;
      var citesChunk = row.citesChunk === true;
      if (!home && !citesChunk) continue;
      if (typeof row.documentId !== 'string' || row.documentId === '') continue;
      // **A DOCUMENT THIS CORPUS DOES NOT HOLD IS NOT AN IMPACT ITEM.** The peer resolves the fact's home document through its
      // own mirror, so a row naming an unknown id is either stale or malformed — and "this document may need updating" about a
      // document that does not exist here would be an invented target (the links basis has \`broken-link\` for exactly that; a
      // fact has no such claim to make).
      if (find(row.documentId) === null) continue;
      var held = { factKey: factKey, documentId: row.documentId, nodeId: typeof row.nodeId === 'string' ? row.nodeId : '', home: home, citesChunk: citesChunk };
      if (typeof row.value === 'string' && row.value !== '') held.value = row.value;
      out.push(held);
      if (out.length >= CHUNK_FACT_CAP) break;
    }
    return out;
  }
  // ==== PHASE 0 - PREPARE (SPEC-batched-commit 10.2, decided 2026-12-20) =============================================
  // A REFUSED BUNDLE THAT MIRRORS NOTHING TEACHES THE OPERATOR TO RUN A COMMAND WE CAN RUN OURSELVES. So before anything is
  // committed the corpus ASKS the mirror's owner for the bundle's coordinates, on the SAME pair the chunk asks ride (the
  // kind discriminator, one ask per call, no cache), and the answer decides:
  //   . every written item mirrored -> the commit proceeds;
  //   . an item not mirrored -> the MIRROR OWNER runs a BOUNDED sync (document count + stated deadline, both stated HERE so
  //     the corpus's budget is its own) and re-asks ITS MIRROR once; the answer carries the receipt {documents, durationMs,
  //     conflicts} (D-98's conflicts, pre-commit);
  //   . a sync that failed -> cascade-prepare-failed naming the document and the reason, BEFORE anything commits;
  //   . an item still unmirrored, or a BROKEN target (corpus-knowable: the item already says reason:'broken-link') ->
  //     cascade-deferred with the item list (the option-B shape, now reached only when preparation cannot succeed).
  // **ONE BUS ASK PER COMMIT** - the re-ask is the mirror owner's, of its own mirror, so a prepare that syncs and still cannot
  // express the bundle costs the corpus ONE request, and the commit's budget is stated as PREPARE + BATCH.
  var PREPARE_KIND = 'batch-preview';
  var PREPARE_SYNC_MAX_DOCUMENTS = 8;
  var PREPARE_SYNC_DEADLINE_MS = 4000;
  // The ask's own clock: the sync (bounded above) + one mirror read must fit inside it.
  var PREPARE_TIMEOUT_MS = 6000;
  var prepareSeq = 0;
  var preparePending = {};
  // **THE ENGINE LEG (SPEC-batched-commit 10.3's second leg): THE CORPUS ISSUES THE BATCH OVER THE BUS.** After the intent is
  // durable and its own corpus leg has landed, the corpus asks the MIRROR's owner to commit the SAME write set to the engine,
  // on the same pair, with its OWN discriminator (\`batch-commit\`) and its OWN stated clock. The clock is STATED ONCE, here,
  // because this side owns absence (D-57): \`COMMIT_TIMEOUT_MS\` = 12000 ms — longer than the prepare's 6000, because a commit is
  // a batch of up to 100 operations over documents the prepare has already mirrored. A lost answer is \`batch-commit-timeout\`
  // and it is NEVER retried: a retried \`createDocument\` mints a second document silently, so the rule is RE-DERIVE (read the
  // engine, rebuild the write set), and the bundle stays \`committing\` so the act cannot be quietly repeated.
  var COMMIT_KIND = 'batch-commit';
  var COMMIT_TIMEOUT_MS = 12000;
  // **THE ENGINE LEG IS A POLICY BEFORE IT IS A TRANSPORT (B, 2026-12-20).** The shell owns \`workspace.policy\`; the corpus
  // reads it over the bus (the same ask the gnosis module makes) ONLY on the arm that needs it — the prepare answered
  // \`unavailable\` (no mirror owner). With \`engine:'required'\` (the DEFAULT for an absent member) the commit REFUSES
  // \`engine-required\` instead of landing the corpus leg alone; \`'optional'\` keeps the engine-less deployment lawful, and the
  // battery-only override \`PROVIDENT_ALLOW_ENGINE_LESS=1\` makes the engine-less run visible in the run itself.
  // THE MODULE SPELLS ITS OWN NAMESPACED NAME (the bus does not prefix an emit): this is the ask the shell answers.
  var POLICY_REQUEST = 'module:astrographer-corpus.policy-request';
  var POLICY_REPLY = 'module:astrographer-shell.policy-reply';
  var POLICY_ASK_TIMEOUT_MS = 1500;
  var policySeq = 0;
  var policyPending = {};
  // THE OVERRIDE IS READ, NOT IMPLIED: an ABSENT variable and a variable set to anything but \`1\` are both "not overridden".
  function engineLessAllowed() {
    try {
      return typeof process !== 'undefined' && process !== null && process.env && process.env.PROVIDENT_ALLOW_ENGINE_LESS === '1';
    } catch (error) { return false; }
  }
  function policyEngineAsk() {
    policySeq += 1;
    var requestId = 'engine-policy-' + String(policySeq) + '-' + EPOCH;
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        delete policyPending[requestId];
        // NO ANSWER IS NOT A LICENCE: the default stands, and the refusal names the silence.
        resolve({ engine: 'required', answered: false });
      }, POLICY_ASK_TIMEOUT_MS);
      policyPending[requestId] = function (value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete policyPending[requestId];
        resolve(value);
      };
      try {
        ctx.events.emit(POLICY_REQUEST, { requestId: requestId }, { quiet: true });
      } catch (error) {
        settled = true;
        clearTimeout(timer);
        delete policyPending[requestId];
        resolve({ engine: 'required', answered: false });
      }
    });
  }
  try {
    ctx.events.on(POLICY_REPLY, function (event) {
      var data = event && event.data ? event.data : null;
      if (data === null || typeof data !== 'object') return;
      if (typeof data.requestId !== 'string' || data.requestId === '') return;
      var settle = policyPending[data.requestId];
      if (typeof settle !== 'function') return;
      var policy = data.policy !== null && typeof data.policy === 'object' && Object.prototype.toString.call(data.policy) !== '[object Array]' ? data.policy : null;
      // A MALFORMED ANSWER IS THE DEFAULT, not an \`'optional'\`: the shell's shape refuses such a record, so a reply the corpus
      // cannot honour is the same fact as no reply at all.
      settle({ engine: policy !== null && policy.engine === 'optional' ? 'optional' : 'required', answered: true });
    });
  } catch (error) {
    ctx.log('policy', 'engine-policy subscription refused: ' + String(error));
  }
  var commitSeq = 0;
  var commitPending = {};
  function preparePreparedReceipt(value) {
    var held = value !== null && typeof value === 'object' ? value : {};
    var conflicts = Object.prototype.toString.call(held.conflicts) === '[object Array]' ? held.conflicts.slice(0, 20) : [];
    return {
      documents: typeof held.documents === 'number' && isFinite(held.documents) ? held.documents : 0,
      durationMs: typeof held.durationMs === 'number' && isFinite(held.durationMs) ? held.durationMs : 0,
      conflicts: conflicts,
    };
  }
  function prepareAsk(documents) {
    prepareSeq += 1;
    var requestId = 'prepare-' + String(prepareSeq) + '-' + EPOCH;
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        delete preparePending[requestId];
        ctx.log('prepare', 'no answer to ' + requestId + ' inside ' + String(PREPARE_TIMEOUT_MS) + 'ms - answering cascade-prepare-failed (no-reply)');
        resolve({ ok: false, reason: 'no-reply', documentId: '', message: 'the mirror owner did not answer the coordinates ask inside ' + String(PREPARE_TIMEOUT_MS) + 'ms' });
      }, PREPARE_TIMEOUT_MS);
      preparePending[requestId] = function (value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete preparePending[requestId];
        resolve(value);
      };
      try {
        ctx.events.emit(CHUNK_REQUEST, {
          requestId: requestId,
          kind: PREPARE_KIND,
          phase: 'prepare',
          documents: documents,
          // THE BOUND IS THE CORPUS'S, STATED: the mirror owner honours both members and reports what it did.
          sync: { maxDocuments: PREPARE_SYNC_MAX_DOCUMENTS, deadlineMs: PREPARE_SYNC_DEADLINE_MS },
        }, { quiet: true });
      } catch (error) {
        preparePending[requestId]({ ok: false, reason: 'emit-failed', documentId: '', message: String(error) });
      }
    });
  }
  function prepareSettle(data) {
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    var pending = preparePending[requestId];
    if (pending === undefined) return;
    if (data.status !== 'answered') {
      pending({
        ok: false,
        reason: typeof data.reason === 'string' && data.reason !== '' ? data.reason : 'prepare-refused',
        documentId: typeof data.documentId === 'string' ? data.documentId : '',
        message: typeof data.message === 'string' ? data.message : '',
      });
      return;
    }
    var coordinates = [];
    var rows = Object.prototype.toString.call(data.coordinates) === '[object Array]' ? data.coordinates : [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row === null || typeof row !== 'object') continue;
      if (typeof row.documentId !== 'string' || row.documentId === '') continue;
      var entry = { documentId: row.documentId };
      if (typeof row.engineId === 'string' && row.engineId !== '') entry.engineId = row.engineId;
      if (typeof row.baseRevision === 'number' && isFinite(row.baseRevision)) entry.baseRevision = row.baseRevision;
      coordinates.push(entry);
    }
    var unmirrored = [];
    var missing = Object.prototype.toString.call(data.unmirrored) === '[object Array]' ? data.unmirrored : [];
    for (var u = 0; u < missing.length; u++) if (typeof missing[u] === 'string' && missing[u] !== '') unmirrored.push(missing[u]);
    pending({ ok: true, coordinates: coordinates, unmirrored: unmirrored, prepared: preparePreparedReceipt(data.prepared), unavailable: data.unavailable === true });
  }
  // **THE COMMIT ASK (10.3's second leg).** ONE ask, on the pair the prepare and chunk asks ride, naming the documents this
  // commit WROTE (their record, so the engine leg projects the text the corpus just landed rather than a mirror that may not
  // have seen the delta yet) and the \`engineBases\` the intent was made with. The answer is the mirror owner's mapping of the
  // engine's commit body; this side only decides what the RECORD becomes, and it never retries.
  function commitAsk(documents, engineBases) {
    commitSeq += 1;
    var requestId = 'commit-' + String(commitSeq) + '-' + EPOCH;
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        delete commitPending[requestId];
        ctx.log('commit', 'no answer to ' + requestId + ' inside ' + String(COMMIT_TIMEOUT_MS) + 'ms - answering batch-commit-timeout (never retried: rederive)');
        resolve({ ok: false, timedOut: true, reason: 'batch-commit-timeout', message: 'the mirror owner did not answer the commit ask inside ' + String(COMMIT_TIMEOUT_MS) + 'ms' });
      }, COMMIT_TIMEOUT_MS);
      commitPending[requestId] = function (value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete commitPending[requestId];
        resolve(value);
      };
      try {
        ctx.events.emit(CHUNK_REQUEST, {
          requestId: requestId,
          kind: COMMIT_KIND,
          documents: documents,
          engineBases: engineBases,
        }, { quiet: true });
      } catch (error) {
        commitPending[requestId]({ ok: false, reason: 'emit-failed', message: String(error) });
      }
    });
  }
  // THE COMMIT REPLY'S OWN SETTLE: the answer's OWN status/reason ride verbatim (the corpus decides what they mean for the
  // record), and nothing is cached or remembered — a commit is not a fact about NOW, it is an act.
  function commitSettle(data) {
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    var pending = commitPending[requestId];
    if (pending === undefined) return;
    var reason = typeof data.reason === 'string' ? data.reason : '';
    var value = { ok: data.status === 'answered', reason: reason, applied: data.applied === true, message: typeof data.message === 'string' ? data.message : '' };
    if (typeof data.failedOp === 'number') value.failedOp = data.failedOp;
    if (typeof data.failedItem === 'string' && data.failedItem !== '') value.failedItem = data.failedItem;
    if (data.error !== null && typeof data.error === 'object' && typeof data.error.code === 'string') {
      value.engineCode = data.error.code;
      // THE WIRE'S OWN FAILURE MEMBER RIDES THE COMMIT'S ANSWER (\`{failedOp, failedItem?, error, applied}\`): a consumer
      // repairing a commit reads the engine's \`error\`, not a paraphrase of it.
      value.error = { code: data.error.code, message: typeof data.error.message === 'string' ? data.error.message : '' };
    }
    if (data.status === 'answered') {
      // **A REPLY THAT IS NOT A COMMIT RECEIPT IS NOT A LANDED COMMIT** (adversarial pass): the preview's own answer is
      // \`{status:'answered', dryRun:true, results}\` and carries no receipt at all, so believing \`status\` alone would record an
      // EMPTY receipt and mark the bundle \`committed\` for a batch nobody wrote. The marker and both receipt members are required.
      var tokens = Object.prototype.toString.call(data.commitTokens) === '[object Array]' ? data.commitTokens.slice() : null;
      if (data.dryRun !== false || tokens === null || typeof data.cursor !== 'string') {
        pending({ ok: false, reason: 'engine-unavailable', message: 'the mirror owner answered a body that is not a commit receipt (a commit carries \`dryRun:false\` and {commitTokens, cursor}); nothing was recorded, and nothing is retried' });
        return;
      }
      value.commitTokens = tokens;
      value.cursor = data.cursor;
    }
    pending(value);
  }
  function chunkAskFor(requestId) {
    for (var i = 0; i < chunkAsks.length; i++) if (chunkAsks[i].requestId === requestId) return chunkAsks[i];
    return null;
  }
  // ONE ask: a cache HIT answers immediately; otherwise the request goes out quiet and the answer is the reply's, or
  // \`no-reply\` when this half's own clock expires. The id history is BOUNDED but long enough that a late reply from the
  // previous call still correlates (a reply whose id was never issued is ignored — the bus delivers, it does not address).
  function chunkAsk(documentId, nodeId) {
    var cached = chunkCacheGet(documentId, nodeId);
    if (cached !== null) return Promise.resolve({ engineState: 'ok', engineReason: '', neighbours: cached.neighbours, facts: cached.facts, watermark: cached.watermark, cache: 'hit' });
    chunkAskSeq += 1;
    var requestId = 'chunk-' + String(chunkAskSeq) + '-' + EPOCH;
    chunkAsks.push({ requestId: requestId, documentId: documentId, nodeId: nodeId, at: Date.now() });
    while (chunkAsks.length > 16) chunkAsks.shift();
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        delete chunkPending[requestId];
        ctx.log('chunks', 'no reply to ' + requestId + ' inside ' + String(CHUNK_TIMEOUT_MS) + 'ms — answering no-reply');
        resolve({ engineState: 'unavailable', engineReason: 'no-reply', neighbours: [], facts: [], watermark: chunkWatermark, cache: 'miss', timedOut: true, waitedMs: CHUNK_TIMEOUT_MS });
      }, CHUNK_TIMEOUT_MS);
      chunkPending[requestId] = {
        documentId: documentId,
        nodeId: nodeId,
        settle: function (value) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          delete chunkPending[requestId];
          resolve(value);
        },
      };
      try {
        ctx.events.emit(CHUNK_REQUEST, { requestId: requestId, kind: CHUNK_KIND, documentId: documentId, nodeId: nodeId, depth: 1 }, { quiet: true });
      } catch (error) {
        chunkPending[requestId].settle({ engineState: 'unavailable', engineReason: 'emit-failed', neighbours: [], facts: [], watermark: chunkWatermark, cache: 'miss' });
      }
    });
  }
  // THE REPLY'S RECEIVER. Only a CLEAN answer (no reason) moves the watermark and is cached: a refused answer says nothing
  // about the engine's state, so letting it move the epoch would poison entries the engine still stands behind.
  try {
    ctx.events.on(CHUNK_REPLY, function (event) {
      var data = event && event.data ? event.data : null;
      if (data === null || typeof data !== 'object') return;
      if (typeof data.requestId !== 'string' || data.requestId === '') return;
      // **THE DISCRIMINATOR IS READ BEFORE ANYTHING IS BELIEVED (S5).** A reply that does not name this pair's kind is not an
      // answer to a chunk ask: it is ignored WHOLE — no watermark move, no cache put, no pending settle — because the three
      // of them are the three ways a foreign reply could become this cache's truth. The check sits above \`reason === ''\`
      // precisely because that gate is the ONLY thing standing between a reply and the cache.
      var kind = typeof data.kind === 'string' && data.kind !== '' ? data.kind : CHUNK_KIND;
      if (kind === PREPARE_KIND) {
        // 10.2's ask rides this pair, and it is settled BEFORE anything is believed: no watermark move, no cache put, no
        // chunk pending touched. A prepare reply is a coordinate answer, never a chunk neighbourhood.
        prepareSettle(data);
        return;
      }
      // 10.3's ENGINE LEG rides it too, and for the same reason: settled first, believed nowhere else.
      if (kind === COMMIT_KIND) {
        commitSettle(data);
        return;
      }
      if (kind !== CHUNK_KIND) {
        ctx.log('chunks', 'a ' + kind + ' reply arrived on the chunk pair — ignored (no cache put, no watermark move, no settle)');
        return;
      }
      var ask = chunkAskFor(data.requestId);
      if (ask === null) return;
      var reason = typeof data.reason === 'string' ? data.reason : '';
      var watermark = typeof data.watermark === 'string' ? data.watermark : (typeof data.watermark === 'number' ? String(data.watermark) : '');
      var neighbours = chunkNeighbourRows(data.neighbours);
      var facts = chunkFactRows(data.facts);
      if (reason === '') {
        if (watermark !== '') chunkWatermark = watermark;
        chunkCachePut(ask.documentId, ask.nodeId, neighbours, watermark, facts);
      }
      var pending = chunkPending[data.requestId];
      if (pending !== undefined && pending !== null) {
        pending.settle({ engineState: reason === '' ? 'ok' : 'unavailable', engineReason: reason, neighbours: neighbours, facts: facts, watermark: watermark === '' ? chunkWatermark : watermark, cache: 'miss' });
      }
    });
  } catch (error) { ctx.log('chunks', 'reply subscription refused: ' + String(error)); }
  // **A FACT WRITE INVALIDATES THE CACHED REPLIES (E1b, grown by ER2).** The cache is keyed \`(revision, watermark)\`, and
  // neither member moves when a FACT is written — the corpus's revision is its own, and the watermark is the last reply's.
  // This module is the deployment's only fact writer, and \`astrographer-gnosis\` announces each write on its existing quiet
  // \`gnosis-changed\` event (\`{op, value}\`), so the corpus drops every cached entry and the next call ASKS: the write becomes
  // visible at once instead of waiting for an unrelated corpus edit. **ER2 widens the op set from ONE to THREE** (the same
  // event, no new member): \`createFact\` mints a fact, \`updateFact\` can RE-POINT a citation (exactly what a cached reply
  // names) or restate a value, and \`deleteFact\` retires one — all three make a cached reply wrong, and a document edit
  // (\`updateDocument\`) still leaves it alone. (A fact written by a process outside this app is invisible here — the cache
  // is as fresh as the last thing the app observed.)
  var FACT_WRITE_OPS = { createFact: true, updateFact: true, deleteFact: true };
  try {
    ctx.events.on('module:astrographer-gnosis.gnosis-changed', function (event) {
      var data = event && event.data ? event.data : null;
      if (data === null || typeof data !== 'object' || FACT_WRITE_OPS[data.op] !== true) return;
      chunkCache = {};
      chunkCacheOrder = [];
      ctx.log('chunks', 'a fact write (' + data.op + ') — the cached chunk-impact replies are dropped (the next call asks again)');
    });
  } catch (error) { ctx.log('chunks', 'gnosis-changed subscription refused: ' + String(error)); }
  // ---- THE MERGE: ONE ITEM PER DOCUMENT, \`bases\`/\`directions\` UNIONED, the RULED precedence ---------------------------
  // The precedence is the contract's (strongest first): broken-link > blocks-delete > links-to > linked-from > fact-home >
  // fact-citation > crosslinked-by > crosslinks-to > sibling-section > parent-section. \`basis\` names the WINNING reason's
  // basis; \`bases\` tells the whole truth; \`path\`/\`distance\` come from the winner (the chunk neighbourhood and the fact
  // leg are ONE hop, so their path is the root and the implicated document).
  var IMPACT_PRECEDENCE = ['broken-link', 'blocks-delete', 'links-to', 'linked-from', 'fact-home', 'fact-citation', 'crosslinked-by', 'crosslinks-to', 'sibling-section', 'parent-section'];
  function impactRank(reason) {
    for (var i = 0; i < IMPACT_PRECEDENCE.length; i++) if (IMPACT_PRECEDENCE[i] === reason) return i;
    return IMPACT_PRECEDENCE.length;
  }
  function chunkReasonOf(kind, direction) {
    if (kind === 'NextSection') return 'sibling-section';
    if (kind === 'DocChild') return 'parent-section';
    if (direction === 'in') return 'crosslinked-by';
    return 'crosslinks-to';
  }
  // A \`#pre/<n>\` id is POSITIONAL (the shared splitter's documented unstable case): a mid-document delete slides it, so a
  // caller is warned to re-check before trusting this item. The heading path is the corpus's OWN ledger — the reply carries
  // ids, and the ledger is what says whether an id is positional.
  function chunkUnstable(documentId, nodeId) {
    var doc = find(documentId);
    if (doc === null) return false;
    var held = Object.prototype.toString.call(doc.chunks) === '[object Array]' ? doc.chunks : [];
    for (var i = 0; i < held.length; i++) {
      if (held[i] === null || held[i].chunkId !== nodeId) continue;
      var path = Object.prototype.toString.call(held[i].headingPath) === '[object Array]' ? held[i].headingPath : [];
      return path.length > 0 && String(path[0]).indexOf('#pre/') === 0;
    }
    return false;
  }
  function impactChunkRows(neighbours, rootId, rootNodeId) {
    var rows = [];
    var seen = {};
    var rootUnstable = chunkUnstable(rootId, rootNodeId);
    for (var i = 0; i < neighbours.length; i++) {
      var held = neighbours[i];
      var reason = chunkReasonOf(held.kind, held.direction);
      var key = held.documentId + '|' + reason;
      if (seen[key] === true) continue;
      seen[key] = true;
      rows.push({
        documentId: held.documentId,
        reason: reason,
        direction: held.direction,
        kind: held.kind,
        unstable: chunkUnstable(held.documentId, held.nodeId) || (held.documentId === rootId && rootUnstable),
        path: held.documentId === rootId ? [rootId] : [rootId, held.documentId],
      });
    }
    return rows;
  }
  // A FACT IS NOT A DIRECTION: an item implicated by a fact carries no \`out\`/\`in\` (it is grounded in, or homed at, the
  // asked chunk), so \`directions\` stays the LINK/CHUNK union and \`basis:'fact'\` + the attached facts say the rest. The row's
  // reason is \`fact-home\` when the fact LIVES in the asked node (its own text changed) and \`fact-citation\` when it is
  // GROUNDED in it (its grounding changed) — \`fact-home\` first, per the ruled precedence.
  function impactFactRows(facts, rootId) {
    var rows = [];
    for (var i = 0; i < facts.length; i++) {
      var fact = facts[i];
      rows.push({
        documentId: fact.documentId,
        reason: fact.home === true ? 'fact-home' : 'fact-citation',
        basis: 'fact',
        path: fact.documentId === rootId ? [rootId] : [rootId, fact.documentId],
        fact: fact,
      });
    }
    return rows;
  }
  function impactMerge(linkItems, chunkRows, factRows, rootId) {
    var slots = {};
    var order = [];
    function slotOf(documentId) {
      if (slots[documentId] !== undefined) return slots[documentId];
      var record = find(documentId);
      var held = {
        documentId: documentId,
        title: record ? String(record.title || documentId) : documentId,
        reason: '',
        basis: 'link',
        bases: [],
        distance: 1,
        path: [rootId, documentId],
        directions: [],
        broken: false,
        resolved: record !== null,
        candidates: [],
      };
      slots[documentId] = held;
      order.push(held);
      return held;
    }
    var i;
    for (i = 0; i < linkItems.length; i++) {
      var link = linkItems[i];
      var linkSlot = slotOf(link.documentId);
      if (linkSlot.bases.indexOf('link') < 0) linkSlot.bases.push('link');
      if (link.broken === true) linkSlot.broken = true;
      for (var d = 0; d < link.directions.length; d++) if (linkSlot.directions.indexOf(link.directions[d]) < 0) linkSlot.directions.push(link.directions[d]);
      linkSlot.candidates.push({ reason: link.reason, basis: 'link', distance: link.distance, path: link.path });
    }
    for (i = 0; i < chunkRows.length; i++) {
      var row = chunkRows[i];
      var chunkSlot = slotOf(row.documentId);
      if (chunkSlot.bases.indexOf('chunk') < 0) chunkSlot.bases.push('chunk');
      if (chunkSlot.directions.indexOf(row.direction) < 0) chunkSlot.directions.push(row.direction);
      if (row.unstable === true) chunkSlot.unstable = true;
      chunkSlot.candidates.push({ reason: row.reason, basis: 'chunk', distance: 1, path: row.path });
    }
    for (i = 0; i < factRows.length; i++) {
      var factRow = factRows[i];
      var factSlot = slotOf(factRow.documentId);
      if (factSlot.bases.indexOf('fact') < 0) factSlot.bases.push('fact');
      // **THE ITEM CARRIES ITS FACT EVIDENCE** (the same principle as the bundle's eight members): a bare reason word
      // cannot say WHICH fact made this document a target. The rows are the peer's own, already filtered and bounded.
      if (!Array.isArray(factSlot.facts)) factSlot.facts = [];
      var known = false;
      for (var f = 0; f < factSlot.facts.length; f++) if (factSlot.facts[f].factKey === factRow.fact.factKey) { known = true; break; }
      if (!known) factSlot.facts.push(factRow.fact);
      factSlot.candidates.push({ reason: factRow.reason, basis: 'fact', distance: 1, path: factRow.path });
    }
    for (i = 0; i < order.length; i++) {
      var entry = order[i];
      var best = entry.candidates[0];
      for (var c = 1; c < entry.candidates.length; c++) if (impactRank(entry.candidates[c].reason) < impactRank(best.reason)) best = entry.candidates[c];
      entry.reason = best.reason;
      entry.basis = best.basis;
      entry.distance = best.distance;
      entry.path = best.path;
      delete entry.candidates;
      var directions = [];
      if (entry.directions.indexOf('out') >= 0) directions.push('out');
      if (entry.directions.indexOf('in') >= 0) directions.push('in');
      entry.directions = directions;
      if (entry.unstable !== true) delete entry.unstable;
    }
    return order;
  }
  function impactCounts(items) {
    var counts = { documents: items.length, out: 0, in: 0, broken: 0, chunkBasis: 0, crosslinkedBy: 0, crosslinksTo: 0, siblingSection: 0, parentSection: 0, factHome: 0, factCitation: 0 };
    for (var i = 0; i < items.length; i++) {
      if (items[i].directions.indexOf('out') >= 0) counts.out += 1;
      if (items[i].directions.indexOf('in') >= 0) counts.in += 1;
      if (items[i].bases !== undefined && items[i].bases.indexOf('chunk') >= 0) counts.chunkBasis += 1;
      if (items[i].reason === 'broken-link') counts.broken += 1;
      if (items[i].reason === 'crosslinked-by') counts.crosslinkedBy += 1;
      if (items[i].reason === 'crosslinks-to') counts.crosslinksTo += 1;
      if (items[i].reason === 'sibling-section') counts.siblingSection += 1;
      if (items[i].reason === 'parent-section') counts.parentSection += 1;
      if (items[i].reason === 'fact-home') counts.factHome += 1;
      if (items[i].reason === 'fact-citation') counts.factCitation += 1;
    }
    return counts;
  }
  // **THE EVENT'S VIEW OF AN IMPACT (C5)**: the \`impact\` member is the PANE's input and the GRAPH VIEW's marker input, not
  // a durable record — so it rides the SAME projection principle as \`bundleView\` (a bundle's items carry fact KEYS, never
  // fact rows): documentId/title/reason/basis/distance/directions, the pane's \`bases\`, \`unstable\`, and the fact KEYS an
  // item was derived from. **IT CARRIES THE WHOLE BOUNDED SET (≤ IMPACT_CAP), not the pane's first 12**: the pane paints 12
  // rows of its own accord, while the graph view marks every implicated document it can paint, and a member that silently
  // stopped at 12 would make "every implicated document is marked" false with nothing on the wire saying so. \`counts\` and
  // \`truncated\` say what the answer said.
  function impactViewItems(items) {
    var rows = [];
    for (var i = 0; i < items.length; i++) {
      var held = items[i];
      if (held === null || typeof held !== 'object' || typeof held.documentId !== 'string') continue;
      var row = {
        documentId: held.documentId,
        title: String(held.title || held.documentId),
        reason: String(held.reason || ''),
        basis: held.basis === 'chunk' || held.basis === 'fact' ? held.basis : 'link',
        distance: typeof held.distance === 'number' ? held.distance : 1,
        directions: Object.prototype.toString.call(held.directions) === '[object Array]' ? held.directions.slice() : [],
      };
      if (Object.prototype.toString.call(held.bases) === '[object Array]' && held.bases.length > 0) row.bases = held.bases.slice();
      if (held.unstable === true) row.unstable = true;
      if (Object.prototype.toString.call(held.facts) === '[object Array]' && held.facts.length > 0) {
        row.facts = [];
        for (var f = 0; f < held.facts.length; f++) {
          var key = held.facts[f] && typeof held.facts[f].factKey === 'string' ? held.facts[f].factKey : '';
          if (key !== '') row.facts.push(key);
        }
      }
      rows.push(row);
    }
    return rows;
  }
  ctx.tool('rag_impact', function (args) {
    // The impact's own refusal list names corpus-loading (the spec's §1.1), so this READ is gated against the seed too.
    if (corpusState === 'loading') return { status: 'refused', reason: 'corpus-loading' };
    var basisRefusal = impactBasisRefusal(args);
    if (basisRefusal !== null) return basisRefusal;
    var parsed = impactArguments(args);
    if (parsed.refusal !== undefined) return parsed.refusal;
    var bases = impactBases(args);
    var chunksAsked = bases.indexOf('chunks') >= 0;
    var factsAsked = bases.indexOf('facts') >= 0;
    var engineAsked = chunksAsked || factsAsked;
    var linkItems = bases.indexOf('links') >= 0 ? impactWalk(parsed.documentId, parsed.depth, parsed.intent) : [];
    function answered(read) {
      var items = engineAsked
        ? impactMerge(
          linkItems,
          chunksAsked ? impactChunkRows(read.neighbours, parsed.documentId, parsed.nodeId) : [],
          factsAsked ? impactFactRows(read.facts, parsed.documentId) : [],
          parsed.documentId)
        : linkItems;
      var truncated = items.length > IMPACT_CAP;
      var bounded = truncated ? items.slice(0, IMPACT_CAP) : items;
      var counts = impactCounts(bounded);
      var answer = {
        status: 'answered',
        documentId: parsed.documentId,
        title: parsed.doc.title,
        basis: bases,
        depth: parsed.depth,
        intent: parsed.intent,
        nodeId: parsed.nodeId,
        revision: revision,
        epoch: EPOCH,
        items: bounded,
        counts: counts,
        truncated: truncated,
      };
      // THE ENGINE'S OWN RECEIPT IS ON THE ANSWER whenever an engine-asked basis was named: a caller that gets zero chunk OR
      // fact items must be able to tell "nothing is there" from "the engine could not answer".
      if (engineAsked) {
        answer.engineState = read.engineState;
        answer.engineReason = read.engineReason;
        answer.cache = read.cache;
        answer.watermark = read.watermark;
      }
      // The answer RIDES the existing corpus-changed as an extra member (no new event name); the pane paints ≤12 rows and
      // names a degraded engine beside the title (never silently partial). **C5 widens the member to the WHOLE bounded set**
      // (\`impactViewItems\`: the graph view marks every implicated document, and \`counts\`/\`truncated\` say what was left out).
      emitChanged({ impact: {
        documentId: parsed.documentId,
        title: parsed.doc.title,
        intent: parsed.intent,
        depth: parsed.depth,
        revision: revision,
        engineState: engineAsked ? read.engineState : '',
        items: impactViewItems(bounded),
        counts: counts,
        truncated: truncated,
      } });
      return answer;
    }
    if (!engineAsked) return answered({ engineState: 'ok', engineReason: '', cache: 'miss', watermark: chunkWatermark, neighbours: [], facts: [] });
    return chunkAsk(parsed.documentId, parsed.nodeId).then(answered);
  });

  // ==== SLICE 0 — THE cascades BUNDLES AND THEIR TOOLS (SPEC-impact-cascade §1.2) =================================
  // A bundle is a RECORD in the module's OWN storage root (\`cascades.json\`, beside \`corpus.json\`); its pre-images are ONLY
  // the bundle's own items (never all()), and the commit's order is: gates → pre-images → one in-memory apply → the awaited
  // durability receipt → committed → ONE journal entry. Rollback restores the pre-images and never the whole corpus.
  //
  // **D-79 (2026-12-16) — WHY THE RECORD IS A STORAGE FILE AND NOT A FAMILY ROOT (measured, not assumed).**
  // \`ctx.store.write(['cascades'], 'file', {…})\` is answered \`ValueRefusedAtBoundary\` — *"'null' is not a value the JavaScript
  // crossing admits … the value at member 'bundles'/'cs-1'/'preImages' … is null"* — because every OPEN bundle carries
  // \`preImages: null\`. The family-root write therefore never landed and \`persistCascades\` swallowed the thrown refusal
  // (\`cascades record write threw: [object Object]\`, 8× a run), leaving bundles activation-local. The family's OWN door is
  // the RENDERER's store (a realm root), which this module's MAIN half cannot reach at activation — \`cascade_get\` runs here,
  // and a boot read cannot wait for an armed window. So the record is \`cascades.json\` written through \`ctx.storage('corpus')\`
  // with the SAME awaited-receipt corridor \`commitDurable\` already uses (F1), and the \`cascades\` family is reduced to the one
  // claim it can keep: a module-only root whose AGENT write answers \`read-only\` (see \`capabilities.families\`).
  var CASCADES_FILE = 'cascades.json';
  var cascadeRecord = { version: 1, seq: 0, bundles: {} };
  var cascadesState = 'loading';
  var cascadesLoaded = Promise.resolve();
  function cascadesPayload() {
    return JSON.stringify({ version: 1, seq: cascadeRecord.seq, bundles: cascadeRecord.bundles });
  }
  // **THE STORED RECORD IS VALIDATED, NEVER TRUSTED.** A malformed record logs its reason and starts the activation EMPTY
  // (an operator's profile is never thrown out of the module), and the id sequence never goes BACKWARDS behind the ids the
  // record carries: a restore that minted \`cs-1\` again would overwrite a durable bundle.
  function adoptCascades(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (error) { return { ok: false, reason: 'not-json' }; }
    if (parsed === null || typeof parsed !== 'object' || Object.prototype.toString.call(parsed) === '[object Array]') return { ok: false, reason: 'not-an-envelope' };
    if (parsed.version !== undefined && parsed.version !== 1) return { ok: false, reason: 'version-unknown: ' + String(parsed.version) };
    if (typeof parsed.seq !== 'number' || !isFinite(parsed.seq) || parsed.seq < 0) return { ok: false, reason: 'seq-invalid' };
    var bundles = parsed.bundles;
    if (bundles === null || typeof bundles !== 'object' || Object.prototype.toString.call(bundles) === '[object Array]') return { ok: false, reason: 'bundles-invalid' };
    var keys = Object.keys(bundles);
    var floor = Math.floor(parsed.seq);
    for (var i = 0; i < keys.length; i++) {
      var held = bundles[keys[i]];
      if (held === null || typeof held !== 'object' || Object.prototype.toString.call(held) === '[object Array]') return { ok: false, reason: 'bundle-not-an-object: ' + keys[i] };
      if (typeof held.id !== 'string' || held.id !== keys[i]) return { ok: false, reason: 'bundle-id-mismatch: ' + keys[i] };
      if (typeof held.epoch !== 'string' || typeof held.state !== 'string') return { ok: false, reason: 'bundle-fields-missing: ' + keys[i] };
      if (Object.prototype.toString.call(held.items) !== '[object Array]') return { ok: false, reason: 'bundle-items-missing: ' + keys[i] };
      // **THE INTENT IS OPTIONAL AND VALIDATED WHEN PRESENT** (10.3): a record from an activation that died mid-commit carries
      // it, and a malformed one must not be adopted as if it named an act. A bundle's \`intent\` (the 'edit'/'delete' STRING) is
      // a different member and is untouched by this rule.
      if (held.commitIntent !== undefined && held.commitIntent !== null) {
        var heldIntent = held.commitIntent;
        if (typeof heldIntent !== 'object' || Object.prototype.toString.call(heldIntent) === '[object Array]') return { ok: false, reason: 'bundle-commit-intent-malformed: ' + keys[i] };
        if (typeof heldIntent.at !== 'number' || !isFinite(heldIntent.at)) return { ok: false, reason: 'bundle-commit-intent-malformed: ' + keys[i] };
        if (Object.prototype.toString.call(heldIntent.operations) !== '[object Array]') return { ok: false, reason: 'bundle-commit-intent-malformed: ' + keys[i] };
      }
      var numbered = /^cs-(\\d+)$/.exec(held.id);
      if (numbered !== null && Number(numbered[1]) > floor) floor = Number(numbered[1]);
    }
    cascadeRecord = { version: 1, seq: floor, bundles: bundles };
    return { ok: true };
  }
  function loadCascades() {
    var answer;
    try { answer = store.read(CASCADES_FILE); }
    catch (error) {
      cascadesState = 'in-memory';
      ctx.log('cascades', 'storage read refused — starting empty: ' + String(error && error.message ? error.message : error));
      return;
    }
    cascadesLoaded = Promise.resolve(answer).then(function (settled) {
      if (!settled || settled.status !== 'answered') {
        cascadesState = 'in-memory';
        ctx.log('cascades', 'storage read refused — starting empty: ' + hostReasonOf(settled));
        return;
      }
      var text = typeof settled.text === 'string' ? settled.text : '';
      // No record yet: the empty table IS this activation's record, and the first bundle write creates the file.
      if (text === '') { cascadesState = 'ready'; return; }
      var adopted = adoptCascades(text);
      if (!adopted.ok) {
        cascadesState = 'in-memory';
        ctx.log('cascades', 'stored record malformed — starting empty: ' + adopted.reason);
        return;
      }
      cascadesState = 'ready';
      ctx.log('cascades', 'durable record loaded', String(Object.keys(cascadeRecord.bundles).length) + ' bundle(s) seq ' + String(cascadeRecord.seq));
    }, function (error) {
      cascadesState = 'in-memory';
      ctx.log('cascades', 'storage unavailable — starting empty', String(error));
    });
  }
  // **F1 FOR THE BUNDLES (D-79): THE WRITE ANSWERS A RECEIPT — \`{ok, bytes, at}\` or \`{ok:false, reason, hostReason, at}\` —
  // AND A REFUSAL IS NEVER SWALLOWED.** The host's storage door answers a RESOLVED refusal (D-74), so the answer is CHECKED
  // and named on the tool that caused it. **ONE WRITE AT A TIME, IN CALL ORDER**: each payload is a full snapshot of the
  // table at the call, so a slow door that landed two writes out of order would leave the OLDER snapshot on disk; the queue
  // makes the last call's snapshot the last bytes.
  var cascadeWriteQueue = Promise.resolve();
  function refuseCascades(hostReasonText) {
    ctx.log('cascades', 'record write refused: ' + hostReasonText);
    return { ok: false, reason: 'cascade-record-failed', hostReason: hostReasonText, at: Date.now() };
  }
  function persistCascades() {
    var text;
    try { text = cascadesPayload(); }
    catch (error) { return Promise.resolve(refuseCascades('serialize-failed: ' + String(error))); }
    function write() {
      var answer;
      try { answer = store.write(CASCADES_FILE, text); }
      catch (error) { return Promise.resolve(refuseCascades(String(error && error.message ? error.message : error))); }
      return Promise.resolve(answer).then(function (settled) {
        if (!settled || settled.status !== 'answered') return refuseCascades(hostReasonOf(settled));
        var bytes = typeof settled.bytes === 'number' && isFinite(settled.bytes) ? settled.bytes : text.length;
        if (cascadesState === 'loading') cascadesState = 'ready';
        return { ok: true, bytes: bytes, at: Date.now() };
      }, function (error) { return refuseCascades(String(error && error.message ? error.message : error)); });
    }
    var run = cascadeWriteQueue.then(write, write);
    cascadeWriteQueue = run.then(function () { return null; }, function () { return null; });
    return run;
  }
  // The record's own readiness gate: no cascade tool reads or writes the table before the boot read SETTLES — a create in
  // that window would mint \`cs-1\` over a record the read is about to adopt.
  function whenCascadesLoaded(run) {
    if (cascadesState !== 'loading') return run();
    return cascadesLoaded.then(run);
  }
  function bundleOf(args) {
    var id = args && typeof args.cascadeId === 'string' ? args.cascadeId : '';
    if (id === '') return null;
    // AN INHERITED KEY IS NEVER A BUNDLE: \`bundles['__proto__']\` answers Object.prototype on a lookup that trusts the
    // prototype chain, so the record is asked for an OWN key only.
    if (!Object.prototype.hasOwnProperty.call(cascadeRecord.bundles, id)) return null;
    var held = cascadeRecord.bundles[id];
    return held !== undefined && held !== null ? held : null;
  }
  function bundleHasItem(bundle, documentId) {
    var items = bundle && Object.prototype.toString.call(bundle.items) === '[object Array]' ? bundle.items : [];
    for (var i = 0; i < items.length; i++) if (items[i] && items[i].documentId === documentId) return true;
    return false;
  }
  // THE ITEM ITSELF (the bundle's per-document row), so a rule can read its \`state\` without re-implementing the lookup.
  function itemOf(bundle, documentId) {
    var items = bundle && Object.prototype.toString.call(bundle.items) === '[object Array]' ? bundle.items : [];
    for (var i = 0; i < items.length; i++) if (items[i] && items[i].documentId === documentId) return items[i];
    return null;
  }
  function bundleBytes(bundle) {
    var items = bundle && Object.prototype.toString.call(bundle.items) === '[object Array]' ? bundle.items : [];
    var pre = {};
    for (var i = 0; i < items.length; i++) {
      var record = items[i] ? find(items[i].documentId) : null;
      if (record !== null) pre[items[i].documentId] = record;
    }
    return JSON.stringify(pre).length;
  }
  // **THE EVENT'S ITEM PROJECTION (C5)**: the bundle RECORD keeps its eight members (it is the durable review artifact,
  // read by \`cascade_get\` days later); the EVENT carries only what a painting reader needs — the document, its title, the
  // word, the basis and the item's state (+ the fact KEYS). Dropping \`distance\`/\`directions\`/\`path\` is not a loss of
  // evidence (that lives in the record) and it is not decoration either: **the broker journal PROJECTS each record's \`data\`
  // at 2048 bytes and answers \`"[over-cap]"\` past it**, so a member that carried the whole eight-member items would make the
  // commit's delta unreadable on that surface. MEASURED: the commit row this projection restores was \`"[over-cap]"\` with the
  // wider items and reads its \`changed\` pair again (verify: "a two-write commit emits exactly ONE corpus-changed delta").
  function bundleViewItems(items) {
    var rows = [];
    for (var i = 0; i < items.length; i++) {
      var held = items[i];
      if (held === null || typeof held !== 'object' || typeof held.documentId !== 'string') continue;
      var row = {
        documentId: held.documentId,
        title: String(held.title || held.documentId),
        reason: String(held.reason || ''),
        basis: held.basis === 'chunk' || held.basis === 'fact' ? held.basis : 'link',
        state: String(held.state || 'pending'),
      };
      if (Object.prototype.toString.call(held.facts) === '[object Array]' && held.facts.length > 0) row.facts = held.facts.slice();
      rows.push(row);
    }
    return rows;
  }
  // THE EVENT'S VIEW OF A BUNDLE: bounded (the pane paints ≤12 rows), never the pre-images (they are a durable record).
  // **C5 ADDS THE THREE MEMBERS THE MARKER READS**: \`counts.items\` (the bundle's full size), \`truncated\` (whether THIS view
  // was cut — a bundle is bounded at CASCADE_ITEM_CAP by construction, so a record read back from disk is the only way the
  // view can be short, and the reader must be told rather than guess), and \`engineState\`/\`engineReason\` when the create
  // recorded them (M4: a bundle computed against a dead engine is legible days later). The item set is the WHOLE bundle
  // (≤50 items), because the graph view marks each implicated document and the pre-images are the only thing withheld.
  function bundleView(bundle) {
    if (bundle === null) return null;
    var items = Object.prototype.toString.call(bundle.items) === '[object Array]' ? bundle.items : [];
    var projected = bundleViewItems(items);
    var shown = projected.length > CASCADE_VIEW_ITEMS ? projected.slice(0, CASCADE_VIEW_ITEMS) : projected;
    var view = {
      id: bundle.id,
      rootDocumentId: bundle.rootDocumentId,
      state: bundle.state,
      revision: bundle.revision,
      epoch: bundle.epoch,
      commitRevision: bundle.commitRevision,
      itemCount: items.length,
      counts: { items: items.length },
      truncated: shown.length < projected.length,
      externalPending: bundle.externalPending,
      // **A BUNDLE FROM ANOTHER ACTIVATION IS VISIBLE, NOT ABSENT (D-79 clause 3)**: the EPOCH rule still refuses its
      // rollback, but \`cascade_list\` names it and says WHY it cannot be rolled back (\`stale:true\`) instead of hiding it.
      stale: bundle.epoch !== EPOCH,
      // **THE MARKER'S WINDOW IS THE WHOLE BUNDLE, the pane slices for itself** (it loops its own 12-row bound): the graph
      // marks every implicated document, so a member cut at 12 would leave marks silently missing.
      items: shown,
    };
    if (bundle.engineState === 'ok' || bundle.engineState === 'unavailable') view.engineState = bundle.engineState;
    if (typeof bundle.engineReason === 'string' && bundle.engineReason !== '') view.engineReason = bundle.engineReason;
    return view;
  }
  function cloneRecord(record) {
    return JSON.parse(JSON.stringify(record));
  }
  // ONE WRITE'S OPS, in the batch vocabulary (a cascade write and an edit_batch op land through ONE path).
  function cascadeWriteOps(write) {
    var ops = [];
    if (write === null || typeof write !== 'object') return ops;
    if (write.body !== undefined) ops.push({ op: 'setContent', documentId: write.documentId, body: write.body });
    if (write.links !== undefined) ops.push({ op: 'setLinks', documentId: write.documentId, links: write.links });
    if (write.tags !== undefined) ops.push({ op: 'setTags', documentId: write.documentId, tags: write.tags });
    if (ops.length === 0) ops.push({ op: 'setContent', documentId: write.documentId });
    return ops;
  }
  function cascadeCreate(args) {
    var gate = gateForMutation('cascade_create');
    if (gate !== null) return gate;
    // **THE BUNDLE TAKES THE SAME BASIS AS THE IMPACT ANSWER** (C3): a chunk-derived item is still a DOCUMENT in the bundle
    // (the bundle stays per-document), and the bundle RECORDS the engine's state, so a cascade computed against a dead
    // engine is legible as partial days later (the review's M4).
    var basisRefusal = impactBasisRefusal(args);
    if (basisRefusal !== null) return basisRefusal;
    var parsed = impactArguments(args);
    if (parsed.refusal !== undefined) return parsed.refusal;
    var bases = impactBases(args);
    var chunksAsked = bases.indexOf('chunks') >= 0;
    var factsAsked = bases.indexOf('facts') >= 0;
    var engineAsked = chunksAsked || factsAsked;
    var linkItems = bases.indexOf('links') >= 0 ? impactWalk(parsed.documentId, parsed.depth, parsed.intent) : [];
    function created(read) {
      var merged = engineAsked
        ? impactMerge(
          linkItems,
          chunksAsked ? impactChunkRows(read.neighbours, parsed.documentId, parsed.nodeId) : [],
          factsAsked ? impactFactRows(read.facts, parsed.documentId) : [],
          parsed.documentId)
        : linkItems;
      // **THE ROOT IS NEVER AN ITEM** (the Slice 0 ruling, unchanged): a chunk neighbour inside the root's OWN document (a
      // sibling section) — or a fact homed in it — makes the ROOT an impact item, and a bundle of one document's sections is
      // not a cascade.
      var items = [];
      for (var m = 0; m < merged.length; m++) if (merged[m].documentId !== parsed.documentId) items.push(merged[m]);
      if (items.length > CASCADE_ITEM_CAP) {
        return { status: 'refused', reason: 'cascade-too-large', items: items.length, bound: CASCADE_ITEM_CAP };
      }
      cascadeRecord.seq += 1;
      var bundle = {
        id: 'cs-' + String(cascadeRecord.seq),
        rootDocumentId: parsed.documentId,
        createdAt: Date.now(),
        revision: revision,
        epoch: EPOCH,
        state: 'open',
        depth: parsed.depth,
        intent: parsed.intent,
        basis: bases,
        items: [],
        preImages: null,
        commitRevision: null,
        externalPending: 0,
      };
      if (engineAsked) {
        bundle.engineState = read.engineState;
        bundle.engineReason = read.engineReason;
      }
      for (var i = 0; i < items.length; i++) {
        // **THE EIGHT-MEMBER ITEM (SPEC-impact-cascade §1.2, amended 2026-12-16)**: directions and path are COPIED from
        // the impact item this bundle was created from. A cascade is a durable REVIEW artifact read by cascade_get long
        // after the impact answer is gone, and a bare reason cannot defend why a document was in the set.
        // **E1b adds ONE OPTIONAL member for a fact-derived item: \`facts\` — the fact KEYS behind it** (the same evidence
        // principle; a durable review artifact that says only "fact-citation" cannot say which fact). It is ABSENT on every
        // other item, so the eight members stand unchanged.
        var held = { documentId: items[i].documentId, title: items[i].title, reason: items[i].reason, basis: items[i].basis, distance: items[i].distance, directions: items[i].directions, path: items[i].path, state: 'pending' };
        if (Array.isArray(items[i].facts) && items[i].facts.length > 0) {
          held.facts = [];
          for (var k = 0; k < items[i].facts.length; k++) held.facts.push(items[i].facts[k].factKey);
        }
        bundle.items.push(held);
      }
      var bytes = bundleBytes(bundle);
      if (bytes > CASCADE_BYTE_CAP) {
        cascadeRecord.seq -= 1;
        return { status: 'refused', reason: 'cascade-too-large', bytes: bytes, bound: CASCADE_BYTE_CAP, items: bundle.items.length };
      }
      cascadeRecord.bundles[bundle.id] = bundle;
      // **A REFUSED RECORD WRITE IS ANSWERED BY NAME (D-79)** and the bundle STAYS IN MEMORY: the failure is not silent,
      // the pane paints it, and this activation's \`cascade_get\` still reads what the create made.
      return persistCascades().then(function (receipt) {
        emitChanged({ cascade: bundleView(bundle) });
        if (!receipt.ok) return { status: 'refused', reason: 'cascade-record-failed', hostReason: receipt.hostReason, cascade: bundle, recordWrite: receipt };
        return { status: 'created', cascade: bundle, recordWrite: receipt };
      });
    }
    if (!engineAsked) return created({ engineState: 'ok', engineReason: '', neighbours: [], facts: [] });
    return chunkAsk(parsed.documentId, parsed.nodeId).then(created);
  }
  ctx.tool('cascade_create', function (args) { return whenCascadesLoaded(function () { return cascadeCreate(args); }); });
  ctx.tool('cascade_add', function (args) {
    return whenCascadesLoaded(function () {
      var gate = gateForMutation('cascade_add');
      if (gate !== null) return gate;
      var bundle = bundleOf(args);
      if (bundle === null) return { status: 'refused', reason: 'cascade-unknown' };
      if (bundle.state !== 'open') return { status: 'refused', reason: 'cascade-not-open', state: bundle.state };
    // **AN ACT ALREADY IN FLIGHT IS NOT STARTED TWICE (adversarial pass).** The \`committing\` state and the intent are written
    // AFTER the prepare ask, so for up to the prepare's own clock (6000 ms) a bundle still reads \`open\` with no intent — and a
    // double press, a retrying agent or two concurrent calls would then BOTH prepare, BOTH apply, BOTH write an intent (the
    // second overwriting the first) and BOTH send a batch at the same base revision. Nothing marks that window on the record —
    // it is this activation's own bookkeeping, and it is the only thing that can: \`corpus-busy\` is the word this module already
    // uses for "another write of mine is in flight".
    if (commitInFlight[bundle.id] === true) {
      return { status: 'refused', reason: 'corpus-busy', cascadeId: bundle.id, state: bundle.state, message: 'another commit of this bundle is still in flight (its preparation may be waiting on the mirror owner): a second act over the same intent is never started' };
    }
      var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
      if (documentId === '' || find(documentId) === null) return { status: 'refused', reason: 'document-unknown', documentId: documentId };
      if (bundleHasItem(bundle, documentId)) return { status: 'refused', reason: 'cascade-duplicate', documentId: documentId };
      if (bundle.items.length + 1 > CASCADE_ITEM_CAP) return { status: 'refused', reason: 'cascade-too-large', items: bundle.items.length + 1, bound: CASCADE_ITEM_CAP };
      var record = find(documentId);
      // A MANUAL add has no impact answer behind it, so it states that plainly: directions:['manual'] (the only value
      // outside the impact's out/in vocabulary) and a two-hop path from the bundle's root to the added document.
      bundle.items.push({ documentId: documentId, title: String(record.title || documentId), reason: 'added', basis: 'link', distance: 1, directions: ['manual'], path: [bundle.rootDocumentId, documentId], state: 'pending' });
      var bytes = bundleBytes(bundle);
      if (bytes > CASCADE_BYTE_CAP) {
        bundle.items.pop();
        return { status: 'refused', reason: 'cascade-too-large', bytes: bytes, bound: CASCADE_BYTE_CAP };
      }
      return persistCascades().then(function (receipt) {
        emitChanged({ cascade: bundleView(bundle) });
        if (!receipt.ok) return { status: 'refused', reason: 'cascade-record-failed', hostReason: receipt.hostReason, cascade: bundle, recordWrite: receipt };
        return { status: 'added', cascade: bundle, recordWrite: receipt };
      });
    });
  });
  ctx.tool('cascade_remove', function (args) {
    return whenCascadesLoaded(function () {
      var gate = gateForMutation('cascade_remove');
      if (gate !== null) return gate;
      var bundle = bundleOf(args);
      if (bundle === null) return { status: 'refused', reason: 'cascade-unknown' };
      var documentId = args && typeof args.documentId === 'string' ? args.documentId : '';
      var kept = [];
      var removed = false;
      for (var i = 0; i < bundle.items.length; i++) {
        if (bundle.items[i].documentId === documentId) { removed = true; continue; }
        kept.push(bundle.items[i]);
      }
      if (!removed) return { status: 'refused', reason: 'cascade-item-unknown', documentId: documentId };
      bundle.items = kept;
      return persistCascades().then(function (receipt) {
        emitChanged({ cascade: bundleView(bundle) });
        if (!receipt.ok) return { status: 'refused', reason: 'cascade-record-failed', hostReason: receipt.hostReason, cascade: bundle, recordWrite: receipt };
        return { status: 'removed', documentId: documentId, cascade: bundle, recordWrite: receipt };
      });
    });
  });
  ctx.tool('cascade_get', function (args) {
    return whenCascadesLoaded(function () {
      var bundle = bundleOf(args);
      if (bundle === null) return { status: 'refused', reason: 'cascade-unknown' };
      // **"STARTED, UNCONFIRMED" (10.3).** A \`committing\` bundle is NAMEABLE across a relaunch and says what it is: the
      // intent is on the record, the corpus leg may or may not have landed, and the engine leg may not have run - so the
      // reader is told how far it got instead of being left to infer it from a state word alone.
      // **AN \`open\` BUNDLE THAT STILL CARRIES AN INTENT IS NAMED TOO (adversarial pass).** The \`applied:false\` arm re-marks the
      // bundle \`open\` while the intent stands, so a reader that only annotated \`committing\` showed an ordinary open bundle whose
      // Commit press the tool would always refuse (cascade-committing). The note says which it is; the intent is still not
      // re-snapshotted.
      if (bundle.state === 'open' && bundle.commitIntent !== undefined && bundle.commitIntent !== null) {
        return {
          status: 'answered',
          cascade: bundle,
          stateNote: 'refused, intent kept',
          message: 'the engine refused this act after its intent was written: the corpus was restored and the bundle is open again, but commitIntent stands, so it is never re-snapshotted. Inspect the intent (its operations and engine bases), fix what the engine refused, and RE-DERIVE the bundle from the corpus',
        };
      }
      if (bundle.state === 'committing') {
        return {
          status: 'answered',
          cascade: bundle,
          stateNote: 'started, unconfirmed',
          message: 'started, unconfirmed: this bundle was committing when the process stopped being able to say otherwise. commitIntent holds the operations, the corpus revision and the engine bases the attempt was made with; a re-commit refuses (cascade-committing) and a rollback is not available for an unconfirmed act',
        };
      }
      return { status: 'answered', cascade: bundle };
    });
  });
  ctx.tool('cascade_list', function (args) {
    return whenCascadesLoaded(function () {
      var state = args && typeof args.state === 'string' ? args.state : '';
      var rows = [];
      var staleCount = 0;
      var keys = Object.keys(cascadeRecord.bundles);
      for (var i = 0; i < keys.length; i++) {
        var held = cascadeRecord.bundles[keys[i]];
        if (!held) continue;
        if (state !== '' && held.state !== state) continue;
        var view = bundleView(held);
        if (view.stale === true) staleCount += 1;
        rows.push(view);
      }
      return { status: 'answered', state: state === '' ? 'all' : state, cascades: rows, total: rows.length, staleCount: staleCount, truncated: false };
    });
  });
  function cascadeCommit(args) {
    var gate = gateForMutation('cascade_commit');
    if (gate !== null) return gate;
    var bundle = bundleOf(args);
    if (bundle === null) return { status: 'refused', reason: 'cascade-unknown' };
    // **A BUNDLE ALREADY \`committing\` IS NEVER RE-SNAPSHOTTED (10.3).** Its \`commitIntent\` names the operations and the bases
    // the earlier attempt carried; a second commit would take NEW pre-images over whatever the corpus now holds and quietly
    // turn an interrupted act into a different one. The refusal names the state, and \`cascade_get\` says "started, unconfirmed".
    // **THE STATE **OR** A STANDING INTENT REFUSES (10.3).** The \`applied:false\` arm re-marks the bundle \`open\` (the corpus went
    // back to the snapshot) while the INTENT STAYS, because the engine refused an act whose record must not be forgotten; a
    // re-commit over it therefore meets the SAME refusal. The rule is the intent's, not the state word's: an act that has an
    // intent is never re-snapshotted, whatever the state says.
    if (bundle.state === 'committing' || (bundle.state === 'open' && bundle.commitIntent !== undefined && bundle.commitIntent !== null)) {
      return { status: 'refused', reason: 'cascade-committing', cascadeId: bundle.id, state: bundle.state, commitIntent: bundle.commitIntent === undefined ? null : bundle.commitIntent, message: 'this bundle is already committing: the commit was started and not confirmed (or the engine refused it after the intent was written), so it is never re-snapshotted - inspect it with cascade_get' };
    }
    if (bundle.state !== 'open') return { status: 'refused', reason: 'cascade-not-open', state: bundle.state };
    // **AN ACT ALREADY IN FLIGHT IS NOT STARTED TWICE (adversarial pass).** The \`committing\` state and the intent are written
    // AFTER the prepare ask, so for up to the prepare's own clock (6000 ms) a bundle still reads \`open\` with no intent — and a
    // double press, a retrying agent or two concurrent calls would then BOTH prepare, BOTH apply, BOTH write an intent (the
    // second overwriting the first) and BOTH send a batch at the same base revision. Nothing marks that window on the record —
    // it is this activation's own bookkeeping, and it is the only thing that can: \`corpus-busy\` is the word this module already
    // uses for "another write of mine is in flight".
    if (commitInFlight[bundle.id] === true) {
      return { status: 'refused', reason: 'corpus-busy', cascadeId: bundle.id, state: bundle.state, message: 'another commit of this bundle is still in flight (its preparation may be waiting on the mirror owner): a second act over the same intent is never started' };
    }
    var writes = args && Object.prototype.toString.call(args.writes) === '[object Array]' ? args.writes : [];
    // **NOTHING ASKED IS NOT A WRITE (D-97)**: an empty batch used to take no pre-image, apply nothing, bump the revision,
    // journal \`cascade-committed\` and answer \`committed\` — and the pane's Commit control sent exactly \`writes: []\`, so the
    // operator's press committed nothing and was reported as a success. The engine's own guide (§9) says an empty batch is
    // "nothing was asked" and must never be presented as a successful write; nothing is charged here either.
    if (writes.length === 0) return { status: 'refused', reason: 'cascade-empty', cascadeId: bundle.id, writes: 0, revision: revision };
    // **A WRITE MAY ONLY NAME AN ITEM OF THE BUNDLE IT COMMITS (D-96)**: the pre-image loop below is filtered to the
    // bundle's own items, so an unfiltered apply loop wrote a document NO pre-image covered — and \`cascade_rollback\`
    // restored only \`Object.keys(preImages)\` while answering \`rolled-back\`, leaving that write in place. The scope is
    // therefore checked ONCE, per write, by name at its index, BEFORE any pre-image or any apply (symmetric with
    // \`cascade_add\`'s refusal): with it, every applied document has a pre-image, and the rollback's claim is true.
    for (var p = 0; p < writes.length; p++) {
      var namedWrite = writes[p];
      if (namedWrite === null || typeof namedWrite !== 'object') continue; // a non-write applies no op; the empty guard below names it
      var namedHere = typeof namedWrite.documentId === 'string' ? namedWrite.documentId : '';
      if (namedHere !== '' && bundleHasItem(bundle, namedHere)) continue;
      var whyForeign = namedHere === '' ? 'the write names no document' : (find(namedHere) === null ? namedHere + ' is not a corpus document' : namedHere + ' is not an item of ' + bundle.id);
      return { status: 'refused', reason: 'cascade-foreign-document', cascadeId: bundle.id, failedIndex: p, documentId: namedHere === '' ? null : namedHere, message: whyForeign, revision: revision };
    }
    // **A DEFERRED ITEM IS REFUSED BY NAME, BEFORE ANY ASK (10.3/§8 (d)).** Preparation could not make these items expressible
    // (the item says so on its own \`state\`), and a commit that walked past the mark would write the deferred half anyway — D-97's
    // shape, one member over. The refusal is LOCAL and at the write's index: zero asks, nothing committed, and the rest of the
    // bundle is untouched (a write naming an EXPRESSIBLE item of the same bundle still commits).
    for (var d = 0; d < writes.length; d++) {
      var deferredWrite = writes[d];
      if (deferredWrite === null || typeof deferredWrite !== 'object') continue;
      var deferredId = typeof deferredWrite.documentId === 'string' ? deferredWrite.documentId : '';
      if (deferredId === '') continue;
      var deferredItem = itemOf(bundle, deferredId);
      if (deferredItem === null || deferredItem.state !== DEFERRED_STATE) continue;
      return {
        status: 'refused',
        reason: 'cascade-item-deferred',
        cascadeId: bundle.id,
        failedIndex: d,
        documentId: deferredId,
        message: 'this write names ' + deferredId + ', an item preparation could NOT make expressible in the engine: commit the rest of the bundle, fix what refused it and re-derive the bundle from the corpus - a deferred item is never written on the strength of a later attempt',
        revision: revision,
      };
    }
    // **PHASE 0 - PREPARE, THEN COMMIT (10.2).** Nothing below this line runs until the mirror owner has answered the
    // coordinates ask (and, when it had to, synced): a bundle that cannot be expressed is refused HERE, before any pre-image,
    // any in-memory apply or any durable write - so a cascade-deferred / cascade-prepare-failed changes NOTHING.
    commitInFlight[bundle.id] = true;
    function done() { delete commitInFlight[bundle.id]; }
    return cascadePrepare(bundle, writes).then(function (ready) {
      if (ready.refusal) { done(); return ready.refusal; }
      return cascadeApply(bundle, writes, ready.prepared).then(function (answer) { done(); return answer; }, function (error) { done(); throw error; });
    });
  }
  // THE PRE-PHASE. ONE bus ask (10.2 rule 1): the bundle's coordinates from the mirror's owner, with the sync's two bounds
  // stated by the CORPUS (the commit's budget is prepare + batch, and this side owns the prepare).
  function cascadePrepare(bundle, writes) {
    var documents = [];
    for (var i = 0; i < bundle.items.length; i++) {
      var held = bundle.items[i];
      if (held !== null && typeof held === 'object' && typeof held.documentId === 'string' && held.documentId !== '') documents.push(held.documentId);
    }
    return prepareAsk(documents).then(function (answer) {
      if (answer.ok !== true) {
        // **A FAILED PREPARATION ABORTS BEFORE ANYTHING COMMITS** (10.2 rule 2): the answer names the document and the reason.
        return { refusal: {
          status: 'refused',
          reason: 'cascade-prepare-failed',
          cascadeId: bundle.id,
          documentId: answer.documentId === '' ? null : answer.documentId,
          prepareReason: String(answer.reason),
          message: 'preparation could not complete before the commit (' + String(answer.reason) + ')' + (answer.documentId === '' ? '' : ' at ' + answer.documentId) + (answer.message === '' ? '' : ': ' + String(answer.message)),
        } };
      }
      // **THE MIRROR OWNER WITH NO STORE IS ABSENT, NOT REFUSING** (§10.2's boundary, drawn here and recorded in the spec): a
      // sync that could not even be asked is not a sync that FAILED. The corpus leg commits — D-79's rule that a corpus commit
      // needs no engine stands — and the receipt says the engine leg is outstanding (\`prepared.unavailable\`), which is exactly
      // what \`externalPending\` already means. A sync the ENGINE refused is \`sync-failed\` and refuses, as decided.
      if (answer.unavailable === true) {
        return policyEngineAsk().then(function (held) {
          // **THE OPERATOR'S POLICY DECIDES, AND THE OVERRIDE IS NAMED IN THE RUN** (B): \`engine:'required'\` refuses the
          // corpus-leg-alone commit; the battery-only env makes an engine-less run an EXPLICIT act rather than an absence.
          if (held.engine !== 'optional' && !engineLessAllowed()) {
            return { refusal: {
              status: 'refused',
              reason: 'engine-required',
              cascadeId: bundle.id,
              policy: { engine: held.engine, answered: held.answered === true },
              override: 'PROVIDENT_ALLOW_ENGINE_LESS',
              // **THE SENTENCE STATES THE BOUNDARY HONESTLY** (adversarial fix): this arm is the one where NO MIRROR OWNER EXISTS — the
              // corpus leg has not been written yet. It is not a guarantee about a live-then-dead engine: by design (10.2/10.3) the corpus leg
              // is durable BEFORE the engine is asked, so that case is the engine leg's own refusal, not this one.
              message: 'no mirror owner answered the prepare, and \`workspace.policy.engine\` is ' + (held.answered ? "'required'" : "'required' (the shell answered no policy, so the default stands)") + ': this deployment does not commit the corpus leg alone. Set the policy to \`optional\` (Settings · Engine), or declare \`PROVIDENT_ALLOW_ENGINE_LESS=1\` for an engine-less run',
            } };
          }
          return { prepared: { documents: 0, durationMs: answer.prepared.durationMs, conflicts: answer.prepared.conflicts, unavailable: true }, coordinates: [], unavailable: true, enginePolicy: held.engine };
        });
      }
      // **THE DEFERRED SET IS SCOPED TO WHAT THIS COMMIT WRITES** (an item the operator excluded must not refuse the commit):
      // target-not-mirrored survives the sync only when preparation genuinely could not express it, and broken-link-skipped
      // is the corpus's own word for an item the engine would answer 422 on publish - both are option B's shape, and both are
      // now reached ONLY when automatic preparation could not succeed.
      var deferred = [];
      var seen = {};
      var coordinates = {};
      for (var c = 0; c < answer.coordinates.length; c++) {
        var point = answer.coordinates[c];
        if (point !== null && typeof point === 'object' && typeof point.documentId === 'string' && point.documentId !== '' && point.documentId !== '__proto__') coordinates[point.documentId] = point;
      }
      for (var w = 0; w < writes.length; w++) {
        var write = writes[w];
        if (write === null || typeof write !== 'object') continue;
        var id = typeof write.documentId === 'string' ? write.documentId : '';
        if (id === '' || seen[id] === true) continue;
        seen[id] = true;
        var item = null;
        for (var k = 0; k < bundle.items.length; k++) if (bundle.items[k] && bundle.items[k].documentId === id) { item = bundle.items[k]; break; }
        if (item === null) continue;
        if (item.reason === 'broken-link') deferred.push({ documentId: id, reason: 'broken-link-skipped' });
        // **A WRITTEN ITEM THE ANSWER DID NOT PLACE IS STILL DEFERRED**, whatever the \`unmirrored\` list says: the engine leg is
        // built from the coordinates the intent recorded, and a coordinate this answer did not give is a document whose base
        // would have to be invented. The two facts (the list, the coordinates) must agree, and the safe reading of a
        // disagreement is "not expressible" — reported, never guessed.
        else if (answer.unmirrored.indexOf(id) >= 0 || coordinates[id] === undefined) deferred.push({ documentId: id, reason: 'target-not-mirrored' });
      }
      if (deferred.length > 0) {
        var refusalOfDeferred = {
          status: 'refused',
          reason: 'cascade-deferred',
          cascadeId: bundle.id,
          items: deferred,
          deferred: deferred.length,
          prepared: answer.prepared,
          message: 'preparation could not make this bundle expressible in the engine: ' + deferred.map(function (row) { return row.documentId + ' (' + row.reason + ')'; }).join(', '),
        };
        // **THE MARK IS WRITTEN, ONCE, BEFORE THE REFUSAL GOES OUT (10.3/§8 (d))**: an item preparation could not express carries
        // \`state:'deferred'\` on its existing member, so the LATER refusal (\`cascade-item-deferred\`) reads the record rather than
        // re-running the prepare. Nothing else changes: the bundle stays \`open\`, the corpus and the journal are untouched, and a
        // record that already carries the mark is not rewritten (a second refusal writes nothing).
        var marked = false;
        for (var m = 0; m < deferred.length; m++) {
          var deferredItem = itemOf(bundle, deferred[m].documentId);
          if (deferredItem === null || deferredItem.state === DEFERRED_STATE) continue;
          deferredItem.state = DEFERRED_STATE;
          marked = true;
        }
        if (!marked) return { refusal: refusalOfDeferred };
        return persistCascades().then(function (receipt) {
          emitChanged({ cascade: bundleView(bundle) });
          if (!receipt.ok) refusalOfDeferred.recordWrite = receipt;
          return { refusal: refusalOfDeferred };
        });
      }
      return { prepared: { documents: answer.prepared.documents, durationMs: answer.prepared.durationMs, conflicts: answer.prepared.conflicts, coordinates: answer.coordinates } };
    });
  }
  function cascadeApply(bundle, writes, prepared) {
    var before = snapshotText();
    // THE PRE-IMAGES ARE THE BUNDLE'S OWN WRITTEN ITEMS - never all() (review 7.4).
    var preImages = {};
    for (var w = 0; w < writes.length; w++) {
      var write = writes[w];
      if (write === null || typeof write !== 'object') continue;
      var named = typeof write.documentId === 'string' ? write.documentId : '';
      var record = named === '' ? null : find(named);
      if (record === null) continue;
      if (!bundleHasItem(bundle, named)) continue;
      preImages[named] = cloneRecord(record);
    }
    if (JSON.stringify(preImages).length > CASCADE_BYTE_CAP) {
      restoreText(before);
      journalQueue = [];
      return { status: 'refused', reason: 'cascade-too-large', bytes: JSON.stringify(preImages).length, bound: CASCADE_BYTE_CAP };
    }
    // **THE INTENT GOES DOWN FIRST, AND IT IS RECEIPTED (10.3, option A).** \`state:'committing'\` plus the durable
    // \`commitIntent\` are written BEFORE either leg, so a death between the corpus write and the record's own update leaves a
    // bundle that can be NAMED ("started, unconfirmed") instead of one that reads \`committed\` with the engine unwritten (or,
    // worse, an \`open\` bundle whose corpus has already moved and whose re-commit would re-snapshot the post-commit corpus).
    // ONE WRITER (\`persistCascades\`), ONE RECEIPT. The intent carries NO pre-images: they are this activation's in-memory
    // recovery datum, and a record that carried them would be a second, stale copy of the corpus's own text.
    var intent = {
      operations: cascadeIntentOperations(writes),
      corpusRevision: revision,
      engineBases: cascadeEngineBases(prepared, writes),
      deferred: [],
      prepared: prepared,
      at: Date.now(),
    };
    bundle.commitIntent = intent;
    bundle.state = 'committing';
    bundle.epoch = EPOCH;
    return persistCascades().then(function (first) {
      if (!first.ok) {
        // THE INTENT DID NOT LAND: nothing has been written anywhere, and the bundle is open again BY NAME.
        bundle.state = 'open';
        bundle.commitIntent = null;
        return persistCascades().then(function (undone) {
          emitChanged({ cascade: bundleView(bundle) });
          return { status: 'refused', reason: 'cascade-record-failed', hostReason: first.hostReason, cascadeId: bundle.id, recordWrite: first, undone: undone };
        });
      }
      // THE CORPUS LEG. The in-memory apply is SYNCHRONOUS: no await may sit between the snapshot and this loop.
      var changed = [];
      var failed = null;
      for (var i = 0; i < writes.length && failed === null; i++) {
        var ops = cascadeWriteOps(writes[i]);
        for (var o = 0; o < ops.length; o++) {
          var outcome = batchApplyOp(ops[o], i);
          if (outcome.error) { failed = { index: i, documentId: writes[i] && writes[i].documentId ? writes[i].documentId : null, message: outcome.error }; break; }
          if (outcome.doc) changed.push(outcome.doc);
        }
      }
      if (failed !== null) {
        restoreText(before);
        journalQueue = [];
        bundle.state = 'open';
        bundle.commitIntent = null;
        return persistCascades().then(function (undone) {
          emitChanged({ cascade: bundleView(bundle) });
          return { status: 'refused', reason: 'cascade-failed', failedIndex: failed.index, documentId: failed.documentId, message: failed.message, revision: revision, recordWrite: undone };
        });
      }
      // **NO OP RAN, SO NOTHING WAS ASKED (D-97, the same rule as \`writes: []\`)**: a list of non-writes (\`[null]\`, an empty
      // object) builds no op, so the loop above changed nothing - that is not a commit either, and it must not bump a
      // revision or journal one.
      if (changed.length === 0) {
        restoreText(before);
        journalQueue = [];
        bundle.state = 'open';
        bundle.commitIntent = null;
        return persistCascades().then(function (undone) {
          emitChanged({ cascade: bundleView(bundle) });
          return { status: 'refused', reason: 'cascade-empty', cascadeId: bundle.id, writes: writes.length, applied: 0, revision: revision, recordWrite: undone };
        });
      }
      bundle.preImages = preImages;
      bundle.commitRevision = revision + 1;
      // **THE BUNDLE STAYS \`committing\` UNTIL THE ENGINE LEG ANSWERS** (10.3): the state word is written by the finish, the
      // restore or not at all (the timeout arm). Stamping \`committed\` here would make a lost answer a claim.
      bundle.externalPending = 0;
      // **A COMMIT IS THIS ACTIVATION'S OWN ACT, SO THE BUNDLE TAKES THIS ACTIVATION'S EPOCH (D-79).** The pre-images above
      // were taken NOW, from the corpus this activation holds, so nothing stale is trusted: re-stamping lets an OPEN bundle
      // restored from another activation be committed and then rolled back. A bundle ALREADY committed in another activation
      // keeps its foreign epoch, so its rollback stays refused \`cascade-stale\` (the F2 rule is unchanged).
      bundle.epoch = EPOCH;
      // **THE JOURNAL ROW IS QUEUED *AFTER* THE ENGINE LEG, NOT BEFORE IT (10.3).** It used to be appended here, so a commit the
      // ENGINE then refused left a durable row claiming an act that never happened (F4's rule one member wider). It is queued
      // in the finish below, once the engine's answer is known, and it still lands ONCE.
      return commitDurable({ changed: changed, cascade: bundleView(bundle) }, before, { quiet: true }).then(function (receipt) {
        if (!receipt.ok) {
          // A REFUSED CORPUS WRITE LEAVES NOTHING CHANGED: the in-memory apply is restored and the bundle is re-marked open.
          bundle.state = 'open';
          bundle.preImages = null;
          bundle.commitRevision = null;
          bundle.commitIntent = null;
          return persistCascades().then(function (record) {
            emitChanged({ cascade: bundleView(bundle) });
            return { status: 'refused', reason: 'corpus-write-failed', hostReason: receipt.hostReason, cascadeId: bundle.id, recordWrite: record, intentWrite: first };
          });
        }
        return commitEngineLeg(bundle, writes, prepared, intent, changed, first, receipt, before);
      });
    });
  }
  // **THE ENGINE LEG (10.3): after the intent and the corpus leg, the SAME write set goes to the engine OVER THE BUS.**
  // The bundle is \`committing\` on the record and the corpus bytes have landed; what is left is the mirror owner's mapping of
  // the batch. Four outcomes, each named:
  //   · the mirror owner is ABSENT (\`prepared.unavailable\`) → NO ask at all: the corpus leg commits and the receipt says the
  //     engine leg is outstanding (§12.2's boundary, D-79's engine-less deployment);
  //   · a clean commit            → the engine receipt \`{commitTokens, cursor, appliedAt}\` is written onto the bundle;
  //   · \`applied:false\`           → the corpus goes BACK to the snapshot, the bundle is re-marked \`open\` and the INTENT STANDS
  //                                 (a re-commit meets \`cascade-committing\`, never a re-snapshot), the answer is \`cascade-failed\`;
  //   · \`applied:true\`            → \`cascade-partial\`: the graph LANDED and a post-commit side effect failed, so the bundle IS
  //                                 committed and \`enginePartial\` names what failed — never retried;
  //   · NO answer                 → the bundle STAYS \`committing\` (the engine may have applied it), the corpus leg stands, and
  //                                 the answer is \`batch-commit-timeout\` — never retried, because a retried \`createDocument\`
  //                                 mints a second document silently. The rule is re-derive.
  function commitEngineLeg(bundle, writes, prepared, intent, changed, first, receipt, before) {
    if (prepared !== null && typeof prepared === 'object' && prepared.unavailable === true) {
      return commitFinish(bundle, writes, prepared, intent, changed, first, receipt, null, null);
    }
    var documents = [];
    var seenIds = {};
    var bases = intent !== null && intent.engineBases !== null && typeof intent.engineBases === 'object' ? intent.engineBases : {};
    var missing = [];
    for (var w = 0; w < writes.length; w++) {
      var write = writes[w];
      if (write === null || typeof write !== 'object') continue;
      var id = typeof write.documentId === 'string' ? write.documentId : '';
      if (id === '' || seenIds[id] === true) continue;
      seenIds[id] = true;
      if (!bundleHasItem(bundle, id)) continue;
      if (!Object.prototype.hasOwnProperty.call(bases, id) || bases[id] === null) { missing.push(id); continue; }
      var record = find(id);
      if (record === null) continue;
      documents.push(record);
    }
    // A WRITTEN ITEM WITH NO ENGINE BASE IS A PREPARE INCONSISTENCY, and it is NAMED rather than dropped: the preparation's own
    // rule now closes this before the intent (a coordinate the answer did not give is deferred), so reaching here means the
    // record and the engine disagree — and a commit must not paper over that with a shorter write set.
    if (missing.length > 0) {
      return commitRestore(bundle, intent, changed, first, receipt, before, {
        reason: 'cascade-prepare-failed',
        extra: { prepareReason: 'engine-base-missing', documentId: missing[0], message: 'preparation left ' + missing.join(', ') + ' without an engine base, so the engine leg cannot name a base revision to write against' },
      });
    }
    return commitAsk(documents, bases).then(function (answer) {
      if (answer.timedOut === true) {
        // **THE CLOCK EXPIRED AND THE ANSWER IS UNKNOWN: STAY \`committing\`.** Restoring the corpus would claim the engine did not
        // land (it may have); committing the record would claim it did. The bundle stays nameable ("started, unconfirmed"), the
        // corpus leg stands, and NOTHING is retried.
        return persistCascades().then(function (record) {
          // THE ONE DELTA THIS ARM OWES: the documents the corpus leg wrote AND the state it ended in (\`committing\`).
          emitChanged({ changed: changed, cascade: bundleView(bundle) });
          return {
            status: 'refused',
            reason: 'batch-commit-timeout',
            cascadeId: bundle.id,
            state: bundle.state,
            commitIntent: intent,
            corpusRevision: receipt.revision,
            recordWrite: record,
            intentWrite: first,
            message: 'the engine leg did not answer inside ' + String(COMMIT_TIMEOUT_MS) + 'ms, so this commit is STARTED AND UNCONFIRMED: the corpus leg landed and the engine leg may or may not have. It is NEVER retried (a retried createDocument mints a second document silently) — rederive: read the engine, compare it against commitIntent, and build a new bundle from what you find',
          };
        });
      }
      if (answer.ok === true) {
        var engineReceipt = { commitTokens: answer.commitTokens, cursor: answer.cursor, appliedAt: Date.now() };
        return commitFinish(bundle, writes, prepared, intent, changed, first, receipt, engineReceipt, null);
      }
      if (answer.applied === true) {
        var enginePartial = { appliedAt: Date.now(), applied: true };
        if (typeof answer.failedOp === 'number') enginePartial.failedOp = answer.failedOp;
        if (typeof answer.failedItem === 'string' && answer.failedItem !== '') enginePartial.failedItem = answer.failedItem;
        if (answer.error !== undefined) enginePartial.error = answer.error;
        if (answer.message !== '') enginePartial.message = answer.message;
        return commitFinish(bundle, writes, prepared, intent, changed, first, receipt, null, enginePartial);
      }
      // **"THE ENGINE REFUSED" AND "THE ENGINE WAS NEVER ASKED" ARE DIFFERENT FACTS** (§12.2's rule, applied to this leg). An
      // op-level refusal (\`applied:false\`) means the engine judged the batch and rolled it back: the INTENT STANDS, because an
      // act whose record must not be forgotten was attempted. A TRANSPORT or AUTH refusal (\`engine-unavailable\`: the host refused
      // to relay — including the DEFAULT deployment's \`bridge_commit_refused\` — the auth tier answered, the service did not, or the
      // body was not a batch) means nothing was judged and nothing landed: the corpus is restored, the bundle is re-marked \`open\`
      // AND the intent is CLEARED, so a deployment or a transport that was simply not ready cannot retire a bundle for a reason
      // that never reached the engine. The reason rides the answer either way (\`engineReason\`), so an operator reads the CAUSE.
      var neverAsked = answer.reason === 'engine-unavailable';
      return commitRestore(bundle, intent, changed, first, receipt, before, {
        reason: 'cascade-failed',
        dropIntent: neverAsked,
        extra: {
          engineReason: answer.reason,
          failedOp: answer.failedOp === undefined ? null : answer.failedOp,
          engineCode: answer.engineCode === undefined ? null : answer.engineCode,
          applied: false,
          message: (answer.message === '' ? 'the engine did not take the batch' : answer.message) + (neverAsked ? ' — nothing reached the engine, so NOTHING was written and the intent is dropped: this bundle can be committed again once the transport is fixed' : ''),
        },
      });
    });
  }
  // THE ENGINE SAID NO AND NOTHING LANDED THERE: the corpus goes back to the snapshot (byte for byte - the CONTENT is the
  // snapshot's, and the revision ADVANCES because a restore is itself a write; a revision is never reused for different bytes)
  // and the bundle is re-marked \`open\` while the INTENT STANDS. No journal row is written.
  function commitRestore(bundle, intent, changed, first, receipt, before, failure) {
    restoreText(before);
    journalQueue = [];
    bundle.state = 'open';
    bundle.preImages = null;
    bundle.commitRevision = null;
    if (failure.dropIntent === true) bundle.commitIntent = null;
    // THE DELTA NAMES THE DOCUMENTS THAT WENT BACK (the panes repaint from \`changed\`, and a rollback nobody can see is a
    // rollback the operator will not believe): the ids are the ones the apply loop reported, read back AFTER the restore.
    var restoredRecords = [];
    for (var c = 0; c < changed.length; c++) {
      var heldBack = changed[c] !== null && typeof changed[c] === 'object' && typeof changed[c].id === 'string' ? find(changed[c].id) : null;
      if (heldBack !== null) restoredRecords.push(heldBack);
    }
    return commitDurable({ changed: restoredRecords, cascade: bundleView(bundle) }, before, { quiet: true }).then(function (restored) {
      return persistCascades().then(function (record) {
        emitChanged({ cascade: bundleView(bundle) });
        var answer = {
          status: 'refused',
          reason: failure.reason,
          cascadeId: bundle.id,
          state: bundle.state,
          commitIntent: intent,
          revision: revision,
          restored: restored.ok === true,
          corpusWrite: receipt,
          restoreWrite: restored,
          recordWrite: record,
          intentWrite: first,
        };
        var key;
        for (key in failure.extra) if (Object.prototype.hasOwnProperty.call(failure.extra, key)) answer[key] = failure.extra[key];
        return answer;
      });
    });
  }
  // THE BUNDLE'S OWN RECORD, WRITTEN LAST (D-79): the receipt the engine gave (or the PARTIAL it gave) rides it, and the
  // journal row lands NOW — after the engine's answer, so history never claims an act the engine refused.
  function commitFinish(bundle, writes, prepared, intent, changed, first, receipt, engineReceipt, enginePartial) {
    bundle.state = 'committed';
    if (engineReceipt !== null) bundle.engineReceipt = engineReceipt;
    if (enginePartial !== null) bundle.enginePartial = enginePartial;
    return persistCascades().then(function (record) {
      // **THE RECORD FIRST, THE JOURNAL ROW SECOND (F4's rule, and the adversarial pass's finding).** The row used to be
      // flushed BEFORE the record's write, so a refused record left durable history claiming an act the record on disk still
      // called \`committing\`. The corpus leg is already durable; a refused RECORD is named on the answer (\`recordWrite\`) and
      // writes no history row.
      if (record.ok) {
        journalAdd('cascade-committed', find(bundle.rootDocumentId), bundle.id + ': ' + String(writes.length) + ' write(s)' + (enginePartial !== null ? ' (engine: batch-partial - ' + String(enginePartial.message === undefined ? 'a post-commit side effect failed' : enginePartial.message) + ')' : ''));
        flushJournal();
      }
      emitChanged({ changed: changed, cascade: bundleView(bundle) });
      var answer = { status: 'committed', cascadeId: bundle.id, cascade: bundle, committed: changed.length, externalPending: bundle.externalPending, revision: receipt.revision, epoch: EPOCH, prepared: prepared, intent: intent, intentWrite: first, recordWrite: record };
      if (engineReceipt !== null) answer.engineReceipt = engineReceipt;
      if (enginePartial !== null) {
        // **\`cascade-partial\` RIDES A COMMITTED ANSWER** (§13): the corpus leg AND the graph landed, so the status says
        // \`committed\`; the WORD says the act was not clean, and \`partial:true\` is the member a consumer branches on.
        answer.partial = true;
        answer.reason = 'cascade-partial';
        answer.enginePartial = enginePartial;
      }
      return answer;
    });
  }
  // THE INTENT'S OWN PROJECTION (10.3): the corpus operations this commit lands, in order, as the bundle's record states them.
  function cascadeIntentOperations(writes) {
    var out = [];
    for (var i = 0; i < writes.length; i++) {
      var ops = cascadeWriteOps(writes[i]);
      for (var o = 0; o < ops.length; o++) out.push(ops[o]);
    }
    return out;
  }
  // THE ENGINE SIDE OF THE STAMP (10.3): the coordinates the prepare phase answered, keyed by the CORPUS id (the corpus is the
  // writer, and its id is the one a reader of this record holds). A document the prepare could not place is absent - the
  // record never invents a base.
  function cascadeEngineBases(prepared, writes) {
    void writes;
    var bases = {};
    var coordinates = prepared !== null && typeof prepared === 'object' && Object.prototype.toString.call(prepared.coordinates) === '[object Array]' ? prepared.coordinates : [];
    for (var i = 0; i < coordinates.length; i++) {
      var row = coordinates[i];
      if (row === null || typeof row !== 'object') continue;
      if (typeof row.documentId !== 'string' || row.documentId === '') continue;
      if (typeof row.engineId !== 'string' || row.engineId === '') continue;
      bases[row.documentId] = { documentId: row.engineId, revision: typeof row.baseRevision === 'number' && isFinite(row.baseRevision) ? row.baseRevision : 0 };
    }
    return bases;
  }
  ctx.tool('cascade_commit', function (args) { return whenCascadesLoaded(function () { return cascadeCommit(args); }); });
  function cascadeRollback(args) {
    var gate = gateForMutation('cascade_rollback');
    if (gate !== null) return gate;
    var bundle = bundleOf(args);
    if (bundle === null) return { status: 'refused', reason: 'cascade-unknown' };
    if (bundle.state !== 'committed') return { status: 'refused', reason: 'cascade-not-committed', state: bundle.state };
    // cascade-stale needs a MECHANISM (F2): the revision the bundle landed at, paired with the activation that landed it.
    if (bundle.epoch !== EPOCH || typeof bundle.commitRevision !== 'number' || bundle.commitRevision !== revision) {
      return { status: 'refused', reason: 'cascade-stale', commitRevision: bundle.commitRevision, revision: revision, epoch: bundle.epoch };
    }
    var before = snapshotText();
    var restored = [];
    var preImages = bundle.preImages !== null && typeof bundle.preImages === 'object' ? bundle.preImages : {};
    var keys = Object.keys(preImages);
    for (var i = 0; i < keys.length; i++) {
      var heldRecord = preImages[keys[i]];
      if (heldRecord === null || typeof heldRecord !== 'object' || typeof heldRecord.id !== 'string') continue;
      byId[heldRecord.id] = cloneRecord(heldRecord);
      restored.push(byId[heldRecord.id]);
    }
    bundle.state = 'rolled-back';
    journalAdd('cascade-rolled-back', find(bundle.rootDocumentId), bundle.id + ': ' + String(restored.length) + ' restored');
    return commitDurable({ changed: restored, cascade: bundleView(bundle) }, before).then(function (receipt) {
      if (!receipt.ok) {
        bundle.state = 'committed';
        return persistCascades().then(function (record) {
          emitChanged({ cascade: bundleView(bundle) });
          return { status: 'refused', reason: 'corpus-write-failed', hostReason: receipt.hostReason, cascadeId: bundle.id, recordWrite: record };
        });
      }
      return persistCascades().then(function (record) {
        return { status: 'rolled-back', cascadeId: bundle.id, cascade: bundle, restored: restored.length, revision: receipt.revision, epoch: EPOCH, recordWrite: record };
      });
    });
  }
  ctx.tool('cascade_rollback', function (args) { return whenCascadesLoaded(function () { return cascadeRollback(args); }); });
  loadCascades();

  ctx.tool('rag_health', function () {
    return {
      documents: Object.keys(byId).length,
      journalEntries: journal.length,
      folders: (function () {
        var counts = {};
        var ids = Object.keys(byId);
        for (var i = 0; i < ids.length; i++) { var folder = String(byId[ids[i]].folder || ''); counts[folder] = (counts[folder] || 0) + 1; }
        return Object.keys(counts).map(function (folder) { return { folder: folder, count: counts[folder] }; });
      })(),
      families: ['workspace', 'private', 'session'],
      addresses: ['astrographer-journal'],
      // F2 + F3's WHOLE SURFACE (review §7.9): the readiness, the revision, the activation token and the last durability
      // receipt. corpusState/revision are PAINTED by the History pane's status row; epoch/lastWrite are NON-UI.
      corpusState: corpusState,
      revision: revision,
      epoch: EPOCH,
      lastWrite: lastWrite,
      // **THE BUNDLES' RECEIPT RIDES THE CASCADE ANSWERS, NOT THIS TOOL (D-79, deliberate):** every cascade mutation
      // answers \`recordWrite:{ok,bytes}\` or \`{ok:false,reason:'cascade-record-failed',hostReason}\`, so the receipt reaches
      // the caller that caused it. \`rag_health\` is unchanged because a NEW field here must be either painted or ruled
      // NON-UI in FEATURE-MATRIX §2a, and this unit ships no UI (the matrix row is filed as tracker text, not written here).
    };
  });
  // A line diff (LCS) over two bodies. The module owns the bodies it painted, so a page diff
  // needs no DOM read: the editor's baseline snapshot is the 'before'.
  function diffLines(before, after) {
    var a = String(before == null ? '' : before).split('\\n');
    var b = String(after == null ? '' : after).split('\\n');
    var cap = 600;
    var truncated = a.length > cap || b.length > cap;
    if (a.length > cap) a = a.slice(0, cap);
    if (b.length > cap) b = b.slice(0, cap);
    var n = a.length, m = b.length;
    var table = [];
    for (var i = 0; i <= n; i++) { table.push([]); for (var j = 0; j <= m; j++) table[i].push(0); }
    for (var x = n - 1; x >= 0; x--) {
      for (var y = m - 1; y >= 0; y--) {
        table[x][y] = a[x] === b[y] ? table[x + 1][y + 1] + 1 : Math.max(table[x + 1][y], table[x][y + 1]);
      }
    }
    var lines = [], added = 0, removed = 0, same = 0;
    var p = 0, q = 0;
    while (p < n && q < m) {
      if (a[p] === b[q]) { lines.push({ kind: 'same', text: a[p] }); same++; p++; q++; }
      else if (table[p + 1][q] >= table[p][q + 1]) { lines.push({ kind: 'del', text: a[p] }); removed++; p++; }
      else { lines.push({ kind: 'add', text: b[q] }); added++; q++; }
    }
    while (p < n) { lines.push({ kind: 'del', text: a[p] }); removed++; p++; }
    while (q < m) { lines.push({ kind: 'add', text: b[q] }); added++; q++; }
    return { status: 'compared', added: added, removed: removed, same: same, truncated: truncated, lines: lines };
  }
  ctx.tool('rag_diff', function (args) {
    var before = args && typeof args.before === 'string' ? args.before : null;
    var after = args && typeof args.after === 'string' ? args.after : null;
    var doc = args && typeof args.documentId === 'string' ? find(args.documentId) : null;
    if (doc) {
      if (after === null) after = doc.body || '';
      if (before === null) before = '';
    }
    if (before === null || after === null) return { status: 'refused', reason: 'diff-malformed' };
    return diffLines(before, after);
  });
  ctx.tool('rag_recent', function (args) {
    var limit = args && typeof args.limit === 'number' ? Math.max(1, Math.min(50, args.limit)) : 5;
    var seen = {};
    var rows = [];
    for (var i = journal.length - 1; i >= 0 && rows.length < limit; i--) {
      var entry = journal[i];
      if (!entry || typeof entry.documentId !== 'string' || entry.documentId === '' || seen[entry.documentId]) continue;
      var doc = find(entry.documentId);
      if (!doc) continue;
      seen[entry.documentId] = true;
      rows.push({ id: doc.id, title: doc.title, action: entry.action, at: entry.at });
    }
    return { documents: rows };
  });
  ctx.tool('rag_word_count', function (args) {
    var ids = args && typeof args.documentId === 'string' ? [args.documentId] : Object.keys(byId);
    var rows = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = find(ids[i]);
      if (!doc) continue;
      var body = String(doc.body || '');
      var words = body.split(' ');
      var count = 0;
      for (var w = 0; w < words.length; w++) if (words[w] !== '') count += 1;
      rows.push({ id: doc.id, chars: body.length, words: count });
    }
    return { documents: rows };
  });
  ctx.tool('rag_check', function () {
    var ids = Object.keys(byId);
    var titles = {};
    var broken = [];
    var duplicateTitles = [];
    var emptyBodies = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      titles[String(doc.title || '')] = (titles[String(doc.title || '')] || 0) + 1;
      var missing = [];
      for (var l = 0; l < doc.links.length; l++) if (!find(doc.links[l])) missing.push(doc.links[l]);
      if (missing.length > 0) broken.push({ id: doc.id, links: missing });
      if (String(doc.title || '').trim() === '') emptyBodies.push(doc.id);
    }
    for (var title in titles) if (Object.prototype.hasOwnProperty.call(titles, title) && titles[title] > 1) duplicateTitles.push({ title: title, count: titles[title] });
    return { broken: broken, duplicateTitles: duplicateTitles, untitled: emptyBodies };
  });
  mutating('rag_cleanup_links', function () {
    var ids = Object.keys(byId);
    var changed = [];
    var removed = 0;
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var kept = [];
      for (var l = 0; l < doc.links.length; l++) { if (find(doc.links[l])) kept.push(doc.links[l]); else removed += 1; }
      if (kept.length !== doc.links.length) { doc.links = kept; journalAdd('links-cleaned', doc, String(doc.links.length)); changed.push(doc); }
    }
    if (changed.length > 0) persist({ changed: changed });
    return { status: changed.length > 0 ? 'applied' : 'empty', documents: changed.map(function (d) { return d.id; }), removed: removed };
  });
  ctx.tool('rag_export_json', function () {
    return { status: 'exported', corpus: JSON.stringify(all()) };
  });
  mutating('rag_import_json', function (args) {
    var text = args && typeof args.corpus === 'string' ? args.corpus : '';
    var parsed;
    try { parsed = JSON.parse(text); } catch (error) { return { status: 'refused', reason: 'corpus-malformed' }; }
    if (Object.prototype.toString.call(parsed) !== '[object Array]') return { status: 'refused', reason: 'corpus-malformed' };
    // THE CORPUS IS VALIDATED BEFORE IT IS ADOPTED, and the refusal happens while the standing corpus is untouched: an
    // import that is wrong by a field must never be an import that lost the operator's corpus (the earlier code coerced
    // a bad member and replaced everything).
    function stringList(list) {
      if (!Array.isArray(list)) return false;
      for (var m = 0; m < list.length; m++) if (typeof list[m] !== 'string' || list[m] === '') return false;
      return true;
    }
    function textField(value) { return value === undefined || typeof value === 'string'; }
    var next = {};
    for (var i = 0; i < parsed.length; i++) {
      var held = parsed[i];
      if (!held || typeof held.id !== 'string' || held.id === '') return { status: 'refused', reason: 'corpus-malformed' };
      if (!textField(held.title) || !textField(held.folder) || !textField(held.summary) || !textField(held.body) || !textField(held.html)) return { status: 'refused', reason: 'corpus-malformed' };
      if (held.links !== undefined && !stringList(held.links)) return { status: 'refused', reason: 'corpus-malformed' };
      if (held.tags !== undefined && !stringList(held.tags)) return { status: 'refused', reason: 'corpus-malformed' };
      // **THE LEDGER ON IMPORT (C1a)**: a record WITHOUT \`chunks\` is accepted and MINTS on adoption; a record that CARRIES
      // one is VALIDATED (\`<id>/c<n>\`, unique, typed) and a malformed ledger refuses the whole import. An import never
      // renumbers: the standing document's ledger is the PREVIOUS one, so a matched path keeps its id and a new path takes
      // max+1 — the same rule every other write follows.
      if (held.chunks !== undefined && !ledgerValid(held.id, held.chunks)) return { status: 'refused', reason: 'corpus-malformed' };
      var standing = find(held.id);
      var carried = Object.prototype.toString.call(held.chunks) === '[object Array]' ? ledgerCopy(held.chunks) : (standing && Object.prototype.toString.call(standing.chunks) === '[object Array]' ? ledgerCopy(standing.chunks) : []);
      var record = {
        id: held.id,
        title: typeof held.title === 'string' ? held.title : held.id,
        folder: typeof held.folder === 'string' ? held.folder : 'Unfiled',
        summary: typeof held.summary === 'string' ? held.summary : '',
        body: '',
        html: typeof held.html === 'string' ? held.html : '',
        links: Array.isArray(held.links) ? held.links.slice() : [],
        tags: Array.isArray(held.tags) ? held.tags.slice() : [],
        chunks: carried,
      };
      setBody(record, typeof held.body === 'string' ? held.body : '');
      next[held.id] = record;
    }
    byId = next;
    journalAdd('imported-corpus', null, String(parsed.length));
    // ONE durability route for every corpus mutation (F1/F4): the wrapper awaits the receipt and the journal follows it.
    persist();
    return { status: 'imported', documents: Object.keys(byId).length };
  });
  mutating('rag_tag_rename', function (args) {
    var from = args && typeof args.from === 'string' ? args.from : '';
    var to = args && typeof args.to === 'string' ? args.to : '';
    if (from === '' || to === '' || from === to) return { status: 'refused', reason: 'tag-malformed' };
    var changed = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var tags = doc.tags || [];
      if (tags.indexOf(from) < 0) continue;
      var nextTags = [];
      for (var t = 0; t < tags.length; t++) { var tag = tags[t] === from ? to : tags[t]; if (nextTags.indexOf(tag) < 0) nextTags.push(tag); }
      doc.tags = nextTags;
      journalAdd('tagged', doc, from + ' -> ' + to);
      changed.push(doc);
    }
    if (changed.length > 0) persist({ changed: changed });
    return { status: changed.length > 0 ? 'renamed' : 'empty', documents: changed.map(function (d) { return d.id; }), from: from, to: to };
  });
  mutating('rag_tag_delete', function (args) {
    var tag = args && typeof args.tag === 'string' ? args.tag : '';
    if (tag === '') return { status: 'refused', reason: 'tag-malformed' };
    var changed = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var tags = doc.tags || [];
      if (tags.indexOf(tag) < 0) continue;
      doc.tags = tags.filter(function (held) { return held !== tag; });
      journalAdd('tagged', doc, '-' + tag);
      changed.push(doc);
    }
    if (changed.length > 0) persist({ changed: changed });
    return { status: changed.length > 0 ? 'deleted' : 'empty', documents: changed.map(function (d) { return d.id; }), tag: tag };
  });
  ctx.tool('rag_link_graph', function () {
    var ids = Object.keys(byId);
    var rows = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var backlinks = [];
      for (var j = 0; j < ids.length; j++) if (j !== i && byId[ids[j]].links.indexOf(doc.id) >= 0) backlinks.push(ids[j]);
      rows.push({ id: doc.id, links: doc.links.slice(), backlinks: backlinks });
    }
    return { nodes: rows };
  });
  ctx.tool('rag_orphans', function () {
    var ids = Object.keys(byId);
    var linked = {};
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      for (var l = 0; l < doc.links.length; l++) linked[doc.links[l]] = true;
    }
    for (var j = 0; j < ids.length; j++) {
      var held = byId[ids[j]];
      for (var k = 0; k < ids.length; k++) {
        if (k === j) continue;
        if (byId[ids[k]].links.indexOf(held.id) >= 0) { linked[held.id] = true; break; }
      }
    }
    var orphans = [];
    for (var o = 0; o < ids.length; o++) if (linked[ids[o]] === undefined) orphans.push(ids[o]);
    return { documents: orphans };
  });
  ctx.tool('rag_broken_links', function () {
    var ids = Object.keys(byId);
    var broken = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var missing = [];
      for (var l = 0; l < doc.links.length; l++) if (!find(doc.links[l])) missing.push(doc.links[l]);
      if (missing.length > 0) broken.push({ id: doc.id, links: missing });
    }
    return { documents: broken };
  });
  ctx.tool('rag_toc', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    // **ONE SPLITTER, TWO READERS (C1a)**: the table of contents is derived from the SAME boundaries the ledger mints ids
    // over (\`splitChunks\`), so a heading a fact can cite is exactly a heading this tool lists. A heading inside a fenced
    // code block is TEXT, not a section, on both sides.
    var chunks = splitChunks(String(doc.body || ''));
    var headings = [];
    for (var i = 0; i < chunks.length; i++) {
      if (chunks[i].level < 1 || chunks[i].headingPath.length === 0) continue;
      headings.push({ level: chunks[i].level, text: chunks[i].headingPath[chunks[i].headingPath.length - 1] });
    }
    return { documentId: doc.id, headings: headings };
  });
  ctx.tool('rag_tag_cloud', function () {
    var counts = {};
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var tags = byId[ids[i]].tags || [];
      for (var t = 0; t < tags.length; t++) counts[tags[t]] = (counts[tags[t]] || 0) + 1;
    }
    var rows = [];
    for (var tag in counts) if (Object.prototype.hasOwnProperty.call(counts, tag)) rows.push({ tag: tag, count: counts[tag] });
    rows.sort(function (a, b) { return b.count - a.count; });
    return { tags: rows };
  });
  mutating('rag_rename_folder', function (args) {
    var from = args && typeof args.from === 'string' ? args.from : '';
    var to = args && typeof args.to === 'string' ? args.to : '';
    if (from === '' || to === '' || from === to) return { status: 'refused', reason: 'folder-malformed' };
    var moved = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) if (String(byId[ids[i]].folder || '') === from) { byId[ids[i]].folder = to; moved.push(byId[ids[i]]); }
    if (moved.length === 0) return { status: 'empty' };
    journalAdd('moved', null, from + ' -> ' + to);
    persist({ changed: moved });
    return { status: 'renamed', from: from, to: to, documents: moved.map(function (d) { return d.id; }) };
  });
  mutating('rag_delete_folder', function (args) {
    var from = args && typeof args.folder === 'string' ? args.folder : '';
    var into = args && typeof args.into === 'string' && args.into !== '' ? args.into : 'Unfiled';
    if (from === '' || from === into) return { status: 'refused', reason: 'folder-malformed' };
    var moved = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) if (String(byId[ids[i]].folder || '') === from) { byId[ids[i]].folder = into; moved.push(byId[ids[i]]); }
    if (moved.length === 0) return { status: 'empty' };
    journalAdd('moved', null, from + ' -> ' + into);
    persist({ changed: moved });
    return { status: 'moved', folder: into, documents: moved.map(function (d) { return d.id; }) };
  });
  mutating('rag_merge_documents', function (args) {
    var source = find(args && args.sourceId);
    var target = find(args && args.targetId);
    if (!source || !target || source.id === target.id) return { status: 'refused', reason: 'merge-malformed' };
    setBody(target, target.body ? target.body + '\\n\\n' + (source.body || '') : (source.body || ''));
    var links = (target.links || []).slice();
    for (var l = 0; l < source.links.length; l++) if (links.indexOf(source.links[l]) < 0) links.push(source.links[l]);
    target.links = links;
    var tags = (target.tags || []).slice();
    var sourceTags = source.tags || [];
    for (var t = 0; t < sourceTags.length; t++) if (tags.indexOf(sourceTags[t]) < 0) tags.push(sourceTags[t]);
    target.tags = tags;
    journalAdd('merged', target, source.id);
    delete byId[source.id];
    persist({ changed: [target], removed: [source.id] });
    return { status: 'merged', documentId: target.id, removed: source.id };
  });
  mutating('rag_split_document', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var lines = String(doc.body || '').split('\\n');
    var sections = [{ title: doc.title, lines: [] }];
    for (var i = 0; i < lines.length; i++) {
      var match = /^#\\s+(.*)$/.exec(lines[i]);
      if (match) sections.push({ title: String(match[1]).trim(), lines: [] });
      else sections[sections.length - 1].lines.push(lines[i]);
    }
    if (sections.length < 2) return { status: 'empty' };
    setBody(doc, sections[0].lines.join('\\n').trim());
    var created = [];
    for (var k = 1; k < sections.length; k++) {
      var title = sections[k].title || (doc.title + ' part ' + (k + 1));
      var id = uniqueId(slug(title));
      var part = { id: id, title: title, folder: doc.folder, summary: '', body: '', links: [], tags: (doc.tags || []).slice() };
      setBody(part, sections[k].lines.join('\\n').trim());
      byId[id] = part;
      created.push(byId[id]);
    }
    journalAdd('split', doc, created.map(function (d) { return d.id; }).join(','));
    persist({ changed: [doc].concat(created) });
    return { status: 'split', documentId: doc.id, documents: created.map(function (d) { return d.id; }) };
  });
  ctx.tool('rag_related', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var outgoing = doc.links.slice();
    var incoming = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var other = byId[ids[i]];
      if (other.id !== doc.id && (other.links || []).indexOf(doc.id) >= 0) incoming.push(other.id);
    }
    var related = [];
    var union = outgoing.concat(incoming);
    for (var u = 0; u < union.length; u++) if (related.indexOf(union[u]) < 0) related.push(union[u]);
    var rows = [];
    for (var r = 0; r < related.length; r++) { var linked = byId[related[r]]; rows.push(linked ? { id: linked.id, title: linked.title } : { id: related[r], title: related[r] }); }
    return { documentId: doc.id, outgoing: outgoing, incoming: incoming, related: rows };
  });
  mutating('rag_duplicate_document', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var title = args && typeof args.title === 'string' && args.title.trim() !== '' ? args.title.trim() : doc.title + ' copy';
    var id = uniqueId(slug(title));
    // A COPY MUST NOT CARRY THE SOURCE'S IDS: a chunkId is \`<documentId>/c<n>\`, and the copy has its own id, so the
    // ledger is MINTED for the copy from the copied body (two documents may never share a cited id).
    var copy = { id: id, title: title, folder: doc.folder, summary: doc.summary, body: '', html: doc.html || '', links: doc.links.slice(), tags: (doc.tags || []).slice() };
    setBody(copy, doc.body || '');
    byId[id] = copy;
    journalAdd('duplicated', byId[id]);
    persist({ changed: [byId[id]] });
    return { status: 'duplicated', document: { id: id, title: title } };
  });
  mutating('rag_append_content', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var text = args && typeof args.text === 'string' ? args.text : '';
    setBody(doc, doc.body ? doc.body + '\\n' + text : text);
    journalAdd('appended', doc);
    persist({ changed: [doc] });
    return { status: 'applied', documentId: doc.id, bytes: doc.body.length };
  });
  mutating('rag_move_folder', function (args) {
    var from = args && typeof args.from === 'string' ? args.from : '';
    var to = args && typeof args.to === 'string' ? args.to : '';
    if (from === '' || to === '' || from === to) return { status: 'refused', reason: 'folder-malformed' };
    var moved = [];
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) { var d = byId[ids[i]]; if (String(d.folder || '') === from) { d.folder = to; moved.push(d); } }
    if (moved.length === 0) return { status: 'empty' };
    journalAdd('moved', null, from + ' -> ' + to);
    persist({ changed: moved });
    return { status: 'moved', from: from, to: to, documents: moved.map(function (d) { return d.id; }) };
  });
  mutating('set_doc_links', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var incoming = Array.isArray(args && args.links) ? args.links : [];
    var unique = [];
    for (var i = 0; i < incoming.length; i++) {
      var link = incoming[i];
      if (typeof link !== 'string' || link === '' || link === doc.id) continue;
      if (unique.indexOf(link) < 0) unique.push(link);
    }
    doc.links = unique;
    journalAdd('linked', doc, unique.join(','));
    persist({ changed: [doc] });
    return { status: 'applied', documentId: doc.id, links: doc.links };
  });
  mutating('add_tags', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var incoming = Array.isArray(args && args.tags) ? args.tags : [];
    var tags = (doc.tags || []).slice();
    for (var i = 0; i < incoming.length; i++) {
      var tag = incoming[i];
      if (typeof tag !== 'string' || tag === '' || tags.indexOf(tag) >= 0) continue;
      tags.push(tag);
    }
    doc.tags = tags;
    journalAdd('tagged', doc, tags.join(','));
    persist({ changed: [doc] });
    return { status: 'applied', documentId: doc.id, tags: doc.tags };
  });
  mutating('remove_tags', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    var incoming = Array.isArray(args && args.tags) ? args.tags : [];
    doc.tags = (doc.tags || []).filter(function (tag) { return incoming.indexOf(tag) < 0; });
    journalAdd('untagged', doc, doc.tags.join(','));
    persist({ changed: [doc] });
    return { status: 'applied', documentId: doc.id, tags: doc.tags };
  });
  ctx.tool('rag_stats', function () {
    var ids = Object.keys(byId);
    var folders = {};
    var tags = {};
    var links = 0;
    for (var i = 0; i < ids.length; i++) {
      var d = byId[ids[i]];
      var folder = d.folder || '';
      folders[folder] = (folders[folder] || 0) + 1;
      var held = d.tags || [];
      for (var t = 0; t < held.length; t++) tags[held[t]] = (tags[held[t]] || 0) + 1;
      links += (d.links || []).length;
    }
    return {
      documents: ids.length,
      folders: Object.keys(folders).map(function (folder) { return { folder: folder, count: folders[folder] }; }),
      tags: Object.keys(tags).map(function (tag) { return { tag: tag, count: tags[tag] }; }),
      links: links,
      journalEntries: journal.length,
    };
  });
  mutating('journal_append', function (args) {
    var entry = {
      at: Date.now(),
      action: args && args.action,
      documentId: args && args.documentId != null ? args.documentId : null,
      title: args && typeof args.title === 'string' ? args.title : '',
      detail: args && typeof args.detail === 'string' ? args.detail : '',
    };
    var answer = appendJournal(entry);
    if (!answer.ok) return { status: 'refused', reason: 'journal-shape', message: answer.message };
    return { status: 'appended', opId: answer.opId, entries: journal.length };
  });
  ctx.tool('rag_journal', function (args) {
    var limit = args && Number.isInteger(args.limit) && args.limit > 0 ? Math.min(args.limit, 50) : 10;
    return { entries: journal.slice(Math.max(0, journal.length - limit)).reverse() };
  });
  function exportText() {
    var docs = all().sort(function (left, right) {
      var lf = String(left.folder || ''), rf = String(right.folder || '');
      return lf === rf ? String(left.title).localeCompare(String(right.title)) : lf.localeCompare(rf);
    });
    var parts = [];
    for (var i = 0; i < docs.length; i++) {
      var d = docs[i];
      var meta = String(d.folder || '') + (d.tags && d.tags.length ? ' · ' + d.tags.join(', ') : '');
      parts.push('# ' + d.title + '\\n\\n' + meta + '\\n\\n' + (d.body || '') + '\\n');
    }
    return parts.join('\\n---\\n\\n');
  }
  ctx.tool('export_markdown', function () { return { markdown: exportText(), documents: Object.keys(byId).length }; });
  ctx.tool('export_markdown_file', function () {
    var dialogue = ctx.dialogue('export-file');
    var text = exportText();
    return dialogue.open().then(function (answer) {
      if (!answer || answer.status !== 'answered' || !answer.paths || answer.paths.length === 0) return { status: 'canceled' };
      return dialogue.write(answer.paths[0], text).then(function (written) {
        if (!written || written.status !== 'answered') return { status: 'refused', reason: written && written.reason ? written.reason : 'write-failed' };
        return { status: 'exported', path: answer.paths[0], bytes: written.bytes };
      });
    });
  });
  mutating('import_directory', function () {
    var dialogue = ctx.dialogue('import-dir');
    return dialogue.open().then(function (answer) {
      if (!answer || answer.status !== 'answered' || !answer.paths || answer.paths.length === 0) return { status: 'canceled' };
      var collected = [];
      var refusedFiles = [];
      function walk(relative) {
        return dialogue.list(relative).then(function (listing) {
          if (!listing || listing.status !== 'answered') return;
          var names = listing.names || [];
          var chain = Promise.resolve();
          function step(name) {
            var path = relative === '' ? name : relative + '/' + name;
            if (/[.]md$/i.test(name)) {
              chain = chain.then(function () {
                return dialogue.read(path).then(function (read) {
                  if (read && read.status === 'answered' && typeof read.text === 'string') {
                    var one = importText(read.text);
                    // A file whose text has a preamble is refused ON ITS OWN (the walk continues): the other files'
                    // documents stand and the answer names the files that could not be attributed.
                    if (one.status === 'refused') { refusedFiles.push(path); return; }
                    collected = collected.concat(one.documentIds);
                  }
                });
              });
            } else {
              chain = chain.then(function () { return walk(path); }).catch(function () { /* a file, not a directory */ });
            }
          }
          for (var i = 0; i < names.length; i++) step(names[i]);
          return chain;
        });
      }
      return walk('').then(function () {
        var answerOut = { status: 'imported', documentIds: collected };
        if (refusedFiles.length > 0) answerOut.refusedFiles = refusedFiles;
        return answerOut;
      });
    });
  });
  mutating('edit_set_content', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    // **THE WRITE THAT MATTERS MOST (C1a)**: the stage's save is the site most edits land on, and it now reports the
    // ledger's own verdict — \`renamed\` names a chunk whose PATH moved while its id stood (a citing fact must be
    // re-pointed deliberately) and \`vanished\` names a retained entry (\`hash:''\`) whose text is gone.
    var held = null;
    if (args && typeof args.body === 'string') held = setBody(doc, args.body);
    // The rich editor stores sanitized HTML beside the text body (the body is the HTML's text,
    // so search/diff/export keep working on one representation).
    if (args && typeof args.html === 'string') doc.html = args.html;
    journalAdd('edited', doc);
    persist({ changed: [doc] });
    var answer = { status: 'applied', documentId: doc.id, bytes: doc.body.length };
    if (held !== null) { answer.renamed = held.renamed; answer.vanished = held.vanished; }
    return answer;
  });
  mutating('create_document', function (args) {
    var title = args && typeof args.title === 'string' && args.title.trim() !== '' ? args.title.trim() : 'Untitled';
    var id = uniqueId(slug(title));
    var fresh = { id: id, title: title, folder: args && typeof args.folder === 'string' && args.folder !== '' ? args.folder : 'Drafts', summary: '', body: '', links: [], tags: [] };
    setBody(fresh, '');
    byId[id] = fresh;
    journalAdd('created', byId[id]);
    persist({ changed: [byId[id]] });
    return { status: 'created', document: { id: id, title: title } };
  });
  mutating('rename_document', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    if (args && typeof args.title === 'string' && args.title.trim() !== '') doc.title = args.title.trim();
    journalAdd('renamed', doc);
    persist({ changed: [doc] });
    return { status: 'renamed', documentId: doc.id, title: doc.title };
  });
  mutating('set_doc_meta', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    doc.tags = Array.isArray(args && args.tags) ? args.tags.filter(function (tag) { return typeof tag === 'string' && tag !== ''; }) : [];
    if (args && typeof args.folder === 'string' && args.folder !== '') doc.folder = args.folder;
    if (args && typeof args.summary === 'string') doc.summary = args.summary;
    journalAdd('tagged', doc, doc.tags.join(','));
    persist({ changed: [doc] });
    return { status: 'applied', documentId: doc.id, tags: doc.tags, folder: doc.folder, summary: doc.summary };
  });
  mutating('delete_document', function (args) {
    var doc = find(args && args.documentId);
    if (!doc) return { status: 'refused', reason: 'document-unknown' };
    journalAdd('deleted', doc);
    delete byId[doc.id];
    persist({ removed: [doc.id] });
    return { status: 'deleted', documentId: doc.id };
  });
  // ---- the batch write path (the reference's edit.batch) ---------------------------------------
  // ONE transaction over the corpus: the ops apply IN ORDER to the live map and any failure restores
  // the WHOLE pre-batch snapshot, so a half-written batch never stands and the answer names the first
  // failing index (the reference's {ok:false, error, failedIndex} / {ok:true, results} shape).
  // A successful batch records ONE journal entry and emits ONE corpus-changed delta.
  function batchSnapshot() {
    return JSON.stringify(all());
  }
  function batchRestore(text) {
    var parsed = JSON.parse(text);
    byId = {};
    for (var i = 0; i < parsed.length; i++) byId[parsed[i].id] = parsed[i];
  }
  function batchApplyOp(op, index) {
    var label = 'edit-batch: op ' + index + ' (' + (op && typeof op.op === 'string' && op.op !== '' ? op.op : 'unknown') + '): ';
    if (op === null || op === undefined || typeof op !== 'object' || Object.prototype.toString.call(op) === '[object Array]') return { error: label + 'not an object' };
    if (typeof op.op !== 'string' || op.op === '') return { error: label + 'op is required' };
    if (op.op === 'createDocument') {
      if (typeof op.title !== 'string' || op.title.trim() === '') return { error: label + 'title is required' };
      var id = uniqueId(slug(op.title.trim()));
      var made = {
        id: id,
        title: op.title.trim(),
        folder: typeof op.folder === 'string' && op.folder !== '' ? op.folder : 'Drafts',
        summary: typeof op.summary === 'string' ? op.summary : '',
        body: '',
        html: '',
        links: [],
        tags: [],
      };
      setBody(made, typeof op.body === 'string' ? op.body : '');
      byId[id] = made;
      return { result: { op: 'createDocument', documentId: id }, doc: byId[id] };
    }
    var doc = find(op.documentId);
    if (!doc) return { error: label + 'document-unknown' };
    if (op.op === 'setContent') {
      if (op.body !== undefined && typeof op.body !== 'string') return { error: label + 'body must be a string' };
      if (op.html !== undefined && typeof op.html !== 'string') return { error: label + 'html must be a string' };
      if (op.body !== undefined) setBody(doc, op.body);
      if (op.html !== undefined) doc.html = op.html;
      return { result: { op: 'setContent', documentId: doc.id }, doc: doc };
    }
    if (op.op === 'setMeta') {
      if (op.title !== undefined && (typeof op.title !== 'string' || op.title.trim() === '')) return { error: label + 'title must be a non-empty string' };
      if (op.folder !== undefined && (typeof op.folder !== 'string' || op.folder === '')) return { error: label + 'folder must be a non-empty string' };
      if (op.summary !== undefined && typeof op.summary !== 'string') return { error: label + 'summary must be a string' };
      if (op.title !== undefined) doc.title = op.title.trim();
      if (op.folder !== undefined) doc.folder = op.folder;
      if (op.summary !== undefined) doc.summary = op.summary;
      return { result: { op: 'setMeta', documentId: doc.id }, doc: doc };
    }
    if (op.op === 'addTags' || op.op === 'removeTags') {
      if (!Array.isArray(op.tags)) return { error: label + 'tags must be an array' };
      var tags = (doc.tags || []).slice();
      for (var t = 0; t < op.tags.length; t++) {
        var tag = op.tags[t];
        if (typeof tag !== 'string' || tag === '') return { error: label + 'tags must be non-empty strings' };
        if (op.op === 'addTags') { if (tags.indexOf(tag) < 0) tags.push(tag); }
        else tags = tags.filter(function (held) { return held !== tag; });
      }
      doc.tags = tags;
      return { result: { op: op.op, documentId: doc.id }, doc: doc };
    }
    if (op.op === 'setTags') {
      if (!Array.isArray(op.tags)) return { error: label + 'tags must be an array' };
      var nextTags = [];
      for (var s = 0; s < op.tags.length; s++) {
        if (typeof op.tags[s] !== 'string' || op.tags[s] === '') return { error: label + 'tags must be non-empty strings' };
        if (nextTags.indexOf(op.tags[s]) < 0) nextTags.push(op.tags[s]);
      }
      doc.tags = nextTags;
      return { result: { op: 'setTags', documentId: doc.id }, doc: doc };
    }
    if (op.op === 'setLinks') {
      if (!Array.isArray(op.links)) return { error: label + 'links must be an array' };
      var links = [];
      for (var l = 0; l < op.links.length; l++) {
        var link = op.links[l];
        if (typeof link !== 'string' || link === '') return { error: label + 'links must be non-empty strings' };
        if (link === doc.id || links.indexOf(link) >= 0) continue;
        links.push(link);
      }
      doc.links = links;
      return { result: { op: 'setLinks', documentId: doc.id }, doc: doc };
    }
    if (op.op === 'deleteDocument') {
      delete byId[doc.id];
      return { result: { op: 'deleteDocument', documentId: doc.id }, doc: null, removed: doc.id };
    }
    return { error: label + 'unknown op' };
  }
  mutating('edit_batch', function (args) {
    var ops = args && args.ops;
    if (!Array.isArray(ops)) return { ok: false, error: 'edit-batch: ops must be an array', failedIndex: 0 };
    var before = batchSnapshot();
    var results = [];
    var changed = [];
    var removed = [];
    for (var i = 0; i < ops.length; i++) {
      var outcome = batchApplyOp(ops[i], i);
      if (outcome.error) {
        batchRestore(before);
        return { ok: false, error: outcome.error, failedIndex: i };
      }
      results.push(outcome.result);
      if (outcome.doc) changed.push(outcome.doc);
      if (outcome.removed) removed.push(outcome.removed);
    }
    // An empty batch is a valid no-op: no write, no journal entry, no repaint.
    if (results.length > 0) {
      journalAdd('batched', null, results.length + ' op(s)');
      persist({ changed: changed, removed: removed });
    }
    return { ok: true, results: results };
  });
  mutating('import_file', function () {
    var dialogue = ctx.dialogue('import');
    return dialogue.open().then(function (answer) {
      if (!answer || answer.status !== 'answered' || !answer.paths || answer.paths.length === 0) return { status: 'canceled' };
      return dialogue.read(answer.paths[0]).then(function (read) {
        if (!read || read.status !== 'answered' || read.text === null) return { status: 'refused', reason: read && read.reason ? read.reason : 'read-failed' };
        var importedOne = importText(read.text);
        if (importedOne.status === 'refused') return importedOne;
        return { status: 'imported', documentIds: importedOne.documentIds };
      });
    });
  });
  // THE IMPORT TOOL rides with the corpus: it is the same markdown splitter the file picker uses, so a document imported
  // by an agent and one imported by a file dialog land through ONE path.
  mutating('import_markdown', function (args) {
    var text = args && typeof args.markdown === 'string' ? args.markdown : '';
    var importedText = importText(text);
    if (importedText.status === 'refused') return importedText;
    return { status: 'imported', documentIds: importedText.documentIds };
  });
  ctx.log('astrographer-corpus', 'main half: the durable corpus, the journal and the corpus tools (emits corpus-changed quiet)');
}`

// ---- the client half: the corpus MODEL and the three panes it authors -------------------------------------------------
const client = `function (app) {
  var DOCS = ${DOC_JSON};
  var FOLDERS = ${FOLDER_JSON};
  var JOURNAL_SLOTS = 6;
  // THE MODEL (the corpus part of the app's flat client model, moved): the documents, the recent journal rows, the open
  // document and the collapsed folders. 'current' is WHICH DOCUMENT the tree marks and the cross-links pane describes — it
  // follows every open the SHELL announces ('module:astrographer-shell.document-open': the shell owns 'session.current', so
  // this module never guesses an open it did not make).
  var docs = DOCS.map(function (d) { return { id: d.id, title: d.title, folder: d.folder, summary: d.summary, body: d.body, links: d.links.slice(), tags: [] }; });
  var journal = [];
  var current = null;
  var collapsed = {};
  var recent = [];
  // The history pane's feedback line (the shell's retired 'history-log'): what the last operator gesture did.
  var historyStatus = 'No activity yet.';
  // **SLICE 0's SURFACE STATE (SPEC-impact-cascade §1.4).** revision/corpusState are the History pane's status row's;
  // impact is the last rag_impact answer's rows (the cross-links list paints ≤12 AFTER the link rows); cascade is the
  // newest bundle the Commit/Rollback controls act on. All three ride the EXISTING corpus-changed event.
  var revision = null;
  var corpusState = null;
  var impact = null;
  var cascade = null;

  // ---- **THE TREE'S OWN VIEW STATE (U7b): ITS OWNER'S FAMILY** ------------------------------------------------
  // The folder collapse and the visit order the tree paints lived in the SHELL's 'session' family while the shell painted
  // the tree. The tree's owner keeps them now, in its OWN module-only durable family — one writer per family, no duplicated
  // state: the shell keeps 'session' ('current' + the per-document display records 'verify:display' asserts) and this module
  // keeps 'corpus-view' ('collapsed', 'recent'). The family is module-only (no 'authority'), so the agent's write answers
  // 'read-only' and the record has exactly one writer.
  var VIEW_ROOT = 'corpus-view';
  function defaultView() { return { collapsed: {}, recent: [] }; }
  function repairWrite(context, address, value) {
    var write = context && typeof context.write === 'function' ? context.write : null;
    if (write === null) return { ok: false, message: 'corpus-view: the repair reached no write route' };
    var receipt = write(address, 'file', value);
    return { ok: true, op: receipt && receipt.op ? receipt.op.opId : null };
  }
  function viewShape(context) {
    var address = context && Array.isArray(context.address) ? context.address : [];
    if (address[0] !== VIEW_ROOT) return true;
    var value = context && context.value;
    var repair = function (ctx) { return repairWrite(ctx, [VIEW_ROOT], defaultView()); };
    if (address.length === 1) {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return { message: 'corpus-view: the record must be an object', repair: repair };
      var collapsedHeld = value.collapsed;
      if (collapsedHeld === undefined || collapsedHeld === null || typeof collapsedHeld !== 'object' || Array.isArray(collapsedHeld)) {
        return { message: "corpus-view: 'collapsed' must be an object", repair: repair };
      }
      for (var key in collapsedHeld) {
        if (Object.prototype.hasOwnProperty.call(collapsedHeld, key) && typeof collapsedHeld[key] !== 'boolean') {
          return { message: "corpus-view: 'collapsed." + key + "' must be a boolean", repair: repair };
        }
      }
      if (!Array.isArray(value.recent)) return { message: "corpus-view: 'recent' must be an array", repair: repair };
      for (var i = 0; i < value.recent.length; i++) {
        if (typeof value.recent[i] !== 'string') return { message: "corpus-view: 'recent[" + i + "]' must be a string", repair: repair };
      }
      return true;
    }
    if (address.length === 2 && address[1] === 'collapsed') {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return { message: "corpus-view: 'collapsed' must be an object", repair: repair };
      for (var name in value) {
        if (Object.prototype.hasOwnProperty.call(value, name) && typeof value[name] !== 'boolean') return { message: "corpus-view: 'collapsed." + name + "' must be a boolean", repair: repair };
      }
      return true;
    }
    if (address.length === 2 && address[1] === 'recent') {
      if (!Array.isArray(value)) return { message: "corpus-view: 'recent' must be an array", repair: repair };
      for (var r = 0; r < value.length; r++) if (typeof value[r] !== 'string') return { message: "corpus-view: 'recent[" + r + "]' must be a string", repair: repair };
      return true;
    }
    return true;
  }
  function installViewConstraint() {
    try {
      app.store.addConstraint({ id: 'corpus-view-shape', address: [VIEW_ROOT] }, viewShape).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('corpus-view', 'constraint refused: ' + answer.message);
      }).catch(function (error) { app.log('corpus-view', 'constraint install failed: ' + String(error)); });
    } catch (error) { app.log('corpus-view', 'constraint install threw: ' + String(error)); }
  }
  function persistView() {
    try {
      app.store.write([VIEW_ROOT], 'file', { collapsed: collapsed, recent: recent.slice(0, 10) }).then(function (answer) {
        if (answer && answer.status === 'refused') app.log('corpus-view', 'write refused: ' + answer.message);
      }).catch(function (error) { app.log('corpus-view', 'write failed: ' + String(error)); });
    } catch (error) { app.log('corpus-view', 'write threw: ' + String(error)); }
  }
  // THE READ MIRRORS THE SHELL'S SESSION READ (the tiered read answers the family's members, each possibly wrapped): the
  // record's own copy is adopted and the tree repaints, so a SECOND boot paints the fold the first one recorded.
  function ensureView() {
    try {
      app.store.readTiered([VIEW_ROOT]).then(function (node) {
        if (!node || typeof node !== 'object') return;
        var collapsedHeld = node.collapsed;
        if (collapsedHeld && typeof collapsedHeld === 'object' && !Array.isArray(collapsedHeld) && collapsedHeld.value === undefined) {
          var next = {};
          for (var key in collapsedHeld) {
            if (key === '_tier' || !Object.prototype.hasOwnProperty.call(collapsedHeld, key)) continue;
            var heldFlag = collapsedHeld[key];
            next[key] = heldFlag && typeof heldFlag === 'object' ? !!heldFlag.value : !!heldFlag;
          }
          collapsed = next;
        } else if (collapsedHeld && typeof collapsedHeld === 'object' && collapsedHeld.value !== undefined) {
          var inner = collapsedHeld.value;
          if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
            var adopt = {};
            for (var name in inner) if (Object.prototype.hasOwnProperty.call(inner, name) && typeof inner[name] === 'boolean') adopt[name] = inner[name];
            collapsed = adopt;
          }
        }
        var recentHeld = node.recent;
        var list = recentHeld && typeof recentHeld === 'object' && !Array.isArray(recentHeld) ? recentHeld.value : recentHeld;
        if (Array.isArray(list)) recent = list.filter(function (id) { return typeof id === 'string'; }).slice(0, 10);
        renderNav();
      }).catch(function (error) { app.log('corpus-view', 'read failed: ' + (error && error.message ? error.message : String(error))); });
    } catch (error) { app.log('corpus-view', 'read threw: ' + String(error)); }
  }
  function noteRecent(id) {
    var next = [id];
    for (var i = 0; i < recent.length; i++) if (recent[i] !== id) next.push(recent[i]);
    next = next.slice(0, 10);
    var same = next.length === recent.length;
    for (var j = 0; same && j < next.length; j++) if (next[j] !== recent[j]) same = false;
    recent = next;
    if (!same) persistView();
  }

  // THE PANE FORESTS ARE CONTRIBUTED AT THE MODULE'S OWN EVALUATION (the static composition path), then PAINTED into
  // the bodies the host composed for them. A body's list container is the render space this module owns: 'mount'
  // resolves it through paneBody('astrographer-corpus', <paneId>), so a foreign space answers a refusal VALUE and the
  // pane keeps the last paint.
  var paneContributions = ${JSON.stringify([navPane, crossPane, historyPane])};
  for (var paneIndex = 0; paneIndex < paneContributions.length; paneIndex++) {
    var halves = paneContributions[paneIndex];
    for (var half = 0; half < halves.length; half++) app.graph(halves[half]);
  }
  // The shape is registered at the module's FIRST INSTANT — before any action, paint or boot read — so the host's family
  // seed and every later write are already under it.
  installViewConstraint();
  // THE MENU ITEM (C-6, the menu-file slot): the module's OWN tool as the item's role. The dependency edge that makes
  // the contribution lawful is declared in the manifest ('requires: menus', C-6/CH-185).
  app.graph({ parent: 'menu-file', nodes: [{ type: 'div', css: { classes: ['menu-item'] }, props: { role: 'module:astrographer-corpus.import_markdown' }, content: 'Import markdown (corpus)…' }] });

  function renderForest(listId, forest) {
    try { return app.render.mount(listId, forest); } catch (error) { return { status: 'contained' }; }
  }
  function textNode(id, content, classes) {
    return { type: 'div', css: { id: id, classes: classes }, props: { id: id }, content: content };
  }
  function rowNode(prefix, index, content, classes, data) {
    var id = prefix + '-slot-' + index;
    var props = { id: id };
    if (data && typeof data.doc === 'string') props['data-doc'] = data.doc;
    if (data && typeof data.folder === 'string') props['data-folder'] = data.folder;
    // The impact/cascade rows carry their REASON as a data member (the item's text lives in the tool answer, not the DOM).
    if (data && typeof data.reason === 'string') props['data-reason'] = data.reason;
    // **C3's ITEM EVIDENCE ON THE ROW** (a chunk-derived item names its basis and, for a positional \`#pre/\` id, its
    // instability): the item's TEXT still lives in the tool answer, but WHICH BASIS implicated it — and whether a caller
    // must re-check it after a mid-document delete — is what a person reading the pane needs to know.
    if (data && (data.basis === 'chunk' || data.basis === 'fact')) props['data-basis'] = data.basis;
    if (data && Array.isArray(data.bases) && data.bases.length > 1) props['data-bases'] = data.bases.join(',');
    if (data && data.unstable === true) props['data-unstable'] = '1';
    return { type: 'div', css: { id: id, classes: classes }, props: props, content: content, handlers: [{ name: prefix + '-row', event: 'click' }] };
  }
  function docById(id) {
    for (var i = 0; i < docs.length; i++) if (docs[i].id === id) return docs[i];
    return null;
  }

  function renderNav() {
    var order = [];
    for (var f = 0; f < FOLDERS.length; f++) order.push(FOLDERS[f]);
    for (var n = 0; n < docs.length; n++) {
      var folderName = String(docs[n].folder || '');
      if (folderName !== '' && order.indexOf(folderName) < 0) order.push(folderName);
    }
    var entries = [];
    var seen = {};
    for (var o = 0; o < order.length; o++) {
      var folder = order[o];
      var members = [];
      for (var d = 0; d < docs.length; d++) if (String(docs[d].folder || '') === folder) members.push(docs[d]);
      if (members.length === 0) continue;
      entries.push({ kind: 'folder', folder: folder, count: members.length });
      // **A FOLDED FOLDER'S MEMBERS ARE HIDDEN, NOT MOVED (U7b, host-side fix)**: 'seen' used to be filled only on the
      // UNCUT branch, so a collapsed folder's documents fell through to the unfiled tail below and were painted as loose
      // rows at the end of the tree — the fold changed the indentation and nothing else (measured live: the member row was
      // still on screen after the fold). Every member is marked as PLACED here, then the folded branch skips its rows.
      for (var m = 0; m < members.length; m++) seen[members[m].id] = true;
      if (collapsed[folder]) continue;
      for (var n2 = 0; n2 < members.length; n2++) entries.push({ kind: 'doc', doc: members[n2] });
    }
    for (var x = 0; x < docs.length; x++) if (!seen[docs[x].id]) entries.push({ kind: 'doc', doc: docs[x] });
    var forest = [];
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      if (entry.kind === 'folder') forest.push(rowNode('corpus-nav', i, (collapsed[entry.folder] ? '▸ ' : '▾ ') + entry.folder + ' (' + entry.count + ')', ['is-clickable', 'astro-folder'], { folder: entry.folder }));
      else forest.push(rowNode('corpus-nav', i, entry.doc.title, current && current.id === entry.doc.id ? ['is-clickable', 'astro-row', 'is-current'] : ['is-clickable', 'astro-row'], { doc: entry.doc.id }));
    }
    // **THE RECENT SECTION (U7b — ported from the shell's retired pane)**: the visit order THIS MODULE keeps in its own
    // 'corpus-view' family, drawn only for documents the corpus still holds, newest first, five rows.
    var shownRecent = [];
    for (var r = 0; r < recent.length && shownRecent.length < 5; r++) {
      var held = docById(recent[r]);
      if (held !== null) shownRecent.push(held);
    }
    if (shownRecent.length > 0) {
      forest.push(textNode('corpus-nav-recent-title', 'Recent', ['hint', 'astro-folder']));
      for (var s = 0; s < shownRecent.length; s++) forest.push(rowNode('corpus-recent', s, shownRecent[s].title, ['is-clickable', 'astro-row'], { doc: shownRecent[s].id }));
    }
    return renderForest('corpus-doc-nav-list', forest);
  }

  function renderCross() {
    var entries = [];
    if (current) for (var i = 0; i < current.links.length; i++) entries.push(docById(current.links[i]) || { id: current.links[i], title: current.links[i] });
    var forest = [textNode('corpus-crosslinks-title', current ? 'Links of ' + current.title : 'Links (open a document)', ['hint'])];
    for (var s = 0; s < entries.length; s++) forest.push(rowNode('corpus-cross', s, entries[s].title, ['is-clickable', 'astro-row'], { doc: entries[s].id }));
    // **THE IMPACT ROWS ARE APPENDED AFTER THE LINK ROWS (SPEC §1.4)**: corpus-cross-slot-0 stays the link row, and the
    // row press reuses the existing document-pick (no new event). The text lives in the tool answer; the DOM carries the
    // document id and the reason only.
    if (impact !== null && Object.prototype.toString.call(impact.items) === '[object Array]' && impact.items.length > 0) {
      // THE ENGINE'S STATE IS NAMED BESIDE THE TITLE (C3): a cascade the engine could not answer is PARTIAL, and the
      // operator — not only the agent — must be able to see that.
      var engineNote = impact.engineState === 'unavailable' ? ' · engine unavailable' : '';
      forest.push(textNode('corpus-impact-title', 'Impact of ' + String(impact.title || impact.documentId) + ' (' + String(impact.items.length) + ')' + engineNote, ['hint', 'astro-folder']));
      for (var k = 0; k < 12 && k < impact.items.length; k++) {
        var item = impact.items[k];
        if (!item || typeof item.documentId !== 'string') continue;
        forest.push(rowNode('corpus-impact', k, String(item.reason || '') + ' · ' + String(item.title || item.documentId) + (item.unstable === true ? ' · positional' : ''), ['is-clickable', 'astro-row'], { doc: item.documentId, reason: String(item.reason || ''), basis: item.basis, bases: item.bases, unstable: item.unstable === true }));
      }
    }
    return renderForest('corpus-crosslinks-list', forest);
  }

  // The status row names the CORPUS STATE and the REVISION (review §7.9): ready is SILENCE, in-memory/loading are
  // NAMED, and · rev <n> stands whenever a revision is known — so a corpus that cannot persist is never silent.
  function statusText() {
    var parts = [];
    if (corpusState === 'loading' || corpusState === 'in-memory') parts.push('corpus ' + corpusState);
    if (typeof revision === 'number') parts.push('rev ' + String(revision));
    if (parts.length === 0) return historyStatus;
    return historyStatus + ' · ' + parts.join(' · ');
  }

  function renderHistory() {
    // The status line is the shell's retired 'history-log' (the open/refresh feedback): it is the FIRST row of the list the
    // owner paints, so it is always reachable in the pane's scrollport and it is never a second writer's node.
    var forest = [textNode('corpus-history-status', statusText(), ['hint'])];
    for (var s = 0; s < JOURNAL_SLOTS && s < journal.length; s++) {
      var entry = journal[s];
      forest.push(textNode('corpus-journal-slot-' + s, entry.action + ': ' + (entry.title || entry.documentId || ''), ['astro-row']));
    }
    // **THE CASCADE BLOCK (SPEC §1.4)**: the state line, the bundle's items and the two controls, painted into the history
    // list the module already owns. The controls call the module's OWN tools (app.call, declared in requests).
    if (cascade !== null) {
      var items = Object.prototype.toString.call(cascade.items) === '[object Array]' ? cascade.items : [];
      forest.push(textNode('corpus-cascade-state', 'Cascade ' + String(cascade.id) + ' · ' + String(cascade.state) + ' · ' + String(items.length) + ' item(s)', ['hint', 'astro-folder']));
      for (var c = 0; c < 12 && c < items.length; c++) {
        var held = items[c];
        if (!held || typeof held.documentId !== 'string') continue;
        forest.push(rowNode('corpus-cascade', c, String(held.reason || '') + ' · ' + String(held.title || held.documentId) + ' · ' + String(held.state || 'pending'), ['is-clickable', 'astro-row'], { doc: held.documentId, reason: String(held.reason || '') }));
      }
      forest.push({ type: 'button', css: { id: 'corpus-cascade-commit', classes: ['btn'] }, props: { id: 'corpus-cascade-commit' }, content: 'Commit', handlers: [{ name: 'corpus-cascade-commit', event: 'click' }] });
      forest.push({ type: 'button', css: { id: 'corpus-cascade-rollback', classes: ['btn'] }, props: { id: 'corpus-cascade-rollback' }, content: 'Rollback', handlers: [{ name: 'corpus-cascade-rollback', event: 'click' }] });
    }
    forest.push({ type: 'button', css: { id: 'corpus-refresh-ui', classes: ['btn'] }, props: { id: 'corpus-refresh-ui' }, content: 'Refresh', handlers: [{ name: 'corpus-refresh-ui', event: 'click' }] });
    return renderForest('corpus-history-list', forest);
  }

  function paintAll() {
    renderNav();
    renderCross();
    renderHistory();
  }

  function normalizeDoc(d, old) {
    return {
      id: d.id,
      title: d.title,
      folder: d.folder,
      summary: d.summary != null ? d.summary : old && old.summary != null ? old.summary : '',
      body: d.body != null ? d.body : old && old.body != null ? old.body : '',
      links: Array.isArray(d.links) ? d.links.slice() : old && Array.isArray(old.links) ? old.links.slice() : [],
      tags: Array.isArray(d.tags) ? d.tags.slice() : [],
    };
  }

  // THE EVENT IS THE MESSAGE, THE PAINT IS THE RECEIVER'S (D-461): the main half emits 'corpus-changed' quiet, so the host
  // asks for no pane re-emission — this handler authors the next forest itself, in ITS OWN three panes, and nowhere else.
  function onCorpusChanged(event) {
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
      if (Array.isArray(data.removed)) docs = docs.filter(function (doc) { return data.removed.indexOf(doc.id) < 0; });
    }
    if (Array.isArray(data.journal)) journal = data.journal.slice();
    // **SLICE 0's MEMBERS ON THE SAME EVENT**: the readiness/revision the status row paints, the impact rows the cross-links
    // list appends, and the newest bundle the two controls act on.
    if (typeof data.revision === 'number') revision = data.revision;
    if (typeof data.corpusState === 'string') corpusState = data.corpusState;
    if (data.impact !== undefined && data.impact !== null && typeof data.impact === 'object') impact = data.impact;
    if (data.cascade !== undefined && data.cascade !== null && typeof data.cascade === 'object') cascade = data.cascade;
    if (current) current = docById(current.id);
    paintAll();
  }
  app.events.on('module:astrographer-corpus.corpus-changed', onCorpusChanged);

  // THE PREFIXED ACTIONS: action names are GLOBAL in the renderer's name table, so every one of this module's carries its
  // own prefix — a bare 'nav-row' would be the app's, and a collision resolves silently.
  // **THE OPEN ROUTE MOVED WITH THE TREE (U7b)**: modules cannot call each other, and the shell is the ONE opener (it owns
  // 'session.current' and emits 'document-open' to the stage), so a row click here is the module's own QUIET EVENT
  // 'module:astrographer-corpus.document-pick {documentId}' — ONE new name — and the shell subscribes and opens on its
  // EXISTING path. The row also marks its own current/recent optimistically so the pane answers at the press, and the shell's
  // announcement converges the same state a turn later (idempotent).
  function pick(id) {
    if (typeof id !== 'string' || id === '') return { status: 'empty' };
    var held = docById(id);
    if (held !== null) current = held;
    noteRecent(id);
    if (held !== null) historyStatus = 'opened ' + held.title;
    paintAll();
    try {
      app.events.emit('document-pick', { documentId: id }, { quiet: true });
    } catch (error) { app.log('document-pick', 'emit threw: ' + String(error)); }
    return { status: 'picking', id: id };
  }
  app.action('corpus-nav-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    var folder = props['data-folder'];
    if (typeof folder === 'string' && folder !== '') {
      collapsed[folder] = !collapsed[folder];
      persistView();
      renderNav();
      return { status: 'folder', folder: folder, collapsed: collapsed[folder] === true };
    }
    var id = props['data-doc'];
    if (typeof id !== 'string' || id === '') return { status: 'empty' };
    return pick(id);
  });
  app.action('corpus-cross-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    return pick(props['data-doc']);
  });
  // The Recent section's rows (ported from the shell's 'recent-row'): a click opens the document through the same pick.
  app.action('corpus-recent-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    return pick(props['data-doc']);
  });
  // **THE IMPACT ROW REUSES THE EXISTING OPEN ROUTE (SPEC §1.4)**: a row press is a document-pick, exactly like a tree or
  // cross-link row — no new event, no new opener.
  app.action('corpus-impact-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    return pick(props['data-doc']);
  });
  app.action('corpus-cascade-row', function (ctx) {
    var props = ctx.node && ctx.node.props ? ctx.node.props : {};
    return pick(props['data-doc']);
  });
  // **THE TWO CONTROLS (SPEC §1.4)**: each calls the module's OWN tool through app.call (declared in requests); the tool's
  // event converges the state line a turn later, so the control never invents the outcome.
  function cascadeCall(label, tool, args) {
    if (cascade === null) {
      historyStatus = 'no cascade to ' + label;
      paintAll();
      return { status: 'empty' };
    }
    var held = cascade.id;
    historyStatus = label + ' ' + String(held) + '…';
    paintAll();
    return Promise.resolve(app.call(tool, args)).then(function (answer) {
      var value = answer && answer.status === 'answered' ? answer.value : null;
      var refused = value === null || value === undefined || value.status === 'refused' || value.ok === false;
      // **A PARTIAL IS NOT AN ANSWERED PRESS** (\`SPEC-batched-commit\` §13): a commit whose corpus leg AND graph landed but whose
      // post-commit side effect failed answers \`committed\` with \`partial:true\` — the operator's status line must say so, or the
      // pane reports success for an act the tool called \`cascade-partial\`.
      var partial = refused !== true && value !== null && typeof value === 'object' && value.partial === true;
      var reason = refused ? String((value && (value.reason || value.message)) || (answer && (answer.reason || answer.message)) || 'unknown') : (partial === true ? String(value.reason || 'cascade-partial') : '');
      historyStatus = refused
        ? label + ' refused (' + String(held) + '): ' + reason
        : (partial === true ? label + ' PARTIAL (' + String(held) + '): ' + reason : label + ' answered (' + String(held) + ')');
      paintAll();
      return value === null || value === undefined ? { status: 'refused', reason: reason } : value;
    }, function (error) {
      historyStatus = label + ' failed (' + String(held) + '): ' + String(error && error.message ? error.message : error);
      paintAll();
      return { status: 'refused', reason: 'call-failed' };
    });
  }
  // **THE COMMIT CONTROL SENDS THE BUNDLE'S OWN WRITES (D-97)**: it used to send \`writes: []\` — the payload the engine's
  // guide refuses to call a write ("nothing was asked") — so the operator's press committed nothing while the tool still
  // answered \`committed\`, bumped the revision and journaled \`cascade-committed\`. The pane holds the bundle's ITEM
  // DOCUMENTS (\`cascade.items\`) and never their pending TEXT, so the write set it can build honestly is ONE BODY-LESS
  // write per writable item: the commit then takes their pre-images (a real undo point) and cannot overwrite text it
  // cannot see. What the pane must NOT do is commit a set it cannot see — a truncated view is refused HERE, by name,
  // rather than committed short (the tool refuses an empty list, so a silent \`[]\` is closed on both sides).
  app.action('corpus-cascade-commit', function () {
    if (cascade === null) {
      historyStatus = 'no cascade to commit';
      paintAll();
      return { status: 'empty' };
    }
    var items = Object.prototype.toString.call(cascade.items) === '[object Array]' ? cascade.items : [];
    var writes = [];
    for (var i = 0; i < items.length; i++) {
      var held = items[i];
      if (held === null || typeof held !== 'object' || typeof held.documentId !== 'string' || held.documentId === '') continue;
      if (held.state === 'skipped' || held.state === 'external' || held.state === 'deferred') continue;
      writes.push({ documentId: held.documentId });
    }
    if (cascade.truncated === true || writes.length === 0) {
      var why = cascade.truncated === true ? 'the bundle view is truncated — the item set is not the whole bundle' : 'the bundle names no writable item';
      historyStatus = 'commit refused (' + String(cascade.id) + '): ' + why;
      paintAll();
      return { status: 'refused', reason: 'cascade-empty' };
    }
    return cascadeCall('commit', 'cascade_commit', { cascadeId: cascade.id, writes: writes });
  });
  app.action('corpus-cascade-rollback', function () {
    return cascadeCall('rollback', 'cascade_rollback', { cascadeId: cascade === null ? '' : cascade.id });
  });
  app.action('corpus-refresh-ui', function () {
    historyStatus = 'refreshed from the module model';
    paintAll();
    return { status: 'refreshed' };
  });

  // **THE SHELL'S OPEN IS THE TREE'S CURRENT MARKER (U7b)**: the shell owns 'session.current', so this module never invents
  // an open — it adopts the one the shell announces (the operator's pick, the boot open of the persisted default, the search
  // pane's row) and records it as the tree's newest visit. The event is the shell's existing 'document-open', not a new name.
  app.events.on('module:astrographer-shell.document-open', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.documentId !== 'string' || data.documentId === '') return;
    var held = docById(data.documentId);
    if (held !== null) current = held;
    noteRecent(data.documentId);
    paintAll();
  });

  paintAll(); // the seed the durable load starts from; the main half's emit repaints the truth on the first turn
  ensureView(); // the tree's own view state (fold + visit order) — a second boot paints what the first one recorded
  // **THE SHELL'S EDITOR WRITES HERE** (U6b). The corpus is THIS module's record and a module may not 'ctx.call' a foreign
  // tool (the review's §4), so the shell requests a save on the bus; this half performs it through ITS OWN 'edit_set_content'
  // (declared in 'requests') and reports the outcome with the request's id. The write itself emits 'corpus-changed', so the
  // shell's mirror — and this module's own panes — repaint from the same turn that stored the text.
  var SAVE_REQUEST = 'module:astrographer-shell.save';
  app.events.on(SAVE_REQUEST, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.requestId !== 'number' || typeof data.documentId !== 'string' || data.documentId === '') return;
    var requestId = data.requestId;
    var documentId = data.documentId;
    function reply(answer) {
      var value = answer && answer.status === 'answered' ? answer.value : null;
      var applied = value !== null && value !== undefined && value.status === 'applied';
      var reason = applied ? '' : String((answer && (answer.reason || answer.message)) || (value && value.reason) || 'not-applied');
      try {
        app.events.emit('save-result', { requestId: requestId, documentId: documentId, status: applied ? 'applied' : 'refused', reason: reason }, { quiet: true });
      } catch (error) { app.log('save-result', 'emit threw: ' + String(error)); }
    }
    try {
      Promise.resolve(app.call('edit_set_content', {
        documentId: documentId,
        body: typeof data.body === 'string' ? data.body : '',
        html: typeof data.html === 'string' ? data.html : '',
      })).then(reply).catch(function (error) { reply({ status: 'refused', reason: error && error.message ? error.message : String(error) }); });
    } catch (error) { reply({ status: 'refused', reason: error && error.message ? error.message : String(error) }); }
  });
  app.log('astrographer-corpus', 'client half: three owned panes, repainted from module:astrographer-corpus.corpus-changed');
}`

const manifest: AppModuleManifest = {
  name: 'astrographer-corpus',
  // 1.1.0 — U7b: the shell's three duplicate corpus-content panes retired INTO this module: its tree/cross-links/history
  // panes now carry the shell's unique features (the Recent section, the persisted folder collapse, the row open route) and
  // the tree's view state lives in this module's own `corpus-view` family.
  // 1.5.0 — R1 (`2026-12-16`): the `corpus-busy` gate retries a mutating tool ONCE after `BUSY_RETRY_MS` (60 ms) and still
  // refuses when the second look finds the writer; closes D-82 (the shell's coalesced trailing save, 1 ms old, used to
  // kill a fresh-profile `verify` at check 183). No tool, pane, event or answer field changed.
  // 1.6.0 — E1b (`2026-12-17`): `rag_impact`/`cascade_create` take `basis:['links','chunks','facts']` (all three by
  // DEFAULT). The `facts` basis rides the SAME one request and its EXTENDED reply (`facts:[…]`), adds the two reason words
  // `fact-home`/`fact-citation` to the ruled precedence, unions `'fact'` into the item's `bases`, attaches the matched fact
  // rows to the item (and their KEYS to a bundle item), and counts them (`counts.factHome`/`factCitation`). No new tool,
  // no new pane, no new event.
  // 1.7.0 — C5 (`2026-12-17`): the two feed members the graph view marks from get their FULL, STATED shape. The `impact`
  // member carries the whole bounded row set (≤120, projected: no fact ROWS, the fact KEYS a bundle item already carries)
  // with `counts` and `truncated`; the `cascade` member (bundleView) gains `counts.items`, `truncated` and the recorded
  // `engineState`/`engineReason`, and its `items` window becomes the whole bundle (≤50) instead of the pane's first 12.
  // No new tool, no new pane, no new event and no new field on any tool ANSWER.
  // 1.8.0 — ER2 (`2026-12-17`): the cache-drop op set widens from ONE fact op to THREE. ER-02's fact UPDATE can RE-POINT a citation
  // (exactly what a cached impact reply names) and its DELETE retires a fact outright, so `gnosis-changed` with `updateFact` or
  // `deleteFact` drops the cached replies exactly as `createFact` does; `updateDocument` stays the negative control. No new tool,
  // no new pane, no new event and no new member — the same quiet event, one more op discriminator.
  // 1.9.0 — D-96/D-97 (`2026-12-20`): the CASCADE COMMIT'S WRITE SCOPE and its EMPTY BATCH. `cascade_commit` refuses a write whose
  // `documentId` is not an item of the bundle, by name at its index (`cascade-foreign-document`, checked BEFORE any pre-image or
  // apply — before this, the pre-image loop was filtered to the bundle's items and the apply loop was not, so a foreign document was
  // written with nothing to restore it and `cascade_rollback` answered `rolled-back`/`restored:0` anyway), and refuses an empty or
  // no-op write list (`cascade-empty` naming the bundle) instead of taking no pre-image, applying nothing, bumping the revision and
  // answering `committed`. The pane's Commit control now sends the bundle's OWN items (one body-less write per writable item) rather
  // than the hard-coded `writes: []`; a truncated view or an empty item set is refused IN THE PANE. No new tool, no new pane, no new
  // event; two new refusal shapes on one existing tool's answer.
  // 1.11.0 — the ENGINE COMMIT ARM (`2026-12-20`, `SPEC-batched-commit` §10.3's second leg, §13 AS BUILT). After the intent and the
  // corpus leg, `cascade_commit` issues the batch OVER THE BUS (`kind:'batch-commit'`, its own stated clock `COMMIT_TIMEOUT_MS` =
  // 12000 ms) and the answer decides the record: a clean commit writes `engineReceipt {commitTokens, cursor, appliedAt}`; an
  // `applied:false` restores the corpus from the snapshot (same revision), re-marks the bundle `open` and KEEPS the intent (a
  // re-commit refuses `cascade-committing`); an `applied:true` is `cascade-partial` on a bundle that IS committed (`enginePartial`
  // names the failed side effect); no answer leaves the bundle `committing` as `batch-commit-timeout`, never retried (re-derive). A
  // mirror owner with no store makes NO ask at all (`prepared.unavailable`, D-79's engine-less deployment). §10.2's option-B
  // refusal becomes PER ITEM: an item preparation could not express carries `state:'deferred'`, `cascade_commit` refuses it by name
  // (`cascade-item-deferred`), and the pane's Commit filter skips it. No new tool, no new pane, no new event; one new kind on the
  // existing pair, four new words and three new members on the commit's answer.
  version: '1.12.0',
  // THE DEPENDENCY EDGE THE MENU CONTRIBUTION NEEDS (C-6/CH-185): a module may inject items into the 'menus' pane's slots
  // only when it requires 'menus', and the item's role must be one of its OWN declared tools.
  requires: { modules: [{ name: 'menus', versionRange: '>=1' }] },
  capabilities: {
    // THE DURABLE CORPUS (the blob this module already used as 'ctx.storage('corpus')'): a declared root, so the host
    // keeps the jail and the grant and the file lands under this module's own directory.
    storage: [{ name: 'corpus' }],
    // THE JOURNAL IS THE MAIN-STORE RECORD (D-467/D-468): the address is declared so the write and the shape pair are the
    // module's own. **DURING THE STRANGLER THE APP DECLARES IT TOO** — two writers on one address until U6, a hazard this
    // unit records rather than hides.
    addresses: [['astrographer-journal'], ['cascades']],
    // THE CORPUS TOOLS, under the ids the app also answers ('declaration-duplicate' is a log line, D-44; the handlers and
    // the public leaves are per-module, so nothing is shadowed).
    tools: ["rag_list_documents","rag_get_document","edit_create_node","edit_delete_node","edit_set_edge","edit_merge_node","edit_split_node","rag_list_nodes","rag_get_edges","rag_backlinks","rag_bulk_tag","rag_bulk_delete","rag_folders","rag_replace_in_corpus","rag_health","rag_diff","rag_recent","rag_word_count","rag_check","rag_cleanup_links","rag_export_json","rag_import_json","rag_tag_rename","rag_tag_delete","rag_link_graph","rag_orphans","rag_broken_links","rag_toc","rag_tag_cloud","rag_rename_folder","rag_delete_folder","rag_merge_documents","rag_split_document","rag_related","rag_duplicate_document","rag_append_content","rag_move_folder","set_doc_links","add_tags","remove_tags","rag_stats","journal_append","rag_journal","export_markdown","export_markdown_file","import_directory","edit_set_content","create_document","rename_document","set_doc_meta","delete_document","edit_batch","import_file","import_markdown","rag_impact","cascade_create","cascade_add","cascade_remove","cascade_get","cascade_list","cascade_commit","cascade_rollback"],
    // THE AGENT SURFACE UNDER NEW LEAVES: 'app-namespace-claimed' refuses the WHOLE module on a duplicate public name, so
    // every leaf here is prefixed and the app's 'rag.*' set is untouched.
    publicTools: [
      { tool: 'rag_list_documents', name: 'corpus_documents' },
      { tool: 'rag_get_document', name: 'corpus_document' },
      { tool: 'create_document', name: 'corpus_create' },
      { tool: 'rename_document', name: 'corpus_rename' },
      { tool: 'set_doc_meta', name: 'corpus_meta' },
      { tool: 'delete_document', name: 'corpus_delete' },
      { tool: 'edit_set_content', name: 'corpus_set_content' },
      { tool: 'set_doc_links', name: 'corpus_set_links' },
      { tool: 'add_tags', name: 'corpus_add_tags' },
      { tool: 'remove_tags', name: 'corpus_remove_tags' },
      { tool: 'rag_stats', name: 'corpus_stats' },
      { tool: 'rag_journal', name: 'corpus_journal' },
      { tool: 'journal_append', name: 'corpus_journal_append' },
      { tool: 'rag_folders', name: 'corpus_folders' },
      { tool: 'rag_health', name: 'corpus_health' },
      { tool: 'rag_toc', name: 'corpus_toc' },
      { tool: 'rag_related', name: 'corpus_related' },
      { tool: 'rag_diff', name: 'corpus_diff' },
      { tool: 'rag_recent', name: 'corpus_recent' },
      { tool: 'rag_word_count', name: 'corpus_word_count' },
      { tool: 'rag_export_json', name: 'corpus_export_json' },
      { tool: 'rag_import_json', name: 'corpus_import_json' },
      { tool: 'export_markdown', name: 'corpus_export' },
      { tool: 'import_markdown', name: 'corpus_import' },
      // **SLICE 0 (SPEC-impact-cascade §1)**: the impact read and the cascade family's leaves. `rag_impact` is its OWN
      // leaf because it is the only surface that answers `reason`/`path`/`truncated` (rag_related/rag_backlinks stay as
      // they are — reference parity).
      { tool: 'rag_impact', name: 'corpus_impact' },
      { tool: 'cascade_create', name: 'corpus_cascade_create' },
      { tool: 'cascade_add', name: 'corpus_cascade_add' },
      { tool: 'cascade_remove', name: 'corpus_cascade_remove' },
      { tool: 'cascade_get', name: 'corpus_cascade_get' },
      { tool: 'cascade_list', name: 'corpus_cascade_list' },
      { tool: 'cascade_commit', name: 'corpus_cascade_commit' },
      { tool: 'cascade_rollback', name: 'corpus_cascade_rollback' },
      { tool: 'import_file', name: 'corpus_import_file' },
      { tool: 'import_directory', name: 'corpus_import_directory' },
      { tool: 'export_markdown_file', name: 'corpus_export_file' },
      { tool: 'edit_batch', name: 'corpus_batch' },
      { tool: 'rag_list_nodes', name: 'corpus_list_nodes' },
      { tool: 'rag_get_edges', name: 'corpus_get_edges' },
      { tool: 'rag_backlinks', name: 'corpus_backlinks' },
      { tool: 'rag_bulk_tag', name: 'corpus_bulk_tag' },
      { tool: 'rag_bulk_delete', name: 'corpus_bulk_delete' },
      { tool: 'rag_orphans', name: 'corpus_orphans' },
      { tool: 'rag_broken_links', name: 'corpus_broken_links' },
      { tool: 'rag_tag_cloud', name: 'corpus_tag_cloud' },
      { tool: 'rag_check', name: 'corpus_check' },
      { tool: 'rag_cleanup_links', name: 'corpus_cleanup_links' },
      { tool: 'rag_link_graph', name: 'corpus_link_graph' },
      { tool: 'rag_merge_documents', name: 'corpus_merge' },
      { tool: 'rag_split_document', name: 'corpus_split' },
      { tool: 'rag_duplicate_document', name: 'corpus_duplicate' },
      { tool: 'rag_append_content', name: 'corpus_append' },
      { tool: 'rag_move_folder', name: 'corpus_move_folder' },
      { tool: 'rag_rename_folder', name: 'corpus_rename_folder' },
      { tool: 'rag_delete_folder', name: 'corpus_delete_folder' },
      { tool: 'rag_tag_rename', name: 'corpus_tag_rename' },
      { tool: 'rag_tag_delete', name: 'corpus_tag_delete' },
      { tool: 'rag_replace_in_corpus', name: 'corpus_replace' },
      { tool: 'edit_create_node', name: 'corpus_create_node' },
      { tool: 'edit_delete_node', name: 'corpus_delete_node' },
      { tool: 'edit_set_edge', name: 'corpus_set_edge' },
      { tool: 'edit_merge_node', name: 'corpus_merge_node' },
      { tool: 'edit_split_node', name: 'corpus_split_node' },
      // **THE REFERENCE'S OWN LEAVES** (U6b): the app published these 56 names and the app is DELETED, so each one is
      // re-declared HERE, on the module that ANSWERS its tool — the MCP parity pin (§2b) survives the deletion instead of
      // losing its counterparts. A duplicate NAME would refuse the whole module; a tool with two names is a spelling.
      { tool: 'rag_list_documents', name: 'list_documents' },
      { tool: 'rag_get_document', name: 'get_document' },
      { tool: 'rag_backlinks', name: 'backlinks' },
      { tool: 'edit_set_content', name: 'set_content' },
      { tool: 'create_document', name: 'create_document' },
      { tool: 'rename_document', name: 'rename_document' },
      { tool: 'set_doc_meta', name: 'set_doc_meta' },
      { tool: 'delete_document', name: 'delete_document' },
      { tool: 'import_file', name: 'import_file' },
      { tool: 'import_directory', name: 'import_directory' },
      { tool: 'export_markdown_file', name: 'export_file' },
      { tool: 'rag_related', name: 'related' },
      { tool: 'rag_diff', name: 'diff' },
      { tool: 'edit_batch', name: 'batch' },
      { tool: 'edit_create_node', name: 'create_node' },
      { tool: 'edit_delete_node', name: 'delete_node' },
      { tool: 'edit_set_edge', name: 'set_edge' },
      { tool: 'edit_merge_node', name: 'merge_node' },
      { tool: 'edit_split_node', name: 'split_node' },
      { tool: 'rag_list_nodes', name: 'list_nodes' },
      { tool: 'rag_get_edges', name: 'get_edges' },
      { tool: 'rag_recent', name: 'recent' },
      { tool: 'rag_word_count', name: 'word_count' },
      { tool: 'rag_check', name: 'check' },
      { tool: 'rag_cleanup_links', name: 'cleanup_links' },
      { tool: 'rag_export_json', name: 'export_json' },
      { tool: 'rag_import_json', name: 'import_json' },
      { tool: 'rag_tag_rename', name: 'tag_rename' },
      { tool: 'rag_tag_delete', name: 'tag_delete' },
      { tool: 'rag_link_graph', name: 'link_graph' },
      { tool: 'rag_orphans', name: 'orphans' },
      { tool: 'rag_broken_links', name: 'broken_links' },
      { tool: 'rag_toc', name: 'toc' },
      { tool: 'rag_tag_cloud', name: 'tag_cloud' },
      { tool: 'rag_rename_folder', name: 'rename_folder' },
      { tool: 'rag_delete_folder', name: 'delete_folder' },
      { tool: 'rag_merge_documents', name: 'merge' },
      { tool: 'rag_split_document', name: 'split' },
      { tool: 'rag_bulk_tag', name: 'bulk_tag' },
      { tool: 'rag_bulk_delete', name: 'bulk_delete' },
      { tool: 'rag_folders', name: 'folders' },
      { tool: 'rag_replace_in_corpus', name: 'replace' },
      { tool: 'rag_health', name: 'health' },
      { tool: 'rag_duplicate_document', name: 'duplicate' },
      { tool: 'rag_append_content', name: 'append' },
      { tool: 'rag_move_folder', name: 'move_folder' },
      { tool: 'rag_stats', name: 'stats' },
      { tool: 'rag_journal', name: 'journal' },
      { tool: 'journal_append', name: 'journal_append' },
      { tool: 'create_document', name: 'create' },
      { tool: 'rename_document', name: 'rename' },
      { tool: 'delete_document', name: 'delete' },
      { tool: 'set_doc_links', name: 'set_links' },
      { tool: 'add_tags', name: 'add_tags' },
      { tool: 'remove_tags', name: 'remove_tags' },
      { tool: 'export_markdown', name: 'export' },
      { tool: 'import_markdown', name: 'import' },
    ],
    // **THE CLIENT HALF'S DOOR** (U6b): the shell's editor requests a save on the bus and this module's client half performs
    // it through its OWN tool. 'requests' is the declaration that admits a client-half 'ctx.call'.
    requests: [{ tool: 'edit_set_content' }, { tool: 'cascade_commit' }, { tool: 'cascade_rollback' }],
    // THE THREE PANES THIS MODULE OWNS (one owner per pane body): its own ids, so nothing is composed twice and no
    // body is authored by a module that does not own it. **U7b: the shell's `doc-nav`/`crosslinks`/`history` RETIRED into
    // these three** — they stood in the same zones (left, left, bottom) painting the same rows from the shell's MIRROR, so
    // every corpus delta was painted twice and `list_targets` named each concept twice.
    panes: [
      { paneId: paneNodeId('corpus-doc-nav'), zone: 'left', head: paneHeadId('corpus-doc-nav'), body: paneBodyId('corpus-doc-nav') },
      { paneId: paneNodeId('corpus-crosslinks'), zone: 'left', head: paneHeadId('corpus-crosslinks'), body: paneBodyId('corpus-crosslinks') },
      { paneId: paneNodeId('corpus-history'), zone: 'bottom', head: paneHeadId('corpus-history'), body: paneBodyId('corpus-history') },
    ],
    // **THE TREE'S OWN VIEW STATE (U7b)**: the folder fold and the visit order the tree paints are THIS module's, so they
    // live in its own family. No `authority` member: a module-only family, so the agent's write answers 'read-only' and the
    // record has exactly one writer (the tree's owner). The shape — installed by the client at its first instant — is
    // `{collapsed: {<folder>: boolean}, recent: [<documentId>]}`, repaired to that shape when absent.
    families: [
      { root: 'corpus-view', durable: true },
      // **D-79 (2026-12-16) — THE BUNDLES ARE NO LONGER A DURABLE FAMILY; THE ROOT STANDS AS THE AGENT'S BOUNDARY.**
      // Measured: a family-root write through the MAIN half's `ctx.store` is answered `ValueRefusedAtBoundary` (the store's
      // JavaScript crossing admits no `null`, and an open bundle's `preImages` is null), and the family's OWN door is the
      // RENDERER's store, which this module's main half cannot read at activation. The live record is therefore the
      // module's storage file `cascades.json` (see `persistCascades`/`rag_health.cascades`). What survives here is the ONE
      // claim the framework honours: the root is MODULE-ONLY (no `authority`), so an agent write answers `read-only`, and
      // the seeded `record` is the SHAPE an agent can read. No `durable` member: nothing durable is claimed of the family.
      { root: 'cascades', record: { version: 1, seq: 0, bundles: {} } },
    ],
    // THE THREE PICKERS THE CORPUS TOOLS OPEN (the operator's pick is the grant: D-413/D-420/D-421).
    dialogues: [{ name: 'import', kind: 'file' }, { name: 'import-dir', kind: 'directory' }, { name: 'export-file', kind: 'save' }],
  },
  entry,
  client,
}

export default manifest
