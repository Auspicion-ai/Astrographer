// scripts/fixtures/embedding-stub.mjs — **THE ENGINE'S EMBEDDING PROVIDER, AS A TEST FIXTURE** (not a production process).
//
// WHY THIS EXISTS. `provident-electron@0.4.2`'s direct spawn means the HOST starts `gnosis-server` and nothing else — there is
// no room beside it for the deterministic provider `scripts/gnosis-bridge.mjs` used to run (that adapter is now the TEST-ONLY
// transport). But the engine's query route requires state READY, and READY requires a REACHABLE provider (`boot_wiring`:
// Absent ⇒ Unavailable, Unreachable ⇒ Degraded, Reachable ⇒ Ready; `../Gnosis/src/bin/gnosis_server.rs:116-133`). The app's
// declaration therefore names the OPERATOR's Ollama (`GNOSIS_SERVER_OLLAMA_URL` = `http://127.0.0.1:11434`), and this fixture
// supplies an Ollama-compatible endpoint at that address for the duration of a battery run, so the measurement is offline and
// deterministic — the same deterministic 16-dim vector the adapter's own stub served, and the same two routes.
//
// IT IS NOT A PRODUCTION PROCESS. Nothing in the app's declaration starts it: the deployment's provider is whatever the
// operator runs at the declared URL, and the run prints which provider the measurement used (`external` or `stub`).
import { createServer } from 'node:http'

const port = Number(process.argv[2] ?? 11434)
const MODEL = 'stub-embed'

/** A deterministic 16-dim embedding: same text, same vector; different text, different vector. */
function embed(text) {
  const vector = new Array(16).fill(0)
  const source = String(text ?? '')
  for (let index = 0; index < source.length; index += 1) {
    const code = source.charCodeAt(index)
    vector[(index + code) % vector.length] += ((code % 17) - 8) / 8
  }
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1
  return vector.map((value) => value / norm)
}

const server = createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/api/tags') {
    response.writeHead(200, { 'content-type': 'application/json' })
    response.end(JSON.stringify({ models: [{ name: MODEL, model: MODEL }] }))
    return
  }
  if (request.method === 'POST' && request.url === '/api/embed') {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', () => {
      let input = ''
      try { input = String(JSON.parse(body).input ?? '') } catch { /* the deterministic vector of '' */ }
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ embeddings: [embed(input)] }))
    })
    return
  }
  response.writeHead(404, { 'content-type': 'application/json' })
  response.end('{"error":"not found"}')
})
server.on('error', (error) => {
  console.error(`[embedding-stub] could not bind ${String(port)}: ${String(error?.message ?? error)}`)
  process.exit(1)
})
server.listen(port, '127.0.0.1', () => {
  console.log(`[embedding-stub] listening on http://127.0.0.1:${String(port)} (model ${MODEL}, 16-dim)`)
})
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => server.close(() => process.exit(0)))
