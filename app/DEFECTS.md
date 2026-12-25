# DEFECTS — foundation customizability missing for a full Astrographer replication

The replica in this project is the evidence: a set of modules loaded onto an otherwise
unchanged Provident-Electron. Where a capability could not be expressed, it is recorded
here with the symptom, the reproduction in this replica, the foundation cause (cited by
file and symbol/line) and a proposed fix shape. **Nothing in the foundation was patched.**

> **⟶ ADOPTION `2026-12-24` — `provident-electron@0.7.0` IS ADOPTED, AND IT IS ADOPTED *WITH A FINDING*: `D-136` (HIGH, upstream) is the pass's headline, not an afterthought.** Pack sha256 `7a66bc2c2036be84ffba561f40d1ea3f64779105fc0f7aa30393ec57d01070d4`, **30 entries**, **1,843,818 B**, published `2026-12-24T23:00:13.344Z`; the foundation tree at HEAD **`dfb74898`** packs to **the same bytes — zero differing files**; `app/package.json` **`^0.7.0`**, **installed `0.7.0`**, deployed from the **published package**, composed **`0.7.0` at `app/runtime/main/main.mjs:34274`** (byte-identical to the installed bundle), typecheck clean, profile reset; **double gate twice — `2681 s` / `1762 s` — and BOTH ENDED FAILED**: run 1 **`GATE: FAILED — display-1 display-2 rich`**, run 2 (`GATE_KEEP_PROFILE=1`) **`GATE: FAILED — display-1 display-2`**. **`D-136` is the red that matters** — `P30-C2c` fails **4 boots of 4** because the device-metrics **clear no longer restores the window's own 980** (`after:1000`), with the row's precondition **PASSING** (`before:980`), so the row is working and the release is the variable; on `0.6.0` **and** `0.5.1` the same leg was **30/30 in both runs**. **`D-133`'s slow-leg band has a SECOND manifestation** in the same gate (a durable-record read returning `null`/`{}` in the POL1 rows, run 1 only — annotated there). **Line-number drift, stated once:** this banner and `D-136` insert lines above every other entry, so **every** `app/DEFECTS.md:<n>` citation elsewhere is a HISTORICAL POINTER and **the row id is the authority**; re-read the line, never arithmetic. Readings: `app/FOUNDATION-UPDATE.md` (HUNDRED-AND-SIXTY-THIRD), `docs/next-steps.md` (the `0.7.0` DONE row), `docs/HANDOFF.md` (top section).

> **⟶ ADOPTION `2026-12-24` — `provident-electron@0.6.0` IS ADOPTED AND GATED** (installed + deployed from the **published package**, pack sha256 `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries, 1,795,588 B, `gitHead` `e13be2f0`; tree at that commit = **9 entries because `dist/` is gitignored** — structural — with one text delta, post-publish **CH-362 `cd0a4177`**, README only; composed `0.6.0` at `app/runtime/main/main.mjs:34272`; typecheck clean; profile reset; **double gate twice — `1923 s` / `1650 s`, 18 legs, 17 green both**; `rich` **226/226 twice** after the one-field settle fix, `777 s` / `511 s`). **So every clause in this file that says "the installed tree is still `0.5.1`" / "read from the TARBALL, not the installed tree" is a PRE-ADOPTION reading kept as filed (`RCA-8(c)`); the addresses are now the installed tree's own and were re-read here (unchanged). The five `main.mjs` shifts stay NON-UNIFORM (`+476`/`+528`/`+533`/`+493`/`+481`) — no constant.** The full readings are `app/FOUNDATION-UPDATE.md` (HUNDRED-AND-SIXTY-SECOND, RE-HEADLINE) and `docs/next-steps.md` (the `2026-12-24` DONE row); the acceptance rows are in `D-126` / `D-132` below. **LINE-NUMBER DRIFT, stated once:** this entry inserts lines above `D-126`/`D-132`, exactly as `D-133`'s insertion in `2548c8d` did — so **every** `app/DEFECTS.md:<n>` citation elsewhere is a HISTORICAL POINTER and **the row id is the authority**; re-read the line, never arithmetic.

## D-136 — **HIGH** (UPSTREAM, `provident-electron@0.7.0`): the device-metrics **CLEAR** no longer restores the window's own width — `before:980` (the row's own PRECONDITION **PASSES**) → `during:1000` → **`after:1000`** — so the paint receipt never advances and `P30-C2c` is RED on **4 boots of 4** across both gate runs; **the precondition limb is what makes this a defect and not an instrument**, and `0.6.0` + `0.5.1` were **30/30** on the same leg

**STATUS `2026-12-24` — FILED FROM THE DOUBLE GATE. NOTHING FIXED, NOTHING PATCHED, AND THIS IS NOT A PARK.** The owner is **upstream** (`docs/HANDOFF.md`), the row's guard is **unchanged** (no row's claim is weakened, no expectation is made absent-tolerant), and no foundation file was touched (`AGENTS.md` item 7).

**THE SYMPTOM, QUOTED FROM THE LEG'S OWN PAYLOAD** (`/tmp/opencode/gate-070-logs1/display-1.log:22`, run 1 boot 1 — the other three boots are byte-identical in the four width fields and in the four turns):

```
{"reading":{"own":980,"before":980,"during":1000,"after":1000,"widened":1000,
           "turns":{"settled":22,"metrics":22,"clear":22,"synthetic":22}},
 "reasons":["after:1000 — the clear did not put the viewport back at the window's own 980",
            "turns:{\"settled\":22,\"metrics\":22,\"clear\":22,\"synthetic\":22} — expected n → n+1 → n+2 → n+3 from the settled baseline 22"],
 "settled":{"label":"before","turns":[22,22,22,22,22,22],"stable":true,"turn":22}}
```

**Read plainly, in the row's own terms (four separate assertions, three of them failing):** the window's own width is **`own:980`** and the row measured **`before:980`** *before* applying its own override — so **the precondition the `0.6.0` pass added for exactly this failure (`D-130`) PASSES**, and the boot is a boot this row CAN test on. The override then **did** move the viewport (`during:1000`), and **the clear did not put it back** (`after:1000`, re-read 1.5 s later as `widened:1000`) — the one reading `D-130` used to explain the `0.5.0` reds is now the reading the RELEASE produces on a boot whose precondition is clean. And every one of the three triggers left the receipt at **`22`**: the override, its clear and the bare synthetic `resize` produced **no layout drive at all**, so the row's `n → n+1 → n+2 → n+3` never starts.

**WHAT THE ROW IS, so the claim is not read as more than it is.** `P30-C2c` reads the FR-28 paint receipt (`data-tile-layout`) from a **settled** baseline (five samples over 1.5 s agreeing, so nothing can be pending) and asserts that a device-metrics override, its **clear** and a bare synthetic `resize` each advance it by exactly one — `D-119`'s correction of `D-110`'s "the trigger is inert", with `D-130`'s precondition sample added on top. The row is `app/scripts/verify-display-state.mjs:525` (`p30OwnWidth = 980`), `:530-580` (the pure verdict `p30C2cVerdict` and the four live samples), `:547` (the `after !== own` reason this entry quotes). ⟨**Address re-read `2026-12-24` (`0.7.0`)**: the row's own comment still cites the window literal as `main.mjs:57437-57439` — a **HISTORICAL POINTER**, correct when the row was written; in `0.7.0` the same literal is **`main.mjs:59668-59670`**. **No script was edited by this pass**, so the stale comment is left standing and recorded here rather than repaired in place.⟩

**THE EVIDENCE, IN THE ORDER THAT MAKES IT A REGRESSION.**

| reading | release | `P30-C2c` | the payload |
| --- | --- | --- | --- |
| gate run 1, `display-1` + `display-2`, both boots each | **`0.7.0`** | **RED 4/4 boots** | `{own:980, before:980, during:1000, after:1000, widened:1000}`, turns `22/22/22/22` (`gate-070-logs1/display-{1,2}.log`) |
| gate run 2 (`GATE_KEEP_PROFILE=1`), same two legs, both boots each | **`0.7.0`** | **RED 4/4 boots** | **identical**, at an identical **`77.5 s`** per leg (`gate-070-logs2/display-{1,2}.log`) — so this is **not** the slow-leg correlate `D-133` records (`every red leg ≥845 s`): this red reproduces **fast** |
| the `0.6.0` double gate, same two legs, both runs | `0.6.0` | **GREEN 30/30 both runs** | `metrics:23, clear:24, synthetic:25, widened:980` |
| the `0.5.1` double gate, same two legs, both runs | `0.5.1` | **GREEN 30/30 both runs** | the same four-turn turnover |

**THE IN-LEG CONTROL, WHICH IS WHY THIS IS THE RELEASE AND NOT THE BOX.** In the SAME four boots the row **above** this one, `P30-C2` (three forced paints through the operator's own `view.commitZones`), is **GREEN**, and its own payload shows the receipt moving **`18 → 19 → 20 → 21`** (`before`/`after` per step, `"status":"committed"` each time) — on all four boots of both runs. **So the receipt exists, the drive runs, and the attribute increments on `0.7.0`;** only the **viewport** path is flat, and the field that says why is `after:1000`.

**THE CHANGED AREA — RECORDED, NOT ACCUSED.** The `0.6.0 → 0.7.0` `dist/` delta is small in the renderer and large in `main`:

| file | delta | size |
| --- | --- | --- |
| `dist/main/main.mjs` | **+2,005 / −308** | 58,045 → **59,742** lines |
| `dist/renderer/renderer.js` | **ONE insertion of +299 at `:19673`** (then relocation after it) | 30,525 → **30,824** lines |
| `dist/main/preload.cjs` | +10 | 543 → 553 |
| `dist/types/types.d.ts` | +5 | 916 → 921 |
| `dist/types/astral-contracts.d.ts` / `refusal.d.ts` | **new** | 750 / 91 lines |
| `docs/guides/astral-parity.md` | **new** | 256 lines |

The renderer's single insertion is the **shared astral contract block** (`ASTRAL_PUBLIC_COOKIES`, `ASTRAL_SCOPED_SERVICE_SCOPES`, `ASTRAL_PROFILE_ENTRIES`, bounds) mirrored into the renderer bundle at `renderer.js:19673` — a **data** block, and the row's mechanism (the `data-tile-layout` paint-receipt write) is not in it. **This is stated so the next reader does not have to re-derive it, and it is NOT a cause:** the viewport path's own bytes have not been compared, which is separating reading (b) below, and it is **not taken here**.

**TWO SEPARATING READINGS, NAMED AND NOT TAKEN.** Each is cheap and decisive; neither was run, and neither is claimed as a result.
- **(a) THE WHOLE-`dist` A/B on the same box, `D-130`'s arm (I) shape.** Compose `0.6.0`'s `dist/{main,renderer}` (`/tmp/opencode/pack060/package/dist/`) over **this app's own unmodified** `runtime/modules/` + `runtime/bin/` + `runtime/types/`, boot the **same** `verify:display` and read `P30-C2c`. **If it goes green → the release half owns the clear (upstream, `D-136` stands). If it stays red → the clear's failure is a function of this app's composed tree and the entry needs a second owner.** The arm is sound here for the reason `D-130` records: it moves **both halves** at once, so a difference is attributable to the artifact set rather than to one unchanged write.
- **(b) THE CLEAR PATH'S `file:line` IN BOTH BUNDLES, DIFFED.** `Emulation.clearDeviceMetricsOverride` (the CDP call the row makes at `verify-display-state.mjs:526`) restores the window's own width through whatever the bundle does on `resize`/`setBounds`; the same address must be read in `0.7.0`'s `dist/main/main.mjs` **and** in `0.6.0`'s, and the two hunks diffed. **No boot needed** — the read that says whether the viewport-restore path moved at all. **`D-130`'s arm (II) is the precedent** (a diff that answered a decisive negative for `0.5.0`); the `0.7.0` `main.mjs` delta is **+2,005 / −308 lines**, so this is a real read, not a glance.

**WHAT IS *NOT* CLAIMED.** That the astral contract block causes it (it is a data block, and the mechanism is elsewhere — unexamined). That the row is wrong (it is not: its precondition passed and its payload names a real fact). That the receipt is broken (`P30-C2` is green on all four boots with `18 → 19 → 20 → 21`). That any leg is green whose verdict said `fail` — **both display legs are FAILED in both runs** (`28` passes, `2` red per leg, one per boot). **And no workaround is proposed in this repo:** re-writing the row to accept `after:1000` would be exactly the absent-tolerance the `0.6.0` pass refused.

**LAYER (`RCA-12`).** **APP/assembled** — the deployed Electron app, a live CDP session, `Emulation.setDeviceMetricsOverride` / `clearDeviceMetricsOverride`, and the rendered page's own `window.innerWidth` and paint receipt. **Four boots, two gate runs.** Nothing here is an envelope-green and nothing here is a node reading.

**OWNER AND DISPOSITION.** **Upstream** (`provident-electron`), handed off in `docs/HANDOFF.md`'s top section with (a) and (b) as the readings the foundation's own pass should take; **the row's guard stays exactly as it is** in the meantime, and `docs/pending.md` records **no new park** (a defect is not a park).

**CROSS-REFERENCES.** `D-130` (the precondition this entry's pass proves was right, and the arm shapes (a)/(b) are borrowed from), `D-119` (the row's claim and its correction), `D-110` (the original park), `D-133` (the slow-leg band — this red is **not** in it), `D-135` (the instrument discipline that makes `before:980` trustworthy: a reading that could not see the width would say so, never `980`); `app/FOUNDATION-UPDATE.md` HUNDRED-AND-SIXTY-THIRD (both gate tables and the verdict lines); `app/FEATURE-MATRIX.md` §2a(xi) (the receipt row: **not consumed on `0.7.0`**); `docs/next-steps.md` (the DONE row and the ACTIVE A/B row).

## D-137 — **MEDIUM** (HOST-SIDE, `provident-editor-markdown`): an AGENT write that lands inside a live composition answers **`applied`** and is then **DISCARDED** — the agent-edit mirror adopts it into the model with **no `composing` gate**, and `compositionend` overwrites the model with the DOM text wholesale

**STATUS `2026-12-25` — FILED BY THE SESSION HANDOVER PASS, FROM READING THE SHIPPED BYTES OF THE DR-8 UNIT (`3756a52`). NOT FIXED; NO RED ROW YET.** Session id **`MD-1`** (`docs/HANDOVER.md`, the `2026-12-25` section §10(c)). This is the repo's own module (`app/modules/provident-editor-markdown/index.ts`), **not** a package defect, so it is fixed here and never handed off.

**THE THREE SITES, AS READ AT `aa4d631`:**

- **`ctx.action('editor-md-set', …)` — `index.ts:1133` — IS GATED:** `if (gatedInput(viewOf(arguments)) === true) return { status: 'deferred', reason: 'composing' }`. The operator's `input` def therefore cannot transform the model mid-composition. **Correct by ruling** (`SPEC §11.3`'s second observable).
- **the paint path — `index.ts:1058` — IS GATED:** `if (composing === true) return 'clean'`. The host's re-delivery therefore cannot write the pre-composition model over the text the IME still owns. **Correct by ruling.**
- **the AGENT-EDIT MIRROR — `index.ts:1110-1123` — IS *NOT* GATED:** `ctx.events.on(OWN_CHANGED, function (event) { … surfaces[id] = {text, caret, scroll, dirty}; current = id; })`. A main-half `editor_set` crossing to this side (the `D-377` unconditional far-side delivery) is adopted **whatever the composition state is**, and the **main half has already answered the tool call** — so the agent is told `applied`.

**WHY THE WRITE IS THEN LOST, which is what makes the answer a false report rather than a race.** `ctx.action('editor-md-composition', …)` at **`index.ts:1226-1238`** handles `compositionend` by reading the DOM (`serializeHtml(String(node.innerHTML))`) and calling `apply({documentId: current, text: text, …})` — **the DOM text, wholesale**. The DOM is the IME's until that moment, so it never contained the agent's characters; the model's copy of them is overwritten at the flush and no line reports it. **The composition path is right; the mirror's missing gate is what makes the agent's `applied` a claim the system does not honour.**

**THE FIX SHAPE (not taken here).** Give the mirror the same gate the other two sites have, and answer the crossing write **`deferred`** — `{status:'deferred', reason:'composing', documentId}` — rather than silently adopting it (or, if the ruled window is to be kept literally, queue the write for the `compositionend` flush and answer `deferred` until it lands). **Rows:** one envelope-class row per direction (an `editor_set` inside a synthetic `CompositionEvent` pair answers `deferred`; the model and the DOM agree after `compositionend`; a write after `compositionend` still lands), red-first in the leg's own `--units-only` grain — which is fake-clock and needs no boot, so the rows can red today.

**LAYER (`RCA-12`).** The finding is read from **module bytes** (no run). Its rows would be **ENVELOPE-CLASS**; nothing here is app-green and no boot was taken.

**CROSS-REFERENCES.** `D-126`/`FR-29` (the event-visibility gap that made the composition gate possible at all), `D-134` (the other DR-8 finding, fixed), `D-138` (the bound that governs the same window), `app/SPEC-markdown-live-syntax.md` §11.3 and §4's *"a transform must never fire mid-composition"*, `docs/HANDOVER.md` §10(c).

## D-138 — **MEDIUM** (HOST-SIDE, `provident-editor-markdown`): the composition gate's ONE bound lapses on **ELAPSED TIME**, not on **SILENCE** — a genuinely long IME run has the gate re-opened mid-flight and the transform starts firing inside the ruled window

**STATUS `2026-12-25` — FILED BY THE SESSION HANDOVER PASS, FROM READING THE SHIPPED BYTES OF THE DR-8 UNIT (`3756a52`). NOT FIXED; NO RED ROW YET.** Session id **`MD-2`** (`docs/HANDOVER.md`, §10(c)).

**THE MECHANISM, QUOTED.** `var COMPOSING_BOUND_MS = 8000` (`index.ts:923`). The bound is armed by `setComposing(true)` — i.e. by **`compositionstart`** — as a single `setTimeout` (`:931-937`) that logs `composition-stale` and re-opens the gate. It is **cleared and re-armed only by a later `setComposing(...)` call**, and the composition window has exactly one `setComposing(true)` in it: **nothing in the window re-arms the timer.** So the clock is the time since `compositionstart`, **not the time since the last evidence of an IME still working**.

**WHY THAT IS THE WRONG SUBJECT, in the module's own terms.** The bound exists for the STALE pair the comment names — *"a `compositionstart` with no `compositionend` is a stale pair (a crashed IME, or a synthetic probe whose end never came)"* — and that is a statement about a **lapse of activity**. An operator composing a long CJK run, or an IME with a slow candidate window, produces **continuous activity and no `compositionend` for as long as it takes**; at 8 s the gate re-opens **while the DOM is still the IME's**, which is exactly the state `SPEC §11.3` and `index.ts:1055-1058` forbid the transform (and the paint) to enter. **The consequence is the one the gate was built to prevent, delivered by the gate's own escape hatch.**

**THE FIX SHAPE (not taken here).** Re-arm the bound on **evidence of life** rather than shortening or lengthening it: a `compositionupdate` (the DOM emits one per candidate change) or any gated `input` arriving inside the window resets the timer, so **silence** — not duration — is what expires it. **Rows:** one envelope-class row per direction (a composition whose synthetic `compositionupdate`s arrive every 1 s for 20 s stays gated at t=12 s and t=20 s; a composition with NO event after `compositionstart` still lapses at the bound and logs `composition-stale` exactly once; the lapse still re-opens the transform). **The real-OS-IME limb is NOT an alternative to these rows** — it is the separate, still-PARKED row in `docs/pending.md`.

**LAYER (`RCA-12`).** Read from **module bytes**, plus the timer's own comment. Its rows would be **ENVELOPE-CLASS** with a fake clock; **no boot is needed and none was taken.** Note that this defect is **invisible to the current live-syntax rows**: `R2` drives a synthetic pair that completes well inside the bound, so no row can red it — which is why it is filed rather than assumed caught.

**CROSS-REFERENCES.** `D-137` (the same window, the other side), `D-126`/`FR-29`, `app/SPEC-markdown-live-syntax.md` §11.3, `docs/pending.md` (the real-OS-IME park, untouched by this entry), `docs/HANDOVER.md` §10(c).

## D-135 — **MEDIUM** (OUR INSTRUMENT, `verify-live-syntax-gate.mjs`): the leg's own INPUT DELIVERY is unsettled, so two consecutive runs of the SAME bytes RED on DIFFERENT rows — `A5` (`reached:0`) once, then `R1a precondition` + its two consequences — and neither red is attributable to the rule it names. **CLOSED `2026-12-24`** (found while landing `MD-4`'s `gate.sh` line; the fix is the `F-2` discipline ported from `verify-rich-caret.mjs`)

> **STATUS `2026-12-24` — FILED, and the block below is the as-filed reading (`RCA-8(c)`: nothing is rewritten).** **The closure is at
> the END of this entry** — the two runs' red sets, the two FURTHER red sets the port itself surfaced (`HB-2a`, then `R1b`/`A1.2`), the
> instrument's unit-grain red→green, and the four proof runs.

**STATUS `2026-12-24` — FILED, NOTHING FIXED, and the `gate.sh` line it was found under is left UNCOMMITTED because of it.** The
`MD-4` pass wrote the leg's line into the gate and then took the proofs; both readings are red, with **different red sets**:

| reading | how | rows | evidence |
|---|---|---|---|
| 1 | `bash scripts/gate.sh live-syntax-gate` (the new line, bound 600 s) | **`14 PASS · 1 FAIL`**, `172.3 s` | `A5` → `{"reached":0, …}`: the injected `window.getSelection` throw was **never reached**, the model stayed `# Title`, and the SECOND press fired the rule (`second:"Title"`) — i.e. the first press either never reached the def or reached it and returned before `blockAtCaret`; `A5` does not read the leg's own key recorder (`__keys`), so the red cannot tell those apart |
| 2 | `node scripts/verify-live-syntax-gate.mjs` (direct, same bytes) | **`10 PASS · 3 FAIL`** | `R1a precondition` → `{"model":"Title","html":"<p>Title</p>", …}`: the setup's `Input.insertText '# '` **never landed**, so the run's `A1.1` and `R1a` fail as its consequences. **`A5` is GREEN here with `reached:1`** — the row that red in reading 1 |

**The two runs agree on everything else**: the open row, `R1b`, `A1.2`, `HB-1 precondition`/`HB-1a`/`HB-1b`, `HB-2a`/`HB-2b`, `R2`,
the real-OS-IME park (printed, never counted) and the teardown (`{"quit":"sent","closed":true,"browserGone":true,"exited":true}`).
**Nothing in the module or the leg changed between the readings** (`git status --porcelain` at the time: `scripts/gate.sh`,
`scripts/lib.mjs`, two harness scripts and the docs — the leg's own file untouched, and the only `lib.mjs` change is an ADDED export
the leg does not call).

**Suspected cause — the leg has the `F-2` instrument class that `d984fbc` fixed in `verify-rich-caret.mjs` and never ported here.**
Three of its input sites take a fixed sleep and believe it: the `R1a` setup types the marker run with `Input.insertText` +
`await sleep(600)` and then reads the model ONCE (`:369-372`), with **no affirmative-zero read-back and no re-dispatch**; `A5` presses
once and reads its own counter, **never `keyCount()`/`__keys`**, so "the press was dropped" and "the body swallowed it" are the same
observation; and `placeCaretAtBlockStart` is taken **before** the arming `evaluate`, so a paint that re-mints the surface between the
placement and the press can leave the keydown landing outside the def. Both readings ran on a box whose boot was `12,749 ms` and
`5,900 ms` (the leg's own green runs were `65.6–151.8 s` total) — the same wall-clock correlation `D-133` records at `:41`.

**Proposed fix shape (NOT applied).** (1) the run's `Input.insertText` sites get `richSettle`'s shape: read to a settle, answer
**unreadable** rather than "0 characters", and re-dispatch **once** only on an affirmative zero (never on a missing read); (2) `A5`
asserts the press was DELIVERED (`keyCount() > 0` for that press) as a **precondition** beside `reached > 0`, so a dropped press reds
as a harness fact, not as the rule; (3) the caret placement is re-taken **after** the fault is armed (or the placement is verified by
`document.activeElement === surface && getSelection().isCollapsed` immediately before the press). Each is a **precondition
strengthening** — no row's claim weakens.

**No foundation row moves, and this is not a `provident-electron` item:** the defect is in our battery's delivery and read.

### STATUS `2026-12-24` — **CLOSED: the `F-2` discipline PORTED (instrument only; no row's claim changed)**

**THE RED SETS, IN ORDER, ARE THE WHOLE ARGUMENT.** The two as-filed readings disagreed on WHICH row; the port surfaced two more,
on rows the pass never touched, and each one was a DELIVERED press whose effect was never read:

| # | how | red | the reading that explained it |
|---|---|---|---|
| 1 | `bash scripts/gate.sh live-syntax-gate` (as filed) | `A5` `reached:0` | the injected fault was never reached — the row could not say whether the press was dropped, the caret was gone, or the body refused |
| 2 | `node scripts/verify-live-syntax-gate.mjs` (as filed) | `R1a precondition` + `A1.1`/`R1a` | the setup's `Input.insertText '# '` never landed; one unconfirmed read after a fixed `sleep(600)` called that a zero |
| 3 | the SAME leg after the typing instrument was ported (first of the double run) | `HB-2a (CONTROL)` — DOM and model both still `Title` | a `Backspace` the recorder SAW, at a caret the leg had just placed, refused by Chromium's editor: the row read the surface once and believed it |
| 4 | the SAME leg through `bash scripts/gate.sh` | `R1b` + `A1.2` — model still `Intro\n\n# Title`, block still `<h1>` | a delivered press the marker rule never acted on: the caret the row placed was not what the press MET, and nothing said so |

**WHAT WAS PORTED (`app/scripts/verify-live-syntax-gate.mjs`, exactly the `d984fbc` shape).** (1) **A read can answer UNREADABLE** —
`readOnce`/`surfaceTextRead` answer `{readable:false, reason}` for a missing/detached node, a throwing read or a non-text value, never
`0`. (2) **Settle, then conclude** — `settleRead` accepts a reading only when two consecutive readable reads AGREE across a quiet window
(`600 ms` floor / `3,000 ms` cap, earned by the leg's own clock through `settleBound` and PRINTED for every row). (3) **The one
re-dispatch is taken only on an AFFIRMATIVE zero** (the settled text is still the pre-type text), announced, and the page must then have
gained **exactly `text.length`** — a DOUBLED character FAILS (`exact:false`, `typed:false`). Every `Input.insertText` site (the `# `
setup, the `# T` bare-text setup, the A5 setup, R2's `X`) goes through `typeIntoSettle`; the model reads of the three typed preconditions go
through a bounded `settleModel`. (4) **`A5` reads its own recorder** — `faultReading({keysSeen, reached, thrown, uncaught})` separates a
MISSING recorder, a DROPPED press, a press the body NEVER REACHED, and a throw that ESCAPED the listener; the fault now counts its own
calls AND throws and the page counts uncaught errors while it is armed, and the caret is placed LAST through the saved original so the
probe is never spent by the instrument. (5) **Every row prints its reading** — `keys seen / reached surface / cancelled / caret at
dispatch / quiet window / bound / waited / reads / firstSaw / saw / exact / re-pressed`.

**AND THE KEY INSTRUMENT, for the two reds the text instrument could not explain** (`__keys` now also records the dispatch-time target
and CARET, plus a bubble-phase `defaultPrevented` count; `pressForEffect` reads every press's effect to a settle and re-presses ONCE,
announced, only on a cause the page names — a press that never arrived, a press that did not meet the caret the row placed, or a
browser default that moved nothing; a press a handler CANCELLED, or one that met its precondition and moved nothing, is the APP's own
answer and is **not** re-pressed). **No row's claim was weakened:** the fixed sleep stays the FLOOR of the window, every added limb is a
precondition, and each row's exact string (`Titl`, `TitleX`, `Title`, `Intro\n\nTitle`, `T`) is untouched.

**RED FIRST at the instrument grain (`RCA-1`).** `node scripts/verify-live-syntax-gate.mjs --units-only` — a new flag that drives THESE
functions with an injected clock and read sequence, no boot — against a faithful transcription of the SHIPPED instrument:
```
  FAIL  …a read that lands on NO NODE answers UNREADABLE… — {"dispatched":2,"redispatched":true,"unreadable":false,"saw":0,"after":"","typed":false}
  FAIL  …a read taken MID-REPAINT… is exactly +1 — {"dispatched":2,"reads":3,"redispatched":true,"firstSaw":0,"saw":0,"exact":true,"typed":false}
  FAIL  …when the ONE re-dispatch types the character TWICE the row FAILS — {"dispatched":2,"redispatched":true,"saw":2,"exact":true,"typed":true}
  FAIL  …the quiet window keeps 600 ms as its FLOOR and stops at the 3,000 ms CAP — {"at0":600,"at5s":600,"at65s":600,"at600s":600}
  FAIL  …A5's reading separates MISSING recorder / DROPPED PRESS / NEVER REACHED / HELD / ESCAPED — […,"THE THROW ESCAPED","ok":true]
  (5 FAIL · 2 PASS, exit 1 — the last one is the measured class: a throw that ESCAPED the listener read as a PASS)
```
**GREEN, same grain: `7 PASS · 0 FAIL`, exit 0** (`saw null`/`unreadable` for the blind read; `firstSaw 0 → saw 1, exact` for the
mid-repaint sample; `saw 2, exact false, typed false` for the doubled character; `at65s 3000`; the five fabricated A5 arms).

**THE FOUR PROOF RUNS (the sequencing rule's condition, met).**
| run | reading |
|---|---|
| `node scripts/verify-live-syntax-gate.mjs` (1 of 2) | **`21 PASS · 0 FAIL`**, exit 0, `ALL CHECKS PASSED`, 1 PARK |
| the same bytes again (2 of 2) | **`21 PASS · 0 FAIL`**, exit 0, **the row set byte-identical** (21/21 lines diff clean) |
| `bash scripts/gate.sh live-syntax-gate` | **`exit=0 passes=22 verdict=pass total=178.3 s`**, `GATE: EVERY SELECTED LEG PASSED` |
| `bash scripts/gate.sh corpus-unit live-syntax-gate` | `corpus-unit exit=0 passes=155 total=28.4 s` then `live-syntax-gate exit=0 passes=22 total=188.4 s`, `GATE: EVERY SELECTED LEG PASSED` |

(`passes=22` = the 21 `PASS` rows + `battery-run`'s own `BATTERY-EXIT` row.) The leg's rows read `21` now: **7 INSTRUMENT** (the unit
grain, printed in the app run too, fake clock, no boot) + **13 APP/assembled claims** + the teardown row. **LAYER (`RCA-12`): the seven
instrument rows are INSTRUMENT (no app, no socket); every driven row stays APP/assembled.** `npm run typecheck` clean;
`verify-bridge-capability-unit` **68/68** and `verify-battery-exit-unit` **13/13** unchanged.

## D-134 — **HIGH** (HOST-SIDE, `provident-editor-markdown`): the Backspace-at-marker rule CANCELS the key and deletes **NOTHING** on the NEW-DOCUMENT path, and DISCARDS the deletion's own answer — **FIXED `2026-12-24`** (independent review `HB-1`)

**STATUS `2026-12-24` — FIXED (host side), rows red-first then green.** **Symptom.** On a document the operator has just opened
EMPTY, the surface is painted with `innerHTML = ''`, so the first characters typed land in a **bare text node that is a DIRECT child
of the surface**, and `paintRendered`'s focused short-circuit keeps it bare (the model holds the marker-only `# T`, the DOM holds the
text `# T`). ONE Backspace with the caret at that text's start did **nothing at all**: the key was swallowed, the model did not move,
and the operator saw a dead key.

**Reproduction.** `app/scripts/verify-live-syntax-gate.mjs` rows `HB-1 precondition` / `HB-1a` / `HB-1b` (APP/assembled): empty the
model through the SOURCE arm (the rendered door refuses blank-over-content by design), focus the rendered surface, `Input.insertText
'# T'`, place the caret at the bare text's start, press a real `Backspace`. On the pre-fix bytes: model `# T` → `# T`, DOM `# T`
→ `# T` (`marker-run-removed` returned over an unchanged model); `FAILED: 2 check(s)`.

**Cause (read from the bytes).** `blockAtCaret` walked `range.startContainer` up to the surface and returned the **TEXT node**
(the new path's shape) as “the block”; `dropLeadingText` then built `document.createTreeWalker(block, SHOW_TEXT)` — a walker
**rooted on a text node** never yields its own root and a text node has no child, so the loop deleted NOTHING and returned `false`
— and the caller **discarded that answer** after calling `view.preventDefault()` one line earlier. Two independent mistakes, each
sufficient: the missing text limb, and the cancel-before-mutate order.

**Fix shape (landed).** (1) `dropLeadingText` takes the **text-node limb** (a bare text child's run is deleted like any other run,
across nodes); (2) **mutate first, cancel second** — `preventDefault()` is reached only when `deleted === true`, and a press the
rule cannot use answers `{status:'ignored', reason:'nothing-to-delete'}` **before** cancelling so the browser's default stands;
(3) `blockAtCaret` documents the bare-text child as a legal answer and the heading limb's `replaceChild` is stated as **the
deletion itself** (the retag `LO-2` — `flushHeading` re-derives the run from the tag). **The same pass adds the two POSITIVE
CONTROLS the six DR-8 rows lacked** (`HB-2`): `HB-2a` an ordinary Backspace inside a block (`Title` → `Titl`, model follows) and
`HB-2b` a **real character KEY** (`keyDown` carrying text, `Title` → `TitleX`) — an unconditional `preventDefault()` fails both.
Module `1.2.0` → **`1.2.1`**. **Rows:** `HB-1a`/`HB-1b` red on the old bytes, green after; `HB-2a`/`HB-2b` green in BOTH runs
(controls). **LAYER (`RCA-12`): APP / assembled** — a real CDP press on the spawned app, the model read back over HTTP; nothing
here is envelope-green.

## D-133 — MEDIUM (OUR SIDE, `verify:rich`'s `D-95 live` block, with the cause NOT asserted): FIVE rows that guard the record-save path are RED on BOTH `0.5.1` gate runs at the SAME line numbers (185–195), starting from a SETTLE TIMEOUT on the typed-Q save (`body 242` vs `model 243`), where the `0.5.0` gate had the same 225-row set GREEN — the tree changed between the two gates (`a591520`, Unit 0, `provident-editor-markdown/index.ts` +98) — **OPEN / TRIAGE** ⟨**RE-READ `2026-12-24` (the `0.6.0` adoption pass): the cause was OURS — the settle predicate — and it is FIXED in commit `2548c8d`; `rich` then read `226/226` TWICE (`777 s` / `511 s`, `GATE: EVERY SELECTED LEG PASSED`, zero `FAIL`, `did not settle` **0** per log) inside a double gate whose other 17 legs were green in both runs (`1923 s` / `1650 s`). The five rows are GREEN; the entry is kept as filed and this annotation is its closure**⟩
⟨**RE-READ `2026-12-24` (the DR-8 unit's independent review — A THIRD reading, and it is RED AGAIN): the FIVE rows reproduce EXACTLY** — same five labels, same **line numbers 185–195**, same first reading (`{"body":242,"baseline":242,"model":243}`), `221 PASS · 5 FAIL` of the leg's 226 — **on a head this unit's diff does not reach the record-save path from** (the markdown module's only new gate, `paintAll`'s `if (composing === true) return 'clean'`, is unreachable unless a `compositionstart` reached `editor-md-composition`, which `verify:rich` never dispatches; the three new stage defs bind `editor-md-surface` only). **THE CORRELATE THIS FILE ALREADY NAMES IS THE EXPLANATION: this leg's total was `1059.9 s` — over the `≥845 s` RED threshold recorded at `:121` below (`every red leg is ≥845 s, every green leg is ≤723 s`) — on a box whose `verify:live-syntax-gate` runs take `151.8 s` where the unit's took `65.6–81.4 s`.** So the settle predicate `2548c8d` fixed is **time-bounded, not time-independent**: it holds on a fast box and lapses on a slow one. **DISPOSITION: the `FIXED` above stands for the box it was measured on; the entry is RE-OPENED as `OPEN / TRIAGE — FLAKE, WALL-CLOCK-BOUND`** with the fix shape being a settle predicate that does not spend a fixed wall-clock budget (or a leg whose budget scales with the measured per-row cost), **NOT** a re-read of the five rows. **No DR-8 attribution is claimed and none is supported.**⟩

⟨**RE-READ `2026-12-24` (the INSTRUMENT PASS — the bound is FIXED, the leg is STILL RED, and it is red for a NEW reason of OURS): `scripts/verify-rich-caret.mjs` now bounds every `D-95 live` wait on the LEG'S OWN ELAPSED CLOCK** — `richBound = min(90 s, max(floor, elapsed × 0.1))`, with each wait's old fixed figure kept as its **FLOOR** (no row's claim weakened) — **and the chosen figure is PRINTED for every wait**; the typing instrument (**`F-2`**, the DR-8 review's MEDIUM, `archive/reviews/2026-12-24-dr8-review-and-doc-review.md:45`) re-dispatches **ONCE** when the page's own text did not move and says so out loud. **The double `rich` gate ran TWICE on the same bytes: `229 PASS · 3 FAIL` in BOTH (`1118.1 s` / `860.8 s`), the SAME three labels in both.** **THE BOUND DID ITS JOB — the printed readings are the proof:** run 1's typed-Q wait chose **`77,473 ms`** at a leg elapsed of `774,728 ms`, run 2 chose **`52,901 ms`** at `529,011 ms`, and in both the record MOVED inside its window (`body 242 → 244`). **The three reds are the NEW INSTRUMENT'S OWN DEFECT, not the chain's:** the typed-Q row reads the surface's text **400 ms after the insert** — a window in which the apply/repaint is mid-flight — and it read NO CHANGE (`typing re-dispatched: page saw 0 characters`), so the ONE re-dispatch typed a **SECOND `Q`** (`242 → 244`), and the three rows that require exactly `baseline + 1` (`243`) fail on `244`. The typed-Q row also carries `saw === 1` now, which is why a doubled body can never read as a pass. **DISPOSITION: `D-133` STAYS `OPEN`, and NOTHING WAS COMMITTED.** The fix shape is the INSTRUMENT'S READ, never the bound: a read that cannot see the surface, or reads inside the repaint window, must answer **"unreadable"** and must never answer "0 characters"; the one re-dispatch may be taken only on an AFFIRMATIVE zero (and only after the page's text has been re-read to a settle); and after it the page must have gained **EXACTLY `text.length`** — a doubled character is an instrument fault that FAILS, never a pass.⟩

⟨**RE-READ `2026-12-24` (THE INSTRUMENT'S READ — the pass that FIXED it, and D-133's record-save rows are GREEN on both runs): the defect the entry above diagnosed was THE INSTRUMENT'S READ WINDOW, and it is now fixed in `scripts/verify-rich-caret.mjs`.** (1) **A READ CAN SAY UNREADABLE**: `richReadOnce` answers `{readable:false, reason}` for a missing/detached node, a read that throws, or a value that is not text — **never `0 characters`** — so "the surface says zero" and "I could not see the surface" are different answers. (2) **SAMPLE TO A SETTLE**: `richSettle` takes a reading only when two CONSECUTIVE readable reads AGREE across a quiet window (`600 ms` floor, `3,000 ms` cap, earned by the leg's own clock through the same `richBound`), so a snapshot taken while the apply/repaint is mid-flight is a SAMPLE and never a conclusion; an **affirmative zero** is that settled text still being the pre-type text. (3) **ONE RE-DISPATCH, ONLY ON AN AFFIRMATIVE ZERO**, announced (`typing re-dispatched: page saw 0 characters ('<label>')`), and the row now requires the page to have gained **EXACTLY `text.length`** (`exact`/`typed`) — **a doubled character FAILS**. The ledger lines, the scaled bound, `saw === 1` and the exact `+1` predicates are untouched. **THE UNIT GRAIN (new `--units-only`, fake clock / stub readers — RED on the shipped instrument, GREEN after: 15 rows, 0 FAIL):** red — `{"dispatched":2,"redispatched":true,"saw":0,"after":"","typed":false}` (a `null` read coerced to `''` and became an affirmative zero), `{"dispatched":2,"redispatched":true,"firstSaw":0,"saw":0,"typed":false}` (a mid-repaint read counted as a zero), `{"dispatched":2,"redispatched":true,"saw":2,"typed":true}` (**a doubled character read as a PASS**); green — `{"dispatched":1,"redispatched":false,"unreadable":true,"saw":null}`, `{"dispatched":1,"firstSaw":0,"settled":true,"saw":1,"typed":true}`, `{"dispatched":2,"redispatched":true,"saw":2,"exact":false,"typed":false}`. **THE TWO `rich` GATE RUNS ON THE SAME BYTES: `235 PASS · 0 FAIL` in BOTH (`422.4 s` / `801.4 s`, `GATE: EVERY SELECTED LEG PASSED`, `did not settle` **0** in both), and the typed-Q instrument line is the same READING in both** — run 1 `quiet window 3000 ms (leg elapsed 284,392 ms), before 242 chars, first read +1, settled true after 1 reads, saw 1, exact true, re-dispatched false`, run 2 identical at a leg elapsed of `592,846 ms` — with the record at `body 243` vs `baseline 242` (exactly one character gained, **no second dispatch in either run**). The scaled bound was not exercised to its cap this time (the typed-Q wait chose `29,084 ms` at `290,842 ms` and `59,964 ms` at `599,643 ms`), which is the point: it is a function of the leg's clock, not a number that happened to be big enough. **DISPOSITION: `D-133` is CLOSED for the record-save rows and for the typing instrument**; `npm run typecheck` clean. **NO INDEPENDENT REVIEW RAN on this pass** (no adversarial sub-agent, no blind-greens writer, no documentation reviewer) — the pass is one implementer's own red→green→double-gate, and that is recorded as the gap it is.⟩

⟨**RE-READ `2026-12-24` (the `0.7.0` adoption pass — THE SLOW-LEG BAND HAS A SECOND SHAPE, and it is NOT a settle timeout): three POL1 rows went RED on run 1 alone, and every one of them reports an `after` that is `null` or `{}` — a DURABLE-RECORD READ THAT RETURNED NOTHING, where the shape this entry has been chasing for three passes is a WAIT THAT EXPIRED.** The pass's `rich` leg ran **`232 PASS · 3 FAIL` at `1167.4 s`** on run 1 and **`235 PASS · 0 FAIL` at `414.6 s`** on run 2 (`GATE_KEEP_PROFILE=1`) — same bytes, same box, one run over this entry's own `≥845 s` threshold and one under it. The three reds, quoted (`/tmp/opencode/gate-070-logs1/rich.log:188-191`):

```
  FAIL  POL1-ENGINE live: a REAL mouse press on the engine control writes the durable record … — {"before":"required","after":null}
  FAIL  POL1 live: a REAL press on `settings-policy-agent-approval-deny` moves the DURABLE record … — {"pressed":{"x":920,"y":265,"railScrollTop":0,"bodyScrollTop":180,"hit":"settings-policy-agent-approval-deny"},"before":"propose","after":null}
  FAIL  POL1 live: the pane restores the default (a real press on `propose` writes it back) … — {"before":{"requireSession":true,"agentMayApprove":"propose","engine":"optional","topK":9,"stageMode":"rich"},"after":{}}
```

**WHY THIS IS A DIFFERENT MANIFESTATION AND NOT A RE-READ OF THE SAME ONE.** (1) **Nothing expired** — none of the four `did not settle` / bound lines this entry's readings lean on is present in run 1 (`[verify-rich-caret] D-95 bound …` lines print their own waits and all of them concluded; the typed-Q instrument line reads `settled true after 1 reads, saw 1, exact true, re-dispatched false`). (2) **The read ANSWERED, and answered with nothing:** the third payload's `before` is the WHOLE six-member record (`requireSession:true`, `agentMayApprove:"propose"`, `engine:"optional"`, `topK:9`, `stageMode:"rich"`) and its `after` is `{}` — the same call, in the same block, second and later in time, extracted **no** members; the other two read a single member that is `null` where a string stood. (3) **The PRESS landed and the pane moved** — the row between the two reds is GREEN in the same block (`POL1 live: the pane repaints from the record after the press` → `{"value":"session: required · agent: deny"}`, `is-selected` moved), so the failure is in the durable read (`provident.data.read`, `tier:'file'`, `['workspace']` — `scripts/verify-rich-caret.mjs:2726-2738`), not in the click and not in the app's own writer.

**DISPOSITION: unchanged — nothing is re-opened, no status moves.** `D-133` stays **CLOSED for the record-save rows and the typing instrument** (the `0.6.0` gate read `226/226` twice on its own row set, and this pass's run 2 is **`235/0`** on a larger one), and the band stays **OPEN** as the filed reading `OPEN / TRIAGE — FLAKE, WALL-CLOCK-BOUND`. What this annotation adds is the signature: **a red in the band may now arrive as an empty durable read, not only as an expired settle**, so a future triage that checks "did any bound expire?" and finds none has NOT excluded the band. **The reading that would separate them is named and NOT taken:** a timestamped instrument on that one call (dispatch → file write → `corpus-changed` → the read's own return) across a fast and a slow boot, i.e. the same "the save chain instrumented with timestamps" this entry has owed since `2026-12-23`.⟩

**STATUS `2026-12-23` — FILED FROM THE DOUBLE GATE, NO CAUSE ASSERTED, NOTHING FIXED.** This is a **new red** first seen on the `0.5.1`
adoption's gate. **It is not attributable to `0.5.1`**: that release is documentation-only, its `dist/` differs from `0.5.0` in **three
files, one line each** (the inlined version string), `main.mjs` is 57,512 lines in both and **no line number moved**. **What did change
between the two gates is this tree** — `a591520` (`2026-12-23 09:42`) carries Unit 0's `D-117`/`D-127`/`D-128`-markdown fixes to
`app/modules/provident-editor-markdown/index.ts` (**+98**), committed in the same commit that RECORDS the `0.5.0` gate's `rich` 225/225
green (whose logs are `03:30`). So the honest frame is: **the 225-row set was green before the editor change and is 220/225 after it**,
and the five that flipped are exactly the rows that exercise the save the change touches.

**THE READING (both runs, verbatim from `/tmp/opencode/gate-051-{1,2}/rich.log`, lines 185–195).** Five `FAIL`, and **the first one's
preceding line is the instrument naming its own reason**:

```
[verify-rich-caret] D-95: 'the typed Q saved' did not settle — {"mode":"markdown","surfaceMode":"wysiwyg","documentId":"home","body":242,...}
  FAIL  D-95 live: one real keystroke in the rendered document reaches the RECORD (the save lands …) — {"body":242,"baseline":242,"model":243}
  FAIL  D-95 live: the toggle round trip keeps the document in BOTH arms … — {"sourceLength":243,"model":243,"rendered":243,"body":243}
[verify-rich-caret] D-95: 'mode html' did not settle — {"mode":"rich","surfaceMode":"wysiwyg","documentId":"home","body":243,...}
  FAIL  D-95 live: the mode press does NOT empty the corpus record … — {"after":243,"before":242,"recordHtml":0}
  FAIL  D-95 live: after a close/re-open the record STILL carries the typed character … — {"mode":"markdown","body":243,...}
  FAIL  D-95 live: the surface round trips left the record UNTOUCHED … — {"body":243,"before":242}
```

**The shape, stated without a diagnosis:** the MODEL advances by one (242 → 243) and the RECORD does not (`body` stays 242); the row's own
settle wait for *"the typed Q saved"* expires; and the mode-press row reports **`recordHtml: 0`** — the record's html EMPTY while the body
carries 243 characters, which is `D-95`'s original symptom class (`D-95`'s fix is *"the editor's model refuses a blank over content"*).
**The four rows after the first are dependent** (they read a record the first never wrote), so this is **ONE root row plus four
consequences**, not five independent defects. **`surfaceMode: wysiwyg` under `mode: markdown`** is in the payload and is the one state the
`0.5.0`-green run may not have had.

**THE TWO READINGS THAT SEPARATE "OUR MODULE" FROM "OUR INSTRUMENT" (one has since been TAKEN — see the annotation below; the other is still owed).**

- **(i) The pre-Unit-0 artifact A/B.** Build the editor module from `git show a591520^:app/modules/provident-editor-markdown/index.ts`,
  deploy it over `dist/modules/provident-editor-markdown.json`, and re-run `npm run verify:rich` alone. **If the five rows PASS on the old
  artifact → the Unit 0 change is implicated (host-side, fixed here). If they FAIL on both → the instrument's settle window or the leg's
  ordering is implicated (host-side harness, `D-123`'s no-`msg.error`-inspection family).** Either way the fix lands in this repo, never in
  the package.
- **(ii) The settle-window read.** The row waits on *"the typed Q saved"*; the leg prints its own settle reason. A read of the row's
  bound against the save path's debounce (the markdown module's save is a `provident.data` write, and the `0.5.1` double gate's run-2
  `template` leg took **three `realm-timeout` retries — `D-94`'s line, a different leg**) would say whether the save is SLOW
  or ABSENT. **The `realm-timeout` family is live in that gate** and is the first thing to exclude before blaming the model clause.

**WHAT IS *NOT* CLAIMED.** That Unit 0 broke it (unproven); that the foundation changed (refuted by provenance); that the rows are wrong
(they are `D-95`'s own guards and they read a real record). **A hermetic green does not touch this:** Unit 0's own leg is
**ENVELOPE-CLASS** (42/42 under fake hosts — this pass re-ran it post-bump and it is still 42/42), and it **never renders the live DOM**;
this entry is exactly the `RCA-11`/`RCA-12` gap — envelope-green with the assembled rows red — restated in one place so the next pass does
not read the 42/42 as a clean bill of health for the save path.

**LAYER (`RCA-12`).** **APP/assembled** — the deployed app, live CDP, a real keystroke on a rendered document, the record read back
through the app's own store. Both runs.

**CROSS-REFERENCES.** `app/DEFECTS.md` **`D-95`** (the fix this guards), **`D-94`** (the retryable-arm crash that fired in the same gate,
`template` leg), **`D-123`** (the CDP client that cannot see `msg.error`); `app/FOUNDATION-UPDATE.md` HUNDRED-AND-SIXTY-FIRST (the gate
table that produced this reading); `app/README.md`'s `0.5.1` gate paragraph.

### ANNOTATION `2026-12-23` (later the same day) — **READING (i) TAKEN: the pre-Unit-0 artifact A/B. `Unit 0` IS *NOT* THE SEPARATOR; the tree that changed between the gates is not the variable.** NOT FIXED, nothing committed; the entry above stands as filed.

**THE A/B, EXACTLY AS FILED.** Working tree at `1dae509` with the adoption pass's **11** uncommitted files untouched (nothing staged, stashed or
reverted); **one file** varied — `app/modules/provident-editor-markdown/index.ts`, swapped to
`git show a591520^:…` (**1,032 lines**, sha256 `dd1cac04…0bdf46`) and then restored to
`git show a591520:…` (**1,100 lines**, sha256 `f6be1e3d…c11683` — **the sha256 recorded before the swap**). The swap is visible in the
artifact, not just the source. **No byte size is quoted for either side: the composed module is NOT size-stable** (the same source built
twice in this pass read `83,930 B` and `84,024 B`), so the **`sha256` restore proof below is the whole claim** and a size would be a second
claim the readings do not support. Both sides: `npm run modules` →
`npm run deploy`, and deploy printed **`[deploy] artifact source: the published package
(/var/home/rarasey/Projects/Astrographer/app/node_modules/provident-electron/dist)`**, installed **`provident-electron = 0.5.1`** — so the
A/B holds the foundation **constant at `0.5.1`** and varies the editor alone.

**THE PRE-UNIT-0 RESULT (the leg that decides the hypothesis): RED, TWICE, THE SAME FIVE ROWS.** `bash scripts/gate.sh rich`, logs
`/tmp/opencode/d133-pre-unit0-rich-{1,2}.log`:

| leg | wall clock (`[battery-run] … total=`) | rows |
|---|---|---|
| pre-Unit-0, run 1 | **984.2 s** | **220 `PASS` / 5 `FAIL`**, `rich exit=1`, `GATE: FAILED — rich` |
| pre-Unit-0, run 2 | **845.3 s** | **220 `PASS` / 5 `FAIL`**, `rich exit=1`, `GATE: FAILED — rich` |

Rows, verbatim (both logs, lines 185–195 — **the same line numbers as the `0.5.1` gate**):

```
  FAIL  D-95 live: one real keystroke in the rendered document reaches the RECORD … — {"body":242,"baseline":242,"model":243}
  FAIL  D-95 live: the toggle round trip keeps the document in BOTH arms … — {"sourceLength":243,"model":243,"rendered":243,"body":243}
  FAIL  D-95 live: the mode press does NOT empty the corpus record … — {"after":243,"before":242,"recordHtml":0}
  FAIL  D-95 live: after a close/re-open the record STILL carries the typed character … — {"mode":"markdown","body":243,"painted":243,"title":"Home"}
  FAIL  D-95 live: the surface round trips left the record UNTOUCHED … — {"body":243,"before":242}
```

The settle line is **character-for-character identical** to the `0.5.1` gate's (`/tmp/opencode/gate-051-1/rich.log:184` vs
`d133-pre-unit0-rich-1.log:184`): `body 242`, `mdSurface.text 243`, `mdSource 243`, `htmlSource 249`, `pageStanding true`, chips
`628/645`, `stageBottom 646`. **A different editor producing the same state, to the character, is not the signature of an editor defect.**

**THE CONTROL (Unit 0 restored, step 5): 225/225 GREEN.** `/tmp/opencode/d133-with-unit0-rich.log`, `rich exit=0`, **`total=722.6 s`**,
`GATE: EVERY SELECTED LEG PASSED`; the deciding row reads `{"body":243,"baseline":242,"model":243}` and the consequence rows read
`{"after":243,"before":243,"recordHtml":0}`, `{"body":243,"before":243}`. **The same editor bytes that were red twice at 961.9 s /
1,159.6 s are green at 722.6 s.**

**THE CROSSING IS PARTIAL — NOT A 2×2 (every figure read from a log; layer: the `rich` leg is APP/assembled, the hermetic `verify:editor-defects-unit` leg is envelope).**

| editor | foundation | leg wall clock | outcome | source |
|---|---|---|---|---|
| Unit 0 | `0.5.1` | 961.9 s | **220/225** | `/tmp/opencode/gate-051-1/rich.log` |
| Unit 0 | `0.5.1` | 1,159.6 s | **220/225** | `/tmp/opencode/gate-051-2/rich.log` |
| pre-Unit-0 | `0.5.1` | 984.2 s | **220/225** | `d133-pre-unit0-rich-1.log` |
| pre-Unit-0 | `0.5.1` | 845.3 s | **220/225** | `d133-pre-unit0-rich-2.log` |
| **Unit 0** | **`0.5.1`** | **722.6 s** | **225/225** | `d133-with-unit0-rich.log` |
| pre-Unit-0 | `0.5.0` | 460.5 s | 225/225 | `gate-050-summary1.txt` |
| pre-Unit-0 | `0.5.0` | 470.4 s | 225/225 | `gate-050-summary2.txt` |

**EACH OF THE TWO SUSPECTS HAS A GREEN CELL — ON A DIFFERENT RELEASE, AND ONE CELL CANNOT EXIST.** `Unit 0` is green at 722.6 s (on
`0.5.1`); the pre-Unit-0 editor is green at 460.5 s (on `0.5.0`). **The crossing is therefore partial, not a 2×2:** the
`Unit 0 × 0.5.0` cell cannot exist at all (the editor landed at `09:42`; that gate ran at `03:30`), and both `0.5.0` cells are green —
so each suspect has its green cell **on a different release**, and **neither the editor nor the release separates the outcomes**.
**The only correlate that does is the leg's own wall clock: every red leg is ≥845 s, every green leg is ≤723 s.** D-133's reading (i) therefore lands on its second arm —
*"the instrument's settle window or the leg's ordering"* — and reading (ii) is now the live one, with numbers: the row bounds are
**absolute** (15 s for *"the typed Q saved"*, 15 s for the mode press, 20 s for the open and the re-open), while the save is a **four-hop
chain with a 250 ms trailing debounce** (`editor-changed` → shell `noteContent` → `scheduleContentSave` 250 ms → `requestSave` → corpus
`save` → `corpus-changed`), and the double gate's **run-2 `template` leg** took three `realm-timeout` retries (`D-94`, a different leg).

**THE REVERSED-CAUSATION CHECK (the failing rows did not slow the leg).** A red leg burns ≈ **35 s** more waiting than a green one: 15 s
(the typed Q, line 184) + 20 s (the re-open). **The mode-press wait is also 15 s but it is NOT excess** — `d95ModePress` waits on
`mode === 'html'` while the app answers `rich`, so it burns its full bound on GREEN runs too (see below). **722.6 + 35 =
757.6 s < 845.3 s**, so the five rows do not account for the gap; the host was independently slower on all four red legs.

**A SECOND INSTRUMENT FINDING, FOUND BY THE CONTROL RUN.** `[verify-rich-caret] D-95: 'mode html' did not settle` is printed in the
**GREEN** run as well (`d133-with-unit0-rich.log:186`) — `d95ModePress('html')` waits on `mode === 'html'`, but the app answers **`"mode":"rich"`**
(the html surface is the *rich* arm), so that wait **always** burns its full 15 s bound (`verify-rich-caret.mjs:2608`) and prints a
failure-shaped line that no row depends on. **A `did not settle` line is therefore not self-proving** — D-133's original reading leaned on one, and the correct one (line 184,
`body 242` against `model 243`) is the only one that carried information.

**WHAT THE FIVE ROWS ACTUALLY MEASURE, STATED ONCE.** Every payload on **both** sides carries **243** — the model, the source arm, the
painted surface, and *the record* all hold the typed character. The four "consequence" rows fail only because they compare against
`d95Typed` — the snapshot `d95Wait` returned **when its 15 s bound expired at 242** — so `243 !== 242` in each. **Nothing was lost, nothing
was emptied** (`recordHtml: 0` is the markdown arm's normal state, `D-95`'s own chain step 2), and the re-open row reports `body 243` **with
the text painted**. The single root observation is *the record landed late*, not *the record was not written*.

**NEAREST SUSPECT WITHIN UNIT 0 — NONE; the three are excluded, and the exclusion is the A/B itself.** Had the hypothesis held, the
nearest would have been the **blank-guard refusal + repaint** (`isBlankDocument` over `paintNow(standing, standing.caret)`), the only one of
the three on the typed-Q door (`editor-md-set`, the `contenteditable`'s own action); the **chord re-base** (`modelCaretOf`) is unreachable
from a typed character (it lives in the `b`/`i` handler), and **`Object.create(null)`** is map identity, not a write. The reading that
would have confirmed it was *"pre-Unit-0 goes green"* — **it went red twice, with the identical settle payload**, which is the falsifier.
**Confirming the instrument reading instead needs the save chain instrumented with timestamps** (`editor-changed` → `noteContent` →
250 ms timer → `requestSave` → corpus write → `corpus-changed`) measured against the 15 s bound, or the same tree run at two load levels —
**not taken here: this pass was scoped to the A/B and fixes nothing.**

**RESTORE PROOF (step 4).** `git show a591520:app/modules/provident-editor-markdown/index.ts > …` → sha256
**`f6be1e3de3081b5364485be28733aeef9c302fbcea5431a84d39eb9e00c11683`**, **1,100 lines** — *equal to the value recorded before the swap*;
`npm run modules` (**no byte size quoted — the build is not size-stable**) + `npm run deploy` (**the published package**); `git status --porcelain` lists **exactly the same 11
adoption-pass files** and **does not list the editor**. **Nothing was committed.**

**CROSS-REFERENCES ADDED.** `D-94` (the `realm-timeout` retry family the reading now rests on); `D-123` (the client that cannot see
`msg.error`, the other half of why a late save reads as an absent one); the row bounds at `app/scripts/verify-rich-caret.mjs:2599`
(`d95Wait`, `timeoutMs = 15_000`), `:2615` (`20_000`, the open), `:2683` (`20_000`, the re-open), and the mislabelled wait at
`:2606-2608` (`d95ModePress` waiting on `held.mode === mode`, called with `'html'` at `:2663`, while the app answers `rich`).

## D-132 — MEDIUM (UPSTREAM, `provident-electron@0.5.1`'s host-capability ROTATION): the contract says a rotation takes effect on the next request, and **nothing in the release initiates one** — `rotateRuntime` has **no caller**, the client handle's `rotate` is **never invoked**, and the panel's only capability write surface accepts `approve`/`provision-control-key` (a CONTROL key, not a ring kid), so `overlapKey`/`retireKey` are unreachable by any consumer ⟨**FIXED UPSTREAM `2026-12-24` (`0.6.0`, FR-31) — the OPERATOR PATH; rows B1–B3 are OURS and UNRUN**⟩ ⟨**ADOPTED `2026-12-24`**: `0.6.0` is the INSTALLED release (pack sha256 `92f65a68…d2b57933`, 27 entries, 1,795,588 B, `gitHead` `e13be2f0`; deployed from the published package; composed `0.6.0` at `app/runtime/main/main.mjs:34272`; double gate twice, `1923 s`/`1650 s`, 18 legs, 17 green both) — **so `rotate-capability-key` now hits in `app/node_modules/provident-electron/dist/`**, and the trigger was DRIVEN on the assembled app; the refusal it answers is this app's own (`capability-control-unavailable`, no capability-mode service), never a pass for B1–B3.⟩

**STATUS `2026-12-23` — FILED, NOT FIXED, NOT PATCHED (found by FR-30's closing review of the `0.5.1` guides against the shipped
runtime; no cause is asserted beyond the three readings below, and **no package file was touched**).** ⟨**FILED AS `FR-31` `2026-12-23`** — `app/foundation-requests/FR-31-capability-rotation-trigger.md`
carries this row's ask (§3: **any one** of an **operator path** that provisions a ring kid and drives overlap → retire, an **automatic
cadence** with its overlap window and retire rule, or an explicit **"rotation is unimplemented / `retireKey` is reserved"** statement
so a consumer ships without it), with acceptance rows B1–B3, the two facts a driven rotation must confirm (the "at the ack" bite for
in-flight tokens; `keyIdRef` stability) and the security notes. **This entry's status stays `OPEN / UPSTREAM`** — a filing is the ask,
not the fix, and nothing in this repo closes it.⟩ The publication itself is
**sound and closed**: `docs/guides/capability-bridge.md` (352 lines, new in `0.5.1`) states the rotation contract at `:302-317` —
`provisionKey` adds a kid, `overlapKey` sets its `overlapUntil`, `retireKey` removes it **at the ack**, and *"after the
rotation/revocation ack, the next token is signed by the new kid … no host restart, no re-approval, no app rebuild"* (`:315-317`).
**A bridge can implement its half. It has nothing to implement against**, because no actor in the host ever starts a rotation.

**THE THREE READINGS (all `main.mjs` = `node_modules/provident-electron/dist/main/main.mjs` on the installed `0.5.1`; `D-116`'s
`:39426`/`:39427` and `IPC_SERVICE_STATUS`'s `:57068` are unmoved, so these addresses are the `0.5.0` addresses too).**

1. **`rotateRuntime` is defined and never called.** `async function rotateRuntime(runtime)` is at **`:40852`** — it snapshots the
   ring, provisions a fresh kid and returns the overlap it would announce. `grep -n "rotateRuntime" main.mjs` answers **exactly two
   lines**: the definition (`:40852`) and the client handle's `rotate: () => rotateRuntime(service)` at **`:40759`**. There is no
   third site, i.e. **no caller of the definition**.
2. **The client handle's `rotate` is never invoked by anything that ships.** `.rotate(` appears in **no** line of
   `dist/main/main.mjs`, `dist/renderer/renderer.js` or `dist/main/preload.cjs` — the handle is created, and the one method that
   would rotate the ring is dead on every shipped surface (module handle, renderer, preload).
3. **The panel's capability write surface cannot provision a RING kid.** The IPC handler `provident:services:capability` is
   `IPC_SERVICE_CAPABILITY` at **`:57095`**; its accepted actions are **`provision-control-key`** (`:57104`) and **`approve`**
   (`:57122`), and every other value is refused with *"the action is approve or provision-control-key"* (`:57140`). Both are about
   the **control** tier (the key that signs `controlAuth`, `capability-bridge.md:226-241`) — **not** the capability ring the bridge
   verifies per-request with (`:287-289`). So the operator has no button that produces a `provisionKey`/`overlapKey`/`retireKey`
   frame, and the only code path that would has no entry point.

**WHY IT MATTERS — and why it is not cosmetic.** The rotation contract is half of deliverable (c) and **all** of acceptance row A2
(*"a rotation takes effect on the NEXT request"*, `FR-30:209-211`). A consumer that builds the receiving half — the only half this
app can build — ships a bridge whose `overlapKey`/`retireKey` handlers **cannot be exercised, red or green**, because no harness can
make the host send the frame: the harness would have to call `rotateRuntime`, which nothing exports. That is an **unexercisable
declared surface**, not an untested one, and it is exactly the class `docs/specs/unit-service-bridge-capability.md` §9.1 refuses to
implement against by inference. **Revocation is NOT in this class** — `revoke` is implemented and reachable (the client handle's
`revoke: (subject, reason) => revokeRuntime(service, subject, reason)` at **`:40760`**; `:40768` is the `release` path's own
`revokeRuntime(…, "module-released")` and **`:56704` is the session-change hook that revokes an ended session's subject**, not an IPC
path), and `capability-bridge.md:310-313` publishes its bite; a consumer
can exercise it.

**THE TWO READINGS THAT SEPARATE "NOT IMPLEMENTED" FROM "DRIVEN BY A PATH WE DID NOT FIND" — BOTH TAKEN; the answers are inline:**

- **(i) A caller of `rotateRuntime` anywhere in `dist/` — ANSWER: none.** A hit outside `:40852`/`:40759` — a timer, a policy hook, a status poll, a
  panel row — would mean rotation is **automatic** and this entry is a documentation gap (the guide would owe the trigger and its
  cadence). The reading as taken answers **no third site**, so automatic rotation is refuted **in `dist/` as shipped**; it would need
  a caller that is not in the bundle at all, which is not a reading this repo can take.
- **(ii) A panel/IPC member that provisions a RING kid — ANSWER: none** (`:57095` accepts `approve` `:57122` and `provision-control-key`
  `:57104` only, refusing the rest at `:57140`). The panel's capability section today shows the live ring kids
  (`capability-bridge.md`'s own "the live ring kids" is what `FEATURE-MATRIX` §2a(ix) recorded from the renderer) but its two writes
  are `approve`/`provision-control-key`. A `provision-ring-key`-shaped action — or a renderer call to the handle's `rotate` — would
  mean rotation is **operator-driven** and the button is the missing piece. The reading as taken answers **no such action**, so
  operator-driven rotation has no button.

**If (i) hits:** rotation is automatic; the entry becomes a guide gap (name the trigger, the cadence and whether an operator may
disable it) and A2 becomes testable by waiting. **If (ii) hits:** rotation is operator-driven; the entry becomes a missing panel
member and A2 becomes testable by driving it. **If neither hits — today's answer —** the feature is **unimplemented in the release**,
`overlapKey`/`retireKey` are published-but-unreachable, and this app's bridge must either (a) implement the receiving half and record
it as unexercisable, or (b) hold the rotation half until it lands. That choice is the architect's, and it is **not** taken here.

**THE GUIDE DOES NOT SAY WHICH.** `capability-bridge.md:302-317` describes the *effects* of the three frames and never says who
sends them, on what event, or whether an operator can. That silence is the finding: a consumer cannot tell "rotation is a host
policy" from "rotation is a panel action" from "rotation is not wired yet", and the three imply different work.

**PROPOSED FIX SHAPE (upstream's — this repo does not patch the package, `AGENTS.md` item 7).** One sentence in
`capability-bridge.md` §6.3 naming the trigger, plus whichever of the two is true: export/call `rotateRuntime` from a host policy
(an interval, or `notAfter`-driven), or add the ring-provisioning write to `provident:services:capability` beside `approve` and
`provision-control-key`. A published A2 recipe — "drive X, observe the next token's `kid`" — would make the row testable for every
consumer, which is the whole point of publishing the contract.

**LAYER (`RCA-12`).** `[BUNDLE-READ]` — three static readings of `dist/main/main.mjs` and a grep over three shipped bundles. **No boot,
no bridge, no capability was exercised**, so nothing here claims an APP/assembled reading; a live attempt is impossible for the same
reason the entry exists.

**CROSS-REFERENCES.** `app/foundation-requests/FR-30-capability-control-contract.md` §8 (the closing section, where (c) closes as
*addressed-as-a-contract* and this gap is named); `docs/specs/unit-service-bridge-capability.md` §7 OQ-1 (answered as a contract, with
the rotation half now carrying this row) and §11 PAD-2 (unchanged — nothing here asks to implement against a bundle detail);
`capability-bridge.md:315-317` (the published A2/A3 sentence this entry contradicts in the runtime, not in the text).

**⟨RE-STATUS `2026-12-24` — FIXED UPSTREAM in `provident-electron@0.6.0` (`FR-31`), branch (a): the OPERATOR PATH. Read from the TARBALL's extraction, not the installed tree: `app/node_modules/provident-electron` is still `0.5.1` and answers zero hits for `rotate-capability-key`.⟩**
⟨**AND ADOPTED `2026-12-24`**: `0.6.0` is now the INSTALLED release (pack sha256 `92f65a68…d2b57933`, 27 entries, 1,795,588 B, `gitHead` `e13be2f0`; deployed from the published package; composed `0.6.0` at `app/runtime/main/main.mjs:34272`; double gate `1923 s`/`1650 s`, 18 legs, 17 green both) — **so `grep -n 'rotate-capability-key' app/node_modules/provident-electron/dist/` now HITS**, the provenance clause above is the closing pass's and is kept as filed, and the trigger was consequently **DRIVEN** (see "THE ACCEPTANCE ROWS" below).⟩** Both of this entry's separating readings now **HIT**, which is what closes it:

1. **A caller of `rotateRuntime` exists** — `dist/main/main.mjs:41375-41379` `rotateCapabilityKey(service)` (`RUNTIMES.get(service)` → `rotateRuntime(runtime)`), itself called from the capability IPC at **`:57650-57654`**.
2. **A panel/IPC member provisions a RING kid** — the panel member **Rotate capability key**, `dist/renderer/renderer.js:22472` (`id: auth-admin-cap-rotate-${index}`), whose handler calls `s.capability({ service, action: 'rotate-capability-key' })` at **`:22323`**; the IPC member is admin-gated at **`main.mjs:57625-57627`** and dispatches the action at **`:57650`**; the new action is on the published type contract at `dist/types/types.d.ts:857`.

**`rotateRuntime` MOVED and GREW a caller, not a body-rewrite:** it is now at **`:41328`** (was `:40852`) and is the whole rotation — `ring.provision` **`:41332`**, the `provisionKey` send **`:41334-41341`**, `overlapKey` per older kid **`:41343-41348`**, the **host-scheduled** `retireKey` **`:41349-41355`** (`setTimeout(…, REVOCATION_RETENTION_MS)`, `unref`'d at `:41355`), `return { ok: true }` `:41356`. **The next token is signed by the new kid** because `ring.issue` mints from the newest active kid — **`:40285-40286`** (`const active = ring.active(instant); const key = active[active.length - 1];`).

**THE PUBLICATION LANDED OFF THE CONTRACT PAGE — a PARTIAL, not a clean close.** `docs/guides/services.md:195-197` publishes the trigger (*"**Rotate capability key** provisions a fresh ring kid and overlaps the old one on the live control channel (`D-626`); the next token is signed by the new kid. Both writes are admin-gated in main and there is **no MCP tool** for them."*), while **`capability-bridge.md` is byte-identical to `0.5.1`** — still 352 lines, §6.3 still names **no actor** (`grep -in 'trigger\|cadence\|interval\|Rotate capability key'` over it: **zero hits**). `FR-30` §9 records that as the sixth deliverable's PARTIAL. **Two stale strings ride along, recorded as observations, not adjudicated defects:** the refusal text at `main.mjs:57673` still says *"the action is approve or provision-control-key"* while three actions are accepted (`:57650`), and `services.md:196` still says *"Both writes"* of three (`FR-31` §8.5).

**THE ACCEPTANCE ROWS — OURS, AND UNRUN.** Rows **B1** (next request verifies under the new kid), **B2** (the old kid is refused after its `retireKey` ack — **with the timing caveat that the retire is host-scheduled at `REVOCATION_RETENTION_MS` `:41349-41355`, so the row must budget the window**) and **B3** (a consumer that never rotates sees no change) are **now drivable** and were **not executed** here: no boot, no bridge, no capability. **This entry closes as FIXED UPSTREAM on the strength of the shipped trigger, which is a reading; `unblocked` is not `verified`.** `docs/specs/unit-service-bridge-capability.md`'s rotation half is unblocked by this and owes its rows.
⟨**LAYER (`RCA-12`) unchanged** — still `[BUNDLE-READ]`, three static readings plus a grep; the live attempt this entry said was impossible is now possible and is **not** taken here.⟩
⟨**RE-READ `2026-12-24` (the ADOPTION pass) — THE TRIGGER WAS DRIVEN; B1–B3 REMAIN UNRUN AND ARE PARKED WITH THE REASON MEASURED.** On the ASSEMBLED app (`app/scripts/verify-acceptance-060.mjs`, APP/assembled layer, app `0.6.0` composed at `runtime/main/main.mjs:34272`) `window.provident.services.capability({service:'gnosis', action:'rotate-capability-key'})` — **the exact call the panel member's body makes** (`renderer.js:22323`) — answers **`{"status":"refused","reason":"capability-control-unavailable","message":"runtime-unavailable"}`**. The measurement behind the refusal: **no service of this app declares `auth:'host-capability'`** (the gnosis declaration is a DIRECT SPAWN with a `capture` credential, `app/modules/astrographer-gnosis/index.ts:3132-3170`), so `RUNTIMES` is empty (`main.mjs:41171-41186`) and `rotateCapabilityKey` returns `runtime-unavailable` at `:41375-41379`; **the panel member itself is not authored at all** (the capability block renders only when the row carries a `capability` record — `renderer.js:22437`, `...row.capability === void 0 ? [] : [...]`). **So: B1/B2/B3 are PARKED, never passed** — their measurement is a BRIDGE's frame log and a kid census, and this app has neither until `docs/specs/unit-service-bridge-capability.md`'s unit exists. **The park's trigger is that unit** (a capability-mode declaration + a control channel); B2 additionally needs a bound **> 330 s** (`REVOCATION_RETENTION_MS`) plus the retire ack.⟩

## D-130 — MEDIUM (OUR TEST, the display battery — with a possible FOUNDATION behaviour change behind it): `P30-C2c` is RED on BOTH display legs and BOTH boots of each on `provident-electron@0.5.0`, and its own payload shows the paint receipt STANDING STILL (settled `22` → metrics `22` → clear `22` → synthetic `22`) where the row asserts `n → n+1 → n+2 → n+3` — **OPEN / NOT REPRODUCED** ⟨**RE-STATUS `2026-12-23 12:42`**: both separating arms were then RUN (see "MEASUREMENT" below). **H1 is REFUTED by measurement** — on the installed `0.5.0` the three triggers each advance the receipt by exactly one and the row PASSES in a fresh invocation; **H2's strong form is REFUTED with it**; and the red did **not** reproduce. What the four red payloads name is a **boot-context state the row cannot see** (`widened:1000` = the override's viewport still in effect, so all three triggers — and the row's own baseline — were no-ops). The two hypotheses as filed were: two hypotheses; **H1 is already argued DOWN by a measured diff** — see "THE ARM THAT CAN SEPARATE THEM" — and the row's message still names `0.4.3`/`0.4.2`, so it is the `0.4.3`-era row. Both framings are kept as filed; the measurement block below is what moved the entry.⟩

**STATUS `2026-12-23` — FILED, NOT FIXED, NOT DIAGNOSED (found by the `0.5.0` adoption's double gate; no cause is asserted here).** The row is `P30-C2c` in `scripts/verify-display-state.mjs` — `D-119`'s correction of `D-110`'s negative: from a SETTLED baseline (the receipt agrees across samples so nothing is pending) a device-metrics override, its CLEAR and a bare synthetic `resize` each ADVANCE the turn by exactly one.

**SYMPTOM AND BOTH READINGS.** Gate run 1 (fresh profile) and run 2 (`GATE_KEEP_PROFILE=1`) each ran `display-1` and `display-2`; each leg reports `passes=28` and `exit=1`, with **one distinct row red — `P30-C2c` — run twice inside the leg** (both boots). The row's own payload, read verbatim from `/tmp/opencode/gate/display-1.log`:

```
{"settled":{"label":"before","turns":[22,22,22,22,22,22],"stable":true,"turn":22},
 "metrics":22,"clear":22,"synthetic":22,"widened":1000}
```

i.e. the baseline settled at turn **22** and **nothing advanced**. The `0.4.3` reading of the same row was an ADVANCE (`18 → 19` metrics → `20` clear → `21` synthetic → `22` control zone-write, `D-119`), so the shape of the failure is "no advance", not "the wrong number of advances".

**THE IN-LEG CONTROL, WHICH IS WHAT MAKES IT A QUESTION AND NOT A FLAKE.** In the SAME two boots `P30-C2a` read the receipt at **18** and `P30-C2` (three forced paints through the operator's own `view.commitZones`) advanced it **18 → 19 → 20 → 21** — so the receipt exists, the drive runs, and the attribute increments **on `0.5.0`**; only the VIEWPORT trigger is flat. Nothing else red'd in either leg.

**`widened:1000` — WHAT THAT FIELD IS, EXACTLY (`2026-12-23` re-read of the row's own bytes).** It is `window.innerWidth`, evaluated at `scripts/verify-display-state.mjs:532` — i.e. **after** `Emulation.clearDeviceMetricsOverride` (`:526`) and after the synthetic `resize` and its 900 ms settle (`:529`-`:530`): a reading taken ~1.5 s **past the clear**. It reads **1000**, which is the **OVERRIDE's** width (`:523`, `Emulation.setDeviceMetricsOverride {width:1000, height:700, …}`), **not** the window's own — the window is configured **980×720** (`dist/main/main.mjs:57437-57439`). ⟨**AS FILED `2026-12-23`**: this line read *"`widened:1000` is the row's own reported override width"* — true and insufficient, since it named neither the moment of the read nor that 1000 is the override rather than the window; and two other files described the SAME field as *"the window back at its own width"* (`D-119`'s own `THE FIX.` note below, under the `D-119` entry, and `FOUNDATION-UPDATE.md`'s HUNDRED-AND-FIFTY-NINTH item **4**). Both readings are kept here as filed; the corrected one is this paragraph, and the two sentences are corrected in place.⟩ **Read plainly:** the datum the row prints is the viewport the page was in *after* the clear — i.e. it measures that the OVERRIDE was applied and says nothing measured about the clear having restored 980. It is therefore **not** evidence for H1, and it is weak even for H2 until the row samples `innerWidth` **before** the override as well (owed below). ⟨**MEASURED `2026-12-23 12:36-12:37`, and this paragraph now reads two-sided**: the window is **980 inner / 1012 outer** on **both** bundles at boot and the clear **does** restore 980 on both (three-sample table under "MEASUREMENT" (d)), so the field is **980 in every green boot and 1000 in every red one** — `980` = the window's own width, `1000` = **the override still in effect after the clear**, which is what the four red payloads are actually reporting. A field that can mean either width cannot be read as one datum; the two-sample read is what makes it decidable, and it is still owed **in the row**.⟩

**TWO HYPOTHESES, NEITHER TAKEN.**
- **H1 — the receipt's ADVANCE SEMANTICS MOVED in `0.5.0`.** A device-metrics override, its clear and a synthetic `resize` no longer each run one admitted layout drive (or no longer each increment the receipt) on this bundle. That would be a foundation behaviour change to CHARACTERISE, not to work around — and it is the first `0.5.0` candidate for "the release changed something we depend on", exactly as `0.4.3`'s zone preview was the last one (`D-119`).
- **H2 — the ROW is stale / its instrument no longer produces the trigger it names.** The row was written on `0.4.3` (its message still says *"on the installed `0.4.3` AND on the same app with `0.4.2`'s renderer"*), and the viewport override path is the one part of its machinery the bump could have sidestepped (a width that is not actually applied, a clear that lands before a settled state, an override the drive now coalesces). That would be the `D-119` class again — a row that cannot see what it claims — with the defect on OUR side.

**THE ARM THAT CAN SEPARATE THEM — the A/B `D-119` used does NOT, and this is measured, not argued (`2026-12-23`).** `D-119`'s control swapped **only the renderer** (the same app carrying `0.4.3`'s `dist/renderer/renderer.js` beside the installed one) — and the whole `0.5.0` renderer delta is **66 changed lines in two hunks** at `renderer.js:22271`/`:22402`, which is the capability **panel** (`capabilityApprove`/`capabilityProvision` and the panel's `row.capability` arm) and nothing else; the one line this row's mechanism rides, the paint receipt's `data-tile-layout` write, is **byte-identical in both bundles** (`mutation: [{ targetProp: "props.data-tile-layout", mode: "replace", value: String(layoutPaintTurn) }]` — `0.4.3`:29162, `0.5.0`:29226). **So the renderer A/B is H2 BY CONSTRUCTION**: it cannot produce a difference on this trigger, and a "both stand still" outcome would be an artifact of the arm, not a finding. ⟨**AS FILED `2026-12-23`**: that paragraph named this A/B as *"the reading that would separate them"* and offered the `data-tile-layout` `file:line` comparison as *"a cheap corroborating read"*. The corroborating read is now DONE (above, byte-identical); the A/B is retired as a separator.⟩

**The arm that CAN separate them, either of two, and the first is cheap.** **(I) The whole-`dist` A/B — the one `D-119` should have used.** Run the identical row against **`0.4.3`'s whole `dist/`** (the tarball's `main/main.mjs` + `renderer/renderer.js` together) and against the installed `0.5.0`: both halves move, so a difference is attributable to the release rather than to an unchanged write. **If `0.4.3` advances and `0.5.0` stands still → H1** (a foundation behaviour change to CHARACTERISE, then a `docs/defects.md`/`docs/HANDOFF.md` item — never a package patch). **If both stand still → H2** (the row/instrument; fixed here with a red-first row, as `D-119` was). **(II) The `main.mjs` layout-path diff, which is a decisive NEGATIVE and needs no boot.** The `0.4.3`→`0.5.0` `dist/main/main.mjs` diff is **2,372 changed lines over 167 hunks** (58,858 → 57,512 lines), and a search of that diff answers **ZERO** matches for `resize`, `deviceMetrics`, `tile-layout` or `tileLayout` — so **no viewport-trigger, device-metrics or receipt path changed in `main` at all**, which already argues H1 down without a run: what `0.5.0` added in main is the capability/control-channel surface, not a layout path. **Neither arm has been run; both readings here are diffs, not boots.** ⟨**SUPERSEDED `2026-12-23 12:42`**: **both arms HAVE now been run** — arm (I) whole-bundle A/B and the arm-(b) three-sample read below. **H1 is REFUTED BY MEASUREMENT and H2's strong form with it**: the row's three triggers each advance the receipt by exactly one **on the installed `0.5.0`**, and `P30-C2c` passes on `0.5.0` in a fresh invocation today — the gate's four red boots did **not** reproduce. The entry's status is therefore no longer "two hypotheses, neither taken"; it is **NOT REPRODUCED — a boot-context state the row cannot see**, with the remaining owed item named below. The whole of this paragraph is kept as filed.⟩

**MEASUREMENT `2026-12-23 12:28:10 → 12:42` — THE WHOLE-BUNDLE A/B (arm I) AND THE THREE `innerWidth` SAMPLES (owed 1), BOTH RUN, AND NEITHER HYPOTHESIS SURVIVES AS STATED.** Logs: `/tmp/opencode/d130-display-043-1.log` and `-043-2.log` (the **whole `0.4.3` bundle**), `/tmp/opencode/d130-display-050-watched.log` (the installed **`0.5.0`**, my own invocation), the four gate boots already on record in `/tmp/opencode/gate/display-{1,2}.log`. Throwaway probes (in `/tmp/opencode`, **not repo files, not legs**): `probe-innerwidth.mjs`, `probe-receipt.mjs`, `probe-zones.mjs`, `watch-width.mjs`. **No module, test or leg was edited; `app/runtime` was restored and the restore is proven.**

**(a) THE A/B WAS COMPOSED AND UNDONE, WITH THE MODULE SET PROVEN UNTOUCHED.** Backed `app/runtime` up to `/tmp/opencode/runtime-050-backup` (`cp -a`), then copied `/tmp/opencode/_p043/package/dist/{main,renderer}` over `app/runtime` — **the artifact source only**, `bin/`/`types/` left alone (neither is on the boot path) and **`runtime/modules/` never written**: `sha256sum runtime/modules/*.json` is **identical before the swap, after it, and after the restore** (12 files, `diff` of the three lists empty — `/tmp/opencode/modules-before.sha256`, `-after`, `-restored`). The composed `main.mjs` is `cfae3283…` (55,858 lines, the tarball's `0.4.3`), the restored one is `bffc1965…` (57,512 lines, the installed `0.5.0`); `diff -r runtime /tmp/opencode/runtime-050-backup` after the restore is **empty**.

**(b) `P30-C2c` ON SIX BOOTS, FOUR BUNDLE-CONTEXTS — THE ROW PASSES ON `0.4.3` AND ALSO ON `0.5.0`.**

| bundle | invocation | `P30-C2c` | payload, quoted |
| --- | --- | --- | --- |
| `0.4.3` | run 1, `12:28:10`, 206.7 s, load 17.0 | **PASS**, both boots | `{"settled":{"turns":[22,22,22,22,22,22],"stable":true,"turn":22},"metrics":23,"clear":24,"synthetic":25,"widened":980}` |
| `0.4.3` | run 2, `12:31:48`, 248.5 s, load 20.0 | **PASS**, both boots | the same four turns, `widened:980` |
| `0.5.0` | gate `display-1`, `03:44` (filed) | FAIL, both boots | `…"metrics":22,"clear":22,"synthetic":22,"widened":1000` |
| `0.5.0` | gate `display-2`, `03:46` (filed) | FAIL, both boots | identical to the row above |
| `0.5.0` | **my run**, `12:40:36`, 11.4 load, watched | **PASS**, both boots | `…"metrics":23,"clear":24,"synthetic":25,"widened":980` |

**So the four-turn turnover is `22 → 23 → 24 → 25` on `0.4.3` *and* on `0.5.0` today, against `22 → 22 → 22 → 22` in the gate's four `0.5.0` boots.** H1 (*the receipt's advance semantics moved in `0.5.0`*) is **REFUTED**: on the installed bundle the override, its clear and the synthetic `resize` each still advance the receipt by exactly one. H2 in its strong form (*the row can no longer see the trigger it names*) is **REFUTED** as well — the row's mechanism is live on both bundles.

**(c) WHAT THE FOUR RED PAYLOADS DO SAY: A STATE, NOT A BUNDLE — `widened` was the tell.** All four red payloads end at **`widened:1000`**, which is **the override's width still in effect after `clearDeviceMetricsOverride`** (or a viewport that was already at 1000 when the row's baseline was taken) — the one state in which a `setDeviceMetricsOverride` to 1000 is a **no-op**, its clear restores nothing, the bare `resize` changes nothing, and **the receipt is RIGHT to stand still at 22**. That state is invisible to the row because **it never samples the width before the override** — owed item (1), which is therefore not cosmetic: it is the whole decision. (This is also why the field read **980** in every green boot and **1000** in every red one: `980` is the window's own width, `1000` is the override's. `widened` is not one number with one meaning; it names whichever viewport was in effect when it was read.)

**(d) THE THREE `innerWidth` SAMPLES, ON A BOOT OF EACH BUNDLE (owed item 1), `Runtime.evaluate`, `12:36`/`12:37`.** Boot, wait the leg's own 11 s settle, then read **before** the override, **during** it, and **after** the clear:

| bundle | before | during `setDeviceMetricsOverride{width:1000}` | after `clearDeviceMetricsOverride` (600 ms) | after (1,500 ms) |
| --- | --- | --- | --- | --- |
| `0.4.3` | **980** | **1000** | **980** | 980 |
| `0.5.0` | **980** | **1000** | **980** | 980 |

`window.outerWidth` stays **1012** and `document.documentElement.clientWidth` tracks `innerWidth` exactly in every sample, on both bundles — so **1000 is the emulated viewport, never a window resize**, and the window is 980 inner / 1012 outer on both. The override **was applied** on `0.5.0`; this is now measured, not assumed.

**(e) THE RECEIPT ON THE SAME STANDALONE SEQUENCE, AND FROM OUTSIDE A LIVE LEG.** On a clean `0.5.0` boot the sequence advances **18 → 19 → 20 → 21** (baseline still settling at 11 s) and, after replaying the leg's own pre-state (the workspace write plus P30-C2's three `view.commitZones` at 64/68/72 and the restore), **22 → 23 → 24 → 25 — `delta [1,2,3]`, the row's exact predicate**. A **second, read-only CDP session** attached to the app across a real `0.5.0` leg (`/tmp/opencode/watch-width-050.json`) reads: innerWidth 980 / outerWidth 1012 from boot; at **68.17 s** `1000` with receipt `23`; at **68.98 s** `980` with `24`; at **70.31 s** `980` with `25`; `document.visibilityState` **`visible`** and `document.hasFocus()` **`false`** throughout.

**(f) THE SHARPEST CLUE LEFT, RECORDED AND NOT EXPLAINED — the two contexts differ in DISPLAY/FOCUS state, not in bundle.** In all three of my runs (`0.4.3` ×2, `0.5.0` ×1) the row above the receipt block, **`[run 1] the reopen restores the caret`, is RED on BOTH bundles** with `{"caret":null,"expected":5,"focused":false}`, while the gate's four boots at `03:44`/`03:46` **PASS it** with `focused:true` — and the `P30-C2c` verdict runs the **opposite** way. So the variable separating the gate's boots from mine is the boot's display/focus/render state, **not the release**, and no reading taken here says which state the gate's boots were in. **This is a clue for the entry's next owner, not a cause.**

**WHY IT MATTERS.** `P30-C2`/`P30-C2a`/`P30-C2c` are the only rows that make "a layout drive happened" a READABLE fact (FR-28's receipt); a row that reds on both boots of both display legs makes the leg's verdict FAILED on its own, and the next consumer of the receipt will not know whether the trigger class works. **The row's stale message is a defect on its own terms whatever the verdict** (`RCA-6` drift: it names two bundles that are no longer deployed).

**WHAT IS OWED, on this row, before the triage can close.** (1) **A pre-override `window.innerWidth` sample in the row**, taken on the settled baseline beside the existing post-clear one (`verify-display-state.mjs:532`), so that *"the override was applied"* is **measured, not assumed**: today the row prints one width, after the clear, and nothing proves the page was ever at 1000 when the metrics arm ran. ⟨**TAKEN AS A MEASUREMENT `2026-12-23` — NOT YET IN THE ROW**: `980 → 1000 → 980` on `0.4.3` **and** on `0.5.0` (MEASUREMENT (d)); what remains owed is the same three samples **inside the row's own payload**, because only there can they catch the boot state the gate's red legs were in.⟩ (2) **The row's `widened` reading re-stated** to say which width it is (override vs window) — the two are 1000 and 980 on this host, so the datum is decidable the moment both samples exist. ⟨**DECIDED `2026-12-23`**: both widths are now measured — 980 is the window's own, 1000 is the override's — and **the red legs read the override's (1000), the green legs the window's (980)**; the re-statement in the row is still owed.⟩ (3) **One of the two separating arms above**, run and reported. ⟨**DONE `2026-12-23 12:28-12:42`**: arm (I), the whole-bundle A/B, six boots, plus arm (II) as the filed diff — see MEASUREMENT (a)/(b).⟩ (4) **The row's stale message** (`0.4.3`/`0.4.2` — two bundles no longer deployed) re-worded to the deployed pair. **(5) NEW, and it is the entry's live question: the boot state.** Whatever put the page's viewport at 1000 for the whole of P30-C2c in the gate's four boots has to be caught by the row's own pre-override sample and NAMED in the row (a `before` width of 1000 is the row saying "this boot cannot test the trigger"), because a no-op override cannot be distinguished from an inert trigger by any sample the row takes today.

**WHAT IS NOT CLAIMED.** No cause, no severity upgrade, and **no green**: both display legs are FAILED on `0.5.0` (gate run 1 `GATE: FAILED — verify auth display-1 display-2`; run 2 `GATE: FAILED — verify display-1 display-2`). The `28`-pass count beside `0.4.3`'s recorded `30` is consistent with this one row red on each of the leg's two boots; it is recorded, not explained. ⟨**AMENDED `2026-12-23 12:42`** — the paragraph above is kept as filed, and this is what the measurement changed: **a fresh `0.5.0` invocation today is NOT red on `P30-C2c`** (`/tmp/opencode/d130-display-050-watched.log`: `P30-C2c` PASS on both boots, `22 → 23 → 24 → 25`, `widened:980`) — it is red on **`[run 1] the reopen restores the caret`** (`{"caret":null,"expected":5,"focused":false}`), the **same row that reds on the composed `0.4.3` bundle in both of my runs**. So "no green" still holds for the legs, but **not because of this row**: `P30-C2c` is green on both bundles in this box's current display state. The `29`-row leg (`28` passes + `1` fail, no `battery-run` row here) matches the gate's `28`+`2` once the harness's own `BATTERY-EXIT` row is counted out, so the "one row red on each of the two boots" arithmetic in the filed text is confirmed as the *gate's* reading and is not this reading.⟩

## D-131 — MEDIUM (OUR TEST, the auth leg): `verify:auth` is RED on the fresh-profile gate run (**15 passes**) and GREEN on the same-profile run (**22 passes**) — an **UNEXPLAINED / LOAD-OR-FLAKE** difference in the leg, and run 1's failing row is LOST — **OPEN / NOT DIAGNOSED** (`D-112`'s class, but NOT `D-112`'s mechanism) ⟨**RE-STATUS `2026-12-23 12:27`**: the owed reading was then RUN — `verify:auth` twice, alone, log per run, wipes proven — and the red **did not reproduce**: **21 checks green in BOTH runs, exit 0, no `FAIL`, no `realm-timeout`**. Two corrections land with it: the leg has **21** checks and the recorded **22** includes `battery-run`'s own `BATTERY-EXIT` row, so the gap is **7 = exactly one boot half's block**; and the filed **117.1 s vs 53.0 s** load reading is weakened — a green run here took **149.15 s** under load 11.14. The entry stays **OPEN**; see "MEASUREMENT" below.⟩

**STATUS `2026-12-23` — FILED, NOT FIXED, NO CAUSE ASSERTED (found by the `0.5.0` adoption's double gate, which is two runs of the same command for exactly this class).** ⟨**RESTATED THE SAME DAY**: the entry was filed as an *ORDER/PROFILE* dependence. **That frame is REFUTED by the harness** — see "THE ORDER/PROFILE FRAME IS REFUTED" below — and the class is now **UNEXPLAINED / LOAD-OR-FLAKE**. Both readings are kept exactly as filed; the *name* of the class is what changed.⟩ Both readings are the summary's, on the deployed `0.5.0`:

| run | profile | reading |
| --- | --- | --- |
| 1 | fresh (wiped) | `auth` `exit=1`, **15** passes, `verdict=fail` |
| 2 | `GATE_KEEP_PROFILE=1` (the same profile set the run-1 legs left) | `auth` `exit=0`, **22** passes, `verdict=pass` |

**THE ORDER/PROFILE FRAME IS REFUTED BY THE HARNESS — two `file:line` readings, both re-read `2026-12-23`.** The filing assumed profile state could cross between the runs, so that the leg "passes only in one order". **It cannot:**
- **`scripts/gate.sh:118-123`** — `GATE_KEEP_PROFILE` governs **only the `check` leg's** profile wipe (`if [ "${GATE_KEEP_PROFILE:-0}" = "1" ]` prints *"profile KEPT"*, else `rm -rf profile`). It does **not** keep, seed or hand any other leg a profile; every other leg boots its own roots.
- **`scripts/verify-auth-surface.mjs:51`** — the auth leg's own `boot()` does `rmSync(profile, { recursive: true, force: true })` followed by `mkdirSync(profile, …)` and a fresh `ensureProfileGrant(…)`, **on every boot**, in **both** runs. So each of the leg's boots starts from an empty directory carrying a freshly minted grant, and **no profile state — no token, no record, no journal — can cross from run 1 to run 2, or from boot A to boot B.**

**What that leaves.** The difference is **external to the profile**: load on the box, a boot that timed out or retried inside its own bound, or a genuine flake in one row. `D-112`'s class (a row that searches shared state an earlier row changed) is still the nearest *precedent*, but the mechanism `D-112` named is **not available here** — the auth leg's boots share no state at all, so the "which precondition did it need" reading has no object. `D-112`'s own realm-timeout sibling (the bounded 3 s realm wait) is the live candidate, and it is **untested**: run 1 lasted **117.1 s** against run 2's **53.0 s**, i.e. it spent more than twice as long to read seven fewer checks.

**WHAT THE 7-CHECK GAP MEANS, AND WHAT IT DOES NOT.** The two readings differ by exactly **7** checks (`22 − 15`), so at least one row is red only under the conditions run 1 ran in — but the surviving artifacts do **not** say whether the leg ran all its checks with seven failing or stopped early in a boot, and this entry does not guess: **run 1's per-leg log was overwritten by run 2** (`/tmp/opencode/gate/auth.log` is the 22-pass run; the 15-pass figure is the summary's only surviving record), **so the failing row's NAME is not known and is not invented here**. The preserved log is quoted only for the leg's structure: it boots tiered profiles (`[verify-auth] boot A — guest … profile: /tmp/opencode/verify-auth-guest`, `boot B — bearer … profile: /tmp/opencode/verify-auth-bearer`), carries a per-run bearer (`43 characters, held in this process's env only`), and ends `ALL CHECKS PASSED` with `22` checks on the keep-profile run.

**THE `D-112` PRECEDENT, NAMED BECAUSE IT IS THE SAME CLASS.** `D-112` was four `verify` rows that searched a shared corpus for a word earlier rows had changed — RED on one fresh-profile run (`count:"2 results for \"document\""`), GREEN on the identical retry, same commit, same wiped profile — and its fix was **not** a retry: the rows now CREATE their five-document fixture, assert the EXACT counts it produces, and DELETE it (`D-112a`/`b`/`c`), so `rm -rf profile && npm run check` and a repeat agree by construction. **The lesson it carries here is the narrower one:** a row with an unowned precondition reds intermittently. ⟨**CORRECTED `2026-12-23`**: this paragraph used to conclude *"an order-dependent red is a row that does not own its precondition"* — the *lesson* stands but the **order** arm does not, because (above) the auth leg's boots share no profile; so the precondition, if there is one, is **not** one run 2 could have supplied.⟩

**THE READING THAT WOULD SEPARATE THE HYPOTHESES ⟨REPLACED `2026-12-23` — the as-filed reading was *"re-run `verify:auth` alone with its per-boot profile roots wiped … and then the same leg a second time on the same profile set"*, which the harness refutation above reduces to noise; the reading owed is the same leg twice under INSTRUMENTATION, not twice under a different profile⟩.** Re-run **`verify:auth` alone, twice, on the same box, with nothing else running** — and for each run: **(i)** the leg's **per-boot log preserved** (not the shared `auth.log` the gate overwrites), **(ii)** the **per-boot profile root's timestamp printed** at the leg's start, which *proves* the wipe the `rmSync` at `verify-auth-surface.mjs:51` performs rather than assuming it, and **(iii)** the **boot's timeout and realm-timeout lines kept** — the bounded 3 s realm wait is the candidate mechanism, so a `realm-timeout` in run 1's retained log settles it in one line. **What decides it:** seven checks is the gap; a retained log either names seven failing rows (a leg or row defect) or shows a boot that timed out / was retried inside its own bound (the load class), and the two are distinguishable **without** any further hypothesis. ⟨**RUN `2026-12-23 12:22:55`/`12:24:58` — see MEASUREMENT below: (i) held, (ii) held, (iii) answered "no timeout lines in either run"; the retained logs name **no failing row at all**, because both runs are green.⟩

**MEASUREMENT `2026-12-23 12:22:55` and `12:24:58` — THE OWED READING, RUN: THE LEG TWICE, ALONE, WITH THE WIPES PROVEN — 21/21 CHECKS GREEN IN BOTH RUNS, ZERO FAILURES, ZERO `realm-timeout` OR TIMEOUT LINES. THE RED DID NOT REPRODUCE.** Logs (per run, nothing overwritten): `/tmp/opencode/d131-auth-1.log`, `/tmp/opencode/d131-auth-2.log`; the pre-run snapshots `/tmp/opencode/d131-auth-{1,2}.prelog`. Nothing else of this repo was running (`ps` shows no `electron`/`verify-*`/`battery-run` process before either run).

| run | started | wall | load average before | verdict line | exit | `PASS` | `FAIL` | timeout / realm lines |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `12:22:55` | **114.24 s** | 3.70 | `[verify-auth] ALL CHECKS PASSED` | **0** | **21** | **0** | none |
| 2 | `12:24:58` | **149.15 s** | 11.14 | `[verify-auth] ALL CHECKS PASSED` | **0** | **21** | **0** | none |

**The failing rows, with payloads: NONE IN EITHER RUN** — no `FAIL` line in either log, and the two runs' `PASS` label lists are **identical** (`diff` of `/tmp/opencode/d131-labels-1.txt` and `-2.txt` is empty).

**THE WIPES, PRINTED RATHER THAN ASSUMED** — each per-boot root's `mtime` + **inode** immediately before and after each run (the leg's `boot()` does `rmSync` + `mkdirSync` at `verify-auth-surface.mjs:51-52`, and a fresh inode is the wipe made visible):

| root | before run 1 | after run 1 = before run 2 | after run 2 |
| --- | --- | --- | --- |
| `/tmp/opencode/verify-auth-guest` | `03:36:10.444` inode **274651** | `12:24:17.512` inode **333300** | `12:26:28.190` inode **333693** |
| `/tmp/opencode/verify-auth-bearer` | `03:36:10.407` inode **274973** | `12:24:47.932` inode **333428** | `12:27:11.530` inode **333908** |
| `/tmp/opencode/verify-auth-tier` | `03:36:10.388` inode **275107** | `12:24:49.253` inode **333552** | `12:27:27.531` inode **335025** |

Every boot therefore re-created its root (new inode) **inside** the run's own wall window — the `rmSync` fired three times per run, six times over, exactly as `D-131`'s harness refutation says it must.

**THE PASS-COUNT CONVENTION — a correction this measurement forces on the entry's own numbers.** `scripts/gate.sh:76` counts `grep -cE "^  PASS"`, and `scripts/battery-run.mjs:134` prints `  PASS  BATTERY-EXIT <leg> …` **unconditionally — on a failing leg too** (measured at `/tmp/opencode/gate/display-1.log:40`: `PASS  BATTERY-EXIT display-1: verdict=fail exit=1`). The auth leg has **21** checks — boot A **7**, boot B **8**, boot C **6** — so the kept-profile run's recorded **22** is the leg's **21 plus the harness's own row**, and the red run's **15** is **14 leg `PASS` rows + that same harness row**. **The gap is therefore 7, and 7 is exactly ONE HALF'S CHECK BLOCK** (`21 − 7 = 14`). A half that throws prints exactly **one** row — `fail('<half> ran to completion')` (`:114-119`, `:139-145`, `:203-209`) — and its block never runs, so a `15` whose harness row passed is the shape of **one boot that never answered inside `waitForListener`'s 90 000 ms bound** (`:80-89`): *one lost half*, not seven independently red rows. **This is arithmetic on the two surviving figures and is labelled as arithmetic**: if the harness row had `FAIL`ed in run 1 instead, the same `15` would instead be boot C's 6 rows lost. Either way it is one half, and **which** half is still not known.

**THE DURATION READING IS WEAKENED, NOT SETTLED.** The filing read run 1's **117.1 s** against run 2's **53.0 s** as "more than twice as long to read seven fewer checks", offered as evidence for load. Alone on this box the same leg took **114.24 s** and **149.15 s** — **both green**, the second under load average **11.14** — so run 2 here is *slower* than the filed *red* run 1 and still green. Wall time alone does not separate the runs; what a lost half needs is a boot stalling past the **90 s** bound, which no green run here shows and which the filed `117.1 s` could not have contained (the whole leg, three boots, in 117.1 s).

**What this settles.** The red is **not a lone-run row defect**: run alone twice, the leg is green with an identical row set and no timeout lines, so the failing row — if run 1's red was a row rather than a boot that never answered — **needs a precondition it does not own and this measurement did not reproduce.** The entry stays **OPEN**, the class stays **UNEXPLAINED / LOAD-OR-FLAKE**, and the remaining owed item is the one thing not yet obtainable: **a reproduction of the red at all** (the gate context that produced it, or a soak long enough to catch a boot stalling past 90 s), with the per-leg log kept this time.

**WHY IT MATTERS.** The gate's second run exists to make this visible, and it did; but a leg that reads **15** once and **22** once, with the difference unexplained, is a green that cannot be quoted (`RCA-12`: the reading is APP/assembled, and its pass is **conditional on a cause nobody has named**). No leg in this pass is called green where it read `fail`.

## D-120 — MEDIUM (HOST-SIDE, `provident-editor-html`): an element the allow-list does not know is dropped **tag-only and without a separator**, so two BLOCKS fuse (`<p>a</p><h4>b</h4><p>c</p>` → text `a\nbc`) — no refusal, no log

**STATUS `2026-12-22` — FOUND by the `html-editor` research brief (HED-2) of `SPEC-markdown-live-syntax.md`; NOT fixed.** `sanitizeHtml` drops an unknown open tag and keeps the loop going (`app/modules/provident-editor-html/index.ts:164`), an unknown closer likewise (`:150-153`), and `textFromHtml`'s closer list (`:200-202`) names only `p|div|li|h1|h2|h3|blockquote|pre` — so `h4`–`h6`, `table`, `td`, `figure`, `dl`, `section` … **neither separate blocks nor emit a newline**. The record then inherits the fused body through every html ingress (`applyTo:293`, the source arm `:637-641`, `editor_html_set:357-364`). **Why it matters now:** the markdown arm's answer advertises `html` (`provident-editor-markdown/index.ts:103`) whose headings are `<h1>`–`<h6>`; DR-5 ruled the *write* door shut on the markdown side, but the html side is the sink for that same loop, so an `h4`–`h6`-bearing markdown document written through `editor_html_set` fuses its blocks. **Fix shape (host):** treat an unknown **block** element as a block break (emit `\n`) rather than a transparent tag, and add the tag to the allow-list if it is a construct this app renders; **row:** an html fixture carrying `<p>a</p><h4>b</h4><p>c</p>` whose derived body is `a\nb\nc` — **no such row exists** (the W2 fixture, `app/scripts/verify.mjs:3669-3680`, has no `h4`–`h6`).

## D-121 — LOW-MEDIUM (HOST-SIDE, `provident-editor-html`): `<hr>` is DELETED on every html ingress — not a break, not a refusal, not a log — so `---` is lost across any html round trip

**STATUS `2026-12-22` — FOUND by the `html-editor` research brief (HED-3); NOT fixed.** `<hr>` is a void element and is not in `ALLOWED_TAGS` (`app/modules/provident-editor-html/index.ts:54`), so `:164` skips the tag and nothing else is emitted — no `\n`, no space, no refusal. An HTML document holding a rule loses it on **every** ingress; and the markdown arm renders `---` as `<hr>` (`provident-editor-markdown/index.ts:564`), so `editor_md_read().html` → `editor_html_set` erases the rule from both the html and the derived body. **Fix shape (host):** emit a block break for a dropped void block element, or add `HR` to the allow-list (the markdown arm already serializes it); **row:** the same fixture extended with `<hr>` — **no such row exists** (no script in `app/scripts/` mentions `<hr>` in an html-arm context).

## D-122 — MEDIUM (HOST-SIDE, the editor TOOLS): `editor_html_set` CONVERTS a markdown document to html in place, and `corpus_set_content` stores `html` with no sanitizer at all — so "sanitized" is a property of the editor's PAINT, never of the RECORD

**STATUS `2026-12-22` — FOUND by the `html-editor` research brief (HED-4/HED-3); NOT fixed, and this one is now topical because DR-5 closed the symmetric door.** Three write paths, all pre-existing: (a) `editor_html_set` (`provident-editor-html/index.ts:357-364`) takes the id **from the payload**, never asks the document's format, announces without an `adopted` member (`:321-335`) so the shell's "an adoption is not an edit" guard (`provident-astrographer-shell/index.ts:1198`) does not fire, and the save writes both `body` and `html`; the stage then flips the in-memory format (`provident-stage/index.ts:1169-1175`); (b) `corpus_set_content` (`corpus:3075-3091`, agent-callable at `:3816`/`:3881`) assigns `doc.html` **verbatim**; (c) the operator's two source doors (`provident-editor-html/index.ts:616-641`) — those at least pass the sanitizer. **The asymmetry DR-5 created:** the markdown editor now refuses `editor_set({html})` by name (`html-not-accepted`), while the html editor still accepts **any** document's html and converts it. **Fix shape (host, a separate unit with its own red set):** refuse a set whose `documentId` resolves to a document of another format (`format-mismatch`), and stop advertising an unsanitized `html` member as writable; **row:** `editor_html_set` over a **markdown** document's id answers the refusal and the record's `flag` is unchanged — **no such row exists**; the closest rows (`app/scripts/verify.mjs:3858`, `:3865`) assert only that the *models* do not cross.

## D-123 — **HIGH** (OUR HARNESS, `app/scripts/verify-rich-caret.mjs`): the CDP client never inspects `msg.error`, so an unsupported or rejected method reads as `undefined` — a row can conclude from an ABSENCE it never produced

**STATUS `2026-12-22` — FOUND by the `batteries` research brief (BAT-F1); NOT fixed.** `verify-rich-caret.mjs:62-66` resolves the pending promise with the raw message and no error check, where `scripts/live-drive.mjs:99-103` throws `${method}: ${msg.error.message}` and sets an `objectGroup`. Today every method the leg calls is proven, so the defect is latent — **but the first primitive the live-syntax unit adds is exactly the kind a protocol can refuse**: `Input.imeSetComposition` is unproven in this repo, and a refusal would be read as *"no render fired during composition"*, the **inversion** of the row's claim. **Fix shape:** adopt the `live-drive` client shape (or share it); **row:** a fixture method the protocol rejects must fail the run, not silently pass — the battery-exit fixtures (`app/scripts/fixtures/battery-fixture-*.mjs`) are the precedent for a harness self-check. **SCOPE WIDENED `2026-12-22` (the `batteries` design's `BAT-N1`): the swallow is not one leg's — a census found the same `send` shape in FIVE legs, so the fix is one shared client, not one file's edit.** **⟨RE-READ `2026-12-23` (Unit-0 documentation review) — STILL ACCURATE, both sides:** `verify-rich-caret.mjs:62-66` is exactly the swallow (`new Promise((resolve) => { pending.set(id, resolve); … })` with no `msg.error` inspection), and `scripts/live-drive.mjs:99-103` is exactly the shape to adopt (`:102` throws `` `${method}: ${msg.error.message}` ``). **The defect is UNFIXED and its hazard is unchanged** — and it now also gates the one live row Unit 0 owes (see D-117's layer note), because a refused CDP method in a live repaint row would read as "the module did not repaint".⟩

## D-124 — MEDIUM (OUR HARNESS): three `0.4.3`-era corrections never reached the rich leg — pointer events carry no `buttons`, `capabilityViolation` is imported and never called, and two legs duplicate or skip the `stopApp` teardown

**STATUS `2026-12-22` — FOUND by the `batteries` research brief (BAT-F2/F3/F4); NOT fixed.** (a) **51** `Input.dispatchMouseEvent` calls in `verify-rich-caret.mjs` and **0** carrying `buttons` (the `0.4.3` pass fixed this in `scripts/live-drive.mjs` and recorded why: `event.buttons === 0` is the shape of a **hover**, `docs/next-steps.md:41-44`) — for a caret row this is not cosmetic, because a contenteditable's own selection logic reads it. (b) `capabilityViolation` is imported (`:11`) with **0** call sites, so the RCA-12 "a UI scenario must not degrade to transport-only" guard is inert on the very leg the UI rows live in (`verify-panes-live` has the same import-without-call). (c) the leg's `finally` is `child.kill('SIGTERM')` + a hand-rolled `process.exit` (`:3636-3645`) instead of `stopApp` + `exitWithVerdict` (`app/scripts/lib.mjs:529-578`), and `verify-display-state.mjs:124-160, 605-610` re-implements `stopApp` inline — two duplicates of D-108's one implementation, saved only by `battery-run.mjs`'s `--profile` kill — and `BAT-N12` corrects that: the kill saves the **next leg after a HANG**, not an orphaned child that outlives a clean exit. **Limb (a)'s disposition, ruled `2026-12-22`:** the new live-syntax leg **sends no pointer event**, so no row it runs can red a missing bitmask; the conversion is therefore **out of that component's scope and recorded unfixed**, and its inheritor is the **`verify:rich` leg's own next unit** (the leg that owns the 51 dispatches). **Fix shape:** the three edits, in one pass, before any marker row lands.

## D-125 — MEDIUM (OUR HARNESS): no caret placer can address a **block-relative offset** on the markdown surface, no selector can make a range **span** a marker, and **ten** caret/ink sites count a marker's characters (a census, `BAT-F5`) — so the two rows DR-8's rules need cannot be written at all

**STATUS `2026-12-22` — FOUND by the `batteries` and `stage-surface` research briefs (BAT-F5/F6, STG measure helper); NOT fixed.** The **only** placers are `place(offset)` (`verify-display-state.mjs:343-368`, a document-offset walk with no block scoping), `ufCaretAt` (`scripts/live-drive.mjs:3198-3209`, block-**end** on a *different* surface, hard-coded to the html page-edit id) and `w1Select(word)` (`verify-rich-caret.mjs:1709-1728`, a **word address** inside one text node — it cannot collapse to a caret, cannot select a marker span, and cannot span an element boundary). The caret/ink readers count **every** text node — `Range.toString().length` at `:412`, `:1595`, `:1864`, `:2970`, `verify-display-state.mjs:306` — so the **ruled** editable marker (a real text node) shifts every caret assertion and every body-ink measure by the marker run's length: `after.caret === before.caret` (`:1826`) and the four S2b/S2c ink rows (`:3120`, `:3145`, `:3352`, `:3356`) would red for a **measurement** reason. **Fix shape:** `typeChars` (per-character typing), `caretAt(blockIndex, offset, {markerBlind})` over `surface.children[k]` (a tag-address goes null the moment a row's own trigger retags `<p>`→`<h1>`), a `.md-mark` range selector, and one marker-blind text walk used by **all** the offset/ink sites. **Row:** every caret assertion in the markdown arm re-derived marker-blind, before the unit's red run — otherwise the red set lies.

**⟨RE-READ `2026-12-23` by the Unit-0 documentation review: the defect's SUBSTANCE verifies and two CITATION classes have drifted (`RCA-6`; nothing above is rewritten).⟩**
- **Verified at this head:** the three placers are still the only ones — `place(offset)` at `verify-display-state.mjs:343-364` (a document-offset `createTreeWalker` walk with no block scoping) ✓; `ufCaretAt` at **`scripts/live-drive.mjs:3196-3206`** ⟨this entry cites `:3198-3209`; the function starts two lines earlier and ends three earlier, so the cited span still covers its body and the address is corrected here⟩; `w1Select` at `verify-rich-caret.mjs:1709` ✓ — and the five `Range.toString()` caret readers are `verify-rich-caret.mjs:412`, `:1595`, `:1864`, `:2970` + `verify-display-state.mjs:306` ✓ (each is `pre.toString().length`, exactly the marker-counting shape this entry names).
- **DRIFTED, and it is the illustrative tail, not the claim:** the clause `after.caret === before.caret` (`:1826`) — **0 hits** for that comparison anywhere in `verify-rich-caret.mjs` at this head, and `:1826` is a `JSON.stringify` line — and the "four S2b/S2c ink rows (`:3120`, `:3145`, `:3352`, `:3356`)", which are now S2b/S2c **chip-and-page geometry** checks, not marker-counting ink measures. The ink measures that *do* count every text node are the three `range.getClientRects()` sweeps at `:2914`, `:3026`, `:3229`.
- **So the "ten" is the `batteries` design's `BAT-F5` census and is NOT re-taken here.** What this pass measured is **5 caret readers + 3 range-ink sweeps = 8 sites**, with the S2b/S2c family's rows un-enumerated. **Owner: D-125's own unit** (the `verify:rich` fix unit, which holds the 51 pointer dispatches) — re-censusing is its red set's first step. **Nothing about the defect changed: still no block-relative marker-blind placer, still no range that can span a marker, still not fixed.**

## D-126 — LOW (FOUNDATION GAP, `provident-electron` + `provident-ssr`): an authored handler def cannot see the DOM event — the body receives `(ctx)` only, there is **no predicate slot**, and there is no way to `preventDefault` — so a key- or composition-dependent UI rule has no authored home ⟨**FIXED UPSTREAM `2026-12-24` (`0.6.0`, FR-29) — form R1 (event pass-through); the predicate slot (R2) did NOT land, and the acceptance rows are OURS and UNRUN**⟩ ⟨**ADOPTED + PARTLY RUN `2026-12-24`**: `0.6.0` is the INSTALLED release (pack `92f65a68…d2b57933`; composed at `runtime/main/main.mjs:34272`; double gate `1923 s`/`1650 s`, 18 legs, 17 green both), and **row A4 was RUN on the assembled app** — the value at `args[0]`, the frozen view LAST with `type:"input"` (`app/scripts/verify-acceptance-060.mjs`). **A1/A2/A5 remain UNRUN; A1/A5 are PARKED with their trigger** (this app authors no `keydown` def and no authored body the operator surface can make throw — authoring one is a module change this pass does not make).⟩

**STATUS `2026-12-22` — MEASURED by the `stage-surface` research brief (the DR-8 verdict, `SPEC-markdown-live-syntax.md` §10.2); FILED as `FR-29`, not patched.** The def shape is `{name, event?, phase?, body?}` with no `when`/`filter` (`provident-ssr/dist/core/translate.js:152-159`; `../Preempt-Providence/docs/specs/handlers.md:11-18`); the host forwards only `domEvent.type` plus a form control's `value` (`provident-electron/dist/renderer/renderer.js:8918-8928`); dispatch matches the name and calls `body(scoped, ...args)` (`provident-ssr/dist/core/handlers.js:48-63`); the only "event" a body can be handed is the legacy wrapper's stub, which a host-installed modern action never receives (`handlers.md:334-339`). **Why it matters:** the app's own contract needs *Backspace at the marker deletes the run* and *no render during composition* — both information-dependent — and the authored surface is the only place the project-wide UI constraint allows such a rule to live. Today the only working mechanism is a **raw listener re-attached at paint by the painting module** (`provident-editor-markdown/index.ts:826-851`'s `bindShortcuts`), which is a per-module workaround for a missing seam. **Fix shape (upstream):** pass the DOM event (or a `when(event)` predicate) into dispatch for authored handlers, and expose `isComposing`; **row:** an authored `keydown` def whose body observes `event.key` and cancels the default.

**⟨RE-STATUS `2026-12-24` — FIXED UPSTREAM in `provident-electron@0.6.0` (`FR-29`), form R1. Read from the TARBALL's extraction, not the installed tree: `app/node_modules/provident-electron` is still `0.5.1` and answers zero hits for `domEventView`.⟩**
⟨**AND ADOPTED `2026-12-24`**: `0.6.0` is the INSTALLED release (same pack, same `gitHead`; deployed from the published package; composed `0.6.0` at `app/runtime/main/main.mjs:34272`; `typecheck` clean; double gate `1923 s`/`1650 s`, 18 legs, 17 green both) — **`grep -n 'domEventView' app/node_modules/provident-electron/dist/renderer/renderer.js` now answers `:8648`, character-identical to the tarball's**, so the addresses in this entry are the installed tree's own. **Row A4 was then RUN on the assembled app** (`app/scripts/verify-acceptance-060.mjs`): a real CDP input into the authored `editor-md-source` textarea put the value at `args[0]` and the frozen view at the LAST index with `type:"input"` — the append this entry's release implements, measured. **A1/A5 are parked with their trigger** (this app authors no `keydown` def; no authored body the operator surface can make throw).⟩** The release closes the gap in **R1's append form** and **not** in R2's predicate form. Evidence (`/tmp/opencode/pack060/package/`, tarball sha256 `92f65a68…d2b57933`, 27 entries, `gitHead` `e13be2f0`):

- **the publication** — `docs/guides/modules.md:667-670`, the module author's guide: *"**Authored DOM handlers see their event** (`D-629`, FR-29): a value-bearing control still receives its value as `args[0]`; the renderer appends a frozen event view (`type`, `key`, `code`, `isComposing`, modifiers, `preventDefault()`, …) as the **last** argument."*
- **the snapshot** — `dist/renderer/renderer.js:8648-8667` `domEventView(event)`: `type` `:8652`, `key` `:8653`, `code` `:8654`, **`isComposing` `:8655`**, `keyCode` `:8656`, the four modifiers `:8657-8660`, `repeat` `:8661`, `isTrusted` `:8662`, `defaultPrevented` `:8663`, `value` only for a value-bearing target `:8664`, and the one bound function `preventDefault: () => event.preventDefault()` `:8665`. **`target` does not enter the view** (read once at `:8664`), which is this entry's §5 condition.
- **the ordering** — `handleDomEvent` `:8938`: `const extra = []` `:8942`; the value **first** `:8943`; the view **last** `:8944`; `void this.dispatchAndRender(node.id, eventName, extra)` `:8945`. **No `args` shift**: a `contenteditable` handler's `args[0]` gains the view where it had `undefined`, and the entry's row A4 holds by that ordering.
- **the containment** — a throwing body cannot kill the listener: `.catch((error) => console.error(…))` `:8945-8947`.
- **the deviation, recorded** — the view is appended for **every** DOM event, not authored handlers only: `handleDomEvent` is the renderer's single DOM→graph path and carries no authored test. Harmless given the ordering; wider than `FR-29` §6 asked for.

**THE PREDICATE SLOT (R2) IS ABSENT** — no `when` on the def shape, and the renderer's only handler-def warning is still `handler-body-missing` (`:7291`). **`FR-29`'s row A3 is therefore N/A by contract, not unmet.**

**THE ACCEPTANCE ROWS — OURS, AND UNRUN.** `FR-29`'s **A1** (a `keydown` body reads `event.key`; `preventDefault()` cancels the default), **A2** (the same def survives a page re-mint), **A4** (no `args` shift) and **A5** (a throwing body is contained) are **satisfiable by reading the shipped code** and were **not executed** by this pass — no boot, no keystroke, no render turn. **A3** is **N/A**. **Nothing in this entry may be reported as a measured green**, and `app/SPEC-markdown-live-syntax.md` §10.2's two rules remain **owed work** (`docs/pending.md`'s trigger is MET — see that entry). ⟨**The five-address `main.mjs` table and the non-uniform-shift rule are in `D-116`'s annotation; this release's `renderer.js` citations are `0.6.0`-only and have no `0.5.1` address to compare.**⟩
⟨**RE-READ `2026-12-24` (the adoption pass) — A4 IS NOW A MEASURED GREEN; A1/A2/A5 ARE STILL UNRUN AND A1/A5 ARE PARKED.** On the
assembled `0.6.0` app (`app/scripts/verify-acceptance-060.mjs`, exit 0) a real CDP input into the authored `editor-md-source`
textarea was read **at the host's dispatch call frame** (CDP breakpoint, `runtime/renderer/renderer.js:8945`): `eventName:"input"`,
`argCount:2`, `args[0]` = the textarea's value (253 = 242 + 11 typed), the LAST argument the frozen view with **`type:"input"`**, a
`preventDefault` member and **no `target`** — and the markdown model equals the textarea (253), which is what makes `args[0]` the
value rather than the view. **A1/A5 are PARKED with their trigger** (this app authors no `keydown` def; no authored body the operator
surface can make throw), **A2 unrun** (it needs the same authored def's author→apply round trip).⟩

⟨**RE-READ `2026-12-25` (the session handover pass) — THE TWO CELLS ABOVE THAT READ *"A1/A2/A5 remain UNRUN; A1/A5 are PARKED"* ARE SUPERSEDED, and they are KEPT AS FILED (`RCA-8(c)`); this note is the current state.** True on the day they were written, **FALSE at this head**: the DR-8 authored defs landed in `3756a52`, which is exactly the trigger those cells name, and **`A1` and `A5` are now RUN — GREEN on the assembled app** — `A1.1`/`A1.2` of `app/scripts/verify-live-syntax-gate.mjs` (the def reads `event.key`; its `preventDefault()` cancels Chromium's block merge) and `A5` (a real `window.getSelection` injected to throw for exactly one press: `reached:1`, the renderer alive, a second press still firing the rule). `A1` and `A5` were run GREEN **three times** with the leg's six claim rows, and the leg is **in the gate** (`gate.sh:116`). **`A2` remains genuinely UNRUN** (it needs the same def's author→apply round trip), and the real-OS-IME limb remains **PARKED with its trigger** — neither is touched by this note. Recorded in `docs/next-steps.md`'s `MD-3` rows, `FR-29` §8.3's `2026-12-24` discharge, and `docs/HANDOVER.md` §10(a).⟩

## D-129 — MEDIUM (HOST-SIDE, `provident-editor-markdown`): the serializer NEVER DECODES ENTITIES, so a blank rendered read carrying `&nbsp;` is applied over a live model (which then gains the literal `&nbsp;`) and any `&`/`<`/`>` in ordinary text is corrupted on its first round trip

**STATUS `2026-12-23` — FOUND by the Unit-0 adversarial review (`U0-4`); PRE-EXISTING, not introduced by the defect fixes, and NOT fixed.** `decodeEntities` is defined at
`app/modules/provident-editor-markdown/index.ts:147-161` with **zero call sites** ⟨RE-READ `2026-12-23`: an earlier form of this line cited `:134-148`;
the function moved when Unit 0's helpers were inserted, and the zero-call-site reading is UNCHANGED — `grep -n decodeEntities` answers the definition
and nothing else⟩: the serializer's text path runs `collapse`/`addText` (`:416-418`, `:476-479`) over the raw
markup, and `plainTextFromHtml` (`:81-87`) does not decode either. Measured on the built bytes: with the standing model `Title`, a rendered read of `'<p>&nbsp;</p>'` is
**applied** (the model becomes `&nbsp;`), and `'<p>#&nbsp;</p>'` becomes `#&nbsp;`; ordinary text `a & b` comes back as `a &amp; b`. **Why it matters beyond the blank case:** a
contenteditable's DOM reports a trailing space as `&nbsp;`, so *every* trailing-space edit is a candidate, and DR-5's byte-exact corpus cannot hold for any document containing
`&`, `<` or `>`. **The blank predicate SHIPPED IN UNIT 0 IS ENTITY-BLIND WITH IT** (`isBlankDocument` trims and strips the marker run; it never
decodes), so `'<p>&nbsp;</p>'` reads as the **content** `&nbsp;` and is applied over a live model — this is the one shape in D-117's family that
the `2026-12-23` fix does **not** close. **Fix shape:** decode in the serializer's text path (one call, before `collapse`) — or, as the narrow half, in the blank predicate before splitting; **rows:**
a `&nbsp;`-blank read must be refused like any other blank, and `a & b` must round-trip byte-exactly. **Owner:** the serializer/exactness unit (the live-syntax work's step 1/2,
`design.md` §9.1's hoist unit and §9.5's exactness unit — `MDL-INV-3`'s byte-equality claim cannot hold until this lands),
not this defect-fix unit.

## D-128 — **HIGH** (HOST-SIDE, BOTH editors): the surface map is a plain object, so `documentId: '__proto__'` POISONS it — every later unknown id reads an inherited record, and `constructor`/`toString` answer as if they were documents

**STATUS `2026-12-23` — PART FIXED: the MARKDOWN module's two sites are fixed; the HTML module's two sites remain and are the `html-editor` component's `HED-U2`.** **Fixed here:** `var surfaces = Object.create(null)` at `modules/provident-editor-markdown/index.ts:699` (entry/main half) and `:769` (client/realm half) ⟨a `2026-12-23` doc-review re-read: an earlier form of this line cited `:664`/`:734`, which were the pre-fix offsets and are now inside the two new comment blocks⟩. **Rows: `MDL-UT-27/e1..e6` + `c1..c4` — TEN checks, all green** in `scripts/verify-editor-defects-unit.mjs` ⟨CORRECTED `2026-12-23`: this line read "22/22 green", a figure the leg never had — the leg's own run prints 6 entry rows + 4 client rows for the D-128 block, and the whole leg is 42 checks (`/tmp/opencode/unit0-leg2.log`, `ALL CHECKS PASSED`)⟩. **Still open:** the HTML module's two sites (`modules/provident-editor-html/index.ts:319`, `:389` — RE-READ `2026-12-23`: both still `var surfaces = {}`), owed as **`HED-U2`** with `HED-IT-8` as its door row. **FOUND `2026-12-22` by the `markdown-editor` design pass (`MDL-N16`).** The pre-fix shape, kept as filed: both halves of both editors held their records in a bare object literal — `var surfaces = {}` ⟨at `markdown:661`/`:729` **before** this fix; the html arm's `:319`/`:389` are unchanged and still hold it⟩ — and look them up with `var held = surfaces[id]; if (held) return held;` (`markdown:101-105`, `html:278-282`). Consequences, all reachable from the agent-facing tool door (`editor_set`, which takes its id **from the payload**, `markdown:733-740`):
- `documentId: '__proto__'` makes `surfaceOf` answer `Object.prototype` (truthy) instead of the empty record — so `held.text` is `undefined`, `held.caret` `undefined`, and the `text-required`/blank arms read garbage;
- **writing** that key (`applyTo`'s `surfaces[id] = …`) **replaces the map's prototype**, so *every* later unknown id inherits that record — a real cross-document leak: `editor_read({documentId: 'anything'})` then answers the poisoned record;
- `documentId: 'constructor'` / `'toString'` answer the Object function, which `typeof` reads as `function`, not as the lawful empty record.

**Reproduction (node, no boot) — ⟨CORRECTED `2026-12-23` by the Unit-0 TestWriter, whose red run measured it (`app/scripts/verify-editor-defects-unit.mjs`, rows `MDL-UT-27/e1..e6`, `c1..c4`)⟩.** The FIRST form of this paragraph claimed that after writing `'__proto__'` a later *unknown* id inherits the payload. **It does not**: an own-property miss never reaches the prototype, so `'never-set'` answers the **empty record** today (row `e2` is green — measured, not assumed). The leak is real but **narrower and sharper**:

- **an id that collides with the poisoned record's MEMBER names** — `documentId:'text'` (also `caret`, `scroll`, `dirty`) — now answers the *value* `'x'` inherited from the poisoned prototype, so the whole record reads as undefined members (**row `e5`, RED**);
- **an id named after an `Object.prototype` member** — `'constructor'`, `'toString'` — answers a function or a string instead of the empty record (**rows `e3`/`e4`, RED**);
- **the write itself** is accepted and returns a half-formed record with `caret`/`scroll` undefined (**row `e1`, RED**);
- **the client half** shows the same three shapes through the stage's `editor-set` and `editor-md-read` (**rows `c1..c3`, RED**), with no id-addressed read door of its own to amplify it (recorded in that leg's header).

**So the defect's severity is unchanged and its reach is now exact**: three measurable shapes, all red on today's bytes, and the fix (`Object.create(null)`, or an own-property lookup — **both pass the rows**) turns all of them green.
**Fix shape (host, one line per half):** `var surfaces = Object.create(null);` in all four sites, with the lookup's `if (held)` unchanged (a null-prototype object has no inherited members to leak). **The repo already owns the predicate for the belt-and-braces arm:** `isPrototypeKey` (`src/main/record-engine/display-shape.ts:184`) is a total test used exactly this way as an admission filter (`display-family.ts:217`), so a module may refuse the key by name instead of — or as well as — hardening the map. **Rows:** a red-first unit row per editor (`documentId:'__proto__'` does not answer as a document; a later unknown id still answers the empty record) plus a live door row — the design pass wrote them as `MDL-UT-27` / `MDL-IT-15`.

**THE STAGE IS A DOWNSTREAM READER OF THIS, AND ITS OWN GUARD CANNOT SEE IT** (`2026-12-22`, the `stage-surface` design's §6 note): both editor halves re-emit the poisoned record on `editor-changed`, so the stage's adoption arm can consume a `text`/`caret`/`live` that is not the operator's — and `STG-F2`'s stated-`module` check cannot catch it, because the emitter genuinely *is* `provident-editor-markdown` (a corruption behind a lawful emitter, not a foreign report). The stage carries a **negative row** (`STG-UT-17`: no `{}` in the stage's bytes is indexed by a documentId — `surfaceIds` is keyed by authored constants, `surfaceModes` by a page id `pageIdFor` has already stripped, and `current` is one object), so the stage's own immunity is asserted rather than assumed. **The remedy stays here, in the editors' four sites.**

## D-127 — MEDIUM (HOST-SIDE, `provident-editor-markdown`): the `ctrl+b`/`ctrl+i` chord DISCARDS `execCommand`'s return and re-uses the **pre-command** caret offset after the re-render

**STATUS `2026-12-23` — FIXED in Unit 0, with the fix's own premise CORRECTED mid-unit (the as-filed status and the round-1 premise are KEPT BESIDE this line, not rewritten — `RCA-8(c)`).** Three changes shipped, all in `bindShortcuts`
(`modules/provident-editor-markdown/index.ts:866-908`): **(a) the return is consumed** — `execCommand`'s answer is compared to `true`, and a
`false` **or a throw** is the same **named no-op** (`chord-noop key=<b|i>`, one line, never the body, no serialize, no apply, no paint);
**(b) collapsed-ness is read BEFORE the command** (`wasCollapsed`, from `richCaretOffset` × `richSelectionEnd`), because a browser may
collapse the selection *after* a successful command (`b3`); **(c) the caret is re-based IN MODEL SPACE** by the new helper `modelCaretOf`
(`:657-670`) — the DOM offset is aligned character-by-character against `plainTextFromHtml(renderMarkdown(model))`, a character the plain
text carries advancing both, a delimiter the rendered surface does not show advancing only the model — and the answer is clamped to
`[0, text.length]`, so it **can never exceed the document the record holds**.
**Why the design's original delta was WRONG (measured, `U0-2`/`U0-3`):** it added the delimiter width to a **DOM text offset**, and the DOM
carries a `<b>` element (zero text) where the model carries `**` (two characters), so a constant sign added to a DOM offset is only
locally true. **The rows that prove it: `MDL-UT-24/a1..a5` + `b1..b4`** — `b1` with prior markup (`&#42;&#42;one&#42;&#42; two`) hands `apply` the model
end-of-run **13**, not the DOM-space 9; `b2` a **toggle-off** lands at 7 (a valid model position, never past the model end); `b3` a command that
leaves the selection **collapsed** still re-bases past the inserted delimiter (9, not 7); `b4` a **throwing** command is the same named no-op as
`false` (`U0-8`); `a3`/`a4` still assert the simple `7 + 2 = 9` / `7 + 1 = 8` arms **and** that the repaint carries the CANONICAL form. **11
checks over 9 row ids (`a1..a5`, `b1..b4` — `a3` and `a4` each emit a second, repaint check), all green** (the `2026-12-23` reading: 42/42). **LAYER (`RCA-12`): ENVELOPE-CLASS — the scenario injects `execCommand`'s answer *and* its
DOM/selection effect**, so these rows prove what the MODULE does with an answer, never what a browser would do; **there is NO LIVE ROW for
D-127** (the live family `verify-rich-caret.mjs:1737`/`:1740` still asserts the DOM and the model but never the caret).

**AS FILED, `2026-12-22` — found by `MDL-T2` of the `markdown-editor` research brief; NOT fixed.** `bindShortcuts` calls `document.execCommand('bold'|'italic')` inside a `try` whose only failure handling is `catch { return; }` (`app/modules/provident-editor-markdown/index.ts:845-846`), then serializes, applies and `paintNow`s with `keep` — read **before** the command (`:839-840`). The command inserts `**`/`*` into the model text, so `keep` no longer denotes the same position after the re-render; and a `false` return is indistinguishable from success. **Why it matters now:** DR-1 keeps inline constructs element-derived, so the chord survives v1 — and it is the one path that writes markup into the document on purpose. **Fix shape:** consume the boolean (a `false` is a named no-op, not a silent success) and re-base the offset by the inserted delimiter's length; **row:** `ctrl+b` with the caret mid-word leaves the caret **inside** the run — the live row family (`app/scripts/verify-rich-caret.mjs:1737`/`:1740`) asserts the DOM and the model but never the caret. **⟨MEASURED `2026-12-23` by the Unit-0 adversarial review (`U0-2`/`U0-3`, `archive/reviews/2026-12-23-unit0-defect-fixes-adversarial.md`): the first fix was WRONG in two ways and is being corrected in the same unit — (a) it added the delimiter width to a **DOM text offset**, which excludes every markdown delimiter, so with a prior `**…**` the emitted caret is 9 where the model's end-of-run is 13; (b) it read collapsed-ness **after** the command, so a toggle-off emits a caret **past the model's end** (9 on a 7-char model) and a browser that collapses after success lands on `+0`. The corrected shape reads the pre-command collapsed-ness, derives the delta from the **model** and clamps to `text.length`.⟩**

## D-117 — HIGH (HOST-SIDE, `provident-editor-markdown`): the blank guard refuses WITHOUT repainting, so an emptied host leaves a blank surface over a live model

**STATUS `2026-12-23` — FIXED (the **rendered-DOM door only**, and on the ENVELOPE layer — see the layer note below) in Unit 0; the as-filed
status ⟨"`2026-12-22` — FOUND by the independent attack-surface review of `SPEC-markdown-live-syntax.md` (F3), NOT yet fixed"⟩ is KEPT
BESIDE this line, not rewritten (`RCA-8(c)`).** The shipped shape is the html arm's (`D-95`), copied: the refusal is **named** and returns
`{status:'refused', reason:'blank-over-content', documentId}`, the standing model is **repainted at the record's own caret**
(`paintNow(standing, standing.caret)`), and **one** log line carries §7's grammar — `blank-over-content door=surface refusal=blank-over-content
documentId=<id>` plus the model's **length**, never its text (`modules/provident-editor-markdown/index.ts:1020-1030`). The guard is
**marker-blind**, so the shapes this entry's fix shape did not name are covered too: `'# '`, `'<p>#</p>'`, `'<p># </p>'`, `'<p>##  </p>'`,
`'<p>######</p>'` are **refused and repainted**, where the first version of the predicate was **inert** and applied them (finding `U0-1`).
The "before" arm is the same predicate (`isBlankDocument(standing.text) === false`), so a blank over a **blank** standing model (whitespace-
or marker-only) still **applies** — nothing is lost, and the guard cannot pass by refusing everything (`U0-7`).
**Rows: `MDL-UT-13/r1..r5`, `MDL-UT-10/m1..m8`, `MDL-UT-13/r6a`/`r6b`** — 15 checks, all green in `scripts/verify-editor-defects-unit.mjs`
(this file's `2026-12-23` reading: **42 checks, 42 PASS, 0 FAIL**). **LAYER, stated because it bounds the claim (`RCA-12`): ENVELOPE-CLASS —
the built artifact's two halves driven through `new Function` under a fake DOM in node. There is NO LIVE ROW for D-117 yet**: the
live rows that would see it (`MDL-IT-8(a)`'s repaint limb, `MDL-IT-9`) are the `verify:live-syntax` leg's and are **unwritten**. So this
entry is **envelope-green only**: it does not claim the assembled app repaints, and no undo/paint race was driven. **The named limitation
DR-15 carries is UNAFFECTED by this fix** (a document still cannot be erased from the rendered arm — `SPEC` §11.8) — see the §11.8 note
this pass added.

**AS FILED, `2026-12-22`:** The markdown
arm's `editor-md-set` answers `{status:'unchanged'}` on a blank read and **does nothing else**; the html arm (D-95's fix) logs
`blank-over-content` **and repaints the standing model**. Because `node.innerHTML = wanted` destroys the editing host's undo history, a
`ctrl+z` can undo *past* a paint to the authored empty node → `input` fires on an empty host → the guard refuses and **leaves the blank
surface standing**. The operator sees an empty editor over a live model; the next keystroke serializes a one-character document and the
shell saves it. Today this needs an undo/paint race; a per-`Enter` re-render (the live-syntax proposal) would make it an every-paragraph
event. **Fix shape:** mirror the html arm exactly — log the refusal AND repaint the standing model. **Row:** re-render, `ctrl+z` twice, one
keystroke → the record body is not replaced by that keystroke alone.

## D-116 — LOW (**`provident-electron@0.4.2`**, upstream): a service that declares `capture` in its MANIFEST cannot be REDIRECTED by the operator — `mode:'remote'` is refused `<name>:capture.mode` and nothing in the override can clear it, so the credential member and the operator's escape are MUTUALLY EXCLUSIVE on one declaration (**OBSERVED by our own live battery, which the release's own rule took down**)

**STATUS `2026-12-22` — OBSERVED, HANDED OFF (upstream-owned); THIS APP'S DECLARATION MOVED THE CAPTURE TO THE DEPLOYMENT'S
OVERRIDE BECAUSE OF IT.** Found while adopting `0.4.2`: `verify:gnosis` (the live engine battery) redirects the SAME declaration
at its own bridge with the release's REMOTE arm (`D-597`: `mode:'remote'`, endpoint, no process — one fresh engine store per run).
With `capture` in the manifest the app never reached its supervisor at all: the effective config was refused

```
dist/main/main.mjs:39194-39196
if (mode !== "local" && (declaration.capture !== void 0 || override?.capture !== void 0)) {
  return { refusal: `${declaration.name}:capture.mode` };
}
```

⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0` BUNDLE** (`app/node_modules/provident-electron/dist/main/main.mjs`, sha256 `bffc1965…b487b01`, byte-identical to `app/runtime/main/main.mjs`; `grep -n 'capture.mode'`): the same three lines now sit at **`dist/main/main.mjs:39425-39427`**, inside `effectiveService` (which opens at `:39418`). **The as-filed `39194-39196` is CORRECT for `0.4.3` and is kept above as filed** (`RCA-8(c)`); on `0.5.0` that range is a module-candidate loop and resolves to nothing of this defect's. **The behaviour is unchanged** — same condition, same refusal name — only its address moved.⟩ ⟨**RE-TAKEN `2026-12-24` ON THE `0.6.0` TARBALL** (`/tmp/opencode/pack060/package/dist/main/main.mjs` — the tarball of sha256 `92f65a68…d2b57933`, 27 entries, `gitHead` `e13be2f0`; **the INSTALLED tree is still `0.5.1`**, which is why this reading is labelled by its artefact)
⟨**RE-READ `2026-12-24` (post-adoption) ON THE INSTALLED `0.6.0`**: the installed tree is **`0.6.0`** now (pack `92f65a68…d2b57933`, deployed; composed `runtime/main/main.mjs:34272`) and the same three lines sit at **`:39902`/`:39903`** there — **the address is unchanged, so this entry needs no repoint**; the "INSTALLED tree is still `0.5.1`" clause is the closing pass's provenance and is kept as filed (`RCA-8(c)`).⟩: the guard is now at **`:39902`** — `if (mode !== "local" && (declaration.capture !== void 0 || override?.capture !== void 0)) {` — and the refusal at **`:39903`**, `return { refusal: \`${declaration.name}:capture.mode\` };`, i.e. **+476** from `0.5.1`'s `:39426`/`:39427`. **Same condition, same refusal name, third address.** **THE SHIFT IS NOT UNIFORM — this is the reading a later pass must not turn into a constant:** `+476` here, **`+528`** at `IPC_SERVICE_STATUS` (`:57068` → `:57596`, `D-113`), **`+533`** at the stdio arms (`stopServicesThenExit` `:57403`/`:57408` → `:57936`/`:57941`, `D-104`), **`+493`** at `createStopThenExit` (`:41571` → `:42064`) and **`+481`** at `stopAllServices` (`:40926` → `:41407`) — one release moved five cited addresses by five different amounts, so every `file:line` into `main.mjs` is **re-read, never arithmetic**.⟩

— and the refusal is not a `service-refused` EVENT a consumer can see either: the record is dropped before a supervisor exists, so
the app boots with a service that neither starts nor says why (measured: the host named the approval digest for a `mode:'remote'`
entry on `0.4.1`, and on `0.4.2` named NOTHING, for 90 s, with `enabled:true` plus the redirect in the file).

**WHY IT IS A GAP AND NOT JUST A RULE.** The rule's premise is sound (a capture describes how to authenticate to a process the host
SPAWNS; a remote has no spawn). What does not follow is that the operator has no way OUT: the check reads the DECLARATION's capture
*and* the override's, and there is no member that removes the declaration's — so an operator who needs to point a captured service
at a different host (a shared engine, a staging instance, a battery's own bridge) has exactly two options: edit the module's
manifest (not the operator's business) or give up the capture for every deployment. The two escapes are mutually exclusive on one
declaration.

**REPRODUCTION (measured, and it is what failed this pass's gate leg).** Manifest with `capture` + `lifecycle`; a fresh profile
whose `provident-services.json` carries `enabled:true` and `override:{mode:'remote', endpoint:'http://127.0.0.1:3788'}`; boot: no
process, no digest line, no `service-*` event, and — because the approval digest is composed over the EFFECTIVE config, which is
refused — no way for the deployment helper to capture a digest at all (`approveService` timed out at 45 s and then 90 s).
`npm run verify:gnosis` on the `0.4.2` adoption is the failing row set; with the capture moved to the override (below) the same
battery is **146/146 green** again.

**PROPOSED FIX SHAPE (upstream).** ONE of: (a) let the override CLEAR the declaration's capture (`capture: null`, or an explicit
`capture: {remove:true}`), so the remote arm keeps its meaning and the operator decides; (b) accept a remote with a capture and
treat it as INERT (the capture simply never fires — nothing is spawned), refusing only a capture that is USELESS with a stated
reason rather than the whole service; or (c) keep the refusal and give it a shape a consumer can see — a `service-refused` record
with `reason:'capture.mode'` at boot, plus one sentence in `docs/guides/services.md` §2 stating that a capture and a redirect are
mutually exclusive (today the guide says nothing).

**CONSUMER SIDE, HERE.** `astrographer-gnosis`'s manifest keeps the engine's LIFECYCLE and the provider `env`, and the capture
lives in the DEPLOYMENT (`provident-services.json`'s `override.capture`, written by `scripts/lib.mjs`'s `approveService`; the
approval digest covers it). Rows `A1`/`A3a`-`A3e` of `verify:engine-lifecycle` measure that the direct spawn is authenticated with
it, and the module's own comment states the trade (`modules/astrographer-gnosis/index.ts`, the service declaration's header). This
is a WORKAROUND with a stated end: the day the dev-bridge battery retires (the release's own "consumer adoption" item), the
capture moves to the manifest and this row closes.

## D-118 — LOW (**`provident-electron@0.4.3`**, upstream DOCUMENTATION): the release record narrows the zone-resize defect to "only right sidebar and bottom zones, top/left function correctly" — read MID-GESTURE on this app's own strips, the LEFT strip fails the SAME three readings, one lag behind (**OBSERVED by this app's new live rows; the fix itself is correct and adopted**)

**STATUS `2026-12-22` — OBSERVED, HANDED OFF (upstream-owned). NOTHING IN THE PACKAGE WAS PATCHED; `0.4.3` IS ADOPTED AS
PUBLISHED.** `CH-341`'s record (`strata/records/zone-preview-reflow-043-patch.md`) explains the mechanism correctly — the
preview wrote ONE member while the delivery pins the remainder at `flex: 0 0 <measured>px` — and then attributes the report's
shape to the strips' position: *"the `top`/`left` strips stand **after** their zone, on the edge the size change moves, so the
handle still follows (with a lag) … **Why only right/bottom**"*. On the SETTLED boxes that is true, and every row in the record
reads settled boxes.

**REPRODUCTION (measured; the rows are `PANES-ZR-0`/`ZR-1`/`ZR-2` in `scripts/verify-panes-live.mjs`).** Drag each strip 40 px with
real CDP pointer moves and read the geometry BEFORE the release, while the preview and not the delivery is what the boxes show
(`0.4.2`, one run, same app, standing zones left 180 / right 90 / top 140 / bottom 60, stage `0 0 682px`, arrangement `0 0 456px`):

| strip | strip travelled | stage / arrangement | OPPOSITE zone |
| --- | --- | --- | --- |
| left (the record's "correct" axis) | **+12 of 40** | **±0** | right **−12** |
| right | +23 of 40 | ±0 | left **−23** |
| bottom | +17 of 40 | ±0 | top **−23** |

So the LEFT strip is the same defect: the remainder is pinned on BOTH axes and the delta comes from the opposite zone — it is
only the strip's own lag that makes it *look* right, and the release (which re-runs the plan) moves the strip to the pointer on
every axis, i.e. the snap the record says happens on right/bottom happens on left/top too (`after` on the left run: stage
682 → 642, strip 199 → 227). A consumer who reads the record to decide whether THEIR left/top handles are affected is told they
are not.

**PROPOSED FIX SHAPE (upstream, documentation only).** State the property as the record's own `Z5` invariant extended to the
boxes — *"the preview's BOXES equal the delivery's, on every axis; only the strip's lag differs per axis"* — and say in the
"why only right/bottom" paragraph that the axis only changes how VISIBLE the defect is, since `zonePreviewOf` had exactly one
write for all four strips. No code change: `0.4.3` already moves the remainder on both axes, which this app measures green on all
three strips.

## D-119 — LOW (OUR TEST, found and FIXED in the `0.4.3` pass): the display battery's `P30-C2c` asserted a NEGATIVE that is FALSE on both bundles — a device-metrics override, its clear and a synthetic `resize` EACH advance the layout-paint receipt by exactly one on a settled app, so "the override paints nothing" was never a measurement (**OBSERVED by the `0.4.3` gate, which red'd it on FOUR boots; the row is corrected, not re-run**)

**STATUS `2026-12-22` — FIXED HERE (host-side; nothing in the package touched, and the release is NOT the cause).** The `0.4.2`
adoption wrote `P30-C2c` as the negative that keeps its forced-paint row honest: *"a device-metrics override and a synthetic `resize`
both leave the receipt UNCHANGED (`n` → `n`)"*, on a reading that turned out to be an unsettled sample. The `0.4.3` gate red'd the
row on **all four** boots of the display legs (`{"before":22,"metrics":23,"synthetic":24}` on `display-1` run 1 and run 2 AND on
`display-2` run 1 and run 2 — identical, so not load and not a flake).

**THE DECISIVE CONTROL — the SAME app carrying the OTHER bundle's renderer.** A copy of the composed app with `0.4.2`'s
`dist/renderer/renderer.js` (`8e5cac59…`) beside the installed `0.4.3` (`53390e06…`), driven by one probe that SETTLES the app
first (five receipt samples over 1.5 s, all equal, so no drive can be pending) and then triggers:

```
0.4.3 : settled 18 → metrics 19 → clear 20 → settled 20 → synthetic resize 21 → control zone-write 22
0.4.2 : settled  2 → metrics  3 → clear  4 → settled  4 → synthetic resize  5 → control zone-write  6
```

Every viewport change is ONE layout drive on BOTH bundles. **So this is our row's defect, not a behaviour change in `0.4.3`** —
which matters, because it was the one candidate for "the release changed something we depend on".

**THE FIX.** The row now takes a SETTLED baseline and asserts the advance (`n → n+1 → n+2 → n+3` across the override, its clear and
a bare `resize`), printing the settled samples and `window.innerWidth` beside the verdict (read after the clear ⟨**CORRECTED `2026-12-23` — this clause read *"so it also shows the window back at its own width"*, which the field never showed: the read sits at `scripts/verify-display-state.mjs:532`, ~1.5 s past `clearDeviceMetricsOverride` (`:526`), and it answers **1000** — the OVERRIDE's width on a window configured **980×720** (`main.mjs:57437-57439`). `D-130` states the field exactly; the two entries now agree**⟩). `P30-C2` keeps forcing its paint
through the operator's own `view.commitZones` — not because the alternatives paint nothing, but because that is a PERSON's layout
act rather than the instrument's. Both boots of `verify:display` are green on the corrected row.

**WHAT IT TEACHES.** A row that asserts "this trigger does NOTHING" needs a settled baseline and a control on the same instrument;
without one it can stay green for a year on a coincidence and then red deterministically for a reason nobody can attribute — the
`D-110`/`D-112` class, one layer down.

## D-115 — LOW (OUR TRANSPORT, a CONSEQUENCE of the `0.4.2` adoption): the bridge's `/batch` OPT-IN admission is no longer in the production path — with the DIRECT spawn the engine's commit route is reached through the service DOOR, authenticated by the capture, and `PROVIDENT_ALLOW_BATCH_COMMIT=1` gates only the TEST-ONLY adapter (**RECORDED, NOT PATCHED**)

**STATUS `2026-12-22` — RECORDED (found while moving the deployment to `0.4.2`'s `capture`; the decision was the operator's, the
consequence is this row).** `scripts/bridge-admission.mjs`'s rule was written for the shape that made it necessary: the adapter was
the ONE place a loopback client could speak to the engine WITHOUT passing a module (no `ctx.auth`, no op allowlist), so `POST
/batch` — the engine's COMMIT surface — was refused unless the deployment set `PROVIDENT_ALLOW_BATCH_COMMIT=1` AND the body
carried an explicit `payload.dryRun:false`. With the direct spawn there is no such unauthenticated hop: the engine accepts only
requests carrying the transport token the HOST captured, and the only client that holds it is the door (`effective.capture`), so
`/batch` is reached exactly as every other route is — from a module's `ctx.service(name).request` (i.e. `gnosis_batch_preview`,
whose `dryRun:true` is a local default and whose commit arm answers a bundle over the bus under this app's own policy/approval
rules). **What changed in practice:** an agent or a local page can no longer reach `/batch` at all (the port requires the token),
so the CSRF class D-102 named is narrowed on that route; what is NOT gated any more is the "an explicit `dryRun:false` from a door
client" arm, because the door client is this app's own module and the opt-in now lives one layer up (`workspace.policy`'s approval
rules plus the bundle's own receipt). **Where the old rule still ships:** `scripts/gnosis-bridge.mjs` + `bridge-admission.mjs`
remain the TEST-ONLY transport for the batch batteries (`verify:gnosis-live`'s opt-in positive/negative pair,
`verify:gnosis-unit`'s `BRIDGE-2`), and their rows are unchanged. **Why not patched here:** deleting the admission would remove the
only exhaustive test of the rule and change five routes' behaviour in a pass that was adopting a release, not redesigning the
transport; the arm is retired from PRODUCTION by the deployment's own shape (no bridge in the path), and §14.5 of
`SPEC-batched-commit` states it as-built. An operator who redirects the service with `mode:'remote'` at the old bridge gets the
admission back by definition.

## D-114 — MEDIUM (**`provident-electron@0.4.1`**, upstream): the operator panel's policy write SERIALISES THE BOOT-TIME SNAPSHOT and overwrites the whole file — a hand edit made while the app runs is silently REVERTED by the next Enable/Approve/Disable of ANY service (**OBSERVED by reading the shipped executor; the effect is A6's premise taken one step further**)

**STATUS `2026-12-22` — RE-READ ON `0.4.2`, UNCHANGED AND STILL OPEN (upstream-owned).** The panel's write still composes from the boot-time snapshot and writes the whole file: `servicePolicyAction(servicePolicy.config, …)` at `dist/main/main.mjs:55476` and `writeServiceConfig(app.getPath('userData'), acted.config)` at `:55480` — the same two calls, ~16 lines later than `0.4.1`'s. ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'servicePolicyAction'`/`'writeServiceConfig'`): the same two calls are now at **`:57083`** (`servicePolicyAction(servicePolicy.config, module, declaration, action)`) and **`:57087`** (`writeServiceConfig(app.getPath("userData"), acted.config)`); the functions' own bodies are `:39649` and `:39631`. **Same shape, same defect, moved ~5.6k lines by the capability work.** The as-filed `0.4.1`/`0.4.2` addresses are kept above.⟩

**STATUS `2026-12-21` — OBSERVED, HANDED OFF (upstream-owned).** Found by this pass's adversarial review of the `0.4.1` adoption, after the
battery had already MEASURED the premise: `provident-services.json` is read ONCE, at boot (`readServiceConfig(…), dist/main/main.mjs:54949`),
and the app's `servicePolicy` is thereafter the in-memory copy (`let servicePolicy = readServiceConfig(…)`, `:54949`; reassigned only by the
policy IPC, `:55369`). ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'readServiceConfig'`): the read is **`:56649`** — `let servicePolicy = readServiceConfig(app.getPath("userData"))`, the ONE call, at boot; the function's own body is **`:39353`**. The policy IPC's reassignments are **`:57091`**, **`:57118`**, **`:57136`** (was `:55369`). **Unchanged in substance: read once, reassigned only by the policy write.**⟩ The panel's write then goes the other way:

- **it composes from the SNAPSHOT** — `servicePolicyAction(servicePolicy.config, module, declaration, action)` (`:55361`): the in-memory
  copy, not the file on disk;
- **and writes the WHOLE file** — `writeServiceConfig(app.getPath('userData'), acted.config)` (`:55365`), whose body is
  `JSON.stringify({ version: 1, services: config.services })` (`:39326`, then `renameSync` at `:39328`) — a full replacement, atomic (temp + rename, 0600) but not a merge.

**SYMPTOM.** The documented deployment step is *"edit `provident-services.json`"* — and the release's own guide §3 says so (*"the file below
remains the seed and can be edited before boot"*). An operator who edits it WHILE the app is open (adds another module's service, adds a
`checks` pin, fixes a command) and then clicks **Approve** on ANY service in the panel loses that edit: the file is rewritten from the
boot-time copy. Nothing warns, nothing refuses, and the panel shows the pre-edit state it just restored — so the operator sees a
consistent screen and a file that no longer says what they wrote.

**REPRODUCTION (read; the act itself is the host's IPC, which a module cannot drive — see D-105).** On the installed bundle: boot with a
standing policy, edit `<userData>/provident-services.json` from outside, then invoke `provident:services:policy` from the host's panel —
the edit is gone from the file (the executor's only input is `servicePolicy.config`). The battery's `A6` is the measured half: the file is
not watched, so the in-memory copy IS the authority, and `A6`'s `enabled:false` edit is discarded by the next boot's read of the same
mechanism in reverse.

**SUSPECTED ROOT CAUSE.** Two authorities over one file (the boot-time read and the panel's snapshot) with no freshness check between the
write and the read. The release deliberately reads once (a policy that changed under a running supervisor is a different feature), so the
gap is not the read-once rule — it is that the WRITE does not re-read.

**PROPOSED FIX SHAPE (upstream).** ONE of: (a) `readServiceConfig(userDataDir)` at the moment of the act and compose from THAT (the
in-memory copy stays the supervisor's view, and `refreshServicePolicy` then applies the merged result); (b) keep the snapshot and refuse a
stale file by name — stat/mtime (or a content digest) captured at boot, a mismatch answering `service-config-stale` so the operator is told
to restart rather than losing an edit; or (c) a documented, guide-level statement that the file is READ-ONLY while the app runs, with the
panel as its only writer. Our consumer side does not patch this: `scripts/lib.mjs`'s `setServiceEntry` merges one entry and preserves the
standing top level (fixed this pass after the same review found it dropped `version`), so a CAPTURE never discards an operator's members —
the loss is the panel's.

## D-113 — LOW (**`provident-electron@0.4.1`**, upstream DOCUMENTATION + one wire shape): the release gates `services.status()` on an ADMIN session, but `docs/guides/services.md` §6 still presents it as a plain read-only member — and the refusal is `[]`, the same shape as "no service is declared" (**OBSERVED by READING the shipped code; the non-admin arm cannot be produced on this host**)

**STATUS `2026-12-22` — RE-READ ON `0.4.2`, UNCHANGED AND STILL OPEN (upstream-owned).** `ipcMain.handle(IPC_SERVICE_STATUS, () => authService.status().session.roles.includes("admin") ? serviceStatus() : [])` is now `dist/main/main.mjs:55461` — same gate, same `[]` refusal — and `docs/guides/services.md` §6 still presents the read as plain. The app still never reads the gated surface (D-105). ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'IPC_SERVICE_STATUS'`): the same `ipcMain.handle(…)` line is **`:57068`**, character-identical (the constant itself is `:7333`); **the gate and the `[]` refusal are unchanged**. The as-filed `0.4.1` (`:55346`) and `0.4.2` (`:55461`) addresses are kept.⟩ ⟨**RE-TAKEN `2026-12-24` ON THE `0.6.0` TARBALL** (`/tmp/opencode/pack060/package/dist/main/main.mjs`; **the installed tree is still `0.5.1`**)⟨**RE-READ `2026-12-24` (post-adoption) ON THE INSTALLED `0.6.0`**: `:57596`, character-identical — **unchanged address, no repoint needed**; the "installed tree is still `0.5.1`" clause is the closing pass's and is kept as filed.⟩: the same line is now **`:57596`**, character-identical — `ipcMain.handle(IPC_SERVICE_STATUS, () => authService.status().session.roles.includes("admin") ? serviceStatus() : []);` — i.e. **+528**. **The gate and the `[]` refusal are unchanged**: `0.6.0`'s adjacent work (`service-status`, `D-627`) added a **module-facing** event and did **not** touch this renderer-facing read, which is the point — the defect survives the release untouched, one address over.⟩

**STATUS `2026-12-21` — OBSERVED, HANDED OFF (upstream-owned).** Found while adopting `0.4.1`'s operator settings (CH-333). The
release RECORD is accurate: `strata/records/service-policy-041-patch.md` says *"the `IPC_SERVICE_STATUS` read is admin-gated the same
way"*. What did not follow is (a) the guide an operator is told to read, and (b) the shape of the refusal.

- **The gate** — `dist/main/main.mjs:55346`: ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`: `:57068`**⟩
  `ipcMain.handle(IPC_SERVICE_STATUS, () => authService.status().session.roles.includes("admin") ? serviceStatus() : [])`.
- **The guide** — `docs/guides/services.md` §6 (*"The operator's status read"*) says
  *"`window.provident.services.status()` (the preload's read-only member) answers, per service: state, mode, endpoint … the approved
  digest/snapshot and the bounded log ring"*. It states the WRITE's admin gate in §3 and says nothing about the READ's.
- **The shape** — for a session without `admin` the answer is the EMPTY ARRAY: a consumer cannot tell *"this app declares no
  service"* from *"you are not an admin"*. The host's own panel inherits that: its **Services** section renders a heading, a hint and
  a Refresh button, and NO rows and no sentence saying why (`dist/renderer/renderer.js:22352-22374` has no empty-state arm).

**REPRODUCTION (read, not measured — say so plainly).** The gate is a RENDERER-session role; this host's default auth mode is
`'open'`, whose session carries `admin` (`openRoles()`, `main.mjs:52546` ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`: `:54232`**⟩), so producing the non-admin arm needs a configured identity
this app does not have. The claim is therefore a code reading at the two cited lines, and the guide/code disagreement is checkable by
reading both. What this app CAN measure — and does, every gate — is that it never reads the gated surface at all (D-105).

**PROPOSED FIX SHAPE (upstream).** ONE of: (a) answer a named refusal (`{status:'refused', reason:'auth-forbidden'}` — the shape
`services.policy` already uses at `:55349`) instead of `[]`; (b) keep `[]` and give the panel an empty-state sentence naming the
session requirement; (c) both, plus one sentence in `docs/guides/services.md` §6 stating the gate beside the WRITE's. Any of the
three is a documentation-or-shape edit, not an API break.

## D-111 — **HIGH** (OUR GATE, not the app): a battery printed `ALL CHECKS PASSED` and **never exited** — the gate spent **7 h 37 m** waiting for a verdict it had already been handed (**FIXED HERE; every leg now runs under a bound and an exit assertion**)

**STATUS `2026-12-21` — FIXED HERE.** Symptom, as found: `verify:panes` printed its four PASS rows and
`[verify-panes] ALL CHECKS PASSED`, then sat at **0.0 % CPU in state `S` for 7 h 37 m** (its log written `11:49`, killed by hand
hours later), so the gate loop's `run panes` never returned and every later leg — rich, gnosis, template, engine-lifecycle, the
fresh `check` — never ran.

**THE CAUSE (measured, not inferred).** The battery had **no explicit exit**, and its `finally` was `ws?.close()` + `child.kill()`.
`child.kill()` SIGTERMs the npm `electron` **shim**; the shim forwards it; Chromium closes its window and **keeps running** (the
D-108 measurement, re-measured here); the shim then waits for a child that never dies, so the battery's `ChildProcess` handle never
closes and the process depends on the event loop draining. It does not drain. **A verdict is not an exit.**

**THE `PASSED` LOG vs `exit=1` PAIR — TWO FACTS, BOTH REAL.** (1) The `exit=1` recorded in the gate's summary came from a
DIFFERENT invocation from the hanging one: that line carried **zero** `PASS` rows (an early red — a stale app on the fixed ports
answering `/json` with no page target), while the hanging run wrote the log that ends `ALL CHECKS PASSED`. (2) There is also a real
path from a passing log to `exit=1`: `guardChild` installs `process.once('SIGTERM', () => { stop(); process.exit(1) })`, so ANY kill
of a hung battery (a `timeout`, a `Ctrl-C`, a hand `kill`) turns a passing run into `exit=1`. **Measured again in this pass**: the
panes leg printed `ALL CHECKS PASSED` and then threw `ReferenceError: check is not defined` (a misplaced teardown row) → `exit=1`,
which the harness reported as `outcome=disagreement` — the pair reproduced and caught.

**THE FIX, THREE PARTS.**

1. **A battery's last statement is its exit code.** `scripts/lib.mjs` gains `exitWithVerdict(failures)` and `stopApp({child, ws,
   cdpPort, profile, browserPid})` (the D-108 escalation ONCE: ownership proven BEFORE the kill, `Page.close` sent on the caller's
   own session, the endpoint must REFUSE a connection — a timeout is a wedged app, never "closed" — the **BROWSER** pid SIGKILLed,
   the npm shim measured last). **Eight batteries were AT RISK** (no explicit exit at all): `verify`, `verify-cascade-persist`,
   `verify-event`, `verify-panes-live`, `verify-gnosis-live`, `verify-template-persist`, `verify-boot-open`,
   `verify-boot-open-unit` — all eight now end `exitWithVerdict(failures)`. `verify-auth-surface`, `verify-release-021`,
   `verify-rich-caret`, `verify-engine-lifecycle`, `verify-display-state` and `verify-repo-paths` already exited and now do so with
   the helper where they have a verdict list. `verify-panes-live` additionally stops its app through `stopApp` **inside its
   `finally`, while the CDP session is still open** (a socket closed first leaves the page close nothing to send — measured), and
   asserts its own teardown with the new `PANES-EXIT-1` row (`quit:'sent'`, `closed:true`, `browserGone:true`, `exited:true`).
2. **The harness and the bound.** `scripts/battery-run.mjs` runs a leg and asserts four facts: a VERDICT line appears
   (`--require-verdict`), the process **exits within `--grace` (30 s) of printing it**, the **exit code AGREES** with the verdict
   (pass ⇒ 0), and the **wall clock stays under `--timeout`** (`exit 124`). It kills the leg's whole process group and any process
   naming the leg's `--profile`. `scripts/gate.sh` is the committed gate: **every leg through that harness**, default **900 s**
   (`check` 1800, `rich` 1500, `display`/`gnosis` 1200, `panes`/`auth`/`event`/`cascade-persist`/`template`/`engine-lifecycle`/
   `release` 600, `typecheck`/`paths`/`corpus-unit` 300, `battery-exit` 120; `GATE_TIMEOUT_<LEG>` overrides one).
3. **TWO DEFECTS IN THE HARNESS'S OWN FIRST DRAFT, FIXED HERE (found by running it):** (a) a leg that DECLARES no verdict
   (`typecheck`, the self-check) was failed for printing none — without `--require-verdict` the child's exit code IS the verdict
   (`outcome=exited-no-verdict`, a PASS row); (b) the grace clock was armed by ANY verdict in the stream, so the chained `check`
   leg was killed **30 s after `verify`'s inner `ALL CHECKS PASSED`** with 258 PASS rows and the chain still running — the grace now
   arms only on a leg that declares a verdict.

**THE ROW THAT PROVES IT — `scripts/verify-battery-exit-unit.mjs` (`npm run verify:battery-exit`), SEVEN ROWS OVER SIX
ENGINE-FREE FIXTURES:** `BATTERY-EXIT-PASS-1` (a real exit is accepted, with its code and summary→exit time),
`BATTERY-EXIT-FAIL-1` (an honest red keeps exit 1), **`BATTERY-EXIT-HANG-1`** (a fixture that prints `ALL CHECKS PASSED` and holds
the loop open is killed at the bound and named — the defect in four lines), `BATTERY-EXIT-LIE-1` (verdict/exit disagreement →
`outcome=disagreement`), `BATTERY-EXIT-SILENT-1` (a green exit with no verdict is not a pass), `BATTERY-EXIT-CODE-1` (a no-verdict
leg's code is its verdict) and `BATTERY-EXIT-TIMEOUT-1` (wedged before any verdict → `exit 124`).

## D-112 — LOW (OUR TEST): four `verify` rows are ORDER/STATE dependent — the top-K/search-count family is red on one fresh-profile run and green on the identical retry (**OBSERVED, PARKED with both measurements**)

**STATUS `2026-12-22` — FIXED HERE (THE ROWS OWN THEIR CORPUS; BOTH RUNS AGREE).** The defect was the class it was filed as: four
`verify` rows searched for **`document`** against whatever the ~900 earlier rows had left — RED on one fresh-profile run
(`count:"2 results for \"document\""`, i.e. only two documents matched, so the top-K limited nothing), GREEN on the identical
retry. The rows now CREATE their own five documents carrying a needle no seed document has (`topkprobe`), assert the EXACT counts
that fixture produces, and DELETE it at the end:

| row | claim |
| --- | --- |
| `D-112a` | before the fixture exists: `0 results for "topkprobe"` — the needle is the fixture's and nothing else's |
| `D-112b` | after it exists: `5 results for "topkprobe"` — the number the rows below assert, measured on the fixture |
| the four rows | `2 of 5 results`, `2 of 5` after the refused write, `5` after the reset, `2 of 5` after the agent's write — all EXACT |
| `D-112c` | the fixture is REMOVED: `0 results` again, so no later row inherits this section's corpus |

Nothing is relaxed (every count is an equality, not a pattern), and the needle's ownership is itself a row — which is what makes
`rm -rf profile && npm run check` and a repeat run agree by construction instead of by luck.

**STATUS `2026-12-21` — PARKED, NOT EXPLAINED AWAY.** The gate's `rm -rf profile && npm run check` leg failed once and passed on the
identical retry, with no code change between them:
- **RED** (`20:21`): 910 PASS / 4 FAIL — `the stored top-K limits the result rows` (`count:"2 results for \"document\""`, i.e. the
  top-K limited NOTHING because the corpus held exactly two "document" matches), `the refused write leaves the previous top-K in
  force`, `the reset default applies to the rows`, `the store listener repaints the UI on the agent write` (the last three read
  `renderedHtml` and did not find the settings pane's text).
- **GREEN** (`20:35`): 1155 PASS / 0 FAIL, same commit, same wiped profile, same command.

**WHY IT IS THE D-92 CLASS, AND WHY IT IS PARKED.** The row's own summary prints `N of M results` only when the top-K actually limits
(`modules/astrographer-shell/index.ts:470-474`), so it needs MORE than two documents matching "document" at that instant — a corpus
state produced by EARLIER rows of the same suite (the seed carries nine occurrences across the documents, and the suite creates,
renames and deletes documents as it runs). Its three neighbours read the settings pane, which the same earlier rows leave in a
different state depending on timing. Nothing in this pass touched the corpus, the search, or the settings path (`git diff` on
`modules/` is the gnosis module only), and the same rows passed twice earlier in the day. A retry-based fix would hide it, so it is
recorded with both measurements instead.

## D-103 — **HIGH** (`provident-electron@0.4.0`, FR-25's SUPERVISOR): the ready token is CAPTURED and **INJECTED NOWHERE** — a host-spawned authenticated engine cannot be called, so the lifecycle's whole point (the engine the host starts is the engine the module uses) is unreachable (**OBSERVED, HANDED OFF; nothing in the package patched**)

**STATUS `2026-12-22` — FIXED UPSTREAM (`provident-electron@0.4.2`), AND THIS APP'S PRODUCTION FORM CHANGED WITH IT: the
credential is DECLARATION DATA now, so the DIRECT spawn is the deployment and the adapter override is deleted.** The release reads
the same framed line as the declaration's own `capture` member — `{from:'stdout', prefix, expect?, header, scheme?, maxChars?}`
(`src/shared/service-capture.ts`; the one judge `captureProblem`, installed `dist/main/main.mjs:37462-37470`), admitted at
`:37663-37667` (`service-lifecycle-malformed`, subject `<name>:capture.<field>`, and `<name>:capture.lifecycle` for a capture with
no lifecycle), merged field-wise with the operator's override at `:39194-39214`, captured by a PERMANENT stdout observer armed at
every start (`captureWatcher` `:39635-39648`, `record2.captureLine` set at `:39687`, called BEFORE the log line at `:39536`), the
token cleared at every start (`:39685`) and stop (`:39808`), redacted at `:39512`, and INJECTED at the door
(`:39893-39903`: `effective.auth` — the operator's vault credential — wins; otherwise the capture's `header: scheme + ' ' + value`;
a declared capture that has not arrived answers `service-auth-unavailable` at `:39897-39900`).
⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0` BUNDLE** (readings kept as filed above, `RCA-8(c)`; every address below was `grep -n`-verified on `app/node_modules/provident-electron/dist/main/main.mjs`, sha256 `bffc1965…b487b01`): the one judge `captureProblem` **`:37496-37505`**; the admission **`:37822-37826`** (`service-lifecycle-malformed`, subject `<name>:capture.<field>`, `<name>:capture.lifecycle` when no lifecycle stands); the field-wise merge with the operator's override — and the `remote` refusal — **`:39425-39445`** (`effectiveService` at `:39418`, `mergeCapture` at `:39429`, `mergeCapture`'s own body `:39551-39556`); `captureWatcher` **`:41127-41141`**, `record2.captureLine` set at **`:41179`**, called BEFORE the log line at **`:41028`**; the token cleared at every start **`:41177`** and stop **`:41300`** (`clearCapture` `:41299-41304`); redacted at **`:41004`**; the door at **`:41400-41406`**, with a declared capture that has not arrived answering `service-auth-unavailable` at **`:41400-41402`**. **Every one of these is a MOVE, not a behaviour change: the same symbols, the same names, the same conditions.**⟩ It is never in an event, a
`state()`, a `status()` row or a log line. **The capture is independent of `ready`** — which is the third thing this entry asked
for: this engine prints its credential BEFORE it binds, so `probe:'stdout'` could never have been the readiness gate.
**Measured here** (`verify:engine-lifecycle`, A3a/A3b/A3c on a fresh profile with NO adapter under the host): `gnosis_sync` mirrors
(`sent` > 0), a query answers, a fact read answers a page; A3d's control shows a BARE request from outside the app is still
`401 unauthenticated` (so the green is the injection, not an open port) and A3e shows the credential in no line of the app's
output. The DECLARATION is `modules/astrographer-gnosis/index.ts:3115` (its `lifecycle` is the engine binary — the adapter override this
defect's "what this app does until it lands" paragraph described is GONE) and the capture itself is the DEPLOYMENT's field-wise
override (`provident-services.json`'s `override.capture`, written by `scripts/lib.mjs`'s `approveService`; the approval digest
covers it) because a MANIFEST capture makes the release refuse every operator redirect of the same service — that limitation is
D-116, and it is why this member is one layer down. The direct spawn is measured with it (rows `A1`/`A3a`-`A3e`); `scripts/gnosis-bridge.mjs` remains as the TEST-ONLY transport (see D-115 for the one
consequence).


**STATUS `2026-12-21` — RE-FILED NARROWLY AS `foundation-requests/FR-27-service-token-and-quit.md` §1, AND THE CONSUMER HALF IS
FIXED HERE (D-106).** This pass measured WHICH configuration the defect affects: the **direct spawn** (`lifecycle.command` = the
engine binary) — the shipped production form (the host spawns `scripts/gnosis-bridge.mjs`, which reads the engine's framed
credential and injects the Bearer) answers `gnosis_sync sent:5 / mirrored:5`, a query, and a fact read through the same door
(`verify:engine-lifecycle` B2a/B2b/B2c). Two facts this pass ADDED to the filing: (a) the credential is captured ONLY inside the
`ready.probe:'stdout'` arm (`dist/main/main.mjs:39591`), so an engine whose readiness route is HTTP captures nothing — and this
engine prints its credential BEFORE it binds, so `probe:'stdout'` cannot be the readiness gate either; FR-27 therefore asks for
the capture as its OWN declaration member (`auth:{from:'stdout',prefix,header,scheme}`), not as a side effect of `ready`. ⟨**NO LONGER TRUE ON `0.5.0` — stated, not re-pointed (`2026-12-23` re-take).** This is a `0.4.0` reading and the release **fixed it** (§1 above): on the installed bundle the credential is captured by `captureWatcher` armed at **every** start (`:41127-41141`, `:41179`), **independently of `ready`**, and `ready.probe` is only the readiness gate's own selector (`:37889`). The `:39591` address does not resolve to this code at all on `0.5.0` (it lands in the service-override validator). **The paragraph is kept as filed because it is the FR-27 ASK's premise; the ask itself was ANSWERED in `0.4.2`.**⟩ **CITATION NOTE `2026-12-21` (`0.4.1` adopted):** the `file:line` readings in this entry are the **`0.4.0` bundle's**; on the INSTALLED `0.4.1` bundle the same symbols sit ~75 lines later — the capture `record2.token = line.slice(…)` at `:39666`, `pushLog`'s redaction at `:39462`, and the door's header block at `:39793-39803`. The DEFECT is unchanged by `CH-333` (re-read this pass: the capture is still redaction-only, and `docs/guides/services.md` §2 still says the host injects it). (b) The
consumer's own refusal used to be ANONYMOUS — `gnosis_document_list` answered `{status:'refused'}` with no cause at all; D-106
makes it `{reason:'engine-unavailable', engineCode:'unauthenticated'}`, which is what the battery's PARK row now asserts.

**STATUS `2026-12-20` — OBSERVED AND HANDED OFF (`foundation-requests/FR-26-service-token-and-status.md`).** Symptom: with the manifest's
own `lifecycle` approved (`provident-services.json`), the host spawns `gnosis-server`, the `/engine/status` readiness gate passes, and
every module call through the service door is answered by the engine **`401 {"code":"unauthenticated","message":"the transport token
was not accepted"}`** — `gnosis_sync` mirrors NOTHING (`sent:0, mirrored:0`), `gnosis_document_list` refuses, the wiki is never
created. `provident-electron@0.4.0`'s supervisor reads the engine's framed stdout line into `record.token` and uses it in EXACTLY one
place: redaction of the log ring (`dist/main/main.mjs`, the `pushLog`/`onStdout` arm — `src/main/modules/service-lifecycle.ts`'s
`record.token` appears only in `pushLog` and the `stdout` watcher). The request path injects `effective.auth` from the operator's
override (`readSecret` → the vault) or NOTHING; there is no arm that uses the captured token as a credential.

**REPRODUCTION.** `npm run verify:engine-lifecycle` (the `A` block): a fresh `profile-engine`, `enabled:true` + the host's own digest,
boot, engine pid appears with the app as its parent, readiness passes, `gnosis_sync` → `sent:0`/`mirrored:0`, a direct unauthenticated
`GET /documents` → `401` + the body above.

**WHY IT MATTERS.** D-596's ruling 2 — *"the host captures the ready token and injects `Authorization: Bearer …` at the door"* — and
`docs/guides/services.md` §2 — *"The host **injects** that token as the override's `auth` header"* — both name the behaviour; the
implementation does not have it. Every consumer with a token-authenticated engine therefore keeps its own transport proxy, which is
exactly the FR-25 gap the release closed for lifecycle but not for the credential.

**PROPOSED FIX SHAPE (upstream).** In the request path, when the record captured a token (`ready.probe:'stdout'` + `prefix`) and the
effective config names no `auth`, inject `Authorization: Bearer <captured>` (and let an override `auth` WIN, so an operator can still
redirect with a vault credential); carry the rule in `service-lifecycle.ts` with one row per arm, and state it in §5 of the guide. Until
then this app ships the operator's field-wise OVERRIDE (`command` = its interpreter, `args` = `scripts/gnosis-bridge.mjs …`), which is
the SAME declaration under the SAME executor — and the override is deleted the day this lands.

## D-104 — MEDIUM (`provident-electron@0.4.0`): the stdio disconnect path calls `app.exit(0)`, which SKIPS `will-quit` — a host-spawned service is ORPHANED when the MCP client disconnects (**OBSERVED, HANDED OFF**)

**STATUS `2026-12-22` — FIXED UPSTREAM (`provident-electron@0.4.2`), AND MEASURED HERE ON THE PATH THAT ONCE ORPHANED:** both
stdio arms and the fatal catch now run the inverse BEFORE the exit — `stopServicesThenExit(0)` at `dist/main/main.mjs:55749`
(`end`) and `:55754` (`error`), `stopServicesThenExit(1)` at the fatal catch `:55835`, built by `createStopThenExit`
(`:40002-40016`: one shot, `stopAll()` then `exit(code)`, and it still exits when the stop REJECTS) and wired at `:55825` from
`stopAllServices`. ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'stopServicesThenExit'`/`'createStopThenExit'`): the two `stopServicesThenExit(0)` call sites are **`:57403`** and **`:57408`**, the fatal catch's `stopServicesThenExit(1)` is **`:57489`**, `createStopThenExit` is **`:41571-41585`**, its bound instance is **`:57479`** (`createStopThenExit(stopAllServices, (code) => {…})`), and the `stopAllServices` wiring is **`:57500`**. **Same one-shot inverse, same exit-on-rejection rule.**⟩ ⟨**RE-TAKEN `2026-12-24` ON THE `0.6.0` TARBALL** (`/tmp/opencode/pack060/package/dist/main/main.mjs`; the **installed tree is still `0.5.1`**)⟨**RE-READ `2026-12-24` (post-adoption) ON THE INSTALLED `0.6.0`**: every address in this bracket re-read there and **unchanged** — `:57936`/`:57941` (the two `stopServicesThenExit(0)` sites), `:58022` (the fatal catch's `(1)`), `:42064` (`createStopThenExit`), `:58012` (its bound instance), `:41407` (`stopAllServices`) — so **no repoint is needed**; the "installed tree is still `0.5.1`" clause is the closing pass's and is kept as filed.⟩: the two `stopServicesThenExit(0)` call sites are **`:57936`** (`end`) and **`:57941`** (`error`), the fatal catch's `stopServicesThenExit(1)` is **`:58022`**, `createStopThenExit` is **`:42064`**, its bound instance is **`:58012`** (`var stopServicesThenExit = createStopThenExit(stopAllServices, (code) => {`), and `stopAllServices` is **`:41407`**. **+533** at the three call sites, **+493** at the factory, **+481** at `stopAllServices` — **the shifts differ, so no later pass may add a constant** (`D-116`'s annotation carries the five-address table). **Same one-shot inverse, same exit-on-rejection rule; nothing in this release touches the arm.**⟩ **Row `A5` of `verify:engine-lifecycle` is the measurement this entry asked for:** with the DIRECT spawn
approved, the battery measures the engine's pid, CLOSES THE MCP CLIENT (no CDP quit, no signal — the exact act that left engine
pid 2027182 alive on `0.4.0`), and the pid is GONE and `/engine/status` refuses a connection. The row names no adapter, because
there is none on the production path any more: the thing that used to hide this foundation gap (the app's own adapter, D-107) is
no longer the process the host supervises. `will-quit` keeps its own guard and grace (`:55842-55851`), so the two paths now
converge on the same stop.

**STATUS `2026-12-21` — RE-FILED AS `foundation-requests/FR-27-service-token-and-quit.md` §2, AND THE ADAPTER'S OWN INVERSE IS
FIXED HERE (D-107).** This pass measured the arm AND its consumer-side consequence: the host's `app.exit(0)` sends the detached
adapter NO signal, so the adapter's own inverse never ran either — a fixture-driven row (`BRIDGE-ORPHAN-1`) proved the adapter and
its engine both survived a host that exits with no signal. The adapter now watches its PARENT (`process.ppid`) and runs the same
`shutdown` every other path uses, and `shutdown` COMPLETES the inverse (bounded grace → `SIGKILL` → exit only after the child is
reaped) instead of announcing it. So this deployment no longer strands its engine on this path; the FOUNDATION's inverse is still
skipped for every other consumer, which is what FR-27 §2 asks for.

**STATUS `2026-12-20` — OBSERVED AND HANDED OFF (`foundation-requests/FR-26-service-token-and-status.md` §2).** Symptom: the client
closes the stdio transport (the normal end of a scripted session) and the engine the host spawned stays alive — measured in
`verify:engine-lifecycle`'s first draft: pid **2027182** alive after `client.close()`, with the app that spawned it gone. The cause is
`src/main/main.ts`'s stdin-close arm: `void mcp.close().finally(() => app.exit(0))`. Electron's `app.exit()` quits IMMEDIATELY and runs
NEITHER `before-quit` NOR `will-quit`, so the supervisor's stop (`app.on('will-quit', …)` → `stopAllServices()`) never runs.

**REPRODUCTION.** Boot the app over stdio with an approved lifecycle, find the engine pid (`pgrep -f 'gnosis-server --port'`), close
the MCP client, wait: the pid is still there.

**THE CONTRAST THAT PROVES IT — AND THE TRANSPORT IT WAS MEASURED ON (`2026-12-21`, corrected by this pass's own doc review).**
The SAME boot, quit through CDP's `Browser.close` FIRST, stops the app AND its service: measured directly (a stdio boot with the
adapter approved, `Browser.close` alone, no MCP close) — CDP gone, adapter pid gone, engine pid gone within 5 s. So the hook is right
and ONE quit path bypasses it. **`Browser.close` is NOT a universal quit, though:** the same call against an **HTTP-transport** boot
did nothing at all — the CDP port answered for 30 s and the window never closed — while closing the PAGE (`Page.close`) closed that
app in 679 ms (D-108's fix measures this every run). So A4/B3's green is `Browser.close`'s real effect on the stdio shape they boot,
and the HTTP batteries must not assume it.

**STATUS `2026-12-21` (`0.4.1` adopted) — UNCHANGED, re-read on the installed bundle:** the stdin-close arms are registered at `:55631` (`end`) / `:55635` (`error`) and call `app.exit(0)` at `:55633`/`:55636`, and the inverse still lives only at `will-quit` → `stopAllServices()` (`:55720`, `:39394`). `CH-333`'s new `SL-15` row asserts that `stopAllServices()` kills a child — it does NOT route a quit path through it.

**PROPOSED FIX SHAPE (upstream).** Route the stdin-close arm through `app.quit()` (or `await stopAllServices()` before `app.exit`),
the way the `will-quit` hook does; a quit path that skips a documented inverse is the D-599 inverse-owed row's own subject.

## D-105 — LOW-MEDIUM (`provident-electron@0.4.0`): the service STATE the supervisor holds is exposed to the RENDERER only (`services.status()` preload/IPC) — a module has `ctx.service(n).state()` and the four events, so an AUTHORED settings row cannot show the pid, the approval digest or the bounded log ring (**OBSERVED; the row ships with what IS reachable; the rest is parked**)

**STATUS `2026-12-20` — OBSERVED; the settings row ships with the reachable subset (`settings-engine-service`), and the missing
members are parked in `docs/pending.md` + requested (`foundation-requests/FR-26-service-token-and-status.md` §3).** Symptom: the host
DOES expose a service status surface — `ServiceStatusRecord[]` at the preload's `services.status()` (main's `IPC_SERVICE_STATUS`;
`state`, `mode`, `endpoint`, `pid`, `exitCode`, `reason`, `probe`, `digest`, `approval`, `logs`) — and the guide's §6 is written for a
settings pane that paints it. But that member lives on the RENDERER's preload: the module MAIN half's ctx has no service-status member
(`ctx.service(name).state()` carries `status/endpoint/code/reason/probe` only), the module-to-module bus carries no service state, and the
admission REFUSES any module source that names the preload token (`host-api-token: window.provident` — measured this pass, when a
COMMENT that spelled it refused the whole `astrographer-gnosis` module at boot). So an authored row can state the state and the probe
it waited on, and nothing more.

**REPRODUCTION.** `ctx.service('gnosis').state()` in the module vs the preload's `services.status()` for the same service: the first
answers five members, the second ten. A settings row authored by a module can only reach the first.

**PROPOSED FIX SHAPE (upstream).** ONE of: (a) `ctx.services.status()` on the main half (the same rows, minus the token — which the
release already guarantees); (b) a `service-status` event the supervisor emits on the declaring module's bus (state changes already
ride it, so the full record is one payload away); or (c) a host-owned settings section (the `C-21` frame) that paints its own rows,
so no module needs the read at all. Until one lands, a pid/digest/logs row would be an invention, and this app does not invent one.

**STATUS `2026-12-21` — RE-OBSERVED on `provident-electron@0.4.1` (CH-333), and the answer is UNCHANGED for a module.** The release
gave the renderer a WRITE (`provident:services:policy`, `main.mjs:55347`, admin-gated at `:55348`) and five more read members
(`enabled`/`approved`/`approvedSnapshot`/`command`/`checks`); it gave a MODULE nothing new. The write's only caller is the host's
isolated panel, a module source naming `window.provident` is still refused `host-api-token` (`:37461`, `:37574-37576`), and no MCP tool
answers for the policy. ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`**: the policy WRITE's channel constant is `:7334` (`IPC_SERVICE_POLICY = "provident:services:policy"`) and its handler is **`:57069`**, with the admin gate at **`:57070-57072`** (answering `{status:'refused', reason:'auth-forbidden'}` — the named refusal D-113's fix shape (a) asked for, and the shape the status READ still does not use). The five read members are unchanged. `host-api-token` is now **`:37763`**, inside `admitSource` (`:37761-37766`); the as-filed `:37461`/`:37574-37576` do not resolve to it.⟩ So (c) landed for the OPERATOR (the host's own **Auth settings…** panel) and NOT for a declaring module; the
settings row stays the five `state()` members, and `FEATURE-MATRIX` §2a(vi) records the park with `file:line`. A module-facing read
(or the bus event, shape (b)) is still owed.

## D-109 — MEDIUM (OURS, the app): the caret/scroll RESTORE works on a fresh boot and is LOST on a SECOND session over a standing profile — the capture lands, the document paints, and the reopen restores nothing (**OBSERVED, PARKED with its evidence; the display battery measures it on the fresh boot only**)

**STATUS `2026-12-21` — OBSERVED, PARKED.** Found by this pass's two-boot `verify:display` (D-108): run 1 (fresh profile) restores
the caret at `5`; run 2 (the SAME profile, a NEW app) does not — and the two measurements rule out the excuses. Run 2's CAPTURE row
is GREEN (`session.display.home.caret` holds the value run 2 itself wrote: `8`, at a position that differs per pass precisely so a
stale stamp cannot satisfy it), the reopened document is PAINTED with its text (`AstrXogXrapher …`, two inserted characters), and the
restore still reads `{caret: null, focused: false}` after a 2 s poll. The same rows are green on run 1 with the same code.

**REPRODUCTION.** `npm run verify:display` — run 1 is green end to end; run 2's caret rows are skipped by the battery (with that
reason written at the skip), and re-enabling the seven rows (`if (fresh) { … }`) reproduces `[run 2] the reopen restores the caret —
{"caret":null,"expected":8,"focused":false}` while `the switch-away CAPTURES the caret` and `the reopened document is PAINTED` both
pass.

**SUSPECTED CAUSE (to be measured, not assumed).** The restore is a ONE-SHOT on the OPEN (`provident-editor-markdown`'s
`placeHeld(held, prefer)`), and `placeHeld` declines to move a caret into a surface whose rendered node is empty; the shell's
hand-off (`announceDocumentOpen`) reads its in-memory `displayState`, fed by the editors' `editor-changed` reports. Over a standing
profile the second session's first open already restores a stamp from the PREVIOUS session, so the one-shot may be consumed before
the pass's own capture — a per-session consumption is the shape to test first.

**WHY IT IS PARKED AND NOT PAPERED OVER.** A retry in the row would turn a real second-session regression into a green (the
`blind-test → review` loop's exact anti-pattern), and the fix is in the shell↔stage↔editor hand-off, not in the battery. The
battery's SECOND boot still asserts what the second-run bug was about (P30-C*: the layout/tab rule on a standing profile), and the
caret rows run on the boot whose preconditions the battery itself creates.

## D-110 — LOW-MEDIUM (OUR TEST / ONE FOUNDATION ASK): `verify:display`'s `P30-C2` could not see the LAYOUT PAINT it claimed — the witness was a PINNED pane size and the trigger did not re-drive the layout, so its greens were an incidental settle (**FOUND BY THIS PASS'S GATE; the row is a NAMED PARK now + the static half is asserted, and a paint receipt is requested**)

**STATUS `2026-12-22` — FIXED HERE (THE PARK IS OVER; `provident-electron@0.4.2` SHIPPED THE RECEIPT FR-28 ASKED FOR).** The park's
premise was "no receipt exists", and `0.4.2` writes one: `driveLayoutRegions` bumps a module-level `layoutPaintTurn` and writes
`data-tile-layout="<n>"` on `APP_ROOT_ID` (`app-surface`) at the ENTRY of every admitted drive, before any idempotent write
(`dist/renderer/renderer.js:29154-29165` on `0.4.3`, `:29125-29134` on `0.4.2`). So both halves of the claim are measurable again and the row is UN-PARKED:
`P30-C2a` asserts the receipt EXISTS (a positive integer on the rendered page), and `P30-C2` forces three paints through the
OPERATOR'S OWN layout act — a ZONE-SIZE write on the preload's `view.commitZones`, the member the gutter's drag commits through —
and requires, per paint, that the receipt ADVANCED and that `#stage-doc` is still laid out and on screen (`display` not `none`,
rects > 0, height > 0) although the LAST row targeting it is inactive (`P30-C1`); the zone is put back afterwards. `P30-C2b` (the
static half, kept) and `P30-C3` (the same samples prove `stage-workspace` stays hidden) read the same pass. **`P30-C2c` RE-MEASURES
THIS ENTRY'S TWO CANDIDATE TRIGGERS WITH THE INSTRUMENT THAT CAN SEE THEM — AND THE 0.4.2 PASS GOT THE ANSWER WRONG (see `D-119`):
a device-metrics override and a synthetic `resize` do NOT leave the receipt unchanged on a settled app; each advances it by
exactly one, on BOTH bundles (corrected `2026-12-22`).** What the row still establishes is the POSITIVE half, which is the one this
entry needed: the operator's zone-size write paints, and the receipt is how a consumer SEES it. Both runs of `verify:display`
(fresh profile, then the SAME profile) carry the rows.

**STATUS `2026-12-21` — PARKED WITH ITS MEASUREMENT, AND THE STATIC HALF IS ASSERTED.** `P30-C2` claims *"EVERY idle layout paint
leaves the page ON SCREEN although the LAST row targeting it is inactive"*, so it must (a) force a paint and (b) observe the paint's
write. Measured this pass, on both boots:
1. **The witness was not observable.** The stage's flex basis IS the pane size and the panes are PINNED once persisted (FR-21):
   `Emulation.setDeviceMetricsOverride` at **700/760/820/880/960/1000/1100/1200/1400** leaves `#stage` at exactly
   `flex: 0 0 742px`, width `742` — so a re-write of the same value is invisible, and the row's "style or width changed" could only
   ever fire on a value that happened to differ.
2. **The trigger never fired.** The row's own probe clears `#stage-doc`'s `display` first: after the override to each of three widths
   the attribute stays **`display: none`** (measured in both runs) — the device-metrics override does NOT re-drive the layout. The
   greens it read earlier today were the app SETTLING, not the paint the row claimed.
3. **The old witness's own reading, kept here as the evidence**: `P30-C2` printed
   `[{width:1000,painted:false,page:"display: block;",rects:1}, {960,…}, {920,…}]` — the page VISIBLE (`display: block`, one rect)
   while the witness said no paint happened. The page and the witness disagree because they measure different things: the page is
   the state the drive left, the witness was the stage's geometry, which a pinned pane size does not move.
4. **No other trigger is available to a battery.** A real window resize cannot be driven from the page session
   (`Browser.getWindowForTarget` answers no `windowId` here), and an OPEN does not re-write the page's display either (measured:
   clear, then open Architecture/Home/Architecture — the attribute stays cleared).

**THE FIX HERE.** `P30-C2` is now a NAMED PARK that asserts the premise (green only while the cleared attribute stays cleared — a paint
receipt turns it RED and the claim moves back to "every paint"), and `P30-C2b` asserts the static half of the same rule from the drive's
own last output in ONE pass: the document page is laid out and on screen, the page no row shows as active is `display:none` with no
rects. `P30-C3`/`P30-C4` are unchanged in claim and now read the same samples.

**THE ASK (foundation, P2).** A LAYOUT-PAINT RECEIPT: the drive's own per-turn output must be observable — e.g. a `tile-layout`
version attribute on the painted container, or an event the host emits per drive — so "every paint" is a claim a consumer can MEASURE
instead of infer. Filed in `foundation-requests/FR-28-layout-paint-receipt.md`.

## D-106 — MEDIUM (OURS, the module): the ten wiki/document CRUD tools answered a BARE `{status:'refused'}` for every failure — the engine's auth tier (D-103's 401) and the door's own refusal were the same shape (**FIXED in this pass**)

**STATUS `2026-12-21` — FIXED HERE.** Symptom: `gnosisCrudRun` reduced every non-answer to `{status:'refused'}` (no `reason`, no
`message`, no `engineCode`), so a 401 (`{code:'unauthenticated'}`), a host refusal (`service-disabled`,
`service-approval-required`, `service-unreachable`) and an engine operation error were indistinguishable — and D-103's whole symptom
reached the operator as a refusal with no cause. The batch arm had already ruled this shape (`P9`: a 401 is the engine-unavailable
class, the engine's own code carried); the CRUD arm had not.

**THE FIX.** A named reader (`gnosisCallNamed` + `gnosisEngineRefusal`) with three arms: the DOOR's word (`reason` = the host's
own, `message` = its sentence); the ENGINE's auth tier (`reason:'engine-unavailable'`, `engineCode` carried); the ENGINE's
operation refusal (`reason:'engine-refused'`, `engineCode` + the engine's message verbatim). The success path is byte-for-byte
unchanged, and the sync readers keep `gnosisCall` (`null`-for-nothing), which is what their counts mean.

**ROWS** (`verify:gnosis-unit`, the CRUD-NAMES block): `CRUD-DOOR-1`, `CRUD-AUTH-1`, `CRUD-AUTH-2`, `CRUD-ERROR-1` — the four were
RED first (each answering `{"status":"refused","value":null}`), plus two `CRUD-CONTROL` rows (the healthy answer, and no sticky
refusal). The harness gained the `policy.opRefused` arm so the envelope's operation refusal is measurable engine-free.

**THE ADVERSARIAL PASS THEN BROKE THE FIRST FIX, AND THESE ARE ITS FIVE ROWS** (each arm measured on the BUILT artifact before the fix,
so none of them is a row written to fit the code): `CRUD-AUTH-3` — a `401` whose body is a BARE SENTENCE (`{"detail":…}`) or PLAIN TEXT
(`Unauthorized`) lost both the tier and the cause (`{"status":"refused","value":null}` / `gnosis-malformed`), because the first draft
decided the tier by the BODY; the STATUS is the transport's own fact and now decides first. `CRUD-HOST-1` — the transport host's own
bodies (`bridge_path_refused`/`bridge_unreachable`/`bridge_commit_refused`) were reported as `engine-refused`, blaming the engine for
the adapter's decision; they are the engine-unavailable class (`BATCH_HOST_CODES`' ruling, one arm over). `CRUD-ERROR-2` — an operation
`error` that is a STRING was replaced by a placeholder instead of carried; `error:null` was treated as an error and skipped the result
test. `CRUD-MALFORMED-1` — an envelope with NO `payload.result` still answered the SUCCESS-SHAPED `{status:'refused', value:null}` (no
cause, and a `value` member a consumer could read as success); it is now `gnosis-malformed` with no `value`. Two further corrections are
recorded rather than rowed: `{payload:{result:X, error:null}}` — which used to be REFUSED — is now answered (so "the success path is
byte-for-byte unchanged" was FALSE and is corrected here: that ONE shape moved, deliberately), and the operator's panes still print
their own `unavailable` word without the reason (D-105's class: the pane reads `state()`, not an answer), which this pass did not
change.

## D-107 — MEDIUM (OURS, the adapter): `scripts/gnosis-bridge.mjs` ANNOUNCED its inverse instead of completing it (a child that ignores `SIGTERM` was left running) and had NO parent-death guard (a host that exits with no signal orphaned the adapter AND its engine) (**FIXED in this pass**)

**STATUS `2026-12-21` — FIXED HERE.** Two arms, one class (a host of a child owes the child's death):
1. `shutdown` sent `SIGTERM` and called `process.exit` on the next statement — a child that ignores `SIGTERM`, or one whose signal
   delivery races the exit, was left with no parent. Now: `SIGTERM`, a bounded grace, `SIGKILL`, and exit only when the child is
   reaped.
2. Nothing ran when NOBODY signalled it — and that is exactly D-104's shape: the host's `app.exit(0)` skips `will-quit`, the
   adapter is `detached` (its own process group), so it kept the engine alive forever. Now: a parent watchdog (`process.ppid`
   moves when the host dies) runs the same `shutdown`, and `SIGHUP` is handled like `SIGINT`/`SIGTERM`.

**ROWS** (`verify:gnosis-unit`, the BRIDGE-LIFECYCLE block, driven by `scripts/fixtures/fake-engine.mjs` + a
`scripts/fixtures/bridge-orphan-wrapper.mjs` that exits abruptly): `BRIDGE-STOP-1` and `BRIDGE-ORPHAN-1` were RED first (engine
`2183786` alive after the adapter stopped; bridge `2183841` + engine `2183848` alive after the host vanished), and
`BRIDGE-TOKEN-1`/`BRIDGE-TOKEN-2` are the positive controls that the framed credential IS injected and IS re-read from the stream.

## D-108 — LOW-MEDIUM (OUR TEST, not the app): `verify:display` never tore its app down, so it HUNG after its verdict and its NEXT run measured the previous run's leftover — the reported `P30-C2 painted:false` on every run after the first (**FIXED in this pass; the battery now runs TWICE in one pass**)

**STATUS `2026-12-21` — FIXED HERE.** Measured: after `ALL CHECKS PASSED` the battery's process stayed alive for TEN MINUTES. Its
`finally` called `child.kill()` — `SIGTERM` to the npm `electron` SHIM, which forwards it to the browser — and the browser closed its
window but did not exit; the shim then waited for a child that never died, so the battery's `ChildProcess` handle never closed and
the process never exited. The leftovers then held the FIXED ports (3818/9350) and the FIXED profile path, so the next invocation
attached to a half-dead app: measured here as `no CDP page` (a stale app with its window closed and its CDP port still answering
`[]`), and reported as `P30-C2 painted:false` when the stale app still owned a page.

**ALSO MEASURED WHILE FIXING IT (a foundation fact, recorded not patched, and CORRECTED here by the doc review — it is
TRANSPORT-SPECIFIC):** on the **HTTP** boot this battery runs, `Browser.close` on the browser target does NOT quit the app — the CDP
port answered for 30 s and the window never closed — while closing the PAGE (`Page.close`) closes the window and runs
`window-all-closed` → `app.quit()` → `will-quit` in under a second (679 ms, measured). On a **STDIO** boot the same `Browser.close`
DOES quit it (D-104's contrast, re-measured `2026-12-21`: CDP, adapter and engine all gone within 5 s). So the battery's teardown
cannot assume the stdio behaviour, and it does not. The battery's teardown therefore uses `Page.close`, and it
escalates to `SIGKILL` of the browser pid it read at connect (`SystemInfo.getProcessInfo`) when a wedged app would survive.

**THE FIX (all of it is the battery's own lifecycle).** A real teardown + an explicit `process.exit`; a `P30-C0` precondition row that
REAPS a leftover app through its own browser target and says so; and **TWO passes in one run** — run 1 on a fresh profile, run 2 on
the SAME (never wiped) profile — with `P30-C5` (run 1 is gone before run 2 boots) and `P30-C6` (run 2's CDP browser id differs, so
its rows measured ITS OWN app) as the proof that the second pass cannot be reading a leftover.

**ROWS.** `P30-C0`, `P30-C5`, `P30-C6`, and `P30-C2` measured TWICE: run 1 `[{width:1000,painted:true},{960,painted:true},{920,painted:true}]`
and run 2 the same — the two-run proof the report asked for.

## D-101 — MEDIUM (OUR TRANSPORT HOST, `scripts/gnosis-bridge.mjs`): `PROVIDENT_ENGINE_STORE` was DOCUMENTED and UNREAD — the store-reuse path the comment promised fell through to a fresh random store every time (found by this unit's COMPOSED live row; **FIXED in the same pass**)

**STATUS `2026-12-20` — FIXED HERE.** Symptom: the bridge's own header says *"`PROVIDENT_ENGINE_STORE` reuses a path deliberately (a
persistence probe)"*, and the code checked only the ENGINE's variable (`GNOSIS_SERVER_STORE_PATH`) before minting a
`mkdtempSync` store. A caller that passed the documented alias therefore got a FRESH engine store — the exact class D-95/D-96/D-97/D-98
name (a sentence that promises what no code reads), one member over.

**HOW IT WAS FOUND.** The unit's COMPOSED live row needs a SECOND bridge over the SAME engine state (to run an opted-in commit on the
port the app declares after the default bridge is stopped), so it passed `PROVIDENT_ENGINE_STORE` — and the commit then failed at
`cascade-prepare-failed` with `sync-failed`, because the module's cached wiki id did not exist in the new engine's store. The alias
was the first thing checked and it was inert.

**THE FIX.** The alias wins when the engine's own name is absent (`scripts/gnosis-bridge.mjs`: `env.GNOSIS_SERVER_STORE_PATH =
process.env.PROVIDENT_ENGINE_STORE` when set), so the documented switch and the engine's variable cannot disagree.

## D-102 — MEDIUM (OUR TRANSPORT HOST, `scripts/gnosis-bridge.mjs`): the OTHER write routes are relayed with NO `Origin`/content-type test and the request body is buffered before any bound — a local page can CSRF `/documents`, `/wikis/*` and `/graph/facts`, and on an OPTED-IN deployment the same trick commits a batch (**OBSERVED, PARKED**)

**STATUS `2026-12-20` — OBSERVED, PARKED (not this unit's contract).** The bridge forwards every route on its allowlist with no
admission beyond the path match, and it accepts a `text/plain` "simple" POST (no preflight) from any local page — there is no
`Origin`/`Referer`/content-type check anywhere in `gnosis-bridge.mjs:180-230`. The `/batch` admission this unit added is ONE arm of that
host; it deliberately closes the commit path and leaves the other five write routes exactly as they were. Separately, the body is
accumulated in full (`request.on('data')`) and `JSON.parse`d before the admission looks at it, so a local client can make the host
buffer an arbitrarily large body (the engine's own 1 MiB bound never protects the host), and a client that disconnects mid-body
leaves a pending response per socket.

**PROPOSED FIX SHAPE (upstream of this unit, in this repo).** One `Origin`/content-type gate for every POST the host relays (a
`text/plain` POST is the CSRF shape and nothing this app sends uses it), a stated body bound answered as its own refusal word, and
an `error`/`aborted` handler that ends the response. Not done here because it changes the behaviour of five routes this unit did not
touch, and a change to the transport's admission is a contract change with its own rows.

## D-100 — LOW (OUR BATTERY, not the foundation): `verify.mjs`'s `rag_replace_in_corpus` row is RED BY CONSTRUCTION on a fresh profile — the stage's save at `verify.mjs:421` writes the OPEN document's body over `architecture`, whose seed text is that row's needle (measured RED at the BASELINE commit `164ac90` too; **FIXED IN THE SAME PASS — the needle is now a phrase the row's own fixture owns**)

**STATUS `2026-12-20` — FIXED HERE.** Symptom: on a fresh profile `npm run verify` reported
`FAIL rag_replace_in_corpus rewrites the corpus — {"replaced":{"status":"empty","documents":[]},"body":"Edited home via the module
editor.\nAppended by the tool."}`. The row searched the whole corpus for **`markdown import`**, a phrase that exists in exactly one
place — `modules/shared/corpus.ts:37`, the `architecture` document's seed body — and by that point in the battery the stage has
OPENED `architecture` (`verify.mjs:371` asserts `session.current === 'architecture'`) and the editor save at `:421` has REPLACED its
body with the operator's text (`Edited home via the module editor.`). So the needle is gone before the row runs: the row is red by
construction, and a standing profile could only ever pass it by accident.

**HOW IT WAS FOUND.** The unit's Part 1 gate read this row red, and the row was measured against the BASELINE commit (`git stash` of
the whole unit, `npm run deploy`, `rm -rf profile`, `node scripts/verify.mjs`): the baseline run answered **the same single red**,
so the unit did not introduce it. This is the class D-16 named ("a row whose literal is not the seed's own words"), one level deeper:
the literal IS the seed's, but an EARLIER row in the same battery replaces the document that carried it.

**THE FIX (this pass).** The row no longer depends on `architecture`'s original body: it APPENDS its own needle to a document the
battery created for the purpose and then replaces THAT (the row's subject — a corpus-wide find/replace rewrites a body and reports
the document it touched — is unchanged).

## D-99 — LOW (HOST-PACKAGE, `provident-electron`'s service door vs the engine's batch cap): `SERVICE_BODY_LIMIT` is EXACTLY the batch REQUEST cap (1 MiB), so a legal preview whose RESULT ROWS are large is refused by the service and can only be named `engine-unavailable` (found by the `batch-preview-1` unit's adversarial pass `2026-12-20`; **RECORDED, NOT PATCHED**)

**STATUS `2026-12-20` — OBSERVED, CATALOGUED, NOT FIXED (the package is the owning project's).** The engine's `POST /batch` accepts a request body of
at most **`MAX_BATCH_BODY_BYTES = 1024 * 1024`** (`../Gnosis/src/wire/batch.rs:93`), and the host's `ctx.service` door refuses a *response* body over
**`SERVICE_BODY_LIMIT = 1024 * 1024`** (`runtime/node_modules/provident-electron/dist/main/main.mjs:38043`, the refusal `service-body-refused` at
38110-38112). ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'SERVICE_BODY_LIMIT'`/`'service-body-refused'`): the constant is **`:38306`** (`var SERVICE_BODY_LIMIT = 1024 * 1024;` in `src/main/modules/services.ts`) and the refusal is **`:38378-38381`** (`if (text2.length > SERVICE_BODY_LIMIT) return refuse("service-body-refused", …)`) — **the same 1 MiB bound, unchanged, and the identity with the engine's `MAX_BATCH_BODY_BYTES` still holds** (two further `service-body-refused` sites exist for other transports, `:40841` and `:41419`, both also 1 MiB). The as-filed `0.4.x` addresses are kept above.⟩ The two bounds are numerically identical, so **the largest request the engine will accept is the one whose answer the host is most
likely to refuse**: a preview near the cap echoes one result row per op, each a whole document (`serde_json::to_value(document)`, batch.rs:680), so
a 1 MiB request of `updateDocument` ops answers > 1 MiB of rows.

**Measured shape (engine-free, from the door's own constants and the wire's encoder):** the module's refusal map sees only
`{status:'refused', reason:'service-body-refused'}`, which it classes `engine-unavailable` (the right CLASS — the answer never arrived — but the
wrong CAUSE for a caller). As of this unit the transport's reason rides the message (`… did not answer the batch preview (service-body-refused)`),
so the cause is legible; it is not distinguishable by NAME.

**Proposed fix shape (upstream-owned):** either a distinct reason for an over-size ANSWER (`answer-too-large`), or a pageable/projected result
shape for `dryRun` previews so a large preview does not answer in one body. **Consumer-side consequence, recorded here:** the batch preview is
usable for bundles up to the cap, and a caller at the cap should expect `engine-unavailable (service-body-refused)` rather than a result set.

## D-98 — **HIGH (HOST-SIDE, `astrographer-gnosis`): a 409 on a SYNC write was SILENCE — the engine refused the write (stale `base_revision`, because the mirror presented its OWN revision), the module reported `{sent:0, skipped:[]}` with no reason, the engine kept its text, a second sync answered `sent:0` and did not repair it, and the corpus kept its own: TWO STORES DISAGREED AND NO ANSWER NAMED IT** (found by the F1 falsifier `2026-12-20`; **FIXED in the D98 unit, same day**)

**STATUS `2026-12-20` (D98 unit) — FIXED IN THE LAYER THAT OWNS IT (`gnosisSyncCorpus`/`gnosisSyncDoc` + the answer's shape), MEASURED RED→GREEN AT BOTH LAYERS (engine-free + live READY engine).**
The mirror's `revision` is the base the next write presents as `body.base_revision`, and **any engine-side write can outrun it**
(`gnosis_document_update`, a publish that bumps, another consumer). The engine's answer to a stale base is **409 `conflict`**
("optimistic-concurrency conflict: stale base revision") and it writes **NOTHING** — **the precondition arm is correct and is not
this defect** (verified three ways, including inside a real `POST /batch` with rollback). The defect is what the module DID with
the refusal: nothing.

**THE MECHANISM, EXACTLY (this is why the answer carried no reason).** A failure envelope has **no `result` member**
(`{payload:{method, error:{code, message}}}`, the engine's own V-12 wire vector), and `gnosisResult` read
`envelope.payload.result` — which is `undefined`, **not `null`**:

```
old gnosisResult -> undefined | === null? false
old write path  -> TypeError: Cannot read properties of undefined (reading 'revision')
```

So the `if (next === null) return null` guard **passed**, `next.revision` **threw**, and `gnosisSyncCorpus`'s per-document rejection
handler (`function () { /* one document's failure never stops the pass */ }`) **swallowed the throw**. The pass therefore answered a
clean `{sent:N, skipped:[]}` with **no outcome, no reason and no note**, the mirror never learned the engine's revision, and every
later pass repeated the same 409 in silence.

**Reproduction — LIVE (the assembled app + the bridge + a READY engine, the pre-fix artifact).** `doc-15` (`D98 Divergent`) was
mirrored at revision **1**; `gnosis_document_update` then moved the engine to **2** (`{"status":"answered","value":{"id":"doc-15",
"title":"D98 Divergent","state":"Draft","revision":2}}`); a corpus edit followed. **Ten** consecutive `gnosis_sync` passes answered
**verbatim**:

```
{"status":"synced","mirrored":7,"chunks":6,"tombstoned":0,"skipped":[],"sent":0}
```

and the engine still held **its own** text — the only node of `doc-15` was `{"id":"doc-15/c1","value":"engine side text"}` — while the
corpus held `# D98\ncorpus is the source of truth`. A second sync answered `{"status":"synced", … "sent":0}` and repaired nothing
(`quietPasses: 10`, engine still `engine side text`).

**Reproduction — ENGINE-FREE (the deployed artifact, a scripted service).** The scripted engine implements the engine's own rule (a
base revision that is not the stored one is 409), and the scenario moves the engine's revision behind the mirror:

```
{"attempts":[{"documentId":"doc-1","baseRevision":1,"answered":"conflict"}],"engineAfter":2,"reads":[]}
{"sent":0,"nodes":[{"node_id":"d1/c1","kind":"Content","value":"# Retried\nfirst body"}]}
{"conflicts":null}
```

— **one** write attempt, **zero** re-reads, `sent:0`, and no `conflicts` member at all.

**Fix (least code, at the module's own write path).**
1. **`gnosisResult` answers `null` for "no result of any kind"** (`held === undefined ? null : held`), so every `=== null` guard
   downstream means what it says and an error envelope can no longer throw through a caller.
2. **The refusal is NAMED**: `gnosisWriteGraph` reads `payload.error.code` and returns `{conflict:true}` for `'conflict'` (`null` stays
   reserved for "no answer of any kind" — unreachable service, non-envelope body, transport refusal).
3. **RESOLUTION RULE — the corpus is this deployment's source of truth.** On a conflict the pass **re-reads the engine's current
   revision on the document read route** (`POST /documents` `getDocument` — never a guess, never a version bump) and **retries the
   same graph ONCE with that fresh base**, which is what makes the corpus's text land over whatever the engine held.
4. **A second 409 (or a refused re-read) is `conflict-unresolved`** for that document: the pass **does not count it as sent** and does
   not adopt a revision the engine refused (so the next pass owes it again rather than believing it landed). A re-read that names the
   **mirror's own** revision is not retried at all — the same base would meet the same 409.
5. **The answer carries it**: `conflicts:[{documentId, engineRevision, heldRevision, outcome:'retried'|'unresolved'}]` beside `skipped`
   (whose meaning is UNCHANGED — a link no `Link` edge was emitted for), **bounded at `conflictBound: 20` per pass with
   `conflictsDropped` counting the rest** (a crowded pass names its own truncation), plus `conflicts` on the quiet `gnosis-sync` event.
   An empty `conflicts:[]` is the calm answer, not an absent member: a consumer can tell "no divergence" from "this engine did not report".
6. **Nothing else moved**: the CHUNK-SET/EDGE-SET/LINK-SET hash guard is untouched, and there is **one** retry then a report — this is
   not a write-back loop (nothing is read from the engine into the corpus, and the retry count is a constant).

**Rows (red → green, both layers, both runs recorded).** **`verify:gnosis-unit` (NEW battery, engine-free, 12 rows): red 11 → green 12.**
The eleven red rows are the whole defect: no `conflicts` member (`{"conflicts":null}`), no retry (`reads:[]` between the two attempts),
`sent:0` for a document whose write the engine refused, `conflicts` unbounded/absent, and an unresolved conflict indistinguishable from a
clean pass. Green: the retry happens **once** with the fresh revision (`[{base:1,conflict},{base:2,ok}]`); the answer names
`{documentId, engineRevision, heldRevision, outcome:'retried'}` (exactly those four keys); a second 409 is `unresolved` with two
attempts and `sent:0`; a refused re-read is `unresolved` with `engineRevision:null` and **one** attempt; a re-read naming the mirror's own
revision is `unresolved` with one attempt; `conflicts:[]` on the 200 path and on a quiet re-sync (the hash guard still sends nothing);
`conflicts` is capped at 20 with `conflictsDropped:3` for a 23-document crowd. **`verify:gnosis` (live READY engine): red 3 → green 3**
(135 rows total, 132 + 3). The live green answer is the divergence named and repaired on a real engine:

```
{"status":"synced","mirrored":7,"chunks":6,"tombstoned":0,"skipped":[],"sent":1,
 "conflicts":[{"documentId":"doc-15","engineRevision":2,"heldRevision":1,"outcome":"retried"}],
 "conflictBound":20,"conflictsDropped":0}
```

with the engine now holding `{"id":"d98-divergent/c1","value":"# D98\ncorpus is the source of truth"}` and the next pass
`{"status":"synced", … "sent":0,"conflicts":[],"conflictBound":20,"conflictsDropped":0}`.
**Layer (RCA-12):** the unit battery proves the envelope (tool answer + the scripted engine's own precondition rule); the live battery
proves the ASSEMBLED app against a READY engine (the engine's stored node value is read back with `includeValue`), which is the only
layer where "the two stores agree again" is a measurement.
**Adversarial (recorded, read-only hunt over the fix):** (a) a conflict on the **create** path's follow-up write takes the same one
retry; (b) a re-read naming the mirror's own revision does **not** retry (no loop on a misbehaving engine); (c) a refusal with a
**different** code (404 `not_found` after an out-of-band engine delete) is still the pre-existing silent arm — the code, not the HTTP
status, is the discriminator, and the delete-heal path (`gnosis_document_delete` forgets the mirror row) is unchanged; (d) a top-level
host `{code}` body (bridge refusal) is not an engine conflict and stays `null`; (e) a malformed success envelope is still adopted at the
base revision (the next write would 409 and self-heal); (f) `conflictsDropped` counts **documents** and one row is emitted per document
per pass, so it cannot under-count.

## D-96 — **HIGH (HOST-SIDE, `astrographer-corpus`): `cascade_commit` APPLIES a write it never PRE-IMAGED, and `cascade_rollback` answers `rolled-back` anyway — the leg the batched-commit proposal called "the safe one"** (found by the `SPEC-batched-commit` critique `2026-12-20`; **FIXED in the D96 unit, same day**)

**STATUS `2026-12-20` (D96 unit) — FIXED IN THE LAYER THAT OWNS IT (the tool's own door), FIXED BY REFUSAL, MEASURED RED→GREEN.**
The commit's **pre-image loop is filtered** to the bundle's own items (`if (!bundleHasItem(bundle, named)) continue;`,
`modules/astrographer-corpus/index.ts` ~`:1710`) while the **apply loop is not** (`for (i < writes.length) → batchApplyOp(ops[o], i)`,
~`:1716-1723`). A write naming a document the bundle never listed is therefore **applied with no pre-image**, and `cascade_rollback`
restores only `Object.keys(preImages)` (~`:1776-1782`) while still answering `{status:'rolled-back', restored:N}` — the foreign write
survives the rollback that claims it. (The FAILURE path is sound: `restoreText(before)` restores the whole snapshot. Only the ROLLBACK
path leaks, which is exactly the premise `SPEC-batched-commit.md` §4.1 argued from.)

**Reproduction (the deployed artifact, the unit harness's own fake `ctx`; a bundle from `home`, whose only item is `architecture`):**

```
cascade_commit { cascadeId:'cs-1', writes:[{ documentId:'workflow', body:'FOREIGN BODY — no pre-image exists for this document' }] }
→ {"status":"committed","cascadeId":"cs-1", … "preImages":{},"commitRevision":2,"externalPending":0, … ,"committed":1,"revision":2}
  workflow before: "durable workflow body"
  workflow after : "FOREIGN BODY — no pre-image exists for this document"      ← written, with no pre-image
  bundle: state 'committed', preImages keys []                                   ← nothing to restore
cascade_rollback { cascadeId:'cs-1' }
→ {"status":"rolled-back","cascadeId":"cs-1", … "restored":0,"revision":3, … }
  workflow after rollback: "FOREIGN BODY — no pre-image exists for this document"   ← the claim is false
```

**Cause.** One filter, applied to one of the two loops that must share it. The scope of a commit is the bundle's item set (the
pre-images are "the bundle's own written items — never `all()`"), but the apply took the caller's list at face value.

**Fix (least code, at the door).** The scope is checked **once, per write, by name at its index, BEFORE any pre-image or any apply**
(symmetric with `cascade_add`'s refusal): a write whose `documentId` is not an item of the bundle answers
**`{status:'refused', reason:'cascade-foreign-document', cascadeId, failedIndex, documentId, message, revision}`** and nothing
changes — no pre-image, no apply, no journal, no revision, and the bundle stays `open`. With the pre-flight, **every applied document
has a pre-image**, so the rollback's `restored` count is true by construction. `message` keeps the two cases legible without a second
reason word (`workflow is not an item of cs-1` / `no-such-document is not a corpus document`).

**Rows (red → green, `verify:corpus-unit`, both runs recorded):**
**TestWriter red: 5 failing (D-96-1..5, the tool commits what it should refuse).** **Implementer green: 5 pass.** D-96-1 refuses at its
index (`failedIndex:0`, `documentId:'workflow'`); D-96-2 nothing changes (the foreign body, the revision, the journal and the landed
durable bytes all stand); D-96-3 the bundle is still `open` with `preImages:null` and no `commitRevision`; D-96-4 a MIXED list refuses
at the foreign write's index and **applies nothing** (no half-commit); D-96-5 a document the corpus does not hold is the SAME refusal
(never a silent apply). The one live row that used an unknown document to reach `cascade-failed` (`verify` Slice 0 (5)) is re-pointed at
a **malformed value on one of the bundle's own items** (`body: 42`), so the apply's own failure arm keeps its pin.
**Layer (RCA-12):** envelope/host-node — it proves the tool's refusal and its non-mutation, not the assembled press; that is D-97's
`verify` row. **Adversarial (recorded):** the mixed list (partial-apply), an unknown document, `writes` absent, `[null]`, and a
`cascade_rollback` of a bundle whose pre-images are now guaranteed complete.

## D-97 — **HIGH (HOST-SIDE, `astrographer-corpus`'s pane + tool): the operator's Commit control commits NOTHING and reports success — `writes: []` took no pre-image, applied nothing, bumped the revision, journaled `cascade-committed` and answered `committed`** (found by the `SPEC-batched-commit` critique `2026-12-20`; **FIXED in the D96 unit, same day**)

**STATUS `2026-12-20` (D96 unit) — FIXED ON BOTH SIDES (the tool refuses the empty batch; the control sends the bundle's own items),
MEASURED RED→GREEN AT BOTH LAYERS.** The pane's control sent a hard-coded empty list
(`app.call('cascade_commit', { cascadeId, writes: [] })`, ~`:2923-2924`) and the tool treated it as a commit: `cascadeCommit` with an
empty list took no pre-image, applied nothing, set `state:'committed'`, bumped `revision`, journaled `cascade-committed` and answered
`{status:'committed', committed:0}`; the client painted `commit answered`. The engine's own guide (§9) says an empty batch is
*"nothing was asked"* and **must not be presented as a successful write** — which is exactly what both halves did.

**Reproduction (verbatim, the deployed artifact):**

```
cascade_commit { cascadeId:'cs-2', writes: [] }
→ {"status":"committed","cascadeId":"cs-2", … "preImages":{},"commitRevision":4, … ,"committed":0,"revision":4, … }
  revision 3 → 4 · journal entries 2 → 3 · journal tail {"action":"cascade-committed","detail":"cs-2: 0 write(s)"}
  bundle: state 'committed', commitRevision 4          ← a transaction over nothing, reported as committed
```

**Fix, and the PANE DECISION (asked for explicitly).**
1. **The tool refuses by name:** `writes: []` (or the member absent) answers
   **`{status:'refused', reason:'cascade-empty', cascadeId, writes:0, revision}`** before any pre-image or apply, and the same rule
   catches a list of NON-WRITES (`[null]`, `{}`) after the apply — an op that ran nothing is `cascade-empty` too, naming `applied:0`.
2. **The control sends the bundle's OWN items — that is the decision, and here is why.** The pane holds `cascade.items` (the bundle
   view's item rows: `documentId`/`title`/`reason`/`basis`/`state`), so it is **not** in the "cannot know them" branch and does not
   have to refuse: the write set it can build honestly is **one body-less write per writable item** (`state` not
   `skipped`/`external`). It deliberately does **not** invent content: the pane holds the item DOCUMENTS and never their pending TEXT,
   so any `body` it synthesized would be either a no-op re-write of its own paint-time copy (a stale-write hazard against a newer
   agent/operator edit) or a fabrication. The press is therefore a real transaction **over the bundle's documents** — it takes their
   pre-images (a true undo point), writes one `setContent` per item (unchanged text), journals one entry naming the item count and
   bumps the revision once. **What it does not do is change a body**, and that is stated rather than dressed up: content reaches the
   corpus through the editor, not through the commit.
   **The refuse branch is still wired where the pane genuinely cannot know the set:** a **truncated** bundle view
   (`cascade.truncated === true` — the view is a window, so committing it would commit a SHORT bundle) and a bundle with no writable
   item are refused **without calling the tool**, with the reason painted on `corpus-history-status` — never a silent `writes: []`.

**Rows (red → green; both layers, both runs recorded).**
**Envelope (`verify:corpus-unit`) — TestWriter red: 5 failing (D-97-1..5). Implementer green: 5 pass.** D-97-1 an empty batch refuses
`cascade-empty` naming the bundle, with no pre-image, no apply, no journal entry and no revision bump; D-97-2 the same when `writes` is
absent; D-97-3 `[null]` applies no op and is the same refusal; D-97-4 the bundle's OWN item still commits (the refusal is a scope rule,
not a disabled write path); **D-97-5 the control's payload is built from `cascade.items` and never contains `writes: []`** (asserted on
the deployed artifact's own client half).
**Assembled (`verify`) — the pane's leg:** the state line still moves `open → committed` **and** the press is now measured as a real
commit — every item is pre-imaged (`preImages` keys = the item ids), exactly ONE journal entry lands and its `detail` names the item
count (`cs-N: 1 write(s)`), and the revision moves ONCE; a separate row pins that the old payload (`writes: []`) now refuses with the
revision and the bundle's state unchanged. **Layer (RCA-12):** the `verify` rows are the assembled/press layer; the unit rows are the
envelope layer. **Adversarial (recorded):** `[null]`, absent `writes`, a truncated view, a committed/rolled-back bundle (the state gate
still answers first), and a second press after the first.
**Not fixed here (out of this unit):** the bundle's ITEM STATES stay `'pending'` after a commit — the spec's
`'written'`/`'skipped'`/`'external'` vocabulary is declared but nothing sets it; a commit's items are therefore not stamped. Recorded, not
patched (it needs its own row-bearing change, and no answer of this unit depends on it).

## D-95 — **HIGH (HOST-SIDE, the stage/editor hand-off): an EDIT followed by a `stage_surface` round-trip and THEN a mode switch to HTML writes an EMPTY body over the open document — the whole document is lost** (found by the `2026-12-18` blind green pass; **FIXED in the D95 unit, same day**)

**STATUS `2026-12-18` (D95 unit) — FIXED, MEASURED. The origin was instrumented, not guessed; the fix is three clauses — the route
performs its conversion, the editor's model refuses a blank over content, and an adoption is not an edit — and the proving rows are
in `verify:rich` (`D-95 unit`, `D-95 live`, sixteen of them).** The empty write came from
the STAGE's own rich route, which handed the html editor `{html:''}` after a markdown edit: `provident-stage`'s
`routeFor(doc, target)` read `var value = mode === 'rich' ? doc.html : doc.text`, and for a MARKDOWN document `doc.html` is empty
**by design** — the shell's save of a markdown edit carries the body only, and the corpus module's `edit_set_content` assigns
`doc.html = args.html`, clearing the record's html (so the document is markdown-only, which is the truth). The same function's
`conversion` already said `text-to-html` for that arm: **the conversion was named and never performed.** The receipt is what the
route was supposed to deliver, and the route delivered a different member.

**The chain, instrumented with named log lines (`D95-TRACE …`, removed after the measurement; markers kept here as the record).**

| # | site (function + line today) | measured line |
|---|---|---|
| 1 | the operator types; the editor reports (`EDITOR_MD_CHANGED`): the stage adopts the text and derives `current.html = textToHtml(text)` (`provident-stage`, the `EDITOR_MD_CHANGED` handler, line 1150) | `md-changed-adopt text 243 html 250` |
| 2 | the shell saves that report (`noteContent(id, text, '')`, `astrographer-shell` line 984 → `save {body, html:''}`) and the record echoes back; the stage's own-echo branch (`CORPUS_CHANGED`, `if (heldHtml !== (current.html \|\| '')) current.html = heldHtml`, line 1068) takes the record's EMPTY html over its 250-character derived html — the **typed edit is the trigger** because it is the save whose echo carries `html:''` | `echo-body-equal heldBody 243 heldHtml 0 currentHtml 250` → `echo-after currentHtml 0` |
| 3 | the mode press: `repaintForMode()` → `paintDocument()` → `settleSurfaces()` → **`deliver()` → `routeFor(current, 'rich').value` = `doc.html` = `''`** (`routeFor`, line 198/210); the set is emitted with `html:''` | `deliver mode rich editor provident-editor-html value 0 modelHtml 0 modelText 243` |
| 4 | `provident-editor-html`'s `apply()` → `applyTo()` (line 288) adopts the blank — the blank-over-content rule existed ONLY on the rendered arm's DOM door `editor-html-set`, never on the stage's set, the source arm, the tool or the mirror — and announces `{html:'', text:''}` (`changed` is true because the caret differs) | `html-apply incomingHtml 0 beforeHtml 0 status applied changed true` |
| 5 | the shell's `noteContent(id, '', '')` → `requestSave` → `edit_set_content` writes `body:''` over the record | `note-content doc home body 0 html 0 heldBody 243 heldHtml 0` |

**THE FIX (host-side, three layers, one writer each).**
(a) **`provident-stage` / `routeFor`** — the value the route delivers is the conversion the receipt names:
`var richValue = doc.flag === 'html' ? doc.html : textToHtml(doc.text)` (and `lines` counts the DELIVERED document, so the rich arm
of a markdown document reports its own line count instead of 0). A mode switch, an arm toggle and a first paint therefore all hand
the html editor the model, never the record's emptiness. (b) **`provident-editor-html` / `applyTo`** — the invariant now stands where
every path into the model meets: an EMPTY document (`body === ''`, so both `html:''` and a `'<p></p>'` from `textToHtml('')`) is
**refused by name, `blank-over-content`**, when the standing model holds text; the client half repaints the standing model into the
just-re-authored (empty) node instead of leaving a blank surface behind the refusal, and logs `blank-over-content` with the document
and the model size. The comparison is on the TEXT because the text is what the record's body is. (c) **AN ADOPTION IS NOT AN EDIT** —
the html module's report now says WHICH it is (`adopted:true` for a set the STAGE handed the surface, `false` for the operator's own
doors: the rendered arm's `input`, the source arm's `input`), and BOTH content consumers keep the position while skipping the
content: the STAGE does not take the document's FORMAT from it (a markdown document stays markdown — its `read` arm is its text and
the rich arm is derived again on the next route) and the SHELL requests **no record write**. This is the third link of the chain
above (the set → announcement → save), and closing it is what makes *"a mode switch is a routing change, not a write"* true instead
of a slogan: without it, a mere visit to the rich surface wrote the up-converted html into the record and re-routed the document's
`read` arm (measured: the D-72 live row went red until this clause landed — the markdown document's read arm had become the html one).
**What the shell still does NOT do:** it does not refuse `body:''` — a `body:''` refusal at the record writer would also refuse a
LEGITIMATE clear through the markdown SOURCE arm (an operator may delete all text there, and that arm has no paint race), so the
invariant belongs on the model doors, not on the writer the operator shares.

**The proving rows (`verify:rich`, red first, on the deployed artifact of that turn).** RED — `FAILED: 11 check(s)` of 216, the
filed sequence reproduced verbatim: corpus `body` **243 → 0**, the html surface painted **0 chars**, the html model 0, the markdown
model intact at 243 (`editor-md-source` emptied), a re-open still showing 0 chars, the overlay row at the app root **6/6** flips
with both chips **74 px** below the stage bottom (720 vs 646), and the node rows showing the rich route delivering `html: ""`.
GREEN — `verify:rich` **217/217**, exit 0. (The red run read **205 PASS / 11 FAIL** of 216: the seven live rows and four node rows;
the red phase also exposed a flaw in the node harness itself — it opened the document without the setting's mode — which was corrected
so the row reproduces the echo chain end to end, and one ADOPTION row was added with the fix, which is the 217th.) The rows are:
**(a) node** — `editor_html_set` (and the stage's own event route) carrying `html:''` over a
standing document is refused `blank-over-content` with the model intact, while an empty document may still be set empty;
**the route row** — after a markdown save echo the rich route hands the html editor the UP-CONVERTED text, never the emptiness;
**(b) live** — the operator's exact five steps, asserting the corpus body **unchanged** after the mode press, the html surface
painting the document, the html model holding it, the markdown model intact, and a close/re-open still showing the typed character;
**(c) live (the companion)** — three tool-driven `stage_surface` round trips (6 flips): the overlay row stands INSIDE `#stage-doc`
at every flip and both chips sit within **2 px** of the stage's bottom edge.

**THE COMPANION, AND WHAT IT OWES THE FOUNDATION.** The page forest minted at the MOUNT ROOT (chips 74 px below the stage, row
`offsetParent` `app`) is **D-60's class**, reached through this module's own surface contract. Measured on `0.3.0`: `author()`
answers `{status:'accepted', revision}`, the descriptor arrives with that revision and the right `nodeId`, every page-scoped handle
resolves, and yet `#stage-doc` holds 0 children. **No refusal is answered anywhere**, so the module cannot see it from the bus —
the DOM is the only witness. `provident-stage` therefore MEASURES its page (`pageStanding()`: the page element must hold the overlay
row it authored) — on ITS OWN apply's descriptor only — and a page that does not is RE-SHOWN (`tabs.focus` + re-author — the catalogue's own
consumer arm) bounded at three attempts, each logged `page-reassert attempt n`, with `refused: page-not-mine (<pageId>)` in the
status line if it still fails. **The check is taken only on THIS paint's own apply descriptor** (the one carrying its revision): a
COMPOSITION descriptor arrives while the host is re-minting the page, where an empty page is the transient intermediate state — a
first version that checked there produced three needless re-shows per flip (measured); the measurement point above reads **one
re-show per real break**, and the operator's status line is written only by the final refusal. The foundation ask is filed as
`foundation-requests/FR-25-page-apply-target-at-mount-root.md` (resolve the target at apply time, or refuse by name, or state the
condition on the descriptor); the consumer re-assert is deleted the day any of those lands, and row (c) is what proves it.

**The as-filed observation (kept as the record of the finding pass — SUPERSEEDED by the status above).**
**STATUS `2026-12-18` — OBSERVED on the assembled app (published `provident-electron@0.3.0`, fresh profile, MCP over HTTP + CDP
real input); NOT fixed in this pass (a read-only pass; owner: the next host-side unit).**

**Reproduction, exactly (980×720, fresh profile, `stageMode=markdown`, the `Home` document):**

| step | operator act | corpus `body` length |
|---|---|---|
| 1 | a real press on the corpus tree's `Home` row (`corpus-nav-slot-1`) | **242** |
| 2 | a real press inside the rendered markdown surface, then one real keystroke (`Input.insertText 'Q'`) — the model reports 243 | **243** (`Q` present — the save landed) |
| 3 | a real press on the authored `stage-surface-toggle` (the SOURCE arm stands; the textarea holds 243) | **243** |
| 4 | a real press on `stage-surface-toggle` again (WYSIWYG restored, 243 rendered) | **243** |
| 5 | a real press on the settings pane's **HTML** option (`settings-stage-mode-html`) | **0** |

**Measured symptoms at step 5, all on the same turn:** the corpus body reads `""`; the html surface (`editor-html-surface`) paints
**0 characters**; `module:provident-editor-html.editor_read {documentId:'home'}` answers **0 characters** and the markdown source
arm's textarea is emptied too (`editor-md-source` value length 242 → **0**); the markdown MODEL still holds 243, so the loss is the
corpus record, not the editor's memory. **Re-opening the document afterwards cannot recover it** — `Home` re-opens with a blank
surface, a blank model and `body:""` (the durable record is what was written). The same sequence **without** step 2 is harmless
(measured: the rich arm is populated with 242 characters and the body keeps its text), so the typed edit is the trigger, not the
toggle.

**A second, companion measurement (same run family):** after a `stage_surface` round-trip driven by the TOOL rather than the toggle,
the stage page's overlay row is parented to `app` instead of `arrangement` and the mode/status chips paint at the WINDOW's bottom
edge — **74 px BELOW the stage's** (`stageBottom 646`, chips `bottom 720`), so `elementFromPoint` at a chip's own centre answers the
bottom rail's gutter handle. That is **D-60's class** (a page forest minted outside its page) reached through the author's own
surface contract rather than only through `graph_show`.

**What the docs promise that this breaks.** `FEATURE-MATRIX.md` §2 (`EDITING-RICH-TEXT`): *"the editor is RECONCILED after the
pipeline's apply … a blank DOM read never overwrites non-empty model html"*; `SPEC-modular-split.md`'s W1/W2 amendment: *"The html
editor remains the sanitizer's ONE owner … the model survived both arms"*; `README.md`'s Document-page row: the markdown model
*"is serialized back"* and edits reach the corpus *"through the shell's `save`/`save-result` route, re-sourced from the editors'
`editor-changed` reports"*. A blank read that overwrites a non-empty record is exactly what that guard exists to refuse, in the
OTHER mode's arm; the markdown→rich conversion path is the one with no guard.

**Why no row caught it (RCA-11/12).** `verify:rich`'s W1/W2 rows type, toggle and assert *within one mode* (`W1 … toggling back`,
`W2 … toggling back`, both green here); `verify:display` types and switches DOCUMENTS; nothing crosses **mode** after a surface
round-trip, and the corpus body is not asserted after a mode press. The row that would have caught it is one line long and is
recommended as `D-95`'s proving row: *after a mode switch, `rag_get_document(open).body` is unchanged from the pre-switch read.*

**Suspected cause (for the owner).** The stage's rich route hands the html editor a value derived from the record it holds — when the
page was re-minted by the surface round-trip, that record is the last `editor-changed` report, whose `html`/`text` are empty for an
arm that was not standing; the html module then reports `{html:'', text:''}` and the shell's save writes it. The guard that exists for
a *blank DOM read* (compare against the model) has no counterpart for a *blank incoming set* (compare against the record).

**Proposed fix shape (host-side, this repo).** (a) the stage refuses to hand an editor an EMPTY value when its own model is
non-empty (name it in the pane's status line instead of painting a blank surface); (b) the shell's save refuses `body:''` when the
incoming report is empty and the standing corpus body is not (`empty-save-refused` + `hostReason`), exactly as `commitDurable`
refuses a host refusal; (c) a `verify`/`verify:rich` row on the sequence above.

## D-94 — **EXTENDED `2026-12-18` (a SECOND crash shape measured): THE MCP REQUEST TIMEOUT** — LOW (HOST-SIDE, `verify:template`'s READ-BACK rows): a transient `realm-timeout` refusal on `provident.data.read` CRASHES the battery with a `TypeError` instead of grading a named FAIL — found by P31's gate

**STATUS `2026-12-18` (blind doc review) — A SECOND SHAPE, SAME CLASS, MEASURED.** On a box at load average **12–15** the same
hygiene hole bites through the MCP SDK instead of `slice`: `verify:template` read **9 PASS** and then died on
`McpError: MCP error -32001: Request timed out` (no FAIL graded, no row named — the `finally` never kills the app cleanly either);
`verify:display` graded ONE red row (`the workspace record carries the markdown mode` → `{"status":"refused","reason":
"realm-timeout"}`) and then died on the same timeout; `verify:gnosis` read **8 PASS** and then died on it. All three are the SAME
ask (a transient refusal or a slow turn must be a graded FAIL, never a crash), so the fix is one shared arm in `scripts/lib.mjs`
(a retryable `callTool` wrapper) rather than three per-battery patches.

**STATUS `2026-12-18` (P31) — OBSERVED IN 4 OF 6 REPO RUNS, RECORDED, NOT PATCHED HERE (owner: the same `verify`-hygiene pass as D-92
items 3 and 4).** P30's D-93 fix gave the settings-WRITE row a retryable arm (`writeWithRetry`), but the READ that immediately follows
it has none, and the check's `extra` argument stringifies an assumed-present body. **Reproduction, measured — two shapes:**
(i) the write row is refused `realm-timeout` eight times (the D-93 arm retrying as designed) and grades a named FAIL; (ii) the READ
answers a body with **no `value`**, so `JSON.stringify(settingsRead.value)` is `undefined` and `.slice` THROWS at
`scripts/verify-template-persist.mjs:93` — `TypeError: Cannot read properties of undefined (reading 'slice')` — killing the battery
after 5 of its 14 rows, so the remaining rows never run and the leg reports `FAILED: 1 check(s): template-persist` (exit 1). **The
six run readings of this one session, all quoted:** red — the gate's first run (write committed on attempt 1, then the crash); red —
load **11.85** (`FAILED: 2 check(s): the settings record accepts the three members; template-persist`); red — a **3.07** lull (write
committed, crash); red — load **16.02** (write refused 8×, crash); green — **14/14 PASS twice** through the repo's own script at load
**6.65 / 6.89**; green — 6/6 through a copy identical but for added `console.log`s (2 runs with extra warm reads, 3 with a single
print). **So the trigger is the box, not the artifact** (the bytes are proven equal, §1 of the 147th update), **and the defect is that
the instrument can only express a transient as an exception** — a row that crashes neither grades nor prints, and 9 rows vanish with
it. **Suspected root cause:** `second.call(…)` is `JSON.parse((await client.callTool(…)).content[0].text)`; a refusal or an as-yet
unlanded branch carries no `value`, and the row's third argument assumes one. **Proposed fix shape (host):** route READS through the
same retryable arm as writes (one shared helper keyed on `answer?.retryable === true`), and make the `extra` argument total
(`JSON.stringify(x ?? null)`), so a transient grades as a named FAIL with its values printed and the battery still runs to its end.
**Not fixed in P31:** a host script change owes a red-then-green row of its own, and this closure unit owns no behaviour — the finding
is filed with every measurement so the hygiene pass can TDD it.

## D-92 — LOW (HOST-SIDE, `verify`'s corpus rows): TWO fresh-profile rows were red for their INSTRUMENT / their NEEDLE, not for the behaviour — found by P30's `rm -rf profile` gate

**STATUS `2026-12-18` (P30) — ONE FIXED, ONE CLOSED AS A ROW, ONE STILL OPEN.** The gate's final leg is
`rm -rf profile && npm run check`, so a row that only passed on a STANDING profile is a row that lied. P30's fresh-profile run read
**893 PASS / 2 FAIL**, and both reds were host-side:

1. **`rag_replace_in_corpus rewrites the corpus` — the NEEDLE was a phrase the seed does not carry** (D-16's stale-seed class).
   The row searched for `module editor`, which exists NOWHERE in `modules/shared/corpus.ts` (nor anywhere in the tree but that row
   and this file) — it could only be found in a profile seeded by an OLDER corpus text, which is exactly what `app/profile` held.
   **Fixed here:** the needle is now the seed's own `markdown import` (the `architecture` body's words) and the row asserts the
   replacement landed in that body. *(The row was still red in the last measured run for a SECOND reason — the `architecture`
   doc's body had been replaced by its SUMMARY by the time the row ran — see item 3.)*
2. **`W2: an html document's editor-set is consumed only by the html module` — the INSTRUMENT leaned on the broker journal's
   RETENTION** (`markdownRowsInWindow > 0`), and a long run rotates the ring, so the arm read 0 while the behaviour was correct.
   **Fixed here:** the arm reads the MARKDOWN MODEL directly for the html document
   (`module:provident-editor-markdown.editor_read {documentId:'w2-html'}` → no documentId, empty `text`/`html`), with the journal
   window kept as corroboration. Green on the next fresh-profile run.
3. **STILL OPEN — `rag_replace_in_corpus` on a fresh profile: the `architecture` document's `body` no longer carries the seed text**
   by the time the row runs, so a corpus-wide find/replace finds nothing. Recorded, not patched: it is a host-side data-shape question
   (which row/route writes another document's text into this body), it is ORTHOGONAL to any unit's behaviour, and no row of this unit
   depends on it. **Owner: the next `verify`-hygiene pass.**
   *(`2026-12-18`, P30: the body EQUALS its summary — `"The renderer graph, the main-process services and the persistence seams.\nAppended by the tool."`)*
   **RE-MEASURED `2026-12-20` (the D96 unit's fresh-profile `rm -rf profile && npm run check`, load 0.75): the row is red again for the
   same class, with a different body** — `{"replaced":{"status":"empty","documents":[]},"body":"Edited home via the module editor.\nAppended by the tool."}`:
   an EARLIER row's editor text (`verify.mjs:421`, the markdown-surface edit) plus the tool's own append now stand in the `architecture`
   body, so the needle (`markdown import`, the seed's words) is absent and the find/replace is legitimately `empty`. It is a ROW/ROUTE
   question, not this unit's: the D96 unit touches neither the editor nor `setBody`'s writers. *(Load was 0.75 — this is NOT the
   D-83/D-84/D-85/D-90 load class, and **D-94 did not reproduce** in either leg of the gate.)*
   **RE-MEASURED `2026-12-20` (the D98 unit's gate, load 1.30–1.85): the SAME single red, third distinct body text** —
   `{"replaced":{"status":"empty","documents":[]},"body":"The renderer graph, the main-process services and the persistence seams.\nAppended by the tool."}`
   — so the row's redness tracks the profile's HISTORY (which earlier row's edit stands in `architecture`), never this unit: `verify`
   read **871 PASS / 1 FAIL** before and after D-98, and D-98 touches neither the editor, `setBody` nor that row.
   **RE-MEASURED `2026-12-20` (the `batch-preview-1` unit's gate): item 3 again, plus a THIRD row of the SAME profile-history class that this
   note had not recorded — `the stored top-K limits the result rows`** (and its two siblings `the refused write leaves the previous top-K in
   force` / `reset default applies to the rows`, which cascade off it). Measured on the STANDING profile the gate inherited: the row needs
   `2 of N results for "document"` and read `2 results for "document"` — the corpus no longer holds **>2** documents matching that word after
   earlier rows' deletions, so the count row's own "of N" form never appears. Same run also showed one RETRYABLE `realm-timeout` on the Slice 0
   cascade row (D-93/D-94's transient class). **Readings, both recorded rather than smoothed:** standing profile **867 PASS / 5 FAIL**; a FRESH
   profile (`rm -rf profile && npm run check`, the authoritative leg) **895 PASS / 1 FAIL**, the single red being item 3 — i.e. **verify 871 / 1**
   there (895 − the 24 path rows). **Owner: the same `verify`-hygiene pass** — the search-count rows need a fixture that does not depend on how
   many documents an earlier row deleted.
4. **And the FIFTH row of that run was environmental:** `no reply inside ~3000 ms marks the engine UNAVAILABLE with reason no-reply`
   read `engineState:'unavailable'`, `engineReason:'no-reply'`, `answeredAfterMs:1901`, `elapsedMs:6957` on a box at **load average
   14.9** — D-83/D-84/D-85/D-90's load class (the same run's `D-83` NOTE measured the cluster timeout at 5989 ms).
   **RE-MEASURED at load 3.22 (the gate re-run recorded in `app/FOUNDATION-UPDATE.md` §7): the row is red AGAIN for the OPPOSITE
   reason** — the throwaway fixture answered at **2845 ms**, INSIDE the row's own 3000 ms premise, while the row's clock read
   6126 ms and the state was correctly `unavailable`/`no-reply`. So the row is a TIMING row whose premise ("no reply inside
   ~3000 ms") the fixture can satisfy in either direction depending on the box: it needs a fixture delay ABOVE the timeout (or a row
   that asserts the class, not the race). **Owner: the same `verify`-hygiene pass as item 3.** *(Not this unit's behaviour: the
   cluster arm is untouched by P30.)*

## D-93 — LOW (FOUNDATION, `0.3.0`'s release note vs its ARTIFACT): the note names four changes; the release also carries `0.2.2` (printable refusals, a RETRYABLE realm-timeout, the log destination), which this app had never adopted

**STATUS `2026-12-18` (P30) — OBSERVED, ADOPTED IN ONE PLACE, NOT PATCHED (foundation-owned note gap).** `0.3.0` is built on
`0.2.2` (`CH-323`: *printable refusals, retryable realm-timeout, log destination*), and this app went `0.2.1` -> `0.3.0` in one
step, so `0.2.2`'s three changes ride this bump although `foundation-030-prepublish.md` lists only D-86/D-65/D-81/FR-23 §1.
**Measured:** a refused `provident.data.write` now answers `{"status":"refused","reason":"realm-timeout","message":"the renderer
did not answer the realm request inside the bounded wait, so the ask was abandoned as a **retryable value** …"}` — the `retryable`
member is 0.2.2's, and D-85's ask (make the transient class distinguishable from a policy refusal) is ANSWERED by it. **Consumer
change, the same pass:** `verify:template`'s settings-write row now REPEATS the ask while — and only while — the door names it
`retryable`, so a loaded box's transient is retried instead of graded (`verify:template` 14/14). **Ask (docs):** the 0.3.0 note
should say it supersedes 0.2.2 and name its three changes.

## D-86 — **FIXED `2026-12-18` (P30; `provident-electron@0.3.0`)** — LOW/MED (FOUNDATION, the `0.2.0` auth channel): `guest` is a PROFILE state, not a request tier — an app that configures the shared token could not serve a guest reader AT ALL

**STATUS `2026-12-18` (P30) — FIXED AND MEASURED THREE WAYS, NOT ADOPTED AS A POLICY.** `0.3.0` adds the record member `allowGuest`
(`authorized(headers, token, allowGuest)`, `SecurityGate`'s constructor, `applyPatch`, `getGateConfig`, the seed import and the
operator-settings record). On ONE profile that carries the shared token AND `allowGuest: true`, `npm run verify:auth`'s boot C
reads the shipped behaviour: a **credential-less POST is 200 as GUEST** with **exactly the three read tools**
(`provident.get_node_state`, `provident.get_rendered_html`, `provident.list_targets`) — the SAME guest surface a tokenless profile
serves (3 vs 3, asserted by name); the **bearer keeps its full set** (22 `provident.*` names on the tier profile vs 22 on the
opt-out profile); a **WRONG bearer is still 401 and NAMES `unknown bearer`**. The tier is **OPT-IN**: the same seed without the
member (boot B) still refuses the tokenless request 401 `missing bearer`, and the two seeds differ by exactly `allowGuest`.
**RED on `0.2.1`** (measured before the bump, same battery): the tier profile answered **401 `missing bearer`** and the remaining
five rows could not run. **Our own gating policy is PARKED, not changed** — see `docs/pending.md` **FR-24 C1** (module tools for a
guest): 109 module tools are still published to the guest (one more since `batch-preview-1`'s `gnosis_batch_preview` leaf), and the tier is that decision's ENABLER, not the decision.


**STATUS `2026-12-17` (P21) — RE-MEASURED on `provident-electron@0.2.1`: UNCHANGED, still a PROFILE state.** `verify:auth`'s
two-arm pair reads the same in 0.2.1 (tokenless profile → 200 as guest, exactly the three `provident.*` names; token-carrying
profile → 401 for a tokenless request, 401 for a wrong one, 200 + 22 names for the shared token), and the FR-24 `P10` work only
sharpens the 401's WORDING (`missing bearer` / `unknown bearer`). There is still no credential that means "guest": an app that
configures the shared token cannot serve an unauthenticated local reader.

**STATUS `2026-12-17` — OBSERVED on the published `provident-electron@0.2.0`, NOT patched (foundation-owned).** Found by P20's
`npm run verify:auth`, which measures both halves on OUR app. The release's own rule reads as one sentence — *"a tokenless HTTP
connection is `guest`"* — and it is true only while the profile carries no token. With a token configured, the same tokenless
request is **401**, not guest:

```
profile with `token: null`      → POST /mcp (no credential) → 200, provident.* = 3 names  (guest)
profile with the shared token   → POST /mcp (no credential) → 401 {"code":-32001,"message":"Unauthorized"}
                                → POST /mcp (Bearer …)      → 200, provident.* = 22 names (ADMIN_ROLES)
                                → POST /mcp (Bearer …wrong) → 401
```

**Reproduction.** `npm run verify:auth` (two boots; rows `a tokenless profile ADMITS a tokenless request` and `a tokenless request
to a token-configured instance is REFUSED 401`). **Cause (cited):** `authorized(headers, token)` answers `token === null` when no
token is configured — i.e. everything is authorized — while `ProvidentMcpServer.handleHttp` answers 401 for any request the gate
refuses and only then chooses `httpRoles()` = `config.token === null ? GUEST_ROLES : ADMIN_ROLES` (`main.ts`'s `httpRoles`
option). There is no credential that means "guest", so the two documented states are mutually exclusive per profile.
**Why it matters here.** The deployment wants exactly the pair the release cannot express: an unauthenticated local reader
(`get_rendered_html`/`list_targets` — the surfaces a debugger or an MCP browser needs) beside an agent that holds the bearer.
Today the choice is per profile: either everyone is a guest or every request must carry the token.
**Proposed fix shape (upstream).** A third gate state in the security record — `allowGuest: true` (or a `guestGroups` list) —
so a configured token plus a documented guest admission coexist, with the 401 reserved for a request that PRESENTS a credential
the record cannot verify (which also closes FR-24 P10's "a typo looks like a broken app" for the tokenless case). See
`foundation-requests/FR-24-auth-token-scope-expiry-issue-audit.md` §P10.

## D-87 — FIXED `2026-12-17` (P20) — LOW (HOST-SIDE, live battery): `verify:rich`'s S2 readiness row reads one turn BEFORE the long page gains its scroll extent

**STATUS `2026-12-17` — FIXED in `scripts/verify-rich-caret.mjs` (the row's readiness poll), no app change.** Under
`provident-electron@0.2.0` the row `S2 live: the long document stands on the stage page in markdown mode` failed **2/2** with
`scroll {height:456, client:456}` — the stage not yet scrollable — while every geometry row immediately after it measured the SAME
page at **2890 px** (page) and **1759/456** (stage scroll). The row's poll exited on the header's arrival (title, body id,
divider) and the row then reads `scrollHeight > clientHeight`; under 0.2.0 the extent lands a beat later, so the poll's proxy and
the row's read disagreed. **Fix:** the predicate now includes the row's own read (`scroll.height > scroll.client`) and the log line
prints the poll count — **1 attempt** on a fresh boot, so the read is prompt and the row no longer depends on a stale proxy.
This is D-61's rule (readiness is POLLED, and the poll must watch what the row reads) applied to a row that had kept a proxy.
Recorded because the next agent will otherwise re-diagnose it as a `0.2.0` app regression: it is not — the page measures 2890 px
immediately after.

## D-88 — **FIXED `2026-12-17` (D88 unit)** — MED (HOST-SIDE, `astrographer-template`): the TEMPLATE pane's CLIENT half was INERT — its function parameter was `ctx` but it called `app.call(...)`, so the evaluation threw at boot and every authored Template-pane button was dead

**STATUS `2026-12-17` (D88 unit) — FIXED. Measured red→green on the DEPLOYED artifact and in the ASSEMBLED app.** The client is
now a real client: every reach is `ctx.*` (`ctx.call` / `ctx.events.on` / `ctx.render.mount` / `ctx.graph` / `ctx.action` /
`ctx.node`), the live pane handle comes from the D-457 descriptor `ctx.node({kind:'pane', module:'astrographer-template',
template:'pane-template-editor', nodeId:'template-editor-list'})`, all six tools it reaches are declared in
`capabilities.requests` (they already were; the list is now asserted), and every control calls its OWN module's tool and
repaints the pane's **own** `#template-status` row with the outcome, `source: <default|custom>` and the record's shape
(`root div · N container(s) (zones)`). **Red set (before the fix), run against the deployed artifact / the live app:**
`the client half RUNS as a client` → `{"threw":"app is not defined","actions":[]}`; `every control … names an action this
client registers` → **8 of 8 controls unwired**; `… reaches its OWN module through ctx.call` → `appDot:true, calls:[]`;
both paint rows → no mount at all; and the six live rows → `#template-status` absent from the DOM and every press a no-op.
**Green:** `verify` 862 → **870** (8 new rows), `verify:rich` 195 → **201** (6 new live rows), everything else unchanged
(`rm -rf profile && npm run check` **996 → 1004**, exit 0). **Two host lessons recorded here** (both are why the old half was
inert in a way the census could not see): (a) a pane action's first argument IS the supervisor's handler context
(`{node, tree, clientAPI, supervisor}` — `makeHandlerContext`), so the ORIGINAL `begin(context)` body would have worked once the
identifier was `ctx`; (b) **an action must NOT return a `ctx.call` promise** — see D-91 (measured: the dispatch after `the
render function emits the pipeline render event` sat for 60 s).

**STATUS `2026-12-17` (P21) — OBSERVED, NOT FIXED (its own unit).** Found while looking for a mount site for FR-23 §3. The client
is `const client = \`function (ctx) { … }\``, and after its contribution loop it calls `app.call('template_get')` (and
`app.events.on`, and `app.call` in every `ctx.action` body). `app` is undefined in that scope, so the evaluation throws at that
line: the pane's contributions ARE applied (the module's `ctx.graph` loop runs first) and nothing after it runs. **Measured:** no
client log line (`astrographer-template template pane drives the store tools` never appears on the renderer console), no
`#template-status` row in the DOM, and the Template pane's authored buttons (`template-validate`/`-save`/`-reset`/`-reload`/…)
dispatch to their authored NOOP bodies because `ctx.action(...)` was never reached — a click on Validate changes nothing. The main
half is fine (its six tools, the durable `template.json` record and `verify:template` 14/14 all pass over MCP). **Fix shape:** the
parameter is `ctx`, so the calls are `ctx.call`/`ctx.events.on`; and a client-half call to its own tool needs the tool declared in
`capabilities.requests` (as `astrographer-corpus` declares `edit_set_content`/`cascade_commit`/`cascade_rollback`), which this
manifest omits — without that the fixed calls would answer a named refusal. Both halves are one unit, and it is NOT part of P21
(which measured the release, not this module), so it is catalogued rather than patched mid-verification. Consequence for
downstream readers: the Template pane is a UI element with no graph behaviour at all — the exact class of dead authored row this
repo's UI rule exists to prevent.

## D-91 — LOW/MED (FOUNDATION, docs + `provident.dispatch`): a pane action that RETURNS its `ctx.call` promise DEADLOCKS the dispatch until the request times out

**STATUS `2026-12-17` (D88 unit) — OBSERVED on `provident-electron@0.2.1`, NOT patched (foundation-owned; documentation + behaviour
ask).** While fixing D-88 the first cut returned the call's promise from each action (`return ctx.call('template_set', …).then(…)`),
which is what a module author naturally writes and what the guide does not forbid. Measured: `verify` hung on the FIRST dispatch
after `the render function emits the pipeline render event` — `provident.dispatch` answered `MCP error -32001: Request timed
out` after 60 s, with no other row red, and the run's `[provident-main] stdin closed` line is the client giving up. The cause is
the two sides of one handshake: the MCP route awaits the handler's thenable (`settleDispatch`'s `Promise.allSettled(pending)`),
while `ctx.call` needs the MAIN half — the same process that is awaiting the dispatch — to answer. **The consumer's own
precedent avoids it by accident:** `astrographer-gnosis`'s controls return a SYNCHRONOUS value and repaint in the call's `.then`
(`engineStatusText = 'engine: querying…'`), and `astrographer-corpus`'s do the same via `paintAll()`. **Ask:** one paragraph in
`docs/guides/modules.md` §client halves — *a pane action answers synchronously; a `ctx.call` it starts repaints a turn later* —
and, if the runtime can see it, a named refusal instead of a 60 s silence (the dispatch already knows the thenable belongs to a
`ctx.call` this realm issued). **Measured cost to this project:** one verify run lost its tail to the timeout, and the fixed half
now uses the synchronous arm (see `callTool` in `modules/astrographer-template/index.ts`).

## D-89 — **DOCS HALF ANSWERED `2026-12-18` (P31 / `provident-electron@0.3.0`); the behaviour is unchanged and is now the documented contract** — LOW (FOUNDATION docs / diagnostics): a module CLIENT's `ctx.log` lands in the RENDERER console and in NO process stream, so a battery that greps the child's stderr measures nothing

**STATUS `2026-12-18` (blind doc review) — THE ASK IS ANSWERED IN THE SHIPPED GUIDE.** `docs/guides/modules.md` §2 (the
INSTALLED artifact, `app/node_modules/provident-electron/docs/guides/modules.md`, lines 98-101) now carries *"Where a log line
lands, stated (`D-89`, `D-589`)"*: the main half's `ctx.log` reaches stderr as `[provident-main] module: <name>: <line>`, the
client half's reaches the renderer console ONLY — *"a battery that greps the child's stderr sees nothing from a client half; read
the renderer console through CDP (`Runtime.consoleAPICalled`), and never read an empty stderr as 'no events'."* No behaviour moved
(a client log still does not cross a process boundary, which is the design). The entry stays for the record; nothing is owed
upstream.

**STATUS `2026-12-17` (P21) — OBSERVED on `provident-electron@0.2.1`, documentation gap (not patched).** `modules/*` clients call
`ctx.log(...)` freely (`provident-stage` logs `stage-rendered-settle`, `settle-page-focus`, `surfaces-missing`; the shell logs
`settings-paint`-class lines). The MAIN half's `ctx.log` reaches `[provident-main] module: <name>: <line>` on **stderr**; the
CLIENT half's reaches the renderer's console **only** (`logFor` → `console.log`). `verify:release`'s descriptor row was red for
exactly this reason (0 events found in stderr while the renderer console showed 2) until the battery enabled CDP's `Runtime`
domain and read `Runtime.consoleAPICalled`. **Ask:** say so in `docs/guides/modules.md` (a client log is a renderer-console fact;
a battery reads it over CDP, a main-half log is a process-stream fact), so the next consumer does not conclude "no events" from an
empty stderr.

## D-90 — LOW (HOST-SIDE, battery readiness): three `verify` rows read one turn early under memory pressure — `rag_replace_in_corpus rewrites the corpus`, the D-83 cluster timeout arm, and `the journal is a main-store record`

**STATUS `2026-12-17` (D88 unit) — RE-MEASURED, still OPEN (test hygiene, D-61's class).** The `rag_replace_in_corpus rewrites the
corpus` row lost **3 of 9** `verify` runs in this unit, every time with the SAME body (`{status:'empty'}`, and the document reading
the authored seed + `Appended by the tool.`): the shell's coalesced trailing content save had not landed on `architecture` when the
agent's `rag_append_content` ran (and the later read shows the seed still standing), i.e. D-82's contention class, not a corpus
regression — each failing run was green on the very next run of the SAME tree, and the failing runs measured **359–574 MB free**
against **838 MB** on the green `rm -rf profile && npm run check` (exit 0, **1004 PASS**). No app or row change was made; the ask
stands: **poll the row's OWN precondition** — `rag_get_document('architecture').body` must contain `module editor` (the previous
row's own claim) before `rag_replace_in_corpus` asks it to rewrite — so the row reports "the editor's save had not landed" instead
of "the replace did nothing".

**STATUS `2026-12-17` (P21) — OBSERVED, NOT FIXED (test hygiene, D-61's class).** On a machine with **0 B free of 7 GB** and
back-to-back suites, four consecutive `rm -rf profile && npm run check` attempts each lost a DIFFERENT row and every one was green
on the next run of the same tree: (a) `rag_replace_in_corpus rewrites the corpus` — the tool answered `{status:'empty'}` (the find
string was not in the corpus at that instant; D-82's contention class, and it also failed the FIRST baseline run before any module
edit of this pass); (b) the D-83 cluster arm — `answeredAfterMs 2040` against the row's 2900 ms floor while the engine state WAS
`unavailable`/`no-reply` (the row's elapsed clock and the request row's own `at` disagree when the arm inherits an earlier
timeout); (c) `the journal is a main-store record` — `provident-profile.json` read before the main half's journal write landed.
**Ask (host-side, cheap):** poll each row's OWN read (D-61) rather than a proxy — the corpus find, the journal record's text, and
`engineReason`'s arrival instant.

## D-71 — **CLOSED `2026-12-15` (U7a); the entry kept below is the historical record — the closure row is in the CLOSED block after D-73.** HIGH (HOST-SIDE, `astrographer-shell`: the carried document page): the operator's document page still authors a mode CYCLE button that writes only a shell-local mode, and it never reaches the stage module's rendered surfaces

**STATUS `2026-12-15` — OBSERVED on the published `provident-electron@0.1.10`, NOT patched (this repo's `modules/`,
not a foundation defect).** Found by the blind re-run of W1/W2/G2/0.1.10/S1. The S1 unit moved `workspace.stageMode`'s
control into the settings pane and retired `stage-mode-control` — measured true (`stage-mode-control` is in no artifact and
no `list_targets` row). But **the page the OPERATOR reaches still authors its own mode control**: a tree click composes the
shell's runtime page `doc-<id>` with

```
doc-architecture (block, 346 px)
  h1#stage-title "Architecture" · p#stage-summary · div#stage-mode-text "mode: markdown"
  button#stage-mode "Edit mode"   (its action: stageMode = read→markdown→rich→read, then renderStage)
  textarea#stage-edit  (display block, height 166) ← the RAW markdown
  div#stage-rich (contenteditable, display:none) · #stage-view · #stage-diff · span#stage-status
```

and **none of the stage module's authored surfaces exist in the DOM** (`editor-md-surface`, `editor-html-surface`,
`editor-html-read`, the two source arms are all `null` until the stage's own door is used). A REAL press on
`button#stage-mode` set the page's own label to `mode: rich` while `provident.data.read {path:['workspace'],tier:'file'}`
still read `stageMode: 'markdown'` and `stage_read.setting.mode` read `read` — **three states disagree, and the press
writes no record**. The stage module's page (`stage-doc`) is composed only through `stage_set`/`stage_show`/`stage_mode`,
which is how every W1/W2 live row was measured (`stage_set` → `editor-md-surface` contenteditable with `h2` 27 px,
`li` 24 px, `strong` 20 px; `editor-html-read` with `h1` 31 px, `li` 24 px).

**Why it matters.** (a) S1's contract — *"the document page authors none … one writer, one apply"* — holds for the stage
MODULE's page and not for the page the operator sees; the carried button is a second writer that bypasses the record.
(b) W1's contract — *"the surface is the RENDERED document, not a textarea"* — holds for `editor-md-surface`, while the
operator's markdown view is still `TEXTAREA#stage-edit` holding raw markdown. (c) This is exactly the RCA-12 class: an
envelope-green (the module's page, driven by the stage tools) beside an assembled-app gap. It is **documented as carried**
(`SPEC-modular-split.md` §4: *"the shell still carries the search/editor UI and three duplicate corpus-content panes (a U7
port to the stage)"*), so the port is owed rather than a surprise — but the S1/FEATURE-MATRIX wording ("the stage page
authors no mode button at all") reads as a statement about the operator's page and is contradicted by it.

**Reproduction.** Fresh profile; boot; click the documents pane's `Architecture` row; read the assembled page
(`section#doc-architecture` children) and `provident.list_targets`; press `#stage-mode`; compare the page label with
`provident.data.read(['workspace'])` and `stage_read`. Then `module:provident-stage.stage_set` and re-read: the module's
page (`stage-doc`) composes and its surfaces appear.

**Ask.** Finish the U7 port: delete the shell's `stageForestFor` editor/mode nodes so a tree click composes the STAGE's
page; until then, either hide the carried `#stage-mode` button or route it through the owner's `applyStageMode`
(record write + `mode-applied`), so a press cannot leave three states disagreeing.

---

## D-72 — **CLOSED `2026-12-15` (U7a); the entry kept below is the historical record — the closure row is in the CLOSED block after D-73.** HIGH (HOST-SIDE, `provident-stage`'s mode repaint): pressing a settings mode option while the OPERATOR's document stands REPLACES the document with the workspace page

**STATUS `2026-12-15` — OBSERVED on the published `provident-electron@0.1.10`, NOT patched (this repo's `modules/`, not a
foundation defect).** The S1 route is `press → applyStageMode → mode-request/mode-applied → the stage adopts`. The stage's
adoption ends in `repaintForMode()`:

```js
function repaintForMode() {
  if (current) paintDocument();
  else showWorkspace();
}
```

`current` is the STAGE MODULE's own document model. When a document was opened the ordinary way — a TREE CLICK, which
composes the SHELL's runtime page `doc-<id>` (D-71) — the stage module holds **no** document, so `current` is null and the
mode repaint falls through to `showWorkspace()`. **Measured** (fresh profile, `Architecture` opened from the tree:
`doc-architecture` 346 px, `textarea#stage-edit` 166 px, the module's surfaces absent):

```
real press on settings-stage-mode-read (hit-tests to its own id; rail at its clamped max 244)
  @0.3 s … @9 s (sampled 0.3/0.7/1.0/2.0/2.5/3.0 s and again at 9 s — stable):
    stage-workspace: 224 px, display block      ← the WORKSPACE page stands
    doc-architecture: 0 px, display none        ← the operator's document is GONE
    editor-md-surface / editor-html-surface / editor-html-read: absent from the DOM
  record stageMode: 'read' · stage_read.setting.mode: 'read' · value row follows   ← the WRITE is right
```

So the setting is written correctly and the surface it is supposed to route never appears; the operator's open document is
replaced by the stage's landing page. The same handler serves `stage_mode` (the agent door), so an agent mode change has the
same effect on an operator-opened document. The S1 live evidence (presses switching to `editor-md-surface` /
`editor-html-surface` / `editor-html-read` with no reload) was measured with a `stage_set` document standing (`current`
non-null) and is reproduced there exactly — this is the operator route it did not cover (RCA-12's class).

**Ask.** Make the stage's mode repaint page-aware: repaint the standing page (the shell's `doc-<id>` page is a stage page,
so route on the STANDING page, not on this module's `current`), or refuse the adoption with a named reason when no stage
document stands, or finish D-71's U7 port so the operator's open document IS the module's `current`. Until then the settings
control cannot be used while a document is open without losing the document.

---

## D-70 — **CLOSED `2026-12-15` (U7a); the entry kept below is the historical record — the closure row is in the CLOSED block after D-73.** MED (HOST-SIDE, `astrographer-shell`: the boot): a persisted `workspace.defaultDocumentId` is NEVER opened on boot, so `verify:template` is 7/9

**STATUS `2026-12-15` — OBSERVED on the published `provident-electron@0.1.10`, NOT patched (this repo's `modules/`,
not a foundation defect).** `npm run verify:template` answers **7 PASS / 2 FAIL**, and the two failures are the third-boot
rows: *"the third boot opens the default document"* and *"the third boot starts in the saved editing mode"*. Measured
directly (fresh profile, boot 1 writes `{topK:7, defaultDocumentId:'workflow', stageMode:'markdown'}` through the agent's
data route; boot 2 samples `provident.get_rendered_html`):

```
boot 2 @ 8 s   page doc-workflow: ABSENT · #stage-title: null · editor surfaces: none
boot 2 @ 20 s  page doc-workflow: ABSENT · #stage-title: null · editor surfaces: none
after a SECOND identical workspace write: unchanged
after stage_mode {mode:'markdown'}:        unchanged
settings pane status line: "topK 7 · default workflow · mode markdown"   ← the RECORD is right
rag_list_documents: the corpus holds `workflow` (title "Workflow")       ← the DOCUMENT exists
```

So the settings pane paints the persisted record and the corpus holds the document, but the stage never opens it.
**Suspected cause:** the open is a ONE-SHOT inside the shell's `onStageRendered` —
`if (!bootOpened && current === null && workspaceSettings.defaultDocumentId !== '' && docById(...))` — and the first stage
render fires before the corpus list is readable, so `docById` misses once and no retry is scheduled (D-61's class:
readiness ≠ data readiness). **Ask:** re-attempt the default open when the corpus list / stage model arrives (a flag that
clears on the first documents event), or gate the boot open on a corpus-ready signal, and name the miss when it happens.

**Why it went unseen.** `verify:template` is absent from every recent green list (FOUNDATION #118/#119/#120/#121/#122
name main/event/panes/display/rich/gnosis only), and `README.md`/`BUG-REPORT.md` still claimed **9/9** — the last recorded
9/9 is the SIXTY-SEVENTH UPDATE (`2026-12-09`), i.e. before the modular split. The two files are corrected in this pass; the
failure is recorded here rather than smoothed into the docs.

---

## D-36 — LOW (engine contract, not provident-ssr): the Gnosis wire is snake_case while its contract comments say camelCase

**STATUS `2026-12-09` — OBSERVED; the replica adapts (no upstream change requested).** Filed for the engine project as
[`engine-requests/GNOSIS-WIRE-SHAPE.md`](engine-requests/GNOSIS-WIRE-SHAPE.md) (the engine's handoff file). Found while making the engine the
registry's second STORE: a live `stores:'all'` answered a `gnosis` context with **0** items while the engine held the
mirror. The Rust DTO `RagResultItem` (`src/store/mod.rs`) derives `Serialize` with **no** `serde(rename_all)`, so the
JSON rows are `document_id`/`node_id` — while the same file's doc comments (and the reference's contract text) spell them
`{documentId, nodeId, …}`. The replica's mapping accepts BOTH spellings (`document_id` or `documentId`), so a transport
that renames cannot silently empty a store, and `verify:gnosis` now proves the engine contributing to a fan-out.

**Ask (documentation only, for the Gnosis project):** state the ACTUAL wire spelling in the DTO comments, or add the
`rename_all` attribute — the contract text and the serialized shape currently disagree.

**STATUS `2026-12-11` (final) — RESOLVED by the engine's §17.1 spelling rule + pin** (`ca1750c`,
`docs/specs/engine-wire-contract.md` §17.1, `tests/wire_shape.rs`), no wire byte changed: request options and CRUD args are
camelCase, body/result models snake_case, status/health and the change feed camelCase, `blocked_by` present-and-null. The
replica's dual-spelling mapper is therefore the contract-backed shape. **RE-CONFIRMED `2026-12-11` against engine
`67c35a1` (U14).** A direct probe of `/rag/query` through the bridge answers the
snake_case wire throughout, and adds two more members to the same class:

```json
{"payload":{"query":"architecture","results":[],"engine":"gnosis","citations":[],
  "trace":{"Flat":{"mode":"Flat","engine":"gnosis","top_k":3,"source":"Local"}},"blocked_by":null}}
```

so `top_k`/`blocked_by` (and, with data, `document_id`/`node_id`) are snake_case while the reference contract spells
`topK`/`blockedBy`/`documentId`/`nodeId`; and the TRACE is an **externally tagged enum** (`{"Flat":{…}}` / `{"Graph":[…]}`)
while the reference's is a flat object with `mode: 'flat'|'graph'`. The engine PARSES the reference's query options
(`mode`, `maxHops`, `expand`, `filters` were accepted and the trace reflected `Graph` vs `Flat`) — so this is a
NAMING/SHAPE mismatch on the wire, not a missing capability.

## D-38 — LOW (engine contract, not provident-ssr): the query answer's `trace` is an externally tagged enum, so a consumer of the documented flat shape gets `undefined`
**STATUS `2026-12-13` (final) — RESOLVED by the engine's documentation + pin** (`ca1750c`, §17.2, `tests/wire_shape.rs`); the
consumer's normaliser covers all four variants and the honest refusal path. Ask: keep §17.2 beside the DTOs.
[`engine-requests/GNOSIS-WIRE-SHAPE.md`](engine-requests/GNOSIS-WIRE-SHAPE.md) (the engine's handoff file). The replica does not read `trace` today, so nothing is broken
here yet — recorded because the reference contract defines `trace` as `{mode:'flat'|'graph', engine, topK, source}`.

**Measured.** `/rag/query` (payload `{query, topK}`) answers
`trace: {"Flat":{"mode":"Flat","engine":"gnosis","top_k":3,"source":"Local"}}`; with `mode:'graph'` it answers
`trace: {"Graph":[]}`. A consumer reading `payload.trace.mode` (the reference's field) gets `undefined` in both modes.

**Ask (documentation only, for the Gnosis project):** state the trace's ACTUAL wire shape beside the contract's prose, or
flatten it to the contract's object (variant as a `mode` string). Same class as D-36 (wire vs contract naming); grouped so a
consumer reads both in one place.

## D-44 — LOW (registry): the `tool` declaration domain is GLOBAL while the MCP name is module-qualified

**EXTENSION `2026-12-14` (U6b, final shape).** After the split the deployment declares **87 ids** with exactly ONE duplicated pair — the
editors' `editor_set`/`editor_read` (two modules, one tool name, each its own handler and leaf). That is the intended final shape; the
global domain's cost is now just that pair.

**EXTENSION `2026-12-14` (U4).** Three MORE bare ids join the domain: `rag_query`, `rag_stream`, `get_query_audit_log` are declared by
both `astrographer-app` and `astrographer-retrieval`. Nothing is shadowed (the MCP names are module-qualified; handlers and public
leaves are per-module); the cost is the `declaration-duplicate` log line.

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8`; the app works, the registry row is dropped.** Found while landing
U1 of the modular split: two modules legitimately publish the same TOOL id (`editor_set`, `editor_read`) under different modules and
different public names. The census answers `[provident-main] declaration: 'editor_set' refused — declaration-duplicate` (and
`'editor_read'`) on the next census change, and one registry row is dropped — while both `module:provident-editor-*.editor_set`
tools still answer. Cause: `declarationsOf()` keys the `tool` domain by the BARE `capabilities.tools` element, so two modules collide
even though their published names do not. Nothing reads `declaredTools()` today, so the impact is a log line plus a missing row.

**Ask (one of):** key the domain by `module:<name>.<tool>`; or refuse the duplicate at ADMISSION by published name and document the
global-uniqueness rule in `docs/guides/modules.md` §3/§7. The consumer deliberately keeps the spec's §2 spelling rather than working
around it with two names for one surface.
**EXTENSION `2026-12-14` (U2 of the modular split): the global domain now costs 54 dropped rows.** `astrographer-app` (72 tools) and
`astrographer-corpus` (54 of them, the same ids BY DESIGN during the strangler) produce **56** `declaration-duplicate` lines per census
change. Measured: every `module:astrographer-corpus.*` tool is still published and answers (the create→get→links→tags→stats→delete
round trip passes), so the impact remains a log line plus a dropped `declaredTools()` row.


## D-45 — LOW (docs): the guide does not document cross-module EVENT SUBSCRIPTIONS

**EXTENSION `2026-12-15` (graph view).** The guide documents neither the POST-APPLY ordering of `ctx.node` (a page-scoped read in the
same turn answers the standing node) nor that a panes-less module's page enters the host's hide-arm only through its template's `stage`
builder.

**EXTENSION `2026-12-14` (U6c).** A second cross-module shape is now depended on by two wires and is documented NOWHERE in
`docs/guides/modules.md` §4: a REQUEST whose answer is a write to the answerer's OWN family (`mode-request` → the shell validates +
read-then-writes `workspace.stageMode` + answers `mode-applied`). The guide states the `store-foreign` refusal but names no route by
which a UI module that RENDERS another module's family may get it written.

**EXTENSION `2026-12-14` (U6b).** Two more undocumented public-name facts: `publicTools` admits two names for ONE tool
(`{tool:'rag_query', name:'query'}` + `{tool:'rag_query', name:'search'}`), and `publicToolAliases` silently skips a `tool === name` mapping.
Neither is stated in §4's public-names paragraph.

**STATUS `2026-12-14` — OBSERVED: `docs/guides/modules.md` §2/§6 name only the module's own events.** The behaviour exists and is
decided upstream (`D-375`: a listener may name ANY module event; `D-377`: delivery to the far side is unconditional) — but a
downstream reading the guide cannot learn it, and U1's editors DEPEND on it (each client half subscribes to
`module:provident-stage.editor-set`). **Ask (docs):** state the rule in the guide, with the naming form and the "a subscription is a
hard dependency on another module's event name" warning.

## D-58 — LOW (bus): a cross-module REQUEST/REPLY has no primitive, no declared subscription, and no named recipe in the guide

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.8` (the graph view's cluster channel).** The only cross-module route is the
event bus (`ctx.call` is own-module). A request/reply is therefore two module events — the asker emits its OWN name, the answerer emits
ITS OWN — with three gaps a downstream author meets: (a) **nothing declares a subscription** (`capabilities` has no event member), so
naming another module's event is an UNDECLARED hard dependency on a string; a rename on one side is a silent dead wire; (b) the emit is
namespaced to the emitter, which is what makes a reply unforgeable — and is stated nowhere, so a test fixture must impersonate the
answerer's module NAME; (c) there is no delivery/absence signal (D-57), so the requester must time out for itself, and the guide spells
out neither the recipe nor that obligation. **Ask (one of):** document the two-event recipe with the namespacing rule and the timeout
obligation; or add `capabilities.events`/`subscriptions` so a dependency is reviewable; or project a `deliveredTo` count on the emit receipt.

## D-60 — MED (render surface / assembly): an incremental stage apply can mint the authored forest OUTSIDE its page, leaving the page EMPTY

**STATUS `2026-12-18` (blind doc review) — STILL REPRODUCIBLE ON THE PUBLISHED `0.3.0`, WITH A NEW WITNESS.** Measured on the
assembled app: with the graph view's tab focused, the FIRST paint left `stage-graph` at **34 px** with `graph-viewport` standing
**outside** it (page height 34, viewport at `y=720`, `elementFromPoint` at the HUD's centre → `null`) — and one further
`graph_show` put the forest back inside the page (page height **664**, viewport `y=315`, HUD hit-testable) with no reload. The
second witness is host-reachable without an agent: a `stage_surface {mode}` round-trip followed by a mode press leaves the overlay
row parented to `app` and the chips **74 px** below the stage's bottom edge (see **D-95**). **Nothing is fixed upstream and the
consumer workaround stands** (re-show after a composition; re-assert the page before a gesture).

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.9`, NOT patched (foundation-owned).** With the graph view's tab focused, the
page `stage-graph` inside `#stage` becomes an EMPTY `<section>` (height 34 px) while the four authored roots (`graph-title`,
`graph-status`, `graph-controls`, `graph-viewport`) stand as direct children of the app root `#app` at `y=720` — below the 980×720
window, so the operator sees a blank page. One further `graph_show` puts the forest back INSIDE the page (page height 701, roots 4) and it
then stays. **Reproduction:** `npm run deploy -- --source-tree`; boot; `module:provident-graph-view.graph_show`; sample
`document.querySelectorAll('[id="graph-viewport"]')[0].parentElement.id` every 400 ms — `stage-graph` on the first beat, `app` for the
next ~2 s, `stage-graph` again after a second show. **Suspected cause:** the stage space's `targetId` is the authored page id and
`apply()` destroys the previous roots before `layer-apply`ing at `state.targetId`; when the id index cannot resolve the CURRENT page
element (the page was re-minted by the tab composition the show just triggered), the mint lands at the mount root and the page keeps the
destroy with no mint. No refusal is answered, so the module cannot see it, and the SSR twin still nests correctly — the rendered html
looks right while the assembled page is empty. **Ask:** resolve the stage target by the current element at apply time, or refuse
`render-target-unknown` / name the stale target instead of minting at the mount root, and surface the condition on the render event so a
module can re-assert. Until then a consumer must re-show after a composition (the live battery does, and logs why).

**D-60, EXTENDED `2026-12-15` (G2 — the graph HUD).** The same assembly path also loses the operator's SCROLL: with the graph tab
focused, `#stage.scrollTop` was set to 236 by `graph-hud.scrollIntoView()` (HUD at y=556, `elementFromPoint` → `graph-hud`); after one
apply that re-mints the page the page's height collapses 664 → 34 px, the HUD stands at y=1197 under the app root and `#stage.scrollTop`
reads **0** (a further `graph_show` restores the page — D-60's own recovery). This is why the graph view's HUD is anchored **TOP-RIGHT**:
a bottom-anchored overlay measured `top 792 / bottom 828` against `innerHeight 720` at scrollTop 0 (bar centre (642,810) →
`elementFromPoint` **null**), i.e. the operator could not see the slider on boot without a scroll the assembly path can take away; the
top-right box is `top 324 / bottom 360` and its bar hit-tests to `graph-zoom-bar` with no scrolling. **Ask:** unchanged from D-60
(resolve the stage target at apply time / refuse by name), plus: preserve the containing zone's `scrollTop` across an apply that
replaces a page's forest. Until then the live battery re-scrolls the HUD into view before each probe (a no-op with the top-right box).

**D-63, EXTENDED `2026-12-15` (W2 — second witness).** On the pre-W2 build, `stage_set` with an HTML payload left the assembled page
carrying `<div id="editor-html-surface" contenteditable="true">` with an **EMPTY body** across an 8×14 poll (~34 s): the module's paint
HAD run and was discarded by the composition, and nothing re-delivered it. W2's fix is W1's recipe applied in the html module —
page-scoped wire ids, an authored-in-page fallback, ONE bounded 150 ms re-settle, a drift-only paint measured against the DOM.

**D-66 / D-67 / D-68 — figures updated `2026-12-15` (U7b), RE-MEASURED on the assembled app `2026-12-15` (the blind re-run), then
CLOSED for D-66/D-67 `2026-12-17` (A1, `provident-electron@0.1.11`).** The composed pane set is now **10 panes across four modules**
(shell 2: `pane-search`, `pane-settings`; corpus 3; template 1; gnosis 4) instead of **13** (the shell declared 5 after U7a: 5 + 3 + 1 +
4), plus the host's top-zone `pane-menus` — **11 pane elements in the assembled DOM** across 5 zones.
**The `2026-12-15` reading (the defect's illustration), measured 980×720:** `top`: `pane-menus`; `left`: `pane-corpus-crosslinks`,
`pane-corpus-doc-nav`; `right`: `pane-gnosis-engine-documents`, `-query`, `-status`, `-wikis`, `pane-search`, `pane-settings`,
`pane-template-editor`; `bottom`: `pane-corpus-history` — **the settings pane stood 6th of 7 in the right rail** (y 690 in a 456 px
viewport, rail `scrollHeight - clientHeight = 244`, and bringing it into view cost the rail's whole 244 px), every right-rail pane minted
at the family's **100 px** (body 72), and the settings group was compacted to 0.7rem to fit that box.
**The `2026-12-17` reading (A1, after the declarations, measured on the same 980×720 window):** `right`: `pane-settings` (y 190, **160 px**,
body 132), `pane-search`, then the gnosis four and the template pane — the settings pane stands FIRST at the rail's `scrollTop 0`, the
group is authored at **0.8rem** and measures 118 px wholly inside the body's first viewport, and a real press on
`settings-stage-mode-html` reaches the control with the rail at **0** and flips the surface. The rail still scrolls the six panes below it
(`scrollHeight - clientHeight = 304`), and every pane that declares no figure still mints at 100 px — the change is two declarations, not a
record rewrite. **D-68** (a `dispatch` racing the id mirror) is unchanged. The figures are the live batteries' (`verify:rich`'s S1 block
carries the log lines; `verify`'s A1 block carries the declaration/record/order rows).

## D-66 — **CLOSED `2026-12-17` (A1); the entry kept below is the historical record — the closure row is in the CLOSED block after D-70.** MED (module contract / pane declaration): `PaneDeclaration.width`/`height` is documented as the creation default and is NOT applied


**STATUS `2026-12-17` — CLOSED: ANSWERED IN THE PUBLISHED PACKAGE (`provident-electron@0.1.11`) AND ADOPTED HERE (A1).** `0.1.11` is
`latest` (published `2026-12-17`); its `dist/types/types.d.ts` **line 514** carries `readonly order?: number`, and the packaged `dist` is
**byte-identical** to the foundation tree at **`7d68d83`** (`CH-299`; `diff -r` clean, tarball shasum
`033631ac08ea8269debd633aa0affe36a7ad298b`, 20 files / 7,435,462 B unpacked). `astrographer-shell` now DECLARES `height: 160` on
`pane-settings` and the mint writes it: measured live at 980×720, the pane's `clientHeight` is **160** (was 100), the body 132 (was 72), and
the settings group (authored at 0.8rem, 118 px) stands wholly inside the body's first viewport at `bodyScrollTop 0`. The stored figure
stays the operator's: the record is read, never rewritten. Rows: `verify`'s A1 declaration/record rows, `verify:rich`'s
"the pane's measured clientHeight IS the declared figure (not the family's 100)".

**STATUS `2026-12-15` — ANSWERED in the foundation's `0.1.10` TREE (`D-561`), PREPARED NOT PUBLISHED (superseded by the closure above).**
The pane mint applies the declared `width`/`height` and writes the declared `order` as the record's creation `index`; the operator's later
record wins. The tree's own record says so verbatim (`strata/records/fr21-pane-order-size.md`: *"LANDED (tree at `0.1.10`, prepared not
published)"*), so the DEPLOYED published package still behaves as the row below describes — re-measured `2026-12-15` (post-U7b): every
right-rail pane mints at **100 px**, the settings pane's declared `height: 240` included. *(The published `0.1.10` was `7863a53`, five hours
before `1f4ba19`; `0.1.11` is the release that carries `CH-297`.)*

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.10` (S1), NOT patched.** The type says of `width`/`height`: *"The axis
defaults, used ONLY by a creation with no stored record"*. Measured on a fresh profile: `astrographer-shell` declared `height: 240` on
`pane-settings`; the created record is the foundation's **100 px** (`body 72`, `scrollHeight 814`), identical to every other pane. A
module therefore cannot size its own pane, and a pane whose content is taller than 100 px is a scrollport with ~8× overflow from birth.
**Ask (one of):** apply the declared figure at creation; or state in the guide that a pane's figure is the operator's record only; or
project the figure a declaration asked for so the gap is visible.

## D-67 — **CLOSED `2026-12-17` (A1); the entry kept below is the historical record — the closure row is in the CLOSED block after D-70.** MED (module contract / pane order): no declaration states a pane's PLACE in its zone, and a zone composes in activation order


**STATUS `2026-12-17` — CLOSED: ANSWERED IN THE PUBLISHED PACKAGE (`provident-electron@0.1.11`) AND ADOPTED HERE (A1).** The same release
and the same artifact evidence as D-66 above (`types.d.ts:514`, `dist` byte-identical to `7d68d83`, tarball shasum
`033631ac08ea8269debd633aa0affe36a7ad298b`). `astrographer-shell` DECLARES `order: 0` on `pane-settings` and `order: 1` on `pane-search`;
the mint writes them as the record's creation `index` and the composed rail is `pane-settings`, `pane-search`, the gnosis four, the
template pane. **The evidence that matters:** a REAL press on `settings-stage-mode-html` reaches the control **with the rail at
`scrollTop 0`** and flips the stage's surface — before this, the reach cost the rail's whole **244 px** (the pane stood 6th of 7 at y 690).
The stored `index` remains the operator's (a drag rewrites it and wins); nothing here rewrites a record. Rows: `verify`'s A1
declaration/record/composed-order rows, `verify:rich`'s "the rail stands at scrollTop 0 and the settings pane is FIRST in it and WHOLLY in
view" and "… WITH THE RAIL AT scrollTop 0".

**STATUS `2026-12-15` — ANSWERED in the foundation's `0.1.10` TREE (`D-561`), PREPARED NOT PUBLISHED (superseded by the closure above).**
The pane mint applies the declared `width`/`height` and writes the declared `order` as the record's creation `index`; the operator's later
record wins — in the tree only (see D-66's status line). The DEPLOYED package still composes in activation order; re-measured `2026-12-15`
(post-U7b) the order is unchanged (the figures note above carries the measurement).

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.10` (S1), NOT patched.** Measured on 980×720: the right rail composes
`pane-gnosis-engine-documents`, `-query`, `-status`, `-wikis`, `pane-search`, `pane-settings`, `pane-template-editor` at y =
190/290/390/490/590/690/790 inside a 456 px viewport — **activation order**, not declaration intent — so the settings pane stands 6th of
7, ~244 px below the fold (the rail's clamped max scroll). `PaneDeclaration` has `zone/width/height/head/body/constraints/listeners` and
**no `order`**; the record's `index` is reachable only through the operator's own drag. A module that must be reachable at the top of a
zone cannot say so. **Ask (one of):** add a declaration-level `order` (validated per zone); or sort a zone by declaration order across
modules; or document that zone order IS the activation order and a pane's place is the operator's.

## D-68 — **ANSWERED BY SHAPE 3 `2026-12-17` (P21; `provident-electron@0.2.1` documents the retry)** — LOW/MED (dispatch / id resolution): `provident.dispatch` answers `unresolved target` for an id `list_targets` reports `inTree`

**STATUS `2026-12-17` (P21) — DOCUMENTED, NOT RESOLVED; our retry is now the release's stated obligation.** `CH-319` takes the
ask's third shape: `docs/guides/modules.md` now says *"A dispatch can race a page re-mint; RETRY it … Poll the dispatch by `cssId`
with a small bounded retry, exactly as you await a write's receipt — it is the consumer's obligation, stated here rather than
discovered"*. Nothing in the resolution changed. Measured on our app (`npm run verify:release`): *`provident.dispatch` resolves an
id `list_targets` reports IN-TREE, six times running* (6/6), and *an unresolvable id still answers the SAME named failure
(`unresolved target`)* — the failure is an MCP **tool error result** (`isError:true`, text `unresolved target: {…}`), which is
what our `dispatchRow` retry keys on. The workaround (`scripts/verify.mjs`'s bounded retry) **stays**: it is the documented
obligation, not a bandage anymore.

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.10` (S1), NOT patched.** During a suite run a dispatch of an authored
stage-page button threw `tool error: unresolved target: {"kind":"cssId","cssId":"stage-mode-control"}` while the immediately preceding
`list_targets` listed that id `state:"in-tree"`; a fresh boot dispatched the same id 6/6 times with no failure. So resolution races the
mirror: `resolveTarget → nodeByCssId` misses the id for a beat after a page re-mint (D-60/D-63's class — mirror and renderer briefly
disagree). **Ask (one of):** resolve against the RENDERER at dispatch time (as the paint paths do); or answer `render-target-stale` with
the reason instead of throwing; or document the retry obligation ("poll a dispatch by cssId, as you poll a write").

## D-69 — **FIXED `2026-12-17` (P21; `provident-electron@0.2.1`, `CH-319`)** — LOW/MED (render surface / mount parent): `render.mount(parentId, …)` accepts ONLY the pane's declared body id

**STATUS `2026-12-17` (P21) — FIXED AND ADOPTED; the single-mountable-parent workaround is GONE.** `Runtime.containsNode(ancestor,
target)` (direction: is `target` a live node at or beneath `ancestor`?) joins `renderer.ts`'s `ownership.ownsNode`, so a module's
`render.mount` may address an **authored descendant of its own pane body**. Our adoption: `PaneSpec` gained an optional `list`
(authored children of the DECLARED body), the settings pane authors `settings-pane-status-group` inside `settings-list`, and every
settings status paint mounts into the group instead of the body. **Rows (`npm run verify:release`):** *`render.mount` accepted an
AUTHORED DESCENDANT of the pane body (the status row lands inside `#settings-pane-status-group`)* and *and the authored group stands
inside the pane's DECLARED body* — both read the DOM ancestry (`#settings-pane-status` → `#settings-pane-status-group` →
`#settings-list`), not the mount's own answer, which says `accepted` in both worlds. A refusal is a value, so a refused mount is
logged by name (`app.log('render', 'mount refused: …')`) instead of leaving an empty box. **A retry lesson, measured:** re-running
a refused mount with the CAPTURED forest landed **stale** text (the boot seed's retry overwrote the record's paint, reding
`verify:template`'s third-boot row); the retry now re-runs the PAINT, which re-reads the model at its own turn.

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.10` (S1), NOT patched.** `ownership.ownsNode(module, nodeId)` answers true
only for `declaration.pane.body`, a runtime stage row id, or a stage page; an authored CHILD of the pane body (a module's own group
container beside its static controls) is refused `render-target-unknown`, and the mount answers `accepted` on the remembered intent while
nothing lands (no `render-refused` line, the container stays empty — measured with `settings-stage-mode-group`). A module that wants a
painted sub-group beside a scrollport's static controls must paint its authored nodes one property at a time. **Ask (one of):** accept an
authored descendant of the module's own pane body as a mount parent; or answer the intent's refusal synchronously; or say in the guide that
a pane has exactly ONE mountable parent.

## D-64 — LOW (docs): the D-560 record promises "the pane keeps its internal scroll", but a COLLAPSED zone hides every pane's body

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.10` (and 0.1.9), NOT patched (foundation-owned; a documentation gap).** The
record (`strata/records/right-sidebar-pane-growth.md`) titles CH-296 *"The rail's collapse control overlays; a manually shrunk pane still
scrolls"* and its second section says *"the pane keeps its internal scroll"*. In the assembled app a COLLAPSED zone writes
`collapsed="true"` on every pane it holds and the foundation sheet's `:has(> .pane-head)[collapsed="true"] > :not(.pane-head) {
display: none; }` hides the pane's body: measured on 980×720, the left zone's `doc-nav` body goes `clientWidth 105 → 0`,
`clientHeight 72 → 0`, `display:none`, `scrollTop` frozen at 0 — on BOTH releases. The claim holds only for the OPERATOR's own shrink
(`['panes', <pane>, 'height'] = 60` → body 32, `scrollHeight 339`, body scrolls 0 → 30 while the zone stays at 0), which is what `RS-4`
pins. **Ask:** say "a pane the operator shrinks keeps its internal scroll; a collapsed zone's panes keep only their rotated heads", so
the two behaviours are not read as one.

## D-65 — **FIXED `2026-12-18` (P30; `provident-electron@0.3.0`)** — MED (packaging / docs): the published package shipped NO `docs/` — the guides a consumer is told to read existed only in the source tree

**STATUS `2026-12-18` (P30) — FIXED: THE GUIDES ARE IN THE TARBALL, AND THE CITATION IS NOW AN IN-ARTIFACT ONE.** The installed
`node_modules/provident-electron/docs/guides/` carries `modules.md` (55,637 B), `auth.md` (6,300 B) and `forking.md`
(105,526 B) — 167,463 B of operator guide — and `package.json.files` is `["dist","docs/guides","README.md","LICENSE"]`, so the
scope is DECLARED. **What stays source-only by design:** `docs/L1`, `docs/L2`, `docs/L3` and `docs/specs` — the release check
forbids them and the installed package carries no such directory (asserted). Every guide citation in the ACTIVE trackers now
resolves inside the artifact; the design-scope citations (`docs/specs/*.md`, `docs/FORKER.md`, `docs/decisions.md`) remain
SOURCE-TREE pointers by necessity and are read as such. **Rows: `verify:paths` 19 → 24** ⟨CORRECTED `2026-12-18` (blind doc review): the battery reads **24**, not the 25 filed
here — the five additions are the three guides exist and are non-empty; `files` declares the guide scope and no design scope;
the design scopes are ABSENT from the artifact; every guide an active tracker cites resolves in the installed package; and the
D-65 row names the installed path. `19 + 5 = 24`, measured twice on this box; the as-filed "25 (+6)" was an arithmetic slip,
kept here beside its correction (`RCA-8(c)`).⟩ **RED on `0.2.1`:** 3 of the
6 red (no `docs/` in the package, no `docs/guides` in `files`, `forking.md` unresolvable); the scope row passed vacuously
there (a package with no `docs/` carries no design scope either) and the citation-form row was green on arrival.


**STATUS `2026-12-17` (P21) — RE-MEASURED on `provident-electron@0.2.1`: STILL OPEN, NOT FIXED.** The release's
`package.json.files` is still **`["dist","README.md","LICENSE"]`**, and the published tarball is **21 files** (the source, test and
doc trees absent) — so `docs/guides/auth.md` and the `docs/guides/modules.md` paragraphs 0.2.1 relies on (the resolved-refusal rule,
the mount parent, the dispatch retry) exist only in the source tree. Every "the guide says" citation in this pass is therefore a
SOURCE-TREE citation (`../Provident-Electron/docs/`), never an in-artifact one. Left OPEN deliberately.

**STATUS `2026-12-15` — OBSERVED on the published `provident-electron@0.1.10` tarball.** `node_modules/provident-electron/` contains
`dist/`, `LICENSE`, `package.json`, `README.md` and nothing else: **no `docs/`** — no `guides/modules.md`, no `guides/*`, no `L1`/`L2`/`L3`
spec layers — although the source tree carries them (`../Provident-Electron/docs/{guides,L1,L2,L3}`) and this repo's own agent briefings
have repeatedly pointed at `node_modules/provident-electron/docs/guides/modules.md` as the authoritative guide for authored nodes,
handlers, events and `requests`. Consequence: a consumer that installs the package (the sanctioned way — the tree is read-only) has no
in-artifact contract to read; agents and humans must know to go find the source tree, and a downstream repo can silently drift from the
guide it thinks it is following (measured twice in this repo's passes, where a sub-agent's "read the guide" step had to fall back to
`dist/renderer/renderer.js` and a dist diff). **Ask (one of):** publish `docs/` in the tarball (or a `docs/` subset named in
`package.json.files`); or add the guide's path to `README.md` with the version it corresponds to; or state in `README.md` that the
contract lives in the source repo and name the tag.

**D-60, EXTENDED `2026-12-15` (W2 — a NON-DESTRUCTIVE re-assert).** The editor battery must repair an emptied page WITHOUT rewriting
the document (a `stage_set` would clobber the operator's edits). `stage_show {page:'document'}` does exactly that: it re-opens the
stage's CURRENT model and repaints, so a composition's empty page is restored with the edits intact.

## D-62 — LOW/MED (render surface / form controls): an authored `content` on a `<textarea>` is in the SSR twin and NOT in the renderer's DOM, and a `.value` write is invisible to both reads

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.9` (W1).** The stage authors `<textarea id="editor-md-source">` with
`content: doc.text`. `provident.get_rendered_html` answers `<textarea …></textarea>` (no text child) in `renderedHtml` while `ssrHtml`
answers `<textarea …>## a heading\n\nthe body line</textarea>` — the two reads DISAGREE on a form control's content — and neither shows
the module's painted `.value` (a property, not a serialization). Consequence: a `list_targets`-authored textarea's content is observable
only over CDP, so a node-suite row cannot assert "the textarea holds the source" (the live battery does). **Ask (one of):** apply
`content` to a textarea as its text child on both realms; or refuse/normalize it; or state in `docs/guides/modules.md` that a form
control's value is in no agent read.

**D-62, EXTENDED `2026-12-15` (W2 — the second source arm).** The same holds for `<textarea id="editor-html-source">`:
`get_rendered_html` answers `<textarea …></textarea>` in `renderedHtml` and `<textarea …>escaped html</textarea>` in `ssrHtml`, and
neither shows the module's painted `.value`. So the node suite asserts only the authored row and its `display`, and the LIVE battery
asserts `sourceValue === editor_html_read.html`. Ask unchanged.

**D-54, EXTENDED `2026-12-15` (W2 — the third authored arm's cost).** The html read arm and its sheet add **6,777 B** of `ssrHtml` and
**14,135 B** of payload on the unit's screen (`766,360 → 780,495`, `ssrHtml` `632,770 → 644,865`). The never-purged buffer grows with
AUTHORED NODES, not with paint turns — the read arm repaints on drift only.

## D-63 — **CLOSED `2026-12-18` (P30; `provident-electron@0.3.0`)** — MED (render surface / composition): a composition that follows a stage apply RE-MINTS the page's nodes and tells the owning module nothing, so the owner's paint is silently discarded

**STATUS `2026-12-18` (P30) — CLOSED: THE CONSUMER'S TIMER IS DELETED AND THE FOUR ROWS THAT REQUIRED IT ARE GREEN WITHOUT IT.**
`0.3.0` hands the descriptor to the **AUTHORING module** (`emitRenderEvent`'s `ownerOverride`), keys it on the applied space's
**TARGET** (`descriptorFor` -> `nodeId === pageId`, with the page's candidates narrowed to the author's own declared key first —
the `doc-current`/`document`/`stage-runtime` holders no longer answer it), and carries the applied **`revision`**.
`provident-stage` therefore settles on the descriptor instead of on a timer: the synchronous `settleSurfaces(0)` and the
**150 ms re-settle are DELETED** from `paintDocument`, and the `stage-rendered` arm accepts `nodeId === pageId` with
`revision === the paint's authored revision` (a composition event carries none, and is HELD while an apply of ours is
outstanding — settling then would read the outgoing layer, which was the defect). **Rows, `npm run verify:release` 41 -> 44:**
*P30-B1* every paint's first DELIVERED set follows a `stage-rendered` for its own page carrying that paint's revision;
*P30-B2* the descriptor carries the applied revision and is addressed to the page; *P30-B3* a composition descriptor that arrives
while a paint's apply is OUTSTANDING is HELD (`settle false`). **RED on `0.2.1`** (measured with the same three rows): 7 paints,
**0** with an accepted descriptor before the first settle; `hasRevision` false on **every** descriptor (`revision: null` in the
row), and 18 of 29 deliveries carried ids that were dead a turn later. **And the four rows the timer was kept for — `verify:rich`
`W1 toggling back`, `W2 toggling back`, `W2 <script>`, `W2 the rendered arm and the model AGREE` — read PASS with the timer
deleted** (`{"display":"block","h2":true,"strong":2,…}`, `{"display":"block","html":"<h2>from the html source arm</h2>…"}`, …);
they read FAIL under `0.2.1` with the timer deleted (T1's measurement: 197 PASS / 4 FAIL, the four listed verbatim in
`/tmp/opencode/T1-measurement-report.md` §1).


**STATUS `2026-12-17` (P21) — THE MISSING SIGNAL IS SUPPLIED; THE CONSUMER'S TIMER STAYS. MEASURED, both halves.** 0.2.1's
`CH-319` adds `src/renderer/render-descriptor.ts`: the sink now resolves a DECLARED stage page from `heldStages` in BOTH spellings
(`stage` and `stage:<page>`) and emits the descriptor to the template's own owner only (`ownsNode`/`templateOwnerOf` unchanged as
the gate). Measured on our app (`npm run verify:release`, row *FR-23 §1: a DECLARED stage page's apply emits `stage-rendered`
(`template stage-doc` — 0 events under 0.1.x)*): **2 events on one document open, 0 before it** — read from the RENDERER console,
which is where a module client's `ctx.log` lands (a stderr grep measures nothing: see `D-89`). `provident-stage`'s `stage-rendered`
subscription therefore fires for the declared page and re-settles on the event. **BUT the descriptor does not let the 150 ms
re-settle be removed**: with that timer deleted the same tree red `verify`'s **W1/W2** rows (`editor-md-surface` display:block,
**no text**) — the SURFACE TOGGLE's own apply resolves its handles before the after-turn they stand in, and no descriptor signals
the editor's paint. So the timer is kept, with that measurement in its comment, and this entry is PARTIAL: *the composition re-mint
is signalled; the toggle's after-turn is not.*

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.9` (W1; the sibling of D-60 and the sharp end of D-56).** After
`stage_set` the stage authors its page and resolves page-scoped wire ids, then the host's tab composition lands and REPLACES the page's
nodes: measured `receipt.surfaces.markdown = node-57336` while the DOM's surface carried `data-node-id="node-57403"`, the surface
EMPTY (its authored `content: ''`), and every receipt in the window one generation behind. `ctx.node(...)` answers a handle that was
right when it resolved and is dead a frame later; nothing tells the owner to re-resolve, and the module painted nothing with no
refusal anywhere (the SSR twin still nested correctly — renderer-only failure). **Reproduction:** boot; `stage_mode {mode:'markdown'}`;
`stage_set`; compare `stage_read.receipt.surfaces.markdown` with the live DOM's `data-node-id` on `#editor-md-surface`. **Suspected
cause:** the composition's mint destroys and re-creates the page's forest without emitting `stage-rendered` for a DECLARED stage page
(`emitRenderEvent('stage', …)` only runs for the `stage:<pageId>` runtime-row arm and the legacy `space === 'stage'` arm), so a declared
page's apply has NO descriptor at all — 0 `stage-rendered` events observed across a full suite run. **Ask (one of):** emit the
`stage-rendered` descriptor for a DECLARED stage page's apply (the documented anchor, and D-56's missing readiness signal); or make
`ctx.node(...)` re-resolve at paint time; or refuse/name a handle whose node was destroyed (`render-target-stale`). Until then a
consumer must re-settle after a composition and resolve by authored id INSIDE the page, never by `getElementById`.

## D-79 — FIXED `2026-12-16` (replica; `astrographer-corpus` 1.4.0) — (HOST-SIDE, cascades record): `persistCascades` NEVER LANDS — a durable FAMILY root written through the ADDRESS door throws a refusal nobody sees

**STATUS `2026-12-16` — OBSERVED (C3's gate), NOT fixed.** Every `cascade_create` logs `module:astrographer-corpus: cascades record write
threw: [object Object]` — **8× in one `verify` run**, and the same in Slice 0's own rows. `ctx.store.write(['cascades'], 'file', record)`
answers a **refusal object** (the module treats a durable *family* root as an address write; the store's address door refuses it and `writer.act`
rethrows), and `persistCascades` swallows the throw. **Consequence:** bundles are activation-local, so `cascade_get` after a relaunch answers
`cascade-unknown`, `cascade-stale`'s cross-session half is unreachable, and `durable: true` on that family is **aspirational**. C3's
`engineState`/`engineReason` are recorded in the same record and inherit the gap. The unit harness cannot see it (its fake store answers
receipts). **Fix shape (one host-side unit):** write the family through the framework's family/data surface (owner-only), have
`persistCascades` answer a receipt, and surface it in `rag_health.lastWrite`-style evidence; add a row that reads the bundle back **after a
relaunch**. **Second option, if the framework has no family write door:** declare bundles activation-local in both the contract and the answer
(`durable:false`, `cascade_get` naming `activation-unknown`), and drop the claim rather than keep a silent one.

**D-79 STATUS `2026-12-16` — FIXED (replica). THE FILED CAUSE WAS HALF RIGHT, and the measurement corrects it:** the refusal is **not** a
family-root/address refusal (the store's `writeScope` admits a declared family root) — it is **`ValueRefusedAtBoundary`**: *"'null' is not a
value the JavaScript crossing admits … the value at member 'bundles'/'cs-1'/'preImages' … is null"*, and every OPEN bundle carries
`preImages: null`. Proved counterfactually against a live profile store: a null-free object at the same address **commits**; a JSON **string**
leaf at a root also lands (which is how the journal works); a family root cannot be *read* with the literal door at all
(`AddressNotFound`/`ReadTargetBranch`). **The record's durable home is now the module's own storage record `cascades.json`** (beside
`corpus.json`, through `ctx.storage('corpus')`, the F1 awaited-receipt corridor, main-readable at activation, absence answered as empty text
rather than a throw). A refused record write answers **`cascade-record-failed`** + `hostReason` on the tool that caused it (and `recordWrite`
on commit/rollback) with the bundle kept in memory — no swallow, no `[object Object]`. The `cascades` family is **reduced** (no `durable`): it
is the agent's read-only boundary + the record's seed shape. `cascade_list` marks a foreign-epoch bundle `stale:true` while `cascade_rollback`
still refuses `cascade-stale`. Measured: two-boot relaunch reads the committed bundle back (`status:'answered', state:'committed'`, same
`commitRevision:3`), `cascade-persist` **10/10**, corpus-unit **84/84** (20 new), `verify` **820/820**; no run logs `cascades record write
threw`.

## D-80 — **BOTH HALVES ANSWERED `2026-12-18` (the printable rethrow since `0.1.12`, the `null` rule in the shipped guide)** — MED (PACKAGE, diagnostics): the store crossing's refusal is UNPRINTABLE, and a JSON record with a `null` member cannot be written as a value

**STATUS `2026-12-18` (blind doc review) — ANSWERED, each half by the artefact it was filed against.** (a) **Printable:** the
crossing now rethrows a non-`Error` refusal as an `Error` naming the status, the message and the address, with the original on
`.refusal`/`.cause` — the deployed `runtime/main/main.mjs` carries the `.refusal =` construction, and
`docs/guides/modules.md` §4.1 states it (*"since `0.1.12` … so `'… threw: ' + error` reads"*). (b) **The `null` rule** is a
DOCUMENTED CONTRACT, not a defect: the same section states *"A store VALUE is a string, a boolean, a finite number, a plain
object or an array — never `null`"* with the JSON-string-leaf route (`D-565`, `D-80`). What remains is the module's own log
style: a refusal returned as a VALUE is still a plain object by design (log `answer.reason`, do not concatenate it), so the
corpus's `[object Object]` line is the module's to fix, not the package's.

**STATUS `2026-12-17` (P21) — UNCHANGED by `0.2.1` (measured).** The store crossing still refuses with a plain object: the
renderer console on our app carries `astrographer-corpus: corpus-view constraint refused: [object Object]` on every boot, so D-79's
class of invisible cause is still printable only as `[object Object]`. No 0.2.1 commit touches the crossing.

**STATUS `2026-12-16` — OBSERVED (`provident-electron@0.1.10` / `provident-storeroom`, while fixing D-79).** The JavaScript crossing throws a
plain object (`{status, message, log, address}`), so a host that logs `'… threw: ' + error` prints **`[object Object]`** — D-79 survived a whole
unit behind that one string, and its own defect entry recorded the wrong cause because of it. Second half: the crossing's value vocabulary
("strings, booleans, finite numbers, plain objects and arrays") **admits no `null`**, so a record whose shape legitimately holds a null (an open
bundle's `preImages`) cannot be written as a value **or** an address — only a JSON **string leaf** lands. **Ask (one of):** make the JS arm's
refusal renderable (`toString`/`Error`-like) so a log line names the member and the status; and state in `docs/guides/modules.md` that a
nullable JSON record cannot be a store VALUE and that a string leaf is the route (the same wall awaits any module with a nullable record shape).

## D-77 — FIXED `2026-12-16` (replica: the boot open is READ-DRIVEN; the stage's settle is a watch) — (HOST-SIDE, boot open / boot timing)

**STATUS `2026-12-16` — OBSERVED (C1b's gate), proven independent of that unit by an A/B run.** With the persisted workspace record landing at
**≥6.5 s** (D-61's realm-port window; measured 6,512 ms) the shell's bounded boot-open poll misses it and `stage-doc` stays `display:none` for
the rest of the poll, so two rows read `pageDisplay:none, h:0`. An A/B with the PRE-C1b module rebuilt and redeployed is red on the same row;
record landings at 4.4–4.9 s give 156/156 twice. **Ask:** await the workspace read in the boot open instead of polling a fixed budget, or let
the battery write its record earlier (the rows are correct; their readiness is not). D-61/D-70's class.

**D-77 STATUS `2026-12-16` — FIXED, and the filed diagnosis named only one of two gates.** **(1) The budget:** `scheduleBootOpen` /
`bootOpenAttempt` was a 300 ms × 100 wall-clock poll whose expiry was **terminal**, so a `workspace` record landing after it was never opened,
and the give-up was **silent** when the record named nothing. It is now re-armed by the **completion of the three reads it depends on** — the
corpus event (the mirror `docById` answers from; the authored seed is never opened), the workspace record's read (boot **and** the store
listener's re-read), and the session record's read (whose `current` outranks `defaultDocumentId`) — with **both records settled** before
anything opens. The timer is the **slow path only** (a read that never answers; a named id the corpus has not delivered), bounded at 30 s; its
give-up **names** the reason, stops the timers, and is **revived by a later read completion** — so a record landing after the conclusion still
opens. **(2) The visibility half (`pageDisplay:none, h:0`) was the host's own landing settle**, not the boot open: `provident-stage`'s
`settlePageFocus` stopped at the FIRST sighting, while the foundation settles its landing row **~2.3 s after the modules load** (measured
10.5–11.1 s wall clock in every boot) — a document opened *before* that settle had its page hidden afterwards with nothing left to re-focus it.
It is now a bounded **watch** (7 checks ≈ 4.9 s) that re-focuses only when the page is off screen **and only while its own row is still the
active tab**. **Evidence:** `verify:boot-open-unit` **19/19** (12 RED on the old gate), `verify:boot-open` **9/9** (2 were red), and the two
U7a boot rows green in `verify:rich` with a record landing at **10,354 ms**.

## D-82 — FIXED `2026-12-16` (R1) — LOW (HOST-SIDE, `astrographer-corpus`): the `set_doc_meta` folder-move row flakes against the shell's coalesced content save

**STATUS `2026-12-16` — OBSERVED (E1a's gate and earlier passes), NOT patched.** `verify` intermittently loses one corpus-write row —
`set_doc_meta moves a document between folders` (E1a) or `rag_replace_in_corpus rewrites the corpus` (C2-lite) — and both re-run green with no
code change. The competing write was measured **1 ms** old and the `corpus-busy` gate answered correctly, so the gate is doing its job; the
contention is between an AGENT mutation and the SHELL's coalesced trailing content save (the only asynchronous corpus writer). **Fix shape
(host-side):** shorten the shell's coalescing window, or have the corpus gate **retry a `corpus-busy` write once** before refusing. Recorded
because two handovers named it and `DEFECTS.md` carried no row.

**D-82 EXTENDED `2026-12-16` (P1) — it reproduces DETERMINISTICALLY on a fresh profile, and the third row is `create_document`.** With no
profile, `verify` died at check 183 with `TypeError … reading 'id'` (`verify.mjs:634`) because the gate refused the agent's create:
`corpus gate: corpus-busy on create_document — the write started by edit_set_content has been pending 1ms`. That `edit_set_content` is the
SHELL's coalesced trailing save (`scheduleContentSave`, 250 ms, emits `module:astrographer-shell.save` → the corpus's `app.call`), which the
boot-open paint schedules and every `corpus-changed` repaint re-schedules. Measured 2 of 7 runs red at ~183, the other 5 green at 832;
`verify.mjs` and the corpus module are byte-identical to the demo's, so it is **inherited**. **Fix shape (one unit):** the corpus gate
**retries a `corpus-busy` write once** (a short backoff) before refusing, and the battery tolerates a single refusal; optionally shorten the
shell's coalescing window.

**D-82 STATUS `2026-12-16` — FIXED in this repo (R1), regression-tested.** The gate now **retries a `corpus-busy` mutation
once after a short bounded backoff**: `BUSY_RETRY_MS = 60` in `modules/astrographer-corpus/index.ts` (the mutating wrapper's
`attemptMutation`). A healthy write is single-digit ms, so 60 ms is margin, not a wait; **the retry only happens when the
gate is busy**, so an uncontended mutation pays nothing. The **second look still refuses `corpus-busy`** — the retry is a
grace, never a disabled gate — and both looks are logged with the in-flight write's age (`… (retrying once in 60ms) …`,
`… (the second look still finds it — a stuck writer) …`), so a refusal is still attributable. `corpus-loading` is **not**
retried (a readiness gate is not transient). The cascade tools keep the immediate gate (this defect is the MUTATING
wrapper's; the unit battery pins the cascade's refusal unchanged, S0-a22).
**Rows (`npm run verify:corpus-unit`, 84 → 87).** Red first — the three new rows failed on the pre-fix artifact with the
defect's own numbers (`agent: {status:'refused', reason:'corpus-busy'}`, `ageMs:7`, `elapsedMs:0`, exactly ONE durable
write landed): **D-82-1** a mutation issued while a durable write is in flight (the harness holds the door open; the
receipt names the age) **lands**, and the retry is measured (`elapsed >= 50 ms`) — **D-82-2** two overlapping agent
mutations **both land** with one durable write each (the second waits out the backoff instead of being lost) —
**D-82-3** a **genuinely stuck writer** (the door never settles) still answers `corpus-busy` after the retry, with TWO
gate receipts and **no** landed bytes. Green: **87/87**.
**Fresh-profile proof (the arm that killed the battery).** `rm -rf profile && npm run check` → **exit 0**, 953 PASS
(preflight GREEN + paths 19 + typecheck clean + `verify` 832 + corpus-unit 87 + event 15); two further `rm -rf profile &&
npm run verify` runs: **832 green** and one **environmental** red (`realm-timeout` — the renderer did not answer the realm
crossing; this host was running unrelated Rust test binaries at 100–200 % CPU, load 4–8, and the same run never reached
check 183 — no `corpus-busy` in its log) . **Residual (recorded, not fixed):** the retry covers the GATE refusal; a
mutation whose handler is ASYNC can still meet `commitDurable`'s own busy check after the gate was clear (the existing
double gate), and that refusal is not retried — no shipped mutating tool in this app has an async handler except the two
file-dialog importers, which verify does not drive.

## D-83 — FIXED `2026-12-16` (R1) — LOW (HOST-SIDE, live battery): the cluster channel's timeout row starts its clock AFTER a 250 ms poll, so a loaded machine reads 2,831 ms against a `>= 2,900` floor

**STATUS `2026-12-16` — OBSERVED (P1 and earlier passes), NOT patched.** `verify.mjs:4735` asserts `silentElapsed >= 2_900` for the "no reply
inside ~3000 ms" arm, but `silentStarted` is taken **after** `waitRows` observed the request row (poll every 250 ms), so a ~170 ms observation
latency yields **2,831 ms** and a red row while the app behaved exactly as contracted (`engineState:'unavailable'`, `engineReason:'no-reply'`).
Seen at 2,785 / 2,823 / 2,831 ms across passes. **Fix shape:** start the clock before `mark()`/`showGraph()`, or lower the floor to ~2,500 ms
(the contract is "the consumer owns absence", not a millisecond budget).

**D-83 STATUS `2026-12-16` — FIXED in this repo (R1), regression-tested.** The clock now starts **BEFORE `mark()`/`showGraph()`** — the
floor is not lowered, it is measured from before the view was asked at all (`CLUSTER_ASK_TIMEOUT_MS = 3_000`, the view's own `ASK_TIMEOUT_MS`)
— and the row **also** measures the request→answer latency from the **request row's own `at`**, so the timeout's latency is asserted without a
poll in it: `silentElapsed >= 2,900` **and** `2,900 <= requestAtLatency <= 8,000` (the upper edge is a HANG guard, never a budget — a blocked
event loop fires a 3000 ms timer late). The retired clock's position is still computed, so the defect's arithmetic is measurable beside the
fix in every run (the row prints a `NOTE D-83` line with all three numbers). **Before/after, measured on the same fresh-profile boot
(`rm -rf profile && npm run check`):** the retired post-poll clock read **2,599 ms** (a RED row — the defect, live, in this environment) while
the fixed measurement read **5,846 ms** from before `mark()`/`showGraph()` and **3,157 ms** from the request row's own emission (the timeout's
latency proper). Other runs on this (loaded) host: 3,033 / 3,022 ms for the retired clock, 3,215 / 3,157 ms request-relative, 5,909 / 5,945 /
5,846 ms from before `mark()` — the last figure is why the upper edge must stay a hang guard rather than a tight budget (the observation step
alone cost ~2.7 s at load 4–8). **Rows:** the one timeout row (`verify` 832 unchanged) — no new row count, a stronger measurement.

## D-85 — LOW (FOUNDATION, the realm data port): a loaded boot's `provident.data.write` answers the value-shaped `realm-timeout`, so a transient timeout is indistinguishable from an authority refusal

**STATUS `2026-12-17` — OBSERVED during ER2's fresh-profile gate, NOT patched (foundation-owned).** One `rm -rf profile && npm run check`
run answered **`{"status":"refused","reason":"realm-timeout","message":"the renderer did not answer the realm request inside the bounded
wait, so the ask was abandoned as a value"}`** on `provident.data.write {path:['cascades'], value:…, tier:'file'}` (the row `Slice 0: an
agent write to the cascades family answers read-only`, which expects `reason:'read-only'`), and the same shape appeared twice on
`provident.data.write {path:['workspace'], …}` in `verify:template` (`the settings record accepts the three members` — while the NEXT row's
read-back carried all three members, so the write DID land). Both re-ran green immediately at ordinary load, and the same rows pass on the
pre-change tree. **Cause (cited):** the realm port's bounded wait is a hard **3000 ms**
(`provident-electron/dist/main/main.mjs:50462` `REALM_DATA_TIMEOUT_MS = 3e3`, used by `createRealmDataPort`/`createRealmViewPort`), and on
timeout it RESOLVES `refusal('realm-timeout')` (`:50481-50484`) — a refusal shaped exactly like a policy refusal. ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'REALM_DATA_TIMEOUT_MS'`): the constant is **`:55061`** (`var REALM_DATA_TIMEOUT_MS = 3e3;`), and the three ports that take it as their default are `createRealmDataPort` **`:55065`**, `createRealmViewPort` **`:55119`** and `createRealmTabsPort` **`:55160`**. **The 3000 ms bound itself is UNCHANGED** — so the whole D-107 argument below stands as filed; only the address moved.⟩ **Consequence:** a caller
(and a battery) cannot tell "the renderer was busy" from "this surface is read-only", so a loaded boot reads as a behaviour failure; this is
D-84's readiness class with a different mechanism, and it is the second half of the same cost. **Ask:** make the transient class
distinguishable — a distinct `status:'unavailable'` (or `reason:'realm-busy'` with `retryable:true`), and/or a bounded retry with a settle
in the door rather than a single 3 s shot. **Consumer-side:** nothing to fix here (this repo's rows are correct); a battery that sees
`realm-timeout` should treat it as load, and ER2's pass recorded it as a measured flake rather than a regression.

## D-84 — LOW (HOST-SIDE, live battery): the U6c/S1 settings-and-mode block reads the `workspace` record and the stage's state WITHOUT a settle, so a heavily loaded fresh boot fails 11 rows on readiness, not behavior

**STATUS `2026-12-16` — OBSERVED (R1's fresh-profile gate), NOT patched.** Three consecutive `rm -rf profile && npm run check` runs:
**exit 0 / 953 PASS** twice, and once **11 red rows** while this host ran unrelated Rust test binaries at 100–200 % CPU (load **8.7–11.2**;
the same window measured the cluster arm's observation step at ~2.9 s). Every failing row is in the U6c/S1 settings-and-mode block and every
detail names READINESS, not a wrong answer: `provident.data.read {path:['workspace']}` answered **no record** where the rows expect
`{topK, defaultDocumentId, stageMode}` (`settingBefore:null, settingAfter:null, record:null, {}`), and the two stage rows read the PREVIOUS
stage state (`a hostile runtime id is refused…` answered `status:'accepted'` with the prior `runtimePages:['stage-runtime-u3-runtime']`;
`the U6c fixture document is open…` carried the previous `receipt:'../evil'`). **The record existed later in the SAME run** — the row
`every mode write CARRIED the record's other members` read `after:{topK:3, defaultDocumentId:'workflow', stageMode:'rich'}` — so it is the
boot's own record write landing after those rows started (the D-77/D-81 class: the rows are correct, their readiness is not). **Ask:** a
bounded settle (like `waitFor`) for `provident.data.read(['workspace'])` at the top of that block and for the stage's adopted state before
its two rows — or a documented "a fresh profile may need one settling boot" rule, which is exactly what the 136th update claimed
`README.md` said (it did not; R1's measured rule is that the fresh-profile `check` PASSES at ordinary load, so no tolerance was added to the
gate).

## D-81 — **FIXED `2026-12-18` (P30; `provident-electron@0.3.0`)** — MED (FOUNDATION, stage landing settle): the layout drive wrote `display` once per ROW, so an INACTIVE sibling row hid a page whose own row was the active tab

**STATUS `2026-12-18` (P30) — FIXED: THE DRIVE IS PER PAGE, AND THE CONSUMER'S `settlePageFocus` WATCH IS DELETED.** `0.3.0`'s
`pageActivesOf(rows)` groups the record by `target` (`block` iff ANY row targeting the page is active) and `driveLayoutRegions`
writes ONE display per page instead of one per row — so the last-row-wins collision (`doc-current`, `document`, `stage-doc`,
`stage-runtime` all target `stage-doc`) cannot hide a page any more. `provident-stage`'s bounded **`settlePageFocus` watch
(7 checks, ~4.9 s) is DELETED**, with the comment that carried its measurement. **Rows, `npm run verify:display` 7 -> 10:**
*P30-C1* the tabs record drives `stage-doc` from several rows and the LAST of them is INACTIVE; *P30-C2* every idle layout paint
(three driven resizes) leaves the page ON SCREEN; *P30-C3* the same paints still HIDE the page no row shows as active (the
negative control — the rule is not 'always block'); *P30-C4* the paint wrote display and moved no row. **RED on `0.2.1`:**
`P30-C2` — the FIRST driven paint left the page `display:none` with `rects 0` while `stage-doc*` was the active row
(`[{"width":1000,"painted":true,"page":"display: none;","rects":0},{"display":"block"},{"display":"block"}]`), and the
module's watch was the only thing that ever put it back (measured: 2 `settle-page-focus` lines in a 12 s idle boot). The boot
rows that used the re-focus (`verify:rich` W1's round trip, `verify:boot-open`, `verify:panes`, `verify:template`'s three boots)
are green with the watch gone.


**STATUS `2026-12-17` (P21) — UNCHANGED by `0.2.1` (measured).** Nothing in `CH-318`/`CH-319` touches the landing settle, and the
watch is still required: `provident-stage`'s `settlePageFocus` (7 checks ≈ 4.9 s) remains, and the FR-23 §1 descriptor does not
replace it (the descriptor fires on a page APPLY; the landing settle is a TAB re-show). The two are separate races and both
watches stay.

**STATUS `2026-12-16` — OBSERVED while fixing D-77, workaround in our stage, NOT patched (foundation-owned).** Measured in **every** boot of a
nine-module deployment: the foundation settles its own landing row at **10.5–11.1 s wall clock**, i.e. **~2.3 s after the modules load**, and
that settle re-shows the landing tab — so a document a module opened into the window before it has its page set `display:none` with **no event,
no refusal and nothing left to re-focus it**. The consumer has to run a bounded watch and re-focus when the page is off screen while its own row
is still the active tab (what `provident-stage` now does, 7 checks ≈ 4.9 s). **Consequence for any downstream:** "open a page on boot" is a
race against a settle that arrives after the module set is ready, and the only symptom is a hidden page. **Ask:** settle the landing row
**before** the modules load (or emit a settle event a module can observe, and do not re-show the landing tab over a tab a module has since
made current). Related: **D-63** (a declared stage page's apply emits no descriptor at all), which is why this had to be discovered by
measurement.

## D-78 — MED (HOST-SIDE, cascade integrity): an engine `archive` of a linked target orphans its linkers, and the delete-heal does not cover archive

**STATUS `2026-12-16` — OBSERVED (C1b), NOT patched.** C1b emits one `Link` per `links[]` entry, so a linker becomes **unpublishable** when
its target is broken (`UnresolvedReference`). The engine-side **delete** is healed (the mirror forgets, the next pass re-creates the document,
and the linker's `Link` re-points to the new head chunk). **Archive is not:** an archived target's nodes leave the live set, so the linker's
`Link` derives broken with no heal path. **Ask:** mirror the delete-heal for archive (re-create on the next pass, or treat an archived target as
a skip with `reason:'target-archived'`), and surface it in the cascade's impact text so an operator sees it before committing.

## D-74 — HOST HALF **FIXED `2026-12-17` (P21; `provident-electron@0.2.1`, `CH-319`)** / REPLICA FIXED `2026-12-16` (Slice 0 F1+F4) — (HOST-SIDE, corpus durability): a refused durable write is unobservable — `persist` swallows it and the host answers a RESOLVED refusal

**STATUS `2026-12-17` (P21) — BOTH HALVES STAND, AND THE CONSUMER'S CHECK NEEDED NO CHANGE.** The door is now **temp + fsync +
rename** inside the jail (`src/main/modules/storage.ts`): a random sibling temp is written, fsynced, renamed over the target, the
directory fsynced best-effort, and the temp removed on any failure. The refusal is **documented as a resolved value** with the
1 MiB `storage-body-refused` bound named (`docs/guides/modules.md`, `ST-8`). Measured on our app (`npm run verify:release`, 1.1 MB
body through `edit_set_content`): *a refusal past the 1 MiB bound is a RESOLVED VALUE the consumer sees (`storage-body-refused`,
not a throw)* — `{status:'refused', reason:'corpus-write-failed', hostReason:'storage-body-refused: the body is 1102300 bytes; the
door's bound is 1048576'}`; *the refused write left the live file BYTE-IDENTICAL*; the module restored its in-memory document; and
*the consumer's EXISTING check still matches the door (`lastWrite.ok === false` + the host reason)* — so `commitDurable`'s
`status === 'answered'` check is unchanged. Atomicity: *a durable write is a RENAME — the record stands on a NEW inode*, *a reader
holding the OLD fd still reads the OLD WHOLE record*, *no `.tmp` sibling survives*, *a concurrent reader NEVER sees a torn record
(15,903 reads across 10 large writes, 0 partials)*. **A `.tmp`-beside-the-record sighting was NOT required**: the inode change plus
the held-fd read is deterministic where a polling window is not.

**STATUS `2026-12-16` — OBSERVED (post-review of `SPEC-impact-cascade.md`), NOT yet fixed.** `modules/astrographer-corpus/index.ts:132-135`
writes the corpus as `store.write('corpus.json', …).catch(function () {})`, but the storage door is `async` and answers a **resolved**
refusal (`{status:'refused', reason:'storage-body-refused'|'storage-failed'|…}`, `provident-electron/dist/main/main.mjs:38707-38734`) — so
the `.catch` never fires and **no code path in the corpus can observe a failed durable write**. The 1 MiB `STORAGE_FILE_LIMIT`
(`main.mjs:38648`) is therefore a silent cliff: past it, every edit is remembered in memory and lost on restart. ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`** (`grep -n 'storage-body-refused'`/`'STORAGE_FILE_LIMIT'`/`'storage-failed'`): the refusal family is now spread across the storage door's own arms — `storage-failed` from **`:41669`** (root placement) through **`:41719`**/**`:41729`**/**`:41742`**/**`:41758`** (write/replace/list), and `storage-body-refused` at **`:41692`**/**`:41695`**, with `STORAGE_FILE_LIMIT = 1024 * 1024` at **`:41626`**. **The claim is unchanged and stronger on the new shape: every one of these is still a RESOLVED `{status:'refused'}` value, not a rejection, so a `.catch(function () {})` still never fires.**⟩ **Ask (host-side fix
shape):** the storage door should reject on a refused write (or the guide must say a refusal is a value and every caller must check it) —
and the port should write temp+rename, since a crash mid-`writeFile` leaves `corpus.json` truncated and the boot path replaces the whole
corpus with the authored seed (`:146`). Fixed in this repo as part of Slice 0 F1 (awaited receipt) and F4; the torn-write half remains
host-owned.

## D-75 — FIXED `2026-12-16` (Slice 0 F3, replica) — (HOST-SIDE, corpus readiness): the boot seed window lets a write persist the authored seed over the durable corpus

**STATUS `2026-12-16` — OBSERVED (post-review), NOT yet fixed.** `byId` is the authored 5-document seed until the async
`store.read('corpus.json')` settles (`modules/astrographer-corpus/index.ts:136-150`), and the realm data port committed its first write
**4.3–4.8 s after boot** in the D-61 re-measurement. A mutation in that window mutates the seed and persists it over the real corpus; the
shell already had to *poll* for corpus readiness at boot (D-70). **Fixed in this repo as Slice 0 F3** (a `loaded` gate on every mutating
tool + `rag_health.corpusState`); recorded here because the hazard is structural and any new mutating surface inherits it.

## D-76 — FIXED `2026-12-16` (Slice 0 F4, replica) — (HOST-SIDE, corpus journal ordering): the journal is written BEFORE the corpus, so history can claim an edit that never landed

**STATUS `2026-12-16` — OBSERVED (post-review), NOT yet fixed.** Every mutation calls `journalAdd(...)` and then `persist(...)` (e.g.
`:312-313`, `:967-968`), and the journal is a **separate durable record** (`ctx.store.write(['astrographer-journal'], 'file', …)` with a
real receipt, `:95-119`). A refused corpus write therefore leaves durable history asserting an edit the corpus never took — and the History
pane and `rag_related`'s recency read that history. **Fixed in this repo as Slice 0 F4** (corpus first, journal after the receipt).

## D-73 — MED (HOST-SIDE, `astrographer-corpus`'s tree fold): a collapsed folder's members were re-painted as UNFILED rows, so the fold hid nothing

**STATUS `2026-12-15` — FIXED in this repo (U7b), regression-tested; not a foundation defect.** Observed while porting the shell's folder
collapse into the tree's owner. `renderNav`'s placement set was filled only inside the UNCUT member loop, so a folded folder's documents
were never marked placed and the trailing "unfiled" pass painted them again as loose rows at the end of the tree. Symptom (live,
`provident-electron@0.1.10`): a real press on `corpus-nav-slot-0` (`Guides`) flipped the head to `▸ Guides (3)` and the member row
`Architecture` STAYED on screen — the fold was cosmetic. **Repro:** `npm run verify:rich`'s U7b fold row on the pre-fix build
(`headCollapsed:true, architecture:true`). **Cause:** `modules/astrographer-corpus/index.ts` `renderNav`, the `seen[...]` assignment after
the `if (collapsed[folder]) continue;` branch — inherited from the shell's version, so the capability had never actually worked. **Fix:**
every member is marked placed BEFORE the fold branch, and the folded branch skips only the ROW emission. **Rows:** `verify:rich`'s "a REAL
press on a folder head collapses it … the OWNER records the state" and "a second REAL press expands it"; `verify:template`'s fold/restore
rows.

## D-71 — CLOSED `2026-12-15` (U7a) — the operator's document page is the STAGE module's

**Was:** opening a document composed the shell's legacy page (`stage-title`/`stage-mode`/`stage-edit` … `stage-conflict`) while the module
surfaces were absent, and its `stage-mode` button changed a label without writing the record (three states disagreed). **Now:** the shell
authors no document page at all (`stage-document` removed from the graph, with its whole forest, its 7 actions, its DOM reads and the
`pane-editor` pane), and an open is the quiet event `module:astrographer-shell.document-open
{documentId,title,summary,body,html,mode,caret,scroll,source}` which `provident-stage` adopts on its `stage_show {page:'document'}` path
and paints as `stage-doc`. Measured: no retired id is authored, composed, a `list_targets` row or an action; the mode the operator reads
(`stage-shell-mode`) is the setting's, and `stage_read.setting.mode` = the record = the page line. Regression: `verify.mjs`'s U7a block
and `verify:rich`'s 12 live U7a rows.

## D-72 — CLOSED `2026-12-15` (U7a) — a mode press no longer replaces the open document

**Was:** on the shell-opened route the stage's `current` was null, so `mode-applied` → `repaintForMode()` fell through to the landing page
(`doc-architecture` 0 px). **Now:** `repaintForMode()` is page-aware and never navigates (`if (current) paintDocument(); else if (pageId
=== PAGE_WORKSPACE || pageId === '') paintLanding();`), and since the operator's open IS the module's `current`, a mode press re-routes
the standing surface. Live regression: a REAL press on each of the three settings options keeps `stage-shell-title`/`stage-doc` standing.

## D-70 — CLOSED `2026-12-15` (U7a) — the persisted default document opens on boot

**Was:** a one-shot open inside `onStageRendered` fired before the corpus was readable, so `defaultDocumentId` never opened and
`verify:template` was 7/9. **Now:** a bounded, polled, re-armed attempt (`scheduleBootOpen`/`bootOpenAttempt`: 300 ms poll, 30 s bound,
re-armed by the corpus event, the workspace read, the session read and every stage render; a miss is logged by name) waits for the
corpus, opens the session's last document first and then `defaultDocumentId`, and carries the setting's mode. `verify:template` **9/9**.

## D-66 — CLOSED `2026-12-17` (A1) — a declared pane `height` is applied at creation

**Was:** `astrographer-shell` declared `height: 240` on `pane-settings` and the mint created the family's **100 px** anyway (body 72), so
the settings group could not fit and the sheet was compacted to 0.7rem; the same declaration carried no place, so the pane stood 6th of 7.
**Now:** the foundation's `CH-297`/`D-561` shipped in the PUBLISHED `provident-electron@0.1.11`, and A1 adopts it: the declaration states
`height: 160` and the mint writes it — measured live at 980×720 on a fresh profile, `pane-settings` `clientHeight` **100 → 160**, body
**72 → 132**, the group authored at **0.8rem** (was 0.7rem) measuring **118 px** wholly inside the body's first viewport at
`bodyScrollTop 0`. The stored record remains the operator's: the declaration is a CREATION value and nothing in the app rewrites a record.
Regression: `verify`'s A1 declaration/record rows and `verify:rich`'s "the pane's measured clientHeight IS the declared figure (not the
family's 100)".

## D-67 — CLOSED `2026-12-17` (A1) — a declaration states a pane's PLACE, and the rail composes it

**Was:** no declaration could state a pane's place, so the right rail composed in activation order and the settings pane (with the S1
stage-mode control) stood **6th of 7 at y 690** in a 456 px viewport — reaching its options cost the rail's whole **244 px** of scroll, and
at `scrollTop 0` the HTML option's centre (920,744) was below the window (`elementFromPoint` → `null`). **Now:** `astrographer-shell`
declares `order: 0` on `pane-settings` and `order: 1` on `pane-search`; the mint writes them as the creation `index` and the rail composes
`pane-settings` (y 190), `pane-search`, the gnosis four, the template pane. Measured: **rail `scrollTop 0`**, all three mode options
hit-test to their own ids, and a REAL press on `settings-stage-mode-html` at (920,263) — with the rail at **0**, the reach that cost
**244 px** — flips the stage to the rendered html surface (`htmlHeight 198`) and writes `stageMode: 'rich'` to the durable record. The rail
still scrolls the six panes below it (`scrollHeight - clientHeight = 304`), and the operator's stored `index` still wins after creation
(a drag rewrites it; A1 does not).

## D-61 — MED (data tool / readiness): the realm data port starts answering ~11 s AFTER the app reports readiness, and every ask before it costs a 3 s `realm-timeout`

**STATUS `2026-12-15` — OBSERVED on `provident-electron@0.1.9` (nine-module deployment), deterministic (3/3 runs).** Measured by asking
`provident.data.write {path:['workspace'], tier:'file'}` as soon as MCP answers and then every ~400 ms: `no-store-host` at 2.9 s →
`realm-timeout` at 3.4 s → `realm-timeout` at 6.9 s → `realm-timeout` at 10.3 s → **`committed` at 13.7 s** (runs: 13,743 / 13,749 /
13,685 ms; MCP up at 2.84–2.89 s; preflight's own readiness fires at 936 ms). Each refusal is the port's bounded wait
(`REALM_DATA_TIMEOUT_MS = 3000`), so a consumer polling the write burns 3 s per attempt. Two consequences: (a) a battery that waits a
fixed interval lands ON the boundary — `verify:rich`'s 11 s wait failed intermittently (2 of 8 back-to-back runs) on its FIRST row and
passed in isolation, which is the shape of a green suite that is not actually ready; (b) the refusal vocabulary cannot distinguish
"the renderer is still booting" from "the renderer is gone" — `no-store-host` only marks the window before the port exists, and after
that `realm-timeout` is the same answer a dead renderer gives. **RE-MEASURED `2026-12-15` (the same probe, five fresh boots on `provident-electron@0.1.10`):** the first
`provident.data.write {path:['workspace'], tier:'file'}` commits after **4.3 / 4.5 / 4.5 / 4.7 / 4.8 s** (2 attempts each at the
400 ms poll), i.e. faster than the 13.7 s recorded above on 0.1.9 but still ~2 s AFTER MCP readiness (2.8-2.9 s in that
record; preflight at 936 ms) — the obligation ("poll a write until it commits; readiness ≠ realm readiness") is unchanged, the
figure on this deployment is now ~4.5 s. **Ask (one of):** carry a realm-data readiness member on the census /
`provident.status` (or make preflight's readiness wait for it); or retry inside the port's wait while the renderer reports loading; or
state the obligation in the guide ("poll a data call until it commits; readiness ≠ realm readiness") and name the boot-to-realm bound
on this deployment (~11 s).

**D-58, EXTENDED `2026-12-15` (W2 — an emit cannot be addressed to ONE subscriber).** Both editors subscribe to the single
`module:provident-stage.editor-set`; a payload shaped for one is delivered to both, and pre-W2 the markdown editor adopted an HTML
document's plain text as its model and re-announced it (feeding the stage an up-converted body on the next paint). Workaround: the
payload NAMES its route (`editor`) and each editor ignores a mismatch. **Ask (addition):** a declared subscription filter or a
per-subscriber target, or name the obligation in the guide ("a module sharing an event name must filter by a payload field").

## D-59 — LOW (broker journal): an event payload over 2048 chars is journaled as the string `[over-cap]`

**STATUS `2026-12-15` — OBSERVED (the cluster channel).** `provident.broker.journal` REPLACES a record's payload with the literal string
`"[over-cap]"` instead of truncating it, so a legitimate answer (a 275-node cluster reply) is unreadable on the one surface built to show
the wire: no `requestId`, no counts, no `truncated`. **Ask (one of):** truncate to `{truncated:true, bytes, head}`; or raise the bound per
row with the ring's total bounded; or state the projection beside the journal tool's description.

## D-57 — LOW (broker journal): a REALM-ONLY wire reads `unrouted`, so a cross-module REQUEST has no delivery signal

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8` (U6c).** The stage's mode is a REQUEST/REPLY pair between two CLIENTS
(`module:provident-stage.mode-request` → the shell's client → `module:astrographer-shell.mode-applied`). Delivery works (four requests
→ four answers, the record written each time), but every request row in `provident.broker.journal` reads `outcome:"unrouted"` — the MAIN
side's verdict (D-48's class), for a wire the realm DID deliver. Two consequences: (a) a requester has no positive delivery signal;
(b) there is no refusal/timeout arm at all — with the owner module ABSENT the request goes to nobody and the requester waits forever,
indistinguishable from "in flight". **Ask (one of):** project a per-side `deliveredTo`/`subscribers` count on the emit receipt and the
journal row; or spell the realm-only arm separately (`delivered-realm`); or state in `docs/guides/modules.md` §4 that a request/reply
carries no delivery/absence signal and that a requester must time out for itself.

## D-56 — MED (render surface): a render intent issued BEFORE the pane/stage composition lands is refused `render-target-unknown`, with no readiness signal

**EXTENSION `2026-12-15` (graph view).** The same path is taken by a page-owning module's boot paint (`graph-page` at evaluation);
the retry is host-side (anchor on `stage-rendered`).

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8` (U6b).** A module's first `ctx.render.mount(...)` from its CLIENT evaluation
answers `{status:'refused', reason:'render-target-unknown'}` because the host has not composed the pane space yet; nothing tells a module
when its space stands (the only later signal is `pane-rendered`, AFTER an apply). Reproduced: `astrographer-shell`'s boot paint ran from
evaluation and the tree stayed blank until the first `pane-rendered` event; fixed HOST-side in the replica by anchoring the first paint on
the composition event. **Suspected cause:** `render.mount` checks `runtime.liveNodeHandle(parent)` at call time
(`src/renderer/render-pipeline.ts` ~L459) and queues nothing for a not-yet-composed target. **Ask (one of):** queue intents per module until
the space is composed; or document the `pane-rendered`-anchored boot paint in `docs/guides/modules.md` §3.1.

## D-54 — MED (SSR fragment): the dynamic stylesheet is NEVER purged, so `ssrHtml` grows for the life of a session and diverges from the DOM

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8` (U5).** `ssrHtml` is 99.5% one `<style id="preempt-dynamic-styles">`
block (287,747 of 289,333 chars at boot) and grows monotonically while the DOM does not: one app-suite run takes it **203,096 →
654,895 chars** (DOM 60,619 → 72,362); with four more panes **338,699 → 883,646** by 60% of the same run. **Cause (read):**
`SSRFragmentAdapter` pushes a rule per minted element and has no inverse — `removeEl` detaches the node but leaves the element's rule in
the buffer, and `toString()` emits the whole buffer. **Consequence:** the agent's SSR view carries rules for nodes that no longer exist
(C-10's "`ssrHtml` cannot diverge from the operator's DOM" broken in the direction that matters), and the read crosses the MCP guard
(D-55). **Ask (one of):** purge an element's rules in `removeEl`; emit only in-tree elements' rules; or state the growth beside C-10.
**UPDATE `2026-12-15` (graph view, third measurement).** A 55-node authored page costs **~600 KB of `ssrHtml` across three paints**
(112 → 712 KB) — ~16× its own ~12 KB markup — and the buffer is **not monotonic** (it FELL 155 KB between two reads), consistent with
`floating` being whatever is detached at that instant. Two measured rules keep a graph view alive: a HIDDEN page is not repainted
(deltas mark it dirty), and the shared body look lives in the module sheet rather than inline style.

**UPDATE `2026-12-14` (U6a, re-measured on `0.1.8` as deployed).** With the duplicate panes retired the suite is green and ends its read at
**renderedHtml 73,127 / ssrHtml 641,896 / payload 767,921** of 1,000,000 (boot 50,185 / 153,810 / 218,712; `truncated:false`). The GROWTH
claim holds; the *named mechanism* does not reproduce here: at boot `ssrHtml` carries **no** `<style id="preempt-dynamic-styles">` block
(`stylesBuffer` empty; one 358-byte module stylesheet, 14,878 chars of inline `style=` attributes) and it stayed empty across 36
dispatches. Read from the deployed build, `SSRFragment.toString()` emits `stylesPrefix + rootHtml(root) + floating`, where `floating` is
**every created fragment with no parent** — the surplus (103 KB at boot, **569 KB** by the suite's end) is **detached SUBTREE MARKUP**, not
accumulated CSS. **Ask (one of):** emit only in-tree fragments; purge on detach; or state in C-10 that `ssrHtml` is a superset carrying
detached subtrees.


## D-55 — MED (MCP read): over the 1 MB guard `provident.get_rendered_html` drops `renderedHtml` entirely instead of refusing by name

**STATUS `2026-12-14` — OBSERVED (U5).** Over the guard the tool answers `{census, digest, preview, truncated:true}` with **no
`renderedHtml` and no `ssrHtml`**; every consumer reads `payload.renderedHtml`, so this repo's main battery died with
`Cannot read properties of undefined (reading 'slice')` and lost its remaining rows. The bound (`largePayloadBytes = 1e6`) is not
settable by a deployment and the description does not say the DOM disappears. **Ask (one of):** digest only `ssrHtml` and keep
`renderedHtml`; answer a NAMED refusal (`payload-over-cap`) naming the bound; expose the bound and document the arm.

**Measured capacity for this app (U5 finding, not a defect):** the app's own suite ends at **727 KB of payload — 273 KB of headroom**,
and a pane costs ~110 KB across a run, so the app carries **at most ~13 panes** against the 1 MB guard while the strangler's map now
needs **18**. The DUPLICATE pane sets are the binding constraint: retiring the app's four gnosis panes (U6's pane half) puts the suite
back under the ceiling (measured).
**UPDATE `2026-12-15` (graph view).** A SINGLE 120-node authored page reaches the digest arm on a session already at ~680 KB; the graph
view's own cap (120 nodes / 240 edges, `counts` + `truncated`) exists because of it.

**UPDATE `2026-12-14` (U6a).** A guard row now measures this arm at BOTH ends of every main-suite run (`the agent read is under the 1 MB
guard`): it fails by name with `renderedHtml=… ssrHtml=… payload=… truncated=true` instead of letting a later row die on `reading 'slice'`.
With the duplicate panes retired the suite ends **232 KB under the bound**; the bound still arrives between 10 and 14 panes at this suite's
length.


## D-51 — LOW (store crossing): a write whose value carries `null` anywhere is refused, naming only the FIRST offender

**STATUS `2026-12-14` — OBSERVED (U4); the replica canonicalizes.** The family's writer is the CLIENT half, so every record crosses
the realm→main channel, whose value vocabulary is "strings, booleans, finite numbers, plain objects and arrays": a `null` member
refuses the WHOLE write (the family keeps its previous record) while naming one path. `null` is the natural spelling of "no filters"/
"no current document", so a nullable record member is unrepresentable unless every writer canonicalizes. **Ask:** admit `null` (it is
JSON-portable), or document "absent means no value" in `docs/guides/modules.md` §4.1, and report EVERY offending path.

## D-52 — LOW (data tool): an unqualified `provident.data.read` of a `mem` family answers `realm-timeout`

**STATUS `2026-12-14` — OBSERVED (U4); the battery names the tier.** The guide says an omitted read tier is "the store's own
UNQUALIFIED read (the lowest persistence present)", so a `mem` family should answer without a tier — measured: no tier →
`{"status":"refused","reason":"realm-timeout"}`; `tier:'mem'` → `{"status":"read", …}` in the same instant. **Ask:** answer the
unqualified read from the tiers that exist, or name the tier requirement in the refusal; and note that members come back as the
store's `{_tier, value}` tree (a consumer unwraps once).

## D-53 — LOW (docs/diagnosability): `provident.broker.journal` replaces any `data` projection over 2048 chars with `'[over-cap]'`

**STATUS `2026-12-14` — OBSERVED (U4).** The journal projects each record's `data` through a 2048-character cap and replaces a larger
payload with the string `'[over-cap]'` (not truncation), documented nowhere; the tool description says only "a bounded portable `data`
projection". A result set exceeding the cap makes the crossing read carry no payload at all. **Ask (docs-first):** state the cap and
the marker, and consider a `dataSeq`/`dataOmitted` member so a reader can tell "no data" from "data withheld".

## D-48 — LOW (broker journal): a recorded row names the EMITTER, never the SIDE that recorded it

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8` (U3).** A half-local surface event (`provident-stage.editor-set`)
is emitted by the realm, delivered to both editors' realm halves, and recorded **7× `unrouted`** in `provident.broker.journal` — every
row is the FAR (main) side's record, and the realm's `delivered` record is not in the main journal, so a reader cannot tell which side
answered. `BrokerRecord.from` is the emitter side; no member states the recording side. **Ask:** carry `side`/`wrote` on the projection,
or answer both sides' outcomes as two rows for one span. **Why it matters:** the split review's instrument "assert `unrouted` is zero"
is unusable for a surface event as written; U3 asserts the crossing wires instead.

## D-49 — MED (renderer composition): a template whose `stage` action is not installed at the composition instant is refused FOREVER, silently

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8` (U3), on a RETAINED profile (second boot).**
`template stage: 'stage-workspace'|'stage-doc'|'stage-runtime' refused — template-stage-unresolved` on every composition, while
`get_rendered_html` shows the stage's authored page (the author applies) and `stage_read` answers `pageId:""`, `surfaces:{}`,
`receipt:null` — the module cannot read its own nodes back, so no receipt and no editor routing follow, with no journal record.
**Cause (suspected):** the stage table is composed once per shape turn over the action table as it then stands; nothing re-composes
when a later activation installs actions. **Ask:** re-run the composition after an activation installs actions (or retry a refused
template when a new action appears), and record the refusal in the journal, not only the console.

## D-50 — LOW (census projection): `module.list` does not project `requires`

**STATUS `2026-12-14` — OBSERVED (U3).** The census row is the capability record, so a dependency edge and its range are only readable
from the deployed artifact (U3's battery reads `runtime/modules/provident-stage.json`). **Ask:** add `requires` to the census row (it is
part of the admitted declaration), or state the omission in `docs/guides/modules.md` §3.

## D-46 — MED (store): `capabilities.addresses` has NO cross-module co-ownership check, so two live modules write one address silently

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.8` (U2).** `astrographer-app` and `astrographer-corpus` both declare
`addresses: [['astrographer-journal']]` and both legitimately write it during the strangler. Nothing refuses the second claim and
nothing logs it: both receipts are returned and the profile holds ONE record whose last writer wins. The store's scope rule (`D-468`)
answers `store-foreign` for an UNDECLARED prefix, but has no notion of a prefix already claimed.

**Ask (one of):** project the claim set (a `provident.address.readers`-style read) so a consumer can assert one writer; or log
`address-shared` at admission naming both modules; or state the co-ownership rule in `docs/guides/modules.md` §4.1 beside "Declare the
data first".

## D-47 — LOW (panes): two modules declaring the SAME `panes[].paneId` is resolved by CENSUS ORDER, silently

**STATUS `2026-12-14` — OBSERVED BY READING (U2 avoids it by declaring its own pane ids).** `paneDeclarationsOf` keeps BOTH
declarations, the composition seats the first and short-circuits later ones, and `paneBody(module, paneId)` answers ONLY the first
declarer. So a second declarer's `render.pane(...)` is `render-foreign` at every mutation, with no boot-time note that its pane was
never its own — exactly the shape a strangler hits when a pane moves between modules.

**Ask (one of):** name the duplicate at composition (`pane-claimed`, subject `paneId:module`); or state in `modules.md` §4 that a
`paneId` is globally owned by the FIRST declaration and that a second declarer owns nothing.

## D-43 — MED (engine boot): with a provider configured, `gnosis-server` prints its transport token only AFTER a provider call, so the documented handshake fails

**STATUS `2026-12-14` — OBSERVED on the engine tree's `ontology/rename-migration` build (`4a26bf1`, binary 13:57); the consumer
defaults to the stub until this is ordered.** The engine prints `gnosis-server: transport token: …` on stdout as its handshake
(the replica's bridge reads exactly that frame). With a local Ollama provider configured, the frame does not appear inside any
reasonable window:

| configuration | measured |
| --- | --- |
| no provider env | token **immediately**; status Ready |
| `GNOSIS_SERVER_OLLAMA_URL` + `_MODEL` (provider reachable: `/api/tags` 200) | **no token in 25 s** (stdout empty, stderr empty) |
| … + `GNOSIS_SERVER_OLLAMA_TIMEOUT_MS=2000` | token **immediate**, but the engine settles **Degraded** — `lastError: "the store's vector width does not match the provider's"` (the bounded probe cannot measure the provider width) |
| … + `TIMEOUT_MS=15000` | **no token** within the consumer's window (the boot waits for the probe) |

So the handshake and a real provider are mutually exclusive on this build: the consumer must choose "no token" or "degraded".
Earlier builds (pre-`4a26bf1`) emitted the token first and then settled Ready with the same provider.

**Ask (boot ordering, one of).** emit the transport token FIRST and perform the provider probe/migration afterwards (readiness is
already a separate state); or bound the boot probe internally to a small ceiling and keep the width measurement lazy (the
mismatch is already detected at the first embed boundary per D-41); or run the probe in the background and let `state` start
`Degraded`/`Starting` until it completes (the status surface already has the vocabulary).

**ENGINE FIX `2026-12-14` — FIXED in Gnosis `cbd8a8b` (branch `fix/d43-handshake`).** The token is now the boot's first work:
`generate → validate → hand-over (write + flush) → provider probe / width measurement / R-3 probe → store open → boot wiring
→ layer installation → bind`. Measured against a stub whose `/api/tags` is delayed 4 s: the token is readable in **34.9 ms**
and at that instant `tags_seen=1`, **`embeds=0`** — no embed was requested before the handshake. The no-provider boot emits the
token in 7.9 ms; a store-open refusal still prints its one-line diagnostic and exits 1 (the token has already been emitted; the
consumer discards it on EOF/exit). `§8.3` carries the dated order amendment and the rationale. Status latency is still bounded by
the provider calls (up to 4 × the per-request timeout; token unaffected), so keep polling `/engine/status` for readiness. No wire
change; D-41's mismatch logic is untouched.

**Consumer state (in place).** `scripts/gnosis-bridge.mjs` defaults to the deterministic stub (a working engine under test), takes
`PROVIDENT_EMBEDDINGS=ollama` to opt into the real provider, and sets `GNOSIS_SERVER_OLLAMA_TIMEOUT_MS=15000` when it does. The
live battery's vector/hybrid rows accept either the answered trace or the honest refusal, so the suite stays meaningful in both
modes.

## D-42 — MED (packaged tooling): `preflight`'s BOOT half spawns with stdin IGNORED, so a stdio MCP app exits before the census line

**STATUS `2026-12-14` — FIXED in the `0.1.7` tree (foundation `D-551`).** Both spawn forms now use `['pipe','pipe','pipe']` and the parent never writes or ends stdin, so a stdio-MCP app keeps its client and stays up; the timeout verdict now carries the last stderr lines. `D42-1`/`D42-2` pin both. The real gate on the foundation's tree is GREEN with a 1,270 ms boot. Both halves are **published**: 0.1.7 carries the stdin pipe; **0.1.8 (`latest`) carries readiness** as `[provident-census]` **or** `[provident-main] renderer ready` (and `--ready=<regex>`). The published 0.1.8 shim, run from THIS deployment with the external Electron, reaches the full gate GREEN via `[provident-main] renderer ready` (4,788 ms) with the stale `runtime/` untouched. Recomposing `runtime/` from 0.1.7+ still supplies the census line as the primary marker but is no longer required; `--static-only` is no longer required.

**FIXED and PUBLISHED in `provident-electron@0.1.8` (2026-12-14), verified here through the shim:** the boot gate now reaches
readiness on the app's OWN marker — `live boot reached readiness via "[provident-main] renderer ready" in 2811 ms` →
**`PREFLIGHT: GREEN`** — with the static half unchanged. `npm run preflight` is the FULL gate (static + live boot, using
`PROVIDENT_ELECTRON` for this repo's external Electron) and `npm run check` runs it before typecheck, so every trio is boot-gated;
the batteries keep `--static-only` for speed. Both halves of D-42 are therefore closed: the stdin fix (`0.1.7`) and the readiness
marker (`0.1.8`).

**STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.6`.** The external-Electron pass-through that `0.1.6` added works
(`PROVIDENT_ELECTRON`/`--command=<exe>` is accepted), but the boot half then answers, in order:

```
PREFLIGHT: FAILED — live boot failed: timeout — no readiness line within 15000 ms          (default ceiling)
PREFLIGHT: FAILED — live boot failed: early-exit — exit=0 — [provident-mcp] stdio transport ready
                                                     | [provident-main] stdin closed — MCP client disconnected; exiting
```

**Cause (read from the gate and from the app's own lines).** `preflightBoot` spawns with `stdio: ['ignore', 'pipe', 'pipe']` —
**stdin is /dev/null** — while it passes `--mcp-transport=stdio` to the very app. A stdio MCP app reads stdin as its transport
client; a closed stdin IS "client disconnected", so this repo's app exits cleanly (exit 0) immediately after announcing
`stdio transport ready`. The census line (on stderr, which the gate reads correctly) is never printed because the app has
already decided there is no client. The default 15 s ceiling then reads as a timeout on the first attempt and as early-exit once
the ceiling is raised — neither names the real cause.

**Ask (one line).** Keep stdin OPEN for the boot (`stdio: ['pipe', 'pipe', 'pipe']`, never ending it until readiness or the
ceiling), or offer `--transport=http`/a readiness-by-port mode; and include the last stderr lines in the timeout verdict as well
(the early-exit branch already does, which is how the cause was found).

**UPDATE `2026-12-14` (`0.1.7`) — the STDIN half is fixed; the READINESS MARKER is the remaining half.** On `0.1.7` the app no
longer exits on the gate's stdin: the boot now reaches `[provident-mcp] stdio transport ready` → `title bar overlay` →
**`[provident-main] renderer ready — MCP backend armed`**, and the verdict is `timeout — no readiness line within 15000 ms` (exit 1)
— i.e. the app boots and the gate's `/\[provident-census\]/` marker never fires for this deployment. Two candidate causes, both
cheap to settle upstream: the census line is emitted only in some boot paths (it is not in this run's stderr), or 15 s is below
this app's seeding+hydration window. Proposed fix (one of): print the census line unconditionally at boot (it is the gate's
contract, so it should not be conditional); accept a broader readiness marker (`renderer ready — MCP backend armed`); or let the
caller pass `--ready=<regex>`. Consumer state unchanged: the static gate is our proof and the batteries' own boots are the live
proof.

**Consumer state.** Our gate stays `--static-only` (green, both A5 directions) and the live boot proof lives in the batteries'
own boots — so nothing is blocked here; only the packaged boot half is unusable for a stdio app until this lands.

## D-41 — LOW (engine diagnosability): a PERSISTED-vector dimension mismatch is reported as `embedding_unavailable` ("provider unreachable")

**MERGED (2026-12-14): `f49692d` — PR #4 merged `fix/d41-dimension-mismatch` into `main`.** The owning project's `main` now
carries the fix; this consumer's engine worktree is on `main` @ `f49692d` (built), and the live battery is **34/34** with the
engine `READY` and `vector`/`hybrid` answering their traces. The pre-verification `ontology/rename-migration` WIP is preserved in
`stash@{0}` for its own worktree (`Gnosis-m2`), untouched by this verification.

**ENGINE-SIDE VERIFICATION (this repo, `2026-12-14`, engine `6e55214` on `fix/d41-dimension-mismatch`).** Reproduced the exact
scenario and got the named outcome, both halves:

| step | measured |
| --- | --- |
| run 1 — bridge forced to the 16-dim stub, a FIXED store (`GNOSIS_SERVER_STORE_PATH`), corpus sync | store holds 16-dim vectors; `vector`/`hybrid` answer normally |
| run 2 — same store, provider now the local Ollama (`embeddinggemma-2:270m`) | `POST /rag/query mode=vector` → **HTTP 503** `{"code":"embedding_dimension_mismatch","message":"embedding dimension mismatch: stored vector width 16, provider width 768"}` |
| engine status in that state | `state: Degraded`, `subsystems: {store:true, graph:true, lexical:true, vector:false, embedding:true}`, `lastError: "the store's vector width does not match the provider's"` |

Boot stayed up (Degraded, not refused), the mismatch names both widths, and `embedding_unavailable` is no longer used for it — the
diagnosability D-41 asked for, verified on the consumer side. The engine tree was returned to `ontology/rename-migration` with its
work restored (stashed and popped around the verification).

**PRIOR STATUS `2026-12-14` — OBSERVED on engine `ca1750c` + a local Ollama (`embeddinggemma-2:270m`); cause worked around on the
consumer side, the MESSAGE is the finding.** With the engine pointed at a real embedding provider but a STORE whose vectors were
written by a DIFFERENT provider (our stub's 16 dims), every `vector`/`hybrid` query answered
`{"code":"embedding_unavailable","message":"embedding provider unreachable"}` — a **provider** claim for what was a **vector
dimension / index** problem: the provider was reachable (the `/api/tags` probe passed, the model was installed, and `flat` queries
worked). The consumer found it only by giving the bridge a fresh store per run (`GNOSIS_SERVER_STORE_PATH` in a temp dir), after
which `vector` and `hybrid` answered with their §17.2 traces (`{"Vector":{…}}`, `{"Hybrid":{legs:[graph,vector,lexical]}}`) on the
first try.

**Ask (diagnosability, not behaviour).** Name the mismatch: e.g.
`{"code":"embedding_dimension_mismatch","message":"stored vector width 16, provider width 768"}` (or `store_incompatible`), and keep
`embedding_unavailable` for a genuinely unreachable provider. A consumer otherwise re-provisions providers and stores blindly —
exactly what happened here.

**ENGINE FIX `2026-12-14` — FIXED in Gnosis `6e55214` (branch `fix/d41-dimension-mismatch`).** A persisted-vector width
mismatch is now its own outcome: `{"code":"embedding_dimension_mismatch","message":"embedding dimension mismatch: stored vector
width 16, provider width 768"}` (HTTP 503), and `embedding_unavailable` is reserved for a genuinely unreachable/refusing
provider. `GET /engine/status` gains a fourth fixed `Degraded` sentence, `the store's vector width does not match the
provider's` (`vector:false`, `embedding:true`), with precedence invalid-ontology > width-mismatch > unusable > unreachable. The
durable boot reads the persisted width from relate's index catalog (`node_vec`'s `vector.dimensions`) and serves `Degraded`
instead of claiming unreachable; the vector/hybrid legs then answer the named 503. The in-memory boot cannot know the persisted
width and names the mismatch at the first embed boundary. Engine §11 grew 22→23 rows; full suite 939/0/1. Consumers should adopt
the 23rd code and the fourth sentence (the engine-side ask is filed in Gnosis `docs/HANDOFF.md`).

**Consumer side (in place).** `scripts/gnosis-bridge.mjs` gives every bridge run a fresh engine store unless
`PROVIDENT_ENGINE_STORE` names one, and prefers a local Ollama (`embeddinggemma-2:270m`) when it answers (`--stub` forces the
deterministic stub for offline runs). The live battery now exercises `vector` and `hybrid` — the four-variant trace normaliser is
measured, not merely compiled.

## D-39 — LOW/MED (packaged tooling): `provident-electron/preflight`'s static scan flags OPTIONAL dependencies inside a materialized deployment

**STATUS `2026-12-14` — FIXED and PUBLISHED in `provident-electron@0.1.4` (`latest`, 2026-12-14T02:07:53Z; foundation `D-543`/`D-545`).** The static half now scans the app's ENTRY GRAPH (`main/main.mjs`, `main/preload.cjs`, `renderer/renderer.js`), follows only relative imports inside the deployment, never descends into `node_modules`, and checks the app's declared `dependencies` as a second net; a materialized deployment may only resolve inside its own `node_modules`, and an app-declared optional peer is skipped and NAMED. A5 verified both ways on this deployment: untouched `runtime/` → GREEN (3 entry files, no `@cfworker`/`re2`); `runtime/node_modules/provident-storeroom` removed → FAILED naming it. The package is `latest`; this deployment can now drop its local preflight and call `provident-preflight`.

**Measured here (the packaged gate, both A5 directions; invoke it by REAL PATH until D-40 is fixed):**

| direction | result |
| --- | --- |
| clean deployment | `entries=main/main.mjs, main/preload.cjs, renderer/renderer.js  files=3 checked=3` → **`PREFLIGHT: GREEN`**, exit 0 |
| `runtime/node_modules/provident-storeroom` removed (foundation install present) | **`PREFLIGHT: FAILED`**, exit 1, naming `runtime/main/main.mjs: provident-storeroom does not resolve from the deployment (bare)` |

Both A5 directions hold, so the consumer's local `scripts/preflight.mjs` is DELETED and the chains call the package's gate (see
D-40 for the invocation caveat).
The package's `preflight({root})` walks every `.js` file in the deployment — including `runtime/node_modules` — and reports
`ok:false` for two specifiers this app does not use and does not need:

```
unresolved: @cfworker/json-schema   (runtime/node_modules/@modelcontextprotocol/sdk/dist/{cjs,esm}/validation/cfworker-provider.js)
unresolved: re2                     (runtime/node_modules/ajv/dist/runtime/re2.js)
```

Both are **optional** peers (`peerDependenciesMeta.optional` / guarded `require`) of a transitive dependency, and the app boots
and passes every battery with them absent (our own deployment-local gate and the live boot both green). A materialized
deployment therefore gets a FALSE POSITIVE from the shared gate, which is the worst kind for a gate whose whole purpose is to be
believed.

**The mechanism, read from `dist/bin/preflight.mjs`.** `deployedFiles(dir)` enumerates EVERY file in the deployment; for each,
`bareSpecifiersOf(text)` extracts import/export specifiers by pattern and each is resolved from that file; the miss list is the
verdict. `SKIPPED` is a FIXED two-name set (`electron`, `esbuild`) — the file's own comment states the intent: *"Stated, never
silently skipped."* So the scan's unit is the FILE while the load graph's unit is the REACHABLE module — and both misses above are
files a Node boot never reaches:
- `cfworker-provider.js` is a **Cloudflare-Workers-only** provider module; nothing else in the SDK imports it (verified: the path
  appears in that file alone), so it never enters the load graph;
- `ajv/dist/runtime/re2.js` does `require("re2")` at TOP LEVEL, but the **guard lives at its importer** (ajv wraps that require and
  falls back to native `RegExp`), which a per-file scanner cannot see.

**Proposed fix shape (one of).** (a) **entry-graph scope** (recommended): start from `dist/main/main.mjs` + the app's declared
`dependencies`, walk the imported files inside the deployment, and check their bare specifiers — this is what the consumer's gate
does, and it still caught the storeroom case in seconds; (b) **optional-peer awareness**: skip a specifier when the importing
package's manifest marks it `optionalDependencies`/`peerDependenciesMeta.optional`, and NAME it in the verdict beside `skipped`;
(c) a caller-supplied skip list printed in the verdict (the weakest: it pushes the judgement to every app). (a)+(b) together is the
recommendation. The BOOT half (`preflightBoot`, the `[provident-census]` READY marker) is unaffected and stays valuable — only the
static half's scope is wrong.

**Acceptance row for the fix (A5, both directions).** On an untouched materialized deployment the gate is GREEN; with the
foundation's install present and `runtime/node_modules/provident-storeroom` removed, it FAILS in seconds naming it. Green-on-clean
plus loud-on-broken is the whole property; a gate that is red on clean is unusable.

## D-40 — MED (packaged tooling): the CLI guard makes `provident-preflight` a SILENT NO-OP when invoked through the bin shim

**STATUS `2026-12-14` — FIXED and PUBLISHED in `provident-electron@0.1.5` (`latest`, 2026-12-14T04:06:37Z; foundation `D-546`/`D-547`).** Every callable tool's entry guard compares REALPATHS (`realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))`), so `node_modules/.bin/provident-preflight` runs the body and its exit code is the gate. Verified through the PUBLISHED shim on a 20-file install: clean → `PREFLIGHT: GREEN` exit 0; `runtime/node_modules/provident-storeroom` moved away → `PREFLIGHT: FAILED` exit 1 naming it; restored → GREEN. Unit rows D40-1 spawns the shim (not the file) and D40-2 pins the five tools. The one-line `provident-preflight --static-only` is now safe; `package.json` can drop the real-file path on its next chain edit.

**PRIOR STATUS `2026-12-14` — OBSERVED on `provident-electron@0.1.4` (fixed in 0.1.5; kept for the record).** The packaged gate's CLI body runs only when
`import.meta.url === pathToFileURL(process.argv[1]).href`. Node's bin shim sets `argv[1]` to the **symlink** path
(`node_modules/.bin/provident-preflight`) while `import.meta.url` is the **real** file — so the comparison fails, the CLI body
never runs, and the process prints nothing and exits **0**:

```
$ ./node_modules/.bin/provident-preflight --static-only          # clean deployment
(no output)   exit=0
$ mv runtime/node_modules/provident-storeroom /tmp && ./node_modules/.bin/provident-preflight --static-only
(no output)   exit=0        # <-- a BROKEN deployment passes
$ node node_modules/provident-electron/dist/bin/preflight.mjs --static-only   # the real path works
[preflight] … PREFLIGHT: GREEN   exit=0 ; and FAILED/exit=1 on the broken tree
```

**Why MED, not LOW.** The consumer's scripts wire the gate ahead of every battery. Through the shim the gate answers "pass" in
silence — the exact failure mode the gate exists to prevent (a green run over a broken deployment), and worse than no gate because
the run claims to have passed one.

**Proposed fix (one line).** Compare REAL paths: `process.argv[1] !== undefined && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)`;
or gate the CLI on `createRequire(import.meta.url).resolve(process.argv[1]) === fileURLToPath(import.meta.url)`; or make the module
detect a bare invocation via `process.env.npm_execpath`/`process.argv[1]` basename and always run when invoked as a bin. A unit test
that spawns the **shim** path (not the file) would have caught it — the same "the deployment, not the tree" lesson.

**VERIFIED FIXED THROUGH THE SHIM (2026-12-14, `0.1.5`).** The acceptance test D-40 asked for, run on the shipped package:

| direction | result |
| --- | --- |
| `./node_modules/.bin/provident-preflight --static-only`, clean | `PREFLIGHT: GREEN`, **exit 0** |
| `runtime/node_modules/provident-storeroom` moved away (foundation install present) | `PREFLIGHT: FAILED`, **exit 1**, naming `runtime/main/main.mjs: provident-storeroom does not resolve from the deployment (bare)` |
| restored | `PREFLIGHT: GREEN`, **exit 0** |

The shim now runs the body and its exit code IS the gate. `package.json`'s chains therefore use the one-line `provident-preflight
--static-only` (the real-path workaround below is retired).

**Consumer workaround (in place).** `package.json` calls the real file path
(`node node_modules/provident-electron/dist/bin/preflight.mjs --static-only`) in `preflight` and in every battery chain, so the gate
is loud today. When the guard is fixed, the call becomes `provident-preflight --static-only` — a one-line swap, and the A5 negative
direction is the acceptance test (it must FAIL through the shim).

## D-37 — MED (operator surface): a module-contributed control is PAINTED into the settings section and INERT — its handler never runs

**STATUS `2026-12-10` (final) — RESOLVED.** The lane is green end to end once three DOWNSTREAM blockers were cleared (the
catalogue's own): the fill handler's placeholder **body** (a bodyed handler is the module's own — CH-246's rule, now warned),
the missing **`provident-storeroom`** deployment dependency (the foundation externalizes it; the consumer installs it), and
the action dereferencing a **ctx the operator lane does not pass** (`fn(void 0, …args)` — the action is ctx-safe now and
paints its own pane status). Measured live: control → `workspace.topK` (read back), refusal on
`settings-status-<module>-<id>` with the store standing, success clearing the line, the module's pane repainting, the agent
closed out, security host-only (`verify:rich` 35/35). History below is kept for the record.

**STATUS `2026-12-10` — REOPENED / PARTIALLY RESOLVED (superseded by the row above).** FR-18 landed upstream as **CH-244 (`377e640`, `D-505`)**, and the
downstream's OC-4 row was then run against it: the LANE lands (host section frame + pinned region + the host's refusal
line `settings-status-<module>-<id>`; the module's fill seats inside the region; the agent is still closed out; the security
controls stay host-only) — but the module's ACTION never runs for a fill contributed at RUNTIME, which is the only path a
client half has. Measured: a real input event on the contributed control leaves `workspace.topK` at **10**, the module's
status node empty and the host's line empty. Filed as
[FR-19](foundation-requests/FR-19-runtime-settings-fill-actions.md) (the install pass runs in the constructor and in
`fillPlaceholders`, neither of which a runtime fill passes through; the constructor's pass also reads an EMPTY action table
because `securePanelsActions` is assigned after `new SecurePanels(...)`).

**Symptom (measured, one live run).** The module declares `capabilities.settings: [{id:'search', label:'Search'}]` and
authors its own controls into the pinned fill (`app.graph({parent:'settings-astrographer-app-search', nodes:[… an input
with handlers [{name:'settings-topk', event:'input'}] …]})`, with `app.action('settings-topk', …)` beside it). The section
is composed (`settings-section-astrographer-app-search` **441×81**), the fill is seated (`settings-astrographer-app-search`
**194×73**, 3 children — the hint, `settings-topk`, `settings-status`) — and a REAL input event on the control leaves the
module's record untouched (`workspace.topK` stays **10**). `provident.dispatch` to `settings-topk` answers
`unresolved target` — the node is not in the MAIN graph's registry.

**Foundation cause.** The operator surface is a SECOND, ISOLATED graph (`src/renderer/secure-panels.ts`, whose header
states the app Runtime cannot reach it — deliberate: the agent must not drive security). That graph's envelope carries the
foundation's handler BODIES (`TOGGLE_BODY`, `TOKEN_GEN_BODY`, …); a contributed node whose handler is a NAME (resolved
against the contributing module's action table in the main graph) has no resolver there. So the guide's promise — "the
control and its handler are the module's, and the section is the frame the host composes" (`docs/guides/modules.md` §4,
`D-408`/`C-21`) — holds for the PAINT and not for the CONFIGURATION.

**Proposed fix shape.** Resolve a contributed node's NAMED handler against the CONTRIBUTING module's action table inside
the operator graph (its `ctx` that module's), keeping the isolation: the agent still cannot dispatch the operator graph,
and the security controls stay host-only (`FR-11` §4). Acceptance rows in FR-18.

**Why MED.** Every module that declares a settings section hits it the moment its control must actually change something —
which is the only reason to contribute one. The replica works around it with its own Settings PANE (two surfaces where the
reference has one).

## D-35 — HIGH (runtime tabs): every runtime stage page carries the SAME authored node ids, and no page-scoped lookup answers — a module reads an earlier page's node
**STATUS `2026-12-13` (final) — RESOLVED upstream** by **CH-243** (`0ae41fc`, `D-504`: `RenderNodeDescriptor.pageId`), and
ADOPTED here: the open path mints runtime rows and authors their pages, every stage read/write is page-scoped, and the suite is
green with several runtime pages standing. The timing rule (`read AFTER the apply`) is in `FR-17`. The historical narrative
below is kept for the record.

**PRIOR STATUS `2026-12-08` — was OPEN upstream; kept for the record.** Found while adopting CH-242's runtime tabs (`ctx.tabs.open(key, {target,label,id})`
+ `ctx.render.stage(pageId).author(forest)`); the failed adoption attempts and the isolating probes are the evidence
(`FOUNDATION-UPDATE.md` SIXTY-SEVENTH, `RCA-runtime-tabs.md`, `foundation-requests/FR-17-runtime-page-scoped-lookup.md`).

**Symptom.** With two or more runtime pages standing, the module's stage content is authored **for the active page but
read from the first page**: a DOM read by the authored id (`document.getElementById('stage-rich')`, or a `byId(tree, id)`
walk over `tree.allNodes()`) resolves an EARLIER document's page. In the replica's rich flow this made the no-arg
rich-text read return the wrong page's editor (empty) and write that empty value back to the model — two checks failed
while every model-driven check passed. The authored-id index itself is ambiguous: the runtime's own id lookups answer the
first node with that id across the staged pages.

**Reproduction (measured, three probes).**
1. `Tab probe`: `open('document', {target:'probe-page', label:'Probe Row', id:'probe'})` → committed, `focus` → committed,
   `list` shows the row active, `close` removes it; `ctx.render.stage('probe-page').author([...])` → accepted and the
   content reached the DOM. **The door is sound.**
2. `Page probe` (one document): open → author → mode switches → rich save → external edit — the page and its forest
   survive every step.
3. Multi-page probe: open `home`, `architecture`, `workflow` (three rows, three pages, each authored with the SAME ids
   `stage-title`/`stage-view`/`stage-edit`/`stage-rich`/`stage-diff`), then a rich save: the pages **accumulate** and none
   is removed. A read of `stage-rich` then returns the FIRST page's node, not the active one's.

**Foundation cause.** The runtime-tab contract makes the module author the SAME forest shape into every row's page
(`ctx.render.stage(pageId).author(forest)`), and the contract offers no way to scope a node lookup to a page/space:
`ctx.node(descriptor)` resolves the module's stage handle for the *composed* stage, not a page's node by id; the client
`tree.allNodes()` walk and the runtime's id index both answer the first node carrying an id. So a module with N runtime
pages has N times the same authored ids and no sanctioned way to address one of them — `D-503`'s pages are per-row data,
but the *node vocabulary* inside them is not.

**Proposed fix shape (upstream; one of).**
(a) **A page-scoped node resolver**: `ctx.node({kind:'stage', pageId})` answering a handle whose `tree`/`clientAPI` are
scoped to that page's forest, so `getElementById`-style reads (or `elementForNodeId`) resolve within the page.
(b) **An authored-id namespace per page**: the foundation composes each runtime page's shell with a page-scoped id
prefix (the module's authored ids remain its own, the DOM ids carry the page), and the module's `ctx.node(pageId)` handle
translates.
(c) **A documented rule plus a scoped query**: the id index answers a LIST of nodes per authored id (with the page/space
on each), and the render surface exposes `nodesIn(pageId)`; the module then never uses a global getElementById.

**Acceptance rows.** Two runtime pages authored with the same authored ids; a page-scoped read of `stage-rich` on page B
returns B's node (not A's); a global read either refuses or answers per-page with the page named; the replica's rich flow
passes with two or more pages standing.

**UPDATE `2026-12-09` — CH-243 (`0ae41fc`, `D-504`) landed the resolver, and the replica measured it.** The guide's own
descriptor shape (row id as `template`, authored id as `nodeId`, the page as `pageId`) answered **null** for all four
variants tried, from a UI action, on a row whose open/focus committed and whose page was authored (`author accepted`,
seven nodes). The resolver's own guards (`runtimeStageRow` by target, `runtimeStageRow.row.id === template`,
`resolveString(pageId)`) narrow it to the descriptor's row-id spelling, the page shell's authored id, or the record
reading at the call's instant — recorded in `FR-17` with the exact calls. The gap is therefore **narrowed, not closed**:
the accessor exists, the documented form does not answer in the replica.

**UPDATE `2026-12-09` (final) — RESOLVED by measurement; no upstream change needed.** The descriptor the resolver wants
is the guide's own, with one timing rule: `{kind:'stage', module, template:<the runtime ROW id>, nodeId:<authored id>,
pageId:<the row's target>}`, read **after** the pipeline's apply (a same-turn read finds no page in the tree — the earlier
null). With it, the replica's open path is the runtime row (`tabs.open('document', {target:'doc-<id>',…})` → `focus` →
`render.stage(pageId).author(forest)`), `stageHandle`/`stageEl` resolve the ACTIVE page's node, and the suite is green with
several runtime pages standing (`doc-architecture`, `doc-storage`). The remaining red was a **host-side painter defect**:
the apply re-installs the authored (empty) contenteditable and `paintRich`'s caret guard skipped the repaint, so the editor
was blank over a non-empty model; `reconcileRich()` (repaint on drift, after the apply) plus a blank-read guard fixed it
(`FOUNDATION-UPDATE.md` SIXTY-NINTH). FR-17 carries the readings; the guide keeps the timing note.

**Why HIGH.** Every module that wants the reference's multi-document tabs hits this the moment a second page stands with
a shared editor/read node — which is exactly the pattern the replica (and any document-tab app) uses.

## D-34 — MED (module surface): a tool handler could not answer a promise (the door returned it raw) — RESOLVED at `afcb142` (CH-231)

**STATUS `2026-12-07` — RESOLVED upstream** in CH-231 / foundation decision `D-493` ("async module tools: the door
awaits a thenable and a rejection is the same `handler-threw` refusal"). The replica adopted it the same pass and
retired its workaround (`FOUNDATION-UPDATE.md`, FORTY-SEVENTH).

**Symptom.** A main-half tool whose handler answered a promise reached the executor's door as the promise itself:
`invoke` returned `handler(args)` raw, only a SYNCHRONOUS throw became the closed `handler-threw` refusal, and the MCP
dynamic handler did `const value = invokeModuleTool(...)` then `text(value)` — `text` is `JSON.stringify`, and
`JSON.stringify(Promise.resolve(x))` is `{}`. An async tool answered `{}` (and its rejection escaped as an unhandled
rejection), never its value.

**Reproduction in this replica.** Every engine tool needs `ctx.service('gnosis').request(...)`, which is a promise. The
replica had to answer a cache/pending marker and deliver the real value from a module event (`gnosisCrudCache`,
`gnosis.last`, `inflight`, the `gnosis-crud`/`gnosis-result` events) — an agent had to poll, and the pane had to listen.
Measured: with `verify-gnosis-live.mjs`'s single-call assertions, the query tool answered
`{"status":"pending","query":"architecture"}` and six CRUD tools answered `pending`/`refused` on their first call.

**Foundation cause (as it stood).** `src/main/modules/index.ts`'s `invoke` returned `handler(args)` unawaited and its
`catch` saw only a sync throw; `src/main/mcp-server.ts`'s dynamic tool and alias handlers rendered
`invokeModuleTool(...)`'s answer without awaiting it; `src/shared/module-contract.ts`'s `ctx.tool` declared a sync
return.

**Fix shape (as landed upstream).** The door recognises a thenable and settles it —
`Promise.resolve(answer).then(v => v, e => refuse('handler-threw', toolName, message(e)))`; the two MCP handlers await
the door; `ctx.tool`, `ModuleExecutor.invoke`, `ModulePort.invoke` and the handler maps state
`unknown | Promise<unknown>`; the `keys` chord's act awaits the same door. Evidence: the foundation's `I-9b`
(integration) and `M-6` (live MCP) rows — an async value, an async rejection read as the SAME refusal value, and the
sync control.

**Replica outcome.** The 14 engine tools are `async`, the cache/pending machinery and the `gnosis-crud` event are
deleted, and the live battery asserts a FIRST-call settled answer (main **150/150**, live Gnosis **12/12**).

## D-33 — MED (performance): node-state resolution is recomputed on every read (the click's largest remaining frame)

**STATUS `2026-12-07` — RESOLVED in provident-ssr 0.7.1 (`d344b2f`, CH-230: "the state memoization is pinned,
verified and measured"), with CH-229's single-read press-time pane census.**

**Resolution, measured.** The click CPU profile's `stateFrom` fell from **53 ms to 4.5 ms**; the real click's DOM
paint is **152 / 91 / 91 ms** (first / after-idle / immediate, was 255 / 181 / 174) and the open's internal total is
**132 ms** first / **67 ms** warm (get 130 / 66 + paint 2 / 1). The remaining render frames are `diffMinimal`
17.7 ms, `emitOne` 11 ms, `emitElements` 10 ms, `contentHtml` 7.8 ms.

**Symptom.** After CH-225 the click's render is ~180 ms of CPU, and its single largest frame is `stateFrom`
(**53 ms**), followed by `diffMinimal` (36), `emitOne` (20), `emitElements` (17) and `contentHtml` (13). The app's
own paint is 2–4 ms.

**What `stateFrom` is.** It is the node's **tree-state resolution** — `prototype` / `unplaced` / `in-tree` /
`destroyed` — the answer to "does this node stand in the displayed tree?", read by the supervisor's dispatch,
compile, diff and emit passes:

```js
// node_modules/provident-ssr/dist/core/node.js (~596)
get state() {                                  // a GETTER: every read recomputes
  const child = this.stateChildAnchor()        // anchors.find(...) — a scan, every read
  return this.stateFrom(child, 0, new Set())   // a fresh Set per read, then the walk:
}
stateFrom(child, depth, seen) {
  const parentAnchor = linkOf(child).anchorsOf('parent')[0]
  ...
  return owner.stateFrom(ownerChild, depth + 1, seen)   // walks to root / component / content anchor
}
```

**Why it is expensive.** The getter is **unmemoized**: every `node.state` / `node.isInTree` read allocates a
`Set`, scans the node's anchors for the state child, and walks the **entire ancestor chain** (O(depth) anchor
lookups). The runtime reads the state repeatedly per render — the dispatch paths (`supervisor.js:402/473/1478/
1915`), the compile pass, the diff and the emit — so the cost is `nodes × reads × depth`. The replica's graph is
**206 live nodes** with a click that **dirties 41**, at a depth of ~6–10 (root → zone → pane → body → list → row):
tens of thousands of anchor hops and thousands of short-lived `Set`s per click. The state itself only changes on
**structural** events (attach/detach/reparent/component resolution), not on a content/dirty turn.

**Why it compiles 41 times.** The flush's pass-2 is **per dirty node**, not one pass over the dirty set:
`runPass2AndFlush()` (`node_modules/provident-ssr/dist/core/supervisor.js` ~706) iterates `pass2Dirty` and calls
`node.compilePath()` / `node.compile(focusedSlice(node))` **once per node**. The replica's document change dirties
41 nodes because its `renderAll` re-mounts **every pane forest and the stage** on an open — measured ids:
`tabs-landing-page`, `stage-document`, `nav-slot-0`, `doc-nav-list`, the nav row nodes, `tab-rows`,
`crosslinks-list`, `search-list`, `history-list`, `gnosis-query-list`/`status`, and the stage/tab ancestors. So 41
compiles × ~80 state reads each ≈ **3,280 reads**, exactly the multiplier seen.

**What produces ~80 reads per compile — and why they repeat.** Each dirty node's compile is not node-local:
`focusedSliceFor(node, all)` (`supervisor.js:89`) builds the slice as the **node + its whole ancestor chain +
every descendant** (a stack walk over `node.children`). `compile(slice)` then resolves the states of the slice's
members. So every dirty node re-reads the **same ancestors** (`app-surface`, `tab-rows`, the zones, the panes,
the body slots) and the **same container subtree** again:
- the nav/cross list containers are dirty *and* their rows are dirty, so the container's compile reads the rows and
  then each row's own compile reads them again (and its ancestors);
- the `left`/`stage` ancestors are in every descendant's slice, so their state is re-resolved on each of the 41
  compiles.
That overlap — the identical ancestor and container states recomputed per dirty node — is the 3,280, and it is
exactly what a **generation-keyed getter cache** removes (the state is unchanged by a content turn).

**Two levers, one on each side.** The foundation's **getter cache** removes the repeat reads (the 53 ms). The
consumer lever has landed: `renderForOpen` paints the tree (marker + Recent), the cross-links and the stage and
**skips** the search pane, the history forest and the gnosis status — dirty 41 → **39**, open 128 → **93 ms** warm,
click 172–277 → **111–182 ms**. The remaining dirty nodes are the changed surfaces **and their ancestors** (the
runtime dirties the ancestor chain of every authored root), so the compile count and the state getter are the rest.

**Fix shape.** Memoize the resolved state per node for the current attach generation (invalidate on attach/detach/
reparent/component-resolution, not on content writes), or resolve all states in one pass with a shared stack/`seen`
and cache the parent-anchor lookup. A cached generation key would remove the 53 ms from every click.

**Replica impact.** None directly (the render is the host's); the app's graph size is what makes the unmemoized
walk measurable (206 nodes). The consumer-side lever is the node count/depth, not the app's own work (2–4 ms).

## D-32 — MED/HIGH (performance): a real DOM click re-renders the whole graph; `provident.dispatch` diffs

**STATUS `2026-12-06` — RESOLVED in the foundation at `75340b1` (CH-225, "one render strategy for a click and a
dispatch: dirty-slice DOM events, batched applies, gated after-turns"), verified at `e3054ea`.**

**Resolution, measured (`npm run profile:click`, page-side paint).** Real clicks now paint in **255 ms** (first from
the landing), **181 ms** (after an 11 s idle) and **174 ms** (immediate) — from 1949 / 1227 / 1209 ms. The MCP
dispatch path and the DOM path share one render strategy. A consumer consequence: an apply made from an event
handler is gated to an after-turn, so the gnosis pane's status moved to a pipeline mount (green again).

**Symptom.** Every document switch made by a **person's click** takes >1 s, although the same switch driven
through `provident.dispatch` is ~90 ms. The pane/tools layouts are correct; the cost is the click's render.

**Measured (page-side MutationObserver, `npm run profile:click`; the stage title's actual change).**

| interaction | DOM paint |
|---|---|
| first click from the landing (cold) | **1949 ms** |
| click after an 11 s idle | **1227 ms** |
| immediate click | **1209 ms** |

The same open through `provident.dispatch` (the app's own timings): get 90 ms + paint 1 ms ≈ **91 ms**; after the
stage moved to `ctx.render.stage().author`, its paint is 1–2 ms. So the ~1.2 s is **not** the app's work.

**CPU profile of the click** (`Profiler`, 2.2 s around `element.click()`): `diffMinimal` **390 ms**, `emitOne`
**254 ms**, `emitElements` **212 ms**, `renderProducingProcess` 69, `contentHtml` 54, `rebuildIdIndex` 53,
`compileLocal` 49, `compile` 35, `applyCommand` 21 ms — a **full render** of the graph, warm. The MCP
`provident.dispatch` path on the same page diffs (~30–90 ms), so the two entry paths render differently.

**Cause.** The DOM event path (`DomAdapter` → `handleDomEvent` → `dispatchEvent` → `flush()` → `mergePass2()` →
`render()`) takes a full render after the click; the `provident.dispatch` tool's path does not (it diffs the
dirty slice). CH-224 version-gated the **layout** paint but did not make the DOM click's graph render incremental.

**Fix shape.** Route the DOM event's post-dispatch render through the same dirty-slice/incremental path the
dispatch tool uses (or the pipeline's apply) — one render strategy for both causes. A module cannot affect this:
the render is the host's, and the app's action is already ~90 ms.

**Reproduction.** `npm run profile:click` (its own profile and instance; prints the three paint figures).

## D-31 — MED (performance): a client half's broker call pays ~750 ms while the same tool over MCP is 2–13 ms

**STATUS `2026-12-07` — RESOLVED at CH-229/CH-230 (`d344b2f`), verified on provident-ssr 0.7.1: the client read is
**66 ms warm / 130 ms cold** (was ~750–970 ms) and the after-11 s-idle click is **91 ms**; the 750 ms wake-up no
longer reproduces.**

**Symptom (the record).** Opening a document (a `rag_get_document` call, a session write and a tab focus from the
client half) took **1.65 s** end to end, and the user's measurement was ">1 s". Direct MCP calls to the same tools take
**2–13 ms**, so the main half is not the cost; the client half's calls are.

**Measured (`npm run profile:open`, fresh profile, real dispatch).**

| step | cost |
|---|---|
| direct `module:astrographer-app.rag_get_document` over MCP | **7 ms** |
| direct `rag_health` / `data.read` / `data.write` over MCP | 2 / 13 / 9–11 ms |
| client `app.call('rag_get_document')` inside the open | **797–848 ms** |
| client realm-store write (`['session']`) | ~755–880 ms |
| client `app.tabs.focus('doc-current')` | ~760–880 ms |
| the app's paint (`renderAll`) | **136–149 ms** |
| stage title visible to the probe's read | ~1.9 s |

**Post-CH-225 figures (the click render is now the largest remaining):** the client→main read is **110 ms** warm
and **197 ms** cold (the cold wake-up), the app's paint is **2–4 ms**, and the click's **render** is **~180 ms** of
CPU (`stateFrom` 53, `diffMinimal` 36, `emitOne` 20, `emitElements` 17, `contentHtml` 13 ms). The cold read wake-up
is this defect; the render is the runtime's own pass.

**The round trip, isolated — and the RCA (measured with the broker journal).** The broker journal puts the tool
event and its reply at the **same millisecond**: `module:astrographer-app.rag_get_document` arrives at the main at
`t0 + 58–74 ms`, and its `:reply` is written at the same `at`. The client's promise still resolves at
`t0 + ~1000 ms`, and the **dispatch that carried the click took 832 ms**. Dispatch timings in the same app:
**first dispatch after boot 783 ms, second 33 ms**; a second document open (after the first) 59–91 ms. So the
document call is **not** the 800 ms: the first graph dispatch's render (the cold first turn) is, and the async
read/session/tab replies queue behind it in the renderer. A warm-up call at 0.8 s cost 10 ms but did not stop the
next cold turn; Chromium's background/occlusion-throttling flags do **not** change it.

**The after-idle case (the "switch Home → Architecture after reading" report).** The first client call after the
renderer has been idle pays a wake-up that grows with the idle: measured **808 ms** first after boot, **382 ms**
after a 12 s dwell, **81–90 ms** immediately after another call. A no-op `requestAnimationFrame` keep-alive in the
app's client (it runs only while the window is visible) kept the page's task pipeline active: after the same 12 s
dwell the open is **73–75 ms** (get 73 + paint 2). The first open from the landing still pays the cold first
dispatch (~800 ms).

**What the replica did about it.** The open path now starts the tab focus and the session write **in parallel**
with the document read (neither needs the body), which cut the internal total from **1654 ms to ~940 ms** (the
cold first turn's ~800 ms and the paint's ~140 ms remain).

**Two consecutive opens (same instance, fresh profile; the corrected figures).** The whole open, not the dispatch:

| open | get (client call) | paint (renderAll) | total |
|---|---|---|---|
| 1st, from the landing page after the app render | **810 ms** | 134 ms | **944 ms** |
| 2nd, switched to another document 3 s later | **125 ms** | 133 ms | **260 ms** |

So the second open was **~260 ms, not <100 ms** (the earlier "59–91 ms" was the dispatch time only), and the first
open from the landing was **~940 ms**. **AFTER the stage moved to the pipeline** (the app's stage is one
`ctx.render.stage().author` intent instead of fifteen applies): the second open is **91 ms** (get 90 + paint 1)
and the first is **813 ms** (get 811 + paint **2 ms**) — the app's paint is gone from the open path; the remaining
cold ~800 ms is the first dispatch's full render (below). The 2.5 s CPU profile of an open splits it in two: the runtime's first
render frames (`stateFrom` 277, `diffMinimal` 241, `emitOne` 158, `emitElements` 131, `renderProducingProcess`
79 ms) and **`(idle)` 1335 ms** — the renderer waiting on the client-call IPC, not on the data (the read is
answered at the door in the same millisecond it arrives).

**Where the cold first dispatch's 800 ms goes (CPU profile, `npm run profile:dispatch`).**

| frame (runtime bundle) | self time |
|---|---|
| `stateFrom` (state resolution over the graph) | **447 ms** |
| `diffMinimal` (the diff/commit plan) | **382 ms** |
| `emitOne` (DOM markup emission) | **255 ms** |
| `emitElements` (element emission) | **202 ms** |
| `renderProducingProcess` | 66 ms |
| `rebuildIdIndex` | 46 ms |
| `compileLocal` / `compile` | 43 / 35 ms |
| `contentHtml` (HTML serialization) | 40 ms |

The second dispatch is **33 ms**: it diffs only the dirty slice. So the first turn pays a **full render of the whole
app graph** (state resolution + diff + emission), not the data path — the read is answered at the door in the same
millisecond.

**Why it is a foundation concern.** The tool is proven fast at the door (MCP 7 ms); the delay is on the
client-half → main → client reply path (preload IPC / broker turn), and it is charged per call at interaction
time. A fix on the channel's first-turn scheduling would remove it from every client action; a consumer cannot
avoid the read (the document body) or the paint.

**Reproduction.** `npm run profile:open` (launches its own profile and instance; prints
`get=… paint=… total=…` and the per-call timings).

## D-30 — HIGH (framework integrity): a module's registration timing disables every pane affordance, including the foundation's own

**STATUS `2026-12-05` — RESOLVED in the foundation at `878f259` (CH-218, "pane affordances resolve on the press
they receive, not by a page-wide re-bind"), verified live at `099c6fc` (CH-220) after a whole-dist refresh and on
a fresh profile.**

**Resolution, measured (real DOM, CDP drags; now `npm run verify:panes`, 4/4).** The zone strip drag widened
`#left` 120 → 180; pressing the `pane-doc-nav` grip revealed its drop (90 × 520) and the drag moved the pane
from `pane-in-left` to `pane-in-right` (and the return drag put it back). The foundation's own `menus` pane is wired again in the same run. The guide (CH-220 / D-482)
now states the guarantee: the controls resolve on the press they receive; a dead grip after a fresh install
points at a stale renderer/profile, not a missing wiring step. The client-only UI split the replica had planned
as a workaround is **not required** — a late full-stack module leaves the foundation's affordances intact.

The RCA below is kept as the record of the defect.

**Symptom.** With the demo's modules seeded, every host-composed pane's affordances are inert — grips do not
drag, the four drops never act, the pane strip does not resize, the collapse control does nothing. **The
foundation's own `menus` pane is dead too.** Nothing in the app can restore it; the zone strips (authored in
the envelope) still work.

**The isolation (same build, same fresh profile, only the seeded set varied).**

| seeded set | `move-pane-menus` listeners | panes wired |
|---|---|---|
| `menus` (foundation only) | `pointerdown,pointermove,pointerup,pointercancel` | yes |
| `menus` + `astrographer-gnosis` (client-only) | same | yes |
| `menus` + `astrographer-template` (client-only) | same | yes |
| `menus` + `template` + `gnosis` | same | yes (all three panes) |
| `menus` + **`astrographer-app`** (entry **+** client) | `(none)` | **none — including `menus`** |

Deterministic. The only variable that kills the framework's own affordances is the presence of the
full-stack module; client-only modules never do.

**Measured (real DOM, CDP `DOMDebugger.getEventListeners`).**

| Node | Foundation's own app | The replica with the full-stack module |
|---|---|---|
| `move-pane-menus` (grip) | `pointerdown,pointermove,pointerup,pointercancel` | `(none)` |
| `move-pane-<pane>-right` (drop) | `click,click,click,pointermove,pointerup,pointercancel` | `(none)` |
| `resize-pane-menus` (strip) | `pointerdown×4, click, pointerover/out/move` | `(none)` |
| `collapse-pane-menus` | `click,click` | `(none)` |
| `zone-left-vertical` (zone strip) | `pointerdown,click` | `pointerdown,click` |

`provident.list_targets` agrees (`handlers: []` on the grip/drop/strip), and the renderer console says
`pane census: '<pane>' not composed — no-container` for every composed pane, including `pane-menus`.

**RCA (the chain, each link measured).**

1. The boot affordance install (`startPaneMove`, the strip/collapse installers) runs after the first envelope
   load, over the panes that exist **then**. With client-only modules the whole set is composed at ~3.4 s and
   everything wires.
2. A full-stack module's client frame is delivered in a **later batch** (~9 s): its entry (main half) is
   activated first, and the client frame follows. With it present, no pane is composed at the install time —
   not even the foundation's `menus` pane (the timeline shows 0 grips at 3.9 s, 35 at 9.1 s).
3. The late `startModuleShape` composes the chrome, but `composePaneTemplates` registers `hostTemplates` **only
   when its own `runtime.contribute` added nodes** (`if (answer.added.length > 0)`). The templates composed on
   the first document load add nothing on the later pass, so `hostTemplates` stays unset;
   `composePaneCensus` takes the `no-container` arm and refuses the panes.
4. `startPaneMove` is only re-run `if (census.added.length > 0)`; the census refused, so it is not re-run. The
   same holds for the strip/collapse installers.
5. The full-stack module's late document reload also detaches any JS listeners already installed; authored
   graph handlers survive (the envelope's zone strips keep working), which is why only the JS-installed pane
   affordances die.

**Why this is a framework defect, not a consumer bug.** The foundation's own pane is collateral: the pane
affordances are framework-owned chrome, and a different module's *declaration shape* (entry + client vs
client-only) must not be able to switch them off. The invariant should be: **every composed pane is wired,
regardless of module registration order or shape, and the wiring is restored after any document reload.** The
seed/refresh guidance cannot fix this — the same failure reproduces on a whole-dist refresh with a fresh
profile and no descriptor.

**Fix shape (foundation).**

- register `hostTemplates` whenever the template's container stands — the `live.has(templateId)` early arm
  already does; the “already composed, `contribute` added 0” case does not;
- re-run the move/strip/collapse installers on every composition where the **composed set changed**, not only
  when the census added panes (or make the installers total and idempotent over `composedPanes`);
- re-install the boot listeners after any document reload, including the ones `Runtime.replace` performs, or
  resolve elements lazily inside the installers;
- add the regression to the pane-drag battery: a full-stack module registered after boot must leave the
  foundation's own pane affordances wired.

**Replica impact.** The demo's pane drag/resize/collapse are dead; zone resizing works (`zone-left-vertical`
answers `zone resize`, left 120 → 160) and pane placement still moves through the realm `panes` record. The
replica's planned workaround is architectural on its side (split the UI into a client-only module and keep a
thin data/tools client), but the framework must not require that shape of a downstream.

## D-29 — MED (synthetic surface): the pane chrome's controls carry no graph handlers
**STATUS `2026-12-13` (final) — RESOLVED upstream** (the two-route design; `CH-247`, landed in `0.1.3`), and MEASURED here: the
host-composed chrome control now appears in `provident.list_targets` WITH a graph handler (`collapse-pane-crosslinks`), so an
agent can reach the same act an operator's click performs. Pinned by the suite row
`the pane chrome control carries a graph handler (D-29 two-route)`. Original finding below.

**PRIOR STATUS `2026-12-05` — was OPEN; kept for the record (resolved by the two-route design, CH-247).**

**Symptom.** The foundation now composes every host-arm pane's chrome: the head row, the grip, the four
positioned drops, the collapse control and the resize strip (`composePaneTemplates`). The controls are real
DOM elements with ids (`move-<pane>-<position>`, `collapse-<pane>`, `resize-<pane>`), but their
`provident.list_targets` rows show `handlers: []`, and `provident.dispatch` on them answers `results: []`:
the pane does not move, collapse or resize. The moves are installed as DOM listeners, so the MCP synthetic
surface cannot reach them — the project's whole "full synthetic-event access" premise fails for the new
pane/zone controls.

**Measured.** `provident.list_targets` → `move-pane-inspector-left`, `collapse-pane-inspector`,
`resize-pane-inspector` each carry `handlers: []`; `provident.dispatch {cssId:'move-pane-inspector-left',
event:'click'}` → `{results:[]}` and `pane-inspector` stays `pane-in-top`. `provident.dispatch` on the app's
own authored `pane-collapse` handler still answers, so the gap is the host-composed chrome, not dispatch.

**The store IS the agent route (verified).** Placement is a realm record: `provident.data.read
{path:['panes']}` shows every pane's `{zone, height, width, bounds}`; `provident.data.write
{path:['panes','pane-doc-nav','zone'], value:'right', tier:'file'}` commits (the `panes-must-stand`
constraint passes) and the pane repaints into `pane-in-right`; writing `'left'` returns it. So an agent can
move and size a pane, but not through the controls an operator uses.

**Proposed fix shape.** Either (a) install a live graph handler on the drops/collapse/strip alongside the
DOM listener, so `provident.dispatch` runs the same act (the drops' authored `props.pane`/`props.zone` are
already the operands), or (b) state in the guide that the chrome is DOM-only and the store records are the
supported synthetic route — with the same sentence in the pane/zone section.

**Replica impact.** The replica drives pane placement through `['panes']` in its suite (moved right and
back). Its four panes are now the content-only arm, so their chrome is the host's — and with it the
DOM-only controls: collapse/move/resize are not `provident.dispatch`-reachable (the store is the route).
**D-30 is the more severe neighbour:** when a full-stack module registers late, even the DOM listeners were
missing, so the controls were dead to a person as well. **CH-218 fixed that path** (the controls resolve on the
press they receive); this finding is the *synthetic* one and remains open — re-measured at `099c6fc`: the four
nodes still carry `handlers: []`, `provident.dispatch` on the drop answers `results: []`, and the pane stays in
its zone.

## D-28 — LOW (documentation): the DOM→handler argument rule is unstated (DOM access itself is lawful; measured)
**STATUS `2026-12-13` (final) — RESOLVED upstream (docs)**: the argument rule is stated in `docs/guides/modules.md:205-209` — a
value-bearing control (`input`/`textarea`/`select`) passes its `value` as the handler's first argument, and a contenteditable
passes none. The measurement below stands as the record of how it was found.

**PRIOR STATUS `2026-12-05` — was OPEN (docs only); resolved by the guide's argument-rule section.** `REVISED`: the first filing's "no module-side DOM read" was WRONG and is
withdrawn — see the measurement. The replica now ships the rich editor on the DOM read; what remains is the guide's
silence on the handler-argument rule (and the optional HTML content binding).**

**Symptom.** The DOM→graph bridge computes a handler's arguments from the event target:

```ts
// src/renderer/runtime.ts:384-392 (handleDomEvent) — the same rule in secure-panels.ts:838-843
const extra = domEvent?.target && 'value' in domEvent.target
  ? [String((domEvent.target as HTMLInputElement).value)]
  : []
this.supervisor.dispatchEvent(node.id, eventName, ...extra)
```

So only a control with a `value` (`<input>`/`<textarea>`/`<select>`) hands its text to the handler.
A `<div contenteditable>` `input` calls the handler with **no arguments**. The guide never states this
rule (`docs/guides/modules.md` §3.1), so a module author learns it only by measurement.

**The correction (measured).** A client half **can** read the DOM. The client half is evaluated with
`new Function` in the renderer's realm (`extensions.ts` `evaluate`), and the admission scan
deliberately permits the bare `window` — *"a DOM global a client half may lawfully use"*
(`src/main/modules/admission.ts:44-50`, D-15); it refuses only the privileged bridge spellings
(`window.provident`, `ipcRenderer`, …), and the guide says the gate is not a sandbox. Measured from
the replica: a client handler reading `document.getElementById('stage-title').textContent` wrote
`dom: Architecture / object` into the status row. A contenteditable's `innerHTML` is therefore
reachable the same way; the missing handler argument is a convenience, not a capability boundary.

**What IS still missing (the honest rich-text limit).** The runtime's DOM adapter renders a node's
`content` as `textContent` (`node_modules/provident-ssr/dist/core/adapters.js:179, 190, 211`), so
**HTML cannot round-trip through the graph**: `content` is text, and there is no authored HTML
content binding. A module can set `element.innerHTML` directly — but that content is no longer
graph state: `provident.get_markdown` and the app's own diff/persistence read the model, and this
repo's UI constraint treats DOM-authored UI as a review finding. So a *rich-text* surface needs one
of: a sanitized HTML content binding in the graph (foundation feature), or an explicit decision that
a module may own an authored element's `innerHTML` and sync it into its model.

**Reproduction.** Author a `div` with `contenteditable` and an `input` handler: the handler receives
no args; reading `document.getElementById(<authored id>).innerHTML` returns the edited markup. The
replica's textarea works because `value` is forwarded.

**Proposed fix shape.** Document the handler-argument rule in the guide (one sentence; the current
silence is the actual defect). If rich text is wanted as first-class framework UI, add a sanitized
HTML content binding; otherwise a module-managed `innerHTML` is app-layer and outside the "graph is
the surface" rule.

**Replica impact.** The markdown textarea stands; the page diff needed no DOM read (`rag_diff`).
No foundation patch.

## D-27 — LOW (documentation): the render-surface section contradicts itself (RESOLVED at `e73b8e8`)

**STATUS `2026-12-05` — FIXED by the guide regeneration (CH-211); the stale sentence is gone.**

**Symptom.** `docs/guides/modules.md` §3.1 says, at the end of the event/handle paragraph: *"A
full dynamic forest-replacement API is still not exposed; the event/handle path is the supported
live repaint surface."* The next paragraph introduces the runtime forest surface (`D-464`) as
exactly that API, with `pane`/`stage`/`mount`/`withdraw`. A reader who stops at the first sentence
concludes the opposite of what the page then documents.

**Cause.** The sentence predates D-464 and was not removed when the surface landed (the same
commit corrected the builder and settings paragraphs).

**Proposed fix shape.** Replace the sentence with the two-route statement: the event/handle path
is the live repaint surface for authored nodes; the runtime forest surface is the full-control
route for replacing a pane body/stage page. One sentence, docs-only.

**Replica impact.** None; the replica uses the surface and the guide's next paragraph is correct.

## D-26 — LOW/MED (observability): a module that fails to activate is listed as installed, with no refusal (RESOLVED at `87c294f`)

**STATUS `2026-12-05` — FIXED IN THE FOUNDATION (`87c294f`, CH-200 / D-463), VERIFIED.** Each
`module.list` row now carries `status` read from the executor's activation table at the call.
Measured from the replica on a fresh profile:

- `astrographer-app` → `status: {"loaded":true}`;
- a probe module installed valid → `status: {"loaded":true}` and its tool published;
- the same module updated to a malformed `entry` → the update answers
  `rejected: entry-malformed`, and `module.list` now answers the row with
  `status: {"loaded":false, "refusal":{"reason":"entry-malformed","subject":"Unexpected token ')'"}}`
  and the tool is gone.

The stored record still carries no verdict; only the answer projects. The suite asserts the
app row's `loaded:true` (`module.list projects the activation status`). The body below is the
filed reading.

**PRIOR STATUS `2026-12-05` — OPEN; measured at `74f75d9`.**

**Symptom.** A module whose `entry` (or `client`) fails to compile is still returned by
`module.list` as an ordinary census row. Its tools are absent from `listTools`, its panes are
absent from the graph, and the only statement of the cause is a stderr line from the boot:
`[provident-main] boot census: 'astrographer-app' refused — entry-malformed: Invalid or
unexpected token`. An MCP client (the natural consumer) cannot see the refusal, so the failure
reads as "the module's features silently disappeared".

**Reproduction.** This pass: a backslash in a template-literal-hosted `entry` produced a real
newline inside a JS string. `module.list` returned the row
`{name:'astrographer-app', version:'3.0.0', capabilities:{…}}`; `listTools` had no
`module:astrographer-app.*`; the renderer graph had no `pane-doc-nav`; the verify suite failed
with those absences (not with the compile error).

**Cause.** `src/main/mcp-server.ts`, the `module.list` handler (line ~637) projects the census
store rows to `{name, version, capabilities, disabled, quarantined}`. The executor's activation
answer — `{ok:false, reason:'entry-malformed', subject: message(error)}` from
`src/main/modules/activation.ts` — is consumed by the boot and logged, but is **not** part of
the row the tool answers, and there is no `module.status`.

**Proposed fix shape.** Add a `status` field to each `module.list` row (or a `module.status`
tool): `{loaded: boolean, refusal?: {reason, subject}}`, read from the executor's activation
table at the call. Keep the stderr line. Add an acceptance row: install a module whose entry is
malformed; `module.list` names `entry-malformed` for it and the tool is not published.

**Replica impact.** None to the shipped build; the module compiles. The app cannot mitigate
the missing surface; it can only be careful to compile its halves (it now does in a battery
step).

## D-24 — BLOCKER: a standing module's event subscriptions are dropped by the ready-handshake re-send (RESOLVED at `74f75d9`)

**STATUS `2026-12-05` — FIXED IN THE FOUNDATION (`74f75d9`, CH-199 / D-462), VERIFIED.** The two
shapes were taken: `frameKey` (a canonical, key-sorted spelling of client/policies/constraints/
requests) makes an identical re-delivery a non-bump, and `clearEventSurface` is now the only
path that withdraws `ctx.events` handlers (on `withdraw(module)` or a changed client source).
The replica deleted its 250 ms re-subscribe watchdog and the fresh-session event battery now
passes 14/14 (app batch added a History-pane row) with no workaround (`npm run verify:event`). The body below is the filed reading.

**PRIOR STATUS `2026-12-04` — OPEN in the foundation (`c42b41a`, CH-198); worked around.**
This is the root cause behind every "the event never repaints" reading in D-23.

**Symptom.** A module's client half registers `ctx.events.on(...)` handlers during module
evaluation. A main-half tool then emits a module event (`ctx.events.emit('corpus-changed', …)`);
the event is dispatched, recorded by the broker journal (`delivered peer`) — and never
reaches the client handler. A client-originated event (one the realm itself raises) still
works, so the paint path and the bus look healthy while every main-originated model event
is lost.

**Reproduction.** The replica's client subscribes to `module:astrographer-app.corpus-changed`
and logs the event's `span`. In one fresh session:
- the boot event (`span=event-1`, the 5-document seed) is handled once;
- `create_document` via MCP emits the second event (`span=event-3`, 6 documents, journaled
  `delivered peer`) and **the handler never runs**;
- a main-half `setTimeout` ping at 2.5 s is journaled and never handled either;
- adding an off-then-on re-subscribe watchdog makes the same create event arrive 1 ms after
  emission and the new row appears with no click (`PASS the create repaints the tree on the
  event`).

**Cause.** Two halves compose the defect:
1. `src/renderer/module-channel-client.ts`, the `provident.registration` handler: for a
   module whose declaration already stands it calls `bump(frame.module)` **before**
   `options.evaluate(merged)`. `bump` runs `for (const off of eventSubscriptions.get(module)
   ?? []) off()` and then deletes `eventSubscriptions` and `eventSurfaces` — every
   client-half subscription the module made, including `pane-rendered`/`stage-rendered`.
2. `src/renderer/extensions.ts`, `CapabilityRouter.registerModule`: a re-delivery of the
   SAME client source is an explicit no-op (`if (standing === source) return { registered:
   false }`), so the module is **not** re-evaluated and the subscriptions `bump` dropped are
   never restored.

The frame that triggers this is the `IPC_READY` boot re-send (`src/main/main.ts`: one
`moduleChannel.pushRegistration(full ?? …)` per active module). So every module that
subscribes in its client half loses its subscriptions shortly after boot; the boot corpus
event that lands before the re-send is the only one that arrives.

**Proposed fix shape.** Choose one, in order of preference:
- **Do not bump an identical re-delivery.** Compare the frame's `client` source (and the
  rest of the frame) with the standing declaration before `bump`; a same-source frame only
  merges metadata and leaves the evaluated half, its actions and its subscriptions alone.
- **Preserve the subscription set across `bump`.** `bump` exists to drop *policies, pending
  calls and once-marks*; the module's own `events.on` registrations are not turn state and
  should survive a metadata re-send.
- **Re-evaluate after a bump**, so the dropped subscriptions are re-made by the module's
  own evaluation (heavier, and it would reset the module's closure state).

Add an acceptance row: a module registers `ctx.events.on` in its client half, the
`IPC_READY` full frame is re-delivered, and an event the main half emits **after** the
handshake still reaches the handler.

**Replica workaround (used `c42b41a`..`c42b41a`; REMOVED at `74f75d9`).** While the defect
was open, the client half re-registered its three subscriptions on a 250 ms off-then-on
watchdog. CH-199 landed the fix, the watchdog is deleted, and the client now subscribes once
at evaluation. The filed workaround is kept here as the record of what the defect cost.

## D-25 — LOW (documentation): the stage-builder return contract is unstated (RESOLVED at `721b798`)

**STATUS `2026-12-05` — FIXED IN THE GUIDE (`721b798`, CH-201).** The template section now states
that the builder is called once with no arguments and must answer a non-empty page-id string;
anything else is `template-stage-not-a-page`, with no stage-table entry and no `stage-rendered`.
The settings fill region is stated beside it (`settings-<module>-<id>`). The filed body follows.

**Symptom.** A module's declared `templates[].stage` names an action. The host calls that
action with **no ctx** at composition time and requires a non-empty page-id string; an action
that returns an object (or throws on undefined ctx) is refused `template-stage-not-a-page`,
the template gets no entry in the stage table, and the module never receives a
`stage-rendered` event. Nothing in `docs/guides/modules.md` states the builder's call shape
or return value, so the failure is silent at the module (no event) and only visible in the
composition's refusal list.

**Cause.** `src/renderer/renderer.ts` `composeStageTable` calls `action.fn(undefined as never)`
and accepts only a non-empty string. The replica's `tab-view-current` action did real render
work and returned `{status}`; it had to be rewritten to tolerate an absent ctx and answer
`'stage-document'`.

**Proposed fix shape.** Document the builder contract beside the `templates` capability row
("called once at composition with no ctx; returns the authored stage page's id"), and/or
surface the refusal in the module's own journal so a module can see that its stage was not
seated. **Replica status:** fixed in the replica (`tab-view-current` returns the page id and
only does render work when a ctx is present).

## D-23 — P0: the module cannot repaint on an event (RESOLVED in the replica; root cause D-24)

**STATUS `2026-12-04` — RESOLVED IN THE REPLICA; THE REMAINING FOUNDATION ROW IS D-24.** The
fresh-session event battery (`npm run verify:event`) passes 13/13: an agent create, a delayed
second create, rename, import and delete repaint the tree and the open stage with no click and
no Refresh, and the subscription outlives the ready handshake (CH-199). The handle,
descriptor, current-runtime resolution, write/render turn and host re-emission all work; the
long-standing failure was that the client-half subscriptions were dropped by the ready
handshake (D-24). The rows below are the read-through that led to that measurement.

**PRIOR STATUS `2026-12-04` — PARTIALLY RESOLVED, CHECKED.** CH-189/191 landed the targeted
`pane-rendered`/`stage-rendered` events, the live `ctx.node(descriptor)` handle, and replaced
the render-path `structuredClone` with a function-preserving container copy. The replica now
uses the events and `ctx.node`, and the clone is no longer the issue. **The event repaint
still fails in a fresh open+create session** (the render event handle exists but the module
client/descriptor state is split across instances; the corpus event paints in one instance
and the render event in another). The rows below are kept as filed, read through this note.

**Original symptom.** The replica renders every pane/stage value from the module and the main half
pushes the whole corpus on `corpus-changed`, but the event cannot paint: event/delivery
callbacks receive data only, `onRender` is gone, and a captured action ctx is stale after
its dispatch. An MCP-created/imported document updates the module's model but the tree row
appears only on the next action (or the Refresh control). The module owns the data and the
model, not the paint.

**Reproduction.** `create_document` via MCP; the broker journal shows the event delivered
with the new corpus; the module sets its model and `pending`; `renderAll` on the captured
runtime does not change the DOM; the Refresh action (a fresh ctx) paints it. A second
measurement: the module's render function **does** emit `module:astrographer-app.onRender`
(the event is observable in the broker journal), and an authored `render-trigger` action
clicked by the event does run — but its closure sees `current:null` while the open action
had set `current:architecture`: the tab/stage composition had re-evaluated the module's
client half, splitting its state/action closures. The event handler's own log reads
`event no-runtime` even after the open action ran `begin(ctx)` — the event subscription and
the action table are not one closure. A second attempt read the current id off the authored
`stage-document` node (the tree the module wrote) and asked an action to fetch and repaint;
the action/tree binding was not the live one. The render writes to a different state/tree
than the live one.

**Cause.** `src/shared/module-contract.ts` (`ClientHalfCtx`: `graph` at registration only,
no runtime mount/patch/withdraw); `src/renderer/extensions.ts` (no host `onRender`; the
module emits its own bus event, which is not the same seam); `provident-ssr` `ops.js`
(`children`/placement blocked at the state-slice boundary); the event callback has no
`tree`/`clientAPI`. **AND** a module client half's state/actions are not one authority
across a tab/stage shape recomposition: the later render action sees a reset closure.

**Requested fix.** See `foundation-requests/FR-14-module-render-surface.md`: a live render
handle in event callbacks, a host `onRender` hook, or a runtime pane/stage `render(forest)` /
`mount`/`withdraw` surface that composes authored nodes through the host's merge path, **and**
module client state/actions that survive a shape recomposition (or are re-bound to the same
state).

**CH-193 check (`7b48949`).** The handle is now documented as persistent across turns and
compositions (`tree`/`clientAPI` resolve the current runtime on every read). The replica
holds the handle from `pane-rendered` and paints from `corpus-changed`. The instrumentation
reads `corpus event handles=4` and `corpus painted=true`, **but the visible DOM is
unchanged**. So the turn-scoped-handle cause is fixed in the API; the remaining failure is
that the handle/paint belongs to a different module client instance/runtime than the
visible one (the two closures from the registration/recomposition split). The data handoff
is not the issue. **CH-198 check (`c42b41a`).** The singleton/verbose apply/SSR/re-emit surface is landed; a
direct handle apply renders the visible node. The module’s event-paint attempts (handle paint,
render-event flag, second module event, compact/class variant) did not make the event row
deterministic; the class/compact variant regressed the main suite and was reverted. The
remaining gap is the module event subscription/paint ordering, not the foundation surface.

**CH-195 check + module-side pass (`f37a2b6`).** Slot visibility is now class-based (the
handle's apply ignores `css.style` but applies content/classes); the event payload is compact
(the full corpus exceeded the broker cap). The fresh event row still does not show; the direct
row apply (content+classes) lands, so the residual is the module’s event paint invocation.
 The event handler now sends a compact payload
(the full corpus exceeded the broker cap), contains per-slot writes, resolves the known pane
descriptor at event time and retries once. The fresh create still does not show the row; the
direct handle apply does (`applied`, `dirtied node-629` = visible `nav-slot-0`). The residual is
the module's slot style/content paint sequence, not the foundation surface.

**CH-195 check (`f37a1b6`).** The event-path apply is the runtime's synchronous write/render
turn. Direct measurement: applying content to `nav-slot-0` from `corpus-changed` returned
`{"status":"applied","dirtied":["node-629"]}` and `node-629` is the **visible** slot. The
foundation handle/write/render is correct. The module's normal `renderAll` in that handler is
still not observed (a later paint or a stale-doc pane event wins); the residual is module-side
event-paint sequencing, not the foundation surface.

**CH-194 check (`92c1699`).** `ctx.node` resolves the current renderer (resolver
`resolveCurrentNode`); the replica gets a live handle for the known pane descriptor in the
`corpus-changed` handler (`painted=true`). **`provident.get_node_state` for `nav-slot-7`
still reads `content:""` and `style:"display: none"` after the event** — the handle is
current, but the event-path `clientAPI.apply` did not write/render. The remaining ask is a
write/render turn for the event path (or an apply that schedules the render).

**Earlier handle contents measured:** `node=node-627`, `tree.allNodes().length=207`,
`nav-slot-0` present — so the handle is the live node tree with the pane internals, not a
clone. The paint still does not reach the DOM because the handle closes over the **runtime
object of the instance that called `ctx.node`**; the visible DOM belongs to the other
instance/runtime. The node is right; the runtime binding is wrong.

**Replica status after the update.** The module stores the portable descriptor from
`pane-rendered`/`stage-rendered` and calls `ctx.node(descriptor)` on `corpus-changed`; the
clone fix and the live handle are in place. A fresh open+create still does not repaint
(the descriptor resolves in one client instance, the event arrives in another); the
Refresh control or the next action paints. The remaining ask is one stable module client
instance/state across the render-event and corpus-event paths.

## STATUS AFTER THE SECOND 2026-12-04 UPDATE (`8098709`, CH-178..187)

- **D-21 — CLOSED** by CH-178 (the ready frame re-sends whole). Verified: a UI edit reaches
  the main half and `rag_get_document` reads it back.
- **D-22 — CLOSED** by CH-178 (`TabsDoor.focus`). Verified: a document tab is active and
  its stage target shows.
- **D-10 — CLOSED for the HTTP half and the public names** (CH-180/183/187): HTTP POST 2/3
  publish/call module tools; `--app-namespace=rag` + `publicTools` publishes `rag.query`
  while `module:` names remain. The internal `:` spelling and the SDK warning remain.
- **D-9 — SUPERSEDED by ruling (CH-182/185), and USED:** native menu items are declined;
  the app's menu is the `menus` **pane**, and the replica injects a File → Import item
there (tool + dialogue).
- **D-15 — RESOLVED as a guide correction (CH-179):** the scan already names bridge
  tokens, not the bare word.
- **D-16 — CLOSED** by CH-184: `app.modules.json` + `update:on-change`, fresh-profile
  disable, path refusal.
- **D-3 / UR-09 — still open:** family shape/authority/constraints did not land.
- **D-14 / UR-08 — DECLINED:** `ctx.call` remains own-module; the event bus is the
  inter-module channel.
- **D-12/D-13/D-17/D-18/D-19 — partial:** installed census/HTTP/aliases landed; the
  remaining fidelity items are still open.

The earlier status block and rows below are the prior reading.

**Feature requests drafted from this list:** [`foundation-requests/README.md`](foundation-requests/README.md)
(FR-01..FR-13, with a defect↔request mapping and a suggested landing order).

---

## STATUS AFTER THE 2026-12-04 FOUNDATION UPDATE (`df5a5a5`, D-439 / CH-177)

The foundation landed most of the drafted requests. This section is the current reading;
the rows below are kept as filed and read through it (`RCA-8(c)`).

**Landed and verified by the replica:**
- **D-2** — `capabilities.storage` + `ctx.storage` (C-18/D-403, client D-426). The replica's
  corpus is persisted at `profile/modules/astrographer-app/corpus/corpus.json`.
- **D-3** — `capabilities.families` (C-19/CH-150). Landed; not exercised.
- **D-4** — `capabilities.styles` (C-20/CH-152) + published tokens (CH-166). The replica's
  `.astro-*` sheet is composed by the host.
- **D-5** — the stage carries the id `stage` (D-397/CH-143); `demo-contents` is retired.
- **D-7** — pane completeness (FR-07 closes at CH-145; pane-zone check CH-172; axis CH-146).
- **D-8** — `capabilities.zones` (CH-156).
- **D-11** — `capabilities.settings` section (C-21/CH-154).
- **D-20** — `npm run build:foundation` (D-439/CH-177) excludes the sample; the deploy
  re-measures the artifact set (`menus`, no `demo`) and fails by name. A fresh profile has
  nothing to uninstall.
- **D-14 (partial)** — the module event bus (D-375) gives module-to-module notifications;
  call/request remains own-module only.

**Partially landed / still open:**
- **D-1 → D-21 (new, HIGH)** — `ctx.call` exists (D-367) but is **refused for UI actions
  after `IPC_READY`**: the ready-time census re-send pushes `{module, client}` only and
  replaces the full registration frame, emptying the realm's `requests`. The replica does
  not use `ctx.call`; it uses the client storage door. See D-21 below.
- **D-6 → D-22 (new, MED)** — the tab door (C-22/CH-155) can open/close a module's declared
  template but has **no activation/focus member**; `open` commits `active:false`, so the
  landing row stays active and the stage paint hides the opened target. See D-22 below.
- **D-9 (partial)** — dialogues landed (C-23/CH-159/164); **native menu items are still
  absent**.
- **D-10** — public tool names still `module:<n>.<t>`; the HTTP dynamic-tool capture-map bug
  is unchanged (the replica's verify still uses stdio).
- **D-12, D-13, D-15, D-16, D-17, D-18, D-19** — not re-measured in this retry; read them as
  the pre-update filings.

---

## D-21 — HIGH: `ctx.call` from a module action is refused after the ready handshake

**Symptom.** A client half's `ctx.call('rag_get_document', …)` from an **action** answers
`{status:'refused', reason:'call-undeclared'}` even though the manifest declares the
request; the same call made at **client registration time** answers correctly.

**Reproduction (the replica's first retry).** The tree/search/editor actions called
`ctx.call`; every action call was refused. A registration-time probe to the same tool
answered (broker journal: `call-1` → `call-1:reply`, `status:'answered'`). The action's
answer was written to the history node: `call:refused:call-undeclared`. The broker journal
carried **no call event** for the action (the client refuses before dispatching).

**Cause.** At `IPC_READY` main re-sends one frame per active module as
`{module, client}` only (`src/main/main.ts`, the census re-send). The realm's
`declarations.set(frame.module, frame)` **replaces** the full activation frame — which
carried `requests`, `policies` and `constraints` — so `declarations.get(module).requests`
is `[]` and `callFor` answers `call-undeclared` without a broker event. The foundation's own
call test calls at registration, so it cannot see this arm.

**Proposed fix shape.** At `IPC_READY`, send `registrationFrame(record.manifest)` (the same
builder the activation uses), or merge the frame rather than replace it. Add an acceptance
row that calls from an **action after** `IPC_READY`.

**Replica workaround.** The app uses the **client storage door** (`ctx.storage('corpus')`,
C-18/D-426) for the corpus; the main tools remain for MCP.

## D-22 — MED: a module cannot activate/focus its own tab

**Symptom.** A declared template is seated in the strip, but `tabs.open(key)` commits a row
with `active:false` and the `TabsDoor` has no focus/activate member. The landing row stays
active and the stage paint hides the opened document target. A document-tab replica is
therefore not expressible: fixed templates only, and no way to make one current.

**Cause.** `src/renderer/tabs-door.ts` (`open` → `record.commit({... active:false})`) and
the `TabsDoor` interface (`list`/`open`/`close` only). The guide states "no activation
member exists".

**Proposed fix shape.** Make `open` activate the row, or add `focus(key)`; define what the
paint does for a module-opened key. Add a row that opens a module template and asserts the
target is shown and the row is active.


Severity: **BLOCKER** = an entire Astrographer subsystem cannot be built as a module;
**HIGH** = a visible/core behaviour is missing; **MED** = a feature is degraded;
**LOW** = an ergonomic or honesty gap.

---

## D-1 — BLOCKER: a module's client half cannot call its own main half (no renderer→main request route)

**Symptom.** A module UI cannot ask its main half for anything. The only sanctioned
client surface is `graph`, `action`, `onDelivery`, `store`, `log`
(`src/renderer/extensions.ts`, `ClientHalfCtx`). A main half's `tool` is reachable only
from MCP (`module:<name>.<tool>`), never from the renderer. The client's `store` is the
renderer's separate WASM store (`src/shared/store-realm.ts`, no `filePath`;
`src/renderer/renderer.ts` passes `realmStore`), while the main half's `store` refuses
every verb `reentrant-call` (`src/main/modules/activation.ts`, `refusingStore`).
Main→client deliveries exist (`src/main/module-channel/writer.ts` →
`src/renderer/module-channel-client.ts`), but only a write to the **main** store fires
them, and nothing a module can do writes that store.

**Reproduction in this replica.** Every pane is client-side data because a UI request
cannot reach `astrographer-tools`' seven tools; the replica carries an independent
in-memory corpus in the client and a second one in main. The gnosis pane cannot call the
engine; the editor cannot commit through the main store; search cannot use the main
retrieval engine.

**Cause.** `src/shared/module-contract.ts` (`ClientHalfCtx`: five keys, no invoke);
`src/main/modules/activation.ts` (main `store` refusals; listener `main` receives only
the address); the two halves stand on different stores by design (`D-343`).

**Proposed fix shape.** Add a client→main request route scoped to the module that owns
it (e.g. `ctx.request(tool, args)` routed through the channel to the module's own
`tool` handlers, gate-checked at the turn), or expose a per-module RPC member in the
manifest whose address and payload the host validates. The two halves should share one
module-scoped data surface (D-3) rather than two stores.

---

## D-2 — BLOCKER: no sanctioned persistence or filesystem capability

**Symptom.** A module cannot read or write a file, and cannot persist anything across a
restart. There is no `fs`/`storage` capability; the `file` tier is durable "with no
path" (`src/shared/store-realm.ts`); the main `store` refuses all verbs; the main half
has no read path at all.

**Reproduction.** Astrographer's RAG store (`provident-rag*.json`), template store
(`provident-template.json`), operator settings and module registry are all file-backed.
In the replica the corpus, edits and template live in graph state and vanish on restart;
`astrographer-tools.edit_set_content` writes only an in-memory map.

**Cause.** `src/shared/module-contract.ts` (`StoreSurface` is the host's profile store;
`activation.ts` refuses it); `src/main/data/types.ts` (durability without a path);
`src/main/data/surface.ts` (declared roots/tier guard); no capability in
`ModuleCapabilities` (`src/shared/types.ts:271-295`).

**Proposed fix shape.** A declared, host-owned storage capability with a per-module
root (e.g. `capabilities.storage: {root: 'astrographer'}` + a synchronous main-half
`ctx.storage.read/write`), bounded and path-contained by the host, with an inverse at
deactivate. The contract already has the service door as the precedent for a
host-owned capability with an allow-list.

---

## D-3 — BLOCKER: modules cannot declare data families, store roots or record shapes (PARTIAL; the shape half advanced at `1d00780`)
**STATUS `2026-12-13` — RESOLVED** for this project's needs: families are declared, minted and repaired (`D-466`/`D-467`), and
their `authority` member is documented (`module` default, `module+agent`; `docs/guides/modules.md:313-315`, UR-09's closure). The
replica uses both (`workspace`, `session`, the template store). Original text below.

**STATUS `2026-12-05`.** **The constraint is the shape.** Both halves register their own store
constraints at the module's start (D-466 client, D-467 main); the `workspace` family declares no
`record`, and the record is **created by registering `workspace-shape`** — the registration's
repair writes the default `{topK:10}` (a boot-only profile proves it). No declarative
`shape`/`placeholder` member is requested. **Landed since:** the agent write route (D-469, `authority:module+agent` + omitted-host root
routing), the pair/listener lifecycle (D-468/D-470; released on withdraw and on a changed client
source), and the store listener that repaints on an agent write (D-470). No family item remains;
the corpus stays in the storage door by design. The body below is the filed reading.

**Symptom.** The app's declared roots are a literal union handed at boot
(`src/main/main.ts`, `declaredRoots: [...tabsDeclaredRoots(), ...viewDeclaredRoots()]`).
A module cannot add a family (documents, links, display state) or a declared root; the
data surface refuses a declared root at another tier and only a *declared* root is
validated.

**Reproduction.** Astrographer's `display` family, document records, links and
templates have no module expression. The replica stores all documents as authored graph
content, so the record engine, the MCP `provident.data.*` surface and the tab/display
persistence cannot see them.

**Cause.** `src/main/view-record/index.ts` (roots and families are foundation-owned);
`src/main/tabs-record/index.ts`; `src/main/data/surface.ts`;
`src/main/data/types.ts:150-153,212`.

**Proposed fix shape.** A `capabilities.families` declaration `{address, tier, shape,
placeholder?, constraints?}` admitted by the registry and composed into
`declaredRoots`, with ownership checks and per-family write authority. This is the
data-layer analogue of the pane declaration.

---

## D-4 — HIGH: no CSS, stylesheet or theme-token contribution

**Symptom.** A module cannot add a rule or a token. It may only author `css.style`
(inline) and classes that already exist in the shell's single `<style>` block
(`src/renderer/index.html`). Astrographer's pane/editor/hover-preview styling depends on
app CSS and its 15-token theme layer.

**Reproduction.** Every replica node uses the foundation's classes (`pane-frame`,
`pane-head`, `pane-body`, `card`, `hint`, `btn`) plus inline `css.style`. There is no
way to express `.pane-head`, `.stage-doc`, current-row, hover or disabled styles; the
replica uses inline font/colour properties and accepts that it cannot add the app's
own rules.

**Related engine inconsistency (workaround recorded):** a runtime `apply` of
`css.style` with an **object** adds an un-serialised layer and the attribute renders
empty; authored `css.style` objects work. The replica passes a **string**
(`'display: block'`) instead. See `provident-ssr` `dist/core/node.js` (`apply` adds
`{css:{style:value}}` raw) vs `dist/core/legacy-handlers.js` (`cssValue` serialises
objects).

**Cause.** `src/renderer/index.html` is the only stylesheet; `ModuleCapabilities` has
no style member (`src/shared/types.ts`); the theme mechanism is foundation-owned
(`src/shared/theme.ts`, `view-shape.ts`).

**Proposed fix shape.** A module stylesheet capability, scoped by a module attribute
(the host injects a `<style data-module="...">`), plus a token-override declaration
that composes into the theme family. Short of that, document that a module may only
use the foundation's class vocabulary.

---

## D-5 — HIGH: the stage is a single foundation-owned placeholder; no app-owned stage

**Symptom.** The stage has no id, record or paint; the foundation authors exactly one
id in it, `demo-contents` (`src/shared/demo-envelope.ts`), and the demo module fills it.
A module can contribute under `demo-contents`, but cannot create its own stage region,
own the stage, or suppress the foundation's demo pages.

**Reproduction.** The replica's landing and five document sections are contributed
under `demo-contents`; the foundation demo's landing, counter, gutter, echo and theme
cards remain in the same stage. A clean app stage would require disabling the `demo`
module (an operator/profile action, not a module capability).

**Cause.** `src/shared/demo-envelope.ts` (`DEMO_CONTENTS_ID`); `docs` D-328;
`PLACEHOLDER_IDS` is a closed four (`src/renderer/secure-panels.ts`) and the stage id is
not among them.

**Proposed fix shape.** Declare stage regions (`capabilities.stage` or a placeholder
domain with an app-owned id), and a documented way for an app to replace/suppress the
demo contents (e.g. a profile seed that disables shipped modules, or an
`app-contents` placeholder the demo only fills when unclaimed).

---

## D-6 — HIGH: tabs cannot be driven by an app — no dynamic document tabs

**Symptom.** Modules may declare **fixed** tab templates at boot
(`capabilities.templates`), but the tabs record's seats (`order`, `landing`) and six
constraints are foundation-owned; a module may not append or reorder; a template
declared by a post-boot `module.install` never stands (templates are seated at boot
only, `src/main/main.ts`; the realm's stage table is boot-census-only); and there is no
client API to open/focus/close a tab for a document.

**Reproduction.** Astrographer opens a tab per document, persists tab order, restores
display state per tab and focuses via `provident.focus`. The replica has no document
tabs: the tree/editor swap stage sections. A single fixed "Documents" template could be
declared, but it cannot track the open document.

**Cause.** `src/main/tabs-record/index.ts` (seats/constraints, `template-key-owned`);
`src/renderer/renderer.ts` (stage table composed at boot from census templates).

**Proposed fix shape.** A module tab API: `ctx.tab.open({key,target,label,stage})`,
record writes routed through the owning module with inverse at withdraw, and post-boot
template registration (re-seat + realm re-read).

---

## D-7 — HIGH: module panes are second-class in the layout

**What a module pane does get:** record mint, head/body/collapse/grip discovery, move
drops, status indicator (`src/renderer/renderer.ts` `composePaneCensus`).

**Missing:**
1. **Resize strip** — the handle list is a fixed foundation literal
   (`PANE_DRAG_HANDLES`), `rebindAll` walks only it, and the composition has no
   `attachHandle` member despite comments claiming one. A module pane cannot be resized.
2. **Record-driven placement** — the arrangement turn loops `DECLARED_PANE_IDS` (the
   foundation's pane set), so writing a module pane's record `zone`/`index` does not
   re-parent it. The replica declares each pane's zone up front.
3. **Focus** — there is no pane focus family; `provident.focus` is a tab act.

**Reproduction.** The replica's six panes stand in their declared zones and collapse,
but none has a resize strip; a `provident.data.write` of a pane's `zone` (an agent or an
app writer) would not move it.

**Proposed fix shape.** Compose resize handles from pane declarations (the drag table is
already composed); loop the composed pane set in the arrangement turn; add a pane-focus
seam if focus is part of the app contract.

---

## D-8 — MED: zones are a closed four; no zone capability

The four zone nodes and axes are authored/closed literals (`src/shared/demo-envelope.ts`
ids `top|bottom|left|right`; `LAYOUT_ZONE_AXES`; the four collapse controls; the pane
fill-axis table). A module can put panes in the four but cannot add a zone. Astrographer
uses the same four, so this is a limitation on *full* customizability rather than a
replication blocker. Proposed: a declared zone capability with axis, size source, node
authoring and strips.

---

## D-9 — MED: no native menu, dialog or new IPC/preload route

The foundation has **no native application menu at all** (`Menu.setApplicationMenu(null)`)
and no dialogs; the preload bridge is a fixed literal and the module admission refuses
`window`, `ipcRenderer`, `contextBridge`, `ipcMain`, `webContents` textually. Astrographer's
File → Import…, Import folder…, Settings and Panes menu cannot be expressed.

**Reproduction.** The replica has no File/Import menu; `astrographer-tools.import_markdown`
accepts a markdown **string** (an agent/API path), not a file picker.

**Proposed fix shape.** Declared menu/command contributions (id, label, accelerator,
action) applied by the host's own `Menu` build, and a host-owned open-file/directory
capability that returns selected paths to a module main half. Otherwise state that the
native menu/dialog surface is shell-owned and not modularizable.

---

## D-10 — MED: MCP tool namespace cannot mirror the app's contract (RESOLVED: aliases + HTTP landed; the colon is documented)

**STATUS `2026-12-05`.** `publicTools` aliases and the HTTP dynamic-tool arm landed (CH-180/183/187; the replica publishes 21 `rag.*` names and calls them over StreamableHTTP). The guide now states that the internal `module:<name>.<tool>` identity stays and the alias is the app surface; the strict-client colon warning remains cosmetic. The body below is the filed reading.

A module must publish `module:<name>.<tool>`; `provident.*` is refused
(`foundation-tool`), the app's `rag.*`/`edit.*`/`gnosis.*` names cannot be claimed, and
the foundation's HTTP transport drops dynamic module tools after the first POST (the
shared `registered` map is consulted per fresh per-POST server). Strict MCP clients also
warn that `:` is not a conforming tool-name character.

**Reproduction.** The replica's tools are `module:astrographer-tools.rag_query` etc.;
`npm run verify` uses stdio because HTTP lists no dynamic tool.

**Proposed fix shape.** A declared public tool-name mapping (module tool → app name)
admitted by the host, or a documented app namespace; fix the HTTP capture-map scoping
(`src/main/mcp-server.ts` dynamic arm); decide the namespace spelling (`:` vs `.`).

---

## D-11 — MED: the settings/security surface accepts only one module contribution

A module can declare a tool **group** (`capabilities.groups`), and the operator roster
paints one toggle for it — at **boot only** (`src/renderer/secure-panels.ts` composes
the roster in its constructor). There is no way to contribute a settings row, a control,
a token field or an app pane into the settings modal; grants are manual-UI-only and
cannot be driven by a module.

**Reproduction.** Astrographer's `settings` pane (enabled panes, default document,
top-K, editing mode, RAG store management) and its security panel have no module
expression. The replica has no settings pane.

**UPDATE `2026-12-10` — the SETTINGS half is LANDED and in use; the SECURITY half stands by ruling.** `D-408`/`C-21` landed
`capabilities.settings` as a declared SECTION (`{id, label}`) whose fill region is the module's own authored ids
(`settings-<module>-<id>`, the host pins no value store), and the replica uses it (`{id:'search', label:'Search'}`) beside
its own Settings PANE, which holds the controls and writes its `workspace` family through its own tools. What remains
host-only is deliberate: the token, the exclusion list, the group grants and the journal cap are the foundation's
operator-only surface (a module may not declare a control that writes them, FR-11 §4). So D-11 is RESOLVED for the
settings-contribution half and CLOSED-BY-RULING for the security half — the reference's "security panel" is not a module
feature.

**Proposed fix shape (as it stood).** A settings-row/control contribution (`capabilities.settings`)
painted by the foundation's settings surface with declared types and a commit route; make
the roster recompose after post-boot groups.

---

## D-12 — MED: capability parsing is asymmetric between seeded and installed modules

`parseCapabilities` (`src/main/mcp-server.ts`) keeps only
`tools/hooks/transforms/groups/panes/templates`; an **installed** module's census row
loses `listeners`, `services`, `placeholders` (seeded artifacts carry the full JSON,
`src/main/modules/seed.ts`). Also `facts().placeholders` is hard-coded `[]`
(`src/main/main.ts`), so a `coeffects.placeholders` declaration can never be satisfied.

**Reproduction.** The replica is seeded, so it avoids this; an equivalent `module.install`
of the same manifest would lose its listeners/services in `module.list` and in any
post-boot re-install path.

**Proposed fix shape.** Carry the full `ModuleCapabilities` in the census row; populate
`facts().placeholders` from the registry.

---

## D-13 — MED: `capabilities.hooks` and `capabilities.transforms` are declared but never executed

Both members are in the contract (`src/shared/types.ts`) and parsed, but no code under
`src/` runs a module hook or transform. A module author reading the contract would
expect otherwise. (The old fork's router had both; the foundation's module system has
no execution path.)

**Proposed fix shape.** Execute them (with the render-time transform parity and the
render-hook containment the old design specified) or remove the members and state the
omission.

---

## D-14 — MED: no module-to-module API

Modules cannot import or call each other. Cross-module coordination is only possible by
convention over shared authored node ids (this replica's tree/search/directly write the
stage sections by id) or through the shared client store (D-1's separate store). There
is no declared dependency beyond `requires`/version ordering and no data handshake.

**Proposed fix shape.** A module service/registry (`ctx.modules.call(name, op, args)`)
with the resolver's dependency graph and the same gate checks.

---

## D-15 — LOW: the host-API token scan is textual and blocks legitimate text

`admitSource` refuses the bare token `window` anywhere in a module's text
(`src/main/modules/admission.ts`). This replica's template hint originally read
"Content-window template" and the module was refused; it was reworded. The same scan is
documented as trivially evaded (`globalThis.provident`, dynamic `import()`), so it is an
honesty/ergonomics gap, not a boundary.

**Proposed fix shape.** Match member access (e.g. `window.` / `globalThis.`) or a
sanctioned API surface, and state plainly that the gate is not a sandbox (the docs
already do).

---

## D-16 — LOW: module seeding is idempotent by name, not content

`seedModuleCensus` skips a name already in the profile, even when the artifact changed
(`src/main/modules/seed.ts`). The replica needs `npm run reset` after editing a module.
Proposed: compare `version`/hash, or provide a module update route at boot.

---

## D-17 — LOW: version ranges are comparison-only; the docs' own example fails

`satisfies` accepts `> >= < <= =` and bare exact dotted numerics only
(`src/main/modules/resolver.ts`); `docs/guides/modules.md` uses `"app": "^0.1.0"`, which
is unsatisfied. Proposed: caret/tilde support or corrected docs.

---

## D-18 — LOW: two `ModuleManifest` declarations

The live contract (`src/shared/module-contract.ts`) carries `client`, `requires`,
`coeffects`; the legacy `src/shared/types.ts` manifest omits `client` (both shipped
modules intersect locally). Proposed: one declaration, re-exported.

---

## D-19 — LOW: the renderer's `apply` rejects object `css.style` silently

Recorded under D-4: authored objects serialise, runtime-applied objects render empty.
Proposed: serialise `css.style` in the apply path (or reject it by name).

---

## D-20 — INFO: the foundation's own pane/demo content cannot be removed by a module

The shipped `demo` and `menus` modules are seeded into every profile. A module cannot
disable them; an app that wants a clean stage/pane set needs a profile/module-store
pre-seed or an operator action. This is why the replica's stage shows the foundation
demo alongside the Astrographer pages. Proposed: an app-owned module census seed, or a
documented "disable shipped modules" profile recipe.
