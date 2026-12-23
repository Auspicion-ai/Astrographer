# L2 — `html-editor` (`HED-`): the boundary record — the allow-list, the disarm rule, the negative decision, and the one ruled narrowing

**Layer:** L2 · **Date:** `2026-12-22` · **AMENDED `2026-12-22` (DR-16 + review pass).** The **negative decision does not move**: the allow-list must not
grow `SPAN`/`md-mark`/`data-mark`, and the marker is still disarmed on every path (§2, `P1`, `HED-C1..C6`). What moves is the **blank guard**: `E-6` is
**SUPERSEDED** by `§11.10`/`DR-16` — it was refused as an edit "with no ruling", and that ruling now exists and grants it, so the guard **narrows to the
rendered-DOM door** and `D1`/`D2`/`D4` may empty an html document (§5, `P3`, `HED-INV-6`, `HED-IT-7`). Two units are owed and named: **`HED-U1`** (the
narrowing, with its own red set) and **`HED-U2`** (`D-128`'s html half). Every remaining "no change" claim on this page is scoped to the **allow-list**.
**Ceiling:** 205 lines ⟨RAISED from 155 at this amendment, and that from the 130 of the first draft: the page carries `P1`–`P5`, the six-path door
inventory **with each door's token and guard state** (§5 — the DR-16 unit cannot be landed without it), the negative decision with its three refusals, the
closed refusal vocabulary **plus the door token's non-wire rule** (§7), and a “no-change” record read by three downstream units (`BAT-`, the coordinator,
any future host unit) — the house 120-line figure was set for a unit that *lands* bytes and can put its detail in its L3⟩ ·
**Module:** `provident-editor-html` (`app/modules/provident-editor-html/index.ts`, **version `1.2.0`**, `panes: []`,
`tools: ['editor_set','editor_read']`, public aliases `editor_html_set`/`editor_html_read`, one sheet `provident-editor-html-sheet`; `READ`
`:649-697`, and the deployed artifact `app/runtime/modules/provident-editor-html.json` carries `version: 1.2.0` **measured this pass**).
**Authority:** `app/SPEC-markdown-live-syntax.md` §9 / §10 / §11 (the rulings **DR-1, DR-5, DR-9, DR-15, DR-16**) under
`docs/L1/component-roster-markdown-live-syntax.md` (the boundary, the `HED-1..9` index, `HED-O1`/`HED-O2`, and the pinned cross-component facts).
**DR-16 (`§11.10`) is the one ruling that moves a byte in this arm** — the blank guard narrows to the door with the artefact — and it is a *consequence of*
DR-15's principle, not a reopening of this page's verdict.
**This page cites the rulings; it never re-derives one and never reopens one.**

**Markers:** `READ` = read in this pass, `file:line` named at this head. `MEASURED` = a byte read performed this pass, the reading given.
**`RUN`: none.** The design phase runs nothing: no gate, no battery, no live leg, and **no line of production code, test or script was written or run.**
**Layer declaration (RCA-12):** the **sanitizer's rules and the door answers are ENVELOPE** — the deployed artifact's halves are evaluable against fake
contexts in node, and the harness precedent is measured (`app/scripts/verify-rich-caret.mjs:71-156`, its D-95 rows at `:159-231` run "before the boot").
The **read-arm paint, the rendered-arm paint and the operator's view are APP-class** and belong to the **`verify:rich`** leg (`app/package.json:35`) / DR-13's `verify:live-syntax` (ruled, not yet in `package.json`). Nothing in
this page is app-green.

## 1. The verdict, and what this page is

**NO CHANGE IS NEEDED IN THIS ARM'S ALLOW-LIST FOR v1** (the `html-editor` research brief's `HED-VERDICT`, accepted by the architect) — **and exactly one
byte changes in this arm, and it is not an allow-list byte.** The live-syntax change puts the marker in component 1's DOM and component 1's sheet
(DR-1/DR-9), so this component's obligation is a **negative**, and a negative is only worth the page it is written on if it is **citable, structural and
testable**. This page is that page. The one exception is the arm's own guard: `§11.10`/`DR-16` rules that `blank-over-content` belongs to the door with
the artefact, so the tool, stage and source doors may empty an html document (§5, `HED-U1`). A later pass must read that as *one ruled consequence inside
the same verdict*, not as the start of a widening: `NEG-1..3` still stand, and the marker is still disarmed on every door that can now empty.

