// scripts/verify-panes-live.mjs — the LIVE pane/zone check the node suite cannot see.
//
// The MCP suite proves the graph and the store; it cannot prove that a person's press reaches the
// foundation's pane chrome. This drives real pointer input over CDP against the assembled app and
// asserts the two gestures RCA-11/12 recorded as structurally unassertable in node:
//   · the zone strip drag widens the left zone;
//   · the pane grip drag moves pane-corpus-doc-nav into the right zone (and back).  [U7b: the tree is the CORPUS module's
//     pane now — the shell's `pane-doc-nav` retired with its pane, so the drag names the owner's id, the same gesture.]
// It runs on its own profile so it never disturbs the demo profile.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, DEFAULT_PORT, guardChild, declareCapabilities, capabilityViolation, exitWithVerdict, stopApp } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const CAPS = declareCapabilities('verify-panes', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const PROFILE = join(ROOT, 'profile-live')
const MCP_PORT = DEFAULT_PORT + 3
const CDP_PORT = 9340
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

rmSync(PROFILE, { recursive: true, force: true })
mkdirSync(PROFILE, { recursive: true })
ensureProfileGrant(join(PROFILE, 'provident-security.json'), GRANT)

const child = guardChild(spawn(electronBinary(), [
  ROOT,
  `--provident-user-data=${PROFILE}`,
  '--app-namespace=rag',
  '--mcp-transport=http',
  `--mcp-port=${MCP_PORT}`,
  `--remote-debugging-port=${CDP_PORT}`,
], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))

const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }

let ws = null
let stopped = { quit: 'none', closed: false, browserGone: false, exited: false }
let nextId = 1
const pending = new Map()

async function connect() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json()
      const page = list.find((target) => target.type === 'page')
      if (page !== undefined) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
    } catch { /* the window is not up yet */ }
    await sleep(250)
  }
  if (ws === null) throw new Error('no CDP page')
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

async function evaluate(expression) {
  const answer = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  return answer.result?.result?.value
}

async function rect(id) {
  return evaluate(`(() => { const el = document.getElementById(${JSON.stringify(id)}); if (el === null) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; })()`)
}

