# Review record — `PLAN-modular-build.md` (three-agent gate: validity → critique → change-analysis)

**Date:** 2026-12-12 · **Plan under review:** `PLAN-modular-build.md` · **Reviewers:** three sequential read-only passes
against both trees (`Provident-Demo` consumer, `Provident-Electron` foundation) · **Outcome:** plan ACCEPTED WITH CHANGES;
P0 re-scoped; five blocking questions to the foundation and two plan errors corrected.

---

## 1. Validity — per decision in plan §4

| # | decision | verdict | evidence / correction |
| --- | --- | --- | --- |
| D1 | `dist` artifact set vs composed `runtime` tree | **VALID** | The fork is load-bearing: `build-foundation.mjs:24-36` measures `dist/modules` **and** `deploy.mjs:63-77` re-measures the deployed set — collapse them and the compose step loses its only observable. Three caveats the plan must name: (i) a descriptor whose `modulesDir` is absent answers `[]` (`seed.ts:209-211`, "missing is lawful") → **no menus, no error**; (ii) `clean` removes only `dist` (`package.json:9`) → a stale `runtime/` survives a rebuild; (iii) `electron-spawn.mjs:75` pins `mainCjs = dist/main/main.mjs`, so a second "canonical" path persists into the foundation's live legs. |
| D2 | the profile's home | **VALID, incomplete** | The seed is forward-only by name (`seed.ts:162-180`) — a not-fresh profile silently keeps old module rows. §4 omitted the mechanism the foundation already ships: **`--user-data-dir`** (`electron-spawn.mjs:362`) beside the app seam `--provident-user-data=` (`main.ts:258`). No default was proposed; the decision also fixes **who recreates** the profile (`reset.mjs:9`) — the directory must already exist (`forking.md:182`). |
| D3 | sample modules | **NOT-A-DECISION as written** | Already answered by code: `build-modules.mjs:28` (`demo` excluded), `build-foundation.mjs:31-36` (`menus`+`workspace` required by name), `app.modules.json:4-6` (`disable:["workspace"]`, fresh-only per `seed.ts:189-203`). The open fork is different: **is the foundation set a MINIMUM (an app may drop `workspace`) or a REQUIREMENT (D-474)?** Today it is a hard build failure; relaxing it is a decision. |
| D4 | the types' distribution | **VALID; one arm foreclosed, unit mis-stated** | A "path export" means typechecking the foundation's **source**, which `modules/module-types.ts:5-6` explicitly refuses and which is mechanically blocked (`module-contract.ts:14` imports `provident-ssr`'s `HandlerContext`, absent here; `:33` imports `../../package.json`, and the demo's tsconfig has no `resolveJsonModule`). The publishable unit is **not** the contract: `types.ts:10` is its only import (`module-broker.js`, which imports nothing) — so the **manifest block alone** emits a dependency-free `.d.ts`. |
| D5 | the gate's strictness | **WRONG-DEFAULT** | The proposed warning arm ("foundation deps resolved from its tree") **would have made the >18-minute RCA green**: `provident-storeroom` is a foundation dependency (`package.json:31`), always resolvable from its install — the exact shape `RCA-suite-overtime.md:21-22` says was missing from the deployment. The second anchor exists only because `deploy.mjs:82` symlinks the foundation's `node_modules`. Correct default: **one anchor (the deployment), `electron` skipped, no warning arm.** |

### Decisions §4 does not name (M-series — the migration needs them)

| # | decision | why it cannot be skipped |
| --- | --- | --- |
| **M1** | **deployment dependency provenance** — symlink to the foundation install (`deploy.mjs:79-82`) vs materialized `runtime/node_modules` vs bundling the one external (`--external:provident-storeroom`) | this *is* D5's content; decided separately, the two can contradict |
| **M2** | **who seeds the operator grant** — `lib.mjs:69-75` writes `provident-security.json` with `['read','dispatch','graph','data','module','code']` | a shared default would hand every generated app (P5) an agent with `graph` + `code`, pressuring the invariant "agents cannot reach the operator graph". Minimum-grant default + app config is a decision |
| **M3** | **which harness wins, and which host it boots** — the foundation already owns `electron-spawn.mjs` (479 lines, `makeFreshProfile`, `ChildProcessTransport`, a corrupted-shim pre-flight), `electron-ui.mjs` (1604), `electron-divergence.mjs` (1048), `battery-host.mjs` + `tests/e2e-battery.test.mjs` | P3 proposes shipping the demo's *weaker, uncodified* harness into that repo |
| **M4** | **the consumption vehicle** — "fork and replace the demo" (`forking.md:1-9`) vs "copy the whole `dist/`" (`forking.md:164-169`) vs a package dependency vs the external-app-root shape §1 already assumes | it decides D4's vehicle, P0's "shared build tool", and P2's command surface |

