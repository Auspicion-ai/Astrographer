// modules/astrographer-template/index.ts — the content-window template store and its pane.
//
// Mirrors Astrographer's `code.template.*` family (`docs/specs/unit-i-template.md` in the reference):
// a DURABLE content-window template (`{root}` with one container producer per targeted zone), a
// save-time validation with the reference's verdicts (`invalid-shape` / `missing-zone`), the
// orchestrated `create`/`delete` of zone containers, and `reset` back to the default. The replica's
// earlier pane was shape-only — it validated a JSON string in the renderer and could not persist
// (DEFECTS.md D-3 — no declared store root at the time). This module now OWNS the store: its main half
// holds a durable record under
// its own storage root, its six tools are the reference's surface, and its client pane drives them
// through `ctx.call` (the module calls its OWN tools, never another module's).
import type { AppModuleManifest } from '../module-types.js'
import { paneBodyId, paneHeadId, paneNodeId } from '../shared/corpus.js'
import { button, input, pane, textarea } from '../shared/pane.js'

/** The reference's default content-window template: the `wiki-root` with ONE `main` zone container. */
const DEFAULT_TEMPLATE = JSON.stringify(
  {
    root: {
      type: 'div',
      props: { id: 'wiki-root' },
      children: [{ type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } }],
    },
  },
  null,
  2,
)

const templatePane = pane({
  name: 'template-editor',
  title: 'Template',
  body: [
    { type: 'div', css: { classes: ['hint'] }, content: 'Content-window template (JSON)' },
    textarea('template-input', DEFAULT_TEMPLATE, 'template-edit', { minHeight: '8rem' }),
    button('template-validate', 'Validate', 'template-validate'),
    button('template-save', 'Save', 'template-save'),
    button('template-reset', 'Reset', 'template-reset'),
    button('template-reload', 'Reload', 'template-reload'),
    input('template-zone', 'template-zone-edit', 'input', { placeholder: 'zone name' }),
    button('template-zone-add', 'Add zone', 'template-zone-add'),
    button('template-zone-drop', 'Drop zone', 'template-zone-delete'),
  ],
})

