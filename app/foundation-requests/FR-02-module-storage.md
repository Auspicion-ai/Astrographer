# FR-02 — Scoped durable storage for modules

**Status:** LANDED — storage roots and the main/client doors (used by the replica). · **Priority:** P0 · **Defects:** D-2
**Use case:** Astrographer persists a RAG store (`provident-rag*.json`), a template
(`provident-template.json`), operator settings and a module registry. A module cannot
read or write any of these, so the replica's corpus lives in renderer memory and is lost
on restart.

## Today (foundation)

- No storage/filesystem capability exists in `ModuleCapabilities`
  (`src/shared/types.ts`).
- The main half's `store` refuses every verb `reentrant-call`
  (`src/main/modules/activation.ts`, `refusingStore`).
- The client half's `store` is the renderer's separate WASM store with no `filePath`
  (`src/shared/store-realm.ts`); it is not the profile store.
- `file` durability in the data surface means "durable with no path"
  (`src/main/data/types.ts`); no module can name a file.

## Requested contract

A host-owned, per-module storage root. The module names a **root**, never a path; the
host joins it under the app's `userData`.

```ts
// capabilities
interface ModuleStorageDeclaration {
  readonly roots: readonly {
    readonly name: string                     // no separators; module-scoped
    readonly mode: 'read' | 'write' | 'readwrite'
    readonly format: 'text' | 'json'
    readonly maxBytes?: number                // default 1 MiB, host ceiling
  }[]
}
// capabilities.storage?: ModuleStorageDeclaration

// MainHalfCtx — additive
interface MainHalfStorage {
  read(root: string): string | null
  write(root: string, value: string): { readonly ok: true; readonly bytes: number } | Refusal
  delete(root: string): { readonly ok: boolean } | Refusal
  list(): readonly string[]
}
interface MainHalfCtx {
  // ...existing five...
  storage: MainHalfStorage
}
```

Semantics:

1. The file is `<userData>/modules/<module-name>/<root>`; the host refuses a name with
   separators, `..`, a leading dot, or a symlinked target (the same rule the foundation
   already applies to module sources).
2. Writes are atomic: temp + rename + fsync; a failed write leaves the previous value.
   A corrupt/unparsable file answers a refusal value, never a throw.
3. The declared `mode`/`format`/`maxBytes` are enforced by the host; an undeclared root
   is `storage-undeclared`, an oversized value `storage-too-large`.
4. The capability is main-half only. The client half reaches it through FR-01.
5. On deactivate, in-flight operations settle; the host does **not** delete the files
   (the inverse is "stop", not "erase"). The operator can inspect/erase the module
   directory from the settings surface.
6. A separate gate group (`storage`) is suggested; `module` is still required, and
   `code` for a module that carries an entry (the storage act is main-half code).

## Security and gating

- The host owns path resolution; the module never supplies an absolute path, `..`, a
  symlink, or a URL. This mirrors the service door's "no URL position" rule.
- Data at rest is app data, not a secret store; the host may encrypt later. Do not
  promise confidentiality the file system does not provide.
- A module that declares no `storage` gets no member (or a refusing one), so the
  capability is absent from the sanctioned surface, not present-and-refusing.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | write then read a declared root | byte/time round-trip; bytes reported |
| A-2 | restart the app | the value survives; read after boot answers it |
| A-3 | write a `..`/absolute/symlink root | refusal naming the rule; no file outside the module dir |
| A-4 | kill the process mid-write | the previous value remains readable (atomic temp+rename) |
| A-5 | write over `maxBytes` | `storage-too-large`; file unchanged |
| A-6 | write an undeclared root | `storage-undeclared` |
| A-7 | corrupt the file, read | refusal value, no throw, the app continues |
| A-8 | deactivate the module | in-flight write settles; a later write is refused `module-inactive` |
| A-9 | operator erase from settings | the files go; the module's next read answers null |

## Compatibility

Additive manifest member and ctx key. Externally, module data lives under a new
directory; no existing path moves. A module can migrate from its own file (written by
the current unsanctioned route) on first activation.

## Alternatives considered

- **Declared records only (FR-03) with a host store.** Better for queryable app data,
  but not every module needs a record family; a small keyed file store is the minimal
  primitive the app's template/settings need.
- **Let the main half use `node:fs`.** It can (trusted code, no sandbox), but that is
  exactly the unsanctioned route this request replaces: no containment, no quota, no
  inverse, no operator visibility.
- **A single app-wide data root.** Rejected for the same reason as absolute paths: one
  module could read another's data.

## Open questions

1. Sync or async? The entry is synchronous today; a sync read/write keeps the ctx simple
   and matches the store's shape. Recommendation: sync with small files and quotas.
2. Should `storage` be its own tool group, or join `module`+`code`? Recommendation: own
   group, so an operator can grant a read-only module storage separately.
3. Should the host expose a `watch` member for file changes made outside the app (the
   app's import writes its own files)? Not needed for phase 1; FR-03's records are.

## Size / dependencies

One main-side module (path resolution, atomic IO, quotas) + manifest parse + gating +
settings erase row. Depends on nothing; FR-01 is how the UI uses it.
