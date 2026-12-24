# FR-29 — An authored handler def must be able to SEE its DOM event (and be given a predicate slot)

**Filed:** `2026-12-22`. **Defect:** `app/DEFECTS.md` D-126. **Consumer:** `app/modules/provident-stage/index.ts`'s authored surface
`editor-md-surface` (and the rule that produced the need: `app/SPEC-markdown-live-syntax.md` §9 DR-8, suspended in §10.2).
**Priority:** P1 — a key- or composition-dependent UI rule has **no** authored home today, and the project's UI constraint (every
non-shell element is authored provident data driven through the producing graph) forbids the workaround.

## 1. The use case

A `contenteditable` surface must react to **which key** was pressed and to **composition state**:

1. `Backspace` with the caret at the start of a block deletes the block's leading marker **run** (two or more characters) in one press and
   reverts the block's element type — a *model-only* rule deletes one space and leaves `#Title`, i.e. it corrupts the document.
2. No re-render may fire between `compositionstart` and `compositionend`, or an IME composition is destroyed mid-character
   (`input` **does** fire during composition).

Both are ordinary contenteditable requirements. Neither can be expressed in an authored handler def.

## 2. The current behaviour, measured on the installed release

| fact | evidence |
|---|---|
| the def shape has **no predicate slot** | `HandlerDef { name: string; event?: string; phase?: string; body?: (ctx, ...args) => unknown }` — `../Preempt-Providence/docs/specs/handlers.md:11-18`; `provident-ssr/dist/core/translate.js:152-159` (the only warning is `handler-body-missing`) |
| the def becomes a listener prop and the adapter binds a real listener **with the event** | `provident-ssr/dist/core/render-helpers.js:1358-1362` (`props['on:' + h.event] = true`); `provident-ssr/dist/core/adapters.js:264-277` (`onEvent(wire, domEvent)`) |
| **the host then throws the event away**: only its `type` survives, plus the `value` of a form control | `provident-electron/dist/renderer/renderer.js:8918-8928` — `const eventName = domEvent?.type ?? …; const extra = domEvent?.target && "value" in domEvent.target ? [String(domEvent.target.value)] : []; void this.dispatchAndRender(node.id, eventName, extra)` |
| dispatch matches the **name** and calls `body(scoped, ...args)` — `args` is `[]` for a `contenteditable` div (no `value`) | `provident-ssr/dist/core/handlers.js:48-63` |
| the only event-shaped object in the framework is the **legacy** wrapper's stub, with `isTrusted:false`, throwing `preventDefault`/`stopPropagation`, and a `NodeView` target — a modern host-installed action never receives it | `handlers.md:330-339` |

**Net:** an authored `keydown` def *fires* and *survives re-minting* (it is data, re-authored on every paint), and its body is **blind**:
no `key`, no `isComposing`, no `preventDefault`, no predicate. `window.event` is visible only by the accident that `dispatchEvent` runs
synchronously inside the DOM listener's stack — undocumented, untested, and not admissible as a design.

## 3. The requested contract

**Required (either form satisfies the consumer):**

