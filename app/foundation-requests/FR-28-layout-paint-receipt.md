# FR-28 — a LAYOUT-PAINT RECEIPT: the layout drive's own output must be observable, so "on every paint" is a claim a consumer can MEASURE

**Status:** OPEN (2026-12-21) — filed from `provident-electron@0.4.0`
**Priority:** **P2** — it blocks no behaviour; it blocks a TEST. A consumer cannot assert a per-PAINT rule today, only the settled
state the last paint left behind.
**Consumer evidence:** `app/DEFECTS.md` D-110, and `npm run verify:display`'s rows `P30-C2` (the NAMED PARK) / `P30-C2b` / `P30-C3` /
`P30-C4`.

---

## The gap, measured

`P30-C` exists to pin D-81's rule — *several tabs rows may target the same page, so the layout drive must decide `display` once per
PAGE (`pageActivesOf`), never once per row in array order*. The rule is about EVERY paint. A consumer can only measure the state the
LAST paint wrote, and the two ways this app tried to see a paint failed for different reasons:

1. **The paint's output is idempotent.** The stage's flex basis is the PANE SIZE and the panes are pinned once persisted (FR-21), so
   the drive re-derives the SAME `flex: 0 0 742px` at every window width — measured at **700/760/820/880/960/1000/1100/1200/1400**,
   all nine identical. A re-write of an identical value is invisible: no attribute mutation, no geometry change, nothing to observe.
2. **A consumer has no trigger it controls.** `Emulation.setDeviceMetricsOverride` does NOT re-drive the layout (measured: clear the
   page's `display`, override, and the attribute stays cleared), a real window resize cannot be driven from a page session
   (`Browser.getWindowForTarget` answers no `windowId` in Electron), and an OPEN does not re-write the page's `display` either
   (measured across three opens). So the consumer can neither choose WHEN a paint happens nor see THAT it happened.

## The ask (one of)

- **(a) A version attribute on the painted container** — the drive sets `data-tile-layout="<n>"` (a monotonic counter) on the
  element it drives, once per turn. A consumer reads it before and after an interaction and knows a drive happened; the row's
  witness becomes "the counter moved AND the page is still visible".
- **(b) An event per drive** — `tile-layout-painted {turn, pages:[{id, display}]}` on the app's channel, so a consumer can assert
  the per-page decision the drive MADE rather than the residue it left.
- **(c) A drive receipt on the existing read** — the `provident.get_rendered_html` payload (or a sibling read) carries a layout
  `turn` number.

Any one of the three closes it. (a) is the least surface: one attribute, one counter, no new event, no new read.

## What this app does until then

`verify:display` asserts the STATIC half of the rule from the drive's own last output, in one pass (`P30-C2b`: the document page is
laid out and on screen, the page no row shows as active is `display:none` with no rects), and `P30-C2` is a NAMED PARK whose
premise is the measurement above — a paint receipt turns that row RED, which is how the park cannot outlive its reason. The
D-81 rule is NOT unguarded: `P30-C1` still proves the tab array's shape (several rows target `stage-doc`, the LAST is inactive) and
`P30-C4` still proves the drive moved no row.