The component is one module with one asset: **`sanitizeHtml`, the app's allow-list** (`:137-178`). It owns no data (`panes: []`, no templates, no storage,
no addresses, no `requires` — the module header states the reusability rule at `:1-7`), it paints three authored nodes the stage owns, and it answers two
tools. Its whole security story is three rules and one refusal word.

## 2. THE NEGATIVE DECISION — one citable place (and it is an ALLOW-LIST decision, untouched by DR-16)

> **The allow-list MUST NOT grow `SPAN`, a `md-mark` class, or a `data-mark` attribute; and a marker span that arrives by any door is DISARMED — its tag
> dropped, its attributes made impossible, its text kept as text — never accepted, never re-adopted.**
> Rests on: DR-1 / DR-9 (the marker is **real text** in `[id="editor-md-surface"] .md-mark`, styled by component 1's sheet — there is no `data-mark`, no
> `contenteditable="false"`, no `::before`, and therefore **nothing for this allow-list to accept**); `HED-4` (the decision row); roster correction 3
> (**`SPAN` is not an allow-list divergence** — both arms are transparent for an unknown element, so there is nothing here to “align”); SPEC §5 threat 1
> (adding marker spans would widen the allow-list by one `span[class][data-mark][contenteditable]`, which is exactly what is refused).
> **Scope, stated because DR-16 landed later:** this decision governs the **sanitizer's names and attributes**. It governs **no door's guard**, and the
> guard's narrowing (`HED-U1`) changes none of `NEG-1..3`: an emptied document is an empty *allow-list output*, not a widened one, and the disarm rule of
> `R2` is what still answers a marker arriving through a door that may now empty.

| # | What a later pass must NOT do here | Why it is refused (citation) |
|---|---|---|
| `NEG-1` | add `SPAN` to `ALLOWED_TAGS` (`:54`) | the marker needs no entry: an unknown element is already **transparent** (`:164`), so a `SPAN` entry would buy nothing for the marker and would grant every document a declared span. `HED-1` corrected the premise; roster correction 3 withdrew `SPAN` as a divergence |
| `NEG-2` | add a `class`/`data-*` pass-through (a rule that emits any attribute but `href`) | the ONE-ATTRIBUTE rule is the sanitizer's strongest invariant (`:166-171`, `:172-175`): the loop drops every attribute whose owner is not `A` or whose name is not `href`. A class allow-list is the branch where an attribute-escape bug becomes an injection; `data-mark` is retired with the pseudo-element (SPEC §9 DR-1 + §10.5; the roster's pinned marker fact) |
| `NEG-3` | add a `md-mark` arm (recognise **or** strip by class) | a marker arm makes this arm a **second owner** of a fact DR-9 puts in component 1's span and sheet; the markdown serializer is deliberately class-**blind** (`serializeHtml` has no `.md-mark` arm — `docs/L2/markdown-editor/interface.md` §P1), so the sibling could not reciprocate, and recognising implies `NEG-2`. The tag drop already removes class and data in **one** rule |

**What is NOT forbidden:** the arm may keep being transparent (that is what disarms the marker); it may keep answering a document id with the lawful empty
record; and — the one thing DR-16 newly permits — **three of its four doors may now empty a document** (§5). None of these is an allow-list byte, and none
weakens `NEG-1..3`: a blank document is `''` in, `''` out through the same three rules. What *is* forbidden is a `SPAN`/`class`/`data-mark` entry bought
with "the guard moved, so the arm may relax" — the guard was never the marker's defence (it is a **DOM-read artefact** defence, DR-15's reason, inherited by
DR-16).

## 3. What this component PROVIDES

