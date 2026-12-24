// scripts/verify-live-syntax-gate.mjs — **THE TWO DR-8 RULES ON THE ASSEMBLED APP** (the app this script itself spawns;
// `RCA-12`: every row below is APP-class, never envelope).
//
// WHAT THIS LEG IS. `app/SPEC-markdown-live-syntax.md` §11.3 ruled the two DOM-only rules OUT of v1 because the ruled home — an
// authored handler def on the stage's `editor-md-surface` — could not see the event (`HandlerDef` had no predicate, the host
// threw the DOM event away, dispatch called `body(ctx)` with `args === []`). `FR-29` was filed for that; it is **ADDRESSED in
// `provident-electron@0.6.0`** in the **R1 append form**: a value-bearing control keeps its value at `args[0]` and the renderer
// appends a **frozen event view** LAST (`dist/renderer/renderer.js` `domEventView` `:8648-8667`, value-first/view-last
// `:8943-8945`, `isComposing` `:8655`, `preventDefault` `:8665`). So the two rules are implementable **as authored defs**, which
// is what DR-8 already ruled, and these rows are their acceptance:
//
//   · **A1** (FR-29's own acceptance row, first ever run) — an AUTHORED `keydown` def on the markdown surface receives
//     `event.key` on a real CDP press, and its `preventDefault()` cancels the browser default. Two rows, because they are two
//     claims: `A1.1` the body's reading of `key` is what decides (same node, same caret, two presses differing ONLY in the key),
//     `A1.2` the cancelled DEFAULT (Chromium's Backspace at a block's text start merges the block into the previous one; the
//     cancelled press must not).
//   · **A5** (FR-29's containment row) — a body that THROWS does not kill the listener: a second event still reaches it. The
//     throw is REAL and inside the real body — the row makes `window.getSelection` throw for exactly one press (the surface's
//     caret read is the first thing the body does), then restores it and drives a second press that must still reach the body.
//     `provident-electron`'s renderer bundle never calls `getSelection` (0 hits), so the injected fault is scoped to our module.
//   · **R1** (`SPEC` §11.3's observable, verbatim: *one Backspace with the caret at a block's text start removes the whole marker
//     run and reverts the block*) — `R1a` the DOM-TEXT limb (the run present in the DOM as text, removed whole by ONE press),
//     `R1b` the REVERT limb (the block's marker run lives in the model line — the shipped `flushHeading` derives `# ` from the
//     element — and ONE press removes it, so the block comes back as `<p>` on the next transform).
//     **What is NOT claimed, and why:** the marker renderer (`md-mark` spans) is its own unit and is NOT shipped at this head, so
//     no row here asserts a faded span; `R1a` places the run in the DOM the only way it exists today (the operator types it), and
//     `R1b` reads the run where it exists today (the model line). Both limbs are the ruled observable; neither is the renderer's row.
//   · **R2** (the composition gate) — no transform runs between `compositionstart` and `compositionend`. Driven with a SYNTHETIC
//     `CompositionEvent` pair on the surface. **THAT IS A PROXY FOR AN OS IME AND IT IS NOT A PASS FOR THE IME HAZARD**:
//     `docs/pending.md`'s PARKED-WITH-TRIGGER row (no input method is drivable from a page session) stands untouched, and this
//     row never closes it. What it does measure is the rule: an `input` that arrives inside the pair does NOT reach the model,
//     and the deferred transform lands AT `compositionend`.
//   · **HB-1** (independent review `2026-12-24`) — the NEW-DOCUMENT path: on an EMPTY surface the operator's first characters are
//     a BARE TEXT CHILD, and the marker rule used to hand that text node back as "the block", walk a TreeWalker ROOTED on it
//     (which finds no node), DISCARD the `remaining === 0` answer, and cancel the key anyway — a swallowed Backspace that wrote
//     nothing. `HB-1a` (the press is not swallowed) and `HB-1b` (the run goes WHOLE from the bare text child) fail on those bytes.
//   · **HB-2** (same review) — the TWO POSITIVE CONTROLS the six negative rows lacked: every press here used to be an `Escape`
//     (no default) or a Backspace exactly at a marker start, and text arrived via `Input.insertText`. An unconditional
//     `preventDefault()` hoisted above the rule's own test would have passed all six while making the surface stop accepting
//     typed characters. `HB-2a` drives an ordinary Backspace INSIDE a block (`Title` → `Titl`) and `HB-2b` a REAL character KEY
//     (`keyDown` carrying text, `Title` → `TitleX`); each edit is one only the browser's default can make.
//
// WHAT IS A PRECONDITION AND WHAT IS THE GESTURE (DR-12's wording discipline). The harness PLACES the model (through the app's
// own `provident.dispatch` door onto the authored `editor-md-surface` def) and PLACES the caret. Every claim below is about what
// the REAL press did to that state — "the caret stayed where it was put", never "where the operator typed".
//
// LAYER, per row in the log: **APP / assembled** for every driven row; **INSTRUMENT** for the `--units-only` rows below (they drive
// this leg's own read/settle/re-dispatch functions at a fake clock — no app, no boot, no socket).
//
// **`D-135` — THE LEG'S OWN INPUT DELIVERY (an INSTRUMENT defect, fixed `2026-12-24`).** Two runs of IDENTICAL bytes produced two
// different red sets (`A5 reached:0` in one; `R1a precondition` — the typed `# ` never landed — with `A1.1`/`R1a` as its consequences
// in the other), on rows nobody had touched: every `Input.insertText` site delivered text and then BELIEVED a fixed `sleep(600)`,
// with no read-back at all, and `A5` reported `reached:0` without consulting the leg's own key recorder. This is the `F-2` class
// `d984fbc` fixed in `verify-rich-caret.mjs` and never ported here. Every input site now goes through ONE instrument
// (`typeIntoSettle`): a read answers UNREADABLE rather than `0` when it cannot see the surface; a reading is accepted only when two
// consecutive readable reads agree across a quiet window (600 ms floor / 3,000 ms cap, earned by the leg's clock and printed); the
// ONE announced re-dispatch is taken only on an AFFIRMATIVE zero, and the page must then have gained EXACTLY `text.length` (a
// DOUBLED character FAILS); and `A5` reads its own recorder plus its fault's own throw/escape counts. **No row's claim was weakened:
// the fixed sleep is the FLOOR of the window, and every added limb is a precondition.**
//
// USAGE   node scripts/verify-live-syntax-gate.mjs
// EXIT    0 = every row passed; 1 = a row failed, or the leg could not run (a driver failure is a FAIL: the row it names is this
//         leg's whole subject).
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders, stopApp, exitWithVerdict } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const CAPS = declareCapabilities('verify-live-syntax-gate', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS

const GRANT = ['read', 'dispatch', 'data', 'module', 'code']
const PROFILE = '/tmp/opencode/verify-live-syntax-gate'
const MCP_PORT = 3833
const CDP_PORT = 9371
const LEG_BOUND_MS = 600_000
/** **`--units-only`: THE INSTRUMENT'S OWN ROWS WITHOUT THE APP** (the `verify-rich-caret.mjs` idiom `d984fbc` uses, ported here for
 *  `D-135`). A change to the instrument must be red→green at a fake-clock grain in SECONDS, and the rows must drive THESE
 *  functions — never a copy of them in a scratch file. This flag runs the unit blocks below (which need no app: they inject the
 *  clock and the read sequence), prints the verdict and exits BEFORE the profile wipe and the boot. The gate never passes it, so
 *  the assembled leg's shape is untouched. */
const UNITS_ONLY = process.argv.includes('--units-only')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const parked = []
const pass = (label, detail = '') => console.log(`  PASS  ${label}${detail === '' ? '' : ` — ${detail}`}`)
const fail = (label, detail = '') => { failures.push(label); console.log(`  FAIL  ${label}${detail === '' ? '' : ` — ${detail}`}`) }
const park = (label, detail) => { parked.push(label); console.log(`  PARK  ${label} — ${detail}`) }
const check = (label, ok, detail = '') => { if (ok) pass(label, detail); else fail(label, detail); return ok }
const LAYER = 'APP / assembled'

console.log(`[live-syntax-gate] layer: ${LAYER} · profile ${PROFILE} · ports mcp ${MCP_PORT} / cdp ${CDP_PORT}`)
console.log('[live-syntax-gate] the two rules `SPEC` §11.3 ruled out of v1 are now AUTHORABLE (FR-29 ADDRESSED, 0.6.0): an authored keydown def reads `event.key` and cancels the default; a composition pair gates the transform')

// THE BOOT AND ITS WATCHDOG STAND AFTER THE INSTRUMENT'S OWN ROWS (below): `--units-only` must reach its verdict BEFORE a profile is
// wiped or a child is spawned, so the unit grain can never need a display, a port or a box.

let ws = null
let nextId = 1
const pending = new Map()

async function connectCdp() {
  for (let attempt = 0; attempt < 240; attempt += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json()
      const page = list.find((target) => target.type === 'page' && String(target.url).startsWith('file://'))
      if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
    } catch { /* not up */ }
    await sleep(250)
  }
  if (!ws) throw new Error(`no CDP page target on ${CDP_PORT}`)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error('cdp ws error')) })
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
  }
}
function send(method, params = {}) {
  const id = nextId
  nextId += 1
  return new Promise((resolve, reject) => {
    pending.set(id, (message) => { if (message.error) reject(new Error(`${method}: ${message.error.message}`)); else resolve(message.result) })
    ws.send(JSON.stringify({ id, method, params }))
  })
}
let evaluates = 0
const evaluate = async (expression) => {
  evaluates += 1
  const answer = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (answer.result?.subtype === 'error') throw new Error(`evaluate error: ${answer.result.description}`)
  return answer.result?.value
}
const waitFor = async (label, predicate, timeoutMs) => {
  const deadline = Date.now() + timeoutMs
  let last = await predicate()
  while (Date.now() < deadline && last !== true) { await sleep(200); last = await predicate() }
  if (last !== true) console.log(`[live-syntax-gate] '${label}' did not settle inside ${timeoutMs} ms`)
  return last === true
}

/** A REAL CDP press on a rendered element (centre of its box), with the hit-test recorded so an off-target coordinate is
 *  visible instead of silent. */
