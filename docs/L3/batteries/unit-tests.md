# L3 — `batteries` (`BAT-`): the `BAT-UT-nn` self-checks, the ROW MANIFEST, and the integration-test review

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** 260 lines ⟨raised from 240: the manifest gained **row 13** (`MDL-IT-16`'s `L` limbs,
review `F-15`) and the per-row corrections of the review pass (`F-03`, `F-04`, `F-06`, `F-12`…`F-14`, `F-16`, `F-19`, `F-27`); the
manifest is one table with one source, so it cannot be pushed into a second page to save a figure⟩ · **Boundary:** `app/scripts/**`.
**Design:** `docs/L3/batteries/design.md` (§2's signatures, §3's skeleton, §5's defect plan — cited,
never restated). **Interface:** `docs/L2/batteries/interface.md` (`P0`–`P5`, `BAT-INV-1..9`). **Authority:**
`app/SPEC-markdown-live-syntax.md` §10.7 + §11.4 (**DR-12**) + §11.5 (**DR-13**) + **§11.11** (a: the caret is **not** free, the
restore is the mechanism; c: the trigger condition is **tag divergence**); the two catalogs
`docs/L2/markdown-editor/integration-cases.md` and `docs/L2/stage-surface/integration-cases.md` — **their ids are driven here,
unrenamed, and their claims are quoted, not re-authored.**

> **AMENDED `2026-12-22` (review pass)** against `archive/reviews/2026-12-22-markdown-live-syntax-wave2-design-review.md`. The
> manifest rows re-shaped: **row 8's limb (a)** (an *absence* assertion that reds once the feature is correct → the stage's reader
> rule, `F-03`), **row 9's precondition** (`STG-IT-19`'s below-the-ceiling clause lifted verbatim, `F-04`), **row 3's second limb**
> (`## `−1 char is `# ` = `h1`, not `H2`; the row now starts at `### `, `F-12`), **row 2/3's trigger** (tag divergence, §11.11c),
> **row 2/4's caret mechanism** (the restore, §11.11a). Added: **row 13** (`MDL-IT-16`, `F-15`). Renamed: `liveOf` →
> **`payloadLiveOf`**, a pinned-row payload reader (`F-16`). Recorded as **reported findings, never silent edits**: `MDL-IT-15`'s
> unreachable prototype clause (`F-13`), the `E`/`L` class overrides for `MDL-IT-1`/`-15` (`F-14`), and `MDL-IT-6`'s withdrawn
> node-identity clause (§11.11a). Nothing was implemented and nothing was run.

**Markers:** `DESIGN` on every row — **no test exists, no leg was booted, nothing was run.** The red set does not exist until a
TestWriter authors it (RCA-1).
**Layer declaration (RCA-12):** `BAT-UT-01..12` are **APP-fixture** — a detached tree built **inside the page** (or a node-side string
comparison), so they need the live CDP session but not the app's editor state. **They are not node-green and must never be quoted as
envelope rows.** Every manifest row in §2 is **APP**.

## 1. What a self-check must be, or it is decoration

A primitive's self-check states the **input**, the **exact answer**, and the **arm that reds if the primitive is a stub**. Every one
below has an arm that fails on an implementation that *looks* right (a walker that always skips nothing, a placer that clamps, a typing
helper that inserts once, a probe that reports from nothing). A primitive whose self-check cannot red is not a primitive
(`interface.md` §P2).

## 2. THE ROW MANIFEST — the exact rows this leg runs, with each one's precondition, oracle and claimed limb

**Shape of every line:** `  PASS  <id>: <the owner's claim, quoted> — <short(evidence, 320)>`. `L` = the DR-12 limb note. The
`owner` column names whose sentence the row asserts. **`state`**: `RUN` = realised by this leg; `PARK` = printed with a reason and a
trigger and **never** readable as a pass.

### 2.1 The product rows (13: eleven `RUN`, two `PARK`)

