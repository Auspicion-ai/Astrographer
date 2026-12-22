import { tmpdir } from 'node:os'
// scripts/gnosis-bridge.mjs — the consumer-side bridge to the Gnosis engine.
//
// Gnosis is a pure backend: its server requires a transport token that it prints ONCE on a framed
// stdout line before the bind, and a module's declared `ctx.service` has no header position. This
// bridge is the consumer's transport host: it spawns the engine, reads the token frame, injects the
// Bearer header, and re-serves the routes the replica uses on a loopback port the manifest can
// declare. With `--no-stub` it leaves the engine without an embedding provider (state Unavailable,
// queries answer `engine_unavailable`); by default it also serves a deterministic Ollama-compatible
// embedding stub so the engine boots READY and the query surface answers.
//
//   node scripts/gnosis-bridge.mjs [--port=3788] [--engine-port=3789] [--no-stub]
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ENGINE_COPY_BIN, ENGINE_REPO, ENGINE_REPO_BIN } from './lib.mjs'
import { batchAdmission } from './bridge-admission.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// **BOTH SPELLINGS ARE READ** (`--name=value` AND `--name value`; doc-review fix, this pass): the documented production override
// writes `--port 3788 --store gnosis-engine-store.json`, and a reader that accepted only the `=` form IGNORED both — the port fell
// back to its default (which happened to be right) and the store fell back to a FRESH temp directory, so the persistence the same
// comment promises never happened. A flag with no value (`--stub`) is a boolean and is not read here.
const argOf = (name, fallback) => {
  const hit = process.argv.find((arg) => arg.startsWith(`--${name}=`))
  if (hit !== undefined) return hit.slice(name.length + 3)
  const at = process.argv.indexOf(`--${name}`)
  if (at >= 0 && at + 1 < process.argv.length && !process.argv[at + 1].startsWith('--')) return process.argv[at + 1]
  return fallback
}
const PROXY_PORT = Number(argOf('port', '3788'))
// **`--engine-port=auto`** (D-25's lifecycle adoption): the HOST allocates no port for us in the fixed-port arrangement, so a
// second bridge on the same machine must not fight over 3789. `auto` asks the OS for a free loopback port; the default stays
// 3789 for the batteries that assert the port they named.
const ENGINE_PORT_ARG = argOf('engine-port', '3789')
// The engine REFUSES `--port 0` (measured: it prints its token, writes nothing more and exits), so `auto` allocates a free
// loopback port HERE and hands the child a real number — the same one-shot listen/close the host's own allocator uses.
async function allocatedPort() {
  const probe = createServer()
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(0, '127.0.0.1', resolve) })
  const address = probe.address()
  const held = typeof address === 'object' && address !== null ? address.port : 0
  await new Promise((resolve) => probe.close(resolve))
  if (held === 0) throw new Error('no port allocated')
  return held
}
const ENGINE_PORT = ENGINE_PORT_ARG === 'auto' ? await allocatedPort() : Number(ENGINE_PORT_ARG)
const STUB_PORT = Number(argOf('stub-port', '11435'))
// EMBEDDING PROVIDER (2026-12-14): a LOCAL Ollama serving a real embedding model (`embeddinggemma-2:270m`) is preferred when
// it answers — that is what makes the engine's vector/hybrid modes usable and their traces reachable. `--stub` forces the
// deterministic stub (offline CI), `--no-stub` leaves the engine without a provider.
const OLLAMA_URL = process.env.PROVIDENT_OLLAMA_URL ?? 'http://127.0.0.1:11434'
const OLLAMA_MODEL = process.env.PROVIDENT_OLLAMA_MODEL ?? 'embeddinggemma-2:270m'
async function ollamaReady() {
  try {
    const answer = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500) })
    if (!answer.ok) return false
    const body = await answer.json()
    return Array.isArray(body.models) && body.models.some((model) => model.name === OLLAMA_MODEL)
  } catch { return false }
}
const EMBEDDINGS = (process.env.PROVIDENT_EMBEDDINGS ?? '').toLowerCase()
const FORCED_STUB = process.argv.includes('--stub') || EMBEDDINGS === 'stub'
const NO_PROVIDER = process.argv.includes('--no-stub')
// D-43: the M2 engine performs a PROVIDER CALL BEFORE printing its transport token, so a real provider makes the handshake
// depend on that call's duration (no token at 15 s; a 5 s bound answers a false width mismatch). The stub is the default until
// the engine emits the token first; `PROVIDENT_EMBEDDINGS=ollama` opts in deliberately.
const USE_OLLAMA = !FORCED_STUB && !NO_PROVIDER && EMBEDDINGS === 'ollama' && (await ollamaReady())
const USE_STUB = !NO_PROVIDER && !USE_OLLAMA
// THE ENGINE BINARY: the flag/env override wins; then the LOCAL COPY's build (scripts/sync-engine.mjs); then the engine
// tree's ALREADY-BUILT binary, read-only (this project never builds inside the engine repo).
const ENGINE_BIN = resolve(argOf('engine', process.env.PROVIDENT_ENGINE_BIN ?? (existsSync(ENGINE_COPY_BIN) ? ENGINE_COPY_BIN : ENGINE_REPO_BIN)))
const FRAME = 'gnosis-server: transport token: '
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// **`--store=<path>`: THE STORE THE ENGINE KEEPS.** Relative paths resolve against the bridge's cwd (the host's lifecycle `cwd`
// is `userData`, so `--store gnosis-engine-store.json` lands inside the app's own profile and SURVIVES a quit). Absent, the
// fresh-store-per-run rule below stands — which is what the batteries want.
const STORE_ARG = argOf('store', '')

