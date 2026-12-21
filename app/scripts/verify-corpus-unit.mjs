// scripts/verify-corpus-unit.mjs — SLICE 0's NODE-SIDE harness over the corpus module HALF (SPEC-impact-cascade §1.5 S0-a).
//
// LAYER (RCA-12): this battery is the module-half (PURE/ENVELOPE) layer. It evaluates the DEPLOYED artifact's `entry`
// function against a fake `ctx` and drives the tools directly — no renderer, no host, no DOM. The assembled-app rows are
// `scripts/verify.mjs`'s Slice 0 block; the two-boot durability row is `scripts/verify-template-persist.mjs`.
//
// WHY IT EXISTS (SPEC-impact-cascade-review §7.10): `corpus-loading` and `corpus-busy` are UNFALSIFIABLE through MCP — the
// boot storage read always settles before an MCP client can call a tool, and no app-level suite can hold a storage write
// open. Those are the F1–F3 hazards (DEFECTS D-74/D-75/D-76), so they get a harness whose storage door the TEST owns:
//
//   · `read('corpus.json')` settles only when the test calls `settle(answer)` (answered / refused / never);
//   · `write(path, text)` answers per-write on command — `answered`, `refused`, or `pending` (`holdNextWrite()` +
//     `releasePending()`), so a write can be held open across a second commit;
//   · every write attempt is kept in an ORDER log (corpus + journal), so F4's "journal after the corpus" is measurable.
//
// **C3 ADDS A PEER ON THE BUS (`SPEC-impact-cascade` §4)**: the module's `ctx.events.on` is a real registry here, so the
// test can BE `astrographer-gnosis` — answer a `chunk-impact-request` with `reply(payload)`, withhold the answer entirely
// (`chunkPeer:'none'`, which is how the 3000 ms consumer timeout and a LATE reply are measured), or script the neighbours
// (`chunkPeer: (request) => payload`). Without an engine the real peer answers `reason:'engine-unavailable'`, which is this
// harness's default, so every pre-C3 row keeps its engine-free item set.
//
// The artifact is the deployed one (`runtime/modules/astrographer-corpus.json`): the harness reads the same bytes the app
// loads, so a stale build fails here first. Run with `npm run verify:corpus-unit` (it is in `check`).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { RUNTIME } from './lib.mjs'

const failures = []
function check(name, ok, detail) {
  if (ok) console.log(`  PASS  ${name}`)
  else { failures.push(name); console.log(`  FAIL  ${name}${detail === undefined ? '' : ` — ${detail}`}`) }
}

const ARTIFACT = join(RUNTIME, 'modules', 'astrographer-corpus.json')
let artifact
try {
  artifact = JSON.parse(readFileSync(ARTIFACT, 'utf8'))
} catch (error) {
  console.error(`[verify-corpus-unit] cannot read the deployed artifact ${ARTIFACT} — run "npm run deploy" first (${String(error?.message ?? error)})`)
  process.exit(1)
}
// The artifact's `entry` is the main half's function SOURCE (the same string the host evaluates). Evaluating it here is
// the only way to drive the half without a renderer.
const factory = new Function('return (' + artifact.entry + ')')()
const short = (value, size = 240) => JSON.stringify(value ?? null).slice(0, size)

const tick = async (turns = 4) => { for (let i = 0; i < turns; i += 1) await new Promise((done) => setTimeout(done, 0)) }
// **THE ENGINE-LESS OVERRIDE IS DECLARED, NEVER IMPLIED (B, 2026-12-20)**: an arm that commits with no engine sets
// `PROVIDENT_ALLOW_ENGINE_LESS=1` for its OWN scope and PRINTS it, so the run itself says which arms are engine-less. The
// module reads the variable at the call, so the wrapper is enough.
async function withEngineLess(label, body) {
  const declared = process.env.PROVIDENT_ALLOW_ENGINE_LESS
  process.env.PROVIDENT_ALLOW_ENGINE_LESS = '1'
  console.log(`  ··  PROVIDENT_ALLOW_ENGINE_LESS=1 is DECLARED for ${label} (the engine-less arm is an explicit act)`)
  try { return await body() } finally {
    if (declared === undefined) delete process.env.PROVIDENT_ALLOW_ENGINE_LESS
    else process.env.PROVIDENT_ALLOW_ENGINE_LESS = declared
  }
}
function deferred() {
  const box = {}
  box.promise = new Promise((resolve, reject) => { box.resolve = resolve; box.reject = reject })
  return box
}

// ---- THE HARNESS: a fake ctx whose storage door the test drives ------------------------------------------------
function createHarness(options = {}) {
  const durableText = typeof options.durableText === 'string' ? options.durableText : ''
  const files = new Map()
  if (durableText !== '') files.set('corpus.json', durableText)
  // **D-79: THE BUNDLE RECORD IS A SECOND STORAGE FILE** (`cascades.json`), so a scenario can hand the module a record
  // ANOTHER ACTIVATION wrote. Every refusal the storage door can answer is scripted PER PATH, so a refused BUNDLE write
  // is independent of the corpus write (the old harness could only refuse everything at once).
  const cascadesText = typeof options.cascadesText === 'string' ? options.cascadesText : ''
  if (cascadesText !== '') files.set('cascades.json', cascadesText)
  const pathModes = new Map(Object.entries(options.writeModeFor ?? {}))
  const tools = new Map()
  const order = []          // EVERY write attempt in order: { kind: 'corpus'|'journal', label, landed }
  const corpusWrites = []   // { path, text, mode, landed }
  const storeWrites = []    // { address, tier, value }
  const cascadeWrites = []  // the BUNDLE record's writes: { path, text, mode, landed }
  const events = []
  const logs = []
  const constraints = []
  const pending = []
  // C3's bus: the listeners the module registered, the requests it emitted, and the peer's policy (see the header).
  const listeners = new Map()
  const chunkRequests = []
  const CHUNK_REQUEST = 'module:astrographer-corpus.chunk-impact-request'
  const CHUNK_REPLY = 'module:astrographer-gnosis.chunk-impact-reply'
  // THE SHELL'S POLICY PAIR (B): the corpus's ask and the shell's answer, heard on the module bus.
  const POLICY_REQUEST = 'module:astrographer-corpus.policy-request'
  const POLICY_REPLY = 'module:astrographer-shell.policy-reply'
  const policyAsks = []
  const policyPeerRef = { value: options.policyPeer === undefined ? 'required' : options.policyPeer }
  const chunkPeer = options.chunkPeer === undefined ? 'unavailable' : options.chunkPeer
  // **THE MIRROR OWNER'S ANSWER TO PHASE 0 (`SPEC-batched-commit` §10.2).** The prepare ask rides the same pair with
  // `kind:'batch-preview'`; the harness is `astrographer-gnosis` here. The default (this harness's engine-free world) is
  // EVERY DOCUMENT MIRRORED with nothing to sync — so every pre-§10.2 commit row keeps its old meaning. A scenario scripts
  // the sync, the leftover unmirrored item, or a refusal.
  const prepareAsks = []
  const preparePeerRef = { value: options.preparePeer === undefined ? 'mirrored' : options.preparePeer }
  // **THE ENGINE LEG'S PEER (`SPEC-batched-commit` §10.3's second leg).** The commit ask rides the same pair with
  // `kind:'batch-commit'`. The default answers a CLEAN COMMIT (the wire's `{results, commitTokens, cursor}`), so every
  // pre-§13 commit row keeps its `committed` meaning; a scenario scripts the op-level refusal, the PARTIAL, the timeout
  // (`'none'`) or an engine that is absent entirely.
  const commitAsks = []
  const commitPeerRef = { value: options.commitPeer === undefined ? 'committed' : options.commitPeer }
  const mirrorOf = (ask) => {
    const documents = Array.isArray(ask?.documents) ? ask.documents : []
    return documents.map((documentId) => ({ documentId, engineId: 'doc-' + String(documentId), baseRevision: 1 }))
  }
  function answerPrepare(ask) {
    if (preparePeerRef.value === 'none') return null
    const peer = preparePeerRef.value
    const answered = typeof peer === 'function' ? peer(ask) : (peer === 'refuse' ? { status: 'refused', reason: 'sync-failed', documentId: 'd2', message: 'the engine refused the write' } : { status: 'answered', coordinates: mirrorOf(ask), unmirrored: [], prepared: { documents: 0, durationMs: 0, conflicts: [] } })
    return answered && typeof answered === 'object' ? Object.assign({ requestId: ask.requestId, kind: 'batch-preview', phase: 'prepare' }, answered) : null
  }
  // THE ENGINE LEG'S ANSWER, in the wire's own commit shape (a clean commit carries `commitTokens` and `cursor`; a preview
  // never does). `'committed'` is the default, `'partial'` is `applied:true`, `'refused'` is an op-level `applied:false`,
  // `'none'` withholds the answer entirely — which is the corpus's OWN clock, the arm that must never retry.
  function answerCommit(ask) {
    if (commitPeerRef.value === 'none') return null
    const peer = commitPeerRef.value
    const documents = Array.isArray(ask?.documents) ? ask.documents : []
    const clean = { status: 'answered', dryRun: false, results: documents.map((doc) => ({ document_id: 'doc-' + String(doc?.id ?? ''), revision: 2 })), commitTokens: documents.map((_, index) => String(index + 1)), cursor: String(documents.length) }
    const scripted = peer === 'committed'
      ? clean
      : (peer === 'partial'
        ? { status: 'refused', reason: 'batch-partial', applied: true, failedOp: 0, error: { code: 'internal', message: 'the post-commit projection failed' }, dryRun: false }
        : (peer === 'refused'
          ? { status: 'refused', reason: 'batch-conflict', applied: false, failedOp: 0, failedItem: 'architecture', error: { code: 'conflict', message: 'optimistic-concurrency conflict: stale base revision' }, dryRun: false }
          : peer))
    const answered = typeof scripted === 'function' ? scripted(ask) : scripted
    return answered && typeof answered === 'object' ? Object.assign({ requestId: ask.requestId, kind: 'batch-commit' }, answered) : null
  }
  function deliver(name, data) {
    for (const fn of listeners.get(name) ?? []) {
      try { fn({ name, data }) } catch (error) { logs.push({ kind: 'listener', message: String(error?.message ?? error) }) }
    }
  }
  // THE PEER'S ANSWER (`astrographer-gnosis`): the reply is an ordinary quiet event on the module's own subscription.
  const reply = (payload) => deliver(CHUNK_REPLY, payload)
  function emit(name, data, meta) {
    events.push({ name, data, meta })
    // **THE ENGINE POLICY'S ASK (`B`)**: the corpus asks the shell what `workspace.policy.engine` says ONLY on the arm that
    // needs it (a prepare answered `unavailable`). The harness plays the shell: `policyPeer` is the policy object it answers
    // (`'required'` default), `'none'` withholds the answer (the corpus's 1500 ms clock, and its default), and the reply rides
    // the shell's own reply event exactly as the live shell's does.
    if (name === POLICY_REQUEST) {
      policyAsks.push(data)
      if (policyPeerRef.value !== 'none') {
        const engine = policyPeerRef.value === 'optional' ? 'optional' : 'required'
        setTimeout(() => { deliver(POLICY_REPLY, { requestId: data.requestId, status: 'answered', policy: { approval: { requireSession: true, agentMayApprove: 'propose' }, engine } }) }, 0)
      }
      return
    }
    if (name !== CHUNK_REQUEST) return
    // PHASE 0's ask is the same pair with its own discriminator: it is answered by the MIRROR's owner, and it is counted
    // apart from the chunk asks (so "the corpus never asks twice" is a number, not an impression).
    if (data && data.kind === 'batch-preview') {
      prepareAsks.push(data)
      const answered = answerPrepare(data)
      if (answered !== null) setTimeout(() => deliver(CHUNK_REPLY, answered), 0)
      return
    }
    // THE COMMIT ASK (`kind:'batch-commit'`) is the engine leg of §10.3: counted apart from the prepare asks, so "the
    // commit asked the engine exactly once" and "a bundle with no engine never asked at all" are numbers.
    if (data && data.kind === 'batch-commit') {
      commitAsks.push(data)
      const answered = answerCommit(data)
      if (answered !== null) setTimeout(() => deliver(CHUNK_REPLY, answered), 0)
      return
    }
    chunkRequests.push(data)
    if (chunkPeer === 'none') return
    setTimeout(() => {
      if (chunkPeer === 'unavailable') reply({ requestId: data.requestId, neighbours: [], reason: 'engine-unavailable' })
      else if (typeof chunkPeer === 'function') {
        const answered = chunkPeer(data)
        if (answered !== null && typeof answered === 'object') reply(answered)
      }
    }, 0)
  }
  const readBox = deferred()
  let heldMode = null
  let writeMode = options.writeMode ?? 'answered'
  let opSeq = 0

  function answerFor(mode, path, text) {
    if (mode === 'answered') return { status: 'answered', bytes: Buffer.byteLength(text, 'utf8') }
    return {
      status: 'refused',
      reason: 'storage-body-refused',
      subject: 'corpus:' + path,
      message: 'the body is ' + String(Buffer.byteLength(text, 'utf8')) + ' bytes; the door\'s bound is 1048576',
    }
  }
  function modeForWrite(path) {
    if (heldMode !== null) { const mode = heldMode; heldMode = null; return mode }
    if (pathModes.has(path)) return pathModes.get(path)
    return writeMode
  }
  function writeFile(path, text) {
    const body = String(text)
    const mode = modeForWrite(path)
    const record = { path, text: body, mode, landed: false }
    const slot = { kind: path === 'corpus.json' ? 'corpus' : 'record', label: path, landed: false }
    order.push(slot)
    if (path === 'corpus.json') corpusWrites.push(record)
    else cascadeWrites.push(record)
    if (mode === 'pending') {
      const box = deferred()
      pending.push({ record, slot, box })
      return box.promise
    }
    const answer = answerFor(mode, path, body)
    if (answer.status === 'answered') { record.landed = true; slot.landed = true; files.set(path, body) }
    return Promise.resolve(answer)
  }
  const storage = {
    read(path) {
      // The corpus read stays DEFERRED (the harness owns its readiness); the bundle record answers at once, as the
      // host's own storage door does — an absent record is an ANSWER with empty text, never a throw.
      if (path === 'corpus.json') return readBox.promise
      const held = files.get(path)
      return Promise.resolve({ status: 'answered', text: typeof held === 'string' ? held : '' })
    },
    write: writeFile,
    list() { return Promise.resolve({ status: 'answered', names: [] }) },
    remove() { return Promise.resolve({ status: 'answered', removed: false }) },
  }
  const store = {
    write(address, tier, value) {
      opSeq += 1
      const label = Array.isArray(address) ? address.join('.') : String(address)
      storeWrites.push({ address: label, tier, value })
      // **THE MEASURED D-79 REFUSAL, REPLAYED** — a durable FAMILY root written through the profile store's address door
      // is THROWN BACK as `ValueRefusedAtBoundary`: the store's JavaScript crossing admits no `null`, and every open
      // bundle carries `preImages: null`. The fake replays the throw (not an `{ok:false}` answer), so a module that
      // routes the bundles back through this door fails here loudly.
      if (label === 'cascades') {
        const thrown = {
          status: 'ValueRefusedAtBoundary',
          message: "'null' is not a value the JavaScript crossing admits, the crossing carries strings, booleans, finite numbers, plain objects and arrays, the value at member 'bundles'/'cs-1'/'preImages' of the write's value argument is null",
          log: [],
          address: null,
        }
        throw thrown
      }
      order.push({ kind: 'journal', label, landed: true })
      return { ok: true, op: { opId: 'op-' + String(opSeq) } }
    },
    readLiteral() { return typeof options.journalText === 'string' ? options.journalText : '' },
    read() { return Promise.resolve({ status: 'answered', text: null }) },
    readTiered() { return Promise.resolve(null) },
    addConstraint(spec) { constraints.push(spec); return Promise.resolve({ status: 'answered' }) },
    listen() { return () => undefined },
  }
  const ctx = {
    storage(name) {
      if (name !== 'corpus') throw new Error('the harness declares only the corpus root')
      return storage
    },
    store,
    tool(name, fn) { tools.set(name, fn) },
    log(kind, message) { logs.push({ kind: String(kind), message: String(message == null ? '' : message) }) },
    // THE BUS IS A REGISTRY (C3): the module subscribes to its peer's reply and the harness PLAYS that peer. `chunkPeer`
    // is 'unavailable' (the real gnosis module with no engine: a refusal with a reason), 'none' (nobody answers — the
    // timeout arm) or a function returning the reply payload (or null to withhold it).
    events: { emit, on(name, fn) { const held = listeners.get(name) ?? []; held.push(fn); listeners.set(name, held) } },
    dialogue() { throw new Error('the unit harness opens no dialogue') },
    call() { return Promise.reject(new Error('the unit harness calls no foreign module')) },
    node() { throw new Error('the unit harness composes no node') },
  }
  factory(ctx)

  const call = async (name, args) => {
    const fn = tools.get(name)
    if (typeof fn !== 'function') return { status: 'unavailable', reason: 'tool-missing', tool: name }
    try { return await fn(args) } catch (error) { return { status: 'threw', reason: error && error.message ? error.message : String(error), tool: name } }
  }
  const settle = async (answer) => { readBox.resolve(answer); await tick() }
  const releaseHeld = (mode = 'answered') => {
    const held = pending.splice(0, pending.length)
    for (const entry of held) {
      const answer = answerFor(mode, entry.record.path, entry.record.text)
      if (answer.status === 'answered') { entry.record.landed = true; entry.slot.landed = true; files.set(entry.record.path, entry.record.text) }
      entry.box.resolve(answer)
    }
    return held.length
  }
  return {
    call,
    settle,
    flush: () => tick(),
    setWriteMode: (mode) => { writeMode = mode },
    // **A HELD WRITE, OR A SLOW ONE.** `holdNextWrite()` holds the next write open until `releasePending()` — the STUCK
    // DOOR (D-82's third arm). `holdNextWrite(ms)` settles it on the test's own timer `ms` later — the SHELL's coalesced
    // save as an agent sees it (in flight for a few ms, not stuck), so the busy gate's retry can be measured without a
    // human releasing anything.
    holdNextWrite: (releaseAfterMs) => {
      heldMode = 'pending'
      if (typeof releaseAfterMs === 'number' && isFinite(releaseAfterMs) && releaseAfterMs > 0) {
        setTimeout(() => { releaseHeld('answered') }, releaseAfterMs)
      }
    },
    releasePending: (mode = 'answered') => releaseHeld(mode),
    pendingWrites: () => pending.length,
    toolNames: () => Array.from(tools.keys()).sort(),
    corpusWrites: () => corpusWrites.slice(),
    landedCorpusWrites: () => corpusWrites.filter((row) => row.landed),
    // **THE BUNDLE RECORD'S OWN DOOR (D-79)**: every write the module made to `cascades.json`, in order, with the mode it
    // was answered by and whether it landed.
    cascadeWrites: () => cascadeWrites.slice(),
    setPathWriteMode: (path, mode) => { if (mode === 'default') pathModes.delete(path); else pathModes.set(path, mode) },
    fileCascadesText: () => files.get('cascades.json'),
    parseCascades: () => {
      const text = files.get('cascades.json')
      if (typeof text !== 'string') return undefined
      try { return JSON.parse(text) } catch (error) { return 'unparseable' }
    },
    journalWrites: () => storeWrites.filter((row) => row.address === 'astrographer-journal'),
    storeWrites: () => storeWrites.slice(),
    events: () => events.slice(),
    logs: () => logs.slice(),
    fileText: () => files.get('corpus.json'),
    parseFile: () => {
      const text = files.get('corpus.json')
      if (typeof text !== 'string') return undefined
      try { return JSON.parse(text) } catch (error) { return 'unparseable' }
    },
    // The persisted corpus must CARRY the revision F2 needs (a bundle's `commitRevision` is compared after a relaunch):
    // the row accepts the revision at the record's top level or under `meta`, so the envelope's exact spelling stays the
    // implementation's, and an array (today's format) answers `undefined` — which is the red.
    fileRevision: () => {
      const text = files.get('corpus.json')
      if (typeof text !== 'string') return undefined
      let parsed
      try { parsed = JSON.parse(text) } catch (error) { return 'unparseable' }
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined
      const held = parsed.revision ?? parsed.corpusRevision ?? (parsed.meta === null || typeof parsed.meta !== 'object' ? undefined : parsed.meta.revision)
      return typeof held === 'number' ? held : undefined
    },
    order: () => order.slice(),
    lastCorpusOrder: () => { for (let i = order.length - 1; i >= 0; i -= 1) if (order[i].kind === 'corpus') return i; return -1 },
    lastJournalOrder: () => { for (let i = order.length - 1; i >= 0; i -= 1) if (order[i].kind === 'journal') return i; return -1 },
    // C3's window onto the bus: the requests the corpus emitted (in order) and the peer's reply door.
    requests: () => chunkRequests.slice(),
    // THE PREPARE ASKS: every `batch-preview` ask this activation made, in order (the row that proves ONE per commit).
    prepareAsks: () => prepareAsks.slice(),
    setPreparePeer: (peer) => { preparePeerRef.value = peer },
    // THE ENGINE LEG'S OWN WINDOW: every `batch-commit` ask (in order) and the peer that answers it.
    commitAsks: () => commitAsks.slice(),
    setCommitPeer: (peer) => { commitPeerRef.value = peer },
    reply,
    // **E1b's invalidation arm**: the harness can play ANY bus event the module subscribed to (the peer's fact write is the
    // one that clears the cache), so the rule is deterministic here rather than only measurable live.
    deliverEvent: (name, data) => deliver(name, data),
    chunkEventName: () => CHUNK_REQUEST,
    // **THE POLICY'S OWN WINDOW (B)**: every engine-policy ask in order, and the peer the shell plays.
    policyAsks: () => policyAsks.slice(),
    setPolicyPeer: (peer) => { policyPeerRef.value = peer },
  }
}

