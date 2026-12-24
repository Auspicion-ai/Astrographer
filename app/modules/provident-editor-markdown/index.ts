// modules/provident-editor-markdown/index.ts — THE GENERIC MARKDOWN EDITOR (SPEC-modular-split §2, unit U1), and — since W1
// — **THE MARKDOWN DOCUMENT'S RENDERER, SERIALIZER AND INLINE (WYSIWYG) SURFACE**.
//
// A VIEW module: it owns NO data, so it is reusable in another app unchanged. Its capability block is `tools` +
// `publicTools` (+ one `styles` sheet, presentation only) and nothing else — `panes: []`, no templates, no storage, no
// families, no addresses, no settings, and no `requires` (a requires range can refuse the WHOLE module at admission, and a
// reusable editor must load with every astrographer module absent — the A2 row).
//
// **WHAT W1 CHANGED, and why.** The stage used to author a `<textarea id="editor-md-surface">` and this module treated its
// value as plain text: a markdown document was edited in a raw text box. The surface is now the RENDERED DOCUMENT — an
// authored `contenteditable` div the module PAINTS with `renderMarkdown(text)`, and the operator edits IN PLACE: on `input`
// the module reads the DOM, runs it through `serializeHtml` (its own allow-list first), and the MODEL stays markdown text.
// `editor_set`/`editor_read` keep their shapes (`text`, `caret`, `scroll`, `dirty`, `sanitized:false`) and ADD `html` (the
// rendered form) — additive, so a caller sees no difference except that the surface is rich now. A per-page `source` arm
// (`<textarea id="editor-md-source">`, authored and kept in sync by this module) is the escape hatch; the MODE that chooses
// between the two arms is the STAGE's page-local view state (`surfaceMode`), never this module's — the module paints both
// arms and whoever authors the page decides which one is displayed.
//
// Both directions of the surface are the framework's own, in this order:
//   · the MAIN half answers the module's two own-module tools — `editor_set` / `editor_read` (the agent surface, and the
//     public aliases `<appNamespace>.editor_md_set` / `.editor_md_read`). It ALSO subscribes to its own `editor-changed`,
//     so an edit the operator makes in the realm is what `editor_read` answers (the agent reads the operator's markdown, not
//     only the last value it set itself); a change adopted from the surface raises `dirty` exactly like a set does, and an
//     echo of this half's own emit does not (the read's de-duplication must survive its own event).
//   · the EVENT surface is the cross-module route. Tools cannot cross a module boundary (the review's §4 answer:
//     `ctx.call` is own-module only, `call-foreign` otherwise), so the editor SUBSCRIBES to
//     `module:provident-stage.editor-set` (D-375: a listener may name ANY module event) and EMITS its own
//     `module:provident-editor-markdown.editor-changed` (D-375: an emit is namespaced to the emitter).
//
// **THE RENDERER AND THE SERIALIZER ARE BOUNDED AND LOCAL** (no dependency, no shared bundle import — a module cannot import
// another module's runtime code). Supported: h1–h6, paragraphs, `**bold**`, `*italic*`, `` `code` ``, fenced code blocks,
// unordered and ordered lists (ONE level of nesting), blockquote, links `[t](url)` (http/https only) and a horizontal rule.
// Everything else is literal TEXT in both directions — never dropped, never mangled: the renderer only transforms what it
// recognises (so an unsupported construct is escaped and survives as text) and the serializer emits unsupported HTML as its
// TEXT CONTENT (a `<table>` keeps its cells' words and loses its tags). The serializer's input is the DOM's `innerHTML`, so it
// sanitizes through the module's own allow-list as it walks: `<script>`/`<style>`/`<iframe>`/`<object>` are dropped WITH their
// content, every event attribute is dropped (no attribute except an `http(s)` `href` is ever read), and a browser `<div>`/`<br>`
// becomes a PARAGRAPH BREAK.
//
// WHAT IT DOES NOT DO: it never writes a family or a store address — the CONSUMER decides where the value goes. The
// surface is in-memory per document (a stateless view + local caret/scroll), so a restart is a blank editor, by design.
//
// `dirty` means CHANGED SINCE THE HOST LAST READ IT: `editor_set` raises it when the value/caret/scroll actually moved (a
// set that changes nothing is NOT an edit and emits nothing — a reconcile loop in the stage would otherwise storm), and
// `editor_read` answers the flag it saw and then clears it. The same value is on the emitted payload.
import type { AppModuleManifest } from '../module-types.js'

/** The surface model, the markdown renderer/serializer and the caret helpers, authored ONCE and shared by BOTH halves (the
 *  halves are separate function strings, so the shared block is interpolated into each rather than imported — a module cannot
 *  import another module's runtime code, and the two editors must each stand alone at admission). */
