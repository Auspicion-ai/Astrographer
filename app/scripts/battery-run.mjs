// scripts/battery-run.mjs — **THE GATE'S ONE RUNNER, AND THE ASSERTION THAT A BATTERY EXITS** (D-111).
//
// On 2026-12-21 the gate lost 7 h 37 m to a battery that printed four PASS rows AND `[verify-panes] ALL CHECKS PASSED` and then
// never exited: its spawned app's handle kept the event loop alive (`child.kill()` SIGTERMs the npm shim; the browser closes its
// window and keeps running — the D-108 measurement), so the loop's `run panes` never returned and rich/gnosis/template/
// engine-lifecycle/check never ran. A VERDICT IS NOT AN EXIT.
//
// Every leg of the gate runs through this harness, which asserts four facts and names each:
//   1. a VERDICT line appears, when the leg declares one (`--require-verdict`): `ALL CHECKS PASSED`/`all rows pass` (pass) or
//      `FAILED: N check(s)`/`FAILING row(s)` (fail). A green exit code is not a claim;
//   2. the process EXITS within `--grace` seconds OF PRINTING IT — the D-111 assertion; a live event loop after the verdict is
//      killed and reported BY NAME, so a hang is a red row in 30 s instead of a lost night;
//   3. the EXIT CODE AGREES with the verdict (pass ⇒ 0, fail ⇒ non-zero); the 2026-12-21 pair was `ALL CHECKS PASSED` + `exit=1`,
//      so a disagreement believes NEITHER number;
//   4. the WALL CLOCK stays under `--timeout` seconds (exit 124, `timeout(1)`'s convention) — a battery wedged BEFORE any verdict
//      has no grace clock to start.
// The kill is the whole process group (spawned `detached`) plus any process whose command line carries `--profile`, so a hung leg
// cannot hand the next one a stale app on the same fixed ports.
//
//   node scripts/battery-run.mjs --label panes --timeout 900 --require-verdict --profile ./profile-live -- npm run verify:panes
//   node scripts/battery-run.mjs --label typecheck --timeout 300 -- npm run typecheck
//
// EXIT: the battery's own code when its lifecycle is honest (a red battery stays red), 1 when the harness found the lifecycle
// broken (hang / disagreement / missing verdict), 124 on the wall-clock bound.
import { spawn } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'

const PASS_VERDICT = /ALL CHECKS PASSED|all rows pass/
const FAIL_VERDICT = /FAILED: \d+ check\(s\)|FAILING row\(s\)/

function parseArgv(argv) {
  const options = { label: null, timeout: 900, grace: 30, requireVerdict: false, profile: null, command: [] }
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]
    if (token === '--') { options.command = argv.slice(index + 1); break }
    if (token === '--require-verdict') { options.requireVerdict = true; continue }
    if (['--label', '--timeout', '--grace', '--profile'].includes(token)) {
      const value = argv[index + 1]
      if (value === undefined) throw new Error(`[battery-run] ${token} needs a value`)
      index += 1
      if (token === '--label') options.label = value
      else if (token === '--profile') options.profile = value
      else if (token === '--timeout') options.timeout = Number(value)
      else options.grace = Number(value)
      continue
    }
    throw new Error(`[battery-run] unknown argument '${token}' — options go before '--', the command after it`)
  }
  if (options.command.length === 0) throw new Error('[battery-run] no command — put it after `--`, e.g. `-- npm run verify:panes`')
  if (options.label === null) options.label = options.command.join(' ').slice(0, 48)
  if (!(options.timeout > 0)) throw new Error('[battery-run] --timeout must be a positive number of seconds')
  if (!(options.grace > 0)) throw new Error('[battery-run] --grace must be a positive number of seconds')
  return options
}

/** Every pid whose command line carries `needle` (a leg's own profile), never this process or its parent. */
function pidsNaming(needle) {
  if (!needle) return []
  let entries = []
  try { entries = readdirSync('/proc') } catch { return [] }
  const found = []
  for (const entry of entries) {
    if (!/^[0-9]+$/.test(entry)) continue
    const pid = Number(entry)
    if (pid === process.pid || pid === process.ppid) continue
    try { if (readFileSync(`/proc/${entry}/cmdline`, 'utf8').includes(needle)) found.push(pid) } catch { /* raced away */ }
  }
  return found
}

const options = parseArgv(process.argv.slice(2))
const startedAt = Date.now()
let verdict = null
let verdictAt = null
let exitCode = null
let exitSignal = null
let finished = false
let killed = false

const child = spawn(options.command[0], options.command.slice(1), { cwd: process.cwd(), env: { ...process.env }, stdio: ['ignore', 'pipe', 'pipe'], detached: true })
let graceTimer = null
const hardTimer = setTimeout(() => {
  if (finished) return
  killTree()
  report('timeout', 124, `the leg exceeded its ${options.timeout} s wall clock WITHOUT a verdict — wedged before the summary, killed (exit 124)`)
}, options.timeout * 1000)