async function press(id) {
  const box = await evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const el = (page ? page.querySelector(${JSON.stringify(`[id="${id}"]`)}) : null) || document.getElementById(${JSON.stringify(id)})
    if (!el) return null
    el.scrollIntoView({ block: 'center' })
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return null
    const x = Math.round(r.x + r.width / 2), y = Math.round(r.y + r.height / 2)
    const hit = document.elementFromPoint(x, y)
    return { x, y, w: Math.round(r.width), h: Math.round(r.height), hit: hit ? (hit.id || hit.tagName) : null, onTarget: !!(hit && (hit === el || el.contains(hit))) }
  })()`)
  if (box === null) return null
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y, buttons: 0 })
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', buttons: 1, clickCount: 1 })
  await sleep(60)
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', buttons: 0, clickCount: 1 })
  await sleep(420)
  return box
}

// **THE HARNESS'S OWN KEY INSTRUMENT** (measured `2026-12-24`: a `rawKeyDown` can be dropped by the browser when the window is
// not the OS focus owner, and a dropped key looks EXACTLY like a rule that did not fire — a false green for any "nothing happened"
// claim). One capture-phase `keydown` counter on `window` tells the two apart. It is the BATTERY's instrument, not app behaviour:
// it counts and does nothing else, and no app code reads it.
//
// **`D-135` adds the SECOND reading this instrument was missing** (`prevented`): the same keydown is inspected again in the BUBBLE
// phase on `window`, i.e. AFTER the authored def on the surface has run, so `event.defaultPrevented` says whether a handler CANCELLED
// the browser's default. That is the difference between "the editing command was refused by the browser" (a dropped EDIT — a harness
// fact, the class the effect rows below re-press once for) and "a rule cancelled the key" (the app's own behaviour, and for the two
// positive controls an APP BUG that must stay red). Without it, a delivered press that deleted nothing had two meanings.
const armKeyRecorder = () => evaluate(`(() => {
  if (window.__keys !== undefined) { window.__keys.count = 0; window.__keys.prevented = 0; return { already: true } }
  window.__keys = { count: 0, prevented: 0, last: '', target: null, onSurface: null, caret: null, caretKnown: false }
  window.addEventListener('keydown', function (event) {
    window.__keys.count += 1
    window.__keys.last = String((event && event.key) || '')
    const surface = (document.getElementById('stage-doc') || document).querySelector('[id="editor-md-surface"]')
    const target = event ? event.target : null
    window.__keys.target = target ? (target.id || target.tagName || null) : null
    window.__keys.onSurface = !!(surface && target && (target === surface || surface.contains(target)))
    window.__keys.caret = null
    window.__keys.caretKnown = false
    const reader = window.__a5 !== undefined && window.__a5 !== null && typeof window.__a5.restore === 'function' ? window.__a5.restore : window.getSelection
    if (typeof reader === 'function') {
      try {
        const sel = reader.call(window)
        const range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null
        window.__keys.caretKnown = true
        if (range) {
          window.__keys.caret = {
            collapsed: range.collapsed,
            inSurface: surface ? surface.contains(range.startContainer) : null,
            offset: range.startOffset,
            container: range.startContainer && range.startContainer.nodeType === 3 ? 'text' : (range.startContainer && range.startContainer.tagName ? range.startContainer.tagName : null),
          }
        }
      } catch (error) { window.__keys.caretKnown = false }
    }
  }, true)
  window.addEventListener('keydown', function (event) { if (event && event.defaultPrevented === true) window.__keys.prevented += 1 }, false)
  return { armed: true }
})()`)
const resetKeys = () => evaluate(`(() => { if (window.__keys) { window.__keys.count = 0; window.__keys.prevented = 0; window.__keys.last = ''; window.__keys.target = null; window.__keys.onSurface = null; window.__keys.caret = null; window.__keys.caretKnown = false } return true })()`)
const keyCount = () => evaluate(`(window.__keys ? window.__keys.count : -1)`)
/** The recorder's whole reading for one press: how many `keydown`s the page saw, how many of them a handler CANCELLED, whether the key
 *  reached the surface's own subtree, the caret the press MET (read at dispatch time), and the last key it saw. `count === -1` means the
 *  recorder is absent — "no reading", never "zero". */
const keyReading = () => evaluate(`(() => window.__keys ? { count: window.__keys.count, prevented: window.__keys.prevented, last: window.__keys.last, target: window.__keys.target, onSurface: window.__keys.onSurface, caret: window.__keys.caret, caretKnown: window.__keys.caretKnown } : { count: -1, prevented: -1, last: '', target: null, onSurface: null, caret: null, caretKnown: false })()`)

/** A REAL character key: `keyDown` carrying its TEXT (never `Input.insertText`), so the claim is about a KEYDOWN reaching the
 *  authored def while the browser's own insertion default still runs. A `preventDefault()` on this path leaves the surface
 *  unable to accept a typed character — which is exactly what the two positive controls below exist to catch. */
async function typeChar(ch) {
  const upper = ch.toUpperCase()
  const code = `Key${upper}`
  const virtualKeyCode = upper.charCodeAt(0)
  const dispatchOnce = async () => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, code, text: ch, unmodifiedText: ch, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode })
    await sleep(60)
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode })
  }
  await resetKeys()
  await dispatchOnce()
  await sleep(500)
  let redispatched = false
  if ((await keyCount()) === 0) {
    console.log(`[live-syntax-gate] harness: the typed '${ch}' key registered NO keydown in the page — dispatched once more`)
    redispatched = true
    await resetKeys()
    await dispatchOnce()
    await sleep(500)
  }
  await sleep(150)
  const reading = await keyReading()
  return { key: ch, delivered: reading.count, prevented: reading.prevented, last: reading.last, target: reading.target, onSurface: reading.onSurface, caret: reading.caret, caretKnown: reading.caretKnown, redispatched }
}

/** A REAL CDP key press: `keydown` (raw, so the browser's own editing default is what runs) then `keyup`. A press the page never
 *  saw is RE-DISPATCHED ONCE and said out loud — that is a harness fact, never a row outcome. **IT RETURNS WHAT THE PAGE SAW**
 *  (`D-135`): `delivered` is the leg's own `__keys` count for the press that stands (`0` = the page never saw it, `-1` = the
 *  recorder itself is absent), `prevented` is how many of those keydowns a handler CANCELLED, `onSurface`/`target` are where the key
 *  landed, `caret` is the selection the press MET (read at dispatch time), and `redispatched` says whether the one re-dispatch was
 *  taken. A row that names this press reads that record instead of assuming delivery. */
async function keyPress(key, code, virtualKeyCode) {
  const dispatchOnce = async () => {
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode })
    await sleep(40)
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode })
  }
  await resetKeys()
  await dispatchOnce()
  await sleep(450)
  let reading = await keyReading()
  let redispatched = false
  if (reading.count === 0) {
    console.log(`[live-syntax-gate] harness: the '${key}' press registered NO keydown in the page (the input never reached it) — dispatched once more`)
    redispatched = true
    await resetKeys()
    await dispatchOnce()
    await sleep(550)
    reading = await keyReading()
  }
  await sleep(150)
  return { key, delivered: reading.count, prevented: reading.prevented, last: reading.last, target: reading.target, onSurface: reading.onSurface, caret: reading.caret, caretKnown: reading.caretKnown, redispatched }
}
const backspace = () => keyPress('Backspace', 'Backspace', 8)
const escape = () => keyPress('Escape', 'Escape', 27)

// ══ THE SETTLE INSTRUMENT (D-135) — the discipline `d984fbc` proved in `verify-rich-caret.mjs`, ported here ═══════════════════
// **D-135: THIS LEG'S INPUT DELIVERY WAS UNSETTLED, so two runs of identical bytes produced two different red sets** (`A5 reached:0`
// in one, `R1a precondition` + its two consequences in the other). Every `Input.insertText` site delivered text and then BELIEVED a
// fixed `sleep(600)`: there was no read-back, so "the page saw 0 characters" and "I could not see the page" were the same answer and
// one unconfirmed zero was enough to type again. That is the `F-2` class `d984fbc` fixed in `verify-rich-caret.mjs` and never ported
// here. This is an INSTRUMENT fix — it changes no row's claim, and each limb below is a PRECONDITION strengthening:
//   (1) UNREADABLE IS ANSWERABLE — `readOnce` answers `{readable:false, reason}` for a missing/detached node, a read that throws, or a
//       value that is not text — never `0 characters` — so "the surface says zero" and "I could not see the surface" are different
//       answers, and only the former may trigger a re-dispatch.
//   (2) SAMPLE TO A SETTLE, THEN CONCLUDE — `settleRead` accepts a reading only when two CONSECUTIVE measurable reads AGREE across a
//       quiet window (`600 ms` floor, `3,000 ms` cap, earned by the leg's own clock through `settleBound` and PRINTED), so a snapshot
//       taken mid-repaint is a sample, never a conclusion.
//   (3) ONE RE-DISPATCH, ONLY ON AN AFFIRMATIVE ZERO (the settled text is still the pre-type text), announced — and afterwards the page
//       must have gained EXACTLY `text.length`: a DOUBLED character is an instrument fault that FAILS, never a pass.
//   (4) `A5` READS ITS OWN RECORDER — `faultReading` takes the key recorder's count, the injected throw's own count and the page's
//       uncaught-error count, so a DROPPED PRESS, a probe the body NEVER REACHED and a throw that ESCAPED the listener are three
//       different readings instead of one `reached > 0`.
const LEG_T0 = Date.now()
const SETTLE_FLOOR_MS = 600
const SETTLE_CAP_MS = 3_000
const SETTLE_SCALE = 0.1
const SETTLE_BUDGET_MS = 12_000
const SETTLE_MAX_READS = 24
/** **THE QUIET WINDOW IS A FUNCTION OF THE LEG'S OWN CLOCK.** The figure the fixed sleep always was stays the FLOOR (a fresh leg
 *  waits exactly what it always waited, so no row's claim is weakened), a tenth of the leg's elapsed time is the allowance (a slow
 *  host earns a longer window over the same chain), and the CAP keeps a genuinely never-settling surface from eating the leg's budget. */
const settleBound = (legElapsedMs, { floorMs = SETTLE_FLOOR_MS, capMs = SETTLE_CAP_MS, scale = SETTLE_SCALE } = {}) => {
  const elapsed = Number.isFinite(legElapsedMs) && legElapsedMs > 0 ? legElapsedMs : 0
  return Math.min(capMs, Math.max(floorMs, Math.round(elapsed * scale)))
}
/** **A READ MUST BE ABLE TO SAY "I COULD NOT SEE THE SURFACE" — `0 CHARACTERS` AND `NO READING` ARE DIFFERENT ANSWERS.** A reader may
 *  answer a string, `{readable, text}`, or nothing at all; only a `readable:true` answer carrying text is a READING, and everything
 *  else is `{readable:false, reason}` — never a zero, so no row can conclude from it. */
async function readOnce(read) {
  let raw
  try {
    raw = await read()
  } catch (error) {
    return { readable: false, text: null, reason: `the read threw (${String(error && error.message ? error.message : error).slice(0, 120)})` }
  }
  if (raw === null || raw === undefined) return { readable: false, text: null, reason: 'no surface at the sampling instant' }
  if (typeof raw === 'string') return { readable: true, text: raw }
  if (typeof raw === 'object') {
    if (raw.readable === false) return { readable: false, text: null, reason: String(raw.reason ?? 'the reader could not see the surface') }
    if (raw.text === null || raw.text === undefined) return { readable: false, text: null, reason: 'the read carried no text' }
    return { readable: true, text: String(raw.text) }
  }
  return { readable: false, text: null, reason: `the read answered a ${typeof raw}, which is not text` }
}
/** **SAMPLE TO A SETTLE, THEN RE-READ.** A reading is two CONSECUTIVE measurable reads that AGREE, separated by the quiet window the
 *  leg's own clock earns — so a snapshot taken while the apply/repaint is mid-flight is a SAMPLE, never a conclusion. An affirmative
 *  zero (the settled text is the text the wait opened on) is therefore a zero the DOM held still for a whole window, not one bad read. */
async function settleRead({ read, prev = null, quietMs = SETTLE_FLOOR_MS, budgetMs = SETTLE_BUDGET_MS, maxReads = SETTLE_MAX_READS, now = () => Date.now(), sleepFn = sleep }) {
  const started = now()
  let last = prev === null ? await readOnce(read) : prev
  let reads = prev === null ? 1 : 0
  while (reads < maxReads && now() - started < budgetMs) {
    await sleepFn(quietMs)
    const next = await readOnce(read)
    reads += 1
    if (last.readable === true && next.readable === true && last.text === next.text) {
      return { ...next, settled: true, reads, elapsedMs: now() - started }
    }
    last = next
  }
  return { ...last, settled: false, reads, elapsedMs: now() - started }
}
/** **THE TYPING INSTRUMENT: ONE DISPATCH, A SETTLED READ, AND THE ONE RE-DISPATCH THE KEY INSTRUMENT ALREADY USES.** It re-dispatches
 *  ONCE and SAYS SO — but ONLY on an AFFIRMATIVE zero (the page's text was readable, the DOM had stopped changing, and it still showed
 *  exactly the pre-type text). An UNREADABLE read (no node, or a read that landed inside the repaint window) is reported as such and
 *  NEVER as a zero, so it can never trigger a second character. The record carries what the PAGE saw (`firstSaw`/`saw`/`exact`), and
 *  `typed` is TRUE only when the page gained EXACTLY `text.length` — a doubled character is an instrument fault that FAILS. */
async function typeIntoSettle({ label, text, insertText, readPageText, placeCaret = null, settleMs = 250, quietMs = null, legElapsedMs = 0, sleepFn = sleep, now = () => Date.now(), log = console.log }) {
  const windowMs = quietMs === null ? settleBound(legElapsedMs) : Number(quietMs)
  const budgetMs = Math.max(SETTLE_BUDGET_MS, windowMs * 6)
  const settleArgs = { read: readPageText, quietMs: windowMs, budgetMs, now, sleepFn }
  const before = await settleRead(settleArgs)
  await insertText(text)
  if (settleMs > 0) await sleepFn(settleMs)
  const first = await readOnce(readPageText)
  const firstSaw = before.readable === true && first.readable === true ? first.text.length - before.text.length : null
  let after = await settleRead({ ...settleArgs, prev: first })
  const base = { label, text, quietMs: windowMs, budgetMs, reads: after.reads, elapsedMs: after.elapsedMs }
  if (before.readable !== true || after.readable !== true) {
    const reason = before.readable !== true ? before.reason : after.reason
    log(`[live-syntax-gate] typing could not read the surface ('${label}'): ${reason} — NO re-dispatch taken (a read that cannot see the surface is not \`page saw 0 characters\`)`)
    return { ...base, before: before.readable === true ? before.text : null, after: after.readable === true ? after.text : null, firstSaw, saw: null, readable: false, unreadable: true, settled: after.settled === true, redispatched: false, exact: false, typed: false, reason }
  }
  const zero = after.settled === true && after.text === before.text
  let redispatched = false
  if (zero === true) {
    redispatched = true
    log(`[live-syntax-gate] typing re-dispatched: page saw 0 characters ('${label}') — the instrument's event was lost, not the app's; dispatched once more`)
    if (typeof placeCaret === 'function') await placeCaret()
    await insertText(text)
    if (settleMs > 0) await sleepFn(settleMs)
    after = await settleRead(settleArgs)
  }
  if (after.readable !== true) {
    log(`[live-syntax-gate] typing could not read the surface after the re-dispatch ('${label}'): ${after.reason} — the page's gain cannot be asserted`)
    return { ...base, reads: after.reads, elapsedMs: after.elapsedMs, before: before.text, after: null, firstSaw, saw: null, readable: false, unreadable: true, settled: after.settled === true, redispatched, exact: false, typed: false, reason: after.reason }
  }
  const saw = after.text.length - before.text.length
  const exact = saw === text.length
  const typed = after.settled === true && exact === true
  if (after.settled !== true) log(`[live-syntax-gate] typing could not be settled ('${label}'): the page's text was still changing over ${after.reads} reads — the gain cannot be asserted`)
  return { ...base, reads: after.reads, elapsedMs: after.elapsedMs, before: before.text, after: after.text, firstSaw, saw, exact, typed, readable: true, unreadable: false, settled: after.settled === true, redispatched }
}
/** **A PRESS WHOSE CLAIM IS ITS EFFECT — settled, and re-pressed ONCE only on an AFFIRMATIVE reading that the PRECONDITION failed**
 *  (`D-135`). Two reds in the `2026-12-24` double run reddened rows nobody had touched, and both were DELIVERED presses that moved
 *  nothing: a `Backspace` at a block's end the browser refused to edit (the `HB-2a` control), and a `Backspace` at an `<h1>`'s text start
 *  the marker rule never acted on (`R1b`/`A1.2` — the caret this leg had just placed was not what the press met, which the page now says
 *  for itself through `__keys.caret`). The shipped row pressed once and read once. This is the same "one read is a conclusion" defect as
 *  the text instrument, and it gets the same discipline:
 *   · the effect is read to a SETTLE (`settleRead`: two agreeing reads across a quiet window), never a single read;
 *   · ONE re-press is taken, ANNOUNCED, and only on an affirmative cause the page names — the press never reached the page, the press did
 *     not meet the caret/target the row PLACED, or (for a row whose claim is the BROWSER's default) the page saw an un-cancelled press
 *     and the default moved nothing;
 *   · a press a handler CANCELLED, or one that met its precondition and still moved nothing, is the APP's own answer: **NOT re-pressed**,
 *     and the row stays RED with the reading;
 *   · the caller's exact predicate is untouched — a doubled edit still fails it (`Title` → `Tit` is not `Titl`). */
