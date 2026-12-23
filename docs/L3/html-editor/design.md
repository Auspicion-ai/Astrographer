# L3 — `html-editor` (`HED-`): the record — five refused edits, **one granted**, the negative census, and the two units this boundary owes

**Layer:** L3 · **Date:** `2026-12-22` · **AMENDED `2026-12-22` (DR-16 + review pass).** `E-6` was refused as an edit "with no ruling"; `§11.10`/`DR-16`
**grants it**, so `E-6'` is no longer a refusal but **`HED-U1`** — the one ruled byte change in this arm, with its own red set (§6.1, `HED-IT-7`). `D-128`'s
**html half** is the second owed unit (`HED-U2`, `HED-IT-8`). The allow-list verdict and `E-1..E-5` do **not** move. `F-25`'s leg attribution is corrected in
§4.4. **Ceiling:** 280 lines ⟨declared at this amendment, from 185 at first draft: the design class's 150 plus three blocks — the dispositions of the research
brief's `HED-1..9`/`HED-O1`/`HED-O2` (a table no L2 page may own), a NO-CHANGE record's proof-by-census, and now the **landing plan `§6.1`** (a granted edit
owes an ordered plan and a red set where a refusal owed a paragraph) — plus §0's file-set note, because a unit that omits two house pages must say so in a
page rather than in a memory⟩ · **Module:** `provident-editor-html`
(`app/modules/provident-editor-html/index.ts`, **version `1.2.0`**; `HED-U1` and `HED-U2` will move it — say so, do not land it here).
**Boundary:** `docs/L2/html-editor/interface.md` (§2 the negative decision, `P1`–`P5`, §5 the six doors **with their token and guard state**, `HED-INV-1..6`).
**Catalog:** `docs/L2/html-editor/integration-cases.md` (`HED-IT-1..9`). **Authority:** `app/SPEC-markdown-live-syntax.md` §9/§10/§11 (DR-1, DR-5, DR-9,
DR-15, **DR-16**) and the roster's `HED-` index.
**Markers:** `READ` = read this pass, `file:line`. `MEASURED` = a byte read performed this pass, the reading given. **`RUN`: none.** No test, no script, no
gate and no line of production code was written or executed, and **the design phase's own deliverable here is a NEGATIVE**, not a landing.
**Layer declaration (RCA-12):** §1's refusals, §2's census and §4's door analysis are **ENVELOPE** (the artifact's halves are evaluable against fake
contexts in node — measured precedent `app/scripts/verify-rich-caret.mjs:71-156`, its rows `:159-231` run before the boot). **The read-arm paint, the rendered
paint and the operator's view of a `#` are APP** and belong to the **`verify:rich`** leg (`app/package.json:35`) / DR-13's `verify:live-syntax` (ruled, not yet in `package.json`). Nothing here is app-green.

## 0. What this record is, and what it is not

The researched verdict (`HED-VERDICT`) is **no change is needed in this arm's allow-list for v1**, and the architect accepted it. A verdict of "no change" is
not a document; the document is the **proof that the change is unnecessary and the statement of what would make it necessary**. So this page owns exactly
four things: (a) the six candidate edits — **five refused by name with the ruling or the byte that refuses them, and one (`E-6'`) granted by DR-16 and owed as
a unit**; (b) the **negative census** — the bytes a row greps to prove the allow-list did not grow; (c) the **named obligations** this boundary still carries,
with their owners and the row that would catch each (or the record that no row exists); (d) **the ordered landing plan for the one granted edit and the one
assigned defect** (§6.1/§6.2), each with its red set. **The acceptance test of the negative half of this unit is that the allow-list bytes are identical
after it** — `HED-C1..C6` must read the same before and after `HED-U1`, and §6.1 makes that a step, not a hope.

**The unit's file set, and the two house pages that are deliberately ABSENT** (each omission justified, not forgotten):
`L2/html-editor/detailed-plan.md` — *absent*: the house layout gives an L2 subdivision four pages, but the only plan this component owes is the
implementation plan for two one-site units, and it is **§6.1/§6.2 here** (beside the refusals that scope it, where a reviewer reads both in one pass); a
second L2 page restating them would be the duplication `F-25`-class findings are made of. `L3/html-editor/unit-tests.md` — *absent, and the omission is
**unchanged by this amendment***: there is still **no unit test to write**, because the module has no node harness at all (`HED-N6`: `MEASURED`, `0` of the
`144` `*.test.ts` files under `tests/` name it) and **the one row that earns a red set (`F-02`) is a re-shaped pair of existing rows inside
`app/scripts/verify-rich-caret.mjs`** — a pre-boot envelope block, not a test file this component may author. The page's mandated case table (a symbol's
happy/malformed/log arms + an integration-test review) would therefore still be an **invented red set for a symbol nobody changes**; what the two units owe
is stated in §6.1/§6.2 with the exact `file:line` of each row, and the helper-grain cases that *would* exist (`sanitizeHtml` as a pure function) remain
`HED-9`/`HED-N6`'s residue for a future **node-test unit** owned by `BAT-`/the coordinator.

