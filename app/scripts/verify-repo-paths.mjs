// scripts/verify-repo-paths.mjs — **THE APP RESOLVES EVERYTHING FROM ITS OWN TREE** (P1's portability gate).
//
// WHY IT EXISTS. This app was authored inside the retired demo tree (now SUNSET), where four things it needs live one
// directory up: the foundation's SOURCE TREE (`../Provident-Electron`: its `node_modules` held `electron`, `esbuild`,
// `typescript` and the MCP SDK) and the engine checkout (`../Gnosis`). Copied into `Astrographer/app`, those relatives
// resolve to paths that do not exist — and a battery that fails with "electron not found" reads like a broken app rather
// than a broken assumption. This battery asserts the RESOLUTION, statically and by calling the real helpers, so a stale
// relative path fails by name here instead of appearing as a mystery inside `npm run verify`.
//
// THE RULE (P1's contract): every path a battery or the build needs resolves INSIDE this repo (`app/node_modules`,
// `app/runtime`, `app/dist`) or from an ABSOLUTE, DOCUMENTED location that is not demo state — today exactly one: the
// engine build cache `~/.cache/gnosis-local` (`scripts/sync-engine.mjs`, engine-owned, shared by both trees).
// The retired demo is never a path input, and no script may carry a home-directory literal (a checkout on another
// machine would not have this user's home).
//
//   npm run verify:paths      # static + resolution checks, no boot, no display
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const MODULES = join(ROOT, 'node_modules')
const SCRIPTS = join(ROOT, 'scripts')

const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))

/** Inside THIS repo, at or below ROOT. */
const insideRepo = (path) => typeof path === 'string' && (path === ROOT || path.startsWith(ROOT + sep))

const scripts = readdirSync(SCRIPTS).filter((name) => name.endsWith('.mjs')).sort()
// The two NAME scans below cover EVERY script (the names are assembled from parts, so this scanner passes too). The
// PATH scans (home literals, `..` writes) still skip this scanner, which carries quoted example paths by design. The
// exclusion is pinned to this exact filename — a second script cannot be added to it without editing a check by name.
const SCANNER = 'verify-repo-paths.mjs'
const scanned = scripts.filter((name) => name !== SCANNER)
const source = (name) => readFileSync(join(SCRIPTS, name), 'utf8').split('\n')

// ---- 1. THE RETIRED DEMO IS NOT A PATH INPUT ------------------------------------------------------------------------
// The two names are assembled from parts so this scanner does not flag its own source — and every script (this one
// included) is scanned, so the guard cannot be disarmed by adding a file.
const RETIRED = ['Provident', 'Demo'].join('-')
const RETIRED_ENV = ['PROVIDENT', 'DEMO'].join('_')
const offenders = scripts.filter((name) => readFileSync(join(SCRIPTS, name), 'utf8').includes(RETIRED))
check(`no script references the retired ${RETIRED} tree`, offenders.length === 0, offenders.join(', '))
// 1b. THE DEMO-ERA ENV NAMES ARE GONE (R1's rename guard). This app is a PRODUCTION build: `PROVIDENT_APP_PORT` /
// `PROVIDENT_APP_NO_SANDBOX` are its names, with NO back-compat alias (the old names were misnomers and a silent alias
// would let a stale harness keep working while the documented one rotted). One row, so the rename cannot creep back.
const envOffenders = scripts.filter((name) => readFileSync(join(SCRIPTS, name), 'utf8').includes(RETIRED_ENV))
check(`no script carries the retired ${RETIRED_ENV} env literal (the app's own names are PROVIDENT_APP_*)`,
  envOffenders.length === 0, envOffenders.join(', '))

// ---- 2. NO HOME-DIRECTORY LITERAL -----------------------------------------------------------------------------------
// `/tmp/opencode/...` is fine (this environment's scratch dir, identical for every checkout). A literal `/home/...`
// (or /root, /Users) is not: the path must be BUILT from `os.homedir()` so a checkout elsewhere works.
const homePrefixes = ['/home', '/root', '/Users']
const literalHome = []
for (const name of scanned) {
  for (const line of source(name)) {
    if (line.trimStart().startsWith('//')) continue
    for (const prefix of homePrefixes) {
      const quoted = new RegExp(`['"\`]${prefix.replace('/', '\\/')}[^'"\`\\s]*['"\`]`, 'g')
      for (const match of line.matchAll(quoted)) literalHome.push(`${name}: ${match[0]}`)
    }
  }
}
check('no script carries a home-directory literal (paths are built from os.homedir())', literalHome.length === 0, literalHome.join('; '))