async function pressForEffect({ label, press, place = null, read, predicate, delivery = null, repairOnNoEffect = false, quietMs = SETTLE_FLOOR_MS, log = console.log }) {
  const placeOnce = async () => { if (typeof place === 'function') await place() }
  const before = await settleRead({ read, quietMs })
  await placeOnce()
  let record = await press()
  let reading = await settleRead({ read, quietMs })
  let repressed = false
  let cause = null
  const caused = () => reading.readable === true && reading.settled === true && predicate(reading.text) === true
  if (caused() !== true) {
    const seen = Number(record?.delivered ?? 0)
    const cancelled = Number(record?.prevented ?? 0) > 0
    const metPrecondition = delivery === null ? seen > 0 : (seen > 0 && delivery(record) === true)
    if (seen <= 0) cause = `the press never reached the page (the key recorder counted ${seen}) — a harness fact, not the app`
    else if (cancelled) cause = 'a handler CANCELLED the key and nothing moved — the APP\'s answer, NOT re-pressed'
    else if (delivery !== null && metPrecondition !== true) cause = `the page saw the press but NOT with the precondition this row placed (caret ${JSON.stringify(record?.caret ?? null)}, target ${JSON.stringify(record?.target ?? null)}) — a harness fact, not the app`
    else if (repairOnNoEffect === true) cause = 'the page saw the press, NO handler cancelled it, and the browser default moved nothing — the EDIT was dropped, not the app'
    else cause = 'the press met its precondition and moved nothing — the APP\'s answer, NOT re-pressed'
    const repairWorthTaking = seen > 0 && cancelled === false && (metPrecondition !== true || repairOnNoEffect === true)
    if (repairWorthTaking === true) {
      repressed = true
      log(`[live-syntax-gate] key re-dispatched: ${cause} ('${label}') — re-placed and pressed once more`)
      await placeOnce()
      record = await press()
      reading = await settleRead({ read, quietMs })
    }
  }
  const ok = reading.readable === true && reading.settled === true && predicate(reading.text) === true
  const shown = (value) => (value === null || value === undefined ? 'UNREADABLE' : JSON.stringify(value))
  log(`[live-syntax-gate] press '${label}': keys seen ${record?.delivered ?? 'UNREADABLE'}, reached surface ${String(record?.onSurface ?? 'UNREADABLE')}, cancelled ${record?.prevented ?? 'UNREADABLE'}, caret at dispatch ${shown(record?.caret ?? null)}, quiet window ${quietMs} ms, reads ${reading.reads}, waited ${reading.elapsedMs} ms, before ${shown(before.readable === true ? before.text : null)}, after ${shown(reading.readable === true ? reading.text : null)}, settled ${reading.settled}, caused ${ok}, re-pressed ${repressed}${cause === null ? '' : `, cause ${cause}`}`)
  return { record, before: before.readable === true ? before.text : null, after: reading.readable === true ? reading.text : null, ok, repressed, cause, quietMs, reads: reading.reads, waitedMs: reading.elapsedMs, settled: reading.settled === true, reason: reading.reason ?? null }
}

/** **A5's OWN READING** (`D-135` item 4): the shipped row asserted `reached > 0` and nothing else, so three different failures were
 *  one observation. `facts` is `{keysSeen, reached, thrown, uncaught}` — the leg's own key recorder for that press, the injected
 *  `getSelection`'s own call count, the count of times it actually THREW, and the page's uncaught-error events while the fault was armed
 *  (a contained throw must produce none). `ok` is the row's precondition; `reason` names WHICH failure it is. */
function faultReading(facts) {
  const keys = Number(facts?.keysSeen ?? 0)
  const hits = Number(facts?.reached ?? 0)
  const raises = Number(facts?.thrown ?? 0)
  const escapes = Number(facts?.uncaught ?? 0)
  const delivered = keys > 0
  const probed = hits > 0
  const threw = raises > 0
  const contained = escapes === 0
  const ok = delivered === true && probed === true && threw === true && contained === true
  const reason = keys < 0
    ? 'the leg\'s key recorder is not installed (`window.__keys` is absent) — the DELIVERY of this press cannot be read at all, so `reached 0` here means nothing'
    : delivered !== true
      ? 'the press was never seen by the page (the key recorder counted 0 keydowns) — a DROPPED press, not a rule that failed'
      : probed !== true
        ? 'the press reached the page but the authored body never read the caret — the fault was ARMED and NEVER REACHED'
        : threw !== true
          ? 'the fault was reached but never threw — the probe is installed and not the instrument'
          : contained !== true
            ? `the injected throw ESCAPED the listener (${escapes} uncaught error event(s) while the fault was armed)`
            : null
  return { ok, delivered, probed, threw, contained, keys, hits, raises, escapes, reason }
}

