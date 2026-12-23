// scripts/verify-editor-defects-unit.mjs — UNIT 0's leg: the three HOST defect fixes the markdown editor owes
// (`app/DEFECTS.md` D-128, D-117, D-127), plus the limbs the ROUND-2 ADVERSARIAL REVIEW proved round 1 could not see
// (`archive/reviews/2026-12-23-unit0-defect-fixes-adversarial.md`, `U0-1..U0-8`). Round 1 was authored BEFORE any byte of
// `modules/provident-editor-markdown/index.ts` changed (a red-first leg); round 2 was authored against the implementation
// the review found wrong in two ways, and its twelve red rows are that review's findings made falsifiable.
//
// LAYER (RCA-12): **ENVELOPE-CLASS**. Every row drives ONE HALF of the BUILT artifact
// (`dist/modules/provident-editor-markdown.json` — the file `npm run modules` writes and `npm run deploy` copies into
// `runtime/modules/`) as a function source through `new Function(...)`, against a fake `ctx` and (where a half touches
// the DOM) a fake `document`/`window`/`NodeFilter` built in THIS file. It therefore proves the AUTHORED BYTES: the
// record/answer arithmetic, the paint call, the log line, the emitted payload. It proves NOTHING about the assembled
// app — no renderer, no layout, no CSS, no real selection, no browser `execCommand` insertion, no undo stack. Those
// are the live rows' (`MDL-IT-9`, `MDL-IT-15`) business, not this leg's.
//
// WHICH HALF EACH ROW DRIVES is in the row id and in every row's printed text:
//   · `entry`  — the module's MAIN half (the tools `editor_set`/`editor_read`): D-128's tool door, the tool door of the
//                 blank matrix.
//   · `client` — the module's CLIENT half (the stage's `editor-set` route, the `editor-md-read`/`editor-md-set` actions,
//                 the mirror, the `editor-changed` emit and the `keydown` chord): D-128's event door, D-117, D-127, the
//                 marker-blind predicate and the other three doors.
//
// THE SUBJECTS
//   D-128  `var surfaces = {}` in both halves: `documentId:'__proto__'` writes through the `__proto__` accessor and
//          replaces the map's prototype, so a later lookup can answer an INHERITED value instead of the record.
//          The reachable, door-observable form (measured on the pre-fix bytes): the answer for a poisoned id carries
//          `text`/`caret`/`scroll`/`dirty` as `undefined` members. NOTE the reachable SET is narrower than D-128's
//          reproduction claims — `MDL-UT-27/e2` is the finding: a genuinely fresh id (`'never-set'`) already reads
//          through an own-property miss, so only ids that COLLIDE with a member name of the poisoned record (`text`,
//          `caret`, `scroll`, `dirty`) and the `Object.prototype` names (`constructor`, `toString`, …) reach the
//          inherited value. The rows use the ids that actually reach it.
//   D-117  the markdown arm's blank guard answers `{status:'unchanged'}` and paints nothing, where the html arm refuses
//          BY NAME and repaints the standing model. Rows assert the refusal, the repaint, and the log line — and (round 2)
//          that the guard is MARKER-BLIND and that it is the RENDERED door's alone (DR-15's door matrix).
//   D-127  `bindShortcuts` discards `document.execCommand`'s return and hands the PRE-command caret offset to
//          `apply`/`paintNow`, so (a) a `false` return is indistinguishable from success and (b) after a successful
//          bold/italic the model caret sits outside the run it just created. Rows drive the chord through the listener
//          the module actually installs on the painted node — including (round 2) prior markup, a toggle-off, a
//          collapsed-after-command selection, and a throwing command.
//   U0-6   the artifact's FRESHNESS is a row: a leg that certifies bytes older than the fix is a green on the wrong
//          authority. The one SKIP is the absent deployed copy (a clean checkout), never a pass.
//
// ROW DISCIPLINE. Every row is a positive observation of a public seam (a tool answer, an action answer, an emitted
// payload, the fake node's html, a captured `ctx.log` line); no row asserts on an absent observation, and no row reads
// the module's closure (`surfaces` and `blankDomRead` are unreachable — `BAT-N17`). A row passes only when its assertion
// holds; the verdict (`FAILED: N check(s)`, the vocabulary `battery-run.mjs:28-29` expects) and the exit code both follow
// it. A SKIP is neither a pass nor a fail and never enters the verdict.
//
// THE ARTIFACT IS BUILT FIRST. Run `npm run modules` before this leg; its freshness is asserted as a ROW
// (`MDL-U0-6/a`), and the deployed copy beside it as `MDL-U0-6/b` (a SKIP when no deploy has run), so a stale measurement
// fails here rather than certifying old bytes.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { MODULES_OUT, ROOT, RUNTIME, exitWithVerdict } from './lib.mjs'

const failures = []
function check(id, ok, detail) {
  if (ok === true) console.log(`  PASS  ${id}`)
  else {
    failures.push(id)
    console.log(`  FAIL  ${id}${detail === undefined ? '' : ` — ${detail}`}`)
  }
}
/** A SKIP is NEITHER a pass nor a fail: it says a limb had no subject in THIS checkout (the only one is the absent
 *  deployed copy, which is a clean-checkout state, not a defect). It never enters `failures`. */
function skip(id, detail) {
  console.log(`  SKIP  ${id}${detail === undefined ? '' : ` — ${detail}`}`)
}
const short = (value, size = 300) => JSON.stringify(value === undefined ? '<undefined>' : value).slice(0, size)

