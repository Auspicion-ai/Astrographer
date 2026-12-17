// scripts/lib.mjs — shared paths and process helpers for the demo's deploy/start/verify.
//
// NOTHING in this file is app behaviour. It is the consumer's tooling: it locates the
// foundation, deploys its built artifacts, and talks to the running app over MCP.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** The untouched foundation. Override with PROVIDENT_FOUNDATION=<path>. */
export const FOUNDATION = resolve(ROOT, process.env.PROVIDENT_FOUNDATION ?? '../Provident-Electron')
/** **THE PUBLISHED FOUNDATION** (`provident-electron@0.1.1` on npm): the deployment's ARTIFACT source now that a package
 *  exists (Q1's "eventually" arrived). It ships `dist/main`, `dist/modules` (menus + tiles + workspace, the sample excluded)
 *  and `dist/renderer` — and NO `types`/`exports`, so the manifest declarations stay vendored (FR-20 P0 open, evidence: the
 *  package.json carries `main` and `files` only). `FOUNDATION` (the sibling source tree) remains the provenance of the
 *  generated vendor copy. */
export const FOUNDATION_PACKAGE = resolve(ROOT, 'node_modules', 'provident-electron')
export const FOUNDATION_PACKAGE_DIST = join(FOUNDATION_PACKAGE, 'dist')

export const MODULES_SRC = join(ROOT, 'modules')
export const MODULES_OUT = join(ROOT, 'dist', 'modules')
export const RUNTIME = join(ROOT, 'runtime')
export const PROFILE = join(ROOT, 'profile')

export const DEFAULT_PORT = Number(process.env.PROVIDENT_DEMO_PORT ?? 3799)

/** Resolve a package from the foundation's install — the consumer never installs its own copy. */
export const requireFromFoundation = createRequire(join(FOUNDATION, 'package.json'))

/** Import a file from the foundation's installed MCP SDK (its exports map is bypassed
 *  deliberately: a consumer's tooling reads the installed file, not a private path). */
export function sdkImport(relative) {
  return import(pathToFileURL(join(FOUNDATION, 'node_modules', '@modelcontextprotocol', 'sdk', 'dist', 'esm', relative)).href)
}

export function electronBinary() {
  const path = join(FOUNDATION, 'node_modules', '.bin', 'electron')
  if (!existsSync(path)) {
    throw new Error(`electron not found at ${path} — run "npm install" in ${FOUNDATION}`)
  }
  return path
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

export function ensureProfileGrant(file = join(PROFILE, 'provident-security.json'), grant) {
  if (!Array.isArray(grant) || grant.length === 0) {
    throw new Error(`[grant] Q5=C: the app must DECLARE its operator grant (e.g. ensureProfileGrant(path, ['read','dispatch','data','module'])) — refusing to write a default into ${file}`)
  }
  const unknown = grant.filter((group) => !GRANT_GROUPS.has(group))
  if (unknown.length > 0) throw new Error(`[grant] unknown group(s): ${unknown.join(', ')} — the vocabulary is ${[...GRANT_GROUPS].join(', ')}`)
  mkdirSync(dirname(file), { recursive: true })
  if (existsSync(file)) return { file, wrote: false, enabled: grant }
  const grants = { token: null, enabled: [...grant] }
  writeFileSync(file, `${JSON.stringify(grants, null, 2)}\n`, 'utf8')
  return { file, wrote: true, enabled: grant }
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
  // A container without user namespaces needs the sandbox off; the demo opts in.
  if (process.env.PROVIDENT_DEMO_NO_SANDBOX === '1') args.push('--no-sandbox')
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
