# Bug report — Astrographer replicated on Provident-Electron

> **THIS FILE IS A HISTORICAL REPORT, NOT THE LIVE LIST** (`2026-12-17`, P21): the active defect/gap catalogue is
> [`DEFECTS.md`](DEFECTS.md) (open entries on top), and the deployment's current foundation is **`provident-electron@0.2.1`**.
> The header and figures below are the `0.1.10`/`2026-12-15` measurement and are kept as the dated record.

**Date:** 2026-12-10 (this header re-measured **2026-12-15**; the body's findings are the dated record)
**Foundation:** the deployed artifact source is the published **`provident-electron@0.1.10`** (dist byte-identical to the
source tree at `7863a53`); the earlier `0d8c7b0`/CH-246 tree is historical
**Replica:** the **nine modules** of the modular split (`SPEC-modular-split.md` §1 — `astrographer-app` was deleted at
U6b): corpus · retrieval · gnosis · template · shell · stage · editor-markdown · editor-html · graph-view
**Suites (run 2026-12-15, sequentially, one instance at a time):** `npm run check` → typecheck clean, main **729/729**,
event battery **15/15**; `verify:display` **7/7**, `verify:panes` **4/4**, `verify:template` **12/12** (D-70 CLOSED at U7a; U7b added the fold/restore
rows), `verify:rich` **156/156**, `verify:gnosis` **50/50**
**Method:** the app is booted over stdio MCP and driven only through `provident.*` / `module:*`

This report covers the state after the app-layer batch (retrieval filters, links/tags, stats,
durable journal, export, public aliases) and the CH-199 subscription fix. It separates
**open defects** (things that are wrong and not fixed), **resolved findings**, and **known
gaps** (things not built, not necessarily broken).

---

## 1. Verdict

| Area | Result |
|---|---|
| Boot / assembly | green — the production foundation build, 10 module panes (shell 2 · corpus 3 · template 1 · gnosis 4) + the host `menus` top-zone pane + the stage, no sample module |
| Event-driven repaint | green — agent create/rename/import/delete repaint the tree, the stage and the history pane with no click (14/14) |
| Corpus tool surface | green — 18 tools, 20 `rag.*` aliases, filters/top-K/links/tags/stats/journal/export asserted |
| Persistence | corpus round-trip asserted; the journal is a main-store record in `provident-profile.json` (hydrated at boot, proven across a two-boot probe) |
| Foundation boundary | clean — 0 changes in `../Provident-Electron`; only `build:foundation` is invoked |

No defect is open against the shipped replica. The dynamic forest (**FR-14 A-3..A-8**) landed
upstream at `721b798` and the replica now uses it for every list pane; the remaining foundation
asks are the app-owned data family (UR-09) and the internal MCP naming decision (D-10).

---

## 2. Open defects

| ID | Severity | Area | Status | Effect |
|---|---|---|---|---|
| D-28 | LOW | docs | OPEN | The DOM→handler argument rule is unstated: `handleDomEvent` forwards only `target.value`, so a contenteditable `input` carries no argument; DOM reads themselves are lawful and measured. |
| D-29 | MED | synthetic surface | OPEN | The host-composed pane chrome's controls (`move-*`, `collapse-*`, `resize-*`) carry `handlers: []`; `provident.dispatch` answers `results: []`. The realm `panes` record is the working agent route. |
| D-30 | **HIGH** | framework integrity | **RESOLVED** at `878f259` (CH-218), verified live at `099c6fc`: the pane affordances resolve on the press; the zone strip drag 120 → 180 and the pane drag left → right both work, and the foundation's `menus` pane is wired again. RCA kept in §7.9. |
| D-10 | LOW | MCP naming | OPEN (naming only) | Public aliases (`rag.*`) and HTTP dynamic tools both work; what remains is the internal `module:<n>.<t>` spelling, which strict MCP clients warn about. |
| D-14 / UR-08 | — | cross-module calls | **DECLINED** | `ctx.call` is own-module only; the module event bus is the sanctioned inter-module route. |
| D-9 (menu half) | LOW | native menu | **DECLINED** | Native menu items are declined (the menus pane carries the Import item); the dialog half **landed** (`file`/`save`/`directory`, C-23) and the app uses a `file` picker. |

---

## 3. Resolved in this cycle

| ID | Resolution |
|---|---|
| **FR-14** (A-3..A-8) | **ANSWERED** at **CH-201 / `721b798`**: the runtime forest surface (`ctx.render.pane/stage/mount/withdraw`) lands; the replica migrated its four list panes to it and proves 30 rows past the old 24-slot ceiling. |
| **D-25** (low) | Fixed in the guide at **CH-201 / `721b798`**: the builder is called once with no arguments and must answer a non-empty page-id string; the settings region is `settings-<module>-<id>`. |
| **D-470..D-473** (store listeners + guide) | **ANSWERED** at **CH-208..CH-211 / `e73b8e8`**: modules install store listeners on their declared data (`listen`/`register`, a named handler, the channel-owned body, the `store-changed` broker event); a changed source releases the module's pairs and listeners; the guide §4.1 states the recommended patterns. The replica's agent write now repaints the UI. |
| **D-468/D-469** (declared addresses + agent writes) | **ANSWERED** at **CH-205/CH-207 / `27ca406`**: writes/constraints are scoped to the declared addresses + family roots + required modules; a family’s `authority:module+agent` admits the agent write, an omitted host follows the root, and the module-installed shape still judges it. The replica declares its journal address and exercises the agent route. |
| **D-467** (main-half store) | **ANSWERED** at **CH-204 / `bb074e9`**: the main half's `ctx.store` is the host's profile store (direct reads, journaled writes with receipts, listener verbs refused, scoped constraints, no re-entrant writes). The replica's audit journal is a main-store record, shaped by `journal-shape`, and survives a relaunch. |
| **D-466** (client store constraints) | **ANSWERED** at **CH-203 / `1d00780`**: a client half may add/remove/enable/disable a constraint pair on its own data (declared family roots or addresses it wrote). The replica declares `workspace` and installs `workspace-shape`; the repair enforces the record's existence and sets the default, a valid top-K writes it, an invalid one is refused, and the preference survives a relaunch. |
| **D-26** (low/med) | Fixed upstream at **CH-200 / `87c294f`**: `module.list` projects the activation status (`loaded` + `refusal`); the malformed-update case is verified from the replica. |
| **D-24** (blocker) | Fixed upstream at **CH-199 / `74f75d9`**: an identical registration re-send is not a bump, and `clearEventSurface` is the only path that withdraws `ctx.events` handlers. The replica's 250 ms watchdog was **removed**; the event battery passes 14/14, including a delayed second mutation that proves the subscription outlives the ready handshake. |
| **D-23** (blocker) | Closed: the event path is the intended one — model on `corpus-changed`, host re-emits the targeted render descriptors, `app.node(descriptor)` paints the live tree. |
| **D-25** (low) | Replica fixed: `tab-view-current` tolerates an absent ctx and returns `'stage-document'`, so the stage table seats the template. |
| App bug (links) | The main `list()` omitted `links`, and the event merge's `old.links.slice()` threw for a document refreshed from `rag_list_documents` (the router contains a handler throw, so the model merge died before the paint echo). `list()` now carries links; every merge fallback is guarded. |

### D-26 — resolved at `87c294f` (CH-200 / D-463)

**Was.** `module.list` answered a normal row for a module that never activated; the refusal
(`entry-malformed: …`) appeared only on stderr. Its tools and panes silently disappeared.

**Now.** Each row carries `status: {loaded, refusal?: {reason, subject}}`, read from the
executor's activation table at the call; the stored census record is unchanged. Verified from
the replica on a fresh profile:

```
astrographer-app                      -> {"loaded":true}
probe-mod installed (valid)           -> {"loaded":true}, tool published
probe-mod updated (malformed entry)   -> {"loaded":false,
                                          "refusal":{"reason":"entry-malformed",
                                                     "subject":"Unexpected token ')'"}}
                                          tool no longer published
```

The suite asserts the app row (`module.list projects the activation status`). The replica's
build also compiles both function-string halves before deploy, so the escaping slip that
produced the case fails the build by name.


---

## 3a. Resolved in the render-pipeline adoption

- **The stage rendered twice.** After the stage moved to one `ctx.render.stage().author` forest, the page's
  *static* children (the same node ids: title, summary, view, the four controls, the status) were left beside the
  authored forest, so the first document change showed a duplicated toolbar and a mis-ordered stage. Fixed by
  making `stage-document` an **empty page** — the authored forest is its only content — and by moving the edit/
  undo/redo/changes/status tools out of the stage into the **Document pane** (`pane-editor`, top zone), matching
  the reference's `editor-toolbar` (they were never stage content).

### 3c. The remaining document-change load-time contributors (post-CH-225, `e3054ea`)

Measured on the current build (`npm run profile:click`, `npm run profile:open`, the two-open probe):

| step | cost |
|---|---|
| the click's **render** (CPU profile) | **~180 ms** — `stateFrom` 53, `diffMinimal` 36, `emitOne` 20, `emitElements` 17, `contentHtml` 13, `renderProducingProcess` 8 ms |
| the client→main **read call** (get) | **110 ms** warm (3 s after a prior open), **197 ms** cold (first open from the landing) |
| the app's **paint** (four pane mounts + the stage intent) | **2–4 ms** |
| the whole click's DOM paint (page-side observer) | 172–277 ms |

So the **largest remaining contributor is the runtime's render pass on the click** (state resolution first,
then the diff and the markup emission), with the client→main read call second.

