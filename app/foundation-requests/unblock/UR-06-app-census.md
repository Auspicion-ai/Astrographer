# UR-06 — App census descriptor + seed update (the rest of FR-13)

**Status:** DRAFT · **Priority:** P2 · **Unblocks:** FR-13 · **Closes:** D-16, D-20 (residual)
**Evidence:** `../../DEFECTS.md` D-16; the foundation's `build:foundation` solved the
artifact set, but the seed still skips a changed module by name.

## Why

The production build (`build:foundation`, D-439) excludes the sample, and a fresh profile
seeds `menus` + the app's modules. Two things are still missing for an app deployment:

1. A changed app module (same name, new version/content) is **not re-seeded**; the replica
   needs `npm run reset` or a version bump. `seedModuleCensus` skips a name that stands.
2. An app cannot declare its own module set/dir: it must copy the foundation's
   `dist/modules` and add manifests there. The first set's FR-13 asked for a descriptor;
   only the artifact exclusion landed.

## Requested change

An app-owned deployment descriptor, read at boot:

```json
// app.modules.json — relative to the app root
{
  "schema": "app-modules/1",
  "modulesDir": "./modules",
  "disable": ["demo", "menus"],   // shipped names this app does not ship
  "update": "on-change"          // never | on-change
}
```

Semantics:

1. `modulesDir` is the app's module directory; the boot reads it instead of
   `<app>/dist/modules` (default unchanged when absent).
2. `disable` marks the named shipped rows disabled **on a fresh profile only**; an
   operator's later re-enable is left alone on subsequent boots.
3. `update:'on-change'` re-seeds a standing artifact only when its version or source hash
   differs; an operator-disabled row is never re-seeded over. `never` keeps today's skip.
4. A malformed descriptor is named and the boot continues with the default; a path outside
   the app root is refused.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | fresh profile + `disable:['demo','menus']` | `module.list` shows neither; their panes/pages are absent |
| A-2 | operator re-enables `demo`; restart | it stays enabled (the seed does not re-disable) |
| A-3 | bump an app module's version, `on-change` | the row updates without a profile reset |
| A-4 | `update:'never'` | the standing row is skipped (today's behaviour) |
| A-5 | operator disabled an app module | a changed artifact is not re-seeded over it |
| A-6 | no descriptor | current behaviour byte-identical (the replica's deployment works) |
| A-7 | `modulesDir` outside the app root | `app-modules-path-refused`; boot continues |

## Touch points

`src/main/main.ts` (the seeding block and the module directory), `src/main/modules/seed.ts`
(`seedModuleCensus`, the skip/update policy), the app build scripts
(`scripts/build-modules.mjs`, the new descriptor), `docs/guides/forking.md` §1.2.

## Risks / compatibility

Default absent = today. `disable` must never delete an operator row; `on-change` must
compare the artifact, not the working tree. The descriptor is deployment config, never a
module capability.

## Size

Medium: descriptor read + seeding policy + disable-on-fresh-boot + rows.
