// scripts/verify-battery-exit-unit.mjs — **THE INSTRUMENT THAT WOULD HAVE CAUGHT THE 7 h 37 m HANG, ASSERTED** (D-111).
//
// THE DEFECT. On 2026-12-21 `verify:panes` printed four PASS rows and `[verify-panes] ALL CHECKS PASSED`, then never exited:
// `child.kill()` SIGTERMs the npm `electron` shim, the shim forwards it, Chromium closes its window and KEEPS RUNNING, the shim
// waits for a child that never dies — so the battery's `ChildProcess` handle held the event loop and the gate waited all night
// for a verdict it had already been handed. A VERDICT IS NOT AN EXIT.
//
// THE INSTRUMENT. `scripts/battery-run.mjs` runs a leg and asserts four facts: a verdict line appears (when the leg declares
// one), the process EXITS within the grace bound of printing it, the exit code AGREES with the verdict, and the wall clock stays
// under the bound. Six engine-free fixtures make each failure mode loud, so the harness is MEASURED rather than trusted — a
// checker nobody checks is how the night was lost.
//
// LAYER (RCA-12): the PROCESS layer of our TOOLING — no app, no engine, no renderer.
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
// **A NAMESPACE IMPORT, NOT A NAMED ONE** (`MD-5`): a static named import of a function that does not exist is a LINK error — the
// script would die at load with a stack trace and NO row, which reads as "the self-check crashed", not "six rows are red". The
// namespace form lets the loader below degrade to a named failure, exactly the idiom `verify-bridge-capability-unit.mjs` uses.
import * as lib from './lib.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const HARNESS = join(HERE, 'battery-run.mjs')
const FIXTURE = (name) => join(HERE, 'fixtures', `battery-fixture-${name}.mjs`)

const failures = []
const check = (label, ok, extra = '') => {
  if (ok) console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
  else { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
}
const short = (value, size = 260) => JSON.stringify(value ?? null).slice(0, size)

function runLeg(label, fixture, { requireVerdict = true, timeout = 20, grace = 3 } = {}) {
  const started = Date.now()
  const args = [HARNESS, '--label', label, '--timeout', String(timeout), '--grace', String(grace)]
  if (requireVerdict) args.push('--require-verdict')
  args.push('--', process.execPath, FIXTURE(fixture))
  const answer = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: (timeout + 20) * 1000 })
  const out = `${answer.stdout ?? ''}${answer.stderr ?? ''}`
  const line = (/\[battery-run\] \S+ verdict=(\S+) exit=(\S+) summaryToExit=(\S+) total=\S+ outcome=(\S+)/.exec(out) ?? [])
  return { status: answer.status, elapsed: Date.now() - started, verdict: line[1] ?? null, exit: line[2] ?? null, summaryToExit: line[3] ?? null, outcome: line[4] ?? null, out }
}