if (!existsSync(ENGINE_BIN)) {
  console.error(`[gnosis-bridge] no engine binary at ${ENGINE_BIN} — run "node scripts/sync-engine.mjs" (its build lands in ${ENGINE_COPY_BIN}), or build the read-only checkout ${ENGINE_REPO} ("cargo build --bin gnosis-server")`)
  process.exit(1)
}

/** A deterministic 16-dim embedding: same text, same vector; different text, different vector. */
function embed(text) {
  const vector = new Array(16).fill(0)
  const source = String(text ?? '')
  for (let index = 0; index < source.length; index += 1) {
    const code = source.charCodeAt(index)
    vector[(index + code) % vector.length] += ((code % 17) - 8) / 8
  }
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1
  return vector.map((value) => value / norm)
}

const stubServer = USE_STUB
  ? createServer((request, response) => {
      if (request.method === 'GET' && request.url === '/api/tags') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ models: [{ name: 'stub-embed', model: 'stub-embed' }] }))
        return
      }
      if (request.method === 'POST' && request.url === '/api/embed') {
        let body = ''
        request.on('data', (chunk) => { body += chunk })
        request.on('end', () => {
          let input = ''
          try { input = String(JSON.parse(body).input ?? '') } catch { /* the deterministic vector of '' */ }
          response.writeHead(200, { 'content-type': 'application/json' })
          response.end(JSON.stringify({ embeddings: [embed(input)] }))
        })
        return
      }
      response.writeHead(404, { 'content-type': 'application/json' })
      response.end('{"error":"not found"}')
    })
  : null

let token = null
let engine = null
let proxy = null

// **THE BOUND PORT, READ FROM THE ENGINE'S OWN STDOUT LINE.** With `--engine-port=auto` the child binds port 0 and prints
// `listening on http://127.0.0.1:<port>`; the readiness probe and the proxy target use THAT port. With a named port the line is
// still honoured (it is the same sentence) and the named port is the fallback.
let enginePort = ENGINE_PORT
async function waitForEngine() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const answer = await fetch(`http://127.0.0.1:${enginePort}/engine/status`)
      if (answer.ok) return true
    } catch { /* not bound yet */ }
    await sleep(250)
  }
  return false
}