**Update (2026-12-07, provident-ssr 0.7.1):** the memoization is landed — `stateFrom` fell **53 → 4.5 ms**, the real
click paints **152 / 91 / 91 ms** (first / after-idle / immediate) and the open is **132 / 67 ms** (first / warm).
D-33 and D-31 are resolved; the remaining click frames are `diffMinimal` 17.7, `emitOne` 11, `emitElements` 10,
`contentHtml` 7.8 ms.

**Re-measured after CH-231 (async tool door, same machine, no async call on this path):** click **183 / 117 / 125 ms**
and open **160 ms** (get 157, paint 3). The frames are the same; the spread is host load, not a new frame.

**Re-measured on provident-ssr 0.7.2 (CH-233, the pass-1 freshness patch), clean rebuild + fresh profile, host load
~3 (two runs):** click **133–147 / 82–87 / 76–80 ms** (first / after-idle / immediate) and open **104 ms** (get 102,
paint 2). The win here is run-to-run spread rather than a new frame: 0.7.2 stops the unchanged ancestor chain
re-merging inside `compileLocal`, which the click's end-to-end paint cannot isolate (the upstream's controlled
compile is the instrument: 355.6 → 317.9 µs).

**Re-measured on provident-ssr 0.8.0 (CH-235, the R2 union pass-2), clean rebuild + fresh profile, host load ~1.2:**
click **137 / 83 / 71 ms** and open **123 ms** (get 121, paint 2) — click-neutral, as the upstream A/B reports
(its own 0.7.2/0.8.0 A/B is equivalent; a small dirty set never reaches the union's multi-survivor flush).

**WHERE THE DOCUMENT-OPEN CLICK'S RENDER GOES ON 0.8.0 (`npm run profile:open-phases`).** One real nav-row click,
three runs at load 4–10: the title paints at ~80–145 ms (the `profile:click` observer), the render SETTLES at
**196–213 ms**, and the renderer's own phases split as **script 127–147 ms**, style recalc **4–6 ms**, layout **3–4 ms**,
paint/composite **~50–73 ms**; the click adds **95 DOM nodes** with 2 style recalcs and 2 layouts. Inside the script,
the provident-ssr render pass is the cost (`--cpu --cpu-interval=500`, self time, one run): `diffMinimal` 23.3,
`emitOne` 20.6, `contentHtml` 13.4, `emitElements` 10.1, `stateFrom` 6.2, `structuredClone` 6.7, `get state` 5.8,
`get isInTree` 4.0, `renderProducingProcess` 3.6, `listTargets` 3.0, `elementForNodeId` 2.9, `hasLoneSurrogate` 2.4 ms;
the module's OWN functions are all below the top frames (~11 ms total), because its paint is expressed as
`apply`/`mount` calls the runtime executes. GC 3–16 ms. The profiler's `(program)` bucket (149–160 ms of a 274–348 ms
sample) is native/API work plus profiler overhead — the phase metrics, which cost nothing, are the reliable split.
**Levers, in order:** the per-dirty-node diff+emit+content pass (95 nodes re-authored on an open), the string/HTML
serialization (`contentHtml`, `hasLoneSurrogate`), and the payload cloning (`structuredClone`); the IPC `get` (~40–50 ms
warm) runs in parallel with the render and is not the constraint.

