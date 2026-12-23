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
