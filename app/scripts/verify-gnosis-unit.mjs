// scripts/verify-gnosis-unit.mjs — the ENGINE-FREE harness over the gnosis module's MAIN half (D-98).
//
// LAYER (RCA-12): the module-half (PURE/ENVELOPE) layer. It evaluates the DEPLOYED artifact's `entry` function against a fake
// `ctx` whose `gnosis` SERVICE the test owns, and drives the module's own tools directly — no renderer, no host, no engine.
//
// WHY IT EXISTS (D-98): the engine's optimistic-concurrency refusal is a 409 whose envelope the module used to read as "no
// result" — a sync write that the ENGINE REFUSED was reported as `{sent:3, skipped:[]}` with no reason, the engine kept its
// own text, a second sync sent nothing, and the two stores disagreed with no answer naming it. `verify-gnosis-live.mjs` can
// measure the divergence only when the engine binary is built and READY; the retry's EXACT shape (one retry, with the FRESH
// revision; a second 409 as `unresolved`; a refused re-read as `unresolved`) needs a service the TEST scripts, so this
// harness implements the engine's own precondition rule (a base revision that is not the stored one is 409 conflict) and lets
// a scenario move the engine's revision BEHIND the module's mirror — the divergence the live falsifier measured.
//
// The artifact is the deployed one (`runtime/modules/astrographer-gnosis.json`): the harness reads the same bytes the app
// loads, so a stale build fails here first. Run with `npm run verify:gnosis-unit`.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { RUNTIME } from './lib.mjs'

const failures = []
function check(name, ok, detail) {
  if (ok) console.log(`  PASS  ${name}`)
  else { failures.push(name); console.log(`  FAIL  ${name}${detail === undefined ? '' : ` — ${detail}`}`) }
}

const ARTIFACT = join(RUNTIME, 'modules', 'astrographer-gnosis.json')
let artifact
try {
  artifact = JSON.parse(readFileSync(ARTIFACT, 'utf8'))
} catch (error) {
  console.error(`[verify-gnosis-unit] cannot read the deployed artifact ${ARTIFACT} — run "npm run deploy" first (${String(error?.message ?? error)})`)
  process.exit(1)
}
// The artifact's `entry` is the main half's function SOURCE (the same string the host evaluates).
const factory = new Function('return (' + artifact.entry + ')')()
const short = (value, size = 300) => JSON.stringify(value ?? null).slice(0, size)
const tick = async (turns = 6) => { for (let i = 0; i < turns; i += 1) await new Promise((done) => setTimeout(done, 0)) }

