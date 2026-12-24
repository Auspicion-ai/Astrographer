# Foundation feature requests — module-system use cases from the Astrographer replication

These are **requests to the Provident-Electron foundation**, derived from the gaps found
while replicating Astrographer as modules (`../DEFECTS.md`). They are drafts, not landed
decisions; nothing in the foundation was edited. Each request states the use case, the
current behaviour (cited), the requested contract, acceptance rows, security notes,
compatibility and open questions.

The ordering below is a suggested landing order. Each request is standalone.

**Live render surface:** [FR-14](FR-14-module-render-surface.md) — a module must own what is
rendered in its pane/stage and repaint on an event (D-23). The event path is **green in the
replica** once [FR-15](FR-15-registration-resend-subscriptions.md) is worked around: a
standing module's client-half subscriptions must survive the `IPC_READY` registration
re-send (D-24 — fixed upstream at CH-199; the replica carries no workaround).

**Follow-up set:** [`unblock/README.md`](unblock/README.md) — UR-01..UR-09, the requests
to unblock the first set after the 2026-12-04 update (D-21, D-22, D-10, D-9 menu half,
D-15, D-16, FR-12, cross-module calls, family shape/authority).

| FR | Title | Defects | Priority | Unlocks |
|---|---|---|---|---|
| [FR-01](FR-01-module-request-route.md) | Module request route (client ↔ own main half) | D-1, D-14 | **P0** | any UI that needs main-process data; UI/MCP equivalence; module-to-module calls |
| [FR-02](FR-02-module-storage.md) | Scoped durable storage capability | D-2 | **P0** | document store, templates, settings, import, any persistence |
| [FR-03](FR-03-module-records.md) | Module-declared records/families | D-3 | **P0** | documents, links, display state, app data surface |
| [FR-04](FR-04-module-styles.md) | Module stylesheet + theme-token contribution | D-4, D-19 | P1 | faithful app CSS/themes; component states |
| [FR-05](FR-05-stage-ownership.md) | App-owned stage regions | D-5 | P1 | a clean stage; replacing the foundation demo contents |
| [FR-06](FR-06-dynamic-tabs.md) | Dynamic tab API | D-6 | P1 | document tabs, focus, restore, order |
| [FR-07](FR-07-pane-completeness.md) | Complete module-pane layout wiring | D-7 | P1 | resizable panes, record-driven placement, focus |
| [FR-08](FR-08-zones.md) | Declared zones | D-8 | P2 | app-defined layout regions |
| [FR-09](FR-09-host-commands.md) | Host commands: native menu, dialogs, scoped routes | D-9 | P1 | File/Import menus, file pickers, app commands |
| [FR-10](FR-10-public-tool-names.md) | Public tool namespace + HTTP dynamic tools | D-10 | P1 | contract-parity MCP surface |
| [FR-11](FR-11-settings-contribution.md) | Settings/security contribution surface | D-11 | P2 | app settings, operator controls |
| [FR-12](FR-12-contract-fidelity.md) | Contract fidelity fixes (capabilities, hooks, token scan, ranges, manifest, `css.style`) | D-12, D-13, D-15, D-17, D-18, D-19 | P2 | correct semantics modules already declare |
| [FR-13](FR-13-app-census-ownership.md) | App census ownership (shipped modules, seed updates) | D-16, D-20 | P2 | a clean app profile; module upgrades |
| [FR-15](FR-15-registration-resend-subscriptions.md) | Keep a standing module's event subscriptions across a registration re-send | D-24 | **P0** | any event-driven module UI; FR-14's event rows |
| [FR-16](FR-16-open-path-read-volume.md) | Open-path read volume: the union slice's provider-universe branch + the per-pane re-emission storm | — (performance) | P1 | the document open's script time; any multi-pane module |
| [FR-17](FR-17-runtime-page-scoped-lookup.md) | Runtime stage pages need a page-scoped node resolver (a shared authored id answers an earlier page) | D-35 | P1 | the reference's multi-document tabs for any DOM-reading app; CH-242's missing half |
| [FR-18](FR-18-operator-surface-controls.md) | The operator surface must CONFIGURE a module-contributed control, not only paint it (the isolated graph resolves only the foundation's handler bodies) | D-37 | P1 | app settings in the settings surface (top-K, default document, editing mode) instead of a second pane; any module control the operator must actually change |
| [FR-19](FR-19-runtime-settings-fill-actions.md) | A settings fill contributed AFTER the operator pane stands is seated but never gets its bodyless handlers installed (CH-244's lane works for a composition-time fill only) | D-37 | P1 | the downstream's OC-4 row; every client-half that authors its controls at load |
| [FR-20](FR-20-modular-build-sdk.md) | The **modular-build SDK**: publish the manifest contract as a generated dependency-free `.d.ts` + the module build as callable code (P0), then the composed runtime tree (P1), the boot gate/reset (P2) and the battery primitives (P3) | — (capability gap) | P1 | every downstream: five pieces stop being re-implemented, and the types copy stops drifting (`PLAN-modular-build.md`, `PLAN-modular-build-review.md`) |
| [FR-25](FR-25-page-apply-target-at-mount-root.md) | A declared stage page's apply can land at the **MOUNT ROOT** while `author()` answers `accepted` and the descriptor arrives: the page element empties and nothing refuses (measured through a `stage_surface` round trip) | D-60, D-95 | P1 | every page-owning module; the consumer workaround is a bounded RE-SHOW of its own page |
| [FR-26](FR-26-service-token-and-status.md) | The service's **TOKEN** and its **STATE**: inject the ready credential the host captured, run the stop on every quit path, and expose the service state where a module can read it | D-103, D-104, D-105 | P1 | every consumer whose engine is token-authenticated, and every authored settings row that wants to show a pid/digest/log ring |
| [FR-27](FR-27-service-token-and-quit.md) | The **narrow, measured filing** of FR-26's first two arms: the ready credential as DECLARATION DATA (`auth:{from:'stdout',prefix,header,scheme}`) injected at the door — the capture is bound to the readiness probe today, and this engine prints its credential BEFORE it binds — plus the stdin-close arm routing through `stopAllServices()` | D-103, D-104 | **P1** | configuration A (the host spawns the engine itself) cannot authenticate at all on `0.4.0` **nor on `0.4.1`** (re-read `2026-12-21`: `CH-333`'s operator settings, live reload and user model id touch neither arm — `:39666` captured, `:39462` the only reader, `:55631`/`:55635` still `app.exit(0)`); configuration B (the host spawns a proxy) works because the proxy holds the token. **BOTH ARMS ARE CONSUMED SINCE `0.4.2`** — the `capture` declaration injects at the door and the stdio close runs the stop (`A3a`-`A3e`, `A5`), so the `0.4.0`/`0.4.1` reading above is the FILING's and not the current state |
| [FR-29](FR-29-authored-handler-event-visibility.md) | An authored handler def must SEE its DOM event (event pass-through or a `when` predicate; `isComposing` observable) | D-126 | P1 ⟨**ADDRESSED `2026-12-24` in `0.6.0` — form R1 (event pass-through); R2's `when` slot did NOT land, so row A3 is N/A by contract** — `FR-29` §8 is the closing⟩ | every key- or composition-dependent authored rule: the live-markdown arm's Backspace-at-marker and composition gate have no authored home today (`app/SPEC-markdown-live-syntax.md` §10.2) — **the authored home now exists; the two rules are owed work, not blocked work** |
| [FR-28](FR-28-layout-paint-receipt.md) | A **layout-paint receipt**: the layout drive's own per-turn output must be observable (a `data-tile-layout` counter, an event, or a read) — a consumer cannot force a paint NOR see one, so "on EVERY paint" is unmeasurable | D-110 | P2 | any per-paint display rule (D-81's per-PAGE drive); `verify:display`'s `P30-C2` is a named park until one lands. **CONSUMED SINCE `0.4.2`**: `data-tile-layout` exists, the park is over, and `P30-C2a`/`P30-C2`/`P30-C2c` measure it |
| [FR-30](FR-30-capability-control-contract.md) | The **capability control contract**: a consumer cannot implement a `host-capability` BRIDGE from the published documentation — the capability encoding, the key-distribution/rotation story and the control-frame grammar exist only in the shipped bundle | **none — a capability/documentation gap** (nothing misbehaves; the sentence is missing) | **P1** ⟨**5 of 6 ADDRESSED `2026-12-23` in `0.5.1`; the SIXTH became PARTIAL `2026-12-24` in `0.6.0` — the runtime half landed, the bridge page did not move** — the four cells on this row are kept as filed⟩ | the production bridge (`docs/specs/unit-service-bridge-capability.md`, **BLOCKED-ON-UPSTREAM** on this; **spec Status is now `UNBLOCKED`; rotation half = `D-132` → FIXED UPSTREAM `0.6.0`** ⟨**RE-READ `2026-12-24`: `BLOCKED-ON-UPSTREAM` is the FILING's state, not today's — the whole row is answered (5/6 + the sixth's runtime half), the rotation half reads `FIXED UPSTREAM (0.6.0, FR-31) — acceptance B1–B3 OURS`, and `0.6.0` is ADOPTED (installed `0.6.0`, composed at `runtime/main/main.mjs:34272`)**⟩), and **every** consumer of the capability model — the mode's only verifier is a bridge nobody can write from the guides |

**⟨FR-30 — `ADDRESSED 2026-12-23 (0.5.1)`.⟩** `0.5.1` publishes the contract on a new guide page,
**`node_modules/provident-electron/docs/guides/capability-bridge.md`** (352 lines): the encoding with
a reproduced worked vector and verification recipe, the control-frame grammar, the key-distribution/rotation story, the **layered refusal
set** (eleven approval/start names, thirteen door names, §5.4's control vocabulary, the `401`), the script-not-module answer and the `mode:'remote'` answer. **Five of the six deliverables are met from the published guide** —
FR-30 §8 records each with the guide's line citations. **The sixth — rotation — is NOT a documentation gap but a RUNTIME one**, filed here as
**`D-132`** (`../DEFECTS.md`, **OPEN / UPSTREAM**): the guide publishes the rotation contract (`:302-317`) and `0.5.1` never initiates a rotation
(`rotateRuntime` at `main.mjs:40852` has no caller; the panel's capability write accepts `approve`/`provision-control-key` only — a control
key, not a ring kid), so
`overlapKey`/`retireKey` are unreachable by any consumer. Revocation **is** implemented and reachable: the client handle's `revoke` at
`main.mjs:40760` (`:40768` is the `release` path's own `revokeRuntime(…, "module-released")`), plus the session-change hook at `:56704` that
revokes an ended session's subject.

**⟨TABLE CONTINUED `2026-12-23` — the row filed by the closing above.⟩**

| FR | Title | Defects | Priority | Unlocks |
|---|---|---|---|---|
| [FR-31](FR-31-capability-rotation-trigger.md) | The capability **rotation TRIGGER**: FR-30 published the rotation CONTRACT and `0.5.1` has no way to INITIATE one — `rotateRuntime` has no caller, the panel's capability write cannot provision a ring kid, so `overlapKey`/`retireKey` are published-but-unreachable for every consumer | **D-132** ⟨**FIXED UPSTREAM `2026-12-24` in `0.6.0` — `D-132` is no longer `OPEN / UPSTREAM`**⟩ | **P1** ⟨**ADDRESSED `2026-12-24` in `0.6.0` — branch (a), the OPERATOR PATH** (`FR-31` §8; two stale strings recorded there, not adjudicated)⟩ | the bridge's **rotation half** (`docs/specs/unit-service-bridge-capability.md`, rotation half `BLOCKED ON D-132`; FR-30's acceptance row A2) and **every** consumer of the capability model — a handler no host action can drive is an unexercisable declared surface. **`0.6.0` supplies the trigger; B1–B3 are drivable and still ours to run** ⟨**RE-READ `2026-12-24` — `BLOCKED ON D-132` is the FILING's reading; the rotation half now reads `FIXED UPSTREAM (0.6.0, FR-31) — acceptance B1–B3 OURS`, and the rows were DRIVEN as far as this app allows on the assembled app: the trigger answers `{"status":"refused","reason":"capability-control-unavailable","message":"runtime-unavailable"}` because no service here declares `auth:'host-capability'` (so B1–B3 are PARKED with that trigger, never passed) — `app/scripts/verify-acceptance-060.mjs`, `docs/next-steps.md`'s `0.6.0` adoption row**⟩ |

**⟨STATUS BLOCK `2026-12-24` — `provident-electron@0.6.0` (published `2026-12-24T01:17:19Z`), read from the tarball's extraction, NOT the installed package (still `0.5.1`).⟩** Five
rows move, and **one of them closes at PARTIAL rather than ADDRESSED** — the distinction is the point of the block:
⟨**RE-READ `2026-12-24` (the adoption pass): the clause *"NOT the installed package (still `0.5.1`)"* was true WHEN THIS BLOCK WAS
WRITTEN and is not today's state — `0.6.0` is ADOPTED.** Installed `app/node_modules/provident-electron/package.json` = `0.6.0`;
`app/package.json` = `^0.6.0`; `npm run deploy` ran from the **published package** (pack sha256
`92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries, 1,795,588 B, `gitHead` `e13be2f0`); the composed
bundle reports `0.6.0` at `app/runtime/main/main.mjs:34272` (byte-identical to the installed `dist/main/main.mjs`, sha256
`9b945068…62df4`); `typecheck` clean; profile reset; the **double gate** ran twice (`1923 s` / `1650 s`, **18 legs, 17 green both**,
`verify` **893/893**, `auth` **22/22**, `template` **15/15**, `display-1`/`display-2` **30/30** each, `check` **1158 exit 0**, Unit 0
**42/42**, and `rich` **226/226 twice** after the one-field settle fix — `777 s` / `511 s`, `GATE: EVERY SELECTED LEG PASSED`, zero
`FAIL`, `did not settle` **0** per log). **Every verdict in this block stands on its citations; what changed is only WHERE they were
read — the addresses are now the installed tree's own** (and the five `main.mjs` shifts stay non-uniform: `+476`/`+528`/`+533`/`+493`/`+481`, no constant).⟩** Five

| FR | `0.6.0` status | one line, and where |
| --- | --- | --- |
| **FR-29** | **ADDRESSED — form R1** | the authored handler receives a **frozen event view as its last argument** (*"a value-bearing control still receives its value as `args[0]`"*, `modules.md:667-670`); `domEventView` `renderer.js:8648-8667`, value-first/view-last `:8942-8944`, a throwing body contained `:8945-8947`. **`when` (R2) did NOT land** → row A3 is **N/A by contract**. `FR-29` §8, including the deviation that the view is appended for **every** DOM event, not authored handlers only |
| **FR-31** | **ADDRESSED — branch (a)** | an operator path exists and is published: **Rotate capability key** (`services.md:195-197`; panel member `renderer.js:22472`; admin-gated IPC `main.mjs:57625-57627`, action `:57650-57654`; `rotateRuntime` `:41328-41357`; next kid minted from the newest active `:40285-40286`). **B1–B3 are drivable, not run.** `FR-31` §8 |
| **FR-30** | **5/6 ADDRESSED, the sixth PARTIAL** | the encoding, the frame grammar, the layered refusal set, script-not-module and `mode:'remote'` are unchanged from `0.5.1`; **rotation's trigger is now implemented but published on `services.md:195-197`, NOT on `capability-bridge.md` §6.3, which is byte-identical to `0.5.1` (352 lines, still no actor, zero hits for `trigger`/`cadence`/`interval`)**. `FR-30` §9 |
| **FR-26** | **PARTIAL — the STATE arm landed, the TOKEN arm did not** | `services.md:109-113` adds **`service-status`**: the operator's full bounded row (`state`, endpoint, pid/exit, digest, approval, the token-redacted log ring) on **every transition and once at activation** (`D-627`), emitted at `main.mjs:41483` — so an authored row can paint pid/digest/logs **without the preload**, which is FR-26's STATE ask. **The TOKEN arm is unchanged** (still the `capture` declaration), so `D-103`'s answer stands and `D-116` stays open |
| **FR-25** | **PARTIAL — and the published artefact OVER-CLAIMED it for one commit** | `modules.md:669-670` publishes the `render-target-unknown` refusal with *"(D-629, FR-25)"*, and `renderer.js:10427-10498` does carry those refusals — but **the post-publish README corrects it**: *"**FR-25's target-resolution half remains open**"* (the tree's `README.md:155`; *"the first apply-time target check refused the app's own initial landing/error pages and was reverted"*, `strata/records/foundation-060-publication.md:44-45`). **Recorded as the published artifact over-claiming, corrected one commit later — never to be read as an FR-25 close** |

**What this block does NOT claim.** No run of any acceptance row: FR-29's **A1/A2/A4/A5** and FR-31's **B1–B3** are **published readings**, and
the rows that would measure them (A1's real key sequence, B1–B3's frame logs) are **ours and unrun**. `D-126` and `D-132` are marked
**FIXED UPSTREAM** in `../DEFECTS.md` on that basis — the fix is the release's; the verification is not yet ours. **No consumption ruling
moves**: `FEATURE-MATRIX` §2a(x) rules every `0.6.0` addition **available** (and, where this app authors nothing against it, **unconsumed**).

## Status note `2026-12-23` — `provident-electron@0.5.0`'s capability handle and **FR-26**/**FR-27** (recorded; nothing consumed)

**`0.5.0` answers a question neither request asked, and it does not answer either one on this deployment's shape.** FR-FOUNDATION-01's
**authenticated service handle** (`auth:'host-capability'` + the closed `capability:{audience,scope,keyIdRef}` request + the operator's
per-service policy snapshot + the Ed25519 per-call capability + the service-scoped runtime/control channel) is the foundation's answer to
*who the caller is* — **but it is BRIDGE-verified**: `docs/guides/services.md` §8's own sentence reads *"the host signs a short-lived
Ed25519 capability per service request from the live invocation, and the bridge verifies it"* (`:130-132`). The mode's other half is a
bridge that verifies and forwards; this app's gnosis service is a **DIRECT SPAWN** with no bridge in the production path.

- **FR-27 (the token + quit request): no change in status.** Both its arms were **answered by `0.4.2`** — `capture` injects at the door and
  the stdio close runs the stop — and the `capture` arm **remains the direct-spawn form** because that is the form this app deploys. The
  capability model does not replace it until a bridge stands between the host and the engine, so **`D-116` stays OPEN** (a manifest
  `capture` still cannot be redirected by the operator; the member is the deployment's, one layer below the manifest).
- **FR-26 (the token + state request): no change in status.** Its TOKEN arm is the same `capture` answer; its STATE arm is untouched — the
  `capability` status/panel members are the OPERATOR's surface (the isolated panel, both writes admin-gated in main, **no MCP tool** —
  `services.md` §8 `:190-193`), so a module still reads `ctx.service(name).state()` and the four `service-*` events and nothing more
  (`modules.md` §5 `:660-661`; `D-105`).
- **What `0.5.0` changes here is a PLAN, not a consumption:** the architect decided (`2026-12-23`) that the app will build a
  **production bridge** on the capability model (declaring the mode between the host and the engine, retiring the direct spawn's
  credential path, making FR-27's `capture` arm vestigial). That is a new unit, **blocked on its spec** — `docs/next-steps.md`'s ACTIVE
  row lists what the spec must settle. **No FR in this file is marked consumed by this pass**, and `FEATURE-MATRIX` §2a(ix) rules every
  `0.5.0` addition **available-and-unconsumed**.

## Status after the 2026-12-14 foundation update (`provident-electron@0.1.3`)

The foundation landed the request set and published it. Current reading (details in `../FOUNDATION-UPDATE.md`; the
foundation's own rows are `strata/decisions.md` D-440..D-541):

| FR | Status |
|---|---|
| FR-01 | **landed** — the client→main call answers after the ready handshake (UR-01; re-send fixed at CH-199) |
| FR-02 | **landed** — storage roots and the main/client doors |
| FR-03 | **partial (upgrade semantics)** — the constraint is the shape, the agent write route and the pair lifecycle landed; a source replacement keeps old pairs until the module deactivates (D-468). The policy half closed at D-508 |
| FR-04 | **landed** — `capabilities.styles` + published tokens |
| FR-05 | **landed** — the stage id `stage`; sample contents excluded from the foundation build |
| FR-06 | **landed** — tab door + live templates + `tabs.focus` (UR-02) |
| FR-07 | **landed** — pane completeness, pane-zone check, zone axis |
| FR-08 | **landed** — `capabilities.zones` |
| FR-09 | **partial/alternative** — dialogues landed; the native menu was declined in favour of the menus-pane item (UR-04) |
| FR-10 | **landed** — `publicTools` aliases + the HTTP dynamic-tool arm |
| FR-11 | **landed** — `capabilities.settings` |
| FR-12 | **landed** — the census carries the declared set; hooks/transforms retired (D-352); ranges, one `ModuleManifest` (0.1.2 types) and object `css.style` handled |
| FR-13 | **landed** — `app.modules.json` (`modulesDir`/`disable`/`on-change`); artifact set excludes the sample |
| FR-14 | **answered** — targeted events + `ctx.node` + the runtime forest surface |
| FR-15 | **landed** (CH-199 / D-462) |
| FR-16 | **adopted** — Finding 1 fixed in `provident-ssr` 0.8.1; Finding 2 landed as `quiet` |
| FR-17 | **landed** (foundation `D-504`) — `ctx.node({kind:'stage', pageId})`; consumer adoption/re-measure remains |
| FR-18 | **landed** (CH-244 / D-505) |
| FR-19 | **closed** (CH-245/246) |
| FR-20 | **closed** — `provident-electron@0.1.3` is `latest` (2026-12-14): `types`/`exports`/`bin` + P1/P2/P3 |

## Why this order

**P0 (FR-01..03)** removes the structural blockers: without a UI→main request route,
storage and records, a module app is a renderer demo. Every other request assumes at
least one of them.

**P1 (FR-04..07, 09..11)** makes the app *look and behave* like an app: styles, an owned
stage, document tabs, complete pane layout, host commands, a contract-parity MCP surface
and settings. These can land in any order after P0, though FR-06 depends on FR-03 for
tab content records.

**P2 (FR-08, 12, 13)** is customizability and correctness: extra zones, the fidelity of
capabilities modules already declare, and app-owned profile/census management.

## Cross-cutting policy questions for the foundation

1. **Trust posture.** The module system is explicitly not a sandbox (`C-1`, D-350). Do
   the new capabilities keep the same posture (declared, host-owned, reviewable, not
   isolating), or does storage/commands raise the bar? Recommendation: same posture,
   with the host owning every path and every byte of egress, as the service door does.
2. **Capability groups.** FR-02/03/09 add privileged surfaces. Should they join the
   existing `module`+`code` two-gate, or become separate groups so an operator can grant
   storage without command execution? Recommendation: separate groups (`storage`,
   `commands`) with `module` required.
3. **Two-store fact.** FR-01/02/03 must decide whether a module's client and main halves
   share one module-scoped data surface or keep the current two stores with an explicit
   request route. The replica recommends the former long-term, the request route now.
4. **App ownership.** FR-05/13 raise the question the foundation has avoided: can an app
   own the stage and suppress shipped demo modules? Without an answer, every app ships
   the demo next to its own UI.

## Evidence base

- The replica: `../FEATURE-MATRIX.md`, `../DEFECTS.md`, `../scripts/verify.mjs` (27 live
  checks against the unchanged foundation).
- Foundation citations are by file + symbol/line at the deployed revision; the
  foundation was read-only throughout.
