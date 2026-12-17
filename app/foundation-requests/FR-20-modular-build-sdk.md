# FR-20 — the modular-build SDK: publish the manifest types and the build/gate/harness as the supported pattern

**Status:** CLOSED — `provident-electron@0.1.3` is `latest` (2026-12-14); it ships `types`/`exports`/`bin` (§1a) and P1/P2/P3.
`dist/{main,modules,renderer}` (`modules` = `menus`, `tiles`, `workspace`; no `demo`) and `files: ["dist","README.md",
"LICENSE"]` with `main: "dist/main/main.mjs"`. **It carries NO `types`, NO `exports`, NO `bin`** — so P0's declaration subpath
is still open (exact evidence below) and the consumer keeps its generated vendored copy; **the artifact side of Q1 is DONE
downstream** (the deployment now composes from `node_modules/provident-electron/dist`, with `--source-tree` kept for the
development path). Q2 **C**; Q3 **B** (applied; revisit once the package ships dependencies); Q4 **deferred**; Q5 **C**. ·
**Priority:** P1
**Use case:** every downstream that consumes this foundation currently re-implements the same five things (the module
artifact build, the composed runtime tree, the fresh-profile reset, the boot gate, the battery harness) and copies the
manifest types by hand. This repo is that downstream three times over — and the copies have already cost defects: a drifting
`modules/module-types.ts`, a sample `demo` module reaching a deployment, a missing runtime dependency
(`provident-storeroom`) that turned a suite into an >18-minute silent hang, and a `--no-build` deploy bypassing the artifact
guard.

**Plan + review on the consumer side:** `PLAN-modular-build.md` (the migration) and `PLAN-modular-build-review.md` (the
three-agent review: per-decision verdicts, named failure modes and their instrumentation, the file-level change analysis,
and eight acceptance rows). This request carries the P0 slice, with P1..P3 sketched so the foundation can land them in order.

---

## 1a. P0 — **the release landed, and the declarations are the ONE thing missing from it**

Measured from `provident-electron@0.1.1` itself:

| what the package carries | value |
| --- | --- |
| `main` | `dist/main/main.mjs` |
| `files` | `["dist", "README.md", "LICENSE"]` |
| `dist/` | `main/`, `modules/` (`menus`, `tiles`, `workspace`), `renderer/` |
| `types` | **absent** |
| `exports` | **absent** (so no `provident-electron/types` subpath is resolvable) |
| `bin` | **absent** (the module build / preflight are not callable from an app) |

So A2's "dependency-free `.d.ts`" and A1's "import instead of copy" remain blocked on exactly the two package fields; everything
else in the package is usable today. The consumer's vendored copy stays generated (its banner pins the source revision) and its
re-export seam makes the swap a one-line change: add `types` (and `exports` for the subpath), and `modules/module-types.ts`
imports instead of re-exporting the vendor.

## 1. P0 — **as answered: a generated vendored copy** (the published `.d.ts` is deferred with the package release)

Q1=B means this consumer keeps vendoring for now, so P0's *mechanism* changes while its *gate* does not: the copy becomes
**generated from the foundation's source** and a diff gate keeps it current (widened to every manifest member the hand copy
omitted), and the re-export seam makes the later package swap a one-line change. The published-`.d.ts` shape below stays as
the request's eventual form — it is what this consumer will import when the package lands.

**Today.** `package.json` has no `types`/`exports`/`files`; `dist/` ships no declarations; the source cannot be typechecked by
a consumer (`src/shared/module-contract.ts` imports `provident-ssr`'s `HandlerContext`, and a sibling file imports
`../../package.json`). So this repo carries a **structural copy** (`modules/module-types.ts`) that omits
`ModuleCapabilities.{groups,keys,zones,placeholders,constraints,app}`, `PaneDeclaration.{constraints,listeners}`,
`ModuleListenerDeclaration.policy` and `ModuleManifest.coeffects`, narrows two members, and renames the type
(`AppModuleManifest`).

**Requested shape.**

