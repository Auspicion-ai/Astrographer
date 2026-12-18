// modules/provident-editor-html/index.ts — THE GENERIC HTML EDITOR (SPEC-modular-split §2, unit U1), and THE SANITIZER'S
// OWNER.
//
// A VIEW module: it owns NO data, so it is reusable in another app unchanged. Its capability block is `tools` +
// `publicTools` (+ one `styles` sheet, presentation only) and nothing else — `panes: []`, no templates, no storage, no
// families, no addresses, no settings, and no `requires` (a requires range can refuse the WHOLE module at admission, and a
// reusable editor must load with every astrographer module absent — the A2 row).
//
// THE MOVE (U1's second clause): `sanitizeHtml`, `textFromHtml`, `textToHtml`, `richCaretOffset`, `setRichCaret` and a
// reconcile helper that does NOT depend on app state now live HERE, one authored copy interpolated into both halves. The
// allow-list and the refusals are the replica's, unchanged: the tags in `ALLOWED_TAGS` survive; `<script>`/`<style>`/
// `<iframe>`/`<object>` are dropped WITH their content; every non-`href` attribute is dropped (so `onerror` cannot
// survive); an `href` is kept only under `^https?:` (so `javascript:` is neutralised to a bare, inert `<a>`), and a kept
// link carries `rel="noreferrer noopener"`.
//
// **ONE DEVIATION FROM THE MOVED CODE, NAMED**: the app's sanitizer parsed through `document.createElement('div')` +
// `innerHTML`. That cannot be the module's path: the module's TOOLS run on the MAIN half, whose only `document` is the SSR
// DOM shim — and the shim has a `innerHTML` GETTER and no parser, so the DOM path there would silently answer `''` (a save
// would blank the body). The sanitizer is therefore a small STRING tokenizer, so both halves answer identically and the
// half that owns the tools cannot depend on a parser. The behavioural consequences are stated, not hidden: an entity is
// decoded once by `textFromHtml`/`decodeEntities` (named + numeric), and the html is re-emitted from its tokens rather
// than from a DOM serialization (so attribute order/quotes are the sanitizer's, not Chromium's).
//
// **WHAT W2 CHANGED (parity with the markdown editor's W1), and why.** The stage used to author ONE html surface — the
// `editor-html-surface` contenteditable — so an HTML document had a rendered editor and nothing else: no source arm, and
// its `read` view was the document's PLAIN TEXT (the stage's `doc.text`) rather than the document. Now the stage authors
// the surface's THREE roles and this module paints all of them:
//   · `editor-html-surface` — the RENDERED document the operator edits in place (a contenteditable the module paints with
//     the SANITIZED html). Unchanged behaviour, hardened: the paint is measured against the DOM (drift only), retried while
//     the page's apply is a frame behind (D-63), and resolved by authored id INSIDE the page the stage names (never
//     `getElementById` alone — two pages can carry the same authored id, and a composition re-mints them).
//   · `editor-html-source` — the SOURCE arm: a textarea holding the current RAW html, kept in sync by this module. An `input`
//     there is applied THROUGH THE SANITIZER, so a `<script>` typed into the source never stands in the rendered arm nor in
//     the model. Which of the two arms is DISPLAYED is the STAGE's page-local `surfaceMode` (`wysiwyg`|`source`), never this
//     module's: the module paints both and whoever authors the page decides which one stands.
//   · `editor-html-read` — the READ arm for an HTML document: NON-editable, painted with the sanitized rendered document, so
//     "read" shows the document instead of its escaped text. **THE ROUTE, AND WHY IT IS NOT A SECOND SANITIZER**: the stage
//     emits `module:provident-stage.editor-read {documentId, html, pageId, readId}` (quiet) and this module — the sanitizer's
//     ONE owner — sanitizes that html ONCE and paints it into its own authored node. The stage forwards the payload verbatim
//     and sanitizes nothing, so there is exactly one allow-list and one writer per node.
//
// The event surface is the cross-module route (tools cannot cross a module boundary): the module SUBSCRIBES to
// `module:provident-stage.editor-set` (D-375), to its own `editor-read` arm's event (W2), and EMITS
// `module:provident-editor-html.editor-changed`, quiet. **ONE EDITOR PER PAYLOAD (W2's host-side fix)**: both editors
// subscribe to the one `editor-set` name, so the payload names the `editor` it was shaped for and a module that is not that
// editor IGNORES it — without that, the html document's plain text would be adopted as the markdown model (and re-enter the
// page as an up-converted body), and vice versa.
import type { AppModuleManifest } from '../module-types.js'