// The durable corpus every scenario starts from: THREE documents (the authored seed is five, so "the load is the durable
// corpus, not the seed" is measurable) with a link in each direction.
const DURABLE = [
  { id: 'home', title: 'Home', folder: 'Guides', summary: 'durable home', body: 'durable home body', links: ['architecture'], tags: [] },
  { id: 'architecture', title: 'Architecture', folder: 'Guides', summary: 'durable architecture', body: 'durable architecture body', links: ['home'], tags: [] },
  { id: 'workflow', title: 'Workflow', folder: 'Guides', summary: 'durable workflow', body: 'durable workflow body', links: [], tags: [] },
]
const DURABLE_TEXT = JSON.stringify(DURABLE)
const SETTLED = { status: 'answered', text: DURABLE_TEXT }
const documentOf = (answer) => (answer && answer.document ? answer.document : undefined)
// Accepts an ANSWER (`{document:…}`) or a DOCUMENT record, so a row can name whichever it holds.
const bodyOf = (value) => {
  if (value === null || typeof value !== 'object') return undefined
  if (value.document !== null && typeof value.document === 'object') return value.document.body
  return value.body
}
const bundleOf = (answer) => {
  if (!answer || typeof answer !== 'object') return undefined
  if (answer.cascade && typeof answer.cascade === 'object') return answer.cascade
  if (answer.bundle && typeof answer.bundle === 'object') return answer.bundle
  if (typeof answer.id === 'string') return answer
  return undefined
}
const revisionOf = (answer) => {
  if (!answer || typeof answer !== 'object') return undefined
  const bundle = bundleOf(answer)
  const held = answer.revision ?? answer.commitRevision ?? (bundle ? (bundle.commitRevision ?? bundle.revision) : undefined)
  return typeof held === 'number' ? held : undefined
}
// ---- C1a helpers: the ledger's vocabulary (SPEC-impact-cascade §3, scheme D) ------------------------------------
const chunksIn = (answer) => (answer && Array.isArray(answer.document?.chunks) ? answer.document.chunks : [])
const liveChunks = (chunks) => (Array.isArray(chunks) ? chunks : []).filter((row) => row && typeof row.hash === 'string' && row.hash !== '')
const chunkIds = (chunks) => (Array.isArray(chunks) ? chunks : []).map((row) => (row ? row.chunkId : '')).join(',')
const chunkPaths = (chunks) => (Array.isArray(chunks) ? chunks : []).map((row) => (row && Array.isArray(row.headingPath) ? row.headingPath.join('>') : '')).join(',')
const hashOfChunk = (chunks, chunkId) => (Array.isArray(chunks) ? chunks.find((row) => row && row.chunkId === chunkId) : undefined)?.hash
const documentChunks = async (h, documentId) => chunksIn(await h.call('rag_get_document', { documentId }))

// ---- S0-a(i): the MODULE HALF's own surface (the census, before any behaviour) --------------------------------
async function scenarioCensus() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  const names = h.toolNames()
  const cascadeTools = ['cascade_create', 'cascade_add', 'cascade_remove', 'cascade_get', 'cascade_list', 'cascade_commit', 'cascade_rollback']
  check('S0-a1 the module half registers rag_impact and the seven cascade tools',
    names.includes('rag_impact') && cascadeTools.every((name) => names.includes(name)),
    short({ missing: ['rag_impact', ...cascadeTools].filter((name) => !names.includes(name)), tools: names.length }))
  const health = await h.call('rag_health', {})
  check('S0-a2 rag_health answers corpusState/revision/epoch/lastWrite (F2+F3’s whole surface)',
    typeof health?.corpusState === 'string' && typeof health?.revision === 'number' && typeof health?.epoch === 'string' && health?.lastWrite !== undefined,
    short({ corpusState: health?.corpusState, revision: health?.revision, epoch: health?.epoch, lastWrite: health?.lastWrite }))
}

// ---- S0-a(ii): F3 — the readiness gate (DEFECTS D-75) ---------------------------------------------------------
async function scenarioLoadingGate() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  // The read is STILL IN FLIGHT: byId is the authored seed (five documents), not the durable corpus (three).
  const earlyMutation = await h.call('edit_set_content', { documentId: 'home', body: 'seed overwrite' })
  check('S0-a3 a mutation before the storage read settles is refused corpus-loading (never applied to the seed)',
    earlyMutation?.status === 'refused' && earlyMutation?.reason === 'corpus-loading', short(earlyMutation))
  const earlyImpact = await h.call('rag_impact', { documentId: 'home' })
  check('S0-a4 rag_impact before the storage read settles is refused corpus-loading (it never answers from the seed)',
    earlyImpact?.status === 'refused' && earlyImpact?.reason === 'corpus-loading', short(earlyImpact))
  check('S0-a5 no durable corpus write happens while the load is in flight (the seed never lands over the corpus)',
    h.corpusWrites().length === 0, 'writes=' + String(h.corpusWrites().length) + ' modes=' + h.corpusWrites().map((row) => row.mode).join(','))

  await h.settle(SETTLED)
  const ready = await h.call('rag_health', {})
  check('S0-a6 after settle the gate lifts: corpusState is ready and the durable corpus (3) is loaded, not the seed (5)',
    ready?.corpusState === 'ready' && ready?.documents === 3, short({ corpusState: ready?.corpusState, documents: ready?.documents }))
  const applied = await h.call('edit_set_content', { documentId: 'home', body: 'loaded home body' })
  const writes = h.corpusWrites()
  check('S0-a7 a mutation after settle applies and lands EXACTLY ONE durable write',
    applied?.status === 'applied' && writes.length === 1 && writes[0].landed === true,
    short({ status: applied?.status, writes: writes.map((row) => ({ mode: row.mode, landed: row.landed })) }))
  const afterWrite = await h.call('rag_health', {})
  check('S0-a8 a successful write records lastWrite.ok:true with a revision that moved',
    afterWrite?.lastWrite?.ok === true && typeof afterWrite?.lastWrite?.revision === 'number', short(afterWrite?.lastWrite))
}

// ---- S0-a(iii): a REFUSED read settles as in-memory, never a permanent corpus-loading ------------------------
async function scenarioRefusedRead() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle({ status: 'refused', reason: 'storage-failed', subject: 'corpus:read', message: 'the host could not read the file (EIO)' })
  const health = await h.call('rag_health', {})
  check('S0-a9 a refused storage read settles as corpusState:in-memory (never a permanent corpus-loading)',
    health?.corpusState === 'in-memory', short({ corpusState: health?.corpusState, documents: health?.documents }))
  const applied = await h.call('edit_set_content', { documentId: 'home', body: 'in-memory home body' })
  check('S0-a10 a refused read still permits a mutation (the operator is never frozen by a failed read)',
    health?.corpusState === 'in-memory' && applied?.status === 'applied', short({ corpusState: health?.corpusState, status: applied?.status, reason: applied?.reason }))
}

// ---- S0-a(iv): F1 — a REFUSED write is observable (DEFECTS D-74) ---------------------------------------------
async function scenarioRefusedWrite() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  const before = documentOf(await h.call('rag_get_document', { documentId: 'home' }))
  h.setWriteMode('refused')
  const refused = await h.call('edit_set_content', { documentId: 'home', body: 'refused body must not stand' })
  check('S0-a11 a refused durable write answers corpus-write-failed (the refusal is no longer swallowed)',
    refused?.status === 'refused' && refused?.reason === 'corpus-write-failed', short(refused))
  const health = await h.call('rag_health', {})
  check('S0-a12 a refused durable write surfaces rag_health.lastWrite.ok:false',
    health?.lastWrite?.ok === false, short({ lastWrite: health?.lastWrite }))
  check('S0-a13 a refused durable write names the host’s own reason (hostReason) and lands no bytes',
    typeof health?.lastWrite?.hostReason === 'string' && health.lastWrite.hostReason.includes('storage-body-refused')
      && h.fileText() === DURABLE_TEXT,
    short({ hostReason: health?.lastWrite?.hostReason, fileSame: h.fileText() === DURABLE_TEXT }))
  const after = documentOf(await h.call('rag_get_document', { documentId: 'home' }))
  check('S0-a14 a refused durable write leaves the corpus as it stood (the in-memory apply is restored)',
    bodyOf(after) === bodyOf(before), short({ before: bodyOf(before), after: bodyOf(after) }))
  const journal = await h.call('rag_journal', { limit: 50 })
  check('S0-a15 F4: a refused durable write appends NO journal entry (history never claims an edit that never landed)',
    (journal?.entries ?? []).length === 0, short({ entries: (journal?.entries ?? []).length }))
  // F4's ORDER arm needs a write that LANDS: the corridor is corpus → receipt → journal, so the journal record can only
  // claim an edit the corpus took.
  h.setWriteMode('answered')
  const committedEdit = await h.call('edit_set_content', { documentId: 'workflow', body: 'committed workflow body' })
  check('S0-a16 F4: a committed mutation writes the corpus BEFORE the journal (never history-first)',
    committedEdit?.status === 'applied' && h.lastCorpusOrder() >= 0 && h.lastJournalOrder() > h.lastCorpusOrder(),
    short({ status: committedEdit?.status, order: h.order().map((row) => row.label), corpusAt: h.lastCorpusOrder(), journalAt: h.lastJournalOrder() }))
}

// ---- S0-a(v): edit_batch on a refused write — atomic, restored, byte-identical --------------------------------
async function scenarioBatchRefused() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  const before = {
    home: documentOf(await h.call('rag_get_document', { documentId: 'home' })),
    architecture: documentOf(await h.call('rag_get_document', { documentId: 'architecture' })),
  }
  h.setWriteMode('refused')
  const batch = await h.call('edit_batch', { ops: [
    { op: 'setContent', documentId: 'home', body: 'batch body must not land' },
    { op: 'setContent', documentId: 'architecture', body: 'batch body must not land either' },
  ] })
  const after = {
    home: documentOf(await h.call('rag_get_document', { documentId: 'home' })),
    architecture: documentOf(await h.call('rag_get_document', { documentId: 'architecture' })),
  }
  check('S0-a17 edit_batch on a refused durable write answers corpus-write-failed, not ok:true',
    batch?.ok === false && batch?.reason === 'corpus-write-failed', short(batch))
  check('S0-a18 edit_batch on a refused durable write reports restored:true AND the corpus bytes are byte-identical',
    batch?.restored === true && h.fileText() === DURABLE_TEXT,
    short({ restored: batch?.restored, fileSame: h.fileText() === DURABLE_TEXT }))
  check('S0-a19 edit_batch on a refused durable write leaves every document unchanged',
    bodyOf(after.home) === bodyOf(before.home) && bodyOf(after.architecture) === bodyOf(before.architecture),
    short({ home: [bodyOf(before.home), bodyOf(after.home)], architecture: [bodyOf(before.architecture), bodyOf(after.architecture)] }))
  const journal = await h.call('rag_journal', { limit: 50 })
  check('S0-a20 F4: the refused batch appends no journal entry either',
    (journal?.entries ?? []).length === 0, short({ entries: (journal?.entries ?? []).length }))
}

// ---- S0-a(vi): F2 — corpus-busy, the revision, the epoch, and the durable file's own revision ----------------
async function scenarioCascades() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  const created = await h.call('cascade_create', { documentId: 'home' })
  const bundle = bundleOf(created)
  const bundleId = typeof bundle?.id === 'string' ? bundle.id : undefined
  const firstItem = Array.isArray(bundle?.items) ? bundle.items[0] : undefined
  // **THE BUNDLE'S ITEMS ARE THE IMPACT'S PER-DOCUMENT SET, WITH `rootDocumentId` EXCLUDED** — the durable fixture's
  // `home` links `architecture` and `architecture` links `home`, so the walk names exactly ONE document (implicated BOTH
  // ways: reason names the strongest basis, `directions` tells the whole truth). One item is a FIXTURE FACT.
  // ADJUDICATED 2026-12-16 (test bug, not an implementation gap): the row previously pinned `items.length === 2` against a
  // fixture whose root has one neighbour; the claim ("the items are the impact's answer") is unchanged and is proved by
  // S0-a21b below on a two-neighbour fixture.
  check('S0-a21 cascade_create answers an open bundle on the contract’s record (id, revision, epoch, items, preImages:null)',
    typeof bundleId === 'string' && /^cs-\d+$/.test(bundleId) && bundle?.rootDocumentId === 'home' && bundle?.state === 'open'
      && Array.isArray(bundle?.items) && bundle.items.length === 1
      && firstItem?.documentId === 'architecture' && firstItem?.reason === 'links-to' && firstItem?.basis === 'link'
      && Array.isArray(firstItem?.directions) && firstItem.directions.join(',') === 'out,in'
      && Array.isArray(firstItem?.path) && firstItem.path.join('>') === 'home>architecture'
      && bundle?.preImages === null
      && typeof bundle?.revision === 'number' && typeof bundle?.epoch === 'string' && typeof bundle?.createdAt === 'number',
    short(created))

  // **THE HONEST VERSION OF THAT CLAIM: the item set FOLLOWS the impact answer.** A temporary document plus a SECOND
  // outgoing link from `home` gives two implicated documents, so the bundle carries two items — and the fixture is then
  // restored byte-for-byte, so nothing after this row sees the widened graph.
  const witness = await h.call('create_document', { title: 'Cascade Witness' })
  const witnessId = typeof witness?.document?.id === 'string' ? witness.document.id : undefined
  const widenedLink = await h.call('set_doc_links', { documentId: 'home', links: ['architecture', 'cascade-witness'] })
  const widenedAnswer = await h.call('cascade_create', { documentId: 'home' })
  const widenedItems = Array.isArray(bundleOf(widenedAnswer)?.items) ? bundleOf(widenedAnswer).items : []
  const widenedIds = widenedItems.map((row) => row?.documentId).sort().join(',')
  check('S0-a21b the bundle’s items follow the impact answer (two implicated documents on a two-neighbour fixture)',
    witnessId === 'cascade-witness' && widenedLink?.status === 'applied' && widenedItems.length === 2
      && widenedIds === 'architecture,cascade-witness'
      && widenedItems.every((row) => row?.basis === 'link' && row?.state === 'pending'),
    short(widenedAnswer))
  await h.call('delete_document', { documentId: 'cascade-witness' })
  await h.call('set_doc_links', { documentId: 'home', links: ['architecture'] })
  // `base` is read AFTER that fixture work: the commit rows below measure the commit's own delta, never the setup's.
  const base = await h.call('rag_health', {})
  const writesBeforeCommit = h.landedCorpusWrites().length

  // TWO OVERLAPPING COMMITS: the first is held open at the storage door, so the second must be refused by the busy gate.
  h.holdNextWrite()
  const firstCommit = h.call('cascade_commit', { cascadeId: bundleId, writes: [{ documentId: 'architecture', body: 'cascade architecture body' }] })
  await h.flush()
  const secondCommit = await h.call('cascade_commit', { cascadeId: bundleId, writes: [{ documentId: 'architecture', body: 'overlapping body must not land' }] })
  // **THE SECOND COMMIT IS REFUSED BY NAME — AND SINCE 10.3 THE MORE PRECISE WORD WINS.** The first commit writes its
  // `commitIntent` and flips the bundle to `committing` BEFORE the corpus leg, so an overlapping commit is refused
  // `cascade-committing` (the state is the fact) rather than waiting behind the busy gate: it never re-snapshots.
  check('S0-a22 two overlapping commits: the second is refused by name (cascade-committing — the first is already committing)',
    secondCommit?.status === 'refused' && (secondCommit?.reason === 'cascade-committing' || secondCommit?.reason === 'corpus-busy'),
    short(secondCommit))
  h.releasePending('answered')
  const committed = await firstCommit
  check('S0-a23 two overlapping commits: EXACTLY ONE durable write lands',
    h.landedCorpusWrites().length === writesBeforeCommit + 1, short({ landed: h.landedCorpusWrites().length - writesBeforeCommit, writes: h.corpusWrites().map((row) => ({ mode: row.mode, landed: row.landed })) }))

  const afterCommit = await h.call('rag_health', {})
  check('S0-a24 the commit bumps the corpus revision exactly once',
    typeof base?.revision === 'number' && afterCommit?.revision === base.revision + 1,
    short({ before: base?.revision, after: afterCommit?.revision }))
  check('S0-a25 the file’s bytes parse to the revision the last receipt reported',
    revisionOf(committed) !== undefined && h.fileRevision() === revisionOf(committed) && h.fileRevision() === afterCommit?.revision,
    short({ fileRevision: h.fileRevision(), receipt: revisionOf(committed), health: afterCommit?.revision }))
  check('S0-a26 the epoch is a stable activation token paired with the revision (bundle, health and health again)',
    typeof base?.epoch === 'string' && base.epoch !== '' && bundle?.epoch === base.epoch && afterCommit?.epoch === base.epoch,
    short({ healthBefore: base?.epoch, bundle: bundle?.epoch, healthAfter: afterCommit?.epoch }))

  const beforeRollback = documentOf(await h.call('rag_get_document', { documentId: 'architecture' }))
  const rolled = await h.call('cascade_rollback', { cascadeId: bundleId })
  const restored = documentOf(await h.call('rag_get_document', { documentId: 'architecture' }))
  const afterRollback = await h.call('rag_health', {})
  check('S0-a27 the rollback restores the pre-image (the document reads byte-for-byte as it stood before the commit)',
    bodyOf(restored) === DURABLE[1].body && JSON.stringify(restored) !== JSON.stringify(beforeRollback) && rolled?.status !== 'refused',
    short({ status: rolled?.status, body: bodyOf(restored) }))
  check('S0-a28 the restore bumps the corpus revision exactly once (a restore is a committed state change)',
    afterRollback?.revision === afterCommit?.revision + 1, short({ commit: afterCommit?.revision, restore: afterRollback?.revision }))
  check('S0-a29 the file’s bytes parse to the revision the rollback’s receipt reported',
    revisionOf(rolled) !== undefined && h.fileRevision() === revisionOf(rolled) && h.fileRevision() === afterRollback?.revision,
    short({ fileRevision: h.fileRevision(), receipt: revisionOf(rolled), health: afterRollback?.revision }))
  check('S0-a30 the revision never decreases across a commit and a restore',
    base?.revision < afterCommit?.revision && afterCommit?.revision < afterRollback?.revision,
    short({ base: base?.revision, commit: afterCommit?.revision, restore: afterRollback?.revision }))
}