// ---- 3. THE PUBLISHED PACKAGE IS THE ARTIFACT SOURCE ----------------------------------------------------------------
const lib = await import(pathToFileURL(join(SCRIPTS, 'lib.mjs')).href)
const packageJson = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const publishedVersion = JSON.parse(readFileSync(join(lib.FOUNDATION_PACKAGE, 'package.json'), 'utf8')).version
const declared = String(packageJson.dependencies['provident-electron'])
const declaredFloor = declared.replace(/^[^0-9]*/, '')
const satisfiesRange = publishedVersion === declaredFloor || publishedVersion.startsWith(`${declaredFloor.split('.').slice(0, 2).join('.')}.`)
check('lib.FOUNDATION_PACKAGE is inside the repo\'s install', insideRepo(lib.FOUNDATION_PACKAGE), lib.FOUNDATION_PACKAGE)
check('the installed provident-electron satisfies the declared range', satisfiesRange, `${declared} → ${publishedVersion}`)
check('lib.FOUNDATION_PACKAGE_DIST carries the artifact set', ['main', 'modules', 'renderer'].every((part) => existsSync(join(lib.FOUNDATION_PACKAGE_DIST, part))), lib.FOUNDATION_PACKAGE_DIST)

// ---- 3b. THE INSTALLED PACKAGE SHIPS THE OPERATOR GUIDES (D-65, `provident-electron@0.3.0`) --------------------------
// A consumer that installs the package has no source tree: the guides it is told to read must be IN THE ARTIFACT. Before
// 0.3.0 `package.json.files` was `["dist","README.md","LICENSE"]` and the tarball carried no `docs/` at all, so every
// "the guide says" citation in this repo was a SOURCE-TREE citation (`../Provident-Electron/docs/…`) that a checkout without
// the sibling could not follow. 0.3.0 ships `docs/guides` (and only the guides: the design scopes `docs/L1`–`L3` and
// `docs/specs` stay source-only, which is asserted below as the scope boundary).
const GUIDES = ['modules.md', 'auth.md', 'forking.md']
const guideDir = join(lib.FOUNDATION_PACKAGE, 'docs', 'guides')
const shipped = GUIDES.filter((name) => existsSync(join(guideDir, name)) && readFileSync(join(guideDir, name), 'utf8').trim().length > 400)
check('the INSTALLED package ships the operator guides (docs/guides/modules.md, auth.md, forking.md — non-empty)',
  shipped.length === GUIDES.length, `${guideDir} → ${shipped.join(', ')}`)
const packageFiles = JSON.parse(readFileSync(join(lib.FOUNDATION_PACKAGE, 'package.json'), 'utf8')).files ?? []
check('the guide scope is DECLARED in the installed package\'s `files` (docs/guides ships; the design scopes do not)',
  packageFiles.includes('docs/guides') && !packageFiles.some((entry) => /docs\/(L1|L2|L3|specs)/.test(entry)), packageFiles.join(', '))
check('the design scopes stay SOURCE-ONLY: the installed package carries docs/guides and NO docs/L1, docs/L2, docs/L3 or docs/specs',
  !['L1', 'L2', 'L3', 'specs'].some((scope) => existsSync(join(lib.FOUNDATION_PACKAGE, 'docs', scope))),
  existsSync(join(lib.FOUNDATION_PACKAGE, 'docs')) ? readdirSync(join(lib.FOUNDATION_PACKAGE, 'docs')).join(', ') : 'no docs/ in the package')
// THE CITATION REPOINT: every guide this repo's ACTIVE trackers cite must resolve in the INSTALLED package, and the D-65 row
// must name the installed path — so a reader inside a checkout that has no sibling can follow the citation.
const TRACKERS = ['DEFECTS.md', 'FEATURE-MATRIX.md', 'FOUNDATION-UPDATE.md'].map((name) => join(ROOT, name))
  .concat(['defects.md', 'decisions.md', 'pending.md', 'next-steps.md', 'HANDOFF.md'].map((name) => join(ROOT, '..', 'docs', name)))
const cited = new Set()
for (const file of TRACKERS) {
  if (!existsSync(file)) continue
  for (const match of readFileSync(file, 'utf8').matchAll(/docs\/guides\/([a-z-]+\.md)/g)) cited.add(match[1])
}
const unresolved = [...cited].filter((name) => !existsSync(join(guideDir, name)))
check('every guide the ACTIVE trackers cite resolves in the INSTALLED package (no citation needs the source tree)',
  cited.size > 0 && unresolved.length === 0, `${[...cited].join(', ')}${unresolved.length > 0 ? ` — MISSING ${unresolved.join(', ')}` : ''}`)