/** The sanitizer + the text/derivation helpers + the caret helpers: ONE authored copy for BOTH halves. */
const SANITIZER_HELPERS = `
  var NL = String.fromCharCode(10);
  var NBSP = String.fromCharCode(160);
  var ALLOWED_TAGS = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, UL: 1, OL: 1, LI: 1, CODE: 1, PRE: 1, BLOCKQUOTE: 1, H1: 1, H2: 1, H3: 1, A: 1 };
  var DROPPED_BLOCKS = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1 };
  var LINK_TEST = new RegExp('^https?:', 'i');
  function documentIdOf(args) {
    if (!args || typeof args.documentId !== 'string') return '';
    return args.documentId.trim();
  }
  function numberOr(value, fallback) {
    var held = typeof value === 'number' ? value : (typeof value === 'string' && value !== '' ? Number(value) : NaN);
    if (!isFinite(held) || held < 0) return fallback;
    return Math.floor(held);
  }
  function isSpace(ch) {
    return ch === ' ' || ch === NL || ch === String.fromCharCode(13) || ch === String.fromCharCode(9) || ch === String.fromCharCode(12);
  }
  function isLetter(code) {
    return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
  }
  function escapeAttribute(value) {
    return String(value).split('&').join('&amp;').split('"').join('&quot;').split('<').join('&lt;').split('>').join('&gt;');
  }
  // ONE TAG TOKEN. Comment/doctype/processing forms are recognised so they cannot smuggle markup through as text; a
  // character that cannot start a tag name answers null and is emitted as literal text by the caller.
  function readTag(source, at) {
    var i = at + 1;
    var closing = false;
    if (source.charAt(i) === '/') { closing = true; i = i + 1; }
    if (source.substr(i, 3) === '!--') {
      var commentEnd = source.indexOf('-->', i + 3);
      return { comment: true, end: commentEnd < 0 ? source.length : commentEnd + 3 };
    }
    if (source.charAt(i) === '!' || source.charAt(i) === '?') {
      var declarationEnd = source.indexOf('>', i);
      return { comment: true, end: declarationEnd < 0 ? source.length : declarationEnd + 1 };
    }
    if (isLetter(source.charCodeAt(i)) === false) return null;
    var nameStart = i;
    while (i < source.length) {
      var code = source.charCodeAt(i);
      if (isLetter(code) === true || (code >= 48 && code <= 57) || code === 45 || code === 58 || code === 95) { i = i + 1; continue; }
      break;
    }
    var name = source.slice(nameStart, i).toUpperCase();
    var attributes = [];
    var selfClosing = false;
    while (i < source.length) {
      while (i < source.length && isSpace(source.charAt(i)) === true) i = i + 1;
      if (i >= source.length) break;
      var ch = source.charAt(i);
      if (ch === '>') { i = i + 1; break; }
      if (ch === '/' && source.charAt(i + 1) === '>') { selfClosing = true; i = i + 2; break; }
      var attributeStart = i;
      while (i < source.length) {
        var held = source.charAt(i);
        if (held === '=' || held === '>' || held === '/' || isSpace(held) === true) break;
        i = i + 1;
      }
      if (i === attributeStart) { i = i + 1; continue; }
      var attribute = { name: source.slice(attributeStart, i).toLowerCase(), value: null };
      var afterName = i;
      while (i < source.length && isSpace(source.charAt(i)) === true) i = i + 1;
      if (source.charAt(i) === '=') {
        i = i + 1;
        while (i < source.length && isSpace(source.charAt(i)) === true) i = i + 1;
        var quote = source.charAt(i);
        if (quote === '"' || quote === "'") {
          i = i + 1;
          var closeAt = source.indexOf(quote, i);
          if (closeAt < 0) { attribute.value = source.slice(i); i = source.length; }
          else { attribute.value = source.slice(i, closeAt); i = closeAt + 1; }
        } else {
          var rawStart = i;
          while (i < source.length && isSpace(source.charAt(i)) === false && source.charAt(i) !== '>') i = i + 1;
          attribute.value = source.slice(rawStart, i);
        }
      } else {
        i = afterName;
      }
      attributes.push(attribute);
    }
    return { comment: false, end: i, name: name, closing: closing, selfClosing: selfClosing, attributes: attributes };
  }
  // THE SANITIZER (the app's allow-list, re-emitted from string tokens — see the deviation note in the module header).
  function sanitizeHtml(html) {
    var source = String(html === null || html === undefined ? '' : html);
    var lowered = source.toLowerCase();
    var out = '';
    var i = 0;
    while (i < source.length) {
      var lt = source.indexOf('<', i);
      if (lt < 0) { out = out + source.slice(i); break; }
      if (lt > i) out = out + source.slice(i, lt);
      var tag = readTag(source, lt);
      if (tag === null) { out = out + '<'; i = lt + 1; continue; }
      i = tag.end;
      if (tag.comment === true) continue;
      if (tag.closing === true) {
        if (ALLOWED_TAGS[tag.name] === 1) out = out + '</' + tag.name.toLowerCase() + '>';
        continue;
      }
      if (DROPPED_BLOCKS[tag.name] === 1) {
        var closer = '</' + tag.name.toLowerCase();
        var closeAt = lowered.indexOf(closer, i);
        if (closeAt < 0) { i = source.length; }
        else {
          var closeGt = source.indexOf('>', closeAt);
          i = closeGt < 0 ? source.length : closeGt + 1;
        }
        continue;
      }
      if (ALLOWED_TAGS[tag.name] !== 1) continue;
      var href = null;
      for (var a = 0; a < tag.attributes.length; a = a + 1) {
        var attribute = tag.attributes[a];
        if (tag.name !== 'A' || attribute.name !== 'href') continue;
        var value = String(attribute.value === null ? '' : attribute.value);
        if (LINK_TEST.test(value) === true) href = value;
      }
      var rendered = '<' + tag.name.toLowerCase();
      if (href !== null) rendered = rendered + ' href="' + escapeAttribute(href) + '" rel="noreferrer noopener"';
      rendered = rendered + '>';
      out = out + rendered;
    }
    return out;
  }
  // ONE DECODE PASS, LONGEST-ESCAPE-LAST: a numeric or named entity is decoded once (so "&amp;lt;" reads back as "&lt;",
  // never as "<"), then the remaining invisible characters are normalised the way the moved code normalised them.
  function decodeEntities(text) {
    var held = String(text === null || text === undefined ? '' : text)
      .split('&lt;').join('<')
      .split('&gt;').join('>')
      .split('&quot;').join('"')
      .split('&#39;').join(String.fromCharCode(39))
      .split('&apos;').join(String.fromCharCode(39))
      .split('&nbsp;').join(' ')
      .split('&amp;').join('&');
    var numeric = new RegExp('&#([0-9]+);', 'g');
    return held.replace(numeric, function (whole, digits) {
      var code = Number(digits);
      if (!isFinite(code) || code < 1 || code > 1114111) return whole;
      return String.fromCodePoint(code);
    });
  }
  // THE BODY TEXT DERIVED FROM THE HTML (the app's rule, minus the DOM branch): block closers and <br> are newlines, the
  // remaining tags are dropped, entities decode once, NBSP becomes a space, and the runs/edges collapse.
  function textFromHtml(html) {
    var marked = String(html === null || html === undefined ? '' : html)
      .replace(new RegExp('</(p|div|li|h1|h2|h3|blockquote|pre)>', 'gi'), NL)
      .replace(new RegExp('<br[^>]*>', 'gi'), NL);
    var stripped = marked.replace(new RegExp('<[^>]*>', 'g'), '');
    return decodeEntities(stripped)
      .split(NBSP).join(' ')
      .replace(new RegExp(NL + '{3,}', 'g'), NL + NL)
      .replace(new RegExp('^' + NL + '+|' + NL + '+$', 'g'), '');
  }
  // THE INVERSE (plain text in, escaped paragraphs out): unchanged from the moved code.
  function textToHtml(text) {
    var escaped = String(text === null || text === undefined ? '' : text)
      .split('&').join('&amp;')
      .split('<').join('&lt;')
      .split('>').join('&gt;');
    var paragraphs = escaped.split(NL + NL);
    var out = [];
    for (var i = 0; i < paragraphs.length; i = i + 1) out.push('<p>' + paragraphs[i].split(NL).join('<br>') + '</p>');
    return out.join('');
  }
  // THE CARET OF A CONTENTEDITABLE (moved unchanged): a character offset within the element counted over its own text, and
  // the inverse that walks the text nodes back to it. Both are no-ops outside a real document, so the module's tools stay
  // testable without a renderer.
  function richCaretOffset(node) {
    if (typeof document === 'undefined' || typeof window === 'undefined' || !window.getSelection || !node) return null;
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    var range = selection.getRangeAt(0);
    if (!node.contains(range.startContainer)) return null;
    var pre = document.createRange();
    pre.selectNodeContents(node);
    pre.setEnd(range.startContainer, range.startOffset);
    return pre.toString().length;
  }
  function setRichCaret(node, offset) {
    if (typeof document === 'undefined' || typeof window === 'undefined' || !window.getSelection || !node) return;
    if (typeof offset !== 'number' || !isFinite(offset)) return;
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    var remaining = Math.max(0, Math.floor(offset));
    var text;
    while ((text = walker.nextNode())) {
      if (remaining <= text.length) {
        var range = document.createRange();
        range.setStart(text, remaining);
        range.setEnd(text, remaining);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        return;
      }
      remaining -= text.length;
    }
    var last = document.createRange();
    last.selectNodeContents(node);
    last.collapse(false);
    var held = window.getSelection();
    held.removeAllRanges();
    held.addRange(last);
  }
  // THE RECONCILE HELPER — the app's 'reconcileRich' WITHOUT its app state (no 'current', no 'displayState', no
  // 'stageEl'): the caller passes the element, the html its model holds, and the caret it recorded. Nothing is written
  // when the DOM already matches (a caret inside matching content is never disturbed).
  function reconcileSurface(node, html, caret, preferCaret) {
    if (typeof document === 'undefined' || typeof window === 'undefined' || !node) return false;
    var wanted = String(html === null || html === undefined ? '' : html);
    if (String(node.innerHTML) === wanted) return false;
    var focused = document.activeElement === node;
    // THE OPEN'S CARET WINS WHEN THE SET ASKED FOR IT (U7a): the session record's position is what the operator left last
    // time, and it is placed even though the freshly composed surface does not hold the focus yet.
    var offset = preferCaret === true && typeof caret === 'number' ? caret
      : (focused === true ? richCaretOffset(node) : (typeof caret === 'number' ? caret : null));
    node.innerHTML = wanted;
    if (focused === true || preferCaret === true) {
      if (typeof node.focus === 'function') node.focus();
      setRichCaret(node, offset === null ? String(node.textContent || '').length : offset);
    }
    return true;
  }
  function surfaceOf(surfaces, id) {
    var held = surfaces[id];
    if (held) return held;
    return { html: '', text: '', caret: 0, scroll: 0, dirty: false };
  }
  function answerOf(id, held) {
    // 'sanitized: true' is the SURFACE's contract, not a per-write flag: nothing this module stores or reports has not
    // passed the sanitizer.
    return { documentId: id, html: held.html, text: held.text, caret: held.caret, scroll: held.scroll, dirty: held.dirty, sanitized: true };
  }
  function applyTo(surfaces, payload) {
    var id = documentIdOf(payload);
    if (id === '') return { status: 'refused', reason: 'document-required' };
    var source = typeof payload.html === 'string' ? payload.html : (typeof payload.text === 'string' ? textToHtml(payload.text) : null);
    if (source === null) return { status: 'refused', reason: 'html-required' };
    var clean = sanitizeHtml(source);
    var body = textFromHtml(clean);
    var before = surfaceOf(surfaces, id);
    // **A BLANK NEVER OVERWRITES A MODEL (D-95).** The rendered arm's DOM door (\`editor-html-set\`) has always refused a blank
    // DOM read against a non-empty model — the page's own apply re-installs the authored (empty) node, so an empty read is the
    // paint, not the operator. That rule was only on ONE door: the stage's \`editor-set\`, the source arm, the tool and the
    // mirror could all hand the model an EMPTY document and it was adopted. D-95 measured the consequence: the stage's rich
    // route re-delivered an empty html after a markdown edit, this half adopted it, announced it, and the shell's save wrote
    // an EMPTY body over the open record (243 -> 0 characters). The rule now stands where every path meets — one writer per
    // node, one invariant. **THE COMPARISON IS ON THE TEXT**, not on the markup: an empty string and a '<p></p>' both read
    // as an empty document (measured: \`textToHtml('')\` is '<p></p>'), and the text is what the record's body IS.
    // THE REFUSAL IS NAMED ('blank-over-content') AND THE DOCUMENT ID IS ANSWERED, because the CLIENT half must repaint the
    // standing model into the just-re-authored (empty) node instead of leaving a blank surface behind the refusal.
    if (body === '' && before.text !== '') return { status: 'refused', reason: 'blank-over-content', documentId: id };
    var caret = numberOr(payload.caret, before.caret);
    var scroll = numberOr(payload.scroll, before.scroll);
    var changed = before.html !== clean || before.text !== body || before.caret !== caret || before.scroll !== scroll;
    var held = { html: clean, text: body, caret: caret, scroll: scroll, dirty: changed === true ? true : before.dirty };
    surfaces[id] = held;
    return { status: changed === true ? 'applied' : 'unchanged', documentId: id, held: held, changed: changed === true };
  }
`

