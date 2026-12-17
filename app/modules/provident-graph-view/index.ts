// modules/provident-graph-view/index.ts — THE GENERIC GRAPH VIEW (1.3.0). A reusable module that owns a STAGE PAGE and
// is fed by EVENTS: it draws any node/relationship graph, and the document corpus is merely its DEFAULT feed.
//
// WHAT IT IS, AND WHY IT IS SHAPED LIKE THIS (the split's established pattern, `SPEC-modular-split.md` §1/§3 +
// `FOUNDATION-UPDATE.md` HUNDRED-AND-{TWELFTH..FOURTEENTH}):
//   · `panes: []` — a panes-less module owns NO render space (`render.pane` is `render-foreign`). A module that RENDERS
//     therefore owns a PAGE through `templates` + a declared `target`, exactly as `provident-stage` and the editors do.
//     It declares ONE template (`graph-view` → page `stage-graph`, built by the bare action `graph-page`), so a second
//     author cannot collide on a shared target (the review's §2 gap: no duplicate-`target` guard exists).
//   · `tools` + `publicTools` — `graph_show`, `graph_zoom`, `graph_pan`, `graph_reset`, `graph_read`, published under FIVE
//     NEW leaves (`graph_*`). One public name has ONE owner (`app-namespace-claimed` refuses the WHOLE module), so no
//     existing leaf is reused.
//   · NO storage, families, addresses, settings, services, dialogues, requests or `requires`: the module owns no durable
//     record and never calls another module's tool. That is what makes it reusable — it loads in an app with every
//     astrographer module absent, fed by `graph_show` alone.
//
// **THE DATA INTAKE IS EVENT-FIRST** (the review's §4: `ctx.call` never leaves a module, so the bus is the only
// cross-module route). It SUBSCRIBES `module:astrographer-corpus.corpus-changed` (D-375 lets a listener name ANY module
// event; D-377 delivers it unconditionally) and DERIVES the graph: one node per document (`label` = title, `id` =
// documentId, `cluster` = folder) and one DIRECTED edge per `doc.links[]` entry. A rename therefore moves a node's label
// with no graph call at all — the test proves exactly that.
//
// **THE ENGINE CLUSTER RIDES A REQUEST/REPLY PAIR** (`FOUNDATION-UPDATE.md` HUNDRED-AND-SIXTEENTH; the shape U6c proved for the
// stage's mode). The engine surface's `module:astrographer-gnosis.gnosis-changed` carries ONE CRUD result (`{op, value}`), NOT
// the engine's wiki/document LIST, and the only full list is `gnosis_document_list` — a foreign tool this module cannot call
// (`ctx.call` never leaves the caller's module). So the view ASKS and the OWNER answers:
//   · REQUEST  `module:provident-graph-view.cluster-request` `{requestId, cluster:'gnosis'}` — emitted (quiet) on a show, on
//     each visible paint turn, and once when a corpus change makes the visible page dirty. ONE per turn: a reply never
//     re-asks (a reply-triggered request would be a loop, and every paint costs the agent read, D-54).
//   · REPLY    `module:astrographer-gnosis.cluster-reply` `{requestId, cluster:{nodes, edges}, reason?, truncated?}` — the
//     answerer builds it from ITS OWN tools; `reason:'engine-unavailable'` when it cannot read the engine (an empty cluster
//     with a reason, never silence).
// The view CORRELATES by requestId (an id it never issued is ignored — the bus delivers, it does not address), adopts the
// cluster as a SECOND cluster beside the corpus feed (wiki nodes + their documents + one `contains` edge per document), and
// caps the adopted rows (60 wikis / 120 documents). **THE TIMEOUT IS THE CONSUMER'S OWN** (D-57: a realm-only wire carries no
// delivery or absence signal, so a requester that waits forever cannot tell "in flight" from "nobody answered"): with no
// reply inside ~3000 ms the view says `engineState:'unavailable'`, `reason:'no-reply'` — and a LATE reply still adopts.
//
// **THE LAYOUT IS DETERMINISTIC — no randomness, so every position is a test value.** Nodes are sorted by id; each
// connected component is laid out in BFS levels from the component's LOWEST id (undirected distance for the levels, the
// edge's own direction for the drawing); a level is a column at the fixed grid step (180 px), its members stack down the
// column at 90 px; components take successive vertical bands; and nodes with no edge at all take the FINAL row. Every
// node is 150×56 px, so a grid cell always leaves a gap. The positions are computed HERE (in the module) and expressed
// as authored CSS (`left`/`top`) — the surface stays in the producing graph.
//
// **THE SURFACE IS AUTHORED, NOT HAND-WRITTEN**: the title, the status line, the HUD overlay (the zoom slider and the reset
// control), the canvas and every node and edge are authored nodes under the page (`app.render.stage(PAGE).author(...)`). That
// is the whole point — a `provident.dispatch` click, `provident.list_targets` and `get_rendered_html` all see them, because
// they ARE the graph. An EDGE is a thin authored element rotated to connect its two node centres
// (`transform: rotate(<deg>)`): no SVG and no `<canvas>` element, so every edge is addressable too.
//
// **THE TOOLBAR IS GONE; THE HUD IS AN OVERLAY INSIDE THE VIEWPORT** (G2). The six gesture-redundant buttons
// (`graph-zoom-in`/`-out`, `graph-pan-left|right|up|down`) and the `graph-controls` row that held them are RETIRED: every one
// of those gestures already exists as a wheel, a key, a ctrl+wheel, a background drag or the slider, and the row cost a
// layout line on every paint. `graph-reset` survives as a compact control INSIDE the authored `graph-hud`, which is a SIBLING
// of `graph-canvas` (so the canvas transform never moves it) and holds only the bar and the reset. The HUD takes the pointer
// (`pointer-events: auto`) and OWNS what happens inside it: a press or a wheel whose target is inside the HUD never pans or
// zooms the canvas. The reset ALSO gained the gesture the button used to spell: a DOUBLE-CLICK on the background returns to
// `{zoom:1, x:0, y:0}` (a double-click on a node, or inside the HUD, does not). The tools are unchanged.
//
// **ONE FUNCTION BEHIND EVERY ROUTE (zoom/pan)**: `nextState(intent)` is the ONLY arithmetic — an agent's `graph_zoom`, an
// operator's drag on the slider, a wheel and a double-click reset all call it, in the client half, and the main half's tool
// answers the value the SAME function produced from the mirrored state. A click and a call cannot disagree because there is
// one implementation, interpolated into both halves.
//
// **THE INPUT MAP** (pointer + keyboard; HUNDRED-AND-SEVENTEENTH, extended by G2):
//   · FOCUS      a click/press anywhere in the graph focuses `graph-viewport` (it carries an authored `tabindex="0"`);
//                EVERY key below is heard on THAT node, never on `window`, so a focused stage is the literal precondition
//                and nothing steals a key while the focus is elsewhere.
//   · WHEEL      unmodified → VERTICAL pan (deltaY → pan y, negated: a wheel down moves the picture up); SHIFT+wheel →
//                HORIZONTAL pan (deltaY, or deltaX when the platform sends it, → pan x). The host's scroll is prevented. A
//                wheel over the HUD is the HUD's: consumed, and neither a pan nor a zoom.
//   · ARROWS     ArrowUp/Down/Left/Right pan PAN_STEP (40 px), PAN_STEP_SHIFT× that (160 px) with shift. Default prevented.
//   · ZOOM KEYS  `+`/`=` → z × ZOOM_KEY (1.1), `-`/`_` → z ÷ 1.1, rounded to 4 dp, clamped [0.25, 3].
//                **TWO ZOOM GRANULARITIES, STATED**: the tool's `graph_zoom {direction}` still defaults to the ×1.25 step (the
//                coarse jump the retired buttons used to offer — an agent keeps it), while the keys and ctrl+wheel step ×1.1
//                (a fine nudge) and the slider is continuous. A modifier chord (ctrl/meta/alt) is the HOST's and is left alone.
//   · CTRL+WHEEL ANCHORED zoom at the CURSOR (meta+wheel likewise): the canvas point under the pointer stays under it,
//                x' = cx − p.x×z', y' = cy − p.y×z' with p = ((cx−x)/z, (cy−y)/z) read BEFORE the change. Default prevented,
//                so the browser's own page zoom never fires.
//   · DRAG       a press on the BACKGROUND (the canvas or the viewport — never a node, a node press is the node's own click,
//                and never the HUD, which owns its pointer) pans by the pointer delta from the pan the drag STARTED at, so the
//                grabbed canvas point stays under the cursor (an absolute offset, so a doubled pointer/mouse event is
//                idempotent).
//   · DOUBLE-CLICK the background resets (`{kind:'reset'}` through `nextState` — the same intent `graph_reset` answers), so
//                the retired Reset button keeps a gesture spelling; a node or HUD double-click resets nothing.
//   · ZOOM BAR   `graph-zoom-bar`/`graph-zoom-thumb` (inside the HUD): dragging the thumb (or pressing anywhere on the track)
//                sets the zoom by POSITION, linearly over the clamp range (zoom = 0.25 + ratio × 2.75), ANCHORED TO THE
//                VIEWPORT CENTRE — a position names a zoom, not a point, so the picture grows around the middle of what is on
//                screen. The thumb's authored `left` is `barPercentOf(zoom)`, so the bar's position and the canvas transform
//                are two readings of ONE state.
//   · TOOLS      `graph_zoom` takes an ABSOLUTE `zoom`, a multiplicative `factor` (with `direction`), a bar `ratio`, and an
//                `anchor:{cx,cy}` — so the agent can produce exactly what a gesture produces. `graph_pan`/`graph_reset` are
//                unchanged. Every announcement carries the ANSWERED state (zoom, x, y) and the client ADOPTS it through
//                `nextState` (`kind:'state'`), so an anchored zoom cannot be re-derived from a state that moved under it.
//
// **THE BOUNDED READ**: `graph_read` answers at most CAP_NODES nodes / CAP_EDGES edges and sets `truncated: true`, with
// `counts` naming the FULL size (the status line says so too). The cap is not decoration: the agent read shares the
// foundation's 1 MB guard, and every painted element also mints an SSR style rule that is never purged (D-54), so an
// unbounded graph would spend the suite's whole budget on a surface nobody can read.
//
// **THE CASCADE MARKERS (C5, `SPEC-impact-cascade` §5)** — the last piece of the impact feature, and deliberately cheap.
// The corpus's `corpus-changed` event already carries the last `impact` member and the last `cascade` member (Slice 0/C3/E1b;
// no event is added here). The view ADOPTS the newest of the two as the truth about what the last cascade implicates, and
// marks those documents on the nodes it ALREADY mints: the class `graph-node-affected` plus `data-impact="<basis>"`, where
// the basis is the corpus's own winning word (`link`/`chunk`/`fact` — the ruled precedence is applied THERE, §1.1; this view
// reports the word it was handed and never re-ranks). An implicated document's edges take the same pair (`graph-edge-affected`
// + `data-impact`, its SOURCE's basis when the source is implicated, else its target's) and **`data-label` is never touched**
// — every edge already uses it for its own label. Presentation lives in the module SHEET, so a marker costs a class name and
// a basis word on an element that already stands: there is NO new authored element, the 120/240 caps cannot move, and the
// battery logs the measured payload delta. **Because the member REPLACES the previous one, a document no longer implicated
// loses the class and the attribute on the next paint** (a marker that only ever accumulates would be a lie), and an impact
// with no items clears the page. `graph_read.cascades` answers `{open, committed, items, truncated, engineState?}` from the
// same member — no new tool, no new pane: the graph IS the cascade surface, and the read names the open bundle when there is
// one (`open` = its id) so an agent can act on what the picture shows.
import type { AppModuleManifest } from '../module-types.js'
import { DOCS } from '../shared/corpus.js'

const DOC_JSON = JSON.stringify(DOCS.map((doc) => ({ id: doc.id, title: doc.title, folder: doc.folder, links: doc.links })))

/** The ids, the grid and the caps: ONE authored copy for BOTH halves, so a name cannot drift between the half that paints
 *  and the half that answers (the same rule the stage and the editors follow). */
