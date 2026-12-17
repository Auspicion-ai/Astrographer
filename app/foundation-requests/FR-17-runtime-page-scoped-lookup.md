# FR-17 — Runtime stage pages need a page-scoped node resolver (a shared authored id answers an earlier page)

**Status:** LANDED (foundation `D-504`) — `ctx.node({kind:'stage', pageId, …})` resolves inside one page; the consumer's adoption/re-measure is the remaining step. · **Priority:** P1 (blocks the reference's multi-document tabs for any DOM-reading app) · **Defects:** D-35
**Measured at:** upstream `659d809` (CH-242 runtime tabs) · **Consumer:** `../Provident-Demo` (`astrographer-app` 3.0.0)
**Evidence:** the replica's `FOUNDATION-UPDATE.md` SIXTY-SEVENTH, `RCA-runtime-tabs.md`, `DEFECTS.md` D-35.

## Use case

CH-242 makes one declared template key open runtime rows with per-row targets, and `ctx.render.stage(pageId).author(forest)`
mints and paints each row's page. The replica's document tabs use exactly that: one row and one page per open document,
each page authored with the document view's forest. The document view is not purely declarative — the read view's HTML
and the rich editor's innerHTML are **DOM values** the module writes after the author (the contenteditable pattern every
document app uses). To write them the module needs **its own page's** nodes.

## What works (measured, so the ask is narrow)

- `open('document', {target,label,id})` → `committed` with the row id `<module>:<id>`; `focus` → `committed`; `list`
  shows the row active with the per-row label/target; `close` removes it with no residue.
- `ctx.render.stage('page').author(forest)` → `accepted`, the page shell minted, the forest in the DOM.
- One document's flow (open → author → mode switches → rich save → external edit) keeps its page and forest.

## The gap

Every runtime page is authored with the module's forest, so **every page carries the same authored node ids**
(`stage-title`, `stage-view`, `stage-edit`, `stage-rich`, …). With two or more pages standing:

- `document.getElementById('stage-rich')` answers the **first** page's editor (an earlier document's), not the active
  row's;
- the client `tree.allNodes()` walk and the runtime's authored-id index answer the first node with that id as well.

The module's only sanctioned stage handle, `ctx.node(descriptor)`, resolves the module's stage handle for the composed
stage — not a node by authored id **within a page**. So a module with N runtime pages has N copies of every authored id
and no way to address the one it needs. Measured consequence in the replica: the rich-text no-arg read returned an
earlier page's empty editor and wrote that empty value into the model; the model-driven checks all passed (they never
touched the DOM), which is why the failure looked like "the page vanished".

## Requested shape (either)

1. **A page-scoped resolver** — `ctx.node({kind:'stage', pageId})` (or `ctx.render.stage(pageId).node(id)`) answering a
   handle whose `tree`/`clientAPI` are scoped to that page's forest, so a `getElementById`-style read resolves inside the
   page.
2. **Or a page-scoped query** — the render surface exposes `nodesIn(pageId)` (authored id → node for that page), and the
   runtime's id index answers a LIST per authored id (each entry naming its page/space) rather than the first match.
3. **Or a documented id namespace** — the foundation composes each page shell with a page-scoped prefix for the DOM ids
   (the module's authored ids stay its own) and the page handle translates the module's ids.

## Acceptance rows

- Two runtime pages authored with the same authored ids: a page-scoped read of `stage-rich` on page B answers B's node,
  never A's.
- A global (unscoped) read either refuses by name or answers per-page with the page named — never silently the first.
- The replica's rich flow passes with two or more runtime pages standing (the same 2 checks that fail today).

## Compatibility and security

Additive: a new resolver/query, or a widening of the id index's answer shape behind an opt-in accessor. No new authority,
no transport surface; the pages are the module's own rows.

## Size

One resolver/accessor in the render surface (and the id index's shape if option 2), the page handle's `tree`/`clientAPI`
scoping, and the reference's own rows. No package change required for options 1/2.

## MEASURED AFTER `0ae41fc` (CH-243): the DOCUMENTED shape works — read AFTER the apply

**Resolved.** The guide's shape answers once the read is deferred past the pipeline's apply: `{kind:'stage', module,
template: <runtime row id>, nodeId: <authored id>, pageId: <the row's target>}` → a live wire id (`node-3826`); the
key-as-template, no-`pageId`, and page-as-`nodeId` variants answer null. The only rule to add to the guide is the
timing: a same-turn read resolves no page (the mint has not applied). The earlier null readings were that timing, not the
contract.

**The first (void) measurement.**

The upstream landed the resolver (`RenderNodeDescriptor.pageId`, `liveNodeHandleIn`). The replica then measured the
guide's own example from a UI action, on a row whose `open` committed, whose `focus` committed and whose page was minted
and authored (`author {status:'accepted', revision:1, added:[stage-title … stage-diff]}`):

```
rowId+pageId   {kind:'stage', module:'astrographer-app', template:'astrographer-app:home', nodeId:'stage-rich', pageId:'doc-home'}  -> null
key+pageId     {kind:'stage', module:'astrographer-app', template:'document',            nodeId:'stage-rich', pageId:'doc-home'}  -> null
rowId-no-page  {kind:'stage', module:'astrographer-app', template:'astrographer-app:home', nodeId:'stage-rich'}                  -> null
pageAsNodeId   {kind:'stage', module:'astrographer-app', template:'document',            nodeId:'doc-home'}                       -> null
```

So the documented descriptor form does not answer on the replica. The resolver's own checks narrow the suspects:
`runtimeStageRow(page)` matches a row by **target**, then `runtimeOwned` requires `runtimeRow.row.id === descriptor.template`
and `liveNodeHandleIn(page, authoredId)` resolves the page through `resolveString(pageId)` (a wire or authored id) and walks
its descendants. Either (a) the guide's `template` must be the row id **without** the module prefix, (b) the page shell's
authored id is not the target string, or (c) the row lookup runs against a record reading that does not yet name the new
row at the call's instant. The next datum is the answer to (a)/(b)/(c) — one probe printing `runtimeStageRow`'s and
`resolveString(pageId)`'s answers, or a corrected example in the guide plus the PS-1/M-9 tests' exact call.

## Why this is the missing half of CH-242

CH-242 makes the *row* per-document (target, label, id) and the *page* per-row. It does not make the *node vocabulary*
per-page; a module that must read or write a node it authored in the active page (every document app: an editor, a
preview, a scroll container) cannot address it once a second page stands. The replica's adoption is otherwise complete —
the remaining work is exactly this accessor.

## CLOSED: adopted in the replica, and the guide needs only the timing line

The replica's document open is now the runtime row → page path, with every stage read/write page-scoped; main **220/220**
(twice, fresh profiles), event 15/15, panes 4/4, display 5/5, durable 9/9, Gnosis 19/19. No package change beyond
`0ae41fc` is requested. **Upstream ask (docs only):** state in `docs/guides/modules.md` that a page-scoped read must come
**after** the apply (a same-turn read resolves no page), with the descriptor spelling the guide already shows.

The host-side half of the miss (the apply re-installing the authored empty contenteditable while the caret guard skipped
the repaint) is the replica's, fixed by a reconcile paint + a blank-read guard (`FOUNDATION-UPDATE.md` SIXTY-NINTH).

