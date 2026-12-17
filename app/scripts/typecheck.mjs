// scripts/typecheck.mjs — type-check the app's modules with the foundation's TypeScript.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { FOUNDATION, ROOT } from './lib.mjs'

const tsc = join(FOUNDATION, 'node_modules', 'typescript', 'bin', 'tsc')
if (!existsSync(tsc)) throw new Error(`typescript not found at ${tsc} — run "npm install" in ${FOUNDATION}`)

const answer = spawnSync(process.execPath, [tsc, '--noEmit', '-p', join(ROOT, 'tsconfig.json')], { cwd: ROOT, stdio: 'inherit' })
if (answer.status !== 0) process.exit(answer.status ?? 1)
console.log('[typecheck] modules/**/*.ts clean')
