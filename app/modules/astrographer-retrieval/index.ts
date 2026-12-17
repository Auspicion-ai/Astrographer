// modules/astrographer-retrieval/index.ts — THE RETRIEVAL AUTHORITY (SPEC-modular-split §1/§3, unit U4 of the corrected
// order editors → corpus → stage → RETRIEVAL → gnosis → shell).
//
// WHAT IT OWNS (the declaration, read from `module.list`):
//   · `families: [{root: 'retrieval-audit', record: {version, entries}, durable: false, authority: 'module+agent'}]` — the
//     query audit is a REAL family now, not the in-memory ring buffer the app keeps (the review's §1(a) correction: the
//     app's `queryAudit` is a ring, and the GNOSIS tools write it too — that second writer is a FINDING in the unit report,
//     not something this module patches from the outside). The audit record's ONLY writer is this module's client half
//     (the realm store is the half a family is written from, `D-466`/`D-469`); the main half owns the query engine and
//     REPORTS each entry on the bus, so the record and the tool's answer cannot drift.
//       TIER: `durable: false` (the realm's `mem` default). The app's audit is session-scoped diagnostics; the record is a
//       bounded ring (100 entries) of what was asked THIS SESSION, and a durable family would accumulate across relaunches
//       with no retention rule this unit owns. `authority: 'module+agent'` is the spec's declaration: the agent reads the
//       record, and its write reaches the root through the same shape guard a module write meets.
//   · `tools` — `rag_query` / `rag_stream` / `get_query_audit_log`, under the SAME tool ids the app answers (a duplicate
//     BARE tool id is a logged `declaration-duplicate`, D-44; the handlers and the public leaves are per-module).
//   · `publicTools` — THREE NEW leaves (`retrieval_query` / `retrieval_stream` / `retrieval_audit`) because one public name
//     has ONE owner: a duplicate leaf refuses the WHOLE module (`app-namespace-claimed`), so the app's `rag.query` /
//     `rag.stream` / `rag.audit` leaves stay exactly as they are.
//   · `services: [{name: 'gnosis', endpoint, methods: ['POST']}]` — the engine store the fan-out addresses. **THIS IS THE
//     SECOND DECLARER** (the app declares the same service; the name is module-scoped, so each module resolves its own
//     declaration) — the review's invariant flag, recorded in the unit report rather than hidden.
//   · NO panes, NO templates, NO settings, NO storage, NO addresses, NO dialogues — and **NO `requires`**: this module never
//     calls another module's tool (`ctx.call` is own-module), its query engine works from its authored seed plus the corpus
//     module's `corpus-changed` EVENT (the only cross-module route: `D-375`/`D-377`), and no admission condition points at
//     another module, so a `requires` row would buy nothing and a bad range could refuse the whole module.
//
// THE EVENT (the unit's reason): after every answered query — and therefore after every stream result, since the stream is
// one call through the same door — the module emits `module:astrographer-retrieval.retrieval-result` QUIET:
//   {query, mode, filters, results: [{documentId, nodeId, title, score, snippet}], citations, trace, blockedBy, stores,
//    render: 'markdown' | 'html' | 'read'}
// `render` is THE PAYLOAD'S OWN NATURE (spec §3 rule 1): `markdown` when the answer carries markdown, `html` when any
// result carries html, else `read`. Nothing is converted and nothing is formatted for display — the stage decides the
// surface from the workspace SETTING and converts there, naming the loss.
//
// THE STRANGLER (this unit does NOT swap anything): `astrographer-app` keeps its own corpus, its own query engine, its own
// audit ring, its own `rag.*` leaves and its own search page; this module is loaded beside it and answers its own tools.
// The app's suites are untouched. U6 deletes the app.
import type { AppModuleManifest } from '../module-types.js'
import { DOCS } from '../shared/corpus.js'

const DOC_JSON = JSON.stringify(DOCS)

/** **THE ENGINE, MOVED** (not rewritten): `tokensOf`, the graph projection, the assembled grounding set, `runQuery`, the
 *  engine store entry, the fan-out and the door are the app's own bodies, so the two authorities answer the same shape
 *  while the app still stands. The one structural change is where the DOCUMENTS come from: the app's `byId` is its private
 *  corpus, this module's `byId` is a MIRROR — the authored seed, then the corpus module's `corpus-changed` delta. */
