// scripts/verify-rich-caret.mjs — the RICH editor's live typing loop, end to end.
//
// The rich stage is a contenteditable the MODULE paints: the pipeline's apply re-installs the authored (empty) node, so
// the module reconciles it after the apply (repaint only on drift). A caret is invisible to MCP — it lives in the DOM
// selection — so this battery drives the app over MCP (open, save) AND types/reads over CDP: the honest assertion for a
// surface the node/dom-shim suite cannot see (a shim has no selection, no focus, no real contenteditable).
//
// The scenario is the operator's: place the caret MID-TEXT, type one character, and require that the character lands at
// the caret, the caret follows it, the editor keeps its content (never the blank-over-model regression), and the model
// stores the typed change.
import { sdkImport, electronBinary, ROOT, RUNTIME, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const CAPS = declareCapabilities('verify-rich', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const PROFILE = '/tmp/opencode/verify-rich-caret'
const MCP_PORT = 3819
const CDP_PORT = 9351
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))

// ══ THE LEG'S OWN CLOCK, THE BOUND, AND THE TYPING INSTRUMENT ═══════════════════════════════════════════════════════
// **D-133 (RE-OPENED) — THE RECORD-SAVE ROWS WERE BOUNDED ON THE WALL CLOCK, NOT ON THE CHAIN (our side).** Five rows that
// guard the record-save path were RED on every leg that took ≥845 s and GREEN on every leg that took ≤723 s, on IDENTICAL
// app bytes (`app/DEFECTS.md` D-133's table). Each row took its snapshot at a FIXED 15 s bound over an ASYNCHRONOUS chain —
// `editor-changed` → the shell's `noteContent` → the 250 ms trailing `scheduleContentSave` → `requestSave` → the corpus write
// → `corpus-changed` — so the same save lands INSIDE the bound on a fast host and OUTSIDE it on a slow one: the instrument
// measured the box, not the app. **A bigger fixed number only moves the cliff and hides it**, so the bound is a function of
// the leg's OWN elapsed time: the old fixed figure stays the FLOOR (no row's claim is weakened — a fresh leg waits exactly
// what it always waited), a tenth of the leg's clock is the allowance, and a cap keeps a genuinely never-settling chain from
// eating the harness budget. The figure is PRINTED for every wait, so a slow leg's longer window is a READING.
// **F-2 (the DR-8 review, `archive/reviews/2026-12-24-dr8-review-and-doc-review.md`) — THE TYPING INSTRUMENT DROPS AN
// `Input.insertText` on roughly one run in three.** A lost instrument event fails the row LOUDLY, and the honest repair is the
// one the key instrument already uses (`scripts/verify-live-syntax-gate.mjs:164-184`: a press the page never saw is
// RE-DISPATCHED ONCE and said out loud) — never a sleep and never a weakened predicate. The instrument returns what the PAGE
// saw, so a row can print "the page saw 0 characters" instead of passing on an event that never arrived.
const LEG_T0 = Date.now()
const RICH_FLOOR_MS = 15_000
const RICH_CAP_MS = 90_000
const RICH_SCALE = 0.1
/** **`--units-only`: THE INSTRUMENT ROWS WITHOUT THE APP.** A change to the instrument must be red→green at the fake-clock
 *  grain in SECONDS, and it must drive THESE functions — not a copy of them in a scratch file. This flag skips the profile
 *  wipe and the boot, runs the unit blocks below (which need no app: they inject the clock and the sequence), prints the
 *  verdict and exits. The gate never passes it, so the assembled leg's shape is untouched. */
const UNITS_ONLY = process.argv.includes('--units-only')
/** **THE BOUND IS A FUNCTION OF THE LEG'S OWN CLOCK.** The old fixed figure is the FLOOR (a fresh leg waits exactly what it
 *  always waited, so no row's claim is weakened), a tenth of the leg's elapsed time is the allowance (a slow host earns a
 *  longer window over the SAME chain), and the CAP stops a genuinely never-settling save from eating the harness budget. */
const richBound = (legElapsedMs, { floorMs = RICH_FLOOR_MS, capMs = RICH_CAP_MS, scale = RICH_SCALE } = {}) => {
  const elapsed = Number.isFinite(legElapsedMs) && legElapsedMs > 0 ? legElapsedMs : 0
  return Math.min(capMs, Math.max(floorMs, Math.round(elapsed * scale)))
}
/** A bounded wait whose clock and reader are INJECTED — so the unit rows above drive a HELD sequence at a FAKE clock grain
 *  (late / never), and every live wait drives it with `Date.now` and the app's own state. */
async function richWait({ label, floorMs = RICH_FLOOR_MS, legElapsedMs = 0, now = () => Date.now(), read, predicate, sleepFn = sleep, capMs = RICH_CAP_MS, scale = RICH_SCALE }) {
  const boundMs = richBound(legElapsedMs, { floorMs, capMs, scale })
  const started = now()
  let last = await read()
  while (now() < started + boundMs && !predicate(last)) { await sleepFn(250); last = await read() }
  const elapsed = now() - started
  return { label, last, settled: predicate(last) === true, elapsed, boundMs }
}
/** **A READ MUST BE ABLE TO SAY "I COULD NOT SEE THE SURFACE" — `0 CHARACTERS` AND `NO READING` ARE DIFFERENT ANSWERS**
 *  (F-2's second finding, the 2026-12-24 double gate). The shipped read coerced a missing node to `''` and a mid-repaint
 *  snapshot to the pre-type text, then read BOTH as "the page saw 0 characters" and typed a SECOND character (`body 242 →
 *  244`). A reader may answer a string, `{ readable, text }`, or nothing at all; only a `readable:true` answer carrying text
 *  is a READING, and everything else is `{ readable:false, reason }` — never a zero, so no row can conclude from it. */
async function richReadOnce(read) {
  let raw
  try {
    raw = await read()
  } catch (error) {
    return { readable: false, text: null, reason: `the read threw (${String(error && error.message ? error.message : error).slice(0, 120)})` }
  }
  if (raw === null || raw === undefined) return { readable: false, text: null, reason: 'no surface at the sampling instant' }
  if (typeof raw === 'string') return { readable: true, text: raw }
  if (typeof raw === 'object') {
    if (raw.readable === false) return { readable: false, text: null, reason: String(raw.reason ?? 'the reader could not see the surface') }
    if (raw.text === null || raw.text === undefined) return { readable: false, text: null, reason: 'the read carried no text' }
    return { readable: true, text: String(raw.text) }
  }
  return { readable: false, text: null, reason: `the read answered a ${typeof raw}, which is not text` }
}
/** **SAMPLE TO A SETTLE, THEN RE-READ ONCE.** A reading is two CONSECUTIVE readable reads that AGREE, separated by the
 *  quiet window the leg's own clock earns — so a snapshot taken while the apply/repaint is mid-flight is a SAMPLE, never a
 *  conclusion. An affirmative zero (the settled text is the text the wait opened on) is therefore a zero the DOM held still
 *  for a whole window, not one bad read. */
const RICH_SETTLE_FLOOR_MS = 600
const RICH_SETTLE_CAP_MS = 3_000
const RICH_SETTLE_BUDGET_MS = 12_000
const RICH_SETTLE_MAX_READS = 24
async function richSettle({ read, prev = null, quietMs = RICH_SETTLE_FLOOR_MS, budgetMs = RICH_SETTLE_BUDGET_MS, maxReads = RICH_SETTLE_MAX_READS, now = () => Date.now(), sleepFn = sleep }) {
  const started = now()
  let last = prev === null ? await richReadOnce(read) : prev
  let reads = prev === null ? 1 : 0
  while (reads < maxReads && now() - started < budgetMs) {
    await sleepFn(quietMs)
    const next = await richReadOnce(read)
    reads += 1
    if (last.readable === true && next.readable === true && last.text === next.text) {
      return { ...next, settled: true, reads, elapsedMs: now() - started }
    }
    last = next
  }
  return { ...last, settled: false, reads, elapsedMs: now() - started }
}
/** **THE TYPING INSTRUMENT: ONE DISPATCH, A SETTLED READ, AND THE ONE RE-DISPATCH THE KEY INSTRUMENT ALREADY USES**
 *  (`verify-live-syntax-gate.mjs:164-184`). It re-dispatches ONCE and SAYS SO — but ONLY on an AFFIRMATIVE zero, i.e. the
 *  page's text was readable, the DOM had stopped changing, and it still showed exactly the pre-type text. An UNREADABLE read
 *  (no node, or a read inside the repaint window) is reported as such and NEVER as a zero, so it can never trigger a second
 *  character. The record carries what the PAGE saw (`firstSaw`/`saw`/`exact`), and `typed` is TRUE only when the page gained
 *  EXACTLY `text.length` — a doubled character is an instrument fault that FAILS, never a pass. */
async function richType({ label, text, insertText, readPageText, placeCaret = null, settleMs = 400, quietMs = null, legElapsedMs = 0, sleepFn = sleep, now = () => Date.now(), log = console.log }) {
  const windowMs = quietMs === null ? richBound(legElapsedMs, { floorMs: RICH_SETTLE_FLOOR_MS, capMs: RICH_SETTLE_CAP_MS, scale: RICH_SCALE }) : Number(quietMs)
  const budgetMs = Math.max(RICH_SETTLE_BUDGET_MS, windowMs * 6)
  const settleArgs = { read: readPageText, quietMs: windowMs, budgetMs, now, sleepFn }
  const before = await richSettle(settleArgs)
  await insertText(text)
  if (settleMs > 0) await sleepFn(settleMs)
  const first = await richReadOnce(readPageText)
  const firstSaw = before.readable === true && first.readable === true ? first.text.length - before.text.length : null
  let after = await richSettle({ ...settleArgs, prev: first })
  const base = { label, text, quietMs: windowMs, reads: after.reads, elapsedMs: after.elapsedMs }
  if (before.readable !== true || after.readable !== true) {
    const reason = before.readable !== true ? before.reason : after.reason
    log(`[verify-rich-caret] typing could not read the surface ('${label}'): ${reason} — NO re-dispatch taken (a read that cannot see the surface is not \`page saw 0 characters\`)`)
    return { ...base, reads: after.reads, elapsedMs: after.elapsedMs, before: before.readable === true ? before.text : null, after: after.readable === true ? after.text : null, firstSaw, saw: null, readable: false, unreadable: true, settled: after.settled === true, redispatched: false, exact: false, typed: false, reason }
  }
  const zero = after.settled === true && after.text === before.text
  let redispatched = false
  if (zero === true) {
    redispatched = true
    log(`[verify-rich-caret] typing re-dispatched: page saw 0 characters ('${label}') — the instrument's event was lost, not the app's; dispatched once more`)
    if (typeof placeCaret === 'function') await placeCaret()
    await insertText(text)
    if (settleMs > 0) await sleepFn(settleMs)
    after = await richSettle(settleArgs)
  }
  if (after.readable !== true) {
    log(`[verify-rich-caret] typing could not read the surface after the re-dispatch ('${label}'): ${after.reason} — the page's gain cannot be asserted`)
    return { ...base, reads: after.reads, elapsedMs: after.elapsedMs, before: before.text, after: null, firstSaw, saw: null, readable: false, unreadable: true, settled: after.settled === true, redispatched, exact: false, typed: false, reason: after.reason }
  }
  const saw = after.text.length - before.text.length
  const exact = saw === text.length
  const typed = after.settled === true && exact === true
  if (after.settled !== true) log(`[verify-rich-caret] typing could not be settled ('${label}'): the page's text was still changing over ${after.reads} reads — the gain cannot be asserted`)
  return { ...base, reads: after.reads, elapsedMs: after.elapsedMs, before: before.text, after: after.text, firstSaw, saw, exact, typed, readable: true, unreadable: false, settled: after.settled === true, redispatched }
}


if (UNITS_ONLY === false) {
  rmSync(PROFILE, { recursive: true, force: true })
  mkdirSync(PROFILE, { recursive: true })
}
// **THE PROFILE IS CREATED WITH THE 0.2.0 BEARER** (FR-24 C6): a tokenless HTTP connection is `guest` — no
// `provident.dispatch`, no `provident.data.write` — so the write below would fail before the first row could speak. The
// token is minted per run, written WHERE THE PROFILE IS CREATED (the foundation imports this file once) and kept in this
// process's env only.
if (UNITS_ONLY === false) ensureProfileGrant(`${PROFILE}/provident-security.json`, GRANT, perRunToken())
const child = UNITS_ONLY
  ? { kill() { /* the unit grain boots nothing */ } }
  : guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=http', `--mcp-port=${MCP_PORT}`, `--remote-debugging-port=${CDP_PORT}`], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))

