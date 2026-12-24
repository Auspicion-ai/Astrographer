# SPEC (PROPOSAL) — live markdown syntax in the WYSIWYG arm: markers applied as you type, drawn faded

**Status:** **PROPOSAL — DESIGN PHASE, NO CODE.** A contract change to the markdown editor's surface, so it goes through the design skill's
gate: an author drafts, **independent read-only reviewers** attack it, **the architect rules** the open choices, and only then does an
implementation unit start (red → green → verify).
**Filed:** 2026-12-22. **Owner surface:** `provident-editor-markdown` (+ the stage's authored surface, its sheet, and the batteries).

---

## 1. What is asked

> "When in markdown mode, proactively apply markdown syntax when edited, greying out the symbols. Ex. `Title` edited to `# Title` should
> immediately change the rendered element to h1, with the `#` being faded to show it is not a displayed character."

So the markdown arm becomes a **live-preview** surface: the document's structure is rendered *as it is typed*, and the syntax characters
remain visible but **faded** (they are source, not content).

## 2. What the surface does today (the baseline the change must not break)

| fact | evidence |
|---|---|
| the stage authors `editor-md-surface` as a `contenteditable`; the module **renders** markdown into it and **serializes** the edited DOM back to markdown on `input` — the model is markdown | `modules/provident-editor-markdown/index.ts` (renderer/serializer, `applyTo`, `reconcileSurface`) |
| a **paint is measured against the DOM** (drift only), and a **focused surface whose serialized content equals the model is left alone** — which is exactly why typing `# Title` does *not* re-render today | same, the drift rule + `preferCaret` |
| `ctrl+b`/`ctrl+i` use `execCommand` on that node, then serialize, with the caret captured **before** the command | same |
| the **source arm** (`editor-md-source`) is the raw markdown; the **read arm** for a markdown document is the stage's own `stage-shell-read` node showing `doc.text` **verbatim** (raw `# `, not rendered — the markdown arm has no read arm); the stage's page-local `surfaceMode` chooses the arm | `modules/provident-stage/index.ts:904` (the read-arm emit is gated on `flag === 'html'`), `:646` (the markdown read node carries `doc.text`); SPEC §2 amendment (W1/W2) |
| the rendered content is written through an allow-list **per arm** — the html arm's `sanitizeHtml` (`script`/`style` dropped; only an `http(s)` href) and the markdown serializer's own table, which is a different policy — and there is a **third** element policy in `src/main/paste-sanitize.ts`; there is **no single sanitizer owner** | `modules/provident-editor-html/index.ts:51-56`; `modules/provident-editor-markdown/index.ts:65-69`; `src/main/paste-sanitize.ts:37-50` (research `HED-9`) |

## 3. Decision requests (the architect rules; the author does not choose)

### DR-1 — How a marker is represented in the DOM
- **(a) RECOMMENDED — inline marker spans**: the renderer emits `<span class="md-mark" data-mark="#" contenteditable="false">#</span>`
  immediately preceding the rendered element's text. Grey via the sheet; the serializer reads the span's `data-mark`.
  *Consequences:* deterministic strip; a `Backspace` at a text start deletes the whole span (one rule); the caret can never sit *inside* a
  marker; a paste that carries `md-mark` spans is stripped before insertion. *Cost:* contenteditable=false spans interact with IME and with
  `execCommand`, so the `ctrl+b/i` path must re-check whether the selection touches a marker.
- **(b)** markers as ordinary text characters wrapped in a styling span. *Consequence:* the browser splits the span on edit, so the marker's
  identity moves into the text and the serializer has to guess; rejected as the default but listed for completeness.
- **(c)** markers **virtual** (not in the DOM) with a caret offset map. *Consequence:* the marker is invisible, which contradicts the ask
  ("faded to show it is not a displayed character"), and the map must be re-derived on every browser edit — strictly more machinery.

### DR-2 — When the surface re-renders while typing
- **(a) RECOMMENDED — blocking triggers only**: a line-leading marker followed by a space, `Enter`, a closing delimiter, a paste, and
  blur. Bounded and predictable; the renderer+serializer run a handful of times per paragraph, not per keystroke.
- **(b)** every keystroke, debounced ~16–50 ms. Smoothest, but it re-renders (and re-serializes) while the caret is live after nearly every
  character: the highest risk to the caret contract, and CPU on a long document.
- **(c)** idle debounce ~150 ms. A middle option; the user sees a "settle" delay after each character.

### DR-3 — How the caret survives a re-render
- **(a) RECOMMENDED for v1 — a document-offset map**: capture the caret's DOM path + offset before the render, map it through the
  marker-aware text walk after it (a marker counts as *zero* caret positions; the caret lands after it, never inside).
- **(b)** the robust form: the renderer records **source ranges** per rendered node, and the caret is mapped model-offset → node-offset.
  Correct for every construct, and the shape a real live-preview editor uses; more work, and it changes the renderer's contract.
- **(c)** park the caret at the end of the block. Cheap; unacceptable as a shipped behaviour.

### DR-4 — Which constructs are live in v1
- **RECOMMENDED — inline-and-heading set**: headings (`#`…`######`), bold/italic, inline code, fenced blocks. Lists and blockquotes in v2,
  because re-parenting a line into `<ul>`/`<ol>`/`<blockquote>` is exactly where carets and selections are lost.
- The alternative (all constructs at once) is listed only so the scope ruling is explicit rather than implied.

### DR-5 — Model integrity (asserted, not requested)
Markers must **never** enter the model: the serializer strips `md-mark` spans, and `md → render → serialize → render` stays idempotent. The
read arm and the source arm are unchanged, and the source arm never shows a marker span (it is a textarea).

## 4. Consequences the design must own

- **The "focused and matching ⇒ leave alone" rule inverts** for the live arm: a paint is now expected *during* typing. The drift rule stays
  for the *non-triggering* keystrokes, so the two policies must be written down together or the surface will flicker.
- **Undo/redo is the browser's** on a contenteditable. A re-render replaces nodes, so a browser undo that spans a render may restore a
  pre-marker tree. State the limitation (and test the observable part: `ctrl+z` after a triggered render does not corrupt the model).
- **IME/composition**: a transform must never fire mid-composition; the rule is "no render while `compositionstart`..`compositionend`".
- **Cost**: render + serialize per trigger on a 200 KB document must stay under a stated budget (measure; cap the live arm by document size
  if it does not).
- **Markers and the sanitizer**: markers are authored spans, but pasted content is untrusted — strip `md-mark` from any paste, and keep the
  one sanitizer as the owner of what reaches the DOM.

## 5. Attack surface (to be mapped in the review)

1. **Injection through the rendered arm** — the sanitizer already refuses `script`/`style`/`on*`/`javascript:`; adding marker spans widens
   the allow-list by one `span[class][data-mark][contenteditable]`. A `data-mark` carrying arbitrary text must render as text, never as HTML.
2. **Paste laundering** — a paste carrying `contenteditable=false` spans or a `md-mark` class must not become an authored marker (nor a
   way to smuggle inert text past serialization).
3. **Model poisoning** — a marker span whose `data-mark` does not match the element's actual prefix must not let the serializer emit a
   construct the user did not type (`<h1>` with `data-mark=""` serializing as `# `).
4. **Performance denial** — a pathological document (deep nesting, huge fences) must not make a trigger unbounded.
5. **Data loss** — a triggered re-render that loses the caret *and* then serializes an emptied block would repeat D-95's class; the drift
   rule and the blank-over-content refusal must be re-asserted on this path.

## 6. Test seams (written before implementation, red first)

> **STALE `2026-12-22` (`MDL-N1`):** the two lines below are the PRE-RULING seam set. The ruled marker is **real text** in a `.md-mark` span —
> **no `data-mark`, no `contenteditable="false"`, no `marker-mismatch`** (§11.2, DR-1). The published selector is
> `[id="editor-md-surface"] .md-mark`, text-only (`docs/L2/markdown-editor/interface.md` §P1).

- **node**: the renderer emits markers with `data-mark` and `contenteditable="false"`; the serializer strips them and is **idempotent**;
  a marker whose `data-mark` disagrees with the element is refused (`marker-mismatch`) rather than trusted; the read arm's html carries no
  marker span; a pasted `md-mark` is stripped (`paste-marker-stripped`).
- **live (CDP)**: type `Title`, then prefix `# ` → the block becomes `<h1>` **with a faded marker** and the caret immediately after `Text`;
  `Enter` at the end starts a plain paragraph (no marker); `Backspace` at the text start removes the marker and reverts to `<p>`; the model
  never contains `md-mark`; `ctrl+b` across a marker still lands in the model; the read arm and the source arm are unchanged; a render during
  composition does not fire.
- **budget**: the agent read and the render+serialize time on a large document, logged.

## 7. Process

1. Two **independent read-only adversarial reviews** of this proposal (one on the surface/caret/model contract, one on the attack surface and
   the paste/IME/undo consequences) — findings recorded, dispositions triaged (fix / decision-blocked / accepted exception).
2. **The architect rules DR-1…DR-4** (and any decision the reviews raise). Until then nothing is implemented and the affected docs carry
   `Pending architectural decision DR-n`.
3. Then per-unit: TestWriter red set → implementation → the full gate → adversarial pass → doc review.

---

## 8. RULING SHEET (post-review) — the architect rules these; nothing is implemented before then

Both independent reviews are recorded (`archive/reviews/2026-12-22-markdown-live-syntax-{caret,attack}-review.md`): 23 findings, 4 of them
Blocker. They converge on one correction and two cuts, so the DRs are restated below with the evidence that forced each change.

### DR-1 (REVISED) — SUPERSEDED BY §9: the marker is EDITABLE TEXT, not a `::before` glyph

> **`2026-12-22`: the architect ruled EDITABLE markers (§9). The `::before` option below is kept only as the record of what was
> rejected and why (it cannot be deleted: it is the reason the serializer rule in §9 exists).**
**Recommended: a marker span whose glyph is drawn by the sheet.**
```
<span class="md-mark" data-mark="#" contenteditable="false" aria-hidden="true"></span>
.stage-doc .md-mark::before { content: attr(data-mark); opacity: .38 }
```
- The glyph is a CSS pseudo-element: **there is no text node**, so it cannot enter the model, cannot be counted by the caret walk, cannot be
  pasted as text, and cannot be read back as a character.
- The serializer **ignores `md-mark` spans by class, including any text content**, and its element walk stays the single writer of every
  construct (`h1`→`# `, `strong`→`**`, `pre`→fences).
- `data-mark` is **never read**; the `marker-mismatch` refusal is **retired** (it was incoherent: with a class-based strip there is nothing to
  compare against).
- *Rejected:* a marker carrying its glyph as text — the doubled-marker corruption is silent and, because it is idempotent, the drift rule reads
  *equal forever* (review 1 F-1, review 2 F2). *Rejected:* virtual markers (invisible) — contradicts the ask.

### DR-2 (REVISED) — one trigger site, and a trigger condition in MODEL coordinates
- The transform is evaluated **inside `editor-md-set`, after `serializeHtml`** — one place, and therefore every door (DOM `input`, the source
  arm, `editor_set`, the mirror) behaves the same. A DOM-event-keyed trigger set cannot see the tool/mirror doors at all.
- Trigger (v1): the input produced the **first non-space character immediately after a line-leading marker run** (`#`…`######`). Not "a space":
  lines are trimmed before matching, so `"# "` renders `<p>#</p>` and the typed space is destroyed by its own paint.
- **Cut from v1:** `Enter` (nothing can express an empty trailing block, so it cannot start a plain paragraph — that is a renderer capability,
  its own unit), `blur` (no listener exists; it is a write path), `paste`-as-trigger (a serializer rule, see DR-6).
- Two DOM-only extras the model cannot express: **Backspace/Delete at a marker boundary**, and a **composition gate**
  (`event.isComposing || keyCode === 229`, and no render between `compositionstart`…`compositionend` — note `Enter` committing a composition
  fires `keydown` *before* `compositionend`, so a boolean set by `compositionstart` is not enough).

### DR-3 (REVISED) — no offset map in v1
With DR-1's no-text-node marker, the existing text walk is already marker-blind, so the original DR-3(a) drift disappears. **v1 restriction:
the trigger fires only when the caret is at the END of the transformed block**, and the restore is "end of that block's text" — no map at all.
Mid-block triggers need the renderer to record **source ranges** (the original DR-3(b)); that is a v2 unit.

### DR-4 (REVISED) — v1 scope is HEADINGS ONLY
Block-prefix markers for `#`…`######`. Lists/blockquote/fences are v2 (re-parenting a line is where carets and selections are lost). Inline
emphasis markers (`**`, `*`, `` ` ``) are **not** in v1: the ask's example is a block prefix, and every inline marker changes the caret space
mid-flow.

### DR-5 — model integrity, asserted EXACTLY
`serialize(render(md)) === md` **exactly** for marker-carrying html (the existing test is normalised and is a **false green** for a doubled
marker). The **blank predicate is marker-blind** (no block has non-marker content) and is applied on **`applyTo`** too, not only the DOM door.
`editor_set({html})` on the markdown editor is **refused by name** (`html-not-accepted`), because `plainTextFromHtml` would turn
`<h1>#Title</h1>` into `#Title` and silently lose the heading.

### DR-6 — paste: no handler in v1
There is **no paste path** today (the surface authors one `input` handler). v1 rule: the serializer strips marker spans by class, so a pasted
marker lands as text and the next paint removes it — **asserted** on the DOM and the model. A paste handler is a v2 decision.

### DR-7 — a ceiling and a named degraded mode
A named ceiling (document bytes; markers per block) with `live-disabled` and an operator-visible line, **plus** the serializer's cheap wins
first (`toLowerCase` hoisted out of the dropped-block loop; the per-line regexes precompiled) — and the **baseline per-keystroke cost measured
before** the live arm, because the renderer already runs on every apply.

### DR-8 — the listener's home
The Backspace-at-marker rule and the composition gate live in **authored handler defs on the stage's surface** (`handlers: [{name, event}]`),
not as a bound raw listener: the surface node is re-minted on every apply (D-63/D-60), so a raw listener cannot be assumed to survive.

### Host-side defects to fix BEFORE the live unit (independent of any ruling)
- **D-117** — the markdown arm's blank guard refuses **without repainting** (the html arm repaints): an undo that empties the host leaves a
  blank surface over a live model. D-95's class, live today.
- **`ctrl+b/i` discards `execCommand`'s return** and re-bases nothing, so a partial command still writes the model and repaints from a stale
  offset (review 1 F-6).

---

## 9. RULINGS `2026-12-22` (architect) — accepted, and what they change

### DR-1 — RULED: the marker is **EDITABLE**, and deleting it reverts the block
The marker is **text in the edit stream**, wrapped in a faded span for display; the operator can select and delete it. Deleting it means the
line no longer starts with a marker, so the block **reverts to `<p>` / text** on the next transform.

**Consequence the proposal had wrong, now the rule:** the *text* is the writer for BLOCK prefixes, not the element. The serializer emits a
heading's block text **verbatim** (it already carries `# `), and re-derives only the **inline** constructs (`**`, `*`, `` ` ``, fences) from
their elements. That is what removes the doubled-marker corruption (`# #Title`) without a class-based strip — and it is why a deleted marker
reverts the block instead of being re-emitted from `<h1>`.

*Required corollary (taken as implied by DR-1, part of DR-5):* the blank predicate is **marker-blind** — a block whose only content is a
marker run (`# `) is **empty**, or a deleted-marker edit would count as content and defeat the refusal.

### DR-2 — RULED: no DOM replace — a **surgical block retag** *(the SITE was re-ruled `2026-12-22`: see §11.1)*
The question was right: the trigger changes the **element type of one line**, so replacing the surface's `innerHTML` is the wrong mechanism.
The transform **retags the single block**: build the new element, **move the existing child nodes into it**, replace the old element in place.
Text nodes, the faded marker span and the browser's selection therefore survive; nothing else in the document is touched. The trigger is still
evaluated in `editor-md-set` after `serializeHtml` (one site, every door), and `Enter` remains out of v1.

### DR-3 — RULED: the caret stays where the operator typed
`|Title` → `#|Title` → the same position inside the `<h1>`, not the end of the block. With DR-2's retag this is free: the caret's text node is
**moved, not replaced**. Mid-block triggers are therefore in scope — the offset-map question dissolves for v1 because there is no wholesale
re-render (DR-3(b)'s source ranges remain the v2 path only for constructs that must re-parent, e.g. lists).

### DR-4 — RULED: headings first; v2 after headings work
v1 = `#`…`######` block prefixes, live. Lists, blockquote, fences and inline emphasis markers are v2, gated on v1's rows.

### DR-5 — RULED: **1** (exact round-trip), with the marker-blind predicate implied (above) *(two addenda ruled `2026-12-22`: see §11.2)*
`serialize(render(md)) === md` **exactly** for marker-carrying html (the normalised test is retired for this path). **RULED `2026-12-22`: refused by name** — `editor_set({html})` on the markdown editor answers `html-not-accepted` (the answer advertises `html`, so the natural
agent loop is read-html → write-html, and `plainTextFromHtml` would silently drop a heading).

### DR-6 — RULED: no paste path in v1; a paste path is a future feature
A pasted marker lands as text and the next paint's retag/refresh removes it; the row asserts DOM **and** model.

### DR-7 / DR-8 — RULED: take the recommendations *(DR-8 was later re-ruled `2026-12-22`: it is BLOCKED ON THE FOUNDATION — see §11.3; the reasoning is §10.2)*
A named ceiling with `live-disabled` (operator-visible, never a hang), the serializer's hoists landed **before** the live arm, the baseline
per-keystroke cost measured first; the Backspace-at-marker and composition-gate rules live as **authored handler defs on the stage's surface**
(not a raw listener — the node is re-created by every apply).

### What these rulings simplify
DR-1 + DR-2 + DR-3 together remove the two hardest parts of both reviews: there is **no whole-DOM replace** (so the drift rule no longer has to
invert per keystroke) and **no offset map** (so the caret is preserved by moving nodes). The remaining risk is narrow and testable: retagging
must not split a marker span, and a retag inside a fenced block or a list must not fire in v1.

---

## 10. Component research returns `2026-12-22` (four read-only briefs; what they settled, and what they re-opened)

The roster (`docs/L1/component-roster-markdown-live-syntax.md`) dispatched one research brief per component. All four returned. This
section records what the coordinator integrated and **which rulings the research proves underspecified** — nothing here is
implemented, and no component design may be authored against a suspended ruling.

### 10.1 What the four established

| component | the one thing that changes the plan |
|---|---|
| `markdown-editor` (`MDL-`) | the serializer has **exactly one element-derived block writer** (`flushHeading`) and DR-1 collapses it to the paragraph shape; the renderer's heading branch **consumes** the marker run today, so it must start emitting it as text; the blank predicate lives **only** in the `editor-md-set` action, so DR-5's "on `applyTo`" means **every door** finally gets one |
| `stage-surface` (`STG-`) | **DR-8 has no implementable home** (10.2); `surfaceMode` never crosses the wire (it is the authored `display` only), so the arm contract is unchanged |
| `html-editor` (`HED-`) | **no change is needed in the html arm for v1**; the marker is disarmed by the existing allow-list on every path that could carry it, and `SPAN` is *not* a sanitizer divergence (both arms are transparent) |
| `batteries` (`BAT-`) | **no row has ever pressed `Enter` or `ctrl+z`**, `Input.imeSetComposition` has never been invoked, and **no primitive can address a block-relative caret offset or a range spanning a marker** — the Backspace-at-marker and chord-across-a-marker rows are *unwritable today*, not merely unwritten |

The per-component finding indexes (MDL-*, STG-*, HED-*, BAT-*) live in the roster; each component's own design brief consumes them.

### 10.2 DR-8 SUSPENDED — the ruled home cannot hold the ruled rules  *(RESOLVED `2026-12-22`: blocked on the foundation — §11.3)*

Measured on the installed framework, `file:line`:
- `HandlerDef` is `{name, event?, phase?, body?}` — **no `when`/`filter`/predicate** (`../Preempt-Providence/docs/specs/handlers.md:11-18`;
  `provident-ssr/dist/core/translate.js:152-159`).
- the host **throws the DOM event away** and forwards only its type (plus a form control's `value`; for a `contenteditable` div there is
  none): `provident-electron/dist/renderer/renderer.js:8918-8928`.
- dispatch matches the **name** and calls `body(ctx, ...args)` with `args === []` (`provident-ssr/dist/core/handlers.js:48-63`).

So an authored `keydown` def would fire, survive re-minting (it is data, re-authored every paint), and still be **blind to the key**. The
composition gate is worse: `input` fires *during* composition and nothing reachable from the action reports composition state. And the
ruled observable is not what a model-only rule produces: with the editable marker, **one Backspace at the text start deletes the trailing
space only**, leaving `#Title` — a paragraph with a stray `#`, not a reverted block.

The three homes, for the architect:
- **(a) upstream**: the host forwards the event (or a `when` predicate) into dispatch, filed as a foundation ask (`app/DEFECTS.md`
  D-126, `app/foundation-requests/FR-29-authored-handler-event-visibility.md`). Never patched here.
- **(b) the editor owns the raw listeners** — the pattern that **already exists in this module**: `bindShortcuts`
  (`modules/provident-editor-markdown/index.ts:826-851`) binds `keydown` on the painted node with a re-entry marker, re-attached at
  `:866`/`:904`. A `compositionstart`/`compositionend` pair would be attached the same way. This makes the two rules **component #1's**,
  and the stage authors no new handler.
- **(c) model-only** — accept the residual `#` and no composition gate: rejected, because it ships a corruption on a keystroke the
  operator will press.

### 10.3 DR-2's *site* does not reach four of the five write doors  *(RESOLVED `2026-12-22`: the trigger moves to the paint path — §11.1)*

DR-2 puts the trigger in `editor-md-set` after `serializeHtml`. The doors do not converge there: `editor-md-source-set` is a **different
action** (`:970`), `editor_set` runs in the **main half** (`:695`) and never touches a DOM, and the mirror (`:934`) only records. The
convergence point is `apply`/`applyTo` + `paintRendered`. Concretely today: `editor_set({text:'# T'})` records the model, announces, the
mirror records — and the next stage delivery's `paintRendered` short-circuits on
`focused === true && serializeHtml(standing) === held.text` (`:865`), i.e. **text equality with a `<p>` that is not an `<h1>`**: the block
never retags and no trigger ever fires for that door. Either the trigger moves to the paint path (one site that genuinely covers every
door) or the drift comparison becomes construct-aware.

### 10.4 DR-5's two addenda (exactness has no stated domain; a marker-only block has no stated serialization)  *(RESOLVED `2026-12-22`: §11.2 — the marker-only block KEEPS its text and is not a heading until text follows)*

1. **"Exactly" cannot hold against the renderer's own normalisation** — `renderMarkdown` trims every line (`:276`), trims a heading's text
   (`:290`), joins a paragraph's lines with one space (`:311`), drops a fence's language (`:283`), and accepts `***`/`___` while
   serializing `---`. The design must **name the accepted-normalisation set** and assert exactness over a canonical corpus, or the
   assertion is unfalsifiable.
2. **A marker-only block (`# `) has no serialization.** DR-1's corollary calls it *empty*; in a multi-block document that either drops the
   line (silent loss while typing) or emits `#` (which re-renders as `<p>#</p>`). The ruling names the refusal case, not this one.

**Also a doc correction this research caught:** the claim that the existing round-trip row is *"normalised and a false green for a
doubled marker"* is **imprecise** — `w1Norm` (`verify.mjs:3528`) trims lines and drops blanks, which does **not** hide a doubled `# `. That
row is weak for a different reason (it hides whitespace and blank-line drift), and DR-5 retires it in favour of exact equality anyway.

### 10.5 DR-7's reporting home (DR-11) and the marker's sheet owner (DR-9)  *(RESOLVED `2026-12-22`: DR-11 in §11.6; DR-9 stands as stated — the editor's sheet, real text, no `::before`)*

- **DR-11:** the stage owns the operator-visible status chip (`stage-shell-status`, `provident-stage/index.ts:706`) and the mode line
  (`:601-603`); the editor owns the measurement. A `live-disabled` line therefore needs a wire fact the stage can render — and the
  receipt's de-dupe key (`:933-935`) must include it or the operator never sees the transition.
- **DR-9:** the marker's faded rule belongs to **component #1's sheet** (`.md-doc`, `provident-editor-markdown/index.ts:1004-1026`), not
  the stage's: the stage's own sheet states it never styles the document (`provident-stage/index.ts:1274-1278`), and the 8's sample
  `.stage-doc .md-mark::before` is the **retired** pseudo-element form — the ruled marker is real text, so the rule is an opacity on the
  span and nothing more. The glyph must stay readable by `get_rendered_html`, which a `::before` would not give.

### 10.6 Accepted exceptions, recorded with their recheck triggers (RCA-11's carve-out)

Both are **structurally non-exercisable from a page session**; neither may ever be recorded as a pass.

| row | why it is unreachable | recheck trigger |
|---|---|---|
| the **true `text/html` paste** (DR-6's future feature) | CDP has no paste; `execCommand('paste')` is untrusted and needs a clipboard grant; the repo's "paste path" (`w2TypeSource`) is a selection replace and carries no flavour | `Browser.grantPermissions('clipboardReadWrite')` plus a `navigator.clipboard.write` of a `text/html` item plus a real `Ctrl+V` is proven to deliver a `paste` event in this Electron build |
| the **real OS IME** composition gate | no input method is drivable from a page session; `Input.imeSetComposition` is in the protocol but **has never been invoked in this repo**, so even a synthetic proxy is unproven | a host-side input-method driver lands, **or** `imeSetComposition` is probed and `compositionstart`/`compositionend` are observed |

### 10.7 The v1 primitive bill (component #4)

`typeChars` (per-character typing — every site today types a whole string), `caretAt(block, offset, markerBlind)` plus a `.md-mark`
range selector, a **marker-blind text walk** (a change to seven-plus existing sites, not a new helper), and a *proven* composition
primitive if the gate is asserted synthetically. The tool-door, read-arm, source-arm, undo and refusal rows need nothing new. **Two
harness defects must land before any marker row runs** (`app/DEFECTS.md` D-123/D-125): the rich leg's `send` swallows CDP errors, and its
body-ink measure counts marker characters — the latter would red five geometry rows for a measurement reason.

---

## 11. RULINGS `2026-12-22` (second set, architect) — the five answers that unblock the design phase

### 11.1 DR-2 AMENDED — the trigger's SITE is the **paint path**

The retag is evaluated in `apply`/`paintRendered` — the one site every door passes through (`editor-md-set`, `editor-md-source-set`,
`editor_set`, the mirror, and the stage's `editor-set` delivery) — **not** in `editor-md-set` after `serializeHtml`. Two consequences are
now contract, not preference:

1. **the retag's output must be byte-equal to `renderMarkdown(model)`** (`paintRendered:859` compares them, `reconcileSurface:649` rewrites
   on any difference): a retag that is merely "visually right" is clobbered by the next delivery and takes the caret with it
   (`STG-8`). This is the requirement `paintRendered`'s focused short-circuit (`:865`) makes non-optional.
2. **the ancestry veto lives at the same site**: a line inside `PRE`, `LI`, `BLOCKQUOTE`, `UL`, `OL` never retags in v1 (§9 DR-4).

### 11.2 DR-5 ADDENDUM RULED — a marker run is **not** a heading until text follows it, and the marker-only block KEEPS its text

The architect's words: *"Keep marker-only block, because a `# ` can be typed into `# Title`. The markdown parser should not interpret a header
marker as a header marker until it is followed by text to include as the header block."* Ruled:

- **the parser's heading predicate requires non-whitespace text after the run.** A line whose only content is a marker run (`# `, `##  `,
  `######`) stays a **paragraph** carrying that text — no retag fires, and the renderer emits it verbatim.
- **nothing the operator typed disappears.** The serializer emits a marker-only block's text **as typed** (this supersedes §10.4's
  "serialize to nothing" option, which is recorded as rejected).
- **exactness is asserted over a canonical corpus with a NAMED normalisation set** — trailing whitespace (the serializer's existing
  `trim()`, `provident-editor-markdown/index.ts:407`), a paragraph's line-join (`:311`), and a fenced block's language (`:283`). Everything
  else round-trips byte-exactly, and a marker-carrying heading is inside the exact set.
- **DR-1's corollary is unchanged and is not in tension with this**: the *blank predicate* is marker-blind (a document whose only content is
  a marker run is empty and may not overwrite a standing model), while *serialization* preserves the run. The predicate is about
  persisting; the serializer is about not losing keystrokes.

### 11.3 DR-8 RULED — **blocked on the foundation**; no raw listener is added ⟨**UNBLOCKED `2026-12-24` — `FR-29` ADDRESSED (`0.6.0`): the two rules are IMPLEMENTABLE as authored defs; the ruled text below stands as the record**⟩

> **⟨UNBLOCKED `2026-12-24` — `FR-29` IS ADDRESSED (`provident-electron@0.6.0`, ADOPTED in this tree). THE TWO RULES ARE NOW
> IMPLEMENTABLE AS AUTHORED DEFS, AND THIS SECTION'S "NOT IN v1" IS SUPERSEDED FOR THEM ALONE. THE TEXT BELOW IS KEPT AS RULED
> (`RCA-8(c)`): it is the reason the rules are authored rather than hand-bound, and it is the record of what v1 did without them.⟩**
>
> `FR-29-authored-handler-event-visibility.md` §8 (`0.6.0`) ships the **R1 append form**: a value-bearing control keeps its value at
> `args[0]` and the renderer appends a **frozen event view** as the **last** argument (`domEventView`,
> `node_modules/provident-electron/dist/renderer/renderer.js:8648-8667`; value-first/view-last at `:8943-8945`; `isComposing` `:8655`;
> `preventDefault` `:8665`). `docs/guides/modules.md:667-670` publishes it. So the two things this section said were unreachable are
> reachable **from an authored def** — which is the home DR-8 already ruled:
>
> - **Backspace-at-marker IS implementable** — `{name, event:'keydown'}` on the stage's `editor-md-surface`: the body reads `view.key`
>   and calls `view.preventDefault()` to cancel the browser default. **`R2` (`when`) did NOT land**, so the def still cannot inspect the
>   caret's offset through the view; the rule therefore reads the caret from **the module's own surface** (the node the module paints),
>   exactly as `bindShortcuts` did. The ruled observable is unchanged and is what the row asserts: *one Backspace with the caret at a
>   block's text start removes the whole marker run and reverts the block*.
> - **The composition gate IS implementable, and it is no longer only an accepted hazard** — `view.isComposing` plus a `compositionstart`/
>   `compositionend` pair authored as defs on the same surface: *no transform fires between `compositionstart` and `compositionend`*.
>   **The real-OS-IME limb stays PARKED with its own trigger** (`docs/pending.md`'s PARKED-WITH-TRIGGER row; §10.6): a **synthetic
>   `CompositionEvent`** drives the rule at APP layer, and a synthetic proxy is **never** a pass for the IME hazard itself.
> - **No raw `addEventListener` is added by this work.** The pre-existing `bindShortcuts` binding is unchanged by it (D-127's defect
>   fix is its own unit) and the two rules do **not** join it: the surface node is re-minted on every apply (D-63/D-60), so the ruled
>   home is the authored handler array — data, re-authored every paint — not a listener that must be re-attached.
>
> **⟨SHIPPED `2026-12-24` — both rules are AUTHORED and GREEN, run THREE times on the assembled app.** The defs live on the stage's
> `editor-md-surface` (`app/modules/provident-stage/index.ts:658-676`) and their bodies are two actions in `provident-editor-markdown`
> (`editor-md-marker-backspace`, which reads `view.key`, cancels the default and deletes the run where it lives; `editor-md-composition`,
> which gates the transform and flushes it at `compositionend`); the leg is `app/scripts/verify-live-syntax-gate.mjs` — **6 rows red
> first, then 6 green three times** (`A1.1`, `A1.2`, `A5`, `R1a`, `R1b`, `R2`; `67.1 s`, `81.4 s`, `65.6 s`). **The real-OS-IME limb remains PARKED with its trigger**, and
> `R2`'s synthetic `CompositionEvent` pair is a proxy, never a pass for it.⟩**
>
> **What is unchanged by the unblocking:** `surfaceMode`, the arms, the payload members, the ceiling, the paste park, the retag's site
> (`§11.1`: the DR-2 trigger stays on the **paint path** — a keydown def may not drive it), and the scope (**only these two rules**:
> no renderer/serializer, no marker span, no `live` member, no bridge).
>
> ⟨**CORRECTED `2026-12-24` (independent review `LO-2`) — THE KEYDOWN BODY **DOES** RETAG ON ONE LIMB, AND THAT IS THE DELETION.**
> The sentence above is right about the DR-2 **trigger** (the typing-driven transform stays on the paint path) and was being read as if the
> rule never touches a tag. It does: when the marker run lives in the ELEMENT — a heading, because `flushHeading` derives `# ` from the tag
> (`DR-1`'s shipped rule) — the action builds a `<p>`, moves the children and `replaceChild`s it (`provident-editor-markdown/index.ts`,
> `editor-md-marker-backspace`). **That retag IS the operator's deletion**, expressed in the one place the run is stored on that limb; the
> observable stays right because the serializer writes the model line and `flushHeading` re-derives `# ` from the tag on the next render.
> So: the DR-2 trigger is unmoved, and the deletion on the heading limb is a retag performed by the rule. Keep both statements, they are
> about different things.⟩

`FR-29` is filed and the two rules **wait for it**. The editor gains **no** new `keydown`/composition listener in v1: the existing
`ctrl+b`/`ctrl+i` binding (`bindShortcuts`) is the pre-existing mechanism and stays (its defect **D-127** is a defect fix, not a new
pattern). Consequences, recorded so no later pass reads them as an oversight:

- **Backspace-at-marker is NOT in v1.** The ruled observable still exists by hand: select the run and delete it (or press Backspace once per
  character), and the next transform reverts the block to `<p>` — which is DR-1's rule and is what the v1 rows assert.
- **the composition gate is NOT in v1, and that is a known hazard:** `input` fires during an IME composition, so a transform may run
  mid-composition. It is recorded as an **accepted hazard with a trigger**, never as a pass: `docs/pending.md`
  (`LIVE-SYNTAX-COMPOSITION-GATE-BLOCKED-ON-FR-29`).
- **the observable the FR must deliver is pinned here** so the handoff is testable: *one Backspace with the caret at a block's text start
  removes the whole marker run and reverts the block*, and *no render fires between `compositionstart` and `compositionend`*.

### 11.4 DR-12 RULED — a harness-placed selection is admissible as a PRECONDITION, and the wording is policed

The `batteries` component may place a caret/range synthetically to set up a row, **but** a row's claim is *"the caret stayed where it was
put"*, never *"where the operator typed"* — the operator's authority is not borrowed by the instrument (`scripts/live-drive.mjs:544-551`,
`H-3` clause 3). A row that is *about* caret survival must still include a **real keystroke** after the placement; the placement alone is
not the input path. This makes the chord-across-a-marker row writable now, and the Backspace row writable **when its rule exists** (after
FR-29), on the same vocabulary.

### 11.5 DR-13 RULED — a new bounded leg, `verify:live-syntax`

The live-syntax rows run on **their own leg**, not on `verify:rich`: an `app/package.json` script `verify:live-syntax`, a
`BATTERY_CAPABILITIES` row `{transport:'http', dom:'cdp', guard:'child'}` (`app/scripts/lib.mjs:396-411`), a `leg_timeout` case and one
`gate.sh` line (`:32-49`, `:95-111`), `declareCapabilities` + `capabilityViolation` (which `verify:rich` imports and never calls — **D-124**),
and `stopApp` + `exitWithVerdict` (`lib.mjs:529-578`). Reason: `verify:rich` already carries 207 rows, the html arm and the
graph/keyboard blocks on a 1500 s bound, so a red there is indistinguishable at leg level; the cost is one extra boot per gate (~50 s).

### 11.6 DR-11 RULED by the coordinator (integration, not architecture) — the editor MEASURES, the stage RENDERS

DR-7's `live-disabled` line has no home unless the measurement crosses one boundary: the editor decides (it owns the ceiling), the stage
displays (it owns `stage-shell-status`, `provident-stage/index.ts:706`, and the mode line `:601-603`). The ruled shape:

- the editor's **existing** `editor-changed` payload gains one **additive** member (`live: 'on' | 'disabled'`), never a new event;
- the stage renders it into its existing status line and **adds the member to the receipt's de-dupe key** (`:933-935`) or the operator never
  sees the transition;
- the pinned row that asserts the event's members (`app/scripts/verify.mjs:2344-2345`) is **extended, not relaxed**;
- until the ceiling ships, the member is absent — and absent must read as `on` (no new default to guess).

**This is a coordinator integration of two published surfaces**, recorded here because it changes a wire payload; it is not a new
architectural choice, and it may not widen any other member.

### 11.7 DR-14 RULED — the `live` edge may paint, but **only on the crossing INTO `disabled`**

The stage-surface design found that making `live: disabled` operator-visible at the instant it happens needs a **new paint trigger** in
`provident-stage`: the stage re-authoring its own page from an editor report (its §5.4). Ruled **yes, with one narrowing**: the paint is
armed on the **`on` → `disabled`** transition only — the crossing that needs explaining, because the operator's `# ` has just stopped
producing a heading. The recovery word (`disabled` → `on`, which needs deleting a large part of the document) rides the next paint turn the
stage takes anyway, and the word reaches the **receipt** and `stage_read` on **every** report regardless.

**⟨NARROWED FURTHER `2026-12-22` by the design review (`STG-AV-R3`) — the paint is armed only while the MARKDOWN RENDERED ARM IS DISPLAYED.**⟩ The review found that a
crossing while `surfaceMode === 'source'` would re-mint the surface and deliver `restore:true`, and the editor's `placeHeld` focuses the rendered node unconditionally
(`provident-editor-markdown/index.ts:805-811`) — i.e. focus would be stolen into a `display:none` contenteditable and the next keystroke lost. So the stage arms the paint only
when the rendered arm is the displayed one; the source arm gets no crossing paint. **And the reading position in the rendered arm is not restored across a re-mint by
construction** (that arm is not a scroll container, so its `scroll` is 0 in every report): v1 accepts that as an inherent cost of the paint, adds **no** new wire member for it,
and no row may claim a scroll restore in the rendered arm. The editor still owes its half (`placeHeld` must not focus a hidden node — a requirement recorded in the roster).

Cost, stated because it is real: a page re-author **re-mints** the surface node, so the caret and scroll are re-placed from the *same* report
(the design's `STG-INV-6`), a selection **range** does not survive, and the browser's undo stack does not cross it. Once per document, on the
crossing.

### 11.8 DR-15 RULED — the blank guard is a **DOM-read artefact defence**, so it lives on the **rendered-DOM door only**

DR-5's "blank predicate on `applyTo` too" is **amended**: placing it in `applyTo` would make *every* door unable to empty a document — the
operator clearing the source-arm textarea, and the agent's `editor_set({text:''})` included. Ruled:

- **the guard belongs to the door with the artefact.** It exists because "an empty DOM read against a non-empty model is the paint, not the
  operator" (`provident-editor-markdown/index.ts:959-963`); a textarea's `input` and an explicit `editor_set` are always somebody's act, so
  they may empty a document.
- **it is marker-blind** wherever it sits (DR-1's corollary) — a rendered arm whose only content is `# ` is **empty**.
- **it still repaints the standing model** (D-117), unchanged ⟨SHIPPED `2026-12-23` (Unit 0): the refusal is named, the repaint is `paintNow(standing, standing.caret)`, one log line carries `door=surface refusal=blank-over-content documentId=<id>` + the model's length only — envelope-class rows `MDL-UT-13/r1..r5`; **no live row yet**⟩.
- **the named limitation this creates:** emptying a document from the **rendered** arm remains impossible (the last keystroke reads blank
  over content and is refused) — a **pre-existing** hole, now named instead of inherited. **Trigger:** a discriminator that distinguishes a
  DOM read from an operator's erase lands (a payload member, or the host's `beforeinput`), at which point the guard is re-scoped.

**⟨ANNOTATED BESIDE `2026-12-23` (Unit 0's documentation review) — THE LIMITATION'S STATUS, TWO READINGS KEPT, because they point opposite ways and only one of them is about the shipped bytes (`RCA-8(c)`).⟩**

- **THE READING THAT FALSIFIED IT (round 1, `2026-12-23`, adversarial finding `U0-1`):** measured on a built artifact whose predicate was
  **inert**, *select-all → `#` → space* from the rendered arm **emptied the document**: the read serialized to `#`, and the round-1 predicate
  — a `/^ *#+ /` test applied **after** `serializeHtml` had already trimmed every block — required a space that was no longer there, so it
  answered "not blank" and **applied**. Over 20 fixtures it agreed with the old empty-string test in every case. **So the paragraph above was
  false at that head — but only because the guard was not yet the frozen predicate.** That falsification is a reading of the **bug**, and it is
  what made `U0-1` High.
- **THE READING THAT RESTORES IT (round 2, the shipped predicate):** `isBlankDocument` as frozen (§11.12's `MARKER_RUN`, trim **before** the
  strip) reads `#`, `# `, `##  `, `######` as **blank**, so the same act is **refused and repainted**. The rows are `MDL-UT-10/m1..m8` —
  `'# '`, `'<p>#</p>'`, `'<p># </p>'`, `'<p>##  </p>'`, `'<p>######</p>'` each **refused `blank-over-content` with the standing model repainted**,
  plus the two CONTENT controls (`'<p>#Title</p>`, `'a # b'`) and `m8`, the frozen `'#'`-is-blank reading. **All green** (`2026-12-23`: 42/42,
  `/tmp/opencode/unit0-leg2.log`).
- **THEREFORE, AT THIS HEAD: THE LIMITATION STANDS.** A rendered-arm erase still cannot land, and the marker-blind predicate is the reason it
  is *safe* rather than merely refused — the operator gets their document **painted back** (D-117) instead of an empty editor over a live model.
  The `'#'`-alone half of the question is **§11.12's**, not this section's, and it is what makes `'# '` and `'#'` the same read.
- **WHAT IS STILL UNMEASURED, named so no reader over-reads the above:** there is **no LIVE row** for any of this (the leg is envelope-class,
  `RCA-12`), so "select-all at the keyboard refuses" is a reading of the **module's bytes under a fake DOM**, not of the assembled app; and the
  trigger above is **unfired** — no discriminator exists, so the guard is still door-scoped, not act-aware.

### 11.9 The two designs' factual corrections (coordinator, no ruling needed)

- **the ceiling is in CODE UNITS, not bytes** — `LIVE_MAX_DOCUMENT_UNITS = 262144`, derived from the model text (the design's `MDL-N8`); DR-7's
  "named ceiling" is thereby discharged as a number a row can read, and **no byte claim is made anywhere**.
- **the exactness corpus gains two NAMED EXCLUSIONS beside the three normalisation classes** (`MDL-N17`): `***`/`___` serialize as `---`, and a
  `*`/`+` bullet serializes as `-`. Both are the renderer's pre-existing behaviour and both are excluded **by name** — the alternative
  (normalising them silently) is the false-green class DR-5 exists to retire.
- **no global attack-vector registry exists in `docs/L1`** (0 hits for `AV-[0-9]`/`ATK-E2E`), so the components use **local** ids
  (`MDL-AV-n`, `STG-AV-n`) marked `UNMAPPED — GAP`; the gap is recorded in the roster and no id was invented.

### 11.10 DR-16 RULED — the html arm's blank guard is narrowed to the same shape as DR-15's

The `html-editor` boundary record found the divergence (`HED-O3`): the html arm's guard is **total** over its doors — `editor_html_set({html:''})` is
refused `blank-over-content`, pinned by a live row (`app/scripts/verify-rich-caret.mjs:200-204`) — while the markdown arm's is now the rendered-DOM
door only (§11.8). Ruled: **the same act gets the same answer.** The html arm's guard narrows to the door with the artefact; the tool, source and stage
doors may empty an html document; the **row is re-shaped from "refused by name" to "applied, and the model is empty"** (never deleted — the refusal it
used to assert is the thing being re-ruled, and the row must say so).

**This is the one html-arm change in v1**, and it is a *consequence* of DR-15's principle, not a new feature: no allow-list byte moves, no new member,
no format conversion (`D-122` stays its own unit). It is owed by the `html-editor` component's implementation plan, with its own red set.

**Two realisation facts the `batteries` design established (§11.9's discipline — the oracle, not the claim):** *byte-equality with
`renderMarkdown(model)`* cannot be called from node against the painted DOM, so its live oracle is the **delivery pair** (the editor's reported text and
the surface's html, read back), and `MDL-INV-3` is the node-side half; and the operator-visibility row (`STG-IT-18`) is realised by **one tool-door call**
that crosses the ceiling, because the `live` member is a length and "type until it crosses" would take a quarter of a megabyte of keystrokes.

### 11.11 THE REVIEWS' CORRECTIONS TO THE RULINGS' *BASES* `2026-12-22` (the outcomes stand; three premises do not)

The two independent adversarial reviews (24 + 29 findings; records in `archive/reviews/2026-12-22-markdown-live-syntax-{wave1,wave2}-design-review.md`)
found three places where a ruling's **stated basis** is false while its **outcome** is right. Recorded here so no implementer builds on the false premise
and no reviewer reads the correction as a re-decision.

**(a) DR-3's "free" carets are NOT free — the basis is WITHDRAWN, the outcome stands (`MDL-AV-R1`, Blocker).** `replaceChild`/`appendChild` run the DOM's
*remove* steps, which **clamp every live range whose boundary is an inclusive descendant** of the moved node to `(oldParent, index)`; the re-insertion does
not restore it. And `splitText(n)` leaves a range at exactly `n` in the **head** node, i.e. inside the run. So "the nodes are moved, so the caret survives"
is false, and the retag **must save the caret (block index + marker-blind offset) before the surgery and restore it after** — which is the offset restore
the unit already owns (`setRichCaret`). DR-3's *promise* ("the caret stays where the operator typed") is unchanged; DR-3's *reason* is corrected; and
`MDL-INV-5`'s node-identity claim is withdrawn. **A second consequence, stated because it would otherwise be assumed:** whether the browser's undo stack
survives a **surgical** swap is **unverified** — no claim may be made either way until a row measures it, and D-117's undo argument applies only to the
wholesale `innerHTML` write it was written about.

**(b) DR-5's normalisation set gains a FOURTH named class: interior space folding (`MDL-AV-R2`, High).** The serializer runs every text token through
`collapse` (`[ \t\r\f]+` → one space), so `##  two spaces` serializes as `## two spaces`. That is the renderer's pre-existing behaviour, not a defect, and a
corpus that asserts the double space as EXACT is asserting a non-fixed-point. Named beside the other three (trailing whitespace, paragraph line-join, fence
language) and the two exclusions. **No fifth class may be added silently** — a new one is a ruling.

**(c) DR-2's TRIGGER CONDITION is superseded by the site amendment (§11.1), not merely relocated (`MDL-AV-R9`).** §9's condition was a *keystroke* test
("the first non-space character after a line-leading marker run"); §11.1 moved the site to the paint path, where four of the five doors are not keystrokes at
all. The condition is therefore **tag divergence**: the block's wanted element (from the model) differs from its standing element. The marker-run test
**survives** as the *wanted-tag* predicate (which run, if any, the line's text carries), and the §11.2 rule — a marker run is not a heading until
non-whitespace text follows it — is what bounds it.

### 11.12 THE `'#'`-ALONE QUESTION RULED `2026-12-23` — blankness and heading-ness are two rules, and `'#'` is BLANK

The Unit-0 red run surfaced a conflict between two things I had written in the same breath, and the ruling is one line each:

- **§11.2 governs the HEADING TRANSFORM**: a marker run is **not a heading** until non-whitespace text follows it, so a line of `#` alone stays a **paragraph carrying its text** and nothing the operator typed disappears.
- **DR-1's corollary governs BLANKNESS**: a document whose only content is a marker run is **empty**. `MARKER_RUN = ^#{1,6}[ \t]*` matches `'#'` (zero-or-more separator spaces), so `isBlankDocument('#')` is **true** — and it must be, because **the rendered door cannot tell `'#'` from `'# '`** (the serializer trims both to `'#'`). A predicate that tried would be asserting on a byte it never sees.

**So the TestWriter's `MDL-UT-10/m8` is right and my brief to it was wrong**: `'#'` is blank for the guard. The two rules do not collide in practice — the refusal only fires when the **standing model is non-blank**, so an operator typing `#` as the first character of a heading is never refused (their document is blank, and a blank over a blank is applied), while a rendered arm reduced to `#` over a live document is the D-117 artefact and is refused.

**Consequence for the frozen corpus:** `MDL-UT-10`'s blank list stands (`'# '`, `'##  '`, `'######'`, `' # '`, `'#'`), `MARKER_RUN` stands, and no row changes. My brief's control list is corrected here rather than in a row.