// A CONTROL THE POINTER CAN ACTUALLY REACH: scrolled into its own scroller first, then measured, with the element that
// answers the centre point reported beside it — and whether that element is the control or INSIDE it (the grip carries the
// pane's head row, so the centre of the grip answers `corpus-doc-nav-head`; what matters is that the press lands in the
// grip's own box, not on a sibling pane). A control outside its zone's scrollport would otherwise be pressed THROUGH a
// sibling — the failure mode this reports by name instead of as a mysterious "no drop appeared".
async function reveal(id) {
  await evaluate(`(() => { const el = document.getElementById(${JSON.stringify(id)}); if (el !== null) el.scrollIntoView({ block: 'center', inline: 'nearest' }); })()`)
  await sleep(300)
  const answer = await evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)})
    if (el === null) return null
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return { w: 0, h: 0, cx: 0, cy: 0, x: r.x, y: r.y, hit: null, inside: false }
    const at = document.elementFromPoint(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2))
    return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2, hit: at === null ? null : (at.id || at.tagName), inside: at !== null && el.contains(at) }
  })()`)
  return answer
}

async function press(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
}
async function move(x, y, steps = 8) {
  const from = lastPoint
  for (let step = 1; step <= steps; step += 1) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x + ((x - from.x) * step) / steps, y: from.y + ((y - from.y) * step) / steps, button: 'left' })
    await sleep(30)
  }
  lastPoint = { x, y }
}
async function release(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
}
let lastPoint = { x: 0, y: 0 }

async function drag(from, to) {
  lastPoint = from
  await press(from.x, from.y)
  await move(to.x, to.y)
  await release(to.x, to.y)
}

async function waitFor(expression, timeoutMs, label) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return true
    await sleep(250)
  }
  return false
}

try {
  await connect()
  const ready = await waitFor("document.getElementById('move-pane-corpus-doc-nav') !== null && document.getElementById('zone-left-vertical') !== null", 30_000)
  if (!ready) {
    fail('the assembled app shows the app pane chrome (pane grip + zone strip)')
  } else {
    pass('the assembled app shows the app pane chrome (pane grip + zone strip)')

    // 1. Zone strip: drag the left zone's strip and require a real width change.
    const leftBefore = await evaluate("document.getElementById('left')?.getBoundingClientRect().width ?? 0")
    const strip = await rect('zone-left-vertical')
    if (strip === null) fail('the left zone strip is addressable')
    else {
      await drag({ x: strip.cx, y: strip.cy }, { x: strip.cx + 60, y: strip.cy })
      await sleep(700)
      const leftAfter = await evaluate("document.getElementById('left')?.getBoundingClientRect().width ?? 0")
      if (leftAfter > leftBefore + 20) pass('the zone strip drag resizes the zone', `${leftBefore} → ${leftAfter}`)
      else fail('the zone strip drag resizes the zone', `${leftBefore} → ${leftAfter}`)
    }

    // 2. Pane grip: press the grip, read the right drop (it resolves on the press), release onto it.
    const classNow = "document.getElementById('pane-corpus-doc-nav')?.className ?? ''"
    if (!(await evaluate(classNow)).includes('pane-in-left')) {
      fail('the nav pane starts in the left zone', await evaluate(classNow))
    } else {
      const grip = await reveal('move-pane-corpus-doc-nav')
      if (grip === null || grip.inside !== true) fail('the pane grip is pressable in its zone', JSON.stringify(grip))
      lastPoint = { x: grip.cx, y: grip.cy }
      await press(grip.cx, grip.cy)
      await move(grip.cx + 12, grip.cy + 12, 2)
      await sleep(300)
      const drop = await rect('move-pane-corpus-doc-nav-right')
      if (drop === null || drop.w < 10) fail('the press reveals the right drop', JSON.stringify(drop))
      else {
        await move(drop.cx, drop.cy, 8)
        await release(drop.cx, drop.cy)
        await sleep(900)
        const moved = await evaluate(classNow)
        if (moved.includes('pane-in-right')) pass('the grip drag moves the pane into the right zone', moved)
        else fail('the grip drag moves the pane into the right zone', moved)
        // Put it back so a later run starts from the seed: the grip moved with the pane, so it is
        // re-resolved before the return drag — and SCROLLED INTO ITS ZONE'S VIEWPORT FIRST (the right zone scrolls when its
        // panes are taller than its box, CH-293/D-556: a grip outside the scrollport cannot be pressed, which is the D-67
        // lesson applied to the harness rather than to the app).
        const gripBack = await reveal('move-pane-corpus-doc-nav')
        if (gripBack !== null && gripBack.inside === true) {
          lastPoint = { x: gripBack.cx, y: gripBack.cy }
          await press(gripBack.cx, gripBack.cy)
          await move(gripBack.cx + 10, gripBack.cy + 10, 2)
          await sleep(300)
          const leftDrop = await rect('move-pane-corpus-doc-nav-left')
          if (leftDrop !== null && leftDrop.w > 10) {
            await move(leftDrop.cx, leftDrop.cy, 8)
            await release(leftDrop.cx, leftDrop.cy)
            await sleep(900)
            const back = await evaluate(classNow)
            if (back.includes('pane-in-left')) pass('the return drag puts the pane back in the left zone')
            else fail('the return drag puts the pane back in the left zone', back)
          } else {
            fail('the second press reveals the left drop', JSON.stringify({ drop: leftDrop, grip: gripBack }))
          }
        } else {
          fail('the moved pane still offers a pressable grip', JSON.stringify(gripBack))
        }
      }
    }
  }
} catch (error) {
  failures.push('live-drive')
  console.error(`[verify-panes] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  // **THE APP IS STOPPED WHILE THE CDP SESSION IS STILL OPEN** (D-108/D-111): `stopApp` sends the page close on THIS session, so a
  // socket closed first leaves it nothing to send — and `child.kill()` alone SIGTERMs the npm shim while the browser keeps
  // running, which is exactly how this battery printed its verdict and hung for 7 h 37 m.
  try { stopped = await stopApp({ child, ws, cdpPort: CDP_PORT, profile: PROFILE }) } catch (error) { stopped = { ...stopped, error: String(error?.message ?? error) } }
  try { ws?.close() } catch { /* ignore */ }
}

// **THE TEARDOWN'S OWN ROW** (D-108/D-111): the measurement `stopApp` made in the `finally` above — the page close was SENT, the
// endpoint REFUSES a connection, the BROWSER pid (not the npm shim) is gone, and the shim exited. A verdict is not an exit.
const appGone = stopped.quit === 'sent' && stopped.closed === true && stopped.browserGone === true && stopped.exited === true
if (appGone) pass('PANES-EXIT-1: the battery\'s OWN app is GONE before the verdict — the page close was SENT, its endpoint REFUSES a connection, its BROWSER pid is gone and the npm shim exited (a verdict is not an exit — D-111)', JSON.stringify(stopped))
else fail('PANES-EXIT-1: the battery\'s OWN app is GONE before the verdict — the page close was SENT, its endpoint REFUSES a connection, its BROWSER pid is gone and the npm shim exited (a verdict is not an exit — D-111)', JSON.stringify(stopped))

if (failures.length > 0) {
  console.error(`\n[verify-panes] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
} else {
  console.log('\n[verify-panes] ALL CHECKS PASSED')
}

// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