const QUERY_ENGINE = `
  var STORE_REGISTRY = [
    { name: 'astrographer-corpus', default: true, kind: 'corpus' },
    // The engine this module declares as a service: a store whose engine answers, or is SKIPPED (D6).
    { name: 'gnosis', default: false, kind: 'engine' },
  ];
  var DEFAULT_STORE = 'astrographer-corpus';
  function registryNames() {
    var names = [];
    for (var i = 0; i < STORE_REGISTRY.length; i++) names.push(STORE_REGISTRY[i].name);
    return names;
  }
  function tokensOf(value) {
    return String(value == null ? '' : value).toLowerCase().split(/[^a-z0-9]+/).filter(function (token) { return token !== ''; });
  }
  function find(id) { return Object.prototype.hasOwnProperty.call(byId, id) ? byId[id] : null; }
  function graphSections(doc) {
    var parts = String(doc.body || '').split(/\\n\\s*\\n/);
    var out = [];
    for (var i = 0; i < parts.length; i++) if (parts[i].trim() !== '') out.push(parts[i].trim());
    return out;
  }
  function graphEdges(nodeId) {
    var ids = Object.keys(byId);
    var edges = [];
    for (var i = 0; i < ids.length; i++) {
      var doc = byId[ids[i]];
      var sections = graphSections(doc);
      if (sections.length > 0) {
        edges.push({ id: doc.id + '#doc-head', kind: 'doc-head', edgeType: 'link', state: 'RESOLVED', source: doc.id, target: doc.id + '/p1', documentIds: [doc.id] });
      }
      for (var s = 1; s < sections.length; s++) {
        edges.push({ id: doc.id + '#next-' + s, kind: 'next-section', edgeType: 'link', state: 'RESOLVED', source: doc.id + '/p' + s, target: doc.id + '/p' + (s + 1), documentIds: [doc.id] });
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
  function contextNodesFor(doc) {
    var sections = graphSections(doc);
    var nodes = [{ id: doc.id, type: 'h1', nodeKind: 'content', content: String(doc.title || ''), ownedNodeIds: sections.length, documentId: doc.id }];
    for (var i = 0; i < sections.length; i++) nodes.push({ id: doc.id + '/p' + (i + 1), type: 'p', nodeKind: 'content', content: sections[i], ownedNodeIds: 0, documentId: doc.id });
    return nodes;
  }
  // THE ASSEMBLED GROUNDING SET (the reference's rag.query context/markdown/lineMap): the ranked matches are the seeds, the
  // derived edges carry the BFS to its neighbours (bounded by maxNodes 50 / maxDepth 3), each context node renders its own
  // content, and the line map names the span every node occupies in that markdown.
  function assembleQueryContext(seedIds) {
    var maxNodes = 50;
    var maxDepth = 3;
    var nodesById = {};
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var docNodes = contextNodesFor(byId[ids[i]]);
      for (var n = 0; n < docNodes.length; n++) nodesById[docNodes[n].id] = docNodes[n];
    }
    var adjacency = {};
    var edges = graphEdges();
    for (var e = 0; e < edges.length; e++) {
      if (edges[e].state !== 'RESOLVED') continue;
      if (!adjacency[edges[e].source]) adjacency[edges[e].source] = [];
      adjacency[edges[e].source].push(edges[e].target);
    }
    var visited = {};
    var context = [];
    var order = [];
    function add(id) {
      if (visited[id] || context.length >= maxNodes || !nodesById[id]) return;
      visited[id] = true;
      context.push(nodesById[id]);
      order.push(id);
    }
    for (var s = 0; s < seedIds.length; s++) add(seedIds[s]);
    var depth = 0;
    var level = order.slice();
    while (level.length > 0 && depth < maxDepth) {
      var next = [];
      for (var l = 0; l < level.length; l++) {
        var near = adjacency[level[l]] || [];
        for (var a = 0; a < near.length; a++) {
          if (visited[near[a]]) continue;
          add(near[a]);
          if (visited[near[a]]) next.push(near[a]);
        }
      }
      level = next;
      if (next.length > 0) depth += 1;
    }
    var lines = [];
    var ranges = [];
    for (var c = 0; c < context.length; c++) {
      var startLine = lines.length;
      var rendered = context[c].type === 'h1' ? '# ' + String(context[c].content || '') : String(context[c].content || '');
      var parts = rendered.split(/\\n/);
      for (var p = 0; p < parts.length; p++) lines.push(parts[p]);
      ranges.push({ nodeId: context[c].id, startLine: startLine, endLine: lines.length - 1 });
      lines.push('');
    }
    while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
    return { context: context, markdown: lines.join('\\n'), lineMap: { ranges: ranges } };
  }
  function runQuery(args) {
    // Guard 1 (the reference's A-F3 ordering): addressing one store and all stores at once is refused FIRST.
    if (args && args.store !== undefined && args.stores !== undefined) return { status: 'refused', reason: 'store-and-stores-mutually-exclusive' };
    var raw = args && typeof args.query === 'string' ? args.query.trim() : '';
    var mode = args && args.mode === 'graph' ? 'graph' : 'flat';
    var maxHops = args && typeof args.maxHops === 'number' && Number.isInteger(args.maxHops) ? Math.max(1, Math.min(5, args.maxHops)) : 3;
    var expand = args && args.expand !== undefined ? args.expand : 'none';
    if (expand !== 'none' && expand !== 'parent') return { status: 'refused', reason: 'expand-invalid' };
    var maxParentContext = args && args.maxParentContext !== undefined ? args.maxParentContext : 5;
    if (typeof maxParentContext !== 'number' || !Number.isInteger(maxParentContext) || maxParentContext < 1) return { status: 'refused', reason: 'max-parent-context-invalid' };
    var folder = args && typeof args.folder === 'string' && args.folder !== '' ? args.folder : null;
    var tags = Array.isArray(args && args.tags) ? args.tags.filter(function (tag) { return typeof tag === 'string' && tag !== ''; }) : [];
    var limit = args && Number.isInteger(args.limit) && args.limit > 0 ? args.limit : 0;
    var filters = args && args.filters !== undefined && args.filters !== null ? args.filters : null;
    var prefixes = [];
    var filterTags = [];
    var kindFilter = null;
    var edgeTypeFilter = null;
    var stateFilter = null;
    var targetFilter = null;
    if (filters !== null) {
      if (typeof filters !== 'object' || Object.prototype.toString.call(filters) === '[object Array]') return { status: 'refused', reason: 'filters-malformed' };
      if (filters.documentPathPrefix !== undefined) {
        if (!Array.isArray(filters.documentPathPrefix) || filters.documentPathPrefix.length === 0) return { status: 'refused', reason: 'filters-malformed' };
        for (var fp = 0; fp < filters.documentPathPrefix.length; fp++) {
          if (typeof filters.documentPathPrefix[fp] !== 'string' || filters.documentPathPrefix[fp] === '') return { status: 'refused', reason: 'filters-malformed' };
          prefixes.push(filters.documentPathPrefix[fp]);
        }
      }
      if (filters.tags !== undefined) {
        if (!Array.isArray(filters.tags) || filters.tags.length === 0) return { status: 'refused', reason: 'filters-malformed' };
        for (var ft = 0; ft < filters.tags.length; ft++) {
          if (typeof filters.tags[ft] !== 'string' || filters.tags[ft] === '') return { status: 'refused', reason: 'filters-malformed' };
          filterTags.push(filters.tags[ft]);
        }
      }
      if (filters.nodeKind !== undefined) {
        if (filters.nodeKind !== 'content' && filters.nodeKind !== 'fact' && filters.nodeKind !== 'reference') return { status: 'refused', reason: 'filters-malformed' };
        kindFilter = filters.nodeKind;
      }
      if (filters.edgeType !== undefined) {
        if (filters.edgeType !== 'link' && filters.edgeType !== 'embed') return { status: 'refused', reason: 'filters-malformed' };
        edgeTypeFilter = filters.edgeType;
      }
      if (filters.state !== undefined) {
        if (filters.state !== 'FRESH' && filters.state !== 'RESOLVED' && filters.state !== 'STALE' && filters.state !== 'BROKEN') return { status: 'refused', reason: 'filters-malformed' };
        stateFilter = filters.state;
      }
      if (filters.target !== undefined) {
        var heldTarget = filters.target;
        if (heldTarget === null || typeof heldTarget !== 'object' || Object.prototype.toString.call(heldTarget) === '[object Array]') return { status: 'refused', reason: 'filters-malformed' };
        if (typeof heldTarget.documentId !== 'string' || typeof heldTarget.nodeId !== 'string') return { status: 'refused', reason: 'filters-malformed' };
        targetFilter = { documentId: heldTarget.documentId, nodeId: heldTarget.nodeId };
      }
    }
    var storesArg = args ? args.stores : undefined;
    if (storesArg !== undefined && storesArg !== 'all') return { status: 'refused', reason: 'stores-invalid' };
    if (storesArg === 'all' && mode === 'graph') return { status: 'refused', reason: 'stores-graph-unsupported' };
    var storeArg = args ? args.store : undefined;
    if (storeArg !== undefined) {
      var known = null;
      for (var sr = 0; sr < STORE_REGISTRY.length; sr++) if (STORE_REGISTRY[sr].name === storeArg) known = STORE_REGISTRY[sr];
      if (known === null) return { status: 'refused', reason: 'store-unknown' };
      if (known.kind === 'engine') return { status: 'delegated', store: known.name };
    }
    var fanOut = storesArg === 'all';
    var requiredTags = tags.concat(filterTags);
    var words = raw.split(/\\s+/).filter(function (word) { return word !== ''; });
    var text = [];
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      if (word.indexOf('folder:') === 0) folder = word.slice(7);
      else if (word.indexOf('tag:') === 0) tags.push(word.slice(4));
      else text.push(word);
    }
    var q = text.join(' ').toLowerCase();
    var terms = q === '' ? [] : tokensOf(q);
    var candidates = [];
    var df = {};
    var totalLen = 0;
    var cache = {};
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var d = byId[ids[i]];
      if (folder && String(d.folder || '') !== folder) continue;
      if (prefixes.length > 0) {
        var folderOf = String(d.folder || '');
        var prefixMatch = false;
        for (var pf = 0; pf < prefixes.length; pf++) {
          if (folderOf === prefixes[pf] || folderOf.indexOf(prefixes[pf] + '/') === 0) { prefixMatch = true; break; }
        }
        if (!prefixMatch) continue;
      }
      if (requiredTags.length > 0) {
        var heldTags = d.tags || [];
        var every = true;
        for (var t = 0; t < requiredTags.length; t++) if (heldTags.indexOf(requiredTags[t]) < 0) { every = false; break; }
        if (!every) continue;
      }
      // BM25 over title (weighted x3) and summary+body.
      var titleTokens = tokensOf(d.title);
      var bodyTokens = tokensOf((d.summary || '') + ' ' + (d.body || ''));
      var tokens = titleTokens.concat(titleTokens).concat(titleTokens).concat(bodyTokens);
      cache[d.id] = tokens;
      totalLen += tokens.length;
      var seen = {};
      for (var k = 0; k < tokens.length; k++) if (!seen[tokens[k]]) { seen[tokens[k]] = 1; df[tokens[k]] = (df[tokens[k]] || 0) + 1; }
      candidates.push(d);
    }
    var n = candidates.length;
    var avg = n > 0 ? totalLen / n : 0;
    var k1 = 1.2;
    var b = 0.75;
    var scored = [];
    for (var c = 0; c < candidates.length; c++) {
      var doc = candidates[c];
      var docTokens = cache[doc.id];
      var tf = {};
      for (var x = 0; x < docTokens.length; x++) tf[docTokens[x]] = (tf[docTokens[x]] || 0) + 1;
      var score = 0;
      var lengthNorm = 1 - b + b * (avg > 0 ? docTokens.length / avg : 0);
      for (var w2 = 0; w2 < terms.length; w2++) {
        var term = terms[w2];
        var f = tf[term] || 0;
        if (f === 0) continue;
        var idf = Math.log(1 + (n - (df[term] || 0) + 0.5) / ((df[term] || 0) + 0.5));
        score += idf * (f * (k1 + 1)) / (f + k1 * lengthNorm);
      }
      if (terms.length === 0 || score > 0) scored.push({ doc: doc, score: score });
    }
    scored.sort(function (left, right) {
      if (right.score !== left.score) return right.score - left.score;
      var lf = String(left.doc.folder || ''), rf = String(right.doc.folder || '');
      return lf === rf ? String(left.doc.title).localeCompare(String(right.doc.title)) : lf.localeCompare(rf);
    });
    var hits = [];
    for (var h = 0; h < scored.length; h++) hits.push({ id: scored[h].doc.id, title: scored[h].doc.title, folder: scored[h].doc.folder, tags: scored[h].doc.tags || [], score: Math.round(scored[h].score * 1000) / 1000 });
    if (kindFilter !== null && kindFilter !== 'content') hits = [];
    var trace = [];
    var blockedBy = [];
    var hopsOf = {};
    for (var seed = 0; seed < hits.length; seed++) hopsOf[hits[seed].id] = 0;
    if (mode === 'graph' && hits.length > 0) {
      var frontier = [];
      for (var sf = 0; sf < hits.length; sf++) frontier.push(hits[sf].id);
      for (var hop = 1; hop <= maxHops; hop++) {
        var nextFrontier = [];
        for (var fi = 0; fi < frontier.length; fi++) {
          var fromDoc = find(frontier[fi]);
          if (!fromDoc) continue;
          var outLinks = fromDoc.links || [];
          for (var li = 0; li < outLinks.length; li++) {
            var target = outLinks[li];
            if (Object.prototype.hasOwnProperty.call(hopsOf, target)) continue;
            var targetDoc = find(target);
            var edgeState = targetDoc ? 'RESOLVED' : 'BROKEN';
            if (edgeTypeFilter !== null && edgeTypeFilter !== 'link') continue;
            if (stateFilter !== null && stateFilter !== edgeState) continue;
            if (targetFilter !== null && (target !== targetFilter.nodeId || target !== targetFilter.documentId)) continue;
            if (!targetDoc) { blockedBy.push({ documentId: fromDoc.id, nodeId: target, state: 'BROKEN' }); continue; }
            hopsOf[target] = hop;
            trace.push({ from: fromDoc.id, to: target, hop: hop });
            nextFrontier.push(target);
            hits.push({ id: target, title: targetDoc.title, folder: targetDoc.folder, tags: targetDoc.tags || [], score: 0 });
          }
        }
        frontier = nextFrontier;
        if (frontier.length === 0) break;
      }
    }
    var total = hits.length;
    var results = limit > 0 ? hits.slice(0, limit) : hits;
    if (expand === 'parent') {
      for (var pc = 0; pc < results.length && pc < maxParentContext; pc++) {
        var parentDoc = find(results[pc].id);
        if (!parentDoc) continue;
        var parentText = String(parentDoc.body || parentDoc.summary || '').replace(/\\s+/g, ' ').trim();
        results[pc].parent = {
          documentId: parentDoc.id,
          title: String(parentDoc.title || ''),
          snippet: (parentText !== '' ? parentText : String(parentDoc.title || '')).slice(0, 80),
          stale: false,
        };
      }
    }
    var citations = [];
    for (var ci = 0; ci < results.length; ci++) {
      var hops = Object.prototype.hasOwnProperty.call(hopsOf, results[ci].id) ? hopsOf[results[ci].id] : 0;
      citations.push({ documentId: results[ci].id, title: results[ci].title, via: hops > 0 ? 'hop' : 'match', hops: hops });
    }
    var auditFilters = null;
    if (folder !== null || tags.length > 0 || limit !== 0 || prefixes.length > 0 || filterTags.length > 0 || kindFilter !== null || edgeTypeFilter !== null || stateFilter !== null || targetFilter !== null) {
      auditFilters = { folder: folder, tags: requiredTags, limit: limit };
      if (prefixes.length > 0) auditFilters.documentPathPrefix = prefixes.slice();
      if (kindFilter !== null) auditFilters.nodeKind = kindFilter;
      if (edgeTypeFilter !== null) auditFilters.edgeType = edgeTypeFilter;
      if (stateFilter !== null) auditFilters.state = stateFilter;
      if (targetFilter !== null) auditFilters.target = { documentId: targetFilter.documentId, nodeId: targetFilter.nodeId };
    }
    var auditEntry = {
      query: q,
      filters: auditFilters,
      mode: mode,
      resultCount: results.length,
      timestamp: new Date().toISOString(),
      requester: auditRequester(args),
    };
    if (fanOut) auditEntry.stores = registryNames();
    auditRecord(auditEntry);
    // THE FILTERS THE APPLIED PASS USED, handed to the door so the EVENT and the AUDIT name the same facts (a runQuery that
    // refused records nothing, so the door reads this only after a non-refused answer).
    lastAppliedFilters = auditFilters;
    var ranked = [];
    for (var ri = 0; ri < hits.length; ri++) ranked.push({ documentId: hits[ri].id, nodeId: hits[ri].id, score: hits[ri].score });
    var assembled = assembleQueryContext((function () {
      var seedIds = [];
      for (var si = 0; si < results.length; si++) seedIds.push(results[si].id);
      return seedIds;
    })());
    var answer = {
      query: q,
      folder: folder,
      tags: tags,
      total: total,
      results: results,
      mode: mode,
      expand: expand,
      trace: trace,
      citations: citations,
      ranked: ranked,
      engine: 'local',
      k: limit > 0 ? limit : results.length,
      context: assembled.context,
      markdown: assembled.markdown,
      lineMap: assembled.lineMap,
      store: DEFAULT_STORE,
      qualified: fanOut,
    };
    if (blockedBy.length > 0) answer.blockedBy = blockedBy;
    if (fanOut) {
      var merged = [];
      for (var qi = 0; qi < results.length; qi++) {
        var item = {};
        for (var key in results[qi]) if (Object.prototype.hasOwnProperty.call(results[qi], key)) item[key] = results[qi][key];
        item.store = DEFAULT_STORE;
        merged.push(item);
      }
      answer.results = merged;
      answer.stores = registryNames();
      answer.storeContexts = [{ store: DEFAULT_STORE, documents: Object.keys(byId).length, results: merged.length }];
    }
    return answer;
  }
  // THE ENGINE STORE (the second registry entry): the same service the gnosis panes drive, mapped onto the document-level
  // item shape. A request the engine cannot answer is null — the fan-out SKIPS it (D6). The corpus SYNC the app runs before
  // the request is the app's gnosis tool (its mirror, its tool); this module addresses the engine it declares and reports a
  // store it cannot reach rather than reaching into another module's corpus.
  function engineStoreItems(args) {
    var query = args && typeof args.query === 'string' ? args.query : '';
    var topK = args && Number.isInteger(args.topK) && args.topK > 0 ? args.topK : 5;
    var envelope = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { query: query, topK: topK } });
    return Promise.resolve().then(function () {
      return ctx.service('gnosis').request({ method: 'POST', path: '/rag/query', body: envelope });
    }).then(function (answer) {
      var engine = null;
      if (answer && answer.status === 'answered') { try { engine = JSON.parse(answer.body); } catch (error) { engine = null; } }
      var raw = engine && engine.payload && Array.isArray(engine.payload.results) ? engine.payload.results : null;
      if (raw === null) return null;
      var items = [];
      for (var i = 0; i < raw.length; i++) {
        var row = raw[i] || {};
        var docId = typeof row.documentId === 'string' ? row.documentId : (typeof row.document_id === 'string' ? row.document_id : '');
        var nodeId = typeof row.nodeId === 'string' ? row.nodeId : (typeof row.node_id === 'string' ? row.node_id : '');
        var id = docId !== '' ? docId : nodeId;
        if (id === '') continue;
        var title = typeof row.title === 'string' && row.title !== '' ? row.title : String(row.snippet || '').slice(0, 60);
        items.push({ id: id, nodeId: nodeId, title: title, folder: '', tags: [], score: typeof row.score === 'number' ? row.score : 0 });
      }
      return items;
    }).catch(function () { return null; });
  }
  function engineStoreAnswer(args) {
    return engineStoreItems(args).then(function (items) {
      var query = args && typeof args.query === 'string' ? args.query.trim() : '';
      if (items === null) return { status: 'refused', reason: 'store-unavailable' };
      var limit = args && Number.isInteger(args.limit) && args.limit > 0 ? args.limit : 0;
      var kept = limit > 0 ? items.slice(0, limit) : items;
      var citations = [];
      for (var i = 0; i < kept.length; i++) citations.push({ documentId: kept[i].id, title: kept[i].title, via: 'match', hops: 0 });
      auditRecord({ query: query, filters: null, mode: 'flat', resultCount: kept.length, timestamp: new Date().toISOString(), requester: auditRequester(args), stores: ['gnosis'] });
      return { query: query, folder: null, tags: [], total: items.length, results: kept, mode: 'flat', expand: 'none', trace: [], citations: citations, store: 'gnosis', qualified: false };
    });
  }
  function fanOutAnswer(local, args) {
    return engineStoreItems(args).then(function (items) {
      if (items === null) return local;
      var held = {};
      for (var i = 0; i < (local.results || []).length; i++) held[local.results[i].id] = true;
      var limit = args && Number.isInteger(args.limit) && args.limit > 0 ? args.limit : 0;
      var added = 0;
      for (var j = 0; j < items.length; j++) {
        if (held[items[j].id]) continue;
        if (limit > 0 && local.results.length >= limit) break;
        var item = items[j];
        item.store = 'gnosis';
        local.results.push(item);
        local.citations.push({ documentId: item.id, title: item.title, via: 'match', hops: 0 });
        added += 1;
      }
      local.total = (local.total || 0) + added;
      local.storeContexts = local.storeContexts || [];
      local.storeContexts.push({ store: 'gnosis', results: added });
      return local;
    });
  }
`

