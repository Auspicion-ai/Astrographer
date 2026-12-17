# FR-03 — Module-declared records and store families

**Status:** PARTIAL — the shape **is** the store constraint the module registers (D-466/CH-203 client, D-467/CH-204 main), and the record is created by registering it: the repair writes the default, so no `shape`/`placeholder` member is requested. The agent write route (D-469) and the pair lifecycle (D-468) landed; the residual is upgrade semantics: a source replacement keeps the old pairs until the module deactivates (pairs die with the module, D-468), and the policy half closed at D-508 — no capability is missing. · **Priority:** P0 · **Defects:** D-3
**Use case:** Astrographer's documents, links, display state and templates are records in
the app's store. A module cannot declare a family, a root or a shape, so the replica
keeps documents as authored graph content and the MCP data surface, the record engine and
the tab/display persistence cannot see them.

## Today (foundation)

- The declared roots are a boot literal: `declaredRoots: [...tabsDeclaredRoots(),
  ...viewDeclaredRoots()]` (`src/main/main.ts`); the families are
  `['tabs']`, `['panes']`, `['zones']`, `['theme']`, `['drag']`
  (`src/main/tabs-record/index.ts`, `src/main/view-record/index.ts`).
- `src/main/data/surface.ts` accepts writes at any *undeclared* root but enforces
  tier/shape only for a declared one; a module has no route to add one.
- A module's main half cannot read or write the store
  (`src/main/modules/activation.ts`, `refusingStore`).

## Requested contract

```ts
interface ModuleFamilyDeclaration {
  /** Family name; the address root is [name]. */
  readonly name: string
  readonly tier: 'file' | 'mem' | 'temp'
  /** A JSON shape the host validates on every write. */
  readonly shape: 'opaque' | Readonly<Record<string, unknown>>  // JSON-schema subset
  /** The value the family's creation repair mints (never a memberless record). */
  readonly placeholder?: Readonly<Record<string, unknown>>
  /** Address-keyed invariants the host installs, using the store's own constraint pair. */
  readonly constraints?: readonly {
    readonly address: readonly (string | number)[]
    readonly id: string
    readonly body: string        // function-STRING, compiled by the host
  }[]
  /** Who may write: the declaring module's tools, the app's UI, or both. */
  readonly authority?: 'module' | 'app' | 'both'
}
// capabilities.families?: readonly ModuleFamilyDeclaration[]
```

Semantics:

1. **Composition.** A declared family joins the registry's declared root set and the
   data surface's validation set at boot (and after a post-boot install once FR-12's
   capability fidelity lands). A name that collides with a foundation root is refused
   `family-duplicate`.
2. **Shape + placeholder.** Every write is validated against `shape`; a family whose
   creation repair has no record receives `placeholder` (the rule the foundation already
   applies to `panes-must-stand`).
3. **Constraints.** A declared constraint is installed by the host's own registration
   path; its body is a function-STRING compiled once. The family owner cannot install a
   constraint at another family's address (`family-address-refused`).
4. **Access.** The declaring module's main half gets a scoped surface:
   `ctx.family(name)` → `{ read(address), list(prefix), write(address, value), watch(...) }`.
   Reads are synchronous; writes go through the channel's one-writer turn (they are
   writes the channel executes, not a bypass of the reentrant rule). `authority` decides
   whether the app's UI/data surface may write it.
5. **MCP/agent visibility.** A family is addressable through `provident.data.read/write`
   under the existing `data` group; the family's shape/tier still apply. An app can mark
   a family `authority:'module'` so agents can read but not write it.
6. **Persistence.** `file` uses the same atomic profile write; `mem`/`temp` are
   process-lifetime. A module's storage (FR-02) is not the same thing: files vs records.

## Security and gating

- A module can write only the families it declares (plus ones it is explicitly granted);
  cross-family writes are refused by name.
- The host owns validation and repair; a module cannot declare a constraint on another
  family's address.
- The `data` group still gates agent access; a module cannot grant itself a group.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | declare a `documents` family; write through the module tool | read-back shows the record; `provident.data.read` sees it |
| A-2 | write a member that violates `shape` | refusal naming the member; store unchanged |
| A-3 | boot with no record | `placeholder` is minted by the creation repair |
| A-4 | install a constraint; write a violating value | the repair fires; the store is legal |
| A-5 | another module names the family in a write | `family-address-refused` |
| A-6 | restart | `file` survives; `mem` is gone; `temp` is gone |
| A-7 | agent writes under `authority:'module'` | read allowed, write refused by the family's authority |
| A-8 | family name = `tabs` | `family-duplicate` at admission; boot continues |
| A-9 | post-boot install of a family | joins the declared set without restart (with FR-12) |

## Compatibility

Additive capability; foundation families unchanged. The data surface must grow from a
literal root list to "foundation ∪ module families" (a single composed set), and the
view/tabs records keep ownership of their own roots.

## Alternatives considered

- **Let modules write raw addresses on the app store.** Unvalidated, no shape, no
  ownership, no repair; rejected.
- **Use FR-02 files only.** No constraints, no data-surface/MCP visibility, no repair;
  fine for a template, not for documents.
- **A second store per module.** Two authorities over one app; rejected (the foundation's
  own one-store rule, `C-13`/`D-312`).

## Open questions

1. Should `shape` be full JSON Schema or the foundation's own member validator?
   Recommendation: reuse the view record's member-by-member style; no new schema engine.
2. Can a family be shared by two modules (e.g. documents + links)? Recommendation: one
   declaring owner; others get a read/write grant in `requires`/coeffects.
3. Does a family appear in the operator settings surface? Recommendation: a read-only
   census row (name, tier, owner), no generic editing.

## Size / dependencies

Registry + view/data composition + a module family surface + shape validation. Depends on
FR-01 for UI access and FR-02 for nothing (records use the profile store).