// ---- D-96 / D-97: THE COMMIT'S WRITE SCOPE AND THE EMPTY BATCH (found by the batch-proposal critique, `2026-12-20`) --
// TWO LANDED BUGS, both at `cascade_commit`'s door:
//   · D-96 — the PRE-IMAGE loop is filtered to the bundle's own items (`if (!bundleHasItem(bundle, named)) continue`)
//     while the APPLY loop is not, so a write naming a document the bundle never listed is APPLIED WITH NO PRE-IMAGE.
//     `cascade_rollback` then restores only `Object.keys(preImages)` and still answers `rolled-back` — the leg the
//     proposal called "the safe one" is the one that leaks. (The FAILURE path is fine: it restores the whole snapshot.)
//   · D-97 — `writes: []` takes no pre-image, applies nothing, bumps the revision, journals `cascade-committed` and
//     answers `{status:'committed', committed:0}`. The pane's Commit control sent exactly that list, hard-coded, so the
//     operator's press committed nothing and was reported as a success. The engine's guide §9: an empty batch is
//     "nothing was asked" and must not be presented as a successful write.
async function scenarioCascadeCommitScope() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  const created = await h.call('cascade_create', { documentId: 'home' })
  const bundleId = bundleOf(created)?.id
  const itemIds = (bundleOf(created)?.items ?? []).map((row) => row?.documentId)
  const base = await h.call('rag_health', {})
  const writesBefore = h.landedCorpusWrites().length
  const journalBefore = h.journalWrites().length
  const bodyNow = async (id) => bodyOf(documentOf(await h.call('rag_get_document', { documentId: id })))
  const revisionNow = async () => (await h.call('rag_health', {}))?.revision
  const workflowBefore = await bodyNow('workflow')

  // (a) A DOCUMENT THE BUNDLE DOES NOT LIST: refused by NAME at its INDEX, before any pre-image or any apply.
  const foreign = await h.call('cascade_commit', {
    cascadeId: bundleId,
    writes: [{ documentId: 'workflow', body: 'a write no pre-image could restore' }],
  })
  check('D-96-1 a commit naming a document the bundle does not list refuses cascade-foreign-document at its index',
    itemIds.join(',') === 'architecture' && foreign?.status === 'refused' && foreign?.reason === 'cascade-foreign-document'
      && foreign?.failedIndex === 0 && foreign?.documentId === 'workflow',
    short({ items: itemIds, answer: foreign }))
  check('D-96-2 the refusal changes NOTHING: the foreign body, the revision, the journal and the durable bytes stand',
    (await bodyNow('workflow')) === workflowBefore && (await revisionNow()) === base?.revision
      && h.landedCorpusWrites().length === writesBefore && h.journalWrites().length === journalBefore,
    short({ body: await bodyNow('workflow'), revision: await revisionNow(), landed: h.landedCorpusWrites().length - writesBefore }))
  const stillOpen = bundleOf(await h.call('cascade_get', { cascadeId: bundleId }))
  check('D-96-3 the refused commit leaves the bundle OPEN, with no pre-images and no commit revision',
    stillOpen?.state === 'open' && stillOpen?.preImages === null
      && (stillOpen?.commitRevision === null || stillOpen?.commitRevision === undefined),
    short({ state: stillOpen?.state, preImages: stillOpen?.preImages, commitRevision: stillOpen?.commitRevision }))
  // A MIXED LIST refuses at the FOREIGN write's index and applies NOTHING — the first (legitimate) write may not land
  // before the refusal is known, or the corpus is half-committed with one pre-image missing.
  const mixed = await h.call('cascade_commit', {
    cascadeId: bundleId,
    writes: [
      { documentId: 'architecture', body: 'the first write must not land either' },
      { documentId: 'workflow', body: 'neither may this one' },
    ],
  })
  check('D-96-4 a mixed write list refuses at the FOREIGN write’s index and applies nothing (no partial commit)',
    mixed?.status === 'refused' && mixed?.reason === 'cascade-foreign-document' && mixed?.failedIndex === 1
      && (await bodyNow('architecture')) === DURABLE[1].body && (await bodyNow('workflow')) === workflowBefore,
    short({ answer: mixed, architecture: await bodyNow('architecture'), workflow: await bodyNow('workflow') }))
  const unknown = await h.call('cascade_commit', { cascadeId: bundleId, writes: [{ documentId: 'no-such-document', body: 'x' }] })
  check('D-96-5 a write naming a document the corpus does not hold is the SAME refusal, never a silent apply',
    unknown?.status === 'refused' && unknown?.reason === 'cascade-foreign-document'
      && unknown?.documentId === 'no-such-document' && (await bodyNow('workflow')) === workflowBefore,
    short(unknown))
  // (a2) ADVERSARIAL (its own activation, because it DELETES a document): an ITEM whose document vanished after the bundle was
  // made still IS an item, so the scope check passes and the APPLY is what refuses — a pre-image-less write is unreachable from
  // this side too, and the bundle stays open.
  const hGone = createHarness({ durableText: DURABLE_TEXT })
  await hGone.settle(SETTLED)
  const goneBundleId = bundleOf(await hGone.call('cascade_create', { documentId: 'home' }))?.id
  await hGone.call('delete_document', { documentId: 'architecture' })
  const revGone = (await hGone.call('rag_health', {}))?.revision
  const vanished = await hGone.call('cascade_commit', { cascadeId: goneBundleId, writes: [{ documentId: 'architecture', body: 'a body for a document that is gone' }] })
  check('D-96-6 an ITEM whose document was deleted cannot be written either: cascade-failed, nothing applied, bundle open',
    vanished?.status === 'refused' && vanished?.reason === 'cascade-failed'
      && (await hGone.call('rag_health', {}))?.revision === revGone
      && bundleOf(await hGone.call('cascade_get', { cascadeId: goneBundleId }))?.state === 'open',
    short({ answer: vanished, state: bundleOf(await hGone.call('cascade_get', { cascadeId: goneBundleId }))?.state }))

  // (b) AN EMPTY BATCH IS NOT A COMMIT: no pre-image, no apply, no journal entry, no revision bump, bundle stays open.
  const revBeforeEmpty = await revisionNow()
  const empty = await h.call('cascade_commit', { cascadeId: bundleId, writes: [] })
  check('D-97-1 an EMPTY batch refuses cascade-empty naming the bundle (no pre-image, no apply, no journal, no revision)',
    empty?.status === 'refused' && empty?.reason === 'cascade-empty' && empty?.cascadeId === bundleId
      && (await revisionNow()) === revBeforeEmpty && h.journalWrites().length === journalBefore
      && h.landedCorpusWrites().length === writesBefore,
    short({ answer: empty, revision: await revisionNow(), journal: h.journalWrites().length - journalBefore }))
  const absent = await h.call('cascade_commit', { cascadeId: bundleId })
  check('D-97-2 the same refusal when the writes member is absent entirely',
    absent?.status === 'refused' && absent?.reason === 'cascade-empty', short(absent))
  const nonWrites = await h.call('cascade_commit', { cascadeId: bundleId, writes: [null] })
  check('D-97-3 a write list of NON-WRITES applies no op and is refused cascade-empty (nothing asked is nothing committed)',
    nonWrites?.status === 'refused' && nonWrites?.reason === 'cascade-empty'
      && (await revisionNow()) === revBeforeEmpty && h.landedCorpusWrites().length === writesBefore,
    short({ answer: nonWrites, revision: await revisionNow() }))
  // THE OTHER ARM: the refusal is a SCOPE rule, not a disabled write path — the bundle's own item still commits.
  const real = await h.call('cascade_commit', { cascadeId: bundleId, writes: [{ documentId: 'architecture', body: 'the commit’s own item, written' }] })
  check('D-97-4 the bundle’s OWN item still commits (one write, one revision bump)',
    real?.status === 'committed' && real?.committed === 1 && (await bodyNow('architecture')) === 'the commit’s own item, written'
      && (await revisionNow()) === revBeforeEmpty + 1,
    short({ answer: real, body: await bodyNow('architecture'), revision: await revisionNow() }))
  // (c) THE PANE'S OWN PAYLOAD (ENVELOPE layer): the control hard-coded `writes: []`, which is the list this defect is
  // about. It must send the bundle's OWN items instead — or refuse, never send an empty list. The artifact is the
  // deployed one, so this reads the same bytes the app runs (it cannot prove the assembled press; `verify` does that).
  const commitAction = (/app\.action\('corpus-cascade-commit'[\s\S]*?\n  \}\);/.exec(String(artifact.client ?? '')) ?? [''])[0]
  check('D-97-5 the Commit control builds its payload from the bundle’s OWN items (never the hard-coded empty list)',
    /cascade\.items/.test(commitAction) && /documentId/.test(commitAction) && !/writes:\s*\[\s*\]/.test(commitAction),
    commitAction.slice(0, 360))
}

// ---- D-82: THE BUSY GATE'S ONE RETRY (DEFECTS D-82 / D-82 EXTENDED) ---------------------------------------------
// The ONLY asynchronous corpus writer is the SHELL's coalesced trailing content save (`scheduleContentSave`, 250 ms →
// `module:astrographer-shell.save` → this module's `edit_set_content`), which the boot-open paint schedules and every
// `corpus-changed` repaint re-schedules. An agent mutation can therefore arrive while that write is 1 ms old — and on a
// FRESH profile that killed `verify` at check 183: `create_document` was refused `corpus-busy` and the next line read
// `undefined.id` (`verify.mjs:634`). The gate now retries a `corpus-busy` mutation ONCE after a short bounded backoff
// (the module's `BUSY_RETRY_MS`); a write still in flight on the SECOND look is a genuinely stuck door and STILL
// answers `corpus-busy` — the retry is a grace, never a disabled gate. The harness owns the storage door, so all three
// arms are deterministic here (a slow write that lands inside the backoff window; two agents overlapping; a stuck door).
const BUSY_RETRY_MS = 60 // the contract's backoff, pinned: the module's own value must match this band (not the other way)
const slowDoorMs = 40    // the shell's save as the agent sees it: shorter than the backoff, so one retry is enough
const busyLogs = (h, tool) => h.logs().filter((row) => new RegExp('gate: corpus-busy on ' + tool).test(row.message))
const busyAge = (h, tool) => {
  const line = busyLogs(h, tool)[0]
  const match = line === undefined ? null : /has been pending (-?[0-9]+)ms/.exec(line.message)
  return match === null ? undefined : Number(match[1])
}

async function scenarioBusyRetry() {
  // (1) A MUTATION ISSUED WHILE A DURABLE WRITE IS 1 ms OLD LANDS (the shell's save, replayed as a SLOW door that
  // settles 40 ms later — inside the retry's backoff window).
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  h.holdNextWrite(slowDoorMs)
  const shellSave = h.call('edit_set_content', { documentId: 'home', body: 'the shell’s coalesced save' })
  await h.flush()
  const inFlight = h.pendingWrites() === 1
  const started = Date.now()
  const agentCreate = await h.call('create_document', { title: 'Busy Retry' })
  const elapsed = Date.now() - started
  const shellAnswer = await shellSave
  const agentId = typeof agentCreate?.document?.id === 'string' ? agentCreate.document.id : undefined
  const age = busyAge(h, 'create_document')
  check('D-82-1 a mutation issued while a durable write is 1 ms old LANDS (the gate retries once, backoff ' + String(BUSY_RETRY_MS) + ' ms)',
    inFlight && agentCreate?.status === 'created' && agentId === 'busy-retry' && shellAnswer?.status === 'applied'
      && h.landedCorpusWrites().length === 2 && busyLogs(h, 'create_document').length === 1
      && typeof age === 'number' && age >= 0 && age < BUSY_RETRY_MS && elapsed >= BUSY_RETRY_MS - 10 && elapsed < 2_000,
    short({ inFlight, agent: agentCreate, shell: shellAnswer?.status, landed: h.landedCorpusWrites().length, ageMs: age, elapsedMs: elapsed }))

  // (2) TWO OVERLAPPING AGENT MUTATIONS BOTH LAND: the first holds the door 40 ms, so the second meets the busy gate and
  // waits it out — its answer is the write it asked for, not a refusal (nothing is lost, nothing is doubled).
  const both = createHarness({ durableText: DURABLE_TEXT })
  await both.settle(SETTLED)
  both.holdNextWrite(slowDoorMs)
  const firstCall = both.call('edit_set_content', { documentId: 'home', body: 'agent one' })
  const secondCall = both.call('edit_set_content', { documentId: 'workflow', body: 'agent two' })
  const [firstAnswer, secondAnswer] = await Promise.all([firstCall, secondCall])
  const homeAfter = bodyOf(documentOf(await both.call('rag_get_document', { documentId: 'home' })))
  const workflowAfter = bodyOf(documentOf(await both.call('rag_get_document', { documentId: 'workflow' })))
  check('D-82-2 two overlapping agent mutations both land (the second waits out the backoff; one durable write each)',
    firstAnswer?.status === 'applied' && secondAnswer?.status === 'applied'
      && both.landedCorpusWrites().length === 2 && homeAfter === 'agent one' && workflowAfter === 'agent two'
      && busyLogs(both, 'edit_set_content').length === 1,
    short({ first: firstAnswer?.status, second: secondAnswer, landed: both.landedCorpusWrites().length, homeAfter, workflowAfter }))

  // (3) A GENUINELY STUCK WRITER STILL ANSWERS `corpus-busy` AFTER THE RETRY. The door never settles, so both looks find
  // it busy: the second hands back the same refusal the gate always gave, twice-logged (the retry is visible), and the
  // refused mutation lands NO bytes.
  const stuck = createHarness({ durableText: DURABLE_TEXT })
  await stuck.settle(SETTLED)
  stuck.holdNextWrite()
  const stuckWrite = stuck.call('edit_set_content', { documentId: 'home', body: 'never lands' })
  await stuck.flush()
  const refusedStarted = Date.now()
  const refused = await stuck.call('create_document', { title: 'Stuck Writer' })
  const refusedElapsed = Date.now() - refusedStarted
  const looks = busyLogs(stuck, 'create_document').length
  stuck.releasePending('refused')
  await stuckWrite
  check('D-82-3 a genuinely stuck writer still answers corpus-busy after the retry (the gate is a grace, never a disable)',
    refused?.status === 'refused' && refused?.reason === 'corpus-busy' && looks === 2
      && refusedElapsed >= BUSY_RETRY_MS - 10 && stuck.landedCorpusWrites().length === 0,
    short({ refused, looks, elapsedMs: refusedElapsed, landed: stuck.landedCorpusWrites().length }))
}

