// scripts/verify-engine-lifecycle.mjs — **THE HOST STARTS THE ENGINE** (`provident-electron@0.4.0`, FR-25's executor).
//
// LAYER (RCA-12): the ASSEMBLED-APP layer. A manifest's `lifecycle` is admitted and then EXECUTED by the host — spawn, the
// readiness gate, the restart budget and the quit stop are host behaviour, so no unit harness can see them. This battery boots
// the DEPLOYED app on a FRESH profile, with NO bridge started by the script, and measures three blocks from OUTSIDE the app:
//
//   A. THE DECLARED FORM (the manifest's own lifecycle: `command` is the engine binary, `args` name the port, `ready` is
//      `/engine/status`, and since `0.4.2` the credential is the deployment's field-wise `capture` override):  A0 the fresh slate,
//      A1a/A1 the DEPLOYMENT STEP (the measured refusal, then the approval act), A2 the host's spawn + the ready gate,
//      A3a/A3b/A3c the AUTHENTICATED CHAIN on the DIRECT spawn (mirror, query, fact read) + A3d the control (a bare request
//      is still 401) + A3e the credential in no log line, A6 THE FILE IS THE SEED (a policy edit while the app runs changes
//      nothing), A4 the quit stop, A5 THE STDIN-CLOSE QUIT (the D-104 inverse: closing the client stops the engine).
//      B. RETIRED (`0.4.2`): the operator's adapter override was the shipped form only while the host captured the ready
//      credential and injected it nowhere (D-103). The DECLARED form authenticates now, so B is a comment, not a block.
//      C. `0.4.1`'s TWO CLAIMS, MEASURED: C1 the file's only path is the NEXT boot (`service-disabled`), C2 the host emits
//      exactly FOUR service events and no policy/approval change event (so a module has nothing to subscribe to).
//      A1a the refusal a FRESH DEPLOYMENT must answer: `enabled:true` with NO approved digest does not start the service, and
//          the host names the digest it expects (a refusal is not a start: no process is spawned);
//      A1  the approval ACT: the deployment's helper writes exactly the digest the host named (two independent readings);
//      A2  with that digest in place the HOST spawns the engine: a `gnosis-server` process appears whose parent is the app (the
//          battery spawned nothing), and the readiness gate passes;
//      A3a/A3b/A3c  the AUTHENTICATED CHAIN on the DIRECT spawn (`0.4.2`'s `capture`): `gnosis_sync` mirrors (`sent` > 0),
//          a query answers, a fact read answers a page — three routes a `401` would refuse, with NO adapter under the host;
//      A3d the CONTROL: the SAME engine still answers `401 unauthenticated` to a bare request from outside the app, so the
//          chain's greens are the host's INJECTION and not an open port;
//      A3e the credential appears in NO line of the app's own output;
//      A4  the app's quit STOPS the process: the engine's pid is gone;
//      A5  the STDIN-CLOSE quit (the D-104 inverse): closing the MCP client stops the engine;
//      A6  the policy FILE is the seed: an edit while the app runs changes nothing.
//
// `0.4.2` closes the two arms that made block B necessary: the credential is a DECLARATION member (so the direct spawn
// authenticates) and the stdin-close quit runs the stop. B is therefore retired; an operator's field-wise override is still
// supported by the release and is no longer this deployment's transport.
import { execSync, spawn } from 'node:child_process'
import { chmodSync, mkdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { approveService, readServicePolicy, serviceDigestFrom, serviceEntryOf, servicePolicyPath, setServiceEntry, sdkImport, electronBinary, ROOT, ensureProfileGrant, declareCapabilities } from './lib.mjs'

const CAPS = declareCapabilities('verify-engine-lifecycle', { transport: 'stdio', dom: 'none', guard: 'none' })
void CAPS

const PROFILE_DIR = join(ROOT, 'profile-engine')
// **`cwdOf` RETURNS A REALPATH** (`readlink -f /proc/<pid>/cwd`), so the profile it is compared against must be one too — a
// symlinked checkout would otherwise compare two spellings and make every negative row vacuous-green (adversarial finding).
const PROFILE_REAL = (() => { try { return realpathSync(PROFILE_DIR) } catch { return PROFILE_DIR } })()
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']
const MODULE = 'astrographer-gnosis'
const SERVICE = 'gnosis'
// **THE CREDENTIAL, AS THE DEPLOYMENT'S FIELD-WISE `capture` OVERRIDE** (`0.4.2`, FR-27 §1; DEFECTS D-116). The release's
// member is `capture:{from:'stdout', prefix, expect?, header, scheme?, maxChars?}` on the service declaration, and the operator's
// override is the SAME declaration field-wise — so the direct spawn below is authenticated by DATA, not by a proxy process. It
// lives in the deployment's file rather than the manifest because a MANIFEST capture makes the release refuse every operator
// redirect of that service (`capture.mode`), and this app's live engine battery uses that escape; D-116 carries the reading.
const CAPTURE = { from: 'stdout', prefix: 'gnosis-server: transport token: ', header: 'Authorization', scheme: 'Bearer' }
const DEPLOYMENT_OVERRIDE = { capture: CAPTURE }
const ENGINE_PORT = 3788
const CDP_PORT = 9355
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))
const short = (value, size = 320) => JSON.stringify(value ?? null).slice(0, size)

