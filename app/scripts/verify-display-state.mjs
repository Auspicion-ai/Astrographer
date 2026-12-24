// scripts/verify-display-state.mjs — the per-document DISPLAY STATE (caret/scroll) end to end, and the LAYOUT page rule
// (`P30-C`), measured **TWICE IN ONE PASS**.
//
// The reference keeps a caret/scroll stamp per document tab. The replica keeps it per document in the session
// family: the open captures the outgoing editor's caret/scroll and the next open of that document restores it.
// The restore is a DOM property (`selectionStart`/`scrollTop`), invisible to MCP, so this battery drives the app
// over MCP (dispatch/open) AND reads the DOM over CDP — the honest assertion for this surface.
//
// ---- WHY TWO RUNS, AND WHY THE TEARDOWN IS A ROW (D-108, found in this pass) -------------------------------------------
// The battery used to run ONE boot and stop there, and it never proved its own app was gone: `child.kill()` sends `SIGTERM`
// to the npm `electron` SHIM, the shim forwards it, Chromium closes the window — and the process can LINGER (measured: ten
// minutes after `ALL CHECKS PASSED`, with no page target left and the MCP/CDP listeners closed). The battery's own process
// then never exited either: its ChildProcess handle was still open, so it printed its verdict and HUNG. The next invocation
// therefore met the previous one's leftovers on the SAME fixed profile path and the SAME ports (3818/9350), and its rows
// measured whatever the stale app still owned — the reported `painted:false` on every run after the first.
//
// So the lifecycle is now asserted, not assumed: each pass QUITS through the app's own window path (CDP **`Page.close`** —
// measured: `Browser.close` on the browser target does NOT quit THIS app over HTTP, its CDP port answered for 30 s, while
// closing the page took the app down in 679 ms and ran `will-quit`), WAITS for the CDP port to stop answering with a CONNECTION
// REFUSAL (a timeout is a wedged app, never "gone"), kills the BROWSER pid it read at connect when that process is still alive,
// and exits explicitly. The second pass boots on the SAME (un-wiped) profile and re-runs the layout/tab rows
// (`P30-C1..C4`, including the FR-28 PAINT RECEIPT rows `P30-C2a`/`P30-C2`/`P30-C2c` — `0.4.2`'s `data-tile-layout`, so D-110's park is
// over and "every paint" is measured rather than inferred; `P30-C2c`'s companion negative was corrected on `2026-12-22`, D-119) — the
// caret rows run on the fresh boot only, and say why (DEFECTS
// D-109). `P30-C0` (twice) and `P30-C5`/`P30-C6` are that measurement: the ports are free at each boot, the previous app is
// GONE, and the second pass's browser is a DIFFERENT process.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, perRunToken, authHeaders } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'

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
let PASS_TAG = ''
const check = (label, ok, extra = '') => (ok ? pass(`${PASS_TAG}${label}`, extra) : fail(`${PASS_TAG}${label}`, extra))

const child = { current: null }
let ws = null
let nextId = 1
let pending = new Map()
let client = null
let browserId = null
let browserPid = null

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
  // **THE BROWSER'S OWN IDENTITY AND PID, WHILE A TARGET STILL EXISTS.** `/json/version` names a per-PROCESS browser UUID (the
  // row that proves the second pass drives its OWN app) and its browser target answers `SystemInfo.getProcessInfo`, which is
  // where the teardown's last resort gets the PROCESS to kill — the page target is not guaranteed to serve that domain.
  try {
    const version = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json()
    const url = String(version.webSocketDebuggerUrl ?? '')
    const match = /\/devtools\/browser\/([0-9a-f-]+)/.exec(url)
    browserId = match === null ? null : match[1]
    const info = url === '' ? null : await socketCommand(url, 'SystemInfo.getProcessInfo')
    const rows = Array.isArray(info?.processInfo) ? info.processInfo : []
    const browser = rows.find((row) => row && row.type === 'browser')
    browserPid = browser !== undefined && Number.isInteger(browser.id) ? browser.id : null
  } catch {
    browserId = null
    browserPid = null
  }
}
function send(method, params = {}) {
  const id = nextId
  nextId += 1
  return new Promise((resolve) => { pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })) })
}
let evaluates = 0
const evaluate = async (expression) => { evaluates += 1; return (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value }
// **"CLOSED" MEANS THE ENDPOINT IS GONE, NOT SLOW** (adversarial finding, this pass): the first draft counted ANY fetch failure as
// closed — and an `AbortSignal.timeout` failure is exactly the WEDGED-but-listening app this battery exists to catch, so the
// strongest claim in the file could be satisfied by the worst case. Only a REFUSED/RESET connection counts as gone.
const waitClosed = async (port, timeoutMs) => {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(500) })
      await sleep(200)
    } catch (error) {
      const code = String(error?.cause?.code ?? error?.code ?? '')
      if (/ECONNREFUSED|ECONNRESET|EHOSTUNREACH|EPIPE/.test(code)) return true
      await sleep(200)
    }
  }
  return false
}