async function main() {
  watchHost()
  if (stubServer !== null) {
    // **A LOST PORT MUST NOT ORPHAN THE CHILD** (adversarial finding): an `EADDRINUSE` here used to throw out of `main`, and
    // the catch at the bottom called `shutdown` — but a failed LISTEN that emits `error` with no listener crashes the process
    // WITHOUT that catch. Both servers therefore answer their own errors through the same inverse, so the engine spawned a
    // few lines later (or already spawned) is reaped rather than left with no parent.
    stubServer.on('error', (error) => {
      console.error(`[gnosis-bridge] the embedding stub could not bind ${String(STUB_PORT)}: ${String(error?.message ?? error)}`)
      shutdown(1)
    })
    await new Promise((resolve) => stubServer.listen(STUB_PORT, '127.0.0.1', resolve))
  }
  const env = { ...process.env }
  if (USE_STUB) {
    env.GNOSIS_SERVER_OLLAMA_URL = `http://127.0.0.1:${STUB_PORT}`
    env.GNOSIS_SERVER_OLLAMA_MODEL = 'stub-embed'
  }
  if (USE_OLLAMA) {
    env.GNOSIS_SERVER_OLLAMA_URL = OLLAMA_URL
    env.GNOSIS_SERVER_OLLAMA_MODEL = OLLAMA_MODEL
    // THE BOOT PROBE IS BOUNDED (D-43, measured 2026-12-14): with a provider configured the engine performs a provider call
    // BEFORE printing its transport token, and the default provider timeout outlasts any handshake window — the bridge then
    // reads no token and reports "the engine did not bind". A bounded timeout keeps the handshake immediate.
    env.GNOSIS_SERVER_OLLAMA_TIMEOUT_MS = process.env.GNOSIS_SERVER_OLLAMA_TIMEOUT_MS ?? '15000'
  }
  // A FRESH ENGINE STORE PER BRIDGE unless one is handed in (2026-12-14): the store persists its vectors, and vectors
  // embedded by a DIFFERENT provider (the 16-dim stub) make a real-model query a dimension mismatch — the engine then answers
  // `embedding_unavailable`, which reads as a provider failure. One store per bridge run keeps the provider and the vectors
  // in step; `PROVIDENT_ENGINE_STORE` reuses a path deliberately (a persistence probe).
  // **`PROVIDENT_ENGINE_STORE` IS THE CONSUMER'S NAME FOR THE SAME KNOB, AND IT USED TO BE DOCUMENTED AND UNREAD** (found by this
  // unit's live battery: the sentence above promised it and the code only checked the engine's own variable, so a caller passing
  // it got a fresh random store anyway — the exact class D-95/D-96/D-97 name). The alias wins when the engine's own name is absent.
  if (env.GNOSIS_SERVER_STORE_PATH === undefined && typeof process.env.PROVIDENT_ENGINE_STORE === 'string' && process.env.PROVIDENT_ENGINE_STORE !== '') {
    env.GNOSIS_SERVER_STORE_PATH = process.env.PROVIDENT_ENGINE_STORE
  }
  if (env.GNOSIS_SERVER_STORE_PATH === undefined) {
    const storeDir = mkdtempSync(join(tmpdir(), 'gnosis-store-'))
    env.GNOSIS_SERVER_STORE_PATH = join(storeDir, 'store.json')
  }
  if (STORE_ARG !== '') env.GNOSIS_SERVER_STORE_PATH = resolve(STORE_ARG)
  engine = spawn(ENGINE_BIN, ['--port', String(ENGINE_PORT)], { env, stdio: ['ignore', 'pipe', 'pipe'] })
  // **THE ENGINE'S PID IS NAMED** (E): the host supervises THIS process; the engine is its child, and a proof that the app's
  // quit stopped the engine needs the child's pid in the host's bounded log ring, not a guess from outside.
  console.log(`[gnosis-bridge] engine pid ${String(engine.pid)} (port ${String(ENGINE_PORT)}${ENGINE_PORT_ARG === 'auto' ? ', allocated' : ''})`)
  engine.stdout.setEncoding('utf8')
  let held = ''
  engine.stdout.on('data', (chunk) => {
    held += chunk
    let newline = held.indexOf('\n')
    while (newline >= 0) {
      const line = held.slice(0, newline)
      held = held.slice(newline + 1)
      if (line.startsWith(FRAME)) token = line.slice(FRAME.length).trim()
      // THE BOUND PORT, when the engine names it (the child binds and prints `listening on http://127.0.0.1:<port>`).
      const bound = /listening on http:\/\/127\.0\.0\.1:(\d+)/.exec(line)
      if (bound !== null) enginePort = Number(bound[1])
      newline = held.indexOf('\n')
    }
  })
  engine.stderr.on('data', (chunk) => process.stderr.write(`[gnosis] ${String(chunk).trimEnd()}\n`))
  engine.on('exit', (code) => {
    console.error(`[gnosis-bridge] engine exited (${code ?? 'signal'})`)
    shutdown(code ?? 1)
  })

  const ready = await waitForEngine()
  if (!ready || token === null) {
    console.error('[gnosis-bridge] the engine did not bind (or printed no token frame)')
    shutdown(1)
    return
  }

  proxy = createServer((request, response) => {
    if (request.method === 'GET' && request.url === '/bridge/health') {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ status: 'ready', enginePort: ENGINE_PORT, stub: USE_STUB }))
      return
    }
    const path = String(request.url ?? '')
    // **THE FACT LIFECYCLE (ER2)**: ER-02's `POST /graph/facts/:fact_key/update` and `.../delete`. The match is EXACT on the
    // SHAPE — one path segment (the fact key), then `update` or `delete` — because a bare `/graph/facts` PREFIX would
    // over-admit: the engine also serves `/graph/facts/merge` (a different contract row — it merges EXISTING keys — which
    // nothing in this deployment consumes), and any deeper or sibling path would ride a prefix too. A prefix on the fact
    // surface would also make the host, not the engine, decide which fact action is legal.
    const FACT_ACTION = /^\/graph\/facts\/[^/]+\/(?:update|delete)$/
    // **THE BATCH ROUTE (`SPEC-batched-commit` §1.1, unit `batch-preview-1`): `POST /batch` is route 34, and a module's
    // declared `ctx.service` cannot add a path of its own — so the transport host forwards it. EXACT MATCH on purpose: a
    // PREFIX (`startsWith('/batch')`) would wave through `/batches`, `/batch/`, `/batch?…` and any sibling the engine may
    // serve later, and the host would then be deciding which paths are legal instead of naming the one route it forwards.
    // The live battery's negative controls measure exactly that (`verify-gnosis-live.mjs`).
    const allowed = path === '/engine/status' || path.startsWith('/rag/query') ||
      path.startsWith('/rag/stream') ||
      path === '/batch' ||
      path === '/documents' || path.startsWith('/documents/') ||
      path === '/wikis' || path.startsWith('/wikis/') ||
      // **THE GRAPH WRITE (E1c)**: ER-01W's `POST /graph/facts` is the ONE fact write the engine serves, and a module's
      // declared `ctx.service` has no way to add a path of its own — the transport host forwards it. The match is EXACT on
      // purpose: `/graph/facts/merge` is a DIFFERENT contract row (it merges EXISTING keys), and nothing this app consumes
      // calls it, so a prefix here would forward a route no module of this deployment has declared.
      path === '/graph/facts' ||
      // **ER2's TWO EXACT ACTION PATHS** (see FACT_ACTION above).
      FACT_ACTION.test(path)
    if (!allowed) {
      response.writeHead(404, { 'content-type': 'application/json' })
      response.end('{"code":"bridge_path_refused","message":"the bridge forwards /engine/status, /rag/query, /rag/stream, /batch, /documents, /wikis, /graph/facts and the exact fact action paths /graph/facts/<fact_key>/{update,delete}"}')
      return
    }
    // **THE BODY IS DECODED AS UTF-8 BY THE STREAM, NOT BY ACCUMULATING BUFFERS** (adversarial pass): `body += chunk` on a
    // Buffer decodes EACH CHUNK independently, so a multi-byte character straddling the 64 KiB boundary becomes U+FFFD in both
    // the admission's parse and the forwarded body — and the commit arm is this app's highest-volume request. `setEncoding`
    // makes Node hold the partial sequence until the next chunk arrives.
    let body = ''
    request.setEncoding('utf8')
    request.on('data', (chunk) => { body += chunk })
    request.on('end', async () => {
      // **THE `/batch` ADMISSION (`SPEC-batched-commit` §10.3's second leg, §13 AS BUILT).** The module refuses `approveFact`
      // outside its policy locally, but a loopback client can bypass the module and speak to this proxy directly — and the
      // wire's `dryRun` DEFAULT is `false`, i.e. a COMMIT. So the transport enforces the deployment's own rule: a `/batch`
      // body must be a PREVIEW (`payload.dryRun === true`) unless the deployment opted in with
      // `PROVIDENT_ALLOW_BATCH_COMMIT=1` AND the body carries an EXPLICIT `dryRun:false`. The decision is ONE pure function
      // (`scripts/bridge-admission.mjs`) so it is measurable engine-free as well as here; the method check (405) comes first
      // on every deployment, and the commit refusal NAMES the env in its sentence.
      if (path === '/batch') {
        const admission = batchAdmission({ env: process.env, method: request.method, body })
        if (admission.allow !== true) {
          response.writeHead(admission.status, { 'content-type': 'application/json' })
          response.end(JSON.stringify({ code: admission.code, message: admission.message }))
          return
        }
      }
      try {
        const upstream = await fetch(`http://127.0.0.1:${enginePort}${path}`, {
          method: request.method,
          headers: { authorization: `Bearer ${token}`, ...(body === '' ? {} : { 'content-type': 'application/json' }) },
          ...(body === '' ? {} : { body }),
        })
        const text = await upstream.text()
        response.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') ?? 'application/json' })
        response.end(text)
      } catch (error) {
        response.writeHead(502, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ code: 'bridge_unreachable', message: String(error) }))
      }
    })
  })
  proxy.on('error', (error) => {
    console.error(`[gnosis-bridge] the proxy could not bind ${String(PROXY_PORT)}: ${String(error?.message ?? error)}`)
    shutdown(1)
  })
  await new Promise((resolve) => proxy.listen(PROXY_PORT, '127.0.0.1', resolve))
  console.log(`[gnosis-bridge] engine ready (${USE_OLLAMA ? 'ollama embeddings: ' + OLLAMA_MODEL : USE_STUB ? 'stub embeddings' : 'no embedding provider'}); proxy on http://127.0.0.1:${PROXY_PORT}`)
}

