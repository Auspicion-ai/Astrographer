# FR-27 — the ready credential must reach the DOOR, and the DEACTIVATE inverse must run on EVERY quit path: the two arms of `provident-electron`'s service lifecycle that a host-spawned authenticated service needs (`0.4.0`)

**Status: CONSUMED (`provident-electron@0.4.2`, adopted `2026-12-22`) — BOTH SECTIONS CLOSED, AND THE CONSUMER SIDE MOVED WITH THEM.**
The release answered §1 with a DECLARATION member named `capture` (not the `auth` spelling this request proposed: same shape, one
word chosen upstream) and §2 with `createStopThenExit` at the stdio arms and the fatal catch. This deployment's answer, measured:

- **§1 — the direct spawn is now the PRODUCTION form.** The `astrographer-gnosis` declaration keeps the engine binary as its
  `lifecycle.command` (the adapter OVERRIDE IS DELETED) and carries
  `capture:{from:'stdout',prefix:'gnosis-server: transport token: ',header:'Authorization',scheme:'Bearer'}` as the DEPLOYMENT's
  field-wise member — `provident-services.json`'s `override.capture`, written by this app's `approveService` and covered by the
  approval digest (admitted at `dist/main/main.mjs:37663-37667`, merged field-wise at `:39194-39214`; the grammar's one judge is
  `captureProblem` at `:37462-37470`). **Why the deployment and not the manifest:** a MANIFEST capture makes the release refuse
  every operator redirect of the same service (`<name>:capture.mode`), and this app's live engine battery depends on that escape —
  DEFECTS D-116 states the trade, and the capture moves up to the manifest the day the dev bridge retires. The authenticated chain
  is still measured on the DIRECT spawn through the door — `A3a` `gnosis_sync` mirrors (`sent` > 0), `A3b` a query answers, `A3c` a fact read answers a
  page, beside `A3d` (a bare request from OUTSIDE the app is still `401 unauthenticated`, so the chain's greens are the
  INJECTION and not an open port) and `A3e` (the credential in NO line of the app's output). The readiness gate is unchanged and
  still the HTTP probe: the capture is INDEPENDENT of `ready`, which is the third shape this request asked for.
- **The engine's PROVIDER is the other half of "a query answers", and it is DECLARED, not assumed.** Adopting the direct spawn
  exposed it: the engine's `state` is the projection of its embedding-provider probe (ABSENT ⇒ `Unavailable` — every query
  `engine_unavailable`; UNREACHABLE ⇒ `Degraded`; REACHABLE ⇒ `Ready`), and its query route requires READY. This engine has no
  built-in provider (the old adapter ran a deterministic stub beside it), so the manifest now declares the operator's Ollama in
  `lifecycle.env` (`GNOSIS_SERVER_OLLAMA_URL`/`_MODEL`/`_TIMEOUT_MS`, `modules/astrographer-gnosis/index.ts:3115`) and the battery
  PRINTS which provider its run used: `external` when something serves that URL, otherwise the deterministic fixture
  `scripts/fixtures/embedding-stub.mjs` (row `A7` proves the fixture is stopped before the verdict). Nothing about the credential
  depends on that choice — `A3d`'s control keeps the 401 honest — but a query's answer does, and a row that hid it would be the
  D-95 class (a sentence promising what no process serves).
- **§2 — the inverse now runs on the stdio disconnect.** `stopServicesThenExit(0)` at both stdio arms (`:55749`, `:55754`), built
  by `createStopThenExit` (`:40002`, wired at `:55825`) with the fatal catch at `:55835`. Row `A5` is the measurement the filing
  asked for: boot, measure the engine's pid, CLOSE THE MCP CLIENT (no CDP quit, no signal), and the pid is gone and
  `/engine/status` no longer answers — the exact act that orphaned engine pid 2027182 on `0.4.0`.
- **What this deployment no longer needs:** `scripts/gnosis-bridge.mjs` as a PRODUCTION transport. It is retained as the
  TEST-ONLY transport (`verify:gnosis-live`'s batch arm, `verify:gnosis-unit`'s `BRIDGE-*` inverse rows) and its own parent-death
  guard (D-107) is unchanged. One consequence is recorded rather than buried: the bridge's `/batch` OPT-IN admission
  (`bridge-admission.mjs`, `PROVIDENT_ALLOW_BATCH_COMMIT=1`) is no longer in the production path, so that arm is a test-only
  control now (DEFECTS D-115, `SPEC-batched-commit` §14.5).

