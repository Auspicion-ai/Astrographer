// scripts/verify-auth-surface.mjs — **THE RELEASE'S GUEST RULE, MEASURED ON OUR APP** (P20; FR-24 C2/C6; D-86 in 0.3.0).
//
// `provident-electron@0.2.0` gated an HTTP connection by its credential, and the two states were not the same shape:
//
//   · a profile that carries NO security token admits every request (`authorized` answers true when the token is null)
//     and the connection is **guest**: its `provident.*` surface is EXACTLY `{get_rendered_html, list_targets,
//     get_node_state}` — no dispatch, no data, no broker journal, no code, no focus/window acts, no resources. Module
//     tools stay registered (our modules declare no `capabilities.auth` — FR-24 C1, parked, printed below as a note).
//   · a profile that carries the shared token REFUSES a request that does not present it (401 `Unauthorized`) and gives
//     the one that does `ADMIN_ROLES` — the 0.1.11 surface.
//
// `provident-electron@0.3.0` adds the third state (D-86): a token-configured profile whose security record carries
// `allowGuest: true` serves a CREDENTIAL-LESS request as `guest` while a presented-but-unknown credential stays 401. Boot C
// measures that tier three ways beside the two states above; the tier is opt-in (boot B keeps the 0.2.x pair).
//
// The pair exists because 0.1.11 had no such gate: every published tool was callable by any local HTTP client. These rows
// are the regression net for "the battery's credential still buys what it bought", which is what the three HTTP batteries
// (display/rich/boot-open) depend on and never asserted on their own.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild, declareCapabilities, capabilityViolation, perRunToken, authHeaders } from './lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'

const CAPS = declareCapabilities('verify-auth', { transport: 'http', dom: 'none', guard: 'child' })
void CAPS

// Q5=C: DECLARED, not defaulted — the same grant the HTTP batteries declare, because the bearer half must be able to call
// exactly what they call (`data.write`, `dispatch`, a module tool).
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const GUEST_PROFILE = '/tmp/opencode/verify-auth-guest'
const GUEST_PORT = 3826
const BEARER_PROFILE = '/tmp/opencode/verify-auth-bearer'
const BEARER_PORT = 3827
const TIER_PROFILE = '/tmp/opencode/verify-auth-tier'
const TIER_PORT = 3828

const GUEST_TOOLS = Object.freeze(['provident.get_node_state', 'provident.get_rendered_html', 'provident.list_targets'])
const BEARER_MUST = Object.freeze(['provident.broker.journal', 'provident.data.write', 'provident.dispatch'])

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => { if (ok) pass(label, extra); else fail(label, extra); return ok }
const provident = (names) => names.filter((name) => name.startsWith('provident.')).sort()
const same = (left, right) => left.length === right.length && left.every((name, index) => name === right[index])

/** Boot one instance on its own profile. The token is written at PROFILE CREATION and nowhere else: the foundation imports
 *  `provident-security.json` exactly once, when the operator record is minted, so a standing profile is never re-granted. */
function boot({ profile, mcpPort, token, allowGuest = false }) {
  rmSync(profile, { recursive: true, force: true })
  mkdirSync(profile, { recursive: true })
  ensureProfileGrant(`${profile}/provident-security.json`, GRANT, token, allowGuest)
  return guardChild(spawn(electronBinary(), [
    ROOT,
    `--provident-user-data=${profile}`,
    '--app-namespace=rag',
    '--mcp-transport=http',
    `--mcp-port=${mcpPort}`,
  ], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))
}

const initialize = {
  jsonrpc: '2.0', id: 1, method: 'initialize',
  params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'auth-probe', version: '0' } },
}

/** The listener's own answer to ONE POST: the status the gate gives this request, before any tool is named. */
async function post(port, headers = {}) {
  const answer = await fetch(`http://127.0.0.1:${port}/mcp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify(initialize),
  })
  const text = await answer.text()
  return { status: answer.status, text }
}

/** Wait until the listener answers ANYTHING (a 401 is as much "up" as a 200 — the gate is what we are reading). */
async function waitForListener(port, boundMs = 90_000) {
  const deadline = Date.now() + boundMs
  let last = ''
  while (Date.now() < deadline) {
    try { return await post(port) } catch (error) { last = String(error?.message ?? error) }
    await sleep(400)
  }
  throw new Error(`the MCP listener on ${port} never answered inside ${boundMs} ms — ${last}`)
}

/** The published tool names a connection with (or without) a credential is given. */
async function tools(port, headers) {
  const { Client } = await sdkImport('client/index.js')
  const { StreamableHTTPClientTransport } = await sdkImport('client/streamableHttp.js')
  const client = new Client({ name: 'auth-surface', version: '0' })
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`), headers === undefined ? {} : { requestInit: { headers } }))
    return (await client.listTools()).tools.map((tool) => tool.name)
  } finally {
    try { await client.close() } catch { /* the app owns the exit */ }
  }
}

