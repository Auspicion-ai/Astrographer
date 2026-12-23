# L3 — `batteries` (`BAT-`): the harness's own attack surface, and the declared GLOBAL GAP

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** 150 lines ⟨raised from 140 by the review pass: the composition observer's
carve-out is stated here as well as in the design (§5, `F-19`) and the control's row arithmetic moved 35 → 37 (`F-18`/`F-15`)⟩
(9 local vectors + the registry gap + the two accepted exceptions) ·
**Boundary:** `app/scripts/**`. **Design:** `docs/L3/batteries/design.md` (§2 the primitives and their failure arms, §5 the defect
plan, §6 the log/redaction contract). **Interface:** `docs/L2/batteries/interface.md` (`BAT-INV-1..9`, §6's bounds). **Cases:**
`docs/L2/batteries/integration-cases.md` (`BAT-IT-01..12`) and `docs/L3/batteries/unit-tests.md` (`BAT-UT-01..12` + §2's manifest).
**Authority:** `app/SPEC-markdown-live-syntax.md` §10.7 + §11.4 (**DR-12**: the `H-3` clause — *the operator's authority is not
borrowed by the instrument*, `scripts/live-drive.mjs:535-560`) + §11.5 (**DR-13**) + **§11.11** (a/c, which correct two of this page's
premises: the caret is not free, the trigger is tag divergence).

> **AMENDED `2026-12-22` (review pass)** against `archive/reviews/2026-12-22-markdown-live-syntax-wave2-design-review.md`. The page
> gains, once and in §11.3's terms, the **composition observer's carve-out** (`F-19`): this leg adds **no listener to the product**,
> and the instrument's own counting observer on its own fixture is not the product's rule — the earlier flat sentence ("this leg adds
> no listener") contradicted the design's `imeProbe` and is withdrawn. Also corrected: the teardown row's **name** (`BAT-EXIT-1`, `F-18`)
> and the control's **37**-row arithmetic. Nothing was implemented and nothing was run.

**Markers:** `DESIGN` — **nothing is implemented, no attack was executed, and no leg was booted.** Every vector below is a **static
reading** of the harness's shipped code (`app/scripts/**`, `file:line` `READ`) plus the ruling it would violate if it landed.
**Layer declaration (RCA-12):** every vector is **APP** or **APP-fixture**; none is node-decidable. The mitigations are rows in the two
case catalogs, named per vector.

## 0. THE GLOBAL REGISTRY DOES NOT EXIST — declared GAP, no id invented

`READ`: this repository publishes **no** global attack-surface analysis and **no** `AV-xx` / `ATK-E2E-xx` registry (a repository-wide
search for `AV-\d` and `ATK-E2E` finds only the SPEC's prose *about* a review). The design-phase skill asks each local vector to map to
a global id; **complying without inventing one:** this page registers **local** vectors `BAT-AV-1…9` and leaves the global column
explicitly **`UNMAPPED — registry absent (GAP)`**, as `MDL-AV-1..9` and `STG-AV-01..07` already do. The gap is recorded in
`docs/pending.md` and the roster. **No `ATK-E2E-xx` id is cited and no battery is named as if it existed.**

## 1. Boundaries, assets, and the one asymmetry that makes this surface unusual

**This component is the only one in the corpus whose "attacker" is usually its own author.** A harness has no hostile remote caller;
it has a well-meaning agent that writes a row which cannot fail, a node that is not there, or a measurement in the wrong coordinate
space. That is why every vector below is about **producing a false green**, not about privilege escalation — with one genuine
authority edge (`BAT-AV-4`) and one genuine hazard (`BAT-AV-8`).

| # | Asset | Why it matters | What the leg holds |
|---|---|---|---|
| A1 | **the operator's authority** | the leg drives the browser's own input path and the agent's own tool doors; a row that *creates* the state it then observes has performed the claim, not measured it | `Input.*` on a real page, `editor_set`/`stage_set`/`stage_mode`/`stage_surface` on a real broker |
| A2 | **the verdict** | the gate reads **one line and one exit code**; a false green here is a false green for every product row in the corpus | the ledger, the verdict vocabulary, the exit |
| A3 | **a document** | a tool-door write is a real model write; a leg pointed at a **standing** profile would edit a person's document | a disposable profile (`/tmp/opencode/verify-live-syntax`) and a per-run bearer |
| A4 | **the gate log** | the log is read by the next agent, and the leg's evidence is JSON of what it read | a document of up to `262145` code units in `STG-IT-18`'s setup |
| A5 | **the app process** | `stopApp` SIGKILLs a **browser pid**; aimed at the wrong pid it kills the operator's own window | the profile string, `pidOwns` (`lib.mjs:489-501`), and the ownership test before the kill |

**Attacker profiles, in the order this component must resist them:** (A) **a defective row author** — the realistic one: an
`if`-guarded row, a cached coordinate, a comparison whose left side is `undefined`; (B) **the page the leg evaluates in** — anything
`evaluate` returns is *input* and may be hostile or stale (a compromised page can lie to its own instrument); (C) **a hostile
document** — the 262 KB crossing payload, and any text a row types into the model; (D) **the environment** — a stale app holding the
ports, a leaked browser from a previous leg, a slow realm port.

**Precondition, and the mitigation's foundation:** the leg runs **only** against the profile it created, with a token it minted in its
own environment (`perRunToken`, `lib.mjs:182-188`), and it never targets the demo profile. Every vector below assumes that
precondition holds; where a vector can break it, it says so.

**The control (happy path), stated so a green is not the harness's default:** a lawful run prints **37** distinct rows — 13 product
(2 of them `PARK`), 11 harness (`BAT-IT-01..11`), **1 teardown (`BAT-EXIT-1`)** and 12 primitive (`BAT-UT-01..12`), the arithmetic
`unit-tests.md` §2.1 pins — then the
capabilities line (**not** a row: `declareCapabilities` prints it, `lib.mjs:428`) and `ALL CHECKS PASSED` with `exit 0`; and
**`MDL-IT-4`'s first limb** (an honest operator types `# ` and gets an `<h1>` whose run is faded, whose model carries no markup, and
whose caret stayed where it was put) is the control every mitigation must leave green. A mitigation that reds that row has bought
safety with the feature, which is not this instrument's trade.

## 2. The local vectors

| id | Vector | Precondition / who | Impact if it lands | Mitigation, and the row that measures it | Global |
|---|---|---|---|---|---|
| `BAT-AV-1` | **A row passes on an observation it never made** — a check whose left side is `undefined`, a `?.` chain that ends in `undefined === undefined`, a node that was not in the DOM | A | **the whole gate's green becomes a claim about nothing**; the class every `BAT-F` finding belongs to | `BAT-INV-1`: every reading asserts presence first (`present`/`inPage`/`focused`/a non-null text) and an absence is a **named FAIL**; the primitives answer `{ok:false, why}` rather than a falsy value (`caretAt`, `markerRangeOf`, `textProjectionOf`) | `UNMAPPED — GAP` |
| `BAT-AV-2` | **A swallowed protocol error** (D-123): `send` resolves with the raw message, so a refused method reads `undefined` | B; today **five legs, zero error checks** (`READ`; `BAT-N1`) | the first primitive whose method a protocol can refuse (an IME probe, a composition, a permission-gated call) inverts its row: *"no render fired"* becomes *"the method was refused"* | the shared session's `send` **throws** `${method}: ${error.message}` (the `live-drive` shape, `scripts/live-drive.mjs:99-103`), `evaluate` counts, refusals are recorded on the session. `BAT-IT-04` (**both limbs**: it throws **and** `evaluate('1+1') === 2`) | `UNMAPPED — GAP` |
| `BAT-AV-3` | **A cached coordinate or a reading outliving its paint** — a `querySelector('p')` kept across the leg's own `<p>`→`<h1>` trigger; a caret offset read before a retag and asserted after | A | a row that measures the wrong block, or the right block **before** the thing it claims about; a stale box read across a re-author (`STG-`'s edge paint re-mints the surface) | `BAT-INV-4`: the block is addressed **by index** (`surface.children[k]`), a reading and its assertion are taken in the same turn, and `caretAt` reports `{ok:false,why:'lost'}` rather than a stale container. `MDL-IT-4`/`-6` print **both** offsets, so a shift is visible instead of inferred (`BAT-N6`) | `UNMAPPED — GAP` |
| `BAT-AV-4` | **A synthetic event claiming operator authority** — the leg types like a person and then asserts *"the operator typed"*; worse, a row that **writes the model** through a tool and then asserts the keystroke's effect | A (the ordinary mistake: row prose drifts into the operator's voice) | two failures at once: a **claim** the instrument cannot license (`H-3` clause 3), and a row whose "input" was the harness's own write — a tautology wearing a pass | **DR-12** (§11.4): a placement is a **precondition**, the claim is *"the caret stayed where it was put"*, and a caret-survival row carries a **real keystroke after the placement**. The manifest's limb column states it per row (`unit-tests.md` §2.1), and `BAT-IT-05` counts the leg's dispatch mix (0 pointer, n keys) so the input path is a reading, not a belief | `UNMAPPED — GAP` |
| `BAT-AV-5` | **A measurement that reds — or greens — for the wrong reason**: the caret/ink arithmetic counts the marker's characters (D-125). The ruled marker is **real text**, so every projection shifts by the run's length | A; today **ten sites** across two legs (`READ`; `BAT-N7`) | five geometry rows red for a **measurement** reason (the class `D-125` names), and — the sharper half — a caret row can **pass** while the caret moved, because both readings shifted together | **one** walk (`textProjectionOf`) with the **blind/raw pair** asserted on every projection; `caretAt`'s blind arm lands **after** the run (`P2`); the census `BAT-IT-07` forbids a second idiom, and it is **runnable today** (the red set's load-bearing artifact, `F-09`). `BAT-IT-06` is the **green target**. The re-point also moves **five existing assertions' numbers** (`verify-rich-caret.mjs:1826`, `:3120`, `:3145`, `:3352`, `:3356`), which U-BAT-3 re-derives blind (`F-06`) | `UNMAPPED — GAP` |
| `BAT-AV-6` | **A skip that reads as a pass** — a row inside an `if`, a `PARK` printed with the `PASS` shape, a row deleted to go green, a `grep` standing in for an observation | A | the RCA-11 failure mode with better manners: the gate is green because nothing ran | `BAT-INV-6` + `BAT-IT-08` (**set equality both directions**, each id once, `skipped === 0`, the verdict's `N` = the `FAIL` count) + `BAT-IT-09` (the two parks' lines **do not match** `^  PASS`) | `UNMAPPED — GAP` |
| `BAT-AV-7` | **The verdict/exit divergence, and the app that survives it** — a hand-rolled `process.exit` after a `child.kill`; a page session closed **before** `stopApp` so it has nothing to send; a **clean** exit with a leaked browser | A; today the rich leg's `finally` is `child.kill('SIGTERM')` + `process.exit` (`READ`: `:3636-3645`), and `verify-display-state.mjs` re-implements `stopApp` inline (`:123-161`, called at `:567`; its hand-rolled exit is `:603-610`) | a hung gate (D-111's 7 h 37 m) or a **green** run that hands the next leg a stale app on fixed ports | `stopApp` with the session **still open** and `browserPid` read before the page closes, its **returned report** printed as **`BAT-EXIT-1`** **before** the verdict, then `exitWithVerdict` as the last statement (`BAT-IT-11`). **The orphan is the new failure mode this leg introduces a fixture for** (`battery-fixture-verdict-orphan.mjs`, `BATTERY-EXIT-ORPHAN-1`): `battery-run.mjs`'s `killTree()` runs only from its hard and grace timers (`:82-102`), so a clean exit cannot be the proof — and `D-124`'s "saved by the `--profile` kill" holds **only** on a hang (`BAT-N12`) | `UNMAPPED — GAP` |
| `BAT-AV-8` | **The leg as a denial or disclosure lever** — an unbounded poll; a 262 KB payload printed into the gate log; a `stopApp` whose kill is not proven to own its target | A, C, D | the log carries a person's document; a poll outlives the leg's bound; a SIGKILL lands on a browser the leg does not own | every poll bounded and printing its attempts (`design.md` §6); `short(…, 320)` on every `extra`, asserted by `BAT-IT-08(f)`; `stopApp` proves ownership before the kill (`pidOwns`, `lib.mjs:489-501`, and `mine === true` gates the SIGKILL at `:546`), and the leg passes the **same** profile string its gate line names (`BAT-IT-01(d)`) | `UNMAPPED — GAP` |
| `BAT-AV-9` | **An unprovable authority claim** — the composition probe read as the composition gate; a parked exception quoted as coverage; a capability declared `dom:cdp` while the leg degraded to transport-only | A | the corpus reports a ruled-*out* behaviour as measured, which is worse than not measuring it: `FR-29`'s handoff would close on a green nobody earned | `imeProbe()`'s only lawful answers are `'unproven'`/`'refused'`, its only caller is the park printer (`BAT-UT-09(c)`), and the gate is out of v1 **by ruling** (§11.3). **The probe's own counting observer is the INSTRUMENT's, on its own fixture node — see §5's carve-out: an instrument's counter is not the product's rule** (`F-19`). `capabilityViolation` is a printed row (`BAT-IT-03`) with a zero-evaluate mutation arm, so a UI leg cannot silently be a transport check | `UNMAPPED — GAP` |

