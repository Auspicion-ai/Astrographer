# Unblock request set — what the foundation must still do for the first request set

**Context.** The first set (`../FR-01..FR-13`) was largely landed at `df5a5a5` (D-439 /
CH-177): storage, styles/tokens, the stage id, families, zones, settings, dialogues, the
pane-completeness work and the production build. The replica was rebuilt against it
(`../../FOUNDATION-UPDATE.md`). This set asks only for what still **prevents the first set
from being used**, not for features that already work.

Each request names the first-set request(s) it unblocks, the defect it closes, the exact
foundation surface, and drivable acceptance rows. Nothing here re-opens a landed feature.

| UR | Title | Unblocks | Defect | Priority |
|---|---|---|---|---|
| [UR-01](UR-01-call-ready-frame.md) | Send the full registration frame at `IPC_READY` | FR-01, FR-14 | D-21 | **P0** |
| [UR-02](UR-02-tab-activation.md) | Activate/focus a module's own tab | FR-06 | D-22 | **P0** |
| [UR-03](UR-03-public-names-http.md) | App public names + HTTP dynamic tools | FR-10 | D-10 | P1 |
| [UR-04](UR-04-native-commands.md) | Native menu commands bound to module tools | FR-09 (menu half) | D-9 | P1 |
| [UR-05](UR-05-token-scan.md) | Refine the host-API token scan | FR-12d | D-15 | P1 |
| [UR-06](UR-06-app-census.md) | App census descriptor + seed update | FR-13 | D-16 | P2 |
| [UR-07](UR-07-capability-fidelity.md) | Capability-fidelity pack | FR-12 | D-12/13/17/18/19 | P2 |
| [UR-08](UR-08-cross-module-call.md) | Cross-module request grants | FR-01 (exports), D-14 | D-14 | P2 |
| [UR-09](UR-09-family-shape-authority.md) | Family shape/authority + agent-write policy | FR-03 | D-3 | P2 |

## Status after the 2026-12-04 update (`8098709`, CH-178..187), re-read 2026-12-14

| UR | Result |
|---|---|
| UR-01 | **landed** (CH-178) — action calls answer; verified by a UI edit read back from main |
| UR-02 | **landed** (CH-178) — `tabs.focus`; five document tabs open/activate; verified active |
| UR-03 | **landed** (CH-180/183/187) — HTTP POST 2/3 list/call; `rag.*` aliases published and answered |
| UR-04 | **alternative landed and used** (CH-185; native menu declined) — the app injects a File → Import item into the menus pane |
| UR-05 | **guide correction** (CH-179) — the scan already names bridge tokens |
| UR-06 | **landed** (CH-184) — `app.modules.json` with `modulesDir` + `on-change`; `menus` seeded |
| UR-07 | **landed** — census/HTTP/aliases; hooks/transforms retired (`D-352`), version ranges implemented, one `ModuleManifest` (`0.1.2` `provident-electron/types`), object `css.style` handled |
| UR-08 | **declined** (CH-182) — own-module calls only; event bus is the inter-module route |
| UR-09 | **closed** — family shape/authority + agent write (`D-405`/`D-469`); the host-owned policy half is not required (`D-508`) |

**New after the unblock:** [FR-14](../FR-14-module-render-surface.md) — the live render
handle / pane-stage surface; UR-01..09 did not cover it. [FR-15](../FR-15-registration-resend-subscriptions.md)
— the `IPC_READY` re-send drops a standing module's client-half event subscriptions (D-24),
the root cause of the long-running D-23 event-repaint failure. **Landed at `74f75d9`
(CH-199 / D-462); the replica's workaround is removed.**

## Why these, and not others

The retry showed the foundation already carries most of the module surface. The two
things that stop the replica from using it are concrete and small:

1. **UR-01** — a UI action cannot call the module's main half after the ready handshake
   because the census re-send replaces the full frame with `{module, client}`. The
   replica works around it with the client storage door; the first set's UI/main split
   (FR-01) cannot.
2. **UR-02** — the tab door can open/close a template but not activate it; document tabs
   (FR-06) cannot be expressed. The replica has only the foundation landing tab.

UR-03..05 are the remaining contract/ergonomics blockers the first set named. UR-06..09
are the parts of FR-03/FR-12/FR-13 that landed only partially; they are not needed for the
replica's current 33 checks, but they are needed for the first set's full acceptance.

## Verification plan (what “unblocked” means)

After each UR lands, the replica can change in a measurable way:

| UR | Replica change | Check |
|---|---|---|
| UR-01 | the tree/search/editor use `ctx.call` instead of the client storage workaround | an action call answers `answered`; no `call-undeclared`; journal has the call |
| UR-02 | five fixed document templates open and activate; stage target follows | open/focus/close a document tab; the target is shown; the row is active |
| UR-03 | the demo exposes `rag.*`-shaped names and the HTTP verify lists/calls module tools | HTTP POST #2/#3 `tools/list` + call |
| UR-04 | a File/View menu item invokes a module tool | menu item → tool answer |
| UR-05 | a module whose UI text contains “window” installs | admission passes; real host access still refused |
| UR-06 | a changed module updates from the artifact without a profile reset; a fresh app profile has no sample | restart + module census |
| UR-07 | the replica's declared families/listeners/services survive an installed row; placeholder co-effects activate | `module.list` + activation |
| UR-08 | the template/gnosis modules call the app module's exported tools | a foreign call answers (or a named grant) |
| UR-09 | records carry shape/authority; an agent write is refused or allowed by declaration | write/read rows |

## Ground rules for the foundation agents

- Every row is drivable; a “measured” claim needs the command and its output, not a
  reading.
- Keep the existing public frames backward compatible: an older frame without `requests`
  must not break; a merge or a full re-send are both acceptable.
- Do not re-open the landed decisions (D-439 build set, C-18 storage, C-19 families, C-20
  styles, C-22 tab door, C-21 zones/settings, C-23 dialogues, D-397 stage id).
- A request that needs a new manifest member must state its admission/refusal names and
  the capability parse (the `module.list` row must carry it, not only the activation).