// ---- THE ENGINE, SCRIPTED: ITS OWN PRECONDITION RULE, AND A SCENARIO'S HAND ON THE REVISION ---------------------------
// The wire shapes are the engine's own (Gnosis `src/wire/crud.rs` / `tests/crud_wire_conformance.rs` V-11/V-12/V-16):
//   · a mutating answer            {payload:{method, resultVersion:2, result:{…document…}, commitToken}}
//   · a stale base revision        HTTP 409 + {payload:{method, error:{code:'conflict', message:'optimistic-concurrency
//                                  conflict: stale base revision'}}}
//   · a read (getDocument)         {payload:{method:'getDocument', result:{…document…}}} (unversioned, token-less)
// `conflictFor` names documents whose UPDATE always answers 409 (the second-409 arm, whatever base is sent); `readRefused`
// makes the document READ refuse (`{status:'refused'}` — the host's own unreachable/timeout arm, no engine object at all).
function createHarness(options = {}) {
  const tools = new Map()
  const listeners = new Map()
  const logs = []
  const events = []
  const requests = []      // every service request: {method, path, method-ish payload}
  const writes = []        // every updateDocument attempt: {documentId, baseRevision, answered:'ok'|'conflict'|…}
  const reads = []         // every getDocument read: {documentId, answered}
  const docs = new Map()   // the engine's store: documentId → {document_id, wiki_id, title, revision, state, tags, author, body}
  const conflictFor = new Set(options.conflictFor ?? [])
  const policy = { readRefused: options.readRefused === true, unreachable: false }
  let nextDoc = 0
  let opSeq = 0

  const answered = (code, body) => ({ status: 'answered', code, body: JSON.stringify(body) })
  const documentOut = (doc) => ({
    document_id: doc.document_id,
    wiki_id: doc.wiki_id,
    revision: doc.revision,
    state: doc.state,
    graph: { nodes: [], edges: [] },
    title: doc.title,
    created_at: '2026-12-20T00:00:00Z',
    updated_at: '2026-12-20T00:00:00Z',
    tags: doc.tags,
    author: doc.author,
  })
  const conflictBody = (method) => ({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, error: { code: 'conflict', message: 'optimistic-concurrency conflict: stale base revision' } } })

  function engineRequest(request) {
    if (request.method !== 'POST') return answered(200, { state: 'Ready', wiki_count: 1, document_count: docs.size })
    let envelope = null
    try { envelope = JSON.parse(request.body) } catch (error) { envelope = null }
    const payload = envelope && envelope.payload ? envelope.payload : {}
    const method = typeof payload.method === 'string' ? payload.method : ''
    const args = payload.args && typeof payload.args === 'object' ? payload.args : {}
    requests.push({ method: request.method, path: request.path, wire: method })
    if (policy.unreachable) return { status: 'refused', reason: 'service-unreachable', message: 'the scenario took the engine away' }
    if (method === 'listWikis') return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, result: [{ wiki_id: 'w1', name: 'astrographer' }] } })
    if (method === 'createWiki') return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, result: { wiki_id: 'w1', name: args.name ?? 'astrographer' } } })
    if (method === 'createDocument') {
      nextDoc += 1
      const id = 'doc-' + String(nextDoc)
      const doc = { document_id: id, wiki_id: args.wikiId ?? 'w1', title: args.body?.title ?? '', revision: 0, state: 'Draft', tags: args.body?.tags ?? [], author: args.body?.author ?? 'astrographer' }
      docs.set(id, doc)
      return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, resultVersion: 2, result: documentOut(doc), commitToken: String((opSeq += 1)) } })
    }
    if (method === 'getDocument') {
      const doc = docs.get(args.documentId)
      reads.push({ documentId: args.documentId ?? '', answered: doc !== undefined && !policy.readRefused })
      if (policy.readRefused || doc === undefined) return { status: 'refused', reason: 'service-unreachable', message: 'the scenario refuses the document read' }
      return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, result: documentOut(doc) } })
    }
    if (method === 'updateDocument') {
      const doc = docs.get(args.documentId)
      const base = args.body?.base_revision
      const attempt = { documentId: args.documentId ?? '', baseRevision: base, answered: 'ok' }
      writes.push(attempt)
      if (doc === undefined) { attempt.answered = 'missing'; return answered(404, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, error: { code: 'not_found', message: 'document not found' } } }) }
      if (conflictFor.has(doc.document_id) || base !== doc.revision) {
        attempt.answered = 'conflict'
        return answered(409, conflictBody(method))
      }
      doc.revision += 1
      if (typeof args.body?.title === 'string' && args.body.title !== '') doc.title = args.body.title
      // THE GRAPH KEEPS ITS LAST CONTENT NODE VALUES, so a live assertion can read what the engine HOLDS (the corpus's text).
      doc.nodes = (args.body?.graph?.nodes ?? []).map((node) => ({ node_id: node.node_id, kind: node.kind, value: node.value }))
      return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, resultVersion: 2, result: documentOut(doc), commitToken: String((opSeq += 1)) } })
    }
    if (method === 'listDocuments') return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, result: { items: Array.from(docs.values()).map(documentOut), total: docs.size } } })
    return answered(404, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method, error: { code: 'not_found', message: 'no such route' } } })
  }

  const service = { request: (request) => Promise.resolve(engineRequest(request)) }
  const ctx = {
    tool(name, fn) { tools.set(name, fn) },
    service(name) { if (name !== 'gnosis') throw new Error('the harness declares only the gnosis service'); return service },
    events: {
      emit(name, data, meta) { events.push({ name, data, meta }); return undefined },
      on(name, fn) { const held = listeners.get(name) ?? []; held.push(fn); listeners.set(name, held) },
    },
    log(kind, message) { logs.push({ kind: String(kind), message: String(message == null ? '' : message) }) },
    call() { return Promise.reject(new Error('the unit harness calls no foreign module')) },
    storage() { throw new Error('the unit harness declares no storage') },
    store() { throw new Error('the unit harness declares no store') },
    node() { throw new Error('the unit harness composes no node') },
    dialogue() { throw new Error('the unit harness opens no dialogue') },
  }
  factory(ctx)

  const call = async (name, args) => {
    const fn = tools.get(name)
    if (typeof fn !== 'function') return { status: 'unavailable', reason: 'tool-missing', tool: name }
    try { return await fn(args) } catch (error) { return { status: 'threw', reason: error && error.message ? error.message : String(error) } }
  }
  // THE CORPUS MODULE'S OWN EVENT (the only route the mirror's authority arrives on): a full `documents` set replaces the
  // mirror, a `changed` delta converges it — the same three arms the real emitter uses.
  const seedCorpus = (documents) => { for (const fn of listeners.get('module:astrographer-corpus.corpus-changed') ?? []) fn({ name: 'module:astrographer-corpus.corpus-changed', data: { documents } }) }
  const changeCorpus = (changed) => { for (const fn of listeners.get('module:astrographer-corpus.corpus-changed') ?? []) fn({ name: 'module:astrographer-corpus.corpus-changed', data: { changed } }) }
  return {
    call,
    seedCorpus,
    changeCorpus,
    // AN ENGINE-SIDE WRITE: the revision the engine holds moves and the mirror is not told — the divergence, made by hand.
    engineWrites: (documentId) => {
      const doc = docs.get(documentId)
      if (doc === undefined) return null
      doc.revision += 1
      doc.title = doc.title + ' (engine-side)'
      return doc.revision
    },
    engineRevision: (documentId) => docs.get(documentId)?.revision ?? null,
    engineNodes: (documentId) => docs.get(documentId)?.nodes ?? [],
    engineDocId: (title) => (Array.from(docs.values()).find((doc) => doc.title === title)?.document_id) ?? '',
    writes: () => writes.slice(),
    reads: () => reads.slice(),
    setConflictFor: (documentId) => conflictFor.add(documentId),
    setReadRefused: (value) => { policy.readRefused = value === true },
    setUnreachable: (value) => { policy.unreachable = value === true },
    events: () => events.slice(),
  }
}

