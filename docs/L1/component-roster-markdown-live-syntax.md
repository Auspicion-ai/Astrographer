# Component roster — live markdown syntax (L1 coordinator, `2026-12-22`)

**Scope:** the live-syntax change ruled in `app/SPEC-markdown-live-syntax.md` §9. Published **before** any component work, per the
design-phase skill's per-component rule. Nothing is implemented until each component's design is authored, reviewed, and frozen.

**State `2026-12-22`:** all four research briefs returned, the architect ruled **six** restatements (`app/SPEC-markdown-live-syntax.md` §11.1–§11.6,
then §11.7 / §11.8 / §11.10), and **all four component designs have LANDED** — wave 1 (`markdown-editor`, `stage-surface`), then wave 2
(`html-editor` boundary record, `batteries`). **The corpus now awaits the independent adversarial review that must precede the freeze.** The one thing
the design phase could NOT rescue is DR-8: **blocked on the foundation** (`FR-29`), so v1 ships without Backspace-at-marker and without a
composition gate by ruling.

## Settled rulings the component agents must NOT reopen

| DR | ruling |
|---|---|
| DR-1 | the marker is **editable text**; the text is the writer for BLOCK prefixes; the serializer emits a heading's block text verbatim and re-derives only INLINE constructs; deleting the marker reverts the block to `<p>` |
| DR-1 corollary | the blank predicate is **marker-blind** (a block whose only content is a marker run is empty) |
| DR-2 | **no DOM replace** — a **surgical block retag** (build the new element, move the existing children, swap in place); `Enter` out of v1. **Site AMENDED §11.1: the PAINT PATH (`apply`/`paintRendered`), and the retag's output must be byte-equal to `renderMarkdown(model)`** |
| DR-3 | the caret **stays where the operator typed** (nodes are moved, not replaced); mid-block triggers in scope; source ranges are v2-only |
| DR-4 | v1 = headings `#`…`######` only; lists/quote/fences/inline markers are v2 |
| DR-5 | exact `serialize(render(md)) === md` over a **canonical corpus with a named normalisation set** (trailing spaces, paragraph line-join, fence language) **+ two named exclusions** (`***`/`___`→`---`, `*`/`+`→`-`); blank predicate **marker-blind, on the RENDERED-DOM door only** (DR-15 §11.8 — it is a DOM-read artefact defence, so the source arm and the tool door may empty a document); **`editor_set({html})` refused `html-not-accepted`**. **Addendum RULED §11.2: a marker run is NOT a heading until non-whitespace text follows it, and a marker-only block KEEPS its text** |
| DR-6 | no paste path in v1; paste is a future feature (an **accepted exception**, SPEC §10.6) |
| DR-7 | a named ceiling + `live-disabled` (operator-visible, never a hang); serializer hoists land **before** the live arm; measure the baseline first. *(the **reporting home** is open — SPEC §10.5, DR-11)* |
| DR-8 | **BLOCKED ON THE FOUNDATION `2026-12-22` (§11.3)**: the ruled home cannot see the event, so `FR-29` is filed and the two rules **wait for it**. v1 adds **no** key/composition listener; Backspace-at-marker is **out of v1** (deleting the run by hand still reverts the block), and the composition gate is an **accepted hazard** in `docs/pending.md` |
| DR-9 | the marker's faded rule lives in **component #1's** sheet (`.md-doc`), not the stage's — the stage sheet states it never styles the document (`provident-stage/index.ts:1274-1278`); the ruled marker is real text, so no `::before` (SPEC §10.5) |
| DR-11 | **RULED §11.6 (coordinator integration):** the editor MEASURES the ceiling, the stage RENDERS it — one **additive** `live: 'on' \| 'disabled'` member on the existing `editor-changed`, carried into the receipt and its de-dupe key; absent reads as `on` |
| DR-12 | **RULED §11.4:** a harness-placed selection is admissible as a **precondition**; a row claims *"the caret stayed where it was put"*, never *"where the operator typed"*, and a caret-survival row still needs a real keystroke after the placement |
| DR-13 | **RULED §11.5:** the live-syntax rows run on their **own bounded leg** `verify:live-syntax`, never on `verify:rich` |
| DR-14 | **RULED §11.7:** the stage may paint on a `live` edge, **only on the crossing INTO `disabled`**; the word reaches the receipt and `stage_read` on every report regardless; the cost (caret re-placed, selection range lost, undo stack not crossed) is stated |
| DR-15 | **RULED §11.8:** the blank guard is a **DOM-read artefact defence** and lives on the **rendered-DOM door only** — the source arm and the tool door may empty a document; emptying from the rendered arm stays impossible and is a **named limitation with a trigger** |
| DR-16 | **RULED §11.10:** the **html arm's** blank guard narrows to DR-15's shape — the tool, source and stage doors may empty an html document; the live row `verify-rich-caret.mjs:200-204` is **re-shaped** (refusal → applied-empty) **and so is `:225-227`** (the stage-door `blank-over-content` log line, which under DR-16 must be **0**). One principle, two arms |