/** Every process whose command line matches `pattern`, as `{pid, ppid, command}`. */
function processesMatching(pattern) {
  try {
    const out = execSync(`pgrep -af ${JSON.stringify(pattern)}`, { encoding: 'utf8' })
    return out.split('\n').filter((line) => line.trim() !== '').map((line) => {
      const [pidText, ...rest] = line.trim().split(/\s+/)
      const pid = Number(pidText)
      let ppid = null
      try { ppid = Number(execSync(`ps -o ppid= -p ${pid}`, { encoding: 'utf8' }).trim()) } catch { /* raced away */ }
      return { pid, ppid, command: rest.join(' ') }
    })
  } catch { return [] }
}
// **A PATTERN IS NOT A PROCESS**: `pgrep -af` matches ANY command line that contains the words, including a shell whose
// command text mentions the script — so a reader that kills what it matched must skip its own tree and any shell. These two
// predicates are what keep the battery from killing the shell it was started from.
const isShellOrSelf = (held) => held.pid === process.pid || /^\/?(bin\/)?(ba|z|da)?sh\b/.test(held.command) || /verify-engine-lifecycle/.test(held.command)
const engineProcesses = () => processesMatching('gnosis-server --port').filter((held) => !isShellOrSelf(held))
const adapterProcesses = () => processesMatching('gnosis-bridge.mjs --port').filter((held) => !isShellOrSelf(held))
const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
async function waitGone(pids, timeoutMs = 12_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (pids.every((pid) => !alive(pid))) return true
    await sleep(200)
  }
  return pids.every((pid) => !alive(pid))
}
async function waitFor(label, probe, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const held = await probe()
    if (held !== null && held !== undefined && held !== false) return held
    await sleep(250)
  }
  return null
}
// **THE QUIT IS THE APP'S OWN** (`app.quit()`, the operator's path): the stdio transport's disconnect calls `app.exit(0)`,
// which SKIPS `will-quit` (and therefore the supervisor's stop — a second defect this battery measures separately). A graceful
// quit is driven over CDP's `Browser.close`, exactly as closing the window would.
async function quitViaCdp(port) {
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(2_000) })).json()
  const socket = new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  socket.send(JSON.stringify({ id: 1, method: 'Browser.close' }))
  await sleep(400)
  try { socket.close() } catch { /* gone with the app */ }
}
// **THE ENGINE'S EMBEDDING PROVIDER — A DECLARED PRECONDITION, MEASURED AND NAMED** (measured while adopting `0.4.2`'s direct
// spawn). The engine's state is the projection of its provider probe (`boot_wiring`: Absent ⇒ Unavailable, Unreachable ⇒
// Degraded, Reachable ⇒ Ready) and its QUERY route requires READY, so a query can only answer over a REACHABLE provider. The
// app's declaration names the operator's Ollama at `http://127.0.0.1:11434`; this battery uses whatever serves that URL
// (`external`) or supplies the deterministic fixture `scripts/fixtures/embedding-stub.mjs` there (`stub`) — and PRINTS which,
// exactly as the engine-less override is printed. The fixture is a battery's process, never the deployment's.
const PROVIDER_URL = 'http://127.0.0.1:11434'
let providerChild = null
let providerSource = 'none'
async function providerReady() {
  try {
    const answer = await fetch(`${PROVIDER_URL}/api/tags`, { signal: AbortSignal.timeout(1_500) })
    if (!answer.ok) return false
    const body = await answer.json()
    return Array.isArray(body.models) && body.models.length > 0
  } catch { return false }
}
async function ensureProvider() {
  if (await providerReady()) { providerSource = 'external'; return true }
  const stub = join(ROOT, 'scripts', 'fixtures', 'embedding-stub.mjs')
  providerChild = spawn(process.execPath, [stub, '11434'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] })
  providerChild.stdout?.resume()
  providerChild.stderr?.resume()
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await providerReady()) { providerSource = 'stub'; return true }
    await sleep(150)
  }
  return false
}

async function portOpen(port) {
  try {
    const answer = await fetch(`http://127.0.0.1:${port}/engine/status`, { signal: AbortSignal.timeout(1_000) })
    return answer.ok
  } catch { return false }
}