---

## 2. Critique — claims tested

**(a) "the foundation already reads `app.modules.json`, so the delta is small."** TRUE for `loader.ts` (zero lines,
`:26-31`) and `seed.ts` (`appCensusFrom` resolves `modulesDir` **inside the app root**, `:107-111` — a committed descriptor
makes the composed tree canonical). FALSE for the migration: what changes is `main.ts:811` `appRoot = new URL('../../',
import.meta.url)` — the composed tree **must keep `main/` exactly two levels below the package root** or the descriptor is
not found and the census **silently** falls back to `dist/modules` (`seed.ts:86-87`, one stderr line at `main.ts:814`; **no
test asserts the depth**) — plus `package.json:7` (`main`), `:9` (`clean`), the verdict path
(`build-foundation.mjs:24`), `electron-spawn.mjs:75`, and the §5 premise that the foundation's own dev boot uses the
composed tree (**false today**: it boots `dist/` + `battery-host.mjs`).

**(b) "the harness primitives can be extracted so this repo's batteries run unchanged."** The primitives **do not exist**:
`lib.mjs` exports paths, `requireFromFoundation`, `sdkImport`, `electronBinary`, `guardChild`, `ensureProfileGrant`,
`spawnApp`; **none** of `createAppBattery`/`dispatch`/`waitFor`/`cdp`. `waitFor` is hand-rolled per file
(`verify.mjs:56-70`); `cdp()` is implemented three times. App-specific and must stay: `--app-namespace=rag` (`lib.mjs:88`),
the fixed ports (3799/3818/3819/9340/9350/9351 — "one instance at a time" is a port collision, not a rule), `/tmp/opencode`
profiles, tool names (`module:astrographer-app.*`), DOM ids (`search-store-0`), the gnosis bridge subprocess. And
`guardChild` is used by **3 of 7** batteries — rule 5's "every instance shut down" is not true of the repo today.