const SURFACE = `(document.getElementById('stage-doc') || document).querySelector('[id="editor-md-surface"]')`

/** **THE PAGE'S TEXT, AS A READING THAT CAN SAY "I COULD NOT SEE THE SURFACE"** (`D-135`). A missing node, or a node the apply has
 *  taken away, is `{readable:false, reason}` — **never** `''`. Whether the text is SETTLED is `settleRead`'s business, so a snapshot
 *  taken inside the apply/repaint window is a sample and never a conclusion. */
const surfaceTextRead = () => evaluate(`(() => {
  const surface = ${SURFACE}
  if (!surface) return { readable: false, reason: 'no editor-md-surface node at the sampling instant' }
  if (surface.isConnected === false) return { readable: false, reason: 'the surface node is detached (the apply is between paints)' }
  return { readable: true, text: String(surface.textContent || '') }
})()`)

/** **ONE TYPED RUN, ITS SETTLE, AND ITS PRINTED READING** (`D-135`). Every `Input.insertText` site in this leg goes through this
 *  function, so no site can take a fixed sleep and believe it. The reading is PRINTED for the row it belongs to: the quiet window
 *  (and the clock that earned it), the bound, the time waited, the reads taken, the first read's gain, the settled gain, whether
 *  it is exactly `text.length`, and whether the one re-dispatch was taken. */
async function typeRow(label, text, { settleMs = 250, quietMs = null } = {}) {
  const legElapsedMs = Date.now() - LEG_T0
  const reading = await typeIntoSettle({
    label,
    text,
    insertText: async (payload) => { await send('Input.insertText', { text: payload }) },
    readPageText: surfaceTextRead,
    settleMs,
    quietMs,
    legElapsedMs,
    sleepFn: sleep,
  })
  const shown = (value) => (value === null || value === undefined ? (reading.readable === true ? 'n/a' : 'UNREADABLE') : String(value))
  console.log(`[live-syntax-gate] typing '${label}': quiet window ${reading.quietMs} ms (leg elapsed ${legElapsedMs} ms, floor ${SETTLE_FLOOR_MS} ms, cap ${SETTLE_CAP_MS} ms, k ${SETTLE_SCALE}), bound ${reading.budgetMs} ms, waited ${reading.elapsedMs} ms, reads ${reading.reads}, before ${reading.before === null ? 'UNREADABLE' : `${reading.before.length} chars`}, first read ${shown(reading.firstSaw)}, settled ${reading.settled}, saw ${shown(reading.saw)}, exact ${reading.exact}, re-dispatched ${reading.redispatched}${reading.reason ? `, reason ${reading.reason}` : ''}`)
  return reading
}

/** The rendered surface's own state: its html, its blocks (tag + text) and where the caret stands. */
const surfaceState = () => evaluate(`(() => {
  const surface = ${SURFACE}
  if (!surface) return null
  const sel = window.getSelection()
  const range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null
  const focused = document.activeElement === surface
  return {
    html: String(surface.innerHTML),
    text: String(surface.textContent || ''),
    display: getComputedStyle(surface).display,
    focused,
    blocks: [...surface.children].map((block) => ({ tag: block.tagName, text: String(block.textContent || '') })),
    collapsed: range ? range.collapsed : null,
    inSurface: range ? surface.contains(range.startContainer) : null
  }
})()`)

/** PLACE the caret at the start of block `index`'s text (DR-12: a harness-placed selection is admissible as a PRECONDITION). */
const placeCaretAtBlockStart = (index) => evaluate(`(() => {
  const surface = ${SURFACE}
  if (!surface) return { error: 'no-surface' }
  const blocks = [...surface.children]
  const block = blocks[${Number(index)}]
  if (!block) return { error: 'no-block', blocks: blocks.map((b) => b.tagName) }
  if (typeof surface.focus === 'function') surface.focus()
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null)
  const first = walker.nextNode()
  if (!first) return { error: 'no-text-node', tag: block.tagName }
  const range = document.createRange()
  range.setStart(first, 0)
  range.collapse(true)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
  return { tag: block.tagName, text: String(block.textContent || ''), collapsed: sel.isCollapsed, inSurface: surface.contains(range.startContainer), activeElement: document.activeElement === surface }
})()`)

/** PLACE the caret at the END of block `index`'s text — INSIDE the block and never at its text start, which is the position the
 *  marker rule is keyed on (the positive control for an ORDINARY Backspace: the default must delete one character there). */
const placeCaretAtBlockEnd = (index) => evaluate(`(() => {
  const surface = ${SURFACE}
  if (!surface) return { error: 'no-surface' }
  const block = [...surface.children][${Number(index)}]
  if (!block) return { error: 'no-block' }
  if (typeof surface.focus === 'function') surface.focus()
  const range = document.createRange()
  range.selectNodeContents(block)
  range.collapse(false)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
  return { tag: block.tagName, text: String(block.textContent || ''), collapsed: sel.isCollapsed, inSurface: surface.contains(range.startContainer), activeElement: document.activeElement === surface }
})()`)

/** PLACE the caret at the start of the surface's FIRST text node — the NEW-DOCUMENT path, where the operator's first characters
 *  are a BARE TEXT CHILD of the surface and there is no element block to walk (DR-12: a harness-placed selection is admissible
 *  as a PRECONDITION). */
const placeCaretAtSurfaceTextStart = () => evaluate(`(() => {
  const surface = ${SURFACE}
  if (!surface) return { error: 'no-surface' }
  if (typeof surface.focus === 'function') surface.focus()
  const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT, null)
  const first = walker.nextNode()
  if (!first) return { error: 'no-text-node', html: String(surface.innerHTML) }
  const range = document.createRange()
  range.setStart(first, 0)
  range.collapse(true)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
  return { text: String(first.data), bare: first.parentNode === surface, children: surface.children.length, collapsed: sel.isCollapsed, inSurface: surface.contains(range.startContainer), activeElement: document.activeElement === surface }
})()`)

