// scripts/verify-display-state.mjs — the per-document DISPLAY STATE (caret/scroll) end to end.
//
// The reference keeps a caret/scroll stamp per document tab. The replica keeps it per document in the session
// family: the open captures the outgoing editor's caret/scroll and the next open of that document restores it.
// The restore is a DOM property (`selectionStart`/`scrollTop`), invisible to MCP, so this battery drives the app
// over MCP (dispatch/open) AND reads the DOM over CDP — the honest assertion for this surface.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const CAPS = declareCapabilities('verify-display', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const PROFILE = '/tmp/opencode/verify-display-state'
const MCP_PORT = 3818
const CDP_PORT = 9350
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))

rmSync(PROFILE, { recursive: true, force: true })
mkdirSync(PROFILE, { recursive: true })
// **THE PROFILE IS CREATED WITH THE 0.2.0 BEARER** (FR-24 C6): a tokenless HTTP connection is `guest` — no
// `provident.dispatch`, no `provident.data.write` — so every row below would red. The token is minted per run, written
// HERE (where the profile is created; the foundation imports this file once) and kept in this process's env only.
ensureProfileGrant(`${PROFILE}/provident-security.json`, GRANT, perRunToken())
const child = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=http', `--mcp-port=${MCP_PORT}`, `--remote-debugging-port=${CDP_PORT}`], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))

