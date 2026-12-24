# L3 — `stage-surface` (`STG-`): the planned signatures, the apply turn, the `live` receiving half, and the de-dupe key

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** 220 lines (this page declares its own — the design class's is 150; it carries ELEVEN sections because the receiving half, the findings this pass produced and the requirements it puts on component 1 are separable claims and folding any two would hide which one a reviewer is reading. It grew once when `DR-14` (§11.7) was ruled and the `surfaceMode` wording was pinned, and again by this review pass — `STG-AV-R1`'s receipt emitter, `STG-AV-R2`'s carrier set, `STG-AV-R3`'s arming rule, `STG-AV-R4`'s arm limitation and `STG-AV-R7`'s asserted lag are separable claims and none of them folds into an existing sentence without hiding it) · **Module:** `provident-stage` (`app/modules/provident-stage/index.ts`, `1.4.0` → **`1.5.0`** proposed: additive members only ⟨**`1.5.0` SHIPPED `2026-12-24`** — additive exactly as proposed⟩). **Designs against:** `docs/L2/stage-surface/interface.md` (the boundary; its `P#`/`C#` rows are cited, never restated) and `docs/L2/stage-surface/integration-cases.md` (the `STG-IT-nn` catalog). **Authority:** `app/SPEC-markdown-live-syntax.md` §9 / §10 / §11 (DR-1…DR-13) and the roster's `STG-` index.

