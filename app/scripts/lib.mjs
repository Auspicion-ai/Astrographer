// scripts/lib.mjs — shared paths and process helpers for the app's deploy/start/verify.
//
// NOTHING in this file is app behaviour. It is the consumer's tooling: it locates the foundation's artifacts, composes
// them, and talks to the running app over MCP.
//
// **EVERY PATH RESOLVES FROM THIS TREE OR FROM A DOCUMENTED ABSOLUTE LOCATION** (P1). The app composes from the PUBLISHED
// `provident-electron` package installed in its own `node_modules`; the foundation's SOURCE TREE is an OPTIONAL development
// override (`PROVIDENT_FOUNDATION`), never a default — nothing here may assume a sibling directory that a fresh checkout
// does not have. The one outside-the-repo path is the engine build cache (`~/.cache/gnosis-local`), which the engine owns
// and both trees share (see ENGINE_COPY). `npm run verify:paths` asserts all of it.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const NODE_MODULES = join(ROOT, 'node_modules')

/** **THE FOUNDATION'S SOURCE TREE — OPTIONAL, NOT A DEFAULT.** `PROVIDENT_FOUNDATION=<path>` (relative to this app or
 *  absolute) enables the development path: `deploy --source-tree` rebuilds the foundation from its own tree. Unset — the
 *  normal case — it is `null`, and every consumer either uses the app's own install or names the override. */
export const FOUNDATION = process.env.PROVIDENT_FOUNDATION ? resolve(ROOT, process.env.PROVIDENT_FOUNDATION) : null
/** **THE PUBLISHED FOUNDATION** (`provident-electron` on npm, installed here): the deployment's ARTIFACT source. It ships
 *  `dist/main`, `dist/modules` (menus + tiles + workspace, the sample excluded), `dist/renderer` and `dist/types`, plus the
 *  `build`/`preflight`/`reset` bins a host drives (`provident-preflight` is what `npm run preflight` runs). */
export const FOUNDATION_PACKAGE = join(NODE_MODULES, 'provident-electron')
export const FOUNDATION_PACKAGE_DIST = join(FOUNDATION_PACKAGE, 'dist')

export const MODULES_SRC = join(ROOT, 'modules')
export const MODULES_OUT = join(ROOT, 'dist', 'modules')
export const RUNTIME = join(ROOT, 'runtime')
export const PROFILE = join(ROOT, 'profile')

/** **THE ENGINE'S PATHS.** `~/.cache/gnosis-local` is the ONE documented outside-the-repo location: the engine's own build
 *  cache, cloned from the read-only checkout and shared by both trees (the demo's copy is retired; the cache is not demo
 *  state). `ENGINE_REPO` is the engine's checkout beside this repo — read-only, never written. */
export const ENGINE_COPY = resolve(process.env.PROVIDENT_ENGINE_COPY ?? join(homedir(), '.cache', 'gnosis-local'))
export const ENGINE_COPY_BIN = join(ENGINE_COPY, 'target', 'debug', 'gnosis-server')
export const ENGINE_REPO = resolve(process.env.PROVIDENT_ENGINE_REPO ?? join(ROOT, '..', '..', 'Gnosis'))
export const ENGINE_REPO_BIN = join(ENGINE_REPO, 'target', 'debug', 'gnosis-server')

export const DEFAULT_PORT = Number(process.env.PROVIDENT_APP_PORT ?? 3799)

/** Resolve from THIS app's install: `provident-electron` and its dependency `@modelcontextprotocol/sdk` are here, and
 *  `esbuild`/`typescript`/`electron` are the app's own devDependencies (the foundation declares esbuild as an OPTIONAL
 *  PEER — the consumer installs it). */
export const requireFromApp = createRequire(join(ROOT, 'package.json'))
/** The RESOLVED FILE of a specifier from this app's install — the path-shaped half of `requireFromApp`, for checks. */
export function resolveFromApp(specifier) {
  return requireFromApp.resolve(specifier)
}

/** The install ROOT of a package resolved from this app (handles a nested `node_modules`, which a hoist does not). */
function packageRoot(name) {
  let dir = dirname(requireFromApp.resolve(`${name}/package.json`))
  while (dir !== dirname(dir)) {
    const manifest = join(dir, 'package.json')
    if (existsSync(manifest)) {
      try {
        if (JSON.parse(readFileSync(manifest, 'utf8')).name === name) return dir
      } catch { /* a malformed manifest is not this package's root */ }
    }
    dir = dirname(dir)
  }
  throw new Error(`[lib] the root of '${name}' was not found from ${ROOT} — run "npm ci" in ${ROOT}`)
}

/** The installed MCP SDK's ESM file. The exports map is bypassed deliberately (the tooling imports the INSTALLED file). */
export function sdkPath(relative) {
  const path = join(packageRoot('@modelcontextprotocol/sdk'), 'dist', 'esm', relative)
  if (!existsSync(path)) throw new Error(`[lib] the installed MCP SDK has no dist/esm/${relative} — run "npm ci" in ${ROOT}`)
  return path
}

export function sdkImport(relative) {
  return import(pathToFileURL(sdkPath(relative)).href)
}

/** The Electron binary the app runs on: THIS app's install (the binary is downloaded by `npm ci`'s postinstall — see
 *  scripts/install-electron.mjs), with the foundation source tree as the development fallback when it is configured. */
