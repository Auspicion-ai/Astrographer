# UR-09 — Family shape, authority and agent-write policy (the rest of FR-03)

**Status:** PARTIAL — the constraint **is** the shape: the client half registers it on a declared family (D-466/CH-203) and the record is created by that registration (the repair writes the default). No declarative `shape`/`placeholder` member is requested. The agent write route (D-469) and the pair lifecycle (D-468) landed; the residual is a source replacement keeping the old pairs until the next deactivate. **Priority:** P2 · **Unblocks:** FR-03 · **Closes:** D-3 (residual)
**Evidence:** `src/shared/types.ts` (`ModuleFamilyDeclaration`) is `{root, record?, durable?}`;
the `data` register landed read-only for agents (CH-175), and a family has no shape,
placeholder or write authority.

## Why

The foundation landed `capabilities.families` (C-19/CH-150), but a family is only a root
with an initial record. The first set's FR-03 asked for:

- a **shape** the host validates on every write (the replica's documents/links need it),
- **authority**: the declaring module, the app UI, or both, and what an agent may do
  (`provident.data.read` currently answers; write/delete are `read-only`),
- a creation **value** — satisfied by the constraint repair's default (no separate `placeholder` member)
- optional **constraints** at an address under the family (the store already has the
  pair).

Without them a module family is an opaque root; the app's records are unvalidated and an
agent can never write one.

## Requested change

```ts
interface ModuleFamilyDeclaration {
  readonly root: string
  readonly record?: Readonly<Record<string, unknown>>   // creation value (today)
  readonly durable?: boolean
  /** A member validator the host applies to every write; absent = opaque. */
  readonly shape?: 'opaque' | Readonly<Record<string, 'string' | 'number' | 'boolean' | 'object'>>
  /** Who may write the family; default 'module' (today's posture). */
  readonly authority?: 'module' | 'app' | 'agent' | 'module+agent'
  /** Address-keyed invariants the host installs (the store's own pair). */
  readonly constraints?: readonly {
    readonly address: readonly (string | number)[]
    readonly id: string
    readonly body: string
  }[]
}
```

Rules:

1. `shape` is validated at the write; a member outside the declared type answers a refusal
   naming the member; the store is unchanged.
2. `authority` composes with the `data` register: the default stays read-only for agents;
   `agent`/`module+agent` opens `provident.data.write/delete` for that family only, under
   the existing `data` group.
3. A declared constraint is installed by the host at admission; its address must be under
   the family's root; a body that is not a compilable function-string is refused by name.
4. The declaration survives an installed row (see UR-07a) and the `module.list` census
   carries it.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare `shape:{id:'string', title:'string'}`; write `{id:1}` | refusal naming `id`; no store change |
| A-2 | write a legal shape | accepted; read-back |
| A-3 | `authority:'module'`, agent `provident.data.write` | `read-only` (today) |
| A-4 | `authority:'module+agent'`, agent write | accepted under the `data` group; read-back |
| A-5 | declare a constraint under the root; violate it | the repair fires; the store is legal |
| A-6 | constraint at another family's address | `family-address-refused` |
| A-7 | restart | `durable:true` survives; `mem` does not |
| A-8 | post-boot install | the family joins the declared roots and the census (with UR-07a) |

## Touch points

`src/shared/types.ts` (`ModuleFamilyDeclaration`), `src/main/modules/admission.ts`
(shape/authority/constraints), `src/main/view-record/index.ts` or the registry's family
mint, `src/main/data/surface.ts` (the agent-write arm), `docs/L2/` family page and
`docs/guides/modules.md` §4.

## Risks / compatibility

Keep the default `authority:'module'` so today's read-only posture is unchanged. Shape
validation is a member-type check, not a second schema engine; constraints reuse the
store's pair. A family that declares none behaves exactly as today.

## Size

Medium: contract + admission + write validation + the agent-write arm + rows.
