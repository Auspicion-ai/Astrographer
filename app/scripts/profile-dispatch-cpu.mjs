// scripts/profile-dispatch-cpu.mjs — CPU-profile the FIRST dispatch after boot and aggregate self time by
// frame. The answer to "what part of the resolution costs ~800 ms": the runtime's full first render.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild } from '/var/home/rarasey/Projects/Provident-Demo/scripts/lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const profile = '/tmp/opencode/profile-dispatch-cpu'
rmSync(profile, { recursive: true, force: true })
mkdirSync(profile, { recursive: true })
ensureProfileGrant(profile + '/provident-security.json', GRANT)
const child = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${profile}`, '--app-namespace=rag', '--mcp-transport=http', '--mcp-port=3811', '--remote-debugging-port=9343'], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws = null
let nextId = 1
const pending = new Map()

async function cdp() {
  for (let i = 0; i < 120; i += 1) {
    try {
      const list = await (await fetch('http://127.0.0.1:9343/json')).json()
      const page = list.find((t) => t.type === 'page')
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

try {
  await cdp()
  await send('Profiler.enable')
  await send('Profiler.setSamplingInterval', { interval: 100 })
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'dispatch-cpu', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:3811/mcp')))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  await sleep(11_000)
  const html = (await call('provident.get_rendered_html', {})).renderedHtml
  const row = /<[^>]*id="corpus-nav-slot-(\d+)"[^>]*>\s*Architecture[^<]*</.exec(html)
  await send('Profiler.start')
  const t0 = Date.now()
  await call('provident.dispatch', { target: { kind: 'cssId', cssId: `corpus-nav-slot-${row[1]}` }, event: 'click' })
  console.log('dispatch ms', Date.now() - t0)
  const answer = await send('Profiler.stop')
  const { nodes, samples, timeDeltas } = answer.result.profile
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const self = new Map()
  // timeDeltas[i] is the gap before samples[i]; attribute it to samples[i]'s frame.
  for (let i = 0; i < samples.length; i += 1) {
    const node = byId.get(samples[i])
    if (!node) continue
    const frame = node.callFrame
    const key = `${frame.functionName || '(anonymous)'} @ ${String(frame.url || '').replace('file:///var/home/rarasey/Projects/Provident-Demo/', '')}:${frame.lineNumber}`
    self.set(key, (self.get(key) ?? 0) + Math.max(0, timeDeltas[i] ?? 0))
  }
  const total = [...self.values()].reduce((sum, value) => sum + value, 0)
  console.log('sampled total ms', Math.round(total / 1000))
  for (const [key, micros] of [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18)) {
    console.log(`${(micros / 1000).toFixed(1)} ms  ${key}`)
  }
  // THE BUCKETS: program/idle/GC are V8's own; a frame in the deployed runtime bundle is the
  // provident-ssr render pass; every other named frame is the module's own client code.
  const buckets = { 'v8 program': 0, idle: 0, gc: 0, 'provident-ssr runtime': 0, 'module + other': 0 }
  for (const [key, micros] of self) {
    if (key.startsWith('(program)')) buckets['v8 program'] += micros
    else if (key.startsWith('(idle)')) buckets.idle += micros
    else if (key.startsWith('(garbage collector)')) buckets.gc += micros
    else if (key.includes('runtime/renderer/renderer.js')) buckets['provident-ssr runtime'] += micros
    else buckets['module + other'] += micros
  }
  console.log('--- buckets ---')
  for (const [name, micros] of Object.entries(buckets)) console.log(`${(micros / 1000).toFixed(1)} ms  ${name}`)
  await client.close()
} catch (error) {
  console.error(`[dispatch-cpu] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { ws?.close() } catch { /* ignore */ }
  child.kill()
}
