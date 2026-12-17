# FR-19 — a settings fill contributed AFTER the operator pane stands is seated but never gets its bodyless handlers installed

**Status:** CLOSED — CH-245 + CH-246 landed, and the lane is GREEN downstream (`verify:rich` 35/35). The last blocker was
OURS, not the lane's: the fill handler carried a placeholder BODY (a bodyed handler is the module's own), plus a missing
consumer dependency (`provident-storeroom`, marked `--external` by the new build) and an action that dereferenced a ctx the
lane does not pass (`fn(void 0, …args)`). See "THIRD MEASUREMENT — GREEN". · **Priority:** P1 · **Catalogue:** D-37
(RESOLVED)
**Follows:** [FR-18](FR-18-operator-surface-controls.md), landed as **CH-244 / `377e640` / D-505**.
**Use case:** the app declares `capabilities.settings: [{id:'search', label:'Search'}]` and contributes its own controls into
the pinned region with `app.graph({ parent: 'settings-astrographer-app-search', nodes: [ … ] })` from its **client half** —
the guide's "contribute under that parent" route (§4, `C-21`). The control is
`{ type:'input', css:{id:'settings-topk'}, handlers:[{ name:'settings-topk', event:'input' }] }` (bodyless, as CH-244
requires), and the module registers `app.action('settings-topk', …)` beside it.

**What CH-244 got right (measured downstream, this replica).**

| measurement | result |
| --- | --- |
| the host's section frame + pinned region | present (`settings-section-astrographer-app-search`, `settings-astrographer-app-search`) |
| the host's refusal line | present (`settings-status-astrographer-app-search`, empty) |
| the module's fill | SEATED inside the region (three children; `settings-topk`'s parent is the region) |
| the agent's reach | still closed — `provident.dispatch` to `settings-topk` and `token-clear` both answer `unresolved target` |
| security controls | untouched (host-only; not dispatchable) |

**What does not happen.** A REAL operator input event on the contributed control changes nothing:

| measurement | result |
| --- | --- |
| input `7` (native value setter + `Event('input', {bubbles:true})`, the technique that drives main-graph controls) | `workspace.topK` stays **10** |
| the module's own status node | stays empty |
| the host's refusal line | stays empty |

So the action never runs; the lane is painted and inert for this contribution path.