// ---- THE ARTIFACT (and the staleness note) ---------------------------------------------------------------------------
const ARTIFACT = join(MODULES_OUT, 'provident-editor-markdown.json')
const SOURCE = join(ROOT, 'modules', 'provident-editor-markdown', 'index.ts')
let artifactText
try {
  artifactText = readFileSync(ARTIFACT, 'utf8')
} catch (error) {
  console.error(`[verify-editor-defects-unit] cannot read the BUILT artifact ${ARTIFACT} — run "npm run modules" first (${String(error?.message ?? error)})`)
  process.exit(1)
}
let artifact
try {
  artifact = JSON.parse(artifactText)
} catch (error) {
  console.error(`[verify-editor-defects-unit] the artifact is not JSON (${String(error?.message ?? error)})`)
  process.exit(1)
}
for (const half of ['entry', 'client']) {
  if (typeof artifact[half] !== 'string' || artifact[half] === '') {
    console.error(`[verify-editor-defects-unit] the artifact carries no \`${half}\` half — the leg has nothing to drive`)
    process.exit(1)
  }
}
console.log(`[verify-editor-defects-unit] artifact: ${ARTIFACT} (${artifactText.length} bytes, built ${new Date(statSync(ARTIFACT).mtimeMs).toISOString()})`)
// **THE ARTIFACT'S FRESHNESS IS A ROW, NOT AN ADVISORY LINE** (`U0-6`): a leg that certifies bytes older than the fix is
// the D-61 shape (a plausible green on the wrong authority). The in-repo precedent says a stale build "fails here first"
// (`verify-boot-open-unit.mjs:24-25,38-42`); this leg measures `dist/modules` (what `npm run modules` writes) and checks
// the deployed copy beside it instead of measuring the deploy — a clean checkout may hold no deploy at all.
check('MDL-U0-6/a (harness): the measured artifact is NOT older than the module source — a stale build fails here first',
  statSync(ARTIFACT).mtimeMs >= statSync(SOURCE).mtimeMs,
  `artifact ${new Date(statSync(ARTIFACT).mtimeMs).toISOString()} < source ${new Date(statSync(SOURCE).mtimeMs).toISOString()} — run "npm run modules" before this leg`)
const deployed = join(RUNTIME, 'modules', 'provident-editor-markdown.json')
if (existsSync(deployed)) {
  check('MDL-U0-6/b (harness): the deployed copy is byte-identical to the measured artifact (a stale deploy fails here)',
    readFileSync(deployed, 'utf8') === artifactText,
    `${deployed} DIFFERS from ${ARTIFACT} — run "npm run deploy" (the app would load other bytes than the rows measured)`)
} else {
  skip('MDL-U0-6/b (harness): the deployed copy is byte-identical to the measured artifact', `${deployed} is absent — no deploy has run in this checkout, so there is no deployed copy to compare (the leg measured the build output)`)
}
console.log('[verify-editor-defects-unit] LAYER: envelope-class (RCA-12) — artifact halves under fake hosts; never the assembled app')

const half = (which) => new Function(`"use strict"; return (${artifact[which]});`)()

// ---- THE RECORD SHAPE: `answerOf` advertises {text, caret, scroll, dirty}; a poisoned surface answers some/all of
// them as `undefined` members (the object literally HAS the key; `JSON.stringify` hides it, so the check is typed).
const RECORD_MEMBERS = [['text', 'string'], ['caret', 'number'], ['scroll', 'number'], ['dirty', 'boolean']]
const EMPTY_RECORD = { text: '', caret: 0, scroll: 0, dirty: false }
function recordProblems(answer) {
  if (answer === null || typeof answer !== 'object') return ['the answer is not an object']
  const problems = []
  for (const [member, type] of RECORD_MEMBERS) {
    if (!(member in answer)) problems.push(`'${member}' is absent`)
    else if (typeof answer[member] !== type) problems.push(`'${member}' is ${typeof answer[member]} (${short(answer[member], 40)}), not ${type}`)
  }
  return problems
}
const isEmptyRecord = (answer) => recordProblems(answer).length === 0
  && RECORD_MEMBERS.every(([member]) => answer[member] === EMPTY_RECORD[member])

// ---- THE ENTRY HALF'S FAKE ctx: the two tools, the bus, the log sink. Nothing private is touched. -------------------
function entryHarness() {
  const tools = new Map()
  const listeners = new Map()
  const logs = []
  const emissions = []
  half('entry')({
    tool(name, fn) { tools.set(String(name), fn) },
    action(name, fn) { tools.set(`action:${String(name)}`, fn) },
    log(subsystem, message) { logs.push(String(message)) },
    events: {
      on(name, fn) {
        const key = String(name)
        if (!listeners.has(key)) listeners.set(key, [])
        listeners.get(key).push(fn)
      },
      emit(name, data, meta) { emissions.push({ name: String(name), data, meta }) },
    },
  })
  return {
    logs,
    emissions,
    logMark: logs.length,
    call(name, args) {
      const fn = tools.get(String(name))
      if (typeof fn !== 'function') throw new Error(`the entry half registered no tool '${name}' (registered: ${[...tools.keys()].join(', ')})`)
      return fn(args)
    },
    deliver(name, data) {
      for (const fn of listeners.get(String(name)) ?? []) fn({ name: String(name), data })
    },
  }
}

// ---- THE FAKE DOM: only the members these halves touch. EVERY member is listed in the `[shim]` block below so a
// reviewer can judge what a row does and does not model. The walker/range pair is a character-offset model over the
// node's own TEXT (tags contribute no characters) — the offset space `richCaretOffset`/`richSelectionEnd`/`setRichCaret`
// count in — and NOT a Node/Range identity model.
const decodeText = (html) => String(html)
  .replace(/<[^>]*>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&amp;/g, '&')

