#!/usr/bin/env node
// scripts/fixtures/bridge-orphan-wrapper.mjs — **A HOST THAT DIES WITHOUT A SIGNAL**, for the transport host's orphan row.
//
// THE MEASURED SHAPE THIS REPRODUCES (DEFECTS D-104): `provident-electron@0.4.0`'s stdio-disconnect arm calls `app.exit(0)`,
// which runs NEITHER `before-quit` NOR `will-quit` — so the supervisor's `stopAllServices()` never runs, and the service
// process it spawned (in this deployment the transport adapter, `scripts/gnosis-bridge.mjs`, in its OWN process group) is
// never told anything at all. It is not reparented to a signal; it simply keeps running with its engine child.
//
// So this wrapper is a host: it starts the bridge, waits for it to be READY (the engine bound, the proxy listening), prints
// WHAT IT OWNS AND THAT IT WAS ALIVE AT THAT INSTANT, and then `process.exit(0)` — an abrupt exit with no signal to the child,
// exactly `app.exit(0)`'s shape. What survives is the defect; the bridge's own parent-death guard is what makes nothing survive.
//
//   node scripts/fixtures/bridge-orphan-wrapper.mjs <bridge-port> <engine-port>
//
// **IT ANSWERS `WRAPPER-READY` ONLY WHEN THE BRIDGE REALLY CAME UP** (adversarial finding, this pass): an earlier draft printed
// it after a bare 120-attempt loop, so a bridge that never bound still produced two plausible pids and the orphan row could go
// green on a boot that never happened. The line now carries both pids and their MEASURED liveness (`engineAlive=`, `bridgeAlive=`)
// — read HERE, before the host dies — so the caller asserts the precondition instead of assuming it. A failure prints
// `WRAPPER-NOT-READY <reason>` and exits 2.
import { spawn } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const BRIDGE = join(ROOT, 'scripts', 'gnosis-bridge.mjs')
const ENGINE = join(ROOT, 'scripts', 'fixtures', 'fake-engine.mjs')
const [bridgePort, enginePort] = process.argv.slice(2)
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }

const bridge = spawn(process.execPath, [BRIDGE, `--port=${String(bridgePort)}`, `--engine-port=${String(enginePort)}`, '--no-stub', `--engine=${ENGINE}`], {
  cwd: ROOT,
  env: { ...process.env },
  stdio: ['ignore', 'pipe', 'pipe'],
})
// THE CHILD'S OUTPUT IS FORWARDED **AND** READ: the caller needs the bridge's own `engine pid N` line, and a reader that only
// forwards would have to guess the pid from outside.
let bridgeOut = ''
bridge.stdout.setEncoding('utf8')
bridge.stdout.on('data', (chunk) => { bridgeOut += chunk; process.stdout.write(chunk) })
bridge.stderr.setEncoding('utf8')
bridge.stderr.on('data', (chunk) => { process.stderr.write(chunk) })
bridge.on('exit', (code) => { process.stderr.write(`[orphan-wrapper] the bridge exited early (${String(code)})\n`); process.exit(code ?? 1) })

let healthy = false
for (let attempt = 0; attempt < 120 && !healthy; attempt += 1) {
  try {
    const answer = await fetch(`http://127.0.0.1:${String(bridgePort)}/bridge/health`, { signal: AbortSignal.timeout(500) })
    healthy = answer.ok
  } catch { /* not up yet */ }
  if (!healthy) await sleep(200)
}
const enginePid = Number((/\[gnosis-bridge\] engine pid (\d+)/.exec(bridgeOut) ?? [])[1] ?? NaN)
if (!healthy || !Number.isInteger(enginePid)) {
  process.stdout.write(`WRAPPER-NOT-READY healthy=${String(healthy)} engine=${Number.isInteger(enginePid) ? enginePid : 'unknown'} bridge=${String(bridge.pid)}\n`)
  try { bridge.kill('SIGKILL') } catch { /* gone */ }
  process.exit(2)
}
process.stdout.write(`WRAPPER-READY bridge=${String(bridge.pid)} bridgeAlive=${String(alive(bridge.pid))} engine=${String(enginePid)} engineAlive=${String(alive(enginePid))} wrapper=${String(process.pid)}\n`)
// **THE ABRUPT EXIT, WITH NO SIGNAL TO THE CHILD AND NO `disconnect()`.**
process.exit(0)
