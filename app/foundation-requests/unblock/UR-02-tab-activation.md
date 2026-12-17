# UR-02 — Activate (or focus) a module's own tab

**Status:** DRAFT · **Priority:** **P0** · **Unblocks:** FR-06 · **Closes:** D-22
**Evidence:** `../../FOUNDATION-UPDATE.md` §3, `../../DEFECTS.md` D-22.

## Why

The tab door landed (C-22/D-409, CH-155) and live templates landed (CH-149), but a module
cannot make its own tab current. The replica tried five fixed document templates:
`tabs.open('doc-architecture')` added the row with `active:false`, the landing row stayed
active, and the stage paint hid the opened target. A document-tab replica (Astrographer's
core tab flow) is therefore not expressible.

## Current behaviour

- `src/renderer/tabs-door.ts` (`createTabsDoor`): `open` commits
  `{ id, target, active: false, label }`; `close` removes; there is **no focus/activate
  member**.
- `src/shared/module-contract.ts` (`TabsDoor`): `list`, `open`, `close` only; the comment
  states “no reorder and no activation member exists”.
- The strip/stage paint keys on the **active** row; a non-active target is hidden.
- `docs/guides/modules.md` §2 says the same.

## Requested change

Either:

1. **Preferred:** `open(key)` finds-or-opens the module's own template **and makes it
   active** (the record's `active`/focused seat follows), or
2. add `focus(key: string): Promise<TabsActAnswer>` (and optionally `active()`), with the
   paint driven by the focused key.

Rules to keep: only the module's own declared template (`tabs-foreign` otherwise), no
reorder position, close of the active key falls back to the previous tab or the landing
row, and an inactive/seated template is not auto-focused.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare a template `{key:'doc-a', target:'page-a', label:'A', stage:'open-a'}`; `tabs.open('doc-a')` | the row exists, is **active**, and `page-a` is shown |
| A-2 | `tabs.open('doc-a')` again | find-or-focus, no duplicate row |
| A-3 | `tabs.close('doc-a')` while active | the previous tab or the landing row becomes active; its target shows |
| A-4 | restart | the active key and the order restore |
| A-5 | another module calls `tabs.open('doc-a')` | `tabs-foreign`; no activation |
| A-6 | a template seated at boot but never opened | it is not active and its target is hidden |
| A-7 | `focus` on an unknown key | `tabs-unknown` (or `tabs-unavailable` in a realm with no record) |

## Touch points

`src/renderer/tabs-door.ts`, `src/main/tabs-record/index.ts` (the commit/activation
semantics and the order seat), `src/renderer/renderer.ts` (the stage paint/active key),
`src/shared/module-contract.ts` (`TabsDoor`), `docs/guides/modules.md` §2.

## Compatibility

`open` becoming active is a behaviour change for a module that used it to pre-open a tab
without showing it; no shipped module does. If `focus` is added instead, `open` keeps its
current meaning and the first set should use `open` + `focus` together.

## Size

Small–medium: door + record activation + paint + two rows (one live, one unit).