function createDom({ innerHTML = '' } = {}) {
  const recorded = { exec: [], focusCalls: 0, caretAdds: [], timers: [], onExec: () => false }
  /** The text runs of the node's CURRENT innerHTML, with their document offsets: the shim's whole text model. */
  const runs = () => {
    const rows = []
    let base = 0
    const scanner = /<[^>]*>|([^<]+)/g
    let match
    const source = String(node.innerHTML)
    while ((match = scanner.exec(source)) !== null) {
      if (match[1] === undefined) continue
      const text = decodeText(match[1])
      if (text === '') continue
      rows.push({ base, text })
      base += text.length
    }
    return rows
  }
  const node = {
    innerHTML,
    scrollTop: 0,
    value: '',
    selectionStart: 0,
    selectionEnd: 0,
    __mdShortcuts: false,
    listeners: {},
    addEventListener(name, fn) {
      const key = String(name)
      if (!Array.isArray(this.listeners[key])) this.listeners[key] = []
      this.listeners[key].push(fn)
    },
    contains() { return true },
    focus() { recorded.focusCalls += 1 },
    get textContent() { return decodeText(this.innerHTML) },
  }
  const makeRange = () => {
    const range = {
      container: null,
      startContainer: null,
      endContainer: null,
      startOffset: 0,
      endOffset: 0,
      offset: null,
      selectNodeContents(target) { range.container = target },
      setEnd(container, offset) { range.endContainer = container; range.endOffset = offset },
      setStart(container, offset) {
        range.startContainer = container
        range.startOffset = offset
        range.offset = (typeof container.base === 'number' ? container.base : 0) + offset
        recorded.caretAdds.push(range.offset)
      },
      collapse() { /* the end-of-contents fallback records no offset — "clamped to the end" */ },
      toString() {
        const text = range.container === node ? decodeText(node.innerHTML) : String(range.container?.text ?? '')
        return text.slice(0, range.endOffset)
      },
    }
    return range
  }
  const selection = {
    rangeCount: 0,
    ranges: [],
    getRangeAt() { return this.ranges[0] ?? null },
    removeAllRanges() { this.ranges = [] },
    addRange(range) { this.ranges.push(range) },
  }
  const document = {
    activeElement: null,
    getElementById(id) { return String(id) === 'editor-md-surface' ? node : null },
    querySelector() { return null },
    createRange: makeRange,
    createTreeWalker() {
      const rows = runs()
      let index = -1
      return {
        nextNode() {
          index += 1
          if (index >= rows.length) return null
          return { base: rows[index].base, text: rows[index].text, length: rows[index].text.length }
        },
      }
    },
    execCommand(name, ui, value) {
      recorded.exec.push({ name: String(name), ui, value })
      return recorded.onExec(String(name))
    },
  }
  return { recorded, node, selection, document, window: { getSelection: () => selection } }
}

/** Install the fake browser globals for ONE scenario and restore them after it. The module's `setTimeout` retries are
 *  RECORDED and never run, so a paint retry cannot leak across a row. */
function withDom(options, body) {
  const saved = {
    document: globalThis.document,
    window: globalThis.window,
    NodeFilter: globalThis.NodeFilter,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  }
  const dom = createDom(options)
  globalThis.document = dom.document
  globalThis.window = dom.window
  globalThis.NodeFilter = { SHOW_TEXT: 4 }
  globalThis.setTimeout = (_fn, ms) => { dom.recorded.timers.push(ms); return dom.recorded.timers.length }
  globalThis.clearTimeout = () => {}
  try {
    return body(dom)
  } finally {
    globalThis.document = saved.document
    globalThis.window = saved.window
    globalThis.NodeFilter = saved.NodeFilter
    globalThis.setTimeout = saved.setTimeout
    globalThis.clearTimeout = saved.clearTimeout
  }
}

// ---- THE CLIENT HALF'S FAKE ctx: the bus, the three actions, the log sink. ------------------------------------------
const STAGE_SET = 'module:provident-stage.editor-set'
const OWN_CHANGED = 'module:provident-editor-markdown.editor-changed'
function clientHarness(dom) {
  const listeners = new Map()
  const actions = new Map()
  const logs = []
  const emissions = []
  half('client')({
    events: {
      on(name, fn) {
        const key = String(name)
        if (!listeners.has(key)) listeners.set(key, [])
        listeners.get(key).push(fn)
      },
      emit(name, data, meta) { emissions.push({ name: String(name), data, meta }) },
    },
    action(name, fn) { actions.set(String(name), fn) },
    log(subsystem, message) { logs.push(String(message)) },
  })
  return {
    dom,
    logs,
    emissions,
    logMark: logs.length,
    emitMark: 0,
    deliver(name, data) {
      for (const fn of listeners.get(String(name)) ?? []) fn({ name: String(name), data })
    },
    stageSet(data) { this.deliver(STAGE_SET, data) },
    action(name, context, value) {
      const fn = actions.get(String(name))
      if (typeof fn !== 'function') throw new Error(`the client half registered no action '${name}' (registered: ${[...actions.keys()].join(', ')})`)
      return fn(context ?? {}, value)
    },
    read() { return this.action('editor-md-read', {}) },
    // **THE EMIT IS COUNTED UNDER BOTH NAMES**: the module emits the BARE event name (`'editor-changed'`) and the host
    // qualifies it into `module:<name>.editor-changed` on the bus. The fake bus records what the module emitted, so the
    // filter accepts either spelling — a row must never find zero emits merely because the host is fake.
    changed() {
      return this.emissions.slice(this.emitMark)
        .filter((row) => row.name === 'editor-changed' || row.name === OWN_CHANGED)
        .map((row) => row.data)
    },
    chordLogs() { return this.logs.slice(this.logMark).filter((line) => /chord-noop/.test(line)) },
    /** Select [from, to) on the painted node, as a real browser would report it. */
    select(from, to) {
      const range = dom.document.createRange()
      range.startContainer = dom.node
      range.startOffset = from
      range.endContainer = dom.node
      range.endOffset = to
      range.container = dom.node
      dom.selection.rangeCount = 1
      dom.selection.ranges = [range]
    },
    /** Press the chord on the node the module itself installed its listener on (`bindShortcuts`). */
    pressChord(key) {
      const installed = dom.node.listeners.keydown ?? []
      if (installed.length === 0) throw new Error('the client half installed no keydown listener on the painted node — the chord is unreachable at this grain')
      let prevented = 0
      for (const fn of installed) fn({ ctrlKey: true, metaKey: false, key, preventDefault() { prevented += 1 } })
      return prevented
    },
  }
}

