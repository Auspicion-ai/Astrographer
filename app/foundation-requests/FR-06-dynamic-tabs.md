# FR-06 — Dynamic tab API (open / focus / close / restore)

**Status:** LANDED — tab door + live templates + `tabs.focus` (UR-02, CH-178). · **Priority:** P1 · **Defects:** D-6
**Use case:** Astrographer opens one tab per document, focuses search/landing tabs,
closes them, restores the strip and each tab's display state. The replica cannot do any
of it: templates are fixed and boot-seated, the record's order is foundation-owned, and
no client API opens a tab.

## Today (foundation)

- `capabilities.templates` declares a `{label, target, key, constraint?, listener?,
  stage}`; `standTabTemplates` seats the row + an `order` key **at boot only**
  (`src/main/main.ts`, `src/main/tabs-record/index.ts`).
- The tabs record's seats (`order`, `landing`) and six constraints are foundation-owned;
  a template key equal to a seat is `template-key-owned`.
- The realm's stage table is composed from the **boot census** templates × published
  action names (`src/renderer/renderer.ts`), so a post-boot install's template never
  stands.
- There is no client ctx member for tabs; `provident.focus` is a tab act over MCP.
- Tab content/paint exists: a template's `target` names a page node and the paint drives
  `display` per row.

## Requested contract

Keep the static template for an app's fixed tabs; add a runtime API for document tabs.

```ts
interface ClientHalfTabs {
  open(input: { key: string; target: string; label: string; stage?: string }):
    Promise<{ readonly key: string; readonly active: boolean }>
  focus(key: string): Promise<void>
  close(key: string): Promise<void>
  update(key: string, patch: { label?: string; target?: string; stage?: string }): Promise<void>
  list(): Promise<readonly { key: string; label: string; target: string; active: boolean }[]>
}
// ClientHalfCtx.tabs: ClientHalfTabs

// optional: runtime template registration (instead of boot-only)
interface ClientHalfTabs { declareTemplate(input: { key: string; target: string; label: string; stage: string }): Promise<void> }
```

Semantics:

1. The **record remains the host's**; the client API sends intents, the host validates
   them and performs the record write with its own authority (the same one-writer rule as
   the view record). A module never writes `['tabs','order']`.
2. `open` is find-or-open by `key`: an existing key focuses; a new key appends to `order`
   in the module's activation order and becomes active. `close` removes the row and its
   order key; the host picks the next active (or landing).
3. A key is module-scoped (`<module>:<key>` internally) and must be a string without
   separators the host reserves; a template's seat names are refused.
4. `stage` names a published client action (the existing rule); `target` names an
   authored page node. `open` can omit `stage` for a content-only tab.
5. Display state (caret/scroll) is the existing record engine's per-tab entry; `open`
   restores it if present, `close` deletes it.
6. Activation re-seats the module's template rows **without a restart** (closing the
   boot-only gap), and deactivation closes the module's tabs (the inverse) or leaves them
   inert by declaration (`onDeactivate: 'close'|'keep'`).

## Security and gating

Tabs are presentation; `module` is required. The gate cannot change. A module's keys are
namespaced so one module cannot close another's tabs; the host refuses `close` on a key
it did not mint for that module.

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| A-1 | `open({key:'doc-a', target:'stage-a', label:'A', stage:'open-a'})` | one tab appears, active; the stage action runs on click |
| A-2 | `open` the same key again | focus, not a duplicate |
| A-3 | `close` the active tab | row/order removed; the next tab (or landing) becomes active |
| A-4 | restart | open tabs, order and active tab restored from the record |
| A-5 | `focus` a tab | active row + stage display follow; same result as MCP `provident.focus` |
| A-6 | another module `close`s the key | refused `tab-not-owned` |
| A-7 | post-boot install declares a template | the tab stands without a restart |
| A-8 | deactivate the module | its tabs close (or go inert per `onDeactivate`) |
| A-9 | key collides with a seat | `tab-key-reserved`; boot continues |

## Compatibility

Additive client member. Existing static templates keep working; the boot-only seating
becomes "boot + runtime", so no existing app loses a tab.

## Alternatives considered

- **Let the module write the tabs record via the data surface.** The record's seats and
  constraints are foundation authority; a raw write would bypass them. Rejected.
- **A tab per template only.** Cannot express open documents; the replica's core gap.
- **Open tabs via MCP `provident.focus`.** Requires an agent; a UI cannot call it.

## Open questions

1. Should `open` take a document identity (for the display record) as a member? It can
   derive it from `target`; an explicit `documentId` is clearer for the record engine.
2. Should deactivation close or keep tabs? "Close" is the clean inverse; "keep inert"
   preserves an operator's session across a module update. Recommendation: declaration
   with `close` default.
3. Is the module prefix `<module>:` visible in the tab key/label? Labels are authored;
   the key should stay internal.

## Size / dependencies

Client tabs ctx + channel intent + host record writer + runtime template seating + inverse.
Depends on FR-05 (`target` region) and FR-03 (tab content records) for a full document
tab, but a static target works without them.
