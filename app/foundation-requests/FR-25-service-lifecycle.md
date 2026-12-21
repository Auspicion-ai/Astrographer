# FR-25 — a service's LIFECYCLE: the host can start the engine process it declares, wait for it, and stop it

**Status:** **CONSUMED `2026-12-20` by `provident-electron@0.4.0`** (filed 2026-12-20 from `0.3.0`; the grammar, the supervisor,
the enable/approval record, the events and the remote redirect all landed — see `FOUNDATION-UPDATE.md`'s hundred-and-fifty-fifth
update and `app/DEFECTS.md` D-103/D-104/D-105 for the three gaps the adoption MEASURED). **Consumed means: the app declares the
lifecycle (`astrographer-gnosis` 2.2.0), `npm run verify:engine-lifecycle` proves the host starts/ready-gates/stops it, and the
engine-less commit is the operator's `workspace.policy.engine` instead of a habit. **Two DEVIATIONS are recorded rather than hidden:** (a) §4.1's `port:'allocated'`-with-a-token is NOT the as-built — 0.4.0's grammar
has no `port.token` member at all (the substitution is the fixed literal `${PORT}`) and allocation is per-module, so this deployment
pins 3788 and says why at the declaration; (b) §4.3's 'retire the bridge to a stub' did NOT happen — the bridge stays as the HOST'S
DECLARED ADAPTER until the ready-token injection lands (`FEATURE-MATRIX` §2a(iv), `E`). That injection is a NEW gap this adoption
measured and filed as `FR-26-service-token-and-status.md` §1; it is not in this request's §3.

**Priority:** **P1** — it is the last thing between this app and "one click, no manual engine"
**Consumer evidence:** `FOUNDATION-UPDATE.md` 154th (the commit arm) and `SPEC-batched-commit.md` §10/§13.

---

## 1. The gap, measured

`ModuleServiceDeclaration` is `{name, endpoint, methods?}` — **a resolution, not a lifecycle**:

```ts
// node_modules/provident-electron/dist/types/types.d.ts:240-249
export interface ModuleServiceDeclaration {
  readonly name: string;          // what ctx.service(name) resolves
  readonly endpoint: string;      // an absolute http(s) base URL
  readonly methods?: readonly ServiceMethod[];
}
```

and **the host never spawns anything**: `grep -n "spawn\|child_process" dist/main/main.mjs` → **0 hits**. So a module
can *name* an external service and call it, and nothing can start it, wait for it, or stop it. Today this deployment
runs the engine from a hand-written dev bridge (`scripts/gnosis-bridge.mjs`) that spawns the server, reads its framed
token line and proxies with the Bearer header — i.e. **every consumer re-implements the same supervisor**, and the
production app has none.

**The precedent the ask must respect** (the grammar's own words, same file, above `ModuleServiceDeclaration`):

> "**Two members left the grammar** (`D-352`): `hooks` and `transforms` were declared and parsed and **no consumer ever
> ran them**, so a module author read a promise the host did not keep. … A grammar that wants a render hook or a
> transform must land its consumer **in the same edit** that declares the member."

So this request is **declaration + executor in one edit**, or nothing.

## 2. What the deployment needs (the consumer's own shape)

The engine is a local HTTP server that (a) binds a port, (b) prints one framed line carrying a boot token, (c) answers
`/engine/status` with readiness, (d) must be stopped with the app. Our module already declares
`services:[{name:'gnosis', endpoint:'http://127.0.0.1:3788'}]` and calls it; what it cannot do is the (a)–(d) around it.

## 3. Ask — one lifecycle member, one executor, one refusal vocabulary

`ModuleServiceDeclaration` gains an **optional** `lifecycle`:

```ts
readonly lifecycle?: {
  readonly command: string;            // resolved from the manifest, never composed at run time
  readonly args?: readonly string[];
  readonly cwd?: 'app' | 'userData';   // a closed set, not a path
  readonly env?: Readonly<Record<string,string>>;   // an allow-list; the host adds its own
  readonly ready?: {                   // absent ⇒ the host assumes ready at spawn
    readonly probe: 'http' | 'stdout';
    readonly path?: string;            // for 'http', joined to the endpoint
    readonly expect?: string;          // for 'stdout', a literal the framed line must contain
    readonly timeoutMs: number;        // a bounded wait; expiry is a refusal, not a hang
  };
  readonly stop?: 'sigterm' | 'sigkill';
  readonly restart?: { readonly max: number; readonly backoffMs: number };  // absent ⇒ no restart
  readonly port?: { readonly from: 'allocated'; readonly token: string };   // e.g. '${PORT}' substituted into endpoint/args
};
```

**Executor obligations (each one is a row in the foundation's own suite):** start before the first `ctx.service(name)`
resolution (or answer `service-not-ready`); substitute the allocated port into `endpoint`/`args`; gate on `ready`;
supervise `restart`; stop on app quit **and** on module deactivate (the inverse the declaration already owes); refuse with
**named** outcomes — `service-start-failed`, `service-not-ready` (with the probe it waited on), `service-exited` (with the
code), `service-port-unavailable`; and surface the state so an operator can see it (a host-owned status the settings
surface can read).

**Security asks, stated because a spawn is a privilege:** the command comes from the reviewed manifest and never from a
runtime string; no shell (`spawn` without `shell:true`); `env` is an allow-list merged over a minimal base; `cwd` is a
closed token set; the child's stdout/stderr go to a bounded ring the host owns; and a service the operator has not
enabled does not start.

## 4. The consumer's counterpart plan (what we will do when this lands)

1. `astrographer-gnosis` declares `lifecycle` for `gnosis` (command, args, `ready:{probe:'http', path:'/engine/status',
   timeoutMs:15000}`, `stop:'sigterm'`, a bounded restart, `port:'allocated'` with the token substituted into both the
   endpoint and the args).
2. **Sunset engine-less**: `workspace.policy.engine` becomes `'required'` by default; the corpus's commit refuses
   `engine-required` when no mirror owner is present, instead of committing the corpus leg alone; the batteries that
   exercise the engine-less path declare `PROVIDENT_ALLOW_ENGINE_LESS=1` explicitly, so the override is visible in every
   run rather than implied by absence.
3. The dev bridge (`scripts/gnosis-bridge.mjs`) is retired to a stub that asserts the host's spawn did the work — or
   deleted — so **one** supervisor exists instead of two.

Until the executor exists, the app keeps the honest fallback we chose on 2026-12-20: the corpus leg commits and
`prepared.unavailable` names the outstanding engine leg. That is a temporary state, not the target.
