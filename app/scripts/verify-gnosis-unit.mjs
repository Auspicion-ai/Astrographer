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
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { ROOT, RUNTIME } from './lib.mjs'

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
  const requests = []      // every service request: {method, path, wire, body}
  const writes = []        // every updateDocument attempt: {documentId, baseRevision, answered:'ok'|'conflict'|…}
  const reads = []         // every getDocument read: {documentId, answered}
  const docs = new Map()   // the engine's store: documentId → {document_id, wiki_id, title, revision, state, tags, author, body}
  const conflictFor = new Set(options.conflictFor ?? [])
  const policy = { readRefused: options.readRefused === true, unreachable: false, authRefused: false, writeRefused: false, opRefused: null }
  const batchScript = []   // queued literal answers for the `POST /batch` arm (scriptBatch)
  let scriptedAnswer = null // ONE scripted answer, any route and any shape (scriptAnswer) — the adversarial arms
  let nextDoc = 0
  let opSeq = 0
  let cursor = 0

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

  // ---- THE `POST /batch` ARM: THE ENGINE'S OWN DECODER, LINE-FOR-LINE FROM `src/wire/batch.rs` -------------------------
  // THE FIDELITY RULE (SPEC-batched-commit §8, "silent failures to pin deliberately"): this arm is written to the ENGINE'S
  // decoder, never to our intent — or a module row goes green on a body the wire would refuse. The constants and the rule
  // order below are batch.rs's own:
  //   · `MAX_BATCH_BODY_BYTES = 1024 * 1024` (batch.rs:93) and the check is on the RECEIVED body's BYTE length, BEFORE any
  //     decode (batch.rs:179-188) — a `validation_error` naming the limit and the measured size;
  //   · `MAX_BATCH_OPERATIONS = 100` (batch.rs:89) and the 101st is the same request-level `validation_error` naming both
  //     numbers (batch.rs:243-251);
  //   · `atomic`: absent or `true` is accepted, **`false` → 400 `validation_error`** ("a batch is atomic by construction"),
  //     any other type → 400 `invalid_envelope` (batch.rs:206-223);
  //   · `dryRun`: absent → false, boolean → the flag, anything else → 400 `invalid_envelope` (batch.rs:224-233);
  //   · a missing `operations` ARRAY → request-level 400 `invalid_envelope` (batch.rs:234-242);
  //   · an op with a method OUTSIDE `BATCH_METHODS` → **op-level** 400 `invalid_envelope` (batch.rs:286-294);
  //   · a stale `body.base_revision` on an `updateDocument` op → **op-level** 409 `conflict` at that op's index.
  // THE TWO FAILURE ENCODINGS ARE THE ENGINE'S OWN (`encode_batch_failure`, batch.rs:655-669): a request-level refusal is the
  // transport's BARE `{code, message}` (no `failedOp`, no `applied`); an op-level refusal is
  // `{failedOp: <index>, error: {code, message}, applied: false}` — `applied:true` exists only for a post-commit side-effect
  // failure, which this arm never produces.
  // A PREVIEW ANSWERS `200 {valid:true, results:[…]}` with **no `commitTokens` and no `cursor`** (`encode_batch_dry_run`,
  // batch.rs:634-648); a commit answers `{results, commitTokens, cursor, valid}` (batch.rs:608-629). Both are F2 envelopes;
  // only a REFUSAL is bare (guide §1/§5).
  const BATCH_METHODS = ['createDocument', 'updateDocument', 'deleteDocument', 'createFact', 'updateFact', 'deleteFact', 'assignOntologyInstance', 'approveFact']
  const MAX_BATCH_OPERATIONS = 100
  const MAX_BATCH_BODY_BYTES = 1024 * 1024
  const requestLevel = (code, message) => answered(400, { code, message })
  const opLevel = (index, status, code, message) => answered(status, { failedOp: index, error: { code: code, message: message }, applied: false })
  const batchFactView = (args, extra) => Object.assign({
    fact_key: typeof args.factKey === 'string' ? args.factKey : '',
    document_id: typeof args.documentId === 'string' ? args.documentId : '',
    node_id: typeof args.nodeId === 'string' ? args.nodeId : null,
    value: typeof args.value === 'string' ? args.value : '',
    citations: Array.isArray(args.citations) ? args.citations : [],
    updated_at: '2026-12-20T00:00:00Z',
  }, extra ?? {})

  // ONE OP, DECODED AND PREVIEWED (`decode_batch_op`, batch.rs:278-365). The write lands on a SCRATCH revision map, never on
  // `docs` — a preview persists nothing (guide §6), so a scenario that reads back after a preview must see the old state.
  function batchOp(index, operation, scratch, commit) {
    if (operation === null || typeof operation !== 'object' || Array.isArray(operation)) {
      return { refused: opLevel(index, 400, 'invalid_envelope', 'operation ' + String(index) + ': the operation must be a JSON object') }
    }
    if (typeof operation.method !== 'string') {
      return { refused: opLevel(index, 400, 'invalid_envelope', 'operation ' + String(index) + ': missing string "method"') }
    }
    const method = operation.method
    if (BATCH_METHODS.indexOf(method) < 0) {
      return { refused: opLevel(index, 400, 'invalid_envelope', 'operation ' + String(index) + ': the method ' + JSON.stringify(method) + ' is not on the batch allowlist ' + JSON.stringify(BATCH_METHODS) + ' (ontology declarations/migrations are not v1 batch operations)') }
    }
    if (operation.args === undefined) {
      return { refused: opLevel(index, 400, 'invalid_envelope', 'operation ' + String(index) + ': missing "args"') }
    }
    const args = operation.args !== null && typeof operation.args === 'object' ? operation.args : {}
    const rowToken = () => { opSeq += 1; cursor = opSeq; return String(opSeq) }
    if (method === 'createDocument') {
      // A preview's id is the id the commit would have used (batch.rs:631-633) — minted here, written nowhere. A COMMIT
      // mints and lands it (the batch's own transaction); the rows never take that arm (P11 forbids a `dryRun:false` ask).
      if (commit) {
        nextDoc += 1
        const landed = { document_id: 'doc-' + String(nextDoc), wiki_id: args.wikiId ?? 'w1', title: args.body?.title ?? '', revision: 0, state: 'Draft', tags: args.body?.tags ?? [], author: args.body?.author ?? 'astrographer' }
        docs.set(landed.document_id, landed)
        return { result: documentOut(landed), token: rowToken() }
      }
      const id = 'doc-' + String(nextDoc + 1 + index)
      return { result: { document_id: id, wiki_id: args.wikiId ?? 'w1', revision: 0, state: 'Draft', graph: { nodes: [], edges: [] }, title: args.body?.title ?? '', created_at: '2026-12-20T00:00:00Z', updated_at: '2026-12-20T00:00:00Z', tags: args.body?.tags ?? [], author: args.body?.author ?? 'astrographer' }, token: rowToken() }
    }
    if (method === 'updateDocument') {
      const doc = docs.get(args.documentId)
      if (doc === undefined) return { refused: opLevel(index, 404, 'not_found', 'operation ' + String(index) + ': document not found') }
      const held = scratch.has(doc.document_id) ? scratch.get(doc.document_id) : doc.revision
      const base = args.body !== null && typeof args.body === 'object' ? args.body.base_revision : undefined
      // THE ENGINE'S OWN PRECONDITION RULE (batch.rs:465-470 + §4): a base that is not the stored revision is a 409 AT THAT OP.
      if (base !== held) return { refused: opLevel(index, 409, 'conflict', 'operation ' + String(index) + ': optimistic-concurrency conflict: stale base revision') }
      scratch.set(doc.document_id, held + 1)
      return { result: Object.assign(documentOut(doc), { revision: held + 1 }), token: rowToken() }
    }
    if (method === 'deleteDocument') {
      if (!docs.has(args.documentId)) return { refused: opLevel(index, 404, 'not_found', 'operation ' + String(index) + ': document not found') }
      scratch.set(args.documentId, -1)
      return { result: null, token: rowToken() }
    }
    if (method === 'assignOntologyInstance') {
      // THE ROW-LESS OP (guide §2/§3): its token is the literal '0' and it does not move the cursor.
      return { result: { identity: { documentId: args.documentId ?? null, nodeId: args.nodeId ?? null }, type: args.typeName ?? '', properties: args.properties ?? {} }, token: '0' }
    }
    if (method === 'approveFact') {
      // C4: the E1 view **plus** the additive seven-key `attestation` block (guide §7.4). The ENGINE does allow this op — the
      // module's local ops table is what refuses it (P13), so the block must exist here for P13's absence scan to mean
      // anything.
      const block = {
        document_id: typeof args.documentId === 'string' ? args.documentId : 'doc-attestation',
        node_id: 'attestation',
        reason: typeof args.reason === 'string' ? args.reason : '',
        authorship: args.authorship ?? { source: 'Agent', authority: 'Agent' },
        caller: typeof args.caller === 'string' ? args.caller : '',
        at: '2026-12-20T00:00:00Z',
        replaced: { document_id: typeof args.documentId === 'string' ? args.documentId : '', node_id: 'home' },
      }
      return { result: batchFactView(args, { attestation: block }), token: rowToken() }
    }
    // createFact / updateFact / deleteFact. `precondition` is the fact's last_seq as a decimal string; `'0'` is the lib-only
    // sentinel the wire refuses as 400 `validation_error` (guide §4). This arm holds no fact journal, so any other
    // precondition is accepted — the 409-at-op-2 case is P7's LIVE row (a real base), not a scripted one.
    if (method === 'updateFact' || method === 'deleteFact') {
      if (typeof args.precondition === 'string' && args.precondition === '0') {
        return { refused: opLevel(index, 400, 'validation_error', 'operation ' + String(index) + ': a wire precondition is the fact\'s last_seq, never "0"') }
      }
    }
    if (method === 'updateFact') return { result: batchFactView(args), token: rowToken() }
    if (method === 'deleteFact') return { result: batchFactView(args, { retired: true }), token: rowToken() }
    return { result: batchFactView(args), token: rowToken() }
  }

  function batchArm(request, payload) {
    // A SCRIPTED ANSWER WINS (a scenario's hand on the wire: the request-level 400, the two host bodies, a preview success).
    if (batchScript.length > 0) return batchScript.shift()
    const raw = typeof request.body === 'string' ? request.body : ''
    const bytes = Buffer.byteLength(raw, 'utf8')
    if (bytes > MAX_BATCH_BODY_BYTES) {
      return requestLevel('validation_error', 'a batch request carries at most ' + String(MAX_BATCH_BODY_BYTES) + ' bytes of JSON; this one carries ' + String(bytes))
    }
    if (payload.atomic !== undefined) {
      if (payload.atomic === false) return requestLevel('validation_error', 'a batch is atomic by construction: `atomic` must be true or absent; `false` is not a supported mode')
      if (payload.atomic !== true) return requestLevel('invalid_envelope', 'batch payload "atomic" must be a boolean')
    }
    let dryRun = false
    if (payload.dryRun !== undefined) {
      if (typeof payload.dryRun !== 'boolean') return requestLevel('invalid_envelope', 'batch payload "dryRun" must be a boolean')
      dryRun = payload.dryRun
    }
    if (!Array.isArray(payload.operations)) {
      return requestLevel('invalid_envelope', 'batch payload is missing the "operations" array')
    }
    const operations = payload.operations
    if (operations.length > MAX_BATCH_OPERATIONS) {
      return requestLevel('validation_error', 'a batch carries at most ' + String(MAX_BATCH_OPERATIONS) + ' operations; this one carries ' + String(operations.length))
    }
    const scratch = new Map()
    const results = []
    const tokens = []
    for (let index = 0; index < operations.length; index += 1) {
      const decided = batchOp(index, operations[index], scratch, dryRun !== true)
      if (decided.refused !== undefined) return decided.refused
      results.push(decided.result)
      tokens.push(decided.token)
    }
    // THE PREVIEW'S OWN BODY: `{valid:true, results}` and NOTHING else — no `commitTokens`, no `cursor` (batch.rs:634-648).
    if (dryRun) return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { valid: true, results: results } })
    return answered(200, { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { results: results, commitTokens: tokens, cursor: String(cursor), valid: true } })
  }

  function engineRequest(request) {
    const record = { method: request.method, path: request.path, wire: '', body: typeof request.body === 'string' ? request.body : '' }
    requests.push(record)
    // THE ONE-SHOT SCRIPTED ANSWER: a shape the real engine can produce but this harness's arms do not (a 401 whose body
    // is a plain sentence, a host `bridge_*` body, an envelope with no `result`). Consumed by ONE request.
    if (scriptedAnswer !== null) { const held = scriptedAnswer; scriptedAnswer = null; return held }
    if (request.method !== 'POST') return answered(200, { state: 'Ready', wiki_count: 1, document_count: docs.size })
    let envelope = null
    try { envelope = JSON.parse(request.body) } catch (error) { envelope = null }
    const payload = envelope && envelope.payload ? envelope.payload : {}
    const method = typeof payload.method === 'string' ? payload.method : ''
    const args = payload.args && typeof payload.args === 'object' ? payload.args : {}
    if (policy.unreachable) return { status: 'refused', reason: 'service-unreachable', message: 'the scenario took the engine away' }
    // A WRITE THE ENGINE REFUSED while the SERVICE still answers (the arm §10.2's `sync-failed` needs: the wiki is there, the
    // status route is there, and the write is the thing that failed).
    if (policy.writeRefused && (method === 'createDocument' || method === 'updateDocument')) return { status: 'refused', reason: 'service-unreachable', message: 'the scenario refuses the write' }
    // THE 401 ARM: the route requires the boot's Bearer token; a missing/wrong one is `401 {code:'unauthenticated'}` (§1.1).
    if (policy.authRefused) return answered(401, { code: 'unauthenticated', message: 'a valid Bearer token is required' })
    // THE ENVELOPE'S OP-LEVEL REFUSAL (`encode_error`): `{payload:{method, error:{code,message}}}`, the shape a `conflict` or a
    // `validation_error` takes when the transport accepted the request and the OPERATION was judged. The scenario names the
    // method that refuses, so a row can measure WHICH arm the module reads (and that nothing else moved with it).
    if (policy.opRefused !== null && policy.opRefused.method === method) {
      return answered(policy.opRefused.status ?? 400, {
        schemaVersion: 1,
        idFormat: 'opaque-string-v1',
        payload: { method: method, error: { code: policy.opRefused.code, message: policy.opRefused.message } },
      })
    }
    // **THE `/batch` ARM DISPATCHES BEFORE THE METHOD BRANCH** (SPEC-batched-commit §8, second baseline fact): a batch body
    // carries NO `payload.method` at all, so a dispatcher that branches on `payload.method` first 404s every batch the way
    // the bridge 404s the route — the only harness that can test the unit would call a real batch "a missing route". The
    // fallback clause exists for the engine's own `missing "operations"` 400, which by definition cannot carry the array.
    const isBatch = Array.isArray(payload.operations)
      || (payload.operations !== undefined || payload.atomic !== undefined || payload.dryRun !== undefined)
    if (isBatch) {
      record.wire = 'batch'
      return batchArm(request, payload)
    }
    record.wire = method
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
  // ---- THE SESSION AND THE POLICY PEER (`SPEC-batched-commit` §10.1) ------------------------------------------------
  // The module reads its own session's roles through `ctx.auth` (the host's own seam: `authFor`), and the runtime policy
  // over the bus from the shell. The harness scripts BOTH: the roles decide the declarative ceiling, the peer decides what
  // the shell answers (a policy object, a refusal body, or nothing at all — the `policy-unavailable` arm).
  const roleScript = { roles: Array.isArray(options.roles) ? options.roles.slice() : ['guest'] }
  const authListeners = []
  const policyAsks = []
  // 'none' = the shell never answers (the ask dies on the module's own clock — `policy-unavailable`, never permissive).
  // An object = the answered policy (wrapped in the shell's own reply shape). A function = the scenario's hand on the answer.
  let policyPeer = options.policyPeer === undefined ? 'none' : options.policyPeer
  const ctx = {
    tool(name, fn) { tools.set(name, fn) },
    service(name) { if (name !== 'gnosis') throw new Error('the harness declares only the gnosis service'); return service },
    auth: {
      roles: () => roleScript.roles.slice(),
      has: (role) => roleScript.roles.indexOf(role) >= 0,
      onChange: (fn) => {
        authListeners.push(fn)
        return () => { const at = authListeners.indexOf(fn); if (at >= 0) authListeners.splice(at, 1) }
      },
    },
    events: {
      emit(name, data, meta) {
        events.push({ name, data, meta })
        if (name !== 'policy-request') return undefined
        policyAsks.push(data)
        if (policyPeer === 'none') return undefined
        setTimeout(() => {
          const requestId = data && typeof data.requestId === 'string' ? data.requestId : ''
          const answeredPolicy = typeof policyPeer === 'function' ? policyPeer(data) : policyPeer
          if (answeredPolicy === null || answeredPolicy === undefined) return
          for (const fn of listeners.get('module:astrographer-shell.policy-reply') ?? []) {
            try { fn({ name: 'module:astrographer-shell.policy-reply', data: Object.assign({ requestId }, answeredPolicy) }) } catch (error) { logs.push({ kind: 'listener', message: String(error?.message ?? error) }) }
          }
        }, 0)
        return undefined
      },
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
    // THE REQUEST LOG: every service request this scenario made, in order, with the SERIALIZED BODY — the only surface a
    // "zero requests" row (P5/P10/P11/P13) and a "what did it actually send" row (P2/P3) can both read.
    requests: () => requests.slice(),
    batches: () => requests.filter((entry) => entry.wire === 'batch'),
    // A SCENARIO'S HAND ON THE WIRE: the next `/batch` request answers this literal service answer, verbatim (the
    // request-level 400 the engine's own decoder emits, a host `{code:'bridge_path_refused'}`, a preview success body).
    scriptBatch: (answer) => { batchScript.push(answer) },
    scriptAnswer: (answer) => { scriptedAnswer = answer },
    // THE ENGINE ITSELF, for the fidelity self-checks (the scripted arm's shape must be batch.rs's, not our intent).
    engineRequest: (request) => engineRequest(request),
    setConflictFor: (documentId) => conflictFor.add(documentId),
    setReadRefused: (value) => { policy.readRefused = value === true },
    setUnreachable: (value) => { policy.unreachable = value === true },
    setWriteRefused: (value) => { policy.writeRefused = value === true },
    setAuthRefused: (value) => { policy.authRefused = value === true },
    setOpRefused: (held) => { policy.opRefused = held === null || typeof held !== 'object' ? null : { method: held.method, code: held.code, message: held.message, status: held.status } },
    // THE SESSION'S ROLES (the ceiling) and the shell's policy answers (§10.1).
    setRoles: (roles) => {
      roleScript.roles = Array.isArray(roles) ? roles.slice() : ['guest']
      for (const fn of authListeners.slice()) {
        try { fn(roleScript.roles.slice()) } catch (error) { logs.push({ kind: 'listener', message: String(error?.message ?? error) }) }
      }
    },
    setPolicyPeer: (peer) => { policyPeer = peer },
    policyAsks: () => policyAsks.slice(),
    // THE BUS, FROM THE TEST'S SIDE: the corpus's own prepare ask, verbatim (§10.2).
    emit: (data) => { for (const fn of listeners.get('module:astrographer-corpus.chunk-impact-request') ?? []) fn({ name: 'module:astrographer-corpus.chunk-impact-request', data }) },
    events: () => events.slice(),
  }
}

// A corpus document as `astrographer-corpus` emits it: an id, a title, a body and the C1a ledger (one live chunk here, its
// text the whole body — the module slices the span the ledger names, so the wire value is the body).
function corpusDoc(id, title, body) {
  return { id, title, folder: 'Guides', summary: '', body, links: [], tags: [], chunks: [{ chunkId: id + '/c1', hash: 'h-' + body.length + '-' + body.slice(0, 8), start: 0, end: body.length, headingPath: [] }] }
}

const POLICY_DENY = { status: 'answered', policy: { approval: { requireSession: true, agentMayApprove: 'deny' } } }
const POLICY_PROPOSE = { status: 'answered', policy: { approval: { requireSession: true, agentMayApprove: 'propose' } } }
const POLICY_DIRECT_SESSION = { status: 'answered', policy: { approval: { requireSession: true, agentMayApprove: 'direct' } } }
const POLICY_DIRECT_OPEN = { status: 'answered', policy: { approval: { requireSession: false, agentMayApprove: 'direct' } } }
// The op the authority governs: a CLEAN approval (no caller, no authorship — the module supplies both).
const APPROVAL_OP = {
  method: 'approveFact',
  args: { wikiId: 'w1', factKey: 'claim-1', reason: 'the cited node moved', replaces: { citation: { documentId: 'doc-9', nodeId: 'c1' } } },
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

// ======================================================================================================================
// UNIT 1 — `batch-preview-1` (`SPEC-batched-commit.md` §6, **as corrected by §8/v2.1**). TESTS FIRST (S1): THE TOOL DOES NOT
// EXIST YET — S2 is the unit that writes it — so every block below is written against the DOCUMENTED answer and is red as
// `tool-missing` (`call()` answers `{status:'unavailable', reason:'tool-missing', tool:'gnosis_batch_preview'}`).
//
// THE DOCUMENTED SURFACE THE ROWS PIN (v2.1's names, which are binding):
//   `gnosis_batch_preview({ operations: [...], dryRun?: true })`   ← the argument is `operations`, NEVER `ops` (§8 last row);
//     · preview success:  a non-refusal answer carrying `results` and NONE of {commitTokens, cursor, valid} — the STATUS
//                         carries validity, so the engine's own `valid:true` is not forwarded (P12);
//     · `op-not-allowed` + `failedOp:<index>`   a method outside the eight, refused LOCALLY (P5);
//     · `approval-deferred`                     any `approveFact` op, in the LOCAL ops table (P13);
//     · `not-implemented`                        `dryRun:false`, LOCALLY — a commit body is never serialized here (P11);
//     · `cascade-too-large` + `boundKind` + `bound` (a NUMBER, §8 row 2) + the measured value, LOCALLY (P10);
//     · `batch-rejected` + `engineCode`         the engine's request-level bare `{code,message}` (P4/P8);
//     · `engine-unavailable`                    a HOST body (`bridge_path_refused`/`bridge_unreachable`) — never `batch-rejected`;
//   leaf: `rag.gnosis_batch_preview`; `rag.batch` stays the corpus `edit_batch` alias.
// THE LAYER (RCA-12): every row here is ENVELOPE. No app-green is claimable from this file; P7/P9/P15 are elsewhere or live.
// ======================================================================================================================
const GNOSIS_CENSUS_22 = [
  'gnosis_status', 'gnosis_query', 'gnosis_stream', 'gnosis_sync',
  'gnosis_wiki_list', 'gnosis_wiki_get', 'gnosis_wiki_create',
  'gnosis_document_list', 'gnosis_document_get', 'gnosis_document_create', 'gnosis_document_update',
  'gnosis_document_delete', 'gnosis_document_publish', 'gnosis_document_unpublish', 'gnosis_document_archive',
  'gnosis_nodes', 'gnosis_edges', 'gnosis_fact_list', 'gnosis_fact_get', 'gnosis_fact_create',
  'gnosis_fact_update', 'gnosis_fact_delete',
]
// THE SHARED WRAPPER (guide §1/§10): the ONE builder P2 compares against. `dryRun` absent is the COMMIT envelope; `true` is
// the preview. Nothing else may differ between the two (SPEC §6 P2).
function batchEnvelope(operations, dryRun) {
  const payload = { operations: operations, atomic: true }
  if (dryRun !== undefined) payload.dryRun = dryRun
  return { schemaVersion: 1, idFormat: 'opaque-string-v1', payload: payload }
}
// A KEY-ORDER-INSENSITIVE SERIALIZATION: P2 compares two envelopes member-by-member, and JSON.stringify is INSERTION-ORDER
// sensitive — a module that emits `payload{atomic,dryRun,operations}` differs from the canonical wrapper in key ORDER only,
// which is not a difference in the envelope. Sorting every level removes exactly that false red and nothing else.
function stable(value) {
  if (Array.isArray(value)) return '[' + value.map((item) => stable(item)).join(',') + ']'
  if (value === null || typeof value !== 'object') return JSON.stringify(value === undefined ? null : value)
  return '{' + Object.keys(value).sort().map((key) => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}'
}
// THE PREVIEW'S RESULT ROWS, WHEREVER THE TOOL PUTS THEM: P12's claim is the three ABSENCES; the presence half only has to
// stop a `tool-missing`/empty answer passing, so it does not pin the container's home (the module's newer tools spell it
// `value`, and the spec does not name it).
function resultsOf(value, depth = 0) {
  if (depth > 8 || value === null || typeof value !== 'object') return null
  if (Array.isArray(value.results)) return value.results
  for (const key of Object.keys(value)) {
    const found = resultsOf(value[key], depth + 1)
    if (found !== null) return found
  }
  return null
}
// EVERY KEY NAME ANYWHERE IN AN ANSWER (depth-bounded): P12/P13 assert an ABSENCE, and a nested forward would slip past a
// top-level `'x' in answer` test.
function keysAnywhere(value, found = [], depth = 0) {
  if (depth > 8 || value === null || typeof value !== 'object') return found
  if (Array.isArray(value)) { for (const item of value) keysAnywhere(item, found, depth + 1); return found }
  for (const key of Object.keys(value)) { found.push(key); keysAnywhere(value[key], found, depth + 1) }
  return found
}
const BATCH_OP_CREATE = { method: 'createDocument', args: { wikiId: 'w1', body: { title: 'Preview op', tags: [], author: 'astrographer' } } }
const BATCH_OP_FACT = { method: 'createFact', args: { wikiId: 'w1', documentId: 'doc-1', nodeId: 'c1', factKey: 'claim-1', value: 'v', citations: [], authorship: { source: 'Agent', authority: 'Agent' } } }
const BATCH_OP_ONTOLOGY = { method: 'assignOntologyInstance', args: { entity: 'node', typeName: 'T', documentId: 'doc-1', nodeId: 'c1', properties: {} } }
const BATCH_OPS = [BATCH_OP_CREATE, BATCH_OP_FACT, BATCH_OP_ONTOLOGY]

// ---- P1a: THE ARTIFACT CENSUS, AND THE LEAF --------------------------------------------------------------
// §8 row 5 splits P1: P1a is the artifact census (envelope, here); P1b is the recorded guest-reachability note (assembled-app
// observation + the five doc rows), which is deliberately NOT asserted here.
{
  const census = Array.isArray(artifact.capabilities?.tools) ? artifact.capabilities.tools : []
  const publicTools = Array.isArray(artifact.capabilities?.publicTools) ? artifact.capabilities.publicTools : []
  const expected = GNOSIS_CENSUS_22.concat(['gnosis_batch_preview']).slice().sort()
  const named = publicTools.filter((entry) => entry && entry.name === 'gnosis_batch_preview')
  check('P1a: the artifact census has grown by EXACTLY ONE — `gnosis_batch_preview` on the 22 D-98 names, nothing else added or lost',
    census.slice().sort().join(',') === expected.join(','),
    short({ count: census.length, added: census.filter((name) => GNOSIS_CENSUS_22.indexOf(name) < 0), missing: GNOSIS_CENSUS_22.filter((name) => census.indexOf(name) < 0) }))
  check('P1a: the leaf is published ONCE as `{tool:\'gnosis_batch_preview\', name:\'gnosis_batch_preview\'}` (→ `rag.gnosis_batch_preview`) — no second claim, and `rag.batch` is still the corpus `edit_batch` alias, untouched',
    named.length === 1 && named[0].tool === 'gnosis_batch_preview'
      && publicTools.every((entry) => !entry || entry.name !== 'batch'),
    short({ named, batchNames: publicTools.filter((entry) => entry && entry.name === 'batch') }))
}

// ---- P2: ONE WRAPPER, TWO ENVELOPES, `dryRun` THE ONLY DIFFERENCE ---------------------------------------
// THE ONLY ROW THAT BINDS THE FUTURE COMMIT PATH. The commit half cannot be OBSERVED on this wire: P11 refuses `dryRun:false`
// locally (zero requests), so what is asserted is that the preview's serialized body, with `payload.dryRun` removed, IS the
// canonical commit envelope built by the same `batchEnvelope` wrapper from the operations it actually sent — i.e. no other
// member differs. Op-arg injection (the module hard-codes `caller`) lives INSIDE `operations`, so it cannot affect the
// wrapper comparison, which is why this row does not become a spelling test on op args.
{
  const harness = createHarness()
  const answer = await harness.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  const sent = harness.batches()[0] ?? null
  let body = null
  try { body = sent === null ? null : JSON.parse(sent.body) } catch (error) { body = null }
  const commitHalf = body === null ? null : Object.assign({}, body, { payload: Object.assign({}, body.payload) })
  if (commitHalf !== null) delete commitHalf.payload.dryRun
  check('P2: for a fixed operations list the preview and commit envelopes differ ONLY by `dryRun` — stripping it leaves exactly the canonical commit envelope (`schemaVersion` 1, `idFormat` `opaque-string-v1`, `payload{operations, atomic:true}`)',
    body !== null && body.schemaVersion === 1 && body.idFormat === 'opaque-string-v1'
      && Object.keys(body).sort().join(',') === 'idFormat,payload,schemaVersion'
      && Object.keys(body.payload).sort().join(',') === 'atomic,dryRun,operations'
      && stable(commitHalf) === stable(batchEnvelope(body.payload.operations, undefined)),
    short({ answer, sent, body, commitHalf, canonical: body === null ? null : batchEnvelope(body.payload.operations, undefined) }))
}

// ---- P3: `atomic === true`, `dryRun === true`, AND NO `payload.method` ----------------------------------
{
  const harness = createHarness()
  await harness.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  let body = null
  try { body = JSON.parse(harness.batches()[0]?.body ?? 'null') } catch (error) { body = null }
  check('P3: the SERIALIZED preview body carries `payload.atomic === true` and `payload.dryRun === true`, and no `payload.method` (a batch body has none — the dispatcher that branches on it 404s every batch)',
    body !== null && body.payload !== null && body.payload.atomic === true && body.payload.dryRun === true && !('method' in body.payload),
    short({ sent: harness.batches()[0] ?? null }))
  // THE WIRE'S `dryRun` DEFAULTS TO **false** (batch.rs:224-233), i.e. a COMMIT. A preview tool that OMITS the flag when its
  // caller omits it would commit everything it was asked to preview — the stamp must be the module's, not the caller's.
  const omitted = await harness.call('gnosis_batch_preview', { operations: BATCH_OPS })
  let second = null
  try { second = JSON.parse(harness.batches()[1]?.body ?? 'null') } catch (error) { second = null }
  check('P3: an OMITTED `dryRun` still serializes `dryRun: true` — the wire\'s default is `false` (a commit), so omission must never be forwarded as one',
    second !== null && second.payload !== null && second.payload.dryRun === true,
    short({ answer: omitted, sent: harness.batches()[1] ?? null }))
}

// ---- P5: AN OP OUTSIDE THE EIGHT REFUSES **LOCALLY**, NAMING ITS INDEX, WITH ZERO REQUESTS ----------------
{
  const harness = createHarness()
  // "ZERO REQUESTS" IS MEASURED FROM THE CALL, NOT FROM CONSTRUCTION: the module's entry performs ONE boot `GET
  // /engine/status` when it is evaluated (`requests()` records it, wire ''), so the claim is that THIS CALL adds none and
  // that no `/batch` body was ever serialized.
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', {
    operations: [BATCH_OP_CREATE, BATCH_OP_FACT, { method: 'createOntologyDeclaration', args: { typeName: 'T' } }, BATCH_OP_ONTOLOGY],
    dryRun: true,
  })
  check('P5: an op outside the eight refuses LOCALLY as `op-not-allowed` naming its index (`failedOp:2` — a valid op follows it), with ZERO requests made by the call',
    answer.status === 'refused' && answer.reason === 'op-not-allowed' && answer.failedOp === 2
      && harness.requests().length === before && harness.batches().length === 0,
    short({ answer, requests: harness.requests().slice(before), batches: harness.batches().length }))
}