**RE-EMITTED vs READ IN THE COMPILE (`npm run probe:open-slice`).** A CDP debugger breakpoint on
`Supervisor.runPass2AndFlush` (right after the survivor set is built) reads the flush's OWN values — the deployed
bundle and the upstream source are untouched. One nav-row click, three identical runs:

```
dispatch dirtied: 58 unique ids · census inTree 210 -> 223
flush 1: dirty 21 · survivors 19 · slice read  42 · live nodes 230
flush 2: dirty  4 · survivors  4 · slice read  18 · live nodes 234
flush 3: dirty 25 · survivors 23 · slice read  38 · live nodes 254
flush 4: dirty  9 · survivors  9 · slice read 211 · live nodes 224
flush 5: dirty 16 · survivors 16 · slice read  30 · live nodes  55 (a different space's supervisor)
TOTAL: survivors 71 · slice reads 339 · widest slice 211 of 223 live nodes
```

So the open EMITS **71 nodes** but the compile READS **339** — and **one flush reads 211 of the 223 live nodes to emit
9**. That flush is the union slice's provider-universe branch (`unionSliceFor`'s `needUniverse`: a survivor whose path
carries `target` anchors whose hub does not answer pulls in every node with source/duplex anchors), so its 9-node render
pays a whole-graph read. That is the single sharpest lever in the open path: read volume, not emit volume.

**PER-FLUSH ATTRIBUTION.** The same probe stamps the module's own steps (`window.__astroSteps`, an opt-in probe hook;
absent, one type check) so each flush names its step. One click's window: `renderAll` ×1, `renderNav` ×2, `renderCross`
×2, `renderStage` ×2, `authorStage` ×1, `paintView` ×7, `openDocument` ×1, and the foundation's re-emissions
`onPaneRendered` ×48 / `onStageRendered` ×13:

| flush | after | dirty → emitted | slice read | what it is |
|---|---|---|---|---|
| 1 | `openDocument` +114 ms | 21 → 19 | 42 | **the module's full repaint** (every pane list + the landing/stage visibility) — the click's turn runs it while the document `get` is still in flight |
| 2 | `paintView` +5 ms | 4 → 4 | 18 | the **tab + stage visibility + history line** update |
| 3 | `paintView` +7 ms | 25 → 23 | 38 | **the open's own paint**: nav current marker + Recent + the stage author (title/summary/view/edit/rich/diff) |
| 4 | `paintView` +35 ms | 9 → 9 | **211** | **the host's pane/zone composition** (`app-surface` + all 8 `pane-*` frames) — no module step; the whole-graph read |
| 5 | `paintView` +44 ms | 16 → 16 | 30 | the **foundation's operator/security panes** (toggles, module list, journal length) in their own 55-node space |

The 48 pane-render re-emissions per click are the foundation's D-461 re-emit-every-pane behaviour; the module's
`onPaneRendered` is a deliberate no-op, but the stage's handler paints 7 times (`paintView`) and each pane re-emission
is plumbing. The two levers stood: **flush 4's whole-graph read** (host composition) and **flush 1's full module
repaint**, which re-rendered every pane list on an open that only needed the nav marker + the stage.