// A corpus document as `astrographer-corpus` emits it: an id, a title, a body and the C1a ledger (one live chunk here, its
// text the whole body — the module slices the span the ledger names, so the wire value is the body).
function corpusDoc(id, title, body) {
  return { id, title, folder: 'Guides', summary: '', body, links: [], tags: [], chunks: [{ chunkId: id + '/c1', hash: 'h-' + body.length + '-' + body.slice(0, 8), start: 0, end: body.length, headingPath: [] }] }
}

// ---- 1. A 200 PATH SAYS SO: no conflicts, the document sent once, and the answer carries the bound ---------------------
{
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'D98 Calm', '# Calm\ncalm body')])
  const synced = await harness.call('gnosis_sync', {})
  const engineId = harness.engineDocId('D98 Calm')
  check('D98: a first sync of a fresh corpus CREATEs the engine document and UPDATEs its graph (the create-then-write path)',
    synced.status === 'synced' && synced.sent === 1 && engineId === 'doc-1' && harness.engineRevision(engineId) === 1,
    short({ synced, engineId, revision: harness.engineRevision(engineId) }))
  check('D98: a sync with no stale precondition answers conflicts:[] — the member is always present, and conflictBound states the cap',
    Array.isArray(synced.conflicts) && synced.conflicts.length === 0 && synced.conflictBound === 20 && synced.conflictsDropped === 0,
    short({ conflicts: synced.conflicts ?? null, conflictBound: synced.conflictBound ?? null, conflictsDropped: synced.conflictsDropped ?? null }))
  const quiet = await harness.call('gnosis_sync', {})
  check('D98: an unchanged corpus still sends NOTHING (the hash guard is untouched) and answers conflicts:[]',
    quiet.sent === 0 && Array.isArray(quiet.conflicts) && quiet.conflicts.length === 0,
    short({ sent: quiet.sent ?? null, conflicts: quiet.conflicts ?? null }))
}