async function boot(label) {
  const { Client } = await sdkImport('client/index.js')
  const { StdioClientTransport } = await sdkImport('client/stdio.js')
  ensureProfileGrant(join(PROFILE_DIR, 'provident-security.json'), GRANT)
  const stderr = []
  const transport = new StdioClientTransport({
    command: electronBinary(),
    args: [ROOT, `--provident-user-data=${PROFILE_DIR}`, '--app-namespace=rag', '--mcp-transport=stdio', `--remote-debugging-port=${CDP_PORT}`, '--remote-allow-origins=*'],
    cwd: ROOT,
    env: { ...process.env },
    stderr: 'pipe',
  })
  transport.stderr?.on('data', (chunk) => { for (const line of String(chunk).split('\n')) if (line.trim() !== '') stderr.push(line) })
  const client = new Client({ name: `astrographer-engine-lifecycle-${label}`, version: '0.1.0' })
  await client.connect(transport)
  const call = async (name, args) => {
    const answer = await client.callTool({ name, arguments: args ?? {} })
    try { return JSON.parse(answer.content[0].text) } catch { return { status: 'unparsed', text: String(answer.content[0].text) } }
  }
  const close = async () => { try { await client.close() } catch { /* the app exits on stdin end */ } }
  return { call, close, stderr }
}

// **A FRESH PROFILE, AND A CLEAN SLATE OUTSIDE THE APP**: nothing this battery starts may be confused with what the host starts,
// so any stray engine/adapter is killed BEFORE the profile is seeded and the port is measured closed.
rmSync(PROFILE_DIR, { recursive: true, force: true })
// **ONLY THIS BATTERY'S OWN PROFILE IS CLEANED** (adversarial fix): the host's lifecycle `cwd` IS the profile directory, so a
// process this battery may kill is one whose `/proc/<pid>/cwd` resolves INSIDE `profile-engine`. Anything else (an operator's
// engine, another battery's) is REPORTED, never killed — a proof battery has no business killing a stranger's process.
function cwdOf(pid) {
  try { return execSync(`readlink -f /proc/${pid}/cwd`, { encoding: 'utf8' }).trim() } catch { return '' }
}
const strays = [...engineProcesses(), ...adapterProcesses()].filter((held) => cwdOf(held.pid) !== PROFILE_REAL)
for (const held of [...engineProcesses(), ...adapterProcesses()]) {
  if (cwdOf(held.pid) !== PROFILE_REAL) continue
  try { process.kill(held.pid, 'SIGKILL') } catch { /* gone */ }
}
if (strays.length > 0) {
  console.log(`  ··  ${strays.length} engine/adapter process(es) belong to ANOTHER profile and were left alone: ${strays.map((held) => `${held.pid}(${cwdOf(held.pid) || 'cwd?'})`).join(', ')}`)
}
await sleep(500)
// THE PROVIDER IS UP (OR THE ROW BELOW SAYS IT IS NOT) BEFORE ANY ENGINE BOOTS, and the run says which one it used.
// **THE FIXTURE IS REAPED EVEN IF A LATER ROW THROWS** (adversarial fix): `A7` measures the stop on the normal path, and this
// exit hook makes the same promise on the abnormal one — a battery's own process must not outlive it.
process.on('exit', () => { try { providerChild?.kill('SIGKILL') } catch { /* gone */ } })
const providerUp = await ensureProvider()
console.log(`  ··  the engine's embedding provider at ${PROVIDER_URL} is ${providerUp ? providerSource : 'ABSENT (no query can answer)'} — the declaration names the OPERATOR's Ollama; this battery supplies the deterministic fixture when nothing serves that URL`)
check('A0: the fresh profile starts with NO engine, no adapter and a closed port — nothing this battery measures can be its own spawn',
  engineProcesses().length === 0 && adapterProcesses().length === 0 && (await portOpen(ENGINE_PORT)) === false,
  short({ engines: engineProcesses().map((p) => p.pid), adapters: adapterProcesses().map((p) => p.pid) }))

