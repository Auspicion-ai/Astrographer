# L3 — `batteries` (`BAT-`): the primitives and their failure arms, the leg skeleton, the defect plan, the log contract

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** 380 lines ⟨raised from 325 by the review pass: the defect plan carries **one**
disposition per D-124 limb (`F-05`), the deferred spanning limb and its five assertion sites (`F-06`), the red set's move onto artifacts
that exist today (`F-09`) and the leg's ruled sequencing (`F-08`); those four are corrections of false statements, not expansions of
scope⟩ (six primitives with their red-first self-checks + the shared session + the leg's ten-point skeleton + three defect
fixes + the log contract + the landing plan; the `record-engine` 150-line precedent did not carry a harness contract, a gate wiring
and a defect plan at once) · **Boundary:** `app/scripts/verify*.mjs` +
`app/scripts/lib.mjs` + `app/scripts/gate.sh` + `app/scripts/battery-run.mjs` + `app/scripts/fixtures/**`.
**Authority:** `app/SPEC-markdown-live-syntax.md` §10.7 (the primitive bill) + §11.4 (**DR-12**) + §11.5 (**DR-13**) + §11.6/§11.7 +
**§11.11** (a: the caret is **not** free — the restore is the mechanism, and the undo stack's survival across a surgical swap is
**unverified**; c: the trigger condition is **tag divergence**);
the case catalogs `docs/L2/markdown-editor/integration-cases.md` and `docs/L2/stage-surface/integration-cases.md` (their ids are the
rows this leg drives, unrenamed). **Interface:** `docs/L2/batteries/interface.md` (`P0`–`P5`, `BAT-INV-1..9`, §6's bounds);
**cases:** `docs/L2/batteries/integration-cases.md` (`BAT-IT-01..12`) and `docs/L3/batteries/unit-tests.md` (`BAT-UT-01..12` +
§2's manifest).

> **AMENDED `2026-12-22` (review pass)** against `archive/reviews/2026-12-22-markdown-live-syntax-wave2-design-review.md`. Net
> corrections: **D-124(a) has ONE disposition — out of this component's fix scope, recorded unfixed, inheritor named** (`F-05`);
> **D-125's spanning limb is deferred** with the rows that need it, and the **five existing assertion sites** join U-BAT-3 (`F-06`);
> **the three fixes' red sets move onto artifacts that exist today** (`F-09`); **the leg's sequencing is the coordinator's ruling**
> (`F-08`: runnable by name from the primitives' unit, the `gate.sh` line only with the unit that turns its rows green); the
> **display leg's two edit sites are both cited** (`F-20`); `package.json` citations corrected (`F-21`); `stopApp`'s contract stated as
> its **returned report** (`F-26`); the composition observer's **carve-out in §11.3's terms and its composition counters** (`F-19`);
> `payloadLiveOf`'s scope (`F-16`) and the **dispatch counters** in `cdpSession`'s shape (`F-17`). Nothing was implemented and nothing
> was run.

**Markers:** `READ` = read in this pass, `file:line` named **at the pre-edit head** — the landing moves every line, so a reader keys
on **names**. `RECORDED` = measured elsewhere, quoted with its measurer. **`RUN`: none.** No leg was booted, no primitive written, no
fixture authored, no gate run.
**Layer declaration (RCA-12):** *every* row this leg can print is **APP**; its "pure" tier is **APP-fixture** (a detached tree built
inside the page, or a node-side string). §2's primitives are page-side function sources, so even their self-checks need the page —
**nothing here is node-green, and no row in this directory may be quoted as an envelope green.**

## 1. The file map — what the landing touches, and what it must not

| File | Sites (`READ` at this head) | The edit |
|---|---|---|
| `app/scripts/lib.mjs` | after `capabilityViolation` (`:435-442`), before the lifecycle block (`:444`) | **`cdpSession`** (P0): the shared client, `send` throwing on `msg.error`, `evaluate` counting, `objectGroup`, an `onEvent` hook, **the dispatch counters and `refusals` as DECLARED members of the returned shape** (`{ws, send, evaluate, evaluates, close, dispatch, refusals}` — `F-17`). **One implementation for every leg.** |
| `app/scripts/lib.mjs` | `BATTERY_CAPABILITIES` (`:396-411`) | one row: `'verify-live-syntax': { transport:'http', dom:'cdp', guard:'child' }` |
| `app/scripts/verify-live-syntax.mjs` | **new** | the leg: the skeleton (§3), the primitives (§2), the manifest's rows (`unit-tests.md` §2) |
| `app/package.json` | `scripts` (`:7-40`) | `"verify:live-syntax": "provident-preflight --static-only && node scripts/verify-live-syntax.mjs"`; **`check` (`:15`) untouched** (the `:22` this page used to print is `profile:open`; `verify:rich` is `:35`) |
| `app/scripts/gate.sh` | `leg_timeout` (`:33-49`) | `live-syntax) printf '900' ;;` |
| `app/scripts/gate.sh` | the assembled-app block (`:102-111`) | `want live-syntax && run live-syntax /tmp/opencode/verify-live-syntax yes npm run verify:live-syntax` — **NOT in this unit's list**: it lands with U-BAT-4, the unit that turns the rows green (`F-08`'s ruling; `want()` at `:76-82` has no "declared but not default" state) |
| `app/scripts/verify-battery-exit-unit.mjs` | after the six fixtures (`:41-89`) | one fixture + one row: `BATTERY-EXIT-ORPHAN-1` (`BAT-IT-12`) |
| `app/scripts/fixtures/battery-fixture-verdict-orphan.mjs` | **new** | print the verdict, `detach` a grandchild, write its pid, exit 0 |
| `app/scripts/verify-rich-caret.mjs` | `:11` (imports), `:62-66` (client), `:410-412`, `:1593-1595`, `:1862-1864`, `:2968-2970` (projections), `:1714`, `:2904`, `:3020`, `:3223` (walks), `:1806-1808`/`:1826`, `:3116-3122`, `:3144-3148`, `:3352-3359` (the **five existing assertions** whose numbers the re-point moves — `F-06`), `:3636-3645` (teardown) | the shared session + `textProjectionOf` + `stopApp`/`exitWithVerdict` — **behaviour-preserving on today's marker-free DOM only**; after the marker lands the five assertions are re-derived blind (U-BAT-3). **No `Input.dispatchMouseEvent` here**: D-124(a)'s 51 sites are **not** in this unit (`F-05`) |
| `app/scripts/verify-display-state.mjs` | `:306` (projection), `:343-364` (`place`), `:348`, **the duplicated teardown `:123-161` (doc comment `:123-129`, body `:130-161`), CALLED at `:567`**, and its hand-rolled verdict/exit at `:603-610` (both sites — `F-20`) | the same re-point; `place(offset)` becomes `caretAt(blockIndex, offset, {markerBlind})`'s caller; the teardown is replaced by `stopApp` at `:567` and `exitWithVerdict` replaces `:603-610` |
| `app/scripts/verify-panes-live.mjs`, `verify-release-021.mjs`, `verify-boot-open.mjs` | `:70-74`, `:142-146`, `:78-82` (clients — the second and third ranges are the corrected ones, `F-22`) | the shared session only (D-123's reach is five legs, `BAT-N1`) |
| `app/scripts/verify.mjs` | `:2344-2345` | the **pinned row's extension**: one `payloadLiveOf(data)` reading added, nothing removed (`BAT-N3`: the citation is `:2344`, not `:2343`) |
| `app/modules/**`, any test, the SPEC, `docs/L1/**`, another component's docs, the trackers | — | **not touched.** The two components' files are theirs; this leg measures them |

## 2. The primitives — signature, failure arms, and the self-check that makes each one falsifiable

All six are **page-side function sources** (a string, `evaluate`d) plus a node-side driver. The page-side half does the arithmetic
where the DOM is; the node half asserts. **A primitive that cannot fail is not a primitive**, so each line below ends with the
self-check that reds if the primitive is a stub.

### 2.1 `typeChars(text, opts)` — the per-character input path (`BAT-UT-05`, `-06`)

```js
typeChars(text, { session, delayMs = 12, max = 40 })
  → { chars: string[], delivered: number, inputEvents: number, unitsDelta: number, ms: number[], why?: string }
```
One `Input.insertText` **per character**, each awaited, with a page-side `input`-event counter and a `surface.textContent.length`
reading taken before and after. **Why per character and not one insert:** the trigger's site is the **paint path** (§11.1) and its
condition is **tag divergence** — the block's wanted element (from the model) versus its standing element (§11.11c) — so a row about
`# ` landing needs the model to pass through the intermediate states a person's keystrokes produce. Typing `# ` in **one** call
produces **one** `input` and **one** paint whose model already carries the whole run: there is no intermediate model, so the row would
be asserting a transform no operator path performs (and the leg's own §11.11c reading — one paint per input — would be unobservable).
| Arm | Answer |
|---|---|
| `typeof text !== 'string'` | `{chars:[], delivered:0, why:'text-required'}` — **no dispatch** |
| `text.length > max` | `{chars:[], delivered:0, why:'too-many', max}` — the bound is `interface.md` §6's 40, so no row can type a document by accident |
| the surface is absent or not focused | `{delivered:0, why:'surface-unfocused'}` and **the model is re-read and must be unchanged** (the caller asserts the pair; the primitive reports both) |
| a dispatch throws (D-123) | rethrown with the character index in the message; `delivered` is **never** reported as complete |

**Red-first self-check:** `typeChars('Title')` yields `delivered === 5`, `inputEvents === 5`, `unitsDelta === 5`; a single
`Input.insertText({text:'Title'})` in the same fixture yields `inputEvents === 1`. A "primitive" that is a one-shot insert reds the
first assertion. **Vacuity arm:** into a non-`contenteditable` element, `delivered === 0` **and** `unitsDelta === 0` — a primitive
that reports success from the dispatch alone reds.

### 2.2 `caretAt(blockIndex, offset, {markerBlind})` — the block-relative placer (`BAT-UT-03`)

```js
caretAt(blockIndex, offset, { session, markerBlind = false })
  → { ok, why?, blockTag, raw: number, blind: number, container: string, focused: boolean }
```
The block is **`surface.children[blockIndex]`** — an index, never a tag: a tag address goes null the moment this leg's own trigger
retags `<p>`→`<h1>` (`D-125`'s own words, and `BAT-INV-4`). The offset is applied **through the projection** (§2.4), so the two
coordinate spaces can never disagree.
| Arm | Answer |
|---|---|
| `blockIndex` not an integer, or `≥ children.length` | `{ok:false, why:'no-block', count}` — never a silent block 0 |
| the block has no text node | `{ok:false, why:'no-text'}` |
| `offset` outside the projection's length | `{ok:false, why:'offset-out-of-range', max}` — **never clamped**: a clamp is a row passing at the wrong place |
| `markerBlind:true`, `offset:0`, a block whose run is `# ` | the caret is placed **after the run's span** (`P2`: a marker counts as zero positions and the caret never lands inside) — reported as `blind:0, raw:2` |
| `markerBlind:true`, any offset ≤ the run's own length | `raw = run.length` (all run positions collapse to one) |
| the container path does not resolve after placement | `{ok:false, why:'lost'}` and the resolved `container` is printed — the retag's own failure mode, named |

**Red-first self-check:** on a marker-carrying block, `caretAt(0,0,{markerBlind:true})` and `caretAt(0,0,{markerBlind:false})` resolve
**different raw offsets** (2 vs 0); on a marker-less block they resolve the **same** offset. A placer that ignores the flag reds the
first limb; one that always offsets by a constant reds the second.

### 2.3 `markerRangeOf(blockIndex)` — the `.md-mark` range selector (`BAT-UT-04`)

```js
markerRangeOf(blockIndex, { session })
  → { ok, why?, run: string, chars: number, selected: string }
```
Selects **exactly** the block's leading `:scope > .md-mark` span's contents (`range.selectNodeContents(span)`), which is the one
selector `docs/L2/markdown-editor/interface.md` §P1 publishes — scoped `[id="editor-md-surface"] .md-mark`, **real text**. The run
**includes its separator spaces** (`<span class="md-mark"># </span>`), so `chars === run.length` and `selected === run`.
| Arm | Answer |
|---|---|
| no `.md-mark` child | `{ok:false, why:'no-run'}` — a real answer: the block was never wrapped, which is a **red for the row**, not a park |
| more than one `.md-mark` child | `{ok:false, why:'residue', count}` — `MDL-BOUND-1` says at most one; the primitive reports the violation instead of choosing |
| the run is empty | `{ok:false, why:'empty-run'}` |

**Red-first self-check:** on `<h2><span class="md-mark">## </span>T</h2>`, `selected === '## '` and `chars === 3` (the separator is
part of the run, and a row asserting `2` would encode the retired `data-mark` form). The negative arm: on `<p>Title</p>`,
`why === 'no-run'`. **The primitive is NOT the spanning instrument D-125 also asked for** (review `F-06`): `selectNodeContents` on the
run selects the run and nothing else, so a range that crosses its boundary stays deferred with §11.3's rows (`unit-tests.md` §2.2).

### 2.4 `textProjectionOf(root, {markerBlind, caret})` — **the one marker-blind walk** (`BAT-UT-01`, `-02`)

```js
textProjectionOf(rootExpr, { session, markerBlind, caret = null /* {path:[i,j], offset} */ })
  → { present, why?, text, rawText, markers: number, length, rawLength,
      blind: number|null, raw: number|null, where: string|null }
```
One page-side source, `PROJECTION`, exported from `lib.mjs` as a **string constant** so every caller evaluates the *same* function:
it walks `root`'s text nodes in document order, records each node's `{start, len}`, and **skips every node inside a `.md-mark`
subtree** when `markerBlind` is true (counting them in `markers`). The caret is addressed by a **document path** (`childNodes` indices)
because a node cannot cross the wire; an unresolvable path is `present:false, why:'no-container'`.
**This is the replacement for ten sites** (`READ`: five `pre.toString().length` projections and five `createTreeWalker(SHOW_TEXT)`
walks — `interface.md` §P5 names all ten) — **behaviour-preserving on today's marker-free DOM, which is the only sense in which the
word is used** (review `F-06`): once the marker lands, the same call answers different numbers, so the **five existing assertions** the
re-point moves (`verify-rich-caret.mjs:1826`, `:3120`, `:3145`, `:3352`, `:3356`) are U-BAT-3's to re-derive blind. **The one rule it
encodes, and the one a reviewer must check:** a caret *inside* a run
projects `blind` = the run's blind start (all run positions collapse), never `null` and never the marker's raw offset.
**Red-first self-check:** the detached fixture `<h1><span class="md-mark"># </span>Title</h1>` answers `text === 'Title'`,
`rawText === '# Title'`, `markers === 1`; a caret after `Title` answers `blind === 5`, `raw === 7`; a caret at `(runNode, 1)` answers
`blind === 0`, `raw === 1`. **Both limbs on one fixture**, so a walker that ignores the flag reds one of them, and a walker that skips
by *class name anywhere* rather than by subtree membership reds the `MDL-IT-14`-shaped fixture (a `<span class="md-mark">` nested
inside a `<strong>` is still a marker; a `<code>` whose text is `# ` is **not**).

### 2.5 `typingCostOf({chars, blockIndex})` — the baseline instrument DR-7 asks for (`BAT-UT-07`)

```js
typingCostOf({ session, chars, blockIndex = 0 })
  → { perChar: [{char, ms}], median: number|null, max: number|null, inputEvents: number, unitsDelta: number, why?: string }
```
`ms` is the **node-side round trip of each `Input.insertText`** — an upper bound that includes the browser's ack, so it cannot
under-report the cost the operator feels; `inputEvents`/`unitsDelta` come from the page and are the **liveness** half (a fast type
into a dead surface would otherwise look like a cheap paint).
| Arm | Answer |
|---|---|
| `chars` empty | `{perChar:[], median:null, why:'nothing-typed'}` — **never** `0`, never `NaN` |
| the surface is absent | `{perChar:[], median:null, why:'surface-absent'}` |
| `unitsDelta !== chars.length` | **not an error**: reported, and the row that reads the median asserts it |

**Red-first self-check:** on a real surface `median > 0` **and** `perChar.length === chars.length` **and** `unitsDelta === chars.length`;
on the absent arm the median is `null` (a row doing arithmetic on it reds with a named `why`, not with `NaN`).

### 2.6 `imeProbe()` — the composition instrument, whose ONLY lawful answers are "unproven" and "refused" (`BAT-UT-09`)

```js
imeProbe({ session })
  → { method: 'Input.imeSetComposition', invoked: boolean, refused: string|null,
      observed: { start: number, end: number, inputDuring: number }, verdict: 'unproven'|'refused'|'observed' }
```
It installs **a counting observer** (`compositionstart`/`compositionend`, capture phase, on the **fixture node** the probe owns) — a
counter, never an assertion — and then either invokes `Input.imeSetComposition` or, in its default arm, **does not**. `verdict` is
`'unproven'` until the method is actually invoked and both events are counted; `'refused'` when D-123's client throws, with the message
recorded.
**THE OBSERVER IS THE INSTRUMENT'S, NOT THE APP'S — stated once, in §11.3's terms, and never blurred (review `F-19`): *an instrument's
counter is not the product's rule*.** It is installed by the leg **on its own fixture node**, it asserts nothing about behaviour, and
it is **not** the ruled home DR-8 refused (§11.3): a listener installed to **count** events is not a listener installed to
**implement** the gate, and `STG-IT-16` still asserts the **PRODUCT's** bytes carry no `keydown`/`compositionstart`/`compositionend`.
What DR-8 blocks is the *product* rule; what is parked here is the *measurement* of a behaviour that does not exist yet. The same
sentence appears on the attack-surface page (§5), which used to say "this leg adds no listener" flatly — the two pages now say one
thing: **no listener on the product; a counter on the instrument's own fixture**.
**It may not feed a PASS.** Its only caller is the parked-row printer (`BAT-PARK-2`), which cannot print `PASS` (`BAT-IT-09` asserts
that), and DR-8 keeps the gate out of v1 by ruling — so a leg that printed `PASS` off this probe would be inventing the missing
listener as a measurement.
**Red-first self-check:** (a) the **composition** counters are proven **live** by a synthetic `compositionstart`/`compositionend` pair
dispatched **on the probe's own fixture node** (`observed.start === 1`, `observed.end === 1`) — proving the counter that would carry the
verdict, not the `input` counter (`F-19`: the earlier self-check proved `input` and therefore could not see a dead composition
observer); (b) with nothing invoked, `verdict === 'unproven'` and `observed.start === 0` on the **live surface** (the default arm never
attaches to the app's surface) — a probe that reports `observed` from nothing reds.

### 2.7 The shared session (`P0`) has its own self-check (`BAT-IT-04`)

`send('Bogus.nonexistent')` **throws** naming the method, and `evaluate('1+1') === 2` in the same row. This is D-123's red-first row
and it must run **before** any product row: without it, the first primitive whose method a protocol may refuse reads an absence as a
claim.

## 3. The leg skeleton, and the ten-point compliance checklist (each item measured in research, not asserted)

| # | Point | The exact shape | The row that keeps it |
|---|---|---|---|
| 1 | the script | `app/scripts/verify-live-syntax.mjs`, package script `"verify:live-syntax": "provident-preflight --static-only && node scripts/verify-live-syntax.mjs"` | `BAT-IT-01(a)` |
| 2 | the capability row | `BATTERY_CAPABILITIES['verify-live-syntax'] = {transport:'http',dom:'cdp',guard:'child'}` (`lib.mjs:396-411`) | `BAT-IT-01(c)` |
| 3 | declared at boot | `const CAPS = declareCapabilities('verify-live-syntax', {...})` as the **first statement after the imports** | `BAT-IT-02` |
| 4 | the post-hoc census | `capabilityViolation('verify-live-syntax', { evaluates })` **printed as a row before the verdict** — the call the rich and panes legs import and never make (`READ`: 0 call sites in both) | `BAT-IT-03` |
| 5 | teardown then exit | `stopped = await stopApp({child, ws, cdpPort: CDP_PORT, profile: PROFILE, browserPid})` in the `finally` **with the session still open and `browserPid` already read** (`lib.mjs:525-527`; the panes leg's order, `verify-panes-live.mjs:326-330`), then the **`BAT-EXIT-1`** row asserting the **returned report** (`{quit, closed, browserGone, exited, killed, browser}` — `F-26`), then `exitWithVerdict(failures)` **as the last statement** | `BAT-IT-11`, `BAT-EXIT-1` |
| 6 | the verdict vocabulary | `[verify-live-syntax] ALL CHECKS PASSED` / `[verify-live-syntax] FAILED: N check(s): …` — the only two spellings `battery-run.mjs:28-29` recognises | `BAT-IT-08` |
| 7 | the row line | `  PASS  <id>: <claim> — <json>` (two spaces, `PASS`, two spaces — `gate.sh:67` counts `^  PASS`); a failure is `  FAIL  …`; a park is `  PARK  …` | `BAT-IT-08`, `BAT-IT-09` |
| 8 | `leg_timeout` + the gate line | `live-syntax) printf '900' ;;` **lands in U-BAT-2** (the resolved figure is asserted by `BAT-IT-01(e)`), and the **`gate.sh` line lands ONLY in U-BAT-4** — `want live-syntax && run live-syntax /tmp/opencode/verify-live-syntax yes npm run verify:live-syntax`, the profile argument being the constant the leg boots with (`battery-run.mjs:92` kills `pidsNaming(options.profile)`, so a wrong string is a kill that finds nothing). **Never earlier** (`F-08`'s ruling): `want()` has no "declared but not default" state | `BAT-IT-01(d,e,f)` |
| 9 | never inside `check` | `npm run check` (`package.json:15`, **six** node suites after preflight) gains nothing; the leg is selected by `gate.sh` | `BAT-IT-01(b)` |
| 10 | the harness's new failure mode | the **orphan**: a leg that prints a verdict and exits cleanly while its browser survives is reported `outcome=exited`/green, because `battery-run.mjs`'s `killTree()` runs only from the hard timer and the grace timer (`:82-102`) | `BATTERY-EXIT-ORPHAN-1` (fixture `battery-fixture-verdict-orphan.mjs`) — `BAT-IT-12` |

**The skeleton, in order** (nothing between the last two lines): imports → `declareCapabilities` → constants (`PROFILE`,
`MCP_PORT = 3820`, `CDP_PORT = 9352`, `GRANT`, `LABEL`) → `rmSync`/`mkdirSync` the profile → `ensureProfileGrant(…, GRANT,
perRunToken())` → `guardChild(spawn(electronBinary(), [ROOT, --provident-user-data, --app-namespace=rag, --mcp-transport=http,
--mcp-port, --remote-debugging-port], …))` → `BAT-IT-01` (file census, pre-boot) → `cdpSession({port: CDP_PORT})` → `BAT-IT-04`
(D-123) → `Runtime.enable` + the console buffer (`BAT-N4`) → the MCP client (`sdkImport('client/index.js')` +
`StreamableHTTPClientTransport` with `authHeaders()`) → the polled realm-ready write (`D-61`) → the primitive self-checks
(`BAT-UT-01..12`) → `BAT-IT-06`, `-07` → the manifest (§`unit-tests.md` §2) → `finally { stopped = await stopApp(…) }` →
**`BAT-EXIT-1`** → `BAT-IT-03` → `BAT-IT-05` → `BAT-IT-08` → the verdict → `exitWithVerdict(failures)`.

> ⟨**RE-READ `2026-12-24` (MD-4 + D-135) — THE PLAN'S NAMES vs THE SHIPPED LEG.** The authority for the reconciliation is
> `docs/L2/batteries/interface.md` §P1, where every false field now carries its shipped value. Restated here for the four items in
> this section that name the leg: **item 1** — the shipped script is `app/scripts/verify-live-syntax-gate.mjs` with npm script
> `"verify:live-syntax-gate": "node scripts/verify-live-syntax-gate.mjs"` (`package.json:43`, **no preflight prefix**); **item 2** —
> the table row is `BATTERY_CAPABILITIES['verify-live-syntax-gate'] = {transport:'http',dom:'cdp',guard:'child'}` (`lib.mjs:418`);
> **item 6** — the two verdict spellings carry `[verify-live-syntax-gate]`; **item 8** — the shipped bound is **`600`**, folded into
> `leg_timeout`'s 600 second group (`gate.sh:49`; override `GATE_TIMEOUT_LIVE_SYNTAX_GATE`, the name the function's own
> `tr 'a-z-' 'A-Z_'` computes), and the **`gate.sh` line is COMMITTED at `gate.sh:116`**:
> `want live-syntax-gate && run live-syntax-gate /tmp/opencode/verify-live-syntax-gate yes npm run verify:live-syntax-gate` — the
> profile argument is the constant the leg boots with, as this row requires. **It landed in the SAME commit as `D-135`'s instrument
> fix** (the fix is what makes its rows stably green; shipping the line earlier would have redded every full gate run, which is
> §P1's sequencing rule). **§7's ordering stands as history:** the line was NOT in U-BAT-2 and the interval it protects against never
> existed. The skeleton's `PROFILE`/ports are the shipped `/tmp/opencode/verify-live-syntax-gate`, `3833`/`9371`
> (`verify-live-syntax-gate.mjs:59-62`). **`D-135` also adds a plan-level rule this section did not have:** every input site is a
> READING (`typeIntoSettle`/`pressForEffect` — settle, UNREADABLE answerable, one announced re-dispatch on an affirmative cause,
> `exact`-length limb), and its seven INSTRUMENT rows print in the app run too (fake clock, no boot), so the leg's printed set is
> **21 rows = 7 INSTRUMENT + 13 APP/assembled + the teardown**, `passes=22` through `battery-run`. The leg's clock with the instrument is
> **178.3 / 188.4 s** (the two proofs), inside the `600` bound.⟩

## 4. The row manifest: how a manifest row becomes a printed row

The manifest itself (ids, preconditions, oracles, limbs, classes, parks) is **`docs/L3/batteries/unit-tests.md` §2** — one table, one
source, no duplication. The rules this page adds:

1. **A product row prints its OWNER's id** (`MDL-IT-4`, `STG-IT-18`), so a red is attributable without a lookup; `BAT-` ids exist only
   for the harness's own rows. A realised row's claim is its owner's sentence, **quoted, not paraphrased**.
2. **A placement is a precondition and the row says so** — the printed claim names the limb (`DR-12`: *"placement is a precondition;
   the claim is 'where it was put'"*) and the row carries a **real keystroke after the placement**. The ledger cannot check a
   sentence, so this rule is enforced at review, which is exactly why the manifest's limb column is mandatory for every row that
   places anything.
3. **A park prints and cannot pass** (`BAT-IT-09`).
4. **A row whose precondition failed prints `FAIL` naming the precondition**, never `PARK` (`BAT-IT-10`). A precondition the SPEC leaves
   **unverified** is one of these: `MDL-IT-9`'s undo stack does not cross a surgical swap as far as §11.11a establishes, so the row
   fails by name (`undo-stack-absent`) and is reported — never parked, never read as a D-117 miss.
5. **A row names which reader it quotes** (`F-16`): the payload reader (`payloadLiveOf`) for the pinned row's payload, the stage's
   `liveAdopt` for anything about adoption (`BAT-INV-9`). Two readers for one member is lawful only when the row says which one it used.

## 5. The three defect fixes, planned red-first (they are preconditions of every marker row, not features)

**Where the red set lives (review `F-09`).** The three fixes' red sets are **not** rows of this leg — the leg does not exist until
U-BAT-2/3, so a "red first, run it" set cut from `BAT-IT-04`/`-06`/`-11` would have no runnable artifact (`RCA-1`'s inversion in a
different costume). The red set is cut from **artifacts that exist today**, and the leg's rows are named as the **GREEN targets**:

| Red artifact, runnable today | What it prints today | Which fix it reds |
|---|---|---|
| a node-side **source census over the five clients'** `msg.error` handling | five clients, **0** error arms (`BAT-N1`'s measured reach) | D-123 |
| **`BAT-IT-07`'s census** (already runnable: it reads the deployed leg sources) | the **ten** sites (`pre.toString().length` ×5, `createTreeWalker(SHOW_TEXT)` ×5) | D-125 |
| a node-side census of `capabilityViolation` **import-vs-call** | **two** imports (`verify-rich-caret.mjs:11`, `verify-panes-live.mjs:13`), **zero** calls | D-124(b) |

**Green targets** (the rows that go red → green when the fix lands, never quoted as the red report): `BAT-IT-04` (D-123's throw),
`BAT-IT-03` (the capability census as a printed row), `BAT-IT-11`/`BAT-EXIT-1` (the teardown), `BAT-IT-06` (the marker-blind walk),
plus `BAT-UT-01..04`.

| Defect | Red, from an artifact that exists today | Then the least code | Its green target |
|---|---|---|---|
| **D-123** (HIGH) — the client swallows `msg.error`, so a refused method reads as `undefined` | the five-client census above: **0** error arms across `verify-rich-caret.mjs:62-66`, `verify-release-021.mjs:142-146`, `verify-panes-live.mjs:70-74`, `verify-boot-open.mjs:78-82`, `verify-display-state.mjs:89-93` | `cdpSession` in `lib.mjs`, `send` throwing `${method}: ${error.message}` (`scripts/live-drive.mjs:99-103`'s shape), `evaluate` counting, `dispatch`/`refusals` on the session | `BAT-IT-04` |
| **D-124** (MED) — three limbs, **three dispositions and no ambiguity** (`F-05`) | — | **(a) OUT OF THIS COMPONENT'S FIX SCOPE, RECORDED UNFIXED.** The leg sends **zero** pointer events (its gestures are key events and `Range` placements), so the missing `buttons` bitmask (**READ**: 51 pointer dispatches, **0** bitmasks in the rich leg) cannot reach it — and **no row this leg runs can red a bitmask conversion**, so touching the 51 sites would be a blind edit to 207 rich-leg rows' input path. **Inheritor: the `rich` leg's own unit** (the `D-124` entry is the coordinator's tracker's). Nothing in §1, §7 or U-BAT-1 converts them. **(b)** `capabilityViolation` called before the verdict; the census above is its red. **(c)** `stopApp` + `exitWithVerdict` in the rich leg's `finally` and in the display leg's duplicated teardown (**`verify-display-state.mjs:123-161`, called at `:567`**; its hand-rolled exit is `:603-610`) | `BAT-IT-03`, `-05`, `-11`, `BAT-EXIT-1` |
| **D-125** (MED) — no block-relative placer, ten sites counting a marker | the ten-site census (`BAT-IT-07`, runnable today) | `textProjectionOf` (one source), `caretAt`, `markerRangeOf`; the ten sites re-pointed **before the marker lands** (behaviour-preserving on a marker-free DOM) — and the **five existing assertions** whose numbers the re-point moves (`:1826`, `:3120`, `:3145`, `:3352`, `:3356`) re-derived **blind** in U-BAT-3 | `BAT-IT-06`, `-07`, `BAT-UT-01..04` |

**D-125's SPANNING limb is DEFERRED, not fixed (review `F-06`).** `markerRangeOf` selects **exactly** the run
(`range.selectNodeContents(span)`), so "a range spanning a marker" is **not** delivered by it, and no row here may claim it. The rows
that need it are the two §11.3 names — **Backspace-at-marker** (absent by ruling until `FR-29`) and the **chord-across-a-marker** row
(DR-12: writable "when its rule exists") — recorded in `unit-tests.md` §2.2 so a later pass cannot read the primitive as their
instrument.

**D-128 is NOT this component's fix** (`app/DEFECTS.md:36-45`: four `Object.create(null)` lines in the two editors). The leg owns the
**live door row** `MDL-IT-15` and nothing else; it is red until `MDL-`'s unit lands, which is the row doing its job. The row does not
assert the owner's `Object.getPrototypeOf(surfaces) === null` clause (`BAT-N17`): no door exposes the map.

## 6. The log and redaction contract (the leg writes into the gate's log, and the gate's log is read by agents)

| Site | Line | Never |
|---|---|---|
| the boot | `[verify-live-syntax] realm data ready after <n> ms (<k> write attempt(s), last status <s>)` — the rich leg's idiom (`:274`), because a slow boot must be visible instead of flaky | — |
| the capabilities | `[capabilities] verify-live-syntax transport=http dom=cdp guard=child` (`lib.mjs:428`, not the leg's to spell) | a second spelling |
| a row | `  PASS\|FAIL\|PARK  <id>: <claim> — <short(evidence, 320)>` (the pipes escaped so the table renders; the printed line carries the one outcome word) | **the document's text**, any substring of it, the marker run's **content** (its length only — the editor's own rule, `docs/L3/markdown-editor/design.md` §6.1), a caret's surrounding characters, an `href`, a token, a whole tool answer, a stack trace, the 262 KB crossing payload |
| the closing | `[verify-live-syntax] ALL CHECKS PASSED` or `… FAILED: N check(s): <ids>` | a third verdict word (the SPEC's `ALL CHECKS PASSED` is the one `battery-run.mjs:28` recognises) |

`short(value, size = 320)` is the truncation helper (the rich leg's own, `:28`); `BAT-IT-08(f)` asserts it. A refusal's **word** is
printed; a refusal's **payload** never is.

## 7. The ordered landing plan (each step its own red → green → adversarial → doc-review; RCA-2)

1. **U-BAT-1 — the shared session (D-123), the counter (D-124b), the walk (D-125), the census.** Red first, **from artifacts that
   exist today** (`F-09`): the five-client `msg.error` census (0 arms), `BAT-IT-07`'s ten-site census (runnable now), and the
   `capabilityViolation` import-vs-call census. Then one implementation in `lib.mjs` and the five conversions. **No product row is
   touched, and no pointer event is converted** (D-124(a) is out of scope, `F-05`), so the other legs' reds cannot mask this one.
2. **U-BAT-2 — the leg skeleton + the wiring-by-name, with the harness's own rows.** `BAT-IT-01`(a–c,e,f), `-02`, `-03`, `-05`, `-08`,
   `-09`, `-11`, **`BAT-EXIT-1`**, the orphan fixture + `BATTERY-EXIT-ORPHAN-1`, the `package.json` script, the
   `BATTERY_CAPABILITIES` row and the `leg_timeout` case. **The `gate.sh` line is NOT in this unit** (`F-08`'s ruling: `want()` at
   `gate.sh:76-82` defaults every leg named in the file, so a line here would red every full gate run for the whole interval). From
   here the leg is **runnable by name** (`npm run verify:live-syntax`) — the ruling's floor is the **primitives' unit (U-BAT-3)**,
   which is the first unit whose named run means anything; nothing in the gate runs it either way.
3. **U-BAT-3 — the primitives, the ten sites, and the five assertions they move.** `typeChars`, `caretAt`, `markerRangeOf`,
   `typingCostOf`, `imeProbe` + their `BAT-UT` rows; `verify-display-state.mjs`'s `place(offset)` and the four rich-leg projections
   re-pointed; **and the five existing assertions** (`verify-rich-caret.mjs:1826`, `:3120`, `:3145`, `:3352`, `:3356` — the W1
   caret-restore pair, the S2b long-page payload and the S2b/S2c text-column/clearance checks) re-derived **marker-blind**, with the
   re-derivation recorded because the re-point is arithmetic-identical **only before the marker lands** (`F-06`). **The leg runs by
   name from this unit on, and this is the ruling's stated floor** (`F-08`).
4. **U-BAT-4 — the manifest's Tranche B and the `gate.sh` line, once component 1's marker unit is green**:
   `MDL-IT-1/4/5/6(L)/9/13/16(L)`, `STG-IT-18/19/20`, **and the `gate.sh` line lands HERE and not earlier** (`F-08`) — the unit that
   turns the rows green is the unit that makes the leg part of the default selection. Each row's red-first state is its owner's
   `MDL-IT`/`STG-IT` claim being **unmet**, which is what the leg is for.
5. **U-BAT-5 — the two parks, kept parks.** No code: the `PARK` lines land with `BAT-IT-09` in U-BAT-2, and this unit only re-reads
   their triggers against the world (a clipboard grant proven, or a host-side IME driver) and records the recheck. A park that has
   to be *re-affirmed* is the opposite of a skip. **A `refused` IME probe does not move `BAT-PARK-2`** (`F-27`): the probe's verdict
   is evidence, and only the trigger retires the park.

## 8. Findings this layer routes up

- **`BAT-N6` — the marker-blind offset LEGITIMATELY shifts across the retag, and a row that asserts it is stable is a false red.**
  `MDL-IT-4`'s caret must be read in **both** spaces: the **raw** offset is `2` again after the surgery — but as **the RESTORE's**
  result, not as a free consequence: SPEC §11.11a withdraws DR-3's "the nodes are moved, so the caret survives" (the DOM's remove
  steps **clamp every live range**, and `splitText` leaves a range inside the run), so the editor saves `(blockIndex, blind offset)`
  before the surgery and re-places it after. The **blind** offset shifts by **exactly** `run.length` when the run is wrapped (0 → 2 for
  `# `). So a caret-survival row asserts the restored `raw`/`blind` pair **and** `blindAfter === blindBefore + run.length`, and the
  shift is itself the marker-blindness assertion. **A design consequence for `MDL-`'s row text as much as for this leg's**: a reviewer
  reading `MDL-IT-4` as "the caret is at the same offset for free" will both red a correct retag and excuse a missing restore.
  **Owner: the coordinator** (a one-line clarification in the `MDL-IT-4` row, whose file is not this component's to edit).
- **`BAT-N7` — D-125's "seven-plus sites" is a FLOOR; the census is ten, and it will move.** `READ`: five
  `pre.toString().length` projections and five `createTreeWalker(…SHOW_TEXT)` walks across two legs. The number is recorded so
  the landing's census row (`BAT-IT-07`) asserts a **named list of files and idioms**, never a count — a count is a stale claim the
  day a line moves (`RCA-6`'s class).
- **`BAT-N8` — `MDL-IT-4`'s prose and its own steps disagree about where the caret is placed.** The prose claims *"the character
  typed after the trigger lands inside the `<h1>`, immediately after `Title`"*; the steps place the caret at the block's **text
  start** and type `#`+space, which leaves the caret **immediately before** `Title` (raw 2, blind 0). **This leg cannot promise the
  prose**; its oracle is the offset **identity** (`BAT-N6`'s pair) plus the keystroke-after limb, and it prints both offsets so either
  reading is visible. **Owner: the coordinator** (the row is `MDL-`'s; the leg must not soften it silently).
- **`BAT-N9` — the SPEC's `docs/pending.md` citation names a token that file does not contain.** §11.3 (`:363`) cites
  `LIVE-SYNTAX-COMPOSITION-GATE-BLOCKED-ON-FR-29`, and four documents repeat the citation (the stage's `interface.md` N4, the editor's
  `integration-cases.md` §3 and `attack-surface.md` §6, plus this page). The exact string appears in **those four citers and not in
  `docs/pending.md`** (`READ`), where the hazard is a prose heading (*"BLOCKED-ON-UPSTREAM … the composition gate waits for `FR-29`"*)
  instead. So the citation resolves to a section, not to the id it names. The park's trigger is therefore cited here by **its
  content** (`unit-tests.md` row 12), not by the phantom token. **Owner: the coordinator / the trackers** (outside this component's
  write scope).
- **`BAT-N10` — `renderMarkdown` is not reachable from node, so "the retag is byte-equal to `renderMarkdown(model)`" cannot be
  asserted live by calling the renderer.** The leg would have to reconstruct a half's closure, which no deployed artifact exposes
  (`RECORDED`: `verify-rich-caret.mjs:81-156` drives the halves' **published** functions only). The live oracle is therefore
  `MDL-IT-6`'s **delivery pair** — snapshot `innerHTML`, deliver the same document again, require the snapshot to be
  **byte-identical** (a clamp, a re-render or a caret-moving rewrite changes it) — which is exactly what `MDL-N5` prescribes. Recorded
  so no later pass writes an un-runnable byte-equality row and calls it covered.
- **`BAT-N11` — `STG-IT-18`'s "type until it crosses" cannot be driven as written.** The member is derived from a **length**
  (`LIVE_MAX_DOCUMENT_UNITS = 262144`), and typing 262 145 characters through CDP is not a bounded instrument. The row is realised as
  **one tool-door call** (`editor_set` with a 262 145-unit text, the door §11.1 names among the five) as the setup, with the claim
  unchanged (the operator sees the word **without a reopen**) and DR-12's limbs carried (a placement is a precondition; one real
  keystroke lands after the crossing). The cost is stated: one render at the ceiling, printed beside the row. **Owner: the
  coordinator** (a one-line realisation note on that row).
- **`BAT-N12` — this leg's verdict is the only place the app's own absence is proven, and `battery-run.mjs` cannot be that proof.**
  `killTree()` runs only from the hard timer and the grace timer (`:82-102`), so a leg that exits **cleanly** after leaking its
  browser is reported `outcome=exited`, green, with the app still holding the profile and the ports. `app/DEFECTS.md:26` says the
  two hand-rolled teardowns are *"saved only by `battery-run.mjs`'s `--profile` kill"* — **that is true only on a hang or a
  timeout**. The fixture of `BAT-IT-12` measures the boundary; the fix is each leg's own teardown row — **`BAT-EXIT-1`** here, one id
  of the 37-row declared set (`F-18`). **Owner: this component** (the row) **and the coordinator** (the `D-124` entry's reasoning).

## 9. The disposition of this component's own findings index (`BAT-F0..F8`, and `BAT-absent`)

The roster published the research return **before** this design existed; a design that did not say what became of each finding would
leave the index as the only record. One line each, and where it is discharged.

| id | sev | Disposition |
|---|---|---|
| `BAT-F0` | LOW | **DISCHARGED IN THE ROSTER** (the phantom path was corrected `2026-12-22`). Every citation here reads `app/scripts/lib.mjs`; nothing owed. |
| `BAT-F1` | **HIGH** | **PLANNED, §5 → `D-123`.** The shared session (`P0`) throws on `msg.error`; rows `BAT-IT-04` (both limbs). **Scope widened by `BAT-N1`**: five legs, not one. |
| `BAT-F2` | MED | **OUT OF THIS COMPONENT'S FIX SCOPE, RECORDED UNFIXED** (§5 → `D-124(a)`, the one disposition after review `F-05`). The new leg sends **zero** pointer events, so the bitmask gap cannot reach it — and no row this leg runs can red a conversion — so the rich leg's 51 dispatches are **not** converted here. **Inheritor named: the `rich` leg's own unit** (a future pointer row inherits the panes leg's `buttons:1/0` rule, `READ` `verify-panes-live.mjs:104-119`). A later pass that finds this row and no edit has found the disposition, not a miss. |
| `BAT-F3` | MED | **PLANNED, §5 → `D-124(b)`.** `BAT-IT-03`, with a zero-evaluate mutation arm. **Owed on the panes leg too** (`BAT-N2`). |
| `BAT-F4` | MED | **PLANNED, §5 → `D-124(c)`.** `BAT-IT-11` (`stopApp` + `exitWithVerdict`, the report's facts printed as **`BAT-EXIT-1`** before the verdict) and `BAT-IT-12`'s orphan fixture; the display leg's **two** sites are both named (`:123-161` teardown called at `:567`, verdict/exit `:603-610` — `F-20`); `BAT-N12` corrects the entry's "saved by the `--profile` kill". |
| `BAT-F5` | MED | **PLANNED, §5 → `D-125`.** **One** walk (`textProjectionOf`) replaces the ten sites (`BAT-IT-07` is the census); `BAT-IT-06` is the green target. The census is **ten**, not seven-plus (`BAT-N7`); the five existing assertions it moves are U-BAT-3's (`F-06`). |
| `BAT-F6` | MED | **SPLIT by the review (`F-06`).** `caretAt(blockIndex, offset, {markerBlind})` (`BAT-UT-03`) is PLANNED; `markerRangeOf(blockIndex)` (`BAT-UT-04`) is PLANNED **as an exact-run selector**; **the "range spanning a marker" half is DEFERRED**, owed to §11.3's Backspace-at-marker (`FR-29`) and the chord-across-a-marker row — named in `unit-tests.md` §2.2, claimed by no row here. |
| `BAT-F7` | LOW | **HONOURED AS A BAN, not as a row.** No row in this directory rests a caret claim on a synthetic dispatch: `MDL-IT-9` is driven by the browser's own undo stack plus a real keystroke (manifest row 5), and the synthetic `stage-rendered` dispatch is confined to the **stage's** recorded `ctx` double for envelope facts (`RECORDED` `verify-rich-caret.mjs:88-121`). **The one carve-out, in §11.3's terms:** `imeProbe`'s counting observer is the INSTRUMENT's, on its own fixture node — an instrument's counter is not the product's rule (`§2.6`, `F-19`), and `STG-IT-16` still asserts the product's bytes carry no such listener. |
| `BAT-F8` | LOW | **PLANNED.** `typeChars` (`BAT-UT-05`/`-06`) and `typingCostOf` (`BAT-UT-07`) are DR-7's "measure the baseline first" instrument; the figure it produces is component 1's to record before its live arm (its §9 step 1), and this page only supplies the instrument. |
| `BAT-absent` | — | **SPLIT BY RULING.** `ctrl+z` **is** dispatched now (manifest row 5, `MDL-IT-9`). `Enter` is **out of v1** (DR-2's cut, §8 `:141`; restated §9 `:202`), so no row needs it. `Input.imeSetComposition` stays **unproven** — `imeProbe()` may only answer `'unproven'`/`'refused'`, and the gate is `BAT-PARK-2`. No `paste` event exists — `BAT-PARK-1`. **A raw-listener-driven row is not planned** (§2.6's note). |