// ---- the main half: the durable store and the reference's six tools ---------------------------
const entry = `function (ctx) {
  var ZONES = ['main'];
  var DEFAULT_TEMPLATE = ${JSON.stringify(JSON.parse(DEFAULT_TEMPLATE))};
  var store = ctx.storage('templates');
  var held = { source: 'default', template: deepCopy(DEFAULT_TEMPLATE) };

  function deepCopy(value) { return JSON.parse(JSON.stringify(value)); }
  function zonesOfChildren(children) {
    var out = [];
    if (!Array.isArray(children)) return out;
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (child && typeof child === 'object' && child.placement && typeof child.placement.placementName === 'string') out.push(child.placement.placementName);
    }
    return out;
  }
  // THE REFERENCE'S PURE VALIDATOR: a malformed shape is invalid-shape; a template that drops a
  // container producer for a targeted zone is missing-zone (the zone-consistency invariant).
  function validateTemplate(template, zones) {
    if (template === null || template === undefined || typeof template !== 'object' || Object.prototype.toString.call(template) === '[object Array]') {
      return { ok: false, reason: 'invalid-shape', detail: 'template is not an object', zones: zones };
    }
    if (template.root === null || template.root === undefined || typeof template.root !== 'object' || Object.prototype.toString.call(template.root) === '[object Array]') {
      return { ok: false, reason: 'invalid-shape', detail: 'root is missing or not an object', zones: zones };
    }
    if (typeof template.root.type !== 'string' || template.root.type === '') {
      return { ok: false, reason: 'invalid-shape', detail: 'root.type is missing', zones: zones };
    }
    if (template.root.props === null || template.root.props === undefined || typeof template.root.props !== 'object' || Object.prototype.toString.call(template.root.props) === '[object Array]') {
      return { ok: false, reason: 'invalid-shape', detail: 'root.props is missing', zones: zones };
    }
    var children = Array.isArray(template.root.children) ? template.root.children : [];
    var present = zonesOfChildren(children);
    for (var z = 0; z < zones.length; z++) {
      if (present.indexOf(zones[z]) < 0) return { ok: false, reason: 'missing-zone', detail: 'missing container for zone "' + zones[z] + '"', zones: zones };
    }
    return { ok: true };
  }
  function record() { return { version: 1, source: held.source, template: held.template }; }
  function persist() {
    try {
      store.write('template.json', JSON.stringify(record())).catch(function (error) { ctx.log('template', 'persist refused: ' + String(error)); });
    } catch (error) { ctx.log('template', 'storage unavailable: ' + String(error)); }
  }
  function announce() {
    try { ctx.events.emit('template-changed', { source: held.source, template: deepCopy(held.template) }, { quiet: true }); } catch (error) { /* best effort */ }
  }
  // A FAIL-DISABLED BOOT (the reference's rule): a missing/corrupt/wrong-version/invalid record
  // answers the DEFAULT and never throws — the store is always readable.
  store.read('template.json').then(function (answer) {
    if (!answer || answer.status !== 'answered' || typeof answer.text !== 'string' || answer.text === '') return;
    var parsed = null;
    try { parsed = JSON.parse(answer.text); } catch (error) { parsed = null; }
    if (!parsed || parsed.version !== 1 || parsed.source !== 'custom') return;
    if (validateTemplate(parsed.template, ZONES).ok !== true) return;
    held = { source: 'custom', template: parsed.template };
    announce();
    ctx.log('template', 'stored custom template loaded');
  }).catch(function (error) { ctx.log('template', 'storage unavailable — the default stands', String(error)); });

  ctx.tool('template_get', function () {
    return { source: held.source, template: deepCopy(held.template) };
  });
  ctx.tool('template_validate', function (args) {
    return validateTemplate(args && args.template, ZONES);
  });
  ctx.tool('template_set', function (args) {
    var verdict = validateTemplate(args && args.template, ZONES);
    if (verdict.ok !== true) return { status: 'refused', reason: 'template-invalid', verdict: verdict };
    held = { source: 'custom', template: deepCopy(args.template) };
    persist();
    announce();
    return { status: 'applied', source: held.source, template: deepCopy(held.template) };
  });
  ctx.tool('template_create', function (args) {
    var zone = args && typeof args.zone === 'string' ? args.zone.trim() : '';
    if (zone === '') return { status: 'refused', reason: 'zone-required' };
    var children = Array.isArray(held.template.root.children) ? held.template.root.children : [];
    if (zonesOfChildren(children).indexOf(zone) >= 0) return { status: 'refused', reason: 'zone-present' };
    var id = args && typeof args.id === 'string' && args.id !== '' ? args.id : 'zone:' + zone;
    var next = deepCopy(held.template);
    next.root.children = children.concat([{ type: 'div', props: { id: id }, placement: { placementName: zone } }]);
    var verdict = validateTemplate(next, ZONES);
    if (verdict.ok !== true) return { status: 'refused', reason: 'template-invalid', verdict: verdict };
    held = { source: 'custom', template: next };
    persist();
    announce();
    return { status: 'applied', source: held.source, template: deepCopy(held.template) };
  });
  ctx.tool('template_delete', function (args) {
    var zone = args && typeof args.zone === 'string' ? args.zone.trim() : '';
    if (zone === '') return { status: 'refused', reason: 'zone-required' };
    // The zone-consistency invariant forbids dropping a TARGETED zone (its own message, the
    // reference's distinction from set's missing-zone verdict).
    if (ZONES.indexOf(zone) >= 0) return { status: 'refused', reason: 'zone-targeted' };
    var children = Array.isArray(held.template.root.children) ? held.template.root.children : [];
    var kept = [];
    var found = false;
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      var name = child && child.placement ? child.placement.placementName : null;
      if (name === zone) { found = true; continue; }
      kept.push(child);
    }
    if (!found) return { status: 'refused', reason: 'zone-absent' };
    var next = deepCopy(held.template);
    next.root.children = kept;
    var verdict = validateTemplate(next, ZONES);
    if (verdict.ok !== true) return { status: 'refused', reason: 'template-invalid', verdict: verdict };
    held = { source: 'custom', template: next };
    persist();
    announce();
    return { status: 'applied', source: held.source, template: deepCopy(held.template) };
  });
  ctx.tool('template_reset', function () {
    held = { source: 'default', template: deepCopy(DEFAULT_TEMPLATE) };
    persist();
    announce();
    return { status: 'applied', source: held.source, template: deepCopy(held.template) };
  });
  ctx.log('astrographer-template', 'template store: 6 tools, one durable record');
}`

