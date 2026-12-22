// scripts/verify-boot-open-unit.mjs — D-77's NODE-SIDE battery over the shell's BOOT OPEN (the module half).
//
// LAYER (RCA-12): this battery is the module-half (PURE/ENVELOPE) layer. It evaluates the DEPLOYED artifact's `client`
// function against a fake `app` — no renderer, no host, no DOM. The assembled-app rows are
// `scripts/verify-boot-open.mjs` (its own live boot) and `scripts/verify-rich-caret.mjs`'s two U7a boot rows.
//
// WHY IT EXISTS (D-77). The boot open's readiness was keyed to a WALL-CLOCK BUDGET (`scheduleBootOpen`/`bootOpenAttempt`,
// 300 ms × 100 from the first arm) instead of to the reads it waits for. A budget-keyed gate is structurally unmeasurable
// in the live app — you cannot make the realm port deliver the `workspace` record 31 s late on demand, and a
// `verify:rich` run that misses the window reports `pageDisplay:none` with no way to tell WHICH gate lost it. Here the
// gate's own inputs are the test's: WHEN each read settles, WHEN the corpus event lands, and WHERE the clock stands.
//
// **HOW "READ-DRIVEN, NOT BUDGET-DRIVEN" IS OBSERVED WITHOUT OVER-PINNING INTERNALS.** The harness looks only at the
// module's PUBLIC seams and at its own clock:
//   · `app.store.readTiered(address)` — the harness owns when each read settles (answered / refused / never);
//   · `app.events` — the harness delivers the corpus module's `corpus-changed` and records every emission, so the boot
//     open is observable as `document-open {documentId}` (the ONE route to the stage's page, U7a);
//   · `app.log` — the give-up arm is observable as a `boot-open` line, which is the contract's "logged reason";
//   · the harness's OWN virtual clock and timer registry — `Date.now` is frozen and every `setTimeout` is recorded, never
//     run unless the test advances the clock. "No timer ran" is a property of the harness, not a claim about the module.
// The discriminating rows therefore settle a read and DRAIN PROMISES ONLY (no clock advance, no timer): a boot open that
// appears was caused by the read's own completion. A budget-keyed implementation cannot pass them — it needs a timer.
//
// The artifact is the deployed one (`runtime/modules/astrographer-shell.json`): the harness reads the same bytes the app
// loads, so a stale build fails here first. Run with `npm run verify:boot-open-unit`.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { RUNTIME, exitWithVerdict } from './lib.mjs'

const failures = []
function check(name, ok, detail) {
  if (ok) console.log(`  PASS  ${name}`)
  else { failures.push(name); console.log(`  FAIL  ${name}${detail === undefined ? '' : ` — ${detail}`}`) }
}
const short = (value, size = 260) => JSON.stringify(value ?? null).slice(0, size)

const ARTIFACT = join(RUNTIME, 'modules', 'astrographer-shell.json')
let artifact
try {
  artifact = JSON.parse(readFileSync(ARTIFACT, 'utf8'))
} catch (error) {
  console.error(`[verify-boot-open-unit] cannot read the deployed artifact ${ARTIFACT} — run "npm run deploy" first (${String(error?.message ?? error)})`)
  process.exit(1)
}
if (typeof artifact.client !== 'string' || artifact.client === '') {
  console.error('[verify-boot-open-unit] the shell artifact carries no `client` half')
  process.exit(1)
}

// ---- THE VIRTUAL CLOCK (installed BEFORE the client evaluates, so every timer the module arms is the test's) ----------
const realSetTimeout = globalThis.setTimeout
const realClearTimeout = globalThis.clearTimeout
const realNow = Date.now
let clock = 0
let timerSeq = 0
const timers = new Map()
function installClock() {
  clock = 0
  timerSeq = 0
  timers.clear()
  Date.now = () => clock
  globalThis.setTimeout = (fn, delay) => {
    timerSeq += 1
    timers.set(timerSeq, { at: clock + (typeof delay === 'number' && delay > 0 ? delay : 0), fn })
    return timerSeq
  }
  globalThis.clearTimeout = (id) => { timers.delete(id) }
}
function restoreClock() {
  Date.now = realNow
  globalThis.setTimeout = realSetTimeout
  globalThis.clearTimeout = realClearTimeout
  timers.clear()
}
/** Drain PROMISES ONLY. No timer runs, the clock does not move: this is what makes "the READ opened it" falsifiable. */
async function drain(turns = 16) {
  for (let i = 0; i < turns; i += 1) await Promise.resolve()
}
/** Advance the virtual clock, running the timers that fall due in time order (each followed by a promise drain). */
async function advance(ms, budgetTicks = 4000) {
  const target = clock + ms
  let ticks = 0
  for (;;) {
    let dueId = null
    let due = null
    for (const [id, timer] of timers) {
      if (timer.at > target) continue
      if (due === null || timer.at < due.at) { due = timer; dueId = id }
    }
    if (due === null) break
    timers.delete(dueId)
    clock = Math.max(clock, due.at)
    ticks += 1
    if (ticks > budgetTicks) throw new Error(`the module armed more than ${budgetTicks} timers inside ${ms}ms — an unbounded retry`)
    try { due.fn() } catch (error) { /* the module contains its own turns */ }
    await drain(4)
  }
  clock = target
  await drain()
}