/** The main half: the tools (the agent surface) and the event OUT. */
const entry = `function (ctx) {
  var MODULE = 'provident-editor-html';
  var surfaces = {};
  ${SANITIZER_HELPERS}
  function announce(id, held) {
    try {
      ctx.events.emit('editor-changed', {
        module: MODULE,
        documentId: id,
        html: held.html,
        text: held.text,
        caret: held.caret,
        scroll: held.scroll,
        // THE MODE RIDES WITH THE REPORT (U7a): one shape from both halves.
        mode: 'rich',
        dirty: held.dirty,
      }, { quiet: true });
    } catch (error) { /* the bus is best effort: a set is never refused because no listener stands */ }
  }
  // **THE OPERATOR'S EDIT IS WHAT THE AGENT READS (W2, W1's rule)**: this half subscribes to its OWN \`editor-changed\`, so an
  // edit made in the realm (the rendered arm's \`input\`, the source arm's \`input\`, a keystroke) is what \`editor_read\`
  // answers — the agent and the operator read one document. \`dirty\` is raised by a change and PRESERVED by an echo (this
  // half's own emit), so adopting a payload cannot re-dirty a surface the host had already read.
  ctx.events.on('module:provident-editor-html.editor-changed', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.html !== 'string') return;
    var id = documentIdOf(data);
    if (id === '') return;
    var before = surfaceOf(surfaces, id);
    var clean = sanitizeHtml(data.html);
    var body = typeof data.text === 'string' ? data.text : textFromHtml(clean);
    var moved = before.html !== clean || before.text !== body;
    surfaces[id] = {
      html: clean,
      text: body,
      caret: numberOr(data.caret, before.caret),
      scroll: numberOr(data.scroll, before.scroll),
      dirty: moved === true ? true : before.dirty,
    };
  });
  ctx.tool('editor_set', function (args) {
    var applied = applyTo(surfaces, args === null || args === undefined ? {} : args);
    if (applied.status === 'refused') return { status: 'refused', reason: applied.reason };
    if (applied.changed === true) announce(applied.documentId, applied.held);
    var answer = answerOf(applied.documentId, applied.held);
    answer.status = applied.status;
    return answer;
  });
  ctx.tool('editor_read', function (args) {
    var id = documentIdOf(args);
    if (id === '') return { status: 'refused', reason: 'document-required' };
    var held = surfaceOf(surfaces, id);
    var answer = answerOf(id, held);
    if (surfaces[id]) surfaces[id] = { html: held.html, text: held.text, caret: held.caret, scroll: held.scroll, dirty: false };
    return answer;
  });
  ctx.log('provident-editor-html', 'editor surface: 2 tools, the sanitizer owner, adopts its own editor-changed, no panes and no data');
}`

