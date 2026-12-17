# FR-14 — Module render surface: live pane/stage control and event-driven repaint

**Status:** **ANSWERED** · **Priority:** **P0** · **Defect:** D-23 (resolved). The event path landed at `c42b41a` (targeted events, `ctx.node`, the clone fix, the write/render turn, the re-emission; subscriptions kept at CH-199), and the **runtime forest surface (`ctx.render.pane/stage/mount/withdraw`) landed at `721b798` (CH-201/CH-202)**. The replica uses both: the event battery is 14/14 and the four list panes are runtime forests, with a 30-document probe past the old 24-slot ceiling. **A-1..A-12 are answered.**
**Use case:** the replica now renders every pane/stage value from the module (tree rows,
search results, cross-links, the open document, the editor, the empty state), and the main
half pushes the whole corpus on `corpus-changed`. The module model updates immediately, but
**the paint cannot run from the event**: there is no live render handle outside an action,
and a captured action ctx is stale after its dispatch. A document created or imported by an
agent appears only after the next user action (or the Refresh control). The user requirement
is: a module owns what is rendered in its pane/stage and repaints on the event, with no
extra click and no hand-written DOM.

## Today (foundation)

- `ClientHalfCtx` has `graph(contribution)` **at registration only**; there is no runtime
  mount/update/withdraw member (`src/shared/module-contract.ts`).
- The engine hard-blocks `children` and `placement` at the state-slice boundary
  (`provident-ssr` `ops.js`, `placement-target-blocked`); an action can change content,
  props, classes and styles of existing nodes only.
- `onRender` is explicitly gone (`src/renderer/extensions.ts` header: “`onRender`, `emit`,
  `transform`, `uploadQueue` and `fetch` are gone”); no client render hook exists.
- Event/delivery callbacks receive data only; they have no `tree`/`clientAPI`.
- The replica's workaround: 24 authored slot rows + one stage view; the module paints
  content/classes/styles into them, and the event updates the model. The module's render
  function **emits its own `onRender` bus event** (observable in the broker journal).
  Because the host gives no live handle and a tab/stage recomposition splits the module's
  action/state closures, the paint waits for the next action (or the Refresh button).
  **This is a workaround, not full control.**

## Requested contract

One of these (the first preferred):

1. **A live render handle in event/delivery callbacks**
   ```ts
   ctx.events.on(name, (event, render) => render.patch(...))
   ctx.onDelivery(name, (entry, render) => render.patch(...))
   ```
   `render` is the same surface an action has (`tree`, `clientAPI`), valid for the callback's
   turn. The module can then repaint immediately on the event.
2. **A declared render hook** `ctx.onRender(fn)`: the host calls `fn({ tree, clientAPI })`
   after each composition and after each module event the module subscribes to (or after a
   model change the host is told about).
3. **A runtime pane/stage surface** (the full-control ask):
   ```ts
   ctx.pane('doc-nav').render(forest)     // replace the pane body's authored subtree
   ctx.stage().render(forest)             // replace the stage page
   ctx.mount(parentId, forest)            // add nodes at runtime
   ctx.withdraw(ids)                      // remove nodes the module added
   ```
   The host reconciles the authored document (the engine's existing merge/withdraw path),
   keeps `data-node-id` visibility, and withdraws on deactivate.

Semantics either way:

- Runtime nodes are **authored nodes** (the graph's own shape), not raw DOM: they are
  addressable by `provident.list_targets`/`dispatch`/`get_rendered_html`/`get_markdown`.
- A render/patch is bounded by the module's own parent (its pane/stage/contribution root);
  another module's nodes are refused.
- The last render wins; a withdrawn node id is gone from the graph.
- Throwing render code is contained (the previous paint stands) and named.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | module event after an MCP `create_document` | the tree row appears in `get_rendered_html` **without** any dispatch/click |
| A-2 | event after `rename_document` / `delete_document` | the row title updates / the row disappears immediately |
| A-3 | `ctx.pane('doc-nav').render(forest)` with 3 rows | the pane body is the 3-row forest; old rows gone; `list_targets` sees the new nodes |
| A-4 | `ctx.stage().render(...)` | the stage is the module's forest; the landing/tab target follows |
| A-5 | module A renders under module B's pane | refused by name |
| A-6 | render throws | contained; the previous paint stands; the log names it |
| A-7 | deactivate | the rendered nodes are withdrawn; the pane/stage returns to its authored state |
| A-8 | an agent dispatches a rendered node | the handler works (the node is a real graph node) |
| A-9 | module opens a document, then an agent creates one | the later render action sees the same module state (the open document), not a reset `null` |
| A-10 | a tab/stage shape recomposition | the module client actions and subscriptions are re-bound to one state (or survive) |
| A-11 | an event-path `ctx.node` handle applies to its pane node | the visible node state changes and the DOM re-renders at that turn (not only a non-null handle) |
| A-12 | the corpus instance emits a data event to the descriptor instance | the descriptor instance can paint **at that turn** (or the host re-emits the render event after a model change) — data passing alone is not enough |

## Touch points

`src/shared/module-contract.ts` (`ClientHalfCtx`), `src/renderer/extensions.ts` (the
callback ctx / render surface), `src/renderer/renderer.ts` (`startModuleShape` /
`composeModuleGraph` / `runtime.contribute` and a runtime patch path),
`src/renderer/runtime.ts` (the contribution/withdraw seams), `docs/guides/modules.md` §2/§4.
The engine's `children`/placement block stays; the host composes a **forest** through the
existing contribution merge rather than letting a module mutate children.

## Why this is P0 for apps

Without it, a module can only pre-author every possible element (the replica: 24 slots) and
cannot render a dynamic list, a document body with variable children, a dialog, a form, or an
empty/error state it did not anticipate. The module owns the data and the model but not the
paint — the exact gap the user named.

## Size / dependencies

Medium–large: the contract, the realm render surface, the host merge/withdraw, and the
containment rows. The pane/stage surface can land first with the forest replace (A-3/A-4);
the event handle (A-1) is the minimal unblock and should land first.
