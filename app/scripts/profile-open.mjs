// scripts/profile-open.mjs — the document-open profiler: a real dispatch → stage title, with the app's
// own open-profile timings (get / paint / session-write / tab-focus). Run it while investigating an
// interaction delay; it launches its own profile and instance, so the demo is untouched.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild } from '/var/home/rarasey/Projects/Provident-Demo/scripts/lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const profile = '/tmp/opencode/profile-openprof'
rmSync(profile, { recursive: true, force: true })
mkdirSync(profile, { recursive: true })
ensureProfileGrant(profile + '/provident-security.json', GRANT)
const child = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${profile}`, '--app-namespace=rag', '--mcp-transport=http', '--mcp-port=3809', '--remote-debugging-port=9341'], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws = null
let nextId = 1
const pending = new Map()
const logs = []

async function cdp() {
  for (let i = 0; i < 120; i += 1) {
    try {
      const list = await (await fetch('http://127.0.0.1:9341/json')).json()
      const page = list.find((t) => t.type === 'page')
      if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
    } catch { /* not up */ }
    await sleep(250)
  }
  if (!ws) throw new Error('no CDP page')
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); return }
    if (message.method === 'Runtime.consoleAPICalled') {
      const text = (message.params.args ?? []).map((a) => a.value ?? a.description ?? '').join(' ')
      if (text.includes('open-profile')) logs.push(`${Date.now() - t0}ms ${text}`)
    }
  }
}
function send(method, params = {}) {
  const id = nextId
  nextId += 1
  return new Promise((resolve) => { pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })) })
}

let t0 = Date.now()
try {
  await cdp()
  await send('Runtime.enable')
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'open-profile', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:3809/mcp')))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  const view = async () => (await call('provident.get_rendered_html', {})).renderedHtml
  await sleep(10_000)
  let html = await view()
  const row = /<[^>]*id="corpus-nav-slot-(\d+)"[^>]*>\s*Architecture[^<]*</.exec(html)
  if (row === null) throw new Error('no Architecture row')
  t0 = Date.now()
  await call('provident.dispatch', { target: { kind: 'cssId', cssId: `corpus-nav-slot-${row[1]}` }, event: 'click' })
  let painted = 0
  for (let attempt = 0; attempt < 200; attempt += 1) {
    html = await view()
    if (/id="stage-title"[^>]*>\s*Architecture\s*</.test(html)) { painted = Date.now() - t0; break }
    await sleep(25)
  }
  console.log('stage title painted after', painted, 'ms')
  await sleep(1500)
  console.log(logs.join('\n'))
  await client.close()
} catch (error) {
  console.error(`[open-profile] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { ws?.close() } catch { /* ignore */ }
  child.kill()
}