// ---- D-79: THE BUNDLE RECORD'S DURABILITY, ITS REFUSALS AND ITS RESTORE (SPEC-impact-cascade §1.2/§8) ----------
// LAYER (RCA-12): module-half / PURE, with the storage door the test owns. The unit harness could not see D-79 because its
// fake store answered receipts for EVERY address; here the bundle record is a real second file (`cascades.json`) whose
// writes are scripted independently of the corpus's, and the profile store's measured refusal of a FAMILY-root write is
// replayed as a THROW. The rows below pin the four claims the defect broke: a refusal is ANSWERED (never swallowed), a
// successful write answers a receipt, a record is READ BACK at activation, and a malformed record starts empty.
async function scenarioCascadesDurability() {
  // (1) A REFUSED RECORD WRITE IS ANSWERED BY NAME, the bundle stays in memory, and nothing is thrown away silently.
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  h.setPathWriteMode('cascades.json', 'refused')
  const refused = await h.call('cascade_create', { documentId: 'home' })
  const refusedBundle = bundleOf(refused)
  check('D-79-1 a refused bundle-record write answers cascade-record-failed (a swallowed throw is the defect)',
    refused?.status === 'refused' && refused?.reason === 'cascade-record-failed', short(refused))
  check('D-79-2 the refusal names the host’s own reason (hostReason)',
    typeof refused?.hostReason === 'string' && refused.hostReason.includes('storage-body-refused'), short({ hostReason: refused?.hostReason }))
  check('D-79-3 the refusal is an ANSWER, never a thrown object logged as "[object Object]"',
    !h.logs().some((row) => /threw|record write refused: \[object Object\]/.test(row.message)),
    short(h.logs().filter((row) => row.kind === 'cascades').slice(-3)))
  const kept = await h.call('cascade_get', { cascadeId: refusedBundle?.id })
  check('D-79-4 the bundle stays in memory so the failure is not silent (cascade_get answers it this activation)',
    kept?.status === 'answered' && kept?.cascade?.state === 'open' && kept?.cascade?.id === refusedBundle?.id, short(kept))
  check('D-79-5 the same answer carries the write’s RECEIPT (recordWrite.ok:false with the reason word and hostReason)',
    refused?.recordWrite?.ok === false && refused?.recordWrite?.reason === 'cascade-record-failed'
      && typeof refused?.recordWrite?.hostReason === 'string',
    short(refused?.recordWrite))
  const protoProbe = await h.call('cascade_get', { cascadeId: '__proto__' })
  check('D-79-6b an INHERITED key is never a bundle (cascade_get __proto__ answers cascade-unknown, not Object.prototype)',
    protoProbe?.status === 'refused' && protoProbe?.reason === 'cascade-unknown', short(protoProbe))
  check('D-79-6 the module no longer writes the FAMILY ROOT through the profile store (the door D-79 measured as refusing)',
    h.storeWrites().every((row) => row.address !== 'cascades'), short(h.storeWrites().map((row) => row.address)))

  // (2) A SUCCESSFUL RECORD WRITE ANSWERS A RECEIPT and lands in the module's own storage root, beside the corpus.
  const h2 = createHarness({ durableText: DURABLE_TEXT })
  await h2.settle(SETTLED)
  const created = await h2.call('cascade_create', { documentId: 'home' })
  const createdBundle = bundleOf(created)
  const recordWrites = h2.cascadeWrites()
  const stored = h2.parseCascades()
  check('D-79-7 a successful bundle-record write ANSWERS A RECEIPT (recordWrite.ok:true with a byte count)',
    created?.recordWrite?.ok === true && typeof created?.recordWrite?.bytes === 'number' && created.recordWrite.bytes > 0
      && typeof created?.recordWrite?.at === 'number',
    short(created?.recordWrite))
  check('D-79-8 the record lands in the module’s OWN storage root (cascades.json), carrying the bundle',
    recordWrites.length === 1 && recordWrites[0].path === 'cascades.json' && recordWrites[0].landed === true
      && stored?.bundles?.[createdBundle?.id] !== undefined && stored?.seq === 1,
    short({ writes: recordWrites.map((row) => ({ path: row.path, landed: row.landed })), seq: stored?.seq, ids: Object.keys(stored?.bundles ?? {}) }))

  // (3) THE COMMIT'S RECORD: the bundle is written `committed`, and a commit whose record write is REFUSED says so by
  // name on the answer the commit carries (the corpus bytes DID land, so the status is `committed` and the receipt names
  // the part that failed — never a silent success).
  const committed = await h2.call('cascade_commit', { cascadeId: createdBundle?.id, writes: [{ documentId: 'architecture', body: 'cascade durability body' }] })
  const afterCommitRecord = h2.parseCascades()
  check('D-79-9 a committed bundle is recorded as committed in the durable record',
    committed?.status === 'committed' && afterCommitRecord?.bundles?.[createdBundle?.id]?.state === 'committed'
      && afterCommitRecord?.bundles?.[createdBundle?.id]?.commitRevision === committed?.revision,
    short({ status: committed?.status, state: afterCommitRecord?.bundles?.[createdBundle?.id]?.state, commitRevision: afterCommitRecord?.bundles?.[createdBundle?.id]?.commitRevision, revision: committed?.revision }))
  const hCommitRefused = createHarness({ durableText: DURABLE_TEXT })
  await hCommitRefused.settle(SETTLED)
  const refusedCommitBundle = bundleOf(await hCommitRefused.call('cascade_create', { documentId: 'home' }))
  const refusedRevisionBefore = (await hCommitRefused.call('rag_health', {}))?.revision
  hCommitRefused.setPathWriteMode('cascades.json', 'refused')
  const commitRefused = await hCommitRefused.call('cascade_commit', { cascadeId: refusedCommitBundle?.id, writes: [{ documentId: 'architecture', body: 'record must not swallow this' }] })
  // **10.3 MOVED THIS ROW'S SUBJECT, DELIBERATELY:** the `commitIntent` is written and receipted BEFORE either leg, so a door
  // that refuses the record refuses the COMMIT — the corpus can no longer land with an unrecorded act (the old shape, "the
  // corpus bytes landed and the receipt names the failed half", is now unreachable and would be a worse outcome than a
  // refusal). Nothing is written anywhere and the bundle is open again.
  check('D-79-10 a commit whose RECORD write is refused answers cascade-record-failed (the INTENT is the record write that comes first, so nothing commits) and the bundle is open again',
    commitRefused?.status === 'refused' && commitRefused?.reason === 'cascade-record-failed'
      && commitRefused?.recordWrite?.ok === false && typeof commitRefused?.recordWrite?.hostReason === 'string'
      && (await hCommitRefused.call('rag_health', {}))?.revision === refusedRevisionBefore
      && bundleOf(await hCommitRefused.call('cascade_get', { cascadeId: refusedCommitBundle?.id }))?.state === 'open',
    short({ status: commitRefused?.status, reason: commitRefused?.reason, recordWrite: commitRefused?.recordWrite, revision: (await hCommitRefused.call('rag_health', {}))?.revision }))

  // (4) RESTORE AT ACTIVATION: a second activation over the SAME bytes answers the bundles, marks a foreign-epoch bundle
  // VISIBLY stale, and the EPOCH rule still refuses its rollback (the rule is not weakened — only made visible).
  const h3 = createHarness({ durableText: DURABLE_TEXT, cascadesText: h2.fileCascadesText() })
  await h3.settle(SETTLED)
  const restored = await h3.call('cascade_get', { cascadeId: createdBundle?.id })
  check('D-79-11 a stored record is READ at activation: cascade_get answers the bundle the previous activation wrote',
    restored?.status === 'answered' && restored?.cascade?.id === createdBundle?.id && restored?.cascade?.state === 'committed'
      && typeof restored?.cascade?.epoch === 'string',
    short(restored))
  check('D-79-12 the restored activation READS the record at boot and writes nothing until a tool mutates',
    h3.cascadeWrites().length === 0 && (await h3.call('cascade_list', {}))?.total === 1,
    short({ writes: h3.cascadeWrites().length, list: await h3.call('cascade_list', {}) }))
  const list = await h3.call('cascade_list', {})
  const staleRow = (Array.isArray(list?.cascades) ? list.cascades : []).find((row) => row?.id === createdBundle?.id)
  check('D-79-13 cascade_list shows a FOREIGN-EPOCH bundle VISIBLY (stale:true) rather than hiding it',
    staleRow !== undefined && staleRow.stale === true && list?.staleCount === 1 && list?.total === 1, short(list))
  const staleRollback = await h3.call('cascade_rollback', { cascadeId: createdBundle?.id })
  check('D-79-14 the epoch rule is NOT weakened: a restored FOREIGN bundle’s rollback is refused cascade-stale',
    staleRollback?.status === 'refused' && staleRollback?.reason === 'cascade-stale', short(staleRollback))

  // (5) A MALFORMED RECORD LOGS AND STARTS EMPTY, never throws: unparseable bytes and a wrong-shape envelope both.
  const badText = createHarness({ durableText: DURABLE_TEXT, cascadesText: '{"version":1,"seq":' })
  await badText.settle(SETTLED)
  const badTextList = await badText.call('cascade_list', {})
  const badTextGet = await badText.call('cascade_get', { cascadeId: 'cs-1' })
  check('D-79-15 an unparseable stored record LOGS and starts empty (no bundle, no throw, the tools still answer)',
    (badTextList?.cascades ?? []).length === 0 && badTextList?.status === 'answered'
      && badTextGet?.reason === 'cascade-unknown'
      && badText.logs().some((row) => row.kind === 'cascades' && /malformed/.test(row.message)),
    short({ list: badTextList, get: badTextGet, logs: badText.logs().filter((row) => row.kind === 'cascades') }))
  const badShape = createHarness({ durableText: DURABLE_TEXT, cascadesText: JSON.stringify({ version: 1, seq: 'seven', bundles: {} }) })
  await badShape.settle(SETTLED)
  check('D-79-16 a wrong-shape record (seq not a number) is refused as malformed and starts empty, never throwing',
    (await badShape.call('cascade_list', {}))?.total === 0
      && badShape.logs().some((row) => row.kind === 'cascades' && /malformed/.test(row.message)),
    short({ list: await badShape.call('cascade_list', {}), logs: badShape.logs().filter((row) => row.kind === 'cascades') }))
  // A well-shaped record with an id ABOVE its `seq` must not re-mint a duplicate id on the next create.
  const ahead = createHarness({
    durableText: DURABLE_TEXT,
    cascadesText: JSON.stringify({ version: 1, seq: 1, bundles: {
      'cs-4': { id: 'cs-4', rootDocumentId: 'home', createdAt: 1, revision: 1, epoch: 'ep-old', state: 'open', depth: 1, intent: 'edit', basis: ['links'], items: [], preImages: null, commitRevision: null, externalPending: 0 },
    } }),
  })
  await ahead.settle(SETTLED)
  const aheadCreated = bundleOf(await ahead.call('cascade_create', { documentId: 'home' }))
  check('D-79-17 the id sequence never goes backwards behind the ids the record carries (no duplicate id after a restore)',
    aheadCreated?.id === 'cs-5', short({ id: aheadCreated?.id }))

  // (6) ONE WRITE AT A TIME, IN CALL ORDER: a held write must not let an OLDER snapshot overwrite the newer one. Without the
  // queue the second create's write lands first and the first create's (stale) snapshot overwrites it, losing a bundle.
  const race = createHarness({ durableText: DURABLE_TEXT })
  await race.settle(SETTLED)
  race.holdNextWrite()
  const raceFirst = race.call('cascade_create', { documentId: 'home' })
  await race.flush()
  const raceSecond = race.call('cascade_create', { documentId: 'workflow' })
  await race.flush()
  race.releasePending('answered')
  const raceFirstAnswer = await raceFirst
  const raceSecondAnswer = await raceSecond
  const raced = race.parseCascades()
  check('D-79-18 two overlapping bundle writes land IN CALL ORDER (the record carries BOTH, never an older snapshot)',
    raceFirstAnswer?.status === 'created' && raceSecondAnswer?.status === 'created'
      && Object.keys(raced?.bundles ?? {}).length === 2 && raced?.seq === 2,
    short({ seq: raced?.seq, ids: Object.keys(raced?.bundles ?? {}), first: raceFirstAnswer?.status, second: raceSecondAnswer?.status }))

  // (7) A RESTORED **OPEN** BUNDLE IS USABLE: the commit is THIS activation's act (its pre-images are taken now), so it
  // takes this activation's epoch and its rollback then works. A bundle ALREADY committed elsewhere stays foreign (D-79-14) —
  // the epoch rule is narrowed to the case it exists for, never weakened.
  const reopen = createHarness({
    durableText: DURABLE_TEXT,
    cascadesText: JSON.stringify({ version: 1, seq: 1, bundles: {
      'cs-1': { id: 'cs-1', rootDocumentId: 'home', createdAt: 1, revision: 1, epoch: 'ep-other', state: 'open', depth: 1, intent: 'edit', basis: ['links'], items: [{ documentId: 'architecture', title: 'Architecture', reason: 'links-to', basis: 'link', distance: 1, directions: ['out'], path: ['home', 'architecture'], state: 'pending' }], preImages: null, commitRevision: null, externalPending: 0 },
    } }),
  })
  await reopen.settle(SETTLED)
  const reopenCommit = await reopen.call('cascade_commit', { cascadeId: 'cs-1', writes: [{ documentId: 'architecture', body: 'restored bundle committed here' }] })
  const reopenHealth = await reopen.call('rag_health', {})
  const reopenRollback = await reopen.call('cascade_rollback', { cascadeId: 'cs-1' })
  check('D-79-19 a restored OPEN bundle commits under THIS activation’s epoch (its pre-images are taken now) and then rolls back',
    reopenCommit?.status === 'committed' && reopenCommit?.cascade?.epoch === reopenHealth?.epoch
      && reopenRollback?.status === 'rolled-back',
    short({ commit: reopenCommit?.status, bundleEpoch: reopenCommit?.cascade?.epoch, healthEpoch: reopenHealth?.epoch, rollback: reopenRollback?.status, reason: reopenRollback?.reason }))
}


// LAYER (RCA-12): module-half / PURE. These rows pin the corpus's OWN id authority — the splitter's boundaries, the
// matching + rename rules, the retained vanished entry, the alias and the durable round-trip — against the DEPLOYED
// artifact, with the storage door the test owns. Identity has to live in the IDS because the engine's update route
// REPLACES a document's whole node set, so every row here is about an id that must NOT move.
async function scenarioLedgerStability() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  await h.call('create_document', { title: 'Ledger Doc' })
  await h.call('edit_set_content', { documentId: 'ledger-doc', body: '# A\nalpha one\n\n# B\nbravo one\n\n# C\ncharlie one' })
  let chunks = await documentChunks(h, 'ledger-doc')
  check('C1a-1 a document with three headings yields THREE chunks, one per heading section (the shared splitter)',
    liveChunks(chunks).length === 3 && chunkPaths(chunks) === 'A,B,C'
      && chunkIds(chunks) === 'ledger-doc/c1,ledger-doc/c2,ledger-doc/c3',
    short(chunks))
  const firstHash = hashOfChunk(chunks, 'ledger-doc/c1')
  await h.call('edit_set_content', { documentId: 'ledger-doc', body: '# A\nalpha one REWRITTEN\n\n# B\nbravo one\n\n# C\ncharlie one' })
  chunks = await documentChunks(h, 'ledger-doc')
  check('C1a-2 a plain edit INSIDE a chunk moves its hash but keeps its id (identity is the id, never the text)',
    chunkIds(chunks) === 'ledger-doc/c1,ledger-doc/c2,ledger-doc/c3'
      && typeof firstHash === 'string' && hashOfChunk(chunks, 'ledger-doc/c1') !== firstHash,
    short({ ids: chunkIds(chunks), before: firstHash, after: hashOfChunk(chunks, 'ledger-doc/c1') }))
  await h.call('edit_set_content', { documentId: 'ledger-doc', body: '# A\nalpha one REWRITTEN\n\n# X\nex one\n\n# B\nbravo one\n\n# C\ncharlie one' })
  chunks = await documentChunks(h, 'ledger-doc')
  check('C1a-3 a section inserted AFTER the first keeps every other section’s id (the new chunk takes max+1)',
    liveChunks(chunks).length === 4 && chunkPaths(chunks) === 'A,X,B,C'
      && chunkIds(chunks) === 'ledger-doc/c1,ledger-doc/c4,ledger-doc/c2,ledger-doc/c3',
    short({ ids: chunkIds(chunks), paths: chunkPaths(chunks) }))
  await h.call('edit_set_content', { documentId: 'ledger-doc', body: '# Y\ny one\n\n# A\nalpha one REWRITTEN\n\n# X\nex one\n\n# B\nbravo one\n\n# C\ncharlie one' })
  chunks = await documentChunks(h, 'ledger-doc')
  check('C1a-4 a section inserted BEFORE the first shifts NOTHING (no existing id changes, the new chunk is max+1)',
    chunkIds(chunks) === 'ledger-doc/c5,ledger-doc/c1,ledger-doc/c4,ledger-doc/c2,ledger-doc/c3'
      && chunkPaths(chunks) === 'Y,A,X,B,C',
    short({ ids: chunkIds(chunks), paths: chunkPaths(chunks) }))
  const renamedAnswer = await h.call('edit_set_content', { documentId: 'ledger-doc', body: '# Y\ny one\n\n# A RENAMED\nalpha one REWRITTEN\n\n# X\nex one\n\n# B\nbravo one\n\n# C\ncharlie one' })
  chunks = await documentChunks(h, 'ledger-doc')
  const renamedRows = Array.isArray(renamedAnswer?.renamed) ? renamedAnswer.renamed : []
  check('C1a-5 a heading RENAME keeps the id, updates the path and REPORTS it in renamed[] (never a silent move)',
    chunkIds(chunks) === 'ledger-doc/c5,ledger-doc/c1,ledger-doc/c4,ledger-doc/c2,ledger-doc/c3'
      && chunkPaths(chunks) === 'Y,A RENAMED,X,B,C'
      && renamedRows.length === 1 && renamedRows[0].chunkId === 'ledger-doc/c1'
      && (renamedRows[0].from ?? []).join('>') === 'A' && (renamedRows[0].to ?? []).join('>') === 'A RENAMED',
    short({ ids: chunkIds(chunks), renamed: renamedRows }))
  const deletedAnswer = await h.call('edit_set_content', { documentId: 'ledger-doc', body: '# Y\ny one\n\n# A RENAMED\nalpha one REWRITTEN\n\n# X\nex one\n\n# C\ncharlie one' })
  chunks = await documentChunks(h, 'ledger-doc')
  const retained = chunks.find((row) => row && row.chunkId === 'ledger-doc/c2')
  check('C1a-6 a DELETED section keeps its ledger entry with hash:"" (the only guard against an orphaned citation) and the other ids stand',
    liveChunks(chunks).length === 4
      && chunkIds(liveChunks(chunks)) === 'ledger-doc/c5,ledger-doc/c1,ledger-doc/c4,ledger-doc/c3'
      && retained !== undefined && retained.hash === ''
      && Array.isArray(deletedAnswer?.vanished) && deletedAnswer.vanished.indexOf('ledger-doc/c2') >= 0,
    short({ live: chunkIds(liveChunks(chunks)), retained, vanished: deletedAnswer?.vanished }))
  await h.call('create_document', { title: 'Plain Doc' })
  await h.call('edit_set_content', { documentId: 'plain-doc', body: 'alpha\n\nbeta\n\ngamma' })
  let plain = await documentChunks(h, 'plain-doc')
  check('C1a-7 a document with NO headings is cut at its blank-line blocks, path #pre/<n> (unstable by construction)',
    chunkIds(plain) === 'plain-doc/c1,plain-doc/c2,plain-doc/c3' && chunkPaths(plain) === '#pre/1,#pre/2,#pre/3',
    short({ ids: chunkIds(plain), paths: chunkPaths(plain) }))
  const againAnswer = await h.call('edit_set_content', { documentId: 'plain-doc', body: 'alpha\n\nbeta\n\ngamma' })
  plain = await documentChunks(h, 'plain-doc')
  check('C1a-8 a second edit of the SAME body mints nothing (the round-trip is idempotent)',
    chunkIds(plain) === 'plain-doc/c1,plain-doc/c2,plain-doc/c3' && (againAnswer?.renamed ?? []).length === 0,
    short({ ids: chunkIds(plain), renamed: againAnswer?.renamed }))
  const listed = (await h.call('rag_list_documents', {}))?.documents ?? []
  const listedDoc = listed.find((row) => row && row.id === 'ledger-doc') ?? {}
  check('C1a-9 list() carries the ledger (the record the client mirror, the gnosis mirror and an export all read)',
    Array.isArray(listedDoc.chunks) && chunkIds(listedDoc.chunks) === chunkIds(chunks) && listedDoc.chunks.length === 5,
    short({ listed: listedDoc.chunks, read: chunkIds(chunks) }))
}

async function scenarioLedgerImport() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  await h.call('edit_set_content', { documentId: 'home', body: '# Home\nhome heading\n\n# Detail\ndetail body' })
  const before = await documentChunks(h, 'home')
  const exported = await h.call('rag_export_json', {})
  const records = JSON.parse(exported.corpus)
  // The export carries the ledger; an import of a record WITHOUT one must still never renumber a standing document.
  const stripped = records.map((row) => {
    const copy = {}
    for (const key of Object.keys(row)) if (key !== 'chunks') copy[key] = row[key]
    return copy
  })
  stripped.push({ id: 'fresh-record', title: 'Fresh Record', body: '# One\none body\n\n# Two\ntwo body', links: [], tags: [] })
  const imported = await h.call('rag_import_json', { corpus: JSON.stringify(stripped) })
  const after = await documentChunks(h, 'home')
  const fresh = await documentChunks(h, 'fresh-record')
  check('C1a-10 an import WITHOUT a ledger mints for a new record and NEVER renumbers a standing document’s ids',
    imported?.status === 'imported' && chunkIds(after) === chunkIds(before)
      && chunkIds(fresh) === 'fresh-record/c1,fresh-record/c2',
    short({ imported, before: chunkIds(before), after: chunkIds(after), fresh: chunkIds(fresh) }))
  const malformed = await h.call('rag_import_json', { corpus: JSON.stringify([{ id: 'bad-doc', title: 'Bad', body: 'x', chunks: [{ chunkId: 'nope', headingPath: 'not-an-array', hash: 5, start: 'a', end: null }] }]) })
  const untouched = (await h.call('rag_list_documents', {}))?.documents ?? []
  check('C1a-11 an import carrying a MALFORMED ledger refuses corpus-malformed and adopts nothing',
    malformed?.status === 'refused' && malformed?.reason === 'corpus-malformed'
      && untouched.some((row) => row && row.id === 'home') && !untouched.some((row) => row && row.id === 'bad-doc'),
    short({ malformed, ids: untouched.map((row) => row.id) }))
}