function killTree() {
  killed = true
  try { process.kill(-child.pid, 'SIGKILL') } catch { /* gone */ }
  try { child.kill('SIGKILL') } catch { /* gone */ }
  for (const pid of pidsNaming(options.profile)) { try { process.kill(pid, 'SIGKILL') } catch { /* gone */ } }
}

function armGrace() {
  if (graceTimer !== null) return
  graceTimer = setTimeout(() => {
    if (finished) return
    killTree()
    report('hung', 1, `the battery printed its verdict and did NOT exit within ${options.grace} s — the verdict is not an exit, so the leg is killed and named`)
  }, options.grace * 1000)
}

function absorb(chunk) {
  const text = String(chunk)
  process.stdout.write(text)
  // **A LEG THAT DECLARES NO VERDICT IS NOT GRADED ON ONE** (measured: `check` prints each inner battery's `ALL CHECKS PASSED`,
  // so the first one armed the grace while the chain was still running and the leg was killed at 30 s). Its exit code and its
  // wall-clock bound are its contract.
  if (options.requireVerdict !== true) return
  if (verdict !== null) return
  for (const line of text.split('\n')) {
    if (PASS_VERDICT.test(line)) { verdict = 'pass'; verdictAt = Date.now(); armGrace(); return }
    if (FAIL_VERDICT.test(line)) { verdict = 'fail'; verdictAt = Date.now(); armGrace(); return }
  }
}
child.stdout.setEncoding('utf8')
child.stderr.setEncoding('utf8')
child.stdout.on('data', absorb)
child.stderr.on('data', absorb)

function report(outcome, code, detail) {
  if (finished) return
  finished = true
  clearTimeout(hardTimer)
  if (graceTimer !== null) clearTimeout(graceTimer)
  const total = ((Date.now() - startedAt) / 1000).toFixed(1)
  const afterVerdict = verdictAt === null ? null : ((Date.now() - verdictAt) / 1000).toFixed(1)
  // **A LEG THAT DECLARES NO VERDICT IS NOT A FAILURE — IT IS A LEG WITH ANOTHER CONTRACT** (a defect in this harness's own first
  // draft: `typecheck` and the self-check print no verdict line and were failed for it). Without `--require-verdict` the child's
  // exit code IS the verdict.
  const behaviourOk = outcome === 'exited' || outcome === 'exited-no-verdict'
  const exitText = code === null || code === undefined ? 'signal' : String(code)
  console.log(`  ${behaviourOk ? 'PASS' : 'FAIL'}  BATTERY-EXIT ${options.label}: ${detail}`)
  console.log(`[battery-run] ${options.label} verdict=${verdict ?? 'none'} exit=${exitText} summaryToExit=${afterVerdict ?? 'n/a'} total=${total} outcome=${outcome}`)
  process.exit(outcome === 'timeout' ? 124 : (behaviourOk && typeof code === 'number' ? code : 1))
}

let closed = false
child.on('exit', (code, signal) => {
  exitCode = code
  exitSignal = signal
  // `close` follows `exit` once the pipes drain; a grandchild inheriting them could hold them open forever, so the fallback is
  // bounded — the harness must never be the thing that hangs.
  setTimeout(() => { if (!closed) settle() }, 1_000)
})
child.on('close', () => { closed = true; settle() })

function settle() {
  if (finished || killed) return
  const total = ((Date.now() - startedAt) / 1000).toFixed(1)
  const afterVerdict = verdictAt === null ? 'n/a' : `${((Date.now() - verdictAt) / 1000).toFixed(1)} s`
  const exitText = exitCode === null ? `signal ${exitSignal ?? 'unknown'}` : String(exitCode)
  if (verdict === null) {
    if (options.requireVerdict !== true) {
      report('exited-no-verdict', exitCode ?? 1, `the process exited ${exitText} after ${total} s and this leg declares no verdict line — its exit code is the verdict, and it ${exitCode === 0 ? 'AGREES' : 'DISAGREES'}`)
      return
    }
    report('no-verdict', exitCode ?? 1, `the process exited ${exitText} after ${total} s WITHOUT printing a verdict (one is REQUIRED on this leg) — a green code is not a claim`)
    return
  }
  if (verdict === 'pass' ? exitCode !== 0 : exitCode === 0) {
    report('disagreement', exitCode ?? 1, `the verdict and the exit code DISAGREE — verdict=${verdict} exit=${exitText}; the verdict was printed ${afterVerdict} before the exit and NEITHER number is trusted`)
    return
  }
  report('exited', exitCode ?? (verdict === 'pass' ? 0 : 1), `verdict=${verdict} exit=${exitText} — exited ${afterVerdict} after its verdict (bound ${options.grace} s), total ${total} s`)
}
