// scripts/verify-gnosis-live.mjs — the LIVE Gnosis integration check.
//
// Boots the engine bridge (which spawns ../Gnosis's `gnosis-server`, reads its one framed token
// line and serves the two routes), then drives the assembled app over stdio MCP:
//   · the declared service's status tool reports the engine and its READY state;
//   · a query answers through the bridge with the engine's result envelope;
//   · the gnosis pane paints the result count for a person's query.
// Needs `cargo build --bin gnosis-server` in ../Gnosis (the bridge says so by name if not).
import { sdkImport, electronBinary, ROOT, PROFILE, ensureProfileGrant, approveService, spawnApp, declareCapabilities, exitWithVerdict } from './lib.mjs'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const CAPS = declareCapabilities('verify-gnosis', { transport: 'stdio', dom: 'none', guard: 'none' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))

const bridgeScript = join(ROOT, 'scripts', 'gnosis-bridge.mjs')
// **ONE ENGINE STORE FOR THE WHOLE BATTERY** (`PROVIDENT_ENGINE_STORE`, the bridge's deliberate reuse path): the LAST rows of
// this battery stop the default bridge and start an OPTED-IN one on the SAME ports, and the module's engine ids (its wiki, its
// documents) must still be the engine's — a fresh store would leave the module talking to a wiki the new engine never held.
const COMMIT_STORE = join(tmpdir(), 'gnosis-commit-arm-store', 'store.json')
rmSync(dirname(COMMIT_STORE), { recursive: true, force: true })
const bridge = spawn(process.execPath, [bridgeScript], { cwd: ROOT, stdio: 'ignore', env: { ...process.env, PROVIDENT_ENGINE_STORE: COMMIT_STORE } })

// **A FRESH PROFILE, LIKE EVERY OTHER BATTERY** (the panes/display/rich batteries own a temp profile and wipe it; this one
// shares the demo profile). The gap was MEASURED: `verify.mjs` leaves ~55 corpus documents in the shared profile, the module
// syncs them into the engine, and the documents pane's rows below ("the documents pane creates a document from the UI") look
// for the row they just created in the engine's FIRST PAGE of 50 — so with a dirty profile those two rows fail for a reason
// that has nothing to do with the engine. A battery must not inherit another battery's corpus.
rmSync(PROFILE, { recursive: true, force: true })

async function bridgeReady() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const answer = await fetch('http://127.0.0.1:3788/bridge/health')
      if (answer.ok) return true
    } catch { /* not bound yet */ }
    await sleep(250)
  }
  return false
}

// The profile grant is the consumer's ONE seed file; a battery must not depend on a prior run's profile.
ensureProfileGrant(undefined, GRANT)

// **THE SERVICE POLICY FOR THIS BATTERY: A REMOTE REDIRECT, NO SPAWN (C/E, `provident-electron@0.4.0`).** The module's
// declaration now carries a `lifecycle`, and a lifecycle with no operator entry does NOT start (`service-disabled` at every
// call) — so the app would be unable to reach the engine this battery starts. The operator's answer is the release's own
// REMOTE arm (`D-597`): the same service name, the same paths and methods, the endpoint this battery's bridge serves, and NO
// process. The digest is the HOST's (captured from its own `service-approval-required` line), never a re-implementation.
// The host's spawn is the PRODUCTION path and is proven by `npm run verify:engine-lifecycle`; this battery is the TEST path
// that needs a fresh engine store per run, so it keeps its own bridge and tells the app where it is.
const REMOTE_POLICY = await approveService({
  profile: PROFILE,
  module: 'astrographer-gnosis',
  service: 'gnosis',
  grant: GRANT,
  override: { mode: 'remote', endpoint: 'http://127.0.0.1:3788' },
})
console.log(`  ··  the service policy redirects 'gnosis' to this battery's bridge (remote, no spawn) — approved ${REMOTE_POLICY.digest.slice(0, 12)}…`)

