# L2 — `batteries` (`BAT-`): the `BAT-IT-nn` integration cases — the harness's OWN behaviour

**Layer:** L2 · **Date:** `2026-12-22` · **Ceiling:** 190 lines (12 rows; each states its door, its observable, its oracle, its refusal
or log arm, its class and its vector) · **Boundary:** `app/scripts/**` + `app/scripts/gate.sh` + `app/scripts/battery-run.mjs`.
**Interface:** `docs/L2/batteries/interface.md` — its `P0`–`P5`, `BAT-INV-1..9` and §6's bounds are **cited, never restated**.
**Authority:** `app/SPEC-markdown-live-syntax.md` §10.7 + §11.4 (**DR-12**) + §11.5 (**DR-13**) under the roster's `BAT-F0..F8` index.
**Consumed oracles:** `docs/L2/markdown-editor/integration-cases.md` (`MDL-IT-*`) and `docs/L2/stage-surface/integration-cases.md`
(`STG-IT-*`); **their product rows are realised in `docs/L3/batteries/unit-tests.md` §2, not here.**

> **AMENDED `2026-12-22` (review pass)** against `archive/reviews/2026-12-22-markdown-live-syntax-wave2-design-review.md`
> (`F-05`, `F-06`, `F-09`, `F-18`, `F-22`, `F-26`, `F-28`) and SPEC **§11.11**. Net changes: `BAT-IT-01`'s `leg_timeout` limb asserts
> the **resolved figure**; `BAT-IT-01`/`-05` carry the leg's **ruled sequencing** and D-124(a)'s single disposition; `BAT-IT-04`/`-06`
> are named as **green targets** with the red set moved to artifacts that exist today; `BAT-IT-07` is recorded as **already runnable**;
> `BAT-IT-11` asserts `stopApp`'s **returned report** and prints **`BAT-EXIT-1`**; `BAT-N1`'s two client citations corrected.

**Markers:** `DESIGN` on every row — **no row exists, no leg was booted, nothing was run.** These are the cases a TestWriter's red set
is cut from (RCA-1: red first, run it, report the failing set).
**Layer declaration (RCA-12):** every row here is **APP** (a booted app, an HTTP MCP session, a CDP page session) or **APP-fixture**
(the same session, a detached fixture tree inside the page, or a node-side file read). **No row here is node-green and none may be
reported as such** — `verify-battery-exit-unit.mjs` is the harness's *process*-layer instrument and its rows are `BATTERY-EXIT-*`,
which is a different file and a different claim.
**Case grain:** a row drives **the harness** — its boot declaration, its row accounting, its client's failure arms, its teardown, its
measurement arithmetic. A row that drives the *product* belongs to `MDL-`/`STG-` and is realised in the L3 manifest.

## 1. What a row must state, and the one thing it may not

Every row states: the **door** (what it calls or reads), the **observable**, the **oracle** (the exact comparison), the **refusal/log
arm** when the input is malformed, its **class**, and the **`BAT-AV-n`** vector it closes. **A row may not assert anything about the
app** — that is the manifest's job — and **a row may not pass because a check was skipped** (`BAT-INV-6`).

## 2. The gate contract, asserted (the ten points, `docs/L3/batteries/design.md` §3 is the checklist)

