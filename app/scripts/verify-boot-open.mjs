// scripts/verify-boot-open.mjs — D-77's LIVE battery: the boot open is re-armed by the RECORD'S READ, not by a poll budget.
//
// LAYER (RCA-12): the ASSEMBLED app, measured through CDP (the assembled DOM) + MCP (the store). The module-half rows are
// `scripts/verify-boot-open-unit.mjs`; the two U7a boot rows that first showed this defect are `verify-rich-caret.mjs`.
//
// WHY IT EXISTS. `verify:rich` writes its `workspace` record as soon as the realm data port accepts a write, so its boot row
// measures whatever the port's readiness window happened to be (D-61: 4.3-6.5 s and worse). With the shell's boot open
// keyed to a WALL-CLOCK BUDGET, a record that lands late is simply never opened, and the row reads `pageDisplay:none` with
// no way to tell which gate lost it. This battery drives the two cases the budget silently lost, each on its OWN fresh
// boot (one instance at a time):
//
//   · BOOT A — THE LATE RECORD (~7 s after the app is up): no persisted record at boot, then the record is written. The
//     document must open on `stage-doc` in a BOUNDED time. This is the D-70 scenario, deliberately late.
//   · BOOT B — THE RECORD AFTER THE BOOT CONCLUDED: the boot's own conclusion is observed through the app's log (the
//     give-up arm must be NAMED, never silent), and THEN the record is written. A concluded assessment is revived by the
//     read that delivers the record, so the document still opens.
//
// Every wait is POLLED (D-61's rule), never a fixed sleep: the readiness the row needs is the app's, not the harness's.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders, exitWithVerdict } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const CAPS = declareCapabilities('verify-boot-open', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS

const GRANT = ['read', 'dispatch', 'data', 'module', 'code']
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))
const short = (value, size = 240) => JSON.stringify(value ?? null).slice(0, size)

let evaluates = 0

/** ONE fresh boot of the deployed app, driven over HTTP MCP with the assembled DOM read over CDP. The caller MUST shut it
 *  down (`stop()`), so only one instance ever stands. */
async function bootApp(label, { mcpPort, cdpPort, profile }) {
  rmSync(profile, { recursive: true, force: true })
  mkdirSync(profile, { recursive: true })
  // **THE PROFILE IS CREATED WITH THE 0.2.0 BEARER** (FR-24 C6): a tokenless HTTP connection is `guest` — the stage reads
  // pass (`get_rendered_html` is guest-readable, so the precondition row below still speaks) while `provident.data.write`
  // is not published at all, which is how this battery red after the bump. The token is minted per run, written WHERE THE
  // PROFILE IS CREATED (the foundation imports this file once) and kept in this process's env only.
  ensureProfileGrant(`${profile}/provident-security.json`, GRANT, perRunToken())
  const startedAt = Date.now()
  const child = guardChild(spawn(electronBinary(), [
    ROOT,
    `--provident-user-data=${profile}`,
    '--app-namespace=rag',
    '--mcp-transport=http',
    `--mcp-port=${mcpPort}`,
    `--remote-debugging-port=${cdpPort}`,
  ], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))

  const logs = []
  let ws = null
  let nextId = 1
  const pending = new Map()
  for (let attempt = 0; attempt < 200 && ws === null; attempt += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json()
      const page = list.find((target) => target.type === 'page')
      if (page !== undefined) ws = new WebSocket(page.webSocketDebuggerUrl)
    } catch { /* the debugger is not up yet */ }
    if (ws === null) await sleep(250)
  }
  if (ws === null) throw new Error(`${label}: no CDP page`)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); return }
    if (message.method === 'Runtime.consoleAPICalled') {
      const text = (message.params.args ?? []).map((arg) => arg.value ?? arg.description ?? '').join(' ')
      logs.push({ at: Date.now() - startedAt, text })
    }
  }
  const send = (method, params = {}) => {
    const id = nextId
    nextId += 1
    return new Promise((resolve) => { pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })) })
  }
  await send('Runtime.enable')
  const evaluate = async (expression) => { evaluates += 1; return (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value }

  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'boot-open', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${mcpPort}/mcp`), { requestInit: { headers: authHeaders() } }))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)

  // THE DOCUMENT PAGE THE OPERATOR SEES (U7a: the stage module's `stage-doc`) — page-scoped, because a composition can
  // leave a stale copy of an authored id in the DOM (D-504's rule).
  const pageState = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const title = page ? page.querySelector('[id="stage-shell-title"]') : null
    const box = page ? page.getBoundingClientRect() : null
    return {
      pageInDom: page !== null,
      pageDisplay: page ? getComputedStyle(page).display : null,
      pageHeight: box ? Math.round(box.height) : null,
      title: title ? String(title.textContent || '').trim() : null,
    }
  })()`)
  const writeRecord = async (record) => {
    let answer = { status: 'not-attempted' }
    let attempts = 0
    const deadline = Date.now() + 60_000
    while (Date.now() < deadline) {
      attempts += 1
      answer = await call('provident.data.write', { path: ['workspace'], value: record, tier: 'file' })
      if (answer?.status === 'committed') break
      await sleep(400)
    }
    return { answer, attempts, at: Date.now() - startedAt }
  }
  const waitOpen = async (title, timeoutMs) => {
    const deadline = Date.now() + timeoutMs
    let held = null
    while (Date.now() < deadline) {
      held = await pageState()
      if (held?.title === title && held?.pageDisplay !== 'none' && (held?.pageHeight ?? 0) > 0) return held
      await sleep(250)
    }
    return held
  }
  const stop = async () => {
    try { await client.close() } catch { /* already gone */ }
    try { ws?.close() } catch { /* ignore */ }
    try { child.kill() } catch { /* already gone */ }
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 10_000)
      child.once('exit', () => { clearTimeout(timer); resolve() })
    })
  }
  return { label, startedAt, pageState, writeRecord, waitOpen, stop, logs, call,
    shellLogs: (pattern) => logs.filter((row) => pattern.test(row.text)) }
}

