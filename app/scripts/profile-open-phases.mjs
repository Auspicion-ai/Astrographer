// scripts/profile-open-phases.mjs — WHERE the document-open click spends its renderer time.
//
// The CPU profile alone answers "which JS frame"; the browser's own phases (style recalc, layout, paint)
// are native and land in the profiler's `(program)` bucket. This instrument combines both on ONE real
// DOM click of a nav row (the document-load path):
//   · CDP `Performance.getMetrics` deltas → ScriptDuration / RecalcStyleDuration / LayoutDuration / TaskDuration;
//   · CDP `Profiler` self time by frame → the provident-ssr render pass vs the module's own code;
//   · the wall clock of the DOM paint, sampled from the page (MutationObserver on the stage title).
//   node scripts/profile-open-phases.mjs [--row=Architecture]
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const argOf = (name, fallback) => {
  const hit = process.argv.find((arg) => arg.startsWith(`--${name}=`))
  return hit === undefined ? fallback : hit.slice(name.length + 3)
}
const ROW_TITLE = argOf('row', 'Architecture')
// The CPU profiler distorts a short render badly at a 100 µs interval, so it is OPT-IN (`--cpu`) and
// coarse when on; the phase numbers come from Performance metrics, which cost nothing.
const WITH_CPU = process.argv.includes('--cpu')
const CPU_INTERVAL = Number(argOf('cpu-interval', '500'))
const PROFILE = '/tmp/opencode/profile-open-phases'
const MCP_PORT = 3812
const CDP_PORT = 9344

rmSync(PROFILE, { recursive: true, force: true })
mkdirSync(PROFILE, { recursive: true })
ensureProfileGrant(`${PROFILE}/provident-security.json`, GRANT)
const child = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=http', `--mcp-port=${MCP_PORT}`, `--remote-debugging-port=${CDP_PORT}`], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let ws = null
let nextId = 1
const pending = new Map()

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
async function evaluate(expression) {
  const answer = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  return answer.result?.result?.value
}
const metrics = async () => {
  const answer = await send('Performance.getMetrics')
  const out = {}
  for (const row of answer.result?.metrics ?? []) out[row.name] = row.value
  return out
}
const ms = (seconds) => `${(seconds * 1000).toFixed(1)} ms`

try {
  await cdp()
  await send('Performance.enable')
  if (WITH_CPU) { await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: CPU_INTERVAL }) }
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'open-phases', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`)))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  await sleep(11_000)

  // Resolve a nav row by its visible title (the rows carry data-doc in props).
  const html = (await call('provident.get_rendered_html', {})).renderedHtml
  const row = new RegExp(`<[^>]*id="corpus-nav-slot-(\\d+)"[^>]*>\\s*${ROW_TITLE}<`).exec(html)
  if (row === null) throw new Error(`no nav row titled ${ROW_TITLE}`)
  const rowId = `corpus-nav-slot-${row[1]}`
  const before = await metrics()
  if (WITH_CPU) await send('Profiler.start')
  // ONE in-page awaited window: click, then poll the stage title every frame, and resolve after two
  // animation frames so the paint has landed. The elapsed ms is the click's DOM paint.
  // A MUTATION-OBSERVER WINDOW, not a rAF loop: an occluded window throttles requestAnimationFrame to zero,
  // and a frame-driven timer then reports nothing. The observer stamps the stage title's own mutation; the
  // wall-clock guard keeps the harness honest when the click never paints.
  const paint = await evaluate(`new Promise((resolve) => {
    const target = ${JSON.stringify(ROW_TITLE)}
    const started = performance.now()
    let settled = false
    const finish = (value) => { if (settled) return; settled = true; clearTimeout(guard); resolve(value) }
    const guard = setTimeout(() => finish(-1), 5000)
    const observer = new MutationObserver(() => {
      const title = document.getElementById('stage-title')
      if (title !== null && title.textContent === target) {
        observer.disconnect()
        setTimeout(() => finish(performance.now() - started), 0)
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, characterData: true })
    document.getElementById('${rowId}').click()
  })`)
  const after = await metrics()
  const profile = WITH_CPU ? await send('Profiler.stop') : null

  console.log(`row: ${rowId} (${ROW_TITLE})`)
  console.log(`DOM paint (in-page, click → the stage title's mutation): ${paint.toFixed(1)} ms`)
  console.log('--- browser phases (deltas) ---')
  for (const key of ['ScriptDuration', 'RecalcStyleDuration', 'LayoutDuration', 'TaskDuration']) {
    console.log(`${key}: ${ms((after[key] ?? 0) - (before[key] ?? 0))}`)
  }
  const task = (after.TaskDuration ?? 0) - (before.TaskDuration ?? 0)
  const script = (after.ScriptDuration ?? 0) - (before.ScriptDuration ?? 0)
  const style = (after.RecalcStyleDuration ?? 0) - (before.RecalcStyleDuration ?? 0)
  const layout = (after.LayoutDuration ?? 0) - (before.LayoutDuration ?? 0)
  console.log(`paint/composite (task minus script/style/layout): ${ms(task - script - style - layout)}`)
  console.log(`nodes: ${after.Nodes - before.Nodes} · layout count: ${after.LayoutCount - before.LayoutCount} · style recalcs: ${after.RecalcStyleCount - before.RecalcStyleCount}`)

  if (profile === null) {
    console.log('--- JS frames --- (none: run with --cpu for the frame ranking; the profiler inflates a short render)')
    await client.close()
  } else {
  const { nodes, samples, timeDeltas } = profile.result.profile
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const self = new Map()
  for (let index = 0; index < samples.length; index += 1) {
    const node = byId.get(samples[index])
    if (!node) continue
    const frame = node.callFrame
    const key = `${frame.functionName || '(anonymous)'} @ ${String(frame.url || '').replace(`file://${ROOT}/`, '')}:${frame.lineNumber}`
    self.set(key, (self.get(key) ?? 0) + Math.max(0, timeDeltas[index] ?? 0))
  }
  const total = [...self.values()].reduce((sum, value) => sum + value, 0)
  console.log(`--- JS self time (sampled ${Math.round(total / 1000)} ms) ---`)
  for (const [key, micros] of [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 16)) {
    console.log(`${(micros / 1000).toFixed(1)} ms  ${key}`)
  }
  const buckets = { 'v8 program/native': 0, idle: 0, gc: 0, 'provident-ssr runtime': 0, 'module + other': 0 }
  for (const [key, micros] of self) {
    if (key.startsWith('(program)')) buckets['v8 program/native'] += micros
    else if (key.startsWith('(idle)')) buckets.idle += micros
    else if (key.startsWith('(garbage collector)')) buckets.gc += micros
    else if (key.includes('runtime/renderer/renderer.js')) buckets['provident-ssr runtime'] += micros
    else buckets['module + other'] += micros
  }
  console.log('--- JS buckets ---')
  for (const [name, micros] of Object.entries(buckets)) console.log(`${(micros / 1000).toFixed(1)} ms  ${name}`)
  await client.close()
  }
} catch (error) {
  console.error(`[open-phases] ${error instanceof Error ? error.stack : String(error)}`)
  process.exitCode = 1
} finally {
  try { ws?.close() } catch { /* ignore */ }
  child.kill()
}