**THE FULL REPAINTS WERE FIXED (app-side; targeted pane/stage applies only).** Four changes in `astrographer-app`:

1. **The boot paint moved off the first click.** The hydration completed before any render handle stood, so the deferred
   paint was charged to the first action's `begin` — the flush-1 19-node `renderAll` on the click. It now rides the
   FIRST stage render event, resolved through the event's own descriptor (`app.node`), once (the `pending` guard).
2. **A corpus delta repaints only what it can touch.** The tree (titles/folders/structure) and the history rows always;
   the search results only while a search is active; the cross-links and the stage only when the OPEN document is among
   the changed/removed ids (or the whole corpus was re-sent). The gnosis pane is not a corpus view and is never touched.
3. **The engine events paint the gnosis pane only** (`paintGnosis`), not the whole module.
4. **The tab's stage action paints the stage**, not `refreshAll()` (the hydration belongs to boot).

`renderAll` now runs ONLY at boot hydration and on the explicit Refresh button; every interaction path is a targeted
pane/stage apply. Measured after the fix:

| | before | after |
|---|---|---|
| DOM paint (click → title + 2 frames) | 196–213 ms | **90–102 ms** |
| script | 127–147 ms | **45–48 ms** |
| style / layout / paint+composite | 4–6 / 3–4 / 50–73 ms | 3.6–4.3 / 1.5 / ~36 ms |
| DOM nodes an open adds | 95 | **53** |
| flushes: emitted / read | 71 / 339 | **55 / 287** |
| clicks (`profile:click`, title) | 80–145 ms | 80–88 ms |
| module events per click | `onPaneRendered` 48 · `onStageRendered` 13 | **18 · 8** |

What remains is HOST-side, not an app repaint: the tab focus (issued at the start of the open, before the document
lands) makes the view/pane composition re-render — 12 emitted nodes reading **201 of 223**, plus the foundation's own
operator panes (16 / 30, its 55-node space). On provident-ssr **0.8.1** that read is unchanged and now shown to be
**closure-driven** (the `app-surface` subtree IS every pane and the stage), not the `needUniverse` branch the engine
patched — `D-501` in the upstream, recorded in `foundation-requests/FR-16-open-path-read-volume.md`.

**Re-measured on 0.8.1 with the model-only events quiet (`ctx.events.emit(..., {quiet: true})`, `D-500`):** DOM paint
**90–95 ms**, script **45.5–45.7 ms**, style 3.6–4.3, layout 1.5–1.6, paint/composite ~40; 53 nodes; the click's flushes
emit **55** / read **287** (the 201-read composition flush included). The quiet flag removes the pane/stage re-emission
from the module's DATA events; the click's 18 pane + 8 stage re-emissions come from the dispatch/tab turn, not from the
module's events.

**Final reading after the settings unit (2026-12-08, load ~1.7).** Click DOM paint **73.7 ms**, script **36.8 ms**, 54
nodes; `profile:click` **66 / 72 / 70 ms** — the fastest open-path reading recorded, on 0.8.1 with the targeted renders.

**Harness note (2026-12-08).** `profile-open-phases` now stamps the paint with a `MutationObserver` on the stage title
plus a wall-clock guard, instead of a `requestAnimationFrame` loop: an OCCLUDED window throttles rAF to zero, so a
frame-driven harness either hangs or reports `-1` while the click actually ran. In an occluded window the phase metrics
show script + nodes normally (**85.6 ms / 49 ms / 53 nodes** on the last sample) but style/layout read 0 because no
frames are produced — the style/layout split needs a visible window.

**`stateFrom` in detail (the pre-fix record).** It is the node's tree-state resolution (`prototype`/`unplaced`/`in-tree`/`destroyed`)
— a getter that, on **every** read, allocates a `Set`, scans the node's anchors for the state child, and walks
the parent-anchor chain to the root/component/content anchor (`node.js` ~596). The supervisor reads it repeatedly
per render (dispatch, compile, diff, emit). The replica has **206 live nodes**, a click **dirties 41**, and the
depth is ~6–10, so the click performs tens of thousands of anchor hops and thousands of short-lived `Set`s. The
state only changes on structural events, so it is a cacheable value that is not cached. **Why 41 compiles:** the
flush's pass-2 (`supervisor.js` `runPass2AndFlush`, ~706) compiles **once per dirty node**, and the app's open
dirties 41 nodes because `renderAll` re-mounts every pane forest and the stage (the measured dirty ids include the
nav/search/cross/history/gnosis lists, their rows, the stage pages and the tab rows) — 41 compiles × ~80 state
reads ≈ 3,280. **What produces them:** each compile's slice is not node-local — `focusedSliceFor` takes the
node + its **whole ancestor chain + every descendant**, and `compile(slice)` resolves the slice's states. The dirty
containers (nav/cross lists) and their rows are both in the dirty set, so the container's compile reads the rows and
each row's compile reads them again; the `left`/`stage` ancestors sit in every descendant's slice and are re-read on
every one of the 41 compiles. The overlap is the 3,280, and it is what a generation-keyed getter cache removes.
Filed as **D-33**. The consumer lever has landed: the open path uses `renderForOpen` — the tree
(marker + Recent), the cross-links and the stage; the search pane, the history forest and the gnosis status are
skipped. Dirty nodes **41 → 39**, open internal total **128 → 93 ms** warm (167 cold), real click DOM paint
**172–277 → 111–182 ms**; the remaining dirty nodes include the **ancestor chain** each authored root dirties. The
app's own work is 1–4 ms; the session write and tab focus run in parallel with the read. The 11 s-idle case adds a
wake-up to the read (110 ms vs ~197 ms cold) — D-31.

