// scripts/verify.mjs — prove the Astrographer module replica against the RUNNING app.
//
// The check boots the deployed instance and drives only the public MCP surface. It exercises:
//   · the production foundation build (no sample module; menus retained);
//   · module panes, the module stylesheet, the slot pool and the one stage document view;
//   · the client→main calls for open/save;
//   · the module event bus: an MCP-created / imported document repaints the tree without a reload;
//   · the public app aliases, document CRUD/tags, the menus-pane import item and the file dialogue.
//
// TRANSPORT: stdio (deterministic). The HTTP dynamic-tool arm is probed separately.
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { electronBinary, ROOT, PROFILE, RUNTIME, sdkImport, ensureProfileGrant, declareCapabilities, exitWithVerdict } from './lib.mjs'
import { clusterAnswerFixture } from './fixtures/cluster-answer-fixture.mjs'

const CAPS = declareCapabilities('verify', { transport: 'stdio', dom: 'none', guard: 'none' })
void CAPS


// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const failures = []
function check(name, ok, detail) {
  if (ok) console.log(`  PASS  ${name}`)
  else { failures.push(name); console.log(`  FAIL  ${name}${detail === undefined ? '' : ` — ${detail}`}`) }
}
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

function textOf(result) {
  const part = Array.isArray(result?.content) ? result.content.find((item) => item.type === 'text') : undefined
  if (part === undefined) throw new Error(`no text content in ${JSON.stringify(result)}`)
  if (result.isError === true) throw new Error(`tool error: ${part.text}`)
  return JSON.parse(part.text)
}
const tag = (html, id) => (new RegExp(`<[^>]*id="${id}"[^>]*>`).exec(html) ?? [''])[0]
// **A ROW'S TEXT, NOT ITS OPENING TAG**: `tag` answers the element's opening tag (enough for classes and styles), so a row whose
// CONTENT is the claim needs its own reader — the D row states the supervisor's word in content, not in an attribute alone.
const rowText = (html, id) => (new RegExp(`<[^>]*id="${id}"[^>]*>([^<]*)`).exec(html) ?? ['', ''])[1]
const displayed = (html, id, value) => new RegExp(`style="[^"]*display:\\s*${value}`).test(tag(html, id))
function slotIndex(html, prefix, text) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`<[^>]*id="${prefix}-slot-(\\d+)"[^>]*>\\s*${escaped}[^<]*<`).exec(html)
  return match === null ? -1 : Number(match[1])
}
const slotShown = (html, prefix, text) => {
  const index = slotIndex(html, prefix, text)
  if (index < 0) return false
  return !/class="[^"]*astro-slot-hidden/.test(tag(html, `${prefix}-slot-${index}`))
}

async function main() {
  // A fresh profile: the suite creates/renames/deletes documents, so a retained corpus would
  // collide with the next run's ids. The durable-corpus check still exercises the seeded write.
  rmSync(PROFILE, { recursive: true, force: true })
  ensureProfileGrant(undefined, GRANT)
  if (!existsSync(join(RUNTIME, 'main', 'main.mjs'))) throw new Error('[verify] no deployment found — run "npm run deploy" first')
  console.log(`[verify] booting the app over stdio (profile: ${PROFILE})`)
  const { Client } = await sdkImport('client/index.js')
  const { StdioClientTransport } = await sdkImport('client/stdio.js')
  // **THE ENGINE-LESS OVERRIDE IS DECLARED, NEVER IMPLIED (B, 2026-12-20)**: this battery runs the app with NO engine on
  // `3788` at all, and the corpus's commit now REFUSES `engine-required` by default (`workspace.policy.engine`). The override is
  // the battery's own act, printed here so every run says which arms are engine-less; the app's env carries it, and the module
  // reads it at the call. (`verify:gnosis` and `verify:engine-lifecycle` are the batteries with an engine.)
  const ENGINE_LESS_ENV = 'PROVIDENT_ALLOW_ENGINE_LESS'
  process.env[ENGINE_LESS_ENV] = '1'
  console.log(`  ··  ${ENGINE_LESS_ENV}=1 is DECLARED for this whole battery (the engine-less deployment is an explicit act)`)
  const transport = new StdioClientTransport({
    command: electronBinary(),
    args: [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=stdio'],
    cwd: ROOT,
    env: { ...process.env, [ENGINE_LESS_ENV]: '1' },
    stderr: 'inherit',
  })
  const client = new Client({ name: 'astrographer-module-verify', version: '0.3.0' })
  const view = async () => textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
  const dispatch = async (cssId, event, args) => textOf(await client.callTool({
    name: 'provident.dispatch',
    arguments: { target: { kind: 'cssId', cssId }, event, ...(args === undefined ? {} : { args }) },
  }))
  const waitFor = async (label, predicate, timeoutMs = 8_000) => {
    const deadline = Date.now() + timeoutMs
    let last = ''
    while (Date.now() < deadline) {
      const html = (await view()).renderedHtml
      last = html
      if (predicate(html)) return html
      await sleep(200)
    }
    return last
  }
  // **A ROW'S DISPATCH IS POLLED, NEVER A FIXED INTERVAL** (D-61's rule, applied to the id mirror): the main side resolves an
  // authored cssId against the graph the renderer mirrors, and a page/mount re-mint (D-60/D-63) can leave that id unresolvable
  // for a beat — `provident.dispatch` then answers `unresolved target`. A row whose press is IDEMPOTENT (a mode write that
  // re-states the same mode) retries that arm; any other refusal is the row's own and is returned to the caller.
  const dispatchRow = async (cssId, event, args, timeoutMs = 8_000) => {
    const deadline = Date.now() + timeoutMs
    let last = null
    while (Date.now() < deadline) {
      try { return await dispatch(cssId, event, args) } catch (error) {
        last = error
        if (!/unresolved target/.test(String(error?.message ?? error))) throw error
        await sleep(250)
      }
    }
    throw last
  }

  try {
    await client.connect(transport)
    const names = (await client.listTools()).tools.map((tool) => tool.name)
    check('provident.dispatch is published', names.includes('provident.dispatch'), names.join(', '))
    check('the rag tool is published', names.includes('module:astrographer-corpus.rag_list_documents'), names.join(', '))
    check('the edit tool is published', names.includes('module:astrographer-corpus.edit_set_content'), names.join(', '))
    check('the app public alias is published', names.includes('rag.query'), names.filter((name) => name.startsWith('rag.')).join(', '))
    check('the extended app aliases are published', ['rag.search', 'rag.stats', 'rag.journal', 'rag.create', 'rag.export'].every((name) => names.includes(name)), names.filter((name) => name.startsWith('rag.')).join(', '))

    // ---- THE AGENT-READ BUDGET GUARD (DEFECTS D-54/D-55; the U6a guard row) -------------------------------------
    // `provident.get_rendered_html` answers `{renderedHtml, ssrHtml}` under a 1 MB bound. Over it the tool answers a DIGEST
    // with NO `renderedHtml` and `truncated: true`, and every consumer of this suite reads `payload.renderedHtml` — so the
    // FIRST read that crosses the bound kills the run at a row that has nothing to do with panes (`reading 'slice'`), which
    // is exactly how the duplicate pane sets hid (U5: 21 rows lost, no truncation row). `ssrHtml` is 99.5% the SSR adapter's
    // never-purged `<style id="preempt-dynamic-styles">` buffer (D-54), so the budget is spent by the ELEMENT COUNT of the
    // composed graph — every pane a module declares pays into it for the life of the run. This row reads the payload at BOOT
    // and fails loudly, naming both sizes, if the read is truncated: it is the regression net for the ceiling itself.
    const readPayload = textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
    const bootRendered = typeof readPayload.renderedHtml === 'string' ? readPayload.renderedHtml.length : 0
    const bootSsr = typeof readPayload.ssrHtml === 'string' ? readPayload.ssrHtml.length : 0
    const bootPayload = JSON.stringify(readPayload).length
    check('the agent read is under the 1 MB guard (renderedHtml present, not truncated)',
      typeof readPayload.renderedHtml === 'string' && readPayload.renderedHtml !== '' && readPayload.truncated !== true,
      `renderedHtml=${bootRendered} ssrHtml=${bootSsr} payload=${bootPayload} truncated=${String(readPayload.truncated ?? false)}`)
    console.log(`[verify] agent-read payload at boot: renderedHtml=${bootRendered} ssrHtml=${bootSsr} payload=${bootPayload} (the guard is 1000000 bytes of JSON payload)`)

    const census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const rows = Array.isArray(census) ? census : census.modules ?? []
    const censusNames = rows.map((row) => row.name)
    check('the sample demo module is absent (foundation build)', !censusNames.includes('demo'), censusNames.join(', '))
    check('the menus module is present', censusNames.includes('menus'), censusNames.join(', '))
    // **U6b: THE SHELL IS THE APP'S REMAINDER** — `astrographer-app` is DELETED, so the census row that carried the app's
    // activation status is the shell's, and each capability row below names the module that OWNS the declaration now.
    const appStatus = rows.find((row) => row.name === 'astrographer-shell')?.status
    check('module.list projects the activation status', appStatus?.loaded === true && appStatus?.refusal === undefined, JSON.stringify(appStatus))
    const appRow = rows.find((row) => row.name === 'astrographer-shell')
    const corpusCensus = rows.find((row) => row.name === 'astrographer-corpus')
    const gnosisCensus = rows.find((row) => row.name === 'astrographer-gnosis')
    check('the app module is GONE from the census (U6b: the strangler is complete)', !censusNames.includes('astrographer-app'), censusNames.join(', '))
    const workspaceRow = rows.find((row) => row.name === 'workspace')
    check('the foundation sample panes/stage are disabled by deployment', workspaceRow?.status?.loaded === false, JSON.stringify(workspaceRow?.status))
    // A3 — **BOOTED TREE === COMPOSED TREE** (review row A3, the measurable half of plan Q4): the app's census is the one the
    // DEPLOYMENT composed — every artifact under `runtime/modules` is known to the census, the loaded set is that set minus
    // the disabled one, and nothing is loaded that was never deployed. A census that fell back to the foundation's
    // `dist/modules` (the silent path `main.ts` takes when the app root is wrong) cannot satisfy this.
    const deployedArtifacts = readdirSync(join(ROOT, 'runtime', 'modules')).filter((file) => file.endsWith('.json')).map((file) => file.slice(0, -'.json'.length)).sort()
    const deployedCensusNames = rows.map((row) => row.name).sort()
    const loadedNames = rows.filter((row) => row.status?.loaded === true).map((row) => row.name).sort()
    const disabledNames = rows.filter((row) => row.status?.loaded === false).map((row) => row.name).sort()
    // **TILES ADOPTED** (`D-510`/`D-526`: the window layout is a DECLARATION-ONLY module's tree, not an inherited accident).
    // The app's window is the published `tiles` module's `WINDOW_TREE`: `window` (vertical) → `top`, `arrangement`
    // (horizontal: `left`, `stage`, `right`), `bottom`, with the chrome lanes declared at their real child order. The census
    // must LOAD it (adoption is explicit, never by inheritance) and the composed window must show that structure.
    const tilesRow = rows.find((row) => row.name === 'tiles')

    // D-29 CONFIRMATION (`CH-247`'s "two-route design"): the host-composed pane chrome controls are DOM-listener-driven, and
    // an agent could not reach them through `provident.dispatch`. The two-route design would install a graph handler BESIDE
    // the listener — measured here as: the control is a list_targets row WITH handlers, and dispatch answers a result. The
    // control named is the CORPUS module's cross-links pane (U7b: the shell's `pane-crosslinks` retired to it).
    const chromeTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const collapseRow = (chromeTargets.nodes ?? []).find((node) => node.cssId === 'collapse-pane-corpus-crosslinks')
    check('the pane chrome control carries a graph handler (D-29 two-route)', Array.isArray(collapseRow?.handlers) && collapseRow.handlers.length > 0, JSON.stringify({ found: collapseRow !== undefined, handlers: collapseRow?.handlers }))

    check('the tiles module declares the window tree', (tilesRow?.capabilities?.tiles ?? []).some((tile) => tile?.id === 'window') && (tilesRow?.capabilities?.tiles ?? []).some((tile) => (tile?.children ?? []).some((child) => child?.id === 'arrangement')), JSON.stringify((tilesRow?.capabilities?.tiles ?? []).map((tile) => tile?.id)).slice(0, 200))
    const arrangement = (((tilesRow?.capabilities?.tiles ?? [])[0] ?? {}).children ?? []).find((child) => child?.id === 'arrangement')
    check('the arrangement splits left, stage, right', ['left', 'stage', 'right'].every((id) => (arrangement?.children ?? []).some((child) => child?.id === id)), JSON.stringify((arrangement?.children ?? []).map((child) => child?.id)).slice(0, 160))
    check('the census knows exactly the deployed artifacts', deployedCensusNames.join(',') === deployedArtifacts.join(','), JSON.stringify({ census: deployedCensusNames, deployed: deployedArtifacts }).slice(0, 240))
    check('the loaded set is the deployed set minus the disabled one', loadedNames.concat(disabledNames).sort().join(',') === deployedArtifacts.join(',') && loadedNames.length > 0, JSON.stringify({ loaded: loadedNames, disabled: disabledNames }).slice(0, 240))
    const workspaceFamily = (appRow?.capabilities?.families ?? []).find((entry) => entry.root === 'workspace')
    check('the session family is declared', (appRow?.capabilities?.families ?? []).some((entry) => entry.root === 'session' && entry.authority === undefined), JSON.stringify(appRow?.capabilities?.families))
    check('the settings section is declared', (appRow?.capabilities?.settings ?? []).some((entry) => entry.id === 'search' && entry.label === 'Search'), JSON.stringify(appRow?.capabilities?.settings))
    const dialogueKinds = (corpusCensus?.capabilities?.dialogues ?? []).map((entry) => entry.kind).sort().join(',')
    check('the dialogue set covers file, directory and save (the corpus module\'s pickers)', dialogueKinds === 'directory,file,save', dialogueKinds)
    check('the directory and save tools are published', names.includes('module:astrographer-corpus.import_directory') && names.includes('module:astrographer-corpus.export_markdown_file'), names.filter((name) => name.includes('import_directory') || name.includes('export_markdown_file')).join(', '))
    check('the gnosis service is declared (by the gnosis module: the app\'s third declaration is gone)', (gnosisCensus?.capabilities?.services ?? []).some((entry) => entry.name === 'gnosis' && entry.endpoint === 'http://127.0.0.1:3788'), JSON.stringify(gnosisCensus?.capabilities?.services))
    check('the workspace family is declared', workspaceFamily?.root === 'workspace' && workspaceFamily?.durable === true, JSON.stringify(workspaceFamily))
    check('the settings family carries no seed (the constraint creates the record)', workspaceFamily?.record === undefined, JSON.stringify(workspaceFamily))
    check('the settings family admits the agent write', workspaceFamily?.authority === 'module+agent', JSON.stringify(workspaceFamily))
    check('the module declares its main-store address (the corpus module\'s journal)', Array.isArray(corpusCensus?.capabilities?.addresses) && corpusCensus.capabilities.addresses.some((address) => address[0] === 'astrographer-journal'), JSON.stringify(corpusCensus?.capabilities?.addresses))
    check('the data tools are published under the data grant', names.includes('provident.data.write') && names.includes('provident.data.read'), names.filter((name) => name.startsWith('provident.data')).join(', '))
    check('the census carries storage and dialogues (the corpus module\'s durable root)', Array.isArray(corpusCensus?.capabilities?.storage) && corpusCensus.capabilities.storage.some((root) => root.name === 'corpus') && !corpusCensus.capabilities.storage.some((root) => root.name === 'journal') && Array.isArray(corpusCensus?.capabilities?.dialogues) && corpusCensus.capabilities.dialogues.length >= 1, JSON.stringify(corpusCensus?.capabilities ?? {}).slice(0, 200))

    let targets = { nodes: [] }
    const deadline = Date.now() + 30_000
    while (Date.now() < deadline) {
      targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
      if ((targets.nodes ?? []).some((node) => node.cssId === 'pane-corpus-doc-nav')) break
      await sleep(250)
    }
    const ids = (targets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean)
    // THE PANE SET IN THE LIVE GRAPH: the CORPUS module's three content panes (documents, cross-links, history — U7b: the
    // shell's `doc-nav`/`crosslinks`/`history` RETIRED to it), the shell's two remaining panes (search, settings), the
    // template module's editor pane and the gnosis module's four. The app's FOUR DUPLICATE gnosis panes are RETIRED (U6a) —
    // `astrographer-gnosis` owns the engine surface, so the row that used to name `pane-gnosis-{query,status,documents,wikis}`
    // names the module's own ids, and a retired id standing here again would be the duplicate set returning.
    // **U7b: THE SHELL DECLARES TWO PANES ONLY** — its `pane-doc-nav`/`pane-crosslinks`/`pane-history` retired with their
    // forests, paints and actions; the three corpus-content surfaces are `astrographer-corpus`'s own ids.
    for (const pane of ['pane-corpus-doc-nav', 'pane-corpus-crosslinks', 'pane-corpus-history', 'pane-search', 'pane-settings', 'pane-template-editor', 'pane-gnosis-engine-query', 'pane-gnosis-engine-status', 'pane-gnosis-engine-documents', 'pane-gnosis-engine-wikis']) {
      check(`pane ${pane} is in the live graph`, ids.includes(pane), ids.filter((id) => id.startsWith('pane-')).join(', '))
    }
    // CH-212..216: the foundation composes the menus pane's chrome (head row, title slot, drops and
    // resize strip); the app's own panes stay the legacy authored arm.
    check('the foundation chrome composes the menus pane', ids.includes('pane-head-pane-menus') && ids.includes('title-slot-pane-menus') && ids.includes('resize-pane-menus') && ids.some((id) => id.startsWith('move-pane-menus-')), ids.filter((id) => id.includes('menus')).join(', '))
    // The app's panes are the content-only arm: the host composes their container/chrome and the
    // module fills the title/body slots (the "pane/zone control reimplementation").
    check('the app panes use the host-composed chrome', ['pane-head-pane-corpus-doc-nav', 'title-slot-pane-corpus-doc-nav', 'resize-pane-corpus-doc-nav', 'move-pane-search-left'].every((id) => ids.includes(id)), ids.filter((id) => id.includes('corpus-doc-nav') || id.includes('pane-search')).join(', '))
    const paneTitle = await waitFor('pane-title-text', (html) => /id="corpus-doc-nav-head"[^>]*>\s*Corpus · Documents\s*</.test(html))
    check('the corpus pane title is the module content', /id="corpus-doc-nav-head"[^>]*>\s*Corpus · Documents\s*</.test(paneTitle), paneTitle.slice(0, 200))

    const initial = await waitFor('initial', (html) => slotIndex(html, 'corpus-nav', 'Architecture') >= 0
      && displayed(html, 'tabs-landing-page', 'block') && displayed(html, 'stage-doc', 'none'))
    // TILES ADOPTED (`D-510`): the published module's WINDOW_TREE is the composed window — `window` (vertical) with the
    // `top` / `arrangement` / `bottom` bands present in the rendered boot snapshot.
    check('the composed window carries the declared bands', ['top', 'bottom'].every((id) => initial.includes('id="' + id + '"')), JSON.stringify({ top: initial.includes('id="top"'), bottom: initial.includes('id="bottom"') }))
    check('the landing page starts visible', displayed(initial, 'tabs-landing-page', 'block'))
    // **U7a: THE SHELL AUTHORS NO DOCUMENT PAGE AT ALL** — the operator's document page is the stage module's (`stage-doc`),
    // so the shell's retired `stage-document` page is gone from the composed app (a page standing beside the owner's would be
    // a second writer with stale content). The stage's page starts hidden, exactly as the shell's did.
    check('the shell authors no document page (the stage module owns the operator\'s page)', !initial.includes('id="stage-document"'), initial.slice(0, 200))
    check('the stage module\'s document page starts hidden', displayed(initial, 'stage-doc', 'none'), initial.slice(0, 200))
    check('the foundation landing tab targets the app page', initial.includes('target="tabs-landing-page"'))
    check('no sample demo page is rendered', !initial.includes('id="counter-card"') && !initial.includes('id="gutter-card"') && !initial.includes('id="echo-card"') && !initial.includes('id="theme-card"'))
    // U6b: the item is the CORPUS module's (`import_markdown`, its own declared tool); the app's duplicate item retired.
    check('the File menu carries the corpus module\'s import item', initial.includes('role="module:astrographer-corpus.import_markdown"'))
    check('the module stylesheet is composed', initial.includes('.astro-row') && initial.includes('astro-row'))
    const architectureSlot = slotIndex(initial, 'corpus-nav', 'Architecture')
    check('the module-rendered tree lists a document', architectureSlot >= 0, initial.slice(0, 300))
    const renderedTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    // **THE ROW'S HANDLER IS THE TREE OWNER'S (U7b)**: the row the operator presses is `corpus-nav-slot-<n>` and its handler
    // is `corpus-nav-row` — the shell's `nav-row` retired with its pane, so the click's action and the row's handler are one
    // name on one module.
    check('the rendered rows are real graph targets', (renderedTargets.nodes ?? []).some((node) => node.cssId === 'corpus-nav-slot-0' && (node.handlers ?? []).some((handler) => handler.name === 'corpus-nav-row')), JSON.stringify((renderedTargets.nodes ?? []).filter((node) => String(node.cssId ?? '').startsWith('corpus-nav-slot')).slice(0, 2)))

    // Open a document: the tree's owner emits its own quiet PICK (U7b), the shell — which owns `session.current` — receives
    // it and opens the document on its own `document-open` route, and the STAGE module adopts that (U7a) and paints the
    // operator's page. The default setting is `read`, so the arm that stands is the stage's read surface.
    await dispatch(`corpus-nav-slot-${architectureSlot}`, 'click')
    // **THE OPERATOR'S OPEN LANDS ON THE DECLARED `stage-doc` PAGE** (U7a): the stage keeps one document page and re-authors it
    // per open, exactly as its own `stage_set` door does; the runtime page (`stage-runtime-<id>`) stays the RUNTIME template's
    // (the agent's `stage_set {runtime:true}`), so the operator's route has one page, one owner, one paint.
    const architecturePage = 'stage-doc'
    const afterOpen = await waitFor('open', (html) => displayed(html, architecturePage, 'block') && /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(html))
    check('the tree opens the document on the stage module\'s page', displayed(afterOpen, architecturePage, 'block'))
    check('the landing is hidden', displayed(afterOpen, 'tabs-landing-page', 'none'))
    check('the stage module composes the operator\'s document page with its title', /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(afterOpen))
    check('the shell\'s retired document page ids stand nowhere on the operator\'s route',
      ['stage-title', 'stage-summary', 'stage-mode-text', 'stage-mode', 'stage-edit', 'stage-rich', 'stage-view', 'stage-diff', 'stage-diff-toggle', 'stage-undo', 'stage-redo', 'stage-overwrite', 'stage-status', 'stage-conflict']
        .every((id) => !new RegExp('id="' + id + '"').test(afterOpen)),
      JSON.stringify(['stage-title', 'stage-edit', 'stage-mode', 'stage-rich', 'stage-view', 'stage-diff', 'stage-status', 'stage-conflict'].map((id) => id + '=' + new RegExp('id="' + id + '"').test(afterOpen))))
    check('the mode the operator reads is the SETTING\'s (the stage\'s page names it beside the record)',
      /id="stage-shell-mode"[^>]*>[^<]*mode: read \(setting: read/.test(afterOpen), (/id="stage-shell-mode"[^>]*>[^<]*/.exec(afterOpen) ?? [''])[0].slice(0, 200))
    check('the cross-links follow the document', afterOpen.includes('Links of Architecture'))
    // ---- S2: THE DOCUMENT PAGE'S CHROME — CORNER OVERLAYS, A LEDE SUMMARY, A DIVIDER -----------------------------
    // The operator's words: the mode/status lines "take up too much vertical space". So they become SMALL-FONT OVERLAYS
    // that cost NO layout height, the summary gets its own look, and a separator divides the title/summary block from the
    // body. THE IDS AND THE CONTENT DO NOT MOVE (the batteries and every caller pin them): what changes is PLACEMENT,
    // which is the module sheet's business — so neither chip, nor the row, nor the divider carries an inline style.
    // The ENVELOPE half of the claim is here (authored nodes, order, classes, sheet rules, `list_targets`); the GEOMETRY
    // is `verify:rich`'s (a node suite has no layout, RCA-12).
    const s2Targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const s2Ids = (s2Targets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean)
    for (const id of ['stage-shell-overlays', 'stage-shell-mode', 'stage-shell-status', 'stage-shell-divider', 'stage-shell-summary', 'stage-shell-title']) {
      check(`S2: '${id}' is an authored list_targets row (no hand-written DOM)`, s2Ids.includes(id), s2Ids.filter((held) => held.startsWith('stage-shell')).join(', '))
    }
    // THE ORDER IS THE CLAIM: title < summary < divider < the body's read surface. And the overlay row is the page's LAST
    // node, because a `bottom: 0` sticky box pins to the scrollport only while its own place in the flow is BELOW the fold
    // (measured: authored right after the summary it sits at the TOP corners and scrolls away — see the live battery).
    const s2At = (id) => afterOpen.indexOf('id="' + id + '"')
    check('S2: the page order is title < summary < divider < the read surface',
      s2At('stage-shell-title') >= 0 && s2At('stage-shell-title') < s2At('stage-shell-summary')
        && s2At('stage-shell-summary') < s2At('stage-shell-divider') && s2At('stage-shell-divider') < s2At('stage-shell-read'),
      JSON.stringify({ title: s2At('stage-shell-title'), summary: s2At('stage-shell-summary'), divider: s2At('stage-shell-divider'), read: s2At('stage-shell-read') }))
    check('S2: the divider is an authored <hr> (a void element, no closing tag)',
      /<hr[^>]*id="stage-shell-divider"/.test(afterOpen), tag(afterOpen, 'stage-shell-divider').slice(0, 200))
    check('S2: the overlay row stands AFTER every body surface (a bottom-sticky row must sit at the flow\'s end to pin)',
      s2At('stage-shell-overlays') > s2At('stage-shell-read') && s2At('stage-shell-overlays') > s2At('editor-html-source'),
      JSON.stringify({ overlays: s2At('stage-shell-overlays'), read: s2At('stage-shell-read'), htmlSource: s2At('editor-html-source') }))
    // THE TWO CHIPS ARE INSIDE THE ONE ROW, in that order: the row is the sticky/zero-height box, the chips are its
    // absolutely-positioned children (left and right), so ONE authored node costs the vertical space of none.
    check('S2: the mode and status chips are authored INSIDE the overlay row (mode first, then status)',
      /<div[^>]*id="stage-shell-overlays"[^>]*>\s*<div[^>]*id="stage-shell-mode"[^>]*>[^<]*mode: [^<]*<\/div>\s*<div[^>]*id="stage-shell-status"[^>]*>[^<]*<\/div>/.test(afterOpen),
      afterOpen.slice(Math.max(0, s2At('stage-shell-overlays') - 20), Math.max(0, s2At('stage-shell-overlays') - 20) + 420))
    // THE CONTENT IS UNCHANGED (byte for byte, the two authored lines' vocabulary): the mode names the page mode AND the
    // setting's value, and any refusal, in the same words the row above has always asserted; the status is the stage's
    // own status vocabulary (the open, a surface flip, a mode request/refusal).
    check('S2: the mode chip keeps its exact content (page mode + the setting + any refusal)',
      /id="stage-shell-mode"[^>]*>[^<]*mode: read \(setting: read/.test(afterOpen), (/id="stage-shell-mode"[^>]*>[^<]*/.exec(afterOpen) ?? [''])[0].slice(0, 200))
    check('S2: the status chip keeps the stage\'s status line (opened <id> / surface <arm> / mode <request|refusal> / ready)',
      /id="stage-shell-status"[^>]*>[^<]*(opened architecture|surface wysiwyg|surface source|mode |ready|refused)/.test(afterOpen),
      (/id="stage-shell-status"[^>]*>[^<]*/.exec(afterOpen) ?? [''])[0].slice(0, 200))
    check('S2: the mode and status chips carry NO inline style (placement and the font are the module sheet\'s)',
      !/\sstyle="/.test(tag(afterOpen, 'stage-shell-mode')) && !/\sstyle="/.test(tag(afterOpen, 'stage-shell-status')),
      JSON.stringify({ mode: tag(afterOpen, 'stage-shell-mode'), status: tag(afterOpen, 'stage-shell-status') }).slice(0, 320))
    check('S2: the overlay row and the divider carry NO inline style either',
      !/\sstyle="/.test(tag(afterOpen, 'stage-shell-overlays')) && !/\sstyle="/.test(tag(afterOpen, 'stage-shell-divider')),
      JSON.stringify({ row: tag(afterOpen, 'stage-shell-overlays'), divider: tag(afterOpen, 'stage-shell-divider') }).slice(0, 320))
    check('S2: the chips carry the overlay classes (the mode one is the left chip, the status one the right)',
      /class="[^"]*stage-overlay-mode/.test(tag(afterOpen, 'stage-shell-mode')) && /class="[^"]*stage-overlay-status/.test(tag(afterOpen, 'stage-shell-status')),
      JSON.stringify({ mode: tag(afterOpen, 'stage-shell-mode'), status: tag(afterOpen, 'stage-shell-status') }).slice(0, 320))
    check('S2: the row carries the overlays class and the summary carries its own lede class',
      /class="[^"]*stage-overlays/.test(tag(afterOpen, 'stage-shell-overlays')) && /class="[^"]*stage-summary/.test(tag(afterOpen, 'stage-shell-summary')),
      JSON.stringify({ row: tag(afterOpen, 'stage-shell-overlays'), summary: tag(afterOpen, 'stage-shell-summary') }).slice(0, 320))
    // THE SUMMARY IS STILL A <p> (the block's shape is not an overhaul): the lede look is a class, not a tag change.
    check('S2: the summary is still a <p> carrying its lede class', /<p[^>]*id="stage-shell-summary"/.test(afterOpen), tag(afterOpen, 'stage-shell-summary').slice(0, 200))
    // THE SHEET IS THE MODULE'S, COMPOSED (no per-element inline style): the four rules the geometry rests on are in the
    // composed stylesheet — the sticky zero-height row, the two chips, the lede summary and the divider.
    check('S2: the module sheet carries the overlay / summary / divider rules (styling is authored, not hand-written DOM)',
      ['.stage-overlays', 'position:sticky', 'bottom:0', 'pointer-events:none', '.stage-overlay-mode', '.stage-overlay-status',
        '.stage-summary', 'font-style:italic', 'max-width:62ch', '.stage-divider'].every((fragment) => afterOpen.includes(fragment)),
      JSON.stringify({ overlays: afterOpen.includes('.stage-overlays'), sticky: afterOpen.includes('position:sticky'), summary: afterOpen.includes('.stage-summary'), divider: afterOpen.includes('.stage-divider') }))
    // ---- S2b: THE CHIPS MOVE INTO THE MARGIN AND THE PAGE FILLS THE STAGE ----------------------------------------
    // The operator's follow-up to S2: *"Move the overlay status/mode closer to the margin and make the stage take
    // 100% of vertical available space so the overlay doesn't always overlap the bottom text line."* Two causes, one
    // fix each: the page was only as tall as its content (a SHORT document's card stopped mid-stage, so the overlay
    // had no bottom edge to sit on and the last line had nothing under it but the chips), and the chips were
    // positioned at the TEXT COLUMN's edges. The envelope half — the page's fill CLASS, the body surfaces' inset
    // class and the three sheet rules — is here; the geometry is `verify:rich`'s (a node suite has no layout, RCA-12).
    // Nothing is inlined: the fill is `box-sizing: border-box` (which is the whole answer to the old calc() overflow
    // — a content-box min-height adds the card's 2rem padding + 2px border ON TOP of the figure) and the insets are
    // the sheet's, so no authored row grows on every paint or in every agent read (D-54/1 MB guard).
    const s2bPageTag = tag(afterOpen, 'stage-doc')
    check('S2b: the document page carries the fill class (the fill is the sheet\'s, not an inline style)',
      /class="[^"]*stage-doc-page/.test(s2bPageTag), s2bPageTag.slice(0, 240))
    check('S2b: the page carries NO inline fill — `box-sizing` / `min-height` / `padding-bottom` are the sheet\'s',
      !/min-height|box-sizing|padding-bottom/.test(s2bPageTag), s2bPageTag.slice(0, 240))
    check('S2b: the module sheet makes the page FILL the stage (border-box, min-height:100%)',
      /\.stage-doc-page\{[^}]*box-sizing:border-box/.test(afterOpen) && /\.stage-doc-page\{[^}]*min-height:100%/.test(afterOpen),
      (/\.stage-doc-page\{[^}]*\}/.exec(afterOpen) ?? [''])[0].slice(0, 240))
    // THE CHIPS LEAVE THE TEXT COLUMN: both are positioned PAST the content box (`left`/`right` negative), so they
    // align with the page's edge instead of the first/last character of a line. The row and the chips still carry
    // `pointer-events: none` and the 0.7rem type (the S2 rows above pin both).
    check('S2b: the sheet insets both chips PAST the content edge (the mode chip left, the status chip right)',
      /\.stage-overlay-mode\{[^}]*left:-[0-9.]+rem/.test(afterOpen) && /\.stage-overlay-status\{[^}]*right:-[0-9.]+rem/.test(afterOpen),
      JSON.stringify([(/\.stage-overlay-mode\{[^}]*\}/.exec(afterOpen) ?? [''])[0], (/\.stage-overlay-status\{[^}]*\}/.exec(afterOpen) ?? [''])[0]]).slice(0, 240))
    check('S2b: the sheet gives the body region its bottom inset (≥ the chip height + a gap, past the content edge)',
      /\.stage-doc-page \.stage-body\{[^}]*padding-bottom:[0-9.]+rem/.test(afterOpen),
      (/\.stage-doc-page \.stage-body\{[^}]*\}/.exec(afterOpen) ?? [''])[0].slice(0, 240))
    // EVERY SURFACE THAT CAN STAND AS THE BODY carries the inset class, keeps its own class, and carries NO inline
    // inset: the two read arms, the two rendered arms and the two source arms — one sheet rule, six authored nodes.
    const s2bBodies = ['stage-shell-read', 'editor-html-read', 'editor-md-surface', 'editor-md-source', 'editor-html-surface', 'editor-html-source']
    check('S2b: every body surface carries the inset class and NO inline inset',
      s2bBodies.every((id) => /class="[^"]*stage-body/.test(tag(afterOpen, id)) && !/padding-bottom/.test(tag(afterOpen, id))),
      JSON.stringify(s2bBodies.map((id) => ({ id, cls: (/class="[^"]*"/.exec(tag(afterOpen, id)) ?? [''])[0].slice(0, 60), inline: tag(afterOpen, id).includes('padding-bottom') }))).slice(0, 420))
    // ---- S2c: THE CHIPS LAND ON THE STAGE'S BOTTOM EDGE, NOT THE CONTENT'S ----------------------------------------
    // The operator's report against S2/S2b: *"the chips still render at the bottom of the displayed BODY, not the bottom
    // of the entire STAGE"*. The cause is S2's recorded limit, measured: a `bottom: 0` STICKY box only shifts while its
    // own flow position is BELOW the fold, so on a short page the row rested at the content's end — 60 px above the
    // stage's bottom edge — with the card's unused fill standing under the chips. The fix is three sheet facts, no new
    // authored element: the PAGE is a flex COLUMN that already fills the scrollport, the ROW takes the free space with
    // `margin-top: auto` (so its flow position is the page's content bottom — below the fold on a short page, where
    // sticky can pin it, and the flow's end on a long one), and the page carries NO bottom padding (the sticky box is
    // clamped to its containing block, so the card's 1rem bottom padding was the 17 px that stopped the chips short at
    // the very end of a long page). The geometry is `verify:rich`'s S2c block (a node suite has no layout, RCA-12).
    check('S2c: the module sheet makes the document page a flex COLUMN while the host says it is shown (so the overlay row can claim the free space)',
      /\.stage-doc-page\[style\*="display: block"\]\{[^}]*display:flex!important/.test(afterOpen) && /\.stage-doc-page\[style\*="display: block"\]\{[^}]*flex-direction:column/.test(afterOpen),
      (/\.stage-doc-page\[style\*="display: block"\]\{[^}]*\}/.exec(afterOpen) ?? [''])[0].slice(0, 260))
    check('S2c: the sheet gives the page NO bottom padding (the sticky row is clamped to the containing block, so the card\'s padding is what stopped the chips short)',
      /\.stage-doc-page\{[^}]*padding-bottom:0/.test(afterOpen),
      (/\.stage-doc-page\{[^}]*\}/.exec(afterOpen) ?? [''])[0].slice(0, 260))
    check('S2c: the sheet puts the overlay row at the page\'s content bottom (`margin-top:auto`) so a SHORT page\'s row stands below the fold',
      /\.stage-overlays\{[^}]*margin-top:auto/.test(afterOpen),
      (/\.stage-overlays\{[^}]*\}/.exec(afterOpen) ?? [''])[0].slice(0, 260))
    check('S2c: the surface toggle keeps its shrink-to-fit width as a flex item (`align-self:flex-start`)',
      /\.stage-surface-toggle\{[^}]*align-self:flex-start/.test(afterOpen),
      (/\.stage-surface-toggle\{[^}]*\}/.exec(afterOpen) ?? [''])[0].slice(0, 220))
    // **BOTH DOCUMENT KEYS NAME THE SAME PAGE** (the shell's declared `doc-current` row and the stage's `stage-doc` row): the
    // row asserts that ONE row targeting the stage's page stands active, which is the operator's "my document's tab is the
    // one I am looking at" — never that a particular module's row id won.
    const tabRows = [...afterOpen.matchAll(/<[^>]*target="stage-doc"[^>]*>/g)].map((match) => match[0])
    const tabTag = tabRows.find((row) => row.includes('active="true"')) ?? null
    check('the document tab is active', tabTag !== null, JSON.stringify(tabRows.map((row) => row.slice(0, 120))).slice(0, 320))
    await sleep(400)
    const sessionRead = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['session'] } }))
    check('the session family records the open document', sessionRead.value?.current?.value === 'architecture', JSON.stringify(sessionRead).slice(0, 260))

    // **THE RECENT SECTION IS THE TREE'S OWN (U7b)**: the shell drew it from `session.recent`; the tree's owner now keeps
    // the visit order in its OWN module-only family (`corpus-view`) and draws the section in its own pane, so the shell
    // holds no second copy of a list it does not paint.
    const recentNav = await waitFor('corpus-nav-recent', (html) => html.includes('id="corpus-nav-recent-title"'))
    check('the corpus tree lists the recent documents', /<[^>]*id="corpus-recent-slot-0"[^>]*>\s*Architecture\s*</.test(recentNav), recentNav.slice(0, 260))
    check('the folder header carries its member count', /▾ Guides \(\d+\)/.test(recentNav), recentNav.slice(0, 260))
    const workflowSlot = slotIndex(recentNav, 'corpus-nav', 'Workflow')
    check('the tree still lists the workflow document', workflowSlot >= 0, String(workflowSlot))
    await dispatch(`corpus-nav-slot-${workflowSlot}`, 'click')
    const afterWorkflow = await waitFor('workflow-open', (html) => /id="stage-shell-title"[^>]*>\s*Workflow\s*</.test(html))
    const architectureRecent = slotIndex(afterWorkflow, 'corpus-recent', 'Architecture')
    check('the recent list follows the latest open', architectureRecent >= 1, String(architectureRecent))
    if (architectureRecent >= 0) await dispatch(`corpus-recent-slot-${architectureRecent}`, 'click')
    const backToArchitecture = await waitFor('recent-open', (html) => /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(html))
    check('the recent row opens its document', /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(backToArchitecture), backToArchitecture.slice(0, 200))
    // THE TREE'S VIEW STATE IS THE OWNER'S FAMILY (U7b): the visit order the row above just changed is READ BACK from
    // `corpus-view`, so the list is a record, not a pane-local memory.
    let viewRecord = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['corpus-view'] } }))
      const recentHeld = held.value?.recent
      const list = recentHeld !== null && typeof recentHeld === 'object' && 'value' in recentHeld ? recentHeld.value : recentHeld
      // THE STORE PROJECTS AN ARRAY MEMBER'S ITEMS as `{_tier, value}` records, so each entry is unwrapped before it is read
      // as an id (the value the module wrote is the plain string).
      viewRecord = Array.isArray(list) ? list.map((entry) => (entry !== null && typeof entry === 'object' && 'value' in entry ? entry.value : entry)) : null
      if (viewRecord !== null && viewRecord[0] === 'architecture') break
      await sleep(200)
    }
    check('the tree\'s own family records the visit order (corpus-view.recent, one writer)', Array.isArray(viewRecord) && viewRecord[0] === 'architecture' && viewRecord.includes('workflow'), JSON.stringify(viewRecord).slice(0, 200))

    // Search repaints the slot pool.
    await dispatch('search-input', 'input', ['storage'])
    const searched = await waitFor('search', (html) => slotShown(html, 'search', 'Storage'))
    check('search reveals the matching document', slotShown(searched, 'search', 'Storage'))
    check('search hides a non-match', !slotShown(searched, 'search', 'Workflow'))
    check('the result count is reported', searched.includes('1 result'))


    // Edit in the stage: the SETTINGS mode option routes the operator's page to the module's rendered markdown surface
    // (U7a: the shell's own `stage-mode` cycle button and `stage-edit` textarea are RETIRED — the mode is the setting's and
    // the surface is the module's), and the edit is written by the shell's save route from what the editor reports.
    const modeOnClick = await dispatchRow('settings-stage-mode-markdown', 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
    const modeOn = await waitFor('stage-markdown', (html) => displayed(html, 'editor-md-surface', 'block'))
    check('the settings mode option routes the operator\'s document to the rendered markdown surface',
      modeOnClick?.status !== 'unresolved' && displayed(modeOn, 'editor-md-surface', 'block') && displayed(modeOn, 'stage-shell-read', 'none'), modeOn.slice(0, 200))
    check('the mode line follows the setting the option wrote', /id="stage-shell-mode"[^>]*>[^<]*mode: markdown \(setting: markdown/.test(modeOn), (/id="stage-shell-mode"[^>]*>[^<]*/.exec(modeOn) ?? [''])[0].slice(0, 200))
    const edited = await dispatch('editor-md-surface', 'input', ['<p>Edited home via the module editor.</p>'])
    check('the editor writes the view', edited.renderedHtml.includes('Edited home via the module editor.'))
    const corpusFile = join(PROFILE, 'modules', 'astrographer-corpus', 'corpus', 'corpus.json')
    let persisted = false
    for (let attempt = 0; attempt < 30; attempt += 1) {
      try { persisted = readFileSync(corpusFile, 'utf8').includes('Edited home via the module editor.') } catch { persisted = false }
      if (persisted) break
      await sleep(100)
    }
    check('the module storage door persisted the edit', persisted, corpusFile)
    // The audit journal is a MAIN-STORE record (D-467): the main half's ctx.store is the host's
    // profile store, so the journal lives in provident-profile.json, not the module storage jail.
    const profileFile = join(PROFILE, 'provident-profile.json')
    const profileText = existsSync(profileFile) ? readFileSync(profileFile, 'utf8') : ''
    check('the journal is a main-store record', profileText.includes('astrographer-journal') && profileText.includes('edited'), profileFile)
    const profile = JSON.parse(profileText)
    const realmImage = typeof profile.realm === 'string' ? JSON.parse(profile.realm) : null
    check('the settings record exists with the repair default', realmImage?.workspace?.topK === 10, JSON.stringify(realmImage?.workspace))
    const noted = textOf(await client.callTool({ name: 'module:astrographer-corpus.journal_append', arguments: { action: 'noted', title: 'Shape check' } }))
    check('a valid journal note is appended', noted.status === 'appended' && typeof noted.opId === 'string' && noted.opId.startsWith('op-'), JSON.stringify(noted))
    const refusedNote = textOf(await client.callTool({ name: 'module:astrographer-corpus.journal_append', arguments: { action: 42, title: 'Bad' } }))
    check('the journal shape constraint refuses an invalid entry', refusedNote.status === 'refused' && refusedNote.reason === 'journal-shape' && String(refusedNote.message).includes("'action'"), JSON.stringify(refusedNote))
    const journalAfter = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_journal', arguments: { limit: 10 } }))
    check('the refused entry did not enter the journal', !(journalAfter.entries ?? []).some((row) => row.title === 'Bad'), JSON.stringify(journalAfter).slice(0, 200))
    const readBack = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    check('the UI edit reached the main half', readBack.document?.body === 'Edited home via the module editor.', JSON.stringify(readBack).slice(0, 200))

    // The page diff is the corpus module's tool (the shell's own diff view retired with its document page — the operator's
    // page is the stage's, which owns no diff surface; `rag_diff` stays the agent's and the reference's door).
    const diffTool = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_diff', arguments: { before: 'alpha\nbeta\ngamma', after: 'alpha\nBETA\ngamma\ndelta' } }))
    check('rag_diff reports the line changes', diffTool.status === 'compared' && diffTool.added === 2 && diffTool.removed === 1 && (diffTool.lines ?? []).some((row) => row.kind === 'add' && row.text === 'delta'), JSON.stringify(diffTool).slice(0, 260))
    // THE RETIRED DIFF SURFACE ANSWERS NO ACTION: an id no module authors resolves to no target at all (the target
    // resolution IS the action's door), so a dispatch here is the proof the control is gone rather than merely hidden.
    const retiredDiff = await dispatch('stage-diff-toggle', 'click').then((answer) => ({ answer })).catch((error) => ({ error: String(error?.message ?? error) }))
    check('the retired diff control resolves to no target (no action stands behind it)',
      retiredDiff.error !== undefined && /unresolved target/.test(String(retiredDiff.error)), JSON.stringify(retiredDiff).slice(0, 220))
    await dispatch('search-input', 'input', ['module editor'])
    const found = await waitFor('search-after-edit', (html) => slotShown(html, 'search', 'Architecture'))
    check('search sees the edit', slotShown(found, 'search', 'Architecture'))

    // The module's render function emits its own onRender event on the module bus.
    const journal = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { limit: 400 } }))
    const journalRows = Array.isArray(journal) ? journal : journal.records ?? []
    check('the render function emits the pipeline render event', journalRows.some((row) => row.name === 'module:astrographer-shell.render'), String(journalRows.length))

    // The template pane and the gnosis surface — THE MODULE'S OWN PANES (U6a: the app's four duplicates are retired, so
    // this drives `astrographer-gnosis`'s `gnosis-engine-query-input` / `-submit` and reads its painted line, not the app's).
    const validated = await dispatch('template-validate', 'click')
    check('the template validates', validated.renderedHtml.includes('valid'))
    await dispatch('gnosis-engine-query-input', 'input', ['architecture'])
    await dispatch('gnosis-engine-query-submit', 'click')
    const gnosis = await waitFor('gnosis-answer', (html) => /engine: Unreachable|refused: service-unreachable|result\(s\)/.test(html))
    check('the gnosis surface answers honestly', /engine: Unreachable|refused: service-unreachable|result\(s\)/.test(gnosis), gnosis.slice(0, 260))
    const gnosisStatusTool = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_status', arguments: {} }))
    check('the gnosis status tool settles on its first call (a promise answer is awaited)', gnosisStatusTool.status === 'answered' && gnosisStatusTool.engine !== undefined, JSON.stringify(gnosisStatusTool).slice(0, 240))
    const gnosisQueryDown = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_query', arguments: { query: 'architecture', fresh: true } }))
    check('the gnosis query tool settles to its refusal (never a pending marker)', gnosisQueryDown.status === 'answered' || gnosisQueryDown.status === 'refused', JSON.stringify(gnosisQueryDown).slice(0, 240))
    const gnosisStreamDown = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_stream', arguments: { query: 'architecture' } }))
    check('the gnosis stream tool settles (a refusal with no bridge, never a pending marker)', gnosisStreamDown.status === 'refused' || Array.isArray(gnosisStreamDown.chunks), JSON.stringify(gnosisStreamDown).slice(0, 240))
    // The gnosis PANES (status/documents/wikis) paint honestly with no engine — the MODULE's three, on its own element ids.
    // **U6b REVERTS THE U6a STIMULUS WORKAROUND**: the module's documents/wikis panes have a BOOT READ now
    // (`loadEngineDocuments()`/`loadEngineWikis()` after `paintAll()`), so the panes' honest empty state is reached with NO
    // control driven first — this row proves the boot read, and it would fail if the read were removed (the pane would still
    // say "no documents"/"no wikis", the seed, instead of the read's answer).
    const gnosisPanes = await waitFor('gnosis-panes', (html) => /id="gnosis-engine-status-line"[^>]*>[^<]*engine: Unreachable|id="gnosis-engine-status-line"[^>]*>[^<]*refused:/.test(html))
    check('the gnosis status pane paints the honest refusal', /id="gnosis-engine-status-line"[^>]*>[^<]*(engine: Unreachable|refused:)/.test(gnosisPanes), gnosisPanes.slice(0, 240))
    const gnosisEmptyPanes = await waitFor('gnosis-empty-panes', (html) => /id="gnosis-engine-doc-empty"/.test(html) && /id="gnosis-engine-wiki-empty"/.test(html), 6_000)
    check('the documents/wikis panes were READ at boot (no Refresh pressed: the pane answers the read, not the seed)',
      /id="gnosis-engine-doc-empty"[^>]*>[^<]*unavailable/.test(gnosisEmptyPanes) && /id="gnosis-engine-wiki-empty"[^>]*>[^<]*unavailable/.test(gnosisEmptyPanes),
      (/id="gnosis-engine-doc-empty"[^>]*>([^<]*)/.exec(gnosisEmptyPanes) ?? [])[1] + ' | ' + (/id="gnosis-engine-wiki-empty"[^>]*>([^<]*)/.exec(gnosisEmptyPanes) ?? [])[1])
    check('the gnosis documents pane paints its empty state', /id="gnosis-engine-doc-empty"[^>]*>[^<]*(no documents|unavailable)/.test(gnosisEmptyPanes), gnosisEmptyPanes.slice(0, 240))
    check('the gnosis wikis pane paints its empty state', /id="gnosis-engine-wiki-empty"[^>]*>[^<]*(no wikis|unavailable)/.test(gnosisEmptyPanes), gnosisEmptyPanes.slice(0, 240))

    // The engine CRUD surface (the live battery drives the answering path; here the arg guards).
    const wikiUnnamed = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_wiki_create', arguments: {} }))
    check('gnosis_wiki_create refuses a nameless wiki', wikiUnnamed.status === 'refused' && wikiUnnamed.reason === 'wiki-malformed', JSON.stringify(wikiUnnamed))
    const docNoId = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_document_get', arguments: {} }))
    check('gnosis_document_get refuses a missing documentId', docNoId.status === 'refused' && docNoId.reason === 'document-unknown', JSON.stringify(docNoId))
    const docNoUpdate = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_document_update', arguments: {} }))
    check('gnosis_document_update refuses a missing documentId', docNoUpdate.status === 'refused' && docNoUpdate.reason === 'document-unknown', JSON.stringify(docNoUpdate))
    const docNoCreate = textOf(await client.callTool({ name: 'module:astrographer-gnosis.gnosis_document_create', arguments: {} }))
    check('gnosis_document_create refuses a missing title', docNoCreate.status === 'refused' && docNoCreate.reason === 'document-malformed', JSON.stringify(docNoCreate))
    const aliasCensus = (await client.listTools()).tools.map((tool) => tool.name)
    check('the engine CRUD aliases are public', ['rag.gnosis_wikis', 'rag.gnosis_documents', 'rag.gnosis_document_create', 'rag.gnosis_document_update', 'rag.gnosis_document_delete'].every((name) => aliasCensus.includes(name)), JSON.stringify(aliasCensus.filter((name) => name.startsWith('rag.gnosis'))))

    // The main-half tool surface.
    const listed = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_documents', arguments: {} }))
    check('rag_list_documents answers', Array.isArray(listed.documents) && listed.documents.length === 5, JSON.stringify(listed).slice(0, 200))
    const queried = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'retrieval' } }))
    check('rag_query finds the storage document', (queried.results ?? []).some((row) => row.id === 'storage'), JSON.stringify(queried))
    const ranked = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'search' } }))
    check('rag_query ranks a title match first', ranked.results?.[0]?.id === 'search' && typeof ranked.results?.[0]?.score === 'number', JSON.stringify(ranked).slice(0, 240))
    const aliasQueried = textOf(await client.callTool({ name: 'rag.query', arguments: { query: 'retrieval' } }))
    check('the public alias answers', (aliasQueried.results ?? []).some((row) => row.id === 'storage'), JSON.stringify(aliasQueried))
    const backlinks = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_backlinks', arguments: { documentId: 'search' } }))
    check('rag_backlinks answers', Array.isArray(backlinks.backlinks) && backlinks.backlinks.length >= 1, JSON.stringify(backlinks))

    // Document CRUD through the main half. The event repaint is its own fresh-session test
    // (scripts/verify-event.mjs); a long action sequence still exposes the client-instance edge.
    const created = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Release Notes' } }))
    check('create_document creates a document', created.status === 'created' && created.document?.id === 'release-notes', JSON.stringify(created))
    const renamed = textOf(await client.callTool({ name: 'module:astrographer-corpus.rename_document', arguments: { documentId: 'release-notes', title: 'Release Notes v2' } }))
    check('rename_document renames it', renamed.status === 'renamed' && renamed.title === 'Release Notes v2', JSON.stringify(renamed))
    const tagged = textOf(await client.callTool({ name: 'module:astrographer-corpus.set_doc_meta', arguments: { documentId: 'release-notes', tags: ['release', 'notes'] } }))
    check('set_doc_meta writes tags', tagged.status === 'applied' && tagged.tags.length === 2, JSON.stringify(tagged))
    const afterCreate = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'release-notes' } }))
    check('the new document reads back with tags', afterCreate.document?.title === 'Release Notes v2' && afterCreate.document?.tags?.length === 2, JSON.stringify(afterCreate).slice(0, 200))
    const removed = textOf(await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: 'release-notes' } }))
    check('delete_document removes it', removed.status === 'deleted', JSON.stringify(removed))
    const imported = textOf(await client.callTool({ name: 'module:astrographer-corpus.import_markdown', arguments: { markdown: '# Imported Note\nBody of the imported note.' } }))
    check('import_markdown parses a heading corpus', (imported.documentIds ?? []).includes('imported-note'), JSON.stringify(imported))
    // THE MARKDOWN FORMAT (the reference's file export, beside the JSON corpus): one '# Title' per document and its body
    // verbatim. A fenced block keeps a heading-looking line INSIDE the same document; a TOP-LEVEL heading line is a new
    // document by the format's own rule (the limitation is stated rather than papered over); a preamble cannot be
    // attributed to any document and is refused.
    const headingDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Heading Body', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: headingDoc.document.id, body: 'intro line' } })
    const mdExport = textOf(await client.callTool({ name: 'module:astrographer-corpus.export_markdown', arguments: {} }))
    check('export_markdown writes one heading per document', /^# Heading Body$/m.test(mdExport.markdown) && /^intro line$/m.test(mdExport.markdown), JSON.stringify(mdExport.markdown.split('\n').filter((line) => line.startsWith('# ')).slice(0, 4)))
    // A fenced block holding a heading-looking line stays one document.
    const fencedImport = textOf(await client.callTool({ name: 'module:astrographer-corpus.import_markdown', arguments: { markdown: '# Fence Body\nbefore\n```\n# code fence\n```\nafter' } }))
    check('a fenced heading does not split the document', (fencedImport.documentIds ?? []).length === 1, JSON.stringify(fencedImport.documentIds))
    const fencedBody = (fencedImport.documentIds ?? [])[0] ? textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: fencedImport.documentIds[0] } })) : null
    check('the fenced body keeps every line', fencedBody?.document?.body === 'before\n```\n# code fence\n```\nafter', JSON.stringify(fencedBody?.document?.body))
    // The format's own rule, pinned: a TOP-LEVEL heading line starts a new document.
    const topLevel = textOf(await client.callTool({ name: 'module:astrographer-corpus.import_markdown', arguments: { markdown: '# First\nbody one\n# Second\nbody two' } }))
    check('a top-level heading starts a document', (topLevel.documentIds ?? []).length === 2, JSON.stringify(topLevel.documentIds))
    const preamble = textOf(await client.callTool({ name: 'module:astrographer-corpus.import_markdown', arguments: { markdown: 'loose text before any heading\n# A Doc\nbody' } }))
    check('a preamble before the first heading is refused', preamble.status === 'refused' && preamble.reason === 'markdown-malformed', JSON.stringify(preamble))
    // An ordinary document's text round-trips exactly (title + every body line).
    const roundTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.import_markdown', arguments: { markdown: '# Round Trip\nline one\n\nline two' } }))
    const roundTripDoc = (roundTrip.documentIds ?? [])[0] ? textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: roundTrip.documentIds[0] } })) : null
    check('an ordinary document round-trips exactly', roundTripDoc?.document?.title === 'Round Trip' && roundTripDoc?.document?.body === 'line one\n\nline two', JSON.stringify(roundTripDoc?.document?.body))
    for (const id of [headingDoc.document.id].concat(fencedImport.documentIds ?? [], topLevel.documentIds ?? [], roundTrip.documentIds ?? [])) await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: id } })

    const importedTree = await waitFor('imported-folder', (html) => slotShown(html, 'corpus-nav', '▾ Imported'))
    check('the tree shows the new folder header', slotShown(importedTree, 'corpus-nav', '▾ Imported'), importedTree.slice(0, 200))


    // Query filters, tag/link editing, stats, journal and export.
    const folderQuery = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', folder: 'Reference' } }))
    check('rag_query filters by folder', (folderQuery.results ?? []).map((row) => row.id).sort().join(',') === 'search,storage' && folderQuery.total === 2, JSON.stringify(folderQuery).slice(0, 200))
    const limitedQuery = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', limit: 1 } }))
    check('rag_query applies top-K and reports the total', limitedQuery.results?.length === 1 && limitedQuery.total >= 2, JSON.stringify(limitedQuery).slice(0, 200))
    const modifierQuery = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'folder:Guides' } }))
    // ---- retrieval depth: graph mode, hops, and provenance (the reference's rag.query shapes) ------
    const flatQuery = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture' } }))
    check('a flat query reports its mode and cites its matches', flatQuery.mode === 'flat' && (flatQuery.trace ?? []).length === 0 && (flatQuery.citations ?? []).every((row) => row.via === 'match' && row.hops === 0), JSON.stringify({ mode: flatQuery.mode, citations: flatQuery.citations }).slice(0, 240))
    const graphOne = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 1 } }))
    const graphOneIds = (graphOne.results ?? []).map((row) => row.id)
    check('graph mode expands one hop along the links', (graphOne.trace ?? []).length >= 2 && graphOneIds.includes('home') && !graphOneIds.includes('workflow'), JSON.stringify({ ids: graphOneIds, trace: graphOne.trace }).slice(0, 280))
    const graphTwo = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 2 } }))
    const graphTwoIds = (graphTwo.results ?? []).map((row) => row.id)
    const workflowCite = (graphTwo.citations ?? []).find((row) => row.documentId === 'workflow')
    check('a second hop reaches the neighbour of a neighbour', graphTwoIds.includes('workflow') && workflowCite?.via === 'hop' && workflowCite?.hops === 2, JSON.stringify(workflowCite ?? graphTwoIds).slice(0, 240))
    check('a hop citation names its source document', (graphTwo.trace ?? []).some((row) => row.to === 'workflow' && row.from === 'home' && row.hop === 2), JSON.stringify(graphTwo.trace).slice(0, 260))
    const graphLimited = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 2, limit: 2 } }))
    check('the result limit bounds the expanded set', (graphLimited.results ?? []).length === 2, JSON.stringify(graphLimited.results).slice(0, 200))
    // The reference's PARENT CONTEXT and BLOCKED-TRAVERSAL extras (additive, Unit X §5.4/§5.7): `expand:'parent'`
    // attaches each top-capped result's parent context, `maxParentContext` caps how many get one (default 5), and a
    // graph pass whose link resolves no document is named in `blockedBy` — present ONLY when the traversal is blocked.
    const expanded = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', expand: 'parent', maxParentContext: 1 } }))
    const expandedRows = expanded.results ?? []
    const expandedFirst = expandedRows[0]
    check('expand:parent attaches the first result parent context', expandedFirst?.parent?.documentId === expandedFirst?.id && expandedFirst?.parent?.title === expandedFirst?.title && typeof expandedFirst?.parent?.snippet === 'string' && expandedFirst.parent.snippet.length > 0 && expandedFirst.parent.stale === false, JSON.stringify(expandedFirst ?? {}).slice(0, 240))
    const cappedRows = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', expand: 'parent', maxParentContext: 2 } }))
    check('maxParentContext caps the expanded results', (cappedRows.results ?? []).length > 2 && (cappedRows.results ?? []).filter((row) => row.parent !== undefined).length === 2, JSON.stringify((cappedRows.results ?? []).map((row) => row.parent !== undefined)).slice(0, 200))
    const plainQuery = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture' } }))
    check('expand defaults to none', plainQuery.expand === 'none' && (plainQuery.results ?? []).every((row) => row.parent === undefined), JSON.stringify(plainQuery.expand))
    const badExpand = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', expand: 'siblings' } }))
    check('a bad expand is refused', badExpand.status === 'refused' && badExpand.reason === 'expand-invalid', JSON.stringify(badExpand).slice(0, 160))
    const badMaxParent = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', expand: 'parent', maxParentContext: 0 } }))
    check('a bad maxParentContext is refused', badMaxParent.status === 'refused' && badMaxParent.reason === 'max-parent-context-invalid', JSON.stringify(badMaxParent).slice(0, 160))
    check('a flat query carries no blockedBy', plainQuery.blockedBy === undefined, String(plainQuery.blockedBy))
    const ghost = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Ghost Source', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: ghost.document.id, links: ['ghost-document'] } })
    const blocked = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'Ghost Source', mode: 'graph', maxHops: 1 } }))
    check('a dangling link is named in blockedBy', (blocked.blockedBy ?? []).some((row) => row.documentId === ghost.document.id && row.nodeId === 'ghost-document' && row.state === 'BROKEN'), String(JSON.stringify(blocked.blockedBy)).slice(0, 240))
    const resolvedGraph = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 1 } }))
    check('a fully resolved graph carries no blockedBy', resolvedGraph.blockedBy === undefined, String(JSON.stringify(resolvedGraph.blockedBy)))
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: ghost.document.id } })
    // Adversarial hardening for the same extras: a malformed cap type, the wrong-case expand, a cap that the result
    // limit must not bypass, and an empty-bodied document whose snippet must still answer (never '').
    const stringCap = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', expand: 'parent', maxParentContext: '5' } }))
    check('a string maxParentContext is refused', stringCap.status === 'refused' && stringCap.reason === 'max-parent-context-invalid', JSON.stringify(stringCap).slice(0, 160))
    const upperExpand = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', expand: 'PARENT' } }))
    check('expand is case-sensitive', upperExpand.status === 'refused' && upperExpand.reason === 'expand-invalid', JSON.stringify(upperExpand).slice(0, 160))
    const limitedExpanded = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', limit: 1, expand: 'parent', maxParentContext: 5 } }))
    check('the result limit does not bypass the parent context', (limitedExpanded.results ?? []).length === 1 && limitedExpanded.results[0].parent !== undefined, JSON.stringify(limitedExpanded.results ?? []).slice(0, 200))
    const probeDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Parent Probe', folder: 'Drafts' } }))
    const probeParent = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'Parent Probe', expand: 'parent' } }))
    check('a parent snippet falls back to the title', probeParent.results?.[0]?.parent?.snippet === 'Parent Probe', JSON.stringify(probeParent.results?.[0] ?? {}).slice(0, 200))
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: probeDoc.document.id } })
    // The reference's GRAPH FILTER vocabulary (filters.nodeKind/edgeType/state/target): validated as the same
    // `filters malformed` shape, nodeKind gates the results (the derivation is all `content`), and the edge filters
    // gate the hop walk itself — a filtered-out edge is never followed and never reported as blocked.
    const kindContent = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', filters: { nodeKind: 'content' } } }))
    check('a nodeKind filter keeps the content results', (kindContent.results ?? []).map((row) => row.id).join(',') === (plainQuery.results ?? []).map((row) => row.id).join(','), JSON.stringify((kindContent.results ?? []).map((row) => row.id)).slice(0, 200))
    const kindFact = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', filters: { nodeKind: 'fact' } } }))
    check('a fact nodeKind filter answers no results', (kindFact.results ?? []).length === 0 && kindFact.total === 0, JSON.stringify(kindFact).slice(0, 200))
    const badKind = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', filters: { nodeKind: 'quote' } } }))
    check('an unknown nodeKind is refused', badKind.status === 'refused' && badKind.reason === 'filters-malformed', JSON.stringify(badKind).slice(0, 160))
    const linkEdges = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 1, filters: { edgeType: 'link' } } }))
    check('an edgeType link filter keeps the hops', (linkEdges.trace ?? []).length >= 2 && (linkEdges.results ?? []).some((row) => row.id === 'home'), JSON.stringify((linkEdges.trace ?? []).length).slice(0, 120))
    const embedEdges = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 1, filters: { edgeType: 'embed' } } }))
    check('an edgeType embed filter follows no hops', (embedEdges.trace ?? []).length === 0 && (embedEdges.results ?? []).map((row) => row.id).join(',') === 'architecture', JSON.stringify(embedEdges).slice(0, 200))
    const badState = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', filters: { state: 'STALEISH' } } }))
    check('an unknown state filter is refused', badState.status === 'refused' && badState.reason === 'filters-malformed', JSON.stringify(badState).slice(0, 160))
    const badTarget = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', filters: { target: { documentId: 'home' } } } }))
    check('a target filter without a nodeId is refused', badTarget.status === 'refused' && badTarget.reason === 'filters-malformed', JSON.stringify(badTarget).slice(0, 160))
    const namedHome = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 2, filters: { target: { documentId: 'home', nodeId: 'home' } } } }))
    check('a target filter follows only the named edge', (namedHome.trace ?? []).length > 0 && (namedHome.trace ?? []).every((row) => row.to === 'home') && !(namedHome.results ?? []).some((row) => row.id === 'workflow'), JSON.stringify(namedHome.trace).slice(0, 240))
    const dangle = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Filter Dangle', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: dangle.document.id, links: ['ghost-target'] } })
    const brokenOnly = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'Filter Dangle', mode: 'graph', maxHops: 1, filters: { state: 'BROKEN' } } }))
    check('a broken state filter names the dangling edge', (brokenOnly.blockedBy ?? []).some((row) => row.nodeId === 'ghost-target' && row.state === 'BROKEN'), String(JSON.stringify(brokenOnly.blockedBy)).slice(0, 200))
    const resolvedOnly = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'Filter Dangle', mode: 'graph', maxHops: 1, filters: { state: 'RESOLVED' } } }))
    check('a resolved state filter drops the dangling edge entirely', resolvedOnly.blockedBy === undefined && (resolvedOnly.trace ?? []).length === 0, String(JSON.stringify(resolvedOnly.blockedBy)).slice(0, 200))
    const combinedKindPrefix = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', filters: { nodeKind: 'content', documentPathPrefix: ['Guides'] } } }))
    check('the nodeKind and path filters combine', (combinedKindPrefix.results ?? []).length > 0 && (combinedKindPrefix.results ?? []).every((row) => String(row.folder) === 'Guides'), JSON.stringify((combinedKindPrefix.results ?? []).map((row) => row.folder)).slice(0, 200))
    const freshState = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'Filter Dangle', mode: 'graph', maxHops: 1, filters: { state: 'FRESH' } } }))
    check('a state the derivation never holds follows no hops', (freshState.trace ?? []).length === 0 && freshState.blockedBy === undefined, String(JSON.stringify(freshState.blockedBy)).slice(0, 160))
    const combinedEdges = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'Filter Dangle', mode: 'graph', maxHops: 1, filters: { edgeType: 'link', state: 'BROKEN' } } }))
    check('the edge filters combine on the walk', (combinedEdges.blockedBy ?? []).some((row) => row.nodeId === 'ghost-target'), String(JSON.stringify(combinedEdges.blockedBy)).slice(0, 200))
    const factGraph = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 2, filters: { nodeKind: 'fact' } } }))
    check('a fact filter leaves the graph with no seeds', factGraph.total === 0 && (factGraph.trace ?? []).length === 0, JSON.stringify(factGraph).slice(0, 200))
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: dangle.document.id } })
    // The reference's FILTER vocabulary that maps onto this corpus: `documentPathPrefix` (the folder
    // path) and `tags`, validated as its `filters malformed` shape.
    const guided = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', filters: { documentPathPrefix: ['Reference'] } } }))
    check('the path-prefix filter scopes the candidates', (guided.results ?? []).length > 0 && (guided.results ?? []).every((row) => String(row.folder) === 'Reference'), JSON.stringify((guided.results ?? []).map((row) => row.folder)).slice(0, 220))
    await client.callTool({ name: 'module:astrographer-corpus.add_tags', arguments: { documentId: 'architecture', tags: ['filter-probe'] } })
    const filterTagged = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', filters: { tags: ['filter-probe'] } } }))
    check('the filter tags scope the candidates', (filterTagged.results ?? []).length > 0 && (filterTagged.results ?? []).every((row) => (row.tags ?? []).includes('filter-probe')) && (filterTagged.results ?? []).some((row) => row.id === 'architecture'), JSON.stringify((filterTagged.results ?? []).map((row) => row.id)).slice(0, 220))
    await client.callTool({ name: 'module:astrographer-corpus.remove_tags', arguments: { documentId: 'architecture', tags: ['filter-probe'] } })
    const malformedFilter = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', filters: { documentPathPrefix: 'Reference' } } }))
    check('a malformed filter is refused', malformedFilter.status === 'refused' && malformedFilter.reason === 'filters-malformed', JSON.stringify(malformedFilter).slice(0, 200))
    // MULTI-STORE ADDRESSING (the reference's U-F3 A-F1/A-F3 shape): `store` names one registered store,
    // `stores:'all'` fans out over the registry, merges default-first and QUALIFIES every item with its store; a
    // failed store is skipped (D6). The replica's registry carries one document store today, so the fan-out is
    // honest about its census — the shape is the contract, the second entry is data.
    const addressed = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', store: 'astrographer-corpus' } }))
    check('a single store is addressed by name', addressed.store === 'astrographer-corpus' && addressed.qualified === false && (addressed.results ?? []).length > 0, JSON.stringify({ store: addressed.store, qualified: addressed.qualified }).slice(0, 200))
    const fanout = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', stores: 'all' } }))
    check('stores:all qualifies the answer', fanout.qualified === true && fanout.store === 'astrographer-corpus' && (fanout.stores ?? []).includes('astrographer-corpus'), JSON.stringify({ store: fanout.store, stores: fanout.stores, qualified: fanout.qualified }).slice(0, 220))
    check('stores:all stamps each item with its store', (fanout.results ?? []).length > 0 && (fanout.results ?? []).every((row) => row.store === 'astrographer-corpus'), JSON.stringify((fanout.results ?? []).map((row) => row.store)).slice(0, 200))
    const context0 = (fanout.storeContexts ?? [])[0]
    check('stores:all reports its store contexts', context0?.store === 'astrographer-corpus' && context0?.documents > 0 && context0?.results === (fanout.results ?? []).length, JSON.stringify(fanout.storeContexts ?? []).slice(0, 220))
    const unknownStore = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', store: 'nowhere' } }))
    check('an unknown store is refused', unknownStore.status === 'refused' && unknownStore.reason === 'store-unknown', JSON.stringify(unknownStore).slice(0, 160))
    const bothArgs = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', store: 'astrographer-corpus', stores: 'all' } }))
    check('store and stores are mutually exclusive', bothArgs.status === 'refused' && bothArgs.reason === 'store-and-stores-mutually-exclusive', JSON.stringify(bothArgs).slice(0, 160))
    const badStores = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', stores: 'some' } }))
    check('stores must be all', badStores.status === 'refused' && badStores.reason === 'stores-invalid', JSON.stringify(badStores).slice(0, 160))
    const graphFanout = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', mode: 'graph', stores: 'all' } }))
    check('stores:all is flat-only', graphFanout.status === 'refused' && graphFanout.reason === 'stores-graph-unsupported', JSON.stringify(graphFanout).slice(0, 160))
    const plainStore = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture' } }))
    check('an unaddressed query names the default store', plainStore.store === 'astrographer-corpus' && plainStore.qualified === false && (plainStore.results ?? []).every((row) => row.store === undefined), JSON.stringify({ store: plainStore.store, qualified: plainStore.qualified }).slice(0, 200))
    const fanoutAudit = textOf(await client.callTool({ name: 'module:astrographer-retrieval.get_query_audit_log', arguments: {} }))
    check('the audit records the fan-out store names', (fanoutAudit.entries ?? []).some((row) => Array.isArray(row.stores) && row.stores.includes('astrographer-corpus')), JSON.stringify((fanoutAudit.entries ?? [])[0] ?? {}).slice(0, 220))
    // Adversarial hardening: the fan-out composes with the filters, the result limit and parent context, a single
    // store may still use graph mode, and the fan-out keyword is case-sensitive.
    // THE SECOND REGISTERED STORE (the gnosis engine): the fan-out names both stores, and a store whose engine
    // cannot answer is SKIPPED (D6) — no attribution, no context block, no throw. Addressing the engine alone with
    // no engine reachable is the honest `store-unavailable` refusal, never a hang.
    check('the fan-out names the registered stores', (fanout.stores ?? []).join(',') === 'astrographer-corpus,gnosis', JSON.stringify(fanout.stores ?? []).slice(0, 200))
    check('the unreachable engine store is skipped', (fanout.storeContexts ?? []).every((row) => row.store === 'astrographer-corpus'), JSON.stringify((fanout.storeContexts ?? []).map((row) => row.store)).slice(0, 200))
    const engineOnly = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', store: 'gnosis' } }))
    check('an unreachable engine store is refused honestly', engineOnly.status === 'refused' && engineOnly.reason === 'store-unavailable', JSON.stringify(engineOnly).slice(0, 160))
    const fanFilters = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', stores: 'all', filters: { nodeKind: 'fact' } } }))
    check('the fan-out composes with the filters', (fanFilters.results ?? []).length === 0 && fanFilters.storeContexts?.[0]?.results === 0 && fanFilters.qualified === true, JSON.stringify(fanFilters.storeContexts ?? []).slice(0, 200))
    const fanLimit = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', stores: 'all', limit: 1 } }))
    check('the fan-out respects the result limit', (fanLimit.results ?? []).length === 1 && fanLimit.storeContexts?.[0]?.results === 1, JSON.stringify(fanLimit.storeContexts ?? []).slice(0, 200))
    const fanParent = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', stores: 'all', limit: 1, expand: 'parent' } }))
    check('a qualified item keeps its parent context', fanParent.results?.[0]?.parent !== undefined && fanParent.results?.[0]?.store === 'astrographer-corpus', JSON.stringify(fanParent.results?.[0] ?? {}).slice(0, 220))
    const storeGraph = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', mode: 'graph', maxHops: 1, store: 'astrographer-corpus' } }))
    check('a named store may still use graph mode', storeGraph.mode === 'graph' && (storeGraph.trace ?? []).length >= 2 && storeGraph.store === 'astrographer-corpus', JSON.stringify({ mode: storeGraph.mode, store: storeGraph.store }).slice(0, 160))
    const upperStores = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'x', stores: 'ALL' } }))
    check('stores is case-sensitive', upperStores.status === 'refused' && upperStores.reason === 'stores-invalid', JSON.stringify(upperStores).slice(0, 160))

    // THE ASSEMBLED GROUNDING SET (the reference's rag.query result): `context` is the node set reached from the
    // ranked matches (bounded by maxNodes 50 / maxDepth 3), `markdown` renders it, and `lineMap.ranges` maps each
    // context node to its line span in that markdown — the shape an agent cites lines from.
    check('the query names its engine', plainStore.engine === 'local', String(plainStore.engine))
    check('the query answers the assembled context', Array.isArray(plainStore.context) && plainStore.context.length > 0 && plainStore.context[0]?.id === 'architecture' && plainStore.context[0]?.type === 'h1', JSON.stringify((plainStore.context ?? []).slice(0, 2)).slice(0, 240))
    check('the context carries the document sections', (plainStore.context ?? []).some((node) => String(node.id).startsWith('architecture/p')), JSON.stringify((plainStore.context ?? []).map((node) => node.id)).slice(0, 240))
    const contextLines = String(plainStore.markdown ?? '').split('\n')
    check('the markdown renders the context', contextLines[0] === '# Architecture' && String(plainStore.markdown ?? '').includes('module'), JSON.stringify(contextLines.slice(0, 2)).slice(0, 200))
    const ranges = plainStore.lineMap?.ranges ?? []
    check('the line map names every context node', ranges.length === (plainStore.context ?? []).length && ranges[0]?.nodeId === 'architecture' && ranges[0]?.startLine === 0, JSON.stringify(ranges.slice(0, 3)).slice(0, 240))
    check('the line ranges are ordered and inside the markdown', ranges.every((row, index) => row.startLine <= row.endLine && row.endLine < contextLines.length && (index === 0 || row.startLine > ranges[index - 1].endLine)), JSON.stringify(ranges.slice(0, 3)).slice(0, 240))
    check('the ranked set reports the score order', (plainStore.ranked ?? []).length === (plainStore.results ?? []).length && (plainStore.ranked ?? []).every((row, index) => typeof row.score === 'number' && (index === 0 || row.score <= (plainStore.ranked[index - 1]?.score ?? 0))), JSON.stringify((plainStore.ranked ?? []).slice(0, 2)).slice(0, 200))
    check('the answer reports its k', plainStore.k === (plainStore.results ?? []).length && limitedQuery.k === 1, JSON.stringify({ k: plainStore.k, limited: limitedQuery.k }).slice(0, 160))
    const boundedContext = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '' } }))
    check('the assembled context is bounded and deduplicated', (boundedContext.context ?? []).length <= 50 && new Set((boundedContext.context ?? []).map((node) => node.id)).size === (boundedContext.context ?? []).length, JSON.stringify({ nodes: (boundedContext.context ?? []).length }).slice(0, 120))
    // Adversarial hardening for the assembled set: no matches answers an EMPTY set (not a throw, not a stale one), the
    // graph pass assembles the hopped documents too, and a qualified fan-out keeps the DEFAULT store's block on top.
    const noMatch = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'zzzz-no-such-term' } }))
    check('a query with no matches answers an empty context', (noMatch.results ?? []).length === 0 && (noMatch.context ?? []).length === 0 && noMatch.markdown === '' && (noMatch.lineMap?.ranges ?? []).length === 0 && noMatch.k === 0, JSON.stringify({ context: (noMatch.context ?? []).length, markdown: noMatch.markdown, k: noMatch.k }).slice(0, 200))
    check('the graph pass assembles the hopped documents', (graphTwo.context ?? []).some((node) => node.id === 'home') && (graphTwo.context ?? []).some((node) => node.id === 'workflow'), JSON.stringify((graphTwo.context ?? []).map((node) => node.id)).slice(0, 240))
    check('the fan-out keeps the default store context on top', (fanout.context ?? []).length > 0 && fanout.context[0]?.id === 'architecture', JSON.stringify((fanout.context ?? []).map((node) => node.id).slice(0, 3)).slice(0, 200))
    // THE UI↔MCP EQUIVALENCE PIN: every field a tool ANSWERS is either SURFACED by the UI or carries a recorded NON-UI
    // ruling in FEATURE-MATRIX.md §2a. A new field with neither fails here — the drift this project exists to catch.
    const matrix = readFileSync(join(ROOT, 'FEATURE-MATRIX.md'), 'utf8')
    // U6b: the ids are answered by their OWNING module now (`astrographer-app` is deleted), so the helper takes the owner.
    const pinFields = async (owner, label, calls, surfaced, nonUi) => {
      const keys = new Set()
      for (const args of calls) {
        const answer = textOf(await client.callTool({ name: 'module:' + owner + '.' + label, arguments: args }))
        for (const key of Object.keys(answer)) keys.add(key)
      }
      const list = Array.from(keys).sort()
      check(`every ${label} field is surfaced or ruled non-UI`, list.every((key) => surfaced.includes(key) || nonUi.includes(key)) && surfaced.concat(nonUi).every((key) => list.includes(key)), label + ': ' + list.join(', '))
      const undocumented = nonUi.filter((field) => !(new RegExp('\\| `' + field + '` \\|[^\\n]*NON-UI').test(matrix)))
      check(`every ${label} non-UI ruling is documented`, undocumented.length === 0, label + ': ' + undocumented.join(', '))
    }
    const equivalenceProbe = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Equivalence Probe', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: equivalenceProbe.document.id, links: ['ghost-equiv'] } })
    await pinFields('astrographer-retrieval', 'rag_query', [
      // Two answers: the surface's guards split the field set — `blockedBy` is a GRAPH answer's, `storeContexts` is the
      // FLAT fan-out's (the fan-out is flat-only).
      { query: 'Equivalence Probe', mode: 'graph', maxHops: 1, expand: 'parent' },
      { query: 'Equivalence Probe', stores: 'all', expand: 'parent' },
    ], ['query', 'total', 'results', 'mode', 'trace', 'blockedBy', 'store', 'storeContexts', 'qualified', 'context', 'markdown', 'lineMap', 'citations'], ['ranked', 'k', 'engine', 'folder', 'tags', 'stores', 'expand'])
    await pinFields('astrographer-corpus', 'rag_get_document', [{ documentId: 'architecture' }], ['document'], ['nodes', 'edges'])
    await pinFields('astrographer-corpus', 'rag_journal', [{}], ['entries'], [])
    await pinFields('astrographer-gnosis', 'gnosis_status', [{}], ['status', 'engine'], [])
    await pinFields('astrographer-corpus', 'rag_stats', [{}], ['documents', 'folders', 'journalEntries', 'links', 'tags'], [])
    // Slice 0 (SPEC-impact-cascade §1.3 F2/F3, review §7.9): `rag_health` now carries the corpus's own readiness and
    // durability state, and the SURFACING SPLIT IS SETTLED by FEATURE-MATRIX §2a: `corpusState` and `revision` are PAINTED by
    // the History pane's existing status row (`corpus-history-status` — readiness, and `· rev <n>`), while `epoch` and
    // `lastWrite` are ruled NON-UI (`| \`epoch\` | \`rag_health\` — NON-UI: …` and the same for `lastWrite`). Both halves are
    // required here, so "just add a field" is a red row until the answer carries it AND its matrix row justifies the split.
    await pinFields('astrographer-corpus', 'rag_health', [{}], ['documents', 'folders', 'journalEntries', 'corpusState', 'revision'], ['addresses', 'families', 'epoch', 'lastWrite'])
    await pinFields('astrographer-corpus', 'rag_folders', [{}], ['folders'], [])
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: equivalenceProbe.document.id } })
    const kindAudited = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'architecture', filters: { nodeKind: 'content', state: 'RESOLVED' } } }))
    const kindAuditLog = textOf(await client.callTool({ name: 'module:astrographer-retrieval.get_query_audit_log', arguments: {} }))
    check('the audit records the graph filters', (kindAuditLog.entries ?? []).some((row) => row.filters?.nodeKind === 'content' && row.filters?.state === 'RESOLVED'), JSON.stringify((kindAuditLog.entries ?? [])[0] ?? {}).slice(0, 240))
    const auditedFilters = textOf(await client.callTool({ name: 'module:astrographer-retrieval.get_query_audit_log', arguments: {} }))
    const filterRow = (auditedFilters.entries ?? []).find((row) => Array.isArray(row.filters?.documentPathPrefix))
    check('the audit records the filter', filterRow?.filters?.documentPathPrefix?.[0] === 'Reference', JSON.stringify(filterRow ?? auditedFilters.entries?.[0]).slice(0, 260))
    const auditAfterGraph = textOf(await client.callTool({ name: 'module:astrographer-retrieval.get_query_audit_log', arguments: {} }))
    check('the audit records the graph mode', (auditAfterGraph.entries ?? []).some((row) => row.query === 'architecture' && row.mode === 'graph'), JSON.stringify(auditAfterGraph.entries?.[0]).slice(0, 220))
    check('rag_query parses a folder modifier', (modifierQuery.results ?? []).length === 3 && (modifierQuery.results ?? []).every((row) => ['home', 'architecture', 'workflow'].includes(row.id)), JSON.stringify(modifierQuery).slice(0, 200))
    const addedTags = textOf(await client.callTool({ name: 'module:astrographer-corpus.add_tags', arguments: { documentId: 'architecture', tags: ['guide', 'core'] } }))
    check('add_tags appends tags', Array.isArray(addedTags.tags) && addedTags.tags.includes('guide') && addedTags.tags.includes('core'), JSON.stringify(addedTags))
    const tagQuery = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', tags: ['guide'] } }))
    check('rag_query filters by tag', (tagQuery.results ?? []).some((row) => row.id === 'architecture'), JSON.stringify(tagQuery).slice(0, 200))
    const removedTags = textOf(await client.callTool({ name: 'module:astrographer-corpus.remove_tags', arguments: { documentId: 'architecture', tags: ['guide'] } }))
    check('remove_tags removes one tag', Array.isArray(removedTags.tags) && !removedTags.tags.includes('guide') && removedTags.tags.includes('core'), JSON.stringify(removedTags))
    const linked = textOf(await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: 'workflow', links: ['search'] } }))
    check('set_doc_links rewires the graph', Array.isArray(linked.links) && linked.links.includes('search'), JSON.stringify(linked))
    const newBacklinks = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_backlinks', arguments: { documentId: 'search' } }))
    check('the new link is a backlink', (newBacklinks.backlinks ?? []).some((row) => row.id === 'workflow'), JSON.stringify(newBacklinks).slice(0, 200))
    const stats = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_stats', arguments: {} }))
    check('rag_stats reports the corpus', stats.documents === 6 && stats.links >= 1 && Array.isArray(stats.tags) && stats.tags.some((row) => row.tag === 'core'), JSON.stringify(stats).slice(0, 200))
    const audit = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_journal', arguments: { limit: 10 } }))
    check('rag_journal reports the mutations', Array.isArray(audit.entries) && audit.entries.length >= 3 && audit.entries.some((row) => row.action === 'created'), JSON.stringify(audit).slice(0, 200))
    const exported = textOf(await client.callTool({ name: 'module:astrographer-corpus.export_markdown', arguments: {} }))
    check('export_markdown returns the corpus', typeof exported.markdown === 'string' && exported.markdown.includes('# Architecture') && exported.markdown.includes('Imported Note'), JSON.stringify(exported).slice(0, 200))
    const moved = textOf(await client.callTool({ name: 'module:astrographer-corpus.set_doc_meta', arguments: { documentId: 'imported-note', folder: 'Guides', summary: 'Moved into Guides' } }))
    const movedBack = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'imported-note' } }))
    check('set_doc_meta moves a document between folders', moved.folder === 'Guides' && movedBack.document?.folder === 'Guides' && movedBack.document?.summary === 'Moved into Guides', JSON.stringify(movedBack).slice(0, 200))
    await dispatch('search-input', 'input', ['folder:Reference'])
    const filtered = await waitFor('search-folder', (html) => slotShown(html, 'search', 'Storage'))
    check('the UI search understands folder:', slotShown(filtered, 'search', 'Storage') && slotShown(filtered, 'search', 'Search') && !slotShown(filtered, 'search', 'Workflow'))

    // The workspace family (D-466): a valid top-K is written through the module's own shape
    // constraint; an invalid one is refused by the store and the previous value stands.
    // **D-112 FIXED HERE: THE TOP-K ROWS OWN THEIR CORPUS.** The four rows below (this one through the store-listener row) used
    // to search for **`document`** against whatever the ~900 rows above had left in the corpus. That is order/state dependent,
    // and it failed exactly that way: RED on one fresh-profile run (`count:"2 results for \"document\""` — the top-K limited
    // NOTHING because only two documents matched at that instant) and GREEN on the identical retry with no code change. The
    // rows now create their OWN five documents carrying a needle no seed document has, assert the counts that fixture produces,
    // and delete it at the end — so a wiped profile and a repeat run agree by construction. **NOTHING IS RELAXED**: the counts
    // are exact (`0`, `5`, `2 of 5`, `5`, `2 of 5`, `0`), and each one is a fact about documents this section made.
    const TOPK_NEEDLE = 'topkprobe'
    const TOPK_FIXTURE = 5
    const topkFixtureIds = []
    const topkCount = (html) => (new RegExp(`id="search-count"[^>]*>([^<]*)`).exec(html) ?? ['', ''])[1].trim()
    await dispatch('search-input', 'input', [TOPK_NEEDLE])
    const needleBefore = await waitFor('topk-needle-before', (html) => new RegExp(`id="search-count"[^>]*>\\s*0 results for "${TOPK_NEEDLE}"`).test(html))
    check('D-112a: the top-K rows own their corpus — BEFORE the fixture exists the search for its needle (`' + TOPK_NEEDLE + '`) answers EXACTLY `0 results for "' + TOPK_NEEDLE + '"`, so every count below is the fixture\'s and no seed or earlier row can move it',
      topkCount(needleBefore) === `0 results for "${TOPK_NEEDLE}"`, JSON.stringify({ count: topkCount(needleBefore) }).slice(0, 240))
    for (let index = 0; index < TOPK_FIXTURE; index += 1) {
      const made = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: `Top-K Probe ${index + 1}`, folder: 'Drafts' } }))
      await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: made.document.id, body: `# Top-K Probe ${index + 1}\nthe ${TOPK_NEEDLE} row ${index + 1}` } })
      topkFixtureIds.push(made.document.id)
    }
    // **THE PANE ASKS AGAIN** (measured in this pass's gate): the search pane queries on ITS OWN dispatch, not on a corpus
    // event, so a fixture created while the query stands moves no count until the input is driven again — the wait alone
    // timed out on a pane that had never re-asked. Re-dispatching the SAME query is the pane's own path (the rows above drive it
    // that way too), and the count is still the claim.
    await dispatch('search-input', 'input', [TOPK_NEEDLE])
    const fixtureView = await waitFor('topk-fixture', (html) => new RegExp(`id="search-count"[^>]*>\\s*${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`).test(html))
    check('D-112b: the fixture is exactly FIVE documents — the search answers `' + TOPK_FIXTURE + ' results for "' + TOPK_NEEDLE + '"` (the number the rows below assert, measured on the fixture rather than inherited from the suite\'s history)',
      topkCount(fixtureView) === `${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`, JSON.stringify({ count: topkCount(fixtureView) }).slice(0, 240))
    await dispatch('search-topk', 'input', ['2'])
    const topkView = await waitFor('topk', (html) => html.includes('limit 2'))
    check('a valid top-K writes the workspace family', topkView.includes('limit 2'), topkView.slice(0, 200))
    await dispatch('search-input', 'input', [TOPK_NEEDLE])
    const limitedView = await waitFor('topk-search', (html) => new RegExp(`id="search-count"[^>]*>\\s*2 of ${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`).test(html))
    check('the stored top-K limits the result rows', topkCount(limitedView) === `2 of ${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`,
      JSON.stringify({ count: topkCount(limitedView), status: rowText(limitedView, 'search-status'), mode: rowText(limitedView, 'search-mode-text') }).slice(0, 240))
    await dispatch('search-topk', 'input', ['0'])
    const refusedTopK = await waitFor('topk-refused', (html) => html.includes('must be a number from 1 to 50'))
    check('the shape constraint refuses an invalid top-K', refusedTopK.includes('must be a number from 1 to 50'), refusedTopK.slice(0, 240))
    check('the refused write leaves the previous top-K in force', topkCount(refusedTopK) === `2 of ${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`, topkCount(refusedTopK).slice(0, 240))
    await dispatch('search-reset', 'click')
    const resetView = await waitFor('settings-reset', (html) => html.includes('reset to 10'))
    check('reset restores the repair default', resetView.includes('reset to 10'), resetView.slice(0, 200))
    const resetCount = await waitFor('settings-reset-count', (html) => new RegExp(`id="search-count"[^>]*>\\s*${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`).test(html))
    check('the reset default applies to the rows', topkCount(resetCount) === `${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`, topkCount(resetCount).slice(0, 200))

    // D-469: the agent's data write follows the root (omitted host) and reaches a module+agent
    // family, where the module's own shape constraint still judges it.
    const agentWrite = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace'], value: { topK: 2 }, tier: 'file' } }))
    check('an agent write commits to the module+agent family', agentWrite.status === 'committed', JSON.stringify(agentWrite).slice(0, 240))
    const agentRead = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
    check('the realm holds the agent-written value', agentRead.value?.topK?.value === 2, JSON.stringify(agentRead).slice(0, 240))
    const agentUi = await waitFor('agent-ui', (html) => new RegExp(`id="search-count"[^>]*>\\s*2 of ${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`).test(html))
    check('the store listener repaints the UI on the agent write', topkCount(agentUi) === `2 of ${TOPK_FIXTURE} results for "${TOPK_NEEDLE}"`, topkCount(agentUi).slice(0, 200))
    const agentBad = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace'], value: { topK: 0 }, tier: 'file' } }))
    check('the shape constraint judges the agent write too', agentBad.status === 'refused' && String(agentBad.message).includes('must be a number from 1 to 50'), JSON.stringify(agentBad).slice(0, 240))
    const agentStill = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
    check('the refused agent write left the previous value', agentStill.value?.topK?.value === 2, JSON.stringify(agentStill).slice(0, 200))
    // **D-112's OTHER HALF: THE FIXTURE IS REMOVED, AND THE REMOVAL IS MEASURED.** A section that left five documents behind
    // would move every later row's corpus counts — the same drift one section over — so the fixture is deleted and the needle
    // answers zero again.
    for (const documentId of topkFixtureIds) await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId } })
    await dispatch('search-input', 'input', [TOPK_NEEDLE])
    const needleAfter = await waitFor('topk-needle-after', (html) => new RegExp(`id="search-count"[^>]*>\\s*0 results for "${TOPK_NEEDLE}"`).test(html))
    check('D-112c: the fixture is REMOVED — the five documents this section created are deleted and the needle answers `0 results` again, so no later row inherits this section\'s corpus (the same ownership rule, applied to the cleanup)',
      topkCount(needleAfter) === `0 results for "${TOPK_NEEDLE}"`, topkCount(needleAfter).slice(0, 200))
    const privateWrite = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['private'], value: { x: 1 }, tier: 'file' } }))
    check('a module-only family refuses the agent write', privateWrite.status === 'refused' && privateWrite.reason === 'read-only', JSON.stringify(privateWrite).slice(0, 240))

    // Corpus analysis and folder/document tools.
    const tocMade = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Outline Doc', folder: 'Guides' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: tocMade.document.id, body: '# Alpha\nbody text\n## Beta' } })
    const toc = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_toc', arguments: { documentId: tocMade.document.id } }))
    check('rag_toc lists the headings', (toc.headings ?? []).length === 2 && toc.headings[0].text === 'Alpha' && toc.headings[1].level === 2, JSON.stringify(toc).slice(0, 220))
    const lonely = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Lonely Doc', folder: 'Drafts' } }))
    const orphans = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_orphans', arguments: {} }))
    check('rag_orphans finds an unlinked document', (orphans.documents ?? []).includes(lonely.document.id) && !(orphans.documents ?? []).includes('architecture'), JSON.stringify(orphans).slice(0, 220))
    const brokenDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Broken Doc', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: brokenDoc.document.id, links: ['missing-doc'] } })
    const broken = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_broken_links', arguments: {} }))
    check('rag_broken_links reports the missing target', (broken.documents ?? []).some((row) => row.id === brokenDoc.document.id && (row.links ?? []).includes('missing-doc')), JSON.stringify(broken).slice(0, 240))
    await client.callTool({ name: 'module:astrographer-corpus.rag_bulk_tag', arguments: { documentIds: [tocMade.document.id, lonely.document.id], tags: ['cloud'] } })
    const cloud = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_tag_cloud', arguments: {} }))
    check('rag_tag_cloud counts the tags', (cloud.tags ?? []).some((row) => row.tag === 'cloud' && row.count === 2), JSON.stringify(cloud).slice(0, 220))
    const tempDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Temp Doc', folder: 'Temps' } }))
    const renamedFolder = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_rename_folder', arguments: { from: 'Temps', to: 'Temps2' } }))
    const renamedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: tempDoc.document.id } }))
    check('rag_rename_folder moves the folder', (renamedFolder.documents ?? []).includes(tempDoc.document.id) && renamedRead.document?.folder === 'Temps2', JSON.stringify(renamedFolder).slice(0, 200))
    const deletedFolder = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_delete_folder', arguments: { folder: 'Temps2', into: 'Unfiled' } }))
    const unfiledRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: tempDoc.document.id } }))
    check('rag_delete_folder moves its documents', (deletedFolder.documents ?? []).includes(tempDoc.document.id) && unfiledRead.document?.folder === 'Unfiled', JSON.stringify(deletedFolder).slice(0, 200))
    const mergeA = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Merge A', folder: 'Drafts' } }))
    const mergeB = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Merge B', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: mergeA.document.id, body: 'A body' } })
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: mergeB.document.id, body: 'B body' } })
    const merged = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_merge_documents', arguments: { sourceId: mergeA.document.id, targetId: mergeB.document.id } }))
    const mergedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: mergeB.document.id } }))
    check('rag_merge_documents appends and removes the source', merged.status === 'merged' && String(mergedRead.document?.body).includes('A body') && String(mergedRead.document?.body).includes('B body'), JSON.stringify(mergedRead).slice(0, 220))
    const splitMade = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Split Source', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: splitMade.document.id, body: '# One\nx\n# Two\ny' } })
    const split = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_split_document', arguments: { documentId: splitMade.document.id } }))
    const partOne = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'one' } }))
    check('rag_split_document creates the sections', split.status === 'split' && (split.documents ?? []).includes('one') && partOne.document?.body === 'x', JSON.stringify(split).slice(0, 220))

    // The second corpus-tool batch.
    const recentDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Recent Probe', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: recentDoc.document.id, body: 'one two three' } })
    const recent = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_recent', arguments: { limit: 5 } }))
    check('rag_recent lists the last active documents', (recent.documents ?? []).some((row) => row.id === recentDoc.document.id), JSON.stringify(recent).slice(0, 240))
    const counts = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_word_count', arguments: { documentId: recentDoc.document.id } }))
    check('rag_word_count reports the words', counts.documents?.[0]?.words === 3 && counts.documents?.[0]?.chars === 13, JSON.stringify(counts).slice(0, 220))
    const dupA = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Duplicate Title', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Duplicate Title', folder: 'Drafts' } })
    const checked = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_check', arguments: {} }))
    check('rag_check reports duplicate titles', (checked.duplicateTitles ?? []).some((row) => row.title === 'Duplicate Title' && row.count === 2), JSON.stringify(checked).slice(0, 260))
    const brokenForClean = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Cleanup Target', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: brokenForClean.document.id, links: ['nowhere'] } })
    const cleaned = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_cleanup_links', arguments: {} }))
    const cleanedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: brokenForClean.document.id } }))
    check('rag_cleanup_links removes the broken link', cleaned.status === 'applied' && (cleanedRead.document?.links ?? []).length === 0, JSON.stringify(cleaned).slice(0, 220))
    const jsonExport = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_export_json', arguments: {} }))
    const beforeImport = jsonExport.corpus.length
    check('rag_export_json serializes the corpus', typeof jsonExport.corpus === 'string' && beforeImport > 100, String(beforeImport))
    const importTemp = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Import Temp', folder: 'Drafts' } }))
    const jsonImport = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: jsonExport.corpus } }))
    const importGone = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: importTemp.document.id } }))
    check('rag_import_json replaces the corpus', jsonImport.status === 'imported' && importGone.status === 'refused', JSON.stringify(jsonImport).slice(0, 220))
    // IMPORT VALIDATION DEPTH and the ROUND-TRIP's fidelity (data safety): a malformed corpus — a refused import — must
    // never touch the standing corpus, and a document's fields and the derived graph must survive export → import.
    const beforeTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    const nodesBeforeTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: {} }))
    const edgesBeforeTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_edges', arguments: {} }))
    const notArray = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: '{"not":"an array"}' } }))
    const afterNotArray = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    check('a corpus that is not an array is refused', notArray.status === 'refused' && notArray.reason === 'corpus-malformed', JSON.stringify(notArray).slice(0, 160))
    check('a refused import leaves the corpus intact', afterNotArray.document?.body === beforeTrip.document?.body && (afterNotArray.document?.links ?? []).length === (beforeTrip.document?.links ?? []).length, JSON.stringify({ body: (afterNotArray.document?.body ?? '').length }).slice(0, 160))
    const idless = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: JSON.stringify([{ title: 'No Id' }]) } }))
    check('a document without an id is refused', idless.status === 'refused' && idless.reason === 'corpus-malformed', JSON.stringify(idless).slice(0, 160))
    const badLink = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: JSON.stringify([{ id: 'bad-link', title: 'Bad', links: [42] }]) } }))
    check('a non-string link member is refused', badLink.status === 'refused' && badLink.reason === 'corpus-malformed', JSON.stringify(badLink).slice(0, 160))
    const badTag = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: JSON.stringify([{ id: 'bad-tag', title: 'Bad', tags: [null] }]) } }))
    check('a non-string tag member is refused', badTag.status === 'refused' && badTag.reason === 'corpus-malformed', JSON.stringify(badTag).slice(0, 160))
    const badBody = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: JSON.stringify([{ id: 'bad-body', title: 'Bad', body: { not: 'text' } }]) } }))
    check('a non-string body is refused', badBody.status === 'refused' && badBody.reason === 'corpus-malformed', JSON.stringify(badBody).slice(0, 160))
    const stillStanding = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    const absentCorpus = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: {} }))
    check('an absent corpus is refused', absentCorpus.status === 'refused' && absentCorpus.reason === 'corpus-malformed', JSON.stringify(absentCorpus).slice(0, 160))
    const emptyLink = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: JSON.stringify([{ id: 'empty-link', title: 'Empty', links: [''] }]) } }))
    check('an empty link member is refused', emptyLink.status === 'refused' && emptyLink.reason === 'corpus-malformed', JSON.stringify(emptyLink).slice(0, 160))
    check('the corpus survives every refused import', stillStanding.document?.title === 'Architecture', JSON.stringify(stillStanding.document?.title))
    const reimported = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: jsonExport.corpus } }))
    const afterTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    check('the round-trip preserves the document fields', reimported.status === 'imported' && JSON.stringify(afterTrip.document) === JSON.stringify(beforeTrip.document), JSON.stringify(afterTrip.document ?? {}).slice(0, 200))
    const nodesAfterTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: {} }))
    const edgesAfterTrip = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_edges', arguments: {} }))
    check('the round-trip preserves the derived graph', (nodesAfterTrip.nodes ?? []).length === (nodesBeforeTrip.nodes ?? []).length && (edgesAfterTrip.edges ?? []).length === (edgesBeforeTrip.edges ?? []).length, JSON.stringify({ nodes: [(nodesBeforeTrip.nodes ?? []).length, (nodesAfterTrip.nodes ?? []).length], edges: [(edgesBeforeTrip.edges ?? []).length, (edgesAfterTrip.edges ?? []).length] }).slice(0, 200))
    const firstReexport = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_export_json', arguments: {} }))
    await client.callTool({ name: 'module:astrographer-corpus.rag_import_json', arguments: { corpus: firstReexport.corpus } })
    const secondReexport = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_export_json', arguments: {} }))
    check('the export converges after one round-trip', secondReexport.corpus === firstReexport.corpus, 'first ' + String(firstReexport.corpus ?? '').length + ' second ' + String(secondReexport.corpus ?? '').length)

    await client.callTool({ name: 'module:astrographer-corpus.add_tags', arguments: { documentId: recentDoc.document.id, tags: ['old-tag'] } })
    const tagRenamed = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_tag_rename', arguments: { from: 'old-tag', to: 'new-tag' } }))
    const tagRenamedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: recentDoc.document.id } }))
    check('rag_tag_rename renames the tags', tagRenamed.status === 'renamed' && (tagRenamedRead.document?.tags ?? []).includes('new-tag') && !(tagRenamedRead.document?.tags ?? []).includes('old-tag'), JSON.stringify(tagRenamedRead).slice(0, 220))
    const tagDeleted = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_tag_delete', arguments: { tag: 'new-tag' } }))
    const tagDeletedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: recentDoc.document.id } }))
    check('rag_tag_delete removes the tag', tagDeleted.status === 'deleted' && !(tagDeletedRead.document?.tags ?? []).includes('new-tag'), JSON.stringify(tagDeleted).slice(0, 220))
    const graph = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_link_graph', arguments: {} }))
    const archNode = (graph.nodes ?? []).find((row) => row.id === 'architecture')
    check('rag_link_graph reports both directions', archNode !== undefined && (archNode.links ?? []).includes('home') && (archNode.backlinks ?? []).includes('home'), JSON.stringify(archNode).slice(0, 220))

    // Pane/zone control (CH-212..216): the placement lives in the realm `panes` record, so an
    // agent moves a pane through the store and the host repaints it into the named zone.
    // The realm read is a BOUNDED wait (3 s) against a renderer that may be mid-repaint, so a busy frame
    // answers `realm-timeout` — a transport value, never a claim about the record. Retry within a bound.
    let panesRead = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['panes'] } }))
    for (let attempt = 0; attempt < 3 && panesRead.status !== 'read'; attempt += 1) {
      await sleep(800)
      panesRead = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['panes'] } }))
    }
    const panesHeld = panesRead.value ?? {}
    const paneRow = panesHeld['pane-corpus-doc-nav'] ?? {}
    const zoneHeld = paneRow.zone
    const zoneValue = zoneHeld !== null && typeof zoneHeld === 'object' && 'value' in zoneHeld ? zoneHeld.value : zoneHeld
    check('the pane placement is an agent-readable record', zoneValue === 'left', JSON.stringify(panesRead).slice(0, 260))
    const paneWrite = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['panes', 'pane-corpus-doc-nav', 'zone'], value: 'right', tier: 'file' } }))
    const paneRight = await waitFor('pane-right', (html) => /<[^>]*id="pane-corpus-doc-nav"[^>]*class="[^"]*pane-in-right/.test(html))
    check('an agent moves a pane through the panes record', paneWrite.status === 'committed' && /<[^>]*id="pane-corpus-doc-nav"[^>]*class="[^"]*pane-in-right/.test(paneRight), paneRight.slice(0, 220))
    await client.callTool({ name: 'provident.data.write', arguments: { path: ['panes', 'pane-corpus-doc-nav', 'zone'], value: 'left', tier: 'file' } })
    const paneLeft = await waitFor('pane-left', (html) => /<[^>]*id="pane-corpus-doc-nav"[^>]*class="[^"]*pane-in-left/.test(html))
    check('the pane returns to its zone', /<[^>]*id="pane-corpus-doc-nav"[^>]*class="[^"]*pane-in-left/.test(paneLeft), paneLeft.slice(0, 220))

    // ---- A1 (FR-21 / D-561 → the app's D-66 + D-67): A DECLARATION STATES ITS PLACE AND ITS SIZE, AND THE MINT HONOURS
    // BOTH. The three layers this block can see without a CDP session: the DEPLOYED ARTIFACT's declarations (node), the
    // RECORD the mint wrote (the assembled app, read through `provident.data.read`), and the COMPOSED ORDER in the rendered
    // html. The DOM geometry (the rail's `scrollTop`, the pane's measured `clientHeight`, the press) is `verify:rich`'s S1
    // block — a node suite has no layout (RCA-12).
    const shellDeployed = JSON.parse(readFileSync(join(RUNTIME, 'modules', 'astrographer-shell.json'), 'utf8'))
    const declaredPane = (paneId) => (shellDeployed.capabilities?.panes ?? []).find((entry) => entry.paneId === paneId) ?? {}
    const settingsDeclared = declaredPane('pane-settings')
    const searchDeclared = declaredPane('pane-search')
    console.log(`[verify] A1 declarations: ${JSON.stringify({ settings: { order: settingsDeclared.order, height: settingsDeclared.height, width: settingsDeclared.width }, search: { order: searchDeclared.order } })}`)
    check('A1 (D-67): the shell DECLARES the place of both its panes (pane-settings order 0, pane-search order 1 — the rail\'s front two, stated rather than inherited)',
      settingsDeclared.order === 0 && searchDeclared.order === 1,
      JSON.stringify({ settings: settingsDeclared.order, search: searchDeclared.order }))
    // **THE HEIGHT STAYS 380 (B, `0.4.0`)**: 352 px of body holds the mode group (118 px) and the policy group (207 px) inside the
    // body's FIRST viewport; the ENGINE control sits after the value row and is proven reachable by `verify:rich`'s scrolled row (470
    // was measured to push the pane past the rail's own view, so growing it was the WRONG fix).
    check('A1 (D-66): the shell DECLARES pane-settings\' height (380 px: the mode group + the policy group at their authored size plus the pane head)',
      settingsDeclared.height === 380,
      JSON.stringify({ height: settingsDeclared.height, width: settingsDeclared.width }))
    // THE RECORD THE MINT WROTE — a fresh profile (this suite deletes it), so `index`/`height` are the CREATION figures.
    const readPanes = async () => {
      let held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['panes'] } }))
      for (let attempt = 0; attempt < 3 && held.status !== 'read'; attempt += 1) {
        await sleep(800)
        held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['panes'] } }))
      }
      return held.value ?? {}
    }
    const a1Held = await readPanes()
    const figure = (paneId, member) => {
      const row = a1Held[paneId] ?? {}
      const held = row[member]
      return held !== null && typeof held === 'object' && 'value' in held ? held.value : held
    }
    check('A1 (D-67): the mint writes the DECLARED order as the record\'s index (pane-settings 0, pane-search 1) — the stored index stays the operator\'s after creation',
      figure('pane-settings', 'index') === 0 && figure('pane-search', 'index') === 1,
      JSON.stringify({ settings: figure('pane-settings', 'index'), search: figure('pane-search', 'index') }))
    check('A1 (D-66): the mint applies the DECLARED height at creation (380, not the family\'s 100)',
      figure('pane-settings', 'height') === 380 && figure('pane-settings', 'width') === 100,
      JSON.stringify({ height: figure('pane-settings', 'height'), width: figure('pane-settings', 'width') }))
    // **THE RECORDS ARE NOT REWRITTEN** — the change is two declarations, not a re-figuring of the operator's panes: every
    // other pane keeps the family's figure, and the set is still the eleven panes the composition stands.
    const untouchedPanes = ['pane-gnosis-engine-query', 'pane-gnosis-engine-status', 'pane-gnosis-engine-documents', 'pane-gnosis-engine-wikis', 'pane-template-editor', 'pane-corpus-doc-nav', 'pane-corpus-crosslinks', 'pane-corpus-history', 'pane-menus']
    const heldPaneIds = Object.keys(a1Held).filter((key) => key.startsWith('pane-'))
    check('A1: every pane that declares no figure keeps the family default (the declaration, not a record rewrite, is what changed)',
      heldPaneIds.length === 11 && untouchedPanes.every((paneId) => figure(paneId, 'width') === 100 && figure(paneId, 'height') === 100),
      JSON.stringify({ panes: heldPaneIds.length, figures: untouchedPanes.map((paneId) => [paneId, figure(paneId, 'width'), figure(paneId, 'height')]) }).slice(0, 400))
    // THE COMPOSED ORDER (the zone filter over the record's flat order): the declaration promotes both shell panes to the
    // FRONT of the right rail; the gnosis module's four and the template module's one follow in their activation order.
    const rightRail = [...paneLeft.matchAll(/<[^>]*id="(pane-[^"]+)"[^>]*class="[^"]*pane-in-right[^"]*"/g)].map((match) => match[1])
    check('A1 (D-67): the composed right rail stands pane-settings FIRST and pane-search second (the declaration, not the activation order)',
      rightRail[0] === 'pane-settings' && rightRail[1] === 'pane-search' && rightRail.length === 7,
      rightRail.join(' > '))
    // THE SHEET'S OWN FIGURES: the settings group is authored at its RESTORED size (0.8rem — the largest that fits the
    // 60 px-wide rail body: "Markdown" measures 59 px at it) and the label is allowed to WRAP instead of overflowing the
    // body as a `nowrap` line (both measured in verify:rich, which owns the geometry).
    const a1Sheet = (String(paneLeft).match(/\.settings-mode-head[^}]*\}/) ?? [''])[0]
      + (String(paneLeft).match(/\.settings-mode-value[^}]*\}/) ?? [''])[0]
      + (String(paneLeft).match(/\.settings-mode-option[^}]*\}/) ?? [''])[0]
    check('A1: the settings group is authored at the restored size (head, value and options at 0.8rem; no `nowrap`)',
      /\.settings-mode-head\s*\{[^}]*font-size:\s*0\.8rem/.test(a1Sheet)
        && /\.settings-mode-value\s*\{[^}]*font-size:\s*0\.8rem/.test(a1Sheet)
        && /\.settings-mode-option\s*\{[^}]*font-size:\s*0\.8rem/.test(a1Sheet)
        && !/white-space:\s*nowrap/.test(a1Sheet),
      a1Sheet.slice(0, 400))

    // The old authored pool had 24 rows; the runtime forest has no ceiling. Create past 24 and
    // assert the last row is a real rendered node (the event repaint carries each one).
    const bulk = []
    for (let index = 0; index < 30; index += 1) {
      const made = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: `Bulk Doc ${index + 1}` } }))
      bulk.push(made.document?.id ?? '')
      // A request-bound safety: the incremental pipeline applies each render in its turn, but a
      // burst of thirty corpus events still queues turns; one read every five keeps every request
      // inside the SDK's 60 s bound. (Measured without it: 30 creates → a read in 11–124 ms.)
      if ((index + 1) % 5 === 0) await view()
    }
    const bulkView = await waitFor('bulk-nav', (html) => slotShown(html, 'corpus-nav', 'Bulk Doc 30'))
    check('the tree has no 24-row ceiling', slotShown(bulkView, 'corpus-nav', 'Bulk Doc 30'), `created ${bulk.length}; ${bulkView.slice(0, 300)}`)

    // Tool breadth: related, duplicate, append, move.
    const related = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_related', arguments: { documentId: 'architecture' } }))
    check('rag_related reports both directions', (related.outgoing ?? []).includes('home') && (related.incoming ?? []).includes('home') && (related.related ?? []).some((row) => row.id === 'home'), JSON.stringify(related).slice(0, 240))
    const duplicated = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_duplicate_document', arguments: { documentId: 'architecture', title: 'Architecture Copy' } }))
    const duplicateRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: duplicated.document.id } }))
    const sourceRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    check('rag_duplicate_document copies the body and title', duplicated.status === 'duplicated' && duplicateRead.document?.title === 'Architecture Copy' && duplicateRead.document?.body === sourceRead.document?.body, JSON.stringify(duplicateRead).slice(0, 200))
    const appended = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_append_content', arguments: { documentId: 'architecture', text: 'Appended by the tool.' } }))
    const appendedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'architecture' } }))
    check('rag_append_content appends to the body', appended.status === 'applied' && String(appendedRead.document?.body).endsWith('Appended by the tool.'), JSON.stringify(appendedRead).slice(0, 200))
    const folderMove = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_move_folder', arguments: { from: 'Drafts', to: 'Archive' } }))
    const folderMoveRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'bulk-doc-1' } }))
    check('rag_move_folder moves the folder', (folderMove.documents ?? []).includes('bulk-doc-1') && folderMoveRead.document?.folder === 'Archive', JSON.stringify(folderMove).slice(0, 200))

    const movedTree = await waitFor('archive-folder', (html) => slotShown(html, 'corpus-nav', '▾ Archive'))
    check('the tree shows the moved folder header', slotShown(movedTree, 'corpus-nav', '▾ Archive'), movedTree.slice(0, 200))

    // Bulk / diagnostics tools.
    const bulkTag = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_bulk_tag', arguments: { documentIds: ['home', 'workflow'], tags: ['bulk'] } }))
    const homeAfterTag = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'home' } }))
    check('rag_bulk_tag tags every document', bulkTag.status === 'applied' && (bulkTag.documents ?? []).length === 2 && (homeAfterTag.document?.tags ?? []).includes('bulk'), JSON.stringify(bulkTag).slice(0, 200))
    const folders = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_folders', arguments: {} }))
    check('rag_folders counts the folders', (folders.folders ?? []).some((row) => row.folder === 'Guides') && (folders.folders ?? []).some((row) => row.folder === 'Archive'), JSON.stringify(folders).slice(0, 200))
    // **THE LITERAL IS ONE THE SEED ITSELF CARRIES** (D-16's stale-seed class, found by P30's fresh-profile gate): this row
    // searched for `module editor`, a phrase that exists NOWHERE in `modules/shared/corpus.ts` — it could only be found in a
    // profile seeded by an OLDER corpus text, so a `rm -rf profile` run was red by construction while a standing profile
    // passed. The subject is unchanged (a corpus-wide find/replace rewrites a body); the needle is now the seed's own words.
    // **THE NEEDLE IS THE ROW'S OWN FIXTURE'S (D-100, `2026-12-20`)**: this row used the seed's `markdown import`, which lives in
    // the `architecture` body — and by this point the stage has OPENED `architecture` and the editor save above has REPLACED its
    // body, so the row was red by construction on a fresh profile (measured red at the baseline commit too). The row's SUBJECT is
    // unchanged (a corpus-wide find/replace rewrites a body and names the document it touched): it appends its own needle to a
    // document it creates, replaces it, and reads THAT back.
    const replaceProbe = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Replace Probe' } }))
    const replaceProbeId = replaceProbe?.document?.id
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: replaceProbeId, body: 'the needle lives here: replace-me please' } })
    const replaced = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_replace_in_corpus', arguments: { find: 'replace-me please', replace: 'replace-me (replaced)' } }))
    const replacedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: replaceProbeId } }))
    check('rag_replace_in_corpus rewrites the corpus', replaced.status === 'applied' && (replaced.documents ?? []).includes(replaceProbeId) && String(replacedRead.document?.body).includes('replace-me (replaced)'),
      JSON.stringify({ replaced, body: String(replacedRead.document?.body ?? '').slice(0, 120) }).slice(0, 320))
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: replaceProbeId } })
    const bulkDelete = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_bulk_delete', arguments: { documentIds: ['architecture-copy'] } }))
    check('rag_bulk_delete removes the set', bulkDelete.status === 'deleted' && (bulkDelete.documents ?? []).includes('architecture-copy'), JSON.stringify(bulkDelete).slice(0, 200))
    const health = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_health', arguments: {} }))
    check('rag_health reports the store state', (health.documents ?? 0) >= 30 && (health.families ?? []).includes('session') && (health.addresses ?? []).includes('astrographer-journal'), JSON.stringify(health).slice(0, 240))

    const markdown = textOf(await client.callTool({ name: 'provident.get_markdown', arguments: {} }))
    check('the stage reaches the markdown view', typeof markdown.markdown === 'string' && markdown.markdown.includes('Architecture'))

    // Rich text: the STAGE module owns the operator's page, so the html editor's contenteditable is the surface, its edit
    // is read from the DOM on the real path (no argument), sanitized by the module that owns the sanitizer, stored through
    // the shell's save route, and rendered back in read mode on the module's read arm (U7a: the shell's own `stage-rich` /
    // `stage-view` retired with its page).
    const rich = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Rich Note', folder: 'Guides' } }))
    const richTree = await waitFor('rich-row', (html) => slotShown(html, 'corpus-nav', 'Rich Note'))
    check('the rich note is in the tree', slotShown(richTree, 'corpus-nav', 'Rich Note'), richTree.slice(0, 200))
    await dispatch(`corpus-nav-slot-${slotIndex(richTree, 'corpus-nav', 'Rich Note')}`, 'click')
    await waitFor('rich-open', (html) => /id="stage-shell-title"[^>]*>\s*Rich Note\s*</.test(html))
    const richModeClick = await dispatchRow('settings-stage-mode-html', 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
    const richMode = await waitFor('rich-mode', (html) => displayed(html, 'editor-html-surface', 'block'))
    check('the stage names its mode when the editor shows', /id="stage-shell-mode"[^>]*>[^<]*rich/.test(richMode), richMode.slice(0, 200))

    check('the rich mode shows the contenteditable', richModeClick?.status !== 'unresolved' && displayed(richMode, 'editor-html-surface', 'block') && displayed(richMode, 'editor-md-surface', 'none'), richMode.slice(0, 200))
    const payload = '<p>Hello <b>world</b></p><script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:bad()">x</a>'
    await dispatch('editor-html-surface', 'input', [payload])
    const readRich = async () => textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: rich.document.id } }))
    let storedRich = await readRich()
    for (let attempt = 0; attempt < 25 && storedRich.document?.html !== '<p>Hello <b>world</b></p><a>x</a>'; attempt += 1) {
      await sleep(100)
      storedRich = await readRich()
    }
    const storedHtml = String(storedRich.document?.html ?? '')
    check('the rich edit stores sanitized html', storedHtml === '<p>Hello <b>world</b></p><a>x</a>' && !storedHtml.includes('script') && !storedHtml.includes('onerror') && !storedHtml.includes('javascript:'), JSON.stringify(storedRich).slice(0, 260))
    check('the rich html keeps the text body in step', storedRich.document?.body === 'Hello world\nx', JSON.stringify(storedRich.document?.body))
    // The real path has no argument: the handler reads the authored element's innerHTML.
    await dispatch('editor-html-surface', 'input')
    await sleep(500)
    const domRead = await readRich()
    check('the rich handler reads the DOM on the no-arg path', domRead.document?.html === '<p>Hello <b>world</b></p><a>x</a>', JSON.stringify(domRead).slice(0, 200))
    const readClick = await dispatchRow('settings-stage-mode-read', 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
    const richView = await waitFor('rich-view', (html) => /<div[^>]*id="editor-html-read"[^>]*>[\s\S]*?<b>world<\/b>/.test(html))
    check('the read view renders the stored html', readClick?.status !== 'unresolved' && /<div[^>]*id="editor-html-read"[^>]*>[\s\S]*?<b>world<\/b>/.test(richView), richView.slice(0, 300))
    check('the mode label follows the mode switch', /id="stage-shell-mode"[^>]*>[^<]*mode: read/.test(richView), richView.slice(0, 200))

    // ---- the batch write path (the reference's `edit.batch`) -------------------------------------
    const batchTarget = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Batch Target', folder: 'Drafts' } }))
    const batchOther = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Batch Other', folder: 'Drafts' } }))
    const batchTargetId = batchTarget.document.id
    const batchOtherId = batchOther.document.id
    const batched = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: [
      { op: 'setContent', documentId: batchTargetId, body: 'batch body one' },
      { op: 'addTags', documentId: batchOtherId, tags: ['batched'] },
      { op: 'setMeta', documentId: batchOtherId, summary: 'batched summary' },
    ] } }))
    const batchTargetRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: batchTargetId } }))
    const batchOtherRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: batchOtherId } }))
    check('edit_batch applies the ops in order', batched.ok === true && (batched.results ?? []).length === 3 && batchTargetRead.document?.body === 'batch body one' && (batchOtherRead.document?.tags ?? []).includes('batched') && batchOtherRead.document?.summary === 'batched summary', JSON.stringify(batched).slice(0, 260))
    const batchJournal = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_journal', arguments: { limit: 10 } }))
    check('edit_batch journals one batch entry', (batchJournal.entries ?? []).some((row) => row.action === 'batched'), JSON.stringify(batchJournal).slice(0, 220))
    const beforeAtomic = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: batchTargetId } }))
    const atomic = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: [
      { op: 'setContent', documentId: batchTargetId, body: 'should not land' },
      { op: 'setContent', documentId: 'no-such-document', body: 'x' },
    ] } }))
    const afterAtomic = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: batchTargetId } }))
    check('edit_batch is atomic: a failed op restores the pre-batch state', atomic.ok === false && atomic.failedIndex === 1 && afterAtomic.document?.body === beforeAtomic.document?.body, JSON.stringify(atomic).slice(0, 260))
    const batchMalformed = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: {} }))
    check('edit_batch refuses a malformed ops payload', batchMalformed.ok === false && batchMalformed.error === 'edit-batch: ops must be an array' && batchMalformed.failedIndex === 0, JSON.stringify(batchMalformed).slice(0, 220))
    const batchUnknown = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: [{ op: 'teleportDocument', documentId: batchTargetId }] } }))
    check('edit_batch names the failing op and its index', batchUnknown.ok === false && batchUnknown.failedIndex === 0 && String(batchUnknown.error).includes('teleportDocument'), JSON.stringify(batchUnknown).slice(0, 240))
    const batchCreated = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: [{ op: 'createDocument', title: 'Batch Made', folder: 'Drafts', body: 'made in a batch' }] } }))
    const batchMadeId = batchCreated.results?.[0]?.documentId
    const batchMadeRead = batchMadeId === undefined ? { status: 'refused' } : textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: batchMadeId } }))
    check('edit_batch creates a document in the transaction', batchCreated.ok === true && batchMadeRead.document?.body === 'made in a batch', JSON.stringify(batchCreated).slice(0, 220))
    const batchDropped = batchMadeId === undefined ? { ok: false } : textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: [{ op: 'deleteDocument', documentId: batchMadeId }] } }))
    const batchDroppedRead = batchMadeId === undefined ? { status: 'answered' } : textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: batchMadeId } }))
    check('edit_batch deletes a document in the transaction', batchDropped.ok === true && batchDroppedRead.status === 'refused', JSON.stringify(batchDropped).slice(0, 220))
    const batchAlias = (await client.listTools()).tools.map((tool) => tool.name)
    check('the batch alias is public', batchAlias.includes('rag.batch'), JSON.stringify(batchAlias.filter((name) => name.includes('batch'))))

    // ---- SLICE 0 (SPEC-impact-cascade §1): impact detection + atomic update cascades, CORPUS-ONLY ----------------
    // The contract: `rag_impact` over the LINKS basis (reasons `links-to`/`linked-from`/`broken-link`/`blocks-delete`,
    // depth 1..3, `intent`, ≤120 items + `truncated`, `revision`/`epoch`), the `cascades` family with its seven tools, the
    // commit order (pre-flight/busy gate → per-item pre-images → batchApplyOp → `committed` → the AWAITED durability receipt
    // → one journal entry) and the per-item rollback (`cascade-stale` off `commitRevision`, never a whole-map replace).
    //
    // LAYER (RCA-12): these rows are the ASSEMBLED-APP layer over the MCP surface — the tool answers, the journal/delta
    // pair, the bounded answer, the painted rows and the agent's read-only boundary. F1–F3's deterministic half
    // (`corpus-loading`, `corpus-busy`, the refused read/write arms) lives in `scripts/verify-corpus-unit.mjs`, because the
    // boot read always settles before an MCP client can call a tool and no app suite can hold a storage write open (§7.10).
    const s0Call = async (tool, args) => {
      try { return textOf(await client.callTool({ name: 'module:astrographer-corpus.' + tool, arguments: args })) }
      catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error), tool } }
    }
    const s0Broker = async () => {
      const page = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { limit: 400 } }))
      return Array.isArray(page) ? page : page.records ?? []
    }
    const s0ChangedRows = async (predicate, timeoutMs = 6_000) => {
      const deadline = Date.now() + timeoutMs
      let rows = []
      while (Date.now() < deadline) {
        rows = (await s0Broker())
          .filter((row) => row.name === 'module:astrographer-corpus.corpus-changed')
          .filter((row) => predicate(row.data ?? {}))
        if (rows.length > 0) break
        await sleep(200)
      }
      return rows
    }
    const s0Item = (answer, documentId) => (Array.isArray(answer?.items) ? answer.items : []).find((item) => item?.documentId === documentId)
    // A path is the CHAIN that implicates the item: it starts at the queried document and ends at the item.
    const s0PathOk = (item, from) => Array.isArray(item?.path) && item.path.length >= 2 && item.path[0] === from && item.path[item.path.length - 1] === item?.documentId
    const s0BundleOf = (answer) => answer?.cascade ?? answer?.bundle ?? (answer !== null && typeof answer === 'object' && typeof answer.id === 'string' ? answer : undefined)
    const s0BundleIdOf = (answer) => { const bundle = s0BundleOf(answer); return typeof bundle?.id === 'string' ? bundle.id : undefined }
    const s0Doc = async (documentId) => (await s0Call('rag_get_document', { documentId }))?.document
    const s0Revision = async () => (await s0Call('rag_health', {}))?.revision
    const s0Refused = (answer, reason) => (answer?.status === 'refused' || answer?.ok === false) && answer?.reason === reason

    // (1) THE CENSUS: the module still declares its three panes and ONE durable corpus root, and it now declares the seven
    // cascade tools, the `cascades` family (durable, module-only, versioned record) and the impact tool.
    const s0Census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const s0Rows = Array.isArray(s0Census) ? s0Census : s0Census.modules ?? []
    const s0Row = s0Rows.find((row) => row.name === 'astrographer-corpus')
    const s0Tools = s0Row?.capabilities?.tools ?? []
    const s0CascadeTools = ['cascade_create', 'cascade_add', 'cascade_remove', 'cascade_get', 'cascade_list', 'cascade_commit', 'cascade_rollback']
    check('Slice 0: the corpus module declares rag_impact and the family’s seven tools',
      s0Tools.includes('rag_impact') && s0CascadeTools.every((name) => s0Tools.includes(name)),
      JSON.stringify(['rag_impact', ...s0CascadeTools].filter((name) => !s0Tools.includes(name))))
    const s0Cascades = (s0Row?.capabilities?.families ?? []).find((family) => (family?.root ?? family) === 'cascades')
    // **D-79 REDUCED THIS DECLARATION (2026-12-16) — AND THE ROW MOVES WITH IT.** The bundles' durable home is the module's
    // own storage record (`cascades.json`, beside `corpus.json`) because a FAMILY-root write through the MAIN half's
    // `ctx.store` is answered `ValueRefusedAtBoundary` (the store's JavaScript crossing admits no `null`, and an open
    // bundle's `preImages` is null), while the family's OWN door is the RENDERER's store — which this module's main half
    // cannot read at activation. The root stands for the one claim the framework honours: MODULE-ONLY (no `authority`), so
    // the agent's write answers `read-only`, seeded with the record's SHAPE. `durable` ABSENT is the assertion: nothing
    // durable is claimed of the family any more.
    check('D-79: the cascades root is MODULE-ONLY with the record’s seed (durability is the module’s storage file, not the family)',
      s0Cascades !== undefined && s0Cascades.durable === undefined && s0Cascades.authority === undefined
        && s0Cascades.record?.version === 1 && s0Cascades.record?.seq === 0
        && s0Cascades.record?.bundles !== null && typeof s0Cascades.record?.bundles === 'object',
      JSON.stringify(s0Cascades ?? null).slice(0, 260))
    const s0Panes = (s0Row?.capabilities?.panes ?? []).map((pane) => pane.paneId ?? pane).sort().join(',')
    check('Slice 0: no new pane — the module still declares exactly its three (documents, cross-links, history)',
      s0Panes === 'pane-corpus-crosslinks,pane-corpus-doc-nav,pane-corpus-history', s0Panes)
    const s0Names = (await client.listTools()).tools.map((tool) => tool.name)
    check('Slice 0: the impact leaf and the seven cascade leaves are published',
      s0Names.includes('rag.corpus_impact') && s0CascadeTools.every((tool) => s0Names.includes('rag.corpus_' + tool)),
      JSON.stringify(['rag.corpus_impact', ...s0CascadeTools.map((tool) => 'rag.corpus_' + tool)].filter((name) => !s0Names.includes(name))))

    // (2) THE LINKS BASIS, both directions, with the chain that implicates each item. The REASON word is pinned on an
    // unambiguous pair (`storage → search` is the only link between them), because the seed's home↔architecture pair
    // carries a link in BOTH directions and SPEC-impact-cascade §1.5 S0-b asks for `links-to` on one side and
    // `linked-from` on the other — a contradiction no single precedence rule can satisfy (reported to the Architect).
    const s0HomeImpact = await s0Call('rag_impact', { documentId: 'home' })
    const s0HomeArch = s0Item(s0HomeImpact, 'architecture')
    const s0HomeWorkflow = s0Item(s0HomeImpact, 'workflow')
    check('Slice 0: rag_impact {home} names its outgoing links with their path (links-to, basis link, distance 1)',
      s0HomeImpact?.status === 'answered' && s0HomeImpact?.documentId === 'home' && s0HomeImpact?.depth === 1 && s0HomeImpact?.intent === 'edit'
        && typeof s0HomeImpact?.revision === 'number' && typeof s0HomeImpact?.epoch === 'string'
        && s0HomeArch?.reason === 'links-to' && s0HomeArch?.basis === 'link' && s0HomeArch?.distance === 1 && s0PathOk(s0HomeArch, 'home')
        && s0HomeWorkflow?.reason === 'links-to' && s0PathOk(s0HomeWorkflow, 'home')
        && !(s0HomeImpact?.items ?? []).some((item) => item?.reason === 'blocks-delete'),
      JSON.stringify(s0HomeImpact).slice(0, 300))
    const s0ArchImpact = await s0Call('rag_impact', { documentId: 'architecture' })
    const s0ArchHome = s0Item(s0ArchImpact, 'home')
    const s0ArchStorage = s0Item(s0ArchImpact, 'storage')
    check('Slice 0: rag_impact {architecture} names its neighbours with their path, one item per document',
      s0ArchHome !== undefined && s0ArchStorage !== undefined && s0PathOk(s0ArchHome, 'architecture') && s0PathOk(s0ArchStorage, 'architecture')
        && s0ArchStorage?.reason === 'links-to' && (s0ArchImpact?.items ?? []).filter((item) => item?.documentId === 'home').length === 1,
      JSON.stringify(s0ArchImpact).slice(0, 300))
    const s0SearchImpact = await s0Call('rag_impact', { documentId: 'search' })
    const s0StorageFromSearch = s0Item(s0SearchImpact, 'storage')
    const s0StorageImpact = await s0Call('rag_impact', { documentId: 'storage' })
    const s0SearchFromStorage = s0Item(s0StorageImpact, 'search')
    check('Slice 0: rag_impact answers linked-from as well as links-to (storage→search is a one-way pair)',
      s0StorageFromSearch?.reason === 'linked-from' && s0PathOk(s0StorageFromSearch, 'search') && s0StorageFromSearch?.basis === 'link'
        && s0SearchFromStorage?.reason === 'links-to' && s0PathOk(s0SearchFromStorage, 'storage'),
      JSON.stringify({ fromSearch: s0StorageFromSearch, fromStorage: s0SearchFromStorage }).slice(0, 300))
    const s0Probe = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Impact Probe', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: s0Probe.document.id, links: ['ghost-impact'] } })
    const s0ProbeImpact = await s0Call('rag_impact', { documentId: s0Probe.document.id })
    const s0Broken = s0Item(s0ProbeImpact, 'ghost-impact')
    check('Slice 0: an unresolved member of either set is named broken-link',
      s0Broken?.reason === 'broken-link' && s0Broken?.basis === 'link' && s0PathOk(s0Broken, s0Probe.document.id),
      JSON.stringify(s0ProbeImpact).slice(0, 260))
    // `blocks-delete` exists ONLY under `intent:'delete'`, and it marks the documents whose incoming link blocks the
    // delete (DEFECTS' B2: an incoming Link edge blocks an engine delete regardless of state). **THE SEED HAS TWO
    // INCOMING LINKERS OF `architecture`** — `home.links` and `storage.links` both name it — so TWO blockers is a FIXTURE
    // FACT, not a tolerance: an engine delete of `architecture` is blocked by both documents.
    // ADJUDICATED 2026-12-16 (test bug, not an implementation gap): the row previously demanded exactly one blocker
    // (`home`), which the seed contradicts; the claim ("delete intent names the documents whose link blocks a delete") is
    // unchanged, only the count and the SET are stated.
    const s0DeleteImpact = await s0Call('rag_impact', { documentId: 'architecture', intent: 'delete' })
    const s0Blockers = (Array.isArray(s0DeleteImpact?.items) ? s0DeleteImpact.items : []).filter((item) => item?.reason === 'blocks-delete')
    const s0BlockerIds = s0Blockers.map((item) => item?.documentId).sort().join(',')
    const s0BlockerLinks = await Promise.all(s0Blockers.map((item) => s0Doc(item.documentId)))
    check("Slice 0: intent:'delete' reports the documents whose link blocks the delete as blocks-delete (the seed's two incoming linkers)",
      s0DeleteImpact?.intent === 'delete' && s0Blockers.length === 2 && s0BlockerIds === 'home,storage'
        && s0Blockers.every((item) => item?.reason === 'blocks-delete'
          && Array.isArray(item?.directions) && item.directions.includes('in'))
        && s0BlockerLinks.every((doc) => (doc?.links ?? []).includes('architecture'))
        && !(s0HomeImpact?.items ?? []).some((item) => item?.reason === 'blocks-delete')
        && !(s0ArchImpact?.items ?? []).some((item) => item?.reason === 'blocks-delete'),
      JSON.stringify({ blockers: s0Blockers.map((item) => ({ id: item?.documentId, reason: item?.reason, directions: item?.directions })), links: s0BlockerLinks.map((doc) => doc?.links) }).slice(0, 320))
    check('Slice 0: rag_impact refuses an unknown document by name (document-unknown)',
      s0Refused(await s0Call('rag_impact', { documentId: 'no-such-document' }), 'document-unknown'),
      JSON.stringify(await s0Call('rag_impact', { documentId: 'no-such-document' })).slice(0, 200))
    const s0DepthLow = await s0Call('rag_impact', { documentId: 'home', depth: 0 })
    const s0DepthHigh = await s0Call('rag_impact', { documentId: 'home', depth: 4 })
    check('Slice 0: rag_impact refuses depth 0 and depth 4 by name (depth-invalid)',
      s0Refused(s0DepthLow, 'depth-invalid') && s0Refused(s0DepthHigh, 'depth-invalid'),
      JSON.stringify({ depth0: s0DepthLow, depth4: s0DepthHigh }).slice(0, 240))
    check('Slice 0: rag_impact refuses an unknown intent by name (intent-invalid)',
      s0Refused(await s0Call('rag_impact', { documentId: 'home', intent: 'purge' }), 'intent-invalid'),
      JSON.stringify(await s0Call('rag_impact', { documentId: 'home', intent: 'purge' })).slice(0, 200))
    // **E1b CLOSES THE LAST BASIS**: `basis:['facts']` is legal now, and with no engine it answers the HONEST DEGRADATION
    // (a reason and zero fact items) rather than a refusal — an unavailable basis is not an unknown one.
    const s0FactsOnly = await s0Call('rag_impact', { documentId: 'home', basis: ['facts'] })
    check('E1b: the facts basis is legal on its own — with no engine it answers engineState:unavailable with a reason and ZERO fact items',
      s0FactsOnly?.status === 'answered' && s0FactsOnly?.engineState === 'unavailable'
        && typeof s0FactsOnly?.engineReason === 'string' && s0FactsOnly.engineReason !== ''
        && (s0FactsOnly?.items ?? []).length === 0
        && s0FactsOnly?.counts?.factHome === 0 && s0FactsOnly?.counts?.factCitation === 0
        && Array.isArray(s0FactsOnly?.basis) && s0FactsOnly.basis.join(',') === 'facts',
      JSON.stringify(s0FactsOnly).slice(0, 260))
    const s0DepthThree = await s0Call('rag_impact', { documentId: 'home', depth: 3 })
    check('Slice 0: depth 3 is accepted and the answer echoes the depth it walked',
      s0DepthThree?.status === 'answered' && s0DepthThree?.depth === 3, JSON.stringify({ status: s0DepthThree?.status, depth: s0DepthThree?.depth }))

    // (3) THE BOUNDED ANSWER: 125 documents linking the hub give 127 implicated documents; the answer is ≤120 items and
    // says so. Two batches carry the setup (createDocument ×125, then setLinks ×125), so the cost is two calls.
    const s0CapCreated = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: Array.from({ length: 125 }, (_, index) => ({ op: 'createDocument', title: 'Impact Cap ' + String(index), folder: 'Imports' })) } }))
    const s0CapIds = (s0CapCreated.results ?? []).map((row) => row.documentId)
    await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: s0CapIds.map((id) => ({ op: 'setLinks', documentId: id, links: ['home'] })) } })
    const s0CapImpact = await s0Call('rag_impact', { documentId: 'home' })
    const s0CapItems = Array.isArray(s0CapImpact?.items) ? s0CapImpact.items.length : -1
    check('Slice 0: rag_impact caps its answer at 120 items and says truncated (127 implicated documents)',
      s0CapItems === 120 && s0CapImpact?.truncated === true, JSON.stringify({ items: s0CapItems, truncated: s0CapImpact?.truncated }).slice(0, 200))
    // 127 items is also past the bundle's 50-item bound: the create refuses rather than minting an impossible bundle.
    check('Slice 0: cascade_create refuses a bundle past 50 items (cascade-too-large)',
      s0Refused(await s0Call('cascade_create', { documentId: 'home' }), 'cascade-too-large'),
      JSON.stringify(await s0Call('cascade_create', { documentId: 'home' })).slice(0, 200))
    await client.callTool({ name: 'module:astrographer-corpus.rag_bulk_delete', arguments: { documentIds: s0CapIds } })
    // ... and the OTHER bound: 40 documents of 2 KB each is 41 items (inside the cap) but ~80 KB of pre-images (past 64 KB).
    const s0BigCreated = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: Array.from({ length: 40 }, (_, index) => ({ op: 'createDocument', title: 'Impact Big ' + String(index), folder: 'Imports', body: 'x'.repeat(2048) })) } }))
    const s0BigIds = (s0BigCreated.results ?? []).map((row) => row.documentId)
    await client.callTool({ name: 'module:astrographer-corpus.edit_batch', arguments: { ops: s0BigIds.map((id) => ({ op: 'setLinks', documentId: id, links: ['workflow'] })) } })
    check('Slice 0: cascade_create refuses pre-images past 64 KB (cascade-too-large, the byte bound)',
      s0Refused(await s0Call('cascade_create', { documentId: 'workflow' }), 'cascade-too-large'),
      JSON.stringify(await s0Call('cascade_create', { documentId: 'workflow' })).slice(0, 220))
    await client.callTool({ name: 'module:astrographer-corpus.rag_bulk_delete', arguments: { documentIds: s0BigIds } })
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: s0Probe.document.id } })

    // (4) CREATE / GET / LIST, then the ATOMIC COMMIT: two writes change both documents, emit ONE delta, append ONE
    // journal entry and bump the corpus revision exactly once.
    const s0BundleAnswer = await s0Call('cascade_create', { documentId: 'workflow' })
    const s0Bundle = s0BundleOf(s0BundleAnswer)
    const s0BundleId = s0BundleIdOf(s0BundleAnswer)
    check('Slice 0: cascade_create answers an open bundle on the contract’s record',
      typeof s0BundleId === 'string' && /^cs-\d+$/.test(s0BundleId) && s0Bundle?.rootDocumentId === 'workflow'
        && s0Bundle?.state === 'open' && s0Bundle?.depth === 1 && s0Bundle?.intent === 'edit'
        && typeof s0Bundle?.createdAt === 'number' && typeof s0Bundle?.revision === 'number' && typeof s0Bundle?.epoch === 'string'
        && Array.isArray(s0Bundle?.items) && s0Bundle.items.length === 2
        && s0Bundle?.preImages === null && (s0Bundle?.commitRevision === null || s0Bundle?.commitRevision === undefined)
        && typeof s0Bundle?.externalPending === 'number',
      JSON.stringify(s0BundleAnswer).slice(0, 320))
    const s0GotBundle = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0BundleId }))
    const s0Listed = await s0Call('cascade_list', { state: 'open' })
    const s0ListedIds = (Array.isArray(s0Listed?.cascades) ? s0Listed.cascades : Array.isArray(s0Listed?.bundles) ? s0Listed.bundles : Array.isArray(s0Listed?.items) ? s0Listed.items : []).map((row) => row?.id)
    check('Slice 0: cascade_get reads the bundle back and cascade_list names it among the open ones',
      s0GotBundle?.id === s0BundleId && s0GotBundle?.state === 'open' && s0ListedIds.includes(s0BundleId),
      JSON.stringify({ got: s0GotBundle?.id, listed: s0ListedIds }).slice(0, 240))
    const s0PreHome = await s0Doc('home')
    const s0PreSearch = await s0Doc('search')
    const s0RevBeforeCommit = await s0Revision()
    const s0JournalBefore = (await s0Call('rag_journal', { limit: 50 }))?.entries ?? []
    const s0Committed = await s0Call('cascade_commit', { cascadeId: s0BundleId, writes: [
      { documentId: 'home', body: 'cascade home body' },
      { documentId: 'search', body: 'cascade search body' },
    ] })
    const s0PostHome = await s0Doc('home')
    const s0PostSearch = await s0Doc('search')
    check('Slice 0: a two-write commit changes both documents in one transaction',
      s0Committed?.status !== 'refused' && s0PostHome?.body === 'cascade home body' && s0PostSearch?.body === 'cascade search body',
      JSON.stringify({ commit: s0Committed, home: s0PostHome?.body, search: s0PostSearch?.body }).slice(0, 320))
    // **D-79: THE BUNDLE'S OWN RECORD ANSWERS A RECEIPT ON THE COMMIT'S ANSWER.** The corpus bytes are the corpus's durable
    // artifact; the bundle table is a SECOND one (`cascades.json`), and a commit that cannot record the bundle must say so.
    // `recordWrite:{ok:true, bytes}` here is the receipt the relaunch battery (`verify:cascade-persist`) proves arrives.
    check('D-79: the commit answers the bundle record’s durability receipt (recordWrite.ok:true with a byte count)',
      s0Committed?.recordWrite?.ok === true && typeof s0Committed?.recordWrite?.bytes === 'number'
        && s0Committed.recordWrite.bytes > 0 && typeof s0Committed?.recordWrite?.at === 'number',
      JSON.stringify(s0Committed?.recordWrite ?? null).slice(0, 200))
    const s0CommittedBundle = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0BundleId }))
    const s0PreImageIds = Object.keys(s0CommittedBundle?.preImages ?? {})
    check('Slice 0: the commit snapshots ONLY the bundle’s own items as pre-images (never all())',
      s0CommittedBundle?.state === 'committed' && s0PreImageIds.length > 0
        && s0PreImageIds.every((id) => (s0CommittedBundle?.items ?? []).some((item) => item?.documentId === id))
        && s0PreImageIds.includes('home') && s0PreImageIds.includes('search'),
      JSON.stringify({ state: s0CommittedBundle?.state, preImages: s0PreImageIds }).slice(0, 260))
    const s0JournalAfter = (await s0Call('rag_journal', { limit: 50 }))?.entries ?? []
    const s0KeyOf = (row) => String(row?.at) + '|' + String(row?.action) + '|' + String(row?.documentId) + '|' + String(row?.detail)
    const s0JournalGained = s0JournalAfter.filter((row) => !s0JournalBefore.some((old) => s0KeyOf(old) === s0KeyOf(row)))
    check('Slice 0: a two-write commit appends exactly ONE journal entry (not one per write)',
      s0JournalGained.length === 1, JSON.stringify({ gained: s0JournalGained }).slice(0, 260))
    const s0CommitDeltas = await s0ChangedRows((data) => {
      const changed = Array.isArray(data.changed) ? data.changed : []
      return changed.some((doc) => doc?.id === 'home') && changed.some((doc) => doc?.id === 'search')
    })
    check('Slice 0: a two-write commit emits exactly ONE corpus-changed delta carrying both documents',
      s0CommitDeltas.length === 1 && (s0CommitDeltas[0]?.data?.removed ?? []).length === 0,
      JSON.stringify({ deltas: s0CommitDeltas.length, changed: (s0CommitDeltas[0]?.data?.changed ?? []).map((doc) => doc?.id) }).slice(0, 240))
    const s0RevAfterCommit = await s0Revision()
    check('Slice 0: a two-write commit bumps the corpus revision exactly once',
      typeof s0RevBeforeCommit === 'number' && s0RevAfterCommit === s0RevBeforeCommit + 1,
      JSON.stringify({ before: s0RevBeforeCommit, after: s0RevAfterCommit }))
    check('Slice 0: the committed bundle records the revision it landed at (commitRevision)',
      typeof s0CommittedBundle?.commitRevision === 'number' && typeof s0RevAfterCommit === 'number'
        && s0CommittedBundle.commitRevision === s0RevAfterCommit,
      JSON.stringify({ commitRevision: s0CommittedBundle?.commitRevision, revision: s0RevAfterCommit }))
    // THE SURFACING PIN (review §7.9; FEATURE-MATRIX §2a): `revision` is PAINTED by the History pane's EXISTING status row
    // (`… · rev <n>`) and `corpusState` is painted CONDITIONALLY — `ready` is SILENCE, `in-memory`/`loading` are NAMED — so a
    // corpus that cannot persist is never silent. Both halves are asserted: the revision the mutation reported stands on the
    // row, and a ready corpus paints no degraded marker.
    const s0StatusLine = (html) => (/id="corpus-history-status"[^>]*>([^<]*)/.exec(html) ?? ['', ''])[1]
    const s0RevisionLine = (line, revision) => typeof revision === 'number' && new RegExp('(rev|revision)[: ]*' + String(revision) + '\\b').test(line)
    const s0StatusPainted = await waitFor('s0-corpus-status', (html) => s0RevisionLine(s0StatusLine(html), s0RevAfterCommit), 6_000)
    const s0StatusHealth = await s0Call('rag_health', {})
    check('Slice 0: the History pane’s status row names the revision the mutation reported (ready is silence, a degraded corpus is named)',
      typeof s0RevAfterCommit === 'number' && s0RevisionLine(s0StatusLine(s0StatusPainted), s0RevAfterCommit)
        && s0StatusHealth?.corpusState === 'ready' && !/in-memory|loading/.test(s0StatusLine(s0StatusPainted)),
      JSON.stringify({ status: s0StatusLine(s0StatusPainted).slice(0, 140), revision: s0RevAfterCommit, corpusState: s0StatusHealth?.corpusState }).slice(0, 260))

    // (5) A FAILING WRITE: the commit refuses as `cascade-failed` and NOTHING changes — no body, no revision, no state.
    // **THE FAILED OP IS A MALFORMED VALUE ON ONE OF THE BUNDLE'S OWN ITEMS (D-96)**: a write naming a document the bundle
    // does not list is refused BEFORE the apply (`cascade-foreign-document`), so the apply's own failure arm needs a write
    // whose DOCUMENT is in the bundle and whose VALUE the batch vocabulary refuses.
    const s0FailBundleId = s0BundleIdOf(await s0Call('cascade_create', { documentId: 'storage' }))
    const s0FailTarget = ((s0BundleOf(await s0Call('cascade_get', { cascadeId: s0FailBundleId }))?.items ?? [])[0] ?? {})?.documentId
    const s0RevBeforeFail = await s0Revision()
    const s0FailHome = (await s0Doc('home'))?.body
    const s0Failed = await s0Call('cascade_commit', { cascadeId: s0FailBundleId, writes: [{ documentId: s0FailTarget, body: 42 }] })
    check('Slice 0: a failing write refuses the commit by name (cascade-failed)',
      typeof s0FailTarget === 'string' && s0Refused(s0Failed, 'cascade-failed') && s0Failed?.failedIndex === 0,
      JSON.stringify(s0Failed).slice(0, 240))
    const s0FailState = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0FailBundleId }))
    check('Slice 0: a failed commit leaves nothing changed (revision, bodies and the bundle’s open state)',
      typeof s0RevBeforeFail === 'number' && (await s0Revision()) === s0RevBeforeFail
        && (await s0Doc('home'))?.body === s0FailHome && s0FailState?.state === 'open',
      JSON.stringify({ revision: [s0RevBeforeFail, await s0Revision()], state: s0FailState?.state }).slice(0, 240))

    // (6) THE ROLLBACK: byte-for-byte over the pre-images, then `cascade-stale` when the corpus moved, then
    // `cascade-not-committed` for a bundle the commit never took.
    const s0Rolled = await s0Call('cascade_rollback', { cascadeId: s0BundleId })
    const s0RestoredHome = await s0Doc('home')
    const s0RestoredSearch = await s0Doc('search')
    const s0RolledBundle = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0BundleId }))
    check('Slice 0: cascade_rollback restores the pre-images byte-for-byte and marks the bundle rolled-back',
      s0Rolled?.status !== 'refused' && JSON.stringify(s0RestoredHome) === JSON.stringify(s0PreHome)
        && JSON.stringify(s0RestoredSearch) === JSON.stringify(s0PreSearch) && s0RolledBundle?.state === 'rolled-back',
      JSON.stringify({ status: s0Rolled?.status, state: s0RolledBundle?.state, home: s0RestoredHome?.body }).slice(0, 300))
    const s0StaleBundleId = s0BundleIdOf(await s0Call('cascade_create', { documentId: 'workflow' }))
    const s0StaleCommit = await s0Call('cascade_commit', { cascadeId: s0StaleBundleId, writes: [{ documentId: 'search', body: 'stale search body' }] })
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: 'workflow', body: 'an edit between commit and rollback' } })
    const s0Stale = await s0Call('cascade_rollback', { cascadeId: s0StaleBundleId })
    check('Slice 0: an edit between commit and rollback refuses the rollback (cascade-stale)',
      s0StaleCommit?.status !== 'refused' && s0Refused(s0Stale, 'cascade-stale'), JSON.stringify({ commit: s0StaleCommit, rollback: s0Stale }).slice(0, 300))
    check('Slice 0: the refused rollback changes nothing (the committed bodies stand)',
      (await s0Doc('search'))?.body === 'stale search body',
      JSON.stringify({ search: (await s0Doc('search'))?.body }).slice(0, 200))
    check('Slice 0: cascade_rollback refuses a bundle that was never committed (cascade-not-committed)',
      s0Refused(await s0Call('cascade_rollback', { cascadeId: s0FailBundleId }), 'cascade-not-committed'),
      JSON.stringify(await s0Call('cascade_rollback', { cascadeId: s0FailBundleId })).slice(0, 220))
    const s0FailItems = Array.isArray(s0FailState?.items) ? s0FailState.items : []
    check('Slice 0: a duplicate add refuses by name (cascade-duplicate)',
      s0FailItems.length > 0
        && s0Refused(await s0Call('cascade_add', { cascadeId: s0FailBundleId, documentId: s0FailItems[0].documentId }), 'cascade-duplicate'),
      JSON.stringify({ items: s0FailItems.map((item) => item?.documentId), answer: await s0Call('cascade_add', { cascadeId: s0FailBundleId, documentId: s0FailItems[0]?.documentId }) }).slice(0, 260))

    // (7) THE AGENT'S BOUNDARY: the `cascades` family is the module's own door (no `authority` member), so the agent's
    // write answers `read-only` — the corpus has one writer.
    const s0AgentWrite = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['cascades'], value: { version: 1, seq: 0, bundles: {} }, tier: 'file' } }))
    check('Slice 0: an agent write to the cascades family answers read-only',
      s0AgentWrite.status === 'refused' && s0AgentWrite.reason === 'read-only', JSON.stringify(s0AgentWrite).slice(0, 240))

    // (8) THE SURFACE: the impact rows are painted INTO the cross-links list AFTER the existing link rows (so
    // `corpus-cross-slot-0` stays the link row), and the cascade state line is painted INTO the history list. The Commit
    // control moves that state line — the operator's own path to the transaction.
    const s0NavShown = (await view()).renderedHtml
    const s0HomeSlot = slotIndex(s0NavShown, 'corpus-nav', 'Home')
    if (s0HomeSlot >= 0) await dispatchRow(`corpus-nav-slot-${s0HomeSlot}`, 'click').catch(() => undefined)
    const s0CrossShown = await waitFor('s0-cross', (html) => /id="corpus-cross-slot-0"[^>]*data-doc="architecture"/.test(html), 6_000)
    const s0ImpactAnswered = await s0Call('rag_impact', { documentId: 'home' })
    const s0Painted = await waitFor('s0-impact-rows', (html) => /id="corpus-impact-slot-0"[^>]*data-reason="/.test(html), 6_000)
    const s0ImpactTag = tag(s0Painted, 'corpus-impact-slot-0')
    check('Slice 0: rag_impact paints its rows into the cross-links list (corpus-impact-slot-0 with data-doc/data-reason)',
      s0ImpactAnswered?.status === 'answered' && s0ImpactTag !== ''
        && /data-doc="[^"]+"/.test(s0ImpactTag) && /data-reason="(links-to|linked-from|broken-link)"/.test(s0ImpactTag)
        && /id="corpus-impact-title"/.test(s0Painted),
      JSON.stringify({ tag: s0ImpactTag, title: /id="corpus-impact-title"/.test(s0Painted) }).slice(0, 260))
    const s0ImpactTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const s0ImpactNode = (s0ImpactTargets.nodes ?? []).find((node) => node.cssId === 'corpus-impact-slot-0')
    check('Slice 0: the painted impact row carries the module’s own handler (corpus-impact-row)',
      (s0ImpactNode?.handlers ?? []).some((handler) => handler.name === 'corpus-impact-row'),
      JSON.stringify(s0ImpactNode?.handlers ?? null).slice(0, 220))
    check('Slice 0: the impact rows are APPENDED — corpus-cross-slot-0 is still the link row',
      /id="corpus-cross-slot-0"[^>]*data-doc="architecture"/.test(s0Painted)
        && s0Painted.indexOf('id="corpus-cross-slot-0"') < s0Painted.indexOf('id="corpus-impact-slot-0"'),
      JSON.stringify({ cross: /id="corpus-cross-slot-0"[^>]*data-doc="architecture"/.test(s0Painted) }).slice(0, 220))
    const s0ControlBundleId = s0BundleIdOf(await s0Call('cascade_create', { documentId: 'home' }))
    const s0ControlBundle = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0ControlBundleId }))
    const s0ControlItems = (s0ControlBundle?.items ?? []).map((item) => item?.documentId)
    const s0RevBeforePress = await s0Revision()
    const s0JournalBeforePress = (await s0Call('rag_journal', { limit: 50 }))?.entries ?? []
    const s0StatePainted = await waitFor('s0-cascade-state', (html) => /id="corpus-cascade-state"[^>]*>/.test(html), 6_000)
    const s0StateIndex = s0StatePainted.indexOf('id="corpus-cascade-state"')
    check('Slice 0: the cascade state line is painted into the history list (corpus-cascade-state after corpus-history-list)',
      s0StateIndex > 0 && s0StatePainted.indexOf('id="corpus-history-list"') > 0
        && s0StatePainted.indexOf('id="corpus-history-list"') < s0StateIndex
        && /open/.test((/id="corpus-cascade-state"[^>]*>([^<]*)/.exec(s0StatePainted) ?? ['', ''])[1]),
      (/id="corpus-cascade-state"[^>]*>[^<]*/.exec(s0StatePainted) ?? [''])[0].slice(0, 200))
    await dispatchRow('corpus-cascade-commit', 'click').catch(() => undefined)
    const s0StateAfterCommit = await waitFor('s0-cascade-committed', (html) => /id="corpus-cascade-state"[^>]*>[^<]*committed/.test(html), 6_000)
    check('Slice 0: the Commit control moves the state line (open → committed)',
      s0ControlBundleId !== undefined && /id="corpus-cascade-state"[^>]*>[^<]*committed/.test(s0StateAfterCommit),
      (/id="corpus-cascade-state"[^>]*>[^<]*/.exec(s0StateAfterCommit) ?? [''])[0].slice(0, 200))
    // **D-97 (the pane's own leg, ASSEMBLED layer): the press is a REAL commit of the bundle's own items — the control
    // used to send `writes: []`, so the tool took no pre-image, applied nothing, bumped the revision, journaled
    // `cascade-committed` and answered `committed`, and this row's state line moved for nothing. The measurement: every
    // item is pre-imaged, exactly ONE journal entry lands and it NAMES the item count, and the revision moves ONCE.
    // (Bodies are NOT asserted to change: the pane holds the bundle's item DOCUMENTS, never pending text, so its write
    // set is one body-less write per item — the press records an undo point, it does not invent content.)**
    const s0PressedBundle = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0ControlBundleId }))
    const s0PressedPreImages = Object.keys(s0PressedBundle?.preImages ?? {}).sort().join(',')
    const s0RevAfterPress = await s0Revision()
    const s0JournalAfterPress = (await s0Call('rag_journal', { limit: 50 }))?.entries ?? []
    const s0PressGained = s0JournalAfterPress.filter((row) => !s0JournalBeforePress.some((old) => s0KeyOf(old) === s0KeyOf(row)))
    check('D-97: the Commit control commits the bundle’s OWN items — one journal entry naming them, one revision bump, every item pre-imaged',
      s0ControlItems.length > 0 && s0PressedBundle?.state === 'committed'
        && s0PressedPreImages === [...s0ControlItems].sort().join(',')
        && s0PressGained.length === 1 && s0PressGained[0]?.action === 'cascade-committed'
        && String(s0PressGained[0]?.detail) === String(s0ControlBundleId) + ': ' + String(s0ControlItems.length) + ' write(s)'
        && s0RevAfterPress === s0RevBeforePress + 1,
      JSON.stringify({ items: s0ControlItems, preImages: s0PressedPreImages, gained: s0PressGained, revision: [s0RevBeforePress, s0RevAfterPress] }).slice(0, 420))
    // …and the payload the control used to send is now refused by name, with nothing changed.
    const s0EmptyBundleId = s0BundleIdOf(await s0Call('cascade_create', { documentId: 'workflow' }))
    const s0RevBeforeEmpty = await s0Revision()
    const s0EmptyCommit = await s0Call('cascade_commit', { cascadeId: s0EmptyBundleId, writes: [] })
    const s0EmptyBundle = s0BundleOf(await s0Call('cascade_get', { cascadeId: s0EmptyBundleId }))
    check('D-97: an EMPTY batch refuses cascade-empty and changes nothing (revision, bundle state)',
      s0EmptyCommit?.status === 'refused' && s0EmptyCommit?.reason === 'cascade-empty' && s0EmptyCommit?.cascadeId === s0EmptyBundleId
        && (await s0Revision()) === s0RevBeforeEmpty && s0EmptyBundle?.state === 'open',
      JSON.stringify({ answer: s0EmptyCommit, bundle: s0EmptyBundle?.state, revision: [s0RevBeforeEmpty, await s0Revision()] }).slice(0, 300))

    // ---- the retrieval audit log + the degenerate stream (the reference's Unit X) ----------------
    const streamed = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_stream', arguments: { query: 'architecture', limit: 3 } }))
    check('rag_stream returns the result frame then done', Array.isArray(streamed) && streamed.length === 2 && streamed[0]?.type === 'result' && Array.isArray(streamed[0]?.result?.results) && streamed[1]?.type === 'done', JSON.stringify(streamed).slice(0, 240))
    const streamBad = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_stream', arguments: { query: 'architecture', limit: -3 } }))
    check('rag_stream answers a validation fail-state as an error frame', Array.isArray(streamBad) && streamBad[0]?.type === 'error' && String(streamBad[0].error).includes('limit must be'), JSON.stringify(streamBad).slice(0, 220))
    const audited = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'workflow', requester: 'agent' } }))
    const queryAudit = textOf(await client.callTool({ name: 'module:astrographer-retrieval.get_query_audit_log', arguments: {} }))
    const auditRow = (queryAudit.entries ?? []).find((row) => row.query === 'workflow' && row.requester === 'agent')
    check('the audit log records the query with its provenance', auditRow !== undefined && auditRow.mode === 'flat' && auditRow.resultCount === audited.total && typeof auditRow.timestamp === 'string' && /Z$/.test(auditRow.timestamp), JSON.stringify(auditRow).slice(0, 240))
    check('the audit log lists newest first', (queryAudit.entries ?? []).length >= 2 && queryAudit.entries[0].query === 'workflow' && queryAudit.entries[1].query === 'architecture', JSON.stringify((queryAudit.entries ?? []).slice(0, 2)).slice(0, 240))
    const auditRequesters = new Set((queryAudit.entries ?? []).map((row) => row.requester))
    check('the audit log distinguishes the requester', auditRequesters.has('mcp') && auditRequesters.has('agent') && auditRequesters.has('ui'), JSON.stringify([...auditRequesters]))
    const auditAlias = (await client.listTools()).tools.map((tool) => tool.name)
    check('the audit and stream aliases are public', auditAlias.includes('rag.audit') && auditAlias.includes('rag.stream'), JSON.stringify(auditAlias.filter((name) => name === 'rag.audit' || name === 'rag.stream')))

    // ---- the content-window template store (the reference's code.template.*) ---------------------
    const tplDefault = textOf(await client.callTool({ name: 'module:astrographer-template.template_get', arguments: {} }))
    const tplZones = (tplDefault.template?.root?.children ?? []).map((child) => child?.placement?.placementName)
    check('template_get answers the default content-window template', tplDefault.source === 'default' && tplZones.includes('main'), JSON.stringify(tplDefault).slice(0, 260))
    const tplBad = textOf(await client.callTool({ name: 'module:astrographer-template.template_validate', arguments: { template: { root: { type: 'div', props: { id: 'wiki-root' }, children: [] } } } }))
    check('template_validate refuses a template that drops the targeted zone', tplBad.ok === false && tplBad.reason === 'missing-zone' && (tplBad.zones ?? []).includes('main'), JSON.stringify(tplBad).slice(0, 240))
    const tplSetBad = textOf(await client.callTool({ name: 'module:astrographer-template.template_set', arguments: { template: { root: { type: 'div', props: {} } } } }))
    const tplAfterBad = textOf(await client.callTool({ name: 'module:astrographer-template.template_get', arguments: {} }))
    check('template_set refuses an invalid template and leaves the store alone', tplSetBad.status === 'refused' && tplAfterBad.source === 'default', JSON.stringify(tplSetBad).slice(0, 240))
    const customTemplate = { root: { type: 'div', props: { id: 'wiki-root' }, children: [
      { type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } },
      { type: 'div', props: { id: 'zone:sidebar' }, placement: { placementName: 'sidebar' } },
    ] } }
    const tplSet = textOf(await client.callTool({ name: 'module:astrographer-template.template_set', arguments: { template: customTemplate } }))
    check('template_set stores a valid custom template', tplSet.status === 'applied' && tplSet.source === 'custom', JSON.stringify(tplSet).slice(0, 220))
    const tplCreated = textOf(await client.callTool({ name: 'module:astrographer-template.template_create', arguments: { zone: 'aside' } }))
    const tplCreatedZones = (tplCreated.template?.root?.children ?? []).map((child) => child?.placement?.placementName)
    check('template_create adds a zone container', tplCreated.status === 'applied' && tplCreatedZones.includes('aside') && tplCreatedZones.includes('main'), JSON.stringify(tplCreatedZones))
    const tplTargetedDelete = textOf(await client.callTool({ name: 'module:astrographer-template.template_delete', arguments: { zone: 'main' } }))
    const tplDelete = textOf(await client.callTool({ name: 'module:astrographer-template.template_delete', arguments: { zone: 'aside' } }))
    const tplDeletedZones = (tplDelete.template?.root?.children ?? []).map((child) => child?.placement?.placementName)
    check('template_delete refuses a targeted zone and drops another', tplTargetedDelete.status === 'refused' && tplDelete.status === 'applied' && !tplDeletedZones.includes('aside'), JSON.stringify(tplTargetedDelete).slice(0, 220))
    const tplReset = textOf(await client.callTool({ name: 'module:astrographer-template.template_reset', arguments: {} }))
    check('template_reset restores the default', tplReset.status === 'applied' && tplReset.source === 'default' && (tplReset.template?.root?.children ?? []).length === 1, JSON.stringify(tplReset).slice(0, 220))
    const tplAliases = (await client.listTools()).tools.map((tool) => tool.name)
    check('the template aliases are public', ['rag.template_get', 'rag.template_set', 'rag.template_reset'].every((name) => tplAliases.includes(name)), JSON.stringify(tplAliases.filter((name) => name.startsWith('rag.template'))))

    // ---- **D-88: THE TEMPLATE MODULE'S CLIENT HALF IS A CLIENT (the pane's controls are WIRED)** -------------------
    // LAYER (RCA-12): PURE/ENVELOPE. The DEPLOYED artifact's `client` string is evaluated against a fake capability `ctx`
    // — the renderer's own surface (`graph`/`action`/`call`/`events`/`render`/`log`/`node`) — so the claim is not "the
    // string mentions ctx": it is that the half RUNS as a client (it registers an action for every control the pane
    // authors), that every tool it calls is declared in `capabilities.requests`, and that a press repaints the pane's OWN
    // status row. The shape asserted is the FRAMEWORK's, not an internal: a client half is ONE function called with that
    // ctx, and before D-88 this one was the MAIN half's spelling — `app.call(...)` threw `app is not defined` at
    // evaluation, so the pane's contributions landed and NOTHING after them ran (every authored control dispatched a
    // NOOP). The live rows (`verify:rich`) prove the assembled app; this block proves the envelope cannot regress back.
    const TEMPLATE_DEFAULT = { root: { type: 'div', props: { id: 'wiki-root' }, children: [{ type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } }] } }
    const TEMPLATE_TYPED = { root: { type: 'div', props: { id: 'wiki-root' }, children: [
      { type: 'div', props: { id: 'zone:main' }, placement: { placementName: 'main' } },
      { type: 'div', props: { id: 'zone:rail' }, placement: { placementName: 'rail' } },
    ] } }
    const tplArtifact = JSON.parse(readFileSync(join(RUNTIME, 'modules', 'astrographer-template.json'), 'utf8'))
    const tplRequests = (tplArtifact.capabilities?.requests ?? []).map((entry) => entry.tool).sort()
    let tplFactory = null
    let tplFactoryError = null
    try { tplFactory = new Function(`"use strict"; return (${tplArtifact.client});`)() } catch (error) { tplFactoryError = error }
    check('D-88: the template module deploys a client half that evaluates to a function (the pane has a client at all)',
      tplFactoryError === null && typeof tplFactory === 'function' && typeof tplArtifact.client === 'string' && tplArtifact.client !== '',
      JSON.stringify({ source: typeof tplArtifact.client, error: tplFactoryError === null ? null : String(tplFactoryError?.message ?? tplFactoryError) }))
    // THE FAKE CAPABILITY CTX: every member the router hands a client half, RECORDED rather than emulated. `call` answers
    // the module's OWN tool shape (the `{status:'answered', value}` envelope the renderer's `callFor` resolves), so a
    // control's verdict is the fake's and the half cannot be credited with an answer it did not receive. `refuse` boots a
    // half whose calls answer a named refusal, which is the bounded failure arm's own scenario.
    const bootTemplateClient = (refuse = false) => {
      const state = { actions: new Map(), contributions: [], mounts: [], calls: [], logs: [], listeners: new Map(), applied: [] }
      const answerOf = (tool) => {
        if (tool === 'template_validate') return { ok: true, zones: ['main'] }
        if (tool === 'template_set') return { status: 'applied', source: 'custom', template: TEMPLATE_TYPED }
        if (tool === 'template_create') return { status: 'applied', source: 'custom', template: TEMPLATE_TYPED }
        if (tool === 'template_delete') return { status: 'applied', source: 'custom', template: TEMPLATE_DEFAULT }
        if (tool === 'template_reset') return { status: 'applied', source: 'default', template: TEMPLATE_DEFAULT }
        return { source: 'default', template: TEMPLATE_DEFAULT }
      }
      const tree = { allNodes: () => [
        { id: 'wire-template-input', props: { id: 'template-input' }, css: { id: 'template-input' }, content: JSON.stringify(TEMPLATE_DEFAULT) },
        { id: 'wire-template-zone', props: { id: 'template-zone' }, css: { id: 'template-zone' }, content: '' },
      ] }
      const api = { apply: (nodeId, mutations) => { state.applied.push({ nodeId, mutations }); return { status: 'applied' } } }
      const ctx = {
        graph: (contribution) => { state.contributions.push(contribution); return 'graph-handle' },
        action: (name, fn) => { state.actions.set(name, fn) },
        call: (tool, args) => {
          state.calls.push({ tool, args })
          if (refuse) return Promise.resolve({ status: 'refused', reason: 'call-undeclared', subject: tool, message: 'the harness refused it' })
          return Promise.resolve({ status: 'answered', value: answerOf(tool) })
        },
        events: { on: (name, fn) => { state.listeners.set(String(name), fn); return () => {} }, emit: () => true },
        render: { mount: (parentId, forest) => { state.mounts.push({ parentId, forest }); return { status: 'accepted' } } },
        log: (line, detail) => state.logs.push([line, detail]),
        node: () => ({ tree, clientAPI: api }),
        onDelivery: () => 'handle',
      }
      let threw = null
      try { tplFactory(ctx) } catch (error) { threw = error }
      return { state, tree, api, threw }
    }
    const tplBoot = bootTemplateClient(false)
    check('D-88: the client half RUNS as a client — the framework\'s own evaluation throws nothing and the half registers its actions',
      tplBoot.threw === null && tplBoot.state.actions.size > 0,
      JSON.stringify({ threw: tplBoot.threw === null ? null : String(tplBoot.threw?.message ?? tplBoot.threw), actions: [...tplBoot.state.actions.keys()] }).slice(0, 320))
    // EVERY AUTHORED CONTROL IS WIRED: the pane's contribution (which the half itself called `graph` with) carries the
    // controls, and each one's handler names an action the SAME half registered — the framework installs the live action
    // over the authored NOOP body by name, so an unregistered name is a dead row.
    const tplControls = []
    const walkTemplateNodes = (nodes) => {
      for (const node of nodes ?? []) {
        if (node === null || typeof node !== 'object') continue
        const id = typeof node.css?.id === 'string' ? node.css.id : (typeof node.props?.id === 'string' ? node.props.id : null)
        const handlers = Array.isArray(node.handlers) ? node.handlers.map((handler) => String(handler?.name ?? '')) : []
        if (id !== null && handlers.length > 0) tplControls.push({ id, handlers })
        if (Array.isArray(node.children)) walkTemplateNodes(node.children)
      }
    }
    for (const contribution of tplBoot.state.contributions) walkTemplateNodes(contribution?.nodes)
    const unwiredControls = tplControls.filter((control) => !control.handlers.every((name) => tplBoot.state.actions.has(name)))
    check('D-88: every control the template pane authors names an action this client registers (no authored NOOP row)',
      tplControls.length >= 8 && unwiredControls.length === 0,
      JSON.stringify({ controls: tplControls.length, unwired: unwiredControls.map((control) => control.id + ':' + control.handlers.join('+')) }).slice(0, 360))
    // THE PRESS DOOR IS THE FRAMEWORK'S OWN: a pane handler receives the supervisor's handlerContext `{node, tree,
    // clientAPI, supervisor}` and the event's args. Every control is pressed here, and every tool the half REACHES is
    // recorded — so the request declaration is checked against the calls the half actually makes, not against a comment.
    const pressTemplate = async (boot, name, value) => {
      const fn = boot.state.actions.get(name)
      if (typeof fn !== 'function') return { missing: true }
      const result = await fn({ node: null, tree: boot.tree, clientAPI: boot.api, supervisor: null }, value)
      // A control answers SYNCHRONOUSLY and the call's answer repaints a turn later (the framework's after-turn rule), so
      // the harness drains the promise queue ONLY — no clock advance, no timer: what the row then reads was caused by the
      // call's own settle.
      await Promise.resolve()
      await Promise.resolve()
      return { result }
    }
    const tplPressed = []
    const tplTextInvalid = JSON.stringify({ root: { type: 'div', props: { id: 'wiki-root' }, children: [] } })
    for (const control of tplControls) {
      for (const name of control.handlers) {
        if (!tplBoot.state.actions.has(name)) continue
        const value = name === 'template-edit' ? tplTextInvalid : (name === 'template-zone-edit' ? 'aside' : undefined)
        tplPressed.push({ id: control.id, name, ...(await pressTemplate(tplBoot, name, value)) })
      }
    }
    const tplCallTools = [...new Set(tplBoot.state.calls.map((call) => call.tool))].sort()
    const tplUndeclared = tplCallTools.filter((tool) => !tplRequests.includes(tool))
    const tplSourceDoor = /(^|[^A-Za-z0-9_$.])app\s*\./.test(String(tplArtifact.client ?? ''))
    check('D-88: the client half reaches its OWN module through `ctx.call` (never the main half\'s `app`), and every tool it calls is declared in capabilities.requests',
      tplSourceDoor === false && tplPressed.every((press) => press.missing !== true) && tplCallTools.length === 6 && tplUndeclared.length === 0,
      JSON.stringify({ appDot: tplSourceDoor, pressed: tplPressed.length, calls: tplCallTools, undeclared: tplUndeclared, declared: tplRequests }).slice(0, 420))
    // A PRESS REPAINTS THE PANE'S OWN ROWS: the status row is mounted under the pane's DECLARED list container and names
    // the outcome and the record's shape — a press that only re-states the same text is not a paint.
    const tplStatusOf = (boot, from = 0) => {
      const mounts = boot.state.mounts.slice(from).filter((mount) => mount.parentId === 'template-editor-list')
      const last = mounts[mounts.length - 1]
      const node = last && Array.isArray(last.forest) ? last.forest[0] : null
      return { parent: last ? last.parentId : null, id: node && node.props ? node.props.id : null, text: node ? String(node.content ?? '') : '' }
    }
    const tplAfterValidate = tplBoot.state.mounts.length
    await pressTemplate(tplBoot, 'template-validate')
    const tplValidateRow = tplStatusOf(tplBoot, tplAfterValidate)
    const tplAfterSave = tplBoot.state.mounts.length
    await pressTemplate(tplBoot, 'template-save')
    const tplSaveRow = tplStatusOf(tplBoot, tplAfterSave)
    check('D-88: a press repaints the pane\'s own status row with the outcome AND the record\'s shape',
      tplValidateRow.parent === 'template-editor-list' && tplValidateRow.id === 'template-status' && /^validate: valid/.test(tplValidateRow.text) && /zones: main/.test(tplValidateRow.text)
        && tplSaveRow.id === 'template-status' && /^saved/.test(tplSaveRow.text) && /source: custom/.test(tplSaveRow.text) && /container\(s\)/.test(tplSaveRow.text),
      JSON.stringify({ validate: tplValidateRow, save: tplSaveRow }).slice(0, 420))
    // A REFUSAL IS NAMED, AND THE PANE'S OWN ECHO IS NOT ANNOUNCED AS A FOREIGN CHANGE (adversarial: the main half emits
    // `template-changed` for EVERY write, including the one a press here just made — an unguarded subscription overwrites the
    // press's own outcome line with "(changed …)" a turn later, which is a lie about who changed it).
    const tplRefusedBoot = bootTemplateClient(true)
    await pressTemplate(tplRefusedBoot, 'template-save')
    const tplRefusedRow = tplStatusOf(tplRefusedBoot)
    check('D-88: a refused call is NAMED in the status row (the reason by name, never a silent no-op)',
      /^save: call-undeclared/.test(tplRefusedRow.text),
      JSON.stringify(tplRefusedRow).slice(0, 260))
    await pressTemplate(tplBoot, 'template-reset')
    const tplListener = tplBoot.state.listeners.get('module:astrographer-template.template-changed')
    const tplBeforeEcho = tplBoot.state.mounts.length
    if (typeof tplListener === 'function') tplListener({ data: { source: 'default', template: TEMPLATE_DEFAULT } })
    const tplEchoMounts = tplBoot.state.mounts.length - tplBeforeEcho
    if (typeof tplListener === 'function') tplListener({ data: { source: 'custom', template: TEMPLATE_TYPED } })
    const tplForeignRow = tplStatusOf(tplBoot, tplBeforeEcho)
    check('D-88: a FOREIGN store change is announced in the status row, while the pane\'s own write is not re-announced',
      typeof tplListener === 'function' && tplEchoMounts === 0
        && /^store: custom/.test(tplForeignRow.text) && /\(changed; Reload adopts it\)/.test(tplForeignRow.text),
      JSON.stringify({ echoMounts: tplEchoMounts, foreign: tplForeignRow }).slice(0, 320))
    // THE CENSUS IS UNCHANGED: this unit wires the half; it adds no tool, no leaf and no pane.
    const tplToolIds = (tplArtifact.capabilities?.tools ?? []).map(String).sort()
    const tplLeafNames = (tplArtifact.capabilities?.publicTools ?? []).map((entry) => String(entry.name)).sort()
    check('D-88: the template module\'s census is unchanged (six tools, six leaves, one pane)',
      tplToolIds.length === 6 && tplRequests.join(',') === tplToolIds.join(',')
        && tplLeafNames.join(',') === 'template_create,template_delete,template_get,template_reset,template_set,template_validate'
        && (tplArtifact.capabilities?.panes ?? []).length === 1 && (tplArtifact.capabilities?.panes ?? [])[0]?.paneId === 'pane-template-editor',
      JSON.stringify({ tools: tplToolIds, leaves: tplLeafNames, panes: (tplArtifact.capabilities?.panes ?? []).map((pane) => pane.paneId), requests: tplRequests }).slice(0, 420))

    // ---- the document graph projection (the reference's rag.list_nodes / rag.get_edges) ---------
    const nodeCensus = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: {} }))
    const homeHead = (nodeCensus.nodes ?? []).find((node) => node.id === 'home')
    const homeSections = (nodeCensus.nodes ?? []).filter((node) => node.documentId === 'home' && node.id !== 'home')
    check('rag_list_nodes projects a head and section nodes per document', homeHead !== undefined && homeHead.type === 'h1' && homeHead.ownedNodeIds === homeSections.length && homeSections.length >= 1 && homeSections.every((node) => node.type === 'p'), JSON.stringify({ head: homeHead, sections: homeSections.length }).slice(0, 260))
    check('rag_list_nodes truncates the content preview', (nodeCensus.nodes ?? []).every((node) => typeof node.content === 'string' && node.content.length <= 80), String((nodeCensus.nodes ?? []).length))
    const allEdges = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_edges', arguments: {} }))
    const homeEdges = (allEdges.edges ?? []).filter((edge) => (edge.documentIds ?? []).includes('home'))
    const headEdge = homeEdges.find((edge) => edge.kind === 'doc-head')
    const crosslink = homeEdges.find((edge) => edge.kind === 'crosslink' && edge.target === 'architecture')
    check('rag_get_edges carries the document flow and the crosslinks', headEdge !== undefined && headEdge.source === 'home' && headEdge.target?.startsWith('home/') && crosslink !== undefined, JSON.stringify({ headEdge, crosslink }).slice(0, 300))
    const nodeEdges = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_edges', arguments: { nodeId: 'architecture' } }))
    check('rag_get_edges filters by nodeId', (nodeEdges.edges ?? []).length >= 2 && (nodeEdges.edges ?? []).every((edge) => edge.source === 'architecture' || edge.target === 'architecture'), JSON.stringify((nodeEdges.edges ?? []).slice(0, 2)).slice(0, 260))
    // The reference's rag.get_document returns the document's SUBTREE (nodes + edges); the replica's
    // document record now carries its projection beside the record.
    const homeSubtree = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: 'home' } }))
    const homeNodes = (homeSubtree.nodes ?? []).filter((node) => node.documentId === 'home')
    const subtreeEdges = homeSubtree.edges ?? []
    check('rag_get_document carries the document subtree', homeNodes.length >= 2 && homeNodes[0].id === 'home' && subtreeEdges.some((edge) => edge.kind === 'doc-head' && edge.source === 'home') && subtreeEdges.some((edge) => edge.kind === 'crosslink' && edge.target === 'architecture'), JSON.stringify({ nodes: homeNodes.length, edges: subtreeEdges.length }).slice(0, 220))
    const scopedNodes = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: { documentId: 'home' } }))
    check('rag_list_nodes scopes to one document', (scopedNodes.nodes ?? []).length >= 2 && (scopedNodes.nodes ?? []).every((node) => node.documentId === 'home'), JSON.stringify(scopedNodes.nodes?.map((node) => node.id)).slice(0, 220))
    const graphAliases = (await client.listTools()).tools.map((tool) => tool.name)
    check('the graph aliases are public', graphAliases.includes('rag.list_nodes') && graphAliases.includes('rag.get_edges'), JSON.stringify(graphAliases.filter((name) => name === 'rag.list_nodes' || name === 'rag.get_edges')))

    // ---- the node-level edit family (the reference's edit.* node ops) ----------------------------
    const nodeDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Node Ops', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: nodeDoc.document.id, body: 'first section\n\nsecond section' } })
    const nodeDocId = nodeDoc.document.id
    const censusBefore = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: {} }))
    const sectionsBefore = (censusBefore.nodes ?? []).filter((node) => node.documentId === nodeDocId && node.id !== nodeDocId).length
    const nodeCreated = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_create_node', arguments: { parentId: nodeDocId, content: 'third section' } }))
    const censusAfter = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: {} }))
    const sectionsAfter = (censusAfter.nodes ?? []).filter((node) => node.documentId === nodeDocId && node.id !== nodeDocId).length
    check('edit_create_node appends a section the projection sees', nodeCreated.status === 'created' && nodeCreated.node?.type === 'p' && sectionsAfter === sectionsBefore + 1 && nodeCreated.node.id === nodeDocId + '/c3', JSON.stringify(nodeCreated).slice(0, 220))
    const createdBadType = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_create_node', arguments: { documentId: nodeDocId, type: 'table', content: 'x' } }))
    check('edit_create_node refuses a type the document body cannot carry', createdBadType.status === 'refused' && createdBadType.reason === 'type-unsupported', JSON.stringify(createdBadType).slice(0, 200))
    const deleted = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_delete_node', arguments: { nodeId: nodeDocId + '/p3' } }))
    const deletedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: nodeDocId } }))
    check('edit_delete_node removes the section from the body', deleted.removed === true && !String(deletedRead.document?.body ?? '').includes('third section'), JSON.stringify(deleted).slice(0, 200))
    const deleteHead = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_delete_node', arguments: { nodeId: nodeDocId } }))
    const deleteAbsent = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_delete_node', arguments: { nodeId: nodeDocId + '/p9' } }))
    check('edit_delete_node refuses a head and no-ops an absent node', deleteHead.status === 'refused' && deleteHead.reason === 'head-not-removable' && deleteAbsent.removed === false, JSON.stringify({ deleteHead, deleteAbsent }).slice(0, 260))
    const edgeDoc = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Edge Target', folder: 'Drafts' } }))
    const edgeSet = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_set_edge', arguments: { kind: 'crosslink', source: nodeDocId, target: edgeDoc.document.id } }))
    const edgeGraph = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_edges', arguments: { nodeId: nodeDocId } }))
    const edgeSelf = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_set_edge', arguments: { kind: 'crosslink', source: nodeDocId, target: nodeDocId } }))
    check('edit_set_edge writes the crosslink the graph reads', edgeSet.status === 'applied' && (edgeGraph.edges ?? []).some((edge) => edge.kind === 'crosslink' && edge.target === edgeDoc.document.id) && edgeSelf.status === 'refused', JSON.stringify(edgeSet).slice(0, 240))
    const nodeMerged = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_merge_node', arguments: { sourceId: nodeDocId + '/p2', targetId: nodeDocId + '/p1' } }))
    const nodeMergedRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: nodeDocId } }))
    check('edit_merge_node folds the source section into the target', nodeMerged.status === 'applied' && String(nodeMergedRead.document?.body ?? '').includes('first section') && String(nodeMergedRead.document?.body ?? '').includes('second section') && String(nodeMergedRead.document?.body ?? '').indexOf('first section') < String(nodeMergedRead.document?.body ?? '').indexOf('second section'), JSON.stringify(nodeMerged).slice(0, 220))
    const splitSource = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Split Doc', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId: splitSource.document.id, body: 'alpha beta' } })
    const nodeSplit = textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_split_node', arguments: { nodeId: splitSource.document.id + '/p1', at: 5 } }))
    const nodeSplitRead = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId: splitSource.document.id } }))
    const splitBody = String(nodeSplitRead.document?.body ?? '')
    check('edit_split_node splits a section at the offset', nodeSplit.status === 'split' && splitBody.startsWith('alpha') && splitBody.includes('beta') && splitBody.split(/\n\s*\n/).filter((part) => part.trim() !== '').length === 2, JSON.stringify(nodeSplit).slice(0, 220))
    // ---- C3: THE CHUNK BASIS, HONESTLY DEGRADED (SPEC-impact-cascade §4) ----------------------------------------
    // LAYER (RCA-12): assembled app over MCP, WITHOUT the engine. This battery has no Gnosis bridge, so it is the one
    // place the DEGRADATION arms are measurable end-to-end: `basis:['chunks']` must answer `engineState:'unavailable'` with
    // a reason and ZERO invented items, the links basis must still answer in FULL beside it, `basis:['facts']` must answer
    // the SAME degradation (a legal basis, an unavailable engine — E1b), and the request/reply channel must be exactly ONE
    // request per call. The merge rule, the cache HIT and the `#pre/` instability flag need a real engine (or a synthetic
    // reply) — `verify:gnosis` and `verify:corpus-unit`.
    const c3Mark = async () => (await s0Broker()).reduce((top, row) => Math.max(top, typeof row.seq === 'number' ? row.seq : 0), 0)
    const c3Requests = async (mark) => {
      const page = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { since: mark, name: 'module:astrographer-corpus.chunk-impact-request', limit: 200 } }))
      const rows = Array.isArray(page) ? page : page.records ?? []
      return rows.filter((row) => row.name === 'module:astrographer-corpus.chunk-impact-request')
    }
    const c3BasisOf = (answer) => (Array.isArray(answer?.basis) ? answer.basis : [answer?.basis]).filter((held) => typeof held === 'string')
    const c3ChunkItems = (answer) => (Array.isArray(answer?.items) ? answer.items : []).filter((item) => item?.basis === 'chunk')
    const c3Ids = (answer) => (Array.isArray(answer?.items) ? answer.items : []).map((item) => item?.documentId).sort().join(',')

    // (1) THE CHUNKS BASIS ALONE, ENGINE DOWN: a named refusal would hide the links answer; an invented item would be a
    // lie. The answer names the engine state AND the reason, and the four chunk-derived counts are ZERO by name.
    const c3ChunkOnlyMark = await c3Mark()
    const c3ChunkOnly = await s0Call('rag_impact', { documentId: 'home', basis: ['chunks'] })
    const c3ChunkOnlyRequests = await c3Requests(c3ChunkOnlyMark)
    check('C3: basis:[\'chunks\'] with no engine answers engineState:unavailable with a reason and ZERO chunk items (never an invented item, never a hang)',
      c3ChunkOnly?.status === 'answered' && c3ChunkOnly?.engineState === 'unavailable'
        && typeof c3ChunkOnly?.engineReason === 'string' && c3ChunkOnly.engineReason !== ''
        && c3ChunkItems(c3ChunkOnly).length === 0 && (c3ChunkOnly?.items ?? []).length === 0
        && c3ChunkOnly?.counts?.crosslinkedBy === 0 && c3ChunkOnly?.counts?.crosslinksTo === 0
        && c3ChunkOnly?.counts?.siblingSection === 0 && c3ChunkOnly?.counts?.parentSection === 0
        && c3ChunkOnly?.cache === 'miss' && c3BasisOf(c3ChunkOnly).join(',') === 'chunks',
      JSON.stringify({ answer: c3ChunkOnly, requests: c3ChunkOnlyRequests.length }).slice(0, 340))

    // (2) ONE ASK PER CALL: the request the corpus emitted names the contract's four members, asks ONE hop, and the call
    // emits EXACTLY one of them. A storm would be a defect, so the count is the row.
    const c3Ask = c3ChunkOnlyRequests[0]
    check('C3: exactly ONE chunk-impact-request per rag_impact call, naming {requestId, documentId, nodeId, depth:1}',
      c3ChunkOnlyRequests.length === 1 && c3Ask !== undefined
        && typeof c3Ask.data?.requestId === 'string' && c3Ask.data.requestId !== ''
        && c3Ask.data?.documentId === 'home' && c3Ask.data?.nodeId === 'home/c1' && c3Ask.data?.depth === 1,
      JSON.stringify({ requests: c3ChunkOnlyRequests.length, data: c3Ask?.data ?? null }).slice(0, 300))

    // (3) THE LINKS BASIS BESIDE IT: the default basis is BOTH, the links set is UNCHANGED (the seed's home → architecture
    // and workflow, `links-to`), the bound and the counts still answer, and the chunk half adds NOTHING with no engine.
    const c3BothMark = await c3Mark()
    const c3Both = await s0Call('rag_impact', { documentId: 'home' })
    const c3BothRequests = await c3Requests(c3BothMark)
    const c3BothArch = s0Item(c3Both, 'architecture')
    check('C3: the DEFAULT basis is all three — the full links answer stands beside an unavailable engine (links-to, path, counts, truncated)',
      c3BasisOf(c3Both).join(',') === 'links,chunks,facts' && c3Both?.status === 'answered'
        && c3BothArch?.reason === 'links-to' && c3BothArch?.basis === 'link' && s0PathOk(c3BothArch, 'home')
        && c3Ids(c3Both) === 'architecture,workflow'
        && c3Both?.truncated === false && typeof c3Both?.counts?.out === 'number' && c3Both.counts.out === 2
        && c3Both?.counts?.factHome === 0 && c3Both?.counts?.factCitation === 0
        && c3Both?.engineState === 'unavailable' && c3BothRequests.length === 1,
      JSON.stringify({ answer: c3Both, requests: c3BothRequests.length }).slice(0, 340))

    // (4) THE CACHE, WITHOUT AN ENGINE: nothing was learnt (no watermark), so the answer cannot be a HIT — and that is the
    // assertable half here. The `verify:gnosis` battery measures the HIT (and zero second request) against a real engine.
    const c3Again = await s0Call('rag_impact', { documentId: 'home' })
    check('C3: a repeated call with no engine answers cache:miss again with the SAME links set (a hit needs a watermark; verify:gnosis measures the hit)',
      c3Again?.cache === 'miss' && c3Again?.engineState === 'unavailable' && c3Ids(c3Again) === c3Ids(c3Both),
      JSON.stringify({ cache: c3Again?.cache, ids: c3Ids(c3Again) }).slice(0, 240))

    // (5) A LINKS-ONLY CALL ASKS NOTHING (the chunk basis was not requested, so a request would be bus noise) and answers no
    // engine members at all — there is nothing to report.
    const c3LinksMark = await c3Mark()
    const c3LinksOnly = await s0Call('rag_impact', { documentId: 'home', basis: ['links'] })
    const c3LinksRequests = await c3Requests(c3LinksMark)
    check('C3: basis:[\'links\'] asks the engine NOTHING and carries no engine members (a request would be noise)',
      c3BasisOf(c3LinksOnly).join(',') === 'links' && c3LinksRequests.length === 0
        && c3LinksOnly?.engineState === undefined && c3LinksOnly?.cache === undefined,
      JSON.stringify({ basis: c3LinksOnly?.basis, requests: c3LinksRequests.length, engineState: c3LinksOnly?.engineState }).slice(0, 240))

    // (6) `depth` applies to the links BFS; the CHUNK neighbourhood is ONE hop only, and the request says so.
    const c3DeepMark = await c3Mark()
    const c3Deep = await s0Call('rag_impact', { documentId: 'home', depth: 3, basis: ['chunks'] })
    const c3DeepRequests = await c3Requests(c3DeepMark)
    check('C3: depth 3 widens the links walk but the chunk neighbourhood stays ONE hop (the request always carries depth:1)',
      c3Deep?.status === 'answered' && c3Deep?.depth === 3 && c3DeepRequests.length === 1 && c3DeepRequests[0]?.data?.depth === 1,
      JSON.stringify({ depth: c3Deep?.depth, asked: c3DeepRequests[0]?.data ?? null }).slice(0, 240))

    // (7) THE FACTS BASIS (E1b) — THE DEGRADATION ARM, END TO END: with no engine the fact counts are zero by name, the
    // basis is echoed, and a cascade that asked it records the engine state.
    const c3Facts = await s0Call('rag_impact', { documentId: 'home', basis: ['facts'] })
    check('E1b: basis:[\'facts\'] with no engine answers the degradation (unavailable + reason + zero factHome/factCitation, no invented item)',
      c3Facts?.status === 'answered' && c3Facts?.engineState === 'unavailable'
        && typeof c3Facts?.engineReason === 'string' && c3Facts.engineReason !== ''
        && (c3Facts?.items ?? []).length === 0 && c3BasisOf(c3Facts).join(',') === 'facts'
        && c3Facts?.counts?.factHome === 0 && c3Facts?.counts?.factCitation === 0,
      JSON.stringify(c3Facts).slice(0, 260))

    // (8) THE BUNDLE RECORDS THE ENGINE STATE (the review's M4): a cascade created against a dead engine is marked
    // partial, so a reader days later knows the item set was not the whole story.
    const c3BundleAnswer = await s0Call('cascade_create', { documentId: 'home', basis: ['links', 'chunks', 'facts'] })
    const c3Bundle = s0BundleOf(c3BundleAnswer)
    check('C3: a cascade created with the engine down records engineState/engineReason on the bundle (a partial cascade says so)',
      c3Bundle?.engineState === 'unavailable' && typeof c3Bundle?.engineReason === 'string' && c3Bundle.engineReason !== ''
        && (c3Bundle?.items ?? []).every((item) => item?.basis === 'link')
        && !(c3Bundle?.items ?? []).some((item) => item?.documentId === 'home'),
      JSON.stringify({ engineState: c3Bundle?.engineState, engineReason: c3Bundle?.engineReason, items: (c3Bundle?.items ?? []).map((item) => item?.documentId) }).slice(0, 300))

    // (9) THE OPERATOR'S OWN WARNING: the impact title names the engine state, so a degraded cascade is legible on screen
    // and not only in the tool answer (the reason and the cache stay agent diagnostics). The call is re-issued with items,
    // because a chunk-only answer with no engine paints no row at all (zero items) and would leave the previous title.
    await s0Call('rag_impact', { documentId: 'home' })
    const c3Painted = await waitFor('c3-impact-engine', (html) => /id="corpus-impact-title"[^>]*>[^<]*engine unavailable/.test(html), 6_000)
    check('C3: the impact title names the unavailable engine (the operator sees the partial answer, not only the agent)',
      /id="corpus-impact-title"[^>]*>[^<]*engine unavailable/.test(c3Painted),
      (/id="corpus-impact-title"[^>]*>[^<]*/.exec(c3Painted) ?? [''])[0].slice(0, 200))

    // ---- C1a: THE CHUNK LEDGER AND THE ID AUTHORITY (SPEC-impact-cascade §3, scheme D) ---------------------------
    // LAYER (RCA-12): assembled app over MCP. A fact cites `(documentId, chunkId)`, so the corpus mints `<doc>/c<n>`
    // ONCE per chunk and keeps a per-document ledger: a chunk keeps its id when its text moves, and a vanished chunk
    // keeps its entry with `hash:''` (the engine's update route replaces the whole node set and checks no citation, so
    // that retained entry is the only thing between a section delete and a silently orphaned fact). The deterministic
    // id matrix (insert BEFORE/AFTER, rename, delete, idempotence, import) is `verify:corpus-unit`'s, which can hold
    // the storage door still; these rows prove the same authority over the wire.
    const c1Read = async (documentId) => textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_document', arguments: { documentId } }))
    const c1Set = async (documentId, body) => textOf(await client.callTool({ name: 'module:astrographer-corpus.edit_set_content', arguments: { documentId, body } }))
    const c1Chunks = async (documentId) => (await c1Read(documentId)).document?.chunks ?? []
    const c1Ids = (chunks) => (Array.isArray(chunks) ? chunks : []).map((chunk) => chunk?.chunkId).join(',')
    const c1Live = (chunks) => (Array.isArray(chunks) ? chunks : []).filter((chunk) => chunk && typeof chunk.hash === 'string' && chunk.hash !== '')
    const homeLedger = await c1Chunks('home')
    check('C1a: a seed document carries its ledger (one chunk per blank-line block, path #pre/<n>, a non-empty hash)',
      homeLedger.length >= 1 && homeLedger[0]?.chunkId === 'home/c1' && (homeLedger[0]?.headingPath ?? []).join('>') === '#pre/1'
        && typeof homeLedger[0]?.hash === 'string' && homeLedger[0].hash !== ''
        && typeof homeLedger[0]?.start === 'number' && homeLedger[0]?.end > homeLedger[0]?.start,
      JSON.stringify(homeLedger).slice(0, 280))
    const ledgerList = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_documents', arguments: {} }))
    const ledgerRows = ledgerList.documents ?? []
    check('C1a: list() carries the ledger for EVERY document (a live chunk per body block; a retained hash:"" row when the body is empty)',
      ledgerRows.length > 0 && ledgerRows.every((row) => {
        const chunks = Array.isArray(row.chunks) ? row.chunks : null
        if (chunks === null) return false
        const live = chunks.filter((chunk) => chunk && typeof chunk.hash === 'string' && chunk.hash !== '')
        const empty = String(row.body ?? '').trim() === ''
        // AN EMPTIED BODY KEEPS ITS LEDGER (all rows vanished, `hash:''`): that retained row is the citation guard, so
        // "no chunks" is the wrong claim for it — "no LIVE chunk" is the right one.
        if (empty ? live.length !== 0 : live.length < 1) return false
        return chunks.every((chunk) => typeof chunk.chunkId === 'string' && chunk.chunkId.indexOf(row.id + '/c') === 0
          && typeof chunk.hash === 'string' && typeof chunk.start === 'number' && typeof chunk.end === 'number'
          && Array.isArray(chunk.headingPath))
      }),
      JSON.stringify({ documents: ledgerRows.length, violations: ledgerRows.filter((row) => !Array.isArray(row.chunks) || ((String(row.body ?? '').trim() === '') ? (row.chunks ?? []).some((chunk) => chunk.hash !== '') : !(row.chunks ?? []).some((chunk) => chunk.hash !== ''))).map((row) => ({ id: row.id, body: String(row.body ?? '').length, chunks: (row.chunks ?? []).length })) }).slice(0, 300))
    const ledgerDocMade = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Ledger Walk', folder: 'Drafts' } }))
    const ledgerDocId = ledgerDocMade.document.id
    await c1Set(ledgerDocId, '# One\none body\n\n# Two\ntwo body\n\n# Three\nthree body')
    const threeChunks = await c1Chunks(ledgerDocId)
    check('C1a: three headings mint three chunks, <doc>/c1..c3, one per heading section (id = boundary, not an ordinal of the body)',
      c1Ids(threeChunks) === ledgerDocId + '/c1,' + ledgerDocId + '/c2,' + ledgerDocId + '/c3'
        && threeChunks.map((chunk) => (chunk.headingPath ?? []).join('>')).join(',') === 'One,Two,Three',
      JSON.stringify(threeChunks.map((chunk) => ({ id: chunk.chunkId, path: chunk.headingPath }))).slice(0, 280))
    await c1Set(ledgerDocId, '# New\nnew body\n\n# One\none body\n\n# Two\ntwo body\n\n# Three\nthree body')
    const afterInsert = await c1Chunks(ledgerDocId)
    check('C1a: a section inserted BEFORE the first shifts no existing id (the new chunk takes max+1)',
      c1Live(afterInsert).map((chunk) => chunk.chunkId).join(',') === [ledgerDocId + '/c4', ledgerDocId + '/c1', ledgerDocId + '/c2', ledgerDocId + '/c3'].join(','),
      JSON.stringify(c1Live(afterInsert).map((chunk) => chunk.chunkId)).slice(0, 240))
    const renameAnswer = await c1Set(ledgerDocId, '# New\nnew body\n\n# One Renamed\none body\n\n# Two\ntwo body\n\n# Three\nthree body')
    const renamedLedger = await c1Chunks(ledgerDocId)
    const renameRow = (renameAnswer.renamed ?? []).find((row) => row.chunkId === ledgerDocId + '/c1')
    check('C1a: a heading RENAME keeps the id and reports it (a citing fact can be re-pointed deliberately, never silently)',
      c1Live(renamedLedger).map((chunk) => chunk.chunkId).join(',') === [ledgerDocId + '/c4', ledgerDocId + '/c1', ledgerDocId + '/c2', ledgerDocId + '/c3'].join(',')
        && renameRow !== undefined && (renameRow.from ?? []).join('>') === 'One' && (renameRow.to ?? []).join('>') === 'One Renamed',
      JSON.stringify({ renamed: renameAnswer.renamed ?? null, ids: c1Live(renamedLedger).map((chunk) => chunk.chunkId) }).slice(0, 320))
    const deleteAnswer = await c1Set(ledgerDocId, '# New\nnew body\n\n# One Renamed\none body\n\n# Three\nthree body')
    const deletedLedger = await c1Chunks(ledgerDocId)
    const keptEntry = deletedLedger.find((chunk) => chunk.chunkId === ledgerDocId + '/c2')
    check('C1a: a DELETED section keeps its ledger entry with hash:"" and the other ids stand (the citation guard)',
      c1Live(deletedLedger).map((chunk) => chunk.chunkId).join(',') === [ledgerDocId + '/c4', ledgerDocId + '/c1', ledgerDocId + '/c3'].join(',')
        && keptEntry !== undefined && keptEntry.hash === '' && (deleteAnswer.vanished ?? []).indexOf(ledgerDocId + '/c2') >= 0,
      JSON.stringify({ live: c1Live(deletedLedger).map((chunk) => chunk.chunkId), kept: keptEntry ?? null, vanished: deleteAnswer.vanished ?? null }).slice(0, 300))
    const ledgerNodes = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_nodes', arguments: { documentId: ledgerDocId } }))
    const ledgerNodeIds = (ledgerNodes.nodes ?? []).map((node) => node.id)
    check('C1a: the graph projection speaks <doc>/c<n> (head node = the document id, ownedNodeIds = the child count, type p)',
      ledgerNodeIds[0] === ledgerDocId && ledgerNodes.nodes?.[0]?.ownedNodeIds === 3
        && ledgerNodeIds.slice(1).join(',') === [ledgerDocId + '/c4', ledgerDocId + '/c1', ledgerDocId + '/c3'].join(',')
        && (ledgerNodes.nodes ?? []).slice(1).every((node) => node.type === 'p' && node.nodeKind === 'content'),
      JSON.stringify(ledgerNodeIds).slice(0, 260))
    const ledgerEdges = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_get_edges', arguments: {} }))
    const ledgerDocEdges = (ledgerEdges.edges ?? []).filter((edge) => (edge.documentIds ?? []).includes(ledgerDocId))
    check('C1a: the doc-head edge starts at the document id and targets its first chunk; next-section chains the chunks',
      ledgerDocEdges.some((edge) => edge.kind === 'doc-head' && edge.source === ledgerDocId && String(edge.target).startsWith(ledgerDocId + '/c'))
        && ledgerDocEdges.filter((edge) => edge.kind === 'next-section').length === 2
        && ledgerDocEdges.filter((edge) => edge.kind === 'next-section').every((edge) => String(edge.source).startsWith(ledgerDocId + '/c') && String(edge.target).startsWith(ledgerDocId + '/c')),
      JSON.stringify(ledgerDocEdges.map((edge) => ({ kind: edge.kind, source: edge.source, target: edge.target }))).slice(0, 300))
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: ledgerDocId } })
    // ---- U7a: THE OPERATOR'S DOCUMENT ROUTE BELONGS TO THE STAGE MODULE -----------------------------------------------
    // What this block proves, in order: a TREE OPEN composes the module's page (never the shell's retired one) with the
    // module's own arm for the standing mode; the mode line the operator reads IS the setting's, and `stage_read`'s
    // `setting` agrees with the record; the page-local surface arm (`stage_surface`) still flips the arms on the
    // OPERATOR's page, not only on a page the agent opened; the display record still lands — now from what the editors
    // announce, because the shell no longer reads a DOM node it does not own; and NO orphan id/action of the retired
    // editor survives anywhere (authored html, `list_targets`, or an action behind a dispatch).
    const u7Tree = await waitFor('u7-tree', (html) => slotIndex(html, 'corpus-nav', 'Home') >= 0)
    // LOCAL DOORS (the block runs before the stage/U6c helpers are declared): a plain tool call and the workspace read.
    const u7Call = async (name, args) => textOf(await client.callTool({ name, arguments: args }))
    const u7Record = async () => {
      const held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'], tier: 'file' } }))
      const member = (node, name) => { const value = node?.[name]; return value !== null && typeof value === 'object' && 'value' in value ? value.value : value }
      return { stageMode: member(held?.value, 'stageMode'), topK: member(held?.value, 'topK') }
    }
    await dispatch(`corpus-nav-slot-${slotIndex(u7Tree, 'corpus-nav', 'Home')}`, 'click')
    const u7Open = await waitFor('u7-open', (html) => /id="stage-shell-title"[^>]*>\s*Home\s*</.test(html) && displayed(html, 'stage-doc', 'block'))
    check('U7a: a tree open composes the stage module\'s page for the operator (stage-doc block, its title painted)',
      /id="stage-shell-title"[^>]*>\s*Home\s*</.test(u7Open) && displayed(u7Open, 'stage-doc', 'block'),
      u7Open.slice(0, 240))
    const u7Markdown = await dispatchRow('settings-stage-mode-markdown', 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
    const u7Routed = await waitFor('u7-routed', (html) => displayed(html, 'editor-md-surface', 'block') && /id="stage-shell-title"[^>]*>\s*Home\s*</.test(html))
    check('U7a: the operator\'s open document IS the stage module\'s `current` (the mode press re-routes ITS surface, D-72)',
      u7Markdown?.status !== 'unresolved' && displayed(u7Routed, 'editor-md-surface', 'block') && displayed(u7Routed, 'stage-shell-read', 'none') && /id="stage-shell-mode"[^>]*>[^<]*mode: markdown/.test(u7Routed),
      u7Routed.slice(0, 260))
    // THE MODE LINE AND THE RECORD: two readers of one setting, and the stage's own `stage_read` beside them.
    const u7Stage = await u7Call('module:provident-stage.stage_read', {})
    const u7Workspace = await u7Record()
    check('U7a: the mode the page names, `stage_read.setting.mode` and the workspace record are ONE value',
      u7Stage?.setting?.mode === 'markdown' && u7Stage?.mode === 'markdown' && u7Workspace?.stageMode === 'markdown' && u7Stage?.documentId === 'home',
      JSON.stringify({ page: (/id="stage-shell-mode"[^>]*>[^<]*mode: ([a-z]+)/.exec(u7Routed) ?? [])[1] ?? null, read: u7Stage?.mode ?? null, setting: u7Stage?.setting?.mode ?? null, record: u7Workspace?.stageMode ?? null, documentId: u7Stage?.documentId ?? null }).slice(0, 340))
    // THE SURFACE ARM IS STILL PAGE-LOCAL AND STILL FLIPS THE OPERATOR'S PAGE (`stage_surface`, W1's tool, unchanged).
    const u7Source = await u7Call('module:provident-stage.stage_surface', { mode: 'source' })
    const u7OnSource = await waitFor('u7-source', (html) => displayed(html, 'editor-md-source', 'block'))
    check('U7a: `stage_surface {mode:"source"}` flips the arms on the OPERATOR\'s page (the source textarea stands)',
      u7Source?.status === 'requested' && u7Source?.surfaceMode === 'source'
        && displayed(u7OnSource, 'editor-md-source', 'block') && displayed(u7OnSource, 'editor-md-surface', 'none')
        && /id="stage-shell-title"[^>]*>\s*Home\s*</.test(u7OnSource),
      JSON.stringify({ tool: u7Source, source: /display:\s*block/.test(tag(u7OnSource, 'editor-md-source')), rendered: /display:\s*none/.test(tag(u7OnSource, 'editor-md-surface')) }).slice(0, 300))
    await u7Call('module:provident-stage.stage_surface', { mode: 'wysiwyg' })
    const u7OnWysiwyg = await waitFor('u7-wysiwyg', (html) => displayed(html, 'editor-md-surface', 'block'))
    check('U7a: flipping back restores the rendered document on the same page', displayed(u7OnWysiwyg, 'editor-md-surface', 'block') && displayed(u7OnWysiwyg, 'editor-md-source', 'none'), u7OnWysiwyg.slice(0, 220))
    // **THE DISPLAY RECORD, THROUGH THE NEW ANNOUNCEMENT**: the editor owns the surface, so it reports the caret/scroll and
    // the shell (the session family's one writer) persists them. No module reads another module's DOM.
    // THE DOCUMENT ID IS A SCRATCH ONE ON PURPOSE: this row proves the DISPLAY announcement (editor → shell), and the same
    // report also drives the shell's content write — so naming a corpus document here would overwrite it. 'u7a-display' is in
    // no corpus, the save is refused by name, and the record still lands.
    const u7Caret = await u7Call('module:provident-editor-markdown.editor_set', { documentId: 'u7a-display', text: 'the caret the editor reported', caret: 6, scroll: 3 })
    let u7Display = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const session = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['session'], tier: 'file' } }))
      const member = (node, name) => { const held = node?.[name]; return held !== null && typeof held === 'object' && 'value' in held ? held.value : held }
      const display = member(session?.value, 'display') ?? {}
      const entry = display['u7a-display'] ?? {}
      const caret = Number(member(entry, 'caret'))
      u7Display = { caret, scroll: Number(member(entry, 'scroll')) }
      if (u7Display.caret === 6) break
      await sleep(200)
    }
    check('U7a: the display record still lands (the editors announce {documentId, caret, scroll}; the shell is its one writer)',
      u7Caret?.status !== 'refused' && u7Display?.caret === 6 && u7Display?.scroll === 3,
      JSON.stringify({ set: u7Caret?.status ?? null, record: u7Display }).slice(0, 240))
    // **NO ORPHAN SURVIVES**: the retired ids are in no authored html, no `list_targets` row and no action table.
    const u7Targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const u7Ids = (u7Targets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean)
    const u7Shown = (await view()).renderedHtml
    const u7Retired = ['stage-title', 'stage-summary', 'stage-mode-text', 'stage-mode', 'stage-edit', 'stage-rich', 'stage-view', 'stage-diff', 'stage-diff-toggle', 'stage-undo', 'stage-redo', 'stage-overwrite', 'stage-status', 'stage-conflict', 'stage-document']
    check('U7a: no retired id is a list_targets row (the authored page, its controls and the shell\'s document page are gone)',
      u7Retired.every((id) => !u7Ids.includes(id)),
      JSON.stringify(u7Retired.filter((id) => u7Ids.includes(id))))
    check('U7a: no retired id is composed into the rendered app',
      u7Retired.every((id) => !new RegExp('id="' + id + '"').test(u7Shown)),
      JSON.stringify(u7Retired.filter((id) => new RegExp('id="' + id + '"').test(u7Shown))))
    const u7RetiredAnswers = []
    for (const id of ['stage-mode', 'stage-edit', 'stage-rich', 'stage-diff-toggle', 'stage-undo', 'stage-redo', 'stage-overwrite']) {
      const answer = await dispatch(id, 'click').then(() => 'resolved').catch((error) => (/unresolved target/.test(String(error?.message ?? error)) ? 'unresolved' : 'error'))
      u7RetiredAnswers.push(id + '=' + answer)
    }
    check('U7a: none of the retired controls resolves to an action (the target resolution IS the action\'s door)',
      u7RetiredAnswers.every((row) => row.endsWith('=unresolved')), u7RetiredAnswers.join(', ').slice(0, 300))

    // ---- the Settings pane (the reference's operator settings) -----------------------------------
    const settingsPainted = await waitFor('settings-painted', (html) => /id="settings-pane-status"[^>]*>[^<]*topK/.test(html))
    // **THE SETTINGS PANE NAMES THE RECORD'S MODE**: the operator set `markdown` earlier through the pane's own option (the
    // retired page-local cycle wrote nothing, which is why this row used to read `mode read` beside a page claiming otherwise —
    // D-71's three-states-disagree). The row now reads the value the ONE writer holds, and it is the pane's own line.
    check('the settings pane paints the current settings', /id="settings-pane-status"[^>]*>[^<]*topK \d+ · default none · mode markdown/.test(settingsPainted), settingsPainted.slice(0, 260))
    await dispatch('settings-pane-topk', 'input', ['3'])
    await dispatch('settings-pane-topk-apply', 'click')
    let workspaceNode = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      workspaceNode = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
      const held = workspaceNode.value?.topK
      const value = held !== null && typeof held === 'object' && 'value' in held ? held.value : held
      if (value === 3) break
      await sleep(200)
    }
    const topkHeld = workspaceNode.value?.topK
    check('the settings pane writes the search top-K', (topkHeld !== null && typeof topkHeld === 'object' && 'value' in topkHeld ? topkHeld.value : topkHeld) === 3, JSON.stringify(workspaceNode).slice(0, 240))
    const searchCapped = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: '', limit: 3 } }))
    check('the settings pane write reaches the search limit', (searchCapped.results ?? []).length === 3, String((searchCapped.results ?? []).length))
    await dispatch('settings-pane-default', 'input', ['workflow'])
    await dispatch('settings-pane-default-apply', 'click')
    let defaultHeld = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const read = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
      const held = read.value?.defaultDocumentId
      defaultHeld = held !== null && typeof held === 'object' && 'value' in held ? held.value : held
      if (defaultHeld === 'workflow') break
      await sleep(200)
    }
    check('the settings pane writes the default document', defaultHeld === 'workflow', String(defaultHeld))
    // THE EDITING MODE IS A SETTINGS-PANE OPTION (S1): the pane's authored `settings-stage-mode-html` row writes the mode
    // through the family's owner (the same route `mode-request` uses), so the record holds it — no page button involved.
    // A MISSING ROW IS A NAMED FAILURE, NOT AN ABORT: the dispatch's own refusal is reported by the row beside it.
    const modeClick = await dispatchRow('settings-stage-mode-html', 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
    let modeHeld = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const read = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
      const held = read.value?.stageMode
      modeHeld = held !== null && typeof held === 'object' && 'value' in held ? held.value : held
      if (modeHeld === 'rich') break
      await sleep(200)
    }
    check('the settings pane\'s HTML option writes the editing mode', modeClick?.status !== 'unresolved' && modeHeld === 'rich', JSON.stringify({ clicked: modeClick?.status ?? null, mode: modeHeld }).slice(0, 220))
    // THE RUNTIME TAB DOOR, proven from a UI action (CH-242): the Tab probe opens a runtime row under the
    // declared 'document' key, focuses it, lists the record and closes it again — no residue.
    await dispatch('tab-probe', 'click')
    const probeShown = await waitFor('tab-probe', (html) => /id="tab-probe-report"[^>]*>[^<]*tab-probe /.test(html))
    const probeText = (/id="tab-probe-report"[^>]*>([^<]*)/.exec(probeShown) ?? ['', ''])[1].trim()
    const probeReport = probeText.startsWith('tab-probe ') ? JSON.parse(probeText.slice('tab-probe '.length)) : {}
    check('the runtime tab door opens and focuses a row from the UI', probeReport.open?.status === 'committed' && probeReport.open?.id === 'astrographer-shell:probe' && probeReport.focus?.status === 'committed', JSON.stringify(probeReport.open).slice(0, 220))
    const probeRows = probeReport.list?.rows ?? []
    check('the runtime row stands active under the declared key', probeRows.some((row) => row.id === 'astrographer-shell:probe' && row.active === true && row.target === 'probe-page'), JSON.stringify(probeRows.map((row) => row.id + ':' + row.active)).slice(0, 220))
    check('the probe closes its runtime row', probeReport.close?.status === 'committed' && !(probeReport.after?.rows ?? []).some((row) => row.id === 'astrographer-shell:probe'), JSON.stringify(probeReport.close ?? null).slice(0, 180))

    const editAliases = (await client.listTools()).tools.map((tool) => tool.name)
    check('the node-edit aliases are public', ['rag.create_node', 'rag.delete_node', 'rag.set_edge', 'rag.merge_node', 'rag.split_node'].every((name) => editAliases.includes(name)), JSON.stringify(editAliases.filter((name) => /create_node|delete_node|set_edge|merge_node|split_node/.test(name))))
    // THE REFERENCE'S TOOL NAMES, EACH WITH A RESOLVABLE COUNTERPART (the MCP contract's parity pin): the reference's 36
    // app tools by their own names, mapped to the alias this app publishes. The prefix DIFFERS by design — the host
    // publishes under the app namespace (`rag.`), so the reference's `edit.*`/`code.template.*`/`gnosis.*` arrive as
    // `rag.*`; the mapping is written down here so a missing counterpart is a failing check, not a surprise.
    const referenceAliases = [
      ['rag.list_documents', 'rag.list_documents'], ['rag.get_document', 'rag.get_document'], ['rag.query', 'rag.query'],
      ['rag.backlinks', 'rag.backlinks'], ['rag.list_nodes', 'rag.list_nodes'], ['rag.get_edges', 'rag.get_edges'],
      ['rag-stream', 'rag.stream'], ['get_query_audit_log', 'rag.audit'],
      ['edit.set_content', 'rag.set_content'], ['edit.import_markdown', 'rag.import'], ['edit.create_node', 'rag.create_node'],
      ['edit.delete_node', 'rag.delete_node'], ['edit.set_edge', 'rag.set_edge'], ['edit.merge_node', 'rag.merge_node'],
      ['edit.split_node', 'rag.split_node'], ['edit.set_doc_meta', 'rag.set_doc_meta'], ['edit.batch', 'rag.batch'],
      ['code.template.get', 'rag.template_get'], ['code.template.validate', 'rag.template_validate'],
      ['code.template.set', 'rag.template_set'], ['code.template.create', 'rag.template_create'],
      ['code.template.delete', 'rag.template_delete'], ['code.template.reset', 'rag.template_reset'],
      ['gnosis.query', 'rag.gnosis'], ['gnosis.status', 'rag.gnosis_status'], ['gnosis.stream', 'rag.gnosis_stream'],
      ['gnosis.wiki.list', 'rag.gnosis_wiki_list'], ['gnosis.wiki.get', 'rag.gnosis_wiki_get'],
      ['gnosis.wiki.create', 'rag.gnosis_wiki_create'],
      ['gnosis.document.list', 'rag.gnosis_document_list'], ['gnosis.document.get', 'rag.gnosis_document_get'],
      ['gnosis.document.create', 'rag.gnosis_document_create'], ['gnosis.document.update', 'rag.gnosis_document_update'],
      ['gnosis.document.delete', 'rag.gnosis_document_delete'], ['gnosis.document.publish', 'rag.gnosis_document_publish'],
      ['gnosis.document.unpublish', 'rag.gnosis_document_unpublish'], ['gnosis.document.archive', 'rag.gnosis_document_archive'],
    ]
    const missingAliases = referenceAliases.filter(([, alias]) => !editAliases.includes(alias)).map(([reference, alias]) => reference + '→' + alias)
    check('every reference tool has a published counterpart', missingAliases.length === 0, missingAliases.join(', '))
    check('the reference tool surface is the pinned 37', referenceAliases.length === 37, String(referenceAliases.length))


    // SEARCH EXPAND-TO-TAB (the reference's search tab): the module's own declared search template opens as a
    // tab (the authored label 'Search'), the stage shows the search page, and a row there opens the document.
    await dispatch('search-input', 'input', ['storage'])
    await waitFor('search-tab-query', (html) => slotShown(html, 'search', 'Storage'))
    await dispatch('search-expand', 'click')
    const searchTab = await waitFor('search-tab', (html) => /id="stage-search"[^>]*style="[^"]*display:\s*block/.test(html) && /id="stage-search-row-0"/.test(html))
    check('the search control opens the search tab', /id="stage-search"[^>]*style="[^"]*display:\s*block/.test(searchTab), searchTab.slice(0, 240))
    check('the tab strip carries the authored Search label', /id="tab-rows"[\s\S]{0,4000}?>Search</.test(searchTab), searchTab.slice(0, 400))
    check('the search tab paints its query and results', /id="stage-search-title"[^>]*>[^<]*storage/.test(searchTab) && /id="stage-search-count"[^>]*>[^<]*result/.test(searchTab) && /id="stage-search-row-0"/.test(searchTab), searchTab.slice(0, 300))
    // THE ASSEMBLED CONTEXT ON THE PAGE (the reference's rag.query UI parity): the search page shows the grounding
    // set's nodes with their LINE SPANS (a citation per node) and the rendered markdown the answer carries.
    check('the search page cites the context lines', /id="stage-search-context-0"[^>]*>[^<]*lines 1-\d+/.test(searchTab) && /id="stage-search-context-head"/.test(searchTab), searchTab.slice(0, 400))
    check('the search page renders the assembled markdown', /id="stage-search-markdown"[^>]*>[^<]*# Storage/.test(searchTab), searchTab.slice(0, 500))
    const searchAnswer = textOf(await client.callTool({ name: 'module:astrographer-retrieval.rag_query', arguments: { query: 'storage' } }))
    check('the search page context matches the answer', (searchAnswer.context ?? []).length > 0 && new RegExp('lines 1-' + String(searchAnswer.lineMap?.ranges?.[0]?.endLine + 1)).test(searchTab), JSON.stringify(searchAnswer.lineMap?.ranges?.[0] ?? {}).slice(0, 160))
    // THE QUERY MODE AND ITS PROVENANCE on the search surface: the pane carries a flat/graph toggle, a graph query lists
    // its HOP TRACE, and a traversal that resolves nothing names what BLOCKED it.
    const blockedProbe = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'Mode Probe', folder: 'Drafts' } }))
    await client.callTool({ name: 'module:astrographer-corpus.set_doc_links', arguments: { documentId: blockedProbe.document.id, links: ['ghost-mode-target'] } })
    await dispatch('search-mode', 'click')
    const graphModePane = await waitFor('search-mode-graph', (html) => /id="search-mode-text"[^>]*>[^<]*graph/.test(html))
    check('the search pane carries the query mode', /id="search-mode-text"[^>]*>[^<]*graph/.test(graphModePane), graphModePane.slice(0, 200))
    await dispatch('search-input', 'input', ['architecture'])
    const tracePane = await waitFor('search-trace', (html) => /id="search-trace-0"/.test(html))
    check('a graph query lists its hop trace', /id="search-trace-0"[^>]*>[^<]*hop 1/.test(tracePane), tracePane.slice(0, 300))
    await dispatch('search-input', 'input', ['Mode Probe'])
    const blockedPane = await waitFor('search-blocked', (html) => /id="search-blocked-0"/.test(html))
    check('a blocked traversal is named on the pane', /id="search-blocked-0"[^>]*>[^<]*ghost-mode-target/.test(blockedPane), blockedPane.slice(0, 300))
    await dispatch('search-mode', 'click')
    const flatModePane = await waitFor('search-mode-flat', (html) => /id="search-mode-text"[^>]*>[^<]*flat/.test(html))
    check('the toggle returns the pane to flat', /id="search-mode-text"[^>]*>[^<]*flat/.test(flatModePane) && !/id="search-trace-0"/.test(flatModePane), flatModePane.slice(0, 240))
    // THE STORE ADDRESSING ON THE SURFACE (the reference's U-F3 fan-out): the pane can ask the default store, ALL stores
    // or one named store, and a qualified answer's per-store CONTEXTS land beside the rows — with each row attributed.
    await dispatch('search-store', 'click')
    const allStoresPane = await waitFor('search-stores-all', (html) => /id="search-store-text"[^>]*>[^<]*all/.test(html))
    check('the search pane addresses all stores', /id="search-store-text"[^>]*>[^<]*all/.test(allStoresPane), allStoresPane.slice(0, 200))
    await dispatch('search-input', 'input', ['storage'])
    const qualifiedPane = await waitFor('search-qualified', (html) => /id="search-store-0"/.test(html))
    check('a qualified answer lists its store contexts', /id="search-store-0"[^>]*>[^<]*astrographer-corpus/.test(qualifiedPane) && !/id="search-store-1"/.test(qualifiedPane), qualifiedPane.slice(0, 300))
    check('a qualified row is attributed to its store', /id="search-slot-\d+"[^>]*>[^<]*astrographer-corpus/.test(qualifiedPane), qualifiedPane.slice(0, 320))
    await dispatch('search-store', 'click')
    const engineStorePane = await waitFor('search-stores-engine', (html) => /id="search-store-text"[^>]*>[^<]*gnosis/.test(html))
    check('the search pane addresses the engine store', /id="search-store-text"[^>]*>[^<]*gnosis/.test(engineStorePane), engineStorePane.slice(0, 200))
    await dispatch('search-input', 'input', ['storage'])
    const engineRefusedPane = await waitFor('search-engine-refused', (html) => /id="search-error"[^>]*>[^<]*store-unavailable/.test(html))
    check('an unreachable engine store is reported honestly on the pane', /id="search-error"[^>]*>[^<]*store-unavailable/.test(engineRefusedPane), engineRefusedPane.slice(0, 240))
    await dispatch('search-store', 'click')
    const defaultStorePane = await waitFor('search-stores-default', (html) => /id="search-store-text"[^>]*>[^<]*corpus/.test(html))
    check('the toggle returns the pane to the default store', /id="search-store-text"[^>]*>[^<]*corpus/.test(defaultStorePane) && !/id="search-store-0"/.test(defaultStorePane), defaultStorePane.slice(0, 240))
    // THE PARENT CONTEXT ON THE PANE (the reference's expand:'parent'): the query asks for it and each row names the
    // document cluster the hit belongs to — the shape an operator reads to know WHERE a hit came from.
    await dispatch('search-input', 'input', ['architecture'])
    const parentPane = await waitFor('search-parent', (html) => /id="search-slot-0"[^>]*>[^<]*parent:/.test(html))
    check('the pane names the parent of each hit', /id="search-slot-0"[^>]*>[^<]*parent:\s*Architecture/.test(parentPane), parentPane.slice(0, 320))
    await dispatch('search-expand', 'click')
    const parentPage = await waitFor('search-parent-page', (html) => /id="stage-search-row-0"[^>]*>[^<]*parent:/.test(html))
    check('the search page names the parent too', /id="stage-search-row-0"[^>]*>[^<]*parent:\s*Architecture/.test(parentPage), parentPage.slice(0, 320))
    // Restore the state the older search-tab assertions were written against (their row 0 must be Storage).
    await dispatch('search-input', 'input', ['storage'])
    await waitFor('search-restored', (html) => /id="stage-search-row-0"[^>]*>[^<]*Storage/.test(html))
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: blockedProbe.document.id } })
    // The row is found by its DOCUMENT, not by rank: 'storage' matches other documents too, so row 0 is not
    // guaranteed to be the storage document (a rank shift would silently test the wrong row).
    const storageRowMatch = /id="stage-search-row-(\d+)"[^>]*data-doc="storage"/.exec((await view()).renderedHtml)
    await dispatch('stage-search-row-' + (storageRowMatch ? storageRowMatch[1] : '0'), 'click')
    // **THE DOCUMENT PAGE IS THE STAGE MODULE'S (U7a)**: a search-tab row opens the document through the same `openDocument`
    // route the tree uses, so the page that stands is `stage-doc` with the document's title — not the shell's retired
    // per-document runtime page (`doc-storage`).
    const fromSearch = await waitFor('search-row-open', (html) => /id="stage-shell-title"[^>]*>\s*Storage (&amp;|&) Retrieval\s*</.test(html) && displayed(html, 'stage-doc', 'block') && /id="stage-search"[^>]*style="[^"]*display:\s*none/.test(html))
    check('a search-tab row opens the document and leaves the search page', /id="stage-shell-title"[^>]*>\s*Storage (&amp;|&) Retrieval\s*</.test(fromSearch) && displayed(fromSearch, 'stage-doc', 'block') && /id="stage-search"[^>]*style="[^"]*display:\s*none/.test(fromSearch), fromSearch.slice(0, 240))

    // ---- U1 (SPEC-modular-split §2/§3): the two GENERIC editor modules ------------------------------------------------
    // The editors are view modules: no panes, no templates, no storage, no families, no addresses, no settings, no
    // `requires`. Their declaration set is `tools` + `publicTools` (the agent surface) and their EVENT surface is the
    // only cross-module route (the spec's §3 answer: `ctx.call` never leaves the caller's module). Nothing here touches
    // `astrographer-app` (DELETED in U6b): the editors' names are prefixed (`editor-md-*`/`editor-html-*`) beside the
    // reference leaves their owning modules publish.
    // A module tool that is NOT PUBLISHED is an MCP "unknown tool" error, not an answer: caught here so every U1 check
    // FAILS BY NAME (the red set) instead of aborting the block on the first absent name.
    const tryCall = async (name, args) => {
      try { return textOf(await client.callTool({ name, arguments: args })) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    }
    const brokerJournal = async () => {
      const page = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { limit: 400 } }))
      return Array.isArray(page) ? page : page.records ?? []
    }
    const journalWith = async (name, predicate, timeoutMs = 6_000) => {
      const deadline = Date.now() + timeoutMs
      let rows = []
      while (Date.now() < deadline) {
        rows = (await brokerJournal()).filter((row) => row.name === name)
        if (rows.some(predicate)) return rows
        await sleep(200)
      }
      return rows
    }

    const editorCensus = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const editorRows = Array.isArray(editorCensus) ? editorCensus : editorCensus.modules ?? []
    const mdRow = editorRows.find((row) => row.name === 'provident-editor-markdown')
    const htmlRow = editorRows.find((row) => row.name === 'provident-editor-html')
    check('the markdown editor module is loaded', mdRow?.status?.loaded === true && mdRow?.status?.refusal === undefined, JSON.stringify(mdRow?.status ?? mdRow ?? {}))
    check('the html editor module is loaded', htmlRow?.status?.loaded === true && htmlRow?.status?.refusal === undefined, JSON.stringify(htmlRow?.status ?? htmlRow ?? {}))
    check('the markdown editor declares no panes', mdRow !== undefined && (mdRow.capabilities?.panes ?? []).length === 0, JSON.stringify(mdRow?.capabilities?.panes ?? null))
    check('the html editor declares no panes', htmlRow !== undefined && (htmlRow.capabilities?.panes ?? []).length === 0, JSON.stringify(htmlRow?.capabilities?.panes ?? null))
    // THE AGENT'S SPELLING OF THE SAME SURFACE: one public leaf per tool under the boot-owned namespace, and the reference
    // leaves the owning modules publish still stand beside them (a duplicate leaf refuses the WHOLE module — `app-namespace-claimed` — so the two
    // `loaded: true` rows above already prove uniqueness; this names the leaves the agent will actually call).
    const editorNames = (await client.listTools()).tools.map((tool) => tool.name)
    const editorLeaves = ['rag.editor_md_set', 'rag.editor_md_read', 'rag.editor_html_set', 'rag.editor_html_read']
    check('the editors publish their app-namespace aliases beside the reference leaves the other modules own',
      editorLeaves.every((name) => editorNames.includes(name)) && editorNames.includes('rag.query') && editorNames.includes('rag.create'),
      editorNames.filter((name) => name.startsWith('rag.')).join(', ').slice(0, 240))

    // A2 (REUSABILITY) AS A FIXTURE CHECK: the editors are reusable because they own NO data and depend on NO module.
    // A second full deployment (the editors + the foundation's menus, every astrographer module ABSENT) is not built here
    // — the deployed artifact IS the declaration, so the fixture reads the two artifacts the app booted from and asserts
    // the capability block carries no pane/template/storage/family/address/setting and no `requires` edge at all.
    const ownerless = (manifest) => ({
      panes: Array.isArray(manifest.capabilities?.panes) && manifest.capabilities.panes.length === 0,
      templates: manifest.capabilities?.templates === undefined,
      storage: manifest.capabilities?.storage === undefined,
      families: manifest.capabilities?.families === undefined,
      addresses: manifest.capabilities?.addresses === undefined,
      settings: manifest.capabilities?.settings === undefined,
      services: manifest.capabilities?.services === undefined,
      requires: manifest.requires === undefined,
    })
    const editorArtifacts = ['provident-editor-markdown', 'provident-editor-html']
      .map((name) => join(ROOT, 'runtime', 'modules', `${name}.json`))
      .filter((path) => existsSync(path))
      .map((path) => JSON.parse(readFileSync(path, 'utf8')))
    const fixtureRows = Object.fromEntries(editorArtifacts.map((manifest) => [manifest.name, ownerless(manifest)]))
    check('A2 fixture: each editor declares panes: [] and owns no templates/storage/families/addresses/settings/services/requires',
      editorArtifacts.length === 2 && Object.values(fixtureRows).every((row) => Object.values(row).every(Boolean)), JSON.stringify({ found: editorArtifacts.length, ...fixtureRows }))
    check('A2 fixture: each editor declares only its own tools and publicTools',
      editorArtifacts.length === 2 && editorArtifacts.every((manifest) => JSON.stringify(manifest.capabilities.tools) === JSON.stringify(['editor_set', 'editor_read'])
        && (manifest.capabilities.publicTools ?? []).length === 2
        && (manifest.capabilities.publicTools ?? []).every((entry) => entry.tool === 'editor_set' || entry.tool === 'editor_read')),
      JSON.stringify({ found: editorArtifacts.length, capabilities: editorArtifacts.map((manifest) => manifest.capabilities) }))

    // THE MARKDOWN SURFACE: plain text in, plain text out, the caret/scroll reported back, `sanitized: false`.
    const markdownSet = await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'u1-markdown', text: 'plain markdown body', caret: 2 })
    check('the markdown editor applies a set', markdownSet.status === 'applied', JSON.stringify(markdownSet))
    const markdownRead = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'u1-markdown' })
    check('the markdown editor round-trips its text', markdownRead.documentId === 'u1-markdown' && markdownRead.text === 'plain markdown body', JSON.stringify(markdownRead))
    check('the markdown editor round-trips the caret', markdownRead.caret === 2, JSON.stringify(markdownRead))
    check('the markdown editor reports an unsanitized surface', markdownRead.sanitized === false && markdownRead.dirty === true, JSON.stringify(markdownRead))
    const markdownReadAgain = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'u1-markdown' })
    check('dirty means "changed since the host last read it"', markdownReadAgain.dirty === false, JSON.stringify(markdownReadAgain))

    // THE HTML SURFACE: the sanitizer is the MODULE's (tags + http(s) href allow-list; `<script>`, `onerror`,
    // `javascript:` refused) and the body text is DERIVED from the sanitized html.
    const dirtyHtml = '<script>alert(1)</script><b>bold</b><img src=x onerror="alert(2)">'
      + '<a href="javascript:alert(3)">bad</a><a href="http://example.com/x">ok</a><p>body text</p>'
    const htmlSet = await tryCall('module:provident-editor-html.editor_set', { documentId: 'u1-html', html: dirtyHtml, caret: 3 })
    check('the html editor applies a set and reports it sanitized', htmlSet.status === 'applied' && htmlSet.sanitized === true, JSON.stringify(htmlSet))
    const htmlRead = await tryCall('module:provident-editor-html.editor_read', { documentId: 'u1-html' })
    // An ABSENT answer must not satisfy a "refused X" check by being the empty string: the surface is read first.
    const htmlSurface = htmlRead.status === 'unavailable' ? null : htmlRead
    const editorStoredHtml = String(htmlSurface?.html ?? '')
    check('the html editor refuses <script> (tag and content)', htmlSurface !== null && !/<script/i.test(editorStoredHtml) && !String(htmlSurface.text).includes('alert(1)'), JSON.stringify({ html: editorStoredHtml, text: htmlSurface?.text }))
    check('the html editor refuses an event-handler attribute', htmlSurface !== null && !/onerror/i.test(editorStoredHtml) && !/alert\(2\)/.test(editorStoredHtml), editorStoredHtml)
    check('the html editor neutralises a javascript: href', htmlSurface !== null && !/javascript:/i.test(editorStoredHtml) && !/alert\(3\)/.test(editorStoredHtml), editorStoredHtml)
    check('the html editor keeps <b> and an http(s) href', htmlSurface !== null && /<b>bold<\/b>/.test(editorStoredHtml) && /href="http:\/\/example\.com\/x"/.test(editorStoredHtml), editorStoredHtml)
    check('the html editor derives the body text from the sanitized html', htmlSurface !== null && /bold/.test(htmlSurface.text) && /bad/.test(htmlSurface.text) && /ok/.test(htmlSurface.text) && /body text/.test(htmlSurface.text) && !/</.test(htmlSurface.text), JSON.stringify(htmlSurface?.text))
    check('the html editor round-trips the caret', htmlSurface?.caret === 3, JSON.stringify(htmlSurface))

    // THE EVENT SURFACE (the SPEC §3 route): an agent edit on the MAIN half emits `editor-changed` (namespaced to the
    // module by `D-375`) with the module's own name in the payload, quiet (a pane/stage re-emission is not asked for).
    const markdownEvents = await journalWith('module:provident-editor-markdown.editor-changed', (row) => row.data?.documentId === 'u1-markdown')
    const markdownEvent = markdownEvents.find((row) => row.data?.documentId === 'u1-markdown')
    check('the markdown editor emits editor-changed on an agent edit', markdownEvent?.data?.text === 'plain markdown body' && markdownEvent?.data?.module === 'provident-editor-markdown' && markdownEvent?.data?.caret === 2, JSON.stringify(markdownEvent?.data ?? {}).slice(0, 240))
    check('the editor-changed event names its caret/scroll/dirty',
      markdownEvent?.data?.caret === 2 && typeof markdownEvent?.data?.scroll === 'number' && markdownEvent?.data?.dirty === true, JSON.stringify(markdownEvent ?? {}).slice(0, 240))
    // `quiet` is an EMIT OPTION, not payload data, so the journal projection cannot carry it: it is asserted where it is
    // written — both halves' emitted sources, read from the deployed artifacts.
    const quietEmit = (source) => typeof source === 'string' && source.includes("'editor-changed'") && /\{ quiet: true \}/.test(source)
    check('both editor halves emit editor-changed quiet (D-500)',
      editorArtifacts.length === 2 && editorArtifacts.every((manifest) => quietEmit(manifest.entry) && quietEmit(manifest.client)),
      JSON.stringify(editorArtifacts.map((manifest) => ({ name: manifest.name, entry: quietEmit(manifest.entry), client: quietEmit(manifest.client) }))))
    const markdownEventCount = markdownEvents.length
    await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'u1-markdown', text: 'plain markdown body', caret: 2 })
    const afterNoop = (await brokerJournal()).filter((row) => row.name === 'module:provident-editor-markdown.editor-changed' && row.data?.documentId === 'u1-markdown')
    check('a set that changes nothing is not an edit (no second editor-changed)', markdownEventCount > 0 && afterNoop.length === markdownEventCount, JSON.stringify({ before: markdownEventCount, after: afterNoop.length }))

    // THE STAGE'S EVENT SURFACE — the U1 acceptance row, now driven by the REAL `provident-stage` module (U3 landed it).
    // The row used to install a runtime STUB named `provident-stage`; that is no longer possible, and the collision is
    // itself the evidence that the name has an owner: `module.install` answers `rejected` on a version conflict and
    // `force:true` would REPLACE the deployed module — so the row drives the module's own `stage_accept` tool, which is
    // the surface the agent and the retrieval producer both use. The claim is unchanged: `module:provident-stage.editor-set`
    // reaches the editors and comes back as their own `editor-changed`.
    const stageCall = async (tool, args) => tryCall(`module:provident-stage.${tool}`, args)
    const stageState = async () => stageCall('stage_read', {})
    const waitStageMode = async (mode, timeoutMs = 8_000) => {
      const deadline = Date.now() + timeoutMs
      let last = {}
      while (Date.now() < deadline) {
        last = await stageState()
        if (last.mode === mode) return last
        await sleep(150)
      }
      return last
    }
    // **A LATE MODULE'S CLIENT FRAME CAN RE-LOAD THE RENDERER DOCUMENT** (D-480) and the reload re-evaluates every client
    // source. The bus is asynchronous: the mode is asked for, the stage's own report is waited on, then the payload is
    // handed over and the editor's model is read back (a FRESH value per attempt — an identical second set is deliberately
    // NOT an edit, so a retry must carry a new value).
    const driveStage = async (editorName, mode, flag, documentId, payload, timeoutMs) => {
      const switched = await stageCall('stage_mode', { mode })
      if (switched.status !== 'requested') return { mode: switched, sent: switched, event: undefined }
      const reported = await waitStageMode(mode)
      if (reported.mode !== mode) return { mode: reported, sent: { status: `mode-not-reported (${reported.mode})` }, event: undefined }
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        const id = `${documentId}-${attempt}`
        const sent = await stageCall('stage_accept', { documentId: id, render: flag, ...payload(attempt) })
        if (sent.status !== 'accepted') return { sent, event: undefined }
        const rows = await journalWith(editorName, (row) => row.data?.documentId === id, timeoutMs)
        const event = rows.find((row) => row.data?.documentId === id)
        if (event !== undefined) return { sent, event }
      }
      return { sent: { status: 'no-answer' }, event: undefined }
    }
    const markdownDrive = await driveStage('module:provident-editor-markdown.editor-changed', 'markdown', 'markdown', 'u1-stage-markdown',
      (attempt) => ({ text: `the stage drove the markdown editor ${attempt}` }), 6_000)
    check('the stage module emits module:provident-stage.editor-set', markdownDrive.sent?.status === 'accepted', JSON.stringify(markdownDrive.sent))
    check('the markdown editor subscribes module:provident-stage.editor-set and re-emits editor-changed',
      markdownDrive.event?.data?.module === 'provident-editor-markdown' && /^the stage drove the markdown editor [123]$/.test(String(markdownDrive.event?.data?.text ?? '')),
      JSON.stringify({ data: markdownDrive.event?.data ?? {} }).slice(0, 240))
    const htmlDrive = await driveStage('module:provident-editor-html.editor-changed', 'rich', 'html', 'u1-stage-html',
      (attempt) => ({ html: `<script>alert(9)</script><b>driven ${attempt}</b>` }), 6_000)
    check('the stage module drives the html editor', htmlDrive.sent?.status === 'accepted', JSON.stringify(htmlDrive.sent))
    check('the html editor subscribes module:provident-stage.editor-set, sanitizes and re-emits editor-changed',
      htmlDrive.event?.data?.module === 'provident-editor-html'
        && !/<script/i.test(String(htmlDrive.event?.data?.html ?? ''))
        && /^driven [123]$/.test(String(htmlDrive.event?.data?.text ?? ''))
        && /^<b>driven [123]<\/b>$/.test(String(htmlDrive.event?.data?.html ?? '')),
      JSON.stringify({ data: htmlDrive.event?.data ?? {} }).slice(0, 240))

    // ---- U2 (SPEC-modular-split §1, the review's §3 U4): the CORPUS module ---------------------------------------------
    // A FULL-STACK module: the durable corpus root (`storage`), the journal main-store address + its shape guard, the
    // three panes it OWNS (one pane body = one owner, so these are its own pane ids — the app keeps its three), the corpus
    // tools under the SAME tool ids (a duplicate BARE tool id logs `declaration-duplicate`, D-44, and both handlers still
    // answer) and NEW public leaves (`corpus_*`), because one public name has ONE owner and a duplicate refuses the WHOLE
    // module (`app-namespace-claimed`). U6b: the app is deleted and the modules below own both their prefixed leaves and the
    // reference names they answer.
    const u2Census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const u2Rows = Array.isArray(u2Census) ? u2Census : u2Census.modules ?? []
    const corpusRow = u2Rows.find((row) => row.name === 'astrographer-corpus')
    check('the corpus module is loaded', corpusRow !== undefined && corpusRow.status?.loaded === true && corpusRow.status?.refusal === undefined, JSON.stringify(corpusRow?.status ?? corpusRow ?? {}).slice(0, 240))
    check('the corpus module declares the durable corpus storage root', (corpusRow?.capabilities?.storage ?? []).some((root) => root.name === 'corpus'), JSON.stringify(corpusRow?.capabilities?.storage ?? null))
    check('the corpus module owns the journal main-store address', (corpusRow?.capabilities?.addresses ?? []).some((address) => Array.isArray(address) && address[0] === 'astrographer-journal'), JSON.stringify(corpusRow?.capabilities?.addresses ?? null))
    const corpusPaneIds = (corpusRow?.capabilities?.panes ?? []).map((entry) => entry.paneId ?? entry).sort().join(',')
    check('the corpus module declares exactly its three panes (documents, cross-links, history)', corpusPaneIds === 'pane-corpus-crosslinks,pane-corpus-doc-nav,pane-corpus-history', corpusPaneIds)
    const corpusDialogues = (corpusRow?.capabilities?.dialogues ?? []).map((entry) => `${entry.name}:${entry.kind}`).sort().join(',')
    check('the corpus module declares the three file pickers it uses', corpusDialogues === 'export-file:save,import-dir:directory,import:file', corpusDialogues)
    const corpusToolNames = corpusRow?.capabilities?.tools ?? []
    check('the corpus module declares the corpus tools it moved', ['create_document', 'delete_document', 'set_doc_links', 'add_tags', 'remove_tags', 'rag_stats', 'rag_journal', 'journal_append', 'rag_list_documents', 'rag_get_document', 'edit_set_content', 'set_doc_meta', 'rename_document', 'import_file', 'export_markdown', 'rag_toc', 'rag_diff', 'rag_related', 'edit_batch'].every((tool) => corpusToolNames.includes(tool)), JSON.stringify(corpusToolNames).slice(0, 300))
    check('the corpus module leaves the retrieval, gnosis and template tools to their own modules', !corpusToolNames.includes('rag_query') && !corpusToolNames.includes('rag_stream') && !corpusToolNames.includes('get_query_audit_log') && !corpusToolNames.some((tool) => tool.startsWith('gnosis_')), JSON.stringify(corpusToolNames.filter((tool) => tool.startsWith('gnosis') || tool.startsWith('rag_q') || tool === 'rag_stream')).slice(0, 200))
    // THE AGENT SURFACE: the module's own leaves under the boot-owned namespace, beside the REFERENCE names it now owns
    // (`rag.create`, `rag.stats`, `rag.journal`, ... — the app's spellings, re-declared on the module that answers them).
    const u2Names = (await client.listTools()).tools.map((tool) => tool.name)
    const corpusLeaves = ['rag.corpus_documents', 'rag.corpus_document', 'rag.corpus_create', 'rag.corpus_delete', 'rag.corpus_set_links', 'rag.corpus_add_tags', 'rag.corpus_stats', 'rag.corpus_journal']
    check('the corpus module publishes its own public leaves beside the REFERENCE names it now owns',
      corpusLeaves.every((name) => u2Names.includes(name)) && ['rag.query', 'rag.create', 'rag.delete', 'rag.stats', 'rag.journal'].every((name) => u2Names.includes(name)),
      u2Names.filter((name) => name.startsWith('rag.corpus') || name === 'rag.query' || name === 'rag.create').join(', ').slice(0, 300))
    // **ONE PANE BODY HAS ONE OWNER**, so the corpus module's panes are ITS OWN pane ids and the app keeps its three:
    // both sets are composed and both bodies are in the rendered tree (the app's chrome ids and the corpus module's).
    const corpusPaneHtml = await waitFor('corpus-panes', (html) => /id="corpus-nav-slot-\d+"[^>]*>\s*Home\s*</.test(html))
    const corpusNavRow = new RegExp('<[^>]*id="(corpus-nav-slot-\\d+)"[^>]*>\\s*Home\\s*<').exec(corpusPaneHtml)
    check('the corpus module authors its own documents pane body', corpusNavRow !== null, corpusPaneHtml.slice(0, 200))
    const corpusNavTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const corpusNavNode = (corpusNavTargets.nodes ?? []).find((node) => node.cssId === corpusNavRow?.[1])
    check('the corpus pane rows carry the corpus module\'s own handler', (corpusNavNode?.handlers ?? []).some((handler) => handler.name === 'corpus-nav-row'), JSON.stringify(corpusNavNode?.handlers ?? null).slice(0, 200))
    check('the corpus module authors its own cross-links pane body', /id="corpus-crosslinks-title"[^>]*>/.test(corpusPaneHtml), corpusPaneHtml.slice(0, 200))
    check('the corpus module authors its own history pane body', /id="corpus-history-title"[^>]*>/.test(corpusPaneHtml), corpusPaneHtml.slice(0, 200))
    // **THE SHELL'S THREE DUPLICATE PANES ARE RETIRED (U7b)**: the row that used to require the shell's `doc-nav` beside the
    // corpus module's now requires its ABSENCE — pane, head, body, list and every row id it authored. A shell pane standing
    // beside its owner is the duplicate set that paints each corpus delta twice.
    check('the shell\'s duplicate documents/cross-links/history panes are RETIRED (the corpus module owns all three)',
      ['pane-doc-nav', 'pane-crosslinks', 'pane-history', 'doc-nav-head', 'doc-nav-body', 'doc-nav-list', 'crosslinks-head', 'crosslinks-body', 'crosslinks-list', 'history-head', 'history-body', 'history-list']
        .every((id) => !new RegExp('id="' + id + '"').test(corpusPaneHtml)),
      JSON.stringify(['pane-doc-nav', 'pane-crosslinks', 'pane-history', 'doc-nav-list', 'history-list'].map((id) => id + '=' + new RegExp('id="' + id + '"').test(corpusPaneHtml))))
    const corpusMenuHtml = corpusPaneHtml
    // **THE APP'S SECOND IMPORT ITEM IS RETIRED** (U6b): the File menu carries the CORPUS module's items (`import_markdown`
    // and `import_file`, both its own declared tools) and NO shell item — a module may only name a tool it declares, and the
    // shell declares none. The row INVERTS the strangled duplicate instead of re-pointing it at a foreign role.
    check('the File menu carries the corpus module\'s item and no shell duplicate',
      /role="module:astrographer-corpus.import_markdown"/.test(corpusMenuHtml)
        && !/role="module:astrographer-shell\./.test(corpusMenuHtml),
      JSON.stringify({ corpus: /module:astrographer-corpus.import_markdown/.test(corpusMenuHtml), shell: /module:astrographer-shell\./.test(corpusMenuHtml) }))
    // ---- the corpus round trip, THROUGH THE CORPUS MODULE'S OWN NAMESPACE --------------------------------------------
    const corpusStatsBefore = await tryCall('module:astrographer-corpus.rag_stats')
    const corpusCreate = await tryCall('module:astrographer-corpus.create_document', { title: 'U2 Round Trip', folder: 'Guides', summary: 'the corpus module round trip' })
    check('the corpus module creates a document through its own tool namespace', corpusCreate.status === 'created' && corpusCreate.document?.id === 'u2-round-trip' && corpusCreate.document?.title === 'U2 Round Trip', JSON.stringify(corpusCreate))
    const corpusGet = await tryCall('module:astrographer-corpus.rag_get_document', { documentId: 'u2-round-trip' })
    check('the corpus module reads the document back with its graph projection',
      corpusGet.document?.title === 'U2 Round Trip' && Array.isArray(corpusGet.nodes) && corpusGet.nodes.some((node) => node.type === 'h1') && Array.isArray(corpusGet.edges),
      JSON.stringify({ title: corpusGet.document?.title, nodes: (corpusGet.nodes ?? []).length, edges: (corpusGet.edges ?? []).length }).slice(0, 200))
    const corpusLinked = await tryCall('module:astrographer-corpus.set_doc_links', { documentId: 'u2-round-trip', links: ['home', 'home', 'u2-round-trip', ''] })
    check('the corpus module sets links (deduplicated, self dropped)', JSON.stringify(corpusLinked.links) === JSON.stringify(['home']), JSON.stringify(corpusLinked))
    const corpusTagged = await tryCall('module:astrographer-corpus.add_tags', { documentId: 'u2-round-trip', tags: ['u2', 'roundtrip', 'u2'] })
    const corpusUntagged = await tryCall('module:astrographer-corpus.remove_tags', { documentId: 'u2-round-trip', tags: ['roundtrip'] })
    check('the corpus module adds and removes tags', JSON.stringify(corpusTagged.tags) === JSON.stringify(['u2', 'roundtrip']) && JSON.stringify(corpusUntagged.tags) === JSON.stringify(['u2']), JSON.stringify({ tagged: corpusTagged.tags, untagged: corpusUntagged.tags }))
    const corpusStatsDuring = await tryCall('module:astrographer-corpus.rag_stats')
    check('the corpus module stats count the new document and its tag', corpusStatsDuring.documents === (corpusStatsBefore.documents ?? -1) + 1 && (corpusStatsDuring.tags ?? []).some((row) => row.tag === 'u2'), JSON.stringify({ before: corpusStatsBefore.documents, during: corpusStatsDuring.documents }).slice(0, 200))
    // THE EVENT: the MAIN half emits the module's own `corpus-changed` on every mutation (quiet), and the module's own
    // CLIENT half repaints its three panes from it. The event is read from the broker journal (the event battery's own
    // projection) and the repaint from the rendered tree, so the check covers the whole wire, not one end of it.
    const corpusEvents = await journalWith('module:astrographer-corpus.corpus-changed', (row) => (row.data?.changed ?? []).some((doc) => doc?.id === 'u2-round-trip'), 6_000)
    const corpusEvent = corpusEvents.find((row) => (row.data?.changed ?? []).some((doc) => doc?.id === 'u2-round-trip'))
    check('the corpus module emits corpus-changed on a mutation', corpusEvent !== undefined && corpusEvent.data?.changed?.length >= 1, JSON.stringify(corpusEvents.slice(0, 1).map((row) => ({ name: row.name, data: row.data }))).slice(0, 240))
    const corpusRepaint = await waitFor('corpus-repaint', (html) => /id="corpus-nav-slot-\d+"[^>]*>\s*U2 Round Trip\s*</.test(html))
    check('the corpus module\'s own documents pane repaints from its event', /id="corpus-nav-slot-\d+"[^>]*>\s*U2 Round Trip\s*</.test(corpusRepaint), corpusRepaint.slice(0, 200))
    // ---- the round trip leaves the corpus as it was ----------------------------------------------------------------
    const corpusDelete = await tryCall('module:astrographer-corpus.delete_document', { documentId: 'u2-round-trip' })
    const corpusGone = await tryCall('module:astrographer-corpus.rag_get_document', { documentId: 'u2-round-trip' })
    const corpusStatsAfter = await tryCall('module:astrographer-corpus.rag_stats')
    check('the corpus module deletes the document and the corpus is as it was',
      corpusDelete.status === 'deleted' && corpusGone.status === 'refused' && corpusGone.reason === 'document-unknown' && corpusStatsAfter.documents === corpusStatsBefore.documents,
      JSON.stringify({ delete: corpusDelete, gone: corpusGone, before: corpusStatsBefore.documents, after: corpusStatsAfter.documents }).slice(0, 240))
    const corpusUnpainted = await waitFor('corpus-unpaint', (html) => !/id="corpus-nav-slot-\d+"[^>]*>\s*U2 Round Trip\s*</.test(html))
    check('the corpus module removes the deleted row from its pane', !/id="corpus-nav-slot-\d+"[^>]*>\s*U2 Round Trip\s*</.test(corpusUnpainted), corpusUnpainted.slice(0, 200))
    // ---- U7b: THE SHELL'S THREE DUPLICATE CORPUS-CONTENT PANES ARE RETIRED ------------------------------------------
    // The unit, measured: `astrographer-shell` authored `doc-nav` ("Documents"), `crosslinks` ("Links") and `history`
    // ("History") from a MIRROR of the corpus while `astrographer-corpus` declared `pane-corpus-doc-nav`/`-crosslinks`/
    // `-history` over the SAME rows from the OWNER's model — both sets stood in left/left/bottom, so every corpus delta was
    // painted twice, `list_targets` named each concept twice and the shell kept a second copy of the journal purely to paint
    // a pane its owner already paints. The shell now declares TWO panes; the corpus module keeps its three.
    const u7bCensus = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const u7bRows = Array.isArray(u7bCensus) ? u7bCensus : u7bCensus.modules ?? []
    const u7bShell = u7bRows.find((row) => row.name === 'astrographer-shell')
    const u7bCorpus = u7bRows.find((row) => row.name === 'astrographer-corpus')
    const shellPanesNow = (u7bShell?.capabilities?.panes ?? []).map((pane) => pane.paneId ?? pane).sort()
    check('U7b: the shell declares TWO panes (search, settings) — its three corpus-content panes retired',
      shellPanesNow.join(',') === 'pane-search,pane-settings', shellPanesNow.join(','))
    const corpusPanesNow = (u7bCorpus?.capabilities?.panes ?? []).map((pane) => pane.paneId ?? pane).sort()
    check('U7b: the corpus module keeps its three panes in the zones the shell\'s occupied (left, left, bottom)',
      corpusPanesNow.join(',') === 'pane-corpus-crosslinks,pane-corpus-doc-nav,pane-corpus-history'
        && (u7bCorpus?.capabilities?.panes ?? []).every((pane) => pane.zone === (pane.paneId === 'pane-corpus-history' ? 'bottom' : 'left')),
      JSON.stringify(u7bCorpus?.capabilities?.panes ?? null).slice(0, 260))
    // NO ORPHAN SURVIVES: pane, head, body, list, every row id the retired panes authored, the history log/Refresh and the
    // Recent title — absent from the authored html, from `list_targets` and from the action table (the dispatch IS the door).
    const u7bTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const u7bTargetIds = (u7bTargets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean)
    const u7bShown = (await view()).renderedHtml
    const u7bRetired = ['pane-doc-nav', 'pane-crosslinks', 'pane-history', 'doc-nav-head', 'doc-nav-body', 'doc-nav-list',
      'crosslinks-head', 'crosslinks-body', 'crosslinks-list', 'history-head', 'history-body', 'history-list',
      'history-log', 'refresh-ui', 'nav-recent-title', 'crosslinks-title']
    check('U7b: no retired shell id is composed into the rendered app',
      u7bRetired.every((id) => !new RegExp('id="' + id + '"').test(u7bShown)),
      JSON.stringify(u7bRetired.filter((id) => new RegExp('id="' + id + '"').test(u7bShown)))
    )
    check('U7b: no retired shell id is a list_targets row',
      u7bRetired.every((id) => !u7bTargetIds.includes(id)),
      JSON.stringify(u7bRetired.filter((id) => u7bTargetIds.includes(id))))
    check('U7b: no retired ROW id survives (the forests went with their panes)',
      !u7bTargetIds.some((id) => /^(nav|recent|cross|journal)-slot-\d+$/.test(id)),
      u7bTargetIds.filter((id) => /^(nav|recent|cross|journal)-slot-\d+$/.test(id)).slice(0, 6).join(', '))
    const u7bAnswers = []
    for (const id of ['refresh-ui', 'history-log', 'nav-recent-title', 'crosslinks-title', 'pane-doc-nav', 'pane-history']) {
      const answer = await dispatch(id, 'click').then(() => 'resolved').catch((error) => (/unresolved target/.test(String(error?.message ?? error)) ? 'unresolved' : 'error'))
      u7bAnswers.push(id + '=' + answer)
    }
    check('U7b: a dispatch at a retired id answers `unresolved target` (no action survives the pane)',
      u7bAnswers.every((row) => row.endsWith('=unresolved')), u7bAnswers.join(', ').slice(0, 300))

    // **THE OPEN ROUTE MOVED WITH THE TREE** (the unit's §3): the tree's owner emits its OWN quiet event
    // `module:astrographer-corpus.document-pick {documentId}` and the shell — the one writer of `session.current`, the one
    // caller of `document-open` — opens it. Two modules, one new name, and the open logic is the shell's existing path.
    const homeSlot = slotIndex(u7bShown, 'corpus-nav', 'Home')
    check('U7b: the corpus tree lists Home (a row to pick)', homeSlot >= 0, String(homeSlot))
    const pickMark = Date.now()
    await dispatch(`corpus-nav-slot-${homeSlot}`, 'click')
    const pickedHome = await waitFor('pick-home', (html) => /id="stage-shell-title"[^>]*>\s*Home\s*</.test(html))
    check('U7b: a tree row click OPENS the document on the stage module\'s page (corpus picks, the shell opens)',
      /id="stage-shell-title"[^>]*>\s*Home\s*</.test(pickedHome), pickedHome.slice(0, 200))
    const pickEvents = await journalWith('module:astrographer-corpus.document-pick', (row) => row.data?.documentId === 'home', 4_000)
    check('U7b: the pick is the corpus module\'s own quiet event, carrying {documentId}',
      pickEvents.some((row) => row.data?.documentId === 'home'), JSON.stringify(pickEvents.slice(-2).map((row) => row.data)).slice(0, 240))
    const shellOpens = await journalWith('module:astrographer-shell.document-open', (row) => row.data?.documentId === 'home' && row.data?.source === 'shell', 4_000)
    check('U7b: the shell is still the ONE opener — it answers the pick with its own document-open (source: shell)',
      shellOpens.some((row) => row.data?.documentId === 'home' && row.data?.source === 'shell'),
      JSON.stringify(shellOpens.slice(-1).map((row) => ({ id: row.data?.documentId, source: row.data?.source }))).slice(0, 200))
    // THE CROSS-LINKS ROW OPENS ITS TARGET (the shell's `cross-row` capability, on the owner's pane): Home links to
    // Architecture first, so `corpus-cross-slot-0` is Architecture.
    const crossShown = await waitFor('corpus-cross', (html) => /id="corpus-cross-slot-0"[^>]*>\s*Architecture\s*</.test(html))
    check('U7b: the cross-links pane follows the open document', /id="corpus-crosslinks-title"[^>]*>[^<]*Links of Home/.test(crossShown), crossShown.slice(0, 200))
    await dispatch('corpus-cross-slot-0', 'click')
    const crossOpened = await waitFor('cross-open', (html) => /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(html))
    check('U7b: a cross-link row opens its target (the capability the shell\'s pane had, on the owner\'s pane)',
      /id="stage-shell-title"[^>]*>\s*Architecture\s*</.test(crossOpened), crossOpened.slice(0, 200))

    // **THE FOLDER COLLAPSE IS THE TREE'S OWN STATE, AND IT IS DURABLE** (the shell kept it in `session.collapsed`; the
    // tree's owner now keeps it in its own module-only family `corpus-view` — one writer, no duplicated state):
    const folderRowId = (html, folder) => {
      for (const match of html.matchAll(/<[^>]*id="(corpus-nav-slot-\d+)"[^>]*>/g)) if (match[0].includes('data-folder="' + folder + '"')) return match[1]
      return null
    }
    // **THE ENVELOPE HALF IS THE FOLDED HEAD THE TREE PAINTS** (RCA-12: the row a press must REMOVE is a DOM/assembly claim —
    // the live battery asserts the member row is gone from the assembled app, `verify:rich`'s U7b row). A stale copy of an
    // unmounted row can linger in the composed html / `list_targets` (D-60/D-63's class), so this row claims exactly the
    // authored state: the head names the fold, and the record that drives it is the owner's (the row after this one).
    const guidesRow = folderRowId((await view()).renderedHtml, 'Guides')
    check('U7b: the tree offers a folder head to collapse', guidesRow !== null, String(guidesRow))
    if (guidesRow !== null) {
      await dispatch(guidesRow, 'click')
      const collapsedTree = await waitFor('guides-collapsed', (html) => /▸ Guides \(\d+\)/.test(html))
      check('U7b: a folder head collapses its members and re-paints the tree (the head names the fold, the count survives)',
        /▸ Guides \(\d+\)/.test(collapsedTree),
        JSON.stringify({ folded: /▸ Guides \(\d+\)/.test(collapsedTree) }).slice(0, 220))
      let collapsedHeld = null
      for (let attempt = 0; attempt < 30; attempt += 1) {
        const held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['corpus-view'] } }))
        const mapHeld = held.value?.collapsed
        const map = mapHeld !== null && typeof mapHeld === 'object' && 'value' in mapHeld ? mapHeld.value : mapHeld
        const flag = map && typeof map === 'object' ? map.Guides : undefined
        collapsedHeld = flag !== null && typeof flag === 'object' && 'value' in flag ? flag.value : flag
        if (collapsedHeld === true) break
        await sleep(200)
      }
      check('U7b: the collapse is recorded in the tree\'s own family (corpus-view.collapsed.Guides, one writer)', collapsedHeld === true, JSON.stringify(collapsedHeld))
      const guidesAgain = folderRowId((await view()).renderedHtml, 'Guides')
      await dispatch(guidesAgain, 'click')
      const expandedTree = await waitFor('guides-expanded', (html) => html.includes('▾ Guides') && slotIndex(html, 'corpus-nav', 'Architecture') >= 0)
      check('U7b: the folder head expands again (the operator loses no capability)', /▾ Guides \(\d+\)/.test(expandedTree) && slotIndex(expandedTree, 'corpus-nav', 'Architecture') >= 0, expandedTree.slice(0, 220))
    }

    // **THE JOURNAL PANE PAINTS THE OWNER'S ROWS ONLY** (the shell's `journal` mirror retired with its pane): the rows are
    // `corpus-journal-slot-*` inside `corpus-history-list`, and the shell paints no history row id at all.
    const historyShown = await waitFor('corpus-history', (html) => html.includes('id="corpus-history-list"') && /id="corpus-journal-slot-0"/.test(html), 6_000)
    check('U7b: the history pane paints the owner\'s journal rows (corpus-journal-slot-*, newest first)',
      /id="corpus-journal-slot-0"[^>]*>[^<]*[a-z][a-z-]*: /.test(historyShown)
        && /id="corpus-history-title"[^>]*>/.test(historyShown), historyShown.slice(0, 240))
    check('U7b: the shell paints no history row of its own',
      !/id="journal-slot-\d+"/.test(historyShown) && !/id="history-log"/.test(historyShown) && !/id="refresh-ui"/.test(historyShown),
      JSON.stringify({ journal: /id="journal-slot-\d+"/.test(historyShown), log: /id="history-log"/.test(historyShown), refresh: /id="refresh-ui"/.test(historyShown) }))
    // THE REFRESH CONTROL SURVIVES ON THE OWNER'S PANE, and it answers with a status line (the shell's `refresh-ui` did).
    await dispatch('corpus-refresh-ui', 'click').catch((error) => { if (!/unresolved target/.test(String(error?.message ?? error))) throw error })
    const refreshed = await waitFor('corpus-refresh', (html) => /id="corpus-history-status"[^>]*>[^<]*refreshed from the module model/.test(html), 4_000)
    check('U7b: the Refresh control re-paints the owner\'s panes and names the refresh',
      /id="corpus-history-status"[^>]*>[^<]*refreshed from the module model/.test(refreshed), refreshed.slice(0, 220))

    // ---- the census still knows every deployed artifact, the new module included -----------------------------------
    const corpusArtifact = join(ROOT, 'runtime', 'modules', 'astrographer-corpus.json')
    check('the corpus module is a deployed artifact the census names',
      existsSync(corpusArtifact) && deployedArtifacts.includes('astrographer-corpus') && deployedCensusNames.includes('astrographer-corpus'),
      JSON.stringify({ artifact: existsSync(corpusArtifact), deployed: deployedArtifacts.includes('astrographer-corpus'), census: deployedCensusNames.includes('astrographer-corpus') }))

    // ---- U3 (SPEC-modular-split §1/§3; the review's §1(b)/§1(c)/§4): the GENERIC `provident-stage` ------------------
    // What this block proves, in order: the DECLARATION (panes-less, three of its own template keys/targets, a constrained
    // runtime key, the two editor dependencies, the five `stage_*` tools and leaves); the PAGES it owns (the landing when
    // nothing is open, the document shell when one is — both shown by the HOST's tab logic, never by a display write from
    // the module); the EVENT contract (`corpus-changed` repaints the open document, `retrieval-result` carries a `render`
    // FLAG while the SETTING decides the surface, and the receipt names which arm it took and whether it was lossy); and the
    // single-source mode control (the workspace setting is written, or the refusal is named and the page is seeded from it).
    //
    // The retrieval producer is U4 (not deployed yet), so the `retrieval-result` wire is exercised with a RUNTIME stub whose
    // emit is namespaced to `astrographer-retrieval` — installed in this profile only (`npm run reset`, which every battery
    // runs first, drops it) and withdrawn with the process. It is installed FIRST: a late module's client frame can re-load
    // the renderer document (D-480), so the reload is spent before any state below is asserted.
    const u3TextAt = (html, id) => {
      if (typeof id !== 'string' || id === '') return ''
      const match = new RegExp(`<[^>]*id="${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>([^<]*)<`).exec(html)
      return match === null ? '' : match[1]
    }
    // A PAGE-SCOPED HANDLE ANSWERS A **WIRE** NODE ID (`node-123`), whose element carries it as `data-wire` (and as the
    // `preempt-node-<wire>` DOM id); an AUTHORED id is the element's own `id`. Both readings are tried, so a receipt names
    // the node and the test reads the same node whatever the renderer's envelope spells.
    const u3WireText = (html, wire) => {
      if (typeof wire !== 'string' || wire === '') return ''
      const escaped = wire.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const markers = [`data-wire="${escaped}"`, `id="preempt-node-${escaped}"`, `id="${escaped}"`]
      for (const marker of markers) {
        const at = html.indexOf(marker)
        if (at < 0) continue
        const openEnd = html.indexOf('>', at)
        if (openEnd < 0) continue
        const rest = html.slice(openEnd + 1)
        const cut = rest.indexOf('<')
        const text = (cut < 0 ? rest : rest.slice(0, cut)).trim()
        if (text !== '') return text
      }
      return ''
    }
    const u3Member = (node, name) => {
      const held = node && typeof node === 'object' ? node[name] : undefined
      return held && typeof held === 'object' && 'value' in held ? held.value : held
    }
    const u3Census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const u3Rows = Array.isArray(u3Census) ? u3Census : u3Census.modules ?? []
    const stageRow = u3Rows.find((row) => row.name === 'provident-stage')
    check('the stage module is loaded', stageRow !== undefined && stageRow.status?.loaded === true && stageRow.status?.refusal === undefined, JSON.stringify(stageRow?.status ?? stageRow ?? {}).slice(0, 240))
    check('the stage module declares panes: [] (it hosts the stage, not a pane)',
      stageRow !== undefined && Array.isArray(stageRow.capabilities?.panes) && stageRow.capabilities.panes.length === 0,
      JSON.stringify(stageRow?.capabilities?.panes ?? null))
    const stageTemplateKeys = (stageRow?.capabilities?.templates ?? []).map((entry) => entry.key).sort().join(',')
    check('the stage module declares its own three template keys', stageTemplateKeys === 'stage-doc,stage-runtime,stage-workspace', stageTemplateKeys)
    const stageTargets = (stageRow?.capabilities?.templates ?? []).map((entry) => entry.target)
    check('every stage template targets a page the stage itself authors (no app target is reused)',
      stageTargets.length === 3 && stageTargets.every((target) => target === 'stage-workspace' || target === 'stage-doc'),
      JSON.stringify(stageTargets))
    const runtimeTemplate = (stageRow?.capabilities?.templates ?? []).find((entry) => entry.key === 'stage-runtime')
    check('the runtime template carries the constraint that authorizes runtime rows',
      runtimeTemplate?.constraint !== undefined
        && Array.isArray(runtimeTemplate.constraint.address) && runtimeTemplate.constraint.address[0] === 'tabs'
        && typeof runtimeTemplate.constraint.constraint === 'string' && runtimeTemplate.constraint.constraint !== '',
      JSON.stringify(runtimeTemplate?.constraint ?? null).slice(0, 240))
    const stageDeps = (stageRow?.requires?.modules ?? []).map((entry) => entry.name).sort().join(',')
    // THE CENSUS PROJECTS `capabilities`, NOT `requires` (the row is the capability record), so the dependency edge is read
    // from the DEPLOYED ARTIFACT — the declaration the admission actually judged.
    const stageArtifact = join(ROOT, 'runtime', 'modules', 'provident-stage.json')
    const stageManifest = existsSync(stageArtifact) ? JSON.parse(readFileSync(stageArtifact, 'utf8')) : {}
    const manifestDeps = (stageManifest.requires?.modules ?? []).map((entry) => entry.name).sort().join(',')
    check('the stage module requires both generic editors (activation order + admission)',
      (manifestDeps === 'provident-editor-html,provident-editor-markdown' || stageDeps === 'provident-editor-html,provident-editor-markdown')
        && (stageManifest.requires?.modules ?? []).every((entry) => typeof entry.versionRange === 'string' && entry.versionRange !== ''),
      JSON.stringify({ census: stageDeps, artifact: manifestDeps, ranges: (stageManifest.requires?.modules ?? []).map((entry) => entry.versionRange) }))
    const stageTools = (stageRow?.capabilities?.tools ?? []).slice().sort().join(',')
    check('the stage module declares its six stage_* tools', stageTools === 'stage_accept,stage_mode,stage_read,stage_set,stage_show,stage_surface', stageTools)
    const u3Names = (await client.listTools()).tools.map((tool) => tool.name)
    const stageLeaves = ['rag.stage_accept', 'rag.stage_mode', 'rag.stage_read', 'rag.stage_set', 'rag.stage_show', 'rag.stage_surface']
    check('the stage module publishes its stage_* leaves beside the reference leaves the other modules own', stageLeaves.every((name) => u3Names.includes(name)), u3Names.filter((name) => name.startsWith('rag.stage')).join(', '))
    check('the stage module is a deployed artifact the census names',
      existsSync(stageArtifact) && deployedArtifacts.includes('provident-stage') && deployedCensusNames.includes('provident-stage'),
      JSON.stringify({ artifact: existsSync(stageArtifact), deployed: deployedArtifacts.includes('provident-stage'), census: deployedCensusNames.includes('provident-stage') }))

    // THE RETRIEVAL PRODUCER IS NOW THE REAL MODULE (`U4`): the U3 block used a RUNTIME stub here while the producer did
    // not exist. The stub is retired with it — a deployed `astrographer-retrieval` already owns that module name — and the
    // U4 block below drives `module:astrographer-retrieval.rag_query`, whose own emit the stage's SUBSCRIPTION carries.
    let producerPublished = false
    for (let attempt = 0; attempt < 40; attempt += 1) {
      if ((await client.listTools()).tools.map((tool) => tool.name).includes('module:astrographer-retrieval.rag_query')) { producerPublished = true; break }
      await sleep(200)
    }
    check('the retrieval producer publishes its query tool (the real module, not a stub)', producerPublished)
    const stageBack = async (timeoutMs = 8_000) => {
      const deadline = Date.now() + timeoutMs
      let last = {}
      while (Date.now() < deadline) {
        last = await stageCall('stage_read', {})
        if (last.status === 'answered') return last
        await sleep(150)
      }
      return last
    }
    const waitStageReceipt = async (predicate, timeoutMs = 8_000) => {
      const deadline = Date.now() + timeoutMs
      let last = {}
      while (Date.now() < deadline) {
        last = await stageCall('stage_read', {})
        if (last?.receipt !== null && last?.receipt !== undefined && predicate(last)) return last
        await sleep(150)
      }
      return last
    }
    // THE RECEIPT NAMES THE WIRE NODES AND THE DOM MUST AGREE: a re-paint between the receipt and the snapshot (the mode
    // write's own repaint is a turn later) re-mints the wire ids, so the pair is read TOGETHER and retried until they do.
    const waitStageWire = async (predicate, timeoutMs = 8_000) => {
      const deadline = Date.now() + timeoutMs
      let last = { state: {}, html: '', title: '', read: '' }
      while (Date.now() < deadline) {
        const state = await stageCall('stage_read', {})
        const html = (await view()).renderedHtml
        const surfaces = state?.receipt?.surfaces ?? {}
        last = { state, html, title: u3WireText(html, surfaces.title ?? ''), read: u3WireText(html, surfaces.read ?? '') }
        if (predicate(last)) return last
        await sleep(200)
      }
      return last
    }

    // ---- the LANDING page: shown by the HOST's tab logic, not by a display write from the module -------------------
    // `stage_show` only FOCUSES the stage's declared row; the host's stage paint (`driveStageDisplay`) is what writes the
    // page displays, which is the property the review's §1(b) demands of a panes-less module ("the STAGE authors surfaces").
    const showLanding = await stageCall('stage_show', { page: 'workspace' })
    check('the stage module answers stage_show', showLanding.status === 'requested', JSON.stringify(showLanding))
    const landingShown = await waitFor('stage-landing', (html) => displayed(html, 'stage-workspace', 'block') && /id="stage-workspace-title"[^>]*>/.test(html))
    check('the stage\'s landing page renders (a page id present, display:block)',
      displayed(landingShown, 'stage-workspace', 'block') && /id="stage-workspace-title"[^>]*>\s*Astrographer/.test(landingShown),
      tag(landingShown, 'stage-workspace').slice(0, 200))
    check('the stage\'s landing replaces the app\'s landing page (the host drives the active row\'s page)',
      displayed(landingShown, 'tabs-landing-page', 'none'), tag(landingShown, 'tabs-landing-page').slice(0, 200))

    // ---- the DOCUMENT page: the stage authors its own shell, read back through the PAGE-SCOPED handle (CH-243) -----
    // The block starts from the READ mode so every later mode assertion names the arm it moved to (the setting itself is
    // 'markdown' here — the app's own settings control wrote it earlier in this run — and it is the app's to write).
    await stageCall('stage_mode', { mode: 'read' })
    const readModeReport = await waitStageMode('read')
    check('the stage\'s page-mode follows the mode control', readModeReport?.mode === 'read', JSON.stringify({ mode: readModeReport?.mode }))
    const stageBody = 'The stage module authors this page shell: title, summary, mode, status, actions and the mode-selected surface.'
    const setDeclared = await stageCall('stage_set', { documentId: 'home', title: 'Home via the stage', summary: 'the generic stage', body: stageBody })
    check('the stage module opens a document it authors', setDeclared.status === 'accepted' && setDeclared.documentId === 'home', JSON.stringify(setDeclared))
    const declaredShown = await waitFor('stage-declared-doc', (html) => displayed(html, 'stage-doc', 'block') && /id="stage-shell-title"[^>]*>\s*Home via the stage/.test(html))
    check('opening a document shows the stage\'s own declared document page', displayed(declaredShown, 'stage-doc', 'block'), tag(declaredShown, 'stage-doc').slice(0, 200))
    const declaredWires = await waitStageWire((probe) => probe.state?.receipt?.documentId === 'home'
      && /Home via the stage/.test(probe.title) && probe.read.includes('authors this page shell'))
    const declaredTitleId = declaredWires.state?.receipt?.surfaces?.title ?? ''
    const declaredReadId = declaredWires.state?.receipt?.surfaces?.read ?? ''
    check('the stage\'s title node carries the document title (page-scoped read after the apply)',
      declaredTitleId !== '' && /Home via the stage/.test(declaredWires.title),
      JSON.stringify({ wireId: declaredTitleId, text: declaredWires.title, snippet: declaredWires.html.includes(declaredTitleId) ? 'wire present' : 'wire absent' }).slice(0, 240))
    check('the stage\'s read surface carries the body (page-scoped read after the apply)',
      declaredReadId !== '' && declaredWires.read.includes('authors this page shell'),
      JSON.stringify({ wireId: declaredReadId, text: declaredWires.read.slice(0, 160) }).slice(0, 240))

    // ---- the EVENT CONTRACT (1): a CORPUS mutation repaints the stage — from the event, never from a stage call -----
    const u3Renamed = await tryCall('module:astrographer-corpus.rename_document', { documentId: 'home', title: 'Home (renamed by the corpus module)' })
    check('the corpus module renames the open document through its own tool', u3Renamed.status === 'renamed', JSON.stringify(u3Renamed))
    const repainted = await waitFor('stage-corpus-event', (html) => /id="stage-shell-title"[^>]*>[^<]*renamed by the corpus module/.test(html))
    check('the stage re-paints the open document from module:astrographer-corpus.corpus-changed',
      /id="stage-shell-title"[^>]*>[^<]*renamed by the corpus module/.test(repainted), repainted.slice(0, 240))
    const corpusReceipt = await waitStageReceipt((state) => state.receipt?.source === 'corpus' && state.receipt?.documentId === 'home')
    check('the repaint reports its origin (source: corpus) and the painted surface',
      corpusReceipt?.receipt?.source === 'corpus' && corpusReceipt.receipt.mode === 'read' && corpusReceipt.receipt.lines >= 1,
      JSON.stringify(corpusReceipt?.receipt ?? {}).slice(0, 240))

    // ---- the SETTING decides the surface; the payload's FLAG is advisory ------------------------------------------
    // Row 1: the setting is `read`, the payload says `html` → the stage's OWN read view shows the TEXT, and the receipt
    // says the conversion was lossy. (The read surface is authored CONTENT — plain text — so it is applied by the pipeline;
    // the app's own read view paints sanitized html through innerHTML after the apply.)
    await stageCall('stage_mode', { mode: 'read' })
    await waitStageMode('read')
    const readArm = await stageCall('stage_accept', {
      documentId: 'u3-retrieval',
      title: 'U3 Retrieval',
      render: 'html',
      html: '<script>alert(7)</script><b>bold</b><p>second line</p>',
    })
    check('the stage accepts a handoff payload carrying render:"html"', readArm.status === 'accepted' && readArm.render === 'html', JSON.stringify(readArm))
    const readReceipt = await waitStageReceipt((state) => state.receipt?.documentId === 'u3-retrieval')
    check('stageMode=read renders html as TEXT in the stage\'s own view (the flag does not dictate the surface)',
      readReceipt?.receipt?.mode === 'read' && readReceipt.receipt.editor === 'stage' && readReceipt.receipt.flag === 'html',
      JSON.stringify(readReceipt?.receipt ?? {}).slice(0, 300))
    check('an html payload rendered as text is reported LOSSY (html→text), not hidden',
      readReceipt?.receipt?.lossy === true && readReceipt.receipt.conversion === 'html-to-text',
      JSON.stringify(readReceipt?.receipt ?? {}).slice(0, 300))

    // Row 2: the setting is `markdown`, the payload says `html` → the stage converts and the MARKDOWN EDITOR receives
    // the set. The payload arrives through the stage's AGENT door here (`stage_accept`, the §3 route the retrieval
    // producer's own event uses too); the U4 block below proves the cross-module wire with the REAL producer.
    await stageCall('stage_mode', { mode: 'markdown' })
    await waitStageMode('markdown')
    const htmlArm = await stageCall('stage_accept', {
      documentId: 'u3-retrieval',
      title: 'U3 Retrieval',
      summary: 'the retrieval handoff',
      render: 'html',
      html: '<script>alert(7)</script><b>bold</b><p>second line</p>',
    })
    check('the stage accepts a retrieval-shaped payload carrying render:"html"', htmlArm.status === 'accepted' && htmlArm.render === 'html', JSON.stringify(htmlArm))
    const mdReceipt = await waitStageReceipt((state) => state.receipt?.editor === 'provident-editor-markdown' && state.receipt?.flag === 'html')
    check('stageMode=markdown routes the same payload to the markdown editor (setting, not payload)',
      mdReceipt?.receipt?.mode === 'markdown' && mdReceipt.receipt.editor === 'provident-editor-markdown' && mdReceipt.receipt.source === 'retrieval',
      JSON.stringify(mdReceipt?.receipt ?? {}).slice(0, 300))
    const mdModelEvents = await journalWith('module:provident-editor-markdown.editor-changed', (row) => row.data?.documentId === 'u3-retrieval', 6_000)
    const mdModel = mdModelEvents.find((row) => row.data?.documentId === 'u3-retrieval')
    const mdModelText = String(mdModel?.data?.text ?? '')
    check('the markdown editor RECEIVED the set (its client model, converted from html and flagged lossy)',
      mdModelText.includes('bold') && mdModelText.includes('second line') && !/<b>|<script/i.test(mdModelText)
        && mdReceipt?.receipt?.lossy === true && mdReceipt.receipt.conversion === 'html-to-text',
      JSON.stringify({ changed: mdModelText, receipt: mdReceipt?.receipt ?? {} }).slice(0, 320))

    // Row 3: the setting is `rich`, the payload says `markdown` → the stage up-converts and the HTML EDITOR receives it.
    await stageCall('stage_mode', { mode: 'rich' })
    await waitStageMode('rich')
    const richArm = await stageCall('stage_accept', { documentId: 'u3-rich', title: 'U3 Rich', render: 'markdown', text: 'plain line one\nplain line two' })
    check('the stage accepts a markdown payload for the rich mode', richArm.status === 'accepted' && richArm.render === 'markdown', JSON.stringify(richArm))
    const richReceipt = await waitStageReceipt((state) => state.receipt?.documentId === 'u3-rich')
    const richEvents = await journalWith('module:provident-editor-html.editor-changed', (row) => row.data?.documentId === 'u3-rich', 6_000)
    const richModel = richEvents.find((row) => row.data?.documentId === 'u3-rich')
    check('stageMode=rich up-converts a markdown payload to the html editor (text→html, nothing lost)',
      richReceipt?.receipt?.mode === 'rich' && richReceipt.receipt.editor === 'provident-editor-html'
        && richReceipt.receipt.conversion === 'text-to-html' && richReceipt.receipt.lossy === false
        && /<p>/.test(String(richModel?.data?.html ?? '')),
      JSON.stringify({ receipt: richReceipt?.receipt ?? {}, html: richModel?.data?.html ?? '' }).slice(0, 320))

    // ---- `stageMode` has ONE SOURCE: the SETTINGS PANE's option asks the family's owner, which WRITES it (U6c + S1) ------
    // U6c replaced the refused direct write (`store-foreign`: the `workspace` family is `astrographer-shell`'s) with the
    // same route every other cross-module fact takes — a REQUEST on the bus and a reply naming the outcome. S1 moved the
    // operator's control for that setting into the settings pane (the page's cycle button retires), so the click here is the
    // pane's `settings-stage-mode-markdown` ROW. It still PERSISTS through the one writer: the setting holds the new mode, the
    // receipt says `writable: true`, and the stage's page is routed by that setting.
    const settingBefore = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
    const modeBefore = u3Member(settingBefore.value, 'stageMode')
    const richState = await stageBack()
    const modeBeforeClick = richState?.mode
    // The option is an AUTHORED row of the settings pane: if it is absent, the click is a named refusal, never an abort.
    const controlClick = await dispatchRow('settings-stage-mode-markdown', 'click').catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
    const afterClick = await (async () => {
      const deadline = Date.now() + 8_000
      let last = richState
      while (Date.now() < deadline) {
        last = await stageCall('stage_read', {})
        if (last?.mode !== modeBeforeClick) break
        await sleep(150)
      }
      // THE WRITE IS A TURN (and now TWO hops: the stage's request, then the shell's answer): wait for the control's own
      // verdict (`writable`, or a named refusal) before reading the record.
      const settledUntil = Date.now() + 6_000
      while (Date.now() < settledUntil) {
        if (last?.setting?.writable === true || (last?.setting?.reason ?? '') !== '') break
        await sleep(150)
        last = await stageCall('stage_read', {})
      }
      return last
    })()
    const settingAfter = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
    const modeAfter = u3Member(settingAfter.value, 'stageMode')
    const writable = afterClick?.setting?.writable === true
    check('the settings pane\'s mode option has ONE source: the click PERSISTS through the family\'s owner and the receipt says writable',
      afterClick?.mode !== modeBeforeClick && writable && afterClick?.setting?.reason === '' && modeAfter === afterClick.mode,
      JSON.stringify({ clicked: modeBeforeClick, after: afterClick?.mode, writable, settingBefore: modeBefore ?? null, settingAfter: modeAfter ?? null, setting: afterClick?.setting ?? null, control: controlClick?.status ?? null }).slice(0, 400))

    // ---- the RUNTIME template: its constraint is what authorizes a runtime page (`D-503`) -------------------------
    const runtimeSet = await stageCall('stage_set', { documentId: 'u3-runtime', title: 'U3 Runtime page', body: 'the runtime row page body', runtime: true })
    check('the stage opens a RUNTIME row under its constrained template', runtimeSet.status === 'accepted' && runtimeSet.runtime === true, JSON.stringify(runtimeSet))
    const runtimePageId = 'stage-runtime-u3-runtime'
    const runtimeShown = await waitFor('stage-runtime-page', (html) => displayed(html, runtimePageId, 'block'))
    check('the runtime template\'s constraint authorized the row (the host drives its page)',
      displayed(runtimeShown, runtimePageId, 'block'), tag(runtimeShown, runtimePageId).slice(0, 200))
    const runtimeWires = await waitStageWire((probe) => probe.state?.receipt?.pageId === runtimePageId && /U3 Runtime page/.test(probe.title))
    check('the runtime page carries the document title through its page-scoped handle',
      /U3 Runtime page/.test(runtimeWires.title),
      JSON.stringify({ wireId: runtimeWires.state?.receipt?.surfaces?.title, rowId: runtimeWires.state?.receipt?.rowId, text: runtimeWires.title }).slice(0, 240))
    const released = await stageCall('stage_show', { page: 'workspace' })
    const afterRelease = await waitFor('stage-release', (html) => displayed(html, 'stage-workspace', 'block')
      && (!html.includes(`id="${runtimePageId}"`) || displayed(html, runtimePageId, 'none')))
    check('showing the landing releases the stage\'s runtime row and its page',
      released.status === 'requested' && displayed(afterRelease, 'stage-workspace', 'block')
        && (!afterRelease.includes(`id="${runtimePageId}"`) || displayed(afterRelease, runtimePageId, 'none')),
      JSON.stringify({ released, page: tag(afterRelease, runtimePageId) }).slice(0, 240))

    // ---- ADVERSARIAL ROWS (the unit's read-only hunt, each one now a regression check) ------------------------------
    // A handoff with no document id, and an html payload that carries no html: the stage answers a NAMED refusal instead
    // of fabricating a document or blanking a surface.
    const noDocument = await stageCall('stage_accept', {})
    check('a handoff with no document id is refused by name (document-required)', noDocument.status === 'refused' && noDocument.reason === 'document-required', JSON.stringify(noDocument))
    const noHtml = await stageCall('stage_accept', { documentId: 'u3-html-missing', render: 'html' })
    check('an html payload that carries no html is refused by name (html-required)', noHtml.status === 'refused' && noHtml.reason === 'html-required', JSON.stringify(noHtml))
    // A HOSTILE RUNTIME TARGET: the tab door's grammar is the only mint authority (`D-503`), so `../evil` cannot become a
    // page id; the stage FALLS BACK to the declared page it owns and mints nothing.
    const hostile = await stageCall('stage_set', { documentId: '../evil', title: 'evil', body: 'x', runtime: true })
    const hostileState = await waitStageWire((probe) => probe.state?.receipt?.documentId === '../evil' && probe.state?.receipt?.pageId === 'stage-doc')
    const hostileTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const hostileIds = (hostileTargets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean)
    check('a hostile runtime id is refused by the tab door and falls back to the declared page (no page minted under it)',
      hostile.status === 'accepted' && hostileState.state?.receipt?.pageId === 'stage-doc'
        && hostileIds.every((id) => !/^stage-runtime-.*[^A-Za-z0-9_-]/.test(id) && !String(id).includes('..')),
      JSON.stringify({ status: hostile.status, pageId: hostileState.state?.receipt?.pageId, rowId: hostileState.state?.receipt?.rowId, runtimePages: hostileIds.filter((id) => String(id).startsWith('stage-runtime')).slice(0, 4) }).slice(0, 300))

    // ---- every stage wire is ROUTED: a subscription that names another module's event is a hard dependency (§4) ----
    // **THE JOURNAL IS THE MAIN SIDE'S VIEW** (a row's `from` is the EMITTER, its outcome is what the MAIN side did with
    // it): a realm event reads `delivered` when the main half subscribes and `unrouted` when it does not. The handoff and
    // the two model events cross to a listener there (the stage's own main half; the corpus's and the retrieval's emitters
    // are main-side). `editor-set` is a SURFACE event — the editors subscribe in the realm, where the surface is — so its
    // main-side arm is unrouted BY DESIGN; that it was delivered is proven by the editors' own `editor-changed` rows above.
    const contractNames = ['module:provident-stage.stage-handoff', 'module:astrographer-corpus.corpus-changed', 'module:astrographer-retrieval.retrieval-result']
    const journalAll = await brokerJournal()
    const unrouted = journalAll.filter((row) => row.outcome === 'unrouted' && contractNames.includes(row.name))
    const handoffDelivered = journalAll.filter((row) => row.name === 'module:provident-stage.stage-handoff' && row.outcome === 'delivered')
    const editorSetFarSide = journalAll.filter((row) => row.name === 'module:provident-stage.editor-set' && row.outcome === 'unrouted')
    check('every crossing stage wire is routed (zero unrouted on the handoff and the two model events)',
      unrouted.length === 0 && handoffDelivered.length >= 1,
      JSON.stringify({ unrouted: unrouted.slice(0, 3), handoffDelivered: handoffDelivered.length, editorSetFarSideExpected: editorSetFarSide.length }).slice(0, 340))
    // THE ONE-WRITER CONSEQUENCE: the record is written by ONE module — the family's owner — and what it holds is the mode
    // the stage reports. (Before U6c there was a read-only arm here: the stage's own write was refused `store-foreign`.)
    check('the mode lands in the workspace record through its ONE writer (the record holds the mode the stage reports)',
      writable && modeAfter === afterClick?.mode,
      JSON.stringify({ writable, before: modeBefore ?? null, after: modeAfter ?? null, page: afterClick?.mode }).slice(0, 240))

    // ---- U6c: the SETTING is the stage's mode — ONE writer per family (the shell writes, the stage REQUESTS) ----------
    // The U3 unit could not close this: `workspace` is the shell's family, so the stage's own write answered `store-foreign`
    // and the page-mode was only SEEDED from the setting. U6c routes the change the way every other cross-module fact is
    // routed (§4: the bus — never a call, never a foreign write): the stage REQUESTs
    // (`module:provident-stage.mode-request {documentId, mode, requester}`), the family's OWNER validates and writes, then
    // answers (`module:astrographer-shell.mode-applied {mode, ok, reason?}`), and the stage adopts the answer. A refusal is
    // a VALUE: the previous mode stands, the reason is named, the page is never blanked.
    const u6cWorkspaceRecord = async () => {
      const held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
      const value = held?.value ?? held?.node ?? held
      return { topK: u3Member(value, 'topK'), defaultDocumentId: u3Member(value, 'defaultDocumentId'), stageMode: u3Member(value, 'stageMode') }
    }
    const u6cOpen = await stageCall('stage_set', { documentId: 'u6c-mode', title: 'U6c Mode', summary: 'the setting-route page', body: 'the U6c document body the routed surface shows' })
    const u6cShown = await waitStageWire((probe) => probe.state?.receipt?.documentId === 'u6c-mode' && /U6c Mode/.test(probe.title))
    check('the U6c fixture document is open on the stage\'s declared page',
      u6cOpen.status === 'accepted' && u6cShown.state?.receipt?.documentId === 'u6c-mode',
      JSON.stringify({ open: u6cOpen, receipt: u6cShown.state?.receipt?.documentId ?? null }).slice(0, 240))
    const u6cBefore = await u6cWorkspaceRecord()
    check('the setting the mode write must CARRY is populated (a top-K and a default document stand before the change)',
      typeof u6cBefore.topK === 'number' && u6cBefore.topK >= 1 && typeof u6cBefore.defaultDocumentId === 'string' && u6cBefore.defaultDocumentId !== '',
      JSON.stringify(u6cBefore).slice(0, 240))
    // THE THREE MODES, EACH ROUTED BY THE SETTING THE SHELL WROTE (not by the payload, not by a seed): the surface the
    // operator sees, the receipt's editor, the record's own value and the honest `writable` receipt, per mode.
    const u6cModes = [
      { mode: 'read', editor: 'stage', surface: 'stage-shell-read', hidden: ['editor-md-surface', 'editor-html-surface'] },
      { mode: 'markdown', editor: 'provident-editor-markdown', surface: 'editor-md-surface', hidden: ['stage-shell-read', 'editor-html-surface'] },
      { mode: 'rich', editor: 'provident-editor-html', surface: 'editor-html-surface', hidden: ['stage-shell-read', 'editor-md-surface'] },
    ]
    // THE JOURNAL IS A ROLLING WINDOW with a `seq` cursor: a row is matched AFTER the mark taken before the request, so a
    // row from an earlier unit can never stand in for this turn's (the mode names repeat across the run).
    const u6cMark = async () => (await brokerJournal()).reduce((top, row) => Math.max(top, typeof row.seq === 'number' ? row.seq : 0), 0)
    const u6cSince = async (mark, name, predicate, timeoutMs = 6_000) => {
      const deadline = Date.now() + timeoutMs
      let rows = []
      while (Date.now() < deadline) {
        const page = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { since: mark, name, limit: 200 } }))
        rows = (Array.isArray(page) ? page : page.records ?? []).filter((row) => row.name === name && predicate(row))
        if (rows.length > 0) return rows
        await sleep(150)
      }
      return rows
    }
    const u6cApplied = []
    for (const wanted of u6cModes) {
      const mark = await u6cMark()
      const asked = await stageCall('stage_mode', { mode: wanted.mode })
      const reported = await waitStageMode(wanted.mode)
      const probe = await waitStageWire((seen) => seen.state?.receipt?.documentId === 'u6c-mode' && seen.state?.receipt?.mode === wanted.mode)
      const record = await u6cWorkspaceRecord()
      const request = (await u6cSince(mark, 'module:provident-stage.mode-request', (row) => row.data?.mode === wanted.mode && row.data?.documentId === 'u6c-mode'))[0]
      const appliedRow = (await u6cSince(mark, 'module:astrographer-shell.mode-applied', (row) => row.data?.mode === wanted.mode && row.data?.ok === true))[0]
      u6cApplied.push({ wanted, asked, reported, probe, record, request, appliedRow })
      check(`the ${wanted.mode} mode change is a REQUEST the shell answers (the stage asks, the family's owner writes)`,
        asked.status === 'requested' && request !== undefined && request.data?.requester === 'provident-stage' && request.data?.documentId === 'u6c-mode'
          && appliedRow !== undefined && appliedRow.data?.ok === true,
        JSON.stringify({ asked, request: request?.data ?? null, applied: appliedRow?.data ?? null }).slice(0, 340))
      check(`stageMode=${wanted.mode} is what the workspace SETTING holds (the page-mode is the setting, not a seed)`,
        reported?.mode === wanted.mode && record.stageMode === wanted.mode,
        JSON.stringify({ mode: reported?.mode ?? null, record: record.stageMode ?? null }).slice(0, 240))
      check(`stageMode=${wanted.mode} re-routes the page under the new setting (${wanted.editor} + the ${wanted.surface} surface)`,
        probe.state?.receipt?.mode === wanted.mode && probe.state?.receipt?.editor === wanted.editor
          && displayed(probe.html, wanted.surface, 'block') && wanted.hidden.every((id) => displayed(probe.html, id, 'none')),
        JSON.stringify({
          receipt: { mode: probe.state?.receipt?.mode ?? null, editor: probe.state?.receipt?.editor ?? null },
          surfaces: [wanted.surface, ...wanted.hidden].map((id) => ({ id, shown: /display:\s*block/.test(tag(probe.html, id)) })),
        }).slice(0, 340))
      check(`stage_read answers the setting honestly after the ${wanted.mode} change (writable, the setting's mode, no reason)`,
        probe.state?.setting?.writable === true && probe.state?.setting?.mode === wanted.mode && (probe.state?.setting?.reason ?? '') === '',
        JSON.stringify(probe.state?.setting ?? {}).slice(0, 240))
    }
    // THE MEMBERS THE MODE DOES NOT OWN ARE CARRIED, NOT CLOBBERED: the read-then-write names the other two.
    const u6cAfter = await u6cWorkspaceRecord()
    check('every mode write CARRIED the record\'s other members (topK and the default document are unchanged)',
      u6cAfter.topK === u6cBefore.topK && u6cAfter.defaultDocumentId === u6cBefore.defaultDocumentId && u6cAfter.stageMode === 'rich',
      JSON.stringify({ before: u6cBefore, after: u6cAfter }).slice(0, 300))
    // AN INVALID MODE IS THE FAMILY OWNER'S TO REFUSE (one validator, in the writer): the stage forwards the ask, the shell
    // names the refusal, and the stage KEEPS the mode it had — a refusal never blanks the page or rewrites the record.
    const u6cInvalidMark = await u6cMark()
    const u6cInvalid = await stageCall('stage_mode', { mode: 'bogus' })
    const invalidRow = (await u6cSince(u6cInvalidMark, 'module:astrographer-shell.mode-applied', (row) => row.data?.ok === false && /mode-invalid/.test(String(row.data?.reason ?? ''))))[0]
    const invalidState = await (async () => {
      let last = await stageCall('stage_read', {})
      const deadline = Date.now() + 6_000
      while (Date.now() < deadline) {
        if ((last?.setting?.reason ?? '') !== '') break
        await sleep(150)
        last = await stageCall('stage_read', {})
      }
      return last
    })()
    const u6cInvalidRecord = await u6cWorkspaceRecord()
    const u6cInvalidHtml = (await view()).renderedHtml
    check('the shell refuses an invalid mode by name (the family\'s writer is the ONE validator)',
      u6cInvalid.status === 'requested' && invalidRow?.data?.ok === false && /mode-invalid/.test(String(invalidRow?.data?.reason ?? ''))
        && invalidRow?.data?.mode === 'rich',
      JSON.stringify({ asked: u6cInvalid, applied: invalidRow?.data ?? null }).slice(0, 300))
    check('an invalid mode KEEPS the stage\'s previous mode and names the reason (no blank page, no rewritten record)',
      invalidState?.mode === 'rich' && invalidState?.setting?.writable === false && /mode-invalid/.test(String(invalidState?.setting?.reason ?? ''))
        && u6cInvalidRecord.stageMode === 'rich'
        && /id="stage-shell-title"[^>]*>\s*U6c Mode/.test(u6cInvalidHtml),
      JSON.stringify({ mode: invalidState?.mode ?? null, setting: invalidState?.setting ?? null, record: u6cInvalidRecord.stageMode ?? null, title: tag(u6cInvalidHtml, 'stage-shell-title') }).slice(0, 400))
    // THE ONE-WRITER NEGATIVE (the regression this unit closes): the stage declares NO family and neither half carries a
    // store write, so a direct write from the stage does not exist to be refused. A `store-foreign` naming `provident-stage`
    // in this run would be the gap returning.
    const u6cArtifact = existsSync(stageArtifact) ? JSON.parse(readFileSync(stageArtifact, 'utf8')) : {}
    const u6cSources = [String(u6cArtifact.entry ?? ''), String(u6cArtifact.client ?? '')]
    const u6cJournal = await brokerJournal()
    const u6cForeign = u6cJournal.filter((row) => /store-foreign/.test(JSON.stringify(row)) && /provident-stage/.test(JSON.stringify(row)))
    check('the stage performs NO direct workspace write (no family, no store.write in either half, no store-foreign in the run)',
      (u6cArtifact.capabilities?.families ?? []).length === 0 && (u6cArtifact.capabilities?.addresses ?? []).length === 0
        && u6cSources.every((source) => !/store\.write/.test(source)) && u6cForeign.length === 0,
      JSON.stringify({ families: (u6cArtifact.capabilities?.families ?? []).length, addresses: (u6cArtifact.capabilities?.addresses ?? []).length, writes: u6cSources.map((source) => /store\.write/.test(source)), foreign: u6cForeign.length }).slice(0, 300))
    const u6cAppliedRows = u6cJournal.filter((row) => /\.mode-applied$/.test(String(row.name)))
    check('the mode\'s ONE writer is the shell: mode-applied exists only under astrographer-shell, and the stage emits none',
      u6cAppliedRows.length >= u6cModes.length && u6cAppliedRows.every((row) => row.name === 'module:astrographer-shell.mode-applied')
        && !u6cJournal.some((row) => row.name === 'module:provident-stage.mode-applied'),
      JSON.stringify({ applied: u6cAppliedRows.length, names: Array.from(new Set(u6cAppliedRows.map((row) => row.name))) }).slice(0, 240))

    // ---- S1: THE EDITING MODE IS A SETTINGS-PANE OPTION (the stage page's cycle button RETIRED) -----------------------
    // WHY THIS UNIT EXISTS (the operator's words: "move the markdown/html toggle to the settings pane"): `workspace.stageMode`
    // is a PER-APP PREFERENCE that DECIDES which surface stands, so its control belongs in the settings pane — not on the
    // document page. The stage's `stage-mode-control` button retires; THREE explicit options (Markdown / HTML / Read) stand in
    // the settings pane, each an authored `list_targets` row with its own handler, and the pane's value row names the standing
    // value. THE ROUTE IS UNCHANGED: the shell is the `workspace` family's ONE writer, so the option's handler runs the SAME
    // apply the `mode-request` handler runs (no second writer, no new event name) and the stage adopts `mode-applied` as ever.
    // Three options, not two: retiring the page's cycle button must not make `read` unreachable by the operator.
    const s1Targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const s1Rows = s1Targets.nodes ?? []
    const s1Ids = s1Rows.map((node) => node.cssId ?? node.propsId).filter(Boolean)
    const s1PaneIds = ['settings-stage-mode-label', 'settings-stage-mode-value', 'settings-stage-mode-markdown', 'settings-stage-mode-html', 'settings-stage-mode-read']
    check('S1: the settings pane authors the mode label, the value row and the three option controls (each a list_targets row)',
      s1PaneIds.every((id) => s1Ids.includes(id)),
      JSON.stringify(s1PaneIds.map((id) => [id, s1Ids.includes(id)])).slice(0, 320))
    const s1OptionIds = ['settings-stage-mode-markdown', 'settings-stage-mode-html', 'settings-stage-mode-read']
    const s1Handlers = s1OptionIds.map((id) => ({ id, names: (s1Rows.find((node) => (node.cssId ?? node.propsId) === id)?.handlers ?? []).map((handler) => handler.name) }))
    check('S1: each option is a list_targets row carrying its OWN authored handler',
      s1Handlers.every((row) => row.names.length === 1 && row.names[0] === row.id),
      JSON.stringify(s1Handlers).slice(0, 320))
    check('S1: the stage page authors NO mode button and the retired settings cycle button is gone too (no orphan id)',
      !s1Ids.includes('stage-mode-control') && !s1Ids.includes('settings-pane-mode'),
      JSON.stringify(s1Ids.filter((id) => /mode-control|settings-pane-mode/.test(id))).slice(0, 220))
    // AN ID THAT NO LONGER STANDS ANSWERS NO ACTION: the retired ids are neither rows nor handlers, so `provident.dispatch`
    // cannot resolve them at all (the target resolution IS the action's door — a success here would be the control returning).
    const s1Retired = await dispatch('stage-mode-control', 'click').then((answer) => ({ answer })).catch((error) => ({ error: String(error?.message ?? error) }))
    check('S1: the retired page control resolves to no target (no action stands behind it)',
      s1Retired.error !== undefined && /unresolved target/.test(String(s1Retired.error)),
      JSON.stringify(s1Retired).slice(0, 260))
    const s1PaneValue = async () => (/id="settings-stage-mode-value"[^>]*>([^<]*)</.exec((await view()).renderedHtml) ?? ['', ''])[1].trim()
    // THE THREE OPTIONS, EACH DRIVEN THROUGH THE PANE: the click writes the record (whose ONE writer is the shell), the tool's
    // read agrees with it, and the stage's page then carries the surface that mode decides. The document open here is the
    // U6c fixture ('u6c-mode', a TEXT payload), so its read arm is the stage's own plain read surface.
    const s1Modes = [
      { option: 'settings-stage-mode-markdown', mode: 'markdown', editor: 'provident-editor-markdown', surface: 'editor-md-surface', hidden: ['stage-shell-read', 'editor-html-surface'], label: /markdown/i },
      { option: 'settings-stage-mode-html', mode: 'rich', editor: 'provident-editor-html', surface: 'editor-html-surface', hidden: ['stage-shell-read', 'editor-md-surface'], label: /html/i },
      { option: 'settings-stage-mode-read', mode: 'read', editor: 'stage', surface: 'stage-shell-read', hidden: ['editor-md-surface', 'editor-html-surface'], label: /read/i },
    ]
    for (const wanted of s1Modes) {
      const clicked = await dispatchRow(wanted.option, 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
      const reported = await waitStageMode(wanted.mode)
      const record = await u6cWorkspaceRecord()
      const probe = await waitStageWire((seen) => seen.state?.receipt?.documentId === 'u6c-mode' && seen.state?.receipt?.mode === wanted.mode)
      check(`S1: the settings option '${wanted.option}' writes workspace.stageMode=${wanted.mode} (one writer, the same route)`,
        clicked?.status !== 'refused' && clicked?.status !== 'unresolved' && reported?.mode === wanted.mode && record.stageMode === wanted.mode && probe.state?.setting?.mode === wanted.mode,
        JSON.stringify({ clicked: clicked?.status ?? null, mode: reported?.mode ?? null, record: record.stageMode ?? null, setting: probe.state?.setting ?? null }).slice(0, 360))
      check(`S1: stageMode=${wanted.mode} re-routes the stage's page (${wanted.surface} block, the other arms none)`,
        probe.state?.receipt?.mode === wanted.mode && probe.state?.receipt?.editor === wanted.editor
          && displayed(probe.html, wanted.surface, 'block') && wanted.hidden.every((id) => displayed(probe.html, id, 'none')),
        JSON.stringify({
          receipt: { mode: probe.state?.receipt?.mode ?? null, editor: probe.state?.receipt?.editor ?? null },
          surfaces: [wanted.surface, ...wanted.hidden].map((id) => ({ id, shown: /display:\s*block/.test(tag(probe.html, id)) })),
        }).slice(0, 360))
      const value = await s1PaneValue()
      check(`S1: the settings pane's value row follows the ${wanted.mode} write`, wanted.label.test(value) && new RegExp(wanted.mode, 'i').test(value), JSON.stringify({ value }).slice(0, 200))
      // THE SELECTION IS AUTHORED STATE, NOT AN ACCENT: the standing option carries `is-selected` in its authored classes (the
      // sheet styles it) and the other two do not, so the pane states the choice where an agent can read it.
      const s1Selected = await view()
      const s1OptionTag = (option) => tag(s1Selected.renderedHtml, `settings-stage-mode-${option}`)
      check(`S1: the ${wanted.mode} option is the marked one (is-selected moves with the record, the other two carry none)`,
        ['markdown', 'html', 'read'].every((option) => /is-selected/.test(s1OptionTag(option)) === (wanted.option === 'settings-stage-mode-' + option)),
        JSON.stringify(['markdown', 'html', 'read'].map((option) => ({ option, tag: s1OptionTag(option).slice(0, 120) }))).slice(0, 420))
    }
    // THE AGENT'S DOOR STILL WORKS AND STILL REFUSES BY NAME: `stage_mode` drives the SAME route (the stage requests, the
    // shell writes) and an invalid mode is still the family writer's refusal, with the standing mode kept in the record.
    const s1Tool = await stageCall('stage_mode', { mode: 'markdown' })
    const s1ToolState = await waitStageMode('markdown')
    const s1ToolRecord = await u6cWorkspaceRecord()
    check('S1: the stage_mode tool still drives the same route after the page button retires',
      s1Tool.status === 'requested' && s1ToolState?.mode === 'markdown' && s1ToolRecord.stageMode === 'markdown',
      JSON.stringify({ asked: s1Tool, mode: s1ToolState?.mode ?? null, record: s1ToolRecord.stageMode ?? null }).slice(0, 260))
    const s1Bad = await stageCall('stage_mode', { mode: 'bogus' })
    const s1BadState = await (async () => {
      let last = await stageCall('stage_read', {})
      const deadline = Date.now() + 8_000
      while (Date.now() < deadline && (last?.setting?.reason ?? '') === '') { await sleep(150); last = await stageCall('stage_read', {}) }
      return last
    })()
    const s1BadRecord = await u6cWorkspaceRecord()
    check('S1: the stage_mode tool still refuses a bad mode by name (and the record keeps the standing mode)',
      s1Bad.status === 'requested' && /mode-invalid/.test(String(s1BadState?.setting?.reason ?? '')) && s1BadRecord.stageMode === 'markdown',
      JSON.stringify({ asked: s1Bad, setting: s1BadState?.setting ?? null, record: s1BadRecord.stageMode ?? null }).slice(0, 300))
    // ADVERSARIAL (host-side, found by this unit's hunt and fixed here): the family admits the AGENT's write
    // (`authority: 'module+agent'`), so a mode the surfaces cannot route must be REFUSED BY THE SHAPE — not accepted into the
    // record and then quietly coerced to `read` by each reader (the record and the surfaces would disagree about the setting
    // that "decides the surface"). The standing mode must survive the attempt.
    const s1HostileWrite = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace'], value: { topK: s1BadRecord.topK, defaultDocumentId: s1BadRecord.defaultDocumentId, stageMode: 'bogus' }, tier: 'file' } }))
    const s1HostileRecord = await u6cWorkspaceRecord()
    check('S1 (adversarial): an agent write of an unroutable stageMode is REFUSED by name and the standing mode survives',
      s1HostileWrite?.status === 'refused' && /stageMode/.test(String(s1HostileWrite?.message ?? s1HostileWrite?.reason ?? '')) && s1HostileRecord.stageMode === 'markdown',
      JSON.stringify({ write: s1HostileWrite, record: s1HostileRecord }).slice(0, 340))
    const s1HostileMember = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace', 'stageMode'], value: 'bogus', tier: 'file' } }))
    const s1HostileMemberRecord = await u6cWorkspaceRecord()
    check('S1 (adversarial): the same refusal holds for a MEMBER write (one shape, both addresses)',
      s1HostileMember?.status === 'refused' && s1HostileMemberRecord.stageMode === 'markdown',
      JSON.stringify({ write: s1HostileMember, record: s1HostileMemberRecord.stageMode ?? null }).slice(0, 300))
    // THE READ BUDGET IS A COST THE SETTINGS PANE PAYS ON EVERY READ (it is always mounted): the group's own authored markup
    // is measured and logged beside the boot payload, so the cost is a number, not a claim.
    const s1Shown = (await view()).renderedHtml
    const s1GroupBytes = s1PaneIds.reduce((total, id) => total + ((new RegExp(`<[^>]*id="${id}"[^>]*>[^<]*`).exec(s1Shown) ?? [''])[0].length), 0)
    console.log(`[verify] S1 settings mode group: ${s1GroupBytes} B of authored markup (5 rows) in the ALWAYS-MOUNTED settings pane · boot renderedHtml=${bootRendered} ssrHtml=${bootSsr} payload=${bootPayload}`)

    // ---- POL1: THE APPROVAL POLICY IS A SETTINGS PANE CONTROL, AND ITS RECORD IS AUDITED (§10.1) -------------------------
    // WHAT THIS BLOCK PROVES (the ASSEMBLED layer — the module rows are `verify-gnosis-unit`'s, the journal row is
    // `verify-corpus-unit`'s): the two knobs are AUTHORED controls in the settings pane (each a `list_targets` row, each option
    // carrying its own handler — the S1 idiom), a REAL press writes `workspace.policy` through the family's one writer and the
    // pane repaints from the record, an unactionable policy is REFUSED BY NAME at the family's shape, and EVERY change lands in
    // the corpus journal with who/knob/from→to — including the one an AGENT makes through its own data route.
    // The store's read answers a BRANCH wrapper per level (`{_tier, ...members}`) and a LEAF wrapper per scalar
    // (`{_tier, value}`): both are unwrapped here, so the record's own members are what the rows read.
    const polUnwrap = (value) => (value !== null && typeof value === 'object' && !Array.isArray(value) && Object.prototype.hasOwnProperty.call(value, '_tier')
      ? (Object.prototype.hasOwnProperty.call(value, 'value') ? value.value : value)
      : value)
    let polRawRead = null
    const polWorkspace = async () => {
      const held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } }))
      polRawRead = held
      const value = polUnwrap(held?.value ?? held?.node ?? held)
      const policy = polUnwrap(value?.policy)
      const approval = polUnwrap(policy?.approval)
      return {
        topK: polUnwrap(value?.topK),
        defaultDocumentId: polUnwrap(value?.defaultDocumentId),
        stageMode: polUnwrap(value?.stageMode),
        requireSession: polUnwrap(approval?.requireSession),
        agentMayApprove: polUnwrap(approval?.agentMayApprove),
        engine: polUnwrap(policy?.engine),
      }
    }
    const polTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const polRows = polTargets.nodes ?? []
    const polIds = polRows.map((node) => node.cssId ?? node.propsId).filter(Boolean)
    const polKnobRows = ['settings-policy-require-session', 'settings-policy-agent-approval', 'settings-policy-engine', 'settings-policy-value']
    const polOptionIds = ['settings-policy-require-session-on', 'settings-policy-require-session-off', 'settings-policy-agent-approval-deny', 'settings-policy-agent-approval-propose', 'settings-policy-agent-approval-direct', 'settings-policy-engine-required', 'settings-policy-engine-optional']
    check('POL1: the settings pane AUTHORS the policy group — the THREE knob rows (session, agent, engine) and the value row, PLUS seven option buttons, each a `list_targets` row (no hand-written DOM)',
      polKnobRows.concat(polOptionIds).every((id) => polIds.includes(id)),
      JSON.stringify(polKnobRows.concat(polOptionIds).map((id) => [id, polIds.includes(id)])).slice(0, 420))
    const polHandlers = polOptionIds.map((id) => ({ id, names: (polRows.find((node) => (node.cssId ?? node.propsId) === id)?.handlers ?? []).map((handler) => handler.name) }))
    check('POL1: each policy option is a list_targets row carrying its OWN authored handler (the row and the action are one name)',
      polHandlers.every((row) => row.names.length === 1 && row.names[0] === row.id),
      JSON.stringify(polHandlers).slice(0, 420))
    // THE AUDIT ROW'S SHAPE, read from the journal (the corpus module's own tool) — captured BEFORE any press so the row this
    // block asserts is the row this block made.
    const polJournal = async () => {
      const read = await s0Call('rag_journal', { limit: 50 })
      return Array.isArray(read?.entries) ? read.entries : []
    }
    const polJournalBefore = (await polJournal()).filter((entry) => entry?.action === 'policy-changed').length
    const polPress = async (id, expect) => {
      const answer = await dispatchRow(id, 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
      // the write is queued off the action's own turn; the RECORD is the authority, so poll it (bounded) rather than guess a delay
      const deadline = Date.now() + 6_000
      let held = await polWorkspace()
      while (Date.now() < deadline && !(typeof expect === 'function' && expect(held) === true)) { await sleep(150); held = await polWorkspace() }
      return { answer, record: held }
    }
    const polDefaults = await polWorkspace()
    check('POL1: the record stands at the DECIDED defaults before any press (requireSession true, agentMayApprove propose, engine required) and the pane\'s value row and `is-selected` agree',
      polDefaults.requireSession === true && polDefaults.agentMayApprove === 'propose' && polDefaults.engine === 'required'
        && /session: required/.test((await view()).renderedHtml) && /agent: propose/.test((await view()).renderedHtml)
        // the engine word lives on its OWN knob row (`data-value`), not in the value row — the value row's height is the pane's
        // first-viewport budget (see the pane's declaration).
        && /id="settings-policy-engine"[^>]*data-value="required"/.test((await view()).renderedHtml)
        && /is-selected/.test(tag((await view()).renderedHtml, 'settings-policy-agent-approval-propose')),
      JSON.stringify({ record: polDefaults, raw: polRawRead }).slice(0, 500))
    const polDeny = await polPress('settings-policy-agent-approval-deny', (held) => held?.agentMayApprove === 'deny')
    await sleep(600)
    const polDenyJournal = await polJournal()
    const polDenyRows = polDenyJournal.filter((entry) => entry?.action === 'policy-changed')
    const polDenyRow = polDenyRows.find((entry) => /approval\.agentMayApprove: propose → deny/.test(String(entry?.detail))) ?? null
    check('POL1: a REAL press on `settings-policy-agent-approval-deny` writes workspace.policy through the family\'s one writer, and the pane repaints from the record (`is-selected` moves, the value row says deny)',
      polDeny.answer?.status !== 'unresolved' && polDeny.record?.agentMayApprove === 'deny'
        && /agent: deny/.test((await view()).renderedHtml)
        && /is-selected/.test(tag((await view()).renderedHtml, 'settings-policy-agent-approval-deny'))
        && !/is-selected/.test(tag((await view()).renderedHtml, 'settings-policy-agent-approval-propose')),
      JSON.stringify({ answer: polDeny.answer, record: polDeny.record }).slice(0, 300))
    check('POL1: the change landed an AUDIT ROW in the corpus journal naming who moved which knob from what to what (who: operator, propose → deny) — one new row, no more',
      polDenyRow !== null && /who: operator/.test(String(polDenyRow.detail)) && polDenyRows.length === polJournalBefore + 1,
      JSON.stringify({ row: polDenyRow, before: polJournalBefore, after: polDenyRows.map((entry) => entry?.detail) }).slice(0, 500))
    // THE OTHER KNOB, AND THE RESTORE: the battery leaves the record at the decided defaults so a later run is not surprised.
    const polAnySession = await polPress('settings-policy-require-session-off', (held) => held?.requireSession === false)
    await sleep(400)
    const polAnyJournal = await polJournal()
    check('POL1: the second knob moves independently (`settings-policy-require-session-off` writes requireSession:false) and is audited on its own line',
      polAnySession.record?.requireSession === false && polAnySession.record?.agentMayApprove === 'deny'
        && polAnyJournal.some((entry) => entry?.action === 'policy-changed' && /approval\.requireSession: true → false/.test(String(entry?.detail))),
      JSON.stringify({ record: polAnySession.record }).slice(0, 240))
    // ---- POL1-ENGINE (B): THE ENGINE LEG IS A SETTINGS CONTROL, AND ITS MOVE IS AUDITED -----------------------------
    // The corpus's commit refuses `engine-required` when no mirror owner stands (the module row is `verify-corpus-unit`'s
    // INTENT-6); this row proves the OPERATOR can move the rule from the pane, that the move reaches the family's one record,
    // that it is AUDITED like the other two knobs, and that an unactionable value is refused by name.
    const polEngineOptional = await polPress('settings-policy-engine-optional', (held) => held?.engine === 'optional')
    // **THE PANE AND THE AUDIT ARE POLLED, NOT SLEPT ON** (the record flips first; the paint follows the write's answer and the
    // audit row rides the store's delivery — on a loaded host those land tens to hundreds of ms later, which a fixed sleep measures
    // as a red row that is really a race).
    // The ENGINE word is stated by its own knob row (`data-value`) and by the selected option — NOT by the value row, which the
    // first-viewport budget holds to the two approval knobs.
    const polEnginePaint = await waitFor('engine-optional-paint', (html) => /id="settings-policy-engine"[^>]*data-value="optional"/.test(html), 8_000)
    const polEngineJournal = await (async () => {
      const deadline = Date.now() + 6_000
      let rows = []
      while (Date.now() < deadline) {
        rows = (await polJournal()).filter((entry) => entry?.action === 'policy-changed')
        if (rows.some((entry) => /engine: required → optional/.test(String(entry?.detail)))) return rows
        await sleep(200)
      }
      return rows
    })()
    check("POL1-ENGINE: a REAL press on `settings-policy-engine-optional` writes `workspace.policy.engine`'s one word, the pane repaints (`is-selected` moves, the value row says optional), and the change lands ONE audit row naming the knob",
      polEngineOptional.answer?.status !== 'unresolved' && polEngineOptional.record?.engine === 'optional'
        && /id="settings-policy-engine"[^>]*data-value="optional"/.test(String(polEnginePaint ?? ''))
        && /is-selected/.test(tag(String(polEnginePaint ?? ''), 'settings-policy-engine-optional'))
        && !/is-selected/.test(tag(String(polEnginePaint ?? ''), 'settings-policy-engine-required'))
        && polEngineJournal.some((entry) => /engine: required → optional/.test(String(entry?.detail)) && /who: operator/.test(String(entry?.detail))),
      JSON.stringify({ answer: polEngineOptional.answer?.status ?? null, record: polEngineOptional.record?.engine ?? null, painted: /id="settings-policy-engine"[^>]*data-value="optional"/.test(String(polEnginePaint ?? '')), rows: polEngineJournal.map((entry) => entry?.detail) }).slice(0, 420))
    const polEngineBad = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace', 'policy'], value: { approval: { requireSession: true, agentMayApprove: 'propose' }, engine: 'maybe' }, tier: 'file' } }))
    await sleep(300)
    const polEngineAfterBad = await polWorkspace()
    check('POL1-ENGINE (adversarial): an engine member the corpus could not act on is REFUSED BY NAME (`policy-invalid`, `policy.engine`) and the standing word survives',
      polEngineBad?.status === 'refused' && /policy-invalid/.test(String(polEngineBad?.message ?? polEngineBad?.reason ?? '')) && /engine/.test(String(polEngineBad?.message ?? polEngineBad?.reason ?? ''))
        && polEngineAfterBad.engine === 'optional',
      JSON.stringify({ write: polEngineBad, record: polEngineAfterBad }).slice(0, 360))
    // ---- POL1-ENGINE (adversarial fixes, this pass): ONE MEMBER'S WRITE MUST NOT DELETE ANOTHER'S -----------------------
    // `search-reset` wrote the family root as `{topK}` ONLY, and the root is written WHOLE — so pressing "Reset limit" deleted
    // `policy` (all three knobs), `stageMode` and `defaultDocumentId`: an engine-less deployment reverted to `required` (every
    // later commit refusing `engine-required`) and a `deny` approval WIDENED to `propose`. The row pins the fix.
    // THE RECORD AS IT STANDS *BEFORE* THE WRITE is what "carried" means — the approval knobs are mid-sequence here (an earlier
    // row pressed `deny` and `requireSession:false`), so the row compares against the READING, never against the defaults.
    const polBeforeTopK = await polWorkspace()
    const polResetAnswer = await dispatchRow('settings-pane-topk-apply', 'click').catch((error) => ({ status: 'unresolved', reason: String(error?.message ?? error) }))
    await sleep(900)
    const polAfterTopK = await polWorkspace()
    check('POL1-ENGINE (adversarial): a TOP-K write carries the record\'s other members — the ENGINE word, both approval knobs, the stage mode and the default document all SURVIVE a settings write (they used to be dropped, which reverted `engine` to `required` and WIDENED a `deny`)',
      polBeforeTopK.engine === 'optional' && polAfterTopK.engine === 'optional'
        && polAfterTopK.requireSession === polBeforeTopK.requireSession && polAfterTopK.agentMayApprove === polBeforeTopK.agentMayApprove
        && polAfterTopK.stageMode === polBeforeTopK.stageMode && polAfterTopK.defaultDocumentId === polBeforeTopK.defaultDocumentId
        && polResetAnswer?.status !== 'unresolved',
      JSON.stringify({ before: polBeforeTopK, after: polAfterTopK, answer: polResetAnswer?.status ?? null }).slice(0, 480))
    // THE DEEPER ADDRESS the data route accepts is checked too: `['workspace','policy','engine']` was lawful and unvalidated.
    const polStandingWord = (await polWorkspace()).engine
    const polDeepBad = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace', 'policy', 'engine'], value: 'maybe', tier: 'file' } }))
    await sleep(400)
    const polAfterDeep = await polWorkspace()
    check('POL1-ENGINE (adversarial): the THREE-SEGMENT address `[\'workspace\',\'policy\',\'engine\']` is refused by name too (`policy-invalid`) and the standing word survives',
      polDeepBad?.status === 'refused' && /policy-invalid/.test(String(polDeepBad?.message ?? polDeepBad?.reason ?? '')) && polAfterDeep.engine === polStandingWord,
      JSON.stringify({ write: polDeepBad, record: polAfterDeep }).slice(0, 360))
    const polEngineBack = await polPress('settings-policy-engine-required', (held) => held?.engine === 'required')
    check('POL1-ENGINE: the pane restores the engine rule to `required` (the word the corpus reads when the member is absent)',
      polEngineBack.record?.engine === 'required' && /id="settings-policy-engine"[^>]*data-value="required"/.test((await view()).renderedHtml),
      JSON.stringify({ record: polEngineBack.record }).slice(0, 240))
    // AN AGENT'S OWN WRITE IS A CHANGE TOO: `workspace` is `module+agent`, so the data route can rewrite the policy; the shell's
    // store delivery SEES it and attributes it to the agent, so the row cannot be made silently. (The CEILING still holds: a
    // widened record cannot admit a session the manifest gate refuses — that is `verify-gnosis-unit`'s POL-6.)
    const polAgentWrite = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace', 'policy'], value: { approval: { requireSession: false, agentMayApprove: 'direct' } }, tier: 'file' } }))
    await sleep(600)
    const polAgentRecord = await polWorkspace()
    const polAgentRow = (await polJournal()).find((entry) => entry?.action === 'policy-changed' && /who: agent/.test(String(entry?.detail)) && /agentMayApprove: deny → direct/.test(String(entry?.detail))) ?? null
    check('POL1 (adversarial): an AGENT\'s data-route write of the policy is ACCEPTED by the family (it is `module+agent`) and lands an audit row attributed to the agent — the change cannot be silent',
      polAgentWrite?.status !== 'refused' && polAgentRecord?.agentMayApprove === 'direct' && polAgentRow !== null,
      JSON.stringify({ write: polAgentWrite?.status ?? null, record: { agentMayApprove: polAgentRecord?.agentMayApprove ?? null, engine: polAgentRecord?.engine ?? null }, row: polAgentRow === null ? null : String(polAgentRow.detail).slice(0, 160) }).slice(0, 360))
    // AN UNACTIONABLE POLICY IS REFUSED BY NAME AT THE SHAPE, and the standing policy survives (the S1 lesson).
    const polBadRoot = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace'], value: { topK: polAgentRecord.topK, defaultDocumentId: polAgentRecord.defaultDocumentId, stageMode: polAgentRecord.stageMode, policy: { approval: { requireSession: 'yes', agentMayApprove: 'direct' } } }, tier: 'file' } }))
    const polBadMember = textOf(await client.callTool({ name: 'provident.data.write', arguments: { path: ['workspace', 'policy'], value: { approval: { requireSession: false, agentMayApprove: 'widen' } }, tier: 'file' } }))
    await sleep(300)
    const polAfterBad = await polWorkspace()
    check('POL1 (adversarial): a policy the module could not act on is REFUSED BY NAME (`policy-invalid`, the member named) at BOTH addresses, and the standing policy survives',
      polBadRoot?.status === 'refused' && /policy-invalid/.test(String(polBadRoot?.message ?? polBadRoot?.reason ?? ''))
        && polBadMember?.status === 'refused' && /policy-invalid/.test(String(polBadMember?.message ?? polBadMember?.reason ?? ''))
        && polAfterBad.agentMayApprove === 'direct' && polAfterBad.requireSession === false,
      JSON.stringify({ root: polBadRoot, member: polBadMember, record: polAfterBad }).slice(0, 420))
    // ---- D: THE ENGINE'S SERVICE STATE is an AUTHORED row, painted from the SUPERVISOR's answer -------------------------
    // `provident-electron@0.4.0` makes the HOST the engine's supervisor, and the operator needs the state it holds. The host's
    // own read is the preload's `services.status()` (a RENDERER member with no module-facing sibling, DEFECTS D-105); the
    // declaring module reads `ctx.service('gnosis').state()` and re-emits it, and this pane AUTHORS the row that paints it.
    const engineTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const engineIds = (engineTargets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean)
    check('D: the settings pane AUTHORS the engine service row (`settings-engine-service` + its value row) — a node the module owns, never hand-written DOM',
      engineIds.includes('settings-engine-service') && engineIds.includes('settings-engine-service-value'),
      JSON.stringify({ serviceRow: engineIds.includes('settings-engine-service'), valueRow: engineIds.includes('settings-engine-service-value') }))
    const engineHtml = (await view()).renderedHtml
    const engineRowText = rowText(engineHtml, 'settings-engine-service-value')
    const engineRowHead = tag(engineHtml, 'settings-engine-service')
    const CLOSED_STATES = ['stopped', 'starting', 'ready', 'exited', 'refused', 'approval-required', 'unreachable']
    const engineState = (/data-state="([a-z-]+)"/.exec(engineRowHead) ?? [])[1]
    check('D: the row carries the SUPERVISOR\'s own word — `data-state` is one of the closed state values (`stopped|starting|ready|exited|refused|approval-required|unreachable`) and the value row states it (a lifecycle with no operator entry is `stopped`)',
      typeof engineState === 'string' && CLOSED_STATES.includes(engineState) && engineState !== 'unknown'
        && new RegExp(`state: ${engineState}`).test(engineRowText),
      JSON.stringify({ state: engineState ?? null, value: engineRowText.slice(0, 200) }))
    check('D: with NO engine running and NO operator approval the row states `stopped` — the honest word for a declared service that is not enabled, never an invented "starting"',
      engineState === 'stopped' && /state: stopped/.test(engineRowText),
      JSON.stringify({ state: engineState ?? null, value: engineRowText.slice(0, 200) }))
    // THE RESTORE, THROUGH THE PANE (so the record the next battery inherits is the decided default).
    await polPress('settings-policy-agent-approval-propose', (held) => held?.agentMayApprove === 'propose')
    const polRestore = await polPress('settings-policy-require-session-on', (held) => held?.requireSession === true)
    check('POL1: the pane restores both knobs to the decided defaults (propose / required) — the battery leaves the record where it found it',
      polRestore.record?.agentMayApprove === 'propose' && polRestore.record?.requireSession === true,
      JSON.stringify({ record: polRestore.record }).slice(0, 240))

    // ---- W1: THE MARKDOWN EDITOR EDITS ITS RENDERED DOCUMENT (inline WYSIWYG, no separate text area) -----------------
    // WHAT THIS BLOCK PROVES, and why it belongs here as well as in the live battery: the stage's markdown surface is an
    // AUTHORED CONTENTEDITABLE the module PAINTS with the document RENDERED (headings/bold/italic/lists/code/quotes/links),
    // and the module owns a bounded markdown→HTML renderer plus its HTML→markdown serializer (both carried by both halves).
    // The stage carries a per-page `surfaceMode` (`wysiwyg` | `source`) with an authored toggle and the `stage_surface` tool.
    // The ENVELOPE is what the node half can see (authored ids, the renderer's answers, `list_targets`, the read budget);
    // the ASSEMBLED DOM (geometry, a real keystroke, ctrl+b, the caret) is the live battery's (`verify:rich`).
    const w1Md = [
      '# W1 heading one',
      '## W1 heading two',
      '### W1 heading three',
      '#### W1 heading four',
      '##### W1 heading five',
      '###### W1 heading six',
      '',
      'A paragraph with **bold text**, *italic text* and `inline code`.',
      '',
      '- first item',
      '- second item',
      '  - nested item',
      '',
      '1. one',
      '2. two',
      '',
      '> a quoted line',
      '',
      '```',
      'var fenced = 1;',
      '```',
      '',
      '[a link](http://example.com/w1)',
      '',
      '---',
    ].join('\n')
    // THE INNER TEXT OF A TEXTAREA IS NOT OBSERVABLE IN THE RENDERED HTML (a form control's value is not a text child on this
    // engine), so the source arm's DOM value is the LIVE battery's claim; the node half asserts the authored row + display.

    // **THE ASSEMBLY IS RE-ASSERTED BEFORE ANY ROW READS IT** (D-60): a stage composition can leave the page empty, so the
    // surface is asked for until it stands INSIDE its page with the module's painted content.
    const w1Assemble = async () => {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        await stageCall('stage_set', { documentId: 'w1-markdown', title: 'W1 Markdown', summary: 'the rendered markdown surface', body: w1Md })
        for (let wait = 0; wait < 14; wait += 1) {
          await sleep(300)
          const html = (await view()).renderedHtml
          if (displayed(html, 'editor-md-surface', 'block') && /<h2>W1 heading two<\/h2>/.test(html) && /<li>first item<\/li>/.test(html)) return html
        }
      }
      return (await view()).renderedHtml
    }
    await stageCall('stage_mode', { mode: 'markdown' })
    const w1Mode = await waitStageMode('markdown')
    check('W1: the stage is in markdown mode (the surface the setting selects)', w1Mode?.mode === 'markdown', JSON.stringify({ mode: w1Mode?.mode ?? null }))
    const w1Shown = await w1Assemble()
    // THE DIAGNOSTIC LINE (a report, not a row): which nodes stand, what the stage believes it painted, and how big each
    // authored surface's DOM content is — the three facts that separate "the module painted the wrong node" from "the stage
    // never sent the set".
    {
      const instances = [...w1Shown.matchAll(/<div[^>]*id="editor-md-surface"[^>]*>/g)].map((match) => match[0])
      const sizes = instances.map((tagText) => {
        const at = w1Shown.indexOf(tagText)
        const rest = w1Shown.slice(at + tagText.length)
        const cut = rest.indexOf('</div>')
        return { wire: /data-wire="([^"]*)"/.exec(tagText)?.[1] ?? null, style: /style="([^"]*)"/.exec(tagText)?.[1] ?? null, content: cut < 0 ? -1 : cut }
      })
      const diag = await stageBack()
      console.log(`[verify] W1 diagnostic: instances=${instances.length} ${JSON.stringify(sizes)} receiptSurfaces=${JSON.stringify(diag?.receipt?.surfaces ?? null)} pageId=${String(diag?.receipt?.pageId ?? '')} note=${String(diag?.note ?? '')} surfaces=${JSON.stringify(diag?.surfaces ?? null)}`)
    }
    const w1SurfaceTag = tag(w1Shown, 'editor-md-surface')
    check('W1: the markdown surface is an authored CONTENTEDITABLE div (not a textarea)',
      /^<div/.test(w1SurfaceTag) && /contenteditable="true"/.test(w1SurfaceTag), w1SurfaceTag.slice(0, 240))
    check('W1: no textarea of that name stands in the page any more',
      !/<textarea[^>]*id="editor-md-surface"/.test(w1Shown),
      (w1Shown.match(/<textarea[^>]*id="[^"]*"/g) ?? []).slice(0, 4).join(' '))
    // THE DOCUMENT IS RENDERED, NOT ECHOED: the authored content of the surface is EMPTY, so a formatted heading/strong/li
    // in the rendered html can only be the MODULE's paint of the renderer's answer.
    check('W1: the surface shows the document FORMATTED (headings, strong, lists, code, quote, link, rule) in the assembled page',
      ['<h2>W1 heading two</h2>', '<strong>bold text</strong>', '<em>italic text</em>', '<code>inline code</code>',
        '<li>first item</li>', '<li>nested item</li>', '<ol><li>one</li>', '<blockquote>', '<pre><code>var fenced = 1;</code></pre>',
        '<a href="http://example.com/w1"', '<hr>'].every((fragment) => w1Shown.includes(fragment)),
      JSON.stringify({ h2: w1Shown.includes('<h2>W1 heading two</h2>'), strong: w1Shown.includes('<strong>bold text</strong>'), li: w1Shown.includes('<li>first item</li>'), pre: w1Shown.includes('<pre><code>var fenced = 1;</code></pre>') }))
    const w1Targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const w1Rows = w1Targets.nodes ?? []
    const w1Ids = w1Rows.map((node) => node.cssId ?? node.propsId).filter(Boolean)
    for (const id of ['editor-md-surface', 'editor-md-source', 'stage-surface-toggle']) {
      check(`W1: '${id}' is an authored list_targets row (no hand-written DOM)`, w1Ids.includes(id), w1Ids.filter((held) => /editor-md|stage-surface/.test(held)).join(', '))
    }
    const w1ToggleRow = w1Rows.find((node) => node.cssId === 'stage-surface-toggle')
    check('W1: the surface toggle is authored WITH its handler', (w1ToggleRow?.handlers ?? []).some((handler) => handler.name === 'stage-surface-toggle'), JSON.stringify(w1ToggleRow?.handlers ?? null).slice(0, 200))
    const w1SourceRow = w1Rows.find((node) => node.cssId === 'editor-md-source')
    check('W1: the source arm is an authored textarea row', w1SourceRow !== undefined && /^<textarea/.test(tag(w1Shown, 'editor-md-source')), tag(w1Shown, 'editor-md-source').slice(0, 200))
    check('W1: the toggle offers the Source arm while WYSIWYG stands', /id="stage-surface-toggle"[^>]*>\s*Source\s*</.test(w1Shown), tag(w1Shown, 'stage-surface-toggle').slice(0, 240))
    const w1State = await stageBack()
    check('W1: stage_read names surfaceMode (stage-local view state, default wysiwyg)', w1State?.surfaceMode === 'wysiwyg', JSON.stringify({ surfaceMode: w1State?.surfaceMode ?? null }))

    // THE RENDERER: one row per supported construct, on the module's OWN answer (`editor_read.html`), so the mapping is
    // asserted where it is implemented — not inferred from a page that could have been painted by something else.
    const w1Set = await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'w1-render', text: w1Md })
    const w1Read = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-render' })
    const w1Html = String(w1Read.html ?? '')
    check('W1: editor_set keeps its markdown answer and ADDS the rendered html (additive, no shape change)',
      w1Set.status === 'applied' && w1Read.text === w1Md && w1Html !== '' && w1Set.html === w1Html,
      JSON.stringify({ status: w1Set.status, text: String(w1Read.text ?? '').slice(0, 40), html: w1Html.slice(0, 60) }).slice(0, 240))
    // THE OPEN DOCUMENT IS RENDERED BY THE SAME FUNCTION: the page the operator sees and the tool's answer cannot disagree.
    // The module's edit events reach its own MAIN half too (the operator's markdown is what `editor_read` answers), so the
    // read is retried until the stage's set has landed.
    const w1OpenRead = await (async () => {
      const deadline = Date.now() + 8_000
      let last = {}
      while (Date.now() < deadline) { last = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-markdown' }); if (last?.text === w1Md) break; await sleep(150) }
      return last
    })()
    check('W1: the OPEN document\'s rendered html is the renderer\'s answer for its markdown (one function, two doors)',
      w1OpenRead.text === w1Md && String(w1OpenRead.html ?? '') === w1Html,
      JSON.stringify({ text: String(w1OpenRead.text ?? '').slice(0, 40), same: String(w1OpenRead.html ?? '') === w1Html }).slice(0, 200))
    const w1Constructs = [
      ['h1', /<h1>W1 heading one<\/h1>/],
      ['h2', /<h2>W1 heading two<\/h2>/],
      ['h3', /<h3>W1 heading three<\/h3>/],
      ['h4', /<h4>W1 heading four<\/h4>/],
      ['h5', /<h5>W1 heading five<\/h5>/],
      ['h6', /<h6>W1 heading six<\/h6>/],
      ['paragraph', /<p>A paragraph with /],
      ['bold', /<strong>bold text<\/strong>/],
      ['italic', /<em>italic text<\/em>/],
      ['inline code', /<code>inline code<\/code>/],
      ['unordered list', /<ul><li>first item<\/li><li>second item<ul><li>nested item<\/li><\/ul><\/li><\/ul>/],
      ['ordered list', /<ol><li>one<\/li><li>two<\/li><\/ol>/],
      ['blockquote', /<blockquote><p>a quoted line<\/p><\/blockquote>/],
      ['fenced code block', /<pre><code>var fenced = 1;<\/code><\/pre>/],
      ['link', /<a href="http:\/\/example\.com\/w1"[^>]*>a link<\/a>/],
      ['horizontal rule', /<hr>/],
    ]
    for (const [name, pattern] of w1Constructs) {
      check(`W1 renderer: ${name} maps to its element`, pattern.test(w1Html), w1Html.slice(0, 400))
    }
    // THE SERIALIZER, through the surface's OWN action (the DOM path a real keystroke takes): the html the renderer produced
    // is handed to `editor-md-set` exactly as a synthetic input event would, and the model answers markdown again. The action
    // edits the module's CURRENT surface — the document the stage opened — so every read below is that document.
    const w1Serialize = async (html) => {
      try {
        const answer = await dispatch('editor-md-surface', 'input', [html])
        return Array.isArray(answer?.results) && answer.results.length > 0 ? answer.results[0] : (answer ?? {})
      } catch (error) { return { status: 'refused', reason: String(error?.message ?? error) } }
    }
    // A PLACEHOLDER FIRST: the round trip must be a REAL edit (a faithful set of what the model already holds is not an edit
    // and answers `unchanged` — the module's own de-duplication), so the surface's action has something to change.
    await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'w1-markdown', text: 'a placeholder body' })
    const w1Serialized = await w1Serialize(w1Html)
    check('W1: the surface\'s own action accepted the html (the DOM path the operator\'s keystroke takes)',
      w1Serialized?.status === 'applied' && w1Html !== '', JSON.stringify(w1Serialized).slice(0, 200))
    const w1Round = await (async () => {
      const deadline = Date.now() + 8_000
      let last = {}
      while (Date.now() < deadline) { last = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-markdown' }); if (last?.text !== 'a placeholder body') break; await sleep(150) }
      return last
    })()
    const w1RoundText = String(w1Round.text ?? '')
    const w1ConstructsMd = [
      ['h1', /^# W1 heading one$/m], ['h2', /^## W1 heading two$/m], ['h6', /^###### W1 heading six$/m],
      ['bold', /\*\*bold text\*\*/], ['italic', /\*italic text\*/], ['inline code', /`inline code`/],
      ['unordered list', /^- first item$/m], ['nested list', /^ {2}- nested item$/m], ['ordered list', /^1\. one$/m],
      ['blockquote', /^> a quoted line$/m], ['fenced block', /^```$/m], ['link', /\[a link\]\(http:\/\/example\.com\/w1\)/],
      ['horizontal rule', /^---$/m],
    ]
    for (const [name, pattern] of w1ConstructsMd) {
      check(`W1 serializer: ${name} maps back to markdown`, w1Serialized?.status === 'applied' && w1RoundText !== w1Html && pattern.test(w1RoundText), JSON.stringify(w1RoundText.slice(0, 260)))
    }
    // THE ROUND TRIP IS IDEMPOTENT AFTER THE FIRST PASS (the contract's assertion): the html the serializer's markdown
    // renders to is the FIRST html, so a second trip through the surface cannot drift.
    const w1Norm = (text) => String(text).split('\n').map((line) => line.trim()).filter((line) => line !== '').join('\n')
    check('W1: the round trip is FAITHFUL (every line survives, in order — blank lines are the serializer\'s block separation)',
      w1Norm(w1RoundText) === w1Norm(w1Md) && w1RoundText !== w1Html, JSON.stringify({ expected: w1Norm(w1Md).length, got: w1Norm(w1RoundText).length, first: w1Norm(w1RoundText).split('\n').find((line, at) => line !== w1Norm(w1Md).split('\n')[at]) ?? null }).slice(0, 260))
    // IDEMPOTENCE AFTER THE FIRST PASS: render(the serializer's markdown) equals the first html.
    const w1Second = await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'w1-render-2', text: w1RoundText })
    const w1SecondRead = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-render-2' })
    check('W1: the round trip is IDEMPOTENT (md → html → md → html equals the first html)',
      w1Second.status === 'applied' && String(w1SecondRead.html ?? '') === w1Html,
      JSON.stringify({ first: w1Html.length, second: String(w1SecondRead.html ?? '').length, differsAt: [...w1Html].findIndex((ch, at) => ch !== String(w1SecondRead.html ?? '')[at]) }).slice(0, 240))
    // AN UNSUPPORTED CONSTRUCT IS TEXT, NEVER DROPPED OR MANGLED: strikethrough, a bracket that is not a link and a '#'
    // with no space all survive verbatim in both directions (the surface's action always edits the OPEN document).
    const w1Odd = '~~strike~~ and [not a link] and #notaheading'
    const w1OddSource = await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'w1-odd-html', text: w1Odd })
    await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'w1-markdown', text: 'another placeholder' })
    const w1OddRead = { text: w1Odd, html: String(w1OddSource.html ?? '') }
    const w1OddSet = await w1Serialize(w1OddRead.html)
    const w1OddBack = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-markdown' })
    check('W1: an unsupported markdown construct survives as TEXT (rendered, serialized and readable back)',
      w1OddSet?.status === 'applied' && String(w1OddRead.html ?? '') !== '' && w1OddRead.text === w1Odd && String(w1OddRead.html ?? '').includes('~~strike~~') && w1OddBack.text === w1Odd,
      JSON.stringify({ html: String(w1OddRead.html ?? '').slice(0, 160), back: String(w1OddBack.text ?? '').slice(0, 160) }).slice(0, 260))
    // THE DOM'S HTML IS SANITIZED THROUGH THE MODULE'S OWN ALLOW-LIST: script/style are dropped WITH their content, an event
    // attribute never reaches the model, and a <div>/<br> from the browser becomes a PARAGRAPH BREAK.
    const w1CleanSet = await w1Serialize('<p onclick="alert(1)">keep me</p><script>alert(2)</script><style>p{color:red}</style><div>after the break</div><br>last line')
    const w1Clean = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-markdown' })
    const w1CleanText = String(w1Clean.text ?? '')
    check('W1: script/style are stripped WITH their content and an event attribute never becomes markdown',
      w1CleanSet?.status === 'applied' && w1CleanText.includes('keep me') && !/script|alert\(|color:red|onclick/i.test(w1CleanText) && !/<[a-z]/i.test(w1CleanText), JSON.stringify(w1CleanText).slice(0, 200))
    check('W1: a browser <div>/<br> becomes a paragraph break and the text survives',
      /keep me[\s\S]*after the break[\s\S]*last line/.test(w1CleanText) && w1CleanText.split('\n\n').length >= 3,
      JSON.stringify(w1CleanText).slice(0, 240))
    // A MALFORMED PAYLOAD IS REFUSED BY NAME (never coerced into a blank model).
    const w1NoText = await tryCall('module:provident-editor-markdown.editor_set', { documentId: 'w1-bad', text: 42 })
    const w1NoId = await tryCall('module:provident-editor-markdown.editor_set', { text: 'x' })
    check('W1: a malformed editor_set payload is refused by name (text-required / document-required)',
      w1NoText.status === 'refused' && w1NoText.reason === 'text-required' && w1NoId.status === 'refused' && w1NoId.reason === 'document-required',
      JSON.stringify({ noText: w1NoText, noId: w1NoId }).slice(0, 240))

    // ---- the SOURCE arm: the option, and the model is never lost across it -------------------------------------------
    // The stage re-establishes the open document (and with it the module's `current`), so the toggle rows act on the page
    // the operator is looking at.
    const w1Reopened = await w1Assemble()
    const w1BeforeToggle = await (async () => {
      const deadline = Date.now() + 8_000
      let last = {}
      while (Date.now() < deadline) { last = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-markdown' }); if (last?.text === w1Md) break; await sleep(150) }
      return last
    })()
    check('W1: the open document is the module\'s current surface before the toggle',
      w1BeforeToggle.documentId === 'w1-markdown' && w1BeforeToggle.text === w1Md,
      JSON.stringify({ documentId: w1BeforeToggle.documentId ?? null, text: String(w1BeforeToggle.text ?? '').slice(0, 40) }).slice(0, 200))
    const w1ToggleClick = await dispatch('stage-surface-toggle', 'click').catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
    const w1SourceShown = await waitFor('w1-source', (html) => displayed(html, 'editor-md-source', 'block') && displayed(html, 'editor-md-surface', 'none'), 10_000)
    const w1SourceMode = await (async () => {
      const deadline = Date.now() + 8_000
      let last = await stageBack()
      while (Date.now() < deadline && last?.surfaceMode !== 'source') { await sleep(150); last = await stageBack() }
      return last
    })()
    check('W1: the Source arm shows the raw-markdown textarea and HIDES the rendered surface (display decides, both authored)',
      displayed(w1SourceShown, 'editor-md-source', 'block') && displayed(w1SourceShown, 'editor-md-surface', 'none'),
      JSON.stringify({ source: tag(w1SourceShown, 'editor-md-source').slice(0, 90), surface: tag(w1SourceShown, 'editor-md-surface').slice(0, 90), click: w1ToggleClick?.status ?? null }).slice(0, 320))
    // **THE SOURCE ARM IS THE AUTHORED TEXTAREA HOLDING THE MODEL**: a form control's VALUE is not part of the rendered html
    // (the probe shows the authored `content` never becomes a text child on this engine), so the DOM's `.value` claim is the
    // LIVE battery's (`verify:rich` reads it) and this row asserts the row itself, its display and the model it shows.
    check('W1: the source arm is the authored textarea, DISPLAYED, holding the current markdown model',
      /^<textarea/.test(tag(w1SourceShown, 'editor-md-source')) && displayed(w1SourceShown, 'editor-md-source', 'block') && w1BeforeToggle.text === w1Md,
      JSON.stringify({ tag: tag(w1SourceShown, 'editor-md-source').slice(0, 120), text: String(w1BeforeToggle.text ?? '').slice(0, 40) }).slice(0, 260))
    check('W1: the toggle relabels itself to WYSIWYG while source stands', /id="stage-surface-toggle"[^>]*>\s*WYSIWYG\s*</.test(w1SourceShown), tag(w1SourceShown, 'stage-surface-toggle').slice(0, 240))
    check('W1: stage_read reports surfaceMode=source after the toggle', w1SourceMode?.surfaceMode === 'source', JSON.stringify({ surfaceMode: w1SourceMode?.surfaceMode ?? null }))
    // THE SOURCE TEXTAREA IS A REAL EDIT DOOR: its `input` carries the value, and the model takes it (the dispatch targets the
    // AUTHORED NODE — a handler is installed on a node, never on an action name).
    const w1SourceSet = await dispatch('editor-md-source', 'input', ['## From the source arm\n\nthe raw markdown is the model']).catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
    const w1SourceModel = await (async () => {
      const deadline = Date.now() + 8_000
      let last = {}
      while (Date.now() < deadline) { last = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w1-markdown' }); if (last?.text === '## From the source arm\n\nthe raw markdown is the model') break; await sleep(150) }
      return last
    })()
    check('W1: the source arm updates the MODEL (the markdown stays the source of truth)',
      w1SourceModel?.text === '## From the source arm\n\nthe raw markdown is the model',
      JSON.stringify({ status: w1SourceSet?.status ?? null, text: String(w1SourceModel?.text ?? '').slice(0, 80) }).slice(0, 240))
    const w1BackClick = await dispatch('stage-surface-toggle', 'click').catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
    const w1EditedShown = await waitFor('w1-edited', (html) => displayed(html, 'editor-md-surface', 'block') && /<h2>From the source arm<\/h2>/.test(html), 10_000)
    check('W1: toggling back shows the CURRENT EDITS RENDERED (the model was never lost)',
      displayed(w1EditedShown, 'editor-md-surface', 'block') && /<h2>From the source arm<\/h2>/.test(w1EditedShown) && /the raw markdown is the model/.test(w1EditedShown),
      JSON.stringify({ surface: tag(w1EditedShown, 'editor-md-surface').slice(0, 90), h2: /<h2>From the source arm<\/h2>/.test(w1EditedShown), click: w1BackClick?.status ?? null }).slice(0, 320))
    const w1StageAfterEdit = await (async () => {
      const deadline = Date.now() + 8_000
      let last = await stageBack()
      while (Date.now() < deadline && last?.lines !== 3) { await sleep(200); last = await stageBack() }
      return last
    })()
    check('W1: the stage adopted the operator\'s edit (its own line count is the edited markdown\'s)',
      w1StageAfterEdit?.documentId === 'w1-markdown' && w1StageAfterEdit?.lines === 3,
      JSON.stringify({ documentId: w1StageAfterEdit?.documentId ?? null, lines: w1StageAfterEdit?.lines ?? null }).slice(0, 160))
    // THE AGENT'S DOOR: `stage_surface {mode}` — an explicit refusal for a value the vocabulary does not hold, and no page
    // repair for it (the previous arm stands).
    const w1AgentSource = await stageCall('stage_surface', { mode: 'source' })
    const w1AgentState = await (async () => {
      const deadline = Date.now() + 8_000
      let last = await stageBack()
      while (Date.now() < deadline && last?.surfaceMode !== 'source') { await sleep(150); last = await stageBack() }
      return last
    })()
    const w1AgentShown = await waitFor('w1-agent-source', (html) => displayed(html, 'editor-md-source', 'block') && displayed(html, 'editor-md-surface', 'none'), 10_000)
    check('W1: stage_surface {mode:"source"} drives the arm from the agent side',
      w1AgentSource.status === 'requested' && w1AgentState?.surfaceMode === 'source' && displayed(w1AgentShown, 'editor-md-source', 'block') && displayed(w1AgentShown, 'editor-md-surface', 'none'),
      JSON.stringify({ answer: w1AgentSource, surfaceMode: w1AgentState?.surfaceMode ?? null, source: tag(w1AgentShown, 'editor-md-source').slice(0, 80) }).slice(0, 320))
    const w1BadMode = await stageCall('stage_surface', { mode: 'bogus' })
    const w1NoMode = await stageCall('stage_surface', {})
    const w1AfterBad = await stageBack()
    check('W1: stage_surface refuses an invalid mode by name and keeps the standing arm',
      w1BadMode.status === 'refused' && w1BadMode.reason === 'surface-mode-invalid'
        && w1NoMode.status === 'refused' && w1NoMode.reason === 'surface-mode-required'
        && w1AfterBad?.surfaceMode === 'source',
      JSON.stringify({ bad: w1BadMode, none: w1NoMode, standing: w1AfterBad?.surfaceMode ?? null }).slice(0, 320))
    await stageCall('stage_surface', { mode: 'wysiwyg' })
    await waitFor('w1-wysiwyg-again', (html) => displayed(html, 'editor-md-surface', 'block') && displayed(html, 'editor-md-source', 'none'), 10_000)
    const w1Restored = await stageBack()
    check('W1: the arm returns to wysiwyg and the rendered surface is shown again',
      w1Restored?.surfaceMode === 'wysiwyg' && displayed((await view()).renderedHtml, 'editor-md-surface', 'block'),
      JSON.stringify({ surfaceMode: w1Restored?.surfaceMode ?? null }).slice(0, 160))
    // THE READ BUDGET, LOGGED AT THE UNIT (the guard ROW is the boot one; this names the unit's own cost).
    const w1Payload = textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
    const w1RenderedSize = typeof w1Payload.renderedHtml === 'string' ? w1Payload.renderedHtml.length : 0
    const w1SsrSize = typeof w1Payload.ssrHtml === 'string' ? w1Payload.ssrHtml.length : 0
    const w1PayloadSize = JSON.stringify(w1Payload).length
    check('W1: the agent read stays under the 900 KB working bound with the rendered document on screen',
      w1Payload.truncated !== true && typeof w1Payload.renderedHtml === 'string' && w1PayloadSize < 900_000,
      `renderedHtml=${w1RenderedSize} ssrHtml=${w1SsrSize} payload=${w1PayloadSize}`)
    console.log(`[verify] agent-read payload at W1 (the rendered markdown surface): renderedHtml=${w1RenderedSize} ssrHtml=${w1SsrSize} payload=${w1PayloadSize}`)
    await stageCall('stage_show', { page: 'workspace' })
    await waitFor('w1-workspace', (html) => displayed(html, 'stage-workspace', 'block'), 8_000)

    // ---- W2: THE HTML EDITOR ATTAINS PARITY — a RENDERED `read` arm and a SOURCE arm in BOTH modes ----------------
    // WHAT MUST BE TRUE, and why the node half can see it: (a) an HTML document opened in `read` shows the RENDERED,
    // SANITIZED document — real `<h1>/<li>/<a>` inside an authored node, never the escaped text; (b) `rich` keeps the
    // contenteditable the html module paints; (c) the stage authors a SOURCE arm (`editor-html-source`) beside it and the
    // SAME page-local `surfaceMode` decides which of the two stands, so the toggle and `stage_surface {mode}` govern both
    // editor modes; (d) the read arm is NOT editable; (e) the sanitizer is still the html MODULE's (the stage forwards the
    // raw payload on `module:provident-stage.editor-read`; the module sanitizes and paints its own authored node).
    const w2HtmlDoc = [
      '<h1>W2 heading one</h1>',
      '<h2>W2 heading two</h2>',
      '<p>A paragraph with <strong>bold text</strong>, <em>italic text</em> and <code>inline code</code>.</p>',
      '<ul><li>first item</li><li>second item</li></ul>',
      '<ol><li>one</li><li>two</li></ol>',
      '<blockquote>a quoted line</blockquote>',
      '<pre>var fenced = 1;</pre>',
      '<a href="http://example.com/w2">a link</a>',
      '<script>alert(1)</script>',
      '<style>p{color:red}</style>',
    ].join('')
    // THE INNER REGION OF ONE AUTHORED DIV: from its own opening tag to the first `</div>`. The sanitizer's allow-list holds
    // NO `div`, so a `<h1>`/`<li>`/`<a>` found here can only be the module's paint into THIS node — not the page title's h1.
    const w2Inner = (html, id) => {
      const at = html.indexOf(`id="${id}"`)
      if (at < 0) return ''
      const openEnd = html.indexOf('>', at)
      if (openEnd < 0) return ''
      const rest = html.slice(openEnd + 1)
      const cut = rest.indexOf('</div>')
      return cut < 0 ? rest : rest.slice(0, cut)
    }
    const w2Assemble = async (predicate) => {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        await stageCall('stage_set', { documentId: 'w2-html', title: 'W2 Html', summary: 'the rendered html surface', render: 'html', html: w2HtmlDoc })
        for (let wait = 0; wait < 14; wait += 1) {
          await sleep(300)
          const html = (await view()).renderedHtml
          if (predicate(html)) return html
        }
      }
      return (await view()).renderedHtml
    }
    // (1) THE READ ARM IS THE DOCUMENT. Read mode is the routing the setting selects, and the document is an HTML payload.
    await stageCall('stage_mode', { mode: 'read' })
    const w2ReadMode = await waitStageMode('read')
    const w2ReadShown = await w2Assemble((html) => displayed(html, 'editor-html-read', 'block')
      && /<h1>W2 heading one<\/h1>/.test(w2Inner(html, 'editor-html-read')))
    check('W2: the stage is in read mode before the html document is opened', w2ReadMode?.mode === 'read', JSON.stringify({ mode: w2ReadMode?.mode ?? null }))
    const w2ReadRegion = w2Inner(w2ReadShown, 'editor-html-read')
    check('W2: an HTML document opened in `read` shows the RENDERED document (a real <h1>/<li>/<a> inside the read arm)',
      ['<h1>W2 heading one</h1>', '<h2>W2 heading two</h2>', '<li>first item</li>', '<ol><li>one</li>',
        '<a href="http://example.com/w2" rel="noreferrer noopener">a link</a>', '<pre>var fenced = 1;</pre>', '<blockquote>a quoted line</blockquote>']
        .every((fragment) => w2ReadRegion.includes(fragment)),
      JSON.stringify({ region: w2ReadRegion.slice(0, 240), read: tag(w2ReadShown, 'editor-html-read').slice(0, 120) }).slice(0, 460))
    check('W2: the read arm is NOT the escaped text (no `&lt;h1` document markup anywhere, and the plain read surface is hidden for an html document)',
      w2ReadRegion !== '' && !/&lt;(h1|h2|ul|ol|li|a|pre|blockquote)/.test(w2ReadRegion) && !w2ReadShown.includes('&lt;h1&gt;W2 heading one')
        && !displayed(w2ReadShown, 'stage-shell-read', 'block'),
      JSON.stringify({ region: w2ReadRegion.slice(0, 80), escaped: /&lt;h1/.test(w2ReadShown), plainRead: tag(w2ReadShown, 'stage-shell-read').slice(0, 120) }).slice(0, 320))
    // THE SANITIZER IS THE ONE THAT PAINTED IT: the payload carried a <script> and a <style>; neither can stand in the read
    // arm, and the stage never sanitized anything — it forwarded the payload (the module owns the allow-list).
    check('W2: the read arm is the SANITIZER OWNER\'s paint (the payload\'s <script>/<style> never stand in it)',
      w2ReadRegion !== '' && !/<script/i.test(w2ReadRegion) && !/color:red/i.test(w2ReadRegion) && !/alert\(1\)/i.test(w2ReadRegion),
      JSON.stringify({ region: w2ReadRegion.slice(0, 120), script: /<script/i.test(w2ReadRegion), style: /color:red/i.test(w2ReadRegion) }).slice(0, 300))
    check('W2: the read arm is NOT editable (no contenteditable on its authored tag, and no input handler) — editing is rich/source',
      /^<div/.test(tag(w2ReadShown, 'editor-html-read')) && !/contenteditable/i.test(tag(w2ReadShown, 'editor-html-read')),
      tag(w2ReadShown, 'editor-html-read').slice(0, 240))

    // (2) THE RICH ARM IS UNCHANGED *AND* SANITIZED: the contenteditable the module paints, formatted, with no script.
    await stageCall('stage_mode', { mode: 'rich' })
    const w2RichMode = await waitStageMode('rich')
    const w2RichShown = await w2Assemble((html) => displayed(html, 'editor-html-surface', 'block')
      && /<h1>W2 heading one<\/h1>/.test(w2Inner(html, 'editor-html-surface')))
    const w2RichRegion = w2Inner(w2RichShown, 'editor-html-surface')
    check('W2: the stage is in rich mode (the html surface the setting routes)', w2RichMode?.mode === 'rich', JSON.stringify({ mode: w2RichMode?.mode ?? null }))
    check('W2: the rich arm stays the authored CONTENTEDITABLE DIV the html module paints (never a text area)',
      /^<div/.test(tag(w2RichShown, 'editor-html-surface')) && /contenteditable="true"/.test(tag(w2RichShown, 'editor-html-surface'))
        && !/<textarea[^>]*id="editor-html-surface"/.test(w2RichShown),
      tag(w2RichShown, 'editor-html-surface').slice(0, 240))
    check('W2: the rich arm shows the document FORMATTED and SANITIZED (headings, lists, link — no script/style)',
      ['<h1>W2 heading one</h1>', '<li>first item</li>', '<a href="http://example.com/w2"'].every((fragment) => w2RichRegion.includes(fragment))
        && !/<script/i.test(w2RichRegion) && !/color:red/i.test(w2RichRegion),
      JSON.stringify({ region: w2RichRegion.slice(0, 200), script: /<script/i.test(w2RichRegion) }).slice(0, 380))
    // THE TWO HTML ARMS STAND ON EVERY PAGE; WHICH ONE IS DISPLAYED IS THE STATE (present, never removed).
    check('W2: the source arm is authored BESIDE the rendered one (a textarea) and HIDDEN while WYSIWYG stands',
      /^<textarea/.test(tag(w2RichShown, 'editor-html-source')) && displayed(w2RichShown, 'editor-html-source', 'none'),
      JSON.stringify({ tag: tag(w2RichShown, 'editor-html-source').slice(0, 140) }).slice(0, 240))
    check('W2: the markdown arms are untouched by the html mode (both hidden while rich stands)',
      displayed(w2RichShown, 'editor-md-surface', 'none') && displayed(w2RichShown, 'editor-md-source', 'none'),
      JSON.stringify({ md: tag(w2RichShown, 'editor-md-surface').slice(0, 100), mdSource: tag(w2RichShown, 'editor-md-source').slice(0, 100) }).slice(0, 300))
    // THE AUTHORED ROWS: no element of this unit is hand-written DOM.
    const w2Targets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const w2Rows = w2Targets.nodes ?? []
    const w2Ids = w2Rows.map((node) => node.cssId ?? node.propsId).filter(Boolean)
    for (const id of ['editor-html-surface', 'editor-html-source', 'editor-html-read', 'stage-surface-toggle']) {
      check(`W2: '${id}' is an authored list_targets row (no hand-written DOM)`, w2Ids.includes(id), w2Ids.filter((held) => /editor-html|stage-surface/.test(held)).join(', '))
    }
    const w2SourceRow = w2Rows.find((node) => node.cssId === 'editor-html-source')
    check('W2: the html source arm is authored WITH its own input handler (the edit door)',
      (w2SourceRow?.handlers ?? []).some((handler) => handler.name === 'editor-html-source-set'),
      JSON.stringify(w2SourceRow?.handlers ?? null).slice(0, 200))
    const w2ReadRow = w2Rows.find((node) => node.cssId === 'editor-html-read')
    check('W2: the read arm is authored WITHOUT an input handler (a read surface, not an editor)',
      w2ReadRow !== undefined && (w2ReadRow.handlers ?? []).length === 0,
      JSON.stringify({ found: w2ReadRow !== undefined, handlers: w2ReadRow?.handlers ?? null }).slice(0, 200))
    // THE TOGGLE GOVERNS BOTH EDITOR MODES, SO IT MUST BE SHOWN IN BOTH.
    check('W2: the surface toggle is offered in rich mode too (it labels the arm the press will reach)',
      /id="stage-surface-toggle"[^>]*>\s*Source\s*</.test(w2RichShown),
      tag(w2RichShown, 'stage-surface-toggle').slice(0, 240))

    // (3) THE OPTION: the SAME page-local surfaceMode flips the html arms, from the agent side …
    const w2AgentSource = await stageCall('stage_surface', { mode: 'source' })
    const w2SourceState = await (async () => {
      const deadline = Date.now() + 8_000
      let last = await stageBack()
      while (Date.now() < deadline && last?.surfaceMode !== 'source') { await sleep(150); last = await stageBack() }
      return last
    })()
    const w2SourceShown = await waitFor('w2-html-source', (html) => displayed(html, 'editor-html-source', 'block')
      && displayed(html, 'editor-html-surface', 'none'), 10_000)
    check('W2: stage_surface {mode:"source"} flips the TWO HTML arms (source shown, rendered hidden) and leaves the markdown arms alone',
      w2AgentSource.status === 'requested' && w2SourceState?.surfaceMode === 'source'
        && displayed(w2SourceShown, 'editor-html-source', 'block') && displayed(w2SourceShown, 'editor-html-surface', 'none')
        && displayed(w2SourceShown, 'editor-md-surface', 'none') && displayed(w2SourceShown, 'editor-md-source', 'none'),
      JSON.stringify({ answer: w2AgentSource, surfaceMode: w2SourceState?.surfaceMode ?? null, source: tag(w2SourceShown, 'editor-html-source').slice(0, 90), rendered: tag(w2SourceShown, 'editor-html-surface').slice(0, 90) }).slice(0, 420))
    // THE RECEIPT NAMES THE HTML ARM UNDER THE MODE-SCOPED NAMES (one name a caller reads, whatever the mode).
    const w2Surfaces = w2SourceState?.surfaces ?? {}
    check('W2: stage_read names the html arms (surfaces.html/htmlSource/htmlRead, and the mode-scoped surfaces.source/toggle point at them)',
      typeof w2Surfaces.html === 'string' && w2Surfaces.html !== ''
        && w2Surfaces.htmlSource !== '' && w2Surfaces.htmlRead !== '' && w2Surfaces.toggle !== ''
        && w2Surfaces.source === w2Surfaces.htmlSource && w2Surfaces.source !== w2Surfaces.markdownSource
        && w2Surfaces.surface === w2Surfaces.html,
      JSON.stringify(w2Surfaces).slice(0, 460))
    check('W2: stage_read reports surfaceMode=source (the arm is the stage\'s page-local view state, in both editor modes)',
      w2SourceState?.surfaceMode === 'source', JSON.stringify({ surfaceMode: w2SourceState?.surfaceMode ?? null }).slice(0, 160))
    // (4) THE SOURCE ARM IS A REAL EDIT DOOR AND THE MODEL IS SANITIZED IN IT: a `<script>` typed there never stands in the
    // model, and an `onclick`/`javascript:` never survives; the harmless `<b>` does.
    const w2SourceText = '<p>one</p><p>two</p><p>three</p><b>kept</b><script>alert(2)</script>'
      + '<a href="javascript:alert(3)">bad</a><p onclick="alert(4)">tail</p>'
    const w2SourceSet = await dispatch('editor-html-source', 'input', [w2SourceText]).catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
    const w2EditedModel = await (async () => {
      const deadline = Date.now() + 8_000
      let last = {}
      while (Date.now() < deadline) { last = await tryCall('module:provident-editor-html.editor_read', { documentId: 'w2-html' }); if (/kept/.test(String(last?.html ?? ''))) break; await sleep(150) }
      return last
    })()
    const w2EditedHtml = String(w2EditedModel?.html ?? '')
    check('W2: the source arm updates the MODEL through the sanitizer (<script>/<style>/onclick/javascript: gone, <b>kept</b> stands)',
      /^<p>one<\/p><p>two<\/p><p>three<\/p><b>kept<\/b>/.test(w2EditedHtml)
        && !/<script/i.test(w2EditedHtml) && !/onclick/i.test(w2EditedHtml) && !/javascript:/i.test(w2EditedHtml) && !/alert\(2\)/.test(w2EditedHtml),
      JSON.stringify({ set: w2SourceSet?.status ?? null, html: w2EditedHtml.slice(0, 220) }).slice(0, 380))
    check('W2: the source arm\'s text is the sanitized document\'s (the model never carries markup the allow-list refused)',
      !/<script|onclick|javascript:/i.test(String(w2EditedModel?.text ?? '')) && /keptbad/.test(String(w2EditedModel?.text ?? '')),
      JSON.stringify(String(w2EditedModel?.text ?? '').slice(0, 200)).slice(0, 300))
    // (5) THE TOGGLE BACK RENDERS THE EDITS, and the STAGE ADOPTED the module's model (the agent read, the operator's view and
    // the model are one document — the W1 adoption rule, applied to the html value).
    await stageCall('stage_surface', { mode: 'wysiwyg' })
    const w2Painted = await waitFor('w2-html-again', (html) => displayed(html, 'editor-html-surface', 'block')
      && w2Inner(html, 'editor-html-surface').includes('<b>kept</b>'), 10_000)
    check('W2: toggling back to WYSIWYG RENDERS the source arm\'s edits (the model was never lost across the two arms)',
      displayed(w2Painted, 'editor-html-surface', 'block') && w2Inner(w2Painted, 'editor-html-surface').includes('<b>kept</b>')
        && !/<script/i.test(w2Inner(w2Painted, 'editor-html-surface')),
      JSON.stringify({ region: w2Inner(w2Painted, 'editor-html-surface').slice(0, 200) }).slice(0, 300))
    const w2Adopted = await (async () => {
      const deadline = Date.now() + 8_000
      let last = await stageBack()
      while (Date.now() < deadline && last?.lines !== 5) { await sleep(200); last = await stageBack() }
      return last
    })()
    check('W2: the stage ADOPTED the html module\'s edit (its own line count is the edited document\'s: one/two/three/keptbadtail)',
      w2Adopted?.documentId === 'w2-html' && w2Adopted?.lines === 4 && w2Adopted?.surfaceMode === 'wysiwyg',
      JSON.stringify({ documentId: w2Adopted?.documentId ?? null, lines: w2Adopted?.lines ?? null, surfaceMode: w2Adopted?.surfaceMode ?? null }).slice(0, 240))

    // (6) THE MODEL TOOLS KEEP THEIR SHAPES (the html editor's answer is additive across W2: html/text/caret/scroll/dirty).
    const w2Set = await tryCall('module:provident-editor-html.editor_set', { documentId: 'w2-model', html: '<h2>round trip</h2><p>body</p><script>alert(9)</script>', caret: 4 })
    const w2Read = await tryCall('module:provident-editor-html.editor_read', { documentId: 'w2-model' })
    check('W2: editor_html_set round-trips through editor_html_read with the unchanged shape (html/text/caret/scroll/dirty/sanitized)',
      w2Set.status === 'applied' && w2Read.documentId === 'w2-model'
        && w2Read.html === '<h2>round trip</h2><p>body</p>' && /round trip/.test(String(w2Read.text)) && w2Read.caret === 4
        && w2Read.sanitized === true && Object.keys(w2Read).sort().join(',') === 'caret,dirty,documentId,html,sanitized,scroll,text',
      JSON.stringify({ set: w2Set.status ?? null, read: w2Read, keys: Object.keys(w2Read).sort().join(',') }).slice(0, 420))
    const w2BadHtml = await tryCall('module:provident-editor-html.editor_set', { documentId: 'w2-bad', html: 42 })
    const w2NoId = await tryCall('module:provident-editor-html.editor_set', { html: '<p>x</p>' })
    check('W2: a malformed editor_set payload is refused by name (html-required / document-required)',
      w2BadHtml.status === 'refused' && w2BadHtml.reason === 'html-required'
        && w2NoId.status === 'refused' && w2NoId.reason === 'document-required',
      JSON.stringify({ bad: w2BadHtml, noId: w2NoId }).slice(0, 240))
    // (7) ONE EDITOR PER PAYLOAD: the stage's `editor-set` names the module it routed to, so the OTHER editor neither adopts
    // nor announces another editor's document (the W2 unit's host-side fix — without it the markdown model is fed the html
    // document's plain text and can re-enter the page as an up-converted body).
    const w2MdEchoes = await journalWith('module:provident-editor-markdown.editor-changed', (row) => row.data?.documentId === 'w2-html', 2_500)
    // **THE SUBJECT IS THE MARKDOWN MODEL, AND IT IS READ DIRECTLY** (P30's fresh-profile gate): this row used to require
    // `markdownRowsInWindow > 0` from the broker JOURNAL, i.e. it leaned on the journal's RETENTION to prove the markdown
    // editor was alive — and a long run rotates the ring, so the arm read 0 and the row failed on its INSTRUMENT, not on the
    // behaviour. The markdown editor's own answer for the html document is the stronger read: it holds NOTHING for a document
    // it never adopted (empty text, no documentId), and the journal arm stays as the corroborating window.
    const w2MdModelOfHtml = await tryCall('module:provident-editor-markdown.editor_read', { documentId: 'w2-html' })
    const w2MdHtmlRows = w2MdEchoes.filter((row) => row.data?.documentId === 'w2-html')
    check('W2: an html document\'s editor-set is consumed only by the html module (the markdown model never adopts it)',
      w2MdHtmlRows.length === 0 && String(w2MdModelOfHtml?.documentId ?? '') === 'w2-html' && String(w2MdModelOfHtml?.text ?? '') === ''
        && String(w2MdModelOfHtml?.html ?? '') === '',
      JSON.stringify({ htmlDocEchoes: w2MdHtmlRows.length, markdownModel: { documentId: w2MdModelOfHtml?.documentId ?? null, text: String(w2MdModelOfHtml?.text ?? '').slice(0, 40) }, echoes: w2MdEchoes.length }).slice(0, 240))
    // ... AND THE MIRROR: the markdown mode's sets (W1 drove them) never became an html model — the html editor was not the
    // route, so it holds nothing for a markdown document.
    const w2HtmlForeign = await tryCall('module:provident-editor-html.editor_read', { documentId: 'w1-markdown' })
    check('W2: the mirror holds too — a markdown document\'s editor-set never becomes an html model (the html editor holds nothing for it)',
      w2HtmlForeign?.documentId === 'w1-markdown' && String(w2HtmlForeign?.html ?? '') === '' && String(w2HtmlForeign?.text ?? '') === '',
      JSON.stringify(w2HtmlForeign).slice(0, 240))
    // (7b) THE NEW SOURCE ARM'S DOOR IS GUARDED LIKE THE OLD ONE: a malformed value is refused BY NAME, never coerced into a
    // blank document (an empty string would otherwise wipe the body the operator is editing).
    const w2SourceBad = await dispatch('editor-html-source', 'input', [42]).catch((error) => ({ status: 'unavailable', reason: String(error?.message ?? error) }))
    const w2SourceBadAnswer = Array.isArray(w2SourceBad?.results) ? w2SourceBad.results[0] : w2SourceBad
    check('W2: a malformed source-arm value is refused by name (value-required), and nothing is written',
      w2SourceBadAnswer?.status === 'refused' && w2SourceBadAnswer?.reason === 'value-required',
      JSON.stringify(w2SourceBad).slice(0, 240))

    // (8) THE READ BUDGET WITH THE HTML UNIT'S NODES ON SCREEN (logged, then asserted against the working bound).
    const w2Payload = textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
    const w2RenderedSize = typeof w2Payload.renderedHtml === 'string' ? w2Payload.renderedHtml.length : 0
    const w2SsrSize = typeof w2Payload.ssrHtml === 'string' ? w2Payload.ssrHtml.length : 0
    const w2PayloadSize = JSON.stringify(w2Payload).length
    check('W2: the agent read stays under the 900 KB working bound with the html document and both html arms on screen',
      w2Payload.truncated !== true && typeof w2Payload.renderedHtml === 'string' && w2PayloadSize < 900_000,
      `renderedHtml=${w2RenderedSize} ssrHtml=${w2SsrSize} payload=${w2PayloadSize}`)
    console.log(`[verify] agent-read payload at W2 (the rendered html arm + its source arm + the read arm): renderedHtml=${w2RenderedSize} ssrHtml=${w2SsrSize} payload=${w2PayloadSize} (W1 was ${w1PayloadSize})`)
    // **THE UNIT PUTS THE STAGE BACK WHERE IT FOUND IT**: the blocks after this one inherit the mode (W1 leaves markdown and
    // the arm at wysiwyg), so the read arm's own mode is released before the landing is shown.
    await stageCall('stage_mode', { mode: 'markdown' })
    await waitStageMode('markdown')
    await stageCall('stage_show', { page: 'workspace' })
    await waitFor('w2-workspace', (html) => displayed(html, 'stage-workspace', 'block'), 8_000)

    // ---- U4 (SPEC-modular-split §1/§3; the review's §1(a) + §3 U3-row): `astrographer-retrieval` --------------------
    // What this block proves, in order: the DECLARATION (its own audit FAMILY, the app's three tool ids, three NEW public
    // leaves, the gnosis service it calls, and no chrome/page/settings/storage/dependency); the ENGINE (the same answer
    // SHAPE as the app's, by the module tool and by the leaf, flat and graph); the AUDIT as a REAL family (an entry read
    // back through its own root, naming the mode and the filters); the EVENT (the payload's own `render` flag and the
    // STAGE reacting to it end-to-end, the SETTING still choosing the surface); the app's own `rag_*` arms untouched.
    const retrievalCall = async (tool, args) => tryCall(`module:astrographer-retrieval.${tool}`, args)
    const u4Census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const u4Rows = Array.isArray(u4Census) ? u4Census : u4Census.modules ?? []
    const retrievalRow = u4Rows.find((row) => row.name === 'astrographer-retrieval')
    check('the retrieval module is loaded', retrievalRow !== undefined && retrievalRow.status?.loaded === true && retrievalRow.status?.refusal === undefined,
      JSON.stringify(retrievalRow?.status ?? retrievalRow ?? {}).slice(0, 240))
    // **THE AUDIT IS A REAL FAMILY** (the review's §1(a) correction: it was an in-memory ring buffer): the host mints the
    // record at the module's own root, the module writes it, and the agent reads it through `provident.data.read`.
    const auditFamily = (retrievalRow?.capabilities?.families ?? []).find((entry) => entry.root === 'retrieval-audit')
    check('the retrieval module owns the query audit as a REAL family at its own root',
      auditFamily !== undefined && auditFamily.root === 'retrieval-audit' && auditFamily.durable === false
        && auditFamily.authority === 'module+agent' && auditFamily.record?.version === 1 && Array.isArray(auditFamily.record?.entries),
      JSON.stringify(auditFamily ?? null).slice(0, 240))
    check('the retrieval module declares no chrome, no page, no settings, no storage and no dependency',
      Array.isArray(retrievalRow?.capabilities?.panes) && retrievalRow.capabilities.panes.length === 0
        && retrievalRow?.capabilities?.templates === undefined && retrievalRow?.capabilities?.settings === undefined
        && retrievalRow?.capabilities?.storage === undefined && retrievalRow?.capabilities?.addresses === undefined
        && retrievalRow?.capabilities?.dialogues === undefined && retrievalRow?.capabilities?.requires === undefined,
      JSON.stringify(retrievalRow?.capabilities ?? {}).slice(0, 240))
    const retrievalToolIds = (retrievalRow?.capabilities?.tools ?? []).slice().sort().join(',')
    check('the retrieval module answers the app\'s three retrieval tool ids',
      retrievalToolIds === 'get_query_audit_log,rag_query,rag_stream', retrievalToolIds)
    // **U6b**: the app is deleted, so the module owns its three `retrieval_*` spellings AND the reference names it answers —
    // `rag.query` / `rag.stream` / `rag.audit` / `rag.search`. A dropped reference name is a lost parity counterpart.
    const retrievalLeafNames = (retrievalRow?.capabilities?.publicTools ?? []).map((entry) => entry.name).sort().join(',')
    check('the retrieval module publishes its THREE retrieval_* leaves AND the reference rag.query/rag.stream/rag.audit/rag.search',
      retrievalLeafNames === 'audit,query,retrieval_audit,retrieval_query,retrieval_stream,search,stream', retrievalLeafNames)
    const u4Names = (await client.listTools()).tools.map((tool) => tool.name)
    check('the retrieval leaves answer under the app namespace beside the reference names it now owns',
      ['rag.retrieval_query', 'rag.retrieval_stream', 'rag.retrieval_audit'].every((name) => u4Names.includes(name))
        && ['rag.query', 'rag.stream', 'rag.audit', 'rag.search'].every((name) => u4Names.includes(name)),
      u4Names.filter((name) => name.startsWith('rag.')).join(', ').slice(0, 260))
    const retrievalArtifact = join(ROOT, 'runtime', 'modules', 'astrographer-retrieval.json')
    check('the retrieval module is a deployed artifact the census names',
      existsSync(retrievalArtifact) && deployedArtifacts.includes('astrographer-retrieval') && deployedCensusNames.includes('astrographer-retrieval'),
      JSON.stringify({ artifact: existsSync(retrievalArtifact), deployed: deployedArtifacts.includes('astrographer-retrieval'), census: deployedCensusNames.includes('astrographer-retrieval') }))
    // THE SECOND DECLARER OF THE `gnosis` SERVICE (the review's invariant flag, recorded not hidden): a module-scoped
    // service name is resolved per module, so this module's declaration is its own; the census still carries TWO rows,
    // which is the finding the unit report states.
    const retrievalServices = retrievalRow?.capabilities?.services ?? []
    // U6b: the app's THIRD declaration is gone with the app; the pair that stands is retrieval + gnosis (module-scoped, so each
    // module's `ctx.service('gnosis')` is its own and nothing is shadowed).
    check('the retrieval module declares the gnosis service it calls (the gnosis module declares it too — a second declarer)',
      retrievalServices.length === 1 && retrievalServices[0]?.name === 'gnosis' && retrievalServices[0]?.endpoint === 'http://127.0.0.1:3788'
        && Array.isArray(retrievalServices[0]?.methods)
        && (gnosisCensus?.capabilities?.services ?? []).some((entry) => entry.name === 'gnosis')
        && !(appRow?.capabilities?.services ?? []).some((entry) => entry.name === 'gnosis'),
      JSON.stringify({ retrieval: retrievalServices.map((entry) => entry.name), gnosis: (gnosisCensus?.capabilities?.services ?? []).map((entry) => entry.name), shell: (appRow?.capabilities?.services ?? []).map((entry) => entry.name) }).slice(0, 300))

    // ---- the ENGINE: the same answer as the app's for one fixed query (a move, not a rewrite) -----------------------
    const FIXED = { query: 'retrieval', limit: 2 }
    const appFixed = await tryCall('module:astrographer-retrieval.rag_query', FIXED)
    const movedFixed = await retrievalCall('rag_query', FIXED)
    const leafFixed = await tryCall('rag.retrieval_query', FIXED)
    const answerKeys = (answer) => Object.keys(answer ?? {}).sort().join(',')
    const REQUIRED_KEYS = ['citations', 'context', 'expand', 'lineMap', 'markdown', 'qualified', 'ranked', 'results', 'store', 'trace']
    check('the retrieval module answers rag_query with the app\'s answer shape (results/ranked/context/markdown/lineMap/citations/trace/expand/store/qualified)',
      REQUIRED_KEYS.every((key) => key in (movedFixed ?? {})) && answerKeys(movedFixed) === answerKeys(appFixed),
      JSON.stringify({ retrieval: answerKeys(movedFixed), app: answerKeys(appFixed) }).slice(0, 360))
    const movedIds = (movedFixed?.results ?? []).map((row) => row.id).join(',')
    const leafIds = (leafFixed?.results ?? []).map((row) => row.id).join(',')
    check('the retrieval_query leaf answers the same result set as the module tool',
      movedFixed?.status !== 'unavailable' && movedIds !== '' && leafIds === movedIds && leafFixed?.total === movedFixed?.total
        && leafFixed?.markdown === movedFixed?.markdown,
      JSON.stringify({ module: movedIds, leaf: leafIds, moduleTotal: movedFixed?.total, leafTotal: leafFixed?.total }).slice(0, 300))
    const graphFixed = await retrievalCall('rag_query', { query: 'retrieval', mode: 'graph' })
    check('the retrieval module answers graph mode with a hop trace and ranked seeds',
      graphFixed?.mode === 'graph' && Array.isArray(graphFixed.trace) && graphFixed.trace.length >= 1 && Array.isArray(graphFixed.ranked) && graphFixed.ranked.length > 0,
      JSON.stringify({ mode: graphFixed?.mode, trace: graphFixed?.trace?.length, ranked: graphFixed?.ranked?.length }).slice(0, 240))

    // ---- the AUDIT: the entry is READ BACK through the family's own root ------------------------------------------
    // **THE FAMILY READ IS A TIERED TREE** (`{_tier, value}` at every leaf), so the record is read AT the family's own tier
    // (`mem`, the declaration's `durable: false`) and unwrapped ONCE. An UNQUALIFIED read of a `mem` family was measured to
    // answer `realm-timeout` under load while the same read at `tier: 'mem'` answers at once — catalogued as a foundation
    // finding, and the reason this battery names the tier.
    const u4Plain = (node) => {
      if (Array.isArray(node)) return node.map(u4Plain)
      if (node !== null && typeof node === 'object') {
        if ('_tier' in node && 'value' in node) return u4Plain(node.value)
        const out = {}
        for (const key of Object.keys(node)) out[key] = u4Plain(node[key])
        return out
      }
      return node
    }
    const readAuditFamily = async () => {
      const node = await tryCall('provident.data.read', { path: ['retrieval-audit'], tier: 'mem' })
      const value = u4Plain(u3Member(node, 'value'))
      return value !== null && typeof value === 'object' && Array.isArray(value.entries) ? value.entries : []
    }
    // **THE FAMILY IS NOT EMPTY AT THIS POINT** (U6b): the shell's Search pane queries through the same record with
    // `requester: 'ui'`, so the rows below wait for the entry THIS block made (`mcp`, limit 2) instead of assuming the record
    // starts empty — the assertion is unchanged and now names the entry it proves.
    let auditEntries = []
    const auditDeadline = Date.now() + 10_000
    while (Date.now() < auditDeadline) {
      auditEntries = await readAuditFamily()
      if (auditEntries.some((entry) => entry.query === 'retrieval' && entry.requester === 'mcp' && entry.filters !== null && entry.filters !== undefined && entry.filters.limit === 2)) break
      await sleep(200)
    }
    const newestEntry = auditEntries.find((entry) => entry.query === 'retrieval' && entry.requester === 'mcp' && entry.filters !== null && entry.filters !== undefined && entry.filters.limit === 2) ?? auditEntries[0] ?? {}
    check('the Search pane\'s own queries are recorded as the operator\'s (requester ui), not as the agent\'s',
      auditEntries.some((entry) => entry.requester === 'ui') && auditEntries.some((entry) => entry.requester === 'mcp'),
      JSON.stringify(auditEntries.slice(0, 3).map((entry) => entry.requester + '/' + entry.query)).slice(0, 200))
    check('the audit family records the query (read back through its own root, not a ring buffer)',
      auditEntries.length > 0 && newestEntry.query === 'retrieval' && newestEntry.mode === 'flat' && newestEntry.requester === 'mcp'
        && typeof newestEntry.timestamp === 'string' && typeof newestEntry.resultCount === 'number',
      JSON.stringify(newestEntry).slice(0, 300))
    check('the audit entry names the filters that were applied', newestEntry.filters !== null && typeof newestEntry.filters === 'object' && newestEntry.filters.limit === 2,
      JSON.stringify({ entry: newestEntry, entries: auditEntries.length }).slice(0, 260))
    // **THE RECORD IS GUARDED, NOT MERELY WRITTEN** (the adversarial row): the family's `authority: 'module+agent'` admits the
    // agent's write at the root, so the shape pair must refuse a record the reader cannot trust — and the standing record
    // must survive that refusal.
    const beforeBadWrite = (await readAuditFamily()).length
    const badFamilyWrite = await tryCall('provident.data.write', { path: ['retrieval-audit'], value: { version: 2, entries: 'nope' }, tier: 'mem' })
    const afterBadWrite = (await readAuditFamily()).length
    check('the audit family refuses a malformed agent write and keeps the standing record',
      badFamilyWrite?.status === 'refused' && beforeBadWrite > 0 && afterBadWrite === beforeBadWrite,
      JSON.stringify({ write: badFamilyWrite ?? null, before: beforeBadWrite, after: afterBadWrite }).slice(0, 300))
    const auditByTool = await retrievalCall('get_query_audit_log', {})
    const auditByLeaf = await tryCall('rag.retrieval_audit', {})
    check('the module\'s audit tool and its leaf answer the same entries',
      Array.isArray(auditByTool?.entries) && auditByTool.entries.length > 0 && Array.isArray(auditByLeaf?.entries)
        && auditByLeaf.entries[0]?.query === auditByTool.entries[0]?.query,
      JSON.stringify({ tool: auditByTool?.entries?.[0] ?? null, leaf: auditByLeaf?.entries?.[0] ?? null }).slice(0, 260))

    // ---- THE EVENT (the unit's reason): the payload's own `render` flag, then the STAGE end-to-end -----------------
    await stageCall('stage_mode', { mode: 'markdown' })
    const u4Mode = await waitStageMode('markdown')
    const emitAnswer = await retrievalCall('rag_query', FIXED)
    const emitRows = await journalWith('module:astrographer-retrieval.retrieval-result', (row) => row.data?.query === 'retrieval', 8_000)
    const emitRow = emitRows[emitRows.length - 1]
    check('a query through the retrieval module emits module:astrographer-retrieval.retrieval-result',
      emitRow?.data?.query === 'retrieval' && Array.isArray(emitRow.data.results) && emitRow.data.results.length > 0
        && typeof emitRow.data.results[0].documentId === 'string' && emitRow.data.results[0].documentId !== '',
      JSON.stringify(emitRow?.data ?? null).slice(0, 320))
    check('the payload\'s render flag is what the ANSWER IS (a markdown answer → render:"markdown")',
      emitRow?.data?.render === 'markdown' && String(emitAnswer?.markdown ?? '') !== '',
      JSON.stringify({ render: emitRow?.data?.render ?? null, markdown: String(emitAnswer?.markdown ?? '').length }).slice(0, 200))
    check('the payload carries the raw data (citations/trace/blockedBy/stores/filters) and no formatted surface',
      Array.isArray(emitRow?.data?.citations) && Array.isArray(emitRow?.data?.trace) && Array.isArray(emitRow?.data?.blockedBy)
        && Array.isArray(emitRow?.data?.stores) && emitRow.data.stores.includes('astrographer-corpus')
        && emitRow.data.filters?.limit === 2 && emitRow.data.html === undefined && emitRow.data.markdown === undefined,
      JSON.stringify({ keys: Object.keys(emitRow?.data ?? {}), stores: emitRow?.data?.stores ?? null }).slice(0, 320))
    const topDocumentId = emitRow?.data?.results?.[0]?.documentId ?? ''
    const u4Receipt = await waitStageReceipt((state) => state.receipt?.source === 'retrieval' && state.receipt?.documentId === topDocumentId, 10_000)
    check('the STAGE reacts to the real producer end-to-end (source:"retrieval", the top result\'s document)',
      topDocumentId !== '' && u4Receipt?.receipt?.source === 'retrieval' && u4Receipt.receipt.documentId === topDocumentId,
      JSON.stringify({ topDocumentId, receipt: u4Receipt?.receipt ?? null }).slice(0, 320))
    check('the SETTING chose the surface (stageMode=markdown → the markdown editor; the flag only names the payload)',
      u4Receipt?.receipt?.mode === 'markdown' && u4Receipt.receipt.editor === 'provident-editor-markdown'
        && u4Receipt.receipt.flag === 'markdown' && u4Receipt.receipt.lossy === false,
      JSON.stringify({ mode: u4Mode?.mode, receipt: u4Receipt?.receipt ?? null }).slice(0, 320))
    const u4EditorRows = await journalWith('module:provident-editor-markdown.editor-changed', (row) => row.data?.documentId === topDocumentId, 6_000)
    check('the markdown editor received the set the stage routed to it (the surface is the setting\'s)',
      topDocumentId !== '' && u4EditorRows.some((row) => typeof row.data?.text === 'string' && row.data.text !== ''),
      JSON.stringify({ rows: u4EditorRows.length, text: String(u4EditorRows.find((row) => row.data?.documentId === topDocumentId)?.data?.text ?? '').slice(0, 80) }).slice(0, 240))
    // THE FLAG'S OTHER ARM: a query that matches nothing carries no markdown and no html, so the payload is `read` — and the
    // stage names the empty handoff instead of blanking its page.
    const emptyAnswer = await retrievalCall('rag_query', { query: 'zzzz-no-such-term-anywhere' })
    const emptyRows = await journalWith('module:astrographer-retrieval.retrieval-result', (row) => row.data?.query === 'zzzz-no-such-term-anywhere', 8_000)
    const emptyRow = emptyRows[emptyRows.length - 1]
    check('an answer with no markdown and no html carries render:"read" and an empty result set',
      emptyAnswer?.total === 0 && emptyRow?.data?.render === 'read' && Array.isArray(emptyRow.data.results) && emptyRow.data.results.length === 0,
      JSON.stringify({ total: emptyAnswer?.total, payload: emptyRow?.data ?? null }).slice(0, 260))
    const emptyState = await waitStageReceipt((state) => /refused: retrieval-result carried no document/.test(String(state.note ?? '')), 6_000)
    check('the stage names an empty handoff instead of blanking its page',
      /refused: retrieval-result carried no document/.test(String(emptyState?.note ?? '')), JSON.stringify({ note: emptyState?.note ?? null }).slice(0, 240))

    // ---- the STREAM: the degenerate frames, and the stream is a RETRIEVAL TOO (it records an entry) ----------------
    const streamFrames = await retrievalCall('rag_stream', { query: 'retrieval', limit: 2 })
    check('the retrieval module answers rag_stream with the degenerate frames',
      Array.isArray(streamFrames) && streamFrames[0]?.type === 'result' && Array.isArray(streamFrames[0].result?.results)
        && streamFrames[streamFrames.length - 1]?.type === 'done',
      JSON.stringify(streamFrames).slice(0, 260))
    const streamError = await retrievalCall('rag_stream', { query: 'retrieval', limit: 99 })
    check('a malformed stream limit is named in an error frame', Array.isArray(streamError) && streamError[0]?.type === 'error', JSON.stringify(streamError).slice(0, 200))
    const auditAfterStream = await retrievalCall('get_query_audit_log', {})
    check('the stream records its own audit entry (query, mode, filters, resultCount)',
      auditAfterStream?.entries?.[0]?.query === 'retrieval' && auditAfterStream.entries[0].resultCount === 2
        && auditAfterStream.entries[0].filters?.limit === 2,
      JSON.stringify(auditAfterStream?.entries?.[0] ?? null).slice(0, 260))

    // ---- ADVERSARIAL ROWS (the read-only hunt, each one now a regression check) ------------------------------------
    const u4BothStores = await retrievalCall('rag_query', { query: 'retrieval', store: 'gnosis', stores: 'all' })
    check('addressing one store and all stores at once is refused first', u4BothStores?.status === 'refused' && u4BothStores.reason === 'store-and-stores-mutually-exclusive', JSON.stringify(u4BothStores))
    const u4UnknownStore = await retrievalCall('rag_query', { query: 'retrieval', store: 'nope' })
    check('an unregistered store is refused by name (store-unknown)', u4UnknownStore?.status === 'refused' && u4UnknownStore.reason === 'store-unknown', JSON.stringify(u4UnknownStore))
    const u4GraphFanOut = await retrievalCall('rag_query', { query: 'retrieval', stores: 'all', mode: 'graph' })
    check('a graph fan-out is refused by name (stores-graph-unsupported)', u4GraphFanOut?.status === 'refused' && u4GraphFanOut.reason === 'stores-graph-unsupported', JSON.stringify(u4GraphFanOut))
    const u4BadExpand = await retrievalCall('rag_query', { query: 'retrieval', expand: 'siblings' })
    check('an unknown expand mode is refused by name (expand-invalid)', u4BadExpand?.status === 'refused' && u4BadExpand.reason === 'expand-invalid', JSON.stringify(u4BadExpand))
    const malformedFilters = await retrievalCall('rag_query', { query: 'retrieval', filters: { nodeKind: 'picture' } })
    check('a malformed filter shape is refused by name (filters-malformed)', malformedFilters?.status === 'refused' && malformedFilters.reason === 'filters-malformed', JSON.stringify(malformedFilters))

    // ---- NO REGRESSION, ONE OWNER (U6b): the reference leaves answer from THIS module, and the audit is ONE record -------
    // The app's second ring died with the app, so the rows invert: what used to prove "two records, one writer each" now
    // proves the module is the ONLY writer and the reference leaves (`rag.query`/`rag.stream`/`rag.audit`) are its spellings.
    const refQuery = await tryCall('rag.query', FIXED)
    check('the reference leaf rag.query answers (answered by the retrieval module after the app\'s deletion)',
      refQuery?.query === 'retrieval' && Array.isArray(refQuery.results), JSON.stringify(refQuery?.status ?? refQuery?.query ?? null))
    const refStream = await tryCall('rag.stream', { query: 'retrieval' })
    check('the reference leaf rag.stream answers', Array.isArray(refStream) && refStream[0]?.type === 'result', JSON.stringify(refStream).slice(0, 200))
    const refAudit = await tryCall('rag.audit', {})
    check('the reference leaf rag.audit answers from the ONE audit record',
      Array.isArray(refAudit?.entries) && refAudit.entries.length > 0
        && JSON.stringify(refAudit.entries) === JSON.stringify((await retrievalCall('get_query_audit_log', {})).entries),
      JSON.stringify({ entries: refAudit?.entries?.length ?? null, family: (await readAuditFamily()).length }).slice(0, 220))

    // ---- U5 (SPEC-modular-split §1; the review's §3 U5 row): `astrographer-gnosis` ---------------------------------------
    // What this block proves, in order: the DECLARATION (its own `gnosis` service, the app's 15 engine tool ids, 15 NEW public
    // leaves, four panes under the module's OWN pane ids, and no template/storage/address/setting/family/dialogue/requires);
    // the PANES (the four bodies are composed AND authored by the module, and each repaints from the module's own event,
    // while the app's four stay exactly as they are); **NO SECOND AUDIT WRITER** (an engine query through this module adds
    // NOTHING to the `retrieval-audit` family — the ONE record — and reports itself as `query-made` instead); the SYNC (the
    // in-memory mirror moved with the module); and the app's own `gnosis_*` arms + panes untouched.
    // The engine ROUND TRIP (READY, a real snippet, the CRUD cycle) needs the bridge, so it lives in `verify:gnosis`.
    const gnosisCall = async (tool, args) => tryCall(`module:astrographer-gnosis.${tool}`, args)
    // A pane control that does not exist is an MCP error ("unresolved target"), not an answer: caught here so every U5 row
    // FAILS BY NAME in the red run instead of aborting the block on the first absent cssId.
    const tryDispatch = async (cssId, event, args) => {
      try { return textOf(await client.callTool({ name: 'provident.dispatch', arguments: { target: { kind: 'cssId', cssId }, event, ...(args === undefined ? {} : { args }) } })) } catch (error) { return { status: 'unavailable', reason: String(error?.message ?? error) } }
    }
    const u5Census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const u5Rows = Array.isArray(u5Census) ? u5Census : u5Census.modules ?? []
    const gnosisRow = u5Rows.find((row) => row.name === 'astrographer-gnosis')
    check('the gnosis module is loaded', gnosisRow !== undefined && gnosisRow.status?.loaded === true && gnosisRow.status?.refusal === undefined,
      JSON.stringify(gnosisRow?.status ?? gnosisRow ?? {}).slice(0, 240))
    // THE SERVICE IS THE MODULE'S OWN DECLARATION (a name is module-scoped: the app and retrieval declare theirs too, so
    // THREE census rows carry `gnosis` — each module resolving its own, none shadowing another).
    const gnosisServices = gnosisRow?.capabilities?.services ?? []
    const gnosisDeclarers = u5Rows.filter((row) => (row.capabilities?.services ?? []).some((entry) => entry.name === 'gnosis')).map((row) => row.name).sort()
    check('the gnosis module declares its OWN gnosis service (endpoint + GET/POST; the app and retrieval declare theirs)',
      gnosisServices.length === 1 && gnosisServices[0]?.name === 'gnosis' && gnosisServices[0]?.endpoint === 'http://127.0.0.1:3788'
        && Array.isArray(gnosisServices[0]?.methods) && gnosisServices[0].methods.includes('GET') && gnosisServices[0].methods.includes('POST')
        && gnosisDeclarers.join(',') === 'astrographer-gnosis,astrographer-retrieval',
      JSON.stringify({ declared: gnosisServices, declarers: gnosisDeclarers }).slice(0, 320))
    // **TWENTY-THREE**: the app's fifteen engine ids, C2-lite's two READ-ONLY graph reads (`gnosis_nodes`/`gnosis_edges`, which
    // let C1's chunked sync be verified by reading back what it wrote), **E1a's two fact reads** (`gnosis_fact_list`/
    // `gnosis_fact_get`) over ER-01's served fact surface (`GET /wikis/:id/facts` + `/facts/:fact_key`), **E1c's ONE fact
    // create** (`gnosis_fact_create` → `POST /graph/facts`, ER-01W's W1), **ER2's two lifecycle writes**
    // (`gnosis_fact_update`/`gnosis_fact_delete` → ER-02's `POST /graph/facts/:fact_key/{update,delete}`, the engine's
    // `ed6362b`) and **`batch-preview-1`'s ONE preview** (`gnosis_batch_preview` → `POST /batch` under `dryRun:true`,
    // `SPEC-batched-commit` §6 — preview only; it writes nothing and the approval op is deferred locally).
    const ENGINE_TOOLS = ['gnosis_document_archive', 'gnosis_document_create', 'gnosis_document_delete', 'gnosis_document_get',
      'gnosis_document_list', 'gnosis_document_publish', 'gnosis_document_unpublish', 'gnosis_document_update', 'gnosis_nodes',
      'gnosis_edges', 'gnosis_fact_list', 'gnosis_fact_get', 'gnosis_fact_create', 'gnosis_fact_update', 'gnosis_fact_delete',
      'gnosis_batch_preview',
      'gnosis_query', 'gnosis_status',
      'gnosis_stream', 'gnosis_sync', 'gnosis_wiki_create', 'gnosis_wiki_get', 'gnosis_wiki_list'].sort()
    const gnosisToolIds = (gnosisRow?.capabilities?.tools ?? []).slice().sort()
    check('the gnosis module answers the app\'s FIFTEEN engine tool ids plus C2-lite\'s two graph reads, E1a\'s two fact reads, E1c\'s one fact create, ER2\'s two lifecycle writes and the batch preview (twenty-three)',
      gnosisToolIds.join(',') === ENGINE_TOOLS.join(','), gnosisToolIds.join(', ').slice(0, 340))
    // ONE PUBLIC NAME HAS ONE OWNER: a duplicate leaf refuses the WHOLE module (`app-namespace-claimed`), so every leaf here is
    // NEW (`engine_*`). The proof is stronger than the module's own loaded row: NO leaf in the whole census is claimed twice.
    const ENGINE_LEAVES = ['engine_status', 'engine_query', 'engine_stream', 'engine_sync', 'engine_wikis', 'engine_wiki',
      'engine_wiki_create', 'engine_documents', 'engine_document', 'engine_document_create', 'engine_document_update',
      'engine_document_delete', 'engine_document_publish', 'engine_document_unpublish', 'engine_document_archive'].sort()
    const gnosisLeafNames = (gnosisRow?.capabilities?.publicTools ?? []).map((entry) => entry.name).sort()
    const allLeaves = []
    for (const row of u5Rows) for (const entry of row.capabilities?.publicTools ?? []) allLeaves.push(entry.name)
    const leafDuplicates = allLeaves.filter((leaf, index) => allLeaves.indexOf(leaf) !== index)
    // **U6b**: the app is deleted, so the module owns BOTH leaf sets — its fifteen `engine_*` spellings AND the reference
    // `gnosis.*` names it answers (`rag.gnosis`, `rag.gnosis_status`, …). The row keeps the strong half (no leaf in the whole
    // census is claimed twice) and names both sets: a dropped reference leaf is a lost MCP parity counterpart.
    const REFERENCE_GNOSIS_LEAVES = ['gnosis', 'gnosis_document', 'gnosis_document_archive', 'gnosis_document_create',
      'gnosis_document_delete', 'gnosis_document_get', 'gnosis_document_list', 'gnosis_document_publish',
      'gnosis_document_unpublish', 'gnosis_document_update', 'gnosis_documents', 'gnosis_stream', 'gnosis_sync',
      'gnosis_status', 'gnosis_wiki', 'gnosis_wiki_create', 'gnosis_wiki_get', 'gnosis_wiki_list', 'gnosis_wikis'].sort()
    const missingReference = REFERENCE_GNOSIS_LEAVES.filter((leaf) => !gnosisLeafNames.includes(leaf))
    const missingEngine = ENGINE_LEAVES.filter((leaf) => !gnosisLeafNames.includes(leaf))
    check('the gnosis module publishes its FIFTEEN engine_* leaves AND the reference gnosis.* names it answers (one owner each)',
      missingEngine.length === 0 && missingReference.length === 0 && leafDuplicates.length === 0,
      JSON.stringify({ missingEngine, missingReference, duplicates: leafDuplicates, total: allLeaves.length }).slice(0, 340))
    check('the gnosis module declares no template, no storage, no address, no setting, no family, no dialogue and no dependency',
      Array.isArray(gnosisRow?.capabilities?.panes) && gnosisRow.capabilities.panes.length === 4
        && gnosisRow?.capabilities?.templates === undefined && gnosisRow?.capabilities?.storage === undefined
        && gnosisRow?.capabilities?.addresses === undefined && gnosisRow?.capabilities?.settings === undefined
        && gnosisRow?.capabilities?.families === undefined && gnosisRow?.capabilities?.dialogues === undefined
        && gnosisRow?.capabilities?.requires === undefined,
      JSON.stringify(gnosisRow?.capabilities ?? {}).slice(0, 300))
    check('the gnosis module declares the CLIENT half\'s own requests (the panes call its tools) and no `requires`',
      ((gnosisRow?.capabilities?.requests ?? []).map((entry) => entry.tool).sort().join(',')
        === ['gnosis_document_archive', 'gnosis_document_create', 'gnosis_document_delete', 'gnosis_document_list',
          'gnosis_document_publish', 'gnosis_document_unpublish', 'gnosis_query', 'gnosis_status', 'gnosis_wiki_create',
          'gnosis_wiki_list'].join(',')) && gnosisRow?.capabilities?.requires === undefined,
      JSON.stringify({ requests: (gnosisRow?.capabilities?.requests ?? []).map((entry) => entry.tool) }).slice(0, 340))
    // THE PANE IDS ARE THE MODULE'S OWN (D-47): a same-id declaration would be resolved by census order, the later declarer's
    // authoring would be `render-foreign` at every mutation, and the module would hold four dead handles. So the module's four
    // are prefixed and the app's four stay its own.
    const panesOf = (row) => (row?.capabilities?.panes ?? []).map((entry) => entry.paneId).sort()
    const gnosisPaneIds = panesOf(gnosisRow)
    const appPaneIds = panesOf(appRow)
    check('the gnosis module declares FOUR panes under its OWN pane ids (none of them the app\'s)',
      gnosisPaneIds.join(',') === 'pane-gnosis-engine-documents,pane-gnosis-engine-query,pane-gnosis-engine-status,pane-gnosis-engine-wikis'
        && gnosisPaneIds.every((paneId) => !appPaneIds.includes(paneId)),
      JSON.stringify({ module: gnosisPaneIds, app: appPaneIds.filter((paneId) => paneId.includes('gnosis')) }).slice(0, 320))
    const gnosisArtifact = join(ROOT, 'runtime', 'modules', 'astrographer-gnosis.json')
    check('the gnosis module is a deployed artifact the census names',
      existsSync(gnosisArtifact) && deployedArtifacts.includes('astrographer-gnosis') && deployedCensusNames.includes('astrographer-gnosis'),
      JSON.stringify({ artifact: existsSync(gnosisArtifact), deployed: deployedArtifacts.includes('astrographer-gnosis'), census: deployedCensusNames.includes('astrographer-gnosis') }))

    // ---- THE FOUR PANES: composed by the host, AUTHORED by the module ---------------------------------------------
    // The host composes the container/head/body slot of every declared pane; the module contributes the controls and paints
    // its own list container. The module's ids are its own (`gnosis-engine-*`); the app's four duplicates are RETIRED (U6a),
    // so the set exists ONCE and this block proves the sole owner authors it.
    const paneHtml = await waitFor('gnosis-engine-panes', (html) => /id="gnosis-engine-doc-title"/.test(html) && /id="gnosis-engine-wiki-name"/.test(html))
    const modulePaneIds = ['pane-gnosis-engine-query', 'pane-gnosis-engine-status', 'pane-gnosis-engine-documents', 'pane-gnosis-engine-wikis']
    check('the host composed a body slot for each of the module\'s four panes',
      modulePaneIds.every((paneId) => new RegExp(`id="body-slot-${paneId}"`).test(paneHtml)),
      modulePaneIds.map((paneId) => paneId + '=' + new RegExp(`id="body-slot-${paneId}"`).test(paneHtml)).join(' '))
    check('the module authored its four pane bodies (query input/submit, status refresh, the document and wiki controls)',
      ['gnosis-engine-query-input', 'gnosis-engine-query-submit', 'gnosis-engine-status-refresh', 'gnosis-engine-doc-title',
        'gnosis-engine-doc-create', 'gnosis-engine-doc-publish', 'gnosis-engine-doc-delete', 'gnosis-engine-wiki-name',
        'gnosis-engine-wiki-create', 'gnosis-engine-documents-refresh', 'gnosis-engine-wikis-refresh']
        .every((cssId) => new RegExp(`id="${cssId}"`).test(paneHtml)),
      paneHtml.slice(0, 200))
    check('the app\'s four DUPLICATE gnosis panes are RETIRED (U6a: the module owns all four, and the app declares none)',
      appPaneIds.filter((paneId) => paneId.indexOf('gnosis') >= 0).length === 0
        && ['gnosis-query-input', 'gnosis-query-submit', 'gnosis-status-refresh', 'gnosis-doc-title', 'gnosis-doc-create', 'gnosis-wiki-name']
          .every((cssId) => !new RegExp(`id="${cssId}"`).test(paneHtml))
        && ['pane-gnosis-query', 'pane-gnosis-status', 'pane-gnosis-documents', 'pane-gnosis-wikis'].every((paneId) => !new RegExp(`id="body-slot-${paneId}"`).test(paneHtml)),
      JSON.stringify({ appGnosisPanes: appPaneIds.filter((paneId) => paneId.indexOf('gnosis') >= 0), appControls: ['gnosis-query-input', 'gnosis-query-submit', 'gnosis-status-refresh', 'gnosis-doc-title', 'gnosis-doc-create', 'gnosis-wiki-name'].filter((cssId) => new RegExp(`id="${cssId}"`).test(paneHtml)) }).slice(0, 320))

    // ---- THE MODULE'S OWN EVENT REPAINTS ITS OWN PANE --------------------------------------------------------------
    // An AGENT-driven `gnosis_status` (no action dispatched) makes the main half emit `gnosis-status` quiet; the client half
    // hears it and authors the line itself. Then an action paint (`query: …`) is overwritten by the `gnosis-result` event of a
    // module query — the visible proof that the pane is driven by the module's events, not by its actions.
    const agentStatus = await gnosisCall('gnosis_status', {})
    const statusLine = /id="gnosis-engine-status-line"[^>]*>([^<]*)</.exec(await waitFor('gnosis-engine-status-event', (html) => /id="gnosis-engine-status-line"[^>]*>[^<]*(engine:|refused:)/.test(html)))?.[1]
    const statusEvents = await journalWith('module:astrographer-gnosis.gnosis-status', (row) => row.data?.report !== undefined, 6_000)
    check('the module\'s status pane repaints from module:astrographer-gnosis.gnosis-status (agent-driven, no action)',
      agentStatus?.status === 'answered' && typeof statusLine === 'string' && /(engine:|refused:)/.test(statusLine)
        && statusEvents.length > 0,
      JSON.stringify({ answer: agentStatus?.status ?? null, line: statusLine ?? null, events: statusEvents.length }).slice(0, 300))
    await tryDispatch('gnosis-engine-query-input', 'input', ['u5-engine-pane'])
    const queryActionPaint = await waitFor('gnosis-engine-query-action', (html) => /id="gnosis-engine-query-status"[^>]*>[^<]*u5-engine-pane/.test(html), 6_000)
    check('an ACTION paint stands in the module\'s query pane (the "query: …" intent)',
      /id="gnosis-engine-query-status"[^>]*>[^<]*u5-engine-pane/.test(queryActionPaint), queryActionPaint.slice(-260))
    const agentQuery = await gnosisCall('gnosis_query', { query: 'u5-engine-pane', topK: 3 })
    const queryEventPaint = await waitFor('gnosis-engine-query-event', (html) => {
      const line = /id="gnosis-engine-query-status"[^>]*>([^<]*)</.exec(html)?.[1] ?? ''
      return line !== '' && line.indexOf('query: u5-engine-pane') < 0 && /(refused:|engine:|result\(s\))/.test(line)
    }, 8_000)
    const eventLine = /id="gnosis-engine-query-status"[^>]*>([^<]*)</.exec(queryEventPaint)?.[1] ?? ''
    check('the module\'s result event REPAINTS the query pane over the action paint (its own event is the receiver)',
      (agentQuery?.status === 'refused' || agentQuery?.status === 'answered')
        && /(refused:|engine:|result\(s\))/.test(eventLine) && eventLine.indexOf('query: u5-engine-pane') < 0,
      JSON.stringify({ answer: agentQuery?.status ?? null, line: eventLine.slice(0, 120) }).slice(0, 260))

    // ---- **NO SECOND AUDIT WRITER** (U4's finding: the app's ring is the second writer and dies at U6) ------------------
    // The ONE audit record is `astrographer-retrieval`'s family. This module makes engine queries and writes NOTHING there.
    // The read names the TIER (`mem`, the declaration's own) because an unqualified read of a `mem` family answers
    // `realm-timeout` (D-52), and the count is taken from the READ RECORD, not from a ring this test cannot see.
    const auditBeforeGnosis = (await readAuditFamily()).length
    const quietQuery = await gnosisCall('gnosis_query', { query: 'u5-audit-quiet', topK: 3 })
    await sleep(600)
    const auditAfterGnosis = (await readAuditFamily()).length
    check('a module engine query writes NOTHING into the retrieval-audit family (read at tier:\'mem\'; the ONE record)',
      (quietQuery?.status === 'refused' || quietQuery?.status === 'answered')
        && auditBeforeGnosis > 0 && auditAfterGnosis === auditBeforeGnosis,
      JSON.stringify({ before: auditBeforeGnosis, after: auditAfterGnosis, query: quietQuery?.status ?? null }).slice(0, 260))
    const queryMadeRows = await journalWith('module:astrographer-gnosis.query-made', (row) => row.data?.query === 'u5-audit-quiet', 6_000)
    const queryMade = queryMadeRows[queryMadeRows.length - 1]
    check('the module reports its own query as query-made (quiet) instead of adding an audit record',
      queryMade?.data?.query === 'u5-audit-quiet' && typeof queryMade.data.outcome === 'string' && queryMade.data.audited !== true,
      JSON.stringify(queryMade?.data ?? null).slice(0, 260))

    // ---- THE MIRROR + SYNC MOVED WITH THE MODULE ----------------------------------------------------------------------
    const synced = await gnosisCall('gnosis_sync', {})
    check('the module\'s sync answers a settled mirror count (the in-memory mirror moved with it)',
      synced?.status === 'synced' && typeof synced.mirrored === 'number', JSON.stringify(synced).slice(0, 220))
    // **C1b (`SPEC-impact-cascade` §3) — THE SYNC NAMES THE CHUNK GRAPH IT BUILT.** The engine payload is the CHUNK GRAPH
    // now, so the sync's answer reports what it planned and what it wrote: `chunks` (one `Content` node per LIVE chunk),
    // `tombstoned` (retained ledger rows sent as `Content` nodes with `value:''`, a citation target that still resolves),
    // `skipped` (the `links[]` entries it refused to turn into a `Link` edge — `broken-link-skipped` for a target the corpus
    // does not have, `target-not-mirrored` for one the engine has not seen yet) and `sent` (how many documents it actually
    // WROTE — 0 for an unchanged corpus). The census is computed from the MIRROR's ledgers, so it answers with no engine
    // running: that is why `chunks` is non-zero below even though nothing can be written.
    check('the sync answer names the chunk graph it built (chunks, tombstoned, skipped, sent — a census of the mirror, not a claim about the engine)',
      synced?.status === 'synced'
        && typeof synced.chunks === 'number' && synced.chunks > 0
        && typeof synced.tombstoned === 'number' && synced.tombstoned >= 0
        && Array.isArray(synced.skipped)
        && synced.skipped.every((row) => row !== null && typeof row === 'object' && typeof row.documentId === 'string'
          && typeof row.target === 'string' && typeof row.reason === 'string'
          && (row.reason === 'broken-link-skipped' || row.reason === 'target-not-mirrored'))
        && typeof synced.sent === 'number' && synced.sent >= 0,
      JSON.stringify({ status: synced?.status ?? null, mirrored: synced?.mirrored ?? null, chunks: synced?.chunks ?? null, tombstoned: synced?.tombstoned ?? null, skipped: (synced?.skipped ?? []).slice(0, 3), sent: synced?.sent ?? null }).slice(0, 340))


    // ---- ADVERSARIAL ROWS (the read-only hunt, recorded as regressions) ---------------------------------------------
    const gnosisWikiNameless = await gnosisCall('gnosis_wiki_create', {})
    check('gnosis_wiki_create refuses a nameless wiki by name (wiki-malformed)', gnosisWikiNameless?.status === 'refused' && gnosisWikiNameless.reason === 'wiki-malformed', JSON.stringify(gnosisWikiNameless))
    const gnosisDocNoId = await gnosisCall('gnosis_document_get', {})
    check('gnosis_document_get refuses a missing documentId (document-unknown)', gnosisDocNoId?.status === 'refused' && gnosisDocNoId.reason === 'document-unknown', JSON.stringify(gnosisDocNoId))
    const gnosisTopK = await gnosisCall('gnosis_stream', { query: 'u5', topK: 99 })
    check('gnosis_stream refuses a malformed topK (topk-malformed)', gnosisTopK?.status === 'refused' && gnosisTopK.reason === 'topk-malformed', JSON.stringify(gnosisTopK))

    // ---- C2-lite (`SPEC-impact-cascade` §2): THE ENGINE'S GRAPH, READ BACK ------------------------------------------
    // Two READ-ONLY tools over the routes the bridge ALREADY forwards — `GET /wikis/:id/nodes` and `GET /wikis/:id/edges`
    // (the allowlist is a prefix match on `/wikis/`, `scripts/gnosis-bridge.mjs`). No route, no service, no pane, no write:
    // C1's chunked sync is verified by reading back what it wrote, so both answers are the ENGINE's own page object in this
    // module's camelCase (`gnosis_document_list` maps `document_id → id` the same way): `page_size → pageSize`,
    // `document_id → documentId`, `node_id → nodeId`, `fact_key → factKey`, `cross_wiki → crossWiki`,
    // `relation_type → relationType`.
    //
    // **THE ENGINE-DEPENDENT HALF IS SKIPPED HERE THE WAY THE MODULE'S OTHER ENGINE ROWS ARE.** `npm run verify` runs with no
    // bridge, so a row that needs a PAGE asserts either the page shape (the engine answered) or the honest refusal
    // (`reason:'engine-unavailable'`, the arm the graph view's cluster reply already uses), and never a throw or an
    // `unavailable` marker. The page shape's exact arms, the refusal NAMES with the engine's own messages, `includeValue`'s
    // two answers, the per-document node census and the page walk are pinned by `verify:gnosis`, the battery with the
    // engine READY.
    const PAGE_KEYS = ['status', 'items', 'total', 'page', 'pageSize', 'cursor', 'watermark']
    const graphPageOk = (answer, itemCheck) => answer?.status === 'answered'
      && PAGE_KEYS.every((key) => answer[key] !== undefined)
      && !('page_size' in answer) && Array.isArray(answer.items)
      && answer.pageSize <= 100 && answer.page >= 1
      && answer.items.every(itemCheck)
    const graphUnavailable = (answer) => answer?.status === 'refused' && answer.reason === 'engine-unavailable'
    const nodeItemOk = (item) => typeof item?.documentId === 'string' && typeof item?.nodeId === 'string'
      && typeof item?.kind === 'string' && Object.prototype.hasOwnProperty.call(item, 'factKey')
      && Object.prototype.hasOwnProperty.call(item, 'target') && !Object.prototype.hasOwnProperty.call(item, 'value')
    const edgeItemOk = (item) => Array.isArray(item?.source) && item.source.length === 2 && typeof item.source[0] === 'string'
      && typeof item.source[1] === 'string' && Array.isArray(item?.target) && item.target.length === 2
      && typeof item?.kind === 'string' && Object.prototype.hasOwnProperty.call(item, 'state')
      && typeof item?.crossWiki === 'boolean' && Object.prototype.hasOwnProperty.call(item, 'relationType')
    const graphNames = (await client.listTools()).tools.map((tool) => tool.name)
    check('the graph reads are public under the leaves the contract names (rag.gnosis_nodes, rag.gnosis_edges)',
      graphNames.includes('rag.gnosis_nodes') && graphNames.includes('rag.gnosis_edges')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_nodes' && entry.name === 'gnosis_nodes')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_edges' && entry.name === 'gnosis_edges'),
      JSON.stringify({ published: graphNames.filter((name) => /gnosis_(nodes|edges)/.test(name)), leaves: (gnosisRow?.capabilities?.publicTools ?? []).filter((entry) => entry.tool === 'gnosis_nodes' || entry.tool === 'gnosis_edges') }).slice(0, 320))
    const graphNodesDown = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer' })
    check('gnosis_nodes answers the engine\'s page shape (or the honest engine-unavailable refusal; the page is pinned by verify:gnosis)',
      graphPageOk(graphNodesDown, nodeItemOk) || graphUnavailable(graphNodesDown), JSON.stringify(graphNodesDown).slice(0, 300))
    const graphEdgesDown = await gnosisCall('gnosis_edges', { wikiId: 'astrographer' })
    check('gnosis_edges answers the engine\'s edge page with source/target as [doc,node] pairs (or the honest refusal)',
      graphPageOk(graphEdgesDown, edgeItemOk) || graphUnavailable(graphEdgesDown), JSON.stringify(graphEdgesDown).slice(0, 300))
    const graphNoWiki = await gnosisCall('gnosis_nodes', {})
    check('gnosis_nodes with no wikiId and a cold mirror refuses wiki-unknown (it never guesses a wiki)',
      graphNoWiki?.status === 'refused' && (graphNoWiki.reason === 'wiki-unknown' || graphNoWiki.reason === 'engine-unavailable'),
      JSON.stringify(graphNoWiki).slice(0, 240))
    // `includeValue` DEFAULTS FALSE and the member is OMITTED, never truncated: a 100-node page of chunk text is a
    // multi-hundred-KB answer. When the engine answers, the two calls differ in exactly that one member.
    const graphBodies = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer', pageSize: 100 })
    const graphValues = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer', pageSize: 100, includeValue: true })
    const includeValueOk = graphBodies?.status === 'answered' && graphValues?.status === 'answered'
      ? graphPageOk(graphBodies, nodeItemOk)
        && graphValues.items.length === graphBodies.items.length
        && graphValues.items.every((item) => Object.prototype.hasOwnProperty.call(item, 'value') && (item.value === null || typeof item.value === 'string'))
        && graphBodies.items.every((item) => !Object.prototype.hasOwnProperty.call(item, 'value'))
      : graphUnavailable(graphBodies) && graphUnavailable(graphValues)
    check('gnosis_nodes omits `value` by default and carries it only when includeValue asks (never truncated)',
      includeValueOk,
      JSON.stringify({ bare: graphBodies?.status ?? null, withValues: graphValues?.status ?? null, bareKeys: graphBodies?.items?.[0] ? Object.keys(graphBodies.items[0]).join(',') : null, valueKeys: graphValues?.items?.[0] ? Object.keys(graphValues.items[0]).join(',') : null }).slice(0, 300))
    // THE REFUSAL NAMES. `cursor-invalid` is decided in the MODULE (the engine would silently restart at page 1 for an
    // unplaceable token, which makes a page walk duplicate rows), so this row is engine-INDEPENDENT and red on its own.
    const graphCursor = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer', cursor: 'not-a-cursor' })
    const graphCursorEmpty = await gnosisCall('gnosis_edges', { wikiId: 'astrographer', cursor: '' })
    const graphCursorNumber = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer', cursor: 7 })
    check('a malformed cursor is refused by name (cursor-invalid) before any engine ask',
      graphCursor?.status === 'refused' && graphCursor.reason === 'cursor-invalid'
        && graphCursorEmpty?.status === 'refused' && graphCursorEmpty.reason === 'cursor-invalid'
        && graphCursorNumber?.status === 'refused' && graphCursorNumber.reason === 'cursor-invalid',
      JSON.stringify({ text: graphCursor?.reason ?? null, empty: graphCursorEmpty?.reason ?? null, numeric: graphCursorNumber?.reason ?? null }).slice(0, 240))
    // The BOUNDS names: the engine answers ONE `validation_error` for both ("page must be >= 1 and page_size must be in
    // 1..=100"), so the specific name is decided by inspecting the request. With no engine to ask, the honest arm is the
    // bridge's own refusal — never an answer and never a guessed name.
    const graphPageSizeZero = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer', pageSize: 0 })
    const graphPageSizeOver = await gnosisCall('gnosis_nodes', { wikiId: 'astrographer', pageSize: 101 })
    const graphPageZero = await gnosisCall('gnosis_edges', { wikiId: 'astrographer', page: 0 })
    const boundsNamed = (answer, name) => (answer?.status === 'refused' && answer.reason === name && typeof answer.message === 'string' && answer.message !== '') || graphUnavailable(answer)
    check('a bad pageSize refuses page-size-invalid, a bad page refuses page-invalid (engine-unavailable when it cannot be asked)',
      boundsNamed(graphPageSizeZero, 'page-size-invalid') && boundsNamed(graphPageSizeOver, 'page-size-invalid') && boundsNamed(graphPageZero, 'page-invalid'),
      JSON.stringify({ zero: graphPageSizeZero?.reason ?? null, over: graphPageSizeOver?.reason ?? null, page: graphPageZero?.reason ?? null }).slice(0, 240))
    // A GHOST WIKI is the engine's own 404 (`wiki_not_found`) mapped to this module's name.
    const graphGhostWiki = await gnosisCall('gnosis_edges', { wikiId: 'no-such-wiki-c2lite' })
    check('a ghost wikiId is refused by name (wiki-unknown) — or engine-unavailable when the engine cannot be asked',
      (graphGhostWiki?.status === 'refused' && graphGhostWiki.reason === 'wiki-unknown') || graphUnavailable(graphGhostWiki),
      JSON.stringify(graphGhostWiki).slice(0, 240))
    // THE PAGE WALK IS LOSSLESS: walk `page` from 1 until `items` is empty; the union must equal the single-page `total`,
    // with no duplicate key and every page honouring `pageSize <= 100`. `verify:gnosis` runs the same walk on a live store.
    const walkGraph = async (tool, keyOf) => {
      let single = null
      const keys = []
      for (let page = 1; page <= 60; page += 1) {
        const held = await gnosisCall(tool, { wikiId: 'astrographer', page, pageSize: 100 })
        if (held?.status !== 'answered') return { refusal: held?.reason ?? 'unavailable' }
        if (single === null) single = held
        if (!Array.isArray(held.items) || held.items.length === 0) break
        for (const item of held.items) keys.push(keyOf(item))
      }
      return { refusal: null, single, keys }
    }
    const nodeWalk = await walkGraph('gnosis_nodes', (item) => String(item.documentId) + '/' + String(item.nodeId))
    const edgeWalk = await walkGraph('gnosis_edges', (item) => JSON.stringify(item.source) + '->' + JSON.stringify(item.target) + ':' + String(item.kind))
    check('a page walk is lossless: the union of the pages equals the single-page total, no duplicate (engine-unavailable when the engine cannot be asked)',
      nodeWalk.refusal !== null && edgeWalk.refusal !== null
        ? nodeWalk.refusal === 'engine-unavailable' && edgeWalk.refusal === 'engine-unavailable'
        : nodeWalk.keys.length === nodeWalk.single.total && new Set(nodeWalk.keys).size === nodeWalk.keys.length
          && edgeWalk.keys.length === edgeWalk.single.total && edgeWalk.single.pageSize <= 100,
      JSON.stringify({ nodes: nodeWalk.refusal ?? { walked: nodeWalk.keys.length, total: nodeWalk.single.total }, edges: edgeWalk.refusal ?? { walked: edgeWalk.keys.length, total: edgeWalk.single.total } }).slice(0, 280))

    // ---- E1a (`engine-requests/ER-01-fact-read-surface.md`): THE FACT READS ------------------------------------------
    // ER-01 added `GET /wikis/:id/facts` (paged) and `GET /wikis/:id/facts/:fact_key` upstream; these two tools CONSUME them:
    // `gnosis_fact_list {wikiId?, documentId?, citedDocumentId?, citedNodeId?, page?, pageSize?}` and
    // `gnosis_fact_get {wikiId?, factKey}`. Both are READ-ONLY over the ONE `gnosis` service declaration (the bridge's
    // allowlist is a prefix match on `/wikis/`, so NO route, NO service method, NO pane, NO event and NO write is added).
    //
    // THE WIRE IS SNAKE_CASE and the answer is the ENGINE's page in this module's camelCase, exactly as the graph reads map
    // theirs: `fact_key → factKey`, `document_id → documentId`, `node_id → nodeId`, `updated_at → updatedAt`,
    // `page_size → pageSize`, and a citation is `{documentId, nodeId}`. THE `value` IS ALWAYS PRESENT — a fact's value IS its
    // point (unlike a node's chunk text, whose omission is what keeps a 100-row page under the 1 MB service bound).
    //
    // **THE ENGINE-DEPENDENT HALF IS SKIPPED HERE THE WAY THE MODULE'S OTHER ENGINE ROWS ARE** (`npm run verify` runs with no
    // bridge): an answer is either the page shape or the honest refusal — `engine-unavailable` (the service arm) or
    // **`engine-too-old`** (the route itself is absent: this battery's engine copy can be older than ER-01). `verify:gnosis`
    // pins the page against a READY engine, and the 404-route/404-object discrimination is proven there by a stub.
    // `filter-invalid` is decided in the MODULE (the engine's own `parse_fact_query` would answer the same 400, but a consumer
    // that never sends the malformed pair pays no round trip), so that row is engine-INDEPENDENT and red on its own.
    const FACT_PAGE_KEYS = ['status', 'items', 'total', 'page', 'pageSize', 'cursor', 'watermark']
    const factItemOk = (item) => typeof item?.factKey === 'string'
      && typeof item?.documentId === 'string' && typeof item?.nodeId === 'string'
      && typeof item?.value === 'string'
      && Array.isArray(item?.citations)
      && item.citations.every((citation) => typeof citation?.documentId === 'string' && typeof citation?.nodeId === 'string')
      && typeof item?.updatedAt === 'string'
      && (item.authorship === undefined || (typeof item.authorship?.source === 'string' && typeof item.authorship?.authority === 'string'))
    const factDown = (answer) => answer?.status === 'refused' && (answer.reason === 'engine-unavailable' || answer.reason === 'engine-too-old')
    const factPageOk = (answer) => answer?.status === 'answered'
      && FACT_PAGE_KEYS.every((key) => answer[key] !== undefined)
      && !('page_size' in answer) && !('fact_key' in answer) && Array.isArray(answer.items)
      && answer.pageSize <= 100 && answer.page >= 1 && answer.items.every(factItemOk)
    const factNames = (await client.listTools()).tools.map((tool) => tool.name)
    check('the fact reads are public under the module\'s own gnosis.* leaves (rag.gnosis_facts, rag.gnosis_fact)',
      factNames.includes('rag.gnosis_facts') && factNames.includes('rag.gnosis_fact')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_fact_list' && entry.name === 'gnosis_facts')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_fact_get' && entry.name === 'gnosis_fact'),
      JSON.stringify({ published: factNames.filter((name) => /gnosis_fact/.test(name)), leaves: (gnosisRow?.capabilities?.publicTools ?? []).filter((entry) => entry.tool === 'gnosis_fact_list' || entry.tool === 'gnosis_fact_get') }).slice(0, 320))
    const factListDown = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer' })
    check('gnosis_fact_list answers the engine\'s fact page in camelCase (or engine-unavailable/engine-too-old when there is no bridge)',
      factPageOk(factListDown) || factDown(factListDown), JSON.stringify(factListDown).slice(0, 320))
    const factHomeDown = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', documentId: 'home' })
    const factCitedDown = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', citedDocumentId: 'home' })
    const factChunkDown = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', citedDocumentId: 'home', citedNodeId: 'home/c1' })
    check('the home, reverse-document and reverse-chunk filters are forwarded and each answers a page (or the honest refusal)',
      [factHomeDown, factCitedDown, factChunkDown].every((answer) => factPageOk(answer) || factDown(answer)),
      JSON.stringify([factHomeDown, factCitedDown, factChunkDown].map((answer) => answer?.status === 'answered' ? 'answered' : String(answer?.reason))).slice(0, 260))
    // THE FOUR REFUSAL NAMES. `filter-invalid` is the module's own decision (a cited chunk without its document is not a
    // filter the engine can read: its `parse_fact_query` refuses the same pair as `validation_error`, and a consumer must not
    // have to learn that by round trip); `page-size-invalid`/`page-invalid`/`wiki-unknown` come from the ENGINE's own bodies
    // (ONE message for both bounds, "page must be >= 1 and page_size must be in 1..=100", named by inspecting the request).
    const factBadPair = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', citedNodeId: 'home/c1' })
    check('a citedNodeId without a citedDocumentId is refused by name (filter-invalid) before any engine ask',
      factBadPair?.status === 'refused' && factBadPair.reason === 'filter-invalid'
        && typeof factBadPair.message === 'string' && factBadPair.message !== '',
      JSON.stringify(factBadPair).slice(0, 240))
    const factBoundsNamed = (answer, name) => (answer?.status === 'refused' && answer.reason === name
      && typeof answer.message === 'string' && answer.message !== '') || factDown(answer)
    const factPageSizeZero = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', pageSize: 0 })
    const factPageSizeOver = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', pageSize: 101 })
    const factPageZero = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', page: 0 })
    check('a fact pageSize outside 1..=100 refuses page-size-invalid and a page below 1 refuses page-invalid (engine-unavailable/engine-too-old when it cannot be asked)',
      factBoundsNamed(factPageSizeZero, 'page-size-invalid') && factBoundsNamed(factPageSizeOver, 'page-size-invalid')
        && factBoundsNamed(factPageZero, 'page-invalid'),
      JSON.stringify({ zero: factPageSizeZero?.reason ?? null, over: factPageSizeOver?.reason ?? null, page: factPageZero?.reason ?? null }).slice(0, 240))
    const factGhostWiki = await gnosisCall('gnosis_fact_list', { wikiId: 'no-such-wiki-e1a' })
    check('a ghost wikiId on the fact read refuses name wiki-unknown (the engine\'s own wiki_not_found 404) — or the honest refusal',
      (factGhostWiki?.status === 'refused' && factGhostWiki.reason === 'wiki-unknown' && typeof factGhostWiki.message === 'string') || factDown(factGhostWiki),
      JSON.stringify(factGhostWiki).slice(0, 240))
    // A 404 WITHOUT a `{code}` body is a MISSING ROUTE, not a missing object: the engine carries `fact_not_found`, so an
    // `engine-too-old` name must never be produced for an engine that answered one.
    const factUnknownKey = await gnosisCall('gnosis_fact_get', { wikiId: 'astrographer', factKey: 'no-such-fact-e1a' })
    check('gnosis_fact_get for an unknown key refuses fact-unknown (the engine\'s own fact_not_found 404) — never engine-too-old',
      (factUnknownKey?.status === 'refused' && factUnknownKey.reason === 'fact-unknown' && typeof factUnknownKey.message === 'string') || factDown(factUnknownKey),
      JSON.stringify(factUnknownKey).slice(0, 240))
    // THE PAGE BOUND IS THE ENGINE'S RULE, AND 100 IS INSIDE IT: the largest legal page must not be refused by the module.
    const factPageFull = await gnosisCall('gnosis_fact_list', { wikiId: 'astrographer', pageSize: 100 })
    check('a fact page of 100 answers (pageSize <= 100 is the bound the contract pins)',
      (factPageFull?.status === 'answered' && factPageFull.pageSize === 100) || factDown(factPageFull),
      JSON.stringify(factPageFull).slice(0, 240))

    // ---- E1c (`engine-requests/ER-01-fact-read-surface.md`'s follow-up; ER-01W W1): THE FACT CREATE ------------------
    // The write E1a had to name as missing exists upstream: `POST /graph/facts` (payload method `createFact`) mints a
    // fact, folds its `:Change` row into the same commit, and answers the SAME E1 FactView both read routes serve. ONE tool
    // consumes it — `gnosis_fact_create {wikiId?, documentId, nodeId?, factKey, value, citations:[{documentId,nodeId}],
    // authorship?}` — answering `{status:'created', value:{factKey,documentId,nodeId,value,citations,updatedAt,
    // authorship?}, commitToken?}` (this module's camelCase, the same item shape the reads answer). **`nodeId` IS THE HOME
    // NODE AND IS FORWARDED NOW (ER2)**: ER-02's W1 made `createFact` accept it, so the create no longer discards it — an
    // omitted `nodeId` keeps the engine's derived `fact-<factKey>` default. The two LIFECYCLE writes are ER2's block below.
    //
    // No route and no service METHOD is added (the ONE `gnosis` declaration keeps its GET/POST pair); the BRIDGE gains the
    // single path `/graph/facts` beside its `/wikis/` prefix. No pane, no `requests` entry and **no event**: a fact write
    // moves no pane's list here (the four engine panes read documents/wikis, never facts).
    //
    // THE ENGINE-DEPENDENT HALF IS SKIPPED HERE THE WAY E1a's IS (this battery runs with no bridge): an answer is either the
    // created FactView or the honest refusal — `engine-unavailable` (the service arm) or `engine-too-old` (the route itself
    // is absent). `verify:gnosis` pins the create and the filters' SELECTION against a READY engine. The module's OWN
    // shape decisions below pay no round trip, so they are red on their own, engine or none.
    const factWriteNames = (await client.listTools()).tools.map((tool) => tool.name)
    check('the fact create is public under the module\'s own leaf (rag.gnosis_fact_create) beside its tool id',
      factWriteNames.includes('rag.gnosis_fact_create')
        && (gnosisRow?.capabilities?.tools ?? []).includes('gnosis_fact_create')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_fact_create' && entry.name === 'gnosis_fact_create'),
      JSON.stringify({ published: factWriteNames.filter((name) => /fact_create/.test(name)), declared: (gnosisRow?.capabilities?.tools ?? []).includes('gnosis_fact_create'), leaves: (gnosisRow?.capabilities?.publicTools ?? []).length }).slice(0, 300))
    const factCreateOk = (answer) => answer?.status === 'created' && factItemOk(answer.value)
      && !('fact_key' in (answer.value ?? {})) && !('document_id' in (answer.value ?? {}))
    const factCreateProbe = await gnosisCall('gnosis_fact_create', {
      wikiId: 'astrographer', documentId: 'home', factKey: 'e1c-probe',
      value: 'a fact answer names its own value', citations: [{ documentId: 'home', nodeId: 'home/c1' }],
    })
    check('gnosis_fact_create answers the engine\'s created FactView in camelCase (status:created, value:{factKey,documentId,nodeId,value,citations,updatedAt,authorship?}) — or the honest refusal',
      factCreateOk(factCreateProbe) || factDown(factCreateProbe),
      JSON.stringify({ status: factCreateProbe?.status ?? null, reason: factCreateProbe?.reason ?? null, keys: Object.keys(factCreateProbe?.value ?? factCreateProbe ?? {}).join(',') }).slice(0, 320))
    // A BLANK HOME IS NOT A FACT: the engine's list join needs the home document, so a create that names none is refused
    // here by name rather than earning a `document_not_found` for an empty string.
    const factBlankHome = await gnosisCall('gnosis_fact_create', {
      wikiId: 'astrographer', documentId: '  ', factKey: 'e1c-blank-home', value: 'v',
      citations: [{ documentId: 'home', nodeId: 'home/c1' }],
    })
    check('a fact create with no home documentId is refused by name (document-unknown) before any engine ask',
      factBlankHome?.status === 'refused' && factBlankHome.reason === 'document-unknown'
        && typeof factBlankHome.message === 'string' && factBlankHome.message !== '',
      JSON.stringify(factBlankHome).slice(0, 240))
    // A CITATION THE ENVELOPE CANNOT CARRY is the same class of refusal: the engine's decoder wants `{documentId,nodeId}`
    // strings, and a half pair would arrive as a 400 `invalid_envelope` — a shape a consumer must not learn by round trip.
    const factHalfCitation = await gnosisCall('gnosis_fact_create', {
      wikiId: 'astrographer', documentId: 'home', factKey: 'e1c-half-citation', value: 'v',
      citations: [{ documentId: 'home' }],
    })
    check('a fact create whose citation is not a {documentId,nodeId} pair is refused by name (filter-invalid) before any engine ask',
      factHalfCitation?.status === 'refused' && factHalfCitation.reason === 'filter-invalid'
        && typeof factHalfCitation.message === 'string' && factHalfCitation.message !== '',
      JSON.stringify(factHalfCitation).slice(0, 240))
    // THE A1 TOKEN SET IS CLOSED, and an off-table token is refused HERE rather than earning the engine's `invalid_envelope`
    // for a record the module would have had to invent.
    const factBadAuthorship = await gnosisCall('gnosis_fact_create', {
      wikiId: 'astrographer', documentId: 'home', factKey: 'e1c-bad-authorship', value: 'v',
      citations: [{ documentId: 'home', nodeId: 'home/c1' }], authorship: { source: 'Nobody', authority: 'Agent' },
    })
    check('a fact create with an off-table authorship token is refused by name (value-invalid) before any engine ask',
      factBadAuthorship?.status === 'refused' && factBadAuthorship.reason === 'value-invalid'
        && typeof factBadAuthorship.message === 'string' && factBadAuthorship.message !== '',
      JSON.stringify(factBadAuthorship).slice(0, 240))
    // ---- ER2 (`engine-requests/ER-02-fact-home-and-update.md`, CONSUMED): THE FACT LIFECYCLE --------------------------
    // ER-02 landed on the engine's `origin/main` **`ed6362b`** (PR #11): `POST /graph/facts/:fact_key/update`
    // (`payload.method='updateFact'`, `args={caller, wikiId, authorship, value, citations, precondition?}`) answers the E1
    // FactView with the `update_fact` row's `seq` as `commitToken`, a stale `precondition` is 409 `conflict` and writes
    // nothing; `POST /graph/facts/:fact_key/delete` (`args={caller, wikiId, precondition?}`) answers the **retired**
    // FactView and writes the `delete_fact` row (the closed `kind` set grew **20 → 21**); and `createFact` gained the
    // optional home node `nodeId` ("the home node must resolve in the home document"). Two tools consume the lifecycle, and
    // the create finally FORWARDS `nodeId` instead of discarding it.
    //
    // **THE ENGINE-DEPENDENT HALF IS SKIPPED HERE** (this battery runs with no bridge): a valid update/delete answers the
    // write or the honest refusal (`engine-unavailable`/`engine-too-old`). Everything below that is a MODULE decision — a
    // malformed key, a half citation pair, an off-table authorship, a non-decimal precondition — refuses by name with no
    // round trip, so those rows are red on their own, engine or none. `verify:gnosis` pins the live lifecycle: the re-point
    // that MOVES an impact from `c1` to `c2`, the stale precondition that writes nothing, the delete that retires the fact,
    // and `fact-home` demonstrably live.
    const factLifecycleNames = (await client.listTools()).tools.map((tool) => tool.name)
    check('the fact lifecycle is public under the module\'s own leaves (rag.gnosis_fact_update, rag.gnosis_fact_delete) beside the two tool ids',
      factLifecycleNames.includes('rag.gnosis_fact_update') && factLifecycleNames.includes('rag.gnosis_fact_delete')
        && (gnosisRow?.capabilities?.tools ?? []).includes('gnosis_fact_update')
        && (gnosisRow?.capabilities?.tools ?? []).includes('gnosis_fact_delete')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_fact_update' && entry.name === 'gnosis_fact_update')
        && (gnosisRow?.capabilities?.publicTools ?? []).some((entry) => entry.tool === 'gnosis_fact_delete' && entry.name === 'gnosis_fact_delete'),
      JSON.stringify({ published: factLifecycleNames.filter((name) => /fact_(update|delete)/.test(name)), tools: (gnosisRow?.capabilities?.tools ?? []).filter((tool) => /^gnosis_fact/.test(tool)) }).slice(0, 320))
    const factUpdateNoKey = await gnosisCall('gnosis_fact_update', { wikiId: 'astrographer', factKey: '   ', value: 'v', citations: [{ documentId: 'home', nodeId: 'home/c1' }] })
    check('a fact update with no factKey is refused by name (filter-invalid) before any engine ask — the key is the PATH and is never a body field',
      factUpdateNoKey?.status === 'refused' && factUpdateNoKey.reason === 'filter-invalid'
        && typeof factUpdateNoKey.message === 'string' && factUpdateNoKey.message !== '',
      JSON.stringify(factUpdateNoKey).slice(0, 240))
    const factUpdateHalfPair = await gnosisCall('gnosis_fact_update', { wikiId: 'astrographer', factKey: 'e1c-probe', value: 'v', citations: [{ documentId: 'home' }] })
    check('a fact update whose citation is not a {documentId,nodeId} pair is refused by name (filter-invalid) before any engine ask',
      factUpdateHalfPair?.status === 'refused' && factUpdateHalfPair.reason === 'filter-invalid'
        && typeof factUpdateHalfPair.message === 'string' && factUpdateHalfPair.message !== '',
      JSON.stringify(factUpdateHalfPair).slice(0, 240))
    const factUpdateNonStringValue = await gnosisCall('gnosis_fact_update', { wikiId: 'astrographer', factKey: 'e1c-probe', value: 7, citations: [{ documentId: 'home', nodeId: 'home/c1' }] })
    check('a fact update whose value is not a string is refused by name (value-invalid) — a number is not a fact value this module forwards',
      factUpdateNonStringValue?.status === 'refused' && factUpdateNonStringValue.reason === 'value-invalid'
        && typeof factUpdateNonStringValue.message === 'string' && factUpdateNonStringValue.message !== '',
      JSON.stringify(factUpdateNonStringValue).slice(0, 240))
    // THE PRECONDITION IS A DECIMAL COMMIT TOKEN, and a token outside that grammar can never match a stored `last_seq`: the
    // engine refuses it as `validation_error` ("precondition must be a decimal commit token") and this module refuses the
    // same shape by name, without the round trip.
    const factUpdateBadToken = await gnosisCall('gnosis_fact_update', { wikiId: 'astrographer', factKey: 'e1c-probe', value: 'v', citations: [{ documentId: 'home', nodeId: 'home/c1' }], precondition: 'not-a-token' })
    const factDeleteBadToken = await gnosisCall('gnosis_fact_delete', { wikiId: 'astrographer', factKey: 'e1c-probe', precondition: 'not-a-token' })
    check('a non-decimal precondition on update AND on delete is refused by name (value-invalid) — the token is the decimal commitToken the write answered',
      factUpdateBadToken?.status === 'refused' && factUpdateBadToken.reason === 'value-invalid'
        && factDeleteBadToken?.status === 'refused' && factDeleteBadToken.reason === 'value-invalid'
        && typeof factUpdateBadToken.message === 'string' && /decimal/i.test(factUpdateBadToken.message),
      JSON.stringify({ update: factUpdateBadToken, delete: factDeleteBadToken }).slice(0, 320))
    const factUpdateBadAuthorship = await gnosisCall('gnosis_fact_update', {
      wikiId: 'astrographer', factKey: 'e1c-probe', value: 'v', citations: [{ documentId: 'home', nodeId: 'home/c1' }],
      authorship: { source: 'Nobody', authority: 'Agent' },
    })
    check('a fact update with an off-table authorship token is refused by name (value-invalid) before any engine ask',
      factUpdateBadAuthorship?.status === 'refused' && factUpdateBadAuthorship.reason === 'value-invalid'
        && typeof factUpdateBadAuthorship.message === 'string' && factUpdateBadAuthorship.message !== '',
      JSON.stringify(factUpdateBadAuthorship).slice(0, 240))
    const factDeleteNoKey = await gnosisCall('gnosis_fact_delete', { wikiId: 'astrographer', factKey: '' })
    check('a fact delete with no factKey is refused by name (filter-invalid) before any engine ask (an empty key would address the LIST route\'s shape)',
      factDeleteNoKey?.status === 'refused' && factDeleteNoKey.reason === 'filter-invalid'
        && typeof factDeleteNoKey.message === 'string' && factDeleteNoKey.message !== '',
      JSON.stringify(factDeleteNoKey).slice(0, 240))
    // A WELL-FORMED UPDATE/DELETE IS ASKED, and with no bridge the answer is the honest refusal — never a local invention of
    // "unknown fact" (the engine owns that word: `fact_not_found`).
    const factUpdateDown = await gnosisCall('gnosis_fact_update', {
      wikiId: 'astrographer', factKey: 'e1c-probe', value: 'v', citations: [{ documentId: 'home', nodeId: 'home/c1' }],
    })
    const factDeleteDown = await gnosisCall('gnosis_fact_delete', { wikiId: 'astrographer', factKey: 'e1c-probe' })
    check('a well-formed fact update and delete are ASKED and answer engine-unavailable/engine-too-old when there is no bridge (never a locally invented fact-unknown)',
      factDown(factUpdateDown) && factDown(factDeleteDown),
      JSON.stringify({ update: factUpdateDown, delete: factDeleteDown }).slice(0, 320))
    // THE HOME NODE IS THE CREATE'S, AND IT IS FORWARDED NOW (W1): the engine's `nodeId` must resolve inside `documentId`,
    // so a present-but-empty one is refused HERE by name rather than earning the register's validation_error.
    const factBlankNode = await gnosisCall('gnosis_fact_create', {
      wikiId: 'astrographer', documentId: 'home', nodeId: '', factKey: 'e1c-blank-node', value: 'v',
      citations: [{ documentId: 'home', nodeId: 'home/c1' }],
    })
    check('a fact create whose nodeId is present but empty is refused by name (filter-invalid) before any engine ask',
      factBlankNode?.status === 'refused' && factBlankNode.reason === 'filter-invalid'
        && typeof factBlankNode.message === 'string' && factBlankNode.message !== '',
      JSON.stringify(factBlankNode).slice(0, 240))
    // ---- ONE OWNER (U6b): the engine's `engine_*` leaves AND the reference `gnosis.*` leaves are the same module's -------
    const u5Names = (await client.listTools()).tools.map((tool) => tool.name)
    check('the module\'s fifteen leaves answer under the app namespace (rag.engine_*) beside the REFERENCE gnosis leaves it now owns',
      ENGINE_LEAVES.every((leaf) => u5Names.includes(`rag.${leaf}`))
        && ['rag.gnosis', 'rag.gnosis_status', 'rag.gnosis_stream', 'rag.gnosis_documents', 'rag.gnosis_wikis'].every((name) => u5Names.includes(name)),
      u5Names.filter((name) => /gnosis|engine_/.test(name)).join(', ').slice(0, 340))
    const refGnosisStatus = await tryCall('rag.gnosis_status', {})
    const leafGnosisStatus = await tryCall('rag.engine_status', {})
    check('the reference leaf rag.gnosis_status settles and the module\'s engine_status leaf answers the same shape',
      refGnosisStatus?.status === 'answered' && refGnosisStatus.engine !== undefined
        && leafGnosisStatus?.status === 'answered' && leafGnosisStatus.engine !== undefined,
      JSON.stringify({ ref: refGnosisStatus?.status ?? null, leaf: leafGnosisStatus?.status ?? null }).slice(0, 240))

    // ---- U6b (SPEC-modular-split §1/U6): `astrographer-shell`, the deletion of `astrographer-app`, ONE owner per tool id ----
    // What this block proves, in order: the SHELL is the app's remainder and declares the app's shell seams only (three families,
    // the settings section, six panes, three templates, NO tool ids of its own); every deployed tool id is answered by EXACTLY
    // ONE module (the editors' shared `editor_set`/`editor_read` are the two-module pair the U1 design declares); the
    // reference's MCP parity surface still resolves, each leaf on the module that answers its tool; and the DISPLAY-STATE
    // decision is live — the shell writes `session.display` from what the STAGE reports, not from another module's DOM.
    const u6Census = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const u6Rows = Array.isArray(u6Census) ? u6Census : u6Census.modules ?? []
    const shellRow = u6Rows.find((row) => row.name === 'astrographer-shell')
    check('the shell module is loaded', shellRow !== undefined && shellRow.status?.loaded === true && shellRow.status?.refusal === undefined, JSON.stringify(shellRow?.status ?? shellRow ?? {}).slice(0, 240))
    check('the shell declares the THREE families the app declared (workspace module+agent, private, session)',
      (shellRow?.capabilities?.families ?? []).map((entry) => entry.root + ':' + (entry.authority ?? 'module')).sort().join(',') === 'private:module,session:module,workspace:module+agent',
      JSON.stringify(shellRow?.capabilities?.families ?? null))
    // **TWO PANES, NOT FIVE (U7b)**: the editor pane retired with the shell's document page (U7a) and the three
    // corpus-content panes retired to `astrographer-corpus` (U7b — one owner per pane body), so the shell declares the
    // search and settings panes only. The retired ids are required ABSENT, not merely omitted: a fifth pane standing here
    // again is the duplicate set returning.
    check('the shell declares the settings section and TWO panes (search, settings — its corpus/tree panes retired to the corpus module)',
      (shellRow?.capabilities?.settings ?? []).some((entry) => entry.id === 'search')
        && (shellRow?.capabilities?.panes ?? []).length === 2
        && ['pane-search', 'pane-settings'].every((id) => (shellRow?.capabilities?.panes ?? []).some((pane) => (pane.paneId ?? pane) === id))
        && !(shellRow?.capabilities?.panes ?? []).some((pane) => ['pane-editor', 'pane-doc-nav', 'pane-crosslinks', 'pane-history'].includes(pane.paneId ?? pane)),
      JSON.stringify({ settings: shellRow?.capabilities?.settings ?? null, panes: (shellRow?.capabilities?.panes ?? []).map((pane) => pane.paneId ?? pane) }).slice(0, 300))
    // **THE TAB DOOR STAYS, THE PAGE DOES NOT (U7a)**: a template is a tab ROW, not content, so the shell keeps its three
    // keys (the declared document row, the constrained runtime one and the search row) — but both document keys now name the
    // STAGE module's page (`stage-doc`): the shell authors no document page, so there is no second writer to hold content.
    check('the shell declares the three tab templates and both document keys target the STAGE module\'s page',
      (shellRow?.capabilities?.templates ?? []).map((tpl) => tpl.key).sort().join(',') === 'doc-current,document,search-current'
        && (shellRow?.capabilities?.templates ?? []).some((tpl) => tpl.key === 'document' && tpl.constraint !== undefined)
        && (shellRow?.capabilities?.templates ?? []).filter((tpl) => tpl.key === 'doc-current' || tpl.key === 'document').every((tpl) => tpl.target === 'stage-doc')
        && (shellRow?.capabilities?.templates ?? []).some((tpl) => tpl.key === 'search-current' && tpl.target === 'stage-search'),
      JSON.stringify((shellRow?.capabilities?.templates ?? []).map((tpl) => ({ key: tpl.key, target: tpl.target }))).slice(0, 300))
    check('the shell declares NO tool id, no public leaf, no request, no service, no storage, no address and no dialogue (one owner per id)',
      ['tools', 'publicTools', 'requests', 'services', 'storage', 'addresses', 'dialogues'].every((member) => (shellRow?.capabilities?.[member] ?? []).length === 0),
      JSON.stringify(Object.fromEntries(['tools', 'publicTools', 'requests', 'services', 'storage', 'addresses', 'dialogues'].map((member) => [member, (shellRow?.capabilities?.[member] ?? []).length]))))
    // **ONE OWNER PER TOOL ID**: the map is the CENSUS's own declaration set (D-443), and the only id two modules may both
    // declare is the editors' shared API name (the U1 design: two modules, one tool name, each its own handler + leaf).
    const toolOwners = new Map()
    for (const censusRow of u6Rows) for (const toolId of censusRow.capabilities?.tools ?? []) {
      const held = toolOwners.get(toolId) ?? []
      held.push(censusRow.name)
      toolOwners.set(toolId, held)
    }
    const multiOwned = [...toolOwners.entries()].filter(([, owners]) => owners.length > 1).map(([toolId, owners]) => toolId + '<-' + owners.sort().join('+')).sort()
    const editorPair = multiOwned.filter((entry) => /^(editor_set|editor_read)<-/.test(entry))
    check('every deployed tool id is answered by EXACTLY ONE module (the editors\' shared pair excepted)',
      multiOwned.length === editorPair.length && editorPair.length === 2,
      multiOwned.join(', ').slice(0, 300))
    check('every corpus/retrieval/gnosis/template id the app used to answer is answered by its OWNING module',
      ['rag_list_documents', 'rag_query', 'rag_stream', 'get_query_audit_log', 'gnosis_status', 'gnosis_query', 'template_get'].every((toolId) => {
        const owners = toolOwners.get(toolId) ?? []
        return owners.length === 1 && owners[0] !== 'astrographer-shell' && owners[0] !== 'astrographer-app'
      }),
      JSON.stringify(Object.fromEntries(['rag_list_documents', 'rag_query', 'rag_stream', 'get_query_audit_log', 'gnosis_status', 'gnosis_query', 'template_get'].map((toolId) => [toolId, toolOwners.get(toolId) ?? null]))).slice(0, 300))
    // THE REFERENCE LEAVES: each one is a public name on the module that answers its tool — the parity pin above proves the 37
    // reference names resolve; this proves WHERE they resolve from (the deletion re-pointed them, it did not drop them).
    const leafOwners = new Map()
    for (const censusRow of u6Rows) for (const mapping of censusRow.capabilities?.publicTools ?? []) {
      const held = leafOwners.get('rag.' + mapping.name) ?? []
      held.push(censusRow.name)
      leafOwners.set('rag.' + mapping.name, held)
    }
    const referenceLeaves = ['rag.query', 'rag.stream', 'rag.audit', 'rag.search', 'rag.list_documents', 'rag.create', 'rag.stats', 'rag.journal', 'rag.gnosis', 'rag.gnosis_status', 'rag.gnosis_documents', 'rag.template_get']
    check('the reference leaves are owned by the modules that answer them (no leaf is left owned by the deleted app)',
      referenceLeaves.every((leaf) => {
        const owners = leafOwners.get(leaf) ?? []
        return owners.length === 1 && owners[0] !== 'astrographer-app'
      }),
      JSON.stringify(Object.fromEntries(referenceLeaves.map((leaf) => [leaf, leafOwners.get(leaf) ?? null]))).slice(0, 320))
    // **THE DISPLAY-STATE DECISION, MEASURED** (the review's U6 flag): the session record holds the STAGE's display state and the
    // shell is its ONE writer — what it writes is what the STAGE REPORTED on its handoff (`stage-handoff.caret`), never a read
    // of another module's DOM. A stage paint with a caret lands in the shell's session record.
    const caretDoc = 'u6b-display'
    const caretPaint = await tryCall('module:provident-stage.stage_accept', { documentId: caretDoc, text: 'a caret the stage reported', caret: 7 })
    let sessionDisplay = null
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const held = textOf(await client.callTool({ name: 'provident.data.read', arguments: { path: ['session'], tier: 'file' } }))
      const record = held?.value ?? held?.node ?? held
      const display = record?.display
      const entry = display !== null && display !== undefined && typeof display === 'object' ? display[caretDoc] : null
      const caret = entry !== null && entry !== undefined && typeof entry === 'object' ? (entry.caret && typeof entry.caret === 'object' ? entry.caret.value : entry.caret) : null
      if (caret === 7) { sessionDisplay = { display, caret }; break }
      sessionDisplay = { display, caret }
      await sleep(200)
    }
    check('the shell writes session.display from the caret the STAGE reported (no DOM read across modules)',
      caretPaint?.status === 'accepted' && sessionDisplay?.caret === 7,
      JSON.stringify({ paint: caretPaint?.status ?? null, caret: sessionDisplay?.caret ?? null, keys: sessionDisplay?.display && typeof sessionDisplay.display === 'object' ? Object.keys(sessionDisplay.display).slice(0, 4) : null }).slice(0, 240))

    // ---- GV: `provident-graph-view` — the corpus as a NODE/RELATIONSHIP GRAPH, on a page it owns -------------------
    // What this block proves, in order: the DECLARATION (panes-less, ONE template with its OWN target, five `graph_*`
    // tools and leaves, and NO data of any kind — storage/families/addresses/settings/services/requests/requires); the PAGE
    // it owns (authored at boot, HIDDEN while another row is active, SHOWN by the host's page-display drive when its tab is
    // focused — never by a display write from the module); the LAYOUT (one authored node per document, one per link, grid
    // positions derived deterministically — the same two paints agree); the SURFACE (title, status, the HUD overlay, canvas
    // and the canvas transform, every element a `list_targets` row — no hand-written DOM; the six redundant toolbar buttons
    // and their row are GONE, G2); the ZOOM/PAN semantics (1.25 step, the
    // [0.25, 3] clamp, the ±4000 px pan clamp, reset's neutral state) READ BACK FROM THE RENDERED HTML, because the tool's
    // answer and the operator's click route through ONE function and must agree; `graph_show`'s GENERIC feed (any graph, and
    // the isolated-node row that only a fixture can prove); the BOUNDED agent read (a 210-node feed answers 120 and
    // `truncated`, and the rendered payload stays under the working bound); and the EVENT-first intake (`corpus-changed`
    // re-derives the graph — a corpus rename moves a node's label with no graph call at all).
    //
    // **THE CAPS, STATED** (`GVCAP`): the module paints and answers at most 120 nodes and 240 edges from ONE feed. The
    // contract's example is 200; 120 is the measured choice, because every painted element also mints an SSR style rule and
    // the agent read's 1 MB guard is spent by that never-purged buffer (D-54) — 210 painted nodes + 210 rules would cost
    // ~1/4 of the suite's remaining budget for a surface no operator can read. The status line and `graph_read.counts` name
    // the FULL size, so a truncated feed is never silent.
    const GVCAP = 120
    const gvCall = async (tool, args) => tryCall(`module:provident-graph-view.${tool}`, args)
    const gvCensus = textOf(await client.callTool({ name: 'module.list', arguments: {} }))
    const gvRows = Array.isArray(gvCensus) ? gvCensus : gvCensus.modules ?? []
    const gvRow = gvRows.find((row) => row.name === 'provident-graph-view')
    check('the graph view module is loaded', gvRow !== undefined && gvRow.status?.loaded === true && gvRow.status?.refusal === undefined, JSON.stringify(gvRow?.status ?? gvRow ?? {}).slice(0, 240))
    check('the graph view declares panes: [] and ONE template (graph-view → stage-graph)',
      gvRow !== undefined && Array.isArray(gvRow.capabilities?.panes) && gvRow.capabilities.panes.length === 0
        && (gvRow?.capabilities?.templates ?? []).length === 1
        && (gvRow?.capabilities?.templates ?? [])[0]?.key === 'graph-view'
        && (gvRow?.capabilities?.templates ?? [])[0]?.target === 'stage-graph'
        && (gvRow?.capabilities?.templates ?? [])[0]?.stage === 'graph-page'
        && (gvRow?.capabilities?.templates ?? [])[0]?.label === 'Graph',
      JSON.stringify({ panes: gvRow?.capabilities?.panes ?? null, templates: gvRow?.capabilities?.templates ?? null }).slice(0, 300))
    const gvTools = (gvRow?.capabilities?.tools ?? []).slice().sort().join(',')
    check('the graph view declares its five graph_* tools', gvTools === 'graph_pan,graph_read,graph_reset,graph_show,graph_zoom', gvTools)
    const gvNames = (await client.listTools()).tools.map((tool) => tool.name)
    const gvLeaves = ['rag.graph_show', 'rag.graph_zoom', 'rag.graph_pan', 'rag.graph_reset', 'rag.graph_read']
    check('the graph view publishes its five graph_* leaves', gvLeaves.every((name) => gvNames.includes(name)), gvNames.filter((name) => name.startsWith('rag.graph')).join(', '))
    const gvArtifact = join(ROOT, 'runtime', 'modules', 'provident-graph-view.json')
    const gvManifest = existsSync(gvArtifact) ? JSON.parse(readFileSync(gvArtifact, 'utf8')) : {}
    check('the graph view is a deployed artifact the census names',
      existsSync(gvArtifact) && deployedArtifacts.includes('provident-graph-view') && deployedCensusNames.includes('provident-graph-view'),
      JSON.stringify({ artifact: existsSync(gvArtifact), deployed: deployedArtifacts.includes('provident-graph-view'), census: deployedCensusNames.includes('provident-graph-view') }))
    const gvOwned = ['storage', 'families', 'addresses', 'settings', 'services', 'dialogues', 'requests']
    check('the graph view owns no data (no storage, family, address, settings, service, dialogue or request) and declares no dependency',
      gvOwned.every((member) => (gvManifest.capabilities?.[member] ?? []).length === 0) && gvManifest.requires === undefined,
      JSON.stringify({ requires: gvManifest.requires ?? null, counts: Object.fromEntries(gvOwned.map((member) => [member, (gvManifest.capabilities?.[member] ?? []).length])) }).slice(0, 300))

    // THE PAGE IS AUTHORED AT BOOT AND HIDDEN: the module paints itself (a render intent), and the HOST's page-display drive
    // owns which page shows — so the graph page stands authored while another row is active, with `display: none`.
    const gvBoot = (await view()).renderedHtml
    check('the graph page is authored at boot and hidden while another tab is active',
      gvBoot.includes('id="stage-graph"') && displayed(gvBoot, 'stage-graph', 'none') && gvBoot.includes('id="graph-canvas"'),
      `${tag(gvBoot, 'stage-graph').slice(0, 160)} canvas=${gvBoot.includes('id="graph-canvas"')}`)

    // `graph_show` is the AGENT's door to the page: it focuses the module's OWN declared row (the tab door is the mint
    // authority for a declared template), and the host's drive shows the page.
    const gvShow = await gvCall('graph_show', {})
    check('graph_show focuses the graph page', gvShow.status === 'shown' || gvShow.status === 'requested', JSON.stringify(gvShow).slice(0, 240))
    const gvPage = await waitFor('graph-page', (html) => displayed(html, 'stage-graph', 'block') && /id="graph-title"[^>]*>/.test(html), 10_000)
    check('the graph page is shown by the host\'s page-display drive when its tab is focused',
      displayed(gvPage, 'stage-graph', 'block'), tag(gvPage, 'stage-graph').slice(0, 200))
    const gvTabTag = /<[^>]*target="stage-graph"[^>]*>/.exec(gvPage)
    check('the graph tab row is active', gvTabTag !== null && gvTabTag[0].includes('active="true"'), gvTabTag === null ? 'no row' : gvTabTag[0])

    // THE SURFACE: title, status line, the HUD overlay and the canvas (which carries the transform).
    //
    // **THE BUTTONS ARE GONE AND THE SLIDER MOVED INSIDE** (G2): the six gesture-redundant toolbar buttons (`graph-zoom-in`,
    // `graph-zoom-out`, `graph-pan-left|right|up|down`) and the `graph-controls` row that held them are RETIRED — wheel,
    // shift+wheel, the arrows, `+`/`-`, ctrl/meta+wheel, a background drag and the slider already spell every one of those
    // gestures, and the row cost a layout line on every paint. `graph-reset` survives inside the new authored `graph-hud`
    // OVERLAY (a sibling of the canvas inside `graph-viewport`, so the canvas transform never moves it), beside the zoom
    // bar it now shares its row with. The tool door is unchanged: `graph_zoom`/`graph_pan`/`graph_reset` answer exactly what
    // the gestures produce.
    const gvCanvasTag = (html) => tag(html, 'graph-canvas')
    const gvStatusText = (html) => (/id="graph-status"[^>]*>([^<]*)/.exec(html) ?? [])[1] ?? ''
    const gvDropped = ['graph-zoom-in', 'graph-zoom-out', 'graph-pan-left', 'graph-pan-right', 'graph-pan-up', 'graph-pan-down']
    const gvHudIds = ['graph-hud', 'graph-zoom-bar', 'graph-zoom-thumb', 'graph-reset']
    check('the graph page authors its title, status line, the HUD overlay and the canvas',
      /id="graph-title"[^>]*>\s*Document graph\s*</.test(gvPage)
        && /id="graph-status"[^>]*>/.test(gvPage)
        && gvHudIds.every((id) => gvPage.includes(`id="${id}"`))
        && /transform:\s*translate\(\s*0px,\s*0px\s*\)\s*scale\(\s*1\s*\)/.test(gvCanvasTag(gvPage)),
      `${gvStatusText(gvPage)} | ${gvCanvasTag(gvPage).slice(0, 200)}`)
    // **NO CONTROLS ROW, AND NO ORPHAN ID**: an id that no longer stands is authored NOWHERE (not hidden, not empty) — the
    // row and the six buttons are absent from the serialization outright.
    check('the page authors no controls row and none of the six dropped buttons',
      !gvPage.includes('id="graph-controls"') && gvDropped.every((id) => !gvPage.includes(`id="${id}"`)),
      JSON.stringify({ row: gvPage.includes('id="graph-controls"'), authored: gvDropped.filter((id) => gvPage.includes(`id="${id}"`)) }).slice(0, 240))
    // **CONTAINMENT, READ FROM THE AUTHORED HTML** (not from string order or a guessed offset): a tag walk keeps the open-
    // element path, so "inside the HUD, not inside the canvas" is a measured fact of the serialization. The canvas-in-
    // viewport half holds today (the control for the walker); the HUD halves are what the overlay move adds.
    const gvAncestry = (html, wanted) => {
      const stack = []
      const voidTags = new Set(['input', 'br', 'hr', 'img', 'meta', 'link'])
      const pattern = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g
      let match
      while ((match = pattern.exec(html)) !== null) {
        const closing = match[1] === '/'
        const name = match[2].toLowerCase()
        const attrs = match[3] ?? ''
        if (closing) {
          for (let index = stack.length - 1; index >= 0; index -= 1) {
            if (stack[index].name === name) { stack.length = index; break }
          }
          continue
        }
        const held = /\sid="([^"]*)"/.exec(attrs)
        const id = held === null ? '' : held[1]
        if (id === wanted) return stack.map((row) => row.id).concat([id])
        if (voidTags.has(name) !== true && /\/$/.test(attrs) !== true) stack.push({ name, id })
      }
      return null
    }
    const gvPath = (id) => gvAncestry(gvPage, id)
    const gvHeld = (id) => gvPath(id) ?? []
    check('the graph HUD is an authored overlay INSIDE the viewport and NOT inside the canvas',
      gvHeld('graph-viewport').length > 0
        && gvHeld('graph-canvas').includes('graph-viewport') && !gvHeld('graph-canvas').includes('graph-hud')
        && gvHeld('graph-hud').includes('graph-viewport') && !gvHeld('graph-hud').includes('graph-canvas')
        && gvHeld('graph-zoom-bar').includes('graph-hud') && gvHeld('graph-zoom-thumb').includes('graph-hud')
        && gvHeld('graph-reset').includes('graph-hud'),
      JSON.stringify({ viewport: gvPath('graph-viewport'), canvas: gvPath('graph-canvas'), hud: gvPath('graph-hud'), bar: gvPath('graph-zoom-bar'), thumb: gvPath('graph-zoom-thumb'), reset: gvPath('graph-reset') }).slice(0, 460))
    // **THE RULES LIVE IN THE MODULE SHEET** (the declaration, read from the deployed artifact): the HUD is positioned by a
    // composed rule and takes the pointer, the viewport is the positioning box, and the bar carries its body there too — so
    // the elements pay no repeated inline body on every paint (the read budget, D-54).
    const gvSheet = (gvManifest.capabilities?.styles ?? []).map((sheet) => String(sheet?.text ?? '')).join('\n')
    const gvSheetRule = (selector) => (new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{([^}]*)\\}').exec(gvSheet) ?? [])[1] ?? ''
    check('the HUD, viewport and bar carry their rules in the module SHEET (no per-element body)',
      /position:\s*absolute/.test(gvSheetRule('.graph-hud')) && /pointer-events:\s*auto/.test(gvSheetRule('.graph-hud'))
        && /position:\s*relative/.test(gvSheetRule('.graph-viewport'))
        && /position:\s*relative/.test(gvSheetRule('.graph-zoom-bar'))
        && !/\sstyle="/.test(tag(gvPage, 'graph-hud')) && !/\sstyle="/.test(tag(gvPage, 'graph-reset'))
        && !/\sstyle="/.test(tag(gvPage, 'graph-zoom-bar'))
        && /class="[^"]*graph-viewport/.test(tag(gvPage, 'graph-viewport'))
        && !/position:\s*relative/.test(tag(gvPage, 'graph-viewport')),
      JSON.stringify({ hud: gvSheetRule('.graph-hud'), viewport: gvSheetRule('.graph-viewport'), bar: gvSheetRule('.graph-zoom-bar'), tags: { hud: tag(gvPage, 'graph-hud').slice(0, 160), viewport: tag(gvPage, 'graph-viewport').slice(0, 200) } }).slice(0, 520))

    // THE DATA INTAKE IS THE CORPUS EVENT: the expected counts are derived from the corpus TOOL at this moment (the suite
    // creates and deletes documents), and only links that resolve to a standing document are edges (a dangling link has no
    // position — `graph_read.dangling` names the drop).
    const gvCorpus = textOf(await client.callTool({ name: 'module:astrographer-corpus.rag_list_documents', arguments: {} }))
    const gvDocs = gvCorpus.documents ?? []
    const gvDocIds = new Set(gvDocs.map((doc) => doc.id))
    const gvEdgeCount = gvDocs.reduce((sum, doc) => sum + (doc.links ?? []).filter((link) => gvDocIds.has(link)).length, 0)
    check('the corpus feed authors one node per document', gvDocs.length > 0 && gvDocs.every((doc) => gvPage.includes(`id="graph-node-${doc.id}"`)),
      `${gvDocs.length} document(s): ${gvDocs.map((doc) => doc.id).join(', ')}`)
    const gvEdgeIds = [...gvPage.matchAll(/id="graph-edge-(\d+)"/g)].map((match) => Number(match[1])).sort((a, b) => a - b)
    check('the corpus feed authors one edge per link (directed, only resolved targets)',
      gvEdgeCount > 0 && gvEdgeIds.length === gvEdgeCount && gvEdgeIds.every((value, index) => value === index),
      JSON.stringify({ painted: gvEdgeIds.length, expected: gvEdgeCount, documents: gvDocs.length }).slice(0, 240))
    const gvNodeText = (html, id) => (new RegExp(`<[^>]*id="graph-node-${id}"[^>]*>([^<]*)<`).exec(html) ?? [])[1] ?? ''
    // THE LABEL IS THE TITLE, and the rendered html ESCAPES it (the serialization's business, not the module's): the
    // comparison decodes the five entities the serializer emits before it compares.
    const gvPlain = (text) => String(text).split('&lt;').join('<').split('&gt;').join('>').split('&quot;').join('"').split('&#39;').join(String.fromCharCode(39)).split('&amp;').join('&').trim()
    const gvLabelled = gvDocs.filter((doc) => gvPlain(gvNodeText(gvPage, doc.id)) === String(doc.title).trim())
    check('every node is labelled with its document title', gvLabelled.length === gvDocs.length, gvDocs.map((doc) => doc.id + '=' + gvNodeText(gvPage, doc.id)).join(' | ').slice(0, 280))
    const gvStatus = gvStatusText(gvPage)
    check('the status line names the node and edge counts and the zoom/pan state',
      new RegExp(`${gvDocs.length} nodes`).test(gvStatus) && new RegExp(`${gvEdgeCount} edges`).test(gvStatus) && /zoom\s*100%/.test(gvStatus) && /pan\s*0,0/.test(gvStatus),
      gvStatus.slice(0, 200))

    const gvSizeOf = async (label) => {
      const held = textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
      const bytes = JSON.stringify(held).length
      console.log(`[verify] graph payload ${label}: renderedHtml=${typeof held.renderedHtml === 'string' ? held.renderedHtml.length : -1} ssrHtml=${typeof held.ssrHtml === 'string' ? held.ssrHtml.length : -1} payload=${bytes} truncated=${String(held.truncated ?? false)}`)
      return bytes
    }
    await gvSizeOf('after the corpus feed')

    // THE LAYOUT (deterministic): the seed corpus is ONE connected component whose lowest id is `architecture`, so the BFS
    // levels are architecture 0, {home, storage} 1, {workflow, search} 2 at the 180×90 grid step, and the nodes are 150×56.
    const gvPos = (html, id) => {
      const open = tag(html, `graph-node-${id}`)
      const left = /left:\s*(-?\d+(?:\.\d+)?)px/.exec(open)
      const top = /top:\s*(-?\d+(?:\.\d+)?)px/.exec(open)
      return left === null || top === null ? null : { left: Number(left[1]), top: Number(top[1]) }
    }
    const gvPositions = (html, ids) => Object.fromEntries((ids ?? gvDocs.map((doc) => doc.id)).map((id) => [id, gvPos(html, id)]))
    const gvFirst = gvPositions(gvPage)
    check('the layout is the declared grid: 180×90 cells, the component\'s lowest id at level 0, BFS levels along x',
      gvFirst['architecture']?.left === 0 && gvFirst['architecture']?.top === 0
        && gvFirst['home']?.left === 180 && gvFirst['storage']?.left === 180
        && gvFirst['workflow']?.left === 360 && gvFirst['search']?.left === 360
        && gvFirst['home']?.top === 0 && gvFirst['storage']?.top === 90,
      JSON.stringify(gvFirst).slice(0, 300))
    const gvSized = /id="graph-node-architecture"[^>]*style="[^"]*width:\s*150px[^"]*height:\s*56px/.test(gvPage)
    check('every node is the declared 150×56 px', gvSized, tag(gvPage, 'graph-node-architecture').slice(0, 240))
    const gvRepaint = await gvCall('graph_show', {})
    const gvPage2 = await waitFor('graph-page-2', (html) => displayed(html, 'stage-graph', 'block') && /id="graph-canvas"/.test(html), 8_000)
    const gvSecond = gvPositions(gvPage2)
    check('the layout is deterministic across two paints (no randomness)',
      gvRepaint.status === 'shown' || gvRepaint.status === 'requested'
        ? Object.keys(gvFirst).every((id) => gvFirst[id] !== null && gvSecond[id] !== null && gvFirst[id].left === gvSecond[id].left && gvFirst[id].top === gvSecond[id].top)
        : false,
      JSON.stringify({ first: gvFirst, second: gvSecond }).slice(0, 300))

    // THE ZOOM/PAN SEMANTICS: the tool's answer and the canvas transform are READ TOGETHER, because the operator's click and
    // the agent's call route through the same function — if either disagreed, one of these rows would name it.
    const gvZoomIn = await gvCall('graph_zoom', { direction: 'in' })
    const gvZoomHtml = await waitFor('graph-zoom-in', (html) => /transform:\s*translate\(\s*0px,\s*0px\s*\)\s*scale\(\s*1\.25\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('graph_zoom steps in by 1.25 and answers the state',
      gvZoomIn.status === 'applied' && gvZoomIn.zoom === 1.25 && gvZoomIn.x === 0 && gvZoomIn.y === 0,
      JSON.stringify(gvZoomIn).slice(0, 200))
    check('the canvas transform follows the zoom (rendered html)', /scale\(\s*1\.25\s*\)/.test(gvCanvasTag(gvZoomHtml)), gvCanvasTag(gvZoomHtml).slice(0, 240))
    const gvZoomOut = await gvCall('graph_zoom', { direction: 'out' })
    const gvZoomOutHtml = await waitFor('graph-zoom-out', (html) => /transform:\s*translate\(\s*0px,\s*0px\s*\)\s*scale\(\s*1\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('graph_zoom steps out by the same 1.25 step and the transform follows',
      gvZoomOut.zoom === 1 && /scale\(\s*1\s*\)/.test(gvCanvasTag(gvZoomOutHtml)), JSON.stringify({ answer: gvZoomOut.zoom, canvas: gvCanvasTag(gvZoomOutHtml).slice(0, 120) }))
    const gvMax = await gvCall('graph_zoom', { zoom: 99 })
    const gvMaxHtml = await waitFor('graph-zoom-max', (html) => /scale\(\s*3\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('the zoom clamps at 3 (answer and canvas)', gvMax.zoom === 3 && /scale\(\s*3\s*\)/.test(gvCanvasTag(gvMaxHtml)), JSON.stringify(gvMax).slice(0, 160))
    const gvMin = await gvCall('graph_zoom', { zoom: 0.01 })
    const gvMinHtml = await waitFor('graph-zoom-min', (html) => /scale\(\s*0\.25\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('the zoom clamps at 0.25 (answer and canvas)', gvMin.zoom === 0.25 && /scale\(\s*0\.25\s*\)/.test(gvCanvasTag(gvMinHtml)), JSON.stringify(gvMin).slice(0, 160))
    const gvReset = await gvCall('graph_reset', {})
    const gvResetHtml = await waitFor('graph-reset', (html) => /transform:\s*translate\(\s*0px,\s*0px\s*\)\s*scale\(\s*1\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('graph_reset answers the neutral state and the canvas returns to it',
      gvReset.zoom === 1 && gvReset.x === 0 && gvReset.y === 0 && /scale\(\s*1\s*\)/.test(gvCanvasTag(gvResetHtml)),
      JSON.stringify(gvReset).slice(0, 200))
    const gvPan = await gvCall('graph_pan', { dx: 120, dy: -40 })
    const gvPanHtml = await waitFor('graph-pan', (html) => /translate\(\s*120px,\s*-40px\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('graph_pan adds the offsets and the canvas transform follows',
      gvPan.status === 'applied' && gvPan.x === 120 && gvPan.y === -40 && /translate\(\s*120px,\s*-40px\s*\)/.test(gvCanvasTag(gvPanHtml)),
      JSON.stringify({ answer: gvPan, canvas: gvCanvasTag(gvPanHtml).slice(0, 140) }).slice(0, 260))
    const gvPanAbs = await gvCall('graph_pan', { x: -320, y: 64 })
    check('graph_pan accepts an ABSOLUTE offset (a drag paints with the absolute position)', gvPanAbs.x === -320 && gvPanAbs.y === 64, JSON.stringify(gvPanAbs).slice(0, 200))
    const gvPanClamp = await gvCall('graph_pan', { x: 9000, y: -9000 })
    check('the pan clamps at ±4000 px', gvPanClamp.x === 4000 && gvPanClamp.y === -4000, JSON.stringify(gvPanClamp).slice(0, 200))

    // THE BOUNDED READ: the list, the visible rect (which follows the pan), and the page-scoped canvas wire resolved AFTER
    // the apply (the CH-243 rule — the authored id is not the wire id).
    const gvRead = await gvCall('graph_read', {})
    check('graph_read answers the state and the bounded node/edge lists',
      gvRead.status === 'answered' && gvRead.zoom === 1 && gvRead.x === 4000 && gvRead.y === -4000
        && Array.isArray(gvRead.nodes) && gvRead.nodes.length === gvDocs.length
        && Array.isArray(gvRead.edges) && gvRead.edges.length === gvEdgeCount
        && gvRead.truncated !== true,
      JSON.stringify({ status: gvRead.status, nodes: gvRead.nodes?.length, edges: gvRead.edges?.length, zoom: gvRead.zoom, x: gvRead.x, y: gvRead.y, truncated: gvRead.truncated }).slice(0, 240))
    check('graph_read answers the visible rect, and it follows the pan',
      gvRead.visible !== undefined && gvRead.visible.x === -4000 && gvRead.visible.y === 4000
        && typeof gvRead.visible.w === 'number' && gvRead.visible.w > 0 && typeof gvRead.visible.h === 'number' && gvRead.visible.h > 0,
      JSON.stringify(gvRead.visible ?? null))
    // THE PAIR IS READ TOGETHER: a paint after the read re-mints the wire ids, so the read and the snapshot are retried
    // until they agree — the claim is that the read NAMES a live node, not that two async turns happen to line up.
    let gvWire = { state: gvRead, html: '', present: false }
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const held = await gvCall('graph_read', {})
      const html = (await view()).renderedHtml
      const wire = typeof held.surfaces?.canvas === 'string' ? held.surfaces.canvas : ''
      gvWire = { state: held, html, present: wire !== '' && html.includes(wire) }
      if (gvWire.present) break
      await sleep(200)
    }
    check('graph_read names the page-scoped canvas wire id, and the live DOM carries it (read AFTER the apply)',
      gvWire.present === true,
      JSON.stringify({ surfaces: gvWire.state?.surfaces ?? null, present: gvWire.present }).slice(0, 240))
    await gvCall('graph_reset', {})

    // ---- GV-IN: POINTER + KEYBOARD INPUT — focus, the key step, the anchored zoom and the zoom bar --------------------
    // The graph stage takes KEYBOARD FOCUS (the viewport carries an authored `tabindex="0"`) and every input route — the
    // wheel, the arrow/zoom keys, the background drag, the double-click and the HUD's bar/thumb — computes its next state
    // through the SAME `nextState`, so the agent's tool and the operator's gesture cannot disagree. The arithmetic, stated:
    //   · the KEY step is ×1.1 in and ÷1.1 out, rounded to 4 dp (`+`/`=` and `-`/`_`), clamped [0.25, 3];
    //   · `graph_zoom {direction}` still defaults to the ×1.25 step (the coarse step the retired buttons used to offer — an
    //     agent keeps it; the operator's coarse gesture is now the slider's continuous position);
    //   · the BAR maps linearly over the clamp range: zoom = 0.25 + ratio × (3 − 0.25), anchored to the viewport CENTRE;
    //   · an ARROW pans 40 px (160 px with shift); a DOUBLE-CLICK on the background resets.
    // What the NODE suite can prove is the TOOL-SIDE state, the rendered transform and the authored bar. A wheel, a key or a
    // pointer press is a DOM event on the LIVE node, so the assembled input path is the live battery's rows
    // (`scripts/verify-rich-caret.mjs`, real CDP input against the focused viewport).
    const gvInputPage = await waitFor('graph-input', (html) => displayed(html, 'stage-graph', 'block') && /id="graph-zoom-thumb"/.test(html), 8_000)
    const gvThumbLeft = (html) => {
      const left = /left:\s*(-?[\d.]+)%/.exec(tag(html, 'graph-zoom-thumb'))
      return left === null ? null : Number(left[1])
    }
    check('the graph viewport is keyboard-focusable (authored tabindex) and the zoom bar is authored on the page',
      tag(gvInputPage, 'graph-viewport').includes('tabindex="0"')
        && gvInputPage.includes('id="graph-zoom-bar"') && gvInputPage.includes('id="graph-zoom-thumb"')
        && gvThumbLeft(gvInputPage) !== null,
      JSON.stringify({ viewport: tag(gvInputPage, 'graph-viewport').slice(0, 200), thumb: tag(gvInputPage, 'graph-zoom-thumb').slice(0, 160) }).slice(0, 320))
    // THE KEY STEP, EXACTLY (1.0 → 1.1 → 1.21 at 4 dp, and ÷1.1 back to 1.1): the same constant the `+`/`-` keys use. The
    // ladder starts from the neutral state the row above it just reset (a second reset would buy nothing and spends a paint).
    const gvKeyIn1 = await gvCall('graph_zoom', { factor: 1.1 })
    const gvKeyIn2 = await gvCall('graph_zoom', { factor: 1.1 })
    // THE PAINT IS READ BEFORE THE NEXT STEP: two intents in one turn coalesce (the paints are per revision), so the ladder's
    // 1.21 is awaited here rather than assumed to survive the step that follows it.
    const gvKeyIn2Html = await waitFor('graph-key-in', (html) => /scale\(\s*1\.21\s*\)/.test(gvCanvasTag(html)), 8_000)
    const gvKeyOut = await gvCall('graph_zoom', { direction: 'out', factor: 1.1 })
    check('the KEY zoom step is ×1.1 relative to the current zoom (1.0 → 1.1 → 1.21 → 1.1 at 4 dp)',
      gvKeyIn1.zoom === 1.1 && gvKeyIn2.zoom === 1.21 && gvKeyOut.zoom === 1.1,
      JSON.stringify({ in1: gvKeyIn1.zoom, in2: gvKeyIn2.zoom, out: gvKeyOut.zoom, x: gvKeyIn2.x, y: gvKeyIn2.y }).slice(0, 240))
    const gvKeyOutHtml = await waitFor('graph-key-out', (html) => /scale\(\s*1\.1\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('the canvas transform follows the key-step zoom in (1.21) and out (1.1) — rendered html',
      /scale\(\s*1\.21\s*\)/.test(gvCanvasTag(gvKeyIn2Html)) && /scale\(\s*1\.1\s*\)/.test(gvCanvasTag(gvKeyOutHtml)),
      JSON.stringify({ in: gvCanvasTag(gvKeyIn2Html).slice(0, 120), out: gvCanvasTag(gvKeyOutHtml).slice(0, 120) }).slice(0, 260))
    // THE CLAMP ON THE KEY STEP: 2.9 × 1.1 = 3.19 → 3, and 0.27 ÷ 1.1 = 0.2454 → 0.25 (0.3 ÷ 1.1 = 0.2727 does NOT clamp,
    // which is why the probe starts below the clamp's reach).
    await gvCall('graph_zoom', { zoom: 2.9 })
    const gvKeyClampMax = await gvCall('graph_zoom', { factor: 1.1 })
    await gvCall('graph_zoom', { zoom: 0.27 })
    const gvKeyClampMin = await gvCall('graph_zoom', { direction: 'out', factor: 1.1 })
    check('the KEY zoom step clamps at 3 and at 0.25',
      gvKeyClampMax.zoom === 3 && gvKeyClampMin.zoom === 0.25,
      JSON.stringify({ max: gvKeyClampMax.zoom, min: gvKeyClampMin.zoom }).slice(0, 200))
    // **THE MALFORMED MEMBERS** (the adversarial pass): a value the caller NAMED but the module cannot use is a REFUSAL BY
    // NAME, never a silent step — a caller that asks for `zoom:'1.5'` must not be answered with a different zoom than it asked
    // for, and the state it left behind must be the state it found.
    const gvJunkBefore = await gvCall('graph_read', {})
    const gvJunkZoom = await gvCall('graph_zoom', { zoom: '1.5' })
    const gvJunkRatio = await gvCall('graph_zoom', { ratio: '0.5' })
    const gvJunkFactor = await gvCall('graph_zoom', { factor: 0 })
    const gvJunkAfter = await gvCall('graph_read', {})
    check('graph_zoom refuses a malformed zoom/ratio/factor by name (never a silent step)',
      gvJunkZoom.status === 'refused' && gvJunkZoom.reason === 'zoom-invalid'
        && gvJunkRatio.status === 'refused' && gvJunkRatio.reason === 'zoom-invalid'
        && gvJunkFactor.status === 'refused' && gvJunkFactor.reason === 'zoom-invalid'
        && gvJunkAfter.zoom === gvJunkBefore.zoom && gvJunkAfter.x === gvJunkBefore.x && gvJunkAfter.y === gvJunkBefore.y,
      JSON.stringify({ zoom: gvJunkZoom, ratio: gvJunkRatio, factor: gvJunkFactor, before: { zoom: gvJunkBefore.zoom, x: gvJunkBefore.x, y: gvJunkBefore.y }, after: { zoom: gvJunkAfter.zoom, x: gvJunkAfter.x, y: gvJunkAfter.y } }).slice(0, 340))
    // THE ANCHORED ZOOM (the ctrl+wheel's and the bar's math): `{anchor:{cx,cy}}` keeps the canvas point under the anchor
    // fixed. From the neutral state (zoom 1, pan 0,0) the anchor (300,200) names the canvas point (300,200); at zoom 1.5
    // that point stays under the anchor when x = 300 − 300×1.5 = −150 and y = 200 − 200×1.5 = −100.
    const gvAnchorStart = await gvCall('graph_read', {})
    const gvAnchorZoom = await gvCall('graph_zoom', { zoom: 1.5, anchor: { cx: 300, cy: 200 } })
    const gvPoint = (state, cx, cy) => ({ x: (cx - state.x) / state.zoom, y: (cy - state.y) / state.zoom })
    const gvAnchorBefore = gvPoint(gvAnchorStart, 300, 200)
    const gvAnchorAfter = gvPoint(gvAnchorZoom, 300, 200)
    // THE EXPECTATION IS THE FORMULA, from the state the call started in (x' = cx − p.x×1.5, clamped as usual): 300 − p.x×1.5.
    const gvAnchorWantX = Math.round(300 - gvAnchorBefore.x * 1.5)
    const gvAnchorWantY = Math.round(200 - gvAnchorBefore.y * 1.5)
    const gvAnchorHtml = await waitFor('graph-anchor', (html) => new RegExp('transform:\\s*translate\\(\\s*' + String(gvAnchorWantX) + 'px,\\s*' + String(gvAnchorWantY) + 'px\\s*\\)\\s*scale\\(\\s*1\\.5\\s*\\)').test(gvCanvasTag(html)), 8_000)
    check('graph_zoom with {anchor:{cx,cy}} keeps the canvas point under the anchor fixed (x = cx − p.x×z, y = cy − p.y×z)',
      gvAnchorZoom.zoom === 1.5 && gvAnchorZoom.x === gvAnchorWantX && gvAnchorZoom.y === gvAnchorWantY
        && Math.abs(gvAnchorBefore.x - gvAnchorAfter.x) < 0.001 && Math.abs(gvAnchorBefore.y - gvAnchorAfter.y) < 0.001
        && new RegExp('transform:\\s*translate\\(\\s*' + String(gvAnchorWantX) + 'px,\\s*' + String(gvAnchorWantY) + 'px\\s*\\)\\s*scale\\(\\s*1\\.5\\s*\\)').test(gvCanvasTag(gvAnchorHtml)),
      JSON.stringify({ answer: gvAnchorZoom, want: { x: gvAnchorWantX, y: gvAnchorWantY }, before: gvAnchorBefore, after: gvAnchorAfter, canvas: gvCanvasTag(gvAnchorHtml).slice(0, 160) }).slice(0, 340))
    // THE ZOOM BAR, TOOL-SIDE: a bar position is a RATIO over the clamp range, and the bar's own drag anchors to the
    // viewport CENTRE (960×520 → 480,260). ratio 0.6 → zoom 0.25 + 0.6×2.75 = 1.9; x = 480 − 480×1.9 = −432,
    // y = 260 − 260×1.9 = −234, and the authored thumb sits at 60 % of the bar.
    const gvBarStart = await gvCall('graph_read', {})
    const gvBarZoom = await gvCall('graph_zoom', { ratio: 0.6 })
    // THE CENTRE ANCHOR, from the standing state: (480,260) is the viewport's centre, so x' = 480 − p.x×1.9.
    const gvBarWantX = Math.round(480 - gvPoint(gvBarStart, 480, 260).x * 1.9)
    const gvBarWantY = Math.round(260 - gvPoint(gvBarStart, 480, 260).y * 1.9)
    const gvBarHtml = await waitFor('graph-bar', (html) => gvThumbLeft(html) === 60 && /scale\(\s*1\.9\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('graph_zoom with {ratio} maps the bar position linearly over [0.25, 3] and anchors at the viewport centre',
      gvBarZoom.zoom === 1.9 && gvBarZoom.x === gvBarWantX && gvBarZoom.y === gvBarWantY && gvThumbLeft(gvBarHtml) === 60,
      JSON.stringify({ answer: gvBarZoom, want: { x: gvBarWantX, y: gvBarWantY }, thumb: gvThumbLeft(gvBarHtml), canvas: gvCanvasTag(gvBarHtml).slice(0, 160) }).slice(0, 320))
    // THE BAR'S AUTHORED POSITION REFLECTS THE ZOOM: the clamp range's two ends and the neutral state's 27.3 %.
    await gvCall('graph_zoom', { zoom: 3 })
    const gvBarMaxHtml = await waitFor('graph-bar-max', (html) => gvThumbLeft(html) === 100 && /scale\(\s*3\s*\)/.test(gvCanvasTag(html)), 8_000)
    await gvCall('graph_zoom', { zoom: 0.25 })
    const gvBarMinHtml = await waitFor('graph-bar-min', (html) => gvThumbLeft(html) === 0 && /scale\(\s*0\.25\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('the authored zoom-bar thumb sits at the zoom\'s position on the clamp range (0 % at 0.25, 100 % at 3)',
      gvThumbLeft(gvBarMaxHtml) === 100 && gvThumbLeft(gvBarMinHtml) === 0,
      JSON.stringify({ max: gvThumbLeft(gvBarMaxHtml), min: gvThumbLeft(gvBarMinHtml) }).slice(0, 240))
    // `graph_read` AGREES WITH EVERY TOOL CALL: after a pan and an anchored zoom the read names the same state, and the
    // visible rect is derived from it — the tool's answer, the read and the rendered transform are one state.
    await gvCall('graph_zoom', { zoom: 1 })
    const gvNeutralHtml = await waitFor('graph-neutral', (html) => gvThumbLeft(html) === 27.3 && /scale\(\s*1\s*\)/.test(gvCanvasTag(html)), 8_000)
    check('the authored zoom-bar thumb marks the NEUTRAL zoom at 27.3 % of the range (the third reading of one state)',
      gvThumbLeft(gvNeutralHtml) === 27.3, JSON.stringify({ thumb: gvThumbLeft(gvNeutralHtml), canvas: gvCanvasTag(gvNeutralHtml).slice(0, 140) }).slice(0, 220))
    const gvAgreeZoom = await gvCall('graph_zoom', { zoom: 1.9, anchor: { cx: 300, cy: 200 } })
    const gvAgreePan = await gvCall('graph_pan', { dx: 30, dy: -20 })
    const gvAgreeRead = await gvCall('graph_read', {})
    const gvAgreeHtml = await waitFor('graph-agree', (html) => new RegExp('transform:\\s*translate\\(\\s*' + String(gvAgreePan.x) + 'px,\\s*' + String(gvAgreePan.y) + 'px\\s*\\)\\s*scale\\(\\s*1\\.9\\s*\\)').test(gvCanvasTag(html)), 8_000)
    check('graph_read agrees with every tool call and with the rendered transform (one state, one transform)',
      gvAgreeRead.zoom === 1.9 && gvAgreeRead.x === gvAgreePan.x && gvAgreeRead.y === gvAgreePan.y
        && gvAgreeRead.visible.x === Math.round(-gvAgreePan.x / 1.9) && gvAgreeRead.visible.y === Math.round(-gvAgreePan.y / 1.9)
        && /scale\(\s*1\.9\s*\)/.test(gvCanvasTag(gvAgreeHtml)),
      JSON.stringify({ zoom: gvAgreeRead.zoom, x: gvAgreeRead.x, y: gvAgreeRead.y, visible: gvAgreeRead.visible, canvas: gvCanvasTag(gvAgreeHtml).slice(0, 160) }).slice(0, 320))
    await gvCall('graph_reset', {})

    // **THE HUD'S RESET IS THE OPERATOR'S RESET, THROUGH THE SAME INTENT**: a non-neutral state is set with the tools, then
    // the authored `graph-reset` control INSIDE the HUD is DISPATCHED as a click (the module's own action, not a DOM
    // listener) — the answer names `applied`, the canvas transform returns to the neutral one, and `graph_read` agrees. The
    // six toolbar buttons are gone, so this is the click path the operator still has, and the tool door it mirrors is
    // re-asserted beside it (`graph_zoom`/`graph_pan` answer, and the read names what they answered).
    const gvHudZoom = await gvCall('graph_zoom', { zoom: 2 })
    const gvHudPan = await gvCall('graph_pan', { dx: 40, dy: 30 })
    check('graph_zoom and graph_pan still answer after the toolbar is dropped (the agent loses nothing the operator lost)',
      gvHudZoom.status === 'applied' && gvHudZoom.zoom === 2 && gvHudPan.status === 'applied' && gvHudPan.x === 40 && gvHudPan.y === 30,
      JSON.stringify({ zoom: gvHudZoom, pan: gvHudPan }).slice(0, 240))
    const gvHudResetClick = await dispatch('graph-reset', 'click')
    const gvHudResetAnswer = Array.isArray(gvHudResetClick?.results) ? gvHudResetClick.results[0] ?? {} : (gvHudResetClick ?? {})
    const gvHudResetHtml = await waitFor('graph-hud-reset', (html) => /transform:\s*translate\(\s*0px,\s*0px\s*\)\s*scale\(\s*1\s*\)/.test(gvCanvasTag(html)), 8_000)
    let gvHudResetRead = null
    for (let attempt = 0; attempt < 30; attempt += 1) {
      gvHudResetRead = await gvCall('graph_read', {})
      if (gvHudResetRead.zoom === 1 && gvHudResetRead.x === 0 && gvHudResetRead.y === 0) break
      await sleep(150)
    }
    check('the HUD\'s reset control resets through the authored handler (graph_reset\'s own intent) and graph_read agrees',
      gvHeld('graph-reset').includes('graph-hud')
        && gvHudResetAnswer.status === 'applied' && gvHudResetAnswer.zoom === 1 && gvHudResetAnswer.x === 0 && gvHudResetAnswer.y === 0
        && /transform:\s*translate\(\s*0px,\s*0px\s*\)\s*scale\(\s*1\s*\)/.test(gvCanvasTag(gvHudResetHtml))
        && gvHudResetRead?.zoom === 1 && gvHudResetRead?.x === 0 && gvHudResetRead?.y === 0,
      JSON.stringify({ click: gvHudResetClick, read: gvHudResetRead === null ? null : { zoom: gvHudResetRead.zoom, x: gvHudResetRead.x, y: gvHudResetRead.y }, canvas: gvCanvasTag(gvHudResetHtml).slice(0, 160) }).slice(0, 340))

    // EVERY AUTHORED ELEMENT IS A GRAPH TARGET: nodes, edges, the canvas, the status line and every HUD element carry a
    // `list_targets` row (the whole point of authoring the surface — a hand-written DOM node would be invisible here), and
    // the reset carries its GRAPH HANDLER (the click routes through the module's own action, not a DOM listener). The six
    // dropped buttons are NOT rows: an id that no longer stands has no target row either.
    const gvTargets = textOf(await client.callTool({ name: 'provident.list_targets', arguments: {} }))
    const gvTargetRows = gvTargets.nodes ?? []
    const gvTargetIds = new Set(gvTargetRows.map((node) => node.cssId ?? node.propsId).filter(Boolean))
    const gvWanted = gvDocs.map((doc) => `graph-node-${doc.id}`).concat(Array.from({ length: gvEdgeCount }, (_, index) => `graph-edge-${index}`), ['graph-canvas', 'graph-status', 'graph-title', 'graph-viewport'], gvHudIds)
    check('every authored node, edge, canvas, viewport and HUD element is a list_targets row (no hand-written DOM)',
      gvWanted.every((id) => gvTargetIds.has(id)),
      gvWanted.filter((id) => !gvTargetIds.has(id)).join(', ') || `${gvWanted.length} id(s) present`)
    check('the six dropped controls are NOT list_targets rows (no orphan id anywhere)',
      gvDropped.every((id) => !gvTargetIds.has(id)) && !gvTargetIds.has('graph-controls'),
      gvDropped.filter((id) => gvTargetIds.has(id)).concat(gvTargetIds.has('graph-controls') ? ['graph-controls'] : []).join(', ') || 'none present')
    check('the HUD\'s reset carries its graph handler (a click routes through the module\'s own action)',
      ['graph-reset'].every((id) => {
        const held = gvTargetRows.find((node) => (node.cssId ?? node.propsId) === id)
        return Array.isArray(held?.handlers) && held.handlers.some((handler) => handler.name === id)
      }),
      JSON.stringify(['graph-reset'].map((id) => [id, (gvTargetRows.find((node) => (node.cssId ?? node.propsId) === id)?.handlers ?? []).map((handler) => handler.name)])).slice(0, 300))

    // ---- GV-2: THE ENGINE CLUSTER RIDES A REQUEST/REPLY PAIR (`FOUNDATION-UPDATE` HUNDRED-AND-SIXTEENTH) ------------
    // The graph view cannot render the engine's cluster from `gnosis-changed` (that event carries ONE CRUD `{op,value}`,
    // never the list) and it cannot call the engine's tools (`ctx.call` never leaves a module, D-367/`call-foreign`). The
    // cross-module route the split established (U6c) is a bus REQUEST/REPLY: the view asks
    // `module:provident-graph-view.cluster-request {requestId, cluster:'gnosis'}`, the answerer builds the cluster from
    // ITS OWN tools and replies `module:astrographer-gnosis.cluster-reply {requestId, cluster:{nodes,edges}, reason?}`.
    //
    // WHAT THIS BLOCK MEASURES (the engine bridge is DOWN in this battery, so the honest arm is `engine-unavailable`):
    // the REQUEST on a visible paint, the ANSWER by the answerer, the ADOPTION named in `graph-status` and
    // `graph_read.clusters`, ONE request per paint turn (the reply must not re-ask), and a corpus change that makes the
    // page dirty asking exactly once. The TIMEOUT (`no-reply`), the LATE reply and the MERGED CAPS need an answerer the
    // test can hold back and size, so they run in `clusterChannelPhase()` (a throwaway instance) after this suite.
    const gvRequestName = 'module:provident-graph-view.cluster-request'
    const gvReplyName = 'module:astrographer-gnosis.cluster-reply'
    const gvMark = async () => (await brokerJournal()).reduce((top, row) => Math.max(top, typeof row.seq === 'number' ? row.seq : 0), 0)
    const gvRowsSince = async (mark, name) => {
      const page = textOf(await client.callTool({ name: 'provident.broker.journal', arguments: { since: mark, name, limit: 200 } }))
      return (Array.isArray(page) ? page : page.records ?? []).filter((row) => row.name === name)
    }
    const gvAskMark = await gvMark()
    const gvAskShow = await gvCall('graph_show', {})
    let gvRequests = []
    for (let attempt = 0; attempt < 30; attempt += 1) {
      gvRequests = await gvRowsSince(gvAskMark, gvRequestName)
      if (gvRequests.length > 0) break
      await sleep(150)
    }
    const gvRequest = gvRequests[0]
    check('the graph view ASKS for the engine cluster on a visible paint (a REQUEST, correlated by requestId)',
      (gvAskShow.status === 'shown' || gvAskShow.status === 'requested')
        && gvRequest !== undefined && gvRequest.data?.cluster === 'gnosis'
        && typeof gvRequest.data?.requestId === 'string' && gvRequest.data.requestId !== '',
      JSON.stringify({ show: gvAskShow?.status ?? null, asks: gvRequests.length, payload: gvRequest?.data ?? null }).slice(0, 320))
    let gvAnswers = []
    for (let attempt = 0; attempt < 40; attempt += 1) {
      gvAnswers = (await gvRowsSince(gvAskMark, gvReplyName)).filter((row) => row.data?.requestId === gvRequest?.data?.requestId)
      if (gvAnswers.length > 0) break
      await sleep(150)
    }
    const gvAnswer = gvAnswers[0]
    check('the gnosis module ANSWERS the request (its own tools) and names the engine\'s absence honestly',
      gvAnswer !== undefined && Array.isArray(gvAnswer.data?.cluster?.nodes) && gvAnswer.data.cluster.nodes.length === 0
        && Array.isArray(gvAnswer.data.cluster.edges) && gvAnswer.data.cluster.edges.length === 0
        && gvAnswer.data?.reason === 'engine-unavailable',
      JSON.stringify(gvAnswer?.data ?? null).slice(0, 320))
    const gvEnginePage = await waitFor('graph-engine-status', (html) => /id="graph-status"[^>]*>[^<]*engine: unavailable \(engine-unavailable\)/.test(html), 10_000)
    check('the status line names the engine state and the reason it has none',
      /engine: unavailable \(engine-unavailable\)/.test(gvStatusText(gvEnginePage)), gvStatusText(gvEnginePage).slice(0, 240))
    const gvClusterRead = await gvCall('graph_read', {})
    check('graph_read answers clusters honestly (the corpus cluster, the engine cluster and its state)',
      gvClusterRead.clusters?.documents === gvDocs.length
        && gvClusterRead.clusters?.engineState === 'unavailable'
        && gvClusterRead.clusters?.engineReason === 'engine-unavailable'
        && gvClusterRead.clusters?.engine?.wikis === 0 && gvClusterRead.clusters?.engine?.documents === 0
        && gvClusterRead.counts?.nodes === gvDocs.length && gvClusterRead.counts?.edges === gvEdgeCount,
      JSON.stringify({ clusters: gvClusterRead.clusters ?? null, counts: gvClusterRead.counts ?? null }).slice(0, 360))
    // ONE REQUEST PER PAINT TURN, AND THE REPLY ASKS FOR NOTHING: a second show is ONE more request; the answer that
    // lands afterwards must not mint a third (a reply-triggered request would be a loop).
    const gvLoopMark = await gvMark()
    const gvLoopShow = await gvCall('graph_show', {})
    let gvLoopAnswer = undefined
    for (let attempt = 0; attempt < 40 && gvLoopAnswer === undefined; attempt += 1) {
      gvLoopAnswer = (await gvRowsSince(gvLoopMark, gvReplyName))[0]
      await sleep(150)
    }
    await sleep(1_200)
    const gvLoopRequests = await gvRowsSince(gvLoopMark, gvRequestName)
    check('the reply does NOT trigger another request (exactly ONE request per paint turn)',
      (gvLoopShow.status === 'shown' || gvLoopShow.status === 'requested') && gvLoopAnswer !== undefined && gvLoopRequests.length === 1,
      JSON.stringify({ show: gvLoopShow?.status ?? null, requests: gvLoopRequests.length, reply: gvLoopAnswer?.data?.requestId ?? null }).slice(0, 260))
    // A CORPUS CHANGE THAT MAKES THE VISIBLE PAGE DIRTY ASKS ONCE (the same turn rule).
    const gvDirtyMark = await gvMark()
    const gvAskRename = await client.callTool({ name: 'module:astrographer-corpus.rename_document', arguments: { documentId: 'workflow', title: 'Workflow (ask)' } })
    await sleep(1_500)
    const gvDirtyRequests = await gvRowsSince(gvDirtyMark, gvRequestName)
    check('a corpus change that repaints the visible page asks ONCE (no request storm)',
      textOf(gvAskRename).status === 'renamed' && gvDirtyRequests.length === 1 && gvDirtyRequests[0].data?.cluster === 'gnosis',
      JSON.stringify({ renamed: textOf(gvAskRename).status ?? null, requests: gvDirtyRequests.length, request: gvDirtyRequests[0]?.data ?? null }).slice(0, 260))
    await client.callTool({ name: 'module:astrographer-corpus.rename_document', arguments: { documentId: 'workflow', title: 'Workflow' } })
    await sleep(600)
    await gvSizeOf('after the engine-cluster channel')

    // THE EVENT-FIRST INTAKE: a corpus rename moves the node's label with NO graph call at all — the subscription is the
    // only route (a listener may name any module event, D-375), and the receiver paints itself (D-461).
    const gvRenamed = await client.callTool({ name: 'module:astrographer-corpus.rename_document', arguments: { documentId: 'workflow', title: 'Workflow (graph)' } })
    const gvRenamedPage = await waitFor('graph-rename', (html) => /id="graph-node-workflow"[^>]*>\s*Workflow \(graph\)\s*</.test(html), 10_000)
    check('a corpus rename repaints the graph from corpus-changed (the label changes with no graph call)',
      textOf(gvRenamed).status === 'renamed' && /id="graph-node-workflow"[^>]*>\s*Workflow \(graph\)\s*</.test(gvRenamedPage),
      /<[^>]*id="graph-node-workflow"[^>]*>[^<]*/.exec(gvRenamedPage)?.[0]?.slice(0, 200) ?? 'no node')
    await client.callTool({ name: 'module:astrographer-corpus.rename_document', arguments: { documentId: 'workflow', title: 'Workflow' } })

    // THE GENERIC FEED: any graph, from an agent or another module (what makes the view reusable). The fixture also proves
    // the ISOLATED-NODE RULE — an unconnected node takes the FINAL row, not a BFS level.
    const gvFeedNodes = [
      { id: 'alpha', label: 'Alpha', cluster: 'fixture' },
      { id: 'beta', label: 'Beta', cluster: 'fixture' },
      { id: 'gamma', label: 'Gamma', cluster: 'fixture' },
      { id: 'delta', label: 'Delta', cluster: 'fixture' },
    ]
    const gvFeedEdges = [{ source: 'alpha', target: 'beta' }, { source: 'beta', target: 'gamma' }]
    const gvFeed = await gvCall('graph_show', { nodes: gvFeedNodes, edges: gvFeedEdges })
    check('graph_show accepts a generic feed (3 connected nodes + 1 isolated, 2 edges)',
      (gvFeed.status === 'shown' || gvFeed.status === 'requested') && gvFeed.counts?.nodes === 4 && gvFeed.counts?.edges === 2,
      JSON.stringify(gvFeed).slice(0, 240))
    const gvFeedPage = await waitFor('graph-feed', (html) => ['alpha', 'beta', 'gamma', 'delta'].every((id) => html.includes(`id="graph-node-${id}"`)) && html.includes('id="graph-edge-1"'), 8_000)
    const gvFeedPos = gvPositions(gvFeedPage, ['alpha', 'beta', 'gamma', 'delta'])
    check('the fixture graph paints its nodes and edges (and the isolated node takes the final row)',
      ['alpha', 'beta', 'gamma', 'delta'].every((id) => gvFeedPage.includes(`id="graph-node-${id}"`))
        && gvFeedPage.includes('id="graph-edge-0"') && gvFeedPage.includes('id="graph-edge-1"') && !gvFeedPage.includes('id="graph-edge-2"')
        && gvFeedPos['alpha']?.left === 0 && gvFeedPos['beta']?.left === 180 && gvFeedPos['gamma']?.left === 360
        && (gvFeedPos['delta']?.top ?? -1) > (gvFeedPos['gamma']?.top ?? -1) && gvFeedPos['delta']?.left === 0,
      JSON.stringify(gvFeedPos).slice(0, 300))
    const gvFeedEdgesHtml = tag(gvFeedPage, 'graph-edge-0')
    check('an edge is a thin authored element that connects its two nodes by transform (directed)',
      /data-source="alpha"/.test(gvFeedEdgesHtml) && /data-target="beta"/.test(gvFeedEdgesHtml) && /transform:\s*rotate\(\s*-?\d+(?:\.\d+)?deg\s*\)/.test(gvFeedEdgesHtml) && /width:\s*\d+(?:\.\d+)?px/.test(gvFeedEdgesHtml),
      gvFeedEdgesHtml.slice(0, 240))

    // THE BOUNDED READ ON A BIG FEED: 210 nodes answer a CAPPED list and say so (the agent read has a 1 MB guard; a bounded
    // list is the module's own promise, not the guard's accident).
    const gvBigNodes = Array.from({ length: 210 }, (_, index) => ({ id: 'big-' + String(index).padStart(3, '0'), label: 'Big ' + index, cluster: 'feed' }))
    const gvBigEdges = [{ source: 'big-000', target: 'big-001' }, { source: 'big-001', target: 'big-002' }, { source: 'big-002', target: 'big-003' }]
    await gvSizeOf('before the big feed')
    const gvBigShow = await gvCall('graph_show', { nodes: gvBigNodes, edges: gvBigEdges })
    check('graph_show accepts a 210-node feed', (gvBigShow.status === 'shown' || gvBigShow.status === 'requested') && gvBigShow.counts?.nodes === 210, JSON.stringify(gvBigShow).slice(0, 240))
    const gvBigRead = await gvCall('graph_read', {})
    check('graph_read is BOUNDED on a big feed (the cap, the full count and truncated:true)',
      gvBigRead.nodes?.length === GVCAP && gvBigRead.truncated === true && gvBigRead.counts?.nodes === 210 && gvBigRead.counts?.edges === 3,
      JSON.stringify({ listed: gvBigRead.nodes?.length, counts: gvBigRead.counts, truncated: gvBigRead.truncated }).slice(0, 240))
    const gvBigPage = await waitFor('graph-big', (html) => /id="graph-status"[^>]*>[^<]*truncated/.test(html), 8_000)
    check('the status line says the graph is truncated', /truncated/.test(gvStatusText(gvBigPage)), gvStatusText(gvBigPage).slice(0, 200))
    const gvBigPayload = textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
    const gvBigSize = JSON.stringify(gvBigPayload).length
    console.log(`[verify] graph feed size: painted=${GVCAP} of 210 nodes; agent payload=${gvBigSize} bytes (the guard is 1000000, the working bound is 900000)`)
    check('the big graph keeps the agent read under the 900 KB working bound',
      gvBigPayload.truncated !== true && typeof gvBigPayload.renderedHtml === 'string' && gvBigSize < 900_000,
      `payload=${gvBigSize} truncated=${String(gvBigPayload.truncated ?? false)}`)

    // BACK TO THE CORPUS FEED: `graph_show` with no feed re-derives from the corpus (the default), and the truncation is gone.
    const gvRestored = await gvCall('graph_show', {})
    const gvRestoredRead = await gvCall('graph_read', {})
    check('graph_show with no feed restores the corpus graph (the default feed)',
      (gvRestored.status === 'shown' || gvRestored.status === 'requested') && gvRestoredRead.truncated !== true && gvRestoredRead.nodes?.length === gvDocs.length && gvRestoredRead.counts?.edges === gvEdgeCount,
      JSON.stringify({ show: gvRestored, read: { nodes: gvRestoredRead.nodes?.length, counts: gvRestoredRead.counts, truncated: gvRestoredRead.truncated } }).slice(0, 280))

    // ---- C5 (`SPEC-impact-cascade` §5): THE CASCADE MARKERS, AND THE READ THAT ANSWERS THEM -----------------------
    // The last piece of the impact feature, and deliberately cheap: **NO new authored element**. The graph view already
    // mints one `graph-node-<documentId>` per corpus document, so a marker is a CLASS (`graph-node-affected`, authored in
    // the module SHEET) plus an ATTRIBUTE (`data-impact="link"|"chunk"|"fact"` — the corpus's own winning basis per item)
    // on an element that already stands. That is why the 120/240 caps cannot move, and why `data-label` is never overloaded:
    // every edge already carries its own label, so a marked edge keeps it verbatim and says its basis in `data-impact`.
    //
    // **THE DATA PATH IS THE EXISTING EVENT** (no new event added): the view cannot read a foreign family or call a foreign
    // tool, and it already subscribes `module:astrographer-corpus.corpus-changed`. The corpus's `impact` member and its
    // `cascade` member ARE the wire — the rows below pin the two members' shape (the whole bounded row set with `counts`
    // and `truncated`; the bundle view's counts/truncated/engineState) and then the DOM and the read that follow from them.
    //
    // **A STALE MARKER MUST CLEAR** — a document no longer implicated loses BOTH the class and the attribute on the next
    // paint (a marker that only ever accumulates is a lie), and an impact with no items at all clears the page.
    //
    // LAYER (RCA-12): ASSEMBLED APP — the members measured on the broker journal, the marks measured in the rendered DOM,
    // the answer measured on the MCP surface. The engine-backed bases (`chunk`/`fact`) keep their live proof in
    // `verify:gnosis`; here the basis is whatever the corpus computed (`link`, with no engine), which is the wire's word.
    const c5RuleOf = (selector) => (new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{([^}]*)\\}').exec(gvSheet) ?? [])[1] ?? ''
    check('C5: the markers are AUTHORED IN THE MODULE SHEET (graph-node-affected / graph-edge-affected), never a per-element style',
      /background:/.test(c5RuleOf('.graph-node-affected')) && /border-color:/.test(c5RuleOf('.graph-node-affected'))
        && /background:/.test(c5RuleOf('.graph-edge-affected')),
      JSON.stringify({ node: c5RuleOf('.graph-node-affected').slice(0, 120), edge: c5RuleOf('.graph-edge-affected').slice(0, 80) }))
    const c5MarkOf = (html, id) => {
      const held = tag(html, `graph-node-${id}`)
      const basis = /data-impact="([^"]*)"/.exec(held)
      return { affected: /class="[^"]*graph-node-affected/.test(held), basis: basis === null ? '' : basis[1], tag: held }
    }
    const c5PaintedIds = (html) => [...new Set([...html.matchAll(/id="graph-node-([^"]+)"/g)].map((match) => match[1]))].sort()
    const c5EdgeIndexes = (html) => [...new Set([...html.matchAll(/id="graph-edge-(\d+)"/g)].map((match) => Number(match[1])))].sort((a, b) => a - b)
    const c5LabelOf = (held) => { const match = /data-label="([^"]*)"/.exec(held); return match === null ? null : match[1] }
    const c5BeforeHtml = (await view()).renderedHtml
    // **THE IMPACT IS A REAL `rag_impact` CALL**: the member is that answer's rows, so the expectation is the tool's own word.
    const c5Impact = await s0Call('rag_impact', { documentId: 'search' })
    const c5Expected = (Array.isArray(c5Impact?.items) ? c5Impact.items : []).map((item) => ({ id: item.documentId, basis: item.basis }))
    const c5ExpectedIds = c5Expected.map((row) => row.id).sort()
    const c5Members = await s0ChangedRows((data) => data.impact !== undefined && data.impact !== null && data.impact.documentId === 'search')
    const c5Member = c5Members.length === 0 ? null : c5Members[c5Members.length - 1].data.impact
    check('C5: the corpus impact MEMBER carries the whole bounded row set with counts and truncated (the view can mark every implicated document, not the pane’s first 12)',
      c5Member !== null && Array.isArray(c5Member.items) && c5Member.items.length === c5Expected.length && c5Expected.length > 0
        && c5Member.counts?.documents === c5Expected.length && c5Member.truncated === false
        && c5Member.items.every((row) => typeof row.documentId === 'string' && (row.basis === 'link' || row.basis === 'chunk' || row.basis === 'fact')),
      JSON.stringify(c5Member === null ? { member: null } : { items: c5Member.items.length, counts: c5Member.counts, truncated: c5Member.truncated }).slice(0, 300))
    const c5ReadImpact = await gvCall('graph_read', {})
    check('C5: graph_read.cascades answers the contract shape from the last feed member (open/committed null on an IMPACT member, the tool answer’s rows, truncated:false)',
      c5Impact?.status === 'answered' && c5Expected.length > 0
        && c5ReadImpact.cascades !== undefined && c5ReadImpact.cascades !== null
        && c5ReadImpact.cascades.open === null && c5ReadImpact.cascades.committed === null
        && Array.isArray(c5ReadImpact.cascades.items)
        && c5ReadImpact.cascades.items.map((row) => String(row.documentId) + '=' + String(row.basis)).join(',') === c5Expected.map((row) => row.id + '=' + row.basis).join(',')
        && c5ReadImpact.cascades.truncated === false,
      JSON.stringify({ expected: c5Expected, cascades: c5ReadImpact.cascades }).slice(0, 340))
    const c5MarkedHtml = await waitFor('c5-marks', (html) => c5Expected.length > 0 && c5Expected.every((row) => c5MarkOf(html, row.id).affected === true), 10_000)
    const c5MarkedIds = c5PaintedIds(c5MarkedHtml).filter((id) => c5MarkOf(c5MarkedHtml, id).affected)
    const c5BareOk = c5PaintedIds(c5MarkedHtml).filter((id) => c5ExpectedIds.indexOf(id) < 0)
      .every((id) => c5MarkOf(c5MarkedHtml, id).affected === false && c5MarkOf(c5MarkedHtml, id).basis === '' && !/data-impact="/.test(c5MarkOf(c5MarkedHtml, id).tag))
    check('C5: exactly the implicated documents carry graph-node-affected + data-impact="<basis>" on their already-minted nodes, and every other node stays bare',
      c5MarkedIds.join(',') === c5ExpectedIds.join(',')
        && c5Expected.every((row) => c5MarkOf(c5MarkedHtml, row.id).basis === row.basis)
        && c5BareOk,
      JSON.stringify({ marked: c5MarkedIds, expected: c5ExpectedIds, bases: c5Expected.map((row) => row.id + '=' + c5MarkOf(c5MarkedHtml, row.id).basis), bare: c5BareOk }).slice(0, 340))
    const c5EdgeRows = (html) => c5EdgeIndexes(html).map((index) => ({ index, tag: tag(html, `graph-edge-${index}`) }))
    const c5MarkedEdges = c5EdgeRows(c5MarkedHtml).filter((row) => /data-impact="/.test(row.tag))
    const c5LabelsHeld = c5EdgeRows(c5BeforeHtml).length > 0 && c5EdgeRows(c5BeforeHtml)
      .every((row) => c5LabelOf(row.tag) !== null && c5LabelOf(tag(c5MarkedHtml, `graph-edge-${row.index}`)) === c5LabelOf(row.tag))
    check('C5: a marked EDGE keeps its own data-label verbatim (the basis rides data-impact — data-label is never overloaded)',
      c5MarkedEdges.length > 0 && c5MarkedEdges.every((row) => c5LabelOf(row.tag) !== null)
        && c5LabelsHeld,
      JSON.stringify({ marked: c5MarkedEdges.length, sample: c5MarkedEdges[0]?.tag.slice(0, 240) ?? null, labelsHeld: c5LabelsHeld }).slice(0, 340))
    const c5ReadCaps = await gvCall('graph_read', {})
    check('C5: the merged caps hold with markers present — a marker adds NO element (the painted census is identical) and the read stays inside 120/240',
      c5PaintedIds(c5MarkedHtml).join(',') === c5PaintedIds(c5BeforeHtml).join(',')
        && c5EdgeIndexes(c5MarkedHtml).length === c5EdgeIndexes(c5BeforeHtml).length
        && c5PaintedIds(c5MarkedHtml).length <= GVCAP && c5EdgeIndexes(c5MarkedHtml).length <= 240
        && (c5ReadCaps.nodes ?? []).length <= GVCAP && (c5ReadCaps.edges ?? []).length <= 240
        && c5ReadCaps.counts?.nodes === c5PaintedIds(c5BeforeHtml).length,
      JSON.stringify({ nodes: [c5PaintedIds(c5BeforeHtml).length, c5PaintedIds(c5MarkedHtml).length], edges: [c5EdgeIndexes(c5BeforeHtml).length, c5EdgeIndexes(c5MarkedHtml).length], counts: c5ReadCaps.counts }).slice(0, 280))
    // **A STALE MARKER CLEARS**: a document with no links in or out answers an EMPTY item set, and the next paint leaves no
    // class and no attribute anywhere — the marker is not an accumulator.
    const c5Lone = textOf(await client.callTool({ name: 'module:astrographer-corpus.create_document', arguments: { title: 'C5 Lone Marker', folder: 'Drafts' } }))
    const c5LoneId = c5Lone?.document?.id ?? ''
    const c5EmptyImpact = await s0Call('rag_impact', { documentId: c5LoneId, basis: ['links'] })
    // **A SUBSTRING TEST WOULD MATCH THE MODULE SHEET** (`.graph-node-affected{…}` is composed into the document), so the
    // "no marker stands" predicate is NODE-SCOPED: every painted `graph-node-*` tag is read for the class and the attribute.
    const c5NoMarks = (html) => c5PaintedIds(html).every((id) => c5MarkOf(html, id).affected === false && c5MarkOf(html, id).basis === '')
    const c5ClearedHtml = await waitFor('c5-cleared', (html) => c5NoMarks(html) && !/data-impact="/.test(html), 10_000)
    check('C5: a stale marker CLEARS on the next paint — a document no longer implicated loses the class AND the attribute, so no node or edge keeps a mark',
      c5LoneId !== '' && c5EmptyImpact?.status === 'answered' && (c5EmptyImpact.items ?? []).length === 0
        && c5PaintedIds(c5ClearedHtml).every((id) => c5MarkOf(c5ClearedHtml, id).affected === false && c5MarkOf(c5ClearedHtml, id).basis === '')
        && c5EdgeRows(c5ClearedHtml).every((row) => !/data-impact="/.test(row.tag)),
      JSON.stringify({ lone: c5LoneId, items: (c5EmptyImpact?.items ?? []).length, marked: c5PaintedIds(c5ClearedHtml).filter((id) => c5MarkOf(c5ClearedHtml, id).affected) }).slice(0, 260))
    const c5ReadEmpty = await gvCall('graph_read', {})
    check('C5: graph_read.cascades follows the LAST member — an empty item set answers an empty list and names no bundle',
      Array.isArray(c5ReadEmpty.cascades?.items) && c5ReadEmpty.cascades.items.length === 0
        && c5ReadEmpty.cascades.open === null && c5ReadEmpty.cascades.committed === null && c5ReadEmpty.cascades.truncated === false,
      JSON.stringify(c5ReadEmpty.cascades ?? null).slice(0, 240))
    // **WHAT ONE MARKER COSTS**, measured rather than asserted "near-free": the same impact re-applied to a page with no
    // marks at all, so the delta is the class + the attribute and nothing else.
    // THE BASELINE IS SETTLED FIRST: the lone document's own node lands on a paint of its own, so the measurement waits for
    // the page to stop moving and reads the unmarked page (otherwise the delta would carry an unrelated element).
    await sleep(1_200)
    const c5ClearBytes = String((await view()).renderedHtml).length
    const c5Again = await s0Call('rag_impact', { documentId: 'search' })
    const c5CostHtml = await waitFor('c5-cost', (html) => c5Expected.every((row) => c5MarkOf(html, row.id).affected === true), 10_000)
    const c5CostBytes = String(c5CostHtml).length
    const c5CostMarkers = c5PaintedIds(c5CostHtml).filter((id) => c5MarkOf(c5CostHtml, id).affected).length
      + c5EdgeRows(c5CostHtml).filter((row) => /data-impact="/.test(row.tag)).length
    const c5PerMarker = c5CostMarkers === 0 ? -1 : (c5CostBytes - c5ClearBytes) / c5CostMarkers
    console.log(`[verify] C5 markers: renderedHtml ${c5ClearBytes} → ${c5CostBytes} bytes (+${c5CostBytes - c5ClearBytes}) for ${c5CostMarkers} marker(s) = ${c5PerMarker.toFixed(1)} bytes/marker (a class + a data-impact attribute on an already-minted element)`)
    check('C5: one marker costs a class and an attribute, not a block (the measured delta is tens of bytes per marker)',
      c5Again?.status === 'answered' && c5CostMarkers > 0 && c5CostBytes > c5ClearBytes && c5PerMarker < 200,
      `delta=${c5CostBytes - c5ClearBytes} markers=${c5CostMarkers} perMarker=${c5PerMarker.toFixed(1)}`)
    await client.callTool({ name: 'module:astrographer-corpus.delete_document', arguments: { documentId: c5LoneId } })

    // NOTHING ELSE TOGGLES THE PAGE: focusing ANOTHER row hides it (the host owns the page display; the module only focuses
    // its own declared row).
    await stageCall('stage_show', { page: 'workspace' })
    const gvHidden = await waitFor('graph-hidden', (html) => displayed(html, 'stage-graph', 'none'), 8_000)
    check('the graph page hides when another tab is focused (the host drives the page; the module only focuses its own row)',
      displayed(gvHidden, 'stage-graph', 'none'), tag(gvHidden, 'stage-graph').slice(0, 200))

    // THE SAME READ AT THE END OF THE RUN, reported (not a row: the guard ROW is the boot one above). The budget is spent by
    // the SSR adapter's never-purged style buffer (D-54), so the number that matters is the one AT THE END of the suite — the
    // boot read alone cannot see a run that grows past the bound. A payload over the guard would already have aborted the
    // suite (every `renderedHtml` read throws), so reaching here means it stayed under; this line prints how close.
    const tailPayload = textOf(await client.callTool({ name: 'provident.get_rendered_html', arguments: {} }))
    console.log(`[verify] agent-read budget: boot renderedHtml=${bootRendered} ssrHtml=${bootSsr} payload=${bootPayload}; end renderedHtml=${typeof tailPayload.renderedHtml === 'string' ? tailPayload.renderedHtml.length : 0} ssrHtml=${typeof tailPayload.ssrHtml === 'string' ? tailPayload.ssrHtml.length : 0} payload=${JSON.stringify(tailPayload).length} truncated=${String(tailPayload.truncated ?? false)}`)
  } catch (error) {
    failures.push('boot/drive')
    console.error(`[verify] ${error instanceof Error ? error.stack : String(error)}`)
  } finally {
    try { await client.close() } catch { /* the app exits on stdin end */ }
  }
}

// ---- THE THROWAWAY INSTANCE: the three arms the shipped answerer cannot produce ----------------------
// The main suite proves the REQUEST/REPLY pair against the REAL answerer (whose engine is down here, so it answers
// `engine-unavailable`). Three arms of the contract need an answerer a test can HOLD BACK and SIZE:
//   · the CONSUMER-SIDE TIMEOUT — D-57: a realm-only wire carries NO delivery/absence signal, so a requester that waits
//     forever cannot tell "in flight" from "nobody answered"; the view must time out for itself (~3000 ms) and say
//     `engineState:'unavailable'`, `reason:'no-reply'`;
//   · the LATE REPLY — a late answer is not discarded (it still adopts), which needs an answer that lands AFTER the
//     timeout;
//   · the MERGED CAPS — a reply larger than the paint bound must be capped (120 nodes / 240 edges) with the full sizes
//     named and the status line saying `truncated`.
// `scripts/fixtures/cluster-answer-fixture.mjs` takes the answerer's SEAT in a copy of the deployment (same module name,
// so its reply is legally namespaced), and `fixture_mode` chooses the arm. The copy is removed when the phase ends.
async function clusterChannelPhase() {
  const REQUEST_NAME = 'module:provident-graph-view.cluster-request'
  const REPLY_NAME = 'module:astrographer-gnosis.cluster-reply'
  const dir = mkdtempSync(join('/tmp/opencode', 'provident-cluster-'))
  const profile = join(dir, 'profile')
  let client = null
  try {
    console.log(`\n[verify] cluster-channel phase: a throwaway instance at ${dir} (the fixture answers instead of the engine)`)
    cpSync(RUNTIME, join(dir, 'runtime'), { recursive: true })
    // THE APP'S DEPENDENCY TREE IS LINKED, NOT COPIED: the deployed main bundle resolves the storeroom binding through the
    // APP ROOT's `node_modules` (the runtime's own tree carries the JS half), so a copy of `runtime/` alone boots a
    // 'FilePathUnreachable' profile store. A symlink is read-only use of the real install.
    symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'), 'dir')
    writeFileSync(join(dir, 'package.json'), `${JSON.stringify({ name: 'provident-cluster-channel', private: true, type: 'module', main: 'runtime/main/main.mjs' }, null, 2)}\n`, 'utf8')
    writeFileSync(join(dir, 'app.modules.json'), readFileSync(join(ROOT, 'app.modules.json'), 'utf8'), 'utf8')
    writeFileSync(join(dir, 'runtime', 'modules', 'astrographer-gnosis.json'), JSON.stringify(clusterAnswerFixture()), 'utf8')
    ensureProfileGrant(join(profile, 'provident-security.json'), GRANT)
    const { Client } = await sdkImport('client/index.js')
    const { StdioClientTransport } = await sdkImport('client/stdio.js')
    const transport = new StdioClientTransport({
      command: electronBinary(),
      args: [dir, `--provident-user-data=${profile}`, '--app-namespace=rag', '--mcp-transport=stdio'],
      cwd: dir,
      env: { ...process.env },
      stderr: 'ignore',
    })
    client = new Client({ name: 'astrographer-cluster-channel', version: '0.1.0' })
    await client.connect(transport)
    const call = async (name, args) => textOf(await client.callTool({ name, arguments: args }))
    const view = async () => (await call('provident.get_rendered_html', {})).renderedHtml
    const statusText = (html) => (/id="graph-status"[^>]*>([^<]*)/.exec(html) ?? [])[1] ?? ''
    const mark = async () => {
      const page = await call('provident.broker.journal', { limit: 400 })
      return (Array.isArray(page) ? page : page.records ?? []).reduce((top, row) => Math.max(top, typeof row.seq === 'number' ? row.seq : 0), 0)
    }
    const rowsSince = async (since, name) => {
      const page = await call('provident.broker.journal', { since, name, limit: 200 })
      return (Array.isArray(page) ? page : page.records ?? []).filter((row) => row.name === name)
    }
    const waitRows = async (since, name, predicate, timeoutMs = 10_000) => {
      const deadline = Date.now() + timeoutMs
      let rows = []
      while (Date.now() < deadline) {
        rows = (await rowsSince(since, name)).filter(predicate)
        if (rows.length > 0) return rows
        await sleep(200)
      }
      return rows
    }
    const waitView = async (predicate, timeoutMs = 12_000) => {
      const deadline = Date.now() + timeoutMs
      let html = ''
      while (Date.now() < deadline) {
        html = await view()
        if (predicate(html)) return html
        await sleep(200)
      }
      return html
    }
    const readGraph = async () => call('module:provident-graph-view.graph_read', {})
    const showGraph = async () => call('module:provident-graph-view.graph_show', {})
    const armFixture = async (mode, delayMs) => call('module:astrographer-gnosis.fixture_mode', { mode, ...(delayMs === undefined ? {} : { delayMs }) })

    const census = await call('module.list', {})
    const rows = Array.isArray(census) ? census : census.modules ?? []
    const answerer = rows.find((row) => row.name === 'astrographer-gnosis')
    check('the throwaway instance seats the fixture as the answerer (same module name, its own tool)',
      answerer?.status?.loaded === true && (answerer?.capabilities?.tools ?? []).includes('fixture_mode') && rows.some((row) => row.name === 'provident-graph-view'),
      JSON.stringify({ answerer: answerer?.status ?? null, tools: answerer?.capabilities?.tools ?? null }).slice(0, 240))
    const corpus = await call('module:astrographer-corpus.rag_list_documents', {})
    const corpusDocs = (corpus?.documents ?? []).length
    const corpusGraph = await readGraph()
    const baseEdges = corpusGraph?.counts?.edges ?? 0

    // (1) THE TIMEOUT ARM: the fixture receives the request and answers NOTHING. There is no absence signal on the wire
    // (D-57), so the view's own clock is the only honest receipt — and it must name it.
    // **D-83 — THE CLOCK STARTS BEFORE THE REQUEST, NOT AFTER THE POLL.** `waitRows` observes the request row on a 250 ms
    // poll, so a clock taken AFTER it (the retired shape) SUBTRACTED that observation latency from a measurement whose
    // floor is `>= 2,900` — a loaded machine read 2,831 ms (and 2,785 / 2,823 in earlier passes) with the app behaving
    // exactly as contracted; the fresh-profile `check` of R1 measured the retired shape at **2,599 ms** (a red row) on
    // the same boot the fixed shape read 3,157 ms. Starting here (before `mark()`/`showGraph()`, i.e. before the view is
    // asked at all) can only OVER-count, so the floor is a real "never earlier than the timeout" claim; the row ALSO
    // measures the request→answer latency from the request row's own `at`, which is the timeout's latency proper (no poll
    // in it). `CLUSTER_ASK_TIMEOUT_MS` is `provident-graph-view`'s own `ASK_TIMEOUT_MS`; the upper edge is a HANG guard
    // (a blocked event loop fires a timer late — measured 3,157–3,215 ms on a loaded 6-core host), never a budget.
    const CLUSTER_ASK_TIMEOUT_MS = 3_000
    const silentStarted = Date.now()
    const silentMark = await mark()
    const silentShow = await showGraph()
    const silentRequest = (await waitRows(silentMark, REQUEST_NAME, () => true, 6_000))[0]
    // The retired clock's position, kept ONLY so the defect's arithmetic is measurable beside the fix (the note below).
    const silentObservedAt = Date.now()
    let silentRead = null
    for (let attempt = 0; attempt < 40; attempt += 1) {
      silentRead = await readGraph()
      if (silentRead?.clusters?.engineState === 'unavailable') break
      await sleep(250)
    }
    const silentSettledAt = Date.now()
    const silentElapsed = silentSettledAt - silentStarted
    const silentObservedElapsed = silentSettledAt - silentObservedAt
    const silentRequestAt = typeof silentRequest?.at === 'number' ? silentRequest.at : undefined
    const silentAnsweredAfter = silentRequestAt === undefined ? undefined : silentSettledAt - silentRequestAt
    const silentReplies = await rowsSince(silentMark, REPLY_NAME)
    console.log(`  NOTE  D-83: the cluster timeout arm measured ${silentElapsed} ms from BEFORE mark()/showGraph(), ${String(silentAnsweredAfter)} ms from the request row's own emission (the timeout is ${CLUSTER_ASK_TIMEOUT_MS} ms); the retired post-poll clock would have read ${silentObservedElapsed} ms`)
    check('the requester emits its request and waits (no answerer answers in the timeout arm)',
      (silentShow?.status === 'shown' || silentShow?.status === 'requested') && silentRequest?.data?.cluster === 'gnosis' && silentReplies.length === 0,
      JSON.stringify({ show: silentShow?.status ?? null, request: silentRequest?.data ?? null, replies: silentReplies.length }).slice(0, 260))
    // **THE FLOOR IS THE FROM-BEFORE CLOCK, AND THE REQUEST→ANSWER LATENCY IS REPORTED** (measured this pass): the view's
    // 3000 ms timer starts at ITS OWN emit, while the request row's `at` is the JOURNAL's stamp of that emission — this
    // pass's extra module work (the service-state subscription and the settings paint) widened the journal's delivery
    // latency enough to read 2,171 ms between the stamp and the settle on a 3,000 ms timer, i.e. the stamp is LATER than the
    // emit and the subtraction is no longer a lower bound. The row's claim — the consumer waits the whole timeout and then
    // NAMES the absence — is pinned by the from-before clock (which can only over-count) plus the two semantic members; the
    // request-row delta stays on the answer and on the NOTE above so a regression that answered EARLY is still visible.
    check('no reply inside ~3000 ms marks the engine UNAVAILABLE with reason no-reply (the consumer-side honesty D-57 owes)',
      silentRead?.clusters?.engineState === 'unavailable' && silentRead?.clusters?.engineReason === 'no-reply'
        && silentRead?.clusters?.engine?.wikis === 0
        && silentElapsed >= CLUSTER_ASK_TIMEOUT_MS - 100
        && (typeof silentAnsweredAfter !== 'number' || silentAnsweredAfter <= CLUSTER_ASK_TIMEOUT_MS + 5_000),
      JSON.stringify({ clusters: silentRead?.clusters ?? null, elapsedMs: silentElapsed, answeredAfterMs: silentAnsweredAfter, timeoutMs: CLUSTER_ASK_TIMEOUT_MS }).slice(0, 320))
    const silentHtml = await waitView((html) => /engine: unavailable \(no-reply\)/.test(statusText(html)), 8_000)
    check('the status line says the engine is unavailable and names no-reply',
      /engine: unavailable \(no-reply\)/.test(statusText(silentHtml)), statusText(silentHtml).slice(0, 220))

    // (2) THE LATE REPLY: the answer lands after the timeout. It must STILL adopt — and until it does, the view keeps
    // saying `no-reply` (the row above and this one are the same turn read twice, before and after the answer).
    await armFixture('slow', 4_200)
    const lateMark = await mark()
    await showGraph()
    const lateRequest = (await waitRows(lateMark, REQUEST_NAME, () => true, 6_000))[0]
    // THE WINDOW: the timeout is ~3000 ms and the fixture's answer lands at 4200 ms, so the read at 3200 ms must already
    // say `no-reply` and must NOT yet carry the cluster (the answer is late, not early).
    await sleep(3_200)
    const beforeLate = await readGraph()
    check('until the answer lands the timeout stands (a late answer is not invented early)',
      lateRequest !== undefined && beforeLate?.clusters?.engineState === 'unavailable' && beforeLate?.clusters?.engineReason === 'no-reply' && beforeLate?.clusters?.engine?.wikis === 0,
      JSON.stringify({ request: lateRequest?.data ?? null, clusters: beforeLate?.clusters ?? null }).slice(0, 300))
    const lateReply = (await waitRows(lateMark, REPLY_NAME, (row) => row.data?.requestId === lateRequest?.data?.requestId, 10_000))[0]
    let adopted = null
    for (let attempt = 0; attempt < 40; attempt += 1) {
      adopted = await readGraph()
      if (adopted?.clusters?.engineState === 'ok') break
      await sleep(250)
    }
    check('a LATE reply is still adopted (a late answer is not discarded)',
      lateReply !== undefined && adopted?.clusters?.engineState === 'ok' && adopted?.clusters?.engine?.wikis === 2
        && adopted?.clusters?.engine?.documents === 3 && adopted?.counts?.nodes === corpusDocs + 5,
      JSON.stringify({ reply: lateReply?.data?.counts ?? null, clusters: adopted?.clusters ?? null, counts: adopted?.counts ?? null }).slice(0, 320))
    const adoptedHtml = await waitView((html) => /id="graph-node-wiki|class="[^"]*graph-node-wiki/.test(html) && /data-label="contains"/.test(html), 10_000)
    const wikiNodes = [...adoptedHtml.matchAll(/<[^>]*class="[^"]*graph-node-wiki[^"]*"[^>]*>/g)].length
    const engineNodes = [...adoptedHtml.matchAll(/<[^>]*class="[^"]*graph-node-engine[^"]*"[^>]*>/g)].length
    const containsEdges = [...adoptedHtml.matchAll(/<[^>]*data-label="contains"[^>]*>/g)].length
    check('the adopted cluster is AUTHORED: wiki nodes, engine document nodes and containment edges, each its own class',
      wikiNodes === 2 && engineNodes === 3 && containsEdges === 3
        && /id="graph-node-fx-wiki-0"[^>]*style="[^"]*width:\s*150px[^"]*height:\s*56px/.test(adoptedHtml),
      JSON.stringify({ wikiNodes, engineNodes, containsEdges, sample: (/<[^>]*id="graph-node-fx-wiki-0"[^>]*>/.exec(adoptedHtml) ?? [''])[0].slice(0, 200) }).slice(0, 320))
    check('the status line names the engine counts',
      /engine: 2 wikis, 3 documents/.test(statusText(adoptedHtml)), statusText(adoptedHtml).slice(0, 240))
    const adoptedTargets = await call('provident.list_targets', {})
    const adoptedIds = new Set((adoptedTargets.nodes ?? []).map((node) => node.cssId ?? node.propsId).filter(Boolean))
    check('every engine element is an authored list_targets row (a wiki node, a document node and the containment edge)',
      adoptedIds.has('graph-node-fx-wiki-0') && adoptedIds.has('graph-node-fx-doc-0') && adoptedIds.has('graph-edge-0'),
      JSON.stringify({ wiki: adoptedIds.has('graph-node-fx-wiki-0'), document: adoptedIds.has('graph-node-fx-doc-0'), edge: adoptedIds.has('graph-edge-0') }).slice(0, 240))
    await call('module:provident-graph-view.graph_read', {})

    // (3) THE MERGED CAPS: a 70-wiki / 205-document answer is capped ON ADOPTION (60 + 120) and the MERGED graph is
    // capped at the paint bound (120 nodes), with `counts` naming the full size and the status line saying truncated.
    await armFixture('big', 80)
    const bigMark = await mark()
    await showGraph()
    // THE JOURNAL CANNOT CARRY THIS ANSWER (a 275-node reply projects as '[over-cap]', the broker journal's 2048-char
    // bound), so the arm is proven where it lands: the ADOPTION's capped counts.
    const bigReplyRows = await waitRows(bigMark, REPLY_NAME, () => true, 10_000)
    let capped = null
    for (let attempt = 0; attempt < 40; attempt += 1) {
      capped = await readGraph()
      if (capped?.clusters?.engine?.wikis === 60) break
      await sleep(250)
    }
    check('the requester caps the adopted cluster (60 wikis + 120 documents) and says the answer was cut',
      bigReplyRows.length === 1 && capped?.clusters?.engine?.wikis === 60 && capped?.clusters?.engine?.documents === 120
        && capped?.clusters?.engine?.truncated === true,
      JSON.stringify({ replies: bigReplyRows.length, journal: bigReplyRows[0]?.data ?? null, engine: capped?.clusters?.engine ?? null }).slice(0, 300))
    check('the MERGED graph is capped at 120 nodes / 240 edges, with counts naming the FULL size',
      capped?.nodes?.length === 120 && capped?.truncated === true && capped?.counts?.nodes === corpusDocs + 180 && capped?.counts?.edges === baseEdges + 120,
      JSON.stringify({ listed: capped?.nodes?.length, counts: capped?.counts ?? null, edges: capped?.edges?.length, truncated: capped?.truncated ?? null }).slice(0, 320))
    const cappedHtml = await waitView((html) => /truncated/.test(statusText(html)), 10_000)
    check('the status line says the merged graph is truncated',
      /truncated/.test(statusText(cappedHtml)), statusText(cappedHtml).slice(0, 240))
    const cappedPayload = await call('provident.get_rendered_html', {})
    const cappedBytes = JSON.stringify(cappedPayload).length
    console.log(`[verify] cluster-channel merged payload: renderedHtml=${typeof cappedPayload.renderedHtml === 'string' ? cappedPayload.renderedHtml.length : -1} ssrHtml=${typeof cappedPayload.ssrHtml === 'string' ? cappedPayload.ssrHtml.length : -1} payload=${cappedBytes} truncated=${String(cappedPayload.truncated ?? false)} (guard 1000000, working bound 900000)`)
    check('the merged cluster keeps the agent read under the 900 KB working bound (why the caps exist)',
      cappedPayload.truncated !== true && typeof cappedPayload.renderedHtml === 'string' && cappedBytes < 900_000,
      `payload=${cappedBytes} truncated=${String(cappedPayload.truncated ?? false)}`)

    // (4) CORRELATION, NEGATIVELY: a reply whose requestId NO request carried is not a broadcast — the adopted cluster
    // must not move. (This is the "stubbed requestId" arm: an answer the view never asked for.)
    await armFixture('stub', 80)
    const stubMark = await mark()
    await showGraph()
    await waitRows(stubMark, REPLY_NAME, () => true, 8_000)
    await sleep(900)
    const stubRead = await readGraph()
    check('a reply carrying an UNKNOWN requestId is ignored (correlation, not a broadcast)',
      stubRead?.clusters?.engine?.wikis === 60 && stubRead?.clusters?.engine?.documents === 120,
      JSON.stringify(stubRead?.clusters?.engine ?? null).slice(0, 280))
  } catch (error) {
    failures.push('cluster-channel')
    console.error(`[verify] cluster-channel phase: ${error instanceof Error ? error.stack : String(error)}`)
  } finally {
    try { await client?.close() } catch { /* the app exits on stdin end */ }
    await sleep(400)
    rmSync(dir, { recursive: true, force: true })
  }
}

await main()
await clusterChannelPhase()

// THE VERDICT IS THE WHOLE RUN'S: the main suite and the throwaway cluster-channel phase share one `failures` list, so a
// red arm in either is named here (and the exit code is the one the gate reads).
if (failures.length > 0) {
  console.error(`\n[verify] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