const SURFACE_HELPERS = `
  var NL = String.fromCharCode(10);
  var TAB = String.fromCharCode(9);
  var CR = String.fromCharCode(13);
  var FF = String.fromCharCode(12);
  var NBSP = String.fromCharCode(160);
  var STAR = String.fromCharCode(42);
  var TICK = String.fromCharCode(96);
  var OPEN_BRACKET = String.fromCharCode(91);
  var CLOSE_BRACKET = String.fromCharCode(93);
  var OPEN_PAREN = String.fromCharCode(40);
  var CLOSE_PAREN = String.fromCharCode(41);
  var LINK_TEST = new RegExp('^https?:', 'i');
  var NUMERIC_ENTITY = new RegExp('&#([0-9]+);', 'g');
  // THE SERIALIZER'S ALLOW-LIST (this module's own, never the html editor's): an element in DROPPED_BLOCKS loses its content
  // too, everything else keeps its TEXT (an unsupported tag is transparent, so nothing an operator typed disappears).
  var DROPPED_BLOCKS = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, NOSCRIPT: 1, TEMPLATE: 1 };
  var BLOCK_BREAK_TAGS = { DIV: 1, P: 1, BR: 1, SECTION: 1, ARTICLE: 1, HEADER: 1, FOOTER: 1 };
  var HEADING_TAGS = { H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1 };
  function documentIdOf(args) {
    if (!args || typeof args.documentId !== 'string') return '';
    return args.documentId.trim();
  }
  function numberOr(value, fallback) {
    var held = typeof value === 'number' ? value : (typeof value === 'string' && value !== '' ? Number(value) : NaN);
    if (!isFinite(held) || held < 0) return fallback;
    return Math.floor(held);
  }
  // THE PLAIN-TEXT SURFACE NEVER KEEPS MARKUP: a payload that carries html contributes its TEXT and nothing else. This is
  // not a sanitizer (its answer is text, so no element or attribute can survive it); the serializer below is.
  function plainTextFromHtml(html) {
    var source = String(html === null || html === undefined ? '' : html);
    var marked = source
      .replace(new RegExp('</(p|div|li|h1|h2|h3|blockquote|pre)>', 'gi'), NL)
      .replace(new RegExp('<br[^>]*>', 'gi'), NL);
    return marked.replace(new RegExp('<[^>]*>', 'g'), '').trim();
  }
  // THE MARKER RUN (DR-1's corollary, SPEC §11.12): one to six '#' plus zero-or-more separator spaces/tabs, anchored.
  var MARKER_RUN = new RegExp('^#{1,6}[ ' + TAB + ']*');
  // **THE BLANK PREDICATE — MARKER-BLIND, AND THE FROZEN ONE** (DR-15, SPEC §11.8; DR-1's corollary, §11.12): the line is
  // TRIMMED first, then the run is stripped, then trimmed again; empty => blank, and a document is blank when EVERY line is.
  // '#' alone is blank (a marker-only document is empty — §11.12), which is why the trim comes BEFORE the strip: the parser
  // reads an indented run as a run, and the rendered door cannot tell '#' from '# ' anyway (the serializer trims both).
  function isBlankDocument(text) {
    var lines = String(text === null || text === undefined ? '' : text).split(NL);
    for (var at = 0; at < lines.length; at = at + 1) {
      if (lines[at].trim().replace(MARKER_RUN, '').trim() !== '') return false;
    }
    return true;
  }
  function surfaceOf(surfaces, id) {
    var held = surfaces[id];
    if (held) return held;
    return { text: '', caret: 0, scroll: 0, dirty: false };
  }
  function answerOf(id, held) {
    return {
      documentId: id,
      text: held.text,
      caret: held.caret,
      scroll: held.scroll,
      dirty: held.dirty,
      sanitized: false,
      // THE RENDERED FORM, ADDITIVE (W1): the same function the surface is painted with, so the agent and the operator read
      // one document. '' for an empty surface, never absent.
      html: renderMarkdown(held.text),
    };
  }
  // APPLY ONE PAYLOAD TO THE SURFACE: the one place a value, a caret and a scroll become a surface record, and the one
  // place that decides whether an EDIT happened. Both halves use it, so the tool path and the event path cannot drift.
  function applyTo(surfaces, payload) {
    var id = documentIdOf(payload);
    if (id === '') return { status: 'refused', reason: 'document-required' };
    var text = typeof payload.text === 'string' ? payload.text : (typeof payload.html === 'string' ? plainTextFromHtml(payload.html) : null);
    if (text === null) return { status: 'refused', reason: 'text-required' };
    var before = surfaceOf(surfaces, id);
    var caret = numberOr(payload.caret, before.caret);
    var scroll = numberOr(payload.scroll, before.scroll);
    var changed = before.text !== text || before.caret !== caret || before.scroll !== scroll;
    var held = { text: text, caret: caret, scroll: scroll, dirty: changed === true ? true : before.dirty };
    surfaces[id] = held;
    return { status: changed === true ? 'applied' : 'unchanged', documentId: id, held: held, changed: changed === true };
  }

  // ---- THE MARKDOWN RENDERER (bounded: the constructs the module supports, everything else is literal text) -----------
  function escapeHtml(text) {
    return String(text === null || text === undefined ? '' : text)
      .split('&').join('&amp;')
      .split('<').join('&lt;')
      .split('>').join('&gt;');
  }
  function escapeAttribute(text) {
    return escapeHtml(text).split('"').join('&quot;');
  }
  // ONE DECODE PASS (named + numeric), the html editor's rule applied to the serializer's text: "&amp;lt;" reads back as
  // "&lt;", never as "<".
  function decodeEntities(text) {
    var held = String(text === null || text === undefined ? '' : text)
      .split('&lt;').join('<')
      .split('&gt;').join('>')
      .split('&quot;').join('"')
      .split('&#39;').join(String.fromCharCode(39))
      .split('&apos;').join(String.fromCharCode(39))
      .split('&nbsp;').join(' ')
      .split('&amp;').join('&');
    return held.replace(NUMERIC_ENTITY, function (whole, digits) {
      var code = Number(digits);
      if (!isFinite(code) || code < 1 || code > 1114111) return whole;
      return String.fromCodePoint(code);
    });
  }
  // THE CLOSING DELIMITER OF AN EMPHASIS RUN: the first run of the marker that is not preceded by the marker itself (so a
  // bold closer is "**" and a single "*" inside the run means "not a valid bold"). -1 answers "no valid closer".
  function delimiterAt(text, from, width) {
    var at = from;
    while (at < text.length) {
      if (text.charAt(at) !== STAR) { at = at + 1; continue; }
      if (width === 1) return at;
      if (text.charAt(at + 1) === STAR) return at;
      return -1;
    }
    return -1;
  }
  // THE INLINE PASS: a left-to-right scanner (no regex, so no escaping hazard in the artifact) over ALREADY-ESCAPED text.
  // Only the recognised constructs are transformed; every other character is emitted as it stands, which is what keeps an
  // unsupported construct visible as text.
  function inlineHtml(escaped) {
    var text = String(escaped === null || escaped === undefined ? '' : escaped);
    var out = '';
    var i = 0;
    while (i < text.length) {
      var ch = text.charAt(i);
      if (ch === TICK) {
        var closeTick = text.indexOf(TICK, i + 1);
        if (closeTick > i + 1) {
          out = out + '<code>' + text.slice(i + 1, closeTick) + '</code>';
          i = closeTick + 1;
          continue;
        }
      }
      if (ch === STAR) {
        if (text.charAt(i + 1) === STAR) {
          var bold = delimiterAt(text, i + 2, 2);
          if (bold > i + 2) {
            out = out + '<strong>' + text.slice(i + 2, bold) + '</strong>';
            i = bold + 2;
            continue;
          }
        }
        var italic = delimiterAt(text, i + 1, 1);
        if (italic > i + 1) {
          out = out + '<em>' + text.slice(i + 1, italic) + '</em>';
          i = italic + 1;
          continue;
        }
      }
      if (ch === OPEN_BRACKET) {
        var closeLabel = text.indexOf(CLOSE_BRACKET, i + 1);
        if (closeLabel > i + 1 && text.charAt(closeLabel + 1) === OPEN_PAREN) {
          var closeUrl = text.indexOf(CLOSE_PAREN, closeLabel + 2);
          if (closeUrl > closeLabel + 2) {
            var url = text.slice(closeLabel + 2, closeUrl);
            if (LINK_TEST.test(url) === true) {
              out = out + '<a href="' + escapeAttribute(url) + '" rel="noreferrer noopener">' + text.slice(i + 1, closeLabel) + '</a>';
              i = closeUrl + 1;
              continue;
            }
          }
        }
      }
      out = out + ch;
      i = i + 1;
    }
    return out;
  }
  function listKindOf(line) {
    if (new RegExp('^[-*+][ ]+').test(line)) return 'ul';
    if (new RegExp('^[0-9]+[.][ ]+').test(line)) return 'ol';
    return '';
  }
  function indentOf(line) {
    var at = 0;
    while (at < line.length && (line.charAt(at) === ' ' || line.charAt(at) === TAB)) at = at + 1;
    return at;
  }
  function stripListMarker(line, kind) {
    return kind === 'ol' ? line.replace(new RegExp('^[0-9]+[.][ ]+'), '') : line.replace(new RegExp('^[-*+][ ]+'), '');
  }
  function isHorizontalRule(trimmed) {
    return new RegExp('^(-{3,}|[*]{3,}|_{3,})$').test(trimmed);
  }
  function isParagraphBreaker(trimmed) {
    if (trimmed === '') return true;
    if (trimmed.indexOf('\`\`\`') === 0) return true;
    if (isHorizontalRule(trimmed) === true) return true;
    if (new RegExp('^(#{1,6})[ ]+').test(trimmed) === true) return true;
    if (trimmed.charAt(0) === '>') return true;
    return listKindOf(trimmed) !== '';
  }
  // ONE LIST, ONE LEVEL OF NESTING (the contract's bound): a deeper line joins its preceding item as a child list, and a
  // second level of indentation is flattened into that child rather than invented.
  function parseList(lines, start) {
    var items = [];
    var i = start;
    while (i < lines.length) {
      var raw = lines[i];
      var trimmed = raw.trim();
      var kind = listKindOf(trimmed);
      if (kind === '') break;
      var content = stripListMarker(trimmed, kind);
      if (indentOf(raw) >= 2 && items.length > 0) items[items.length - 1].children.push({ kind: kind, text: content });
      else items.push({ kind: kind, text: content, children: [] });
      i = i + 1;
    }
    return { items: items, next: i, kind: items.length > 0 ? items[0].kind : 'ul' };
  }
  function renderList(parsed) {
    var html = '<' + parsed.kind + '>';
    for (var i = 0; i < parsed.items.length; i = i + 1) {
      var item = parsed.items[i];
      html = html + '<li>' + inlineHtml(escapeHtml(item.text));
      if (item.children.length > 0) {
        var childKind = item.children[0].kind;
        html = html + '<' + childKind + '>';
        for (var c = 0; c < item.children.length; c = c + 1) html = html + '<li>' + inlineHtml(escapeHtml(item.children[c].text)) + '</li>';
        html = html + '</' + childKind + '>';
      }
      html = html + '</li>';
    }
    return html + '</' + parsed.kind + '>';
  }
  // **THE RENDERER**: markdown text → the HTML the surface is painted with. Fenced code keeps its content LITERAL (a fence is
  // the escape mechanism), every other line goes through escape + the inline pass.
  function renderMarkdown(source) {
    var lines = String(source === null || source === undefined ? '' : source).split(NL);
    var out = [];
    var i = 0;
    while (i < lines.length) {
      var trimmed = lines[i].trim();
      if (trimmed === '') { i = i + 1; continue; }
      if (trimmed.indexOf('\`\`\`') === 0) {
        var code = [];
        i = i + 1;
        while (i < lines.length && lines[i].trim().indexOf('\`\`\`') !== 0) { code.push(lines[i]); i = i + 1; }
        if (i < lines.length) i = i + 1;
        out.push('<pre><code>' + escapeHtml(code.join(NL)) + '</code></pre>');
        continue;
      }
      if (isHorizontalRule(trimmed) === true) { out.push('<hr>'); i = i + 1; continue; }
      var heading = new RegExp('^(#{1,6})[ ]+(.*)$').exec(trimmed);
      if (heading !== null) {
        var level = heading[1].length;
        out.push('<h' + level + '>' + inlineHtml(escapeHtml(heading[2].trim())) + '</h' + level + '>');
        i = i + 1;
        continue;
      }
      if (trimmed.charAt(0) === '>') {
        var quoted = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '>') {
          quoted.push(lines[i].trim().replace(new RegExp('^>[ ]?'), ''));
          i = i + 1;
        }
        out.push('<blockquote><p>' + inlineHtml(escapeHtml(quoted.join(' '))) + '</p></blockquote>');
        continue;
      }
      if (listKindOf(trimmed) !== '') {
        var parsed = parseList(lines, i);
        out.push(renderList(parsed));
        i = parsed.next;
        continue;
      }
      var paragraph = [];
      while (i < lines.length && isParagraphBreaker(lines[i].trim()) === false) { paragraph.push(lines[i].trim()); i = i + 1; }
      out.push('<p>' + inlineHtml(escapeHtml(paragraph.join(' '))) + '</p>');
    }
    return out.join('');
  }

  // ---- THE SERIALIZER (the DOM's html → markdown; its own allow-list, no attribute but an http(s) href) -----------------
  function isSpace(ch) {
    return ch === ' ' || ch === NL || ch === CR || ch === TAB || ch === FF;
  }
  function isLetterCode(code) {
    return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
  }
  // ONE TAG TOKEN (the html editor's scanner shape): comments/doctypes are recognised so they cannot smuggle markup through;
  // a character that cannot start a tag name answers null and is emitted as literal text by the caller.
  function readMarkupTag(source, at) {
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
    if (isLetterCode(source.charCodeAt(i)) === false) return null;
    var nameStart = i;
    while (i < source.length) {
      var code = source.charCodeAt(i);
      if (isLetterCode(code) === true || (code >= 48 && code <= 57) || code === 45 || code === 58 || code === 95) { i = i + 1; continue; }
      break;
    }
    var name = source.slice(nameStart, i).toUpperCase();
    var attributes = [];
    while (i < source.length) {
      while (i < source.length && isSpace(source.charAt(i)) === true) i = i + 1;
      if (i >= source.length) break;
      var ch = source.charAt(i);
      if (ch === '>') { i = i + 1; break; }
      if (ch === '/' && source.charAt(i + 1) === '>') { i = i + 2; break; }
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
    return { comment: false, end: i, name: name, closing: closing, attributes: attributes };
  }
  function hrefOf(tag) {
    if (tag === null || tag.attributes === undefined) return null;
    for (var a = 0; a < tag.attributes.length; a = a + 1) {
      if (tag.attributes[a].name !== 'href') continue;
      var value = String(tag.attributes[a].value === null ? '' : tag.attributes[a].value).trim();
      if (LINK_TEST.test(value) === true) return value;
    }
    return null;
  }
  // **THE SERIALIZER**: walks the html's tokens into a block list, then joins the blocks with a blank line. A block the
  // allow-list does not know keeps its TEXT and loses its tag; \`<script>\`/\`<style>\`/\`<iframe>\`/\`<object>\` keep nothing.
  function serializeHtml(html) {
    var source = String(html === null || html === undefined ? '' : html);
    var blocks = [];
    var paragraph = '';
    var listStack = [];
    var quote = false;
    var pre = null;
    var heading = null;
    var links = [];
    function collapse(text) {
      return String(text).split(NBSP).join(' ').replace(new RegExp('[' + ' ' + TAB + CR + FF + ']+', 'g'), ' ');
    }
    function flushParagraph() {
      var text = paragraph.trim();
      if (text !== '') blocks.push(text);
      paragraph = '';
    }
    function flushHeading() {
      if (heading === null) return;
      var text = paragraph.trim();
      if (text !== '') blocks.push(new Array(heading.level + 1).join('#') + ' ' + text);
      heading = null;
      paragraph = '';
    }
    function flushQuote() {
      if (quote !== true) return;
      var text = paragraph.trim();
      if (text !== '') blocks.push('> ' + text);
      quote = false;
      paragraph = '';
    }
    // ONE LIST AT A TIME (the renderer's one-level bound): a list opened inside an item joins that item's CHILDREN; the
    // outermost list becomes a block whose lines carry the markers.
    function closeList() {
      if (listStack.length === 0) return;
      var top = listStack.pop();
      if (listStack.length > 0) {
        var parent = listStack[listStack.length - 1];
        if (parent.items.length > 0) {
          var owner = parent.items[parent.items.length - 1];
          for (var c = 0; c < top.items.length; c = c + 1) owner.children.push({ kind: top.kind, text: top.items[c].text });
        }
        return;
      }
      var lines = [];
      for (var j = 0; j < top.items.length; j = j + 1) {
        lines.push((top.kind === 'ol' ? String(j + 1) + '. ' : '- ') + top.items[j].text);
        for (var k = 0; k < top.items[j].children.length; k = k + 1) {
          lines.push('  ' + (top.items[j].children[k].kind === 'ol' ? String(k + 1) + '. ' : '- ') + top.items[j].children[k].text);
        }
      }
      if (lines.length > 0) blocks.push(lines.join(NL));
    }
    // AN OPEN LINK WRAPS THE TEXT IT ENCLOSED (the model's \`[text](url)\`); an href that failed the allow-list was never
    // recorded, so its label stays plain text.
    function closeInline() {
      while (links.length > 0) {
        var opened = links.pop();
        var at = opened.at <= paragraph.length ? opened.at : paragraph.length;
        paragraph = paragraph.slice(0, at) + '[' + paragraph.slice(at) + '](' + opened.href + ')';
      }
    }
    function flushAll() {
      closeInline();
      flushHeading();
      flushParagraph();
      flushQuote();
      while (listStack.length > 0) closeList();
    }
    function addText(raw) {
      if (pre !== null) { pre.text = pre.text + raw; return; }
      paragraph = paragraph + collapse(raw);
    }
    function fillItem() {
      if (listStack.length === 0) return;
      var top = listStack[listStack.length - 1];
      if (top.items.length === 0) { paragraph = ''; return; }
      var item = top.items[top.items.length - 1];
      closeInline();
      var text = paragraph.trim();
      if (text !== '') item.text = item.text === '' ? text : item.text + ' ' + text;
      paragraph = '';
    }
    var i = 0;
    while (i < source.length) {
      var lt = source.indexOf('<', i);
      if (lt < 0) { addText(source.slice(i)); break; }
      if (lt > i) addText(source.slice(i, lt));
      var tag = readMarkupTag(source, lt);
      if (tag === null) { addText('<'); i = lt + 1; continue; }
      i = tag.end;
      if (tag.comment === true) continue;
      var name = tag.name;
      if (DROPPED_BLOCKS[name] === 1 && tag.closing !== true) {
        var lowered = source.toLowerCase();
        var closer = '</' + name.toLowerCase();
        var closeAt = lowered.indexOf(closer, i);
        if (closeAt < 0) { i = source.length; }
        else {
          var closeGt = source.indexOf('>', closeAt);
          i = closeGt < 0 ? source.length : closeGt + 1;
        }
        continue;
      }
      if (DROPPED_BLOCKS[name] === 1) continue;
      if (name === 'PRE') {
        if (tag.closing === true) {
          if (pre !== null) {
            blocks.push('\`\`\`' + NL + pre.text.split(NBSP).join(' ') + NL + '\`\`\`');
            pre = null;
          }
          continue;
        }
        flushAll();
        pre = { text: '' };
        continue;
      }
      if (pre !== null) continue;
      if (HEADING_TAGS[name] === 1) {
        if (tag.closing === true) { flushHeading(); continue; }
        flushAll();
        heading = { level: Number(name.charAt(1)) };
        continue;
      }
      if (name === 'BLOCKQUOTE') {
        if (tag.closing === true) { flushQuote(); continue; }
        flushAll();
        quote = true;
        continue;
      }
      if (name === 'UL' || name === 'OL') {
        if (tag.closing === true) { closeList(); continue; }
        // A LIST OPENED INSIDE AN ITEM IS THAT ITEM'S CHILD LIST: the item's own text is closed FIRST (it must not leak out
        // as a paragraph, and it must not be lost when the nested list lands), and the nested list is pushed above it.
        if (listStack.length > 0) fillItem();
        else flushParagraph();
        listStack.push({ kind: name === 'OL' ? 'ol' : 'ul', items: [] });
        continue;
      }
      if (name === 'LI') {
        if (tag.closing === true) { fillItem(); continue; }
        if (listStack.length > 0) listStack[listStack.length - 1].items.push({ text: '', children: [] });
        paragraph = '';
        continue;
      }
      if (name === 'STRONG' || name === 'B') {
        paragraph = paragraph + STAR + STAR;
        continue;
      }
      if (name === 'EM' || name === 'I') {
        paragraph = paragraph + STAR;
        continue;
      }
      if (name === 'CODE') {
        paragraph = paragraph + TICK;
        continue;
      }
      if (name === 'A') {
        if (tag.closing === true) {
          if (links.length > 0) {
            var href = links.pop();
            var at = href.at <= paragraph.length ? href.at : paragraph.length;
            paragraph = paragraph.slice(0, at) + '[' + paragraph.slice(at) + '](' + href.href + ')';
          }
          continue;
        }
        var target = hrefOf(tag);
        if (target !== null) links.push({ href: target, at: paragraph.length });
        continue;
      }
      if (name === 'HR') { flushAll(); blocks.push('---'); continue; }
      if (BLOCK_BREAK_TAGS[name] === 1) {
        // A browser \`<div>\`/\`<br>\` IS A PARAGRAPH BREAK (the contract's rule), and inside a list item or a quote it is that
        // block's own break (the item/quote is closed by its own tag), never a lost line.
        if (quote === true) continue;
        if (listStack.length > 0) { if (paragraph.trim() !== '') paragraph = paragraph + ' '; continue; }
        flushAll();
        continue;
      }
      // ANY OTHER TAG IS TRANSPARENT: its text survives, its markup does not.
    }
    flushAll();
    var out = [];
    for (var b = 0; b < blocks.length; b = b + 1) {
      var block = String(blocks[b]).trim();
      if (block !== '') out.push(block);
    }
    return out.join(NL + NL);
  }
  // THE CARET OF A CONTENTEDITABLE (the html editor's helper shape): a character offset within the element counted over its
  // own text, and the inverse that walks the text nodes back to it. Both are no-ops outside a real document, so the module's
  // tools stay testable without a renderer.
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
  // THE END OF THE LIVE SELECTION (the formatting chords): a selected word becomes bold/italic and typing then CONTINUES the
  // run, which is what the operator means by "make this bold and keep writing" — a caret restored to the START would put the
  // next character outside the markers.
  function richSelectionEnd(node) {
    if (typeof document === 'undefined' || typeof window === 'undefined' || !window.getSelection || !node) return null;
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    var range = selection.getRangeAt(0);
    if (!node.contains(range.endContainer)) return null;
    var pre = document.createRange();
    pre.selectNodeContents(node);
    pre.setEnd(range.endContainer, range.endOffset);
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
  // **THE MODEL-SPACE CARET (D-127's corrected re-base; \`MDL-UT-24/b1..b3\`)**: a DOM offset counts the surface's TEXT, so it is
  // a MODEL offset only up to the constructs' delimiters — the DOM carries a \`<b>\` element (zero text) where the model carries
  // \`**\` (TWO characters), and a toggle-off removes a delimiter the model still has to lose. The width therefore cannot be a
  // constant sign added to the DOM offset. The alignment source is the model's OWN plain text — \`renderMarkdown\` then
  // \`plainTextFromHtml\`, the renderer's inverse — and the walk consumes the model one character at a time: a character the plain
  // text carries advances both, a delimiter the rendered surface does not show advances only the model. So a prior \`**one**\`
  // is skipped rather than counted, a collapsed chord (no delimiter inserted) maps to itself, and the answer is a MODEL position
  // clamped to \`[0, model.length]\` — it can never exceed the document the record holds.
  function modelCaretOf(text, domOffset) {
    var model = String(text === null || text === undefined ? '' : text);
    var plain = plainTextFromHtml(renderMarkdown(model));
    var target = typeof domOffset === 'number' && isFinite(domOffset) ? Math.floor(domOffset) : 0;
    if (target < 0) target = 0;
    if (target > plain.length) target = plain.length;
    var at = 0;
    var read = 0;
    while (at < model.length && read < target) {
      if (model.charAt(at) === plain.charAt(read)) { at = at + 1; read = read + 1; continue; }
      at = at + 1;
    }
    return at;
  }
  // THE RECONCILE HELPER — the html editor's \`reconcileSurface\` shape, copied rather than imported (a module cannot import
  // another module's runtime code): nothing is written when the DOM already matches, and a FOCUSED surface keeps its caret
  // because the offset is read BEFORE the replace and restored AFTER it.
  function reconcileSurface(node, html, caret, preferCaret) {
    if (typeof document === 'undefined' || typeof window === 'undefined' || !node) return false;
    var wanted = String(html === null || html === undefined ? '' : html);
    if (String(node.innerHTML) === wanted) return false;
    var focused = document.activeElement === node;
    // THE LIVE CARET WINS BY DEFAULT (that is where the operator is typing); \`preferCaret\` is this module's ONE extension to
    // the html editor's shape, for the formatting chords: the selection was RE-READ before the command and its END is the
    // position typing should continue from, so the live (now possibly collapsed) selection must not override it.
    var offset = preferCaret === true && typeof caret === 'number' ? caret
      : (focused === true ? richCaretOffset(node) : (typeof caret === 'number' ? caret : null));
    node.innerHTML = wanted;
    if (focused === true || preferCaret === true) {
      if (typeof node.focus === 'function') node.focus();
      setRichCaret(node, offset === null ? String(node.textContent || '').length : offset);
    }
    return true;
  }
`