export function electronBinary() {
  const candidates = [join(NODE_MODULES, '.bin', 'electron')]
  if (FOUNDATION !== null) candidates.push(join(FOUNDATION, 'node_modules', '.bin', 'electron'))
  for (const path of candidates) if (existsSync(path)) return path
  throw new Error(`electron not found at ${candidates[0]} — run "npm ci" in ${ROOT}${FOUNDATION === null ? '' : ` (or "npm install" in ${FOUNDATION})`}`)
}

/**
 * **KILL A SPAWNED TEST APP WHEN THE PARENT GOES AWAY** — including an abrupt one. A test script that spawns an
 * Electron app and is itself killed (a `timeout`, a terminal close, a harness restart) never runs its `finally`,
 * so the app would outlive the run and hold the profile/ports. This guard registers the kills ONCE per child:
 * on a normal exit, on SIGINT/SIGTERM (what `timeout` sends), and on an uncaught exception. `child.kill()` is
 * idempotent, so a script that also kills in `finally` is unaffected.
 */
export function guardChild(child) {
  let killed = false
  const stop = () => {
    if (killed) return
    killed = true
    try { child.kill() } catch { /* already gone */ }
  }
  process.once('exit', stop)
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => { stop(); process.exit(1) })
  process.once('uncaughtException', (error) => { stop(); console.error(error); process.exit(1) })
  return child
}

/**
 * Seed the demo profile's ONE operator grant file.
 *
 * The foundation imports this retired carrier exactly once, when its operator record is
 * created. The demo asks for `read`, `dispatch`, `graph`, `data`, `module` and `code`: the first
 * three drive/read the UI, `data` is the agent's data register (family writes, D-469), and
 * `module`+`code` are the invocation gate a module tool needs.
 * This is a profile file written by the consumer, never a foundation edit.
 */
/**
 * **THE OPERATOR GRANT IS DECLARED, NEVER DEFAULTED** (plan Q5=C — no default; the harness fails without a declaration).
 * Why: this file is the agent's reach. A shared default would hand every generated app the six groups this repo happened to
 * need (`read, dispatch, graph, data, module, code`) — including `graph` and `code` — and over-granted agents would become the
 * norm. Each battery declares the groups ITS scenarios exercise; `MINIMUM_GRANT` is the smallest set that can read the app
 * and dispatch a synthetic event, and it is what a boot-only gate (preflight) declares.
 *
 * A call without a valid declaration throws BEFORE the profile is written, so a missing grant is a failing check, not a
 * silently powerful agent.
 */
export const MINIMUM_GRANT = Object.freeze(['read', 'dispatch'])
const GRANT_GROUPS = new Set(['read', 'dispatch', 'graph', 'data', 'module', 'code'])

/** **THE HTTP CREDENTIAL IS SEEDED, NEVER ADDED TO A STANDING PROFILE** (C6, FR-24). The foundation imports
 *  `provident-security.json` exactly once, at the operator record's creation; a token written after that is not read.
 *  So the file is created WITH its token here, and an existing file is read back (never rewritten) — its token, possibly
 *  `null` on a profile that predates 0.2.0, is what the caller gets. */
export function ensureProfileGrant(file = join(PROFILE, 'provident-security.json'), grant, token = process.env.PROVIDENT_MCP_TOKEN ?? null, allowGuest = false) {
  if (!Array.isArray(grant) || grant.length === 0) {
    throw new Error(`[grant] Q5=C: the app must DECLARE its operator grant (e.g. ensureProfileGrant(path, ['read','dispatch','data','module'])) — refusing to write a default into ${file}`)
  }
  const unknown = grant.filter((group) => !GRANT_GROUPS.has(group))
  if (unknown.length > 0) throw new Error(`[grant] unknown group(s): ${unknown.join(', ')} — the vocabulary is ${[...GRANT_GROUPS].join(', ')}`)
  if (token !== null && (typeof token !== 'string' || token === '')) {
    throw new Error(`[grant] the HTTP token must be a non-empty string or null (got ${typeof token}) — refusing to write ${file}`)
  }
  mkdirSync(dirname(file), { recursive: true })
  if (existsSync(file)) {
    let standing = null
    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8'))
      if (typeof parsed?.token === 'string' && parsed.token !== '') standing = parsed.token
    } catch { /* a malformed standing file is the foundation's refusal to make, not ours to overwrite */ }
    // **THERE IS NO REWRITE PATH, AND A CALLER THAT ASKED FOR A CREDENTIAL IT DID NOT GET IS TOLD SO** (`C6`, FR-24):
    // the foundation imports this file ONCE, at the operator record's creation, so a token written into a standing profile
    // is never read — the connection would quietly fall to that profile's own record (a guest one when it holds no token)
    // while the battery believed it held the bearer. That is the D-61 shape (a plausible green on the wrong authority), so
    // the mismatch throws here, naming the fresh profile the caller has to create instead of rewriting anything.
    if (token !== null && standing !== token) {
      throw new Error(`[grant] ${file} already stands ${standing === null ? 'with no token' : 'with a different token'}, and the foundation imports it ONCE — seed the token where the profile is CREATED (a fresh profile) or unset PROVIDENT_MCP_TOKEN`)
    }
    return { file, wrote: false, enabled: grant, token: standing }
  }
  const grants = { token, enabled: [...grant] }
  // **THE GUEST TIER IS OPT-IN AND WRITTEN ONLY WHEN ASKED FOR** (`D-86`, `provident-electron@0.3.0`): the seed's third member
  // admits a credential-LESS request as `guest` while a presented unknown credential stays 401. Absent keeps 0.2.x's pair
  // byte for byte, so a seed written before this parameter existed reads exactly as it did.
  if (allowGuest === true) grants.allowGuest = true
  writeFileSync(file, `${JSON.stringify(grants, null, 2)}\n`, 'utf8')
  return { file, wrote: true, enabled: grant, token, allowGuest: allowGuest === true }
}

