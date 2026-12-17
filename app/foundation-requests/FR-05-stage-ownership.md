# FR-05 — App-owned stage regions

**Status:** LANDED — the stage has the id `stage`; the sample contents are excluded from the foundation build. · **Priority:** P1 · **Defects:** D-5, D-20 (stage half)
**Use case:** Astrographer owns its stage: landing, document bodies, the editor and the
commit warning. The replica can only contribute under the foundation's single
`demo-contents` id, so the foundation demo's landing, counter, gutter, echo and theme
cards remain in the same stage and a module cannot claim or clear it.

## Today (foundation)

- The stage is derived (flex remainder) and has **no id, record or paint**
  (`src/shared/demo-envelope.ts`, the stage style block).
- The foundation authors exactly one id in it, `demo-contents`
  (`DEMO_CONTENTS_ID`), and the shipped `demo` module contributes its pages there.
- `PLACEHOLDER_IDS` is a closed four for the isolated overlay only
  (`src/renderer/secure-panels.ts`); it is not a stage-region mechanism.
- A module can contribute under any existing authored id (`Runtime.contribute`), so
  `demo-contents` works by accident of that id existing.

## Requested contract

A stage-region declaration that owns its region and, when it wants, replaces the demo
contents.

```ts
interface ModuleStageDeclaration {
  /** The authored region id the module's contribution hangs under. */
  readonly id: string
  /** 'append' keeps existing stage content; 'replace' claims the stage. */
  readonly mode: 'append' | 'replace'
  /** Optional: the id a tab template's `target` may name. */
  readonly tabTarget?: boolean
}
// capabilities.stage?: ModuleStageDeclaration
```

Semantics:

1. The host authors a stage container `<div id="<id>" data-stage-region="<module>">`
   inside the stage at boot (before module composition), in the activation order.
2. `mode: 'replace'` hides the foundation's `demo-contents` container while the module is
   active; deactivation restores it. Two modules claiming `replace` is refused
   `stage-claim-conflict`; one `replace` plus `append` regions coexist.
3. A module contributes its UI by `ctx.graph({ parent: '<id>', nodes: [...] })`; the
   foundation's "every element is provident data" rule is unchanged.
4. `tabTarget: true` makes the region a lawful `target` for a tab template (FR-06), so a
   document tab and a stage region name the same page.
5. An app can declare a `stage` region even if it ships no tabs; the region is empty
   until the first contribution.

## Security and gating

A stage region is presentation; `module` is required. The `replace` claim is a
first-come boot decision, not a security boundary: a module can only hide the demo
contents, not the shell. The settings surface can show which module claims the stage.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare `append`; contribute a heading | heading appears in the stage; demo pages remain |
| A-2 | declare `replace`; contribute | demo contents hidden; the region is the only stage content |
| A-3 | deactivate the `replace` module | demo contents return; region gone |
| A-4 | two `replace` modules | second refused `stage-claim-conflict`; boot continues |
| A-5 | agent calls `provident.list_targets` | the region's nodes are addressable and `get_rendered_html` shows them |
| A-6 | tab template targets the region id | the tab paints the region (with FR-06) |

## Compatibility

Additive. The foundation's `demo-contents` remains for the demo module; no existing id
moves. A module that contributes under `demo-contents` today keeps working.

## Alternatives considered

- **Add `demo-contents`/`app-contents` to `PLACEHOLDER_IDS`.** The placeholder set is
  the isolated overlay's allow-list; conflating it with the stage would let a module fill
  overlay regions. Separate concept, separate declaration.
- **A profile flag that disables the demo module.** Useful (FR-13) but not a contract:
  every app would still need to know the demo's id.
- **Give the stage a record.** Unnecessary for contribution; a region id is enough.
  A record would help persistence of stage state (FR-03).

## Open questions

1. Is `replace` a declaration or a user setting? An app replacing the demo at boot is
   reasonable; an operator may want the demo back. Recommendation: declaration, surfaced
   in settings as a read-only "stage owner" row.
2. Should regions be ordered (a stage with a landing + document area)? A `order` member
   would let an app compose two regions; the replica needs only one. Recommendation:
   add `order` when a second use case appears.
3. Does a region need a default contribution (a landing) supplied by the host? No; an
   empty region is lawful.

## Size / dependencies

Stage authoring in the envelope + composition order + demo-contents visibility toggle.
Independent; FR-06 consumes `tabTarget`.