## Components

| # | component | boundary (one L2) | owns | provides → consumes | wave | prefix | research |
|---|---|---|---|---|---|---|---|
| 1 | **`markdown-editor`** (new L2) | `provident-editor-markdown` | the renderer, the serializer (text-first blocks), the retag, the marker span + sheet rule, caret helpers, `editor_set`/`editor_read`, the ceiling measurement (`live`) — **no key/composition listener** (DR-8 blocked) | provides: the surface contract — **marker handle `[id="editor-md-surface"] .md-mark`, real text, no `data-mark`**; the byte-equal retag; `live?: 'on'\|'disabled'` (derived from the model text, code units) → consumes: the stage's authored surface ids | **1** | `MDL-` | **research returned; DESIGN LANDED `2026-12-22`** — 5 files, `MDL-IT-1..16`, `MDL-UT` **28 WRITTEN rows**: `1..27` + `31` ⟨CORRECTED `2026-12-23`: this cell read `MDL-UT-1..31`, which implies 31 written rows — `UT-28`/`UT-29`/`UT-30` stay **RECOMMENDED, not written** (`design.md` §8), and `UT-31` was added by the `2026-12-22` fix pass⟩, `MDL-AV-1..9` (+ the `MDL-AV-R*` review ids), `MDL-N1..N21`; **`D-117`/`D-127`/`D-128`'s markdown half SHIPPED `2026-12-23` (Unit 0, envelope-class)** |
| 2 | **`stage-surface`** (new L2) | `provident-stage` | the authored `editor-md-surface` node, `surfaceMode`, the delivery/apply turn, the sheet, the operator status line, the `live` receiving half | provides: the apply turn, the receipt + its de-dupe key, the `live` adoption rule → consumes: the marker handle (as a **negative** census only) and the `live` member from #1 | **1** | `STG-` | **research returned; DESIGN LANDED `2026-12-22`** — 5 files, `STG-IT-01..20`, `STG-UT-01..18`, `STG-AV-01..07`, `STG-F1`/`F2` |
| 3 | **`html-editor`** (bounded, existing module) | `provident-editor-html` | its sanitizer allow-list, and — ruled at DR-16 — the **narrowing of its blank guard** to the rendered-DOM door | provides: the allow-list verdict + the negative census → consumes: #1's marker shape (as an ABSENCE only) | **2** | `HED-` | **returned; DESIGN LANDED `2026-12-22`** — 4 files, `HED-IT-1..9` ⟨CORRECTED `2026-12-23`: this cell read `1..7`; the `2026-12-22` fix pass added **`HED-IT-8`** (`D-128`'s html half, three door-observable clauses) and **`HED-IT-9`**, as row 179 below already records⟩, `HED-C1..C6`, `HED-AV-1..7`; omissions justified (no unit ⇒ no unit-test file). **`HED-U1`/`HED-U2` are OWED and unstarted** |
| 4 | **`batteries`** (bounded harness component) | `app/scripts/verify*.mjs` + `app/scripts/lib.mjs` + `gate.sh` + `battery-run.mjs` | the CDP primitives (`cdpSession`, `typeChars`, `caretAt`, `markerRangeOf`, `textProjectionOf`, `typingCostOf`, `imeProbe`), the leg, the row manifest | provides: the verification seam → consumes: #1's and #2's contracts | **2** | `BAT-` | **returned; DESIGN LANDED `2026-12-22`** — 5 files, `BAT-IT-01..12`, `BAT-UT-01..12`, `BAT-AV-1..9`, `BAT-N1..N15`, a **37-row manifest** (13 product / 11 harness / 1 teardown / 12 primitive; 11 RUN, 2 PARKED) |