## 4. Known gaps (not built)

| Gap | Why | Next shape |
|---|---|---|
| **Rich text (HTML) editing** | **Built** in the module's own stage: an authored `contenteditable`, the DOM read on input (the handler gets no arg), a sanitizer, and the HTML stored beside the derived text body. The framework still has no HTML content binding (D-28 stays a docs finding). | If a framework-level HTML binding is wanted, that is a foundation feature; the module path works today. |
| **Gnosis engine** | The real service is external; the replica has no endpoint to declare. | `capabilities.services` + a real endpoint; the pane queries it through `ctx.service`. |
| **Tool breadth** | 78 module tools (72 in `astrographer-app`, 6 in `astrographer-template`): the node-level edit family (`edit_create_node`, `edit_delete_node`, `edit_set_edge`, `edit_merge_node`, `edit_split_node`), the document graph projection (`rag_list_nodes`, `rag_get_edges`), the corpus surface, retrieval observability (`rag_stream`, `get_query_audit_log`, `gnosis_stream`), the content-window template store (`template_get`…`template_reset`), the `gnosis.{document,wiki}` CRUD family and the `edit.batch` transaction (`edit_batch`). The display state is the `session` family. | Add tools/records as the app’s features grow; the foundation seams are landed. |
| **Corpus-in-a-family** | The corpus stays in the storage jail (no constraint hook); a family would enable the declared shape and the agent data route. | Move the writes to the realm store, migrate the storage corpus, decide the agent-write policy. |

**Implemented but operator/live-verified:** the settings section (the isolated overlay is not in
the main rendered-HTML read) and the directory/save dialogues (the native pickers cannot be driven
over MCP). The suite asserts their declarations and tools.

**Not gaps (closed or by ruling):** the runtime forest (FR-14), the event subscriptions (D-24), the
module activation status (D-26), the family shape/authority/lifecycle (D-3/UR-09), the
declared-address scope (D-468), the agent write route (D-469), the store listeners and
changed-source release (D-470), the guide drift (D-27), the documented internal MCP spelling (D-10),
the delta event payload, BM25 and the ranked pane search, the session/display family, the page diff
and the painted stage state, the native menu (declined; dialogs landed), and cross-module calls
(declined; the event bus is the route).

## 5. Verification matrix

| Check | Count | Command |
|---|---|---|
| Main suite (boot, panes + foundation chrome, tree/stage, search, editor + mode toggle, tools, filters, links/tags/stats, journal, export, aliases, persistence, activation status, render-surface ceiling, settings + session families, recent section + folder counts, journal shape, agent write + module-only refusal, declared addresses, store listener, BM25/ranked pane, settings/dialogue declarations, related/duplicate/append/move, dynamic folder headers, bulk/census/replace/health, line diff + stage diff, rich text, pane chrome + title content, pane placement read + agent move) | **701/701** | `npm run verify` |
| Fresh-session event battery (open, create, history, delayed event, rename, import, delete, delta payload) | **15/15** | `npm run verify:event` |
| Typecheck | clean | `npm run typecheck` |
| Build / deploy (foundation + modules) | clean | `npm run deploy` |
| Foundation boundary | 0 changes | `git -C ../Provident-Electron status --porcelain` |

Reproduce:

```sh
npm run deploy
npm run check
```

Both suites reset their own profile, so a repeated run is deterministic.

---

## 6. Risks and notes

- **Templated module halves.** `entry`/`client` are strings inside template literals; a single
  backslash is consumed by TypeScript. This is the failure D-26 named. The build
  compiles both halves before deploy; keep all backslashes doubled in those literals.
- **Event size.** `corpus-changed` carries the whole corpus (bodies included) so the client can
  repaint an agent edit without a round-trip. Cost is O(corpus) per mutation and per event; a
  large corpus would want a delta (or a changed-document id + a client read).
- **Runtime forest replace-per-parent.** The lists have no row ceiling; a render replaces the
  whole target (last render wins), and `mount` is replace-per-parent. The stage stays one authored
  page. This is the surface's stated shape, not a bug.
- **Search parity.** The UI and `rag_query` parse the same `folder:`/`tag:` grammar over the
  client mirror; the mirror is updated by the corpus event, and the tool is authoritative.
- **Journal durability.** The journal is bounded at 50 entries per module root. It is an audit
  trail, not an undo log. (The per-document undo/redo stacks that once sat in the shell's Document
  pane were retired in U7a — they were never a stage capability and are not to be re-implemented
  there; the host menu's `role: "undo"` is the browser's own undo on the rendered surface.)

---

## 7. Detail on the remaining items

After FR-14, D-25 and D-26, the remaining set is small and all of it is either one docs sentence,
one foundation decision, or app-layer work. None blocks the shipped replica.