// ---- P10: ONE SIZE FAMILY — `cascade-too-large` + `boundKind` + the NUMERIC `bound` + the MEASURED value ----
// §8 row 2: `bound` is ALREADY a number in the `cascade-too-large` family — those five rows are the CORPUS module's
// (`astrographer-corpus/index.ts:1585/1624/1649/1657/1776` as this unit left them); the
// discriminator is the new `boundKind`. The measured member follows the corpus's own spelling (`bytes`) and the wire's word
// for the count (`operations`) — the ONE name pair this spec leaves open, pinned here so S2 cannot invent a third.
{
  const harness = createHarness()
  const before = harness.requests().length
  const many = []
  for (let i = 0; i < 101; i += 1) many.push({ method: 'createDocument', args: { wikiId: 'w1', body: { title: 'op ' + String(i), tags: [], author: 'astrographer' } } })
  const over = await harness.call('gnosis_batch_preview', { operations: many, dryRun: true })
  check('P10: 101 operations refuse LOCALLY as `cascade-too-large` with `boundKind:\'ops\'`, `bound` 100 (numeric) and the measured count 101 — zero requests',
    over.status === 'refused' && over.reason === 'cascade-too-large' && over.boundKind === 'ops'
      && over.bound === 100 && over.operations === 101
      && harness.requests().length === before && harness.batches().length === 0,
    short({ answer: over, requests: harness.requests().slice(before), batches: harness.batches().length }))
  // THE 1 MiB ARM IS THE ENGINE'S OWN MEASURE (§5): it binds on the NEW bytes our caps never measure, so the pre-flight must
  // SERIALISE THE REAL REQUEST — summing pre-images does not find it.
  const huge = { method: 'updateDocument', args: { caller: 'astrographer', documentId: 'doc-1', body: { base_revision: 1, title: 'Oversized', tags: [], graph: { nodes: [{ node_id: 'c1', kind: 'content', value: 'y'.repeat(1100000) }], edges: [] } } } }
  const fat = await harness.call('gnosis_batch_preview', { operations: [huge], dryRun: true })
  check('P10: a body over 1 MiB refuses LOCALLY as `cascade-too-large` with `boundKind:\'request-bytes\'`, `bound` 1048576 and the MEASURED byte count (> 1048576) — zero requests',
    fat.status === 'refused' && fat.reason === 'cascade-too-large' && fat.boundKind === 'request-bytes'
      && fat.bound === 1048576 && typeof fat.bytes === 'number' && fat.bytes > 1048576 && fat.bytes >= 1100000
      && harness.requests().length === before && harness.batches().length === 0,
    short({ answer: fat, requests: harness.requests().slice(before), batches: harness.batches().length }))
}

