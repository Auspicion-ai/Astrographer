# FR-07 — Complete module-pane layout wiring (resize, placement, focus)

**Status:** LANDED — pane completeness, the pane-zone check and the zone axis. · **Priority:** P1 · **Defects:** D-7
**Use case:** Astrographer's nine panes are all resizable, movable between zones, ordered
within a zone, and (for some) focusable. The replica's six module panes collapse and move,
but have **no resize strip**, cannot be re-parented by a record write, and have no focus
state.

## Today (foundation)

- **Supported for module panes:** record mint, container/head/body/collapse/grip
  discovery (`composePaneCensus`), move grips + four drops, status indicator.
- **Resize strips:** the handle list is a fixed foundation literal
  (`src/renderer/renderer.ts`, `PANE_DRAG_HANDLES`); `rebindAll` walks only that list.
  Three comments describe an `attachHandle` member for a second attach instant; the
  returned composition has no such member (doc/code drift).
- **Placement:** the arrangement turn loops `DECLARED_PANE_IDS`, which since the module
  adoption is `['pane-inspector']` only. A module pane's paint follows its record's
  `zone`, but a record write naming a different zone/`index` does not re-parent or
  reorder the DOM node.
- **Focus:** the `['focus']` family was deleted; `provident.focus` is a tab act. No pane
  focus seam exists.

## Requested contract

No new authoring API is strictly needed; complete the composition the pane declaration
already implies, with two optional members where the behaviour is not universal.

```ts
interface PaneDeclaration {
  // ...existing...
  /** A resize strip on the zone's adjustable axis; default true for zone panes. */
  readonly resizable?: boolean
  /** Opt into the pane-focus state/class (default false). */
  readonly focusable?: boolean
}
```

Semantics:

1. **Resize.** For every composed pane with `resizable !== false` and a zone whose axis
   is adjustable, the host composes the same affordance a foundation pane gets, attaches
   it at boot and after every re-composition, and removes it on withdraw. The gesture
   writes the pane record (`width`/`height`) through the existing controller; the
   foundation's clamp and one-commit rule are unchanged.
2. **Placement.** The arrangement turn loops the **composed** pane set (foundation ∪
   module panes), reads each pane's record `zone`/`index`, and places it in the
   corresponding zone container. A write that changes `zone`/`index` re-parents/reorders
   the node at the delivery; no module action is required.
3. **Focus.** A `focusable` pane receives the app's focus state as a single class
   (`is-focused`) and a `focus`/`blur` handler pair; the host keeps one focused pane. If
   the app does not need it, nothing changes.
4. **Withdraw.** Disabling a module removes its strips and drops and restores the zone
   arrangement without the pane.

## Security and gating

Presentation only; `module` is required. Resize writes are the pane record's, so the
existing family validation applies. A module cannot resize another module's pane.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | boot a declared pane in `left` | a resize strip is present and drags the width; the record updates |
| A-2 | set `resizable: false` | no strip; the pane keeps the zone's figure |
| A-3 | write `['panes',<id>,'zone'] = 'right'` | the pane's node moves to the right container; the class follows |
| A-4 | write `index` within a zone | the pane reorders among its siblings |
| A-5 | deactivate the module mid-gesture | the strip is removed; no orphan listener |
| A-6 | `focusable: true`, click the pane | `is-focused` on exactly one pane; blur clears |
| A-7 | two module panes, one foundation pane | all three participate; order stable |

## Compatibility

Additive members; the defaults give existing module panes a resize strip (a behaviour
change) — if that is undesirable, default `resizable` to `false` and let apps opt in.
The arrangement change is a fix: foundation panes keep their placement.

## Alternatives considered

- **An app must add its own resize controller.** That is the foundation's gesture stack
  (capture, threshold, cancel, commit) repeated per app; rejected.
- **A module-authored strip with a custom handler.** The foundation's resize writes a
  record the module does not own; duplicating the controller invites two authorities.
- **No focus seam.** Acceptable if focus is not part of the app contract; the replica
  does not need it, so it is optional here.

## Open questions

1. Default `resizable` true or false? A module pane that opts out is a deliberate choice;
   defaulting true is the least surprising ("a pane is a pane").
2. Should `index` be authoritative across zones or within a zone? The view record's
   member semantics already answer this; the arrangement must read the same rule.
3. Does the pane-focus class belong to the theme or the record? Class only in phase 1.

## Size / dependencies

Extend the pane census (strip), fix `rebindAll`/attach, change the arrangement loop to the
composed set, optional focus class + handlers. Independent of FR-01..06; improves FR-05/06
layouts.
