#!/usr/bin/env node
// scripts/fixtures/fake-engine.mjs — **A STAND-IN ENGINE for the TRANSPORT HOST's OWN rows** (`gnosis-bridge.mjs`).
//
// WHY THIS EXISTS, AND WHY IT IS NOT `gnosis-server`. The transport host's lifecycle claims are about the PROCESS PAIR it
// creates — the framed token it reads, the child it must not outlive, the parent it must notice is gone. Every one of those
// is a fact about a child process, so no pure function can carry them (`bridge-admission.mjs` is the pure half, for the
// `/batch` rule only). The real engine would work, but it needs a build and a ~2 s boot, and it does NOT print a second
// frame or ignore `SIGTERM` on request — the two behaviours the rows below deliberately choose. So this fixture stands in
// the engine's SEAT and speaks the engine's own handshake, byte for byte:
//
//   · `gnosis-server: transport token: <token>`  — the framed credential (the host's `FRAME` constant);
//   · `listening on http://127.0.0.1:<port>`     — the bound-port line (`--engine-port=auto` reads it);
//   · `GET /engine/status` → 200                  — the one UNAUTHENTICATED route (the readiness probe);
//   · every other route → 200 with the `authorization` header it RECEIVED echoed back, so a row can read what the host
//     actually sent instead of guessing from the engine's behaviour.
//
// THE THREE SWITCHES A ROW CAN PULL (env, because the host spawns this with `env`):
//   · `FAKE_ENGINE_TOKEN`          the first framed token (default `fixture-token-1`);
//   · `FAKE_ENGINE_SECOND_TOKEN`   when set, a SECOND frame is printed after `FAKE_ENGINE_SECOND_DELAY_MS` (default 700 ms)
//                                  — the re-read arm: the host must adopt it, not keep the first one;
//   · `FAKE_ENGINE_IGNORE_SIGTERM` `1` makes this process ignore `SIGTERM` — the child a polite kill cannot stop, which is
//                                  the ONLY way to prove the host COMPLETES its inverse instead of announcing it.
import { createServer } from 'node:http'

const argv = process.argv.slice(2)
const valueOf = (name, fallback) => {
  const hit = argv.find((arg) => arg.startsWith(`--${name}=`))
  if (hit !== undefined) return hit.slice(name.length + 3)
  const at = argv.indexOf(`--${name}`)
  if (at >= 0 && at + 1 < argv.length) return argv[at + 1]
  return fallback
}
const PORT = Number(valueOf('port', '0'))
const TOKEN = process.env.FAKE_ENGINE_TOKEN ?? 'fixture-token-1'
const SECOND_TOKEN = process.env.FAKE_ENGINE_SECOND_TOKEN ?? ''
const SECOND_DELAY_MS = Number(process.env.FAKE_ENGINE_SECOND_DELAY_MS ?? '700')
const IGNORE_SIGTERM = process.env.FAKE_ENGINE_IGNORE_SIGTERM === '1'

if (IGNORE_SIGTERM) process.on('SIGTERM', () => { /* DELIBERATELY IGNORED — the switch this fixture exists for */ })
process.on('SIGINT', () => process.exit(0))

const server = createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/engine/status') {
    response.writeHead(200, { 'content-type': 'application/json' })
    response.end(JSON.stringify({ state: 'Ready', wiki_count: 1, document_count: 0 }))
    return
  }
  response.writeHead(200, { 'content-type': 'application/json' })
  response.end(JSON.stringify({ status: 'echo', path: String(request.url ?? ''), authorization: request.headers.authorization ?? null }))
})

// THE FRAME IS PRINTED BEFORE THE BIND, exactly as the engine does it (`src/auth.rs`/D-43): a reader that treats the frame
// as the readiness signal would declare ready before the port exists, which is why the host's own probe is HTTP.
process.stdout.write(`gnosis-server: transport token: ${TOKEN}\n`)
server.listen(PORT, '127.0.0.1', () => {
  const bound = server.address()
  const port = typeof bound === 'object' && bound !== null ? bound.port : PORT
  process.stdout.write(`listening on http://127.0.0.1:${String(port)}\n`)
  if (SECOND_TOKEN !== '') {
    setTimeout(() => { process.stdout.write(`gnosis-server: transport token: ${SECOND_TOKEN}\n`) }, SECOND_DELAY_MS)
  }
})
