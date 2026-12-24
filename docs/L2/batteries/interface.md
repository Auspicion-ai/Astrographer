# L2 — `batteries` (`BAT-`): the verification seam — the leg, the primitives, the verdict contract

**Layer:** L2 · **Date:** `2026-12-22` · **Ceiling:** 210 lines ⟨declared: it carries the ten-point gate contract, six primitive
signatures with their self-checks, the two consumed contracts and nine invariants; a contract two downstream agents read cannot be
truncated to a figure borrowed from a component with fewer obligations⟩ · **Boundary:** `app/scripts/verify*.mjs` +
`app/scripts/lib.mjs` + `app/scripts/gate.sh` + `app/scripts/battery-run.mjs` (no module, no manifest, no pane; **this component
owns no product behaviour**).
**Authority:** `app/SPEC-markdown-live-syntax.md` §10.7 (the primitive bill) + §11.4 (**DR-12** the placement rule) + §11.5
(**DR-13** the new bounded leg) + §11.6/§11.7 (the `live` member and its one paint) under
`docs/L1/component-roster-markdown-live-syntax.md` (the boundary and the `BAT-F0..F8` index). **Consumed contracts:**
`docs/L2/markdown-editor/interface.md` (`P1`–`P7`) and `docs/L2/stage-surface/interface.md` (`P1`–`P11`) — **this document never
re-authors a case id, never renames one, and never re-derives a ruling.**
**Markers:** `READ` = read in this pass, `file:line` named. `RECORDED` = measured elsewhere, quoted with its measurer. **`RUN`: none.**
The design phase runs nothing; no leg was booted, no primitive was written, no fixture exists.