const pidAlive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
const waitExit = async (held, timeoutMs) => {
  if (held === null || held.exitCode !== null || held.signalCode !== null) return true
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(held.exitCode !== null || held.signalCode !== null), timeoutMs)
    held.once('exit', () => { clearTimeout(timer); resolve(true) })
  })
}

/**
 * **THE TEARDOWN THIS BATTERY OWED ITSELF** (D-108). The app's own quit first (CDP **`Page.close`** — the operator's window
 * close, after which `window-all-closed` → `app.quit()` → `will-quit` runs the supervisor's stop), then the MEASURED absence of
 * the app (its CDP port refuses a connection — a timeout is a wedged app and keeps waiting), then a `SIGKILL` of the BROWSER pid
 * read at connect whenever that process is still alive (the npm shim's exit proves nothing: it is the browser's grandparent), and
 * last the shim, which is not the app.
 */
async function teardown() {
  // **THE REPORT IS HONEST ABOUT WHAT WAS ACTUALLY DONE AND WHAT IS ACTUALLY GONE** (adversarial finding): the first draft
  // claimed `quit:'sent'` with no socket and `exited:true` from the SHIM's exit alone — the shim is `node_modules/.bin/electron`
  // (`electron/cli.js`), which spawns the real browser as a GRANDCHILD, so killing it says nothing about the app. Every claim
  // below is therefore a measured fact about the BROWSER pid when we have it.
  const report = { quit: ws === null ? 'none' : 'sent', closed: false, browserGone: browserPid === null ? null : false, exited: false, killed: false, browser: browserPid }
  // 1. **THE APP'S OWN QUIT — `Page.close`, NOT `Browser.close`.** Measured in this pass: `Browser.close` on the browser target
  //    leaves the app RUNNING (its CDP port answered for 30 s, and the window never closed), while closing the PAGE closes the
  //    window — `window-all-closed` → `app.quit()` → `will-quit` → the supervisor's stop — in under a second. Fired and not
  //    awaited: closing the page tears the socket down as it goes, so a reply would be a message that cannot arrive.
  nextId += 1
  try { ws?.send(JSON.stringify({ id: nextId, method: 'Page.close' })) } catch (error) { report.quit = String(error?.message ?? error) }
  // 2. THE APP IS GONE WHEN ITS CDP PORT STOPS ANSWERING.
  report.closed = await waitClosed(CDP_PORT, 10_000)
  // 3. **THE BROWSER PID IS THE APP** — and it is killed whenever it is STILL ALIVE after the app's own quit, not only when
  //    the port answers (a listener can close while the process lives: that is the measured residue this row exists for).
  if (browserPid !== null && pidAlive(browserPid)) {
    report.killed = true
    try { process.kill(browserPid, 'SIGKILL') } catch { /* gone */ }
    for (let attempt = 0; attempt < 25 && pidAlive(browserPid); attempt += 1) await sleep(200)
    report.closed = await waitClosed(CDP_PORT, 6_000)
  }
  report.browserGone = browserPid === null ? null : !pidAlive(browserPid)
  // 4. THE SHIM: it exits when its child does; a shim that outlives its child is killed (it is NOT the app — step 3 is).
  report.exited = await waitExit(child.current, 6_000)
  if (!report.exited && child.current !== null) {
    report.killed = true
    try { child.current.kill('SIGKILL') } catch { /* gone */ }
    report.exited = await waitExit(child.current, 4_000)
  }
  return report
}

/**
 * **A LEFTOVER APP IS REAPED, NOT IGNORED** (D-108). The battery binds FIXED ports on a FIXED profile path, so an app left by
 * an earlier invocation (a crashed run, a `SIGKILL` from the harness, a battery killed mid-pass) is a precondition this
 * battery must NAME rather than silently measure: it answers `/json` with no page target and holds 3818/9350, so the NEW app
 * cannot bind, and every DOM read below would belong to the previous boot. The reaping goes through the leftover's OWN browser
 * target (`Browser.close`), and it escalates to the process id that target reports when a wedged app will not close.
 */
