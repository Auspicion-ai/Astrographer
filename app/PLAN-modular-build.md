# Plan — moving the demo's build modularization into the main project (the pattern moving forward)

**Status:** REVIEWED (see `PLAN-modular-build-review.md`; accepted with changes) · **Date:** 2026-12-12 · **Author:** Architect
(this session)
**Reference implementation:** this repo (`Provident-Demo`) — the replica that proved the module framework end to end.
**Target:** the main project (`../Provident-Electron`, the foundation/host).

---

## 1. What "the demo build modularization" actually is

Everything below was built and measured here; none of it is speculative. The list is the migration inventory.

| piece | where it lives here | what it does | who should own it in the main project |
| --- | --- | --- | --- |
| **Module artifact build** | `scripts/build-modules.mjs` (mirrors `src/modules/<name>/index.ts` → `dist/modules/<name>.json`) | TS source → one JSON manifest per module (halves as function strings), the artifact the census seeds | **the foundation** — it already owns `scripts/build-modules.mjs`; the downstream copy must become a thin invocation of a shared tool |
| **Module contract types** | `modules/module-types.ts` (a STRUCTURAL COPY of the manifest types) | compiles the app's modules with the host's shape | **the foundation** — export the manifest types (`provident-module-types` or a `types` entry) so downstreams stop copying (the copy is a drift risk; it has already needed template `constraint`/`listener` updates) |
| **Deploy** | `scripts/deploy.mjs` | build foundation (`build:foundation`, sample excluded) → copy `dist` to `runtime/` → add app modules → enforce the artifact verdict (no `demo`, `menus` present) | **the foundation** (a `provident-app deploy` step), with the artifact verdict kept as a gate |
| **Runtime layout** | `runtime/{main,modules,renderer}` + `app.modules.json` (`schema: app-modules/1`, `modulesDir`, `disable`, `update: on-change`) + a separate profile dir | the boot's one source of truth: a runtime tree, a census file, a profile | **the foundation** — make this the CANONICAL layout of its own dev boot too (it already reads `app.modules.json`, so the delta is that the foundation's `npm run build` produces this layout in one step) |
| **Fresh-profile reset** | `scripts/reset.mjs` | wipe/recreate the profile so a battery starts clean | **the foundation** (an app-host flag or CLI), because "fresh profile per run" is the reason the batteries are deterministic |
| **Boot gate (preflight)** | `scripts/preflight.mjs` | static: every bare import in the deployed main bundle resolves (deployment or foundation `node_modules`); live: the app boots 15 s and prints no load failure | **the foundation** — it is the gate for ANY deployment, not a downstream nicety (the >18-minute suite RCA is the evidence) |
| **Battery harness** | `scripts/lib.mjs` + the **seven** `verify*.mjs` scenarios | boot over stdio/HTTP, drive only the public MCP surface, MCP+CDP for DOM geometry, `guardChild` shutdown | **the foundation ships the harness primitives** (`createAppBattery`, `dispatch`, `waitFor`, `cdp`) and each app supplies its scenario files. The demo's eight batteries are the reference scenarios |
| **Profile instruments** | `scripts/probe-open-slice.mjs`, `profile-*.mjs` | per-phase timing of an open/click (the perf work) | optional SDK extras; the FOUNDATION should own the instrument, apps the thresholds |
| **Trackers / gates** | `FOUNDATION-UPDATE.md`, `DEFECTS.md`, `FEATURE-MATRIX.md`, `foundation-requests/`, `engine-requests/`, `RCA-*.md` | the process that kept the port honest | the main project adopts the ROLES (the demo's files stay as the reference example) |

**Invariants that must not move** (they are the reason the pattern works): the shell owns window/menu/preload/MCP server; modules own pane/stage content and tools; `provident-ssr` bytes are never patched by a consumer; agents cannot reach the operator graph; every value an agent reads has a surface or a written ruling.

---

## 2. The pattern, stated once (what "modular build" means from now on)

> **One module set, one artifact build, one runtime tree, one gate chain.**
>
> 1. A module is a directory of TS with a default-exported manifest (`name`, `version`, `capabilities`, `entry`, `client`).
>    The manifest types come from the foundation (never a copy).
> 2. `build` produces `dist/modules/<name>.json` — one artifact per module, sample excluded from a foundation set.
> 3. `deploy` composes `runtime/` = the foundation's `dist` + the app's artifacts, and refuses a set that carries a sample
>    module or lacks the operator surface.
> 4. `preflight` proves the composed tree BOOTS (static import resolution + a short live boot) **before** any scenario runs.
> 5. `verify` = a battery that drives only the public MCP surface (+ CDP for DOM geometry), on a FRESH profile, one app
>    instance at a time, every instance shut down.
> 6. A module's values reach the agent through its tools and the operator through its authored nodes; the two are pinned by
>    an equivalence table in the app's own docs.

---

## 3. Migration phases (each a unit with its own gate)

### P0 — extract the contract (foundation) — **RE-SCOPED by the review**

The review found the copy is **not replaceable today** (no `.d.ts`, no `exports`/`types`/`files`, source blocked by
`provident-ssr` + `package.json` imports) and that the published unit is the **manifest block alone** (its only import is the
dependency-free `module-broker.js`). P0 therefore publishes a **generated** `dist/types/module-manifest.d.ts` (+`types.d.ts`,
`module-broker.d.ts`) behind a `provident-electron/types` subpath, and the build tool as **callable code in `dist`**; this repo
then deletes `modules/module-types.ts` and reduces its build script to one call. The gate is A1..A4 in the review (negative
mutation test, dependency-free `.d.ts`, byte-identical artifacts, census pin) — not "the file is absent".
- Publish the manifest types (replace this repo's `modules/module-types.ts` copy with an import; the copy's drift is the
  proof that this matters).
- Publish the shared module-build tool (the foundation's `scripts/build-modules.mjs` becomes callable from an app tree; the
  app's copy becomes a thin wrapper or disappears).
- **Gate:** this repo builds against the published types with ZERO local copies, and the full battery set is green.

### P1 — the runtime layout becomes the foundation's own (foundation)
- `npm run build` in the foundation emits/refreshes a `runtime/` tree (main, modules, renderer) beside `dist/`, or a single
  `dist/` that the deploy step copies verbatim — one decision, recorded.
- `app.modules.json` is the documented census contract (already is: `modulesDir`, `disable`, `update`).
- **Gate:** the foundation boots from the composed tree with its own `menus`/`workspace` modules and no sample; the demo's
  `deploy.mjs` becomes a call into the shared step, keeping its artifact verdict.

### P2 — the gate chain ships (foundation)
- `preflight` as a first-class command (static import gate + live boot), runnable by any app.
- `reset` (fresh profile) as a first-class flag/command.
- **Gate:** a deliberately broken deployment (a bare import removed from `node_modules`, a stale sample module) fails the
  gate in SECONDS with the reason named — the RCA's failure mode becomes impossible.

### P3 — the battery harness ships (foundation)
- Extract this repo's `lib.mjs` + the battery skeleton (stdio and HTTP transports, `waitFor`, `dispatch`, CDP helper,
  `guardChild`, fresh-profile per run, sequential execution) into the SDK; apps keep only scenario files.
- **Gate:** this repo's eight batteries run unchanged except for their imports, and keep their counts (main 328, event 15,
  panes 4, display 5, durable 9, live UI 35, gnosis 34).