/** **THE EVENT** (the unit's reason): one emit per ANSWERED query, carrying the data and the payload's own flag. `render`
 *  is derived, never chosen: markdown when the answer carries markdown, html when any result carries html, else read. */
const EMIT = `
  function renderFlagOf(answer, rows) {
    if (typeof answer.markdown === 'string' && answer.markdown !== '') return 'markdown';
    for (var i = 0; i < rows.length; i++) if (typeof rows[i].html === 'string' && rows[i].html !== '') return 'html';
    return 'read';
  }
  // ONE RESULT ROW, as DATA: the identity the stage opens (documentId/nodeId), the score, and a raw snippet (the document's
  // own summary when the store supplied none). Nothing is rendered, converted, sanitized or laid out here.
  function resultRowOf(row) {
    var held = row && typeof row === 'object' ? row : {};
    var documentId = typeof held.documentId === 'string' && held.documentId !== '' ? held.documentId : (typeof held.id === 'string' ? held.id : '');
    if (documentId === '') return null;
    var doc = find(documentId);
    var rawSnippet = typeof held.snippet === 'string' ? held.snippet : (typeof held.text === 'string' ? held.text : (doc && typeof doc.summary === 'string' ? doc.summary : ''));
    var out = {
      documentId: documentId,
      nodeId: typeof held.nodeId === 'string' && held.nodeId !== '' ? held.nodeId : documentId,
      title: typeof held.title === 'string' && held.title !== '' ? held.title : (doc ? String(doc.title) : documentId),
      score: typeof held.score === 'number' ? held.score : 0,
      snippet: String(rawSnippet).slice(0, 80),
    };
    if (typeof held.html === 'string' && held.html !== '') out.html = held.html;
    return out;
  }
  function announceResult(answer, filters) {
    if (!answer || typeof answer !== 'object' || answer.status === 'refused') return false;
    var rows = Array.isArray(answer.results) ? answer.results : [];
    var results = [];
    for (var i = 0; i < rows.length; i++) { var row = resultRowOf(rows[i]); if (row !== null) results.push(row); }
    var payload = {
      query: typeof answer.query === 'string' ? answer.query : '',
      mode: typeof answer.mode === 'string' ? answer.mode : 'flat',
      filters: filters === undefined ? null : filters,
      results: results,
      citations: Array.isArray(answer.citations) ? answer.citations : [],
      trace: Array.isArray(answer.trace) ? answer.trace : [],
      blockedBy: Array.isArray(answer.blockedBy) ? answer.blockedBy : [],
      stores: Array.isArray(answer.stores) ? answer.stores : (typeof answer.store === 'string' && answer.store !== '' ? [answer.store] : []),
      render: renderFlagOf(answer, results),
    };
    try {
      ctx.events.emit('retrieval-result', payload, { quiet: true });
      return true;
    } catch (error) {
      ctx.log(MODULE, 'retrieval-result emit threw: ' + String(error));
      return false;
    }
  }
`