// ---- PASS: the accepted shape, and the two facts it records
{
  const held = runLeg('fixture-verdict-pass', 'verdict-pass')
  check('BATTERY-EXIT-PASS-1: a battery that prints its verdict and exits 0 is ACCEPTED — the harness records the exit code AND the time from the summary to the exit, which is the D-111 claim',
    held.status === 0 && held.outcome === 'exited' && held.verdict === 'pass' && held.exit === '0' && /^\d+\.\d$/.test(String(held.summaryToExit)),
    short({ status: held.status, verdict: held.verdict, exit: held.exit, outcome: held.outcome, summaryToExit: held.summaryToExit }))
}
// ---- FAIL: an honest red stays red (no laundering)
{
  const held = runLeg('fixture-verdict-fail', 'verdict-fail')
  check('BATTERY-EXIT-FAIL-1: a battery that prints a FAILED verdict and exits 1 keeps exit 1 — the harness reports the LIFECYCLE as green (`verdict=fail exit=1`) and does not launder a red battery into a pass',
    held.status === 1 && held.outcome === 'exited' && held.verdict === 'fail' && held.exit === '1',
    short({ status: held.status, verdict: held.verdict, exit: held.exit, outcome: held.outcome }))
}
// ---- HANG: THE DEFECT ITSELF — a verdict, then a live event loop
{
  const held = runLeg('fixture-verdict-hang', 'verdict-hang', { timeout: 30, grace: 2 })
  check('BATTERY-EXIT-HANG-1 (D-111): a battery that prints `ALL CHECKS PASSED` and then holds its event loop open is KILLED at the grace bound and reported RED BY NAME — the verdict is not an exit',
    held.status !== 0 && held.outcome === 'hung' && held.verdict === 'pass' && held.elapsed < 20_000,
    short({ status: held.status, verdict: held.verdict, outcome: held.outcome, elapsedMs: held.elapsed }))
}
// ---- LIE: the verdict and the exit code disagree
{
  const held = runLeg('fixture-verdict-lie', 'verdict-lie')
  check('BATTERY-EXIT-LIE-1: `ALL CHECKS PASSED` with exit 1 (the 2026-12-21 pair) is a NAMED disagreement — the harness believes NEITHER number',
    held.status !== 0 && held.outcome === 'disagreement',
    short({ status: held.status, verdict: held.verdict, outcome: held.outcome }))
}
// ---- SILENT: a green exit with no verdict is not a pass
{
  const held = runLeg('fixture-silent', 'silent')
  check('BATTERY-EXIT-SILENT-1: a process that exits 0 without a verdict cannot be read as a pass — the missing verdict is named',
    held.status !== 0 && held.outcome === 'no-verdict',
    short({ status: held.status, outcome: held.outcome }))
}
// ---- A LEG WHOSE CONTRACT IS NOT A VERDICT: its exit code IS the verdict
{
  const held = runLeg('fixture-silent-as-code', 'silent', { requireVerdict: false })
  check('BATTERY-EXIT-CODE-1: a leg that DECLARES no verdict (`typecheck`, this self-check) is not failed for printing none — its exit code is the verdict, and it is reported as such',
    held.status === 0 && held.outcome === 'exited-no-verdict',
    short({ status: held.status, outcome: held.outcome }))
}
// ---- TIMEOUT: wedged before any verdict
{
  const held = runLeg('fixture-spin', 'spin', { timeout: 3 })
  check('BATTERY-EXIT-TIMEOUT-1: a battery wedged BEFORE any verdict is killed at its wall-clock bound (exit 124, `outcome=timeout`) — a night cannot be spent waiting for a summary that is never coming',
    held.status === 124 && held.outcome === 'timeout',
    short({ status: held.status, outcome: held.outcome, elapsedMs: held.elapsed }))
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// **THE TRANSPORT DECLARATION'S DETECTOR — `transportViolation`, DRIVEN WITH FABRICATED FACTS** (`MD-5`).
//
// THE GAP. `CAPABILITY_VOCABULARY.transport` admits `none` (`lib.mjs`, `DECIDED: LEG-TRANSPORT-NONE`), so the sentence *"a leg
// with no transport declares `none`, never `stdio` to mean nothing"* is now a RULE with no guard behind it: `declareCapabilities`
// only checks that the word is in the vocabulary and agrees with the committed table, and `capabilityViolation` only counts CDP
// `evaluate`s against `dom`. A `transport:'none'` leg that spawns a child — or opens a CDP session — validated clean, and an
// app-booting leg could declare `none` and pass. **The declaration is a claim about a process; the detector compares it with what
// the leg REPORTED.**
//
// THE SHAPE is `capabilityViolation`'s: a named failure string when the declaration lies, `null` when it holds. `facts` is
// `{ child?: boolean, cdp?: boolean, evaluates?: number }` — the three things a transport buys. Driven here with FABRICATED
// facts, because that is the only way to assert the arm that must REFUSE without building a leg that lies.
//
// LAYER (RCA-12): the PROCESS layer of our TOOLING — no app, no engine, no renderer, no socket. Nothing here boots anything; the
// facts are values.
//
// RED FIRST (RCA-1). These six rows were written and RUN before `transportViolation` existed: the loader below degrades a missing
// export to a NAMED failure (the bridge leg's own idiom) rather than a stack trace, so an absent detector is **6 red ROWS with an
// observed value**, which is the red set the coordinator reviews.
const transportViolation = typeof lib.transportViolation === 'function'
  ? lib.transportViolation
  : () => '[capabilities] scripts/lib.mjs exports no transportViolation — the detector this row drives does not exist'

/** One row: `expected` is `'violation'` (and it must NAME the label) or `'clean'` (the answer must be exactly `null`). */
function transportRow(id, label, decl, facts, expected, claim) {
  const held = transportViolation(label, decl, facts)
  const observed = held === null ? 'clean' : 'violation'
  const namesLabel = held !== null && String(held).includes(label)
  const ok = expected === 'clean' ? held === null : (observed === 'violation' && namesLabel)
  check(`${id} (MD-5): ${claim}`, ok,
    short({ expected, observed, namesLabel, answer: held }))
}

// ---- REFUSED: `none` is a claim that NOTHING was booted, read three ways
transportRow('BATTERY-TRANSPORT-NONE-CHILD-1', 'bridge-capability-unit', { transport: 'none' }, { child: true }, 'violation',
  'a leg declaring `transport:none` that reports a SPAWNED CHILD is a violation, named by its label — `none` is not a word for "a host I would rather not mention"')
transportRow('BATTERY-TRANSPORT-NONE-CDP-1', 'bridge-capability-unit', { transport: 'none' }, { cdp: true }, 'violation',
  'a leg declaring `transport:none` that reports a LIVE CDP SESSION is a violation — a page session exists only behind a booted host')
transportRow('BATTERY-TRANSPORT-NONE-EVALUATES-1', 'bridge-capability-unit', { transport: 'none' }, { evaluates: 1 }, 'violation',
  'a leg declaring `transport:none` with any `evaluate` count above zero is a violation — one evaluate is already a transport that ran')

// ---- REFUSED: the other direction — a declared host that was never booted
transportRow('BATTERY-TRANSPORT-HTTP-NO-CHILD-1', 'verify-auth', { transport: 'http' }, { child: false }, 'violation',
  'a leg declaring `transport:http` that reports NO child process is a violation — it declared a host it never booted (a node-only leg declares `none`)')
transportRow('BATTERY-TRANSPORT-STDIO-NO-CHILD-1', 'verify', { transport: 'stdio' }, { child: false }, 'violation',
  'a leg declaring `transport:stdio` that reports NO child process is the same lie on the other word — `stdio` is a claim its pipes carried the measurement')

// ---- ACCEPTED: the honest triples, one per transport word
{
  const honest = [
    ['none', 'bridge-capability-unit', { transport: 'none' }, { child: false, cdp: false, evaluates: 0 }],
    ['http', 'verify-auth', { transport: 'http' }, { child: true }],
    ['stdio', 'verify', { transport: 'stdio' }, { child: true }],
  ]
  const observed = honest.map(([, label, decl, facts]) => {
    const held = transportViolation(label, decl, facts)
    return `${decl.transport}=${held === null ? 'clean' : 'violation'}`
  })
  check('BATTERY-TRANSPORT-HONEST-1 (MD-5): the honest triples stay CLEAN — `none` with nothing booted, `http`/`stdio` with the child they booted — so the detector refuses a lie and never the truth',
    observed.every((entry) => entry.endsWith('=clean')), short(observed))
}

console.log(failures.length === 0
  ? '\n[verify-battery-exit] all rows pass'
  : `\n[verify-battery-exit] ${failures.length} FAILING row(s):\n  · ${failures.join('\n  · ')}`)
process.exit(failures.length === 0 ? 0 : 1)