- **R1 — event pass-through.** `runtime.handleDomEvent` forwards the DOM event (or a frozen snapshot `{type, key, code, isComposing,
  keyCode, shiftKey, …, and a bound `preventDefault`}) as the **last** member of `extra` for authored handlers, and `preventDefault`
  must cancel the browser's default. Existing handlers that read `args[0]` as a value **must not shift** — so the event is appended, or
  reaches the body only for events that carry no value.
- **R2 — predicate slot.** `HandlerDef` gains `when?(event): boolean`; a def whose `when` answers `false` neither dispatches nor
  renders. This is the cheaper and more compositional form: the stage authors `{name, event:'keydown', when:e => e.key === 'Backspace'}`
  and the body stays value-shaped.

**Also needed for the composition half:** an `isComposing` observation that does not depend on `keydown` (a `compositionstart` /
`compositionend` pair of authored events is sufficient, provided the body can see *which* event it was — R1's `type` gives that).

## 4. Acceptance rows

- **A1** an authored `keydown` def whose body reads `event.key` dispatches on `Enter` and not on `Escape`, and `preventDefault()` stops
  the browser default (a `beforeinput`/`input` for the cancelled key does not fire).
- **A2** the **same def survives a page re-mint**: after an author→apply cycle the key still reaches the body (the def is data).
- **A3** a def with `when` answering `false` produces **no** dispatch and **no** render (counted, not inferred).
- **A4** a `contenteditable` div's existing `value`-less `input` handler is unchanged (no `args` shift) — the regression row for R1.
- **A5** a body that throws does not kill the listener (the current dispatch's behaviour, pinned).

## 5. Security notes

- **No capability widens.** The event is the one the element already received; a module cannot synthesize a trusted one (`isTrusted`
  stays the browser's).
- **`preventDefault` is a real power** (it can cancel a paste, a drop, a typing default). It must be available **only** on an element the
  handler is authored on, never window-level — which the def shape already guarantees.
- **The event snapshot must not carry `target`'s DOM node into the graph** (it would leak a live node into declarative data and defeat
  re-minting). Snapshot primitives only, with `preventDefault` as the single bound function.

## 6. Compatibility

- **Additive.** R2 is a new optional member; R1 appends a member to `extra` for authored handlers only. Both leave the `{name, event,
  phase, body}` shape readable.
- **No app byte is patched here** (`AGENTS.md` item 7). Until this lands, the app's only working mechanism is a **raw listener
  re-attached at paint by the painting module** (`app/modules/provident-editor-markdown/index.ts:826-851`), recorded as the fallback in
  `app/SPEC-markdown-live-syntax.md` §10.2 option (b).

## 7. Open questions for the foundation

1. R1's `extra` shape: append the event always, or only when the target carries no `value`? (The latter cannot express a `<select>`
   keydown; the former shifts existing handlers.)
2. Should `when` be able to inspect the **rendered** state (a node's text) or only the event? The Backspace rule wants the caret's
   offset within the block, which is neither.
3. Is a composition pair better served by a dedicated `composition` event class than by two `keydown`-like defs?

---

## 8. ADDRESSED `2026-12-24` in `provident-electron@0.6.0` — **form R1 (event pass-through)**

**⟨CLOSING SECTION — written `2026-12-24`. Everything above this line is kept as filed.⟩**

**Where these figures were read — say it plainly, because the installed package is NOT `0.6.0`.** `app/node_modules/provident-electron`
is still **`0.5.1`** (`package.json:3`) and answers **zero** hits for both `domEventView` and `rotate-capability-key` — so every `0.6.0`
citation in this section is a reading of the **published tarball's extraction at `/tmp/opencode/pack060/package/`**
(`provident-electron-0.6.0.tgz`, sha256 `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries), never of the installed
tree. The publication record is `../Provident-Electron/strata/records/foundation-060-publication.md` (27 files / 1,795,588 packed /
`gitHead` `e13be2f0`, published `2026-12-24T01:17:19Z`). **Nothing in this section is a run** — see §8.3.

> **⟨RE-READ `2026-12-24` — THE INSTALLED PACKAGE IS NOW `0.6.0`, AND §8.3 IS NO LONGER ALL-UNRUN.⟩** The paragraph above is the
> closing's own provenance and is kept as filed (`RCA-8(c)`); **it is no longer true of `node_modules`.** `0.6.0` is **ADOPTED**:
> installed `0.6.0` (`app/package.json` `^0.6.0`), deployed from the **published package** (same pack sha256
> `92f65a68…d2b57933`, 27 entries, 1,795,588 B, `gitHead` `e13be2f0`), the composed bundle reporting `0.6.0` at
> `app/runtime/main/main.mjs:34272`, `typecheck` clean, profile reset, and the **double gate** run twice (`1923 s` / `1650 s`, 18 legs,
> 17 green both — `verify` **893/893**, `auth` **22/22**, `template` **15/15**, `display-1`/`display-2` **30/30**, `check` **1158 exit 0**,
> Unit 0 **42/42**, `rich` **226/226 twice** after the one-field settle fix, `777 s` / `511 s`, `GATE: EVERY SELECTED LEG PASSED`, zero
> `FAIL`, `did not settle` **0** per log). **So the two strings this paragraph names now HIT** — `domEventView` at
> `node_modules/provident-electron/dist/renderer/renderer.js:8648` and the dispatch pair at `:8943-8945`, character-identical to the
> tarball's. **The sections below are unchanged and every address in them is `0.6.0`'s either way** (the tarball and the installed
> `dist/` agree); **what changed is that §8.3's rows are now runnable, and one of them WAS run — see §8.6.**

