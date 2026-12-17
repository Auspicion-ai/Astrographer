# UR-08 — Cross-module request grants (the exports half of FR-01)

**Status:** DRAFT · **Priority:** P2 · **Unblocks:** FR-01 (exports/FR-14) · **Closes:** D-14
**Evidence:** `ctx.call` is own-module only (`call-foreign`); the event bus is the only
cross-module route. The replica merged its UI and tools into one module because of this.

## Why

The landed call route checks that the caller **is the tool's owner**:
`src/main/module-channel/index.ts` (`callTool`) and
`src/renderer/module-channel-client.ts` (`callFor`) refuse another module's tool as
`call-foreign`. The first set's FR-01 asked for an **opt-in exports** arm; it did not land.
Without it, a multi-module UI cannot share one data/service module; the replica had to
merge the tree/search/editor and the corpus into one full-stack module.

## Requested change

Add a declared, two-sided grant; the default stays “own module only”.

```ts
interface RequestDeclaration {
  readonly tool: string
  readonly retryable?: boolean
  /** Modules allowed to call this tool; absent = only the owner. */
  readonly from?: readonly string[]
}
// target: capabilities.requests: [{ tool: 'query', from: ['astrographer-search'] }]
// caller: capabilities.requires.modules: [{ name: 'astrographer-app', versionRange: '>=2' }]
// caller: capabilities.requests: [{ tool: 'module:astrographer-app.query' }]  (or a foreign-call form)
```

Rules:

1. A foreign call is admitted only when the target's declaration names the caller and the
   caller's `requires.modules` names the target (the resolver's existing graph).
2. A target's absent `from` keeps the current own-module rule; an undeclared caller gets
   `call-foreign` (not `call-undeclared`).
3. The invocation two-gate (`module`+`code`) still applies at each call; arguments and
   answers stay transport-safe.
4. The event bus (`events`) is unchanged; this is request/response, not a replacement.
5. Deactivation withdraws the target's exported names; an in-flight foreign call settles
   `call-unavailable` (the existing withdrawal arm).

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | A declares `query` with `from:['B']`; B requires A and calls | answered |
| A-2 | B calls without the `from` entry | `call-foreign`; no dispatch |
| A-3 | B calls A but does not require A | refused at admission/resolve (`call-undeclared` or a named refusal) |
| A-4 | A is deactivated mid-call | `call-unavailable`; no later value |
| A-5 | `code` disabled | refusal value; no dispatch |
| A-6 | A's owner calls its own tool | unchanged (`answered`) |
| A-7 | two modules export the same bare name | the owner namespace is still `module:<name>.<tool>`; no collision |
| A-8 | a listener/policy + a foreign call | both still behave |

## Touch points

`src/shared/module-contract.ts` (`RequestDeclaration.from`, maybe a foreign-call name form),
`src/renderer/module-channel-client.ts` (`callFor`), `src/main/module-channel/index.ts`
(`callTool` owner check), `src/main/modules/admission.ts` (grants), `src/main/modules/resolver.ts`
(the `requires` edge), `docs/guides/modules.md` §2/§6.

## Risks / compatibility

Two-sided grants are the security half; never infer “any caller”. The resolver's existing
dependency graph is the allow-list; a module that does not require the target cannot call
it. Keep `call-foreign` for an unlisted caller so the refusal is distinguishable from an
undeclared request.

## Size

Medium: contract + admission + door + resolver row + tests. The event bus already covers
fire-and-forget; this is the request/response half.