**(c) "zero local copies is a valid gate."** The copy is **not replaceable today**: `dist/` has no `.d.ts`, and
`package.json` has no `types`/`exports`/`files`; source is blocked as in D4. What the copy **omits** is large —
`ModuleCapabilities.{groups,keys,zones,placeholders,constraints,app}`, `PaneDeclaration.{constraints,listeners}`,
`ModuleListenerDeclaration.policy`, `ModuleManifest.coeffects` — plus narrowing and a name change (`AppModuleManifest` at
both entries). So P0 **widens** the authoring surface; and "zero copies" is satisfiable by a three-name re-export file — the
falsifiable form is a **negative** test (mutate the published `.d.ts` → the app's typecheck must fail).

**(d) ordering — hidden dependencies.** P2 cannot be gated inside the foundation (its second anchor is meaningless in the
foundation's tree; its real proof needs a downstream deployment, i.e. P1 **and** pre-P4). P0's "the app's copy becomes a thin
wrapper" is blocked on P1's layout **and** on `scripts/` not being emitted (`package.json:10` emits main/preload/standalone/
battery-host/renderer). P3 depends on P1 (batteries assert `runtime/main/main.mjs`) and P2 (the `preflight &&` chains). P5 is
an integration proof only.

**Worst three failure modes → cheapest instrumentation**

| failure mode | instrumentation |
| --- | --- |
| **the composed tree is not the tree that boots** (main at the wrong depth → silent fallback; stale `runtime/` after `clean`) | the boot always prints one machine-readable line `[provident-census] root=… dir=… descriptor=… modules=n digest=…`; preflight diffs `dir`+digest against the set just composed (~15 lines) |
| **the published types drift from the host grammar** (green `tsc`, refused at the door: `declaration-declaration`, `app-malformed`) | after building, install the artifacts **through the door** into a throwaway profile and require **zero** `rejected` verdicts — the executor, not the compiler, is the authority |
| **the extracted harness measures less** (no CDP, stdio-only, no `guardChild`) with counts still green | each scenario declares `{transport, dom, guard}`; the harness **fails** (never skips) when a declared capability is absent, and prints the capability set per battery against a committed table |

---

## 3. Change-analysis (what the migration actually moves)

**Foundation — P0 (contract):** `src/shared/module-manifest.ts` (new leaf: the manifest block only, importing nothing but
`types.js`/`module-broker.js`); `tsconfig.publish.json` (`emitDeclarationOnly` → `dist/types`); a build step + a
`provident-electron/types` subpath; `scripts/build-modules.mjs` gains an **export/CLI split** (return instead of
`process.exit`), the demo's half-compile guard and an explicit `absWorkingDir` (the foundation has neither); a new
`tests/unit/published-types.test.ts` (red first) and an extension of the script-text pin in `foundation-build.test.ts`.

**Foundation — P1 (layout):** `scripts/compose-runtime.mjs` (rm `runtime/` → `cp dist/*` → `runtime/assembly.json`
{distDigest, module name:version:sha8} → verdict against `runtime/modules`); `package.json` `main` → the composed path and
`clean` → both trees; a committed root `app.modules.json`; the verdict path in `build-foundation.mjs`, `mainCjs` in
`electron-spawn.mjs`; a test asserting `new URL('../../', …runtime/main/main.mjs)` is the package root; docs:
`forking.md:164-169` must flip, `modules.md` gains an assembly section, `L2/module-system/execution.md` one sentence.

**Foundation — P2 (gates):** `scripts/preflight.mjs` (**one anchor**, `electron` skipped, foundation anchor refused),
`scripts/reset.mjs` (with a containment guard mirroring `seed.ts:108-111` — the demo's `reset.mjs:9` will `rm -rf` any path
it is given), and red-first unit tests for the static and live halves.

**Consumer — P0:** add `provident-electron: file:../Provident-Electron`; delete `modules/module-types.ts`; import
`ModuleManifest as AppModuleManifest` from `provident-electron/types` at the two entry points; reduce
`scripts/build-modules.mjs` to a call; `scripts/typecheck.mjs` gains the mechanical guard (fail if the local copy exists or a
local `ModuleCapabilities` interface appears); `tsconfig.json` unchanged (asserted).

**Consumer — P4:** delete `deploy.mjs`/`reset.mjs`/`preflight.mjs`; rewrite the `preflight && …` chains; keep
`app.modules.json` as data, the **seven** scenarios, `gnosis-bridge.mjs`, the trackers and both request channels.

**Invariant flags:** M2's grant default is the one real violation risk (the shared harness must require the grant as app
config, minimum by default); D4's path-export arm does not patch `provident-ssr` but would put foundation-source errors on the
consumer's gate (prefer the `.d.ts` + `skipLibCheck`); the compose step must `cp` `dist` verbatim and never author renderer
assets (shell ownership).

### Acceptance rows (falsifiable)

| row | proves |
| --- | --- |
| **A1** | zero copies: the local file is absent **and** deleting `panes` from the published `.d.ts` makes `npm run typecheck` fail (negative mutation test) |
| **A2** | the published unit is dependency-free: the `.d.ts` contains no `provident-ssr`/`provident-storeroom`/`package.json`, and a fixture importing it compiles in a temp dir with an empty `node_modules` |
| **A3** | booted tree === composed tree (census line and preflight agree on `dir`/`descriptor`/digest) |
| **A4** | fresh profile in one command: post-`reset` boot lists exactly the composed set; `menus.loaded === true`; the demo's `workspace` disabled row |
| **A5** | the gate fires in seconds **with the foundation's install present** — the row that kills D5's warning arm |
| **A6** | the harness capability table matches each battery's printout; a `cdp` scenario **fails**, not skips, without a port |
| **A7** | every authored node id in the rendered HTML is reachable by `provident.list_targets` (the UI invariant as a measurement) |
| **A8** | P4 lands as deletions: `git diff --stat` touches only `package.json`, deleted scripts and import lines |

---

## 4. Corrected P0 (the first unit, layout-neutral)

1. **Foundation publishes a GENERATED manifest `.d.ts`** — `dist/types/module-manifest.d.ts` (+`types.d.ts`,
   `module-broker.d.ts`), emitted by tsc, containing **no** `provident-ssr`, no `provident-storeroom`, no `package.json`,
   exposed as `provident-electron/types`. Generated, never hand-written: a unit test compares the published type-name census
   against `src/shared/types.ts`, so publish cannot drift.