let ws = null
let nextId = 1
const pending = new Map()
let client = null
async function cdp() {
  for (let attempt = 0; attempt < 160; attempt += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json()
      const page = list.find((target) => target.type === 'page')
      if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
    } catch { /* not up */ }
    await sleep(250)
  }
  if (!ws) throw new Error('no CDP page')
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
  }
}
function send(method, params = {}) {
  const id = nextId
  nextId += 1
  return new Promise((resolve) => { pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })) })
}
let evaluates = 0
const evaluate = async (expression) => { evaluates += 1; return (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value }

try {
  await cdp()
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  client = new Client({ name: 'display-state', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`), { requestInit: { headers: authHeaders() } }))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  await sleep(11_000)

  // The saved editing mode makes every open land in markdown, where the caret lives.
  const wrote = await call('provident.data.write', { path: ['workspace'], value: { topK: 10, defaultDocumentId: '', stageMode: 'markdown' }, tier: 'file' })
  check('the workspace record carries the markdown mode', wrote.status === 'committed', JSON.stringify(wrote).slice(0, 160))
  await sleep(400)

  // THE ROW IS FOUND BY ITS TEXT AT CLICK TIME: the tree re-renders on every open (the current marker and
  // the Recent list), so a slot id read once can name a different row after the first click. **THE ROWS ARE THE CORPUS
  // MODULE'S (U7b)**: the shell's `nav-slot-*` retired with its pane, so the prefix is the owner's.
  const html = (await call('provident.get_rendered_html', {})).renderedHtml
  const clickNav = (title) => evaluate(`(() => {
    const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
    const row = rows.find((node) => node.textContent.trim() === ${JSON.stringify(title)})
    if (!row) return false
    row.click()
    return true
  })()`)
  if (!/id="corpus-nav-slot-\d+"[^>]*>\s*Home</.test(html)) throw new Error('the Home nav row is missing')

  // **THE DISPLAY STATE IS THE NEXT OWNER'S, AND THE CLAIM IS UNCHANGED (U7a)**: the shell can no longer read a DOM node it
  // does not own — the operator's document is the STAGE module's page — so the caret reaches the shell from the module that
  // DOES own the surface: the editors' `editor-changed` carries `{documentId, caret, scroll, mode}`, the shell writes the
  // session record, and on the next open the shell hands the stored caret/scroll to the page owner on its own
  // `document-open` event (the stage forwards it to the editor, which puts the caret back). The rows below place a REAL
  // caret, type one real character so the caret has a position to report, switch away, reopen, and require the caret back —
  // the same capture/restore/record claims, measured on the rendered contenteditable the operator actually types in.
  const surfaceNow = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
    if (!surface) return null
    let caret = null
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      if (surface.contains(range.startContainer)) {
        const pre = document.createRange()
        pre.selectNodeContents(surface)
        pre.setEnd(range.startContainer, range.startOffset)
        caret = pre.toString().length
      }
    }
    return { display: getComputedStyle(surface).display, caret: caret, focused: document.activeElement === surface, text: String(surface.textContent || '') }
  })()`)
  const waitSurface = async () => {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const held = await surfaceNow()
      if (held !== null && held.display === 'block') return held
      await sleep(100)
    }
    return null
  }
  const waitTitle = async (title) => {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      const held = await evaluate(`(() => { const el = document.getElementById('stage-shell-title'); return el ? el.textContent : '' })()`)
      if (held === title) return true
      await sleep(100)
    }
    return false
  }
  // THE CARET IS PLACED, THEN ONE REAL CHARACTER IS TYPED THROUGH THE BROWSER'S INPUT PATH: the module reports the caret it
  // owns after the insertion, which is the position the record must carry (a DOM write alone emits no change to report).
  const place = (offset) => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const el = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
    if (!el) return 'no-el'
    el.focus()
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null)
    let remaining = ${offset}
    let node
    while ((node = walker.nextNode())) {
      if (remaining <= node.length) {
        const range = document.createRange()
        range.setStart(node, remaining)
        range.setEnd(node, remaining)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        return 'placed'
      }
      remaining -= node.length
    }
    return 'no-text'
  })()`)

  check('Home opens in markdown mode on the stage module\'s page', await clickNav('Home') && (await waitTitle('Home')) && (await waitSurface()) !== null)
  // ONE CHARACTER IS TYPED THROUGH THE BROWSER'S INPUT PATH after the caret is placed: the module reports the caret it owns
  // AFTER the insertion, which is the position the record must carry (a DOM write alone emits no change to report).
  const placed = await place(4)
  await send('Input.insertText', { text: 'X' })
  await sleep(700)
  const typed = await surfaceNow()
  check('the editor holds the caret the test sets', placed === 'placed' && typed?.caret === 5 && typed?.focused === true, JSON.stringify({ placed, caret: typed?.caret, focused: typed?.focused }))

  const switched = await clickNav('Architecture')
  const switchedTitle = await waitTitle('Architecture')
  check('the switch opens Architecture', switched && switchedTitle)
  check('Home reopens', await clickNav('Home') && (await waitTitle('Home')) && (await waitSurface()) !== null)
  await sleep(600)
  const restored = await surfaceNow()
  check('the reopen restores the caret', restored?.caret === 5, JSON.stringify({ caret: restored?.caret, focused: restored?.focused }))

  const session = await call('provident.data.read', { path: ['session'] })
  const member = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
  const display = member(session.value, 'display') ?? {}
  const homeEntry = display.home ?? {}
  check('the session record carries the display state', Number(member(homeEntry, 'caret')) === 5 && Number(member(homeEntry, 'scroll')) >= 0, JSON.stringify(display).slice(0, 220))

  // ---- P30-C: ONE PAGE, MANY ROWS, ONE DISPLAY (D-81, `provident-electron@0.3.0`) --------------------------------
  // THE DEFECT: several tabs rows may target the SAME page (`stage-doc` is the target of four rows: the shell's
  // `doc-current`, the foundation's `document`, the stage's declared `stage-doc` and its runtime `stage-runtime`), and 0.2.x's
  // layout paint drove `display` ONCE PER ROW in the record's ARRAY order, so the last row that happens to name the page won.
  // When that row is INACTIVE the page is hidden while its own row is the active tab — on every layout paint, with no event
  // and no refusal. 0.3.0 drives once per PAGE: `block` iff ANY row targeting it is active (`pageActivesOf`).
  // THE ROW READS THE DRIVE'S OWN ARRAY (`window.provident.tabs.read()`, the preload member the renderer's client reads) so
  // the precondition is the one the drive actually iterates — never the STRIP's order, which is a different array.
  const tabsRecord = await evaluate(`(async () => {
    const member = window.provident && window.provident.tabs ? window.provident.tabs : null
    if (member === null || typeof member.read !== 'function') return null
    const reading = await member.read()
    return reading && reading.status === 'committed'
      ? { order: reading.order, rows: reading.rows.map((row) => ({ id: row.id, target: row.target, active: row.active === true })) }
      : { order: [], rows: [] }
  })()`)
  const recordRows = tabsRecord?.rows ?? []
  const docDrives = recordRows.map((row, index) => ({ ...row, index })).filter((row) => row.target === 'stage-doc')
  const lastDrive = docDrives.length > 0 ? docDrives[docDrives.length - 1] : null
  check('P30-C1: the tabs record drives `stage-doc` from several rows and the LAST one in the array the drive iterates is INACTIVE — the order a per-row drive let hide the page',
    docDrives.length >= 2 && docDrives.some((row) => row.active === true) && lastDrive !== null && lastDrive.active === false,
    JSON.stringify({ order: tabsRecord?.order, drives: docDrives.map((row) => `${row.id}:${row.target}${row.active ? '*' : ''}`) }).slice(0, 420))
  // THE PAINT IS DRIVEN, NOT WAITED FOR: a device-metrics override RESIZES the window, which is the foundation's own layout
  // trigger (`reDriveTileLayout` → `driveLayoutRegions`), and the tile plan then writes the stage's exact flex basis — so the
  // paint's own output is the witness that the turn ran (a row that cannot see the paint must not claim a reading, D-43).
  // **THE PAINT'S WITNESS IS THE STAGE'S OWN GEOMETRY AS WELL AS ITS STYLE** (measured correction, this pass): the tile plan re-drives
  // on a window resize and writes the stage's flex basis, so a STYLE-string change was the witness. That proxy is fragile — a plan whose
  // written style is identical at two widths (it became so when the settings pane's content grew a third knob group) leaves the style
  // untouched while the paint plainly ran. The claim this row makes is "the paint ran and the page stayed ON SCREEN", so the witness is
  // now the paint's own OUTPUT: the stage's width followed the window, or its style changed.
  const stageStyle = () => evaluate(`(() => {
    const el = document.getElementById('stage')
    if (el === null) return null
    const box = el.getBoundingClientRect()
    return { style: String(el.getAttribute('style') || ''), width: Math.round(box.width) }
  })()`)
  const pageBox = (id) => evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)})
    if (el === null) return null
    return { written: String(el.getAttribute('style') || ''), display: getComputedStyle(el).display, rects: el.getClientRects().length, height: Math.round(el.getBoundingClientRect().height) }
  })()`)
  // THREE SUCCESSIVE PAINTS, NOT ONE: the per-row drive's outcome depends on the row array's order at that instant, so a single
  // paint can land on the page's own row by luck. The claim is the RULE, so the row demands it on every paint.
  const samples = []
  for (const width of [1000, 960, 920]) {
    const styleBefore = await stageStyle()
    await send('Emulation.setDeviceMetricsOverride', { width, height: 700, deviceScaleFactor: 1, mobile: false })
    let styleAfter = styleBefore
    let paintRan = false
    for (let attempt = 0; attempt < 40; attempt += 1) {
      styleAfter = await stageStyle()
      if (styleAfter !== null && styleBefore !== null && (styleAfter.style !== styleBefore.style || styleAfter.width !== styleBefore.width)) { paintRan = true; break }
      await sleep(150)
    }
    samples.push({ width, paintRan, stage: styleAfter, page: await pageBox('stage-doc'), workspace: await pageBox('stage-workspace') })
    await send('Emulation.clearDeviceMetricsOverride')
    await sleep(500)
  }
  check('P30-C2: every idle layout paint leaves the page ON SCREEN although the LAST row targeting it is inactive — `block` iff ANY row targeting the page is active',
    samples.every((sample) => sample.paintRan === true && sample.page !== null && sample.page.display !== 'none' && sample.page.rects > 0 && sample.page.height > 0),
    JSON.stringify(samples.map((sample) => ({ width: sample.width, painted: sample.paintRan, page: sample.page?.written, rects: sample.page?.rects }))).slice(0, 400))
  check('P30-C3: the SAME paints still HIDE the page no row shows as active (`stage-workspace` display:none, no rects) — the rule is not "always block"',
    samples.every((sample) => sample.workspace !== null && sample.workspace.display === 'none' && sample.workspace.rects === 0),
    JSON.stringify(samples.map((sample) => sample.workspace?.written)).slice(0, 200))
  const recordAfterPaint = await evaluate(`(async () => {
    const reading = await window.provident.tabs.read()
    return reading && reading.status === 'committed' ? reading.rows.map((row) => row.target + (row.active === true ? '*' : '')) : []
  })()`)
  check('P30-C4: the layout paint wrote DISPLAY and moved NO row (the tabs record is the operator\'s, not the drive\'s)',
    JSON.stringify(recordAfterPaint) === JSON.stringify(recordRows.map((row) => row.target + (row.active ? '*' : ''))),
    JSON.stringify({ before: recordRows.map((row) => row.target + (row.active ? '*' : '')), after: recordAfterPaint }).slice(0, 400))
  await send('Emulation.clearDeviceMetricsOverride')
  await sleep(400)
} catch (error) {
  failures.push('display-state')
  console.error(`[verify-display-state] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { await client?.close() } catch { /* the app exits on stdin end */ }
  try { ws?.close() } catch { /* ignore */ }
  child.kill()
}

if (failures.length > 0) {
  console.error(`\n[verify-display-state] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-display-state] ALL CHECKS PASSED')