try {
  // ---- BOOT A: THE LATE RECORD (~7 s after the app is up) ---------------------------------------------------------
  const bootA = await bootApp('boot A', { mcpPort: 3823, cdpPort: 9355, profile: '/tmp/opencode/verify-boot-open-a' })
  try {
    console.log(`[verify-boot-open] boot A: MCP answering after ${Date.now() - bootA.startedAt} ms (fresh profile, no persisted record)`)
    // THE APP IS UP AND HAS NOTHING OPEN: the landing stands and the record has not been written yet.
    const before = await bootA.pageState()
    check('D-77 live: on a fresh boot with no persisted record nothing is open on the stage (the precondition)',
      before?.pageDisplay === 'none' || before?.pageDisplay === null,
      short(before))
    // THE RECORD IS WRITTEN LATE ON PURPOSE: ~7 s after the app answered, i.e. past every window the earlier rows relied on.
    const lateAt = bootA.startedAt + 7_000
    while (Date.now() < lateAt) await sleep(100)
    const written = await bootA.writeRecord({ topK: 10, defaultDocumentId: 'workflow', stageMode: 'markdown' })
    console.log(`[verify-boot-open] boot A: record written at ${written.at} ms (${written.attempts} attempt(s), ${String(written.answer?.status)})`)
    check('D-77 live: the late workspace record commits', written.answer?.status === 'committed', short(written.answer))
    const opened = await bootA.waitOpen('Workflow', 15_000)
    check('D-77 live: a workspace record written ~7 s after boot OPENS its document on stage-doc (bounded wait)',
      opened?.title === 'Workflow' && opened?.pageDisplay !== 'none' && (opened?.pageHeight ?? 0) > 0,
      short({ state: opened, at: Date.now() - bootA.startedAt }))
    const openLogs = bootA.shellLogs(/boot-open/)
    const gaveUpAt = openLogs.findIndex((row) => /gave up/.test(row.text))
    const openedAt = openLogs.findIndex((row) => /boot-open opening workflow/.test(row.text))
    check('D-77 live: the boot CONCLUDED with nothing to open, and the LATE record then opened its document (a conclusion is revivable)',
      gaveUpAt >= 0 && openedAt > gaveUpAt,
      short(openLogs.map((row) => `${row.at}ms ${row.text}`)))
  } finally {
    await bootA.stop()
  }

  // ---- BOOT B: THE RECORD AFTER THE BOOT CONCLUDED -----------------------------------------------------------------
  const bootB = await bootApp('boot B', { mcpPort: 3824, cdpPort: 9356, profile: '/tmp/opencode/verify-boot-open-b' })
  try {
    console.log(`[verify-boot-open] boot B: MCP answering after ${Date.now() - bootB.startedAt} ms (fresh profile, no persisted record)`)
    // THE BOOT'S OWN CONCLUSION IS WAITED FOR, NOT ASSUMED (the give-up arm must be NAMED, never silent). The wait is
    // bounded well past any budget the slow path may keep, so a silent conclusion is a failing row, not a slow pass.
    let concluded = null
    for (let attempt = 0; attempt < 160 && concluded === null; attempt += 1) {
      concluded = bootB.shellLogs(/boot-open/).find((row) => /gave up/.test(row.text)) ?? null
      if (concluded === null) await sleep(250)
    }
    check('D-77 live: a boot with no persisted record CONCLUDES deterministically and names the reason in its log',
      concluded !== null && /gave up/.test(concluded.text),
      short(concluded ?? bootB.shellLogs(/boot-open/).map((row) => `${row.at}ms ${row.text}`)))
    const beforeB = await bootB.pageState()
    check('D-77 live: nothing opened on that concluded boot', beforeB?.pageDisplay === 'none' || beforeB?.pageDisplay === null, short(beforeB))
    const writtenB = await bootB.writeRecord({ topK: 10, defaultDocumentId: 'workflow', stageMode: 'markdown' })
    console.log(`[verify-boot-open] boot B: record written at ${writtenB.at} ms (${writtenB.attempts} attempt(s), ${String(writtenB.answer?.status)})`)
    check('D-77 live: the post-conclusion record commits', writtenB.answer?.status === 'committed', short(writtenB.answer))
    const openedB = await bootB.waitOpen('Workflow', 15_000)
    check('D-77 live: a record that lands AFTER the boot concluded still opens its document on stage-doc',
      openedB?.title === 'Workflow' && openedB?.pageDisplay !== 'none' && (openedB?.pageHeight ?? 0) > 0,
      short({ state: openedB, at: Date.now() - bootB.startedAt }))
  } finally {
    await bootB.stop()
  }

  const violation = capabilityViolation('verify-boot-open', { evaluates })
  check('the battery exercised its declared DOM capability (CDP evaluates > 0)', violation === null, String(violation ?? ''))
} catch (error) {
  fail('verify-boot-open threw', String(error instanceof Error ? error.stack : error).slice(0, 600))
}

if (failures.length > 0) {
  console.error(`\n[verify-boot-open] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-boot-open] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