| id | Door | The claim | Oracle (exact) | Class / vector |
|---|---|---|---|---|
| `BAT-IT-01` | three files, read in node before the boot: `app/package.json`, `app/scripts/gate.sh`, and `lib.mjs`'s two exported tables | **the leg is WIRED, not merely present** — and the wiring is asserted from the files, because a leg nobody calls is a green nobody reads | (a) `scripts['verify:live-syntax'] === 'provident-preflight --static-only && node scripts/verify-live-syntax.mjs'`; (b) `!/live-syntax/.test(scripts.check)` — **never inside the `check` chain** (six node suites after preflight, `package.json:15`); (c) `BATTERY_CAPABILITIES['verify-live-syntax']` deep-equals `{transport:'http',dom:'cdp',guard:'child'}` **read from the import**, not re-typed; (d) `gate.sh` matches `/\n\s*want live-syntax && run live-syntax <P> yes npm run verify:live-syntax/` where **`<P>` is this leg's own `PROFILE` constant interpolated into the pattern**, so a gate line naming any other profile reds — **this limb stays RED until the unit that turns the manifest's rows green lands the line** (`F-08`'s ruling: the line is never earlier, because `want()` at `gate.sh:76-82` has no "declared but not default" state); (e) `gate.sh` has a `leg_timeout` arm for `live-syntax` and **the figure it resolves to is asserted, not its spelling** (review `F-28`): the arm's literal is extracted and compared to the leg's declared wall clock (`900`), so a typo (`90`, `9000`, a stray quote) reds — a regex for `printf` would pass one; (f) the gate line's leg name equals the label the boot declared | APP-fixture · `BAT-AV-7` |
| `BAT-IT-02` | `declareCapabilities('verify-live-syntax', …)` at boot | **a declaration is a contract, and a wrong one is a failing battery, not a skipped one** | (a) the call returns a frozen object equal to the declaration and prints exactly `[capabilities] verify-live-syntax transport=http dom=cdp guard=child`; (b) **mutation arm**: the same call with `{transport:'http',dom:'none',guard:'child'}` **throws** whose message names the field and the table's value (it throws **before** its `console.log`, `lib.mjs:424-429`, so the arm cannot pollute the capabilities line); (c) the same call with an unknown label throws naming `BATTERY_CAPABILITIES` | APP · `BAT-AV-9` |
| `BAT-IT-03` | `capabilityViolation('verify-live-syntax', {evaluates})` **before the verdict** | **a UI leg must not degrade to transport-only** (RCA-12's guard, which two legs today import and never call) | (a) at the end of a full run `evaluates > 0` and the violation is `null` — this is a **printed row**, not an assertion inside the `finally`; (b) **mutation arm**: the same pure call with `{evaluates: 0}` returns a non-empty string naming the label; (c) `evaluates` is the **session's own counter** (P0), never a local tally a leg can forget to increment | APP · `BAT-AV-9` |

## 3. The client's failure arms (D-123 / D-124 — the preconditions of every marker row)

> **What reds today, and what is a green target (review `F-09`).** The three defect fixes' *"red first, run it"* sets cannot be rows of
> a leg that does not exist, so the red set is cut from **artifacts that exist today**: a node-side **source census** over the five
> clients' `msg.error` arms (`BAT-N1`: five clients, **zero** error arms), `BAT-IT-07`'s census (**already runnable** — it reds on the
> ten sites), and a source census of `capabilityViolation` import-vs-call (**two imports, zero calls**). `BAT-IT-04`, `-06` and `-11`
> are the **GREEN targets** — they are the rows that go from red to green when the fix lands, and none of them is quoted as the red
> report.

| id | Door | The claim | Oracle (exact) | Class / vector |
|---|---|---|---|---|
| `BAT-IT-04` | `session.send('Bogus.nonexistent', {})` on the live CDP session | **a method the protocol refuses FAILS THE RUN** — the defect D-123 filed, measured on the first primitive the live-syntax unit adds. **Green target** (`F-09`): the red half is the five-client census above | (a) the call **throws** and the message names the method (`/Bogus\.nonexistent/`); (b) **control**: `session.evaluate('1+1') === 2` in the same row, so a client that throws on *everything* cannot pass it; (c) the throw is **recorded** on the session (`session.refusals`) and printed, so a later row's silence about a refusal is visible | APP · `BAT-AV-2` |
| `BAT-IT-05` | the session's dispatch counters, read at the end (**`session.dispatch`, `P0`'s declared member** — review `F-17`) | **no pointer gesture without a bitmask, and this leg sends none at all** — the `0.4.3` correction that never reached the rich leg (51 dispatches, **0** bitmasks). **D-124(a)'s disposition is "out of this component's fix scope, recorded unfixed"** (`interface.md` §P5): the 51 sites belong to the `rich` leg's own unit and **no row here converts or measures them** | the leg's counter `{mouse: 0, key: n, insertText: m}` with `n + m > 0`, read from the session (never a leg-local tally); **and** a source census over this leg's own bytes finds no `Input.dispatchMouseEvent` — the census is what keeps a future row honest, the counter is what says today's run did it | APP · `BAT-AV-4` |
| `BAT-IT-06` | `typingCostOf(...)` and `textProjectionOf(...)` on a **fixture** block carrying `.md-mark` | **the measurement is marker-blind** (D-125) — the fixture proves it before component 1 emits a single span. **Green target** (`F-09`); red today via the ten-site census (`BAT-IT-07`). **The spanning limb is NOT claimed** (`F-06`): `markerRangeOf` selects exactly the run, and a range crossing a marker is deferred with §11.3's rows (`unit-tests.md` §2.2) | on a detached fixture `<div><h1><span class="md-mark"># </span>Title</h1></div>`: `textProjectionOf(root,{markerBlind:true}).text === 'Title'` **and** `.text === '# Title'` when `markerBlind:false`; a caret placed after `Title` projects `blind === 5` and `raw === 7`; a caret *inside* the run projects `blind === 0` (all run positions collapse, P2's rule) and `raw === k`. **Both limbs asserted**, so a walker that ignores the flag reds one of them | APP-fixture · `BAT-AV-5` |
| `BAT-IT-07` | a census over the deployed leg sources (`verify.mjs`, `verify-rich-caret.mjs`, `verify-display-state.mjs`, `verify-panes-live.mjs`, `verify-release-021.mjs`, `verify-boot-open.mjs`, the new leg) | **one implementation, no second idiom** — the walk replaced ten sites and a future site must not reintroduce the eleventh. **This row is runnable TODAY and is the red set's load-bearing artifact** (`F-09`) | **0** matches for `pre.toString().length` / `Range`-to-string caret projections / a bare `createTreeWalker(…, NodeFilter.SHOW_TEXT)` outside `lib.mjs`'s `PROJECTION` source; and **≥1** call to `textProjectionOf` per leg that reads a caret. The row's failure message names `D-125` and each file it found the idiom in | APP-fixture · `BAT-AV-5` |