// ---- THE FAKE `app`: the shell's public seams, and NOTHING private ------------------------------------------------
const CORPUS = [
  { id: 'workflow', title: 'Workflow', folder: 'Guides', summary: 'how a change travels', body: 'workflow body', links: [] },
  { id: 'architecture', title: 'Architecture', folder: 'Guides', summary: 'the shape', body: 'architecture body', links: [] },
]
function corpusEvent(documents) { return { documents: documents.map((doc) => ({ ...doc })) } }

function createShell() {
  const listeners = new Map()
  const logs = []
  const emissions = []
  const actions = new Map()
  const reads = { workspace: [], session: [] }
  const writes = []
  const registrations = new Map()
  const deliver = (name, data) => {
    for (const fn of listeners.get(name) ?? []) {
      try { fn({ name, data }) } catch (error) { logs.push({ kind: 'listener', message: String(error?.message ?? error) }) }
    }
  }
  const app = {
    log(kind, message) { logs.push({ kind: String(kind), message: String(message == null ? '' : message) }) },
    graph(node) { void node },
    action(name, fn) { actions.set(String(name), fn) },
    node() { return null },
    render: {
      mount() { return { status: 'accepted' } },
      stage() { return { author() { return { status: 'accepted' } }, render() { return { status: 'accepted' } } } },
    },
    tabs: {
      open: async () => ({ status: 'committed' }),
      focus: async () => ({ status: 'committed' }),
      list: async () => ({ rows: [] }),
      close: async () => ({ status: 'committed' }),
    },
    events: {
      on(name, fn) {
        const key = String(name)
        if (!listeners.has(key)) listeners.set(key, [])
        listeners.get(key).push(fn)
      },
      emit(name, data, meta) { emissions.push({ name: String(name), data, meta }) },
    },
    store: {
      addConstraint: async () => ({ status: 'installed' }),
      listen: async () => ({ status: 'installed' }),
      register(handle, fn) { registrations.set(String(handle), fn); return Promise.resolve({ status: 'installed' }) },
      readTiered(address) {
        const key = String(Array.isArray(address) ? address[0] : address)
        return new Promise((resolve, reject) => {
          if (!Array.isArray(reads[key])) reads[key] = []
          reads[key].push({ resolve, reject, at: clock })
        })
      },
      write(address, tier, value) {
        writes.push({ address, tier, value, at: clock })
        return Promise.resolve({ status: 'committed', path: address })
      },
    },
  }
  return { app, listeners, logs, emissions, actions, reads, writes, registrations, deliver }
}

/** One boot of the shell's client half against the fake app. Every scenario gets its own instance (the module's state is
 *  per-evaluation), which is what a fresh renderer IS. */
function boot() {
  installClock()
  const shell = createShell()
  const factory = new Function(`"use strict"; return (${artifact.client});`)()
  factory(shell.app)
  const handle = {
    shell,
    /** Deliver the corpus module's first event (the third dependency: the MIRROR `docById` answers from). */
    corpus(documents = CORPUS) {
      shell.deliver('module:astrographer-corpus.corpus-changed', corpusEvent(documents))
    },
    /** Settle the OLDEST outstanding read of one family, as the host's store does. */
    answer(key, value) {
      const held = (shell.reads[key] ?? []).shift()
      if (held === undefined) throw new Error(`no outstanding '${key}' read to answer`)
      held.resolve(value)
    },
    /** Refuse the OLDEST outstanding read of one family (the `realm-timeout`/`store-foreign` arm). */
    refuse(key, message) {
      const held = (shell.reads[key] ?? []).shift()
      if (held === undefined) throw new Error(`no outstanding '${key}' read to refuse`)
      held.reject(new Error(message))
    },
    /** A LATE record: the store listener's own delivery (the shell re-reads and revives its assessment with it). */
    async recordChanged(value) {
      const fn = shell.registrations.get('module:astrographer-shell:store:workspace')
      if (typeof fn !== 'function') throw new Error('the shell registered no workspace listener')
      fn(['workspace'], 'workspace-changed')
      await drain()
      const held = (shell.reads.workspace ?? []).shift()
      if (held !== undefined) held.resolve(value)
      await drain()
    },
    opens() { return shell.emissions.filter((row) => row.name === 'document-open').map((row) => row.data) },
    bootLogs() { return shell.logs.filter((row) => row.kind === 'boot-open') },
    pendingTimers() { return timers.size },
    readCount(key) { return (shell.reads[key] ?? []).length },
  }
  return handle
}

