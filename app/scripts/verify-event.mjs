// scripts/verify-event.mjs — the fresh-session event repaint battery.
//
// A module half changes the corpus through a main-half MCP tool. The realm must repaint the panes
// and the stage from the module event, with NO user click and NO Refresh. This runs in its own
// session because the long main-suite sequence changes tab/stage state between checks; the event
// path itself is one open → agent-mutation → repaint sequence.
import { rmSync } from 'node:fs'
import { electronBinary, ROOT, PROFILE, ensureProfileGrant, sdkImport, declareCapabilities, exitWithVerdict } from './lib.mjs'

const CAPS = declareCapabilities('verify-event', { transport: 'stdio', dom: 'none', guard: 'none' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const failures = []
const check = (name, ok, detail) => {
  if (ok) console.log(`  PASS  ${name}`)
  else {
    failures.push(name)
    console.log(`  FAIL  ${name}${detail === undefined ? '' : ` — ${detail}`}`)
  }
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const textOf = (result) => JSON.parse(result.content.find((entry) => entry.type === 'text').text)
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const slotIndex = (html, prefix, text) => {
  const pattern = new RegExp(`<[^>]*id="${prefix}-slot-(\\d+)"[^>]*>\\s*${escapeRegExp(text)}[^<]*<`)
  const match = pattern.exec(html)
  return match === null ? -1 : Number(match[1])
}
const slotShown = (html, prefix, text) => {
  const index = slotIndex(html, prefix, text)
  if (index < 0) return false
  const open = new RegExp(`<[^>]*id="${prefix}-slot-${index}"[^>]*>`).exec(html)?.[0] ?? ''
  return !/class="[^"]*astro-slot-hidden/.test(open) && !/style="[^"]*display:\s*none/.test(open)
}

rmSync(PROFILE, { recursive: true, force: true })
ensureProfileGrant(undefined, GRANT)
const { Client } = await sdkImport('client/index.js')
const { StdioClientTransport } = await sdkImport('client/stdio.js')
const transport = new StdioClientTransport({
  command: electronBinary(),
  args: [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=stdio'],
  cwd: ROOT,
  env: { ...process.env },
  stderr: 'inherit',
})
const client = new Client({ name: 'event-verify', version: '0.5.0' })
const view = async () => textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} })).renderedHtml
const dispatch = async (cssId, event, values) => textOf(await client.callTool({
  name: 'provident.dispatch',
  arguments: { target: { kind: 'cssId', cssId }, event, ...(values === undefined ? {} : { values }) },
}))
const waitFor = async (predicate, timeout = 10000) => {
  const end = Date.now() + timeout
  let last = ''
  while (Date.now() < end) {
    last = await view()
    if (predicate(last)) return last
    await sleep(200)
  }
  return last
}

try {
  await client.connect(transport)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    if ((targets.nodes ?? []).some((node) => node.cssId === 'pane-corpus-doc-nav')) break
    await sleep(250)
  }

  const initial = await view()
  const architecture = slotIndex(initial, 'corpus-nav', 'Architecture')
  check('the tree lists a document', architecture >= 0)
  await dispatch(`corpus-nav-slot-${architecture}`, 'click')
  const opened = await waitFor((html) => /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(html))
  check('a document is open', /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(opened))

  const created = textOf(await client.callTool({
    name: 'module:astrographer-corpus.create_document',
    arguments: { title: 'Event Doc' },
  }))
  check('the agent create succeeded', created.status === 'created', JSON.stringify(created))
  const afterCreate = await waitFor((html) => slotShown(html, 'corpus-nav', 'Event Doc'))
  check('the create repaints the tree on the event', slotShown(afterCreate, 'corpus-nav', 'Event Doc'), afterCreate.slice(0, 300))
  const historyView = await waitFor((html) => html.includes('created: Event Doc'))
  check('the create repaints the history pane on the event', historyView.includes('created: Event Doc'), historyView.slice(0, 300))
  const broker = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { limit: 400 } }))
  const brokerRows = Array.isArray(broker) ? broker : broker.records ?? []
  const createEvent = brokerRows.filter((row) => row.name === 'module:astrographer-corpus.corpus-changed').pop()
  check('the mutation event is a delta', Array.isArray(createEvent?.data?.changed) && createEvent.data.changed.length === 1 && createEvent.data.documents === undefined, JSON.stringify(createEvent?.data ?? {}).slice(0, 200))

  // The subscription must outlive the ready handshake, not only deliver the first post-boot event
  // (the D-24 failure killed it after the boot event). A delayed second mutation proves it.
  await sleep(1200)
  const late = textOf(await client.callTool({
    name: 'module:astrographer-corpus.create_document',
    arguments: { title: 'Event Doc Late' },
  }))
  check('a later agent create succeeded', late.status === 'created', JSON.stringify(late))
  const afterLate = await waitFor((html) => slotShown(html, 'corpus-nav', 'Event Doc Late'))
  check('the subscription survives and repaints a later event',
    slotShown(afterLate, 'corpus-nav', 'Event Doc Late'), afterLate.slice(0, 300))

  const createdSlot = slotIndex(afterCreate, 'corpus-nav', 'Event Doc')
  await dispatch(`corpus-nav-slot-${createdSlot}`, 'click')
  const createdOpen = await waitFor((html) => /id="stage-shell-title"[^>]*>\s*Event Doc\s*</.test(html))
  check('the created document opens on the stage', /id="stage-shell-title"[^>]*>\s*Event Doc\s*</.test(createdOpen))

  const renamed = textOf(await client.callTool({
    name: 'module:astrographer-corpus.rename_document',
    arguments: { documentId: 'event-doc', title: 'Event Doc Renamed' },
  }))
  check('the agent rename succeeded', renamed.status === 'renamed', JSON.stringify(renamed))
  const afterRename = await waitFor((html) => slotShown(html, 'corpus-nav', 'Event Doc Renamed')
    && /id="stage-shell-title"[^>]*>\s*Event Doc Renamed\s*</.test(html))
  check('the rename repaints the tree and the open stage',
    slotShown(afterRename, 'corpus-nav', 'Event Doc Renamed')
      && /id="stage-shell-title"[^>]*>\s*Event Doc Renamed\s*</.test(afterRename))

  const imported = textOf(await client.callTool({
    name: 'module:astrographer-corpus.import_markdown',
    arguments: { markdown: '# Event Import\nBody of the imported note.' },
  }))
  check('the agent import succeeded', (imported.documentIds ?? []).includes('event-import'), JSON.stringify(imported))
  const afterImport = await waitFor((html) => slotShown(html, 'corpus-nav', 'Event Import'))
  check('the import repaints the tree on the event', slotShown(afterImport, 'corpus-nav', 'Event Import'), afterImport.slice(0, 300))

  await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: 'event-doc-late' } })
  const removed = textOf(await client.callTool({
    name: 'module:astrographer-corpus.delete_document',
    arguments: { documentId: 'event-import' },
  }))
  check('the agent delete succeeded', removed.status === 'deleted', JSON.stringify(removed))
  const afterDelete = await waitFor((html) => !slotShown(html, 'corpus-nav', 'Event Import'))
  check('the delete repaints the tree on the event', !slotShown(afterDelete, 'corpus-nav', 'Event Import'))
} catch (error) {
  failures.push('boot/drive')
  console.error(error)
} finally {
  try { await client.close() } catch { /* already closed */ }
}

if (failures.length > 0) {
  console.error(`\n[verify-event] FAILED: ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-event] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
