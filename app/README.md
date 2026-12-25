# Astrographer as modules — on the untouched Provident-Electron foundation

This project is an **attempt to replicate the Astrographer app as modules** loaded onto
the adjacent `../Provident-Electron` foundation **unchanged**. The deployed artifact source is the **published
`provident-electron@0.7.0`** (`node_modules/provident-electron`; `[deploy] artifact source: the published package`, and
`runtime/main/main.mjs` carries `version: "0.7.0"` at `:34274` — FOUNDATION-UPDATE HUNDRED-AND-SIXTY-THIRD, adopted `2026-12-24`:
pack sha256 `7a66bc2c…d01070d4`, **30 entries**, **1,843,818 B**, published `2026-12-24T23:00:13.344Z`; the foundation tree at HEAD
`dfb74898` packs to **the same bytes — zero differing files**; it is the **Astral–Firmament parity set**, Stages A–G plus the two new
`dist/types/{astral-contracts,refusal}.d.ts` (750/91 lines) and one new guide, `docs/guides/astral-parity.md` (256 lines) — the other six
guides byte-identical; **and the adoption is NOT clean: the double gate ran twice and BOTH runs FAILED** (`GATE: FAILED — display-1
display-2 rich` / `GATE: FAILED — display-1 display-2`), because `P30-C2c` reds on **4 boots of 4** — the device-metrics clear no longer
restores the window's own `980` (`D-136`, HIGH, upstream) — while `rich` red once on the slow-leg band's second shape (`D-133`
annotation)). ⟨**The `0.6.0` deployment this replaces is HUNDRED-AND-SIXTY-SECOND, kept as filed below in this paragraph: pack sha256
`92f65a68…d2b57933`, **27 entries**, **1,795,588 B**, `gitHead` `e13be2f0`, published `2026-12-24T01:17:19Z`, `^0.6.0` installed and
deployed from the published package, composed `0.6.0` at `app/runtime/main/main.mjs:34272`, double gate `1923 s`/`1650 s` with **18 legs,
17 green both**.⟩** The `0.5.1` deployment it replaced is the reading kept as filed in this paragraph: published
tarball sha256 `d5edb0f8…6f5a24c29`, **26 entries**, its `package.json` `0.5.1`; the **publish commit** `0cb1bbf0` (tag `v0.5.1`)
(`CH-356 — FR-30: the host-capability bridge contract is published (0.5.1 prepared)`) packs to **the same sha256** — **zero
differing files** — and **`dist/` differs from `0.5.0` in three files, one line each** (the inlined version string: `main.mjs`
57,512 lines in both, **no line number moved**); it is a **documentation-only patch** whose new page is
`docs/guides/capability-bridge.md`, `files` still carrying `docs/guides`). ⟨**The `0.5.0` deployment it replaces is
HUNDRED-AND-SIXTIETH, kept as filed below in this paragraph: published tarball sha256 `b92978dc…c4931461`, **25 entries**, its
`package.json` `0.5.0`, published `2026-12-23T07:49:19Z`; the foundation tree at HEAD `ee07301d` packed to
`065eea25…328a2be6`, also **25 entries**, and `diff -rq` of the two extracted trees differed in **exactly ONE file — `README.md`**
(the tree's post-publish reading) — with `dist/` byte-identical against that tree but NOT against `0.4.3`: the RELEASE delta
`0.4.3 → 0.5.0` was **eight files / 2,662 changed lines**.⟩** The `0.4.3` deployment it replaces is
HUNDRED-AND-FIFTY-NINTH (published sha256 `ec05c21a…2c3d7e8d` = **the same sha256** as a pack of the foundation tree's own `dist`
at HEAD `7cff6eee`, 25 entries, `cmp`-identical, so NO one-file delta that time), the `0.4.2` deployment it replaced is
HUNDRED-AND-FIFTY-EIGHTH, the `0.4.1` HUNDRED-AND-FIFTY-SEVENTH, the `0.4.0` HUNDRED-AND-FIFTY-FIFTH, and the `0.3.0` before that is
FOUNDATION-UPDATE HUNDRED-AND-FORTY-SEVENTH / P31, registry `gitHead` `b3dd10a4` = `CH-325`, `dist.fileCount` 24, tarball sha256
`d9617dc8…`), a production build that excludes the sample module and
ships the foundation's `menus` + `workspace` set. (The `0.3.0` VENDORED BRIDGE that carried P30 — a `file:vendor/…` tarball while the
release was still 404 at the registry — is retired, proven byte-identical to the published tarball before deletion; and the `0.2.1`
(`a6243415` = `CH-319`), `0.2.0` (`6af5c5a`), `0.1.11` (`7d68d83`), `d16ae12`/CH-240 and `0.1.10` (`7863a53`)
deployments are historical.)

