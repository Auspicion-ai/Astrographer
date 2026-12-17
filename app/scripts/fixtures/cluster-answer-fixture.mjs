// scripts/fixtures/cluster-answer-fixture.mjs — THE DETERMINISTIC ANSWERER for the graph view's
// cluster REQUEST/REPLY channel (`FOUNDATION-UPDATE.md` HUNDRED-AND-SIXTEENTH).
//
// WHY THIS FILE EXISTS, AND WHY IT IS NOT A MODULE IN `modules/`:
// the channel's three hard arms — the CONSUMER-SIDE TIMEOUT (D-57: a realm-only wire carries no
// delivery/absence signal, so the requester must time out for itself), the LATE REPLY (an answer that
// arrives after the timeout is still adopted), and the MERGED CAPS (a reply bigger than the paint
// bound) — cannot be produced by the real engine answerer: with the bridge down it answers in
// milliseconds, and with the bridge up it answers a handful of rows. A test that cannot choose WHEN
// and HOW BIG the answer is cannot prove either arm.
//
// So `scripts/verify.mjs` composes a THROWAWAY instance (`clusterChannelPhase`) whose
// `runtime/modules/astrographer-gnosis.json` is THIS manifest instead of the shipped module. It keeps
// the shipped module's NAME on purpose: an emitter's event name is namespaced to the emitting module
// (`emittedEventName` refuses a foreign prefix), so only a module CALLED `astrographer-gnosis` can
// emit `module:astrographer-gnosis.cluster-reply`. The fixture therefore stands in the answerer's
// seat — the exact name, the exact payload shape — and nothing of it ships in the app's module set.
//
// THE MODES (`module:astrographer-gnosis.fixture_mode {mode, delayMs}`):
//   · `silent` — receive the request, answer NOTHING (the no-answerer arm: the requester must time out);
//   · `slow`   — answer `delayMs` later (the LATE-reply arm, past the requester's 3000 ms window);
//   · `big`    — answer at once with a cluster past the requester's caps (the MERGED-CAP arm);
//   · `stub`   — answer with a requestId NO request carried (the correlation negative arm);
//   · `now`    — answer at once with the small cluster (a control).
// The cluster shapes are authored here: `small` 2 wikis / 3 documents, `big` 70 wikis / 205 documents
// — both past / under the caps the graph view declares (60 wikis + 120 documents on adoption, 120
// nodes + 240 edges on the merged paint).

const SMALL = { wikis: 2, documents: 3 }
const BIG = { wikis: 70, documents: 205 }

const entry = `function (ctx) {
  var MODULE = 'astrographer-gnosis';
  // THE ARM IS THE AGENT'S TO SET: a fixture tool, because the client half is the half that answers and
  // the main half is the only half an MCP call can reach. The event is this module's OWN (namespaced),
  // quiet (a model-only notice asks for no pane/stage re-emission).
  ctx.tool('fixture_mode', function (args) {
    var mode = args && typeof args.mode === 'string' ? args.mode : 'silent';
    var delayMs = args && typeof args.delayMs === 'number' && isFinite(args.delayMs) ? args.delayMs : 4200;
    try { ctx.events.emit('fixture-mode', { mode: mode, delayMs: delayMs }, { quiet: true }); } catch (error) { /* best effort */ }
    return { status: 'armed', mode: mode, delayMs: delayMs };
  });
  ctx.log(MODULE, 'cluster answer fixture: fixture_mode arms silent|now|slow|big|stub');
}`

const client = `function (app) {
  var MODULE = 'astrographer-gnosis';
  var REQUEST_NAME = 'module:provident-graph-view.cluster-request';
  var REPLY_NAME = 'module:astrographer-gnosis.cluster-reply';
  var SMALL = ${JSON.stringify(SMALL)};
  var BIG = ${JSON.stringify(BIG)};
  var STUB_ID = 'stub-not-issued';
  var mode = 'silent';
  var delayMs = 4200;
  app.events.on('module:astrographer-gnosis.fixture-mode', function (event) {
    var data = event && event.data ? event.data : {};
    if (typeof data.mode === 'string' && data.mode !== '') mode = data.mode;
    if (typeof data.delayMs === 'number' && isFinite(data.delayMs)) delayMs = data.delayMs;
  });
  function clusterOf(spec) {
    var nodes = [];
    var edges = [];
    for (var w = 0; w < spec.wikis; w++) nodes.push({ id: 'fx-wiki-' + w, label: 'Fixture wiki ' + w, kind: 'wiki' });
    for (var d = 0; d < spec.documents; d++) {
      nodes.push({ id: 'fx-doc-' + d, label: 'Fixture doc ' + d, kind: 'document' });
      edges.push({ source: 'fx-wiki-0', target: 'fx-doc-' + d, label: 'contains' });
    }
    return { nodes: nodes, edges: edges };
  }
  function answer(seenId) {
    var big = mode === 'big';
    var spec = big ? BIG : SMALL;
    var payload = {
      requestId: mode === 'stub' ? STUB_ID : seenId,
      cluster: clusterOf(spec),
      counts: { wikis: spec.wikis, documents: spec.documents },
    };
    if (big) payload.truncated = true;
    try { app.events.emit(REPLY_NAME, payload, { quiet: true }); } catch (error) { /* best effort */ }
  }
  app.events.on(REQUEST_NAME, function (event) {
    var data = event && event.data ? event.data : {};
    var requestId = typeof data.requestId === 'string' ? data.requestId : '';
    if (requestId === '') return;
    if (mode === 'silent') return;
    if (mode === 'slow') { setTimeout(function () { answer(requestId); }, delayMs); return; }
    answer(requestId);
  });
  app.log(MODULE, 'cluster answer fixture: subscribes ' + REQUEST_NAME + ', answers ' + REPLY_NAME);
}`

/** The manifest the throwaway instance deploys in the answerer's seat (same NAME, on purpose). */
export function clusterAnswerFixture() {
  return {
    name: 'astrographer-gnosis',
    version: '0.0.0-fixture',
    capabilities: {
      panes: [],
      tools: ['fixture_mode'],
    },
    entry,
    client,
  }
}

export default clusterAnswerFixture()
