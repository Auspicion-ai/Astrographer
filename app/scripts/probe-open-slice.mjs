// scripts/probe-open-slice.mjs — COUNT the compile slice vs the emitted survivors on a document open.
//
// The runtime exposes no counters, so this uses the CDP DEBUGGER as a read-only probe: a breakpoint on
// `Supervisor.runPass2AndFlush`, right AFTER the survivor set is built, and `evaluateOnCallFrame` reads
// the flush's own values — `dirty.length` (the pass-2 dirty ids), `survivors.length` (the nodes compiled
// and emitted) and `this.unionSliceFor(survivors).length` (the nodes the compile READS: per survivor the
// ancestor chain + the subtree closure, the 0.8.0 union slice). Then it resumes. The foundation's source
// and the deployed bundle are untouched: this is a probe, not a patch.
//
//   node scripts/probe-open-slice.mjs [--row=Architecture]
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const argOf = (name, fallback) => {
  const hit = process.argv.find((arg) => arg.startsWith(`--${name}=`))
  return hit === undefined ? fallback : hit.slice(name.length + 3)
}
const ROW_TITLE = argOf('row', 'Architecture')
const RUNTIME = join(ROOT, 'runtime', 'renderer', 'renderer.js')
const MCP_PORT = 3813
const CDP_PORT = 9345

// 0-based line of the statement AFTER the survivor set is built (the union slice is computable there).
const source = readFileSync(RUNTIME, 'utf8').split('\n')
const anchorLine = source.findIndex((line) => line.includes('const pathMode = this.compileMode === "path"'))
if (anchorLine < 0) throw new Error('runPass2AndFlush anchor not found in the deployed bundle')

const PROFILE = '/tmp/opencode/probe-open-slice'
rmSync(PROFILE, { recursive: true, force: true })
mkdirSync(PROFILE, { recursive: true })
ensureProfileGrant(`${PROFILE}/provident-security.json`, GRANT)
const child = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=http', `--mcp-port=${MCP_PORT}`, `--remote-debugging-port=${CDP_PORT}`], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let ws = null
let nextId = 1
const pending = new Map()
const flushes = []
let paused = 0
let collecting = false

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

try {
  await cdp()
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); return }
    if (message.method === 'Debugger.paused') {
      paused += 1
      const frame = message.params.callFrames.find((entry) => entry.functionName === 'runPass2AndFlush') ?? message.params.callFrames[0]
      // THE CALLER CHAIN is the attribution: the flush runs inside whichever module step issued the
      // apply/mount that dirtied the nodes, so the stack above the supervisor names the step. The
      // module's client half is evaluated function source (no URL), so its frame names are the only key.
      const stack = message.params.callFrames
        .filter((entry) => !/^(runPass2AndFlush|flush|applyCommand|drain|render|apply|mount|author)$/.test(entry.functionName))
        .slice(0, 8)
        .map((entry) => `${entry.functionName || '(anonymous)'}${entry.url === '' ? '' : ` ${String(entry.url).split('/').pop()}:${entry.lineNumber}`}`)
      const read = () => send('Debugger.evaluateOnCallFrame', {
        callFrameId: frame.callFrameId,
        expression: '({ dirty: dirty.length, survivors: survivors.length, slice: this.unionSliceFor(survivors).length, nodes: this.nodes.size, at: performance.now(), dirtyIds: [...dirty].map((id) => { const n = this.nodes.get(id); if (n === undefined) return null; return (n.css && n.css.id) || (n.props && n.props.id) || n.type }), survivorIds: survivors.map((n) => (n.css && n.css.id) || (n.props && n.props.id) || n.type) })',
        returnByValue: true,
      })
      read().then((answer) => {
        if (collecting) {
          const value = answer.result?.result?.value
          if (value !== undefined) flushes.push({ ...value, stack })
        }
        send('Debugger.resume')
      })
    }
  }
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'open-slice', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`)))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  await sleep(11_000)

  await send('Debugger.enable')
  const set = await send('Debugger.setBreakpointByUrl', { urlRegex: 'runtime/renderer/renderer\\.js', lineNumber: anchorLine, columnNumber: 0 })
  if (set.result?.breakpointId === undefined) throw new Error(`breakpoint not set: ${JSON.stringify(set).slice(0, 200)}`)

  const html = (await call('provident.get_rendered_html', {})).renderedHtml
  const row = new RegExp(`<[^>]*id="corpus-nav-slot-(\\d+)"[^>]*>\\s*${ROW_TITLE}<`).exec(html)
  if (row === null) throw new Error(`no nav row titled ${ROW_TITLE}`)
  const censusBefore = (await call('provident.get_node_state', { target: { kind: 'cssId', cssId: 'app-surface' } })).census

  await evaluate('window.__astroSteps = []')
  collecting = true
  const dispatched = await call('provident.dispatch', { target: { kind: 'cssId', cssId: `corpus-nav-slot-${row[1]}` }, event: 'click' })
  await sleep(1500)
  collecting = false
  const censusAfter = (await call('provident.get_node_state', { target: { kind: 'cssId', cssId: 'app-surface' } })).census

  const steps = await evaluate('window.__astroSteps')
  const dirtied = Array.isArray(dispatched.dirtied) ? dispatched.dirtied.length : -1
  console.log(`row: corpus-nav-slot-${row[1]} (${ROW_TITLE})`)
  console.log(`dispatch dirtied (unique ids its applies reported): ${dirtied}`)
  console.log(`census: inTree ${censusBefore.inTree} -> ${censusAfter.inTree} (registered ${censusBefore.registered} -> ${censusAfter.registered})`)
  console.log(`flush count in the window: ${flushes.length} (breakpoint hits: ${paused})`)
  const stepBefore = (at) => {
    let name = '(none — a scheduled turn)'
    let delta = 0
    for (const step of steps ?? []) {
      if (step.at <= at) { name = step.name; delta = at - step.at } else break
    }
    return `${name} +${delta.toFixed(0)} ms`
  }
  const counts = new Map()
  for (const step of steps ?? []) counts.set(step.name, (counts.get(step.name) ?? 0) + 1)
  console.log(`module steps in the window: ${[...counts.entries()].map(([name, count]) => `${name} x${count}`).join(' · ')}`)
  for (const [index, flush] of flushes.entries()) {
    console.log(`flush ${index + 1} @${Math.round(flush.at)} (after ${stepBefore(flush.at)}): dirty ${flush.dirty} · survivors ${flush.survivors} · slice read ${flush.slice} · live nodes ${flush.nodes}`)
    console.log(`  callers: ${flush.stack.length === 0 ? '(no JS frames above the flush — a scheduled turn)' : flush.stack.join(' <- ')}`)
    console.log(`  dirty ids: ${flush.dirtyIds.filter((id) => id !== null).slice(0, 10).join(', ') || '(dead ids only)'}`)
    console.log(`  survivors: ${flush.survivorIds.slice(0, 10).join(', ')}`)
  }
  const totalSlice = flushes.reduce((sum, flush) => sum + flush.slice, 0)
  const totalSurvivors = flushes.reduce((sum, flush) => sum + flush.survivors, 0)
  const maxSlice = flushes.reduce((max, flush) => Math.max(max, flush.slice), 0)
  console.log(`TOTAL: survivors ${totalSurvivors} · slice reads ${totalSlice} · widest slice ${maxSlice} of ${censusAfter.inTree} live nodes`)
  await client.close()
} catch (error) {
  console.error(`[open-slice] ${error instanceof Error ? error.stack : String(error)}`)
  process.exitCode = 1
} finally {
  try { ws?.close() } catch { /* ignore */ }
  child.kill()
}