// **THE STOP IS COMPLETED, NOT ANNOUNCED** (D-107, ours — the adapter's own inverse). `shutdown` used to send `SIGTERM` and
// call `process.exit` on the NEXT STATEMENT: a child that ignores `SIGTERM` — or one whose signal delivery races the exit —
// was left running with no parent, which is the very class D-104 names one process up. A host of a child owes the child's
// death, so the order is: say stop, WAIT (bounded), escalate to `SIGKILL`, and exit only when the child is reaped.
// **THE GRACE AND THE CALLER'S BUDGET** (adversarial finding): a host that stops this adapter and waits has its OWN stop
// window (`provident-electron@0.4.0`'s is 5000 ms, then it SIGKILLs the whole process group), so the grace below must stay
// well inside it — 1.2 s, with the wedged-reap bound at 3 s, leaves a 5 s window intact. A caller with a SHORTER budget would
// SIGKILL this process before it can reap its child; that is the one shape this ordering cannot protect.
const STOP_GRACE_MS = 1_200
const STOP_KILL_MS = 3_000
// THE FIRST STOP WINS, INCLUDING ITS EXIT CODE: a second `shutdown` (an engine crash during a host-initiated stop) does not
// change the code this process exits with — the code describes the FIRST reason it was told to stop.
let shuttingDown = false
function shutdown(code) {
  if (shuttingDown) return
  shuttingDown = true
  try { proxy?.close() } catch { /* ignore */ }
  try { stubServer?.close() } catch { /* ignore */ }
  const child = engine
  const finish = () => process.exit(code)
  if (child === null || child.pid === undefined || child.exitCode !== null || child.signalCode !== null) { finish(); return }
  child.once('exit', finish)
  try {
    child.kill('SIGTERM')
  } catch {
    finish()
    return
  }
  setTimeout(() => {
    try { child.kill('SIGKILL') } catch { /* already gone */ }
    // `SIGKILL` cannot be caught, so the child is gone by the time this fires; the second bound only keeps a wedged reap from
    // holding this process open forever.
    setTimeout(finish, STOP_KILL_MS - STOP_GRACE_MS)
  }, STOP_GRACE_MS)
}

