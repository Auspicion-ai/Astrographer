# UR-03 — App public tool names + HTTP dynamic-tool registration

**Status:** DRAFT · **Priority:** P1 · **Unblocks:** FR-10 · **Closes:** D-10
**Evidence:** `../../DEFECTS.md` D-10; the replica's verify still uses stdio.

## Why

Two separate blockers from the first set:

1. **Names.** A module publishes only `module:<name>.<tool>`; Astrographer's contract is
   `rag.*` / `edit.*` / `gnosis.*`, and the SDK warns that `:` is not a conforming MCP
   name character.
2. **HTTP.** The HTTP transport is stateless (a fresh `McpServer` per POST) but the dynamic
   arm skips any name already in the process-wide `registered` capture map
   (`src/main/mcp-server.ts`). The first POST (initialize) registers the tool on a server
   that is discarded; later POSTs publish a set without it, so `tools/list` omits it and a
   call answers `Tool … not found`. The replica has to verify over stdio.

## Requested change

### 3a — App namespace (operator/boot owned)

```json
// boot: --app-namespace=rag  /  PROVIDENT_APP_NAMESPACE=rag
```
A module may map a declared tool to `<appNamespace>.<leaf>`:
```ts
capabilities.publicTools?: readonly { tool: string; name: string }[]
```
`provident.*` is never claimable; one namespace owner; collisions refused by name. Keep the
internal `module:<name>.<tool>` identity.

### 3b — Fix HTTP dynamic tools

Register dynamic tools on the **current per-POST server** unconditionally, or key the
capture map by server instance and clear it when the server is discarded. Keep the stdio
single-registration behaviour.

### 3c — Name conformance

Publish a conforming spelling (`module.<name>.<tool>` / `module_<name>.<tool>`) or document
that `:` is deliberate. If changed, keep the colon form as a read-only alias for one
release.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | boot `appNamespace=rag`; map `query → rag.query` | `tools/list` shows `rag.query`; a call reaches the handler |
| A-2 | map to `provident.dispatch` | refused `foundation-tool` at admission |
| A-3 | second owner claims `rag` | `app-namespace-claimed`; first unchanged |
| A-4 | no namespace configured; map `rag.query` | `app-namespace-unset`; internal tool still works |
| A-5 | **HTTP** transport, three POSTs | the module tool is listed and callable on POST 2 and 3 (3b) |
| A-6 | stdio | unchanged; one registration; callable |
| A-7 | conforming spelling (3c) | new name listed; old name aliases for one release |

## Touch points

`src/main/mcp-server.ts` (dynamic arm + per-POST server map), `src/shared/module-contract.ts`
(`toolName`, public mapping), `src/main/modules/admission.ts` (namespace/name refusal),
`docs/guides/modules.md` (naming and HTTP behaviour). Add a live HTTP row that lists and
calls on the **second** POST.

## Risks / compatibility

The app namespace is a policy surface; keep it operator/boot owned and never
module-granted. 3b must not reintroduce double-registration on the long-lived stdio
server. 3c is a naming decision with an alias window.

## Size

3b small; 3a medium (admission/publication/gating); 3c a decision + alias.
