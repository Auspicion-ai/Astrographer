# FR-15 — Keep a standing module's client-half event subscriptions across a registration re-send

**Status:** **LANDED** at `74f75d9` (CH-199 / D-462) — both proposed shapes taken · **Priority:** **P0** · **Defect:** D-24 (root cause of D-23)
**Use case:** a module's client half subscribes on the module event bus
(`ctx.events.on('corpus-changed', …)`, and the host's targeted `pane-rendered` /
`stage-rendered`). A main-half tool changes the model and emits an event; the client must
repaint with no user click. Today every client subscription is silently unsubscribed a
moment after boot, so no main-originated module event ever reaches a handler.

## Today (foundation)

1. At `IPC_READY`, `src/main/main.ts` re-sends one FULL registration frame per active module
   (`moduleChannel.pushRegistration(full ?? { module, client, partial: true })`).
2. `src/renderer/module-channel-client.ts`, the `provident.registration` handler, sees a
   standing declaration and calls `bump(frame.module)` before evaluating the frame. `bump`
   runs `for (const off of eventSubscriptions.get(module) ?? []) off()` and deletes
   `eventSubscriptions` and `eventSurfaces` — every subscription the client half made.
3. It then calls `options.evaluate(merged)`. `CapabilityRouter.registerModule`
   (`src/renderer/extensions.ts`) compares the source text and returns early for an
   identical re-delivery (`S-23`'s repeated-frame no-op), so the module is **not**
   re-evaluated and the dropped subscriptions are never restored.

Observed in the replica: the boot `corpus-changed` (`span=event-1`) is handled; the agent
`create_document` event (`span=event-3`, journaled `delivered peer`) is never handled; a
main-half timer ping is never handled. An off-then-on re-subscribe watchdog makes the same
event arrive 1 ms after emission.

## Landed contract (`74f75d9`)

- `frameKey` canonicalises `{client, policies, constraints, requests}` with key-sorted comparison, so the `IPC_READY` full-frame re-send is identical and is **not** a bump.
- `clearEventSurface(module)` is the only place that withdraws `ctx.events` handlers; it runs on `withdraw(module)` or a frame whose **client source changed**, before `evaluate`, so the new source registers its own set. `bump` no longer touches the surface.
- Verified in the replica: watchdog removed, event battery 13/13, main suite 46/46. The foundation's MC-15 proves the surface survives an identical re-send delivered in another key order, is silenced by a changed source, and a fresh handler is silenced by `withdraw`.

## Requested contract (as filed)

A registration re-send that changes **no** evaluation input must not disturb the evaluated
client half. Concretely:

- A frame whose `client` source equals the standing source is a **metadata merge only**: it
  updates `requests`/`policies`/`constraints` and leaves the evaluated module's actions,
  handlers and `ctx.events.on` subscriptions in place.
- A frame whose source **changed** still withdraws the old half (today's `S-23` rule) and
  the new evaluation re-makes its subscriptions — that path is correct.
- `bump` keeps its purpose (drop pending calls, policies, `once` marks, constraints) but the
  module's own event subscriptions are not turn state and survive a metadata re-send.

Either implementation is acceptable:
(a) compare the frame before `bump`; (b) keep `eventSubscriptions`/`eventSurfaces` out of
`bump` and clear them only in `withdraw`; or (c) re-evaluate after a bump (heavier, and it
resets the module's closure state, so it is the least preferred).

## Acceptance rows

| # | Drive | Assertion |
|---|---|---|
| RS-10 | a module registers `ctx.events.on` in its client half; the `IPC_READY` full frame is re-delivered | the module is not re-evaluated (same source), and an event the main half emits after the handshake reaches the handler |
| RS-11 | the same, with a **changed** source frame | the old half is withdrawn, the new evaluation runs, and its subscriptions receive later events |
| RS-12 | a metadata-only frame (same source, changed `requests`) | `call` reflects the new requests, the subscription set is unchanged, and no handler is duplicated |
| RS-13 | a main-half tool emits a module event after boot | the realm handler runs exactly once (no duplicate delivery after the re-send) |

## Security notes

The change does not widen what a module can hear: `subscribedEventName` still refuses
`provident.*` and foreign namespaces, and the subscription is the module's own. Preserving a
subscription across a metadata frame keeps the current trust posture; a deactivated module
still loses everything through `withdraw`.

## Compatibility

- No contract change to `ClientHalfCtx`: the same `events.on` call works; it just keeps
  working.
- A module that relied on being re-evaluated by the boot re-send would see a behaviour
  change — but `registerModule` already no-ops on the identical source, so no such module
  exists in practice.
- The replica's 250 ms re-subscribe watchdog can then be deleted
  (`modules/astrographer-app/index.ts`, `subscribeEvents`).

## Size

Small: one guard in the realm's registration handler (or a narrower `bump`), plus four
in-process rows. No main-process change is required for option (a)/(b).

## Why this is P0 for apps

The whole event-driven UI contract (FR-14 A-1/A-2/A-9/A-10/A-12, and the host's own
`pane-rendered` re-emission after a module event) depends on the module's subscriptions
outliving the boot handshake. With this defect a module cannot observe its own main half's
model changes at all — the UI can only be repainted by a later user action.