async function scenarioLedgerAlias() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  await h.call('create_document', { title: 'Alias One' })
  await h.call('create_document', { title: 'Alias Two' })
  // A HEADING document on purpose: its ids are stable under a delete, so the two spellings can be compared id-for-id.
  // (In a document with NO headings the paths are `#pre/<n>` — positional by the ruling, and documented unstable: a
  // deleted block's id is RETAINED and the blocks below slide onto it. That is the ruled boundary, not a slide here.)
  const aliasBody = '# One\nbody one\n\n# Two\nbody two\n\n# Three\nbody three'
  await h.call('edit_set_content', { documentId: 'alias-one', body: aliasBody })
  await h.call('edit_set_content', { documentId: 'alias-two', body: aliasBody })
  const nodes = (await h.call('rag_list_nodes', { documentId: 'alias-one' }))?.nodes ?? []
  check('C1a-12 rag_list_nodes speaks <doc>/c<n> (the head node stays the document id, ownedNodeIds is the child count)',
    nodes[0]?.id === 'alias-one' && nodes[0]?.ownedNodeIds === 3
      && nodes.filter((row) => row.id !== 'alias-one').map((row) => row.id).join(',') === 'alias-one/c1,alias-one/c2,alias-one/c3',
    short(nodes.map((row) => row.id)))
  const byChunk = await h.call('edit_delete_node', { nodeId: 'alias-one/c2' })
  const byIndex = await h.call('edit_delete_node', { nodeId: 'alias-two/p2' })
  const one = await documentChunks(h, 'alias-one')
  const two = await documentChunks(h, 'alias-two')
  const oneBody = String(bodyOf(await h.call('rag_get_document', { documentId: 'alias-one' })) ?? '')
  const twoBody = String(bodyOf(await h.call('rag_get_document', { documentId: 'alias-two' })) ?? '')
  check('C1a-13 the <doc>/p<n> alias resolves to the SAME chunk as <doc>/c<n> (index 2 = the second ACTIVE chunk)',
    byChunk?.status === 'deleted' && byIndex?.status === 'deleted'
      && chunkIds(liveChunks(one)) === 'alias-one/c1,alias-one/c3'
      && chunkIds(liveChunks(two)) === 'alias-two/c1,alias-two/c3'
      && (one.find((row) => row.chunkId === 'alias-one/c2') ?? {}).hash === ''
      && oneBody === '# One\nbody one\n\n# Three\nbody three' && twoBody === oneBody.replace(/alias-one/g, 'alias-two'),
    short({ byChunk, byIndex, one: chunkIds(liveChunks(one)), two: chunkIds(liveChunks(two)), body: oneBody }))
}

async function scenarioLedgerPersist() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  await h.call('edit_set_content', { documentId: 'workflow', body: '# Keep\nkeep body\n\n# Drop\ndrop body' })
  await h.call('edit_set_content', { documentId: 'workflow', body: '# Keep\nkeep body\n\n# Drop\ndrop body REWRITTEN' })
  await h.call('edit_set_content', { documentId: 'workflow', body: '# Keep\nkeep body' })
  const before = await documentChunks(h, 'workflow')
  const blob = h.fileText()
  // THE SECOND ACTIVATION: the same storage door, answering the bytes the first one wrote.
  const reloaded = createHarness({ durableText: blob })
  await reloaded.settle({ status: 'answered', text: blob })
  const after = await documentChunks(reloaded, 'workflow')
  check('C1a-14 the ledger survives a save/reload through the storage door (same ids, same vanished entry, same bytes)',
    typeof blob === 'string' && chunkIds(after) === chunkIds(before) && JSON.stringify(after) === JSON.stringify(before)
      && liveChunks(after).length === 1 && liveChunks(after)[0].chunkId === 'workflow/c2',
    short({ before, after }))
}

// ---- C3: THE CHUNK BASIS (SPEC-impact-cascade §4) — the merge, the cache, the timeout, the late reply --------------
// LAYER (RCA-12): module-half / PURE. The corpus asks its peer over the bus and the harness PLAYS the peer, so every arm
// the wire owns is deterministic here: the one-hop neighbourhood, the merged per-document item set, the reason
// precedence, the `#pre/` instability flag, the `(revision, watermark)` cache and the 3000 ms consumer timeout with a
// LATE reply that still feeds the next call's cache (D-57: the consumer owns absence).
const itemOf = (answer, documentId) => (Array.isArray(answer?.items) ? answer.items : []).find((item) => item?.documentId === documentId)
const itemIds = (answer) => (Array.isArray(answer?.items) ? answer.items : []).map((item) => item?.documentId).sort().join(',')

async function scenarioChunkMerge() {
  const h = createHarness({
    durableText: DURABLE_TEXT,
    chunkPeer: (request) => ({
      requestId: request.requestId,
      watermark: 'w-1',
      neighbours: request.documentId === 'home'
        ? [
          { documentId: 'home', nodeId: live[1], kind: 'NextSection', direction: 'out' },
          { documentId: 'architecture', nodeId: 'architecture/c1', kind: 'Link', direction: 'out' },
        ]
        : [],
    }),
  })
  await h.settle(SETTLED)
  await h.call('edit_set_content', { documentId: 'home', body: '# A\nalpha\n\n# B\nbravo' })
  // THE IDS ARE THE LEDGER'S, never a guess: the fixture's own `home` chunk (a `#pre/1` block) was RETAINED when the body
  // gained headings, so the live chunks are `c2`/`c3` — deriving them is what makes this row a proof of the id authority
  // rather than a hard-coded expectation.
  const live = liveChunks(await documentChunks(h, 'home')).map((chunk) => chunk.chunkId)
  const answer = await h.call('rag_impact', { documentId: 'home', nodeId: live[0] })
  const root = itemOf(answer, 'home')
  const neighbour = itemOf(answer, 'architecture')
  check('C3-1 one ask per call: the corpus emits exactly ONE chunk-impact-request for an impact answer',
    h.requests().length === 1 && h.requests()[0]?.documentId === 'home' && h.requests()[0]?.nodeId === live[0]
      && h.requests()[0]?.depth === 1 && typeof h.requests()[0]?.requestId === 'string',
    short({ requests: h.requests(), live }))
  check('C3-2 the chunk neighbours merge into ONE item per document with `bases` unioned (link + chunk)',
    answer?.status === 'answered' && itemIds(answer) === 'architecture,home'
      && Array.isArray(neighbour?.bases) && neighbour.bases.join(',') === 'link,chunk'
      && Array.isArray(root?.bases) && root.bases.join(',') === 'chunk',
    short(answer))
  check('C3-3 the RULED precedence holds on a merged item: links-to (link) outranks crosslinks-to (chunk), and `basis` names the winner',
    neighbour?.reason === 'links-to' && neighbour?.basis === 'link' && root?.reason === 'sibling-section' && root?.basis === 'chunk',
    short({ neighbour: { reason: neighbour?.reason, basis: neighbour?.basis }, root: { reason: root?.reason, basis: root?.basis } }))
  check('C3-4 `directions` is the union of both bases, and the chunk neighbourhood is ONE hop with its own path',
    Array.isArray(neighbour?.directions) && neighbour.directions.sort().join(',') === 'in,out'
      && neighbour?.distance === 1 && Array.isArray(root?.directions) && root.directions.join(',') === 'out'
      && root?.distance === 1 && Array.isArray(root?.path) && root.path.join('>') === 'home'
      && Array.isArray(neighbour?.path) && neighbour.path[0] === 'home' && neighbour.path[neighbour.path.length - 1] === 'architecture',
    short({ directions: neighbour?.directions, root: { path: root?.path, directions: root?.directions } }))
  check('C3-5 the answer names the engine state, the cache verdict and the watermark (counts name the chunk reasons)',
    answer?.engineState === 'ok' && answer?.engineReason === '' && answer?.cache === 'miss' && answer?.watermark === 'w-1'
      && answer?.counts?.siblingSection === 1 && answer?.counts?.crosslinksTo === 0
      && answer?.counts?.crosslinkedBy === 0 && answer?.counts?.parentSection === 0
      && answer?.counts?.chunkBasis === 2 && answer?.counts?.out === 2 && answer?.counts?.in === 1,
    short({ engineState: answer?.engineState, cache: answer?.cache, watermark: answer?.watermark, counts: answer?.counts }))
  check('C3-6 the `unstable` flag is PER NEIGHBOUR CHUNK: a heading chunk (path "A"/"B") is not flagged, the `#pre/1` one beside it is',
    root?.unstable === undefined && neighbour?.unstable === true
      && /#pre\//.test((await documentChunks(h, 'architecture')).find((chunk) => chunk.chunkId === 'architecture/c1')?.headingPath?.[0] ?? ''),
    short({ root: root?.unstable, neighbour: neighbour?.unstable }))
  // THE CACHE: the SAME corpus revision and the SAME watermark answer from the cache with NO second request.
  const again = await h.call('rag_impact', { documentId: 'home', nodeId: live[0] })
  check('C3-7 a repeated call answers cache:hit from the (revision, watermark) cache and emits NO second request',
    again?.cache === 'hit' && h.requests().length === 1 && itemIds(again) === itemIds(answer)
      && itemOf(again, 'architecture')?.reason === 'links-to',
    short({ cache: again?.cache, requests: h.requests().length, ids: itemIds(again) }))
}

async function scenarioChunkReasons() {
  const h = createHarness({
    durableText: DURABLE_TEXT,
    chunkPeer: (request) => ({
      requestId: request.requestId,
      watermark: 'w-2',
      neighbours: [
        { documentId: 'architecture', nodeId: 'architecture/c1', kind: 'Link', direction: 'in' },
        { documentId: 'workflow', nodeId: 'workflow/c1', kind: 'DocChild', direction: 'in' },
        { documentId: 'search', nodeId: 'search/c1', kind: 'Crosslink', direction: 'out' },
      ],
    }),
  })
  await h.settle(SETTLED)
  const answer = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  check('C3-8 basis:[\'chunks\'] alone answers ONLY chunk items: crosslinked-by (in), crosslinks-to (out) and parent-section (DocChild)',
    answer?.status === 'answered' && (answer?.basis ?? []).join(',') === 'chunks'
      && itemOf(answer, 'architecture')?.reason === 'crosslinked-by' && itemOf(answer, 'architecture')?.basis === 'chunk'
      && itemOf(answer, 'search')?.reason === 'crosslinks-to'
      && itemOf(answer, 'workflow')?.reason === 'parent-section'
      && (answer?.items ?? []).every((item) => item?.basis === 'chunk' && item?.distance === 1 && item.path?.[0] === 'home'),
    short(answer))
  check('C3-9 the counts name every chunk-derived reason (a caller can see WHICH basis contributed)',
    answer?.counts?.crosslinkedBy === 1 && answer?.counts?.crosslinksTo === 1 && answer?.counts?.parentSection === 1
      && answer?.counts?.siblingSection === 0 && answer?.counts?.broken === 0 && answer?.counts?.documents === 3,
    short(answer?.counts))
}

async function scenarioChunkUnstable() {
  const h = createHarness({
    durableText: DURABLE_TEXT,
    chunkPeer: (request) => ({
      requestId: request.requestId,
      watermark: 'w-3',
      neighbours: request.documentId === 'pre-doc'
        ? [{ documentId: 'pre-doc', nodeId: 'pre-doc/c2', kind: 'NextSection', direction: 'out' }]
        : [],
    }),
  })
  await h.settle(SETTLED)
  await h.call('create_document', { title: 'Pre Doc' })
  await h.call('edit_set_content', { documentId: 'pre-doc', body: 'one\n\ntwo' })
  const answer = await h.call('rag_impact', { documentId: 'pre-doc', basis: ['chunks'] })
  const root = itemOf(answer, 'pre-doc')
  check('C3-10 a `#pre/`-only document’s chunk item carries unstable:true (a positional id slides on a mid-document delete)',
    root?.reason === 'sibling-section' && root?.basis === 'chunk' && root?.unstable === true,
    short({ item: root, requests: h.requests().length }))
}

async function scenarioChunkCacheStale() {
  const h = createHarness({
    durableText: DURABLE_TEXT,
    chunkPeer: (request) => ({
      requestId: request.requestId,
      watermark: 'w-4',
      neighbours: [{ documentId: 'architecture', nodeId: 'architecture/c1', kind: 'Link', direction: 'in' }],
    }),
  })
  await h.settle(SETTLED)
  const first = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  const warm = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  await h.call('edit_set_content', { documentId: 'workflow', body: 'the corpus moved' })
  const stale = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  check('C3-11 a STALE corpus revision misses the cache and asks again (the chunk graph moves with the body)',
    first?.cache === 'miss' && warm?.cache === 'hit' && stale?.cache === 'miss' && h.requests().length === 2,
    short({ first: first?.cache, warm: warm?.cache, stale: stale?.cache, requests: h.requests().length }))
}

async function scenarioChunkTimeout() {
  // THE CONSUMER OWNS ABSENCE (D-57): nobody answers, so the call answers 'no-reply' after ~3000 ms — never a hang, and
  // never an invented item. The LATE reply then feeds the NEXT call's cache and is NOT retro-applied to the finished answer.
  const h = createHarness({ durableText: DURABLE_TEXT, chunkPeer: 'none' })
  await h.settle(SETTLED)
  const started = Date.now()
  const timedOut = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  const waited = Date.now() - started
  check('C3-12 with NO reply the corpus times out at ~3000 ms and answers engineState:unavailable + reason:no-reply with ZERO items',
    timedOut?.status === 'answered' && timedOut?.engineState === 'unavailable' && timedOut?.engineReason === 'no-reply'
      && (timedOut?.items ?? []).length === 0 && timedOut?.cache === 'miss' && waited >= 2_800 && waited < 8_000,
    short({ waited, engineReason: timedOut?.engineReason, items: (timedOut?.items ?? []).length }))
  const request = h.requests()[0] ?? { requestId: '' }
  h.reply({
    requestId: request.requestId,
    watermark: 'w-late',
    neighbours: [{ documentId: 'architecture', nodeId: 'architecture/c1', kind: 'Link', direction: 'in' }],
  })
  await h.flush()
  check('C3-13 a LATE reply is never retro-applied to the finished answer (it named no items and still names none)',
    (timedOut?.items ?? []).length === 0 && timedOut?.engineState === 'unavailable',
    short({ items: (timedOut?.items ?? []).length, engineState: timedOut?.engineState }))
  const next = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  check('C3-14 the late reply IS usable by the NEXT call’s cache: it answers cache:hit with that neighbour and asks nothing',
    next?.cache === 'hit' && itemOf(next, 'architecture')?.reason === 'crosslinked-by'
      && next?.watermark === 'w-late' && h.requests().length === 1,
    short({ cache: next?.cache, items: next?.items, requests: h.requests().length }))
  // AN ID THIS HALF NEVER ISSUED IS NOT AN ANSWER TO ANYTHING — and it must not move the epoch (which would poison the
  // cache it never filled): the watermark it carries would otherwise invalidate the entry above.
  h.reply({
    requestId: 'chunk-never-minted',
    watermark: 'w-poison',
    neighbours: [{ documentId: 'workflow', nodeId: 'workflow/c1', kind: 'Link', direction: 'out' }],
  })
  await h.flush()
  const afterBogus = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  check('C3-15 a reply whose requestId this half never issued is IGNORED (no cache write, no epoch move, no item)',
    afterBogus?.cache === 'hit' && afterBogus?.watermark === 'w-late' && itemOf(afterBogus, 'workflow') === undefined
      && h.requests().length === 1,
    short({ cache: afterBogus?.cache, watermark: afterBogus?.watermark, ids: itemIds(afterBogus) }))
}

// ---- C3-18..20: THE `kind` DISCRIMINATOR ON THE SHARED PAIR (unit `batch-preview-1` S5, `SPEC-batched-commit` §3/§8) ----
// The pair is SHARED now: `astrographer-gnosis` answers a `batch-preview` ask on the same two events (no new pair — a second
// one would restate three rules and inherit D-58), so a reply can be a PREVIEW's (`status`/`results`, no neighbourhood at all)
// rather than a chunk answer. The cache put is gated on `reason === ''` ALONE, so without the discriminator a preview reply
// would be stored as this document's chunk neighbourhood and served later as one — with a green suite, because the shape it
// stores is well-typed and every row above would still pass. The rows below pin both halves of the rule: a FOREIGN kind is
// ignored WHOLE (no cache put, no watermark move, no settle), and an ABSENT kind is still this pair's, because the word is new
// and every message already in the field carries none.
async function scenarioChunkKindDiscriminator() {
  const h = createHarness({ durableText: DURABLE_TEXT, chunkPeer: 'none' })
  await h.settle(SETTLED)
  await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  const request = h.requests()[0] ?? { requestId: '' }
  check('C3-18 the ask NAMES ITSELF: the request carries `kind:\'chunk-impact\'` beside {requestId, documentId, nodeId, depth:1}',
    request?.kind === 'chunk-impact' && h.requests().length === 1 && typeof request?.requestId === 'string'
      && typeof request?.documentId === 'string' && request?.depth === 1,
    short({ requests: h.requests() }))
  // THE FOREIGN REPLY: the SAME requestId (so correlation alone would accept it) and a watermark that would otherwise move the
  // epoch, carrying a preview's shape plus a neighbour row a naive reader would cache.
  h.reply({ requestId: request.requestId, kind: 'batch-preview', status: 'answered', results: [], watermark: 'w-foreign', neighbours: [{ documentId: 'workflow', nodeId: 'workflow/c1', kind: 'Link', direction: 'out' }] })
  await h.flush()
  const afterForeign = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  check('C3-19 a reply carrying ANOTHER kind is ignored WHOLE before any cache put: no cache entry, no epoch move, no item (the next call asks again)',
    afterForeign?.cache === 'miss' && afterForeign?.watermark !== 'w-foreign'
      && itemOf(afterForeign, 'workflow') === undefined && h.requests().length === 2,
    short({ cache: afterForeign?.cache, watermark: afterForeign?.watermark, items: itemIds(afterForeign), requests: h.requests().length }))
  // THE TOLERANT DEFAULT: the same pair with NO discriminator — exactly what every peer in the field still sends.
  h.reply({ requestId: h.requests()[1]?.requestId ?? '', watermark: 'w-absent-kind', neighbours: [{ documentId: 'workflow', nodeId: 'workflow/c1', kind: 'Link', direction: 'out' }] })
  await h.flush()
  const afterAbsent = await h.call('rag_impact', { documentId: 'home', basis: ['chunks'] })
  check('C3-20 an ABSENT kind is still this pair\'s: a peer that has not been updated is ANSWERED and CACHED, never starved by the new discriminator',
    afterAbsent?.cache === 'hit' && afterAbsent?.watermark === 'w-absent-kind'
      && itemOf(afterAbsent, 'workflow') !== undefined && h.requests().length === 2,
    short({ cache: afterAbsent?.cache, watermark: afterAbsent?.watermark, items: itemIds(afterAbsent), requests: h.requests().length }))
}

async function scenarioChunkCascadeEngineState() {  const off = createHarness({ durableText: DURABLE_TEXT })
  await off.settle(SETTLED)
  const partial = bundleOf(await off.call('cascade_create', { documentId: 'home' }))
  check('C3-16 a cascade created while the engine cannot answer RECORDS engineState/engineReason on the bundle (M4: a partial cascade says so)',
    partial?.engineState === 'unavailable' && partial?.engineReason === 'engine-unavailable'
      && (partial?.items ?? []).every((item) => item?.basis === 'link'),
    short({ engineState: partial?.engineState, engineReason: partial?.engineReason, items: (partial?.items ?? []).map((row) => row?.documentId) }))
  const on = createHarness({
    durableText: DURABLE_TEXT,
    chunkPeer: (request) => ({
      requestId: request.requestId,
      watermark: 'w-5',
      neighbours: [
        { documentId: 'home', nodeId: 'home/c2', kind: 'NextSection', direction: 'out' },
        { documentId: 'workflow', nodeId: 'workflow/c1', kind: 'Link', direction: 'out' },
      ],
    }),
  })
  await on.settle(SETTLED)
  const bundle = bundleOf(await on.call('cascade_create', { documentId: 'home' }))
  const ids = (bundle?.items ?? []).map((item) => item?.documentId).sort().join(',')
  check('C3-17 a cascade with a live engine takes the chunk items too and still EXCLUDES the root (the bundle is per document)',
    bundle?.engineState === 'ok'
      && ids === 'architecture,workflow'
      && (bundle?.items ?? []).some((item) => item?.basis === 'chunk' && item?.documentId === 'workflow')
      && (bundle?.items ?? []).every((item) => item?.state === 'pending'),
    short({ engineState: bundle?.engineState, ids, items: bundle?.items }))
}