const NAMES = `
  var MODULE = 'provident-graph-view';
  var TEMPLATE = 'graph-view';
  var PAGE = 'stage-graph';
  var ID_TITLE = 'graph-title';
  var ID_STATUS = 'graph-status';
  // **THE HUD, NOT A CONTROLS ROW** (G2): an authored overlay inside the viewport that holds the zoom bar and the reset
  // control, so the six gesture-redundant toolbar buttons and their row are gone and the slider costs no layout height.
  var ID_HUD = 'graph-hud';
  var ID_VIEWPORT = 'graph-viewport';
  var ID_CANVAS = 'graph-canvas';
  var ID_ZOOM_BAR = 'graph-zoom-bar';
  var ID_ZOOM_THUMB = 'graph-zoom-thumb';
  var NODE_PREFIX = 'graph-node-';
  var EDGE_PREFIX = 'graph-edge-';
  // THE LAYOUT CONSTANTS (the declared grid): a 180×90 cell, a 150×56 node, a 960×520 viewport.
  var STEP_X = 180;
  var STEP_Y = 90;
  var NODE_W = 150;
  var NODE_H = 56;
  var VIEW_W = 960;
  var VIEW_H = 520;
  // THE ZOOM/PAN SEMANTICS: the tool's default ×1.25 step beside the ×1.1 KEY step, the [0.25, 3] clamp, the ±4000 px pan
  // clamp, and the keyboard's pan step (40 px; PAN_STEP_SHIFT× it with shift). Both zoom steps are kept on purpose: a tool
  // call wants a coarse jump, a key or a ctrl+wheel nudge wants a fine one (the operator's coarse gesture is the slider).
  var ZOOM_STEP = 1.25;
  var ZOOM_KEY = 1.1;
  var ZOOM_MIN = 0.25;
  var ZOOM_MAX = 3;
  var PAN_LIMIT = 4000;
  var PAN_STEP = 40;
  var PAN_STEP_SHIFT = 4;
  // THE BOUNDED READ: the list, the status line and the paint all obey ONE cap.
  var CAP_NODES = 120;
  var CAP_EDGES = 240;
  // **THE ENGINE CLUSTER'S CHANNEL** (a bus REQUEST/REPLY pair, the shape U6c proved): this module ASKS and the module that
  // OWNS the tools ANSWERS. The names are literals on BOTH sides (a rename on either side is a silent dead wire, so the
  // batteries assert the round trip). The reply's cluster is CAPPED on adoption (60 wikis + 120 documents) — a second cap
  // beside the paint's 120/240, because an answer is untrusted input and the agent read pays for every row (D-54).
  var REQUEST_NAME = 'module:provident-graph-view.cluster-request';
  var REPLY_NAME = 'module:astrographer-gnosis.cluster-reply';
  var CLUSTER_WANTED = 'gnosis';
  var ASK_TIMEOUT_MS = 3000;
  var ENGINE_MAX_WIKIS = 60;
  var ENGINE_MAX_DOCS = 120;
  // THE NODE CLASSES: the corpus's nodes keep 'graph-node', the engine's documents take 'graph-node-engine' and its wikis
  // 'graph-node-wiki' — authored class names in the module SHEET, never a per-element style (the read budget is the reason).
  var CLASS_NODE = 'graph-node';
  var CLASS_ENGINE = 'graph-node-engine';
  var CLASS_WIKI = 'graph-node-wiki';
  // **THE CASCADE MARKERS (C5, \`SPEC-impact-cascade\` §5)**: the documents the last impact/cascade implicates take ONE class
  // plus ONE attribute on the node the view ALREADY mints — no new authored element, so the 120/240 caps cannot move and one
  // marker costs a class name and a basis word. The edge class/attribute is the same claim on an edge (an edge whose SOURCE
  // is implicated takes the source's basis, else an implicated target's) — and 'data-label' is NEVER touched: every edge
  // already uses it for its own label, so the basis rides its OWN attribute.
  var CLASS_AFFECTED = 'graph-node-affected';
  var CLASS_EDGE_AFFECTED = 'graph-edge-affected';
  var ATTR_IMPACT = 'data-impact';
  // THE THREE BASIS WORDS the marker may state (the contract's vocabulary). An item's \`basis\` is the WINNING basis of the
  // corpus's own ruled precedence (§1.1) — this module does not re-rank anything, it reports the word the wire carries.
  var BASES = ['link', 'chunk', 'fact'];
`