1. A new leaf `src/shared/module-manifest.ts` that re-exports the **manifest block only** — `ModuleManifest`,
   `ModuleCapabilities`, `PaneDeclaration`, `TabTemplateDeclaration`, `PaneConstraintDeclaration`,
   `ModuleListenerDeclaration`, `ModuleServiceDeclaration`, `ModuleStorageDeclaration`, `ModuleFamilyDeclaration`,
   `ModuleStyleDeclaration`, `ModuleSettingsDeclaration`, `ModuleDialogueDeclaration`, `ModulePublicToolDeclaration`,
   `ModuleAppDeclaration`, `ModuleLoadingDeclaration`, `ModuleGroupDeclaration`, `ZoneDeclaration`, `KeyDeclaration`,
   `ModuleRequires`, `ModuleDependency`, `ModuleCoeffects` — importing nothing but `types.js` / `module-broker.js` (both
   dependency-free; `types.ts`'s only import is `module-broker.js`).
2. `tsconfig.publish.json` (`declaration`, `emitDeclarationOnly`, `outDir dist/types`) run from the build, so the published
   names cannot drift: a unit test compares the published type-name census against `src/shared/types.ts`.
3. The subpath `provident-electron/types` (or a `provident-module-types` package) resolving to `dist/types/module-manifest.d.ts`.
4. The declaration must contain **no** `provident-ssr`, **no** `provident-storeroom`, **no** `package.json` — a consumer must
   be able to compile against it with an empty `node_modules`.

**And the build tool as callable code** (not just a CLI): export `buildModules({src, out, workingDir, exclude,
requireCompilableHalves})` from `scripts/build-modules.mjs` (CLI kept behind the `import.meta.url === argv[1]` guard), emit it
into `dist/` (today `scripts/` is not emitted) and expose it as `provident-electron/build` or a `provident-build-modules` bin.
Adopt the consumer's **half-compile guard** and an explicit `absWorkingDir` — the foundation's build has neither.

**Acceptance (falsifiable).**

- **A1** zero copies: this repo deletes `modules/module-types.ts`; **and** deleting `panes` from the published `.d.ts` makes
  its `npm run typecheck` fail (the negative mutation test — a three-name re-export file must not satisfy the gate).
- **A2** dependency-free: the `.d.ts` has no `provident-ssr`/`provident-storeroom`/`package.json`, and a fixture importing it
  compiles in a temp dir with an empty `node_modules`.
- **A3** the swap changes the producer, not the product: this repo's `dist/modules/*.json` stay **byte-identical** (sha256
  after key normalization).
- **A4** the published names cannot drift: a foundation unit test compares `dist/types` type names against
  `src/shared/types.ts`.

---

## 2. P1 — the composed runtime tree becomes the foundation's own layout (next)

`scripts/compose-runtime.mjs`: `rm runtime/` → copy `dist/*` verbatim → write `runtime/assembly.json`
`{distDigest, modules:{name:version:sha8}}` → measure the verdict against `runtime/modules` (no `demo`; `menus`+`workspace`
present). `package.json`: `main` → the composed path, `clean` → both trees, `build` appends the compose step; a committed
root `app.modules.json`. Fix the two hard-coded paths (`build-foundation.mjs`'s verdict, `electron-spawn.mjs`'s `mainCjs`) and
**assert the depth** `new URL('../../', …runtime/main/main.mjs)` = package root — today a wrong depth makes the census
**silently** fall back to `dist/modules` (`seed.ts:86-87`, one stderr line, no test).

**The measurement that matters (P1's gate):** the boot prints one machine-readable line
`[provident-census] root=… dir=… descriptor=… modules=n digest=…`, and the compose step diffs it against what it just wrote.

---

## 3. P2 — the gates ship (then)

`preflight` (static bare-import resolution **one anchor: the deployment**, `electron` skipped, **no warning arm** — a warning
arm would have made the >18-minute RCA green, because `provident-storeroom` is always resolvable from the foundation's install;
plus a 15 s live boot that fails on a load error or an early exit), and `reset` with a containment guard mirroring the census
path check (the consumer's `reset.mjs` will `rm -rf` any path it is handed). Red-first unit tests for both halves.

---

## 4. P3 — the battery harness ships as primitives (last)

The consumer's `lib.mjs` exports paths, `sdkImport`, `electronBinary`, `guardChild`, `ensureProfileGrant`, `spawnApp` — and
**none** of `createAppBattery`/`dispatch`/`waitFor`/`cdp`; every battery hand-rolls `waitFor`, `cdp()` exists three times, and
`guardChild` is used by 3 of the 7 batteries. The foundation already owns a heavier harness (`electron-spawn.mjs`,
`electron-ui.mjs`, `electron-divergence.mjs`, `battery-host.mjs`) — so this asks for **one** skeleton, not a second: each
scenario declares `{transport, dom, guard}`, and the harness **fails** (never skips) when a declared capability is absent.

---

## 5. Questions the consumer cannot answer from the code (they decide the shapes above)

1. **Is the foundation consumable as a package at all** (`file:`/registry, subpaths, bins)? `package.json` has no
   `exports`/`types`/`files`, and the documented downstream shapes are "fork this repo" and "copy the whole `dist/`".
2. **Which host does the shared harness boot** — the in-process `battery-host.mjs` arm, or the real Electron app with CDP that
   all seven consumer batteries spawn? One skeleton needs one canonical measurement.
3. **Runtime dependency provenance** in a composed deployment: the app's `node_modules`, a materialized
   `runtime/node_modules`, or the current symlink to the foundation's install? (This also decides whether a warning arm can
   exist in P2 — the consumer's answer is "no".)
4. **May the foundation ship a root-level `app.modules.json`** without changing the contract that the descriptor is *the
   app's*, at *the app's* root — and is `main/`-at-depth-2 a contract or an incident?
5. **The operator grant**: once the harness is shared, who owns the default? The consumer's tooling currently writes
   `['read','dispatch','graph','data','module','code']` into a fresh profile, which hands every generated app an agent with
   `graph`+`code` — in tension with the invariant that agents cannot reach the operator graph. The consumer's answer: the
   grant is app config, the default is the minimum.

**Consumer-side state until then:** seven batteries green on `0d8c7b0`-era foundation (`main 328`, event 15, panes 4,
display 5, durable 9, live UI 35, gnosis 34), the local types copy still in place, and the plan's P0 gate pending the answers
above.