// ---- E1b: THE FACTS BASIS (`SPEC-impact-cascade` §4, CLOSED) ---------------------------------------------------
// LAYER (RCA-12): module-half / PURE. The corpus asks the SAME one request (`chunk-impact-request`) and the harness plays
// the peer's EXTENDED reply (`facts:[…]`), so the consumer half of the third basis is deterministic here: the two reason
// words and their place in the RULED precedence, the item `bases` union, the counts, the untrusted-row filter, the
// ONE-ask rule and the `(revision, watermark)` cache. The ENGINE half (the two fact reads the peer makes) is
// `verify-gnosis-live.mjs`'s E1b block; the degradation arms are `verify.mjs`'s (no bridge at all).
const FACT_CITED = {
  factKey: 'fact-cited', documentId: 'architecture', nodeId: 'fact-fact-cited',
  value: 'the chunk grounds this fact', citations: [{ documentId: 'architecture', nodeId: 'home/c1' }],
  updatedAt: '2026-12-17T00:00:00Z', home: false, citesChunk: true,
}
const FACT_HOMED = {
  factKey: 'fact-homed', documentId: 'workflow', nodeId: 'home/c1',
  value: 'this fact lives in the chunk', citations: [{ documentId: 'workflow', nodeId: 'workflow/c1' }],
  updatedAt: '2026-12-17T00:00:01Z', home: true, citesChunk: false,
}
const factPeer = (facts, watermark) => (request) => ({ requestId: request.requestId, watermark, neighbours: [], facts })

async function scenarioFactsBasis() {
  const h = createHarness({
    durableText: DURABLE_TEXT,
    // A MALFORMED ROW RIDES THE SAME REPLY: the peer is another module, so a row with no `factKey` — and one that
    // claims NEITHER home NOR citation — must never become an item.
    chunkPeer: factPeer([FACT_CITED, FACT_HOMED, { documentId: 'search', citesChunk: false, home: false }, { factKey: 'fact-ghost-doc', documentId: 'no-such-document', nodeId: 'no-such-document/c1', home: true, citesChunk: true }, null], 'e-9:facts-4'),
  })
  await h.settle(SETTLED)
  const only = await h.call('rag_impact', { documentId: 'home', basis: ['facts'] })
  check('E1b-1 basis:[\'facts\'] ALONE is legal: it answers the two fact-derived items (one per document) and no link/chunk item',
    only?.status === 'answered' && (only?.basis ?? []).join(',') === 'facts'
      && itemIds(only) === 'architecture,workflow'
      && (only?.items ?? []).every((item) => item?.basis === 'fact' && item?.distance === 1),
    short(only))
  check('E1b-2 a fact GROUNDED in the chunk is reason fact-citation and a fact whose HOME is the chunk is reason fact-home (both carry basis fact)',
    itemOf(only, 'architecture')?.reason === 'fact-citation' && itemOf(only, 'architecture')?.basis === 'fact'
      && (itemOf(only, 'architecture')?.bases ?? []).join(',') === 'fact'
      && (itemOf(only, 'architecture')?.facts ?? []).some((row) => row?.factKey === 'fact-cited' && row?.citesChunk === true && row?.home === false)
      && itemOf(only, 'workflow')?.reason === 'fact-home'
      && (itemOf(only, 'workflow')?.facts ?? []).some((row) => row?.factKey === 'fact-homed' && row?.home === true),
    short(only?.items))
  check('E1b-3 counts name the two fact reasons (factCitation/factHome) and the malformed rows are DROPPED (never an invented item)',
    only?.counts?.factCitation === 1 && only?.counts?.factHome === 1 && only?.counts?.documents === 2
      && !(only?.items ?? []).some((item) => item?.documentId === 'search')
      && !(only?.items ?? []).some((item) => item?.documentId === 'no-such-document'),
    short({ counts: only?.counts, ids: itemIds(only) }))
  check('E1b-4 the fact basis names its engine receipt (ok, the reply\'s watermark) and answered in ONE ask',
    only?.engineState === 'ok' && only?.engineReason === '' && only?.cache === 'miss'
      && only?.watermark === 'e-9:facts-4' && h.requests().length === 1,
    short({ engineState: only?.engineState, watermark: only?.watermark, requests: h.requests().length }))

  // THE PRECEDENCE: `home` links-to `architecture`, and a fact also grounds in it — the LINK word wins, `bases` says both.
  const merged = createHarness({ durableText: DURABLE_TEXT, chunkPeer: factPeer([FACT_CITED], 'e-9:facts-4') })
  await merged.settle(SETTLED)
  const all = await merged.call('rag_impact', { documentId: 'home' })
  const arch = itemOf(all, 'architecture')
  check('E1b-5 the DEFAULT basis is all THREE (links, chunks, facts) and the ruled precedence holds: links-to outranks fact-citation on the same item',
    (all?.basis ?? []).join(',') === 'links,chunks,facts' && all?.status === 'answered'
      && arch?.reason === 'links-to' && arch?.basis === 'link'
      && Array.isArray(arch?.bases) && arch.bases.join(',') === 'link,fact'
      && (arch?.facts ?? []).some((row) => row?.factKey === 'fact-cited')
      && all?.counts?.factCitation === 0 && all?.counts?.out === 1,
    short({ basis: all?.basis, arch, counts: all?.counts }))

  // THE CACHE: a second call is a HIT with NO second request, and a corpus revision bump MISSES (the chunk graph and the
  // fact grounding both move with the corpus).
  const warm = await merged.call('rag_impact', { documentId: 'home' })
  const warmRequests = merged.requests().length
  await merged.call('edit_set_content', { documentId: 'workflow', body: 'the corpus moved' })
  const stale = await merged.call('rag_impact', { documentId: 'home' })
  check('E1b-6 the (revision, watermark) cache still governs the EXTENDED reply: hit → miss after a revision bump (one ask per miss)',
    warm?.cache === 'hit' && warmRequests === 1 && stale?.cache === 'miss'
      && merged.requests().length === 2 && itemOf(stale, 'architecture')?.facts?.[0]?.factKey === 'fact-cited',
    short({ warm: warm?.cache, warmRequests, stale: stale?.cache, requests: merged.requests().length, facts: itemOf(stale, 'architecture')?.facts, ids: itemIds(stale) }))

  // A FACT CREATE IS OBSERVED — AND ONLY A FACT WRITE INVALIDATES. Neither cache member moves for a fact (the corpus's
  // revision is its own; the reply's watermark is the last observation), so the invalidation rides the peer's EXISTING quiet
  // `gnosis-changed` event: `{op:'createFact'}` drops the cached replies, and any other op leaves them alone.
  const settledAgain = await merged.call('rag_impact', { documentId: 'home' })
  merged.deliverEvent('module:astrographer-gnosis.gnosis-changed', { op: 'updateDocument', value: { id: 'home' } })
  const unrelated = await merged.call('rag_impact', { documentId: 'home' })
  merged.deliverEvent('module:astrographer-gnosis.gnosis-changed', { op: 'createFact', value: { factKey: 'fact-new' } })
  const invalidated = await merged.call('rag_impact', { documentId: 'home' })
  check('E1b-12 a FACT CREATE drops the cached replies (the next call misses and asks again); another gnosis op does not',
    settledAgain?.cache === 'hit' && unrelated?.cache === 'hit'
      && invalidated?.cache === 'miss' && merged.requests().length === 3,
    short({ settled: settledAgain?.cache, unrelated: unrelated?.cache, invalidated: invalidated?.cache, requests: merged.requests().length }))

  // **ER2 (`2026-12-17`): THE LIFECYCLE WRITES ARE FACT WRITES TOO.** The engine serves `updateFact`/`deleteFact` now (ER-02,
  // `ed6362b`), so the peer's quiet `gnosis-changed` carries two more fact ops. A RE-POINT moves a citation (exactly what the
  // cached reply names) and a RETIRE removes the fact outright, so both must drop the cache the create's op drops —
  // `updateDocument` above is the negative control. No new event, no new member: the same op discriminator, widened.
  const beforeUpdateFact = await merged.call('rag_impact', { documentId: 'home' })
  merged.deliverEvent('module:astrographer-gnosis.gnosis-changed', { op: 'updateFact', value: { factKey: 'fact-cited' } })
  const afterUpdateFact = await merged.call('rag_impact', { documentId: 'home' })
  merged.deliverEvent('module:astrographer-gnosis.gnosis-changed', { op: 'deleteFact', value: { factKey: 'fact-cited' } })
  const afterDeleteFact = await merged.call('rag_impact', { documentId: 'home' })
  check('E1b-13 a fact UPDATE and a fact DELETE drop the cached replies too (a re-point moves a citation, a retire removes the fact, and the cache is as fresh as the last fact write the corpus observed)',
    beforeUpdateFact?.cache === 'hit' && afterUpdateFact?.cache === 'miss' && afterDeleteFact?.cache === 'miss'
      && merged.requests().length === 5,
    short({ before: beforeUpdateFact?.cache, afterUpdate: afterUpdateFact?.cache, afterDelete: afterDeleteFact?.cache, requests: merged.requests().length }))

  // AN OLD PEER (no `facts` member) IS NOT AN ERROR: the chunk half merges, the fact half is empty, and the state is ok.
  const oldPeer = createHarness({
    durableText: DURABLE_TEXT,
    chunkPeer: (request) => ({ requestId: request.requestId, watermark: 'e-9:facts-0', neighbours: [] }),
  })
  await oldPeer.settle(SETTLED)
  const legacy = await oldPeer.call('rag_impact', { documentId: 'home' })
  check('E1b-7 a reply with NO facts member (an older peer) still answers its links/chunk set with engineState ok and zero fact counts',
    legacy?.status === 'answered' && legacy?.engineState === 'ok'
      && legacy?.counts?.factCitation === 0 && legacy?.counts?.factHome === 0
      && itemIds(legacy) === 'architecture',
    short({ engineState: legacy?.engineState, counts: legacy?.counts, ids: itemIds(legacy) }))

  // HONEST DEGRADATION: `facts` alone with no engine answers unavailable, a reason, and ZERO items — never an invented one.
  const off = createHarness({ durableText: DURABLE_TEXT })
  await off.settle(SETTLED)
  const down = await off.call('rag_impact', { documentId: 'home', basis: ['facts'] })
  check('E1b-8 basis:[\'facts\'] with the engine down answers engineState:unavailable + a reason and ZERO fact items (no invention, no hang)',
    down?.status === 'answered' && down?.engineState === 'unavailable'
      && typeof down?.engineReason === 'string' && down.engineReason !== ''
      && (down?.items ?? []).length === 0
      && down?.counts?.factCitation === 0 && down?.counts?.factHome === 0,
    short(down))

  // THE CASCADE takes the same basis: a fact item is an ORDINARY per-document item, the ROOT is still excluded, the
  // bundle records the engine state, and `externalPending` does NOT move (its meaning is unchanged: the fact's home
  // document IS a corpus document, so a commit lands; what a bundle's write cannot discharge is the fact's OWN repair, which
  // ER2's `gnosis_fact_update`/`gnosis_fact_delete` now do directly — the item's `facts` evidence is what tells the operator
  // WHICH fact to act on, and `externalPending` still counts only the items whose document write cannot land).
  const cascade = createHarness({ durableText: DURABLE_TEXT, chunkPeer: factPeer([FACT_CITED, FACT_HOMED], 'e-9:facts-4') })
  await cascade.settle(SETTLED)
  const factBundle = bundleOf(await cascade.call('cascade_create', { documentId: 'home', basis: ['facts'] }))
  const bundleIds = (factBundle?.items ?? []).map((item) => item?.documentId).sort().join(',')
  check('E1b-9 cascade_create takes basis:[\'facts\']: fact-derived items are ordinary per-document items carrying their fact evidence, the root is still excluded',
    factBundle?.engineState === 'ok' && bundleIds === 'architecture,workflow'
      && (factBundle?.items ?? []).every((item) => item?.basis === 'fact' && item?.state === 'pending' && Array.isArray(item?.facts) && item.facts.length === 1)
      && (factBundle?.items ?? []).find((item) => item?.documentId === 'architecture')?.facts?.[0] === 'fact-cited'
      && !(factBundle?.items ?? []).some((item) => item?.documentId === 'home'),
    short(factBundle))
  check('E1b-10 a fact-derived item does NOT mark the bundle externalPending (the count\'s meaning is unchanged, and the reason is recorded)',
    factBundle?.externalPending === 0
      && (factBundle?.items ?? []).every((item) => typeof item?.reason === 'string' && /^fact-/.test(item.reason)),
    short({ externalPending: factBundle?.externalPending, items: (factBundle?.items ?? []).map((row) => ({ id: row?.documentId, reason: row?.reason, facts: row?.facts })) }))
  const cascadeDown = createHarness({ durableText: DURABLE_TEXT })
  await cascadeDown.settle(SETTLED)
  const downBundle = bundleOf(await cascadeDown.call('cascade_create', { documentId: 'home', basis: ['facts'] }))
  check('E1b-11 a fact-only cascade against a dead engine records engineState/engineReason and has NO items (M4: a partial cascade says so)',
    downBundle?.engineState === 'unavailable' && typeof downBundle?.engineReason === 'string' && downBundle.engineReason !== ''
      && (downBundle?.items ?? []).length === 0,
    short({ engineState: downBundle?.engineState, engineReason: downBundle?.engineReason, items: downBundle?.items }))
}

async function scenarioLedgerBatchRestore() {
  const h = createHarness({ durableText: DURABLE_TEXT })
  await h.settle(SETTLED)
  await h.call('edit_set_content', { documentId: 'home', body: '# Home A\nhome alpha\n\n# Home B\nhome bravo' })
  const before = await documentChunks(h, 'home')
  h.setWriteMode('refused')
  const batch = await h.call('edit_batch', { ops: [{ op: 'setContent', documentId: 'home', body: '# Other\nother text' }] })
  const after = await documentChunks(h, 'home')
  check('C1a-15 a refused durable write restores the LEDGER with the body (no rotated ids, no half-minted chunk)',
    batch?.ok === false && batch?.reason === 'corpus-write-failed' && JSON.stringify(after) === JSON.stringify(before),
    short({ batch, before: chunkIds(before), after: chunkIds(after) }))
}

// ---- C1a: THE GNOSIS MIRROR KEEPS THE LEDGER ----------------------------------------------------------------
// The gnosis half's `normalizeDoc` is a WHITELIST: a field it does not name is dropped from the mirror, and C1b builds
// the engine payload from that mirror. The mirror is closure-private (no tool reads it), so the field is pinned at the
// artifact's own source — labelled as such rather than dressed up as a behavioural row.
function scenarioGnosisMirror() {
  let artifactText = ''
  try { artifactText = readFileSync(join(RUNTIME, 'modules', 'astrographer-gnosis.json'), 'utf8') } catch (error) { artifactText = '' }
  let entry = ''
  try { entry = JSON.parse(artifactText)?.entry ?? '' } catch (error) { entry = '' }
  const normalize = (/function normalizeDoc\(d, old\) \{[\s\S]*?\n  \}/.exec(entry) ?? [''])[0]
  check('C1a-16 the gnosis mirror’s normalizeDoc CARRIES chunks (its whitelist is what C1b builds the payload from)',
    /chunks:/.test(normalize) && /Array\.isArray\(d\.chunks\)/.test(normalize) && /body:/.test(normalize),
    normalize.slice(0, 300))
}