## 1. The six candidate edits — five refused, and the sixth **GRANTED as `E-6'`** (a unit, not a patch)

| # | The edit a later pass might want | What it would buy | The verdict (citation) |
|---|---|---|---|
| `E-1` | add **`SPAN`** to `ALLOWED_TAGS` (`:54`) so a marker span "survives a round trip" | nothing that the marker needs, and a declared `<span>` for every document | **REFUSED.** The marker is **real text** in component 1's span (DR-1/DR-9), and an unknown element is already transparent (`:164`) — so the entry adds no capability to the marker and adds one to every payload. `HED-1`'s premise correction + roster correction 3 (**withdrawn** as a divergence). This is `NEG-1` |
| `E-2` | a **`class`** (or `data-*`) pass-through, so `md-mark`/`data-mark` could be recognised | a class the arm could read | **REFUSED.** `:166-171` is the ONE-ATTRIBUTE rule: the only attribute this sanitizer can emit is a `^https?:` `href` on `A`, escaped (`:72-74`, `:173`). A class branch is where an attribute-escape becomes an injection, and `data-mark` is retired with the pseudo-element (SPEC §9 DR-1 + §10.5; the roster's pinned marker fact). `NEG-2` |
| `E-3` | a **`md-mark` arm** in `sanitizeHtml` — strip by class (the retired §8 DR-1 revision's shape) | "safety in depth" against a pasted marker | **REFUSED.** It makes this arm a **second owner** of a fact DR-9 puts in component 1's span+sheet; the sibling serializer is deliberately class-**blind** (`docs/L2/markdown-editor/interface.md` §P1: no `.md-mark` arm at all) so it cannot reciprocate; and recognising a class implies `E-2`. The tag drop already removes class+data in **one** rule. `NEG-3` |
| `E-4` | **unify the three element policies** now (`sanitizeHtml` · the markdown serializer's table `provident-editor-markdown/index.ts:316` · `src/main/paste-sanitize.ts:37-50`) | one owner, one allow-list (`HED-9`) | **REFUSED HERE, not forever.** A cross-component change with **no ruling**, touching the paste-ingest trust boundary and the markdown arm's writer (component 1) and a main-process module. Filed as `HED-9`/`D-125`'s neighbourhood; the coordinator's to scope, a separate unit's to land |
| `E-5` | make this arm **refuse a markdown document's html** — the symmetric half of DR-5 (`format-mismatch`) | it would close `D-122`'s asymmetry in one line | **REFUSED HERE; `D-122` IS FILED, MEDIUM, host-side, and explicitly "a separate unit with its own red set"** (`app/DEFECTS.md:16-18`). The edit also needs a **format oracle this module does not have**: it owns no data, cannot read the shell's/record's `flag`, and may not grow a `requires` edge (module header `:1-7`, the A2 reusability rule). Where the oracle lives is **not specified by any ruling** → `HED-O4` (`Pending architectural decision — no DR number exists at this head`) |
| `E-6'` | **align the blank guard** with DR-15's door-scoping (narrow `:306` to the rendered-DOM door) | the same act answering the same way in both arms | **GRANTED — `§11.10`/`DR-16`, owed as `HED-U1` (§6.1).** This row read "REFUSED: `D-95`'s rule is total and pinned, and the divergence is recorded (`HED-O3`), not aligned" — that was the **pre-ruling** state and `F-01` was right to red it. After DR-16: the tool, stage and source doors **may empty** an html document; the **rendered-DOM door keeps** the guard; the two pinned live rows are **re-shaped, not deleted** (`:200-204` → "applied, model empty"; `:225-227` → `blank-over-content` count **0**, an announcement instead). **`D-95` is amended, not vacated** — the artefact defence survives on the one door that has an artefact. What still does **not** move: `E-1..E-5`, and **no allow-list byte** (`HED-C1..C6` read identically before and after) |

**There is still no seventh edit.** `E-6'` was always *one of the six*; what changed is its verdict. No new node, no new action, no new tool, no new event, no
new wire member, no new sheet rule, no new refusal word, and **no change to the capability block**. The one thing `E-6'` adds is a **door token** — a
call-site literal, never a wire member (`interface.md` §5, `HED-INV-6`) — and a pass that needs anything else here has found a boundary violation to report.

## 2. The negative census (`HED-C1..C6`) — the bytes that prove the allow-list did not grow

Every row is a **byte read of the artifact and the source**; the readings below are `MEASURED` at this head and are the expected values a row asserts.

| id | The grep / the set | Expected (measured) | Why it is the right tooth |
|---|---|---|---|
| `HED-C1` | the `ALLOWED_TAGS` literal's **name set**, sorted | exactly `A, B, BLOCKQUOTE, BR, CODE, EM, H1, H2, H3, I, LI, OL, P, PRE, STRONG, U, UL` — **17**, and **`SPAN` ∉ it** | the only row a `SPAN` entry cannot survive; every behavioural row would still pass (`HED-IT-5`) |
| `HED-C2` | `md-mark` over the artifact **and** the source | **0** occurrences in both | `HED-INV-1`: a rule that names the marker is the forbidden shape even when it strips rather than accepts |
| `HED-C3` | `data-mark` over the artifact **and** the source | **0** in both | the retired attribute (SPEC §9) must not reappear as a *reader* either |
| `HED-C4` | the quoted attribute literals in the emit path | only `' href="'` and `'" rel="noreferrer noopener"'` (`:173`) | `HED-INV-3`: one attribute, escaped, with a fixed `rel` |
| `HED-C5` | `DROPPED_BLOCKS`' name set | exactly `SCRIPT, STYLE, IFRAME, OBJECT` — **4** (the markdown arm's is **6**, `provident-editor-markdown/index.ts:67`, which adds `NOSCRIPT`/`TEMPLATE`) | pins R1 **and** `HED-5`'s divergence in the same read |
| `HED-C6` | `textFromHtml`'s closer list | exactly `p|div|li|h1|h2|h3|blockquote|pre` — **8** (`:201`), beside the `<br>` rule (`:202`) | pins the body derivation; **7 of the 8 are reachable**, `div` is not (`HED-N3`) |

**The artifact is the census target, not the source**: `app/runtime/modules/provident-editor-html.json` carries `version: 1.2.0` and the same 17-name
literal (`MEASURED`), so a row may read the deployed bytes — which is what a live leg would have to do anyway. **The source is the second target**, because
`HED-C2`/`HED-C3` are about *code*, not about the built string.

**And the census is a GATE on both owed units.** `HED-U1` moves a guard condition and a door token; `HED-U2` moves a map allocation (`{}` →
`Object.create(null)`). **Neither may move a row of this table**: if `HED-C1..C6` read differently after either unit, the unit has widened the allow-list
"while it was in there", which is the exact drift this table exists to catch — so both units run the census **before and after** their own green (§6.1/§6.2),
and a diff of the two readings is part of the unit's report.

## 3. The four marker-crossing paths, walked end to end

| path | The route (READ) | Where it ends |
|---|---|---|
| 1 — a **markdown document's read arm** | the stage emits `editor-read` **only** when `mode==='read' && flag==='html' && html!==''` (`provident-stage/index.ts:904`); the read arm's display is gated the same way (`:615-616`); the stand-in arm is `stage-shell-read` with `content: doc.text` (`:646`) | **this module is never called.** The answer is an **absence**, and the row (`HED-IT-1`) must assert the non-event — the sharpest form of "the marker cannot reach here" |
| 2 — the **rich route's `textToHtml` up-convert** | `routeFor` names `editor:'provident-editor-html'` and `richValue = textToHtml(doc.text)` (`:198-224`, the value at `:210`); `applyTo` takes `payload.html` (`:291`) | the `#` stands as **literal text in a `p`**; the model's *characters* are entity-escaped by the converter, so a typed `<span …>` arrives as text and the tokenizer never sees a tag. Two independent disarms, of which only the second is the allow-list (`HED-N2`) |
| 3 — `editor_html_read` on a **markdown id** | `editor_read` (`:365-372`) → `surfaceOf` (`:278-282`). A stage set shaped for the **other** editor is answered `editor-mismatch` (`:547-549`), so nothing was adopted | before any routing: the **lawful empty surface** (`html:''`, 7 members, no marker). **After a `rich` visit the id IS adopted** — with the sanitized **up-conversion** (`<p># Title</p>`) — which is `D-122`'s conversion and **not** a marker. The row asserts the **shape in both states** and the marker's absence in both (`HED-IT-3`) |
| 4 — a **laundered `editor_html_set`** payload | `:357-364` → `applyTo` → `sanitizeHtml` (`:293`) | the span's **tag is dropped** (`:164`), its `class`/`data-mark`/`contenteditable` are **impossible** (`:166-171`), the run's text **survives** (`:144-145`), and the payload is **not refused** — it is *disarmed*. The **format conversion** that remains is `D-122`, a different obligation (`HED-IT-4`'s second limb) |

**The one sentence that covers all four:** *there is no path on which this arm could ACCEPT a marker, because acceptance would require an allow-list entry
(`NEG-1`), an attribute rule (`NEG-2`) or a class arm (`NEG-3`), and none exists — so the marker either never arrives (paths 1, 3), arrives as escaped bytes
(path 2), or arrives as a tag that is dropped while its text is kept (path 4).*

## 4. What this arm does NOT protect — the honest edges

1. **`D5`/`D6` — the two adoption listeners bypass `applyTo`** (`:340-356`, `:598-611`): the blank guard sits on **one door**, and no adoption ever reaches
   it (`HED-N4`). Latent today (every emitter is this module's own halves, and `D-375` namespaces an emit to its emitter); the row that would reach it would
   have to forge this module's own event, which the namespacing makes unreachable (`HED-N9` — no row, and none is invented). **`HED-U1` neither widens nor
   narrows this:** `D5`/`D6` never called `applyTo`, so `DR-16`'s narrowing cannot make them looser than they already are.
2. **The stated-`text` adoption** (`:347`, `:605`): the body is taken from the payload's `text` when it is a string, in preference to deriving it from the
   sanitized html. Two authorities for one fact (`HED-N7`); unreachable for the same reason, recorded for the next pass.
3. **`textFromHtml` sees only sanitized html** (`:294`, `:347`, `:605` — three call sites, each `textFromHtml(clean)`), so its closer list can only ever
   fire for an **allowed** closer; `div`'s entry is dead in this module's own paths. **This is the sharpening `HED-N3` puts on `D-120`:** a block break for a
   dropped *block* element must be emitted **by the sanitizer's drop rule**, not by widening the closer list.
4. **No node test exists for this module** (`HED-N6`, `HED-9`): `MEASURED`, `0` of the `144` `*.test.ts` files under `tests/` name `provident-editor`,
   `editor-html` or `editor_html_`. The only coverage is live: **the sanitizer's `<script>` drop on the tool door is `app/scripts/verify.mjs:3836` and it runs
   on the `verify` leg** (`app/package.json:13`) — **`F-25`'s correction: this page credited it to the rich-caret leg, which it is not on**; the source arm's
   typed `<script>` is `verify-rich-caret.mjs:2101` and the tool+DOM agreement `:2148`, both on the **`verify:rich`** leg (`app/package.json:35` →
   `app/scripts/verify-rich-caret.mjs`); and **the blank rows are `:200-204` (tool door), `:207-209` (empty-over-empty), `:225-227` (stage door) — the same
   leg, in its pre-boot envelope block `:159-231`.** Two of those three blank rows are `HED-U1`'s **red set** (§6.1).
5. **It cannot authenticate its callers and does not bound the browser's own editing.** An `editor_set` from the agent is a lawful write; a paste or a devtools
   mutation can produce any DOM. The contract's answer is that the **DOM is never the truth** — the model is the sanitizer's output and the next paint
   replaces the node.

## 5. The named obligations: divergences, defects, and the row that would catch each

### 5a. Filed host defects — owners and row status (three out of v1 scope; `D-128`'s html half is **this component's**, `F-07`)

| id | What it is (owner) | Where it stands for v1 | The row that would catch it |
|---|---|---|---|
| **`D-120`** | an unknown **block** element fuses two blocks' text — no separator, no refusal, no log (`app/DEFECTS.md:8-10`; owner: **host-side, this module**, a separate unit) | DR-1/DR-9/DR-5 need no byte here; the defect predates the change and is not caused by a marker | **NO ROW EXISTS.** `MEASURED`: the three `<h4>`-family hits under `app/scripts/` are the **markdown renderer's** rows (`verify.mjs:3477-3479`), which read the markdown arm's *answer*; none drives this arm's ingress. The defect names a fixture shape; **no red set is invented here** |
| **`D-121`** | `<hr>` is deleted silently on every html ingress (`:12-14`; owner: host-side, this module) | same | **NO ROW EXISTS.** `MEASURED`: the four `<hr>` hits under `app/scripts/` are the stage's authored divider (`verify.mjs:282-283`) and the markdown renderer (`:3437`, `:3489`) |
| **`D-122`** | `editor_html_set` converts a markdown document to html in place; `corpus_set_content` stores html unsanitized; the tool announce has no `adopted` member (`:16-18`; owner: **host-side, a separate unit with its own red set**) | it is the format question, not the marker question — and `E-5` shows it needs an oracle this module cannot host (`HED-O4`) | **NO ROW EXISTS.** The closest rows (`verify.mjs:3858`, `:3865`) assert only that the two **models** do not cross. `HED-IT-4` deliberately asserts the **disarm**, not a refusal, so it cannot stand in for this row |
| **`D-125`** | the harness cannot address a block-relative caret, cannot span a marker, and seven-plus caret/ink sites count a marker's characters (`:28-30`; owner: **`BAT-`**, the harness) | it is the instrument, not this arm; the rows it blocks are component 1's `L`-class limbs | **Rows exist only as `BAT-`'s work** (and component 1's `MDL-IT-4`/`-6` `L` clauses). This arm writes none — it needs no caret and no ink |
| **`D-128`** | the surface map is a bare `{}` at `:319` and `:389`, so `documentId:'__proto__'` poisons it (`:36-45`; owner: **the defect fix unit, one line per half**) — **the html half is THIS component's and is owed as `HED-U2` (§6.2)** | **not out of scope any more for this arm:** `F-07` assigned it here, and it is a HIGH defect on the arm's highest-reach door (the agent's `editor_html_set`). What remains out of scope is the *format* question (`D-122`), not this | **`HED-IT-8`** (`D-128`'s html half): three door-observable clauses — a poisoned write followed by a read of an unset id answers the **empty record**, `__proto__` answers only what this arm stored, and `constructor`/`toString` do not answer as documents. `MDL-UT-27`/`MDL-IT-15` cover the **markdown** halves (and `F-13` records that their map-identity clause is door-unreachable — the same rule applies here, which is why this row is a **door** row) |

### 5b. Pre-existing divergences carried from the research brief (LOW), each with its owner

| id | The divergence (measured) | Owner | The row |
|---|---|---|---|
| `HED-5` | `NOSCRIPT`/`TEMPLATE` are **kept with their text** here (tag-only drop, `:164`) and **dropped with content** by the markdown arm (`provident-editor-markdown/index.ts:67`) | this module (host) — a policy alignment, not a marker matter | none (`HED-C5` pins the *census*, not the behaviour) |
| `HED-6` | `<br>`/`div` break semantics differ between the arms | this module (host) | none; `HED-N3` explains why `div`'s closer is dead here |
| `HED-7` | `<u>` is in the allow-list but **unrepresentable** in markdown, so a round trip loses it | product + component 1 | none |
| `HED-8` | the markdown **serializer** concatenates an `href` **raw** (`provident-editor-markdown/index.ts:453`, `:556`) where its renderer escapes (`:201`); this arm escapes and adds `rel` (`:173`) | **component 1** — a markdown-arm escaping defect | none. **Not fixed here**; it must not be "solved" by weakening this arm's escaping |
| `HED-9` | **three element policies, no single owner**, and **no node test** for this arm (`src/main/paste-sanitize.ts:37-50`, `:303-305` folds `span`, so the paste path cannot carry a marker either) | the coordinator (an ownership/corpus gap) + `BAT-` (node coverage) | none — see `HED-N6` |

### 5c. New open items this page mints (no ids borrowed, no ruling invented)

- **`HED-O3` — the two arms' blank-guard coverage diverged — NOW RULED AND OWED (`§11.10`/DR-16), no longer "recorded, not aligned".** This item was minted
  because the divergence had **no ruling**; it has one. `DR-16` grants the alignment **to this arm**, with the two live rows **re-shaped, not deleted**, and
  `HED-U1` (§6.1) is the unit. **What the item still carries, so the record is not tidier than the truth:** the pre-ruling text in
  `docs/L3/markdown-editor/design.md:95-100` cites *this* arm as total "for the same reason" — after `§11.10` that sentence is **false for both arms** and is
  component 1's to repair (routed, not edited here); and the **named limitation** DR-15 created is now **this arm's too** — emptying a document *from the
  rendered arm* stays impossible, and the trigger for re-scoping it is DR-15's (a discriminator between a DOM read and an operator's erase). **Owner:** this
  component as `HED-U1`; the sibling's stale sentence is the coordinator's to route.
- **`HED-O4` — the format oracle's home (D-122's fix shape) is unspecified.** `D-122`'s proposed fix ("refuse a set whose `documentId` resolves to a document
  of another format") presupposes an oracle this module cannot host (`E-5`: no data, no `requires`, the `flag` is the stage's/shell's). **`Pending
  architectural decision — no DR number exists at this head`**; the number is the coordinator's to assign, and none is invented here.
- **`HED-O5` — `HED-U1` re-answers one door's blank, and no ruling says which word the rendered door should answer.** DR-16 rules *where* the guard
  sits, not *what it says*; this page's plan keeps the arm's existing name (`blank-over-content`) and retires the door's raw-markup `unchanged` pre-check, so
  the word survives its own narrowing. **The alternative — mirror the markdown arm's door word exactly (`unchanged`, no log) — is recorded and rejected**:
  it would make the client half's repaint block (`:557-566`, D-117's fix) unreachable dead code on the one door that keeps the guard, and it would weaken the
  predicate from text-compared to markup-compared. **Not a new DR:** it is a realisation choice inside `HED-U1`, and the row (`HED-IT-9`) pins it either way.

### 5d. Dispositions of the research brief's items (`HED-1..9`, `HED-O1`, `HED-O2`)

| id | Disposition |
|---|---|
| `HED-1` | **DISCHARGED** — the premise is corrected in `interface.md` §2 and `E-1`: both arms are transparent for an unknown element; the asymmetry is *which elements are known constructs*, not the drop rule |
| `HED-2` | **ESCALATED → `D-120`** (§5a): out of v1, owner named, **no row** |
| `HED-3` | **ESCALATED → `D-121`** (§5a): out of v1, owner named, **no row** |
| `HED-4` | **ADOPTED** as `interface.md` §2's **negative decision**, now with a census (`HED-C1..C3`), a case (`HED-IT-5`) and three named refusals (`NEG-1..3`) |
| `HED-5` | **RECORDED** (§5b): owner this module, no row |
| `HED-6` | **RECORDED** (§5b) + explained by `HED-N3` |
| `HED-7` | **RECORDED** (§5b): owner product/component 1 |
| `HED-8` | **REROUTED to component 1** (§5b): a markdown-arm escaping defect; not this boundary's |
| `HED-9` | **RECORDED** (§5b) — three policies, no single owner; the **node-test absence** is `HED-N6`, and the paste policy's own `span`-fold (`paste-sanitize.ts:303-305`) is noted as a third, *harmless-to-the-marker* answer |
| `HED-O1` (record the negative decision) | **DISCHARGED HERE** — it is no longer a table cell + a SPEC sentence: it is `interface.md` §2 with `NEG-1..3`, `HED-C1..C3`, `HED-IT-5` |
| `HED-O2` (two drifted claims: SPEC `:25` read arm, `:26` one sanitizer owner) | **DISCHARGED** — `READ` `app/SPEC-markdown-live-syntax.md:25-26`: the read-arm row now states the markdown arm has no read arm, and the third row states “no single sanitizer owner” with all three sites |

## 6. The ordered landing plan — two units, each red-first, and nothing else

**The negative half of this design still lands nothing:** no allow-list byte, no node test file, no harness primitive, no sheet rule. What follows are the two
units `§11.10`/`DR-16` and `F-07` **assigned to this component**, in this order, each with its own red run before its own implementation (RCA-1), and each
reported with the **layer** it is green on (RCA-12).

### 6.1 `HED-U1` — the DR-16 narrowing (the one ruled byte change)

**Step 1 — RED, first, and on artifacts that exist today.** Re-shape the **two** live rows in `app/scripts/verify-rich-caret.mjs`'s pre-boot envelope block
(`:159-231`, before `await cdp()` at `:238`), **in place, not deleted**, then run the leg and record the failing pair:

| row | today's assertion | re-shaped to | the red direction |
|---|---|---|---|
| `:200-204` — the **tool** door (`D1`) | "REFUSED BY NAME (`blank-over-content`) and the model is intact" | **`blank.status !== 'refused'` and `after.html === ''` / `after.text === ''`** — applied, and the model is **empty** | red against today's bytes, because today the arm refuses |
| `:225-227` — the **stage** door (`D2`) | `afterBlank === 1 && named === 1` (no new announcement; one `blank-over-content` line) | **`named === 0`** with an **announcement instead** (`afterBlank === 2`; the standing value re-set announces again, `afterSame === 3`) | red against today's bytes, because today `named === 1` and `afterBlank === 1` |

**Both rows' own text must say that the refusal they used to assert is the thing `§11.10` re-ruled** — that is DR-16's explicit condition on the re-shape, and
it is also what keeps a later reader from "restoring" them. **Both rows drive the DEPLOYED artifact** (`d95Artifact` reads
`app/runtime/modules/provident-editor-html.json`, `:81`), so the red is against the shipped 1.2.0 halves and the green additionally requires `npm run modules`
**after** the source change — a step, not an afterthought. **No display is needed for this red:** the block is envelope-class.

**Step 2 — GREEN (the least bytes).** `applyTo(surfaces, payload, door)`; the guard becomes `door === 'rendered-dom' && body === '' && before.text !== ''`;
four call-site literals — `'tool'` (`:357-364`), `'stage'` (`:578-582` → `apply`, which gains the third parameter), `'rendered-dom'` (`:616-633`), `'source'`
(`:637-641`); the rendered door's redundant raw-markup pre-check (`:625-629`) is **retired** (one guard, one word, text-compared — `HED-IT-9`); the
client-half refusal block (`:557-566`) **stays** and is now reachable from `D3` only. **No word is minted**, no event, no member, no tool, no sheet. The
manifest's version comment (`:651`, which currently narrates D-95's total rule) is corrected to the door-scoped rule and the version moves — **`1.2.0` →
`1.3.0`**, because an answer's *status* changes on three doors (a behaviour change under this repo's own reading of a minor).

**Step 3 — the row this unit must AUTHOR (it is not optional): `HED-IT-9`.** No shipped row drives a blank DOM read on this arm (`interface.md` §5, `D3`), so
the door that **keeps** the guard would otherwise be pinned by nothing. Red first like the other two, and its second limb (`'<p></p>'` / `'<p><br></p>'` —
markup-non-empty, text-empty) is the clause that proves the predicate is text-compared.

**Step 4 — the census, twice.** `HED-C1..C6` read **identically before and after** (`§2`), source and artifact, and the two readings are diffed in the unit's
report. A census row that moves means the unit widened the allow-list under cover of a guard fix.

**Step 5 — the `L` limb, named and not assumed.** The three rows above are **envelope**; RCA-12 forbids reporting the unit app-green from them. The assembled
consequence — an agent's `editor_html_set({html:''})` empties a real document, the rendered surface goes blank rather than being repainted, and the shell then
saves an empty body — is an **`L` row**, and it belongs on the rich-care live block or DR-13's `verify:live-syntax` leg (not yet in `package.json`). **If that
row is not run, the unit reports envelope-green only.**

### 6.2 `HED-U2` — `D-128`'s html half (`F-07`)

**Step 1 — RED.** `HED-IT-8`'s three clauses, red-first, in the same envelope block: after `editor_html_set({documentId:'__proto__', html:'<p>poison</p>'})`,
a read of an id **nothing set** must answer the 7-member empty record — **today it answers the inherited poison** (that is the red), and
`constructor`/`toString` answer as functions rather than records.

**Step 2 — GREEN.** `var surfaces = Object.create(null);` at **`:319`** (main half) and **`:389`** (client half) — one line per half, lookup unchanged
(`surfaces[id]` with `if (held)`); no new predicate, no new word, no change to `applyTo`. **The belt-and-braces arm is recorded and NOT adopted:**
`isPrototypeKey` (`src/main/record-engine/display-shape.ts:184`, an admission filter at `display-family.ts:217`) would refuse the *named* key, which needs a
refusal word this arm's closed vocabulary does not have (`HED-IT-8`).

**Step 3 — deploy + census.** `npm run modules`, then `HED-C1..C6` again (a map allocation must not move a sanitizer byte), and both halves read the same.
**The version moves again** (`1.3.0` → `1.4.0`) with its manifest comment saying *why* — a `documentId` that used to answer a prototype now answers a record.

**Why this order:** `HED-U1` is a **ruled behaviour change** whose rows already exist and can red today; `HED-U2` is a **filed defect** whose red is equally
available but whose fix is independent. Landing `U1` first keeps the two red sets from sharing one green run — the `RCA-2` inversion this component's pages
already carry one example of.

### 6.3 What a later pass must NOT do here

1. **Not widen the allow-list** — no `SPAN`, no class pass-through, no marker-named branch, "safely" or otherwise (`NEG-1..3`, `E-1..E-3`).
2. **Not re-widen the guard.** After `HED-U1`, the three freed doors (`D1`/`D2`/`D4`) must keep applying a blank, and `D3` must keep refusing one. A pass that
   puts the guard back on four doors has **reversed DR-16**; a pass that drops it from `D3` has **deleted D-95's artefact defence** and `HED-IT-9` reds it.
3. **Not mint a word, and not let a payload name the door.** `blank-over-content` is the only blank word, and the token is a call-site literal (`HED-INV-6`).
4. **Not convert a format.** `D-122`'s symmetry (this arm refusing a markdown document's html) needs an oracle this module cannot host (`HED-O4`) and is **its
   own unit with its own red set**, owner named, out of scope here.
5. **Not repair the sibling's stale sentence** (`docs/L3/markdown-editor/design.md:95-100` citing this arm as total): that file is component 1's; it is routed,
   not edited from here.

## 7. Findings this design pass produced (all routed up, none patched)

- **`HED-N1` — the first crossing path is a NON-EVENT, and a row must assert the absence.** The stage's read emit is gated on `flag === 'html'`
  (`provident-stage/index.ts:904`), so a markdown document's read arm is the stage's own `content: doc.text` node (`:646`). A pass that writes "the html arm
  sanitizes the markdown read arm" has written a path that does not run; the correct row asserts **nothing was emitted** (`HED-IT-1`).
- **`HED-N2` — the up-convert path cannot prove the allow-list negative.** `textToHtml` escapes before `sanitizeHtml` ever sees the value, so a green on the
  rich route is a green on the converter (`HED-IT-2`); the allow-list is exercised only by a **direct** html payload (`HED-IT-4`) and by the census
  (`HED-IT-5`).
- **`HED-N3` — `textFromHtml` only ever receives sanitized html** (`:294`, `:347`, `:605`), so its closer list can fire only for an allowed closer and its
  `div` entry is unreachable. **`D-120`'s block break must therefore be emitted by the sanitizer's drop rule**; widening the closer list alone cannot fix
  it. Recorded to sharpen that defect's fix shape — not fixed, not re-scoped.
- **`HED-N4` — the blank guard is door-scoped and never reached by the adoptions** (`D5`/`D6`, `:340-356`/`:598-611`). Latent; recorded with the reason it is
  latent (the emitter namespace), and with **no row** — a row would test the fake. **`HED-U1` does not narrow this hole further:** `D5`/`D6` never called
  `applyTo`, so they never had the guard, and a blank adopted through them is still lawful (a mirror of an emitter that already applied a lawful blank).
- **`HED-N5` — the two arms' blank coverage diverged; `§11.10`/DR-16 now RULES the alignment to this arm, and it is owed as `HED-U1`.** The divergence was
  user-visible (an agent could empty a markdown document by tool and could not empty an html one); that is why it was recorded with an owner rather than
  quietly levelled — and the owner was the coordinator, who took it to a ruling instead of letting a subagent pick an answer. **This finding is CLOSED as a
  finding and OPEN as a unit** (`HED-U1`, §6.1, red set named).
- **`HED-N6` — this module has no node test at all** (`MEASURED`: 0 of 144 files under `tests/` name it). Every claim in this page's §2 is therefore a
  **byte read**, not a green, and the census row `HED-IT-5` would be the module's **first** node-layer tooth. Owner: `BAT-` + the coordinator (`HED-9`).
  **`HED-U1` does not discharge this** — its rows live in a battery script's pre-boot block, not in `tests/`.
- **`HED-N7` — the stated-`text` adoption is a second authority for the body** (`:347`, `:605`): `answerOf` advertises `sanitized:true` for the **html**, while
  the `text` member may be whatever the emitter stated. Unreachable today for the same namespacing reason as `HED-N4`; recorded, no row.
- **`HED-N8` — `HED-IT-4`'s second limb belongs to `D-122`, and a row that "fixes" it by refusing the set would red `HED-IT-4`'s own no-refusal clause.**
  The disarm and the format oracle are two obligations on two units (`HED-O4`).
- **`HED-N9` — `HED-IT-7` pins the door-scoped guard in both directions**, and the `D5`/`D6` hole is given **no** row, deliberately (§4.1). **`F-01`'s lesson,
  recorded because it is this page's own mistake:** the pre-ruling `HED-IT-7` asserted the total guard and would have **red the correct implementation** —
  a row that pins a *behaviour a ruling is about to change* is worse than no row, because it looks like a defence of the contract.
- **`HED-N10` (new at this amendment) — `D-128`'s html half was owned by nobody and is now `HED-U2`** (`F-07`): the map is a bare `{}` at `:319`/`:389`, and
  it is reachable from the **agent door** — the highest-reach door in this module. The row must be a **door** row (`HED-IT-8`), because the fix's internal
  property (`Object.getPrototypeOf(surfaces) === null`) is **not observable from any door** — the reachability trap `F-13` found in component 1's leg.

**Verdict:** **five** edits refused with their citations and **one granted by ruling** (`E-6'` → `HED-U1`, with its ordered plan and its two-row red set §6.1);
six census rows that make the negative decision falsifiable **and that must read identically before and after both owed units**; the crossing paths each ending
in an absence or a disarm; the filed host defects with their owners and **`NO ROW EXISTS` recorded where that is the truth** — **except `D-128`'s html half,
which is now this component's (`HED-U2`, `HED-IT-8`)**; the carried divergences re-homed to the arm that owns each; and three open items (`HED-O3` **ruled and
owed**, `HED-O4` the format-oracle home — *no DR number invented* — and `HED-O5`, the realisation choice inside `HED-U1`). **The allow-list does not move;
the guard narrows; two units are owed. No byte was written, no test was authored, and nothing was run.**
