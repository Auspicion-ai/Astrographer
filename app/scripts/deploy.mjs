// scripts/deploy.mjs — assemble a self-contained instance of the untouched foundation.
//
// What "untouched" means here, concretely:
//   · the foundation's git tree is never edited (no file is written under it);
//   · its PRODUCTION build (`npm run build:foundation`, D-439/CH-177) is invoked as
//     its own npm script, producing the artifact set a downstream receives — the
//     operator's menus module and the app's own modules, with the sample demo module
//     excluded from dist/modules;
//   · this script COPIES those artifacts into ./runtime and adds this project's
//     module manifests to runtime/modules — the directory the foundation's boot
//     already seeds from. The app is the foundation plus module data, with no demo
//     module to uninstall.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { FOUNDATION, FOUNDATION_PACKAGE_DIST, MODULES_OUT, NODE_MODULES, ROOT, RUNTIME } from './lib.mjs'
import { buildModules } from './build-modules.mjs'

const skipBuild = process.argv.includes('--no-build')
const sampleBuild = process.argv.includes('--sample')
// **THE ARTIFACT SOURCE** (Q1's package release): the npm package's `dist` by default; a configured foundation SOURCE TREE
// with `--source-tree` (the development path, which rebuilds it). A package is prebuilt, so the build step is skipped for
// it. The source tree is OPTIONAL (`PROVIDENT_FOUNDATION`), never a default: this app stands alone.
const sourceTree = process.argv.includes('--source-tree')
if (sourceTree && (FOUNDATION === null || !existsSync(join(FOUNDATION, 'package.json')))) {
  throw new Error(`[deploy] --source-tree needs a foundation checkout — set PROVIDENT_FOUNDATION=<path> (currently ${FOUNDATION === null ? 'unset' : FOUNDATION}), or deploy from the package (the default)`)
}
const ARTIFACTS = sourceTree ? join(FOUNDATION, 'dist') : FOUNDATION_PACKAGE_DIST

/** The artifact set the foundation's own build verdict requires (D-439, D-474): the operator
 *  surface and the pane/zone management. */
const FOUNDATION_SET = ['menus', 'workspace']
const SAMPLE_ONLY = ['demo']

function foundationBuild() {
  if (!sourceTree) {
    if (!existsSync(join(ARTIFACTS, 'main', 'main.mjs'))) throw new Error(`[deploy] the published foundation has no dist/main/main.mjs — is provident-electron installed? (npm i provident-electron)`)
    console.log(`[deploy] artifact source: the published package (${ARTIFACTS})`)
    return
  }
  if (skipBuild && existsSync(join(FOUNDATION, 'dist', 'main', 'main.mjs'))) return
  const script = sampleBuild ? 'build' : 'build:foundation'
  console.log(`[deploy] building the foundation at ${FOUNDATION} (npm run ${script})`)
  const answer = spawnSync('npm', ['run', script], { cwd: FOUNDATION, stdio: 'inherit' })
  if (answer.status !== 0) throw new Error(`[deploy] the foundation build failed (exit ${answer.status})`)
}

foundationBuild()

if (!existsSync(join(ARTIFACTS, 'main', 'main.mjs'))) {
  throw new Error(`[deploy] no main bundle at ${ARTIFACTS} — the artifact source is unusable`)
}

console.log('[deploy] building app modules')
const built = await buildModules()

console.log(`[deploy] composing the runtime from ${ARTIFACTS} → ${RUNTIME}`)
rmSync(RUNTIME, { recursive: true, force: true })
cpSync(ARTIFACTS, RUNTIME, { recursive: true })

// The foundation's own artifact set stays in place; the app's modules are added beside
// it. The boot seeds exactly this directory.
const moduleDir = join(RUNTIME, 'modules')
mkdirSync(moduleDir, { recursive: true })
for (const artifact of readdirSync(MODULES_OUT)) {
  if (!artifact.endsWith('.json')) continue
  cpSync(join(MODULES_OUT, artifact), join(moduleDir, artifact))
}

// THE SAME VERDICT THE FOUNDATION'S BUILD MEASURES, measured again on the deployed
// set: a sample module present, or the operator's menus module missing, is a failure
// by name — never a claim.
const deployed = readdirSync(moduleDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.slice(0, -'.json'.length))
  .sort()
for (const name of SAMPLE_ONLY) {
  if (!sampleBuild && deployed.includes(name)) {
    throw new Error(`[deploy] '${name}' is in runtime/modules — the foundation exclusion did not take`)
  }
}
for (const name of FOUNDATION_SET) {
  if (!deployed.includes(name)) {
    throw new Error(`[deploy] '${name}' is missing from runtime/modules — the foundation set has no operator surface`)
  }
}
console.log(`[deploy] deployed module set: ${deployed.join(', ')}`)

// THE DEPLOYMENT'S RUNTIME DEPENDENCIES ARE MATERIALIZED (Q3=B, review D5): the deployed main bundle imports the
// foundation's externals (`provident-storeroom`, …), and the deployment must resolve them FROM ITS OWN TREE — a symlink to
// the foundation's install makes "resolvable from the foundation" always true, which is exactly the shape that hid the
// >18-minute RCA (`provident-storeroom` missing from the deployment, present in the foundation). Only the externals are
// copied, and the app's own `package.json` dependencies are copied beside them.
const externals = new Set()
const mainBundle = readFileSync(join(RUNTIME, 'main', 'main.mjs'), 'utf8')
for (const match of mainBundle.matchAll(/(?:from\s*|import\s*\(\s*)['"]([^'"]+)['"]/g)) {
  const specifier = match[1]
  if (!/^[A-Za-z0-9@._/-]+$/.test(specifier)) continue
  if (specifier.startsWith('.') || specifier.startsWith('/') || specifier.startsWith('node:')) continue
  if (specifier === 'electron') continue
  externals.add(specifier.split('/')[0].startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0])
}
const appManifest = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const appDeps = Object.keys(appManifest.dependencies ?? {})
for (const name of appDeps) externals.add(name)
const runtimeModules = join(RUNTIME, 'node_modules')
mkdirSync(runtimeModules, { recursive: true })
let materialized = 0
for (const name of externals) {
  const fromApp = join(NODE_MODULES, name)
  const fromFoundation = FOUNDATION === null ? null : join(FOUNDATION, 'node_modules', name)
  const source = existsSync(fromApp) ? fromApp : (fromFoundation !== null && existsSync(fromFoundation) ? fromFoundation : null)
  if (source === null) throw new Error(`[deploy] runtime dependency '${name}' resolves nowhere (${NODE_MODULES}${FOUNDATION === null ? '' : ` or ${FOUNDATION}`}) — the deployment would not boot`)
  cpSync(source, join(runtimeModules, name), { recursive: true })
  materialized += 1
}
console.log(`[deploy] materialized ${materialized} runtime dependency tree(s): ${[...externals].join(', ')}`)

console.log(`[deploy] ready: ${built.length} app module(s) + the foundation's ${FOUNDATION_SET.join(' + ')}, under ${moduleDir}`)