2. **Foundation publishes the module build as callable code in `dist`** (`provident-electron/build` subpath or a
   `provident-build-modules` bin) with the export/CLI split and the demo's half-compile guard.
3. **This repo** adds the dependency, deletes `modules/module-types.ts`, imports the manifest type at the two entries, and
   reduces `scripts/build-modules.mjs` to one call with `{src:'modules', out:'dist/modules', workingDir:ROOT}`.
4. **Gate:** (i) local copies absent + the negative mutation test red-first; (ii) artifacts **byte-identical** to today's
   (sha256 after key normalization) — proves the swap changed the producer, not the product; (iii) `npm run typecheck` green;
   (iv) the full battery set green — **seven** batteries; (v) deploy/preflight untouched (P0 must not move the runtime
   layout).

---

## 5. Plan corrections applied

- **Seven batteries, not eight** (§3 P3 and the tracker entry are corrected; `scripts/` has 7 `verify*.mjs`).
- **D5's default replaced**: one anchor (the deployment), `electron` skipped, **no warning arm** (A5 is the proof).
- **D3 re-framed**: minimum vs requirement for the foundation artifact set (not "where do the samples live").
- **M1..M4 added** as decisions that must be answered before P1/P2.
- **P0 re-scoped** to §4 above (the earlier §3 P0 text assumed a replaceable copy and an emitted build script — neither is
  true today).

## 6. Blocking questions for the foundation (FR-20)

1. Is the foundation consumable as a **package** (`file:`/registry, subpaths, bins)? `package.json` has no
   `exports`/`types`/`files`, and the only documented downstream shapes are "fork this repo" and "copy the whole `dist/`".
2. Which host must the shared harness boot — the in-process `battery-host.mjs` arm, or the real Electron app with CDP that
   all seven demo batteries spawn? They cannot share one skeleton without deciding which measurement is canonical.
3. Where do runtime dependencies come from in a composed deployment — the app's `node_modules`, a materialized
   `runtime/node_modules`, or the current symlink to the foundation's install?
4. May the foundation ship a **root-level `app.modules.json`** without changing the contract that the descriptor is *the
   app's*, at *the app's* root — and is `main/`-at-depth-2 a contract or an incident of `main.ts:811`?
5. Who owns the operator grant once the harness is shared — and may a shared default grant `graph` + `code`, given the
   invariant that agents cannot reach the operator graph?

---

## 7. Decisions taken (2026-12-12, architect)

| # | decision | answer | consequence |
| --- | --- | --- | --- |
| Q1 | consumable as a package? | **B — stay vendored for now; a package release comes eventually** | P0's "published `.d.ts` subpath" is DEFERRED; the drift gate must instead be a **generated** vendored copy (see below). The build tool stays app-side (the foundation's is not emitted), and the half-compile guard should still be offered upstream later. |
| Q2 | which host does the harness boot? | **C — both, with per-scenario `{transport, dom, guard}` and FAIL-not-skip** | P3's shape is fixed; A6 is the gate. The seven consumer batteries gain capability declarations. |
| Q3 | runtime dependency provenance | **B — materialize the deployment's dependencies; revisit once packaged** | DONE this pass (see §8): `deploy` copies the externals into `runtime/node_modules`; `preflight`'s static gate is **deployment-local**; A5 now bites. |
| Q4 | root descriptor / depth-two | **deferred until the other answers settle** | P1 stays a proposal; the current layout already satisfies depth-two (the demo's `app.modules.json` sits at the app root). |
| Q5 | operator grant | **C — no default; the app must declare its grant, the harness fails if absent** | `lib.mjs` must stop writing six groups; each battery declares its grant. Not yet applied (next unit). |

## 8. Q3=B applied, and A5 corrected

- `deploy.mjs` no longer symlinks the foundation's `node_modules`: it **materializes** one tree per bare import of the deployed
  main bundle plus the app's own `dependencies` (`@modelcontextprotocol/sdk`, `ajv`, `ajv-formats`, `provident-storeroom`),
  refusing a dependency that resolves nowhere.
- `preflight.mjs`'s static gate is now **deployment-local by package name** (`runtime/node_modules/<pkg>` must exist). The
  first attempt used Node resolution from `runtime/main`, which **walked up into the app's own install** — A5 was green with
  the deployment's copy removed. The corrected gate:
  - with `runtime/node_modules/provident-storeroom` moved aside → **FAIL** `missing: provident-storeroom` (in seconds, with
    the foundation's install present — A5's exact row);
  - restored → OK; the main suite stays **328/328** and gnosis **34/34**.
- Recorded consequence: the LIVE boot gate cannot distinguish the two trees (Node walks up), so the static, deployment-local
  check is the contract and the boot gate is the liveness proof.

## 9. What Q1=B changes about P0

P0 is no longer "import the foundation's published types". Under vendoring it becomes **"generate the copy, prove it is
current"**:

1. `scripts/generate-module-types.mjs` extracts the **manifest block** from the foundation's `src/shared/types.ts` (whose only
   import is the dependency-free `module-broker.js`) plus that file, into `modules/vendor/`; `modules/module-types.ts`
   re-exports from it (keeping the `AppModuleManifest` alias).