const workspaceRecord = (defaultDocumentId) => ({ topK: 10, defaultDocumentId, stageMode: 'markdown' })
const sessionRecord = (current) => ({ current, display: {} })

try {
  // ---- 1. THE CORPUS IS NOT THE OPEN'S GATE: the record's read is ------------------------------------------------
  // The corpus list arriving with the record STILL UNREAD opens nothing — the shell would be opening from an id it has not
  // been told. (The corpus event is readiness for the BODY, not for the DECISION.)
  {
    const h = boot()
    h.corpus()
    await drain()
    check('D-77 unit: the corpus event alone opens no document (the record\'s own read is the gate)',
      h.opens().length === 0, short(h.opens()))
    restoreClock()
  }

  // ---- 2. THE READ'S COMPLETION IS WHAT OPENS IT — NO TIMER RUNS --------------------------------------------------
  // THE DISCRIMINATING ROW. Both reads settle; promises are drained; the clock never moves and no timer is run. An open
  // here can only have come from a read's completion.
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord(null))
    await drain()
    check('D-77 unit: the session read alone opens nothing (its record names no last document)', h.opens().length === 0, short(h.opens()))
    h.answer('workspace', workspaceRecord('workflow'))
    await drain()
    const opens = h.opens()
    check('D-77 unit: the WORKSPACE read\'s own completion opens its default document (no clock advance, no timer run)',
      opens.length === 1 && opens[0]?.documentId === 'workflow',
      short({ opens: opens.map((row) => row.documentId), timers: h.pendingTimers(), logs: h.bootLogs() }))
    check('D-77 unit: nothing is left armed once the boot open has fired',
      h.pendingTimers() === 0, short({ timers: h.pendingTimers() }))
    restoreClock()
  }

  // ---- 3. THE DEPENDENCY ORDER: the session's last document OUTRANKS the default --------------------------------
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord('architecture'))
    await drain()
    check('D-77 unit: a session id is not opened while the workspace read is still outstanding',
      h.opens().length === 0, short(h.opens()))
    h.answer('workspace', workspaceRecord('workflow'))
    await drain()
    const opens = h.opens()
    check('D-77 unit: the session\'s last document outranks the persisted default',
      opens.length === 1 && opens[0]?.documentId === 'architecture', short(opens.map((row) => row.documentId)))
    restoreClock()
  }

  // ---- 4. THE LATE RECORD STILL OPENS (D-77's core: what the budget silently lost) ------------------------------
  // No record at boot; the assessment concludes (or its budget expires); THEN the record arrives. A record that arrives
  // after a concluded assessment is a NEW FACT and must open its document.
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord(null))
    await drain()
    await advance(31_000)   // past any wall-clock budget the old gate kept
    const beforeOpens = h.opens().length
    const concluded = h.bootLogs().length > 0
    h.answer('workspace', workspaceRecord('workflow'))
    await drain()
    const opens = h.opens()
    check('D-77 unit: a workspace record that lands AFTER the boot gave up still opens its document',
      opens.length === 1 && opens[0]?.documentId === 'workflow',
      short({ beforeOpens, concluded, opens: opens.map((row) => row.documentId), logs: h.bootLogs() }))
    restoreClock()
  }

  // ---- 4b. THE SAME ARM THROUGH THE STORE LISTENER (the agent's data write is the late record) -------------------
  // D-470's listener is the route a record written through `provident.data.write` takes. A concluded assessment must be
  // revived by that completion too, not only by the boot's own first read.
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord(null))
    h.answer('workspace', workspaceRecord(''))
    await drain()
    const concludedWithNothing = h.bootLogs().length > 0 && h.opens().length === 0
    await h.recordChanged(workspaceRecord('workflow'))
    await drain()
    const opens = h.opens()
    check('D-77 unit: the store listener\'s LATE record reopens the boot assessment (the agent-written default opens)',
      concludedWithNothing && opens.length === 1 && opens[0]?.documentId === 'workflow',
      short({ concludedWithNothing, opens: opens.map((row) => row.documentId), logs: h.bootLogs() }))
    restoreClock()
  }

  // ---- 5. THE GIVE-UP ARM: an absent record settles DETERMINISTICALLY, by name (no infinite retry) ---------------
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord(null))
    h.answer('workspace', workspaceRecord(''))
    await drain()
    const logs = h.bootLogs()
    check('D-77 unit: an EMPTY/default-less record settles at once, logging the reason (never a 30 s wait)',
      h.opens().length === 0 && logs.length === 1 && /gave up/i.test(logs[0].message) && /no default document/i.test(logs[0].message),
      short({ opens: h.opens().length, logs }))
    check('D-77 unit: the settled assessment arms NOTHING (no infinite retry)',
      h.pendingTimers() === 0, short({ timers: h.pendingTimers() }))
    await advance(60_000)
    check('D-77 unit: and no timer appears later, and no document opens',
      h.pendingTimers() === 0 && h.opens().length === 0 && h.bootLogs().length === 1,
      short({ timers: h.pendingTimers(), opens: h.opens().length, logs: h.bootLogs().length }))
    restoreClock()
  }

  // ---- 6. THE GIVE-UP ARM: a REFUSED read settles too, and says which read was refused ---------------------------
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord(null))
    h.refuse('workspace', 'realm-timeout')
    await drain()
    const logs = h.bootLogs()
    check('D-77 unit: a REFUSED workspace read settles deterministically and names the refusal',
      h.opens().length === 0 && logs.length === 1 && /gave up/i.test(logs[0].message) && /refused/i.test(logs[0].message) && /realm-timeout/.test(logs[0].message),
      short({ opens: h.opens().length, logs }))
    check('D-77 unit: a refused read leaves no timer armed', h.pendingTimers() === 0, short({ timers: h.pendingTimers() }))
    restoreClock()
  }

  // ---- 7. THE SLOW PATH: a read that never settles gives up AT the budget, naming what it waited for --------------
  {
    const h = boot()
    h.corpus()
    h.answer('session', sessionRecord(null))
    await drain()
    check('D-77 unit: while a dependency is still outstanding the slow path keeps a retry armed',
      h.pendingTimers() > 0 && h.opens().length === 0, short({ timers: h.pendingTimers() }))
    await advance(31_000)
    const logs = h.bootLogs()
    check('D-77 unit: a read that NEVER settles gives up at the budget, naming the read it waited on',
      h.opens().length === 0 && logs.length === 1 && /gave up/i.test(logs[0].message) && /waiting/i.test(logs[0].message) && /workspace/i.test(logs[0].message),
      short({ opens: h.opens().length, logs }))
    check('D-77 unit: the timed-out slow path arms nothing further (the retry is bounded)',
      h.pendingTimers() === 0, short({ timers: h.pendingTimers() }))
    restoreClock()
  }

  // ---- 8. THE SLOW PATH'S OTHER JOB: a named id the corpus has not delivered yet ---------------------------------
  // The record names a document the corpus mirror does not hold. That IS a slow path case (a later corpus delta may
  // deliver it): the retry is armed, and the delta opens it. Bounded by the budget if it never arrives.
  {
    const h = boot()
    h.corpus([CORPUS[0]])
    h.answer('session', sessionRecord('architecture'))
    h.answer('workspace', workspaceRecord(''))
    await drain()
    check('D-77 unit: a named-but-unreadable id opens nothing yet and keeps the slow path armed',
      h.opens().length === 0 && h.pendingTimers() > 0, short({ opens: h.opens().length, timers: h.pendingTimers() }))
    h.corpus(CORPUS)   // the corpus delta delivers the named document
    await drain()
    const opens = h.opens()
    check('D-77 unit: the corpus delta that delivers the named document opens it (the retry is re-armed by the event)',
      opens.length === 1 && opens[0]?.documentId === 'architecture', short(opens.map((row) => row.documentId)))
    restoreClock()
  }

  // ---- 9. AND THE BOUNDED MISS IS STILL NAMED (D-70's arm is unchanged) ------------------------------------------
  {
    const h = boot()
    h.corpus([CORPUS[0]])
    h.answer('session', sessionRecord('ghost'))
    h.answer('workspace', workspaceRecord(''))
    await drain()
    await advance(31_000)
    const logs = h.bootLogs()
    check('D-77 unit: an id the corpus never delivers is given up by NAME (bounded, never silent)',
      h.opens().length === 0 && logs.length === 1 && /gave up/i.test(logs[0].message) && /ghost/.test(logs[0].message),
      short({ opens: h.opens().length, logs }))
    restoreClock()
  }
} catch (error) {
  restoreClock()
  failures.push('boot-open-unit')
  console.error(`[verify-boot-open-unit] ${error instanceof Error ? error.stack : String(error)}`)
}

if (failures.length > 0) {
  console.error(`\n[verify-boot-open-unit] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-boot-open-unit] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
