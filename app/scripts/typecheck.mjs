// scripts/typecheck.mjs — type-check the app's modules with the app's OWN TypeScript.
//
// `typescript` is a devDependency of this app (the foundation's `.d.ts` types are a runtime dependency of the published
// package, so `tsc` is the only extra tool the check needs). Nothing here reaches for a sibling tree.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { NODE_MODULES, ROOT } from './lib.mjs'

const tsc = join(NODE_MODULES, 'typescript', 'bin', 'tsc')
if (!existsSync(tsc)) throw new Error(`typescript not found at ${tsc} — run "npm ci" in ${ROOT}`)

const answer = spawnSync(process.execPath, [tsc, '--noEmit', '-p', join(ROOT, 'tsconfig.json')], { cwd: ROOT, stdio: 'inherit' })
if (answer.status !== 0) process.exit(answer.status ?? 1)
console.log('[typecheck] modules/**/*.ts clean')
