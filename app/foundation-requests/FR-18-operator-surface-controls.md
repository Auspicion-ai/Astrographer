# FR-18 — the operator surface must CONFIGURE a module-contributed control, not only paint it

**Status:** LANDED upstream as **CH-244 / `377e640` / D-505**; the downstream's OC-4 row is measured in
[FR-19](FR-19-runtime-settings-fill-actions.md) — the lane's SHAPE lands, the action does not run for a fill contributed at
runtime. · **Priority:** P1 · **Defect:** D-37 (reopened, partially resolved)
**Use case:** an app declares a settings section (`capabilities.settings`) and authors its own controls under the pinned
fill region — the foundation's own guide says exactly that: *"one framed section on the settings surface, filled by the
module's own authored nodes … the control and its handler are the module's, and the section is the frame the host
composes"* (`docs/guides/modules.md` §4, `D-408`/`C-21`). The replica does it: a `{id:'search', label:'Search'}` section
whose fill carries a result-limit input (`settings-topk`) with the module's own handler + action, and a status line.

**The gap, measured (not inferred).** The section and the fill are composed and laid out, and the control is in the DOM —
but its handler never runs:

| measurement | result |
| --- | --- |
| the section frame | `settings-section-astrographer-app-search` **441 × 81** (laid out) |
| the module's fill | `settings-astrographer-app-search` **194 × 73**, **3 children** — `Search result limit (1-50)`, `settings-topk`, `settings-status` |
| a REAL input event on the control (value `7`, `Event('input', {bubbles:true})`, the same technique that drives main-graph controls) | the module's record is unchanged (`workspace.topK` stays **10**) |
| `provident.dispatch` to the control | `unresolved target: {"kind":"cssId","cssId":"settings-topk"}` — the node is **not in the main graph's registry** |

The last row is the mechanism: the operator surface is rendered in a **SECOND, ISOLATED graph**
(`src/renderer/secure-panels.ts`, whose own header says *"the app Runtime's `dispatch`/`get_rendered_html`/`list_targets`
… agent cannot reach these handlers (they are in the isolated graph)"*). That isolation is deliberate and must stay —
the security surface is operator-only. But the isolated graph's envelope carries the **foundation's handler BODIES**
(`TOGGLE_BODY`, `TOKEN_GEN_BODY`, …); a module-contributed node whose handler is a **NAME** (`{name:'settings-topk',
event:'input'}`, resolved against the module's action table in the main graph) has no resolver there. So the control is
painted and inert.

**Requested contract (one of).**

1. **Named-handler resolution in the operator graph, scoped to the contributing module.** When the host seats a
   contributed node whose handler carries a `name` and no `body`, the isolated graph resolves that name against the
   CONTRIBUTING module's action table (the same route the main graph uses), and the action's own `ctx` is that module's.
2. **A contributed-control bridge.** The section declaration may name a route (`tool`/`action`) per control, and the host
   wires the isolated control to it; the value and the refusal come back as data, never as a second authority.
3. Any equivalent that keeps the two invariants: **(a) the agent cannot reach the operator graph** (no MCP dispatch, no
   alias), and **(b) the operator's change reaches the module's own handler and its own store** — the host pins no value
   store (its own §4 text).

**Acceptance rows.**

- A module declares a settings section and authors an input + a button with its own named handlers.
- The operator changes the input / clicks the button in the running app → the module's action runs and its store changes
  (read back through the module's own tool).
- The change repaints the module's UI (the pane that shows the value) without a reload.
- A refusal from the module's action is SHOWN on the section (the status line), not swallowed.
- `provident.dispatch` / `list_targets` / `get_rendered_html` still cannot drive the operator graph from an agent
  (the isolation is unchanged), and the security controls remain host-only.

**Not requested (kept as is):** the SECURITY controls stay the foundation's operator-only surface (`FR-11` §4) — a module
must not be able to declare a control that writes grants, the token or the journal cap. This request is about the
module's OWN controls inside its own section.

**Why it matters for this replica.** The app's operator settings live in its own pane today *because* the contributed
section cannot be configured; the reference keeps them in the settings surface. Once the section configures, the replica
moves its top-K / default-document / editing-mode controls into the section it already declares, and the pane keeps only
the state the stage needs — one operator surface instead of two.

**Replica-side evidence trail.** `FOUNDATION-UPDATE.md` SEVENTY-NINTH; `DEFECTS.md` D-37; the live battery's
`the operator surface is measured as inert for module controls` (`scripts/verify-rich-caret.mjs`) and
`the operator settings section carries the module controls` (the display half, green).