/** The main half: the tools (the agent surface) and the event OUT. */
const entry = `function (ctx) {
  var MODULE = 'provident-editor-markdown';
  // **THE MAP HAS NO PROTOTYPE (D-128)**: a bare \`{}\` was poisonable — \`documentId:'__proto__'\` replaces the map's prototype,
  // so \`'constructor'\`/\`'toString'\` answer inherited members and an id colliding with a record member name reads a string.
  // A null-prototype map has no inherited members to answer, so \`surfaceOf\`'s own \`if (held)\` lookup is already safe.
  var surfaces = Object.create(null);
  ${SURFACE_HELPERS}
  function announce(id, held) {
    try {
      ctx.events.emit('editor-changed', {
        module: MODULE,
        documentId: id,
        text: held.text,
        caret: held.caret,
        scroll: held.scroll,
        // THE MODE RIDES WITH THE REPORT (U7a): one shape from both halves, and the shell's display record is unchanged.
        mode: 'markdown',
        dirty: held.dirty,
      }, { quiet: true });
    } catch (error) { /* the bus is best effort: a set is never refused because no listener stands */ }
  }
  // **THE OPERATOR'S EDIT IS WHAT THE AGENT READS**: the module's own \`editor-changed\` (the surface's, and this half's own
  // echo) is adopted here, so \`editor_read\` answers the markdown the operator typed instead of the last value the agent set.
  // \`dirty\` is raised by a change and PRESERVED by an echo — adopting the payload's flag would re-dirty a surface the host
  // had already read (this half emits \`dirty:true\` on every edit).
  ctx.events.on('module:provident-editor-markdown.editor-changed', function (event) {
    var data = event && event.data ? event.data : null;
    if (!data || typeof data.text !== 'string') return;
    var id = documentIdOf(data);
    if (id === '') return;
    var before = surfaceOf(surfaces, id);
    var moved = before.text !== data.text;
    surfaces[id] = {
      text: data.text,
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
    // THE READ IS THE HOST'S OBSERVATION: 'dirty' is answered, then cleared. A surface never set stays absent (a read is
    // not a write), so an unopened document answers the empty surface rather than a refusal.
    if (surfaces[id]) surfaces[id] = { text: held.text, caret: held.caret, scroll: held.scroll, dirty: false };
    return answer;
  });
  ctx.log('provident-editor-markdown', 'editor surface: 2 tools, the markdown renderer + serializer, emits editor-changed, no panes and no data');
}`