### P4 — the demo becomes the conformance fixture (this repo)
- This repo DROPS its bespoke scripts (build/deploy/reset/preflight) in favour of the shared commands; keeps its scenarios,
  its trackers and its `foundation-requests/`/`engine-requests/` channels.
- Its role from then on: the reference app + the conformance suite that proves a foundation release is consumable.
- **Gate:** a foundation release candidate is accepted only if this repo's batteries are green against it (that is already
  the de facto rule; P4 makes it explicit).

### P5 — the new-app path (foundation docs + template)
- A `create` path: the minimal app tree (one module, one pane, one tool, one battery), generated with the published types,
  the shared build, the composed runtime, the gate chain.
- **Gate:** a generated app boots and passes its own battery with no reference to this repo.

---

## 4. Decisions needed before P1/P2 code — **plus four the review found missing**

| M# | decision |
| --- | --- |
| M1 | deployment dependency provenance: symlink to the foundation's install (`deploy.mjs:79-82`) vs a materialized `runtime/node_modules` vs bundling the one external |
| M2 | who seeds the operator grant (the demo's tooling writes six groups, incl. `graph` + `code`, into a fresh profile — a shared default would hand that to every generated app) |
| M3 | which harness wins and which host it boots (the foundation already owns a heavier one) |
| M4 | the consumption vehicle: fork, copy `dist/`, a package dependency, or the external-app-root shape §1 assumes |

1. **Composition shape:** does the foundation's `build` emit `dist/` only (and `deploy` composes `runtime/`), or does it emit
   the runtime tree directly? (This repo's answer: `dist` is the artifact set, `runtime` is the composed deployment. Keeping
   them distinct is why a broken compose is visible.)
2. **The profile's home:** a flag (`--provident-user-data=…`) per app, or a project default the tooling owns? The batteries
   need "fresh profile per run" to be one command, not a convention.
3. **Sample modules — RE-FRAMED (review): not a question of where they live** (the build already excludes `demo` and requires
   `menus`+`workspace` by name), but **whether the foundation artifact set is a MINIMUM (an app may drop `workspace`) or a
   REQUIREMENT (`D-474`)**. Today it is a hard build failure; relaxing it is a decision.
4. **The types' distribution:** a published package vs a path export. (A copy is not acceptable; the drift is observed.)
5. **The gate's strictness:** does `preflight` fail a deployment whose main bundle imports a package that is not in the
   app's `package.json` (this repo's storeroom incident) — i.e. is the static gate a hard fail or a warning? (Proposal: hard
   fail for bare imports, warning for the foundation's own deps resolved from its tree.)

These are contract decisions: per `AGENTS.md` item 8 they go through the three-agent proposal review (validity → critique →
change-analysis) and land as a review record before any code.

---

## 5. Risks and their mitigations

| risk | mitigation |
| --- | --- |
| The shared tooling ossifies the FOUNDATION's own dev loop (it boots `dist/modules`, apps boot `runtime/modules`) | P1 makes one layout canonical for both; the foundation's own dev boot uses it, so the tools are exercised by the host itself |
| The SDK's harness drifts from how apps actually drive the app (MCP-only vs MCP+CDP) | P3's gate is that this repo's batteries run unchanged — the hardest consumer is the acceptance test |
| A "pattern" that hides the shell boundary (apps start hand-writing DOM) | Keep the invariant in the generated app's docs AND in the harness (a scenario that asserts a UI value is invisible outside the graph stays in the template) |
| Downstreams keep copying types after publication | P0's gate: zero local copies in this repo; the generated app (P5) imports them too |
| Deployment gaps recur (the storeroom class) | P2's gate: a deliberately broken deployment must fail in seconds, and the RCA's rules are the spec for `preflight` |

---

## 6. What stays here (and why that is the point)

- This repo keeps: the scenarios (eight batteries), the trackers, the two request channels (`foundation-requests/`,
  `engine-requests/`), the RCA records, and the role of **the consumer that proves a release is usable**.
- It stops owning: the build, the deploy, the reset, the preflight, the harness primitives — the five pieces whose forks are
  the most expensive to keep in step (three of them have already produced a defect here: the demo-module slip, the
  storeroom deployment gap, the `--no-build` guard bypass).
