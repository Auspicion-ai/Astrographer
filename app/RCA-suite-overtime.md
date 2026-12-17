# RCA — the suite run that took >18 minutes (and looked like "idle Electron")

**Date:** 2026-12-10 · **Foundation:** `0d8c7b0` (CH-246) · **Replica:** `astrographer-app` 3.0.0
**Severity:** process + deployment (no product defect) · **Status:** fixed, gate added

## 1. What was observed

- A `npm test`-style main-suite run did not finish in its usual ~4 minutes; the wrapper was still alive at
  **18+ minutes** (the suite command carried `timeout 800`, so the overtime was the wrapper outliving its own timeout).
- Two separate live-battery runs failed with **`no CDP page`** after ~40 s each.
- A tiny CDP probe printed **nothing** in 240 s.
- `pgrep` showed Electron processes that looked **idle** — the user's reading, and a good one: they were alive but doing
  nothing, which is the signature of a renderer that never stood.

## 2. Root cause (the chain)

1. Foundation `0d8c7b0`'s build marks a dependency **external**:
   `esbuild src/main/main.ts … --external:provident-storeroom`. The deployed `runtime/main/main.mjs` therefore contains
   `import … from 'provident-storeroom'`.
2. The replica's deployment carried **no resolution path** for that specifier (`runtime/` has no `node_modules`; the
   replica's own `node_modules` did not exist). The foundation's *own* copy lives under the foundation, which is not on the
   deployed bundle's resolution chain.
3. The app's main process therefore died **during load**:

   ```
   App threw an error during load
   Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'provident-storeroom'
     imported from /…/Provident-Demo/runtime/main/main.mjs
   ```

4. With no main process: no window, no CDP page, no MCP session. The stdio client connected to a dead child, so every
   battery sat in its own wait loop until its timeouts expired — **slow, silent failure** instead of a loud one.
5. The overtime itself: `timeout 800 node scripts/verify.mjs | grep … | head` — `timeout` killed the node process at
   800 s, but the **Electron child it had spawned was orphaned and kept the pipeline's stdout open**, so the shell's
   command substitution never saw EOF and the wrapper stayed alive past the timeout.

## 3. Why it was not caught sooner (process defects — ours, not the foundation's)

- **No boot gate.** The workflow verified the foundation's *own* suite and then went straight to the replica's batteries.
  A foundation update that changes the deployed bundle's imports was treated as "no module change → nothing to check".
  The five-second question — *does the deployed app boot?* — was never asked.
- **A misleading signal read as contention.** `no CDP page` was attributed to stray processes/profile locks rather than
  read as "the app is not reaching a window". The app's **stderr** (which named the missing package in one line) was never
  read; the probes started the app with `stdio: 'ignore'`.
- **The deploy's own guard was skipped by the flag.** `deploy.mjs --no-build` skips both the foundation build and the
  sample-module guard, so a stale `demo` module slipped into `runtime/modules` and the suite failed two checks
  ("the sample demo module is absent") — the guard exists, but not on that path.
- **Slow is not loud.** Every battery treats a dead app as a timeout, so the failure cost minutes per run instead of
  seconds.

## 4. Corrective actions (landed in this pass)

1. **The consumer dependency is installed and recorded**: `provident-storeroom@^2.2.1` is now a replica dependency
   (`package.json` + `node_modules`), because the foundation externalizes it. README states it.
2. **`scripts/preflight.mjs` — the boot gate** (wired into every battery command and available as `npm run preflight`):
   - **static**: every bare import in the deployed `runtime/main/main.mjs` must resolve from the deployment **or** the
     foundation's own `node_modules` (skips `electron`, which the runtime provides) — this is the exact class that broke;
   - **live**: the app boots on a throwaway profile for 15 s and must print no load failure
     (`App threw an error during load`, `ERR_MODULE_NOT_FOUND`, `Cannot find package`, `[provident-main] fatal`), and must
     still be running at the end of the window;
   - a failure names the reason and stops the run **before** minutes of battery timeouts.
3. **The full deploy (with the build) is the only deploy that ships**: `npm run deploy` re-runs `build:foundation`
   (which excludes the sample `demo`) and its guard; `--no-build` is for rapid module iteration only.
4. **Read the app's stderr when a probe says `no CDP page`.** The preflight's live gate is now that read, automated.

## 5. What the run's *content* actually proved (so the overtime bought something)

- The three blockers behind the operator lane were all real and all ours: the placeholder **body** on the fill handler
  (CH-246's rule), the missing **`provident-storeroom`** deployment dependency, and the action dereferencing a **ctx the
  operator lane does not pass** (`fn(void 0, …args)`).
- With those fixed, the downstream's **OC-4 row is GREEN**: control → module action → `workspace.topK` read back
  (7 → 9 across the acts), a refusal shown on `settings-status-<module>-<id>` with the store standing, a later success
  clearing the line, the module's own pane status repainting (`topK 9 · default none · mode read`), the agent still closed
  out of the operator graph, and the security controls still host-only.

## 6. Standing rules added

- **After any foundation update: preflight, then batteries.** Never a battery first.
- **A suite that exceeds ~6 minutes is a broken deployment until proven otherwise** — kill it and preflight, do not wait.
- **Never launch a probe with `stdio: 'ignore'`** when the question is "did it boot?"; capture and grep stderr.
- **`--no-build` deploys are not shippable**; the release path runs the foundation build and its guard.