const entry = `function (ctx) {
  var MODULE = 'astrographer-retrieval';
  var CORPUS_CHANGED = 'module:astrographer-corpus.corpus-changed';
  var QUERY_AUDIT_CAP = 100;
  var SEED = ${DOC_JSON};

  // ---- THE CORPUS MIRROR: the authored seed, then the corpus module's OWN delta -----------------------------------
  // THIS MODULE OWNS NO CORPUS (spec §1: the corpus is the corpus module's). It indexes one, so it keeps a MIRROR of the
  // documents the corpus module publishes on its event — the only cross-module route the framework has ('ctx.call' is
  // own-module; 'D-375' lets a listener name ANY module event, 'D-377' delivers it). The authored seed is the shared corpus
  // the corpus module also seeds from, so a query answers before the first delta lands; every later full emit (the corpus
  // module's initial load or a bulk persist) and every delta (changed/removed) converges the mirror on the truth.
  var byId = {};
  function normalizeDoc(d, old) {
    return {
      id: d.id,
      title: typeof d.title === 'string' ? d.title : (old && old.title) || '',
      folder: typeof d.folder === 'string' ? d.folder : (old && old.folder) || '',
      summary: typeof d.summary === 'string' ? d.summary : (old && typeof old.summary === 'string' ? old.summary : ''),
      body: typeof d.body === 'string' ? d.body : (old && typeof old.body === 'string' ? old.body : ''),
      html: typeof d.html === 'string' ? d.html : (old && typeof old.html === 'string' ? old.html : ''),
      links: Array.isArray(d.links) ? d.links.slice() : (old && Array.isArray(old.links) ? old.links.slice() : []),
      tags: Array.isArray(d.tags) ? d.tags.slice() : (old && Array.isArray(old.tags) ? old.tags.slice() : []),
    };
  }
  for (var seedIndex = 0; seedIndex < SEED.length; seedIndex++) byId[SEED[seedIndex].id] = normalizeDoc(SEED[seedIndex], null);
  // ---- the query audit: THE ENTRY'S ONE PRODUCER --------------------------------------------------------------
  // The RECORD is the module's family (the client half writes it: the realm store is the half a family lives in,
  // 'D-466'). This half keeps the same entries as the ANSWER PROJECTION the tool reads synchronously, and REPORTS each one
  // on the bus so the family cannot drift from the tool. One producer ('auditRecord'), one record.
  var audit = [];
  function auditRequester(args) {
    return args && typeof args.requester === 'string' && args.requester !== '' ? args.requester : 'mcp';
  }
  // **THE ENTRY IS CANONICALIZED ONCE, AT ITS ONE PRODUCER** (a measured constraint, recorded in the unit report): the
  // realm→main store crossing carries strings, booleans, finite numbers, plain objects and arrays — NOT null — so a member
  // that is null/undefined is DROPPED and 'no filters were applied' is the EMPTY OBJECT. The record, the tool's answer and
  // the emitted event then carry one value, so they cannot disagree.
  function canonicalOf(value) {
    if (value === null || value === undefined) return undefined;
    if (Object.prototype.toString.call(value) === '[object Array]') {
      var list = [];
      for (var i = 0; i < value.length; i++) { var item = canonicalOf(value[i]); if (item !== undefined) list.push(item); }
      return list;
    }
    if (typeof value === 'object') {
      var out = {};
      for (var key in value) if (Object.prototype.hasOwnProperty.call(value, key)) { var held = canonicalOf(value[key]); if (held !== undefined) out[key] = held; }
      return out;
    }
    if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') return undefined;
    if (typeof value === 'number' && !isFinite(value)) return undefined;
    return value;
  }
  function canonicalEntry(entryValue) {
    var out = canonicalOf(entryValue) || {};
    if (!out.filters || typeof out.filters !== 'object') out.filters = {};
    return out;
  }
  function auditRecord(entryValue) {
    var held = canonicalEntry(entryValue);
    audit.push(held);
    if (audit.length > QUERY_AUDIT_CAP) audit.shift();
    try { ctx.events.emit('audit-recorded', held, { quiet: true }); } catch (error) { ctx.log(MODULE, 'audit-recorded emit threw: ' + String(error)); }
  }
  function auditList() { return audit.slice().reverse(); }
  var lastAppliedFilters = null;
  ${QUERY_ENGINE}
  ${EMIT}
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
  ctx.events.on(CORPUS_CHANGED, function (event) {
    if (!event || !event.data) return;
    applyCorpusDelta(event.data);
  });
  // THE WRITER'S REPORT (a diagnostic, and the only way the main side can SEE the family's write): the client half is the
  // half that holds the realm store, so it reports what its write did and this half names it on the boot log.
  ctx.events.on('audit-written', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || data.status === 'written') return;
    ctx.log(MODULE, 'audit write refused: ' + JSON.stringify(data));
  });
  // THE DOOR: validation and the corpus walk stay synchronous (runQuery); the engine half is awaited here, so the tool
  // answers its SETTLED value on the first call. **THE EVENT IS EMITTED HERE, ONCE PER ANSWERED QUERY** — the stream calls
  // this same door, so a stream result is a query result and carries the same wire.
  function ragQueryDoor(args) {
    var local = runQuery(args);
    var appliedFilters = lastAppliedFilters;
    lastAppliedFilters = null;
    // **THE OPERATOR PANE'S QUERY DOES NOT HAND OFF TO THE STAGE** (U6b). The shell's search pane is a DIFFERENT surface with
    // its OWN page; a pane query that emitted 'retrieval-result' would make the stage adopt the top hit and focus its own tab,
    // stealing the operator's page mid-search. The pane names itself ('requester: 'ui'') and the audit still records it; the
    // AGENT's query (no 'requester', or 'mcp') hands off exactly as before — one answered query, one 'retrieval-result'.
    var quietHandoff = args !== null && args !== undefined && args.requester === 'ui';
    function announce(answer, filters) { return quietHandoff ? true : announceResult(answer, filters); }
    if (!local) return local;
    if (local.status === 'refused') return local;
    if (local.status === 'delegated') {
      return engineStoreAnswer(args).then(function (answer) {
        if (answer && answer.status !== 'refused') announce(answer, appliedFilters);
        return answer;
      });
    }
    if (args && args.stores === 'all') {
      // A RESULT filter names the corpus's vocabulary (folders, tags, node kinds) and cannot be checked against the
      // engine's items, so a filtered fan-out leaves the engine half out instead of merging unfiltered items into a
      // filtered set (the corpus answer stands; the store is simply not merged).
      var heldFilters = args.filters !== undefined && args.filters !== null ? args.filters : null;
      if (heldFilters !== null && (heldFilters.nodeKind !== undefined || heldFilters.documentPathPrefix !== undefined || heldFilters.tags !== undefined)) {
        announce(local, appliedFilters);
        return local;
      }
      return fanOutAnswer(local, args).then(function (merged) {
        announce(merged, appliedFilters);
        return merged;
      });
    }
    announce(local, appliedFilters);
    return local;
  }
  ctx.tool('rag_query', function (args) { return ragQueryDoor(args); });
  // The DEGENERATE stream (the reference's rag-stream): ONE call, the frames a stream would carry —
  // [{type:'result', result}, {type:'done'}], or [{type:'error', error}] for a validation fail-state.
  ctx.tool('rag_stream', function (args) {
    var limit = args && args.limit !== undefined ? args.limit : 0;
    if (limit !== 0 && (!Number.isInteger(limit) || limit < 1 || limit > 50)) return [{ type: 'error', error: 'rag.query: limit must be 0 or an integer in [1, 50]' }];
    if (args && args.tags !== undefined && !Array.isArray(args.tags)) return [{ type: 'error', error: 'rag.query: tags must be an array' }];
    try {
      return Promise.resolve(ragQueryDoor(args)).then(function (result) {
        if (result && result.status === 'refused') return [{ type: 'error', error: 'rag.query: ' + String(result.reason) }];
        return [{ type: 'result', result: result }, { type: 'done' }];
      });
    } catch (error) {
      return [{ type: 'error', error: error && error.message ? error.message : String(error) }];
    }
  });
  // THE AUDIT'S READ: the entries this half reported (the family holds the same entries, written by the client half).
  ctx.tool('get_query_audit_log', function () { return { entries: auditList() }; });
  ctx.log(MODULE, 'retrieval main: 3 tools, engine ' + registryNames().join('+') + ', audit family retrieval-audit, emits retrieval-result');
}`

