// scripts/verify-engine-lifecycle.mjs — **THE HOST STARTS THE ENGINE** (`provident-electron@0.4.0`, FR-25's executor).
//
// LAYER (RCA-12): the ASSEMBLED-APP layer. A manifest's `lifecycle` is admitted and then EXECUTED by the host — spawn, the
// readiness gate, the restart budget and the quit stop are host behaviour, so no unit harness can see them. This battery boots
// the DEPLOYED app on a FRESH profile, with NO bridge started by the script, and measures three blocks from OUTSIDE the app:
//
//   A. THE DECLARED FORM (the manifest's own lifecycle: `command` is the engine binary, `args` name the port, `ready` is
//      `/engine/status`):  A0 the fresh slate, A1a/A1 the DEPLOYMENT STEP (the measured refusal, then the approval act),
//      A2 the host's spawn + the ready gate, A3 the NAMED PARK (the measured 401), A4 the quit stop.
//      B. THE PRODUCTION FORM (the operator override): B1a the digest, B1b the two pids, B2a/B2b/B2c the authenticated chain
//      (mirror, query, fact read), B4 THE FILE IS THE SEED (a policy edit while the app runs changes nothing), B3 the stop.
//      C. `0.4.1`'s TWO CLAIMS, MEASURED: C1 the file's only path is the NEXT boot (`service-disabled`), C2 the host emits
//      exactly FOUR service events and no policy/approval change event (so a module has nothing to subscribe to).
//      A1a the refusal a FRESH DEPLOYMENT must answer: `enabled:true` with NO approved digest does not start the service, and
//          the host names the digest it expects (a refusal is not a start: no process is spawned);
//      A1  the approval ACT: the deployment's helper writes exactly the digest the host named (two independent readings);
//      A2  with that digest in place the HOST spawns the engine: a `gnosis-server` process appears whose parent is the app (the
//          battery spawned nothing), and the readiness gate passes;
//      A3  **THE NAMED PARK (D-103 / FR-27)**: the DIRECT spawn cannot be authenticated — the host captures the engine's
//          framed credential for redaction only and injects it nowhere, so `gnosis_sync` mirrors nothing and every route but
//          `/engine/status` answers `401 unauthenticated`. The row is green only WHILE that premise stands.
//      A4  the app's quit STOPS the process: the engine's pid is gone.
//   B. THE PRODUCTION FORM (`provident-services.json`'s operator OVERRIDE, `command` = the app's transport adapter):
//      B1  the host supervises the adapter, and the adapter's engine is its child (both pids measured);
//      B2a/B2b/B2c  the AUTHENTICATED CHAIN the adapter makes possible: `gnosis_sync` mirrors (`sent` > 0), a query answers,
//          a fact read answers a page — three routes a `401` would refuse;
//      B3  the quit stops the adapter AND the engine.
//
// The two forms are the SAME declaration and the SAME executor: B differs only by the operator's field-wise override, which is
// the release's own escape (`D-596`). When the host injects the ready token, B's override is deleted and A is the deployment.
import { execSync } from 'node:child_process'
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
const ENGINE_PORT = 3788
const CDP_PORT = 9355
const ADAPTER = join(ROOT, 'scripts', 'gnosis-bridge.mjs')
const STORE = 'gnosis-engine-store.json'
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
setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: true })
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
const approvedA = await approveService({ profile: PROFILE_DIR, module: MODULE, service: SERVICE, grant: GRANT })
// **THE FILE\'S OWN PROPERTIES ARE MEASURED, NOT ASSERTED IN PROSE** (adversarial finding, this pass): the row used to say
// "at 0600" and test nothing, and `writeFileSync(…, {mode:0o600})` applies the mode ONLY AT CREATION — so a 0644 file left by a
// hand edit would have received the approval digest world-readable. A1a seeds the file with `version:1` (the host\'s own writer
// emits it, `main.mjs:39326`) and with 0644; the row requires that the approval keeps BOTH the top-level member and the 0600.
const policyMode = (() => { try { return statSync(servicePolicyPath(PROFILE_DIR)).mode & 0o777 } catch { return null } })()
check('A1: THE DEPLOYMENT STEP (2/2) — the approval ACT writes the digest the HOST named (two independent readings agree: the refusal\'s line and the helper\'s capture), the file carries it at **0600 MEASURED** on a file that was 0644 before the write, and the STANDING file\'s top-level members (`version`) survive the merge',
  typeof approvedA.digest === 'string' && /^[0-9a-f]{64}$/.test(approvedA.digest) && serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.approved === approvedA.digest
    && approvedA.digest === refusalNamedA
    && policyMode === 0o600 && readServicePolicy(PROFILE_DIR).version === 1,
  short({ digest: approvedA.digest, refusalNamed: refusalNamedA, mode: policyMode === null ? null : `0o${policyMode.toString(8)}`, version: readServicePolicy(PROFILE_DIR).version ?? null, file: servicePolicyPath(PROFILE_DIR) }))