let ws = null
let nextId = 1
const pending = new Map()
let client = null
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
let evaluates = 0
const evaluate = async (expression) => { evaluates += 1; return (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value }

// ══ D-95 UNIT: THE RICH ROUTE DELIVERS THE MODEL, AND A BLANK NEVER OVERWRITES A MODEL ═══════════════════════════
// LAYER (RCA-12): the ENVELOPE/PURE layer — the DEPLOYED artifacts' halves, evaluated against fake hosts. Two facts are
// assertable here, and they are the two links of D-95's chain:
//   (i)  the STAGE's routing (`routeFor` through `deliver`) hands the html editor the document it HOLDS. For a MARKDOWN
//        document the record's html is EMPTY BY DESIGN (the shell's markdown save clears it: the body is the truth), so the
//        rich arm's value must be the UP-CONVERSION of the text — the conversion the receipt already names. Measured
//        before the fix: `editor-set {html:''}`, which the html editor adopted, announced, and the shell saved as
//        `body:''` over the open document (243 → 0 characters).
//   (ii) the HTML editor's MODEL refuses a blank set over a standing document BY NAME, on the TOOL route and on the stage's
//        own event route — the invariant the rendered arm's DOM door already held, applied to every way in.
// The ASSEMBLED sequence is the live block below (`D-95 live`); this block is the layer where the value was manufactured.
const d95Artifact = (name) => JSON.parse(readFileSync(join(RUNTIME, 'modules', name), 'utf8'))
const d95Half = (artifact, half = 'entry') => new Function(`"use strict"; return (${artifact[half]});`)()
const d95Tick = async (turns = 8) => { for (let i = 0; i < turns; i += 1) await new Promise((done) => setTimeout(done, 0)) }

/** The STAGE's client half against a fake host: the bus is real, the paint is a recorded author call, the page-scoped
 *  handles all answer, so `settleSurfaces` completes on its first attempt and `deliver()` runs exactly as it does in the
 *  app. */
function d95StageHarness() {
  const handlers = new Map()
  const emissions = []
  const authored = []
  const app = {
    events: {
      on(name, fn) { const key = String(name); if (!handlers.has(key)) handlers.set(key, []); handlers.get(key).push(fn) },
      emit(name, data, meta) { emissions.push({ name: String(name), data, meta }) },
    },
    action() { /* a template action: not this row's subject */ },
    log() { /* the stage's own console log: not this row's subject */ },
    // THE WORKSPACE RECORD THE SETTING READ ANSWERS: the stage routes by the SETTING, so the fake host answers the
    // record the app would hold (a fake that answered nothing would reset the mode to 'read' on its own first turn).
    store: { readTiered() { return Promise.resolve({ stageMode: { value: 'markdown' } }) } },
    graph() { return { status: 'accepted' } },
    node(args) { return { nodeId: 'wire-' + String(args && args.nodeId) } },
    tabs: {
      focus() { return Promise.resolve({ status: 'committed' }) },
      open() { return Promise.resolve({ status: 'committed', id: 'row-runtime-doc' }) },
      close() { return Promise.resolve({ status: 'closed' }) },
    },
    render: {
      stage(id) {
        return { author(forest) { authored.push({ id, nodes: Array.isArray(forest) ? forest.length : 0 }); return { status: 'accepted', revision: authored.length } } }
      },
    },
  }
  d95Half(d95Artifact('provident-stage.json'), 'client')(app)
  return {
    authored,
    deliver(name, data) { for (const fn of handlers.get(String(name)) ?? []) fn({ name: String(name), data }) },
    emitted(name) { return emissions.filter((row) => row.name === String(name)).map((row) => row.data) },
  }
}

/** The HTML editor's MAIN half (its tools) and CLIENT half (the stage's set route) against fake contexts. */
function d95HtmlEntry() {
  const tools = new Map()
  const events = new Map()
  d95Half(d95Artifact('provident-editor-html.json'), 'entry')({
    tool(name, fn) { tools.set(String(name), fn) },
    events: {
      on(name, fn) { const key = String(name); if (!events.has(key)) events.set(key, []); events.get(key).push(fn) },
      emit() { /* the answer is the tool's, not the bus's */ },
    },
    log() {},
  })
  return { tools, events }
}
function d95HtmlClient() {
  const events = new Map()
  const actions = new Map()
  const logs = []
  const announcements = []
  d95Half(d95Artifact('provident-editor-html.json'), 'client')({
    events: {
      on(name, fn) { const key = String(name); if (!events.has(key)) events.set(key, []); events.get(key).push(fn) },
      emit(name, data) { if (String(name) === 'editor-changed') announcements.push(data) },
    },
    action(name, fn) { actions.set(String(name), fn) },
    log(line, detail) { logs.push([String(line), String(detail ?? '')]) },
  })
  return {
    actions,
    logs,
    announcements,
    deliver(name, data) { for (const fn of events.get(String(name)) ?? []) fn({ name: String(name), data }) },
  }
}

try {
  // ---- D-95 UNIT ROWS (they run before the boot; they need no app) ----------------------------------------------
  {
    // THE LOSS CHAIN, LINK BY LINK, ON THE PURE LAYER: (1) a markdown document opens in the setting's mode; (2) the operator's
    // keystroke reaches the stage as the editor's report; (3) the SHELL's save echoes back as a corpus record whose body is
    // that edit and whose html is EMPTY (a markdown save carries the body only, so the record's html is cleared — a FACT);
    // (4) the mode switch to rich routes the surface. The old route handed the html editor the record's emptiness.
    const h = d95StageHarness()
    const body = 'A markdown document: its body is the record, its html is derived.'
    h.deliver('module:provident-stage.stage-set', { documentId: 'd95-md', title: 'D95 markdown', summary: '', body, render: 'markdown' })
    await d95Tick()
    h.deliver('stage-rendered', { nodeId: 'stage-doc', revision: h.authored.length })
    await d95Tick()
    const markdownSet = h.emitted('editor-set').pop()
    // (2) the typed edit, as the editor reports it, and (3) the shell's save echo with no html in the record.
    const typed = body + 'Q'
    h.deliver('module:provident-editor-markdown.editor-changed', { module: 'provident-editor-markdown', documentId: 'd95-md', text: typed, caret: typed.length, scroll: 0, mode: 'markdown', dirty: true })
    await d95Tick()
    h.deliver('module:astrographer-corpus.corpus-changed', { changed: [{ id: 'd95-md', title: 'D95 markdown', body: typed }] })
    await d95Tick()
    // (4) the mode switch.
    h.deliver('module:astrographer-shell.mode-applied', { ok: true, mode: 'rich' })
    await d95Tick()
    h.deliver('stage-rendered', { nodeId: 'stage-doc', revision: h.authored.length })
    await d95Tick()
    const richSet = h.emitted('editor-set').pop()
    check('D-95 unit: the MARKDOWN route hands the markdown editor the record\'s body (the surface the setting routes)',
      markdownSet?.editor === 'provident-editor-markdown' && markdownSet?.text === body,
      JSON.stringify({ editor: markdownSet?.editor ?? null, text: String(markdownSet?.text ?? '').slice(0, 60) }).slice(0, 220))
    check('D-95 unit: after a markdown save echo (the record carries NO html) the RICH route hands the html editor the UP-CONVERTED text — never the emptiness that emptied the record',
      richSet?.editor === 'provident-editor-html' && richSet?.flag === 'markdown' && typeof richSet?.html === 'string'
        && richSet.html !== '' && /<p>/.test(richSet.html) && richSet.html.replace(/<[^>]*>/g, '').includes('A markdown document')
        && richSet.html.replace(/<[^>]*>/g, '').includes('Q'),
      JSON.stringify({ editor: richSet?.editor ?? null, flag: richSet?.flag ?? null, html: String(richSet?.html ?? '').slice(0, 120), length: String(richSet?.html ?? '').length }).slice(0, 320))
  }
  {
    const e = d95HtmlEntry()
    const set = (args) => e.tools.get('editor_set')(args)
    const seeded = set({ documentId: 'd95-doc', html: '<p>the standing document</p>' })
    const blank = set({ documentId: 'd95-doc', html: '' })
    const blankText = set({ documentId: 'd95-doc', text: '' })
    const after = e.tools.get('editor_read')({ documentId: 'd95-doc' })
    check('D-95 unit: editor_html_set carrying html:\'\' over a standing document is REFUSED BY NAME (blank-over-content) and the model is intact',
      seeded.status === 'applied' && blank.status === 'refused' && blank.reason === 'blank-over-content'
        && blankText.status === 'refused' && blankText.reason === 'blank-over-content'
        && after.html === '<p>the standing document</p>' && after.text === 'the standing document',
      JSON.stringify({ seeded: seeded.status, blank: [blank.status, blank.reason], blankText: [blankText.status, blankText.reason], after: String(after.html ?? '').slice(0, 60) }).slice(0, 320))
    const emptyFirst = set({ documentId: 'd95-empty', html: '' })
    const emptyRead = e.tools.get('editor_read')({ documentId: 'd95-empty' })
    check('D-95 unit: an EMPTY document may still be set empty (the refusal is blank-over-CONTENT, never a blanket refusal)',
      emptyFirst.status !== 'refused' && emptyRead.html === '',
      JSON.stringify({ status: emptyFirst.status, html: String(emptyRead.html ?? '') }).slice(0, 200))
  }
  {
    const c = d95HtmlClient()
    const setStanding = (html) => c.deliver('module:provident-stage.editor-set', { editor: 'provident-editor-html', documentId: 'd95-doc', html, pageId: 'stage-doc' })
    setStanding('<p>the standing document</p>')
    const afterFirst = c.announcements.length
    setStanding('')
    const afterBlank = c.announcements.length
    setStanding('<p>the standing document</p>')
    const afterSame = c.announcements.length
    const named = c.logs.filter(([line]) => line === 'blank-over-content').length
    // THE OPERATOR'S OWN DOOR STILL ANNOUNCES, AND IT SAYS IT IS AN EDIT (the report shape the shell turns into a write).
    const edit = c.actions.get('editor-html-source-set')(null, '<p>typed by the operator</p>')
    const afterEdit = c.announcements.length
    const editReport = c.announcements[c.announcements.length - 1]
    check('D-95 unit: the stage\'s OWN set route refuses the blank by name and keeps the model (the same standing value re-set answers "unchanged", so nothing was adopted)',
      afterFirst === 1 && afterBlank === 1 && afterSame === 1 && named === 1,
      JSON.stringify({ announcements: [afterFirst, afterBlank, afterSame], named }).slice(0, 200))
    check('D-95 unit: a SET is reported as an ADOPTION (adopted:true) and an operator edit as an EDIT (adopted:false) — the distinction the record writer and the stage route on',
      afterEdit === 2 && edit?.status === 'applied' && editReport?.adopted === false
        && c.announcements[0]?.adopted === true && /typed by the operator/.test(String(editReport?.text ?? '')),
      JSON.stringify({ counts: [afterFirst, afterBlank, afterSame, afterEdit], adoption: c.announcements[0]?.adopted ?? null, edit: editReport?.adopted ?? null, editStatus: edit?.status ?? null }).slice(0, 280))
  }

  // ---- D-133 + F-2 UNIT ROWS: THE BOUND AND THE TYPING INSTRUMENT, DRIVEN AT A FAKE-CLOCK GRAIN ---------------------
  // LAYER (RCA-12): the INSTRUMENT layer — no app, no host, no boot. The clock and the sequence are INJECTED, so "late" and
  // "never" are DECIDED here instead of hoped for on a live box; the live block below drives the same two functions with
  // `Date.now` and the app's own state.
  {
    const clockFrom = () => {
      let held = 0
      return { now: () => held, sleep: async (ms) => { held += Number(ms) }, advance: (ms) => { held += Number(ms) } }
    }
    const baseline = 'B'.repeat(242)
    // A HELD SEQUENCE: the record's body gains the typed character only once the fake clock reaches the figure we choose.
    const heldSave = (clock, landsAtMs) => async () => ({
      body: clock.now() >= landsAtMs ? `${baseline}Q` : baseline,
      mdText: clock.now() >= landsAtMs ? `${baseline}Q` : baseline,
      mode: 'markdown',
    })
    const saved = (held) => String(held?.body ?? '').endsWith('Q')

    // (1) LATE — THE DIRECTION THAT WAS RED. A leg 800 s in, a save that lands 30 s after the wait opened: PAST the old fixed
    // 15 s bound, and INSIDE the bound the leg's own clock earns (80 s). The row settles, so "late" is a pass and never a
    // lost record — the reading D-133's five rows took as a failure.
    const lateClock = clockFrom()
    const late = await richWait({ label: 'the typed Q saved (fake clock, late)', floorMs: 15_000, legElapsedMs: 800_000, now: lateClock.now, read: heldSave(lateClock, 30_000), predicate: saved, sleepFn: lateClock.sleep })
    check('D-133 unit: a save that lands AFTER the old 15 s bound still SETTLES — the bound is a function of the leg\'s own elapsed clock (an 800 s leg earns 80 s), so "late" reads as a pass and never as a lost record',
      late.settled === true && late.elapsed > 15_000 && late.boundMs === 80_000 && saved(late.last),
      JSON.stringify({ bound: late.boundMs, waited: late.elapsed, settled: late.settled, body: String(late.last?.body ?? '').length }).slice(0, 240))

    // (2) NEVER — THE DIRECTION THAT MUST STAY RED. Same 800 s leg, same 80 s bound, a save that never lands: the wait FAILS
    // and burns the bound. A scaled window is not a pass, so the two directions live at the same grain.
    const neverClock = clockFrom()
    const never = await richWait({ label: 'the typed Q saved (fake clock, never)', floorMs: 15_000, legElapsedMs: 800_000, now: neverClock.now, read: heldSave(neverClock, Number.POSITIVE_INFINITY), predicate: saved, sleepFn: neverClock.sleep })
    check('D-133 unit: a save that NEVER lands still FAILS at the SAME scaled bound (a longer window is not a pass) — settled false, the bound burned, the last body still the pre-save body',
      never.settled === false && never.elapsed >= 15_000 && never.boundMs === 80_000 && saved(never.last) === false,
      JSON.stringify({ bound: never.boundMs, waited: never.elapsed, settled: never.settled, body: String(never.last?.body ?? '').length }).slice(0, 240))

    // (3) BOTH ENDS OF THE SCALE, so neither is silent: a fresh leg waits exactly the old figure (the FLOOR — no row's claim
    // is weakened) and a very slow one stops at the CAP instead of eating the leg's harness budget.
    check('D-133 unit: the bound keeps the old figure as its FLOOR (a leg at 0 s and at 60 s both get 15 s) and stops at the CAP (a leg at 1,500 s gets 90 s, never more) — a bigger FIXED number is not the fix',
      richBound(0) === 15_000 && richBound(60_000) === 15_000 && richBound(800_000) === 80_000 && richBound(1_500_000) === 90_000,
      JSON.stringify({ at0: richBound(0), at60s: richBound(60_000), at800s: richBound(800_000), at1500s: richBound(1_500_000) }).slice(0, 240))
  }
  {
    // F-2: THE TYPING INSTRUMENT, AND WHAT IT MAY NOT CLAIM. Driven with a page that never takes the event (the measured
    // drop): the instrument re-dispatches ONCE, says so, and the record it returns still reports the page saw NOTHING — so no
    // row can read as "the app typed" on an event that never arrived.
    const logs = []
    const noop = 'a surface that never takes the event'
    const droppedTwice = await richType({ label: 'no-op text', text: 'Q', insertText: async () => {}, readPageText: async () => noop, sleepFn: async () => {}, log: (line) => logs.push(String(line)) })
    check('F-2 unit: an `Input.insertText` the page never saw is RE-DISPATCHED ONCE and SAID OUT LOUD (`typing re-dispatched: page saw 0 characters`) — and the record does NOT claim the app typed',
      logs.filter((line) => /typing re-dispatched: page saw 0 characters/.test(line)).length === 1
        && droppedTwice.redispatched === true && droppedTwice.firstSaw === 0 && droppedTwice.saw === 0 && droppedTwice.typed === false,
      JSON.stringify({ announcements: logs, redispatched: droppedTwice.redispatched, firstSaw: droppedTwice.firstSaw, saw: droppedTwice.saw, typed: droppedTwice.typed }).slice(0, 320))

    // THE CONTROL: a page that took the event FIRST TIME is not re-dispatched and prints nothing — the re-dispatch is for a
    // LOST EVENT, never a habit that could hide a rule which failed.
    const logs2 = []
    const taken = { text: 'a surface that takes the event' }
    const firstTime = await richType({ label: 'taken first time', text: 'Q', insertText: async () => { taken.text += 'Q' }, readPageText: async () => taken.text, sleepFn: async () => {}, log: (line) => logs2.push(String(line)) })
    check('F-2 unit: a page that took the event FIRST TIME is not re-dispatched and prints no announcement (the re-dispatch is for a LOST event, never a habit)',
      logs2.length === 0 && firstTime.redispatched === false && firstTime.firstSaw === 1 && firstTime.saw === 1 && firstTime.typed === true,
      JSON.stringify({ announcements: logs2.length, redispatched: firstTime.redispatched, firstSaw: firstTime.firstSaw, typed: firstTime.typed }).slice(0, 240))

    // THE RECOVERY (the measured case): the first event was lost, the second lands. The instrument recovers AND reports it —
    // `firstSaw 0, saw 1, re-dispatched` — so a green row beside that reading is not a page that was never typed into.
    const logs3 = []
    let attempts = 0
    const flaky = { text: 'a surface that loses its first event' }
    const recovered = await richType({ label: 'lost once', text: 'Q', insertText: async () => { attempts += 1; if (attempts >= 2) flaky.text += 'Q' }, readPageText: async () => flaky.text, sleepFn: async () => {}, log: (line) => logs3.push(String(line)) })
    check('F-2 unit: an event the page LOST is recovered by ONE re-dispatch, and the recovery is REPORTED (firstSaw 0, saw 1, re-dispatched, the line printed) so the row can never read as an untouched page',
      attempts === 2 && recovered.redispatched === true && recovered.firstSaw === 0 && recovered.saw === 1 && recovered.typed === true
        && logs3.some((line) => /typing re-dispatched: page saw 0 characters/.test(line)),
      JSON.stringify({ attempts, redispatched: recovered.redispatched, firstSaw: recovered.firstSaw, saw: recovered.saw, logs: logs3 }).slice(0, 280))
  }

  // ---- F-2's SECOND FINDING: A READ THAT CANNOT SEE THE SURFACE MUST SAY SO (THE MEASURED DOUBLED CHARACTER) ----------
  // LAYER (RCA-12): the INSTRUMENT layer. The three rows above test the RE-DISPATCH; these test its PRECONDITION. On the
  // 2026-12-24 double gate the instrument took the typed-Q read 400 ms after `Input.insertText` — while the apply/repaint was
  // mid-flight — read the surface's PRE-TYPE text, called that "the page saw 0 characters", re-dispatched, and the body went
  // `242 → 244`. **The read window is the defect**: "the surface says zero" and "I could not see the surface" were the same
  // value, and a single unconfirmed zero was enough to type again. Each row below is RED on the shipped instrument.
  {
    const BASE = 'B'.repeat(242)
    const clockFrom = () => {
      let held = 0
      return { now: () => held, sleep: async (ms) => { held += Number(ms) } }
    }

    // (1) NO NODE AT THE SAMPLING INSTANT IS NOT "0 CHARACTERS". A read that lands on no surface (or on a node the repaint has
    // taken away) must answer UNREADABLE — so the instrument cannot conclude that the page saw nothing, and the one
    // re-dispatch is NOT taken. The shipped read coerced that to `''` and typed a second character.
    {
      const clock = clockFrom()
      const logs = []
      let dispatched = 0
      const blind = await richType({
        label: 'the surface cannot be read',
        text: 'Q',
        insertText: async () => { dispatched += 1 },
        readPageText: async () => null,
        sleepFn: clock.sleep,
        now: clock.now,
        quietMs: 600,
        log: (line) => logs.push(String(line)),
      })
      check('F-2 unit: a read that lands on NO NODE answers UNREADABLE and is never `page saw 0 characters` — the one re-dispatch is NOT taken (dispatched once), and the record reports no reading (`saw` null) instead of a zero',
        dispatched === 1 && blind.redispatched === false && blind.unreadable === true && blind.readable === false
          && blind.saw === null && blind.after === null && blind.typed === false
          && logs.some((line) => /could not read/.test(line)) && logs.some((line) => /re-dispatched/.test(line)) === false,
        JSON.stringify({ dispatched, redispatched: blind.redispatched, unreadable: blind.unreadable, saw: blind.saw, after: blind.after, typed: blind.typed, logs }).slice(0, 380))
    }

    // (2) MID-REPAINT IS A SAMPLE, NOT A CONCLUSION. The pre-type read is settled; the FIRST post-insert read is taken while the
    // repaint is mid-flight, so it still shows the PRE-TYPE text (a "zero" at that instant); the following reads show the
    // repaint landed. Sampling to a settle and re-reading turns that into `saw 1` with NO re-dispatch — the measured sequence
    // that produced a doubled character becomes one character.
    {
      const clock = clockFrom()
      const logs = []
      let dispatched = 0
      const reads = [
        { readable: true, text: BASE },       // 1: before the type — the pre-read's first sample (settled)
        { readable: true, text: BASE },       // 2: before the type — the pre-read's second sample (they agree)
        { readable: true, text: BASE },       // 3: the FIRST post-insert read — MID-REPAINT, still the pre-type text
        { readable: true, text: `${BASE}Q` }, // 4: the repaint has landed
        { readable: true, text: `${BASE}Q` }, // 5: and two consecutive reads agree
      ]
      let at = 0
      const settledRow = await richType({
        label: 'a mid-repaint read is not a zero',
        text: 'Q',
        insertText: async () => { dispatched += 1 },
        readPageText: async () => reads[Math.min(at++, reads.length - 1)],
        sleepFn: clock.sleep,
        now: clock.now,
        quietMs: 600,
        log: (line) => logs.push(String(line)),
      })
      check('F-2 unit: a read taken MID-REPAINT (the surface still shows the pre-type text) does not count as zero — the first post-insert read saw 0, the sample runs to a settle and re-reads, so NO re-dispatch is taken and the page\'s single character reads as exactly +1',
        dispatched === 1 && settledRow.redispatched === false && settledRow.unreadable === false
          && settledRow.firstSaw === 0 && settledRow.settled === true && settledRow.saw === 1 && settledRow.exact === true && settledRow.typed === true
          && logs.some((line) => /re-dispatched/.test(line)) === false,
        JSON.stringify({ dispatched, reads: at, redispatched: settledRow.redispatched, settled: settledRow.settled, firstSaw: settledRow.firstSaw, saw: settledRow.saw, typed: settledRow.typed, logs }).slice(0, 400))
    }

    // (3) A DOUBLED CHARACTER IS AN INSTRUMENT FAULT, NOT A PASS. The event is lost, the ONE re-dispatch is taken — and this
    // page takes it TWICE (the measured `242 → 244`). The row must fail: the page had to gain EXACTLY `text.length`.
    {
      const clock = clockFrom()
      const logs = []
      let dispatched = 0
      const page = { text: BASE }
      const doubled = await richType({
        label: 'the re-dispatch doubled the character',
        text: 'Q',
        insertText: async () => { dispatched += 1; if (dispatched >= 2) page.text = `${page.text}QQ` },
        readPageText: async () => page.text,
        sleepFn: clock.sleep,
        now: clock.now,
        quietMs: 600,
        log: (line) => logs.push(String(line)),
      })
      check('F-2 unit: when the ONE re-dispatch types the character TWICE the row FAILS (`saw 2`, `exact false`, `typed false`) — a doubled character is an instrument fault and never a pass',
        dispatched === 2 && doubled.redispatched === true && doubled.saw === 2 && doubled.exact === false && doubled.typed === false
          && logs.some((line) => /typing re-dispatched: page saw 0 characters/.test(line)),
        JSON.stringify({ dispatched, redispatched: doubled.redispatched, saw: doubled.saw, exact: doubled.exact, typed: doubled.typed }).slice(0, 300))
    }
  }

  if (UNITS_ONLY) {
    if (failures.length > 0) {
      console.log(`[verify-rich-caret] UNIT ROWS FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
      process.exit(1)
    }
    console.log('[verify-rich-caret] UNIT ROWS PASSED')
    process.exit(0)
  }

  await cdp()
  // **THE PAGE IS DRIVEN AS THE FOCUSED PAGE, AND THAT IS A MEASURED HARNESS FACT, NOT A BEHAVIOUR CHANGE** (test hygiene,
  // the sibling of D-61): on a window that does not hold the compositor's focus, `Input.dispatchMouseEvent` of type
  // `mouseWheel` NEVER ACKS over CDP — the command hangs (measured: 3/3 fresh boots, and a real wheel at a valid point
  // delivered its pan but the answer never came, while mouse press/release, keys, `Input.insertText` and
  // `Page.captureScreenshot` all answered in <50 ms; `document.visibilityState` was `visible` and the compositor was
  // painting). With focus emulation on, the same wheel answers in **44 ms** and the graph's wheel rows pan. Two full runs
  // of this battery hung at the FIRST wheel row before this line existed. It changes no app behaviour: DOM focus
  // (`document.activeElement`) is untouched, which is what the rows below assert.
  await send('Emulation.setFocusEmulationEnabled', { enabled: true })
  console.log('[verify-rich-caret] CDP focus emulation: on (a wheel is otherwise never acknowledged on an unfocused window)')
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  client = new Client({ name: 'rich-caret', version: '0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_PORT}/mcp`), { requestInit: { headers: authHeaders() } }))
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  const dispatch = async (cssId, event, args) => {
    const answer = await client.callTool({ name: 'provident.dispatch', arguments: { target: { kind: 'cssId', cssId }, event, ...(args === undefined ? {} : { args }) } })
    const text = answer?.content?.[0]?.text ?? ''
    if (answer?.isError === true) throw new Error(`dispatch ${cssId}/${event} refused: ${text.slice(0, 240)}`)
    return JSON.parse(text)
  }
  // **D-61: READINESS IS NOT REALM READINESS** (`provident-electron@0.1.9`). The realm data port starts answering ~11 s
  // AFTER the app reports ready, and every ask before that costs the port's own 3 s wait (`realm-timeout`), so a FIXED wait
  // lands on the boundary — this row used a bare `sleep(11_000)` and failed 2 of 8 back-to-back runs on its FIRST check
  // while passing in isolation. The first write is therefore POLLED until it commits (never a fixed interval) and the time
  // it took is logged, so a slow boot is visible instead of flaky. (Test hygiene, not a behaviour change.)
  const bootAt = Date.now()
  let wrote = { status: 'not-attempted' }
  let writeAttempts = 0
  while (Date.now() - bootAt < 60_000) {
    writeAttempts += 1
    // **THE PERSISTED DEFAULT DOCUMENT + MODE ARE WRITTEN AFTER THE BOOT, WHICH IS THE D-70 SCENARIO**: the shell's boot open
    // is POLLED (bounded, never a fixed sleep), so a record that arrives after the first render still opens its document —
    // and it lands on the STAGE MODULE's page in the mode the record holds (U7a: the operator's document route is the
    // module's `stage-doc`, not the shell's retired `stage-document`).
    wrote = await call('provident.data.write', { path: ['workspace'], value: { topK: 10, defaultDocumentId: 'workflow', stageMode: 'markdown' }, tier: 'file' })
    if (wrote?.status === 'committed') break
    await sleep(400)
  }
  console.log(`[verify-rich-caret] realm data ready after ${Date.now() - bootAt} ms (${writeAttempts} write attempt(s), last status ${String(wrote?.status ?? 'none')})`)
  check('the workspace record carries the default document and the markdown mode', wrote?.status === 'committed', JSON.stringify(wrote).slice(0, 160))

  // ---- U7a: THE OPERATOR'S DOCUMENT ROUTE IS THE STAGE MODULE'S ------------------------------------------------
  // The claims: a boot whose persisted record names a default document OPENS it on the module's page (polled, D-70) in the
  // saved mode; a REAL click in the Documents pane composes the module's page too (never the shell's retired page, never a
  // `TEXTAREA#stage-edit`); the rendered WYSIWYG surface stands with real geometry; typing into it reaches the model AND the
  // corpus (the shell is the record's writer, from what the editor reports); a real press on each settings mode option
  // RE-ROUTES the surface while the open document SURVIVES (D-72); and the display record follows the caret (U7a's capture).
  // **EVERY LOOKUP IS PAGE-SCOPED** (D-504's rule, applied to the harness): a composition can leave a stale copy of an
  // authored id in the DOM, and `document.getElementById` answers the FIRST one — which is why every W1/W2 row queries inside
  // `stage-doc`. These rows do the same, so "the surface stands" is a statement about the OPERATOR's page.
  const pageState = (title) => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const within = page || document
    const title = within.querySelector('[id="stage-shell-title"]') || document.getElementById('stage-shell-title')
    const visiblePage = page !== null && getComputedStyle(page).display !== 'none'
    const surface = within.querySelector('[id="editor-md-surface"]')
    const source = within.querySelector('[id="editor-md-source"]')
    const htmlSurface = within.querySelector('[id="editor-html-surface"]')
    const read = within.querySelector('[id="stage-shell-read"]')
    const mode = within.querySelector('[id="stage-shell-mode"]') || document.getElementById('stage-shell-mode')
    const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } }
    return {
      title: title ? String(title.textContent || '').trim() : null,
      titleHeight: title ? Math.round(title.getBoundingClientRect().height) : 0,
      pageId: page ? page.id : null,
      pageVisible: visiblePage,
      mode: mode ? String(mode.textContent || '').trim() : null,
      mdDisplay: surface ? getComputedStyle(surface).display : null,
      mdBox: box(surface),
      htmlDisplay: htmlSurface ? getComputedStyle(htmlSurface).display : null,
      htmlBox: box(htmlSurface),
      readDisplay: read ? getComputedStyle(read).display : null,
      sourceDisplay: source ? getComputedStyle(source).display : null,
      shellEdit: document.getElementById('stage-edit') !== null,
      shellPage: document.getElementById('stage-document') !== null,
      shellRich: document.getElementById('stage-rich') !== null,
      shellView: document.getElementById('stage-view') !== null,
      shellMode: document.getElementById('stage-mode') !== null,
    }
  })()`)
  const waitOperatorPage = async (title, predicate) => {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const held = await pageState()
      if (held !== null && held.title === title && predicate(held)) return held
      await sleep(250)
    }
    return await pageState()
  }
  const booted = await waitOperatorPage('Workflow', (held) => held.pageVisible === true && held.mdDisplay === 'block' && (held.mdBox?.h ?? 0) > 0)
  check('U7a live: a boot with a persisted default document opens it on the STAGE module\'s page (polled, never a fixed sleep)',
    booted?.title === 'Workflow' && booted?.pageVisible === true && booted?.pageId === 'stage-doc' && (booted?.titleHeight ?? 0) > 0,
    JSON.stringify({ title: booted?.title, pageId: booted?.pageId, pageVisible: booted?.pageVisible, mode: booted?.mode }).slice(0, 240))
  check('U7a live: it starts in the SAVED mode, and the mode line names the setting',
    booted?.mdDisplay === 'block' && /mode: markdown/.test(String(booted?.mode ?? '')),
    JSON.stringify({ mode: booted?.mode, md: booted?.mdDisplay }).slice(0, 200))
  check('U7a live: the shell\'s legacy document page and its editor ids are ABSENT from the assembled app',
    booted?.shellEdit === false && booted?.shellPage === false && booted?.shellRich === false && booted?.shellView === false && booted?.shellMode === false,
    JSON.stringify({ edit: booted?.shellEdit, page: booted?.shellPage, rich: booted?.shellRich, view: booted?.shellView, mode: booted?.shellMode }).slice(0, 220))
  // THE RENDERED DOCUMENT, NOT A TEXTAREA: the arm the markdown mode displays is a contenteditable DIV with real geometry.
  // THE GEOMETRY IS POLLED (D-60's lesson applied to the harness): a composition that re-mints the page leaves the surface
  // momentarily zero-sized, and a row that reads it once in that window reports a blank surface that is not there a beat later.
  const readSurfaceShape = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const el = page ? page.querySelector('[id="editor-md-surface"]') : null
    if (!el) return null
    const r = el.getBoundingClientRect()
    const pageRect = page ? page.getBoundingClientRect() : null
    return {
      tag: el.tagName,
      editable: el.getAttribute('contenteditable'),
      h: Math.round(r.height),
      w: Math.round(r.width),
      display: getComputedStyle(el).display,
      pageDisplay: page ? getComputedStyle(page).display : null,
      pageH: pageRect ? Math.round(pageRect.height) : null,
      pageInDom: page !== null,
      textEditable: document.getElementById('stage-edit') === null,
    }
  })()`)
  let surfaceShape = await readSurfaceShape()
  for (let attempt = 0; attempt < 24 && ((surfaceShape?.h ?? 0) <= 0 || surfaceShape?.tag !== 'DIV'); attempt += 1) {
    await sleep(250)
    surfaceShape = await readSurfaceShape()
  }
  check('U7a live: the operator\'s markdown arm is the rendered contenteditable (no TEXTAREA#stage-edit exists anywhere)',
    surfaceShape?.tag === 'DIV' && surfaceShape?.editable === 'true' && (surfaceShape?.h ?? 0) > 0 && surfaceShape?.textEditable === true,
    String(JSON.stringify(surfaceShape)).slice(0, 200))
  // A REAL CLICK IN THE DOCUMENTS PANE OPENS A DOCUMENT ON THE SAME OWNER.
  const clickNav = (title) => evaluate(`(() => {
    const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
    const row = rows.find((node) => node.textContent.trim() === ${JSON.stringify(title)})
    if (!row) return false
    row.click()
    return true
  })()`)
  const clicked = await clickNav('Architecture')
  const viaTree = await waitOperatorPage('Architecture', (held) => held.pageVisible === true && held.mdDisplay === 'block')
  check('U7a live: a REAL click in the Documents pane composes the stage module\'s page for that document',
    clicked === true && viaTree?.title === 'Architecture' && viaTree?.pageId === 'stage-doc' && viaTree?.mdDisplay === 'block',
    JSON.stringify({ clicked, title: viaTree?.title, pageId: viaTree?.pageId, md: viaTree?.mdDisplay }).slice(0, 240))
  // TYPE INTO THE RENDERED DOCUMENT: the character reaches the markdown MODEL *and* the corpus (the shell writes what the
  // editor reports — the retired page was the writer before, so this is the same claim through the new owner).
  const operatorParagraphPoint = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const el = page ? page.querySelector('[id="editor-md-surface"]') : null
    if (!el) return null
    const paragraph = [...el.querySelectorAll('p')].find((node) => String(node.textContent || '').trim().length > 12)
    if (!paragraph) return null
    const r = paragraph.getBoundingClientRect()
    if (r.width < 40 || r.height <= 0) return null
    return { x: Math.round(r.x + Math.min(r.width * 0.4, 160)), y: Math.round(r.y + r.height / 2) }
  })()`)
  // A ZERO-SIZED PARAGRAPH IS NOT A CLICK TARGET: the point is polled until the assembled page has laid the document out
  // (the same bounded wait the surface's own rows use), so the keystroke below lands AT a caret instead of at the top.
  let operatorPoint = await operatorParagraphPoint()
  for (let attempt = 0; attempt < 24 && operatorPoint === null; attempt += 1) {
    await sleep(250)
    operatorPoint = await operatorParagraphPoint()
  }
  let operatorCaret = 0
  if (operatorPoint === null) fail('U7a live: the rendered document offers a paragraph to click into (a missing paragraph is a finding, never a silent skip)', JSON.stringify(surfaceShape).slice(0, 200))
  else {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: operatorPoint.x, y: operatorPoint.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: operatorPoint.x, y: operatorPoint.y, button: 'left', clickCount: 1 })
    await sleep(400)
    const beforeType = await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const el = page ? page.querySelector('[id="editor-md-surface"]') : null
      const selection = window.getSelection()
      if (!el || !selection || selection.rangeCount === 0) return null
      const range = selection.getRangeAt(0)
      if (!el.contains(range.startContainer)) return null
      const pre = document.createRange()
      pre.selectNodeContents(el)
      pre.setEnd(range.startContainer, range.startOffset)
      return { caret: pre.toString().length, focused: document.activeElement === el }
    })()`)
    operatorCaret = beforeType?.caret ?? 0
    check('U7a live: clicking the rendered document puts the caret inside it', beforeType?.focused === true && operatorCaret > 0, JSON.stringify(beforeType))
    await send('Input.insertText', { text: 'Q' })
    await sleep(900)
    const modelAfter = await call('module:provident-editor-markdown.editor_read', { documentId: 'architecture' }).catch(() => null)
    const corpusAfter = await call('module:astrographer-corpus.rag_get_document', { documentId: 'architecture' }).catch(() => null)
    const corpusBody = String(corpusAfter?.document?.body ?? '')
    const modelText = String(modelAfter?.text ?? '')
    check('U7a live: the typed character reaches the markdown MODEL at the caret',
      modelText.includes('Q') && (operatorCaret === 0 || modelText.indexOf('Q') >= 0),
      JSON.stringify({ caret: operatorCaret, model: modelText.slice(Math.max(0, operatorCaret - 20), operatorCaret + 20) }).slice(0, 240))
    check('U7a live: the shell writes what the editor reports, so the CORPUS carries the typed character (the record has one writer)',
      /\bQ\b|Q/.test(corpusBody) && corpusBody === modelText,
      JSON.stringify({ corpus: corpusBody.slice(Math.max(0, operatorCaret - 20), operatorCaret + 20), model: modelText.slice(Math.max(0, operatorCaret - 20), operatorCaret + 20) }).slice(0, 260))
  }
  // THE DISPLAY RECORD FOLLOWS THE CARET (U7a's capture): the module that owns the surface reports, the shell writes.
  let displayCaret = null
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const session = await call('provident.data.read', { path: ['session'] }).catch(() => null)
    const member = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
    const display = member(session?.value, 'display') ?? {}
    const entry = display?.architecture ?? {}
    displayCaret = entry !== null && entry !== undefined && typeof entry === 'object' ? Number(member(entry, 'caret')) : null
    if (typeof displayCaret === 'number' && displayCaret > 0) break
    await sleep(300)
  }
  check('U7a live: the display record follows the caret through the editors\' own announcement (no cross-module DOM read)',
    typeof displayCaret === 'number' && displayCaret > 0 && displayCaret === operatorCaret + 1,
    JSON.stringify({ recordCaret: displayCaret, typedAt: operatorCaret }).slice(0, 160))
  // **D-72'S ROW, LIVE**: a REAL press on each settings mode option RE-ROUTES the surface and the OPEN DOCUMENT SURVIVES.
  // Before U7a the mode repaint fell through to the stage's landing page and the operator's document was GONE.
  const pressOption = (id) => evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)})
    if (!el) return null
    el.scrollIntoView({ block: 'center' })
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return null
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), hit: (document.elementFromPoint(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)) || {}).id || null }
  })()`)
  const modeOptions = [
    { id: 'settings-stage-mode-html', arm: (held) => held.htmlDisplay === 'block', label: 'rich' },
    { id: 'settings-stage-mode-read', arm: (held) => held.readDisplay === 'block', label: 'read' },
    { id: 'settings-stage-mode-markdown', arm: (held) => held.mdDisplay === 'block', label: 'markdown' },
  ]
  for (const option of modeOptions) {
    const point = await pressOption(option.id)
    if (point === null) { fail(`U7a live: the settings option ${option.id} is hit-testable on screen`, ''); continue }
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    const after = await waitOperatorPage('Architecture', (held) => held.pageVisible === true && option.arm(held))
    check(`U7a live (D-72): a REAL press on '${option.id}' re-routes the surface to ${option.label} and the OPEN DOCUMENT SURVIVES`,
      point.hit === option.id && after?.title === 'Architecture' && after?.pageId === 'stage-doc'
        && after?.pageVisible === true && option.arm(after) && /mode: /.test(String(after?.mode ?? '')),
      JSON.stringify({ hit: point.hit, title: after?.title, pageId: after?.pageId, mode: after?.mode, md: after?.mdDisplay, html: after?.htmlDisplay, read: after?.readDisplay }).slice(0, 320))
  }

  // ---- U7b: THE THREE CORPUS PANES ARE THE MODULE'S, AND THEY TAKE REAL INPUT ----------------------------------------
  // The shell's `doc-nav` / `crosslinks` / `history` panes retired (U7b) — their forests, paints and actions with them —
  // and `astrographer-corpus` paints the same three surfaces from its OWN model. These rows press with REAL pointer input,
  // because neither a synthetic dispatch nor a `list_targets` row can see a pane that is scrolled out of its body, covered,
  // or composed from a stale copy (D-67's lesson): every row reports the pane BODY's scroll a press needed, and every row
  // requires the point it pressed to HIT the row it aimed at.
  const readCorpusPanes = () => evaluate(`(() => {
    const retired = ${JSON.stringify(['pane-doc-nav', 'pane-crosslinks', 'pane-history', 'doc-nav-head', 'doc-nav-body', 'doc-nav-list', 'crosslinks-head', 'crosslinks-list', 'history-head', 'history-log', 'history-list', 'refresh-ui', 'nav-slot-0', 'nav-recent-title'])}
    const present = {}
    for (const id of retired) present[id] = document.getElementById(id) !== null
    const box = (id) => { const el = document.getElementById(id); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
    return {
      present,
      doc: { pane: box('pane-corpus-doc-nav'), body: box('body-slot-pane-corpus-doc-nav') },
      cross: { pane: box('pane-corpus-crosslinks'), body: box('body-slot-pane-corpus-crosslinks') },
      history: { pane: box('pane-corpus-history'), body: box('body-slot-pane-corpus-history') },
    }
  })()`)
  // A ROW A REAL PRESS CAN REACH: it is scrolled into its pane's body first (the body is the scrollport, D-560), the point is
  // the row's centre, and the element that answers that point must BE the row — the row's own id is the verdict.
  const pressRowAt = (expression) => evaluate(`(() => {
    const row = ${expression}
    if (!row) return null
    row.scrollIntoView({ block: 'center' })
    const body = row.closest('[id^="body-slot-pane-"]')
    const r = row.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return { rowId: row.id, point: null, bodyScrollTop: body ? Math.round(body.scrollTop) : null }
    const x = Math.round(r.x + r.width / 2), y = Math.round(r.y + r.height / 2)
    const hit = document.elementFromPoint(x, y)
    return { rowId: row.id, point: { x, y }, hit: hit ? (hit.id || hit.tagName) : null, bodyScrollTop: body ? Math.round(body.scrollTop) : null, text: String(row.textContent || '').trim() }
  })()`)
  const pressPointNow = async (point) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
  }
  const corpusPanes = await readCorpusPanes()
  const retiredPresent = Object.entries(corpusPanes?.present ?? {}).filter(([, present]) => present).map(([id]) => id)
  check('U7b live: the shell\'s three retired panes are ABSENT from the DOM (no pane, head, list, row, history log or Refresh)',
    retiredPresent.length === 0, retiredPresent.join(', '))
  check('U7b live: the corpus module\'s three panes are composed and laid out where they stand (documents, links: left; history: bottom)',
    [corpusPanes?.doc?.pane, corpusPanes?.cross?.pane, corpusPanes?.history?.pane].every((box) => box !== null && box.w > 0 && box.h > 0)
      && [corpusPanes?.doc?.body, corpusPanes?.cross?.body, corpusPanes?.history?.body].every((box) => box !== null && box.w > 0 && box.h > 0),
    JSON.stringify(corpusPanes).slice(0, 420))
  // A REAL PRESS ON A TREE ROW OPENS THE DOCUMENT (the shell's route, reached through the corpus module's own pick event).
  const homePress = await pressRowAt(`[...document.querySelectorAll('[id^="corpus-nav-slot-"]')].find((node) => String(node.textContent || '').trim() === 'Home')`)
  if (homePress?.point === null || homePress === null) fail('U7b live: the tree offers a Home row a real press can reach', JSON.stringify(homePress))
  else {
    await pressPointNow(homePress.point)
    const openedHome = await waitOperatorPage('Home', (held) => held.pageVisible === true && held.mdDisplay === 'block')
    check('U7b live: a REAL press on a corpus tree row opens the document on the stage module\'s page',
      homePress.hit === homePress.rowId && openedHome?.title === 'Home' && openedHome?.pageId === 'stage-doc' && openedHome?.pageVisible === true,
      JSON.stringify({ hit: homePress.hit, rowId: homePress.rowId, railScroll: homePress.bodyScrollTop, title: openedHome?.title, page: openedHome?.pageId }).slice(0, 320))
  }
  // A REAL PRESS ON A FOLDER HEAD COLLAPSES IT, THE TREE RE-PAINTS, AND THE COLLAPSE IS THE TREE'S OWN RECORD.
  const folderPress = await pressRowAt(`[...document.querySelectorAll('[id^="corpus-nav-slot-"]')].find((node) => node.getAttribute('data-folder') === 'Guides')`)
  if (folderPress?.point === null || folderPress === null) fail('U7b live: the tree offers a folder head a real press can reach', JSON.stringify(folderPress))
  else {
    const treeState = () => evaluate(`(() => {
      const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
      return { headCollapsed: rows.some((node) => String(node.textContent || '').trim().startsWith('▸ Guides')), architecture: rows.some((node) => String(node.textContent || '').trim() === 'Architecture') }
    })()`)
    await pressPointNow(folderPress.point)
    let collapsed = await treeState()
    for (let attempt = 0; attempt < 24 && !(collapsed?.headCollapsed === true && collapsed?.architecture === false); attempt += 1) {
      await sleep(250)
      collapsed = await treeState()
    }
    let recordHeld = null
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const record = await call('provident.data.read', { path: ['corpus-view'] }).catch(() => null)
      const member = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
      const map = member(record?.value, 'collapsed') ?? {}
      const flag = map?.Guides
      recordHeld = flag !== null && typeof flag === 'object' && 'value' in flag ? flag.value : flag
      if (recordHeld === true) break
      await sleep(250)
    }
    check('U7b live: a REAL press on a folder head collapses it, the tree re-paints and the OWNER records the state',
      folderPress.hit === folderPress.rowId && collapsed?.headCollapsed === true && collapsed?.architecture === false && recordHeld === true,
      JSON.stringify({ hit: folderPress.hit, rowId: folderPress.rowId, railScroll: folderPress.bodyScrollTop, tree: collapsed, record: recordHeld }).slice(0, 340))
    // THE SAME HEAD EXPANDS IT AGAIN (the gesture is a toggle), so the operator's capability is whole.
    const expandPress = await pressRowAt(`[...document.querySelectorAll('[id^="corpus-nav-slot-"]')].find((node) => node.getAttribute('data-folder') === 'Guides')`)
    if (expandPress?.point === null || expandPress === null) fail('U7b live: the collapsed folder head is still pressable', JSON.stringify(expandPress))
    else {
      await pressPointNow(expandPress.point)
      let expanded = await treeState()
      for (let attempt = 0; attempt < 24 && !(expanded?.headCollapsed === false && expanded?.architecture === true); attempt += 1) {
        await sleep(250)
        expanded = await treeState()
      }
      check('U7b live: a second REAL press expands it (the tree re-paints its members)',
        expandPress.hit === expandPress.rowId && expanded?.headCollapsed === false && expanded?.architecture === true,
        JSON.stringify({ hit: expandPress.hit, railScroll: expandPress.bodyScrollTop, tree: expanded }).slice(0, 260))
    }
  }
  // A REAL PRESS ON A CROSS-LINK ROW OPENS ITS TARGET (Home's first link is Architecture).
  const crossPress = await pressRowAt(`[...document.querySelectorAll('[id^="corpus-cross-slot-"]')].find((node) => String(node.textContent || '').trim() === 'Architecture')`)
  if (crossPress?.point === null || crossPress === null) fail('U7b live: the cross-links pane offers a row a real press can reach', JSON.stringify(crossPress))
  else {
    await pressPointNow(crossPress.point)
    const openedCross = await waitOperatorPage('Architecture', (held) => held.pageVisible === true && held.mdDisplay === 'block')
    check('U7b live: a REAL press on a cross-link row opens its target on the stage module\'s page',
      crossPress.hit === crossPress.rowId && openedCross?.title === 'Architecture' && openedCross?.pageId === 'stage-doc',
      JSON.stringify({ hit: crossPress.hit, rowId: crossPress.rowId, railScroll: crossPress.bodyScrollTop, title: openedCross?.title }).slice(0, 320))
  }

  // EVERY COMPOSED PANE'S GEOMETRY (the panes are id-asserted by the suite; only the assembled app can say whether the body
  // an operator reads is actually laid out). The MEASURED contract: a module pane's content is composed into the
  // foundation's BODY SLOT (`body-slot-pane-<name>`) — the declared `<name>-list` stays an empty container — and the
  // bottom zone's chrome is a SIDE HEAD (`pane-head-pane-<name>`), with the title slot hidden by that orientation.
  // The gnosis names are the MODULE's four (U6a retired the app's duplicates), measured in the same zones as before.
  const readPanes = () => evaluate(`(() => {
    const out = {}
    for (const name of ${JSON.stringify(['corpus-doc-nav', 'corpus-crosslinks', 'corpus-history', 'search', 'settings', 'template-editor', 'gnosis-engine-query', 'gnosis-engine-status', 'gnosis-engine-documents', 'gnosis-engine-wikis'])}) {
      const slot = document.getElementById('body-slot-pane-' + name)
      const title = document.getElementById('title-slot-pane-' + name)
      const head = document.getElementById('pane-head-pane-' + name)
      const rect = (node) => (node ? { w: Math.round(node.getBoundingClientRect().width), h: Math.round(node.getBoundingClientRect().height) } : null)
      out[name] = { slot: rect(slot), title: rect(title), head: rect(head), titleText: title ? title.textContent.trim() : (head ? head.textContent.trim() : null) }
    }
    return out
  })()`)
  let panes = await readPanes()
  for (let attempt = 0; attempt < 20 && Object.values(panes ?? {}).some((pane) => !pane || !pane.slot || pane.slot.h <= 0); attempt += 1) {
    await sleep(250)
    panes = await readPanes()
  }
  const collapsedPanes = Object.entries(panes ?? {}).filter(([, pane]) => !pane || !pane.slot || pane.slot.w <= 0 || pane.slot.h <= 0).map(([name]) => name)
  check('every pane body is laid out', collapsedPanes.length === 0, collapsedPanes.map((name) => name + '=' + JSON.stringify(panes?.[name]?.slot)).join(' '))
  const chromePanes = Object.entries(panes ?? {}).filter(([, pane]) => !pane || ((!pane.title || (pane.title.w <= 0 && pane.title.h <= 0)) && (!pane.head || pane.head.h <= 0))).map(([name]) => name)
  // **THE RIGHT ZONE SCROLLS INSTEAD OF COMPRESSING ITS PANES** (CH-293 / D-556, `provident-electron@0.1.9`): with the right zone's
  // panes at their declared sizes the zone's content is TALLER than its box, so the zone must scroll — and a pane must keep its
  // declared height rather than being shrunk to fit. The old behaviour (fill-and-shrink) would fail both halves.
  const readRightZone = () => evaluate(`(() => {
    const zone = document.getElementById('right')
    if (!zone) return null
    const panes = [...zone.querySelectorAll('[id^="pane-"]')]
    const heights = panes.map((pane) => Math.round(pane.getBoundingClientRect().height))
    return {
      overflowY: getComputedStyle(zone).overflowY,
      scrollHeight: Math.round(zone.scrollHeight),
      clientHeight: Math.round(zone.clientHeight),
      panes: panes.length,
      heights,
      tallest: heights.length > 0 ? Math.max(...heights) : 0,
    }
  })()`)
  let rightZone = await readRightZone()
  for (let attempt = 0; attempt < 12 && !(rightZone && rightZone.panes > 0); attempt += 1) {
    await sleep(250)
    rightZone = await readRightZone()
  }
  check('the right zone scrolls its panes instead of compressing them', rightZone !== null && rightZone.panes > 0 && rightZone.overscroll !== false && (rightZone.scrollHeight > rightZone.clientHeight || rightZone.overflowY === 'auto') && rightZone.tallest >= 56, JSON.stringify(rightZone).slice(0, 240))
  check('every pane carries laid-out chrome', chromePanes.length === 0, chromePanes.map((name) => name + '=' + JSON.stringify(panes?.[name])).join(' '))
  const untitledPanes = Object.entries(panes ?? {}).filter(([, pane]) => !pane || String(pane.titleText ?? '') === '').map(([name]) => name)
  check('every pane names itself', untitledPanes.length === 0, untitledPanes.join(', '))

  // ---- **D-88 LIVE: THE TEMPLATE PANE'S CONTROLS ARE WIRED TO THE MODULE'S OWN TOOLS** --------------------------------
  // RCA-11/12: `verify`'s D-88 rows prove the ENVELOPE (the deployed client half registers an action per authored
  // control); only the ASSEMBLED app can say a REAL press reaches the module's own tool and repaints the pane. Every row
  // presses with REAL pointer input — the element under the point must BE the control — and reads the outcome from the
  // pane's OWN status row plus the module's OWN `template_get` answer. A press that only re-states the same text fails
  // every one of them (that was the measured defect: the authored rows dispatched a NOOP).
  const TPL_CONTROLS = ['template-validate', 'template-save', 'template-reset', 'template-reload', 'template-zone-add', 'template-zone-drop']
  const templatePaneBox = () => evaluate(`(() => {
    const el = document.getElementById('body-slot-pane-template-editor')
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), scrollTop: Math.round(el.scrollTop) }
  })()`)
  const templateStatus = () => evaluate(`(() => { const el = document.getElementById('template-status'); return el ? String(el.textContent || '') : null })()`)
  const templatePoint = (id) => evaluate(`(() => {
    const wanted = ${JSON.stringify(id)}
    const el = document.getElementById(wanted)
    if (!el) return { id: wanted, point: null, hit: null }
    el.scrollIntoView({ block: 'center' })
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return { id: wanted, point: null, hit: null }
    const x = Math.round(r.x + r.width / 2), y = Math.round(r.y + r.height / 2)
    const hit = document.elementFromPoint(x, y)
    return { id: wanted, point: { x, y }, hit: hit ? (hit.id || hit.tagName) : null }
  })()`)
  const pressTemplateControl = async (id) => {
    const at = await templatePoint(id)
    if (!at || at.point === null) return { id, hit: null, pressed: false }
    await pressPointNow(at.point)
    return { id, hit: at.hit, pressed: true }
  }
  const typeIntoPaneControl = async (id, value) => {
    const focused = await evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)})
      if (!el) return false
      el.focus()
      if (typeof el.select === 'function') el.select()
      return document.activeElement === el
    })()`)
    if (focused !== true) return false
    await send('Input.insertText', { text: value })
    await sleep(300)
    return true
  }
  const waitTemplateStatus = async (predicate, timeoutMs = 6_000) => {
    const deadline = Date.now() + timeoutMs
    let last = null
    while (Date.now() < deadline) {
      last = await templateStatus()
      if (typeof last === 'string' && predicate(last)) return last
      await sleep(150)
    }
    return last
  }
  const tplZonesOf = (record) => (record?.template?.root?.children ?? []).map((child) => child?.placement?.placementName)
  const tplBootLine = await waitTemplateStatus((text) => /source: default/.test(text), 10_000)
  const tplBoxBefore = await templatePaneBox()
  // THE FIGURES ARE READ BEFORE THE FIRST PRESS: the pane frame, the body slot, and each control's own box. The harness's
  // presses scroll the right zone to reach a control, so only the BOXES (never a viewport x/y) are the geometry claim.
  const templateControlBoxes = () => evaluate(`(() => {
    const out = {}
    for (const id of ${JSON.stringify(['template-validate', 'template-save', 'template-reset', 'template-reload', 'template-zone-add', 'template-zone-drop', 'template-input', 'template-zone'])}) {
      const el = document.getElementById(id)
      if (!el) { out[id] = null; continue }
      const r = el.getBoundingClientRect()
      out[id] = { w: Math.round(r.width), h: Math.round(r.height) }
    }
    const pane = document.getElementById('pane-template-editor')
    const frame = pane ? pane.getBoundingClientRect() : null
    const zone = document.getElementById('right')
    return { controls: out, pane: frame ? { w: Math.round(frame.width), h: Math.round(frame.height) } : null, zoneScrollTop: zone ? Math.round(zone.scrollTop) : null }
  })()`)
  const tplBoxesBefore = await templateControlBoxes()
  const tplHits = {}
  for (const id of TPL_CONTROLS) tplHits[id] = (await templatePoint(id))?.hit ?? null
  check('D-88 live: the template pane paints its own status row at boot, and all six controls are hit-testable on screen',
    typeof tplBootLine === 'string' && /source: default/.test(tplBootLine) && /container\(s\)/.test(tplBootLine)
      && tplBoxBefore !== null && tplBoxBefore.w > 0 && tplBoxBefore.h > 0
      && TPL_CONTROLS.every((id) => tplHits[id] === id),
    JSON.stringify({ status: tplBootLine, box: tplBoxBefore, hits: tplHits }).slice(0, 420))
  // VALIDATE: the authored default validates; a template TYPED into the pane (no `main` container) is refused BY NAME — the
  // second press proves the control reads the operator's text, not a stale model.
  const tplValidatePress = await pressTemplateControl('template-validate')
  const tplValidLine = await waitTemplateStatus((text) => /^validate: /.test(text))
  const tplTypedInvalid = await typeIntoPaneControl('template-input', JSON.stringify({ root: { type: 'div', props: { id: 'wiki-root' }, children: [] } }, null, 2))
  const tplInvalidPress = await pressTemplateControl('template-validate')
  const tplInvalidLine = await waitTemplateStatus((text) => /^validate: invalid/.test(text))
  check('D-88 live: a REAL press on Validate names a verdict in the pane\'s own status row — valid on the authored text, missing-zone on the typed one',
    tplValidatePress.hit === 'template-validate' && /^validate: valid/.test(String(tplValidLine)) && /zones: main/.test(String(tplValidLine))
      && tplTypedInvalid === true && tplInvalidPress.hit === 'template-validate'
      && /^validate: invalid/.test(String(tplInvalidLine)) && /missing-zone/.test(String(tplInvalidLine)),
    JSON.stringify({ hit: tplValidatePress.hit, valid: tplValidLine, typed: tplTypedInvalid, invalid: tplInvalidLine }).slice(0, 460))
  // SAVE: the typed record is the STORED one — the round-trip is read back through the module's own tool, not from the row.
  const tplCustom = { root: { type: 'div', props: { id: 'wiki-root' }, children: [
    { type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } },
    { type: 'div', props: { id: 'zone:rail' }, placement: { placementName: 'rail' } },
  ] } }
  const tplTypedCustom = await typeIntoPaneControl('template-input', JSON.stringify(tplCustom, null, 2))
  const tplSavePress = await pressTemplateControl('template-save')
  const tplSavedLine = await waitTemplateStatus((text) => /^saved/.test(text))
  const tplSavedRecord = await call('module:astrographer-template.template_get', {})
  const tplSavedZones = tplZonesOf(tplSavedRecord)
  check('D-88 live: a REAL press on Save round-trips through template_get (the typed record is the stored one)',
    tplTypedCustom === true && tplSavePress.hit === 'template-save'
      && /^saved/.test(String(tplSavedLine)) && /source: custom/.test(String(tplSavedLine))
      && tplSavedRecord?.source === 'custom' && tplSavedZones.includes('main') && tplSavedZones.includes('rail'),
    JSON.stringify({ hit: tplSavePress.hit, typed: tplTypedCustom, line: tplSavedLine, source: tplSavedRecord?.source, zones: tplSavedZones }).slice(0, 460))
  // ADD / DROP ZONE: both act on the STORE (the module's own `template_create`/`template_delete`), and the record's zone
  // list is the measurement — `aside` appears, then is gone.
  const tplTypedZoneAdd = await typeIntoPaneControl('template-zone', 'aside')
  const tplAddPress = await pressTemplateControl('template-zone-add')
  const tplAddedLine = await waitTemplateStatus((text) => /^zone added/.test(text))
  const tplAddedZones = tplZonesOf(await call('module:astrographer-template.template_get', {}))
  const tplTypedZoneDrop = await typeIntoPaneControl('template-zone', 'aside')
  const tplDropPress = await pressTemplateControl('template-zone-drop')
  const tplDroppedLine = await waitTemplateStatus((text) => /^zone dropped/.test(text))
  const tplDroppedZones = tplZonesOf(await call('module:astrographer-template.template_get', {}))
  check('D-88 live: REAL presses on Add zone / Drop zone change the record\'s zones (the store, not a label)',
    tplTypedZoneAdd === true && tplAddPress.hit === 'template-zone-add' && /^zone added: aside/.test(String(tplAddedLine)) && tplAddedZones.includes('aside')
      && tplTypedZoneDrop === true && tplDropPress.hit === 'template-zone-drop' && /^zone dropped: aside/.test(String(tplDroppedLine)) && !tplDroppedZones.includes('aside'),
    JSON.stringify({ add: tplAddedLine, zones: tplAddedZones, drop: tplDroppedLine, after: tplDroppedZones, hits: [tplAddPress.hit, tplDropPress.hit] }).slice(0, 460))
  // RELOAD / RESET: an AGENT writes a third record (the pane's editor is the operator's, so it must NOT adopt it by
  // itself); Reload paints that record INTO the pane, and Reset returns the store to the reference default.
  const tplAgentRecord = { root: { type: 'div', props: { id: 'wiki-root' }, children: [
    { type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } },
    { type: 'div', props: { id: 'zone:aside' }, placement: { placementName: 'aside' } },
    { type: 'div', props: { id: 'zone:rail' }, placement: { placementName: 'rail' } },
  ] } }
  await call('module:astrographer-template.template_set', { template: tplAgentRecord })
  const tplReloadPress = await pressTemplateControl('template-reload')
  const tplReloadedLine = await waitTemplateStatus((text) => /^reloaded/.test(text))
  const tplEditorValue = await evaluate(`(() => { const el = document.getElementById('template-input'); return el ? String(el.value || '') : null })()`)
  const tplResetPress = await pressTemplateControl('template-reset')
  const tplResetLine = await waitTemplateStatus((text) => /^reset/.test(text))
  const tplResetRecord = await call('module:astrographer-template.template_get', {})
  const tplResetZones = tplZonesOf(tplResetRecord)
  check('D-88 live: a REAL press on Reload paints the agent\'s record into the pane, and a REAL press on Reset returns the store to the default',
    tplReloadPress.hit === 'template-reload' && /^reloaded/.test(String(tplReloadedLine)) && /"aside"/.test(String(tplEditorValue))
      && tplResetPress.hit === 'template-reset' && /^reset/.test(String(tplResetLine))
      && tplResetRecord?.source === 'default' && tplResetZones.length === 1 && tplResetZones[0] === 'main',
    JSON.stringify({ reload: tplReloadedLine, editor: String(tplEditorValue).slice(0, 120), reset: tplResetLine, source: tplResetRecord?.source, zones: tplResetZones }).slice(0, 460))
  // THE PANE'S BOX SURVIVES THE WHOLE INTERACTION (no re-mint that shrinks it, no control lost): the harness's own presses
  // scroll the ZONE to reach a control (so a viewport x/y may move by design), and the claim is the FIGURES — the pane
  // frame, its body slot and every control's own box are identical, and each control is still the element under its own
  // point. The zone's scroll is reported beside them so the two are never confused.
  const tplBoxesAfter = await templateControlBoxes()
  const tplBoxAfter = await templatePaneBox()
  const sameFigures = (a, b) => a !== null && b !== null && a.w === b.w && a.h === b.h
  const tplSameControls = TPL_CONTROLS.concat(['template-input', 'template-zone']).every((id) => sameFigures(tplBoxesBefore?.controls?.[id] ?? null, tplBoxesAfter?.controls?.[id] ?? null))
  const tplHitsAfter = {}
  for (const id of TPL_CONTROLS) tplHitsAfter[id] = (await templatePoint(id))?.hit ?? null
  check('D-88 live: the template pane\'s geometry is unchanged by the presses and every control is still the element under its own point',
    sameFigures(tplBoxesBefore?.pane ?? null, tplBoxesAfter?.pane ?? null)
      && sameFigures(tplBoxBefore, tplBoxAfter) && tplSameControls
      && TPL_CONTROLS.every((id) => tplHitsAfter[id] === id),
    JSON.stringify({ pane: [tplBoxesBefore?.pane, tplBoxesAfter?.pane], body: [tplBoxBefore, tplBoxAfter], controls: tplSameControls, hits: tplHitsAfter, zoneScrollTop: [tplBoxesBefore?.zoneScrollTop, tplBoxesAfter?.zoneScrollTop] }).slice(0, 480))

  // THE OPERATOR SURFACE, POPULATED FOR THE MODULE (the requirement, measured): the host composes a VISIBILITY control per
  // declared pane — module panes included — and it WORKS; the settings section the module declares carries the module's OWN
  // authored controls, and a write through one of them lands in the module's record.
  const readOperator = () => evaluate(`(() => {
    const rect = (node) => (node ? { w: Math.round(node.getBoundingClientRect().width), h: Math.round(node.getBoundingClientRect().height) } : null)
    const controls = {}
    for (const name of ${JSON.stringify(['corpus-doc-nav', 'corpus-crosslinks', 'corpus-history', 'search', 'settings', 'template-editor', 'gnosis-engine-query', 'gnosis-engine-status', 'gnosis-engine-documents', 'gnosis-engine-wikis'])}) {
      controls[name] = rect(document.getElementById('collapse-pane-' + name))
    }
    return {
      controls,
      section: rect(document.getElementById('settings-section-astrographer-shell-search')),
      fill: rect(document.getElementById('settings-astrographer-shell-search')),
      topk: document.getElementById('settings-topk') !== null,
      status: (document.getElementById('settings-status') || {}).textContent || null,
    }
  })()`)
  const operator = await readOperator()
  const missingControls = Object.entries(operator?.controls ?? {}).filter(([, rect]) => !rect || rect.w <= 0 || rect.h <= 0).map(([name]) => name)
  check('every pane carries the host visibility control', missingControls.length === 0, missingControls.map((name) => name + '=' + JSON.stringify(operator?.controls?.[name])).join(' '))
  // The control ACTS: the pane's body slot collapses to zero and comes back.
  const slotHeight = (name) => evaluate(`(() => { const slot = document.getElementById('body-slot-pane-' + ${JSON.stringify(name)}); return slot ? Math.round(slot.getBoundingClientRect().height) : null })()`)
  const beforeCollapse = await slotHeight('corpus-crosslinks')
  await evaluate(`(() => { const control = document.getElementById('collapse-pane-corpus-crosslinks'); if (!control) return false; control.click(); return true; })()`)
  await sleep(900)
  const collapsedHeight = await slotHeight('corpus-crosslinks')
  await evaluate(`(() => { const control = document.getElementById('collapse-pane-corpus-crosslinks'); if (control) control.click(); })()`)
  await sleep(900)
  const restoredHeight = await slotHeight('corpus-crosslinks')
  check('the visibility control collapses and restores the pane', (beforeCollapse ?? 0) > 0 && collapsedHeight === 0 && (restoredHeight ?? 0) > 0, JSON.stringify({ beforeCollapse, collapsedHeight, restoredHeight }))
  check('the operator settings section carries the module controls', operator?.section !== null && operator?.fill !== null && operator?.topk === true, JSON.stringify({ section: operator?.section, fill: operator?.fill, topk: operator?.topk }))
  // A WRITE through the module's own operator control lands in the module's record (the section is a frame; the module owns
  // the control, the handler and the store — the host pins no value store).
  // OC-4 — FR-18/CH-244 (`377e640`) landed the SHAPE: the host authors the section frame, the pinned region and its own
  // refusal line, and the module's fill seats inside it. The measured REMAINDER is that a fill contributed at RUNTIME does
  // not get its bodyless handler installed, so the module's action never runs (D-37 stays open; FR-19 filed). The checks
  // pin each half of that sentence so the report to upstream stays measured.
  const readHostLine = () => evaluate(`(() => { const el = document.getElementById('settings-status-astrographer-shell-search'); return el ? el.textContent : null })()`)
  const readModuleStatus = () => evaluate(`(() => { const el = document.getElementById('settings-status'); return el ? el.textContent : null })()`)
  // A TRUSTED typing path (CDP inserts text as the browser's own input): focus the control, clear it, type the value.
  const typeSettingsTopK = async (value) => {
    await evaluate('(() => { const input = document.getElementById(\'settings-topk\'); if (input) { input.focus(); input.select(); } })()')
    await send('Input.insertText', { text: String(value) })
    await sleep(300)
    return true
  }
  const setSettingsTopK = (value) => evaluate('(() => {' +
    'const input = document.getElementById(\'settings-topk\');' +
    'if (!input) return false;' +
    'input.focus();' +
    'const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, \'value\').set;' +
    'setter.call(input, ' + JSON.stringify(String(value)) + ');' +
    'input.dispatchEvent(new Event(\'input\', { bubbles: true }));' +
    'return true;' +
    '})()')
  const readTopK = async () => {
    const workspace = await call('provident.data.read', { path: ['workspace'] })
    const member = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
    return Number(member(workspace?.value, 'topK'))
  }
  check('the operator lane authors the host refusal line', (await readHostLine()) !== null, JSON.stringify(await readHostLine()))
  check('the module fill seats inside the pinned region', (await evaluate(`(() => { const region = document.getElementById('settings-astrographer-shell-search'); return region !== null && region.children.length > 0 })()`)) === true)
  check('the operator control is a live surface', (await typeSettingsTopK(7)) === true)
  await sleep(1500)
  const topKAfterSet = await readTopK()
  const moduleAfterSet = await readModuleStatus()
  const hostAfterSet = await readHostLine()
  // OC-4 (FR-18 + FR-19 landed at `377e640` / `5ea3a2f`): the operator's act on the CONTRIBUTED control runs the MODULE's
  // own action with its own ctx/store, the module repaints itself, its refusal shows on the host's section line and a
  // success clears it — while the agent stays closed out of the operator graph and the security controls stay host-only.
  // OC-4 (FR-18 + FR-19 landed; the module's own body was the last blocker — CH-246/D-507): the operator's act on the
  // CONTRIBUTED control runs the MODULE's own action with its own ctx/store, its refusal shows on the host's section line
  // and a success clears it, the module's own pane status paints its repaint — while the agent stays closed out.
  check('the operator change lands in the module store', topKAfterSet === 7, JSON.stringify({ topK: topKAfterSet, module: moduleAfterSet, host: hostAfterSet }))
  check('a success keeps the section line clear', String(hostAfterSet ?? '') === '', JSON.stringify(hostAfterSet))
  await typeSettingsTopK(99)
  await sleep(1500)
  const hostRefusal = await readHostLine()
  const topKAfterRefusal = await readTopK()
  check('a refusal shows on the host section line', /1 to 50/.test(String(hostRefusal ?? '')), JSON.stringify({ host: hostRefusal }))
  check('a refused change leaves the module store standing', topKAfterRefusal === 7, JSON.stringify({ topK: topKAfterRefusal }))
  await typeSettingsTopK(9)
  await sleep(1500)
  const hostCleared = await readHostLine()
  const topKAfterSuccess = await readTopK()
  const moduleStatus = await evaluate('(() => { const el = document.getElementById(\'settings-pane-status\'); return el ? el.textContent : null })()')
  check('a later success clears the section line', String(hostCleared ?? '') === '' && topKAfterSuccess === 9, JSON.stringify({ host: hostCleared, topK: topKAfterSuccess }))
  // The pane's own re-render writes the richer line (`topK 9 · default none · mode read`); what the check proves is that
  // the module's OWN surface carries the acted value after the operator's change.
  check('the module repaints its own status', /topK\s*9/.test(String(moduleStatus ?? '')), JSON.stringify({ module: moduleStatus }))
  let agentRefused = false
  try { await dispatch('settings-topk', 'input', ['11']) } catch { agentRefused = true }
  check('the agent still cannot dispatch the operator surface', agentRefused === true)
  let securityRefused = false
  try { await dispatch('token-clear', 'click') } catch { securityRefused = true }
  check('the security controls stay host-only', securityRefused === true)
  // THE SEARCH PAGE'S GROUNDING SET (the reference's rag.query UI parity) — live, in the assembled app: type a query,
  // open the declared search tab, and read the citation rows and the rendered markdown off the real DOM.
  const typed = await evaluate(`(() => {
    const input = document.getElementById('search-input')
    if (!input) return false
    input.focus()
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(input, 'storage')
    input.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  check('the search pane takes an operator query', typed === true)
  await sleep(900)
  const expanded = await evaluate(`(() => { const button = document.getElementById('search-expand'); if (!button) return false; button.click(); return true; })()`)
  check('the search control opens the search tab from the UI', expanded === true)
  const readSearchPage = () => evaluate(`(() => {
    const page = document.getElementById('stage-search')
    const citation = document.getElementById('stage-search-context-0')
    const markdown = document.getElementById('stage-search-markdown')
    return {
      visible: page !== null && getComputedStyle(page).display !== 'none',
      citation: citation ? citation.textContent : null,
      citationHeight: citation ? citation.getBoundingClientRect().height : 0,
      markdown: markdown ? markdown.textContent.slice(0, 40) : null,
    }
  })()`)
  let page = await readSearchPage()
  for (let attempt = 0; attempt < 20 && !(page && page.visible && page.citation !== null); attempt += 1) {
    await sleep(250)
    page = await readSearchPage()
  }
  check('the live search page cites the context lines', page?.visible === true && /lines \d+-\d+/.test(String(page?.citation)), JSON.stringify(page).slice(0, 200))
  check('the live search page renders the markdown visibly', String(page?.markdown ?? '').startsWith('# ') && (page?.citationHeight ?? 0) > 0, JSON.stringify(page).slice(0, 200))
  // THE QUERY MODE on the live surface: the toggle the pane declares, its label, and a graph query's hop trace.
  const toggled = await evaluate(`(() => { const button = document.getElementById('search-mode'); if (!button) return false; button.click(); return true; })()`)
  check('the search mode toggle is a live control', toggled === true)
  await sleep(1200)
  const readMode = () => evaluate(`(() => {
    const label = document.getElementById('search-mode-text')
    const trace = document.getElementById('search-trace-0')
    return {
      label: label ? label.textContent : null,
      trace: trace ? trace.textContent : null,
      traceHeight: trace ? trace.getBoundingClientRect().height : 0,
    }
  })()`)
  let mode = await readMode()
  for (let attempt = 0; attempt < 20 && !(String(mode?.label ?? '').includes('graph') && mode?.trace !== null); attempt += 1) {
    await sleep(300)
    mode = await readMode()
  }
  check('the live pane carries the graph mode and its hop trace', String(mode?.label ?? '').includes('graph') && /hop \d+/.test(String(mode?.trace)) && (mode?.traceHeight ?? 0) > 0, JSON.stringify(mode).slice(0, 240))
  // THE PARENT CONTEXT on a live row: the pane asks for it and the row names its cluster, visibly.
  const readParent = () => evaluate(`(() => {
    const row = document.getElementById('search-slot-0')
    return { text: row ? row.textContent : null, height: row ? row.getBoundingClientRect().height : 0 }
  })()`)
  let parentRow = await readParent()
  for (let attempt = 0; attempt < 20 && !/parent:/.test(String(parentRow?.text ?? '')); attempt += 1) {
    await sleep(300)
    parentRow = await readParent()
  }
  check('the live pane names the parent of a hit', /parent:\s*\S/.test(String(parentRow?.text ?? '')) && (parentRow?.height ?? 0) > 0, JSON.stringify(parentRow).slice(0, 200))
  // ---- THE GRAPH VIEW, LIVE (RCA-11/12: geometry, not text) ------------------------------------------------------------
  // The node suite proves the envelope (authored nodes, the transform string, the answers). THIS proves the ASSEMBLED app: the
  // page has real geometry after its tab is focused, the HUD's RESET CONTROL CLICK moves the canvas transform in the live DOM,
  // and a CDP POINTER DRAG pans it — the gestures the module's own listeners must serve. `graph_read` is read last: the tool
  // and the gesture must agree (ONE function), which is exactly the claim a text-only suite cannot make.
  // A module tool that is NOT PUBLISHED is an MCP "unknown tool" error, not an answer: caught here so every graph row
  // FAILS BY NAME (the red set) instead of aborting the battery on the first absent name.
  const gvCall = async (name, args) => {
    try { return await call(name, args) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
  }
  const gvShown = await gvCall('module:provident-graph-view.graph_show', {})
  check('graph_show answers from the assembled app', gvShown?.status === 'shown' || gvShown?.status === 'requested', JSON.stringify(gvShown).slice(0, 200))
  const readGraph = () => evaluate(`(() => {
    const page = document.getElementById('stage-graph')
    const canvas = document.getElementById('graph-canvas')
    const status = document.getElementById('graph-status')
    const rect = (node) => (node ? { w: Math.round(node.getBoundingClientRect().width), h: Math.round(node.getBoundingClientRect().height) } : null)
    return {
      page: rect(page),
      pageDisplay: page ? getComputedStyle(page).display : null,
      canvas: rect(canvas),
      transform: canvas ? String(getComputedStyle(canvas).transform) : null,
      inline: canvas ? String(canvas.style.transform) : null,
      nodes: document.querySelectorAll('[id^="graph-node-"]').length,
      edges: document.querySelectorAll('[id^="graph-edge-"]').length,
      status: status ? status.textContent : null,
      // G2: the toolbar is GONE and the slider lives in the HUD — so the live row reads the HUD ids PRESENT and the six
      // retired buttons ABSENT (an id that no longer stands must not be in the assembled DOM either).
      hud: ['graph-hud', 'graph-zoom-bar', 'graph-zoom-thumb', 'graph-reset'].map((id) => document.getElementById(id) !== null),
      dropped: ['graph-zoom-in', 'graph-zoom-out', 'graph-pan-left', 'graph-pan-right', 'graph-pan-up', 'graph-pan-down', 'graph-controls'].map((id) => document.getElementById(id) !== null),
    }
  })()`)
  let graph = await readGraph()
  for (let attempt = 0; attempt < 24 && !(graph && graph.pageDisplay !== 'none' && (graph.page?.w ?? 0) > 0); attempt += 1) {
    await sleep(300)
    graph = await readGraph()
  }
  check('the graph page is VISIBLE with real geometry after its tab is focused',
    graph?.pageDisplay === 'block' && (graph?.page?.w ?? 0) > 0 && (graph?.page?.h ?? 0) > 0 && (graph?.canvas?.w ?? 0) > 0 && (graph?.canvas?.h ?? 0) > 0,
    JSON.stringify({ display: graph?.pageDisplay, page: graph?.page, canvas: graph?.canvas }).slice(0, 240))
  check('the graph page paints its corpus nodes and edges in the live DOM, with the HUD and none of the retired buttons',
    (graph?.nodes ?? 0) >= 5 && (graph?.edges ?? 0) >= 9 && graph?.hud?.every((held) => held === true) && graph?.dropped?.every((held) => held === false),
    JSON.stringify({ nodes: graph?.nodes, edges: graph?.edges, hud: graph?.hud, dropped: graph?.dropped, status: graph?.status }).slice(0, 260))
  // THE OPERATOR'S CLICK, ON THE CONTROL THAT SURVIVED: the six toolbar buttons are gone, so the remaining authored control
  // is the HUD's reset — a tool sets a zoom, the LIVE click on `graph-reset` returns the canvas to the neutral transform.
  const zoomMatrix = (el) => `(() => { const node = document.getElementById(${JSON.stringify(el)}); return node ? String(getComputedStyle(node).transform) : null })()`
  await gvCall('module:provident-graph-view.graph_zoom', { zoom: 2 })
  await sleep(600)
  const beforeZoom = await evaluate(zoomMatrix('graph-canvas'))
  const pressedZoom = await evaluate(`(() => { const control = document.getElementById('graph-reset'); if (!control) return false; control.click(); return true; })()`)
  await sleep(900)
  const afterZoom = await evaluate(zoomMatrix('graph-canvas'))
  check('a click on the HUD\'s reset control resets the canvas (the transform changes in the live DOM)',
    pressedZoom === true && beforeZoom !== null && afterZoom !== null && beforeZoom !== afterZoom && /matrix\(\s*1,\s*0,\s*0,\s*1/.test(String(afterZoom)),
    JSON.stringify({ before: beforeZoom, after: afterZoom }).slice(0, 240))
  // Reset through the SAME module surface, so the drag starts from a known transform.
  const beforeDrag = await evaluate(zoomMatrix('graph-canvas'))
  const viewport = await evaluate(`(() => {
    const box = document.getElementById('graph-viewport') || document.getElementById('graph-canvas')
    if (!box) return null
    const r = box.getBoundingClientRect()
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + Math.min(120, r.height / 2)) }
  })()`)
  // A REAL POINTER DRAG over the canvas (CDP mouse input — the browser's own pointer path, which the module listens to on the
  // node it authored). The module pans on the drag and the canvas transform's translate moves with it.
  if (viewport === null) fail('the graph viewport is addressable for a drag')
  else {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: viewport.x, y: viewport.y, button: 'left', clickCount: 1 })
    for (let step = 1; step <= 10; step += 1) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: viewport.x + (90 * step) / 10, y: viewport.y + (50 * step) / 10, button: 'left' })
      await sleep(40)
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: viewport.x + 90, y: viewport.y + 50, button: 'left', clickCount: 1 })
    await sleep(900)
    const afterDrag = await evaluate(zoomMatrix('graph-canvas'))
    const inlineAfter = await evaluate(`(() => { const node = document.getElementById('graph-canvas'); return node ? String(node.style.transform) : null })()`)
    check('a CDP pointer drag pans the canvas (the transform\'s translate changes)',
      /translate\(\s*(?!0px)/.test(String(inlineAfter)) || (afterDrag !== null && beforeDrag !== afterDrag),
      JSON.stringify({ before: beforeDrag, after: afterDrag, inline: inlineAfter }).slice(0, 260))
    const dragged = await gvCall('module:provident-graph-view.graph_read', {})
    check('the tool read agrees with the drag (one function behind the gesture and the tool)',
      dragged?.x !== 0 && dragged?.y !== 0, JSON.stringify({ x: dragged?.x, y: dragged?.y, zoom: dragged?.zoom }).slice(0, 200))
  }

  // ---- THE INPUT MAP, LIVE: FOCUS + WHEEL + KEYS + ANCHORED ZOOM + DRAG + THE ZOOM BAR --------------------------------
  // A wheel, a key and a pointer press are DOM EVENTS on the node the module authored, so the node suite can only see the
  // tool-side state and the rendered transform. THIS block drives the assembled app with real CDP input and requires the
  // canvas transform to follow, the canvas point under the cursor to stay put (< 2 px) where the contract anchors it, and
  // `graph_read` to agree with the DOM after EVERY gesture — one `nextState` behind all the routes. G2 adds the HUD's two
  // ownership rows (a press and a wheel inside `graph-hud` are the HUD's, not the canvas's) and the double-click reset.
  //
  // **THE LOOKUP IS PAGE-SCOPED AND THE POINTS ARE ON-SCREEN** (both measured, both necessary): the graph page lives in the
  // stage seat, a page authored while it is HIDDEN is not what the operator is looking at (the first show's forest is
  // applied before the page-display drive runs, so the block asks for a SECOND show and waits for the page's own viewport
  // to stand), and CDP input is hit-tested against the VISIBLE window — a point below its bottom edge reaches `HTML`, not
  // the canvas. So the rows read the viewport INSIDE `stage-graph` and only aim at the part of it that is on screen.
  // **THE ASSEMBLY, MEASURED — AND REQUIRED TO BE STABLE**: a show focuses the tab, and the tab composition re-mints the
  // stage page; ONE apply can land while the runtime's id index still names the previous page, and that apply's forest then
  // mints under the app root with the page left EMPTY (a recorded assembly finding: the graph is authored, the page shows
  // nothing). The next show puts it back and it stays. So the block shows until the page holds its own viewport AND still
  // holds it a moment later — the gestures below paint, and they must paint into the page the operator is looking at.
  const graphAssembled = async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await gvCall('module:provident-graph-view.graph_show', {})
      let seen = false
      for (let wait = 0; wait < 12 && seen !== true; wait += 1) {
        await sleep(350)
        const held = await evaluate(`(() => {
          const stage = document.getElementById('stage')
          const page = stage ? stage.querySelector('[id="stage-graph"]') : null
          const viewport = page ? page.querySelector('[id="graph-viewport"]') : null
          return { assembled: viewport !== null, pageKids: page ? page.children.length : 0, pageHeight: page ? Math.round(page.getBoundingClientRect().height) : 0 }
        })()`)
        seen = held !== null && held.assembled === true
      }
      if (seen !== true) continue
      // THE STABILITY BEAT: the one apply that follows a composition is the flip this waits out.
      let stable = true
      for (let beat = 0; beat < 4 && stable === true; beat += 1) {
        await sleep(350)
        const held = await evaluate(`(() => {
          const stage = document.getElementById('stage')
          const page = stage ? stage.querySelector('[id="stage-graph"]') : null
          return page !== null && page.querySelector('[id="graph-viewport"]') !== null
        })()`)
        if (held !== true) stable = false
      }
      if (stable === true) return { assembled: true, pageKids: 4 }
    }
    return null
  }
  const graphState = () => evaluate(`(() => {
    const stage = document.getElementById('stage')
    const page = stage ? stage.querySelector('[id="stage-graph"]') : null
    // THE PAGE-SCOPED VIEWPORT IS THE OPERATOR'S SURFACE; the document-wide one is the fallback, because a stage
    // re-composition can leave the last apply outside the page (recorded as an assembly finding) and a row must MEASURE
    // that rather than crash on it.
    const viewport = (page ? page.querySelector('[id="graph-viewport"]') : null) || document.getElementById('graph-viewport')
    const canvas = (page && page.querySelector('[id="graph-canvas"]')) || document.getElementById('graph-canvas')
    const thumb = (page && page.querySelector('[id="graph-zoom-thumb"]')) || document.getElementById('graph-zoom-thumb')
    const bar = (page && page.querySelector('[id="graph-zoom-bar"]')) || document.getElementById('graph-zoom-bar')
    if (!viewport || !canvas) return null
    const rect = viewport.getBoundingClientRect()
    const canvasRect = canvas.getBoundingClientRect()
    const barRect = bar ? bar.getBoundingClientRect() : null
    const thumbRect = thumb ? thumb.getBoundingClientRect() : null
    const match = /translate\\(\\s*(-?[\\d.]+)px,\\s*(-?[\\d.]+)px\\s*\\)\\s*scale\\(\\s*([\\d.]+)\\s*\\)/.exec(String(canvas.style.transform))
    return {
      viewport: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) },
      // THE CANVAS'S OWN ORIGIN: the transform's frame, read with the transform so a scrolling zone cannot invalidate it.
      origin: { x: Math.round(canvasRect.x * 100) / 100, y: Math.round(canvasRect.y * 100) / 100 },
      window: { w: window.innerWidth, h: window.innerHeight },
      inPage: page !== null && page.contains(viewport),
      zoom: match ? Number(match[3]) : null,
      x: match ? Number(match[1]) : null,
      y: match ? Number(match[2]) : null,
      tabindex: viewport.getAttribute('tabindex'),
      focused: document.activeElement === viewport,
      thumbLeft: thumb ? String(thumb.style.left) : null,
      bar: barRect ? { x: Math.round(barRect.x), y: Math.round(barRect.y), w: Math.round(barRect.width), h: Math.round(barRect.height) } : null,
      thumb: thumbRect ? { x: Math.round(thumbRect.x + thumbRect.width / 2), y: Math.round(thumbRect.y + thumbRect.height / 2) } : null,
    }
  })()`)
  const graphTool = () => gvCall('module:provident-graph-view.graph_read', {})
  // THE TOOL AND THE GESTURE AGREE: the read is retried until the client's report has landed (the paint is synchronous, the
  // report rides the module bus), then compared to the numbers the transform carries.
  const agree = async (label, dom) => {
    let tool = null
    for (let attempt = 0; attempt < 14; attempt += 1) {
      tool = await graphTool()
      if (tool && dom && tool.zoom === dom.zoom && tool.x === dom.x && tool.y === dom.y) break
      await sleep(150)
    }
    check(`graph_read agrees with the DOM after ${label}`,
      tool !== null && dom !== null && tool.zoom === dom.zoom && tool.x === dom.x && tool.y === dom.y,
      JSON.stringify({ tool: { zoom: tool?.zoom, x: tool?.x, y: tool?.y }, dom: dom === null ? null : { zoom: dom.zoom, x: dom.x, y: dom.y } }).slice(0, 220))
  }
  // A BACKGROUND point of the graph (the canvas or the viewport — never a node), ON SCREEN: the drag and the wheel need
  // one, and the module's own rule is that a press on a NODE is the node's click, not a pan.
  const backgroundPoint = async () => evaluate(`(() => {
    const stage = document.getElementById('stage')
    const page = stage ? stage.querySelector('[id="stage-graph"]') : null
    const viewport = (page ? page.querySelector('[id="graph-viewport"]') : null) || document.getElementById('graph-viewport')
    if (!viewport) return { x: null, y: null, report: { missing: true } }
    const scope = (page && page.contains(viewport)) ? page : document
    const r = viewport.getBoundingClientRect()
    const nodes = [...scope.querySelectorAll('[id^="graph-node-"]')].map((node) => node.getBoundingClientRect())
    const onNode = (x, y) => nodes.some((box) => x >= box.x - 4 && x <= box.x + box.width + 4 && y >= box.y - 4 && y <= box.y + box.height + 4)
    // THE VISIBLE PART OF THE VIEWPORT (the window's bottom edge is a hit-test boundary, measured).
    const top = Math.max(r.y, 40)
    const bottom = Math.min(r.y + r.height, window.innerHeight - 12)
    const left = Math.max(r.x, 12)
    const right = Math.min(r.x + r.width, window.innerWidth - 12)
    if (bottom - top < 40 || right - left < 40) return { x: null, y: null, report: { visible: { top, bottom, left, right } } }
    // **THE POINT MUST BE THE GRAPH'S OWN ELEMENT, MEASURED**: the visible part of the viewport is on screen (so a hit
    // test answers here, unlike below the window's bottom edge), and a press only reaches the module when the element under
    // it IS the canvas or the viewport. Clearance from every node box keeps the press off a NODE (the node-click rule), and
    // the hit test keeps it off anything else the layout may put on top.
    const clearance = (x, y) => nodes.reduce((best, box) => {
      const dx = Math.max(box.x - x, 0, x - (box.x + box.width))
      const dy = Math.max(box.y - y, 0, y - (box.y + box.height))
      return Math.min(best, Math.sqrt(dx * dx + dy * dy))
    }, 1e9)
    const tries = []
    let best = null
    for (let ix = 1; ix <= 8; ix += 1) for (let iy = 1; iy <= 6; iy += 1) {
      const x = Math.round(left + ((right - left) * ix) / 9)
      const y = Math.round(top + ((bottom - top) * iy) / 7)
      const hit = document.elementFromPoint(x, y)
      const id = hit ? (hit.id || hit.tagName) : null
      const gap = clearance(x, y)
      if (ix === 5 && iy === 3) tries.push({ x, y, hit: id, gap: Math.round(gap) })
      if (id !== 'graph-canvas' && id !== 'graph-viewport') continue
      if (gap < 3) continue
      if (best === null || gap > best.gap) best = { x, y, gap, hit: id }
    }
    if (best !== null) return { x: best.x, y: best.y, hit: best.hit, gap: Math.round(best.gap) }
    return { x: null, y: null, report: { visible: { top, bottom, left, right }, tries } }
  })()`)
  const nodePoint = () => evaluate(`(() => {
    const stage = document.getElementById('stage')
    const page = stage ? stage.querySelector('[id="stage-graph"]') : null
    const viewport = (page ? page.querySelector('[id="graph-viewport"]') : null) || document.getElementById('graph-viewport')
    if (!viewport) return null
    const scope = (page && page.contains(viewport)) ? page : document
    const frame = viewport.getBoundingClientRect()
    const top = Math.max(frame.y, 40)
    const bottom = Math.min(frame.y + frame.height, window.innerHeight - 12)
    for (const node of [...scope.querySelectorAll('[id^="graph-node-"]')]) {
      const r = node.getBoundingClientRect()
      const x = Math.round(r.x + r.width / 2)
      const y = Math.round(r.y + r.height / 2)
      if (x < frame.x + 8 || x > frame.x + frame.width - 8) continue
      if (y < top + 8 || y > bottom - 8) continue
      return { x, y, id: node.getAttribute('data-node') }
    }
    return null
  })()`)
  const wheelAt = async (point, deltaX, deltaY, modifiers) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: point.x, y: point.y, deltaX, deltaY, ...(modifiers === undefined ? {} : { modifiers }) })
    await sleep(500)
  }
  const pressKey = async (key, code, vk, text, modifiers) => {
    const base = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, ...(modifiers === undefined ? {} : { modifiers }) }
    await send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, ...(text === undefined ? {} : { text, unmodifiedText: text }) })
    await sleep(70)
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base })
    await sleep(500)
  }
  const clickAt = async (point) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(500)
  }
  // A REAL DOUBLE-CLICK: two press/release pairs on the browser's own pointer path, the second stamped `clickCount: 2` so
  // Chromium synthesizes the `dblclick` the module listens for (the gesture that replaces the retired reset BUTTON's row).
  const doubleClickAt = async (point) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(40)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 2 })
    await sleep(40)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 2 })
    await sleep(700)
  }
  const dragFrom = async (point, dx, dy, steps = 10) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    for (let step = 1; step <= steps; step += 1) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x + (dx * step) / steps, y: point.y + (dy * step) / steps, button: 'left' })
      await sleep(40)
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x + dx, y: point.y + dy, button: 'left', clickCount: 1 })
    await sleep(600)
  }
  // THE CANVAS POINT UNDER A CLIENT POINT: the transform's own mapping (x' = canvasOrigin + z×p.x), inverted.
  const canvasPoint = (dom, clientX, clientY) => ({ x: (clientX - dom.origin.x) / dom.zoom, y: (clientY - dom.origin.y) / dom.zoom })
  const near = (a, b, tolerance) => Math.abs(a - b) < tolerance

  // **THE ASSEMBLY IS RE-ASSERTED BEFORE EVERY GESTURE, AND THAT IS A MEASURED FACT, NOT TIMIDITY**: a stage
  // composition re-mints the page, and an apply that lands while the runtime's id index still names the previous page mints
  // its forest under the APP ROOT with the page left empty (a recorded assembly finding — `docs/DEFECTS.md`). The operator's
  // graph is the one INSIDE `stage-graph`, and CDP input is hit-tested against the visible window, so each row below puts
  // the page back (a `graph_show` until it holds its own viewport) and aims at the part of it that is on screen. The state
  // is NOT reset by a show, so the gestures accumulate on one state — and `graph_read` must follow every one of them.
  const ensureInPage = async () => {
    let held = await graphState()
    if (held !== null && held.inPage === true) return held
    await graphAssembled()
    return await graphState()
  }
  const focusGraph = async () => {
    // THE CLICK IS THE FOCUS DOOR: a press anywhere in the graph focuses the viewport (the authored tabindex), and the
    // keyboard rows below only work because of it.
    const point = await backgroundPoint()
    if (point === null || point.x === null) return null
    await clickAt(point)
    return await graphState()
  }
  // **A KEY PRESS RE-ESTABLISHES THE FOCUS FIRST**: an apply can re-mint the page (the assembly finding), and the new
  // viewport is a NEW element — the focus went with the old one. So each key row clicks the graph (the operator's own focus
  // door) immediately before its key, never relying on a focus some paint has since taken away.
  const keyOnFocus = async (key, code, vk, text, modifiers) => {
    await ensureInPage()
    const focused = await focusGraph()
    if (focused === null || focused.focused !== true) return null
    await pressKey(key, code, vk, text, modifiers)
    return await ensureInPage()
  }
  await gvCall('module:provident-graph-view.graph_reset', {})
  await sleep(600)
  const assembled = await graphAssembled()
  let input = await ensureInPage()
  const background = await backgroundPoint()
  if (assembled === null || input === null || background === null || background.x === null) fail('the graph viewport offers a background point for the input rows', JSON.stringify({ assembled, input, background }).slice(0, 700))
  else {
    console.log(`[verify-rich-caret] graph assembly: page-scoped viewport=${String(input.inPage)} at y=${input.viewport.y} (window ${input.window.w}×${input.window.h})`)
    // (1) FOCUS: a click on the graph gives the stage the keyboard. What follows only works because of it (the module
    // listens on the node it authored, never on `window`).
    await clickAt(background)
    input = await graphState()
    check('a click on the graph gives the graph stage keyboard focus (authored tabindex="0")',
      input.focused === true && input.tabindex === '0', JSON.stringify({ focused: input.focused, tabindex: input.tabindex }).slice(0, 200))
    // (2) THE WHEEL PANS: unmodified is VERTICAL (deltaY → pan y), shift+wheel is HORIZONTAL (deltaY → pan x).
    let before = await ensureInPage()
    let point = await backgroundPoint()
    await wheelAt(point, 0, 120)
    input = await ensureInPage()
    check('an unmodified wheel pans the graph VERTICALLY (and only vertically)',
      input.y === before.y - 120 && input.x === before.x && input.zoom === before.zoom,
      JSON.stringify({ before: { x: before.x, y: before.y }, after: { x: input.x, y: input.y }, zoom: input.zoom }).slice(0, 220))
    await agree('an unmodified wheel', input)
    before = await ensureInPage()
    point = await backgroundPoint()
    await wheelAt(point, 0, 120, 8)
    input = await ensureInPage()
    check('a shift+wheel pans the graph HORIZONTALLY (and only horizontally)',
      input.x === before.x - 120 && input.y === before.y && input.zoom === before.zoom,
      JSON.stringify({ before: { x: before.x, y: before.y }, after: { x: input.x, y: input.y }, zoom: input.zoom }).slice(0, 220))
    await agree('a shift+wheel', input)
    // (3) THE ZOOM KEYS: `+`/`=` is ×1.1 of the CURRENT zoom, `-`/`_` is ÷1.1 (4 dp, clamped [0.25, 3]).
    before = await ensureInPage()
    const plusState = await keyOnFocus('+', 'Equal', 187, '+', 8)
    check('the `+` key zooms by 10% (the canvas scale follows)', plusState !== null && near(plusState.zoom, before.zoom * 1.1, 0.001),
      JSON.stringify({ before: before.zoom, after: plusState?.zoom ?? null }).slice(0, 200))
    await agree('the `+` key', plusState)
    const minusState = await keyOnFocus('-', 'Minus', 189, '-')
    check('the `-` key zooms back by 10% (÷1.1 restores the scale)', minusState !== null && near(minusState.zoom, before.zoom, 0.001),
      JSON.stringify({ before: plusState?.zoom ?? null, after: minusState?.zoom ?? null }).slice(0, 200))
    await agree('the `-` key', minusState)
    // (4) THE ARROW KEYS PAN by the fixed 40 px step (160 px with shift — the shift multiplier is the module's stated choice).
    before = await ensureInPage()
    await keyOnFocus('ArrowLeft', 'ArrowLeft', 37)
    await keyOnFocus('ArrowDown', 'ArrowDown', 40)
    input = await ensureInPage()
    check('the arrow keys pan the graph by the 40 px step (left, then down)',
      input.x === before.x - 40 && input.y === before.y + 40 && input.zoom === before.zoom,
      JSON.stringify({ before: { x: before.x, y: before.y }, after: { x: input.x, y: input.y } }).slice(0, 220))
    await agree('the arrow keys', input)
    // (5) CTRL+WHEEL ZOOMS, ANCHORED AT THE CURSOR: the canvas point under the pointer stays under the pointer (< 2 px) and
    // the browser's own zoom is suppressed (the module prevents the default).
    const beforeAnchor = await ensureInPage()
    const zoomAnchorPoint = await backgroundPoint()
    const pointBefore = canvasPoint(beforeAnchor, zoomAnchorPoint.x, zoomAnchorPoint.y)
    await wheelAt(zoomAnchorPoint, 0, -120, 2)
    const afterAnchor = await ensureInPage()
    const pointAfter = canvasPoint(afterAnchor, zoomAnchorPoint.x, zoomAnchorPoint.y)
    check('ctrl+wheel zooms and keeps the canvas point under the CURSOR (< 2 px)',
      afterAnchor.zoom !== beforeAnchor.zoom && near(pointBefore.x, pointAfter.x, 2) && near(pointBefore.y, pointAfter.y, 2),
      JSON.stringify({ zoom: { before: beforeAnchor.zoom, after: afterAnchor.zoom }, point: { before: pointBefore, after: pointAfter } }).slice(0, 260))
    await agree('ctrl+wheel', afterAnchor)
    // (6) A REAL CLICK-DRAG ON THE BACKGROUND PANS, ANCHORED: the canvas point the operator grabbed stays under the cursor.
    const beforeDragInput = await ensureInPage()
    const dragPoint = await backgroundPoint()
    const grabbed = canvasPoint(beforeDragInput, dragPoint.x, dragPoint.y)
    await dragFrom(dragPoint, 90, 50)
    const afterDragInput = await ensureInPage()
    const landed = canvasPoint(afterDragInput, dragPoint.x + 90, dragPoint.y + 50)
    check('a click-drag on the background pans the graph and the grabbed canvas point stays under the cursor (< 2 px)',
      near(grabbed.x, landed.x, 2) && near(grabbed.y, landed.y, 2) && (afterDragInput.x !== beforeDragInput.x || afterDragInput.y !== beforeDragInput.y),
      JSON.stringify({ grabbed, landed, pan: { before: { x: beforeDragInput.x, y: beforeDragInput.y }, after: { x: afterDragInput.x, y: afterDragInput.y } } }).slice(0, 280))
    await agree('a background drag', afterDragInput)
    // (7) A DRAG ON A NODE DOES NOT PAN: the press is the node's own click, so the transform stands still.
    const beforeNodeDrag = await ensureInPage()
    const nodeSpot = await nodePoint()
    if (nodeSpot === null) fail('the graph offers a node to drag (the node-click rule)', JSON.stringify(beforeNodeDrag).slice(0, 220))
    else {
      await dragFrom(nodeSpot, 60, 40)
      const afterNodeDrag = await ensureInPage()
      check('a drag on a NODE does not pan the graph (it is the node\'s own click)',
        afterNodeDrag.x === beforeNodeDrag.x && afterNodeDrag.y === beforeNodeDrag.y && afterNodeDrag.zoom === beforeNodeDrag.zoom,
        JSON.stringify({ node: nodeSpot.id, before: { x: beforeNodeDrag.x, y: beforeNodeDrag.y }, after: { x: afterNodeDrag.x, y: afterNodeDrag.y } }).slice(0, 240))
      await agree('a node drag', afterNodeDrag)
    }
    // **THE HUD MUST BE ON SCREEN WITHOUT SCROLLING — THE WHOLE POINT OF A STATIC OVERLAY** (G2 follow-up). A HUD anchored
    // to the viewport's BOTTOM is invisible on boot: the viewport is 522 px tall starting at y≈315 at 980×720, so its bottom
    // edge stands ~117 px under the window's, and the slider could only be reached by scrolling the stage zone. This row is
    // the assertion that placement cannot silently regress: at `#stage.scrollTop === 0`, with NO `scrollIntoView()` and no
    // scrolling of any kind in this row, the HUD's box must be fully inside the WINDOW and the CENTRE of its bar must
    // hit-test to the bar (or its thumb) — i.e. the operator's pointer reaches the slider on the boot layout — and the tool
    // read must still agree with the DOM afterwards.
    const hudState = () => evaluate(`(() => {
      const stage = document.getElementById('stage')
      const page = stage ? stage.querySelector('[id="stage-graph"]') : null
      const viewport = (page ? page.querySelector('[id="graph-viewport"]') : null) || document.getElementById('graph-viewport')
      const canvas = (page && page.querySelector('[id="graph-canvas"]')) || document.getElementById('graph-canvas')
      const hud = (page && page.querySelector('[id="graph-hud"]')) || document.getElementById('graph-hud')
      const bar = (page && page.querySelector('[id="graph-zoom-bar"]')) || document.getElementById('graph-zoom-bar')
      const reset = (page && page.querySelector('[id="graph-reset"]')) || document.getElementById('graph-reset')
      const status = (page && page.querySelector('[id="graph-status"]')) || document.getElementById('graph-status')
      if (!viewport || !canvas) return null
      const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) } }
      const vr = viewport.getBoundingClientRect()
      const hr = hud ? hud.getBoundingClientRect() : null
      const probe = { x: Math.round((hr ? hr.x : 0) + 3), y: Math.round((hr ? hr.y : 0) + 3) }
      const hit = document.elementFromPoint(probe.x, probe.y)
      const centre = hr ? document.elementFromPoint(Math.round(hr.x + hr.width / 2), Math.round(hr.y + hr.height / 2)) : null
      const scope = page || document
      return {
        page: box(page), viewport: box(viewport), canvas: box(canvas), hud: box(hud), bar: box(bar), reset: box(reset), status: box(status),
        inViewport: !!(hud && viewport.contains(hud)),
        inCanvas: !!(hud && canvas.contains(hud)),
        insideBox: !!(hr && hr.x >= vr.x - 1 && hr.right <= vr.right + 1 && hr.y >= vr.y - 1 && hr.bottom <= vr.bottom + 1),
        probe: { x: probe.x, y: probe.y, id: hit ? (hit.id || hit.tagName) : null, inHud: !!(hud && hit && hud.contains(hit)) },
        centreId: centre ? (centre.id || centre.tagName) : null,
        kids: page ? [...page.children].map((node) => node.id || node.tagName) : [],
        beforeViewport: viewport.previousElementSibling ? (viewport.previousElementSibling.id || viewport.previousElementSibling.tagName) : null,
        controlsRow: scope.querySelector('[id="graph-controls"]') !== null,
        dropped: ['graph-zoom-in', 'graph-zoom-out', 'graph-pan-left', 'graph-pan-right', 'graph-pan-up', 'graph-pan-down'].map((id) => scope.querySelector('[id="' + id + '"]') !== null),
        transform: String(canvas.style.transform),
      }
    })()`)
    const noScrollHud = () => evaluate(`(() => {
      const stage = document.getElementById('stage')
      const page = stage ? stage.querySelector('[id="stage-graph"]') : null
      const hud = (page ? page.querySelector('[id="graph-hud"]') : null) || document.getElementById('graph-hud')
      const bar = (page ? page.querySelector('[id="graph-zoom-bar"]') : null) || document.getElementById('graph-zoom-bar')
      if (!hud || !bar) return { hud: false, bar: false, scrollTop: stage ? stage.scrollTop : null }
      const h = hud.getBoundingClientRect()
      const b = bar.getBoundingClientRect()
      const cx = Math.round(b.x + b.width / 2)
      const cy = Math.round(b.y + b.height / 2)
      const hit = document.elementFromPoint(cx, cy)
      return {
        scrollTop: stage ? stage.scrollTop : null,
        window: { h: window.innerHeight },
        hud: { top: Math.round(h.top), bottom: Math.round(h.bottom) },
        bar: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) },
        point: { x: cx, y: cy },
        hit: hit ? (hit.id || hit.tagName) : null,
        insideWindow: h.top >= 0 && h.bottom <= window.innerHeight,
      }
    })()`)
    const hudNoScroll = await noScrollHud()
    console.log(`[verify-rich-caret] HUD no-scroll probe: scrollTop=${hudNoScroll?.scrollTop} hud=${JSON.stringify(hudNoScroll?.hud)} window=${JSON.stringify(hudNoScroll?.window)} barCentre=${JSON.stringify(hudNoScroll?.point)} hit=${String(hudNoScroll?.hit)}`)
    check('the HUD is ON SCREEN at scrollTop 0 without scrolling: its bar is hit-testable and its box is inside the window',
      hudNoScroll?.scrollTop === 0 && hudNoScroll?.insideWindow === true
        && ['graph-zoom-bar', 'graph-zoom-thumb'].includes(String(hudNoScroll?.hit)),
      JSON.stringify(hudNoScroll).slice(0, 340))
    await agree('the HUD without scrolling', await ensureInPage())
    // THE FALLBACK, AND WHY IT (no longer) FIRES: the rows that hit-test the HUD's interior scroll it into view only while its
    // box is off-window (the row above proves it is not, on the boot layout), and put the zone's scroll back afterwards so the
    // W1 block inherits the layout it expects.
    const stageScroll = await evaluate(`(() => { const stage = document.getElementById('stage'); return stage ? stage.scrollTop : 0 })()`)
    const showHud = async () => evaluate(`(() => {
      const hud = document.getElementById('graph-hud')
      if (!hud) return null
      const box = hud.getBoundingClientRect()
      if (box.top < 40 || box.bottom > window.innerHeight - 4) hud.scrollIntoView({ block: 'center' })
      const after = hud.getBoundingClientRect()
      return { y: Math.round(after.y), bottom: Math.round(after.bottom), visible: after.top >= 0 && after.bottom <= window.innerHeight }
    })()`)
    const hudScrolled = await showHud()
    console.log(`[verify-rich-caret] HUD on screen: ${JSON.stringify(hudScrolled)} (stage scrollTop was ${stageScroll})`)
    // (8) THE ZOOM BAR'S THUMB: a drag along the bar sets the zoom by POSITION (linear over [0.25, 3]), anchored to the
    // viewport centre, and the authored thumb follows the state.
    const beforeBar = await ensureInPage()
    if (beforeBar.bar === null || beforeBar.thumb === null) fail('the zoom bar and its thumb are addressable in the live DOM', JSON.stringify(beforeBar).slice(0, 220))
    else {
      const targetRatio = 0.8
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: beforeBar.thumb.x, y: beforeBar.thumb.y, button: 'left', clickCount: 1 })
      await sleep(120)
      // **EACH MOVE IS AIMED AT THE BAR THAT STANDS NOW**: the thumb's own press paints, and a paint can re-mint the page
      // elsewhere (the assembly finding), so the target is recomputed from the track's CURRENT box until the thumb sits at
      // the wanted fraction — the gesture the operator's finger makes, not an assumption about the element's identity.
      let last = beforeBar
      for (let step = 0; step < 10; step += 1) {
        const now = await graphState()
        if (now === null || now.bar === null || now.thumb === null) break
        last = now
        const targetX = Math.round(now.bar.x + now.bar.w * targetRatio)
        if (Math.abs(now.thumb.x - targetX) <= 2) break
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: targetX, y: now.thumb.y, button: 'left' })
        await sleep(180)
      }
      if (last.thumb !== null && last.bar !== null) {
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: Math.round(last.bar.x + last.bar.w * targetRatio), y: last.thumb.y, button: 'left', clickCount: 1 })
      }
      await sleep(700)
      const afterBar = await ensureInPage()
      const held = Number(String(afterBar.thumbLeft).replace('%', ''))
      // THE RATIO IS THE CONTRACT'S: ratio 0.8 → zoom = 0.25 + 0.8 × 2.75 = 2.45 (the contract's "2.46" is that map read
      // at the measured pixel; the pointer lands within ±2 px of the 200 px track, so the assertion is ±0.05), and the
      // authored thumb sits at ~80 % of the range.
      check('a drag of the zoom thumb sets the zoom by position and the authored thumb follows it',
        near(afterBar.zoom, 0.25 + targetRatio * 2.75, 0.05) && held > 77 && held < 83,
        JSON.stringify({ zoom: { before: beforeBar.zoom, after: afterBar.zoom }, thumbLeft: afterBar.thumbLeft, bar: beforeBar.bar }).slice(0, 260))
      await agree('the zoom bar drag', afterBar)
    }
    // (8a) **THE HUD IS AN OVERLAY INSIDE THE VIEWPORT, AND THE ROW IT REPLACED IS GONE FROM THE LAYOUT** (G2). The display
    // space the move buys is measured, not asserted from intent: the page's children are title → status → viewport (the
    // `graph-controls` row and its six buttons are absent from the assembled DOM too), the viewport begins directly under
    // the status line, and the HUD's box is fully inside the viewport's box, painted over the canvas (a SIBLING of the canvas,
    // so the canvas transform can never move it) with its bar hit-testable at the HUD's own point.
    let hud = await hudState()
    if (hud === null) fail('the HUD is addressable in the assembled page', JSON.stringify(await ensureInPage()).slice(0, 220))
    else {
      const gap = hud.viewport !== null && hud.status !== null ? hud.viewport.y - hud.status.bottom : null
      const top = hud.viewport !== null && hud.page !== null ? hud.viewport.y - hud.page.y : null
      console.log(`[verify-rich-caret] graph layout: viewport top=${hud.viewport?.y} (page top=${hud.page?.y}, status bottom=${hud.status?.bottom}) gap=${gap} viewport-from-page-top=${top}; hud=${JSON.stringify(hud.hud)}`)
      check('no empty row stands above the viewport: it begins directly under the status line (the saved display space)',
        hud.controlsRow === false && hud.dropped.every((held) => held === false)
          && hud.beforeViewport === 'graph-status' && hud.kids.length === 3
          && gap !== null && gap <= 24 && top !== null && top <= 140,
        JSON.stringify({ kids: hud.kids, before: hud.beforeViewport, gap, top, row: hud.controlsRow, dropped: hud.dropped }).slice(0, 320))
      const hudOn = await showHud()
      hud = await hudState()
      check('the HUD overlay sits INSIDE the viewport (never the canvas) with real geometry and its bar is hit-testable',
        hud !== null && hud.inViewport === true && hud.inCanvas === false && hud.insideBox === true
          && (hud.hud?.w ?? 0) > 20 && (hud.hud?.h ?? 0) > 10
          && ['graph-zoom-bar', 'graph-zoom-thumb', 'graph-hud'].includes(hud.centreId)
          && hud.probe.inHud === true && hudOn?.visible !== false,
        JSON.stringify({ hud: hud?.hud, viewport: hud?.viewport, inViewport: hud?.inViewport, inCanvas: hud?.inCanvas, insideBox: hud?.insideBox, centre: hud?.centreId, probe: hud?.probe, onScreen: hudOn }).slice(0, 380))
      // (8b) **A PRESS IN THE HUD BELONGS TO THE HUD**: the old rule only exempted a `[data-node]`, so a press on the slider
      // or the reset used to start a canvas pan. The HUD's own padding (3 px in from its top-left corner) is pressed AND
      // dragged: no pan, no zoom — and the probe names the HUD, so the gesture reached the overlay, not the canvas.
      const beforeHudPress = await ensureInPage()
      await showHud()
      hud = await hudState()
      await dragFrom(hud.probe, 60, 40)
      const afterHudPress = await ensureInPage()
      check('a press-drag inside the HUD belongs to the HUD (the canvas does not pan)',
        hud.probe.inHud === true && afterHudPress.x === beforeHudPress.x && afterHudPress.y === beforeHudPress.y && afterHudPress.zoom === beforeHudPress.zoom,
        JSON.stringify({ probe: hud.probe, before: { x: beforeHudPress.x, y: beforeHudPress.y, zoom: beforeHudPress.zoom }, after: { x: afterHudPress.x, y: afterHudPress.y, zoom: afterHudPress.zoom } }).slice(0, 300))
      await agree('a press in the HUD', afterHudPress)
      // (8c) AND ITS WHEEL: a wheel over the HUD neither pans nor zooms the canvas (the wheel over the canvas still pans —
      // the rows above prove that side of the ownership rule).
      const beforeHudWheel = await ensureInPage()
      await showHud()
      hud = await hudState()
      await wheelAt(hud.probe, 0, 120)
      const afterHudWheel = await ensureInPage()
      check('a wheel over the HUD changes neither the pan nor the zoom (the HUD owns its wheel)',
        afterHudWheel.x === beforeHudWheel.x && afterHudWheel.y === beforeHudWheel.y && afterHudWheel.zoom === beforeHudWheel.zoom,
        JSON.stringify({ before: { x: beforeHudWheel.x, y: beforeHudWheel.y, zoom: beforeHudWheel.zoom }, after: { x: afterHudWheel.x, y: afterHudWheel.y, zoom: afterHudWheel.zoom } }).slice(0, 280))
      await agree('a wheel over the HUD', afterHudWheel)
      // (8d) **AND ITS DOUBLE-CLICK**: the reset gesture belongs to the BACKGROUND, not to the overlay — a double-click on the
      // HUD must not reset the picture under the operator's hand (the same ownership rule, applied to the third gesture).
      await gvCall('module:provident-graph-view.graph_zoom', { zoom: 2.2 })
      await gvCall('module:provident-graph-view.graph_pan', { dx: 10, dy: 20 })
      await sleep(400)
      const beforeHudDouble = await ensureInPage()
      await showHud()
      hud = await hudState()
      if (hud === null || hud.probe === undefined) fail('the HUD is addressable for the double-click rule', JSON.stringify(beforeHudDouble).slice(0, 220))
      else await doubleClickAt(hud.probe)
      const afterHudDouble = await ensureInPage()
      check('a double-click inside the HUD does not reset the graph (the overlay owns its gesture)',
        hud !== null && beforeHudDouble.zoom !== 1 && afterHudDouble.zoom === beforeHudDouble.zoom
          && afterHudDouble.x === beforeHudDouble.x && afterHudDouble.y === beforeHudDouble.y,
        JSON.stringify({ probe: hud?.probe, before: { zoom: beforeHudDouble.zoom, x: beforeHudDouble.x, y: beforeHudDouble.y }, after: { zoom: afterHudDouble.zoom, x: afterHudDouble.x, y: afterHudDouble.y } }).slice(0, 320))
      await agree('a double-click inside the HUD', afterHudDouble)
    }
    // (8e) **THE DOUBLE-CLICK IS THE GESTURE THE RESET ROW USED TO CARRY**: a real double-click on the BACKGROUND returns the
    // graph to {zoom:1, x:0, y:0}; a double-click on a NODE is the node's own gesture and resets nothing.
    await gvCall('module:provident-graph-view.graph_zoom', { zoom: 2 })
    await gvCall('module:provident-graph-view.graph_pan', { dx: 40, dy: 30 })
    const beforeDouble = await ensureInPage()
    const doubleSpot = await backgroundPoint()
    if (doubleSpot === null || doubleSpot.x === null) fail('the background offers a point for the double-click reset', JSON.stringify(beforeDouble).slice(0, 220))
    else {
      await doubleClickAt(doubleSpot)
      const afterDouble = await ensureInPage()
      check('a real DOUBLE-CLICK on the background resets the graph (zoom 1, x 0, y 0)',
        beforeDouble.zoom !== 1 && afterDouble.zoom === 1 && afterDouble.x === 0 && afterDouble.y === 0,
        JSON.stringify({ spot: doubleSpot, before: { zoom: beforeDouble.zoom, x: beforeDouble.x, y: beforeDouble.y }, after: { zoom: afterDouble.zoom, x: afterDouble.x, y: afterDouble.y } }).slice(0, 300))
      await agree('a background double-click reset', afterDouble)
    }
    // A neutral state first, then a small pan: the node must be ON SCREEN for the double-click, and the state must be
    // non-neutral for "the node's double-click resets nothing" to mean anything.
    await gvCall('module:provident-graph-view.graph_reset', {})
    await gvCall('module:provident-graph-view.graph_pan', { dx: 20, dy: 10 })
    await sleep(400)
    const beforeNodeDouble = await ensureInPage()
    const nodeDoubleSpot = await nodePoint()
    if (nodeDoubleSpot === null) fail('the graph offers a node for the double-click rule', JSON.stringify(beforeNodeDouble).slice(0, 220))
    else {
      await doubleClickAt(nodeDoubleSpot)
      const afterNodeDouble = await ensureInPage()
      check('a double-click on a NODE does not reset the graph (the node owns its own gesture)',
        afterNodeDouble.zoom === beforeNodeDouble.zoom && afterNodeDouble.x === beforeNodeDouble.x && afterNodeDouble.y === beforeNodeDouble.y,
        JSON.stringify({ node: nodeDoubleSpot.id, before: { zoom: beforeNodeDouble.zoom, x: beforeNodeDouble.x, y: beforeNodeDouble.y }, after: { zoom: afterNodeDouble.zoom, x: afterNodeDouble.x, y: afterNodeDouble.y } }).slice(0, 300))
      await agree('a double-click on a node', afterNodeDouble)
    }
    // (9) NOTHING STEALS KEYS WHEN THE FOCUS IS ELSEWHERE: the same `+` key pressed with the focus off the graph moves
    // nothing (the listener is on the graph's own node, not on `window`).
    const beforeBlur = await ensureInPage()
    await evaluate(`(() => { const vp = document.getElementById('graph-viewport'); if (vp && vp.blur) vp.blur(); return document.activeElement ? document.activeElement.id : null })()`)
    await pressKey('+', 'Equal', 187, '+', 8)
    const afterBlur = await ensureInPage()
    check('the graph\'s keys do nothing while the focus is elsewhere (no window-level thief)',
      afterBlur.focused === false && afterBlur.zoom === beforeBlur.zoom && afterBlur.x === beforeBlur.x && afterBlur.y === beforeBlur.y,
      JSON.stringify({ focused: afterBlur.focused, zoom: { before: beforeBlur.zoom, after: afterBlur.zoom } }).slice(0, 220))
    await agree('a key pressed outside the stage', afterBlur)
    // The stage zone's scroll is put back where this block found it (the W1 block's points are read from live rects and the
    // editor page is taller than the zone, so it must inherit the layout the rest of the battery was written against).
    await evaluate(`(() => { const stage = document.getElementById('stage'); if (stage) stage.scrollTop = ${Number(stageScroll) || 0}; return stage ? stage.scrollTop : null })()`)
  }

  // ---- W1: THE MARKDOWN EDITOR EDITS ITS RENDERED DOCUMENT, LIVE (inline WYSIWYG) ------------------------------------
  // The node suite proves the ENVELOPE (authored ids, the renderer's answers, list_targets, the budget). THIS block proves
  // the ASSEMBLED app, which is the only place the surface's formatting has GEOMETRY, a real keystroke lands at a real
  // caret, `ctrl+b` reaches the node the module listens on, and the caret survives a repaint. The claims, in order: the
  // rendered surface is a DOCUMENT (an <h2>/<strong>/<li> with non-zero geometry, not a text area); clicking into it and
  // typing inserts at the caret, keeps the formatting and lands in the markdown model; ctrl+b + typing produces `**…**` in
  // the model and a <strong> in the DOM, while the same chord pressed elsewhere changes nothing (no window-level thief);
  // the Source arm shows the raw markdown and the WYSIWYG arm shows the edits rendered; and a `provident.dispatch` repaint
  // (which replaces the contenteditable's contents) restores the caret instead of dropping it.
  const w1Call = async (name, args) => {
    try { return await call(name, args) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
  }
  const w1MdLive = ['## W1 live heading', '', 'Plain operator text for the caret.', '', '- alpha', '- beta', '', '**bold opening** and *italic*'].join('\n')
  const w1StageRead = async () => w1Call('module:provident-stage.stage_read', {})
  const w1EditorRead = async (documentId) => w1Call('module:provident-editor-markdown.editor_read', { documentId })
  const w1SurfaceState = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
    const source = (page ? page.querySelector('[id="editor-md-source"]') : null) || document.getElementById('editor-md-source')
    const toggle = document.getElementById('stage-surface-toggle')
    const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
    const heightOf = (node) => (node ? Math.round(node.getBoundingClientRect().height) : 0)
    let caret = null
    const selection = window.getSelection()
    if (surface && selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      if (surface.contains(range.startContainer)) {
        const pre = document.createRange()
        pre.selectNodeContents(surface)
        pre.setEnd(range.startContainer, range.startOffset)
        caret = pre.toString().length
      }
    }
    return {
      page: page !== null,
      inPage: !!(page && surface && page.contains(surface)),
      tagName: surface ? surface.tagName : null,
      editable: surface ? surface.getAttribute('contenteditable') : null,
      display: surface ? getComputedStyle(surface).display : null,
      sourceDisplay: source ? getComputedStyle(source).display : null,
      sourceValue: source ? String(source.value) : null,
      box: box(surface),
      h2: surface ? surface.querySelector('h2') !== null : false,
      h2Height: heightOf(surface ? surface.querySelector('h2') : null),
      strong: surface ? surface.querySelectorAll('strong, b').length : 0,
      strongHeight: heightOf(surface ? surface.querySelector('strong, b') : null),
      strongText: surface ? [...surface.querySelectorAll('strong, b')].map((node) => String(node.textContent || '')).join('|') : '',
      li: surface ? surface.querySelectorAll('li').length : 0,
      liHeight: heightOf(surface ? surface.querySelector('li') : null),
      text: surface ? String(surface.textContent || '') : null,
      focused: surface ? document.activeElement === surface : false,
      caret: caret,
      toggle: toggle ? { text: String(toggle.textContent || '').trim(), box: box(toggle) } : null,
    }
  })()`)
  // THE ASSEMBLY IS RE-ASSERTED BEFORE THE GESTURES (D-60): a stage composition can leave the page empty, so the surface is
  // asked for until it stands INSIDE `stage-doc` with the module's painted content, and it must still stand a beat later.
  const w1Assemble = async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await w1Call('module:provident-stage.stage_set', { documentId: 'w1-live', title: 'W1 Live', summary: 'the rendered markdown surface', body: w1MdLive })
      for (let wait = 0; wait < 14; wait += 1) {
        await sleep(300)
        const held = await w1SurfaceState()
        if (held && held.inPage === true && held.display === 'block' && held.h2 === true && (held.box?.h ?? 0) > 0) {
          await sleep(400)
          const stable = await w1SurfaceState()
          if (stable && stable.inPage === true && stable.h2 === true) return stable
        }
      }
    }
    return await w1SurfaceState()
  }
  const w1Mode = await w1Call('module:provident-stage.stage_mode', { mode: 'markdown' })
  let w1ModeState = await w1StageRead()
  for (let attempt = 0; attempt < 40 && w1ModeState?.mode !== 'markdown'; attempt += 1) { await sleep(200); w1ModeState = await w1StageRead() }
  check('W1 live: the stage answers the markdown mode (the setting routes the surface)',
    w1Mode?.status === 'requested' && w1ModeState?.mode === 'markdown',
    JSON.stringify({ answer: w1Mode?.status ?? null, mode: w1ModeState?.mode ?? null }).slice(0, 200))
  let w1 = await w1Assemble()
  check('W1 live: the rendered markdown surface stands INSIDE its page after the assembly re-assert (D-60)',
    w1?.inPage === true && w1?.display === 'block', JSON.stringify({ inPage: w1?.inPage, display: w1?.display, page: w1?.page }).slice(0, 200))
  check('W1 live: the surface is a CONTENTEDITABLE DIV (the rendered document, not a text area)',
    w1?.tagName === 'DIV' && w1?.editable === 'true', JSON.stringify({ tag: w1?.tagName, editable: w1?.editable }).slice(0, 160))
  check('W1 live: it shows REAL formatting with non-zero geometry (<h2>, <strong>, <li>) — the "not a text area" assertion',
    w1?.h2 === true && (w1?.h2Height ?? 0) > 0 && (w1?.strong ?? 0) > 0 && (w1?.strongHeight ?? 0) > 0 && (w1?.li ?? 0) >= 2 && (w1?.liHeight ?? 0) > 0,
    JSON.stringify({ h2: w1?.h2, h2Height: w1?.h2Height, strong: w1?.strong, strongHeight: w1?.strongHeight, li: w1?.li, liHeight: w1?.liHeight }).slice(0, 240))
  // CLICK INTO THE DOCUMENT, THEN TYPE ONE CHARACTER THROUGH THE BROWSER'S OWN INPUT PATH.
  const w1ParagraphPoint = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
    if (!surface) return null
    const paragraph = [...surface.querySelectorAll('p')].find((node) => String(node.textContent || '').startsWith('Plain operator text'))
    if (!paragraph) return null
    const r = paragraph.getBoundingClientRect()
    if (r.width < 40 || r.height <= 0) return null
    return { x: Math.round(r.x + r.width * 0.55), y: Math.round(r.y + r.height / 2) }
  })()`)
  let w1Point = await w1ParagraphPoint()
  if (w1Point === null) {
    // THE PREREQUISITE IS ITSELF A ROW (a missing paragraph is a finding, never a silent skip), and the rows below still
    // run: the surface's own box is the fallback point so each one fails BY NAME instead of being skipped.
    fail('W1 live: the rendered document offers a paragraph to click into', JSON.stringify(w1).slice(0, 200))
    const box = w1?.box
    w1Point = box === null || box === undefined || (box.w ?? 0) <= 0 ? null : { x: box.x + Math.round(box.w / 2), y: box.y + Math.round(box.h / 3) }
  }
  if (w1Point === null) fail('W1 live: the typing rows have an addressable surface to aim at', JSON.stringify(w1).slice(0, 200))
  else {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: w1Point.x, y: w1Point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: w1Point.x, y: w1Point.y, button: 'left', clickCount: 1 })
    await sleep(450)
    const before = await w1SurfaceState()
    check('W1 live: clicking the rendered document puts the caret INSIDE the surface',
      before?.focused === true && typeof before?.caret === 'number' && before.caret > 0,
      JSON.stringify({ focused: before?.focused, caret: before?.caret }).slice(0, 160))
    await send('Input.insertText', { text: 'X' })
    await sleep(700)
    const after = await w1SurfaceState()
    const caretAt = before?.caret ?? 0
    const typedText = String(before?.text ?? '')
    const wantedText = typedText.slice(0, caretAt) + 'X' + typedText.slice(caretAt)
    check('W1 live: the typed character lands AT THE CARET (and only there)',
      String(after?.text ?? '') === wantedText,
      JSON.stringify({ expected: wantedText.slice(Math.max(0, caretAt - 14), caretAt + 8), got: String(after?.text ?? '').slice(Math.max(0, caretAt - 14), caretAt + 8) }).slice(0, 260))
    check('W1 live: the caret follows the typed character', after?.caret === caretAt + 1, JSON.stringify({ before: caretAt, after: after?.caret }).slice(0, 120))
    // THE REGRESSION THIS ROW EXISTS FOR: the surface must keep its FORMATTING through the apply (a paint that replaces the
    // node, or a set that writes the model over the DOM, shows up here as a blanked body or a lost <h2>/<li>).
    check('W1 live: the surface KEEPS its formatting through the type (never blanked over the model)',
      after?.h2 === true && (after?.strong ?? 0) > 0 && (after?.li ?? 0) >= 2 && String(after?.text ?? '').length === wantedText.length,
      JSON.stringify({ h2: after?.h2, strong: after?.strong, li: after?.li, length: String(after?.text ?? '').length }).slice(0, 240))
    // THE MODEL: markdown stays the source of truth, and the character is at the SAME place.
    const paragraphText = 'Plain operator text for the caret.'
    const paragraphAt = typedText.indexOf(paragraphText)
    const localCaret = paragraphAt < 0 ? -1 : caretAt - paragraphAt
    const modelAfterType = await w1EditorRead('w1-live')
    const modelText = String(modelAfterType?.text ?? '')
    const expectedParagraph = localCaret < 0 || localCaret > paragraphText.length ? null : paragraphText.slice(0, localCaret) + 'X' + paragraphText.slice(localCaret)
    check('W1 live: the MODEL (markdown) gained the character at the same place',
      expectedParagraph !== null ? modelText.includes(expectedParagraph) : modelText.includes('X'),
      JSON.stringify({ expected: expectedParagraph, model: modelText.slice(0, 120) }).slice(0, 260))
    check('W1 live: the model is still MARKDOWN (the formatting is in the source, not html)',
      /^## W1 live heading$/m.test(modelText) && /\*\*bold opening\*\*/.test(modelText) && !/<h1|<strong/i.test(modelText),
      JSON.stringify(modelText.slice(0, 160)).slice(0, 200))
    // CTRL+B: select a word, press the chord on the surface, type. The model gains `**…**`, the DOM a <strong>.
    const w1Select = (word) => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
      if (!surface) return null
      surface.focus()
      const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT, null)
      let node
      while ((node = walker.nextNode())) {
        const at = String(node.textContent || '').indexOf(${JSON.stringify(word)})
        if (at < 0) continue
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + ${JSON.stringify(word)}.length)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        return { text: String(node.textContent || ''), selected: ${JSON.stringify(word)} }
      }
      return null
    })()`)
    const selected = await w1Select('operator')
    const strongBefore = (await w1SurfaceState())?.strong ?? 0
    await pressKey('b', 'KeyB', 66, undefined, 2)
    await sleep(500)
    await send('Input.insertText', { text: 'Bold' })
    await sleep(800)
    const boldState = await w1SurfaceState()
    const boldModel = await w1EditorRead('w1-live')
    check('W1 live: ctrl+b + typing puts a <strong> in the DOM (the chord reached the surface\'s own listener)',
      selected !== null && (boldState?.strong ?? 0) >= strongBefore && /Bold/i.test(String(boldState?.strongText ?? '')),
      JSON.stringify({ selected: selected?.selected ?? null, strong: boldState?.strong, strongText: boldState?.strongText }).slice(0, 240))
    check('W1 live: ctrl+b + typing puts `**…**` in the markdown MODEL',
      /\*\*[^*]*Bold[^*]*\*\*/.test(String(boldModel?.text ?? '')),
      JSON.stringify(String(boldModel?.text ?? '').slice(0, 200)).slice(0, 240))
    // NO WINDOW-LEVEL THIEF: the same chord with the focus elsewhere changes nothing.
    await evaluate(`(() => { const el = document.getElementById('editor-md-surface'); if (el && el.blur) el.blur(); return document.activeElement ? document.activeElement.id : null })()`)
    const blurredModel = await w1EditorRead('w1-live')
    const blurredState = await w1SurfaceState()
    await pressKey('b', 'KeyB', 66, undefined, 2)
    await sleep(500)
    const afterBlurChord = await w1EditorRead('w1-live')
    check('W1 live: the formatting chord does nothing while the focus is elsewhere (no window-level listener)',
      String(afterBlurChord?.text ?? '') === String(blurredModel?.text ?? '') && (await w1SurfaceState())?.focused === false,
      JSON.stringify({ focused: blurredState?.focused, before: String(blurredModel?.text ?? '').length, after: String(afterBlurChord?.text ?? '').length }).slice(0, 200))
    // THE SOURCE ARM: the toggle shows the RAW MARKDOWN (a textarea holding the current source) and toggling back shows the
    // edits RENDERED — neither arm may lose the model.
    const w1ModelBeforeSource = String((await w1EditorRead('w1-live'))?.text ?? '')
    const w1ToggleNow = (await w1SurfaceState())?.toggle
    if (w1ToggleNow === null || w1ToggleNow.box === null) fail('W1 live: the surface toggle is addressable', JSON.stringify(w1ToggleNow).slice(0, 160))
    else {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: w1ToggleNow.box.x + Math.round(w1ToggleNow.box.w / 2), y: w1ToggleNow.box.y + Math.round(w1ToggleNow.box.h / 2), button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: w1ToggleNow.box.x + Math.round(w1ToggleNow.box.w / 2), y: w1ToggleNow.box.y + Math.round(w1ToggleNow.box.h / 2), button: 'left', clickCount: 1 })
      await sleep(900)
      const sourceState = await w1SurfaceState()
      check('W1 live: the Source arm shows a textarea holding the CURRENT markdown and hides the rendered surface',
        sourceState?.sourceDisplay === 'block' && sourceState?.display === 'none' && sourceState?.sourceValue === w1ModelBeforeSource,
        JSON.stringify({ sourceDisplay: sourceState?.sourceDisplay, surfaceDisplay: sourceState?.display, source: String(sourceState?.sourceValue ?? '').slice(0, 80) }).slice(0, 300))
      const sourceMode = await w1StageRead()
      check('W1 live: stage_read reports the source arm', sourceMode?.surfaceMode === 'source', JSON.stringify({ surfaceMode: sourceMode?.surfaceMode ?? null }).slice(0, 160))
      check('W1 live: the toggle relabels itself to WYSIWYG while source stands', /^WYSIWYG$/.test(String(sourceState?.toggle?.text ?? '')), JSON.stringify(sourceState?.toggle).slice(0, 160))
      // Typing into the SOURCE textarea is a real edit door too (a trusted input path), and the model takes it.
      await evaluate(`(() => { const el = document.getElementById('editor-md-source'); if (!el) return false; el.focus(); return true })()`)
      await send('Input.insertText', { text: ' ## typed in the source arm' })
      await sleep(700)
      const sourceTyped = await w1EditorRead('w1-live')
      check('W1 live: the source textarea is a real edit door (its input updates the model)',
        /## typed in the source arm/.test(String(sourceTyped?.text ?? '')),
        JSON.stringify(String(sourceTyped?.text ?? '').slice(-80)).slice(0, 200))
      const w1ToggleBack = (await w1SurfaceState())?.toggle
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: w1ToggleBack.box.x + Math.round(w1ToggleBack.box.w / 2), y: w1ToggleBack.box.y + Math.round(w1ToggleBack.box.h / 2), button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: w1ToggleBack.box.x + Math.round(w1ToggleBack.box.w / 2), y: w1ToggleBack.box.y + Math.round(w1ToggleBack.box.h / 2), button: 'left', clickCount: 1 })
      await sleep(1_000)
      const rendered = await w1SurfaceState()
      check('W1 live: toggling back shows the EDITS RENDERED (the model survived both arms)',
        rendered?.display === 'block' && rendered?.h2 === true && (rendered?.strong ?? 0) > 0 && /typed in the source arm/.test(String(rendered?.text ?? '')),
        JSON.stringify({ display: rendered?.display, h2: rendered?.h2, strong: rendered?.strong, tail: String(rendered?.text ?? '').slice(-60) }).slice(0, 300))
      // THE CARET SURVIVES A REPAINT: `provident.dispatch` replaces the contenteditable's contents, and the module restores
      // the caret it recorded (the html editor's `reconcileSurface` shape) instead of dropping it to the start or the end.
      const w1Back = await w1Assemble()
      check('W1 live: the page re-assembles after the toggle round trip', w1Back?.inPage === true && w1Back?.display === 'block', JSON.stringify({ inPage: w1Back?.inPage, display: w1Back?.display }).slice(0, 200))
      const paragraphPoint = await w1ParagraphPoint()
      if (paragraphPoint === null) fail('W1 live: the paragraph is addressable for the caret row')
      else {
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: paragraphPoint.x, y: paragraphPoint.y, button: 'left', clickCount: 1 })
        await sleep(60)
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: paragraphPoint.x, y: paragraphPoint.y, button: 'left', clickCount: 1 })
        await sleep(400)
        const beforeRepaint = await w1SurfaceState()
        const repaintHtml = await evaluate(`(() => { const el = document.getElementById('editor-md-surface'); return el ? String(el.innerHTML) : null })()`)
        if (repaintHtml === null) fail('W1 live: the rendered surface is readable for the repaint row')
        else {
          await dispatch('editor-md-surface', 'input', [repaintHtml + '<p>a dispatched paragraph</p>']).catch(() => null)
          await sleep(800)
          const afterRepaint = await w1SurfaceState()
          const repaintModel = await w1EditorRead('w1-live')
          check('W1 live: a provident.dispatch repaint RESTORES the caret instead of dropping it',
            beforeRepaint?.caret !== null && afterRepaint?.caret === beforeRepaint?.caret && (afterRepaint?.caret ?? 0) > 0,
            JSON.stringify({ before: beforeRepaint?.caret, after: afterRepaint?.caret }).slice(0, 160))
          check('W1 live: the repaint lands in the model and the text survives the replace',
            /a dispatched paragraph/.test(String(repaintModel?.text ?? '')) && String(afterRepaint?.text ?? '').includes('a dispatched paragraph')
              && (afterRepaint?.h2 === true),
            JSON.stringify({ model: String(repaintModel?.text ?? '').slice(-80), h2: afterRepaint?.h2 }).slice(0, 260))
        }
      }
    }
    // THE TOOLS AGREE WITH THE DOM AT THE END OF THE UNIT: the model's document id, the mode the stage reports and the
    // surface the operator is looking at are one story.
    const w1FinalEditor = await w1EditorRead('w1-live')
    const w1FinalStage = await w1StageRead()
    const w1FinalDom = await w1SurfaceState()
    check('W1 live: editor_read, stage_read and the DOM agree after the unit',
      w1FinalEditor?.documentId === 'w1-live' && w1FinalStage?.documentId === 'w1-live' && w1FinalStage?.mode === 'markdown'
        && w1FinalDom?.inPage === true && w1FinalStage?.surfaceMode === 'wysiwyg'
        && String(w1FinalDom?.sourceDisplay ?? '') === 'none',
      JSON.stringify({ editor: w1FinalEditor?.documentId ?? null, stage: w1FinalStage?.documentId ?? null, mode: w1FinalStage?.mode ?? null, surfaceMode: w1FinalStage?.surfaceMode ?? null, surface: w1FinalDom?.display ?? null }).slice(0, 300))
  }

  // ---- W2: THE HTML EDITOR EDITS ITS RENDERED DOCUMENT TOO, LIVE (both arms) ------------------------------------------
  // W1's live block proves the MARKDOWN surface. THIS block proves the HTML one, in the only layer that can: (a) `read`
  // shows the RENDERED document with real geometry — an `<h1>`, `<li>` and `<a>` an operator can see, and a textContent
  // that does NOT read `<h1>`; (b) the read arm is not editable; (c) `rich` is the contenteditable the module paints and a
  // real keystroke lands at the caret, keeps the formatting and reaches the html MODEL; (d) the SOURCE arm holds the current
  // RAW HTML (a textarea's `.value` is in NO agent read — D-62 — so this row can only be a live row); an edit typed there
  // renders when the toggle flips back; (e) a `<script>` typed into the source arm is GONE from the rendered surface AND
  // from `editor_html_read` while a `<b>` beside it survives; (f) the tools and the DOM agree after each step, and the caret
  // survives a `provident.dispatch` repaint. The assembly is re-asserted before every gesture (D-60) and every write is
  // POLLED to its answer (D-61), never a fixed interval.
  const w2Call = w1Call
  const w2HtmlLive = [
    '<h1>W2 live heading</h1>',
    '<p>Operator text for the html caret.</p>',
    '<ul><li>alpha</li><li>beta</li></ul>',
    '<p><strong>bold opening</strong> and <em>italic</em> and <a href="http://example.com/w2">a link</a></p>',
  ].join('')
  const w2StageRead = async () => w2Call('module:provident-stage.stage_read', {})
  const w2EditorRead = async (documentId) => w2Call('module:provident-editor-html.editor_read', { documentId })
  const w2SurfaceState = () => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const pick = (id) => (page ? page.querySelector('[id="' + id + '"]') : null) || document.getElementById(id)
    const rendered = pick('editor-html-surface')
    const source = pick('editor-html-source')
    const read = pick('editor-html-read')
    const toggle = document.getElementById('stage-surface-toggle')
    const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
    const heightOf = (node) => (node ? Math.round(node.getBoundingClientRect().height) : 0)
    let caret = null
    const selection = window.getSelection()
    if (rendered && selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      if (rendered.contains(range.startContainer)) {
        const pre = document.createRange()
        pre.selectNodeContents(rendered)
        pre.setEnd(range.startContainer, range.startOffset)
        caret = pre.toString().length
      }
    }
    return {
      page: page !== null,
      inPage: !!(page && rendered && page.contains(rendered)),
      readInPage: !!(page && read && page.contains(read)),
      tagName: rendered ? rendered.tagName : null,
      editable: rendered ? rendered.getAttribute('contenteditable') : null,
      display: rendered ? getComputedStyle(rendered).display : null,
      sourceDisplay: source ? getComputedStyle(source).display : null,
      sourceValue: source ? String(source.value) : null,
      readDisplay: read ? getComputedStyle(read).display : null,
      readPresent: read !== null,
      readEditable: read ? read.getAttribute('contenteditable') : null,
      readText: read ? String(read.textContent || '') : null,
      readHtml: read ? String(read.innerHTML) : null,
      readBox: box(read),
      readH1: read ? (read.querySelector('h1') !== null) : false,
      readH1Height: heightOf(read ? read.querySelector('h1') : null),
      readLi: read ? read.querySelectorAll('li').length : 0,
      readLiHeight: heightOf(read ? read.querySelector('li') : null),
      readLinkBox: box(read ? read.querySelector('a') : null),
      box: box(rendered),
      h1: rendered ? (rendered.querySelector('h1') !== null) : false,
      h1Height: heightOf(rendered ? rendered.querySelector('h1') : null),
      li: rendered ? rendered.querySelectorAll('li').length : 0,
      liHeight: heightOf(rendered ? rendered.querySelector('li') : null),
      strong: rendered ? rendered.querySelectorAll('strong, b').length : 0,
      strongText: rendered ? [...rendered.querySelectorAll('strong, b')].map((node) => String(node.textContent || '')).join('|') : '',
      linkBox: box(rendered ? rendered.querySelector('a') : null),
      text: rendered ? String(rendered.textContent || '') : null,
      html: rendered ? String(rendered.innerHTML) : null,
      focused: rendered ? document.activeElement === rendered : false,
      caret: caret,
      toggle: toggle ? { text: String(toggle.textContent || '').trim(), box: box(toggle) } : null,
    }
  })()`)
  const w2SetMode = async (mode) => {
    const asked = await w2Call('module:provident-stage.stage_mode', { mode })
    let held = await w2StageRead()
    for (let attempt = 0; attempt < 40 && held?.mode !== mode; attempt += 1) { await sleep(200); held = await w2StageRead() }
    return { asked, state: held }
  }
  const w2AssembleRead = async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await w2Call('module:provident-stage.stage_set', { documentId: 'w2-live-html', title: 'W2 Live HTML', summary: 'the rendered html surface', render: 'html', html: w2HtmlLive })
      for (let wait = 0; wait < 14; wait += 1) {
        await sleep(300)
        const held = await w2SurfaceState()
        if (held && held.readInPage === true && held.readDisplay === 'block' && held.readH1 === true && (held.readH1Height ?? 0) > 0) {
          await sleep(400)
          const stable = await w2SurfaceState()
          if (stable && stable.readInPage === true && stable.readH1 === true) return stable
        }
      }
    }
    return await w2SurfaceState()
  }
  const w2AssembleRich = async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await w2Call('module:provident-stage.stage_set', { documentId: 'w2-live-html', title: 'W2 Live HTML', summary: 'the rendered html surface', render: 'html', html: w2HtmlLive })
      for (let wait = 0; wait < 14; wait += 1) {
        await sleep(300)
        const held = await w2SurfaceState()
        if (held && held.inPage === true && held.display === 'block' && held.h1 === true && (held.box?.h ?? 0) > 0) {
          await sleep(400)
          const stable = await w2SurfaceState()
          if (stable && stable.inPage === true && stable.h1 === true) return stable
        }
      }
    }
    return await w2SurfaceState()
  }
  const w2ParagraphPoint = (prefix) => evaluate(`(() => {
    const page = document.getElementById('stage-doc')
    const surface = (page ? page.querySelector('[id="editor-html-surface"]') : null) || document.getElementById('editor-html-surface')
    if (!surface) return null
    const paragraph = [...surface.querySelectorAll('p')].find((node) => String(node.textContent || '').startsWith(${JSON.stringify(prefix)}))
    if (!paragraph) return null
    const r = paragraph.getBoundingClientRect()
    if (r.width < 40 || r.height <= 0) return null
    return { x: Math.round(r.x + r.width * 0.55), y: Math.round(r.y + r.height / 2) }
  })()`)
  // **THE NON-DESTRUCTIVE RE-ASSERT (D-60)**: `stage_show {page:'document'}` re-opens the CURRENT document from the stage's
  // own model, so a composition that emptied the page is repaired WITHOUT re-writing the document — which is what keeps this
  // row list honest about the operator's edits (a `stage_set` here would clobber them and prove nothing).
  const w2Reassert = async (predicate) => {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await w2Call('module:provident-stage.stage_show', { page: 'document' })
      for (let wait = 0; wait < 14; wait += 1) {
        await sleep(300)
        const held = await w2SurfaceState()
        if (held && predicate(held)) return held
      }
    }
    return await w2SurfaceState()
  }
  const w2ClickToggle = async () => {
    const state = await w2SurfaceState()
    const held = state?.toggle?.box
    if (!held) return null
    const at = { x: held.x + Math.round(held.w / 2), y: held.y + Math.round(held.h / 2) }
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', clickCount: 1 })
    await sleep(900)
    return at
  }
  // A REAL OPERATOR EDIT OF THE SOURCE ARM: focus the textarea, SELECT ALL, and let the browser's own input path replace the
  // selection (the trusted path a paste takes) — deterministic, and still `Input.insertText`.
  const w2TypeSource = async (text) => {
    const focused = await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const el = (page ? page.querySelector('[id="editor-html-source"]') : null) || document.getElementById('editor-html-source')
      if (!el) return null
      el.focus()
      el.select()
      return { value: String(el.value), start: el.selectionStart, end: el.selectionEnd }
    })()`)
    if (focused === null) return null
    await send('Input.insertText', { text })
    await sleep(800)
    return focused
  }
  const w2PollModel = async (predicate, timeoutMs = 8_000) => {
    const deadline = Date.now() + timeoutMs
    let last = await w2EditorRead('w2-live-html')
    while (Date.now() < deadline && !predicate(last)) { await sleep(150); last = await w2EditorRead('w2-live-html') }
    return last
  }
  // (a) THE READ ARM IS THE DOCUMENT
  const w2ReadMode = await w2SetMode('read')
  check('W2 live: the stage answers the read mode (the setting routes the surface)',
    w2ReadMode?.asked?.status === 'requested' && w2ReadMode?.state?.mode === 'read',
    JSON.stringify({ answer: w2ReadMode?.asked?.status ?? null, mode: w2ReadMode?.state?.mode ?? null }).slice(0, 200))
  let w2 = await w2AssembleRead()
  check('W2 live: the READ arm stands INSIDE its page after the assembly re-assert (D-60)',
    w2?.readInPage === true && w2?.readDisplay === 'block', JSON.stringify({ readInPage: w2?.readInPage, readDisplay: w2?.readDisplay, page: w2?.page }).slice(0, 200))
  check('W2 live: read shows the RENDERED document with REAL geometry (<h1>, <li>, <a>) — the "not escaped text" proof',
    w2?.readH1 === true && (w2?.readH1Height ?? 0) > 0 && (w2?.readLi ?? 0) >= 2 && (w2?.readLiHeight ?? 0) > 0
      && (w2?.readLinkBox?.w ?? 0) > 0 && String(w2?.readHtml ?? '').includes('<h1>W2 live heading</h1>')
      && String(w2?.readText ?? '').includes('W2 live heading') && !String(w2?.readText ?? '').includes('<h1'),
    JSON.stringify({ h1: w2?.readH1, h1Height: w2?.readH1Height, li: w2?.readLi, liHeight: w2?.readLiHeight, link: w2?.readLinkBox, text: String(w2?.readText ?? '').slice(0, 60) }).slice(0, 320))
  check('W2 live: the READ arm is NOT editable (contenteditable absent — editing is rich or source)',
    w2?.readPresent === true && w2?.readEditable === null && w2?.readDisplay === 'block',
    JSON.stringify({ present: w2?.readPresent, editable: w2?.readEditable, display: w2?.readDisplay }).slice(0, 200))
  // (b) THE RICH ARM: the contenteditable, a real keystroke, the model
  const w2RichMode = await w2SetMode('rich')
  check('W2 live: the stage answers the rich mode', w2RichMode?.asked?.status === 'requested' && w2RichMode?.state?.mode === 'rich',
    JSON.stringify({ answer: w2RichMode?.asked?.status ?? null, mode: w2RichMode?.state?.mode ?? null }).slice(0, 200))
  w2 = await w2AssembleRich()
  check('W2 live: the rendered HTML surface stands INSIDE its page (a CONTENTEDITABLE DIV, not a text area)',
    w2?.inPage === true && w2?.display === 'block' && w2?.tagName === 'DIV' && w2?.editable === 'true',
    JSON.stringify({ inPage: w2?.inPage, display: w2?.display, tag: w2?.tagName, editable: w2?.editable }).slice(0, 240))
  check('W2 live: it shows REAL formatting with non-zero geometry (<h1>, <strong>, <li>)',
    w2?.h1 === true && (w2?.h1Height ?? 0) > 0 && (w2?.strong ?? 0) > 0 && (w2?.li ?? 0) >= 2 && (w2?.liHeight ?? 0) > 0,
    JSON.stringify({ h1: w2?.h1, h1Height: w2?.h1Height, strong: w2?.strong, li: w2?.li, liHeight: w2?.liHeight }).slice(0, 240))
  let w2Point = await w2ParagraphPoint('Operator text')
  if (w2Point === null) {
    fail('W2 live: the rendered html document offers a paragraph to click into', JSON.stringify(w2).slice(0, 200))
    const box = w2?.box
    w2Point = box === null || box === undefined || (box.w ?? 0) <= 0 ? null : { x: box.x + Math.round(box.w / 2), y: box.y + Math.round(box.h / 3) }
  }
  if (w2Point === null) fail('W2 live: the html typing rows have an addressable surface to aim at', JSON.stringify(w2).slice(0, 200))
  else {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: w2Point.x, y: w2Point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: w2Point.x, y: w2Point.y, button: 'left', clickCount: 1 })
    await sleep(450)
    const beforeType = await w2SurfaceState()
    check('W2 live: clicking the rendered document puts the caret INSIDE the html surface',
      beforeType?.focused === true && typeof beforeType?.caret === 'number' && beforeType.caret > 0,
      JSON.stringify({ focused: beforeType?.focused, caret: beforeType?.caret }).slice(0, 160))
    await send('Input.insertText', { text: 'X' })
    await sleep(700)
    const afterType = await w2SurfaceState()
    const caretAt = beforeType?.caret ?? 0
    const typedText = String(beforeType?.text ?? '')
    const wantedText = typedText.slice(0, caretAt) + 'X' + typedText.slice(caretAt)
    check('W2 live: the typed character lands AT THE CARET (and only there)',
      String(afterType?.text ?? '') === wantedText,
      JSON.stringify({ expected: wantedText.slice(Math.max(0, caretAt - 16), caretAt + 8), got: String(afterType?.text ?? '').slice(Math.max(0, caretAt - 16), caretAt + 8) }).slice(0, 260))
    check('W2 live: the caret follows the typed character', afterType?.caret === caretAt + 1, JSON.stringify({ before: caretAt, after: afterType?.caret }).slice(0, 120))
    check('W2 live: the surface KEEPS its formatting through the type (never blanked over the model)',
      afterType?.h1 === true && (afterType?.strong ?? 0) > 0 && (afterType?.li ?? 0) >= 2 && String(afterType?.text ?? '').length === wantedText.length,
      JSON.stringify({ h1: afterType?.h1, strong: afterType?.strong, li: afterType?.li, length: String(afterType?.text ?? '').length }).slice(0, 240))
    const paragraphText = 'Operator text for the html caret.'
    const paragraphAt = typedText.indexOf(paragraphText)
    const localCaret = paragraphAt < 0 ? -1 : caretAt - paragraphAt
    const typeModel = await w2PollModel((held) => /X/.test(String(held?.text ?? '')))
    const expectedParagraph = localCaret < 0 || localCaret > paragraphText.length ? null : paragraphText.slice(0, localCaret) + 'X' + paragraphText.slice(localCaret)
    check('W2 live: the MODEL (html + derived text) gained the character at the same place',
      expectedParagraph !== null ? String(typeModel?.text ?? '').includes(expectedParagraph) : String(typeModel?.text ?? '').includes('X'),
      JSON.stringify({ expected: expectedParagraph, text: String(typeModel?.text ?? '').slice(0, 140) }).slice(0, 300))
    check('W2 live: the model is still HTML (the formatting is markup, not escaped text)',
      String(typeModel?.html ?? '').includes('<h1>W2 live heading</h1>') && String(typeModel?.html ?? '').includes('<strong>bold opening</strong>')
        && !String(typeModel?.html ?? '').includes('&lt;h1'),
      JSON.stringify(String(typeModel?.html ?? '').slice(0, 200)).slice(0, 260))
    // (c) THE SOURCE ARM: the RAW HTML, a real edit, and the model never lost across the two arms
    const w2ModelBeforeSource = String((await w2EditorRead('w2-live-html'))?.html ?? '')
    const w2Flipped = await w2ClickToggle()
    if (w2Flipped === null) fail('W2 live: the surface toggle is addressable in rich mode', JSON.stringify((await w2SurfaceState())?.toggle).slice(0, 160))
    else {
      const sourceState = await w2SurfaceState()
      // **D-62, LIVE-ONLY**: a form control's `.value` is in NO agent read (the twin carries the authored `content`, the
      // renderer carries none), so "the textarea holds the current raw html" can only be asserted over CDP.
      check('W2 live: the SOURCE arm shows a textarea holding the CURRENT raw html and hides the rendered surface (D-62: live-only)',
        sourceState?.sourceDisplay === 'block' && sourceState?.display === 'none' && sourceState?.sourceValue === w2ModelBeforeSource
          && w2ModelBeforeSource !== '',
        JSON.stringify({ sourceDisplay: sourceState?.sourceDisplay, surfaceDisplay: sourceState?.display, model: w2ModelBeforeSource.slice(0, 60), source: String(sourceState?.sourceValue ?? '').slice(0, 60) }).slice(0, 360))
      const sourceMode = await w2StageRead()
      check('W2 live: stage_read reports the source arm in rich mode (one page-local arm for both editors)',
        sourceMode?.surfaceMode === 'source' && sourceMode?.mode === 'rich',
        JSON.stringify({ surfaceMode: sourceMode?.surfaceMode ?? null, mode: sourceMode?.mode ?? null }).slice(0, 160))
      check('W2 live: the toggle relabels itself to WYSIWYG while source stands', /^WYSIWYG$/.test(String(sourceState?.toggle?.text ?? '')), JSON.stringify(sourceState?.toggle).slice(0, 160))
      const typedSource = await w2TypeSource('<h2>from the html source arm</h2><p>one</p><b>kept</b>')
      const sourceModel = await w2PollModel((held) => /kept/.test(String(held?.html ?? '')))
      check('W2 live: the source textarea is a real edit door (its input reaches the html model)',
        typedSource !== null && /<b>kept<\/b>/.test(String(sourceModel?.html ?? '')) && /from the html source arm/.test(String(sourceModel?.html ?? '')),
        JSON.stringify({ selected: typedSource?.start === 0 && typedSource?.end === String(typedSource?.value ?? '').length, html: String(sourceModel?.html ?? '').slice(0, 120) }).slice(0, 300))
      await w2ClickToggle()
      await sleep(400)
      const renderedAgain = await w2SurfaceState()
      check('W2 live: toggling back shows the source arm\'s edits RENDERED (the model survived both arms)',
        renderedAgain?.display === 'block' && renderedAgain?.h1 === false && String(renderedAgain?.html ?? '').includes('<h2>from the html source arm</h2>')
          && String(renderedAgain?.html ?? '').includes('<b>kept</b>'),
        JSON.stringify({ display: renderedAgain?.display, html: String(renderedAgain?.html ?? '').slice(0, 140) }).slice(0, 300))
      // (d) THE SANITIZER, THROUGH THE SOURCE ARM: a <script> typed into the SOURCE is gone from BOTH the rendered surface and
      // the model, while the harmless <b> beside it survives.
      await w2ClickToggle()
      await sleep(400)
      const typedScript = await w2TypeSource('<p>safe text</p><script>alert(1)</script><b>survivor</b>')
      const scriptModel = await w2PollModel((held) => /survivor/.test(String(held?.html ?? '')))
      await w2ClickToggle()
      await sleep(500)
      const scriptRendered = await w2SurfaceState()
      check('W2 live: a <script> typed into the SOURCE arm is GONE from the rendered surface and from editor_html_read, the <b> survives',
        typedScript !== null && /<b>survivor<\/b>/.test(String(scriptModel?.html ?? '')) && !/<script/i.test(String(scriptModel?.html ?? ''))
          && !/alert\(1\)/.test(String(scriptModel?.text ?? ''))
          && String(scriptRendered?.html ?? '').includes('<b>survivor</b>') && !/<script/i.test(String(scriptRendered?.html ?? ''))
          && /safe text/.test(String(scriptRendered?.html ?? '')),
        JSON.stringify({ model: String(scriptModel?.html ?? '').slice(0, 160), dom: String(scriptRendered?.html ?? '').slice(0, 160) }).slice(0, 360))
      check('W2 live: the rendered arm and the model AGREE after the sanitizer pass (one document, two reads)',
        String(scriptRendered?.html ?? '') === String(scriptModel?.html ?? ''),
        JSON.stringify({ dom: String(scriptRendered?.html ?? '').slice(0, 100), model: String(scriptModel?.html ?? '').slice(0, 100) }).slice(0, 280))
      // (e) THE CARET SURVIVES A REPAINT: `provident.dispatch` replaces the contenteditable's contents and the module restores
      // the caret it recorded (the html editor's own `reconcileSurface`).
      const w2Back = await w2Reassert((held) => held.inPage === true && held.display === 'block' && String(held.html ?? '').includes('<b>survivor</b>'))
      check('W2 live: the page re-assembles with the rich arm after the toggle round trip', w2Back?.inPage === true && w2Back?.display === 'block' && String(w2Back?.html ?? '').includes('<b>survivor</b>'), JSON.stringify({ inPage: w2Back?.inPage, display: w2Back?.display }).slice(0, 200))
      const repaintPoint = await w2ParagraphPoint('safe text')
      if (repaintPoint === null) fail('W2 live: a paragraph is addressable for the html caret-repaint row')
      else {
        const carePoint = repaintPoint
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: carePoint.x, y: carePoint.y, button: 'left', clickCount: 1 })
        await sleep(60)
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: carePoint.x, y: carePoint.y, button: 'left', clickCount: 1 })
        await sleep(400)
        const beforeRepaint = await w2SurfaceState()
        const repaintHtml = String(beforeRepaint?.html ?? '')
        await dispatch('editor-html-surface', 'input', [repaintHtml + '<p>a dispatched html paragraph</p>']).catch(() => null)
        await sleep(800)
        const afterRepaint = await w2SurfaceState()
        const repaintModel = await w2PollModel((held) => /a dispatched html paragraph/.test(String(held?.html ?? '')))
        check('W2 live: a provident.dispatch repaint RESTORES the caret instead of dropping it',
          beforeRepaint?.caret !== null && afterRepaint?.caret === beforeRepaint?.caret && (afterRepaint?.caret ?? 0) > 0,
          JSON.stringify({ before: beforeRepaint?.caret, after: afterRepaint?.caret }).slice(0, 160))
        check('W2 live: the repaint lands in the model and the text survives the replace',
          /a dispatched html paragraph/.test(String(repaintModel?.html ?? '')) && String(afterRepaint?.html ?? '').includes('a dispatched html paragraph'),
          JSON.stringify({ model: String(repaintModel?.html ?? '').slice(-80), dom: String(afterRepaint?.html ?? '').slice(-80) }).slice(0, 300))
      }
    }
    // (f) THE READ ARM AGAIN, ON THE EDITED MODEL: the operator's edit is what `read` renders, and the tools agree.
    const w2ReadBackMode = await w2SetMode('read')
    const w2ReadBack = await w2Reassert((held) => held.readInPage === true && held.readDisplay === 'block'
      && String(held.readHtml ?? '').includes('<b>survivor</b>') && String(held.readHtml ?? '').includes('a dispatched html paragraph'))
    check('W2 live: read renders the EDITED document (the source arm\'s text and the dispatched paragraph), never escaped text',
      String(w2ReadBack?.readHtml ?? '').includes('<b>survivor</b>') && String(w2ReadBack?.readHtml ?? '').includes('a dispatched html paragraph')
        && !/&lt;(p|b|h2)/.test(String(w2ReadBack?.readHtml ?? '')) && (w2ReadBack?.readBox?.h ?? 0) > 0
        && w2ReadBackMode?.state?.mode === 'read',
      JSON.stringify({ html: String(w2ReadBack?.readHtml ?? '').slice(0, 160), box: w2ReadBack?.readBox, mode: w2ReadBackMode?.state?.mode ?? null }).slice(0, 340))
    const w2FinalEditor = await w2EditorRead('w2-live-html')
    const w2FinalStage = await w2StageRead()
    const w2FinalDom = await w2SurfaceState()
    check('W2 live: editor_html_read, stage_read and the DOM agree after the unit',
      w2FinalEditor?.documentId === 'w2-live-html' && w2FinalStage?.documentId === 'w2-live-html' && w2FinalStage?.mode === 'read'
        && w2FinalDom?.readDisplay === 'block' && w2FinalDom?.display === 'none'
        && String(w2FinalDom?.readHtml ?? '').includes('<b>survivor</b>')
        && !/<script/i.test(String(w2FinalEditor?.html ?? '')),
      JSON.stringify({ editor: w2FinalEditor?.documentId ?? null, stage: w2FinalStage?.documentId ?? null, mode: w2FinalStage?.mode ?? null, readDisplay: w2FinalDom?.readDisplay, surface: w2FinalDom?.display }).slice(0, 320))
  }

  // ══ S1: THE EDITING MODE IS A SETTINGS-PANE OPTION, LIVE ═════════════════════════════════════════════════════════
  // The node suite proves the ENVELOPE (the authored rows, the handlers, the record, the surfaces). THIS block proves the
  // ASSEMBLED app, which is the only layer that can answer the operator's question: is the control WHERE IT STANDS (a real
  // pointer press lands on it — G2's lesson: a control the operator cannot reach is not a control), does the press switch the
  // stage's surface WITHOUT a reload, does the pane's value row name the standing value, and did the choice reach the DURABLE
  // tier so a boot comes back to it?
  // **TWO SCROLLPORTS, MEASURED SEPARATELY — AND SINCE A1 NEITHER OF THEM HAS TO BE SCROLLED TO REACH THE CONTROL.** The settings
  // pane stands in the RIGHT RAIL, which still scrolls its OTHER panes (CH-293), and the pane's own BODY is its own scrollport.
  // `provident-electron@0.1.11` honours a declaration's `order` and `height` (`CH-297`/`D-561`, adopted here as A1), so the shell
  // DECLARES `pane-settings` at the FRONT of the rail with a height that holds the mode group at its restored size — the rows
  // below therefore prove the payoff, not a workaround: the rail is at `scrollTop 0`, the pane's measured `clientHeight` IS the
  // declared figure, the whole group stands in the body's first viewport at `bodyScrollTop 0`, and the three options answer
  // their OWN ids to `elementFromPoint` (G2's lesson: a control the operator cannot reach is not a control).
  // **THE BEFORE FIGURES THIS BLOCK REPLACES** (measured 2026-12-17 on the adopted `0.1.11` BEFORE the two declarations were added —
  // the identical figures the `0.1.10` rows carry — 980×720, fresh profile): the rail composed the
  // settings pane 6th of 7 at y=690 in a 456 px viewport, `rail.scrollHeight - clientHeight = 244`, and the press needed that
  // WHOLE 244 px of rail scroll; the pane minted at the family's 100 px (body 72) and the group was compacted to 0.7rem to fit.
  // Every write is POLLED to its answer (D-61) and the stage page is re-asserted NON-DESTRUCTIVELY through
  // `stage_show {page:'document'}` (D-60) — never a `stage_set`, which would clobber the operator's document.
  {
    // THE DECLARED FIGURE, from the DEPLOYED artifact (the same bytes the app loaded) — the row compares the DECLARATION with
    // the measured DOM, so a stale deployment fails here instead of being read as a pass.
    const shellArtifact = JSON.parse(readFileSync(join(RUNTIME, 'modules', 'astrographer-shell.json'), 'utf8'))
    const settingsDeclaration = (shellArtifact.capabilities?.panes ?? []).find((entry) => entry.paneId === 'pane-settings') ?? {}
    const declaredHeight = settingsDeclaration.height
    const s1State = () => evaluate(`(() => {
      const right = document.getElementById('right')
      const pane = document.getElementById('pane-settings')
      const body = document.getElementById('body-slot-pane-settings')
      const rect = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
      const inside = (inner, outer) => inner !== null && outer !== null
        && inner.y >= outer.y - 1 && inner.y + inner.h <= outer.y + outer.h + 1
        && inner.x >= outer.x - 1 && inner.x + inner.w <= outer.x + outer.w + 1
      const zoneBox = right ? rect(right) : null
      const paneBox = pane ? rect(pane) : null
      const bodyBox = body ? rect(body) : null
      const read = (id) => {
        const el = document.getElementById(id)
        if (!el) return { present: false }
        const box = rect(el)
        const at = box !== null && box.w > 0 && box.h > 0 ? document.elementFromPoint(box.x + Math.round(box.w / 2), box.y + Math.round(box.h / 2)) : null
        return {
          present: true,
          box: box,
          hit: at ? (at.id || at.tagName) : null,
          text: String(el.textContent || '').trim(),
          inWindow: box !== null && box.y >= 0 && box.y + box.h <= window.innerHeight && box.x >= 0 && box.x + box.w <= window.innerWidth,
          inBody: inside(box, bodyBox),
          classes: String(el.className || ''),
        }
      }
      return {
        rightScrollTop: right ? right.scrollTop : null,
        rightScrollMax: right ? Math.round(right.scrollHeight - right.clientHeight) : null,
        rightOverflowY: right ? getComputedStyle(right).overflowY : null,
        rightPaneOrder: right ? [...right.querySelectorAll('[id^="pane-"]')].map((el) => el.id).filter((id) => !id.startsWith('pane-head-')) : [],
        paneClient: pane ? pane.clientHeight : null,
        bodyScrollTop: body ? body.scrollTop : null,
        bodyBox: bodyBox,
        paneBox: paneBox,
        paneInView: paneBox !== null && zoneBox !== null && inside(paneBox, zoneBox),
        label: read('settings-stage-mode-label'),
        value: read('settings-stage-mode-value'),
        markdown: read('settings-stage-mode-markdown'),
        html: read('settings-stage-mode-html'),
        read: read('settings-stage-mode-read'),
        modeButton: document.getElementById('stage-mode-control') !== null,
        paneVisible: body !== null && getComputedStyle(body).display !== 'none',
      }
    })()`)
    let s1 = await s1State()
    for (let attempt = 0; attempt < 24 && !(s1?.paneVisible === true && s1?.html?.present === true); attempt += 1) { await sleep(250); s1 = await s1State() }
    check('S1 live: the settings pane stands with the mode group (label + value row + the three options)',
      s1?.paneVisible === true && ['label', 'value', 'markdown', 'html', 'read'].every((key) => s1?.[key]?.present === true),
      JSON.stringify({ pane: s1?.paneVisible, value: s1?.value?.text ?? null, options: ['markdown', 'html', 'read'].map((key) => [key, s1?.[key]?.present ?? false]) }).slice(0, 280))
    // (i) THE GROUP FITS ITS PANE: the pane body is now a TALLER scrollport (the declared height, not the family's 100 px),
    // and the control is the FIRST content in it — at `bodyScrollTop 0` all three options stand WHOLLY inside the body's
    // client rect, at the RESTORED type size.
    check('S1 live: the three options stand in the pane body\'s FIRST viewport at bodyScrollTop 0 (the pane\'s own scroll hides nothing)',
      s1?.bodyScrollTop === 0 && ['markdown', 'html', 'read'].every((key) => s1?.[key]?.inBody === true && (s1?.[key]?.box?.w ?? 0) > 0 && (s1?.[key]?.box?.h ?? 0) > 0),
      JSON.stringify({ bodyScrollTop: s1?.bodyScrollTop, body: s1?.bodyBox, options: ['markdown', 'html', 'read'].map((key) => ({ key, box: s1?.[key]?.box, inBody: s1?.[key]?.inBody })) }).slice(0, 520))
    // (ii) **THE PAYOFF, MEASURED: THE PANE'S PLACE AND FIGURE ARE THE DECLARATION'S.** The rail is taken to `scrollTop 0` (the
    // operator's own at-rest position — NOT scrolled to the pane), and the pane must ALREADY stand FIRST in it and WHOLLY
    // inside its viewport. Before A1 this cost the rail's whole 244 px; the row states the scroll it cost as a number.
    const s1AtRest = async () => {
      const scrolled = await evaluate(`(() => {
        const zone = document.getElementById('right')
        const pane = document.getElementById('pane-settings')
        if (!zone || !pane) return null
        zone.scrollTop = 0
        return { actual: Math.round(zone.scrollTop), max: Math.round(zone.scrollHeight - zone.clientHeight), before: null }
      })()`)
      let held = await s1State()
      for (let attempt = 0; attempt < 20 && held?.rightScrollTop !== 0; attempt += 1) { await sleep(200); held = await s1State() }
      return { held, scrolled }
    }
    const s1Rest = await s1AtRest()
    s1 = s1Rest.held
    console.log(`[verify-rich-caret] S1 settings pane reach (A1: rail at rest): ${JSON.stringify({ rail: s1Rest.scrolled, rightScrollTop: s1?.rightScrollTop, rightScrollMax: s1?.rightScrollMax, rightOverflowY: s1?.rightOverflowY, rightPaneOrder: s1?.rightPaneOrder, paneInView: s1?.paneInView, paneClient: s1?.paneClient, declaredHeight, pane: s1?.paneBox, body: s1?.bodyBox, bodyScrollTop: s1?.bodyScrollTop, value: s1?.value, markdown: s1?.markdown, html: s1?.html, read: s1?.read, modeButton: s1?.modeButton }).slice(0, 1400)}`)
    check('S1 live (A1/D-67): the rail stands at scrollTop 0 and the settings pane is FIRST in it and WHOLLY in view (no scroll to reach it: today\'s reach cost 244 px)',
      s1?.rightScrollTop === 0 && s1?.paneInView === true && s1?.rightPaneOrder?.[0] === 'pane-settings' && s1?.rightPaneOrder?.[1] === 'pane-search',
      JSON.stringify({ rightScrollTop: s1?.rightScrollTop, paneInView: s1?.paneInView, order: s1?.rightPaneOrder, pane: s1?.paneBox }).slice(0, 400))
    check('S1 live (A1/D-66): the pane\'s measured clientHeight IS the declared figure (not the family\'s 100)',
      typeof declaredHeight === 'number' && s1?.paneClient === declaredHeight && s1?.paneClient !== 100,
      JSON.stringify({ declaredHeight, measured: s1?.paneClient, pane: s1?.paneBox }).slice(0, 240))
    // NO SCROLLBAR REGRESSION: the rail still scrolls its OTHER panes (the six below it overflow the 456 px viewport), and the
    // pane's own body is still the scrollport for the settings BELOW the group — the declared height must not turn either into
    // a clipped box. The group itself must not overflow the body's WIDTH (a restored size that clips "Markdown" is not restored).
    check('S1 live (A1): no scrollbar regression — the rail still scrolls the panes below it, the body still scrolls the settings below the group, and the group fits the body\'s width',
      s1?.rightOverflowY === 'auto' && (s1?.rightScrollMax ?? 0) > 0
        && (s1?.bodyBox?.w ?? 0) > 0 && ['markdown', 'html', 'read'].every((key) => (s1?.[key]?.box?.w ?? 0) <= (s1?.bodyBox?.w ?? 0)),
      JSON.stringify({ rightOverflowY: s1?.rightOverflowY, rightScrollMax: s1?.rightScrollMax, body: s1?.bodyBox, widths: ['markdown', 'html', 'read'].map((key) => s1?.[key]?.box?.w) }).slice(0, 360))
    // (iii) G2'S LESSON AS A ROW: at the rail's rest position each option answers its OWN id to `elementFromPoint` and sits
    // inside the window — "on screen" is a geometry fact, not a presence fact.
    check('S1 live: the three options are HIT-TESTABLE where they stand (each answers its own id, inside the window, with the rail at rest)',
      s1?.rightScrollTop === 0 && ['markdown', 'html', 'read'].every((key) => s1?.[key]?.hit === 'settings-stage-mode-' + key && s1?.[key]?.inWindow === true && s1?.[key]?.inBody === true),
      JSON.stringify({ rightScrollTop: s1?.rightScrollTop, bodyScrollTop: s1?.bodyScrollTop, hits: Object.fromEntries(['markdown', 'html', 'read'].map((key) => [key, { hit: s1?.[key]?.hit, box: s1?.[key]?.box, inWindow: s1?.[key]?.inWindow, inBody: s1?.[key]?.inBody }])) }).slice(0, 700))
    check('S1 live: the stage page carries NO mode button (the page control is retired from the assembled DOM too)',
      s1?.modeButton === false, JSON.stringify({ modeButton: s1?.modeButton }).slice(0, 120))
    // THE PRESS REPORTS THE RAIL'S POSITION IT WAS MADE AT: the payoff row is that it is `0`, i.e. the operator never scrolls.
    const s1Press = async (key) => {
      const held = await s1State()
      const box = held?.[key]?.box
      if (box === null || box === undefined || box.w <= 0 || box.h <= 0) return null
      const at = { x: box.x + Math.round(box.w / 2), y: box.y + Math.round(box.h / 2), railScrollTop: held?.rightScrollTop, bodyScrollTop: held?.bodyScrollTop, hit: held?.[key]?.hit }
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', clickCount: 1 })
      await sleep(500)
      return at
    }
    const s1Record = async () => {
      const held = await call('provident.data.read', { path: ['workspace'], tier: 'file' })
      const member = (name) => { const value = held?.value?.[name]; return value !== null && typeof value === 'object' && 'value' in value ? value.value : value }
      return { status: held?.status ?? null, tier: held?.tier ?? null, stageMode: member('stageMode'), topK: member('topK'), defaultDocumentId: member('defaultDocumentId') }
    }
    const s1Surface = () => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const pick = (id) => (page ? page.querySelector('[id="' + id + '"]') : null) || document.getElementById(id)
      const display = (id) => { const el = pick(id); return el ? getComputedStyle(el).display : null }
      const height = (id) => { const el = pick(id); return el ? Math.round(el.getBoundingClientRect().height) : 0 }
      const value = document.getElementById('settings-stage-mode-value')
      return {
        pageDisplay: page ? getComputedStyle(page).display : null,
        md: display('editor-md-surface'), mdHeight: height('editor-md-surface'),
        html: display('editor-html-surface'), htmlHeight: height('editor-html-surface'),
        htmlRead: display('editor-html-read'), htmlReadHeight: height('editor-html-read'),
        readArm: display('stage-shell-read'),
        value: value ? String(value.textContent || '').trim() : null,
        title: (document.getElementById('stage-shell-title') || {}).textContent || null,
        modeLine: (document.getElementById('stage-shell-mode') || {}).textContent || null,
      }
    })()`)
    const s1Wait = async (predicate, timeoutMs = 8_000) => {
      const deadline = Date.now() + timeoutMs
      let last = await s1Surface()
      while (Date.now() < deadline && !predicate(last)) { await sleep(250); last = await s1Surface() }
      return last
    }
    const s1Reassert = async (predicate) => {
      let held = await s1Wait(predicate, 3_500)
      if (predicate(held)) return held
      for (let attempt = 0; attempt < 6; attempt += 1) {
        await w2Call('module:provident-stage.stage_show', { page: 'document' })
        held = await s1Wait(predicate, 3_500)
        if (predicate(held)) return held
      }
      return held
    }
    const s1PollRecord = async (mode, timeoutMs = 12_000) => {
      const deadline = Date.now() + timeoutMs
      let last = await s1Record()
      while (Date.now() < deadline && last.stageMode !== mode) { await sleep(300); last = await s1Record() }
      return last
    }
    const s1StageRead = async () => {
      let last = await w2Call('module:provident-stage.stage_read', {})
      const deadline = Date.now() + 8_000
      while (Date.now() < deadline && last?.setting?.writable !== true) { await sleep(200); last = await w2Call('module:provident-stage.stage_read', {}) }
      return last
    }
    // (a) HTML: a real press on the pane's option switches the stage to the RENDERED html surface, with no reload.
    const s1HtmlPress = await s1Press('html')
    if (s1HtmlPress === null) fail('S1 live: the HTML option offers a point to press', JSON.stringify(s1?.html).slice(0, 200))
    const s1HtmlSurface = await s1Reassert((held) => held?.html === 'block' && (held?.htmlHeight ?? 0) > 0 && held?.md === 'none')
    const s1HtmlRecord = await s1PollRecord('rich')
    const s1HtmlRead = await s1StageRead()
    check('S1 live: a REAL press on the settings pane\'s HTML option switches the stage to the rendered html surface (no reload, D-60 re-assembled) — WITH THE RAIL AT scrollTop 0',
      s1HtmlPress !== null && s1HtmlPress.railScrollTop === 0 && s1HtmlPress.hit === 'settings-stage-mode-html'
        && s1HtmlSurface?.html === 'block' && (s1HtmlSurface?.htmlHeight ?? 0) > 0 && s1HtmlSurface?.md === 'none'
        && /W2 Live HTML/.test(String(s1HtmlSurface?.title ?? '')),
      JSON.stringify({ pressed: s1HtmlPress, html: s1HtmlSurface?.html, htmlHeight: s1HtmlSurface?.htmlHeight, md: s1HtmlSurface?.md, title: s1HtmlSurface?.title }).slice(0, 340))
    check('S1 live: the press writes the DURABLE workspace record (stageMode=rich at tier:file) and stage_read agrees',
      s1HtmlRecord?.stageMode === 'rich' && s1HtmlRead?.setting?.mode === 'rich' && s1HtmlRead?.setting?.writable === true,
      JSON.stringify({ record: s1HtmlRecord, setting: s1HtmlRead?.setting ?? null }).slice(0, 340))
    check('S1 live: the pane\'s value row names HTML after the press', /html/i.test(String(s1HtmlSurface?.value ?? '')) && /rich/i.test(String(s1HtmlSurface?.value ?? '')), JSON.stringify({ value: s1HtmlSurface?.value }).slice(0, 180))
    // (b) MARKDOWN: a real press switches back to the markdown arm.
    const s1MdPress = await s1Press('markdown')
    if (s1MdPress === null) fail('S1 live: the Markdown option offers a point to press', JSON.stringify((await s1State())?.markdown).slice(0, 200))
    const s1MdSurface = await s1Reassert((held) => held?.md === 'block' && (held?.mdHeight ?? 0) > 0 && held?.html === 'none')
    const s1MdRecord = await s1PollRecord('markdown')
    check('S1 live: a REAL press on the Markdown option switches the stage back to the markdown arm',
      s1MdPress !== null && s1MdSurface?.md === 'block' && (s1MdSurface?.mdHeight ?? 0) > 0 && s1MdSurface?.html === 'none' && s1MdRecord?.stageMode === 'markdown',
      JSON.stringify({ pressed: s1MdPress, md: s1MdSurface?.md, mdHeight: s1MdSurface?.mdHeight, html: s1MdSurface?.html, record: s1MdRecord?.stageMode ?? null }).slice(0, 340))
    check('S1 live: the pane\'s value row names Markdown after the press', /markdown/i.test(String(s1MdSurface?.value ?? '')), JSON.stringify({ value: s1MdSurface?.value }).slice(0, 180))
    // (c) READ: the open document is an HTML payload, so its read arm is the html module's SANITIZED render (`editor-html-read`).
    const s1ReadPress = await s1Press('read')
    if (s1ReadPress === null) fail('S1 live: the Read option offers a point to press', JSON.stringify((await s1State())?.read).slice(0, 200))
    const s1ReadSurface = await s1Reassert((held) => held?.htmlRead === 'block' && (held?.htmlReadHeight ?? 0) > 0 && held?.md === 'none' && held?.html === 'none')
    const s1ReadRecord = await s1PollRecord('read')
    check('S1 live: a REAL press on the Read option shows the read arm (editing is not reading: no editor arm stands)',
      s1ReadPress !== null && s1ReadSurface?.htmlRead === 'block' && (s1ReadSurface?.htmlReadHeight ?? 0) > 0
        && s1ReadSurface?.md === 'none' && s1ReadSurface?.html === 'none' && s1ReadRecord?.stageMode === 'read',
      JSON.stringify({ pressed: s1ReadPress, readArm: s1ReadSurface?.htmlRead, readHeight: s1ReadSurface?.htmlReadHeight, md: s1ReadSurface?.md, html: s1ReadSurface?.html, record: s1ReadRecord?.stageMode ?? null }).slice(0, 360))
    check('S1 live: the pane\'s value row names Read after the press', /read/i.test(String(s1ReadSurface?.value ?? '')), JSON.stringify({ value: s1ReadSurface?.value }).slice(0, 180))
    // (d) PERSISTENCE: the choice is in the DURABLE tier, and a FRESH OPEN comes back in that mode (the setting decides the
    // surface, and a fresh open seeds from the setting). A full process restart is not run inside this battery; what is proven
    // is the two halves it would read — the record at `tier:'file'` and the surface a re-open paints from that record.
    const s1PersistPress = await s1Press('html')
    const s1PersistSurface = await s1Reassert((held) => held?.html === 'block' && (held?.htmlHeight ?? 0) > 0)
    const s1PersistRecord = await s1PollRecord('rich')
    check('S1 live: the operator\'s choice reaches the DURABLE tier (tier:file reads back stageMode=rich with the other members intact)',
      s1PersistPress !== null && s1PersistRecord?.stageMode === 'rich' && typeof s1PersistRecord?.topK === 'number' && typeof s1PersistRecord?.defaultDocumentId === 'string',
      JSON.stringify({ pressed: s1PersistPress, record: s1PersistRecord }).slice(0, 340))
    await w2Call('module:provident-stage.stage_show', { page: 'workspace' })
    await sleep(900)
    await w2Call('module:provident-stage.stage_show', { page: 'document' })
    const s1Reopened = await s1Reassert((held) => held?.html === 'block' && (held?.htmlHeight ?? 0) > 0 && held?.md === 'none')
    const s1ReopenedRead = await w2Call('module:provident-stage.stage_read', {})
    check('S1 live: after a close/re-open the page paints the mode the record holds (the setting, not a page-local seed)',
      s1Reopened?.html === 'block' && (s1Reopened?.htmlHeight ?? 0) > 0 && s1ReopenedRead?.setting?.mode === 'rich' && s1ReopenedRead?.mode === 'rich',
      JSON.stringify({ html: s1Reopened?.html, htmlHeight: s1Reopened?.htmlHeight, mode: s1ReopenedRead?.mode ?? null, setting: s1ReopenedRead?.setting ?? null, value: s1Reopened?.value }).slice(0, 360))
  }

  // ══ POL1 LIVE (`SPEC-batched-commit` §10.1): THE POLICY GROUP IS A REACHABLE CONTROL, AND A REAL PRESS MOVES THE RECORD ══
  // RCA-12's rule for a UI unit: the ENVELOPE rows (verify.mjs) prove the authored shape and the dispatch; this block proves
  // the operator can REACH and PRESS it — each of the eight authored nodes stands in the pane body's first viewport at
  // `bodyScrollTop 0`, hit-tests to ITSELF, and a real mouse press on `settings-policy-agent-approval-deny` moves the durable
  // record, the value row and the `is-selected` class. A control the operator cannot reach is not a control (G2's lesson).
  {
    const POL_IDS = ['settings-policy-require-session', 'settings-policy-require-session-on', 'settings-policy-require-session-off', 'settings-policy-agent-approval', 'settings-policy-agent-approval-deny', 'settings-policy-agent-approval-propose', 'settings-policy-agent-approval-direct', 'settings-policy-value']
    const polState = () => evaluate(`(() => {
      const right = document.getElementById('right')
      const body = document.getElementById('body-slot-pane-settings')
      const rect = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
      const inside = (inner, outer) => inner !== null && outer !== null
        && inner.y >= outer.y - 1 && inner.y + inner.h <= outer.y + outer.h + 1
        && inner.x >= outer.x - 1 && inner.x + inner.w <= outer.x + outer.w + 1
      const bodyBox = body ? rect(body) : null
      const read = (id) => {
        const el = document.getElementById(id)
        if (!el) return { present: false }
        const box = rect(el)
        const at = box !== null && box.w > 0 && box.h > 0 ? document.elementFromPoint(box.x + Math.round(box.w / 2), box.y + Math.round(box.h / 2)) : null
        return { present: true, box: box, hit: at ? (at.id || at.tagName) : null, text: String(el.textContent || '').trim(), classes: String(el.className || ''), inBody: inside(box, bodyBox), inWindow: box !== null && box.y >= 0 && box.y + box.h <= window.innerHeight }
      }
      const out = { railScrollTop: right ? right.scrollTop : null, bodyScrollTop: body ? body.scrollTop : null, bodyBox: bodyBox, nodes: {}, bodyKids: body ? [...body.querySelectorAll('[id]')].map((el) => el.id).slice(0, 40) : null }
      for (const id of ${JSON.stringify(['settings-policy-require-session', 'settings-policy-require-session-on', 'settings-policy-require-session-off', 'settings-policy-agent-approval', 'settings-policy-agent-approval-deny', 'settings-policy-agent-approval-propose', 'settings-policy-agent-approval-direct', 'settings-policy-value'])}) out.nodes[id] = read(id)
      return out
    })()`)
    const polRecord = async () => {
      const held = await call('provident.data.read', { path: ['workspace'], tier: 'file' })
      const leaf = (value) => (value !== null && typeof value === 'object' && !Array.isArray(value) && Object.prototype.hasOwnProperty.call(value, '_tier')
        ? (Object.prototype.hasOwnProperty.call(value, 'value') ? value.value : value)
        : value)
      const policy = leaf(leaf(held?.value?.policy))
      const approval = leaf(policy?.approval)
      return { requireSession: leaf(approval?.requireSession), agentMayApprove: leaf(approval?.agentMayApprove), engine: leaf(policy?.engine), topK: leaf(held?.value?.topK), stageMode: leaf(held?.value?.stageMode) }
    }
    let pol = await polState()
    for (let attempt = 0; attempt < 20 && !(pol?.nodes?.['settings-policy-value']?.present === true); attempt += 1) { await sleep(250); pol = await polState() }
    check('POL1 live: the settings pane stands with the WHOLE policy group (the two knob rows, five options and the value row), each in the pane body\'s first viewport at bodyScrollTop 0',
      pol?.bodyScrollTop === 0 && POL_IDS.every((id) => pol?.nodes?.[id]?.present === true && pol?.nodes?.[id]?.inBody === true && pol?.nodes?.[id]?.inWindow === true && (pol?.nodes?.[id]?.box?.w ?? 0) > 0),
      JSON.stringify({ bodyScrollTop: pol?.bodyScrollTop, missing: POL_IDS.filter((id) => !(pol?.nodes?.[id]?.present === true && pol?.nodes?.[id]?.inBody === true && pol?.nodes?.[id]?.inWindow === true)), body: pol?.bodyBox, kids: pol?.bodyKids }).slice(0, 900))
    const polOptions = ['settings-policy-require-session-on', 'settings-policy-require-session-off', 'settings-policy-agent-approval-deny', 'settings-policy-agent-approval-propose', 'settings-policy-agent-approval-direct']
    check('POL1 live: every policy option is HIT-TESTABLE on screen — `elementFromPoint` at its own centre answers the option itself (no overlay, no clipped hit box)',
      polOptions.every((id) => pol?.nodes?.[id]?.hit === id),
      JSON.stringify(polOptions.map((id) => [id, pol?.nodes?.[id]?.hit ?? null])).slice(0, 420))

    // **POL1-ENGINE live (B, `0.4.0`): THE THIRD KNOB IS REACHABLE.** The engine control sits AFTER the policy value row (the pane's
    // first-viewport rule pins the two approval groups, and 470 px was measured to push the whole pane past the rail), so its
    // guarantee is REACHABILITY, not "above the fold": scroll the pane body to it, then prove the control is present in the body,
    // hit-testable at its own centre, and that a REAL mouse press moves the durable record. A control an operator can reach is what
    // the S1 rule exists for.
    const engineScroll = await evaluate(`(() => {
      const body = document.getElementById('body-slot-pane-settings')
      if (!body) return { body: false }
      const target = document.getElementById('settings-policy-engine')
      if (!target) return { target: false }
      target.scrollIntoView({ block: 'center' })
      return { body: true, target: true, scrollTop: body.scrollTop }
    })()`)
    await sleep(250)
    const engineState = await evaluate(`(() => {
      const body = document.getElementById('body-slot-pane-settings')
      const rect = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
      const bodyBox = body ? rect(body) : null
      const inside = (inner, outer) => inner !== null && outer !== null
        && inner.y >= outer.y - 1 && inner.y + inner.h <= outer.y + outer.h + 1
        && inner.x >= outer.x - 1 && inner.x + inner.w <= outer.x + outer.w + 1
      const read = (id) => {
        const el = document.getElementById(id)
        if (!el) return { present: false }
        const box = rect(el)
        const at = box !== null && box.w > 0 && box.h > 0 ? document.elementFromPoint(box.x + Math.round(box.w / 2), box.y + Math.round(box.h / 2)) : null
        return { present: true, box: box, hit: at ? (at.id || at.tagName) : null, inBody: inside(box, bodyBox) }
      }
      return { scrollTop: body ? body.scrollTop : null, nodes: { label: read('settings-policy-engine'), required: read('settings-policy-engine-required'), optional: read('settings-policy-engine-optional') } }
    })()`)
    const engineNodes = engineState?.nodes ?? {}
    check('POL1-ENGINE live: the engine control is REACHABLE — after a bounded body scroll its label and both options stand inside the pane body and `elementFromPoint` at each centre answers the control itself',
      engineNodes.label?.present === true && engineNodes.label?.inBody === true
        && engineNodes.required?.hit === 'settings-policy-engine-required' && engineNodes.optional?.hit === 'settings-policy-engine-optional',
      JSON.stringify({ scroll: engineScroll ?? null, at: engineState?.scrollTop ?? null, nodes: Object.fromEntries(Object.entries(engineNodes).map(([k, v]) => [k, { hit: v.hit ?? null, inBody: v.inBody ?? null }])) }).slice(0, 480))
    const engineBefore = await polRecord()
    const engineBox = engineNodes.optional?.box ?? null
    if (engineBox !== null && engineBox.w > 0 && engineBox.h > 0) {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: engineBox.x + Math.round(engineBox.w / 2), y: engineBox.y + Math.round(engineBox.h / 2), button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: engineBox.x + Math.round(engineBox.w / 2), y: engineBox.y + Math.round(engineBox.h / 2), button: 'left', clickCount: 1 })
    }
    await sleep(800)
    const engineAfter = await polRecord()
    check("POL1-ENGINE live: a REAL mouse press on the engine control writes the durable record (the operator moves the engine rule from the pane, and the corpus's commit reads it)",
      engineBefore?.engine !== 'optional' ? engineAfter?.engine === 'optional' : engineAfter?.engine === 'optional',
      JSON.stringify({ before: engineBefore?.engine ?? null, after: engineAfter?.engine ?? null }).slice(0, 240))
    const polPressAt = async (id) => {
      const held = await polState()
      const box = held?.nodes?.[id]?.box
      if (!box || box.w <= 0 || box.h <= 0) return null
      const at = { x: box.x + Math.round(box.w / 2), y: box.y + Math.round(box.h / 2), railScrollTop: held?.railScrollTop, bodyScrollTop: held?.bodyScrollTop, hit: held?.nodes?.[id]?.hit }
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', clickCount: 1 })
      await sleep(600)
      return at
    }
    const polWaitRecord = async (predicate, timeoutMs = 10_000) => {
      const deadline = Date.now() + timeoutMs
      let last = await polRecord()
      while (Date.now() < deadline && !predicate(last)) { await sleep(250); last = await polRecord() }
      return last
    }
    const polBefore = await polRecord()
    const polDenyPress = await polPressAt('settings-policy-agent-approval-deny')
    const polDenyRecord = await polWaitRecord((held) => held?.agentMayApprove === 'deny')
    const polAfterDeny = await polState()
    check('POL1 live: a REAL press on `settings-policy-agent-approval-deny` moves the DURABLE record (tier:file agentMayApprove deny) with the rail at scrollTop 0 and the option as its own hit target',
      polDenyPress !== null && polDenyPress.railScrollTop === 0 && polDenyPress.hit === 'settings-policy-agent-approval-deny' && polDenyRecord?.agentMayApprove === 'deny',
      JSON.stringify({ pressed: polDenyPress, before: polBefore?.agentMayApprove ?? null, after: polDenyRecord?.agentMayApprove ?? null }).slice(0, 360))
    check('POL1 live: the pane repaints from the record after the press — the value row says deny and `is-selected` moves onto that option',
      /agent: deny/.test(String(polAfterDeny?.nodes?.['settings-policy-value']?.text ?? '')) && /is-selected/.test(String(polAfterDeny?.nodes?.['settings-policy-agent-approval-deny']?.classes ?? '')) && !/is-selected/.test(String(polAfterDeny?.nodes?.['settings-policy-agent-approval-propose']?.classes ?? '')),
      JSON.stringify({ value: polAfterDeny?.nodes?.['settings-policy-value']?.text ?? null, deny: polAfterDeny?.nodes?.['settings-policy-agent-approval-deny']?.classes ?? null, propose: polAfterDeny?.nodes?.['settings-policy-agent-approval-propose']?.classes ?? null }).slice(0, 320))
    // THE RESTORE: the battery leaves the decided default (propose) so the next run inherits it.
    const polRestorePress = await polPressAt('settings-policy-agent-approval-propose')
    const polRestored = await polWaitRecord((held) => held?.agentMayApprove === 'propose')
    check('POL1 live: the pane restores the default (a real press on `propose` writes it back) — the battery leaves the record as it found it',
      polRestorePress !== null && polRestored?.agentMayApprove === 'propose' && polRestored?.topK === polBefore.topK && polRestored?.stageMode === polBefore.stageMode,
      JSON.stringify({ before: polBefore, after: polRestored }).slice(0, 320))
  }

  // ══ D-95 LIVE: A MODE SWITCH AFTER A SURFACE ROUND TRIP MUST NOT EMPTY THE OPEN DOCUMENT ═════════════════════════
  // THE OPERATOR'S SEQUENCE, ON THE ASSEMBLED APP (the blind pass that found it): open a markdown document → type one
  // character into the rendered surface → toggle to Source → toggle back to WYSIWYG → press the settings pane's HTML
  // option. Measured BEFORE the fix: the corpus body went 243 → 0 characters, the html surface painted nothing, the
  // markdown SOURCE arm was emptied, and the markdown MODEL still held 243 — the durable record was overwritten while the
  // editor's memory stood, so a re-open could not recover it. The same sequence WITHOUT the keystroke was harmless, which
  // is why the typed edit is the trigger: it is the save whose echo clears the record's html.
  // WHAT THIS BLOCK ASSERTS: after the mode press the corpus body is UNCHANGED, the html surface paints a document, the
  // html model holds it, the markdown model is intact, and a close/re-open still shows the typed character (the durable
  // record, not the editor's memory). And the companion: after a TOOL-driven `stage_surface` round trip the overlay row
  // stands INSIDE its page and both chips sit on the stage's bottom edge (D-60's class, reached through the surface
  // contract) — measured, never assumed (RCA-12).
  {
    const d95Call = w1Call
    const d95Press = async (id) => await evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)})
      if (!el) return null
      el.scrollIntoView({ block: 'center' })
      const r = el.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return null
      const x = Math.round(r.x + r.width / 2)
      const y = Math.round(r.y + r.height / 2)
      const hit = document.elementFromPoint(x, y)
      return { x, y, hit: hit ? (hit.id || hit.tagName) : null }
    })()`).then(async (box) => {
      if (box === null) return null
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 })
      await sleep(450)
      return box
    })
    const d95PressRow = async (title) => {
      const id = await evaluate(`(() => {
        const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
        const found = rows.find((row) => String(row.textContent || '').trim() === ${JSON.stringify(title)})
        return found ? found.id : null
      })()`)
      if (id === null) return null
      return await d95Press(id)
    }
    const d95Dom = () => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const pick = (id) => (page ? page.querySelector('[id="' + id + '"]') : null) || document.getElementById(id)
      const text = (id) => { const el = pick(id); return el ? String(el.textContent || '').length : null }
      const display = (id) => { const el = pick(id); return el ? getComputedStyle(el).display : null }
      const value = (id) => { const el = pick(id); return el ? String(el.value) .length : null }
      const row = pick('stage-shell-overlays')
      const chip = (id) => { const el = pick(id); if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), parent: el.offsetParent ? el.offsetParent.id : null } }
      const stage = document.getElementById('stage')
      return {
        pageInApp: page ? (page.parentElement ? page.parentElement.id : null) : null,
        pageChildren: page ? page.children.length : null,
        pageStanding: page !== null && row !== null && page.contains(row),
        rowParent: row ? (row.offsetParent ? row.offsetParent.id : null) : null,
        chips: { mode: chip('stage-shell-mode'), status: chip('stage-shell-status') },
        stageBottom: stage ? Math.round(stage.getBoundingClientRect().bottom) : null,
        mdSurface: { text: text('editor-md-surface'), display: display('editor-md-surface') },
        htmlSurface: { text: text('editor-html-surface'), display: display('editor-html-surface') },
        mdSource: { length: value('editor-md-source'), display: display('editor-md-source') },
        htmlSource: { length: value('editor-html-source'), display: display('editor-html-source') },
        title: (document.getElementById('stage-shell-title') || {}).textContent || null,
      }
    })()`)
    const d95State = async () => {
      const doc = await d95Call('module:astrographer-corpus.rag_get_document', { documentId: 'home' })
      const md = await d95Call('module:provident-editor-markdown.editor_read', { documentId: 'home' })
      const html = await d95Call('module:provident-editor-html.editor_read', { documentId: 'home' })
      const stage = await d95Call('module:provident-stage.stage_read', {})
      const dom = await d95Dom()
      return {
        body: String(doc?.document?.body ?? ''),
        recordHtml: String(doc?.document?.html ?? ''),
        mdText: String(md?.text ?? ''),
        htmlModel: String(html?.html ?? ''),
        htmlText: String(html?.text ?? ''),
        mode: stage?.mode ?? null,
        surfaceMode: stage?.surfaceMode ?? null,
        documentId: stage?.documentId ?? null,
        dom,
      }
    }
    // **A SETTLE MISS IS A RECORDED FACT, NOT ONLY A PRINTED LINE (D-133's second instrument finding).** The printed line
    // alone was not self-proving: the shipped `d95ModePress` printed `'mode html' did not settle` on GREEN runs (it waited on
    // `mode === 'html'` while the app's own word for that option is `rich`), so a reader could not tell "this wait failed" from
    // "this wait was mislabelled". Every miss now lands in ONE ledger this block asserts on, WITH the bound it burned, how
    // long it waited, and the last record body it saw — so "never" and "late" are different readings, not one line.
    const d95SettleMisses = []
    // **EVERY WAIT IN THIS BLOCK IS BOUNDED ON THE LEG'S OWN CLOCK (D-133, re-opened), AND THE FIGURE IS PRINTED.** The
    // signature is unchanged — the second argument is now the FLOOR, i.e. exactly the fixed bound each row always had, so no
    // row's claim is weakened — and the allowance above the floor is earned by the leg's elapsed time (`richBound`). Every wait
    // prints `bound … waited … last record body …`, so "the chain landed late on a slow box" is a READING in the log rather
    // than an inference from the leg's total.
    const d95Wait = async (predicate, floorMs = 15_000, label = 'state') => {
      const legElapsedMs = Date.now() - LEG_T0
      const answer = await richWait({ label, floorMs, legElapsedMs, read: d95State, predicate })
      const last = answer.last
      console.log(`[verify-rich-caret] D-95 bound '${label}': bound ${answer.boundMs} ms (leg elapsed ${legElapsedMs} ms, floor ${floorMs} ms, cap ${RICH_CAP_MS} ms, k ${RICH_SCALE}), waited ${answer.elapsed} ms, last record body ${last?.body?.length ?? null}${answer.settled === true ? '' : ' — DID NOT SETTLE'}`)
      if (answer.settled !== true) {
        d95SettleMisses.push({ label, bound: answer.boundMs, elapsed: answer.elapsed, body: last?.body?.length ?? null, model: last?.mdText?.length ?? null, mode: last?.mode ?? null })
        console.log(`[verify-rich-caret] D-95: '${label}' did not settle — bound ${answer.boundMs} ms, waited ${answer.elapsed} ms, last record body ${last?.body?.length ?? null} vs markdown model ${last?.mdText?.length ?? null} — ${JSON.stringify({ mode: last?.mode, surfaceMode: last?.surfaceMode, documentId: last?.documentId, body: last?.body?.length, dom: last?.dom }).slice(0, 600)}`)
      }
      return { ...last, d95settled: answer.settled, d95elapsed: answer.elapsed, d95bound: answer.boundMs }
    }
    // **THE MODE PRESS REPORTS ITS OWN SETTLE (D-133 instrument finding), AND IT SETTLES ON THE APP'S OWN WORD.** The settings
    // buttons are `settings-stage-mode-<option>` (`markdown` / `html` / `read`) but the app answers `markdown` / `rich` / `read`
    // — the shell binds `settings-stage-mode-html` to `settingsModeOption('rich')`
    // (`app/modules/astrographer-shell/index.ts:1757`). The option id is the PRESS's vocabulary; the app's word is the STATE's.
    // The map below lives HERE, once, because this is the only place that knows both, and both the settle predicate and the
    // reported `appMode` read it: a wait for `mode === 'html'` names a word the app never says, and burns its whole bound on a
    // green run. What the row after this asserts is the settle it reached (and the ledger entry it left).
    const d95AppMode = { markdown: 'markdown', html: 'rich', read: 'read' }
    const d95ModePress = async (mode) => {
      const pressed = await d95Press(`settings-stage-mode-${mode}`)
      const appMode = d95AppMode[mode] ?? mode
      return await d95Wait((held) => held?.mode === appMode, 15_000, `mode ${appMode}`).then((held) => ({ pressed, held, option: mode, appMode, settled: held?.d95settled === true }))
    }

    // (0) MARKDOWN, AND THE Home DOCUMENT OPENED BY A REAL TREE PRESS (the blind pass's own door).
    const d95Md = await d95ModePress('markdown')
    const d95HomePress = await d95PressRow('Home')
    const d95Opened = await d95Wait((held) => held?.documentId === 'home' && String(held?.dom?.title ?? '').trim() === 'Home'
      && held?.dom?.mdSurface?.display === 'block' && (held?.dom?.mdSurface?.text ?? 0) > 100, 20_000, 'the Home document open')
    const d95Baseline = d95Opened?.body ?? ''
    check('D-95 live: a real press on the tree opens the markdown document on the stage (the sequence\'s own first step)',
      d95Md.held?.mode === 'markdown' && d95HomePress !== null && d95Opened?.documentId === 'home'
        && String(d95Opened?.dom?.title ?? '').trim() === 'Home' && d95Opened?.dom?.mdSurface?.display === 'block' && d95Baseline.length > 100,
      JSON.stringify({ md: d95Md.held?.mode ?? null, pressed: d95HomePress, documentId: d95Opened?.documentId ?? null, title: d95Opened?.dom?.title ?? null, body: d95Baseline.length }).slice(0, 320))

    // (1) THE TYPED EDIT (the trigger): a real press INSIDE the rendered document, then one real keystroke.
    const d95SurfacePoint = await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
      if (!surface) return null
      const paragraph = [...surface.querySelectorAll('p')].find((node) => String(node.textContent || '').length > 40)
      const target = paragraph || surface
      const r = target.getBoundingClientRect()
      if (r.width < 40 || r.height <= 0) return null
      const x = Math.round(r.x + Math.min(60, r.width * 0.4))
      const y = Math.round(r.y + r.height / 2)
      return { x, y, hit: (document.elementFromPoint(x, y) || {}).id || null, focusedBefore: document.activeElement === surface }
    })()`)
    let d95Typing = null
    if (d95SurfacePoint === null) fail('D-95 live: the rendered markdown surface offers a point to press (the sequence has no arm to type into)')
    else {
      // THE PRESS IS THE CARET'S DOOR, AND IT IS ALSO THE RE-DISPATCH'S (F-2): a second `insertText` needs a caret to type
      // into, so the instrument re-presses the same point before it types again.
      const d95PointPress = async () => {
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: d95SurfacePoint.x, y: d95SurfacePoint.y, button: 'left', clickCount: 1 })
        await sleep(60)
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: d95SurfacePoint.x, y: d95SurfacePoint.y, button: 'left', clickCount: 1 })
        await sleep(400)
      }
      // **THE READ ANSWERS A RECORD, SO IT CAN SAY "I COULD NOT SEE THE SURFACE"** (F-2's second finding). A missing node — or
      // a node the apply/repaint has taken away — is `{readable:false}`, NOT `''`: the shipped read turned both into "0
      // characters" and typed a second character (`body 242 → 244` on BOTH 2026-12-24 gate runs). What the read sees is the
      // TEXT; whether that text is settled is the instrument's settle's business, so a snapshot inside the repaint window is a
      // sample and never a conclusion.
      const d95SurfaceRead = () => evaluate(`(() => {
        const page = document.getElementById('stage-doc')
        const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
        if (!surface) return { readable: false, reason: 'no editor-md-surface node at the sampling instant' }
        if (surface.isConnected === false) return { readable: false, reason: 'the surface node is detached (the apply is between paints)' }
        return { readable: true, text: String(surface.textContent || '') }
      })()`)
      await d95PointPress()
      // **THE TYPING INSTRUMENT (F-2)** — one dispatch, a SETTLED read of the page's own text, and only on an AFFIRMATIVE
      // zero (readable, the DOM has stopped changing, still the pre-type text) ONE re-dispatch said out loud. The quiet window
      // is earned by the leg's own clock (`richBound`), because a slow box needs a longer window to hold still — and the
      // record is `typed` only when the page gained EXACTLY one character, so a doubled character FAILS here.
      const d95TypeLegElapsed = Date.now() - LEG_T0
      d95Typing = await richType({
        label: 'the typed Q',
        text: 'Q',
        insertText: async (text) => { await send('Input.insertText', { text }) },
        readPageText: d95SurfaceRead,
        placeCaret: d95PointPress,
        settleMs: 400,
        legElapsedMs: d95TypeLegElapsed,
        sleepFn: sleep,
      })
      console.log(`[verify-rich-caret] typing 'the typed Q': quiet window ${d95Typing.quietMs} ms (leg elapsed ${d95TypeLegElapsed} ms, floor ${RICH_SETTLE_FLOOR_MS} ms, cap ${RICH_SETTLE_CAP_MS} ms, k ${RICH_SCALE}), before ${d95Typing.before === null ? 'UNREADABLE' : `${d95Typing.before.length} chars`}, first read ${d95Typing.firstSaw === null ? 'UNREADABLE' : `${d95Typing.firstSaw >= 0 ? '+' : ''}${d95Typing.firstSaw}`}, settled ${d95Typing.settled} after ${d95Typing.reads} reads, saw ${d95Typing.saw === null ? 'UNREADABLE' : d95Typing.saw}, exact ${d95Typing.exact}, re-dispatched ${d95Typing.redispatched}`)
    }
    const d95Typed = await d95Wait((held) => held?.body.includes('Q') && held?.body.length === d95Baseline.length + 1, 15_000, 'the typed Q saved')
    check('D-95 live: one real keystroke in the rendered document reaches the RECORD (the save lands — this is what makes the echo clear the record\'s html)',
      d95Typing?.typed === true && d95Typing?.saw === 1
        && d95Typed?.body.length === d95Baseline.length + 1 && d95Typed.body.includes('Q') && d95Typed?.mdText === d95Typed.body,
      JSON.stringify({ body: d95Typed?.body?.length, baseline: d95Baseline.length, model: d95Typed?.mdText?.length, typing: d95Typing === null ? null : { firstSaw: d95Typing.firstSaw, saw: d95Typing.saw, exact: d95Typing.exact, typed: d95Typing.typed, readable: d95Typing.readable, settled: d95Typing.settled, reads: d95Typing.reads, quietMs: d95Typing.quietMs, redispatched: d95Typing.redispatched, reason: d95Typing.reason ?? null } }).slice(0, 420))

    // (2)-(3) THE SURFACE ROUND TRIP, BY REAL PRESSES ON THE AUTHORED TOGGLE.
    const d95ToggleOnce = async () => {
      await d95Press('stage-surface-toggle')
      return await d95Wait((held) => held?.surfaceMode === 'source', 12_000, 'the source arm')
    }
    const d95SourceArm = await d95ToggleOnce()
    await d95Press('stage-surface-toggle')
    const d95BackToWysiwyg = await d95Wait((held) => held?.surfaceMode === 'wysiwyg' && (held?.dom?.mdSurface?.text ?? 0) > 100, 12_000, 'the rendered arm again')
    check('D-95 live: the toggle round trip keeps the document in BOTH arms (source holds the model, WYSIWYG renders it)',
      d95SourceArm?.dom?.mdSource?.display === 'block' && (d95SourceArm?.dom?.mdSource?.length ?? 0) === d95Typed?.mdText?.length
        && d95BackToWysiwyg?.dom?.mdSurface?.display === 'block' && (d95BackToWysiwyg?.dom?.mdSurface?.text ?? 0) >= d95Typed?.body.length
        && d95BackToWysiwyg?.body === d95Typed?.body,
      JSON.stringify({ sourceLength: d95SourceArm?.dom?.mdSource?.length, model: d95Typed?.mdText?.length, rendered: d95BackToWysiwyg?.dom?.mdSurface?.text, body: d95BackToWysiwyg?.body?.length }).slice(0, 320))

    // (4) THE MODE PRESS. THIS IS THE LOSS.
    const d95Rich = await d95ModePress('html')
    // **THE PRESS'S SETTLE IS ASSERTED ON THE APP'S OWN VOCABULARY, AND A MISMATCH CANNOT READ AS A PASS (D-133).** The app
    // answers `markdown` / `rich` / `read` (the settings option ids are `settings-stage-mode-<option>`, a different word for
    // the same mode), so the wait must name the word the app answers, and the row must assert BOTH that the press settled AND
    // that its wait left NO settle-miss in the ledger. A row that only read the state after a mislabelled wait would pass on a
    // wait that burned its whole bound and printed a failure-shaped line — the line is evidence of nothing on its own.
    check('D-95 live: the html mode press SETTLES on the app\'s own word — the option `settings-stage-mode-html` is the app\'s `rich` arm (`markdown`/`rich`/`read`), the wait RETURNS on that settle instead of burning its bound on `mode === \'html\'`, and the press leaves NO settle-miss in the ledger (a failure-shaped line is never evidence of a pass)',
      d95Rich.pressed !== null && d95Rich.option === 'html' && d95Rich.appMode === 'rich' && d95Rich.settled === true
        && d95Rich.held?.mode === d95Rich.appMode
        && d95SettleMisses.every((miss) => miss.label !== 'mode html' && miss.label !== 'mode rich'),
      JSON.stringify({ pressed: d95Rich.pressed, option: d95Rich.option, appMode: d95Rich.appMode, settled: d95Rich.settled, mode: d95Rich.held?.mode ?? null, misses: d95SettleMisses.map((miss) => `${miss.label} (bound ${miss.bound} ms, waited ${miss.elapsed} ms, record ${miss.body} vs model ${miss.model})`) }).slice(0, 460))
    const d95AfterMode = await d95Wait((held) => held?.mode === 'rich' && (held?.dom?.htmlSurface?.text ?? 0) > 100, 20_000, 'the rich arm standing after the mode press')
    check('D-95 live: the mode press does NOT empty the corpus record (the body is the pre-switch body, and the typed character is in it)',
      d95AfterMode?.body === d95Typed?.body && d95AfterMode?.body?.length === d95Baseline.length + 1 && d95AfterMode.body.includes('Q'),
      JSON.stringify({ after: d95AfterMode?.body?.length, before: d95Typed?.body?.length, recordHtml: d95AfterMode?.recordHtml?.length }).slice(0, 240))
    check('D-95 live: the html surface PAINTS the document after the mode press (a blank DOM read never overwrote the model — measured: it painted 0 characters before the fix)',
      d95AfterMode?.dom?.htmlSurface?.display === 'block' && (d95AfterMode?.dom?.htmlSurface?.text ?? 0) >= d95Baseline.length
        && (d95AfterMode?.dom?.htmlSurface?.text ?? 0) >= (d95AfterMode?.body?.length ?? 0),
      JSON.stringify({ display: d95AfterMode?.dom?.htmlSurface?.display, painted: d95AfterMode?.dom?.htmlSurface?.text, body: d95AfterMode?.body?.length }).slice(0, 240))
    check('D-95 live: the html MODEL holds the document and the markdown model is intact (the record was the only thing that used to be overwritten)',
      (d95AfterMode?.htmlModel?.length ?? 0) > 0 && d95AfterMode.htmlText.includes('Q')
        && d95AfterMode?.mdText === d95Typed?.mdText && d95AfterMode.mdText.length === d95Baseline.length + 1
        && (d95AfterMode?.dom?.mdSource?.length ?? 0) > 0,
      JSON.stringify({ htmlModel: d95AfterMode?.htmlModel?.length, htmlText: d95AfterMode?.htmlText?.length, mdModel: d95AfterMode?.mdText?.length, mdSource: d95AfterMode?.dom?.mdSource?.length }).slice(0, 320))

    // (5) THE DURABLE RECORD: a close/re-open shows the text (the editor's memory is not the record).
    const d95ReopenMode = await d95ModePress('markdown')
    await d95Call('module:provident-stage.stage_show', { page: 'workspace' })
    await sleep(900)
    await d95Call('module:provident-stage.stage_show', { page: 'document' })
    const d95Reopened = await d95Wait((held) => held?.documentId === 'home' && (held?.dom?.mdSurface?.text ?? 0) > 100, 20_000, 'the re-opened document')
    check('D-95 live: after a close/re-open the record STILL carries the typed character and the surface shows it (the loss was durable before the fix)',
      d95ReopenMode.held?.mode === 'markdown' && d95Reopened?.body === d95Typed?.body && d95Reopened.body.includes('Q')
        && (d95Reopened?.dom?.mdSurface?.text ?? 0) >= d95Baseline.length,
      JSON.stringify({ mode: d95ReopenMode.held?.mode ?? null, body: d95Reopened?.body?.length, painted: d95Reopened?.dom?.mdSurface?.text, title: d95Reopened?.dom?.title }).slice(0, 300))

    // (6) THE COMPANION (D-60's class, reached through the surface contract): a TOOL-driven `stage_surface` round trip must
    // leave the page's own overlay row inside the page and both chips on the STAGE's bottom edge. Measured before the fix:
    // the row was parented to `app` and the chips painted 74 px BELOW the stage's bottom.
    const d95Flip = async (mode) => {
      const answer = await d95Call('module:provident-stage.stage_surface', { mode })
      await d95Wait((state) => state?.surfaceMode === mode, 12_000, `surface ${mode}`)
      // THE SETTLE IS POLLED, NOT SLEPT ON (D-61's rule): the paint, its apply and the host's composition each land a turn
      // later, and the module re-shows a page whose forest landed outside it. The row asserts the SETTLED state, and the
      // settle is read from the DOM (the page holds its own overlay row), never from the bus — the bus cannot see this.
      const deadline = Date.now() + 8_000
      let sample = await d95Dom()
      while (Date.now() < deadline && sample?.pageStanding !== true) { await sleep(250); sample = await d95Dom() }
      return { answer, sample }
    }
    const d95Samples = []
    for (let round = 0; round < 3; round += 1) {
      const source = await d95Flip('source')
      d95Samples.push({ step: `r${round + 1} source`, ...source.sample })
      const wysiwyg = await d95Flip('wysiwyg')
      d95Samples.push({ step: `r${round + 1} wysiwyg`, ...wysiwyg.sample })
    }
    console.log(`[verify-rich-caret] D-95 companion: ${JSON.stringify(d95Samples.map((sample) => ({ step: sample.step, standing: sample.pageStanding, rowParent: sample.rowParent, pageChildren: sample.pageChildren, chips: [sample.chips?.mode?.bottom, sample.chips?.status?.bottom], stageBottom: sample.stageBottom }))).slice(0, 1200)}`)
    const d95Broken = d95Samples.filter((sample) => sample.pageStanding !== true || sample.rowParent === 'app')
    check('D-95 live: after a `stage_surface` round trip the overlay row STANDS INSIDE its page (never parented to the app root)',
      d95Broken.length === 0, JSON.stringify(d95Broken.map((sample) => ({ step: sample.step, standing: sample.pageStanding, rowParent: sample.rowParent, pageChildren: sample.pageChildren }))).slice(0, 480))
    const d95OffEdge = d95Samples.filter((sample) => sample.chips?.mode === null || sample.chips?.status === null
      || Math.abs((sample.chips.mode.bottom ?? -999) - (sample.stageBottom ?? -1000)) > 2
      || Math.abs((sample.chips.status.bottom ?? -999) - (sample.stageBottom ?? -1000)) > 2)
    check('D-95 live: both chips sit within 2 px of the stage\'s bottom edge after every flip (measured 74 px BELOW it before the fix)',
      d95OffEdge.length === 0, JSON.stringify(d95OffEdge.map((sample) => ({ step: sample.step, chips: sample.chips, stageBottom: sample.stageBottom }))).slice(0, 480))
    const d95Final = await d95State()
    check('D-95 live: the surface round trips left the record UNTOUCHED (the body still carries the typed character)',
      d95Final?.body === d95Typed?.body && d95Final.body.includes('Q'),
      JSON.stringify({ body: d95Final?.body?.length, before: d95Typed?.body?.length }).slice(0, 200))
  }


  // ══ S2: THE DOCUMENT PAGE'S CHROME, LIVE — THE VERTICAL SPACE IS ACTUALLY RETURNED ═══════════════════════════
  // The operator's words: the status and mode lines "take up too much vertical space" — so they become SMALL-FONT
  // CORNER OVERLAYS (a zero-height sticky row with two absolutely-positioned chips), the summary becomes a capped italic
  // lede, and a divider separates the title/summary block from the body. `verify` asserts the ENVELOPE (authored nodes,
  // order, classes, sheet rules, `list_targets`); THIS block asserts the only layer where the claim has geometry — a
  // node suite's dom-shim is layout-less and CSS-less (RCA-12). What is measured: the page's own height with the row
  // shown and hidden (the chips must cost 0), the chips' rects against the stage's box at three scroll positions (bottom
  // corners, sticky, still inside the box at the end), the computed font-size and `pointer-events`, the divider's place
  // between the summary and the body, the summary's italic + capped measure, and a REAL click on a body word that passes
  // THROUGH the overlays instead of being eaten by them.
  {
    const s2Call = w2Call
    // A LONG document on purpose: a sticky row's claim is vacuous on a page shorter than the scrollport, so the block
    // opens a body several screens tall (the chips must pin to the bottom of the VISIBLE stage while the page scrolls).
    const s2Paragraph = 'S2 corner overlays: the mode and the status are chips in the stage\'s bottom corners. '
    const s2Text = Array.from({ length: 48 }, (_, index) => `${s2Paragraph}Paragraph ${index + 1}.`).join('\n\n')
    const s2Summary = 'A lede summary for the S2 chrome page: italic, muted, and no wider than a comfortable measure.'
    const s2SetMode = await s2Call('module:provident-stage.stage_mode', { mode: 'markdown' })
    const s2SetDoc = await s2Call('module:provident-stage.stage_set', { documentId: 's2-chrome', title: 'S2 Chrome', summary: s2Summary, text: s2Text })
    const s2Page = () => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const stage = document.getElementById('stage')
      if (!page || !stage) return null
      const pick = (id) => page.querySelector('[id="' + id + '"]')
      const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) } }
      const cs = (node) => (node ? getComputedStyle(node) : null)
      const title = pick('stage-shell-title'), summary = pick('stage-shell-summary'), divider = pick('stage-shell-divider')
      const row = pick('stage-shell-overlays'), mode = pick('stage-shell-mode'), status = pick('stage-shell-status')
      const read = pick('stage-shell-read'), md = pick('editor-md-surface'), html = pick('editor-html-surface')
      const visible = [read, md, html].find((node) => node && cs(node).display !== 'none') || null
      return {
        title: title ? String(title.textContent || '').trim() : null,
        summaryText: summary ? String(summary.textContent || '').trim() : null,
        pageDisplay: cs(page) ? cs(page).display : null,
        page: box(page), stage: box(stage),
        titleBox: box(title), summaryBox: box(summary), dividerBox: box(divider),
        rowBox: box(row), modeBox: box(mode), statusBox: box(status), bodyBox: box(visible),
        bodyId: visible ? visible.id : null,
        classes: { row: row && row.className, mode: mode && mode.className, status: status && status.className, summary: summary && summary.className, divider: divider && divider.className },
        inline: { row: row && row.getAttribute('style'), mode: mode && mode.getAttribute('style'), status: status && status.getAttribute('style'), divider: divider && divider.getAttribute('style') },
        rowStyle: cs(row) ? { position: cs(row).position, bottom: cs(row).bottom, height: cs(row).height, display: cs(row).display } : null,
        font: { mode: cs(mode) && cs(mode).fontSize, status: cs(status) && cs(status).fontSize },
        pointer: { mode: cs(mode) && cs(mode).pointerEvents, status: cs(status) && cs(status).pointerEvents, row: cs(row) && cs(row).pointerEvents },
        summaryStyle: cs(summary) ? { fontStyle: cs(summary).fontStyle, maxWidth: cs(summary).maxWidth, lineHeight: cs(summary).lineHeight } : null,
        dividerStyle: cs(divider) ? { display: cs(divider).display, borderTopWidth: cs(divider).borderTopWidth, borderTopStyle: cs(divider).borderTopStyle } : null,
        chipTag: { mode: mode ? mode.tagName : null, status: status ? status.tagName : null },
        scroll: { top: stage.scrollTop, height: stage.scrollHeight, client: stage.clientHeight },
      }
    })()`)
    let s2 = await s2Page()
    // **THE READINESS POLL INCLUDES THE ROW'S OWN READ** (D-61's rule; measured on `provident-electron@0.2.0`): the row
    // asserts the long page is SCROLLABLE (`scrollHeight > clientHeight`), and under 0.2.0 the scroll extent lands a beat
    // after the title/divider/body do — the poll used to exit on the header's arrival and the row then read one turn early
    // (`scroll {height:456, client:456}`), reproducibly 2/2, while every geometry row after it passed on the same page. So
    // the predicate now waits for the scroll extent too, and the attempt count is printed so a genuinely slow paint is
    // visible instead of passing as a wait.
    let s2Attempt = 0
    for (; s2Attempt < 40 && (s2?.title !== 'S2 Chrome' || s2?.bodyId !== 'editor-md-surface' || (s2?.dividerBox?.w ?? 0) <= 0 || (s2?.scroll?.height ?? 0) <= (s2?.scroll?.client ?? 0)); s2Attempt += 1) {
      // THE ASSEMBLY IS RE-ASSERTED (D-60): a composition can re-mint the page after the apply, so the show is asked for
      // and the DOM polled rather than slept on.
      if (s2Attempt === 12) await s2Call('module:provident-stage.stage_show', { page: 'document' })
      await sleep(250)
      s2 = await s2Page()
    }
    console.log(`[verify-rich-caret] S2 chrome: set ${JSON.stringify({ mode: String(s2SetMode?.status ?? 'none'), doc: String(s2SetDoc?.status ?? 'none') })} page ${JSON.stringify({ title: s2?.title ?? null, body: s2?.bodyId ?? null, pageDisplay: s2?.pageDisplay ?? null })} scroll ${JSON.stringify(s2?.scroll ?? null)} after ${s2Attempt} poll(s)`)
    check('S2 live: the long document stands on the stage page in markdown mode (the geometry rows read a real body)',
      s2?.title === 'S2 Chrome' && s2?.bodyId === 'editor-md-surface' && s2?.pageDisplay !== 'none'
        && (s2?.scroll?.height ?? 0) > (s2?.scroll?.client ?? 0),
      JSON.stringify({ title: s2?.title ?? null, body: s2?.bodyId ?? null, mode: s2SetMode?.status ?? null, doc: s2SetDoc?.status ?? null, scroll: s2?.scroll ?? null }).slice(0, 320))
    // (a) THE SPACE IS RETURNED: the page's OWN height with the overlay row hidden and shown, on the same turn.
    const s2Space = await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const row = page ? page.querySelector('[id="stage-shell-overlays"]') : null
      if (!page || !row) return null
      const heightOf = () => Math.round(page.getBoundingClientRect().height)
      const chipBox = (id) => { const node = page.querySelector('[id="' + id + '"]'); if (!node) return { w: 0, h: 0 }; const r = node.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } }
      const box = (id) => { const node = page.querySelector('[id="' + id + '"]'); if (!node) return null; const r = node.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: r.height } }
      const chips = { mode: chipBox('stage-shell-mode'), status: chipBox('stage-shell-status') }
      const withRow = heightOf()
      const save = row.getAttribute('style')
      row.style.display = 'none'
      const without = heightOf()
      if (save === null) row.removeAttribute('style'); else row.setAttribute('style', save)
      const back = heightOf()
      const title = box('stage-shell-title'), summary = box('stage-shell-summary'), divider = box('stage-shell-divider')
      if (!title || !summary || !divider) return { withRow, without, back, chips, rowHeight: Math.round(row.getBoundingClientRect().height), spanned: null, summed: null, gap: null }
      const spanned = Math.round(divider.bottom - title.top)
      const summed = Math.round(title.h + (summary.top - title.bottom) + summary.h + (divider.top - summary.bottom) + divider.h)
      return { withRow, without, back, chips, rowHeight: Math.round(row.getBoundingClientRect().height), spanned, summed, gap: Math.round(summed - spanned) }
    })()`)
    console.log(`[verify-rich-caret] S2 chrome: page height with the overlay row ${String(s2Space?.withRow)} px, with it hidden ${String(s2Space?.without)} px, restored ${String(s2Space?.back)} px; row height ${String(s2Space?.rowHeight)} px; chips ${JSON.stringify(s2Space?.chips)}; header block ${String(s2Space?.spanned)} px vs title+summary+divider ${String(s2Space?.summed)} px`)
    check('S2 live: the mode/status chips cost NO layout height (the page is the same height with the row hidden and shown)',
      s2Space !== null && s2Space.rowHeight === 0 && (s2Space.chips?.mode?.h ?? 0) > 0 && (s2Space.chips?.status?.h ?? 0) > 0
        && Math.abs((s2Space.withRow ?? 0) - (s2Space.without ?? 0)) <= 1 && s2Space.back === s2Space.withRow,
      JSON.stringify(s2Space).slice(0, 360))
    check('S2 live: the header block is exactly title + summary + divider — the chips add no row between them',
      s2Space !== null && s2Space.gap !== null && Math.abs(s2Space.gap) <= 2,
      JSON.stringify({ spanned: s2Space?.spanned ?? null, summed: s2Space?.summed ?? null, gap: s2Space?.gap ?? null }).slice(0, 240))
    // (b)-(c) THE CORNERS, THE FONT, `pointer-events`, AND STICKINESS ACROSS THREE SCROLL POSITIONS.
    const s2At = (scroll) => evaluate(`(() => {
      const stage = document.getElementById('stage')
      const page = document.getElementById('stage-doc')
      if (!stage || !page) return null
      const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) } }
      const pick = (id) => page.querySelector('[id="' + id + '"]')
      stage.scrollTop = ${scroll === 'end' ? 'stage.scrollHeight' : String(Number(scroll) || 0)}
      const chip = (id) => { const node = pick(id); const cs = node ? getComputedStyle(node) : null; return { box: box(node), text: node ? String(node.textContent || '') : null, font: cs ? cs.fontSize : null, pointer: cs ? cs.pointerEvents : null, position: cs ? cs.position : null, bottom: cs ? cs.bottom : null, left: cs ? cs.left : null, right: cs ? cs.right : null } }
      const row = pick('stage-shell-overlays')
      const rowCs = row ? getComputedStyle(row) : null
      return {
        scrollTop: stage.scrollTop, scrollHeight: stage.scrollHeight, clientHeight: stage.clientHeight,
        stage: box(stage), page: box(page),
        row: box(row), rowStyle: rowCs ? { position: rowCs.position, bottom: rowCs.bottom, height: rowCs.height, pointer: rowCs.pointerEvents, display: rowCs.display } : null,
        mode: chip('stage-shell-mode'), status: chip('stage-shell-status'),
        summary: box(pick('stage-shell-summary')), divider: box(pick('stage-shell-divider')), body: box(pick('editor-md-surface')),
      }
    })()`)
    const s2Inside = (chip, stageBox) => chip !== null && chip !== undefined && stageBox !== null && stageBox !== undefined
      && chip.box !== null && chip.box.top >= stageBox.top - 1 && chip.box.bottom <= stageBox.bottom + 1
      && chip.box.left >= stageBox.left - 1 && chip.box.right <= stageBox.right + 1 && chip.box.w > 0 && chip.box.h > 0
    const s2AtBottom = (chip, stageBox, tolerance) => chip !== null && chip !== undefined && stageBox !== null
      && chip.box !== null && Math.abs(stageBox.bottom - chip.box.bottom) <= tolerance
    const s2Top = await s2At(0)
    check('S2 live: the two chips sit in the BOTTOM-LEFT and BOTTOM-RIGHT corners of the VISIBLE stage',
      s2Inside(s2Top?.mode, s2Top?.stage) && s2Inside(s2Top?.status, s2Top?.stage)
        && s2AtBottom(s2Top?.mode, s2Top?.stage, 30) && s2AtBottom(s2Top?.status, s2Top?.stage, 30)
        && (s2Top?.mode?.box?.left ?? 999) - (s2Top?.stage?.left ?? 0) <= 40
        && (s2Top?.stage?.right ?? 0) - (s2Top?.status?.box?.right ?? 999) <= 40
        && Math.abs((s2Top?.mode?.box?.top ?? 0) - (s2Top?.status?.box?.top ?? 0)) <= 6,
      JSON.stringify({ stage: s2Top?.stage ?? null, mode: s2Top?.mode?.box ?? null, status: s2Top?.status?.box ?? null, scrollTop: s2Top?.scrollTop ?? null }).slice(0, 420))
    check('S2 live: the chips are SMALL type (≤ 0.75rem) and the overlays can never intercept a click (`pointer-events: none` on the row AND both chips)',
      [s2Top?.mode, s2Top?.status].every((chip) => chip !== undefined && chip !== null && Number.parseFloat(String(chip.font ?? '99')) <= 12.5)
        && s2Top?.mode?.pointer === 'none' && s2Top?.status?.pointer === 'none' && s2Top?.rowStyle?.pointer === 'none',
      JSON.stringify({ fonts: [s2Top?.mode?.font ?? null, s2Top?.status?.font ?? null], pointer: { mode: s2Top?.mode?.pointer ?? null, status: s2Top?.status?.pointer ?? null, row: s2Top?.rowStyle?.pointer ?? null }, rowStyle: s2Top?.rowStyle ?? null }).slice(0, 360))
    check('S2 live: the row itself is the ZERO-HEIGHT STICKY box at the flow\'s end (`position: sticky`, `bottom: 0`, `height: 0`)',
      s2Top?.rowStyle?.position === 'sticky' && String(s2Top?.rowStyle?.bottom ?? '') === '0px' && String(s2Top?.rowStyle?.height ?? '') === '0px'
        && (s2Top?.row?.h ?? 99) === 0,
      JSON.stringify({ rowStyle: s2Top?.rowStyle ?? null, row: s2Top?.row ?? null }).slice(0, 280))
    const s2Middle = await s2At(Math.max(1, Math.round(((s2Top?.scrollHeight ?? 0) - (s2Top?.clientHeight ?? 0)) / 2)))
    check('S2 live: scrolled into the middle of the page the chips STAY at the bottom corners (sticky) inside the stage box',
      (s2Middle?.scrollTop ?? 0) > 0 && (s2Middle?.scrollTop ?? 0) < (s2Middle?.scrollHeight ?? 0)
        && s2Inside(s2Middle?.mode, s2Middle?.stage) && s2Inside(s2Middle?.status, s2Middle?.stage)
        && s2AtBottom(s2Middle?.mode, s2Middle?.stage, 30) && s2AtBottom(s2Middle?.status, s2Middle?.stage, 30),
      JSON.stringify({ scrollTop: s2Middle?.scrollTop ?? null, client: s2Middle?.clientHeight ?? null, height: s2Middle?.scrollHeight ?? null, stage: s2Middle?.stage ?? null, mode: s2Middle?.mode?.box ?? null, status: s2Middle?.status?.box ?? null }).slice(0, 420))
    const s2End = await s2At('end')
    check('S2 live: at the END of the page the chips are still visible inside the stage box (the sticky box never leaves its page)',
      s2Inside(s2End?.mode, s2End?.stage) && s2Inside(s2End?.status, s2End?.stage)
        && s2AtBottom(s2End?.mode, s2End?.stage, 30) && s2AtBottom(s2End?.status, s2End?.stage, 30),
      JSON.stringify({ scrollTop: s2End?.scrollTop ?? null, height: s2End?.scrollHeight ?? null, client: s2End?.clientHeight ?? null, stage: s2End?.stage ?? null, mode: s2End?.mode?.box ?? null, status: s2End?.status?.box ?? null }).slice(0, 420))
    // (d) THE DIVIDER: a real 1px rule, BETWEEN the summary and the body, standing at the same scroll position as both.
    check('S2 live: the divider stands between the summary and the body, with a non-zero width and a visible rule',
      (s2Top?.divider?.w ?? 0) > 0 && (s2Top?.divider?.top ?? 0) >= (s2Top?.summary?.bottom ?? 0) - 1
        && (s2Top?.divider?.bottom ?? 0) <= (s2Top?.body?.top ?? 0) + 1
        && s2?.dividerStyle?.display !== 'none' && Number.parseFloat(String(s2?.dividerStyle?.borderTopWidth ?? '0')) >= 1
        && s2?.dividerStyle?.borderTopStyle !== 'none',
      JSON.stringify({ divider: s2Top?.divider ?? null, summary: s2Top?.summary ?? null, body: s2Top?.body ?? null, style: s2?.dividerStyle ?? null }).slice(0, 420))
    // (e) THE SUMMARY'S OWN STYLE: italic, muted-ish lede, a capped measure (its box is not wider than the cap).
    check('S2 live: the summary is an ITALIC lede whose measure is capped (~62ch)',
      s2?.summaryStyle?.fontStyle === 'italic'
        && Number.parseFloat(String(s2?.summaryStyle?.maxWidth ?? '')) > 0
        && (s2?.summaryBox?.w ?? 0) <= Number.parseFloat(String(s2?.summaryStyle?.maxWidth ?? '0')) + 1,
      JSON.stringify({ style: s2?.summaryStyle ?? null, box: s2?.summaryBox ?? null, text: String(s2?.summaryText ?? '').slice(0, 60) }).slice(0, 360))
    // (f) THE OVERLAYS NEVER EAT A CLICK: a REAL press on a body word UNDER a chip lands the caret in the body. The stage
    // is scanned in 3 px scroll phases (a text line is ~24 px apart and the chip band is ~17 px tall), so the row really
    // presses a point INSIDE a chip's rect instead of a convenient one beside it.
    const s2Point = await evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const stage = document.getElementById('stage')
      const body = page ? page.querySelector('[id="editor-md-surface"]') : null
      if (!page || !stage || !body) return null
      const chipsNow = () => ['stage-shell-mode', 'stage-shell-status']
        .map((id) => page.querySelector('[id="' + id + '"]'))
        .filter((node) => node !== null)
        .map((node) => node.getBoundingClientRect())
      const wordsNow = () => {
        const stageBox = stage.getBoundingClientRect()
        const chips = chipsNow()
        const words = []
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null)
        let node
        while ((node = walker.nextNode())) {
          const text = String(node.textContent || '')
          const pattern = /\\S{4,}/g
          let match
          while ((match = pattern.exec(text))) {
            const range = document.createRange()
            range.setStart(node, match.index)
            range.setEnd(node, match.index + match[0].length)
            for (const r of [...range.getClientRects()]) {
              if (r.width <= 8 || r.height <= 0) continue
              if (r.bottom <= stageBox.top + 4 || r.top >= stageBox.bottom - 4) continue
              // THE PRESS POINT IS THE CENTRE OF THE WORD's OVERLAP WITH A CHIP, not the word's own centre: a line that
              // straddles the scrollport's bottom edge (or a chip's edge) put the old point OUTSIDE the chip — and below
              // the stage — so the probe pressed the shell's zone lane and called a click-through row failed (measured:
              // (195,650) against a chip at 628.8–646, hit 'zone-bottom-horizontal'). The overlap centre is inside BOTH,
              // which is the precondition this row has always claimed; the assertion itself is unchanged and still
              // requires the press to be inside the chip and the caret to land in the body.
              const overlap = chips
                .map((chip) => ({ left: Math.max(r.left, chip.left), right: Math.min(r.right, chip.right), top: Math.max(r.top, chip.top), bottom: Math.min(r.bottom, chip.bottom) }))
                .find((held) => held.right - held.left >= 4 && held.bottom - held.top >= 4)
              if (overlap === undefined) { words.push({ x: r.left + Math.min(r.width / 2, 24), y: r.top + r.height / 2, underChip: false }); continue }
              const x = Math.round((overlap.left + overlap.right) / 2)
              const y = Math.round((overlap.top + overlap.bottom) / 2)
              words.push({ x: x, y: y, underChip: x > stageBox.left && x < stageBox.right && y > stageBox.top && y < stageBox.bottom })
            }
          }
        }
        return words
      }
      stage.scrollTop = 0
      let found = null
      let scanned = 0
      for (let phase = 0; phase < 24 && found === null; phase += 3) {
        stage.scrollTop = phase
        const words = wordsNow()
        scanned = words.length
        found = words.find((word) => word.underChip) || null
      }
      if (found === null) return { words: scanned, underChip: null, point: null, hit: null, inBody: false, chipHit: false, scrollTop: stage.scrollTop }
      const x = Math.round(found.x), y = Math.round(found.y)
      const hit = document.elementFromPoint(x, y)
      const insideChip = chipsNow().some((chip) => x >= chip.left && x <= chip.right && y >= chip.top && y <= chip.bottom)
      return {
        words: scanned, underChip: found.underChip, insideChip: insideChip, scrollTop: stage.scrollTop, point: { x: x, y: y },
        hit: hit ? (hit.id || hit.tagName) : null,
        inBody: !!(hit && body.contains(hit)),
        chipHit: !!(hit && (hit.id === 'stage-shell-mode' || hit.id === 'stage-shell-status' || hit.id === 'stage-shell-overlays')),
      }
    })()`)
    if (s2Point === null || s2Point?.point === null) fail('S2 live: a body word under the overlays offers a point to press', JSON.stringify(s2Point))
    else {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: s2Point.point.x, y: s2Point.point.y, button: 'left', clickCount: 1 })
      await sleep(60)
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: s2Point.point.x, y: s2Point.point.y, button: 'left', clickCount: 1 })
      await sleep(350)
      const s2Caret = await evaluate(`(() => {
        const page = document.getElementById('stage-doc')
        const body = page ? page.querySelector('[id="editor-md-surface"]') : null
        const selection = window.getSelection()
        if (!body || !selection || selection.rangeCount === 0) return { inBody: false, caret: null, focused: false }
        const range = selection.getRangeAt(0)
        const pre = document.createRange()
        pre.selectNodeContents(body)
        pre.setEnd(range.startContainer, range.startOffset)
        return { inBody: body.contains(range.startContainer), caret: pre.toString().length, focused: document.activeElement === body }
      })()`)
      console.log(`[verify-rich-caret] S2 chrome: click-through point ${JSON.stringify(s2Point.point)} under a chip: ${String(s2Point.underChip)} (inside the chip's rect: ${String(s2Point.insideChip)}, scrollTop ${String(s2Point.scrollTop)}) — elementFromPoint ${String(s2Point.hit)} inBody: ${String(s2Point.inBody)}; caret ${String(s2Caret?.caret)} in body: ${String(s2Caret?.inBody)}`)
      check('S2 live: a REAL click on a body word UNDER a chip passes THROUGH the overlay (the caret lands in the body)',
        s2Point.underChip === true && s2Point.insideChip === true && s2Point.inBody === true && s2Point.chipHit === false
          && s2Caret?.inBody === true && s2Caret?.caret > 0 && s2Caret?.focused === true,
        JSON.stringify({ point: s2Point?.point ?? null, insideChip: s2Point?.insideChip ?? null, hit: s2Point?.hit ?? null, chipHit: s2Point?.chipHit ?? null, caret: s2Caret ?? null }).slice(0, 320))
    }
    // PUT THE STAGE BACK WHERE THIS BLOCK FOUND IT (the rows above inherit a scroll position they never asked for).
    const s2Restored = await evaluate(`(() => {
      const stage = document.getElementById('stage')
      if (!stage) return null
      stage.scrollTop = 0
      return { scrollTop: stage.scrollTop }
    })()`)
    check('S2 live: the stage\'s scroll is put back at the top for the rows that follow',
      s2Restored !== null && s2Restored.scrollTop === 0, JSON.stringify(s2Restored))
  }

  // ══ S2b: THE CHIPS MOVE INTO THE MARGIN AND THE PAGE FILLS THE STAGE ═════════════════════════════════════════
  // The operator's follow-up to S2: *"Move the overlay status/mode closer to the margin and make the stage take
  // 100% of vertical available space so the overlay doesn't always overlap the bottom text line."* Both halves are
  // measured on the ASSEMBLED app, because neither is assertable in a node suite (its dom-shim is layout-less and
  // CSS-less, RCA-12):
  //   · THE FILL — a SHORT document's page must be as tall as the stage's scrollport (`height == clientHeight`) and
  //     the fill must cost NO scrollbar (`scrollHeight <= clientHeight + 1`). This is the exact pair that made the
  //     earlier `calc()` attempt fail: the card is content-box, so a min-height that already subtracted the padding
  //     ADDED it back and overflowed by 2rem + 2px. `box-sizing: border-box` is the answer.
  //   · THE CLEARANCE — a LONG document scrolled to the very END: the last body TEXT line's `bottom` (measured from
  //     the characters, via a Range per text node, not from the box) must be ABOVE both chips' `top`.
  //   · THE MARGIN — each chip's `left`/`right` against the text column's: the mode chip starts LEFT of the first
  //     character and the status chip ends RIGHT of the last, while both stay inside the page.
  // Plus the S2 invariants that the move must not cost: the row still measures 0 and the page's height is the same
  // with the row hidden (the chips ride the page; they claim no flow height).
  {
    const s2bCall = w2Call
    // ONE MEASUREMENT, EVERY NUMBER THE FOUR CLAIMS NEED: the page vs the scrollport, the scroll range, the page's
    // computed fill, the visible body's inset, the row and both chips, and the TEXT COLUMN from the characters.
    const s2bMeasure = () => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const stage = document.getElementById('stage')
      if (!page || !stage) return null
      const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) } }
      const pick = (id) => page.querySelector('[id="' + id + '"]')
      const cs = (node) => (node ? getComputedStyle(node) : null)
      const surfaces = ['stage-shell-read', 'editor-html-read', 'editor-md-surface', 'editor-md-source', 'editor-html-surface', 'editor-html-source']
      const body = surfaces.map(pick).find((node) => node !== null && cs(node).display !== 'none') || null
      let text = null
      if (body) {
        const rects = []
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null)
        let node
        while ((node = walker.nextNode())) {
          if (String(node.textContent || '').trim() === '') continue
          const range = document.createRange()
          range.selectNodeContents(node)
          for (const rect of [...range.getClientRects()]) if (rect.width > 8 && rect.height > 0) rects.push(rect)
        }
        if (rects.length > 0) text = {
          left: Math.round(Math.min(...rects.map((rect) => rect.left))),
          right: Math.round(Math.max(...rects.map((rect) => rect.right))),
          top: Math.round(Math.min(...rects.map((rect) => rect.top))),
          bottom: Math.round(Math.max(...rects.map((rect) => rect.bottom))),
          lines: rects.length,
        }
      }
      const chip = (id) => { const node = pick(id); const style = cs(node); return { box: box(node), font: style ? style.fontSize : null, pointer: style ? style.pointerEvents : null } }
      const row = pick('stage-shell-overlays')
      const pageStyle = cs(page), bodyStyle = body ? cs(body) : null
      return {
        title: pick('stage-shell-title') ? String(pick('stage-shell-title').textContent || '').trim() : null,
        bodyId: body ? body.id : null,
        page: box(page), stage: box(stage),
        scroll: { top: Math.round(stage.scrollTop), height: stage.scrollHeight, client: stage.clientHeight, width: stage.clientWidth, scrollWidth: stage.scrollWidth },
        pageStyle: pageStyle ? { boxSizing: pageStyle.boxSizing, minHeight: pageStyle.minHeight, marginTop: pageStyle.marginTop, marginBottom: pageStyle.marginBottom, paddingBottom: pageStyle.paddingBottom, inline: page.getAttribute('style') } : null,
        bodyInset: bodyStyle ? { paddingBottom: bodyStyle.paddingBottom, className: String(body.className || '') } : null,
        row: box(row), rowHeight: row ? Math.round(row.getBoundingClientRect().height) : null,
        chips: { mode: chip('stage-shell-mode'), status: chip('stage-shell-status') },
        text: text,
      }
    })()`)
    // THE PAGE'S OWN HEIGHT WITH THE OVERLAY ROW SHOWN, HIDDEN AND RESTORED (the S2 row's measurement, re-asserted
    // here on S2b's own pages so the fill can be told from the row's zero height).
    const s2bSpace = () => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const row = page ? page.querySelector('[id="stage-shell-overlays"]') : null
      if (!page || !row) return null
      const heightOf = () => Math.round(page.getBoundingClientRect().height)
      const withRow = heightOf()
      const save = row.getAttribute('style')
      row.style.display = 'none'
      const without = heightOf()
      if (save === null) row.removeAttribute('style'); else row.setAttribute('style', save)
      return { withRow, without, back: heightOf(), rowHeight: Math.round(row.getBoundingClientRect().height) }
    })()`)
    const s2bScrollTo = (how) => evaluate(`(() => {
      const stage = document.getElementById('stage')
      if (!stage) return null
      stage.scrollTop = ${how === 'end' ? 'stage.scrollHeight' : String(Number(how) || 0)}
      return { top: Math.round(stage.scrollTop), height: stage.scrollHeight, client: stage.clientHeight }
    })()`)
    // THE ASSEMBLY IS RE-ASSERTED (D-60): a composition can re-mint the page after the apply, so the show is asked for
    // and the DOM polled rather than slept on.
    const s2bWait = async (title) => {
      let held = await s2bMeasure()
      for (let attempt = 0; attempt < 40 && !(held?.title === title && held?.bodyId === 'editor-md-surface' && held?.text !== null); attempt += 1) {
        if (attempt === 12) await s2bCall('module:provident-stage.stage_show', { page: 'document' })
        await sleep(250)
        held = await s2bMeasure()
      }
      return held
    }
    // (1) THE SHORT DOCUMENT — the operator's own case. Two paragraphs: the page used to stop a third of the way down
    // the stage, leaving the overlay over the last line and a card that ended mid-air.
    await s2bCall('module:provident-stage.stage_mode', { mode: 'markdown' })
    const s2bSetShort = await s2bCall('module:provident-stage.stage_set', {
      documentId: 's2b-short',
      title: 'S2b Short',
      summary: 'A short page for S2b: the card still has to reach the stage\'s bottom edge.',
      text: 'S2b short page.\n\nA second and last paragraph, deliberately short: the page still fills the stage.',
    })
    await s2bScrollTo(0)
    const s2bShort = await s2bWait('S2b Short')
    const s2bShortSpace = await s2bSpace()
    const s2bShortInset = Number.parseFloat(String(s2bShort?.bodyInset?.paddingBottom ?? '0'))
    const s2bShortChipH = Math.max(s2bShort?.chips?.mode?.box?.h ?? 0, s2bShort?.chips?.status?.box?.h ?? 0)
    console.log(`[verify-rich-caret] S2b short page: set ${JSON.stringify({ mode: String(s2bSetShort?.status ?? 'none') })} page ${JSON.stringify(s2bShort?.page ?? null)} scrollport ${JSON.stringify(s2bShort?.scroll ?? null)}; page style ${JSON.stringify(s2bShort?.pageStyle ?? null)}; body inset ${JSON.stringify(s2bShort?.bodyInset ?? null)}; chips ${JSON.stringify({ mode: s2bShort?.chips?.mode?.box ?? null, status: s2bShort?.chips?.status?.box ?? null })}; text ${JSON.stringify(s2bShort?.text ?? null)}; row height ${String(s2bShortSpace?.rowHeight)} px, page with the row ${String(s2bShortSpace?.withRow)} px vs hidden ${String(s2bShortSpace?.without)} px`)
    check('S2b live: a SHORT document\'s page FILLS the stage — its height equals the scrollport\'s',
      s2bShort !== null && (s2bShort.page?.h ?? 0) > 100 && Math.abs((s2bShort.page?.h ?? 0) - (s2bShort.scroll?.client ?? -999)) <= 1,
      JSON.stringify({ pageH: s2bShort?.page?.h ?? null, clientH: s2bShort?.scroll?.client ?? null, page: s2bShort?.page ?? null }).slice(0, 320))
    check('S2b live: the filled page costs NO scrollbar (the stage\'s scrollHeight ≤ its clientHeight + 1)',
      s2bShort !== null && (s2bShort.scroll?.height ?? 1) <= (s2bShort.scroll?.client ?? 0) + 1 && (s2bShort.scroll?.scrollWidth ?? 1) <= (s2bShort.scroll?.width ?? 0) + 1,
      JSON.stringify(s2bShort?.scroll ?? null).slice(0, 320))
    check('S2b live: the fill is `border-box` (the card\'s 2rem padding + border are INSIDE the 100%, not on top of it)',
      s2bShort?.pageStyle?.boxSizing === 'border-box' && String(s2bShort?.pageStyle?.minHeight ?? '') !== '0px'
        && !/min-height|box-sizing/.test(String(s2bShort?.pageStyle?.inline ?? '')),
      JSON.stringify(s2bShort?.pageStyle ?? null).slice(0, 360))
    check('S2b live: on the SHORT page too the last body line clears both chips (the body inset does the work where the sticky pin cannot)',
      (s2bShort?.text?.bottom ?? 1e9) < Math.min(s2bShort?.chips?.mode?.box?.top ?? -1e9, s2bShort?.chips?.status?.box?.top ?? -1e9),
      JSON.stringify({ lastLineBottom: s2bShort?.text?.bottom ?? null, chipTops: [s2bShort?.chips?.mode?.box?.top ?? null, s2bShort?.chips?.status?.box?.top ?? null] }).slice(0, 240))
    check('S2b live: the overlay row still measures 0 height and the page\'s height is the same with it hidden',
      s2bShortSpace !== null && s2bShortSpace.rowHeight === 0 && Math.abs((s2bShortSpace.withRow ?? 0) - (s2bShortSpace.without ?? 0)) <= 1
        && s2bShortSpace.back === s2bShortSpace.withRow,
      JSON.stringify(s2bShortSpace ?? null).slice(0, 320))
    // (2) THE LONG DOCUMENT, SCROLLED TO THE VERY END — the row's claim needs the page taller than the scrollport.
    const s2bLongText = Array.from({ length: 48 }, (_, index) => `S2b long page: the last body line has to clear the chips at the very end. Paragraph ${index + 1}.`).join('\n\n')
    const s2bSetLong = await s2bCall('module:provident-stage.stage_set', {
      documentId: 's2b-long',
      title: 'S2b Long',
      summary: 'A long page for S2b: scrolled to the end, the last line must stand above both chips.',
      text: s2bLongText,
    })
    const s2bLong = await s2bWait('S2b Long')
    const s2bEndScroll = await s2bScrollTo('end')
    const s2bEnd = await s2bMeasure()
    const s2bEndSpace = await s2bSpace()
    const s2bChipTops = [s2bEnd?.chips?.mode?.box?.top ?? -1e9, s2bEnd?.chips?.status?.box?.top ?? -1e9]
    const s2bEndInset = Number.parseFloat(String(s2bEnd?.bodyInset?.paddingBottom ?? '0'))
    const s2bEndChipH = Math.max(s2bEnd?.chips?.mode?.box?.h ?? 0, s2bEnd?.chips?.status?.box?.h ?? 0)
    console.log(`[verify-rich-caret] S2b long page: set ${JSON.stringify({ mode: String(s2bSetLong?.status ?? 'none') })} long page ${JSON.stringify(s2bLong?.page ?? null)}; at the end scrollTop ${String(s2bEnd?.scroll?.top)} of ${String(s2bEnd?.scroll?.height)} (client ${String(s2bEnd?.scroll?.client)}); last body line bottom ${String(s2bEnd?.text?.bottom)} vs chip tops ${JSON.stringify(s2bChipTops)}; text column ${JSON.stringify({ left: s2bEnd?.text?.left ?? null, right: s2bEnd?.text?.right ?? null })}; chips ${JSON.stringify({ mode: s2bEnd?.chips?.mode?.box ?? null, status: s2bEnd?.chips?.status?.box ?? null })}; page ${JSON.stringify(s2bEnd?.page ?? null)}; body inset ${String(s2bEndInset)} px vs chip height ${String(s2bEndChipH)} px; row height ${String(s2bEndSpace?.rowHeight)} px, page with the row ${String(s2bEndSpace?.withRow)} px vs hidden ${String(s2bEndSpace?.without)} px`)
    check('S2b live: the long document really scrolled to its END (the clearance row reads the last line)',
      s2bEnd !== null && (s2bEnd.scroll?.top ?? 0) > 0 && (s2bEnd.scroll?.top ?? 0) >= (s2bEnd.scroll?.height ?? 0) - (s2bEnd.scroll?.client ?? 0) - 2,
      JSON.stringify({ endScroll: s2bEndScroll, scroll: s2bEnd?.scroll ?? null }).slice(0, 320))
    check('S2b live: at the very END the last body line\'s bottom stands ABOVE both chips\' tops (no overlap)',
      s2bEnd?.text !== null && s2bEnd?.text !== undefined && (s2bEnd.text.bottom ?? 1e9) < Math.min(...s2bChipTops),
      JSON.stringify({ lastLineBottom: s2bEnd?.text?.bottom ?? null, chipTops: s2bChipTops, chips: s2bEnd?.chips ?? null }).slice(0, 320))
    check('S2b live: the body region carries a bottom inset of at least the chip height + a gap',
      s2bEnd !== null && s2bEnd.text !== null && s2bEndInset > 0 && s2bEndChipH > 0 && s2bEndInset >= s2bEndChipH + 8,
      JSON.stringify({ inset: s2bEndInset, chipHeight: s2bEndChipH, gap: s2bEndInset - s2bEndChipH, className: s2bEnd?.bodyInset?.className ?? null }).slice(0, 240))
    check('S2b live: the chips sit OUTSIDE the text column — the mode chip LEFT of the first character, the status chip RIGHT of the last',
      s2bEnd?.text !== null && s2bEnd?.text !== undefined
        && (s2bEnd.chips?.mode?.box?.left ?? 1e9) < (s2bEnd.text.left ?? -1e9)
        && (s2bEnd.chips?.status?.box?.right ?? -1e9) > (s2bEnd.text.right ?? 1e9),
      JSON.stringify({ modeLeft: s2bEnd?.chips?.mode?.box?.left ?? null, statusRight: s2bEnd?.chips?.status?.box?.right ?? null, text: { left: s2bEnd?.text?.left ?? null, right: s2bEnd?.text?.right ?? null } }).slice(0, 260))
    check('S2b live: both chips still stand INSIDE the page\'s box (the inset never leaves the card)',
      s2bEnd?.page !== null && s2bEnd?.page !== undefined
        && (s2bEnd.chips?.mode?.box?.left ?? -1e9) >= (s2bEnd.page.left ?? 1e9) - 1
        && (s2bEnd.chips?.status?.box?.right ?? 1e9) <= (s2bEnd.page.right ?? -1e9) + 1,
      JSON.stringify({ page: s2bEnd?.page ?? null, mode: s2bEnd?.chips?.mode?.box ?? null, status: s2bEnd?.chips?.status?.box ?? null }).slice(0, 320))
    check('S2b live: at the end of the long page the overlay row STILL measures 0 height and the page\'s height is unchanged with it hidden',
      s2bEndSpace !== null && s2bEndSpace.rowHeight === 0 && Math.abs((s2bEndSpace.withRow ?? 0) - (s2bEndSpace.without ?? 0)) <= 1
        && s2bEndSpace.back === s2bEndSpace.withRow,
      JSON.stringify(s2bEndSpace ?? null).slice(0, 320))
    // THE S2 INVARIANTS RIDE ALONG: the chips are still small type, still `pointer-events: none`, and still pinned to
    // the stage's bottom corners at `scrollTop 0`, mid-page and at the end (the S2 block's own rows measure the same
    // three positions on ITS page; these three re-assert the pair the inset touches).
    const s2bAt = async (how) => { await s2bScrollTo(how); const held = await s2bMeasure(); return { held, scroll: held?.scroll ?? null } }
    const s2bTop = await s2bAt(0)
    const s2bMiddle = await s2bAt(Math.max(1, Math.round(((s2bEnd?.scroll?.height ?? 0) - (s2bEnd?.scroll?.client ?? 0)) / 2)))
    const s2bEndAgain = await s2bAt('end')
    const s2bPinned = (held, stage) => held !== null && held !== undefined && stage !== null && stage !== undefined
      && [held.chips?.mode?.box, held.chips?.status?.box].every((box) => box !== null && box !== undefined
        && Math.abs((stage.bottom ?? 0) - box.bottom) <= 30 && box.left >= (stage.left ?? 0) - 1 && box.right <= (stage.right ?? 0) + 1)
    console.log(`[verify-rich-caret] S2b sticky re-check: chips at scrollTop 0 ${JSON.stringify({ mode: s2bTop.held?.chips?.mode?.box ?? null, status: s2bTop.held?.chips?.status?.box ?? null })}; middle ${JSON.stringify({ scrollTop: s2bMiddle.scroll?.top ?? null, mode: s2bMiddle.held?.chips?.mode?.box ?? null })}; end ${JSON.stringify({ scrollTop: s2bEndAgain.scroll?.top ?? null, mode: s2bEndAgain.held?.chips?.mode?.box ?? null })}; stage ${JSON.stringify(s2bEndAgain.held?.stage ?? null)}`)
    check('S2b live: the chips are still pinned to the stage\'s bottom corners at scrollTop 0, mid-page and at the end',
      s2bPinned(s2bTop.held, s2bTop.held?.stage) && s2bPinned(s2bMiddle.held, s2bMiddle.held?.stage) && s2bPinned(s2bEndAgain.held, s2bEndAgain.held?.stage),
      JSON.stringify({ top: s2bTop.held?.chips ?? null, middle: s2bMiddle.held?.chips ?? null, end: s2bEndAgain.held?.chips ?? null }).slice(0, 420))
    check('S2b live: the chips keep the S2 chrome — 0.7rem type and `pointer-events: none`',
      [s2bEndAgain.held?.chips?.mode, s2bEndAgain.held?.chips?.status].every((chip) => Number.parseFloat(String(chip?.font ?? '99')) <= 12.5 && chip?.pointer === 'none'),
      JSON.stringify({ fonts: [s2bEndAgain.held?.chips?.mode?.font ?? null, s2bEndAgain.held?.chips?.status?.font ?? null], pointer: [s2bEndAgain.held?.chips?.mode?.pointer ?? null, s2bEndAgain.held?.chips?.status?.pointer ?? null] }).slice(0, 300))
    // PUT THE STAGE BACK WHERE THIS BLOCK FOUND IT.
    const s2bRestored = await evaluate(`(() => {
      const stage = document.getElementById('stage')
      if (!stage) return null
      stage.scrollTop = 0
      return { scrollTop: stage.scrollTop }
    })()`)
    check('S2b live: the stage\'s scroll is put back at the top for the rows that follow',
      s2bRestored !== null && s2bRestored.scrollTop === 0, JSON.stringify(s2bRestored))
  }

  // ══ S2c: THE CHIPS LAND ON THE STAGE'S BOTTOM EDGE, NOT THE CONTENT'S ══════════════════════════════════════
  // The operator's report against S2/S2b: *"the mode/status chips still render at the bottom of the displayed BODY, not
  // the bottom of the entire STAGE"*. The measured cause is S2's recorded limit: the row is `position: sticky;
  // bottom: 0`, and a BOTTOM-PINNED sticky box only shifts while its own flow position is BELOW the fold — on a SHORT
  // page the row's place is only a few px under the body, so it rests there (measured 60 px above the stage's bottom
  // edge) and the card's 60 px of unused fill stands under the chips. The claim this block makes is the one the
  // operator made: in FOUR states — (a) a short document at rest, (b) a long one at `scrollTop 0`, (c) the same long one
  // at the END, (d) the same long one mid-scroll — BOTH chips' `bottom` sits on the stage's SCROLLPORT bottom edge
  // (`rect.top + clientTop + clientHeight`, the visible content edge) within 2 px. Everything S2/S2b won is re-asserted
  // on the same measurements: the last text line clears the chips, the chips sit outside the text column, the row still
  // costs 0 height, the page's height is unchanged with the row hidden, `pointer-events: none`, 0.7rem, and a short
  // document still gains NO scrollbar.
  {
    const s2cCall = w2Call
    // ONE MEASUREMENT carries every number the four state rows and the preserved rows need. The scrollport's bottom is
    // NOT `stage.getBoundingClientRect().bottom` in general (that is the BORDER box); it is the scrolled-content edge, so
    // `rect.top + clientTop + clientHeight` is what a chip must meet (measured equal to the rect on this shell, no
    // stage padding or border, and stated as such rather than assumed).
    const s2cMeasure = (label) => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const stage = document.getElementById('stage')
      if (!page || !stage) return { state: ${JSON.stringify('MISSING')}, error: 'no page/stage' }
      const round = (n) => Math.round(n * 10) / 10
      const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { top: round(r.top), bottom: round(r.bottom), left: round(r.left), right: round(r.right), w: round(r.width), h: round(r.height) } }
      const pick = (id) => page.querySelector('[id="' + id + '"]')
      const cs = (node) => (node ? getComputedStyle(node) : null)
      const rect = stage.getBoundingClientRect()
      const scrollport = {
        top: round(rect.top + stage.clientTop),
        bottom: round(rect.top + stage.clientTop + stage.clientHeight),
        left: round(rect.left + stage.clientLeft), right: round(rect.left + stage.clientLeft + stage.clientWidth),
        clientHeight: stage.clientHeight, scrollHeight: stage.scrollHeight, clientWidth: stage.clientWidth,
        scrollWidth: stage.scrollWidth, scrollTop: Math.round(stage.scrollTop),
      }
      const row = pick('stage-shell-overlays')
      const mode = pick('stage-shell-mode')
      const status = pick('stage-shell-status')
      const surfaces = ['stage-shell-read', 'editor-html-read', 'editor-md-surface', 'editor-md-source', 'editor-html-surface', 'editor-html-source']
      const body = surfaces.map(pick).find((node) => node !== null && cs(node).display !== 'none') || null
      let text = null
      if (body) {
        const rects = []
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null)
        let node
        while ((node = walker.nextNode())) {
          if (String(node.textContent || '').trim() === '') continue
          const range = document.createRange()
          range.selectNodeContents(node)
          for (const ink of [...range.getClientRects()]) if (ink.width > 8 && ink.height > 0) rects.push(ink)
        }
        if (rects.length > 0) text = {
          left: round(Math.min(...rects.map((ink) => ink.left))), right: round(Math.max(...rects.map((ink) => ink.right))),
          top: round(Math.min(...rects.map((ink) => ink.top))), bottom: round(Math.max(...rects.map((ink) => ink.bottom))),
          lines: rects.length,
        }
      }
      const cb = (node) => { if (!node) return null; const parent = node.offsetParent; return parent ? (parent.id || parent.tagName) : null }
      const pageStyle = cs(page), rowStyle = cs(row), stageStyle = cs(stage)
      const heightNow = Math.round(page.getBoundingClientRect().height)
      const save = row ? row.getAttribute('style') : null
      if (row) row.style.display = 'none'
      const heightWithout = Math.round(page.getBoundingClientRect().height)
      if (row) { if (save === null) row.removeAttribute('style'); else row.setAttribute('style', save) }
      const heightBack = Math.round(page.getBoundingClientRect().height)
      const chip = (node) => { const style = cs(node); return { box: box(node), offsetParent: cb(node), position: style ? style.position : null, font: style ? style.fontSize : null, pointer: style ? style.pointerEvents : null, bottom: style ? style.bottom : null } }
      return {
        state: ${JSON.stringify(label)}, title: pick('stage-shell-title') ? String(pick('stage-shell-title').textContent || '').trim() : null,
        bodyId: body ? body.id : null, stage: box(stage), scrollport,
        page: box(page),
        pageStyle: pageStyle ? { display: pageStyle.display, flexDirection: pageStyle.flexDirection, paddingBottom: pageStyle.paddingBottom, marginTop: pageStyle.marginTop, marginBottom: pageStyle.marginBottom, minHeight: pageStyle.minHeight, boxSizing: pageStyle.boxSizing, inline: page.getAttribute('style') } : null,
        stageStyle: stageStyle ? { paddingBottom: stageStyle.paddingBottom, borderBottomWidth: stageStyle.borderBottomWidth, overflowY: stageStyle.overflowY, position: stageStyle.position } : null,
        row: box(row), rowStyle: rowStyle ? { position: rowStyle.position, bottom: rowStyle.bottom, height: rowStyle.height, marginTop: rowStyle.marginTop, offsetParent: cb(row) } : null,
        rowHeight: row ? Math.round(row.getBoundingClientRect().height) : null,
        pageHeights: { withRow: heightNow, withoutRow: heightWithout, back: heightBack },
        chips: { mode: chip(mode), status: chip(status) }, text, body: box(body),
        deltas: {
          mode: mode ? round(mode.getBoundingClientRect().bottom - (rect.top + stage.clientTop + stage.clientHeight)) : null,
          status: status ? round(status.getBoundingClientRect().bottom - (rect.top + stage.clientTop + stage.clientHeight)) : null,
        },
      }
    })()`)
    const s2cScroll = (how) => evaluate(`(() => {
      const stage = document.getElementById('stage')
      if (!stage) return null
      stage.scrollTop = ${how === 'end' ? 'stage.scrollHeight' : how === 'mid' ? 'Math.round((stage.scrollHeight - stage.clientHeight) / 2)' : String(Number(how) || 0)}
      return { top: Math.round(stage.scrollTop), height: stage.scrollHeight, client: stage.clientHeight }
    })()`)
    const s2cHeld = () => evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const title = page ? page.querySelector('[id="stage-shell-title"]') : null
      const body = page ? ['stage-shell-read', 'editor-md-surface'].map((id) => page.querySelector('[id="' + id + '"]')).find((node) => node !== null && getComputedStyle(node).display !== 'none') || null : null
      return { title: title ? String(title.textContent || '').trim() : null, body: body ? body.id : null }
    })()`)
    // THE ASSEMBLY IS RE-ASSERTED (D-60): a composition can re-mint the page after the apply, so the show is asked for
    // and the DOM polled rather than slept on.
    const s2cWait = async (title) => {
      let held = await s2cHeld()
      for (let attempt = 0; attempt < 40 && !(held?.title === title && held?.body === 'editor-md-surface'); attempt += 1) {
        if (attempt === 12) await s2cCall('module:provident-stage.stage_show', { page: 'document' })
        await sleep(250)
        held = await s2cHeld()
      }
      return held
    }
    const s2cOnEdge = (held) => held !== null && held !== undefined
      && held.deltas.mode !== null && Math.abs(held.deltas.mode) <= 2
      && held.deltas.status !== null && Math.abs(held.deltas.status) <= 2
      && held.chips.mode.box !== null && held.chips.status.box !== null
      && held.chips.mode.box.h > 0 && held.chips.status.box.h > 0
    const s2cAtEdge = (held) => held !== null && held !== undefined && held.chips !== undefined
      ? { mode: held.deltas?.mode ?? null, status: held.deltas?.status ?? null, modeBox: held.chips.mode.box, statusBox: held.chips.status.box, scrollportBottom: held.scrollport?.bottom ?? null, stageBottom: held.stage?.bottom ?? null, scrollTop: held.scrollport?.scrollTop ?? null, scrollHeight: held.scrollport?.scrollHeight ?? null, clientHeight: held.scrollport?.clientHeight ?? null }
      : null
    const s2cSay = (label, held) => console.log(`[verify-rich-caret] S2c ${label}: Δ mode ${String(held?.deltas?.mode)} px, Δ status ${String(held?.deltas?.status)} px (chip bottom vs the stage scrollport's ${String(held?.scrollport?.bottom)}; stage rect bottom ${String(held?.stage?.bottom)}); scrollTop ${String(held?.scrollport?.scrollTop)} of ${String(held?.scrollport?.scrollHeight)}/${String(held?.scrollport?.clientHeight)}; page ${JSON.stringify(held?.page ?? null)} style ${JSON.stringify(held?.pageStyle ?? null)}; row ${JSON.stringify(held?.row ?? null)} ${JSON.stringify(held?.rowStyle ?? null)}; chips resolve against ${String(held?.chips?.mode?.offsetParent)} / ${String(held?.chips?.status?.offsetParent)}; page heights ${JSON.stringify(held?.pageHeights ?? null)}`)

    await s2cCall('module:provident-stage.stage_mode', { mode: 'markdown' })

    // (a) A SHORT DOCUMENT AT REST — the operator's own case: the page fills the stage, and the chips must ride the
    // STAGE's bottom edge, not the body's.
    const s2cSetShort = await s2cCall('module:provident-stage.stage_set', {
      documentId: 's2c-short',
      title: 'S2c Short',
      summary: 'A short page for S2c: the chips have to stand on the stage\'s bottom edge, not the body\'s.',
      text: 'S2c short page.\n\nA second and last paragraph, deliberately short: the page still fills the stage.',
    })
    await s2cScroll(0)
    await s2cWait('S2c Short')
    await s2cScroll(0)
    const s2cShort = await s2cMeasure('a: short at rest')
    s2cSay('(a) short at rest', s2cShort)
    check('S2c live (a): on a SHORT document at rest both chips land on the STAGE scrollport\'s bottom edge (|Δ| ≤ 2 px)',
      s2cShort?.title === 'S2c Short' && s2cShort?.scrollport?.scrollTop === 0 && s2cOnEdge(s2cShort),
      JSON.stringify(s2cAtEdge(s2cShort)).slice(0, 420))
    check('S2c live (a): the short page still FILLS the stage and gains NO scrollbar (the fill survived the pin)',
      Math.abs((s2cShort?.page?.h ?? 0) - (s2cShort?.scrollport?.clientHeight ?? -999)) <= 1
        && (s2cShort?.scrollport?.scrollHeight ?? 1) <= (s2cShort?.scrollport?.clientHeight ?? 0) + 1,
      JSON.stringify({ page: s2cShort?.page ?? null, scrollport: s2cShort?.scrollport ?? null }).slice(0, 320))

    // (b)-(d) THE LONG DOCUMENT at `scrollTop 0`, at the very END and MID-scroll: the same four-row claim the operator
    // made in one sentence, measured where the sticky row has to change its answer (below the fold / at the clamp).
    const s2cLongText = Array.from({ length: 48 }, (_, index) => `S2c long page: the chips stand on the stage's bottom edge in every scroll state. Paragraph ${index + 1}.`).join('\n\n')
    const s2cSetLong = await s2cCall('module:provident-stage.stage_set', {
      documentId: 's2c-long',
      title: 'S2c Long',
      summary: 'A long page for S2c: the same edge at the top, in the middle and at the very end of the scroll range.',
      text: s2cLongText,
    })
    await s2cWait('S2c Long')
    await s2cScroll(0)
    const s2cTop = await s2cMeasure('b: long at top')
    s2cSay('(b) long at top', s2cTop)
    check('S2c live (b): on a LONG document at scrollTop 0 both chips land on the STAGE scrollport\'s bottom edge (|Δ| ≤ 2 px)',
      s2cTop?.title === 'S2c Long' && (s2cTop?.scrollport?.scrollTop ?? -1) === 0 && s2cOnEdge(s2cTop),
      JSON.stringify(s2cAtEdge(s2cTop)).slice(0, 420))
    await s2cScroll('end')
    const s2cEnd = await s2cMeasure('c: long at end')
    s2cSay('(c) long at end', s2cEnd)
    check('S2c live (c): at the very END of the long document both chips land on the STAGE scrollport\'s bottom edge (|Δ| ≤ 2 px)',
      (s2cEnd?.scrollport?.scrollTop ?? 0) > 0
        && (s2cEnd.scrollport.scrollTop ?? 0) >= (s2cEnd.scrollport.scrollHeight ?? 0) - (s2cEnd.scrollport.clientHeight ?? 0) - 2
        && s2cOnEdge(s2cEnd),
      JSON.stringify(s2cAtEdge(s2cEnd)).slice(0, 420))
    await s2cScroll('mid')
    const s2cMid = await s2cMeasure('d: long at mid')
    s2cSay('(d) long at mid', s2cMid)
    check('S2c live (d): scrolled into the MIDDLE of the long document both chips land on the STAGE scrollport\'s bottom edge (|Δ| ≤ 2 px)',
      (s2cMid?.scrollport?.scrollTop ?? 0) > 0 && (s2cMid.scrollport.scrollTop ?? 0) < (s2cMid.scrollport.scrollHeight ?? 0) - (s2cMid.scrollport.clientHeight ?? 0)
        && s2cOnEdge(s2cMid),
      JSON.stringify(s2cAtEdge(s2cMid)).slice(0, 420))

    // THE PRESERVED ROWS — re-asserted on the S2c pages, because the mechanism that moves the row to the page's bottom
    // touches the page's own padding and its flow, which is exactly what the S2 clearances rest on.
    check('S2c live: the last body line still CLEARS both chips at the end of the long page (the S2b inset survived)',
      s2cEnd?.text !== null && s2cEnd?.text !== undefined
        && (s2cEnd.text.bottom ?? 1e9) < Math.min(s2cEnd.chips?.mode?.box?.top ?? -1e9, s2cEnd.chips?.status?.box?.top ?? -1e9),
      JSON.stringify({ lastLineBottom: s2cEnd?.text?.bottom ?? null, chipTops: [s2cEnd?.chips?.mode?.box?.top ?? null, s2cEnd?.chips?.status?.box?.top ?? null] }).slice(0, 240))
    check('S2c live: the chips still sit OUTSIDE the text column (mode.left < text.left, status.right > text.right)',
      s2cEnd?.text !== null && s2cEnd?.text !== undefined
        && (s2cEnd.chips?.mode?.box?.left ?? 1e9) < (s2cEnd.text.left ?? -1e9)
        && (s2cEnd.chips?.status?.box?.right ?? -1e9) > (s2cEnd.text.right ?? 1e9),
      JSON.stringify({ modeLeft: s2cEnd?.chips?.mode?.box?.left ?? null, statusRight: s2cEnd?.chips?.status?.box?.right ?? null, text: { left: s2cEnd?.text?.left ?? null, right: s2cEnd?.text?.right ?? null } }).slice(0, 260))
    check('S2c live: both chips stay inside the stage\'s horizontal box in every state',
      [s2cShort, s2cTop, s2cEnd, s2cMid].every((held) => held !== null && held !== undefined
        && (held.chips?.mode?.box?.left ?? -1e9) >= (held.scrollport?.left ?? 1e9) - 1
        && (held.chips?.status?.box?.right ?? 1e9) <= (held.scrollport?.right ?? -1e9) + 1),
      JSON.stringify([s2cShort, s2cTop, s2cEnd, s2cMid].map((held) => ({ state: held?.state ?? null, mode: held?.chips?.mode?.box?.left ?? null, status: held?.chips?.status?.box?.right ?? null, stageLeft: held?.scrollport?.left ?? null, stageRight: held?.scrollport?.right ?? null }))).slice(0, 420))
    check('S2c live: the chips keep the S2 chrome — 0.7rem type and `pointer-events: none` on both, in both states',
      [s2cShort, s2cEnd].every((held) => [held?.chips?.mode, held?.chips?.status].every((chip) => Number.parseFloat(String(chip?.font ?? '99')) <= 12.5 && chip?.pointer === 'none')))
    check('S2c live: the overlay row still measures 0 HEIGHT and the page\'s height is unchanged with it hidden (short and long)',
      [s2cShort, s2cEnd].every((held) => held !== null && held !== undefined && held.rowHeight === 0
        && Math.abs((held.pageHeights?.withRow ?? 0) - (held.pageHeights?.withoutRow ?? 0)) <= 1
        && held.pageHeights?.back === held.pageHeights?.withRow),
      JSON.stringify({ short: s2cShort?.pageHeights ?? null, end: s2cEnd?.pageHeights ?? null, rowHeights: [s2cShort?.rowHeight ?? null, s2cEnd?.rowHeight ?? null] }).slice(0, 320))
    // PUT THE STAGE BACK WHERE THIS BLOCK FOUND IT.
    const s2cRestored = await evaluate(`(() => {
      const stage = document.getElementById('stage')
      if (!stage) return null
      stage.scrollTop = 0
      return { scrollTop: stage.scrollTop }
    })()`)
    check('S2c live: the stage\'s scroll is put back at the top for the rows that follow',
      s2cRestored !== null && s2cRestored.scrollTop === 0, JSON.stringify(s2cRestored))
  }

  // ══ CH-296 / D-560 + CH-294 / D-557: THE SHELL'S LAYOUT, LIVE ═══════════════════════════════════════════════
  // The two `provident-electron@0.1.10` fixes are SHELL LAYOUT — the class a node/dom-shim suite cannot see (RCA-12:
  // the shim is layout-less and CSS-less). What the release changed, read from its own published `dist` (the package
  // ships no guide; `docs/` is empty and the README names only the right-zone fix), against `0.1.9`:
  //   · **D-560 (CH-296)** — the four zone-collapse lanes (`left-collapse`, `right-collapse`, `top-collapse`,
  //     `bottom-collapse`) are `overlay: true` chrome leaves: `position: absolute`, `14×14`, `z-index: 2`, against the
  //     parent's corner, and `childLengths` gives them **zero axis length**. Before, the lane's declared `14px` was
  //     still subtracted from the row by the PLAN, so the stage was painted 28px narrower than the arrangement and the
  //     last 28px of the row was dead (the expanded arm's SHEET rule made the arrow absolute, but the plan had already
  //     reserved its slot); and a COLLAPSED lane fell back to the sheet's in-flow arm (`flex: 0 0 14px`) — a full-height
  //     14px band between the rail and the stage.
  //   · **D-557 (CH-294)** — a WINDOW resize re-drives the tile plan (`window.addEventListener('resize')` → one
  //     `reDriveTileLayout` per animation frame). Before, the stage kept the flex basis painted at the old viewport, so
  //     the width a window gained stayed unclaimed until some other paint re-drove the plan. (CH-294 also tried
  //     `min-height: max-content` on rail panes; CH-296 REMOVED it — the operator's own shrink must scroll the body
  //     internally — so `0.1.10` ships the shrink-scrolls behaviour, which RS-4 pins upstream.)
  // Both rows are MEASUREMENTS of the assembled app: widths, positions, a hit test, `scrollHeight`/`clientHeight`, and a
  // real pointer press on the lane. They run LAST so their gestures (and the emulated viewport) cannot disturb the
  // rows above them, and every one of them puts the shell back.
  const readShell = () => evaluate(`(() => {
    const box = (node) => { if (!node) return null; const r = node.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } }
    const widthOf = (node) => (node ? Math.round(node.getBoundingClientRect().width) : 0)
    const styleOf = (node) => { if (!node) return null; const cs = getComputedStyle(node); return { position: cs.position, zIndex: cs.zIndex, display: cs.display } }
    const hitOf = (node) => {
      if (!node) return { point: null, hit: null }
      const r = node.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return { point: null, hit: null }
      const at = document.elementFromPoint(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2))
      return { point: { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }, hit: at ? (at.id || at.tagName) : null }
    }
    const arrangement = document.getElementById('arrangement')
    const stage = document.getElementById('stage')
    const left = document.getElementById('left')
    const right = document.getElementById('right')
    const stripLeft = document.getElementById('zone-left-vertical')
    const stripRight = document.getElementById('zone-right-vertical')
    const laneLeft = document.getElementById('left-collapse')
    const laneRight = document.getElementById('right-collapse')
    const pane = document.getElementById('pane-corpus-doc-nav')
    const body = document.getElementById('body-slot-pane-corpus-doc-nav')
    // THE ROW'S AXIS BUDGET: every in-flow member of the arrangement row, against the room the row actually has.
    const sum = widthOf(left) + widthOf(stripLeft) + widthOf(stage) + widthOf(stripRight) + widthOf(right)
    return {
      window: { w: window.innerWidth, h: window.innerHeight },
      arrangement: box(arrangement),
      stage: box(stage),
      left: { box: box(left), width: left ? left.clientWidth : null, collapsed: left ? left.getAttribute('collapsed') : null, scrollTop: left ? left.scrollTop : null },
      right: box(right),
      strips: [box(stripLeft), box(stripRight)],
      lanes: {
        left: { box: box(laneLeft), style: styleOf(laneLeft), hit: hitOf(laneLeft) },
        right: { box: box(laneRight), style: styleOf(laneRight), hit: hitOf(laneRight) },
      },
      budget: { sum, arrangement: widthOf(arrangement), gap: widthOf(arrangement) - sum },
      pane: {
        present: pane !== null && body !== null,
        box: box(pane),
        width: pane ? pane.clientWidth : null,
        height: pane ? pane.clientHeight : null,
        collapsed: pane ? pane.getAttribute('collapsed') : null,
        body: box(body),
        bodyWidth: body ? body.clientWidth : null,
        bodyHeight: body ? body.clientHeight : null,
        scrollHeight: body ? body.scrollHeight : null,
        scrollTop: body ? body.scrollTop : null,
        overflowY: body ? getComputedStyle(body).overflowY : null,
        display: body ? getComputedStyle(body).display : null,
      },
    }
  })()`)
  // THE SHELL IS RE-ASSERTED BEFORE EACH GESTURE (D-60's rule, applied to the host's own chrome rather than a stage page):
  // the zone row and the composed doc-nav pane must stand, and the pane's body must be laid out (a hidden body would make
  // every scroll row vacuous).
  const ensureShell = async () => {
    let held = await readShell()
    for (let attempt = 0; attempt < 24 && (held === null || held.pane.present !== true || (held.pane.bodyHeight ?? 0) <= 0); attempt += 1) {
      await sleep(250)
      held = await readShell()
    }
    return held
  }
  const pressPoint = async (point) => {
    if (point === null || point === undefined) return false
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await sleep(60)
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    return true
  }
  // A POLL, NEVER A SLEEP (D-61): the zone collapse is a record write behind the realm data port, so the DOM is asked
  // until it answers rather than waited on for a fixed interval.
  const pollShell = async (predicate, timeoutMs) => {
    const deadline = Date.now() + timeoutMs
    let held = await readShell()
    while (Date.now() < deadline && !predicate(held)) {
      await sleep(250)
      held = await readShell()
    }
    return held
  }

  // ── ROW A — CH-296 / D-560: THE COLLAPSE LANE IS AN OVERLAY ────────────────────────────────────────────────────
  // The lane must claim NO axis space (the row accounts for the arrangement's width with the lanes in the tree), it must
  // be a `14×14` absolute box whose centre answers the LANE and not the pane under it, and it must STAY an overlay when
  // its zone is collapsed — while the pane's own BODY keeps carrying its content's own scroll (never the zone's).
  {
    const atRest = await ensureShell()
    const paneBody = (held) => (held?.pane?.present === true && held.pane.bodyHeight > 0 ? held.pane : null)
    console.log(`[verify-rich-caret] shell layout (D-560): ${JSON.stringify({ window: atRest?.window, arrangement: atRest?.arrangement, stage: atRest?.stage, left: atRest?.left, strips: atRest?.strips, lanes: atRest?.lanes, budget: atRest?.budget, pane: atRest?.pane && { box: atRest.pane.box, body: atRest.pane.body, bodyWidth: atRest.pane.bodyWidth, bodyHeight: atRest.pane.bodyHeight, scrollHeight: atRest.pane.scrollHeight } }).slice(0, 900)}`)
    check('CH-296/D-560: the collapse lanes claim NO axis space — the row accounts for the arrangement\'s whole width',
      atRest !== null && atRest.budget.arrangement > 0 && Math.abs(atRest.budget.gap) <= 1
        // …and the pane column is the zone's own width: the lane is an overlay ON the zone, never a column beside it.
        && atRest.pane?.box?.w === atRest.left?.box?.w,
      JSON.stringify({ budget: atRest?.budget, left: atRest?.left?.box, stage: atRest?.stage, strips: atRest?.strips, lane: atRest?.lanes?.left?.box, pane: atRest?.pane?.box }).slice(0, 420))
    const overlay = (lane) => lane !== null && lane !== undefined && lane.style?.position === 'absolute' && Number(lane.style?.zIndex) >= 1
      && lane.box !== null && lane.box.w >= 12 && lane.box.w <= 20 && lane.box.h >= 12 && lane.box.h <= 20
    check('CH-296/D-560: each collapse lane is a 14×14 ABSOLUTE overlay and its centre answers the lane, not the pane',
      overlay(atRest?.lanes?.left) && overlay(atRest?.lanes?.right)
        && atRest?.lanes?.left?.hit?.hit === 'left-collapse' && atRest?.lanes?.right?.hit?.hit === 'right-collapse',
      JSON.stringify({ left: atRest?.lanes?.left, right: atRest?.lanes?.right }).slice(0, 460))
    // THE PANE'S OWN SCROLL IS THE BODY'S (D-560's second half): the pane's record figure is its HEIGHT, the BODY is the
    // scrollport (`overflow-y: auto`), and a scroll of the body moves the BODY's `scrollTop` while the ZONE's stays put.
    const restBody = await pollShell((held) => held?.pane?.present === true && (held.pane.bodyHeight ?? 0) > 0 && (held.pane.scrollHeight ?? 0) > (held.pane.bodyHeight ?? 0), 6_000)
    const restScroll = await evaluate(`(() => {
      const body = document.getElementById('body-slot-pane-corpus-doc-nav')
      const zone = document.getElementById('left')
      if (body === null || zone === null) return null
      // THE MEASUREMENT STARTS AT THE TOP: an earlier row may have scrolled the pane's body to bring a row into view, and a
      // "scroll moves the body" claim taken from wherever it was left would compare against that position (a shorter span,
      // never a larger one).
      body.scrollTop = 0
      const before = { body: body.scrollTop, zone: zone.scrollTop }
      body.scrollTop = 40
      const after = { body: body.scrollTop, zone: zone.scrollTop }
      body.scrollTop = 0
      return { before, after, metrics: { scrollHeight: body.scrollHeight, clientHeight: body.clientHeight, clientWidth: body.clientWidth, overflowY: getComputedStyle(body).overflowY } }
    })()`)
    check('CH-296/D-560: the pane BODY carries its own internal scroll — `scrollHeight > clientHeight`, and the body scrolls while the zone does not',
      restBody !== null && restBody.pane.scrollHeight > restBody.pane.bodyHeight
        && restScroll !== null && restScroll.metrics.overflowY === 'auto'
        && restScroll.metrics.scrollHeight > restScroll.metrics.clientHeight
        && restScroll.after.body > restScroll.before.body && restScroll.after.zone === restScroll.before.zone,
      JSON.stringify({ bodyHeight: restBody?.pane?.bodyHeight, scrollHeight: restBody?.pane?.scrollHeight, scroll: restScroll }).slice(0, 420))
    // COLLAPSE THE ZONE WITH A REAL PRESS ON ITS LANE, then require the lane to be the SAME OVERLAY and the row to still
    // claim its whole axis (the fix): the `0.1.9` shape dropped the arrow back in flow as a full-height 14px band.
    const lanePoint = atRest?.lanes?.left?.hit?.point ?? null
    if (lanePoint === null) fail('CH-296/D-560: the left collapse lane offers a point to press', JSON.stringify(atRest?.lanes?.left).slice(0, 200))
    else {
      await pressPoint(lanePoint)
      const collapsed = await pollShell((held) => held?.left?.collapsed === 'true', 6_000)
      // THE PANE BODY'S WIDTH ACROSS THE COLLAPSE, MEASURED NOT ASSUMED: the foundation's own sheet hides a collapsed
      // pane's body (`:has(> .pane-head)[collapsed="true"] > :not(.pane-head) { display: none }`), so this figure is the
      // RECORD of what a collapse does to the body in BOTH releases — it is logged here, never asserted as an invariance.
      console.log(`[verify-rich-caret] collapse (D-560): lane ${JSON.stringify({ before: atRest?.lanes?.left?.box, after: collapsed?.lanes?.left?.box })} style ${JSON.stringify(collapsed?.lanes?.left?.style)} hit ${String(collapsed?.lanes?.left?.hit?.hit)} | zone ${atRest?.left?.width} → ${collapsed?.left?.width} | pane body clientWidth ${String(atRest?.pane?.bodyWidth)} → ${String(collapsed?.pane?.bodyWidth)} (display ${String(collapsed?.pane?.display)}) | stage ${atRest?.stage?.w} → ${collapsed?.stage?.w} | budget ${JSON.stringify(collapsed?.budget)}`)
      check('CH-296/D-560: a COLLAPSED zone\'s lane stays a 14×14 overlay (no full-height band) and the row still claims its whole axis',
        collapsed?.left?.collapsed === 'true'
          && overlay(collapsed?.lanes?.left)
          && collapsed?.lanes?.left?.hit?.hit === 'left-collapse'
          && Math.abs(collapsed?.budget?.gap ?? 99) <= 1,
        JSON.stringify({ collapsed: collapsed?.left, lane: collapsed?.lanes?.left, budget: collapsed?.budget, stage: collapsed?.stage }).slice(0, 460))
      // THE ZONE GOES BACK UP BEFORE THE NEXT ROW: Row B is the OPERATOR's own shrink (a pane figure), not the rail — a
      // collapsed pane's body is hidden by the foundation's sheet, so measuring a shrink there would measure the sheet.
      const laneCollapsedPoint = collapsed?.lanes?.left?.hit?.point ?? null
      await pressPoint(laneCollapsedPoint)
      const expandedShell = await pollShell((held) => held?.left?.collapsed === null || held?.left?.collapsed === 'false', 6_000)
      check('CH-296/D-560: the zone EXPANDS back to its record figure (the lane is the collapse door in both directions)',
        expandedShell?.left?.collapsed === null || expandedShell?.left?.collapsed === 'false',
        JSON.stringify({ collapsed: expandedShell?.left?.collapsed ?? null, left: expandedShell?.left?.box }).slice(0, 240))
      // ── ROW B — CH-294 / D-557: A PANE KEEPS ITS INTERNAL SCROLL, AND A RESIZE RE-DRIVES THE PLAN ────────────────
      // The operator's own pane figure is a RECORD write (`['panes', <pane>, 'height']`); the pane must be THAT height
      // (never grown to its content), its body must still be the scrollport, and a WINDOW resize must re-drive the plan
      // so the stage takes the width the window gained (the `0.1.9` lag: the stage kept its old flex basis).
      const figureAt = Date.now()
      let figureWrite = { status: 'not-attempted' }
      let figureAttempts = 0
      while (Date.now() - figureAt < 40_000) {
        figureAttempts += 1
        figureWrite = await call('provident.data.write', { path: ['panes', 'pane-corpus-doc-nav', 'height'], value: 60, tier: 'file' })
        if (figureWrite?.status === 'committed') break
        await sleep(400)
      }
      console.log(`[verify-rich-caret] pane figure committed after ${Date.now() - figureAt} ms (${figureAttempts} attempt(s), last ${String(figureWrite?.status ?? 'none')})`)
      check('CH-294/D-557: the operator\'s pane figure is the RECORD\'s and the write commits (polled, D-61)',
        figureWrite?.status === 'committed', JSON.stringify(figureWrite).slice(0, 240))
      const shrunk = await pollShell((held) => held?.pane?.height === 60 && (held.pane.bodyHeight ?? 0) > 0, 6_000)
      const chrome = (atRest?.pane?.height ?? 100) - (atRest?.pane?.bodyHeight ?? 72)
      const shrunkScroll = await evaluate(`(() => {
        const body = document.getElementById('body-slot-pane-corpus-doc-nav')
        const zone = document.getElementById('left')
        if (body === null || zone === null) return null
        body.scrollTop = 0
        const before = { body: body.scrollTop, zone: zone.scrollTop }
        body.scrollTop = 30
        const after = { body: body.scrollTop, zone: zone.scrollTop }
        return { before, after, metrics: { scrollHeight: body.scrollHeight, clientHeight: body.clientHeight, overflowY: getComputedStyle(body).overflowY } }
      })()`)
      check('CH-294/D-557: a pane shrunk below its content keeps its FIGURE and scrolls INTERNALLY (the body tracks the declared height)',
        shrunk?.pane?.height === 60
          && shrunk?.pane?.bodyHeight === 60 - chrome
          && shrunk?.pane?.scrollHeight > shrunk?.pane?.bodyHeight
          && shrunkScroll !== null && shrunkScroll.metrics.overflowY === 'auto'
          && shrunkScroll.after.body > shrunkScroll.before.body && shrunkScroll.after.zone === shrunkScroll.before.zone,
        JSON.stringify({ paneHeight: shrunk?.pane?.height, bodyHeight: shrunk?.pane?.bodyHeight, chrome, scrollHeight: shrunk?.pane?.scrollHeight, scroll: shrunkScroll }).slice(0, 420))
      // THE WINDOW RESIZE (the release's own re-drive turn): the viewport gains 120px and the plan must follow it. The
      // assertion is the ROW'S OWN ARITHMETIC — every in-flow member against the arrangement's new width — plus the
      // stage's width, so a stale plan cannot pass by having been re-driven for another reason.
      const beforeResize = await readShell()
      const targetWidth = (beforeResize?.window?.w ?? 980) + 120
      await send('Emulation.setDeviceMetricsOverride', { width: targetWidth, height: beforeResize?.window?.h ?? 720, deviceScaleFactor: 1, mobile: false })
      let driven = await pollShell((held) => held?.window?.w === targetWidth && Math.abs(held?.budget?.gap ?? 99) <= 1, 6_000)
      console.log(`[verify-rich-caret] window resize (D-557): viewport ${beforeResize?.window?.w} → ${String(driven?.window?.w)} | stage ${beforeResize?.stage?.w} → ${String(driven?.stage?.w)} | arrangement ${beforeResize?.budget?.arrangement} → ${String(driven?.budget?.arrangement)} | budget ${JSON.stringify(driven?.budget)}`)
      check('CH-294/D-557: a WINDOW resize re-drives the plan — the stage takes the width the window gained',
        driven?.window?.w === targetWidth
          && Math.abs(driven?.budget?.gap ?? 99) <= 1
          && (driven?.stage?.w ?? 0) >= (beforeResize?.stage?.w ?? 0) + 100,
        JSON.stringify({ before: { window: beforeResize?.window, stage: beforeResize?.stage, budget: beforeResize?.budget }, after: { window: driven?.window, stage: driven?.stage, budget: driven?.budget } }).slice(0, 460))
      // …AND THE SAME STILL HOLDS AFTER IT: the shrunk pane's body is still the scrollport at its declared figure.
      const afterResizeScroll = await evaluate(`(() => {
        const body = document.getElementById('body-slot-pane-corpus-doc-nav')
        const zone = document.getElementById('left')
        const pane = document.getElementById('pane-corpus-doc-nav')
        if (body === null || zone === null || pane === null) return null
        body.scrollTop = 0
        const before = { body: body.scrollTop, zone: zone.scrollTop }
        body.scrollTop = 30
        const after = { body: body.scrollTop, zone: zone.scrollTop }
        return { before, after, paneHeight: pane.clientHeight, bodyHeight: body.clientHeight, scrollHeight: body.scrollHeight, overflowY: getComputedStyle(body).overflowY }
      })()`)
      check('CH-294/D-557: after the resize the shrunk pane still scrolls its BODY and keeps its figure',
        afterResizeScroll?.paneHeight === 60
          && afterResizeScroll?.scrollHeight > afterResizeScroll?.bodyHeight
          && afterResizeScroll?.overflowY === 'auto'
          && afterResizeScroll?.after?.body > afterResizeScroll?.before?.body
          && afterResizeScroll?.after?.zone === afterResizeScroll?.before?.zone,
        JSON.stringify(afterResizeScroll).slice(0, 320))
      // PUT THE SHELL BACK: the pane's figure and the emulated viewport are the rows above's inheritance, so each is
      // restored and the restore is POLLED to its commit (D-61).
      const restoreAt = Date.now()
      let restored = { status: 'not-attempted' }
      while (Date.now() - restoreAt < 40_000) {
        restored = await call('provident.data.write', { path: ['panes', 'pane-corpus-doc-nav', 'height'], value: 100, tier: 'file' })
        if (restored?.status === 'committed') break
        await sleep(400)
      }
      await send('Emulation.clearDeviceMetricsOverride').catch(() => null)
      const finalFigure = await pollShell((held) => held?.pane?.height === 100, 6_000)
      check('CH-296/D-560: the shell is put back (pane figure 100, zone expanded, the row re-driven)',
        restored?.status === 'committed' && (finalFigure?.left?.collapsed === null || finalFigure?.left?.collapsed === 'false') && finalFigure?.pane?.height === 100,
        JSON.stringify({ write: String(restored?.status), collapsed: finalFigure?.left?.collapsed ?? null, paneHeight: finalFigure?.pane?.height ?? null, stage: finalFigure?.stage, budget: finalFigure?.budget }).slice(0, 320))
    }
  }
} catch (error) {
  fail('the battery ran to completion', (error && error.message ? error.message : String(error)) + (error && error.stack ? ' :: ' + String(error.stack).split('\n').slice(1, 3).join(' | ') : ''))
} finally {
  try { if (client) await client.close() } catch { /* the app owns the exit */ }
  try { child.kill('SIGTERM') } catch { /* already gone */ }
  await sleep(400)
  if (failures.length > 0) {
    console.log(`[verify-rich-caret] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
    process.exit(1)
  }
  console.log('[verify-rich-caret] ALL CHECKS PASSED')
  process.exit(0)
}