// ══ D-135's UNIT ROWS — THE INSTRUMENT, DRIVEN AT A FAKE-CLOCK GRAIN, WITHOUT THE APP ═════════════════════════════════════════
// **LAYER (`RCA-12`): the INSTRUMENT layer — no app, no engine, no renderer, no socket, no boot.** The clock and the read sequence
// are INJECTED, so "lost", "mid-repaint", "doubled" and "unreadable" are DECIDED here in fake seconds instead of hoped for on a live
// box. The live rows further down drive the SAME functions with `Date.now` and the app's own surface.
//
// **RED FIRST (`RCA-1`)**: the bodies above are the SHIPPED shape, so this block is the red set — `node
// scripts/verify-live-syntax-gate.mjs --units-only` must FAIL before the discipline is ported. Each row states the reading it
// settled on (quiet window, bound, waited, reads, `firstSaw`, `saw`, `exact`), which is also the shape every live row prints.
function unitClock() {
  let held = 0
  return { now: () => held, sleep: async (ms) => { held += Number(ms) }, advance: (ms) => { held += Number(ms) } }
}
{
  const BASE = 'B'.repeat(242)

  // (1) A READ THAT CANNOT SEE THE SURFACE IS NOT "0 CHARACTERS". The shipped read coerced a missing node to `''`, called that a zero
  // and typed a SECOND character; with the discipline it answers UNREADABLE, so the one re-dispatch is NOT taken.
  {
    const clock = unitClock()
    const logs = []
    let dispatched = 0
    const blind = await typeIntoSettle({
      label: 'the surface cannot be read',
      text: 'Q',
      insertText: async () => { dispatched += 1 },
      readPageText: async () => null,
      sleepFn: clock.sleep,
      now: clock.now,
      quietMs: 600,
      log: (line) => logs.push(String(line)),
    })
    check('INSTRUMENT/D-135 unit: a read that lands on NO NODE answers UNREADABLE and is never `page saw 0 characters` — the one re-dispatch is NOT taken (dispatched once), and the record reports no reading (`saw` null, `after` null) instead of a zero',
      dispatched === 1 && blind.redispatched === false && blind.unreadable === true && blind.readable === false
        && blind.saw === null && blind.after === null && blind.typed === false
        && logs.some((line) => /could not read/.test(line)) && logs.some((line) => /re-dispatched/.test(line)) === false,
      JSON.stringify({ dispatched, redispatched: blind.redispatched, unreadable: blind.unreadable, saw: blind.saw, after: blind.after, typed: blind.typed, reads: blind.reads, quietMs: blind.quietMs, logs }).slice(0, 400))
  }

  // (2) MID-REPAINT IS A SAMPLE, NOT A CONCLUSION. The pre-type read is settled; the FIRST post-insert read still shows the PRE-TYPE
  // text (the repaint is mid-flight); the following reads show it landed. Sampling to a settle turns that into `saw 1` with NO
  // re-dispatch — the measured sequence that produced a doubled character becomes one character.
  {
    const clock = unitClock()
    const logs = []
    let dispatched = 0
    const reads = [
      { readable: true, text: BASE },
      { readable: true, text: BASE },
      { readable: true, text: BASE },
      { readable: true, text: `${BASE}Q` },
      { readable: true, text: `${BASE}Q` },
    ]
    let at = 0
    const settledRow = await typeIntoSettle({
      label: 'a mid-repaint read is not a zero',
      text: 'Q',
      insertText: async () => { dispatched += 1 },
      readPageText: async () => reads[Math.min(at++, reads.length - 1)],
      sleepFn: clock.sleep,
      now: clock.now,
      quietMs: 600,
      log: (line) => logs.push(String(line)),
    })
    check('INSTRUMENT/D-135 unit: a read taken MID-REPAINT (the surface still shows the pre-type text) does not count as zero — the first post-insert read saw 0, the sample runs to a settle and re-reads, so NO re-dispatch is taken and the page\'s single character reads as exactly +1',
      dispatched === 1 && settledRow.redispatched === false && settledRow.unreadable === false
        && settledRow.firstSaw === 0 && settledRow.settled === true && settledRow.saw === 1 && settledRow.exact === true && settledRow.typed === true,
      JSON.stringify({ dispatched, reads: at, redispatched: settledRow.redispatched, settled: settledRow.settled, firstSaw: settledRow.firstSaw, saw: settledRow.saw, exact: settledRow.exact, typed: settledRow.typed, quietMs: settledRow.quietMs, logs }).slice(0, 400))
  }

  // (3) A DOUBLED CHARACTER IS AN INSTRUMENT FAULT, NOT A PASS. The event is lost, the ONE re-dispatch is taken and this page takes it
  // TWICE (the measured `242 → 244`). The row must FAIL: the page had to gain EXACTLY `text.length`.
  {
    const clock = unitClock()
    const logs = []
    let dispatched = 0
    const page = { text: BASE }
    const doubled = await typeIntoSettle({
      label: 'the re-dispatch doubled the character',
      text: 'Q',
      insertText: async () => { dispatched += 1; if (dispatched >= 2) page.text = `${page.text}QQ` },
      readPageText: async () => page.text,
      sleepFn: clock.sleep,
      now: clock.now,
      quietMs: 600,
      log: (line) => logs.push(String(line)),
    })
    check('INSTRUMENT/D-135 unit: when the ONE re-dispatch types the character TWICE the row FAILS (`saw 2`, `exact false`, `typed false`) — a doubled character is an instrument fault and never a pass',
      dispatched === 2 && doubled.redispatched === true && doubled.saw === 2 && doubled.exact === false && doubled.typed === false
        && logs.some((line) => /typing re-dispatched: page saw 0 characters/.test(line)),
      JSON.stringify({ dispatched, redispatched: doubled.redispatched, saw: doubled.saw, exact: doubled.exact, typed: doubled.typed, reads: doubled.reads }).slice(0, 300))
  }

  // (4) THE RECOVERY: an event the page LOST is recovered by ONE re-dispatch and the recovery is REPORTED, so a green row beside that
  // reading is never a page that was not typed into.
  {
    const clock = unitClock()
    const logs = []
    let attempts = 0
    const page = { text: BASE }
    const recovered = await typeIntoSettle({
      label: 'lost once',
      text: 'Q',
      insertText: async () => { attempts += 1; if (attempts >= 2) page.text = `${page.text}Q` },
      readPageText: async () => page.text,
      sleepFn: clock.sleep,
      now: clock.now,
      quietMs: 600,
      log: (line) => logs.push(String(line)),
    })
    check('INSTRUMENT/D-135 unit: an event the page LOST is recovered by ONE re-dispatch and the recovery is REPORTED (`firstSaw` 0, `saw` 1, re-dispatched, the line printed)',
      attempts === 2 && recovered.redispatched === true && recovered.firstSaw === 0 && recovered.saw === 1 && recovered.typed === true
        && logs.some((line) => /typing re-dispatched: page saw 0 characters/.test(line)),
      JSON.stringify({ attempts, redispatched: recovered.redispatched, firstSaw: recovered.firstSaw, saw: recovered.saw, typed: recovered.typed, logs }).slice(0, 300))
  }

  // (5) THE CONTROL: a page that took the event FIRST TIME is not re-dispatched and prints no announcement — the re-dispatch is for a
  // LOST event, never a habit that could hide a rule which failed.
  {
    const clock = unitClock()
    const logs = []
    let dispatched = 0
    const page = { text: BASE }
    const firstTime = await typeIntoSettle({
      label: 'taken first time',
      text: 'Q',
      insertText: async () => { dispatched += 1; page.text = `${page.text}Q` },
      readPageText: async () => page.text,
      sleepFn: clock.sleep,
      now: clock.now,
      quietMs: 600,
      log: (line) => logs.push(String(line)),
    })
    check('INSTRUMENT/D-135 unit: a page that took the event FIRST TIME is not re-dispatched and prints no announcement (`firstSaw` 1, `saw` 1, `exact`)',
      dispatched === 1 && logs.length === 0 && firstTime.redispatched === false && firstTime.firstSaw === 1 && firstTime.saw === 1 && firstTime.exact === true && firstTime.typed === true,
      JSON.stringify({ dispatched, announcements: logs.length, redispatched: firstTime.redispatched, firstSaw: firstTime.firstSaw, typed: firstTime.typed }).slice(0, 240))
  }

  // (6) THE QUIET WINDOW IS EARNED BY THE LEG'S OWN CLOCK AND BOUNDED AT BOTH ENDS. A fresh leg keeps the `600 ms` FLOOR (the figure the
  // fixed sleep always was — no row's claim is weakened) and a slow one stops at the `3,000 ms` CAP instead of eating the leg's budget.
  check('INSTRUMENT/D-135 unit: the quiet window keeps `600 ms` as its FLOOR (a leg at 0 s and at 5 s both get 600) and stops at the `3,000 ms` CAP (a leg at 65 s and at 600 s both get 3,000) — a bigger FIXED sleep is not the fix',
    settleBound(0) === 600 && settleBound(5_000) === 600 && settleBound(65_000) === 3_000 && settleBound(600_000) === 3_000,
    JSON.stringify({ at0: settleBound(0), at5s: settleBound(5_000), at65s: settleBound(65_000), at600s: settleBound(600_000) }).slice(0, 240))

  // (7)-(11) **A5's READING, DRIVEN WITH FABRICATED FACTS** (`D-135` item 4). The shipped row asserted `reached > 0` and nothing else,
  // so a press the page never saw, a recorder that was never installed, a probe that was never reached and a throw that ESCAPED the
  // listener were one observation. These five arms are the distinction; the live A5 row below reads `faultReading` on its own recorder,
  // its own injected throw and the page's uncaught-error events.
  {
    const arms = [
      ['NO RECORDER', { keysSeen: -1, reached: 0, thrown: 0, uncaught: 0 }, false, 'recorder is not installed'],
      ['DROPPED PRESS', { keysSeen: 0, reached: 0, thrown: 0, uncaught: 0 }, false, 'the press was never seen by the page'],
      ['DELIVERED BUT NOT PROBED', { keysSeen: 1, reached: 0, thrown: 0, uncaught: 0 }, false, 'never read the caret'],
      ['HELD (the row\'s own case)', { keysSeen: 1, reached: 1, thrown: 1, uncaught: 0 }, true, null],
      ['THE THROW ESCAPED', { keysSeen: 1, reached: 1, thrown: 1, uncaught: 1 }, false, 'ESCAPED'],
    ]
    const readings = arms.map(([name, facts]) => {
      const held = faultReading(facts)
      return { name, ok: held.ok, reason: held.reason ?? null }
    })
    check('INSTRUMENT/D-135 unit: A5\'s reading separates a MISSING recorder (nothing can be read) from a DROPPED PRESS (the recorder counted 0) from a probe the body NEVER REACHED (`reached 0`) from the HELD case, and FAILS when the injected throw ESCAPED the listener — `reached > 0` alone cannot tell any two of those apart',
      readings[0].ok === false && /recorder is not installed/.test(String(readings[0].reason))
        && readings[1].ok === false && /never seen by the page/.test(String(readings[1].reason))
        && readings[2].ok === false && /never read the caret/.test(String(readings[2].reason))
        && readings[3].ok === true && readings[4].ok === false && /ESCAPED/.test(String(readings[4].reason)),
      JSON.stringify(readings).slice(0, 600))
  }
}

