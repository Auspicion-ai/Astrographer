# FR-04 — Module stylesheet and theme-token contribution

**Status:** LANDED — `capabilities.styles` + published tokens (used by the replica). · **Priority:** P1 · **Defects:** D-4, D-19
**Use case:** Astrographer's panes, editor, tree rows, hover preview, modal and theme
depend on app CSS and a 15-token theme layer. A module today can only author inline
`css.style` and use classes that already exist in the shell's single stylesheet, so the
replica cannot express the app's own rules and falls back to inline properties.

## Today (foundation)

- The only page CSS is the shell's `<style>` block (`src/renderer/index.html`); the
  foundation states why a shell sheet is allowed.
- Authored nodes carry `css.classes` + `css.style`; a class with no rule paints nothing.
- The theme is one attribute (`html[theme]`) over a foundation-owned token set
  (`src/shared/theme.ts`, `src/main/view-record/index.ts`, `theme-must-stand`).
- Runtime `apply` of `css.style` with an **object** adds an un-serialised layer and the
  attribute renders empty (`provident-ssr` `dist/core/node.js` apply path); authored
  objects serialise via `cssValue` in `dist/core/legacy-handlers.js`. The replica passes
  a **string** as a workaround (D-19).

## Requested contract

```ts
interface ModuleStylesDeclaration {
  /** A scoped stylesheet. Every selector must be prefixed with the module scope. */
  readonly css?: string
  /** Optional token overrides. They join the theme family, not a second mechanism. */
  readonly tokens?: {
    readonly light?: Readonly<Record<string, string>>
    readonly dark?: Readonly<Record<string, string>>
  }
}
// capabilities.styles?: ModuleStylesDeclaration
```

Semantics:

1. **Scope by construction.** Every contributed root node gets `data-module="<name>"`
   (the host adds it at composition; it is not authored). The host injects
   `<style data-module="<name>">`; every author selector must start with
   `[data-module="<name>"]` or be an at-rule. A selector without the prefix is refused
   `style-unscoped` (the whole sheet, so a partial app style cannot ship).
2. **No global surface.** `@import` and external `url()` are refused (`style-external`);
   `data:` URLs are allowed if the foundation's CSP permits them. `@font-face` is
   out of scope.
3. **Tokens.** `tokens.light`/`tokens.dark` are written into the theme family as the
   module's own declarations, merged after the foundation's default and before the
   operator's explicit choice. A token the foundation owns is overridable only if the
   theme record says so; otherwise `token-reserved`.
4. **Lifecycle.** The `<style>` element and tokens are installed at activation and
   removed at deactivation/disable; an update replaces the sheet in one act. Removing a
   sheet restores the prior computed look; no stale rule survives.
5. **Hot update.** `module.update` re-injects and re-scopes without a reload (with
   FR-12's post-boot fidelity).
6. **`css.style` fix.** The apply path serialises an object value for `css.style` the
   same way authored CSS does (D-19), or refuses an object by name — one spelling.

## Security and gating

The capability is presentational; `module` is required, `code` already governs executable
module text. CSS is not executed code, but it can exfiltrate via `url()`/`@import`, which
the host refuses. Scoping prevents one module from restyling another module or the shell.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare `.row { color: red }` scoped | only contributed nodes are red; shell and other modules unchanged |
| A-2 | declare an unscoped selector | `style-unscoped`; no sheet injected |
| A-3 | declare `@import`/remote `url()` | `style-external`; no fetch |
| A-4 | override `--accent` in light/dark | computed token changes in that theme only |
| A-5 | deactivate | the style element and tokens are gone; the prior look returns |
| A-6 | update the sheet | new rules apply without a reload; old rules gone |
| A-7 | two modules declare the same class | each is scoped; no cross-paint |
| A-8 | `css.style` object apply | serialised like authored CSS (D-19 closed) |

## Compatibility

Additive manifest member. The foundation's sheet stays the base; module sheets are
additional and removable. No existing selector changes meaning.

## Alternatives considered

- **Require modules to inline every style.** What the replica does; unusable for hover,
  focus, pseudo-elements, transitions and theme states.
- **Let modules append a `<style>` to global scope.** Simple, but one module can restyle
  the shell or another app; rejected.
- **Shadow DOM per module.** Strong isolation, but the foundation's zones/panes rely on
  inherited zone classes and the shell sheet; rejected for now.

## Open questions

1. Scope by attribute prefix (proposed) or by a host-side selector rewrite? The attribute
   is explicit and checkable; a rewrite is invisible magic. Recommendation: prefix.
2. Should token overrides be per-module or app-owned with module suggestions? The app's
   theme is a user choice; a module silently changing it is a policy question.
3. Do module CSS files count as code for the `code` gate? Recommendation: no, but the
   `@import`/`url()` refusal is the safety half.

## Size / dependencies

Host sheet injection/removal, selector lint, token composition, `css.style` serialise fix.
Independent of FR-01..03; used by FR-05/06/11.
