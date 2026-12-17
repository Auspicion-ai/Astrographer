// scripts/start.mjs — run the app: the untouched foundation's main bundle, this
// project's module manifests, and a demo-owned profile.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_PORT, RUNTIME, PROFILE, spawnApp } from './lib.mjs'

const portArg = process.argv.find((arg) => arg.startsWith('--port='))
const port = portArg ? Number(portArg.slice('--port='.length)) : DEFAULT_PORT
const extraArgs = process.argv.slice(2).filter((arg) => !arg.startsWith('--port='))

if (!existsSync(join(RUNTIME, 'main', 'main.mjs'))) {
  console.error('[start] no deployment found — run "npm run deploy" first')
  process.exit(1)
}

console.log(`[start] foundation:   ${RUNTIME}`)
console.log(`[start] profile:      ${PROFILE}`)
console.log(`[start] MCP endpoint: http://127.0.0.1:${port}/mcp (Streamable HTTP)`)
console.log('[start] note: module:<name>.<tool> tools are published on the stdio transport only — see DEFECTS.md D-10')
console.log('[start] drive it with: npm run verify   (or any MCP client)')

const child = spawnApp({ port, extraArgs })
child.on('exit', (code, signal) => {
  console.log(`[start] app exited (${code ?? signal ?? 'unknown'})`)
  process.exit(code ?? 0)
})
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal)
  })
}