// ---- the client half: the pane drives its OWN module's tools (D-88) ----------------------------
// **A CLIENT HALF IS ONE FUNCTION CALLED WITH THE CAPABILITY \`ctx\`** — `{graph, action, call, events, render, log, node,
// store, …}` — which is what the corpus and gnosis halves are. **D-88** (2026-12-17): this half was authored in the MAIN
// half's spelling (`app.call(…)` / `app.events.on(…)`) inside a `function (ctx)`, so `app` was an undefined identifier and
// the evaluation THREW right after the contribution loop — the pane composed and nothing after it ran, which left every
// authored control dispatching its NOOP body (the exact dead authored row this repo's UI rule exists to prevent). Every
// reach below is `ctx.`, and every tool it reaches is declared in `capabilities.requests` (a call to a tool the module
// does not declare answers `call-undeclared`).
const client = `function (ctx) {
  // **THE PANE'S OWN LIVE HANDLE (D-457)**: the one descriptor a module's client may address, and it resolves OUTSIDE an
  // action — which is what lets the BOOT read paint the store's record (the shell's settings paint uses the same route).
  // An action's own context carries the same \`{tree, clientAPI}\` pair, so a press makes no second lookup.
  var PANE = { kind: 'pane', module: 'astrographer-template', template: 'pane-template-editor', nodeId: 'template-editor-list' };
  // **EVERY CALL IS BOUNDED** (the foundation's request policy): a refusal resolves with its reason on this turn, and a
  // tool that never answers lands on \`call-unavailable\` after five seconds instead of leaving a control spinning.
  var CALL_POLICY = { timeoutMs: 5000 };
  var DEFAULT_TEXT = ${JSON.stringify(DEFAULT_TEMPLATE)};
  // **THE OPERATOR'S TEXT LIVES HERE, NOT IN THE TREE.** A textarea's TYPED value is the DOM's (the host bridge hands it to
  // the \`input\` handler as the value argument) and the pane's authored \`content\` never follows a keystroke — a tree read
  // would answer the authored default forever. The editor's own input action is this string's ONE writer; every control
  // reads it, so Validate/Save act on what the operator actually typed.
  var text = DEFAULT_TEXT;
  var zone = '';
  var edited = false;
  // THE LAST RECORD **THIS HALF** PAINTED, as the text it wrote. The main half emits \`template-changed\` for every write —
  // including the ones a press here just made — so the subscription compares the event's record against this and stays silent
  // for its own echo. Without it the outcome line a control just painted ("reset · source: default · …") was overwritten a
  // turn later by "(changed; Reload adopts it)", which is a lie about who changed it.
  var paintedText = '';
  var live = null;

  function byId(tree, id) {
    var all = tree.allNodes();
    for (var i = 0; i < all.length; i++) {
      var node = all[i];
      if (node && ((node.props && node.props.id === id) || (node.css && node.css.id === id))) return node;
    }
    return null;
  }
  function handle(context) {
    if (context && context.tree && context.clientAPI) return { tree: context.tree, api: context.clientAPI };
    if (live !== null) return live;
    try {
      var held = ctx.node(PANE);
      if (held && held.tree && held.clientAPI) { live = { tree: held.tree, api: held.clientAPI }; return live; }
    } catch (error) { /* the pane is not composed yet: the status row is the paint that stands */ }
    return null;
  }
  function reasonOf(answer) {
    if (!answer) return 'unavailable';
    if (typeof answer.reason === 'string' && answer.reason !== '') return answer.reason;
    if (typeof answer.message === 'string' && answer.message !== '') return answer.message;
    return 'unavailable';
  }
  function messageOf(error) { return error && error.message ? String(error.message) : String(error); }
  // THE RECORD'S SHAPE, as the pane states it: root type, container count and the zones those containers declare.
  function zonesOf(template) {
    var children = template && template.root && Object.prototype.toString.call(template.root.children) === '[object Array]' ? template.root.children : [];
    var out = [];
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (child && child.placement && typeof child.placement.placementName === 'string') out.push(child.placement.placementName);
    }
    return out;
  }
  function shapeOf(record) {
    var template = record && record.template ? record.template : null;
    var root = template && template.root ? template.root : null;
    var children = root && Object.prototype.toString.call(root.children) === '[object Array]' ? root.children : [];
    var zones = zonesOf(template);
    return 'root ' + String(root && typeof root.type === 'string' && root.type !== '' ? root.type : '?') + ' · ' + String(children.length) + ' container(s)' + (zones.length > 0 ? ' (' + zones.join(', ') + ')' : '');
  }
  // The status is a RENDER INTENT (a mount under the pane's declared list): CH-225 gates an apply made from an event
  // handler to an after-turn, so the line rides the pipeline like every other module's rows.
  function status(content) {
    try { ctx.render.mount('template-editor-list', [{ type: 'div', css: { id: 'template-status', classes: ['hint'] }, props: { id: 'template-status' }, content: content }]); } catch (error) { /* contained */ }
  }
  // THE EDITOR'S PAINT: the record's text into the pane's own textarea. The managed apply states the node's content (one
  // writer, the pipeline's); the DOM VALUE is written beside it because a textarea DISPLAYS its value, which a content
  // apply cannot reach once the operator has typed (the markdown editor's 'source' arm paints exactly this way). Guarded,
  // because a node-only environment has no document.
  function setEditor(value) {
    var held = handle(null);
    if (held === null) return false;
    var node = byId(held.tree, 'template-input');
    if (!node) return false;
    var painted = false;
    try { held.api.apply(node.id, [{ targetProp: 'content', mode: 'replace', value: value }]); painted = true; } catch (error) { painted = false; }
    try {
      if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
        var element = document.querySelector('[data-node-id="' + node.id + '"]') || document.getElementById('template-input');
        if (element && 'value' in element) { element.value = value; painted = true; }
      }
    } catch (error) { /* the content apply stands */ }
    return painted;
  }
  // THE PAINT MAY PRECEDE THE PANE (the boot read can land before composition), so it is retried a BOUNDED number of times
  // — the markdown editor's rule. A retry whose model has MOVED ON is dropped: the operator's typing is never overwritten.
  function paintEditor(value, attempt) {
    if (text !== value) return;
    if (setEditor(value) === true) return;
    if (attempt >= 10) return;
    try { setTimeout(function () { paintEditor(value, attempt + 1); }, 150); } catch (error) { /* the next load paints */ }
  }
  function paint(record, label) {
    text = JSON.stringify(record.template, null, 2);
    edited = false;
    paintedText = text;
    status((label === '' ? '' : label + ' · ') + 'source: ' + String(record.source) + ' · ' + shapeOf(record));
    paintEditor(text, 0);
    return { status: 'painted', source: String(record.source) };
  }
  var halves = ${JSON.stringify(templatePane)};
  for (var i = 0; i < halves.length; i++) ctx.graph(halves[i]);

  // Boot: the store's record (the authored text is the reference default until the answer lands).
  ctx.call('template_get', {}, CALL_POLICY).then(function (answer) {
    var value = answer && answer.status === 'answered' ? answer.value : null;
    if (value === null) { status('store: ' + reasonOf(answer)); return; }
    if (edited === true) { status('store: ' + String(value.source) + ' · ' + shapeOf(value) + ' (unsaved edits stand)'); return; }
    paint(value, '');
  }, function (error) { status('store: ' + messageOf(error)); });

  // Another caller (an agent) changed the store: the pane's text is the operator's, so only the status repaints; Reload
  // adopts the stored template into the editor. **ITS OWN ECHO IS SILENT** (the record this half last painted), or a press's
  // outcome line would be overwritten by "(changed …)" a turn after the press that caused it.
  ctx.events.on('module:astrographer-template.template-changed', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data) return;
    var incoming = '';
    try { incoming = JSON.stringify(data.template, null, 2); } catch (error) { incoming = ''; }
    if (incoming !== '' && incoming === paintedText) return;
    status('store: ' + String(data.source) + ' · ' + shapeOf({ source: data.source, template: data.template }) + ' (changed; Reload adopts it)');
  });

  ctx.action('template-edit', function (context, value) {
    handle(context);
    text = value === null || value === undefined ? '' : String(value);
    edited = true;
    status('typed: ' + text.length + ' chars — not saved');
    return { status: 'typed', chars: text.length };
  });
  ctx.action('template-zone-edit', function (context, value) {
    handle(context);
    zone = value === null || value === undefined ? '' : String(value).trim();
    status('zone: ' + (zone === '' ? '(name one)' : zone));
    return { status: 'typed' };
  });
  function parsedEditor() {
    try { return { value: JSON.parse(text) }; } catch (error) { return { bad: 'the editor is not JSON (' + messageOf(error) + ')' }; }
  }
  // **ONE CALL'S SETTLE, AND WHY THE ACTION NEVER RETURNS ITS PROMISE**: \`provident.dispatch\` runs on the main process
  // and awaits the handler's thenable, while \`ctx.call\` needs the MAIN half to answer — an action that returned the call's
  // promise held the dispatch open and the request timed out (measured: the row after 'the render function emits the
  // pipeline render event' sat for 60 s). So a control answers SYNCHRONOUSLY with what it asked for, and the answer
  // repaints the pane's own status row a turn later — the gnosis module's pattern, and the one the pipeline's after-turn
  // rule (CH-225) is built around.
  function callTool(tool, args, settled) {
    try {
      ctx.call(tool, args, CALL_POLICY).then(function (answer) {
        var value = answer && answer.status === 'answered' ? answer.value : null;
        settled(value === undefined ? null : value, answer === null || answer === undefined ? {} : answer, null);
      }, function (error) { settled(null, { reason: messageOf(error) }, error); });
    } catch (error) { settled(null, { reason: messageOf(error) }, error); }
    return { status: 'requested', tool: tool };
  }
  ctx.action('template-validate', function (context) {
    handle(context);
    var parsed = parsedEditor();
    if (parsed.bad !== undefined) { status('validate: invalid — ' + parsed.bad); return { status: 'invalid', reason: 'json-invalid' }; }
    return callTool('template_validate', { template: parsed.value }, function (verdict, answer) {
      if (verdict === null) { status('validate: ' + reasonOf(answer)); return; }
      if (verdict.ok === true) {
        var zones = Object.prototype.toString.call(verdict.zones) === '[object Array]' ? verdict.zones : zonesOf(parsed.value);
        status('validate: valid · zones: ' + (zones.length > 0 ? zones.join(', ') : 'none'));
        return;
      }
      status('validate: invalid — ' + String(verdict.reason) + (verdict.detail ? ' (' + String(verdict.detail) + ')' : ''));
    });
  });
  ctx.action('template-save', function (context) {
    handle(context);
    var parsed = parsedEditor();
    if (parsed.bad !== undefined) { status('save: invalid — ' + parsed.bad); return { status: 'invalid', reason: 'json-invalid' }; }
    return callTool('template_set', { template: parsed.value }, function (value, answer) {
      if (value === null) { status('save: ' + reasonOf(answer)); return; }
      if (value.status !== 'applied') {
        status('save: refused — ' + String(value.reason) + (value.verdict && value.verdict.detail ? ' (' + String(value.verdict.detail) + ')' : ''));
        return;
      }
      paint(value, 'saved');
    });
  });
  ctx.action('template-reset', function (context) {
    handle(context);
    return callTool('template_reset', {}, function (value, answer) {
      if (value === null) { status('reset: ' + reasonOf(answer)); return; }
      paint(value, 'reset');
    });
  });
  ctx.action('template-reload', function (context) {
    handle(context);
    return callTool('template_get', {}, function (value, answer) {
      if (value === null) { status('reload: ' + reasonOf(answer)); return; }
      paint(value, 'reloaded');
    });
  });
  ctx.action('template-zone-add', function (context) {
    handle(context);
    if (zone === '') { status('add zone: type a name first'); return { status: 'empty', reason: 'zone-required' }; }
    var wanted = zone;
    return callTool('template_create', { zone: wanted }, function (value, answer) {
      if (value === null) { status('add zone: ' + reasonOf(answer)); return; }
      if (value.status !== 'applied') { status('add zone: refused — ' + String(value.reason)); return; }
      paint(value, 'zone added: ' + wanted);
    });
  });
  ctx.action('template-zone-delete', function (context) {
    handle(context);
    if (zone === '') { status('drop zone: type a name first'); return { status: 'empty', reason: 'zone-required' }; }
    var wanted = zone;
    return callTool('template_delete', { zone: wanted }, function (value, answer) {
      if (value === null) { status('drop zone: ' + reasonOf(answer)); return; }
      if (value.status !== 'applied') { status('drop zone: refused — ' + String(value.reason)); return; }
      paint(value, 'zone dropped: ' + wanted);
    });
  });
  ctx.log('astrographer-template', 'template pane drives the store tools through ctx.call (D-88)');
}`