/** The client half: **the audit family's ONE writer**. The main half reports each entry ('audit-recorded') and this half
 *  writes the record the host minted at '[retrieval-audit]'. Nothing else is authored — this module owns no pane, no page
 *  and no surface. */
const client = `function (ctx) {
  var MODULE = 'astrographer-retrieval';
  var ROOT = 'retrieval-audit';
  var OWN_RECORDED = 'module:astrographer-retrieval.audit-recorded';
  var CAP = 100;
  var entries = [];
  var writes = 0;
  var refusals = 0;
  var lastRefusal = '';
  function log(line, detail) { try { ctx.log(line, detail); } catch (error) { /* contained */ } }
  function recordOf() { return { version: 1, entries: entries.slice() }; }
  // THE RECORD'S SHAPE, guarded on every write (D-466): the agent's write to a 'module+agent' family meets the same guard
  // the module's own write does, so the record cannot be reshaped into something the reader must guess at.
  function entryProblem(entryValue) {
    if (!entryValue || typeof entryValue !== 'object' || Array.isArray(entryValue)) return 'must be an object';
    if (typeof entryValue.query !== 'string') return "'query' must be a string";
    if (entryValue.filters !== null && entryValue.filters !== undefined && (typeof entryValue.filters !== 'object' || Array.isArray(entryValue.filters))) return "'filters' must be an object or null";
    if (typeof entryValue.mode !== 'string' || entryValue.mode === '') return "'mode' must be a non-empty string";
    if (typeof entryValue.resultCount !== 'number' || !isFinite(entryValue.resultCount)) return "'resultCount' must be a finite number";
    if (typeof entryValue.timestamp !== 'string' || entryValue.timestamp === '') return "'timestamp' must be a non-empty string";
    if (typeof entryValue.requester !== 'string' || entryValue.requester === '') return "'requester' must be a non-empty string";
    if (entryValue.stores !== undefined) {
      if (!Array.isArray(entryValue.stores)) return "'stores' must be an array";
      for (var i = 0; i < entryValue.stores.length; i++) if (typeof entryValue.stores[i] !== 'string') return "'stores[" + i + "]' must be a string";
    }
    return '';
  }
  function shapeCheck(context) {
    var address = context && Array.isArray(context.address) ? context.address : [];
    // A write BENEATH the root is not this record's shape; the root is.
    if (address[0] !== ROOT || address.length > 1) return true;
    var value = context && context.value;
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return { message: 'retrieval-audit: the record must be an object' };
    if (value.version !== 1) return { message: "retrieval-audit: 'version' must be 1" };
    if (!Array.isArray(value.entries)) return { message: "retrieval-audit: 'entries' must be an array" };
    if (value.entries.length > CAP) return { message: "retrieval-audit: at most " + CAP + ' entries' };
    for (var i = 0; i < value.entries.length; i++) {
      var problem = entryProblem(value.entries[i]);
      if (problem !== '') return { message: 'retrieval-audit: entry ' + i + ' ' + problem };
    }
    return true;
  }
  try {
    ctx.store.addConstraint({ id: 'retrieval-audit-shape', address: [ROOT] }, shapeCheck).then(function (answer) {
      if (answer && answer.status === 'refused') log('audit-shape', 'constraint refused: ' + String(answer.message));
    }).catch(function (error) { log('audit-shape', 'constraint install failed: ' + String(error)); });
  } catch (error) { log('audit-shape', 'constraint install threw: ' + String(error)); }
  function report(status, reason) {
    try {
      ctx.events.emit('audit-written', { status: status, reason: reason === undefined ? '' : String(reason), writes: writes, refusals: refusals, entries: entries.length }, { quiet: true });
    } catch (error) { /* contained */ }
  }
  function writeRecord() {
    try {
      var answer = ctx.store.write([ROOT], 'mem', recordOf());
      Promise.resolve(answer).then(function (receipt) {
        if (receipt && receipt.status === 'refused') { refusals += 1; lastRefusal = String(receipt.reason || receipt.message || 'refused'); log('audit-write', 'refused: ' + lastRefusal); report('refused', lastRefusal); return; }
        report('written', receipt && receipt.status ? receipt.status : 'ok');
      }).catch(function (error) { refusals += 1; lastRefusal = String(error && error.message ? error.message : error); log('audit-write', 'failed: ' + lastRefusal); report('failed', lastRefusal); });
    } catch (error) { refusals += 1; lastRefusal = String(error); log('audit-write', 'threw: ' + lastRefusal); report('threw', lastRefusal); }
  }
  // THE ENTRY ARRIVES ON THE BUS (the main half is the producer; this half is the writer). A malformed entry is REFUSED by
  // name rather than written into a record the reader would have to distrust.
  ctx.events.on(OWN_RECORDED, function (event) {
    var held = event && event.data ? event.data : null;
    if (held === null || typeof held !== 'object') return;
    var problem = entryProblem(held);
    if (problem !== '') { refusals += 1; lastRefusal = 'entry ' + problem; log('audit-entry', lastRefusal); return; }
    entries.push(held);
    if (entries.length > CAP) entries.shift();
    writes += 1;
    writeRecord();
  });
  // **THE SHELL'S SEARCH PANE ASKS HERE** (U6b). The shell's client half may not 'ctx.call' a foreign tool (the review's §4),
  // so it names its request on the bus; THIS half is the one that may call 'rag_query' (its own tool, declared in
  // 'requests') and it reports the WHOLE answer back — the rows, the assembled grounding set, the line map, the trace, the
  // blocked names and the per-store contexts — so the pane paints one shape. The audit is unchanged: the tool door records
  // every query, whoever asked, and the pane's request carries 'requester: 'ui'' so the record names the surface.
  var SEARCH_REQUEST = 'module:astrographer-shell.search';
  ctx.events.on(SEARCH_REQUEST, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.requestId !== 'number' || !data.args || typeof data.args !== 'object') return;
    var requestId = data.requestId;
    function reply(answer) {
      try { ctx.events.emit('search-answer', { requestId: requestId, answer: answer }, { quiet: true }); }
      catch (error) { log('search-answer', 'emit threw: ' + String(error)); }
    }
    try {
      Promise.resolve(ctx.call('rag_query', data.args)).then(reply).catch(function (error) {
        reply({ status: 'refused', reason: error && error.message ? error.message : String(error) });
      });
    } catch (error) { reply({ status: 'refused', reason: error && error.message ? error.message : String(error) }); }
  });
  log(MODULE, 'retrieval client: the audit family ' + ROOT + ' (' + writes + ' writes, ' + refusals + ' refused), no panes and no surface');
}`