/** The client half: the event IN (the stage's set and its read arm), the event OUT, the painting of all THREE authored nodes
 *  and the three prefixed actions a stage may hand a node. */
const client = `function (ctx) {
  var MODULE = 'provident-editor-html';
  // **THE SUBSCRIPTION NAMES ARE THE CONTRACT** ('D-375'): written out in full; the battery asserts the round trip.
  var STAGE_SET = 'module:provident-stage.editor-set';
  var STAGE_READ = 'module:provident-stage.editor-read';
  var OWN_CHANGED = 'module:provident-editor-html.editor-changed';
  // THE THREE AUTHORED NODES THIS MODULE PAINTS. The STAGE authors them (the rendered contenteditable, the raw-html textarea
  // and the read arm); which of the first two is DISPLAYED is the STAGE's page-local view state, never this module's.
  var ID_RENDERED = 'editor-html-surface';
  var ID_SOURCE = 'editor-html-source';
  var ID_READ = 'editor-html-read';
  var surfaces = {};
  var current = '';
  // **THE NODE THIS PAINT BELONGS TO** (D-504/D-63): the stage sends the page-scoped WIRE id of each authored arm in its set,
  // because TWO pages can carry the same authored id (\`editor-html-surface\`) and \`getElementById\` answers the earlier one —
  // a paint into the wrong page is the "blank document" failure. With a wire id the module resolves \`[data-node-id]\`, and a
  // wire id that does not resolve YET (the apply is a frame behind, or a composition re-minted the page) is a RETRY — the
  // authored id INSIDE the page the stage named is the fallback, never a guessed node.
  var wireIds = { rendered: '', source: '', read: '', pageId: '' };
  ${SANITIZER_HELPERS}
  function authoredIn(page, authoredId) {
    if (typeof document === 'undefined') return null;
    if (page !== '' && typeof document.getElementById === 'function') {
      var element = document.getElementById(page);
      if (element && typeof element.querySelector === 'function') {
        var scoped = element.querySelector('[id="' + authoredId + '"]');
        if (scoped) return scoped;
      }
    }
    return document.getElementById(authoredId);
  }
  function nodeFor(kind) {
    if (typeof document === 'undefined') return null;
    var authoredId = kind === 'rendered' ? ID_RENDERED : (kind === 'source' ? ID_SOURCE : ID_READ);
    var wire = kind === 'rendered' ? wireIds.rendered : (kind === 'source' ? wireIds.source : wireIds.read);
    if (wire !== '' && typeof document.querySelector === 'function') {
      var exact = document.querySelector('[data-node-id="' + wire + '"]');
      if (exact) return exact;
      // THE WIRE ID DID NOT RESOLVE: a composition has re-minted the page (D-60/D-63). Resolve the AUTHORED id INSIDE the page
      // the stage named — the operator's surface — instead of painting a guessed node or giving up.
      return authoredIn(wireIds.pageId, authoredId);
    }
    return authoredIn(wireIds.pageId, authoredId);
  }
  function announce(id, held, adopted) {
    try {
      ctx.events.emit('editor-changed', {
        module: MODULE,
        documentId: id,
        html: held.html,
        text: held.text,
        caret: held.caret,
        scroll: held.scroll,
        // **THE MODE RIDES WITH THE REPORT (U7a)**: this editor's mode is 'rich'; the shell's display record keeps its own
        // shape ({caret, scroll} per document) and no module reads another module's DOM to fill it.
        mode: 'rich',
        dirty: held.dirty,
        // **AN ADOPTION IS NOT AN EDIT (D-95), AND THE REPORT SAYS WHICH IT IS.** A set the STAGE hands this surface is a
        // document the stage already owns — for a MARKDOWN document the html arm is the UP-CONVERSION of its text — so the
        // report of that value is the routing's own reflection, not an edit. The consumers keep the position and skip the
        // CONTENT: a mode switch must never WRITE the record (the record's html states the document's own format, and a
        // markdown document has none), which is what would otherwise re-route the document's read arm after a visit to the
        // rich surface. The operator's own doors (the rendered arm's input, the source arm's input) announce
        // adopted:false, and THOSE do become the document.
        adopted: adopted === true,
      }, { quiet: true });
    } catch (error) { /* best effort */ }
  }
  // **THE LIVE CARET AND SCROLL OF THE SURFACE THIS MODULE OWNS (U7a)**: a DOM edit arrives with no payload, so the position
  // is read from the node the module paints and reported with the edit (the rendered arm's selection offset, or the source
  // textarea's own selectionStart).
  function liveCaret(kind) {
    if (typeof document === 'undefined') return null;
    var node = nodeFor(kind);
    if (!node) return null;
    if (kind === 'source') return typeof node.selectionStart === 'number' ? node.selectionStart : null;
    return richCaretOffset(node);
  }
  function liveScroll() {
    if (typeof document === 'undefined') return 0;
    var rendered = nodeFor('rendered');
    var source = nodeFor('source');
    var a = rendered && typeof rendered.scrollTop === 'number' ? rendered.scrollTop : 0;
    var b = source && typeof source.scrollTop === 'number' ? source.scrollTop : 0;
    return Math.max(Math.round(Number(a) || 0), Math.round(Number(b) || 0));
  }
  // THE ONE-SHOT RESTORE (U7a): an OPEN hands the caret/scroll the session record holds; this half puts them back.
  function placeHeld(held, prefer) {
    if (prefer !== true || typeof document === 'undefined') return;
    var rendered = nodeFor('rendered');
    var source = nodeFor('source');
    // A LIVE CARET IS NEVER MOVED (U7a): a focused surface keeps the operator's own selection.
    if (rendered !== null && document.activeElement === rendered) return;
    var caret = typeof held.caret === 'number' && isFinite(held.caret) ? Math.max(0, Math.floor(held.caret)) : 0;
    var scroll = typeof held.scroll === 'number' && isFinite(held.scroll) ? Math.max(0, Math.round(held.scroll)) : 0;
    if (rendered && String(rendered.innerHTML) !== '') {
      if (typeof rendered.focus === 'function') rendered.focus();
      setRichCaret(rendered, caret);
      try { rendered.scrollTop = scroll; } catch (error) { /* not a scroll container */ }
    }
    if (source) {
      try { source.selectionStart = caret; source.selectionEnd = caret; source.scrollTop = scroll; } catch (error) { /* ignore */ }
    }
  }
  // **THE RENDERED ARM: A PAINT IS MEASURED AGAINST THE DOM (drift), AND A LIVE CARET IS NEVER RE-RENDERED UNDER** — the
  // operator's DOM is already the model (it is where the model came from), so a focused surface whose contents SANITIZE BACK
  // to the standing model is left alone. Everything else is reconciled with the caret restored (the html editor's own shape).
  function paintRendered(node, held, prefer) {
    var standing = String(node.innerHTML);
    if (standing === held.html) {
      if (prefer === true) placeHeld(held, true);
      return false;
    }
    var focused = typeof document !== 'undefined' && document.activeElement === node;
    if (focused === true && sanitizeHtml(standing) === held.html && prefer !== true) return false;
    return reconcileSurface(node, held.html, held.caret, prefer === true);
  }
  // **THE SOURCE ARM: the current RAW html**, compared before writing (a \`.value\` that already matches is not rewritten).
  function paintSource(node, held) {
    if (String(node.value) === held.html) return false;
    node.value = held.html;
    return true;
  }
  // **THE READ ARM: the sanitized rendered document, drift only, never focusable** (a reading surface: no caret to keep).
  function paintRead(node, html) {
    var wanted = String(html === null || html === undefined ? '' : html);
    if (String(node.innerHTML) === wanted) return false;
    node.innerHTML = wanted;
    return true;
  }
  function paintAll(held, prefer) {
    if (typeof document === 'undefined') return 'missing';
    var rendered = nodeFor('rendered');
    var source = nodeFor('source');
    if (!rendered && !source) return 'missing';
    var painted = false;
    if (rendered) painted = paintRendered(rendered, held, prefer) || painted;
    if (source) painted = paintSource(source, held) || painted;
    if (prefer === true) placeHeld(held, true);
    return painted === true ? 'painted' : 'clean';
  }
  // **A BOUNDED RE-SETTLE, NOT A SECOND LOOP** (D-63's lesson, exactly W1's shape): a page whose apply is a frame behind has
  // no node to paint yet, so the paint is retried a bounded number of times — the alternative is a blank document with no
  // refusal, which is what D-63 measured. The delay is not a poll: it stops as soon as a node stands.
  function paintWithRetry(held, attempt, prefer) {
    var outcome = paintAll(held, prefer);
    if (outcome === 'missing' && attempt < 8) {
      try {
        setTimeout(function () { paintWithRetry(held, attempt + 1, prefer); }, 150);
      } catch (error) { /* no timer: the next set paints */ }
    }
    return outcome;
  }
  function paintReadWithRetry(html, attempt) {
    if (typeof document === 'undefined') return 'missing';
    var node = nodeFor('read');
    if (!node) {
      if (attempt < 8) {
        try { setTimeout(function () { paintReadWithRetry(html, attempt + 1); }, 150); } catch (error) { /* no timer */ }
      }
      return 'missing';
    }
    return paintRead(node, html) === true ? 'painted' : 'clean';
  }
  function apply(payload, ownEdit) {
    // **ONE EDITOR PER PAYLOAD (W2)**: both editors subscribe to the stage's ONE \`editor-set\` name, so a set shaped for the
    // OTHER editor is ignored — otherwise the html editor would adopt a markdown document's up-converted text (and the
    // markdown editor would adopt this one's plain text). A standalone stage that authors the surface without naming an
    // editor still works: an absent \`editor\` is not a mismatch.
    if (payload && typeof payload.editor === 'string' && payload.editor !== '' && payload.editor !== MODULE) {
      return { status: 'ignored', reason: 'editor-mismatch' };
    }
    var applied = applyTo(surfaces, payload === null || payload === undefined ? {} : payload);
    // THE PAGE-SCOPED WIRE IDS (when the stage sent them): remembered for every later paint of THIS page — including the
    // paint a REFUSAL owes (below), which is why they are adopted before the refusal is answered.
    if (payload && typeof payload.htmlSurfaceId === 'string' && payload.htmlSurfaceId !== '') wireIds.rendered = payload.htmlSurfaceId;
    if (payload && typeof payload.htmlSourceId === 'string' && payload.htmlSourceId !== '') wireIds.source = payload.htmlSourceId;
    if (payload && typeof payload.htmlReadId === 'string' && payload.htmlReadId !== '') wireIds.read = payload.htmlReadId;
    if (payload && typeof payload.pageId === 'string') wireIds.pageId = payload.pageId;
    if (applied.status === 'refused') {
      // **A REFUSED BLANK IS NOT A BLANK SURFACE (D-95)**: the page's own apply has just re-installed the authored (EMPTY)
      // node, so the refusal must put the STANDING model back — otherwise the refusal trades a lost record for an empty
      // surface, which is the other half of the measured symptom (the html arm painted 0 characters). The refusal is named
      // on this half's own log so an operator/agent can see WHY the value was not taken.
      if (applied.reason === 'blank-over-content' && typeof applied.documentId === 'string') {
        ctx.log('blank-over-content', 'document ' + applied.documentId + ' refused an empty set over ' + String(surfaceOf(surfaces, applied.documentId).html.length) + ' characters of model html; the model is painted back');
        paintWithRetry(surfaceOf(surfaces, applied.documentId), 0, payload && payload.restore === true);
      }
      return { status: 'refused', reason: applied.reason };
    }
    current = applied.documentId;
    // THE REPORT SAYS WHETHER THIS WAS AN EDIT OR AN ADOPTION (D-95): ownEdit is true only on the operator's own doors.
    if (applied.changed === true) announce(applied.documentId, applied.held, ownEdit !== true);
    var restore = payload && payload.restore === true;
    // THE PAINT IS NOT CONDITIONAL ON 'changed': the page's own apply re-installs the authored (EMPTY) nodes, so an
    // unchanged model still has to put the document back — the drift check is what decides, not the model's verdict.
    paintWithRetry(applied.held, 0, restore);
    return { status: applied.status, documentId: applied.documentId };
  }
  // THE STAGE'S SET: the only cross-module route into a surface. The payload is applied locally and answered on the bus.
  ctx.events.on(STAGE_SET, function (event) {
    if (!event || !event.data) return;
    // AN ADOPTION (not an edit): the report carries adopted:true, so the record is not written by a mode switch (D-95).
    apply(event.data, false);
  });
  // **THE STAGE'S READ ARM (W2)**: an HTML document in 'read' is rendered HERE, by the sanitizer's owner. The stage forwards
  // the payload (it sanitizes nothing); this module sanitizes ONCE and paints its own authored node.
  ctx.events.on(STAGE_READ, function (event) {
    if (!event || !event.data) return;
    var data = event.data;
    if (typeof data.html !== 'string') return;
    if (typeof data.readId === 'string' && data.readId !== '') wireIds.read = data.readId;
    if (typeof data.pageId === 'string') wireIds.pageId = data.pageId;
    var clean = sanitizeHtml(data.html);
    // THE READ ARM IS A VIEW OF A DOCUMENT, NOT AN EDIT: 'current' is left alone (a read never becomes the model a later
    // keystroke writes over) and the paint is drift-only, so a repeated emit costs nothing.
    paintReadWithRetry(clean, 0);
  });
  // THE AGENT-EDIT MIRROR: a main-half 'editor_set' crosses here too (D-377 delivers to the far side unconditionally), so
  // the surface adopts it WITHOUT re-emitting — a re-emit would be the loop that stops a stage's repaint.
  ctx.events.on(OWN_CHANGED, function (event) {
    if (!event || !event.data) return;
    var id = documentIdOf(event.data);
    if (id === '') return;
    var clean = sanitizeHtml(typeof event.data.html === 'string' ? event.data.html : '');
    surfaces[id] = {
      html: clean,
      text: typeof event.data.text === 'string' ? event.data.text : textFromHtml(clean),
      caret: numberOr(event.data.caret, 0),
      scroll: numberOr(event.data.scroll, 0),
      dirty: event.data.dirty === true,
    };
    current = id;
  });
  // **THE RENDERED ARM'S OWN ACTION** (\`editor-html-set\`, the node the stage authors with \`contenteditable="true"\`): a
  // contenteditable gets NO argument from the host bridge (the host reads the DOM), so the html comes from the node; a
  // synthetic \`provident.dispatch\` passes the html directly. Either way the html goes THROUGH THE SANITIZER, so the model
  // never holds anything the allow-list refused.
  ctx.action('editor-html-set', function (context, value) {
    var html = null;
    if (typeof value === 'string') html = value;
    else {
      var node = nodeFor('rendered');
      if (!node) return { status: 'refused', reason: 'surface-unavailable' };
      html = String(node.innerHTML);
    }
    if (current === '') return { status: 'refused', reason: 'no-document' };
    // NEVER PERSIST A BLANK SURFACE OVER CONTENT: the page's own apply re-installs the authored (empty) node and the module's
    // paint can land a frame later, so an empty DOM read against a non-empty model is the paint, not the operator.
    if (String(html).trim() === '' && surfaceOf(surfaces, current).html !== '') {
      return { status: 'unchanged', documentId: current };
    }
    // THE OPERATOR'S POSITION RIDES WITH THE EDIT (U7a): read from the nodes this module owns.
    // THE OPERATOR'S OWN DOOR: this IS an edit, and its report says so (adopted:false).
    return apply({ documentId: current, html: html, caret: liveCaret('rendered'), scroll: liveScroll() }, true);
  });
  // **THE SOURCE ARM'S ACTION (\`editor-html-source-set\`, W2)**: a textarea DOES pass its value (the host bridge's rule) and
  // the value is RAW HTML — applied THROUGH THE SANITIZER, then painted into both arms so a toggle back shows the edits
  // rendered. This is the door a typed \`<script>\` comes through, and it cannot survive the sanitizer.
  ctx.action('editor-html-source-set', function (context, value) {
    if (typeof value !== 'string') return { status: 'refused', reason: 'value-required' };
    if (current === '') return { status: 'refused', reason: 'no-document' };
    return apply({ documentId: current, html: value, caret: liveCaret('source'), scroll: liveScroll() }, true);
  });
  ctx.action('editor-html-read', function (context) {
    var held = surfaceOf(surfaces, current);
    return answerOf(current, held);
  });
  ctx.log('provident-editor-html', 'editor client surface: subscribes module:provident-stage.editor-set + .editor-read, paints the rendered arm, its source arm and the read arm, emits editor-changed');
}`

