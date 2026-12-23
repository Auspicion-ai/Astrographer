# L2 — `html-editor` (`HED-`): the `HED-IT-nn` integration cases — the marker-crossing paths as NEGATIVES, and the two owed units as doors

**Layer:** L2 · **Date:** `2026-12-22` · **AMENDED `2026-12-22` (DR-16 + review pass).** `HED-IT-7` was written against a **pre-ruling** world and reded the
correct implementation (`F-01`); it is **re-written here to the ruled shape** — `D3` is the sole guarded door, `D1`/`D2`/`D4` may empty — and it now names
`HED-U1`'s **red set** instead of forbidding the narrowing. Two door rows are **added**: `HED-IT-8` (`D-128`'s html half, `HED-U2`) and `HED-IT-9` (the
sole guarded door's own blank, the control the narrowing must not eat). `HED-IT-6(d)`/`(e)` are corrected to the code (`F-10`, `F-11`).
**Ceiling:** 225 lines ⟨RAISED from 160 at this amendment: nine cases, four carrying a second limb, plus the two-row red-set clause and the door-scoped
coverage row — a narrowing is only as good as the rows that pin **both** directions, and the page now has to show both⟩ ·
**Module:** `provident-editor-html` (`1.2.0`).
**Authority:** the boundary in `docs/L2/html-editor/interface.md` (§2 the **negative decision**, `P1`–`P5`, §5 the six doors **and their tokens**,
`HED-INV-1..6`) under `app/SPEC-markdown-live-syntax.md` §9/§11 (DR-1, DR-5, DR-9, DR-15, **DR-16**) and the roster's `HED-` index. **Case grain:** a case
drives a **door**, a **wire payload**, or the **assembled surface** — never one helper (there is no **node unit harness** here: the L3 `unit-tests.md` page is
deliberately absent, see the L3 design's §0 — and `HED-U1`'s red set is a **re-shaped pair of existing rows**, not a new test file).
**Markers:** `READ` = read this pass, `file:line`. **`RUN`: none** — the design phase runs nothing; every row below is a **DESIGN** claim about rows that
do not exist yet, and none may be reported as green. **Layer declaration (RCA-12):** `E` = **envelope** (the deployed artifact's halves evaluated against fake
contexts — measured precedent `app/scripts/verify-rich-caret.mjs:71-156`, whose rows `:159-231` run *before the boot*); `L` = **assembled app only** (a real
contenteditable, a real read arm, a real paint) — those run on the **`verify:rich`** leg (or DR-13's `verify:live-syntax`, not yet in `package.json`), and
**no node row may stand for them**. `E/L` = both limbs, each labelled.

## 1. What a row must state

Every case states the **door** it drives, the **observable**, the **expected refusal OR the expected ABSENCE** (a marker row that asserts a refusal is a
wrong row — see `HED-IT-6`'s log clause), the **attack vector** (`HED-AV-n`, `docs/L3/html-editor/attack-surface.md`) and its **class**. **For this component
a pass is an ABSENCE:** the tag is gone, the attribute is impossible, the class does not exist, and the text survived as text. **`HED-IT-5` is the row that
reds a later pass which "helps" by growing the allow-list** — it is the only row whose subject is a byte census rather than a behaviour. **Two rows are the
exception to "a pass is an absence", and both are doors:** `HED-IT-7` pins a **ruled change** (three doors may empty, one refuses) and `HED-IT-9` pins the
one door that still refuses — a narrowing with only one of the two directions pinned is not pinned at all.

## 2. The cases

### `HED-IT-1` — path 1: a **markdown document's read arm** is not this arm's route · `E` + `L` · `HED-AV-2`

**Given** a markdown document open in `read`. **When** the stage delivers, and the read arm is inspected. **Then** (i) the stage's `editor-read` is **not
emitted** at all — the emit is gated `routed.mode === 'read' && current.flag === 'html' && current.html !== ''` (`provident-stage/index.ts:904`, the display
gate at `:615-616`), so this module's read route (`:585-595`) receives nothing; (ii) the read arm that DOES stand is the stage's own `stage-shell-read`,
authored `content: doc.text` (`:646` — a **text** node, so the pipeline escapes it); (iii) therefore the page's read arm contains **no `<span` at all**, no
`md-mark`, no `html-doc` node carrying the document; and (iv) this module holds **nothing** for that id unless the document has been routed through the
**rich** arm, in which case what it holds is the sanitized up-conversion — never the markdown model's text (`HED-IT-3`).
**Refusal/absence:** **absence** — a *non-event*, asserted as one. **Log:** none, and none is owed (nothing was refused). **Falsifier:** make the stage emit
`editor-read` for a markdown document, or let the module paint the stage's markdown read node — the first reds (i), the second (iii).
**`L` clause:** in the assembled app, `document.getElementById('stage-shell-read').innerHTML` carries the `# ` as text and `[id="editor-md-surface"]
.md-mark` is the ONLY marker handle on the page (component 1's paint, not this arm's).

### `HED-IT-2` — path 2: the **rich route's `textToHtml` up-convert** · `E` + `L` · `HED-AV-1`, `HED-AV-2`

**Given** a markdown document whose model text is `# Title`, viewed in `rich`. **When** the stage routes it (`routeFor`, `provident-stage/index.ts:198-224`:
`editor: 'provident-editor-html'`, `richValue = textToHtml(doc.text)`, `:210`) and this arm applies the payload. **Then** the stored/served value is
`<p># Title</p>` — the `#` is **literal text inside a `p`**, no span, no class, and the html arm's own `textToHtml` (`:210-219`) is the **same escape-then-
paragraph** function (it escapes `&`, `<`, `>`), so a model whose text is the **characters** `<span class="md-mark"># </span>` (an operator who typed them)
arrives entity-encoded and the sanitizer's tokenizer never sees a tag: the stored html carries `&lt;span class="md-mark"&gt;` as **text**, one `p`, and the
derived body is the literal characters. **Refusal/absence:** **absence** — no span, no class, no `data-mark`; and **no refusal**, because a document that
merely spells the markup is not malformed. **Log:** none. **Second limb (`L`):** the assembled rich surface shows a plain `#` where the markdown arm fades
it — **`MDL-T4`'s product inconsistency, parked; this row must not be used to "fix" it**.
**Falsifier:** an arm that re-emits an entity-decoded tag (`<span …>` in the output) reds limb one; a pass that adds `SPAN` to the allow-list would make the
*typed characters* render as a real element and reds `HED-IT-5`.

### `HED-IT-3` — path 3: `editor_html_read` on a **markdown** document id · `E` · `HED-AV-1`, `HED-AV-2`

**Given** a fresh half and a markdown document `md-doc` that this arm was never routed for (a set carrying `editor:'provident-editor-markdown'` is answered
`{status:'ignored', reason:'editor-mismatch'}`, `:547-549`). **When** `editor_html_read({documentId:'md-doc'})` /
`module:provident-editor-html.editor_read`. **Then** the answer is the **empty surface**: `{documentId:'md-doc', html:'', text:'', caret:0, scroll:0,
dirty:false, sanitized:true}` — **7 members, no `undefined`**, no marker, no markdown text, `dirty` **false**; the record/flag are untouched.
**Second limb, stated exactly (it is `D-122`, not a leak):** **after** the document has been visited in `rich`, this arm **has** adopted it — the stage routed
the up-conversion with `editor:'provident-editor-html'` (`provident-stage/index.ts:200-215`) — so the same read answers `<p># Title</p>` (sanitized). The row
therefore asserts the **shape** in both states and the **absence of the marker** in both, and it **must not** claim the answer is always empty: the emptiness
is a fact about a document this arm has never been routed for, and the non-emptiness after a rich visit is the format conversion `D-122` files.
**Refusal/absence:** absence of the marker in both limbs; **no refusal** (the arm answers an id it has never seen with the lawful empty record, `:278-282`).
**Log:** none, in both limbs. **Falsifier:** an answer carrying `md-mark`/`class=`/`data-mark`, or an answer whose `text` is the markdown model's text
(the W2 row's own subject, `app/scripts/verify.mjs:3865`, pins the two models apart).

### `HED-IT-4` — path 4: a **laundered `editor_html_set` payload** carrying a marker span · `E` · `HED-AV-2`, `HED-AV-1`

**Given** a standing document `d`. **When** `editor_html_set({documentId:'d', html:'<h1><span class="md-mark" data-mark="#" contenteditable="false"># </span>Title</h1>'})`.
**Then** the stored `html` is `<h1># Title</h1>` and the derived `text` is `# Title`: the `span` **tag is dropped** (`:164` — `SPAN` ∉ the 17 names), its
`class`, `data-mark` and `contenteditable` are **impossible** (`:166-171` — the attribute loop reads only `A`+`href`), and the run's characters **survive as
text** (`:144-145` emits everything between tags). **The `h1` survives, because `H1` is an allowed name** — so this row asserts the **disarm**, not a
refusal. **Refusal/absence:** **absence of the marker**, and **no refusal** — the payload is not malformed and this arm does not know what a marker is;
**a refusal here would be the finding** (it would mean the arm recognises the marker, which `NEG-3` forbids).
**Log:** **none asserted, and that is the claim.** The arm logs exactly one thing on a write path — `blank-over-content` (`:563`) — so a row that found a
log line for this payload would be reading a rule that does not exist.
**Second limb, stated so the row is not over-claimed:** the payload **does** convert `d` to html (the `h1` is now the document's shape) — that is
**`D-122`**, filed, MEDIUM, host-side, **a separate unit with its own red set**; the arm's `answer.status` is `applied` and this row must say so rather than
imply a refusal. **Falsifier:** any output containing `span`, `class=`, `data-mark` or `contenteditable`; or an `answer.status` of `refused` (which would
red on the *other* side — see §3).

### `HED-IT-5` — the **negative census**: the allow-list did not grow · `E` · `HED-AV-2`

**Given** the deployed artifact `app/runtime/modules/provident-editor-html.json` (and, at source grain, `app/modules/provident-editor-html/index.ts`).
**When** the row reads the two halves' source **as text**. **Then** all of the following hold — each a byte a later pass would have to change to break the
negative decision (`docs/L3/html-editor/design.md` §2 carries the same census as `HED-C1..C6`):

| grep target | Expected at this head |
|---|---|
| the `ALLOWED_TAGS` literal's **name set** | exactly the 17 names of `interface.md` P1, sorted-equal — and **`SPAN` ∉ it** |
| `md-mark` over the whole artifact | **0** occurrences |
| `data-mark` over the whole artifact | **0** occurrences |
| any attribute emitted but `href`/`rel` in `sanitizeHtml`'s emit | **none** — the only quoted attribute literals are `' href="'` and `'" rel="noreferrer noopener"'` (`:173`) |
| `DROPPED_BLOCKS` | exactly `{SCRIPT, STYLE, IFRAME, OBJECT}` — **4** names (the markdown arm's 6 at `:67` is a *different* policy, `HED-5`) |
| `textFromHtml`'s closer list | exactly `p|div|li|h1|h2|h3|blockquote|pre` — **8** names, unchanged (`:201`) |

**Refusal/absence:** absence. **Log:** none. **Why this row and not a behaviour row:** a `SPAN` entry would pass every behavioural row in this file
(`HED-IT-4` would still answer `applied` with a *slightly different* html) and would be caught by **nothing**. This is the single row that makes the
negative decision enforceable. **Falsifier (mutation, stated so the row cannot be vacuous):** add `SPAN: 1` to the literal ⇒ the name-set clause reds; add a
`class` pass-through ⇒ the attribute clause reds; add a `md-mark` strip ⇒ the literal census reds (a rule that names the marker is the forbidden shape even
though it is "safe").

### `HED-IT-6` — the refusal vocabulary is this arm's, closed, and the marker is not an error · `E` · `HED-AV-2`, `HED-AV-3`

| # | Door / payload | The answer today (expected) | Logged? |
|---|---|---|---|
| `a` | `editor_set({html:'<p>x</p>'})` | `document-required` (`:290`) | **no** — and none is owed |
| `b` | `editor_set({documentId:'d'})` | `html-required` (`:292`) | no |
| `c` | `editor_set({documentId:'d', text:42, html:42})` | `html-required` (`:292`) | no |
| `d` | `editor_html_set({documentId:'d', html:'<p></p>'})` over `text:'x'` — **the TOOL door (`D1`)** | **`{status:'applied'}`** and the model is **empty** (`html:''`, `text:''`) after DR-16 — today `{status:'refused', reason:'blank-over-content'}` (`:306`). **F-10's correction: this door emits NO log** — the refusal was `applyTo`'s, reached from the main half's tool, and only the **client** half logs (`:561-566`) | **no — and none is owed, in either direction** |
| `d'` | the same blank over `text:'x'` on the **stage** (`D2`) or **source** (`D4`) door — both are client-half doors | **applied, model empty** after DR-16 (today: `refused`). **The log line this case used to attribute to a blank set belongs to the rendered door alone**: after `HED-U1` the client half's `blank-over-content` log at `:563` is reachable only from `D3`, so these two doors log **nothing** (`F-10`) | **no** |
| `e` | `editor_set({documentId:'e', html:''})` with no standing content | **`{status:'unchanged'}` — F-11's correction.** The code's `changed` is `before.html !== clean \|\| before.text !== body \|\| …` and `'' !== ''` is false, so an empty set on an empty document answers `unchanged`, not `applied` (`:309`, `:312`). The live row corroborates **weakly** and deliberately: `verify-rich-caret.mjs:207-209` asserts `emptyFirst.status !== 'refused'` and `emptyRead.html === ''` — the refusal is blank-over-**CONTENT**, never a blanket refusal. **A row that asserted `applied` here would red a correct app** | no |
| `f` | the rendered arm before any document | `no-document` (`:624`) | no |
| `g` | the source arm with a non-string value | `value-required` (`:638`) | no |
| `h` | a stage set whose `editor` names the **markdown** module | `{status:'ignored', reason:'editor-mismatch'}` (`:548`) | no |
| `i` | `editor_html_set({documentId:'i', html:'<p>keep</p><script>x</script>'})` on a **fresh** id | **not a refusal** — `{status:'applied'}`, stored html `<p>keep</p>`, derived text `keep`, and **no `x`** (`:154-162`) | no |

**Every row asserts no mutation** of the standing record **where the answer is refused or unchanged** (rows `a`–`c`, `f`–`h`), and `no undefined` member in
any answer; rows `d`/`d'`/`e`/`i` **do** write (that is their point under DR-16) and assert the written shape instead. **The closure clause, which is the point
of this case:** `html-not-accepted` appears in **none** of these answers — it is the **markdown** arm's word (DR-5) and a row here that saw it would be
reading a rule from the wrong boundary. **Log assertion, split by door (F-10):** the **tool** door (`D1`) is a **main-half** door and emits **no** log on any
refusal or apply; the **client**-half doors (`D2`, `D3`, `D4`) emit **at most one** line per call, and after `HED-U1` the only such line is
`blank-over-content` from **`D3` alone**, shape `document <id> refused an empty set over <N> characters of model html; the model is painted back` — **an id
and a length, never a document body, never an attribute, never an `href`** (`:563`). A row that finds a log line on `D1`, or a *second* log name anywhere on
this arm, has found a new vocabulary or a mis-scoped guard, which is a finding.

### `HED-IT-7` — the blank guard is **door-scoped** (`DR-16`), and its red set is **two re-shaped rows, not a deletion** · `E` · `HED-AV-7`, `HED-AV-3`

**Given** the four `applyTo` doors of `interface.md` §5 (`D1` tool, `D2` stage, `D3` rendered-DOM, `D4` source) over a standing document `d` (`text:'x'`).
**When** each hands over a blank (`html:''` / `text:''` / a blank DOM read / a blank textarea value). **Then, under `§11.10`/DR-16:**
(i) `D1`, `D2`, `D4` answer **`applied`** and the model **is empty** — the act is somebody's act, and the same act gets the same answer as in component 1;
(ii) `D3` **alone** answers `{status:'refused', reason:'blank-over-content', documentId:'d'}`, the standing record is byte-identical (`html`, `text`, `caret`,
`scroll`, `dirty`), the single client-half line is logged once and the standing model is **repainted** (`:557-566`) — DR-15's third bullet inherited;
(iii) **no door other than `D3` can produce the word** — the guard reads the call-site token (`door === 'rendered-dom'`), which no payload member can name.
**Control (non-vacuity, both directions):** `D1`/`D2`/`D4` with `html:'<p>x</p>'` apply exactly as before, and a blank over an **empty** standing document is
`unchanged` on every door — so the rule cannot pass by refusing everything *or* by refusing nothing.

**THE RED SET THIS ROW OWES (`HED-U1`), named in both directions — both rows are RE-SHAPED, NOT DELETED:**
`app/scripts/verify-rich-caret.mjs:200-204` (the **tool** door) asserts today *"REFUSED BY NAME (blank-over-content) and the model is intact"*; it becomes
**"applied, and the model is empty"** (`blank.status !== 'refused'`, `after.html === ''`, `after.text === ''`). `:225-227` (the **stage** door) asserts today
`afterBlank === 1 && named === 1` (no new announcement, one `blank-over-content` line); it becomes **`named === 0` with an announcement instead** — the blank
announces (`afterBlank === 2`) and the standing value re-set announces again (`afterSame === 3`). **The refusal these rows used to assert is the thing
`§11.10` re-ruled, and both rows must say so in their own text** — the alternative (deleting them) would leave the narrowing with no row at all in either
direction. Both live in the script's **pre-boot envelope block** (`:159-231`, before `await cdp()`), so the red run is obtainable without a display; they
drive the **deployed artifact**, so the green additionally requires `npm run modules` (the same deploy the module change needs).

**What this row deliberately does NOT drive:** `D5`/`D6`, the two adoption listeners that bypass `applyTo` (`:340-356`, `:598-611`). Reaching them means
**forging this module's own event**, which `D-375`'s emitter namespacing makes unreachable from any other module; a row for the hole would be a test of the
fake, so the hole is recorded (`HED-N4`) and **given no row** (`HED-N9`). **And what it must never become:** a row asserting the *refusal* on `D1`/`D2`/`D4`
again — that is exactly the pre-ruling row this case replaces (`F-01`'s finding was that the old row reded the correct implementation).

### `HED-IT-8` — a **`__proto__` documentId is not a document** (`D-128`, `HED-U2`) · `E` · `HED-AV-6`

**Given** a fresh half (both halves: `var surfaces = {}` at `:319` and `:389`). **When** `editor_html_set({documentId:'__proto__', html:'<p>poison</p>'})` —
**the agent door, `D1`, the highest-reach door in this module** — and then a read of an id **nothing ever set**. **Then, after `HED-U2`'s one-line-per-half fix
(`Object.create(null)`):**
(i) `editor_read({documentId:'never-set'})` answers the **lawful empty record** — `{documentId, html:'', text:'', caret:0, scroll:0, dirty:false,
sanitized:true}`, **7 members, no `undefined`** — and **not** the poison (today `Object.prototype` answers truthy, so `answerOf` yields `undefined` members:
the red);
(ii) `editor_read({documentId:'__proto__'})` answers **as a document only if this arm wrote one** — the record it stores under the literal key — and never
`Object.prototype` (today: the inherited object answers as "held" and its members are `undefined`);
(iii) `editor_read({documentId:'constructor'})` and `({documentId:'toString'})` answer the **lawful empty record**, not a function (today `typeof held ===
'function'`, which is not a record).
**Refusal/absence:** **no refusal and no log** — a `'__proto__'` key is a lawful string key after the fix, and refusing it would need a word the closed
vocabulary does not have (`document-required` is *"the id is empty"*, and `'__proto__'` is not empty; **a row that saw a new word here has invented one**).
**Log:** none on any of the three clauses. **Why a row through the DOORS and not the map:** the map is a closure local — `Object.getPrototypeOf(surfaces)`
is unreachable from any door, the substitution `F-13` found in component 1's leg. The **door-observable** consequence is (i): one poisoned id that makes
every later id answer wrongly. **Belt-and-braces arm, recorded and NOT adopted:** `isPrototypeKey` (`src/main/record-engine/display-shape.ts:184`, used as an
admission filter at `display-family.ts:217`) exists in the repo, but adopting it here means refusing a *named* id, which mints a refusal word — so `HED-U2`
hardens the map and **clause (ii) is the clause a predicate-adopting pass would re-shape**, flagged rather than hidden. **Falsifier:** a second poisoned write
followed by a read of a third unknown id still answering the empty record ⇒ green; a read of `never-set` answering any non-empty member ⇒ red.

### `HED-IT-9` — the **sole guarded door** still refuses (the control the narrowing must not eat) · `E` · `HED-AV-7`

**Given** a standing document `d` (`text:'x'`) with `current === 'd'`. **When** the rendered arm hands over a **blank DOM read** (`editor-html-set` with
`''`; and, second limb, `'<p></p>'` / `'<p><br></p>'` — markup that is non-empty and **text-empty**). **Then** the answer is
`{status:'refused', reason:'blank-over-content', documentId:'d'}`, the standing model is intact and **repainted**, and one client-half line is logged.
**This is the predicate change `HED-U1` lands with the narrowing**: the retired pre-check at `:625-629` compared **raw markup** (`.trim() === ''`), so the
second limb's text-empty forms would have slipped through and emptied a live model — the text-compared rule in `applyTo` catches them.
**The behaviour change, stated and not hidden:** `D3`'s answer for the exact `''` read moves from `{status:'unchanged'}` (today's pre-check) to the **named
refusal** — the word survives its own narrowing and now means exactly one thing on exactly one door. **No shipped row inverts:** `interface.md` §5 records
that **no live row drives a blank DOM read on this arm**, which is precisely why this row must be **authored, red-first, by `HED-U1`** rather than assumed.
**Refusal/absence:** the refusal, plus the absence of a model change. **Log:** exactly one `blank-over-content`, id and length only. **Falsifier:** a blank DOM
read answering `applied` (the guard was over-narrowed away), or `'<p><br></p>'` emptying the model (the guard went back to comparing markup).

## 3. Accepted exceptions (never a pass, each with its recheck trigger — RCA-11's carve-out)

| Surface | Why it is unreachable from a page session | Recheck trigger |
|---|---|---|
| the **true `text/html` paste** — `HED-AV-2`'s most direct route into this arm | DR-6: there is no paste path in v1; CDP has no paste; `execCommand('paste')` is untrusted and needs a clipboard grant; the repo's "paste path" is a selection replace carrying no flavour (SPEC §10.6) | a granted `clipboardReadWrite` + `navigator.clipboard.write` of a `text/html` item + a real `Ctrl+V` is proven to deliver a `paste` event in this Electron build |

Neither this row nor the IME row (component 1's) may ever be recorded as green, and **neither is a row this component writes**: both belong to `BAT-`.

## 4. Findings this layer routes up

- **`HED-N2` — `HED-IT-2` cannot prove the allow-list negative.** The up-convert escapes *before* the sanitizer sees the value, so a green there is a green
  on `textToHtml`, not on the allow-list. `HED-IT-4` (a direct html payload) and `HED-IT-5` (the census) are the rows that actually test the disarm — a
  landing that keeps only path 2's row has tested the wrong layer.
- **`HED-N8` (new here) — `HED-IT-4`'s second limb is D-122, and a row that "fixes" it by refusing the set would red `HED-IT-4`'s own no-refusal clause.**
  The two obligations are on different units: this boundary keeps the disarm; the format oracle is a separate unit (L3 §5, `O-2`).
- **`HED-N9` — `HED-IT-7` pins the door-scoped guard on both halves (three doors apply, one refuses), and it is the only row that can red a *re-widening*
  as well as an *over-narrowing*.** The `D5`/`D6` hole has **no row and is not given one here** (a row would have to forge this module's own event to reach it,
  which `D-375` makes unreachable — a red set for it would be a test of the fake). **`HED-U1`'s red set is not a new file:** it is `:200-204` and `:225-227`
  **re-shaped in place**, so the harness's row count moves by zero and the leg's shape does not change — the two rows' *text* is what carries the re-ruling.
- **`HED-N10` (new at this amendment) — `HED-IT-8` is `HED-U2`'s row, and the row must be authored through the DOORS.** `D-128`'s html half was "owned by
  nobody and has no row" (`F-07`); the trap the fix leaves behind is a row that asserts `Object.getPrototypeOf(surfaces) === null`, which **no door can
  observe** (the map is a closure local — the same reachability gap `F-13` found in component 1's leg). The door-observable consequence is the one clause (i)
  asserts: *after a poisoned write, a read of an id nothing set answers the empty record*.

**Verdict:** the marker-crossing paths each answered by an **absence** (`HED-IT-1..4`); one census row that makes the negative decision falsifiable
(`HED-IT-5`); one vocabulary row that pins the arm's words, splits the tool door's silence from the client half's single line, and states `unchanged` where the
code answers it (`HED-IT-6`, `F-10`/`F-11`); **one door-scoped coverage row carrying `HED-U1`'s two-row red set, re-shaped not deleted** (`HED-IT-7`); one row for
the second owed unit (`HED-IT-8`, `D-128`'s html half); and one control that the narrowing must not eat (`HED-IT-9`). **No row here is `L`-only, and no row
here is green — nothing was implemented and nothing was run.**