/** The graph algebra, the layout and the ONE zoom/pan function: pure, no DOM, one copy for both halves. */
const GRAPH_HELPERS = `
  function roundTo(value, places) {
    var factor = Math.pow(10, places);
    return Math.round(value * factor) / factor;
  }
  function clampZoom(value) {
    var held = typeof value === 'number' && isFinite(value) ? value : 1;
    if (held < ZOOM_MIN) return ZOOM_MIN;
    if (held > ZOOM_MAX) return ZOOM_MAX;
    return roundTo(held, 4);
  }
  function clampPan(value) {
    var held = typeof value === 'number' && isFinite(value) ? value : 0;
    if (held < -PAN_LIMIT) return -PAN_LIMIT;
    if (held > PAN_LIMIT) return PAN_LIMIT;
    return Math.round(held);
  }
  function labelOf(value, fallback) {
    return typeof value === 'string' && value !== '' ? value : fallback;
  }
  // **THE FEED, NORMALIZED**: nodes deduped by id (the FIRST stands), edges kept only when BOTH ends stand, and one
  // deterministic order for each (nodes by id, edges by source/target/label) — so the edge INDEX (its authored id) is a
  // stable name across paints and the layout cannot shift because an object arrived in another order.
  function normalizeFeed(nodes, edges) {
    var kept = [];
    var seen = {};
    var dropped = 0;
    var list = Array.isArray(nodes) ? nodes : [];
    for (var i = 0; i < list.length; i++) {
      var held = list[i];
      if (!held || typeof held !== 'object') { dropped = dropped + 1; continue; }
      var id = typeof held.id === 'string' ? held.id.trim() : '';
      if (id === '' || seen[id] === true) { dropped = dropped + 1; continue; }
      seen[id] = true;
      kept.push({
        id: id,
        label: labelOf(held.label, id),
        cluster: typeof held.cluster === 'string' ? held.cluster : '',
        // THE PROVENANCE RIDES WITH THE ROW: the paint's class ('graph-node-engine' / 'graph-node-wiki') and the read's
        // 'kind' both come from here, so a merged graph cannot lose track of which cluster a node came from.
        kind: held.kind === 'wiki' || held.kind === 'document' ? held.kind : '',
        origin: held.origin === 'engine' ? 'engine' : '',
      });
    }
    var edgeList = Array.isArray(edges) ? edges : [];
    var keptEdges = [];
    var edgeSeen = {};
    var dangling = 0;
    for (var e = 0; e < edgeList.length; e++) {
      var edge = edgeList[e];
      if (!edge || typeof edge !== 'object') { dangling = dangling + 1; continue; }
      var source = typeof edge.source === 'string' ? edge.source : '';
      var target = typeof edge.target === 'string' ? edge.target : '';
      if (source === '' || target === '' || seen[source] !== true || seen[target] !== true) { dangling = dangling + 1; continue; }
      var label = typeof edge.label === 'string' ? edge.label : '';
      var key = source + '|' + target + '|' + label;
      if (edgeSeen[key] === true) continue;
      edgeSeen[key] = true;
      keptEdges.push({ source: source, target: target, label: label, origin: edge.origin === 'engine' ? 'engine' : '' });
    }
    kept.sort(function (a, b) { return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0); });
    keptEdges.sort(function (a, b) {
      if (a.source !== b.source) return a.source < b.source ? -1 : 1;
      if (a.target !== b.target) return a.target < b.target ? -1 : 1;
      return a.label < b.label ? -1 : (a.label > b.label ? 1 : 0);
    });
    return { nodes: kept, edges: keptEdges, dropped: dropped, dangling: dangling };
  }
  // **THE CORPUS FEED** (§2 of the design contract): one NODE per document (label = title, cluster = folder) and one
  // DIRECTED EDGE per 'doc.links[]' entry. A link whose target no longer stands is COUNTED (dangling), never drawn: it has
  // no position, and inventing one would picture a document that is not there.
  function graphOfCorpus(docs) {
    var nodes = [];
    var edges = [];
    var list = Array.isArray(docs) ? docs : [];
    for (var i = 0; i < list.length; i++) {
      var doc = list[i];
      if (!doc || typeof doc.id !== 'string' || doc.id === '') continue;
      nodes.push({ id: doc.id, label: labelOf(doc.title, doc.id), cluster: typeof doc.folder === 'string' ? doc.folder : '' });
      var links = Array.isArray(doc.links) ? doc.links : [];
      for (var l = 0; l < links.length; l++) edges.push({ source: doc.id, target: String(links[l]), label: '' });
    }
    return normalizeFeed(nodes, edges);
  }
  // **THE LAYOUT** (deterministic; no randomness): components by BFS from the component's LOWEST id, levels along x, the
  // members of a level stacked down at STEP_Y, components in successive vertical bands, isolated nodes on the FINAL row.
  function layoutOf(nodes, edges) {
    var ids = [];
    var byId = {};
    var adj = {};
    var i;
    for (i = 0; i < nodes.length; i++) { ids.push(nodes[i].id); byId[nodes[i].id] = nodes[i]; adj[nodes[i].id] = []; }
    for (i = 0; i < edges.length; i++) {
      var source = edges[i].source;
      var target = edges[i].target;
      if (adj[source] === undefined || adj[target] === undefined) continue;
      adj[source].push(target);
      adj[target].push(source);
    }
    for (i = 0; i < ids.length; i++) adj[ids[i]].sort(function (a, b) { return a < b ? -1 : (a > b ? 1 : 0); });
    var visited = {};
    var positions = {};
    var isolated = [];
    var cursorY = 0;
    var widest = 0;
    // ids are ALREADY sorted, so the seed of an unvisited component IS that component's lowest id.
    for (i = 0; i < ids.length; i++) {
      var seed = ids[i];
      if (visited[seed] === true) continue;
      visited[seed] = true;
      if (adj[seed].length === 0) { isolated.push(seed); continue; }
      var levels = {};
      levels[seed] = 0;
      var queue = [seed];
      var order = [];
      while (queue.length > 0) {
        var at = queue.shift();
        order.push(at);
        for (var k = 0; k < adj[at].length; k++) {
          var next = adj[at][k];
          if (visited[next] === true) continue;
          visited[next] = true;
          levels[next] = levels[at] + 1;
          queue.push(next);
        }
      }
      var perLevel = {};
      var maxLevel = 0;
      for (var o = 0; o < order.length; o++) {
        var level = levels[order[o]];
        if (perLevel[level] === undefined) perLevel[level] = [];
        perLevel[level].push(order[o]);
        if (level > maxLevel) maxLevel = level;
      }
      var tallest = 0;
      for (var l = 0; l <= maxLevel; l++) {
        var members = perLevel[l] === undefined ? [] : perLevel[l];
        members.sort(function (a, b) { return a < b ? -1 : (a > b ? 1 : 0); });
        if (members.length > tallest) tallest = members.length;
        for (var m = 0; m < members.length; m++) positions[members[m]] = { x: l * STEP_X, y: cursorY + m * STEP_Y };
      }
      var width = (maxLevel + 1) * STEP_X;
      if (width > widest) widest = width;
      cursorY = cursorY + tallest * STEP_Y + STEP_Y;
    }
    // THE FINAL ROW: a node with no edge stands in no level, so it is placed after every component, in id order.
    for (i = 0; i < isolated.length; i++) {
      positions[isolated[i]] = { x: i * STEP_X, y: cursorY };
      if ((i + 1) * STEP_X > widest) widest = (i + 1) * STEP_X;
    }
    if (isolated.length > 0) cursorY = cursorY + STEP_Y;
    return {
      positions: positions,
      width: widest > 0 ? widest : STEP_X,
      height: cursorY > 0 ? cursorY : STEP_Y,
    };
  }
  // AN EDGE CONNECTS ITS TWO NODE CENTRES: the module computes the segment (the authored element is thin, its length is
  // the distance and its transform the angle), so no SVG and no canvas element is needed.
  function edgeGeometry(from, to) {
    var x1 = from.x + NODE_W / 2;
    var y1 = from.y + NODE_H / 2;
    var x2 = to.x + NODE_W / 2;
    var y2 = to.y + NODE_H / 2;
    var dx = x2 - x1;
    var dy = y2 - y1;
    var length = Math.sqrt(dx * dx + dy * dy);
    return {
      x: roundTo(x1, 2),
      y: roundTo(y1, 2),
      length: roundTo(length < 1 ? 1 : length, 2),
      angle: roundTo(Math.atan2(dy, dx) * 180 / Math.PI, 2),
    };
  }
  // **THE BAR'S POSITION IS THE ZOOM'S, BOTH WAYS**: one linear map over the clamp range, so a drag of the thumb and the
  // authored thumb's 'left' are the same arithmetic (ratio 0..1 ↔ zoom 0.25..3).
  function zoomAtRatio(ratio) {
    var held = typeof ratio === 'number' && isFinite(ratio) ? ratio : 0;
    if (held < 0) held = 0;
    if (held > 1) held = 1;
    return clampZoom(ZOOM_MIN + held * (ZOOM_MAX - ZOOM_MIN));
  }
  function barPercentOf(value) {
    return roundTo(((clampZoom(value) - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100, 1);
  }
  // **THE ANCHORED ZOOM** (the ctrl+wheel's and the bar's math): p is the CANVAS point under the anchor BEFORE the change,
  // and the pan after it puts that same point back under the anchor: x' = cx − p.x×z', y' = cy − p.y×z'. The clamp is the
  // ordinary one on both members, so an anchor near the edge cannot leave the ±4000 px box.
  function anchoredTo(wanted, cx, cy) {
    var next = clampZoom(wanted);
    var held = typeof cx === 'number' && isFinite(cx) && typeof cy === 'number' && isFinite(cy);
    if (held !== true || zoom === 0) return { zoom: next, x: panX, y: panY };
    var px = (cx - panX) / zoom;
    var py = (cy - panY) / zoom;
    return { zoom: next, x: clampPan(cx - px * next), y: clampPan(cy - py * next) };
  }
  // **THE ONE ZOOM/PAN FUNCTION.** Every route — the agent's tools, the operator's controls, the wheel, the arrow/zoom keys,
  // a background drag and the zoom bar's thumb — computes its next state HERE, from the SAME module-level state, so a
  // gesture and a call cannot disagree. An absolute offset wins over a delta (a drag paints with the absolute position it
  // started from, which makes a doubled pointer/mouse event harmless), and every value is clamped on the way in.
  // The intent's members, stated:
  //   {kind:'zoom', zoom}            an ABSOLUTE target zoom
  //   {kind:'zoom', direction, factor}  multiplicative: ×factor in (default), ÷factor out; factor defaults to ZOOM_STEP
  //   {kind:'zoom', ratio}           the bar's position (0..1) over [ZOOM_MIN, ZOOM_MAX], anchored to the VIEWPORT CENTRE
  //   {kind:'zoom', ..., anchor}     {cx,cy} in VIEWPORT coordinates → the ANCHORED zoom (anchoredTo above)
  //   {kind:'pan', x?, y?, dx?, dy?} an absolute offset wins, else the delta is added
  //   {kind:'reset'}                 the neutral state
  //   {kind:'state', zoom?, x?, y?}  an ABSOLUTE adoption (the agent's answer, painted verbatim, clamped here)
  function nextState(intent) {
    var asked = intent && typeof intent === 'object' ? intent : {};
    var kind = typeof asked.kind === 'string' ? asked.kind : 'state';
    var anchor = asked.anchor && typeof asked.anchor === 'object' ? asked.anchor : null;
    if (kind === 'zoom') {
      // **A MEMBER THE CALLER NAMED BUT CANNOT BE USED IS A REFUSAL, NEVER A SILENT STEP** (the adversarial pass): a
      // 'zoom' that is not a finite number, a 'ratio' the same, and a 'factor' that is not a positive finite number are each
      // named 'zoom-invalid' and change NOTHING — a caller that asked for a zoom it cannot have must not be handed a
      // different one (a default 1.25 step), and the state it found must be the state it leaves.
      var namedZoom = asked.zoom !== undefined && asked.zoom !== null;
      var namedRatio = asked.ratio !== undefined && asked.ratio !== null;
      var namedFactor = asked.factor !== undefined && asked.factor !== null;
      var usable = function (value) { return typeof value === 'number' && isFinite(value); };
      if ((namedZoom && !usable(asked.zoom)) || (namedRatio && !usable(asked.ratio)) || (namedFactor && (!usable(asked.factor) || asked.factor <= 0))) {
        return { zoom: zoom, x: panX, y: panY, changed: false, refused: 'zoom-invalid' };
      }
      var step = usable(asked.factor) ? asked.factor : ZOOM_STEP;
      var wanted;
      if (typeof asked.zoom === 'number' && isFinite(asked.zoom)) wanted = asked.zoom;
      else if (typeof asked.ratio === 'number' && isFinite(asked.ratio)) {
        wanted = zoomAtRatio(asked.ratio);
        // THE BAR ANCHORS TO THE VIEWPORT CENTRE: its position names a zoom, not a point.
        if (anchor === null) anchor = { cx: VIEW_W / 2, cy: VIEW_H / 2 };
      } else if (asked.direction === 'out') wanted = zoom / step;
      else wanted = zoom * step;
      var held = anchor === null ? { zoom: clampZoom(wanted), x: panX, y: panY } : anchoredTo(wanted, anchor.cx, anchor.cy);
      return { zoom: held.zoom, x: held.x, y: held.y, changed: held.zoom !== zoom || held.x !== panX || held.y !== panY };
    }
    if (kind === 'pan') {
      var wantedX = typeof asked.x === 'number' && isFinite(asked.x) ? asked.x : panX + (typeof asked.dx === 'number' && isFinite(asked.dx) ? asked.dx : 0);
      var wantedY = typeof asked.y === 'number' && isFinite(asked.y) ? asked.y : panY + (typeof asked.dy === 'number' && isFinite(asked.dy) ? asked.dy : 0);
      var clampedX = clampPan(wantedX);
      var clampedY = clampPan(wantedY);
      return { zoom: zoom, x: clampedX, y: clampedY, changed: clampedX !== panX || clampedY !== panY };
    }
    if (kind === 'reset') return { zoom: 1, x: 0, y: 0, changed: zoom !== 1 || panX !== 0 || panY !== 0 };
    var adoptedZoom = typeof asked.zoom === 'number' && isFinite(asked.zoom) ? clampZoom(asked.zoom) : zoom;
    var adoptedX = typeof asked.x === 'number' && isFinite(asked.x) ? clampPan(asked.x) : panX;
    var adoptedY = typeof asked.y === 'number' && isFinite(asked.y) ? clampPan(asked.y) : panY;
    return { zoom: adoptedZoom, x: adoptedX, y: adoptedY, changed: adoptedZoom !== zoom || adoptedX !== panX || adoptedY !== panY };
  }
  function transformOf() {
    return 'translate(' + panX + 'px, ' + panY + 'px) scale(' + zoom + ')';
  }
  // THE VISIBLE RECT, in CANVAS coordinates: what the viewport shows of the canvas once the transform is applied.
  function visibleOf() {
    return {
      x: Math.round(-panX / zoom),
      y: Math.round(-panY / zoom),
      w: Math.round(VIEW_W / zoom),
      h: Math.round(VIEW_H / zoom),
    };
  }
  // **THE ENGINE CLUSTER, NORMALIZED AND CAPPED.** The reply is UNTRUSTED input (another module wrote it): a node stands
  // only with a usable id and a known kind, a document stops at ENGINE_MAX_DOCS and a wiki at ENGINE_MAX_WIKIS, an edge
  // only when BOTH ends stand, and 'truncated' names any drop — so a runaway answer cannot spend the merged graph's budget
  // and a reply that lost rows never reads as the whole store.
  function clusterGraphOf(cluster) {
    var held = cluster && typeof cluster === 'object' ? cluster : {};
    var rows = Array.isArray(held.nodes) ? held.nodes : [];
    var edgeRows = Array.isArray(held.edges) ? held.edges : [];
    var keptNodes = [];
    var keptEdges = [];
    var seen = {};
    var wikis = 0;
    var documents = 0;
    var dropped = 0;
    var i;
    for (i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || typeof row !== 'object') { dropped = dropped + 1; continue; }
      var id = typeof row.id === 'string' ? row.id.trim() : '';
      var kind = row.kind === 'wiki' ? 'wiki' : (row.kind === 'document' ? 'document' : '');
      if (id === '' || kind === '' || seen[id] === true) { dropped = dropped + 1; continue; }
      if (kind === 'wiki' ? wikis >= ENGINE_MAX_WIKIS : documents >= ENGINE_MAX_DOCS) { dropped = dropped + 1; continue; }
      seen[id] = true;
      if (kind === 'wiki') wikis = wikis + 1;
      else documents = documents + 1;
      keptNodes.push({ id: id, label: labelOf(row.label, id), cluster: CLUSTER_WANTED, kind: kind, origin: 'engine' });
    }
    for (i = 0; i < edgeRows.length; i++) {
      var edge = edgeRows[i];
      if (!edge || typeof edge !== 'object') { dropped = dropped + 1; continue; }
      var source = typeof edge.source === 'string' ? edge.source : '';
      var target = typeof edge.target === 'string' ? edge.target : '';
      if (source === '' || target === '' || seen[source] !== true || seen[target] !== true) { dropped = dropped + 1; continue; }
      keptEdges.push({ source: source, target: target, label: typeof edge.label === 'string' ? edge.label : '', origin: 'engine' });
    }
    return { nodes: keptNodes, edges: keptEdges, wikis: wikis, documents: documents, dropped: dropped, truncated: dropped > 0 };
  }
  // **THE MERGED GRAPH**: the base feed (the corpus, or the agent's generic feed) plus the engine cluster, normalized ONCE
  // — so the layout, the paint, the caps and BOTH halves' answers are one computation and the 120/240 caps apply to the
  // MERGED rows, not to each cluster separately.
  function mergeGraphs(base, engine) {
    if (!engine || !Array.isArray(engine.nodes) || engine.nodes.length === 0) return base;
    return normalizeFeed(base.nodes.concat(engine.nodes), base.edges.concat(engine.edges));
  }
  // THE STATUS LINE'S ENGINE PART: the counts when an answer stands, the REASON when it does not, 'pending' before the
  // first answer. A truncated answer says so beside its counts (the answerer's own cut) as the merged line already does.
  function enginePartOf(cluster) {
    if (!cluster || typeof cluster !== 'object') return '';
    if (cluster.state === 'unavailable') return 'engine: unavailable (' + (typeof cluster.reason === 'string' && cluster.reason !== '' ? cluster.reason : 'no-reply') + ')';
    if (cluster.answered !== true) return 'engine: pending';
    var part = 'engine: ' + String(cluster.wikis) + ' wiki' + (cluster.wikis === 1 ? '' : 's')
      + ', ' + String(cluster.documents) + ' document' + (cluster.documents === 1 ? '' : 's');
    if (cluster.truncated === true) part = part + ' (truncated)';
    if (cluster.asking === true) part = part + ' (asking)';
    return part;
  }
  function statusLineOf(feedGraph, cluster) {
    var shown = feedGraph.nodes.length > CAP_NODES || feedGraph.edges.length > CAP_EDGES;
    var line = String(feedGraph.nodes.length) + ' node' + (feedGraph.nodes.length === 1 ? '' : 's')
      + ' · ' + String(feedGraph.edges.length) + ' edge' + (feedGraph.edges.length === 1 ? '' : 's');
    if (shown) line = line + ' · showing ' + String(Math.min(CAP_NODES, feedGraph.nodes.length)) + ' nodes, ' + String(Math.min(CAP_EDGES, feedGraph.edges.length)) + ' edges (truncated)';
    if (feedGraph.dangling > 0) line = line + ' · ' + String(feedGraph.dangling) + ' dangling link(s)';
    var enginePart = enginePartOf(cluster);
    if (enginePart !== '') line = line + ' · ' + enginePart;
    line = line + ' · zoom ' + String(Math.round(zoom * 100)) + '% · pan ' + String(panX) + ',' + String(panY);
    return line;
  }
  // **THE CASCADE MEMBER, NORMALIZED (C5)**: the corpus's \`impact\`/\`cascade\` member rides the EXISTING \`corpus-changed\`
  // event (the view cannot read a foreign family or call a foreign tool, so the bus is the only route). Both members carry
  // \`items\`, and an item already names its WINNING basis — the corpus applies the ruled precedence (§1.1) and this view
  // reports the word it was handed, never a re-ranking of its own. ONE ROW PER DOCUMENT (the first stands, so a malformed
  // or duplicated row cannot move a mark), an unknown basis word degrades to 'link' (the weakest, and what a manual
  // \`cascade_add\` item carries), and the row set is what the paint marks.
  function basisOf(value) {
    for (var b = 0; b < BASES.length; b++) if (BASES[b] === value) return value;
    return 'link';
  }
  function memberRowsOf(member) {
    var held = member !== null && typeof member === 'object' ? member : null;
    if (held === null) return [];
    var rows = Array.isArray(held.items) ? held.items : [];
    var kept = [];
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || typeof row !== 'object') continue;
      var id = typeof row.documentId === 'string' ? row.documentId.trim() : '';
      if (id === '' || seen[id] === true) continue;
      seen[id] = true;
      var entry = { documentId: id, basis: basisOf(row.basis), reason: typeof row.reason === 'string' ? row.reason : '' };
      if (Array.isArray(row.facts) && row.facts.length > 0) {
        entry.facts = [];
        for (var f = 0; f < row.facts.length; f++) {
          var key = row.facts[f] && typeof row.facts[f].factKey === 'string' ? row.facts[f].factKey : (typeof row.facts[f] === 'string' ? row.facts[f] : '');
          if (key !== '') entry.facts.push(key);
        }
      }
      kept.push(entry);
      // THE PAINT CANNOT MARK MORE THAN IT PAINTS (the node cap): a member wider than the cap is bounded here, so the marks
      // and the DOM are one computation (and \`truncated\` already says the corpus cut the answer).
      if (kept.length >= CAP_NODES) break;
    }
    return kept;
  }
  // The marks the paint applies: documentId → basis. Built from the rows ONCE per paint, so an implicated document's node
  // and its edges read the same word.
  function marksOf(rows) {
    var marks = {};
    for (var i = 0; i < rows.length; i++) marks[rows[i].documentId] = rows[i].basis;
    return marks;
  }
  // **\`graph_read.cascades\`'s ANSWER**: the contract's four members plus the engine's state when the member states one.
  // \`open\`/\`committed\` name a BUNDLE (only a cascade member has one), so an impact member answers null for both — the
  // "nothing open" answer is not an absence, it is the honest word.
  function cascadesOf(kind, member) {
    var held = member !== null && typeof member === 'object' ? member : null;
    var rows = memberRowsOf(held);
    var state = held !== null && typeof held.state === 'string' ? held.state : '';
    var id = held !== null && typeof held.id === 'string' ? held.id : '';
    var answer = {
      open: kind === 'cascade' && state === 'open' && id !== '' ? id : null,
      committed: kind === 'cascade' && state === 'committed' && id !== '' ? id : null,
      items: rows,
      truncated: held !== null && held.truncated === true,
    };
    if (held !== null && (held.engineState === 'ok' || held.engineState === 'unavailable')) answer.engineState = held.engineState;
    return answer;
  }
`