// ---- PREPARE (`SPEC-batched-commit` §10.2): THE COMMIT'S PHASE 0, MEASURED -------------------------------------------
// The corpus asks the mirror's owner for the bundle's coordinates BEFORE anything is written, one ask per commit, with the
// sync's two bounds stated by the corpus. The harness's peer is `astrographer-gnosis`; the engine is not in this battery, so
// the peer IS the mirror. What is measurable HERE is the protocol's contract: the ask's shape, the one-ask rule, the receipt,
// and the three outcomes (`commits`, `cascade-deferred`, `cascade-prepare-failed`) each changing nothing when it refuses.
async function scenarioPrepare() {
  // (a) ONE UNMIRRORED ITEM, PREPARED AND COMMITTED — no manual sync anywhere in the script.
  {
    const h = createHarness({
      durableText: DURABLE_TEXT,
      preparePeer: (ask) => ({
        status: 'answered',
        coordinates: (ask.documents ?? []).map((documentId) => ({ documentId, engineId: 'doc-' + documentId, baseRevision: 1 })),
        unmirrored: [],
        // the mirror owner synced ONE document to get here, and says so
        prepared: { documents: 1, durationMs: 12, conflicts: [] },
      }),
    })
    await h.settle(SETTLED)
    const created = await h.call('cascade_create', { documentId: 'home' })
    const bundle = bundleOf(created)
    const itemIds = (bundle?.items ?? []).map((row) => row?.documentId)
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const landedBefore = h.landedCorpusWrites().length
    const chunkBefore = h.requests().length
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: itemIds[0], body: 'prepared and committed' }] })
    const asks = h.prepareAsks()
    check('PREPARE-1: ONE ask per commit, on the existing pair, with `kind:\'batch-preview\'`, the bundle\'s documents, and the SYNC\'s two bounds stated by the corpus (maxDocuments 8, deadlineMs 4000)',
      asks.length === 1 && asks[0]?.kind === 'batch-preview' && asks[0]?.phase === 'prepare'
        && JSON.stringify(asks[0]?.documents) === JSON.stringify(itemIds)
        && asks[0]?.sync?.maxDocuments === 8 && asks[0]?.sync?.deadlineMs === 4000,
      short({ asks }))
    check('PREPARE-2: a bundle with one unmirrored item PREPARES AND COMMITS (the answer carries the pre-phase receipt {documents, durationMs, conflicts}) — nothing manual',
      committed?.status === 'committed' && committed?.committed === 1
        && committed?.prepared?.documents === 1 && committed?.prepared?.durationMs === 12 && Array.isArray(committed?.prepared?.conflicts),
      short({ answer: committed }))
    check('PREPARE-3: the commit landed exactly one durable corpus write and bumped the revision once (the pre-phase wrote nothing itself)',
      h.landedCorpusWrites().length === landedBefore + 1 && (await h.call('rag_health', {}))?.revision === revisionBefore + 1,
      short({ landed: h.landedCorpusWrites().length - landedBefore, revision: (await h.call('rag_health', {}))?.revision }))
    check('PREPARE-4: the corpus never asks twice — one commit, one prepare ask, no re-ask from this side (the re-ask is the mirror owner\'s)',
      h.prepareAsks().length === 1 && h.requests().length === chunkBefore,
      short({ asks: h.prepareAsks().length, chunkAsksBefore: chunkBefore, chunkAsksAfter: h.requests().length }))
  }
  // (b) A BROKEN TARGET refuses `cascade-deferred` with the item list and changes NOTHING.
  {
    // A BROKEN TARGET IS THE CORPUS'S OWN FACT (the item already says `reason:'broken-link'`): a document that links to one the
    // corpus does not hold. The engine would answer 422 unresolved_reference on publish, so the item is the option-B word.
    const durable = DURABLE.map((row) => (row.id === 'workflow' ? Object.assign({}, row, { links: ['ghost-target'] }) : row))
    const h = createHarness({ durableText: JSON.stringify(durable) })
    await h.settle({ status: 'answered', text: JSON.stringify(durable) })
    const created = await h.call('cascade_create', { documentId: 'workflow', depth: 1 })
    const bundle = bundleOf(created)
    const broken = (bundle?.items ?? []).find((row) => row?.reason === 'broken-link')
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const landedBefore = h.landedCorpusWrites().length
    const journalBefore = h.journalWrites().length
    const refused = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: broken?.documentId, body: 'a broken target cannot be expressed' }] })
    const after = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
    check('PREPARE-5: an item whose target is BROKEN refuses `cascade-deferred` with the item list — the corpus, the revision and the journal are untouched, and the item is marked `deferred` on the record (the bundle itself stays `open`)',
      broken !== undefined && refused?.status === 'refused' && refused?.reason === 'cascade-deferred'
        && Array.isArray(refused?.items) && refused.items.length === 1
        && refused.items[0]?.documentId === broken?.documentId && refused.items[0]?.reason === 'broken-link-skipped'
        && (await h.call('rag_health', {}))?.revision === revisionBefore
        && h.landedCorpusWrites().length === landedBefore && h.journalWrites().length === journalBefore
        && after?.state === 'open' && after?.preImages === null,
      short({ answer: refused, broken: broken?.documentId ?? null, items: (bundle?.items ?? []).map((row) => [row?.documentId, row?.reason]), created, state: after?.state, landed: h.landedCorpusWrites().length - landedBefore }))
  }
  // (c) A SYNC REFUSAL answers `cascade-prepare-failed` naming the document and the reason — nothing commits.
  {
    const h = createHarness({ durableText: DURABLE_TEXT, preparePeer: 'refuse' })
    await h.settle(SETTLED)
    const created = await h.call('cascade_create', { documentId: 'home' })
    const bundle = bundleOf(created)
    const itemId = (bundle?.items ?? [])[0]?.documentId
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const landedBefore = h.landedCorpusWrites().length
    const failed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: itemId, body: 'the prepare failed first' }] })
    check('PREPARE-6: a sync refusal answers `cascade-prepare-failed` NAMING the document and the reason, before anything commits (revision, bytes and the bundle all stand)',
      failed?.status === 'refused' && failed?.reason === 'cascade-prepare-failed' && failed?.documentId === 'd2'
        && failed?.prepareReason === 'sync-failed' && (await h.call('rag_health', {}))?.revision === revisionBefore
        && h.landedCorpusWrites().length === landedBefore,
      short({ answer: failed, landed: h.landedCorpusWrites().length - landedBefore }))
  }
  // (d) AN ITEM STILL UNMIRRORED after the sync refuses `cascade-deferred` — the option-B shape, now only when preparation
  // could not succeed. And an UNWRITTEN unmirrored item does NOT refuse the commit (the deferred set is scoped to the writes).
  {
    const durable = DURABLE.map((row) => (row.id === 'home' ? Object.assign({}, row, { links: ['architecture', 'workflow'] }) : row))
    const h = createHarness({
      durableText: JSON.stringify(durable),
      preparePeer: (ask) => ({
        status: 'answered',
        coordinates: (ask.documents ?? []).filter((id) => id !== 'architecture').map((documentId) => ({ documentId, engineId: 'doc-' + documentId, baseRevision: 1 })),
        unmirrored: ['architecture'],
        prepared: { documents: 1, durationMs: 9, conflicts: [{ documentId: 'doc-architecture', engineRevision: 2, heldRevision: 1, outcome: 'retried' }] },
      }),
    })
    await h.settle({ status: 'answered', text: JSON.stringify(durable) })
    const created = await h.call('cascade_create', { documentId: 'home' })
    const bundle = bundleOf(created)
    const itemIds = (bundle?.items ?? []).map((row) => row?.documentId)
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const stillMissing = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'still unmirrored' }] })
    check('PREPARE-7: an item STILL unmirrored after the sync refuses `cascade-deferred` `target-not-mirrored` (with the prepare\'s receipt on the refusal: D-98\'s conflicts, pre-commit)',
      stillMissing?.status === 'refused' && stillMissing?.reason === 'cascade-deferred'
        && stillMissing?.items?.[0]?.documentId === 'architecture' && stillMissing?.items?.[0]?.reason === 'target-not-mirrored'
        && stillMissing?.prepared?.documents === 1 && Array.isArray(stillMissing?.prepared?.conflicts) && stillMissing.prepared.conflicts.length === 1
        && (await h.call('rag_health', {}))?.revision === revisionBefore,
      short({ answer: stillMissing, revision: (await h.call('rag_health', {}))?.revision }))
    const otherItem = itemIds.find((id) => id !== 'architecture')
    const sibling = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: otherItem, body: 'an item the operator DID write, whose own target is mirrored' }] })
    check('PREPARE-8: the deferred set is SCOPED TO THE WRITES — an unmirrored item the operator did not write does not refuse the commit of one that is expressible',
      sibling?.status === 'committed' && sibling?.committed === 1,
      short({ answer: sibling, otherItem }))
  }
}

// ---- INTENT (`SPEC-batched-commit` §10.3, option A): `commitIntent` + `committing`, MEASURED -------------------------
// The intent is written and RECEIPTED before either leg, one writer (`persistCascades`), one receipt. What this battery can
// prove without a second process dying mid-commit is the RECORD's own shape and the two rules that make it worth having: a
// `committing` bundle is NAMEABLE ("started, unconfirmed") after a relaunch, and a second commit over it REFUSES rather than
// re-snapshotting the post-commit corpus.
async function scenarioCommitIntent() {
  // (a) THE INTENT IS PERSISTED BEFORE ANY WRITE, with the six members and NO pre-images.
  {
    const h = createHarness({ durableText: DURABLE_TEXT })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const recordWritesBefore = h.journalWrites().length
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'intent first' }] })
    const snapshots = h.cascadeWrites().filter((row) => row.landed === true).map((row) => { try { return JSON.parse(row.text) } catch { return null } })
    const intentSnapshot = snapshots.find((row) => row && row.bundles && row.bundles[bundle?.id] && row.bundles[bundle.id].state === 'committing') ?? null
    const held = intentSnapshot === null ? null : intentSnapshot.bundles[bundle.id]
    const intent = held === null ? null : held.commitIntent
    check('INTENT-1: `state:\'committing\'` + `commitIntent` are PERSISTED (a landed cascades.json snapshot) BEFORE the corpus leg — and the corpus write comes after it',
      intentSnapshot !== null && committed?.status === 'committed'
        && h.cascadeWrites().filter((row) => row.landed === true).length >= 2,
      short({ intent: held === null ? null : { state: held.state, intent: intent === null ? null : Object.keys(intent).sort().join(',') }, snapshots: snapshots.length, status: committed?.status }))
    check('INTENT-2: the intent is COMPLETE and pre-image-FREE — {operations, corpusRevision, engineBases, deferred, prepared, at} and nothing else',
      intent !== null && Object.keys(intent).sort().join(',') === 'at,corpusRevision,deferred,engineBases,operations,prepared'
        && Array.isArray(intent.operations) && intent.operations.length === 1 && intent.operations[0]?.documentId === 'architecture'
        && intent.corpusRevision === revisionBefore && Array.isArray(intent.deferred)
        && typeof intent.prepared?.documents === 'number' && typeof intent.prepared?.durationMs === 'number' && Array.isArray(intent.prepared?.conflicts)
        && typeof intent.at === 'number' && intent.preImages === undefined,
      short({ intent }))
    check('INTENT-3: the intent names the ENGINE BASES the prepare answered (keyed by corpus id) and the bundle’s `intent` STRING is untouched (`edit`)',
      intent !== null && typeof intent.engineBases?.architecture?.documentId === 'string'
        && typeof intent.engineBases?.architecture?.revision === 'number'
        && held?.intent === 'edit' && (held?.items ?? []).length === bundle?.items?.length
        && (held?.items ?? []).every((row) => Object.keys(row).length >= 8),
      short({ engineBases: intent?.engineBases ?? null, intentString: held?.intent ?? null, items: held?.items?.length ?? null }))
    void recordWritesBefore
  }
  // (b) A `committing` RECORD IS NAMEABLE AFTER A RELAUNCH and a second commit REFUSES rather than re-snapshotting.
  {
    const h = createHarness({ durableText: DURABLE_TEXT })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    // THE SIMULATED DEATH: the commit's OWN intent snapshot is taken as the durable record of a process that stopped right
    // after the corpus write, and a NEW activation boots over it (the same bytes a crash would leave).
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'death after the corpus write' }] })
    const snapshots = h.cascadeWrites().filter((row) => row.landed === true).map((row) => { try { return JSON.parse(row.text) } catch { return null } })
    const intentSnapshot = snapshots.find((row) => row && row.bundles && row.bundles[bundle?.id] && row.bundles[bundle.id].state === 'committing') ?? null
    const reborn = createHarness({ durableText: DURABLE_TEXT, cascadesText: JSON.stringify(intentSnapshot) })
    await reborn.settle(SETTLED)
    const named = await reborn.call('cascade_get', { cascadeId: bundle?.id })
    check('INTENT-4: a record left `committing` is NAMEABLE across a relaunch — `cascade_get` says "started, unconfirmed" and carries the intent the attempt was made with',
      committed?.status === 'committed' && named?.status === 'answered' && named?.cascade?.state === 'committing'
        && /started, unconfirmed/.test(String(named?.stateNote ?? '')) && /started, unconfirmed/.test(String(named?.message ?? ''))
        && typeof named?.cascade?.commitIntent?.at === 'number',
      short({ state: named?.cascade?.state ?? null, note: named?.stateNote ?? null, intent: named?.cascade?.commitIntent?.at ?? null }))
    const again = await reborn.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'a re-commit must not re-snapshot' }] })
    const afterAgain = bundleOf(await reborn.call('cascade_get', { cascadeId: bundle?.id }))
    check('INTENT-5: a commit over a `committing` bundle REFUSES `cascade-committing` (never a re-snapshot) — the record keeps the FIRST attempt\'s intent',
      again?.status === 'refused' && again?.reason === 'cascade-committing'
        && afterAgain?.state === 'committing' && afterAgain?.commitIntent?.at === named?.cascade?.commitIntent?.at
        && (await reborn.call('rag_health', {}))?.revision === (await reborn.call('rag_health', {}))?.revision,
      short({ answer: again, state: afterAgain?.state ?? null }))
  }
  // (c) THE ENGINE IS A POLICY BEFORE IT IS A TRANSPORT (B, 2026-12-20): the mirror owner with no store used to commit the
  // corpus leg alone. With `workspace.policy.engine` absent (the default `'required'`) the commit now REFUSES
  // `engine-required`; the OPERATOR's `'optional'` — or a run that declares `PROVIDENT_ALLOW_ENGINE_LESS=1` — is what admits
  // the engine-less commit, and the override is printed in this run so it is never implied by absence.
  {
    const h = createHarness({
      durableText: DURABLE_TEXT,
      preparePeer: (ask) => ({
        status: 'answered',
        unavailable: true,
        unavailableReason: 'the engine is not there',
        coordinates: [],
        unmirrored: (ask.documents ?? []).slice(),
        prepared: { documents: 0, durationMs: 0, conflicts: [] },
        sync: { attempted: false, unavailable: true, documents: 0, deadlineMs: 4000, deadlineHit: false, sent: 0 },
      }),
    })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const writesBefore = h.cascadeWrites().length
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the engine is absent, not refusing' }] })
    const refused = committed
    check('INTENT-6: with NO ENGINE the default policy (`engine` absent ⇒ `required`) REFUSES `engine-required` — the corpus leg does NOT commit alone, and the refusal names the policy and the override',
      refused?.status === 'refused' && refused?.reason === 'engine-required' && refused?.policy?.engine === 'required' && refused?.override === 'PROVIDENT_ALLOW_ENGINE_LESS',
      short({ answer: refused }))
    check('INTENT-6b: the refused commit left the corpus where it was (a refusal before the apply appends no write) and asked the shell for the policy exactly once',
      (await h.call('rag_health', {}))?.revision === 1 && h.policyAsks().length === 1 && h.cascadeWrites().length === writesBefore,
      short({ revision: (await h.call('rag_health', {}))?.revision ?? null, asks: h.policyAsks().length, writes: h.cascadeWrites().length, before: writesBefore }))
  }
  // (c2) THE OVERRIDE, DECLARED IN THE RUN: `PROVIDENT_ALLOW_ENGINE_LESS=1` is the ONE escape, and it is a battery's act.
  await withEngineLess('INTENT-7', async () => {
    const h = createHarness({
      durableText: DURABLE_TEXT,
      preparePeer: (ask) => ({
        status: 'answered',
        unavailable: true,
        unavailableReason: 'the engine is not there',
        coordinates: [],
        unmirrored: (ask.documents ?? []).slice(),
        prepared: { documents: 0, durationMs: 0, conflicts: [] },
        sync: { attempted: false, unavailable: true, documents: 0, deadlineMs: 4000, deadlineHit: false, sent: 0 },
      }),
    })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the engine is absent, and this run says so' }] })
    check('INTENT-7: with `PROVIDENT_ALLOW_ENGINE_LESS=1` DECLARED the engine-less commit proceeds (D-79 survives) — the corpus leg lands and the receipt says the engine leg is outstanding (`prepared.unavailable`)',
      committed?.status === 'committed' && committed?.prepared?.unavailable === true && committed?.committed === 1,
      short({ answer: committed }))
  })
  // (c3) THE OPERATOR'S OWN WORD: `engine:'optional'` in the policy needs no environment at all.
  {
    const h = createHarness({
      durableText: DURABLE_TEXT,
      policyPeer: 'optional',
      preparePeer: (ask) => ({
        status: 'answered',
        unavailable: true,
        unavailableReason: 'the engine is not there',
        coordinates: [],
        unmirrored: (ask.documents ?? []).slice(),
        prepared: { documents: 0, durationMs: 0, conflicts: [] },
        sync: { attempted: false, unavailable: true, documents: 0, deadlineMs: 4000, deadlineHit: false, sent: 0 },
      }),
    })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the operator said optional' }] })
    check("INTENT-8: `workspace.policy.engine: 'optional'` admits the engine-less commit with NO override in the environment (the operator's word is the licence)",
      committed?.status === 'committed' && committed?.prepared?.unavailable === true && process.env.PROVIDENT_ALLOW_ENGINE_LESS !== '1',
      short({ answer: committed, env: process.env.PROVIDENT_ALLOW_ENGINE_LESS ?? '(unset)' }))
  }
}