**The `0.5.1` double gate** (`bash scripts/gate.sh`, run 1 on a wiped profile + run 2 `GATE_KEEP_PROFILE=1`; summaries
`/tmp/opencode/gate-051-summary{1,2}.txt`): **run 1 ended `GATE: FAILED — rich`** (sum of the leg totals **3141 s**) and **run 2 `GATE: FAILED — verify rich
template`** (sum of the leg totals **3043 s**). **GREEN on both runs:** battery-exit 8 · typecheck · paths 25 · corpus-unit 155 · gnosis-unit 73 · release 45 ·
cascade-persist 11 · event 16 · panes 9 · **display-1 30 and display-2 30** (`P30-C2c` did not appear — `D-130`'s clean-boot reading) ·
gnosis 146 · engine-lifecycle 16 · **check 1158 exit 0** (wiped, then kept). **`verify` 893 GREEN on run 1** and 892 on run 2 (one row,
a retryable `realm-timeout`). **`auth` 22/22** (where `0.5.0` read 15 then 22 — `D-131`). **RED on both runs: `rich` 220/225**, the five
`D-95 live` record-save rows at the same line numbers — **`D-133`**, OPEN / TRIAGE, our side. **`template` green on run 1 (15) and RED on
run 2 (6)** — **`D-94`** reproducing (`realm-timeout` ×3, then `TypeError … reading 'slice'` at `verify-template-persist.mjs:93`). **No leg
that read `fail` is called green here.**

**The `0.5.0` double gate** (`bash scripts/gate.sh`, run 1 on a wiped profile + run 2 `GATE_KEEP_PROFILE=1`): **both runs ended
`GATE: FAILED`** — run 1 `— verify auth display-1 display-2`, run 2 `— verify display-1 display-2`. **GREEN on both runs:**
battery-exit 8 · typecheck · paths 25 · corpus-unit 155 · gnosis-unit 73 · release 45 · cascade-persist 11 · event 16 · panes 9 ·
**rich 225** · gnosis 146 · **template 15** · engine-lifecycle 16 · `check` 1,158 (exit 0, no verdict by design). **RED on both
runs:** `display-1`/`display-2` **28** each (`P30-C2c`, both boots — `D-130`) and `verify` (**354** passes on run 1, **892** on run 2, ONE
fail in run 2 — *"the
journal is a main-store record"*); `auth` **15** on the fresh profile and **22** on the same-profile run (`D-131`). ⟨**CORRECTED `2026-12-23` (`R-11`)**: this read *"`verify` (**892** passes, ONE fail, …)"* as though 892 were the figure on both runs; run 1 read **354** (`gate-050-summary1.txt`; run 2's 892 is `gate-050-summary2.txt`), and run 1's detail was lost to the overwritten log. **The difference is not diagnosed** — run 1 took 479.1 s to read 354 checks against run 2's 239.7 s for 892, which argues for **timeouts/retries**, not a truncated suite (`FOUNDATION-UPDATE.md` item 6(b)).⟩ Every figure is
an APP/assembled reading, and nothing in this release is consumed by our authored surface (`FEATURE-MATRIX` §2a(ix)).

No file under the foundation's git tree is edited: its own `npm run build:foundation` is
invoked, its `dist/` is copied into `runtime/`, and this project's module manifests are
added to the directory the boot seeds.

Read [`FOUNDATION-UPDATE.md`](FOUNDATION-UPDATE.md) for what the update landed, what the
replica now uses, and the findings; the current defect/gap handoff is
[`BUG-REPORT.md`](BUG-REPORT.md). The full gap list is [`DEFECTS.md`](DEFECTS.md);
the capability result is [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md); the drafted foundation
requests are [`foundation-requests/ (foundation) and engine-requests/ (the Gnosis engine)`](foundation-requests/README.md), with the follow-up
[unblock set](foundation-requests/unblock/README.md) for the remaining blockers.

```
modules/
  shared/                    the authored corpus seed + the id vocabulary, the foundation pane shape
  astrographer-corpus/       the corpus family, links/tags/folders, journal address, the documents/
                             cross-links/history panes (+ the main-half corpus tools)
  astrographer-retrieval/    rag_query (BM25), the query audit family, the search result list
  astrographer-gnosis/       the engine panes (query/status/documents/wikis) + the engine tools
  astrographer-template/     the content-window template STORE + pane (one durable record)
  astrographer-shell/        the workspace/session families, settings pane, tabs/landing wiring,
                             the stage's mode (its ONE writer)
  provident-stage/           the stage shell: title/summary/mode line/status, the page frame, the
                             mode routing, the authored editor arms (generic, reusable)
  provident-editor-markdown/ the markdown surface (rendered + source arm) — generic, owns no data
  provident-editor-html/     the html surface (rendered + source + read arm), the sanitizer's owner
  provident-graph-view/      the graph page (canvas + HUD), corpus/engine clusters — generic
scripts/                     deploy / start / verify / typecheck / reset
runtime/                     deployed foundation artifacts (gitignored)
```

`app.modules.json` is the deployed-set record (`workspace` is disabled); `npm run modules` builds the nine
manifests into `dist/modules/`, `npm run deploy` composes them into `runtime/modules/`.

## Why the app used to be one full-stack module (pre-split, kept for history)

**Superseded by the modular split** (`SPEC-modular-split.md`, all units landed 2026-12-14): the app is now the nine
modules above. The paragraphs below explain the pre-split rationale and no longer describe the build.

## Quick start

```sh
npm run deploy      # npm run build:foundation + app modules + runtime assembly
npm run preflight   # the boot gate: bare-import resolution + a 15s live boot (runs before every battery)
npm run gate        # THE GATE, EVERY LEG UNDER A BOUND (D-111): `scripts/gate.sh` runs each battery through `scripts/battery-run.mjs`, which asserts a VERDICT line, an exit within 30 s of printing it, exit-code agreement, and a wall-clock bound (default 900 s; `check` 1800, `rich` 1500, `display`/`gnosis` 1200, the rest 600/300). A hang is a red row in 30 s, not a lost night
npm run verify:battery-exit # THE HARNESS'S OWN PROOF (7 rows, engine-free): a passing battery is accepted with its code and summary→exit time; an honest red stays red; **a battery that prints `ALL CHECKS PASSED` and holds its loop open is KILLED at the grace bound and named** (the D-111 defect); a verdict/exit disagreement believes neither number; a green exit with no verdict is not a pass; a no-verdict leg's code IS its verdict; a battery wedged before any verdict dies at its bound (exit 124)
npm run verify:paths  # the path audit + the retired-name guard (24 checks; 25 was the as-filed figure — the +6 of P30 added five rows, corrected 2026-12-18 in the doc review): every path resolves inside the repo, and the declared provident-electron RANGE is proven against the INSTALLED (published) artifact
npm run check       # the FRESH-PROFILE gate: preflight (live boot) + verify:paths + typecheck + the main suite (881) + corpus-unit (155) + gnosis-unit (73) + event (15)
npm run verify:auth # THE CREDENTIAL TIER, MEASURED ON THIS APP (20 rows): the guest tool set (3 provident.* names) vs the bearer's (22) over HTTP, `allowGuest` opt-in, the named 401s
npm run verify:release # THE 0.3.0 CLAIMS, DECIDED BY MEASUREMENT (44 rows, two boots): FR-22's atomic write/observable refusal, FR-23's three render seams + P30-B1/B2/B3, FR-24's scoped + persisting + audited agent tokens, the unpainted bearer and the named 401s
npm run verify:panes # the LIVE pointer check (8 rows, needs a display): grip drag + zone-strip drag, and — since `0.4.3` (D-609) — the MID-GESTURE rows `PANES-ZR-0`/`ZR-1`/`ZR-2`, which read the boxes WHILE the zone preview is what the layout shows (strip tracks the pointer, the stage/arrangement gives the same 40 px, the opposite zone stands, the release moves nothing)
npm run verify:gnosis # the LIVE engine check (145 PASS rows): bridge + status + query + mirrored corpus + the three engine panes + the CRUD family + the fact write/reads, the reverse filters, the UPDATE/DELETE lifecycle and `fact-home`, the batch-preview rows (the `/batch` arm's positive/exactness/preview-only guard, P7 and P15), and — since the ENGIINE COMMIT ARM — four commit rows: the bridge's opt-in positive and THREE COMPOSED rows that drive corpus → module → bridge → engine for real (a default deployment's named refusal and its re-committable bundle, then an opted-in commit whose receipt lands and whose text the engine holds) (needs ../Gnosis built at ER-02's `ed6362b`)
npm run verify:gnosis-unit # the ENGINE-FREE module rows (73): the D-98 sync rows, the batch PREVIEW rows, the two `batch.rs` harness-fidelity rows, the two argument rows, the PREPARE rows (§10.2), the POL rows (§10.1), the two BRIDGE admission rows (the `/batch` switch's truth table, driven through the pure `scripts/bridge-admission.mjs`), the eight GCOMMIT rows (the commit door: the envelope, the receipt, the op-level shapes, `batch-partial`, the three-shape discriminator, 401, the timeout word and the never-invent-a-base refusal) over a SCRIPTED `/batch` arm written to `src/wire/batch.rs`, the ten CRUD-NAMES rows (D-106: a refusal names its cause — the door's word, the engine's auth tier, the engine's operation refusal, and the five ADVERSARIAL arms: a 401 whose body is a bare sentence, a plain-text 401, a host `bridge_*` body, a string `error`, and an envelope with no `result`) and the four BRIDGE-LIFECYCLE rows (D-107: the framed credential injected and re-read, a `SIGTERM`-ignoring child still reaped, a host that dies with NO signal not orphaning the engine — driven against `scripts/fixtures/fake-engine.mjs`)
npm run verify:template # the durable records across THREE boots: the template store + the workspace settings (the default document opens, the saved mode seeds the editor)
npm run verify:display # the per-document display state (caret/scroll) over MCP + CDP, and the layout page rule (P30-C), measured TWICE IN ONE RUN (D-108): run 1 on a fresh profile, run 2 on the SAME profile after run 1's app is PROVEN gone (`P30-C5`), with `P30-C0` reaping a leftover and `P30-C6` proving run 2's browser is a different process. The caret rows run on the fresh boot only — a SECOND session over a standing profile loses the restore (D-109, parked with its evidence)
npm run profile:open # profile a document open (get / paint / session / tab timings)
npm run profile:dispatch # CPU-profile the first dispatch (aggregates self time by frame)
npm run profile:click # time a REAL click's DOM paint (first / after-idle / immediate)
npm run profile:open-phases # ONE open click: paint + script/style/layout/paint split (+ --cpu for frames)
npm run probe:open-slice   # COUNT one open's flushes: dirty / survivors (emitted) / union slice (read)
npm start           # run it for a human; MCP on http://127.0.0.1:3799/mcp
```

`PROVIDENT_FOUNDATION=/path/to/Provident-Electron` points at another checkout.
`PROVIDENT_APP_PORT=3800` changes the port. `PROVIDENT_APP_NO_SANDBOX=1` adds
`--no-sandbox` in containers. `npm run verify:event` runs only the fresh-session event
battery. `npm run reset` drops the app profile (the seed is idempotent by module name; bump
the version or reset after changing a module).

Both variable names are the APP's own (`R1`, 2026-12-16): the demo-era `PROVIDENT_DEMO_*`
spellings are gone with **no back-compat alias** — this is a production build, and
`npm run verify:paths` fails by name if either old spelling reappears under `scripts/`.
`npm run check` passes from a CLEAN profile (`rm -rf profile && npm run check`): the corpus
write gate's one bounded retry absorbs the shell's coalesced trailing save, so no seeding
step and no settling boot is needed.

**RUN EACH BATTERY BY NAME.** `npm run check` is an `&&` chain and `verify.mjs` exits 1 on **D-92 item 3** (the
`rag_replace_in_corpus` row, whose needle the profile's own history removes), so everything after it — `verify-corpus-unit`,
`verify-gnosis-unit`, `verify-event` — does **not** run in a `check` that aborts there. A pass therefore **names every battery it
invoked**: `npm run verify:corpus-unit`, `npm run verify:gnosis-unit`, `npm run verify:gnosis`, and the rest, one instance at a
time, each shut down before the next.

## What the replica does

| Surface | Behaviour |
|---|---|
| **Window layout** (tiles) | the published `tiles` module's `WINDOW_TREE` — `window` → `top` / `arrangement` (`left`, `stage`, `right`) / `bottom`, with the chrome lanes declared at their child order; adopted and asserted (the layout is declared, not inherited) |
| **Documents** pane (left) | a runtime forest painted on every model change (no slot ceiling): folders, documents, current row; click to open |
| **Document tabs** (strip) | a runtime row per document (`tabs.open('document', {target, label, id})` under the declared `document` key), focused on open, its own stage page authored for that document — several documents stand at once; the declared `Document` row is the landing/fallback page |
| **Links** pane (left) | a runtime forest of the open document's outgoing links |
| **Settings** pane (right) | the search top-K, the default document the stage shows with nothing open, and the editing mode — persisted in the `workspace` family; the default opens on the next boot |
| **Search** pane (right) | a runtime forest of result rows over the durable corpus; `folder:` / `tag:` modifiers, a result count, a persisted result limit, and **Open tab** — the module's declared `Search` template opens as a real tab whose stage page paints the query, its count and rows (a row opens its document); the tool also answers **graph mode** (hop expansion) with citations and a hop trace, and the reference's `filters` object (`documentPathPrefix`, `tags`) |
| **Template** pane (right) | the store's `code.template.*` surface: edit/validate/save the `{root}` layout, add/drop zone containers, reset to the reference default, reload; the record is durable (a second boot reads it) |
| **Gnosis Query** pane (right) | the full query surface over the **connected engine**: READY, the ranked answer, or the honest refusal; the corpus is mirrored by `gnosis_sync` |
| **Gnosis Status** pane (right) | the engine's READY state, version, subsystems and durability, with a Refresh |
| **Gnosis Documents** pane (right) | the engine's document list (id · state · revision), a title input + Create, and Publish/Unpublish/Archive/Delete on the selected row; an agent's CRUD call repaints it |
| **Gnosis Wikis** pane (right) | the engine's wiki list, a name input + Create, and row selection |
| **Stage** (foundation `stage` id) | a single module-rendered document view (title, summary, body, editor, status) plus the landing page; the module paints the document it holds |
| **Document page** (`provident-stage`, page `stage-doc`) | the operator's document, owned by the stage module. Three modes decided by the persisted `workspace.stageMode` (settings pane): **read** (the rendered, sanitized document — not editable), **markdown** (the rendered WYSIWYG surface; typing edits it in place and the markdown model is serialized back), **html** (the sanitized contenteditable). Each editing mode has an optional **source arm** (raw markdown / raw html) behind the page-local `surfaceMode` toggle. Edits reach the corpus through the shell's `save`/`save-result` route, re-sourced from the editors' `editor-changed` reports, and a **mode switch is a ROUTING change, not a write**: a markdown document's html arm is the UP-CONVERSION of its text (a markdown save carries the body only, so the record's html is empty by design), and an empty document may never overwrite a standing one on any door (`blank-over-content`). **No undo/redo** — that was the shell's pane, never the stage's (DECIDED: not to be added; the host menu's `role: "undo"` is the browser's own undo on the rendered surface) |
| **Event repaint** | an agent `create`/`rename`/`import`/`delete` repaints exactly the panes the delta can touch (tree + history; search while a search is active; cross-links + stage when the open document changed) with no click: the model updates on `corpus-changed` and the module paints those panes (D-23/D-24 resolved; no watchdog, no full repaint) |
| **Runtime forest** | `ctx.render.pane(...).render(forest)` replaces each list's body with authored nodes (D-464/FR-14 A-3..A-8); the rows are real graph targets (`list_targets`/`dispatch`), and a synthetic click reaches the module's own action |
| **Retrieval** | `rag_query` ranks with **BM25** (title tokens ×3, `k1=1.2`, `b=0.75`) and returns a `score`; the pane calls the tool for its page and the local mirror is only the fallback; a title match outranks a body mention |
| **Delta events** | a tool mutation emits `{changed, removed, journal}`; the client merges by id, so a mutation is O(change) on the wire |
| **Session family** | a declared realm family (`session`, durable, module-only) holding `{current, display}` — U7b moved the tree's VIEW state (`collapsed`, `recent`) to the corpus module's own module-only `corpus-view` family (an old record's `session.collapsed`/`session.recent` are tolerated but never written again); the `session-shape` repair seeds the default, and the boot restores the last/saved document (two-boot probe). The tree's **Recent** section (five newest) and its folder fold are the corpus module's; **`display`** is the per-document caret/scroll stamp the editor restores on reopen |
| **Settings section** | `capabilities.settings: [{id:'search', label:'Search'}]`; a limit control under `settings-astrographer-shell-search` writes the `workspace` family (the operator overlay is the verification surface) |
| **File dialogues** | a `file` import, a `directory` import (`import_directory` walks the picked root for `.md`) and a `save` export (`export_markdown_file`); the pickers are operator-driven |
| **Store listener** | `ctx.store.listen('module:astrographer-shell:store:workspace', [['workspace']], 'workspace-changed')` + `register((address,name) => …)`; the channel owns the store body, the module's handler is a `store-changed` subscription, and an agent `provident.data.write` repaints the UI (D-470/§4.1) |
| **Settings family + shape** | a declared realm family (`workspace`, durable, `authority:module+agent`) whose **existence is enforced by `workspace-shape`'s repair** — the default `{topK:10}` lives in the repair; the agent's `provident.data.write` reaches it (and the shape judges it), while a module-only `private` family answers `read-only`; Reset restores the default |
| **Declared addresses** | `capabilities.addresses: [['astrographer-journal']]` — the main-store journal is the module's declared record (D-468); a write outside the set is `store-foreign` |
| **Journal shape** | the main-store journal is validated by `journal-shape` (a JSON array, ≤50 entries, typed fields, D-467); `journal_append` appends a note through the constraint, and a malformed entry is refused with the constraint's message |
| **Render handle** | the module resolves the host's `pane-rendered`/`stage-rendered` descriptor with `ctx.node` for the stage paint; the render-path clone is gone (CH-189/191) |
| **History** pane (bottom) | the durable audit journal as a runtime forest, newest first; repaints on the same event as the tree and stage |
| **Render pipeline** | CH-221/CH-222: rows are `mount`ed under each pane's declared list body (the space the pipeline replaces), the stage is one `ctx.render.stage().author` forest, controls stay beside the lists, and the pipeline's render event is the only repaint path (no `onRender`, no document loads). A no-op `requestAnimationFrame` keep-alive avoids the after-idle wake-up on the next click |
| **Storage** | the corpus persists at `<userData>/modules/astrographer-corpus/corpus/corpus.json`; the audit journal is a **main-store record** at `['astrographer-journal']` in `provident-profile.json` (D-467) |
| **Document tools** | **retired with the shell's page (U7a, `2026-12-15`)**: the `pane-editor` ("Document", top zone) held **Edit mode / Undo / Redo / Changes** and the status line; the pane, its controls and the undo/redo stacks are gone, the mode's door is the settings pane, and `rag_diff` remains the agent's diff route |
| **Services** | `capabilities.services: [{name:'gnosis', endpoint:'http://127.0.0.1:3788', methods:['GET','POST'], lifecycle:{…}}]` — **the DECLARATION now carries the engine's LIFECYCLE** (`provident-electron@0.4.0`, FR-25): `command` `~/.cache/gnosis-local/target/debug/gnosis-server` (absolute, `~`-expanded by the host, never a runtime string), `args:['--port','3788']`, `cwd:'userData'`, `ready:{probe:'http', path:'/engine/status', timeoutMs:15000}`, `stop:'sigterm'`, `restart:{max:2, backoffMs:500}`. **The HOST starts it, gates on readiness, supervises restarts and stops it on quit** — but only when the OPERATOR enabled it: `<userData>/provident-services.json` (0600, read once at boot) must carry `enabled:true` **and** `approved` = the digest of the EFFECTIVE config; a mismatch is `approval-required` with the expected digest logged. **`0.4.0` had no approval UI; `0.4.1` has the HOST's** (its isolated **Auth settings…** panel's Services section, behind the admin-gated `provident:services:policy` IPC) — and it is **renderer-only**, so a MODULE still cannot reach it (D-105, re-measured: FEATURE-MATRIX §2a(vi)). This app therefore still captures the host's own digest (`scripts/lib.mjs`'s `approveService`), and the deployment's step is a ROW now (`verify:engine-lifecycle` `A1a` the refusal → `A1` the act → `A2` the green boot). The approval INPUT did not change in `0.4.1`: the same effective config answers the same digest (measured A/B), so a digest captured under `0.4.0` still stands. `port` is deliberately OMITTED: 0.4.0's `port:{from:'allocated'}` is per-module and TWO modules declare `gnosis` (this one and `astrographer-retrieval`'s fan-out), so an allocated `${PORT}` would strand the second declarer. **`0.4.2` INJECTS THE CREDENTIAL — it is a DECLARATION member, so the DIRECT SPAWN is the production form and the operator's adapter override is DELETED** (FR-27 §1, `capture`): `capture:{from:'stdout', prefix:'gnosis-server: transport token: ', header:'Authorization', scheme:'Bearer'}` in the DEPLOYMENT's entry (`provident-services.json`'s `override.capture`, written by `approveService`, covered by the approval digest — a MANIFEST capture would refuse the operator's `mode:'remote'` redirect this app's live battery uses, D-116; the manifest keeps the engine's `lifecycle` at `modules/astrographer-gnosis/index.ts:3115`; the host's grammar at `dist/main/main.mjs:37462-37470`, admission `:37663-37667`, a permanent observer armed at every start `:39635-39648`/`:39687`, the door at `:39893-39903` ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`**: grammar **`:37496-37505`**, admission **`:37822-37826`**, observer **`:41127-41141`** armed at **`:41179`**, door **`:41400-41406`**; the `0.4.2` addresses are kept as filed⟩ with an operator `auth` still WINNING and a not-yet-captured request `service-auth-unavailable`, the value redacted at `:39512` and absent from every event/`state()`/`status()`). The capture is INDEPENDENT of `ready` — the shape the filing needed, because this engine prints its credential BEFORE it binds. **The engine's embedding provider is the OPERATOR's and the declaration names it** (`lifecycle.env`: `GNOSIS_SERVER_OLLAMA_URL` `http://127.0.0.1:11434`, `GNOSIS_SERVER_OLLAMA_MODEL` `embeddinggemma-2:270m`, a 5 s probe bound because the provider call precedes the token, D-43): the engine's state is the projection of that probe — ABSENT is `Unavailable` (every query refuses `engine_unavailable`), UNREACHABLE is `Degraded` (lexical work continues), REACHABLE is `Ready`. `npm run verify:engine-lifecycle` measures the whole chain from OUTSIDE the app, on a fresh profile with NO bridge started by any script: `A3a` `gnosis_sync` mirrors (`sent:5`), `A3b` a query answers, `A3c` a fact read answers a page, `A3d` a bare request from outside the app is STILL `401 unauthenticated` (the control that the greens are the injection), `A3e` the credential in no line of the app's output, `A7` the battery's own embedding fixture stopped. The quit inverse (FR-27 §2) is the FOUNDATION's now — `stopServicesThenExit` at both stdio arms and the fatal catch — and row `A5` measures it on the act that orphaned an engine in `0.4.0`: the pid is gone after the MCP client closes. `scripts/gnosis-bridge.mjs` STAYS as the TEST-ONLY transport (`verify:gnosis` boots it; `verify:gnosis-unit` drives its inverse rows) and its own inverse is unchanged (bounded grace → `SIGKILL` → exit when the child is reaped, D-107). The main half still calls the engine through `ctx.service`; `scripts/gnosis-bridge.mjs` is the consumer transport host (it spawns the engine, reads its one framed token line and injects the Bearer header, and forwards `/engine/status`, `/rag/query`, `/rag/stream`, `/batch` (exact match — since `batch-preview-1`), `/documents`, `/wikis` and — since E1c — the exact `/graph/facts` write path. **`/batch` is admitted as a PREVIEW only** (`payload.dryRun:true`) unless the deployment starts the bridge with **`PROVIDENT_ALLOW_BATCH_COMMIT=1`**, which admits an EXPLICIT `payload.dryRun:false` (the wire's silent default stays refused; a non-POST is `bridge_method_refused`, the commit refusal is `bridge_commit_refused` naming the env). The decision is one pure function, `scripts/bridge-admission.mjs`. The same env variable is how the bridge reuses an engine store: `PROVIDENT_ENGINE_STORE=<path>`) |
| **Gnosis corpus mirror** | `gnosis_sync` / the query path push each document into the engine (create + update with a Content node and one DocHead/DocEnd edge), incrementally by body/title hash, so RAG answers over the replica's corpus |
| **Fact lifecycle (ER2, 2026-12-17)** | `gnosis_fact_create {wikiId?, documentId, nodeId?, factKey, value, citations, authorship?}` → `POST /graph/facts` (`createFact`, ER-01W W1 `13f9fda`) — the optional `nodeId` is the fact's **HOME node** and is FORWARDED since ER-02's W1 (`ed6362b`): it must resolve INSIDE `documentId`, and an omitted one keeps the engine's derived `fact-<factKey>`. `gnosis_fact_update {wikiId?, factKey, value?, citations?, precondition?, authorship?}` → `POST /graph/facts/:fact_key/update` (`updateFact`): `citations` REPLACE the array (a re-point is an overwrite), an omitted member keeps the stored one (one read fills it), and the answer is `{status:'updated', value:<FactView>, commitToken}`. `gnosis_fact_delete {wikiId?, factKey, precondition?}` → `POST /graph/facts/:fact_key/delete` (`deleteFact`), answering `{status:'deleted', value:<the RETIRED FactView>, commitToken}`; its `delete_fact` `:Change` row is the closed `kind` set's **20 → 21** growth and a deleted fact's references read **`BROKEN`**. `commitToken` is the decimal `:Change` seq, i.e. the `precondition` the next write presents; a stale one is 409 and **writes nothing**. Refusals by name with the engine's message: `fact-conflict` (duplicate `fact_key` on the create, 409), `fact-stale` (the update/delete 409 — the SAME message as the duplicate key, so the ROUTE tells them apart), `fact-unknown`, `filter-invalid` (an unresolved citation, an empty set, a home node that does not resolve in its document), `value-invalid` (blank value, non-decimal precondition, off-table authorship), `wiki-unknown`, `document-unknown`, `engine-unavailable`, `engine-too-old`. No pane, no event: `requests` (10) and the four engine panes are unchanged |
| **Engine commit arm (2026-12-20)** | `SPEC-batched-commit` §13, the LAST piece of option A: after `commitIntent` + `committing` and its own corpus leg, `cascade_commit` issues the batch OVER THE BUS (`kind:'batch-commit'`, its own stated clock **12000 ms**) and the engine's answer decides the record — a clean commit writes `engineReceipt {commitTokens, cursor, appliedAt}`; an op-level `applied:false` restores the corpus from the snapshot and keeps the INTENT (a re-commit refuses `cascade-committing`, and `cascade_get` says `stateNote:'refused, intent kept'`); `applied:true` is `cascade-partial` on a bundle that IS `committed` (`enginePartial` names the failed side effect); no answer leaves the bundle `committing` as **`batch-commit-timeout`**, whose sentence names the rule (`rederive`, never `retry` — a retried `createDocument` mints a second document silently); a transport/auth refusal carries `engineReason` and DROPS the intent (nothing reached the engine, so the bundle is not retired). A mirror owner with no store makes NO ask (`prepared.unavailable`, D-79's engine-less deployment). §10.2's option-B refusal is now PER ITEM: an item preparation could not express carries `state:'deferred'`, `cascade_commit` refuses it by name (`cascade-item-deferred`) and the pane's Commit filter skips it. **The transport's commit is OPT-IN**: `scripts/bridge-admission.mjs` admits a `/batch` body only as a PREVIEW (`payload.dryRun:true`) unless the deployment sets **`PROVIDENT_ALLOW_BATCH_COMMIT=1`** and the body says `payload.dryRun:false` explicitly (an omitted flag is the wire's own COMMIT default and stays refused); a non-POST is `bridge_method_refused` (405) and the commit refusal is `bridge_commit_refused` (403) naming the env. No tool, leaf, pane, `requests` entry or family: the census is unmoved |
| **Batch preview (2026-12-20)** | `gnosis_batch_preview {operations, dryRun?, wikiId?}` → `POST /batch` under `dryRun:true` (`SPEC-batched-commit` §6, unit `batch-preview-1`). The body is `{schemaVersion, idFormat, payload:{operations, atomic:true, dryRun:true}}` — **no `payload.method`**, and the `dryRun` stamp is the module's own (an omitted argument still serializes `true`; the wire's default is a COMMIT) — and the answer is `{status:'answered', results:[…]}` with **none** of `commitTokens`/`cursor`/`valid` (the status carries validity). **It writes nothing**: `dryRun:false` → `not-implemented` (zero requests), `{method:'approveFact'}` is gated LOCALLY by `workspace.policy` (`approval-denied`/`approval-needs-human`/`approval-needs-session`; `value-invalid` if the op names its own `caller`/`authorship`) and forwarded only on a granted approval — the old `approval-deferred` word is RETIRED, a method off the wire's eight → `op-not-allowed` at its index, and 101 ops / > 1 MiB → `cascade-too-large` with `boundKind` (`'ops'`/`'request-bytes'`) beside the numeric `bound` + the measured value, on the REAL serialized body. An engine request-level refusal is `batch-rejected` + `engineCode`, an op-level 409 is `batch-conflict` + `failedOp`, and the transport host's `bridge_*` bodies (and a 401 `unauthenticated`) are `engine-unavailable` — the BODY decides, before the status. The bridge forwards `/batch` by **exact** match. No pane, no `requests` entry |
| **Tools** (MCP) | 109 registrations / 107 distinct `module:<name>.<tool>` names (78 as filed before the impact/cascade, fact and stage/editor/graph tools landed; every name this row listed is present): `edit_create_node`/`edit_delete_node`/`edit_set_edge`/`edit_merge_node`/`edit_split_node` (the node-level edit family), `rag_list_nodes`/`rag_get_edges` (the document graph projection), `template_get`/`template_validate`/`template_set`/`template_create`/`template_delete`/`template_reset` (the content-window template store), `gnosis_stream` (the engine's SSE frames as a value), `rag_stream` (the degenerate result stream), `get_query_audit_log` (the retrieval audit), `edit_batch` (the reference's `edit.batch` transaction), `gnosis_wiki_list`, `gnosis_wiki_get`, `gnosis_wiki_create`, `gnosis_document_list`, `gnosis_document_get`, `gnosis_document_create`, `gnosis_document_update`, `gnosis_document_delete`, `gnosis_document_publish`, `gnosis_document_unpublish`, `gnosis_document_archive`, `rag_recent`, `rag_word_count`, `rag_check`, `rag_cleanup_links`, `rag_export_json`, `rag_import_json`, `rag_tag_rename`, `rag_tag_delete`, `rag_link_graph`, `rag_orphans`, `rag_broken_links`, `rag_toc`, `rag_tag_cloud`, `rag_rename_folder`, `rag_delete_folder`, `rag_merge_documents`, `rag_split_document`, `gnosis_status`, `gnosis_sync`, `gnosis_query`, `rag_diff`, `rag_list_documents`, `rag_get_document`, `rag_query` (filters/top-K), `rag_backlinks`, `set_doc_links`, `add_tags`, `remove_tags`, `rag_stats`, `rag_journal`, `journal_append`, `rag_related`, `rag_duplicate_document`, `rag_append_content`, `rag_move_folder`, `rag_bulk_tag`, `rag_bulk_delete`, `rag_folders`, `rag_replace_in_corpus`, `rag_health`, `export_markdown`, `export_markdown_file`, `import_directory`, `edit_set_content`, `create_document`, `rename_document`, `set_doc_meta` (tags/folder/summary), `delete_document`, `import_markdown`, `import_file` |
| **Public aliases** | 189 `rag.*` leaves (80 as filed before E1b/C5/ER2 and the stage/editor/graph modules published theirs) over the internal tools (`rag.search`, `rag.stats`, `rag.journal`, `rag.create`, `rag.rename`, `rag.delete`, `rag.set_links`, `rag.add_tags`, `rag.remove_tags`, `rag.export`, `rag.template_get`, …) |
| **Styles** | a module stylesheet (`.astro-row`, `.astro-row.is-current`, `.astro-folder` — `.astro-doc` retired with the shell's panes at U7b) composed by the host |
| **File menu** | the `menus` pane carries an **Import markdown…** item (`role: module:astrographer-corpus.import_markdown`); the tool opens the declared file dialogue and imports the picked corpus |
| **Document CRUD** | create / rename / tag / link / move / delete tools (MCP + aliases); tags, folder, summary and links read back on the document |

The foundation's zones, tab strip, theme, menus module and stage frame are retained. The
sample `demo` module is **not deployed** (the foundation build excludes it), so the stage
carries no demo page, pane or zone.

## Modules (as deployed)

**`astrographer-shell` (1.4.0)** · **`astrographer-corpus` (1.9.0)** · **`astrographer-retrieval` (1.0.0)** · **`astrographer-gnosis` (1.8.0)** · `astrographer-template` (1.2.0) · `provident-stage` (1.4.0) · `provident-editor-markdown` (1.1.1) · `provident-editor-html` (1.2.0) · **`provident-graph-view` (1.3.0)** — plus the package's `menus`, `tiles`, and `workspace` (disabled). The editors are generic: they own
no panes and no data, and are reused by any stage that speaks the `editor-set`/`editor-changed` contract.

## Architecture

`ARCHITECTURE-ownership.md` states who owns what across the four layers (shell · layout declaration · module UI · module data):
the pane/stage split (chrome vs body, declared vs runtime pages, the page-scoped handle), the data I/O matrix (families, stores,
addresses, services, events, realm records), three end-to-end traces, and the list of things a module may never do — as the code
enforces it.

## Engine workspace rule (binding)

**This project does not modify the engine repository.** `../Gnosis` and its worktrees are READ-ONLY to this repo: no checkout,
stash, reset, edit, or build inside them. Experimentation happens on a **local copy** (`cp -a ../Gnosis ~/.cache/gnosis-local`
— build there and point the bridge at it with `--engine=<path>` or `PROVIDENT_ENGINE_BIN`), and a change the engine needs is a
**defect report / feature request** (`engine-requests/`), never an edit.

**Keeping the copy current.** `node scripts/sync-engine.mjs` maintains `~/.cache/gnosis-local` (override with
`PROVIDENT_ENGINE_COPY`): it clones from the read-only tree the first time, points the COPY's own `origin` at the upstream
repository, fetches `origin/main`, checks that out and — when the copy's filesystem has room (~4 GB for a debug target) — builds
`gnosis-server` there. `--check` reports the state without changing anything. The bridge prefers the copy's binary when it exists
(`PROVIDENT_ENGINE_BIN` overrides), and otherwise runs the engine tree's **already-built** binary read-only. In this session the
copy tracks upstream `main` `f49692d` but its build is SKIPPED on space (`/tmp` is a 3.6 GB tmpfs), which the tool names rather
than hides.

Rationale: the engine is the owning project's tree with its own branches, worktrees and in-flight work; a consumer touching it can
switch a branch out from under a working copy or strand a stash (which is exactly what happened once here — see
`FOUNDATION-UPDATE.md` HUNDRED-AND-FOURTH for the honest record and the restore).

## Live acceptance

`npm run check` boots the assembled app over stdio and drives only the public MCP surface.
Its `verify` leg runs **881 checks** (**881 PASS on a standing profile**; the fresh-profile leg read **876 PASS / 5 FAIL**, the
D-92 class above) and adds **15 event checks** (`npm run verify:event`) plus the module-half batteries
`npm run verify:corpus-unit` (**155**, the corpus module's own fake-`ctx` harness) and `npm run verify:gnosis-unit` (**73** — the D-98 sync rows, the preview rows, the two harness-fidelity rows, the two argument rows, the five PREPARE rows, the ten POL rows, the two BRIDGE admission rows, the eight GCOMMIT rows, the ten CRUD-NAMES rows and the four BRIDGE-LIFECYCLE rows — the `/batch` halves over a scripted `POST /batch` arm written to the engine's own decoder, the bridge rows against a FIXTURE engine and a host that dies abruptly); `npm run verify:panes` adds the
**8 live pointer checks** (five chrome/drag rows + the three `PANES-ZR-*` MID-GESTURE rows of `0.4.3`'s D-609: the strip tracks the
pointer mid-gesture, the stage/arrangement gives the same 40 px, the OPPOSITE zone stands, and the release moves nothing — the
settled boxes agree in both releases, which is why the earlier rows could not see this), `npm run verify:template` the **14 third-boot durable-record checks** (the two rows D-70
made red are green since U7a closed it, and U7b added the fold/restore rows), `npm run verify:display` the **display-state
checks over TWO boots** (the base rows on the fresh boot + `P30-C1..C4`/`C2a`/`C2b`/`C2c` on both, `P30-C0` twice and
`P30-C5`/`P30-C6` for the run lifecycle; **`P30-C2` is UN-PARKED since `0.4.2`**: FR-28's receipt
(`#app-surface[data-tile-layout]`) exists, so `P30-C2a` reads it, `P30-C2` forces three paints and requires each to ADVANCE the
receipt with the page still on screen, and `P30-C2c` measures the trigger on a SETTLED baseline: a metrics override, its clear and a bare `resize` each advance the turn by exactly one (corrected `2026-12-22`, `D-119` — the earlier `n → n` reading was this row's error, on both bundles), which is why the paint above is forced through the operator's own zone-size write), `npm run verify:rich` the **222 live UI checks**
(the W1/W2 rendered-and-source arms, the rich caret loop, the graph's pointer/keyboard map, the G2 HUD geometry and
ownership, the 0.1.10 zone-collapse lanes/body-scroll/window-resize rows, the S1 settings-mode presses, A1's rail-at-rest
and declared-pane-height rows, and **D-95's three proving rows** — the blank-over-content invariant on both its node doors, the
operator's five-step data-loss sequence on the assembled app, and the companion page-geometry row), `npm run verify:auth` the
**21 credential checks** (the guest tier vs the
bearer's set, `allowGuest` opt-in, and the named 401s — both lists printed every run), **`npm run verify:release` the 44 checks
that decide the `0.3.0` claims** (FR-22's atomic write and observable refusal, FR-23's three render seams + `P30-B1/B2/B3`,
FR-24's scoped/persisting/audited agent credentials, the unpainted bearer and the named 401s — two boots, MCP + CDP + the
profile's own files), and `npm run verify:gnosis` the **145 live engine checks** (135 + the six batch-preview rows + the four commit rows — the `/batch` arm's positive, exactness and preview-only guard, P7 and P15 twice; READY, a query, the stream's chunks, the
mirrored corpus answering with a snippet, the pane's painted answer, the audit rows, the wiki/document CRUD family, the three
engine panes and a UI create→select→delete round trip — each a **single settled answer**, because the tool door
awaits an async handler — and, since D-98, a **stale-precondition** arm: an engine-side edit is outrun by the corpus, the sync retries
ONCE with the engine's fresh revision, the engine's node value becomes the corpus's text, the answer carries
`conflicts:[{documentId, engineRevision, heldRevision, outcome:'retried'}]` and the next pass is `sent:0`):

```
PASS  the sample demo module is absent (foundation build)
PASS  the menus module is present; module.list projects the activation status
PASS  pane pane-corpus-doc-nav is in the live graph   (one row per composed pane: corpus 3 · shell 2 · template 1 · gnosis 4, plus the host's top-zone `menus` pane)
PASS  the module stylesheet is composed
PASS  the foundation landing tab targets the app page
PASS  the tree opens a document (landing hidden, links updated, document tab active)
PASS  the durable corpus supplied the document
PASS  the UI edit reached the main half (ctx.call)
PASS  the app public alias rag.query is published and answers
PASS  the render function emits the pipeline render event
PASS  the File menu carries the import item; the census carries storage + dialogues
PASS  create_document / rename_document / set_doc_meta / delete_document
PASS  search reveals the match, hides the non-match, reports the count
PASS  the editor writes the view
PASS  the module storage door persisted the edit
PASS  search sees the edit
PASS  the template validates; the gnosis surface answers honestly (no bridge: Unreachable)
PASS  the gnosis service is declared / the status tool reports the engine
PASS  rag_list_documents / rag_query / rag_backlinks / edit_set_content / import_markdown
PASS  rag_query filters by folder / tag and applies top-K
PASS  add_tags / remove_tags / set_doc_links move the corpus metadata
PASS  rag_stats / rag_journal / export_markdown answer
PASS  the UI search understands folder:
PASS  the tree has no 24-row ceiling
PASS  the workspace family is declared
PASS  the settings family carries no seed (the constraint creates the record)
PASS  the settings record exists with the repair default (topK:10)
PASS  a valid top-K writes the workspace family / limits the rows
PASS  the shape constraint refuses an invalid top-K
PASS  reset restores the repair default
PASS  an agent write commits via the module+agent family; a module-only root is read-only
PASS  the journal is a main-store record
PASS  a valid journal note is appended; an invalid one is refused by the shape
PASS  the stage reaches get_markdown
```

*(The excerpt above is abridged; the authoritative figures are the ones stated above — re-measured `2026-12-21` on the
SERVICE-LIFECYCLE TRIAGE pass (D-103/D-104/D-106..D-112), sequentially, one instance at a time, through `scripts/gate.sh` (every
leg under its bound) on the PUBLISHED `provident-electron@0.4.0` (re-run on `0.4.1`, see below): battery-exit **8** (7 rows + the harness's
own) · typecheck clean · paths **25** ·
corpus-unit **155** · gnosis-unit **73** · verify **890/890** · auth **22** · release **45** (two boots) · cascade-persist **11** ·
event **16** · panes **6** (the four pointer rows + `PANES-EXIT-1` + the harness's own row) · display **26 over TWO boots, twice** ·
rich **225** · gnosis **146** · template **15** · engine-lifecycle **16** (15 rows — the 11 of the `0.4.0` adoption + this pass's `A1a`/`B4`/`C1`/`C2` — plus the harness's own row) · `rm -rf profile && npm run check` **910 PASS / 4 FAIL** on
two of three runs and **1155 PASS / 0 FAIL** on the third — the four order-dependent top-K rows of D-112, recorded with both
readings rather than retried away. **Re-measured `2026-12-21` on `provident-electron@0.4.1`** (`bash scripts/gate.sh`, every leg bounded:
GATE: EVERY SELECTED LEG PASSED in **2,172 s**) — `check` reads **1155 PASS / 0 FAIL** on the wiped profile, and every other count above is
unchanged except `engine-lifecycle` (12 → 16, this pass's own rows + the harness's row).)

Event battery (`npm run verify:event`):

```
PASS  the create repaints the tree on the event
PASS  the create repaints the history pane on the event
PASS  the subscription survives and repaints a later event
PASS  the rename repaints the tree and the open stage
PASS  the import repaints the tree on the event
PASS  the delete repaints the tree on the event
```

Stdio is used for the deterministic check; the HTTP transport now publishes and calls
module tools (a separate probe returned `has module tool: true`), and `npm start` serves
the UI over HTTP.

## The "untouched" guarantee

- `deploy.mjs` writes only under this project (`dist/`, `runtime/`); it invokes the
  foundation's own `build:foundation` and copies its `dist/`.
- It re-measures the deployed artifact set: `demo` present or `menus` missing is a failure
  by name (the same verdict the foundation's build measures).
- `runtime/node_modules` links the foundation's install, so the copied main bundle
  resolves `provident-storeroom` without a second dependency tree.
- `app.modules.json` names the deployed module directory (`./runtime/modules`) and
  `update: on-change`; it is the app's census descriptor (CH-184).
- `profile/provident-security.json` is the retired carrier the foundation imports once; it
  requests `read`, `dispatch`, `graph`, `data`, `module`, `code`. It is a consumer profile file;
  `data` publishes the foundation's data tools (the agent's family route, D-469).

## What is still missing

The P0 blockers and the render/family/agent-route work are closed; what remains is small and
mostly by ruling:

1. **UR-04 — native menu declined**; the app's menu is the `menus` pane (an **Import markdown…**
   item), and the `file` dialogue is declared.
2. **UR-08 — cross-module calls declined**; `ctx.call` is own-module only, and the event bus is the
   inter-module channel (the replica is one full-stack module).
3. **UR-07 residual** — hooks/transforms execution, version ranges, one manifest and the
   `css.style` object apply.
4. **App features not built** (not foundation blockers): the corpus-in-a-family decision. The settings
   overlay and the native pickers need a manual/live check; the directory/save tools cannot be driven
   over MCP.

See `FOUNDATION-UPDATE.md` for the measured update history, `BUG-REPORT.md` §7 for the remaining
items in detail, and `FEATURE-MATRIX.md` for the app-level comparison.