| Item | Owner | Priority | Blocks the app? |
|---|---|---|---|
| D-27 — stale “not exposed” sentence | foundation docs | LOW | no |
| UR-09 — family shape/authority/constraints | foundation | MED | no (the corpus is module storage) |
| D-10 — internal `module:` spelling | foundation decision | LOW | no (the `rag.*` aliases are the app surface) |
| Settings section | app (seam landed) | MED | no |
| Gnosis endpoint | app + external service | LOW | no (honest unavailable) |
| Rich text | foundation (editing surface) | MED | no (markdown textarea) |
| BM25 / graph retrieval / audit | app (not blocked) | MED | no (substring + filters today) |
| Directory import / save | app (operator dialogs) | LOW | no |
| O(corpus) event payload | app (delta shape) | LOW | no (fine at this size) |

### 7.1 D-25 — resolved at `721b798` (guide correction)

The guide now states the contract: the builder is called once with no arguments and must
answer the stage page's non-empty page id; anything else is `template-stage-not-a-page`, with no
stage-table entry and no `stage-rendered`. It also states the settings fill region
(`settings-<module>-<id>`; frame `settings-section-<module>-<id>`; no value store). The replica's
`tab-view-current` answers `'stage-document'` and does render work only when a ctx is passed.

### 7.2 FR-14 A-3..A-8 — answered at `721b798`, adopted by the replica

`ClientHalfCtx.render` is the eleventh key: `pane(id).render(forest)`, `stage().render(forest)`,
`mount(parentId, forest)`, `withdraw(ids)`. The host prunes the previous forest and merges the
next through the same contribution/merge path in ONE document load; the engine's
`children`/placement block is untouched. A render is bounded to the caller's own declaration
(another module's pane is `render-foreign`, an absent one `render-target-unknown`); a top-level
node without its own id, a duplicate id, or an id that already stands is
`render-node-unaddressable`; a throw is contained (`render-threw`) with the previous paint
standing and the log naming it; deactivation or a changed client source withdraws everything the
module rendered. The rendered nodes are real graph targets (`list_targets`/`dispatch`/
`get_rendered_html`/`get_markdown`), and a synthetic click reaches the module's own action (A-8).

**The replica's migration.** The four list panes (documents, cross-links, search, history) were a
fixed 24-slot pool; they are now runtime forests. Each render replaces the pane body with the
current rows (ids `nav-slot-<i>`, `cross-slot-<i>`, `search-slot-<i>`, `journal-slot-<i>`); a row
carries its document/folder in `props`, and one action per list (`nav-row`/`cross-row`/
`search-row`) reads the clicked node. The stage is a **runtime page per open document** (CH-242/CH-243:
`tabs.open('document', {target,label,id})` → `focus` → `render.stage(pageId).author(forest)`), read and written
through the page-scoped handle (`stageHandle`/`stageEl`); the declared `doc-current` page is the landing/fallback. The main suite creates **30 documents past the old 24** and asserts
the 30th (`the tree has no 24-row ceiling`), so the structural limit is measurably gone.

**Two stated limits from the foundation:** `mount` is replace-per-parent like the pane/stage
targets; and a transient `clientAPI.apply` paint on a runtime node is re-loaded away by the next
composition exactly as on an authored node (`D-396`) — the module's next render paints again.
The second limit is what bit the runtime document adoption: the apply re-installs the AUTHORED (empty)
contenteditable, and the module's caret guard skipped the repaint, so the editor was blank over a non-empty model. The
replica therefore **reconciles** its DOM writes after the apply (`reconcileRich`: repaint only on drift) and refuses to
persist a blank DOM read over non-empty model html (SIXTY-NINTH); neither limit is a defect to file.

### 7.3 D-3 / UR-09 — the constraint is the shape; the route and lifecycle are landed

The replica has moved past “a family has no shape”: the shape **is** the store constraint the
module registers, and the record is **created by registering it**.

**How the replica does it**

- the declaration carries the root and durability only:
  `"families": [{ "root": "workspace", "durable": true }]` — no `record`, no placeholder;
- at the module’s first instant the client registers `workspace-shape` on `['workspace']` (a
  declared family root, so the scope is earned before the first write);
- the store asks the constraint at the registration instant; the absent record is the repairable
  arm, and the repair writes the default `{topK: 10}`; the second check passes and the record
  stands. A boot-only profile shows `"workspace":{"topK":10}` with **no separate creation step**;
- the same shape refuses a wrong type, and the repair’s default is the creation value.

**The main-store nuance.** The journal is a main-store record, and the main store’s constraint
scope is the addresses the activation has written (families are realm roots). So the activation’s
seed write comes first — that write is the record’s creation there — and `journal-shape` is
registered and shapes it. The realm settings record is created by the constraint registration; the
main record is created by the activation’s first write because the scope requires it. That is the
current main-store scope, not a missing shape declaration.

**Landed:** the agent write route (D-469) — a family declares `authority:module+agent`, an omitted
host follows the root, and the module’s shape still judges the write; the replica commits an agent
write at `workspace` and a module-only `private` family refuses it. And the **pair lifecycle** —
both halves now record the pairs their activation created and remove them on withdraw
(`removeConstraint`, multi-address pairs as the set they were added with); the host’s family repair
is untouched.

**The residual is closed:** a changed client source releases the module's constraint pairs and
store listeners at the replacement instant (`releaseModule`), and the guide §4.1 states it. And a
direct store **listener** now lets the module repaint on an agent write: the replica installs
`module:astrographer-app:store:workspace` and reads/repaints after the store's delivery, so an agent
`provident.data.write` at `topK:3` updates the UI to `3 of 4 results` (an invalid 0 is refused and
neither the value nor the UI moves). No family item remains.

**Not a gap:** a declarative `shape`/`placeholder` member, a host-compiled schema, or a separate
creation step. The constraint is the shape; the repair’s default is the creation value. The census
still carries the family declaration (root/durable/authority), which is the scope the constraint
and the agent route use.

The corpus remains in the module storage jail (no constraint hook); moving it to a family/store is
a separate design decision.

### 7.4 D-10 — the naming decision is what is left (LOW)

**Landed and re-verified at `87c294f`:** `publicTools` maps a declared tool to
`<appNamespace>.<leaf>` (`rag.query`, 20 aliases in the replica); the HTTP arm publishes and
calls dynamic tools/aliases over a real StreamableHTTP client (foundation
`tests/integration/mcp-surface/app-namespace.test.ts`; replica probe: internal listed, alias
listed, alias call reached the handler). So the old filing's two blockers are closed.

**Remaining:** the internal identity is `module:<name>.<tool>`; `:` is outside the SDK's
conforming name characters, so clients log a warning. The decision (UR-03 3c) is a conforming
spelling (`module.<name>.<tool>`) with the colon form as a read-only alias for one release, or
a documented statement that the colon is deliberate. The replica is unaffected because the app
surface is the aliases.

### 7.5 Declined rulings (not defects)

- **D-14 / UR-08 — cross-module calls.** `ctx.call` reaches only the caller's own module; the
  module **event bus** is the sanctioned inter-module route. The replica's answer is one
  full-stack module (`astrographer-app` = UI + tools + storage) so the corpus has one owner; a
  UI split across modules could coordinate by events but could not share the corpus directly.
- **D-9 (native menu) — declined.** The native menu is removed (`Menu.setApplicationMenu(null)`)
  and the menus pane is the app's menu; ten accelerators (Ctrl+Q/W/R, F11, …) do nothing. The
  **dialog half landed** (C-23: `file`, `save`, `directory`), and the replica declares a `file`
  picker for import. If an app needs a native command/accelerator, that is a new proposal, not
  a bug.

### 7.6 App-layer gaps (foundation seams exist; what the replica now uses and what is left)

- **Settings section — LANDED.** The foundation's `capabilities.settings` `{id, label}` plus the
  pinned fill region `settings-<module>-<id>` (`src/shared/settings-door.ts`,
  `settingsRegionIdOf`) is used: the app declares `{id:'search', label:'Search'}`, contributes a
  limit control under `settings-astrographer-app-search`, and the control writes the `workspace`
  family. There is no value store — the control and its handler are the module's, as the guide
  says. **Doc gap (unchanged):** the guide does not state the region-id formula (same class as
  D-25); the replica read it from `settingsRegionIdOf`.
- **Gnosis engine — CONNECTED.** `capabilities.services` declares the engine at
  `http://127.0.0.1:3788`; `scripts/gnosis-bridge.mjs` spawns ../Gnosis's `gnosis-server`, reads its
  one framed token line and injects the Bearer header (a module's `ctx.service` has no header
  position; it forwards `/engine/status`, `/rag/query`, `/rag/stream`, `/documents` and `/wikis`). The main half's
  `gnosis_status`/`gnosis_query` use the door, the pane paints the engine's answer, and
  `npm run verify:gnosis` (50 checks) proves READY + a query + **the stream's chunks** + **the mirrored corpus
  answering with a snippet** + the painted result + the audit rows. The corpus is mirrored by `gnosis_sync` (and before each query):
  create + update with a Content node and exactly one DocHead/DocEnd edge, incremental by a
  body/title hash. The tool door awaits an async handler (foundation CH-231 / D-493), so the query
  tool answers the engine's settled envelope and the pane paints the same value (the completion
  event is still emitted, so an agent-driven query repaints the pane).