const manifest: AppModuleManifest = {
  name: 'astrographer-template',
  // 1.2.0 — D-88 (`2026-12-17`): the CLIENT half was authored with the MAIN half's spelling (`app.call`/`app.events` inside a
  // `function (ctx)`), so its evaluation threw on the first `app.` and every authored Template-pane control was a dead row.
  // The half is now a real client (every reach `ctx.*`, the live pane handle through `ctx.node`, the editor's text held as
  // the model the input action writes, every call bounded by a request policy), and each control calls its OWN module's
  // tool and repaints the pane's status row with the outcome and the record's shape. No tool, leaf, pane or tool answer
  // changed — the six tools and the JSON validate/reset behaviour are exactly as they were.
  version: '1.2.0',
  capabilities: {
    panes: [{ paneId: paneNodeId('template-editor'), zone: 'right', head: paneHeadId('template-editor'), body: paneBodyId('template-editor') }],
    tools: ['template_get', 'template_validate', 'template_set', 'template_create', 'template_delete', 'template_reset'],
    publicTools: [
      { tool: 'template_get', name: 'template_get' },
      { tool: 'template_validate', name: 'template_validate' },
      { tool: 'template_set', name: 'template_set' },
      { tool: 'template_create', name: 'template_create' },
      { tool: 'template_delete', name: 'template_delete' },
      { tool: 'template_reset', name: 'template_reset' },
    ],
    requests: [
      // THE CLIENT HALF'S OWN DOOR (D-88): `ctx.call` answers `call-undeclared` for any tool this list omits, so EVERY tool
      // the pane's controls reach is here — the same six the module declares (nothing is borrowed from another module).
      { tool: 'template_get' },
      { tool: 'template_validate' },
      { tool: 'template_set' },
      { tool: 'template_create' },
      { tool: 'template_delete' },
      { tool: 'template_reset' },
    ],
    storage: [{ name: 'templates' }],
  },
  entry,
  client,
}

export default manifest