**Waves:** wave 1 = components 1 and 2 (their only coupling is the *surface contract*, published by #1). Wave 2 = #3 and #4, which
consume wave 1's contracts. **No downstream component authors against an unpublished upstream interface.** Research ran for all four in
parallel (reading is harmless); **design** waits for the wave.

## Host defects to land before the live arm (no ruling needed, not a component)

- **D-117** — the markdown arm's blank guard refuses **without repainting** (the html arm repaints and logs).
- the `ctrl+b/i` chord discards `execCommand`'s return and re-bases nothing (pre-command offset reused after the render) — **D-127**.
- **D-123** — the rich leg's `send` swallows CDP errors (**five legs share the shape**, `BAT-N1`); **D-125** — its caret/ink arithmetic counts marker
  characters (**ten** sites) and it has no block-relative caret placer. Both land before any marker row can run.
- **D-128** — both editors hold their records in a bare `{}` (`__proto__` poisons them). **The markdown half is component 1's; the html half is
  component 3's**, and it is the one reason the html component's "no byte changes" claim is **false**: its plan owes the two sites
  (`provident-editor-html/index.ts:319`, `:389`) plus a door row (`HED-IT-8`). Found by the wave-2 review (`F-07`).

All four belong to component #1's or #4's implementation plan but are **defect fixes**, not design changes. ⟨**`2026-12-23` (Unit 0): the first three are now PART-DONE** — D-117 and D-127 are FIXED in `provident-editor-markdown` (envelope-class, no live row), D-128 is fixed **for the markdown module only** (the html half is component 3's `HED-U2`), and a fourth defect was filed by that unit's adversarial review — **D-129**, the serializer never decodes entities (OPEN). D-123/D-125 are **still unfixed** and gate the live rows.⟩

## Cross-component facts the coordinator pinned (both wave-1 designs consume these)

| fact | value |
|---|---|
| the marker's published handle | `[id="editor-md-surface"] .md-mark` — **real text**, no `data-mark`, no `contenteditable="false"`, no `::before` (DR-1/DR-9). SPEC §6's `data-mark`/`marker-mismatch` seams are marked **STALE** there |
| the `live` member | `live?: 'on' \| 'disabled'`, **derived at emit time from the model text** (code units, `LIVE_MAX_DOCUMENT_UNITS = 262144`), on **every** `editor-changed` report; **absent reads `on`**; carried into the receipt and the de-dupe key; the stage renders it and **never re-derives the ceiling** |
| the retag's acceptance | after a retag, `surface.innerHTML` is **byte-equal** to `renderMarkdown(model)`, else the editor falls back to `reconcileSurface` (`MDL-INV-3`); the stage's half is the negative — no DOM write, no suppression |
| the attack-vector registry | **does not exist** under `docs/L1` — precisely: **0 bare/global ids**; every `AV-` hit is a local `MDL-AV`/`STG-AV`/`BAT-AV`/`HED-AV`, and there is **no `ATK-E2E` battery register** (the naive `grep 'AV-[0-9]'` returns the corpus's own local ids, which is why the GAP declaration is stated in these terms). All components use **local** ids (`MDL-AV-n`, `STG-AV-n`) marked `UNMAPPED — GAP`. This is a **gap in the design corpus**, recorded here and in `docs/pending.md`; no id was invented |
| the new host defect the designs produced | **D-128** — both editors hold their records in a bare `{}`, so `documentId: '__proto__'` poisons the map and every later unknown id reads an inherited record (`MDL-N16`) |

## Findings index (each component's return, at its own prefix)

**`MDL-` (`provident-editor-markdown`)**

| id | sev | finding |
|---|---|---|
| MDL-T1 | HIGH | D-117, as filed — the blank guard answers an unnamed `unchanged`, logs and paints nothing |
| MDL-T2 | HIGH | the `ctrl+b/i` chord: `execCommand`'s return discarded, `keep` reused after the re-render (now **D-127**) |
| MDL-T3 | MED | the serializer's cost: `toLowerCase` **inside** the token loop (O(n²) with many dropped openers), per-line `new RegExp`, and **two `serializeHtml` calls per keystroke** (`:961` and `:966`) |
| MDL-T4 | MED | `textToHtml`'s up-convert means the **rich** arm shows a plain `#` while the markdown arm fades it — a product inconsistency, parked with the v2 trigger (SPEC §10.4/DR-6) |
| MDL-T5 | LOW | the marker span is invisible to the sibling's allow-list — consumed by `HED-`, no action here |
| MDL-Q1..Q8 | — | the eight questions that became SPEC §10.2/10.3/10.4 (DR-8 home, trigger site, exactness domain, marker-only block, composition channel, span survival, ancestry veto, element-level selection) |

**`STG-` (`provident-stage`)**

| id | sev | finding |
|---|---|---|
| STG-mech | **BLOCKER on DR-8** | an authored handler def receives `(ctx)` only — no event, no predicate, no `preventDefault` (`handlers.js:48-63`, `renderer.js:8918-8928`, `handlers.md:11-18`). The ruled home cannot hold the ruled rules |
| STG-6 | MED | a **name collision** on `editor-md-set` from another module leaves the stage's authored handler **inert** (logged, `renderer.js:26857-26866`) — the surface silently stops taking edits; the design must not create it |
| STG-7 | LOW | `restoreUntil` is set (`stage:983`) and never zeroed — time-bounded today, a latent trap |
| STG-8 | MED | **double-drive hazard:** `deliver()` runs on every settle, so a retag whose DOM is not byte-equal to `renderMarkdown(model)` is clobbered by the next `editor-set` (`paintRendered:859`, `reconcileSurface:649`) — **the retag's output shape is a hard contract on #1** |
| STG-9 | MED | the corpus echo race: if the shell's `corpus-changed` beats the stage's adoption, the body-differs branch repaints (`:1072-1079`) — closed today only by the equality guard, which is why DR-5's exactness is load-bearing |

**`HED-` (`provident-editor-html`)**

| id | sev | finding |
|---|---|---|
| HED-1 | LOW | the premise needed correcting: **both** arms are transparent for an unknown element; the asymmetry is which elements are *known constructs*, not the drop rule |
| HED-2 | MED | `H4`–`H6` (and any non-allowed **block**) **fuses two blocks' text** with no refusal and no log (now **D-120**) |
| HED-3 | MED | `<hr>` is **deleted silently** on every html ingress, so a `---` is lost across an html round trip (now **D-121**) |
| HED-4 | — (decision) | **the marker must never reach the html arm**, and the allow-list must **NOT** grow `SPAN`/`md-mark`/`data-mark` — recorded as the negative decision |
| HED-5..8 | LOW | `NOSCRIPT`/`TEMPLATE` kept by the "sanitizer" but dropped by the markdown arm; `<br>`/`div` break-semantics divergence; `<u>` kept but unrepresentable; the markdown serializer copies `href` **unescaped** where the sanitizer escapes + adds `rel` |
| HED-9 | LOW | **three element policies, no single sanitizer owner**, and **no node test at all** for the html arm (now **D-125**) |
| HED-VERDICT | — | **no change is needed in the html arm for v1**; the marker is disarmed on every path that could carry it (format-gated, `textToHtml`-escaped, or `SPAN`-stripped) |
| HED-O1 | — | record the negative decision (the allow-list must not grow) — **done**: this table + SPEC §10.1 |
| HED-O2 | — | the two drifted claims (`SPEC:25` read arm, `SPEC:26` one sanitizer owner) — **fixed in SPEC §2** |

**`BAT-` (`app/scripts/verify*.mjs`)**

| id | sev | finding |
|---|---|---|
| BAT-F0 | LOW | the roster's `scripts/lib.mjs` was a phantom path — **fixed** (it is `app/scripts/lib.mjs`) |
| BAT-F1 | **HIGH** | `verify-rich-caret.send` never inspects `msg.error`, so an unsupported method reads as `undefined` — the first primitive the unit adds is exactly the kind a protocol can refuse (now **D-123**) |
| BAT-F2 | MED | the `0.4.3` `event.buttons` fix never reached this leg: 51 pointer dispatches, **0** bitmasks (now **D-124**) |
| BAT-F3 | MED | `capabilityViolation` is imported and **never called** on the leg the UI rows live in (now **D-124**) |
| BAT-F4 | MED | two legs duplicate or skip the `stopApp` teardown and hand-roll `process.exit` (now **D-124**) |
| BAT-F5 | MED | seven-plus caret/offset sites count a **marker's** characters (now **D-125**) |
| BAT-F6 | MED | no primitive can address a **block-relative** caret offset, and none can make a range **span** a marker — the Backspace and chord-across-marker rows are unwritable (now **D-125**) |
| BAT-F7 | LOW | the repaint row's "replace" is a **synthetic** dispatch — the live arm must not rest a caret-survives-a-retag claim on it |
| BAT-F8 | LOW | no per-character typing primitive and no in-battery timing helper, so DR-7's "measure the baseline first" has no instrument |
| BAT-absent | — | **`Enter` has never been pressed, `ctrl+z` has never been dispatched, `Input.imeSetComposition` has never been invoked, no paste event exists, and no composition event is dispatched anywhere** |
| BAT-N16/N17/N18 | — | from the review fix pass: **N16** the node-identity limb of row 4 was withdrawn (the DOM clamps live ranges — `§11.11(a)`); **N17** the owner's `Object.getPrototypeOf(surfaces) === null` clause is unreachable from any door, so the leg asserts only the door-observable half and **reports** the divergence; **N18** the `E`/app class overrides for `MDL-IT-1/-15` are **reported**, not re-marked |

## Corrections this roster owes its own earlier text (made `2026-12-22`, kept visible)

1. `scripts/lib.mjs` → **`app/scripts/lib.mjs`** (BAT-F0; phantom path in the first publication).
2. `blank-over-content` was listed as component #1's refusal word. **It is not**: the markdown module has no such word (it answers an
   unnamed `unchanged`), which *is* D-117. The word is the **html** arm's (`provident-editor-html/index.ts:306`).
3. `SPAN` was listed as an allow-list divergence. **Withdrawn**: both arms are transparent for `span`
   (`provident-editor-html/index.ts:150-164` vs `provident-editor-markdown/index.ts:573`). No row asserts a span in either arm.
4. The roster's statement that the two `ctrl+b/i` defects (D-117 and the stale offset) need "no ruling" holds, but the chord's **home**
   does not: DR-8's suspension moves the raw listeners into component #1 (SPEC §10.2), so the chord and the new keys land in one place.

## Delegation map (recorded)

| component | phase | agent | output | wave |
|---|---|---|---|---|
| `markdown-editor` | research (read-only) | **returned `2026-12-22`** | construct table, retag surface, row impact, 5 threats, 8 questions | 1 |
| `stage-surface` | research (read-only) | **returned `2026-12-22`** | surface inventory, handler-mechanism verdict (BLOCKER on DR-8), apply-turn map, 4 questions | 1 |
| `html-editor` | research (read-only) | **returned `2026-12-22`** | allow-list table, asymmetry, marker-crossing paths, verdict = **no v1 change** | 2 |
| `batteries` | research (read-only) | **returned `2026-12-22`** | primitive table, selection verdict, gate checklist, 12-row feasibility | 2 |
| `markdown-editor` | design/planning | **RETURNED `2026-12-22`** — 5 files: `docs/L2/markdown-editor/{interface,integration-cases}.md` + `docs/L3/markdown-editor/{design,unit-tests,attack-surface}.md` | the surface contract (marker handle, byte-equal retag, `live`), the corpus, the AV list | 1 |
| `stage-surface` | design/planning | **RETURNED `2026-12-22`** — 5 files: `docs/L2/stage-surface/{interface,integration-cases}.md` + `docs/L3/stage-surface/{design,unit-tests,attack-surface}.md` | the apply turn, the `live` receiving half, the de-dupe key | 1 |
| `html-editor` | design/planning | **RETURNED `2026-12-22`** — `docs/L2/html-editor/{interface,integration-cases}.md` + `docs/L3/html-editor/{design,attack-surface}.md` | the negative decision, the negative census, the four crossing paths | 2 |
| `batteries` | design/planning | **RETURNED `2026-12-22`** — `docs/L2/batteries/{interface,integration-cases}.md` + `docs/L3/batteries/{design,unit-tests,attack-surface}.md` | the primitives, the leg, the row manifest, the three defect fixes red-first | 2 |
| the corpus | **independent adversarial review** | **DISPATCHED `2026-12-22`** — two read-only reviewers, authors excluded | findings → triage → the freeze | — |

One author per component; the author is never that component's reviewer.

## Coordinator reconciliations `2026-12-22` (applied by me, after the four designs landed)

| # | what | why |
|---|---|---|
| 1 | **DR-16 (§11.10): the html arm's blank guard narrows to DR-15's shape** — the tool, source and stage doors may empty an html document; the live row `verify-rich-caret.mjs:200-204` is **re-shaped** from "refused by name" to "applied, model empty" | the `html-editor` boundary record found the divergence (`HED-O3`): the same act answered two ways across the arms. One principle, two arms |
| 2 | the pinned row's real range is **`verify.mjs:2344-2345`**, not `:2343-2344` (`BAT-N3`) — corrected in the SPEC, `MDL-`'s interface and its cases | `:2343` is the preceding check; a citation naming the wrong line sends the implementer to the wrong row |
| 3 | the `docs/pending.md` token `LIVE-SYNTAX-COMPOSITION-GATE-BLOCKED-ON-FR-29` **now exists** in that file (`BAT-N9`: four citers, zero targets) | a citation with no target is the drift class the archival loop exists to catch |
| 4 | **D-123's scope is five legs, not one** (`BAT-N1`); **D-124**'s "saved by the `--profile` kill" corrected — it saves the next leg after a **hang**, not after a clean exit (`BAT-N12`); **D-125**'s census is **ten** sites, not "seven-plus" (`BAT-F5`) | three of my own entries were narrower than the measurement |
| 5 | `MDL-IT-4`'s prose corrected (the caret sits **between the run and `Title`**, not after `Title` — `BAT-N8`); `STG-IT-18` realised through **one tool-door set** (`BAT-N11`); `MDL-INV-3`'s **live oracle is the delivery pair** (`BAT-N10`) | cross-component reconciliations: a row's steps and its prose must describe the same act |
| 6 | **gate sequencing (RULED after the wave-2 review's `F-08`):** the `verify:live-syntax` leg is **runnable by name** (`npm run verify:live-syntax`) from the unit that authors its primitives, but its **`gate.sh` line lands with the unit that turns its rows green** — never earlier. `gate.sh`'s `want()` has **no** "declared but not default" state (`:76-82`: every leg in the file is default when none is named), so a line added early makes **every** full gate run red for the whole interval — the ignored-always-red-gate hazard by another name | an empty leg that runs is a green with no subject; a leg that reds because its rows are unwritten is noise |
| 7 | **the DR-16 unit is assigned to `html-editor`** with **both** re-shaped rows named (`verify-rich-caret.mjs:200-204` **and** `:225-227`), and that component's "no byte changes / no unit" rationale is **superseded for those rows** (`F-02`) | a ruled change with no owning unit and no red set is the `RCA-1` inversion the process forbids |

## Open items the designs could not settle (owners named, no id invented)

| item | state | owner |
|---|---|---|
| `HED-O4` — the **format oracle's home** for `D-122`'s fix (may a set target a document of another format?) | open, **no DR number assigned** | coordinator, at that unit's design |
| the **global `AV-xx`/`ATK-E2E` registry** | does not exist; every component uses local ids, `UNMAPPED — GAP` | L1 (this layer), `docs/pending.md` |
| the **rendered arm cannot erase** (DR-15's named limitation) | recorded with its trigger | architect, when a discriminator exists |
| **Backspace-at-marker** and the **composition gate** | blocked on `FR-29` (D-126) | foundation |
| **`MDL-N21`** — does the browser's undo stack survive a **surgical** block swap? **Unverified.** The harness's answer is to **fail by name** (`undo-stack-absent`) rather than assert either way — so the *measurement* is still owed and no claim may be made | open (a named non-claim) | the live pass |
| **`HED-U1`** (the DR-16 narrowing) and **`HED-U2`** (D-128's html half) | **units named, red sets written, no byte changed** | `html-editor` |

## Review fix passes `2026-12-22` (the triage's execution, component by component)

| component | state | what the pass changed |
|---|---|---|
| `html-editor` (`HED-`) | **LANDED, verified by the coordinator** | `E-6` **granted as `E-6'`** (the allow-list does not move; the **guard** narrows), a door→token table (`tool`/`stage`/**`rendered-dom`**/`source`, the token a **call-site literal, never a payload member**), both pinned rows re-shaped (`:200-204`, `:225-227`), `HED-U1`/`HED-U2` named with red sets, `HED-IT-6(d)` split by door, `HED-IT-6(e)` corrected to `unchanged`, and the **stale leg name `verify:rich-caret`** (which does not exist — it is `verify:rich`, `package.json:35`) fixed throughout |
| `markdown-editor` (`MDL-`) | **LANDED** | the **Blocker fixed**: `MDL-INV-5` rewritten as **save → surgery → restore** (the "caret is free" premise withdrawn, `§11.11(a)`), `MDL-IT-6`'s node-identity clause deleted, undo across the surgery **refused to claim**; `HEADING_BREAK` → a **run test** `^#{1,6}([ \t]|$)`; the residue sweep moved to a **`paintRendered` pre-step** (new `MDL-UT-31`); the corpus gains **NORMALISED-4** (interior folding) per `§11.11(b)`; `MDL-UT-2`'s `&nbsp;`/`get_rendered_html` overclaim corrected; `MDL-BOUND-2` truncated to the first candidate; `MDL-N1`/`MDL-N17` disambiguated; D-117 citations repointed to `app/DEFECTS.md:53-62`; new finding `MDL-N21` (the undo measurement) |
| `stage-surface` (`STG-`) | **LANDED** | the High fixed: **`reportReceipt()`** (deliver's receipt half, lifted — one emitter, one key, authors nothing) is called on a **word change**, so §11.7's "every report" is finally true; the key resets on *text moved **or** word changed*; the row gained mutant `m8` because **it could not fail before**. The crossing paint is now armed **only while the rendered arm is displayed** (`livePaintArmed`), and the rendered arm's **scroll is 0 by construction** so its reading position is not restored (accepted, no new wire member; §11.7 annotated). `STG-IT-13` demoted to the negative it can prove (`MDL-IT-6` owns the positive); `STG-UT-16` gained a positive control; `STG-IT-20` asserts the lag; `STG-UT-18` added; the two requirements on component 1 recorded as **OWED** |
| `batteries` (`BAT-`) | **LANDED** | row 8's inverted limb replaced by the stage's **reader rule** (deleted/`null` reads `on`, hostile value keeps the standing word); row 9 restored the below-ceiling precondition **verbatim**; **D-124(a) recorded out of scope, unfixed, inheritor named**; the spanning-range limb **deferred with its rows**; the leg's sequencing ruled (runnable by name from U-BAT-3, `gate.sh` line only in U-BAT-4); the red sets moved onto artifacts **that exist today**; `cdpSession` widened to `{…, dispatch, refusals}`; `BAT-EXIT-1` named; the composition carve-out stated in both pages; and **37 rows** declared (13 product / 11 harness / 1 teardown / 12 primitive) |

**Both landed passes raised and stated their ceilings** (`MDL`: 215→245, 250→290, 400→480, 180→190, 110→115; `HED`: stated in its own headers), and **no case id was renamed** — the only new ids are `MDL-UT-31`, `HED-IT-8`, `HED-IT-9` and `MDL-N21`.

## Implementation fix passes (per unit, after the freeze)

| unit | state | what the pass changed | rows | layer |
|---|---|---|---|---|
| **Unit 0** — the host defect fixes in `provident-editor-markdown` ⟨ADDED `2026-12-23` (the item-10d documentation review)⟩ | **LANDED, ENVELOPE-CLASS** ⟨**CORRECTED `2026-12-25` (the session handover pass): this cell read *"UNCOMMITTED"*, which was true when the item-10d review wrote it and is false at this head — Unit 0 landed in `a591520` + `98508ca`, both `2026-12-23`**⟩ | **`D-128`** — `Object.create(null)` in **both** markdown halves (`:699`, `:769`; the html halves `:319`/`:389` are `HED-U2`'s and untouched). **`D-117`** — the guard is **named** (`blank-over-content`), **marker-blind** (`isBlankDocument`: trim → strip `MARKER_RUN` → trim), **the rendered door's alone** (the source/tool/stage/mirror doors still empty), and it **repaints** `paintNow(standing, standing.caret)` with **one** log line in §7's grammar carrying the model's **length** only. **`D-127`** — the chord consumes `execCommand`'s answer (a `false` **or a throw** ⇒ one `chord-noop` line, no serialize/apply/paint), reads collapsed-ness **before** the command, and re-bases in **model space** via the new **`modelCaretOf`** (`:657-670`, clamped to `[0, text.length]`). **`D-129` FILED** (the serializer never decodes entities — OPEN, owner the serializer/exactness unit). **The design's §6.2 arithmetic premise was WRONG and is superseded by measurement** (`MDL-UT-24/b1..b3`); **`MDL-N9` WITHDRAWN** (`plainTextFromHtml` is `modelCaretOf`'s alignment source, so it cannot be deleted) | **`MDL-UT-27/e1..e6`, `c1..c4`** · **`MDL-UT-13/r1..r5`, `r6a`, `r6b`** · **`MDL-UT-10/m1..m8`** · **`MDL-UT-24/a1..a5`, `b1..b4`** · **`MDL-IT-8/d1..d4`** · **`MDL-U0-6/a`, `/b`** — **42 checks, 42 PASS, 0 FAIL** (`scripts/verify-editor-defects-unit.mjs`; the earlier `41/1` reading is kept in `docs/next-steps.md`'s DONE row, its one red being the deployed-copy row before the deploy was re-run) | **envelope only** — no live row for any of the three; the full gate's `verify`/`rich`/`template`/`check` FAILs are recorded **with their load caveat** and the `verify`/`rich` re-runs were still in flight at the review's reading |

| **DR-8 — the two key rules, as AUTHORED DEFS** ⟨**ADDED `2026-12-25` (the session handover pass): this row was MISSING — the unit shipped on `2026-12-24` and the table still ended at Unit 0**⟩ | **SHIPPED — APP/ASSEMBLED rows GREEN ×3, plus the independent review's three Highs fixed (`d12d9c8`); the real-OS-IME limb is the ONE remaining PARK** | the ruled scope and nothing else: **no** marker renderer/serializer, **no** `live` member, **no** bridge, **no raw listener**. The rules are `handlers[]` defs on the stage's `editor-md-surface` — **three defs for two rules** (`editor-md-marker-backspace`/`keydown`, and `editor-md-composition` bound TWICE, because a def binds ONE event name and the DOM delivers a composition as a PAIR) — with the bodies as two named actions in `provident-editor-markdown` (`editor-md-marker-backspace`, `editor-md-composition`) plus the `input` gate and the paint-path guard; manifests **additive** (module `1.1.1` → **`1.2.0`**, stage `1.4.0` → **`1.5.0`**). **The review's `HB-1`**: the BARE-TEXT-NODE swallow (a new document's first characters are a bare text child, so Backspace cancelled and deleted nothing) — filed **`D-134`** and fixed **mutate-then-cancel**; **`HB-2`**: the two POSITIVE CONTROLS the six DR-8 rows lacked | **6 rows red first** (`A1.1`, `R1a`, `R1b`, `A1.2`, `A5`, `R2`) → **6 green three times**; the leg's claim set is now **14 checks** (the six + `HB-1a`/`HB-1b`/`HB-2a`/`HB-2b`) | **APP / assembled** — the app the leg spawns, real CDP presses, the model read back over HTTP; **nothing here is envelope-green.** The leg is **IN THE GATE** (`gate.sh:116`, the `600` s group, override `GATE_TIMEOUT_LIVE_SYNTAX_GATE`) with three proofs; its 21 rows are **7 INSTRUMENT + 13 APP + 1 teardown**, and FR-29's `A1`/`A5` went **PARKED → RUN — GREEN** with it |

**The DR-8 unit's own remaining debt, named here so the table does not read as a close:** the **real-OS-IME** limb is PARKED with its trigger (`docs/pending.md`), the synthetic pair being a **proxy** and never a pass for it; and **no independent review has run on `f98f209` (the bridge's first unit), `d984fbc` (`D-133`'s instrument fix) or `aa4d631` (`0.7.0`/`D-136`)** — each of those three commits says so itself (`docs/HANDOVER.md` §10(a)). **The bridge is deliberately NOT a row of this table:** it is not one of this roster's four components, its contract is `docs/specs/unit-service-bridge-capability.md`, and its progress lives in `docs/next-steps.md`.

**The rows ABOVE this section are the `2026-12-22` design-review passes; Unit 0 is the first IMPLEMENTATION pass, and the section is separate on purpose** — a design fix changes a contract, an implementation pass changes bytes and owes a leg, an adversarial pass and a doc review, which is `RCA-2`'s per-unit cycle.

**Unit 0's own documentation reconciliation (`2026-12-23`), recorded so the next unit inherits an accurate roster:** `app/DEFECTS.md` (D-117/D-127 fixed-shaped, D-128 split per editor with the correct row count — the cell read `22/22`, the leg prints **10** — D-129 filed and open, D-123/D-125 re-read), `docs/L2/markdown-editor/interface.md` (**P3**'s shipped predicate/before-arm/repaint/log key set, **P6**'s shipped shape + layer), `docs/L3/markdown-editor/design.md` (**§1/`MDL-N9`**, **§2.3**'s `modelCaretOf` row, **§6.2**'s superseded premise, **§9.4**), `docs/L3/markdown-editor/unit-tests.md`'s **`MDL-UT-24`**, `app/SPEC-markdown-live-syntax.md` (**§11.8**'s limitation re-affirmed with both readings visible, **§11.12** cited), and `docs/next-steps.md`'s DONE row + its head-block correction.