## 3. Error-log and evidence verification (every vector's assertion, named)

- **The verdict's own arithmetic** is the error log's spine: `BAT-IT-08` reconciles the ledger to the printed `N`, so a `FAIL` that was
  never recorded and a row that was never printed both red the harness's own row.
- **A refusal's word, never its payload** (`design.md` §6): `blank-over-content` and `html-not-accepted` are printed; the document, a
  run's characters, a caret's surroundings, an `href` and a token are not.
- **The session records its refusals** (`session.refusals`, `BAT-IT-04(c)`), so a later row's silence about a refusal is itself
  visible evidence rather than an absence.
- **The four teardown facts are printed with the whole `stopped` object** (`BAT-IT-11`), so a `browserGone:false` cannot hide behind a
  printed verdict.

## 4. Accepted exceptions (recorded with their recheck triggers — never a pass)

| Surface | Why it is not exercisable from a page session | Recheck trigger |
|---|---|---|
| the **true `text/html` paste** (`BAT-PARK-1`) | CDP has no paste; `execCommand('paste')` is untrusted and needs a clipboard grant; the repo's only "paste" is a selection replace carrying no flavour | `Browser.grantPermissions('clipboardReadWrite')` + `navigator.clipboard.write` of a `text/html` item + a real `Ctrl+V` is proven to deliver a `paste` event in this Electron build |
| the **real OS IME** composition gate (`BAT-PARK-2`) | no input method is drivable from a page session; `Input.imeSetComposition` exists in the protocol and **has never been invoked in this repo**, so a synthetic proxy is itself unproven — and until D-123 is fixed a refusal reads as the row's own claim | a host-side input-method driver lands, **or** `imeProbe()` answers `verdict:'observed'` with `compositionstart`/`compositionend` both counted |

