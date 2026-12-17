# FR-16 — Open-path read volume: the union slice's provider-universe branch, and the per-pane re-emission storm

**Status:** ADOPTED — Finding 1 fixed upstream in `provident-ssr` 0.8.1 (`D-501`, CH-240); Finding 2 landed as `quiet`
(`D-500`, CH-239) and adopted by the replica · **Priority:** P1 (performance)
**Measured at:** upstream `ddae6b6` (CH-235), `provident-ssr` 0.8.0, tree clean · **Consumer:** `../Provident-Demo` (`astrographer-app` 3.0.0)
**Evidence:** the replica's `BUG-REPORT.md` §3c ("Where the document-open click's render goes"), `FOUNDATION-UPDATE.md`
(FIFTY-SIXTH), and the two instruments named below. No upstream byte was edited; the probes are read-only.

## Use case

A document open in the replica: a click on a nav row → the module's action issues `ctx.call('rag_get_document')` and,
when the answer lands, re-renders the nav marker, the Recent list and the stage. The click is the app's most frequent
interactive gesture and the one the downstream's D-31/D-33 work has been measuring.

## What was measured (one click, three identical runs)

Instrument: `scripts/probe-open-slice.mjs` (alias `npm run probe:open-slice`) sets a CDP debugger breakpoint on
`Supervisor.runPass2AndFlush`, right after the survivor set is built, and reads the flush's OWN values through
`Debugger.evaluateOnCallFrame` — `dirty.length`, `survivors.length`, `this.unionSliceFor(survivors).length`,
`this.nodes.size`, and the dirty/survivor authored ids. A second instrument (`npm run profile:open-phases`) measures
the same click's phases with `Performance.getMetrics`.

```
dispatch dirtied: 58 unique ids · census inTree 210 -> 223
flush 1: dirty 21 · survivors 19 · slice read  42 · live nodes 230
flush 2: dirty  4 · survivors  4 · slice read  18 · live nodes 234
flush 3: dirty 25 · survivors 23 · slice read  38 · live nodes 254
flush 4: dirty  9 · survivors  9 · slice read 211 · live nodes 224
flush 5: dirty 16 · survivors 16 · slice read  30 · live nodes  55  (a different space's supervisor)
TOTAL: survivors 71 · slice reads 339 · widest slice 211 of 223 live nodes
```