- **Rich text — still open.** There is no `edit.batch`/contenteditable surface, so the markdown
  textarea stands. The **page diff is built** (`rag_diff` + the stage's Changes button) because a
  diff needs no DOM read: the module owns the bodies (its model + the body it fetched) and reads
  its own nodes' compiled state through `ctx.tree.getState`. Contenteditable/selection/paste
  sanitize remain the foundation ask.
- **Retrieval — LANDED.** `rag_query` ranks with BM25 (title ×3, `k1=1.2`, `b=0.75`), honours
  `folder:`/`tag:` modifiers and `limit`/`total`, and the pane calls it (the local mirror is the
  fallback). Graph expansion is `rag_related`; the durable journal is the audit trail.
- **Directory import / save — LANDED.** `directory` and `save` are declared and used
  (`import_directory`, `export_markdown_file`). **They open the operator's native picker, so the
  MCP surface cannot drive them**; the suite asserts the declaration and the tools, and the
  successful path needs a manual/live check.
- **Scale notes — the delta landed.** `corpus-changed` now carries `{changed, removed, journal}`
  for a tool mutation (the whole corpus only for the initial load), so the wire cost is
  O(change); the render is O(visible rows). The history pane shows the newest 8 rows (the store
  keeps 50).

### 7.7 D-27 — the stale “not exposed” sentence (LOW, foundation docs)

`docs/guides/modules.md` §3.1 ends the event/handle paragraph with *“A full dynamic
forest-replacement API is still not exposed; the event/handle path is the supported live repaint
surface.”* The next paragraph is the runtime forest surface (`D-464`). A reader who stops at the
first sentence concludes the opposite of the page. The fix is to replace it with the two-route
statement: the event/handle path is the live repaint surface for authored nodes; the runtime
forest is the full-control route for replacing a pane body/stage page. Foundation-owned, docs
only.

### 7.11 D-32 — a real click renders the whole graph; the dispatch tool diffs (**RESOLVED at `75340b1`, CH-225**)

**Resolution:** the DOM event path and the dispatch tool share one render strategy now; real-click paint is
**255 ms** first, **181 ms** after an 11 s idle, **174 ms** immediate (was 1949 / 1227 / 1209). The profile below is
the pre-fix record.

A page-side MutationObserver (`npm run profile:click`) measures the stage title's actual change: the first click
from the landing **1949 ms**, a click after an 11 s idle **1227 ms**, an immediate click **1209 ms** — while the
same open through `provident.dispatch` is **91 ms** (get 90 + paint 1). The click's CPU profile is a full render
(`diffMinimal` 390, `emitOne` 254, `emitElements` 212, `renderProducingProcess` 69 ms), i.e. the DOM event path
renders fully while the dispatch tool diffs. Filed as **D-32**; the pane/tools layout is correct.

### 7.10 D-31 — the document open's profile (client calls ~750 ms, main 2–13 ms)

Measured with `npm run profile:open` on a fresh profile: the direct MCP tools are **2–13 ms** and the app's paint
is **136–149 ms**. The broker journal puts the read's request and reply at the **same millisecond** (main at
`t0+58–74 ms`), while the client's promise resolves at `t0+~1000 ms`. Two whole opens before the stage migration: the first from the landing page **944 ms** (get 810 + paint 134);
the second, 3 s later, **260 ms** (get 125 + paint 133). After the stage moved to `ctx.render.stage().author`:
**813 ms** first (get 811 + paint **2 ms**) and **91 ms** second (get 90 + paint 1) — the app's paint leaves the
open path; the cold first dispatch (~800 ms) remains. The after-idle report (Home → Architecture after reading)
measured **382 ms** after a 12 s dwell and **73–75 ms** with the client's no-op `requestAnimationFrame` keep-alive
(the first open from the landing still pays the ~800 ms cold dispatch). The profile of an open splits between the runtime's first render frames
(~900 ms of CPU: `stateFrom`, `diffMinimal`, `emitOne`, `emitElements`) and `(idle)` waiting on the client-call
IPC. So the open's 800 ms is the **cold first turn**, not the document call. The open path now
runs the session write and the tab focus **in parallel** with the read, which took the internal total from
**1654 ms to ~940 ms**. A CPU profile of the first dispatch (`npm run profile:dispatch`) puts the cost on the
runtime's full render — `stateFrom` 447 ms, `diffMinimal` 382 ms, `emitOne` 255 ms, `emitElements` 202 ms — while the
second dispatch is 33 ms; the tool/data path is 7 ms at the door. Filed as **D-31**.

