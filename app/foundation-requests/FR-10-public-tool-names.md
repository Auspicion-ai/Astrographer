# FR-10 — Public tool namespace, HTTP dynamic tools, conforming names

**Status:** LANDED — `publicTools` aliases + the HTTP dynamic-tool arm (D-10 resolved; CH-180/183/187). · **Priority:** P1 · **Defects:** D-10
**Use case:** Astrographer's contract is `rag.*`, `edit.*`, `gnosis.*` plus `provident.*`;
agents and scripts depend on those names. A module can only publish
`module:<name>.<tool>`; the replica's tools are therefore `module:astrographer-tools.*`,
and over the foundation's HTTP transport they are not published at all after the first
POST.

## Today (foundation)

- A module tool is `module:<name>.<tool>` (`src/shared/module-contract.ts`,
  `toolName`); `provident.*` is refused `foundation-tool` at declaration and registration
  (`src/main/modules/admission.ts`, `activation.ts`).
- The dynamic tool arm is registered into a shared `registered` capture map; on the
  stateless HTTP transport a fresh `McpServer` is built per POST, and the arm skips any
  name already in the map (`src/main/mcp-server.ts`). Result: the first POST (initialize)
  registers the tool on a discarded server; later POSTs publish a tool set without it.
  `tools/list` omits it and calls answer `Tool … not found`.
- The SDK warns that `:` is not a conforming MCP tool-name character (registration
  proceeds).

## Requested contract

Three separable changes; the first two are needed for a contract-parity app.

### 10a — An app-owned public namespace (operator-configured, not module-claimed)

```json
// app/boot configuration, NOT a module manifest
{ "appNamespace": "rag" }   // --app-namespace=rag or PROVIDENT_APP_NAMESPACE
```

A module may publish a tool into the configured app namespace only when its manifest
declares the mapping and the namespace is not `provident`:

```ts
interface ModuleCapabilities { publicTools?: readonly { readonly tool: string; readonly name: string }[] }
// name must be `<appNamespace>.<leaf>`; the host refuses any other prefix.
```

The host keeps the internal `module:<name>.<tool>` identity and publishes the mapped
name; one namespace owner at a time (`app-namespace-claimed` on a second app), and a
foundation name is never claimable.

### 10b — Fix the HTTP dynamic-tool registration

- Register dynamic tools on the current per-POST server unconditionally, and keep the
  capture map only for the long-lived stdio server; or key the map by server instance
  and clear it when the server is discarded.
- Acceptance is a real HTTP `tools/list` + call on the *second and third* POST, not only
  stdio.

### 10c — Name conformance

Publish a conforming spelling (`module.<name>.<tool>` or `module_<name>.<tool>`) for the
MCP surface while keeping the registry's internal name, or document that `:` is
deliberate and the warning is accepted. If a new spelling is chosen, keep the colon form
as a read-only alias for one release.

## Security and gating

- The app namespace is the app's (operator/boot), not a module's; a module cannot grant
  itself a name or a group.
- Mapped names keep the invocation two-gate (`module`+`code`) and the transport
  re-registration rules.
- Name collisions with a foundation tool, another module, or another app namespace are
  refused by name.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | boot with `appNamespace=rag`; module maps `query → rag.query` | `tools/list` shows `rag.query`; a call reaches the module handler |
| A-2 | module maps `query → provident.dispatch` | refused at admission `foundation-tool` |
| A-3 | two apps/owners claim `rag` | second `app-namespace-claimed`; first unchanged |
| A-4 | no `appNamespace` configured; module maps `rag.query` | `app-namespace-unset`; the internal tool still works |
| A-5 | HTTP transport, three POSTs | the dynamic tool is listed and callable on every POST (10b) |
| A-6 | stdio transport | unchanged; one registration; callable |
| A-7 | new conforming spelling (10c) | `tools/list` shows the conforming name; the old name aliases for one release |

## Compatibility

10a/10c are additive/opt-in; an app that declares no namespace keeps `module:` names.
10b is a bug fix: HTTP starts matching stdio. A namespace change would be a breaking
rename for an app that adopted the colon form, hence the alias window.

## Alternatives considered

- **Let a module publish `provident.*`.** Foundation-owned names; rejected.
- **Rename the app's tools to `module:`.** Breaks every agent/script contract; the
  replica's tests already show the divergence.
- **Use HTTP only for read/dispatch and stdio for module tools.** The workaround the
  replica uses; it makes transport a feature matrix, not a deployment choice.

## Open questions

1. Should the app namespace be per-app (boot) or per-profile (operator)? Per-app is
   simpler; a profile could later narrow it.
2. Is `module.<name>.<tool>` enough, or should modules get a fully custom public name
   (with a mapping table)? A leaf mapping is enough for the app's `rag.*`; a fully
   custom name needs collision policy.
3. Does 10b need a test row on the HTTP path in the foundation's own battery (the
   replica's verify uses stdio today)? Yes — a row that lists and calls on the second
   POST.

## Size / dependencies

10b is small (server-scoped capture). 10a touches admission/publication/gating. 10c is a
naming decision with an alias. No dependency on the other FRs.