let pidA = null
let appA = null
{
  appA = await boot('declared')
  // A2: the HOST spawns it. The pid is found from OUTSIDE, and its parent is the app's own process (never this script).
  const spawned = await waitFor('engine-process', () => (engineProcesses().length > 0 ? engineProcesses() : null), 25_000)
  pidA = spawned === null ? null : spawned[0].pid
  const ready = spawned === null ? false : await waitFor('engine-ready', async () => ((await portOpen(ENGINE_PORT)) ? true : null), 20_000)
  const statusTool = await appA.call('module:astrographer-gnosis.gnosis_status', {})
  check('A2: the HOST starts the declared engine on a fresh profile — the engine binary runs with the app as its PARENT (this battery spawned no bridge), and the readiness gate passes (`/engine/status` answers OK through the door)',
    pidA !== null && spawned[0].ppid !== process.pid && ready === true && statusTool?.engine !== undefined,
    short({ pid: pidA, ppid: spawned?.[0]?.ppid ?? null, battery: process.pid, port: ready, status: statusTool }))
  // A3: THE DOOR THROUGH THE ENGINE — the measured gap. The engine's every route but `/engine/status` needs the transport
  // token it prints on its framed stdout line; 0.4.0 captures that line (for REDACTION: `record.token` is used nowhere else)
  // and injects it nowhere — the door sends an override's vault credential or nothing. So the host spawns the engine, the ready
  // gate passes on the exempt route, and every authenticated call is answered `401`.
  // A3: **THE PARKED CONFIGURATION, NAMED** — THE DIRECT SPAWN (`command` = the engine binary) cannot be authenticated on
  // `provident-electron@0.4.0`, and this row states WHY with the evidence instead of leaving a gap in the record. The engine
  // prints its credential on a framed stdout line and requires it on every route but `/engine/status`; the host CAPTURES that
  // line (`dist/main/main.mjs:39591`, `startLocal`'s stdout `watch`) and uses it ONLY for redaction (`:39387`, `pushLog`) —
  // the request path injects `effective.auth` (the operator's vault credential) or NOTHING (`:39718-39729`). So the host
  // spawns the engine, the ready gate passes on the exempt route, and every authenticated call is answered `401`.
  //
  // THE PARK IS CHECKED IN BOTH DIRECTIONS, because a park that cannot notice its own end is a lie: the row is GREEN exactly
  // while the premise stands (the direct spawn answers 401 and the door NAMES the auth tier), and it goes RED the day the
  // package injects the captured token — at which point the override below is deleted and this row becomes the positive one.
  const syncedA = await appA.call('module:astrographer-gnosis.gnosis_sync', {})
  // THE CALL THAT REACHES THE ENGINE FIRST: `gnosis_wiki_list` is the mirror's own first ask (`listWikis`), so it is the one
  // that meets the auth tier. `gnosis_document_list` refuses BEFORE any request (`wiki-unknown`) because the mirror never
  // resolved a wiki — a second, quieter face of the same 401, and NOT the row's witness.
  // THE CALL IS BOUNDED-WAITED, NOT SAMPLED ONCE (measured flake, this pass): A2's readiness gate can pass a beat before the
  // supervisor's own state is `ready`, and the FIRST `gnosis_wiki_list` then answers `service-not-ready` — a correct refusal, but
  // not the row's subject. The claim is what the DOOR says once it reaches the engine, so the row waits (bounded) for that.
  const wikisA = await waitFor('wikis-auth-tier', async () => {
    const held = await appA.call('module:astrographer-gnosis.gnosis_wiki_list', {})
    return held?.reason === 'engine-unavailable' && held?.engineCode === 'unauthenticated' ? held : null
  }, 20_000)
  const directA = await fetch(`http://127.0.0.1:${ENGINE_PORT}/documents`, { signal: AbortSignal.timeout(3_000) })
  const directBody = await directA.text()
  // **THE ROW'S TEETH ARE THE TWO FACTS A FIX WOULD BREAK** (adversarial finding, this pass): the bare `401` measured OUTSIDE the
  // app, and the DOOR's named refusal (`reason:'engine-unavailable'` + `engineCode:'unauthenticated'` from `gnosis_wiki_list`,
  // the mirror's first ask). `gnosis_sync`'s `sent:0/mirrored:0` is recorded EVIDENCE, not a discriminator — the sync answers that
  // shape on every failure path (a disabled service, an absent engine, a 401), so a row that hung its claim on it could not fail.
  check('A3 (PARK, D-103 / FR-27): the DIRECT-spawn configuration cannot authenticate — the engine answers `401 unauthenticated` to a bare request AND the door NAMES the tier (`reason:\'engine-unavailable\'`, `engineCode:\'unauthenticated\'`), because the host captures the framed credential and injects it nowhere (`gnosis_sync` mirrors nothing: `sent:0`). GREEN only while that premise stands (a release that injects the token turns this row RED, and the override below is deleted)',
    syncedA?.status === 'synced' && Number(syncedA?.sent ?? 0) === 0 && Number(syncedA?.mirrored ?? 0) === 0
      && directA.status === 401 && /unauthenticated/.test(directBody)
      && wikisA !== null && wikisA?.status === 'refused' && wikisA?.reason === 'engine-unavailable' && wikisA?.engineCode === 'unauthenticated',
    short({ sync: { status: syncedA?.status, sent: syncedA?.sent, mirrored: syncedA?.mirrored, chunks: syncedA?.chunks }, direct: { status: directA.status, body: directBody }, wikis: wikisA }, 700))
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

// ---- B. THE PRODUCTION FORM: THE OPERATOR'S OVERRIDE PUTS THE TRANSPORT ADAPTER UNDER THE HOST -------------------------
// B1: the SAME declaration and the SAME executor; the override replaces `command`/`args` with the app's adapter (the engine's
// transport token has one consumer, the process that spawned it — until the host injects it, that process is the adapter).
// **THE COMMAND IS ABSOLUTE AND RUNS WITHOUT A SHELL**: the adapter is a Node program, so the override names the NODE
// INTERPRETER (this app's own) and the script as its first argument — never `node` from PATH, never a shell.
const override = {
  command: process.execPath,
  args: [ADAPTER, '--port', String(ENGINE_PORT), '--engine-port=auto', '--store', STORE],
  env: { PROVIDENT_EMBEDDINGS: 'ollama' },
}
const approvedB = await approveService({ profile: PROFILE_DIR, module: MODULE, service: SERVICE, override, grant: GRANT })
check('B1a: the OVERRIDE is a field-wise operator edit of the SAME lifecycle — the HOST computes the digest over the EFFECTIVE config, so the approved digest differs from the declared one (an override is an approval, not a bypass)',
  typeof approvedB.digest === 'string' && approvedB.digest !== approvedA.digest && serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)?.override?.command === process.execPath,
  short({ declared: approvedA.digest, overridden: approvedB.digest, file: servicePolicyPath(PROFILE_DIR) }))