/** The main half: the agent's door (five tools), the corpus mirror, and the state the client reports back. */
const entry = `function (ctx) {
  ${NAMES}
  ${GRAPH_HELPERS}
  var SEED = ${DOC_JSON};
  // THE CORPUS MIRROR: seeded from the shared authored corpus (so a graph exists before the first delta lands — the same
  // rule astrographer-gnosis uses for its own mirror), then converged on the corpus module's OWN event.
  var docs = [];
  for (var i = 0; i < SEED.length; i++) docs.push({ id: SEED[i].id, title: SEED[i].title, folder: SEED[i].folder, links: SEED[i].links.slice() });
  var feed = 'corpus';
  var generic = null;
  var zoom = 1;
  var panX = 0;
  var panY = 0;
  // **THE STATE'S SEQUENCE, AND WHY THE MIRROR NEEDS ONE** (HUNDRED-AND-SEVENTEENTH): every tool intent takes the next
  // 'seq' and announces its ANSWERED state with it; the client's report carries the 'seq' it had ADOPTED when it painted
  // ('ack'). A report whose 'ack' is OLDER than the last intent describes a state the intent has already superseded (a paint
  // that started before the announcement landed), so the mirror ignores its three state members — otherwise 'graph_read'
  // could answer a state no tool call ever produced, and two quick calls would disagree with their own answers.
  var seq = 0;
  // THE RECEIPT IS MIRRORED, NOT INVENTED: the client half is the half that paints, so 'graph_read' answers what it last
  // REPORTED (the paint that happened, the page-scoped wire it resolved after the apply) and never a prediction. The
  // engine CLUSTER is mirrored with it (the client adopted it; this half cannot ask for it and cannot call a tool), so the
  // read's nodes/edges are the MERGED graph the operator sees.
  var mirrored = {
    positions: {},
    surfaces: {},
    paints: 0,
    truncated: false,
    source: 'corpus',
    engine: { nodes: [], edges: [], wikis: 0, documents: 0, truncated: false, dropped: 0 },
    engineState: 'pending',
    engineReason: '',
  };
  function announce(name, data) {
    try { ctx.events.emit(name, data, { quiet: true }); return true; } catch (error) { return false; }
  }
  // **THE CASCADE MEMBER THE READ ANSWERS (C5)**: the LAST \`impact\`/\`cascade\` member the corpus put on the existing
  // \`corpus-changed\` event, mirrored here because \`graph_read\` is answered by THIS half and a module cannot read a foreign
  // family or call a foreign tool. The client half adopts the same member for the PAINT, so the marks and the answer are two
  // readings of one wire fact.
  var cascadeMember = null;
  function adoptCascadeMember(data) {
    if (!data || typeof data !== 'object') return false;
    if (data.impact !== undefined && data.impact !== null && typeof data.impact === 'object') {
      cascadeMember = { kind: 'impact', member: data.impact };
      return true;
    }
    if (data.cascade !== undefined && data.cascade !== null && typeof data.cascade === 'object') {
      cascadeMember = { kind: 'cascade', member: data.cascade };
      return true;
    }
    return false;
  }
  function docById(id) {
    for (var d = 0; d < docs.length; d++) if (docs[d].id === id) return docs[d];
    return null;
  }
  // THE CORPUS EVENT: a full set replaces the mirror, a delta merges it (the shape the corpus module emits).
  ctx.events.on('module:astrographer-corpus.corpus-changed', function (event) {
    var data = event && event.data ? event.data : {};
    // THE CASCADE MEMBER IS MIRRORED FIRST (C5): the SAME event carries it, and a member that arrives with no document
    // delta (an impact answer, a bundle create) still has to reach \`graph_read\`.
    adoptCascadeMember(data);
    if (Array.isArray(data.documents)) {
      docs = [];
      for (var i = 0; i < data.documents.length; i++) {
        var held = data.documents[i];
        if (!held || typeof held.id !== 'string') continue;
        docs.push({ id: held.id, title: held.title, folder: held.folder, links: Array.isArray(held.links) ? held.links.slice() : [] });
      }
      return;
    }
    if (Array.isArray(data.changed)) {
      for (var c = 0; c < data.changed.length; c++) {
        var row = data.changed[c];
        if (!row || typeof row.id !== 'string') continue;
        var standing = docById(row.id);
        var normalized = {
          id: row.id,
          title: labelOf(row.title, standing ? standing.title : row.id),
          folder: typeof row.folder === 'string' ? row.folder : (standing ? standing.folder : ''),
          links: Array.isArray(row.links) ? row.links.slice() : (standing ? standing.links : []),
        };
        if (standing === null) docs.push(normalized);
        else { standing.title = normalized.title; standing.folder = normalized.folder; standing.links = normalized.links; }
      }
    }
    if (Array.isArray(data.removed)) {
      var kept = [];
      for (var r = 0; r < docs.length; r++) if (data.removed.indexOf(docs[r].id) < 0) kept.push(docs[r]);
      docs = kept;
    }
  });
  ctx.events.on('graph-state', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    // **THE SEQUENCE GATE**: a report painted under an older intent cannot overwrite the state that intent set. The rest of
    // the report (positions, surfaces, cluster, the paint count) is still the client's truth about what it painted.
    var ack = typeof data.seq === 'number' && isFinite(data.seq) ? data.seq : 0;
    if (ack < seq) {
      if (data.positions && typeof data.positions === 'object') mirrored.positions = data.positions;
      if (data.surfaces && typeof data.surfaces === 'object') mirrored.surfaces = data.surfaces;
      if (typeof data.paints === 'number' && isFinite(data.paints)) mirrored.paints = data.paints;
      return;
    }
    if (typeof data.zoom === 'number' && isFinite(data.zoom)) zoom = clampZoom(data.zoom);
    if (typeof data.x === 'number' && isFinite(data.x)) panX = clampPan(data.x);
    if (typeof data.y === 'number' && isFinite(data.y)) panY = clampPan(data.y);
    if (data.positions && typeof data.positions === 'object') mirrored.positions = data.positions;
    if (data.surfaces && typeof data.surfaces === 'object') mirrored.surfaces = data.surfaces;
    if (typeof data.paints === 'number' && isFinite(data.paints)) mirrored.paints = data.paints;
    // THE ENGINE CLUSTER IS MIRRORED WHOLE (the adopted rows, already capped by the client): the read answers the merged
    // graph, and this half has no second route to the engine ('ctx.call' never leaves a module).
    if (data.clusters && typeof data.clusters === 'object') {
      var held = data.clusters.engine && typeof data.clusters.engine === 'object' ? data.clusters.engine : {};
      mirrored.engine = {
        nodes: Array.isArray(held.nodes) ? held.nodes : [],
        edges: Array.isArray(held.edges) ? held.edges : [],
        wikis: typeof held.wikis === 'number' ? held.wikis : 0,
        documents: typeof held.documents === 'number' ? held.documents : 0,
        truncated: held.truncated === true,
        dropped: typeof held.dropped === 'number' ? held.dropped : 0,
      };
      mirrored.engineState = typeof data.clusters.state === 'string' ? data.clusters.state : 'pending';
      mirrored.engineReason = typeof data.clusters.reason === 'string' ? data.clusters.reason : '';
    }
    mirrored.truncated = data.truncated === true;
    mirrored.source = typeof data.source === 'string' ? data.source : mirrored.source;
  });
  function currentGraph() {
    if (feed === 'generic' && generic !== null) return generic;
    return graphOfCorpus(docs);
  }
  // THE MERGED GRAPH, THE SAME RULE BOTH HALVES FOLLOW: the engine cluster rides the CORPUS feed only (a 'graph_show' feed
  // is the agent's graph, whole), and a report that changed source leaves a standing cluster out of the picture.
  function engineForRead() {
    return feed === 'corpus' ? mirrored.engine : { nodes: [], edges: [] };
  }
  function mergedGraph() {
    return mergeGraphs(currentGraph(), engineForRead());
  }
  function clusterSummary() {
    var base = currentGraph();
    var engine = engineForRead();
    var shown = feed === 'corpus';
    return {
      documents: base.nodes.length,
      engine: {
        wikis: shown ? mirrored.engine.wikis : 0,
        documents: shown ? mirrored.engine.documents : 0,
        nodes: Array.isArray(engine.nodes) ? engine.nodes.length : 0,
        edges: Array.isArray(engine.edges) ? engine.edges.length : 0,
        truncated: shown ? mirrored.engine.truncated === true : false,
        dropped: shown ? mirrored.engine.dropped : 0,
        // WHETHER the cluster is part of the graph on screen: a 'graph_show' feed is the agent's graph, whole, so the
        // channel's STATE still answers (it is the channel's) while the cluster is not drawn.
        inGraph: shown,
      },
      engineState: mirrored.engineState,
      engineReason: mirrored.engineReason,
    };
  }
  // **THE GENERIC FEED** ('graph_show'): any graph, from an agent or another module. A feed of arrays REPLACES the corpus
  // as the source; a call with NO arrays returns to the corpus feed (the default) and re-derives it from the mirror.
  ctx.tool('graph_show', function (args) {
    var hasFeed = args && (Array.isArray(args.nodes) || Array.isArray(args.edges));
    if (hasFeed) {
      feed = 'generic';
      generic = normalizeFeed(args.nodes, args.edges);
    } else {
      feed = 'corpus';
      generic = null;
    }
    var shown = mergedGraph();
    var emitted = announce('graph-show', { feed: feed, nodes: shown.nodes, edges: shown.edges });
    return {
      status: emitted ? 'shown' : 'refused',
      reason: emitted ? undefined : 'bus-unavailable',
      source: feed,
      counts: { nodes: shown.nodes.length, edges: shown.edges.length },
      dropped: shown.dropped,
      dangling: shown.dangling,
      clusters: clusterSummary(),
      caps: { nodes: CAP_NODES, edges: CAP_EDGES },
    };
  });
  ctx.tool('graph_zoom', function (args) {
    var held = args && typeof args === 'object' ? args : {};
    // THE FOUR WAYS TO NAME A ZOOM (all through 'nextState'): an ABSOLUTE 'zoom', a multiplicative 'factor' (with
    // 'direction'), the bar's 'ratio' (anchored to the viewport centre), and any of them with an 'anchor:{cx,cy}'.
    var next = nextState({ kind: 'zoom', zoom: held.zoom, direction: held.direction, factor: held.factor, ratio: held.ratio, anchor: held.anchor });
    // A REFUSED INTENT CHANGES NOTHING AND ANNOUNCES NOTHING (see nextState's guard): the answer names the reason.
    if (next.refused !== undefined) return { status: 'refused', reason: next.refused, zoom: zoom, x: panX, y: panY };
    zoom = next.zoom;
    panX = next.x;
    panY = next.y;
    // THE ANSWER IS THE STATE: the client ADOPTS these three members (an anchored zoom moves the pan too), so the paint is
    // the tool's answer rather than a re-derivation from a state that could have moved under it.
    seq = seq + 1;
    announce('graph-zoom', { zoom: next.zoom, x: next.x, y: next.y, seq: seq });
    return { status: 'applied', zoom: next.zoom, x: next.x, y: next.y };
  });
  ctx.tool('graph_pan', function (args) {
    var next = nextState({ kind: 'pan', x: args && args.x, y: args && args.y, dx: args && args.dx, dy: args && args.dy });
    zoom = next.zoom;
    panX = next.x;
    panY = next.y;
    seq = seq + 1;
    announce('graph-pan', { zoom: next.zoom, x: next.x, y: next.y, seq: seq });
    return { status: 'applied', zoom: next.zoom, x: next.x, y: next.y };
  });
  ctx.tool('graph_reset', function () {
    var next = nextState({ kind: 'reset' });
    zoom = next.zoom;
    panX = next.x;
    panY = next.y;
    seq = seq + 1;
    announce('graph-reset', { zoom: next.zoom, x: next.x, y: next.y, seq: seq });
    return { status: 'applied', zoom: next.zoom, x: next.x, y: next.y };
  });
  // **THE BOUNDED READ**: at most CAP_NODES/CAP_EDGES rows, 'counts' naming the FULL size and 'truncated' saying the list
  // was cut. The visible rect is computed from the same state the paint used, so the two cannot disagree.
  ctx.tool('graph_read', function () {
    var shown = mergedGraph();
    var nodes = [];
    var edges = [];
    var i;
    for (i = 0; i < shown.nodes.length && i < CAP_NODES; i++) {
      var node = shown.nodes[i];
      var at = mirrored.positions[node.id];
      nodes.push({
        id: node.id,
        label: node.label,
        cluster: node.cluster,
        ...(node.kind === '' ? {} : { kind: node.kind }),
        ...(node.origin === 'engine' ? { origin: 'engine' } : {}),
        x: at && typeof at.x === 'number' ? at.x : null,
        y: at && typeof at.y === 'number' ? at.y : null,
      });
    }
    for (i = 0; i < shown.edges.length && i < CAP_EDGES; i++) {
      edges.push({ index: i, source: shown.edges[i].source, target: shown.edges[i].target, label: shown.edges[i].label });
    }
    var truncated = shown.nodes.length > CAP_NODES || shown.edges.length > CAP_EDGES;
    return {
      status: 'answered',
      zoom: zoom,
      x: panX,
      y: panY,
      nodes: nodes,
      edges: edges,
      counts: { nodes: shown.nodes.length, edges: shown.edges.length },
      visible: visibleOf(),
      truncated: truncated ? true : undefined,
      source: feed,
      dropped: shown.dropped,
      dangling: shown.dangling,
      // **THE TWO CLUSTERS, SAID SEPARATELY**: the base cluster's own size, the engine cluster's counts and its STATE
      // ('ok' | 'unavailable' | 'pending') — a truncated or absent engine answer is never silent.
      clusters: clusterSummary(),
      // **THE CASCADE STATE (C5)**: \`{open, committed, items, truncated}\` (+\`engineState\`) from the last \`impact\`/\`cascade\`
      // member on the feed — the same member the paint marks from. No new tool and no new pane: the graph IS the surface.
      cascades: cascadesOf(cascadeMember === null ? '' : cascadeMember.kind, cascadeMember === null ? null : cascadeMember.member),
      surfaces: mirrored.surfaces,
      paints: mirrored.paints,
      caps: { nodes: CAP_NODES, edges: CAP_EDGES },
    };
  });
  ctx.log(MODULE, 'graph view: 5 tools (show/zoom/pan/reset/read), ONE page via the graph-view template, fed by corpus-changed');
}`

