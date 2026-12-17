# FR-21 — a pane declaration cannot state its PLACE or its SIZE, so a module's own settings surface stands 6th of 7 and 100 px tall

**Status:** ANSWERED in the published `provident-electron@0.1.10` (2026-12-15T21:25:28Z; foundation `D-561`/`D-562`): `PaneDeclaration.order` is written as the record's creation `index`, and the declared `width`/`height` are applied at creation; the stored `index`/figures remain the operator's after that. See `strata/records/fr21-pane-order-size.md` in the foundation. (2026-12-15, filed from `provident-electron@0.1.10`)
**Priority:** P2 — user-visible layout; a workaround exists for the size (the operator drags) and none for the order.
**Owning defects:** `DEFECTS.md` **D-67** (no declaration-level pane order), **D-66** (a declared `width`/`height` is inert).

## What a module can say today

`PaneDeclaration` carries `zone`, `width`, `height`, `head`, `body`, `constraints`, `listeners` — and **no `order`**. The type says of
`width`/`height`: *"The axis defaults, used ONLY by a creation with no stored record"*.

## What was measured (a nine-module deployment, 980×720)

**Order.** The right rail composes `pane-gnosis-engine-documents`, `-query`, `-status`, `-wikis`, `pane-search`, `pane-settings`,
`pane-template-editor` at y = 190/290/390/490/590/690/790 inside a 456 px viewport — i.e. the modules' **activation order**, not any
declared intent. The settings pane therefore stands **6th of 7**, ~244 px below the fold (the rail's clamped max scroll), and the
editor's mode control that the operator changes most often needs a rail scroll to reach. `index` on the stored record is reachable only
through the operator's own drag, so a module that must be reachable at the top of a zone cannot say so.

**Size.** `astrographer-shell` declared `height: 240` on `pane-settings`. Measured on a fresh profile: the created record is the
foundation's **100 px** (`body 72`, `scrollHeight` 814) — identical to every other pane, with the declared figure ignored. So a module
cannot size its own pane either, and a pane whose content is taller than 100 px is a scrollport with ~8× overflow from birth. (The
workaround in use: the operator drags the grip once; the record persists.)

## Why it matters downstream

A downstream module's settings surface is exactly the kind of pane that must be near the top and tall enough to hold its controls. With
neither member, the only path is (a) hope the operator drags it, or (b) ask the host to reorder — which a module cannot do. Our port had
to compact its mode group to 0.7rem and accept that the value row sits one short in-pane scroll below its options.

## Ask (either shape)

1. **`order`** on `PaneDeclaration` (validated per zone, the stored record's `index` still winning for the operator's own arrangement);
   or sort a zone by declaration order across modules; **and**
2. apply the declared `width`/`height` **at creation** (as the type already promises), so a module can size its pane; **or** state in the
   guide that a pane's figure is the operator's record only and a module may not size its pane (then say how a module should lay out for a
   100 px viewport).

A declaration that carries both but honours neither is the worst of the three: it reads as a capability.

## Consumer-side status

The deployment works around both: the group is compacted and painted in place (a mounted sub-container is refused — `DEFECTS.md` D-69),
and the operator's drag persists the size. No consumer change is planned against this request; it is filed as the upstream gap.
