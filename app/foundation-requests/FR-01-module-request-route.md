# FR-01 — Module request route: a client half can call its own main half

**Status:** LANDED — the client→main request route answers after the ready handshake (UR-01, CH-178; the re-send itself at CH-199/D-462). · **Priority:** P0 · **Defects:** D-1, D-14
**Use case:** Astrographer's app panes need main-process data: open a document, query the
retrieval engine, commit an edit, import markdown, ask the Gnosis engine. In the replica
this is impossible, so every pane is a renderer-only demo and the MCP tools operate on a
second, unrelated corpus.

## Today (foundation)

- The client half's ctx has five members: `store`, `onDelivery`, `action`, `graph`, `log`
  (`src/renderer/extensions.ts`, `ClientHalfCtx`). There is no invoke/request member.
- The main half's ctx has five members: `store`, `declare`, `tool`, `service`, `log`
  (`src/main/modules/activation.ts`). Every `store` verb refuses `reentrant-call`; a
  listener's `main` is handed only the address.
- The main→client direction exists: a write turn produces `ChannelEntry` deliveries
  (`src/main/module-channel/writer.ts` → `src/renderer/module-channel-client.ts`). The
  client→main direction has no request/response frame.
- A module tool is reachable only from the MCP surface as `module:<name>.<tool>`.

Net: a module UI can paint and mutate its own graph, and can receive pushes, but cannot
ask a question of its own main half.

## Requested contract

Reuse the module's own declared tools as the request target — no second registration
surface, and the MCP/UI equivalence the app wants.

```ts
// shared/module-contract.ts — additive
interface ClientHalfCtx {
  // ...existing five...
  /** Call one of THIS module's own tools, through the same door MCP uses. */
  request(tool: string, args?: unknown, options?: { timeoutMs?: number; signal?: AbortSignal }): Promise<unknown>
}

interface ModuleRpcDeclaration {
  /** Tools callable from the client half. Omitted = none. */
  readonly tools?: readonly string[]   // bare names under module:<name>.<tool>
  /** Allow other modules to call the listed tools (default: none). */
  readonly exports?: readonly string[]
}
// capabilities.rpc?: ModuleRpcDeclaration
```

Semantics:

1. `request('save', args)` targets `module:<name>.save` on the SAME module. A name the
   manifest does not list in `capabilities.rpc.tools` is refused `rpc-undeclared`.
2. The call goes over the module channel as one request frame with a host-minted id; the
   executor invokes the standing activation's handler **at the turn** (the same door as
   MCP), and returns the value or a `Refusal` value.
3. The **invocation two-gate** is enforced per call: the module tool is
   trusted-equivalent to `code`, so the call requires the `module` and `code` groups; a
   closed gate answers a refusal value and never dispatches.
4. Values are transport-safe (no functions, no cycles). A throwing handler answers
   `handler-threw` as a value; it never escapes into the renderer.
5. `timeoutMs` defaults to the channel's bound; cancellation rejects with an
   `aborted` refusal. Deactivation aborts in-flight requests before the store entries go.
6. Cross-module calls are opt-in on BOTH sides (`exports` on the target, caller names it
   in `capabilities.requires.modules`) and are checked by the resolver's graph; default
   none. (This also answers D-14.)

## Security and gating

- No host-API token is introduced; the new member is a sanctioned route, so a module
  never needs `window`/bridge access.
- The route is module-scoped: a client half can reach only its own module's tools (and
  only exported tools of declared dependencies). It cannot call `provident.*` or another
  app's namespace.
- Arguments and returns pass the same transport-safety check the channel already
  applies; refusal values name their subject.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | client action `request('echo', {x:1})`; dispatch the action | the action's return carries the main half's `{x:1}` echo |
| A-2 | disable `code`, repeat A-1 | refusal value `module-and-code-required`; the main handler never runs |
| A-3 | handler throws | `handler-threw` value with the message; renderer continues |
| A-4 | deactivate mid-flight | the promise settles `aborted`; no value after deactivate |
| A-5 | request an undeclared tool | `rpc-undeclared` before any dispatch |
| A-6 | two modules, target exports none | cross-call refused `rpc-not-exported`; with export + requires, it succeeds |
| A-7 | same call over stdio and HTTP | identical answer (the route is host-internal; transport-independent) |
| A-8 | MCP call to the same tool while a client request is in flight | one serialized turn; no interleaved state |

## Compatibility

Additive ctx key and manifest member; existing modules declare no `rpc` and are
unaffected. The channel gains one frame kind; the executor's `invoke` already exists
and is reused rather than duplicated.

## Alternatives considered

- **Expose MCP tools to the client via the preload bridge.** Rejected: it hands the
  renderer a host API and defeats the module sandbox posture even in its limited form.
- **Use the client store as the request bus** (write a request, listen for a delivery).
  Rejected: the client store is the renderer's separate WASM store; main listeners fire
  on main-store writes, not client-store writes, and there is no request identity.
- **Make the main half read the profile store directly.** Rejected: the reentrant
  refusal is the channel's one-writer discipline; FR-01 keeps it.

## Open questions

1. Should the request route be an explicit `capabilities.rpc` list, or may a client half
   call every declared tool (the manifest already names them)? Recommendation: explicit
   list, because a tool may be agent-only.
2. Should the response cross as one value or as part of the next write-turn delivery? One
   value is simpler; a delivery lets the module observe its own request in the same batch.
3. Does a client request count against the operator's MCP grant, or is it a UI act? The
   recommendation is the same two-gate (the code is trusted-equivalent either way).

## Size / dependencies

Channel frame + pending map in the client, executor invoke + activation lookup in main,
gating at the turn. No dependency on FR-02/03; FR-03's module data surface can later
replace request/response for hot data.
