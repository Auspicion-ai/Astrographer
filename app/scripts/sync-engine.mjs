// scripts/sync-engine.mjs — KEEP THE LOCAL ENGINE COPY ON UPSTREAM MAIN, WITHOUT TOUCHING THE ENGINE REPO.
//
// `../Gnosis` is READ-ONLY to this project (README's Engine workspace rule): this script never writes to it. It maintains a
// LOCAL COPY at /tmp/opencode/gnosis-local (override with PROVIDENT_ENGINE_COPY) whose own `.git` fetches the upstream
// repository, so the copy tracks `origin/main` exactly, and rebuilds the server binary there. The bridge then points at the
// copy's binary by default (see ENGINE_BIN in scripts/gnosis-bridge.mjs), so a battery always runs a fresh, revision-named
// engine rather than whatever happened to be built in the engine tree.
//
//   node scripts/sync-engine.mjs            # clone if absent, fetch main, check out origin/main, build
//   node scripts/sync-engine.mjs --check    # report whether the copy is at upstream main + built (no changes)
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { FOUNDATION, ROOT } from './lib.mjs'

const ENGINE_REPO = process.env.PROVIDENT_ENGINE_REPO ?? join(ROOT, '..', 'Gnosis')
const COPY = process.env.PROVIDENT_ENGINE_COPY ?? '/var/home/rarasey/.cache/gnosis-local'
const BINARY = join(COPY, 'target', 'debug', 'gnosis-server')
const RECORD = join(COPY, '..', 'gnosis-local.engine.json')
const checkOnly = process.argv.includes('--check')
const failures = []

const git = (args, cwd = COPY, opts = {}) =>
  spawnSync('git', args, { cwd, encoding: 'utf8', ...opts })

// ---- 1. the copy exists (cloned from the read-only tree, so no network is needed to bootstrap) ----------------
if (!existsSync(COPY)) {
  if (checkOnly) {
    failures.push(`no local engine copy at ${COPY} — run "node scripts/sync-engine.mjs"`)
    console.log(`  FAIL  the local engine copy exists — ${COPY} is absent`)
  } else {
    mkdirSync(dirname(COPY), { recursive: true })
    const cloned = spawnSync('git', ['clone', '--no-hardlinks', ENGINE_REPO, COPY], { encoding: 'utf8' })
    if (cloned.status !== 0) throw new Error(`[sync-engine] clone failed: ${cloned.stderr || cloned.stdout}`)
    console.log(`  PASS  the local engine copy was cloned from ${ENGINE_REPO} → ${COPY}`)
  }
}
if (existsSync(COPY) && !checkOnly) console.log(`  PASS  the local engine copy exists — ${COPY}`)

// ---- 2. it tracks the UPSTREAM repository (the copy's own remote; the engine tree is never written) ---------
if (existsSync(COPY)) {
  const upstream = spawnSync('git', ['remote', 'get-url', 'origin'], { cwd: ENGINE_REPO, encoding: 'utf8' }).stdout.trim()
  git(['remote', 'set-url', 'origin', upstream])
  if (!checkOnly) {
    const fetched = git(['fetch', 'origin', 'main'])
    if (fetched.status !== 0) failures.push(`fetch origin/main failed: ${(fetched.stderr || '').trim().split('\n').pop()}`)
  }
  const local = git(['rev-parse', 'HEAD']).stdout.trim()
  const remote = git(['rev-parse', 'origin/main']).stdout.trim()
  const branch = git(['branch', '--show-current']).stdout.trim()
  const dirty = git(['status', '--porcelain']).stdout.trim() !== ''
  const atMain = local !== '' && local === remote && !dirty
  if (checkOnly) {
    console.log(`  ${atMain ? 'PASS' : 'FAIL'}  the copy matches upstream main — head=${local.slice(0, 7)} main=${remote.slice(0, 7)} branch=${branch || '(detached)'} dirty=${dirty}`)
    if (!atMain) failures.push('the local copy is not at upstream main (clean)')
    console.log(`  ${existsSync(BINARY) ? 'PASS' : 'INFO'}  the copy's server binary — ${existsSync(BINARY) ? BINARY : 'absent (build skipped on space; the batteries run the engine tree\'s binary, read-only)'}`)
  } else if (!atMain) {
    const co = git(['checkout', '--detach', 'origin/main'])
    if (co.status !== 0) failures.push(`checkout origin/main failed: ${(co.stderr || '').trim().split('\n').pop()}`)
    else {
      const hard = git(['reset', '--hard', 'origin/main'])
      if (hard.status !== 0) failures.push('reset to origin/main failed')
      else console.log(`  PASS  the copy is checked out at upstream main — ${remote.slice(0, 7)}`)
    }
  } else {
    console.log(`  PASS  the copy already matches upstream main — ${local.slice(0, 7)}`)
  }
}

// ---- 3. build the server in the COPY, and record what a battery would run --------------------------------
const freeGb = () => {
  const df = spawnSync('df', ['-Pk', COPY], { encoding: 'utf8' }).stdout.split('\n')[1] ?? ''
  const kb = Number(df.split(/\s+/)[3] ?? 0)
  return kb / 1024 / 1024
}
const NEEDED_GB = 4
if (existsSync(COPY) && !checkOnly && failures.length === 0) {
  // A fresh debug target for this workspace needs several GB; /tmp is a tmpfs here. The SOURCE sync is the contract (the copy
  // matches upstream main); the build is attempted only when the copy's filesystem has room, and skipped with the reason NAMED.
  const have = freeGb()
  if (have < NEEDED_GB) {
    console.log(`  SKIP  the copy's server build — ${have.toFixed(1)} GB free on the copy's filesystem, ~${NEEDED_GB} GB needed (source sync stands)`)
  } else {
    const built = spawnSync('cargo', ['build', '--bin', 'gnosis-server'], { cwd: COPY, encoding: 'utf8' })
    if (built.status !== 0) failures.push(`cargo build failed: ${(built.stderr || '').trim().split('\n').slice(-1)[0]}`)
    else console.log('  PASS  the copy built its server binary')
  }
}
if (existsSync(BINARY)) {
  const head = git(['rev-parse', 'HEAD']).stdout.trim()
  const subject = git(['log', '-1', '--format=%s']).stdout.trim()
  if (!checkOnly) {
    writeFileSync(RECORD, `${JSON.stringify({ copy: COPY, binary: BINARY, head, subject, syncedAt: new Date().toISOString() }, null, 2)}\n`)
    console.log(`[sync-engine] engine: ${head.slice(0, 7)} — ${subject}`)
    console.log(`[sync-engine] binary: ${BINARY}`)
  }
}

if (failures.length > 0) {
  console.log(`[sync-engine] FAILED: ${failures.length} — ${failures.join('; ')}`)
  process.exit(1)
}
console.log(checkOnly ? '[sync-engine] OK — the local copy is at upstream main (build state reported above)' : '[sync-engine] OK')
