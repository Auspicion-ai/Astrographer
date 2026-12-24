# L3 — `markdown-editor`: the signatures, the validation order, the retag, the ceiling, the log contract, the state model

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** **510** lines ⟨raised from 480 (`2026-12-23`, Unit 0's item-10d documentation review): §6.2's
caret premise is marked SUPERSEDED BY MEASUREMENT with the retired formula kept verbatim, §2.3 gains the `modelCaretOf` row, §1/§9.4/§10 amend the
`plainTextFromHtml` plan (the helper survives — `MDL-N9` withdrawn) and §3.1 states the as-shipped guard site; the file reads **500** lines after the
pass, and the annotate-beside discipline is what costs the lines — nothing superseded was deleted to fit the old figure⟩ ⟨raised to **480** at the end of the pass (the save/restore, the
pre-step, the re-entrancy rule, the first-candidate plan and `MDL-N21` landed at 475), up from 425, itself up from 400 (`2026-12-22` review
pass): §11.11 rewrites the caret contract (§4.2 gains save/restore), adds the residue pre-step (§3.3), the tag-divergence trigger
(§3.3), the re-entrancy rule (§3.2) and `MDL-N21`; the amendment is not optional prose, so the ceiling follows it⟩
(signatures + order + the retag's proof + the
ceiling + the log grammar + the landing plan; the `record-engine` 150-line precedent did not carry a defect-fix plan) · **Module:** `provident-editor-markdown`
(`app/modules/provident-editor-markdown/index.ts`, one file, two function-string halves + one sheet).
**Authority:** `app/SPEC-markdown-live-syntax.md` §9 + §11; the sealed surface is `docs/L2/markdown-editor/interface.md`
(`P1`–`P7`, `MDL-INV-1…7`, `MDL-BOUND-1…4`); the cases are `MDL-IT-1…16` in `docs/L2/markdown-editor/integration-cases.md`.
⟨**AMENDED `2026-12-22` (review pass)** for **SPEC §11.11**: (a) **`MDL-AV-R1`** — the retag's caret is **save (block index +
marker-blind offset) → surgery → restore (`setRichCaret`)**, never moved-node identity, and the undo stack across a surgical swap is
**UNVERIFIED** (`MDL-N21`); (b) **`MDL-AV-R2`** — interior space folding is a **fourth** named normalisation class; (c) **`MDL-AV-R9`** —
the trigger condition is **tag divergence**, the marker-run test survives as the *wanted-tag* predicate. Plus the review's
`MDL-AV-R3` (`HEADING_BREAK` is a **run test**), `-R4` (the residue sweep is a **`paintRendered` pre-step**), `-R8` (the plan stops at the
first candidate), `-R10` (the **re-entrancy** rule).⟩
⟨**AMENDED `2026-12-22`** for the two rulings that landed after the first draft: **§11.8 `DR-15`** (the blank guard is a DOM-read
artefact defence and sits on the **rendered-DOM door only** — this supersedes DR-5's "on `applyTo` too" and the former
`Pending architectural decision DR-14`, which is now **RULED as DR-15** and is a *different question* from the stage's `DR-14`
in §11.7) and **§11.7 `DR-14` (the stage's)** (the stage may re-author its page on the `on` → `disabled` crossing, which **re-mints**
the surface — §3.4 and `MDL-INV-7`). **§11.9** pins the ceiling's unit (code units) and accepts the two corpus exclusions.⟩**
**Markers:** `READ` = read this pass, `file:line` named **at the pre-edit head** — the landing shifts every line, so a reader keys on
**names**, never numbers. `RUN`: **none.** No code was written, no test, no script, no gate, no live leg.
**Layer declaration (RCA-12):** §2's signatures, §3's order, §4's plan/proof machinery, §5's ceiling and §7's state model are
**envelope/pure**. **§4's caret clause, §6's fade and §P6's repaint are assembled-app only** — `MDL-IT-4/5/6(L)/9/13` run on
`verify:live-syntax` and nothing here is app-green.

## 1. The file map (one file, and why every helper lives in it)

The module is a single `.ts` whose two halves are **function strings** with `SURFACE_HELPERS` (`:51-656`) interpolated into **both**
(`:662`, `:737`) — a module cannot import another module's runtime code (`:48-50`), and the two halves must each stand alone at
admission. Therefore **every helper below is authored inside `SURFACE_HELPERS` unless it is marked `client`**, and a `client`
helper must be reachable from `paintRendered` (it is).

| Region | Site | What changes |
|---|---|---|
| the shared helper block | `:51-656` | the constants, `renderMarkdown`, `serializeHtml`, `applyTo`, `isBlankDocument`, `markerSpanOf`, `liveStateOf` |
| `entry` (main) | `:659-714` | `announce` (+`live`), `editor_set` (one refusal arm), the adoption listener (routed through `applyTo`) |
| `client` (realm) | `:718-980` | `announce` (+`live`), `apply`, the mirror, `paintRendered`, `bindShortcuts`, the retag's nine helpers (§2.3 — nine since §11.11(a)'s save/restore pair), `editor-md-set` |
| the sheet | `:1004-1026` | one rule: `.md-doc .md-mark{opacity:.38}` |

**`plainTextFromHtml` (`:81-87`) is DELETED — ⟨AMENDED `2026-12-23` (Unit 0, D-127): THE DELETION PLAN IS WITHDRAWN FOR THIS HELPER, and its second half stands for one CALLER.⟩** As ruled `2026-12-22`, the *plan* was "both callers are replaced": `applyTo`'s `html` arm refuses by name (P3) ⟨that half **stands** — the `:124` call goes when `html-not-accepted` lands⟩ and
`editor-md-set`'s blank guard becomes `isBlankDocument` ⟨that half **stands** — shipped in Unit 0⟩. **What the plan did not foresee is a THIRD, new caller:** D-127's fix needs the renderer's **inverse** to map a DOM offset into the model, and it is exactly this helper — `modelCaretOf` calls `plainTextFromHtml(renderMarkdown(model))` (`:659`). **So the helper SURVIVES; what is deleted is one call site, not the function.** A design that deleted it would leave the chord with no model-space alignment source (and the `b1..b3` rows would have nothing to assert against). `MDL-N9` is withdrawn accordingly (§10). The region table above and the `:51-656` / `:659-714` / `:718-980` addresses are the `2026-12-22` head's; Unit 0 has already shifted them (`MARKER_RUN` `:89`, `isBlankDocument` `:94`, `decodeEntities` `:147`, `modelCaretOf` `:657`, `Object.create(null)` `:699`/`:769`) — they are **indicative until the units land**, and no row may assert an address.

## 2. The new and changed signatures (each with its totality / fail-soft arm)

### 2.1 Constants (module-initialised, the file's own existing idiom — `:63-69`)