const manifest: AppModuleManifest = {
  name: 'astrographer-retrieval',
  version: '1.0.0',
  capabilities: {
    // A RETRIEVAL MODULE OWNS NO CHROME: no pane, no template, no settings section, no dialogue and no storage root — what
    // it renders is the RESULT LIST the search page shows, and that page is the app's until U6 hands it to the stage.
    panes: [],
    // **THE QUERY AUDIT IS A REAL FAMILY AT LAST** (the review's §1(a)): the host mints '[retrieval-audit]' with this
    // record, the module's client half is its one writer, and 'provident.data.read' reads it back.
    //   · 'durable: false' — the realm's 'mem' default: the audit is this session's bounded diagnostics (100 entries), as
    //     the app's ring was; a durable family would accumulate across relaunches with no retention rule this unit owns.
    //   · 'authority: 'module+agent'' — the agent reads any family; this declaration additionally admits its write and its
    //     delete at the root, where the shape pair ('retrieval-audit-shape') guards the record.
    families: [
      { root: 'retrieval-audit', record: { version: 1, entries: [] }, durable: false, authority: 'module+agent' },
    ],
    // THE SAME TOOL IDS THE APP ANSWERS: a duplicate BARE id is a logged 'declaration-duplicate' (D-44, as the corpus and
    // editor modules do); the handlers, the MCP names ('module:<name>.<tool>') and the public leaves are per-module.
    tools: ['rag_query', 'rag_stream', 'get_query_audit_log'],
    // THREE PREFIXED LEAVES beside THE REFERENCE'S OWN (U6b): one public name has ONE owner and a duplicate leaf refuses
    // the WHOLE module ('app-namespace-claimed'). The app published 'rag.query' / 'rag.stream' / 'rag.audit' (and
    // 'rag.search', the same handler); with the app deleted those names belong to the module that ANSWERS them, so they are
    // re-declared HERE — the reference surface is unchanged, and the prefixed leaves stay as the unit-named spellings.
    publicTools: [
      { tool: 'rag_query', name: 'retrieval_query' },
      { tool: 'rag_stream', name: 'retrieval_stream' },
      { tool: 'get_query_audit_log', name: 'retrieval_audit' },
      { tool: 'rag_query', name: 'query' },
      { tool: 'rag_query', name: 'search' },
      { tool: 'rag_stream', name: 'stream' },
      { tool: 'get_query_audit_log', name: 'audit' },
    ],
    // **THE CLIENT HALF'S DOOR** (U6b): the shell's search pane requests a query on the bus and this module's client half
    // performs it through its OWN tool. 'requests' is the declaration that admits a client-half 'ctx.call'.
    requests: [{ tool: 'rag_query' }],
    // THE ENGINE THE FAN-OUT ADDRESSES — **THE SECOND DECLARER** of the 'gnosis' service (the app declares the same
    // endpoint): a module-scoped service name resolves per module, so each module's 'ctx.service('gnosis')' is its own
    // declaration. 'methods: ['POST']' is a SUBTRACTION from the closed set: '/rag/query' is the one call this module makes.
    services: [{ name: 'gnosis', endpoint: 'http://127.0.0.1:3788', methods: ['POST'] }],
  },
  entry,
  client,
}

export default manifest