const defectsText = readFileSync(join(ROOT, 'DEFECTS.md'), 'utf8')
check('the D-65 row names the INSTALLED guide path, not the sibling tree',
  defectsText.includes(join('node_modules', 'provident-electron', 'docs', 'guides', 'modules.md')), 'DEFECTS.md')

// ---- 4. THE FOUNDATION SOURCE TREE IS OPTIONAL, NOT A DEFAULT -------------------------------------------------------
// `PROVIDENT_FOUNDATION` is the development override (`deploy --source-tree`). Unset, it must not resolve to a sibling
// that may not exist: the app composes from the published package.
check('lib.FOUNDATION does not default to a non-existent sibling', lib.FOUNDATION === null || insideRepo(lib.FOUNDATION), String(lib.FOUNDATION))

// ---- 5. ELECTRON RESOLVES FROM THE APP'S OWN INSTALL ----------------------------------------------------------------
let electron = null
let electronError = ''
try { electron = lib.electronBinary() } catch (error) { electronError = error instanceof Error ? error.message : String(error) }
check('electronBinary() resolves inside app/node_modules', insideRepo(electron), electron ?? electronError)
check('the electron binary is downloaded (no first-run download inside a battery timeout)', existsSync(join(MODULES, 'electron', 'dist', 'electron')), join(MODULES, 'electron', 'dist', 'electron'))

// ---- 6. THE MCP SDK IMPORTS FROM THE APP'S OWN INSTALL --------------------------------------------------------------
let sdkPath = ''
let sdkError = ''
try { sdkPath = lib.sdkPath('client/index.js') } catch (error) { sdkError = error instanceof Error ? error.message : String(error) }
check('sdkPath() resolves inside app/node_modules', insideRepo(sdkPath) && sdkPath !== '', sdkError === '' ? sdkPath : sdkError)
let sdkClient = false
try { sdkClient = (await lib.sdkImport('client/index.js'))?.Client !== undefined } catch { /* reported below */ }
check('sdkImport() loads the MCP Client', sdkClient)

// ---- 7. THE BUILD + TYPECHECK TOOLCHAIN RESOLVES FROM THE APP'S OWN INSTALL -----------------------------------------
let esbuildPath = ''
let esbuildError = ''
try { esbuildPath = lib.resolveFromApp('esbuild/package.json') } catch (error) { esbuildError = error instanceof Error ? error.message : String(error) }
check('requireFromApp("esbuild") resolves inside app/node_modules', insideRepo(esbuildPath), esbuildError === '' ? esbuildPath : esbuildError)
let esbuildBuilds = false
try { esbuildBuilds = typeof lib.requireFromApp('esbuild')?.build === 'function' } catch { /* reported above */ }
check('requireFromApp("esbuild") loads the bundler', esbuildBuilds)
check('the typecheck toolchain is installed in app/node_modules', existsSync(join(MODULES, 'typescript', 'bin', 'tsc')), join(MODULES, 'typescript', 'bin', 'tsc'))

// ---- 8. THE ENGINE PATHS: THE CACHE IS ABSOLUTE + DOCUMENTED, THE CHECKOUT IS THE SIBLING ---------------------------
const engineCache = join(homedir(), '.cache', 'gnosis-local')
check('lib.ENGINE_COPY is the engine build cache (~/.cache/gnosis-local)', lib.ENGINE_COPY === engineCache, lib.ENGINE_COPY)
check('lib.ENGINE_COPY is not inside the repo (no engine state in the app tree)', !insideRepo(lib.ENGINE_COPY), lib.ENGINE_COPY)
check('lib.ENGINE_REPO is a real engine checkout (Cargo.toml)', existsSync(join(lib.ENGINE_REPO, 'Cargo.toml')), lib.ENGINE_REPO)
check('lib.ENGINE_REPO is not inside the repo (the engine is read-only, elsewhere)', !insideRepo(lib.ENGINE_REPO), lib.ENGINE_REPO)

// ---- 9. NO SCRIPT WRITES INTO A PATH BUILT FROM `..` (no state beside the repo) -------------------------------------
const writeOutside = []
for (const name of scanned) {
  for (const line of source(name)) {
    if (line.trimStart().startsWith('//')) continue
    if (/(?:rmSync|mkdirSync|cpSync|writeFileSync|clone)\([^)]*['"]\.\.['"]/.test(line)) writeOutside.push(`${name}: ${line.trim().slice(0, 140)}`)
  }
}
check('no script writes to a path built from ".." (no state beside the repo)', writeOutside.length === 0, writeOutside.join('; '))

// ---- verdict --------------------------------------------------------------------------------------------------------
if (failures.length > 0) {
  console.error(`\n[verify-repo-paths] FAILED: ${failures.length} check(s) — ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-repo-paths] ALL CHECKS PASSED')