// **THE INVERSE ALSO RUNS WHEN NOBODY TELLS US** (DEFECTS D-104's consumer half). The host stops its services on `will-quit`
// — but its stdio-disconnect arm calls `app.exit(0)`, which runs NO quit hook, and this adapter is `detached` (its own process
// group), so nothing signals it: it would keep its engine alive forever with the host gone. The one signal-free fact available
// is our PARENT: when the host exits we are reparented and `process.ppid` moves. That is the watchdog below — one second of
// latency at most, and it is the SAME `shutdown` every other path uses.
const HOST_PID = process.ppid
// **THE OWNER MAY BE NAMED, AND WHEN IT IS, IT IS POLLED BY LIVENESS** (adversarial finding, this pass): `process.ppid` moving is
// the only signal a detached child gets, but it ALSO moves when a launcher exits on purpose (`node … &` from a shell that
// closes, `setsid`, a forking supervisor) — and then this guard would kill a healthy adapter and its engine. The shipped
// supervisor can say who its owner is (`PROVIDENT_HOST_PID`), and with that set the check is "is THAT pid alive", which no
// launcher can fake. Unset — the batteries and a hand-run bridge — the parent's identity is all there is.
const NAMED_OWNER = typeof process.env.PROVIDENT_HOST_PID === 'string' && /^[0-9]+$/.test(process.env.PROVIDENT_HOST_PID)
  ? Number(process.env.PROVIDENT_HOST_PID)
  : null
let hostGoneLogged = false
function watchHost() {
  const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
  const timer = setInterval(() => {
    const gone = NAMED_OWNER !== null ? !alive(NAMED_OWNER) : process.ppid !== HOST_PID
    if (!gone) return
    if (!hostGoneLogged) {
      hostGoneLogged = true
      console.error(NAMED_OWNER !== null
        ? `[gnosis-bridge] the host that owns this adapter is gone (pid ${String(NAMED_OWNER)}) — stopping the engine`
        : `[gnosis-bridge] the host that started this adapter is gone (ppid ${String(HOST_PID)} → ${String(process.ppid)}) — stopping the engine`)
    }
    shutdown(0)
  }, 500)
  // The watchdog must never be the reason this process stays alive: the proxy server is.
  timer.unref?.()
  return timer
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
// `SIGHUP` is how a session ends when a terminal goes away, and a host that dies of one leaves the same orphan.
process.on('SIGHUP', () => shutdown(0))

main().catch((error) => {
  console.error(`[gnosis-bridge] ${error instanceof Error ? error.stack : String(error)}`)
  shutdown(1)
})