// ---- A. THE DECLARED FORM: THE HOST SPAWNS THE ENGINE -----------------------------------------------------------------
// **A1a — THE DEPLOYMENT STEP, MEASURED (1/2): THE REFUSAL** (`D-601`, `provident-electron@0.4.1`). A deployment's profile is
// fresh: it has no approval, and `0.4.1`'s policy is `enabled` + the digest of the EFFECTIVE config. So the FIRST boot of a
// deployed profile is a REFUSAL, and the operator's step is the answer to it. This row measures the refusal from OUTSIDE the
// app on the SHIPPED build: the host prints `service-approval-required` with the digest it expects, the DOOR refuses by that
// name (which is the supervisor's own `approval-required` state — NOT `starting`/`ready`), and no process was SEEN.
// **THE PREMISE IS ASSERTED, NOT ASSUMED** (adversarial finding, this pass): "no process" is only measurable because this
// declaration says `cwd:'userData'`, which the host resolves to the `--provident-user-data` this battery passes — so a process
// the host spawns carries `cwd === PROFILE_DIR`, and A0's stray-kill + this row's filter mean the same thing. The manifest is
// read here and the premise is part of the row.
// **AND THE SAMPLE IS A SAMPLER, NOT ONE LOOK** (adversarial finding): a spawn that started and exited inside the wait is not
// in `/proc` at an arbitrary instant, so an interval samples the whole refusal window and the row requires the SET to be empty.
const ownedByThisProfile = (held) => held.filter((process) => cwdOf(process.pid) === PROFILE_REAL)
const declaredCwd = (() => {
  try {
    const manifest = JSON.parse(readFileSync(join(ROOT, 'runtime', 'modules', 'astrographer-gnosis.json'), 'utf8'))
    return manifest?.capabilities?.services?.find((held) => held.name === SERVICE)?.lifecycle?.cwd ?? null
  } catch { return null }
})()
// THE SEED: an OPERATOR-SHAPED standing file — the host's own top-level `version`, and a LOOSE mode (an editor's save), so
// A1 can measure that the approval keeps the member and narrows the mode rather than claiming it.
mkdirSync(PROFILE_DIR, { recursive: true })
writeFileSync(servicePolicyPath(PROFILE_DIR), `${JSON.stringify({ version: 1, services: {} }, null, 2)}\n`, { mode: 0o644 })
chmodSync(servicePolicyPath(PROFILE_DIR), 0o644)
setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: true, override: DEPLOYMENT_OVERRIDE })
let refusalNamedA = null
let refusedA = null
let seenA = new Set()
{
  const app = await boot('refusal')
  const sampler = setInterval(() => {
    for (const held of ownedByThisProfile([...engineProcesses(), ...adapterProcesses()])) seenA.add(held.pid)
  }, 150)
  sampler.unref?.()
  try {
    refusalNamedA = await waitFor('approval-digest-line', () => serviceDigestFrom(app.stderr.join('\n'), MODULE, SERVICE), 25_000)
    refusedA = await waitFor('approval-refusal', async () => {
      const held = await app.call('module:astrographer-gnosis.gnosis_wiki_list', {})
      return held?.reason === 'service-approval-required' ? held : null
    }, 20_000)
    for (const held of ownedByThisProfile([...engineProcesses(), ...adapterProcesses()])) seenA.add(held.pid)
  } finally { clearInterval(sampler) }
  check('A1a: THE DEPLOYMENT STEP (1/2) — a fresh profile with `enabled:true` and NO approved digest does NOT start the service: the host prints `service-approval-required` with the digest it expects, the DOOR refuses by that name (`reason:\'service-approval-required\'` = the supervisor\'s own state, not `starting`/`ready`), and a 150 ms SAMPLER across the whole refusal window saw NO process (asserted premise: the declaration\'s `cwd` is `userData`, so a spawn would carry this profile\'s directory). Every fresh deployment answers this refusal once',
    typeof refusalNamedA === 'string' && /^[0-9a-f]{64}$/.test(refusalNamedA)
      && refusedA !== null && refusedA?.status === 'refused' && seenA.size === 0 && declaredCwd === 'userData'
      && serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.approved === undefined,
    short({ digest: refusalNamedA, cwdPremise: declaredCwd, seen: [...seenA], door: { status: refusedA?.status, reason: refusedA?.reason }, entry: serviceEntryOf(PROFILE_DIR, MODULE, SERVICE) }, 560))
  await app.close()
  await sleep(900)
}
// A1: the operator's enable WITHOUT an approval is a named state, and the host prints the digest it expects.
// **THE MODE IS LOOSENED FIRST** (adversarial fix): the row claims the APPROVAL's write narrows the file to 0600, so the file must be
// 0644 at the moment the approval runs — otherwise the claim would be satisfied by A1a's earlier write. An operator's editor save is
// exactly this shape.
chmodSync(servicePolicyPath(PROFILE_DIR), 0o644)
const approvedA = await approveService({ profile: PROFILE_DIR, module: MODULE, service: SERVICE, override: DEPLOYMENT_OVERRIDE, grant: GRANT })
// **THE FILE\'S OWN PROPERTIES ARE MEASURED, NOT ASSERTED IN PROSE** (adversarial finding, this pass): the row used to say
// "at 0600" and test nothing, and `writeFileSync(…, {mode:0o600})` applies the mode ONLY AT CREATION — so a 0644 file left by a
// hand edit would have received the approval digest world-readable. A1a seeds the file with `version:1` (the host\'s own writer
// emits it, `main.mjs:39326`) and with 0644; the row requires that the approval keeps BOTH the top-level member and the 0600.
const policyMode = (() => { try { return statSync(servicePolicyPath(PROFILE_DIR)).mode & 0o777 } catch { return null } })()
check('A1: THE DEPLOYMENT STEP (2/2) — the approval ACT writes the digest the HOST named (two independent readings agree: the refusal\'s line and the helper\'s capture), the file carries it at **0600 MEASURED** on a file that was 0644 before the write, and the STANDING file\'s top-level members (`version`) survive the merge',
  typeof approvedA.digest === 'string' && /^[0-9a-f]{64}$/.test(approvedA.digest) && serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.approved === approvedA.digest
    && approvedA.digest === refusalNamedA
    && policyMode === 0o600 && readServicePolicy(PROFILE_DIR).version === 1
    && serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.override?.capture?.header === 'Authorization'
    && serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.override?.capture?.prefix === CAPTURE.prefix,
  short({ digest: approvedA.digest, refusalNamed: refusalNamedA, mode: policyMode === null ? null : `0o${policyMode.toString(8)}`, version: readServicePolicy(PROFILE_DIR).version ?? null, capture: serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.override?.capture ?? null, file: servicePolicyPath(PROFILE_DIR) }, 520))