**AMENDED `2026-12-22` (review pass):** reconciled to `app/SPEC-markdown-live-syntax.md` **§11.11** and to wave 1 (`archive/reviews/2026-12-22-markdown-live-syntax-wave1-design-review.md`) plus wave 2's `F-23` (`…-wave2-design-review.md`). Findings fixed on this page: **`STG-AV-R1`** (§5.1's steps 7–8 and the new receipt emitter — a `live`-only report reached neither the receipt nor `stage_read`), **`STG-AV-R2`** (§1's E3 carrier set; the "no sixth edit" sentence corrected), **`STG-AV-R3`** (§5.4's arming rule + the focus hazard, with component 1's half stated in §8), **`STG-AV-R4`** (§6's `STG-F1` limitation + §8's scroll requirement), **`STG-AV-R5`** (§8 names `MDL-IT-6` for the positive), **`STG-AV-R7`** (the recorded lag is now an asserted one). **§11.11 bears on this page as (c):** the retag's trigger is **tag divergence on the paint path** — nothing here reads it as a keystroke condition; as (a): the retag's caret is saved and restored, which is why §5.4's re-mint is priced from the report's own offsets and no claim is made that a caret survives surgery for free; and as (b): this page states no normalisation claim of its own.

**Markers:** `READ` = read in this pass, `file:line` named. `DESIGN` = a claim about bytes that do not exist yet. **No `RUN`: nothing is implemented and nothing is executed.** **Layer declaration (RCA-12):** every arm of this design is ENVELOPE-assertable **except** the ones marked **APP** (§5.4's operator visibility, §8's caret across a retag), which belong to `verify:live-syntax` and may never be reported as green from a node row.

## 1. The change set — five REGIONS, ten sites, in TWO halves, and what each is NOT

| # | Region (site) | The edit | Why it is the least edit | Row |
|---|---|---|---|---|
| E1 | the client's `EDITOR_MD_CHANGED` body (`stage:1140-1153`) | adopt `scroll` (today dropped), adopt `live` (DR-11), refuse a report whose STATED `module` is not component 1's (`STG-F2`), and **call `reportReceipt()` on a WORD change** (`STG-AV-R1` — the reset alone reaches nothing) | the payload already carries all three; the stage simply ignores two of them | `STG-IT-05`…`08`, `10`, `11` |
| E2 | `deliver()`'s restore arm and the window (`stage:872`, `stage:426-431`) | zero `restoreUntil` at the delivery that observes its expiry (`STG-7`) | the window keeps its multi-settle reach; only its CLOSED state moves from "expired but set" to `0` | `STG-IT-09` |
| E3 | **the receipt's carrier set — FIVE sites in two halves** (`STG-AV-R2`, corrected `2026-12-22`): the client's receipt member (`stage:915-931`) and its key/comparison/emit (`stage:933-936`); the **main** half's `state.live` (`stage:234-260`), the `stage-handoff` subscription (`stage:261-279`) and the `stage_read` answer list (`stage:353-374`) | add `live` to the receipt, to the de-dupe key and to the mirror; lift the receipt's shape+key+emit out of `deliver()` into **`reportReceipt()`** | one additive member, one key position, one emitter; no other member widened — but the member is only answerable once BOTH halves carry it | `STG-IT-02`…`04`, `STG-UT-04`, `05`, `08` |
| E4 | `modeLine()` and the status line (`stage:601-603`, the two chips `stage:705-706`) | the mode line gains a `live:` suffix **on the document page only**; the crossing **into** `disabled` writes the status chip (DR-14, SPEC §11.7 — the reverse crossing writes no chip and paints nothing) | the two lines the stage already owns (DR-11's home); no new node, no inline style | `STG-IT-03`, `11`, `18` |
| E5 | the markdown surface's authored node (`stage:658-676`) | ⟨**UNBLOCKED `2026-12-24`**: the TWO DR-8 RULES ARE ADDED to its handler array (the ruled home). Still no marker, no document style, `content:''`.** As filed: **NO EDIT.** Exactly one handler | the ruled absence (`FR-29`) and the authoring boundary (`DR-1`/`DR-9`) | `STG-IT-13`…`16` |

**There is no sixth REGION — and "five edits" must not be read as five SITES** (`STG-AV-R2`): E3 alone is five sites across two halves, because a member the client emits is only answerable by the agent once the main half's `state`, its subscription and its tool answer carry it, and this design's earlier draft counted two and would have shipped a `stage_read` that never moves. The ten sites: E1 ×1, E2 ×2, E3 ×5, E4 ×2, E5 ×0. What there is **no** sixth of: no new authored node, no new inline style, no new action, no new tool, no new event name, no change to `editor-set`'s member set, and no change to the sheet's rules (`stage:1279-1335`). A design that needed one would be a violation to report, not a patch to make.

## 2. Planned signatures — one pure, extractable, markered region

The six functions below are PURE (no `ctx`, no DOM, no clock) and live between `// ⟦STG-LIVE⟧` and `// ⟦/STG-LIVE⟧` in the client half's authored source, so a row cuts and drives them exactly as `B-10`'s region rows do — never a copy. **Absent marker ⇒ the row FAILS, never skips.**

```ts
type LiveWord = 'on' | 'disabled'

// the CLOSED set, total: a member value, or '' for anything else
liveWordOf(value: unknown): LiveWord | ''

// THE ONE ADOPTION RULE (DR-11 + the malformed arm), total over an ALREADY-READ value
// (the caller reads the member inside a `try`; §5.1):
//   absent | undefined | null      -> { word:'on',       invalid:false }   // "absent reads as on"
//   'on' | 'disabled'             -> { word:<the word>,  invalid:false }
//   anything else                 -> { word:<standing>,  invalid:true  }   // NO mutation, one log
liveAdopt(standing: LiveWord, held: unknown): { word: LiveWord; invalid: boolean }

// the standing fact, total over an absent document
liveNow(doc: { live?: LiveWord } | null): LiveWord

// the mode line's suffix: ONLY on the document page, ONLY in the markdown mode
liveSuffix(doc: { live?: LiveWord } | null, mode: string, onDocumentPage: boolean): string

// THE CROSSING PAINT'S ARMING RULE (STG-AV-R3, §5.4): the word is only DISPLAYED by the
// markdown rendered arm, so only that arm's display can justify a re-author
livePaintArmed(mode: string, surfaceMode: string): boolean     // markdown + wysiwyg, else false

// THE DE-DUPE KEY, lifted verbatim + the one new member (see §4)
receiptKeyOf(receipt): string
```

Wiring, stated so no caller invents a second rule: `liveAdopt` runs in E1; `liveNow` is read by `liveSuffix` and by the receipt; `liveSuffix` is called by `shellForest` (`modeLine(true)`) and **never** by `landingForest` (`modeLine()`); `livePaintArmed` is the only test that arms §5.4's paint; `receiptKeyOf` replaces the inline array at `stage:933`. **`reportReceipt()` is NOT in the region and cannot be:** it emits on `app.events` and reads `current`/`pageMode`, so it is an impure client-half function beside `deliver()` — the region holds only what a node row can drive without a double, and `STG-UT-08`'s census is what pins the emitter's singleness.

The receipt's one new member and the answer's one new member:

```ts
// stage-handoff (P8), after `surfaceMode`  — one member, nothing else widened
live: 'on' | 'disabled'
// stage_read (P9)  — the mirror of the receipt, the same word
live: 'on' | 'disabled'
```

**The mirror's read rule, stated once so it is not mistaken for a second adoption rule** (`STG-AV-R2`; the pair wave-2's `F-16` found unnamed): `state.live` (`stage:234-260`) defaults to `'on'` and the subscription (`stage:261-279`) sets `state.live = data.live === 'disabled' ? 'disabled' : 'on'` — **total, `disabled`-or-`on`, absent and hostile both reading `on`** (SPEC §11.6's "absent must read as `on`"). That is a **mirror of the client's own emit**, and the client is the only producer of `stage-handoff` (`D-375`); the rule that KEEPS THE STANDING WORD on a hostile value is `liveAdopt`'s, and it governs the DOCUMENT REPORT (`editor-changed`), where a hostile value is an attacker's or a bug's. Two questions, two rules, and neither is the other's fallback — the answer list then carries `live: state.live` (`stage:353-374`).

`stage-status` gains **no** member: its `note` already carries `statusLine`, and the chip's text IS the rendered fact. Two carriers for one fact is two authorities.

## 3. The apply-turn map, and where the live arm is allowed to touch it

| # | Step | Site | Guarantee it carries | The live arm's reach |
|---|---|---|---|---|
| T1 | `paintDocument()` authors the whole page | `stage:748-769` | the md surface is authored `content:''`; the arm is the authored `display` | **none** — E5 does not touch the node; the forest gains no member |
| T2 | the apply lands; the page descriptor arrives keyed `nodeId === pageId` with the revision | `stage:1200-1222` | apply (`revision !== 0`, consumed once) vs composition (re-mint ⇒ re-settle), never a timer | **the crossing paint reuses T1**, so it also arrives at T2 like any paint |
| T3 | `settleSurfaces()` re-reads the wire ids AFTER the apply, bounded 12×40 ms, or names `surfaces-missing` | `stage:821-856` | a set never names the OUTGOING layer's ids; a stale chain is abandoned by paint number | none |
| T4 | `deliver()` shapes ONE `editor-set` + ONE receipt | `stage:858-937` | de-duplicated by named members; `restore` is one-shot; the receipt's shape/key/emit live in `reportReceipt()`, which `deliver()` calls and which the ADOPTION also calls (`STG-AV-R1`) | E2 (the window), E3 (the key, the member, the emitter) |
| T5 | the editor paints BOTH arms; the stage's `display` decides which is seen | `provident-editor-markdown/index.ts:878-889` | the arm contract (`STG-4`); the stage never asks for one arm | none — DR-11's fact travels the other way |
| T6 | the editor reports `editor-changed` (`+ live`) | `provident-editor-markdown/index.ts:663-676`, `:762-777` | the report is the newest fact about the document | **E1** — the only place the stage learns the word |

**T2's rule is the reason the crossing paint is safe to add and must be added only here.** A paint is a T1..T4 cycle; a repaint raised from anywhere else (a timer, a poll, an `editor-changed` handler that authors directly) would be a second turn with no descriptor and no settle. E4's crossing raises the SAME turn the operator's mode change already raises (`repaintForMode`, `stage:558-561`).

## 4. The de-dupe key — exact, before and after

Today (`stage:933`):

```js
var key = [receipt.documentId, receipt.mode, receipt.surfaceMode, receipt.source, receipt.flag,
           String(receipt.lines), String(receipt.caret), receipt.pageId,
           receipt.surfaces.title || '', receipt.surfaces.read || ''].join('|');
```

After (`receiptKeyOf`):

```js
return [receipt.documentId, receipt.mode, receipt.surfaceMode, receipt.source, receipt.flag,
        String(receipt.lines), String(receipt.caret), receipt.pageId,
        receipt.surfaces.title || '', receipt.surfaces.read || '',
        String(receipt.live)].join('|');          // ← THE ONE NEW POSITION, appended
```

- **Appended, not inserted**, so every existing prefix of the key reads identically and a reader comparing an old key with a new one sees exactly one added field.
- **`String(...)`**, because `undefined` must not spell the same as `'undefined'`-adjacent drift: `live` is normalised to the closed word at ADOPTION time and again here, so the key can never carry an absent member.
- **WHY THE KEY IS LOAD-BEARING (DR-11's own words):** without it, an operator whose document crosses the ceiling produces a report that changes no member of the key, `deliver()` returns at `stage:934`, and the word change is never emitted — the operator's line stays `live: on` forever. **`STG-IT-03`'s mutant (`m·key`) deletes the field and reds exactly that.**
- **AND THE KEY IS NOT ENOUGH ON ITS OWN — this is `STG-AV-R1`, the review's High, and the correction is the reason `reportReceipt()` exists.** A key that includes `live` only de-duplicates; it does not EMIT. The shipped emission path is `settleSurfaces()` → `deliver()` (`stage:846-847`), and a `live`-only report raises no paint and no settle, so a `disabled` → `on` report (which by ruling paints nothing) would reset nothing, reach no `deliver()`, and leave the receipt and `stage_read` at the old word. The emission therefore moves to its own emitter (§5.1 step 8): **the receipt is the REPORT and needs no paint; the operator's chrome is AUTHORED CONTENT and does.** This is stated here because it is the one place where the ruling's mechanism (`the key`) and its purpose (`the operator sees it`) are two mechanisms, not one.

## 5. The `live` receiving half (DR-11)

### 5.1 The adoption, in order (E1)

```
report(data):
  1. refuse a STATED foreign module                    -> log editor-report-foreign, adopt NOTHING   (STG-F2)
  2. no document / documentId !== current.id           -> return (today's arm)
  3. caret   (finite, >= 0, floored)                   -> current.caret
  4. scroll  (finite, >= 0, rounded)                   -> current.scroll      (STG-F1: today DROPPED)
  5. text    (a string, and different)                 -> current.text, current.html = textToHtml(text)
  6. live    (liveAdopt)                               -> current.live, or the standing word + one log
  7. if (5) moved OR (6) CHANGED THE WORD: lastHandoffKey = ''
                                                       -> this turn's receipt is no longer de-duplicated
                                                          (**STG-AV-R1**: the word must reset it too,
                                                           not only the text — the text-only reset was
                                                           the defect: a live-only report reset nothing)
  8. if (6) changed the word: reportReceipt() NOW       (no paint, no settle, no editor-set)
     if (5) moved and (6) did not: today's behaviour   (the reset rides the next settle's deliver();
                                                        pre-existing, unchanged — §11.7's claim is about
                                                        the WORD, and it is discharged at this step)
  9. if (6) CROSSED INTO `disabled` AND livePaintArmed(pageMode, surfaceMode):
                                                  -> statusLine = 'live disabled'; restorePending = true; paintDocument()
     (the REVERSE crossing adopts the word, re-emits the receipt at step 8, and paints NOTHING
      — DR-14, SPEC §11.7; and a crossing while the markdown RENDERED arm is not displayed
      paints nothing either — STG-AV-R3, §5.4 — its receipt still lands at step 8)
```

**Order matters three times.** `caret`/`scroll` are adopted BEFORE `live`, because the crossing paint's restore target is the pair that arrived in the same payload (`STG-INV-6`). `text` is adopted before the crossing test, because the crossing must be judged on the report it came with, not on the previous model. And **step 8 precedes step 9**, because the receipt must state the word even when the paint that will make it visible is armed in the same turn — and because the crossing paint's own settle re-enters `reportReceipt()`: the key already matches, so it emits nothing, which is what makes `STG-IT-11`'s paint count and `STG-IT-03`'s one-receipt claim true together.

**`reportReceipt()` is `deliver()`'s receipt half, lifted — not a second shaper.** It takes the receipt (`stage:915-931`), the key (`receiptKeyOf`, §4), the `lastHandoffKey` comparison and the `stage-handoff` emit (`stage:933-936`), and `deliver()` calls it at its end, so there is exactly ONE emitter and one key construction (`STG-UT-08`'s census). It emits QUIET, contains its throw (`handoff-threw`), and **authors nothing** — no page, no node, no style, no delivery to any editor. A receipt emitted here may name the `surfaceIds` of the standing page; if the crossing paint that follows re-resolves different ids, its settle's receipt differs in that member and emits once more — a second RECEIPT for a different page fact, never a second PAINT.

**AND EVERY NEW MEMBER IS READ INSIDE A `try`.** A `live` (or `module`) accessor that THROWS reads as the LAWFUL ABSENCE — `on` for `live`, admissible for `module` — and never as an exception out of the handler. This is the record-engine client's own rule one realm over ("a port member whose GETTER throws is the absent route", `docs/L3/record-engine/design.md` §5), and it is why `STG-AV-02`'s hostile-getter limb has a design answer instead of an assumption.

### 5.2 The rendering (E4)

- **the mode line** (`stage-shell-mode`, `stage:601-603`, `:705`) carries the STANDING fact: `'mode: markdown (setting: markdown) · live: disabled'`. Suffix only where `mode === 'markdown'` and the page is the DOCUMENT page (`current !== null`), so the landing (`landingForest`, `:597`) never claims a document fact.
- **the status chip** (`stage-shell-status`, `:706`) carries the CROSSING INTO `disabled`: `'live disabled'` — the ruled word, verbatim, no new vocabulary, and **no chip write on the reverse crossing** (DR-14, SPEC §11.7). It is a note: the next status write supersedes it, and the mode line remains the standing record.
- **no new node, no inline style, no new class**: both strings ride the existing `content` of two authored nodes (E5's boundary).

### 5.3 What `disabled` does NOT do

It gates nothing. No route, no tool, no settle and no paint is suppressed because the word is `disabled` (`STG-AV-04`): the word is a MEASUREMENT the stage DISPLAYS, and a display fact that could disable a control would turn a reporting channel into an availability lever.

### 5.4 The crossing paint — **RULED `2026-12-22`, SPEC §11.7 (DR-14): yes, narrowed to the `on` → `disabled` crossing, and further narrowed to the displayed rendered arm (`STG-AV-R3`)**

The design asked whether the stage may re-author its own page from an editor report at a value edge. **Ruled yes, with one narrowing:** the paint is armed on the **`on` → `disabled`** crossing only — the crossing that needs explaining, because the operator's `# ` has just stopped producing a heading. It is a NEW paint trigger in this module (today the paint triggers are an open or a show, a mode answer, a corpus delta, a surface toggle, a composition re-settle and a page re-assert), which is why it was a ruling and not a preference.

- **what it buys:** the operator sees `disabled` at the instant the live transform stops — DR-7's "operator-visible, never a hang" — instead of at the next paint the stage happens to take.
- **what it costs — and this cost IS THE REASON THE RULING NARROWED IT, not a caveat beside it:** a page re-author **re-mints** the surface node (`pane-update-channel §3`'s measured cost, one layer up), so the caret and the scroll are re-placed from the **same** report (`STG-INV-6`, which is why E1's steps 3–4 are prerequisites and not improvements), a selection **range** does not survive, and the browser's undo stack does not cross the re-mint. **The caret is not preserved for free by the re-mint either — §11.11(a) withdraws that premise for the retag's own surgery, and the same discipline applies here:** the re-placed caret is an offset this module hands over, so a wrong report is a wrong caret, which is why the offsets are adopted before the trigger. Paying that once per document, at the one crossing that needs explaining and only while the rendered arm is on screen (§5.4's arming rule), is a bounded price; paying it on every crossing — the recovery one included, which requires deleting a large part of the document — is not.
- **the reverse crossing is NOT painted, and that is the ruling:** `disabled` → `on` adopts the word, re-emits the receipt on the key, updates the mode line at the next paint turn the stage takes anyway, and re-authors nothing. **The lag is recorded, not hidden, and it is now an ASSERTED claim (`STG-AV-R7`):** `STG-IT-20` reads the chips **before** any other paint (they still say `live: disabled`), reads `stage_read.live` (already `on`), then takes one paint turn and reads the line again (now `live: on`).
- **AND the paint is armed ONLY while the markdown RENDERED arm is displayed — `STG-AV-R3`, and this is the review's required fix, not a preference.** A page re-author **re-mints** the surface node, and component 1's restore arm focuses the rendered node unconditionally (`placeHeld`, `provident-editor-markdown/index.ts:799-816`: the only guard is `innerHTML !== ''`). Under `surfaceMode === 'source'` the rendered arm is `display:none` — so a crossing paint there would take focus **off the source textarea the operator is typing in** (a `display:none` node cannot hold focus, so `activeElement` falls away from the textarea) and the next keystroke would be lost, in exchange for a word the operator is not currently looking at a rendered document for. The arming test is therefore the pure `livePaintArmed(pageMode, surfaceMode)` (§2): **`pageMode === 'markdown'` and `surfaceMode === 'wysiwyg'`**, else `false` — the same mode test `liveSuffix` already applies, because the markdown rendered arm is the only surface that DISPLAYS the fact. **The word is unaffected: the receipt and `stage_read` still carry it at that instant (§5.1 step 8).** *Recorded for the coordinator, not re-decided here:* this narrows `DR-14`'s arming condition, and it is the review's own required fix (`STG-AV-R3`); the ruling's OUTCOME (one paint per crossing into `disabled`, recovery rides the next turn) is untouched, and the residual lag at a crossing under `source` is named beside the recovery lag in `STG-IT-18`. **Component 1's independent half of the same hazard** — `placeHeld` must not focus a node whose `offsetParent === null`, because this module's OTHER restore routes (**an open**, and **any descriptor settle inside the open's 700 ms window** — a composition re-settle, a mode change's repaint) still deliver `restore:true` while the rendered arm is hidden — is stated as a requirement in §8.
- **the word is never withheld — and this bullet is the review's `STG-AV-R1`, corrected:** on **every** report whose word changed, the ADOPTION calls `reportReceipt()` (§5.1 step 8), the receipt re-emits on the key, and `stage_read.live` mirrors it — so the agent, and the operator's mode line at the next paint, are current even where nothing is painted. **What this bullet said before was false in exactly one spot:** it claimed the receipt "re-emits on a value change" while the only emission path (`settleSurfaces` → `deliver()`) ran only after a paint, so the `disabled` → `on` path emitted nothing at all.
- **the bound:** one paint per CROSSING INTO `disabled`, and **zero** while the markdown rendered arm is not the displayed one (`livePaintArmed`, `STG-INV-5`) — a test a row can read, not an intention. The word is a function of the document's model text against a fixed ceiling, so a growing document cannot flap; the editor's re-announce after the paint cannot change the word, so the loop closes at one; and a same-word report paints nothing.

## 6. The two findings THIS pass produced, and their designed arms

- **`STG-F1` (MED, host-side, this module) — the stage DROPS a member the wire already carries.** `editor-changed` carries `scroll` (`provident-editor-markdown/index.ts:669-670`, `:769`; the pinned row asserts `typeof scroll === 'number'` at `app/scripts/verify.mjs:2344-2345`), and `stage:1140-1153` adopts only `caret` and `text`. **Inert today** because a non-restore delivery ignores the payload's `scroll`. **My §5.4 change makes it reachable**: the crossing paint raises `restorePending`, `placeHeld(held, true)` writes `rendered.scrollTop`/`source.scrollTop` (`provident-editor-markdown/index.ts:799-816`), and a stale `scroll` would scroll the operator to the open's position. So E1 adopts it, `STG-IT-10` measures it, and the mutant proves the row can fail. **AND THE MEMBER'S OWN LIMIT, which the review caught (`STG-AV-R4`) and this page now states instead of implying:** the editor's `currentScroll` is `max(rendered.scrollTop, source.scrollTop)` (`:790-796`), and the **rendered arm is not a scroll container** — this module's sheet gives `.stage-body` no `overflow` (`stage:1279-1335`), so `rendered.scrollTop` is **always `0`** and the page's scrollport is the card, not the arm. The report's `scroll` is therefore a REAL number only in the **source** arm. Consequences, stated so nothing is built on the vacuous case: E1 still adopts it (it is the correct member and costs one line); `STG-IT-10` is a payload claim over both arms; **no row may assert a rendered-arm scroll restore**, and `MDL-INV-7`'s scroll clause is operator-visible only across a source-arm re-mint; `STG-IT-18` drives the rendered arm and makes **no** scroll claim. **REPORTED, needs an architect's decision if it ever matters:** restoring the operator's scroll in the RENDERED arm means measuring the page's scrollport, i.e. a fact the report does not carry — a wire change, not a fix.
- **`STG-F2` (LOW-MED, host-side, this module) — a stated `module` is not checked.** The payload carries `module: 'provident-editor-markdown'` (`:666`) and the stage never looks at it. `D-375` namespaces an emit to its emitter, so a forged report means a compromised sibling half rather than any module in the app; but the NEW member makes the gap worth closing: a foreign report could flip the operator's `live` word and (pre-existing) overwrite `current.text`. The arm is the editor's own precedent — **a STATED wrong `module` is refused, an ABSENT one is admissible** (`provident-editor-markdown/index.ts:912-915`, `editor-mismatch`, where "an absent `editor` is not a mismatch"). `STG-IT-08` measures both limbs. **This is the one place this design TIGHTENS a pre-existing arm**, and the fallback is to delete one `if`: then `live` trust rests on `D-375`'s namespace alone, which is recorded rather than assumed.

- **`D-128` is COMPONENT 1's, and it reaches THIS adoption arm — stated with its limit.** Both editor halves hold their surface records in a bare `{}`, and `provident-editor-markdown/index.ts:695-712` indexes that object by a caller-supplied `documentId` (`editor_set` → `applyTo(surfaces, args)`; `editor_read` → `surfaceOf(surfaces, id)`), so `documentId:'__proto__'` reads `Object.prototype` as a surface and assigns THROUGH the prototype. **What that means here, and no more:** a poisoned editor record is one route by which a `text`/`caret`/`live` that this arm adopts is not the operator's — the emitter is genuinely component 1, so `STG-F2`'s module check cannot reach it, and the fix belongs to component 1 (a `hasOwn` read, `Object.create(null)`, or a prototype-key refusal — the record-engine's own `isPrototypeKey` precedent). **It does NOT mean this module is vulnerable:** by this reading no `{}` in the stage is indexed by a documentId — `surfaceIds` is keyed by authored constants, `surfaceModes` by a page id `pageIdFor` has already stripped every non-`[A-Za-z0-9_-]` out of (`stage:940-942`), and `current` is ONE object, not a map. `STG-UT-17` is the census that keeps it so, and the stage adds no member that would change it.

Neither finding is patched in a package: both live in `app/modules/provident-stage/index.ts`, this component's own file. `D-128` is not patched at all — it is component 1's file and its remedy.

## 7. Named invariants

- **`STG-INV-1` — THE HANDLER SET IS THE RULED SET** ⟨**UNBLOCKED `2026-12-24`**: the surface authors `editor-md-set` **plus** the two DR-8 rules, and the census (`STG-UT-16`) now asserts the PRESENT set, not an absence. As filed:** ONE HANDLER, AND IT IS THE EXISTING ONE.** The markdown surface authors exactly `[{name:'editor-md-set', event:'input'}]`; `DR-8`'s two rules were BLOCKED ON `FR-29` and `STG-IT-16` was the census that kept it one.
- **`STG-INV-2` — THE STAGE AUTHORS NO DOCUMENT BYTE.** No marker, no marker markup, no document style, no `innerHTML` write, no post-apply DOM write. Its authored surfaces are `content: ''` or the model's text, and its only inline styles are the arms' `display`.
- **`STG-INV-3` — `surfaceMode` IS NEVER A MEMBER OF A PAYLOAD ADDRESSED TO AN EDITOR; IT **IS** A MEMBER OF THE RECEIPT.** Pinned by the coordinator `2026-12-22` so the two halves cannot be read as a contradiction: it appears in the page forest as the arms' authored `display`, it appears in `stage-handoff` (stage client → stage main half), and it appears in **no** payload addressed to an editor — `editor-set` does not carry it and `editor-changed` never does (`STG-UT-04`, `STG-UT-12`).
- **`STG-INV-4` — THE RESTORE WINDOW'S CLOSED STATE IS `0`.** Expiry is OBSERVED at the delivery that follows it, so a later condition that forgets the clock restores nothing (`STG-IT-09`).
- **`STG-INV-5` — THE `live` WORD PAINTS ONCE PER CROSSING INTO `disabled`, AND ON NO OTHER CROSSING.** (Re-stated to the narrowed rule, DR-14 / SPEC §11.7.) The paint is armed on `on` → `disabled` only; `disabled` → `on` adopts the word, re-emits the receipt on the key, and re-authors nothing; a crossing while the markdown rendered arm is not displayed paints nothing either (`livePaintArmed`, `STG-AV-R3`); a repeated word raises no paint; the editor's re-announce cannot re-arm the crossing.
- **`STG-INV-6` — ONE REPORT, ONE TRIPLE.** `caret`, `scroll` and `live` are adopted from the SAME payload or not at all: a crossing paint whose restore target came from a different report than its trigger is the defect `STG-F1` named. **Its scroll limb is real in the source arm and vacuous in the rendered one** (`STG-AV-R4`, §6) — an invariant may not be read as a claim about a scrollport that does not exist.
- **`STG-INV-7` — THE ECHO GUARD IS EXACT OR IT IS NOT A GUARD.** The corpus comparison is byte equality on `body` + `title` (`stage:1063`); no trim, no fold, no html comparison (`STG-IT-14`'s two mutants).
- **`STG-INV-8` — THE WORD'S CARRIERS DO NOT DEPEND ON A PAINT** (`STG-AV-R1`/`STG-AV-R2`, the review's High). A report whose word changed reaches the **receipt** and `stage_read` on the SAME turn, through `reportReceipt()`, with no paint, no settle and no `editor-set`; and it reaches them through the client's receipt member **plus three main-half sites** (`state.live`, the subscription, the answer list) — **five sites in two halves, not one member** (`STG-AV-R2`). A design that leaves either half out has an agent-visible fact that only moves when a page happens to be re-authored — which is what `STG-IT-04(c)` and mutant `m8` red.

## 8. The contract this design PUTS ON COMPONENT 1 — and the contract it refuses

- **`STG-8` (requirement, not a design item here):** after a retag, `surface.innerHTML` is **byte-equal to `renderMarkdown(model)`**. `paintRendered` compares them (`provident-editor-markdown/index.ts:859`) and `reconcileSurface` rewrites on any difference (`:639-655`), so a merely-visually-right retag is clobbered by the next delivery and takes the caret with it. **Who holds which half (`STG-AV-R5`, corrected `2026-12-22`):** this side's row `STG-IT-13` reds only a stage-side second drive — it CANNOT red a non-canonical retag, because such a retag produces the same observations this side can take. The positive is **`MDL-IT-6`** (component 1's byte-equality row), and the fix, if it is violated, is component 1's.
- **`STG-9` (requirement):** DR-5's exactness is what keeps the echo guard (`stage:1063`) closing. The stage adopted exactly what the editor reported; the shell writes back exactly that; the echo is dropped only if the two are byte-identical. A normalisation on EITHER side opens the gap and turns every keystroke into a repaint.
- **`STG-AV-R3` (requirement on component 1 — the editor's half of the focus hazard; the stage's half is §5.4's arming rule).** `placeHeld` (`provident-editor-markdown/index.ts:799-816`) focuses the rendered node with **one** guard, `innerHTML !== ''` — so a `restore:true` delivery re-places the caret into a node that may be `display:none`. This module reaches that route by paths the stage's arming rule does **not** close, because they are not §5.4's: **an open** (`restorePending = true`, `restoreUntil = Date.now() + 700`, `stage:976-984`) and **any descriptor settle inside that 700 ms window** (a composition re-settle, a mode change's repaint at `:546-551`) — both deliver `restore:true`, and neither asks whether the rendered arm is displayed. **Required of component 1, in their file:** do not focus a node whose `offsetParent === null` (the standard hidden-node test), and when the rendered arm is not displayed, place nothing — or place into the arm that IS displayed (the source textarea's `selectionStart`/`selectionEnd`). **Why it is not this design's to build:** it is a rule over `placeHeld`'s own body, and a stage-side copy would be the second drive `STG-8` forbids. **The row:** `STG-IT-20`'s focus limb asserts the stage's half today; component 1 owes the unit/live limb in its own catalog (`MDL-IT-16`'s family). **Reported as OWED, not as covered.**
- **`STG-AV-R4` (limitation stated on this side, and the requirement it implies).** The rendered arm is not a scroll container, so the report's `scroll` is a real number only in the source arm (§6). **Required of component 1, in their file:** `MDL-INV-7`'s "re-places the caret and scroll from the record the report carried" must say which arm its scroll clause can hold in; a clause that reads as a rendered-arm scroll restore is vacuous. **And the stage's own answer, stated so it is not read as a promise:** this module will not invent a scrollport measure to fill the gap — that is a wire fact, and it is reported to the architect rather than designed here.
- **REFUSED here, on purpose:** the stage will not implement the trigger, will not implement a "construct-aware drift comparison" (`SPEC §10.3`'s alternative), and will not add the ancestry veto (`PRE`/`LI`/`BLOCKQUOTE`/`UL`/`OL`, §11.1's second consequence). All three are paint-path rules in component 1's file; a stage-side copy would be the double-drive `STG-8` names.

## 9. Validation, refusal and log contract — every input this design newly admits

| Input | Arm | Answer / effect | Log (exact name, bounded detail) |
|---|---|---|---|
| `editor-changed` with a STATED `module` ≠ `provident-editor-markdown` | refused | adopts nothing, no receipt | `editor-report-foreign` + the stated module, ≤40 chars |
| `editor-changed` with `live` absent / `undefined` / `null` | lawful absence | `live = 'on'`; if that is a crossing INTO `on` from a standing `disabled`, `reportReceipt()` runs on this turn and nothing is painted | none |
| `editor-changed` with `live` ∈ `{'on','disabled'}` | lawful | adopted; `on` → `disabled` emits the receipt on this turn AND paints **if `livePaintArmed`** (DR-14 + `STG-AV-R3`); `disabled` → `on` emits the receipt and paints NOTHING; a same word does neither | none |
| `editor-changed` with any other `live` | malformed | the standing word stands; `text`/`caret`/`scroll` still adopt; NO throw | `editor-live-invalid` + the value ≤40 chars, once per report |
| `editor-changed` for a non-current `documentId` | out of scope | nothing adopted | none (today's arm) |
| `stage_set`/`stage_accept` carrying a `live` member | ignored | the fact has ONE authority (C1a); the document opens `on` | none |
| **a `stage-handoff` carrying `live` absent or outside the set** (the main half's mirror) | lawful, total | `stage_read.live` answers `on` — the mirror is `disabled`-or-`on`, not `liveAdopt` (the client is the only producer; §2's read rule) | none |
| a `corpus-changed` echo equal on `body`+`title` | drop | `html` taken from the record, `reportStatus()` only | none |
| a `corpus-changed` differing by one byte | adopt + paint | `adoptRecord` (carrying `runtime`, `caret`, **`live`**) then `paintDocument()` | none |

**Nothing in this table refuses an EDIT.** A `live` fault, a foreign report and a corpus echo are all answered without touching the model; the only inputs that refuse a document are the pre-existing `payload-required` / `document-required` / `html-required` / `mode-required` / `surface-mode-required` / `surface-mode-invalid` arms, none of which this design moves.

## 10. Attack-vector mapping — **DECLARED GAP**

No global attack-surface registry exists under `docs/L1` at this reading: no `AV-xx` vector table and no `ATK-E2E-xx` battery id is published anywhere in this repo (`READ`: a repository-wide search for `AV-\d` / `ATK-E2E` finds only prose mentions in the SPEC). **This design therefore cites no global id and invents none.** Its local vectors are `STG-AV-01`…`STG-AV-07` in `docs/L3/stage-surface/attack-surface.md`, each naming the row that measures it. **The coordinator has since RULED the shape (SPEC §11.9): the components use LOCAL ids marked `UNMAPPED — GAP`, the gap is recorded in the roster and in `docs/pending.md`, and no id is invented** — so this page's local register is the ruled one and the mapping is no longer awaited, only open.

## 11. What this design does NOT claim

- **It does not claim the app shows the line.** §5.4 is RULED (SPEC §11.7) and the mechanism is designed; the CLAIM it supports is APP-class and exactly one thing — *the operator sees `disabled` at the crossing into `disabled`, while the markdown rendered arm is displayed* (`STG-IT-18`), with **both** lags recorded beside it (the recovery word, and a crossing that happens under `surfaceMode === 'source'`, which paints nothing by `STG-AV-R3`'s arming rule). No node row may stand in for it.
- **It does not claim the reverse crossing is visible when it happens.** By ruling it rides the next paint turn the stage takes, and the receipt/`stage_read` carry the word in the meantime — **and that distinction is a row now, not a sentence** (`STG-IT-20`, `STG-AV-R7`): the line is read before the paint turn (still `disabled`) and after it (`on`).
- **It does not claim the operator's SCROLL is restored in the rendered arm** (`STG-AV-R4`). The arm has no scrollport, so the report's `scroll` is `0` there; the member is adopted and the payload claim is real, but the rendered-arm clause of `MDL-INV-7` is vacuous and no row here may assert it (§6, §8).
- **It does not claim the retag, the marker or the caret across a retag.** Those are component 1's; this page states **four** requirements (§8: `STG-8`, `STG-9`, `STG-AV-R3`'s focus rule, `STG-AV-R4`'s scroll clause) and one negative (`STG-INV-2`), and it names `MDL-IT-6` as the positive's owner rather than borrowing it (`STG-AV-R5`).
- **It does not claim `D-128` is fixed or that it is this module's.** §6 states the interaction and its limit; the remedy is component 1's.
- **It does not claim a version moved.** `1.5.0` is a PROPOSAL; the bump is the implementer's act on the manifest (`stage:1237`).
- **It does not claim any test exists.** Every `STG-UT-nn` / `STG-IT-nn` in this directory is a DESIGN row: the red set is the TestWriter's pass, and **nothing here has been written, run or measured.**