let client = null
try {
  const ready = await bridgeReady()
  if (!ready) {
    fail('the gnosis bridge is ready (engine token read, proxy listening)')
  } else {
    pass('the gnosis bridge is ready (engine token read, proxy listening)')
    const { Client } = await sdkImport('client/index.js')
    const { StdioClientTransport } = await sdkImport('client/stdio.js')
    const transport = new StdioClientTransport({
      command: electronBinary(),
      args: [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=stdio'],
      cwd: ROOT,
      env: { ...process.env },
      stderr: 'ignore',
    })
    client = new Client({ name: 'astrographer-gnosis-live', version: '0.1.0' })
    await client.connect(transport)
    const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
    const view = async () => (await call('provident.get_rendered_html', {})).renderedHtml
    const dispatch = async (cssId, event, args) => call('provident.dispatch', { target: { kind: 'cssId', cssId }, event, ...(args === undefined ? {} : { args }) })
    // A control this battery drives that is not in the graph is an MCP "unresolved target" ERROR, not an answer: caught so a
    // red run reports every row instead of aborting the block on the first absent cssId (the U5 block below does the same).
    const tryDispatch = async (cssId, event, args) => {
      try { return await dispatch(cssId, event, args) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    }
    await sleep(9000)

    // CH-231 (`D-493`): the door awaits a module tool's thenable, so ONE call answers the settled
    // value — a `pending` marker here is the regression this battery hunts.
    const firstStatus = await call('module:astrographer-gnosis.gnosis_status', {})
    check('the status tool settles on its first call (no pending marker)', firstStatus.status === 'answered', JSON.stringify(firstStatus).slice(0, 240))
    let status = firstStatus
    // BOOT + PROVIDER (D-43): with a provider configured the engine's boot probe is bounded (5 s, set by the bridge) and the
    // engine settles READY after it — give the readiness wait 20 s rather than 9 s.
    for (let attempt = 0; attempt < 40 && !(status.engine && status.engine.state === 'Ready'); attempt += 1) {
      await sleep(500)
      status = await call('module:astrographer-gnosis.gnosis_status', {})
    }
    check('the engine status tool reports READY', status.status === 'answered' && status.engine?.state === 'Ready' && status.engine?.subsystems?.vector === true, JSON.stringify(status).slice(0, 240))

    const query = await call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', topK: 3, fresh: true })
    check('the query answers through the declared service', query.status === 'answered' && query.code === 200 && Array.isArray(query.engine?.payload?.results), JSON.stringify(query).slice(0, 260))
    const results = query.engine?.payload?.results ?? []
    check('the query answers over the MIRRORED corpus', results.length > 0 && typeof results[0]?.snippet === 'string' && results[0].snippet !== '', JSON.stringify(results.slice(0, 2)).slice(0, 260))

    // THE ENGINE AS A REGISTERED STORE: `stores:'all'` merges the corpus and the engine (default-first, the engine's
    // items stamped with their store), and `store:'gnosis'` addresses the engine alone.
    const fanout = await call('module:astrographer-retrieval.rag_query', { query: 'architecture', stores: 'all' })
    const gnosisContext = (fanout.storeContexts ?? []).find((row) => row.store === 'gnosis')
    check('the live fan-out merges the engine store', fanout.qualified === true && (fanout.stores ?? []).includes('gnosis') && gnosisContext !== undefined && gnosisContext.results > 0, JSON.stringify(fanout.storeContexts ?? []).slice(0, 260))
    check('the engine items carry their store', (fanout.results ?? []).some((row) => row.store === 'gnosis'), JSON.stringify((fanout.results ?? []).map((row) => row.store)).slice(0, 200))
    // A RESULT filter names the corpus's vocabulary (folders, tags, node kinds); the engine store cannot be checked
    // against it, so the fan-out leaves the engine half out rather than merging unfiltered items into a filtered set.
    const filteredFanout = await call('module:astrographer-retrieval.rag_query', { query: 'architecture', stores: 'all', filters: { tags: ['guide'] } })
    check('a result filter keeps the engine store out', (filteredFanout.storeContexts ?? []).every((row) => row.store !== 'gnosis') && (filteredFanout.results ?? []).every((row) => row.store !== 'gnosis'), JSON.stringify((filteredFanout.storeContexts ?? []).map((row) => row.store)).slice(0, 200))
    // THE PANE'S STORE ADDRESSING WITH THE LIVE ENGINE: the UI asks the default store, ALL stores, or the engine alone;
    // a qualified answer's per-store contexts land on the pane. Read from the rendered HTML the app produced.
    await dispatch('search-store', 'click')
    await sleep(600)
    await dispatch('search-input', 'input', ['architecture'])
    let paneHtml = await view()
    for (let attempt = 0; attempt < 40 && !/id="search-store-1"[^>]*>[^<]*gnosis/.test(paneHtml); attempt += 1) {
      await sleep(300)
      paneHtml = await view()
    }
    check('the live pane shows the engine store context', /id="search-store-0"[^>]*>[^<]*astrographer-corpus/.test(paneHtml) && /id="search-store-1"[^>]*>[^<]*gnosis/.test(paneHtml), paneHtml.slice(0, 260))
    const engineOnly = await call('module:astrographer-retrieval.rag_query', { query: 'architecture', store: 'gnosis' })
    check('the engine store is addressable alone', engineOnly.store === 'gnosis' && engineOnly.qualified === false && (engineOnly.results ?? []).length > 0, JSON.stringify({ store: engineOnly.store, results: (engineOnly.results ?? []).length }).slice(0, 200))
    // THE ENGINE'S DEPTH, ADOPTED (the replica-side gap): the query forwards the reference's options and surfaces the
    // engine's provenance in the module's own vocabulary (camelCase), while the raw envelope stays available.
    const graphQuery = await call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', topK: 3, mode: 'graph', maxHops: 1 })
    check('the query forwards the engine mode', graphQuery.mode === 'graph' && graphQuery.trace?.mode === 'graph' && Array.isArray(graphQuery.trace?.entries ?? []), JSON.stringify({ mode: graphQuery.mode, trace: graphQuery.trace }).slice(0, 240))
    check('the raw engine envelope is still available', graphQuery.engine?.payload?.trace?.Graph !== undefined, JSON.stringify(Object.keys(graphQuery.engine?.payload ?? {})).slice(0, 160))
    // VECTOR / HYBRID LIVE (the local Ollama provision: `embeddinggemma-2:270m`): with a real embedding provider these modes
    // ANSWER, and §17.2's tagged trace is reachable — the four-variant normaliser is exercised, not merely compiled. On a
    // stub-only environment the same calls answer `embedding_unavailable` honestly (D-37), which is why the check names both.
    const vectorQuery = await call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', topK: 3, mode: 'vector' })
    const vectorAnswered = vectorQuery.status === 'answered' && vectorQuery.trace?.mode === 'vector' && Array.isArray(vectorQuery.results) && typeof vectorQuery.trace?.topK === 'number'
    const vectorRefused = vectorQuery.status === 'refused' && /unavailable|unsupported|not_/.test(String(vectorQuery.reason))
    check('the vector mode answers with its trace (or refuses honestly)', vectorAnswered || vectorRefused, JSON.stringify({ status: vectorQuery.status, mode: vectorQuery.mode, trace: vectorQuery.trace, reason: vectorQuery.reason }).slice(0, 260))
    const hybridQuery = await call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', topK: 3, mode: 'hybrid' })
    const hybridAnswered = hybridQuery.status === 'answered' && hybridQuery.trace?.mode === 'hybrid' && Array.isArray(hybridQuery.trace?.legs) && Array.isArray(hybridQuery.results)
    const hybridRefused = hybridQuery.status === 'refused' && hybridQuery.reason === vectorQuery.reason
    check('the hybrid mode answers with its legs (or refuses honestly)', hybridAnswered || hybridRefused, JSON.stringify({ status: hybridQuery.status, mode: hybridQuery.mode, trace: hybridQuery.trace, reason: hybridQuery.reason }).slice(0, 260))
    const parentQuery = await call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', topK: 3, expand: 'parent' })
    check('the query forwards expand:parent', parentQuery.expand === 'parent', JSON.stringify({ expand: parentQuery.expand }).slice(0, 120))
    check('the engine results are surfaced in camelCase', Array.isArray(parentQuery.results) && parentQuery.results.length > 0 && typeof parentQuery.results[0].documentId === 'string' && typeof parentQuery.results[0].nodeId === 'string' && typeof parentQuery.results[0].snippet === 'string', JSON.stringify(parentQuery.results?.[0] ?? {}).slice(0, 240))
    const filterQuery = await call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', topK: 3, filters: { nodeKind: 'content' } })
    check('the query forwards the filters', filterQuery.status === 'answered' && filterQuery.filters?.nodeKind === 'content', JSON.stringify({ filters: filterQuery.filters, mode: filterQuery.mode }).slice(0, 200))
    check('a null blocked_by is no block', filterQuery.blockedBy === undefined || Array.isArray(filterQuery.blockedBy), String(JSON.stringify(filterQuery.blockedBy)).slice(0, 120))
    // **U6b: ONE AUDIT RECORD AND ONE WRITER** (the app's `queryAudit` ring died with the app). The engine's own queries are the
    // GNOSIS module's and write nothing (U5's rule: `query-made`, `audited:false`); the record belongs to the RETRIEVAL module, so
    // the mode assertion asks the module that owns the record for an entry it wrote.
    const graphModeQuery = await call('module:astrographer-retrieval.rag_query', { query: 'audit-mode-probe', mode: 'graph', maxHops: 1 })
    const graphAudit = await call('module:astrographer-retrieval.get_query_audit_log', {})
    check('the audit records the query mode of the record\'s own writer (a graph query through the retrieval module)',
      graphModeQuery.status !== 'refused' && (graphAudit.entries ?? []).some((row) => row.query === 'audit-mode-probe' && row.mode === 'graph'),
      JSON.stringify({ answer: graphModeQuery.status ?? null, entry: (graphAudit.entries ?? []).find((row) => row.query === 'audit-mode-probe') ?? (graphAudit.entries ?? [])[0] ?? {} }).slice(0, 240))
    const auditBeforeStream = (await call('module:astrographer-retrieval.get_query_audit_log', {})).entries ?? []
    const streamed = await call('module:astrographer-gnosis.gnosis_stream', { query: 'architecture', topK: 3 })
    const streamResult = (streamed.chunks ?? []).find((chunk) => chunk.type === 'result')
    check('the gnosis stream answers its chunks', Array.isArray(streamed.chunks) && streamResult?.result?.results?.length > 0 && (streamed.chunks ?? []).some((chunk) => chunk.type === 'done'), JSON.stringify(streamed).slice(0, 280))
    const streamAudit = (await call('module:astrographer-retrieval.get_query_audit_log', {})).entries ?? []
    // INVERTED (U6b): the engine's stream is the GNOSIS module's query and adds NO entry to the record — the duplicate writer the
    // app provided is retired, so this row fails the moment a second writer comes back.
    check('the gnosis stream adds NOTHING to the retrieval-audit record (the engine\'s queries are the gnosis module\'s)',
      streamAudit.length === auditBeforeStream.length && !streamAudit.some((row) => row.query === 'architecture' && row.source === 'gnosis'),
      JSON.stringify({ before: auditBeforeStream.length, after: streamAudit.length, newest: streamAudit[0] ?? {} }).slice(0, 240))

    // U6a: the query pane this row drives is the MODULE's (`gnosis-engine-query-*`), not the retired app pane.
    await tryDispatch('gnosis-engine-query-input', 'input', ['architecture'])
    await tryDispatch('gnosis-engine-query-submit', 'click')
    let painted = ''
    for (let attempt = 0; attempt < 40; attempt += 1) {
      painted = await view()
      if (/result\(s\)|engine: [A-Z]|refused:/.test(painted)) break
      await sleep(250)
    }
    check('the gnosis pane paints the engine answer', /result\(s\)|engine: Ready|refused:/.test(painted), painted.slice(0, 260))

    // The CRUD family is async too: each call below is a single settled answer, no poll.
    const wikis = await call('module:astrographer-gnosis.gnosis_wiki_list', {})
    check('the wiki list answers on its first call', wikis.status === 'answered' && Array.isArray(wikis.value?.wikis) && wikis.value.wikis.some((wiki) => wiki.name === 'astrographer'), JSON.stringify(wikis).slice(0, 240))
    const documents = await call('module:astrographer-gnosis.gnosis_document_list', {})
    check('the document list answers on its first call', documents.status === 'answered' && (documents.value?.documents ?? []).length >= 5, JSON.stringify(documents).slice(0, 260))
    const firstDoc = (documents.value?.documents ?? [])[0]
    const got = firstDoc ? await call('module:astrographer-gnosis.gnosis_document_get', { documentId: firstDoc.id }) : { status: 'refused' }
    check('the document get answers on its first call', got.status === 'answered' && got.value?.title === firstDoc?.title, JSON.stringify(got).slice(0, 220))
    const made = await call('module:astrographer-gnosis.gnosis_document_create', { title: 'CRUD Probe' })
    check('the document create answers on its first call', made.status === 'answered' && made.value?.title === 'CRUD Probe', JSON.stringify(made).slice(0, 220))
    const updated = made.value ? await call('module:astrographer-gnosis.gnosis_document_update', { documentId: made.value.id, body: 'updated by the replica' }) : { status: 'refused' }
    check('the document update answers on its first call', updated.status === 'answered' && updated.value?.revision >= 1, JSON.stringify(updated).slice(0, 220))
    const published = made.value ? await call('module:astrographer-gnosis.gnosis_document_publish', { documentId: made.value.id }) : { status: 'refused' }
    check('the document publish answers on its first call', published.status === 'answered', JSON.stringify(published).slice(0, 220))
    const deleted = made.value ? await call('module:astrographer-gnosis.gnosis_document_delete', { documentId: made.value.id }) : { status: 'refused' }
    check('the document delete answers on its first call', deleted.status === 'answered', JSON.stringify(deleted).slice(0, 220))

    // ---- the gnosis PANES, driven from the UI -------------------------------------------------------
    // U6a: `astrographer-gnosis` OWNS the four engine panes; the app's duplicates are retired. Every dispatch and every read
    // below is the MODULE's own element ids (`gnosis-engine-*`), so each row still proves "the pane paints the engine answer"
    // — on the pane that now exists. The tool calls above stay the app's (its fifteen engine tools are U6b's to move).
    // **U6b REVERTS THE U6a WORKAROUND**: the module reads its documents and wikis AT BOOT now (`loadEngineDocuments()` /
    // `loadEngineWikis()` after `paintAll()`), so this block drives NOTHING: the panes must paint the engine's lists from the
    // boot read alone. A regression here means the read is gone (the panes would stand empty until a control was pressed).
    let panes = ''
    for (let attempt = 0; attempt < 40; attempt += 1) {
      panes = await view()
      if (/id="gnosis-engine-status-line"[^>]*>[^<]*Ready/.test(panes) && /id="gnosis-engine-doc-slot-0"/.test(panes) && /id="gnosis-engine-wiki-slot-0"/.test(panes)) break
      await sleep(250)
    }
    check('the gnosis status pane paints READY', /id="gnosis-engine-status-line"[^>]*>[^<]*Ready/.test(panes), panes.slice(0, 240))
    check('the gnosis documents pane lists the engine documents', /id="gnosis-engine-doc-slot-0"[^>]*>[^<]*(Home|Architecture)/.test(panes), panes.slice(0, 240))
    check('the gnosis wikis pane lists the engine wiki', /id="gnosis-engine-wiki-slot-0"[^>]*>[^<]*astrographer/.test(panes), panes.slice(0, 240))
    // The pane's own create path: title input + Create, then select the row and delete it.
    await tryDispatch('gnosis-engine-doc-title', 'input', ['UI Probe'])
    await tryDispatch('gnosis-engine-doc-create', 'click')
    let createdPane = ''
    for (let attempt = 0; attempt < 40; attempt += 1) {
      createdPane = await view()
      if (/id="gnosis-engine-doc-slot-\d+"[^>]*>[^<]*UI Probe/.test(createdPane)) break
      await sleep(200)
    }
    check('the documents pane creates a document from the UI', /id="gnosis-engine-doc-slot-\d+"[^>]*>[^<]*UI Probe/.test(createdPane), createdPane.slice(0, 240))
    const uiSlot = /id="gnosis-engine-doc-slot-(\d+)"[^>]*>[^<]*UI Probe/.exec(createdPane)
    if (uiSlot) {
      await tryDispatch(`gnosis-engine-doc-slot-${uiSlot[1]}`, 'click')
      await tryDispatch('gnosis-engine-doc-delete', 'click')
    }
    let afterPane = ''
    for (let attempt = 0; attempt < 40; attempt += 1) {
      afterPane = await view()
      if (!/id="gnosis-engine-doc-slot-\d+"[^>]*>[^<]*UI Probe/.test(afterPane)) break
      await sleep(200)
    }
    check('the documents pane deletes the selected document', uiSlot !== null && !/id="gnosis-engine-doc-slot-\d+"[^>]*>[^<]*UI Probe/.test(afterPane), afterPane.slice(0, 240))

    // ---- U5 (SPEC-modular-split §1; the review's §3 U5 row): `astrographer-gnosis` ---------------------------------
    // The ENGINE ROUND TRIP through the MODULE's OWN namespace — the part no engine-free battery can measure: its status
    // tool reports READY from the local copy's engine, its query answers a REAL snippet, and the wiki/document CRUD cycle
    // (create → get → update → publish → delete) runs through ITS tools on ITS declared service. Then the pane authored by
    // the module paints from its own tool, and **the audit record stays the retrieval module's alone** (the count is read
    // back from the `retrieval-audit` family at `tier: 'mem'` and does not move).
    const engineCall = async (tool, args) => {
      try { return JSON.parse((await client.callTool({ name: `module:astrographer-gnosis.${tool}`, arguments: args })).content[0].text) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    }
    let moduleStatus = await engineCall('gnosis_status', {})
    for (let attempt = 0; attempt < 40 && moduleStatus?.engine?.state !== 'Ready'; attempt += 1) {
      await sleep(500)
      moduleStatus = await engineCall('gnosis_status', {})
    }
    check('the gnosis module answers READY through its OWN namespace (its own service declaration)',
      moduleStatus.status === 'answered' && moduleStatus.engine?.state === 'Ready', JSON.stringify(moduleStatus).slice(0, 260))
    const moduleQuery = await engineCall('gnosis_query', { query: 'architecture', topK: 3 })
    const moduleResults = moduleQuery?.results ?? []
    check('the module\'s query answers a real snippet over its own mirrored corpus',
      moduleQuery.status === 'answered' && Array.isArray(moduleQuery.engine?.payload?.results) && moduleResults.length > 0
        && typeof moduleResults[0]?.snippet === 'string' && moduleResults[0].snippet !== '',
      JSON.stringify({ status: moduleQuery?.status, results: moduleResults.slice(0, 1) }).slice(0, 300))
    const moduleWikis = await engineCall('gnosis_wiki_list', {})
    check('the module\'s wiki list answers on its first call (the engine the module declares)',
      moduleWikis.status === 'answered' && Array.isArray(moduleWikis.value?.wikis) && moduleWikis.value.wikis.some((wiki) => wiki.name === 'astrographer'),
      JSON.stringify(moduleWikis).slice(0, 240))
    // THE CRUD ROUND TRIP, CREATE → GET → UPDATE → PUBLISH → DELETE, each step the module's own tool.
    const madeModuleDoc = await engineCall('gnosis_document_create', { title: 'U5 Module Probe' })
    check('the module creates a document on its own service', madeModuleDoc.status === 'answered' && madeModuleDoc.value?.title === 'U5 Module Probe',
      JSON.stringify(madeModuleDoc).slice(0, 220))
    const moduleDocId = madeModuleDoc?.value?.id ?? ''
    const gotModuleDoc = moduleDocId === '' ? { status: 'refused' } : await engineCall('gnosis_document_get', { documentId: moduleDocId })
    check('the module reads the created document back (create → get)', moduleDocId !== '' && gotModuleDoc.status === 'answered' && gotModuleDoc.value?.title === 'U5 Module Probe',
      JSON.stringify({ documentId: moduleDocId, got: gotModuleDoc }).slice(0, 240))
    const updatedModuleDoc = moduleDocId === '' ? { status: 'refused' } : await engineCall('gnosis_document_update', { documentId: moduleDocId, body: 'updated through the gnosis module' })
    check('the module updates the document (get → update), naming its revision',
      updatedModuleDoc.status === 'answered' && typeof updatedModuleDoc.value?.revision === 'number' && updatedModuleDoc.value.revision >= 1,
      JSON.stringify(updatedModuleDoc).slice(0, 220))
    const publishedModuleDoc = moduleDocId === '' ? { status: 'refused' } : await engineCall('gnosis_document_publish', { documentId: moduleDocId })
    check('the module publishes the document (update → publish)', publishedModuleDoc.status === 'answered' && publishedModuleDoc.value?.state === 'Published',
      JSON.stringify(publishedModuleDoc).slice(0, 220))
    const deletedModuleDoc = moduleDocId === '' ? { status: 'refused' } : await engineCall('gnosis_document_delete', { documentId: moduleDocId })
    const goneModuleDoc = moduleDocId === '' ? { status: 'refused' } : await engineCall('gnosis_document_get', { documentId: moduleDocId })
    check('the module deletes the document (publish → delete) and the engine no longer answers it',
      deletedModuleDoc.status === 'answered' && goneModuleDoc.status === 'refused', JSON.stringify({ deleted: deletedModuleDoc, gone: goneModuleDoc }).slice(0, 260))

    // ---- C2-lite (`SPEC-impact-cascade` §2): THE ENGINE'S GRAPH, READ BACK (live) --------------------------------------
    // The battery with the engine READY is the only place the two read tools' PAGE arms can be measured: this is the LIVE
    // proof that the bridge already forwards `GET /wikis/:id/nodes` and `/wikis/:id/edges` (its allowlist is a prefix match
    // on `/wikis/` — no route is added by this module), that the engine's snake_case page is answered in the module's
    // camelCase, that `includeValue` defaults FALSE and OMITS the member, and that the refusal names carry the ENGINE's own
    // messages. It also pins the payload's SHAPE — and **C1b replaced the shape this block was written for**: C2-lite's
    // baseline was ONE `Content` node per document (`node_id:'body'`) plus exactly one `DocHead`/one `DocEnd`, and the
    // baseline row below is the row C1b rewrote (the payload is the CHUNK GRAPH now: `<doc>/c<n>` `Content` nodes and no
    // `body` node at all).
    const graphNames = (await client.listTools()).tools.map((tool) => tool.name)
    check('the graph reads are published (rag.gnosis_nodes, rag.gnosis_edges — the contract\'s two leaves)',
      graphNames.includes('rag.gnosis_nodes') && graphNames.includes('rag.gnosis_edges'),
      graphNames.filter((name) => /gnosis_(nodes|edges)/.test(name)).join(', ').slice(0, 200))
    const liveHomeWiki = (((await engineCall('gnosis_wiki_list', {}))?.value?.wikis) ?? []).find((wiki) => wiki.name === 'astrographer')?.id ?? ''
    const walkLive = async (tool, pageSize, includeValue) => {
      const items = []
      let single = null
      let pages = 0
      for (let page = 1; page <= 40; page += 1) {
        const held = await engineCall(tool, { wikiId: liveHomeWiki, page, pageSize, ...(includeValue === true ? { includeValue: true } : {}) })
        if (held?.status !== 'answered' || !Array.isArray(held.items)) return { refusal: held?.reason ?? 'malformed' }
        if (single === null) single = held
        if (held.items.length === 0) break
        pages += 1
        items.push(...held.items)
      }
      return { refusal: null, items, single, pages }
    }
    const liveNodes = await walkLive('gnosis_nodes', 100)
    check('the bridge already forwards /wikis/:id/nodes — a live read answers the engine\'s page shape in camelCase (no route added)',
      liveNodes.refusal === null && typeof liveNodes.single.total === 'number' && liveNodes.single.total > 0
        && liveNodes.single.pageSize === 100 && liveNodes.single.page >= 1 && typeof liveNodes.single.cursor === 'string'
        && liveNodes.single.watermark !== undefined && !('page_size' in liveNodes.single)
        && liveNodes.items.every((item) => typeof item.documentId === 'string' && typeof item.nodeId === 'string' && typeof item.kind === 'string'),
      JSON.stringify({ refusal: liveNodes.refusal, total: liveNodes.single?.total, page: liveNodes.single?.page, pageSize: liveNodes.single?.pageSize, cursor: liveNodes.single?.cursor, watermark: liveNodes.single?.watermark, sample: liveNodes.items?.[0] }).slice(0, 320))
    // **C1b REPLACES C2-lite's BASELINE, AND THIS ROW SAYS SO.** C2-lite pinned ONE `Content` node per document with
    // `node_id:'body'`; the engine does NOT chunk (the four section edge kinds are declared and written only by consumers,
    // `../Gnosis/docs/specs/gnosis.md:279-284`), so the module's payload IS the document's graph — one `Content` node per
    // LIVE chunk, `node_id` = the corpus-minted `<documentId>/c<n>` chunkId, and **no `body` node at all** (a node nothing
    // reads is a citation target that silently resolves to nothing). The exact ids per document, the `NextSection` chain,
    // the `DocChild` nesting, the `Link` target and the retained `value:''` citation target are pinned by the C1b block
    // below, on documents this battery creates itself; this row is the census over every mirrored document.
    const nodesByDocument = new Map()
    for (const item of liveNodes.items ?? []) {
      const held = nodesByDocument.get(item.documentId) ?? []
      held.push(item)
      nodesByDocument.set(item.documentId, held)
    }
    const chunkShaped = [...nodesByDocument.values()].every((rows) => rows.length >= 1 && rows.every((row) => row.kind === 'Content' && /\/c[1-9][0-9]*$/.test(row.nodeId)))
    const noBodyNode = (liveNodes.items ?? []).every((item) => item.nodeId !== 'body')
    check('the nodes are C1b\'s CHUNK GRAPH: one Content node per chunk, node_id = the corpus-minted <doc>/c<n>, and NO "body" node (this row WAS C2-lite\'s one-body-node baseline)',
      liveNodes.refusal === null && nodesByDocument.size > 0 && chunkShaped && noBodyNode,
      JSON.stringify({ documents: nodesByDocument.size, nodes: liveNodes.items?.length ?? 0, bodyNodes: (liveNodes.items ?? []).filter((item) => item.nodeId === 'body').length, shapes: [...nodesByDocument.values()].map((rows) => rows.map((row) => row.nodeId + ':' + row.kind)) }).slice(0, 320))
    console.log(`[verify-gnosis] graph read: ${liveNodes.items?.length ?? 0} node(s) across ${nodesByDocument.size} document(s) of wiki '${liveHomeWiki}'`)
    // `includeValue` DEFAULTS FALSE and the member is OMITTED rather than truncated — a 100-node page of chunk text is a
    // multi-hundred-KB answer, so the default answer's size is the point of the default.
    const bareNodes = await engineCall('gnosis_nodes', { wikiId: liveHomeWiki, pageSize: 100 })
    const valuedNodes = await engineCall('gnosis_nodes', { wikiId: liveHomeWiki, pageSize: 100, includeValue: true })
    const bareSize = JSON.stringify(bareNodes).length
    const valuedSize = JSON.stringify(valuedNodes).length
    check('gnosis_nodes omits `value` by default and returns the engine\'s own value (never truncated) only when asked',
      bareNodes?.status === 'answered' && valuedNodes?.status === 'answered'
        && bareNodes.items.length === valuedNodes.items.length && bareNodes.items.length > 0
        && bareNodes.items.every((item) => !Object.prototype.hasOwnProperty.call(item, 'value'))
        // **A RETAINED CITATION TARGET IS LEGITIMATELY `''`** (C1b: a vanished chunk is sent as a `Content` node with an
        // empty value so the engine's citation check still RESOLVES it), so the value arm pins the TYPE and the member's
        // presence, not a non-empty string — pinning `!== ''` here would call the tombstone a regression.
        && valuedNodes.items.every((item) => Object.prototype.hasOwnProperty.call(item, 'value') && typeof item.value === 'string')
        && valuedSize > bareSize,
      JSON.stringify({ bareBytes: bareSize, valuedBytes: valuedSize, bareKeys: Object.keys(bareNodes?.items?.[0] ?? {}).join(','), valuedKeys: Object.keys(valuedNodes?.items?.[0] ?? {}).join(',') }).slice(0, 300))
    const liveEdges = await walkLive('gnosis_edges', 100)
    check('the bridge already forwards /wikis/:id/edges — a live read answers the edge page with source/target as [doc,node] pairs',
      liveEdges.refusal === null && typeof liveEdges.single.total === 'number' && liveEdges.single.total > 0
        && liveEdges.items.every((item) => Array.isArray(item.source) && item.source.length === 2 && typeof item.source[0] === 'string'
          && typeof item.source[1] === 'string' && Array.isArray(item.target) && item.target.length === 2
          && typeof item.kind === 'string' && Object.prototype.hasOwnProperty.call(item, 'state')
          && typeof item.crossWiki === 'boolean' && Object.prototype.hasOwnProperty.call(item, 'relationType')),
      JSON.stringify({ refusal: liveEdges.refusal, total: liveEdges.single?.total, sample: liveEdges.items?.[0] }).slice(0, 320))
    // EVERY mirrored document carries exactly one `DocHead` and one `DocEnd` — the engine refuses to publish a graph without
    // them (`gnosis-graph` valid-provident-graph rule), so their presence is the sync's own correctness signal.
    const headCount = new Map()
    const endCount = new Map()
    for (const edge of liveEdges.items ?? []) {
      if (edge.kind === 'DocHead') headCount.set(edge.source?.[0], (headCount.get(edge.source?.[0]) ?? 0) + 1)
      if (edge.kind === 'DocEnd') endCount.set(edge.source?.[0], (endCount.get(edge.source?.[0]) ?? 0) + 1)
    }
    const edgeDocuments = [...new Set([...headCount.keys(), ...endCount.keys()])]
    check('every document with nodes carries exactly one DocHead and one DocEnd (the engine\'s valid-graph rule, read back)',
      liveEdges.refusal === null && edgeDocuments.length > 0
        && [...nodesByDocument.keys()].every((documentId) => headCount.get(documentId) === 1 && endCount.get(documentId) === 1)
        && edgeDocuments.every((documentId) => headCount.get(documentId) === 1 && endCount.get(documentId) === 1),
      JSON.stringify({ documentsWithNodes: [...nodesByDocument.keys()].length, heads: headCount.size, ends: endCount.size, edgeDocuments: edgeDocuments.length }).slice(0, 320))
    console.log(`[verify-gnosis] graph read: ${liveEdges.items?.length ?? 0} edge(s); DocHead/DocEnd for ${edgeDocuments.length} document(s)`)
    // THE PAGE WALK IS LOSSLESS ON A LIVE STORE, at a page size that actually splits the answer: no duplicate key, and the
    // union equals the single-page `total`.
    const splitNodes = await walkLive('gnosis_nodes', 3)
    const splitEdges = await walkLive('gnosis_edges', 3)
    const nodeKeys = (splitNodes.items ?? []).map((item) => item.documentId + '/' + item.nodeId)
    const edgeKeys = (splitEdges.items ?? []).map((item) => JSON.stringify(item.source) + '->' + JSON.stringify(item.target) + ':' + item.kind)
    check('a second page walk returns no duplicates and the union equals the single-page total (nodes and edges)',
      splitNodes.refusal === null && splitEdges.refusal === null
        && splitNodes.pages > 1 && splitEdges.pages > 1
        && nodeKeys.length === splitNodes.single.total && new Set(nodeKeys).size === nodeKeys.length
        && edgeKeys.length === splitEdges.single.total && new Set(edgeKeys).size === edgeKeys.length,
      JSON.stringify({ nodePages: splitNodes.pages, nodes: nodeKeys.length, nodeTotal: splitNodes.single?.total, edgePages: splitEdges.pages, edges: edgeKeys.length, edgeTotal: splitEdges.single?.total }).slice(0, 320))
    // THE REFUSAL NAMES, live: the engine answers ONE `validation_error` for both bounds ("page must be >= 1 and page_size
    // must be in 1..=100"), so the specific name comes from inspecting the request and the ENGINE's message is carried.
    const livePageSizeZero = await engineCall('gnosis_nodes', { wikiId: liveHomeWiki, pageSize: 0 })
    const livePageSizeOver = await engineCall('gnosis_nodes', { wikiId: liveHomeWiki, pageSize: 101 })
    const livePageZero = await engineCall('gnosis_edges', { wikiId: liveHomeWiki, page: 0 })
    check('the bounds refuse by name and carry the engine\'s own message (page-size-invalid for 0 and 101, page-invalid for 0)',
      livePageSizeZero?.status === 'refused' && livePageSizeZero.reason === 'page-size-invalid'
        && /page must be >= 1 and page_size must be in 1\.\.=100/.test(String(livePageSizeZero.message))
        && livePageSizeOver?.status === 'refused' && livePageSizeOver.reason === 'page-size-invalid'
        && livePageZero?.status === 'refused' && livePageZero.reason === 'page-invalid'
        && /page must be >= 1 and page_size must be in 1\.\.=100/.test(String(livePageZero.message)),
      JSON.stringify({ zero: livePageSizeZero, over: livePageSizeOver?.reason ?? null, page: livePageZero }).slice(0, 340))
    const liveGhostWiki = await engineCall('gnosis_edges', { wikiId: 'no-such-wiki-c2lite', pageSize: 5 })
    check('a ghost wikiId is refused by name (wiki-unknown, from the engine\'s own wiki_not_found 404)',
      liveGhostWiki?.status === 'refused' && liveGhostWiki.reason === 'wiki-unknown', JSON.stringify(liveGhostWiki).slice(0, 240))
    const liveCursor = await engineCall('gnosis_nodes', { wikiId: liveHomeWiki, cursor: 'not-a-cursor' })
    check('a malformed cursor is refused by name (cursor-invalid): the engine would silently restart at page 1',
      liveCursor?.status === 'refused' && liveCursor.reason === 'cursor-invalid', JSON.stringify(liveCursor).slice(0, 240))
    // **THE `resync-required` ARM — the one refusal a consumer cannot provoke cheaply.** The engine retains 256 change rows
    // and trims by retention (`Store::set_change_retention(256)` in the server bin), so a cursor BELOW the trimmed floor earns
    // its 400 `resync_required`. The window can only be advanced by COMMITS: there is no retention route and no env knob on
    // `gnosis-server`, so this row pays the arm's one real cost — ~250 small updates on a scratch document — and probes the
    // cursor `"1"` as it goes. The document is deleted before the row ends, so no later row inherits it, and the row names
    // the write count in its evidence: a future retention change (or an unbounded window) shows up as the count hitting the
    // cap rather than as a mystery timeout.
    const resyncProbe = await engineCall('gnosis_document_create', { title: 'Retention Probe' })
    const resyncProbeId = resyncProbe?.value?.id ?? ''
    let resyncRefusal = null
    let resyncWrites = 0
    const resyncStarted = Date.now()
    for (let n = 0; n < 420 && resyncRefusal === null; n += 1) {
      const written = await engineCall('gnosis_document_update', { documentId: resyncProbeId, body: 'retention probe ' + n })
      if (written?.status !== 'answered') break
      resyncWrites += 1
      if (resyncWrites % 8 === 0) {
        const probed = await engineCall('gnosis_nodes', { wikiId: liveHomeWiki, pageSize: 1, cursor: '1' })
        if (probed?.status === 'refused' && probed.reason === 'resync-required') resyncRefusal = probed
      }
    }
    if (resyncProbeId !== '') await engineCall('gnosis_document_delete', { documentId: resyncProbeId })
    check('a cursor below the engine\'s retained window is refused by name (resync-required, carrying the engine\'s message)',
      resyncRefusal !== null && /outside the retained window/.test(String(resyncRefusal.message)),
      JSON.stringify({ writes: resyncWrites, ms: Date.now() - resyncStarted, refusal: resyncRefusal, probe: resyncProbeId }).slice(0, 320))

    // ---- C1b (`SPEC-impact-cascade` §3): THE ENGINE PAYLOAD IS THE CHUNK GRAPH, MEASURED ON A REAL DOCUMENT -------------
    // C1a made the corpus mint the ids (`<documentId>/c<n>`, `hash:''` retained for a vanished chunk); C1b makes the WIRE
    // carry them. Everything below is read back out of `gnosis_nodes`/`gnosis_edges` — the engine's own store, not the
    // module's intent — on a document THIS battery authors with two nested headings and one resolvable link.
    // What each row pins, in order: the chunk nodes and the absent `body` node; the chunk TEXT (so `includeValue` quotes a
    // span, not a whole body); exactly one `DocHead` and one `DocEnd` (the engine refuses anything else); the `NextSection`
    // chain; the `DocChild` where the ledger's `headingPath` NESTS; the `Link` to the target's HEAD CHUNK; a BROKEN link
    // SKIPPED and reported (a BROKEN edge makes the document UNPUBLISHABLE, `gnosis.md:647`); a vanished chunk retained as
    // a `Content` node with `value:''` (a citation target that still RESOLVES) and counted in `tombstoned`; an unchanged
    // corpus sending NOTHING on a re-sync; and both documents still publishing.
    const corpusCall = async (tool, args) => {
      try { return JSON.parse((await client.callTool({ name: `module:astrographer-corpus.${tool}`, arguments: args })).content[0].text) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    }
    const c1bMade = await corpusCall('create_document', { title: 'C1b Nested', folder: 'Guides' })
    const c1bId = c1bMade?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c1bId, body: '# Alpha\nalpha body\n\n## Alpha Child\nchild body' })
    const c1bChunkIds = ((await corpusCall('rag_get_document', { documentId: c1bId }))?.document?.chunks ?? [])
      .filter((chunk) => typeof chunk.hash === 'string' && chunk.hash !== '').map((chunk) => chunk.chunkId)
    // ONE RESOLVABLE LINK: `home` is a seed document, already mirrored by the earlier query rows, so its head chunk exists.
    await corpusCall('set_doc_links', { documentId: c1bId, links: ['home'] })
    // ONE BROKEN LINK on a second document: `set_doc_links` accepts a ghost target (the corpus's `edit_set_edge` refuses
    // one, so the ghost is written as data — which is exactly the state a real corpus reaches after a delete).
    const c1bBrokenMade = await corpusCall('create_document', { title: 'C1b Broken', folder: 'Guides' })
    const c1bBrokenId = c1bBrokenMade?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c1bBrokenId, body: '# Beta\nbeta body' })
    await corpusCall('set_doc_links', { documentId: c1bBrokenId, links: ['no-such-document-c1b'] })
    await sleep(1200)
    // THE SYNC, RETRIED: the mirror is fed by `module:astrographer-corpus.corpus-changed`, so a pass that runs before the
    // delta lands builds its plan from the OLD ledger. Retrying is honest (each pass is idempotent: the hash guard makes a
    // second pass free), and the rows below assert what the ENGINE holds, never what a single call claimed.
    const syncNow = async () => engineCall('gnosis_sync', {})
    const engineDocByTitle = async (title) => ((((await engineCall('gnosis_document_list', {}))?.value?.documents) ?? []).find((doc) => doc.title === title)?.id) ?? ''
    const syncUntil = async (predicate, tries = 10) => {
      let last = null
      for (let attempt = 0; attempt < tries; attempt += 1) {
        last = await syncNow()
        if (await predicate(last)) return last
        await sleep(400)
      }
      return last
    }
    const docNodesOf = async (documentId) => ((await walkLive('gnosis_nodes', 100, true)).items ?? []).filter((item) => item.documentId === documentId)
    const docEdgesOf = async (documentId) => ((await walkLive('gnosis_edges', 100)).items ?? []).filter((edge) => edge.source?.[0] === documentId || edge.target?.[0] === documentId)
    let c1bSync = null
    let c1bEngineId = ''
    for (let attempt = 0; attempt < 10 && c1bEngineId === ''; attempt += 1) {
      c1bSync = await syncNow()
      c1bEngineId = await engineDocByTitle('C1b Nested')
      if (c1bEngineId === '') await sleep(400)
    }
    c1bSync = await syncUntil(async () => (await docNodesOf(c1bEngineId)).length >= 2)
    const c1bBrokenEngineId = await engineDocByTitle('C1b Broken')
    const nestedNodes = await docNodesOf(c1bEngineId)
    const nestedEdges = await docEdgesOf(c1bEngineId)
    const nestedIds = nestedNodes.map((node) => node.nodeId).sort()
    check('C1b: a two-heading document is mirrored as its CHUNKS — one Content node per live chunk, node_id = the corpus-minted <doc>/c<n>, and NO "body" node',
      c1bId !== '' && c1bChunkIds.length === 2 && c1bEngineId !== '' && nestedNodes.length === 2
        && nestedIds.join(',') === c1bChunkIds.slice().sort().join(',')
        && nestedNodes.every((node) => node.kind === 'Content')
        && !nestedNodes.some((node) => node.nodeId === 'body'),
      JSON.stringify({ corpusId: c1bId, engineId: c1bEngineId, ledgerIds: c1bChunkIds, engineNodeIds: nestedNodes.map((node) => node.nodeId), kinds: nestedNodes.map((node) => node.kind) }).slice(0, 340))
    const chunkOf = (nodeId) => nestedNodes.find((node) => node.nodeId === nodeId)
    check('C1b: includeValue returns the CHUNK\'S OWN TEXT (the span a citation would quote), never the whole body',
      chunkOf(c1bChunkIds[0])?.value === '# Alpha\nalpha body' && chunkOf(c1bChunkIds[1])?.value === '## Alpha Child\nchild body',
      JSON.stringify({ first: chunkOf(c1bChunkIds[0])?.value ?? null, second: chunkOf(c1bChunkIds[1])?.value ?? null }).slice(0, 300))
    const nestedHeads = nestedEdges.filter((edge) => edge.kind === 'DocHead')
    const nestedEnds = nestedEdges.filter((edge) => edge.kind === 'DocEnd')
    check('C1b: EXACTLY one DocHead ([doc,\'ROOT\'] → the first chunk) and EXACTLY one DocEnd (the last chunk → [doc,\'END\']) — the engine refuses any other count',
      nestedHeads.length === 1 && nestedEnds.length === 1
        && nestedHeads[0].source[0] === c1bEngineId && nestedHeads[0].source[1] === 'ROOT' && nestedHeads[0].target[1] === c1bChunkIds[0]
        && nestedEnds[0].source[1] === c1bChunkIds[1] && nestedEnds[0].target[0] === c1bEngineId && nestedEnds[0].target[1] === 'END',
      JSON.stringify({ heads: nestedHeads.length, ends: nestedEnds.length, head: nestedHeads[0] ?? null, end: nestedEnds[0] ?? null }).slice(0, 340))
    const nestedNext = nestedEdges.filter((edge) => edge.kind === 'NextSection')
    check('C1b: a NextSection chain runs across the chunks in order (c1 → c2), not from a removed `body` node',
      nestedNext.length === 1 && nestedNext[0].source[1] === c1bChunkIds[0] && nestedNext[0].target[1] === c1bChunkIds[1],
      JSON.stringify(nestedNext).slice(0, 320))
    const nestedChild = nestedEdges.filter((edge) => edge.kind === 'DocChild')
    check('C1b: a DocChild edge where the section NESTS — the ledger\'s headingPath depth ("Alpha" → "Alpha Child"), not a flat chain',
      nestedChild.length === 1 && nestedChild[0].source[1] === c1bChunkIds[0] && nestedChild[0].target[1] === c1bChunkIds[1],
      JSON.stringify(nestedChild).slice(0, 340))
    const homeEngineId = await engineDocByTitle('Home')
    const homeHead = (((await corpusCall('rag_get_document', { documentId: 'home' }))?.document?.chunks ?? [])
      .filter((chunk) => typeof chunk.hash === 'string' && chunk.hash !== '')[0]?.chunkId) ?? ''
    const nestedLinks = nestedEdges.filter((edge) => edge.kind === 'Link')
    check('C1b: a RESOLVABLE links[] entry is ONE Link edge to the TARGET\'S HEAD CHUNK, and the engine derives its state Resolved',
      homeEngineId !== '' && homeHead !== '' && nestedLinks.length === 1
        && nestedLinks[0].source[1] === c1bChunkIds[0]
        && nestedLinks[0].target[0] === homeEngineId && nestedLinks[0].target[1] === homeHead
        && nestedLinks[0].state === 'Resolved',
      JSON.stringify({ links: nestedLinks, target: [homeEngineId, homeHead] }).slice(0, 340))
    const brokenLinks = (await docEdgesOf(c1bBrokenEngineId)).filter((edge) => edge.kind === 'Link')
    const skippedRow = (c1bSync?.skipped ?? []).find((row) => row.documentId === c1bBrokenId && row.target === 'no-such-document-c1b')
    check('C1b: a link whose target does not exist is SKIPPED, not emitted — no Link edge (a BROKEN edge makes the document UNPUBLISHABLE) and the sync\'s skipped names it broken-link-skipped',
      c1bBrokenEngineId !== '' && c1bBrokenId !== '' && brokenLinks.length === 0
        && skippedRow !== undefined && skippedRow.reason === 'broken-link-skipped',
      JSON.stringify({ links: brokenLinks.length, skipped: c1bSync?.skipped ?? null, brokenCorpusId: c1bBrokenId }).slice(0, 340))
    // THE TOMBSTONE: dropping the nested section leaves its ledger entry retained (`hash:''`) and the wire sends it as a
    // `Content` node with `value:''` — the engine's citation check refuses a DANGLING citation, so a retained row is the
    // only shape that keeps a fact citing `c2` RESOLVABLE after the section is deleted.
    await corpusCall('edit_set_content', { documentId: c1bId, body: '# Alpha\nalpha body' })
    await sleep(900)
    const tombSync = await syncUntil(async () => (await docNodesOf(c1bEngineId)).some((node) => node.nodeId === c1bChunkIds[1] && node.value === ''))
    const afterNodes = await docNodesOf(c1bEngineId)
    const kept = afterNodes.find((node) => node.nodeId === c1bChunkIds[1])
    check('C1b: a VANISHED chunk keeps a Content node with value:"" — a citation target that still RESOLVES — and the sync counts it in tombstoned',
      kept !== undefined && kept.kind === 'Content' && kept.value === '' && afterNodes.length === 2
        && typeof tombSync?.tombstoned === 'number' && tombSync.tombstoned >= 1,
      JSON.stringify({ nodes: afterNodes.map((node) => ({ id: node.nodeId, value: node.value })), tombstoned: tombSync?.tombstoned ?? null }).slice(0, 340))
    // AN UNCHANGED CORPUS SENDS NOTHING. The node COUNT alone would not prove it (the wire REPLACES, so a needless update
    // reproduces the same nodes), so the measurement is the node count AND the document's revision — the engine bumps a
    // revision on every committed change and on nothing else.
    await syncNow()
    const revisionBefore = (await engineCall('gnosis_document_get', { documentId: c1bEngineId }))?.value?.revision
    const countBefore = (await walkLive('gnosis_nodes', 100)).items?.length ?? 0
    const quietSync = await syncNow()
    const countAfter = (await walkLive('gnosis_nodes', 100)).items?.length ?? 0
    const revisionAfter = (await engineCall('gnosis_document_get', { documentId: c1bEngineId }))?.value?.revision
    check('C1b: a re-sync of an UNCHANGED corpus sends NOTHING — the hash guard covers the chunk set and the link set, so the engine\'s node count AND the document\'s revision stand still',
      quietSync?.status === 'synced' && quietSync.sent === 0
        && typeof revisionBefore === 'number' && revisionBefore === revisionAfter && countBefore === countAfter,
      JSON.stringify({ sent: quietSync?.sent ?? null, nodes: [countBefore, countAfter], revision: [revisionBefore, revisionAfter], chunks: quietSync?.chunks ?? null }).slice(0, 340))
    const nestedPublish = await engineCall('gnosis_document_publish', { documentId: c1bEngineId })
    const brokenPublish = await engineCall('gnosis_document_publish', { documentId: c1bBrokenEngineId })
    check('C1b: a chunked document PUBLISHES, and the document whose broken link was SKIPPED publishes too (no edge was emitted, so the publish gate has nothing to refuse)',
      nestedPublish?.status === 'answered' && nestedPublish.value?.state === 'Published'
        && brokenPublish?.status === 'answered' && brokenPublish.value?.state === 'Published',
      JSON.stringify({ nested: nestedPublish?.value ?? nestedPublish, broken: brokenPublish?.value ?? brokenPublish }).slice(0, 340))
    // **AN ENGINE-SIDE DELETE IS NOT PERMANENT — THE CORPUS IS THE AUTHORITY.** `gnosis_document_delete` deletes the
    // ENGINE's copy while the corpus keeps the document (the corpus never asks the engine, review §B2), and before this unit
    // the mirror KEPT its `{documentId, revision, hash}`, so every later sync saw an unchanged hash and sent NOTHING: the
    // divergence was permanent. C1b's `Link` edges make that hole visible (a linker would point at a document the engine no
    // longer holds — a BROKEN edge, which makes the LINKER unpublishable), so the mirror now FORGETS a deleted engine
    // document: the next sync re-creates it under a fresh engine id while the corpus chunkIds it is addressed by stand, and
    // a linker's `Link` re-points at the new head chunk on the pass after that.
    const healMade = await corpusCall('create_document', { title: 'C1b Heal', folder: 'Guides' })
    const healId = healMade?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: healId, body: '# Epsilon\nepsilon body' })
    await sleep(900)
    const healFirstSync = await syncUntil(async () => (await engineDocByTitle('C1b Heal')) !== '')
    const healEngineBefore = await engineDocByTitle('C1b Heal')
    const healDelete = healEngineBefore === '' ? { status: 'unavailable' } : await engineCall('gnosis_document_delete', { documentId: healEngineBefore })
    await sleep(600)
    const healSync = await syncUntil(async () => (await engineDocByTitle('C1b Heal')) !== '')
    const healEngineAfter = await engineDocByTitle('C1b Heal')
    // A LINKER, authored only now (an incoming `Link` would make the delete `DocumentInUse` — review §B2's wider gate).
    const healLinkerMade = await corpusCall('create_document', { title: 'C1b Heal Linker', folder: 'Guides' })
    const healLinkerId = healLinkerMade?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: healLinkerId, body: '# Zeta\nzeta body' })
    await corpusCall('set_doc_links', { documentId: healLinkerId, links: [healId] })
    await sleep(1000)
    const healLinkerEngine = await (async () => { for (let attempt = 0; attempt < 10; attempt += 1) { const id = await engineDocByTitle('C1b Heal Linker'); if (id !== '') return id; await syncNow(); await sleep(400) } return '' })()
    await syncNow()
    await syncNow()
    const healLinks = (await docEdgesOf(healLinkerEngine)).filter((edge) => edge.kind === 'Link')
    check('C1b: an engine-side delete of a mirrored document is HEALED — the mirror forgets it, the next sync re-creates it under a FRESH engine id, and a linker\'s Link re-points at the new head chunk (the corpus chunkId stands)',
      healFirstSync?.status === 'synced' && healEngineBefore !== '' && healDelete?.status === 'answered'
        && healEngineAfter !== '' && healEngineAfter !== healEngineBefore
        && healLinkerEngine !== '' && healLinks.length === 1
        && healLinks[0].target[0] === healEngineAfter && healLinks[0].target[1] === healId + '/c1',
      JSON.stringify({ before: healEngineBefore, deleted: healDelete?.status ?? null, after: healEngineAfter, healed: { sent: healSync?.sent ?? null }, linkerLink: healLinks[0] ?? null }).slice(0, 360))
    if (healEngineAfter !== '') await engineCall('gnosis_document_delete', { documentId: healEngineAfter })
    if (healLinkerEngine !== '') await engineCall('gnosis_document_delete', { documentId: healLinkerEngine })
    if (healId !== '') await corpusCall('delete_document', { documentId: healId })
    if (healLinkerId !== '') await corpusCall('delete_document', { documentId: healLinkerId })
    // CLEANUP: the engine documents carry no incoming Link from anything else, so both delete; the corpus documents go too,
    // so no later row inherits them (the mirror keeps its entry — a corpus delete is not an engine delete, §4.1.3's gap).
    if (c1bEngineId !== '') await engineCall('gnosis_document_delete', { documentId: c1bEngineId })
    if (c1bBrokenEngineId !== '') await engineCall('gnosis_document_delete', { documentId: c1bBrokenEngineId })
    if (c1bId !== '') await corpusCall('delete_document', { documentId: c1bId })
    if (c1bBrokenId !== '') await corpusCall('delete_document', { documentId: c1bBrokenId })

    // ---- D98 (`DEFECTS.md` D-98): THE TWO-STORE DIVERGENCE, NAMED BY THE ANSWER --------------------------------------
    // THE MEASURED DEFECT: the sync presented the MIRROR's held revision as `base_revision`, so an engine-side write that
    // outran the mirror made the next sync's write a 409 `conflict`. The module read the refusal as "no result", the engine
    // kept its OWN text, the pass answered `{sent:N, skipped:[]}` with no reason, a second pass answered `sent:0`, and the
    // corpus still held its own: two stores disagreeing with no answer naming it. This block forces exactly that divergence
    // on a live engine (`gnosis_document_update` moves the document's revision behind the mirror, then a corpus edit), and
    // pins the three things the fix owes: the retry (once, with the FRESH revision), the corpus's text landing in the engine,
    // and the answer CARRYING the conflict with both revisions — plus a `sent:0` second pass (no write-back loop).
    const d98Made = await corpusCall('create_document', { title: 'D98 Divergent', folder: 'Guides' })
    const d98Id = d98Made?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: d98Id, body: '# D98\nfirst body' })
    await sleep(1_000)
    for (let attempt = 0; attempt < 12 && (await engineDocByTitle('D98 Divergent')) === ''; attempt += 1) { await syncNow(); await sleep(400) }
    const d98EngineId = await engineDocByTitle('D98 Divergent')
    const d98Held = ((await corpusCall('rag_get_document', { documentId: d98Id }))?.document?.chunks ?? [])
      .filter((chunk) => typeof chunk.hash === 'string' && chunk.hash !== '')[0]?.chunkId ?? ''
    await syncNow()
    const d98HeldRevision = (await engineCall('gnosis_document_get', { documentId: d98EngineId }))?.value?.revision
    // THE ENGINE-SIDE EDIT, through the module's own CRUD route: the engine's revision moves; the corpus mirror is not told.
    const d98EngineEdit = d98EngineId === '' ? { status: 'refused' } : await engineCall('gnosis_document_update', { documentId: d98EngineId, body: 'engine side text' })
    const d98EngineAfter = d98EngineEdit?.value?.revision
    // THE CORPUS EDIT + THE SYNC: the corpus is this deployment's source of truth, so its text must land, and the pass that
    // meets the stale precondition must SAY SO. The first pass may run before the corpus delta lands (the mirror is fed by
    // `corpus-changed`), so the loop stops at the answer that either wrote or named a conflict — and both are recorded.
    await corpusCall('edit_set_content', { documentId: d98Id, body: '# D98\ncorpus is the source of truth' })
    await sleep(1_000)
    let d98Sync = null
    let d98SyncQuiet = 0
    for (let attempt = 0; attempt < 10; attempt += 1) {
      d98Sync = await syncNow()
      if ((d98Sync?.sent ?? 0) > 0 || (d98Sync?.conflicts ?? []).length > 0) break
      d98SyncQuiet += 1
      await sleep(400)
    }
    const d98Row = (d98Sync?.conflicts ?? []).find((row) => row?.documentId === d98EngineId) ?? null
    const d98Nodes = ((await walkLive('gnosis_nodes', 100, true)).items ?? []).filter((node) => node.documentId === d98EngineId)
    const d98Kept = d98Nodes.find((node) => node.nodeId === d98Held)
    check('D98: an engine-side edit outruns the mirror (the engine\'s revision moves, the mirror\'s does not), and the pass that meets the stale precondition NAMES it — {documentId, engineRevision, heldRevision, outcome:\'retried\'} — instead of swallowing the 409',
      d98EngineId !== '' && d98Held !== '' && typeof d98HeldRevision === 'number'
        && typeof d98EngineAfter === 'number' && d98EngineAfter > d98HeldRevision
        && d98Row !== null && d98Row.engineRevision === d98EngineAfter && d98Row.heldRevision === d98HeldRevision
        && d98Row.outcome === 'retried' && (d98Sync?.conflicts ?? []).length === 1,
      JSON.stringify({ engineId: d98EngineId, heldRevision: d98HeldRevision, engineRevision: d98EngineAfter, quietPasses: d98SyncQuiet, sync: d98Sync, edit: d98EngineEdit }).slice(0, 420))
    check('D98: the retry LANDS the corpus\'s text (the engine holds the corpus\'s chunk value, not the engine-side text), so the two stores agree again',
      d98Row !== null && d98Kept !== undefined && d98Kept.value === '# D98\ncorpus is the source of truth' && d98Sync?.sent >= 1,
      JSON.stringify({ node: d98Kept ?? null, nodes: d98Nodes.map((node) => ({ id: node.nodeId, value: node.value })), sent: d98Sync?.sent ?? null }).slice(0, 420))
    const d98Second = await syncNow()
    check('D98: the pass AFTER the retry sends nothing (`sent:0`, no conflict) — ONE retry, then the mirror has adopted the engine\'s revision; it is not a write-back loop',
      d98Second?.status === 'synced' && d98Second.sent === 0 && (d98Second.conflicts ?? []).length === 0
        && typeof d98Second.conflictBound === 'number',
      JSON.stringify({ second: d98Second }).slice(0, 320))
    if (d98EngineId !== '') await engineCall('gnosis_document_delete', { documentId: d98EngineId })
    if (d98Id !== '') await corpusCall('delete_document', { documentId: d98Id })

    // ---- C3 (`SPEC-impact-cascade` §4): THE CHUNK BASIS AGAINST A LIVE ENGINE ------------------------------------------
    // The one place the ENGINE half of the impact answer is measurable: `rag_impact {basis:[…]}` asks
    // `module:astrographer-corpus.chunk-impact-request` and `astrographer-gnosis` answers
    // `module:astrographer-gnosis.chunk-impact-reply` from its OWN `gnosis_edges` read. Each row below pins one clause of the
    // contract: the ONE-HOP neighbourhood around a chunk (NextSection/DocChild/Link/Crosslink), the merged per-document item
    // set (one item per document, `bases` unioned, the ruled precedence), exactly ONE request per call, the `(revision,
    // watermark)` cache HIT with no second request, and the `#pre/` instability flag the C1a carry-forward requires.
    const c3A = await corpusCall('create_document', { title: 'C3 Chunk A', folder: 'Guides' })
    const c3AId = c3A?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c3AId, body: '# Gamma\ngamma body\n\n## Gamma Child\nchild body' })
    await corpusCall('set_doc_links', { documentId: c3AId, links: ['home'] })
    const c3B = await corpusCall('create_document', { title: 'C3 Chunk B', folder: 'Guides' })
    const c3BId = c3B?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c3BId, body: '# Delta\ndelta body' })
    await corpusCall('set_doc_links', { documentId: c3BId, links: [c3AId] })
    const c3Pre = await corpusCall('create_document', { title: 'C3 Pre Doc', folder: 'Guides' })
    const c3PreId = c3Pre?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c3PreId, body: 'positional one\n\npositional two' })
    await sleep(1_200)
    for (let attempt = 0; attempt < 12 && (await engineDocByTitle('C3 Chunk B')) === ''; attempt += 1) { await syncNow(); await sleep(400) }
    const c3AEngine = await engineDocByTitle('C3 Chunk A')
    const c3BEngine = await engineDocByTitle('C3 Chunk B')
    const c3Synced = await syncUntil(async () => (await docEdgesOf(c3AEngine)).some((edge) => edge.kind === 'Link'))
    const c3Mark = async () => {
      const page = await call('provident.broker.journal', { limit: 400 })
      const rows = Array.isArray(page) ? page : (page?.records ?? [])
      return rows.reduce((top, row) => Math.max(top, typeof row.seq === 'number' ? row.seq : 0), 0)
    }
    const c3AskRows = async (mark) => {
      const page = await call('provident.broker.journal', { since: mark, name: 'module:astrographer-corpus.chunk-impact-request', limit: 200 })
      const rows = Array.isArray(page) ? page : (page?.records ?? [])
      return rows.filter((row) => row.name === 'module:astrographer-corpus.chunk-impact-request')
    }
    const c3Item = (answer, documentId) => (Array.isArray(answer?.items) ? answer.items : []).find((item) => item?.documentId === documentId)
    check('C3 live: the three fixture documents are mirrored (A linked to home, B linked to A) before the chunk basis is asked',
      c3AId !== '' && c3BId !== '' && c3AEngine !== '' && c3BEngine !== ''
        && c3Synced?.status === 'synced' && (await docEdgesOf(c3BEngine)).some((edge) => edge.kind === 'Link'),
      JSON.stringify({ a: [c3AId, c3AEngine], b: [c3BId, c3BEngine], synced: c3Synced?.status ?? null }).slice(0, 320))
    const c3ChunkMark = await c3Mark()
    const c3ChunkOnly = await corpusCall('rag_impact', { documentId: c3AId, basis: ['chunks'] })
    const c3ChunkRequests = await c3AskRows(c3ChunkMark)
    check('C3 live: an impact on a two-heading document’s FIRST chunk returns its NextSection sibling (as the document itself, one item per document)',
      c3ChunkOnly?.status === 'answered' && c3ChunkOnly?.engineState === 'ok'
        && c3Item(c3ChunkOnly, c3AId)?.reason === 'sibling-section' && c3Item(c3ChunkOnly, c3AId)?.basis === 'chunk'
        && c3Item(c3ChunkOnly, c3AId)?.distance === 1
        && (c3ChunkOnly?.items ?? []).filter((item) => item?.documentId === c3AId).length === 1,
      JSON.stringify({ answer: c3ChunkOnly, requests: c3ChunkRequests.length }).slice(0, 380))
    check('C3 live: an impact on a document that is the TARGET of a Link returns the LINKING document with reason crosslinked-by',
      c3Item(c3ChunkOnly, c3BId)?.reason === 'crosslinked-by' && c3Item(c3ChunkOnly, c3BId)?.basis === 'chunk'
        && Array.isArray(c3Item(c3ChunkOnly, c3BId)?.directions) && c3Item(c3ChunkOnly, c3BId).directions.join(',') === 'in'
        && c3Item(c3ChunkOnly, 'home')?.reason === 'crosslinks-to',
      JSON.stringify({ crosslinkedBy: c3Item(c3ChunkOnly, c3BId) ?? null, home: c3Item(c3ChunkOnly, 'home') ?? null }).slice(0, 380))
    check('C3 live: exactly ONE chunk-impact-request was emitted for the call (a request storm is a defect)',
      c3ChunkRequests.length === 1 && c3ChunkRequests[0]?.data?.documentId === c3AId
        && typeof c3ChunkRequests[0]?.data?.requestId === 'string'
        && c3ChunkRequests[0]?.data?.depth === 1,
      JSON.stringify({ requests: c3ChunkRequests.map((row) => row.data) }).slice(0, 320))
    const c3MergeMark = await c3Mark()
    const c3Merged = await corpusCall('rag_impact', { documentId: c3AId })
    const c3MergedIds = (Array.isArray(c3Merged?.items) ? c3Merged.items : []).map((item) => item?.documentId)
    check('C3 live: the merged answer keeps ONE item per document and unions `bases` (home is links-to AND crosslinks-to)',
      (c3Merged?.basis ?? []).join(',') === 'links,chunks,facts'
        && new Set(c3MergedIds).size === c3MergedIds.length
        && Array.isArray(c3Item(c3Merged, 'home')?.bases) && c3Item(c3Merged, 'home').bases.join(',') === 'link,chunk'
        && c3Item(c3Merged, 'home')?.reason === 'links-to' && c3Item(c3Merged, 'home')?.basis === 'link'
        && c3Item(c3Merged, c3BId)?.reason === 'linked-from'
        && Array.isArray(c3Item(c3Merged, c3AId)?.bases) && c3Item(c3Merged, c3AId).bases.join(',') === 'chunk',
      JSON.stringify({ ids: c3MergedIds, home: c3Item(c3Merged, 'home') ?? null, self: c3Item(c3Merged, c3AId) ?? null }).slice(0, 400))
    const c3MergeRequests = await c3AskRows(c3MergeMark)
    const c3RepeatMark = await c3Mark()
    const c3Repeat = await corpusCall('rag_impact', { documentId: c3AId })
    const c3RepeatRequests = await c3AskRows(c3RepeatMark)
    // **THREE CALLS, ONE ENGINE READ.** The cache is keyed by (corpusRevision, watermark) PER DOCUMENT, so the second call
    // — even one asking for a DIFFERENT basis — answers from what the first one learnt, and the third asks nothing at all.
    check('C3 live: a repeated call for the same document answers cache:hit and emits NO second request (the cache is shared across bases: three calls, one read)',
      c3Merged?.cache === 'hit' && c3MergeRequests.length === 0
        && c3Repeat?.cache === 'hit' && c3RepeatRequests.length === 0
        && c3ChunkRequests.length === 1
        && typeof c3Repeat?.watermark === 'string' && c3Repeat.watermark !== ''
        && (c3Repeat?.items ?? []).length === (c3Merged?.items ?? []).length,
      JSON.stringify({ chunkCall: c3ChunkRequests.length, merged: c3MergeRequests.length, repeat: c3RepeatRequests.length, cache: c3Repeat?.cache, watermark: c3Repeat?.watermark }).slice(0, 320))
    const c3PreImpact = await corpusCall('rag_impact', { documentId: c3PreId, basis: ['chunks'] })
    const c3PreItem = c3Item(c3PreImpact, c3PreId)
    check('C3 live: a `#pre/`-only document’s chunk item carries unstable:true (a positional id needs a re-check after a mid-document delete)',
      c3PreItem?.reason === 'sibling-section' && c3PreItem?.basis === 'chunk' && c3PreItem?.unstable === true,
      JSON.stringify({ item: c3PreItem ?? null, answer: c3PreImpact?.engineState ?? null }).slice(0, 320))
    // CLEANUP: B's Link makes A's engine document `DocumentInUse`, so the LINKER goes first; the corpus documents follow.
    if (c3BEngine !== '') await engineCall('gnosis_document_delete', { documentId: c3BEngine })
    if (c3AEngine !== '') await engineCall('gnosis_document_delete', { documentId: c3AEngine })
    const c3PreEngine = await engineDocByTitle('C3 Pre Doc')
    if (c3PreEngine !== '') await engineCall('gnosis_document_delete', { documentId: c3PreEngine })
    for (const gone of [c3PreId, c3BId, c3AId]) if (gone !== '') await corpusCall('delete_document', { documentId: gone })

    // THE MODULE'S OWN DOCUMENTS PANE, driven by its own refresh action and its own tool.
    await tryDispatch('gnosis-engine-documents-refresh', 'click')
    let modulePanes = ''
    for (let attempt = 0; attempt < 40; attempt += 1) {
      modulePanes = await view()
      if (/id="gnosis-engine-doc-slot-0"/.test(modulePanes) && /id="gnosis-engine-status-line"[^>]*>[^<]*Ready/.test(modulePanes)) break
      await sleep(250)
    }
    check('the module\'s documents pane lists the engine documents from its OWN tool',
      /id="gnosis-engine-doc-slot-0"[^>]*>[^<]*(Home|Architecture)/.test(modulePanes), modulePanes.slice(0, 240))
    check('the module\'s status pane paints READY (the engine answer reached the module\'s own pane)',
      /id="gnosis-engine-status-line"[^>]*>[^<]*Ready/.test(modulePanes), modulePanes.slice(0, 240))
    // ---- THE GRAPH VIEW'S ENGINE CLUSTER, LIVE (the REQUEST/REPLY channel against a REAL engine) --------------------
    // The graph view cannot call the engine's tools (`ctx.call` never leaves a module) and `gnosis-changed` carries one CRUD
    // `{op,value}`, never the list — so it ASKS (`module:provident-graph-view.cluster-request`) and THIS module answers from
    // its OWN tools (`gnosis_wiki_list` + `gnosis_document_list`) with its wiki cluster. This battery is the one with the
    // engine READY, so the answer is a REAL cluster: the wiki node, its documents, and one `contains` edge per document.
    const graphCall = async (tool, args) => {
      try { return JSON.parse((await client.callTool({ name: `module:provident-graph-view.${tool}`, arguments: args })).content[0].text) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    }
    const engineDocuments = ((await engineCall('gnosis_document_list', {}))?.value?.documents ?? []).length
    const graphShow = await graphCall('graph_show', {})
    let graphHtml = ''
    for (let attempt = 0; attempt < 60; attempt += 1) {
      graphHtml = await view()
      if (/class="[^"]*graph-node-wiki/.test(graphHtml) && /data-label="contains"/.test(graphHtml)) break
      await sleep(250)
    }
    const graphStatusLine = (/id="graph-status"[^>]*>([^<]*)/.exec(graphHtml) ?? [])[1] ?? ''
    const graphWikiTag = (/<[^>]*class="[^"]*graph-node-wiki[^"]*"[^>]*>/.exec(graphHtml) ?? [''])[0]
    const graphEngineTags = [...graphHtml.matchAll(/<[^>]*class="[^"]*graph-node-engine[^"]*"[^>]*>/g)].length
    const graphContainsTags = [...graphHtml.matchAll(/<[^>]*data-label="contains"[^>]*>/g)].length
    check('the engine wiki cluster is DRAWN on the graph page (the answer reached the view and painted)',
      (graphShow.status === 'shown' || graphShow.status === 'requested') && /class="[^"]*graph-node-wiki/.test(graphHtml)
        && graphContainsTags > 0 && graphEngineTags > 0,
      JSON.stringify({ show: graphShow?.status ?? null, wiki: graphWikiTag.slice(0, 160), engineNodes: graphEngineTags, containsEdges: graphContainsTags }).slice(0, 340))
    check('the engine wiki node carries its OWN authored class and non-zero geometry',
      /graph-node-wiki/.test(graphWikiTag) && !/graph-node-engine/.test(graphWikiTag)
        && /width:\s*150px/.test(graphWikiTag) && /height:\s*56px/.test(graphWikiTag)
        && /left:\s*-?\d+(?:\.\d+)?px/.test(graphWikiTag) && /top:\s*-?\d+(?:\.\d+)?px/.test(graphWikiTag),
      graphWikiTag.slice(0, 260))
    check('a document node is distinguishable from the wiki node (graph-node-engine) and every edge names its label',
      graphEngineTags >= 1 && graphContainsTags >= 1 && /data-label="contains"/.test(graphHtml),
      JSON.stringify({ engineNodes: graphEngineTags, containsEdges: graphContainsTags }).slice(0, 200))
    check('the status line names the engine counts',
      /engine: \d+ wikis?, \d+ documents/.test(graphStatusLine) && /engine: 0 wikis?, 0 documents/.test(graphStatusLine) === false,
      graphStatusLine.slice(0, 240))
    const graphRead = await graphCall('graph_read', {})
    check('graph_read.clusters answers ok, naming the engine cluster and its sizes',
      graphRead.clusters?.engineState === 'ok' && graphRead.clusters?.engine?.wikis >= 1
        && graphRead.clusters?.engine?.documents >= 5 && graphRead.clusters?.engine?.documents === engineDocuments
        && graphRead.clusters?.documents >= 1,
      JSON.stringify({ clusters: graphRead.clusters ?? null, engineDocuments }).slice(0, 320))

    // ---- **NO SECOND AUDIT WRITER**, measured against the ONE record: the family's entry count, read at its own tier.
    const plainData = (node) => {
      if (Array.isArray(node)) return node.map(plainData)
      if (node !== null && typeof node === 'object') {
        if ('_tier' in node && 'value' in node) return plainData(node.value)
        const out = {}
        for (const key of Object.keys(node)) out[key] = plainData(node[key])
        return out
      }
      return node
    }
    const readFamily = async () => {
      const node = await call('provident.data.read', { path: ['retrieval-audit'], tier: 'mem' })
      const held = plainData(node?.value)
      const record = held !== null && typeof held === 'object' && Array.isArray(held.entries) ? held.entries : []
      // D-51: a member that is `null` never lands in the store, so a read entry is compared on what it CARRIES, not on a
      // null placeholder. Counting the record is enough here — the claim is "no entry was added".
      return record.filter((entry) => entry !== null && typeof entry === 'object').length
    }
    const seeded = await (async () => {
      try { return JSON.parse((await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'retrieval', limit: 2 } })).content[0].text) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    })()
    let auditBeforeU5 = 0
    for (let attempt = 0; attempt < 40 && auditBeforeU5 === 0; attempt += 1) {
      await sleep(250)
      auditBeforeU5 = await readFamily()
    }
    const auditQuery = await engineCall('gnosis_query', { query: 'u5-audit-evidence', topK: 3 })
    await sleep(1_200)
    const auditAfterU5 = await readFamily()
    check('a module engine query adds NOTHING to the retrieval-audit family (the ONE record, read at tier:\'mem\')',
      seeded?.results !== undefined && (auditQuery?.status === 'answered' || auditQuery?.status === 'refused')
        && auditBeforeU5 > 0 && auditAfterU5 === auditBeforeU5,
      JSON.stringify({ seeded: seeded?.status ?? seeded?.query ?? null, query: auditQuery?.status ?? null, before: auditBeforeU5, after: auditAfterU5 }).slice(0, 260))

    // ---- E1a (`engine-requests/ER-01-fact-read-surface.md`): THE FACT READS AGAINST A LIVE, ER-01 ENGINE ---------------
    // ER-01's E1 serves `GET /wikis/:id/facts` and `GET /wikis/:id/facts/:fact_key` **on `origin/main`** (the copy the
    // sync keeps: `ab10d6a`; `13f9fda` adds the WRITE the next block consumes). This is the only battery where the two
    // consuming tools' PAGE arms are measurable: the bridge already forwards the paths (prefix match on `/wikis/` — NO
    // route is added), the engine's snake_case page is answered in the module's camelCase, and the refusal names carry the
    // ENGINE's own messages. **THE SEEDING GAP IS CLOSED UPSTREAM (ER-01W W1, `d1f3736`): `POST /graph/facts` now mints a
    // fact, so the rows here pin the EMPTY-BUT-ANSWERED page plus the page/citation/fact SCHEMA (the block runs BEFORE the
    // write block, so its page is empty on a fresh store) and the E1c block BELOW creates facts and proves the reverse
    // filters SELECT rather than merely parse.
    const factHome = liveHomeWiki
    const factDocs = ((await engineCall('gnosis_document_list', {}))?.value?.documents ?? [])
    const factSampleDoc = factDocs.find((doc) => typeof doc?.id === 'string' && doc.id !== '')?.id ?? ''
    const factSampleNode = ((liveNodes.items ?? []).find((item) => item?.documentId === factSampleDoc)?.nodeId) ?? ''
    const FACT_KEYS = ['status', 'items', 'total', 'page', 'pageSize', 'cursor', 'watermark']
    const factPageLive = (answer) => answer?.status === 'answered'
      && FACT_KEYS.every((key) => answer[key] !== undefined) && !('page_size' in answer) && Array.isArray(answer.items)
      && answer.items.every((item) => typeof item.factKey === 'string' && typeof item.documentId === 'string'
        && typeof item.nodeId === 'string' && typeof item.value === 'string' && typeof item.updatedAt === 'string'
        && Array.isArray(item.citations)
        && item.citations.every((citation) => typeof citation?.documentId === 'string' && typeof citation?.nodeId === 'string'))
    const factPage = await engineCall('gnosis_fact_list', { wikiId: factHome })
    check('E1a live: /wikis/:id/facts ANSWERS on the sync\'s engine — gnosis_fact_list returns the engine\'s page in camelCase (a copy that predates ER-01 answers engine-too-old here)',
      factPageLive(factPage) && typeof factPage.total === 'number' && factPage.page >= 1 && factPage.pageSize >= 1 && factPage.pageSize <= 100
        && !('fact_key' in factPage) && !('page_size' in factPage),
      JSON.stringify({ status: factPage?.status ?? null, reason: factPage?.reason ?? null, keys: Object.keys(factPage ?? {}).join(','), total: factPage?.total ?? null, pageSize: factPage?.pageSize ?? null }).slice(0, 340))
    // THE ENGINE'S PAGE IS `{items,total,page,page_size,cursor,watermark}`: the cursor is the SNAPSHOT token `"<commit>:<page>"`
    // and the watermark the raw COMMIT sequence (a fact write commits but appends no `:Change` row, so the CHANGE cursor could
    // never move) — both decimal strings, and the watermark is the cursor's own first half.
    check('E1a live: the fact page carries the engine\'s own snapshot cursor ("<commit>:<page>") and commit watermark (the fact surface has no resync_required)',
      factPageLive(factPage) && /^[0-9]+:[0-9]+$/.test(String(factPage.cursor)) && /^[0-9]+$/.test(String(factPage.watermark))
        && factPage.watermark === String(factPage.cursor).split(':')[0],
      JSON.stringify({ cursor: factPage?.cursor ?? null, watermark: factPage?.watermark ?? null }).slice(0, 240))
    console.log(`[verify-gnosis] fact read: ${factPage?.items?.length ?? 0} fact(s), total ${factPage?.total ?? 0}, watermark ${factPage?.watermark ?? '?'} on wiki '${factHome}' (empty HERE by design: the E1c block below MINTS the facts this block's page was measured before)`)
    // THE REVERSE FILTERS AGAINST REAL IDS. `citedDocumentId` is ER-01's reverse leg (any citation naming that document) and
    // `citedNodeId` narrows it to the exact chunk — the pair the impact feature needs. Both must be ACCEPTED by the engine
    // (an unparsed parameter would be IGNORED silently, so the row proves the answer is a page, not a 400).
    const factByHome = factSampleDoc === '' ? { status: 'refused', reason: 'no-document' } : await engineCall('gnosis_fact_list', { wikiId: factHome, documentId: factSampleDoc })
    check('E1a live: the HOME filter (documentId) answers a page for a real engine document',
      factPageLive(factByHome) && factByHome.total >= 0, JSON.stringify({ documentId: factSampleDoc, answer: factByHome }).slice(0, 300))
    const factByCited = factSampleDoc === '' ? { status: 'refused', reason: 'no-document' } : await engineCall('gnosis_fact_list', { wikiId: factHome, citedDocumentId: factSampleDoc })
    check('E1a live: the REVERSE document filter (citedDocumentId) is served — a real document answers a page, not a validation_error',
      factPageLive(factByCited), JSON.stringify({ citedDocumentId: factSampleDoc, answer: factByCited }).slice(0, 300))
    const factByChunk = factSampleNode === '' ? { status: 'refused', reason: 'no-chunk' } : await engineCall('gnosis_fact_list', { wikiId: factHome, citedDocumentId: factSampleDoc, citedNodeId: factSampleNode })
    check('E1a live: the REVERSE chunk filter (citedNodeId PAIRED with its document) narrows to the exact chunk and answers a page',
      factSampleNode !== '' && factPageLive(factByChunk) && factByChunk.total <= factByCited.total,
      JSON.stringify({ citedDocumentId: factSampleDoc, citedNodeId: factSampleNode, narrowed: factByChunk?.total ?? null, documentWide: factByCited?.total ?? null }).slice(0, 320))
    const factBareNode = factSampleNode === '' ? { status: 'refused', reason: 'no-chunk' } : await engineCall('gnosis_fact_list', { wikiId: factHome, citedNodeId: factSampleNode })
    check('E1a live: a citedNodeId WITHOUT its document refuses filter-invalid in the MODULE (a node alone is not a filter the engine can read)',
      factBareNode?.status === 'refused' && factBareNode.reason === 'filter-invalid' && typeof factBareNode.message === 'string' && factBareNode.message !== '',
      JSON.stringify(factBareNode).slice(0, 240))
    // THE REFUSAL NAMES, LIVE: the engine answers ONE `validation_error` for both bounds and the ENGINE's message is carried.
    const factPageSizeOver = await engineCall('gnosis_fact_list', { wikiId: factHome, pageSize: 101 })
    const factPageZero = await engineCall('gnosis_fact_list', { wikiId: factHome, page: 0 })
    check('E1a live: pageSize 101 refuses page-size-invalid and page 0 refuses page-invalid, each carrying the engine\'s own message',
      factPageSizeOver?.status === 'refused' && factPageSizeOver.reason === 'page-size-invalid'
        && /page must be >= 1 and page_size must be in 1\.\.=100/.test(String(factPageSizeOver.message))
        && factPageZero?.status === 'refused' && factPageZero.reason === 'page-invalid'
        && /page must be >= 1 and page_size must be in 1\.\.=100/.test(String(factPageZero.message)),
      JSON.stringify({ over: factPageSizeOver, page: factPageZero }).slice(0, 320))
    const factGhost = await engineCall('gnosis_fact_list', { wikiId: 'no-such-wiki-e1a', pageSize: 5 })
    check('E1a live: a ghost wikiId refuses wiki-unknown from the engine\'s own wiki_not_found 404 (never engine-too-old)',
      factGhost?.status === 'refused' && factGhost.reason === 'wiki-unknown' && typeof factGhost.message === 'string' && factGhost.message !== '',
      JSON.stringify(factGhost).slice(0, 240))
    const factMissing = await engineCall('gnosis_fact_get', { wikiId: factHome, factKey: 'no-such-fact-e1a' })
    check('E1a live: gnosis_fact_get for an unknown key refuses fact-unknown from the engine\'s own fact_not_found 404 (never engine-too-old)',
      factMissing?.status === 'refused' && factMissing.reason === 'fact-unknown' && typeof factMissing.message === 'string' && factMissing.message !== '',
      JSON.stringify(factMissing).slice(0, 240))

    // ---- E1c (`engine-requests/ER-01-fact-read-surface.md`'s follow-up; ER-01W W1): THE WRITE, AND THE FILTERS SELECT ----
    // THE POINT OF THE UNIT. E1a could only prove the reverse filters were SERVED; the engine had no fact WRITE, so every
    // page was empty. `POST /graph/facts` (payload method `createFact`) landed upstream and `gnosis_fact_create` consumes it,
    // so this block MINTS facts and then measures what the filters SELECT:
    //   (a) `{citedDocumentId}` returns a fact that cites a real mirrored chunk;
    //   (b) `{citedDocumentId, citedNodeId}` narrows to that exact chunk;
    //   (c) `{documentId}` (the HOME filter) returns it;
    //   (d) **THE DISCRIMINATION** — a second fact citing a DIFFERENT chunk of the SAME document is NOT returned by the first
    //       chunk's filter, and vice versa. A presence-only row would pass while both filters answered both facts;
    //   (e) `gnosis_fact_get {factKey}` reads the fact back with its citations;
    //   (f) a duplicate `fact_key` refuses `fact-conflict` (the register's `ConflictError`).
    // **THE CLEANUP LIMIT IS GONE (ER2, `ed6362b`).** The engine serves the fact UPDATE and DELETE now, so the facts this
    // block mints COULD be retired; they are left standing anyway because the E1b and C5 blocks below read them, and the
    // bridge still hands every battery a FRESH store (`scripts/gnosis-bridge.mjs` mints one per run). ER2's own block
    // proves the delete, live, on facts of its own.
    const e1cMade = await corpusCall('create_document', { title: 'E1c Fact Doc', folder: 'Guides' })
    const e1cCorpusId = e1cMade?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: e1cCorpusId, body: '# Eta\neta body\n\n## Eta Child\nchild body' })
    await sleep(1_000)
    let e1cEngineId = ''
    for (let attempt = 0; attempt < 12 && e1cEngineId === ''; attempt += 1) {
      await syncNow()
      e1cEngineId = await engineDocByTitle('E1c Fact Doc')
      if (e1cEngineId === '') await sleep(400)
    }
    const e1cNodes = (await docNodesOf(e1cEngineId)).filter((node) => /\/c[1-9][0-9]*$/.test(String(node.nodeId)))
    const e1cChunkA = e1cCorpusId + '/c1'
    const e1cChunkB = e1cCorpusId + '/c2'
    const e1cSeedOk = e1cCorpusId !== '' && e1cEngineId !== '' && e1cNodes.length === 2
      && e1cNodes.some((node) => node.nodeId === e1cChunkA) && e1cNodes.some((node) => node.nodeId === e1cChunkB)
    check('E1c live: a two-chunk document is mirrored, so the facts below cite REAL engine chunks (<doc>/c1, <doc>/c2 — not invented ids)',
      e1cSeedOk,
      JSON.stringify({ corpusId: e1cCorpusId, engineId: e1cEngineId, nodes: e1cNodes.map((node) => node.nodeId) }).slice(0, 300))
    const e1cKeyOne = 'e1c-fact-one'
    const e1cKeyTwo = 'e1c-fact-two'
    const e1cMadeOne = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1cEngineId, factKey: e1cKeyOne,
      value: 'the first chunk carries this fact',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA }],
    })
    const e1cMadeTwo = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1cEngineId, factKey: e1cKeyTwo,
      value: 'the second chunk carries this fact',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkB }],
    })
    const e1cItemOk = (item) => typeof item?.factKey === 'string' && typeof item?.documentId === 'string'
      && typeof item?.nodeId === 'string' && typeof item?.value === 'string' && Array.isArray(item?.citations)
      && typeof item?.updatedAt === 'string'
    check('E1c live: POST /graph/facts ANSWERS through the bridge — gnosis_fact_create returns status:created with the engine\'s FactView in camelCase (the bridge forwards the one path)',
      e1cMadeOne?.status === 'created' && e1cItemOk(e1cMadeOne.value)
        && e1cMadeOne.value.factKey === e1cKeyOne && e1cMadeOne.value.documentId === e1cEngineId
        && e1cMadeOne.value.value === 'the first chunk carries this fact'
        && e1cMadeOne.value.citations.length === 1
        && e1cMadeOne.value.citations[0].documentId === e1cEngineId && e1cMadeOne.value.citations[0].nodeId === e1cChunkA
        && e1cMadeOne.value.nodeId === 'fact-' + e1cKeyOne
        && e1cMadeTwo?.status === 'created' && e1cItemOk(e1cMadeTwo.value),
      JSON.stringify({ one: e1cMadeOne, two: e1cMadeTwo?.status ?? e1cMadeTwo?.reason ?? null }).slice(0, 420))
    // THE AUTHORSHIP RECORD ROUND-TRIPS: the engine requires `{source, authority}` on the write (A1/A2 precedent), and the
    // answer carries what was recorded — never arbitrated here.
    const e1cAuthored = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1cEngineId, factKey: 'e1c-fact-authored', value: 'recorded provenance',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA }],
      authorship: { source: 'LlmHost', authority: 'HumanJunior' },
    })
    check('E1c live: a named authorship is recorded verbatim and answered back ({source:LlmHost, authority:HumanJunior})',
      e1cAuthored?.status === 'created' && e1cAuthored.value?.authorship?.source === 'LlmHost'
        && e1cAuthored.value?.authorship?.authority === 'HumanJunior',
      JSON.stringify(e1cAuthored).slice(0, 320))
    // (a) THE REVERSE DOCUMENT FILTER SELECTS — the row E1a could only pin as "served".
    const e1cByCited = await engineCall('gnosis_fact_list', { wikiId: factHome, citedDocumentId: e1cEngineId, pageSize: 100 })
    const e1cKeysOf = (answer) => (answer?.items ?? []).map((item) => item.factKey).sort()
    check('E1c live (a): the REVERSE document filter (citedDocumentId) SELECTS — a fact citing a real mirrored chunk is returned by its cited document',
      e1cByCited?.status === 'answered' && e1cKeysOf(e1cByCited).includes(e1cKeyOne) && e1cKeysOf(e1cByCited).includes(e1cKeyTwo),
      JSON.stringify({ total: e1cByCited?.total ?? null, keys: e1cKeysOf(e1cByCited) }).slice(0, 300))
    // (b) THE PAIR NARROWS TO THE EXACT CHUNK.
    const e1cByChunkA = await engineCall('gnosis_fact_list', { wikiId: factHome, citedDocumentId: e1cEngineId, citedNodeId: e1cChunkA, pageSize: 100 })
    const e1cByChunkB = await engineCall('gnosis_fact_list', { wikiId: factHome, citedDocumentId: e1cEngineId, citedNodeId: e1cChunkB, pageSize: 100 })
    check('E1c live (b): (citedDocumentId, citedNodeId) NARROWS to the exact chunk — the chunk page is strictly smaller than the document-wide one and names the fact that cites it',
      e1cByChunkA?.status === 'answered' && e1cKeysOf(e1cByChunkA).includes(e1cKeyOne)
        && e1cByChunkB?.status === 'answered' && e1cKeysOf(e1cByChunkB).includes(e1cKeyTwo)
        && e1cByCited.total > e1cByChunkA.total && e1cByCited.total > e1cByChunkB.total,
      JSON.stringify({ chunkA: e1cKeysOf(e1cByChunkA), chunkB: e1cKeysOf(e1cByChunkB), documentWide: e1cByCited?.total ?? null, narrowed: [e1cByChunkA?.total ?? null, e1cByChunkB?.total ?? null] }).slice(0, 340))
    // (d) **THE DISCRIMINATION.** The same document, a different chunk: the second fact must be INVISIBLE to the first
    // chunk's filter and visible to its own. This is the row that would have passed vacuously before the write existed.
    check('E1c live (d): the DISCRIMINATION — a second fact citing a DIFFERENT chunk of the SAME document is NOT returned by the first chunk\'s filter (and each chunk answers only its own)',
      e1cByChunkA?.status === 'answered' && e1cByChunkB?.status === 'answered'
        && !e1cKeysOf(e1cByChunkA).includes(e1cKeyTwo) && !e1cKeysOf(e1cByChunkB).includes(e1cKeyOne)
        && e1cKeysOf(e1cByChunkB).join(',') === e1cKeyTwo,
      JSON.stringify({ chunkA: e1cKeysOf(e1cByChunkA), chunkB: e1cKeysOf(e1cByChunkB) }).slice(0, 300))
    // (c) THE HOME FILTER (the fact's OWN document, never a cited one).
    const e1cByHome = await engineCall('gnosis_fact_list', { wikiId: factHome, documentId: e1cEngineId, pageSize: 100 })
    check('E1c live (c): the HOME filter (documentId) SELECTS the facts whose own document it is',
      e1cByHome?.status === 'answered' && e1cKeysOf(e1cByHome).includes(e1cKeyOne)
        && e1cByHome.items.every((item) => item.documentId === e1cEngineId),
      JSON.stringify({ total: e1cByHome?.total ?? null, keys: e1cKeysOf(e1cByHome) }).slice(0, 300))
    // (e) ONE BY KEY, WITH ITS CITATIONS.
    const e1cGotOne = await engineCall('gnosis_fact_get', { wikiId: factHome, factKey: e1cKeyOne })
    check('E1c live (e): gnosis_fact_get {factKey} reads the created fact back WITH its citation pair',
      e1cGotOne?.status === 'answered' && e1cGotOne.value?.factKey === e1cKeyOne
        && e1cGotOne.value?.value === 'the first chunk carries this fact'
        && e1cGotOne.value?.citations?.length === 1
        && e1cGotOne.value.citations[0].documentId === e1cEngineId && e1cGotOne.value.citations[0].nodeId === e1cChunkA,
      JSON.stringify(e1cGotOne).slice(0, 340))
    // (f) THE DUPLICATE IS THE REGISTER'S `ConflictError` — 409, refused by name, carrying the engine's own message.
    const e1cDuplicate = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1cEngineId, factKey: e1cKeyOne, value: 'a second write of the same key',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA }],
    })
    check('E1c live (f): a duplicate fact_key refuses fact-conflict from the engine\'s own 409 conflict (carrying its message)',
      e1cDuplicate?.status === 'refused' && e1cDuplicate.reason === 'fact-conflict'
        && typeof e1cDuplicate.message === 'string' && e1cDuplicate.message !== '',
      JSON.stringify(e1cDuplicate).slice(0, 280))
    // THE REGISTER'S `ValidationError` IS ONE CODE FOR TWO SHAPES, and its MESSAGE names which: the citation leg is
    // `filter-invalid` (a citation that does not resolve is a reference problem), the create's own key/value leg is
    // `value-invalid`. Both carry the ENGINE's text verbatim.
    const e1cUnresolved = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1cEngineId, factKey: 'e1c-fact-unresolved', value: 'cites a chunk that is not a node',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA + '-no-such-chunk' }],
    })
    check('E1c live: a citation that does not RESOLVE refuses filter-invalid carrying the register\'s validation_error message',
      e1cUnresolved?.status === 'refused' && e1cUnresolved.reason === 'filter-invalid'
        && /citation does not resolve/.test(String(e1cUnresolved.message)),
      JSON.stringify(e1cUnresolved).slice(0, 280))
    const e1cBlankValue = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1cEngineId, factKey: '  ', value: '  ',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA }],
    })
    check('E1c live: a blank fact_key/value refuses value-invalid carrying the register\'s own "fact key and value must be non-empty"',
      e1cBlankValue?.status === 'refused' && e1cBlankValue.reason === 'value-invalid'
        && /fact key and value must be non-empty/.test(String(e1cBlankValue.message)),
      JSON.stringify(e1cBlankValue).slice(0, 280))
    const e1cGhostWiki = await engineCall('gnosis_fact_create', {
      wikiId: 'no-such-wiki-e1c', documentId: e1cEngineId, factKey: 'e1c-fact-ghost-wiki', value: 'v',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA }],
    })
    check('E1c live: a ghost wikiId refuses wiki-unknown from the engine\'s own wiki_not_found 404 (never engine-too-old)',
      e1cGhostWiki?.status === 'refused' && e1cGhostWiki.reason === 'wiki-unknown'
        && typeof e1cGhostWiki.message === 'string' && e1cGhostWiki.message !== '',
      JSON.stringify(e1cGhostWiki).slice(0, 280))
    const e1cGhostHome = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: 'no-such-document-e1c', factKey: 'e1c-fact-ghost-home', value: 'v',
      citations: [{ documentId: e1cEngineId, nodeId: e1cChunkA }],
    })
    check('E1c live: a ghost home documentId refuses document-unknown from the engine\'s own document_not_found 404 (the write validates its home, so no fact lands invisible to the list join)',
      e1cGhostHome?.status === 'refused' && e1cGhostHome.reason === 'document-unknown'
        && typeof e1cGhostHome.message === 'string' && e1cGhostHome.message !== '',
      JSON.stringify(e1cGhostHome).slice(0, 280))
    // ---- E1b (`SPEC-impact-cascade` §4, closed): THE FACTS BASIS AGAINST A LIVE ENGINE -------------------------------
    // The goal's last unbuilt clause is *"flag what related documents/paragraphs/facts may need updating"*. E1a made facts
    // READABLE and E1c made them WRITABLE, so the basis can now be measured rather than parked: `rag_impact` asks the SAME
    // one request and `astrographer-gnosis` answers the EXTENDED reply (`facts:[…]`) from TWO of its own fact reads — one
    // reverse-filtered to the exact chunk (`citedDocumentId` + `citedNodeId`) and one home-filtered (`documentId`).
    //
    // **THE DISCRIMINATION IS THE WHOLE UNIT.** Two facts on the SAME document, each citing a DIFFERENT chunk: the ask for
    // `c1` must return the `c1` fact with `reason:'fact-citation'` and must NOT carry the `c2` fact. A presence-only row
    // would pass while both facts came back.
    //
    //    **THE HOME LEG, MEASURED HONESTLY** (E1b's record; ER2 supersedes its limit below): the engine DERIVES a fact's
    //    home node as `fact-<factKey>` when the create names none, and the home FILTER is on the home DOCUMENT — so with no
    //    home-node argument (the `13f9fda` engine) no fact could be homed AT a chunk, and `home:true` could only fire on a
    //    future engine or a consumer-minted fact. The row below measures that engine honestly (the home leg is ASKED, and
    //    every fact homed in the queried document carries `home:false`); **ER-02's W1 made the home node settable and ER2's
    //    block further down makes `fact-home` LIVE** (a fact homed in `c2` implicates its document when `c2` changes).
    const e1bMade = await corpusCall('create_document', { title: 'E1b Fact Impact', folder: 'Guides' })
    const e1bCorpusId = e1bMade?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: e1bCorpusId, body: '# Theta\ntheta body\n\n## Theta Child\nchild body' })
    await sleep(1_000)
    let e1bEngineId = ''
    for (let attempt = 0; attempt < 12 && e1bEngineId === ''; attempt += 1) {
      await syncNow()
      e1bEngineId = await engineDocByTitle('E1b Fact Impact')
      if (e1bEngineId === '') await sleep(400)
    }
    const e1bChunkA = e1bCorpusId + '/c1'
    const e1bChunkB = e1bCorpusId + '/c2'
    const e1bLedger = ((await corpusCall('rag_get_document', { documentId: e1bCorpusId }))?.document?.chunks ?? [])
      .filter((chunk) => typeof chunk.hash === 'string' && chunk.hash !== '').map((chunk) => chunk.chunkId)
    check('E1b live: the two-chunk fixture is mirrored, so the facts below cite REAL engine chunks (<doc>/c1 and <doc>/c2)',
      e1bCorpusId !== '' && e1bEngineId !== '' && e1bLedger.join(',') === e1bChunkA + ',' + e1bChunkB,
      JSON.stringify({ corpusId: e1bCorpusId, engineId: e1bEngineId, ledger: e1bLedger }).slice(0, 300))
    const e1bKeyA = 'e1b-fact-c1-only'
    const e1bKeyB = 'e1b-fact-c2-only'
    const e1bMadeA = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1bEngineId, factKey: e1bKeyA, value: 'grounded in the FIRST chunk',
      citations: [{ documentId: e1bEngineId, nodeId: e1bChunkA }],
    })
    const e1bMadeB = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1bEngineId, factKey: e1bKeyB, value: 'grounded in the SECOND chunk',
      citations: [{ documentId: e1bEngineId, nodeId: e1bChunkB }],
    })
    const e1bFactItem = (answer, documentId) => (Array.isArray(answer?.items) ? answer.items : []).find((item) => item?.documentId === documentId)
    const e1bFactKeys = (item) => (Array.isArray(item?.facts) ? item.facts : []).map((row) => row?.factKey).sort()
    check('E1b live: both facts are CREATED on the engine (a fact citing each chunk of the same document)',
      e1bMadeA?.status === 'created' && e1bMadeB?.status === 'created',
      JSON.stringify({ a: e1bMadeA?.status ?? e1bMadeA, b: e1bMadeB?.status ?? e1bMadeB }).slice(0, 300))
    // THE ASK: `basis:['facts']` ALONE, at the exact chunk `c1`. One request, one engine-side pair of fact reads.
    const e1bMark = await c3Mark()
    const e1bC1 = await corpusCall('rag_impact', { documentId: e1bCorpusId, nodeId: e1bChunkA, basis: ['facts'] })
    const e1bC1Requests = await c3AskRows(e1bMark)
    const e1bRootItem = e1bFactItem(e1bC1, e1bCorpusId)
    check('E1b live (the discrimination): a fact citing c1 is returned for c1 with reason fact-citation, and the fact citing c2 is NOT returned',
      e1bC1?.status === 'answered' && e1bC1?.engineState === 'ok'
        && e1bRootItem?.reason === 'fact-citation' && e1bRootItem?.basis === 'fact'
        && e1bFactKeys(e1bRootItem).includes(e1bKeyA) && !e1bFactKeys(e1bRootItem).includes(e1bKeyB)
        && e1bC1?.counts?.factCitation === 1 && e1bC1?.counts?.factHome === 0,
      JSON.stringify({ status: e1bC1?.status, engineState: e1bC1?.engineState, reason: e1bRootItem?.reason, facts: e1bFactKeys(e1bRootItem), counts: e1bC1?.counts, requests: e1bC1Requests.length }).slice(0, 400))
    const e1bC2Mark = await c3Mark()
    const e1bC2 = await corpusCall('rag_impact', { documentId: e1bCorpusId, nodeId: e1bChunkB, basis: ['facts'] })
    const e1bC2Item = e1bFactItem(e1bC2, e1bCorpusId)
    check('E1b live (the other half): the c2 ask returns the c2 fact and NOT the c1 one (each chunk answers only its own)',
      e1bC2?.engineState === 'ok'
        && e1bFactKeys(e1bC2Item).join(',') === e1bKeyB && !e1bFactKeys(e1bC2Item).includes(e1bKeyA)
        && (await c3AskRows(e1bC2Mark)).length === 1,
      JSON.stringify({ engineState: e1bC2?.engineState, facts: e1bFactKeys(e1bC2Item) }).slice(0, 320))
    // THE HOME LEG, MEASURED HONESTLY: it is asked (the answer's cache is a MISS, so the reply was built), and it does NOT
    // over-report — the facts above are homed in this document but at `fact-<key>`, never at the chunk.
    check('E1b live: the home leg is asked and does not OVER-report — every fact row carries home:false (the engine derives a fact home as fact-<key>, never a chunk)',
      (e1bRootItem?.facts ?? []).length > 0 && (e1bRootItem?.facts ?? []).every((row) => row?.home === false && typeof row?.nodeId === 'string' && row.nodeId.indexOf('fact-') === 0),
      JSON.stringify(e1bRootItem?.facts ?? null).slice(0, 340))
    // THE MERGED DEFAULT: all three bases, ONE item per document, `bases` unioned and the ruled precedence (a link word wins
    // over a fact word on the same document), and the engine state on the answer.
    const e1bMergedMark = await c3Mark()
    const e1bMerged = await corpusCall('rag_impact', { documentId: e1bCorpusId, nodeId: e1bChunkA })
    const e1bMergedIds = (Array.isArray(e1bMerged?.items) ? e1bMerged.items : []).map((item) => item?.documentId)
    check('E1b live: the DEFAULT basis is all three and the merged answer keeps ONE item per document with `bases` unioned',
      (e1bMerged?.basis ?? []).join(',') === 'links,chunks,facts'
        && e1bMerged?.engineState === 'ok'
        && new Set(e1bMergedIds).size === e1bMergedIds.length
        && Array.isArray(e1bFactItem(e1bMerged, e1bCorpusId)?.bases)
        && e1bFactItem(e1bMerged, e1bCorpusId).bases.indexOf('fact') >= 0
        && typeof e1bMerged?.counts?.factCitation === 'number',
      JSON.stringify({ basis: e1bMerged?.basis, ids: e1bMergedIds, root: e1bFactItem(e1bMerged, e1bCorpusId) ?? null, counts: e1bMerged?.counts }).slice(0, 400))
    // THE CACHE, AND THE FACT-CREATE MISS (the contract's cache rule): a repeated call is a HIT with NO second request — and
    // a fact CREATE moves the reply's watermark (the fact page's commit sequence rides it), so the NEXT call MISSES. That is
    // how a new fact becomes visible without a corpus edit.
    const e1bRepeatMark = await c3Mark()
    const e1bRepeat = await corpusCall('rag_impact', { documentId: e1bCorpusId, nodeId: e1bChunkA })
    const e1bRepeatRequests = await c3AskRows(e1bRepeatMark)
    const e1bThird = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: e1bEngineId, factKey: 'e1b-fact-c1-extra', value: 'a second fact on the FIRST chunk',
      citations: [{ documentId: e1bEngineId, nodeId: e1bChunkA }],
    })
    const e1bAfterCreate = await corpusCall('rag_impact', { documentId: e1bCorpusId, nodeId: e1bChunkA, basis: ['facts'] })
    const e1bAfterItem = e1bFactItem(e1bAfterCreate, e1bCorpusId)
    check('E1b live (the cache rule): a repeated call is cache:hit with NO second request, and a FACT CREATE (the peer\'s quiet gnosis-changed {op:createFact}) drops the cached replies so the next call MISSES and sees the new fact',
      e1bRepeat?.cache === 'hit' && e1bRepeatRequests.length === 0
        && e1bThird?.status === 'created'
        && e1bAfterCreate?.cache === 'miss'
        && e1bFactKeys(e1bAfterItem).includes('e1b-fact-c1-extra') && e1bFactKeys(e1bAfterItem).includes(e1bKeyA)
        && !e1bFactKeys(e1bAfterItem).includes(e1bKeyB),
      JSON.stringify({ repeat: e1bRepeat?.cache, repeatRequests: e1bRepeatRequests.length, created: e1bThird?.status ?? e1bThird, after: e1bAfterCreate?.cache, facts: e1bFactKeys(e1bAfterItem) }).slice(0, 400))
    // CLEANUP, AND NOW A REAL SEQUENCE: a committed fact's HOME keeps its document `DocumentInUse` (ER-02's decision 4, the
    // home-document gate), so the facts are RETIRED FIRST and the document delete follows. `gnosis_fact_delete` is the
    // mitigation the register's P-SM-4 text names, and ER2's block below proves the same sequence as a row.
    for (const goneKey of ['e1b-fact-c1-extra', e1bKeyB, e1bKeyA]) {
      if (e1bEngineId !== '') await engineCall('gnosis_fact_delete', { wikiId: factHome, factKey: goneKey })
    }
    if (e1bEngineId !== '') await engineCall('gnosis_document_delete', { documentId: e1bEngineId })
    if (e1bCorpusId !== '') await corpusCall('delete_document', { documentId: e1bCorpusId })

    // ---- ER2 (`engine-requests/ER-02-fact-home-and-update.md`, CONSUMED — engine `origin/main` `ed6362b`, PR #11) --------
    // THE LIFECYCLE, END TO END, AGAINST A READY ENGINE. ER-01 made facts READABLE (E1a) and ER-01W made them WRITABLE
    // (E1c), but a consumer could MINT a fact and never repair or retire one — and a fact's home was the derived
    // `fact-<key>`, so the word `fact-home` had no live arm. ER-02 serves the two missing routes and makes the home node
    // settable (`createFact`'s optional `nodeId`, which must resolve INSIDE the home document), so this block measures, in
    // order:
    //   (a) the fact CREATE with the HOME NODE set (`nodeId`) — the answer names the chunk, not a derived id;
    //   (b) the home-document GATE — a `nodeId` of ANOTHER document is the citation-miss `validation_error` and nothing is
    //       written (the register's "fact home node does not resolve in the home document");
    //   (c) the create's `commitToken` is the update's precondition, and **the RE-POINT MOVES THE IMPACT** — the fact is
    //       grounded in `c1`, the citation array is REPLACED with `c2`, and from then on `c1` no longer answers it while
    //       `c2` does. That discrimination was unreachable until the update route existed;
    //   (d) an omitted `citations` member KEEPS the stored array (the module fills it from one read: the engine's update
    //       replaces both members, so "leave it alone" has to be said by reading), and `gnosis_fact_get` reads the new value
    //       back with the citations preserved;
    //   (e) a STALE precondition (the create's token, spent by the update) is refused `fact-stale` and **writes nothing** —
    //       re-read to prove it;
    //   (f) the DELETE answers the **retired** FactView, the fact reads `fact-unknown` afterwards, the impact no longer
    //       implicates it, and a document whose only remaining blocker is a fact HOMED in it becomes deletable — decision 4's
    //       option A, live (`P-SM-4` amended to "cites **or homes**", with this delete as the mitigation);
    //   (g) **`fact-home` IS LIVE**: a fact homed at `c2` implicates its document when `c2` changes, with `home:true` on the
    //       row and `facts.factHome` in the counts — the reason word E1b could only pin against a scripted reply.
    // **THE KIND SET GREW 20 → 21**: the delete writes a `delete_fact` `:Change` row (the closed set's first growth), which
    // is why the delete carries its own `commitToken`. And a deleted fact's REFERENCES read `BROKEN` (decision 2): the
    // engine marks them, it does not cascade and does not refuse the delete.
    const er2Made = await corpusCall('create_document', { title: 'ER2 Lifecycle Doc', folder: 'Guides' })
    const er2CorpusId = er2Made?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: er2CorpusId, body: '# Iota\niota body\n\n## Iota Child\nchild body' })
    await sleep(1_000)
    let er2EngineId = ''
    for (let attempt = 0; attempt < 12 && er2EngineId === ''; attempt += 1) {
      await syncNow()
      er2EngineId = await engineDocByTitle('ER2 Lifecycle Doc')
      if (er2EngineId === '') await sleep(400)
    }
    const er2ChunkA = er2CorpusId + '/c1'
    const er2ChunkB = er2CorpusId + '/c2'
    const er2Ledger = ((await corpusCall('rag_get_document', { documentId: er2CorpusId }))?.document?.chunks ?? [])
      .filter((chunk) => typeof chunk.hash === 'string' && chunk.hash !== '').map((chunk) => chunk.chunkId)
    const er2Nodes = (await docNodesOf(er2EngineId)).filter((node) => /\/c[1-9][0-9]*$/.test(String(node.nodeId)))
    check('ER2 live: the two-chunk fixture is mirrored (so the home node and both citations are REAL engine chunks)',
      er2CorpusId !== '' && er2EngineId !== '' && er2Ledger.join(',') === er2ChunkA + ',' + er2ChunkB
        && er2Nodes.length === 2 && er2Nodes.some((node) => node.nodeId === er2ChunkA) && er2Nodes.some((node) => node.nodeId === er2ChunkB),
      JSON.stringify({ corpusId: er2CorpusId, engineId: er2EngineId, ledger: er2Ledger, nodes: er2Nodes.map((node) => node.nodeId) }).slice(0, 320))
    // (a) THE CREATE WITH A SETTABLE HOME — `nodeId` is the engine's own argument name and it is FORWARDED now.
    const er2KeyMover = 'er2-fact-mover'
    const er2KeyHomed = 'er2-fact-homed'
    const er2MadeMover = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: er2EngineId, factKey: er2KeyMover, value: 'grounded in the FIRST chunk',
      citations: [{ documentId: er2EngineId, nodeId: er2ChunkA }],
    })
    check('ER2 live (a): the fact create answers the E1 FactView and its decimal commitToken (the `:Change` row\'s own cursor, which the lifecycle uses as a precondition)',
      er2MadeMover?.status === 'created' && er2MadeMover.value?.factKey === er2KeyMover
        && er2MadeMover.value?.nodeId === 'fact-' + er2KeyMover
        && er2MadeMover.value?.citations?.[0]?.nodeId === er2ChunkA
        && /^[0-9]+$/.test(String(er2MadeMover.commitToken)),
      JSON.stringify(er2MadeMover).slice(0, 360))
    const er2MadeHomed = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: er2EngineId, nodeId: er2ChunkA, factKey: 'er2-fact-home-probe',
      value: 'this fact LIVES in the first chunk', citations: [{ documentId: er2EngineId, nodeId: er2ChunkA }],
    })
    check('ER2 live (a, the HOME NODE): `nodeId` is forwarded — the answer\'s nodeId is the CHUNK, not the derived fact-<key>',
      er2MadeHomed?.status === 'created' && er2MadeHomed.value?.nodeId === er2ChunkA
        && er2MadeHomed.value?.factKey === 'er2-fact-home-probe' && /^[0-9]+$/.test(String(er2MadeHomed.commitToken)),
      JSON.stringify(er2MadeHomed).slice(0, 340))
    // (b) THE HOME-DOCUMENT GATE: a node that does not resolve INSIDE `documentId` is the register's `validation_error`.
    const er2ForeignHome = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: er2EngineId, nodeId: homeHead, factKey: 'er2-fact-foreign-home',
      value: 'homed at a node of another document', citations: [{ documentId: er2EngineId, nodeId: er2ChunkA }],
    })
    const er2ForeignRead = await engineCall('gnosis_fact_get', { wikiId: factHome, factKey: 'er2-fact-foreign-home' })
    check('ER2 live (b): a nodeId outside the home document refuses filter-invalid carrying the register\'s own "fact home node does not resolve in the home document", and NOTHING is written',
      er2ForeignHome?.status === 'refused' && er2ForeignHome.reason === 'filter-invalid'
        && /fact home node does not resolve in the home document/.test(String(er2ForeignHome.message))
        && er2ForeignRead?.status === 'refused' && er2ForeignRead.reason === 'fact-unknown',
      JSON.stringify({ refusal: er2ForeignHome, readBack: er2ForeignRead?.reason ?? er2ForeignRead?.status ?? null }).slice(0, 400))
    // (g-1) `fact-home` LIVE, part one: a fact homed at `c1`, asked at `c1` — `home:true` and the home reason word.
    const er2HomeImpactA = await corpusCall('rag_impact', { documentId: er2CorpusId, nodeId: er2ChunkA, basis: ['facts'] })
    const er2HomeItemA = (Array.isArray(er2HomeImpactA?.items) ? er2HomeImpactA.items : []).find((item) => item?.documentId === er2CorpusId)
    const er2HomeKeysA = (Array.isArray(er2HomeItemA?.facts) ? er2HomeItemA.facts : []).map((row) => row?.factKey).sort()
    const er2HomeRowA = (Array.isArray(er2HomeItemA?.facts) ? er2HomeItemA.facts : []).find((row) => row?.factKey === 'er2-fact-home-probe')
    const er2MoverRowA = (Array.isArray(er2HomeItemA?.facts) ? er2HomeItemA.facts : []).find((row) => row?.factKey === er2KeyMover)
    check('ER2 live (g): a fact HOMED at c1 implicates its document with reason fact-home (the precedence word), home:true on its row and facts.factHome in the counts — while a fact merely CITING c1 rides the same item, its row marked citesChunk',
      er2HomeImpactA?.status === 'answered' && er2HomeImpactA?.engineState === 'ok'
        && er2HomeItemA?.reason === 'fact-home' && er2HomeItemA?.basis === 'fact'
        && er2HomeRowA?.home === true && er2HomeRowA?.nodeId === er2ChunkA && er2HomeRowA?.citesChunk === true
        && er2MoverRowA?.home === false && er2MoverRowA?.citesChunk === true
        && er2HomeImpactA?.counts?.factHome === 1 && er2HomeImpactA?.counts?.factCitation === 0,
      JSON.stringify({ status: er2HomeImpactA?.status, engineState: er2HomeImpactA?.engineState, reason: er2HomeItemA?.reason, counts: er2HomeImpactA?.counts, facts: er2HomeKeysA, row: er2HomeRowA ?? null }).slice(0, 440))
    // (c) THE MOVE. The mover's citations are REPLACED verbatim (not appended), under the create's own commitToken.
    const er2Repoint = await engineCall('gnosis_fact_update', {
      wikiId: factHome, factKey: er2KeyMover, value: 'grounded in the FIRST chunk',
      citations: [{ documentId: er2EngineId, nodeId: er2ChunkB }], precondition: er2MadeMover.commitToken,
    })
    check('ER2 live (c1): gnosis_fact_update REPLACES the citation array under the create\'s commitToken — it answers status:updated + the updated FactView + the update row\'s own commitToken',
      er2Repoint?.status === 'updated' && er2Repoint.value?.factKey === er2KeyMover
        && er2Repoint.value?.citations?.length === 1 && er2Repoint.value.citations[0].nodeId === er2ChunkB
        && er2Repoint.value?.nodeId === 'fact-' + er2KeyMover && er2Repoint.value?.value === 'grounded in the FIRST chunk'
        && /^[0-9]+$/.test(String(er2Repoint.commitToken))
        && String(er2Repoint.value?.updatedAt) >= String(er2MadeMover.value?.updatedAt),
      JSON.stringify(er2Repoint).slice(0, 420))
    const er2MoveA = await corpusCall('rag_impact', { documentId: er2CorpusId, nodeId: er2ChunkA, basis: ['facts'] })
    const er2MoveB = await corpusCall('rag_impact', { documentId: er2CorpusId, nodeId: er2ChunkB, basis: ['facts'] })
    const er2MoveKeysA = ((Array.isArray(er2MoveA?.items) ? er2MoveA.items : []).find((item) => item?.documentId === er2CorpusId)?.facts ?? []).map((row) => row?.factKey)
    const er2MoveKeysB = ((Array.isArray(er2MoveB?.items) ? er2MoveB.items : []).find((item) => item?.documentId === er2CorpusId)?.facts ?? []).map((row) => row?.factKey)
    check('ER2 live (c2, THE DISCRIMINATION): the RE-POINT MOVES the impact — c1 no longer answers the fact it used to cite, and c2 answers it (the row the update route exists to make reachable)',
      er2MoveA?.engineState === 'ok' && er2MoveB?.engineState === 'ok'
        && !er2MoveKeysA.includes(er2KeyMover) && er2MoveKeysA.includes('er2-fact-home-probe')
        && er2MoveKeysB.includes(er2KeyMover) && !er2MoveKeysB.includes('er2-fact-home-probe')
        && er2MoveA?.counts?.factCitation === 0 && er2MoveB?.counts?.factCitation === 1,
      JSON.stringify({ c1: er2MoveKeysA, c2: er2MoveKeysB, counts: { c1: er2MoveA?.counts, c2: er2MoveB?.counts } }).slice(0, 400))
    // (d) AN OMITTED member is "leave it alone": the module fills it from ONE read, because the engine's update replaces
    // both `value` and `citations`. The value moves; the citations stay at `c2`.
    const er2ValueUpdate = await engineCall('gnosis_fact_update', {
      wikiId: factHome, factKey: er2KeyMover, value: 'RE-STATED: the second chunk grounds it', precondition: er2Repoint.commitToken,
    })
    const er2ReadBack = await engineCall('gnosis_fact_get', { wikiId: factHome, factKey: er2KeyMover })
    check('ER2 live (d): a value-only update keeps the stored citations (one read fills the omitted member) and gnosis_fact_get reads the new value with updatedAt non-decreasing',
      er2ValueUpdate?.status === 'updated'
        && er2ValueUpdate.value?.value === 'RE-STATED: the second chunk grounds it'
        && er2ValueUpdate.value?.citations?.length === 1 && er2ValueUpdate.value.citations[0].nodeId === er2ChunkB
        && er2ReadBack?.status === 'answered' && er2ReadBack.value?.value === 'RE-STATED: the second chunk grounds it'
        && er2ReadBack.value?.citations?.[0]?.nodeId === er2ChunkB
        && String(er2ReadBack.value?.updatedAt) >= String(er2MadeMover.value?.updatedAt),
      JSON.stringify({ update: er2ValueUpdate, read: er2ReadBack }).slice(0, 460))
    // (e) THE STALE PRECONDITION — the create's token, spent by the re-point. 409 `conflict`, and NOTHING is written. Its
    // MESSAGE is the register's ONE conflict text, shared with the create route's duplicate-key 409 (measured: the two
    // strings are equal below) — the routes are told apart by WHICH route answered, and the engine's own envelope names it
    // (`payload.method` = `updateFact`/`deleteFact` vs `createFact`), never by the message.
    const er2Stale = await engineCall('gnosis_fact_update', {
      wikiId: factHome, factKey: er2KeyMover, value: 'a stale writer must not land this', precondition: er2MadeMover.commitToken,
    })
    const er2StaleRead = await engineCall('gnosis_fact_get', { wikiId: factHome, factKey: er2KeyMover })
    check('ER2 live (e): a STALE precondition refuses fact-stale carrying the engine\'s 409 message, and WRITES NOTHING (the re-read still answers the previous value)',
      er2Stale?.status === 'refused' && er2Stale.reason === 'fact-stale'
        && typeof er2Stale.message === 'string' && er2Stale.message !== ''
        && er2StaleRead?.status === 'answered' && er2StaleRead.value?.value === 'RE-STATED: the second chunk grounds it'
        && er2Stale.message === e1cDuplicate?.message,
      JSON.stringify({ stale: er2Stale, readBack: er2StaleRead?.value?.value ?? null, sharedWithDuplicate: er2Stale?.message === e1cDuplicate?.message }).slice(0, 460))
    // (f) THE DELETE — the retired FactView, the key gone, the impact clear.
    const er2Deleted = await engineCall('gnosis_fact_delete', {
      wikiId: factHome, factKey: er2KeyMover, precondition: er2ValueUpdate.commitToken,
    })
    const er2DeletedRead = await engineCall('gnosis_fact_get', { wikiId: factHome, factKey: er2KeyMover })
    const er2AfterDelete = await corpusCall('rag_impact', { documentId: er2CorpusId, nodeId: er2ChunkB, basis: ['facts'] })
    const er2AfterKeys = ((Array.isArray(er2AfterDelete?.items) ? er2AfterDelete.items : []).find((item) => item?.documentId === er2CorpusId)?.facts ?? []).map((row) => row?.factKey)
    check('ER2 live (f1): gnosis_fact_delete answers the RETIRED FactView (the last projection: its value and citations) plus the delete row\'s commitToken (the `delete_fact` kind — the closed set\'s 20 → 21 growth)',
      er2Deleted?.status === 'deleted' && er2Deleted.value?.factKey === er2KeyMover
        && er2Deleted.value?.value === 'RE-STATED: the second chunk grounds it'
        && er2Deleted.value?.citations?.[0]?.nodeId === er2ChunkB
        && er2Deleted.value?.nodeId === 'fact-' + er2KeyMover
        && /^[0-9]+$/.test(String(er2Deleted.commitToken)),
      JSON.stringify(er2Deleted).slice(0, 420))
    check('ER2 live (f2): the deleted fact reads fact-unknown and the impact no longer implicates it (`externalPending` can now reach zero)',
      er2DeletedRead?.status === 'refused' && er2DeletedRead.reason === 'fact-unknown'
        && er2AfterDelete?.engineState === 'ok' && !er2AfterKeys.includes(er2KeyMover),
      JSON.stringify({ read: er2DeletedRead?.reason ?? null, facts: er2AfterKeys, engineState: er2AfterDelete?.engineState ?? null }).slice(0, 340))
    // (f3) THE HOME-DOCUMENT GATE, LIVE (decision 4's option A): the homed probe cites a node of ANOTHER document, so the
    // only thing that can refuse this document's delete is its HOME. Retire the fact and the delete proceeds.
    const er2Blocked = await engineCall('gnosis_document_delete', { documentId: er2EngineId })
    const er2HomedDelete = await engineCall('gnosis_fact_delete', { wikiId: factHome, factKey: 'er2-fact-home-probe', precondition: er2MadeHomed.commitToken })
    const er2Freed = await engineCall('gnosis_document_delete', { documentId: er2EngineId })
    check('ER2 live (f3): a fact HOMED in the document blocks its delete (P-SM-4 amended to "cites or homes"), and the fact delete is the mitigation — after it the document delete answers',
      er2HomedDelete?.status === 'deleted' && er2Blocked?.status === 'refused'
        && er2Freed?.status === 'answered' && er2Freed.value?.deleted === er2EngineId,
      JSON.stringify({ blocked: er2Blocked?.status ?? null, retired: er2HomedDelete?.status ?? er2HomedDelete?.reason ?? null, freed: er2Freed?.status ?? null, deleted: er2Freed?.value?.deleted ?? null }).slice(0, 340))
    if (er2CorpusId !== '') await corpusCall('delete_document', { documentId: er2CorpusId })
    console.log(`[verify-gnosis] ER2: the lifecycle is live — the home node is SETTABLE (${er2ChunkA} answered as the fact's nodeId), the re-point MOVED the impact c1 → c2, a stale precondition wrote nothing, the delete retired the fact and freed its document, and fact-home fired by name`)
    // ---- THE BRIDGE'S ALLOWLIST, MEASURED AT THE HOST ITSELF ------------------------------------------------------------
    // The two new paths are matched EXACTLY (`/graph/facts/<one path segment>/{update,delete}`), because a bare `/graph/facts`
    // PREFIX would over-admit: the engine serves `/graph/facts/merge` (a different contract row nothing here consumes) and
    // any deeper path a prefix would wave through. The rows below ask the bridge directly, so the answer is the HOST's —
    // never the module's reading of the engine's.
    const bridgeProbe = async (path, body) => {
      try {
        const answer = await fetch('http://127.0.0.1:3788' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body })
        return { status: answer.status, text: await answer.text() }
      } catch (error) { return { status: 0, text: String(error?.message ?? error) } }
    }
    const bridgeUpdateBody = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'updateFact', args: { caller: 'astrographer', wikiId: factHome, authorship: { source: 'Agent', authority: 'Agent' }, value: 'v', citations: [{ documentId: homeEngineId, nodeId: homeHead }] } } })
    const bridgeDeleteBody = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'deleteFact', args: { caller: 'astrographer', wikiId: factHome } } })
    const bridgeUpdate = await bridgeProbe('/graph/facts/er2-bridge-probe/update', bridgeUpdateBody)
    const bridgeDelete = await bridgeProbe('/graph/facts/er2-bridge-probe/delete', bridgeDeleteBody)
    check('ER2 live (bridge): the bridge FORWARDS /graph/facts/:key/update and /graph/facts/:key/delete — the engine\'s own fact_not_found 404 comes back (a forwarded path, not a host refusal)',
      bridgeUpdate.status === 404 && /fact_not_found/.test(bridgeUpdate.text)
        && bridgeDelete.status === 404 && /fact_not_found/.test(bridgeDelete.text),
      JSON.stringify({ update: { status: bridgeUpdate.status, body: bridgeUpdate.text.slice(0, 120) }, delete: { status: bridgeDelete.status, body: bridgeDelete.text.slice(0, 120) } }).slice(0, 420))
    const bridgeMerge = await bridgeProbe('/graph/facts/merge', '{}')
    const bridgeDeeper = await bridgeProbe('/graph/facts/er2-bridge-probe/update/extra', bridgeUpdateBody)
    check('ER2 live (bridge, EXACTNESS): /graph/facts/merge and a deeper /update/extra are REFUSED by the host (bridge_path_refused) — the new arms are exact, not a `/graph/facts` prefix',
      bridgeMerge.status === 404 && /bridge_path_refused/.test(bridgeMerge.text)
        && bridgeDeeper.status === 404 && /bridge_path_refused/.test(bridgeDeeper.text),
      JSON.stringify({ merge: { status: bridgeMerge.status, body: bridgeMerge.text.slice(0, 140) }, deeper: { status: bridgeDeeper.status, body: bridgeDeeper.text.slice(0, 140) } }).slice(0, 460))

    // ---- THE BATCH ROUTE, MEASURED AT THE HOST ITSELF (`SPEC-batched-commit` §1.1, unit `batch-preview-1`, S4) ------------
    // The bridge is still alive here (the discrimination stub below takes port 3788), so these rows read the HOST's answer to
    // `POST /batch` and nothing of the module's reading. Two claims, in the only order that can fail honestly:
    //   · POSITIVE — `/batch` is FORWARDED, so the answer is the ENGINE's own F2 envelope (`schemaVersion`/`idFormat`/
    //     `payload{valid, results}`). An empty preview is the wire's pinned no-op (§9: `results: []`, `valid: true`), which
    //     makes this row cost nothing and write nothing;
    //   · NEGATIVE — the arm is EXACT. `/batch/`, `/batches` and `/batch?probe=1` are the three shapes a PREFIX would
    //     over-admit, and each must still answer the host's `bridge_path_refused`, never the engine.
    const batchBody = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { operations: [], atomic: true, dryRun: true } })
    const bridgeBatch = await bridgeProbe('/batch', batchBody)
    let bridgeBatchEnvelope = null
    try { bridgeBatchEnvelope = JSON.parse(bridgeBatch.text) } catch { bridgeBatchEnvelope = null }
    check('batch-preview-1 live (bridge, POSITIVE): POST /batch reaches the ENGINE — the answer is the F2 envelope with `payload{valid:true, results:[]}` (the wire\'s empty preview), never a host refusal',
      bridgeBatch.status === 200 && bridgeBatchEnvelope?.schemaVersion === 1 && bridgeBatchEnvelope?.idFormat === 'opaque-string-v1'
        && bridgeBatchEnvelope?.payload?.valid === true && Array.isArray(bridgeBatchEnvelope?.payload?.results)
        && bridgeBatchEnvelope.payload.results.length === 0 && !/bridge_path_refused/.test(bridgeBatch.text),
      JSON.stringify({ status: bridgeBatch.status, body: bridgeBatch.text.slice(0, 200) }).slice(0, 420))
    const bridgeBatchSlash = await bridgeProbe('/batch/', batchBody)
    const bridgeBatches = await bridgeProbe('/batches', batchBody)
    const bridgeBatchQuery = await bridgeProbe('/batch?probe=1', batchBody)
    check('batch-preview-1 live (bridge, EXACTNESS): /batch/, /batches and /batch?probe=1 are REFUSED by the host (bridge_path_refused) — the `/batch` arm is an exact match, not a prefix',
      [bridgeBatchSlash, bridgeBatches, bridgeBatchQuery].every((row) => row.status === 404 && /bridge_path_refused/.test(row.text))
        && [bridgeBatchSlash, bridgeBatches, bridgeBatchQuery].every((row) => !/opaque-string-v1/.test(row.text)),
      JSON.stringify({ slash: { status: bridgeBatchSlash.status, body: bridgeBatchSlash.text.slice(0, 100) }, batches: { status: bridgeBatches.status, body: bridgeBatches.text.slice(0, 100) }, query: { status: bridgeBatchQuery.status, body: bridgeBatchQuery.text.slice(0, 100) } }).slice(0, 460))
    // **THE PREVIEW-ONLY GUARD AT THE TRANSPORT (adversarial finding): a loopback client can bypass the module entirely, and the
    // wire's `dryRun` DEFAULT is a COMMIT whose `approveFact` op writes an attestation nothing can revoke.** While §4.4's
    // authority is undecided the host refuses a `/batch` body that is not a preview, so the deferred op is unreachable BELOW the
    // module too. Three shapes: the wire's commit (an explicit `false`), the wire's default (no `dryRun` at all), and a GET.
    const commitBody = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { operations: [{ method: 'approveFact', args: { wikiId: factHome, factKey: 'never', reason: 'a loopback client', caller: 'operator:alice', authorship: { source: 'Human', authority: 'HumanSenior' } } }], dryRun: false } })
    const defaultBody = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { operations: [{ method: 'createDocument', args: { wikiId: factHome, body: { title: 'never lands' } } }] } })
    const bridgeCommit = await bridgeProbe('/batch', commitBody)
    const bridgeDefault = await bridgeProbe('/batch', defaultBody)
    const bridgeGet = await (async () => {
      try { const answer = await fetch('http://127.0.0.1:3788/batch'); return { status: answer.status, text: await answer.text() } } catch (error) { return { status: 0, text: String(error?.message ?? error) } }
    })()
    check('batch-preview-1 live (bridge, PREVIEW-ONLY): an explicit `dryRun:false` and an ABSENT `dryRun` (the wire\'s default is a COMMIT) are both REFUSED by the host as `bridge_commit_refused` — the sentence NAMES the opt-in env — and a GET as `bridge_method_refused`',
      bridgeCommit.status === 403 && /bridge_commit_refused/.test(bridgeCommit.text) && !/opaque-string-v1/.test(bridgeCommit.text)
        && /PROVIDENT_ALLOW_BATCH_COMMIT/.test(bridgeCommit.text)
        && bridgeDefault.status === 403 && /bridge_commit_refused/.test(bridgeDefault.text)
        && bridgeGet.status === 405 && /bridge_method_refused/.test(bridgeGet.text),
      JSON.stringify({ commit: { status: bridgeCommit.status, body: bridgeCommit.text.slice(0, 160) }, absent: { status: bridgeDefault.status, body: bridgeDefault.text.slice(0, 120) }, get: { status: bridgeGet.status, body: bridgeGet.text.slice(0, 120) } }).slice(0, 560))
    // **THE COMMIT ARM IS DELIBERATE AND OFF BY DEFAULT — AND ITS OPT-IN IS MEASURED HERE, AT A SECOND REAL BRIDGE.** The
    // row above proves the DEFAULT deployment refuses; this one proves the opt-in actually admits, end to end, so the
    // admission is a live fact and not a predicate nobody ever ran. The proxy spawned below is the same script with ONE env
    // value set (`PROVIDENT_ALLOW_BATCH_COMMIT=1`); its body is the wire's pinned EMPTY commit (`operations: []`, guide §9:
    // "nothing was asked"), so it writes nothing and costs nothing. The answer must be the ENGINE's COMMIT envelope —
    // `{results, commitTokens, cursor}`, which a preview never carries — never a host refusal.
    const optedBridge = spawn(process.execPath, [bridgeScript, '--port=3790', '--engine-port=3791', '--stub-port=11436'], { cwd: ROOT, stdio: 'ignore', env: { ...process.env, PROVIDENT_ALLOW_BATCH_COMMIT: '1' } })
    let optedReady = false
    for (let attempt = 0; attempt < 160 && !optedReady; attempt += 1) {
      try { const answer = await fetch('http://127.0.0.1:3790/bridge/health'); optedReady = answer.ok } catch { /* not bound yet */ }
      if (!optedReady) await sleep(250)
    }
    const optedCommit = await (async () => {
      if (!optedReady) return { status: 0, text: 'the opt-in bridge never bound' }
      try {
        const emptyCommit = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { operations: [], atomic: true, dryRun: false } })
        const answer = await fetch('http://127.0.0.1:3790/batch', { method: 'POST', headers: { 'content-type': 'application/json' }, body: emptyCommit })
        return { status: answer.status, text: await answer.text() }
      } catch (error) { return { status: 0, text: String(error?.message ?? error) } }
    })()
    // THE OPT-IN DOES NOT ADMIT THE WIRE'S SILENT DEFAULT: a body with no `dryRun` at all is still refused, on the SAME
    // opted-in deployment — the arm admits an EXPLICIT commit, never an omission (the wire defaults omission to `false`).
    const optedAbsent = await (async () => {
      if (!optedReady) return { status: 0, text: 'the opt-in bridge never bound' }
      try {
        const absentBody = JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { operations: [], atomic: true } })
        const answer = await fetch('http://127.0.0.1:3790/batch', { method: 'POST', headers: { 'content-type': 'application/json' }, body: absentBody })
        return { status: answer.status, text: await answer.text() }
      } catch (error) { return { status: 0, text: String(error?.message ?? error) } }
    })()
    try { optedBridge.kill('SIGTERM') } catch { /* gone */ }
    let optedEnvelope = null
    try { optedEnvelope = JSON.parse(optedCommit.text) } catch { optedEnvelope = null }
    // MEASURED, not assumed: the wire's COMMIT body carries `valid` BESIDE the receipt (`{results, commitTokens, cursor, valid}`,
    // batch.rs:608-629) — the first run of this row asserted the opposite and the ENGINE corrected it. What a PREVIEW cannot
    // carry is the RECEIPT: `commitTokens` and `cursor` are the members that tell the two apart.
    check('batch-commit-1 live (bridge, OPT-IN POSITIVE): with `PROVIDENT_ALLOW_BATCH_COMMIT=1` a POST carrying an EXPLICIT `payload.dryRun:false` IS FORWARDED — the answer is the ENGINE\'s COMMIT envelope (`{results, commitTokens, cursor, valid}`, the receipt a preview never carries), not a host refusal — while the SAME deployment still refuses a body that omits the flag',
      optedReady && optedCommit.status === 200
        && optedEnvelope?.payload?.valid === true
        && Array.isArray(optedEnvelope?.payload?.results) && optedEnvelope.payload.results.length === 0
        && Array.isArray(optedEnvelope?.payload?.commitTokens) && typeof optedEnvelope?.payload?.cursor === 'string'
        && !/bridge_commit_refused/.test(optedCommit.text)
        && optedAbsent.status === 403 && /bridge_commit_refused/.test(optedAbsent.text),
      JSON.stringify({ ready: optedReady, commit: { status: optedCommit.status, body: optedCommit.text.slice(0, 220) }, absent: { status: optedAbsent.status, body: optedAbsent.text.slice(0, 120) } }).slice(0, 520))

    // ---- THE COMMIT ARM, COMPOSED END TO END: app → corpus → gnosis → bridge → engine (`SPEC-batched-commit` §13) --------
    // THE LAYER (RCA-12): ASSEMBLED + LIVE. The envelope rows prove each half's mapping; this row proves the JOIN — the corpus's
    // `cascade_commit`, over the module's bus ask, through the module's service declaration, at a REAL bridge, with a REAL engine
    // behind it. Two deployments are measured, in the only order that can fail honestly:
    //   · DEFAULT (this bridge, no opt-in): the commit is REFUSED AT THE HOST (`bridge_commit_refused`) — and the row that matters
    //     is what the CORPUS records: `cascade-failed`, the engine's reason CARRIED, the corpus restored, the bundle open with the
    //     intent DROPPED, so the operator may try again once the deployment is fixed (an act that never reached the engine must
    //     not retire a bundle);
    //   · OPTED IN (below, at a second bridge on the same ports): the SAME press commits, the receipt lands, and the ENGINE holds
    //     the text the corpus wrote.
    const c6Root = await corpusCall('create_document', { title: 'C6 Commit Root', folder: 'Guides' })
    const c6RootId = c6Root?.document?.id ?? ''
    const c6Leaf = await corpusCall('create_document', { title: 'C6 Commit Leaf', folder: 'Guides' })
    const c6LeafId = c6Leaf?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c6RootId, body: '# C6 root\nc6 root body' })
    await corpusCall('edit_set_content', { documentId: c6LeafId, body: '# C6 leaf\nc6 leaf body' })
    await corpusCall('set_doc_links', { documentId: c6RootId, links: [c6LeafId] })
    const c6DefaultBundleAnswer = await corpusCall('cascade_create', { documentId: c6RootId })
    const c6DefaultBundle = c6DefaultBundleAnswer?.cascade ?? c6DefaultBundleAnswer?.bundle ?? {}
    const c6DefaultItems = (Array.isArray(c6DefaultBundle?.items) ? c6DefaultBundle.items : []).map((row) => row?.documentId)
    const c6DefaultCommit = await corpusCall('cascade_commit', { cascadeId: c6DefaultBundle?.id, writes: [{ documentId: c6LeafId, body: '# C6 leaf\nthis commit cannot land on a default deployment' }] })
    const c6DefaultAfter = await corpusCall('cascade_get', { cascadeId: c6DefaultBundle?.id })
    const c6DefaultLeafBody = (await corpusCall('rag_get_document', { documentId: c6LeafId }))?.document?.body
    check('batch-commit live (DEFAULT deployment, COMPOSED): the whole chain — cascade_commit → bus ask → the module → the bridge — is refused at the HOST, and the corpus names it (`cascade-failed`, `engineReason:\'engine-unavailable\'`), restores the leaf, and DROPS the intent so the bundle is not retired by a transport that never reached the engine',
      c6RootId !== '' && c6LeafId !== '' && c6DefaultItems.indexOf(c6LeafId) >= 0
        && c6DefaultCommit?.status === 'refused' && c6DefaultCommit?.reason === 'cascade-failed'
        && c6DefaultCommit?.engineReason === 'engine-unavailable'
        && /bridge_commit_refused|transport host/i.test(String(c6DefaultCommit?.message))
        && c6DefaultCommit?.restored === true
        && c6DefaultLeafBody === '# C6 leaf\nc6 leaf body'
        && c6DefaultAfter?.cascade?.state === 'open' && c6DefaultAfter?.cascade?.commitIntent === null
        && c6DefaultAfter?.cascade?.engineReceipt === undefined,
      JSON.stringify({ items: c6DefaultItems, answer: c6DefaultCommit, record: { state: c6DefaultAfter?.cascade?.state ?? null, intent: c6DefaultAfter?.cascade?.commitIntent ?? null }, body: c6DefaultLeafBody }).slice(0, 560))
    const c6DefaultAgain = await corpusCall('cascade_commit', { cascadeId: c6DefaultBundle?.id, writes: [{ documentId: c6LeafId, body: '# C6 leaf\nthe same bundle may be attempted again' }] })
    check('batch-commit live (DEFAULT deployment, COMPOSED): the SAME bundle is accepted for another attempt — it is not `cascade-committing` — because no engine ever judged the first one (and it is refused for the same transport reason, not silently committed)',
      c6DefaultAgain?.reason !== 'cascade-committing' && c6DefaultAgain?.status === 'refused' && c6DefaultAgain?.engineReason === 'engine-unavailable',
      JSON.stringify({ answer: c6DefaultAgain }).slice(0, 320))

    // ---- P7 / P15: THE PREVIEW AGAINST THE LIVE ENGINE (`SPEC-batched-commit` §6, unit `batch-preview-1`, S6) -------------
    // Still above the stub bind: the REAL engine is on the other side of the real bridge, so these rows measure what the
    // engine actually does with the body this module serializes — and nothing about the module's reading of a scripted one.
    //
    // LAYER (RCA-12): LIVE. The envelope rows (verify-gnosis-unit) prove the mapping; these prove the wire.
    //   · P7  — a REAL stale `body.base_revision` at op 2 of a 3-op batch answers the engine's op-level 409 at THAT index, and
    //           the module names it `batch-conflict` (the one op-level arm that is repairable) with `applied:false`.
    //   · P15 — a preview writes NOTHING: the engine's nodes, edges AND revision are identical after it. All three, because a
    //           rollback that restored the revision but left a graph row behind would pass a revision-only row.
    const batchFixture = await corpusCall('create_document', { title: 'Batch Preview Probe', folder: 'Guides' })
    const batchFixtureId = batchFixture?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: batchFixtureId, body: '# Gamma\ngamma body\n\n## Gamma Child\nchild body' })
    await corpusCall('set_doc_links', { documentId: batchFixtureId, links: ['home'] })
    await sleep(1_200)
    let batchEngineId = ''
    for (let attempt = 0; attempt < 12 && batchEngineId === ''; attempt += 1) {
      await syncNow()
      batchEngineId = await engineDocByTitle('Batch Preview Probe')
      if (batchEngineId === '') await sleep(400)
    }
    // THE ENGINE'S OWN GRAPH, RE-SENT VERBATIM: `updateDocument` requires a `graph`, and the row is honest only if the ops it
    // asks the engine to preview are ops that would really land — so the graph is the one the engine already holds, read back
    // on the module's own read tools and mapped to the wire's snake_case.
    const batchGraphOf = async (documentId) => {
      const nodes = ((await walkLive('gnosis_nodes', 100, true)).items ?? []).filter((row) => row.documentId === documentId)
      const edges = ((await walkLive('gnosis_edges', 100)).items ?? []).filter((row) => row.source?.[0] === documentId)
      return {
        nodes: nodes.map((row) => ({ document_id: row.documentId, node_id: row.nodeId, kind: row.kind, value: row.value === undefined ? null : row.value, fact_key: row.factKey === undefined ? null : row.factKey, target: Array.isArray(row.target) ? row.target : null })),
        edges: edges.map((row) => ({ source: row.source, target: row.target, kind: row.kind, state: row.state === undefined ? null : row.state, cross_wiki: row.crossWiki === true, relation_type: row.relationType === undefined ? null : row.relationType })),
      }
    }
    const batchStateOf = async (documentId) => {
      const read = await engineCall('gnosis_document_get', { documentId: documentId })
      const graph = await batchGraphOf(documentId)
      return {
        revision: read?.value?.revision ?? null,
        nodes: JSON.stringify(graph.nodes),
        edges: JSON.stringify(graph.edges),
        nodeCount: graph.nodes.length,
        edgeCount: graph.edges.length,
      }
    }
    const batchBefore = await batchStateOf(batchEngineId)
    // P15's OWN PREVIEW: one op that WOULD move the title of a real document. Nothing may persist.
    const batchPreviewGraph = await batchGraphOf(batchEngineId)
    const p15 = await engineCall('gnosis_batch_preview', {
      operations: [{ method: 'updateDocument', args: { documentId: batchEngineId, body: { base_revision: batchBefore.revision, graph: batchPreviewGraph, title: 'Batch Preview Probe (previewed)', tags: [] } } }],
      dryRun: true,
    })
    // P7's BATCH: THREE real document writes, op 0 and op 1 valid in order (rev, rev+1), op 2 carrying a base two hundred
    // revisions in the future — the engine applies 0 and 1 inside its transaction, refuses at 2, and rolls the whole thing back.
    const p7 = await engineCall('gnosis_batch_preview', {
      operations: [
        { method: 'updateDocument', args: { documentId: batchEngineId, body: { base_revision: batchBefore.revision, graph: batchPreviewGraph, title: 'op 0', tags: [] } } },
        { method: 'updateDocument', args: { documentId: batchEngineId, body: { base_revision: batchBefore.revision + 1, graph: batchPreviewGraph, title: 'op 1', tags: [] } } },
        { method: 'updateDocument', args: { documentId: batchEngineId, body: { base_revision: batchBefore.revision + 99, graph: batchPreviewGraph, title: 'op 2 (stale)', tags: [] } } },
      ],
      dryRun: true,
    })
    const batchAfter = await batchStateOf(batchEngineId)
    check('batch-preview-1 live (P7): a REAL stale `body.base_revision` at op 2 answers the engine\'s op-level 409 at that index, named `batch-conflict` with `applied:false` and the engine\'s own code beside it',
      p7?.status === 'refused' && p7?.reason === 'batch-conflict' && p7?.failedOp === 2 && p7?.applied === false
        && p7?.engineCode === 'conflict' && typeof p7?.message === 'string' && /conflict/i.test(p7.message),
      JSON.stringify({ answer: p7, revision: batchBefore.revision }).slice(0, 460))
    check('batch-preview-1 live (P15): after a SUCCESSFUL preview and a REFUSED 3-op batch the engine\'s nodes, edges AND revision are unchanged — the preview persists nothing at all',
      p15?.status === 'answered' && Array.isArray(p15?.results) && p15.results.length === 1
        && p15?.results?.[0]?.document_id === batchEngineId && p15?.results?.[0]?.title === 'Batch Preview Probe (previewed)'
        && batchBefore.revision !== null && batchBefore.nodeCount > 0 && batchBefore.edgeCount > 0
        && batchAfter.revision === batchBefore.revision
        && batchAfter.nodes === batchBefore.nodes && batchAfter.edges === batchBefore.edges,
      JSON.stringify({ before: { revision: batchBefore.revision, nodes: batchBefore.nodeCount, edges: batchBefore.edgeCount }, after: { revision: batchAfter.revision, nodes: batchAfter.nodeCount, edges: batchAfter.edgeCount }, sameNodes: batchAfter.nodes === batchBefore.nodes, sameEdges: batchAfter.edges === batchBefore.edges, preview: p15?.status ?? null }).slice(0, 520))
    // P15's PRESENCE HALF: the answer carries `results` and NOTHING of the commit vocabulary (the engine's own `valid:true` is
    // not forwarded — the status carries validity — and a preview has no tokens and no cursor at all).
    check('batch-preview-1 live (P15/P12): the live preview answer carries `results` and NO `commitTokens`/`cursor`/`valid` member anywhere',
      p15?.status === 'answered' && p15?.commitTokens === undefined && p15?.cursor === undefined && p15?.valid === undefined
        && !JSON.stringify(p15).includes('commitTokens') && !JSON.stringify(p15).includes('"cursor"'),
      JSON.stringify(p15).slice(0, 320))
    // CLEANUP: the fixture is this block's, so it goes with it (the corpus record first: the engine document is a projection of it).
    if (batchFixtureId !== '') await corpusCall('delete_document', { documentId: batchFixtureId })
    if (batchEngineId !== '') await engineCall('gnosis_document_delete', { documentId: batchEngineId })

    // ---- C5 (`SPEC-impact-cascade` §5): THE CASCADE MARKERS IN THE ASSEMBLED APP --------------------------------------

    // The unit the node suites can only prove as DATA: the graph view marks the documents a cascade implicates, and here
    // the marks are read out of the ASSEMBLED renderer's DOM (RCA-12: a node-harness green is envelope-green, never
    // app-green). What each row measures, in order:
    //   · a REAL impact over the CHUNK basis (the engine answers the one-hop neighbourhood) marks the implicated documents'
    //     already-minted `graph-node-<id>` with `graph-node-affected` + `data-impact="chunk"`, and the node keeps its
    //     declared non-zero box in the layout (150×56 px, a finite left/top, painted inside `graph-canvas`);
    //   · a FACT-basis impact moves the root's mark to `data-impact="fact"` and CLEARS the document that is no longer
    //     implicated — the same paint proves the mark is recomputed, not accumulated;
    //   · a bundle created and NOT committed is named by `graph_read.cascades` (`open` = its id) with its own item set, and
    //     the cascade member marks exactly those documents;
    //   · an impact whose item set is empty clears every mark on the page.
    const c5Call = async (tool, args) => call('module:provident-graph-view.' + tool, args)
    const c5View = () => view()
    const c5TagOf = (html, id) => (new RegExp('<[^>]*id="' + id + '"[^>]*>').exec(html) ?? [''])[0]
    const c5NodeTag = (html, id) => c5TagOf(html, 'graph-node-' + id)
    const c5MarkOf = (html, id) => {
      const held = c5NodeTag(html, id)
      const basis = /data-impact="([^"]*)"/.exec(held)
      return { affected: /class="[^"]*graph-node-affected/.test(held), basis: basis === null ? '' : basis[1], tag: held }
    }
    const c5BoxOf = (html, id) => {
      const held = c5NodeTag(html, id)
      const left = /left:\s*(-?\d+(?:\.\d+)?)px/.exec(held)
      const top = /top:\s*(-?\d+(?:\.\d+)?)px/.exec(held)
      const width = /width:\s*(\d+(?:\.\d+)?)px/.exec(held)
      const height = /height:\s*(\d+(?:\.\d+)?)px/.exec(held)
      return {
        left: left === null ? null : Number(left[1]), top: top === null ? null : Number(top[1]),
        width: width === null ? null : Number(width[1]), height: height === null ? null : Number(height[1]),
        inCanvas: html.indexOf('id="graph-canvas"') >= 0 && html.indexOf('id="graph-canvas"') < html.indexOf('id="graph-node-' + id + '"'),
      }
    }
    const c5Wait = async (label, predicate, timeoutMs = 20_000) => {
      const deadline = Date.now() + timeoutMs
      let last = ''
      while (Date.now() < deadline) {
        last = await c5View()
        if (predicate(last)) return last
        await sleep(300)
      }
      return last
    }
    // THE PAGE MUST BE VISIBLE TO REPAINT (D-54: a hidden page is not repainted), and showing it is the agent's own door.
    await c5Call('graph_show', {})
    const c5Shown = await c5Wait('c5-page', (html) => /id="graph-canvas"/.test(html) && !/id="stage-graph"[^>]*display:\s*none/.test(html))
    check('C5 live: the graph page is shown and painted in the assembled app (the marker rows below read ITS DOM)',
      /id="graph-canvas"/.test(c5Shown) && /id="graph-node-home"/.test(c5Shown),
      c5TagOf(c5Shown, 'stage-graph').slice(0, 200))
    // THE FIXTURE: two headings (so it has real chunks) and one resolvable link, mirrored into the engine.
    const c5Made = await corpusCall('create_document', { title: 'C5 Marker Doc', folder: 'Guides' })
    const c5Id = c5Made?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c5Id, body: '# Omega\nomega body\n\n## Omega Child\nchild body' })
    await corpusCall('set_doc_links', { documentId: c5Id, links: ['home'] })
    await sleep(1_200)
    let c5EngineId = ''
    for (let attempt = 0; attempt < 12 && c5EngineId === ''; attempt += 1) {
      await syncNow()
      c5EngineId = await engineDocByTitle('C5 Marker Doc')
      if (c5EngineId === '') await sleep(400)
    }
    const c5ChunkA = c5Id + '/c1'
    const c5ChunkImpact = await corpusCall('rag_impact', { documentId: c5Id, basis: ['chunks'] })
    const c5ChunkRows = (Array.isArray(c5ChunkImpact?.items) ? c5ChunkImpact.items : [])
      .filter((item) => item?.basis === 'chunk').map((item) => item?.documentId)
    const c5ChunkPage = await c5Wait('c5-chunk-marks', (html) => c5ChunkRows.length > 0
      && c5ChunkRows.every((id) => c5MarkOf(html, id).affected === true && c5MarkOf(html, id).basis === 'chunk'))
    const c5Box = c5BoxOf(c5ChunkPage, c5Id)
    check('C5 live: a CHUNK-basis impact marks exactly the implicated documents in the assembled DOM (graph-node-affected + data-impact="chunk") with their declared non-zero geometry',
      c5Id !== '' && c5EngineId !== '' && c5ChunkImpact?.engineState === 'ok' && c5ChunkRows.length >= 1
        && c5ChunkRows.every((id) => c5MarkOf(c5ChunkPage, id).affected === true && c5MarkOf(c5ChunkPage, id).basis === 'chunk')
        && c5MarkOf(c5ChunkPage, c5Id).basis === 'chunk'
        && c5Box.width === 150 && c5Box.height === 56 && c5Box.left !== null && c5Box.top !== null && c5Box.left >= 0 && c5Box.top >= 0 && c5Box.inCanvas,
      JSON.stringify({ rows: c5ChunkRows, marks: c5MarkOf(c5ChunkPage, c5Id), box: c5Box, tag: c5MarkOf(c5ChunkPage, c5Id).tag.slice(0, 220) }).slice(0, 460))
    // THE FACT BASIS: a fact citing the fixture's FIRST chunk makes the document its own impact item (`fact-citation`), and
    // the same paint CLEARS every document the chunk basis had implicated (the marker is the LAST member, not a union).
    const c5Fact = await engineCall('gnosis_fact_create', {
      wikiId: factHome, documentId: c5EngineId, factKey: 'c5-fact-c1', value: 'grounded in the C5 first chunk',
      citations: [{ documentId: c5EngineId, nodeId: c5ChunkA }],
    })
    const c5FactImpact = await corpusCall('rag_impact', { documentId: c5Id, nodeId: c5ChunkA, basis: ['facts'] })
    const c5FactRows = (Array.isArray(c5FactImpact?.items) ? c5FactImpact.items : []).map((item) => item?.documentId)
    const c5Stale = c5ChunkRows.filter((id) => c5FactRows.indexOf(id) < 0 && id !== c5Id)
    const c5FactPage = await c5Wait('c5-fact-mark', (html) => c5MarkOf(html, c5Id).basis === 'fact')
    check('C5 live: a FACT-basis impact moves the mark to data-impact="fact" and CLEARS the documents no longer implicated (the mark is recomputed, never accumulated)',
      c5Fact?.status === 'created' && c5FactImpact?.engineState === 'ok' && c5FactRows.length >= 1 && c5FactRows.indexOf(c5Id) >= 0
        && c5MarkOf(c5FactPage, c5Id).affected === true && c5MarkOf(c5FactPage, c5Id).basis === 'fact'
        && c5Stale.length >= 1 && c5Stale.every((id) => c5MarkOf(c5FactPage, id).affected === false && c5MarkOf(c5FactPage, id).basis === ''),
      JSON.stringify({ rows: c5FactRows, cleared: c5Stale, root: c5MarkOf(c5FactPage, c5Id).basis, stale: c5Stale.map((id) => c5MarkOf(c5FactPage, id).basis) }).slice(0, 420))
    // THE OPEN BUNDLE, READ BACK THROUGH THE GRAPH VIEW (no new tool, no new pane): `graph_read.cascades`.
    const c5BundleAnswer = await corpusCall('cascade_create', { documentId: c5Id })
    const c5Bundle = c5BundleAnswer?.cascade ?? c5BundleAnswer?.bundle ?? {}
    const c5BundleRows = (Array.isArray(c5Bundle?.items) ? c5Bundle.items : []).map((item) => item?.documentId)
    const c5Read = await c5Call('graph_read', {})
    check('C5 live: graph_read.cascades names the OPEN bundle (created, not committed) with its own item set and committed:null',
      typeof c5Bundle?.id === 'string' && c5Bundle?.state === 'open' && c5BundleRows.length >= 1
        && c5Read?.cascades?.open === c5Bundle.id && c5Read?.cascades?.committed === null
        && Array.isArray(c5Read?.cascades?.items)
        && c5Read.cascades.items.map((row) => row.documentId).join(',') === c5BundleRows.join(',')
        && c5Read?.cascades?.truncated === false,
      JSON.stringify({ bundle: { id: c5Bundle?.id, state: c5Bundle?.state, items: c5BundleRows }, cascades: c5Read?.cascades ?? null }).slice(0, 460))
    const c5BundlePage = await c5Wait('c5-bundle-marks', (html) => c5BundleRows.length > 0 && c5BundleRows.every((id) => c5MarkOf(html, id).affected === true))
    check('C5 live: the cascade member marks exactly the bundle’s documents (the marker set follows the LAST impact/cascade on the wire)',
      c5BundleRows.length >= 1 && c5BundleRows.every((id) => c5MarkOf(c5BundlePage, id).affected === true)
        && c5MarkOf(c5BundlePage, c5Id).affected === false,
      JSON.stringify({ bundle: c5BundleRows, marked: c5BundleRows.map((id) => c5MarkOf(c5BundlePage, id).basis), root: c5MarkOf(c5BundlePage, c5Id).basis }).slice(0, 320))
    // THE EMPTY IMPACT: a document with no links in or out answers no items, and NO node keeps a mark.
    // **THE PAGE IS RE-SHOWN FIRST** (D-54's rule, applied to the test): a hidden page is NOT repainted, so a repaint proof
    // has to start from a page someone is looking at — this row's precondition, made explicit rather than assumed.
    await c5Call('graph_show', {})
    await c5Wait('c5-shown-again', (html) => /id="graph-canvas"/.test(html) && !/id="stage-graph"[^>]*display:\s*none/.test(html))
    const c5LoneMade = await corpusCall('create_document', { title: 'C5 Lone Marker', folder: 'Guides' })
    const c5LoneId = c5LoneMade?.document?.id ?? ''
    const c5Empty = await corpusCall('rag_impact', { documentId: c5LoneId, basis: ['links'] })
    // **THE "NO MARKER STANDS" PREDICATE IS NODE-SCOPED, NOT A SUBSTRING**: the module SHEET carries the literal
    // `.graph-node-affected{…}` once it is composed into the document, so a bare /graph-node-affected/ test would match the
    // CSS and read a cleared page as still marked (measured: the first version of this row failed exactly that way).
    const c5NoMarks = (html) => [...new Set([...html.matchAll(/id="graph-node-([^"]+)"/g)].map((match) => match[1]))]
      .every((id) => c5MarkOf(html, id).affected === false && c5MarkOf(html, id).basis === '')
    const c5EmptyPage = await c5Wait('c5-cleared', (html) => c5NoMarks(html) && !/data-impact="/.test(html), 40_000)
    check('C5 live: an impact with no items CLEARS every marker on the page (class and attribute both gone)',
      c5LoneId !== '' && c5Empty?.status === 'answered' && (c5Empty?.items ?? []).length === 0
        && c5NoMarks(c5EmptyPage) && !/data-impact="/.test(c5EmptyPage),
      JSON.stringify({
        lone: c5LoneId, status: c5Empty?.status ?? null, reason: c5Empty?.reason ?? null, items: (c5Empty?.items ?? []).length,
        marked: [...c5EmptyPage.matchAll(/id="(graph-node-[^"]+)"[^>]*class="[^"]*graph-node-affected/g)].map((match) => match[1]).slice(0, 6),
        page: c5TagOf(c5EmptyPage, 'stage-graph').slice(0, 160),
      }).slice(0, 420))
    // CLEANUP: the C5 fact HOMES in the fixture document, so it goes FIRST (the home-document gate refuses the delete
    // otherwise), then the engine document, then the corpus records.
    await engineCall('gnosis_fact_delete', { wikiId: factHome, factKey: 'c5-fact-c1' })
    if (c5EngineId !== '') await engineCall('gnosis_document_delete', { documentId: c5EngineId })
    for (const gone of [c5LoneId, c5Id]) if (gone !== '') await corpusCall('delete_document', { documentId: gone })

    // THE FACTS E1c AND C5 MINTED stand retired or in a fresh store: the fact delete exists now (ER2), so the ones a later
    // row still reads are left standing ON PURPOSE rather than because nothing can remove them.
    console.log(`[verify-gnosis] fact write: created '${e1cKeyOne}' + '${e1cKeyTwo}' citing ${e1cChunkA} and ${e1cChunkB}; the ER2 block above proves the update/delete lifecycle and its cleanup path`)
    // ---- `engine-too-old`: THE 404-ROUTE / 404-OBJECT DISCRIMINATION, MEASURED ------------------------------------------
    // The whole point of the name: a consumer synced to an engine that predates ER-01 must say SO, not `wiki-unknown`. The two
    // 404s are told apart by their BODY — the engine's own misses carry `{code, message}` (`wiki_not_found`/`fact_not_found`),
    // while a MISSING ROUTE has no engine error object at all (axum's fallback answers the status with an empty body). The
    // engine's own test of that is `route_miss_404_is_empty` (below, measured against the real pre-ER-01 binary), and the stub
    // here serves BOTH shapes on the SAME port 3788 the module declares, so the module's mapping is what is under test.
    const preEr01Bin = process.env.PROVIDENT_ENGINE_PRE_ER01_BIN ?? '/tmp/opencode/gnosis-bins/gnosis-pre-er01-server'
    if (existsSync(preEr01Bin)) {
      const oldBridge = spawn(process.execPath, [bridgeScript, '--port=3791', '--engine-port=3792', '--stub-port=11436', `--engine=${preEr01Bin}`], { cwd: ROOT, stdio: 'ignore' })
      const oldReady = await (async () => {
        for (let attempt = 0; attempt < 60; attempt += 1) {
          try { if ((await fetch('http://127.0.0.1:3791/bridge/health')).ok) return true } catch { /* not bound yet */ }
          await sleep(250)
        }
        return false
      })()
      let oldRoute = null
      if (oldReady) {
        const wikiList = await (async () => { try { return await (await fetch('http://127.0.0.1:3791/wikis')).text() } catch { return '' } })()
        oldRoute = await (async () => {
          try {
            const answer = await fetch('http://127.0.0.1:3791/wikis/whatever/facts')
            return { status: answer.status, body: await answer.text() }
          } catch (error) { return { status: 0, body: String(error) } }
        })()
        void wikiList
      }
      try { oldBridge.kill() } catch { /* ignore */ }
      check('E1a live: an engine that PREDATES ER-01 answers the fact path with a bare 404 — no `{code}` body (this is the shape the stub below serves, and why the name is engine-too-old, not wiki-unknown)',
        oldReady && oldRoute?.status === 404 && !/\{/.test(String(oldRoute.body)),
        JSON.stringify({ ready: oldReady, status: oldRoute?.status ?? null, body: String(oldRoute?.body ?? '').slice(0, 120) }).slice(0, 300))
    } else {
      console.log(`  SKIP  the pre-ER-01 engine probe — no binary at ${preEr01Bin} (PROVIDENT_ENGINE_PRE_ER01_BIN overrides; it is saved before a rebuild overwrites the copy's earlier build)`)
    }
    // THE STUB ON THE DECLARED ENDPOINT: the real bridge is stopped and a loopback server takes 3788, so the MODULE's own
    // service call is what meets each 404. Three wikis, three shapes: a bare 404 (route absent), an empty-bodied 405 (method
    // not allowed on an absent route) and the engine's `wiki_not_found` object (an OBJECT miss on the route that does exist).
    try { bridge.kill() } catch { /* ignore */ }
    // ---- THE OPT-IN POSITIVE, COMPOSED AND LIVE: the SAME press, on an OPTED-IN bridge -------------------------------
    // The default bridge is stopped here anyway (the stub below takes 3788), so this row takes the port FIRST with
    // `PROVIDENT_ALLOW_BATCH_COMMIT=1` and the SAME engine store, and the app — whose declared endpoint never moved — now talks to
    // a bridge that admits an explicit commit. What lands is the whole act: intent, corpus leg, batch, engine, receipt. This is
    // the one row in the repo where corpus → gnosis → bridge → engine actually WRITES, which is why it exists at all (RCA-11/12).
    const optedLive = spawn(process.execPath, [bridgeScript, '--port=3788', '--engine-port=3789', '--stub-port=11437'], { cwd: ROOT, stdio: 'ignore', env: { ...process.env, PROVIDENT_ALLOW_BATCH_COMMIT: '1', PROVIDENT_ENGINE_STORE: COMMIT_STORE } })
    let optedLiveReady = false
    for (let attempt = 0; attempt < 160 && !optedLiveReady; attempt += 1) {
      try { const answer = await fetch('http://127.0.0.1:3788/bridge/health'); optedLiveReady = answer.ok } catch { /* not bound yet */ }
      if (!optedLiveReady) await sleep(250)
    }
    const c6RootB = await corpusCall('create_document', { title: 'C6 Opted Root', folder: 'Guides' })
    const c6RootBId = c6RootB?.document?.id ?? ''
    const c6LeafB = await corpusCall('create_document', { title: 'C6 Opted Leaf', folder: 'Guides' })
    const c6LeafBId = c6LeafB?.document?.id ?? ''
    await corpusCall('edit_set_content', { documentId: c6RootBId, body: '# C6 opted root\nroot body' })
    await corpusCall('edit_set_content', { documentId: c6LeafBId, body: '# C6 opted leaf\nthe engine must hold this' })
    await corpusCall('set_doc_links', { documentId: c6RootBId, links: [c6LeafBId] })
    const c6OptedBundleAnswer = await corpusCall('cascade_create', { documentId: c6RootBId })
    const c6OptedBundle = c6OptedBundleAnswer?.cascade ?? c6OptedBundleAnswer?.bundle ?? {}
    const c6OptedCommit = await corpusCall('cascade_commit', { cascadeId: c6OptedBundle?.id, writes: [{ documentId: c6LeafBId, body: '# C6 opted leaf\nTHE ENGINE MUST HOLD THIS' }] })
    const c6OptedAfter = await corpusCall('cascade_get', { cascadeId: c6OptedBundle?.id })
    const c6EngineId = c6OptedCommit?.intent?.engineBases?.[c6LeafBId]?.documentId ?? ''
    // THE READ-BACK IS TWO FACTS, and both were measured while writing this row: `gnosis_document_get` answers
    // `{id,title,state,revision}` and NO graph, and `gnosis_nodes` is WIKI-WIDE with a page cursor (its answer is the flat page
    // `{status, items, total, page, pageSize, cursor, watermark}` — no `value` wrapper), so the node walk pages through and the
    // rows are filtered by the engine id the intent recorded. The revision is the engine's own proof that the batch op landed.
    const c6EngineDoc = c6EngineId === '' ? { status: 'refused' } : await engineCall('gnosis_document_get', { documentId: c6EngineId })
    const c6Walk = c6EngineId === '' ? { items: [] } : await walkLive('gnosis_nodes', 100, true)
    const c6EngineNodes = (c6Walk.items ?? []).filter((row) => row?.documentId === c6EngineId).map((row) => String(row?.value ?? '')).join('\n')
    const c6BaseRevision = c6OptedCommit?.intent?.engineBases?.[c6LeafBId]?.revision
    check('batch-commit live (OPT-IN, COMPOSED): with `PROVIDENT_ALLOW_BATCH_COMMIT=1` the SAME press COMMITS — the bundle is `committed` with `engineReceipt {commitTokens, cursor, appliedAt}`, and the ENGINE holds the text the corpus wrote (read back by the engine id the intent recorded)',
      optedLiveReady && c6RootBId !== '' && c6LeafBId !== ''
        && c6OptedCommit?.status === 'committed' && c6OptedCommit?.partial === undefined
        && Array.isArray(c6OptedCommit?.engineReceipt?.commitTokens) && c6OptedCommit.engineReceipt.commitTokens.length >= 1
        && typeof c6OptedCommit?.engineReceipt?.cursor === 'string' && typeof c6OptedCommit?.engineReceipt?.appliedAt === 'number'
        && c6OptedAfter?.cascade?.state === 'committed'
        && Array.isArray(c6OptedAfter?.cascade?.engineReceipt?.commitTokens)
        && c6EngineId !== '' && c6EngineDoc?.status === 'answered' && typeof c6BaseRevision === 'number'
        && c6EngineDoc?.value?.revision === c6BaseRevision + 1
        && /THE ENGINE MUST HOLD THIS/.test(c6EngineNodes),
      JSON.stringify({
        ready: optedLiveReady,
        status: c6OptedCommit?.status ?? null, partial: c6OptedCommit?.partial ?? null, reason: c6OptedCommit?.reason ?? null,
        receipt: c6OptedCommit?.engineReceipt ?? null, recordReceipt: c6OptedAfter?.cascade?.engineReceipt ?? null,
        recordState: c6OptedAfter?.cascade?.state ?? null,
        engineId: c6EngineId, engineStatus: c6EngineDoc?.status ?? null,
        revision: [c6BaseRevision ?? null, c6EngineDoc?.value?.revision ?? null], nodes: c6EngineNodes.slice(0, 120),
        message: String(c6OptedCommit?.message ?? '').slice(0, 160),
      }).slice(0, 1200))
    try { optedLive.kill('SIGTERM') } catch { /* gone */ }
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try { const answer = await fetch('http://127.0.0.1:3788/bridge/health'); if (!answer.ok) break } catch { break }
      await sleep(150)
    }
    const { createServer } = await import('node:http')
    let createLooks = 0
    let updateLooks = 0
    const stub = createServer((request, response) => {
      const path = String(request.url ?? '')
      // **ER2's LIFECYCLE ARM.** The two new paths answered by three regimes, in order: an engine that predates ER-02 answers
      // axum's fallback (405, then a bare 404 — the `engine-too-old` shapes), and the third attempt answers the TRANSPORT
      // HOST's own refusal body (`{code:'bridge_path_refused'}` — a TOP-LEVEL code, which is what a bridge that does not
      // forward a path produces). The module must never read that host body as an engine miss or a missing route: a bridge
      // refusal is `engine-unavailable` with the host's own text.
      if (request.method === 'POST' && /^\/graph\/facts\/[^/]+\/(update|delete)$/.test(path)) {
        let body = ''
        request.on('data', (chunk) => { body += chunk })
        request.on('end', () => {
          void body
          if (/delete$/.test(path)) { response.writeHead(404); response.end(); return }
          updateLooks += 1
          if (updateLooks === 1) { response.writeHead(405); response.end(); return }
          if (updateLooks === 2) { response.writeHead(404); response.end(); return }
          response.writeHead(404, { 'content-type': 'application/json' })
          response.end(JSON.stringify({ code: 'bridge_path_refused', message: 'the bridge forwards /engine/status, /rag/query, /rag/stream, /documents, /wikis, /graph/facts and the exact fact action paths' }))
        })
        return
      }
      // **E1c's CREATE ARM.** `POST /graph/facts` is the new route; an engine that predates it answers axum's fallback (an
      // empty-bodied 405/404), while a miss on the SERVED route carries the override family's
      // `{payload:{method,error:{code,message}}}` object. Both shapes are served here, on the same port the module declares.
      if (request.method === 'POST' && path === '/graph/facts') {
        let body = ''
        request.on('data', (chunk) => { body += chunk })
        request.on('end', () => {
          if (/ghost-body-document-e1c/.test(body)) {
            response.writeHead(404, { 'content-type': 'application/json' })
            response.end(JSON.stringify({ schemaVersion: 1, idFormat: 'opaque-string-v1', payload: { method: 'createFact', error: { code: 'document_not_found', message: 'no document with id ghost-body-document-e1c' } } }))
            return
          }
          createLooks += 1
          response.writeHead(createLooks === 1 ? 405 : 404)
          response.end()
        })
        return
      }
      if (/\/wikis\/method-not-allowed\/facts/.test(path)) { response.writeHead(405); response.end(); return }
      if (/\/wikis\/ghost-object\/facts/.test(path)) {
        response.writeHead(404, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ code: 'wiki_not_found', message: 'no wiki with id ghost-object' }))
        return
      }
      if (/\/wikis\/[^/]+\/facts/.test(path)) { response.writeHead(404); response.end(); return }
      response.writeHead(503); response.end()
    })
    let stubBound = false
    for (let attempt = 0; attempt < 40 && !stubBound; attempt += 1) {
      stubBound = await new Promise((done) => {
        const onError = () => done(false)
        stub.once('error', onError)
        stub.listen(3788, '127.0.0.1', () => { stub.removeListener('error', onError); done(true) })
      })
      if (!stubBound) await sleep(250)
    }
    if (stubBound) {
      const tooOldList = await engineCall('gnosis_fact_list', { wikiId: 'some-wiki' })
      const tooOldGet = await engineCall('gnosis_fact_get', { wikiId: 'some-wiki', factKey: 'any' })
      const tooOldMethod = await engineCall('gnosis_fact_list', { wikiId: 'method-not-allowed' })
      const objectMiss = await engineCall('gnosis_fact_list', { wikiId: 'ghost-object' })
      check('E1a live: a 404 with NO `{code}` body is a MISSING ROUTE — gnosis_fact_list and gnosis_fact_get both answer engine-too-old',
        tooOldList?.status === 'refused' && tooOldList.reason === 'engine-too-old'
          && tooOldGet?.status === 'refused' && tooOldGet.reason === 'engine-too-old',
        JSON.stringify({ list: tooOldList, get: tooOldGet }).slice(0, 300))
      check('E1a live: a 405 is the same absent-route arm (engine-too-old), and the engine\'s OWN 404 body still reads as wiki-unknown — same status, different body, different name',
        tooOldMethod?.status === 'refused' && tooOldMethod.reason === 'engine-too-old'
          && objectMiss?.status === 'refused' && objectMiss.reason === 'wiki-unknown'
          && typeof objectMiss.message === 'string' && objectMiss.message !== '',
        JSON.stringify({ method: tooOldMethod?.reason ?? null, objectMiss }).slice(0, 300))
      // **E1c: THE SAME DISCRIMINATION ON THE WRITE ROUTE.** `POST /graph/facts` is the one path E1c adds, so a consumer synced
      // to a pre-ER-01W engine must answer `engine-too-old` there too — both the empty 405 (the path the old build never served)
      // and the empty 404 — while a 404 that DOES carry the override error object is the engine's own miss (document-unknown).
      const e1cStubArguments = { wikiId: 'some-wiki', documentId: 'home', factKey: 'e1c-stub', value: 'v', citations: [{ documentId: 'home', nodeId: 'home/c1' }] }
      const tooOldCreateMethod = await engineCall('gnosis_fact_create', e1cStubArguments)
      const tooOldCreateRoute = await engineCall('gnosis_fact_create', e1cStubArguments)
      const objectMissCreate = await engineCall('gnosis_fact_create', { ...e1cStubArguments, documentId: 'ghost-body-document-e1c' })
      check('E1c live: on an engine that predates POST /graph/facts a 405 THEN a bare 404 are the SAME missing-route arm (engine-too-old), while a 404 carrying the override error object is the engine\'s own miss (document-unknown)',
        tooOldCreateMethod?.status === 'refused' && tooOldCreateMethod.reason === 'engine-too-old'
          && tooOldCreateRoute?.status === 'refused' && tooOldCreateRoute.reason === 'engine-too-old'
          && objectMissCreate?.status === 'refused' && objectMissCreate.reason === 'document-unknown'
          && typeof objectMissCreate.message === 'string' && objectMissCreate.message !== '',
        JSON.stringify({ method: tooOldCreateMethod?.reason ?? null, route: tooOldCreateRoute?.reason ?? null, objectMiss: objectMissCreate }).slice(0, 340))
      // **ER2: THE SAME DISCRIMINATION ON THE TWO LIFECYCLE PATHS, PLUS THE HOST'S OWN REFUSAL.** A pre-ER-02 engine serves
      // neither path, so a consumer synced to one must answer `engine-too-old` (405 then a bare 404). The THIRD shape is the
      // transport host's: a TOP-LEVEL `{code:'bridge_path_refused'}` body is what a bridge answers for a path it does not
      // forward — naming that `engine-too-old` would be a lie (the route is not missing, the host refused to relay it) and
      // naming it `fact-unknown` would invent an engine answer. It is `engine-unavailable`, carrying the host's message.
      const er2StubArguments = { wikiId: 'some-wiki', factKey: 'er2-stub', value: 'v', citations: [{ documentId: 'home', nodeId: 'home/c1' }] }
      const tooOldUpdateMethod = await engineCall('gnosis_fact_update', er2StubArguments)
      const tooOldUpdateRoute = await engineCall('gnosis_fact_update', er2StubArguments)
      const hostRefusedUpdate = await engineCall('gnosis_fact_update', er2StubArguments)
      const tooOldDelete = await engineCall('gnosis_fact_delete', { wikiId: 'some-wiki', factKey: 'er2-stub' })
      check('ER2 live: on an engine that predates the lifecycle paths a 405 THEN a bare 404 are engine-too-old on update AND delete, and a top-level host body (bridge_path_refused) is engine-unavailable naming the host — a bridge refusal never masquerades as an engine answer',
        tooOldUpdateMethod?.status === 'refused' && tooOldUpdateMethod.reason === 'engine-too-old'
          && tooOldUpdateRoute?.status === 'refused' && tooOldUpdateRoute.reason === 'engine-too-old'
          && tooOldDelete?.status === 'refused' && tooOldDelete.reason === 'engine-too-old'
          && hostRefusedUpdate?.status === 'refused' && hostRefusedUpdate.reason === 'engine-unavailable'
          && /bridge_path_refused|transport host/i.test(String(hostRefusedUpdate.message)),
        JSON.stringify({ method: tooOldUpdateMethod?.reason ?? null, route: tooOldUpdateRoute?.reason ?? null, delete: tooOldDelete?.reason ?? null, host: hostRefusedUpdate }).slice(0, 420))
      console.log('[verify-gnosis] fact write: the 404-route/404-object discrimination is measured on the declared endpoint for POST /graph/facts too (engine-too-old vs document-unknown)')
      console.log('[verify-gnosis] fact read: the 404-route/404-object discrimination is measured on the declared endpoint (engine-too-old vs wiki-unknown)')
    } else {
      fail('E1a live: the discrimination stub could not take port 3788 (the declared endpoint) — the engine-too-old arm is unmeasured')
    }
    await new Promise((done) => stub.close(done))
  }
} catch (error) {
  failures.push('live-drive')
  console.error(`[verify-gnosis] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { await client?.close() } catch { /* the app exits on stdin end */ }
  try { bridge.kill() } catch { /* ignore */ }
}

if (failures.length > 0) {
  console.error(`\n[verify-gnosis] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-gnosis] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
