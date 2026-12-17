# UR-04 — Native menu commands bound to module tools (the missing menu half of FR-09)

**Status:** DRAFT · **Priority:** P1 · **Unblocks:** FR-09 (menu half) · **Closes:** D-9 (menu)
**Evidence:** `../../DEFECTS.md` D-9; the replica has no File/Import or View/Settings menu.

## Why

The foundation has **no native application menu at all** (`Menu.setApplicationMenu(null)`);
the pane “menus” module is provident data, not the application menu. The dialogue door
landed (C-23), so a module can pick a file, but there is no host menu item to open it.
Astrographer's File → Import…, Import folder…, View → Settings and Panes menu cannot be
expressed.

## Requested change

A declared command set the **host** compiles into the native menu:

```ts
interface ModuleCommandDeclaration {
  readonly id: string
  readonly label: string
  readonly menu: 'File' | 'Edit' | 'View' | 'Window' | { readonly title: string; readonly order?: number }
  readonly order?: number
  readonly accelerator?: string
  readonly tool: string          // the module's OWN declared tool
}
// capabilities.commands?: readonly ModuleCommandDeclaration[]
```

Semantics:

1. The host builds the application menu once from the foundation's own items plus the
   active modules' commands, in deterministic order; choosing an item invokes the named
   tool through the executor's door (same two-gate as MCP), with the answer contained.
2. A module may not bind a reserved role/accelerator or replace a foundation item
   (`command-duplicate`, `accelerator-reserved`); it may not add a “Security” item that
   grants groups.
3. Disabling the module removes its items; an open dialogue belongs to the host and
   settles before deactivation.
4. The existing pane menu module is unchanged; this is the native menu, not a provident
   node.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare File → “Import…” bound to a tool | the native menu shows it; choosing it invokes the tool once |
| A-2 | `code` disabled | the item is disabled/refused; the handler never runs |
| A-3 | two modules claim one accelerator | second refused `accelerator-reserved`; boot continues |
| A-4 | reserve a foundation role/accelerator | `command-reserved`; boot continues |
| A-5 | disable the module | its items disappear; a later invocation is refused |
| A-6 | menu tool throws | contained; the app continues |
| A-7 | a module text names a host API | still refused `host-api-token` (unchanged) |

## Touch points

`src/main/main.ts` (`Menu.setApplicationMenu(null)` and the menu build),
`ModuleCapabilities` (`commands`), `src/main/modules/admission.ts` (labels/accelerators),
`src/main/modules/activation.ts` (register the tool binding), `docs/guides/modules.md`.
The dialogue door (C-23) is already the file-picker half; no new dialog work is requested.

## Risks / compatibility

The menu is application-wide today. A command is code: keep the `module`+`code` gate at
invocation. Do not let a command grant a group or change the security surface.

## Size

Small: a menu builder over declared commands + admission + one live row.
