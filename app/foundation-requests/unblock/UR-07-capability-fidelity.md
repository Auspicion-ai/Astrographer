# UR-07 — Capability-fidelity pack (the open items of FR-12)

**Status:** DRAFT · **Priority:** P2 · **Unblocks:** FR-12 · **Closes:** D-12, D-13, D-17, D-18, D-19
**Evidence:** `../../DEFECTS.md` D-12/D-13/D-17/D-18/D-19; not re-measured in the retry.

These are small, independent items where the contract says one thing and the host does
another. Each can land alone; each needs one drivable row.

## 7a — Installed modules lose part of their declared surface (D-12)

`parseCapabilities` in `src/main/mcp-server.ts` keeps only
`tools/hooks/transforms/groups/panes/templates` for an installed row; a seeded artifact
keeps the full JSON. `listeners`, `services`, `placeholders`, `requests`, `storage`,
`dialogues`, `settings`, `styles`, `zones`, `families` vanish from `module.list` and any
re-install path.

**Ask:** carry the full `ModuleCapabilities` in the census row for both delivery arms.
**Row:** install the replica's manifest (`requests` + `storage` + `styles`); `module.list`
returns all three exactly as the artifact declares; a re-boot from that row activates
identically to a seeded one.

## 7b — `coeffects.placeholders` can never be satisfied (D-12)

`facts().placeholders` is hard-coded `[]` (`src/main/main.ts`).
**Ask:** populate it from the registry's declared placeholders.
**Row:** a module requiring a declared placeholder activates; removing it deactivates;
`inactive()` names it.

## 7c — `hooks` and `transforms` are declared but never executed (D-13)

Both are in `ModuleCapabilities` and parsed; no consumer under `src/` runs them.
**Ask:** execute them (render hook after a pass; emit-only transform with DOM/SSR/markdown
parity and containment), or remove the members and say so in the guide.
**Row (if executed):** a hook runs once per render; a throw is contained; a transform
appears in `get_rendered_html`, `ssrHtml` and `get_markdown` per the stated parity rule.

## 7d — Version ranges are comparison-only (D-17)

`satisfies` in `src/main/modules/resolver.ts` accepts `> >= < <= =` and exact dotted
numerics; `docs/guides/modules.md` uses `"app": "^0.1.0"`, which is unsatisfied.
**Ask:** support caret/tilde (and document wildcards if added), or fix the guide and name
an unparsable range (`range-invalid`) instead of answering false.
**Row:** `^0.1.0` against `0.1.0` satisfies (if adopted); the guide's example boots; a bad
range is a named refusal.

## 7e — Two `ModuleManifest` declarations (D-18)

`src/shared/module-contract.ts` carries `client`/`requires`/`coeffects`; the legacy
`src/shared/types.ts` manifest omits `client`; both shipped modules intersect locally.
**Ask:** one declaration, re-exported under the legacy name.
**Row:** `tsc` rejects a manifest missing `client`; the two shipped modules drop their
local intersections.

## 7f — `css.style` applied as an object renders empty (D-19)

Authored `css.style` objects serialise; a runtime `apply` of
`{ targetProp:'css.style', value:{…} }` adds an un-serialised layer and the attribute is
empty (`provident-ssr` apply vs `legacy-handlers.cssValue`).
**Ask:** serialise an object in the apply path, or refuse it by name — one spelling.
**Row:** both forms emit the same `style` attribute; an unsupported value is a named
refusal, not silence.

## Touch points / size

7a: `src/main/mcp-server.ts` + the store row. 7b: `src/main/main.ts` + `registry`.
7c: `src/renderer/extensions.ts` / the render flow (or the contract + guide). 7d:
`src/main/modules/resolver.ts` + the guide. 7e: `src/shared/types.ts` ←
`module-contract.ts`. 7f: the foundation's apply wrapper or the upstream `provident-ssr`
request. Each is small; 7c is the only design decision.
