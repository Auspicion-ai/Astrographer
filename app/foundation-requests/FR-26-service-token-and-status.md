# FR-26 — the service's TOKEN and its STATE: the host must inject the ready credential it captured, run its stop on every quit path, and read its state where an authored row can see it

**Status:** OPEN (2026-12-20) — filed from `provident-electron@0.4.0` (the FR-25 lifecycle, adopted the same day)
**Priority:** **P1** — item 1 is the one thing between the lifecycle and a working engine without a consumer-side proxy
**Consumer evidence:** `app/DEFECTS.md` D-103 / D-104 / D-105, and `npm run verify:engine-lifecycle` (the app's own proof battery).

---

## 1. The ready token is captured and never injected (D-103, HIGH)

`ModuleServiceLifecycle.ready.probe:'stdout'` + `prefix` makes the host capture the engine's framed credential into
`record.token`. That value is then used in EXACTLY ONE place: **redaction** of the log ring (`src/main/modules/service-lifecycle.ts`,
`pushLog` + the `stdout` watcher). The request path injects `effective.auth` (the operator's override, read from the vault) or NOTHING.

**Measured, through the host's own door.** With the manifest's lifecycle approved and the host having spawned `gnosis-server`:
`gnosis_sync` answers `sent:0, mirrored:0`; a direct `GET /documents` answers
`401 {"code":"unauthenticated","message":"the transport token was not accepted"}`; `/engine/status` (the one exempt route) answers 200.

**Why this contradicts the release's own words.** `D-596`'s ruling 2 says *"the host captures the ready token and injects
`Authorization: Bearer …` at the door (redacted from logs/state)"*, and `docs/guides/services.md` §2 says *"The host **injects** that
token as the override's `auth` header"*. The executor has the value and the door has no arm that uses it.

**Ask.** In the service request path: when the record captured a token (a `stdout` readiness probe with a `prefix`) **and** the
effective config names no `auth`, send `Authorization: Bearer <captured>`; let an override `auth` WIN (an operator redirect must keep
its own vault credential); keep the token out of every event, state read and log line (already true). One failing row per arm: stdout
token → injected; override `auth` → wins; no capture → nothing sent; a remote mode → no capture and no injection.

**What this app does until then.** The SAME declaration under the operator's **field-wise override** (`command` = the app's
interpreter, `args` = `scripts/gnosis-bridge.mjs --port 3788 --engine-port=auto --store gnosis-engine-store.json`), i.e. the host
supervises the adapter and the adapter holds the token. The override is deleted the day the injection lands, and the app's proof
battery (`verify:engine-lifecycle`) has the row that will then go green on the manifest's own command.

## 2. The stop runs on `will-quit` only, and one quit path skips it (D-104, MEDIUM)

`app.on('will-quit', …)` awaits `stopAllServices()` — and the stdio disconnect arm calls `void mcp.close().finally(() => app.exit(0))`.
Electron's `app.exit()` runs NEITHER `before-quit` NOR `will-quit`, so a host-spawned service is **orphaned** when the MCP client
disconnects. Measured: engine pid **2027182** alive after `client.close()` with the app gone; the same boot quit through CDP's
`Browser.close` stops it (pid gone).

**Ask.** Route the stdin-close arm through `app.quit()` (or await `stopAllServices()` before `app.exit`), so every quit path runs the
inverse the declaration owes. A row in the foundation's own suite: "a child started by the supervisor is gone after the stdin-close
quit".

## 3. The service state is a RENDERER read; a module cannot paint it (D-105, LOW-MEDIUM)

`services.status()` (`IPC_SERVICE_STATUS`) answers the full `ServiceStatusRecord`: `state`, `mode`, `endpoint`, `pid`, `exitCode`,
`reason`, `probe`, `digest`, `approval`, `logs`. It is a PRELOAD member: the module MAIN half's ctx has no service-status member
(`ctx.service(n).state()` carries five of the ten fields), the module bus carries no service record, and the admission refuses any
module source that names the preload token (`host-api-token: window.provident` — measured: a COMMENT that spelled it refused the whole
`astrographer-gnosis` module at boot). So an AUTHORED settings row cannot show the pid, the approval digest or the bounded logs, and
`docs/guides/services.md` §6's *"a settings pane can paint it"* is true only of hand-written renderer code — which this deployment's
UI rule forbids.

**Ask — ONE of:**

- **(a)** `ctx.services.status()` on the module main half (the same rows the preload reads, token already excluded); or
- **(b)** a `service-status` event the supervisor emits on the DECLARING module's bus (the four `service-*` events already ride it, so
  the full record is one payload away); or
- **(c)** a host-owned settings section (the `C-21` frame) that paints its own service rows, so no module needs the read.

Until one lands this app's row says `state: <status> · probe: <probe> · <endpoint> · <reason> · exit <code>` and stops there — the
pid/digest/logs members are parked in `docs/pending.md`, not invented.

---

**Nothing in the package was patched.** All three are recorded in `app/DEFECTS.md` with their reproduction, and the app's tracker rows
(`FEATURE-MATRIX` §2a(iv), `FOUNDATION-UPDATE` 155th, `SPEC-batched-commit` §14) carry the as-built state.
