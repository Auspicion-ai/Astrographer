# FR-22 — the storage door answers a refusal instead of rejecting it, and writes in place (a torn write reverts a corpus to its seed)

**Status:** **ANSWERED IN `provident-electron@0.2.1` (P21, `2026-12-17`).** Registry `gitHead` **`a6243415` = `CH-319`** (tarball
`provident-electron-0.2.1.tgz`, shasum `9d31333785ee5b977b0245b6585d1f9d60029301`, 21 files / 7,581,330 B unpacked); the patch is
`CH-319`'s `src/main/modules/storage.ts` (temp + fsync + rename, `D-585`) and the `docs/guides/modules.md` paragraph that states a
refusal as a resolved value with the 1 MiB `storage-body-refused` bound named. **Every ask holds, measured on THIS app** by
`npm run verify:release` (41 rows, `scripts/verify-release-021.mjs`): *a durable write is a RENAME — the record stands on a NEW
inode*; *a reader holding the OLD fd still reads the OLD WHOLE record*; *no `.tmp` sibling survives the write*; *a concurrent reader
NEVER sees a torn record across 10 large writes (15,903 reads, 0 partials)*; *a refusal past the 1 MiB bound is a RESOLVED VALUE the
consumer sees (`storage-body-refused`, not a throw)*; *the refused write left the live file BYTE-IDENTICAL*; *the module restored
its in-memory document*; *the consumer's EXISTING check still matches the door (`lastWrite.ok === false` + the host reason) —
`status === 'answered'` needs no change*. **No consumer change was required** (ask 1's documented-value arm is what
`commitDurable` already implemented), and ask 3 is answered by a sentence (the main-half family write is stated as absent with its
`ctx.storage`/client-half alternative). `DEFECTS.md` **D-74** is FIXED on both halves.
**Status (SUPERSEDED `2026-12-17`):** OPEN (2026-12-16) — filed from `provident-electron@0.1.10`
**Priority:** P1 — the only durability path a module has, and a consumer cannot observe its failure
**Consumer defects:** `DEFECTS.md` **D-74** (host half; the replica half is fixed), **D-79** (the cascade record write that had to be re-routed)
**Consumer work landed against it:** `FOUNDATION-UPDATE.md` HUNDRED-AND-TWENTY-FIFTH (F1/F4) and HUNDRED-AND-THIRTIETH (D-79)

## What was measured

`ctx.storage(root).write(path, text)` is `async` and **resolves** both outcomes:

```js
// node_modules/provident-electron/dist/main/main.mjs:38707-38734
if (bytes > STORAGE_FILE_LIMIT) return refuse3("storage-body-refused", …);   // ← a VALUE, not a throw
await writeFile(at.abs, text2, "utf8");
return { status: "answered", bytes };
```

Two consequences a consumer meets, both measured in a nine-module deployment:

1. **A refusal is invisible to `.catch`.** The consumer's write had been `store.write(...).catch(() => {})`; the `.catch` never fired, so **no failed durable write was observable at all**. The `STORAGE_FILE_LIMIT` (1 MiB) was a silent cliff: past it every edit was remembered in memory and lost on restart. Our fix is now an awaited receipt that checks `status === 'answered'` and surfaces `hostReason` — that is a consumer-side bandage over a door that reports failure as data.
2. **The write is in place (no temp + rename, no fsync).** A crash mid-`writeFile` leaves `corpus.json` truncated; the boot path then logs *"stored corpus unreadable — using the authored seed"* and the next persist replaces the user's whole corpus with the seed. We can observe this (`read` → `{status:'answered', text:null}` is indistinguishable from ENOENT) but we cannot fix it.

A third, related seam: `ctx.store.write(['<family-root>'], 'file', record)` **throws** for a durable family root — the address door refuses it. That is correct (a family is not an address) but the type surface offers no main-half family write at all, so a module that must persist a main-half record ends up storing it in its storage root instead (what we now do for cascade bundles) or writing it from the client half (what `corpus-view` does). D-79 carries the measurement.

## Ask (three shapes, any one is enough)

1. **Reject, or say it is a value.** Either make a refusal reject the returned promise (so `.catch` is the natural handler), or state in `docs/guides/modules.md` that a storage refusal is a **resolved value** and every caller must check it — with the `body-refused` bound named. Silence is the hazard.
2. **Temp + rename** (write `path.tmp`, fsync, rename) so a torn write cannot destroy the live record; a boot then sees either the old record or the new one.
3. **A main-half family write**, or a sentence saying there is none and that a durable main-half record belongs in the module's storage root. Today a module learns this by throwing.

## Consumer-side status

`commitDurable` awaits and checks; `persistCascades` now answers a receipt and refuses by name; the corpus's boot path tolerates a truncated file (logs and seeds rather than crashing). The torn-write window remains, and it is the one that can still lose an operator's corpus.