const token = perRunToken()
const headers = authHeaders()
console.log(`[verify-auth] the per-run bearer: ${String(token).length} characters, held in this process's env only (PROVIDENT_MCP_TOKEN)`)

let guestList = []
let bearerList = []
// Boot B's tokenless answer, kept for the tier block (a `const` inside that `try` is out of scope here).
let bareStatus = 0

// ---- 1. THE GUEST HALF: a profile with NO token -----------------------------------------------
let child = null
try {
  console.log(`[verify-auth] boot A — guest (no token in the profile, profile: ${GUEST_PROFILE})`)
  child = boot({ profile: GUEST_PROFILE, mcpPort: GUEST_PORT, token: null })
  const first = await waitForListener(GUEST_PORT)
  check('a tokenless profile ADMITS a tokenless request (`token:null` authorizes, 0.2.0)', first.status === 200, `status ${first.status}`)
  guestList = await tools(GUEST_PORT)
  const guestProvident = provident(guestList)
  check('the guest provident surface is EXACTLY the three documented tools', same(guestProvident, [...GUEST_TOOLS].sort()), guestProvident.join(', '))
  check('the guest list has no provident.dispatch', !guestList.includes('provident.dispatch'), guestList.filter((name) => name.includes('dispatch')).join(', '))
  check('the guest list has no provident.data.write', !guestList.includes('provident.data.write'), guestList.filter((name) => name.startsWith('provident.data.')).slice(0, 6).join(', '))
  check('the guest list has no provident.broker.journal', !guestList.includes('provident.broker.journal'), guestList.filter((name) => name.includes('broker')).join(', '))
  check('the guest list has no provident.code.*', guestList.every((name) => !name.startsWith('provident.code.')), guestList.filter((name) => name.startsWith('provident.code.')).join(', '))
  // FR-24 C1 IS NO LONGER A BLANKET: `astrographer-gnosis` declares `capabilities.auth.gates.tools.gnosis_batch_preview`
  // (`['user','admin']`) — the DECLARATIVE CEILING `SPEC-batched-commit` §10.1 puts under the approval surface — so that ONE
  // leaf is withheld from a guest while every other module tool stays reachable (the rest of C1 remains parked: the mutating
  // tools are still published to a guest, which is `docs/pending.md`'s item, not this row's).
  const moduleTools = guestList.filter((name) => name.startsWith('module:'))
  check('the DECLARATIVE CEILING (10.1): a guest is NOT admitted to the batch preview - module:astrographer-gnosis.gnosis_batch_preview is absent from the guest list while the module other leaves stand',
    !guestList.includes('module:astrographer-gnosis.gnosis_batch_preview') && guestList.includes('module:astrographer-gnosis.gnosis_status'),
    JSON.stringify({ gated: guestList.includes('module:astrographer-gnosis.gnosis_batch_preview'), other: guestList.includes('module:astrographer-gnosis.gnosis_status'), count: moduleTools.length }))
  console.log(`[verify-auth] note (FR-24 C1, parked in part): ${moduleTools.length} module tool(s) are published to the guest (the batch preview is gated \`user|admin\` and is NOT among them) — ${moduleTools.slice(0, 3).join(', ')}${moduleTools.length > 3 ? ', …' : ''}`)
} catch (error) {
  fail('the guest half ran to completion', String(error?.message ?? error))
} finally {
  try { child?.kill('SIGTERM') } catch { /* already gone */ }
  await sleep(600)
}

// ---- 2. THE BEARER HALF: the same app, a profile that carries the token -----------------------
child = null
try {
  console.log(`[verify-auth] boot B — bearer (token seeded at profile creation, profile: ${BEARER_PROFILE})`)
  child = boot({ profile: BEARER_PROFILE, mcpPort: BEARER_PORT, token })
  await waitForListener(BEARER_PORT)

  const bare = await post(BEARER_PORT)
  bareStatus = bare.status
  check('a tokenless request to a token-configured instance is REFUSED 401 (not silently guest)', bare.status === 401, `status ${bare.status} ${bare.text.slice(0, 120)}`)
  const wrong = await post(BEARER_PORT, { authorization: `Bearer ${token}-not-the-token` })
  check('a wrong bearer is refused 401 as well', wrong.status === 401, `status ${wrong.status}`)
  const right = await post(BEARER_PORT, headers)
  check('the shared token passes the gate (200 on the same POST)', right.status === 200, `status ${right.status}`)

  bearerList = await tools(BEARER_PORT, headers)
  for (const name of BEARER_MUST) check(`the bearer list carries ${name}`, bearerList.includes(name), '')
  const bearerProvident = provident(bearerList)
  check('the bearer provident surface is strictly wider than the guest surface', bearerProvident.length > provident(guestList).length, `${provident(guestList).length} guest → ${bearerProvident.length} bearer`)
  check('the guest set is a SUBSET of the bearer set (the gate narrows, it never reshapes)', provident(guestList).every((name) => bearerProvident.includes(name)), provident(guestList).join(', '))
} catch (error) {
  fail('the bearer half ran to completion', String(error?.message ?? error))
} finally {
  try { child?.kill('SIGTERM') } catch { /* already gone */ }
  await sleep(600)
}

