// scripts/verify-template-persist.mjs — the two-boot durability check for the template store.
//
// The reference's content-window template store is DURABLE (a JSON record in the app's user data).
// One boot writes a custom template; a SECOND boot over the SAME profile must read it back — a store
// that only lived in memory would answer the default. The profile is reset first so the first boot
// starts from the reference's default template.
import { rmSync } from 'node:fs'
import { sdkImport, electronBinary, ROOT, PROFILE, ensureProfileGrant, declareCapabilities, exitWithVerdict } from './lib.mjs'

const CAPS = declareCapabilities('verify-template', { transport: 'stdio', dom: 'none', guard: 'none' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))

async function boot() {
  const { Client } = await sdkImport('client/index.js')
  const { StdioClientTransport } = await sdkImport('client/stdio.js')
  const transport = new StdioClientTransport({
    command: electronBinary(),
    args: [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=stdio'],
    cwd: ROOT,
    env: { ...process.env },
    stderr: 'ignore',
  })
  const client = new Client({ name: 'astrographer-template-persist', version: '0.1.0' })
  await client.connect(transport)
  const call = async (name, args) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text)
  return { client, call }
}

rmSync(PROFILE, { recursive: true, force: true })
ensureProfileGrant(undefined, GRANT)

let first = null
let second = null
let third = null
try {
  first = await boot()
  await sleep(6000)

  const custom = { root: { type: 'div', props: { id: 'wiki-root' }, children: [
    { type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } },
    { type: 'div', props: { id: 'zone:rail' }, placement: { placementName: 'rail' } },
  ] } }
  const wrote = await first.call('module:astrographer-template.template_set', { template: custom })
  check('the first boot stores a custom template', wrote.status === 'applied' && wrote.source === 'custom', JSON.stringify(wrote).slice(0, 220))
  // The store's write is async inside the module; the second boot is the real proof, and this
  // short wait keeps the first boot's write from racing its own shutdown.
  await sleep(600)
  await first.client.close()
  first = null

  second = await boot()
  await sleep(6000)
  const read = await second.call('module:astrographer-template.template_get', {})
  const zones = (read.template?.root?.children ?? []).map((child) => child?.placement?.placementName)
  check('the second boot reads the stored custom template', read.source === 'custom' && zones.includes('rail'), JSON.stringify(read).slice(0, 260))
  const listed = await second.call('module:astrographer-template.template_validate', { template: read.template })
  check('the stored template validates against the targeted zones', listed.ok === true, JSON.stringify(listed).slice(0, 200))
  const reset = await second.call('module:astrographer-template.template_reset', {})
  check('the second boot resets back to the default', reset.status === 'applied' && reset.source === 'default', JSON.stringify(reset).slice(0, 200))

  // THE SETTINGS RECORD is durable too: the first boot wrote `workspace` (default document + top-K +
  // editing mode) through the agent's data route; the second boot must APPLY the default document — the
  // stage shows it — and paint the settings pane from the record.
  // **A RETRYABLE REFUSAL IS RETRIED, NOT GRADED** (D-85, answered by `provident-electron@0.3.0` — the retryable realm-timeout
  // landed in 0.2.2 and rides this release): the realm port's bounded wait answers `status:'refused', reason:'realm-timeout',
  // retryable:true` when the renderer is busy, which a loaded box measures. The row's subject is the RECORD, so the ask is
  // repeated inside a bound while — and only while — the door names it retryable; a non-retryable refusal still fails at once.
  const writeWithRetry = async (label, args) => {
    let answer = null
    for (let attempt = 0; attempt < 8; attempt += 1) {
      answer = await second.call('provident.data.write', args)
      if (answer?.status === 'committed' || answer?.retryable !== true) return answer
      console.log(`  ..    ${label}: ${String(answer.reason)} (retryable) — attempt ${attempt + 1}`)
      await sleep(600)
    }
    return answer
  }
  const settingsWrote = await writeWithRetry('the settings record', { path: ['workspace'], value: { topK: 7, defaultDocumentId: 'workflow', stageMode: 'markdown' }, tier: 'file' })
  check('the settings record accepts the three members', settingsWrote.status === 'committed', JSON.stringify(settingsWrote).slice(0, 200))
  const settingsRead = await second.call('provident.data.read', { path: ['workspace'] })
  const member = (name) => { const held = settingsRead.value?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
  check('the settings record reads back', member('topK') === 7 && member('defaultDocumentId') === 'workflow' && member('stageMode') === 'markdown', JSON.stringify(settingsRead.value).slice(0, 240))
  const painted = String((await second.call('provident.get_rendered_html', {})).renderedHtml ?? '')
  check('the settings pane paints the record', /id="settings-pane-status"[^>]*>[^<]*topK 7 · default workflow · mode markdown/.test(painted), painted.slice(0, 240))
  // **THE TREE'S OWN VIEW STATE IS DURABLE, AND ITS OWNER IS THE CORPUS MODULE (U7b)**: the folder collapse the shell kept in
  // `session.collapsed` is now `corpus-view.collapsed` — a module-only family the tree's owner writes and reads. This boot
  // folds the Guides folder through the module's OWN row; the THIRD boot below must paint it folded from that record (a
  // pane-local memory would answer expanded, which is exactly what the retired shell pane did not have to answer).
  const folderRowId = (html, folder) => {
    for (const match of html.matchAll(/<[^>]*id="(corpus-nav-slot-\d+)"[^>]*>/g)) if (match[0].includes('data-folder="' + folder + '"')) return match[1]
    return null
  }
  const guidesRow = folderRowId(painted, 'Guides')
  check('the second boot offers the tree\'s folder head (the corpus module\'s own row)', guidesRow !== null, String(guidesRow))
  if (guidesRow !== null) {
    await second.call('provident.dispatch', { target: { kind: 'cssId', cssId: guidesRow }, event: 'click' })
    let recorded = null
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const record = await second.call('provident.data.read', { path: ['corpus-view'] }).catch(() => null)
      const member = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
      const map = member(record?.value, 'collapsed') ?? {}
      const flag = map?.Guides
      recorded = flag !== null && typeof flag === 'object' && 'value' in flag ? flag.value : flag
      if (recorded === true) break
      await sleep(250)
    }
    check('the folder collapse is written to the tree owner\'s own family (corpus-view.collapsed.Guides)', recorded === true, JSON.stringify(recorded))
  }
  // **SLICE 0 (SPEC-impact-cascade §1.5 S0-c): THE CORPUS BLOB IS DURABLE, AND THE LOAD IS NOT THE SEED.** Boot 2 edits a
  // body through the corpus module's OWN tool and polls the module's durability receipt (D-61: the durable write is async,
  // so a fixed delay would race the boot's own shutdown); boot 3 must read that body back AND a `rag_health.revision` above
  // the first activation's. A seed load answers the authored body and revision 1 — the red this row exists for.
  const s0EditedBody = '# Durable Alpha\nalpha paragraph from boot two\n\n# Durable Beta\nbeta paragraph from boot two'
  const s0EditWrote = await second.call('module:astrographer-corpus.edit_set_content', { documentId: 'search', body: s0EditedBody })
    .catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const health = await second.call('module:astrographer-corpus.rag_health', {}).catch(() => null)
    if (health?.lastWrite?.ok === true) break
    if (health !== null && health?.lastWrite === undefined) break // no receipt surface in this build: let boot 3 judge it
    await sleep(200)
  }
  void s0EditWrote
  // **C1a: THE LEDGER THE SECOND BOOT MINTS IS THE ONE THE THIRD BOOT MUST READ** (SPEC-impact-cascade §3). The edit
  // below replaced a headingless body with a two-heading one, so the ids it mints can ONLY come from the ledger
  // (a re-mint on adoption would answer `<search>/c1,<search>/c2` and lose the vanished `<search>/c1` entirely).
  const s0SecondDoc = await second.call('module:astrographer-corpus.rag_get_document', { documentId: 'search' }).catch(() => ({}))
  const s0SecondChunks = (s0SecondDoc.document?.chunks ?? []).map((row) => String(row?.chunkId) + ':' + String(row?.hash === '' ? 'gone' : 'live'))
  await sleep(600)
  await second.client.close()
  second = null

  // THE THIRD BOOT proves the DEFAULT DOCUMENT is applied: with nothing open, the persisted default opens
  // through the shell's POLLED boot open (D-70) and lands on the STAGE MODULE's page (U7a: the operator's document page is
  // `stage-doc`, not the shell's retired `stage-document`).
  // **THE IDS ARE THE NEW OWNER'S, AND THE CLAIM IS THE SAME ONE** (the port's row rewrite): `stage-title` was the shell's
  // page title; `stage-shell-title` is the stage module's title on the page the operator now reads. `stage-edit` was the
  // shell's markdown textarea; the markdown arm is now the module's RENDERED contenteditable `editor-md-surface`, so the row
  // asserts the arm the saved `markdown` mode displays stands (display: block) — the same "the saved editing mode is the one
  // the document opened in" claim, on the surface that mode actually routes to. The stage's own mode LINE
  // (`stage-shell-mode`) is asserted beside it, so the row names the mode as well as the arm.
  third = await boot()
  await sleep(7000)
  let booted = ''
  for (let attempt = 0; attempt < 40; attempt += 1) {
    booted = String((await third.call('provident.get_rendered_html', {})).renderedHtml ?? '')
    if (/id="stage-shell-title"[^>]*>[^<]*Workflow/.test(booted)) break
    await sleep(250)
  }
  // **THE RETIRED PAGE IS ASSERTED INSIDE THESE TWO ROWS SO THE BATTERY KEEPS ITS NINE CHECKS**: the boot route must compose
  // the STAGE's page, never a shell page beside it (the row would pass on the module's title while a stale shell page stood).
  const retiredOnBoot = !/id="stage-document"/.test(booted) && !/id="stage-title"/.test(booted) && !/id="stage-edit"/.test(booted)
    && !/id="stage-mode"/.test(booted) && !/id="stage-rich"/.test(booted) && !/id="stage-view"/.test(booted)
    && !/id="stage-diff"/.test(booted) && !/id="stage-status"/.test(booted) && !/id="stage-conflict"/.test(booted)
  check('the third boot opens the default document',
    /id="stage-shell-title"[^>]*>[^<]*Workflow/.test(booted) && retiredOnBoot,
    JSON.stringify({ title: /id="stage-shell-title"[^>]*>[^<]*Workflow/.test(booted), retiredIdsAbsent: retiredOnBoot }).slice(0, 260))
  check('the third boot starts in the saved editing mode',
    /id="editor-md-surface"[^>]*style="[^"]*display:\s*block/.test(booted)
      && /id="stage-shell-mode"[^>]*>[^<]*mode: markdown/.test(booted)
      && /id="settings-pane-status"[^>]*>[^<]*mode markdown/.test(booted),
    booted.slice(0, 260))
  // **THE THIRD BOOT PORTS THE TREE'S VIEW STATE (U7b)**: the fold the SECOND boot recorded stands painted from
  // `corpus-view` — the folder head reads `▸ Guides` and its members are not drawn — and the Recent section the tree's owner
  // maintains is drawn too. A view state held in a pane-local variable would answer `▾ Guides` here.
  // THE CLAIM IS THE AUTHORED STATE THE BOOT PAINTS FROM THE RECORD: the folder head reads folded and the Recent section
  // (the owner's durable visit order) is drawn. Whether the member ROWS are gone from the assembled DOM is the live battery's
  // row (`verify:rich`'s U7b fold row, RCA-12: a stale copy of an unmounted row can linger in the composed html — D-60 class).
  check('the third boot restores the tree\'s own view state (the Guides folder stays folded, the Recent section stands)',
    /▸ Guides \(\d+\)/.test(booted) && /id="corpus-nav-recent-title"/.test(booted),
    JSON.stringify({ folded: /▸ Guides \(\d+\)/.test(booted), recent: /id="corpus-nav-recent-title"/.test(booted) }).slice(0, 260))
  // **THE CORPUS BLOB IS DURABLE** (SPEC-impact-cascade §1.5 S0-c): the body the SECOND boot edited reads back on the THIRD
  // boot, and `rag_health.revision` is above the first activation's — so the load is the durable corpus, not the authored
  // seed (F2/D-75: a seed load answers the authored body and revision 1).
  const s0ThirdDoc = await third.call('module:astrographer-corpus.rag_get_document', { documentId: 'search' }).catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
  const s0ThirdHealth = await third.call('module:astrographer-corpus.rag_health', {}).catch(() => ({}))
  check('the corpus blob is durable: the third boot reads the second boot\'s edit AND rag_health.revision > 1 (not the seed)',
    s0ThirdDoc.document?.body === s0EditedBody && typeof s0ThirdHealth.revision === 'number' && s0ThirdHealth.revision > 1,
    JSON.stringify({ body: s0ThirdDoc.document?.body, revision: s0ThirdHealth.revision }).slice(0, 240))
  const s0ThirdChunks = (s0ThirdDoc.document?.chunks ?? []).map((row) => String(row?.chunkId) + ':' + String(row?.hash === '' ? 'gone' : 'live'))
  check('C1a: the chunk ledger survives the relaunch (the third boot reads the SAME ids, including the vanished entry — no re-mint)',
    s0SecondChunks.length === 3 && s0ThirdChunks.join(',') === s0SecondChunks.join(',')
      && s0ThirdChunks[s0ThirdChunks.length - 1] === 'search/c1:gone',
    JSON.stringify({ second: s0SecondChunks, third: s0ThirdChunks }).slice(0, 300))
} catch (error) {
  failures.push('template-persist')
  console.error(`[verify-template-persist] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { await first?.client.close() } catch { /* the app exits on stdin end */ }
  try { await second?.client.close() } catch { /* the app exits on stdin end */ }
  try { await third?.client.close() } catch { /* the app exits on stdin end */ }
}

if (failures.length > 0) {
  console.error(`\n[verify-template-persist] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-template-persist] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