// ---- THE SHIM'S OWN DISCLOSURE (printed once, for a reviewer) --------------------------------------------------------
console.log('[verify-editor-defects-unit] [shim] the fake DOM provides, and only provides:')
console.log('  node: innerHTML (plain property), textContent (tags stripped, entities decoded), value, selectionStart/End, scrollTop,')
console.log('        focus(), contains() -> true, addEventListener() (so the module\'s OWN keydown listener is installed and pressable)')
console.log('  document: getElementById (answers the rendered node for [id="editor-md-surface"], null otherwise), querySelector -> null,')
console.log('            activeElement (null), createRange (character offsets over the node\'s text), createTreeWalker (the same runs),')
console.log('            execCommand (records the call; the SCENARIO decides its answer: `false`, `true` + whatever DOM and selection')
console.log('            the command leaves — including a COLLAPSED selection — or a THROW, which the module\'s own try/catch sees)')
console.log('  window: getSelection() -> one static selection whose range the scenario sets (start/end offsets on the node)')
console.log('  NodeFilter.SHOW_TEXT; setTimeout/clearTimeout are RECORDED and never run (a paint retry cannot leak across a row)')
console.log('  NOT MODELLED: layout/CSS, Node/Range identity, the browser\'s own execCommand semantics (the scenario injects both its')
console.log('  answer and its DOM/selection effect, so a row proves what the MODULE does with an answer, never what a browser would do),')
console.log('  the undo stack, any renderer, any host.')

// ══ D-128 — THE MAP CANNOT BE POISONED (`MDL-AV-9`, `MDL-UT-27`; the door-observable twin is `MDL-IT-15`) ════════════
// THE ROW SHAPE ACCEPTS BOTH FIXES D-128 ALLOWS (`Object.create(null)` for the map, or refusing the prototype key by
// name): a poisoned id must either be REFUSED or answer a WELL-FORMED record, and an id that was never set must answer
// the empty record. Today it does neither — the answer carries `undefined` members — which is the red.
{
  const h = entryHarness()

  // e1 — the door that takes its id FROM THE PAYLOAD (the agent's `editor_set`).
  const protoSet = h.call('editor_set', { documentId: '__proto__', text: 'x' })
  const refused = protoSet !== null && typeof protoSet === 'object' && protoSet.status === 'refused'
  check('MDL-UT-27/e1 (entry): editor_set({documentId:"__proto__"}) answers a well-formed record or refuses the key — never a record with undefined members',
    refused === true || recordProblems(protoSet).length === 0,
    `answer: ${short(protoSet)}${refused ? '' : `; problems: ${recordProblems(protoSet).join('; ')}`}`)

  // e2 — the id D-128's reproduction names. MEASURED: it ALREADY answers the empty record on today's bytes (an
  // own-property miss never reaches the poisoned prototype), so this row is GREEN BEFORE THE FIX. It is kept as the
  // honest control of that limb, and the run report records the discrepancy with D-128's reproduction.
  const neverSet = h.call('editor_read', { documentId: 'never-set' })
  check('MDL-UT-27/e2 (entry): after that write, a never-set id ("never-set") still answers the EMPTY record',
    isEmptyRecord(neverSet),
    `answer: ${short(neverSet)}${recordProblems(neverSet).length === 0 ? '' : `; problems: ${recordProblems(neverSet).join('; ')}`}`)

  // e3/e4 — `Object.prototype`'s own names answer as if they were documents (a function, not a record).
  for (const [id, row] of [['constructor', 'e3'], ['toString', 'e4']]) {
    const answer = h.call('editor_read', { documentId: id })
    check(`MDL-UT-27/${row} (entry): after that write, editor_read({documentId:"${id}"}) answers the EMPTY record, not an inherited value`,
      isEmptyRecord(answer),
      `answer: ${short(answer)}${recordProblems(answer).length === 0 ? '' : `; problems: ${recordProblems(answer).join('; ')}`}`)
  }

  // e5 — THE REACHABLE FORM OF "EVERY LATER UNKNOWN ID INHERITS": an id that COLLIDES with a member name of the poisoned
  // record reads the inherited VALUE (a string, not a record). This is the id the leak actually reaches on today's bytes.
  const collided = h.call('editor_read', { documentId: 'text' })
  check('MDL-UT-27/e5 (entry): an id that collides with a record member name ("text") answers the EMPTY record, not the poisoned value',
    isEmptyRecord(collided),
    `answer: ${short(collided)}${recordProblems(collided).length === 0 ? '' : `; problems: ${recordProblems(collided).join('; ')}`}`)

  // e6 — THE HONEST CONTROL: an ordinary id still round-trips through the same poisoned map.
  h.call('editor_set', { documentId: 'doc-live', text: 'hello' })
  const roundTrip = h.call('editor_read', { documentId: 'doc-live' })
  check('MDL-UT-27/e6 (entry): CONTROL — an ordinary id round-trips (text/caret/scroll/dirty) through the same map',
    recordProblems(roundTrip).length === 0 && roundTrip.text === 'hello' && roundTrip.caret === 0 && roundTrip.scroll === 0 && roundTrip.dirty === true,
    `answer: ${short(roundTrip)}`)

  // ---- the CLIENT half: its door is the stage's set plus the `editor-md-read` action (it has no id-addressed tool).
  for (const [id, row] of [['__proto__', 'c1'], ['constructor', 'c2'], ['toString', 'c3']]) {
    withDom({}, (dom) => {
      const c = clientHarness(dom)
      c.stageSet({ documentId: id, text: 'x' })
      const answer = c.read()
      check(`MDL-UT-27/${row} (client): a set under "${id}" through the stage route leaves a WELL-FORMED record for editor-md-read (all four members, right types)`,
        recordProblems(answer).length === 0,
        `answer: ${short(answer)}; problems: ${recordProblems(answer).join('; ')}`)
    })
  }
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-live', text: 'hello' })
    const answer = c.read()
    check('MDL-UT-27/c4 (client): CONTROL — an ordinary id round-trips (text/caret/scroll/dirty) and is painted',
      recordProblems(answer).length === 0 && answer.documentId === 'doc-live' && answer.text === 'hello'
        && answer.caret === 0 && answer.scroll === 0 && answer.dirty === true && dom.node.innerHTML === '<p>hello</p>',
      `answer: ${short(answer)}; node.innerHTML: ${short(dom.node.innerHTML)}`)
  })
}

