# FR-25 — a stage page's apply can land at the MOUNT ROOT while the answer says `accepted` and the descriptor arrives: the page element silently empties (the forest is a child of the app root)

**Status:** OPEN (2026-12-18) — filed from `provident-electron@0.3.0` (the published package, registry `gitHead` `b3dd10a4` = `CH-325`)
**Priority:** P1 — the consumer workaround is a RE-SHOW of the page, and until it exists the operator sees an empty stage with no refusal anywhere
**Consumer defects:** `DEFECTS.md` **D-60** (the class: a page forest minted outside its page) and **D-95** (the surface-contract door that reaches it)
**Related:** [FR-23](FR-23-render-seams-declared-page-dispatch-mount.md) §1 (the descriptor this defect proves is now emitted — and is not enough on its own)

## The use case

`provident-stage` owns a DECLARED stage page (`stage-doc`) and authors its whole forest through
`ctx.render.stage('stage-doc').author(forest)` — the documented route. It repaints that page when the operator flips the surface
arm (`stage-surface-toggle`) or when the agent asks for the same flip (`stage_surface {mode}`), and it adopts the host's
`stage-rendered` descriptor (`{nodeId, revision}`) to settle its page-scoped wire ids afterwards.

## The observed behaviour (measured on this app, 980×720, fresh profile, `stage_surface` round trip)

1. `module:provident-stage.stage_surface {mode:'source'}` → `{status:'requested'}`; the page repaints; the DOM is correct
   (`#stage-doc` holds 11 authored roots, the overlay row is parented inside the layout).
2. `module:provident-stage.stage_surface {mode:'wysiwyg'}` → same answer; the stage's `paint-authored` line logs
   `status accepted revision 9`; the host's descriptor arrives as `stage-rendered template stage-doc nodeId stage-doc revision 9`
   and the stage's settle answers `complete true` with every page-scoped handle resolved.
3. **The DOM afterwards:** `document.getElementById('stage-doc').children.length === 0`, and the eleven authored roots —
   `stage-shell-title`, `stage-shell-summary`, `stage-shell-divider`, `stage-shell-read`, `editor-html-read`, `editor-md-surface`,
   `editor-md-source`, `editor-html-surface`, `editor-html-source`, `stage-surface-toggle`, `stage-shell-overlays` — stand as
   **direct children of `#app`**. The overlay row's `offsetParent` becomes `app`, and both chips paint **74 px BELOW the stage's
   bottom edge** (`stageBottom 646`, chips `bottom 720`), so `elementFromPoint` at a chip's own centre answers the bottom
   rail's gutter handle.
4. **No refusal is answered anywhere.** `author()` returned `{status:'accepted', revision}`, the descriptor arrived with that
   revision and the right `nodeId`, the page-scoped handles all resolved (`complete true`), and no `render-refused` /
   `render-node-unaddressable` line was logged. The stage cannot see the condition from the bus.

**What repairs it, measured:** one `stage_show {page:'document'}` (the same re-show a consumer already uses for D-60) — i.e. a
`tabs.focus` of the page's row followed by a fresh author. A bare re-author without the row focus did NOT repair it in a
controlled run (three operator toggle presses left the page empty), so the composition/row-focus state is part of the cause.

**What does NOT reproduce it:** the same round trip driven by a real press on the authored toggle, six of six times in the same
session family — the operator's own gesture lands the forest inside the page. The break was measured on the TOOL/event turn
(`stage_surface` → the client half's `setSurfaceMode` → `paintDocument`).

## The requested contract

Any ONE of these closes it (the ask names the shapes in the order this app would benefit):

1. **Resolve the apply target at APPLY time, by the CURRENT element**, not by the id/index state captured when the intent was
   remembered — the page element is replaced by a composition between the two, and the apply then has no live target.
2. **Refuse by name** when the target cannot be resolved (`render-target-unknown`, carrying the page id) instead of minting the
   forest at the mount root, so a module can re-assert on an answer rather than on a DOM measurement.
3. **State the condition on the descriptor** (`stage-rendered` gains e.g. `applied:false` / `target:'mount-root'`), so the
   descriptor the stage already consumes distinguishes "the apply landed in the page" from "it landed somewhere else".

## Acceptance rows (the consumer's proving row, already in the battery)

`verify:rich` `D-95 live` (three tool-driven `stage_surface` round trips, 6 flips): after every flip the page's overlay row
**stands inside `#stage-doc`** (`page.contains(row)`, `row.offsetParent` never `app`) and **both chips are within 2 px of the
stage's bottom edge**. The row is red on `0.3.0` without the consumer re-show and green with it; the consumer re-show is
bounded (3 attempts, each named on the console) and is deleted the day any of the three shapes above lands.

## Consumer-side status (what this app does today)

`provident-stage` MEASURES its page after every settle: the page element must hold the overlay row it authored. A page that does
not is re-shown (`tabs.focus(page row)` + re-author), bounded at three attempts, each logged as
`page-reassert attempt n`, and a page still not standing is named in the status line (`refused: page-not-mine (<pageId>)`). The
workaround costs one extra paint per break and cannot loop. Nothing in the foundation was edited.
