// scripts/verify-panes-live.mjs — the LIVE pane/zone check the node suite cannot see.
//
// The MCP suite proves the graph and the store; it cannot prove that a person's press reaches the
// foundation's pane chrome. This drives real pointer input over CDP against the assembled app and
// asserts the two gestures RCA-11/12 recorded as structurally unassertable in node:
//   · the zone strip drag widens the left zone;
//   · the pane grip drag moves pane-corpus-doc-nav into the right zone (and back).  [U7b: the tree is the CORPUS module's
//     pane now — the shell's `pane-doc-nav` retired with its pane, so the drag names the owner's id, the same gesture.]
// and, since `provident-electron@0.4.3` (D-609), the MID-GESTURE geometry of the zone preview on three of the four strips
// (`PANES-ZR-0` the left strip, `PANES-ZR-1` the right strip, `PANES-ZR-2` the bottom strip) — the readings the release's
// own defect is visible from and the settled boxes are not.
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

// **THE BUTTON STATE IS DECLARED, NOT IMPLIED.** A synthesized `mouseMoved` without `buttons` reaches the page with
// `event.buttons === 0` while `event.button === 0` — the shape of a HOVER, not of a drag — and a gesture handler that checks
// the buttons bitmask aborts after the first move (measured 2026-12-22: the same 60 px strip drag committed +60 px on one run
// and +3 px on the next, with the preview and the commit both stopping early). Every event below therefore carries the
// bitmask the real device carries: 1 while the button is held, 0 at the release.
async function press(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
}
async function move(x, y, steps = 8) {
  const from = lastPoint
  for (let step = 1; step <= steps; step += 1) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x + ((x - from.x) * step) / steps, y: from.y + ((y - from.y) * step) / steps, button: 'left', buttons: 1 })
    await sleep(30)
  }
  lastPoint = { x, y }
}
async function release(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 })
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

    // ---- PANES-ZR-0..2: THE ZONE PREVIEW'S **MID-GESTURE** GEOMETRY (`provident-electron@0.4.3`, D-609) ----------------
    // **WHY A MID-GESTURE READING.** Every row this battery had before — and the row above — reads the boxes AFTER the
    // release, i.e. after `commitZones` re-ran the plan. `0.4.2`'s preview wrote ONE member, the zone's own `width`/`height`,
    // while the delivery pins the remainder at `flex: 0 0 <measured>px` (CH-254, read on this app: stage `0 0 742px`,
    // arrangement `0 0 456px`, arrangement `min-height: 240px`), so on the RIGHT/BOTTOM strips — the ones that stand on their
    // zone's main-START edge — a size write grew the box OFF-WINDOW, flexbox took the delta from the OPPOSITE zone (their
    // `flex-shrink` defaults to 1), the strip did not follow the pointer, and the release gave the remainder its new basis so
    // the strip SNAPPED to where the pointer had been. All three of those are properties of the GESTURE and are invisible
    // after it: the settled boxes agree in both releases. `0.4.3` moves the remainder by the same delta, so the three rows
    // below hold mid-gesture.
    // **`PANES-ZR-0` IS THE STRIP THE RELEASE RECORD CALLS CORRECT, AND IT IS THE SAME DEFECT.** `CH-341` narrows the report to
    // "only right sidebar and bottom zones, top/left function correctly — likely a positioning bug", and on the SETTLED boxes
    // that is true. Read MID-GESTURE on `0.4.2`, the left strip is one lag behind the right one and nothing more: a 40 px drag
    // moved the zone 12 px (pointer 40), the strip 12 px, the stage 0 px, and the OPPOSITE (right) zone −12 px — the same
    // remainder arithmetic, on the edge the pointer forgives. So the rows below measure ONE mechanism on all three strips
    // rather than "the fixed axis" and "the broken axis"; `0.4.3`'s assertion is the same in all three, and the release's own
    // "top/left function correctly" is a statement about the strip's lag, not about the boxes.
    // **THE INSTRUMENT'S OWN CONTROL IS THE ROW ABOVE** — "the zone strip drag resizes the zone" (120 → 180, exact, green on
    // BOTH releases): a real CDP drag reaches the strip and commits, so a red `ZR-n` is the preview and not a dead press.
    const zoneGeom = () => evaluate(`(() => {
      const b = (id) => { const el = document.getElementById(id); if (el === null) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cx: Math.round(r.x + r.width / 2), cy: Math.round(r.y + r.height / 2) } }
      return {
        left: b('left'), right: b('right'), top: b('top'), bottom: b('bottom'), stage: b('stage'), arrangement: b('arrangement'),
        stripLeft: b('zone-left-vertical'), stripRight: b('zone-right-vertical'), stripBottom: b('zone-bottom-horizontal'),
      }
    })()`)
    // THE OPERATOR'S OWN SIZE, read through the record before the row borrows it — and written back after.
    const standingZoneSize = async (id) => {
      const held = await evaluate(`(async () => { const r = await window.provident.view.read(); return r && Array.isArray(r.zones) ? r.zones.map((z) => ({ id: z.id, size: z.size })) : null })()`)
      const row = Array.isArray(held) ? held.find((z) => z !== null && z.id === id) : null
      return row === null || row === undefined ? null : row.size
    }
    const restoreZone = async (id, size) => {
      if (size === null) return 'no-standing-size'
      const answer = await evaluate(`(async () => { try { return JSON.stringify(await window.provident.view.commitZones(${JSON.stringify(id)}, { size: ${size} })) } catch (error) { return 'threw: ' + String(error) } })()`)
      await sleep(600)
      return answer
    }
    // ONE GESTURE, THREE READINGS: press the strip's centre, move the pointer `delta` px along `axis` in `steps` real CDP
    // moves, read the geometry while the PREVIEW (not the delivery) is what the boxes show, then release and read again.
    // `stripKey` is the GEOMETRY key (`stripLeft`/`stripRight`/`stripBottom`), not the strip's DOM id.
    const zoneGesture = async (stripKey, axis, delta, steps = 6) => {
      const before = await zoneGeom()
      const strip = before === null ? null : before[stripKey]
      if (strip === null || strip === undefined || strip.w <= 0 || strip.h <= 0) return { before, strip: strip ?? null, from: null, to: null, mid: null, after: null }
      const from = { x: strip.cx, y: strip.cy }
      const to = axis === 'x' ? { x: from.x + delta, y: from.y } : { x: from.x, y: from.y + delta }
      lastPoint = from
      await press(from.x, from.y)
      await move(to.x, to.y, steps)
      // **A BOUNDED WAIT, NOT ONE SAMPLE.** The preview is written synchronously in the pointermove handler, so the first read is
      // normally already the pointer's — but a renderer whose main thread is busy (a delivery in flight, a loaded box) would red
      // the row on a PAINT that is merely late. The wait ends the moment the strip is on the pointer, and the claim stays
      // MID-GESTURE either way because the button is STILL DOWN until the release below.
      let mid = await zoneGeom()
      for (let attempt = 0; attempt < 12; attempt += 1) {
        const held = mid === null ? null : mid[stripKey]
        if (near(axis === 'x' ? held?.cx : held?.cy, axis === 'x' ? to.x : to.y, 4)) break
        await sleep(100)
        mid = await zoneGeom()
      }
      await release(to.x, to.y)
      await sleep(700)
      const after = await zoneGeom()
      return { before, strip, from, to, mid, after }
    }
    const near = (a, b, tolerance) => typeof a === 'number' && typeof b === 'number' && Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance

    // THE LEFT STRIP (the case the release record calls "correct"): dragged 40 px RIGHT it must track the pointer, give the
    // STAGE the same 40 and leave the opposite (right) zone standing. `0.4.2` measured: strip +12 of 40, stage ±0,
    // right −12, then a release that jumps the strip to the pointer.
    const zr0Standing = await standingZoneSize('left')
    const zr0 = await zoneGesture('stripLeft', 'x', 40)
    const zr0Ok = zr0.mid !== null && zr0.after !== null
      && near(zr0.mid.stripLeft.cx, zr0.to.x, 4)
      && near(zr0.before.stage.w - zr0.mid.stage.w, 40, 4)
      && near(zr0.before.right.w, zr0.mid.right.w, 2)
      && near(zr0.after.stripLeft.cx, zr0.mid.stripLeft.cx, 4)
    const zr0Restore = await restoreZone('left', zr0Standing)
    if (zr0Ok) pass('PANES-ZR-0 (D-609, the LEFT strip — the case `CH-341` calls "top/left function correctly"): the strip tracks the pointer MID-GESTURE, the STAGE gives the same 40 px, the OPPOSITE (right) zone stands and the release moves nothing. On `0.4.2` this strip was the SAME defect one lag behind (strip +12 of 40, stage ±0, opposite −12), which is what "correct" looked like from the settled boxes', `${JSON.stringify({ pointer: zr0.to?.x ?? null, stripMid: zr0.mid?.stripLeft?.cx ?? null, stage: zr0.before?.stage?.w ?? null, stageMid: zr0.mid?.stage?.w ?? null, opposite: [zr0.before?.right?.w ?? null, zr0.mid?.right?.w ?? null], after: zr0.after?.stripLeft?.cx ?? null, restore: zr0Restore })}`)
    else fail('PANES-ZR-0 (D-609, the LEFT strip): the strip must track the pointer MID-GESTURE while the STAGE gives the 40 and the OPPOSITE zone stands — the release record calls this axis correct because the strip\'s lag hides the pinned remainder', JSON.stringify({ to: zr0.to, before: zr0.before, mid: zr0.mid, after: zr0.after, restore: zr0Restore }))

    // THE DEFECT, x AXIS: the RIGHT strip dragged 40 px LEFT is the pointer's own act on the edge the size change moves.
    // `0.4.2`: the strip stays at x 890 while the pointer sits at 850, the stage stays 742, the LEFT zone gives 40 (120 → 80).
    // `0.4.3`: the strip follows to the pointer, the stage gives 40, the left zone stands, the release moves nothing.
    const zr1Standing = await standingZoneSize('right')
    const zr1 = await zoneGesture('stripRight', 'x', -40)
    const zr1Ok = zr1.mid !== null && zr1.after !== null
      && near(zr1.mid.stripRight.cx, zr1.to.x, 4)
      && near(zr1.before.stage.w - zr1.mid.stage.w, 40, 4)
      && near(zr1.before.left.w, zr1.mid.left.w, 2)
      && near(zr1.after.stripRight.cx, zr1.mid.stripRight.cx, 4)
    const zr1Restore = await restoreZone('right', zr1Standing)
    if (zr1Ok) pass('PANES-ZR-1 (D-609, the RIGHT strip — the report\'s own case): the strip FOLLOWS the pointer MID-GESTURE, the STAGE gives the same 40 px, and the OPPOSITE zone does not shrink — and the release moves nothing (no snap), read while the preview and not the delivery is what the boxes show', `${JSON.stringify({ pointer: zr1.to?.x ?? null, stripMid: zr1.mid?.stripRight?.cx ?? null, stage: [zr1.before?.stage?.w ?? null, zr1.mid?.stage?.w ?? null], opposite: [zr1.before?.left?.w ?? null, zr1.mid?.left?.w ?? null], after: zr1.after?.stripRight?.cx ?? null, restore: zr1Restore })}`)
    else fail('PANES-ZR-1 (D-609, the RIGHT strip — the report\'s own case): the strip must FOLLOW the pointer MID-GESTURE while the STAGE gives the same 40 px and the OPPOSITE zone stands — on `0.4.2` the strip lags, the stage is pinned and the left zone shrinks', JSON.stringify({ to: zr1.to, before: zr1.before, mid: zr1.mid, after: zr1.after, restore: zr1Restore }))

    // THE DEFECT, y AXIS: the BOTTOM strip dragged 40 px UP. The arrangement's height and its `min-height` are both READ, so the
    // precondition the upstream record states for this row (a screen tall enough that the arrangement is NOT at its floor) is
    // measured here rather than assumed, and printed beside the verdict.
    // THE ARRANGEMENT'S FLOOR IS **READ OFF THE ELEMENT**, not copied from the plan (RCA-6's drift class: a foundation constant
    // typed into a row is a stale claim waiting to happen). `0.4.3` renders `min-height: 240px`; the row states what it reads.
    const zr2Floor = await evaluate(`(() => { const el = document.getElementById('arrangement'); if (el === null) return null; const px = Number.parseFloat(String(getComputedStyle(el).minHeight)); return Number.isFinite(px) ? px : null })()`)
    const zr2Standing = await standingZoneSize('bottom')
    const zr2 = await zoneGesture('stripBottom', 'y', -40)
    const zr2Headroom = zr2.before === null || zr2Floor === null ? null : zr2.before.arrangement.h - zr2Floor
    const zr2Ok = zr2.mid !== null && zr2.after !== null && zr2Headroom !== null && zr2Headroom >= 40
      && near(zr2.mid.stripBottom.cy, zr2.to.y, 4)
      && near(zr2.before.arrangement.h - zr2.mid.arrangement.h, 40, 4)
      && near(zr2.before.top.h, zr2.mid.top.h, 2)
      && near(zr2.after.stripBottom.cy, zr2.mid.stripBottom.cy, 4)
    const zr2Restore = await restoreZone('bottom', zr2Standing)
    if (zr2Ok) pass('PANES-ZR-2 (D-609, the BOTTOM strip, y axis): with the arrangement ABOVE its 240 px floor by ≥ 40 px (measured, printed), the strip FOLLOWS the pointer MID-GESTURE, the ARRANGEMENT gives the same 40 px, the opposite (top) zone stands and the release moves nothing', `${JSON.stringify({ pointer: zr2.to?.y ?? null, stripMid: zr2.mid?.stripBottom?.cy ?? null, floor: zr2Floor, headroom: zr2Headroom, arrangement: [zr2.before?.arrangement?.h ?? null, zr2.mid?.arrangement?.h ?? null], opposite: [zr2.before?.top?.h ?? null, zr2.mid?.top?.h ?? null], after: zr2.after?.stripBottom?.cy ?? null, restore: zr2Restore })}`)
    else fail('PANES-ZR-2 (D-609, the BOTTOM strip, y axis): with the arrangement above its 240 px floor by ≥ 40 px, the strip must FOLLOW the pointer MID-GESTURE while the ARRANGEMENT gives the 40 and the opposite zone stands — on `0.4.2` the strip does not move at all and the top zone gives', JSON.stringify({ to: zr2.to, headroom: zr2Headroom, before: zr2.before, mid: zr2.mid, after: zr2.after, restore: zr2Restore }))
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