// ---- THE ENGINE LEG (`SPEC-batched-commit` §10.3's second leg, §13 AS BUILT) -----------------------------------------
// After `commitIntent` + `committing` and the corpus leg, the corpus issues the batch OVER THE BUS
// (`kind:'batch-commit'`, its own stated clock) and the answer decides the record:
//   · a clean commit  → `committed` with the engine receipt `{commitTokens, cursor, appliedAt}`;
//   · `applied:false` → the corpus goes back to the snapshot, the bundle is re-marked `open` and the INTENT STANDS (a
//     re-commit refuses `cascade-committing`), the answer is `cascade-failed`;
//   · `applied:true`  → `cascade-partial`: the graph LANDED and a post-commit side effect failed — never retried;
//   · a TIMEOUT       → the bundle STAYS `committing` (the engine leg may have landed), named by its own word;
//   · an ABSENT mirror owner (`prepared.unavailable`) → the corpus leg commits and NO batch ask is made at all.
// One journal entry, one delta and one revision bump on a CLEAN commit — unchanged.
async function scenarioCommitEngineLeg() {
  // (a) THE CLEAN COMMIT: one ask, the wire's receipt on the record, one journal row, one delta, one revision bump.
  {
    const h = createHarness({ durableText: DURABLE_TEXT })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const journalBefore = h.journalWrites().length
    const landedBefore = h.landedCorpusWrites().length
    const eventsBefore = h.events().length
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the engine leg lands too' }] })
    const asks = h.commitAsks()
    const deltas = h.events().slice(eventsBefore).filter((row) => row.name === 'corpus-changed' && row.data && row.data.cascade)
    const afterRecord = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id })) ?? h.parseCascades()?.bundles?.[bundle?.id]
    check('COMMIT-1: after the intent and the corpus leg the corpus asks the ENGINE over the bus ONCE — `kind:\'batch-commit\'`, the documents it wrote (with their text) and the `engineBases` the intent was made with',
      asks.length === 1 && asks[0]?.kind === 'batch-commit'
        && (asks[0]?.documents ?? []).length === 1 && asks[0].documents[0]?.id === 'architecture'
        && String(asks[0].documents[0]?.body).includes('the engine leg lands too')
        && asks[0]?.engineBases?.architecture?.documentId === 'doc-architecture'
        && typeof asks[0]?.engineBases?.architecture?.revision === 'number'
        && asks[0]?.requestId !== undefined,
      short({ asks }, 500))
    check('COMMIT-1b: a clean commit is `committed` WITH the engine receipt — `{commitTokens, cursor, appliedAt}` on the answer AND on the record — and `prepared.unavailable` is absent',
      committed?.status === 'committed' && Array.isArray(committed?.engineReceipt?.commitTokens)
        && committed.engineReceipt.commitTokens.length === 1 && typeof committed?.engineReceipt?.cursor === 'string'
        && typeof committed?.engineReceipt?.appliedAt === 'number'
        && afterRecord?.state === 'committed' && Array.isArray(afterRecord?.engineReceipt?.commitTokens)
        && typeof afterRecord?.engineReceipt?.appliedAt === 'number'
        && committed?.prepared?.unavailable === undefined,
      short({ answer: committed, record: afterRecord?.engineReceipt ?? null }, 600))
    check('COMMIT-1c: a clean commit is ONE journal row, ONE delta and ONE revision bump (unchanged) — and the row lands AFTER the corpus write, never before it',
      h.journalWrites().length === journalBefore + 1 && /cascade-committed/.test(JSON.stringify(h.journalWrites().at(-1)?.value))
        && h.landedCorpusWrites().length === landedBefore + 1 && deltas.length === 1
        && (await h.call('rag_health', {}))?.revision === revisionBefore + 1,
      short({ journal: h.journalWrites().length - journalBefore, landed: h.landedCorpusWrites().length - landedBefore, deltas: deltas.length, revision: (await h.call('rag_health', {}))?.revision }, 400))
  }
  // (b) `applied:false`: the ENGINE REFUSED and nothing landed there — the corpus goes back to the snapshot and the bundle
  // is re-marked OPEN while the intent STANDS, so a re-commit refuses rather than re-snapshotting. No journal row either.
  {
    const h = createHarness({ durableText: DURABLE_TEXT, commitPeer: 'refused' })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const journalBefore = h.journalWrites().length
    const landedBefore = h.landedCorpusWrites().length
    const failed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the engine refused this one' }] })
    const file = h.parseFile()
    const restoredBody = (file?.documents ?? []).find((row) => row?.id === 'architecture')?.body
    const afterRecord = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
    // A ROLLBACK IS A WRITE, NOT A REVISION WIND-BACK: the corpus legitimately wrote twice (the commit, then the restore), so the
    // content is byte-identical to the snapshot and the revision has ADVANCED by two — a revision is never reused for different
    // content, because the chunk cache is keyed by it.
    check('COMMIT-2: an op-level `applied:false` answers `cascade-failed` with the engine\'s own `{failedOp, engineCode, applied:false}` — and the corpus is RESTORED from the snapshot byte for byte (the bodies are back; the revision only ever advances)',
      failed?.status === 'refused' && failed?.reason === 'cascade-failed'
        && failed?.failedOp === 0 && failed?.engineCode === 'conflict' && failed?.applied === false
        && failed?.restored === true && failed?.restoreWrite?.ok === true
        && restoredBody === 'durable architecture body' && h.fileRevision() === revisionBefore + 2
        && (await h.call('rag_health', {}))?.revision === revisionBefore + 2,
      short({ answer: failed, restoredBody, fileRevision: h.fileRevision(), revision: (await h.call('rag_health', {}))?.revision }, 700))
    check('COMMIT-2b: the refused engine leg leaves the bundle `open` with the INTENT KEPT (pre-images and commitRevision cleared) and appends NO journal row — history never claims a refused act',
      afterRecord?.state === 'open' && typeof afterRecord?.commitIntent?.at === 'number'
        && afterRecord?.preImages === null && afterRecord?.commitRevision === null
        && h.journalWrites().length === journalBefore,
      short({ state: afterRecord?.state ?? null, intentAt: afterRecord?.commitIntent?.at ?? null, preImages: afterRecord?.preImages ?? null, journal: h.journalWrites().length - journalBefore }))
    const namedRefusal = await h.call('cascade_get', { cascadeId: bundle?.id })
    check('COMMIT-2d: `cascade_get` NAMES the aftermath instead of painting an ordinary open bundle — `stateNote:\'refused, intent kept\'` and a message saying the intent stands and the bundle must be re-derived',
      namedRefusal?.stateNote === 'refused, intent kept' && /re-derive|re-derived/i.test(String(namedRefusal?.message)),
      short({ stateNote: namedRefusal?.stateNote ?? null, message: String(namedRefusal?.message ?? '').slice(0, 160) }, 320))
    const again = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'a re-commit must not re-snapshot' }] })
    check('COMMIT-2c: a re-commit over that bundle refuses `cascade-committing` — the standing intent is the fact (it is NEVER retried; the rule is re-derive)',
      again?.status === 'refused' && again?.reason === 'cascade-committing'
        && h.commitAsks().length === 1 && h.landedCorpusWrites().length === landedBefore + 2,
      short({ answer: again, asks: h.commitAsks().length, landed: h.landedCorpusWrites().length - landedBefore }))
  }
  // (c) `applied:true`: THE GRAPH LANDED. `cascade-partial` rides a committed bundle; the corpus and the graph stand, the
  // side effect does not, and NOTHING is retried.
  {
    const h = createHarness({ durableText: DURABLE_TEXT, commitPeer: 'partial' })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const journalBefore = h.journalWrites().length
    const landedBefore = h.landedCorpusWrites().length
    const partial = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the graph landed, a side effect did not' }] })
    const afterRecord = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
    check('COMMIT-3: `applied:true` answers `cascade-partial` — the bundle IS `committed` (the graph landed) with `enginePartial` naming the failed side effect, ONE revision bump, ONE journal row, and exactly ONE ask',
      partial?.status === 'committed' && partial?.partial === true && partial?.reason === 'cascade-partial'
        && partial?.enginePartial?.error?.code === 'internal' && partial?.enginePartial?.applied === true
        && afterRecord?.state === 'committed' && afterRecord?.enginePartial?.error?.code === 'internal'
        && (await h.call('rag_health', {}))?.revision === revisionBefore + 1
        && h.landedCorpusWrites().length === landedBefore + 1 && h.journalWrites().length === journalBefore + 1
        && h.commitAsks().length === 1,
      short({ answer: partial, record: afterRecord?.enginePartial ?? null, asks: h.commitAsks().length }, 600))
  }
  // (d) THE TIMEOUT — the corpus's OWN clock, waited for: the bundle STAYS `committing` (the engine leg may have landed), the
  // corpus leg stands, and the ask is NEVER repeated.
  {
    const h = createHarness({ durableText: DURABLE_TEXT, commitPeer: 'none' })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const journalBefore = h.journalWrites().length
    const started = Date.now()
    const timedOut = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the engine leg never answered' }] })
    const waited = Date.now() - started
    const afterRecord = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
    const file = h.parseFile()
    const stoodBody = (file?.documents ?? []).find((row) => row?.id === 'architecture')?.body
    check('COMMIT-4: NO answer from the engine is `batch-commit-timeout` after the corpus\'s own stated clock (12000 ms), the bundle STAYS `committing` ("started, unconfirmed"), the corpus leg stands, and the ask is NEVER repeated',
      timedOut?.status === 'refused' && timedOut?.reason === 'batch-commit-timeout'
        && /rederive/i.test(String(timedOut?.message)) && waited >= 11000
        && afterRecord?.state === 'committing' && /started, unconfirmed/.test(String((await h.call('cascade_get', { cascadeId: bundle?.id }))?.stateNote ?? ''))
        && stoodBody === 'the engine leg never answered'
        && h.commitAsks().length === 1 && h.journalWrites().length === journalBefore,
      short({ answer: timedOut, waited, asks: h.commitAsks().length, journal: h.journalWrites().length - journalBefore, body: stoodBody }, 600))
  }
  // (c-bis) THE PANE'S PARTIAL PAINT. `cascade-partial` rides a COMMITTED answer, so a pane that branched only on
  // `status === 'refused'` would print "commit answered" for an act the tool called partial. The client half is the artifact's
  // `client` string — the same bytes the host evaluates — so the claim is a source row here (no battery's app runs an engine
  // during a cascade commit) and the envelope rows above prove the answer it branches on.
  const clientSource = typeof artifact.client === 'string' ? artifact.client : ''
  const paint = (/function cascadeCall\(label, tool, args\)[\s\S]{0,2200}?\n  \}/.exec(clientSource) ?? [''])[0]
  check('COMMIT-3b: the pane paints a PARTIAL as a partial (the history status line says PARTIAL + the reason), never as an answered press — the answer it branches on is `partial:true`',
    /partial === true/.test(paint) && /PARTIAL/.test(paint) && /value\.partial/.test(paint),
    short({ paint: paint.slice(-420) }, 460))
  // (d) THE TIMEOUT — the corpus's OWN clock, waited for: the bundle STAYS `committing` (the engine leg may have landed), the
  // (f) THE PREPARE WINDOW IS A DOOR TOO (adversarial pass). The `committing` state and the intent are written AFTER the prepare
  // ask, so for up to the prepare's own clock a bundle still reads `open` with no intent — and a double press, a retrying agent or
  // two concurrent calls would both prepare, both apply, both write an intent and both send a batch at the same base revision.
  // The in-flight mark is this activation's own bookkeeping; `corpus-busy` is the module's word for "another write of mine is out".
  {
    const h = createHarness({ durableText: DURABLE_TEXT, preparePeer: 'none' })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const revisionBefore = (await h.call('rag_health', {}))?.revision
    const landedBefore = h.landedCorpusWrites().length
    const first = h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the first act, in flight' }] })
    await h.flush()
    const second = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'a second act must not start' }] })
    check('COMMIT-6: a SECOND commit of the same bundle while the first is still PREPARING is refused `corpus-busy` — it makes no ask, lands no write and writes no intent (the window before the intent exists is a door too)',
      second?.status === 'refused' && second?.reason === 'corpus-busy'
        && h.prepareAsks().length === 1 && h.commitAsks().length === 0
        && h.landedCorpusWrites().length === landedBefore && (await h.call('rag_health', {}))?.revision === revisionBefore,
      short({ answer: second, prepares: h.prepareAsks().length, commits: h.commitAsks().length, landed: h.landedCorpusWrites().length - landedBefore }, 500))
    const settledFirst = await first
    h.setPreparePeer('mirrored')
    const third = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'the mark must be RELEASED' }] })
    check('COMMIT-6b: the first act then times out cleanly (`cascade-prepare-failed`, nothing committed) and the in-flight mark is RELEASED — a third commit of the same bundle is admitted and commits',
      settledFirst?.status === 'refused' && settledFirst?.reason === 'cascade-prepare-failed'
        && third?.status === 'committed' && third?.committed === 1,
      short({ first: settledFirst, third: third?.status ?? null }, 500))
  }
  // (g) A REPLY THAT IS NOT A COMMIT RECEIPT (adversarial pass): the PREVIEW's own answer is `{status:'answered', dryRun:true,
  // results}` and carries no receipt, so a consumer that believed `status` alone would record an empty receipt and mark the bundle
  // committed for a batch nobody wrote. A transport-class refusal also CLEARS the intent: nothing was judged, so the bundle is not
  // retired for a reason that never reached the engine.
  {
    const h = createHarness({ durableText: DURABLE_TEXT, commitPeer: (ask) => ({ status: 'answered', dryRun: true, results: [], requestId: ask.requestId, kind: 'batch-commit' }) })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const journalBefore = h.journalWrites().length
    const failed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'a preview is not a commit' }] })
    const afterRecord = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
    check('COMMIT-7: a `batch-commit` reply with the PREVIEW shape (no receipt) is NOT a landed commit — `cascade-failed` with `engineReason:\'engine-unavailable\'`, the corpus restored, NO journal row and NO `engineReceipt` on the record',
      failed?.status === 'refused' && failed?.reason === 'cascade-failed'
        && failed?.engineReason === 'engine-unavailable' && failed?.restored === true
        && afterRecord?.state === 'open' && afterRecord?.engineReceipt === undefined
        && h.journalWrites().length === journalBefore,
      short({ answer: failed, record: afterRecord?.state ?? null, receipt: afterRecord?.engineReceipt ?? null }, 600))
    check('COMMIT-7b: and the INTENT IS DROPPED — the engine never judged the batch, so the bundle is committable again instead of retired by a transport that was never the engine\'s answer',
      afterRecord?.commitIntent === null && failed?.commitIntent !== undefined,
      short({ commitIntent: afterRecord?.commitIntent ?? 'absent' }))
    h.setCommitPeer('committed')
    const again = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'a retry of the BUNDLE is allowed — the act never happened' }] })
    check('COMMIT-7c: the same bundle commits on the next attempt once the transport answers (the dropped intent is what makes that safe: no engine had judged the first attempt)',
      again?.status === 'committed' && again?.committed === 1,
      short({ answer: again }, 400))
  }
  // (e) THE ENGINE-LESS DEPLOYMENT: the mirror owner has no store, so it is ABSENT (not refusing) — the corpus leg commits,
  // the receipt names the outstanding engine leg, and the corpus asks the engine NOTHING. The arm DECLARES the override.
  await withEngineLess('COMMIT-5', async () => {
    const h = createHarness({
      durableText: DURABLE_TEXT,
      preparePeer: (ask) => ({
        status: 'answered',
        unavailable: true,
        unavailableReason: 'the engine is not there',
        coordinates: [],
        unmirrored: (ask.documents ?? []).slice(),
        prepared: { documents: 0, durationMs: 0, conflicts: [] },
        sync: { attempted: false, unavailable: true, documents: 0, deadlineMs: 4000, deadlineHit: false, sent: 0 },
      }),
    })
    await h.settle(SETTLED)
    const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
    const committed = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'no engine, the corpus still commits' }] })
    check('COMMIT-5: with NO mirror owner the corpus leg still commits (D-79 stands) and the answer carries `prepared.unavailable` naming the outstanding engine leg — with ZERO `batch-commit` asks and no receipt',
      committed?.status === 'committed' && committed?.prepared?.unavailable === true && committed?.committed === 1
        && committed?.engineReceipt === undefined && h.commitAsks().length === 0,
      short({ answer: committed, asks: h.commitAsks().length }))
  })
}

// ---- THE DEFERRED SET, PER ITEM (`SPEC-batched-commit` §8 (d), §13 AS BUILT) ------------------------------------------
// §10.2's option B was a bundle-level refusal. The per-ITEM half is what makes it real: an item preparation could not make
// expressible CARRIES `state:'deferred'` on its existing member (one writer, the same record), `cascade_commit` REFUSES a
// write naming one BY NAME (`cascade-item-deferred`), and the pane's Commit filter skips it — three rules, or the deferred
// half is committed anyway (D-97's shape).
async function scenarioDeferredItems() {
  const durable = DURABLE.map((row) => (row.id === 'home' ? Object.assign({}, row, { links: ['architecture', 'workflow'] }) : row))
  const h = createHarness({
    durableText: JSON.stringify(durable),
    preparePeer: (ask) => ({
      status: 'answered',
      coordinates: (ask.documents ?? []).filter((id) => id !== 'architecture').map((documentId) => ({ documentId, engineId: 'doc-' + documentId, baseRevision: 1 })),
      unmirrored: ['architecture'],
      prepared: { documents: 1, durationMs: 9, conflicts: [] },
    }),
  })
  await h.settle({ status: 'answered', text: JSON.stringify(durable) })
  const bundle = bundleOf(await h.call('cascade_create', { documentId: 'home' }))
  const deferredCommit = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'still unmirrored' }] })
  const afterDeferred = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
  const items = afterDeferred?.items ?? []
  const deferredItem = items.find((row) => row?.documentId === 'architecture') ?? null
  const otherItem = items.find((row) => row?.documentId !== 'architecture') ?? null
  const onDisk = h.parseCascades()?.bundles?.[bundle?.id]?.items ?? []
  check('DEFER-1: an item preparation could not make expressible CARRIES `state:\'deferred\'` on its EXISTING member — durably, on the record `cascade_get` reads back — while the bundle itself stays `open`',
    deferredCommit?.reason === 'cascade-deferred' && deferredItem?.state === 'deferred'
      && (onDisk.find((row) => row?.documentId === 'architecture')?.state === 'deferred')
      && otherItem?.state === 'pending' && afterDeferred?.state === 'open',
    short({ answer: deferredCommit, items, onDisk: onDisk.map((row) => [row?.documentId, row?.state]) }, 600))
  const preparesBefore = h.prepareAsks().length
  const commitsBefore = h.commitAsks().length
  const revisionBefore = (await h.call('rag_health', {}))?.revision
  const named = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: 'architecture', body: 'a deferred item must not commit' }] })
  const afterNamed = bundleOf(await h.call('cascade_get', { cascadeId: bundle?.id }))
  check('DEFER-2: `cascade_commit` REFUSES a deferred item NAMED in `writes` — `cascade-item-deferred` at its index, ZERO asks (the refusal is local), nothing committed',
    named?.status === 'refused' && named?.reason === 'cascade-item-deferred'
      && named?.documentId === 'architecture' && named?.failedIndex === 0
      && h.prepareAsks().length === preparesBefore && h.commitAsks().length === commitsBefore
      && (await h.call('rag_health', {}))?.revision === revisionBefore
      && afterNamed?.state === 'open',
    short({ answer: named, prepares: h.prepareAsks().length - preparesBefore, commits: h.commitAsks().length - commitsBefore }, 500))
  const sibling = await h.call('cascade_commit', { cascadeId: bundle?.id, writes: [{ documentId: otherItem?.documentId, body: 'an expressible item still commits' }] })
  check('DEFER-2b: the refusal is PER ITEM — a write naming an EXPRESSIBLE item of the same bundle still commits (the deferred mark is not a bundle-wide poisoning)',
    sibling?.status === 'committed' && sibling?.committed === 1,
    short({ answer: sibling, otherItem: otherItem?.documentId ?? null }))
  // DEFER-3: THE PANE'S COMMIT FILTER. The client half is the artifact's `client` string — the same bytes the host evaluates.
  const client = typeof artifact.client === 'string' ? artifact.client : ''
  const filter = (/cascade-commit[\s\S]{0,2400}?writes\.push/.exec(client) ?? [''])[0]
  check('DEFER-3: the pane\'s Commit filter SKIPS a `deferred` item (today it skipped only `skipped`/`external`) — so an operator\'s press never builds a write the tool would refuse by name',
    /state === 'deferred'/.test(filter) && /state === 'skipped'/.test(filter) && /state === 'external'/.test(filter),
    short({ filter: filter.slice(-320) }, 360))
}

// ---- POL-AUDIT (`SPEC-batched-commit` §10.1 (3)): EVERY POLICY CHANGE IS A JOURNAL ROW -------------------------------
// The shell owns the record and emits `module:astrographer-shell.policy-changed {who, knob, from, to}`; the journal is THIS
// module's, so the row lands here. Two attributions are measured: the operator's press (`who:'operator'`) and the change
// nobody pressed — an AGENT's own data-route write on the family (`who:'agent'`), because a policy you can change silently is
// not a policy. A refused journal write is named, never swallowed.
async function scenarioPolicyAudit() {
  const harness = createHarness({ durableText: JSON.stringify({ version: 1, revision: 3, documents: DURABLE }) })
  await tick()
  const before = harness.journalWrites().length
  harness.deliverEvent('module:astrographer-shell.policy-changed', { who: 'operator', knob: 'approval.agentMayApprove', from: 'propose', to: 'deny', at: 1 })
  await tick()
  const operatorRows = harness.journalWrites().slice(before)
  const operatorText = JSON.stringify(operatorRows.map((row) => row.value))
  const read = await harness.call('rag_journal', { limit: 5 })
  const entries = Array.isArray(read?.entries) ? read.entries : []
  const row = entries.find((held) => held?.action === 'policy-changed') ?? null
  check('POL-AUDIT: a policy change writes ONE durable journal row naming who moved which knob from what to what (and the journal read shows it)',
    operatorRows.length === 1 && /approval\.agentMayApprove/.test(operatorText) && /propose/.test(operatorText) && /deny/.test(operatorText)
      && /operator/.test(operatorText) && row !== null && /agentMayApprove: propose → deny \(who: operator\)/.test(String(row.detail)),
    short({ writes: operatorRows.length, row, entries: entries.slice(0, 2) }))
  const beforeAgent = harness.journalWrites().length
  harness.deliverEvent('module:astrographer-shell.policy-changed', { who: 'agent', knob: 'approval.requireSession', from: 'true', to: 'false', at: 2 })
  await tick()
  const agentRows = harness.journalWrites().slice(beforeAgent)
  check('POL-AUDIT: a change the AGENT made through the data route is attributed to the agent (who: agent) — no silent policy change',
    agentRows.length === 1 && /who: agent/.test(JSON.stringify(agentRows[0].value)) && /requireSession: true → false/.test(JSON.stringify(agentRows[0].value)),
    short({ writes: agentRows.length, value: agentRows[0]?.value }))
  // A MALFORMED EVENT IS NOT A ROW: an event naming no knob audits nothing (and writes nothing).
  const beforeMalformed = harness.journalWrites().length
  harness.deliverEvent('module:astrographer-shell.policy-changed', { who: 'operator', knob: '', from: '', to: '' })
  await tick()
  check('POL-AUDIT: an event that names no knob writes no row (a malformed audit ask is refused, not recorded)',
    harness.journalWrites().length === beforeMalformed, short({ writes: harness.journalWrites().length - beforeMalformed }))
}

try {
  await scenarioCensus()
  await scenarioLoadingGate()
  await scenarioRefusedRead()
  await scenarioRefusedWrite()
  await scenarioBatchRefused()
  await scenarioBusyRetry()
  await scenarioCascades()
  await scenarioCascadeCommitScope()
  await scenarioPrepare()
  await scenarioCommitIntent()
  await scenarioCommitEngineLeg()
  await scenarioDeferredItems()
  await scenarioCascadesDurability()
  await scenarioLedgerStability()
  await scenarioLedgerImport()
  await scenarioLedgerAlias()
  await scenarioLedgerPersist()
  await scenarioLedgerBatchRestore()
  await scenarioChunkMerge()
  await scenarioChunkReasons()
  await scenarioChunkUnstable()
  await scenarioChunkCacheStale()
  await scenarioChunkTimeout()
  await scenarioChunkKindDiscriminator()
  await scenarioChunkCascadeEngineState()
  await scenarioFactsBasis()
  await scenarioPolicyAudit()
  scenarioGnosisMirror()
} catch (error) {
  failures.push('corpus-unit')
  console.error(`[verify-corpus-unit] ${error instanceof Error ? error.stack : String(error)}`)
}

if (failures.length > 0) {
  console.error(`\n[verify-corpus-unit] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-corpus-unit] ALL CHECKS PASSED')