if (UNITS_ONLY) {
  if (failures.length > 0) {
    console.log(`[live-syntax-gate] UNIT ROWS FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
    process.exit(1)
  }
  console.log(`[live-syntax-gate] UNIT ROWS PASSED — ${parked.length} parked, 0 FAIL (the instrument layer: no app, no boot, no socket)`)
  process.exit(0)
}

// ══ THE BOOT (APP / assembled — every row below measures the assembled app this script spawns) ═══════════════════════════════
rmSync(PROFILE, { recursive: true, force: true })
mkdirSync(PROFILE, { recursive: true })
ensureProfileGrant(`${PROFILE}/provident-security.json`, GRANT, perRunToken())
const child = guardChild(spawn(electronBinary(), [
  ROOT,
  `--provident-user-data=${PROFILE}`,
  '--app-namespace=rag',
  '--mcp-transport=http',
  `--mcp-port=${MCP_PORT}`,
  `--remote-debugging-port=${CDP_PORT}`,
], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))

const watchdog = setTimeout(() => {
  fail(`the leg finished inside its bound (${LEG_BOUND_MS} ms) — the run is abandoned and the app is killed`)
  void stopApp({ child, cdpPort: CDP_PORT, profile: PROFILE }).finally(() => exitWithVerdict(failures))
}, LEG_BOUND_MS)

try {
  await connectCdp()
  await send('Emulation.setFocusEmulationEnabled', { enabled: true })
  console.log(`[live-syntax-gate] the harness key instrument: ${JSON.stringify(await armKeyRecorder())}`)

  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'live-syntax-gate', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`), { requestInit: { headers: authHeaders() } }))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  const modelText = async () => {
    const answer = await call('module:provident-editor-markdown.editor_read', { documentId: 'home' })
    return String(answer?.text ?? '<no-model>')
  }
  /** SET the model through the app's own dispatch door: the authored `editor-md-set` def with an html value (the value-bearing
   *  form of the same def the rows press). This is a PRECONDITION setter, never a claim. */
  const setModel = async (html) => {
    await evaluate(`(() => { const held = document.activeElement; if (held && held.blur) held.blur(); return true })()`)
    await call('provident.dispatch', { target: { kind: 'cssId', cssId: 'editor-md-surface' }, event: 'input', args: [html] })
    return true
  }
  /** SET the model through the SOURCE arm (markdown, not html): the rendered door REFUSES to empty a document over a live model
   *  (D-117/DR-15), while the source arm and the tool door may — so this is the door a row uses when its subject is an EMPTY
   *  rendered surface. A PRECONDITION setter, never a claim. */
  const setModelFromSource = async (markdown) => {
    await evaluate(`(() => { const held = document.activeElement; if (held && held.blur) held.blur(); return true })()`)
    await call('provident.dispatch', { target: { kind: 'cssId', cssId: 'editor-md-source' }, event: 'input', args: [markdown] })
    return true
  }
  const settle = async (label, expectedHtml, timeoutMs = 20_000) => waitFor(label, async () => {
    const state = await surfaceState()
    return state !== null && state.html === expectedHtml
  }, timeoutMs)
  /** **THE MODEL, READ TO A SETTLE — a mid-flight model read is a SAMPLE too** (`D-135`). Every typed-run PRECONDITION reads the model
   *  through this, so "the typed run reached the model" is concluded from a reading that was given the leg's own window, and the reading
   *  (expected, read, bound, waited) is PRINTED. It is a precondition setter's read, never a claim: the claims below still compare the
   *  model with an exact expected string. */
  const settleModel = async (label, expected, floorMs = 2_000) => {
    const boundMs = Math.max(floorMs, settleBound(Date.now() - LEG_T0))
    const started = Date.now()
    let value = await modelText()
    while (Date.now() - started < boundMs && value !== expected) { await sleep(200); value = await modelText() }
    const waitedMs = Date.now() - started
    const settled = value === expected
    console.log(`[live-syntax-gate] model '${label}': expected ${JSON.stringify(expected)}, read ${JSON.stringify(value)}, bound ${boundMs} ms, waited ${waitedMs} ms, settled ${settled}`)
    return { value, settled, boundMs, waitedMs }
  }

  try {
    // ── THE SEED + THE OPEN (the same proven path the 0.6.0 acceptance leg walks) ─────────────────────────────────────────
    const bootAt = Date.now()
    let wrote = { status: 'not-attempted' }
    while (Date.now() - bootAt < 90_000) {
      wrote = await call('provident.data.write', { path: ['workspace'], value: { topK: 10, defaultDocumentId: 'home', stageMode: 'markdown' }, tier: 'file' })
      if (wrote?.status === 'committed') break
      await sleep(400)
    }
    console.log(`[live-syntax-gate] realm data ready after ${Date.now() - bootAt} ms (last status ${String(wrote?.status ?? 'none')})`)

    let rowId = null
    await waitFor('the documents pane rows', async () => {
      rowId = await evaluate(`(() => {
        const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
        const hit = rows.find((row) => String(row.textContent || '').trim() === 'Home')
        return hit ? hit.id : null
      })()`)
      return rowId !== null
    }, 90_000)
    const openedRow = rowId === null ? null : await press(rowId)
    const openSettled = await waitFor('the Home document on the stage', async () => {
      return await evaluate(`(() => {
        const surface = ${SURFACE}
        return !!(surface && getComputedStyle(surface).display === 'block' && String(surface.textContent || '').length > 100)
      })()`)
    }, 60_000)
    check('a markdown document stands on the stage with its RENDERED arm displayed (a REAL press on the Documents pane row opened it) — the surface every row below owns',
      openedRow !== null && openedRow.onTarget === true && openSettled === true,
      JSON.stringify({ row: rowId, press: openedRow, settled: openSettled }).slice(0, 320))

    // ══ A1.1 + R1a — ONE SETUP, TWO CLAIMS ══════════════════════════════════════════════════════════════════════════════════
    // The model is `Title`; the caret is PLACED at block 0's text start; the run is then TYPED by a real CDP input, which is the
    // only way the marker run exists as DOM TEXT at this head (the marker renderer is its own unit and is not shipped).
    await setModel('<p>Title</p>')
    const placedBase = await settle('the model `Title` painted as <p>Title</p>', '<p>Title</p>')
    const caret0 = await placeCaretAtBlockStart(0)
    // **THE TYPED RUN GOES THROUGH THE SETTLE INSTRUMENT** (`D-135`): the run's arrival is a PRECONDITION, and a fixed `sleep(600)`
    // with one unconfirmed read was what let two runs of the same bytes disagree. The reading is printed by `typeRow` and its
    // `typed` limb (readable, settled, and the page gained EXACTLY `'# '.length`) gates this row.
    const typed0 = await typeRow('the typed marker run `# ` (A1.1/R1a setup)', '# ')
    const typedRun = await surfaceState()
    const typedModel = await settleModel('the typed run reached the model', '# Title')
    const typedOk = check('R1a precondition — the marker run is present in the DOM as TEXT and the model is `# Title` (typed, not painted: the focused surface keeps its own DOM)',
      placedBase === true && caret0 !== null && caret0.error === undefined && typed0.typed === true
        && typedRun?.html === '<p># Title</p>' && typedModel.value === '# Title',
      JSON.stringify({ placed: placedBase, caret: caret0, typing: { quietMs: typed0.quietMs, boundMs: typed0.budgetMs, waitedMs: typed0.elapsedMs, reads: typed0.reads, firstSaw: typed0.firstSaw, saw: typed0.saw, exact: typed0.exact, typed: typed0.typed, redispatched: typed0.redispatched }, html: typedRun?.html ?? null, model: typedModel.value, modelSettled: typedModel.settled }).slice(0, 520))
    // **`typedOk` GATES `R1a` AS WELL AS BEING ITS OWN ROW** (measured `2026-12-24`, the review's first re-run: an `Input.insertText`
    // the page dropped left the model already at `Title`, so `R1a`'s `# Title` → `Title` claim was satisfied by a press that removed
    // nothing — a PASS on an ABSENT observation, the `STG-AV-R6` class). The run has to have been THERE for its removal to be a row.

    const caret0b = await placeCaretAtBlockStart(0)
    // **A1.1 — the body's reading of `key` is what decides.** Same node, same caret, two presses that differ ONLY in the key. The
    // `Escape`'s "nothing moved" is only evidence if the page SAW it, so its recorder reading is part of the row; the `Backspace` goes
    // through `pressForEffect`, which re-places and re-presses ONCE only when the page says the press did not meet the caret this row
    // placed (and never when a handler cancelled it, and never when it met the caret and still moved nothing).
    const escapePress = await escape()
    const afterEscape = await modelText()
    const runStart = (record) => record.caretKnown === true && record.caret !== null && record.caret.collapsed === true && record.caret.inSurface === true && record.caret.offset === 0
    const rulePressA = await pressForEffect({
      label: 'the Backspace at the marker run\'s start (A1.1/R1a setup)',
      press: backspace,
      place: () => placeCaretAtBlockStart(0),
      read: modelText,
      predicate: (text) => text === 'Title',
      delivery: runStart,
    })
    const afterBackspace = rulePressA.after
    const afterState = await surfaceState()

    check('A1.1 — an AUTHORED `keydown` def on the markdown surface receives `event.key`: with the caret at the run\'s start, a REAL `Escape` press leaves the model untouched and the very next REAL `Backspace` press at the SAME caret fires the rule — only the key differs',
      caret0b !== null && caret0b.error === undefined && caret0b.collapsed === true && caret0b.activeElement === true
        && escapePress.delivered > 0 && escapePress.onSurface === true
        && afterEscape === '# Title' && rulePressA.ok === true && afterBackspace === 'Title',
      JSON.stringify({ caret: caret0b, escape: { keys: escapePress.delivered, onSurface: escapePress.onSurface, cancelled: escapePress.prevented, caret: escapePress.caret }, afterEscape, rulePress: { keys: rulePressA.record?.delivered ?? null, delivered: rulePressA.record?.onSurface ?? null, caret: rulePressA.record?.caret ?? null, cancelled: rulePressA.record?.prevented ?? null, reads: rulePressA.reads, waitedMs: rulePressA.waitedMs, caused: rulePressA.ok, rePressed: rulePressA.repressed, cause: rulePressA.cause }, afterBackspace }).slice(0, 720))

    // **R1a — the run is removed WHOLE by ONE press** (the §11.3 observable's first limb), and the model never carries the run.
    check('R1a — ONE Backspace with the caret at a block\'s text start removes the WHOLE marker run from the DOM text (`# Title` → `Title`), and the MODEL loses it too: one press, not one per character',
      typedOk === true && caret0b !== null && rulePressA.ok === true && afterBackspace === 'Title'
        && afterState !== null && String(afterState.text).includes('Title') && !String(afterState.text).includes('#')
        && afterState.blocks.length === 1 && afterState.blocks[0].text === 'Title',
      JSON.stringify({ model: afterBackspace, reads: rulePressA.reads, waitedMs: rulePressA.waitedMs, rePressed: rulePressA.repressed, dom: afterState === null ? null : { text: afterState.text, blocks: afterState.blocks } }).slice(0, 500))

    // ══ A1.2 + R1b — the REVERT limb and the cancelled DEFAULT, one gesture, two claims ═════════════════════════════════════
    // The marker run lives in the MODEL line here (`flushHeading` derives `# ` from the element, which is the shipped rule), so
    // the block IS an `<h1>` and the ruled observable is "the block reverts to `<p>`". Chromium's OWN default for Backspace at a
    // block's text start is the MERGE into the previous block — which is exactly what `preventDefault` must stop.
    await setModel('<p>Intro</p><h1>Title</h1>')
    const placedTwo = await settle('the two-block model painted', '<p>Intro</p><h1>Title</h1>')
    const modelTwo = await modelText()
    const caret1 = await placeCaretAtBlockStart(1)
    const rulePressB = await pressForEffect({
      label: 'the Backspace at the H1 block\'s text start (R1b/A1.2)',
      press: backspace,
      place: () => placeCaretAtBlockStart(1),
      read: modelText,
      predicate: (text) => text === 'Intro\n\nTitle',
      delivery: runStart,
    })
    const afterRevert = rulePressB.after
    const stateRevert = await surfaceState()

    check('R1b — ONE Backspace with the caret at the block\'s text start removes the marker run from the MODEL line and the block REVERTS to `<p>` on the next transform (`h1` → `p`; the model carries `Intro` + `# Title` → `Intro` + `Title`)',
      placedTwo === true && modelTwo === 'Intro\n\n# Title'
        && caret1 !== null && caret1.error === undefined && caret1.tag === 'H1'
        && rulePressB.ok === true && afterRevert === 'Intro\n\nTitle'
        && stateRevert !== null && stateRevert.blocks.length === 2 && stateRevert.blocks[1].tag === 'P' && stateRevert.blocks[1].text === 'Title',
      JSON.stringify({ placed: placedTwo, model: modelTwo, caret: caret1, press: { keys: rulePressB.record?.delivered ?? null, onSurface: rulePressB.record?.onSurface ?? null, caret: rulePressB.record?.caret ?? null, cancelled: rulePressB.record?.prevented ?? null, reads: rulePressB.reads, waitedMs: rulePressB.waitedMs, rePressed: rulePressB.repressed, cause: rulePressB.cause }, after: afterRevert, blocks: stateRevert?.blocks ?? null }).slice(0, 760))

    // **THE ROW NEEDS THE RULE TO HAVE ACTED, or "no merge" is satisfiable by a press that never arrived** (measured: a dropped
    // key reads exactly like a cancelled default). So the claim is the PAIR: the rule fired (`afterRevert` moved) AND the merge
    // Chromium would otherwise perform did not happen.
    check('A1.2 — the def\'s `preventDefault()` CANCELS the browser default: the rule FIRED on the press (the model went from `Intro` + `# Title` to `Intro` + `Title`) and the merge Chromium performs on an un-cancelled Backspace at a block\'s text start did NOT happen — the document is still TWO blocks and the first block\'s text is still exactly `Intro`',
      rulePressB.ok === true && stateRevert !== null && afterRevert === 'Intro\n\nTitle' && stateRevert.blocks.length === 2
        && stateRevert.blocks[0].tag === 'P' && stateRevert.blocks[0].text === 'Intro',
      JSON.stringify({ blocks: stateRevert?.blocks ?? null, model: afterRevert, cancelled: rulePressB.record?.prevented ?? null, rePressed: rulePressB.repressed }).slice(0, 500))

    // ══ HB-1 — THE BARE-TEXT LIMB (the NEW-DOCUMENT path) ═══════════════════════════════════════════════════════════════════
    // THE BUG THESE ROWS ARE ABOUT (independent review `2026-12-24`, HB-1). On a NEW document the surface is painted EMPTY, so the
    // operator's first characters land in a BARE TEXT NODE that is a DIRECT CHILD of the surface, and `paintRendered`'s focused
    // short-circuit keeps it bare (the model holds the run's line — `# T` here — while the DOM holds the same text as a text node).
    // `blockAtCaret` handed that TEXT node back as "the block", and `dropLeadingText` walked a TreeWalker ROOTED ON IT: a text node
    // has no child, so the walk found nothing, deleted nothing, and its `remaining === 0` answer was DISCARDED — after
    // `preventDefault()` had already been called. The key was swallowed and NOTHING moved. Both rows below fail on those bytes.
    //
    // THE SETUP COMES THROUGH THE SOURCE ARM, and that is deliberate: the RENDERED door refuses to empty a document over a live
    // model (D-117/DR-15's artefact defence), while the source arm may. The operator's real path to an empty document is this one.
    await setModelFromSource('')
    const emptyPainted = await settle('the document emptied through the SOURCE arm and the rendered surface painted EMPTY', '')
    const emptyFocus = await evaluate(`(() => {
      const surface = ${SURFACE}
      if (!surface) return { error: 'no-surface' }
      if (typeof surface.focus === 'function') surface.focus()
      return { focused: document.activeElement === surface, html: String(surface.innerHTML), children: surface.children.length }
    })()`)
    // THE OPERATOR'S FIRST CHARACTERS ON A NEW DOCUMENT: typed into an EMPTY surface, so they land as a BARE TEXT CHILD. The run
    // carries an INTERIOR space (`# T`), never a trailing one: Chromium serialises a trailing space in a contenteditable as
    // `&nbsp;`, which is a different spelling of the run and would make this block about the serializer instead of the rule.
    const typedBare = await typeRow('the typed first characters `# T` on an EMPTY surface (HB-1 setup)', '# T')
    const bareState = await surfaceState()
    const bareModel = await settleModel('the typed run reached the model on the bare-text path', '# T')
    const bareOk = check('HB-1 precondition — the marker run lives in a BARE TEXT CHILD of the surface (NO element block: `surface.children.length === 0`, DOM text `# T`) and the model carries the same run: the NEW-DOCUMENT path, not the painted-block path',
      emptyPainted === true && emptyFocus !== null && emptyFocus.error === undefined && emptyFocus.children === 0 && typedBare.typed === true
        && bareState !== null && bareState.html === '# T' && bareState.blocks.length === 0
        && bareModel.value === '# T',
      JSON.stringify({ painted: emptyPainted, focus: emptyFocus, typing: { quietMs: typedBare.quietMs, boundMs: typedBare.budgetMs, waitedMs: typedBare.elapsedMs, reads: typedBare.reads, firstSaw: typedBare.firstSaw, saw: typedBare.saw, exact: typedBare.exact, typed: typedBare.typed, redispatched: typedBare.redispatched }, html: bareState?.html ?? null, blocks: bareState?.blocks ?? null, model: bareModel.value, modelSettled: bareModel.settled }).slice(0, 520))
    const caretBare = await placeCaretAtSurfaceTextStart()
    const barePress = await pressForEffect({
      label: 'the Backspace at the bare text child\'s start (HB-1a/HB-1b)',
      press: backspace,
      place: placeCaretAtSurfaceTextStart,
      read: modelText,
      predicate: (text) => text === 'T',
      delivery: runStart,
    })
    const bareAfter = await surfaceState()
    const bareAfterModel = await modelText()

    check('HB-1a — the press on the NEW-DOCUMENT path is NOT SWALLOWED: the document MOVES (`# T` → `T`), so the key produced the edit it names. The old bytes cancelled the key and wrote NOTHING (model and DOM both stayed `# T`) — a `preventDefault()` reached without a mutation',
      bareOk === true && caretBare !== null && caretBare.error === undefined && caretBare.collapsed === true && caretBare.bare === true
        && barePress.ok === true && bareAfterModel === 'T',
      JSON.stringify({ caret: caretBare, press: { keys: barePress.record?.delivered ?? null, onSurface: barePress.record?.onSurface ?? null, caret: barePress.record?.caret ?? null, cancelled: barePress.record?.prevented ?? null, reads: barePress.reads, waitedMs: barePress.waitedMs, rePressed: barePress.repressed, cause: barePress.cause }, model: bareAfterModel, dom: bareAfter?.html ?? null }).slice(0, 640))

    check('HB-1b — the deletion SUCCEEDS on that bare-text path: the run is removed WHOLE from the text child in ONE press (`# T` → `T`), the surface is still element-free, and the DOM text and the model agree',
      bareOk === true && barePress.ok === true && bareAfter !== null && bareAfter.text === 'T' && bareAfter.blocks.length === 0
        && bareAfterModel === 'T',
      JSON.stringify({ text: bareAfter?.text ?? null, blocks: bareAfter?.blocks ?? null, model: bareAfterModel, focused: bareAfter?.focused ?? null, rePressed: barePress.repressed }).slice(0, 500))

    // ══ HB-2 — THE TWO POSITIVE CONTROLS THE SIX NEGATIVE ROWS LACKED ═════════════════════════════════════════════════════════
    // Every press this leg made BEFORE this block was an `Escape` (no default at all) or a Backspace exactly at a marker start,
    // where cancelling IS correct — and every character arrived through `Input.insertText`, never a `keydown`. An unconditional
    // `preventDefault()` hoisted above the `run === ''` test would have passed all six negatives while making the surface stop
    // accepting typed characters. These two rows are the controls that die on it: each drives an edit that only the BROWSER's
    // default can make. They are GREEN before the HB-1 fix (the rule returns before cancelling on both paths) and must stay green.
    await setModelFromSource('Title')
    const placedControl = await settle('the model `Title` painted as <p>Title</p> for the two positive controls', '<p>Title</p>')
    const caretEnd = await placeCaretAtBlockEnd(0)
    // **THE EFFECT IS READ, NOT ASSUMED** (`D-135`): a `Backspace` the page saw, at a caret this leg placed, can still be refused by
    // Chromium's editor (measured `2026-12-24`: this row redded on a delivered press that deleted nothing). `pressForEffect` reads the
    // surface to a settle and re-presses ONCE — announced — only on a cause the page names: the press did not meet the caret/target this
    // row placed, or (`repairOnNoEffect`, the correct door for a row whose claim IS the browser default) the page saw an un-cancelled
    // press and the default moved nothing. A handler that cancelled it is the APP's behaviour and stays RED — that is what this control
    // exists to catch. A doubled edit fails the exact `Titl` predicate.
    const controlA = await pressForEffect({
      label: 'an ordinary Backspace INSIDE a block keeps the browser default (HB-2a)',
      press: backspace,
      place: () => placeCaretAtBlockEnd(0),
      read: surfaceTextRead,
      predicate: (text) => text === 'Titl',
      delivery: (record) => record.caretKnown === true && record.caret !== null && record.caret.collapsed === true && record.caret.inSurface === true && record.caret.offset > 0,
      repairOnNoEffect: true,
    })
    const afterMidBackspace = await surfaceState()
    const modelMidBackspace = await modelText()
    check('HB-2a (CONTROL) — an ordinary Backspace with the caret INSIDE a block and NOT at its text start (where the marker rule lives) keeps the browser\'s DEFAULT: ONE character is deleted (`Title` → `Titl` in the DOM) and the model follows it',
      placedControl === true && caretEnd !== null && caretEnd.error === undefined && caretEnd.text === 'Title' && caretEnd.activeElement === true
        && controlA.ok === true && controlA.before === 'Title'
        && afterMidBackspace !== null && afterMidBackspace.html === '<p>Titl</p>'
        && modelMidBackspace === 'Titl',
      JSON.stringify({ placed: placedControl, caret: caretEnd, keys: controlA.record, effect: { before: controlA.before, after: controlA.after, settled: controlA.settled, quietMs: controlA.quietMs, reads: controlA.reads, waitedMs: controlA.waitedMs, rePressed: controlA.repressed }, dom: afterMidBackspace?.html ?? null, model: modelMidBackspace }).slice(0, 640))

    await setModelFromSource('Title')
    await settle('the model `Title` repainted for the typed-character control', '<p>Title</p>')
    const caretTyped = await placeCaretAtBlockEnd(0)
    const controlB = await pressForEffect({
      label: 'a REAL character key inserts one character (HB-2b)',
      press: () => typeChar('X'),
      place: () => placeCaretAtBlockEnd(0),
      read: surfaceTextRead,
      predicate: (text) => text === 'TitleX',
      delivery: (record) => record.caretKnown === true && record.caret !== null && record.caret.collapsed === true && record.caret.inSurface === true && record.caret.offset > 0,
      repairOnNoEffect: true,
    })
    const afterTyped = await surfaceState()
    const modelTyped = await modelText()
    check('HB-2b (CONTROL) — a REAL character KEY (a `keyDown` CARRYING TEXT, never `Input.insertText`) inserts into the surface and the model gains it (`Title` → `TitleX`): the keydown def must leave every key that is not its own alone, or the surface stops accepting typed characters',
      caretTyped !== null && caretTyped.error === undefined && caretTyped.activeElement === true
        && controlB.record.delivered > 0
        && controlB.ok === true && controlB.after === 'TitleX'
        && afterTyped !== null && afterTyped.html === '<p>TitleX</p>'
        && modelTyped === 'TitleX',
      JSON.stringify({ caret: caretTyped, keys: controlB.record, effect: { before: controlB.before, after: controlB.after, settled: controlB.settled, quietMs: controlB.quietMs, reads: controlB.reads, waitedMs: controlB.waitedMs, rePressed: controlB.repressed }, dom: afterTyped?.html ?? null, model: modelTyped }).slice(0, 640))

    // ══ A5 — a THROWING BODY DOES NOT KILL THE LISTENER ════════════════════════════════════════════════════════════════════
    await setModel('<p>Title</p>')
    await settle('the model `Title` repainted for A5', '<p>Title</p>')
    const caretA5 = await placeCaretAtBlockStart(0)
    const typedA5 = await typeRow('the typed marker run `# ` (A5 setup)', '# ')
    const a5Before = await settleModel('the typed run reached the model before the fault', '# Title')
    // THE CARET IS PLACED FIRST (the placement itself reads `window.getSelection`), then the fault is ARMED for exactly one press.
    const caretA5b = await placeCaretAtBlockStart(0)
    // **THE INJECTED FAULT REPORTS ITSELF** (`D-135` item 4). The surface's own caret read (`window.getSelection`) is the FIRST thing the
    // authored body does, so a throw here happens INSIDE the body — the class the host's containment exists for. The probe now keeps
    // three counts of its own: how often it was CALLED (`reached`), how often it actually THREW (`thrown`, incremented before the throw
    // so a call that somehow did not raise is visible), and — through a page-level `error` listener — whether the throw ESCAPED the
    // listener as an uncaught error. `sameFunction:false` pins that the injection actually replaced the host's function.
    const armed = await evaluate(`(() => {
      if (window.__a5) return { armed: false, reason: 'a previous A5 probe is still installed' }
      const held = window.getSelection
      window.__a5 = { reached: 0, thrown: 0, uncaught: 0, restore: held }
      window.addEventListener('error', function () { if (window.__a5) window.__a5.uncaught += 1 })
      window.getSelection = function () { window.__a5.reached += 1; window.__a5.thrown += 1; throw new Error('A5-injected: getSelection') }
      return { armed: true, sameFunction: window.getSelection !== held }
    })()`)
    // **THE CARET IS PLACED AND RE-READ THROUGH THE SAVED ORIGINAL** — the fault is already armed, so neither the placement nor the check
    // may call the injected function (that would spend the press's fault and be counted as the app's call). Both go through `restore`,
    // which is the D-135 proposal's item (3) done as a reading instead of an assumption: the caret the press meets is placed LAST.
    const placeCaretA5 = () => evaluate(`(() => {
      const surface = ${SURFACE}
      const probe = window.__a5
      if (!surface || !probe || typeof probe.restore !== 'function') return { error: 'no-probe' }
      const sel = probe.restore.call(window)
      const block = [...surface.children][0]
      if (!block) return { error: 'no-block' }
      if (typeof surface.focus === 'function') surface.focus()
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null)
      const first = walker.nextNode()
      if (!first) return { error: 'no-text-node' }
      const range = document.createRange()
      range.setStart(first, 0)
      range.collapse(true)
      sel.removeAllRanges()
      sel.addRange(range)
      return { collapsed: sel.isCollapsed, inSurface: surface.contains(range.startContainer), activeElement: document.activeElement === surface, reached: probe.reached }
    })()`)
    const caretA5pre = await placeCaretA5()
    // **THE PRESS'S DELIVERY IS READ FROM THE LEG'S OWN RECORDER** (the `__keys` counter armed at boot), never assumed: `backspace()`
    // returns what the PAGE saw for that press — the key, its target, and the caret the press MET. A press the page never saw is
    // re-dispatched once by the instrument itself; a press the page saw but which did NOT meet the caret this row placed (a paint that
    // took the caret away) is RE-PLACED AND PRESSED ONCE MORE, ANNOUNCED — a harness fact — because the fault is one-shot and is only
    // spent by a press that reaches the body. A press that met the caret and did not reach the body is the APP's answer: the row stays RED.
    let a5Press = await backspace()
    const a5CaretAtDispatch = (record) => record.caretKnown === true && record.caret !== null && record.caret.collapsed === true && record.caret.inSurface === true && record.caret.offset === 0
    const a5Reached = () => evaluate(`(() => (window.__a5 ? window.__a5.reached : -1))()`)
    let a5Repressed = false
    if (Number(a5Press.delivered) > 0 && a5CaretAtDispatch(a5Press) !== true && Number(await a5Reached()) === 0) {
      a5Repressed = true
      console.log(`[live-syntax-gate] key re-dispatched: the page saw the A5 press but NOT with the caret this row placed (caret ${JSON.stringify(a5Press.caret ?? null)}, target ${JSON.stringify(a5Press.target ?? null)}) and the probe was never reached — re-placed through the saved original and pressed once more (a harness fact, not the app)`)
      await placeCaretA5()
      a5Press = await backspace()
    }
    const disarmed = await evaluate(`(() => {
      const probe = window.__a5
      const reading = probe ? { reached: probe.reached, thrown: probe.thrown, uncaught: probe.uncaught } : { reached: -1, thrown: -1, uncaught: -1 }
      if (probe) window.getSelection = probe.restore
      window.__a5 = undefined
      return { ...reading, restored: typeof window.getSelection === 'function' }
    })()`)
    const aliveAfterThrow = await evaluate(`String(1 + 1)`)
    const modelAfterThrow = await modelText()
    const caretA5c = await placeCaretAtBlockStart(0)
    const secondPress = await pressForEffect({
      label: 'the SECOND Backspace after the throw (A5 containment)',
      press: backspace,
      place: () => placeCaretAtBlockStart(0),
      read: modelText,
      predicate: (text) => text === 'Title',
      delivery: runStart,
    })
    const afterSecond = secondPress.after
    const a5Facts = faultReading({ keysSeen: a5Press.delivered, reached: disarmed?.reached, thrown: disarmed?.thrown, uncaught: disarmed?.uncaught })
    console.log(`[live-syntax-gate] A5 press reading: keys seen ${a5Press.delivered} (re-dispatched by the instrument ${a5Press.redispatched}, re-placed by the row ${a5Repressed}), reached surface ${String(a5Press.onSurface)}, caret at dispatch ${JSON.stringify(a5Press.caret ?? null)}, cancelled ${a5Press.prevented}, getSelection reached ${a5Facts.hits}, thrown ${a5Facts.raises}, escaped ${a5Facts.escapes}, delivered ${a5Facts.delivered}, probed ${a5Facts.probed}, contained ${a5Facts.contained}${a5Facts.reason ? ` — ${a5Facts.reason}` : ''}`)

    check('A5 — a body that THROWS does not kill the listener: the surface\'s caret read throws INSIDE the authored body on the first REAL press (`getSelection` injected to throw — the press was DELIVERED (the recorder counted it), it MET the caret this row placed, the body REACHED the probe and the probe THREW, and the throw did not ESCAPE the listener), the renderer survives, and a SECOND real press at the same caret still reaches the same def and fires the rule',
      armed !== null && armed.armed === true && armed.sameFunction === true && a5Facts.ok === true && aliveAfterThrow === '2'
        && caretA5b !== null && caretA5b.error === undefined
        && caretA5pre !== null && caretA5pre.error === undefined && caretA5pre.collapsed === true && caretA5pre.inSurface === true && caretA5pre.activeElement === true
        && a5Press.onSurface === true && a5CaretAtDispatch(a5Press) === true
        && typedA5.typed === true && a5Before.value === '# Title' && modelAfterThrow === '# Title'
        && secondPress.ok === true && caretA5c !== null && caretA5c.error === undefined && afterSecond === 'Title',
      JSON.stringify({
        armed, keys: a5Press, repressedByRow: a5Repressed, probe: disarmed, reading: a5Facts, alive: aliveAfterThrow,
        typing: { quietMs: typedA5.quietMs, boundMs: typedA5.budgetMs, waitedMs: typedA5.elapsedMs, reads: typedA5.reads, firstSaw: typedA5.firstSaw, saw: typedA5.saw, exact: typedA5.exact, typed: typedA5.typed, redispatched: typedA5.redispatched },
        caretAtPress: caretA5pre, before: a5Before.value, afterThrow: modelAfterThrow, second: afterSecond, caret: caretA5c,
      }).slice(0, 1000))

    // ══ R2 — the composition gate (`SPEC` §11.3's second observable) ═════════════════════════════════════════════════════════
    await setModel('<p>One</p>')
    await settle('the model `One` painted', '<p>One</p>')
    const caretR2 = await evaluate(`(() => {
      const surface = ${SURFACE}
      if (!surface) return { error: 'no-surface' }
      surface.focus()
      const block = surface.children[0]
      const text = block ? block.firstChild : null
      if (!text) return { error: 'no-text-node' }
      const range = document.createRange()
      range.setStart(text, text.length)
      range.collapse(true)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      return { text: String(block.textContent || ''), collapsed: sel.isCollapsed, activeElement: document.activeElement === surface }
    })()`)
    // THE SYNTHETIC PROXY: a CompositionEvent pair on the surface. **It is a PROXY FOR AN OS IME, not an IME** — the real-IME
    // park in `docs/pending.md` keeps its own trigger and this row never closes it.
    const compositionStart = await evaluate(`(() => {
      const surface = ${SURFACE}
      if (!surface) return { error: 'no-surface' }
      surface.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }))
      return { dispatched: true }
    })()`)
    const typedR2 = await typeRow('the typed `X` inside the composition pair (R2)', 'X', { settleMs: 80 })
    const immediate = await surfaceState()
    await sleep(900)
    const duringComposition = await modelText()
    const domDuringComposition = await surfaceState()
    const compositionEnd = await evaluate(`(() => {
      const surface = ${SURFACE}
      if (!surface) return { error: 'no-surface' }
      surface.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'X' }))
      return { dispatched: true }
    })()`)
    await sleep(1_200)
    const afterComposition = await modelText()

    check('R2 — NO transform runs between `compositionstart` and `compositionend`: a real `input` inside the pair reaches the surface but NOT the model (`One` stays `One` while the DOM already reads `OneX`), and the deferred transform lands AT `compositionend` (`One` → `OneX`). Driven by a SYNTHETIC `CompositionEvent` pair — a PROXY for an OS IME, never a pass for it',
      caretR2 !== null && caretR2.error === undefined && caretR2.activeElement === true
        && typedR2.typed === true
        && compositionStart?.dispatched === true && compositionEnd?.dispatched === true
        && duringComposition === 'One'
        && String(domDuringComposition?.text ?? '').includes('OneX')
        && afterComposition === 'OneX',
      JSON.stringify({ caret: caretR2, typing: { quietMs: typedR2.quietMs, boundMs: typedR2.budgetMs, waitedMs: typedR2.elapsedMs, reads: typedR2.reads, firstSaw: typedR2.firstSaw, saw: typedR2.saw, exact: typedR2.exact, typed: typedR2.typed, redispatched: typedR2.redispatched }, immediate: immediate?.html ?? null, during: duringComposition, dom: domDuringComposition?.html ?? null, after: afterComposition }).slice(0, 800))

    park('the REAL-OS-IME composition gate (an input method driving `compositionstart`/`compositionend` through the OS)',
      'STILL PARKED, and R2 above is NOT it: no input method is drivable from a page session and `Input.imeSetComposition` has never been invoked in this repo (`docs/pending.md` PARKED-WITH-TRIGGER, `SPEC` §10.6), so a synthetic `CompositionEvent` pair is a proxy. TRIGGER: a host-side input-method driver lands, or `imeSetComposition` is probed and `compositionstart`/`compositionend` are observed. **This row may never be recorded as a pass.**')
  } finally {
    try { await client.close() } catch { /* the app owns the exit */ }
  }

  const violated = capabilityViolation('verify-live-syntax-gate', { evaluates })
  if (violated !== null) fail('the capability declaration holds', violated)
} catch (error) {
  fail('the leg ran to completion', String(error?.message ?? error))
} finally {
  clearTimeout(watchdog)
  const report = await stopApp({ child, ws, cdpPort: CDP_PORT, profile: PROFILE })
  console.log(`[live-syntax-gate] teardown: ${JSON.stringify(report)}`)
  if (report.closed !== true || report.browserGone !== true) fail('the app is gone after the leg (the endpoint refuses and the browser pid is dead)', JSON.stringify(report))
  else pass('the app is gone after the leg (the endpoint refuses and the browser pid is dead)', JSON.stringify(report))
}

if (parked.length > 0) console.log(`[live-syntax-gate] PARKED (not passes, each with its trigger): ${parked.length} — ${parked.join(' · ')}`)
if (failures.length > 0) {
  console.log(`[live-syntax-gate] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  exitWithVerdict(failures)
}
console.log(`[live-syntax-gate] ALL CHECKS PASSED — every driven row passed (${parked.length} parked with its trigger, never a pass)`)
exitWithVerdict(failures)