**Suspected cause (read from the built renderer, `dist/renderer/renderer.js`).** The install pass
(`SecurePanels.installModuleActions()`) runs (a) in the constructor, (b) in `fillPlaceholders(contributions)`, and (c) in
the roster/settings recomposition. The contribution arrives at RUNTIME — the module's client half issues
`app.graph({parent: <pinned region>, …})` — and the nodes seat (the main pipeline's placeholder walk), but nothing routes
that runtime fill through `fillPlaceholders`, so the pass is never re-run once the nodes stand. Two aggravating details in
the same file: the constructor's pass reads `actions: () => securePanelsActions?.() ?? []` **before** `securePanelsActions`
is assigned (`securePanelsActions = () => moduleRouter?.actions() ?? []` runs after `new SecurePanels(...)`), so a
constructor-time pass sees an EMPTY action table; and the pass rewrites `handlers` on nodes it finds in
`supervisor.allNodes()`, which is not obviously re-created for a node seated later.

Upstream's SE-5..SE-7 rows exercise the lane with a fill that is present at composition, so they pass; the downstream's
contribution is later by construction (a client half cannot author before it loads).

**Requested contract (one of).**

1. **Route a runtime settings fill through the install pass**: when a contribution whose parent is a pinned settings region
   arrives after construction, seat it AND re-run `installModuleActions()` (its own `fillPlaceholders` path already does
   `standDocument → installModuleActions → render → refresh`); or
2. **Assign the action table before the panels are constructed** (so the constructor's pass can see it) AND re-run the pass
   whenever `allNodes()` gains a node under a pinned region; or
3. Any equivalent that keeps the invariants CH-244 states (contributing module's actions only; host bodies never replaced;
   async awaited; refusal shown on `settings-status-<module>-<id>`; the agent still closed).

**Acceptance rows (the downstream's OC-4, as a test upstream).**

- **SE-8** — a fill contributed AFTER the operator pane stands (the client-half route) gets its bodyless named handler
  installed: the operator's input runs the module's action, the module's store changes (read back through its own tool),
  and the module's own UI repaints.
- **SE-9** — the same late fill's refusal shows on `settings-status-<module>-<id>` and a success clears it.
- **SE-10** — a late fill's handler name that matches ANOTHER module's action does not reach that other module (the
  scoping holds on the late path too).
- The existing rows stay green (SE-5..SE-7), and the agent's closure and the security host-only ruling are unchanged.

**Replica-side measurement trail.** `FOUNDATION-UPDATE.md` EIGHTIETH PASS section; `DEFECTS.md` D-37 (reopened with the
numbers); the live battery's `the operator lane authors the host refusal line`, `the module fill seats inside the pinned
region`, `the operator control is a live surface`, `the runtime fill does not reach the module action yet`,
`the agent still cannot dispatch the operator surface`, `the security controls stay host-only`
(`scripts/verify-rich-caret.mjs`).


## SECOND MEASUREMENT — foundation `5ea3a2f` (CH-245), the downstream's OC-4 row is still red

CH-245 landed the fill turn: `graphFor` offers the contribution to the render pipeline first, then to
`panels.acceptContribution(module, contribution)` for a settings region, and `refreshActions()` installs bodies once the
router stands. Verified upstream (this session): `npm run typecheck` / `npm run build` green; the full suite under
`xvfb-run -a` is **3,470 passed / 2 skipped of 3,472** (the five `app-layout` rows the earlier session saw were the
`DISPLAY=:0` framebuffer artifact, as you said). Deployed to the replica with a fresh profile.

**Measured downstream, on `5ea3a2f`:**

| measurement | result |
| --- | --- |
| the module's fill seats in the pinned region | **PASS** (the region's children include the contributed input) |
| the host's section + refusal line | **PASS** (`settings-section-…`, `settings-…`, `settings-status-…`) |
| a REAL operator act on the contributed control (native value setter + `Event('input')`, and separately CDP `Input.insertText` — a trusted event) | **NO EFFECT**: `workspace.topK` stays `10`; the module's status node and the host's line both stay empty |
| the fill contributed LAST (after every `app.action(...)` registration — in case the install pass read an empty action table) | **NO CHANGE** |
| the agent still cannot dispatch the operator graph; security controls host-only | **PASS** |

So `acceptContribution → fillPlaceholders → installModuleActions` either does not run for this module or runs without
installing. Two observations for the upstream, both checkable there:

1. **This module's authored ids are NOT unique across graphs**: the main graph's Settings PANE authors `settings-topk` and
   `settings-status`, and the settings FILL authors the same two ids. `installModuleActions` indexes `ownerByNode` by
   authored id and mutates by the node it finds — a duplicate id across the main and the isolated graphs is a plausible
   way for the pass to target the wrong node (or be rejected) while the visible node keeps its bodyless handler. SE-8 may
   not exercise this because a test's fill ids are unique.
2. **`graphFor`'s first question is the render pipeline** (`authorContribution` → `ownership.spaceForParent`): for this
   module the settings region is not an owned space, so it should fall through — worth confirming in their harness for a
   module whose client half ALSO owns panes (this one owns nine).

**What the downstream can try next (and will):** unique authored ids in the fill (the module-side cleanup is wanted anyway
now that the operator section is the canonical home), and a client half that owns no panes. The row stays pinned as
`the runtime fill does not reach the module action yet` until it flips.


## THIRD MEASUREMENT — GREEN (foundation `0d8c7b0`, CH-246)

The lane needed nothing more. The three blockers were downstream:

1. **the fill handler's placeholder body** (`body: 'function (ctx) { void ctx; }'`) — removed; the handler is bodyless and
   the pane installs the contributing module's action (CH-246 warns instead of silently no-opping);
2. **the missing `provident-storeroom` consumer dependency** — the foundation's build marks it `--external`, so the replica
   installs it; a new `scripts/preflight.mjs` fails fast when a deployed bundle cannot resolve a bare import;
3. **the action's use of a dispatch ctx the lane does not pass** — `if (ctx) begin(ctx)`, and the module paints its status
   through its OWN pane surface instead of `setContent(ctx.tree, …)`.

Measured live (`verify:rich`, 35/35): control → `workspace.topK` 7 read back → refusal `99` shows
`workspace: 'topK' must be a number from 1 to 50` on `settings-status-astrographer-app-search` with the store standing →
`9` clears the line and lands → the module's pane status repaints (`topK 9 · default none · mode read`) → the agent still
cannot dispatch the operator graph → the security controls stay host-only.
