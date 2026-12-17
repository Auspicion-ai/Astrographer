# UR-01 — Send the full registration frame at `IPC_READY` (fix `ctx.call` from actions)

**Status:** DRAFT · **Priority:** **P0** · **Unblocks:** FR-01, FR-14 · **Closes:** D-21
**Evidence:** `../../FOUNDATION-UPDATE.md` §3, `../../DEFECTS.md` D-21.

## Why this is the first blocker

The retry built the replica's tree/search/editor on `ctx.call` (the landed D-367 route).
Every call from an **action** answered `{status:'refused', reason:'call-undeclared'}`,
while the **same call at client registration time** answered
(`call-1` → `call-1:reply`, `status:'answered'` in the broker journal). A UI action cannot
use the route at all, so the first set's UI↔main split (FR-01) is unusable.

## Current behaviour

- At activation, `src/main/modules/activation.ts` builds `registrationFrame(manifest)` —
  it carries `requests`, `policies` and `constraints` (`src/main/modules/handles.ts`).
- At `IPC_READY`, `src/main/main.ts` re-sends **one reduced frame per active module**:
  `moduleChannel.pushRegistration({ module: activation.name, client })`.
- The realm's `src/renderer/module-channel-client.ts` does
  `declarations.set(frame.module, frame)` — a **replace**, so `requests` becomes `[]`.
- `callFor` then resolves `call-undeclared` **before dispatching** (no journal event).
- The foundation's own call test calls at registration time, so it cannot see this arm.

## Requested change

At the `IPC_READY` re-send, either:

1. **Preferred:** send `registrationFrame(<the module's manifest>)` — parse
   `moduleSurface.get(name)?.source` or expose the activation's manifest — so the frame is
   byte-equal to the activation's; or
2. **Compatible alternative:** make the realm **merge** a frame that omits
   `requests`/`policies`/`constraints` into the standing declaration rather than replacing
   it.

Keep the reduced frame accepted for older/foreign frames; a malformed artifact must fall
back to the reduced frame and never crash the boot.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | a module with `tools:['lookup']`, `requests:[{tool:'lookup'}]`; call from an **action** after `IPC_READY` | answer `answered`; the tool's value arrives; the journal carries the call |
| A-2 | the same call at client registration | unchanged (`answered`) |
| A-3 | an action calls an **undeclared** tool | `call-undeclared`, no dispatch |
| A-4 | a declared listener `policy` and a declared `constraint` | both still stand after `IPC_READY` (ordering/retry rows unchanged) |
| A-5 | re-send with a malformed `source` | reduced frame or named fallback; boot continues |
| A-6 | installed module (`module.install`, not seeded) | the same action call answers (the frame carries the installed row's capabilities) |

## Touch points

`src/main/main.ts` (the `IPC_READY` census re-send), `src/main/modules/handles.ts`
(`registrationFrame`), `src/renderer/module-channel-client.ts` (frame receipt/merge),
`src/main/module-channel/index.ts` (if a merge API is preferred). Add one e2e row that
calls from an action after ready; the existing registration-time test stays.

## Risks / compatibility

A full re-send re-evaluates the client source; the router already no-ops identical text
(`registerModule` answers `registered:false`), so a repeat costs nothing. A merge must
keep a **removed** request from lingering — when the full frame is available it wins.

## Size

Small: one re-send site + a unit row + one e2e row.