// ══ D-117 — THE BLANK GUARD MUST REPAINT (`MDL-UT-13`'s repaint limb, `interface.md` P6) ════════════════════════════
// The scenario is the defect's own: a standing model, then the host is EMPTIED past the paint (an undo, or the page's
// own apply re-installing the authored empty node), then `editor-md-set` reads the blank html.
const BODY = 'secret-body'            // a distinctive body, so the redaction limb can look for it by name
const CANONICAL_BODY = `<p>${BODY}</p>`
{
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: BODY })
    const painted = dom.node.innerHTML
    dom.node.innerHTML = ''                        // the host was emptied after the paint (D-117's own sequence)
    c.emitMark = c.emissions.length
    const answer = c.action('editor-md-set', {}, '')
    const afterRefusal = c.read()
    const lines = c.logs.slice(c.logMark)

    // r1 — the refusal, BY NAME, with the record unchanged.
    check('MDL-UT-13/r1 (client): a blank html over a standing model is REFUSED ("blank-over-content") and the standing model survives',
      answer !== null && answer.status === 'refused' && answer.reason === 'blank-over-content' && afterRefusal.text === BODY,
      `answer: ${short(answer)}; model after: ${short(afterRefusal.text)}`)

    // r2 — THE DEFECT: the refusal must PUT THE STANDING MODEL BACK INTO THE NODE (the html arm's own fix shape).
    check('MDL-UT-13/r2 (client): the refusal REPAINTS the standing model into the node (innerHTML === renderMarkdown(model))',
      dom.node.innerHTML === CANONICAL_BODY,
      `node.innerHTML: ${short(dom.node.innerHTML)} (painted before the scenario: ${short(painted)})`)

    // r3 — the refusal is LOGGED by name (D-117's fix shape: "log the refusal AND repaint"), never with the body.
    check('MDL-UT-13/r3 (client): the refusal emits exactly one log line naming blank-over-content and the document, and NO line carries the body',
      lines.length === 1 && /blank-over-content/.test(String(lines[0])) && /doc-1/.test(String(lines[0]))
        && lines.every((line) => !String(line).includes(BODY)),
      `lines: ${short(lines)}`)
  })

  // r4 — CONTROL: a blank over an EMPTY standing document is not a loss, so it is not refused (the guard is about the
  // painter's artefact, not about emptying a document at large).
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-empty', text: '' })
    const answer = c.action('editor-md-set', {}, '')
    const model = c.read()
    check('MDL-UT-13/r4 (client): CONTROL — a blank over an EMPTY standing document is not refused and the model stays empty',
      answer !== null && answer.status !== 'refused' && model.text === '' && dom.node.innerHTML === '',
      `answer: ${short(answer)}; model: ${short(model.text)}; node: ${short(dom.node.innerHTML)}`)
  })

  // r5 — CONTROL: a non-blank html still applies and paints (a fix that refused or repainted unconditionally reds here).
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: BODY })
    const answer = c.action('editor-md-set', {}, '<p>next</p>')
    const model = c.read()
    check('MDL-UT-13/r5 (client): CONTROL — a non-blank html applies, the model becomes it, and the node is painted',
      answer !== null && answer.status === 'applied' && model.text === 'next' && dom.node.innerHTML === '<p>next</p>',
      `answer: ${short(answer)}; model: ${short(model.text)}; node: ${short(dom.node.innerHTML)}`)
  })
}

