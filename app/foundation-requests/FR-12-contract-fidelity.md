# FR-12 — Contract-fidelity fixes for capabilities modules already declare

**Status:** LANDED — the census carries the declared set (CH-180/D-443), hooks/transforms retired (D-352), version ranges implemented, one `ModuleManifest` (0.1.2 `provident-electron/types`), object `css.style` handled. · **Priority:** P2 · **Defects:** D-12, D-13, D-15, D-17, D-18, D-19
**Use case:** These are not new features; they are places where the module contract says
one thing and the host does another. The replica hit D-15 (its own UI text was refused)
and D-19 (an object `css.style` apply rendered nothing) while building.

## 12a — Installed modules lose part of their declared surface (D-12)

**Now:** `parseCapabilities` (`src/main/mcp-server.ts`) keeps
`tools/hooks/transforms/groups/panes/templates` for an installed module's census row; a
seeded artifact keeps the whole JSON (`src/main/modules/seed.ts`). `listeners`,
`services`, `placeholders` (and a structural `zones`) vanish from an installed module's
row, so `module.list`, a re-install and any census reader see an asymmetric surface.

**Ask:** carry the full `ModuleCapabilities` in the census row; compare against the same
shape for both delivery arms.
**Acceptance:** install the replica's manifest via `module.install`; `module.list`
returns `listeners`/`services`/`placeholders` exactly as the artifact declares; a re-boot
from that row activates identically to a seeded one.

## 12b — `coeffects.placeholders` can never be satisfied (D-12)

**Now:** `facts().placeholders` is hard-coded `[]` (`src/main/main.ts`), so a module
declaring a placeholder co-effect is permanently `inactive`.
**Ask:** populate `facts.placeholders` from the registry's declared placeholders (and
declare what a module can legitimately depend on).
**Acceptance:** a module requiring a declared placeholder activates; removing it
deactivates; `inactive()` names it.

## 12c — `hooks` and `transforms` are declared but never executed (D-13)

**Now:** both are in `ModuleCapabilities` and parsed, but no consumer under `src/` runs
them. A module author reading the contract would expect otherwise.
**Ask:** either execute them (render hook after a render pass; emit-only transform with
DOM/SSR parity and containment, the old fork's model) or remove them from the contract
and state the omission in `docs/guides/modules.md`.
**Acceptance (if executed):** a declared hook runs once per render; a throwing hook is
contained; a transform appears in `get_rendered_html`, `ssrHtml` and `get_markdown` but
not in the operator's live DOM (or wherever the parity rule lands, stated once).

## 12d — The host-API token scan is textual and blocks legitimate UI text (D-15)

**Now:** `admitSource` (`src/main/modules/admission.ts`) refuses the bare token `window`
anywhere in a module's text. The replica's hint "Content-window template" was refused;
it was reworded. The same scan is documented as trivially evaded (`globalThis.provident`,
dynamic `import()`), so it is not a boundary.
**Ask:** match member access (e.g. `window.`/`globalThis.`) or a sanctioned API surface,
and state plainly in the guide that the gate is not a sandbox.
**Acceptance:** a module whose user-visible text contains the word passes admission; a
module that reaches `globalThis.provident` is still refused (or contained by a real
route, if one is chosen); the docs say which.

## 12e — Version ranges are comparison-only; the guide's own example fails (D-17)

**Now:** `satisfies` (`src/main/modules/resolver.ts`) accepts `> >= < <= =` and bare
exact dotted numerics; `docs/guides/modules.md` uses `"app": "^0.1.0"`, which is
unsatisfied.
**Ask:** implement caret/tilde (and document wildcards if added), or change the guide to
a supported range and state the grammar.
**Acceptance:** `^0.1.0` against app `0.1.0` satisfies (if adopted); the guide's example
boots as written; an unparsable range is `range-invalid` (a named refusal, not silence).

## 12f — `ModuleManifest` is declared twice (D-18)

**Now:** `src/shared/module-contract.ts` carries `client`, `requires`, `coeffects`; the
legacy `src/shared/types.ts` manifest omits `client`. Both shipped modules intersect
locally to work around it.
**Ask:** one declaration, re-exported under the legacy name; delete the divergent twin.
**Acceptance:** `tsc` fails on a manifest missing `client`; the two shipped modules drop
their local intersections.

## 12g — `css.style` applied as an object renders empty (D-19)

**Now:** authored `css.style` objects serialise; a runtime `apply` of
`{targetProp:'css.style', value:{...}}` adds an un-serialised layer and the attribute
renders empty (`provident-ssr` apply vs `legacy-handlers.cssValue`). The replica passes a
string.
**Ask:** serialise object `css.style` in the apply path, or refuse an object by name —
one spelling for authored and applied CSS.
**Acceptance:** both forms render the same `style` attribute; an unsupported value is a
named refusal, not an empty attribute.

## Size / dependencies

Each item is small and independent; 12a/12b are census/registry plumbing, 12c is a
decision with either a feature or a contract deletion, 12d is admission, 12e resolver +
docs, 12f a type merge, 12g is in `provident-ssr` (the foundation files it as an upstream
request) or worked around in the foundation's apply wrapper.