Both are the SPEC's §10.6 exceptions; this page repeats them because **a vector table that omitted them would read as coverage of the
two attack classes they name** — and because `BAT-AV-9` is exactly the vector that would close them dishonestly.

## 5. What this surface cannot reach, and must not pretend to

- **It cannot authenticate its own rows.** The bearer it mints is the operator's grant; the leg is *inside* the trust boundary by
  construction (`GRANT = ['read','dispatch','data','module','code']`). Its integrity is the ledger's and the census's, not a
  capability check — which is why `BAT-IT-08` exists at all.
- **It cannot see the operator.** A synthetic keystroke and a person's keystroke are indistinguishable to the page; only the row's
  wording keeps them apart (`BAT-AV-4`). This is a property of the instrument, not a defect to fix.
- **It cannot prove an envelope fact.** Every row is APP; a green here says nothing about a pure function, and a `MDL-UT` green says
  nothing about this page (`interface.md`'s layer declaration).
- **It cannot widen a ruling.** DR-8's absence is asserted by a **census in the stage's bytes** (`STG-IT-16`, that component's row).
  **THE CARVE-OUT, once, in §11.3's terms (`F-19`): *an instrument's counter is not the product's rule*.** This leg adds **no listener
  to the product** — no `keydown`, no `compositionstart`/`compositionend`, no synthetic `keydown` def, nothing a product row could be
  read as resting on (`BAT-AV-9`). What it does add is `imeProbe`'s own **counting** observer, installed on the **fixture node the
  probe owns**, which asserts nothing about the app; its counters are proven live by a synthetic `compositionstart`/`compositionend`
  pair on that same fixture (`BAT-UT-09(a)`), never on the surface. The earlier flat sentence on this page — "this leg adds no
  listener" — was broader than the design and is withdrawn: the accurate sentence is **no listener on the product; a counter on the
  instrument's own fixture**.
- **It cannot be the gate's only detector of anything.** The one place it nearly was — the app's survival — is `BAT-IT-11`'s and
  `BATTERY-EXIT-ORPHAN-1`'s, and both are named.