**Original filing (kept as the record of what was asked and why):** OPEN (2026-12-21) — filed from `provident-electron@0.4.0` (FR-25's lifecycle, adopted `2026-12-20`)
**RE-READ ON `0.4.1` (`2026-12-21`) — NEITHER ARM IS CLOSED, AND THE OPERATOR SETTINGS DO NOT TOUCH THEM.** `CH-333` gives the
operator a service policy surface, a live reload and a Windows user model id; the two asks below are untouched. On the installed
`0.4.1` bundle the capture is still redaction-only (`dist/main/main.mjs:39666` captured, `:39462` the sole reader, the door's
header block `:39793-39803` with no arm for it) and the stdin-close arms (`:55631` end / `:55635` error registrations) still call `app.exit(0)` (`:55633`/`:55636`)
while the inverse lives only at `will-quit` → `stopAllServices()` (`:55720`, `:39394`). `SL-15` (the release's own new row)
asserts that `stopAllServices()` kills a child — it does NOT route a quit path through it, so §2 is still owed. The `file:line`
readings in the body below are the **`0.4.0` bundle's**, as filed.
**Priority:** **P1** for §1 (the ready credential). **P1** for §2 (the orphaned service), narrowed: the app's own adapter
carries a consumer-side guard since this pass, so §2 no longer strands *this* deployment's engine, but the foundation's
inverse is still skipped on the same path for every other consumer.
**Supersedes nothing.** FR-26 (`FR-26-service-token-and-status.md`, `2026-12-20`) asked for the same two behaviours in the
batch it found them in; THIS request is the narrow, measured filing the app's own proof battery now points at, with the
configuration each arm affects stated, plus the third shape §1 needs (the capture is bound to the READINESS PROBE, and this
engine's credential arrives before it binds). FR-26 §3 (the service STATE read) stays where it is and is not repeated here.
**Consumer evidence:** `app/DEFECTS.md` D-103 (HIGH), D-104 (MEDIUM); `npm run verify:engine-lifecycle` (the app's own
proof battery — the PARK row in block A and the authenticated chain in block B).

---

## 0. The measured configuration boundary (read this before the asks)

The same declaration is executed by the same supervisor; what changes its outcome is WHICH process the host spawns. Measured
on `2026-12-21`, `provident-electron@0.4.0`, `npm run verify:engine-lifecycle`:

| configuration | host spawns | who holds the engine's framed credential | measured result |
| --- | --- | --- | --- |
| **A. the DECLARED form** | the engine binary itself (`lifecycle.command` = `~/.cache/gnosis-local/target/debug/gnosis-server`, `args:['--port','3788']`) | **the host** — and it uses it only for redaction | `/engine/status` 200 (the exempt route), **every other route `401 {"code":"unauthenticated","message":"the transport token was not accepted"}`**; `gnosis_sync` → `sent:0, mirrored:0` |
| **B. the SHIPPED form** (the operator's field-wise override) | this app's transport adapter (`command` = the interpreter, `args` = `scripts/gnosis-bridge.mjs --port 3788 --engine-port=auto --store gnosis-engine-store.json`) | **the adapter**, which reads the frame and injects the Bearer | `gnosis_sync` → `sent:5, mirrored:5`; a query answers; `/wikis/:id/facts` answers. **Authenticated end to end** |

So the 401 is **not** a claim about the lifecycle, the manifest or the approval — those work in both forms (the host spawns the
process, the readiness gate passes, the quit stops it: measured twice, `A2`/`A4` and `B1b`/`B3`). It is a claim about **one
missing arm in the request path**, and it bites exactly the configuration that does not put a proxy in front of the engine.

**The one-line statement.** `0.4.0` captures the engine's ready credential and injects it nowhere; a consumer that wants the
hosted engine to be the engine it USES must therefore ship a proxy process of its own — i.e. the declaration's own
`command` cannot be the engine.

---

## 1. The ready credential is CAPTURED and never SENT (D-103, HIGH, P1)

**Where it lives (`dist/main/main.mjs`, `createServiceSupervisor`).**

- **The capture** — `startLocal` → `readyPromise` → the `ready.probe === "stdout"` arm, `main.mjs:39591`:
  `record2.token = line.slice(at + prefix.length).trim();` (inside `watch`, matching `ready.expect` and slicing at
  `ready.prefix`). The value is immediately used to scrub the log ring (`:39592-39595`).
- **Every consumer of it** — `pushLog`, `main.mjs:39387`:
  `const redacted = record2.token === void 0 ? line : line.split(record2.token).join("[redacted]");`
  That is the ONLY read of `record2.token` in `createServiceSupervisor` — the capture's own redaction block (`:39592-39595`) and the
  unrelated `record2` shapes elsewhere in the bundle (the renderer settings surface's `token` members) aside.
- **The request path** — `handle(name).request`, `main.mjs:39718-39729`: `const headers = { ...effective.headers ?? {} }`, then
  `if (effective.auth !== void 0) { … readSecret(effective.auth.secretRef) … headers[effective.auth.header] = … }`.
  There is **no arm** that reads `record2.token`, so an approved service with no operator `auth` sends **no credential at all**
  — the request arrives unauthenticated by construction.

**Why it contradicts the release's own words.** `D-596`'s ruling 2 — *"the host captures the ready token and injects
`Authorization: Bearer …` at the door (redacted from logs/state)"* — and `docs/guides/services.md` §2 — *"The host **injects**
that token as the override's `auth` header"*. The executor has the value; the door has no arm that uses it.

**The second half of the gap: the capture is BOUND to the readiness probe.** `record2.token` is written ONLY inside the
`ready.probe === "stdout"` arm. An engine whose readiness route is HTTP (`/engine/status`, the one route exempt from the
token — this app's declaration, chosen because it IS the exempt route) captures nothing. And that engine prints its credential
**before it binds** (measured for Gnosis: `src/auth.rs` prints the frame first; D-43 records the handshake consequence), so a
`probe:'stdout'` readiness gate would declare READY before the port exists. **The two facts cannot be expressed by one
`ready` member**: readiness must be the HTTP probe, and the credential must be captured independently of it.

**Ask — the credential, as DECLARATION DATA (one shape, one executor: FR-25's precedent).**

```jsonc
// the manifest's services[] declaration (and the operator's override, field-wise, as today)
{
  "name": "gnosis",
  "endpoint": "http://127.0.0.1:3788",
  "lifecycle": { "command": "…/gnosis-server", "args": ["--port", "3788"], "cwd": "userData",
                 "ready": { "probe": "http", "path": "/engine/status", "timeoutMs": 15000 } },
  // NEW: the credential's OWN capture, independent of the readiness probe, and the header it is sent as
  "auth": { "from": "stdout", "prefix": "gnosis-server: transport token: ",
            "header": "Authorization", "scheme": "Bearer" }
}
```

- `auth.from:'stdout'` + `prefix` (and the same bounded `expect` grammar `ready` already uses) captures the framed line
  **whenever it arrives**, redacts every occurrence (today's behaviour, kept), and injects
  `header: scheme + " " + <captured>` on every request the door forwards.
- **An operator `auth` (the vault `secretRef` redirect) still WINS**, so an external service keeps its own credential — that is
  today's `effective.auth` arm, unchanged.
- **The credential never leaves the host**: no event, no `state()`, no log line, no `status()` row (all already true).
- **The declaration is the executor's input**: the host admits it (a bad member is `service-lifecycle-malformed:<field>`, the
  word shape the release already owns), the approval digest covers it (so an operator approves the capture WITH the header it
  will send), and `module.list` shows it as the manifest data it is.
- **A missing frame is a NAMED refusal, never an unauthenticated request**: if `auth.from:'stdout'` never captured and the
  door is asked, answer `service-auth-unavailable` (the existing word) rather than forwarding a request that can only 401.

**Alternative shape, if a declaration member is too much surface:** a `ctx.service(name)` auth surface — `ctx.service('gnosis')
.setAuth({header, scheme, value})` — with the SAME capture kept in the host (the module can neither see nor hold the raw token;
it names where it goes). That shape moves the header decision to the module and leaves the capture where it is. Either is
acceptable to this consumer; **what is NOT acceptable is capturing a credential and using it only to redact.**

**Rows this asks for (the release's own suite, one per arm).** `stdout` capture → the header is on the wire; an operator
`auth` → wins over the capture; no `auth` and no capture → nothing sent (today's behaviour, pinned); a capture that never
arrives → `service-auth-unavailable` at the door; the token appears in NO event, NO `state()`, NO `status()` row and NO log
line; a `probe:'http'` readiness gate + `auth.from:'stdout'` → ready on the HTTP route AND the credential captured (the
two-fact case above).

**What this app does until it lands.** The SAME declaration under the operator's field-wise override (§0 row B): the host
supervises `scripts/gnosis-bridge.mjs`, which spawns the engine, reads the framed credential and injects the Bearer. The
override is deleted the day this lands, and `verify:engine-lifecycle`'s PARK row (A3) goes RED the same hour — by design: it
asserts the PREMISE of the park, so it cannot outlive it.

## 2. The stdio-disconnect path quits through `app.exit(0)`, which skips `will-quit` (D-104, MEDIUM)

**Where it lives (`dist/main/main.mjs`).**

- `main.mjs:55507` — `process.stdin.on("end", () => { … void mcp.close().finally(() => app.exit(0)); })`.
- `main.mjs:55510` — the `error` arm, the same `app.exit(0)`.
- `main.mjs:55590` — `app.on("will-quit", (willQuit) => { … willQuit.preventDefault(); void stopAllServices().finally(() => app.quit()); })`.

Electron's `app.exit()` quits IMMEDIATELY and runs **neither `before-quit` nor `will-quit`**. So the one path that a scripted
session ends on (the client closes the stdio transport) never runs the inverse the declaration owes, and the service the host
spawned — `spawn(…, {detached: process.platform !== "win32"})`, its OWN process group, so no signal reaches it from the host's
death either — is **orphaned**.

**Measured.** Engine pid `2027182` alive after `client.close()` with the app gone (`2026-12-20`, the first draft of
`verify:engine-lifecycle`). The contrast that proves the hook itself is right: the SAME boot quit through the window path
(`app.quit()` → `will-quit`) stops it every time (`A4`/`B3`, measured twice each in this pass). One quit path bypasses it.

**Ask.** Route the stdin-close arm through the same inverse: `await stopAllServices()` before `app.exit(0)` (or `app.quit()`,
which runs the hook). One row in the foundation's suite: *a child the supervisor started is gone after the stdin-close quit* —
the exact measurement this app's `BRIDGE-ORPHAN-1` makes one level down.

## 3. The FR-25 precedent this request follows (declaration + executor in ONE edit)

FR-25's lifecycle landed as **one** change: the declaration members (`command`/`args`/`cwd`/`ready`/`stop`/`restart`/`port`) and
the executor that reads them (`createServiceSupervisor`) shipped together, with the malformed-member words and the
`approval-required` gate. The two asks above are the SAME shape and should land the same way:

| declaration member | executor arm | refusal word (if refused) |
| --- | --- | --- |
| `services[].auth {from:'stdout', prefix, header, scheme}` | the capture (`startLocal`'s stdout reader, today `:39591`) + the door's header block (`handle.request`, today `:39718-39729`) | `service-lifecycle-malformed:auth` (shape), `service-auth-unavailable` (a captured-nothing request) |
| *(no new member — the quit path)* | `process.stdin.on('end'/'error')` → `stopAllServices()` before exiting | — (nothing to refuse; the inverse is owed) |

A half-landing is the failure this request exists to avoid: an injection with no capture is dead code (the capture is bound to
`probe:'stdout'` today), and a capture with no injection is what `0.4.0` shipped.

---

**Nothing in the package was patched.** `app/DEFECTS.md` D-103/D-104 carry the reproduction and this filing's pointer, and the
app's own tracker rows (`FEATURE-MATRIX` §2a(iv), `FOUNDATION-UPDATE` HUNDRED-AND-FIFTY-SIXTH, `SPEC-batched-commit` §14.2)
carry the as-built state.