// ---- P11: `dryRun:false` REFUSES `not-implemented`, ZERO REQUESTS ----------------------------------------
{
  const harness = createHarness()
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: false })
  check('P11: `dryRun:false` refuses LOCALLY as `not-implemented` with ZERO requests (and no `/batch` body at all) — this unit is preview-only',
    answer.status === 'refused' && answer.reason === 'not-implemented'
      && harness.requests().length === before && harness.batches().length === 0,
    short({ answer, requests: harness.requests().slice(before), batches: harness.batches().length }))
}

// ---- P12: THE PREVIEW ANSWER CARRIES NO `commitTokens`, NO `cursor`, NO `valid` --------------------------
// THE ENGINE'S OWN PREVIEW BODY IS SCRIPTED VERBATIM (`encode_batch_dry_run`, batch.rs:634-648): it DOES carry `valid:true`, and
// the module must not forward it — the status carries validity — nor invent a token or a cursor.
{
  const harness = createHarness()
  harness.scriptBatch({
    status: 'answered', code: 200,
    body: JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { valid: true, results: [{ document_id: 'doc-9', revision: 3, title: 'Previewed' }] } }),
  })
  const answer = await harness.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  const seen = keysAnywhere(answer)
  const rows = resultsOf(answer)
  check('P12: the preview answer carries NO `commitTokens`, NO `cursor` and NO `valid` member ANYWHERE (the status carries validity) — and it does carry the engine\'s one result row',
    answer.status !== 'refused' && Array.isArray(rows) && rows.length === 1
      && harness.batches().length === 1
      && seen.indexOf('commitTokens') < 0 && seen.indexOf('cursor') < 0 && seen.indexOf('valid') < 0,
    short({ answer, keys: seen.join(','), batches: harness.batches().length }))
}