/** The client half: the event IN (the stage's set), the event OUT, the painting of BOTH arms, the formatting chords and the
 *  two prefixed actions a stage may hand a node. */
const client = `function (ctx) {
  var MODULE = 'provident-editor-markdown';
  // **THE SUBSCRIPTION NAME IS THE CONTRACT** ('D-375'): a listener may name ANY module event, so the stage's name is
  // written out in full here — a rename on either side is a silent dead wire, which is why the battery asserts the round
  // trip rather than the spelling.
  var STAGE_SET = 'module:provident-stage.editor-set';
  var OWN_CHANGED = 'module:provident-editor-markdown.editor-changed';
  // THE TWO AUTHORED IDS THIS MODULE PAINTS: the stage authors them (the rendered contenteditable and the raw-markdown
  // textarea) and the MODE that decides which one is displayed is the STAGE's page-local view state, never this module's.
  var ID_RENDERED = 'editor-md-surface';
  var ID_SOURCE = 'editor-md-source';
  // NO PROTOTYPE (D-128, the same one-line fix as the main half): the stage's \`editor-set\` route takes its id from the
  // payload, so a \`'__proto__'\` write must land as an OWN record and never as the map's prototype.
  var surfaces = Object.create(null);
  var current = '';
  // **THE NODE THIS PAINT BELONGS TO** (W1, D-504): the stage sends the page-scoped WIRE id of each authored surface in its
  // set, because TWO pages can carry the same authored id (\`editor-md-surface\`) and \`getElementById\` answers the earlier one —
  // a paint into the wrong page is exactly the "blank document" failure this unit removes. With a wire id the module resolves
  // \`[data-node-id]\`, and a wire id that does not resolve YET (the apply is a frame behind) is a RETRY, never a fallback to a
  // guessed node. With no wire id at all (a standalone stage that authors the id globally) the id lookup is the fallback.
  var wireIds = { rendered: '', source: '', pageId: '' };
  ${SURFACE_HELPERS}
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
    var authoredId = kind === 'rendered' ? ID_RENDERED : ID_SOURCE;
    var wire = kind === 'rendered' ? wireIds.rendered : wireIds.source;
    if (wire !== '' && typeof document.querySelector === 'function') {
      var exact = document.querySelector('[data-node-id="' + wire + '"]');
      if (exact) return exact;
      // THE WIRE ID DID NOT RESOLVE: a composition has re-minted the page (D-60). Resolve the AUTHORED id INSIDE the page the
      // stage named — the operator's surface — instead of painting a guessed node or giving up.
      return authoredIn(wireIds.pageId, authoredId);
    }
    return authoredIn(wireIds.pageId, authoredId);
  }
  function announce(id, held) {
    try {
      ctx.events.emit('editor-changed', {
        module: MODULE,
        documentId: id,
        text: held.text,
        caret: held.caret,
        scroll: held.scroll,
        // **THE MODE RIDES WITH THE REPORT (U7a)**: the shell keeps \`session.display\` and no longer reads a DOM node it does
        // not own, so the report names which surface the caret belongs to (the shell's record shape is unchanged:
        // {caret, scroll} per document).
        mode: 'markdown',
        dirty: held.dirty,
      }, { quiet: true });
    } catch (error) { /* best effort */ }
  }
  // **THE LIVE CARET AND SCROLL OF THE SURFACE THIS MODULE OWNS (U7a)**: a DOM edit arrives with no payload, so the module
  // reads the position the operator actually left — the rendered arm's selection offset, or the source textarea's own
  // \`selectionStart\` — and reports it with the edit. Without this the shell would only ever hear the position the last SET
  // carried, and the display record would be a stale value rather than the operator's place.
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
  // THE ONE-SHOT RESTORE (U7a): an OPEN hands the editor the caret/scroll the session record holds, and this is the half that
  // can put them back. It is a per-SET flag, never a standing mode: a repaint under a live caret keeps the operator's place.
  function placeHeld(held, prefer) {
    if (prefer !== true || typeof document === 'undefined') return;
    var rendered = nodeFor('rendered');
    var source = nodeFor('source');
    // **A LIVE CARET IS NEVER MOVED (U7a)**: the restore window re-places the RECORD's position after an open, but the moment
    // the operator is in the surface their own selection is the newest fact — so a focused surface is left alone.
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
  function renderedNode() {
    return nodeFor('rendered');
  }
  function sourceNode() {
    return nodeFor('source');
  }
  // **THE FORMATTING CHORDS LIVE ON THE NODE THE MODULE PAINTS, NEVER ON \`window\`** (\`ctrl+b\`/\`ctrl+i\`): a listener on the
  // document would steal the chord from every other control in the app, so the binding is attached to the rendered surface
  // and re-attached after every apply (the pipeline mints a NEW node, and the marker keeps a re-entry from doubling it).
  function bindShortcuts(node) {
    if (!node || node.__mdShortcuts === true) return;
    if (typeof node.addEventListener !== 'function') return;
    node.__mdShortcuts = true;
    node.addEventListener('keydown', function (event) {
      if (!event) return;
      if (event.ctrlKey !== true && event.metaKey !== true) return;
      var key = String(event.key === undefined || event.key === null ? '' : event.key).toLowerCase();
      if (key !== 'b' && key !== 'i') return;
      if (typeof event.preventDefault === 'function') event.preventDefault();
      // \`document.execCommand\` IS ACCEPTED HERE AND ONLY HERE: the surface is a REAL contenteditable and the command is the
      // browser's own selection-aware edit. Everything after it is the module's: the DOM is serialized back to markdown, the
      // model takes it, and the canonical render replaces the browser's \`<b>\`/\`<i>\` with the module's \`<strong>\`/\`<em>\`.
      // **THE COMMAND'S ANSWER IS CONSUMED (D-127)**: a \`false\` return is the browser saying the command did not run, so
      // serializing and applying anyway would write a model nobody edited. It is a NAMED no-op — one log line naming the
      // key, never the body — and the surface is left exactly as it stands (no serialize, no apply, no paint).
      var accepted = false;
      // **COLLAPSED-NESS IS A PRE-COMMAND FACT (b3)**: a browser may collapse the selection AFTER a successful command, so the
      // selection's shape is read here and never after — reading it afterwards would mistake the collapse for "no delimiter".
      var at = richCaretOffset(node);
      var end = richSelectionEnd(node);
      if (end === null) end = at;
      var wasCollapsed = at !== null && end !== null && at === end;
      try {
        if (typeof document.execCommand === 'function') accepted = document.execCommand(key === 'b' ? 'bold' : 'italic', false, null) === true;
      } catch (error) { accepted = false; }
      if (accepted !== true) {
        ctx.log('chord-noop', 'chord-noop key=' + key + ': the browser ran no ' + (key === 'b' ? 'bold' : 'italic') + ' command on this selection; nothing was serialized, applied or painted');
        return;
      }
      // **THE CARET IS RE-BASED IN MODEL SPACE (D-127; \`MDL-UT-24/b1..b3\`)**: the post-command DOM offset is a MODEL offset only
      // once the construct's delimiters the DOM does not show are skipped — the width depends on the model, its sign depends on
      // whether the command inserted a run or removed one, so no constant (+2/+1) is added. A collapsed chord inserted nothing,
      // so its own position stands (+0); a non-collapsed one continues from the selection's END.
      var landed = wasCollapsed === true ? end : richSelectionEnd(node);
      if (landed === null) landed = richCaretOffset(node);
      if (landed === null) landed = end;
      var text = serializeHtml(String(node.innerHTML));
      var caret = modelCaretOf(text, landed === null ? 0 : landed);
      var applied = apply({ documentId: current, text: text, caret: caret });
      if (applied.status === 'applied') paintNow(surfaceOf(surfaces, current), caret);
    });
  }
  // ═══ THE TWO DR-8 RULES (SPEC §11.3 — **UNBLOCKED \`2026-12-24\`**: \`FR-29\` is ADDRESSED in \`provident-electron@0.6.0\`, which
  // this tree has ADOPTED) ═══════════════════════════════════════════════════════════════════════════════════════════════════
  // **WHY THEY ARE ACTIONS AND NOT RAW LISTENERS.** DR-8's ruled home is an AUTHORED handler def on the stage's
  // \`editor-md-surface\` (\`handlers: [{name, event}]\`): the def is DATA, so the surface's re-mint on every apply (D-63/D-60)
  // re-binds it by construction — which is exactly what a hand-bound listener cannot promise (and why the pre-existing
  // \`bindShortcuts\` has to re-attach and carry a re-entry marker). \`0.6.0\` is what makes that home able to SEE the event: the
  // renderer appends a FROZEN VIEW as the LAST dispatch argument (\`domEventView\`, \`dist/renderer/renderer.js:8648-8667\`;
  // value-first/view-last \`:8943-8945\`), carrying \`key\` \`:8653\`, \`isComposing\` \`:8655\` and a live \`preventDefault\` \`:8665\`.
  // **The predicate slot (\`when\`, R2) did NOT land**, so a def still cannot inspect the caret through the view: the caret is read
  // from THIS module's own surface — the node it paints — which is the same authority \`bindShortcuts\` already had.
  var composing = false;
  var composingTimer = null;
  // **THE GATE'S ONE BOUND**: a \`compositionstart\` with no \`compositionend\` is a stale pair (a crashed IME, or a synthetic
  // probe whose end never came), and it must not gate the operator's editor for ever. The bound is named, it logs, it re-opens.
  var COMPOSING_BOUND_MS = 8000;
  function setComposing(on) {
    composing = on === true;
    if (composingTimer !== null) {
      try { clearTimeout(composingTimer); } catch (error) { /* no timer */ }
      composingTimer = null;
    }
    if (composing !== true) return;
    try {
      composingTimer = setTimeout(function () {
        composingTimer = null;
        if (composing !== true) return;
        composing = false;
        ctx.log('composition-stale', 'composition-stale: no compositionend arrived inside ' + String(COMPOSING_BOUND_MS) + ' ms of a compositionstart; the transform gate re-opens');
      }, COMPOSING_BOUND_MS);
    } catch (error) { /* no timer: the next compositionend clears the flag */ }
  }
  // THE LAST ARGUMENT IS THE VIEW (R1's append form): a value-bearing control keeps its value at index 0, so the view is taken
  // from the END and recognised by its own \`type\` member — never by position alone.
  function viewOf(args) {
    if (!args || args.length < 2) return null;
    var last = args[args.length - 1];
    if (last === null || typeof last !== 'object') return null;
    if (typeof last.type !== 'string') return null;
    return last;
  }
  // **THE INPUT GATE**: an \`input\` that arrives inside a composition must NOT transform the model. **THE FLAG DOMINATES** — that is
  // the ruled window (\`compositionstart\`..\`compositionend\`), and it is why the browser's own \`isComposing\` cannot be the release
  // here: an \`input\` mid-pair may report \`false\` (the synthetic pair below does exactly that), and \`Enter\` that COMMITS a
  // composition fires its \`keydown\` BEFORE \`compositionend\` (DR-2's own note). \`isComposing === true\` is belt-and-braces for an
  // IME whose \`compositionstart\` never reached us; the ONE release is \`compositionend\` (or \`setComposing\`'s named bound).
  function gatedInput(view) {
    if (view !== null && view.isComposing === true) return true;
    return composing === true;
  }
  // **THE KEY GATE (DR-2's own note, SPEC §10.2)**: \`Enter\` that COMMITS a composition fires its \`keydown\` BEFORE
  // \`compositionend\`, so the flag alone is not enough on the key path — the view's own member is read beside it.
  function gatedKey(view) {
    return composing === true || (view !== null && view.isComposing === true);
  }
  // THE BLOCK THE COLLAPSED CARET SITS IN — and only when it is a DIRECT child of the surface: §11.1's ancestry veto (a line
  // inside PRE/LI/BLOCKQUOTE/UL/OL never retags in v1) is what keeps this rule off those lines too. **A BARE TEXT CHILD OF THE
  // SURFACE IS A LEGAL ANSWER TOO** (the NEW-DOCUMENT path: an empty painted surface takes the operator's first characters as a
  // text child, and \`paintRendered\`'s focused short-circuit keeps it that way). It carries no tag, so the heading limb can never
  // claim it; it carries TEXT, so the run's own deletion limb is what must handle it (\`dropLeadingText\`'s text-node limb).
  function blockAtCaret(node) {
    if (typeof document === 'undefined' || typeof window === 'undefined' || !node) return null;
    if (typeof window.getSelection !== 'function') return null;
    var selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed !== true) return null;
    var range = selection.getRangeAt(0);
    if (!node.contains(range.startContainer)) return null;
    var block = range.startContainer;
    while (block && block.parentNode !== node) block = block.parentNode;
    if (!block) return null;
    // **THE CARET MUST BE AT THE BLOCK'S TEXT START**: nothing of the block precedes it. Measured over the block's own text, so a
    // run the browser split across nodes still reads as one prefix.
    var pre = document.createRange();
    pre.selectNodeContents(block);
    pre.setEnd(range.startContainer, range.startOffset);
    if (pre.toString() !== '') return null;
    return block;
  }
  // THE MARKER RUN OF A BLOCK'S TEXT — the FROZEN predicate (\`MARKER_RUN\`, SPEC §11.12: one to six '#' plus separator spaces),
  // so blankness, the heading transform (§11.2) and this rule read the run the same way.
  function markerRunOf(text) {
    var matched = MARKER_RUN.exec(String(text === null || text === undefined ? '' : text));
    return matched === null ? '' : matched[0];
  }
  // THE BLOCK'S TEXT START AS A SURFACE OFFSET (the caret lands where the run was taken from).
  function blockStartOffset(node, block) {
    var pre = document.createRange();
    pre.selectNodeContents(node);
    pre.setEndBefore(block);
    return pre.toString().length;
  }
  // DELETE n CHARACTERS FROM THE START OF A BLOCK'S TEXT, across text nodes: a run the browser split is still removed WHOLE.
  // **THE BLOCK MAY BE THE BARE TEXT NODE ITSELF** (the NEW-DOCUMENT path, HB-1): a TreeWalker ROOTED on a text node finds no
  // node at all — the root is never returned by \`nextNode()\` and a text node has no child — so the walk below would delete
  // NOTHING and answer \`false\`. That answer is now READ by the rule (\`mutate first, cancel second\`), and this text limb is what
  // makes the run's deletion actually happen on the path an empty surface produces.
  function dropLeadingText(block, count) {
    var remaining = count;
    if (block !== null && block !== undefined && block.nodeType === 3) {
      var direct = Math.min(remaining, block.length);
      block.deleteData(0, direct);
      return remaining - direct === 0;
    }
    var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
    var text;
    while (remaining > 0 && (text = walker.nextNode())) {
      var take = Math.min(remaining, text.length);
      text.deleteData(0, take);
      remaining = remaining - take;
    }
    return remaining === 0;
  }
  // THE MODEL CARET AT A BLOCK START: the surface offset maps into the model marker-blind (\`modelCaretOf\`), then the block
  // SEPARATORS are skipped — the serializer joins blocks with TWO newlines, and the caret belongs at the start of the TEXT.
  function modelCaretAtBlockStart(text, domOffset) {
    var caret = modelCaretOf(text, domOffset);
    while (caret < text.length && text.charAt(caret) === NL) caret = caret + 1;
    return caret;
  }
  // A PAINT IS MEASURED AGAINST THE DOM, NOT THE MODEL (the html editor's rule): an apply that changes nothing still has to
  // put the document back when the page's own apply has just replaced the node with an empty one. Under a LIVE CARET the
  // operator's DOM is already the model (it is where the model came from), so a focused surface whose html serializes back to
  // the standing markdown is left alone — that is what keeps typing from re-rendering under the caret on every keystroke.
  function paintRendered(node, held, prefer) {
    var canonical = renderMarkdown(held.text);
    var standing = String(node.innerHTML);
    if (standing === canonical) {
      // AN OPEN ASKS FOR THE POSITION EVEN WHEN THE CONTENT ALREADY MATCHES (U7a): the restore is about the caret, not the html.
      if (prefer === true) placeHeld(held, true);
      return false;
    }
    var focused = typeof document !== 'undefined' && document.activeElement === node;
    if (focused === true && serializeHtml(standing) === held.text && prefer !== true) return false;
    bindShortcuts(node);
    // THE PREFERRED CARET IS THE RECORD'S (an open); the live selection keeps it otherwise.
    return reconcileSurface(node, canonical, held.caret, prefer === true);
  }
  function paintSource(node, held) {
    if (String(node.value) === held.text) return false;
    node.value = held.text;
    return true;
  }
  // BOTH ARMS ARE PAINTED (only the displayed one is visible; a hidden arm is cheap and the stage decides which stands), and
  // a surface that is not in the DOM yet (a page whose apply is a frame behind) is retried a bounded number of times — the
  // alternative is a blank document, which is the failure this unit exists to remove.
  function paintAll(held, prefer) {
    if (typeof document === 'undefined') return 'missing';
    // **NO PAINT INSIDE A COMPOSITION EITHER** (SPEC §11.3's window, and §4's rule: *a transform must never fire mid-composition*):
    // the host re-delivers the model on every render turn, so a paint here would write the PRE-composition model over the text the
    // IME is still composing. The DOM is the IME's until \`compositionend\`, and the composition action flushes it then.
    if (composing === true) return 'clean';
    var rendered = renderedNode();
    var source = sourceNode();
    if (!rendered && !source) return 'missing';
    var painted = false;
    if (rendered) painted = paintRendered(rendered, held, prefer) || painted;
    if (source) painted = paintSource(source, held) || painted;
    // THE RECORD'S SCROLL IS PUT BACK WITH THE CARET (U7a): an open restores the reading position, not only the typing one.
    if (prefer === true) placeHeld(held, true);
    return painted === true ? 'painted' : 'clean';
  }
  function paintWithRetry(held, attempt, prefer) {
    var outcome = paintAll(held, prefer);
    if (outcome === 'missing' && attempt < 8) {
      try {
        setTimeout(function () { paintWithRetry(held, attempt + 1, prefer); }, 150);
      } catch (error) { /* no timer: the next set paints */ }
    }
    return outcome;
  }
  // THE FORCED PAINT (the formatting chords): the DOM just changed under a live caret, so the canonical form is written and
  // the caret restored from the offset the caller read before the command.
  function paintNow(held, caret) {
    var node = renderedNode();
    if (!node) return false;
    bindShortcuts(node);
    // THE FOURTH ARGUMENT IS THE POINT: the caret the caller captured WINS over the live (now collapsed) selection.
    return reconcileSurface(node, renderMarkdown(held.text), typeof caret === 'number' ? caret : held.caret, true);
  }
  function apply(payload) {
    // **ONE EDITOR PER PAYLOAD (W2's host-side fix)**: both editors subscribe to the stage's ONE \`editor-set\` name, so a set
    // shaped for the OTHER editor is ignored. Without this, the html editor's document arrives here as plain text and is
    // ADOPTED as the markdown model (and re-announced), which feeds the stage an up-converted body on the next paint. An
    // absent \`editor\` is not a mismatch: a standalone stage that authors this surface still works.
    if (payload && typeof payload.editor === 'string' && payload.editor !== '' && payload.editor !== MODULE) {
      return { status: 'ignored', reason: 'editor-mismatch' };
    }
    var applied = applyTo(surfaces, payload === null || payload === undefined ? {} : payload);
    if (applied.status === 'refused') return { status: 'refused', reason: applied.reason };
    current = applied.documentId;
    // THE PAGE-SCOPED WIRE IDS (when the stage sent them): remembered for every later paint of THIS page.
    if (payload && typeof payload.surfaceId === 'string' && payload.surfaceId !== '') wireIds.rendered = payload.surfaceId;
    if (payload && typeof payload.sourceId === 'string' && payload.sourceId !== '') wireIds.source = payload.sourceId;
    if (payload && typeof payload.pageId === 'string') wireIds.pageId = payload.pageId;
    if (applied.changed === true) announce(applied.documentId, applied.held);
    paintWithRetry(applied.held, 0, payload && payload.restore === true);
    return { status: applied.status, documentId: applied.documentId };
  }
  // THE STAGE'S SET: the only cross-module route into this surface. The payload is applied locally and answered on the bus.
  ctx.events.on(STAGE_SET, function (event) {
    if (!event || !event.data) return;
    apply(event.data);
  });
  // THE AGENT-EDIT MIRROR: a main-half 'editor_set' crosses here too (D-377 delivers to the far side unconditionally), so
  // the surface adopts it WITHOUT re-emitting — a re-emit would be the loop that stops a stage's repaint.
  ctx.events.on(OWN_CHANGED, function (event) {
    if (!event || !event.data) return;
    var id = documentIdOf(event.data);
    if (id === '') return;
    surfaces[id] = {
      text: typeof event.data.text === 'string' ? event.data.text : '',
      caret: numberOr(event.data.caret, 0),
      scroll: numberOr(event.data.scroll, 0),
      dirty: event.data.dirty === true,
    };
    current = id;
  });
  // **THE RENDERED SURFACE'S OWN ACTION** (\`editor-md-set\`, the node the stage authors with \`contenteditable="true"\`): a
  // contenteditable gets NO argument from the host bridge (the host reads the DOM), so the html comes from the node; a
  // synthetic \`provident.dispatch\` passes the html directly (the shell's own rich surface takes the same arm). Either way the
  // html is SERIALIZED to markdown, so the model never holds anything but the source of truth.
  ctx.action('editor-md-set', function (context, value) {
    // **NO TRANSFORM INSIDE A COMPOSITION** (SPEC §11.3's second observable, now IMPLEMENTABLE: \`FR-29\` ADDRESSED in \`0.6.0\`):
    // the gate is read from the event view the host appends (\`isComposing\`) and from the def-set flag, and the DOM is left to
    // the IME until \`compositionend\` flushes it — so a composed run is never transformed mid-flight AND never lost.
    if (gatedInput(viewOf(arguments)) === true) return { status: 'deferred', reason: 'composing' };
    var html = null;
    if (typeof value === 'string') html = value;
    else {
      var node = renderedNode();
      if (!node) return { status: 'refused', reason: 'surface-unavailable' };
      html = String(node.innerHTML);
    }
    if (current === '') return { status: 'refused', reason: 'no-document' };
    // NEVER PERSIST A BLANK SURFACE OVER CONTENT: the page's own apply re-installs the authored (empty) node and the module's
    // paint can land a frame later, so an empty DOM read against a non-empty model is the paint, not the operator. The blankness
    // test is the FROZEN predicate (\`isBlankDocument\`, §11.12), and the standing arm is the same predicate — a blank over a
    // BLANK standing model (whitespace-only, marker-only) loses nothing and must apply.
    var standing = surfaceOf(surfaces, current);
    var text = serializeHtml(html);
    if (isBlankDocument(text) && isBlankDocument(standing.text) === false) {
      // **THE REFUSAL IS NAMED AND THE STANDING MODEL IS PAINTED BACK (D-117 — the html arm's D-95 shape, copied)**: a bare
      // \`unchanged\` traded a lost record for a BLANK surface left standing over a live model (the operator's next keystroke
      // then serialized a one-character document). One log line names the word and the document — never the body — and the
      // paint puts the model back into the just-re-authored node AT THE RECORD'S OWN CARET (\`P6\`/§3.2), so a focused node is
      // not left carrying the emptied node's offset.
      ctx.log('blank-over-content', 'blank-over-content door=surface refusal=blank-over-content documentId=' + current + ': an empty rendered read over ' + String(standing.text.length) + ' characters of model; the standing model is painted back');
      paintNow(standing, standing.caret);
      return { status: 'refused', reason: 'blank-over-content', documentId: current };
    }
    // THE OPERATOR'S POSITION RIDES WITH THE EDIT (U7a): the caret the browser left after the insertion, and the surface's
    // scroll — read here, from the node this module owns, and reported on 'editor-changed'.
    return apply({ documentId: current, text: text, caret: liveCaret('rendered'), scroll: liveScroll() });
  });
  // **THE BACKSPACE-AT-MARKER RULE** (SPEC §11.3's first observable, verbatim: *one Backspace with the caret at a block's text
  // start removes the whole marker run and reverts the block*). Authored def: \`{name:'editor-md-marker-backspace', event:'keydown'}\`
  // on the stage's \`editor-md-surface\`. The run is deleted WHERE IT LIVES — as DOM text (the operator typed \`# \`, or the run is
  // a BARE TEXT CHILD of the surface on the new-document path) the deletion is the operator's own edit; as a heading
  // (\`flushHeading\` derives \`# \` from the ELEMENT, DR-1's shipped rule) the revert to \`<p>\` IS the deletion.
  // **MUTATE FIRST, CANCEL SECOND** (HB-1, measured \`2026-12-24\`): the key belongs to the operator until this rule has actually
  // changed the document, so \`preventDefault\` is reached ONLY after a deletion that happened — the old bytes cancelled first and
  // then discarded \`dropLeadingText\`'s answer, so a bare-text run (where a walker rooted on the text node finds nothing) swallowed
  // the press and wrote nothing. Every ordinary Backspace therefore keeps the browser's default.
  // **THE HEADING LIMB IS A RETAG, AND THE DELETION IS THE RETAG** (LO-2): \`replaceChild\` below DOES change the tag inside this
  // keydown body. That is not the transform DR-2/§11.1 moved to the paint path — it is the operator's deletion expressed in the
  // one place the run is stored on that limb (the element's tag, from which \`flushHeading\` re-derives \`# \`). The observable is
  // still right because the paint path derives the tag from the MODEL line the serializer writes; the typing trigger stays put.
  ctx.action('editor-md-marker-backspace', function (context) {
    var view = viewOf(arguments);
    if (view === null || view.key !== 'Backspace') return { status: 'ignored', reason: 'not-backspace' };
    if (gatedKey(view) === true) return { status: 'ignored', reason: 'composing' };
    if (current === '') return { status: 'refused', reason: 'no-document' };
    var node = renderedNode();
    if (!node) return { status: 'refused', reason: 'surface-unavailable' };
    var block = blockAtCaret(node);
    if (!block) return { status: 'ignored', reason: 'not-at-block-start' };
    var run = markerRunOf(block.textContent);
    // A BARE TEXT CHILD CARRIES NO TAG: it can only ever be the run's own home (the text limb), never a heading.
    var tag = block.nodeType !== 1 || block.tagName === undefined || block.tagName === null ? '' : String(block.tagName).toUpperCase();
    if (run === '' && HEADING_TAGS[tag] !== 1) return { status: 'ignored', reason: 'no-marker-run' };
    var held = surfaceOf(surfaces, current);
    var start = blockStartOffset(node, block);
    var deleted = false;
    if (run !== '') deleted = dropLeadingText(block, run.length);
    else {
      // THE RUN IS THE TAG: a heading's own \`# \` is what the serializer derives, so reverting the block removes it.
      var paragraph = document.createElement('p');
      while (block.firstChild) paragraph.appendChild(block.firstChild);
      node.replaceChild(paragraph, block);
      deleted = true;
    }
    // NOTHING WAS DELETED => THE KEY IS NOT OURS: return BEFORE cancelling, so the browser's own Backspace still acts.
    if (deleted !== true) return { status: 'ignored', reason: 'nothing-to-delete' };
    // THE RULE ACTED, so the browser's own Backspace is now CANCELLED: at a block's text start that default is a MERGE into the
    // previous block, which would take the line with it.
    if (typeof view.preventDefault === 'function') view.preventDefault();
    var text = serializeHtml(String(node.innerHTML));
    // THE SAME ARTEFACT REFUSAL AS THE RENDERED DOOR (DR-15/D-117): this rule is a rendered-surface read, so it may not empty a
    // document over a live model — the standing model is painted back instead.
    if (isBlankDocument(text) && isBlankDocument(held.text) === false) {
      ctx.log('blank-over-content', 'blank-over-content door=marker-backspace refusal=blank-over-content documentId=' + current + ': the marker run was the whole document over ' + String(held.text.length) + ' characters of model; the standing model is painted back');
      paintNow(held, held.caret);
      return { status: 'refused', reason: 'blank-over-content', documentId: current };
    }
    if (document.activeElement === node) setRichCaret(node, start);
    var applied = apply({ documentId: current, text: text, caret: modelCaretAtBlockStart(text, start), scroll: liveScroll() });
    return { status: applied.status, reason: 'marker-run-removed', documentId: current };
  });
  // **THE COMPOSITION GATE** (SPEC §11.3's second observable: *no transform runs between \`compositionstart\` and
  // \`compositionend\`*). ONE action, TWO authored defs: the DOM delivers a composition as a PAIR and a def binds ONE event name, so
  // \`{name:'editor-md-composition', event:'compositionstart'}\` sets the flag and \`… event:'compositionend'\` clears it AND lands the
  // DEFERRED transform — which is why a composed run is neither transformed mid-flight nor dropped. **The real OS IME is a separate
  // PARKED row** (\`docs/pending.md\`): a synthetic \`CompositionEvent\` pair drives this rule, and a proxy is never a pass for it.
  ctx.action('editor-md-composition', function (context) {
    var view = viewOf(arguments);
    if (view === null) return { status: 'refused', reason: 'view-required' };
    if (view.type === 'compositionstart') { setComposing(true); return { status: 'applied', composing: true }; }
    if (view.type !== 'compositionend') return { status: 'ignored', reason: 'not-a-composition' };
    setComposing(false);
    if (current === '') return { status: 'refused', reason: 'no-document' };
    var node = renderedNode();
    if (!node) return { status: 'refused', reason: 'surface-unavailable' };
    var text = serializeHtml(String(node.innerHTML));
    var held = surfaceOf(surfaces, current);
    if (isBlankDocument(text) && isBlankDocument(held.text) === false) {
      ctx.log('blank-over-content', 'blank-over-content door=composition-end refusal=blank-over-content documentId=' + current + ': the composition ended on a blank read over ' + String(held.text.length) + ' characters of model; the standing model is painted back');
      paintNow(held, held.caret);
      return { status: 'refused', reason: 'blank-over-content', documentId: current };
    }
    var applied = apply({ documentId: current, text: text, caret: liveCaret('rendered'), scroll: liveScroll() });
    return { status: applied.status, composing: false, documentId: current };
  });
  // **THE SOURCE ARM'S ACTION** (\`editor-md-source-set\`): a textarea DOES pass its value (the host bridge's rule), and the
  // value is already markdown — applied as-is, then painted into both arms so a toggle back shows the edits rendered.
  ctx.action('editor-md-source-set', function (context, value) {
    if (typeof value !== 'string') return { status: 'refused', reason: 'value-required' };
    if (current === '') return { status: 'refused', reason: 'no-document' };
    return apply({ documentId: current, text: value, caret: liveCaret('source'), scroll: liveScroll() });
  });
  ctx.action('editor-md-read', function (context) {
    var held = surfaceOf(surfaces, current);
    return answerOf(current, held);
  });
  ctx.log('provident-editor-markdown', 'editor client surface: subscribes module:provident-stage.editor-set, paints the rendered document + its source arm, emits editor-changed');
}`

