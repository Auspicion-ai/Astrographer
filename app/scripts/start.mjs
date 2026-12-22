// scripts/start.mjs — run the app: the untouched foundation's main bundle, this
// project's module manifests, and a demo-owned profile.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_PORT, RUNTIME, PROFILE, spawnApp, perRunToken } from './lib.mjs'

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

// THE OPERATOR LAUNCH DECLARES ITS OWN GRANT (Q5=C: never a default written silently). The groups match what the
// batteries declare, so an agent driving *this* launch has parity with a battery run; override with PROVIDENT_GRANT.
const grant = (process.env.PROVIDENT_GRANT ?? 'read,dispatch,data,module,code').split(',').map((g) => g.trim()).filter(Boolean)
// A tokenless HTTP connection is guest-only (0.2.0+), so seed a per-run bearer unless the operator supplied one, and
// print it once: the operator needs it to connect, and it dies with this process.
// ...but a STANDING profile keeps the credential it was born with (the foundation imports the record ONCE, so a token
// written later is never read): seed only when the profile is fresh, and say which case this launch is.
const standing = existsSync(join(PROFILE, 'provident-security.json'))
if (!standing && !process.env.PROVIDENT_MCP_TOKEN) process.env.PROVIDENT_MCP_TOKEN = perRunToken()
console.log(`[start] grant:        ${grant.join(',')}`)
console.log(standing
  ? '[start] bearer:       (the standing profile keeps its own record — tokenless launches are guest-only over HTTP)'
  : `[start] bearer:       ${process.env.PROVIDENT_MCP_TOKEN}`)
const child = spawnApp({ port, extraArgs, grant })
child.on('exit', (code, signal) => {
  console.log(`[start] app exited (${code ?? signal ?? 'unknown'})`)
  process.exit(code ?? 0)
})
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal)
  })
}