// ---- P13 (SUPERSEDED `2026-12-20` BY §10.1): `approveFact` IS A DECIDABLE OP NOW — AND A REFUSED ONE NEVER PRODUCES AN
// ATTESTATION ---------------------------------------------------------------------------------------------------------
// §8 row 4 refused the op because who-may-approve was undecided; §10.1 decides it, so the row's SUBJECT moves from "there is
// no approval surface" to "the surface refuses by policy and the engine is never asked". The claim it keeps is the one that
// matters: the harness's own batch arm DOES render the engine's seven-key `attestation` block for a scripted `approveFact`, so
// an absence in the refused answer is a REFUSAL, not an empty arm. Both halves are measured here — granted, then refused.
{
  const grantedHarness = createHarness({ roles: ['user'], policyPeer: POLICY_DIRECT_OPEN })
  const granted = await grantedHarness.call('gnosis_batch_preview', { operations: [BATCH_OP_CREATE, APPROVAL_OP], dryRun: true })
  const grantedKeys = keysAnywhere(granted)
  check('P13a (superseded §8 row 4, decided by §10.1): a GRANTED approval reaches the engine in dryRun and its answer carries the engine\'s `attestation` block — the arm this row scans for is REAL',
    granted.status === 'answered' && granted.dryRun === true && grantedKeys.indexOf('attestation') >= 0 && grantedHarness.batches().length === 1,
    short({ status: granted.status, keys: grantedKeys.join(','), batches: grantedHarness.batches().length }))
  const harness = createHarness({ roles: ['user'], policyPeer: POLICY_PROPOSE })
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', { operations: [BATCH_OP_CREATE, APPROVAL_OP], dryRun: true })
  const seen = keysAnywhere(answer)
  check('P13 (superseded wording): the DEFAULT policy refuses the approval op as `approval-needs-human` at its index — zero requests, zero batches, and NO `attestation` member anywhere in the answer',
    answer.status === 'refused' && answer.reason === 'approval-needs-human' && answer.failedOp === 1
      && harness.requests().length === before && harness.batches().length === 0 && seen.indexOf('attestation') < 0,
    short({ answer, keys: seen.join(','), requests: harness.requests().slice(before) }))
}

// ---- S2/ARGUMENT + S2/wikiId: THE TOOL'S TWO OTHER DOCUMENTED ARGUMENTS --------------------------------
// §6's signature is `{operations, dryRun?, wikiId?}`. Two adversarial-pass rows pin the two halves that the P-rows above do not:
// the WIRE'S WORD for the list (a caller arriving from the corpus's `edit_batch`, whose argument is `ops`, is answered by name
// instead of by a round trip that blames the engine), and the ONE wiki a batch is asked about (a fact op carries no path
// segment, so an op that names none inherits the tool's `wikiId` — and an op's own word always wins).
{
  const harness = createHarness()
  const before = harness.requests().length
  const wrongWord = await harness.call('gnosis_batch_preview', { ops: BATCH_OPS, dryRun: true })
  check('S2/argument: `{ops: [...]}` refuses LOCALLY as `value-invalid` naming `operations` — the wire\'s word, never the corpus `edit_batch` spelling — with zero requests',
    wrongWord.status === 'refused' && wrongWord.reason === 'value-invalid'
      && /operations/.test(String(wrongWord.message)) && /edit_batch/.test(String(wrongWord.message))
      && harness.requests().length === before && harness.batches().length === 0,
    short({ answer: wrongWord, batches: harness.batches().length }))
  const wiki = createHarness()
  const inherited = await wiki.call('gnosis_batch_preview', {
    operations: [{ method: 'createFact', args: { documentId: 'doc-1', nodeId: 'c1', factKey: 'k', value: 'v', citations: [{ documentId: 'doc-1', nodeId: 'c1' }] } }],
    wikiId: 'w-batch',
    dryRun: true,
  })
  const ownWord = await wiki.call('gnosis_batch_preview', {
    operations: [{ method: 'createFact', args: { wikiId: 'w-op-own', documentId: 'doc-1', nodeId: 'c1', factKey: 'k', value: 'v', citations: [{ documentId: 'doc-1', nodeId: 'c1' }] } }],
    wikiId: 'w-batch',
    dryRun: true,
  })
  const bodyOf = (index) => { try { return JSON.parse(wiki.batches()[index]?.body ?? 'null') } catch (error) { return null } }
  const first = bodyOf(0)
  const second = bodyOf(1)
  check('S2/wikiId: the tool\'s `wikiId` fills an op that names none (a batch is asked about ONE wiki), and an op\'s OWN `args.wikiId` is never overwritten',
    inherited.status === 'answered' && Array.isArray(inherited.results)
      && first?.payload?.operations?.[0]?.args?.wikiId === 'w-batch'
      && second?.payload?.operations?.[0]?.args?.wikiId === 'w-op-own',
    short({ inherited: { status: inherited.status, reason: inherited.reason }, first: first?.payload?.operations?.[0]?.args ?? null, second: second?.payload?.operations?.[0]?.args ?? null }))
}

// ---- P4/P8: ONE BODY SHAPE, ONE LOCAL NAME — AND THE DISCRIMINATOR READS THE BODY BEFORE THE STATUS -------
// §8 row 3: v2's split (P4 forwarding `atomic:false`, P8 mapping bare bodies separately) collapses into ONE shape,
// `{status:'refused', reason:'batch-rejected', engineCode:'validation_error', message}`, with the wire's code kept as a member.
// §1.10: THREE bare refusal shapes, and ONLY the engine's `{code,message}` is `batch-rejected`; the host's
// `bridge_path_refused`/`bridge_unreachable` are `engine-unavailable` — the discriminator is the fact writer's own host guard
// (`index.ts:1311-1320`: a TOP-LEVEL `{code}` is the transport host's body, never the engine's object).
{
  const harness = createHarness()
  harness.scriptBatch({ status: 'answered', code: 400, body: JSON.stringify({ code: 'validation_error', message: 'a batch is atomic by construction: `atomic` must be true or absent' }) })
  const answer = await harness.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  check('P4/P8: the engine\'s REQUEST-LEVEL 400 bare `{code,message}` maps to ONE local name — `{status:\'refused\', reason:\'batch-rejected\', engineCode:\'validation_error\', message}` — with `failedOp` ABSENT (nothing failed at an op)',
    answer.status === 'refused' && answer.reason === 'batch-rejected' && answer.engineCode === 'validation_error'
      && typeof answer.message === 'string' && answer.message.indexOf('atomic') >= 0 && !('failedOp' in answer)
      && harness.batches().length === 1,
    short({ answer, batches: harness.batches().length }))
}
{
  const refusedPath = createHarness()
  refusedPath.scriptBatch({ status: 'answered', code: 404, body: JSON.stringify({ code: 'bridge_path_refused', message: 'the bridge forwards /engine/status, /rag/query, /rag/stream, /documents, /wikis, /graph/facts …' }) })
  const pathAnswer = await refusedPath.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  const unreachable = createHarness()
  unreachable.scriptBatch({ status: 'answered', code: 502, body: JSON.stringify({ code: 'bridge_unreachable', message: 'fetch failed' }) })
  const unreachableAnswer = await unreachable.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  check('P4/P8: a HOST body (`bridge_path_refused` 404 and `bridge_unreachable` 502) maps to `engine-unavailable` and NEVER to `batch-rejected` — a host refusal means the request never reached the engine',
    pathAnswer.status === 'refused' && pathAnswer.reason === 'engine-unavailable'
      && unreachableAnswer.status === 'refused' && unreachableAnswer.reason === 'engine-unavailable'
      && pathAnswer.reason !== 'batch-rejected' && unreachableAnswer.reason !== 'batch-rejected',
    short({ path: pathAnswer, unreachable: unreachableAnswer }))
  // THE ORDER OF THE TWO TESTS IS THE CLAIM: the host's body arrives at **400** — the very status the engine uses for its own
  // request-level refusal — and must still be `engine-unavailable`. A status-first reader calls this `batch-rejected`; only a
  // body-first discriminator gets it right.
  const hostAt400 = createHarness()
  hostAt400.scriptBatch({ status: 'answered', code: 400, body: JSON.stringify({ code: 'bridge_path_refused', message: 'the bridge refuses /batch until the S4 arm' }) })
  const hostAnswer = await hostAt400.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  check('P4/P8: the discriminator checks the BODY BEFORE the status — a host `{code:\'bridge_path_refused\'}` arriving at the ENGINE\'s own refusal status (400) is still `engine-unavailable`, never `batch-rejected`',
    hostAnswer.status === 'refused' && hostAnswer.reason === 'engine-unavailable',
    short({ answer: hostAnswer }))
}

// ---- P9: A 401 IS THE ENGINE-UNAVAILABLE CLASS, NEVER `batch-rejected` ---------------------------------------
// §8's P9 row: "the *mapping* is an envelope row (`answered(401,{code:'unauthenticated'})`), and a 401 is structurally
// UNREACHABLE through this deployment's transport (the bridge injects the boot token)". So the mapping is pinned here, on the
// body the engine serves at that tier — `{code:'unauthenticated'}` — and NOT against a live call, which cannot produce it.
// THE CLAIM: a request the engine never let reach its dispatcher has not been REJECTED (nothing about the batch was judged),
// so naming it `batch-rejected` would tell a consumer to fix the batch. It is the same class as a host refusal: the engine is
// not usable from here.
{
  const harness = createHarness()
  harness.scriptBatch({ status: 'answered', code: 401, body: JSON.stringify({ code: 'unauthenticated', message: 'a valid Bearer token is required' }) })
  const answer = await harness.call('gnosis_batch_preview', { operations: BATCH_OPS, dryRun: true })
  check('P9: `answered(401, {code:\'unauthenticated\'})` maps to the engine-unavailable CLASS — never `batch-rejected` (the batch was never judged), and the engine\'s own code is carried, not swallowed',
    answer.status === 'refused' && answer.reason === 'engine-unavailable' && answer.reason !== 'batch-rejected'
      && /unauthenticated|Bearer/i.test(String(answer.message)),
    short({ answer }))
}

// ---- H: THE SCRIPTED ENGINE'S FIDELITY TO `batch.rs` (harness self-checks — NOT module rows) --------------
// §8's first "silent failure to pin deliberately": the scripted engine is written to the ENGINE'S DECODER, not to our intent,
// or P3/P4 go green on a body the wire refuses. These two checks exercise the arms the module's LOCAL refusals make
// unreachable from a scenario (a request-level 400, a 101-op body, a > 1 MiB body, an off-allowlist op, a stale base, the
// preview success body) directly against `harness.engineRequest`.
{
  const harness = createHarness()
  const answerOf = (payload) => {
    const answer = harness.engineRequest({ method: 'POST', path: '/batch', body: JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload }) })
    let body = null
    try { body = JSON.parse(answer.body) } catch (error) { body = null }
    return { code: answer.code, status: answer.status, body }
  }
  const atomicFalse = answerOf({ operations: [], atomic: false })
  const dryRunTyped = answerOf({ operations: [], dryRun: 'yes' })
  const missingOps = answerOf({ atomic: true })
  const tooMany = answerOf({ operations: new Array(101).fill({ method: 'createDocument', args: { wikiId: 'w1', body: { title: 'x' } } }) })
  const fatOp = { method: 'updateDocument', args: { documentId: 'doc-1', body: { base_revision: 0, title: 'x', graph: { nodes: [{ node_id: 'c1', kind: 'content', value: 'y'.repeat(1100000) }], edges: [] } } } }
  const oversized = answerOf({ operations: [fatOp], dryRun: true })
  check('H-1 (harness fidelity, batch.rs:89-260): the scripted `/batch` arm answers the engine\'s REQUEST-LEVEL shapes — `atomic:false` 400 `validation_error`, a non-boolean `dryRun` 400 `invalid_envelope`, missing `operations` 400 `invalid_envelope`, 101 ops 400 `validation_error` naming 100 and 101, > 1 MiB 400 `validation_error` naming 1048576 and the measured length — each BARE (`{code,message}`, no `failedOp`, no `applied`)',
    atomicFalse.code === 400 && atomicFalse.body?.code === 'validation_error'
      && dryRunTyped.code === 400 && dryRunTyped.body?.code === 'invalid_envelope'
      && missingOps.code === 400 && missingOps.body?.code === 'invalid_envelope'
      && tooMany.code === 400 && tooMany.body?.code === 'validation_error' && /100/.test(tooMany.body.message) && /101/.test(tooMany.body.message)
      && oversized.code === 400 && oversized.body?.code === 'validation_error' && /1048576/.test(oversized.body.message)
      && [atomicFalse, dryRunTyped, missingOps, tooMany, oversized].every((row) => row.body !== null && !('failedOp' in row.body) && !('applied' in row.body)),
    short({ atomicFalse, dryRunTyped, missingOps, tooMany, oversized }))
  // AN OP-LEVEL REFUSAL IS `{failedOp, error:{code,message}, applied:false}` AT ITS OWN STATUS (batch.rs:145-172/655-669), and a
  // PREVIEW SUCCESS IS `{valid:true, results}` with NONE of `commitTokens`/`cursor` (batch.rs:634-648).
  // A REAL DOCUMENT FIRST, through the landed single-write route: a preview's `createDocument` id is a WOULD-BE id and lands
  // nothing, so a batch `updateDocument` naming it would 404 instead of reaching the 409 arm (guide §6: "a preview id does
  // not exist afterwards").
  harness.engineRequest({ method: 'POST', path: '/documents', body: JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'createDocument', args: { wikiId: 'w1', body: { title: 'Fidelity doc', tags: [], author: 'astrographer' } } } }) })
  const created = answerOf({ operations: [{ method: 'createDocument', args: { wikiId: 'w1', body: { title: 'Previewed doc', tags: [], author: 'astrographer' } } }], dryRun: true })
  const offAllowlist = answerOf({ operations: [{ method: 'createDocument', args: { wikiId: 'w1', body: { title: 'a' } } }, { method: 'createOntologyDeclaration', args: {} }], dryRun: true })
  const staleBase = answerOf({ operations: [{ method: 'updateDocument', args: { documentId: 'doc-1', body: { base_revision: 99, title: 'stale', graph: { nodes: [], edges: [] } } } }], dryRun: true })
  const previewKeys = created.body === null ? [] : Object.keys(created.body.payload ?? {}).sort().join(',')
  check('H-2 (harness fidelity, batch.rs:278-365 / 634-648): an off-allowlist op refuses at ITS INDEX as op-level 400 `invalid_envelope`; a stale `body.base_revision` as op-level 409 `conflict`; both `{failedOp, error, applied:false}` with no top-level `code` — and the preview success body is `{valid, results}` only',
    offAllowlist.code === 400 && offAllowlist.body?.failedOp === 1 && offAllowlist.body?.error?.code === 'invalid_envelope' && offAllowlist.body?.applied === false && !('code' in offAllowlist.body)
      && staleBase.code === 409 && staleBase.body?.failedOp === 0 && staleBase.body?.error?.code === 'conflict' && staleBase.body?.applied === false && !('code' in staleBase.body)
      && created.code === 200 && created.body?.payload?.valid === true && Array.isArray(created.body.payload.results) && created.body.payload.results.length === 1
      && previewKeys === 'results,valid',
    short({ offAllowlist, staleBase, created, previewKeys }))
}