### P1 — the allow-list, exactly (`READ` `:54-55`; `MEASURED` on the artifact this pass)

`ALLOWED_TAGS = { P, BR, B, STRONG, I, EM, U, UL, OL, LI, CODE, PRE, BLOCKQUOTE, H1, H2, H3, A }` — **17 names, no `SPAN`, no `DIV`, no `H4`–`H6`, no `HR`,
no table family**. `DROPPED_BLOCKS = { SCRIPT, STYLE, IFRAME, OBJECT }` — **4 names, dropped with their content**. The artifact holds no `md-mark` and no
`data-mark` byte (`MEASURED`: both strings absent from `app/runtime/modules/provident-editor-html.json`, which is byte-identical to `:54`'s tag list).

### P2 — the sanitizer's three rules (`READ` `:137-178`)

| Rule | The bytes | Consequence a caller may rely on |
|---|---|---|
| **R1 — drop WITH content** | `DROPPED_BLOCKS[tag.name] === 1` ⇒ skip to the matching closer (`:154-162`) | `<script>`/`<style>`/`<iframe>`/`<object>` contribute nothing at all — not even text |
| **R2 — drop the TAG only** | `ALLOWED_TAGS[tag.name] !== 1` ⇒ `continue` (`:164`); a closer not in the list emits nothing (`:150-153`) | an **unknown** element (a `span`, an `h4`, a `div`, a `table`) loses its name and **every attribute**, and keeps its text and its children's text. This is the DISARM |
| **R3 — one emitted attribute** | only `A` + `href` is read (`:168`); kept only if `LINK_TEST = /^https?:/i` (`:56`, `:170`); escaped by `escapeAttribute` (`:72-74`, `:173`) and emitted with the literal `rel="noreferrer noopener"` (`:173`) | `class`, `data-*`, `contenteditable`, `style`, `on*` and `href` on any non-`A` element are **structurally impossible** in the output; `javascript:` yields a bare inert `<a>` |

### P3 — `blank-over-content` (the arm's named refusal, and **the one guarded door** — `DR-16`)

`applyTo` compares the **derived text**: `if (door === 'rendered-dom' && body === '' && before.text !== '') return {status:'refused',
reason:'blank-over-content', documentId:id}` — the shape after `HED-U1`, where the `door === 'rendered-dom'` clause is the whole of DR-16's narrowing
(today's byte at `:306` carries no door clause and refuses on every door). `body = textFromHtml(clean)` (`:293-294`). The client half logs the refusal and
**repaints the standing model** (`:557-566`); the rendered arm's second, redundant pre-check on the raw markup (`:625-629`, answering `{status:'unchanged'}`)
is **retired by `HED-U1`** — one guard, one word, text-compared, on the one door that has the artefact. **The comparison is on text, not markup** — `''`
and `'<p></p>'` are both an empty document (`:302-303`). Coverage is now **§5's `D3` only**, which is the shape the markdown arm's DR-15 guard has; the
divergence `HED-N5` recorded is **closed by ruling** (`§11.10`), not silently levelled. **The named limitation DR-15 carries is inherited here unchanged:**
emptying a document *from the rendered arm* stays impossible, and its trigger is DR-15's (a discriminator between a DOM read and an operator's erase).

### P4 — the read arm (`READ` `:502-507`, `:585-595`, `:642-645`)

`editor-read` (from the stage) and `editor-html-read`/`editor_read` (the doors) answer **sanitized html only**: the stage forwards `{documentId, html, text,
pageId, readId}` and this module sanitizes it **once** and paints its own authored node (`paintRead`, drift only, never focusable). A read **never becomes
the model**: `current` is left alone (`:592-593`) — reading is not editing.

### P5 — the answers (`READ` `:283-287`, `:321-335`, `:422-445`)

`answerOf` = `{documentId, html, text, caret, scroll, dirty, sanitized:true}` (**7 members**; `sanitized` is the SURFACE's contract, not a per-write flag);
`editor_set` adds `status`; `editor_read` answers the 7 and clears `dirty`. `editor-changed` carries
`{module, documentId, html, text, caret, scroll, mode:'rich', dirty}` on the **main** half and `+ adopted` on the **client** half — the asymmetry D-122
names (`:321-335` has no `adopted`, so the shell's "an adoption is not an edit" guard does not fire for a tool set).

## 4. What this component CONSUMES — and the finding is that it consumes **nothing** from the live change

| Consumed | From | What this component does with it | Changed by this unit? |
|---|---|---|---|
| the marker's **shape** (`[id="editor-md-surface"] .md-mark`, real text, no `data-mark`) | component 1, roster's pinned table | **nothing positive** — it is a **census target**: the bytes `md-mark`/`data-mark` must not appear here (§3 P1, `HED-C1`/`HED-C2`) | **no** — consumed as a NEGATIVE |
| `editor-set`'s payload (`editor`, `html`/`text`, caret/scroll, the page-scoped wire ids) | the stage (`docs/L2/stage-surface/interface.md` P7) | routing (`editor-mismatch`, `:547-549`), the paint, the blank rule | no (`live` is not addressed here and is not declared) |
| the four authored ids (`editor-html-surface`/`-source`/`-read`, `pageId`) | the stage (`stage:658-691`) | resolve the node; a wire id that does not resolve is a **retry**, never a guess (`nodeFor`) | no |
| `module:provident-stage.editor-set`, `.editor-read` | the stage (D-375) | the only cross-module routes **in** | no |

**No new wire member, no new event, no new node, no new action, no new tool, no new sheet rule, no new refusal word.** A DR **has** since required a byte here
— DR-16's narrowing (`HED-U1`) — and it is worth stating why that is not the violation this paragraph warns about: the byte it moves is a **door token and
its guard**, not a name, an attribute or a wire member, and **no byte that would help the marker is among them** (the only such bytes are the ones
`NEG-1/2/3` forbid). A *future* DR that required a **name, an attribute or a wire member** here would still be a **boundary violation to report**, not a patch
to make.

## 5. The write doors — each door's **token**, and where the sanitizer and the blank guard stand (`READ`, all six paths)

DR-16's narrowing is landed by a **door token**: `applyTo(surfaces, payload, door)` takes a token that is a **call-site literal**, and the guard reads
`door === 'rendered-dom'`. **The token is never a payload member** — `payload` on `D1` *is* the agent's `args`, so a token read from the payload would let a
caller claim another door and erase a document through it (§7; `HED-AV-7`). The client half threads the same literal through `apply(payload, ownEdit, door)`.

| # | Door | Site | **Token** | Through `sanitizeHtml`? | `blank-over-content`? |
|---|---|---|---|---|---|
| `D1` | the tool `editor_set` / `editor_html_set` | `:357-364` → `applyTo(surfaces, args, 'tool')` | `'tool'` | **yes** (`:293`) | **NO — may empty** (DR-16). Pinned live, `app/scripts/verify-rich-caret.mjs:200-204` — **the row is re-shaped to "applied, model empty", not deleted** |
| `D2` | the stage's `editor-set` | `:578-582` → `apply(event.data, false, 'stage')` → `applyTo` | `'stage'` | **yes** | **NO — may empty** (DR-16). Pinned live, `:225-227` — **re-shaped**: the `blank-over-content` log count must read **0** and the blank must **announce** |
| `D3` | the rendered arm `editor-html-set` (the contenteditable's DOM read) | `:616-633` → `apply(…, true, 'rendered-dom')` | `'rendered-dom'` | **yes** (via `apply`) | **YES — the SOLE guarded door.** Its own raw-markup pre-check (`:625-629`) is **retired** by `HED-U1`: the text-compared guard is stronger (`<p><br></p>` is empty on text and not on markup) and two guards answering two words for one act is the drift the narrowing exists to end. **No live row drives a blank DOM read on this arm today** — so this half needs its **own new row** (`HED-IT-9`) |
| `D4` | the source arm `editor-html-source-set` (a textarea passes its value) | `:637-641` → `apply(…, true, 'source')` | `'source'` | **yes** — the door a typed `<script>` comes through | **NO — may empty** (DR-16): an operator clearing the textarea is somebody's act (DR-15's own words) |
| `D5` | the **main-half adoption** of this module's own `editor-changed` | `:340-356` | — (does not call `applyTo`) | **yes** (`:346`) | n/a — a direct `surfaces[id] = {…}` assignment (`HED-N4`) |
| `D6` | the **client mirror** (`OWN_CHANGED`) | `:598-611` | — (does not call `applyTo`) | **yes** (`:602`) | n/a — the same direct assignment (`HED-N4`) |
| — | the **read** route (not a write) | `:585-595`, `:642-645` | — | **yes** (once) | not applicable (no model is written) |

**What the token table settles, stated so the unit is landable without a second design pass:** the guard's **site** stays `applyTo` (one writer per node);
the **token** is the third argument, four literals as above; the **client-half refusal block** (`:557-566`) stays and is now reachable from `D3` only — it is
DR-15's third bullet ("it still repaints the standing model, D-117, unchanged") surviving the narrowing; and the **log** at `:563` fires for `D3` alone,
which is why `D2`'s pinned count goes to 0.

**`D5`/`D6` are the rule's only holes, and they are named (`HED-N4`):** the blank guard is scoped to **one door** and never reached **adoptions**. Today
an adoption carries a value that already passed `applyTo` (every emitter of `module:provident-editor-html.editor-changed` is one of this module's own
halves, and `D-375` namespaces an emit to its emitter), so the hole is latent; it is recorded because `D5`/`D6` also accept the payload's stated `text`
**verbatim** in preference to deriving it (`:347`, `:605`) — a second authority for the body that no rule compares against the html (`HED-N7`).

## 6. Invariants (`HED-INV-n`)

| id | Invariant | Falsified by |
|---|---|---|
| `HED-INV-1` | **No marker vocabulary**: the module's bytes carry neither `md-mark` nor `data-mark`, and no rule keys on a class | any class-keyed branch, any marker literal |
| `HED-INV-2` | **Transparency is the disarm**: an unknown element loses tag and attributes and keeps its text; nothing is *accepted* by arriving | an allow-list entry that would let a stranger's element "stand" |
| `HED-INV-3` | **One emitted attribute**: `href` (on `A`, under `^https?:`, escaped) and the literal `rel`; nothing else, ever | a second attribute name in the emit path |
| `HED-INV-4` | **The model is derived from the sanitized string** (`textFromHtml(clean)`, `:294`/`:347`/`:605`) | a body adopted from an unsanitized value (the `HED-N7` arm) |
| `HED-INV-5` | **The capability block is unchanged**: `panes: []`, two tools, two aliases, one sheet, no `requires` | a new node/tool/sheet/edge — the A2 reusability row (`app/scripts/verify.mjs:2285-2305`) |
| `HED-INV-6` | **One guarded door** (DR-16, `HED-U1`): exactly one door (`D3`, token `'rendered-dom'`) refuses a blank over content, the refusal is the named `blank-over-content`, and its predicate is **text-compared**; `D1`/`D2`/`D4` apply a blank as a lawful edit; the **door token is a call-site literal, never a payload member** | a guard on a second door, a guard reading `payload.door`, or a blank answered with an unnamed word |

## 7. The refusal vocabulary — closed, and this arm's own

`status ∈ {applied, unchanged, refused, ignored}`. Words: **`document-required`** (`:290`, `:367`), **`html-required`** (`:292` — neither `html` nor `text`
is a string), **`blank-over-content`** (`:306`, **`D3` only** after `HED-U1`), `surface-unavailable` (`:621`), `no-document` (`:624`, `:639`),
`value-required` (`:638`), `editor-mismatch` (`:548`, `status:'ignored'`). **`html-not-accepted` is the MARKDOWN arm's word (DR-5) and must never appear in
this arm** — this arm *accepts* any document's html, and that asymmetry is `D-122`, filed and **not this unit's** (L3 §5).
**The narrowing mints no word** (`HED-U1`): it removes *reachability*, not vocabulary — `blank-over-content` survives on the one guarded door, and the three
freed doors answer `applied` (or `unchanged` when the value repeats) from the existing set. **A door token is not a wire member and not a refusal word:** it
is a literal at four call sites (`interface.md` §5), it never appears in any answer, and **no payload member may name it** — the agent's `args` *are* `D1`'s
payload, so a token read from them is a guard bypass (`HED-AV-7`).

## 8. What no row on this page can prove

The sanitizer's answer for a string, and the door answers, are envelope facts (§Layer declaration). **A rendered marker being absent from a real paint, the
operator seeing a `#` where the markdown arm fades one (`MDL-T4`), and the read arm's actual pixels are APP-class.** **F-25's correction, applied:** the
`<script>` drop row is `app/scripts/verify.mjs:3836` and it runs on the **`verify` leg** (`app/package.json:13` → `scripts/verify.mjs`) — *not* on the
rich-caret leg. The rich-caret rows (`app/scripts/verify-rich-caret.mjs:200-204`, `:207`, `:225-227`, `:2101`, `:2148`) run on the **`verify:rich`** leg
(`app/package.json:35` → `scripts/verify-rich-caret.mjs`), whose pre-boot block `:159-231` is **envelope** — the same class as the red set `HED-U1` owes.
The `verify:live-syntax` leg is DR-13's and is **not yet in `package.json`** (§11.5: ruled, to be added by the unit that lands its rows). **There is no node
test for this module at all** — `MEASURED`: `0` of the `144` `*.test.ts` files under `tests/` name `provident-editor`, `editor-html` or `editor_html_` —
which is `HED-9`'s residue and `HED-N6`.

## 9. What this page does NOT own

The marker, the serializer, the retag, the ceiling and the markdown arm's blank guard (**component 1**, `MDL-`); the authored nodes, the delivery turn and
the receipt (**component 2**, `STG-`); the CDP primitives and the rows (`BAT-`); the paste-ingest element policy in `src/main/paste-sanitize.ts` (`:37-50`,
`:303-305` — the **third** policy, `HED-9`); the record writer and the shell's save. Route findings there; do not widen this boundary.

## 10. Findings this layer routes up (full text in `docs/L3/html-editor/design.md` §7)

`HED-N1` the markdown read arm is not this arm's route at all (a *non-event* that must be asserted as an absence) · `HED-N2` the rich route's up-convert
escapes before the sanitizer sees it, so that path alone cannot prove the allow-list negative · `HED-N3` `textFromHtml` only ever receives **sanitized**
html, which sharpens D-120's fix site · `HED-N4` `D5`/`D6` bypass `applyTo` · `HED-N5` the two arms' blank-guard coverage **diverged** — **NOW RULED
(`§11.10`/DR-16): the alignment is granted to this arm and owed as `HED-U1`, with both pinned rows re-shaped; `HED-N5` is no longer a "recorded, not
aligned" item but a unit** · `HED-N6` no node test exists for this module · `HED-N7` the stated-`text` adoption is a second authority for the body ·
`HED-N10` **`D-128`'s html half is this arm's** (a bare `{}` at `:319`/`:389`, reachable from `editor_html_set({documentId:'__proto__'})` on the agent
door) — owed as `HED-U2` with `HED-IT-8` its door row.

**Verdict:** L3 receives a boundary whose **allow-list does not move** — 17 names, three rules, one named refusal, a read arm that sanitizes once, six write
paths — plus the **negative decision** as a citable clause, a census a row can grep (L3 §2), the marker-crossing **negative** cases (`HED-IT-1..4`, `-5`),
and the divergences with their owners (L3 §5). **One line of this boundary does move, and it is ruled:** the blank guard narrows to the door with the
artefact (DR-16/§11.10) — `D3` is the sole guarded door, `D1`/`D2`/`D4` may empty, and the two pinned live rows are **re-shaped, not deleted** (`HED-U1`).
`D-128`'s html half is the second owed unit (`HED-U2`). **Nothing was implemented and nothing was run.**