const manifest: AppModuleManifest = {
  name: 'provident-editor-markdown',
  // 1.2.1 — the marker rule's BARE-TEXT limb (HB-1, `2026-12-24`): a run held as a text child of the surface (the new-document
  // path) is now deleted like any other run, the deletion is `preventDefault`'s PRECONDITION (mutate first, cancel second), and a
  // press the rule cannot use returns before cancelling so the browser's default stands. The heading limb's retag is the deletion
  // (LO-2), stated where a reader meets it. Additive: no tool, no event, no payload member, no refusal word moved.
  // 1.2.0 — the two DR-8 rules as ACTIONS (2026-12-24, `SPEC` §11.3 UNBLOCKED by FR-29 in `provident-electron@0.6.0`):
  // `editor-md-marker-backspace` (the keydown def's body — reads `view.key`, cancels the default, deletes the run where it lives)
  // and `editor-md-composition` (the compositionstart/end pair's body — gates the transform and lands it at the end). Additive:
  // the `input` def, its gate and every refusal word are unchanged (`editor-md-set` gains one deferred answer, `composing`).
  version: '1.2.1',
  capabilities: {
    // THE VIEW MODULE'S WHOLE DECLARATION SET: a panes-less surface (the stage hosts it from U2 on), its two tools and
    // their public aliases. \`panes: []\` is declared rather than implied, so the census row says "no chrome" out loud.
    // BARE TOOL NAMES ARE ALSO A GLOBAL DECLARATION DOMAIN: the foundation's registry keys \`capabilities.tools\` by the
    // BARE id, so two modules declaring the same name get a logged \`declaration-duplicate\` on the next census change
    // (the MCP names \`module:<module>.<tool>\`, the handlers and the public aliases are per-module and unaffected). The two
    // editors therefore declare the SAME two names BY DESIGN — they are the spec's surface (§2) — and the drop is
    // catalogued as a foundation/documentation gap instead of being worked around with two spellings of one surface.
    panes: [],
    tools: ['editor_set', 'editor_read'],
    publicTools: [
      { tool: 'editor_set', name: 'editor_md_set' },
      { tool: 'editor_read', name: 'editor_md_read' },
    ],
    // **ONE SHEET, AND WHY IT IS DECLARED**: the rendered document's TYPOGRAPHY (headings, lists, code, quotes, links) is
    // shared by every markdown surface, so it belongs in a composed sheet paid for ONCE — a per-element inline style is
    // repeated on every paint and the agent read (the 1 MB guard, D-54) pays for it. Presentation only: the module still
    // owns no data (no storage/family/address/setting/service/request/requires), and the CLASS it styles (\`md-doc\`) is the
    // one the STAGE authors on the node it owns — the sheet is the typography of a document surface, not a claim on the node.
    styles: [{
      id: 'provident-editor-markdown-sheet',
      text: '.md-doc{display:block;margin:0.5rem 0;padding:0.15rem 0;border:0;background:transparent;min-height:10rem;'
        + 'line-height:1.55;font-size:0.95rem;color:#1d2733}'
        // NO EDITOR BOX WHEN UNFOCUSED; a focus outline is the only chrome, which is what makes the surface read as the
        // DOCUMENT rather than as a form control.
        + '.md-doc:focus{outline:2px solid #7fa6d0;outline-offset:2px}'
        + '.md-doc h1{font-size:1.6rem;margin:0.7rem 0 0.35rem;line-height:1.2}'
        + '.md-doc h2{font-size:1.35rem;margin:0.6rem 0 0.3rem;line-height:1.25}'
        + '.md-doc h3{font-size:1.18rem;margin:0.55rem 0 0.25rem}'
        + '.md-doc h4,.md-doc h5,.md-doc h6{font-size:1.02rem;margin:0.5rem 0 0.2rem;font-weight:600}'
        + '.md-doc p{margin:0.45rem 0}'
        + '.md-doc strong{font-weight:700}'
        + '.md-doc ul,.md-doc ol{margin:0.45rem 0 0.45rem 1.5rem;padding:0}'
        + '.md-doc li{margin:0.12rem 0}'
        + '.md-doc code{font-family:monospace;background:#f2f5f8;border-radius:3px;padding:0 0.2rem;font-size:0.9em}'
        + '.md-doc pre{background:#f2f5f8;border:1px solid #e0e6ec;border-radius:4px;padding:0.45rem;overflow:auto;margin:0.5rem 0}'
        + '.md-doc pre code{background:transparent;padding:0}'
        + '.md-doc blockquote{margin:0.5rem 0;padding-left:0.7rem;border-left:3px solid #c7d2dc;color:#44525f}'
        + '.md-doc blockquote p{margin:0.2rem 0}'
        + '.md-doc a{color:#2f6fa8;text-decoration:underline}'
        + '.md-doc hr{border:0;border-top:1px solid #d6dde4;margin:0.75rem 0}',
    }],
  },
  entry,
  client,
}

export default manifest
