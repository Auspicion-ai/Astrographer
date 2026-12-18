// scripts/verify-release-021.mjs — **THE `provident-electron@0.2.1` CLAIMS, MEASURED ON THIS APP** (P21; FR-22/23/24).
//
// The release *claims* to answer three foundation requests. This battery is the measurement that decides whether it does,
// not a demonstration that the API exists: every row below is written so that it FAILS if the claim is false, and the row's
// label names the claim rather than the mechanism. Two boots are needed, and each boot has a reason:
//
//   boot A (fresh profile, the shared bearer seeded where the profile is created)
//     FR-24  · the admin panel ISSUES an agent token and paints only the outcome (no bearer in the DOM, `P4`);
//            · a token SCOPED to `data` lists `provident.data.*` and no `provident.code.*` (the `P1` ask, measured on
//              `tools/list` — the release filters the SET, so an out-of-scope name is absent, never present-and-refusing);
//            · an issue and a revoke each append a row to `auth/audit.jsonl` (`P3`);
//            · a presented-but-unknown bearer answers 401 naming `unknown bearer`, and a credential-less request on a
//              token-carrying profile answers 401 naming `missing bearer` (`P10`);
//     FR-22  · the storage door's record is REPLACED, not rewritten in place (a new inode; a reader holding the old fd keeps
//              the old whole body), no `.tmp` survives, and a concurrent reader never sees a partial record;
//            · a refusal is a RESOLVED VALUE the consumer can see (`storage-body-refused` at the 1 MiB bound) — the ask's
//              "reject or say it is a value", and the reason `commitDurable`'s `status === 'answered'` check is unchanged;
//     FR-23  · a DECLARED stage page's apply emits its `stage-rendered` descriptor — read from the RENDERER console, because a
//              module CLIENT's `ctx.log` never reaches the process's stderr (D-89), and the stage logs its settle from the client;
//            · `provident.dispatch` resolves an id `list_targets` reports in-tree, repeatedly, and an unresolvable id still
//              answers the same NAMED failure (a tool error result) the documented retry keys on;
//            · `render.mount` accepts an AUTHORED DESCENDANT of the module's own pane body (the settings status paint lands in
//              an authored group inside the declared body — the D-69 workaround removed);
//   boot B (the SAME profile — NOT rebuilt: the point is the record boot A wrote — plus an env-seeded credential)
//     FR-24  · an ISSUED token (origin `issued`, digest at rest) authenticates after a restart — the `P2` persistence ask;
//            · a REVOKED token stays revoked after the restart;
//            · `PROVIDENT_AGENT_TOKEN`/`_ROLES`/`_GROUPS` mint an unattended scoped credential at boot (the other half of `P2`).
//
// LAYER (RCA-12): the ASSEMBLED-APP layer — MCP over HTTP + CDP for the DOM rows + the profile's own files for the durable
// evidence. A node-suite green could not answer any of these: the scope/token/audit/paint rows need the panel's DOM, the
// storage rows need the real filesystem, and the descriptor row needs the real composition.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders } from './lib.mjs'
import { spawn } from 'node:child_process'
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, rmSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const CAPS = declareCapabilities('verify-release-021', { transport: 'http', dom: 'cdp', guard: 'child' })
void CAPS

// Q5=C: DECLARED, not defaulted. `data` is what the scope row needs; `module`+`code` are the foundation's invocation gate for
// any module tool (`edit_set_content`, the corpus writes below), so the shared bearer keeps them.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const PROFILE = '/tmp/opencode/verify-release-021'
const MCP_A = 3846
const CDP_A = 9360
const MCP_B = 3847
const SCOPED_GROUPS = ['data']

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => { if (ok) pass(label, extra); else fail(label, extra); return ok }
const short = (value, size = 300) => JSON.stringify(value ?? null).slice(0, size)
const sha256 = (text) => createHash('sha256').update(text).digest('hex')

const CORPUS_FILE = join(PROFILE, 'modules', 'astrographer-corpus', 'corpus', 'corpus.json')
const AGENTS_FILE = join(PROFILE, 'auth', 'agents.json')
const AUDIT_FILE = join(PROFILE, 'auth', 'audit.jsonl')

const initialize = {
  jsonrpc: '2.0', id: 1, method: 'initialize',
  params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'release-021-probe', version: '0' } },
}

/** The listener's own answer to ONE POST: the status the gate gives a request, before any tool is named. */
async function post(port, headers = {}) {
  const answer = await fetch(`http://127.0.0.1:${port}/mcp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify(initialize),
  })
  return { status: answer.status, text: await answer.text() }
}

/** The published tool names a connection with a given credential receives. */
async function toolsOf(port, headers) {
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'release-021-tools', version: '0' })
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`), headers === undefined ? {} : { requestInit: { headers } }))
    return (await client.listTools()).tools.map((tool) => tool.name)
  } finally {
    try { await client.close() } catch { /* the app owns the exit */ }
  }
}