### 8.1 What the release publishes

`node_modules/provident-electron/docs/guides/modules.md:667-670` — the module author's guide, under §5, in full:

> **Authored DOM handlers see their event** (`D-629`, FR-29): a value-bearing control still receives its value as `args[0]`; the
> renderer appends a frozen event view (`type`, `key`, `code`, `isComposing`, modifiers, `preventDefault()`, …) as the **last**
> argument.

That is **§3's R1**, in §3's own terms — *"the event is appended, or reaches the body only for events that carry no value"* — resolved the
**append** way, so **§7's open question 1 is answered**: the event is appended, always, and the value keeps `args[0]`.

### 8.2 The shipped implementation, line by line (`BUNDLE-READ — not the contract`)

| §3 requirement | `0.6.0` evidence (`/tmp/opencode/pack060/package/dist/renderer/renderer.js`) |
| --- | --- |
| a **frozen snapshot** of the event, primitives only | `domEventView(event)` at **`:8648-8667`**: `type` `:8652`; `key` `:8653`; `code` `:8654`; **`isComposing` `:8655`**; `keyCode` `:8656`; `shiftKey`/`altKey`/`ctrlKey`/`metaKey` `:8657-8660`; `repeat` `:8661`; `isTrusted` `:8662`; `defaultPrevented` `:8663`; `value` **only when the target carries one** `:8664` (stringified) |
| **`preventDefault` must cancel the browser's default** | the single bound function in the view: `preventDefault: () => event.preventDefault()` **`:8665`** — it calls the LIVE event, and dispatch runs inside the listener's own stack (`handleDomEvent`'s `void this.dispatchAndRender(...)` `:8945`), so the call lands **before** the default action |
| **value first, view last — no `args` shift** | `handleDomEvent = (wire, domEvent) => {…}` **`:8938`**: `const extra = []` `:8942`; `if (domEvent?.target && "value" in domEvent.target) extra.push(String(domEvent.target.value))` **`:8943`**; `if (domEvent !== void 0 && domEvent !== null) extra.push(domEventView(domEvent))` **`:8944`**; then `void this.dispatchAndRender(node.id, eventName, extra)` **`:8945`** |
| **a throwing body does not kill the listener** (A5) | the dispatch's rejection is **contained**: `.catch((error) => { console.error("[provident-runtime] the DOM event render turn failed: …") })` **`:8945-8947`**, and the listener itself is a prop the adapter re-binds (`:8934-8937`'s own comment: *"A rejection is CONTAINED here, because this is an event listener and an unhandled rejection would be a turn nobody sees"*) |
| **no `target` DOM node in the graph** (§5) | the view carries **no** `target`: the target is read once for `"value" in target` **`:8664`** and the node itself never enters the object. `isTrusted` is the browser's own `:8662` |

**R2 (`when` predicate) is ABSENT.** `domEventView`/`handleDomEvent` are the append-form half only: the def shape still has no predicate
slot (the host's own warning vocabulary is unchanged — `handler-body-missing` at `:7291` is the only handler-def warning the renderer
carries), and `modules.md:667-670` publishes no `when`. **§7's open question 2 stays open** (a def cannot inspect the caret's offset
within the block, which is what the Backspace rule actually wants) and **question 3 is answered in effect**: `isComposing` is a
first-class member of the view (`:8655`), so a `compositionstart`/`compositionend` pair authored as two defs reads *which* event it was
from `type` `:8652` — no dedicated composition class was added.

### 8.3 The acceptance rows — a READING of the shipped code, not a run