/**
 * **THE DOCUMENTED BEARER, MINTED PER RUN** (`provident-electron@0.2.0`'s shared security token; FR-24).
 *
 * A profile that carries the token refuses a request without it (401) and gives the one that presents it `ADMIN_ROLES` —
 * the whole 0.1.11 surface; a profile that carries none admits every request as `guest` (three `provident.*` tools). So
 * an HTTP battery needs a token, and it must be written where the profile is CREATED (`ensureProfileGrant`'s third
 * argument). The token is generated per process and kept in this process's ENV only — never in a committed file, never
 * printed. `perRunToken()` answers the one this process already minted (so a battery that boots twice seeds both boots
 * with one credential), and an operator's own `PROVIDENT_MCP_TOKEN` wins when set.
 */
export function perRunToken() {
  const held = process.env.PROVIDENT_MCP_TOKEN
  if (typeof held === 'string' && held !== '') return held
  const minted = randomBytes(32).toString('base64url')
  process.env.PROVIDENT_MCP_TOKEN = minted
  return minted
}

/** The MCP HTTP transport's header set for the documented bearer — `{}` when this process declared no token, so a battery
 *  that seeds none connects exactly as it always did (and is `guest`, which its own rows then show). */
export function authHeaders() {
  const token = process.env.PROVIDENT_MCP_TOKEN
  return typeof token === 'string' && token !== '' ? { authorization: `Bearer ${token}` } : {}
}

/**
 * **THE OPERATOR'S SERVICE POLICY** (`provident-electron@0.4.0`, `D-599`/FR-25): `<profile>/provident-services.json` (0600) is
 * the ONLY thing that starts a declared lifecycle. It is read ONCE at boot by the host; a module can never write it. The shape
 * is the release's own:
 *
 *   { "services": { "<module>": { "<service>": { "enabled": true, "approved": "<effective-config digest>",
 *                                              "override": { … } } } } }
 *
 * **THE APPROVAL IS AN OPERATOR ACT, AND 0.4.0 HAS NO UI FOR IT** (the release's OWNED row says so): the host logs
 * `service-approval-required` with the EXPECTED digest when the file's `approved` does not match the effective config, and the
 * digest is over the manifest merged with the override. Rather than re-implement that digest here (a SECOND AUTHORITY over a
 * value the host owns), `approveService` boots the app once with `enabled:true` and NO digest, reads the host's own line, and
 * writes what the host named. A digest the host disagrees with is a refusal at the next boot, never a silent difference.
 */
export const SERVICE_POLICY_FILE = 'provident-services.json'
export function servicePolicyPath(profile = PROFILE) {
  return join(profile, SERVICE_POLICY_FILE)
}
export function readServicePolicy(profile = PROFILE) {
  try {
    const parsed = JSON.parse(readFileSync(servicePolicyPath(profile), 'utf8'))
    // **AN ARRAY IS NOT A POLICY** (adversarial fix, `0.4.1` pass): an object spread of an array yields `{0:…, services:…}`, and
    // `setServiceEntry` now PRESERVES the standing top level — so a malformed file would have been written back with the garbage
    // attached. The host's own reader ignores a non-object the same way.
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : { services: {} }
  } catch { return { services: {} } }
}
/** **A SERVICE ENTRY IS MERGED INTO THE STANDING FILE, NEVER REPLACED** (adversarial fix): the file is the operator's, it
 *  may carry OTHER services and OTHER modules, and an entry may carry `checks` (a binary pin) the caller knows nothing about — a
 *  whole-file rebuild silently deleted both, i.e. approval would have REMOVED hardening. `setServiceEntry` writes one entry over
 *  the standing one and leaves every other member alone; `writeServicePolicy` stays for a caller that really means the whole file.
 *
 *  **TWO FIXES FROM THE `0.4.1` PASS'S ADVERSARIAL REVIEW, BOTH ABOUT MEMBERS THIS HELPER DOES NOT OWN:**
 *  (a) **THE TOP LEVEL IS PRESERVED, NOT REBUILT.** `0.4.1`'s own writer emits `{version:1, services:{…}}` (`main.mjs:39329`), and
 *      the first version of this helper rebuilt `{services}` — so an approval over a panel-written file silently DROPPED
 *      `version` (harmless on `0.4.1`, which ignores it, but the day a release reads any top-level member, our helper would have
 *      been the thing that deleted it). The spread is now `{...standing, services}`.
 *  (b) **THE MODE IS SET, NOT REQUESTED.** `writeFileSync(…, {mode:0o600})` applies `mode` ONLY AT CREATION: over an existing
 *      0644 file (an operator's hand edit, an editor's save) the approval digest landed world-readable. `chmodSync` after the
 *      write makes the 0600 a property of every write. The battery's row `A1` asserts it rather than claiming it. */
