# FR-09 — Host commands: native menu, dialogs, and scoped main-process routes

**Status:** PARTIAL/ALTERNATIVE — dialogues landed; native menu items were declined in favour of the menus-pane item (UR-04 alternative, CH-185). · **Priority:** P1 · **Defects:** D-9
**Use case:** Astrographer has File → Import…, File → Import folder…, View → Settings,
and a Panes menu; the import flow uses `dialog.showOpenDialog` and hands the selected
paths to the main-process importer. The replica has none of it: the foundation has **no
native menu at all**, no dialogs, and a fixed preload bridge.

## Today (foundation)

- `Menu.setApplicationMenu(null)` (`src/main/main.ts`); the cost (ten lost accelerators)
  is stated beside the call. There is no application menu to add to.
- The pane "menus" module is a **provident-data menu pane**, not the native menu; its
  role set is a closed literal in main (11 admitted, 7 refused, others
  `role-unknown`).
- No dialogs exist under `src/`; there is no bridge member for one.
- The preload bridge is a fixed literal of 11 members (`src/main/preload.ts`); module
  admission refuses `window`, `ipcRenderer`, `contextBridge`, `ipcMain`, `webContents`
  textually (`src/main/modules/admission.ts`).

## Requested contract

Two narrowly-scoped host capabilities instead of a generic IPC surface. Both are
main-process acts the host performs on the module's behalf.

```ts
interface ModuleCommandDeclaration {
  readonly id: string
  readonly label: string
  /** Which host menu the item appears under; the host owns the menu bar. */
  readonly menu: 'File' | 'Edit' | 'View' | 'Window' | { readonly title: string; readonly order?: number }
  readonly order?: number
  readonly accelerator?: string
  /** The module tool invoked when the item is chosen. */
  readonly tool: string
}
// capabilities.commands?: readonly ModuleCommandDeclaration[]

interface ModuleDialogDeclaration {
  /** The dialog kinds the module may open; each is a host-owned prompt. */
  readonly kinds: readonly ('openFile' | 'openDirectory' | 'saveFile')[]
  /** Optional extensions the host may show; never a path. */
  readonly filters?: readonly { readonly name: string; readonly extensions: readonly string[] }[]
}
// capabilities.dialogs?: ModuleDialogDeclaration

// MainHalfCtx — additive
interface MainHalfDialogs {
  open(request: {
    kind: 'openFile' | 'openDirectory' | 'saveFile'
    title?: string
    multi?: boolean
    filters?: readonly { name: string; extensions: readonly string[] }[]
  }): Promise<{ readonly canceled: true } | { readonly canceled: false; readonly paths: readonly string[] }>
}
```

Semantics:

1. **Menu.** The host builds the application menu once from the foundation's own
   commands plus the active modules' declarations, in a deterministic order; choosing an
   item invokes the named module tool through the executor at the turn (FR-01's door) and
   contains the answer. A module cannot bind a role or replace a foundation accelerator.
2. **Dialogs.** The module names a kind, not a path; the host shows the dialog and
   returns the chosen absolute paths (or `canceled`). The host may refuse a kind the
   manifest did not declare. There is no save path composition by the module.
3. **No generic IPC.** The request does not add a preload member or a channel a module
   names. The two sanctioned acts above cover menu commands and file selection; anything
   else should go through FR-01 (request) or FR-02 (storage).
4. **Lifecycle.** Disabling a module removes its menu items; an open dialog belongs to
   the host and settles before deactivation. Menu state can be enabled/disabled by the
   host (a module tool may return a disabled hint).

## Security and gating

- Menu commands are code paths: the `module`+`code` two-gate applies at invocation, the
  same as the tool door. A menu item is not a grant.
- Dialogs are user-consented; the returned paths are data, and the module can only read
  them through its declared storage (FR-02) or pass them to its own tools.
- The host owns labels/accelerators and refuses duplicates/reserved accelerators
  (`command-duplicate`, `accelerator-reserved`).

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare File → "Import…" bound to a tool | the native menu shows it; choosing it invokes the tool once |
| A-2 | `code` disabled | the item is disabled/refused; the handler never runs |
| A-3 | two modules claim the same accelerator | second refused `accelerator-reserved`; boot continues |
| A-4 | declare `openFile`; call it | host dialog opens; cancel answers `{canceled:true}`; a pick answers paths |
| A-5 | call an undeclared dialog kind | `dialog-undeclared`; no host dialog |
| A-6 | disable the module | its menu items disappear; a later invocation is refused |
| A-7 | menu item answer throws | contained; the app continues |
| A-8 | module text names a host API | still refused `host-api-token` (no change) |

## Compatibility

Additive. The foundation's own menu bar (if restored) is the host's; module items are
appended. No preload/bridge member changes.

## Alternatives considered

- **A generic module IPC route.** Recreates the bridge surface the admission firewall
  exists to deny; rejected in favour of the two named acts.
- **A module-authored native menu via Electron APIs.** Impossible under the token scan,
  and would hand a module the host's menu authority.
- **A web-file-input for import.** No path access in the renderer; the main half needs
  paths for file IO. The dialog capability is the smallest lawful act.

## Open questions

1. Should the app menu be per-window or application-wide? The foundation has one window
   today; application-wide is simpler.
2. Do dialogs belong to `storage` (FR-02) rather than a new group? They are the user
   half of file access; grouping them with storage is defensible. Recommendation: one
   `files` group for both, or `storage` including dialogs.
3. Should a command be able to open a *window* or a *tab*? A tab is FR-06; a window is
   out of scope.

## Size / dependencies

Menu build from declarations + executor invoke; dialog wrapper; manifest parse + gating.
Depends on FR-01 (the invoke door) for menu commands; dialogs independent.
