# Architecture — who owns what: panes, stage, and data I/O

**Scope:** the shipped composition in this repo — the published foundation (`provident-electron`), the sample/operator modules
(`menus`, `tiles`, `workspace`), this app's modules (`astrographer-app`, `astrographer-template`), and — since U1 of the split — the
**generic** `provident-editor-markdown` / `provident-editor-html` view modules, which own no panes and no data. It states the ownership boundary as
the CODE enforces it, not as prose wishes it.

---

## 1. The four layers

```
┌────────────────────────────────────────────────────────────────────────────────────────────┐
│ SHELL (host: provident-electron)                                                          │
│  window · menu bar · preload · MCP server · zones · tab strip · pane CHROME · the realm     │
│  (panes/zones/theme) · the operator surface (isolated graph) · the security controls ·      │
│  the module census (seed/disable) · the transport (stdio/HTTP)                             │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│ LAYOUT DECLARATION (module: tiles — declaration only)                                      │
│  `capabilities.tiles: [WINDOW_TREE]` — the structural tree (window → top / arrangement      │
│  (left, stage, right) / bottom + chrome lanes). NO content, no entry, no client.            │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│ MODULE UI (this app, client half)                                                          │
│  pane BODY slot content · the STAGE page content (declared pages + runtime pages) ·        │
│  its own widgets (editor, rich contenteditable, lists as runtime forests) · its own DOM     │
│  writes THROUGH the page-scoped handle                                                     │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│ MODULE DATA (this app, main half + client half)                                            │
│  families it declares (corpus, workspace, session, templates) · its stores and tiers ·      │
│  its tools (`ctx.tool`) + public aliases · its services (gnosis) · its event bus            │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

The rule behind the layers: **the shell owns the frame and the authority; a module owns the content it authors and the data it
declares.** Nothing a module renders lives outside the producing graph (an element outside it is invisible to
`provident.dispatch` / `get_rendered_html` / `get_markdown`).

---

## 2. Responsibility matrix

| surface | OWNER | evidence / contract |
| --- | --- | --- |
| window, menu bar, preload, MCP server, transport | **shell** | the app installs no chrome of its own; the menu item it wanted is a `menu-file` graph item |
| zones, zone sizes, zone collapse | **shell** | realm `zones` record; the app declares no zone (D-8) |
| pane **chrome**: head row, grip, four drops, collapse control, resize strip | **shell** (composed per declared pane) | the app's panes are the *content-only arm*; `collapse-<paneId>` etc. exist for module panes and act (measured) |
| pane **body** content | **module** | the module declares `{paneId, head, body, zone}`; the host composes the chrome and the body SLOT (`body-slot-pane-<name>`), the module fills the slot |
| pane **record** (placement, collapsed, bounds) | **shell** | realm `panes` family; a module neither reads nor writes it. The *visibility* control is the host's, populated for module panes |
| **stage** surface, tab strip, focus, page visibility | **shell** | `tabs`/`stage` doors; `driveStageDisplay` follows the active tab's target |
| stage **page content** — declared pages | **module** | declared templates (`doc-current`, `search-current`) with a `target` page id; the module authors that page |
| stage **page content** — runtime pages | **module** (per row) | CH-242/CH-243: `tabs.open('document', {target,label,id})` mints a row, the module authors `stage(pageId)`, and reads/writes go through the **page-scoped** descriptor (`template: <row id>, nodeId: <authored id>, pageId`, read AFTER the apply) |
| **layout tree** (bands, the left/stage/right split, chrome lanes) | **tiles module** (declaration) + **shell** (application) | D-510/D-526: the module publishes `WINDOW_TREE`; the host applies axes/sizes/chrome and binds ids |
| module **records/families** | **module** | declares `{root, record?, durable?, authority?}`; the host mints `[root]` with one repair; the module seeds once, guards shape by constraint, listens by channel |
| **realm** records (`panes`, `zones`, `theme`, `tabs`) | **shell** | not module-declarable |
| **operator grant / token / exclusion / journal cap** | **shell, operator-only** | FR-11 §4: a module may not declare a control that writes them |
| module **settings section** | frame **shell**, controls **module** | `{id,label}` declares the section; the module fills the pinned region with its own bodyless handlers, which run ITS actions (CH-244/245/246; the module's placeholder body was the one blocker) |
| **agent surface** | **shell** gates, **module** publishes | module tools + aliases, the `module`+`code` invocation two-gate, the data grant, `provident.dispatch`; the isolated operator graph and the security controls are unreachable from an agent |
| **deployment** (which modules are active) | **shell** (census), **app** (its descriptor) | `app.modules.json`: `modulesDir`, `disable`, `update` |

---

## 3. Panes — the two halves of one pane

A pane is **one slot with two owners**:

```
pane-<name>                      shell: the pane node (realm record + chrome)
├─ pane-head-pane-<name>          shell: head row (title slot, collapse control, grip)
├─ title-slot-pane-<name>         module: the module's title text
├─ body-slot-pane-<name>          shell: the body slot  ← measured contract
│   └─ <name>-list                module: the module's authored content (a runtime forest, a form, …)
└─ resize-pane-<name>             shell: the strip
```

- **Declaring** a pane is a manifest act (`capabilities.panes`); the host mints its realm record and composes the chrome
  (including the visibility control, which is populated for module panes).
- **Filling** the pane is a module act (`render.mount` / a graph contribution to the body). The app's own panes are
  content-only by construction: it never draws a head, a grip, a drop or a strip.
- **Moving/collapsing** is an operator act on a **host** record, and an agent act through the same record
  (`provident.data.write ['panes', …]`) — never through a module tool.

## 4. Stage — three kinds of page, one surface

| page kind | declared by | who authors | who shows it |
| --- | --- | --- | --- |
| **landing** | the foundation (envelope) | the host | the host (with nothing open) |
| **declared template page** (`doc-current` → `stage-document`; `search-current` → `stage-search`) | the module's `capabilities.templates` `{key,label,target,stage}` | the **module** (its builder authors the page) | the host follows the focused tab's target |
| **runtime page** (one per opened document) | the module at runtime: `tabs.open('document', {target:'doc-<id>', label, id})` | the **module** (`stage(pageId).author(forest)`) | the host, via the row's target |

- The module's **reads and writes on a runtime page are page-scoped**: with several documents standing, `stage-title` exists once
  per page, so the module resolves its node through `{template: rowId, nodeId, pageId}` (read **after** the apply) and writes
  through the handle's `clientAPI.apply` — never `document.getElementById` (CH-243, D-504).
- The module's DOM writes that the pipeline cannot carry (the rich editor's `innerHTML`, the read view) are its **own**
  responsibility: it paints after the apply and **reconciles** (repaint only on drift), preserving the caret (SIXTY-FOURTH).
- The **stage's mode** (read/markdown/rich) is the **SETTING** (`workspace.stageMode`), not page-local state: the shell's page
  reads it at boot and writes it from its own control, and the generic stage's page adopts it through the family's ONE writer
  (`module:provident-stage.mode-request` → the shell validates + read-then-writes → `module:astrographer-shell.mode-applied`,
  U6c). The three modes differ only by which editor surface is shown.

---

## 5. Data I/O — who reads and writes what

```
                      ┌──────────────────────────── module UI (client half) ───────────────────────────┐
  operator click ───▶ │ authored handler → app.action(ctx)                                            │
                      │   ├─ local UI state (paint a pane/stage through the page-scoped handle)        │
                      │   └─ app.call('<tool>', args) ──────────────┐                                 │
                      └────────────────────────────────────────────│─────────────────────────────────┘
                                                                   ▼
                      ┌──────────────── module main half (entry) ────────────────────────────────────┐
  agent tool call ───▶│ ctx.tool('<tool>', handler)  ← the SAME handler the UI calls                 │
                      │   ├─ families/stores: ctx.store.read/write, tiers mem|file                    │
                      │   ├─ constraints: the shape guard on every write                              │
                      │   ├─ addresses: the declared main-store roots (the replica's journal)         │
                      │   ├─ services: ctx.service('gnosis').request(…)  (the only caller)            │
                      │   └─ events: ctx.events.emit('corpus-changed' | 'gnosis-changed', {quiet})     │
                      └───────────────────────────────────────────────────────────────────────────────┘
                                                                   │
                                                                   ▼
                      ┌─────────── host stores (realm) — NOT module-authorable ───────────────────────┐
                      │ panes · zones · theme · tabs records;  the census;  the profile grant          │
                      └───────────────────────────────────────────────────────────────────────────────┘
```

**Ownership of each I/O path, concretely:**

| path | direction | owner | mechanism |
| --- | --- | --- | --- |
| documents, links, tags, history | UI ↔ module | module | tool boundary (`create_document`, `set_doc_links`, …); the UI and the agent call the SAME tool |
| the durable corpus | module ↔ disk | module | `ctx.store` at the module's declared roots (corpus, templates), file tier |
| workspace settings (top-K, default doc, mode) | UI/operator ↔ module | module | the `workspace` family + its constraint; the operator section's bodyless handler runs the module action (CH-244…246) |
| session (current doc, collapsed, recent, per-document caret/scroll) | UI ↔ module | module | the `session` family, written on open/collapse/close |
| journal | module → main store | module (address) | `capabilities.addresses` + `journal_append`; read by the History pane |
| retrieval | UI/agent ↔ module | module | `rag_*` tools over the derived document graph; `stores:'all'` fans out to the corpus + the engine |
| the engine (gnosis) | module → service | module is the ONLY caller | declared `services` + endpoint; the host proxies, it never originates a call |
| pane placement/visibility, zones, theme, tabs | UI/agent ↔ host | **host** | realm records; a module neither declares nor writes them |
| operator grant, token, exclusion, journal cap | operator only | **host** | isolated operator graph; unreachable from an agent |
| module activity (which modules stand) | module → host | **host** | `capabilities` census + `app.modules.json` (`disable`, `update`) |

**The two invariants that make the boundary real:**
1. **One authority per address** — a module writes only what it declared (families, roots, addresses); the host owns the realm.
2. **One surface for both audiences** — a UI action and an agent call reach the same tool handler, so "MCP/UI equivalence" is a
   structural property, not a testing afterthought (and the app pins it in `FEATURE-MATRIX` §2a/§2b).

---

## 6. Three end-to-end traces

**Open a document (module UI → module data → host stage).**
nav row click → `nav-row` handler → `openDocument` → `app.call('rag_get_document')` (module main half; corpus read) → the module
`tabs.open('document', {target:'doc-<id>', …})` (HOST tab door mints the row) → `tabs.focus(rowId)` (host) →
`render.stage('doc-<id>').author(stageForest(doc))` (MODULE authors the page) → host `driveStageDisplay` shows the page → the
module's deferred paints (read view, rich editor) reconcile after the apply.

**Operator changes top-K (operator surface → module store).**
The operator edits the control in the module's settings section → the host's isolated graph runs the module's bodyless handler →
`settings-topk` action (module client half) → `store.write(['workspace'], …)` through the module's constraint → a refusal shows on
the host's `settings-status-<module>-<id>` line; a success clears it and the module repaints its own status node.

**Ask the engine something (agent or UI → module → service).**
`gnosis_query` (module tool, async) → `ctx.service('gnosis').request('/rag/query')` → the host proxies to the bridge/engine →
the module normalises the answer (camelCase, flattened trace, `blockedBy`) and audits it → the UI paints the pane's answer; an
agent gets the same settled value.

---

## 7. What a module may never do (and what the build enforces)

| forbidden | enforced by |
| --- | --- |
| draw pane chrome, a zone, a tab row or the stage frame | those are host-composed; a module contribution outside a pinned region is **skipped by name** |
| read/write realm records (`panes`, `zones`, `theme`, `tabs`) | no module grant; the store refuses an undeclared address |
| touch the operator graph or the security controls | the isolated graph is not dispatchable from an agent (verified: `unresolved target`) |
| call another module directly | no cross-module request grant (`UR-08` declined); the event bus / public tools are the route |
| patch the framework | `provident-ssr` bytes are consumed, never edited; the engine repo is read-only to this project |
| hand-write DOM outside the graph | the UI must be authored data; the only DOM writes a module makes are its own nodes through the page-scoped handle |

---

## 8. Why this shape survives a foundation update

The boundary is stated in **declarations** (panes, templates, families, services, addresses, settings, tiles) that the host
interprets; the module never reaches around them. That is why this port could adopt runtime tabs (CH-242/243), the operator lane
(CH-244…246), the layout module (D-510) and the packaged build (0.1.3…0.1.8) by changing its own declarations and handlers, and
why each layer's regression is caught in the layer that owns it: envelope checks for the authoring model, live UI checks for the
assembled surface, and preflight for the deployment itself.