let pidA = null
let appA = null
{
  appA = await boot('declared')
  // A2: the HOST spawns it. The pid is found from OUTSIDE, and its parent is the app's own process (never this script).
  const spawned = await waitFor('engine-process', () => (engineProcesses().length > 0 ? engineProcesses() : null), 25_000)
  pidA = spawned === null ? null : spawned[0].pid
  const ready = spawned === null ? false : await waitFor('engine-ready', async () => ((await portOpen(ENGINE_PORT)) ? true : null), 20_000)
  // **READY, NOT MERELY BOUND** (measured in this pass): the engine's own state is the projection of its provider probe, and
  // `Ready` is what the query route requires — so a readiness row that only saw a listening port could be green on an engine
  // that refuses every query. The provider is the ONE the run named above.
  let statusTool = null
  const engineState = await waitFor('engine-ready-state', async () => {
    statusTool = await appA.call('module:astrographer-gnosis.gnosis_status', {})
    return statusTool?.engine?.state === 'Ready' ? statusTool.engine.state : null
  }, 20_000)
  check('A2: the HOST starts the declared engine on a fresh profile — the engine binary runs with the app as its PARENT (this battery spawned no bridge), the readiness gate passes (`/engine/status` answers OK through the door), and the engine states itself READY (the provider it was declared with is reachable: `' + (providerUp ? providerSource : 'ABSENT') + '`)',
    pidA !== null && spawned[0].ppid !== process.pid && ready === true && statusTool?.engine !== undefined && engineState === 'Ready',
    short({ pid: pidA, ppid: spawned?.[0]?.ppid ?? null, battery: process.pid, port: ready, state: statusTool?.engine?.state, provider: providerSource, status: statusTool }, 620))
  // A3: **THE DOOR THROUGH THE ENGINE — AUTHENTICATED BY THE DECLARATION** (`provident-electron@0.4.2`, FR-27 §1's `capture`).
  // `0.4.0`/`0.4.1` captured the engine's framed credential for REDACTION only, so the DIRECT spawn (the manifest's own
  // `lifecycle.command` = the engine binary) sent NO credential and every route but `/engine/status` answered `401` — D-103,
  // and this row was the NAMED PARK that asserted that premise. `0.4.2` reads the SAME frame as DECLARATION DATA
  // (`capture:{from:'stdout',prefix,header,scheme}`, `dist/main/main.mjs:39635-39648`, armed at every start at `:39687` and
  // independent of `ready`; the door at `:39893-39903`), so the production form is the DECLARED form — the adapter override
  // this battery used to measure in block B is GONE. Three rows, one per LINK in the authenticated chain ("the app works" is
  // not a measurement), plus the control that proves the greens are the injection.
  const syncedA = await waitFor('sync-sent', async () => {
    const held = await appA.call('module:astrographer-gnosis.gnosis_sync', {})
    return held?.status === 'synced' && Number(held.sent) > 0 ? held : null
  }, 30_000)
  check('A3a: the DIRECT spawn is AUTHENTICATED — `gnosis_sync` MIRRORS the corpus (`sent` > 0) with NO adapter under the host: the manifest\'s `capture` member read the engine\'s framed stdout credential and the door sent it (`0.4.2`, FR-27 §1)',
    syncedA !== null && Number(syncedA.sent) > 0,
    short({ sync: syncedA }, 480))
  // **BOUNDED-WAITED, NOT SAMPLED ONCE** (measured in this pass): the engine answers `engine_unavailable: engine is not ready`
  // for a beat after the sync's writes land, so a single immediate query would red a ROW about the door's authentication for a
  // fact about the engine's own warm-up. The claim is "the query answers from the engine", so the row waits for that answer.
  const queryA = await waitFor('query-answered', async () => {
    const held = await appA.call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', fresh: true })
    const count = Array.isArray(held?.results) ? held.results.length : (Array.isArray(held?.items) ? held.items.length : 0)
    return held?.status === 'answered' && count > 0 ? held : null
  }, 30_000)
  const resultCountA = Array.isArray(queryA?.results) ? queryA.results.length : (Array.isArray(queryA?.items) ? queryA.items.length : 0)
  check('A3b: the QUERY answers from the host-spawned engine (`gnosis_query` → `status:\'answered\'` with results) — a second authenticated route, so the chain is not one lucky write',
    queryA?.status === 'answered' && resultCountA > 0,
    short({ query: { status: queryA?.status, engine: queryA?.engine, count: resultCountA }, provider: providerSource }, 360))
  const factPageA = await appA.call('module:astrographer-gnosis.gnosis_fact_list', {})
  check('A3c: the FACT READ answers a page (`gnosis_fact_list` → `status:\'answered\'` with `items`; an EMPTY page is an answer — a `401` is `engine-unavailable` before any page) — the third route',
    factPageA?.status === 'answered' && Array.isArray(factPageA?.items),
    short({ facts: { status: factPageA?.status, total: factPageA?.total, items: Array.isArray(factPageA?.items) ? factPageA.items.length : null, reason: factPageA?.reason } }, 360))
  // **THE CONTROL: THE ENGINE STILL REQUIRES ITS TOKEN.** A bare request from OUTSIDE the app (no door, no capture) is `401`.
  // Without this row A3a-c would pass just as well against an engine that had stopped requiring a credential — the opposite
  // fact: the door's success must be the INJECTION, not an open port.
  const directA = await fetch(`http://127.0.0.1:${ENGINE_PORT}/documents`, { signal: AbortSignal.timeout(3_000) })
  const directBody = await directA.text()
  check('A3d (CONTROL): the engine STILL requires the transport token — a bare `GET /documents` from outside the app answers `401 unauthenticated`, so A3a-c\'s greens are the host\'s INJECTION and not an open port',
    directA.status === 401 && /unauthenticated/.test(directBody),
    short({ status: directA.status, body: directBody }, 300))
  // **THE CREDENTIAL NEVER LEAVES THE HOST** (FR-27 §1: "no event, no `state()`, no log line"). The supervisor's own output is
  // the surface this battery can read from OUTSIDE the app, and the framed value appears in NO line of it: the capture is
  // bounded and redacted BEFORE the log ring's first copy (`dist/main/main.mjs:39512`).
  // **THE SCAN READS THE JOINED BUFFER AS WELL AS EACH LINE** (adversarial fix, this pass): the token is 64 characters, and a
  // chunk boundary that splits it would leave two lines that each fail the pattern — a false GREEN on the one row whose subject is
  // "the value never appears". Both readings must be empty for the row to pass.
  const credentialLines = appA.stderr.filter((line) => /gnosis-server: transport token: [0-9a-f]{16,}/.test(line))
  if (/gnosis-server: transport token: [0-9a-f]{16,}/.test(appA.stderr.join('\n'))) credentialLines.push('[the joined buffer]')
  check('A3e: the captured credential appears in NO line of the app\'s own output (the framed value is redacted before the log ring\'s first copy) — the token is the host\'s, never a log entry',
    credentialLines.length === 0,
    short({ matched: credentialLines.slice(0, 2), lines: appA.stderr.length }, 300))
  // **A6 — THE POLICY FILE IS THE SEED, READ ONCE AT BOOT** (`0.4.1`'s "live reload", unchanged by `0.4.2`; this row used to
  // live in block B, and it measures the HOST, not the process the host happens to spawn). The release's reload is
  // `refreshServicePolicy`, called from ONE place — the admin-gated `provident:services:policy` IPC handler — which no module
  // can reach (a module source naming `window.provident` is refused `host-api-token`). There is NO watcher on
  // `provident-services.json`: writing `enabled:false` into the standing file WHILE the engine runs changes nothing, and the
  // DOOR states the SAME engine state before and after the edit (a real one, never the module's `Unreachable` fallback).
  const standingA = serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)
  const doorBeforeA = await waitFor('door-before', async () => {
    const held = await appA.call('module:astrographer-gnosis.gnosis_status', {})
    return typeof held?.engine?.state === 'string' && held.engine.state !== 'Unreachable' ? held : null
  }, 20_000)
  setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: false })
  await sleep(4_000)
  const reloadedA = pidA !== null && alive(pidA) && (await portOpen(ENGINE_PORT))
  const doorAfterEditA = await appA.call('module:astrographer-gnosis.gnosis_status', {})
  const stateBeforeA = doorBeforeA?.engine?.state ?? null
  const stateAfterA = doorAfterEditA?.engine?.state ?? null
  check('A6: the policy FILE is NOT watched — writing `enabled:false` into `provident-services.json` while the engine runs changes NOTHING in 4 s: the pid is alive, `/engine/status` still answers, and the DOOR states the SAME engine state before and after the edit. The file is the SEED, read once at boot; the live reload is the host\'s admin-gated IPC write and nothing else',
    reloadedA === true && typeof stateBeforeA === 'string' && stateBeforeA !== 'Unreachable' && stateAfterA === stateBeforeA,
    short({ pid: pidA, alive: pidA === null ? null : alive(pidA), port: reloadedA, stateBefore: stateBeforeA, stateAfter: stateAfterA, fileEntry: serviceEntryOf(PROFILE_DIR, MODULE, SERVICE) }, 480))
  setServiceEntry(PROFILE_DIR, MODULE, SERVICE, standingA)
  // THE OPERATOR'S QUIT (A4): `Browser.close` over CDP — the app's own `app.quit()` path, so `will-quit` runs its stop.
  let quitA = null
  try { await quitViaCdp(CDP_PORT) } catch (error) { quitA = String(error?.message ?? error) }
  await sleep(1_000)
  await appA.close()
  const stoppedA = pidA === null ? false : await waitGone([pidA])
  check('A4: the app QUIT stops the declared engine — the pid measured before the quit is gone after it (the `will-quit` hook and the process-group SIGTERM)',
    pidA !== null && stoppedA === true,
    short({ pid: pidA, alive: pidA === null ? null : alive(pidA), quit: quitA }))
}
// ---- A5. THE QUIT INVERSE ON THE PATH THAT USED TO SKIP IT (D-104 / FR-27 §2) ------------------------------------------
// `0.4.0`/`0.4.1` routed the stdio client-close arm through `app.exit(0)`, which runs NEITHER `before-quit` NOR `will-quit`, so
// the supervisor's stop never ran and the engine the host had spawned was ORPHANED (measured `2026-12-20`: engine pid 2027182
// alive with the app gone). `0.4.2` adds `stopServicesThenExit` (`src/main/quit.ts`) at both stdio arms and the fatal catch, so
// the SAME act — closing the MCP client, no CDP quit, no signal — now stops the service FIRST and exits after it. This row is
// the measurement the filing asked for, one level above the adapter's own inverse (`BRIDGE-ORPHAN-1`, D-107).
let pidA5 = null
{
  const appA5 = await boot('stdin-close')
  const spawned5 = await waitFor('engine-process-stdin', () => (engineProcesses().length > 0 ? engineProcesses() : null), 25_000)
  pidA5 = spawned5 === null ? null : spawned5[0].pid
  const ready5 = spawned5 !== null && (await waitFor('engine-ready-stdin', async () => ((await portOpen(ENGINE_PORT)) ? true : null), 20_000)) === true
  // THE CLIENT CLOSES: that is the whole act (the transport's stdin ends, the app answers it).
  await appA5.close()
  const gone5 = pidA5 === null ? false : await waitGone([pidA5], 20_000)
  const portAfter5 = await portOpen(ENGINE_PORT)
  check('A5 (FR-27 §2 / the D-104 inverse): closing the MCP client — the stdio disconnect that used to `app.exit(0)` and skip `will-quit` — STOPS the host-spawned engine: the pid measured before the close is GONE after it, and `/engine/status` no longer answers. No orphan, and no adapter to hide one',
    pidA5 !== null && ready5 === true && gone5 === true && portAfter5 === false,
    short({ pid: pidA5, ready: ready5, alive: pidA5 === null ? null : alive(pidA5), port: portAfter5 }, 320))
}

