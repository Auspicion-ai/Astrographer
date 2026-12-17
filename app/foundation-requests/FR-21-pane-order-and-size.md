**Status:** **ANSWERED IN THE PUBLISHED PACKAGE — `provident-electron@0.1.11` (A1, `2026-12-17`).** `npm view provident-electron dist-tags`
reads `latest: 0.1.11`; the packaged `dist/types/types.d.ts` **line 514** carries `readonly order?: number`, and the packaged `dist` is
**byte-identical** to the foundation's tree at **`7d68d83`** (`CH-299`, `git show`/`diff -r` clean) — tarball
`provident-electron-0.1.11.tgz`, shasum `033631ac08ea8269debd633aa0affe36a7ad298b`, 20 files / 7,435,462 B unpacked. `CH-297` (`D-561`) is
the whole difference from the published `0.1.10`: the declared `order` is written as the record's creation `index` and the declared
`width`/`height` are applied at the mint, with the stored `index`/figures remaining the operator's after that. Adopted by this app as unit
**A1**: `astrographer-shell` declares `order: 0` on `pane-settings` (with `height: 160`) and `order: 1` on `pane-search`; measured live at
980×720 the pane mints at **160 px** and stands **FIRST** in the rail, so a real press on `settings-stage-mode-html` reaches the control at
rail `scrollTop 0` (the reach cost the rail's whole **244 px** before). **D-66/D-67 are CLOSED** in `DEFECTS.md`.

**Status (SUPERSEDED `2026-12-17`):** **FIXED IN THE TREE, NOT IN THE PUBLISHED PACKAGE** (corrected `2026-12-16`; kept verbatim as the
record of that day's reading, with two figure corrections). `CH-297`/`D-561` landed at `1f4ba19` — the tree, not an artifact: the then-
`latest` `provident-electron@0.1.10` was published **`2026-12-15T21:25:28Z`** from `7863a53` (not the `2026-12-13` this line first said), five
hours *before* `1f4ba19`, and its `dist/types/types.d.ts` `PaneDeclaration` carries **no** `order`: `paneOrderOf`/`paneSizeOf` in its
renderer are lookups of the *stored* record, not of a declaration. So D-66/D-67 stayed live on the deployed package (measured: every
rail pane minted at 100 px in activation order) until `0.1.11` published and was adopted.

**Status (SUPERSEDED `2026-12-17`):** the *first* reading — *"ANSWERED in the published `provident-electron@0.1.10` (2026-12-15T21:25:28Z;
foundation `D-561`/`D-562`)"* — was **wrong**: the publish predated the commit, and the `paneSizeOf`/`paneOrderOf` names it cited are the
pre-existing view-client and drag lookups, not the declaration feeds. The foundation corrected the same misreading in `CH-299`
(`strata/records/foundation-010-publication.md`).
**Priority:** P2 — user-visible layout; a workaround exists for the size (the operator drags) and none for the order.
**Owning defects:** `DEFECTS.md` **D-67** (no declaration-level pane order) and **D-66** (a declared `width`/`height` is inert) — both
**CLOSED `2026-12-17`**.

## What a module can say today (as filed — `0.1.10`)

`PaneDeclaration` carries `zone`, `width`, `height`, `head`, `body`, `constraints`, `listeners` — and **no `order`**. The type says of
`width`/`height`: *"The axis defaults, used ONLY by a creation with no stored record"*.

## What was measured (a nine-module deployment, 980×720 — the `0.1.10` reading, kept as the record)

**Order.** The right rail composes `pane-gnosis-engine-documents`, `-query`, `-status`, `-wikis`, `pane-search`, `pane-settings`,
`pane-template-editor` at y = 190/290/390/490/590/690/790 inside a 456 px viewport — i.e. the modules' **activation order**, not any
declared intent. The settings pane therefore stands **6th of 7**, ~244 px below the fold (the rail's clamped max scroll), and the
editor's mode control that the operator changes most often needs a rail scroll to reach. `index` on the stored record is reachable only
through the operator's own drag, so a module that must be reachable at the top of a zone cannot say so.

**Size.** `astrographer-shell` declared `height: 240` on `pane-settings`. Measured on a fresh profile: the created record is the
foundation's **100 px** (`body 72`, `scrollHeight` 814) — identical to every other pane, with the declared figure ignored. So a module
cannot size its own pane either, and a pane whose content is taller than 100 px is a scrollport with ~8× overflow from birth. (The
workaround in use: the operator drags the grip once; the record persists.)

## What was measured after `0.1.11` (A1, `2026-12-17`, 980×720, fresh profile)

The same deployment with the two declarations added: the right rail composes `pane-settings` (y 190, **160 px**, body 132), `pane-search`,
then the gnosis four and the template pane. At rail `scrollTop 0` the settings pane is FIRST and wholly in view; the group (authored at
0.8rem, **118 px**) stands wholly inside the body's first viewport at `bodyScrollTop 0`; all three options hit-test to their own ids and a
real press on `settings-stage-mode-html` flips the stage's surface (`htmlHeight 198`) and writes `stageMode: 'rich'`. The rail still
scrolls the six panes below it (`scrollHeight - clientHeight = 304`), and the operator's stored `index`/figures still win after creation.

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

## Consumer-side status (updated `2026-12-17`)

The deployment adopted both members in unit **A1**: `order: 0` + `height: 160` on `pane-settings`, `order: 1` on `pane-search`, and the
group restored from the compaction to 0.8rem (the width's own ceiling — the 60 px rail body holds "Markdown" at 12.8 px and clips it at the
inherited 16 px). The mounted sub-container workaround is still owed to `DEFECTS.md` D-69; it is no longer needed for this group, which
stands inside the pane body's first viewport.
