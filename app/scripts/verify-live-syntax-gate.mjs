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
// LAYER, per row in the log: **APP / assembled**.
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
const armKeyRecorder = () => evaluate(`(() => {
  if (window.__keys !== undefined) { window.__keys.count = 0; return { already: true } }
  window.__keys = { count: 0, last: '' }
  window.addEventListener('keydown', function (event) { window.__keys.count += 1; window.__keys.last = String((event && event.key) || '') }, true)
  return { armed: true }
})()`)
const resetKeys = () => evaluate(`(() => { if (window.__keys) { window.__keys.count = 0; window.__keys.last = '' } return true })()`)
const keyCount = () => evaluate(`(window.__keys ? window.__keys.count : -1)`)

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
  if ((await keyCount()) === 0) {
    console.log(`[live-syntax-gate] harness: the typed '${ch}' key registered NO keydown in the page — dispatched once more`)
    await resetKeys()
    await dispatchOnce()
    await sleep(500)
  }
  await sleep(150)
  return await keyCount()
}

/** A REAL CDP key press: `keydown` (raw, so the browser's own editing default is what runs) then `keyup`. A press the page never
 *  saw is RE-DISPATCHED ONCE and said out loud — that is a harness fact, never a row outcome. */
async function keyPress(key, code, virtualKeyCode) {
  const dispatchOnce = async () => {
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode })
    await sleep(40)
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode })
  }
  await resetKeys()
  await dispatchOnce()
  await sleep(450)
  const seen = await keyCount()
  if (seen === 0) {
    console.log(`[live-syntax-gate] harness: the '${key}' press registered NO keydown in the page (the input never reached it) — dispatched once more`)
    await resetKeys()
    await dispatchOnce()
    await sleep(550)
  }
  await sleep(150)
  return await keyCount()
}
const backspace = () => keyPress('Backspace', 'Backspace', 8)
const escape = () => keyPress('Escape', 'Escape', 27)