// ---- 2. 409 THEN 200: ONE retry, with the FRESH revision, and the answer names it -------------------------------------
{
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'D98 Retried', '# Retried\nfirst body')])
  await harness.call('gnosis_sync', {})
  const engineId = harness.engineDocId('D98 Retried')
  const mirrorRevision = 1
  // THE DIVERGENCE THE FALSIFIER MEASURED: an engine-side write moves the engine's revision while the mirror holds 1.
  const engineAfter = harness.engineWrites(engineId)
  harness.changeCorpus([corpusDoc('d1', 'D98 Retried', '# Retried\nfirst body\n\n## Added\ncorpus text')])
  const before = harness.writes().length
  const synced = await harness.call('gnosis_sync', {})
  const attempts = harness.writes().slice(before)
  const row = (synced.conflicts ?? [])[0] ?? null
  check('D98: an engine-side write that outran the mirror produces a 409, and the sync RETRIES ONCE with the FRESH revision the engine read route answers',
    attempts.length === 2 && attempts[0].answered === 'conflict' && attempts[0].baseRevision === mirrorRevision
      && attempts[1].answered === 'ok' && attempts[1].baseRevision === engineAfter,
    short({ attempts, engineAfter, reads: harness.reads().slice(-1) }))
  check('D98: the retried document is REPORTED SENT (the corpus is the source of truth — its text landed) and the engine now holds the corpus text',
    synced.sent === 1 && (harness.engineNodes(engineId) ?? []).some((node) => String(node.value).includes('corpus text')),
    short({ sent: synced.sent ?? null, nodes: harness.engineNodes(engineId) }))
  check('D98: the answer NAMES the conflict beside skipped — {documentId, engineRevision, heldRevision, outcome:\'retried\'} and nothing else',
    row !== null && Object.keys(row).sort().join(',') === 'documentId,engineRevision,heldRevision,outcome'
      && row.documentId === engineId && row.engineRevision === engineAfter && row.heldRevision === mirrorRevision && row.outcome === 'retried',
    short({ conflicts: synced.conflicts ?? null }))
  const after = await harness.call('gnosis_sync', {})
  check('D98: the pass AFTER the retry sends nothing (the mirror adopted the engine\'s revision — no write-back loop, no second send)',
    after.sent === 0 && Array.isArray(after.conflicts) && after.conflicts.length === 0,
    short({ sent: after.sent ?? null, conflicts: after.conflicts ?? null }))
}

// ---- 3. 409 TWICE: `unresolved`, NOT sent, and the answer carries it ---------------------------------------------------
{
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'D98 Twice', '# Twice\nfirst body')])
  await harness.call('gnosis_sync', {})
  const engineId = harness.engineDocId('D98 Twice')
  // The engine's revision moves BEHIND the mirror (an engine-side write), and the document's own update is then scripted to
  // refuse EVERY base — so the ONE retry is spent on a fresh revision and the second 409 is the unresolved arm.
  const engineAfter = harness.engineWrites(engineId)
  harness.setConflictFor(engineId)
  harness.changeCorpus([corpusDoc('d1', 'D98 Twice', '# Twice\nfirst body\n\n## More\nmore corpus text')])
  const before = harness.writes().length
  const synced = await harness.call('gnosis_sync', {})
  const attempts = harness.writes().slice(before)
  const row = (synced.conflicts ?? [])[0] ?? null
  check('D98: a second 409 IS `unresolved` — exactly TWO attempts (the retry used the FRESH revision), sent:0, and the row names both revisions',
    attempts.length === 2 && attempts[0].answered === 'conflict' && attempts[0].baseRevision === 1
      && attempts[1].answered === 'conflict' && attempts[1].baseRevision === engineAfter
      && synced.sent === 0 && row !== null && row.outcome === 'unresolved'
      && row.documentId === engineId && row.engineRevision === engineAfter && row.heldRevision === 1,
    short({ attempts, sent: synced.sent ?? null, conflicts: synced.conflicts ?? null }))
  const again = await harness.call('gnosis_sync', {})
  check('D98: an UNRESOLVED document is retried by the NEXT pass (the mirror did not adopt a revision the engine refused, so the divergence is not silently forgotten)',
    again.sent === 0 && (again.conflicts ?? []).length === 1 && (again.conflicts ?? [])[0].outcome === 'unresolved',
    short({ sent: again.sent ?? null, conflicts: again.conflicts ?? null }))
}

