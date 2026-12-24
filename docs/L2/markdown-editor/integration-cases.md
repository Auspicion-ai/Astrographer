# L2 — `markdown-editor`: the `MDL-IT-nn` integration cases

**Layer:** L2 · **Date:** `2026-12-22` · **Ceiling:** 290 lines ⟨raised to **290** at the end of the pass (the restatements of
`MDL-IT-4/-6/-15`, the class-tag fixes and `MDL-N21` landed at 288; a figure under the actual page would be the same dishonesty the
pass is fixing), up from 265, itself up from 250 (`2026-12-22` review pass): `MDL-AV-R1` restates
`MDL-IT-4/-6`, `-R2` adds the corpus's fourth class to `MDL-IT-2`, `-R6` the unfocused-surface caveat, and the class-tag fixes
(`MDL-IT-1` `E`/`L`, `MDL-IT-8(a)`, `MDL-IT-15`) add their own lines⟩ (16 cases, each stating its door, observable, refusal and class;
amended `2026-12-22` for `DR-15`/§11.8 and the stage's `DR-14`/§11.7; **AMENDED `2026-12-22` (review pass)** for **SPEC §11.11** —
`MDL-AV-R1` (the caret is save → surgery → restore; node identity is **withdrawn** and the undo stack across a surgical swap is
**UNVERIFIED**), `MDL-AV-R2` (fourth normalisation class), `MDL-AV-R4` (the residue sweep is a paint pre-step) — plus wave-2's `F-13`
(`MDL-IT-15`'s unreachable prototype clause) and `F-14` (the APP limbs marked `L`)) · **Module:** `provident-editor-markdown`.
**Authority:** the surface contract in `docs/L2/markdown-editor/interface.md` (§P1–§P7, `MDL-INV-1…7`, `MDL-BOUND-1…4`) under
`app/SPEC-markdown-live-syntax.md` §9 + §11. **Case grain:** a case drives a **door**, a **wire payload**, or the **assembled
surface** — never one helper (helpers are `MDL-UT-nn`, `docs/L3/markdown-editor/unit-tests.md`).
**Markers:** `READ` = read this pass, `file:line`. `RUN`: **none** — the design phase runs nothing. **Layer declaration (RCA-12):**
each row carries its class. `E` = **envelope** (node + the layout-less DOM shim, or a pure string function). `L` = **assembled app
only** (a real contenteditable, a real selection, a real paint) — those rows run on `verify:live-syntax` (DR-13, §11.5), and **no
node row may be quoted for them**.
**Wording rule (DR-12, §11.4):** a caret row claims *"the caret stayed where it was put"*, never *"where the operator typed"*. A
harness-placed selection is an admissible **precondition**; a caret-survival row still needs a **real keystroke** after the
placement. The Backspace-at-marker row was **not writable** until `FR-29` landed; ⟨**UNBLOCKED `2026-12-24`** it IS writable and IS written (`R1a`/`R1b`/`A1.1`/`A1.2` in `app/scripts/verify-live-syntax-gate.mjs`, APP layer, real CDP presses, harness-placed caret as the precondition).⟩

## 1. What a row must state

Every row below states: the **door** it drives, the **observable**, the **refusal/log** it asserts when the input is invalid, the
attack vector it covers (`MDL-AV-n`, `docs/L3/markdown-editor/attack-surface.md`), and its **class**. A row that asserts a refusal
must also assert **no state mutation** (the standing record and the surface's html unchanged) — the refusal is not the claim, the
non-mutation is.

## 2. The cases

### `MDL-IT-1` — the marker is real text in a faded span · `E` (the written html) / `L` (the rendered read) · `MDL-AV-1`, `MDL-AV-2`

**Given** a model `# Title`. **When** the surface is painted (`apply` with `text`, then the paint path). **Then** the surface's
innerHTML carries `<h1><span class="md-mark"># </span>Title</h1>` and nothing else may appear on that element: no `data-mark`, no
`contenteditable="false"`, no `aria-hidden`, no `user-select`. **Also:** the sheet's rule is `.md-doc .md-mark{opacity:.38}` and
the module's sheet text contains **no** `::before`, `display:none` or `visibility:hidden` (a source clause over `:1004-1026`).
**`L` limb** ⟨**class fixed `2026-12-22` (review pass), `MDL-AV-R5` + `F-14`**: the row was classed `E` while carrying a read that only
the assembled app can make⟩: **`get_rendered_html` carries the run's characters as text** — that read is an assembled MCP surface, never
a shim claim, and it is the clause a `::before` glyph would red (the retired form, §10.5). **`E`**: the innerHTML and the sheet source
clause. **Refusal/log:** none. **Falsifier:** paint `## x` and assert the span's text is `## ` (the separator is part of the run).

### `MDL-IT-2` — exactness over the canonical corpus · `E` · `MDL-AV-1`

**Given** each member of the named corpus (§2 of `unit-tests.md`, marker-carrying). **When** `serializeHtml(renderMarkdown(md))`
runs. **Then** the answer is **byte-equal** to `md` — with **only** the **four** named normalisations applied (trailing whitespace,
a paragraph's line-join, a fence's language, and ⟨**added `2026-12-22` review pass, `MDL-AV-R2`**⟩ **interior space folding**: `collapse`
runs on every text token, so `##  two spaces` answers `## two spaces`) — and a marker-carrying heading is inside the exact set (§11.2).
**Refusal/log:**
none. **The control that makes it falsifiable:** a doubled-marker fixture (`<h1># Title</h1>` arriving from the retired form's
shape) must **red** this row, and the retired `w1Norm` row (`app/scripts/verify.mjs:3528`, which trims lines and drops blanks)
must not be able to satisfy it — that is why DR-5 retires it for this path.

### `MDL-IT-3` — a marker run is not a heading until text follows it · `E` · `MDL-AV-1`

**Given** the model lines `# `, `##  `, `######` (marker-only, each its own document). **When** rendered and serialized.
**Then** each renders as a **paragraph** carrying the run, no retag fires, and the serialized answer preserves the **run** (`#`,
`##`, `######` — the trailing spaces are inside the named normalisation) — §11.2: *the parser's heading predicate requires
non-whitespace text after the run*, and *nothing the operator typed disappears*. **Control:** the same lines with one trailing
`T` become `<hN>` with the run faded. **Refusal/log:** none; a paint that *dropped* the line would be the rejected §10.4 option.

### `MDL-IT-4` — `# ` applied as you type · `L` · `MDL-AV-4`, `MDL-AV-5`

**Given** a focused, empty rendered arm and a harness-placed caret (a precondition, DR-12). **When** the harness **types** the
characters `Title`, then places the caret at the block's text start and **types** `#` `space` (real keystrokes).
**Then** the block's element is `h1`, its run carries `.md-mark`, the model has no markup at all, and **the caret stayed where it
was put** — the character typed after the trigger lands **inside the `<h1>`, between the run and `Title`** ⟨corrected `2026-12-22` by the
coordinator on `BAT-N8`: the earlier wording said "immediately after `Title`", which contradicted this row's own steps — the placement is at
the block's TEXT START, so the identity is *run-then-caret-then-text*⟩. **And** a second clause
holds the *no-clobber* half: a stage delivery immediately afterwards leaves the surface's html and the caret untouched
(`paintRendered:859`/`:865`, `STG-8`).

⟨**RESTATED `2026-12-22` (review pass), §11.11(a) `MDL-AV-R1`** — the claim is unchanged, the **mechanism** is not "free"⟩: the caret
survives by **save (block index + marker-blind offset) → surgery → restore (`setRichCaret`)**, which is `MDL-INV-5`. It does **not**
survive because nodes were moved: the swap's remove steps clamp live ranges, so at the trigger instant the DOM caret sits after the
typed run, the save is `{block:0, blind:0, phase:'after-run'}`, and the restore puts it back at `runLen + 0` — run, then caret, then text.
The row's **placement plus real keystrokes** is DR-12's wording rule, and its claim is *"the caret stayed where it was put"*. **It may
not claim anything about undo across the surgery** — that is unmeasured (`MDL-N21`). **Refusal/log:** none. **Class:** `L` only — the DOM
shim has no selection and no `contenteditable`, so no node row may stand for this.

### `MDL-IT-5` — deleting the run reverts the block · `L` · `MDL-AV-1`

**Given** `MDL-IT-4`'s landed `<h1>` with its run. **When** the operator **selects the run and deletes it** (§11.3: Backspace-at-
marker is *not* in v1; *select-and-delete or one Backspace per character* is the ruled observable). **Then** on the next transform
the block's element is `p`, the model no longer carries the run, and the caret stayed where it was put. **Also asserted:** the
serializer's answer for the emptied block is the paragraph's verbatim text (DR-1: the text is the writer) — **not** an
element-derived `#`. **Control:** deleting **one** of the run's characters leaves `## Title` → `h2`, i.e. the level follows the run
(the same row's second limb, still `L`).

### `MDL-IT-6` — the retag is byte-equal to `renderMarkdown(model)` and **restores** the caret · `E` (source + string) / `L` (the caret half) · `MDL-AV-5`, `MDL-AV-4`

**Given** a surface whose block is a `p` while the model line is `# T`. **When** the retag runs. **Then** either
`node.innerHTML === renderMarkdown(model)` **exactly**, or the retag reports `{exact:false}` and the pre-existing
`reconcileSurface` path runs. **The falsifier:** a retag that produces `<h1># T</h1>` (no span) or `<h1><span data-mark="# ">…`
(an attribute) makes `innerHTML !== canonical`, and the *next* delivery rewrites the node — driven as a two-step row so the
clobber is the assertion, not an inference. **Caret half (`L`)** ⟨**RESTATED `2026-12-22` (review pass), §11.11(a) `MDL-AV-R1`** — the
former clause (*"the selection's anchor node is the **same text node object** it was before — identity, not offset"*) is **DELETED**: it
is false on a faithful implementation, because the swap's remove steps clamp every live range inside the moved node and the run's
`splitText` leaves a range *inside* the run⟩: after the successful surgery the caret is at the **same position it had** — asserted as
the **block index + marker-blind offset** the row reads before and after (`caretAnchorOf` → surgery → `restoreCaret`/`setRichCaret`), with
a **real keystroke** after the placement (DR-12). Node identity is asserted **nowhere**. **A third limb, and it is a refusal to claim:**
the browser's **undo stack across the surgical swap** is **UNVERIFIED** — the row asserts **nothing** about `ctrl+z` here, in either
direction, until `MDL-N21`'s measurement exists. **Refusal/log:** none (a decline is not a refusal; it logs `retag decl=… reason=caret` only
if the caret was inexpressible).

### `MDL-IT-7` — `editor_set({html})` is refused by name · `E` · `MDL-AV-7`

**Given** a standing model. **When** `editor_set({documentId, html:'<h1>#Title</h1>'})`. **Then** the answer is
`{status:'refused', reason:'html-not-accepted'}` — the **name**, not a silent conversion — and the standing model, its caret and
its `dirty` flag are **unchanged**; a following `editor_read` still answers an `html` **member** (advertised, derived from
`renderMarkdown`) whose content is the standing document, proving the refusal is on the **write** arm only (DR-5, §9 `:209-210`;
`answerOf:103`). **Also:** the html arm is untouched by this row (it still accepts `html` — `HED-`'s boundary, and `D-122`'s
asymmetry is recorded there, not repaired here).

### `MDL-IT-8` — the blank guard is the **rendered-DOM door's**, marker-blind, and every other door MAY empty · `E` (every door's answer) / `L` (`(a)`'s repaint limb) · `MDL-AV-3`, `MDL-AV-7`

**Re-shaped `2026-12-22` by DR-15/§11.8** (it was "every door inherits it"): the row id and the marker-blind half survive; **the
expectation inverts on three doors**, which is the point of the ruling.

**Given** a standing model `Title` on document `d`. **When** the doors hand it a blank:

| # | door | the answer, after DR-15 |
|---|---|---|
| `a` | `editor-md-set`, DOM read `''` | **refused** `blank-over-content`; the record byte-identical; **the standing model repainted** into the node. ⟨**class split `2026-12-22` (review pass), `MDL-AV-R5`**: the row is classed `E` for the **refusal + non-mutation** half and `L` for the **repaint** half — a repaint needs a real contenteditable and a paint turn, and `MDL-IT-9` is the row that owns it; `(a)`'s `E` half may not borrow it⟩ |
| `b` | `editor-md-set`, DOM read `<span class="md-mark"># </span>` | **refused** `blank-over-content` — this is the **marker-blind** half: a rendered arm whose only content is a run **is** empty (§11.8, DR-1's corollary) |
| `c` | `editor-md-source-set`, `''` | **applied**: the textarea's `input` is somebody's act, so the source arm **empties the document** (§11.8). The model becomes `''`, `dirty` raised, one `editor-changed` |
| `d` | `editor_set({documentId:'d', text:''})` (the tool) | **applied**, same as `c` — the explicit set is the agent's act (§11.8). A set with `text:'# '` **applies too**: a marker-only document is a legitimately typed document, and only the *rendered* door treats it as empty |
| `e` | the mirror, a foreign `editor-changed` carrying `text:''` | **adopted** — lawful under DR-15; the record takes `''` and no event is re-emitted |

**Control (non-vacuity):** all five doors apply `text:'x'`; and on the surface door the **`before` arm** is asserted both ways — a
blank **standing** document takes a blank (nothing is lost), so the row cannot pass by refusing everything. **Log:** the `a`/`b`
refusals log once with `door=surface refusal=blank-over-content` and **no document text**; `c`/`d`/`e` log nothing (an apply is not a
refusal). **A row that asserts `c`, `d` or `e` is refused is now the defect** (§11.8).

### `MDL-IT-9` — the D-117 repaint · `L` · `MDL-AV-3`

**Given** a painted surface over a non-empty model. **When** a paint is forced (a `restore` set), then `ctrl+z` **twice** so the
authored empty node stands, then **one real keystroke**. **Then** the surface is **not left blank**: the refusal fired, it was
**logged** (`door=surface refusal=blank-over-content`), and the standing model was **repainted** into the node (today it is left
blank — `:961-963`, `app/DEFECTS.md:53-62`). **The claim is the repaint, not the refusal**; the refusal without the repaint is
exactly D-117 and must red. **And the limitation this row must NOT over-claim:** the last keystroke in the rendered arm can never
become an erase — the same guard refuses it, which is the **named limitation** of DR-15 (`docs/pending.md`, cited not restated); the
erase belongs to the source arm and the tool (row `-8(c)`/`(d)`). **And what it does NOT cover** ⟨`2026-12-22` review pass⟩: this row's
`ctrl+z` is D-117's — an undo across a **wholesale** `innerHTML` write. It says **nothing** about the **surgical** swap's undo, which is
unmeasured (`MDL-N21`) and is `MDL-IT-6`'s refusal-to-claim. **Class:** `L` — the undo/paint race needs a real browser undo
stack.

### `MDL-IT-10` — the `live` member · `E` (payload) / `L` (the operator's line) · `MDL-AV-6`

**Given** the ceiling (L3 §5). **When** an `editor-changed` is emitted for a document **at** and **one unit past**
`LIVE_MAX_DOCUMENT_UNITS`. **Then** the payload carries `live:'on'` and `live:'disabled'` respectively; a payload **without** the
member reads as `on` at the reader; and the surface behaves per the member: `'disabled'` performs **no retag** (a typed `# T`
leaves a `p` until the next full paint) while the **renderer is unchanged** — a delivery still renders `<h1>` with the run **on an
unfocused surface** ⟨**corrected `2026-12-22` (review pass), `MDL-AV-R6`**: the claim was stated unqualified and is false on a
**focused** surface, because `paintRendered:865`'s focused short-circuit returns on text equality before the canonical form is ever
written — the observable is *"the renderer is never gated"*, **not** *"the painted surface always shows it"* (`MDL-INV-4`'s
painted-surface caveat)⟩.
**The member set is asserted by EXTENSION, not relaxation** (§11.6): the existing row
`app/scripts/verify.mjs:2344-2345` gains `live`, and no existing member's assertion moves. **A STATE, never an edge** (§11.7): the
member rides **every** report — the row asserts one `editor-changed` per ordinary edit, each carrying `live`, and **no** report is
withheld on the `disabled` → `on` recovery (that word rides the stage's next ordinary paint turn, not an event of ours).
**`L` clause (the stage's row):** the operator-visible line, the receipt's de-dupe key (`§11.6`; the stage's `:933-935`) and the
stage's **edge-armed page re-author** on the `on` → `disabled` crossing (`§11.7`) — **consumed here, owned by `STG-`**, and none of
it may be asserted from this component's rows. The re-mint that re-author causes is `MDL-IT-16`.

### `MDL-IT-11` — the validation order, on malformed payloads · `E` · `MDL-AV-7`, `MDL-AV-8`

| # | Payload / door | The answer |
|---|---|---|
| `a` | `editor_set({})` / any | `document-required` |
| `b` | `editor_set({documentId:'d'})` | `text-required` |
| `c` | `editor_set({documentId:'d', html:'<p>x</p>'})` | `html-not-accepted` — **before** `text-required` can answer |
| `d` | `editor_set({documentId:'d', text:'x', html:'<p>y</p>'})` | `text` wins; the `html` member is **ignored**, not merged |
| `e` | the stage's set with `editor:'provident-editor-html'` on the client door | `{status:'ignored', reason:'editor-mismatch'}` — an absent `editor` is **not** a mismatch (`:913-915`) |
| `f` | `editor-md-set` with no rendered node in the DOM | `surface-unavailable` |
| `g` | `editor-md-set` / `editor-md-source-set` before any document | `no-document` |
| `h` | `editor-md-source-set` with a non-string value | `value-required` |

**Every row asserts no mutation** of the standing record. **Log** ⟨`2026-12-22` review pass, `MDL-AV-R7`'s positive half, as in
`MDL-UT-25`⟩: `a`–`h` each log **exactly one** line, matching the §6.1 grammar, and none carries document content — "at most one"
would let a refusal that logs **nothing** pass, which is `MDL-AV-8`'s silent-refusal class.

### `MDL-IT-12` — the ancestry veto · `E` · `MDL-AV-5`

**Given** a surface holding, as separate blocks, a `pre` whose first line reads `# T`, a `ul` with an `li` reading `# T`, a
`blockquote` reading `# T`, and a top-level `p` reading `# T`. **When** the paint path runs. **Then** **only** the `p` is
retagged (to `h1`); the `pre`/`ul`/`blockquote` block elements and all their descendants are **untouched**, and the model is
unchanged for every one of them (the line inside a fence is content, and the serializer emits it verbatim). **Control:** a
top-level `p` with `# T` **does** retag, so the veto cannot pass by doing nothing. **Also:** a top-level `blockquote` whose
canonical wanted tag is a heading is never retagged **into** anything (both sides of the veto).

### `MDL-IT-13` — no storm and no echo · `L` · `MDL-AV-7`

**Given** a retag that has just landed. **When** the stage delivers the same document again. **Then** **no second**
`editor-changed` is emitted (the `changed` rule: `applyTo:116-119`, and the stage's de-dupe) and the surface is not repainted.
**And** the mirror adopts an external `editor-changed` **without** re-emitting (`:932-933`'s rule, now routed through `applyTo`).
**And the `live` edge does not storm its own page** (§11.7/§3.4 clause 5): after a stage re-author the module's paint delivers the
**same** text, `applyTo` answers `unchanged`, and **no** `editor-changed` follows — the row counts events across the edge, not only
across a delivery. **Refusal/log:** none. **Falsifier:** the row counts events over a fixed window and requires exactly one.

### `MDL-IT-14` — marker text is text, never markup · `E` · `MDL-AV-1`, `MDL-AV-2`

**Given** a DOM holding three foreign shapes: (a) `<p><span class="md-mark">&lt;script&gt;x&lt;/script&gt;</span></p>`, (b) a
`<span class="md-mark" data-mark="# ">## </span>T` (the retired attribute form, arriving from a paste or an older paint), (c) an
**empty** `<span class="md-mark"></span>` before `Title`. **When** serialized / **painted**. **Then** (a) contributes the literal text
`<script>x</script>` to the **model** (a model is text; it can never be re-emitted as markup — the renderer escapes it on the next
paint, asserted in both directions); (b) contributes `## T` — the run's **text** is the fact, the attribute is ignored, and the
block's level follows the text; (c) is dropped as **residue** by **`paintRendered`'s pre-step sweep** (`design.md` §3.3 step 2b, row
`MDL-UT-31`) ⟨**corrected `2026-12-22` (review pass), `MDL-AV-R4`**: the row said "by the retag", but in this scenario no retag fires —
`retagVerdict('p','p')` is `null` and the focused short-circuit then returns, so a retag-only sweep would leave the residue standing
forever⟩, and the model
is `Title`. **No refusal is raised for any of the three**, because none of them can grant a privilege the operator does not
already have by typing the same characters — the assertion is **equivalence with typing**, which is the sharp form.

### `MDL-IT-15` — the document id cannot poison the surface map · `E` (unit grain, `MDL-UT-27`) / `L` (every **door** limb) · `MDL-AV-9`

⟨**RE-SHAPED `2026-12-22` (review pass), wave-2 `F-13` + `F-14`.** A door row must be observable **from a door**; `F-13` found the
strongest clause unreachable, and `F-14` the class tag wrong for the limbs the harness drives app-only⟩

**Given** a fresh half. **When** `editor_set({documentId:'__proto__', text:'x'})`, then `editor_read({documentId:'u1-markdown'})`,
then the same pair for `constructor`, `toString` and `text`. **Then** each set applies to its **own** id (an ordinary key), each read
of the **unset** document answers the empty surface `{text:'', caret:0, scroll:0, dirty:false}` with **no `undefined` member**. **Today**
(`var surfaces = {}`, `:661`/`:729`; `:118`) the `__proto__` set installs the payload object as the map's prototype and the other ids
read **inherited** values — the row is written **red first**, and the fix is one line per half (`design.md` `MDL-N16`).

- **The clause that replaces `Object.getPrototypeOf(surfaces) === null`** ⟨`F-13`⟩: the prototype test is **unreachable from any
  door** (no door returns the map, so a leg would silently substitute a weaker oracle — which, per `BAT-`'s boundary, it may not). The
  door-observable replacement is a **pair**, and both halves are asserted **after** the `__proto__` set: (i) a fresh id still answers
  the **empty record** (`u1-markdown`), **and** (ii) **re-reading `__proto__` answers its own text** (`x`). Half (i) is the falsifier
  (today it answers the poisoned payload's text); half (ii) forbids a "fix" that merely **refuses** the key by name — the ruling
  (`MDL-N16`) is a hardened **map**, not a new refusal, so `__proto__` must remain a usable id. The prototype check survives only where
  it is legitimate: `MDL-UT-27`'s **fixture** map at unit grain, and it says so there.
- **Class tags, limb by limb** ⟨`F-14`⟩: the door limbs run through the **tool door over MCP** — assembled app only, therefore **`L`**.
  The map-level round-trip through `applyTo`/`surfaceOf` is `E` and is `MDL-UT-27`'s, not this row's. **`E`** may not be claimed for a
  limb the harness drives app-only.

**Refusal/log:** none — the fix needs no new word. **Also asserted:** the same ids still round-trip their text, so the fix is not a
refusal by another name.

### `MDL-IT-16` — surviving the stage's `live`-edge re-mint · `E` (the write) / `L` (the caret) · `MDL-AV-4`, `MDL-AV-5`

**Given** a surface over a document that is pushed **past** the ceiling (a set of `LIVE_MAX_DOCUMENT_UNITS + 1` units), so the next
report carries `live:'disabled'` and the stage re-authors its page on that crossing (`§11.7`). **When** the re-mint lands and the
module paints. **Then** (`MDL-INV-7`, `design.md` §3.4): (1) the fresh node holds **exactly** `renderMarkdown(model)` —
`innerHTML` byte-equal, no `.md-mark` left over, no residue; (2) the **caret and scroll are re-placed from the record the report
carried** (`current.caret`/`current.scroll`), **not** from a node identity that no longer exists; (3) `bindShortcuts` **re-attached**
on the fresh node (a `ctrl+b` typed immediately after works — the marker `__mdShortcuts` died with the old node); (4) **no second
`editor-changed`**; (5) **no retag ran** — the fresh node has no candidate block, which is why the write is a whole canonical
form and `MDL-INV-3` is satisfied trivially. **And the claim this row may NOT make:** a **selection range** across the re-mint —
`§11.7` states it does not survive, and the row asserts a **collapsed** caret only. **Class:** `E` for (1)/(4)/(5) (the written html
and the event count), `L` for (2)/(3) (a real caret and a real listener on a real re-minted page).

## 3. Accepted exceptions (never a pass; each with its recheck trigger — RCA-11's carve-out)

| Surface | Why it is unreachable | Recheck trigger |
|---|---|---|
| the **true `text/html` paste** (DR-6's future feature) | CDP has no paste; `execCommand('paste')` is untrusted and needs a clipboard grant; the repo's "paste path" is a selection replace carrying no flavour (SPEC §10.6) | `Browser.grantPermissions('clipboardReadWrite')` + a `navigator.clipboard.write` of a `text/html` item + a real `Ctrl+V` is proven to deliver a `paste` event in this Electron build |
| the **real OS IME** composition gate | no input method is drivable from a page session; `Input.imeSetComposition` exists in the protocol and **has never been invoked in this repo** (§10.6) | a host-side input-method driver lands, **or** `imeSetComposition` is probed and `compositionstart`/`compositionend` are observed |

**Both rows are the batteries'** (`BAT-`), and neither may ever be recorded as green. The v1 surface ships **without** the
composition gate by ruling (§11.3). ⟨**UNBLOCKED `2026-12-24`** THE GATE SHIPS (the `editor-md-composition` pair + the paint-path guard) and its row `R2` is written with a SYNTHETIC pair, a proxy that is never a pass for the real IME.⟩ The as-filed hazard is recorded in `docs/pending.md`
(`LIVE-SYNTAX-COMPOSITION-GATE-BLOCKED-ON-FR-29`), which is the trackers' entry and outside this component's write scope.

## 4. Findings this layer routes up

- **`MDL-N5` — `MDL-IT-6`'s byte-equality is a two-step row, and a one-step version of it is a false green.** A retag that is
  merely "visually right" satisfies `get_rendered_html` and any single paint; only the *following* delivery discriminates. The
  row is therefore written as a pair (surgery, then a delivery) and must not be split for convenience.
- **`MDL-N6` — `MDL-IT-8(e)` requires the mirror to go through `applyTo`** (`interface.md` `MDL-N3`). If the mirror keeps its direct
  assignment (`:934-945`) the row reds — correctly, and it is the row that would have caught D-95 in the markdown arm.
- **`MDL-N7` — `MDL-IT-9` is the only row that can red D-117**, and it needs a real undo stack; a synthetic
  `dispatch('editor-md-surface','input',[''])` **cannot** stand for it (that is the same substitution BAT-F7 warns about for the
  repaint row). It is `L` for that reason, and it is on `verify:live-syntax`.
- **`MDL-N19` — DR-15 re-shapes `MDL-IT-8` and forbids three of its old expectations.** The row id is kept (it is cited by
  `interface.md` and `unit-tests.md`), its **table is inverted** for the source arm, the tool and the mirror, and its marker-blind
  half is now asserted **only** on the rendered door. `MDL-IT-9` additionally carries the ruling's **named limitation** so no reader
  reads the repaint as an erase. **A row elsewhere that still expects `blank-over-content` on a non-surface door is stale** and must
  be re-pointed at `-8(c)/(d)/(e)`.
- **`MDL-N20` — `MDL-IT-16` is new, and its class split is load-bearing.** The stage's edge re-author (§11.7) is the first
  mechanism that can hand this module a **fresh** node at a moment the operator is watching; the row asserts the written html
  (`E`) and the caret/listener (`L`) separately, because a node-green on (1) says nothing about (2)/(3) — `RCA-12`'s exact trap.
- **`MDL-N21` — the undo stack across a surgical swap is UNVERIFIED** ⟨`2026-12-22` review pass, §11.11(a)⟩, and this page is where
  that matters most: `MDL-IT-6`'s third limb is a **refusal to claim**, and `MDL-IT-9`'s `ctrl+z` (D-117's) is across a **wholesale**
  `innerHTML` write, so it cannot be borrowed. The measurement is **owed** and its id is deliberately unassigned (`interface.md` §7): a
  phantom row id in `BAT-`'s manifest is worse than an owed measurement, and `BAT-`'s owner assigns it with the row.
- **`MDL-N18` — `MDL-IT-15` arrived from the attack-surface pass, not from the SPEC**, and it is a **live host defect on today's
  code** (`MDL-AV-9`, `design.md` `MDL-N16`). It is included here rather than parked because it is cheap to falsify (three lines of
  tool calls) and its fix is one line per half. **Owner: this component**, first unit after the hoists.
