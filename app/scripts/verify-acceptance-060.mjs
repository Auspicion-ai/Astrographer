// scripts/verify-acceptance-060.mjs — **THE `provident-electron@0.6.0` ACCEPTANCE LEGS THIS APP CAN DRIVE**, each with a
// verdict, on the ASSEMBLED app (the app this script itself spawns; `RCA-12`: every reading below is APP-level, never
// envelope).
//
// WHAT THESE ROWS ARE. `app/foundation-requests/FR-29-authored-handler-event-visibility.md` §8.3 and
// `FR-31-capability-rotation-trigger.md` §8.4 wrote their acceptance rows as **published readings of the shipped bundle** and
// said so: *"No row below was executed."* This leg is the run, for the rows this app can reach:
//
//   · **FR-29 A4** — a VALUE-BEARING authored def still receives its value as `args[0]` and the host appends the frozen event
//     view LAST. The subject is the stage's SOURCE arm: `editor-md-source`, a real `<textarea>`, authored at
//     `app/modules/provident-stage/index.ts:663-676` with the def `{name:'editor-md-source-set', event:'input'}` and its body
//     at `app/modules/provident-editor-markdown/index.ts:1038` (`function (context, value)`). The row's two halves are read
//     SEPARATELY, because they are two different claims:
//        (A4.1) the body GOT THE VALUE — a real CDP text input into the textarea reaches the module and the MARKDOWN MODEL
//               becomes exactly what was typed (the body's only source of that text is `args[0]`);
//        (A4.2) the LAST argument carried `type` — the host's own `extra` array is read AT THE DISPATCH, from the live call
//               frame (a CDP breakpoint on `handleDomEvent`'s dispatch line, `runtime/renderer/renderer.js:8945`), never
//               inferred from the effect.
//     A4.1 alone is satisfiable by a value-only host; A4.2 is the half that proves the APPEND (the thing FR-29 §3's R1 asked
//     for and `0.6.0` resolved the "append" way). A row that printed only A4.1 would be a weaker row than the filing's.
//
//   · **FR-29 A1 / A5** — NOT driven: both rows name an AUTHORED def that observes `event.key` / THROWS, and this app authors
//     no `keydown` def on any surface (the markdown module's key handling is a RAW listener, the workaround
//     `FR-29` §6 records). Authoring one is a module change; this leg changes no module. They are printed as PARK with their
//     trigger, never as a pass.
//
//   · **FR-31 B1/B2/B3** — the TRIGGER is driven on the LIVE app and its ANSWER is recorded: `capability` on the
//     `provident:services:capability` channel with `action:'rotate-capability-key'` (the exact call the panel's
//     `auth-admin-cap-rotate-<index>` body makes, `renderer.js:22323`). On THIS app the answer is a refusal, and the rows are
//     PARKED with the trigger named: no service of this app declares `auth:'host-capability'`, so main has no capability
//     runtime to rotate (`RUNTIMES` is populated only for capability-mode clients, `main.mjs:41171-41186`) and no ring kid is
//     in any request's path. B1's measurement is *"the bridge's frame log"* — the consumer half of the unimplemented
//     `docs/specs/unit-service-bridge-capability.md` unit, which this app has not built. A park is never a pass.
//
// LAYER, stated per row in the log: **APP / assembled** (the app boots, the page paints, a real CDP gesture types into the
// rendered textarea, the call frame is read in the renderer process).
//
// USAGE   node scripts/verify-acceptance-060.mjs
// EXIT    0 = every DRIVEN row passed and every undrivable row printed its PARK reason; 1 = a driven row failed, or the leg
//         could not run (a driver failure is a FAIL here, because the row it names is this leg's whole subject).
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders, stopApp, exitWithVerdict } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const CAPS = declareCapabilities('verify-acceptance-060', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS

const GRANT = ['read', 'dispatch', 'data', 'module', 'code']
const PROFILE = '/tmp/opencode/verify-acceptance-060'
const MCP_PORT = 3831
const CDP_PORT = 9361
const LEG_BOUND_MS = 420_000

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const parked = []
const pass = (label, detail = '') => console.log(`  PASS  ${label}${detail === '' ? '' : ` — ${detail}`}`)
const fail = (label, detail = '') => { failures.push(label); console.log(`  FAIL  ${label}${detail === '' ? '' : ` — ${detail}`}`) }
const park = (label, detail) => { parked.push(label); console.log(`  PARK  ${label} — ${detail}`) }
const check = (label, ok, detail = '') => { if (ok) pass(label, detail); else fail(label, detail); return ok }
const LAYER = 'APP / assembled'

console.log(`[acceptance-060] layer: ${LAYER} · profile ${PROFILE} · ports mcp ${MCP_PORT} / cdp ${CDP_PORT}`)
console.log('[acceptance-060] the two rows under test were READINGS in their filings (FR-29 §8.3 "No row below was executed"; FR-31 §8.4 "now drivable, not run") — this leg is the run of the part this app can reach')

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

// THE WATCHDOG: a leg that wedges is a leg with a verdict (`D-111`'s lesson, applied to this script's own bound).
const watchdog = setTimeout(() => {
  console.log(`  FAIL  the leg finished inside its bound (${LEG_BOUND_MS} ms) — the run is abandoned and the app is killed`)
  fail('the leg finished inside its bound')
  void stopApp({ child, cdpPort: CDP_PORT, profile: PROFILE }).finally(() => exitWithVerdict(failures))
}, LEG_BOUND_MS)

let ws = null
let nextId = 1
const pending = new Map()
const scripts = []
let pausedFrame = null
let breakpointId = null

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
    if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); return }
    if (message.method === 'Debugger.scriptParsed') scripts.push({ scriptId: message.params.scriptId, url: message.params.url })
    if (message.method === 'Debugger.paused') pausedFrame = message.params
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
  while (Date.now() < deadline && last !== true) { await sleep(250); last = await predicate() }
  if (last !== true) console.log(`[acceptance-060] '${label}' did not settle inside ${timeoutMs} ms`)
  return last === true
}