| Name | Value | Why here |
|---|---|---|
| `MARKER_RUN` | `new RegExp('^#{1,6}[ ' + TAB + ']*')` | the **marker-blind** run: the blank predicate's and the retag's only run test |
| `HEADING_LINE` | `new RegExp('^(#{1,6})([ ]+)(\\S.*)$')` | the parser's heading predicate **with §11.2's text requirement**; group 3 is the heading's text, `g1+g2` is its run. **This constant is the surviving half of DR-2's old condition** — it is the *wanted-tag* predicate under §11.11(c) (`MDL-AV-R9`, §3.3) |
| `HEADING_BREAK` | `new RegExp('^#{1,6}([ \\t]|$)')` ⟨**CHANGED `2026-12-22` review pass, `MDL-AV-R3`** — was `^(#{1,6})[ ]+`⟩ | `isParagraphBreaker`'s test, and it is a **run test**: a marker run followed by a space/tab **or the line's end**. `isParagraphBreaker` is handed the **trimmed** line (`:233`), and `'# '.trim()` is `'#'` — so the old `[ ]+` form could never match a marker-only line, and `# ` **fused into the preceding paragraph** (contradicting this constant's own comment, `MDL-UT-4`'s three-block expectation and §11.2's "nothing typed disappears"). With the run test, a marker-only line is its **own block** and keeps its text (`MDL-UT-3/-4/-10`) |
| `LIST_UL` / `LIST_OL` | `^[-*+][ ]+` / `^[0-9]+[.][ ]+` | hoisted from `listKindOf:214-215`, `stripListMarker:224` (three `new RegExp` per call today) |
| `HR_TEST` | `^(-{3,}|[*]{3,}|_{3,})$` | hoisted from `:227` |
| `QUOTE_PREFIX` | `^>[ ]?` | hoisted from `:297` |
| `SPACE_RUN` | `[ \t\r\f]+` — **built by concatenation** (`new RegExp('[' + ' ' + TAB + CR + FF + ']+', 'g')`, the shape `collapse:404` already has) | hoisted from `collapse:404`; its deployed form is that expression, **not** a literal — a row that greps for `[ \t\r\f]+` would red on a correct implementation (`MDL-UT-22`) |
| `LIVE_MAX_DOCUMENT_UNITS` | `262144` | §5 |

### 2.2 Shared helpers

| Signature (`SURFACE_HELPERS`) | Total over | Fail-soft arm |
|---|---|---|
| `markerRunOf(line: string): string` | any value | non-string ⇒ `''`; no run ⇒ `''`; else the `#`…`######` characters **and their trailing spaces/tabs** |
| `isBlankDocument(text: string): boolean` | any value | `String(text).split(NL).every(line => line.trim().replace(MARKER_RUN, '').trim() === '')` — the line is trimmed **before** the run is stripped, so an indented run reads as blank exactly as the parser reads it; never throws, never returns a non-boolean |
| `markerSpanOf(run: string): string` | any value | `'<span class="md-mark">' + escapeHtml(run) + '</span>'` — the **ONE** author of the markup; empty run ⇒ `''` |
| `renderMarkdown(source: string): string` | any value | **CHANGED**, heading branch (`:287-293`): match `HEADING_LINE` on the trimmed line; **no match ⇒ the paragraph arm** (so `# ` is a `<p>` carrying its run). On a match emit `<hN>` + `markerSpanOf(run)` + `inlineHtml(escapeHtml(g3))`. **One output per input, gated by nothing** (`MDL-INV-4`) |
| `serializeHtml(html: string): string` | any value | **CHANGED twice**: (a) `flushHeading` (`:411-417`) **loses its `'#'` synthesis** — its body becomes `flushParagraph`'s (DR-1: the text is the writer); (b) `lowered` is computed **once, lazily** at the first dropped block, not inside the loop (`:488`). No `.md-mark` arm exists (`MDL-INV-6`). **Not a change, a NAMED property**: every text token runs through `collapse` (`:404`, `:465`), so an **interior** space run folds to one space — `##  two spaces` serializes `## two spaces`. That is the renderer's pre-existing behaviour and it is the **fourth named normalisation class** ⟨`2026-12-22` review pass, §11.11(b) `MDL-AV-R2`⟩ — a corpus that asserts the double space as EXACT asserts a non-fixed-point (`unit-tests.md` §2, `MDL-UT-8`) |
| `liveStateOf(text: string): 'on' \| 'disabled'` | any value | pure; `String(text).length > LIVE_MAX_DOCUMENT_UNITS ⇒ 'disabled'`, else `'on'`; **never absent** |
| `applyTo(surfaces, payload, door): {status, reason?, documentId?, held?, changed?}` | any value, any door token | **CHANGED twice**, see §3.1: (a) the refusal arms carry `documentId` — the client half needs it to repaint (`provident-editor-html/index.ts:306`'s shape); (b) the **`door`** argument, a closed token from `{tool, surface, source, stage, mirror}`, defaulting to `tool`. **`blank-over-content` is reachable only with `door === 'surface'`** (§11.8) — an unknown/absent token is **not** a surface |
| `answerOf`, `surfaceOf`, `documentIdOf`, `numberOr`, `equal`, caret helpers, `reconcileSurface`, `escapeHtml`, `escapeAttribute`, `decodeEntities`, `inlineHtml`, `delimiterAt`, `listKindOf`, `indentOf`, `stripListMarker`, `isHorizontalRule`, `isParagraphBreaker`, `parseList`, `renderList`, `readMarkupTag`, `hrefOf` | — | **unchanged**, except the regexes they call (§2.1) |

### 2.3 Client-only helpers (the retag's nine, all `client`) ⟨**nine, not eight**: §11.11(a) adds `caretAnchorOf`/`restoreCaret` as one
save/restore pair — `restoreCaret` wraps the **existing** `setRichCaret`, so the pair is one new mechanism, and the count is stated so a
reader keyed on "eight" is not misled⟩ ⟨**the "nine" counts the RETAG's set only** — `modelCaretOf`, added by Unit 0 `2026-12-23`, is the CHORD's
helper and is deliberately outside it; the table below therefore lists **ten** rows, nine of them the retag's⟩

| Signature | Total over | Fail-soft arm |
|---|---|---|
| `blockNodesOf(node: Element): Node[]` | `null`/non-element | `[]`; direct children only, whitespace-only text nodes dropped (`MDL-BOUND-2`) |
| `canonicalBlocksOf(html: string): {tag: string, innerHtml: string, run: string}[]` | any value | `[]` on anything it does not recognise; a **flat** top-level scan over the renderer's own closed tag set (`h1..h6`,`p`,`pre`,`blockquote`,`ul`,`ol`,`hr`) — **not** a second parser: it never derives content, only splits our own output at depth 0 |
| `retagVerdict(domTag: string, wantedTag: string): string \| null` | any pair | `null` unless **one side is `h1`…`h6`** (DR-4) and neither side is in `{PRE, LI, BLOCKQUOTE, UL, OL}` (§11.1.2 veto); `domTag === wantedTag` ⇒ `null`; else `wantedTag` |
| `caretAnchorOf(node: Element, index: number, runLen: number): {block: number, blind: number, phase: 'before-run' \| 'after-run'} \| null` ⟨**new**, §11.11(a)⟩ | no selection, no document, `index`/`runLen` non-numeric | the **save** half: `null` when the caret cannot be expressed as a marker-blind anchor — a non-collapsed selection, an element-anchored boundary, or a caret **strictly inside** the run (`0 < dom < runLen`) ⇒ the retag **declines**. Otherwise `blind = dom − runLen` for `phase:'after-run'` (a marker counts **zero** caret positions — DR-3(a)'s rule, which survives), `blind = dom` for `'before-run'` |
| `restoreCaret(node: Element, anchor): boolean` ⟨**new**, §11.11(a)⟩ | a `null` anchor, no selection | the **restore** half: converts `{block, blind, phase}` to a **document** offset (the marker-blind lengths of the blocks before it, plus `runLen + blind`) and calls the existing **`setRichCaret`** (`:611`). `false` when the block or the run has gone — the caret is then left where the browser put it, never guessed |
| `markerSpanFromDom(run: string): Element` | any value | a `span` with `className='md-mark'` and `textContent=run`; **`class` set before any other attribute**, because `outerHTML`'s attribute order is part of the byte contract (`MDL-INV-3`) |
| `dropMarkerResidue(el: Element): number` | non-element | `0`; removes **empty** `.md-mark` spans and any `.md-mark` span after the leading one (`MDL-BOUND-1`), counting them. **Called from TWO sites** ⟨`2026-12-22` review pass, `MDL-AV-R4`⟩: `paintRendered`'s **pre-step** (§3.3 step 2b — the site that catches the no-divergence scenario, where no retag fires at all) and `execute` step 1 (the per-candidate site, before the proof) |
| `wrapMarkerRun(el: Element, run: string): boolean` | non-element, `run === ''` | `false`; if the block's leading text already **starts with** `run`, split that text node at `run.length` and move the first half into `markerSpanFromDom(run)`; if the leading text does **not** start with `run` (an indent, a divergence) ⇒ `false` and the surgery declines. ⟨**corrected `2026-12-22` review pass, §11.11(a)**: the row said `splitText` "is selection-safe (ranges in the node are adjusted)" — that is the false half of DR-3's withdrawn basis: `splitText(n)` leaves a range at exactly `n` in the **head** node, i.e. *inside the run*. It does not throw and it does adjust ranges; it does **not** keep the caret where the operator had it, which is `caretAnchorOf`/`restoreCaret`'s job (§4.1)⟩ |
| `retagBlocks(node: Element, canonical: string): {changed: number, exact: boolean}` | `null`, any canonical | `{changed:0, exact:false}` on: no candidate, a candidate that is not `retagSafeFor`, an anchor `caretAnchorOf` cannot express (`null`), a probe whose `innerHTML !== canonical`, or any throw inside one `try`. **Never throws**; `changed ∈ {0,1}` (`MDL-BOUND-2`'s first-candidate plan) |
| `retagSafeFor(node: Element, block: Node): boolean` | no selection, no document | `true` when the surface is not focused or the selection is collapsed **inside this block** and its `startContainer` is **not the block element itself**; `false` otherwise (DR-3's decline set, §4.4). ⟨`2026-12-22` review pass⟩: the expressibility test lives in `caretAnchorOf` (a caret strictly inside the run declines) — `retagSafeFor` answers *is the selection a shape we may touch*, `caretAnchorOf` answers *can its position be written down*; both must pass |
| `paintRendered(node, held, prefer): boolean` | — | **CHANGED**, §3.3 |
| `modelCaretOf(text: string, domOffset: number): number` ⟨**new, Unit 0 `2026-12-23`** — the D-127 re-base's helper, §6.2; `MDL-UT-24/b1..b3`⟩ | any `text`, any `domOffset` | **never throws, always a MODEL position in `[0, text.length]`.** `model = String(text ?? '')`; `plain = plainTextFromHtml(renderMarkdown(model))`; `target` = a finite `domOffset` floored and clamped to `[0, plain.length]` (non-numeric ⇒ `0`); then one left-to-right walk: while `at < model.length && read < target`, a character where `model.at === plain.read` advances **both**, otherwise it advances **the model only** (it is a delimiter the rendered surface does not show). Returns `at`. **The clamp is the guarantee**: a DOM offset that is too large (a toggle-off, a collapsed-after-command read) saturates at the model's end instead of addressing past it |
| `bindShortcuts(node): void` | non-element, no `addEventListener` | **CHANGED**, §6.2 (D-127) |
| `apply(payload, door): {status, reason?, documentId?}` | any value | **CHANGED**, §3.2 — the two actions pass `'surface'`/`'source'`, the stage's listener `'stage'`, the mirror `'mirror'` |
| `announce(id, held): void` *(both halves)* | — | **CHANGED**: the payload gains `live: liveStateOf(held.text)`; `quiet:true` unmoved; the `try/catch` unmoved |

## 3. The validation order (the order is load-bearing at three sites)

### 3.1 `applyTo` — the ONE door (every write path converges here; `MDL-INV-2`)

**⟨AS SHIPPED `2026-12-23` (Unit 0) — THE GUARD'S SITE IS THE ACTION, AND THE `door` ARGUMENT IS STILL THIS DESIGN'S TARGET.⟩** Unit 0 landed
**step 3's predicate and its refusal/repaint/log** (below) inside `editor-md-set`'s **action body** (`:1020-1030`), not inside `applyTo`:
`editor-md-set` is the only caller that reads a **DOM**, so the door the guard belongs to is the only door that exists today, and the refusal it
returns is the action's answer. **What is NOT shipped, and stays this design's plan: the `door` parameter, `applyTo`'s refusal arm, and the
five-token call-site matrix** — they land with the unit that makes the other doors' emptying a *tested* property rather than a consequence
(`MDL-IT-8/d1..d4` already assert the consequence at the action/tool/mirror seams). **No reader may take the shipped placement as a re-decision:
DR-15's ruling is about WHICH DOOR, and that is unchanged.**

```
1  id = documentIdOf(payload)                  → ''            ⇒ refused {reason:'document-required', documentId:''}
2  text = typeof payload.text === 'string'      ⇒ that string
        : typeof payload.html === 'string'       ⇒ refused {reason:'html-not-accepted', documentId:id}   ← DR-5
        :                                         refused {reason:'text-required',    documentId:id}
3  door === 'surface' && isBlankDocument(text) && isBlankDocument(before.text) === false
                                                 ⇒ refused {reason:'blank-over-content', documentId:id}   ← DR-15 / D-117
4  caret = numberOr(payload.caret, before.caret); scroll = numberOr(payload.scroll, before.scroll)
5  changed = text/caret/scroll differ;  dirty = changed ? true : before.dirty
6  surfaces[id] = {text, caret, scroll, dirty};  answer {status: changed?'applied':'unchanged', documentId, held, changed}
```

- Step **3 before 4** because a refusal must not move the caret. Step **2 before 3** because `{html:'<p></p>'}` is
  `html-not-accepted`, **not** `blank-over-content` — the name is the diagnosis (row `MDL-IT-11(c)`).
- Step 3's `before` arm is **not** symmetric on purpose: a blank standing document may take a blank (nothing is lost), and a row
  asserts that so the guard cannot pass by refusing everything (`MDL-IT-8`'s control).
- **Step 3 is DOOR-SCOPED — this is DR-15, §11.8, and it supersedes the former `Pending architectural decision DR-14` and DR-5's
  "on `applyTo` too".** The guard is a **DOM-read artefact defence**: it exists because an empty DOM read against a non-empty model
  is the paint, not the operator (`:959-963`). So it fires **only** on `door === 'surface'`; the **source arm** (`editor-md-source-set`,
  a textarea whose `input` is always somebody's act) and the **tool** (`editor_set({text:''})`) **may empty a document**, and so may
  the stage's set and the mirror. The predicate stays **marker-blind** wherever it sits.
- **Step 3's `before` arm is not symmetric on purpose**: a *blank standing document* may take a blank (nothing is lost) — the
  row that asserts this is what stops the guard passing by refusing everything. With DR-15 the arm is only reachable on the surface
  door, so `isBlankDocument(before.text) === false` is the whole of the condition there.
- **The limitation DR-15 names is CARRIED, not fixed** (§11.8's last clause): from the **rendered** arm a document still cannot be
  emptied — the last keystroke reads blank over content and is refused. `docs/pending.md`'s DR-15 entry owns the text and the trigger
  (a discriminator for a DOM read vs an operator's erase, a payload member or the host's `beforeinput`); **this design cites it and
  makes no erase claim** (`interface.md` `MDL-N19`).
- **The door tokens and who passes which**: `editor-md-set` → `surface`; `editor-md-source-set` → `source`; `editor_set` →
  `tool`; the stage's `editor-set` listener → `stage`; the mirror (`OWN_CHANGED`) → `mirror`. **The mirror is still routed through
  `applyTo`** (`MDL-N3`) — for one order and one `dirty` rule, **not** to inherit a guard it must not have; with DR-15 the mirror
  adopting an empty document is **lawful**.

### 3.2 `apply` (client) — the wire rules, the door it forwards, then the paint

```
1  payload.editor is a non-empty string ≠ MODULE
        ⇒ {status:'ignored', reason:'editor-mismatch'}          (before applyTo: a foreign set is not this editor's fact)
2  applied = applyTo(surfaces, payload, door)        // the caller's token: 'surface' | 'source' | 'stage' | 'mirror'
3  applied.refused && reason==='blank-over-content'   // reachable only for door==='surface' (DR-15)
        ⇒ log once; paintNow(surfaceOf(surfaces, applied.documentId), that record's caret); return the refusal   ← D-117
   applied.refused (any other)
        ⇒ return it, paint nothing
4  current = applied.documentId; remember surfaceId/sourceId/pageId (wire ids, D-504)
5  changed ⇒ announce(applied.documentId, applied.held)         (the payload now carries `live`)
6  paintWithRetry(applied.held, 0, payload.restore === true)   ← the node is RE-RESOLVED here
```

**Re-entrancy: step 5 can re-enter this module before step 6** ⟨`2026-12-22` review pass, `MDL-AV-R10`⟩. `announce` is synchronous, so
a `live` report **is** delivered before this `apply` paints. If the report crosses the ceiling (`on` → `disabled`), the stage's edge-armed
re-author (§11.7) can therefore rebuild the page — and **re-mint `editor-md-surface`** — *inside step 5*. The rule, and it is a rule, not
a hope:

- step 6 **re-resolves the node from the wire id** (`nodeFor:749-761`) after `announce`; it must never carry a node reference (or a
  `standing` string, or a selection) across the announcement;
- step 6's **`prefer` stays `0`/false** on that turn: the re-mint's owner re-places the caret and the scroll from the *same*
  record (`§11.7`'s `STG-INV-6`), so this module placing one too would move the operator's place twice (`interface.md` §3);
- what step 6 then finds is an **empty, block-less** node, which is §3.4's case, not a retag case (`MDL-INV-7`). "Which paint wins" is
  answered by ownership: the **stage** owns the fresh node, this module fills it;
- `payload.restore === true` (an operator-open) still reaches `placeHeld` — that is a *different* turn, and it is the one place a
  placement is this module's to make.

### 3.3 `paintRendered` — the trigger's SITE (§11.1), the residue pre-step, and why the retag precedes the short-circuit

```
1  canonical = renderMarkdown(held.text)
2  standing  = String(node.innerHTML)
2b for each b of blockNodesOf(node): dropMarkerResidue(b)   // THE PRE-STEP (MDL-AV-R4): empty/extra .md-mark spans, per block
   if anything was removed ⇒ standing = String(node.innerHTML)   // re-read after the sweep
3  standing === canonical                      ⇒ (prefer ? placeHeld : --) ; return false
4  retagged = false
   if (liveStateOf(held.text) === 'on') {
      var r = retagBlocks(node, canonical)                  // {changed, exact}; never throws
      retagged = r.changed > 0
      if (retagged) standing = String(node.innerHTML)
      if (standing === canonical) { if (prefer === true) placeHeld(held, true); return true }
   }
5  focused === true && serializeHtml(standing) === held.text && prefer !== true   ⇒ return retagged
6  bindShortcuts(node); return reconcileSurface(node, canonical, held.caret, prefer === true) || retagged
```

- **The trigger condition is TAG DIVERGENCE** ⟨`2026-12-22` review pass, §11.11(c) `MDL-AV-R9`⟩: *the block's wanted element (from the
  model) differs from its standing element*. §9's keystroke condition ("the first non-space character after a line-leading marker run")
  is **superseded**, because the site moved to the paint path (§11.1) where four of the five doors are not keystrokes at all. The
  marker-run test **survives as the wanted-tag predicate** — `HEADING_LINE` (§11.2) answers *is this line a heading*, hence *which* element
  the block wants — and §11.2 bounds it: a marker run is not a heading until non-whitespace text follows, so a marker-only line's wanted
  tag is `p`, it diverges from nothing, and no retag fires.
- **Step 2b exists because no retag fires in the residue scenario** ⟨`MDL-AV-R4`⟩. `MDL-IT-14(c)`'s shape — an **empty**
  `<span class="md-mark"></span>` before a text — leaves every step declining: `retagVerdict('p','p')` is `null`, step 4 never runs, step 5
  returns on text equality (the empty span contributes no text) and the residue **survives the paint, forever**. Sweeping it in the paint
  **pre-step** is the fix; a sweep inside `execute` cannot reach a paint that never retags. The sweep is a direct-children scan, it is
  **not** a retag (so P4's ceiling does not gate it — `'disabled'` disables the transform, not DOM hygiene), and it is idempotent with
  `execute`'s own step 1. Its row is `MDL-UT-31`.
- **Step 4 must precede step 5.** Today's focused short-circuit (`:865`) returns on **text equality** and is exactly why
  `editor_set({text:'# T'})` never retags (§10.3): the text already matches while the element does not. Moving the retag after the
  short-circuit leaves the block a `<p>` forever on every door but a blur. Step 4 runs **only** when the standing DOM is already
  divergent (step 3), so an ordinary keystroke costs one string compare plus one top-level tag walk — no clone, no serialize.

### 3.4 The re-mint case (§11.7): the stage's `live` edge rebuilds the page, and this paint must survive it

The stage **may re-author its own page** on the **`on` → `disabled`** crossing (§11.7, the stage's `DR-14` — *a different question
from the editor's former pending `DR-14`, which is now `DR-15`/§11.8; the shared number is a coincidence of proposals*). A page
re-author **re-mints** the authored node, so the very next `paintRendered` runs against a **fresh** element: `innerHTML` is `''` (the
authored empty content, `provident-stage/index.ts:655-664`), it is **unfocused** (so `:865`'s short-circuit cannot apply), no
`.md-mark` survives, and `node.__mdShortcuts` is gone. `MDL-INV-7` is the contract for that instant:

1. **The whole canonical form is written** — step 2/3 of §3.3 see `standing === ''` ≠ `canonical`, step 4 finds **no candidate**
   (there is no block to compare), and `reconcileSurface` writes `renderMarkdown(held.text)` in one assignment. Byte-equality is
   trivially `MDL-INV-3`/`MDL-INV-4`-conforming: the write **is** the canonical form.
2. **The caret and the scroll come from the record the report carried** — the stage re-places them from the *same* report
   (`§11.7`'s `STG-INV-6`), and this half does the same on its own paint (`reconcileSurface(…, held.caret, prefer)` and
   `placeHeld(held, true)` on an open). **Neither side may expect the node identity of the pre-edge caret**: there is none.
3. **A selection RANGE does not survive the re-mint** (§11.7 says so, and `§11.7`'s own cost line adds that the browser's undo stack
   does not cross it either). **No row of this component may claim a range survives a `live` edge** — `MDL-IT-4`'s claim is *the caret
   stayed where it was put*, and `MDL-IT-16` asserts the re-mint with a **collapsed** caret only.
4. **`bindShortcuts` re-attaches** because a fresh node has no `__mdShortcuts` (`:827`); the marker guard is the node, not a global, so
   this is free — and it is asserted, because D‑127's chord would otherwise be dead on the one node the operator is looking at.
5. **No second `editor-changed`**: the re-author delivers the same text, `applyTo` answers `unchanged`, `changed` is false and
   `announce` is not called (`MDL-IT-13`/`-16`). An edge that storms its own page would loop, which is the failure this clause
   forbids.
6. **The re-mint can happen INSIDE this module's own `apply`** ⟨`2026-12-22` review pass, `MDL-AV-R10`⟩, because the report that
   triggers it is announced synchronously (§3.2 step 5). So the paint that writes the whole canonical form is the **outer** paint of a
   turn whose announcement already re-authored the page: it re-resolved its node by wire id, it places **no** caret, and it takes this
   section's path. The stage's paint owns the fresh node; this one fills it.

## 4. The retag, in full

### 4.1 The plan, the proof, and the replay (one synchronous turn, no `await`)

```
retagBlocks(node, canonical):
  dom = blockNodesOf(node); want = canonicalBlocksOf(canonical)
  if (dom.length !== want.length) return {changed:0, exact:false}          // a different block COUNT is not a retag case
  plan = []
  for i in 0..dom.length:
     tag   = dom[i].nodeType === 1 ? dom[i].tagName.toLowerCase() : ''
     wanted= retagVerdict(tag, want[i].tag)                                // §11.11(c): TAG DIVERGENCE is the trigger
     if (wanted === null) continue
     if (!retagSafeFor(node, dom[i])) return {changed:0, exact:false}      // DR-3: decline, never half-do
     anchor = caretAnchorOf(node, i, want[i].run.length)                   // §11.11(a): THE SAVE
     if (anchor === null) return {changed:0, exact:false}                  // the caret cannot be expressed ⇒ decline
     plan.push({index:i, tag:tag, wanted:wanted, run: want[i].run})
     break                                                                 // MDL-BOUND-2: the FIRST candidate only
  if (plan.length === 0) return {changed:0, exact:false}
  probe = node.cloneNode(true)                    // a byte-clone: the replay's precondition
  execute(probe, plan)                            // the clone carries no selection: nothing to save or restore
  if (String(probe.innerHTML) !== canonical) return {changed:0, exact:false}   // MDL-INV-3: proved before the live node is touched
  execute(node, plan)                             // the SAME indices and offsets, one synchronous turn later
  restoreCaret(node, anchor)                      // §11.11(a): THE RESTORE (via setRichCaret)
  return {changed: plan.length, exact: true}
```

- **The plan stops at the first candidate** ⟨`2026-12-22` review pass, `MDL-AV-R8`⟩. The earlier draft planned over **every** divergent
  candidate while `MDL-BOUND-2` promised ≤1 block per paint — a bound contradicted by its own contract. The `break` makes the bound
  honest: a second divergent block is a **second paint's** work (the next delivery reaches it), the `changed` count is `0|1`, and
  `exact` remains a whole-node comparison (the proof still compares the **entire** `innerHTML`, so a second divergence makes the proof
  fail and the caller take `reconcileSurface` — correct, and stated rather than hidden). Candidates **after** the first are not examined,
  so a later unsafe selection is not a reason to decline: it is a later paint's decline.
- **The caret is SAVED before the commit and RESTORED after it** ⟨§11.11(a) `MDL-AV-R1`⟩ — not carried by the moved nodes. The save is
  `{block index, marker-blind offset, phase}`; the restore converts it back to a document offset and calls `setRichCaret`. Both the
  element arm and the bare-text arm need it, because **both** run the DOM remove steps (`replaceChild`/`appendChild` clamp every live
  range whose boundary is an inclusive descendant of the moved node) and the wrap runs `splitText` (which leaves a range at `n` in the
  **head** node, i.e. *inside* the run). `MDL-IT-4`/`-6` are restated in those terms; no row may claim node identity.
- **The proof is a detached clone, the commit is a replay.** The live node is not touched until the same operations have produced
  the exact canonical string on a clone of it. This is what makes `MDL-INV-3` a *checkable* invariant instead of a hope, and it is
  why a merely visually-right retag cannot ship. The **selection is not cloned**, so `execute` on the probe saves and restores
  nothing, and the anchor is used exactly once — on the live commit.
- **`execute` is index-and-offset deterministic** and holds **no asynchronous gap**: `probe` is a `cloneNode(true)` of the live node
  taken in the same turn, and nothing between the two calls can mutate the live tree (no event, no timer, no `await`). A future edit
  that introduces an `await` between them breaks the replay — stated as the contract's one timing clause.
- **Cost:** one `cloneNode` per **retag occasion** (a tag actually differs — i.e. once per heading created or reverted), never per
  keystroke. `MDL-BOUND-2`'s ≤1 block per paint bounds the *surgery*, and the plan's early `return` bounds the **clone**.

### 4.2 `execute(host, plan)` — per candidate, in this order

`execute` is **module-private**: it is `retagBlocks`'s body, not a published helper (§2.3 lists the surface; this is its
implementation), and it is the only place in the component that calls `replaceChild`.

1. `dropMarkerResidue(block)` — empty `.md-mark` spans, and any beyond the leading one (`MDL-BOUND-1`). Idempotent with
   `paintRendered`'s pre-step (§3.3 step 2b).
2. **Two block shapes, one rule — "moved, not copied" (a CONTENT rule, not the caret's).** ⟨**corrected `2026-12-22` review pass,
   §11.11(a)**: the former parenthetical read *"DR-3: node identity is what carries the caret"* — that is **false** and is withdrawn;
   the children are moved because moving preserves text and inline markup, while the caret is restored by offset (§4.1, `MDL-INV-5`)⟩
   (a) an **element** block: `next = document.createElement(wanted)`; `while (block.firstChild) next.appendChild(block.firstChild)`; the
   swap is step 4's; (b) a **bare text node** (`nodeType === 3`) — the shape a freshly typed line has in a Chromium contenteditable,
   and the shape the *first* `# ` typed into an empty document produces, so this arm is not exotic:
   `block.parentNode.replaceChild(next, block)`, **then** `next.appendChild(block)`; step 4 is then already done. **Its ranges do NOT
   survive** ⟨`2026-12-22` review pass⟩: this arm is the one §11.11(a) measured — the remove step clamps a range inside the moved node
   and the `splitText` wrap leaves one inside the run — so the restore, not the move, is what puts the caret back.
3. If `wanted` is `h1`…`h6` and `run !== ''` and the interior does not already begin with `.md-mark`: `wrapMarkerRun(next, run)` —
   over `next`'s children on the element arm, by `splitText` on the node on the text-node arm. **The run comes from the canonical
   block, never from the DOM** (the model is the writer).
4. `block.parentNode.replaceChild(next, block)` — the element arm only.
5. Nothing else — no `innerHTML =` anywhere in a retag (`MDL-INV-5`).

### 4.3 What the marker's byte shape must be, and why

`<span class="md-mark"># </span>` — one attribute, `class`, set first. The canonical string is produced by `markerSpanOf`; the DOM
span by `markerSpanFromDom`; **two authors of one shape**, so a unit row pins `markerSpanFromDom(run).outerHTML === markerSpanOf(run)`
for every run of 1..6 hashes with 1..3 spaces (`MDL-UT-9`). Without `data-mark` there is no attribute to disagree with the text, and
`outerHTML`'s attribute order is trivially stable.

### 4.4 The failure modes accepted (DR-3), restated after §11.11(a)

**A selection that cannot be expressed as a marker-blind anchor is declined, not half-restored.** The decline set is DR-3's, with one
member added by §11.11(a):

- a **non-collapsed** selection, or one whose `startContainer`/`endContainer` **is** the block element (an element-anchored boundary);
- **new** ⟨§11.11(a)⟩: a caret whose offset lies **strictly inside** the leading run (`0 < dom < runLen`). It cannot be written as a
  marker-blind offset — the run counts zero positions — and a blind restore would silently jump it past the run, which is `MDL-AV-4`
  (caret theft) wearing a success answer.

A decline returns `{changed:0}` and step 5/6 of §3.3 runs — the **pre-existing** full rewrite with the offset re-place
(`reconcileSurface:639-655`), which is today's behaviour and is no worse.

- **Residual (named, not hidden):** a caret anywhere else inside the block is restored **by offset**, to the position it had — a caret,
  never a selection range; and a **selection range** is not restored at all (a decline is what it gets). `MDL-IT-6`'s `L` clause asserts
  the restore; **no row asserts selection survival across a retag**, and none may claim it.
- **Residual #2 (named, not claimed):** whether the **browser's undo stack** survives a surgical swap is **UNVERIFIED**
  (§11.11(a)). No page of this component may state that it does or does not; `MDL-N21` owns the measurement.

## 5. The ceiling, and the `live` member (DR-7, DR-11/§11.6)

- **`LIVE_MAX_DOCUMENT_UNITS = 262144`** UTF-16 **code units**, compared against `String(text).length`. Derivation: SPEC §4 requires
  a **200 KB** document to stay inside the live arm; 200 KiB = 204800 units, so the ceiling admits it with ~28 % headroom. **The
  figure is code units, not bytes** (`MDL-N8`): for ASCII markdown they coincide, for non-ASCII a byte count would be *larger* — and
  the ceiling is honest only if it measures the thing the cost is proportional to, which is the number of units the scanner walks,
  not the UTF-8 length. **`§11.9` pins this reading** (code units, `MDL-N8` discharged; **no byte claim is made anywhere**).
- **A structural bound replaces DR-7's numeric "markers per block"**: `MDL-BOUND-1` — at most one `.md-mark` span per block, by
  construction; an extra span is residue and the retag's step 1 drops it. A threshold would be a second ceiling that can never be
  reached by a model this renderer produces (a heading has exactly one run), and a figure nothing can exceed is a figure no row can
  falsify (`MDL-N10`).
- `'disabled'` gates **the retag only** (§3.3 step 4). The renderer always emits the span (`MDL-INV-4`), so a disabled surface is
  never inconsistent with an enabled one — it is a surface where typing does not transform, and a delivery still does. ⟨`2026-12-22`
  review pass⟩ The **residue sweep is not gated**: it is DOM hygiene, not a transform (§3.3 step 2b), and a disabled surface that kept
  an empty marker span forever would be a *worse* surface than the enabled one, against DR-7's "does strictly less work" claim in kind
  but not in correctness.
- **The member is derived at emit, never stored** (§7) — so `absent reads as on` needs no migration and no default.
- **It is a STATE, never an edge** (`§11.7`): both halves put it on **every** report, and the stage reads it on every one. The stage's
  **painting** is armed on the `on` → `disabled` crossing only — that is the stage's mechanism (`STG-`) and it changes nothing here.
  A reader must not infer that this component withholds the recovery report, nor that the member is meaningful only at a transition;
  and the re-mint the stage's edge causes is §3.4's.
- **Log de-dupe by a latch, not by state:** each half keeps `lastLive` (`'on'` initially) **only** to suppress a duplicate log line
  when the ceiling state has not changed. It is not on the wire, not persisted, and not a surface-record member.

## 6. The refusal, limit and log contract

### 6.1 Sites, fields, and what must never be logged

The module logs with its one existing call shape, `ctx.log(subsystem, message)` (`:713`, `:979`) — a **two-argument message**, not a
structured record, so this component's contract is the **message's grammar**:

`<event> door=<token> refusal=<word> documentId=<id> [measured=<n>] [ceiling=<n>] [block=<index>] [reason=<token>]`

`door=` is not decoration: it is the field that lets a row assert **which door** refused, which is the whole of DR-15's ruling.

| Site | Event line | When |
|---|---|---|
| `editor_set` (tool, `:695-702`) | `set-refused door=tool refusal=html-not-accepted …` / `…=text-required …` / `…=document-required`. **`blank-over-content` is NOT in this row**: the tool door may empty a document (DR-15) | on a refusal answer; the tool has no DOM and paints nothing |
| `apply` (client, `:908-926`) | `door=<surface\|source\|stage\|mirror> refusal=<word> documentId=…`, and on the surface door's blank arm `refusal=blank-over-content` + the repaint | on a refusal; the repaint fires **only** for `door=surface` |
| the mirror (`:934-945`) | `adopt-refused door=mirror refusal=<word> documentId=…` — **reachable for `document-required`/`text-required` only**; a blank **is adopted** (lawful, §11.8) | when a foreign `editor-changed` is refused at `applyTo` |
| `paintRendered` / `retagBlocks` | `retag decl=declined block=<i> reason=<no-candidate\|unsafe\|caret\|count\|not-exact>` · `retag done blocks=<n>` ⟨`caret` added `2026-12-22` review pass: §4.4's inexpressible-caret decline, §11.11(a)⟩ | never per keystroke: a decline is logged **once** per `(block index, reason)` latch, so a steady-state surface cannot storm |
| `announce` (both halves) | `live-disabled measured=<units> ceiling=<units> documentId=…` | on a transition into `'disabled'` only (`lastLive`). ⟨`2026-12-22` review pass, `XC-AV-1`⟩ This word is a **log token and nothing else** — never a `status`, never a `reason`, never the `live` member's value (that is `'disabled'`): the ceiling crossing is not a refusal, so no answer carries it (`interface.md` P3's note) |
| `bindShortcuts` (D-127) | `chord-noop key=<b\|i>` | `execCommand` returned `false` — the **named** no-op (§6.2) |
| ⟨**RECONCILED `2026-12-24`** (the DR-8 unit's documentation review; the two rows above are the as-filed census and are kept)⟩ `editor-md-marker-backspace` (`:1175`) and `editor-md-composition` (`:1221`) ⟨**RE-POINTED `2026-12-24` (review `HB-1`/`LO-2`)**: the rule gained the **bare-text limb** (`dropLeadingText:1004`, `blockAtCaret:968`), **mutate-first/cancel-second**, and the heading limb's retag is now stated as the deletion itself; no log line was added or renamed, and `nothing-to-delete` is an ANSWER, never a log⟩ | `blank-over-content door=marker-backspace refusal=blank-over-content documentId=…` · `blank-over-content door=composition-end refusal=blank-over-content documentId=…` | the SAME artefact refusal as the surface door (`DR-15`/`D-117`), reached from the two new rule actions when their read would empty a document over a live model; the standing model is painted back. The `door=` token is a **field**, not `applyTo`'s argument (that set is unmoved) |
| ⟨**RECONCILED `2026-12-24`**⟩ `setComposing` (`:936`) | `composition-stale: no compositionend arrived inside 8000 ms of a compositionstart; the transform gate re-opens` | the gate's ONE bound (§11.3): a `compositionstart` that never ends must not gate the operator's editor for ever. No `door=`, no document text, no run content |

**Never logged:** the document text; any substring of it; the marker run's content (its **length** only); a link's `href`; the
selection's or caret's surrounding characters; a stack trace; the whole payload. A refusal's answer body carries no such content
either — it carries `status`, `reason`, `documentId`, and (the tool's answer) nothing more, exactly as the sibling arm's tool does
(`provident-editor-html/index.ts:357-359`).

### 6.2 `bindShortcuts` — D-127's fix (`MDL-T2`), not a redesign (§11.3)

The chord stays exactly as it is — one `keydown` listener on the painted node, `ctrl`/`meta` + `b`/`i`, re-attached at every paint by
the `__mdShortcuts` marker (`:826-830`). Two changes only:

1. **Consume the return.** `var inserted = document.execCommand(kind, false, null) === true;` — a `false` is a **named no-op**: log
   `chord-noop key=…`, **do not** serialize, **do not** apply, **do not** paint. (Today `false` is indistinguishable from success and
   the model is written anyway — `:844-849`.) ⟨SHIPPED `2026-12-23` (Unit 0) as `var accepted = … === true` inside a `try`, with the
   `catch` setting `accepted = false` — so **a throw is the same named no-op** (`U0-8`, row `b4`); the name differs, the rule does not.⟩
2. **Re-base the offset — IN MODEL SPACE, and the rule below is the MEASURED one** ⟨**SUPERSEDED BY MEASUREMENT `2026-12-23` (Unit 0, `U0-2`/`U0-3`, rows `MDL-UT-24/b1..b3`); the superseded premise is KEPT verbatim immediately after this item so nothing is rewritten (`RCA-8(c)`)**⟩. Read
   `wasCollapsed` **before** the command (`richCaretOffset` × `richSelectionEnd` — a **pre-command** fact, because a browser may collapse
   the selection *after* a successful command: row `b3`); after a successful command read `landed = wasCollapsed ? end : richSelectionEnd(node)`
   (falling back to `richCaretOffset`, then to `end`); then hand the **model** caret `modelCaretOf(text, landed)` to `apply`/`paintNow`,
   where `text = serializeHtml(node.innerHTML)`. **`modelCaretOf` (§2.3) aligns the DOM end against `plainTextFromHtml(renderMarkdown(model))`
   one character at a time — a character the plain text carries advances both, a delimiter the rendered surface does not show advances only
   the model — and clamps its answer to `[0, text.length]`, so the caret handed out can NEVER exceed the document the record holds.**
   The three measurements that retired the arithmetic form: **`b1`** a prior `**one**` makes a constant delta wrong (the DOM-space
   answer is 9 where the model's end-of-run is **13**); **`b2`** a **toggle-off** makes it *exceed* the model (9 on a 7-character model);
   **`b3`** a browser that collapses after success lands on `+0` (7) instead of past the delimiter (9). No constant `+2`/`+1` survives any of the three.
   **This is still only coherent because the marker is real text** (`P1`): the model's own plain text is the alignment source, so the
   mapping is a property of the **document**, not of a measured width.

   **THE SUPERSEDED PREMISE, AS ITS PASS WROTE IT (`2026-12-22`, kept visible):** *"the caret handed to `paintNow` is
   `(after !== null ? after : keep) + (wasCollapsed ? 0 : (key === 'b' ? 2 : 1))` — the delimiter the browser leaves in the **DOM** is a
   `<b>` element (zero text), while the **model** carries `**`/`*`, so the model-space offset is the DOM-space offset plus the delimiter's
   width. This is only coherent because the marker is real text (`P1`): DOM text offsets and model offsets agree up to construct
   delimiters."* **That last clause is the false one: DOM text offsets and model offsets agree up to construct delimiters only LOCALLY** —
   past the first prior construct they differ by its delimiters, and the sign of the correction depends on whether the command inserted a
   run or removed one, so neither the width nor the sign is a constant. ⟨*the `2026-12-22` review-pass correction to the "DR-3 needs no
   offset map" sentence is UNCHANGED and still stands*⟩.

## 7. The state model (nothing persisted, nothing new on the wire but one derived member)

| Holder | Kind | Contents | Lifetime |
|---|---|---|---|
| `surfaces[id]` | the record | `{text, caret, scroll, dirty}` — **unchanged**; no `live`, no marker, no html | per page, until the page is re-minted |
| `surfaces` itself | the map | **`Object.create(null)`**, both halves — so `__proto__`/`constructor`/`toString` are ordinary keys and no id can reach an inherited value (`MDL-N16`, `MDL-AV-9`) | per half |
| `current` | which document is being edited | id | per half |
| `wireIds` | the page-scoped wire ids | `{rendered, source, pageId}` | per page |
| `lastLive` | a **log latch** | `'on' \| 'disabled'` | per half; never on the wire, never in the record |
| the DOM | **not state** | it is a *view* of `held.text`; the model is the truth (`MDL-INV-4`) | one paint |
| `lowered` | local | inside one `serializeHtml` call | one call |

`live` is therefore a **function of `held.text`** at emit time (`liveStateOf`), the same figure in both halves, with no cross-half
asymmetry to reconcile — that is the whole reason the ceiling is model-derived (§5).

## 8. Attack-vector mapping (local ids — **the global registry does not exist**, `MDL-N11`)

`grep -rn 'AV-[0-9]'` and `grep -rn 'ATK-E2E'` over the repo return **0 hits**: there is no `docs/L1` attack-surface registry, so this
component **invents no `AV-xx` and no `ATK-E2E-xx`**. The local vocabulary is `MDL-AV-1…9`, mapped to SPEC §5's five threats, and the
full vector table is `docs/L3/markdown-editor/attack-surface.md`. The rows are `MDL-IT-1/2/3/6/7/8/10/11/12/14/15` and
`MDL-UT-1…27` plus the three recommended (`UT-28`, `UT-29`, `UT-30`).

## 9. The ordered landing plan (each step its own red→green→adversarial→doc-review cycle — RCA-2)

1. **The hoists first (DR-7's "before the live arm"), and they are one unit.** `MDL-T3`: `lowered` out of the loop (`:488`);
   the **eight regex constants of §2.1** ⟨`2026-12-22` review pass, `STALE-AV-4`: the earlier text said "the six regexes" against a
   table of eight⟩ — hoisted: `LIST_UL`, `LIST_OL`, `HR_TEST`, `QUOTE_PREFIX`, `SPACE_RUN` (the last **built by concatenation**, its
   form is `new RegExp('[' + ' ' + TAB + CR + FF + ']+', 'g')`); new: `MARKER_RUN`, `HEADING_LINE`, `HEADING_BREAK` (`HEADING_BREAK` as
   the **run test** of §2.1, §11.11 review `MDL-AV-R3`); `LIVE_MAX_DOCUMENT_UNITS` is the ninth row of the table and is **not** a regex;
   **one** `serializeHtml` per input in `editor-md-set` (`:961` and `:966` call it twice today). The
   baseline per-keystroke cost is **measured before** step 6 and the figure is recorded (`BAT-`'s instrument; BAT-F8 says none
   exists yet).
2. **D-117 / `MDL-T1` — one unit.** `isBlankDocument` + the **door-scoped** step 3 (§3.1, DR-15: `door === 'surface'` only), the
   `blank-over-content` name, the repaint on that arm (§3.2 step 3), the **`door` token at every call site**, the **mirror routed
   through `applyTo`** (`MDL-N3`, now for one order/one `dirty` rule), the four log sites with `door=` —
   **and `Object.create(null)` for both halves' `surfaces`** (`MDL-N16`/`MDL-AV-9`, one line per half, no new word). **Nothing here
   makes the source arm or the tool refuse a blank**: that is the ruling's point (§11.8), and a row that asserts such a refusal is
   now the defect.
3. **D-127 / `MDL-T2` — one unit.** §6.2.
4. **DR-5's refusal — one unit.** `html-not-accepted` in `applyTo`; ⟨**AMENDED `2026-12-23` (Unit 0):** `plainTextFromHtml` is **NOT** deleted — only its `applyTo` **call site** (`:124`) goes, because `modelCaretOf` needs the helper as the renderer's inverse (§1, `MDL-N9` withdrawn)⟩; `editor_read` unchanged.
5. **DR-1 / DR-9 — one unit.** `markerSpanOf`, the renderer's split predicate (`HEADING_LINE` + `HEADING_BREAK`),
   `flushHeading`'s verbatim body, the sheet rule, and the corpus row for exactness.
6. **DR-7 / DR-11 — one unit.** `liveStateOf`, the `live` member on both halves' `announce`, the latch, the stage's half is
   **`STG-`'s** (consumed: the status line + the de-dupe key).
7. **DR-2/DR-3 — the retag — one unit, last.** It is only meaningful once 1, 5 and 6 are green, and it is gated by 6. The unit
   carries, from the `2026-12-22` review pass: **§11.11(a)'s save → surgery → restore** (`caretAnchorOf`/`restoreCaret`, §4.1/§4.2),
   **§3.3's residue pre-step** (`MDL-AV-R4`, row `MDL-UT-31`), and **`MDL-BOUND-2`'s first-candidate plan** (`MDL-AV-R8`). It does
   **not** carry an undo claim — `MDL-N21` measures that separately.
8. The rows: `MDL-UT-*` (node), then `MDL-IT-*` on `verify:live-syntax` (DR-13). **The live leg's own prerequisites are `BAT-`'s**
   (D-123/D-124/D-125) and land before any marker row runs.

## 10. Findings this layer routes up

- **`MDL-N21` — the undo stack across a surgical swap is UNVERIFIED, and the measurement is owed** ⟨`2026-12-22` review pass,
  §11.11(a)⟩. `interface.md` §7 carries the finding; this page states its design consequences: **no code is added for it** (no
  `beforeinput` listener, no restoration shortcut — ⟨**UNBLOCKED `2026-12-24`**: the `keydown` def now exists, but it is the marker rule only, so the undo measurement still owes its own row⟩), **no row claims it either way**, and
  `MDL-IT-6`'s `L` half asserts only the caret restore. When the measurement lands, its result may add a row and a sentence here; it may
  **not** be discharged by reading the browser's spec.
- **`MDL-N8` — the ceiling is measured in code units, not bytes** (§5). Named, derived, and reported rather than silently restated
  as "bytes": DR-7 says bytes, the honest measurable is units, and for non-ASCII text a byte ceiling would be *tighter* than the
  cost driver justifies.
- **`MDL-N9` — WITHDRAWN `2026-12-23` (Unit 0).** ⟨As filed `2026-12-22`: *"`plainTextFromHtml` is deleted, and two artifact-source rows could read its absence (§1). A row that greps for it must be **re-pointed at the refusal**, not at the helper."*⟩ **The helper is NOT deleted**: D-127's fix gave it a new caller, `modelCaretOf` (`:659`), as the renderer's inverse. **So `:448-449`'s instruction inverts:** a row that greps the deployed artifact for `plainTextFromHtml` and expects **absence** would now red on a **correct** implementation, and a row that greps for it and expects **presence** is asserting an implementation detail no door can see (`BAT-N17`). **Neither is admissible: rows re-point at the refusal (`html-not-accepted`) and at the chord's caret, never at a helper's name.**
- **`MDL-N10` — DR-7's "markers per block" is discharged as a structural bound, not a threshold** (`MDL-BOUND-1`, §5). A numeric
  marker ceiling would be unfalsifiable (the renderer emits exactly one run per heading), so it would be a figure no row can test.
  If the architect wants a number anyway, it is one constant and one clause; it is **not** offered as a pending decision, because the
  ruling's purpose (a bounded transform, operator-visible) is met by the bound plus the byte ceiling.
- **`MDL-N11` — no global attack-vector registry exists** (§8). This component publishes `MDL-AV-1…9` as **local** ids; a coordinator
  must either publish the registry or accept this vocabulary. No `AV-xx` was invented.
- **`MDL-N12` — one timing clause the retag owes** (§4.1): the plan/proof/replay must stay inside **one synchronous turn**. An
  `await`, a timer, or a re-entrant paint between `cloneNode` and `execute` invalidates the replay. This is a reviewable constraint
  on a future edit, so it is stated here rather than left as folklore.
- **`MDL-N13` — an indented heading is outside the retag's reach** (`interface.md` `MDL-N4`): `renderMarkdown` trims the line
  (`:276`), so `   # T` is a heading in the canonical form while the DOM block carries the indent and `wrapMarkerRun` declines. The
  fallback is correct; the caret is then re-placed by offset.
- **`MDL-N19` — the DR number two questions shared, and the resolution, stated so no later pass confuses them.** The editor's former
  **`Pending architectural decision DR-14`** ("may the source arm empty a document?") is **RULED as `DR-15`, §11.8**, and its answer
  is broader than the question: the blank guard is a **DOM-read artefact defence** and lives on the **rendered-DOM door only** —
  superseding DR-5's "on `applyTo` too" **totally**, keeping the predicate marker-blind, keeping the repaint, and **naming** the
  residual (the rendered arm still cannot be emptied; `docs/pending.md` owns the text, this contract cites it). The stage's
  **`DR-14`, §11.7**, is a **different question** that merely proposed the same number: the stage may re-author its page on the
  `on` → `disabled` crossing only, and the re-mint that follows is `MDL-INV-7`/§3.4. **Both are applied; neither is reopened.**
- **`MDL-N16` — the surface map is a plain object, and a document id of `__proto__` poisons it** (`MDL-AV-9`). **Static reading, not
  run:** `var surfaces = {}` (`:661`, `:729`) + `surfaces[id] = held` (`:118`) means `documentId:'__proto__'` sets the half's
  prototype from a caller's object, and ids like `constructor`/`toString`/`text` reach **inherited** values, so `surfaceOf`
  (`:88-92`) answers something that is not a record. **Same class as `record-engine`'s `B1-ADV-05(a)`.** The fix is one line per half
  — `Object.create(null)` — and it needs **no new refusal word**, which is why it is a defect fix in step 2 of §9 rather than a
  decision. It is reported here because it is a **host-side** finding (this component's, fixed here, `AGENTS.md` item 7's carve-out)
  and because no existing row could see it.