/** The client half: owns the page, paints the graph, serves the controls and the drag, and reports what it painted. */
const client = `function (ctx) {
  ${NAMES}
  ${GRAPH_HELPERS}
  var SEED = ${DOC_JSON};
  // **THE SUBSCRIPTION NAME IS THE CONTRACT** (D-375): written out in full, because a rename on either side is a silent
  // dead wire (the battery asserts the round trip).
  var CORPUS_CHANGED = 'module:astrographer-corpus.corpus-changed';
  var OWN_SHOW = 'module:provident-graph-view.graph-show';
  var OWN_ZOOM = 'module:provident-graph-view.graph-zoom';
  var OWN_PAN = 'module:provident-graph-view.graph-pan';
  var OWN_RESET = 'module:provident-graph-view.graph-reset';
  var STATE = 'module:provident-graph-view.graph-state';
  var docs = [];
  for (var i = 0; i < SEED.length; i++) docs.push({ id: SEED[i].id, title: SEED[i].title, folder: SEED[i].folder, links: SEED[i].links.slice() });
  var feed = 'corpus';
  var generic = null;
  var zoom = 1;
  var panX = 0;
  var panY = 0;
  var positions = {};
  var surfaces = {};
  var paints = 0;
  var statusLine = 'ready';
  var dragging = false;
  var dragStart = null;
  var barDragging = false;
  // THE INTENT RECEIPT THE REPORTS ECHO: the agent's tool takes a 'seq' and announces it with its answered state; this half
  // remembers the NEWEST one it has adopted, so a paint that began before the announcement landed reports an older 'seq' and
  // the main half's gate knows not to take its state.
  var ack = 0;
  var app = ctx;
  // **THE ENGINE CLUSTER'S OWN STATE.** 'pending' until an answer lands, 'ok' when one did, 'unavailable' when the answer
  // named a reason OR the view's clock expired with no answer at all (D-57). The adopted rows are KEPT across a refresh:
  // a stale-but-real cluster with an honest state beats an empty picture, and 'asked' records the requests this half
  // emitted so a LATE reply still correlates (a reply whose id we never issued is ignored — the bus delivers, it does not
  // address).
  var engineCluster = { nodes: [], edges: [], wikis: 0, documents: 0, truncated: false, dropped: 0, state: 'pending', reason: '', answered: false, asking: false };
  var askSeq = 0;
  var pendingAsk = null;
  var askTimer = null;
  var asked = [];
  function log(line, detail) { try { ctx.log(line, detail); } catch (error) { /* contained */ } }
  function docById(id) {
    for (var d = 0; d < docs.length; d++) if (docs[d].id === id) return docs[d];
    return null;
  }
  function currentGraph() {
    if (feed === 'generic' && generic !== null) return generic;
    return graphOfCorpus(docs);
  }
  // THE ENGINE CLUSTER RIDES THE CORPUS FEED (a 'graph_show' feed is the agent's graph, whole, and asking for a cluster
  // the view will not draw would be noise on the bus): the merged graph is the ONE thing the paint, the status line and the
  // report read — the 120/240 caps then apply to the MERGED rows.
  function clusterShown() {
    return feed === 'corpus' ? engineCluster : null;
  }
  function activeEngine() {
    return clusterShown() === null ? { nodes: [], edges: [] } : engineCluster;
  }
  function mergedGraph() {
    return mergeGraphs(currentGraph(), activeEngine());
  }

  // ---- THE ASK: one request per turn, correlated, and timed out BY THE REQUESTER (D-57) ---------------------------
  function clearAskTimer() {
    if (askTimer === null) return;
    try { clearTimeout(askTimer); } catch (error) { /* contained */ }
    askTimer = null;
  }
  function askCluster(turn) {
    // A SHOW ALWAYS ASKS (the page may still be display:none at the turn the focus was requested); an ordinary paint turn
    // asks only while the page is VISIBLE; a reply/timeout turn ('silent') NEVER asks — that is what would make a loop; and
    // the GENERIC feed asks nothing (the engine cluster rides the corpus feed only, so an ask there would be bus noise).
    if (turn === 'silent') return false;
    if (feed !== 'corpus') return false;
    if (turn !== 'show' && pageVisible() !== true) return false;
    askSeq = askSeq + 1;
    var requestId = 'graph-' + String(askSeq);
    var ask = { requestId: requestId, feed: feed, at: Date.now() };
    // THE STATE IS THE LAST ANSWER'S, NOT THE ASK'S: a refresh in flight is 'asking', never a reset of what the view already
    // knows (a status line that flickered to 'pending' on every paint turn would also make the read's 'engineState' lie
    // about the cluster it names).
    pendingAsk = ask;
    asked.push(ask);
    while (asked.length > 8) asked.shift();
    engineCluster.asking = true;
    clearAskTimer();
    askTimer = setTimeout(function () { timeOutAsk(ask); }, ASK_TIMEOUT_MS);
    statusLine = statusLineOf(mergedGraph(), clusterShown());
    try { app.events.emit(REQUEST_NAME, { requestId: requestId, cluster: CLUSTER_WANTED }, { quiet: true }); } catch (error) {
      log('cluster-request-threw', String(error));
      return false;
    }
    return true;
  }
  function timeOutAsk(ask) {
    askTimer = null;
    if (pendingAsk === null || pendingAsk.requestId !== ask.requestId) return;
    pendingAsk = null;
    engineCluster.asking = false;
    // **THE CONSUMER-SIDE HONESTY** (D-57): a cross-module wire carries NO delivery or absence signal, so "no reply in
    // 3000 ms" is the only receipt this half can have — and it says 'no-reply', never silence.
    engineCluster.state = 'unavailable';
    engineCluster.reason = 'no-reply';
    statusLine = statusLineOf(mergedGraph(), clusterShown());
    report();
    if (pageVisible()) paint(0, 'silent');
  }
  function askFor(requestId) {
    for (var i = 0; i < asked.length; i++) if (asked[i].requestId === requestId) return asked[i];
    return null;
  }
  // THE REPLY: correlated by requestId against THIS half's own asks (an unknown id is not an answer to anything), and
  // only for the SOURCE it was asked under — a reply that arrives after the feed changed describes another graph.
  function adoptCluster(data) {
    var cluster = clusterGraphOf(data && data.cluster);
    var reason = data && typeof data.reason === 'string' ? data.reason : '';
    var saidTruncated = data && data.truncated === true;
    var state = reason === '' ? 'ok' : 'unavailable';
    var truncated = cluster.truncated === true || saidTruncated;
    var signature = [cluster.wikis, cluster.documents, cluster.edges.length, truncated, state, reason].join('|');
    var standing = [engineCluster.wikis, engineCluster.documents, engineCluster.edges.length, engineCluster.truncated === true, engineCluster.state, engineCluster.reason].join('|');
    engineCluster = {
      nodes: cluster.nodes,
      edges: cluster.edges,
      wikis: cluster.wikis,
      documents: cluster.documents,
      truncated: truncated,
      dropped: cluster.dropped,
      state: state,
      reason: reason,
      answered: true,
      asking: false,
    };
    // THE SAME ANSWER AGAIN PAINTS NOTHING (the read budget is the reason): every painted element mints an SSR rule that is
    // never purged (D-54), and a refresh that changed no row has nothing to show.
    if (signature === standing) return false;
    statusLine = statusLineOf(mergedGraph(), clusterShown());
    report();
    if (pageVisible()) paint(0, 'silent');
    return true;
  }
  app.events.on(REPLY_NAME, function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.requestId !== 'string' || data.requestId === '') return;
    var ask = askFor(data.requestId);
    if (ask === null) return;
    if (ask.feed !== feed) return;
    if (pendingAsk !== null && pendingAsk.requestId === data.requestId) {
      pendingAsk = null;
      clearAskTimer();
    }
    adoptCluster(data);
  });

  // ---- the page: authored whole through the pipeline (one writer, one page) --------------------------------------
  // A PAGE SHELL CARRIES NO STATIC CHILDREN (the app's hard-won 'children: []' lesson): the module authors the whole
  // content as ONE render intent, so a stale static child cannot stand beside an authored node. The id and the display are
  // the host's page-display drive to write — this module never writes a display.
  var graphPage = {
    type: 'section',
    css: { id: PAGE, classes: ['card', 'tabs-page'], style: { display: 'none', margin: '0.75rem 1rem' } },
    props: { id: PAGE, role: 'page', 'data-stage': MODULE },
    children: [],
  };
  app.graph({ parent: 'stage', nodes: [graphPage] });

  // **THE BODY LOOK IS THE MODULE'S SHEET, THE POSITION IS THE ELEMENT'S** — and that split is a MEASURED choice, not a
  // style preference: a node's inline style is repeated in the DOM on every paint, and the agent read that every battery
  // spends (the 1 MB guard, D-54) pays for it. The sheet composes ONCE (the declared 'styles' capability), so only
  // 'left'/'top' (the layout) and the edge's own 'width'/'transform' (its geometry) ride on the element.
  function forestOf(shown, layout) {
    var children = [];
    var i;
    // THE MARKS ARE ONE COMPUTATION PER PAINT: the member's rows normalized once (documentId → basis), so an implicated
    // document's node and its edges read the SAME word and a document that left the member loses its mark on this paint.
    cascadeMarks = marksOf(memberRowsOf(cascadeMember === null ? null : cascadeMember.member));
    function basisOfEdge(edge) {
      // THE EDGE'S BASIS: its SOURCE's when the source is implicated, else its target's — stated, so a bidirectionally
      // implicated pair is not ambiguous. An edge of an implicated document to a document outside the set is still marked
      // (the edge is part of what the cascade touches); \`data-label\` is never touched by any of this.
      if (cascadeMarks[edge.source] !== undefined) return cascadeMarks[edge.source];
      if (cascadeMarks[edge.target] !== undefined) return cascadeMarks[edge.target];
      return '';
    }
    // THE EDGES FIRST, so a node always paints over the segments that end at it.
    for (i = 0; i < shown.edges.length && i < CAP_EDGES; i++) {
      var edge = shown.edges[i];
      var from = layout.positions[edge.source];
      var to = layout.positions[edge.target];
      if (from === undefined || to === undefined) continue;
      var geometry = edgeGeometry(from, to);
      var edgeClasses = edge.origin === 'engine' ? ['graph-edge', 'graph-edge-contains'] : ['graph-edge'];
      var edgeBasis = basisOfEdge(edge);
      if (edgeBasis !== '') edgeClasses.push(CLASS_EDGE_AFFECTED);
      children.push({
        type: 'div',
        css: {
          id: EDGE_PREFIX + i,
          classes: edgeClasses,
          style: {
            left: geometry.x + 'px',
            top: geometry.y + 'px',
            width: geometry.length + 'px',
            transform: 'rotate(' + geometry.angle + 'deg)',
          },
        },
        // EVERY EDGE NAMES ITS LABEL (a corpus link carries '', a containment carries 'contains'): the authored element is
        // the only place a reader — an agent or an operator — can learn WHAT the edge means. **THE CASCADE MARKER RIDES ITS
        // OWN ATTRIBUTE** (\`data-impact\`), never \`data-label\`: overloading the label would erase the one thing it says.
        props: { id: EDGE_PREFIX + i, 'data-source': edge.source, 'data-target': edge.target, 'data-label': edge.label, ...(edgeBasis === '' ? {} : { [ATTR_IMPACT]: edgeBasis }) },
        content: '',
      });
    }
    // THE NODES: one authored element each, its label as its content and its grid cell as its position. The CLASS carries
    // the cluster's provenance (the engine's documents and wikis are distinguishable from the corpus's nodes) and the
    // body look lives in the module sheet, so only the cell rides on the element.
    for (i = 0; i < shown.nodes.length && i < CAP_NODES; i++) {
      var node = shown.nodes[i];
      var at = layout.positions[node.id];
      if (at === undefined) continue;
      var classes = [CLASS_NODE];
      if (node.origin === 'engine') classes.push(node.kind === 'wiki' ? CLASS_WIKI : CLASS_ENGINE);
      // **THE MARKER (C5)**: a class and an attribute on an element that ALREADY STANDS — no new authored element, so the
      // 120/240 caps cannot move and the measured cost is a class name plus a basis word (see the battery's payload line).
      var nodeBasis = cascadeMarks[node.id] === undefined ? '' : cascadeMarks[node.id];
      if (nodeBasis !== '') classes.push(CLASS_AFFECTED);
      children.push({
        type: 'div',
        css: {
          id: NODE_PREFIX + node.id,
          classes: classes,
          style: {
            left: at.x + 'px',
            top: at.y + 'px',
            width: NODE_W + 'px',
            height: NODE_H + 'px',
          },
        },
        props: { id: NODE_PREFIX + node.id, 'data-node': node.id, ...(node.kind === '' ? {} : { 'data-kind': node.kind }), ...(nodeBasis === '' ? {} : { [ATTR_IMPACT]: nodeBasis }) },
        content: node.label,
      });
    }
    var canvasW = layout.width > VIEW_W ? layout.width : VIEW_W;
    var canvasH = layout.height > VIEW_H ? layout.height : VIEW_H;
    return [
      { type: 'h1', css: { id: ID_TITLE }, props: { id: ID_TITLE }, content: 'Document graph' },
      { type: 'div', css: { id: ID_STATUS, classes: ['hint'] }, props: { id: ID_STATUS }, content: statusLine },
      {
        // **THE INPUT SURFACE IS THE VIEWPORT, AND IT TAKES THE KEYBOARD**: 'tabindex="0"' is authored here (the click that
        // focuses it, and every key the module hears, hang off THIS node — never 'window'), so "while the focus is in the
        // graph stage" is literal. The class carries the sheet's focus ring AND the positioning box ('position: relative',
        // in the SHEET: the HUD below is absolutely positioned against THIS element, and no per-element body is repeated on
        // every paint — the read budget, D-54).
        type: 'div',
        css: {
          id: ID_VIEWPORT,
          classes: ['graph-viewport'],
          style: { overflow: 'hidden', width: '100%', height: VIEW_H + 'px', border: '1px solid #ccd3da', borderRadius: '6px', background: '#f7f9fb' },
        },
        props: { id: ID_VIEWPORT, tabindex: '0', 'aria-label': 'Graph: wheel pans, shift+wheel pans across, ctrl+wheel zooms, arrows pan, +/- zoom, double-click resets' },
        children: [
          {
            type: 'div',
            css: {
              id: ID_CANVAS,
              style: { position: 'absolute', left: '0px', top: '0px', width: canvasW + 'px', height: canvasH + 'px', transformOrigin: '0 0', transform: transformOf() },
            },
            props: { id: ID_CANVAS },
            children: children,
          },
          // **THE HUD IS AN OVERLAY, AND THAT IS THE WHOLE POINT** (G2): a SIBLING of the canvas inside the viewport, so the
          // canvas transform never moves it and the slider costs NO layout height — the controls row the seven toolbar
          // buttons used to spend is gone, and the operator's gestures (wheel/shift+wheel/arrows/+/-/ctrl+wheel/drag,
          // the bar, and the new background double-click) already spell every button that was dropped. It holds ONLY the
          // zoom bar (moved inside, unchanged arithmetic) and the reset control. Placement, body and pointer behaviour are
          // SHEET rules: the element carries no inline style at all (the read budget, D-54). Picking a corner, stated:
          // TOP-RIGHT — the canvas's top rows are the least information-dense (the corpus layout starts its nodes at the
          // top-LEFT), and a bottom-anchored HUD measured ~117 px BELOW the 980x720 window's fold, i.e. an operator could not
          // see the slider at all on boot without scrolling the stage zone. A node under this corner is the accepted
          // trade-off.
          {
            type: 'div',
            css: { id: ID_HUD, classes: ['graph-hud'] },
            props: { id: ID_HUD, 'data-hud': 'graph', role: 'group', 'aria-label': 'Graph zoom (drag the slider; Reset returns to 100 % and pan 0,0 — or double-click the background)' },
            children: [
              // **THE ZOOM BAR** (drag the thumb to set the zoom by POSITION): authored like every other control, so it is a
              // 'list_targets' row and its authored position is a reading of the SAME state the canvas transform renders.
              // The track's look (and its size) lives in the module sheet; only the thumb's 'left' (the state) rides on the
              // element. Its press is the HUD's, never the canvas's (the ownership rule in onPress/onWheel/onDoubleClick).
              {
                type: 'div',
                css: { id: ID_ZOOM_BAR, classes: ['graph-zoom-bar'] },
                props: { id: ID_ZOOM_BAR, role: 'slider', 'aria-label': 'Graph zoom' },
                children: [{
                  type: 'div',
                  css: { id: ID_ZOOM_THUMB, classes: ['graph-zoom-thumb'], style: { left: barPercentOf(zoom) + '%' } },
                  props: { id: ID_ZOOM_THUMB, 'data-zoom': String(zoom) },
                  content: '',
                }],
              },
              // THE RESET SURVIVES THE TOOLBAR: the same authored id and the same graph_reset intent through nextState,
              // now a compact control inside the HUD (the double-click on the background is its gesture spelling).
              {
                type: 'button',
                css: { id: 'graph-reset', classes: ['btn', 'graph-hud-reset'] },
                props: { id: 'graph-reset' },
                content: 'Reset',
                handlers: [{ name: 'graph-reset', event: 'click' }],
              },
            ],
          },
        ],
      },
    ];
  }

  // ---- the page-scoped lookup (CH-243 / D-504): the wire id INSIDE the active page, read AFTER the apply ------------
  function handleOf(authoredId) {
    try {
      return app.node({ kind: 'stage', module: MODULE, template: TEMPLATE, nodeId: authoredId, pageId: PAGE });
    } catch (error) { return null; }
  }
  function wireOf(authoredId) {
    var handle = handleOf(authoredId);
    return handle !== null && typeof handle.nodeId === 'string' ? handle.nodeId : '';
  }
  // ---- THE INPUT MAP (HUNDRED-AND-SEVENTEENTH + G2): focus, wheel, keys, the background drag, the HUD and its bar ------
  // **EVERY LISTENER SITS ON A NODE THE MODULE AUTHORED** — the viewport (focus, wheel, arrow/zoom keys, the background drag
  // and the double-click reset) and the zoom bar inside the HUD (the thumb's track). Nothing about input is bound to
  // 'window', so a key pressed with the focus elsewhere reaches no handler here; the only window-level pairs are the drag's
  // move/up, installed while a drag is in flight (a drag that leaves the viewport must still track) and removed with it.
  //
  // **GESTURE OWNERSHIP (G2)**: graph-hud is an OVERLAY inside the viewport, so its events bubble to the viewport's own
  // listeners. A press or a wheel whose target is inside the overlay is the HUD's, NOT the canvas's: it never starts a pan and
  // never pans/zooms. The test is a closest('[data-hud]') on the event target (the authored attribute, read at event time —
  // the element may be a fresh mint from the last paint, so no cached reference is used).
  function withinHud(target) {
    if (!target || typeof target.closest !== 'function') return false;
    var held = target.closest('[data-hud]');
    return held !== null && held !== undefined;
  }
  function onNode(target) {
    if (!target || typeof target.closest !== 'function') return null;
    var held = target.closest('[data-node]');
    return held === null || held === undefined ? null : held;
  }
  function focusStage() {
    if (typeof document === 'undefined') return false;
    var viewport = document.getElementById(ID_VIEWPORT);
    if (!viewport || typeof viewport.focus !== 'function') return false;
    // preventScroll: focusing the stage must not move the zone the operator is already looking at.
    try { viewport.focus({ preventScroll: true }); } catch (error) { try { viewport.focus(); } catch (nested) { return false; } }
    return true;
  }
  // THE ANCHOR IS IN VIEWPORT COORDINATES (the canvas sits at the viewport's CONTENT origin): the border is subtracted so
  // the anchored zoom's "the point under the cursor" is the canvas point the operator is actually pointing at.
  function anchorOf(event) {
    if (typeof document === 'undefined' || !event) return null;
    var viewport = document.getElementById(ID_VIEWPORT);
    if (!viewport || typeof viewport.getBoundingClientRect !== 'function') return null;
    var box = viewport.getBoundingClientRect();
    var left = box.left + (typeof viewport.clientLeft === 'number' ? viewport.clientLeft : 0);
    var top = box.top + (typeof viewport.clientTop === 'number' ? viewport.clientTop : 0);
    if (typeof event.clientX !== 'number' || typeof event.clientY !== 'number') return null;
    return { cx: event.clientX - left, cy: event.clientY - top };
  }
  function onWheel(event) {
    if (!event) return;
    // **THE HUD OWNS ITS WHEEL**: a wheel over the slider or the reset button must neither pan nor zoom the canvas, and it
    // still must not scroll the host's page out from under the control (so it is consumed, then ignored).
    if (withinHud(event.target)) {
      if (typeof event.preventDefault === 'function') event.preventDefault();
      return;
    }
    var deltaX = typeof event.deltaX === 'number' ? event.deltaX : 0;
    var deltaY = typeof event.deltaY === 'number' ? event.deltaY : 0;
    if (deltaX === 0 && deltaY === 0) return;
    // THE HOST'S SCROLL IS NOT THE GRAPH'S: the wheel is consumed here (and the browser's page zoom never fires on
    // ctrl+wheel either), because a viewport that scrolled its page away from under the pointer would be unusable.
    if (typeof event.preventDefault === 'function') event.preventDefault();
    // **THE ZOOM ARM COMES FIRST**: ctrl/meta+wheel is an ANCHORED zoom at the CURSOR; the unmodified wheel and the
    // shift+wheel are PANS. The factor is the KEY step (×1.1 in, ÷1.1 out) — the fine granularity; the coarse one is the
    // slider's continuous position. A modifier chord's default is prevented too, so the browser's page zoom never fires.
    if (event.ctrlKey === true || event.metaKey === true) {
      applyIntent({ kind: 'zoom', direction: deltaY > 0 ? 'out' : 'in', factor: ZOOM_KEY, anchor: anchorOf(event) });
      return;
    }
    // **THE AXES, STATED**: unmodified → vertical (deltaY → pan y, negated); shift → horizontal (deltaX when the platform
    // sends it, else the swapped deltaY → pan x, negated). Both clamp at ±4000 px in 'nextState'.
    if (event.shiftKey === true) {
      var across = deltaX !== 0 ? deltaX : deltaY;
      applyIntent({ kind: 'pan', dx: -across, dy: 0 });
      return;
    }
    applyIntent({ kind: 'pan', dx: 0, dy: -deltaY });
  }
  function onKey(event) {
    if (!event) return;
    // A MODIFIER CHORD IS THE HOST'S (ctrl/meta/alt): the graph never shadows a host keybind or the browser's own zoom.
    if (event.ctrlKey === true || event.metaKey === true || event.altKey === true) return;
    var key = typeof event.key === 'string' ? event.key : '';
    var step = event.shiftKey === true ? PAN_STEP * PAN_STEP_SHIFT : PAN_STEP;
    var handled = true;
    if (key === '+' || key === '=') applyIntent({ kind: 'zoom', direction: 'in', factor: ZOOM_KEY });
    else if (key === '-' || key === '_') applyIntent({ kind: 'zoom', direction: 'out', factor: ZOOM_KEY });
    else if (key === 'ArrowUp') applyIntent({ kind: 'pan', dx: 0, dy: -step });
    else if (key === 'ArrowDown') applyIntent({ kind: 'pan', dx: 0, dy: step });
    else if (key === 'ArrowLeft') applyIntent({ kind: 'pan', dx: -step, dy: 0 });
    else if (key === 'ArrowRight') applyIntent({ kind: 'pan', dx: step, dy: 0 });
    else handled = false;
    if (handled === true && typeof event.preventDefault === 'function') event.preventDefault();
  }
  // **THE PRESS**: a press anywhere in the graph gives the stage the keyboard; a press on a NODE is the node's own click
  // (no pan), a press inside the HUD is the HUD's (the slider's drag is started by the bar's own listener, the reset by its
  // click handler), and anything else on the background starts the drag.
  function onPress(event) {
    focusStage();
    var target = event && event.target ? event.target : null;
    if (withinHud(target)) return false;
    if (onNode(target) !== null) return false;
    return startDrag(event);
  }
  // **THE DOUBLE-CLICK RESETS** (G2's replacement for the retired Reset-button row): the background returns to the neutral
  // state {zoom:1, x:0, y:0} through the SAME nextState intent graph_reset uses. A double-click on a NODE is the node's
  // own gesture and a double-click inside the HUD is the HUD's: neither resets (the ownership rule above, applied to the
  // third gesture). The listener is on the viewport, never on 'window'.
  function onDoubleClick(event) {
    var target = event && event.target ? event.target : null;
    if (withinHud(target)) return false;
    if (onNode(target) !== null) return false;
    applyIntent({ kind: 'reset' });
    return true;
  }
  function attachInput() {
    if (typeof document === 'undefined') return false;
    var viewport = document.getElementById(ID_VIEWPORT);
    if (!viewport) return false;
    if (viewport.__graphInput !== true) {
      viewport.__graphInput = true;
      viewport.addEventListener('pointerdown', onPress);
      viewport.addEventListener('mousedown', onPress);
      viewport.addEventListener('wheel', onWheel, { passive: false });
      viewport.addEventListener('keydown', onKey);
      viewport.addEventListener('dblclick', onDoubleClick);
    }
    // THE BAR: pressing the thumb (or the track) sets the zoom by position; a press bubbles from the thumb to the bar.
    var bar = document.getElementById(ID_ZOOM_BAR);
    if (bar && bar.__graphBar !== true) {
      bar.__graphBar = true;
      bar.addEventListener('pointerdown', onBarPress);
      bar.addEventListener('mousedown', onBarPress);
    }
    return true;
  }
  function startDrag(event) {
    if (dragging === true || typeof window === 'undefined') return;
    if (event && typeof event.button === 'number' && event.button !== 0) return;
    dragging = true;
    dragStart = { x: typeof event.clientX === 'number' ? event.clientX : 0, y: typeof event.clientY === 'number' ? event.clientY : 0, panX: panX, panY: panY };
    window.addEventListener('pointermove', onDrag);
    window.addEventListener('mousemove', onDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('mouseup', endDrag);
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
  }
  function onDrag(event) {
    if (dragging !== true || dragStart === null) return;
    var x = typeof event.clientX === 'number' ? event.clientX : dragStart.x;
    var y = typeof event.clientY === 'number' ? event.clientY : dragStart.y;
    applyIntent({ kind: 'pan', x: dragStart.panX + (x - dragStart.x), y: dragStart.panY + (y - dragStart.y) });
  }
  function endDrag() {
    dragging = false;
    dragStart = null;
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointermove', onDrag);
    window.removeEventListener('mousemove', onDrag);
    window.removeEventListener('pointerup', endDrag);
    window.removeEventListener('mouseup', endDrag);
  }
  // **THE ZOOM BAR'S DRAG**: the pointer's position along the track IS the zoom (a ratio over [0.25, 3]); the anchor is the
  // VIEWPORT CENTRE, added by 'nextState' for a 'ratio' intent, so the bar and the ctrl+wheel share one zoom body.
  function onBarPress(event) {
    if (barDragging === true || typeof window === 'undefined') return;
    barDragging = true;
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    zoomFromBar(event);
    window.addEventListener('pointermove', onBarMove);
    window.addEventListener('mousemove', onBarMove);
    window.addEventListener('pointerup', endBarDrag);
    window.addEventListener('mouseup', endBarDrag);
  }
  function zoomFromBar(event) {
    if (typeof document === 'undefined') return false;
    var bar = document.getElementById(ID_ZOOM_BAR);
    if (!bar || typeof bar.getBoundingClientRect !== 'function') return false;
    var box = bar.getBoundingClientRect();
    var width = box.width > 0 ? box.width : 1;
    var at = typeof event.clientX === 'number' ? event.clientX - box.left : 0;
    applyIntent({ kind: 'zoom', ratio: at / width });
    return true;
  }
  function onBarMove(event) {
    if (barDragging !== true) return;
    zoomFromBar(event);
  }
  function endBarDrag() {
    barDragging = false;
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointermove', onBarMove);
    window.removeEventListener('mousemove', onBarMove);
    window.removeEventListener('pointerup', endBarDrag);
    window.removeEventListener('mouseup', endBarDrag);
  }

  // ---- the paint: ONE forest per state, then the post-apply read and the report -----------------------------------
  // **A HIDDEN PAGE IS NOT REPAINTED, AND THAT IS A MEASURED RULE, NOT AN OPTIMISATION** (D-54): every paint mints elements
  // into the SSR twin the agent read measures, and a listener that repaints a hidden page on EVERY corpus delta spends the
  // battery's whole 1 MB budget on a surface no one is looking at. So a delta marks the graph DIRTY; the paint happens when
  // the page is visible (the operator focused its tab), when an intent arrives, or at boot. A short watch runs ONLY while
  // dirty, so a tab the operator focuses directly (with no graph call) still gets the current graph.
  var dirty = false;
  var watch = null;
  // **THE CASCADE MEMBER, AND WHAT THE PAINT MARKS (C5)**: the last \`impact\`/\`cascade\` member the corpus put on the existing
  // event. It lives HERE (not in the report) because the CLIENT is the half that paints; \`graph_read\` mirrors the same member
  // in the main half from the same event, so the answer and the DOM cannot describe different sets.
  var cascadeMember = null;
  var cascadeMarks = {};
  function pageVisible() {
    if (typeof document === 'undefined') return false;
    var element = document.getElementById(PAGE);
    return element !== null && element.style.display !== 'none';
  }
  function flushDirty() {
    if (dirty !== true) return false;
    dirty = false;
    statusLine = statusLineOf(mergedGraph(), clusterShown());
    paint(0, 'turn');
    return true;
  }
  function watchHidden() {
    if (watch !== null || dirty !== true) return;
    watch = setTimeout(function () {
      watch = null;
      if (dirty !== true) return;
      if (pageVisible()) flushDirty();
      else watchHidden();
    }, 400);
  }
  function markDirty() {
    dirty = true;
    if (pageVisible()) flushDirty();
    else watchHidden();
  }
  // **THE TURN DECIDES WHETHER THE VIEW ASKS** ('turn'): 'show' always asks (the page may still be hidden at this turn),
  // 'turn' asks only while the page is visible (the operator is looking, so the cluster is worth refreshing), and 'silent'
  // never asks — a reply's own repaint and the timeout's repaint are silent, which is what keeps the channel from looping.
  function paint(attempt, turn) {
    var tries = typeof attempt === 'number' ? attempt : 0;
    var mode = typeof turn === 'string' ? turn : 'turn';
    dirty = false;
    var shown = mergedGraph();
    if (tries === 0) askCluster(mode);
    shown = mergedGraph();
    var layout = layoutOf(shown.nodes, shown.edges);
    positions = layout.positions;
    statusLine = statusLineOf(shown, clusterShown());
    var answer = null;
    try {
      answer = app.render.stage(PAGE).author(forestOf(shown, layout));
    } catch (error) {
      log('graph-author-threw', String(error));
      return null;
    }
    if (answer && answer.status === 'refused') {
      // THE PAGE IS NOT COMPOSED YET (D-56: a render intent before composition is refused 'render-target-unknown'): the
      // module retries on its own, and names the refusal if it never lands — never a blank page with no evidence.
      log('graph-author-refused', String(answer.reason));
      statusLine = 'refused: ' + String(answer.reason);
      if (tries < 12) { setTimeout(function () { paint(tries + 1, 'silent'); }, 60); return answer; }
      report();
      return answer;
    }
    paints = paints + 1;
    settle(0);
    // **AND ONE CORRECTION TURN**: an immediate settle can agree on the node that still stands (the apply may land a turn
    // later), so one deferred read follows every paint — the report then names the node the apply actually minted. It is
    // deduped by (paint, wire), so the normal synchronous case emits once.
    setTimeout(function () { settle(0); }, 150);
    return answer;
  }
  // **THE POST-APPLY READ** ('D-487'/CH-243): the page-scoped handle answers only once the apply landed, so the surfaces
  // the report names are read from the APPLIED page — the wire ids the tests then check, never the authored ids. TWO
  // signals agree before the report: the HANDLE's wire id and the DOM element's own ('data-wire'), which is the only way to
  // know the handle is not naming the PREVIOUS paint (a handle resolved a turn early answers the standing node).
  function domWireOf(authoredId) {
    if (typeof document === 'undefined') return '';
    var element = document.getElementById(authoredId);
    if (!element || typeof element.getAttribute !== 'function') return '';
    var wire = element.getAttribute('data-wire');
    if (typeof wire !== 'string' || wire === '') wire = element.getAttribute('data-node-id');
    return typeof wire === 'string' ? wire : '';
  }
  var reportedPaint = -1;
  function settle(attempt) {
    var wire = wireOf(ID_CANVAS);
    var inDom = domWireOf(ID_CANVAS);
    var agreed = wire !== '' && (inDom === '' || inDom === wire);
    if (agreed !== true) {
      if (attempt < 12) { setTimeout(function () { settle(attempt + 1); }, 40); return; }
      statusLine = 'refused: surfaces-missing (canvas)';
      report();
      return;
    }
    if (reportedPaint === paints && surfaces.canvas === wire) return;
    reportedPaint = paints;
    surfaces = { canvas: wire, status: wireOf(ID_STATUS), title: wireOf(ID_TITLE) };
    attachInput();
    report();
  }
  // THE REPORT: the mirrored state the main half's read answers, and the positions it names (the layout is computed HERE,
  // once per paint, so the answer and the paint are the same computation). The engine CLUSTER rides with it: the main half
  // cannot ask for it and cannot call a tool, so the adopted rows (already capped) are what its merged read answers.
  function report() {
    var shown = mergedGraph();
    var rows = [];
    var i;
    for (i = 0; i < shown.nodes.length && i < CAP_NODES; i++) {
      var node = shown.nodes[i];
      var at = positions[node.id];
      rows.push({
        id: node.id,
        label: node.label,
        cluster: node.cluster,
        ...(node.kind === '' ? {} : { kind: node.kind }),
        ...(node.origin === 'engine' ? { origin: 'engine' } : {}),
        x: at ? at.x : null,
        y: at ? at.y : null,
      });
    }
    try {
      app.events.emit(STATE, {
        zoom: zoom,
        x: panX,
        y: panY,
        // THE RECEIPT: the newest tool intent this half had adopted when it painted (the main half's sequence gate reads it).
        seq: ack,
        nodes: rows,
        edges: shown.edges.slice(0, CAP_EDGES),
        counts: { nodes: shown.nodes.length, edges: shown.edges.length },
        truncated: shown.nodes.length > CAP_NODES || shown.edges.length > CAP_EDGES,
        source: feed,
        dangling: shown.dangling,
        clusters: {
          engine: {
            nodes: engineCluster.nodes,
            edges: engineCluster.edges,
            wikis: engineCluster.wikis,
            documents: engineCluster.documents,
            truncated: engineCluster.truncated === true,
            dropped: engineCluster.dropped,
          },
          state: engineCluster.state,
          reason: engineCluster.reason,
        },
        positions: positions,
        surfaces: surfaces,
        paints: paints,
        status: statusLine,
      }, { quiet: true });
    } catch (error) { log('graph-state-threw', String(error)); }
  }

  // ---- the ONE route every control and every tool takes ----------------------------------------------------------
  function applyIntent(intent) {
    var next = nextState(intent);
    zoom = next.zoom;
    panX = next.x;
    panY = next.y;
    statusLine = statusLineOf(mergedGraph(), clusterShown());
    paint(0, 'turn');
    return { status: 'applied', zoom: zoom, x: panX, y: panY, changed: next.changed };
  }
  // THE TEMPLATE'S STAGE BUILDER (D-25): a BARE action name resolved at composition, answering the page id and nothing else.
  app.action('graph-page', function () { return PAGE; });
  // **THE SIX TOOLBAR ACTIONS WENT WITH THEIR BUTTONS** (G2): graph-zoom-in, graph-zoom-out and the four graph-pan-*
  // actions are gone, because the ids that carried them are gone (an action with no authored id is dead code the review
  // flags). The tool door is untouched — graph_zoom/graph_pan/graph_reset answer exactly the same intents — so an agent
  // loses nothing the operator lost. The ONE action that survives is the HUD's reset, unchanged.
  app.action('graph-reset', function () { return applyIntent({ kind: 'reset' }); });

  // ---- the event IN: the corpus feed, and the agent's four intents -----------------------------------------------
  function adoptCorpus(data) {
    var payload = data && typeof data === 'object' ? data : {};
    // **THE CASCADE MEMBER IS THE PAINT'S INPUT (C5)**: an \`impact\` answer or a bundle change carries NO document rows, so
    // the member must mark the page dirty on its own — otherwise the marker would only ever appear on some later, unrelated
    // repaint (and a stale marker would never clear).
    var touched = false;
    if (payload.impact !== undefined && payload.impact !== null && typeof payload.impact === 'object') {
      cascadeMember = { kind: 'impact', member: payload.impact };
      touched = true;
    } else if (payload.cascade !== undefined && payload.cascade !== null && typeof payload.cascade === 'object') {
      cascadeMember = { kind: 'cascade', member: payload.cascade };
      touched = true;
    }
    if (Array.isArray(payload.documents)) {
      docs = [];
      for (var i = 0; i < payload.documents.length; i++) {
        var held = payload.documents[i];
        if (!held || typeof held.id !== 'string') continue;
        docs.push({ id: held.id, title: labelOf(held.title, held.id), folder: typeof held.folder === 'string' ? held.folder : '', links: Array.isArray(held.links) ? held.links.slice() : [] });
      }
      return true;
    }
    if (Array.isArray(payload.changed)) {
      for (var c = 0; c < payload.changed.length; c++) {
        var row = payload.changed[c];
        if (!row || typeof row.id !== 'string') continue;
        var standing = docById(row.id);
        var normalized = {
          id: row.id,
          title: labelOf(row.title, standing ? standing.title : row.id),
          folder: typeof row.folder === 'string' ? row.folder : (standing ? standing.folder : ''),
          links: Array.isArray(row.links) ? row.links.slice() : (standing ? standing.links : []),
        };
        if (standing === null) docs.push(normalized);
        else { standing.title = normalized.title; standing.folder = normalized.folder; standing.links = normalized.links; }
        touched = true;
      }
    }
    if (Array.isArray(payload.removed)) {
      var kept = [];
      for (var r = 0; r < docs.length; r++) {
        if (payload.removed.indexOf(docs[r].id) < 0) kept.push(docs[r]);
        else touched = true;
      }
      docs = kept;
    }
    return touched;
  }
  // THE EVENT IS THE MESSAGE, THE PAINT IS THE RECEIVER'S (D-461): the corpus emits quiet, so THIS handler owns the next
  // forest — a rename moves a node's label with no graph call at all. A delta for a HIDDEN page only marks it dirty (the
  // rule above): the graph is authored when someone is looking at it.
  app.events.on(CORPUS_CHANGED, function (event) {
    var touched = adoptCorpus(event ? event.data : null);
    if (touched !== true) return;
    markDirty();
  });
  // THE HOST'S OWN "THE APPLY LANDED" SIGNAL: a stage composition emits the owner's module:<name>.stage-rendered (D-453),
  // so the post-apply read is taken from THAT turn rather than from a guess about when author() completed.
  app.events.on('module:provident-graph-view.stage-rendered', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || data.template !== TEMPLATE) return;
    settle(0);
  });
  // THE AGENT'S DOOR: the main half's tools emit these; this half is the one that can paint, so it applies and reports.
  app.events.on(OWN_SHOW, function (event) {
    var data = event && event.data ? event.data : {};
    if (data.feed === 'generic' && Array.isArray(data.nodes)) {
      feed = 'generic';
      generic = normalizeFeed(data.nodes, data.edges);
    } else {
      feed = 'corpus';
      generic = null;
    }
    statusLine = statusLineOf(mergedGraph(), clusterShown());
    // A TAB IS A FOCUS, NOT A DISPLAY WRITE: the module focuses its OWN declared row and the host's page-display drive
    // shows the page (nothing here writes a display). THE SHOW ALSO ASKS for the engine cluster ('show' turn), because a
    // show is the turn a reader expects the picture to be current.
    var focused = null;
    try { focused = app.tabs.focus(TEMPLATE); } catch (error) { log('graph-focus-threw', String(error)); }
    Promise.resolve(focused).then(function () { paint(0, 'show'); }, function (error) {
      log('graph-focus-refused', String(error));
      paint(0, 'show');
    });
  });
  // **THE ANSWER IS THE STATE, AND ITS 'seq' IS THE RECEIPT**: the main half computed the zoom AND the pan (an anchored zoom
  // moves both), so the client adopts the pair verbatim — re-running the anchor from the client's own starting state could
  // land elsewhere if a gesture ran in between. 'nextState' still clamps it (one function, both halves).
  function adoptAnswered(data) {
    var held = data && typeof data === 'object' ? data : {};
    if (typeof held.seq === 'number' && isFinite(held.seq) && held.seq > ack) ack = held.seq;
    applyIntent({ kind: 'state', zoom: held.zoom, x: held.x, y: held.y });
  }
  app.events.on(OWN_ZOOM, function (event) { adoptAnswered(event ? event.data : null); });
  app.events.on(OWN_PAN, function (event) { adoptAnswered(event ? event.data : null); });
  // **THE RESET IS AN ANSWERED INTENT TOO**: it announces its state with a 'seq' like the other two, so the client adopts the
  // answer (and echoes the receipt) rather than running its own neutral constants — otherwise the main half's gate would hold
  // back every report that follows a reset it never saw acknowledged.
  app.events.on(OWN_RESET, function (event) { adoptAnswered(event ? event.data : null); });

  // THE FIRST PAINT: the seed corpus, authored before any feed or event lands (so the page stands the moment the tab is
  // focused, and the module's own paint is what an empty profile shows). It is a 'turn': a hidden boot page ASKS NOTHING
  // (the request rides a paint someone can see, and the first show asks).
  statusLine = statusLineOf(mergedGraph(), clusterShown());
  paint(0, 'turn');
  log(MODULE, 'graph client: page ' + PAGE + ', subscribes corpus-changed + the gnosis cluster reply, paints nodes/edges into ' + ID_CANVAS + ', input: wheel/keys/drag/double-click on ' + ID_VIEWPORT + ' + the HUD ' + ID_HUD + ' (bar ' + ID_ZOOM_BAR + ', reset inside it)');
}`