2. The generated copy **widens** to the members the hand copy omitted (`ModuleCapabilities.{groups,keys,zones,placeholders,
   constraints,app}`, `PaneDeclaration.{constraints,listeners}`, `ModuleListenerDeclaration.policy`, `ModuleManifest.coeffects`).
3. **Gate (A1 under vendoring):** regenerate and `diff` — a dirty copy fails the typecheck step. The negative mutation test
   still applies: edit the generated file's `panes` member → the app's typecheck must fail.
4. When the foundation releases a package (Q1's "eventually"), the generated vendor file is deleted in favour of the import
   — a one-line change, which is the point of keeping the re-export seam.

---

## 10. Unit 1 landed (2026-12-12) — the generated vendored contract + its gate

- **`scripts/generate-module-types.mjs`**: copies the foundation's two dependency-free shared files
  (`src/shared/types.ts`, which imports only `./module-broker.js`, and `src/shared/module-broker.ts`, which imports nothing)
  verbatim into `modules/vendor/`, each with a banner naming the source path, the foundation's short HEAD and the source's
  sha256; writes `modules/module-types.ts` as a **re-export seam** (`export * from './vendor/types.js'` plus
  `ModuleManifest as AppModuleManifest`). `--check` regenerates in memory and fails on any difference.
- **The gate is the typecheck leg**: `scripts/typecheck.mjs` runs `--check` BEFORE tsc, so a stale copy fails the trio's
  first leg. Foundation HEAD at the time of generation: **`478a4e2` (CH-247)**.
- **A1 proven both ways** (the review's "zero copies" row, under vendoring):
  1. *freshness* — mutating the vendor file (`panes` → `panesRemoved`) makes the gate report `STALE — 1 generated file(s)`;
  2. *semantics* — mutating it and **bypassing** the gate into tsc directly answers `TS2353 … 'panes' does not exist in type
     'ModuleCapabilities'` at **both** entry files (`astrographer-app:4116`, `astrographer-template:315`).
- **The copy is now COMPLETE**: the hand copy omitted ten manifest members; the generated one carries the whole of
  `types.ts` (every capability member, `PaneDeclaration.{constraints,listeners}`, `ModuleListenerDeclaration.policy`,
  `ModuleManifest.coeffects`, …), and tsc accepts the two manifests unchanged.
- **Batteries after the swap**: main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, live UI
  **35/35**, gnosis **34/34**.
- **The package swap is now one line**: when the foundation publishes (Q1's "eventually"), `modules/module-types.ts` becomes
  the package import and `modules/vendor/` is deleted.

---

## 11. Unit 2 landed (2026-12-12) — Q5=C: the operator grant is DECLARED, never defaulted

- **`scripts/lib.mjs`**: `ensureProfileGrant(file, grant)` now **refuses to write** without a valid declaration (it throws
  before touching the profile) and validates the group vocabulary; `MINIMUM_GRANT = ['read','dispatch']` is exported as the
  smallest set that can read the app and dispatch a synthetic event. `spawnApp` passes the declaration through — it never
  invents one. The six-group default that every generated app would have inherited is gone.
- **Every call site declares**: the twelve tool-calling scripts carry
  `const GRANT = ['read','dispatch','data','module','code']` above the boot, and `preflight.mjs` declares
  `MINIMUM_GRANT` (a boot-only gate exercises read + dispatch and no module tool).
- **What the red run taught (a real finding about the host's gate).** Narrowing the declaration to
  `read,dispatch,data,module` broke the main suite with
  `invokeTool: module:astrographer-app.journal_append requires module AND code groups (invocation two-gate)` — so the
  foundation's **invocation two-gate requires `code` to call ANY module tool**, not just a "code" tool. That is exactly the
  kind of thing a default hides and a declaration states: a tool-calling battery must declare `code`, and a reader of the
  battery now knows it. (Not filed as a defect: the two-gate is the host's design; the consumer's job is to declare it.)
- **Red → green**: without a declaration the harness throws `[grant] Q5=C: the app must DECLARE its operator grant …`;
  with the declarations, main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, live UI
  **35/35**, Gnosis **34/34**.
- **Two harness bugs the pass fixed in passing**: the mechanical rewrite produced `ensureProfileGrant(, GRANT)` for the
  no-argument call sites (fixed to `undefined, GRANT`) and `verify-panes-live` had the grant inside the path expression
  (`join(PROFILE, 'provident-security.json', GRANT)`) — both are the kind of slip a declaration check now catches loudly.

---

## 12. Unit 3 landed (2026-12-12) — Q2=C: capability declarations, and the table is the contract

- **`scripts/lib.mjs`** now carries the committed table `BATTERY_CAPABILITIES` (seven rows: `transport` ∈ stdio|http,
  `dom` ∈ none|cdp, `guard` ∈ none|child) and two helpers:
  - `declareCapabilities(label, declaration)` — validates the vocabulary AND the table row, then prints one canonical line
    (`[capabilities] verify-rich transport=http dom=cdp guard=child`). A declaration that disagrees with the table **throws**
    at boot: a capability change is a deliberate edit to the table, never an incidental one.
  - `capabilityViolation(label, {evaluates})` — the post-hoc half: a battery that declared `dom=cdp` **must** have performed
    at least one CDP evaluate, and one that declared `none` **must not** have. A UI scenario therefore cannot silently
    degrade to a transport-only check (the RCA-12 blind spot), and the failure is a check, never a skip.
- **The seven batteries declare at the top**: main/event/template/gnosis are `stdio · none · none`; panes/display/rich are
  `http · cdp · child`. The three CDP batteries count their evaluates and run `capabilityViolation` in their `finally`, before
  the failure report.
- **Green with the declarations printed in every run** (so a battery's measurement is visible in its own output):
  main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, live UI **35/35**, Gnosis **34/34**.
- **What this leaves for the foundation (P3 in FR-20):** this is the *consumer-side* half of Q2=C. The shared skeleton still
  has to be shipped upstream with the same property — one skeleton, per-scenario declarations, fail-not-skip — and the
  foundation's own harness (`electron-spawn/electron-ui/electron-divergence` + `battery-host`) must be the one it uses, or two
  skeletons will diverge.

---

## 13. Q4 revisited (2026-12-12) — measured where it can be, deferred where it cannot

**The question was**: may the foundation ship a root-level `app.modules.json`, and is `main/`-at-depth-two a contract or an
incident of `main.ts:811`?

**What the other answers changed.** Q1=B (vendored) and Q3=B (materialized) leave this repo's composed tree exactly at the
depth the host expects — `runtime/main/main.mjs` sits two levels under the app root, and `app.modules.json` sits at that root —
so the layout works by construction and no foundation change is needed for it. The *contract* question (is the depth an
agreement or a coincidence?) stays a foundation decision (`FR-20` P1), and the second half — may the foundation's own tree carry
a root descriptor? — is also still theirs.

**The measurable half is now pinned here (A3).** `verify.mjs` asserts, against the RUNNING app:
- `the census knows exactly the deployed artifacts` — the census's module rows equal the artifacts in `runtime/modules`;
- `the loaded set is the deployed set minus the disabled one` — nothing is loaded that was never deployed, and our
  descriptor's `disable:["workspace"]` is visible as the disabled row.

A census that fell back to the foundation's `dist/modules` (the silent path `main.ts` takes when the app root is wrong) cannot
satisfy either row, because `dist/modules` is not part of the deployment. So "booted tree === composed tree" is measured, not
assumed — which is what A3 asked for, without needing the depth *contract* to be settled first.

**Verdict on Q4:** measured now, contracted later. When the foundation answers P1 (and possibly ships a root descriptor of its
own), this repo's descriptor is already at the app root, so the migration is a deletion, not a move.

