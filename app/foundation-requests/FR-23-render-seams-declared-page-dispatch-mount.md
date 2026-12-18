# FR-23 — three render seams a page-owning module cannot see: no descriptor for a declared page, a dispatch that races the id mirror, and a single mountable parent per pane

**Status:** **§1 FULLY ANSWERED IN `provident-electron@0.3.0` (P30, `2026-12-18`) — the descriptor is OWNED by the authoring module
and carries the applied `revision`, so `provident-stage` settles on it and its 150 ms re-settle is DELETED** (proving rows
`verify:release` `P30-B1/B2/B3`, red on 0.2.1: 0/7 paints had a descriptor before their first settle, `revision: null` on every
descriptor, 18/29 deliveries dead a turn later; and the four `verify:rich` W1/W2 rows the timer was kept for are PASS with the timer
deleted). §2 by the ask's third shape, §3 FIXED — both unchanged from P21. **The `2026-12-17` reading below is kept as filed (it was
the 0.2.1 state).** **PREVIOUS STATUS (SUPERSEDED `2026-12-18`): ANSWERED IN `provident-electron@0.2.1` (P21, `2026-12-17`) — §2 by the
ask's third shape and §1 with a measured caveat.** Registry `gitHead` **`a6243415` = `CH-319`** (`src/renderer/render-descriptor.ts`, `Runtime.containsNode`, the two
`docs/guides/modules.md` paragraphs). Measured on THIS app by `npm run verify:release`:
**§1** — *a DECLARED stage page's apply emits `stage-rendered` (`template stage-doc` — 0 events under 0.1.x)*: **2 events on one
document open**, read from the RENDERER console (`D-89`: a client log never reaches stderr). **CAVEAT, MEASURED:** the descriptor
does NOT replace the bounded re-settle — with the 150 ms timer deleted, `verify`'s **W1/W2** rows read a blank `editor-md-surface`
after the surface toggle, so `provident-stage` KEEPS the timer (the descriptor signals the composition re-mint; the toggle's own
after-turn is unsignalled). `DEFECTS.md` **D-63** is therefore **PARTIALLY FIXED**.
**§2** — *`provident.dispatch` resolves an id `list_targets` reports IN-TREE, six times running* (6/6) and *an unresolvable id still
answers the SAME named failure (`unresolved target`)*: the release took **shape 3** (the retry obligation is stated in the guide),
so our `dispatchRow` retry **stays** and is now the documented contract. **D-68 = ANSWERED BY SHAPE 3.**
**§3** — *`render.mount` accepted an AUTHORED DESCENDANT of the pane body (the status row lands inside `#settings-pane-status-group`)*
and *the authored group stands inside the pane's DECLARED body*: the single-mountable-parent workaround is **REMOVED** (our settings
status paint mounts into an authored group inside the declared body; `PaneSpec.list` authors it). **D-69 = FIXED.**
**Status (SUPERSEDED `2026-12-17`):** OPEN (2026-12-16) — filed from `provident-electron@0.1.10`
**Priority:** P2 — each has a consumer-side workaround, and each workaround is a retry or a re-settle that a consumer should not have to invent
**Consumer defects:** `DEFECTS.md` **D-63** (no `stage-rendered` for a declared page), **D-68** (`dispatch` races the mirror), **D-69** (`render.mount` accepts only the declared pane body)

## 1. A DECLARED stage page's apply emits no descriptor (D-63)

A module authors `stage:<pageId>` and paints it; the host's tab composition then **re-mints the page's nodes** and tells the owner nothing. Measured: `stage_read.receipt.surfaces.markdown = node-57336` while the live DOM carried `data-node-id="node-57403"`, with the surface empty — the module's paint had run and been discarded, with no refusal anywhere. `ctx.node(...)` answers a handle that was correct when it resolved and is dead a frame later.

`emitRenderEvent('stage', …)` runs only for the `stage:<pageId>` runtime-row arm and the legacy `space === 'stage'` arm, so a **declared** page's apply has **no descriptor at all** — **zero** `stage-rendered` events were observed across a full suite run, runtime page included.

**Ask:** emit the `stage-rendered` descriptor for a declared stage page's apply (it is the documented anchor, and it is also the missing readiness signal for D-56), or make `ctx.node(...)` re-resolve at paint time, or refuse a handle whose node was destroyed with a named reason (`render-target-stale`). Until then a consumer must re-settle after a composition (we do, bounded at 150 ms) and resolve by authored id **inside** the page, never by `getElementById`.

## 2. `provident.dispatch` answers `unresolved target` for an id `list_targets` reports `inTree` (D-68)

Measured once in a suite run: `tool error: unresolved target: {"kind":"cssId","cssId":"stage-mode-control"}` while the immediately preceding `list_targets` listed that exact id `state:"in-tree"`; a fresh boot dispatched the same id 6/6 times with no failure. The resolution races the mirror after a page re-mint (the same class as §1).

**Ask:** resolve against the RENDERER at dispatch time (the paint paths already do), or answer `render-target-stale` with the reason instead of throwing, or document the retry obligation ("poll a dispatch by cssId, as you poll a write").

## 3. `render.mount(parentId, …)` accepts ONLY the pane's declared body id (D-69)

`ownership.ownsNode(module, nodeId)` is true only for `declaration.pane.body`, a runtime stage row id, or a stage page — so an **authored child of the module's own pane body** (a group container beside the pane's static controls) is refused `render-target-unknown`, and the mount answers `accepted` on the remembered intent while nothing lands (no `render-refused` line, the container stays empty; measured with `settings-stage-mode-group`). A module that wants a painted sub-group beside a scrollport's static controls must paint its authored nodes one property at a time.

**Ask:** accept an authored descendant of the module's own pane body as a mount parent, or answer the intent's refusal **synchronously** so a module can see it, or say in the guide that a pane has exactly ONE mountable parent.

## Consumer-side status

All three have workarounds in the deployment (page-scoped resolution + a bounded re-settle; a dispatch retry on `unresolved target`; in-place property painting instead of a mounted sub-group). None of them is free, and each one is a rule a downstream author has to learn by measurement rather than from the guide.
