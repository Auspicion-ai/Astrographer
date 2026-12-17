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

// ---- the client half: the pane drives its OWN module's tools -----------------------------------
const client = `function (ctx) {
  var live = null;
  var pendingPaint = null;
  function begin(context) {
    live = { tree: context.tree, api: context.clientAPI };
    if (pendingPaint !== null) { var held = pendingPaint; pendingPaint = null; paint(held.record, held.label); }
  }
  function byId(tree, id) {
    var all = tree.allNodes();
    for (var i = 0; i < all.length; i++) {
      var node = all[i];
      if (node && ((node.props && node.props.id === id) || (node.css && node.css.id === id))) return node;
    }
    return null;
  }
  function setContent(id, text) {
    if (live === null) return;
    var node = byId(live.tree, id);
    if (node) live.api.apply(node.id, [{ targetProp: 'content', mode: 'replace', value: text }]);
  }
  function zonesOf(template) {
    var children = template && template.root && Array.isArray(template.root.children) ? template.root.children : [];
    var out = [];
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (child && child.placement && typeof child.placement.placementName === 'string') out.push(child.placement.placementName);
    }
    return out;
  }
  // The status is a RENDER INTENT (mount under the pane's declared list): CH-225 gates an apply made
  // from an event handler to an after-turn, so the text rides the pipeline like the app's rows.
  function status(text) {
    try { ctx.render.mount('template-editor-list', [{ type: 'div', css: { id: 'template-status', classes: ['hint'] }, props: { id: 'template-status' }, content: text }]); } catch (error) { /* contained */ }
  }
  function paint(record, label) {
    if (live === null) { pendingPaint = { record: record, label: label }; status(label + ' source: ' + record.source + ' · zones: ' + zonesOf(record.template).join(', ')); return; }
    setContent('template-input', JSON.stringify(record.template, null, 2));
    status(label + ' source: ' + record.source + ' · zones: ' + zonesOf(record.template).join(', '));
  }
  function editorText() {
    if (live === null) return null;
    var node = byId(live.tree, 'template-input');
    return node && typeof node.content === 'string' ? node.content : '';
  }
  var halves = ${JSON.stringify(templatePane)};
  for (var i = 0; i < halves.length; i++) ctx.graph(halves[i]);

  // Boot: the store's value (the authored text is the reference default until the answer lands).
  app.call('template_get').then(function (answer) {
    if (answer && answer.status === 'answered' && answer.value) paint(answer.value, '');
    else status('store: ' + (answer && answer.reason ? answer.reason : 'unavailable'));
  }).catch(function (error) { status('store: ' + String(error && error.message ? error.message : error)); });

  // Another caller (an agent) changed the store: the pane's text is the operator's, so only the
  // status repaints; Reload adopts the stored template.
  app.events.on('module:astrographer-template.template-changed', function (event) {
    if (!event || !event.data) return;
    status('store: ' + event.data.source + ' · zones: ' + zonesOf(event.data.template).join(', ') + ' (changed)');
  });

  ctx.action('template-edit', function (context, value) {
    begin(context);
    status(String(value == null ? '' : value).length + ' chars — not saved');
    return { status: 'typed' };
  });
  ctx.action('template-zone-edit', function (context, value) {
    begin(context);
    status('zone: ' + String(value == null ? '' : value));
    return { status: 'typed' };
  });
  ctx.action('template-validate', function (context) {
    begin(context);
    var text = editorText();
    var parsed = null;
    try { parsed = JSON.parse(text); } catch (error) { status('invalid: ' + (error && error.message ? error.message : 'parse error')); return { status: 'invalid' }; }
    app.call('template_validate', { template: parsed }).then(function (answer) {
      if (!answer || answer.status !== 'answered' || !answer.value) { status('validate: ' + (answer && answer.reason ? answer.reason : 'unavailable')); return; }
      var verdict = answer.value;
      if (verdict.ok === true) status('valid · zones: ' + (verdict.zones ? verdict.zones.join(', ') : zonesOf(parsed).join(', ')));
      else status('invalid: ' + verdict.reason + (verdict.detail ? ' — ' + verdict.detail : ''));
    }).catch(function (error) { status('validate failed: ' + String(error)); });
    return { status: 'validating' };
  });
  ctx.action('template-save', function (context) {
    begin(context);
    var text = editorText();
    var parsed = null;
    try { parsed = JSON.parse(text); } catch (error) { status('invalid: ' + (error && error.message ? error.message : 'parse error')); return { status: 'invalid' }; }
    app.call('template_set', { template: parsed }).then(function (answer) {
      if (!answer || answer.status !== 'answered' || !answer.value) { status('save: ' + (answer && answer.reason ? answer.reason : 'unavailable')); return; }
      var value = answer.value;
      if (value.status === 'applied') paint(value, 'saved;');
      else status('refused: ' + value.reason + (value.verdict && value.verdict.detail ? ' — ' + value.verdict.detail : ''));
    }).catch(function (error) { status('save failed: ' + String(error)); });
    return { status: 'saving' };
  });
  ctx.action('template-reset', function (context) {
    begin(context);
    app.call('template_reset', {}).then(function (answer) {
      if (answer && answer.status === 'answered' && answer.value) paint(answer.value, 'reset;');
      else status('reset: ' + (answer && answer.reason ? answer.reason : 'unavailable'));
    }).catch(function (error) { status('reset failed: ' + String(error)); });
    return { status: 'resetting' };
  });
  ctx.action('template-reload', function (context) {
    begin(context);
    app.call('template_get', {}).then(function (answer) {
      if (answer && answer.status === 'answered' && answer.value) paint(answer.value, 'loaded;');
      else status('load: ' + (answer && answer.reason ? answer.reason : 'unavailable'));
    }).catch(function (error) { status('load failed: ' + String(error)); });
    return { status: 'loading' };
  });
  function zoneName(context) {
    var node = byId(context.tree, 'template-zone');
    if (!node) return '';
    var held = node.content !== undefined && node.content !== null ? String(node.content) : '';
    return held.trim();
  }
  ctx.action('template-zone-add', function (context) {
    begin(context);
    var zone = zoneName(context);
    if (zone === '') { status('zone: type a name first'); return { status: 'empty' }; }
    app.call('template_create', { zone: zone }).then(function (answer) {
      if (answer && answer.status === 'answered' && answer.value && answer.value.status === 'applied') paint(answer.value, 'zone added;');
      else status('add zone: ' + (answer && answer.value ? answer.value.reason : (answer && answer.reason ? answer.reason : 'unavailable')));
    }).catch(function (error) { status('add zone failed: ' + String(error)); });
    return { status: 'adding' };
  });
  ctx.action('template-zone-delete', function (context) {
    begin(context);
    var zone = zoneName(context);
    if (zone === '') { status('zone: type a name first'); return { status: 'empty' }; }
    app.call('template_delete', { zone: zone }).then(function (answer) {
      if (answer && answer.status === 'answered' && answer.value && answer.value.status === 'applied') paint(answer.value, 'zone dropped;');
      else status('drop zone: ' + (answer && answer.value ? answer.value.reason : (answer && answer.reason ? answer.reason : 'unavailable')));
    }).catch(function (error) { status('drop zone failed: ' + String(error)); });
    return { status: 'dropping' };
  });
  ctx.log('astrographer-template', 'template pane drives the store tools');
}`

const manifest: AppModuleManifest = {
  name: 'astrographer-template',
  version: '1.1.0',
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