const SURFACE = `(document.getElementById('stage-doc') || document).querySelector('[id="editor-md-surface"]')`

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
    await send('Input.insertText', { text: '# ' })
    await sleep(600)
    const typedRun = await surfaceState()
    const typedModel = await modelText()
    const typedOk = check('R1a precondition — the marker run is present in the DOM as TEXT and the model is `# Title` (typed, not painted: the focused surface keeps its own DOM)',
      placedBase === true && caret0 !== null && caret0.error === undefined && typedRun?.html === '<p># Title</p>' && typedModel === '# Title',
      JSON.stringify({ placed: placedBase, caret: caret0, html: typedRun?.html ?? null, model: typedModel }).slice(0, 400))
    // **`typedOk` GATES `R1a` AS WELL AS BEING ITS OWN ROW** (measured `2026-12-24`, the review's first re-run: an `Input.insertText`
    // the page dropped left the model already at `Title`, so `R1a`'s `# Title` → `Title` claim was satisfied by a press that removed
    // nothing — a PASS on an ABSENT observation, the `STG-AV-R6` class). The run has to have been THERE for its removal to be a row.

    const caret0b = await placeCaretAtBlockStart(0)
    // **A1.1 — the body's reading of `key` is what decides.** Same node, same caret, two presses that differ ONLY in the key.
    await escape()
    const afterEscape = await modelText()
    await backspace()
    const afterBackspace = await modelText()
    const afterState = await surfaceState()

    check('A1.1 — an AUTHORED `keydown` def on the markdown surface receives `event.key`: with the caret at the run\'s start, a REAL `Escape` press leaves the model untouched and the very next REAL `Backspace` press at the SAME caret fires the rule — only the key differs',
      caret0b !== null && caret0b.error === undefined && caret0b.collapsed === true && caret0b.activeElement === true
        && afterEscape === '# Title' && afterBackspace === 'Title',
      JSON.stringify({ caret: caret0b, afterEscape, afterBackspace }).slice(0, 400))

    // **R1a — the run is removed WHOLE by ONE press** (the §11.3 observable's first limb), and the model never carries the run.
    check('R1a — ONE Backspace with the caret at a block\'s text start removes the WHOLE marker run from the DOM text (`# Title` → `Title`), and the MODEL loses it too: one press, not one per character',
      typedOk === true && caret0b !== null && afterBackspace === 'Title'
        && afterState !== null && String(afterState.text).includes('Title') && !String(afterState.text).includes('#')
        && afterState.blocks.length === 1 && afterState.blocks[0].text === 'Title',
      JSON.stringify({ model: afterBackspace, dom: afterState === null ? null : { text: afterState.text, blocks: afterState.blocks } }).slice(0, 400))

    // ══ A1.2 + R1b — the REVERT limb and the cancelled DEFAULT, one gesture, two claims ═════════════════════════════════════
    // The marker run lives in the MODEL line here (`flushHeading` derives `# ` from the element, which is the shipped rule), so
    // the block IS an `<h1>` and the ruled observable is "the block reverts to `<p>`". Chromium's OWN default for Backspace at a
    // block's text start is the MERGE into the previous block — which is exactly what `preventDefault` must stop.
    await setModel('<p>Intro</p><h1>Title</h1>')
    const placedTwo = await settle('the two-block model painted', '<p>Intro</p><h1>Title</h1>')
    const modelTwo = await modelText()
    const caret1 = await placeCaretAtBlockStart(1)
    await backspace()
    const afterRevert = await modelText()
    const stateRevert = await surfaceState()

    check('R1b — ONE Backspace with the caret at the block\'s text start removes the marker run from the MODEL line and the block REVERTS to `<p>` on the next transform (`h1` → `p`; the model carries `Intro` + `# Title` → `Intro` + `Title`)',
      placedTwo === true && modelTwo === 'Intro\n\n# Title'
        && caret1 !== null && caret1.error === undefined && caret1.tag === 'H1'
        && afterRevert === 'Intro\n\nTitle'
        && stateRevert !== null && stateRevert.blocks.length === 2 && stateRevert.blocks[1].tag === 'P' && stateRevert.blocks[1].text === 'Title',
      JSON.stringify({ placed: placedTwo, model: modelTwo, caret: caret1, after: afterRevert, blocks: stateRevert?.blocks ?? null }).slice(0, 500))

    // **THE ROW NEEDS THE RULE TO HAVE ACTED, or "no merge" is satisfiable by a press that never arrived** (measured: a dropped
    // key reads exactly like a cancelled default). So the claim is the PAIR: the rule fired (`afterRevert` moved) AND the merge
    // Chromium would otherwise perform did not happen.
    check('A1.2 — the def\'s `preventDefault()` CANCELS the browser default: the rule FIRED on the press (the model went from `Intro` + `# Title` to `Intro` + `Title`) and the merge Chromium performs on an un-cancelled Backspace at a block\'s text start did NOT happen — the document is still TWO blocks and the first block\'s text is still exactly `Intro`',
      stateRevert !== null && afterRevert === 'Intro\n\nTitle' && stateRevert.blocks.length === 2
        && stateRevert.blocks[0].tag === 'P' && stateRevert.blocks[0].text === 'Intro',
      JSON.stringify({ blocks: stateRevert?.blocks ?? null, model: afterRevert }).slice(0, 400))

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
    await send('Input.insertText', { text: '# T' })
    await sleep(600)
    const bareState = await surfaceState()
    const bareModel = await modelText()
    const bareOk = check('HB-1 precondition — the marker run lives in a BARE TEXT CHILD of the surface (NO element block: `surface.children.length === 0`, DOM text `# T`) and the model carries the same run: the NEW-DOCUMENT path, not the painted-block path',
      emptyPainted === true && emptyFocus !== null && emptyFocus.error === undefined && emptyFocus.children === 0
        && bareState !== null && bareState.html === '# T' && bareState.blocks.length === 0
        && bareModel === '# T',
      JSON.stringify({ painted: emptyPainted, focus: emptyFocus, html: bareState?.html ?? null, blocks: bareState?.blocks ?? null, model: bareModel }).slice(0, 400))
    const caretBare = await placeCaretAtSurfaceTextStart()
    await backspace()
    const bareAfter = await surfaceState()
    const bareAfterModel = await modelText()

    check('HB-1a — the press on the NEW-DOCUMENT path is NOT SWALLOWED: the document MOVES (`# T` → `T`), so the key produced the edit it names. The old bytes cancelled the key and wrote NOTHING (model and DOM both stayed `# T`) — a `preventDefault()` reached without a mutation',
      bareOk === true && caretBare !== null && caretBare.error === undefined && caretBare.collapsed === true && caretBare.bare === true
        && bareAfterModel === 'T',
      JSON.stringify({ caret: caretBare, model: bareAfterModel, dom: bareAfter?.html ?? null }).slice(0, 400))

    check('HB-1b — the deletion SUCCEEDS on that bare-text path: the run is removed WHOLE from the text child in ONE press (`# T` → `T`), the surface is still element-free, and the DOM text and the model agree',
      bareOk === true && bareAfter !== null && bareAfter.text === 'T' && bareAfter.blocks.length === 0
        && bareAfterModel === 'T',
      JSON.stringify({ text: bareAfter?.text ?? null, blocks: bareAfter?.blocks ?? null, model: bareAfterModel, focused: bareAfter?.focused ?? null }).slice(0, 400))

    // ══ HB-2 — THE TWO POSITIVE CONTROLS THE SIX NEGATIVE ROWS LACKED ═════════════════════════════════════════════════════════
    // Every press this leg made BEFORE this block was an `Escape` (no default at all) or a Backspace exactly at a marker start,
    // where cancelling IS correct — and every character arrived through `Input.insertText`, never a `keydown`. An unconditional
    // `preventDefault()` hoisted above the `run === ''` test would have passed all six negatives while making the surface stop
    // accepting typed characters. These two rows are the controls that die on it: each drives an edit that only the BROWSER's
    // default can make. They are GREEN before the HB-1 fix (the rule returns before cancelling on both paths) and must stay green.
    await setModelFromSource('Title')
    const placedControl = await settle('the model `Title` painted as <p>Title</p> for the two positive controls', '<p>Title</p>')
    const caretEnd = await placeCaretAtBlockEnd(0)
    await backspace()
    const afterMidBackspace = await surfaceState()
    const modelMidBackspace = await modelText()
    check('HB-2a (CONTROL) — an ordinary Backspace with the caret INSIDE a block and NOT at its text start (where the marker rule lives) keeps the browser\'s DEFAULT: ONE character is deleted (`Title` → `Titl` in the DOM) and the model follows it',
      placedControl === true && caretEnd !== null && caretEnd.error === undefined && caretEnd.text === 'Title' && caretEnd.activeElement === true
        && afterMidBackspace !== null && afterMidBackspace.html === '<p>Titl</p>'
        && modelMidBackspace === 'Titl',
      JSON.stringify({ placed: placedControl, caret: caretEnd, dom: afterMidBackspace?.html ?? null, model: modelMidBackspace }).slice(0, 400))

    await setModelFromSource('Title')
    await settle('the model `Title` repainted for the typed-character control', '<p>Title</p>')
    const caretTyped = await placeCaretAtBlockEnd(0)
    const typedKeyCount = await typeChar('X')
    await sleep(300)
    const afterTyped = await surfaceState()
    const modelTyped = await modelText()
    check('HB-2b (CONTROL) — a REAL character KEY (a `keyDown` CARRYING TEXT, never `Input.insertText`) inserts into the surface and the model gains it (`Title` → `TitleX`): the keydown def must leave every key that is not its own alone, or the surface stops accepting typed characters',
      caretTyped !== null && caretTyped.error === undefined && caretTyped.activeElement === true
        && typedKeyCount > 0
        && afterTyped !== null && afterTyped.html === '<p>TitleX</p>'
        && modelTyped === 'TitleX',
      JSON.stringify({ caret: caretTyped, keys: typedKeyCount, dom: afterTyped?.html ?? null, model: modelTyped }).slice(0, 400))

    // ══ A5 — a THROWING BODY DOES NOT KILL THE LISTENER ════════════════════════════════════════════════════════════════════
    await setModel('<p>Title</p>')
    await settle('the model `Title` repainted for A5', '<p>Title</p>')
    const caretA5 = await placeCaretAtBlockStart(0)
    await send('Input.insertText', { text: '# ' })
    await sleep(600)
    const a5Before = await modelText()
    // THE CARET IS PLACED FIRST (the placement itself reads `window.getSelection`), then the fault is ARMED for exactly one press.
    const caretA5b = await placeCaretAtBlockStart(0)
    // THE INJECTED FAULT: the surface's own caret read (`window.getSelection`) throws for exactly ONE press. It is the first thing
    // the authored body does, so the throw happens INSIDE the body — the class the host's containment exists for.
    const armed = await evaluate(`(() => {
      const held = window.getSelection
      window.__a5 = { reached: 0, restore: held }
      window.getSelection = function () { window.__a5.reached += 1; throw new Error('A5-injected: getSelection') }
      return { armed: true }
    })()`)
    await backspace()
    const disarmed = await evaluate(`(() => {
      const reached = window.__a5 ? window.__a5.reached : -1
      if (window.__a5) window.getSelection = window.__a5.restore
      return { reached, restored: typeof window.getSelection === 'function' }
    })()`)
    const aliveAfterThrow = await evaluate(`String(1 + 1)`)
    const modelAfterThrow = await modelText()
    const caretA5c = await placeCaretAtBlockStart(0)
    await backspace()
    const afterSecond = await modelText()

    check('A5 — a body that THROWS does not kill the listener: the surface\'s caret read throws INSIDE the authored body on the first REAL press (`getSelection` injected to throw, and it was REACHED), the renderer survives, and a SECOND real press at the same caret still reaches the same def and fires the rule',
      armed !== null && Number(disarmed?.reached ?? 0) > 0 && aliveAfterThrow === '2'
        && caretA5b !== null && caretA5b.error === undefined
        && a5Before === '# Title' && modelAfterThrow === '# Title'
        && caretA5c !== null && caretA5c.error === undefined && afterSecond === 'Title',
      JSON.stringify({ armed, reached: disarmed?.reached ?? null, alive: aliveAfterThrow, before: a5Before, afterThrow: modelAfterThrow, second: afterSecond, caret: caretA5c }).slice(0, 500))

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
    await send('Input.insertText', { text: 'X' })
    await sleep(80)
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
        && compositionStart?.dispatched === true && compositionEnd?.dispatched === true
        && duringComposition === 'One'
        && String(domDuringComposition?.text ?? '').includes('OneX')
        && afterComposition === 'OneX',
      JSON.stringify({ caret: caretR2, immediate: immediate?.html ?? null, during: duringComposition, dom: domDuringComposition?.html ?? null, after: afterComposition }).slice(0, 600))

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