| # | printed id | owner | precondition | oracle (exact) | limb (DR-12) | state |
|---|---|---|---|---|---|---|
| 1 | `MDL-IT-1 (live)` | `markdown-editor` §P1 | the stage has painted `# Title` in the markdown arm (mode polled to `markdown`) | the block is `H1`; its first child is `SPAN.md-mark` with `textContent === '# '`; `getAttribute('data-mark') === null` **and** `getAttribute('contenteditable') === null`; `get_rendered_html` carries `# ` as **text** (not an attribute, not a `::before` glyph); **and** `0 < Number(getComputedStyle(mark).opacity) < 1` — *faded, not hidden* | none — no caret is placed | RUN |
| 2 | `MDL-IT-4 (live)` | `markdown-editor` §2 | a focused rendered arm, a **harness-placed** caret at block 0's text start (`caretAt(0,0,{markerBlind:true})`), a model of `Title` | `typeChars('#')` then `typeChars(' ')` **as two real keystrokes**: the block is **re-addressed by index** and becomes `H1` **because the wanted element (from the model) now differs from its standing element** — the trigger is **tag divergence**, not a keystroke pattern (SPEC §11.11c); the run is wrapped in `.md-mark` **including its space**, the model contains **no** `<` and no `md-mark`; **the raw caret offset is `2` and the blind is `0`** — and the row asserts them as **the RESTORE's** result, not as a free consequence of moving nodes (§11.11a: `replaceChild`/`appendChild` clamp every live range, `splitText` leaves a range inside the run, so the editor saves `(blockIndex, marker-blind offset)` before the surgery and re-places it after — the row's evidence prints that the restore ran); **then** one more real keystroke `X` lands **at** that offset (model `# XTitle`); **and** a following `stage_set` of the same body leaves `innerHTML` and the caret byte-identical (`STG-8`'s no-clobber half) | **placement is a precondition; the claim is "the caret stayed where it was put"**; the row prints both offsets, the `run.length` shift (`BAT-N6`) and the restore's own reading | RUN |
| 3 | `MDL-IT-5 (live)` | `markdown-editor` §2 | row 2's landed `H1` with its run | `markerRangeOf(0)` selects **exactly** the run (`selected === '# '`), then **one real `Backspace` key event** deletes that selection: the model loses the run, **tag divergence** retags the block to `P` on the next transform (the wanted element is a paragraph again, §11.11c), and the raw caret offset is preserved by the same restore row 2 names. **Second limb (corrected, review `F-12`):** start from a `### ` run, delete **one** character ⇒ the run is `## ` and the block is `H2` — the **owner's own control** is `MDL-IT-5`'s *"deleting one of the run's characters leaves `## Title` → `h2`"*, quoted. The earlier wording started from `## ` and asserted `H2`, which is `# ` ⇒ **`h1`** and would red a correct app | placement is a precondition; the deletion is the operator's own editing path, **and this is NOT the deferred Backspace-at-marker rule** (§11.3): it is select-then-delete, the observable that *does* exist in v1 | RUN |
| 4 | `MDL-IT-6 (live — the caret-identity half)` | `markdown-editor` §2 (`MDL-N5`: the pair, never split) | a just-retagged block, the caret in its text node, the text node stamped with a **sentinel property** | (a) **the restored pair is the identity the row asserts**: the pre-surgery `(blockIndex, marker-blind offset)` equals the post-surgery re-placed pair, read in the same turn, with a real keystroke after it; (b) a **second delivery** of the same document leaves `surface.innerHTML` **byte-identical** to the snapshot taken before it, and the model unchanged. A retag that is merely visually right fails (b) — the delivery rewrites it (`paintRendered:859`, `RECORDED`). **The node-identity clause (`getSelection().anchorNode === sentinelNode`) is NOT asserted**: `MDL-INV-5`'s node-identity claim is **withdrawn** by SPEC §11.11a (a range is clamped by the move, and `splitText` may put the caret inside the run), so the leg substitutes the pair **as a reported finding — never a silent edit** (`BAT-N16`, owner `MDL-`) | placement is a precondition | RUN |
| 5 | `MDL-IT-9 (live)` | `markdown-editor` §2; `D-117` | a painted surface over a non-empty model | `ctrl+z` **twice** (two real key events with `modifiers:2`) so the authored empty node stands, then **one real keystroke**: the surface is **not blank** (its blind text equals the model's blind text), and the renderer console buffer carries a line matching `/blank-over-content/` — the **repaint**, not the refusal, is the claim (D-117's substance). **The undo stack is a PRECONDITION, and §11.11a leaves it UNVERIFIED for a surgical swap** — so if the stack does not cross the retag the row fails **by name** (`undo-stack-absent`, `BAT-IT-10`'s arm) and is reported, never parked and never read as a product defect | a real keystroke is the trigger (the undo stack is the precondition) | RUN |
| 6 | `MDL-IT-13 (live)` | `markdown-editor` §2 | a retag that has just landed | over a fixed window: **exactly one** `editor-changed` journal row for the document after the typing (via `provident.broker.journal`, `READ`: `verify.mjs:2253-2266`), and **zero** new rows after a following delivery — no storm, no echo | none | RUN |
| 7 | `MDL-IT-15 (live — the door)` | `markdown-editor` §2; `D-128` | a fresh half, the app booted | `editor_set({documentId:'__proto__', text:'x'})`, then `editor_read` for `constructor`, `toString` and `never-set`: **each** answers the empty record `{text:'',caret:0,scroll:0,dirty:false}` with **no `undefined` member**, and `__proto__`'s own text round-trips. **Today this row is RED** (`app/DEFECTS.md:36-45`); the fix is `MDL-`'s four `Object.create(null)` lines. **The row does NOT assert the owner's `Object.getPrototypeOf(surfaces) === null` clause** — no door exposes the map, so that clause is unreachable from here and the divergence is **recorded, not substituted** (review `F-13`; `BAT-N17`, owner `MDL-`, who is re-shaping the clause) | none | RUN |
| 8 | `STG-IT-18` | `stage-surface` §4 (the row `MDL-IT-10`'s second clause hands over by name) | mode `markdown`; a document **below** the ceiling opened through `stage_set`; then **one tool-door crossing** | (a) **the reader rule, asserted on the STAGE'S ADOPTION and not on the editor's shipped payload** (review `F-03`): the stage's **deployed** client half is driven under a recorded `ctx` double (C8's idiom, `interface.md` `C10`) and `liveAdopt` is asserted — a report with the member **deleted** reads `on` and one with **`null`** reads `on` (both `{word:'on', invalid:false}`, the lawful absence), **and a hostile value keeps the standing word** (`liveAdopt('disabled','off') === {word:'disabled', invalid:true}` with exactly one `editor-live-invalid` line — the arm `F-16` moves here from the payload reader); the live app's own reading is printed beside it: **`stage_read.live === 'on'` below the ceiling, with the member PRESENT in the editor's payload** (the extension, `§11.6`) — **no limb anywhere asserts the member's absence from the shipped payload**; (b) **after** `editor_set({documentId, text: <262145 code units>})`: `stage-shell-mode`'s text matches `/· live: disabled/`, `stage-shell-status`'s text matches `/live disabled/`, and `stage_read.live === 'disabled'` — **without** an open, a mode change or a surface toggle in between; (c) the caret is at the offset the triggering report carried, and **one further real keystroke lands in the model** | (c) is the DR-12 limb, carried as a real keystroke | RUN |
| 9 | `STG-IT-19` | `stage-surface` §4 | **the owner's precondition VERBATIM (review `F-04`):** *"this row must be driven on a document that stays BELOW the ceiling, or the crossing paint would mask what it measures"* — realised as a fresh `stage_set` below `LIVE_MAX_DOCUMENT_UNITS`, and the precondition's **reading is printed as evidence** (`stage_read.live === 'on'`, the reported unit count, so a reader SEES that the row did not run past-ceiling). Because it opens its own document, its position between two past-ceiling rows (8 and 10) cannot mask it — the earlier text dropped this clause and left the row sequenced to fail on a correct app. **Its own setup, on that below-ceiling document:** a sentinel property set on the `editor-md-surface` **element**; type `# Title` through row 2's path (real keystrokes) | the **sentinel SURVIVES** (no re-mint ⇒ no repaint ⇒ `STG-9`'s echo guard closed); the block is `H1` with its faded run; the model is `# Title` with no marker | placement is a precondition; the typing is the input | RUN |
| 10 | `STG-IT-20` | `stage-surface` §4 | a document in `live: disabled` (row 8's state) | `stage_surface({mode:'source'})` then `{mode:'wysiwyg'}`: both arms render on every toggle (`editor-md-surface` display `block` in wysiwyg, `editor-md-source` `block` in source, each with a non-empty value); the mode line's suffix follows the **editor's own word**, never the stage's guess; and `live` returns to `on` **only** after a second `editor_set` below the ceiling — the word is a measurement, never a lever | none | RUN |
| 11 | `BAT-PARK-1` — the **true `text/html` paste** | the SPEC §10.6 accepted exception (DR-6's future feature) | *would be*: a real `paste` event carrying a `text/html` payload with a `<script>` and a `.md-mark` span | *would be*: the script is stripped, the marker lands as **text** in the model and the next paint's retag/refresh removes it (DOM **and** model asserted — DR-6's sharp form) | would be a placement-free row | **PARK** — park reason: CDP has no paste, `execCommand('paste')` is untrusted and needs a clipboard grant, and the repo's only "paste" (`w2TypeSource`, `RECORDED` `verify-rich-caret.mjs:1972-1986`) is a selection replace carrying **no flavour**. **Trigger:** `Browser.grantPermissions('clipboardReadWrite')` + `navigator.clipboard.write` of a `text/html` item + a real `Ctrl+V` is proven to deliver a `paste` event in this Electron build |
| 12 | `BAT-PARK-2` — the **real OS IME** composition gate | the SPEC §10.6 accepted exception + DR-8's accepted hazard (§11.3) | *would be*: a composition driven by an input method | *would be*: **no transform fires between `compositionstart` and `compositionend`**, and no `editor-changed` is emitted mid-composition | would be a keystroke row | **PARK** — park reason: **no input method is drivable from a page session**, and `Input.imeSetComposition` exists in the protocol while **never having been invoked in this repo**, so even a synthetic proxy is unproven: a synthetic composition is not an OS IME. **The clause `F-27` retired:** the reason used to add *"until D-123 is fixed a refusal would read as the row's own claim"* — U-BAT-1 **discharges** that, so it is gone. **What survives a `refused` verdict:** the row stays `PARK` either way — a refusal is *evidence* (recorded via `session.refusals`, `BAT-IT-04(c)`), never a pass and never a demotion to "the method does not exist"; only the trigger can retire the park. **Trigger:** a host-side input-method driver lands, **or** `imeProbe()` answers `verdict:'observed'` with both events counted (`design.md` §2.6) |
| 13 | `MDL-IT-16 (live)` — the owner's **`L` limbs only** | `markdown-editor` §2 (`MDL-N20`'s class split) | a surface over a document pushed **past** the ceiling (one `editor_set` of `LIVE_MAX_DOCUMENT_UNITS + 1` units, row 8's crossing), so the next report carries `live:'disabled'` and the stage **re-mints** its page (`§11.7`) | **only the owner's `L` limbs, because they are the ones node cannot reach** (`F-15`): (2) the **caret and scroll are re-placed from the record the report carried** (`current.caret`/`current.scroll`) on the **fresh** node — read from the live selection and the surface's `scrollTop`, never from a node identity that no longer exists; (3) `bindShortcuts` **re-attached**: a real `ctrl+b` typed immediately after the re-mint still applies (the marker `__mdShortcuts` died with the old node). **The owner's `E` limbs (1)/(4)/(5) are NOT re-decided here** — the fresh node's byte-equality, the event count and "no retag ran" are `MDL-UT`/envelope facts, and the owner's class split is quoted | the `ctrl+b` is a **real keystroke after the placement**; the caret limb prints both the report's record and the re-placed pair | RUN |

**The manifest's arithmetic (what `BAT-IT-08` asserts against the ledger):** 13 product rows here (11 `RUN`, 2 `PARK`) + 11 harness rows
(`BAT-IT-01..11`) + 1 teardown row (`BAT-EXIT-1`) + 12 primitive rows (`BAT-UT-01..12`) = **37 printed rows**, `FAIL`-count = the
verdict's `N`, `skipped === 0`, each id **once**. (Review `F-18` moved 35 → 36 by naming the teardown row; `F-15`'s row 13 moves it
to **37**.)

**Two realisation notes, both escalated (`design.md` §8):** `BAT-N8` — `MDL-IT-4`'s prose and its own steps disagree about where the
caret is placed, so this leg promises the offset **identity** and prints both spaces, never the prose's "immediately after `Title`".
`BAT-N11` — `STG-IT-18`'s "type until it crosses" is realised as **one tool-door call**, because the member is a **length** and typing
262 145 characters through CDP is not a bounded instrument; the claim (operator-visible without a reopen) is unchanged.

### 2.2 What this manifest deliberately does NOT contain

- **Backspace-at-marker.** **Not owed** (DR-8 blocked on `FR-29`, §11.3). Not a row, not a park: a park would assert an obligation
  nobody holds. Row 3 above is select-and-delete and says so in its limb.
- **A range that SPANS a marker.** **Deferred, not covered** (review `F-06`): `markerRangeOf` selects **exactly** the run, so D-125's
  spanning limb is unsatisfied and no row here may claim it. The rows that need it are the two §11.3 names — **Backspace-at-marker**
  (absent until `FR-29`) and the **chord-across-a-marker** row (DR-12: writable "when its rule exists") — and both are named here so a
  later pass does not read `markerRangeOf` as their instrument.
- **The composition gate as a `PASS`.** Row 12 is a park, and `BAT-UT-09` asserts `imeProbe().verdict === 'unproven'` so the probe can
  never be read as the gate.
- **The envelope rows.** `MDL-IT-2/3/7/8/11/12/14`, `MDL-IT-16`'s `E` limbs (1)/(4)/(5), `MDL-UT-*`, `STG-IT-01..17`, `STG-UT-*` —
  their components' (node/`verify` leg). §4 classifies each.

## 3. The primitive self-checks (`BAT-UT-01..12`) — APP-fixture

| id | Primitive | The claim, and the arm that reds a stub |
|---|---|---|
| `BAT-UT-01` | `textProjectionOf` (the walk) | on the detached fixture `<div><h1><span class="md-mark"># </span>Title</h1></div>`: `markerBlind:true` ⇒ `text === 'Title'`, `markers === 1`, `rawText === '# Title'`; `markerBlind:false` ⇒ `text === '# Title'`. **Reds** a walker that ignores the flag (one limb) **and** a walker that strips the *characters* `# ` from any node rather than skipping the marker **subtree** (`<code># </code>` must keep its `# `) |
| `BAT-UT-02` | `textProjectionOf`'s caret half | a caret after `Title` ⇒ `{blind:5, raw:7}`; a caret at `(runNode, 1)` ⇒ `{blind:0, raw:1}` (all run positions collapse); a caret path that does not resolve ⇒ `present:false, why:'no-container'` (a **named** absence, never `0`) |
| `BAT-UT-03` | `caretAt` | `caretAt(99,0)` ⇒ `{ok:false,why:'no-block'}`; `caretAt(0, 999)` ⇒ `{ok:false,why:'offset-out-of-range',max}` (**never clamped**); `caretAt(0,0,{markerBlind:true})` and `(0,0,{markerBlind:false})` resolve **different** raw offsets on a marker block and the **same** on a marker-less block |
| `BAT-UT-04` | `markerRangeOf` | on `<h2><span class="md-mark">## </span>T</h2>`: `selected === '## '`, `chars === 3` (**the separator is part of the run**; a row asserting `2` encodes the retired form); `<p>Title</p>` ⇒ `{ok:false,why:'no-run'}`; a block with two spans ⇒ `{ok:false,why:'residue',count:2}` (`MDL-BOUND-1`). **The spanning limb is NOT asserted here and is not claimed by this primitive** (review `F-06`): a range that crosses the run's boundary is `§2.2`'s deferred row, and a self-check asserting `selected !== run` would encode a selector this primitive does not implement |
| `BAT-UT-05` | `typeChars` | `typeChars('Title')` ⇒ `delivered 5`, `inputEvents 5`, `unitsDelta 5`; the same text via one `Input.insertText` ⇒ `inputEvents 1` — **the difference is the assertion**, so a one-shot insert reds; `typeChars(42)` ⇒ `text-required` with **no** dispatch; `typeChars('x'.repeat(41))` ⇒ `too-many` |
| `BAT-UT-06` | `typeChars`' vacuity arm | into an unfocused surface **and** into a non-`contenteditable` element: `delivered === 0` **and** `unitsDelta === 0` **and** the model re-read unchanged — a primitive that reports success from the dispatch alone reds |
| `BAT-UT-07` | `typingCostOf` | a real surface: `median > 0`, `perChar.length === chars.length`, `unitsDelta === chars.length`; an absent surface ⇒ `{median:null, why:'surface-absent'}`; `chars === ''` ⇒ `{median:null, why:'nothing-typed'}` — **never `0` and never `NaN`** (a budget row doing arithmetic on `0` would pass on no measurement) |
| `BAT-UT-08` | the session's console arm (`Runtime.enable` + `onEvent`) | `Runtime.enable` then one `console.log` from the page ⇒ the buffer holds a `log: …` entry within the poll bound — the instrument `MDL-IT-9`'s "it was **logged**" limb rests on (`BAT-N4`: the rich leg cannot see any renderer log) |
| `BAT-UT-09` | `imeProbe` | (a) **the COMPOSITION counters are proven live, not the input counter** (review `F-19`): a synthetic `compositionstart`/`compositionend` pair dispatched **on the probe's own fixture node** drives `observed.start === 1` / `observed.end === 1` — the counter that would carry the verdict is the one proven, so a dead composition observer cannot masquerade as "no composition happened". **The carve-out, once, in §11.3's terms: an instrument's counter is not the product's rule** — the observer is installed on the *fixture*, asserts nothing about the app, and is not the listener DR-8 refused (`STG-IT-16` still asserts the PRODUCT's bytes carry no `compositionstart`/`compositionend`); (b) with **nothing invoked**, `verdict === 'unproven'`, `observed.start === 0` **on the live surface** (the probe never attaches to the app's surface in its default arm), `invoked === false` — a probe that reports `observed` from nothing reds; (c) the only caller is the park printer, which cannot print `PASS` (`BAT-IT-09`); (d) a `refused` verdict is **recorded** (`session.refusals`) and still cannot print `PASS` | 
| `BAT-UT-10` | **`payloadLiveOf(data)`** — the pinned-row **PAYLOAD** reader (renamed from `liveOf`, review `F-16`) | a pure table over a **payload**: absent / `undefined` / `null` ⇒ `{word:'on', lawful:true}` (**the ruled absence**, DR-11); `'on'`/`'disabled'` ⇒ themselves, lawful; `'off'`, `42`, `true`, `{}`, `'DISABLED'`, `'disabled '` ⇒ `{word:'on', lawful:false}` — the row asserts **both** members, so a reader that silently coerces a hostile value to `on` reds `lawful`; a member whose **getter throws** ⇒ the lawful absence (the stage's own rule, `STG-` design §5.1). **Scope, stated in the row: this reader answers a PAYLOAD and is never quoted as an adoption rule.** The arm that matters — a hostile value **with a standing `disabled`** — is the **stage's** (`liveAdopt` keeps the standing word), so it lives in manifest row 8, not here (`BAT-INV-9`) |
| `BAT-UT-11` | the pinned row's extension (`verify.mjs:2344`) | a **source census** of that one check: the three original assertions (`caret === 2`, `typeof scroll === 'number'`, `dirty === true`) are **still present verbatim**, and exactly **one** `payloadLiveOf(` reading is added; **nothing removed** (`§11.6`'s "extended, not relaxed"). **Reds** a rewrite that drops `scroll` or `dirty` |
| `BAT-UT-12` | `fixtureBlock(html)` — the detached fixture builder | the tree it returns has `isConnected === false` (it **cannot** disturb the app), it is re-usable per row, and a snapshot of `#stage-doc`'s `innerHTML` length is identical before and after every fixture row — a fixture that appends itself to the document reds |

## 4. The integration-test review — every row of both catalogs, classified

**Covered** = decided by this leg; **elsewhere** = decided by its own component's rows (`MDL-UT`/`MDL-IT` envelope, `STG-UT`/`STG-IT`
envelope, the `verify` leg); **missing** = no instrument in this repo can decide it; **parked** = §2.1's two.
**Classification is of the ROW, not of the claim.**

| catalog row | Class | Why |
|---|---|---|
| `MDL-IT-1` | **covered here** (row 1) — its envelope half is `MDL-UT-1/2/9` + `UT-22`'s sheet clause | the `get_rendered_html` read and the **fade** are assembled-app facts (`MDL-N15`: opacity is a computed style under a real layout). **Class override recorded, not edited** (review `F-14`): the owner's row is marked **`E`** while this leg drives it as APP, and the divergence is reported as `BAT-N18` (the owner is marking the app limbs `L`; this page does not re-mark another component's row) |
| `MDL-IT-2`, `-3` | **elsewhere** | `-2` is `MDL-UT-5..8` (the corpus is a node artifact); `-3` is `MDL-UT-3`/`-4` (a marker-only line is a pure string fact) |
| `MDL-IT-4` | **covered here** (row 2) | the caret and the trigger are assembled-app facts; no UT may claim them (`MDL-UT-4`'s own note) |
| `MDL-IT-5` | **covered here** (row 3) | the gesture is a real selection + a real `Backspace` |
| `MDL-IT-6` | **split**: the string half is `MDL-UT-17`; **the caret half is covered here** (row 4) — **as the restored `(blockIndex, blind offset)` pair, because §11.11a withdraws the node-identity oracle** (`BAT-N16`) | the re-placement across a surgery needs a real selection; the identity claim itself is the owner's to re-derive |
| `MDL-IT-7`, `-8`, `-11`, `-12`, `-14` | **elsewhere** (`E`) | tool door, blank predicate, validation order, ancestry veto, marker-as-text — all pure/shim |
| `MDL-IT-9` | **covered here** (row 5) | needs a real undo stack (`MDL-N7`: a synthetic `dispatch` cannot stand for it) — and §11.11a leaves whether it crosses a surgical swap **unverified**, so the row fails by name and is reported |
| `MDL-IT-10` | **split**: the payload half is `MDL-UT-14/26`; **the operator-line half is `STG-IT-18`** (row 8), by the owner's own hand-off — **not a second row here** | two carriers for one claim would be two authorities |
| `MDL-IT-13` | **covered here** (row 6) | the journal count over a window is a live fact (`MDL-UT-26` covers the payload, not the storm) |
| `MDL-IT-15` | **covered here** (row 7) — the door | the three tool calls are live-MCP; `MDL-UT-27` decides the function, this row decides the app. **Class override recorded** (`BAT-N18`, `F-14`) and **the prototype clause is not substituted silently** (`BAT-N17`, `F-13`) |
| `MDL-IT-16` | **split**: the `E` limbs (1)/(4)/(5) are the owner's envelope rows (`MDL-UT`/`MDL-IT`); **the `L` limbs (2)/(3) are covered here** (row 13, added by review `F-15`) | a caret and a re-attached listener on a **re-minted** page are the exact facts node cannot reach (`MDL-N20`) |
| `STG-IT-01`..`-17` | **elsewhere** (`E`) — the stage's own `STG-UT-*`/`verify` rows | this leg asserts **none** of them; §2's `STG-IT-18/19/20` are the only stage rows it drives |
| `STG-IT-18` | **covered here** (row 8) | the only row that proves *the operator sees the word*; its mechanism is `DR-14`'s edge paint |
| `STG-IT-19` | **covered here** (row 9) | the sentinel across a retag needs a real element identity |
| `STG-IT-20` | **covered here** (row 10) | both arms rendering on every toggle is a computed-display fact |
| the true `text/html` paste | **parked** (row 11) | §10.6's exception, with its trigger |
| the real OS IME gate | **parked** (row 12) | §10.6's exception + §11.3's accepted hazard, with its trigger |
| Backspace-at-marker | **missing by ruling** — and **not owed** | DR-8/`FR-29` (§11.3). A row would be a promise the ruling refuses |
| a range that SPANS a marker (the chord-across-a-marker row) | **missing by ruling** — **deferred with §11.3's rows** | `markerRangeOf` selects exactly the run (`F-06`); DR-12 makes the chord row writable "when its rule exists", and it does not |

**Missing rows this layer OWES upward, in order:** (1) component 1's marker implementation (rows 1–6, 9, 13 are red until it lands);
(2) `MDL-`'s `Object.create(null)` four-line fix (row 7 is red today); (3) the stage's `live` receiving half + the `DR-14` edge paint
(rows 8, 10); (4) the **`gate.sh` line**, owed to the unit that turns Tranche B green (`F-08`'s ruling, `design.md` §7.4). Nothing
else in either catalog is un-owned.

## 5. Findings this layer routes up

- **`BAT-N13` — all eleven `RUN` product rows are RED until a wave-1 component ships, and that is the red set, not a defect of this
  leg.** Rows 1–6, 9 and 13 need the marker span (13 needs the `§11.7` re-mint too); row 7 needs `D-128`'s four-line fix; rows 8 and
  10 need the `live` receiving half and DR-14's edge paint. The leg must be **runnable** and red (RCA-1) rather than absent or parked:
  a park would be the RCA-11 failure mode with a different word. Recorded so a pass that finds eleven reds does not "fix" them by
  parking them.
- **`BAT-N14` — the manifest's 37-row arithmetic is a claim that can go stale, and it is asserted as a SET, not a count.**
  `BAT-IT-08` compares the ledger's ids to the declared set **both directions**; a future row added to §2.1 without the manifest's
  declared set moving reds the harness's own row, which is the only place a stale count can be caught (`RCA-6`'s class). The two
  ids that moved after the review are **`BAT-EXIT-1`** (`F-18`) and **`MDL-IT-16 (live)`** (`F-15`).
- **`BAT-N15` — `BAT-UT-11` is a source census over another unit's edit, and that is a deliberate coupling.** The pinned row lives in
  `verify.mjs` (the `verify` leg) but is **owned by this component** (`interface.md` C9), so the census that keeps it "extended, not
  relaxed" must live where the edit lands. It reds if a later pass "cleans up" the row by dropping the `scroll` assertion — the exact
  relaxation `§11.6` forbids.
- **`BAT-N16` — `MDL-IT-6`'s node-identity clause is WITHDRAWN by SPEC §11.11a, and this leg substitutes the restored pair as a
  REPORTED finding, not an edit.** The owner's row asserts `getSelection().anchorNode === sentinelNode`; §11.11a withdraws
  `MDL-INV-5`'s node-identity claim (`replaceChild`/`appendChild` clamp live ranges, `splitText` leaves a range inside the run), so the
  leg asserts the `(blockIndex, marker-blind offset)` pair across the surgery plus the delivery pair's byte-equality. **Owner:
  `markdown-editor`** (its row's clause; this page may not rewrite it). A pass that finds the identity clause in the manifest should
  read this entry, not infer a silent softening.
- **`BAT-N17` — `MDL-IT-15`'s `Object.getPrototypeOf(surfaces) === null` clause is unreachable from any door** (review `F-13`). No
  tool answer exposes the map, so the leg's row 7 asserts only the door-observable half (three reads answer the empty record with no
  `undefined` member, `__proto__` round-trips) and **records the divergence here instead of substituting a weaker oracle of its own
  invention**. The owner is re-shaping the clause. **Owner: `markdown-editor`.**
- **`BAT-N18` — two class overrides the manifest drives but does not own.** `MDL-IT-1` and `MDL-IT-15` are marked **`E`** by their
  owner (`docs/L2/markdown-editor/integration-cases.md` §2) while this leg realises them at **APP** class; `MDL-IT-6`'s caret half is
  marked `L` and `MDL-IT-16` is `E`/`L`. A reviewer comparing the two pages finds three differences and no lie: the leg records them
  rather than re-marking another component's rows (review `F-14`; the owner is marking the app limbs `L`). **Owner:
  `markdown-editor`, one marking pass.**
- **`BAT-N19` — the reader rule has TWO readers and only one of them is the adoption rule** (review `F-16`). `payloadLiveOf` answers a
  payload (the pinned row's, and it answers `on` for a hostile value); the stage's `liveAdopt(standing, held)` keeps the **standing**
  word on the same input. Both are lawful *for their scope*, and the failure mode is a row quoting the payload reader as the stage's
  behaviour. Recorded as `BAT-INV-9` (`interface.md` §5) so the next manifest row inherits the distinction.