let pidB = null
let adapterB = null
{
  const appB = await boot('override')
  const adapters = await waitFor('adapter-process', () => (adapterProcesses().length > 0 ? adapterProcesses() : null), 25_000)
  adapterB = adapters === null ? null : adapters[0].pid
  const engines = await waitFor('engine-child', () => (engineProcesses().length > 0 ? engineProcesses() : null), 25_000)
  pidB = engines === null ? null : engines[0].pid
  const ready = await waitFor('adapter-ready', async () => ((await portOpen(ENGINE_PORT)) ? true : null), 20_000)
  check('B1b: the HOST supervises the adapter (its pid) and the adapter supervises the engine (its pid, the adapter its parent) — ONE supervisor of record, the host',
    adapterB !== null && pidB !== null && engines[0].ppid === adapterB && ready === true,
    short({ adapter: adapterB, engine: pidB, engineParent: engines?.[0]?.ppid ?? null, port: ready }))
  // B2: the app's own function — the corpus mirror and a query.
  // B2: **THE SHIPPED CONFIGURATION'S AUTHENTICATED CHAIN** — the host spawned THIS adapter, the adapter read the engine's
  // framed credential and injects it, and three calls that a `401` would refuse all answer. One row per LINK in the chain,
  // because "the app works" is not a measurement:
  //   B2a the MIRROR (`gnosis_sync`) sends the corpus and the engine keeps it;
  //   B2b a QUERY (`/rag/query`) answers with results;
  //   B2c a FACT READ (`/wikis/:id/facts`) answers a page — an EMPTY page is the honest answer for a wiki whose facts nothing
  //       has written yet, and it is still proof: an unauthenticated read is refused `engine-unavailable` BEFORE any page.
  const syncedB = await waitFor('sync-sent', async () => {
    const held = await appB.call('module:astrographer-gnosis.gnosis_sync', {})
    return held?.status === 'synced' && Number(held.sent) > 0 ? held : null
  }, 30_000)
  check('B2a: with the ADAPTER under the host `gnosis_sync` MIRRORS the corpus (documents SENT > 0) — the authenticated write chain, with no bridge started by any script',
    syncedB !== null && Number(syncedB.sent) > 0,
    short({ sync: syncedB }, 480))
  const queryB = await appB.call('module:astrographer-gnosis.gnosis_query', { query: 'architecture', fresh: true })
  const resultCount = Array.isArray(queryB?.results) ? queryB.results.length : (Array.isArray(queryB?.items) ? queryB.items.length : 0)
  check('B2b: the QUERY answers from the engine (`gnosis_query` → `status:\'answered\'` with results) — a second authenticated route, so the chain is not one lucky write',
    queryB?.status === 'answered' && resultCount > 0,
    short({ query: { status: queryB?.status, engine: queryB?.engine, count: resultCount } }, 360))
  const factPage = await appB.call('module:astrographer-gnosis.gnosis_fact_list', {})
  check('B2c: the FACT READ answers a page (`gnosis_fact_list` → `status:\'answered\'` with `items`; empty is a page, a `401` is `engine-unavailable` and is NOT this shape) — the third route, on the wiki the mirror resolved',
    factPage?.status === 'answered' && Array.isArray(factPage?.items),
    short({ facts: { status: factPage?.status, total: factPage?.total, items: Array.isArray(factPage?.items) ? factPage.items.length : null, reason: factPage?.reason } }, 360))
  // **B4 — THE POLICY FILE IS THE SEED, READ ONCE AT BOOT** (`0.4.1`'s "live reload", measured). The release's reload is
  // `refreshServicePolicy` — called from ONE place, the admin-gated `provident:services:policy` IPC handler
  // (`dist/main/main.mjs:55370`, gated at `:55347`), which no module can reach (a module source naming `window.provident` is
  // refused `host-api-token`, `:37574`). There is NO watcher on `provident-services.json`: measured here by writing
  // `enabled:false` into the standing file WHILE the adapter runs — nothing changes in 4 s (the pid is alive, the engine
  // answers). The file takes effect at the NEXT boot (C1), and the app's own cache is therefore still the only path.
  // **THE DOOR ARM IS A COMPARISON, NOT A PRESENCE CHECK** (adversarial finding, this pass): `gnosis_status` ALWAYS answers
  // `{status:'answered', engine: …}` — the module's own reader falls back to `{state:'Unreachable', reason}` — so
  // `engine !== undefined` was true for every possible answer, including a door that had gone `service-disabled`. The row now
  // takes the engine's own word BEFORE the edit and requires the SAME word after it, and that the BEFORE word is a real one.
  const standingB = serviceEntryOf(PROFILE_DIR, MODULE, SERVICE)
  // the BEFORE state is BOUNDED-WAITED, not sampled once: a transient status-request failure would otherwise red the row
  const doorBeforeB = await waitFor('door-before', async () => {
    const held = await appB.call('module:astrographer-gnosis.gnosis_status', {})
    return typeof held?.engine?.state === 'string' && held.engine.state !== 'Unreachable' ? held : null
  }, 20_000)
  setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: false })
  await sleep(4_000)
  const reloadedB = adapterB !== null && alive(adapterB) && (await portOpen(ENGINE_PORT))
  const doorAfterEditB = await appB.call('module:astrographer-gnosis.gnosis_status', {})
  const stateBeforeB = doorBeforeB?.engine?.state ?? null
  const stateAfterB = doorAfterEditB?.engine?.state ?? null
  check('B4: the policy FILE is NOT watched — writing `enabled:false` into `provident-services.json` while the adapter runs changes NOTHING in 4 s: the pid is alive, `/engine/status` still answers, and the DOOR states the SAME engine state before and after the edit (a real one, never the module\'s `Unreachable` fallback). `0.4.1`\'s live reload is the host\'s admin-gated IPC write and nothing else (`refreshServicePolicy` at `main.mjs:55370`, inside `provident:services:policy`, its role check at `:55348-55350`); a module cannot reach it (`host-api-token`, `:37574`) and our app has no IPC route of its own. The file is the SEED, read once at boot',
    reloadedB === true && typeof stateBeforeB === 'string' && stateBeforeB !== 'Unreachable' && stateAfterB === stateBeforeB,
    short({ adapter: adapterB, alive: adapterB === null ? null : alive(adapterB), port: reloadedB, stateBefore: stateBeforeB, stateAfter: stateAfterB, fileEntry: serviceEntryOf(PROFILE_DIR, MODULE, SERVICE) }, 480))
  setServiceEntry(PROFILE_DIR, MODULE, SERVICE, standingB)
  let quitB = null
  try { await quitViaCdp(CDP_PORT) } catch (error) { quitB = String(error?.message ?? error) }
  await sleep(1_000)
  await appB.close()
  const stoppedB = await waitGone([adapterB, pidB].filter((pid) => pid !== null))
  check('B3: the app QUIT stops BOTH processes — the adapter (the host\'s service process) and the engine (its child) are gone',
    adapterB !== null && pidB !== null && stoppedB === true,
    short({ adapter: adapterB, adapterAlive: adapterB === null ? null : alive(adapterB), engine: pidB, engineAlive: pidB === null ? null : alive(pidB), quit: quitB }))
}