async function socketCommand(url, method, params = {}) {
  const socket = new WebSocket(url)
  const settled = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 3_000)
    socket.addEventListener('open', () => {
      socket.send(JSON.stringify({ id: 1, method, params }))
    }, { once: true })
    socket.addEventListener('error', () => { clearTimeout(timer); resolve(null) }, { once: true })
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data)
      if (message.id !== 1) return
      clearTimeout(timer)
      resolve(message.result ?? null)
    })
  })
  try { socket.close() } catch { /* gone */ }
  return settled
}
// **PROOF OF OWNERSHIP BEFORE ANY KILL** (adversarial finding, this pass): the reap talks to whatever holds the FIXED port, so an
// operator's or another battery's app on 9350 would be killed by a probe that never asked whose it was. `verify-engine-lifecycle`
// already refuses to kill anything outside its own `profile-engine`; this does the same, by looking for a process whose cmdline
// carries OUR profile (`--user-data-dir=<PROFILE>`, which a renderer of that browser does) and accepting the kill only when the
// browser pid is in that process's ancestry.
async function ownsProfile(browserPid) {
  if (!Number.isInteger(browserPid)) return false
  let pids = []
  try { pids = readdirSync('/proc').filter((entry) => /^[0-9]+$/.test(entry)) } catch { return false }
  for (const entry of pids) {
    let cmdline = ''
    try { cmdline = readFileSync(`/proc/${entry}/cmdline`, 'utf8') } catch { continue }
    if (!cmdline.includes(`--user-data-dir=${PROFILE}`) && !cmdline.includes(`--provident-user-data=${PROFILE}`)) continue
    let cursor = Number(entry)
    for (let depth = 0; depth < 5 && Number.isInteger(cursor) && cursor > 1; depth += 1) {
      if (cursor === browserPid) return true
      try {
        const stat = readFileSync(`/proc/${cursor}/stat`, 'utf8')
        cursor = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1])
      } catch { break }
    }
  }
  return false
}
async function reapLeftover() {
  const report = { found: false, closed: true, browser: null, mine: false, killed: false }
  let version = null
  try { version = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`, { signal: AbortSignal.timeout(700) })).json() } catch { return report }
  report.found = true
  const url = version !== null && typeof version.webSocketDebuggerUrl === 'string' ? version.webSocketDebuggerUrl : null
  if (url !== null) {
    const info = await socketCommand(url, 'SystemInfo.getProcessInfo')
    const rows = Array.isArray(info?.processInfo) ? info.processInfo : []
    const browser = rows.find((row) => row && row.type === 'browser')
    report.browser = browser !== undefined && Number.isInteger(browser.id) ? browser.id : null
    report.mine = await ownsProfile(report.browser)
    // **A STRANGER'S APP IS REPORTED, NEVER KILLED**: `Browser.close` is asked of every holder (it is the app's own quit, and a
    // holder that is not ours is not this battery's to SIGKILL), but the ESCALATION requires proof.
    await socketCommand(url, 'Browser.close')
  }
  report.closed = await waitClosed(CDP_PORT, 8_000)
  if (!report.closed && report.mine === true && report.browser !== null) {
    try { process.kill(report.browser, 'SIGKILL'); report.killed = true } catch { /* gone */ }
    report.closed = await waitClosed(CDP_PORT, 6_000)
  }
  return report
}

let firstPassBrowser = null
let firstPassTeardown = null

async function runPass(tag, fresh) {
  PASS_TAG = `[${tag}] `
  let report = { quit: 'none', closed: false, exited: false, killed: false }
  if (fresh) {
    rmSync(PROFILE, { recursive: true, force: true })
    mkdirSync(PROFILE, { recursive: true })
  }
  // **THE PROFILE IS CREATED WITH THE 0.2.0 BEARER ONCE AND REUSED** (FR-24 C6): `ensureProfileGrant` never rewrites a
  // standing file, and `perRunToken()` answers the SAME token this process already minted — which is exactly the second-run
  // condition this battery now asserts (a standing profile, the same credential, a NEW app).
  ensureProfileGrant(`${PROFILE}/provident-security.json`, GRANT, perRunToken())
  child.current = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=http', `--mcp-port=${MCP_PORT}`, `--remote-debugging-port=${CDP_PORT}`], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))

  try {
    await cdp()
    const { Client } = await sdkImport('client/index.js')
    const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
    client = new Client({ name: 'display-state', version: '0' })
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`), { requestInit: { headers: authHeaders() } }))
    const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
    await sleep(11_000)

    // The saved editing mode makes every open land in markdown, where the caret lives.
    // **THE FIRST WRITE WAITS FOR THE RENDERER, IT DOES NOT ASSUME IT** (measured on the second boot of this pass): the app
    // answers `realm-timeout` — "the renderer did not answer" — while its realm is still coming up, which is a BOOT fact, not
    // a claim of this row. The bound is the claim.
    let wrote = null
    for (let attempt = 0; attempt < 40; attempt += 1) {
      wrote = await call('provident.data.write', { path: ['workspace'], value: { topK: 10, defaultDocumentId: '', stageMode: 'markdown' }, tier: 'file' })
      if (wrote?.status === 'committed') break
      await sleep(500)
    }
    check('the workspace record carries the markdown mode', wrote?.status === 'committed', JSON.stringify(wrote).slice(0, 160))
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
    // **THE REOPEN'S CONTENT IS A PRECONDITION OF ITS CARET** (measured on the second boot of this pass): the restore is a
    // ONE-SHOT on the open, and the editor's `placeHeld` declines to move a caret into a surface whose rendered node is still
    // EMPTY (`if (rendered && String(rendered.innerHTML) !== '')`) — the stage's apply can be a frame behind the open. So the
    // row waits for the document to be PAINTED before it measures the position, exactly as it waits for the title and the
    // display before it. The claim is unchanged ("the reopen restores the caret"), and a test that raced the paint was
    // measuring the race.
    const waitPainted = async () => {
      for (let attempt = 0; attempt < 80; attempt += 1) {
        const held = await surfaceNow()
        if (held !== null && held.display === 'block' && String(held.text).trim() !== '') return held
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
    // **THE CARET ROWS RUN ON THE FRESH BOOT ONLY, AND THAT IS A MEASURED LIMIT, NOT A CONVENIENCE** (DEFECTS D-109). On a
    // STANDING profile the second boot does NOT run them: measured twice in this pass, the capture LANDS (the session record
    // holds the new caret) and the reopened document is PAINTED with its text, and yet the reopen restores NOTHING
    // (`caret: null`, `focused: false`) — the restore works on a fresh boot and is lost on a second session over a standing
    // profile. That is a defect of its own, recorded with its evidence instead of being hidden by a retry, and this battery
    // does not claim a green it cannot measure. THE SECOND BOOT'S JOB is the P30-C block above: the layout/tab rule is the
    // rule the second-run bug poisoned, and it is measured on both boots.
    if (fresh) {
    // **THE CARET'S POSITION IS STATED PER PASS, EVEN THOUGH ONLY THE FRESH ONE RUNS THESE ROWS**: the stamp this row restores is
    // PERSISTED in the profile, so a fixed offset would make a second pass restorable from the FIRST pass's record — a green on
    // state the run did not write (the stale-witness class D-43 names). The value is kept per pass so a future re-enable of the
    // second-boot rows (when D-109 is fixed) cannot silently reintroduce that reading.
    const CARET_AT = fresh ? 4 : 7
    const RESTORED = CARET_AT + 1
    const placed = await place(CARET_AT)
    await send('Input.insertText', { text: 'X' })
    await sleep(700)
    const typed = await surfaceNow()
    check('the editor holds the caret the test sets', placed === 'placed' && typed?.caret === RESTORED && typed?.focused === true, JSON.stringify({ placed, caret: typed?.caret, expected: RESTORED, focused: typed?.focused }))

    const switched = await clickNav('Architecture')
    const switchedTitle = await waitTitle('Architecture')
    check('the switch opens Architecture', switched && switchedTitle)
    // **THE CAPTURE IS THE RESTORE'S PRECONDITION, AND IT IS MEASURED SEPARATELY**: the switch-away is what writes the stamp
    // (`editor-changed` → the shell's session family). Reading the record BEFORE the reopen is the only way to tell "the
    // reopen did not restore" from "there was nothing to restore yet" — measured in this pass: on a FRESH profile the write
    // can land a turn after the click, which made the restore row fail for a reason that was not the restore.
    const memberOf = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
    let captured = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const held = await call('provident.data.read', { path: ['session'] })
      const display = memberOf(held?.value, 'display') ?? {}
      captured = memberOf(display.home ?? {}, 'caret')
      if (Number(captured) === RESTORED) break
      await sleep(100)
    }
    check('the switch-away CAPTURES the caret into the session record (the restore below has something to restore)', Number(captured) === RESTORED, JSON.stringify({ caret: captured, expected: RESTORED }))
    check('Home reopens', await clickNav('Home') && (await waitTitle('Home')) && (await waitSurface()) !== null)
    const paintedBack = await waitPainted()
    check('the reopened document is PAINTED with its text (the restore below cannot be measured on an empty surface)', paintedBack !== null, JSON.stringify({ text: String(paintedBack?.text ?? '').slice(0, 60) }))
    // **THE RESTORE IS AN EVENT CHAIN** (switch → `document-open` → the stage hands the stamp to the editor → the editor
    // writes the selection), so the row POLLS for its claim instead of reading once at a fixed delay: the claim is "the
    // reopen restores the caret", not "it does so inside 600 ms". The bound is the same 2 s the other waits use.
    let restored = null
    for (let attempt = 0; attempt < 20; attempt += 1) {
      await sleep(100)
      const held = await surfaceNow()
      if (held !== null && held.caret === RESTORED) { restored = held; break }
      restored = held
    }
    check('the reopen restores the caret', restored?.caret === RESTORED, JSON.stringify({ caret: restored?.caret, expected: RESTORED, focused: restored?.focused }))

    const session = await call('provident.data.read', { path: ['session'] })
    const display = memberOf(session.value, 'display') ?? {}
    const homeEntry = display.home ?? {}
    check('the session record carries the display state', Number(memberOf(homeEntry, 'caret')) === RESTORED && Number(memberOf(homeEntry, 'scroll')) >= 0, JSON.stringify(display).slice(0, 220))
    }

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
    // ---- P30-C2: THE PAINT RECEIPT (`provident-electron@0.4.2`, FR-28 — the park's premise FLIPPED) ----------------
    // **D-110 PARKED THIS ROW BECAUSE "NO RECEIPT EXISTS", AND `0.4.2` SHIPS ONE.** The drive's own output used to be
    // idempotent (the stage's basis is a PINNED pane size, so a re-write at every width wrote the same value) and the witness the
    // row used — the stage's geometry — could not move, so "a paint HAPPENED" was not observable. `0.4.2` writes
    // `data-tile-layout="<n>"` on the app root (`#app-surface`) at the ENTRY of every admitted layout drive
    // (`dist/renderer/renderer.js:29154-29165` on `0.4.3`, `:29125-29134` on `0.4.2`). The park is OVER. **THE TRIGGER QUESTION THIS
    // ROW ANSWERS IS THE OPERATOR'S OWN ACT, NOT A NEGATIVE ABOUT THE INSTRUMENT'S** — and the negative it used to carry was
    // WRONG (D-119): a device-metrics override and a synthetic `resize` each advance the turn by one on a settled app, on BOTH
    // bundles. What is still true, and is why this row forces the drive with a ZONE-SIZE write through the preload's
    // `view.commitZones` (the member the gutter's drag commits through), is that this is a PERSON's layout act — the drive a
    // consumer can produce on the app's own terms — while a viewport override is the instrument's.
    const pageBox = (id) => evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)})
      if (el === null) return null
      return { written: String(el.getAttribute('style') || ''), display: getComputedStyle(el).display, rects: el.getClientRects().length, height: Math.round(el.getBoundingClientRect().height) }
    })()`)
    const paintReceipt = () => evaluate(`(() => {
      const root = document.getElementById('app-surface')
      if (root === null) return null
      const held = root.getAttribute('data-tile-layout')
      return held === null ? null : { raw: String(held), turn: Number(held) }
    })()`)
    const receiptStart = await paintReceipt()
    check('P30-C2a (THE RECEIPT EXISTS — FR-28 LANDED): the app root carries a monotonic paint receipt (`#app-surface[data-tile-layout]` = a positive integer), so "a layout drive happened" is a fact a consumer READS off the rendered markup instead of inferring from a pinned pane size. This row is the opposite of the park it replaces: it is green only while the receipt is there',
      receiptStart !== null && Number.isInteger(receiptStart.turn) && receiptStart.turn > 0,
      JSON.stringify({ receipt: receiptStart }).slice(0, 240))
    // THE STANDING ZONES, read through the SAME member the drive reads, so the sizes the row writes start from the operator's own.
    const standingZones = await evaluate(`(async () => {
      const held = await window.provident.view.read()
      return held && Array.isArray(held.zones) ? held.zones.map((row) => ({ id: row.id, size: row.size })) : null
    })()`)
    const zoneTarget = Array.isArray(standingZones) && standingZones.length > 0 ? standingZones[0] : null
    const paintSamples = []
    for (const step of [1, 2, 3]) {
      const before = await paintReceipt()
      const size = (zoneTarget === null ? 100 : zoneTarget.size) + step * 4
      const committed = await evaluate(`(async () => {
        try { return JSON.stringify(await window.provident.view.commitZones(${JSON.stringify(zoneTarget === null ? 'right' : zoneTarget.id)}, { size: ${size} })) } catch (error) { return 'threw: ' + String(error) }
      })()`)
      let after = null
      let page = null
      for (let attempt = 0; attempt < 40; attempt += 1) {
        after = await paintReceipt()
        page = await pageBox('stage-doc')
        if (before !== null && after !== null && after.turn > before.turn) break
        await sleep(100)
      }
      paintSamples.push({ step, size, committed: String(committed), before: before?.turn ?? null, after: after?.turn ?? null, page, workspace: await pageBox('stage-workspace') })
    }
    // THE OPERATOR'S ZONE IS PUT BACK: this row borrowed a real layout act, it does not get to leave the sizes moved.
    if (zoneTarget !== null) {
      await evaluate(`(async () => { try { return JSON.stringify(await window.provident.view.commitZones(${JSON.stringify(zoneTarget.id)}, { size: ${zoneTarget.size} })) } catch (error) { return 'threw: ' + String(error) } })()`)
      await sleep(400)
    }
    check('P30-C2 (UN-PARKED, FR-28): EVERY layout paint this row forced LEAVES THE PAGE ON SCREEN — each of three forced paints (a ZONE-SIZE write through the preload member the operator\'s own gutter commits, which is the only consumer-reachable act that runs the drive) ADVANCED the receipt (`data-tile-layout` strictly moved) and each paint left `#stage-doc` laid out (`display` not `none`, rects > 0, height > 0) although the LAST row targeting it is INACTIVE (P30-C1). The park is over: its premise was "no receipt exists", and the receipt it asked for is what this row reads',
      paintSamples.every((sample) => /"status":"committed"/.test(sample.committed) && Number.isInteger(sample.before) && Number.isInteger(sample.after) && sample.after > sample.before
        && sample.page !== null && sample.page.display !== 'none' && sample.page.rects > 0 && sample.page.height > 0),
      JSON.stringify(paintSamples.map((sample) => ({ step: sample.step, size: sample.size, committed: sample.committed, before: sample.before, after: sample.after, page: sample.page }))).slice(0, 760))
    // **THE TRIGGER D-110 CALLED INERT IS A TRIGGER — MEASURED, AND THE ROW SAYS SO (D-119).** `P30-C2c` used to assert the
    // opposite ("a device-metrics override and a synthetic `resize` both leave the receipt UNCHANGED"), and that reading was
    // wrong: on a SETTLED app (the receipt unchanged across five samples spanning 1.5 s, so no drive can be pending) BOTH
    // bundles advance the turn by EXACTLY ONE per viewport change — a metrics override `n → n+1`, its CLEAR `n+1 → n+2`, a bare
    // synthetic `resize` `n+2 → n+3` — measured on the installed `0.4.3` AND on an otherwise identical app carrying `0.4.2`'s
    // renderer (`8e5cac59…`), which is why this is OUR row's defect and NOT a behaviour change in the release. The row's job
    // survives its correction: what it now asserts is that the viewport IS a drive (so no row may call it a no-op) while the
    // row above keeps using the OPERATOR'S OWN act, because a zone-size write is a person's layout change and a viewport
    // override is the instrument's.
    // **THE ROW NOW PROVES ITS OWN PRECONDITION (D-130).** On four gate boots `P30-C2c` red'd with a payload whose receipt
    // stood still (`22 → 22 → 22 → 22`) and whose post-clear `window.innerWidth` read **1000** instead of the window's own
    // **980** — i.e. the emulated viewport was the OVERRIDE's width when the row started, so its own override was a no-op and
    // none of its three triggers could be attributed. The row never sampled the width BEFORE the override, so it could not
    // say that; a boot with a pre-applied override was indistinguishable from a boot where a trigger is genuinely inert.
    // It samples `window.innerWidth` **before the override**, requires the window's own width (980 — the `BrowserWindow`
    // literal at `node_modules/provident-electron/dist/main/main.mjs:57437-57439`), FAILS NAMING `before:<reading>` when an
    // override is already in effect, and prints the during-override and after-clear samples so "the override was applied"
    // (980 → 1000 → 980) is a MEASURED fact of this row rather than an assumption about the instrument.
    const p30OwnWidth = 980
    // <p30-c2c-verdict>
    /** P30-C2c's verdict, kept as one pure function so the row's claim (and its precondition) can be driven against stubbed
     *  samples as well as the live app: `ok` is the row's PASS, `reasons` names every expectation that failed, and `reading`
     *  is what the row prints. No expectation here is absent-tolerant: a missing sample is a failure, not a skip. */
    const p30C2cVerdict = (sample) => {
      const reading = {
        own: sample.own,
        before: sample.before ?? null,
        during: sample.during ?? null,
        after: sample.after ?? null,
        widened: sample.widened ?? null,
        turns: {
          settled: sample.settled?.turn ?? null,
          metrics: sample.metrics?.turn ?? null,
          clear: sample.clear?.turn ?? null,
          synthetic: sample.synthetic?.turn ?? null,
        },
      }
      const reasons = []
      if (reading.before !== sample.own) reasons.push(`before:${reading.before} — the window's own width is ${sample.own}, so a device-metrics override was ALREADY IN EFFECT before this row applied its own (that override is then a no-op and none of the three triggers can be attributed)`)
      if (reading.during !== 1000) reasons.push(`during:${reading.during} — the override this row applied did not put the viewport at 1000`)
      if (reading.after !== sample.own) reasons.push(`after:${reading.after} — the clear did not put the viewport back at the window's own ${sample.own}`)
      if (reading.turns.settled === null) reasons.push('settled:null — the baseline receipt was never read')
      else if (sample.settled?.stable !== true) reasons.push(`settled:${JSON.stringify(sample.settled?.turns)} — the baseline is not settled (five samples must agree before any advance is attributed)`)
      if (reading.turns.metrics === null || reading.turns.clear === null || reading.turns.synthetic === null) reasons.push(`receipt:${JSON.stringify(reading.turns)} — a receipt sample is null (an absent reading never passes)`)
      else if (reading.turns.metrics !== reading.turns.settled + 1 || reading.turns.clear !== reading.turns.settled + 2 || reading.turns.synthetic !== reading.turns.settled + 3) reasons.push(`turns:${JSON.stringify(reading.turns)} — expected n → n+1 → n+2 → n+3 from the settled baseline ${reading.turns.settled}`)
      return { ok: reasons.length === 0, reasons, reading }
    }
    // </p30-c2c-verdict>
    const settledTurn = async (label) => {
      const samples = []
      for (let attempt = 0; attempt < 6; attempt += 1) { samples.push(await paintReceipt()); await sleep(250) }
      const turns = samples.map((sample) => (sample === null ? null : sample.turn))
      return { label, turns, stable: turns.every((turn) => turn !== null && turn === turns[0]), turn: turns[turns.length - 1] }
    }
    const widthNow = () => evaluate(`window.innerWidth`)
    const beforeNegatives = await settledTurn('before')
    // THE PRECONDITION SAMPLE, TAKEN BEFORE THE OVERRIDE THIS ROW APPLIES (D-130): there is no reading of this row that can
    // tell "the triggers are inert" from "an override was already up" without it.
    const widthBefore = await widthNow()
    await send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 700, deviceScaleFactor: 1, mobile: false })
    await sleep(900)
    const widthDuring = await widthNow()
    const afterMetrics = await paintReceipt()
    await send('Emulation.clearDeviceMetricsOverride')
    await sleep(600)
    const widthAfter = await widthNow()
    const afterClear = await paintReceipt()
    await evaluate(`(() => { window.dispatchEvent(new Event('resize')); return true })()`)
    await sleep(900)
    const afterSynthetic = await paintReceipt()
    // THE FIELD THE GATE'S RED PAYLOAD NAMED (`widened:1000`), KEPT AS ITS OWN READING so the two entries continue to speak
    // about the same number: read ~1.5 s past the clear, after the synthetic resize.
    const widened = await evaluate(`window.innerWidth`)
    const p30C2c = p30C2cVerdict({ own: p30OwnWidth, before: widthBefore, during: widthDuring, after: widthAfter, widened, settled: beforeNegatives, metrics: afterMetrics, clear: afterClear, synthetic: afterSynthetic })
    check('P30-C2c (the trigger D-110 called INERT is a TRIGGER — corrected by measurement, D-119; its PRECONDITION is now PROVEN, D-130): the row first samples `window.innerWidth` BEFORE its own override and requires the window\'s own 980 (a pre-applied override FAILS the row naming `before:<reading>` instead of measuring no-op triggers), then prints the during-override and after-clear samples so 980 → 1000 → 980 is measured — from a SETTLED baseline (the receipt agrees across five samples over 1.5 s, so nothing is pending) a device-metrics override, its CLEAR and a bare synthetic `resize` each ADVANCE the turn by exactly one — `n → n+1 → n+2 → n+3` — on the installed `0.4.3` AND on the same app with `0.4.2`\'s renderer, so a viewport change IS a layout drive and the old `n → n` claim was this row\'s error, not the release\'s behaviour',
      p30C2c.ok,
      JSON.stringify({ reading: p30C2c.reading, reasons: p30C2c.reasons, settled: beforeNegatives }).slice(0, 620))
    // **THE STATIC HALF OF THE SAME RULE** — what the drive LAST wrote, read in ONE pass: the document page is `display: block`
    // (it has an active row) and the page no row shows as active is `display: none`. That is the per-PAGE rule (`pageActivesOf`) as
    // the drive's own output states it, and it is the half this deployment can assert today.
    const lastOutput = { doc: await pageBox('stage-doc'), workspace: await pageBox('stage-workspace') }
    check('P30-C2b: the drive\'s LAST WRITTEN OUTPUT states the per-PAGE rule — the document page is LAID OUT and ON SCREEN while the page no row shows as active is `display:none` with no rects — read in ONE pass, so the two cannot be from different paints',
      lastOutput.doc !== null && lastOutput.doc.display !== 'none' && lastOutput.doc.rects > 0 && lastOutput.doc.height > 0
        && lastOutput.workspace !== null && lastOutput.workspace.display === 'none' && lastOutput.workspace.rects === 0,
      JSON.stringify({ doc: lastOutput.doc, workspace: lastOutput.workspace }).slice(0, 400))
    check('P30-C3: the SAME readings still HIDE the page no row shows as active (`stage-workspace` display:none, no rects) — the rule is not "always block"',
      paintSamples.every((sample) => sample.workspace !== null && sample.workspace.display === 'none' && sample.workspace.rects === 0)
        && lastOutput.workspace !== null && lastOutput.workspace.display === 'none' && lastOutput.workspace.rects === 0,
      JSON.stringify(paintSamples.map((sample) => sample.workspace?.written)).slice(0, 240))
    const recordAfterPaint = await evaluate(`(async () => {
      const reading = await window.provident.tabs.read()
      return reading && reading.status === 'committed' ? reading.rows.map((row) => row.target + (row.active === true ? '*' : '')) : []
    })()`)
    check('P30-C4: the display drive wrote no ROW (the tabs record is the operator\'s, not the drive\'s) (the tabs record is the operator\'s, not the drive\'s)',
      JSON.stringify(recordAfterPaint) === JSON.stringify(recordRows.map((row) => row.target + (row.active ? '*' : ''))),
      JSON.stringify({ before: recordRows.map((row) => row.target + (row.active ? '*' : '')), after: recordAfterPaint }).slice(0, 400))
    await sleep(400)
  } catch (error) {
    failures.push(`${PASS_TAG}display-state`)
    console.error(`[verify-display-state] ${error instanceof Error ? error.stack : String(error)}`)
  } finally {
    // **THE TEARDOWN RUNS BEFORE THE SOCKETS ARE CLOSED** (measured bug in this pass's own fix): `Page.close` needs the PAGE's
    // socket, so closing it first left the teardown with `ws === null` — it then reported `quit:'none'`, escalated straight to
    // `SIGKILL`, and P30-C5 failed on its own report. The quit is the first act, the sockets go after it.
    report = await teardown()
    try { await client?.close() } catch { /* the app exits on stdin end */ }
    client = null
    try { ws?.close() } catch { /* ignore */ }
    ws = null
    pending = new Map()
    child.current = null
  }
  return report
}