/** One boot: the child, its stderr, an MCP caller on the shared bearer, and a CDP evaluator for the DOM rows. */
async function boot({ profile, mcpPort, cdpPort, env = {}, grant, token }) {
  rmSync(profile, { recursive: true, force: true })
  mkdirSync(profile, { recursive: true })
  ensureProfileGrant(join(profile, 'provident-security.json'), grant, token)
  const stderr = []
  const child = guardChild(spawn(electronBinary(), [
    ROOT,
    `--provident-user-data=${profile}`,
    '--app-namespace=rag',
    '--mcp-transport=http',
    `--mcp-port=${mcpPort}`,
    `--remote-debugging-port=${cdpPort}`,
  ], { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }))
  child.stderr?.on('data', (chunk) => { for (const line of String(chunk).split('\n')) if (line.trim() !== '') stderr.push(line) })
  child.stdout?.on('data', (chunk) => { for (const line of String(chunk).split('\n')) if (line.trim() !== '') stderr.push(line) })

  let ws = null
  let nextId = 1
  const pending = new Map()
  // **THE MODULE CLIENT'S OWN LOGS ARE A RENDERER-CONSOLE FACT** (measured): `ctx.log` in a module's CLIENT half writes to the
  // renderer's console, never to the main process's stderr. The declared-page descriptor row reads that console, so CDP's
  // Runtime domain is enabled and every console call is kept.
  const consoleLines = []
  let evaluates = 0
  const connectCdp = async () => {
    for (let attempt = 0; attempt < 240; attempt += 1) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json()
        const page = list.find((target) => target.type === 'page')
        if (page !== undefined) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
      } catch { /* not up yet */ }
      await sleep(250)
    }
    if (ws === null) throw new Error(`no CDP page on ${cdpPort}`)
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); return }
      if (message.method === 'Runtime.consoleAPICalled') {
        const text = (message.params?.args ?? []).map((argument) => (argument.value !== undefined
          ? String(argument.value)
          : (argument.preview?.properties ?? []).map((property) => `${property.name}:${property.value}`).join(','))).join(' ')
        consoleLines.push(`${String(message.params?.type ?? 'log')}: ${text}`)
      }
      if (message.method === 'Runtime.exceptionThrown') {
        consoleLines.push(`EXCEPTION: ${String(message.params?.exceptionDetails?.exception?.description ?? message.params?.exceptionDetails?.text ?? '')}`)
      }
    }
    await send('Runtime.enable')
  }
  const send = (method, params = {}) => {
    const id = nextId
    nextId += 1
    return new Promise((resolve) => { pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })) })
  }
  const evaluate = async (expression) => {
    evaluates += 1
    return (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value
  }
  const waitListener = async (boundMs = 120_000) => {
    const deadline = Date.now() + boundMs
    let last = ''
    while (Date.now() < deadline) {
      try { return await post(mcpPort, authHeaders()) } catch (error) { last = String(error?.message ?? error) }
      await sleep(400)
    }
    throw new Error(`the MCP listener on ${mcpPort} never answered inside ${boundMs} ms — ${last}`)
  }
  const connect = async () => {
    const { Client } = await sdkImport('client/index.js')
    const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
    const client = new Client({ name: 'release-021', version: '0' })
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${mcpPort}/mcp`), { requestInit: { headers: authHeaders() } }))
    const call = async (name, args) => {
      const answer = await client.callTool({ name, arguments: args ?? {} })
      const text = answer?.content?.[0]?.text
      try { return JSON.parse(text) } catch { return { status: 'unparsed', text: String(text) } }
    }
    // **A TOOL ERROR IS A RESULT, NOT A THROW**: the SDK answers `isError: true` with the door's own text, so a row that reads
    // a refusal must read the RESULT (the consumer's `textOf` is what turns it into an exception).
    const callRaw = async (name, args) => {
      const answer = await client.callTool({ name, arguments: args ?? {} })
      return { isError: answer?.isError === true, text: String(answer?.content?.[0]?.text ?? '') }
    }
    return { client, call, callRaw }
  }
  const stop = async () => {
    try { ws?.close() } catch { /* ignore */ }
    try { child.kill('SIGTERM') } catch { /* already gone */ }
    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (child.exitCode !== null || child.signalCode !== null) break
      await sleep(100)
    }
    await sleep(400)
  }
  return { child, stderr, consoleLines, connectCdp, evaluate, waitListener, connect, stop, evaluates: () => evaluates }
}

/** A profile file's mode, as a permission number (0600 is what the release promises for the credential and the audit trail). */
const modeOf = (path) => statSync(path).mode & 0o777
const auditRows = () => {
  if (!existsSync(AUDIT_FILE)) return []
  return readFileSync(AUDIT_FILE, 'utf8').split('\n').filter((line) => line.trim() !== '').map((line) => {
    try { return JSON.parse(line) } catch { return { act: 'unparsable', line } }
  })
}
const agentsFile = () => {
  try { return JSON.parse(readFileSync(AGENTS_FILE, 'utf8')) } catch { return null }
}
/** A durable write's receipt is POLLED (D-61's rule), never a fixed sleep: `rag_health.lastWrite` is the module's own answer. */
async function awaitWrite(call, above) {
  let last = null
  for (let attempt = 0; attempt < 120; attempt += 1) {
    last = await call('module:astrographer-corpus.rag_health', {})
    const write = last?.lastWrite ?? {}
    if (write.ok === true && Number(write.revision) > above) return write
    if (write.ok === false && typeof write.at === 'number' && write.at > 0) return write
    await sleep(100)
  }
  return last?.lastWrite ?? null
}

/** A corpus mutation, RETRIED on `corpus-busy` only (D-82's documented grace: the gate is a grace, never a disable). Any
 *  other answer — an `applied`, or the refusal this battery is measuring — is returned to the caller unchanged. */
async function writeDoc(call, documentId, body, attempts = 12) {
  let last = null
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    last = await call('module:astrographer-corpus.edit_set_content', { documentId, body })
    if (last?.reason !== 'corpus-busy') return last
    await sleep(120)
  }
  return last
}

const token = perRunToken()
const headers = authHeaders()
let bootA = null
let bootB = null
let apiA = null
let apiB = null
let issuedPersist = null

try {
  // =====================================================================================================================
  // BOOT A — FR-24's panel/scope/audit/401 asks, then FR-22's storage door and FR-23's three seams
  // =====================================================================================================================
  console.log(`[release-021] boot A — a fresh profile carrying the shared bearer (profile: ${PROFILE}, mcp ${MCP_A}, cdp ${CDP_A})`)
  bootA = await boot({ profile: PROFILE, mcpPort: MCP_A, cdpPort: CDP_A, grant: GRANT, token })
  await bootA.waitListener()
  await bootA.connectCdp()
  apiA = await bootA.connect()
  const callA = apiA.call
  // The composition settles its landing row a beat after the modules load (D-81); the rows below start from a settled app.
  await sleep(11_000)

  // ---- FR-24 (P4) + (P1): THE PANEL ISSUES, AND PAINTS ONLY THE OUTCOME -----------------------------------------------
  const opened = await bootA.evaluate('window.provident.auth.openAdmin()')
  let panelReady = false
  for (let attempt = 0; attempt < 80; attempt += 1) {
    panelReady = (await bootA.evaluate(`(() => { const host = document.getElementById('auth-admin-host'); return host !== null && host.getAttribute('data-open') === 'true' && document.getElementById('auth-admin-token-issue') !== null })()`)) === true
    if (panelReady) break
    await sleep(150)
  }
  check('FR-24 P4: the admin panel opens (the operator\'s issue control stands) — the issue path is reachable without a session setup on an `open` profile', opened === true && panelReady, short({ opened, panelReady }))

  // THE PANEL'S OWN ISSUE PATH: the label + the scope go into the authored inputs, then the authored button's real click
  // runs the panel's handler. The value it paints is what the DOM-isolation claim is about.
  await bootA.evaluate(`(() => {
    const label = document.getElementById('auth-admin-token-label'); if (label) label.value = 'p21-panel';
    const groups = document.getElementById('auth-admin-token-groups'); if (groups) groups.value = ${JSON.stringify(SCOPED_GROUPS.join(','))};
    const days = document.getElementById('auth-admin-token-days'); if (days) days.value = '';
    return true
  })()`)
  await bootA.evaluate(`(() => { const button = document.getElementById('auth-admin-token-issue'); if (button) button.click(); return true })()`)
  let paintedOut = ''
  for (let attempt = 0; attempt < 120; attempt += 1) {
    paintedOut = (await bootA.evaluate(`(() => { const out = document.getElementById('auth-admin-token-out'); return out === null ? '' : String(out.textContent || '') })()`)) ?? ''
    if (/copied/i.test(paintedOut)) break
    await sleep(150)
  }
  check('FR-24 P4: the panel\'s issue paints the OUTCOME (the clipboard sentence), never the bearer',
    /Token (copied to the clipboard|issued but NOT copied)/.test(paintedOut), short(paintedOut))
  check('FR-24 P4: `#auth-admin-token-out` holds no token-shaped value (0.2.0 wrote `answer.issued.token` there)',
    !/[A-Za-z0-9_-]{40,}/.test(paintedOut), short(paintedOut))
  const afterPanelIssue = agentsFile()
  const panelRow = (afterPanelIssue?.tokens ?? []).find((row) => row.label === 'p21-panel')
  check('FR-24 P3/P1: the panel-issued record is PERSISTED with its scope and an `issued` origin (a digest, no plaintext)',
    panelRow !== undefined && panelRow.origin === 'issued' && Array.isArray(panelRow.groups)
      && panelRow.groups.length === SCOPED_GROUPS.length && SCOPED_GROUPS.every((group) => panelRow.groups.includes(group))
      && /^[0-9a-f]{64}$/.test(String(panelRow.hash)),
    short(panelRow))

  // A KNOWN-PLAINTEXT TOKEN FROM THE SAME ISSUE PATH (the bridge the panel itself calls), so the DOM grep has a needle.
  const issuedKnown = await bootA.evaluate(`window.provident.auth.issueAgentToken('p21-known', { groups: ${JSON.stringify(SCOPED_GROUPS)} })`)
  const knownToken = issuedKnown?.issued?.token
  const knownId = issuedKnown?.issued?.id
  check('FR-24 P1: an issue with a scope answers `answered` carrying the groups it was given and the session roles',
    issuedKnown?.status === 'answered' && typeof knownToken === 'string' && knownToken.length > 20 && typeof knownId === 'string'
      && Array.isArray(issuedKnown?.issued?.groups) && SCOPED_GROUPS.every((group) => issuedKnown.issued.groups.includes(group))
      && Array.isArray(issuedKnown?.issued?.roles) && issuedKnown.issued.roles.includes('admin'),
    short({ status: issuedKnown?.status, id: knownId, groups: issuedKnown?.issued?.groups, roles: issuedKnown?.issued?.roles }))

  // RE-OPEN SO THE PANEL RENDERS ITS TOKEN LIST WITH THE NEW RECORD, THEN GREP THE WHOLE PANEL DOM FOR THE PLAINTEXT.
  await bootA.evaluate('window.provident.auth.openAdmin()')
  await sleep(900)
  const domHasToken = await bootA.evaluate(`(() => {
    const token = ${JSON.stringify(String(knownToken ?? ''))};
    const host = document.getElementById('auth-admin-host');
    const html = document.documentElement.outerHTML;
    const out = document.getElementById('auth-admin-token-out');
    return {
      inDocument: token !== '' && html.indexOf(token) >= 0,
      inPanel: host !== null && token !== '' && host.outerHTML.indexOf(token) >= 0,
      inOut: out !== null && token !== '' && String(out.textContent || '').indexOf(token) >= 0,
      outText: out === null ? '' : String(out.textContent || '')
    }
  })()`)
  check('FR-24 P4: after an issue the issued bearer is in NO node (`document.outerHTML`, the panel subtree and `#auth-admin-token-out`)',
    domHasToken?.inDocument === false && domHasToken?.inPanel === false && domHasToken?.inOut === false,
    short({ inDocument: domHasToken?.inDocument, inPanel: domHasToken?.inPanel, inOut: domHasToken?.inOut, outText: domHasToken?.outText }))

  // ---- FR-24 (P1): THE SCOPE IS THE PUBLISHED SET ---------------------------------------------------------------
  const scopedList = await toolsOf(MCP_A, { authorization: `Bearer ${String(knownToken)}` })
  const providentNames = scopedList.filter((name) => name.startsWith('provident.')).sort()
  const dataNames = providentNames.filter((name) => name.startsWith('provident.data.'))
  check('FR-24 P1: a `data`-scoped token\'s `tools/list` carries the data tools (`provident.data.write`)',
    dataNames.length >= 5 && scopedList.includes('provident.data.write'), dataNames.join(', '))
  check('FR-24 P1: and it DENIES `code` — no `provident.code.*` name is published at all (absent, not present-and-refused)',
    scopedList.every((name) => !name.startsWith('provident.code.')), providentNames.join(', '))
  check('FR-24 P1: the scope also drops `dispatch`, the broker journal and every `module:` tool (the group is the granularity)',
    !scopedList.includes('provident.dispatch') && !scopedList.includes('provident.broker.journal')
      && scopedList.every((name) => !name.startsWith('module:')),
    short(providentNames))
  const scopedDataCall = await (async () => {
    const { Client } = await sdkImport('client/index.js')
    const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
    const client = new Client({ name: 'release-021-scoped', version: '0' })
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${MCP_A}/mcp`), { requestInit: { headers: { authorization: `Bearer ${String(knownToken)}` } } }))
      const answer = await client.callTool({ name: 'provident.data.read', arguments: { path: ['workspace'] } })
      try { return JSON.parse(answer.content[0].text) } catch { return { status: 'unparsed' } }
    } finally { try { await client.close() } catch { /* the app owns the exit */ } }
  })()
  check('FR-24 P1: the scoped token can actually CALL what its list names (`provident.data.read` answers)',
    scopedDataCall?.status !== 'unparsed' && scopedDataCall?.status !== 'error', short(scopedDataCall).slice(0, 200))

  // ---- FR-24 (P10): A NAMED 401, NOT 200-AS-GUEST ------------------------------------------------------------------
  const wrong = await post(MCP_A, { authorization: 'Bearer not-a-token-this-profile-knows' })
  check('FR-24 P10: a presented-but-unknown bearer answers 401 naming `unknown bearer` (not a 200 guest surface)',
    wrong.status === 401 && /unknown bearer/.test(wrong.text), `${wrong.status} ${wrong.text.slice(0, 160)}`)
  const missing = await post(MCP_A)
  check('FR-24 P10: a credential-less request on a token-carrying profile answers 401 naming `missing bearer`',
    missing.status === 401 && /missing bearer/.test(missing.text), `${missing.status} ${missing.text.slice(0, 160)}`)

  // ---- FR-24 (P3): ISSUE AND REVOKE EACH LEAVE A ROW ---------------------------------------------------------------
  const rowsAfterIssue = auditRows()
  const issueRows = rowsAfterIssue.filter((row) => row.act === 'agent.issue' && row.outcome === 'ok')
  check('FR-24 P3: an issue appends an `agent.issue` row to `auth/audit.jsonl` (actor, id, label, groups, timestamp)',
    issueRows.length >= 2 && issueRows.every((row) => typeof row.at === 'string' && typeof row.id === 'string')
      && issueRows.some((row) => row.label === 'p21-known' && Array.isArray(row.groups))
      && auditRows().every((row) => typeof row === 'object') && existsSync(AUDIT_FILE) && modeOf(AUDIT_FILE) === 0o600,
    short(issueRows.map((row) => ({ act: row.act, id: row.id, label: row.label, groups: row.groups, outcome: row.outcome }))))
  // THE REVOKE RIDES THE PANEL'S OWN BUTTON (the operator's act, not a private bridge call).
  await bootA.evaluate('window.provident.auth.openAdmin()')
  await sleep(700)
  const revokeClicked = await bootA.evaluate(`(() => { const button = document.getElementById('auth-admin-revoke-${String(knownId)}'); if (!button) return false; button.click(); return true })()`)
  let revokeRow = null
  for (let attempt = 0; attempt < 60; attempt += 1) {
    revokeRow = auditRows().find((row) => row.act === 'agent.revoke' && row.id === knownId && row.outcome === 'ok')
    if (revokeRow !== undefined) break
    await sleep(150)
  }
  check('FR-24 P3: a revoke appends an `agent.revoke` row naming the id it removed',
    revokeClicked === true && revokeRow !== undefined && typeof revokeRow.at === 'string', short({ revokeClicked, revokeRow }))
  const afterRevoke = await post(MCP_A, { authorization: `Bearer ${String(knownToken)}` })
  check('FR-24 P3: the revoked credential is refused at once (401) — the revoke is an act, not a list edit',
    afterRevoke.status === 401, `${afterRevoke.status} ${afterRevoke.text.slice(0, 120)}`)

  // ---- FR-24 (P2): A TOKEN SURVIVES THE RESTART (issued here, read back in boot B) ---------------------------------
  const issuedForRestart = await bootA.evaluate(`window.provident.auth.issueAgentToken('p21-persist', { groups: ${JSON.stringify(SCOPED_GROUPS)}, expiresInDays: 2 })`)
  issuedPersist = { id: issuedForRestart?.issued?.id, token: issuedForRestart?.issued?.token }
  check('FR-24 P2: a second scoped issue carries an EXPIRY (the `expiresInDays` half of the ask)',
    issuedForRestart?.status === 'answered' && typeof issuedForRestart?.issued?.expiresAt === 'string'
      && Date.parse(issuedForRestart.issued.expiresAt) > Date.now(),
    short({ id: issuedPersist.id, expiresAt: issuedForRestart?.issued?.expiresAt }))
  const agentsNow = agentsFile()
  const persistedRow = (agentsNow?.tokens ?? []).find((row) => row.id === issuedPersist.id)
  check('FR-24 P2: the issuance record is PERSISTED as a sha256 digest at 0600, and the plaintext is nowhere in the file',
    persistedRow !== undefined && persistedRow.hash === sha256(`${String(issuedPersist.id)}\u0000${String(issuedPersist.token)}`)
      && readFileSync(AGENTS_FILE, 'utf8').indexOf(String(issuedPersist.token)) < 0 && modeOf(AGENTS_FILE) === 0o600,
    short({ file: AGENTS_FILE, mode: modeOf(AGENTS_FILE).toString(8), id: persistedRow?.id, origin: persistedRow?.origin, label: persistedRow?.label }))

  // ---- FR-22: THE STORAGE DOOR — ATOMIC WRITE + AN OBSERVABLE REFUSAL ----------------------------------------------
  let health = await callA('module:astrographer-corpus.rag_health', {})
  const revisionBase = Number(health?.revision ?? 0)
  const firstBody = `atomic probe A ${'a'.repeat(300_000)}`
  const inodeBefore = statSync(CORPUS_FILE).ino
  const beforeBody = readFileSync(CORPUS_FILE, 'utf8')
  // A READER'S FD, OPENED BEFORE THE WRITE: after a RENAME it still describes the OLD file; after an IN-PLACE write the same
  // fd describes the mutated bytes. This is the deterministic half of "the record is replaced, not rewritten".
  const heldFd = openSync(CORPUS_FILE, 'r')
  const heldBytes = statSync(CORPUS_FILE).size
  const firstWriteAnswer = await writeDoc(callA, 'architecture', firstBody)
  const firstReceipt = await awaitWrite(callA, revisionBase)
  const inodeAfter = statSync(CORPUS_FILE).ino
  const replaced = JSON.parse(readFileSync(CORPUS_FILE, 'utf8'))
  const replacementBody = (replaced?.documents ?? []).find((doc) => doc?.id === 'architecture')?.body ?? ''
  const dirEntries = readdirSync(join(PROFILE, 'modules', 'astrographer-corpus', 'corpus'))
  check('FR-22: a durable write is a RENAME — the record stands on a NEW inode (in-place `writeFile` cannot change one)',
    firstWriteAnswer?.status === 'applied' && firstReceipt?.ok === true && inodeAfter !== inodeBefore && statSync(CORPUS_FILE).size > 0,
    short({ answer: firstWriteAnswer?.status, inodeBefore, inodeAfter, receipt: firstReceipt }))
  check('FR-22: the replacement is WHOLE (the envelope parses and carries the new revision and the body just written)',
    replaced?.version === 1 && Number(replaced?.revision) > revisionBase && replacementBody === firstBody,
    short({ version: replaced?.version, revision: replaced?.revision, bodyLength: replacementBody.length }))
  const heldBuffer = Buffer.alloc(heldBytes)
  const heldRead = readSync(heldFd, heldBuffer, 0, heldBytes, 0)
  closeSync(heldFd)
  const heldText = heldBuffer.subarray(0, heldRead).toString('utf8')
  let heldParsed = null
  try { heldParsed = JSON.parse(heldText) } catch { heldParsed = null }
  check('FR-22: a reader holding the OLD fd still reads the OLD WHOLE record (the live file was never truncated in place)',
    heldParsed !== null && heldParsed.revision === JSON.parse(beforeBody).revision && heldText !== readFileSync(CORPUS_FILE, 'utf8'),
    short({ heldRevision: heldParsed?.revision, liveRevision: replaced?.revision, heldBytes: heldRead }))
  check('FR-22: no `.tmp` sibling survives the write (the temp is removed by the rename, not left behind)',
    dirEntries.every((name) => !name.endsWith('.tmp')), short(dirEntries))

  // A CONCURRENT READER ACROSS MANY LARGE WRITES: under an in-place write the truncate window is observable as an empty or
  // partial record; under rename a reader sees the old file or the new one and nothing in between.
  let reads = 0
  let partials = 0
  let reading = true
  const reader = setInterval(() => {
    if (!reading) return
    reads += 1
    try {
      const text = readFileSync(CORPUS_FILE, 'utf8')
      const parsed = JSON.parse(text)
      if (!Array.isArray(parsed?.documents) || text.length < 1000) partials += 1
    } catch { partials += 1 }
  }, 2)
  let censusRevision = Number(replaced.revision)
  for (let index = 0; index < 10; index += 1) {
    await writeDoc(callA, 'architecture', `atomic census ${String(index)} ${'b'.repeat(450_000)}`)
    const receipt = await awaitWrite(callA, censusRevision)
    if (receipt?.ok === true) censusRevision = Number(receipt.revision)
  }
  reading = false
  clearInterval(reader)
  check('FR-22: a concurrent reader NEVER sees a torn record across 10 large writes (old-or-new, never a partial file)',
    partials === 0 && reads >= 20, short({ reads, partials, revision: censusRevision }))

  // THE REFUSAL: a body past the 1 MiB file bound. The door answers a VALUE; the module surfaces it; the live record stands.
  const beforeRefusal = readFileSync(CORPUS_FILE, 'utf8')
  const beforeRefusalHash = sha256(beforeRefusal)
  const refusalBody = `oversize ${'c'.repeat(1_100_000)}`
  const refusal = await writeDoc(callA, 'architecture', refusalBody)
  check('FR-22: a refusal past the 1 MiB bound is a RESOLVED VALUE the consumer sees (`storage-body-refused`, not a throw)',
    refusal?.status === 'refused' && refusal?.reason === 'corpus-write-failed' && /storage-body-refused/.test(String(refusal?.hostReason)),
    short(refusal).slice(0, 240))
  const afterRefusalHash = sha256(readFileSync(CORPUS_FILE, 'utf8'))
  check('FR-22: the refused write left the live file BYTE-IDENTICAL (no partial record, no truncation)',
    afterRefusalHash === beforeRefusalHash, short({ beforeRefusalHash: beforeRefusalHash.slice(0, 16), afterRefusalHash: afterRefusalHash.slice(0, 16) }))
  const restored = await callA('module:astrographer-corpus.rag_get_document', { documentId: 'architecture' })
  check('FR-22: the module restored its in-memory document — the oversize body was never adopted',
    typeof restored?.document?.body === 'string' && !String(restored.document.body).startsWith('oversize'), short({ length: restored?.document?.body?.length }))
  health = await callA('module:astrographer-corpus.rag_health', {})
  check('FR-22: the consumer\'s EXISTING check still matches the door (`lastWrite.ok === false` + the host reason) — `status === \'answered\'` needs no change',
    health?.lastWrite?.ok === false && /storage-body-refused/.test(String(health?.lastWrite?.hostReason)), short(health?.lastWrite))

  // ---- FR-23 (a): A DECLARED STAGE PAGE'S APPLY EMITS ITS DESCRIPTOR -----------------------------------------------
  // THE DESCRIPTOR IS THE MODULE'S SIGNAL: `provident-stage` subscribes to `stage-rendered` and logs its settle. A DECLARED
  // page (`stage-doc`, no runtime row) is the case 0.1.x never emitted for, so a line naming that template is the claim.
  // The editing mode is markdown FIRST (the surface row reads the editor's paint, and the read arm paints no markdown surface).
  const modeWritten = await callA('provident.data.write', { path: ['workspace'], value: { topK: 10, defaultDocumentId: '', stageMode: 'markdown' }, tier: 'file' })
  check('FR-23 §1 precondition: the workspace record carries the markdown mode (the arm whose surface the next row reads)',
    modeWritten?.status === 'committed', short(modeWritten).slice(0, 160))
  await sleep(600)
  // **THE SIGANL IS THE MODULE'S OWN SETTLE LOG, READ FROM THE RENDERER'S CONSOLE**: `provident-stage` subscribes to
  // `stage-rendered` and logs its settle; a client-half `ctx.log` writes to the RENDERER console (not the main process's
  // stderr — measured), so the console capture is the channel. `template stage-doc` names the DECLARED page (no runtime row).
  const settleRows = () => bootA.consoleLines.filter((line) => /stage-rendered-settle/.test(line))
  const beforeOpen = settleRows().length
  const navClicked = await bootA.evaluate(`(() => {
    const rows = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')]
    const row = rows.find((node) => node.textContent.trim() === 'Architecture')
    if (!row) return false
    row.click()
    return true
  })()`)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (settleRows().some((line) => /template stage-doc/.test(line))) break
    await sleep(100)
  }
  const declaredSettle = settleRows().filter((line) => /template stage-doc/.test(line))
  check('FR-23 §1: a DECLARED stage page\'s apply emits `stage-rendered` (`template stage-doc` — 0 events under 0.1.x)',
    navClicked === true && declaredSettle.length > 0,
    short({ navClicked, events: declaredSettle.length, first: declaredSettle[0] ?? '', beforeOpen }))
  // AND THE PAGE'S PAINT LANDS: the editor's surface carries the document body. **THE MODULE KEEPS its bounded re-settle**:
  // this row was measured with the timer REMOVED and `verify`'s W1/W2 rows then read a blank surface (the toggle's own
  // after-turn), so the descriptor is the signal for the COMPOSITION and not a replacement for the re-settle. The row proves
  // the paint, not the mechanism.
  let surfaceText = ''
  for (let attempt = 0; attempt < 100; attempt += 1) {
    surfaceText = (await bootA.evaluate(`(() => {
      const page = document.getElementById('stage-doc')
      const surface = (page ? page.querySelector('[id="editor-md-surface"]') : null) || document.getElementById('editor-md-surface')
      return surface === null ? '' : String(surface.textContent || '')
    })()`)) ?? ''
    if (/Architecture/.test(surfaceText) && surfaceText.length > 40) break
    await sleep(120)
  }
  const pageBody = String(restored?.document?.body ?? '')
  // THE BODY'S FIRST WORDS, MARKUP STRIPPED: the rendered surface's textContent is the document's text, so a match on the
  // opening phrase is a match on the PAINT (a blank surface has no text at all — the D-63 symptom).
  const phrase = pageBody.replace(/[#*`>_\-\[\]()]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 6).join(' ')
  check('FR-23 §1: the page\'s paint lands on the LIVE page (the editor surface holds the document body — the D-63 symptom is absent)',
    surfaceText.length > 40 && phrase.length > 12 && surfaceText.replace(/\s+/g, ' ').includes(phrase),
    short({ surface: surfaceText.slice(0, 90), phrase }))

  // ---- FR-23 (c): A MOUNT UNDER AN AUTHORED DESCENDANT OF THE PANE BODY -----------------------------------------
  // The settings pane AUTHORS an empty group INSIDE its declared body and every settings status paint mounts into it. Under
  // 0.1.x `ownership.ownsNode` admitted only the declared body itself, so this mount answered on the remembered intent and
  // nothing landed in the group. The row reads the DOM: the row the mount mints must be the GROUP's child.
  let mountShape = null
  for (let attempt = 0; attempt < 100; attempt += 1) {
    mountShape = await bootA.evaluate(`(() => {
      const row = document.getElementById('settings-pane-status')
      if (row === null) return null
      const group = document.getElementById('settings-pane-status-group')
      const body = document.getElementById('settings-list')
      return {
        text: String(row.textContent || ''),
        parentId: row.parentElement === null ? '' : String(row.parentElement.id || ''),
        groupParentId: group === null || group.parentElement === null ? '' : String(group.parentElement.id || ''),
        inDeclaredBody: body !== null && body.contains(row),
        groupExists: group !== null
      }
    })()`)
    if (mountShape !== null && mountShape.text !== '' && mountShape.groupExists === true) break
    // A PAINT IS WHAT RUNS THE MOUNT: the authored mode press repaints the pane's status through the same reader every open and
    // every mode write uses, so the poll drives the paint rather than waiting on a timer nobody promised.
    await bootA.evaluate(`(() => { const button = document.getElementById('settings-stage-mode-markdown'); if (button) button.click(); return true })()`)
    await sleep(600)
  }
  check('FR-23 §3: `render.mount` accepted an AUTHORED DESCENDANT of the pane body (the status row lands inside #settings-pane-status-group)',
    mountShape?.groupExists === true && mountShape?.parentId === 'settings-pane-status-group' && mountShape?.text !== '',
    short(mountShape))
  check('FR-23 §3: and the authored group stands inside the pane\'s DECLARED body (the mounted forest is a real descendant)',
    mountShape?.groupParentId === 'settings-list' && mountShape?.inDeclaredBody === true, short(mountShape))

  // ---- FR-23 (b): A DISPATCH OF AN IN-TREE ID RESOLVES ---------------------------------------------------------
  const targets = await callA('provident.list_targets', {})
  const dispatchId = 'settings-stage-mode-markdown'
  const listed = (targets?.nodes ?? []).find((node) => node.cssId === dispatchId)
  const dispatchAnswers = []
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const answer = await apiA.callRaw('provident.dispatch', { target: { kind: 'cssId', cssId: dispatchId }, event: 'click' })
    dispatchAnswers.push(answer.isError === true ? (/unresolved target/.test(answer.text) ? 'unresolved' : `error:${answer.text.slice(0, 40)}`) : 'resolved')
    await sleep(120)
  }
  check('FR-23 §2: `provident.dispatch` resolves an id `list_targets` reports IN-TREE, six times running',
    listed?.state === 'in-tree' && dispatchAnswers.every((answer) => answer === 'resolved'),
    short({ state: listed?.state, answers: dispatchAnswers }))
  // THE RETAINED WORKAROUND IS THE DOCUMENTED OBLIGATION: the 0.2.1 guide states the retry by `cssId`. A row proves the
  // failure our retry keys on is still the SAME NAMED one — so the obligation and the predicate cannot drift apart silently.
  // **A TOOL ERROR IS A RESULT** (`isError: true` + the door's text), which is the shape the consumer's own `textOf` throws on.
  const absent = await apiA.callRaw('provident.dispatch', { target: { kind: 'cssId', cssId: 'p21-no-such-node' }, event: 'click' })
  check('FR-23 §2: an unresolvable id still answers the SAME named failure (`unresolved target`) the documented retry keys on',
    absent.isError === true && /unresolved target/.test(absent.text), short(absent).slice(0, 200))

  // ---- P30-B: A PAINT'S SET ARRIVES AFTER ITS OWN APPLY (FR-23 §1's ORDER rule; `provident-electron@0.3.0`) ------------
  // THE DEFECT THE ORDER FIXES (`D-63`): `paintDocument` resolved the wire ids and delivered the editor set SYNCHRONOUSLY
  // after `author()`, i.e. against the OUTGOING layer — the DOM still held the previous apply's nodes, so the ids were live,
  // the editor painted into them, reported clean, and the apply's microtask then destroyed them and minted empty ones. The
  // surface went blank with no refusal anywhere. `0.3.0`'s descriptor names the AUTHORING module, addresses the PAGE
  // (`nodeId === pageId`) and carries the applied `revision`; the module now settles on THAT instead of on a timer.
  //
  // THE ROW READS THE STAGE'S OWN CONSOLE LINES, which carry the order intrinsically (a paint number on every line):
  //   paint-authored          paint <k> page <p> revision <r> status <s>
  //   stage-rendered-accepted paint <k> template <t> nodeId <n> revision <r> settle <true|false>
  //   surfaces-settle         paint <k> attempt <a> page <p> complete <bool>
  //   deliver-probe           paint <k> page <p> dead <n> [which <ids>] live {…}
  // RED on 0.2.1: the first settle for a paint PRECEDES every accepted descriptor for it (and the timer's settle is the one
  // that finally lands), and deliveries carry ids the page no longer has one microtask later.
  const lineOf = (pattern) => bootA.consoleLines
    .map((line, index) => ({ line, index }))
    .filter((entry) => pattern.test(entry.line))
  const paintRows = lineOf(/\bpaint-authored paint \d+ page /)
  const acceptedRows = lineOf(/\bstage-rendered-accepted paint \d+ /)
  const settleRowsAfter = lineOf(/\bsurfaces-settle paint \d+ /)
  const parsePaint = (line) => {
    const matched = /paint-authored paint (\d+) page (\S+) revision (\d+) status (\S+)/.exec(line)
    return matched === null ? null : { paint: Number(matched[1]), page: matched[2], revision: Number(matched[3]), status: matched[4] }
  }
  const parseAccepted = (line) => {
    const matched = /stage-rendered-accepted paint (\d+) template (\S+) nodeId (\S+) revision (\S+) settle (true|false)/.exec(line)
    return matched === null ? null : { paint: Number(matched[1]), template: matched[2], nodeId: matched[3], revision: Number(matched[4]), settle: matched[5] === 'true' }
  }
  const parseSettle = (line) => {
    const matched = /surfaces-settle paint (\d+) attempt (\d+) page (\S+) complete (\S+)/.exec(line)
    if (matched === null) return null
    // A chain the module ABANDONED (a newer paint took the page) delivered nothing, so it is not a delivery and cannot settle
    // anything — it is printed in the detail so the abandonment is visible rather than silently filtered.
    return { paint: Number(matched[1]), attempt: Number(matched[2]), page: matched[3], complete: matched[4] === 'true', abandoned: /abandoned/.test(line) }
  }
  const paints = paintRows.map((entry) => ({ ...parsePaint(entry.line), at: entry.index })).filter((row) => row.paint !== undefined)
  const accepts = acceptedRows.map((entry) => ({ ...parseAccepted(entry.line), at: entry.index })).filter((row) => row.paint !== undefined)
  const settles = settleRowsAfter.map((entry) => ({ ...parseSettle(entry.line), at: entry.index })).filter((row) => row.paint !== undefined)
  // EACH SETTLED PAINT'S FIRST SETTLE, and the accepted descriptor it must follow: same paint number, the SAME revision the
  // paint authored, `settle true`, and the descriptor addressed to the PAGE (never an authored child).
  // A PAINT DELIVERS only from a settle that answered `complete:true` (a settle with no standing surfaces delivers nothing).
  const delivered = settles.filter((row) => row.complete === true && row.abandoned !== true)
  const deliveredPaints = [...new Set(delivered.map((row) => row.paint))].filter((paint) => paints.some((row) => row.paint === paint))
  const order = deliveredPaints.map((paint) => {
    const authored = paints.filter((row) => row.paint === paint)[0]
    const firstDelivery = delivered.filter((row) => row.paint === paint)[0]
    const accepted = accepts.filter((row) => row.paint === paint && row.settle === true
      && row.revision === authored.revision && row.nodeId === authored.page && row.at < firstDelivery.at)
    return { paint, page: authored.page, revision: authored.revision, acceptedBefore: accepted.length, deliveryAt: firstDelivery.at, acceptedAt: accepted.length > 0 ? accepted[0].at : -1 }
  })
  check('P30-B1: EVERY paint\'s first DELIVERED set follows a `stage-rendered` for its own page carrying that paint\'s revision (0.2.1: the settle ran synchronously at paint time, before any descriptor)',
    deliveredPaints.length >= 3 && order.every((row) => row.acceptedBefore > 0),
    short({ paints: paints.length, delivered: deliveredPaints.length, settles: settles.length, accepts: accepts.length, order: order.slice(0, 4) }))
  check('P30-B2: the descriptor carries the APPLIED revision and is ADDRESSED TO THE PAGE (0.2.1: `hasRevision` false on every one, and the template was a sibling key the stage\'s filter dropped)',
    paints.length > 0 && accepts.length > 0
      && accepts.filter((row) => paints.some((paint) => paint.paint === row.paint))
        .every((row) => row.nodeId === paints.filter((paint) => paint.paint === row.paint)[0].page)
      && paints.every((paint) => accepts.some((row) => row.paint === paint.paint && row.nodeId === paint.page && row.revision === paint.revision && Number.isFinite(row.revision))),
    short({ accepts: accepts.length, withRevision: accepts.filter((row) => Number.isFinite(row.revision)).length, firstThree: accepts.slice(0, 3) }))
  // THE LIVENESS ARM: every editor set's four page-scoped ids must still be the page's ids ONE MICROTASK later. Under 0.2.1
  // 85 of 234 deliveries were dead on that turn (T1's measurement); the order fix makes it ZERO by construction, because the
  // set can no longer be delivered against the layer the apply is about to replace.
  // **THE THIRD LIMB IS THE HOLD** (`provident-stage`'s descriptor arm): a COMPOSITION descriptor (no revision) that arrives
  // while a paint's own apply is still outstanding must be HELD — settling on it reads the OUTGOING layer, which is the very
  // blank surface the order rule removes. Under 0.2.1 every descriptor the stage accepted settled immediately (`settle true`),
  // so this row could not exist: the outgoing layer was delivered on every paint.
  const held = accepts.filter((row) => row.settle === false && paints.some((paint) => paint.paint === row.paint))
  check('P30-B3: a composition descriptor that arrives while a paint\'s apply is OUTSTANDING is HELD (`settle false`), never delivered against the outgoing layer',
    held.length > 0 && held.every((row) => Number.isNaN(row.revision) || row.revision !== (paints.filter((paint) => paint.paint === row.paint)[0] ?? {}).revision),
    short({ accepts: accepts.length, held: held.length, first: held.slice(0, 2) }))

  const violatedA = capabilityViolation('verify-release-021', { evaluates: bootA.evaluates() })
  if (violatedA !== null) { fail('the capability declaration holds (boot A)', violatedA); failures.push(violatedA) }
  await apiA.client.close().catch(() => { /* the app exits with the child */ })
  apiA = null
  await bootA.stop()
  bootA = null

  // =====================================================================================================================
  // BOOT B — THE SAME PROFILE: the issued token survives, the revoked token stays revoked, the env seed mints unattended
  // =====================================================================================================================
  const envToken = `p21-env-${String(token).slice(0, 24)}`
  console.log(`[release-021] boot B — the SAME profile, restarted, with an env-seeded credential (mcp ${MCP_B})`)
  // **THE RESTART, FAITHFULLY**: `boot()` wipes the profile, so boot B is spelled out here — the profile MUST be the one boot
  // A wrote, or the persistence row would be measuring a seed rather than a record.
  const standing = readFileSync(join(PROFILE, 'provident-security.json'), 'utf8')
  const stderrB = []
  const childB = guardChild(spawn(electronBinary(), [
    ROOT,
    `--provident-user-data=${PROFILE}`,
    '--app-namespace=rag',
    '--mcp-transport=http',
    `--mcp-port=${MCP_B}`,
  ], {
    cwd: ROOT,
    env: {
      ...process.env,
      PROVIDENT_AGENT_TOKEN: envToken,
      PROVIDENT_AGENT_ROLES: 'user',
      PROVIDENT_AGENT_GROUPS: 'read',
      PROVIDENT_AGENT_LABEL: 'p21-env',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  }))
  childB.stderr?.on('data', (chunk) => { for (const line of String(chunk).split('\n')) if (line.trim() !== '') stderrB.push(line) })
  childB.stdout?.on('data', (chunk) => { for (const line of String(chunk).split('\n')) if (line.trim() !== '') stderrB.push(line) })
  bootB = { child: childB, stderr: stderrB }
  await (async () => {
    const deadline = Date.now() + 120_000
    let last = ''
    while (Date.now() < deadline) {
      try { await post(MCP_B, headers); return } catch (error) { last = String(error?.message ?? error) }
      await sleep(400)
    }
    throw new Error(`the restarted listener on ${MCP_B} never answered — ${last}`)
  })()

  check('FR-24 P2: the profile was NOT rebuilt for the restart (the same bearer file, byte for byte)', standing === readFileSync(join(PROFILE, 'provident-security.json'), 'utf8'))
  const persistedAuth = await post(MCP_B, { authorization: `Bearer ${String(issuedPersist?.token)}` })
  check('FR-24 P2: the ISSUED token still authenticates after the restart (200, no env seed of it, no renderer)',
    persistedAuth.status === 200, `${persistedAuth.status} ${persistedAuth.text.slice(0, 140)}`)
  const persistedList = await toolsOf(MCP_B, { authorization: `Bearer ${String(issuedPersist?.token)}` })
  check('FR-24 P2: and it still carries its SCOPE across the restart (data tools published, no `provident.code.*`)',
    persistedList.includes('provident.data.write') && persistedList.every((name) => !name.startsWith('provident.code.')),
    short(persistedList.filter((name) => name.startsWith('provident.')).sort()).slice(0, 240))
  const revokedAfterRestart = await post(MCP_B, { authorization: `Bearer ${String(knownToken)}` })
  check('FR-24 P2/P3: the REVOKED token is still refused after the restart (the revoke was durable, not in-memory)',
    revokedAfterRestart.status === 401, `${revokedAfterRestart.status} ${revokedAfterRestart.text.slice(0, 120)}`)
  const envAuth = await post(MCP_B, { authorization: `Bearer ${envToken}` })
  const envList = envAuth.status === 200 ? await toolsOf(MCP_B, { authorization: `Bearer ${envToken}` }) : []
  check('FR-24 P2: `PROVIDENT_AGENT_TOKEN` mints a usable credential with NO renderer and NO session (unattended)',
    envAuth.status === 200 && envList.includes('provident.get_rendered_html'), `${envAuth.status}`)
  check('FR-24 P2: `PROVIDENT_AGENT_GROUPS` scopes that seeded credential too (a `read` seed publishes no `provident.data.write`)',
    envList.includes('provident.get_rendered_html') && !envList.includes('provident.data.write')
      && envList.every((name) => !name.startsWith('provident.data.')),
    short(envList.filter((name) => name.startsWith('provident.')).sort()).slice(0, 240))
  const envRows = (agentsFile()?.tokens ?? []).filter((row) => row.origin === 'env')
  check('FR-24 P2: the env-seeded row is PERSISTED with its `env` origin (and the issued rows are still there beside it)',
    envRows.length === 1 && envRows[0].label === 'p21-env' && (agentsFile()?.tokens ?? []).some((row) => row.id === issuedPersist?.id),
    short({ env: envRows.map((row) => ({ id: row.id, label: row.label, roles: row.roles, groups: row.groups })), total: (agentsFile()?.tokens ?? []).length }))
  const persistedAudit = auditRows()
  check('FR-24 P3: the audit trail survived the restart (the issue and revoke rows from boot A are still on disk)',
    persistedAudit.some((row) => row.act === 'agent.issue' && row.outcome === 'ok')
      && persistedAudit.some((row) => row.act === 'agent.revoke' && row.id === knownId && row.outcome === 'ok')
      && persistedAudit.some((row) => row.act === 'agent.seed' && row.outcome === 'ok' && row.label === 'p21-env'),
    short(persistedAudit.map((row) => ({ act: row.act, id: row.id, outcome: row.outcome }))))
  void apiB
} catch (error) {
  failures.push('release-021')
  console.error(`[verify-release-021] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { await apiA?.client.close() } catch { /* the app exits with the child */ }
  try { await apiB?.client.close() } catch { /* the app exits with the child */ }
  try { await bootA?.stop() } catch { /* already gone */ }
  try { bootB?.child?.kill('SIGTERM') } catch { /* already gone */ }
  await sleep(600)
}

if (failures.length > 0) {
  console.error(`\n[verify-release-021] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-release-021] ALL CHECKS PASSED')
process.exit(0)