// ---- PREP: THE PREPARE ANSWER (`SPEC-batched-commit` §10.2) — COORDINATES, A BOUNDED SYNC, ONE RE-READ --------------
// The corpus asks this module (the mirror's owner) for the bundle's coordinates before it commits. Three rows: the answer IS
// the mirror's bookkeeping (no engine call when everything is mirrored); a bounded sync honours BOTH of the ask's bounds and
// reports what it did; and a write the engine refused is `sync-failed` naming the document, never a quiet success.
const prepareAskOf = (documents, sync) => ({ kind: 'batch-preview', phase: 'prepare', requestId: 'prep-h', documents, sync })
const prepareReplyOf = (harness) => {
  const rows = harness.events().filter((row) => row.name === 'module:astrographer-gnosis.chunk-impact-reply' && row.data && row.data.phase === 'prepare')
  return rows.length === 0 ? null : rows[rows.length - 1].data
}
const askPrepare = async (harness, documents, sync) => {
  const listeners = harness.events() // no-op read (the events are recorded by emit)
  void listeners
  return null
}
{
  // A MIRRORED CORPUS ANSWERS THE COORDINATES AND ASKS THE ENGINE NOTHING.
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'Prep One', 'prep body one'), corpusDoc('d2', 'Prep Two', 'prep body two')])
  await harness.call('gnosis_sync', {})
  const before = harness.requests().length
  // THE ASK: the corpus's own shape, delivered on the pair this module listens to.
  harness.emit({ kind: 'batch-preview', phase: 'prepare', requestId: 'prep-1', documents: ['d1', 'd2'], sync: { maxDocuments: 8, deadlineMs: 4000 } })
  await tick()
  const reply = prepareReplyOf(harness)
  check('PREP-1: a mirrored corpus answers the COORDINATES from its mirror (engine id + base revision per corpus id), names what is unmirrored, and asks the ENGINE nothing at all',
    reply !== null && reply.status === 'answered' && Array.isArray(reply.coordinates) && reply.coordinates.length === 2
      && reply.coordinates.every((row) => typeof row.engineId === 'string' && row.engineId !== '' && typeof row.baseRevision === 'number')
      && JSON.stringify(reply.unmirrored) === JSON.stringify([])
      && reply.prepared.documents === 0 && harness.requests().length === before && reply.sync?.attempted === false,
    short({ status: reply?.status ?? null, coords: reply?.coordinates?.length ?? null, unmirrored: reply?.unmirrored ?? null, documents: reply?.prepared?.documents ?? null, before, after: harness.requests().length, attempted: reply?.sync?.attempted ?? 'absent' }, 700))
  // A CORPUS ID THIS MIRROR DOES NOT HOLD IS UNMIRRORED, AND A SYNC CANNOT INVENT IT: the id stays unmirrored (the corpus's own
  // `broken-link` rule refuses that item before this answer matters, so this arm costs nothing and claims nothing).
  const ghostHarness = createHarness()
  ghostHarness.seedCorpus([corpusDoc('d1', 'Prep Ghost', 'ghost body')])
  await ghostHarness.call('gnosis_sync', {})
  ghostHarness.emit({ kind: 'batch-preview', phase: 'prepare', requestId: 'prep-1b', documents: ['d1', 'ghost'], sync: { maxDocuments: 8, deadlineMs: 4000 } })
  await tick(10)
  const ghostReply = prepareReplyOf(ghostHarness)
  check('PREP-1b: a corpus id the mirror does not hold is answered UNMIRRORED and stays so (a sync cannot invent a document the corpus never gave it)',
    ghostReply !== null && ghostReply.status === 'answered' && JSON.stringify(ghostReply.unmirrored) === JSON.stringify(['ghost'])
      && ghostReply.prepared?.documents === 0 && ghostReply.coordinates.length === 1,
    short({ reply: ghostReply }))
}
{
  // A BOUNDED SYNC: at most `maxDocuments`, and the deadline is the ask's.
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'Prep B1', 'bounded body one'), corpusDoc('d2', 'Prep B2', 'bounded body two'), corpusDoc('d3', 'Prep B3', 'bounded body three')])
  harness.emit({ kind: 'batch-preview', phase: 'prepare', requestId: 'prep-2', documents: ['d1', 'd2', 'd3'], sync: { maxDocuments: 2, deadlineMs: 4000 } })
  await tick(30)
  const reply = prepareReplyOf(harness)
  const created = harness.requests().filter((row) => row.wire === 'createDocument').length
  check('PREP-2: an unmirrored corpus triggers a BOUNDED sync — at most `maxDocuments` (2 of 3 here), the ask\'s deadline honoured, the receipt {documents, durationMs, conflicts} reported',
    reply !== null && reply.status === 'answered' && reply.sync?.attempted === true
      && created === 2 && reply.prepared?.documents === 2 && typeof reply.prepared?.durationMs === 'number' && Array.isArray(reply.prepared?.conflicts)
      && reply.sync?.documents === 2 && reply.sync?.deadlineMs === 4000,
    short({ reply, created }))
  check('PREP-2b: the ONE re-ask is this side\'s own mirror read — the answer carries the POST-SYNC coordinates and names what the bound left unmirrored',
    reply !== null && reply.coordinates.length === 2 && JSON.stringify(reply.unmirrored) === JSON.stringify(['d3']),
    short({ coordinates: reply?.coordinates ?? null, unmirrored: reply?.unmirrored ?? null }))
}
{
  // A WRITE THE ENGINE REFUSED IS `sync-failed`, NAMING THE DOCUMENT.
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'Prep R1', 'refused body one')])
  harness.setWriteRefused(true)
  harness.emit({ kind: 'batch-preview', phase: 'prepare', requestId: 'prep-3', documents: ['d1'], sync: { maxDocuments: 8, deadlineMs: 4000 } })
  await tick(20)
  const reply = prepareReplyOf(harness)
  check('PREP-3: a sync the engine did not take answers `sync-failed` NAMING the document (the corpus answers `cascade-prepare-failed` from it) — never a quiet `answered`',
    reply !== null && reply.status === 'refused' && reply.reason === 'sync-failed' && reply.documentId === 'd1',
    short({ reply }))
}

// ---- POL: THE APPROVAL AUTHORITY IS CONFIGURABLE (`SPEC-batched-commit` §10.1) --------------------------
// THREE enforcement words, all LOCAL (the engine is never asked): `approval-denied` (the knob says no, or the declarative
// ceiling holds), `approval-needs-human` (`propose`, and no human act), `approval-needs-session` (`requireSession` and no
// operator session). Absent policy is `policy-unavailable`, NEVER a permissive default.
const approvalCount = (answer) => {
  let list = 0
  for (const key of Object.keys(answer ?? {})) if (key === 'approval') list += 1
  return list
}

// POL-0: THE DECLARATIVE CEILING IS IN THE ARTIFACT, NOT IN A RECORD.
check('POL-0: the artifact DECLARES the approval surface\'s ceiling — `capabilities.auth.gates.tools.gnosis_batch_preview` is exactly `[\'user\',\'admin\']` (the static floor no runtime policy can raise)',
  JSON.stringify(artifact.capabilities?.auth?.gates?.tools?.gnosis_batch_preview ?? null) === JSON.stringify(['user', 'admin']),
  short({ gates: artifact.capabilities?.auth?.gates ?? null }))

// POL-1: NO POLICY OVER THE BUS = REFUSAL BY NAME, NEVER A PERMISSIVE DEFAULT.
{
  const harness = createHarness({ policyPeer: 'none' })
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  check('POL-1: with the shell answering nothing the approval refuses `policy-unavailable` AT ITS OP INDEX (zero engine requests, zero batches) — absence is never permission',
    answer.status === 'refused' && answer.reason === 'policy-unavailable' && answer.failedOp === 0
      && harness.requests().length === before && harness.batches().length === 0 && harness.policyAsks().length === 1,
    short({ answer, asks: harness.policyAsks().length, requests: harness.requests().slice(before) }))
}

// POL-2 / POL-3: THE TWO NARROWING KNOB VALUES, EACH ITS OWN WORD.
{
  const denied = createHarness({ roles: ['user'], policyPeer: POLICY_DENY })
  const deniedBefore = denied.requests().length
  const denyAnswer = await denied.call('gnosis_batch_preview', { operations: [BATCH_OP_CREATE, APPROVAL_OP], dryRun: true })
  check('POL-2: `agentMayApprove:\'deny\'` refuses the approval as `approval-denied` at ITS index (1, after a legal op) with zero requests — the whole batch is never asked',
    denyAnswer.status === 'refused' && denyAnswer.reason === 'approval-denied' && denyAnswer.failedOp === 1
      && denied.requests().length === deniedBefore && denied.batches().length === 0,
    short({ answer: denyAnswer, batches: denied.batches().length }))
  const proposed = createHarness({ roles: ['user'], policyPeer: POLICY_PROPOSE })
  const proposeBefore = proposed.requests().length
  const proposeAnswer = await proposed.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  check('POL-3: the DEFAULT `propose` refuses `approval-needs-human` at the index (an agent may stage one, the commit of that op needs a human act) — zero requests',
    proposeAnswer.status === 'refused' && proposeAnswer.reason === 'approval-needs-human' && proposeAnswer.failedOp === 0
      && proposed.requests().length === proposeBefore && proposed.batches().length === 0,
    short({ answer: proposeAnswer, batches: proposed.batches().length }))
}

// POL-4 / POL-5: `requireSession` DECIDES WHETHER THE MODULE'S OWN IDENTITY SUFFICES.
{
  const noSession = createHarness({ roles: ['guest'], policyPeer: POLICY_DIRECT_SESSION })
  const before = noSession.requests().length
  const answer = await noSession.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  check('POL-4: `direct` with `requireSession:true` and no operator session refuses `approval-needs-session` at the index — zero requests',
    answer.status === 'refused' && answer.reason === 'approval-needs-session' && answer.failedOp === 0
      && noSession.requests().length === before && noSession.batches().length === 0,
    short({ answer, batches: noSession.batches().length }))
  const open = createHarness({ roles: ['user'], policyPeer: POLICY_DIRECT_OPEN })
  const accepted = await open.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  let sent = null
  try { sent = JSON.parse(open.batches()[0]?.body ?? 'null') } catch (error) { sent = null }
  const projected = sent?.payload?.operations?.[0] ?? null
  check('POL-5: `direct` + `requireSession:false` ACCEPTS the op — the preview is forwarded (dryRun stays true), the projected op carries the module\'s own identity and `authority:\'Agent\'` ONLY, and the answer names the decision',
    accepted.status === 'answered' && accepted.dryRun === true
      && projected?.method === 'approveFact' && projected?.args?.caller === 'astrographer'
      && projected?.args?.authorship?.authority === 'Agent' && projected?.args?.authorship?.source === 'Agent'
      && accepted.approval?.decision === 'granted' && accepted.approval?.authority === 'Agent',
    short({ answer: accepted, projected }))
}