export function setServiceEntry(profile, module, service, entry) {
  const standing = readServicePolicy(profile)
  const services = standing !== null && typeof standing === 'object' && standing.services !== null && typeof standing.services === 'object' ? standing.services : {}
  const heldModule = services[module] !== null && typeof services[module] === 'object' ? services[module] : {}
  const merged = { ...heldModule, [service]: { ...(heldModule[service] ?? {}), ...entry } }
  const next = { ...standing, services: { ...services, [module]: merged } }
  const file = servicePolicyPath(profile)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 })
  try { chmodSync(file, 0o600) } catch { /* a filesystem without modes is the same absence */ }
  return file
}
/** Write the policy ATOMICALLY-ish and 0600 (the release's own file mode): the host reads it once, at boot. **THE MODE IS SET,
 *  NOT REQUESTED** — the same adversarial fix `setServiceEntry` carries: `writeFileSync`'s `mode` applies only at creation, so an
 *  existing 0644 file would otherwise keep its permissions and receive an approval digest world-readable. */
export function writeServicePolicy(profile, policy) {
  const file = servicePolicyPath(profile)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(policy, null, 2)}\n`, { mode: 0o600 })
  try { chmodSync(file, 0o600) } catch { /* a filesystem without modes is the same absence */ }
  return file
}
/** One service's entry, without mutating anything: `{enabled, approved?, override?}` or `undefined`. */
export function serviceEntryOf(profile, module, service) {
  const held = readServicePolicy(profile)
  return held?.services?.[module]?.[service] ?? undefined
}
/** **THE HOST'S OWN DIGEST LINE, READ ONE WAY** (adversarial fix, `0.4.1` pass): the host prints the expected digest inside
 *  the same `console.error` sink a MODULE's `ctx.log` uses, so the scan must name the module and the service and allow
 *  `util.inspect`'s line wrapping between the tokens. This was a private scan inside `approveService`; the battery's own
 *  refusal row re-implemented it and the two had already drifted (one buffer window was 800, the other 900), so it is ONE
 *  exported function both callers use — a second authority over a value the host owns is the defect this file exists to avoid. */
export function serviceDigestFrom(text, module, service) {
  const escapeOf = (held) => String(held).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const wanted = new RegExp(`service-approval-required[\\s\\S]{0,900}?module: '${escapeOf(module)}'[\\s\\S]{0,300}?service: '${escapeOf(service)}'[\\s\\S]{0,600}?digest: '([0-9a-f]{64})'`)
  const match = wanted.exec(text)
  return match === null ? null : match[1]
}

/**
 * **THE APPROVAL CAPTURE.** Write `enabled:true` (+ the caller's override) with NO digest, boot the app once, and take the
 * digest the HOST prints (`service-approval-required {digest}`). The boot is a throwaway: no MCP client, no renderer, and the
 * service never starts (the approval is missing by construction), so no child process is ever left behind.
 */
// **THE CAPTURE'S CLOCK IS 90 s, NOT 45 s** (measured on the `0.4.2` adoption): the capture boot is a COLD boot on a FRESH
// profile while a battery's own engine (or another leg) may be compiling/starting beside it, and a fresh profile's first boot
// reaches the supervisor's refusal after the corpus seed and the module install. The digest is not late — the bound was tight.
// A refusal that never arrives is still a red: the helper REJECTS with the stderr tail it captured.
export async function approveService({ profile = PROFILE, module, service, override, grant, timeoutMs = 90_000 } = {}) {
  if (typeof module !== 'string' || module === '' || typeof service !== 'string' || service === '') {
    throw new Error('[service-policy] approveService needs the module and the service name')
  }
  // **THE GRANT IS SEEDED BEFORE THE CAPTURE BOOT**, because the foundation writes a minimal default into a fresh profile's
  // `provident-security.json` at its FIRST boot and never rewrites it (`ensureProfileGrant`'s standing-file rule) — a capture
  // boot that ran first would leave a profile whose later sessions carry no `module` group.
  if (Array.isArray(grant) && grant.length > 0) ensureProfileGrant(join(profile, 'provident-security.json'), grant)
  // THE CAPTURE'S OWN ENTRY: `enabled`, the override, and NO digest (so the host names one). The standing entry's other
  // members (the operator's `checks`) are LEFT IN PLACE by `setServiceEntry`.
  const entry = { enabled: true }
  if (override !== undefined) entry.override = override
  setServiceEntry(profile, module, service, { ...entry, approved: undefined })
  mkdirSync(profile, { recursive: true })
  let captureChild = null
  const digest = await new Promise((resolve, reject) => {
    // **THE CAPTURE BOOT HOLDS ITS STDIN OPEN** (`0.4.2`, D-116): this boot is not a client — it wants the app to stay up until
    // the supervisor names the digest it expects — and `stdio[0] = 'ignore'` gives it `/dev/null`, i.e. EOF at once, i.e. the
    // shape of a client that has just DISCONNECTED. `0.4.1` tolerated that by luck (the digest usually won the race); `0.4.2`
    // runs the service stop on that path (FR-27 §2) and the app exits before it names anything. A pipe nobody writes to and
    // nobody ends keeps the transport up for exactly as long as this helper needs it.
    const child = spawn(electronBinary(), [ROOT, `--provident-user-data=${profile}`, '--app-namespace=rag', '--mcp-transport=stdio'], {
      cwd: ROOT,
      env: { ...process.env },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    captureChild = child
    let held = ''
    const timer = setTimeout(() => {
      finish(new Error(`[service-policy] the host printed no approval digest for ${module}.${service} inside ${timeoutMs} ms (stderr so far: ${held.slice(-600)})`))
    }, timeoutMs)
    let settled = false
    function finish(value) {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try { child.kill('SIGTERM') } catch { /* already gone */ }
      setTimeout(() => { try { child.kill('SIGKILL') } catch { /* gone */ } }, 2_000).unref?.()
      if (value instanceof Error) reject(value)
      else resolve(value)
    }
    // **THE SCAN IS THE EXPORTED ONE** (`serviceDigestFrom`): the record must name THIS module and THIS service (the host's
    // `console.error` sink is shared with a module's own `ctx.log`), and `util.inspect` wraps a long record across lines, so it
    // scans the BUFFER with bounded gaps rather than a line. One implementation, so the battery's refusal row cannot drift.
    const scanLine = (text) => serviceDigestFrom(text, module, service)
    let carry = ''
    const scan = (chunk) => {
      carry += String(chunk)
      if (carry.length > 200_000) carry = carry.slice(-100_000)
      held = carry.slice(-8_000)
      const digest = scanLine(carry)
      if (digest !== null) finish(digest)
    }
    child.stdout?.on('data', scan)
    child.stderr?.on('data', scan)
    child.on('error', (error) => finish(error))
    child.on('exit', (code) => {
      const digest = scanLine(carry)
      if (digest !== null) finish(digest)
      else if (!settled) finish(new Error(`[service-policy] the app exited (${code ?? 'signal'}) before naming the approval digest for ${module}.${service} (stderr so far: ${held.slice(-600)})`))
    })
  })
  const approved = { enabled: true, approved: digest }
  if (override !== undefined) approved.override = override
  setServiceEntry(profile, module, service, approved)
  // **THE CAPTURE BOOT IS AWAITED, NOT JUST KILLED** (adversarial fix, this pass): the caller boots the app immediately after, and
  // two Electron instances over one `userData` race. The kill is bounded; a child that will not die is reported by the next boot's
  // behaviour rather than silently overlapping this one.
  const exit = new Promise((resolve) => {
    if (captureChild === null) { resolve(true); return }
    const timer = setTimeout(() => resolve(false), 6_000)
    captureChild.once('exit', () => { clearTimeout(timer); resolve(true) })
  })
  const clean = await exit
  return { profile, module, service, digest, file: servicePolicyPath(profile), exitAwaited: clean }
}

/**
 * Start the deployed foundation as the app. `electron .` reads THIS project's
 * package.json (`main` → runtime/main/main.mjs); the foundation's own directory is
 * only ever read for its built artifacts and its installed dependencies.
 */
export function spawnApp({ port = DEFAULT_PORT, profile = PROFILE, stdio = 'inherit', extraArgs = [], grant } = {}) {
  ensureProfileGrant(join(profile, 'provident-security.json'), grant)
  mkdirSync(profile, { recursive: true })
  const args = [
    ROOT,
    `--provident-user-data=${profile}`,
    '--app-namespace=rag',
    '--mcp-transport=http',
    `--mcp-port=${port}`,
    ...extraArgs,
  ]
  // A container without user namespaces needs the sandbox off; the operator opts in explicitly (it is our app's own
  // variable — there is no demo-era alias, this is a production build).
  if (process.env.PROVIDENT_APP_NO_SANDBOX === '1') args.push('--no-sandbox')
  return spawn(electronBinary(), args, {
    cwd: ROOT,
    env: { ...process.env },
    stdio,
  })
}

/**
 * **CAPABILITY DECLARATIONS** (plan Q2=C — the harness boots both hosts, and a declared capability is a CONTRACT).
 *
 * Every battery states what it needs: `transport` (how it talks to the app), `dom` (whether it measures the assembled DOM
 * through CDP), `guard` (whether it must own the child's lifetime). The table below is the committed expectation: a battery
 * whose declaration disagrees with it fails at boot, and a CDP battery that performs no evaluate fails at the end — a UI
 * scenario can never silently degrade to a transport-only check (the RCA-12 blind spot).
 */
export const BATTERY_CAPABILITIES = Object.freeze({
  'verify': { transport: 'stdio', dom: 'none', guard: 'none' },
  'verify-event': { transport: 'stdio', dom: 'none', guard: 'none' },
  'verify-template': { transport: 'stdio', dom: 'none', guard: 'none' },
  'verify-cascade-persist': { transport: 'stdio', dom: 'none', guard: 'none' },
  // **THE ENGINE'S LIFECYCLE IS HOST BEHAVIOUR** (C, 0.4.0/FR-25): spawn, the ready gate, restart and the quit stop are
  // measured from OUTSIDE the app, on a fresh profile, with no DOM and no CDP.
  'verify-engine-lifecycle': { transport: 'stdio', dom: 'none', guard: 'none' },
  'verify-gnosis': { transport: 'stdio', dom: 'none', guard: 'none' },
  'verify-panes': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-release-021': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-auth': { transport: 'http', dom: 'none', guard: 'child' },
  'verify-display': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-rich': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-boot-open': { transport: 'http', dom: 'cdp', guard: 'child' },
  // **THE 0.6.0 ACCEPTANCE LEGS** (`2026-12-24`): the rows FR-29 §8.3 / FR-31 §8.4 filed as READINGS are driven on the
  // ASSEMBLED app — an HTTP transport, a real CDP gesture on the authored textarea (and a call-frame read in the renderer),
  // and an app this battery owns (it spawns, and `stopApp` proves it gone). APP-level (`RCA-12`), never envelope.
  'verify-acceptance-060': { transport: 'http', dom: 'cdp', guard: 'child' },
  // **THE DR-8 RULE-PAIR LEG** (`2026-12-24`): the two authored defs the `0.6.0` event view unblocked — the Backspace-at-marker rule
  // and the composition gate — driven by REAL CDP presses on the authored `editor-md-surface`, with the model read back over HTTP.
  // APP-level (`RCA-12`): it measures the assembled app, never the envelope.
  'verify-live-syntax-gate': { transport: 'http', dom: 'cdp', guard: 'child' },
  // **A NODE-ONLY LEG HAS NO TRANSPORT AT ALL** (`2026-12-24`, the service bridge's Unit 1): the capability verifier is a PURE
  // function driven against the published worked vector — no app, no engine, no socket, no child. **THE RULE: a leg with no
  // transport declares `none`; it must never declare `stdio` to mean "nothing".** `stdio` is a claim that a host was booted and
  // its pipes carried the measurement (every `verify-*` node leg above stands on exactly that), so borrowing it for a leg that
  // boots nothing would be a false claim in the one table the harness trusts — and `none` is the vocabulary's word for it (added
  // to `CAPABILITY_VOCABULARY.transport` below in the same change, so the declaration is validated, not merely tolerated).
  'bridge-capability-unit': { transport: 'none', dom: 'none', guard: 'none' },
})
const CAPABILITY_VOCABULARY = {
  // `none` is a TRANSPORT value on purpose: a leg that boots nothing declares `none`, never a false `stdio` (see the table's
  // `bridge-capability-unit` row). `dom`/`guard` already had `none`; the transport axis lacked the same word for the same fact.
  transport: new Set(['stdio', 'http', 'none']),
  dom: new Set(['none', 'cdp']),
  guard: new Set(['none', 'child']),
}

/** Validate a battery's declaration against the committed table and print the canonical capability line. Throws (a failing
 *  battery, never a skipped one) when the declaration is malformed or disagrees with the table. */
export function declareCapabilities(label, declaration) {
  const expected = BATTERY_CAPABILITIES[label]
  if (expected === undefined) throw new Error(`[capabilities] '${label}' has no row in BATTERY_CAPABILITIES — declare it there first`)
  for (const field of ['transport', 'dom', 'guard']) {
    const value = declaration?.[field]
    if (!CAPABILITY_VOCABULARY[field].has(value)) throw new Error(`[capabilities] ${label}.${field} = ${String(value)} is not one of ${[...CAPABILITY_VOCABULARY[field]].join('|')}`)
    if (expected[field] !== value) throw new Error(`[capabilities] ${label}.${field} declares '${value}' but the table says '${expected[field]}' — update BATTERY_CAPABILITIES deliberately, not incidentally`)
  }
  const line = `[capabilities] ${label} transport=${declaration.transport} dom=${declaration.dom} guard=${declaration.guard}`
  console.log(line)
  return Object.freeze({ ...declaration })
}

/** The post-hoc half: a battery that DECLARED a DOM capability must have exercised it (evaluates > 0), and one that declared
 *  none must not have. Returns a failure string when the declaration lies, null when it holds. */
export function capabilityViolation(label, exercised) {
  const expected = BATTERY_CAPABILITIES[label]
  if (expected === undefined) return `[capabilities] '${label}' has no row in BATTERY_CAPABILITIES`
  const evaluates = Number(exercised?.evaluates ?? 0)
  if (expected.dom === 'cdp' && !(evaluates > 0)) return `[capabilities] ${label} declared dom=cdp but performed 0 CDP evaluates — a UI scenario must not degrade to transport-only`
  if (expected.dom === 'none' && evaluates > 0) return `[capabilities] ${label} declared dom=none but performed ${evaluates} CDP evaluates — declare it in BATTERY_CAPABILITIES`
  return null
}

/**
 * **THE TRANSPORT DECLARATION'S DETECTOR** (`MD-5`; `DECIDED: LEG-TRANSPORT-NONE`).
 *
 * `CAPABILITY_VOCABULARY.transport` admits `none` so that *"a leg with no transport declares `none`, never `stdio` to mean
 * nothing"* can be SAID. Saying it is not enforcing it: `declareCapabilities` checks that the word is in the vocabulary and agrees
 * with the committed table (both about the WRITING), and `capabilityViolation` counts CDP `evaluate`s against `dom`. Until this
 * function there was nothing that compared a transport declaration with what the leg actually DID — a `transport:'none'` leg that
 * spawned a child, opened a CDP session or ran an `evaluate` validated clean, and an app-booting leg could declare `none` and pass.
 *
 * `facts` is `{ child?: boolean, cdp?: boolean, evaluates?: number }` — the three things a transport buys: a spawned process, a
 * page session reached over a socket, and an `evaluate` that ran in it. The two directions are both lies:
 *   · `none` + ANY of them → the leg booted a host and said it booted nothing;
 *   · `stdio`/`http` + no child → the leg declared a host it never booted (`stdio` is a claim that a host's pipes carried the
 *     measurement; `http` that an endpoint answered).
 * `decl` is the caller's own declaration (what `declareCapabilities` returned, which it already pinned against the table), and it
 * is re-pinned here so a caller cannot pass a decl the table disagrees with and get a verdict on the wrong claim.
 *
 * Returns a failure string naming the label when the declaration lies, `null` when it holds — `capabilityViolation`'s shape, so a
 * battery can `if (violated !== null) fail(...)` before its verdict. Driven by `scripts/verify-battery-exit-unit.mjs`'s
 * `BATTERY-TRANSPORT-*` rows with FABRICATED facts (red-first), and called from the legs that declare `none`.
 */
export function transportViolation(label, decl, facts) {
  const transport = decl?.transport
  if (!CAPABILITY_VOCABULARY.transport.has(transport)) {
    return `[capabilities] ${label}.transport = ${String(transport)} is not one of ${[...CAPABILITY_VOCABULARY.transport].join('|')}`
  }
  const expected = BATTERY_CAPABILITIES[label]
  if (expected === undefined) return `[capabilities] '${label}' has no row in BATTERY_CAPABILITIES`
  if (expected.transport !== transport) {
    return `[capabilities] ${label} declares transport='${transport}' but the table says '${expected.transport}' — update BATTERY_CAPABILITIES deliberately, not incidentally`
  }
  const child = facts?.child === true
  const cdp = facts?.cdp === true
  const evaluates = Number(facts?.evaluates ?? 0)
  if (transport === 'none') {
    if (child) return `[capabilities] ${label} declared transport=none but reported a SPAWNED CHILD — a leg with no transport boots nothing; declare the transport it grew`
    if (cdp) return `[capabilities] ${label} declared transport=none but reported a LIVE CDP SESSION — a page session only exists behind a host that was booted`
    if (evaluates > 0) return `[capabilities] ${label} declared transport=none but performed ${evaluates} CDP evaluate(s) — one evaluate is already a transport that ran`
    return null
  }
  if (!child) return `[capabilities] ${label} declared transport=${transport} but reported NO child process — it declared a host it never booted (a node-only leg declares transport='none')`
  return null
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// **THE BATTERY LIFECYCLE: A VERDICT IS NOT AN EXIT** (D-111, measured `2026-12-21`).
//
// `verify-panes-live.mjs` printed its four PASS rows and `[verify-panes] ALL CHECKS PASSED`, then sat at 0.0 % CPU for **7 h 37 m**
// and the gate never reached another leg. The cause was the same shape D-108 recorded one battery over: `child.kill()` SIGTERMs
// the npm `electron` SHIM, the shim forwards the signal, Chromium closes its window and KEEPS RUNNING, the shim waits for a child
// that never dies — so the battery's `ChildProcess` handle never closes and the process depends on the event loop draining to end.
// It does not drain. A green log and a hung shell are the same run.
//
// These two helpers are the contract every battery now ends with:
//   · `stopApp(...)` — the D-108 escalation, ONE implementation: prove ownership of the app before killing anything, send the
//     page close on the caller's own CDP session, require the endpoint to REFUSE a connection, SIGKILL the BROWSER pid (the npm
//     shim's death proves nothing — it is the browser's grandparent), and report what was measured;
//   · `exitWithVerdict(failures)` — the verdict's code, as the last statement, after the app is gone.
//
// `scripts/battery-run.mjs` then ASSERTS the two facts per leg (a verdict line, and an exit within the grace bound of printing
// it), so a future hang is a red row in 30 s instead of a lost night.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════

/** The pid of the BROWSER that owns a CDP endpoint, read from the browser target's own process table. */
async function cdpBrowserPid(cdpPort, timeoutMs = 1_500) {
  if (cdpPort === null || cdpPort === undefined) return null
  try {
    const version = await (await fetch(`http://127.0.0.1:${Number(cdpPort)}/json/version`, { signal: AbortSignal.timeout(timeoutMs) })).json()
    const url = typeof version?.webSocketDebuggerUrl === 'string' ? version.webSocketDebuggerUrl : ''
    if (url === '') return null
    return await new Promise((resolve) => {
      const socket = new WebSocket(url)
      const timer = setTimeout(() => { try { socket.close() } catch { /* gone */ } ; resolve(null) }, timeoutMs)
      socket.addEventListener('error', () => { clearTimeout(timer); resolve(null) }, { once: true })
      socket.addEventListener('open', () => socket.send(JSON.stringify({ id: 1, method: 'SystemInfo.getProcessInfo' })), { once: true })
      socket.addEventListener('message', (event) => {
        const message = JSON.parse(event.data)
        if (message.id !== 1) return
        clearTimeout(timer)
        const rows = Array.isArray(message.result?.processInfo) ? message.result.processInfo : []
        const browser = rows.find((row) => row && row.type === 'browser')
        try { socket.close() } catch { /* gone */ }
        resolve(browser !== undefined && Number.isInteger(browser.id) ? browser.id : null)
      })
    })
  } catch { return null }
}

