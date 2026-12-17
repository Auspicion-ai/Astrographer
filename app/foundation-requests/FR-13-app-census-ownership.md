# FR-13 — App census ownership: shipped modules and seed updates

**Status:** LANDED — `app.modules.json` with `modulesDir`/`disable`/`on-change` (UR-06, CH-184); the artifact set excludes the sample. · **Priority:** P2 · **Defects:** D-16, D-20
**Use case:** An app built on the foundation should not ship the foundation's demo next
to its own UI, and a changed app module should be seeded when it changes. The replica
copies the foundation's `dist/modules` and adds its own, so `demo` and `menus` are always
present; editing a module needs `npm run reset` because seeding is idempotent by name.

## Today (foundation)

- `npm run build` emits `dist/modules/*.json`; the boot seeds each artifact as one census
  row, **skipping a name that already stands** (`src/main/modules/seed.ts`,
  `seedModuleCensus`).
- The module directory is `new URL('../modules', import.meta.url)` — relative to the
  built main bundle (`src/main/main.ts`), so an app must place its manifests inside the
  foundation's deployment or copy the deployment.
- There is no app-level way to disable/replace the shipped `demo`/`menus` modules; only
  the operator's per-module disable action.
- An updated artifact with the same name is not re-seeded; a version bump or profile
  reset is the workaround.

## Requested contract

An app-owned census descriptor plus a module directory the boot reads.

```json
// app.modules.json — the app's deployment descriptor
{
  "schema": "app-modules/1",
  "modulesDir": "./modules",          // relative to the app root
  "disable": ["demo", "menus"],       // shipped module names the app does not ship
  "update": "on-change"               // seed semantics: never | on-change
}
```

Semantics:

1. The boot resolves the app's deployment root (the app's `package.json` main, or an
   explicit `--app-modules=<dir>`) and reads `app.modules.json`; without one, today's
   behaviour is unchanged.
2. `disable` marks the named shipped rows disabled **in the app's fresh profile** (and
   leaves an operator's later re-enable alone on subsequent boots). A disabled module is
   not activated and its panes/pages are withdrawn.
3. `update: 'on-change'` seeds an artifact whose name stands only when its version or
   source hash differs; an operator-disabled row is never re-seeded over. `never` keeps
   today's skip-by-name.
4. The app's modules and the foundation's shipped modules are one census (the executor
   already takes one table delivery); the descriptor only decides what seeds and what is
   disabled.
5. An app that omits `modulesDir` uses the current `dist/modules` route, so the replica's
   deployment keeps working.

## Security and gating

The descriptor is deployment configuration, not a module capability: a module cannot
disable another module or itself. The operator's census remains authoritative after
first boot; `disable` seeds a fresh profile only.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | boot a fresh profile with `disable:['demo','menus']` | `module.list` shows neither; their panes/pages are absent |
| A-2 | operator re-enables `demo` | it activates; the next boot leaves it enabled (seed does not re-disable) |
| A-3 | change an app module's version, `update:'on-change'` | the row updates without a profile reset |
| A-4 | `update:'never'` | the standing row is skipped (today's behaviour) |
| A-5 | operator disabled an app module | a changed artifact is not re-seeded over it |
| A-6 | no descriptor | current behaviour byte-identical (the replica boots) |
| A-7 | `modulesDir` outside the deployment | the boot reads it; the app's tree is untouched |

## Compatibility

Opt-in descriptor; default unchanged. An app that relies on `dist/modules` needs no edit.
The descriptor answers the deployment question the replica solved by copying `dist/`.

## Alternatives considered

- **A profile pre-seed that writes the module rows directly.** The module store is a
  settings-surface record; hand-writing its bytes couples the app to a private format.
  The descriptor is the declarative form of the same act.
- **A foundation build flag.** Ties the app's module set to a rebuild; the descriptor can
  change per deployment.
- **Disable demo/menus in source.** Not available to a consumer; would be a foundation
  edit.

## Open questions

1. Should `disable` be permanent or first-boot-only? First-boot-only respects the
   operator; an app that must never ship the demo can also omit the artifact.
2. Does `modulesDir` need to be inside the app root? Yes for path containment; the boot
   refuses an escaping directory.
3. Should the descriptor also declare the app namespace (FR-10a)? It is the natural
   place; keep the two requests separate until decided.

## Size / dependencies

Descriptor read + seeding policy + disable-on-first-boot. Independent; complements FR-05
(stage ownership) and FR-10a (app namespace).