// POL-6: THE CEILING CANNOT BE WIDENED BY THE RECORD.
{
  const harness = createHarness({ roles: ['guest'], policyPeer: POLICY_DIRECT_OPEN })
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  check('POL-6: a policy of `direct` + `requireSession:false` CANNOT widen the ceiling — a guest session still refuses `approval-denied`, the answer names `ceiling:\'user|admin\'`, and zero requests are made',
    answer.status === 'refused' && answer.reason === 'approval-denied' && answer.failedOp === 0
      && answer.ceiling === 'user|admin' && harness.requests().length === before && harness.batches().length === 0,
    short({ answer, batches: harness.batches().length }))
}

// POL-7: A CALLER THAT NAMES ITS OWN IDENTITY IS REFUSED, NOT REWRITTEN.
{
  const harness = createHarness({ roles: ['admin'], policyPeer: POLICY_DIRECT_OPEN })
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', {
    operations: [{ method: 'approveFact', args: { caller: 'operator:alice', authorship: { source: 'Agent', authority: 'HumanSenior' }, wikiId: 'w1', factKey: 'claim-1', reason: 'r' } }],
    dryRun: true,
  })
  const seen = keysAnywhere(answer)
  check('POL-7: an approval op that supplies `caller`/`authorship` refuses `value-invalid` at its index (the module supplies both; an op that chose its own authority is the hole §4.4 leaves open) — zero requests, no `attestation` anywhere',
    answer.status === 'refused' && answer.reason === 'value-invalid' && answer.failedOp === 0
      && /caller/.test(String(answer.message)) && /authorship/.test(String(answer.message))
      && harness.requests().length === before && harness.batches().length === 0 && seen.indexOf('attestation') < 0,
    short({ answer, keys: seen.join(','), batches: harness.batches().length }))
}

// POL-8: THE POLICY IS CACHED WITH THE SESSION IDENTITY, AND A CHANGED SESSION ASKS AGAIN.
{
  const harness = createHarness({ roles: ['user'], policyPeer: POLICY_PROPOSE })
  await harness.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  const afterFirst = harness.policyAsks().length
  await harness.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  const afterSecond = harness.policyAsks().length
  harness.setRoles(['admin'])
  await harness.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  const afterSession = harness.policyAsks().length
  check('POL-8: the policy is read ONCE per session (a second ask in the same session reuses it), and a session change invalidates the cache — the ask is repeated exactly once',
    afterFirst === 1 && afterSecond === 1 && afterSession === 2,
    short({ afterFirst, afterSecond, afterSession, asks: harness.policyAsks().map((ask) => ask && ask.session) }))
}

// POL-9: A MALFORMED POLICY IS AN ABSENT ONE.
{
  const harness = createHarness({ roles: ['user'], policyPeer: { status: 'answered', policy: { approval: { requireSession: false, agentMayApprove: 'widen' } } } })
  const before = harness.requests().length
  const answer = await harness.call('gnosis_batch_preview', { operations: [APPROVAL_OP], dryRun: true })
  check('POL-9: a policy whose knob value the family\'s shape would refuse (`agentMayApprove:\'widen\'`) is `policy-unavailable`, not a guess — zero requests',
    answer.status === 'refused' && answer.reason === 'policy-unavailable' && harness.requests().length === before && harness.batches().length === 0,
    short({ answer, batches: harness.batches().length }))
}

// ---- BRIDGE: THE `/batch` ADMISSION (`SPEC-batched-commit` §13) — MEASURED WITHOUT THE ENGINE ------------
// The bridge is a SCRIPT (`scripts/gnosis-bridge.mjs`), so its admission decision is ONE PURE function
// (`scripts/bridge-admission.mjs`) that this battery drives directly; `verify-gnosis-live.mjs` drives the same rule END TO END
// through the real proxy (the default refusal and the opt-in positive are both measured at the host there).
//
// THE CLAIM: the COMMIT arm is DELIBERATE AND OFF BY DEFAULT. A loopback client must not be able to commit around the module
// on a deployment that never opted in — and the opt-in is ONE env value with ONE spelling, admitting ONE body shape (an
// EXPLICIT `payload.dryRun === false`), never the wire's silent default.
let bridgeAdmission = null
try { bridgeAdmission = await import('./bridge-admission.mjs') } catch (error) { bridgeAdmission = null }
const COMMIT_ENV = 'PROVIDENT_ALLOW_BATCH_COMMIT'
const admissionOf = (env, method, payload) => (bridgeAdmission === null
  ? null
  : bridgeAdmission.batchAdmission({ env, method, body: payload === undefined ? '' : JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload }) }))
const COMMITTING = { operations: [{ method: 'createDocument', args: { body: { title: 'a loopback commit' } } }], atomic: true, dryRun: false }
const PREVIEWING = { operations: [], atomic: true, dryRun: true }
{
  const commit = admissionOf({}, 'POST', COMMITTING)
  const absent = admissionOf({}, 'POST', { operations: [], atomic: true })
  const get = admissionOf({}, 'GET', COMMITTING)
  const preview = admissionOf({}, 'POST', PREVIEWING)
  check('BRIDGE-1: on a DEFAULT deployment a POST whose `payload.dryRun` is `false` (and one that OMITS it — the wire\'s own default is a commit) is REFUSED `bridge_commit_refused` (403) with the opt-in env NAMED in the sentence, a GET is `bridge_method_refused` (405), and a preview is admitted',
    commit !== null && commit.allow === false && commit.status === 403 && commit.code === 'bridge_commit_refused'
      && /PROVIDENT_ALLOW_BATCH_COMMIT/.test(String(commit.message))
      && absent !== null && absent.allow === false && absent.status === 403 && absent.code === 'bridge_commit_refused'
      && get !== null && get.allow === false && get.status === 405 && get.code === 'bridge_method_refused'
      && preview !== null && preview.allow === true,
    short({ commit, absent, get, preview, module: bridgeAdmission !== null }, 600))
  const optedCommit = admissionOf({ [COMMIT_ENV]: '1' }, 'POST', COMMITTING)
  const optedAbsent = admissionOf({ [COMMIT_ENV]: '1' }, 'POST', { operations: [], atomic: true })
  const optedTruthy = admissionOf({ [COMMIT_ENV]: 'true' }, 'POST', COMMITTING)
  const optedGet = admissionOf({ [COMMIT_ENV]: '1' }, 'GET', COMMITTING)
  check('BRIDGE-2: the opt-in is ONE env value with ONE spelling — `PROVIDENT_ALLOW_BATCH_COMMIT=1` admits an EXPLICIT `payload.dryRun === false` and nothing else (`true` as a value, a body that OMITS the flag, and a GET all stay refused)',
    optedCommit !== null && optedCommit.allow === true
      && optedAbsent !== null && optedAbsent.allow === false && optedAbsent.code === 'bridge_commit_refused'
      && optedTruthy !== null && optedTruthy.allow === false && optedTruthy.code === 'bridge_commit_refused'
      && optedGet !== null && optedGet.allow === false && optedGet.code === 'bridge_method_refused',
    short({ optedCommit, optedAbsent, optedTruthy, optedGet }, 600))
}

