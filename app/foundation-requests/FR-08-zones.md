# FR-08 — Declared zones

**Status:** LANDED — `capabilities.zones`. · **Priority:** P2 · **Defects:** D-8
**Use case:** Astrographer uses the same four zones as the foundation, so the replica
does not need a fifth. A full app platform does: a second bottom bar, an inset rail, an
app-specific top strip. Today a module cannot add a zone, and a declared zone id would
enter the registry's id domain without a node, axis, strip or control.

## Today (foundation)

- The four zone nodes are authored literals (`src/shared/demo-envelope.ts`, ids
  `top|bottom|left|right`).
- The layout axis table is a closed four (`src/renderer/renderer.ts`,
  `LAYOUT_ZONE_AXES`); the collapse controls are four literals; the pane fill-axis table
  is a closed four (`paneFillAxisOf`).
- The registry reads a `capabilities.zones` member structurally
  (`src/shared/registry/index.ts`) so an id can enter the domain, but
  `parseCapabilities` does not carry it (`src/main/mcp-server.ts`) and
  `declaredZoneIds()` is consumed only as the record's validation set. No node exists.
- Declaring a composed zone is deferred by name in the pane-declaration design
  (`ASM-PD-3`).

## Requested contract

```ts
interface ModuleZoneDeclaration {
  readonly id: string                  // no reserved foundation id; no '.'/':'
  readonly axis: 'x' | 'y'             // the axis the zone's size fixes
  readonly placement: 'flow'           // where it sits among the four foundation zones
  readonly size?: { readonly default: number; readonly min: number; readonly max: number }
  readonly collapsed?: boolean
}
// capabilities.zones?: readonly ModuleZoneDeclaration[]
```

Semantics:

1. The host authors one zone node + container per declaration (the same shape the four
   foundation zones use: `zone="<id>"`, `data-orientation`, fixed box, strip, collapse
   control) and composes the layout axis/fill tables with the declarations.
2. The view record's zone domain becomes "foundation ∪ declared zones"; the zone family
   mints the declared zone's record (size/collapsed) with the declaration's defaults.
3. A pane's `zone` may name a declared zone; the paint/collapse/gutter wiring composes it
   like a foundation zone.
4. Placement among the four is explicit (`flow` order), so an app's extra rail has a
   defined position without a second CSS rule.
5. Removing the declaration (module disable) removes the zone and its panes' membership
   is refused by name (`zone-undeclared`), never silently moved.

## Security and gating

Presentation; `module` required. Reserved ids (`top|bottom|left|right`, and the layout
seats `stage`/`top-bar`) are refused. A declared zone cannot collide with another
module's (`zone-duplicate`).

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare zone `rail` (x, flow after left) | a rail node exists, has a strip and a collapse control |
| A-2 | declare a pane in `rail` | the pane paints, resizes (with FR-07) and collapses with the rail |
| A-3 | write `['zones','rail','size']` | the rail's track follows; clamp applies |
| A-4 | disable the module | the rail and its panes go; no orphan pane record |
| A-5 | declare id `left` or `stage` | `zone-reserved`; boot continues |
| A-6 | two modules declare `rail` | second `zone-duplicate` |
| A-7 | restart | the declared zone's record persists |

## Compatibility

Additive; the four foundation zones are unchanged. The layout tables become composed,
which is the only invasive part.

## Alternatives considered

- **Reuse one of the four zones.** What the replica does; an app with five regions cannot.
- **A CSS-only extra region (hand-written DOM).** Violates the foundation's
  "every element is provident data" rule and is invisible to MCP.
- **A zone record without a node.** Would paint nothing; rejected.

## Open questions

1. Is `placement` expressible without a second layout language? A simple flow order plus
   axis is enough for a rail/bar; a general grid is out of scope.
2. Should a declared zone have a default size or inherit `0` until painted? The
   foundation's family rule is "no figure is invented"; the declaration's default is the
   creation value, not a paint fallback.
3. Do declared zones appear in the operator's layout settings? A read-only row is enough.

## Size / dependencies

Envelope authoring + four composed tables + view-record zone domain + strips/collapse.
Larger than FR-07; no dependency on it, but they share the arrangement code.