// ---- C. `0.4.1`'s TWO CLAIMS, MEASURED --------------------------------------------------------------------------------
// C1: the file's only path is the NEXT boot. `enabled:false` was restored to `true` above; here it is written again and the
// app is BOOTED with it — the door answers `service-disabled` and no process exists, which is what makes B4's negative a
// claim about the SEED and not about an ignored file.
setServiceEntry(PROFILE_DIR, MODULE, SERVICE, { enabled: false })
{
  const appC = await boot('disabled')
  const disabledC = await waitFor('service-disabled', async () => {
    const held = await appC.call('module:astrographer-gnosis.gnosis_wiki_list', {})
    return held?.reason === 'service-disabled' ? held : null
  }, 20_000)
  const runningC = ownedByThisProfile([...engineProcesses(), ...adapterProcesses()]).length
  check('C1: `enabled:false` in the file is honoured by the NEXT boot — the door answers `service-disabled` (`main.mjs:39761`) and NO adapter or engine exists. Together with B4 this pins the semantics `0.4.1` actually ships: the FILE is a boot-time seed, the IPC is the live reload',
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

console.log(failures.length === 0
  ? '\n[verify-engine-lifecycle] ALL CHECKS PASSED'
  : `\n[verify-engine-lifecycle] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
process.exit(failures.length === 0 ? 0 : 1)