const manifest: AppModuleManifest = {
  name: 'provident-editor-html',
  // 1.2.0 — D-95 (`2026-12-18`): `applyTo` REFUSES an empty document over a standing model (`blank-over-content`) — the
  // rendered arm's DOM door's rule, now on every door into the model (the stage's `editor-set`, the source arm, the tool,
  // the mirror) — and the client half paints the standing model into the just-re-authored node instead of leaving a blank
  // surface. The comparison is on the TEXT. No tool, no event and no answer member changed.
  version: '1.2.0',
  capabilities: {
    // BARE TOOL NAMES ARE ALSO A GLOBAL DECLARATION DOMAIN: the foundation's registry keys `capabilities.tools` by the
    // BARE id, so two modules declaring the same name get a logged `declaration-duplicate` on the next census change
    // (the MCP names `module:<module>.<tool>`, the handlers and the public aliases are per-module and unaffected). The two
    // editors therefore declare the SAME two names BY DESIGN — they are the spec's surface (§2) — and the drop is
    // catalogued as a foundation/documentation gap instead of being worked around with two spellings of one surface.
    panes: [],
    tools: ['editor_set', 'editor_read'],
    publicTools: [
      { tool: 'editor_set', name: 'editor_html_set' },
      { tool: 'editor_read', name: 'editor_html_read' },
    ],
    // **ONE SHEET, AND WHY IT IS DECLARED (W2)**: the html document's TYPOGRAPHY (headings, lists, code, quotes, links) is
    // shared by the two rendered arms — the contenteditable and the read arm — so it belongs in a composed sheet paid for
    // ONCE (a per-element inline style is repeated on every paint and the agent read pays for it, D-54). Presentation only:
    // the module still owns no data, and the CLASS it styles (\`html-doc\`) is the one the STAGE authors on the nodes it owns.
    styles: [{
      id: 'provident-editor-html-sheet',
      text: '.html-doc{display:block;margin:0.5rem 0;padding:0.15rem 0;border:0;background:transparent;min-height:10rem;'
        + 'line-height:1.55;font-size:0.95rem;color:#1d2733}'
        // NO EDITOR BOX WHEN UNFOCUSED; a focus outline is the only chrome, which is what makes the surface read as the
        // DOCUMENT rather than as a form control. A reading surface never takes the focus ring.
        + '.html-doc:focus{outline:2px solid #7fa6d0;outline-offset:2px}'
        + '.html-doc h1{font-size:1.6rem;margin:0.7rem 0 0.35rem;line-height:1.2}'
        + '.html-doc h2{font-size:1.35rem;margin:0.6rem 0 0.3rem;line-height:1.25}'
        + '.html-doc h3{font-size:1.18rem;margin:0.55rem 0 0.25rem}'
        + '.html-doc p{margin:0.45rem 0}'
        + '.html-doc strong,.html-doc b{font-weight:700}'
        + '.html-doc em,.html-doc i{font-style:italic}'
        + '.html-doc ul,.html-doc ol{margin:0.45rem 0 0.45rem 1.5rem;padding:0}'
        + '.html-doc li{margin:0.12rem 0}'
        + '.html-doc code{font-family:monospace;background:#f2f5f8;border-radius:3px;padding:0 0.2rem;font-size:0.9em}'
        + '.html-doc pre{background:#f2f5f8;border:1px solid #e0e6ec;border-radius:4px;padding:0.45rem;overflow:auto;margin:0.5rem 0;white-space:pre-wrap}'
        + '.html-doc pre code{background:transparent;padding:0}'
        + '.html-doc blockquote{margin:0.5rem 0;padding-left:0.7rem;border-left:3px solid #c7d2dc;color:#44525f}'
        + '.html-doc blockquote p{margin:0.2rem 0}'
        + '.html-doc a{color:#2f6fa8;text-decoration:underline}',
    }],
  },
  entry,
  client,
}

export default manifest
