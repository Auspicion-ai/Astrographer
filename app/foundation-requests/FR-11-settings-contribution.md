# FR-11 — Settings and security contribution surface

**Status:** LANDED — `capabilities.settings`. · **Priority:** P2 · **Defects:** D-11, D-12 (roster half)
**Use case:** Astrographer's settings pane has enabled panes, a default document, top-K,
the editing-mode toggle and RAG store management; its security pane has the token, group
grants and the journal cap. A module can only contribute a **group toggle**, and only one
composed at boot.

## Today (foundation)

- A module may declare a tool group (`capabilities.groups`), and the operator roster
  paints one toggle for it (`src/renderer/secure-panels.ts`). The roster is composed in
  the constructor, so a group declared by a post-boot `module.install` has no toggle
  until restart.
- There is no settings-row/control capability. The security pane's own controls are
  foundation-authored nodes whose bodies name the host API (a module may not author
  them).
- Grants are manual-UI only and never an MCP tool (`main.ts`, README); a module cannot
  grant itself a group.

## Requested contract

Two contributions, both read/written through the module's own tools (FR-01), never by
direct host-API access.

```ts
interface ModuleSettingDeclaration {
  readonly id: string
  readonly label: string
  readonly type: 'boolean' | 'string' | 'number' | 'select' | 'action'
  readonly default: unknown
  readonly options?: readonly { readonly value: string; readonly label: string }[]
  readonly min?: number
  readonly max?: number
  /** The module tool that reads/writes the value: get(args) / set(value). */
  readonly tool: string
  /** Where it appears; 'operator' is the settings surface only. */
  readonly scope?: 'app' | 'operator'
}
// capabilities.settings?: readonly ModuleSettingDeclaration[]
```

Semantics:

1. The host paints one row per declaration in the settings surface, in declaration order,
   using the foundation's existing settings styling. Values are read once when the pane
   opens (one tool call) and written on change (one tool call); a refusal is shown, not
   swallowed.
2. Values are persisted by the **module** (FR-02) or in a host-held per-module settings
   row; the contract does not make the settings surface a second store. Defaults come
   from the declaration.
3. The roster recomposes after a post-boot install/disable (the FR-12 fidelity fix), so a
   new group's toggle appears without a restart.
4. A settings row **cannot** change a grant. Security controls (token, exclusion, group
   grants, journal cap) remain the foundation's operator-only surface; a module may not
   declare a control that writes them.
5. Disabling a module removes its rows; the values remain in its storage.

## Security and gating

- Settings are code paths: the `module`+`code` two-gate applies to the get/set calls.
- No self-grant: a module setting cannot add a tool group, and the host refuses a
  declaration that names a security control id (`setting-reserved`).
- The host owns labels/types and validates the value before calling the module; the
  module's set answer is the receipt.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare a boolean; open settings | the row paints with the default; toggling invokes the module tool once |
| A-2 | restart | the module's persisted value is read back into the row |
| A-3 | set returns a refusal | the row reverts and shows the refusal message |
| A-4 | declare a row with a reserved security id | `setting-reserved`; boot continues |
| A-5 | disable the module | its rows disappear; values remain |
| A-6 | post-boot install a module with a group | its toggle appears without restart (roster recompose) |
| A-7 | a settings row attempts to enable a group | impossible by construction; a forged tool call is refused by the gate |

## Compatibility

Additive. The foundation's security surface is untouched; module rows are appended to the
settings surface, not the security pane.

## Alternatives considered

- **A module-authored settings pane in a zone.** The replica could put settings in a
  normal pane, but the operator settings surface is shell chrome (modal) and a module
  cannot reach it; a zone pane is not a settings surface.
- **A generic "settings" tool the host reads/writes.** Puts values in a foundation store
  the module cannot reach (FR-02/03); the module-owned value is the simpler contract.
- **Let modules contribute arbitrary controls.** That is UI authoring in a foundation
  surface with a different security posture; the typed row set is the minimum.

## Open questions

1. Should the host store the value or the module? Module-owned keeps one authority; a
   host row helps an operator see it without the module. Recommendation: module-owned,
   with a read-only census row.
2. Is `action` a button that invokes a tool with no value? Yes (e.g. "Rebuild index").
3. Do app-scope rows appear outside the modal (a toolbar)? Out of scope for phase 1.

## Size / dependencies

Settings declarations + surface painter + tool call plumbing + roster recompose. Depends
on FR-01 (tool calls) and FR-02 (persistence); FR-12 for the roster half.
