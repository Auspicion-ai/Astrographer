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
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
  'verify-gnosis': { transport: 'stdio', dom: 'none', guard: 'none' },
  'verify-panes': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-release-021': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-auth': { transport: 'http', dom: 'none', guard: 'child' },
  'verify-display': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-rich': { transport: 'http', dom: 'cdp', guard: 'child' },
  'verify-boot-open': { transport: 'http', dom: 'cdp', guard: 'child' },
})
const CAPABILITY_VOCABULARY = {
  transport: new Set(['stdio', 'http']),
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