// ══ D-127 — THE CHORD MUST CONSUME execCommand'S RETURN AND RE-BASE THE CARET (`MDL-UT-24`, design §6.2) ═══════════
// The chord is driven through the listener `bindShortcuts` ACTUALLY INSTALLS on the painted node — the nearest
// reachable grain is the real listener, not a helper (the registration IS exercisable in node; no substitute was
// needed). The fake `execCommand` also performs the command's DOM effect (a `<b>`/`<i>` element around the selection),
// exactly as the browser would, because the module serializes the DOM afterwards.
const CHORD_MODEL = 'one two'         // "two" occupies 4..7; a selection over it ends at 7
{
  // a1/a2 — THE FALSE ARM: a named no-op. No serialize, no apply, no paint.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: CHORD_MODEL })
    dom.recorded.onExec = () => false                  // the command is unavailable: the browser says so
    c.select(4, 7)
    const painted = dom.node.innerHTML
    c.emitMark = c.emissions.length
    const prevented = c.pressChord('b')

    check('MDL-UT-24/a1 (client): execCommand -> false is a NAMED no-op: exactly one "chord-noop key=b" line, no body text',
      c.chordLogs().length === 1 && /^chord-noop key=b\b/.test(c.chordLogs()[0]) && !c.chordLogs()[0].includes(CHORD_MODEL),
      `execCommand calls: ${short(dom.recorded.exec)}; chord lines: ${short(c.chordLogs())}; preventDefault calls: ${prevented}`)

    const emits = c.changed()
    const model = c.read()
    check('MDL-UT-24/a2 (client): execCommand -> false performs NO apply and NO paint (no editor-changed, the caret unmoved, the node untouched)',
      emits.length === 0 && model.text === CHORD_MODEL && model.caret === 0 && dom.node.innerHTML === painted,
      `emits: ${short(emits)}; model: ${short({ text: model.text, caret: model.caret })}; node: ${short(dom.node.innerHTML)} (painted: ${short(painted)})`)
  })

  // a3/a4 — THE SUCCESS ARM: the caret handed to `apply` is re-based by the delimiter's MODEL width (+2 bold, +1 italic).
  for (const [key, tag, canonical, expectedCaret, expectedText, row] of [
    ['b', 'b', '<p>one <strong>two</strong></p>', 9, 'one **two**', 'a3'],
    ['i', 'i', '<p>one <em>two</em></p>', 8, 'one *two*', 'a4'],
  ]) {
    withDom({}, (dom) => {
      const c = clientHarness(dom)
      c.stageSet({ documentId: 'doc-1', text: CHORD_MODEL })
      dom.recorded.onExec = () => { dom.node.innerHTML = `one <${tag}>two</${tag}>`; return true }
      c.select(4, 7)
      c.emitMark = c.emissions.length
      c.pressChord(key)
      const emits = c.changed()
      check(`MDL-UT-24/${row} (client): execCommand -> true re-bases the caret past the inserted delimiter (key=${key}: after 7 + ${key === 'b' ? 2 : 1} = ${expectedCaret}) and the model carries the markup`,
        emits.length === 1 && emits[0].caret === expectedCaret && emits[0].text === expectedText && c.chordLogs().length === 0,
        `emits: ${short(emits.map((emit) => ({ text: emit.text, caret: emit.caret })))}; expected caret ${expectedCaret}, text ${short(expectedText)}; chord lines: ${short(c.chordLogs())}`)
      check(`MDL-UT-24/${row} (client): the successful chord repaints the CANONICAL form of the model it wrote`,
        dom.node.innerHTML === canonical,
        `node.innerHTML: ${short(dom.node.innerHTML)}; expected: ${short(canonical)}`)
    })
  }

  // a5 — CONTROL: a COLLAPSED selection adds no delimiter to the model, so the caret is re-based by +0 (the design's
  // third limb). It passes on today's bytes too: the control exists so a blanket "+2" cannot pass a3/a4.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: CHORD_MODEL })
    dom.recorded.onExec = () => true                    // succeeds, leaving the DOM as it was
    c.select(4, 4)
    c.emitMark = c.emissions.length
    c.pressChord('b')
    const emits = c.changed()
    check('MDL-UT-24/a5 (client): CONTROL — a collapsed selection re-bases by +0 (caret 4, no delimiter added to the model)',
      emits.length === 1 && emits[0].caret === 4 && emits[0].text === CHORD_MODEL,
      `emits: ${short(emits.map((emit) => ({ text: emit.text, caret: emit.caret })))}`)
  })
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// ROUND 2 — THE ADVERSARIAL REVIEW'S MISSING LIMBS (`archive/reviews/2026-12-23-unit0-defect-fixes-adversarial.md`,
// `U0-1..U0-8`). Round 1's rows ALL went green against a module the review found wrong in two ways (an inert marker
// predicate, a chord that re-bases in DOM space and reads collapsed-ness after the command) — that is the blindness this
// round closes. Same discipline: each row names its half, is envelope-class, and asserts one positive observation.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════