/** A REAL CDP press on a rendered element (centre of its box), with the hit-test recorded so an off-target coordinate is
 *  visible instead of silent. Returns the record or null when the element is not on the page. */
async function press(id) {
  const box = await evaluate(`(() => {
    // PAGE-SCOPED FIRST (D-504's rule): a composition can leave a stale copy of an authored id in the DOM and
    // getElementById answers the FIRST one — the operator's page is #stage-doc.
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
  await sleep(450)
  return box
}

let client = null
try {
  await connectCdp()
  await send('Emulation.setFocusEmulationEnabled', { enabled: true })

  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  client = new Client({ name: 'acceptance-060', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`), { requestInit: { headers: authHeaders() } }))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)

  // ── THE SEED: the persisted workspace record, POLLED (`D-61`: realm readiness lags app readiness) ────────────────────────
  const bootAt = Date.now()
  let wrote = { status: 'not-attempted' }
  while (Date.now() - bootAt < 90_000) {
    wrote = await call('provident.data.write', { path: ['workspace'], value: { topK: 10, defaultDocumentId: 'home', stageMode: 'markdown' }, tier: 'file' })
    if (wrote?.status === 'committed') break
    await sleep(400)
  }
  console.log(`[acceptance-060] realm data ready after ${Date.now() - bootAt} ms (last status ${String(wrote?.status ?? 'none')})`)

  // ── OPEN A MARKDOWN DOCUMENT ON THE STAGE, BY A REAL PRESS ON THE DOCUMENTS PANE ROW ─────────────────────────────────────
  const rowId = await (async () => {
    let found = null
    await waitFor('the documents pane rows', async () => {
      found = await evaluate(`(() => {
        const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
        const hit = rows.find((row) => String(row.textContent || '').trim() === 'Home')
        return hit ? hit.id : null
      })()`)
      return found !== null
    }, 90_000)
    return found
  })()
  const openedRow = rowId === null ? null : await press(rowId)
  const openSettled = await waitFor('the Home document on the stage', async () => {
    return await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const surface = page ? page.querySelector('[id="editor-md-surface"]') : null
      return !!(page && surface && getComputedStyle(surface).display === 'block' && String(surface.textContent || '').length > 100)
    })()`)
  }, 60_000)
  check('the sequence has an arm to type into: a markdown document stands on the stage (a REAL press on the Documents pane row opened it)',
    openedRow !== null && openedRow.onTarget === true && openSettled === true,
    JSON.stringify({ row: rowId, press: openedRow, settled: openSettled }).slice(0, 320))

  // ── THE SOURCE ARM: the AUTHORED toggle press, then the textarea the def is authored on ─────────────────────────────────
  const toggled = await press('stage-surface-toggle')
  const sourceArm = await waitFor('the source arm', async () => {
    return await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const src = page ? page.querySelector('[id="editor-md-source"]') : document.getElementById('editor-md-source')
      return !!(src && getComputedStyle(src).display === 'block' && src.getBoundingClientRect().height > 10)
    })()`)
  }, 30_000)
  check('the stage stands on its SOURCE arm (the authored `editor-md-source` textarea, the value-bearing control this row is about)',
    toggled !== null && toggled.onTarget === true && sourceArm === true,
    JSON.stringify({ toggle: toggled, settled: sourceArm }).slice(0, 320))

  // ══ FR-29 A4 ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  const before = await evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const src = page ? page.querySelector('[id="editor-md-source"]') : document.getElementById('editor-md-source')
    if (!src) return null
    const r = src.getBoundingClientRect()
    return { value: String(src.value), length: String(src.value).length, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
  })()`)
  const typed = 'A4-VALUE-OK'
  const textareaPress = await press('editor-md-source')
  await evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const src = page ? page.querySelector('[id="editor-md-source"]') : document.getElementById('editor-md-source')
    if (!src) return false
    if (typeof src.focus === 'function') src.focus()
    const end = String(src.value).length
    if (typeof src.setSelectionRange === 'function') src.setSelectionRange(end, end)
    return true
  })()`)
  await sleep(150)

  // THE BREAKPOINT: the host's own dispatch line. `handleDomEvent` is `runtime/renderer/renderer.js:8938`, the `extra` pushes
  // are `:8943-8944` and the dispatch is `:8945`. Pausing ON the dispatch line puts `extra` in scope as the array the body is
  // about to be called with — the only place the append order is a fact rather than an inference. It is set AFTER the press,
  // so no gesture but the typed input can reach it.
  await send('Debugger.enable')
  const breakpoint = await send('Debugger.setBreakpointByUrl', { lineNumber: 8944, urlRegex: 'renderer\\.js$' })
  breakpointId = breakpoint.breakpointId
  console.log(`[acceptance-060] breakpoint on the host dispatch line: id ${String(breakpointId)} at ${JSON.stringify(breakpoint.locations ?? [])} (renderer.js:8945, 1-based) — scripts seen: ${JSON.stringify(scripts.filter((row) => /renderer\.js$/.test(row.url)).slice(0, 3))}`)

  // **THE INPUT IS FIRED AND NOT AWAITED** (`2026-12-24`, measured): a breakpoint on the dispatch line PAUSES the renderer
  // inside the input event's own dispatch, and `Input.insertText`'s reply then waits on that pause — an awaited call would
  // wedge the leg exactly at the row it is measuring. The pause is the confirmation the input landed.
  send('Input.insertText', { text: typed }).catch(() => undefined)

  // THE PAUSE: the call frame's own `extra`, read where it stands.
  const pausedInTime = await waitFor('the host dispatch pause', async () => pausedFrame !== null, 20_000)
  let capture = null
  if (pausedInTime && pausedFrame !== null) {
    console.log(`[acceptance-060] the pause's call frames: ${JSON.stringify((pausedFrame.callFrames ?? []).map((row) => String(row.functionName)).slice(0, 6))} (reason ${String(pausedFrame.reason ?? '')})`)
    const frame = (pausedFrame.callFrames ?? []).find((row) => /handleDomEvent/.test(String(row.functionName))) ?? (pausedFrame.callFrames ?? [])[0]
    const read = await send('Debugger.evaluateOnCallFrame', {
      callFrameId: frame.callFrameId,
      returnByValue: true,
      expression: `JSON.stringify({
        frameFunction: ${JSON.stringify(String(frame.functionName))},
        eventName: (typeof eventName === 'undefined') ? null : eventName,
        argCount: (typeof extra === 'undefined') ? null : extra.length,
        args: (typeof extra === 'undefined') ? null : extra.map(function (a) { return (a === null || typeof a !== 'object') ? a : { __view: true, type: a.type, key: a.key === undefined ? null : a.key, code: a.code === undefined ? null : a.code, isComposing: a.isComposing, isTrusted: a.isTrusted, hasPreventDefault: typeof a.preventDefault === 'function', value: a.value === undefined ? null : a.value, keys: Object.keys(a).sort() } }),
        domValue: (typeof domEvent === 'undefined' || !domEvent || !domEvent.target || !('value' in domEvent.target)) ? null : String(domEvent.target.value),
        domType: (typeof domEvent === 'undefined' || !domEvent) ? null : domEvent.type
      })`,
    })
    capture = read.result?.value ?? null
    await send('Debugger.removeBreakpoint', { breakpointId }).catch(() => undefined)
    breakpointId = null
    await send('Debugger.resume').catch(() => undefined)
  } else if (breakpointId !== null) {
    await send('Debugger.removeBreakpoint', { breakpointId }).catch(() => undefined)
    await send('Debugger.resume').catch(() => undefined)
    breakpointId = null
  }
  await send('Debugger.disable').catch(() => undefined)
  await sleep(400)

  const parsedCapture = capture === null ? null : JSON.parse(capture)
  console.log(`[acceptance-060] the live call frame at the host dispatch: ${JSON.stringify(parsedCapture).slice(0, 900)}`)
  const after = await evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const src = page ? page.querySelector('[id="editor-md-source"]') : document.getElementById('editor-md-source')
    return src ? { value: String(src.value), length: String(src.value).length } : null
  })()`)
  const modelSettled = await waitFor('the markdown model to take the typed value', async () => {
    const read = await call('module:provident-editor-markdown.editor_read', { documentId: 'home' })
    return String(read?.text ?? '') === String(after?.value ?? '<none>')
  }, 20_000)
  const modelAfter = await call('module:provident-editor-markdown.editor_read', { documentId: 'home' })
  const record = await call('module:astrographer-corpus.rag_get_document', { documentId: 'home' })

  // A4.1 — THE BODY GOT THE VALUE. The body's `typeof value !== 'string'` guard takes the DOM branch, so a host that put the
  // VIEW at index 0 would have applied the rendered innerHTML instead of the typed text: the model matching the textarea is
  // what makes "args[0] is the value" a measurement rather than a code reading.
  check('FR-29 A4.1 — a VALUE-BEARING authored def still receives its value as args[0]: a REAL CDP text input into the authored `editor-md-source` textarea reaches the body, and the MARKDOWN MODEL is exactly the textarea\'s value (never the view\'s innerHTML)',
    textareaPress !== null && textareaPress.onTarget === true
      && before !== null && String(after?.value ?? '').length === Number(before.length) + typed.length
      && String(after?.value ?? '').endsWith(typed)
      && String(modelAfter?.text ?? '<none>') === String(after?.value ?? '<none>')
      && String(record?.document?.body ?? '').includes(typed),
    JSON.stringify({ press: textareaPress, before: before?.length ?? null, after: after?.length ?? null, typed, model: String(modelAfter?.text ?? '').length, modelSettled, recordBody: String(record?.document?.body ?? '').length }).slice(0, 400))

  // A4.2 — THE LAST ARGUMENT CARRIED `type`. Three facts, all from the live `extra`: the array has two members, `args[0]` is
  // the DOM value the host itself read, and the LAST member is the frozen view with `type:'input'`.
  const args = parsedCapture?.args ?? null
  const last = Array.isArray(args) && args.length > 0 ? args[args.length - 1] : null
  check('FR-29 A4.2 — the host APPENDS the frozen event view LAST: the live `extra` carries the value at args[0] and the view at the last index with `type:"input"` (a `preventDefault` member present, the view an object with no DOM node)',
    Array.isArray(args) && args.length === 2
      && typeof args[0] === 'string' && args[0] === parsedCapture?.domValue && args[0].endsWith(typed)
      && last !== null && last.__view === true && last.type === 'input' && last.hasPreventDefault === true
      && last.keys.includes('isComposing') && !last.keys.includes('target'),
    JSON.stringify({ argCount: parsedCapture?.argCount ?? null, first: typeof args?.[0] === 'string' ? args[0].slice(-24) : args?.[0] ?? null, last: last, domType: parsedCapture?.domType ?? null }).slice(0, 500))

  // ── THE ROWS THIS APP CANNOT REACH: PARKED WITH THEIR TRIGGER, NEVER A PASS ─────────────────────────────────────────────
  park('FR-29 A1 — an AUTHORED `keydown` def whose body reads `event.key`, with `preventDefault()` cancelling the browser default',
    '⟨DISCHARGED `2026-12-24` — THE TRIGGER LANDED, and this leg still does not drive it: the DR-8 unit authored the pair on the stage surface, so A1 is RUN — GREEN as `A1.1` + `A1.2` of `app/scripts/verify-live-syntax-gate.mjs` (APP/assembled). The as-filed reason is kept below.⟩ NO SUCH DEF EXISTS IN THIS APP: `grep -rn "keydown" app/modules` answers two RAW `addEventListener` sites and no authored def (`provident-editor-markdown/index.ts:870`, the workaround FR-29 §6 records; `provident-graph-view/index.ts:1294`). Authoring a def is a module change and this leg changes no module. TRIGGER: the owed DR-8 authored def pair lands on the stage surface (`docs/pending.md` LIVE-SYNTAX-COMPOSITION-GATE, TRIGGER MET `2026-12-24`) — then A1 is a press away on the same page this leg already stands on.')
  park('FR-29 A5 — a body that throws does not kill the listener (a second event still reaches it)',
    '⟨DISCHARGED `2026-12-24` — the same pair gives A5 a body to throw inside: A5 is RUN — GREEN in `app/scripts/verify-live-syntax-gate.mjs` (`window.getSelection` injected to throw for ONE press). The as-filed reason is kept below.⟩ NO AUTHORED BODY IN THIS APP CAN BE MADE TO THROW FROM THE OPERATOR SURFACE: the stage\'s defs route to module actions whose only failure arm is a NAMED REFUSAL (`editor-md-source-set` returns `{status:"refused",reason:"value-required"}`, `index.ts:1039`), never a throw. Making one throw is a module change. TRIGGER: the same owed authored def pair (a def authored with a body this repo owns) — the containment is then readable as "the second event dispatches".')

  // ══ FR-31 — THE TRIGGER, DRIVEN; THE ROWS, PARKED WITH THE REASON MEASURED ═══════════════════════════════════════════════
  const status = await evaluate(`window.provident.services.status().then((rows) => JSON.stringify(rows))`)
  const rows = JSON.parse(status)
  const capabilityRows = rows.filter((row) => row.capability !== undefined)
  const controlsOnPage = await evaluate(`document.querySelectorAll('[id^="auth-admin-cap-rotate-"]').length`)
  console.log(`[acceptance-060] FR-31: services.status() = ${JSON.stringify(rows).slice(0, 700)}`)
  console.log(`[acceptance-060] FR-31: rows carrying a capability record: ${capabilityRows.length}; \`auth-admin-cap-rotate-*\` controls on the page: ${controlsOnPage}`)

  // THE PANEL DOOR, opened the way the operator opens it (the bridge member the authored `auth-admin-open` body calls), then
  // re-read: if a capability row existed, its control would be authored here.
  const opened = await evaluate(`(async () => {
    try { await window.provident.auth.openAdmin() } catch (error) { return 'openAdmin threw: ' + String(error && error.message || error) }
    await new Promise((done) => setTimeout(done, 1200))
    const host = document.getElementById('auth-admin-host')
    return JSON.stringify({ host: host !== null, open: host ? host.getAttribute('data-open') : null, rotate: document.querySelectorAll('[id^="auth-admin-cap-rotate-"]').length, capRows: document.querySelectorAll('[id^="auth-admin-cap-provision-"]').length, text: host ? String(host.textContent || '').slice(0, 240) : null })
  })()`)
  console.log(`[acceptance-060] FR-31: the admin panel after openAdmin: ${String(opened).slice(0, 700)}`)

  // THE TRIGGER ITSELF — the exact IPC call the panel member's body makes (`renderer.js:22320-22328`), so the ANSWER is the
  // host's, not a reading of it.
  const rotated = await evaluate(`window.provident.services.capability({ service: 'gnosis', action: 'rotate-capability-key' }).then((answer) => JSON.stringify(answer)).catch((error) => JSON.stringify({ threw: String(error && error.message || error) }))`)
  console.log(`[acceptance-060] FR-31: rotate-capability-key on 'gnosis' answers: ${String(rotated).slice(0, 500)}`)
  const rotatedAnswer = JSON.parse(rotated)

  check('FR-31 B0 (the trigger exists and ANSWERS on this app): `capability({action:"rotate-capability-key"})` reaches the host\'s handler and is answered — the release\'s new member is present and refused, not missing',
    rotatedAnswer !== null && typeof rotatedAnswer === 'object' && typeof rotatedAnswer.status === 'string' && rotatedAnswer.status === 'refused'
      && rotatedAnswer.reason === 'capability-control-unavailable',
    JSON.stringify({ answer: rotatedAnswer, capabilityRows: capabilityRows.length, controlsOnPage }).slice(0, 400))

  park('FR-31 B1 — the next capability-carrying request verifies under the NEW kid after a rotation',
    `NOT DRIVABLE ON THIS APP, and the reason is measured above: \`rotate-capability-key\` answers ${JSON.stringify(rotatedAnswer)}. No service of this app declares \`auth:'host-capability'\` (the gnosis declaration is a DIRECT SPAWN with a \`capture\` credential, \`app/modules/astrographer-gnosis/index.ts:3132-3170\`), so main has no capability runtime (\`RUNTIMES\` is populated only for capability-mode clients, main.mjs:41171-41186), no ring exists, and NO REQUEST OF OUR ENGINE PATH CARRIES A KID AT ALL — B1's measurement is the bridge's frame log, and this app has no bridge. TRIGGER: the production bridge unit (\`docs/specs/unit-service-bridge-capability.md\`) declares capability mode + a control channel; then B1 is the first two kid readings of that bridge's log.`)
  park('FR-31 B2 — the OLD kid is refused after its `retireKey` ack (the retire is host-scheduled at REVOCATION_RETENTION_MS = 330 000 ms)',
    'NOT DRIVABLE FOR THE SAME MEASURED REASON as B1 (no capability runtime, no ring, no frame log) — and the row carries a SECOND constraint even once it is: the retire is scheduled 330 000 ms after the provision (main.mjs:41349-41355, `REVOCATION_RETENTION_MS`), so the row\'s two answers are separated by that window. A leg that waited on it would need a bound ABOVE 330 s plus the retire ack; this leg\'s whole bound is 420 s and it would be spent on one row. TRIGGER: the bridge exists (B1\'s trigger) — then B2 is driven with a bound > 330 s and the ack recorded, or parked with "the window outlasted the bound" and the window named.')
  park('FR-31 B3 — a session that NEVER rotates sees no change (kid constant across N ≥ 2 spawns, no overlapKey/retireKey, one provisionKey per spawn)',
    'NOT DRIVABLE FOR THE SAME MEASURED REASON: there is no kid to census — the app\'s engine path authenticates with the captured transport token (`capture:{from:"stdout"}`), not a ring-signed capability, so "the kid in every token is constant" has no token to read. TRIGGER: the same bridge unit; B3 is then a kid census over two boots of the bridge.')

  // ── THE CLOSING ROWS: the capability declaration and the teardown ──────────────────────────────────────────────────────
  const violated = capabilityViolation('verify-acceptance-060', { evaluates })
  if (violated !== null) fail('the capability declaration holds', violated)
} catch (error) {
  fail('the leg ran to completion', String(error?.message ?? error))
} finally {
  clearTimeout(watchdog)
  try { if (client !== null) await client.close() } catch { /* the app owns the exit */ }
  const report = await stopApp({ child, ws, cdpPort: CDP_PORT, profile: PROFILE })
  console.log(`[acceptance-060] teardown: ${JSON.stringify(report)}`)
  if (report.closed !== true || report.browserGone !== true) fail('the app is gone after the leg (the endpoint refuses and the browser pid is dead)', JSON.stringify(report))
  else pass('the app is gone after the leg (the endpoint refuses and the browser pid is dead)', JSON.stringify(report))
}

if (parked.length > 0) console.log(`[acceptance-060] PARKED (not passes, each with its trigger): ${parked.length} — ${parked.join(' · ')}`)
if (failures.length > 0) {
  console.log(`[acceptance-060] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  exitWithVerdict(failures)
}
console.log(`[acceptance-060] ALL DRIVEN ROWS PASSED (${parked.length} parked with its trigger)`)
exitWithVerdict(failures)