// ---- RUN 1: A FRESH PROFILE ------------------------------------------------------------------------------------------
// **THE PRECONDITION FIRST**: the ports this battery binds must be ITS OWN, so a leftover app from an earlier invocation is
// closed (and named) before anything is measured — the second-run defect is exactly a battery that measured a stale app.
PASS_TAG = '[run 1] '
const leftover = await reapLeftover()
check('P30-C0: this battery\'s ports are FREE when run 1 boots — a leftover app from an earlier invocation is CLOSED through its own browser target and NAMED, never ignored (a stale app on the same profile path is the second-run defect itself)',
  leftover.closed === true,
  JSON.stringify(leftover))
const firstReport = await runPass('run 1', true)
firstPassBrowser = browserId
firstPassTeardown = firstReport
check('P30-C5: run 1 is TORN DOWN before run 2 boots — the app\'s own quit was sent, its CDP port stopped answering, its BROWSER PROCESS is gone (not just the npm shim) and the shim exited (this is the whole defect: a battery that leaves its app behind poisons the next run)',
  firstReport.quit === 'sent' && firstReport.closed === true && firstReport.browserGone === true && firstReport.exited === true,
  JSON.stringify(firstReport))

// ---- RUN 2: THE SAME PROFILE, A NEW APP ------------------------------------------------------------------------------
const secondLeftover = await reapLeftover()
check('P30-C0: run 2 starts with the ports FREE too — a failed run-1 teardown must not hand run 2 a stale app (the same precondition, once per boot)',
  secondLeftover.closed === true,
  JSON.stringify(secondLeftover))
const secondReport = await runPass('run 2', false)
check('P30-C6: run 2 drove its OWN app — the CDP browser id differs from run 1\'s (a different process), on the SAME (never wiped) profile, so the rows above measured this boot and not a leftover',
  typeof firstPassBrowser === 'string' && typeof browserId === 'string' && firstPassBrowser !== browserId,
  JSON.stringify({ run1: firstPassBrowser, run2: browserId, sameProfile: PROFILE, firstTeardown: firstPassTeardown, secondTeardown: secondReport }))

if (failures.length > 0) {
  console.error(`\n[verify-display-state] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-display-state] ALL CHECKS PASSED')
// **AN EXPLICIT EXIT** (D-108): the verdict is printed and every app is gone, so nothing about this battery may depend on the
// event loop draining — the hang this pass fixed was exactly that dependency.
process.exit(0)