// ══ U0-1 — THE MARKER-BLIND PREDICATE (`MDL-UT-10`) AT ITS ONLY REACHABLE DOOR: the rendered read ═══════════════════════
// `unit-tests.md:70`: the line is TRIMMED first, then a run of 1–6 `#` plus zero-or-more spaces/tabs is stripped, then the
// line is trimmed again; empty ⇒ blank. A BLANK document has no data to lose, so a blank read over a marker-only or
// whitespace-only standing model APPLIES (a run is not a heading until text follows it — SPEC §11.2), while a blank read
// over a model holding real content is refused `blank-over-content` AND repaints that model (D-117, `interface.md` P6).
// The predicate itself lives in the closure (unreachable here — `BAT-N17`), so every row drives `editor-md-set`, the one
// door it governs (DR-15: the rendered door only), exactly as `verify-rich-caret.mjs:81-82`'s pattern drives a half.
const STANDING_TITLE = 'Title'
const CANONICAL_TITLE = '<p>Title</p>'
/** One rendered-door read: a standing model, the surface as the operator left it, and the action's answer. */
function renderedRead(fixture) {
  return withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: STANDING_TITLE })
    dom.node.innerHTML = fixture          // the surface AS THE OPERATOR LEFT IT: the read sees this html
    c.emitMark = c.emissions.length
    const answer = c.action('editor-md-set', {}, fixture)
    const model = c.read()
    return { answer, model, node: dom.node.innerHTML, emits: c.changed(), lines: c.logs.slice(c.logMark) }
  })
}
for (const [index, fixture] of ['# ', '<p>#</p>', '<p># </p>', '<p>##  </p>', '<p>######</p>'].entries()) {
  const row = `m${index + 1}`
  const held = renderedRead(fixture)
  check(`MDL-UT-10/${row} (client): a marker-only rendered read ${short(fixture)} over a standing model is REFUSED "blank-over-content" and the standing model is repainted`,
    held.answer !== null && held.answer.status === 'refused' && held.answer.reason === 'blank-over-content'
      && held.model.text === STANDING_TITLE && held.node === CANONICAL_TITLE,
    `answer: ${short(held.answer)}; model: ${short(held.model.text)}; node.innerHTML: ${short(held.node)}; lines: ${short(held.lines)}`)
}
for (const [row, fixture, expected] of [['m6', '<p>#Title</p>', '#Title'], ['m7', 'a # b', 'a # b']]) {
  const held = renderedRead(fixture)
  check(`MDL-UT-10/${row} (client): CONTROL — ${short(fixture)} is CONTENT (a run followed by text is a heading; "a # b" starts no line with a run) and still applies`,
    held.answer !== null && held.answer.status !== 'refused' && held.model.text === expected,
    `answer: ${short(held.answer)}; model: ${short(held.model.text)}; expected ${short(expected)}`)
}
{
  // **THE ONE PLACE THIS LEG DOES NOT FOLLOW THE UNIT-0 BRIEF, NAMED IN THE ROW ITSELF.** The brief listed `'#'` among the
  // controls that must NOT refuse ("a bare `#` with no space is content, §11.2"). The frozen predicate reads it as BLANK
  // (`MARKER_RUN = ^#{1,6}[ \t]*` — `design.md:53,67`; `MDL-UT-10` lists `'#'` among the blank lines; SPEC §11.2's own
  // bullet: "a document whose only content is a marker run is empty"), and a rendered door cannot tell it from `'# '`
  // anyway: both serialize to `'#'` (the serializer trims). The row asserts the FROZEN reading; the conflict is reported.
  const held = renderedRead('#')
  check('MDL-UT-10/m8 (client): FROZEN READING — a bare "#" is still a marker run, so the predicate reads it blank and the rendered door refuses it (the brief called it content; the design, MDL-UT-10 and §11.2 call it blank — CONFLICT REPORTED)',
    held.answer !== null && held.answer.status === 'refused' && held.answer.reason === 'blank-over-content'
      && held.model.text === STANDING_TITLE && held.node === CANONICAL_TITLE,
    `answer: ${short(held.answer)}; model: ${short(held.model.text)}; node.innerHTML: ${short(held.node)}`)
}

// ══ U0-7 — THE GUARD'S "BEFORE" ARM (`MDL-UT-13`): a BLANK standing model must ACCEPT the blank ════════════════════════
// The contract is `isBlankDocument(before.text) === false` (`design.md:105,114-123`), not `before.text !== ''`. A
// whitespace-only or marker-only standing model is BLANK, so the operator's clearing act loses nothing and must apply.
for (const [row, standing, note] of [
  ['r6a', '   ', 'whitespace only'],
  ['r6b', '# ', 'marker only — a run is not a heading until text follows it (SPEC §11.2)'],
]) {
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-blank', text: standing })
    const painted = dom.node.innerHTML
    const answer = c.action('editor-md-set', {}, '')
    const model = c.read()
    check(`MDL-UT-13/${row} (client): a blank rendered read over a BLANK standing model (${note}) is NOT refused — the model accepts the empty document`,
      answer !== null && answer.status !== 'refused' && model.text === '' && dom.node.innerHTML === '',
      `answer: ${short(answer)}; model: ${short(model.text)}; node.innerHTML: ${short(dom.node.innerHTML)} (standing ${short(standing)}, painted before the read: ${short(painted)})`)
  })
}