Per-flush attribution (the module's own steps are stamped through an opt-in `window.__astroSteps` hook):

| flush | after | dirty → emitted | slice read | attribution |
|---|---|---|---|---|
| 1 | `openDocument` +114 ms | 21 → 19 | 42 | the app's full repaint (every pane list + landing/stage visibility) — **app-side** |
| 2 | `paintView` +5 ms | 4 → 4 | 18 | tab + stage visibility + history line — expected |
| 3 | `paintView` +7 ms | 25 → 23 | 38 | the open's own paint: nav marker + Recent + the stage author — expected |
| 4 | `paintView` +35 ms | 9 → 9 | **211** | the **pane/zone composition** (`app-surface` + 8 `pane-*` frames) — **upstream read volume** |
| 5 | `paintView` +44 ms | 16 → 16 | 30 | the foundation's operator/security panes in their own 55-node space — expected |

Phases for the same click (`Performance.getMetrics`): script **127–147 ms**, style **4–6 ms**, layout **3–4 ms**,
paint/composite **50–73 ms**; the title paints at 80–145 ms and the render settles at 196–213 ms.

## Finding 1 — one flush reads 211 of 223 live nodes to emit 9

**Today (foundation).** `src/renderer` → `unionSliceFor(nodes)` (`runtime/renderer/renderer.js`, the 0.8.0 union
builder) adds, per survivor, the ancestor chain and the subtree closure, then: *if the path carries `target` anchors
whose hub does not answer, `needUniverse` is set and every node with a source/duplex anchor is added to the slice*.

Flush 4 is that branch: 9 survivors (the app surface and the 8 pane frames), **211 slice members**. The compile then
resolves 211 nodes to emit 9. `diffMinimal` (23.3 ms) and `emitOne` (20.6 ms) are paid per slice member/emit, so the
read is the cost, not the emit.

**Requested shape (either):**

1. **Scope the universe to the referencing set.** `needUniverse` is a soundness rule (a provider that the path's
   `target` anchors might bind to), but the universe can be the *providers whose link names the path actually names* —
   the `names` set is already computed at the branch. Restrict the scan to nodes carrying a source/duplex anchor for one
   of those names, rather than every source/duplex provider in the graph.
2. **Or memoize the provider scan per flush** (one scan for the whole union, keyed by the name set), so a pane
   composition that happens to hit the branch pays the scan once, not per survivor.

**Acceptance rows.**

- A flush that emits N nodes and whose survivors' paths carry no `target` anchors reads O(ancestors+subtree) — unchanged.
- A flush whose path carries a `target` anchor with no hub answer reads only providers whose anchor names that target
  name (bounded by the name set), and is measured on the replica's pane-composition flush.
- The 211/223 reading above moves to the referencing set; the replica's `npm run probe:open-slice` prints the new
  numbers (it is the row's instrument and needs no upstream change).

## Finding 2 — the foundation re-emits a render event per pane and per stage on every dispatch turn

**Today (foundation).** `D-461`/CH-198: every module-namespaced event makes the host re-emit the targeted pane/stage
render events. One click in the replica produces **`onPaneRendered` ×48 and `onStageRendered` ×13** in the module.

The app's `onPaneRendered` is a deliberate no-op (a paint there would author again and loop), and `onStageRendered` →
`paintView` ran 7 times. The events are plumbing, but 48 pane broadcasts per click are also 48 chances for a module
that does not know the D-461 rule to loop, and they cost a handler turn each.

**Requested shape.** Either:

1. a **quiet** delivery mode (a module event that does not re-emit the pane/stage render events), which the replica's
   `corpus-applied`/`gnosis-*` events could adopt; or
2. **targeted** re-emission — only the panes whose model actually changed (the module can name them, as it names its
   panes today).

**Acceptance rows.**

- A module event with the quiet flag delivers the payload and re-emits no pane/stage render event.
- Without the flag, the current behaviour stands (compatibility).
- The replica's click re-emission count is measurable with the same probe (`onPaneRendered`/`onStageRendered` counts).

## Reproduction

```
cd ../Provident-Demo
npm run deploy            # whole dist from the foundation's build:foundation, fresh profile
npm run probe:open-slice  # the flush table + per-flush attribution
npm run profile:open-phases            # phases: script/style/layout/paint
npm run profile:open-phases -- --cpu --cpu-interval=500   # the JS frame ranking (the profiler inflates a short render)
```

Both probes boot the deployed app on their own profile, drive ONE nav-row click, and touch neither the upstream tree
nor the deployed bundle (the debugger breakpoint is set by URL and resumed immediately).

## Security notes

Read-only instrumentation: no new surface, no new authority, no source change. The probes need a `--remote-debugging-port`
and the operator's `read`/`dispatch`/`data` groups (the replica's normal grant file).

## Compatibility

Finding 1 changes only the slice's membership on the `needUniverse` branch; the compiled output for the emitted nodes is
unchanged (the extra members are resolution context, never output). Finding 2 is additive (a quiet flag), or a targeting
change with the current behaviour as the default.

## Size

Finding 1: one branch in `unionSliceFor` (name-scoped provider scan) or a per-flush memo. Finding 2: one flag through
the module event delivery + the host's re-emission. No new endpoint, no manifest member.

## Why this is P1 for the replica

**The app-side item is FIXED (2026-12-07).** The replica's four full repaints were replaced with targeted pane/stage
applies: the boot paint rides the first stage render event instead of the first click, a corpus delta repaints only the
panes it can touch, the engine events paint the gnosis pane only, and the tab action paints the stage only. `renderAll`
now runs at boot hydration and on the explicit Refresh button. The same instrument after the fix: one click's flushes
emit **55** nodes (was 71) and read **287** (was 339); the click's own paint is 24 emitted / 43 read; the click's DOM
paint fell **196–213 → 90–102 ms** and script **127–147 → 45–48 ms**.

**Adoption (2026-12-07).** `provident-ssr` 0.8.1 carries Finding 1 exactly as proposed — `needNames` collected only from
the survivors that force the branch, one provider scan over nodes whose source/duplex anchor names one of those names
(`D-501`). The replica's same click after adoption still reads **201 of 223** on the composition flush: that read is
**closure-driven**, not the universe branch — `app-surface`'s subtree IS every pane and the stage, so re-rendering the
surface necessarily reads the graph. The remaining lever is therefore not the slice builder but the **composition
trigger** (the tab focus), which the upstream's per-space loading (`CH-238`) and any future targeted composition address.

Finding 2 landed as `ctx.events.emit(name, data, {quiet: true})` (`D-500`, CH-239) and the replica adopts it on its
model-only events; the click's remaining `onPaneRendered` ×18 / `onStageRendered` ×8 come from the dispatch/tab turn, not
from the module's own events.

**The closure scales with the surface (measured after the replica added three panes).** The same click after three more
panes (status/documents/wikis) reads **258 of 280** live nodes on that composition flush (was 201 of 223) and re-emits
`onPaneRendered` ×27 — the read grows with the pane count because the `app-surface` subtree IS the surface. The click's
own paint is unchanged (24 emitted / 43 read). That confirms the remaining fix is the composition TRIGGER (why does a tab
focus re-render the whole surface?), not the slice's membership.
