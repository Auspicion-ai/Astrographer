# UR-05 — Refine the host-API token scan (and state what it is not)

**Status:** DRAFT · **Priority:** P1 · **Unblocks:** FR-12d · **Closes:** D-15
**Evidence:** the replica's “Content-window template” hint was refused; reworded to install.

## Why

`admitSource` refuses the **bare token** `window` anywhere in a module's text. That blocks
legitimate user-visible text (the replica's template hint), not just host access. The same
scan is documented as trivially evaded (`globalThis.provident`, dynamic `import()`), so it
is an ergonomics/honesty gap rather than a boundary.

## Requested change

1. Match **member access**, not the bare word: refuse `window.`, `globalThis.provident`,
   `ipcRenderer.`, `contextBridge.`, `ipcMain.`, `webContents.` (and the equivalents the
   foundation already lists), while allowing the word in labels, headings and prose.
2. State plainly in `docs/guides/modules.md` that the gate is **not a sandbox** (the docs
   already say this for services; make it the module-surface rule).
3. Keep the refusal a **value naming its subject** (D-105), never a throw.

If the foundation prefers a stronger control, the alternative is a sanctioned API surface
(the existing ctx keys) and a true deny for the host names — not a broader text ban.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | a module whose UI label contains “window” | installs; the label renders |
| A-2 | a module that reads `window.provident` | refused `host-api-token`, naming the token |
| A-3 | a module that reads `globalThis.provident` | refused (or contained by the sanctioned route) |
| A-4 | a module that only *mentions* the word in a comment/label | installs |
| A-5 | dynamic `import()` / an undeclared fetch | the docs/refusal state the honest posture; no false “sandbox” claim |

## Touch points

`src/main/modules/admission.ts` (the token scan), `docs/guides/modules.md` §6 (what a
module must never do) and the services page's not-a-sandbox paragraph. Add the two
acceptance rows to the admission unit test.

## Risks / compatibility

A member-access scan is narrower than today's ban; a module that relied on the ban being
absent is already trusted-equivalent to `code` (the install gate). The refusal vocabulary
and subject naming stay unchanged.

## Size

Small.