/** Is this pid (or one of its ancestors, to `depth`) the process whose command line names `needle`? */
function pidOwns(pid, needle, depth = 5) {
  if (!Number.isInteger(pid) || needle === null || needle === undefined || needle === '') return false
  let cursor = pid
  for (let step = 0; step < depth && Number.isInteger(cursor) && cursor > 1; step += 1) {
    try {
      const cmdline = readFileSync(`/proc/${cursor}/cmdline`, 'utf8')
      if (cmdline.includes(needle)) return true
      const stat = readFileSync(`/proc/${cursor}/stat`, 'utf8')
      cursor = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1])
    } catch { return false }
  }
  return false
}

const pidAlive = (pid) => { if (!Number.isInteger(pid)) return false; try { process.kill(pid, 0); return true } catch { return false } }
const sleepMs = (ms) => new Promise((done) => setTimeout(done, ms))

/** The endpoint is GONE only when it REFUSES a connection — a timeout is a wedged app, which is never "closed". */
async function waitRefused(port, timeoutMs) {
  if (port === null || port === undefined) return true
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      await fetch(`http://127.0.0.1:${Number(port)}/json/version`, { signal: AbortSignal.timeout(500) })
      await sleepMs(200)
    } catch (error) {
      const code = String(error?.cause?.code ?? error?.code ?? '')
      if (/ECONNREFUSED|ECONNRESET|EHOSTUNREACH|EPIPE/.test(code)) return true
      await sleepMs(200)
    }
  }
  return false
}