// ══ U0-5(b)(c)(d) + U0-8 — THE CHORD'S FOUR MISSING LIMBS (`MDL-UT-24`; review `U0-2`, `U0-3`, `U0-8`) ══════════════════
// Round 1's chord rows all used a plain model whose DOM text equals its model text, so a DOM offset WAS a model offset.
// These four make the two spaces diverge (prior markup), reverse the command's sign (toggle-off), collapse the selection
// after a success, and throw.
{
  // b1 — PRIOR MARKUP (U0-2): model `**one** two`, DOM text `one two`, the operator bolds `two`. The model becomes
  // `**one** **two**`; the caret that continues the new run is the MODEL end-of-run, 13 — a DOM offset (7) plus the new
  // delimiter (2) is 9, which lands between the two `*` of the opening delimiter. The delta must come from the model.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: '**one** two' })
    dom.recorded.onExec = () => { dom.node.innerHTML = '<p><strong>one</strong> <b>two</b></p>'; return true }
    c.select(4, 7)
    c.emitMark = c.emissions.length
    c.pressChord('b')
    const emits = c.changed()
    check('MDL-UT-24/b1 (client): the chord over PRIOR markup re-bases in MODEL space — with model "**one** two" the caret handed to apply is the model end-of-run 13, not the DOM-space 9',
      emits.length === 1 && emits[0].text === '**one** **two**' && emits[0].caret === 13,
      `emits: ${short(emits.map((emit) => ({ text: emit.text, caret: emit.caret })))}; expected text "**one** **two**", caret 13`)
  })

  // b2 — TOGGLE-OFF (U0-3): the command REMOVES the run, so the width is negative. The caret must stay inside the model
  // (<= text.length) and at the end of `one two` — 9 on a 7-character model is impossible.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: 'one **two**' })
    dom.recorded.onExec = () => { dom.node.innerHTML = '<p>one two</p>'; return true }
    c.select(4, 7)
    c.emitMark = c.emissions.length
    c.pressChord('b')
    const emits = c.changed()
    const caret = emits.length === 1 ? emits[0].caret : null
    check('MDL-UT-24/b2 (client): a TOGGLE-OFF (the command removed the run) leaves the caret at the end of "one two" (7) — a valid model position, never past the model end',
      emits.length === 1 && emits[0].text === 'one two' && caret === 7 && caret <= emits[0].text.length,
      `emits: ${short(emits.map((emit) => ({ text: emit.text, caret: emit.caret })))}; model length ${emits.length === 1 ? emits[0].text.length : '<no emit>'}; expected caret 7`)
  })

  // b3 — A SUCCESS THAT LEAVES THE SELECTION COLLAPSED (U0-3): a browser may collapse after running the command. Collapsed-
  // ness must be read BEFORE it, so this is still a non-collapsed chord: caret 9, not 7.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: 'one two' })
    dom.recorded.onExec = () => { dom.node.innerHTML = '<p>one <b>two</b></p>'; c.select(7, 7); return true }
    c.select(4, 7)
    c.emitMark = c.emissions.length
    c.pressChord('b')
    const emits = c.changed()
    check('MDL-UT-24/b3 (client): a successful command that leaves the selection COLLAPSED still re-bases past the inserted delimiter (caret 9, not 7) — collapsed-ness is a PRE-command fact',
      emits.length === 1 && emits[0].text === 'one **two**' && emits[0].caret === 9,
      `emits: ${short(emits.map((emit) => ({ text: emit.text, caret: emit.caret })))}; expected text "one **two**", caret 9`)
  })

  // b4 — A THROWING COMMAND (U0-8): the named-no-op principle must cover the exception path too. Same one line, same
  // no-serialize/no-apply/no-paint, and the module must not unwind into the host.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-1', text: 'one two' })
    dom.recorded.onExec = () => { throw new Error('the browser refused the command') }
    c.select(4, 7)
    const painted = dom.node.innerHTML
    c.emitMark = c.emissions.length
    let threw = null
    try { c.pressChord('b') } catch (error) { threw = error }
    const emits = c.changed()
    const model = c.read()
    check('MDL-UT-24/b4 (client): a THROWING execCommand is the SAME named no-op as a false return — one "chord-noop key=b" line, no apply, no paint, no throw into the host',
      threw === null && c.chordLogs().length === 1 && /^chord-noop key=b\b/.test(c.chordLogs()[0])
        && emits.length === 0 && model.text === 'one two' && model.caret === 0 && dom.node.innerHTML === painted,
      `escaped: ${threw === null ? 'no' : String(threw?.message ?? threw)}; chord lines: ${short(c.chordLogs())}; emits: ${short(emits)}; node: ${short(dom.node.innerHTML)} (painted ${short(painted)})`)
  })
}

// ══ U0-5(a) — THE BLAST RADIUS (`MDL-IT-8`, DR-15's door matrix): ONLY the rendered door may refuse a blank ═══════════
// A guard placed in `applyTo` — which DR-15 forbids — passes every round-1 row and would ALSO refuse the agent's
// `editor_set({text:''})`, the stage's set, the source arm and the mirror. §11.8: a textarea's `input` and an explicit set
// are always somebody's act, so those four doors MAY empty a document. A row here reds the moment a guard moves inward.
{
  // d1 — the ENTRY half's TOOL door.
  const h = entryHarness()
  h.call('editor_set', { documentId: 'doc-tool', text: STANDING_TITLE })
  const answer = h.call('editor_set', { documentId: 'doc-tool', text: '' })
  const model = h.call('editor_read', { documentId: 'doc-tool' })
  check('MDL-IT-8/d1 (entry): the TOOL door may empty a document — editor_set({text:""}) applies and the model becomes empty',
    answer !== null && answer.status === 'applied' && model.text === '' && recordProblems(model).length === 0,
    `answer: ${short(answer)}; model: ${short(model.text)}; problems: ${recordProblems(model).join('; ')}`)
}
{
  // d2 — the client half's STAGE set.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-stage', text: STANDING_TITLE })
    c.stageSet({ documentId: 'doc-stage', text: '' })
    const model = c.read()
    check('MDL-IT-8/d2 (client): the STAGE set may empty a document — the model becomes empty and the node is painted empty',
      model.text === '' && dom.node.innerHTML === '',
      `model: ${short(model.text)}; node.innerHTML: ${short(dom.node.innerHTML)}`)
  })
  // d3 — the SOURCE arm.
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-source', text: STANDING_TITLE })
    const answer = c.action('editor-md-source-set', {}, '')
    const model = c.read()
    check('MDL-IT-8/d3 (client): the SOURCE arm may empty a document — editor-md-source-set("") applies and the model becomes empty',
      answer !== null && answer.status === 'applied' && model.text === '',
      `answer: ${short(answer)}; model: ${short(model.text)}`)
  })
  // d4 — the MIRROR (a foreign editor-changed adopted without re-emitting).
  withDom({}, (dom) => {
    const c = clientHarness(dom)
    c.stageSet({ documentId: 'doc-mirror', text: STANDING_TITLE })
    c.deliver(OWN_CHANGED, { documentId: 'doc-mirror', text: '', caret: 0, scroll: 0, dirty: true })
    const model = c.read()
    check('MDL-IT-8/d4 (client): the MIRROR may empty a document — an adopted editor-changed with text:"" leaves the model empty',
      model.text === '' && model.documentId === 'doc-mirror',
      `model: ${short(model.text)}; documentId: ${short(model.documentId)}`)
  })
}

// ---- THE VERDICT (the vocabulary `battery-run.mjs:28-29` expects; the exit code follows it) --------------------------
if (failures.length > 0) {
  console.error(`\n[verify-editor-defects-unit] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
} else {
  console.log('\n[verify-editor-defects-unit] ALL CHECKS PASSED')
}
exitWithVerdict(failures)