### 7.9 D-30 — a module can disable the framework's pane affordances (RCA)

**Repro.** Same foundation build, whole-dist refresh, fresh profile; seed only `menus` → the pane grip,
drops, strip and collapse all carry listeners. Add `astrographer-gnosis` (client-only) → still wired. Add
`astrographer-template` → still wired. Seed **`astrographer-app`** (entry + client) → every pane's listeners
vanish, **the foundation's own `menus` pane included**; only the envelope-authored zone strips survive.

**RCA.** (1) The boot install runs after the first envelope load, over the panes present then. (2) A
full-stack module's client frame arrives in a later batch (its main half is activated first), so with it
present no pane is composed at install time — not even the foundation's. (3) The late composition composes
the chrome but `composePaneTemplates` registers `hostTemplates` only when its own contribution added nodes;
already-composed templates add none, the census answers `no-container`, and (4) `startPaneMove` is not re-run
because it is gated on `census.added.length > 0`. (5) The late document reload additionally detaches the
JS-installed listeners; authored handlers survive, which is why the zone strip still works.

**Why it must be a framework fix.** A module's *shape* must not be able to switch off framework-owned chrome;
the menu pane is proof the loss is not scoped to the module that triggered it. The invariant: every composed
pane is wired, regardless of registration order or module shape, and the wiring survives any document reload.
Fix shape and the required regression are in `DEFECTS.md` D-30.

**Resolved at `878f259` (CH-218).** Measured live at `099c6fc` after a whole-dist refresh and a fresh profile:
the zone strip drag widened `#left` 120 → 180, the `pane-doc-nav` grip revealed its drop (90 × 520) and the
drag moved the pane `pane-in-left` → `pane-in-right`, and the foundation's own `menus` pane is wired. The check
is now `npm run verify:panes` (4/4: chrome present, zone strip resizes, grip drag moves right, return drag puts
it back) so the regression is guarded without the node suite. The
client-only UI split is not required. The synthetic gap (D-29) remains: the controls still carry
`handlers: []` and `provident.dispatch` on a drop answers `results: []`; the realm `panes` record is the agent
route.

### 7.8 Suggested order

1. **Settings section + directory/save dialogue** in the replica — app-layer; the seams and the
   region id are documented, and no foundation change is needed.
2. **UR-09 families** — when a foundation-owned, agent-visible document record is wanted.
3. **D-10 3c naming decision** — cosmetic for the app, noisy for strict clients.
4. **D-27's one-sentence guide correction** — remove the stale "not exposed" sentence.