## 4. The row accounting (the anti-RCA-11 instrument)

| id | Door | The claim | Oracle (exact) | Class / vector |
|---|---|---|---|---|
| `BAT-IT-08` | the in-memory row ledger the leg appends to at every `PASS`/`FAIL`/`PARK` | **every manifest row ran exactly once, and the verdict's arithmetic is the ledger's** | (a) the ledger's id set **equals** the manifest's declared set — set equality **both directions**, so a row deleted to go green reds. **The declared set is 37 ids**: 13 product (`unit-tests.md` §2.1, 11 `RUN` + 2 `PARK`), 11 harness (`BAT-IT-01..11`), **`BAT-EXIT-1`** (the teardown's own row — review `F-18`: it is a printed row, so the arithmetic must carry it) and 12 primitive (`BAT-UT-01..12`); (b) each id appears **once**; (c) each outcome ∈ `{'PASS','FAIL','PARK'}`, **`skipped === 0`**; (d) `failures.length` equals the number of `FAIL` entries; (e) the verdict line's `N` equals that number; (f) every `extra` is a string of length `≤ 320` (§6's bound — a 262 KB document must never reach the gate log) | APP-fixture · `BAT-AV-6` |
| `BAT-IT-09` | the two accepted exceptions, as the ledger holds them | **a park is a park** — the two rows the SPEC's §10.6 calls structurally non-exercisable are printed as `PARK` with their triggers, counted as parked, and can never be read as passes | the ledger holds exactly two `PARK` entries, one per exception; each prints `  PARK  <id> — <reason> · trigger: <trigger>`; the printed line does **not** match `/^  PASS/` (`gate.sh:67`'s counting regex, asserted against the recorded stdout of this run's own parked lines); and each trigger string is **non-empty** and names its experiment (`clipboardReadWrite` + a `text/html` item + a real `Ctrl+V`; a host-side input-method driver **or** the `imeSetComposition` probe answering observed) | APP-fixture · `BAT-AV-6`, `BAT-AV-9` |
| `BAT-IT-10` | the ledger's precondition entries | **a row whose precondition failed fails BY NAME, and the failure is not a skip** | for each of the four **leg-wide** preconditions (mode is `markdown`; the surface stands inside `stage-doc`; it is a `contenteditable` `DIV`; a model is readable): a `PASS`/`FAIL` line of its own, and every dependent row still prints — as `FAIL` naming the absent precondition, never as `PARK` and never as silence. **The same arm covers a row-LOCAL precondition the SPEC leaves unverified** — e.g. `MDL-IT-9`'s undo stack across a surgical swap (§11.11a), which fails as `undo-stack-absent` and is reported (`design.md` §4.4). **Mutation arm**: the fixture omits the mode poll and the dependent rows must fail (the row prints `{precondition:'mode', ok:false}` beside them) | APP · `BAT-AV-1` |

## 5. Teardown and the exit (D-111 / D-124(c))

| id | Door | The claim | Oracle (exact) | Class / vector |
|---|---|---|---|---|
| `BAT-IT-11` | `stopApp({child, ws, cdpPort, profile, browserPid})` in the `finally`, with the session **still open** and **`browserPid` already read** (`lib.mjs:525-527`: the renderer that names the profile dies with the page, so a proof taken later can never succeed) | **the battery's OWN app is gone before the verdict** — the page close was SENT on this session, the endpoint REFUSES a connection, the BROWSER pid is gone, the shim exited. **The contract is the call's RETURNED REPORT, not its arguments** (review `F-26`): `{quit, closed, browserGone, exited, killed, browser}`, every member a measured fact (`lib.mjs:532`) | the report's four facts — `stopped.quit === 'sent' && stopped.closed === true && stopped.browserGone === true && stopped.exited === true` — printed as **`BAT-EXIT-1`** (the row's **named** id, review `F-18`; it is one id of the 37-row declared set) **before** the verdict, with the whole report as evidence (the panes leg's `PANES-EXIT-1` precedent); and (b) **no `process.exit` in the leg's bytes** — a source census, because `exitWithVerdict` must be the last statement | APP · `BAT-AV-7` |
| `BAT-IT-12` | `battery-run.mjs`'s four facts, as the leg experiences them | **a clean verdict + a clean exit is NOT proof the app is gone** — and the harness cannot be the detector, which is why `BAT-IT-11` is load-bearing | this row is **owned by `verify-battery-exit-unit.mjs`** as `BATTERY-EXIT-ORPHAN-1` (fixture `battery-fixture-verdict-orphan.mjs`: print the verdict, `detach` a grandchild, exit 0) — the harness reports `outcome=exited` and a **green** exit while the grandchild still names the fixture's own marker; the row asserts both the green report **and** the surviving pid (read from the fixture's pid file), then kills it. **Measured against today's `battery-run.mjs`:** `killTree()` runs only from the hard timer and the grace timer (`:82-102`), so a leg that exits cleanly having leaked its browser is **not** reaped — `BAT-IT-11` is the only detector | APP (process layer) · `BAT-AV-7` |

## 6. The two rows that are NOT here, and why (stated so no later pass reads them as coverage)

- **The product rows.** `MDL-IT-*` and `STG-IT-*` are realised in `docs/L3/batteries/unit-tests.md` §2 with their owners' oracles.
  A `BAT-IT` row never stands for one of them.
- **The composition gate and the true `text/html` paste.** They are `PARK` entries in the manifest (`BAT-PARK-1`/`-2`), asserted as
  parks by `BAT-IT-09` — **no row here measures them, and none may ever be recorded as a pass** (§10.6, RCA-11's carve-out).
- **`Backspace`-at-marker.** **Not owed** and not parked: DR-8 is blocked on `FR-29` (§11.3), so there is no row to write and a park
  would imply an obligation nobody holds. `MDL-IT-5`'s select-and-delete row is a different row and says so in its own limb
  (`docs/L3/batteries/unit-tests.md` §2).
- **The `MDL-UT-*` / `STG-UT-*` unit sets.** Envelope-class, their components', and structurally un-runnable here.

## 7. Findings this layer routes up

- **`BAT-N1` — D-123's reach is five legs, not one.** `verify-rich-caret.mjs:62-66`, `verify-release-021.mjs:142-146`,
  `verify-panes-live.mjs:70-74`, `verify-boot-open.mjs:78-82` and `verify-display-state.mjs:89-93` **all** resolve the pending
  promise with the raw message and **none** inspects `msg.error` (a repository search for an error arm returns 0 in all five).
  **Two of these ranges were printed wrong before this pass** (`release:148-153` and `boot-open:83-90` land on those legs'
  `evaluate` wrappers, not their clients — review `F-22`); corrected here and in `interface.md` §P0. `app/DEFECTS.md:20-22`
  files the defect against the rich leg only. The fix (`P0`'s one client in `lib.mjs`) closes all five at once; **the owner of
  `D-123`'s row is the coordinator's tracker**, because the entry's scope line is now stale. This page's own rows assume the shared
  client and would red against the five.
- **`BAT-N2` — `verify-panes-live.mjs` has the same inert `capabilityViolation` import the rich leg was filed for.**
  `app/DEFECTS.md:26` says so ("`verify-panes-live` has the same import-without-call"), so this is not new — it is recorded here
  because `BAT-IT-03` is the row that closes it and the row must run on **both** legs to be worth writing.
- **`BAT-N3` — the pinned row is at `verify.mjs:2344-2345`, not `:2343-2344`.** `:2343` is the *preceding* check (the payload's
  `text`/`module`/`caret`); the members assertion — `caret === 2 && typeof scroll === 'number' && dirty === true` — begins at `:2344`.
  The SPEC (`§11.6`) and the roster both cite `2343-2344`. **The extension lands on the `:2344` check** and the citation is corrected
  here (the SPEC is outside this component's write scope).
- **`BAT-N4` — the rich leg cannot see a renderer log at all.** `Runtime.enable` has **0** hits in `verify-rich-caret.mjs` (`READ`),
  and a module's **client half** writes `ctx.log` to the renderer console, never to stderr (`RECORDED`:
  `verify-release-021.mjs:112-140`). So `MDL-IT-9`'s "the refusal was **logged**" limb is un-assertable on the rich leg and needs a
  `Runtime.enable` + console buffer in the new one — which the shared session (`P0`'s `onEvent`) supplies. **Owner: this component**, and
  it is a precondition of `MDL-IT-9`, not a nicety.
- **`BAT-N5` — `battery-run.mjs`'s own `  PASS  BATTERY-EXIT` line is counted by `gate.sh`'s PASS census.** `gate.sh:67` counts
  `^  PASS` over the leg's log, and `battery-run.mjs:134` prints `  PASS  BATTERY-EXIT …` for every honest leg **into the same log**,
  so every leg's `passes=` figure is its row count **+ 1**. Harmless today (nothing compares the figure to an expectation) and
  recorded because `BAT-IT-08` computes a verdict count from a ledger and a future pass may try to reconcile the two. **Owner: the
  coordinator** (a harness cosmetic, not a row's claim).