// ---- 2b. THE GUEST TIER (D-86, `provident-electron@0.3.0`): measure, do not adopt a policy ---------------------------
// The release's 0.3.0 adds the record member `allowGuest`: a token-configured profile can serve a CREDENTIAL-LESS request as
// `guest` (the three read tools) while a presented unknown credential is still 401 and the shared token is still the
// operator. This block measures the shipped behaviour three ways — guest / bearer / wrong bearer — on ONE profile, and
// compares it with the tokenless profile's guest surface so "one guest, two profiles" is a reading rather than a claim.
// **OUR OWN GATING POLICY IS NOT PART OF THIS BUMP** (FR-24 C1, PARKED): the module tools a guest can call stay ungated
// because our modules declare no `capabilities.auth`; the tier is the ENABLER for that decision, not the decision.
let tierList = []
child = null
try {
  console.log(`[verify-auth] boot C — a bearer profile that ALSO admits a guest (allowGuest:true, profile: ${TIER_PROFILE})`)
  child = boot({ profile: TIER_PROFILE, mcpPort: TIER_PORT, token, allowGuest: true })
  await waitForListener(TIER_PORT)
  const tierBare = await post(TIER_PORT)
  check('a token-configured profile with `allowGuest` ADMITS a credential-less request as GUEST (200 — 0.2.1 answers 401 here)',
    tierBare.status === 200, `status ${tierBare.status} ${tierBare.text.slice(0, 140)}`)
  tierList = await tools(TIER_PORT)
  const tierProvident = provident(tierList)
  check('…and that guest surface is EXACTLY the three read tools (the tier NARROWS, it never widens)',
    same(tierProvident, [...GUEST_TOOLS].sort()), tierProvident.join(', '))
  check('the guest the tier admits is the SAME guest a tokenless profile serves (one rule, two profiles)',
    same(tierProvident, provident(guestList)), `${provident(guestList).length} tokenless vs ${tierProvident.length} allowGuest`)
  const tierBearer = await tools(TIER_PORT, headers)
  check('the BEARER on the same profile keeps its full set (every guest name, plus dispatch/data/broker/code)',
    [...BEARER_MUST, ...GUEST_TOOLS].every((name) => tierBearer.includes(name)) && provident(tierBearer).length > tierProvident.length
      && provident(tierBearer).length === provident(bearerList).length,
    `${provident(tierBearer).length} bearer vs ${provident(bearerList).length} on the opt-out profile`)
  const tierWrong = await post(TIER_PORT, { authorization: `Bearer ${token}-not-the-token` })
  check('a WRONG bearer is still 401 and NAMES `unknown bearer` (an absence is guest; a bad credential is never a guest)',
    tierWrong.status === 401 && /unknown bearer/.test(tierWrong.text), `status ${tierWrong.status} ${tierWrong.text.slice(0, 140)}`)
  const tierSeed = JSON.parse(readFileSync(`${TIER_PROFILE}/provident-security.json`, 'utf8'))
  console.log(`[verify-auth] note (FR-24 C1, parked): the allowGuest guest sees ${tierList.filter((name) => name.startsWith('module:')).length} module tool(s) — module tools stay ungated by our own policy, unchanged by this bump`)
  check('the tier is OPT-IN: the profile that carries the token WITHOUT the member refuses the same tokenless request (the two seeds differ by exactly `allowGuest`)',
    bareStatus === 401 && tierSeed.allowGuest === true && Object.keys(tierSeed).sort().join(',') === 'allowGuest,enabled,token',
    JSON.stringify({ tierSeed: Object.keys(tierSeed).sort() }))
} catch (error) {
  fail('the guest-tier half ran to completion', String(error?.message ?? error))
} finally {
  try { child?.kill('SIGTERM') } catch { /* already gone */ }
  await sleep(600)
}

// ---- 3. THE TWO LISTS, VERBATIM (the deliverable's evidence, printed every run) ----------------
console.log(`[verify-auth] guest  provident.*: ${JSON.stringify(provident(guestList))}`)
console.log(`[verify-auth] bearer provident.*: ${JSON.stringify(provident(bearerList))}`)
console.log(`[verify-auth] guest  module tools: ${guestList.filter((name) => name.startsWith('module:')).length}; bearer module tools: ${bearerList.filter((name) => name.startsWith('module:')).length}`)

const violated = capabilityViolation('verify-auth', { evaluates: 0 })
if (violated !== null) {
  fail('the capability declaration holds', violated)
  failures.push(violated)
}

if (failures.length > 0) {
  console.log(`[verify-auth] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('[verify-auth] ALL CHECKS PASSED')
process.exit(0)