// ---- GCOMMIT: THE COMMIT DOOR (`SPEC-batched-commit` §10.3's second leg, §13 AS BUILT) --------------------
// The corpus issues the batch over the bus; THIS half owns the wire. The ask names the documents the commit writes and the
// `engineBases` the intent was made with, and the answer is the wire's own COMMIT body — `{results, commitTokens, cursor}`,
// which a preview never carries. Four rules are rows below:
//   · ONE request, and NEVER a retry (a retried `createDocument` mints a SECOND document silently);
//   · an op-level refusal keeps the wire's `{failedOp, error, applied}`;
//   · `applied:true` is `batch-partial` — the graph landed and a post-commit side effect failed;
//   · the request-level bare bodies go through the SAME three-shape discriminator the preview uses (body before status).
const commitReplyOf = (harness) => {
  const rows = harness.events().filter((row) => row.name === 'module:astrographer-gnosis.chunk-impact-reply' && row.data && row.data.kind === 'batch-commit')
  return rows.length === 0 ? null : rows[rows.length - 1].data
}
const commitAsk = (requestId, documents, engineBases) => ({ kind: 'batch-commit', requestId, documents, engineBases })
async function commitDoor() {
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'Commit One', 'commit body one')])
  await harness.call('gnosis_sync', {})
  const engineId = harness.engineDocId('Commit One')
  return { harness, engineId, documents: [corpusDoc('d1', 'Commit One', 'commit body two')] }
}
{
  // THE SUCCESS ARM: the same envelope, `dryRun:false`, the ask's bases, and the wire's commit receipt.
  const { harness, engineId, documents } = await commitDoor()
  const before = harness.batches().length
  harness.emit(commitAsk('commit-1', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const reply = commitReplyOf(harness)
  const sent = harness.batches()[before] ?? null
  let body = null
  try { body = JSON.parse(sent?.body ?? 'null') } catch (error) { body = null }
  check('GCOMMIT-1: a `batch-commit` ask sends ONE `POST /batch` with the SAME wrapper and `dryRun:false` — one `updateDocument` per asked document carrying the ask\'s `engineBases` base revision — and answers `{results, commitTokens, cursor}` with `dryRun:false` (the receipt a preview never carries)',
    reply !== null && reply.status === 'answered' && reply.dryRun === false && Array.isArray(reply.results) && reply.results.length === 1
      && Array.isArray(reply.commitTokens) && reply.commitTokens.length === 1 && typeof reply.cursor === 'string'
      && reply.requestId === 'commit-1'
      && body !== null && body.payload.dryRun === false && body.payload.atomic === true
      && Object.keys(body).sort().join(',') === 'idFormat,payload,schemaVersion' && !('method' in body.payload)
      && body.payload.operations.length === 1 && body.payload.operations[0].method === 'updateDocument'
      && body.payload.operations[0].args.documentId === engineId
      && body.payload.operations[0].args.body.base_revision === 1,
    short({ reply, body }, 700))
  // AN OP-LEVEL REFUSAL, `applied:false`: the wire's own shape, and the ONE repairable code keeps its own name.
  harness.scriptBatch({ status: 'answered', code: 409, body: JSON.stringify({ failedOp: 0, error: { code: 'conflict', message: 'optimistic-concurrency conflict: stale base revision' }, applied: false }) })
  harness.emit(commitAsk('commit-2', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const conflicted = commitReplyOf(harness)
  check('GCOMMIT-2: an op-level refusal `applied:false` answers `batch-conflict` (a stale base is the ONE repairable code) carrying the wire\'s own `{failedOp, error:{code,message}, applied:false}` — the graph did NOT land',
    conflicted !== null && conflicted.status === 'refused' && conflicted.reason === 'batch-conflict'
      && conflicted.failedOp === 0 && conflicted.applied === false
      && conflicted.error?.code === 'conflict' && typeof conflicted.error?.message === 'string'
      && conflicted.commitTokens === undefined && conflicted.cursor === undefined,
    short({ conflicted }, 500))
  // AN OP-LEVEL REFUSAL THE CONSUMER CANNOT REPAIR: `batch-rejected`, same shape.
  harness.scriptBatch({ status: 'answered', code: 400, body: JSON.stringify({ failedOp: 0, error: { code: 'invalid_envelope', message: 'operation 0: missing "args"' }, applied: false }) })
  harness.emit(commitAsk('commit-3', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const rejected = commitReplyOf(harness)
  check('GCOMMIT-2b: a non-conflict op-level refusal is `batch-rejected` with the same `{failedOp, error, applied:false}` body — the wire\'s code rides `error.code`, never a phantom member',
    rejected !== null && rejected.status === 'refused' && rejected.reason === 'batch-rejected'
      && rejected.failedOp === 0 && rejected.applied === false && rejected.error?.code === 'invalid_envelope',
    short({ rejected }, 400))
  // `applied:true`: THE GRAPH LANDED and a post-commit side effect failed. NEVER retried.
  const beforePartial = harness.batches().length
  harness.scriptBatch({ status: 'answered', code: 500, body: JSON.stringify({ failedOp: 0, error: { code: 'internal', message: 'the post-commit projection failed' }, applied: true }) })
  harness.emit(commitAsk('commit-4', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const partial = commitReplyOf(harness)
  check('GCOMMIT-3: `applied:true` answers `batch-partial` — the graph LANDED and a post-commit side effect failed — and it is NEVER retried (exactly ONE request went out)',
    partial !== null && partial.status === 'refused' && partial.reason === 'batch-partial'
      && partial.applied === true && partial.error?.code === 'internal'
      && harness.batches().length === beforePartial + 1,
    short({ partial, sent: harness.batches().length - beforePartial }, 400))
  // THE REQUEST-LEVEL BARE BODIES: the SAME three-shape discriminator (the BODY decides, never the status).
  harness.scriptBatch({ status: 'answered', code: 400, body: JSON.stringify({ code: 'validation_error', message: 'a batch is atomic by construction' }) })
  harness.emit(commitAsk('commit-5', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const requestLevel = commitReplyOf(harness)
  harness.scriptBatch({ status: 'answered', code: 403, body: JSON.stringify({ code: 'bridge_commit_refused', message: 'a deployment that did not opt in' }) })
  harness.emit(commitAsk('commit-6', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const hostRefused = commitReplyOf(harness)
  check('GCOMMIT-4: request-level bare bodies keep the ONE three-shape discriminator — the engine\'s `{code,message}` is `batch-rejected` (with `engineCode`), the HOST\'s `bridge_commit_refused` is `engine-unavailable` (a request the engine never judged is not a rejected batch)',
    requestLevel !== null && requestLevel.status === 'refused' && requestLevel.reason === 'batch-rejected'
      && requestLevel.engineCode === 'validation_error' && requestLevel.failedOp === undefined
      && hostRefused !== null && hostRefused.status === 'refused' && hostRefused.reason === 'engine-unavailable'
      && /bridge_commit_refused/.test(String(hostRefused.message)),
    short({ requestLevel, hostRefused }, 600))
  // A 401 IS THE ENGINE-UNUSABLE CLASS ON THIS PATH TOO.
  harness.scriptBatch({ status: 'answered', code: 401, body: JSON.stringify({ code: 'unauthenticated', message: 'a valid Bearer token is required' }) })
  harness.emit(commitAsk('commit-7', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const unauth = commitReplyOf(harness)
  check('GCOMMIT-5: a 401 `unauthenticated` on the commit path is `engine-unavailable` — the engine\'s auth tier refused before the dispatcher read the batch, so nothing was judged',
    unauth !== null && unauth.status === 'refused' && unauth.reason === 'engine-unavailable'
      && /auth tier/.test(String(unauth.message)) && unauth.failedOp === undefined,
    short({ unauth }, 400))
  // A LOST ANSWER: the commit's OWN word, the rule NAMED, and no retry.
  const beforeLost = harness.batches().length
  harness.scriptBatch({ status: 'refused', reason: 'service-timeout', message: 'the service door did not answer' })
  harness.emit(commitAsk('commit-8', documents, { d1: { documentId: engineId, revision: 1 } }))
  await tick(14)
  const lost = commitReplyOf(harness)
  check('GCOMMIT-6: a lost transport answer is `batch-commit-timeout` — its OWN word, never the preview\'s — the sentence names the rule (`rederive`, never `retry`) and exactly ONE request went out',
    lost !== null && lost.status === 'refused' && lost.reason === 'batch-commit-timeout'
      && /rederive/i.test(String(lost.message)) && /retry/i.test(String(lost.message))
      && harness.batches().length === beforeLost + 1,
    short({ lost, sent: harness.batches().length - beforeLost }, 500))
  // A DOCUMENT THE ASK NAMES WITH NO BASE IS REFUSED, NOT GUESSED: the base is the intent's, and this half never invents one.
  const beforeNoBase = harness.batches().length
  harness.emit(commitAsk('commit-9', documents, {}))
  await tick(14)
  const noBase = commitReplyOf(harness)
  check('GCOMMIT-7: an asked document the `engineBases` do not cover is `value-invalid` NAMING it, with ZERO requests — a commit never invents a base revision',
    noBase !== null && noBase.status === 'refused' && noBase.reason === 'value-invalid'
      && /d1/.test(String(noBase.message)) && harness.batches().length === beforeNoBase,
    short({ noBase, sent: harness.batches().length - beforeNoBase }, 400))
}

// ======================================================================================================================
// CRUD-NAMES — **A REFUSAL NAMES ITS CAUSE** (the unit this pass added; THE ENGINE'S AUTH TIER IS NOT AN ANONYMOUS
// `refused`). THE DEFECT: `gnosisCrudRun` (the ten wiki/document CRUD tools) reduced EVERY non-answer to a bare
// `{status:'refused'}` — no `reason`, no `message`, no `engineCode`. So the two cases a consumer must tell apart answered the
// same shape: the ENGINE's auth tier refusing (`401 {code:'unauthenticated'}`, D-103's direct-spawn measurement) and the
// DOOR refusing (the host's `service-disabled`/`service-approval-required`/`service-unreachable`). The batch arm already
// ruled this (`P9`: a 401 is the engine-unusable class, and the engine's own code rides the message); the CRUD arm did not.
//
// The claim pinned here is the DISCRIMINATOR and the CARRIED CAUSE — `reason` is the module's own ruled word, `engineCode`
// the engine's, `message` whoever's sentence it was — on three arms plus a control that the success path is unmoved.
// ======================================================================================================================
{
  // THE TRANSPORT ARM: the host's door refused (a stopped service, an unapproved one, an unreachable engine). The DOOR's
  // word is the cause, and it must survive the CRUD mapping instead of collapsing to `refused`.
  const harness = createHarness()
  harness.seedCorpus([corpusDoc('d1', 'CRUD door', '# Door\ndoor body')])
  const healthy = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-CONTROL: with the engine answering, the ten CRUD tools are unmoved — `gnosis_document_list` answers `status:\'answered\'` with its `value`',
    healthy !== null && healthy.status === 'answered' && healthy.value !== undefined && healthy.reason === undefined,
    short(healthy, 300))
  harness.setUnreachable(true)
  const door = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-DOOR-1: a DOOR refusal is NAMED — `reason:\'service-unreachable\'` and the host\'s own sentence, never a bare `{status:\'refused\'}`',
    door !== null && door.status === 'refused' && door.reason === 'service-unreachable'
      && /took the engine away/.test(String(door.message)),
    short(door, 400))
  harness.setUnreachable(false)
  // THE AUTH ARM (D-103's measured shape): the engine answers `401 {code:'unauthenticated'}` on every route but
  // `/engine/status`. That is the ENGINE-UNAVAILABLE class (`P9`'s ruling, the same one the batch arm made) and the engine's
  // own code rides beside it — a consumer can tell "the credential was refused" from "the engine is absent".
  harness.setAuthRefused(true)
  const authDocuments = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  const authWikis = await harness.call('gnosis_wiki_list', {})
  check('CRUD-AUTH-1: the engine\'s `401 unauthenticated` is the engine-unavailable CLASS with the engine\'s code carried — `{reason:\'engine-unavailable\', engineCode:\'unauthenticated\'}` and a sentence naming the auth tier',
    authDocuments !== null && authDocuments.status === 'refused' && authDocuments.reason === 'engine-unavailable'
      && authDocuments.engineCode === 'unauthenticated' && /auth tier/.test(String(authDocuments.message)),
    short(authDocuments, 500))
  check('CRUD-AUTH-2: EVERY CRUD tool takes that same arm — `gnosis_wiki_list` names the auth tier too (one reader, one word, no per-tool paraphrase)',
    authWikis !== null && authWikis.status === 'refused' && authWikis.reason === 'engine-unavailable'
      && authWikis.engineCode === 'unauthenticated' && /auth tier/.test(String(authWikis.message)),
    short(authWikis, 400))
  harness.setAuthRefused(false)
  // THE OPERATION ARM: the transport accepted the request and the ENGINE judged the OPERATION — an `error` envelope. Its code
  // and its sentence are the engine's, and the module's word is its own (`engine-refused`), so the three arms are three shapes.
  harness.setOpRefused({ method: 'listDocuments', code: 'validation_error', message: 'page_size must be in 1..=100', status: 400 })
  const judged = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-ERROR-1: an ENGINE operation refusal is `reason:\'engine-refused\'` with the engine\'s `engineCode` and message carried verbatim — the sentence is the other party\'s, the word is this module\'s',
    judged !== null && judged.status === 'refused' && judged.reason === 'engine-refused'
      && judged.engineCode === 'validation_error' && judged.message === 'page_size must be in 1..=100',
    short(judged, 400))
  harness.setOpRefused(null)
  const quiet = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-CONTROL: with every arm released the reader is back to its success shape — no sticky refusal',
    quiet !== null && quiet.status === 'answered' && quiet.reason === undefined,
    short(quiet, 300))

  // ---- THE ADVERSARIAL ARMS: the bodies a real engine/proxy sends that this harness's own arms do not -----------------
  // THE FIRST DRAFT OF THIS FIX DECIDED THE AUTH TIER BY THE BODY (`body.code === 'unauthenticated'`) — so a `401` whose body
  // is a bare sentence, plain text, or an envelope lost BOTH the tier and the cause (measured: `{"status":"refused",
  // "value":null}` for `{detail:…}`, and `gnosis-malformed` for `Unauthorized`). The STATUS is the transport's own fact and
  // decides first; the body only refines the sentence.
  harness.scriptAnswer({ status: 'answered', code: 401, body: JSON.stringify({ detail: 'missing bearer token' }) })
  const bareSentence = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  harness.scriptAnswer({ status: 'answered', code: 401, body: 'Unauthorized' })
  const plainText = await harness.call('gnosis_wiki_list', {})
  check('CRUD-AUTH-3: a `401` whose body is NOT `{code:"unauthenticated"}` — a bare `{detail:…}` sentence, or plain text — is STILL the auth tier: `reason:"engine-unavailable"`, `engineCode:"unauthenticated"`, never `value:null` and never `gnosis-malformed`',
    bareSentence?.status === 'refused' && bareSentence?.reason === 'engine-unavailable' && bareSentence?.engineCode === 'unauthenticated'
      && plainText?.status === 'refused' && plainText?.reason === 'engine-unavailable' && plainText?.engineCode === 'unauthenticated',
    short({ bareSentence, plainText }, 500))
  // THE TRANSPORT HOST IS NOT THE ENGINE: its `bridge_*` bodies mean "the engine never saw the request", which is the
  // ENGINE-UNAVAILABLE class the batch arm already rules (`BATCH_HOST_CODES`) — reporting them as `engine-refused` blames the
  // engine for the adapter's own decision.
  harness.scriptAnswer({ status: 'answered', code: 404, body: JSON.stringify({ code: 'bridge_path_refused', message: 'the bridge forwards …' }) })
  const hostBody = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-HOST-1: a TRANSPORT-HOST body (`bridge_path_refused`/`bridge_unreachable`/…) is `engine-unavailable` with the host code carried — never `engine-refused`, because the engine never saw the request',
    hostBody?.status === 'refused' && hostBody?.reason === 'engine-unavailable' && hostBody?.engineCode === 'bridge_path_refused'
      && /transport host/.test(String(hostBody?.message)),
    short(hostBody, 400))
  // AN OPERATION'S `error` THAT IS A STRING IS THE ENGINE'S SENTENCE: carried as the message, not replaced by a placeholder.
  harness.scriptAnswer({ status: 'answered', code: 200, body: JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'listDocuments', error: 'the wiki is archived' } }) })
  const stringError = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  // …AND `error: null` IS NO ERROR: the envelope's result decides (here: absent, so a NAMED malformed refusal).
  harness.scriptAnswer({ status: 'answered', code: 200, body: JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'listDocuments', error: null } }) })
  const nullError = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-ERROR-2: an operation `error` that is a STRING rides the message verbatim, and `error:null` is NOT an error — the envelope falls through to its result test',
    stringError?.status === 'refused' && stringError?.reason === 'engine-refused' && stringError?.message === 'the wiki is archived'
      && nullError?.status === 'refused' && nullError?.reason === 'gnosis-malformed' && !('value' in (nullError ?? {})),
    short({ stringError, nullError }, 500))
  // **THE REFUSAL NEVER WEARS THE SUCCESS SHAPE**: a payload with no `result` used to answer `{status:'refused', value:null}` —
  // the SAME `value` member a success carries, with no cause. A consumer testing `'value' in answer` read it as success.
  harness.scriptAnswer({ status: 'answered', code: 200, body: JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'listDocuments' } }) })
  const noResult = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-MALFORMED-1: an envelope with NO `payload.result` is a NAMED refusal (`gnosis-malformed`) carrying NO `value` member — a refusal never wears the success shape',
    noResult?.status === 'refused' && noResult?.reason === 'gnosis-malformed' && !('value' in (noResult ?? {}))
      && /payload\.result/.test(String(noResult?.message)),
    short(noResult, 400))
  const afterScripts = await harness.call('gnosis_document_list', { wikiId: 'w1' })
  check('CRUD-CONTROL: the scripted answers are ONE-SHOT — the reader is back to its success shape with none queued',
    afterScripts !== null && afterScripts.status === 'answered' && afterScripts.reason === undefined,
    short(afterScripts, 300))
}