// ---- 3b. A RE-READ NAMING THE SAME REVISION: unresolved, and NO pointless second write --------------------------------
{
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'D98 Same', '# Same\nfirst body')])
  await harness.call('gnosis_sync', {})
  const engineId = harness.engineDocId('D98 Same')
  harness.setConflictFor(engineId)
  harness.changeCorpus([corpusDoc('d1', 'D98 Same', '# Same\nfirst body\n\n## Same\nsame corpus text')])
  const before = harness.writes().length
  const synced = await harness.call('gnosis_sync', {})
  const attempts = harness.writes().slice(before)
  const row = (synced.conflicts ?? [])[0] ?? null
  check('D98: a re-read that names the MIRROR\'S OWN revision is not retried — a retry against the same base repeats the same 409 — it is `unresolved` after ONE attempt',
    attempts.length === 1 && attempts[0].answered === 'conflict'
      && synced.sent === 0 && row !== null && row.outcome === 'unresolved' && row.engineRevision === 1 && row.heldRevision === 1,
    short({ attempts, sent: synced.sent ?? null, conflicts: synced.conflicts ?? null }))
}

// ---- 4. A REFUSED RE-READ: `unresolved`, and NO second write ----------------------------------------------------------
{
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'D98 Blind', '# Blind\nfirst body')])
  await harness.call('gnosis_sync', {})
  const engineId = harness.engineDocId('D98 Blind')
  harness.engineWrites(engineId)
  harness.setConflictFor(engineId)
  harness.setReadRefused(true)
  harness.changeCorpus([corpusDoc('d1', 'D98 Blind', '# Blind\nfirst body\n\n## Blind\nblind corpus text')])
  const before = harness.writes().length
  const synced = await harness.call('gnosis_sync', {})
  const attempts = harness.writes().slice(before)
  const row = (synced.conflicts ?? [])[0] ?? null
  check('D98: a REFUSED document read leaves the conflict `unresolved` — ONE attempt, no revision invented (engineRevision:null)',
    attempts.length === 1 && synced.sent === 0 && row !== null && row.outcome === 'unresolved'
      && row.engineRevision === null && row.heldRevision === 1
      && harness.reads().some((read) => read.answered === false),
    short({ attempts, synced, reads: harness.reads() }))
}

// ---- 5. THE BOUND IS STATED, AND A CROWDED PASS SAYS HOW MANY IT DROPPED ----------------------------------------------
{
  // 23 documents whose own engine id is scripted to refuse: the create path's ids are deterministic (`doc-1`…`doc-23`), so a
  // crowded conflict pass is reachable without a live engine.
  const crowded = []
  for (let i = 1; i <= 23; i += 1) crowded.push('doc-' + String(i))
  const harness = createHarness({ conflictFor: crowded })
  const docs = []
  for (let i = 1; i <= 23; i += 1) docs.push(corpusDoc('d' + String(i), 'D98 Bound ' + String(i), '# Bound ' + String(i) + '\nbody'))
  harness.seedCorpus(docs)
  const synced = await harness.call('gnosis_sync', {})
  check('D98: conflicts is BOUNDED at 20, `conflictBound` states the cap and `conflictsDropped` counts the rest — a crowded pass cannot be silently truncated',
    Array.isArray(synced.conflicts) && synced.conflicts.length === 20 && synced.conflictBound === 20
      && synced.conflictsDropped === 3 && synced.sent === 0
      && synced.conflicts.every((row) => row.outcome === 'unresolved'),
    short({ conflicts: (synced.conflicts ?? []).length, conflictBound: synced.conflictBound ?? null, conflictsDropped: synced.conflictsDropped ?? null, sent: synced.sent }))
}

console.log(failures.length === 0
  ? `\n[verify-gnosis-unit] all rows pass`
  : `\n[verify-gnosis-unit] ${failures.length} FAILING row(s):\n  · ${failures.join('\n  · ')}`)
process.exit(failures.length === 0 ? 0 : 1)