/**
 * **THE D-108 ESCALATION, ONCE** (D-111). `child` is the npm shim this battery spawned; `ws` its CDP page session (if any);
 * `cdpPort`/`profile` identify the app; `browserPid` is accepted when the caller already read it (it must be read BEFORE the
 * page closes: the renderer that names the profile dies with it, so a proof taken later can never succeed).
 *
 * Answers the four facts it measured — `{quit, closed, browserGone, exited, killed, browser}` — so a battery can ASSERT its own
 * teardown instead of assuming it. Never throws: a battery's verdict must not depend on the teardown's error path.
 */
export async function stopApp({ child = null, ws = null, cdpPort = null, profile = null, browserPid = null, timeoutMs = 10_000 } = {}) {
  const report = { quit: 'none', closed: false, browserGone: false, exited: false, killed: false, browser: Number.isInteger(browserPid) ? browserPid : null }
  // (1) THE BROWSER'S IDENTITY AND OWNERSHIP, WHILE ITS RENDERERS STILL EXIST.
  let browser = report.browser
  if (browser === null) browser = await cdpBrowserPid(cdpPort)
  const mine = browser === null ? profile === null : (profile === null ? true : pidOwns(browser, `--user-data-dir=${profile}`) || pidOwns(browser, `--provident-user-data=${profile}`))
  report.browser = browser
  // (2) THE APP'S OWN QUIT, on the caller's own session: closing the PAGE closes the window (measured: `Page.close` ends THIS app
  //     in 679 ms), while `Browser.close` does not end an HTTP boot at all. Fired, never awaited — the socket dies with it.
  if (ws !== null && ws !== undefined && typeof ws.send === 'function' && ws.readyState === 1) {
    try { ws.send(JSON.stringify({ id: 9001, method: 'Page.close' })); report.quit = 'sent' } catch { /* gone */ }
  }
  // (3) THE ENDPOINT MUST REFUSE A CONNECTION.
  report.closed = await waitRefused(cdpPort, Math.min(timeoutMs, 6_000))
  // (4) THE BROWSER PROCESS IS THE APP: killed whenever it is still alive, and ONLY when it is provably ours.
  if (browser !== null && pidAlive(browser) && mine === true) {
    report.killed = true
    try { process.kill(browser, 'SIGKILL') } catch { /* gone */ }
    for (let attempt = 0; attempt < 25 && pidAlive(browser); attempt += 1) await sleepMs(200)
    report.closed = report.closed || await waitRefused(cdpPort, 4_000)
  }
  report.browserGone = browser === null ? report.closed : !pidAlive(browser)
  // (5) THE SHIM is measured last and is NOT the app (it is the browser's grandparent).
  if (child !== null && child !== undefined) {
    if (child.exitCode === null && child.signalCode === null) {
      await Promise.race([
        new Promise((done) => { child.once('exit', done); setTimeout(done, 4_000) }),
        sleepMs(4_000),
      ])
    }
    if (child.exitCode === null && child.signalCode === null) { try { child.kill('SIGKILL'); report.killed = true } catch { /* gone */ } }
    report.exited = child.exitCode !== null || child.signalCode !== null
  } else {
    report.exited = report.closed
  }
  return report
}

/**
 * **THE LAST STATEMENT OF EVERY BATTERY** (D-111): print the verdict, then exit with ITS code. Nothing about a battery may depend
 * on the event loop draining; the 7 h 37 m hang was exactly that dependency. A battery whose app is still running may pass this
 * (its handle no longer matters — `process.exit` ends the process), but the app would then be a leftover for the NEXT leg, which
 * is why the teardown (`stopApp`) runs BEFORE this and its own row asserts it.
 */
export function exitWithVerdict(failures) {
  const list = Array.isArray(failures) ? failures : []
  process.exit(list.length === 0 ? 0 : 1)
}