// ---- B. RETIRED: THE ADAPTER IS NO LONGER THE PRODUCTION FORM ---------------------------------------------------------
// Block B measured the OPERATOR'S FIELD-WISE OVERRIDE (command = this app's interpreter, args = scripts/gnosis-bridge.mjs)
// and its authenticated chain — the shipped form while the host captured the credential and injected it nowhere (D-103).
// With 0.4.2's `capture` member the DECLARED form authenticates (block A), so the override is deleted and B measures nothing
// the app ships: an operator override is still SUPPORTED (the release's own escape, field-wise over the same declaration),
// but it is no longer this deployment's transport, and a battery that kept measuring it would be measuring a retired shape.
// The adapter STAYS in the repo as a TEST-ONLY transport (verify:gnosis-live boots it for the batch arm, verify:gnosis-unit
// drives its inverse rows BRIDGE-STOP-1/BRIDGE-ORPHAN-1), and its own parent-death guard (D-107) is unchanged.

// ---- C. `0.4.1`'s TWO CLAIMS, MEASURED --------------------------------------------------------------------------------
// C1: the file's only path is the NEXT boot. `enabled:false` was restored to `true` above; here it is written again and the
// app is BOOTED with it — the door answers `service-disabled` and no process exists, which is what makes B4's negative a
// claim about the SEED and not about an ignored file (A6 measured the seed in-session).
setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: false })
{
  const appC = await boot('disabled')
  const disabledC = await waitFor('service-disabled', async () => {
    const held = await appC.call('module:astrographer-gnosis.gnosis_wiki_list', {})
    return held?.reason === 'service-disabled' ? held : null
  }, 20_000)
  const runningC = ownedByThisProfile([...engineProcesses(), ...adapterProcesses()]).length
  check('C1: `enabled:false` in the file is honoured by the NEXT boot — the door answers `service-disabled` (`main.mjs:39853`) and NO adapter or engine exists. Together with A6 this pins the semantics the release actually ships: the FILE is a boot-time seed, the IPC is the live reload',
    disabledC !== null && disabledC?.status === 'refused' && runningC === 0,
    short({ door: { status: disabledC?.status, reason: disabledC?.reason }, processes: runningC, entry: serviceEntryOf(PROFILE_DIR, MODULE, SERVICE) }, 420))
  await appC.close()
  await sleep(900)
}
setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: true })
// C2: THE HOST'S EVENT SET IS FOUR NAMES, AND THE RELOAD SPEAKS THROUGH THEM — THERE IS NO POLICY-NAMED EVENT.
// **CORRECTED THIS PASS** (adversarial finding): the first version of this row concluded "the reload is silent to a module",
// which is FALSE. `refreshServicePolicy` → `supervisor.reload()` stops a RUNNING child un-quietly (`stopRecord(record, record.child === null)`, `main.mjs:39861`), so the reload announces itself as **`service-stopped`** (`:39748`) on the DECLARING
// module's bus (`emit: … eventsFor(manifest.name).emit(name, data)`, `:55104`) — and an `approve` then re-starts the record, so
// `service-ready`/`service-refused` follow. Those are the four events this app ALREADY subscribes to
// (`modules/astrographer-gnosis/index.ts:265-268` republishes the service state from them), which is why nothing NEW had to be
// wired: the reload reuses the existing announcement, it does not add one. The claim this row can make is measured on the
// DEPLOYED artifact: the emission set is EXACTLY those four, and no policy/approval-named event exists to subscribe to.
{
  const mainSource = readFileSync(join(ROOT, 'runtime', 'main', 'main.mjs'), 'utf8')
  const emitted = [...new Set([...mainSource.matchAll(/emit\([^,]*, "(service-[a-z]+)"/g)].map((match) => match[1]))].sort()
  const EXPECTED = ['service-exited', 'service-ready', 'service-refused', 'service-stopped']
  const policyEvent = /emit\([^,]*, "(?!service-(?:exited|ready|refused|stopped))[a-z-]*(?:policy|approval)[a-z-]*"/.exec(mainSource)
  // THE RELOAD'S OWN ANNOUNCEMENT, read where the release states it: `reload` passes `quiet` ONLY for a record that never ran,
  // and `stopRecord` emits `service-stopped` when it is not quiet. Both facts are read off the deployed bundle, so a release that
  // renames the announcement turns this row RED instead of leaving a doc claim behind.
  const reloadQuietOnlyWhenNeverRan = /reload: async \(next\) => \{\s*await Promise\.all\(\[\.\.\.records\.values\(\)\]\.map\(\(record2\) => stopRecord\(record2, record2\.child === null\)\)\)/u.test(mainSource)
  const stoppedEmittedUnquiet = /if \(!quiet\) emit\(record2, "service-stopped", \{\}\)/u.test(mainSource)
  check('C2: the HOST emits exactly FOUR service events (`service-ready`/`service-exited`/`service-stopped`/`service-refused`) and NO policy/approval-named event — and the live RELOAD announces itself through the EXISTING `service-stopped` (a running child is stopped un-quietly, then `service-ready`/`service-refused` follow the restart), the events this module ALREADY subscribes to. So there is no NEW event to wire and no policy-named one to wait for: this app\'s policy path (`workspace.policy`, this app\'s OWN record, asked over the bus per prepare) is untouched by a service-policy write',
    emitted.join(',') === EXPECTED.join(',') && policyEvent === null && reloadQuietOnlyWhenNeverRan && stoppedEmittedUnquiet,
    short({ emitted, policyEvent: policyEvent === null ? null : policyEvent[0], reloadQuietOnlyWhenNeverRan, stoppedEmittedUnquiet }, 420))
}

// THE BATTERY'S OWN PROVIDER IS STOPPED — a fixture the battery started must not outlive it (the D-107 lesson one level down).
if (providerChild !== null) {
  try { providerChild.kill('SIGTERM') } catch { /* gone */ }
  const gone = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 5_000)
    providerChild.once('exit', () => { clearTimeout(timer); resolve(true) })
  })
  if (!gone) { try { providerChild.kill('SIGKILL') } catch { /* gone */ } }
  check('A7: the battery\'s own embedding fixture was STOPPED — the provider process it started on ' + PROVIDER_URL + ' is gone before the verdict, so no later leg inherits a port it did not declare',
    providerSource !== 'stub' || gone === true,
    short({ provider: providerSource, gone }))
}

console.log(failures.length === 0
  ? '\n[verify-engine-lifecycle] ALL CHECKS PASSED'
  : `\n[verify-engine-lifecycle] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
process.exit(failures.length === 0 ? 0 : 1)