const manifest: AppModuleManifest = {
  name: 'provident-graph-view',
  // 1.3.0 — C5 (`2026-12-17`, `SPEC-impact-cascade` §5): the CASCADE MARKERS. The corpus's last `impact`/`cascade` member
  // (on the event this module already subscribes) marks the documents it implicates — `graph-node-affected` +
  // `data-impact="link"|"chunk"|"fact"` on the node the view ALREADY mints, and the same pair on an implicated document's
  // edges (`data-label` untouched), with the presentation in this module's SHEET. `graph_read` gains `cascades:
  // {open, committed, items, truncated, engineState?}` from the same member. No new authored element, no new tool, no new
  // pane, no new event, no storage: a marker is a class plus an attribute, and the 120/240 caps are unchanged.
  version: '1.3.0',
  capabilities: {
    // A panes-less module has NO render space (the review's §1(b)): what this one owns is its OWN stage page, declared by
    // template and authored through the page-scoped pipeline call. 'panes: []' says "no chrome" out loud.
    panes: [],
    // ONE KEY, ONE OWN TARGET: a shared target would be a silent last-writer-wins (no duplicate-'target' guard exists).
    templates: [{ key: 'graph-view', label: 'Graph', target: 'stage-graph', stage: 'graph-page' }],
    tools: ['graph_show', 'graph_zoom', 'graph_pan', 'graph_reset', 'graph_read'],
    // **ONE SHEET, AND WHY IT IS DECLARED**: the node/edge BODY is shared, so it belongs in a composed sheet that is paid for
    // once — the per-element inline style is repeated on every paint and the agent read (the 1 MB guard, D-54) pays for it.
    // It is presentation only: the module still owns no data (no storage/family/address/setting/service/request/requires).
    styles: [{
      id: 'provident-graph-view-sheet',
      text: '.graph-node{position:absolute;box-sizing:border-box;padding:4px;border:1px solid #b9c2cc;border-radius:6px;'
        + 'background:#fff;font-size:12px;line-height:1.2;overflow:hidden}'
        // THE ENGINE CLUSTER'S TWO CLASSES (the sheet, NOT a per-element style: the read budget is why): a wiki node and
        // an engine document node are distinguishable at a glance from the corpus's own nodes, and every element pays one
        // composed rule instead of a repeated inline declaration on every paint (D-54).
        + '.graph-node-wiki{background:#eef5ff;border-color:#7fa6d0;font-weight:600}'
        + '.graph-node-engine{background:#f2f7f2;border-color:#9dbf9d}'
        + '.graph-edge{position:absolute;height:2px;background:#9aa7b4;transform-origin:0 0}'
        + '.graph-edge-contains{background:#7fa6d0;height:1px}'
        // **THE CASCADE MARKERS (C5)**: presented in the SHEET, never as a per-element body — an implicated document's node
        // takes one composed rule (warm fill, a ring) and its edges take one colour. The affected rules come LAST on purpose:
        // they share a single-class specificity with the two above, so source order is what makes the marker win.
        + '.graph-node-affected{background:#fff3df;border-color:#c9861f;box-shadow:0 0 0 2px rgba(201,134,31,0.28)}'
        + '.graph-edge-affected{background:#c9861f}'
        // **THE INPUT SURFACE'S LOOK** (the sheet, never a per-element body): the viewport is ALSO the HUD's positioning box
        // (`position: relative` here, not inline — the HUD below is absolutely positioned against it), and its focus ring is
        // how an operator can SEE that the graph has the keyboard (the tabindex is authored on that node).
        + '.graph-viewport{position:relative}'
        + '.graph-viewport:focus{outline:2px solid #7fa6d0;outline-offset:2px}'
        // **THE HUD** (G2): an overlay INSIDE the viewport, TOP-RIGHT — the canvas's top rows are the least information-dense
        // and, MEASURED, a bottom-anchored HUD lands ~117 px below the 980x720 window's fold (the viewport is 522 px tall
        // starting at y~315), so the slider would be invisible on boot without scrolling. `pointer-events: auto` (it takes
        // the press and the wheel; the canvas underneath does not see them, the module's own ownership rule) and
        // `z-index: 2` so it paints over the canvas it is a sibling of. The bar's size lives
        // here too: only the thumb's `left` (the state) rides on an element, so a paint pays one number, not a repeated body
        // (D-54).
        + '.graph-hud{position:absolute;right:8px;top:8px;z-index:2;display:flex;align-items:center;gap:6px;padding:6px;'
        + 'border:1px solid #ccd3da;border-radius:6px;background:rgba(255,255,255,0.92);pointer-events:auto}'
        + '.graph-hud .graph-hud-reset{padding:0 6px;font-size:11px;line-height:18px}'
        + '.graph-zoom-bar{position:relative;width:200px;height:18px;background:#e4eaf0;border:1px solid #b9c2cc;border-radius:3px;cursor:pointer}'
        + '.graph-zoom-thumb{position:absolute;top:0;width:10px;height:16px;margin-left:-5px;border-radius:3px;background:#4a6f92;cursor:grab}'
        + '.graph-zoom-thumb:active{cursor:grabbing}',
    }],
    // FIVE NEW LEAVES: one public name has ONE owner, and a duplicate refuses the WHOLE module.
    publicTools: [
      { tool: 'graph_show', name: 'graph_show' },
      { tool: 'graph_zoom', name: 'graph_zoom' },
      { tool: 'graph_pan', name: 'graph_pan' },
      { tool: 'graph_reset', name: 'graph_reset' },
      { tool: 'graph_read', name: 'graph_read' },
    ],
  },
  entry,
  client,
}

export default manifest
