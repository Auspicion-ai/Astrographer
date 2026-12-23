# L3 — `markdown-editor`: the `MDL-UT-nn` cases, the canonical corpus, and the integration-test review

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** 190 lines ⟨raised from 180 (`2026-12-22` review pass): `MDL-UT-31` (the residue
pre-step) is a new row, and the corpus gains its **fourth** named normalisation class with the row's restatement⟩ (the case table + the corpus + the integration-test review; amended `2026-12-22` for `DR-15`/§11.8 and the `live`-edge re-mint; **AMENDED `2026-12-22`
(review pass)** for **SPEC §11.11** — `MDL-AV-R2` (interior space folding is the **fourth** normalisation class, so `##  two spaces` leaves
EXACT), `MDL-AV-R3` (`HEADING_BREAK` is a **run test**; `UT-3/-4/-10` reconciled), `MDL-AV-R4` (`UT-31`, the paint pre-step), `MDL-AV-R7`
(`UT-25`'s positive half), `STALE-AV-4` (the regex **list**, not a count) and `VOC-AV-1` (the corpus's hr exclusion is `MDL-N17`)) · **Module:** `provident-editor-markdown`.
**Authority:** `docs/L3/markdown-editor/design.md` (the signatures, the order, the retag, the ceiling — §2–§7) over
`app/SPEC-markdown-live-syntax.md` §9 + §11; the surface is `docs/L2/markdown-editor/interface.md`.
⟨**AMENDED `2026-12-22`** for **§11.8 `DR-15`** (the blank guard is the **rendered-DOM door's** alone, so `UT-11`/`UT-13` gain the
`door` token and three of `UT-13`'s arms invert) and for the stage's **§11.7 `DR-14`** (the `live`-edge re-mint: `MDL-IT-16` plus §4's
`-16` row, whose unit half is `UT-18`/`UT-21`). **§11.9** accepts the corpus's two named exclusions.⟩**
**Markers:** `READ` = read this pass, `file:line`. `RUN`: **none** — no test, no suite, no gate ran in this pass. **Every row below is
a design; the red set does not exist until a TestWriter authors it.**
**Layer declaration (RCA-12):** `MDL-UT-1…31` are **envelope** — pure string functions, or DOM through the layout-less shim. Rows
marked `stub` drive a fake `document` (a caret, `execCommand`); rows marked `artifact` are **source clauses** over the deployed
manifest's `entry`/`client` text. **No UT row asserts a caret, a fade, or a paint**: those are `MDL-IT-4/5/6(L)/9/13` on
`verify:live-syntax`. ⟨`2026-12-22` review pass: the range was `…27`; `UT-28`–`UT-30` are the recommendations and **`UT-31`** is the
residue pre-step's row — all three arms are still envelope, so no class changed, only the count⟩

## 1. What a unit row must state

The arm (pure / shim / stub / artifact), the input, the exact output or answer, and — for **every** invalid input — the **error-log
assertion** (one message, its grammar per `design.md` §6.1, and **no state mutation**). A row that asserts a refusal without the
non-mutation half is not written.

## 2. The canonical corpus (`MDL-CORPUS`), and its named sets (DR-5 as ruled, §11.2; the fourth class §11.11(b))

The corpus members are the **renderer's own canonical spellings**, because DR-5's claim is `serialize(render(md)) === md`
**exactly** — a claim about a fixed point, so the corpus must be a fixed-point set. **Four** normalisation classes are named by ruling
and **only** those four are excused (`MDL-IT-2`) ⟨**FOUR, not three `2026-12-22` review pass, §11.11(b) `MDL-AV-R2`**: the fourth is
**interior space folding**, and it is the one that moves `##  two spaces` out of EXACT — the class this corpus had asserted as an exact
member, i.e. a non-fixed-point. **No fifth class may be added silently**: a new one is a ruling (`§11.11(b)`'s own clause)⟩.

| Set | Member | Claim |
|---|---|---|
| **EXACT** | `# Title` | a marker-carrying heading is inside the exact set (§11.2) |
| **EXACT** | `###### deep` | the run's level and its **single** separator space survive verbatim ⟨the double-space member moved out: see NORMALISED-4⟩ |
| **EXACT** | ``# **bold** *it* `code` `` | inline constructs stay **element-derived** (DR-1: only block text is verbatim) |
| **EXACT** | `Title` | a paragraph |
| **EXACT** | `# A` + blank + `body` | two blocks, one blank line, in order |
| **EXACT** | `#` | a marker-only block's canonical spelling (its run with no trailing space) |
| **EXACT** | `> q`, `---` | constructs v1 does **not** retag but the serializer still owns |
| **NORMALISED-1 trailing whitespace** | `# ` | `trim()` per block (`serializeHtml:407`, `:578`) ⇒ answers `#`; the **run survives** (§11.2's "nothing disappears" is about the line, not its trailing space) |
| **NORMALISED-2 paragraph line-join** | `a` / `b` (two lines, one paragraph) | `renderMarkdown:311` joins with one space ⇒ answers `a b` |
| **NORMALISED-3 fence language** | ` ```js ` … ` ``` ` | `renderMarkdown:283` drops the language ⇒ the fence re-serialises without it |
| **NORMALISED-4 interior space folding** ⟨**new `2026-12-22` review pass, §11.11(b)**⟩ | `##  two spaces` (two spaces after the run) | `collapse` (`:404`) runs on **every text token** (`:465`), so the answer is `## two spaces` — equal **after** the class and **not before**. The renderer's pre-existing behaviour, not a defect; **no fifth class** without a ruling |
| **EXCLUDED** | `***` / `___` | re-serialise as `---` (`:227` accepts three spellings, `:564` emits one) — **outside** the four named classes, so outside the corpus (`MDL-N17`) ⟨`VOC-AV-1`: this id was written `MDL-N1`, which is the SPEC §6 seam finding — they are two findings and this is `MDL-N17`⟩ |
| **EXCLUDED** | `* item` / `+ item` | re-serialise as `- item` (`:440`) — same class, same exclusion |

`MDL-N17` (**this layer's**, **ACCEPTED `2026-12-22` by `§11.9`**): the corpus excludes **two** legitimate non-identities **by name**
(hr spelling `***`/`___`→`---`, bullet spelling `*`/`+`→`-`). Neither touches a v1 path (headings), so they are **named exclusions**
beside the **four** normalisation classes — the coordinator accepted both as exclusions (`§11.9`), and no row may silently normalise them.
⟨`2026-12-22` review pass: the earlier sentence said "no fourth or fifth normalisation class is owed" — §11.11(b) **ruled the fourth**
(folding), so the honest statement is: four classes, two exclusions, and a fifth class would be a new ruling⟩

## 3. The unit cases

| id | arm | Given → When → Then | Log / refusal |
|---|---|---|---|
| `MDL-UT-1` | pure | `markerSpanOf(run)` for runs `#`…`######` × 1..3 spaces → `<span class="md-mark">`+run+`</span>`, exactly; `''` ⇒ `''`; a run containing `&`/`<` is escaped (total arm) | none |
| `MDL-UT-2` | pure | `renderMarkdown` on `# A`…`###### A` → `<hN><span class="md-mark">#{N} </span>A</hN>` — **literal spaces, no `&nbsp;`** ⟨**corrected `2026-12-22` review pass, `MDL-AV-R5`**: the row asserted `&nbsp;`, contradicting P1's literal-space contract, the `IT` rows' shape and the serializer's own `NBSP`→space step; and it asserted a `get_rendered_html`-shape equality at **pure** grain, which is an assembled MCP read (that half now lives in `MDL-IT-1`'s `L` limb, `RCA-12`)⟩; the span is the **first** child; the string is `markerSpanOf(run)` + the escaped text, byte for byte | none |
| `MDL-UT-3` | pure | `renderMarkdown('# ')` → `<p>#</p>`; `'##  '` → `<p>##</p>`; `'######'` → `<p>######</p>` — **no retag, no span, the run carried** (§11.2). ⟨`2026-12-22` review pass, `MDL-AV-R3`⟩ These three lines are also the **breaker's** members: `HEADING_BREAK` is a **run test** (`^#{1,6}([ \t]|$)`, `design.md` §2.1), so each is its **own block** in a multi-line document (`UT-4`) and blank per `UT-10` — three readings of the same three lines, asserted together so none can drift alone | none |
| `MDL-UT-4` | pure | `renderMarkdown('a\n# \nb')` → **three blocks** (`<p>a</p><p>#</p><p>b</p>`): a marker-only line stays its **own** block and **keeps its text**. ⟨**RESTATED `2026-12-22` review pass, `MDL-AV-R3`**: the parenthetical justification said "`HEADING_BREAK` is prefix-shaped" — with the old `[ ]+` constant the row was **unreachable** (`'# '.trim()` is `'#'`, no space, so `#` fused into `<p>a #</p>`); the constant is now a **run test** (`^#{1,6}([ \t]|$)`) and the three-block expectation is what it must produce. The claim never changed; its basis did⟩ | none |
| `MDL-UT-5` | pure | `serializeHtml('<h1><span class="md-mark"># </span>Title</h1>')` → `# Title`; and `'<h1># Title</h1>'` (no span) → `# Title` — **not** `# # Title` (DR-1: `flushHeading`'s synthesis is gone) | none |
| `MDL-UT-6` | pure | the doubled-marker falsifier: `'<h1><span class="md-mark"># </span>#Title</h1>'` → `# #Title` (one `#` from the text, one from the span's text — verbatim, no guessing). A **passing** `# Title` here would mean an element-derived prefix survived | none |
| `MDL-UT-7` | pure | `'<h2><span class="md-mark">## </span>a <b>b</b> <i>c</i> <code>d</code></h2>'` → `## a **b** *c* \`d\`` — inline constructs remain element-derived (DR-1's split) | none |
| `MDL-UT-8` | pure | every EXACT member: `serializeHtml(renderMarkdown(md)) === md` byte for byte; every NORMALISED member (all **four** classes, incl. ⟨`2026-12-22` review pass, `MDL-AV-R2`⟩ NORMALISED-4: `##  two spaces` ⇒ `## two spaces`, **not** equal before the class); every EXCLUDED member: **not asserted** (a row that asserted them would be asserting a divergence). **The anti-vacuity control:** the EXACT set must not contain a non-fixed-point — the removed `##  two spaces` member is the falsifier, and putting it back reds the row | none |
| `MDL-UT-9` | shim | `markerSpanFromDom(run).outerHTML === markerSpanOf(run)` for all 18 run shapes; **the two authors of one shape cannot drift** (`design.md` §4.3) | none |
| `MDL-UT-10` | pure | `isBlankDocument`: `''`,`'\n\n'`,`'# '`,`'##  '`,`'######'`,`' # '`,`'#'` ⇒ **true**; `'# T'`,`'Title'`,`'#######'` (7 hashes) ⇒ **false**. The formula trims the line **before** stripping the run, so an indented run is blank — identical to the parser's reading. ⟨`2026-12-22` review pass, `MDL-AV-R3`⟩ **Reconciled with the parser's breaker**: the predicate's run test (`MARKER_RUN`, `*`-quantified) and `HEADING_BREAK`'s run test (`^#{1,6}([ \t]|$)`) both answer **yes** for these three marker-only lines, so *blank* (`UT-10`), *its own block* (`UT-4`) and *not a heading* (`UT-3`) are one reading in three places. A blank document is **not** an unbreakable line, and a marker-only block is **not** lost text | none |
| `MDL-UT-11` | pure | `applyTo(surfaces, payload, door)`'s order (the `MDL-IT-11` table at unit grain): `{}`→`document-required`; `{documentId}`→`text-required`; `{documentId,html}`→`html-not-accepted`; `{documentId,text,html}`→`text` wins; non-string `caret`/`scroll` → coerced, never a refusal (`numberOr`). **The `door` token is part of the signature**: an absent token defaults to `'tool'`, an unknown token is **not** a surface, and the same payload answers the same way for every non-surface token | one message per refusal carrying `door=`, `design.md` §6.1 grammar; **record byte-identical** |
| `MDL-UT-12` | pure | `html-not-accepted`: the answer is `{status:'refused', reason:'html-not-accepted', documentId}`; `answerOf` still carries an `html` member (advertised, `:103`) | as above |
| `MDL-UT-13` | pure | **the door matrix of DR-15** (this row is the ruling's unit-grain reading). Standing `Title`: with `door:'surface'`, each of `''`,`'# '`,`'##  '`,`'######'`,`' # '` ⇒ **refused** `blank-over-content` with `documentId`, record unchanged; with **any other token** (`tool`/`source`/`stage`/`mirror`/absent) the **same payloads apply** and the model becomes the blank — that is the ruling's point, and the two halves of the row must be asserted together so neither can pass alone. **Controls:** a blank standing document **accepts** a blank on the surface door (nothing is lost); `'#######'` (seven hashes) is **not** blank on any door; `'# T'` applies on the surface door | `door=surface refusal=blank-over-content documentId=…` on the refused arm only, **no document text** on any arm |
| `MDL-UT-14` | pure | `liveStateOf`: `length === 262144` ⇒ `'on'`; `262145` ⇒ `'disabled'`; `''`/non-string/null ⇒ `'on'`; the answer is **never** absent | none |
| `MDL-UT-15` | pure | `canonicalBlocksOf`: splits our own output at depth 0 (`<p>a</p><ul><li>b</li></ul>` ⇒ **2** blocks, not 3); a heading member exposes its `run`; junk (`''`, `'<p'`) ⇒ `[]`; the block count of every EXACT corpus member equals the model's block count | none |
| `MDL-UT-16` | pure | `retagVerdict` closed table: `p→h2`⇒`h2`; `h2→p`⇒`p`; `h2→h3`⇒`h3`; `h1→h1`⇒`null`; `p→div`⇒`null`; `p→ul`⇒`null`; `li→h1`⇒`null`; `pre→p`⇒`null` (both sides of the veto) | none |
| `MDL-UT-17` | shim | `retagBlocks` **proves then replays**: on a surface whose block is `<p># T</p>` and model `# T`, the probe reaches `innerHTML === canonical` and the live node is then byte-equal to `renderMarkdown('# T')`. **The falsifier that matters**: a `wrapMarkerRun` forced to return `false` (the run absent from the leading text) ⇒ `{changed:0, exact:false}` **and the live node is byte-identical to before** — a failed proof must not mutate the live tree | none |
| `MDL-UT-18` | shim | `retagBlocks` declines: block-count mismatch; no candidate; `retagSafeFor` false; ⟨**added `2026-12-22` review pass, §11.11(a)**⟩ an anchor `caretAnchorOf` cannot express (`null` — a caret strictly inside the run). Each returns `{changed:0, exact:false}` and **no** mutation of the live node. **The anchor limb is the save/restore's falsifier**: a retag that ignores `null` and surgically swaps anyway has moved the caret without a way to put it back — that is `MDL-AV-4`, and the row's non-mutation clause is what reds it | none |
| `MDL-UT-19` | shim | `dropMarkerResidue`: an empty `.md-mark` and a second `.md-mark` are removed (count 2), the model stays `Title`; a single leading span is **kept**. ⟨`2026-12-22` review pass⟩ This is the **helper** at unit grain; its second call site (the paint pre-step, where **no retag fires**) is `MDL-UT-31` — a green here says nothing about that site | none |
| `MDL-UT-20` | shim | `wrapMarkerRun`: splits the leading text at `run.length` and the block's html gains exactly `markerSpanOf(run)`; `run === ''` ⇒ `false`; leading text not starting with `run` ⇒ `false`. **The caret half is `MDL-IT-4`/`-6`'s** — the shim has no selection. ⟨**corrected `2026-12-22` review pass, §11.11(a)**: the row called this the "range-adjustment half", i.e. the withdrawn claim that `splitText` keeps the caret where it was; `splitText` *adjusts* ranges but leaves a boundary at `n` **inside** the run, which is why `caretAnchorOf`/`restoreCaret` exist⟩ | none |
| `MDL-UT-21` | shim | the ancestry veto at unit grain: a top-level `pre`/`blockquote`/`ul` whose text reads `# T` is skipped; its **descendants** are never candidates (`blockNodesOf` is direct-children only) | none |
| `MDL-UT-22` | artifact | the **eight regex constants** are **module constants** ⟨**`2026-12-22` review pass, `STALE-AV-4`**: "the six regexes" against a table of eight — the **list**, not a count⟩: `MARKER_RUN`, `HEADING_LINE`, `HEADING_BREAK` (**new**) and `LIST_UL`, `LIST_OL`, `HR_TEST`, `QUOTE_PREFIX`, `SPACE_RUN` (**hoisted**), each appearing **once** in the deployed client text, with `listKindOf`/`stripListMarker`/`collapse`/`isHorizontalRule` containing **none** (`MDL-T3`'s hoists, `design.md` §2.1). **`SPACE_RUN` is built by concatenation** — its deployed form is `new RegExp('[' + ' ' + TAB + CR + FF + ']+', 'g')` (`:404`'s own shape), so the row matches **that expression**, not a `[ \t\r\f]+` literal: a literal-shaped grep reds on a correct implementation. `LIVE_MAX_DOCUMENT_UNITS` is the table's ninth row and is **not** a regex | none |
| `MDL-UT-23` | artifact | **one** `serializeHtml(` call site inside `editor-md-set`'s body (today two: `:961`, `:966`), and `source.toLowerCase()` **not** inside the serializer's token loop (`:488`) | none |
| `MDL-UT-24` | stub | the chord (`design.md` §6.2): `execCommand` → `false` ⇒ **no** apply, **no** paint, one `chord-noop key=` line; → `true` with a non-collapsed selection ⇒ `paintNow`'s caret is `after + 2` (bold) / `after + 1` (italic); → `true` with a collapsed selection ⇒ `after + 0` | `chord-noop key=<b\|i>` on the false arm |
| `MDL-UT-25` | pure | **redaction, asserted in both directions** ⟨**`2026-12-22` review pass, `MDL-AV-R7`**: the row could pass on a refusal that logged **nothing at all**, so the *positive* half comes first⟩: (1) for **every** refusal arm above, **exactly one** captured log line is emitted per arm, and it **matches** `design.md` §6.1's grammar (`<event> door=<token> refusal=<word> documentId=<id>` plus only the bracketed optional fields that arm may carry) — a missing line, a second line, or a line that does not parse fails the row; (2) **then** the negative half: no line contains document text — a fixture whose text is `secret-body` produces zero lines containing it (its **length** may appear), and no line carries a run's content, an `href`, or selection characters | the positive assertion is the shape + count; the negative is the absence |
| `MDL-UT-26` | stub | `announce` (both halves): the payload's member set is exactly the previous set **plus `live`**; `live === liveStateOf(held.text)`; `quiet:true` retained; no member removed or renamed (`MDL-IT-10`'s extension clause at unit grain) | none |
| `MDL-UT-27` | pure | **`MDL-AV-9` — the map cannot be poisoned**: with `surfaces = Object.create(null)`, the ids `__proto__`, `constructor`, `toString` and `text` are **ordinary keys** — a set under each round-trips, a read of an unset id answers the empty record (`{text:'',caret:0,scroll:0,dirty:false}`), no answer carries an `undefined` member, and `Object.getPrototypeOf(surfaces) === null` after every one of them. **The falsifier: the same row run against today's `{}` must red** (a static reading, `MDL-N16` — the row is written red first). ⟨`2026-12-22` review pass, wave-2 `F-13`⟩ **The prototype clause is a FIXTURE claim**: the row builds the map it inspects (the module does not export it), so it may assert the prototype **here** and nowhere else — the **door-observable** twin (a fresh id still answers the empty record **and** `__proto__` re-read answers its own text) is `MDL-IT-15`'s, and no leg may substitute this clause for that one | none on the safe arm; the unsafe arm is the falsifier |
| `MDL-UT-31` | shim | **the residue sweep is a `paintRendered` PRE-STEP** ⟨**new `2026-12-22` review pass, `MDL-AV-R4`**⟩: a surface whose single block is `<p><span class="md-mark"></span>Title</p>` and whose model is `Title` ⇒ `paintRendered` **removes the empty span** and the block is byte-equal to `renderMarkdown('Title')`; `retagVerdict('p','p')` is `null`, **no retag fires**, and the answer is `retagged === false` — the sweep, not a retag, is what cleans it. **Control (non-vacuity):** the same DOM **without** the pre-step keeps the span after the paint, and `serializeHtml` still answers `Title` — i.e. the model was never wrong, only the DOM, which is exactly why a model-level row cannot see this. **Second limb:** **two** leading `.md-mark` spans are reduced to **one** (`MDL-BOUND-1`); a single correct span is **kept**, untouched | none (a sweep is not a refusal) |

## 4. The integration-test review (each `MDL-IT` classified; the missing case named)

| `MDL-IT` | Class | Covered by | The gap |
|---|---|---|---|
| `-1` marker shape | **partial** | `UT-1`,`UT-2`,`UT-9` (the markup and the escaping) + `UT-22`'s sheet clause (no `::before`/`display:none`) | the `get_rendered_html` **read** is an assembled MCP surface → `MDL-IT-1`'s **`L`** limb, no node row can stand for it |
| `-2` exactness | **covered** | `UT-5`…`UT-8` | — (the corpus and its **four** named classes are §2 and `UT-8` asserts all three directions: exact / normalised / excluded-not-asserted) |
| `-3` marker-only block | **covered** | `UT-3`,`UT-4`,`UT-10` | — (the three rows now read one run test together: blank / own block / not a heading) |
| `-4` type `# ` | **missing at node grain, by construction** | the *html* half is `UT-17` (the retag reaches the canonical string) | the **caret** half has no node instrument: no UT may claim it. It is `L` and only `L` |
| `-5` delete the run reverts | **partial** | `UT-16` (`h1→p` is a verdict), `UT-17` (the surgery reaches `<p>Title</p>`) | the **gesture** (select-and-delete, or one Backspace per character) is `L`; the empty-span residue is swept by the **paint pre-step** (`UT-31`) and its foreign-DOM shape is `MDL-IT-14(c)` |
| `-6` byte-equal retag | **covered** | `UT-17` (prove-then-replay, and the failed-proof non-mutation) | the **caret save/restore** clause (block index + marker-blind offset, §11.11(a)) is `L` — **not** a node-identity clause; and the undo stack across the swap is **unmeasured** (`MDL-N21`) |
| `-7` `html-not-accepted` | **covered** | `UT-11`, `UT-12` | — |
| `-8` blank/marker-blind, **door-scoped** | **partial, by design** | `UT-13` drives the whole **door matrix** through `applyTo` (refused on `surface`, applied on every other token) and `UT-10` the predicate; `UT-11` the token's defaulting | **the per-door rows are `MDL-IT-8`'s own** — a UT cannot drive `editor_set`, the stage's set, the two actions and the mirror. `MDL-IT-8(c)/(d)/(e)` are the rows that now prove an empty **applies**, and they must not be folded into a unit |
| `-16` surviving the `live`-edge re-mint | **partial** | `UT-18`/`UT-21` (a fresh, block-less node yields no candidate, so the retag declines and the whole form is written) and `UT-17` (the byte comparison) | the **caret/listener** half is `L` only (`MDL-IT-16` (2)/(3)): a re-minted node's identity, a real selection and a real `keydown` are not shimmable |
| `-9` the D-117 repaint | **missing at node grain** | — (the refusal itself is `UT-13`) | the **repaint** needs a real browser undo stack; `L` only. A synthetic `dispatch` cannot stand for it (`MDL-N7`) |
| `-10` the `live` member | **partial** | `UT-14`, `UT-26` (the payload) | the **operator-visible line** and the receipt's de-dupe key are the stage's (`STG-`) — consumed, not asserted here |
| `-11` validation order | **covered** | `UT-11`, `UT-12` | the action doors (`surface-unavailable`/`no-document`/`value-required`) need the shim's node lookup: `UT-28` **recommended** (one row per action door) |
| `-12` ancestry veto | **covered** | `UT-16`, `UT-21` | — |
| `-13` no storm / no echo | **partial** | `UT-26` (the payload) | **`UT-29` recommended**: the mirror adopts an external `editor-changed` **without re-emitting** and **refuses** a blank one — the two facts D-95 measured, at unit grain with a stub bus |
| `-14` marker text is text | **partial** | `UT-5` (transparency), `UT-19` (residue), `UT-6` (verbatim) | `UT-30` **recommended**: the round trip of `<span class="md-mark">&lt;script&gt;x&lt;/script&gt;</span>` — the model holds the characters and the next `renderMarkdown` escapes them again (the two directions, which is the sharp form of "equivalence with typing") |
| `-15` map-key poisoning | **covered** | `UT-27` (the prototype-less map, with today's `{}` as the falsifier) | — (the door-level repeat is unnecessary: `UT-27` drives `applyTo` and `surfaceOf` directly, which are the two functions every door uses) |

**Three recommendations, and why each is a *unit* rather than an integration row:** `UT-28` (the three action doors' refusals are pure
functions of a shim node that is absent/unknown), `UT-29` (a stub bus can hold both the no-re-emit counter and the refusal), `UT-30`
(a string in, a string out). None of them needs a real browser, so none may be deferred to the live leg. ⟨`2026-12-22` review pass:
**`UT-31` is not one of these recommendations** — it is a row for a mechanism the design now owes (`MDL-AV-R4`'s paint pre-step), so it is
a case, not an optional extra.⟩

## 5. Findings this layer routes up

- **`MDL-N17` — the corpus excludes two legitimate non-identities** (`***`/`___` → `---`; `*`/`+` → `-`) that the normalisation set
  does not name. Neither is a v1 path. **Owner: the coordinator.** ⟨`2026-12-22` review pass: this bullet used to offer "a fourth/fifth
  class, or the exclusion stands" — **§11.11(b) ruled the fourth class** (interior space folding), so the offer is closed: **four
  classes + these two named exclusions**, and a fifth class is a new ruling⟩. The exclusion is **stated in the corpus**, not hidden in a
  row's fixture.
- **`MDL-N14` — `UT-17`'s non-mutation clause is the sharpest row in this component.** A retag that fails its proof must leave the
  live tree **byte-identical**. Without that clause the row passes on a partially-mutated DOM that the next delivery then clobbers —
  which is `MDL-AV-5` wearing a green tick.
- **`MDL-N19`/`UT-13` — the door matrix is ONE row, deliberately.** Splitting the refused door from the applied doors would let a
  green half stand for the ruling; DR-15's claim is precisely that the two halves **differ**, so they are asserted together, and a
  pass that keeps only the `surface` arm has reverted the ruling without reding anything.
- **`MDL-N15` — no UT may assert the fade.** Opacity is a computed style under a real layout; the shim has neither. Any row that
  "asserts the marker is faded" at unit grain is a false green, and the fade's only honest readings are the live ink measure (`BAT-`,
  which D-125 says must first become marker-blind) and `MDL-IT-1`'s sheet **source** clause (the rule exists, with the right
  selector, and no `::before`).