> **AMENDED `2026-12-22` (review pass).** This page was corrected against the wave-2 design review
> (`archive/reviews/2026-12-22-markdown-live-syntax-wave2-design-review.md`: `F-03…F-06`, `F-08`, `F-09`, `F-17`, `F-18`, `F-19`,
> `F-21`, `F-26…F-29`) and against `app/SPEC-markdown-live-syntax.md` **§11.11** (a: the caret is **not** free — the restore is the
> mechanism; c: the trigger condition is **tag divergence**). The corrections are `P0`'s declared shape (dispatch counters), `P1`
> (the leg's sequencing and three citations), `P3` (the teardown row's name and the returned report), `P5` (one disposition per
> defect), `C9` (the reader's **scope**) and §6's row arithmetic (**37**, not 35). Nothing was implemented and nothing was run.

**Layer declaration (RCA-12), stated once and never blurred on this page.** Every row this component runs is **APP** — an assembled
Electron app, an HTTP MCP session and a CDP page session. There is **no envelope class on this component at all**: the harness's
"pure" tier is a *page fixture* (`APP-fixture`: a detached DOM tree built inside the page, or a string compared in node), which still
needs the live page and therefore is **not** node-green either. A green printed by this leg is the only class of green it can print,
and it is never a substitute for a `MDL-UT`/`STG-UT` row.

## 1. What this component is, and the one thing it must not become

The harness is the **instrument**, not a witness. It boots the app once, drives the browser's own input path and the agent's own
tool doors, reads what the operator and the agent can read, and prints one labelled line per manifest row. Its whole job is the one
gate the December corpus lacked: **the assembled app, driven the way a person drives it** (RCA-11). Its failure mode — the one
`BAT-F1..F6` all belong to — is **passing on an observation it never made**: a swallowed protocol error, a caret counted in the
wrong coordinate space, a node that was not there, a skip that reads as a pass. Every contract below exists to make that failure
mode loud.

## 2. What this component PROVIDES

### P0 — the shared CDP session (`app/scripts/lib.mjs`, one implementation)

`cdpSession({ port, label, onEvent })` → `{ ws, send, evaluate, evaluates, close, dispatch, refusals }`:
- **`send` THROWS on `msg.error`** — `${method}: ${error.message}`, the shape **already proven** at `scripts/live-drive.mjs:99-103`
  — and `evaluate` passes an `objectGroup` so a page-side value cannot keep the heap pinned (the same file, `:104-108`). **This is D-123's fix and its home**: today **five legs,
  zero error checks** (`READ`: `verify-rich-caret.mjs:62-66`, `verify-release-021.mjs:142-146`, `verify-panes-live.mjs:70-74`,
  `verify-boot-open.mjs:78-82`, `verify-display-state.mjs:89-93` — each resolves the pending promise with the raw message and reads
  `.result?.result?.value`, so a refused method answers `undefined`). The two ranges this page formerly printed (`release:148-153`,
  `boot-open:83-90`) landed on those legs' **`evaluate`** wrappers, not their clients; corrected here (review `F-22`).
- **`evaluate` counts itself** (`evaluates`), because `capabilityViolation` (`lib.mjs:435-442`) is a post-hoc census and today two
  legs import it and never call it (`verify-rich-caret.mjs:11`, `verify-panes-live.mjs:13` — `READ`: zero call sites in either).
- **`dispatch` and `refusals` are DECLARED members of the returned shape** (review `F-17`), not leg-local tallies a caller may forget:
  `dispatch = { mouse, key, insertText }` is incremented **inside** `send` by method (`Input.dispatchMouseEvent`,
  `Input.dispatchKeyEvent`, `Input.insertText`), and `refusals` is an array of `{ method, message }` appended on every throw
  (`BAT-IT-04(c)`, `BAT-IT-05`). Both are read by a row and by `BAT-INV-2`, so no row can read a counter its session never kept.
- **`onEvent`** receives every protocol *event* (not answer), which is how `Runtime.consoleAPICalled` reaches a leg:
  `Runtime.enable` is **absent from the rich leg** (`READ`: 0 hits), so no row there can see a module **client half's** `ctx.log`
  — the one sink `blank-over-content` is logged to (`RECORDED`:
  `verify-release-021.mjs:112-140`, "`ctx.log` in a module's CLIENT half writes to the renderer's console, never to the main
  process's stderr").

### P1 — the leg: `verify:live-syntax` (DR-13, §11.5)

| Element | The value, exactly |
|---|---|
| `app/package.json` script | `"verify:live-syntax": "provident-preflight --static-only && node scripts/verify-live-syntax.mjs"` (the house form of `verify:rich`, `:35`) ⟨**RE-READ `2026-12-24` (MD-4): FALSE AS SHIPPED.** The shipped script is `"verify:live-syntax-gate": "node scripts/verify-live-syntax-gate.mjs"` (`app/package.json:43`) — the `-gate` suffix, **no `provident-preflight` prefix** (the leg does not run the static preflight; it spawns the app itself). The as-filed `verify:live-syntax`/`verify-live-syntax.mjs` was **never used**⟩ |
| the script | `app/scripts/verify-live-syntax.mjs` ⟨**RE-READ `2026-12-24` (MD-4): FALSE AS SHIPPED** — the shipped file is **`app/scripts/verify-live-syntax-gate.mjs`** (`3756a52`), and no `verify-live-syntax.mjs` has ever existed in this repo⟩ |
| the label | `verify-live-syntax` — **the same string** in `BATTERY_CAPABILITIES`, `declareCapabilities`, `capabilityViolation` and every printed line's prefix ⟨**RE-READ `2026-12-24` (MD-4): FALSE AS SHIPPED** — the shipped label is **`verify-live-syntax-gate`**, and it IS the same string in `BATTERY_CAPABILITIES` (`lib.mjs:418`), `declareCapabilities` (`:56` of the script), `capabilityViolation` (`:595`) and every printed prefix (`[live-syntax-gate]` / `[verify-live-syntax-gate]`)⟩ |
| the capability row | `'verify-live-syntax': { transport: 'http', dom: 'cdp', guard: 'child' }` in `BATTERY_CAPABILITIES` (`lib.mjs:396-411`) ⟨`2026-12-24`: the row exists, keyed **`'verify-live-syntax-gate'`**, and sits at `lib.mjs:418`; the values are unchanged⟩ |
| ports | MCP `3820`, CDP `9352` — **distinct from every leg** (`READ`: rich 3819/9351, display 3818/9350, panes 3802/9340, boot-open 3823-3824/9355-9356, release 3846-3847/9360, profiles 3812-3813) ⟨`2026-12-24`: the shipped pair is MCP **3833** / CDP **9371** (`verify-live-syntax-gate.mjs:61-62`) — still distinct from every leg; the as-filed `3820` was never used⟩ |
| profile | `/tmp/opencode/verify-live-syntax`, `rmSync` + `mkdirSync` at boot, seeded by `ensureProfileGrant(…, GRANT, perRunToken())` (`GRANT = ['read','dispatch','data','module','code']`, the rich leg's declaration: the module tools need all five) ⟨`2026-12-24`: the shipped path is **`/tmp/opencode/verify-live-syntax-gate`** (`:59`); the wipe, `mkdirSync` and the same five-group `GRANT` are as filed⟩ |
| `gate.sh` line | `want live-syntax && run live-syntax /tmp/opencode/verify-live-syntax yes npm run verify:live-syntax` — **the profile argument is the real path the leg boots with**, because `battery-run.mjs:92` kills `pidsNaming(options.profile)` and a wrong string is a kill that finds nothing. **It lands LAST, not with the leg** (see the sequencing row below) ⟨**RE-READ `2026-12-24` (MD-4): COMMITTED, and the shipped line is** `want live-syntax-gate && run live-syntax-gate /tmp/opencode/verify-live-syntax-gate yes npm run verify:live-syntax-gate` at `gate.sh:116`, in the ASSEMBLED-APP block after `rich`. The profile argument is the leg's own boot path, as this row requires; the leg name, the profile and the npm script are the shipped spellings. **It was written BEFORE its proofs and committed AFTER them**, which is the sequencing rule's condition: the line was held out of the tree while two runs red on DIFFERENT rows of this leg (`D-135`), and it landed in the same commit as `D-135`'s instrument fix — the fix is what makes the rows stably green, so the line and the fix are one unit. Its proofs: `bash scripts/gate.sh live-syntax-gate` → `exit=0 passes=22 verdict=pass total=178.3 s`; the sequence proof `bash scripts/gate.sh corpus-unit live-syntax-gate` → `155/28.4 s` then `22/188.4 s`, `GATE: EVERY SELECTED LEG PASSED`; and the leg twice by hand, `21 PASS · 0 FAIL` each with a byte-identical row set⟩ |
| **the leg's sequencing (RULED, `F-08`)** | the leg is **runnable by name** (`npm run verify:live-syntax`) from the unit that authors its primitives, and the **`gate.sh` line lands with the unit that turns its rows green — never earlier**. `gate.sh`'s `want()` (`:76-82`) has **no** "declared but not default" state: with `SELECTED` empty every leg named in the file runs, so a line added early makes **every** full gate run red for the whole interval. Recorded as the coordinator's roster reconciliation **6** and restated in `docs/L3/batteries/design.md` §7 ⟨**RE-READ `2026-12-24` (MD-4): THE RULE WAS HONOURED, AND ITS CONDITION IS NOW MET *BY THE LINE'S OWN UNIT*.** The rows went green in `3756a52` (APP/assembled); the line was then held out of every commit while `D-135` (this leg's own input delivery) was red on DIFFERENT rows run to run, and it landed in the SAME commit as `D-135`'s instrument fix — never earlier, and only once its proofs were green. The interval this rule protects against never existed. `want()` is unchanged⟩ |
| `leg_timeout` case | `live-syntax) printf '900' ;;` inside `leg_timeout` (`gate.sh:33-49`), overridable by `GATE_TIMEOUT_LIVE_SYNTAX` (the function's own `tr 'a-z-' 'A-Z_'` rule, `:35`) ⟨**RE-READ `2026-12-24` (MD-4): the shipped bound is `600`, not `900`**, and the case is folded into the 600 second group (`gate.sh:49`: `panes|auth|event|…|release|live-syntax-gate) printf '600' ;;`) with the TIMEOUTS comment table (`:14-20`) stating why: the leg boots the app and measures **~65–215 s**. The override variable is therefore **`GATE_TIMEOUT_LIVE_SYNTAX_GATE`** — the function's `tr 'a-z-' 'A-Z_'` rule turns the shipped leg name's hyphen into an underscore, so `GATE_TIMEOUT_LIVE_SYNTAX` would set nothing and be silently ignored; name the variable the function computes⟩ |
| not inside `check` | `npm run check` (`package.json:15`) is a chain of **six** node suites after preflight (`verify-repo-paths`, `typecheck`, `verify`, `verify-corpus-unit`, `verify-gnosis-unit`, `verify-event`); the leg is **never** added to it (DR-13's reason: a red inside a 1800 s chain is indistinguishable at leg level) ⟨`2026-12-24`: TRUE AS SHIPPED — `check` is untouched by the adoption, the DR-8 fix and this line⟩ |
| boot budget | the realm data port answers ~11 s after "ready" (`D-61`, `RECORDED` from the rich leg's `:256-274`), so the first write is **polled to `committed`**, never slept for |

> ⟨**RE-READ `2026-12-24` (MD-4) — §P1 RECONCILED AGAINST THE SHIPPED LEG. Nothing above is rewritten (`RCA-8(c)`); the five false
> fields carry their shipped value in place, and this block states the four facts the table could not carry.**⟩
> 1. **The name is `live-syntax-gate` everywhere** — script `app/scripts/verify-live-syntax-gate.mjs`, npm script
>    `verify:live-syntax-gate`, label `verify-live-syntax-gate`, `gate.sh` leg `live-syntax-gate`. The name this page filed
>    (`verify:live-syntax` / `verify-live-syntax.mjs` / `live-syntax`) was **never used by any file**, so no reader may follow it.
> 2. **`§P3`'s citations carry the as-filed label and stale `lib.mjs` line numbers.** The verdict vocabulary lines are
>    `[verify-live-syntax-gate] ALL CHECKS PASSED` / `… FAILED: N check(s): …`; `declareCapabilities` is `lib.mjs:437-448`,
>    `capabilityViolation` `:452-459`, **`transportViolation` `:482-503` (new, `MD-5`)**, `stopApp` `:592-628`,
>    `exitWithVerdict` `:636-639` — the numbers in §P3 pre-date the `transportViolation` insertion below `capabilityViolation`.
> 3. **The leg's wall clock is `~65–215 s`** (`RECORDED`: 65.6 / 67.1 / 81.4 / 151.8 s across the DR-8 and review runs, and
>    **178.3 / 188.4 s** for the two `D-135`-era gate proofs — the settle instrument adds the quiet windows it prints), which is
>    what the `600` bound in the table above is sized against — the leg boots the assembled app, so it is **APP/assembled** at
>    every driven row; nothing in it is a node-green. Its printed row set is **21**: **7 INSTRUMENT** rows (the `--units-only` grain,
>    run in the app run too — fake clock, no boot: `D-135`) + **13 APP/assembled claims** + the teardown row. `battery-run` reports
>    `passes=22` (the 21 rows plus its own `BATTERY-EXIT`).
> 4. **The line is COMMITTED with its proofs and with `D-135`'s fix** (one commit; the line is not shippable without the fix, which is
>    why they are one unit). `MD-4`'s two refused proofs are kept as the red sets they were — the named leg through `battery-run.mjs`
>    (**`14 PASS · 1 FAIL`**, `A5` `reached:0`) and a direct re-run (**`10 PASS · 3 FAIL`**: `R1a precondition` with `A1.1`/`R1a` as
>    its consequences) — and the fix's own two FURTHER reds (`HB-2a`, then `R1b`/`A1.2`, both delivered presses with unread effects)
>    are recorded in `app/DEFECTS.md` `D-135`. **The green proofs are the leg twice on identical bytes (`21 PASS · 0 FAIL`, identical
>    row sets), `gate.sh live-syntax-gate` (`exit=0 passes=22`, `178.3 s`) and the sequence proof (`corpus-unit` `155` then the leg
>    `22`, `GATE: EVERY SELECTED LEG PASSED`).**
> 5. **THE LEG'S INPUT DELIVERY IS PART OF THIS CONTRACT (`D-135`, ACTIVE).** No input site may take a fixed sleep and believe it: every
>    `Input.insertText` in this leg goes through ONE instrument (`typeIntoSettle`) — a read answers **UNREADABLE** (`{readable:false,
>    reason}`) rather than `0` when it cannot see the surface; a reading is accepted only when two consecutive readable reads AGREE
>    across a quiet window (`600 ms` floor / `3,000 ms` cap, earned by the leg's clock, printed); the ONE announced re-dispatch is taken
>    only on an **AFFIRMATIVE zero**, and the page must then have gained **exactly `text.length`** (a doubled character fails); and a
>    press whose claim is an EFFECT is read through `pressForEffect` (settle + one announced re-press only on a cause the page names:
>    dropped press, a press that did not meet the caret the row placed, or an un-cancelled browser default that moved nothing — a press a
>    handler CANCELLED, or one that met its precondition and still moved nothing, is the APP's answer and stays red). `A5` reads its own
>    recorder (`__keys`) and its fault's own throw/escape counts. The rows print their reading (bound / waited / reads / quiet window /
>    firstSaw / saw / exact / keys / caret-at-dispatch). **This is the `F-2` discipline of `d984fbc` (`verify-rich-caret.mjs`) applied to
>    this leg, and it is a PRECONDITION discipline — no row's claim moves.**

### P2 — the primitives (six; signatures and failure arms are `docs/L3/batteries/design.md` §2)

`typeChars`, `caretAt(blockIndex, offset, {markerBlind})`, `markerRangeOf(blockIndex)`, `textProjectionOf(root, {markerBlind})`
(the **one** marker-blind walk, with `offsetOf`), `typingCostOf`, `imeProbe`. Each is a **page-side function source** (a string
`evaluate`d) plus a node-side driver, so the arithmetic runs where the DOM is and the assertion runs where the leg is. **A primitive
that cannot fail is not a primitive**: each carries a red-first self-check (`docs/L3/batteries/unit-tests.md` §3) and a leg row that
prints it.

### P3 — the verdict and exit contract

| Fact | Where it is enforced | What it looks like |
|---|---|---|
| the verdict vocabulary | `battery-run.mjs:28-29` | exactly `[verify-live-syntax] ALL CHECKS PASSED` or `[verify-live-syntax] FAILED: N check(s): …` — no third spelling |
| the row line | `gate.sh:67` counts `^  PASS` | `  PASS  <id>: <claim> — <json evidence>`; a failure is `  FAIL  <id>: …` (never `^  PASS`) |
| the instrument line (`D-135`, ACTIVE) | `verify-live-syntax-gate.mjs` `typeRow` / `pressForEffect` | one line per driven input, BEFORE its row: `typing '<label>': quiet window … ms (leg elapsed …, floor 600, cap 3000, k 0.1), bound …, waited …, reads …, before … chars, first read +N, settled …, saw N, exact …, re-dispatched …` and `press '<label>': keys seen N, reached surface …, cancelled N, caret at dispatch {…}, quiet window …, reads …, waited …, before …, after …, settled …, caused …, re-pressed …` — **a row's evidence is a printed reading, never a sleep**; an UNREADABLE read prints as such and can never read as a `0` |
| the park line | this document (§P4) | `  PARK  <id> — <park reason> · trigger: <trigger>` — **never** `  PASS`, **never** `SKIP` |
| `declareCapabilities` | boot, `lib.mjs:420-431` | prints `[capabilities] verify-live-syntax transport=http dom=cdp guard=child`; a table mismatch **throws at boot** |
| `capabilityViolation` | before the verdict, `lib.mjs:435-442` | `capabilityViolation('verify-live-syntax', { evaluates }) === null` is itself a printed row |
| **`transportViolation`** (new, `MD-5`, `DECIDED: LEG-TRANSPORT-NONE`) | before the verdict, `lib.mjs:482-503` | `transportViolation(label, decl, { child, cdp, evaluates }) === null` — **the declaration is compared with what the leg REPORTED**, not only spelled correctly: `transport:'none'` + a spawned child, a live CDP session or any `evaluate` > 0 is a violation naming the label, and `stdio`/`http` + **no** child is the same lie from the other side (*"it declared a host it never booted"*). Its own arms are driven with FABRICATED facts by `BATTERY-TRANSPORT-*` in `scripts/verify-battery-exit-unit.mjs` (red-first: `6 FAIL · 7 PASS` against an absent export, then `13 PASS · 0 FAIL`). **Called by `bridge-capability-unit`** (the only leg that declares `none`: `{child:false, cdp:false, evaluates:0}`, pushed as a failing row before the verdict and never printed as a PASS, so its 68-row set is unchanged); the `stdio`/`http` arms are **unwired** — an app leg that spawns its own app has to report its own `child` fact, and that is a per-leg row change no pass has made |
| `stopApp` | `lib.mjs:531-567` | **the contract is its RETURNED REPORT, not the call's arguments** (review `F-26`): `{quit, closed, browserGone, exited, killed, browser}`, every member a measured fact (`:532`), so a battery ASSERTs its teardown instead of assuming it. The order is fixed: the page close is **sent** on the open session (`:540-542`), the endpoint is required to REFUSE (`:543-544`), then the BROWSER pid is SIGKILLed **only when provably ours** (`:545-551`, `mine === true`), the shim last and never mistaken for the app (`:553-565`). **`browserPid` must be read BEFORE the page closes** (`:525-527`): the renderer that names the profile dies with the page, so a proof taken later can never succeed — the caller that already has it passes it in |
| `exitWithVerdict` | **the last statement**, `lib.mjs:575-578` | `exitWithVerdict(failures)` — never a hand-rolled `process.exit` (`READ`: the rich leg's `:3636-3645` is the pattern this replaces) |
| the teardown's own row — **`BAT-EXIT-1`** | this component; the id is `BAT-`, because the claim is the harness's | `BAT-EXIT-1` asserts the report's facts — `stopped.quit === 'sent' && stopped.closed && stopped.browserGone && stopped.exited` — printed **before** the verdict, with the whole report as evidence (the panes leg's `PANES-EXIT-1`, `verify-panes-live.mjs:336-337`, is the precedent). **It is one row of the declared set**, so `BAT-IT-08`'s set equality and the manifest arithmetic both carry it (review `F-18`; §6) |

### P4 — the row-realisation rule (how a `MDL-IT`/`STG-IT` row becomes a printed row)

1. **The claim belongs to its owner.** A realised row prints **its owner's id** (`MDL-IT-4`, `STG-IT-18`), not a `BAT-` id, so a
   red is attributable without a lookup. `BAT-` ids are reserved for the harness's own behaviour (`BAT-IT-*`) and its primitives
   (`BAT-UT-*`).
2. **One row, one claim.** A row whose owner states two limbs prints two limbs and asserts both — never a "main" limb and an
   inferred one.
3. **A caret row states which limb it claims** (DR-12, §11.4): *"the caret stayed where it was put"*, **never** *"where the operator
   typed"*. A harness-placed selection is a **precondition**; a caret-survival row carries a **real keystroke after the placement**.
4. **A row with no oracle is a park with a reason** — printed as §P3's `PARK` line, counted as parked, and **never** as a skip. The
   leg's census row asserts `skipped === 0` (`BAT-IT-08`).

### P5 — the harness-integrity contract (the three defect fixes are preconditions, not features)

- **D-123** — a refused protocol method **fails the run** (§P0). Without it the two accepted exceptions cannot even be *probed*,
  because a refusal would read as the row's own claim.
- **D-124 — ONE disposition per limb, and `(a)` has exactly one: OUT OF THIS COMPONENT'S FIX SCOPE, recorded unfixed** (review
  `F-05`; the three earlier sentences — *"cannot reach the new leg"*, *"converted in U-BAT-1"*, and a `U-BAT-1` that lists no
  pointer work — could not all be true). The one disposition, stated once and carried in `docs/L3/batteries/design.md` §1/§5/§7/§9:
  - `(a)` **the missing `buttons` bitmask** (**`READ`: 51 pointer dispatches, 0 bitmasks** in `verify-rich-caret.mjs`): **not fixed
    here.** This leg sends **zero** pointer events — its only synthetic gestures are key events (a caret is placed with a `Range`, a
    surface focused with `el.focus()`, every input `Input.insertText`/`Input.dispatchKeyEvent`), so the gap cannot reach it — **and no
    row this leg runs can red a bitmask conversion**, so converting 51 sites would be a blind edit to 207 rich-leg rows' input path
    with no instrument behind it. **Inheritor named: the `rich` leg's own unit** (the `D-124` entry's owner is the coordinator's
    tracker, `BAT-N1`'s note); **recorded unfixed here**, not asserted as converted. A future pointer row inherits the panes leg's
    rule (`verify-panes-live.mjs:104-119`: `buttons: 1` while held, `0` at the release).
  - `(b)` `capabilityViolation` is called (P3) — **owes the panes leg too** (`BAT-N2`).
  - `(c)` the leg's teardown is `stopApp`'s (P3); the **display** leg's duplicated teardown is `:123-161` (doc comment `:123-129`,
    body `:130-161`), **called at `:567`**, and its hand-rolled verdict/exit is `:603-610` — **both sites cited** because the edit site
    is the teardown, not the verdict (review `F-20`).
- **D-125** — the caret/ink arithmetic is **marker-blind** and there is **one** implementation (§P2's `textProjectionOf`), replacing
  the ten sites that count a marker's characters today (**READ**: five `pre.toString().length` projections —
  `verify-rich-caret.mjs:412`, `:1595`, `:1864`, `:2970`, `verify-display-state.mjs:306` — and five
  `createTreeWalker(…SHOW_TEXT)` walks — `verify-rich-caret.mjs:1714`, `:2904`, `:3020`, `:3223`,
  `verify-display-state.mjs:348`). **Two corrections bound this claim** (review `F-06`):
  - **the "range spanning a marker" limb is DEFERRED, not fixed.** `markerRangeOf` selects **exactly** the block's run
    (`range.selectNodeContents(span)`), so D-125's *spanning* limb — a selection that crosses a run's boundary — is **not** satisfied
    by it. The rows that need it are §11.3's **Backspace-at-marker** (absent by ruling, `FR-29`) and the **chord-across-a-marker** row
    (DR-12 says writable "when its rule exists"); both are named in `docs/L3/batteries/unit-tests.md` §2.2 as **owed to that rule**,
    and no row in this manifest asserts a spanning range.
  - **"behaviour-preserving" means *before the marker lands*, and the ten re-pointings move five existing assertions' numbers.** The
    re-point is arithmetic-identical on today's marker-free DOM and **changes nothing** the five assertions compare — the sites are
    `verify-rich-caret.mjs:1826` (the W1 caret-restore check `:1806-1808`), `:3120` (the S2b long-page payload), `:3145`, `:3352`,
    `:3356` (the S2b/S2c text-column and clearance checks); after the marker exists they must read the **blind** projection, so
    U-BAT-3 owns re-deriving those five (review `F-06`, `docs/L3/batteries/design.md` §7.3).

## 3. What this component CONSUMES

| # | Consumed | From, and its status | What the harness does with it |
|---|---|---|---|
| C1 | the **live-class** rows `MDL-IT-1,4,5,6(L),9,10(L),13,15,16(L)` | `docs/L2/markdown-editor/integration-cases.md` §2 — **PUBLISHED, not implemented** | realises each as a printed row with the owner's oracle; `MDL-IT-10`'s `L` clause is realised as `STG-IT-18` (the owner's own hand-off), never twice; `MDL-IT-16`'s `L` limbs as row 13 (`F-15`) |
| C2 | the **APP** rows `STG-IT-18,19,20` | `docs/L2/stage-surface/integration-cases.md` §4 — **PUBLISHED, mechanism ruled (DR-14), not implemented** | realises each: the chips' text, the sentinel across a retag, the arm toggle under `disabled` |
| C3 | the **marker handle** `[id="editor-md-surface"] .md-mark`, **real text**, run **including its separator spaces**, **no** `data-mark`/`contenteditable`/`::before` | `docs/L2/markdown-editor/interface.md` §P1; roster "Cross-component facts" | the primitive's only selector; the run's characters are what a range selects and what the blind walk skips (`MDL-BOUND-1`: ≤1 span per block) |
| C4 | the **`live` member** `'on' \| 'disabled'`, derived at emit from the model text, **absent reads `on`**, carried into the receipt and its de-dupe key | §P4 there; `STG-` `C1a`/`A1`/`A2`; DR-11/§11.6 | the ceiling rows' only reading; the pinned row's one added assertion. **Two readers, two scopes (review `F-16`):** the **payload** reader (`payloadLiveOf`, C9) serves the pinned row and the editor's shipped payload; the **adoption** rule is the stage's (`liveAdopt`, C10) and is the only reader whose verdict a row may quote |
| C5 | `LIVE_MAX_DOCUMENT_UNITS = 262144` **code units**, measured on the model text | `docs/L3/markdown-editor/design.md` §5 (`MDL-BOUND-3`) | the crossing row's arithmetic — the harness **never re-derives** the figure, it reads the delivered word |
| C6 | the refusal words `blank-over-content` (the rendered-DOM door only, DR-15) and `html-not-accepted` | `interface.md` §P3 there | the two rows that assert a named refusal **and** non-mutation |
| C7 | the operator chrome `stage-shell-mode` / `stage-shell-status`, the receipt and its de-dupe key's one appended position | `docs/L3/stage-surface/design.md` §4/§5.2 | `STG-IT-18`'s oracle — the only row that proves *the operator sees the word* |
| C8 | the **deployed-artifact idiom**: `RUNTIME/modules/<name>.json` → `{entry, client}` as function strings, driven under a recorded `ctx` double | `verify-rich-caret.mjs:81-156` (`d95Artifact`/`d95Half`) | the mechanism for the censuses this leg owns over **its own** bytes and the pinned row's (`BAT-IT-05(b)`, `BAT-UT-11`) — **never** a census over a module's bytes: the stage's and the editor's source clauses are `STG-IT-13/16`'s and `MDL-UT-22`'s |
| C9 | the **pinned row** `app/scripts/verify.mjs:2344-2345` (asserts `caret`, `typeof scroll === 'number'`, `dirty`) | `READ` — note the roster/SPEC cite `2343-2344`; the `check(` call is at **`:2344`** and its body closes at `:2345` | **EXTENDED, not relaxed**: one **`payloadLiveOf(data)`** reading added, nothing removed. It runs on the **existing `verify` leg** (stdio, no DOM); this component owns the edit, the leg does not move. **Scope, renamed (review `F-16`):** `payloadLiveOf` is a **pinned-row PAYLOAD reader** — it answers the word a payload carries plus the ruled absence (`absent`/`null` ⇒ `on`) — and it is **not** an adoption rule: on a hostile value with a standing `disabled` it answers `on` where the stage's `liveAdopt` keeps the standing word, so no row may quote it as the stage's behaviour |
| C10 | the **stage's adoption rule** `liveAdopt(standing, held) → {word, invalid}` and its `editor-live-invalid` log | `docs/L3/stage-surface/design.md` §2 (`liveAdopt` is one of the six PURE functions cut between the `⟦STG-LIVE⟧` … `⟦/STG-LIVE⟧` markers, `:23-46` — **absent marker ⇒ the row FAILS, never skips**); `STG-IT-04` (the lawful absence) / `STG-IT-05` (the malformed arm, class `E`) | row 8's limb (a) drives the **deployed** client half under a recorded `ctx` double (C8's idiom) so the reader rule is asserted **on the stage's adoption and survives the feature** (`F-03`); the hostile-value-keeps-the-standing-word arm is that row's, never the payload reader's (`F-16`) |

**Consumed as a NEGATIVE, and never read:** the editors' internals (no module file is imported, no `surfaceOf`/`applyTo` is called),
`data-mark`/`contenteditable="false"`/`::before` (retired, `MDL-N1`), the stage's `surfaceMode` (a display, never a wire member), and
any document byte beyond what a tool's answer already returns.

## 4. What this component does NOT own

- **Not one row's claim.** Every product row's oracle is its owner's (`MDL-`/`STG-`); this component only realises it and must not
  soften one to make it pass. A row the leg cannot drive is **reported, not rewritten**.
- **Not a fix inside either component.** D-128's four `Object.create(null)` lines (`app/DEFECTS.md:36-45`) are `MDL-`'s; the leg's
  `MDL-IT-15` row only *measures* them.
- **Not the retag, the serializer, the ceiling's figure, the `live` member's emission, the chips, the receipt.** All consumed.
- **Not the trackers, the SPEC, the roster, or the `AV-xx` registry** (which does not exist — §5 of the attack-surface page).
- **Not the `check` leg, not `verify:rich`.** A live-syntax row on `verify:rich` would be one red among 207; that is DR-13's ruling.

## 5. Invariants (`BAT-INV-n`)

| id | Invariant | Falsified by |
|---|---|---|
| `BAT-INV-1` | **No row passes on an absent observation.** Every reading asserts presence first (`present`, `inPage`, `focused`, a node's non-null text) and a missing one is a **named FAIL**, never a falsy comparison | a check whose left side is `undefined` and whose right side is also absent |
| `BAT-INV-2` | **A protocol refusal fails the run** (D-123). `send` throws; `evaluate` never answers `undefined` for a refused method; the refusals are **recorded on the session** and the dispatch counters are the **session's** (`F-17`), never a leg's own tally | a client that resolves with the raw message, or a counter a leg increments itself |
| `BAT-INV-3` | **A placement is a precondition, a keystroke is the input** (DR-12). The claim is *"where it was put"*; a caret-survival row carries a real keystroke after the placement | a row that places a caret and claims the operator typed it |
| `BAT-INV-4` | **No coordinate outlives its paint.** A reading and the assertion that consumes it are taken in the same turn, and a block is re-addressed **by index**, never by tag (a tag goes null the moment the leg's own trigger retags `<p>`→`<h1>`) | a `document.querySelector('p')` kept across a trigger |
| `BAT-INV-5` | **A verdict is not an exit.** `stopApp` runs with the session still open **and with `browserPid` already read**, its returned report is the printed `BAT-EXIT-1` row, and `exitWithVerdict` is the last statement | a hand-rolled `process.exit` after a `child.kill`; a `browserPid` read after the page closed |
| `BAT-INV-6` | **No skip.** Every manifest row prints `PASS`, `FAIL` or `PARK`; the census row asserts `skipped === 0` | a row inside an `if` that never runs |
| `BAT-INV-7` | **A marker is measured, never counted as content** (D-125). One walk, and the blind/raw pair is asserted on every projection. **The spanning limb is NOT claimed**: `markerRangeOf` selects exactly the run, and a range crossing it is deferred with §11.3's rows (`F-06`) | a second `Range.toString().length`; a row that calls the marker range "spanning" |
| `BAT-INV-8` | **The harness writes only through a declared door**, and a row that writes names it (`editor_set`, `editor-md-set`, `stage_set`, the source arm, the mirror) | a row that sets `surface.innerHTML` and then asserts on it |
| `BAT-INV-9` | **One fact, one reader.** The payload reader (`payloadLiveOf`) answers what a payload carries; the **adoption** is the stage's (`liveAdopt`) and only its verdict may be quoted for the stage's behaviour — a hostile value with a standing `disabled` is where the two disagree (`F-16`) | a row quoting the payload reader as the adoption rule |

## 6. Bounds this page pins

| Bound | Figure | Why it is the figure |
|---|---|---|
| the leg's wall clock | `900 s` (`leg_timeout`) | one boot — the ruling's own figure, `~50 s` per gate (SPEC §11.5, `RECORDED`) — plus ~11 s of realm-port readiness (`D-61`), the ceiling crossing's one large render, and **37 rows** (`unit-tests.md` §2.1: 13 product + 11 harness + 1 teardown `BAT-EXIT-1` + 12 primitive). The rich leg's 1500 s carries 207 rows **and** a graph, so a red there is indistinguishable at leg level; this leg is a fifth of the rows and its own boot, and 900 s is the gate's default rather than a number invented for it |
| the grace | `30 s` (`gate.sh:59`'s `--grace 30`, unchanged) | the verdict-to-exit bound `battery-run.mjs:95-101` measures; `stopApp`'s own internal bounds sum below it |
| the crossing payload | one tool call carrying `262145` code units | the member is a **length**; there is no cheaper discriminator, and typing 262 145 characters through CDP is not a bounded instrument (stated in `docs/L3/batteries/unit-tests.md` §2's realisation note) |
| the typed characters in any row | ≤ 40 per row | keeps every row's input path inside the leg's budget and the model small enough that a row's evidence stays printable |
| the evidence printed | ≤ 320 characters per row's `extra` | a 262 KB document must never reach the gate log (`BAT-AV-8`) |