// ======================================================================================================================
// BRIDGE-LIFECYCLE — **THE TRANSPORT HOST'S OWN INVERSE** (the unit this pass added; THE ADAPTER IS WHAT MAKES THE SHIPPED
// CONFIGURATION WORK, and it must not be the thing that leaks).
//
// WHAT IS MEASURED, AND WHY IT IS OURS RATHER THAN THE FOUNDATION'S. `scripts/gnosis-bridge.mjs` is this app's own process:
// it spawns the engine, reads the framed credential, injects the Bearer, and re-serves the routes. So the two lifecycle
// claims a host of a child owes are ITS claims, and both are about PROCESSES (a child that ignores `SIGTERM`, a parent that
// vanishes) — no pure function can carry them, and the real engine cannot be asked to misbehave. `scripts/fixtures/fake-engine.mjs`
// stands in the engine's seat and speaks its handshake; `scripts/fixtures/bridge-orphan-wrapper.mjs` is a host that exits
// abruptly, the shape `app.exit(0)` has (DEFECTS D-104).
//
//   · BRIDGE-TOKEN-1  the framed credential IS injected (`Authorization: Bearer …`) — the positive control for the shipped
//                     configuration, read from what the fixture RECEIVED, not from the module's success;
//   · BRIDGE-TOKEN-2  a SECOND frame is adopted — the token is re-read from the stream, never cached once;
//   · BRIDGE-STOP-1   a child that IGNORES `SIGTERM` is still gone when the adapter stops: the inverse is COMPLETED (a
//                     bounded grace, then `SIGKILL`, and only then exit), not announced;
//   · BRIDGE-ORPHAN-1 a host that exits with NO signal (D-104's `app.exit(0)`) does not orphan the engine: the adapter
//                     notices its parent is gone and runs its inverse.
//
// THE LAYER (RCA-12): these rows are the PROCESS layer — real children, real signals, no app and no renderer. An app-green is
// still NOT claimable from them (`verify:engine-lifecycle` is the assembled battery).
// ======================================================================================================================
{
  const BRIDGE = join(ROOT, 'scripts', 'gnosis-bridge.mjs')
  const FAKE_ENGINE = join(ROOT, 'scripts', 'fixtures', 'fake-engine.mjs')
  const WRAPPER = join(ROOT, 'scripts', 'fixtures', 'bridge-orphan-wrapper.mjs')
  const sleepMs = (ms) => new Promise((done) => setTimeout(done, ms))
  // **THE PORTS ARE ALLOCATED, NOT NAMED** (adversarial fix, this pass): a fixed pair collides with a leftover process — and a
  // leftover process is EXACTLY what this section's defect produces — so a named port would let the previous run's orphan
  // answer for this one (measured: the row read the old adapter's token). The same one-shot listen/close the bridge's own
  // `--engine-port=auto` uses.
  const freePort = () => new Promise((done, fail) => {
    const probe = createServer()
    probe.once('error', fail)
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address()
      const held = typeof address === 'object' && address !== null ? address.port : 0
      probe.close(() => (held > 0 ? done(held) : fail(new Error('no port allocated'))))
    })
  })
  const pidAlive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
  async function waitDead(pids, timeoutMs) {
    // **A DEGENERATE LIST IS NOT A MEASUREMENT** (adversarial finding): `[].every(…)` is `true`, so a caller that passed a list
    // of `null`/`NaN` pids got "everything is dead" for free. A list with no live-able pid answers FALSE, never true.
    const wanted = pids.filter((pid) => Number.isInteger(pid) && pid > 0)
    if (wanted.length === 0 || wanted.length !== pids.length) return false
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      if (wanted.every((pid) => !pidAlive(pid))) return true
      await sleepMs(150)
    }
    return wanted.every((pid) => !pidAlive(pid))
  }
  async function waitUp(port, timeoutMs = 20_000) {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      try { if ((await fetch(`http://127.0.0.1:${String(port)}/bridge/health`, { signal: AbortSignal.timeout(500) })).ok) return true } catch { /* not up */ }
      await sleepMs(150)
    }
    return false
  }
  /** A bridge under THIS process, with its own stdout/stderr kept — the rows read the engine pid off its own line. */
  function spawnBridge(port, enginePort, env = {}) {
    const child = spawn(process.execPath, [BRIDGE, `--port=${String(port)}`, `--engine-port=${String(enginePort)}`, '--no-stub', `--engine=${FAKE_ENGINE}`], {
      cwd: ROOT,
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const held = { out: '', err: '' }
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk) => { held.out += chunk })
    child.stderr.on('data', (chunk) => { held.err += chunk })
    return { child, held, enginePid: () => { const match = /\[gnosis-bridge\] engine pid (\d+)/.exec(held.out); return match === null ? null : Number(match[1]) } }
  }
  const proxied = async (port) => {
    const answer = await fetch(`http://127.0.0.1:${String(port)}/documents`, { signal: AbortSignal.timeout(4_000) })
    return JSON.parse(await answer.text())
  }

  // BRIDGE-TOKEN-1 / -2: ONE bridge over the fixture, which prints a SECOND frame mid-run.
  const ports = { proxy: await freePort(), engine: await freePort() }
  const tokens = spawnBridge(ports.proxy, ports.engine, { FAKE_ENGINE_TOKEN: 'fixture-token-1', FAKE_ENGINE_SECOND_TOKEN: 'fixture-token-2', FAKE_ENGINE_SECOND_DELAY_MS: '1200' })
  const up = await waitUp(ports.proxy)
  // **A NON-JSON ANSWER MUST NOT KILL THE BATTERY WITH A LIVE BRIDGE** (adversarial finding): this was the one `proxied()` call
  // without a catch, so a 502 or an empty body threw out of the block and left the bridge and its engine running.
  const first = up ? await proxied(ports.proxy).catch(() => null) : null
  check('BRIDGE-TOKEN-1: the adapter READS the engine\'s framed credential and INJECTS it — the request the engine receives carries `Authorization: Bearer <framed token>` (the shipped configuration\'s whole reason to exist)',
    up === true && first !== null && first.authorization === 'Bearer fixture-token-1',
    short({ up, authorization: first === null ? null : first.authorization, stdout: tokens.held.out.slice(0, 200) }))
  let second = null
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await sleepMs(200)
    const held = await proxied(ports.proxy).catch(() => null)
    if (held !== null && held.authorization === 'Bearer fixture-token-2') { second = held; break }
  }
  check('BRIDGE-TOKEN-2: a SECOND framed line is ADOPTED — the token is re-read from the stream (not captured once at boot), so a re-printed credential is the one presented',
    second !== null && second.authorization === 'Bearer fixture-token-2',
    short({ second: second === null ? null : second.authorization, engine: tokens.enginePid() }))
  // THE INVERSE, ARM 1: a child that IGNORES SIGTERM. A host that sends its signal and exits at once leaves this child behind.
  tokens.child.kill("SIGTERM")
  await waitDead([tokens.child.pid], 6_000)
  const tokenEngine = tokens.enginePid()
  if (tokenEngine !== null) await waitDead([tokenEngine], 6_000)
  const stubbornPorts = { proxy: await freePort(), engine: await freePort() }
  const stubborn = spawnBridge(stubbornPorts.proxy, stubbornPorts.engine, { FAKE_ENGINE_TOKEN: 'fixture-token-stubborn', FAKE_ENGINE_IGNORE_SIGTERM: '1' })
  // **THE PRECONDITION IS MEASURED, NOT ASSUMED** (adversarial finding): the earlier draft discarded `waitUp`'s answer and never
  // checked the fixture was ALIVE, so a bridge that failed to boot still satisfied "the engine is gone" (it never ran) — a green
  // with zero coverage. The row now requires the engine to be UP and ALIVE before the stop, and that is part of its claim.
  const stubbornUp = await waitUp(stubbornPorts.proxy)
  const stubbornEngine = stubborn.enginePid()
  const stubbornAliveBefore = Number.isInteger(stubbornEngine) && pidAlive(stubbornEngine)
  stubborn.child.kill('SIGTERM')
  const bridgeStopped = await waitDead([stubborn.child.pid], 8_000)
  const stubbornGone = await waitDead([stubbornEngine], 8_000)
  check('BRIDGE-STOP-1: the adapter COMPLETES its inverse — a child that IGNORES `SIGTERM` is UP and ALIVE before the stop and GONE after it (bounded grace, then `SIGKILL`, and exit only after the child is reaped)',
    stubbornUp === true && stubbornAliveBefore === true && bridgeStopped === true && stubbornGone === true,
    short({ up: stubbornUp, engine: stubbornEngine, aliveBefore: stubbornAliveBefore, engineAlive: Number.isInteger(stubbornEngine) && pidAlive(stubbornEngine), bridgeAlive: pidAlive(stubborn.child.pid), stderr: stubborn.held.err.slice(-300) }))
  if (stubbornEngine !== null && pidAlive(stubbornEngine)) { try { process.kill(stubbornEngine, 'SIGKILL') } catch { /* gone */ } }

  // THE INVERSE, ARM 2: the HOST dies with no signal (D-104's `app.exit(0)` shape). Nothing tells the adapter anything.
  const orphanPorts = { proxy: await freePort(), engine: await freePort() }
  const wrapper = spawn(process.execPath, [WRAPPER, String(orphanPorts.proxy), String(orphanPorts.engine)], {
    cwd: ROOT,
    env: { ...process.env, FAKE_ENGINE_TOKEN: 'fixture-token-orphan' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let wrapperOut = ''
  wrapper.stdout.setEncoding('utf8')
  wrapper.stdout.on('data', (chunk) => { wrapperOut += chunk })
  const wrapperDeadline = Date.now() + 30_000
  while (Date.now() < wrapperDeadline && !/WRAPPER-(READY|NOT-READY)/.test(wrapperOut)) await sleepMs(150)
  const readyLine = /WRAPPER-READY bridge=(\d+) bridgeAlive=(true|false) engine=(\d+) engineAlive=(true|false)/.exec(wrapperOut)
  const bridgePid = Number(readyLine === null ? NaN : readyLine[1])
  const orphanEngine = Number(readyLine === null ? NaN : readyLine[3])
  // **THE HOST'S OWN REPORT IS THE PRECONDITION** (adversarial finding): the wrapper measures both pids' liveness BEFORE it dies,
  // so a bridge that never came up answers `WRAPPER-NOT-READY` and this row fails instead of passing on two pids that were never
  // alive together.
  const orphanPreconditions = readyLine !== null && readyLine[2] === 'true' && readyLine[4] === 'true'
  // THE HOST IS ALREADY GONE BY THE TIME `WRAPPER-READY` IS READ (it prints, then exits): wait for the wrapper itself, so the
  // measurement cannot start before the parent death it is measuring.
  await waitDead([wrapper.pid], 10_000)
  const orphanedStopped = await waitDead([bridgePid, orphanEngine], 12_000)
  check('BRIDGE-ORPHAN-1: a HOST that exits with NO signal (the `app.exit(0)` shape, D-104) does NOT orphan the engine — the adapter AND its engine were ALIVE when the host died (the host measured it), and both are gone after',
    orphanPreconditions === true && orphanedStopped === true,
    short({ ready: readyLine === null ? wrapperOut.slice(0, 200) : readyLine[0], bridge: Number.isInteger(bridgePid) ? bridgePid : null, engine: Number.isInteger(orphanEngine) ? orphanEngine : null, bridgeAlive: Number.isInteger(bridgePid) ? pidAlive(bridgePid) : null, engineAlive: Number.isInteger(orphanEngine) ? pidAlive(orphanEngine) : null }))
  for (const pid of [bridgePid, orphanEngine]) { if (Number.isInteger(pid) && pidAlive(pid)) { try { process.kill(pid, 'SIGKILL') } catch { /* gone */ } } }
}

console.log(failures.length === 0
  ? `\n[verify-gnosis-unit] all rows pass`
  : `\n[verify-gnosis-unit] ${failures.length} FAILING row(s):\n  · ${failures.join('\n  · ')}`)
process.exit(failures.length === 0 ? 0 : 1)
