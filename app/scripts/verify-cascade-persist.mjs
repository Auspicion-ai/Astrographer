// scripts/verify-cascade-persist.mjs — D-79's RELAUNCH row: a committed cascade bundle survives a restart.
//
// LAYER (RCA-12): the ASSEMBLED-APP layer over MCP + the durable profile, across TWO activations. D-79 was invisible to the
// unit harness (its fake store answered receipts) and to `verify.mjs` (one boot, stderr ignored): the bundles were written
// through a door that refused, so `cascade_get` after a relaunch answered `cascade-unknown` and the record's `durable:true`
// was aspirational. This battery is the proof the record survives:
//
//   boot 1  → create + commit a bundle, poll `rag_health.cascades.lastWrite` for the RECEIPT (D-61: never a fixed sleep),
//             and capture the bundle's id/revision/epoch.
//   boot 2  → the SAME profile: `cascade_get` answers the bundle (`state:'committed'`), `cascade_list` shows it with
//             `stale:true` because the epoch moved, and `cascade_rollback` is refused `cascade-stale` — the record
//             survived, the rollback is not allowed.
//
// The stderr of both boots is captured and searched: the defect's own line (`cascades record write threw`) must never
// appear again, and no record write may be refused in a healthy profile.
import { readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { sdkImport, electronBinary, ROOT, PROFILE, ensureProfileGrant, declareCapabilities, exitWithVerdict } from './lib.mjs'

const CAPS = declareCapabilities('verify-cascade-persist', { transport: 'stdio', dom: 'none', guard: 'none' })
void CAPS

const GRANT = ['read', 'dispatch', 'data', 'module', 'code']
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const failures = []
const pass = (label, extra = '') => console.log(`  PASS  ${label}${extra === '' ? '' : ` — ${extra}`}`)
const fail = (label, extra = '') => { failures.push(label); console.log(`  FAIL  ${label}${extra === '' ? '' : ` — ${extra}`}`) }
const check = (label, ok, extra = '') => (ok ? pass(label, extra) : fail(label, extra))
const short = (value, size = 280) => JSON.stringify(value ?? null).slice(0, size)

// **THE DEFECT'S OWN LINES**: a record write that THREW (D-79's `[object Object]`) or was REFUSED. Both are failures here —
// the point of the unit is that a healthy profile never sees either, and that a refusal would be ANSWERED, not logged away.
const RECORD_THREW = /cascades record write threw/
const RECORD_REFUSED = /cascades record write refused/

async function boot() {
  const { Client } = await sdkImport('client/index.js')
  const { StdioClientTransport } = await sdkImport('client/stdio.js')
  const stderr = []
  // **THE ENGINE-LESS OVERRIDE IS DECLARED, NEVER IMPLIED (B, 2026-12-20)**: this battery commits with NO engine, and the
  // corpus's commit now REFUSES `engine-required` by default (`workspace.policy.engine`). The override is the battery's own act
  // and it is printed, so the run itself says which arms are engine-less.
  process.env.PROVIDENT_ALLOW_ENGINE_LESS = '1'
  console.log('  ··  PROVIDENT_ALLOW_ENGINE_LESS=1 is DECLARED for this battery (the engine-less deployment is an explicit act)')
  const transport = new StdioClientTransport({
    command: electronBinary(),
    args: [ROOT, `--provident-user-data=${PROFILE}`, '--app-namespace=rag', '--mcp-transport=stdio'],
    cwd: ROOT,
    env: { ...process.env, PROVIDENT_ALLOW_ENGINE_LESS: '1' },
    stderr: 'pipe',
  })
  transport.stderr?.on('data', (chunk) => {
    for (const line of String(chunk).split('\n')) if (line.trim() !== '') stderr.push(line)
  })
  const client = new Client({ name: 'astrographer-cascade-persist', version: '0.1.0' })
  await client.connect(transport)
  const call = async (name, args) => {
    const answer = await client.callTool({ name, arguments: args ?? {} })
    try { return JSON.parse(answer.content[0].text) } catch { return { status: 'unparsed', text: String(answer.content[0].text) } }
  }
  const close = async () => { try { await client.close() } catch { /* the app exits on stdin end */ } }
  return { call, close, stderr }
}

const bundleOf = (answer) => answer?.cascade ?? answer?.bundle ?? (answer !== null && typeof answer === 'object' && typeof answer.id === 'string' ? answer : undefined)
const COMMITTED_BODY = '# Cascade Durability\nthis body was committed inside a bundle and must survive the relaunch'

rmSync(PROFILE, { recursive: true, force: true })
ensureProfileGrant(undefined, GRANT)

let first = null
let second = null
try {
  // ---- BOOT 1: create + commit a bundle, then WAIT FOR THE RECEIPT (never a fixed delay) -----------------------
  first = await boot()
  await sleep(6500)
  const created = await first.call('module:astrographer-corpus.cascade_create', { documentId: 'workflow' })
  const bundle = bundleOf(created)
  const bundleId = typeof bundle?.id === 'string' ? bundle.id : undefined
  check('D-79-live-1 the first boot creates an open bundle', created?.status === 'created' && bundle?.state === 'open' && typeof bundleId === 'string', short(created))
  const commit = await first.call('module:astrographer-corpus.cascade_commit', {
    cascadeId: bundleId,
    writes: [{ documentId: 'search', body: COMMITTED_BODY }],
  })
  // **THE RECEIPT IS THE ANSWER'S OWN (D-79)**: the record write is AWAITED inside the commit, so no poll is needed — a
  // healthy commit answers `recordWrite:{ok:true, bytes, at}` and a refused one answers the reason by name.
  check('D-79-live-2 the commit lands and the bundle record answers a RECEIPT (recordWrite.ok:true, bytes, at)',
    commit?.status === 'committed' && commit?.recordWrite?.ok === true
      && typeof commit?.recordWrite?.bytes === 'number' && commit.recordWrite.bytes > 0
      && typeof commit?.recordWrite?.at === 'number',
    short({ status: commit?.status, recordWrite: commit?.recordWrite }))
  const healthOne = await first.call('module:astrographer-corpus.rag_health', {})
  const listedOne = await first.call('module:astrographer-corpus.cascade_list', {})
  const rowOne = (Array.isArray(listedOne?.cascades) ? listedOne.cascades : []).find((entry) => entry?.id === bundleId)
  check('D-79-live-3 this activation’s list shows the committed bundle as CURRENT (stale:false, total 1)',
    rowOne !== undefined && rowOne.state === 'committed' && rowOne.stale === false && listedOne?.total === 1,
    short({ row: rowOne, total: listedOne?.total }))
  const epochOne = typeof healthOne?.epoch === 'string' ? healthOne.epoch : undefined
  const commitRevisionOne = typeof commit?.revision === 'number' ? commit.revision : undefined
  await sleep(400)
  const stderrOne = first.stderr.slice()
  await first.close()
  first = null
  // **THE RECORD'S HOME IS A FILE THE MODULE OWNS** (`modules/astrographer-corpus/corpus/cascades.json`), beside the
  // corpus blob and under the profile's declared storage root — the shape is `{version, seq, bundles:{<id>: <bundle>}}`.
  let onDisk = null
  try { onDisk = JSON.parse(readFileSync(join(PROFILE, 'modules', 'astrographer-corpus', 'corpus', 'cascades.json'), 'utf8')) } catch { onDisk = null }
  check('D-79-live-4 the record LIVES on disk under the module’s storage root, carrying the committed bundle',
    onDisk?.version === 1 && onDisk?.seq === 1 && onDisk?.bundles?.[bundleId]?.state === 'committed'
      && Array.isArray(onDisk?.bundles?.[bundleId]?.items),
    short({ version: onDisk?.version, seq: onDisk?.seq, state: onDisk?.bundles?.[bundleId]?.state, ids: Object.keys(onDisk?.bundles ?? {}) }))

  // ---- BOOT 2: the SAME profile reads the record back --------------------------------------------------------
  second = await boot()
  await sleep(6500)
  const healthTwoEpoch = await second.call('module:astrographer-corpus.rag_health', {})
  const epochTwo = typeof healthTwoEpoch?.epoch === 'string' ? healthTwoEpoch.epoch : undefined
  let restored = null
  for (let attempt = 0; attempt < 40; attempt += 1) {
    restored = await second.call('module:astrographer-corpus.cascade_get', { cascadeId: bundleId })
    if (restored?.status === 'answered') break
    await sleep(200)
  }
  check('D-79-live-5 after the relaunch cascade_get answers the committed bundle (the record survived the restart)',
    restored?.status === 'answered' && restored?.cascade?.id === bundleId && restored?.cascade?.state === 'committed',
    short(restored))
  // **THE RECORD IS THE SAME BUNDLE, AND THE ACTIVATION IS A DIFFERENT ONE**: the bundle keeps the epoch it was created
  // under (that is identity), while THIS boot's epoch is a new token — which is exactly what refuses its rollback below.
  check('D-79-live-6 the restored bundle is the one the first boot committed (same commitRevision; a NEW activation epoch)',
    restored?.cascade?.commitRevision === commitRevisionOne && restored?.cascade?.epoch === epochOne
      && typeof epochTwo === 'string' && epochTwo !== epochOne,
    short({ commitRevision: restored?.cascade?.commitRevision, expected: commitRevisionOne, epochThen: epochOne, bundleEpoch: restored?.cascade?.epoch, epochNow: epochTwo }))
  const listed = await second.call('module:astrographer-corpus.cascade_list', {})
  const row = (Array.isArray(listed?.cascades) ? listed.cascades : []).find((entry) => entry?.id === bundleId)
  check('D-79-live-7 cascade_list shows the foreign-epoch bundle VISIBLY (stale:true) rather than hiding it',
    row !== undefined && row.stale === true && listed?.staleCount >= 1, short({ row, staleCount: listed?.staleCount }))
  const rolled = await second.call('module:astrographer-corpus.cascade_rollback', { cascadeId: bundleId })
  check('D-79-live-8 the rollback is refused cascade-stale because the EPOCH moved (the record survived; the rollback is not allowed)',
    rolled?.status === 'refused' && rolled?.reason === 'cascade-stale', short(rolled))
  const healthTwo = await second.call('module:astrographer-corpus.rag_health', {})
  const doc = await second.call('module:astrographer-corpus.rag_get_document', { documentId: 'search' })
  check('D-79-live-9 the same profile is the same corpus (the committed body reads back and the revision is above 1)',
    doc?.document?.body === COMMITTED_BODY && typeof healthTwo?.revision === 'number' && healthTwo.revision > 1,
    short({ body: doc?.document?.body?.slice(0, 60), revision: healthTwo?.revision }))
  await sleep(400)
  const stderrTwo = second.stderr.slice()
  // **THE DEFECT'S OWN LINE IS GONE**: neither boot logs a record write that threw or was refused.
  const offenders = [...stderrOne, ...stderrTwo].filter((line) => RECORD_THREW.test(line) || RECORD_REFUSED.test(line))
  check('D-79-live-10 neither boot logs "cascades record write threw" or a refused record write (the door lands)',
    offenders.length === 0, short(offenders.slice(0, 4)))
} catch (error) {
  failures.push('cascade-persist')
  console.error(`[verify-cascade-persist] ${error instanceof Error ? error.stack : String(error)}`)
} finally {
  try { await first?.close() } catch { /* the app exits on stdin end */ }
  try { await second?.close() } catch { /* the app exits on stdin end */ }
}

if (failures.length > 0) {
  console.error(`\n[verify-cascade-persist] FAILED: ${failures.length} check(s): ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\n[verify-cascade-persist] ALL CHECKS PASSED')
// **THE EXIT IS THE VERDICT'S** (D-111): never the event loop's. A passing battery yields 0 — the log and the shell cannot
// disagree about a run whose last statement is this one.
exitWithVerdict(failures)