**No row below was executed.** Each says what the code does; the run is ours and is owed.
⟨**RE-READ `2026-12-24`**: true of this closing; **A4 was executed afterwards** on the assembled app
(`app/scripts/verify-acceptance-060.mjs`) — §8.6 carries its reading. **A1 and A5 are still unrun**, and the measured reason they
cannot be driven yet is that this app authors **no** `keydown` def (and no authored body the operator surface can make throw) —
**a park with its trigger, never a pass.** A2 remains unrun.⟩
⟨**DISCHARGED `2026-12-24` (the DR-8 unit, same day, later)**: **A1 and A5 ARE RUN — GREEN** on the assembled app
(`app/scripts/verify-live-syntax-gate.mjs`: `A1.1` the def receives `event.key` with only the key differing, `A1.2` its
`preventDefault()` cancels Chromium's block merge, `A5` a REAL throw inside the authored body with a second press still firing). The
trigger named above LANDED: this app now authors the `keydown` def on the stage's `editor-md-surface`. **A2 remains unrun**, and the
real-OS-IME composition row stays PARKED with its own trigger. The paragraph above is kept as filed.⟩

- **A1 — an authored `keydown` def whose body reads `event.key` dispatches on `Enter` and not on `Escape`, and `preventDefault()` stops
  the default — **SATISFIABLE, by reading.** The body's last argument is the frozen view with `key` `:8653` and a live-cancelling
  `preventDefault` `:8665`. *Which* key a def fires on is still the def's own `event` (a listener per event name, unchanged), so
  discriminating `Enter` from `Escape` is the BODY's test — exactly what R1 makes possible and what was impossible before.
- **A2 — the same def survives a page re-mint — **SATISFIABLE, by reading, and it is the reason R1 is the right form.** The def is
  data, re-authored on every paint; the event reaches it from the listener the adapter binds at `props['on:' + h.event]`
  (`provident-ssr/dist/core/render-helpers.js:1358-1362`), so a re-mint re-binds the same pair. **Not run.**
- **A3 — a def with `when` answering `false` produces no dispatch and no render — **N/A by contract.** R2 did not land; the row stays
  unmeetable and is **not** an unmet obligation of this closing.
- **A4 — a `contenteditable` div's existing `value`-less `input` handler is unchanged (no `args` shift) — **SATISFIABLE, by reading,
  and the ordering is what makes it so:** `extra` receives the value **first** (`:8943`) and the view **last** (`:8944`), and a
  `contenteditable` target carries no `value`, so such a handler's `args[0]` is today's view where yesterday it was `undefined` —
  a **new** member at index 0, not a shift of an existing one.
- **A5 — a body that throws does not kill the listener — **SATISFIABLE, by reading:** `:8945-8947`.

### 8.4 One deviation from §6, recorded so no consumer inherits it as a promise

**The view is appended for EVERY DOM event, not for authored handlers only.** §6's compatibility clause asked for *"a member to
`extra` for authored handlers only"*; `handleDomEvent` has no authored/non-authored test — it is the renderer's single DOM→graph path
(`:8934-8937`, deliberately the same path the MCP synthetic dispatch uses), so any listener it wires gets the view. **Harmless given the
ordering** (the value stays `args[0]`, the view is last, and the only cost is a snapshot object per event), but it is a wider surface than
the request asked for, and a consumer must not read the guide's *"a value-bearing control still receives its value as `args[0]`"* as
*"only authored defs see a view"*.

### 8.5 What this closes here

**`D-126` is FIXED UPSTREAM (`0.6.0`, FR-29)** — `app/DEFECTS.md` carries the re-take. What the app still owes is the **adoption**:
`app/SPEC-markdown-live-syntax.md` §10.2's DR-8 rule pair (**Backspace at the marker**, **no render during composition**) now has an
authored home; `docs/pending.md`'s `LIVE-SYNTAX-COMPOSITION-GATE-BLOCKED-ON-FR-29` trigger is **MET**, and the work — an authored def pair
plus the live rows behind them — is **owed, not done** (this pass writes no module, no test and no script). The per-module raw listener
(`app/modules/provident-editor-markdown/index.ts:826-851`) is now a workaround that **may** be retired, not one that **must** be.

**Nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` was touched.** The package is **not** installed at
`0.6.0` — this closing is a reading of the published tarball, and the addresses above are `0.6.0`'s, not the installed tree's.
⟨**RE-READ `2026-12-24`**: the package **IS** installed at `0.6.0` now (adopted from the published pack, same sha256; deployed,
typechecked, profiled-reset and gated twice — the readings are in the head of §8). **The addresses above need no repoint**: the
installed `dist/renderer/renderer.js` carries `domEventView` at `:8648` and the value-first/view-last pair at `:8943-8945`,
character-identical to the tarball's. The `../Provident-Electron/` half stands — nothing upstream was touched.⟩

### 8.6 A4 WAS RUN — `2026-12-24`, on the ASSEMBLED app (`RCA-12`: APP, not envelope)

**Written after the adoption, by a pass that is not the closing's.** `app/scripts/verify-acceptance-060.mjs` boots the deployed app
(its own disposable profile under `/tmp/opencode`, a per-run bearer, CDP + the app's HTTP MCP), opens a markdown document on the
stage with a **real press** on the Documents pane row, presses the **authored** `stage-surface-toggle` to reach the source arm, and
types into the authored `editor-md-source` textarea with a real CDP input. **Layer: APP / assembled. Exit code: 0.**

| reading | value |
| --- | --- |
| the arm the def is authored on | `editor-md-source`, a real `<textarea>` (`app/modules/provident-stage/index.ts:663-676`), def `{name:'editor-md-source-set', event:'input'}`, body `function (context, value)` (`provident-editor-markdown/index.ts:1038`) |
| the gesture | a real press at `(505,466)` in a `708×160` box, `hit:"editor-md-source"`, `onTarget:true`, then `Input.insertText("A4-VALUE-OK")` |
| the host's own dispatch, read AT THE CALL FRAME (CDP breakpoint on `runtime/renderer/renderer.js:8945`, 1-based; frames `["handleDomEvent","handler"]`) | `eventName:"input"`, **`argCount:2`** |
| **A4.1 — the value at `args[0]`** | `args[0]` = the textarea's own value, **253 characters** = the standing **242** + the **11** typed, ending `…open document.A4-VALUE-OK`; and the MARKDOWN MODEL is **exactly** that value (`editor_read` 253 = textarea 253), the corpus record's body 253 with the typed run in it. **A host that had shifted the view into index 0 would have taken the body's non-string branch and applied the rendered innerHTML instead — the model would not be the textarea.** |
| **A4.2 — the last argument carried `type`** | the last of `extra` is the frozen view: `{type:"input", isComposing:false, isTrusted:true, preventDefault: a function, value:<the same 253>, keys:["defaultPrevented","isComposing","isTrusted","preventDefault","type","value"]}` — **`type` is `"input"`, `preventDefault` is present, and there is NO `target` key** (§5's snapshot rule) |
| teardown | `{"quit":"sent","closed":true,"browserGone":true,"exited":true}` — the app is gone before the verdict (`D-111`) |

**A4 is therefore GREEN, both halves, as a run** — and the row is the *append* form: value first, view last, nothing shifted. **A1
and A5 are PARKED, with the measured reason and a trigger** (never a pass): this app authors **no** `keydown` def (the two
`keydown` sites are raw `addEventListener` calls — `provident-editor-markdown/index.ts:870`, the workaround §6 records, and
`provident-graph-view/index.ts:1294`), and no authored body the operator surface can make **throw** (`editor-md-source-set`'s only
failure arm is the named refusal `value-required`, `index.ts:1039`). Authoring either is a module change, and this pass changes no
module. **Trigger: the owed DR-8 authored def pair (`docs/pending.md`'s `LIVE-SYNTAX-COMPOSITION-GATE`, trigger MET) lands on the
stage surface** — an authored `{event:'keydown', body:(ctx, value, view)=>…view.key…}` def, which then makes A1 a press and A5 a
second press away on the same page this leg already stands on. **A2 remains unrun** (it needs an author→apply round trip of the
same def, which the same owed work supplies).

**Reproduce:** `node app/scripts/verify-acceptance-060.mjs` (it owns its app; ~90 s; `stopApp` in its `finally`). **Run TWICE on this
commit — identical readings both times (`before 242` → `after 253`, `model 253`, `recordBody 253`, the press at `(505,466)`), `ALL DRIVEN
ROWS PASSED`, exit 0 both.**
