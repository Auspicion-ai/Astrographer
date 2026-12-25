> **⟶ RELEASE NOTE `2026-12-24` (THIRD OF THE DAY): the DEPLOYED release is `provident-electron@0.7.0` — the Astral–Firmament parity set — adopted WITH A FINDING (`D-136`, HIGH, upstream).**
> Installed `0.7.0` (pack sha256 `7a66bc2c2036be84ffba561f40d1ea3f64779105fc0f7aa30393ec57d01070d4`, **30 entries**, **1,843,818 B**,
> published `2026-12-24T23:00:13.344Z`; **the foundation tree at HEAD `dfb74898` packs to the same bytes — zero differing files**),
> `app/package.json` **`^0.7.0`**, **deployed from the published package**, composed **`0.7.0` at `app/runtime/main/main.mjs:34274`**,
> **`typecheck` clean**, profile **reset**; **double gate twice — `2681 s` / `1762 s` — BOTH FAILED** (`display-1 display-2 rich` /
> `display-1 display-2`). **The red is what this note exists to carry:** `P30-C2c` fails **4 boots of 4** because the device-metrics
> **clear** no longer restores the window's own `980` (`after:1000`), with the row's precondition **PASSING** (`before:980`) — `0.6.0`
> and `0.5.1` were **30/30** on the same leg. **So §2a(xi) rules every addition `available`, and it also carries ONE row that is
> consumed and now broken: the paint receipt** (`D-136`). The citations moved again, **non-uniformly** — `capture.mode`
> **+454 → `:40356`/`:40357`**, `IPC_SERVICE_STATUS` **+1697 → `:59293`**, `stopServicesThenExit` **+1697 → `:59633`/`:59638`** —
> **re-read, never arithmetic.** The `0.6.0` note beneath is kept as filed.

> **⟶ RELEASE NOTE `2026-12-24` (kept as filed): `provident-electron@0.6.0` is PUBLISHED and NOT YET ADOPTED — the DEPLOYED release stays `0.5.1`.**
> **⟨RELEASE NOTE `2026-12-24` (LATER THE SAME DAY) — `0.6.0` IS ADOPTED AND GATED; THE LINE ABOVE IS THE NOT-ADOPTED READING AND IS KEPT (`RCA-8(c)`).⟩**
> Installed `0.6.0` (pack sha256 `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, **27 entries**, **1,795,588 B**,
> `gitHead` `e13be2f0`; the tree at that commit packs to **9 entries** only because `dist/` is gitignored — **structural** — with one
> text delta, the post-publish pointer commit **CH-362 `cd0a4177`**, README only), `app/package.json` **`^0.6.0`**, **deployed from the
> published package**, composed **`0.6.0` at `app/runtime/main/main.mjs:34272`**, **`typecheck` clean**, profile **reset**; **double gate
> twice** — **`1923 s`** / **`1650 s`**, **18 legs, 17 green both** (`verify` **893/893**, `auth` **22/22**, `template` **15/15**,
> `display-1`/`display-2` **30/30**, `check` **1158 exit 0**, Unit 0 **42/42**, `rich` **226/226 twice** after the one-field settle fix —
> `777 s` / `511 s`, `GATE: EVERY SELECTED LEG PASSED`, zero `FAIL`, `did not settle` **0** per log). **So §2a(x)'s rows below are
> rulings over the INSTALLED release, and the five `main.mjs` shifts stay non-uniform (`+476`/`+528`/`+533`/`+493`/`+481`) — no
> constant.** The acceptance rows the not-adopted note left owed are now: **FR-29 A4 RUN and GREEN** (`app/scripts/verify-acceptance-060.mjs`,
> assembled app: value at `args[0]`, view LAST with `type:"input"`); **A1/A5 PARKED with their trigger** (no authored `keydown` def
> and no makeable-to-throw authored body in this app); **FR-31's trigger DRIVEN and refused** (`capability-control-unavailable` — no
> capability-mode service), **B1–B3 PARKED with their trigger**.
> `0.6.0` is a **feature minor** in its own words — *"additive"*, no wire/API break — and its new surface is read from the **tarball's
> extraction** (`/tmp/opencode/pack060/package/`, sha256 `92f65a68…d2b57933`, 27 entries, `gitHead` `e13be2f0`): an authenticated
> **`GET /mcp/stream`** SSE arm beside the unchanged stateless POST path plus the **`provident.stream`** tool, and the adjacent-FR batch
> (**the frozen authored DOM event view**, **Rotate capability key**, **`service-status`**, the trusted invocation-context fields).
> **§2a(x) rules each addition `available`**, with this app's consumption stated per row. **No `file:line` outside `main.mjs` moved for this
> matrix's rows, and `main.mjs`'s moved by five different amounts** (`+476`/`+528`/`+533`/`+493`/`+481` — the table is in
> `FOUNDATION-UPDATE.md`, HUNDRED-AND-SIXTY-SECOND): **re-read, never arithmetic.** The `0.5.1` note beneath is kept as filed.

> **⟶ RELEASE NOTE `2026-12-23` (SECOND OF THE DAY): the DEPLOYED release is `provident-electron@0.5.1` (FOUNDATION-UPDATE HUNDRED-AND-SIXTY-FIRST).**
> `0.5.1` is a **documentation-only patch** — *"no wire byte, default or API changes"*, `dist/` differing from `0.5.0` in **three files
> one line each** (the inlined version string) — and its new page **`docs/guides/capability-bridge.md`** (352 lines) publishes the
> contract §2a(ix) had to read out of the bundle: encoding + worked vector, control-frame grammar, key distribution/rotation, the
> **layered refusal set** (eleven approval/start names, thirteen door names, §5.4's control vocabulary, the `401`), script-not-module, and `mode:'remote'`. **No row's consumption ruling moves** (the block at the end of
> §2a(ix) is the row-by-row reading): every addition stays **available-and-unconsumed**, because this app's gnosis service is still the
> DIRECT SPAWN on `capture`. **The one thing the patch does NOT deliver is the rotation TRIGGER** — `overlapKey`/`retireKey` are
> published and unreachable (`D-132`, OPEN / UPSTREAM). ⟶ **The `0.5.0` note beneath is kept as filed.**

> **⟶ RELEASE NOTE `2026-12-23`: the DEPLOYED release is `provident-electron@0.5.0` (FOUNDATION-UPDATE HUNDRED-AND-SIXTIETH).**
> `0.5.0` is FR-FOUNDATION-01's **authenticated service handle** — `auth:'host-capability'`, the closed
> `capability:{audience,scope,keyIdRef}` request, the per-service operator policy snapshot, the Ed25519 per-call capability and the
> service-scoped runtime/control channel — and **this app consumes NONE of it**: every addition is ruled
> **available-and-unconsumed** in §2a(ix), because the mode's verifier is a BRIDGE (`docs/guides/services.md` §8's *"the bridge
> verifies it"*, `:130-132`) while this app's gnosis service is the DIRECT SPAWN authenticated by the deployment's `capture`
> (`0.4.2`, `D-116` — still open). **No authored surface moved:** the release's only delta against the foundation tree at `ee07301d` is the
> README (`dist/` byte-identical, published-vs-tree-HEAD) ⟨**SCOPE CORRECTED `2026-12-23` (`R-1`)**: this clause read *"so no field, word, attribute or `file:line` in this matrix changed"*. The byte-identity says nothing about `0.4.3 → 0.5.0`, which measured this pass is **eight files / 2,662 changed lines** (`dist/main/main.mjs` 2,372; `renderer/renderer.js` 66; `standalone.mjs` 55; `battery-host.mjs` 55; `preload.cjs` 6; `types/types.d.ts` 100; `auth.d.ts` 6; `module-manifest.d.ts` 2) — **`file:line` readings DID move and every one cited in this matrix has been re-taken on the installed `0.5.0`**; the no-new-field/no-new-word half of the claim is the part that holds, and §2a(ix) is what §2a rules on. The `0.4.3 → 0.5.0` diff itself **was not characterisable in this pass** — ~2.4k lines of `main` alone, and characterising it belongs to a UNIT⟩. The production bridge is the
> next unit, **blocked on its spec**. The `0.4.3` note beneath is the record of the previous adoption, kept as filed.

> **⟶ RELEASE NOTE `2026-12-22`: the DEPLOYED release is `provident-electron@0.4.3` (FOUNDATION-UPDATE HUNDRED-AND-FIFTY-NINTH).**
> `0.4.3` is ONE BEHAVIOUR and no new surface: the zone-resize PREVIEW now moves the stage/arrangement REMAINDER by the same
> delta as the zone (`D-609`), so a `right`/`bottom` handle follows the pointer instead of growing its zone off-window while
> the OPPOSITE zone shrinks and the release snaps. **No field, word or attribute is added** — the preview writes the member the
> delivery already paints — so §2a(viii) is a behaviour ruling, and the consumer's change is a ROW SET: `verify:panes` gained
> the MID-GESTURE rows `PANES-ZR-0`/`PANES-ZR-1`/`PANES-ZR-2` (**6 → 9 passes**), red on `0.4.2` (measured: strip 12 of 40 px,
> remainder ±0, opposite −12) and green on `0.4.3` (strip ON the pointer). The `0.4.2` note beneath is the record of the
> previous adoption, kept as filed.

> **⟶ RELEASE NOTE `2026-12-22`: the DEPLOYED release is `provident-electron@0.4.2` (FOUNDATION-UPDATE HUNDRED-AND-FIFTY-EIGHTH).**
> `0.4.2` answers FR-27 §1/§2 and FR-28, and this app MOVED with them: the gnosis service now takes `capture` as the deployment's
> field-wise member (so the DIRECT spawn is the production form and the adapter override is deleted — D-116 says why the member is
> one layer below the manifest — and the declaration's `lifecycle.env` names the operator's Ollama, the engine's embedding
> provider), the stdio client-close runs the service stop (`A5`), the layout
> drive writes `data-tile-layout` on `#app-surface` (so `P30-C2` is UN-PARKED: `P30-C2a`/`P30-C2`/`P30-C2c`, the paint forced through
> the operator's own zone-size write — **and `P30-C2c`'s companion negative was CORRECTED on `2026-12-22` (`D-119`): a metrics
> override and a synthetic `resize` DO advance the receipt, on both bundles; the zone write is used because it is the OPERATOR'S
> act**), and `verify`'s four
> top-K rows own their corpus instead of inheriting the suite's (`D-112a`/`b`/`c`). §2a(vii) rules every new field and attribute;
> the `0.4.1` note beneath is the record of the previous adoption, kept as filed.

> **⟶ RELEASE NOTE `2026-12-21`: the DEPLOYED release is `provident-electron@0.4.1` (FOUNDATION-UPDATE HUNDRED-AND-FIFTY-SEVENTH).**
> Everything in this matrix still holds. What `0.4.1` changed is the FOUNDATION's side: the operator's policy surface is now the
> HOST's isolated **Auth settings…** panel behind an admin-gated IPC (`§2a(vi)`), the live reload is that IPC and the file is a
> boot-time seed, and the approval DIGEST is unchanged (so the capture below is still the deployment's shape). The `0.4.0`
> banner beneath is the record of that adoption, kept as filed — **its "no approval UI" sentence is true of `0.4.0` and
> superseded for the operator by `0.4.1`**.

> **HUNDRED-AND-FIFTY-FIFTH UPDATE `2026-12-20` (`provident-electron@0.4.0` ADOPTED — FR-25's service LIFECYCLE: the HOST starts
> the engine, the OPERATOR approves it, and the ENGINE-LESS commit is now a POLICY, not a habit).** The bump **0.3.0 → 0.4.0**
> (`^0.4.0`, `npm i`, `npm run deploy` = the PUBLISHED package's `dist`; the composed `runtime/node_modules/provident-electron` states
> **0.4.0** and `runtime/main/main.mjs` carries the supervisor and `service-ready`). The bump ALONE: typecheck clean, `verify:paths`
> 24/24, `provident-preflight` GREEN (live boot 2,132 ms). **(1) THE ENABLE IS AN OPERATOR ACT.** `ModuleServiceDeclaration` gained an
> optional **`lifecycle`** (`ModuleServiceLifecycle`) and the host executes it: `enabled` + the **approved EFFECTIVE-CONFIG DIGEST** in
> `<userData>/provident-services.json` (0600, read once at boot; a module can never write it) — a mismatch is the named state
> **`approval-required`** with the expected digest LOGGED, and no process starts. 0.4.0 has **no approval UI/CLI** (its own OWED row),
> so this app captures the host's digest: `scripts/lib.mjs`'s `approveService` boots once with `enabled:true` and no digest, reads the
> host's own `service-approval-required` line and writes what the HOST named — never a re-implemented digest (a second authority).
> **(2) THE REMOTE REDIRECT IS A RULING, NOT A LOOSENING.** An endpoint OUTSIDE loopback does NOT refuse: the operator's override
> gains `mode:'remote'` + `endpoint`/`pathPrefix`/`headers`/vault `auth.secretRef`, starts NO process, and resolves the effective
> endpoint per request; the door's own bounds stand (relative paths, no redirects, the origin check against the EFFECTIVE endpoint).
> **(3) THE EVENTS.** The host emits, on the DECLARING module's bus: `service-ready {service, endpoint}`, `service-exited
> {service, code, signal}`, `service-stopped`, `service-refused {service, reason}` — there is NO `service-started` (the spawn is
> queued AFTER the activation entry, and `ctx.service(n).state()` reads `starting` until the probe passes); no event or state carries
> the token. **(4) THE PORT GRAMMAR IS NOT FR-25's SKETCH.** `port` is `{from:'allocated'}` ONLY — **there is no `token` member**: the
> substitution string is the fixed literal **`${PORT}`**, replaced in the endpoint and in `args`, with `PORT` added to the env — and
> allocation is **PER MODULE**, which is the constraint this app measured: TWO modules declare `gnosis` (the engine surface and the
> retrieval fan-out's), so an allocated `${PORT}` would strand the second declarer and mint a second engine store. The declaration
> therefore names the fixed endpoint/port, and that is stated at the declaration itself.
>
> **WHAT THE ADOPTION FOUND (three DEFECTS, all handed off — nothing in the package was patched).** **D-103 (HIGH)**: the supervisor
> CAPTURES the ready token (`record.token`) and **injects it NOWHERE** — it is used only to REDACT the log ring — so a module with an
> authenticated engine cannot call it: measured through the host's own door, `gnosis_sync` answers `sent:0, mirrored:0` and the engine
> answers **`401 {"code":"unauthenticated"}`** on every route but `/engine/status`. D-596's ruling 2 and `docs/guides/services.md` §2
> both say the host injects `Authorization: Bearer …`; the implementation does not. **D-104 (MEDIUM)**: the stdio disconnect path calls
> `app.exit(0)`, which SKIPS `will-quit` — so an engine the host spawned is ORPHANED when the MCP client disconnects (measured: the
> pid alive after `client.close()`; the same pid gone after a CDP `Browser.close` on that STDIO boot, which runs the hook — measured
again `2026-12-21`, and `Browser.close` is transport-specific: on an HTTP boot it does NOT quit the app (its CDP port answered 30 s),
while `Page.close` does, which is what the display battery now uses). **D-105 (LOW-MEDIUM)**: the
> host's only operator read is the RENDERER's `services.status()` preload member; there is **no module-facing service read** — the
> module has `ctx.service(n).state()` + the four events, and the admission refuses any module source naming the preload token, so an
> authored settings row can show `status/endpoint/code/reason/probe` and NOT `pid`/`digest`/`approval`/`logs`.
>
> **WHAT LANDED.** **B — engine-less is a POLICY.** `workspace.policy` gained **`engine:'required'|'optional'`** (DEFAULT
> `'required'`, the family's shape refuses anything else by name — `policy-invalid: 'policy.engine' must be 'required' or
> 'optional'`), SURFACED as one more authored control (a knob row `settings-policy-engine`, `settings-policy-engine-required` /
> `-optional`, painted in place, and the value row grew `· engine: required`; it stands AFTER the value row because growing the pane to
> hold a third group was measured to push it past the rail, so its guarantee is REACHABILITY — a scrolled `verify:rich` row proves it),
> audited like the other two knobs (`engine: required →
> optional`), carried by EVERY record write (`policyRecordOf`), and answered on the shell's `policy-reply` (the corpus asks the SAME
> pair). The corpus's commit now consults it on the ONE arm that needs it — a prepare answered `unavailable` — and **REFUSES
> `engine-required`** unless the policy says `optional` or the run DECLARES `PROVIDENT_ALLOW_ENGINE_LESS=1`. Every engine-less battery
> declares the override and PRINTS it (`verify`, `verify:cascade-persist`, and the corpus-unit arms `INTENT-7`/`COMMIT-5` through one
> `withEngineLess` wrapper), so the override is visible in the run and never implied by absence. **C — the HOST STARTS THE ENGINE.**
> `astrographer-gnosis` **2.1.0 → 2.2.0** declares `lifecycle` (`command` `~/.cache/gnosis-local/target/debug/gnosis-server`, `args
> ['--port','3788']`, `cwd:'userData'`, `ready:{probe:'http', path:'/engine/status', timeoutMs:15000}`, `stop:'sigterm'`,
> `restart:{max:2, backoffMs:500}`); `npm run verify:engine-lifecycle` (NEW battery) measures, on a FRESH profile with no bridge
> started by any script, that the host spawns it (pid **2032051**, its parent the app; readiness gate PASS), that the door through it
> is the 401 above, and that the app's QUIT stops it (pid gone). The PRODUCTION form is the SAME declaration under the operator's
> field-wise OVERRIDE (D-596's own escape): `command` = this app's interpreter, `args` = `scripts/gnosis-bridge.mjs --port 3788
> --engine-port=auto --store gnosis-engine-store.json` — the host supervises the ADAPTER (pid **2032495**), the engine is its child
> (pid **2032583**), the ready gate passes, `gnosis_sync` MIRRORS (`sent:5`), a query answers, and the quit stops BOTH. **D — the
> OPERATOR'S ROW.** The settings pane authors `settings-engine-service` + `settings-engine-service-value`, fed by the declaring
> module (`ctx.service('gnosis').state()` + the four `service-*` events, re-emitted as `gnosis-service-state`); D-105 is why the row
> cannot show the pid/digest/logs and says so. **E — ONE SUPERVISOR OF RECORD.** The bridge STAYS, in two named roles: the host's
> DECLARED adapter (production, until D-103 is fixed — then the override is deleted and the manifest's own command is the path) and
> the batteries' TEST-ONLY supervisor (`verify:gnosis` keeps it because it needs a FRESH engine store per run and its own stub
> provider; the host's spawn is proven by `verify:engine-lifecycle`, which is the row that pins the split).
>
> **Census/diffs.** `astrographer-gnosis` **23 tools / 42 leaves** (unchanged: the lifecycle adds no tool — the state rides the bus);
> `astrographer-corpus` **62 tools / 119 leaves** (unchanged); `astrographer-shell` unchanged in tools (the settings rows are nodes,
> not tools). Module versions **shell 1.5.0 → 1.6.0**, **corpus 1.11.0 → 1.12.0**, **gnosis 2.1.0 → 2.2.0**. **Rows:** corpus-unit
> **151 → 154** (INTENT-6 rewritten + INTENT-6b/7/8; the harness plays the shell's policy peer), `verify` **+5** POL1-ENGINE **+3 service-row (`D:`)** (+2 rows
> widened by the new control), `verify:engine-lifecycle` **9** (NEW: A0–A4, B1a, B1b, B2, B3), `verify:gnosis` unchanged (its policy is the release's REMOTE
> arm: `mode:'remote'`, endpoint 3788, no spawn). **Gate:** every battery named below, one instance at a time, then `rm -rf profile
> && npm run check`.

# Feature matrix — Astrographer replicated as modules on the unchanged foundation

> **HUNDRED-AND-FIFTY-THIRD UPDATE `2026-12-20` (`POL1` — authority is CONFIGURABLE, the commit is PREPARED and the act is
> RECEIPTED FIRST: `SPEC-batched-commit` §10.1/§10.2/§10.3 landed, the three open questions answered).** Three decided items in one
> pass, each with its own red→green set. **(1) §10.1 — the approval authority is a RECORD, not a constant.** `astrographer-gnosis`
> **1.8.0 → 1.9.0** declares `capabilities.auth.gates.tools.gnosis_batch_preview: ['user','admin']` — the DECLARATIVE CEILING — and
> reads the shell's `workspace.policy` over the bus (`module:astrographer-gnosis.policy-request` →
> `module:astrographer-shell.policy-reply`), cached WITH THE SESSION IDENTITY (`ctx.auth.roles()`'s sorted signature, dropped on
> `ctx.auth.onChange`); an absent or malformed policy is **`policy-unavailable`** at the op index, never a permissive default. The
> three refusals are LOCAL and at the op index with **zero requests**: **`approval-denied`** (the knob says `deny`, or the session
> fails the ceiling), **`approval-needs-human`** (`propose`), **`approval-needs-session`** (`requireSession` and no operator
> session). A caller that supplies its own `caller`/`authorship` is **`value-invalid`** (the module supplies both, capped at
> `authority:'Agent'`), and a GRANTED op is forwarded in the preview with `dryRun:true` and `approval:{decision:'granted',
> authority:'Agent'}`. The shell **1.4.0 → 1.5.0** gains the record (`{approval:{requireSession, agentMayApprove}}`, defaults
> `{true,'propose'}`) behind FIVE authored option buttons in the settings pane (`settings-policy-require-session-on/-off`,
> `settings-policy-agent-approval-deny/-propose/-direct`), two knob rows (`settings-policy-require-session`,
> `settings-policy-agent-approval`) and a value row (`settings-policy-value`), each a `list_targets` row with its own handler,
> `is-selected` painted in place; the family's shape refuses an unactionable value BY NAME — **`policy-invalid`** at both addresses
> — and the pane grew **160 → 380 px** so BOTH groups stand in its body's first viewport (measured: mode 118 px, policy 207 px).
> **Every policy change is one durable `policy-changed` audit row** in the corpus journal (who/knob/from→to), emitted by the
> record's OWN delivery so a pane press (`who: operator`) and an agent's `provident.data.write` (`who: agent`) are attributed by one
> code path. **(2) §10.2 — the commit PREPARES itself.** Before `commitIntent` is written the corpus asks the mirror's owner for
> the bundle's coordinates on the SAME `batch-preview` pair (`phase:'prepare'`, the sync's bounds stated by the corpus: 8 documents,
> 4000 ms), ONE ask per commit; the owner runs a BOUNDED sync of what is unmirrored and re-reads ITS OWN mirror once; a sync the
> ENGINE refused answers **`cascade-prepare-failed`** (document + reason, nothing committed), an item still unmirrored or a BROKEN
> target answers **`cascade-deferred`** with the item list, and the answer carries the receipt `{documents, durationMs,
> conflicts}`. **The boundary this unit drew, recorded:** a mirror owner with NO STORE is ABSENT, not refusing — a sync that could
> not even be asked is not a sync that failed — so an engine-less deployment still commits the corpus leg and the receipt says
> `prepared.unavailable:true` (D-79's rule that a corpus commit needs no engine survives; `externalPending` keeps its meaning).
> **(3) §10.3 — the act is receipted before either leg.** The bundle gains a **`commitIntent` OBJECT**
> (`{operations, corpusRevision, engineBases, deferred, prepared, at}`, **pre-image-free**) and the state **`committing`**, written
> and receipted FIRST by the one writer (`persistCascades`); then corpus → engine → `'committed'`. `cascade_get` on a `committing`
> bundle says **"started, unconfirmed"**, a commit over one refuses **`cascade-committing`** (never a re-snapshot), and a relaunch
> leaves it nameable. **The engine's batch COMMIT path is still unreachable through the bridge** (`payload.dryRun` must be `true`);
> a commit, when it ships, needs its own deliberate bridge arm — said here so nobody adds it quietly. **Census unchanged** (no tool,
> leaf, pane or `requests` entry added: 109 registrations, 189 `publicTools`) **except the guest's**, which loses exactly the gated
> leaf: **109 → 108** module tools for a tokenless reader. **Rows:** `verify-gnosis-unit` **31 → 47** (10 POL + 5 PREP + the split
> P13), `verify-corpus-unit` **114 → 131** (8 PREPARE + 6 INTENT + 3 POL-AUDIT), `verify` **+9** POL1, `verify:rich` **217 → 222**
> (+5 POL1-live), `verify:auth` **20 → 21** (+1 ceiling). **Gate:** typecheck clean, paths, corpus-unit **131/131**, gnosis-unit
> **47/47**, event, cascade-persist 10/10, template, panes, display, release, rich **222/222**, auth **21/21**, verify — the run's
> one red is `rag_replace_in_corpus` (**measured RED at the baseline commit too**: the stage's save at `verify.mjs:421` writes the
> open document's body over `architecture`, whose seed text is that row's needle — a D-16-class row, catalogued as D-100).
> **LAYER (RCA-12):** POL-0..9, PREP-1..3 and INTENT-1..3 are ENVELOPE rows; POL1, POL1-live and INTENT-4..6 read the ASSEMBLED app
> (`provident.data.read`, a real mouse press, a relaunch over a durable record). **The unit's adversarial and documentation reviews
> ran after the greens** (findings fixed in the same pass: the branch/leaf reader bug that answered the defaults over a real record,
> two audit rows for one press with a wrong `from`, a top-K write that could DROP the policy, and the pane that did not fit its own
> group). **No package defect** was found: `ctx.auth` (`roles`/`has`/`onChange`) is exactly the seam §10.1 needed.

> **HUNDRED-AND-FIFTY-SECOND UPDATE `2026-12-20` (`batch-preview-1` — the engine's batch surface is CONSUMED, preview-only: one
> new tool, one new leaf, one bridge arm, and a `kind` discriminator on the chunk pair).** `SPEC-batched-commit` §6's Unit 1, as
> corrected by §8/v2.1: `astrographer-gnosis` **1.7.0 → 1.8.0** and **22 tools → 23**, **41 leaves → 42**
> (`gnosis_batch_preview` → `rag.gnosis_batch_preview`; **never `rag.batch`**, which is the corpus's `edit_batch` alias). The
> tool takes `{operations, dryRun?, wikiId?}` and answers the engine's `POST /batch` under `dryRun:true`: the body is
> `{schemaVersion, idFormat, payload:{operations, atomic:true, dryRun:true}}` with **no `payload.method`**, the `dryRun` stamp is
> the module's own (an omitted argument still serializes `true`, because the wire's default is the OPPOSITE — a commit), and the
> answer carries `results`, its own `dryRun:true` marker, and NONE of `commitTokens`/`cursor`/`valid`. **It writes nothing, anywhere**: `dryRun:false` refuses
> `not-implemented` locally with zero requests, `approveFact` refuses `approval-deferred` in the LOCAL ops table (§4.4's
> authority question is undecided, and **no attestation member exists anywhere in the module**), a method off the wire's closed
> eight is `op-not-allowed` at its index, and 101 operations / a > 1 MiB body answer the existing **`cascade-too-large`** family
> with **`boundKind`** (`'ops'` / `'request-bytes'`) beside the NUMERIC `bound` and the measured value — measured on the REAL
> serialized request, never on a sum of pre-images. **One refusal name, decided by the BODY before the status:** the engine's
> request-level `{code,message}` is `batch-rejected` + `engineCode`, an op-level `{failedOp,error,applied}` keeps its index (a
> `conflict` is `batch-conflict`), and the transport host's `bridge_path_refused`/`bridge_unreachable` — even at the engine's own
> 400 — is `engine-unavailable`; a 401 `unauthenticated` is that same unserviceable class, never a rejected batch. **The bridge
> forwards `/batch` by EXACT match** (`/batch/`, `/batches`, `/batch?…` still refuse) — measured at the host, both ways — and it
> **enforces the same preview-only rule below the module** (a non-POST is `bridge_method_refused`, a body whose `payload.dryRun`
> is not `true` is `bridge_commit_refused`), because any loopback client can otherwise reach the wire's COMMIT path — and its
> `approveFact` op — around the module. That arm is the ONE place this bridge inspects a body, and the commit unit deletes it. **The
> chunk pair gains a `kind` discriminator** (no new event): an ABSENT kind defaults to `'chunk-impact'` on both sides, a
> `'batch-preview'` ask is answered on the same pair, and the corpus checks the discriminator on the REPLY **before any cache
> put** (without it a preview reply would be cached as a chunk neighbourhood and served later as one). **Census:** module
> registrations **108 → 109** (107 distinct BARE tool names; all 109 module-qualified ids are distinct) and the app's `publicTools`
> **188 → 189**.
> **Rows:** `verify-gnosis-unit` **12 → 31** (15 P-checks — the 14 the S1 red run reported + P9's mapping row — plus the two `batch.rs`
> harness-fidelity rows and the two argument rows `S2/argument`/`S2/wikiId`), corpus-unit
> **111 → 114** (C3-18..20, the `kind` discriminator), `verify:gnosis` **135 → 141 PASS rows** (the bridge positive, exactness and preview-only guard,
> P7's real stale `base_revision` at op 2, and P15 twice — all three read BACK from the engine: nodes, edges AND revision).
> **Gate:** typecheck clean, paths 24/24, corpus-unit 114/114, gnosis-unit 31/31, verify **871 PASS / 1 FAIL on a fresh profile**
> (the standing-profile leg read 867 / 5 — four search-count rows in D-92's profile-history class, plus item 3 and a retryable
> `realm-timeout`), auth 20/20 (its boot C prints `guest module tools: 109`), release 44/44 (two boots), cascade-persist 10/10,
> event 15/15, panes 4/4, display 11/11, rich 217/217, gnosis **141 PASS rows**, template 14/14, and
> **`rm -rf profile && npm run check` = 895 PASS / 1 FAIL, exit 1** (D-92 item 3 alone) — the full entry is
> `FOUNDATION-UPDATE.md`'s HUNDRED-AND-FIFTY-SECOND. **LAYER (RCA-12):** the tool, its refusals and
> its envelope are ENVELOPE rows; the bridge arms, P7 and P15 are LIVE ones against a READY engine. **No UI element moved** — this
> unit adds no pane, no control and no `requests` entry (the four engine panes are unchanged), so the UI-rendering constraint has
> no subject here and the batch surface is agent-facing by design. **The unit's two review gates ran after the greens and their host
> findings were FIXED in the same pass** (records in `archive/reviews/2026-12-20-batch-preview-1-{adversarial,doc-review}.md`, and
> `SPEC-batched-commit.md` §9.2/§9.3 lists them): the reply's copy loop could overwrite `kind`/`requestId` (the S5 hole), the bus
> branch had no rejection path, `op.method` was read twice, the projected `args` inherited `Object.prototype`, an op-level refusal
> with no `error` answered a phantom empty `engineCode`, a `valid:false` 200 was reported `answered`, the transport's own refusal
> reason was dropped, and `wikiId` was documented and unread. **Not fixed, by decision:** the single-write fact tools still forward a
> caller-named `authority` over five tokens (that cap is §4.4's parked authority decision), and no package defect was found.

> **HUNDRED-AND-FORTY-SEVENTH UPDATE `2026-12-18` (P31 — the vendored bridge is RETIRED: `provident-electron@0.3.0` is the PUBLISHED
> package, proven byte-identical to the artifact P30 measured).** `0.3.0` is now at the registry (`latest`, published
> `2026-12-18T16:24:45Z`, `gitHead` `b3dd10a4` = `CH-325`, `dist.fileCount` 24), so `package.json` declares **`^0.3.0`** and the
> lockfile resolves **`https://registry.npmjs.org/provident-electron/-/provident-electron-0.3.0.tgz`** with the same
> `sha512-qYyJ…`. **THE EQUALITY PROOF, run BEFORE the flip:** `npm pack provident-electron@0.3.0` and the bridge tarball are the
> **same bytes** — **sha256 `d9617dc8…` on both, `cmp` clean, 1,727,744 B packed, 24 files**, npm shasum = registry `dist.shasum`,
> `dist.integrity` = the lockfile's, extracted trees and `package.json`s `diff` empty, and the committed blob hashes to the same —
> so **every P30 measurement belongs to the published artifact** and nothing changed between the two. The bridge
> (`app/vendor/provident-electron-0.3.0.tgz` + the `vendor/` dir) is DELETED. **Deploy:** `[deploy] artifact source: the published
> package`, 9 app modules + `menus`/`workspace`/`tiles`, 5 dependency trees, `runtime/node_modules/provident-electron` at **0.3.0**
> with `runtime/{main,renderer}` byte-equal to the installed `dist`. **`verify:paths`' range row now proves a PUBLISHED artifact**
> (`^0.3.0 → 0.3.0`, 25/25) rather than a `file:` one; **`files` still declares `docs/guides`**, so D-65's row keeps its subject.
> **No capability row moved** — this is an artifact-SOURCE change over identical bytes: `auth` 20, `release` 44, `corpus-unit` 100,
> `cascade-persist` 10, `event` 15, `panes` 4, `rich` 201, `gnosis` 133 all re-read unchanged, and **`verify:display` is 11, not the
> 10 P30 recorded** (7 base + `C1..C4`; corrected beside the as-filed figure). The two D-92 reds reproduced and are theirs, not this
> unit's; the new D-94 is a host-side battery-instrument finding. **Gates (`app/`, sequential, one instance at a time):** typecheck
> clean · paths **24** ⟨CORRECTED `2026-12-18`: the battery has 24 check sites; P30's "19 → 25 (+6)" added five rows — the 25 is kept as filed in the P30 entry⟩ · `verify` **867 PASS / 2 FAIL** · auth **20** · release **44** · corpus-unit **100** · cascade-persist **10** ·
> event **15** · panes **4** · display **11** · rich **201** · gnosis **133** · template **14** · **`rm -rf profile && npm run check` =
> 892 PASS / 2 FAIL, exit 1** — `rag_replace_in_corpus` (`body == summary`, D-92 item 3) and the engine `no-reply` row
> (`elapsedMs 7656` / `answeredAfterMs 2635` / `timeoutMs 3000`, D-92 item 4), neither smoothed.
>
> **D-95 unit (`2026-12-18`, the row above's successor):** `verify:rich` is now **217** (201 + the sixteen D-95 proving rows: six
> node — the route's up-conversion and the `blank-over-content` refusal on both doors — and ten live — the operator's five-step
> data-loss sequence and the companion page-geometry row), and it read **217/217, exit 0**. The other tallies keep the figures
> above except `verify`, which reads **869 PASS / 1 FAIL** and `npm run check` **893 PASS / 1 FAIL**, the one red being D-92 item 3
> (still open) at load 1.6–4.6; the same gate at load 16–19 read verify 863/7 and display 9/2, every red a known load-class shape
> (D-92 item 3, D-93's realm-timeout and its cascade, D-70/D-77's late-boot-open note), and **D-94 did not reproduce in either
> reading**. The row this unit moved in §2 is `EDITING-RICH-TEXT` (the
> blank rule now holds on every door into the model, and a markdown document's html arm is its up-converted text).
>
> **D-98 unit (`2026-12-20`, the newest entry — the F1 falsifier's two-store divergence):** a **409 on a sync write is a
> NAMED outcome**. `gnosisSyncCorpus`/`gnosisSyncDoc` presented the MIRROR's held revision as `body.base_revision`, so an engine-side
> write that outran the mirror made the next write a 409 `conflict`; the module read the refusal as `undefined` (a failure envelope has
> no `payload.result`), `next.revision` threw a TypeError, the pass's per-document handler swallowed it, and the answer read
> `{"status":"synced", … "sent":0}` while the engine kept its own text and the corpus kept its own. **The precondition arm itself was
> correct** (409 at the op, verified three ways incl. inside a real `POST /batch` with rollback) — the defect was the silence. Fixed with
> the resolution rule written into the code (**the corpus is this deployment's source of truth**): re-read the engine's current
> revision on the document read route and retry ONCE; a second 409 or a refused re-read is `conflict-unresolved` (not sent, no revision
> adopted); the answer carries `conflicts:[{documentId, engineRevision, heldRevision, outcome:'retried'|'unresolved'}]` beside
> `skipped` (meaning unchanged), bounded at `conflictBound: 20` with `conflictsDropped`; the hash guard is untouched and there is no
> write-back loop. **`verify:gnosis-unit` is a NEW battery (12 rows, engine-free, scripted service) and is in `npm run check`**;
> `verify:gnosis` **133 → 136** in this block's own convention (**135 check rows** + the summary line: 132 → 135 rows, the three D-98
> rows); `verify` **871 PASS / 1 FAIL** and **`rm -rf profile && npm run check` = 895 PASS / 1 FAIL**, the single red being D-92 item 3
> (identical before and after, re-recorded there); paths 24, corpus-unit 111, auth 20, release 44, cascade-persist 10, event 15, panes 4,
> display 11, rich 217, template 14 all re-read unchanged; **D-92 item 4 and D-94 did not appear** in any leg (load 1.30–3.53). The row
> this unit moved in §2 is `GNOSIS-ENGINE-SURFACE` (the sync's stale-precondition arm is now measured at both layers).

> **D-96/D-97 unit (`2026-12-20`, the row above's successor — `SPEC-batched-commit`'s critique):** the cascade commit's WRITE SCOPE and
> the EMPTY batch. **`verify` 871 PASS / 1 FAIL** (869 + the two D-97 pane rows: the press commits the bundle's own items — every item
> pre-imaged, ONE journal entry naming the item count, ONE revision bump — and the old `writes: []` payload now refuses `cascade-empty`
> with nothing changed); **`verify:corpus-unit` 111** (100 → 111: the D-96-1..6 / D-97-1..5 rows); paths 24, auth 20, release 44,
> cascade-persist 10, event 15, panes 4, display 11, rich 217, gnosis 133, template 14 all re-read unchanged (this unit adds rows to
> `verify` and `verify:corpus-unit` only); **`rm -rf profile && npm run check` = the same single red**, `rag_replace_in_corpus`
> (`{"replaced":{"status":"empty"},"body":"Edited home via the module editor.\nAppended by the tool."}`, D-92 item 3, **re-measured and
> recorded in D-92's item 3**) at **load 0.75** — not the load class — with **D-94 not reproducing**. The row this unit moved in §2 is
> the new **"DURABILITY — the cascade commit's WRITE SCOPE and the EMPTY batch"** (a commit may only name the bundle's own items; an
> empty or no-op batch is refused; the Commit control sends the items, never `writes: []`).


> **HUNDRED-AND-FORTY-SIXTH UPDATE `2026-12-18` (P30 — `provident-electron@0.3.0`: the two turn-ordering workarounds are DELETED, each
> with the proving row that replaced it; D-63 CLOSED, D-81/D-65/D-86 FIXED).** `0.2.1` → **`0.3.0`** — **PREPARED, NOT PUBLISHED** at the
> registry (404 for `0.3.0`), so the artifact is the packed tree at **`CH-325` = `b3dd10a4`**, vendored at
> `app/vendor/provident-electron-0.3.0.tgz` (**sha256 `d9617dc8…`, 24 files, 1,727,744 B packed**), and `package.json` declares
> `file:vendor/…` until the registry carries it. **Deleted, with the row that proves the deletion:** `provident-stage`'s **150 ms
> re-settle** and its synchronous `settleSurfaces(0)` (`paintDocument` now settles on the apply's OWN descriptor: `nodeId === pageId`,
> `revision === the paint's revision`, a composition HELD while an apply is outstanding) — **`verify:release` 41 → 44**
> (`P30-B1/B2/B3`); and the **`settlePageFocus`** watch (D-81's per-row display drive is now per PAGE, `pageActivesOf`) — **`verify:display`
> 7 → 10** (`P30-C1..C4`). **Red before, green after:** B1 `0 of 7` paints had a descriptor before their first settle → `7 of 7` *after*;
> B2 `revision: null` on every descriptor → the applied revision on every paint; C2 the first driven paint hid the page (`display:none`,
> `rects 0`) → three driven paints, `display:block` / `rects 1` each; and the FOUR `verify:rich` rows the timer was kept for are
> **PASS with the timer deleted** (they were 4 FAIL under 0.2.1 with it deleted — T1's 197/4). **D-65: `verify:paths` 19 → **24** ⟨CORRECTED `2026-12-18`: 25 as filed; five rows were added, not six⟩** — the
> guides ride the artifact (`docs/guides`, 167,463 B) and **`docs/L1`–`L3`/`docs/specs` stay source-only** (asserted absent).
> **D-86: `verify:auth` 14 → 20** — a token+bearer profile with `allowGuest` serves a credential-less request as guest (200, EXACTLY the
> three read tools), the bearer keeps 22 names, a wrong bearer is 401 `unknown bearer`, and the tier is opt-in. **Our module-tool gating
> policy stays PARKED** (`docs/pending.md` FR-24 C1) — the tier is its enabler, not its decision. **New findings:** D-92 (two fresh-profile
> `verify` rows were red for their instrument/needle — one arm fixed here, the body/summary arm OPEN with its owner) and D-93 (`0.3.0`
> also carries `0.2.2`: printable refusals, a RETRYABLE realm-timeout — D-85's ask answered; `verify:template` now retries it).
> **`provident-stage` 1.2.0 → 1.3.0.** Gates: typecheck clean; paths 25; corpus-unit 100; auth 20; release 44; cascade-persist 10;
> event 15; panes 4; display 10 ⟨CORRECTED `2026-12-18` (P31): the battery is **11** — 7 base rows + `P30-C1`..`C4`, re-measured 11/11; the slip is P30's arithmetic, corrected beside it (`RCA-8(c)`), never rewritten⟩; rich 201; gnosis 133; template 14; **`rm -rf profile && npm run check` = 893 PASS / 2 FAIL, exit 1**
> (both named above, neither this unit's behaviour).



> **HUNDRED-AND-FORTY-FIFTH UPDATE `2026-12-17` (D88 — `astrographer-template` 1.1.0 → 1.2.0: the Template pane's CLIENT half is a
> client, so its eight authored controls are WIRED).** D-88 (found by P21) is **FIXED** as its own unit: the half was
> `function (ctx) { … app.call(…) … }`, so `app` was undefined and the evaluation threw after the contribution loop — the pane
> painted, the controls were real `list_targets` targets, and every press dispatched the authored NOOP. **Measured before:**
> `{"threw":"app is not defined","actions":[]}` and **8/8 controls unwired**; live, **no `#template-status` node** and every press a
> no-op. **Now:** every reach is `ctx.*`, the live pane handle is the D-457 `ctx.node({kind:'pane', …})` descriptor (so the BOOT
> read paints the store's record into the editor + the status line), the editor's text is the MODEL (`template-edit` is its one
> writer — a textarea's typed value is the DOM's, and the host bridge passes it), every call is bounded (`{timeoutMs:5000}`), and
> each control calls its OWN tool and repaints the pane's own `#template-status` row: `validate: valid · zones: main` /
> `validate: invalid — missing-zone (…)` / `saved · source: custom · root div · 2 container(s) (main, rail)` / `zone added:
> aside · …` / `reloaded · …` / `reset · source: default · root div · 1 container(s) (main)`, with a refused call NAMED
> (`save: call-undeclared`). **No answer field, tool, leaf or pane appeared** — the six tools, the six leaves, the one pane and the
> JSON validate/reset behaviour are unchanged (the matrix has no row to move). **Rows: `verify` 862 → 870** (8 new: the half
> evaluates, RUNS with no throw, every control names a registered action, every called tool is declared in `requests`, a press
> repaints the status row with the outcome AND the shape, a refusal is named, a FOREIGN change is announced while the pane's own
> echo is not, the census is unchanged) and **`verify:rich` 195 →
> 201** (6 live: boot status + six hit-testable controls; Validate's verdict on the authored AND a typed-invalid template; Save
> round-tripping through `template_get`; Add/Drop zone changing the store; Reload adopting an agent record + Reset to the default;
> the pane's figures unchanged — frame `75×100`, body `75×72`, every control box identical). Everything else unmoved:
> `rm -rf profile && npm run check` **996 → 1004**, exit 0; typecheck clean; paths 19; corpus-unit 100; auth 14; release 41;
> cascade-persist 10; event 15; panes 4; display 7; gnosis 133; template 14. **New foundation finding D-91:** a pane action that
> RETURNS its `ctx.call` promise deadlocks `provident.dispatch` until the 60 s request timeout (measured on the first cut) — the
> fixed half answers synchronously and repaints a turn later.
>
> **HUNDRED-AND-FORTY-FOURTH UPDATE `2026-12-17` (P21 — `provident-electron@0.2.1` adopted: FR-22/23/24's claims DECIDED BY MEASUREMENT).**
> `0.2.0` → **`0.2.1`** (registry `gitHead` `a6243415` = `CH-319`, tarball shasum `9d31333…`, 21 files / 7,581,330 B unpacked;
> `[deploy] artifact source: the published package`). **NEW BATTERY: `npm run verify:release` — 41 rows, two boots over one
> profile** — and what it measured, verbatim from its labels: a `data`-scoped agent token's `tools/list` carries
> `provident.data.*` and **no** `provident.code.*`/`dispatch`/`module:*`; an ISSUED token (sha256 digest, `0600`,
> `origin:'issued'`) authenticates **after a restart** and a revoked one stays revoked; an issue and a revoke each append a row
> to `auth/audit.jsonl`; the panel paints only the clipboard **outcome** (the issued bearer is in no node, `document.outerHTML`
> included); a wrong bearer answers **401 naming `unknown bearer`** and a credential-less one **401 naming `missing bearer`**;
> the storage door's write is a **RENAME** (new inode, a reader's old fd keeps the old whole record, 15,903 concurrent reads /
> 0 partials, no `.tmp` left) and a past-1 MiB refusal is a **resolved value** (`storage-body-refused`) leaving the live file
> byte-identical; a DECLARED stage page's apply **emits `stage-rendered`** (2 events on one open, 0 under 0.1.x); and
> `render.mount` **accepts an authored descendant of the pane body**. **Two things did NOT move:** D-65 (the guides are still
> absent from the tarball — `files: ["dist","README.md","LICENSE"]`) and, measured, the FR-23 §1 workaround — removing the stage's
> 150 ms re-settle reds `verify`'s W1/W2 with a blank surface, so the descriptor is the composition's signal and not a
> replacement for the timer. Adopted consumer changes: `PaneSpec.list` (authored children of a declared body) + the settings
> status paint mounting into `settings-pane-status-group` (the D-69 workaround REMOVED) + a named refusal on a refused mount.
> Rows: **release 41/41**, everything else unchanged (main 862, paths 19, corpus-unit 100, cascade-persist 10, event 15, panes 4,
> template 14, display 7, rich 195, auth 14, gnosis 133, `npm run check` exit 0 / 996 PASS). **New host-side defect D-88**:
> `astrographer-template`'s client half is inert (`app.call` inside `function (ctx)`), so the Template pane's buttons are dead
> authored rows — catalogued, not fixed.
>
> **HUNDRED-AND-FORTY-THIRD UPDATE `2026-12-17` (P20 — `provident-electron@0.2.0` adopted: the AUTH CHANNEL, used as documented).**
> The deployment moves **`0.1.11` → `0.2.0`** (`[deploy] artifact source: the published package`; `runtime/main/main.mjs` and
> `runtime/renderer/renderer.js` are the release dist byte for byte). In 0.2.0 an HTTP connection's authority is its CREDENTIAL: a
> profile carrying **no** token authorizes every request as **`guest`** — `provident.*` is **exactly**
> `{get_rendered_html, list_targets, get_node_state}` — while a profile carrying the **shared token** answers **401** to a tokenless
> request and **`ADMIN_ROLES`** (the whole 0.1.11 surface, 22 `provident.*` tools) to the one that presents it; stdio is admin
> unconditionally. Consequence measured on this app: the three HTTP batteries (`display`, `rich`, `boot-open`) red at their first
> `provident.data.write` after the bump and are green again with the bearer — **the credential is now written WHERE THE PROFILE IS
> BORN** (`scripts/lib.mjs`: `ensureProfileGrant(file, grant, token)` writes `{token, enabled:[…]}` and still refuses to rewrite a
> standing file; `perRunToken()` mints `randomBytes(32).toString('base64url')` into this process's env only; `authHeaders()` returns
> `{authorization: 'Bearer …'}`), because 0.2.0 reads `provident-security.json` exactly once (a retired carrier now imported into the
> storeroom-backed `provident-operator-settings.json` at the operator record's minting). **NEW BATTERY: `npm run verify:auth` (14
> rows)** — it boots the app twice (guest = a PROFILE state, not a request tier) and asserts the pair: the guest list is exactly the
> three names, the bearer list carries `provident.dispatch`/`provident.data.write`/`provident.broker.journal`, it is strictly wider
> (3 → 22) and a superset of the guest set, a tokenless request to a token-configured instance is 401 (and so is a WRONG bearer). It
> also prints the gap this pass does **not** close: **the guest keeps all 108 `module:*` tools** (FR-24 C1, parked with operator
> identity / per-agent tokens / the DOM-painted token on FR-24 §"Parked on 0.2.0"). One 0.2.0 timing shift surfaced: the stage's
> long page gains its scroll extent a beat after its header paints, so `verify:rich`'s S2 readiness row read one turn early (2/2,
> fixed as test hygiene — the poll waits for the row's own read; **D-87**). Rows: display **7/7**, rich **195/195**, boot-open
> **9/9**, auth **14/14**, main 862, corpus-unit 100, gnosis 133, cascade-persist 10, event 15, panes 4, template 14, paths 19,
> preflight GREEN, typecheck clean, `rm -rf profile && npm run check` exit 0.
>
> **HUNDRED-AND-FORTY-SECOND UPDATE `2026-12-17` (ER2 — the FACT LIFECYCLE consumed: the cascade can ACT, and `fact-home` is LIVE).**
> `astrographer-gnosis` **1.6.0 → 1.7.0** (131,105 → **145,587 B**) + `astrographer-corpus` **1.7.0 → 1.8.0** (191,934 → **193,776 B**).
> ER-02 landed on the engine's `origin/main` **`ed6362b`** (PR #11) and this unit consumes it: **`gnosis_fact_create` now FORWARDS the
> settable HOME node** (`nodeId` — ER-02's W1: it must resolve INSIDE `documentId`, and a miss is the register's `validation_error` "fact
> home node does not resolve in the home document"; omitted, the engine derives `fact-<factKey>` as before), and **two lifecycle tools
> join it** — **`gnosis_fact_update`** (`{wikiId?, factKey, value?, citations?, precondition?, authorship?}` →
> `{status:'updated', value:<FactView>, commitToken}`) and **`gnosis_fact_delete`** (`{wikiId?, factKey, precondition?}` →
> `{status:'deleted', value:<the RETIRED FactView>, commitToken}`) over ER-02's `POST /graph/facts/:fact_key/{update,delete}`. The
> delete's `delete_fact` row is **the closed `kind` set's 20 → 21 growth**, and a deleted fact's references read **`BROKEN`** (decision 2:
> the engine marks, never cascades, never refuses). **22 tools / 41 leaves** (`rag.gnosis_fact_update`, `rag.gnosis_fact_delete`).
> **The bridge's two new arms are EXACT** (`/graph/facts/<one segment>/{update,delete}`): a bare prefix would over-admit
> `/graph/facts/merge` and any deeper path — measured at the host, both ways — and a host refusal (a TOP-LEVEL `bridge_path_refused`) is
> `engine-unavailable` with the host's own text, never `engine-too-old` and never an invented `fact-unknown`. **`fact-home` is LIVE**: a
> fact homed at `c2` answers `reason:'fact-home'`/`home:true`/`counts.factHome:1`, the word E1b could only pin against a scripted reply;
> **the re-point MOVES an impact** (`c1` → `c2` under the create's `commitToken`), a **STALE** precondition refuses **`fact-stale`** and
> writes nothing (re-read), a **delete** retires the fact (it then reads `fact-unknown` and leaves the impact), and a HOMED fact's document
> delete is refused until the fact is retired (`P-SM-4` "cites **or homes**", the new delete as the mitigation). **The 409 text is SHARED**
> with the create's duplicate key — the ROUTE tells them apart, never the message. **Cache rule widened, not changed:** the existing quiet
> `gnosis-changed` now carries `createFact`/`updateFact`/`deleteFact` and the corpus drops its cached replies on any of the three. No pane,
> no event, no `requests` entry. Rows: **862** main (854 + 8 net), corpus-unit **100** (+1), gnosis **133** (+15), cascade-persist 10,
> event 15, panes 4, display 7, rich 195, template 14, paths 19, preflight GREEN, typecheck clean, **`rm -rf profile && npm run check`
> exit 0 (996 PASS rows)**.
>
> **HUNDRED-AND-FORTY-FIRST UPDATE `2026-12-17` (C5 — the cascade MARKERS, and `graph_read.cascades`: the impact slice closes).**
> `provident-graph-view` **1.2.0 → 1.3.0** (114,188 B) + `astrographer-corpus` **1.6.0 → 1.7.0** (191,934 B). The graph view marks the
> **documents a cascade implicates** — `graph-node-affected` + **`data-impact="link"|"chunk"|"fact"`** on the node it ALREADY mints
> (plus `graph-edge-affected`/`data-impact` on an implicated document's edges, **`data-label` never touched**) — and
> **`graph_read.cascades`** answers `{open, committed, items, truncated, engineState?}`. **No new authored element, no new tool, no new
> pane, no new event**: the marks ride the SAME `module:astrographer-corpus.corpus-changed` the view already subscribes, whose `impact`
> member now carries the WHOLE bounded row set (≤120) with `counts`/`truncated` (the pane still paints 12) and whose `cascade` member
> carries the whole bundle (≤50) with `counts`/`truncated`/`engineState`, each row PROJECTED to `{documentId,title,reason,basis,state,
> facts?[factKey]}` — because the broker journal projects a record's `data` at **2048 B** and answers `"[over-cap]"` past it (measured:
> the wider items made the pinned commit-delta row unreadable; the projection restores AND shrinks it, and the durable record keeps its
> eight-member evidence). The basis is the corpus's own winning word (the ruled precedence is applied there; the view never re-ranks).
> **A stale marker CLEARS** (the member replaces the previous one; an impact with no items clears the page) — asserted node-side and
> live, and the live finding is recorded: the "no marker" predicate must be **node-scoped**, since the composed SHEET carries the class
> as text. **What one marker costs, measured: renderedHtml 78,210 → 79,052 B for 8 markers = 105.3 B/marker**, with an IDENTICAL
> painted census (`{"nodes":[5,5],"edges":[9,9]}`) — the 120/240 caps cannot move because no element is added. Rows: **854** main
> (845 + 9 — the sheet rules, the impact member's shape, the `cascades` shape, the marks, the marked edge's label, the caps/census, the
> stale clear, the empty-set read, the per-marker cost), corpus-unit **99** (unchanged), gnosis **118** (+6 — the shown page, the
> chunk-basis marks with their 150×56 geometry, the fact-basis move + stale clear, the open bundle's name, the bundle's marks, the
> empty-set clear), cascade-persist 10, event 15, panes 4, display 7, rich 195, template 14, paths 19, preflight GREEN, typecheck clean,
> **`rm -rf profile && npm run check` exit 0 (987 PASS rows)**.
>
> **HUNDRED-AND-FORTIETH UPDATE `2026-12-17` (E1b — the `facts` basis: the goal's last clause is built).** `astrographer-corpus`
> **1.5.0 → 1.6.0** (181,033 → **187,687 B**) + `astrographer-gnosis` **1.5.0 → 1.6.0** (121,464 → **131,105 B**). `rag_impact` and
> `cascade_create` take **`basis:['links','chunks','facts']`** with **all three as the DEFAULT** (engine-free call: links in full,
> chunks/facts zero, `engineState` + `engineReason` on the answer). **ONE ask, an extended reply** — the existing
> `module:astrographer-gnosis.chunk-impact-reply` gains `facts:[{factKey, documentId, nodeId, value?, citations, updatedAt, home,
> citesChunk}]` (**≤60**), derived by the answerer from **TWO** engine-filtered fact reads (the reverse `(citedDocumentId,citedNodeId)`
> leg + the home `documentId` leg — filtered, so no page walk: ≤2 calls per ask, never N). **Two reason words** in the ruled precedence,
> between `linked-from` and `crosslinked-by`: **`fact-home`** (the fact LIVES at the asked node) **> `fact-citation`** (it is GROUNDED
> there); both carry `basis:'fact'`, union into `bases`, attach their rows to the item (`item.facts`, `value` included) and count as
> `counts.factHome`/`counts.factCitation`. The impact item carries its fact evidence, and a **fact-derived bundle item** gains its fact
> KEYS (`facts:[factKey…]`, an optional ninth member, absent elsewhere); **`externalPending` does NOT move** — its meaning (items whose
> write cannot land) is unchanged and a fact's home document IS writable, while the fact's own value update has no route at all (ER-01W).
> **The cache:** still `(corpusRevision, watermark)`, the watermark now the composite `e<edge-cursor>:facts-<commit-epoch>`; a fact create
> cannot move a member the corpus observes, so `gnosis_fact_create` emits its existing quiet **`gnosis-changed {op:'createFact'}`** and the
> corpus drops its cached replies (the next call MISSES and sees the new fact — measured). **The discrimination, measured live:** two facts
> on ONE document citing DIFFERENT chunks — the `c1` ask returns only the `c1` fact (`reason:'fact-citation'`) and the `c2` ask only its
> own. **Measured limit (adjudicated + filed):** `fact-home` has **no live arm** — the engine derives a fact's home node as
> `fact-<factKey>` (`../Gnosis/src/relate/store.rs:5279`) with no `node_id` on the create route, so the live rows answer `home:false` by
> name and the word is pinned deterministically (`verify:corpus-unit` E1b-2/E1b-3); the ask is in ER-01. No new tool, pane, event or
> `requests` entry. Rows: **845** main (unchanged: three rows rewritten and one call widened, none added), corpus-unit **99** (+12), gnosis **112** (+7),
> cascade-persist 10, event 15, panes 4, display 7, rich 195, template 14, paths 19, preflight GREEN, typecheck clean, **`rm -rf profile
> && npm run check` exit 0 (978 PASS rows)**.
>
> **HUNDRED-AND-THIRTY-NINTH UPDATE `2026-12-17` (A1 — the pane declaration states its PLACE and its SIZE; `provident-electron@0.1.11`
> adopted).** The deployment moves from the published `0.1.10` to the published **`0.1.11`** (`^0.1.11`; tarball
> `033631ac08ea8269debd633aa0affe36a7ad298b`, 20 files / 7,435,462 B, its `dist` **byte-identical** to the foundation tree at `7d68d83`
> `CH-299`; `dist/types/types.d.ts` **line 514** = `readonly order?: number`). `astrographer-shell` now DECLARES **`order: 0` + `height:
> 160`** on `pane-settings` and **`order: 1`** on `pane-search`, and the mint writes both (the operator's stored `index`/figures still win;
> **no record is rewritten**). **D-66 and D-67 CLOSED; FR-21 ANSWERED in the published package.** The measured payoff on 980×720: the
> settings pane stood **6th of 7** at y=690 and reaching its mode control cost the rail's whole **244 px** of scroll — it now stands
> **FIRST** at y=190 with the rail at **`scrollTop 0`**, its `clientHeight` is the declared **160** (was 100, body 72 → 132), the mode group
> is authored at the **restored 0.8rem** (118 px, wholly inside the body's first viewport; 0.8rem is the 60 px body's width ceiling —
> "Markdown" is 59 px at it, 74 px at the inherited 16 px) and a REAL press on `settings-stage-mode-html` lands **at rail `scrollTop 0`**
> (`hit: settings-stage-mode-html`) and flips the surface (`htmlHeight 198`, record `stageMode:'rich'`). The rail still scrolls its six
> panes below (`scrollHeight - clientHeight = 304`), every pane that declares no figure still mints at 100 px, and the S2/S2b/S2c chip
> rows are unchanged and green. Rows: **845** main (+7 A1 rows), rich **195** (+2: the rail at rest, the declared `clientHeight`), and the
> rest of the gate unchanged (see below). **Layer (RCA-12):** the geometry rows are the assembled app through CDP; the node suite cannot
> see a scroll or a `clientHeight`.
>
> **HUNDRED-AND-THIRTY-EIGHTH UPDATE `2026-12-17` (E1c — the FACT WRITE, and the reverse filters finally SELECT).** `astrographer-gnosis`
> **1.4.0 → 1.5.0** (artifact 110,811 → **121,464 B**; `astrographer-corpus` 180,731 → 181,033 B is a COMMENT-only staleness fix — its
> `impactBasisRefusal` note still blamed a missing fact read route, which E1a closed); **20 tools / 39 leaves**, the one addition `gnosis_fact_create`
> (`rag.gnosis_fact_create`) → **`POST /graph/facts`** (ER-01W's W1, `origin/main` **`13f9fda`**, merge `d1f3736`). The engine copy was
> synced (`sync-engine --check`: `head=13f9fda main=13f9fda branch=(detached) dirty=false`, the copy's binary rebuilt at `00:15`). The
> answer is the E1 FactView in this module's camelCase under **`status:'created'`** (`{factKey,documentId,nodeId,value,citations,updatedAt,
> authorship?}`); `nodeId` is the DERIVED home `fact-<factKey>` (accepted, never forwarded — the wire has no field for it); an omitted
> `authorship` records `{source:'Agent', authority:'Agent'}` and a named one round-trips verbatim. **CREATE ONLY *at `13f9fda`*** — the
> engine's fact update/delete were lib-only then; **SUPERSEDED `2026-12-17` by ER2** (`ed6362b`: `gnosis_fact_update`/`gnosis_fact_delete`,
> and `nodeId` is FORWARDED now). Refusals by name carrying the engine's message: `fact-conflict`
> (duplicate `fact_key`, 409 `conflict`), `filter-invalid` (a citation that does not resolve — the register's `validation_error` whose
> text names a citation), `value-invalid` (blank key/value; off-table authorship), `wiki-unknown`, `document-unknown` (the write
> validates its home), `engine-unavailable`, `engine-too-old` (a 404/405 with no engine error object — the same body-based
> discrimination the reads use, now measured on the write route too). **The point of the unit:** a fact citing a real mirrored chunk
> (`<doc>/c1`) is RETURNED by `citedDocumentId`, narrowed by `(citedDocumentId, citedNodeId)`, returned by the home `documentId`, read
> back by `gnosis_fact_get`, and a SECOND fact citing `<doc>/c2` is **not** returned by c1's filter — the discrimination, not one
> presence row. No pane, no event, no `requests` change; the BRIDGE gains the exact `/graph/facts` path (a prefix would also admit
> `/graph/facts/merge`, a different contract row). **838** main (+6), gnosis **105/105** (+14), corpus-unit 87, cascade-persist 10,
> event 15, panes 4, display 7, rich 193, template 14, paths 19, preflight GREEN, typecheck clean, **`rm -rf profile && npm run check`
> exit 0 (959 PASS rows)**. **Measured upstream drift:** the create's home-document miss is wire code **`not_found`** (message
> "document not found"), not the handler comment's `document_not_found` — both are mapped, and the drift is filed in
> `engine-requests/ER-01-fact-read-surface.md`. **Still parked:** E3's Cites edge; fact update/delete (no route).
>
> **R1 UPDATE `2026-12-16` (the demo-era env names retire; D-82's write gate retries once; D-83's clock).** `scripts/lib.mjs` and
> `README.md`: `PROVIDENT_DEMO_PORT` → **`PROVIDENT_APP_PORT`**, `PROVIDENT_DEMO_NO_SANDBOX` → **`PROVIDENT_APP_NO_SANDBOX`**, with **no
> back-compat alias** (a production build; the old names were misnomers), and `verify:paths` gains a **19th row** that fails by name if either
> old spelling reappears under `scripts/` (both retired names are scanned in EVERY script, the scanner included, because each is assembled
> from parts). `astrographer-corpus` **1.4.0 → 1.5.0**: the `corpus-busy` gate **retries a mutating tool ONCE after `BUSY_RETRY_MS` = 60 ms**
> and still refuses `corpus-busy` when the second look also finds a writer (a grace, never a disabled gate); `corpus-loading` is never
> retried, the cascade tools keep the immediate gate. That closes **D-82**: the shell's coalesced trailing save (250 ms `scheduleContentSave`
> → `save` → `edit_set_content`) is 1 ms old when an agent create arrives, which on a FRESH profile killed `verify` at check 183
> (`create_document` refused, `undefined.id` next). Rows: `corpus-unit` 84 → **87** (D-82-1 land-under-a-1-ms-write, D-82-2 two overlapping
> agents both land, D-82-3 a stuck writer still refuses), red first with the defect's own numbers. `verify.mjs`'s cluster timeout arm:
> `silentStarted` moved **before** `mark()`/`showGraph()` (floor not lowered) and the row also asserts the request→answer latency from the
> request row's own `at` (**D-83**) — the retired post-poll clock read **2,599 ms** (red) on the boot the fixed shape read 3,157 ms.
> **832** main, corpus-unit **87/87**, paths **19/19**, cascade-persist 10, event 15, panes 4, display 7, rich **193**, gnosis **91**,
> template 14/14, preflight GREEN, typecheck clean, and **`rm -rf profile && npm run check` exit 0** (953 rows — no seeding step, no
> settling-boot tolerance).
>
> **HUNDRED-AND-THIRTY-FIFTH UPDATE `2026-12-16` (E1a — the FACT reads, consuming ER-01).** `astrographer-gnosis` **1.4.0** (98,764 →
> 110,811 B); **19 tools / 38 leaves** (`rag.gnosis_facts`, `rag.gnosis_fact`). ER-01's E1 landed on `origin/main` (`ab10d6a`, tree
> byte-identical to the verified merge): `GET /wikis/:id/facts` (paged) and `/:fact_key`, with the home filter plus **two reverse filters**
> (`cited_document_id`, `cited_node_id`). The two read-only tools answer the engine's page in camelCase (item
> `{factKey,documentId,nodeId,value,citations,updatedAt,authorship?}`), `pageSize ≤ 100`, the cursor's first half = the watermark. Refusals by
> name with the engine's message, and **`engine-too-old`**: a 404/405 whose body is NOT an `{code,message}` object is a missing ROUTE, told
> apart from an object miss by the body (measured: pre-ER-01 `404 ""`; engine miss `404 {"code":"wiki_not_found"}`). No pane, event, write or
> `requests` change; the `facts` basis of `rag_impact` is **not** enabled by this unit (that is E1b). **832** main PASS rows, gnosis **91/91**
> (79 + 12), corpus-unit 64, cascade-persist 10, event 15, panes 4, display 7, rich 182, template 14, preflight GREEN, typecheck clean.
> **Named gap:** the engine has **no HTTP fact write**, so no consumer can mint a fact and every live fact row is an answered-but-empty page
> plus the schema — filed as the ER-01 follow-up (a write route), because otherwise the reverse filters can only be proven to parse.
>
> **HUNDRED-AND-THIRTY-FOURTH UPDATE `2026-12-16` (S2c — the chips stand on the STAGE's bottom edge).** `provident-stage` (82,066 B; no
> new authored element). Measured before (`chip.bottom − scrollport.bottom`, stage bottom 646): short page at rest **−36**, long at `scrollTop 0`
> **0**, at the END **−16.8**, mid **0** — a `bottom:0` sticky box pins only while its flow place is below the fold, and the row's clamp is the
> page's content box (16 px padding + 1 px border). Fix, three sheet rules: `.stage-doc-page{padding-bottom:0}` (the clamp floor),
> `.stage-doc-page[style*="display: block"]{display:flex!important;flex-direction:column}` (the column that holds the free space — the host
> writes the page's `display` inline, so a plain rule computes `block`) and `.stage-overlays{margin-top:auto}` (the row takes it), with
> `align-self:flex-start` on the toggle. Measured after: **−1 / 0 / −1.4 / 0**. Preserved: the last line's clearance (590.9 < 627.4), the chips
> outside the text column (135 < 151; 860 > 815.8), `pointer-events:none`, the zero-height row (page 456/456 and 1759/1759 with it hidden), no
> scrollbar on a short page, the click-through. **824/824** main, rich **193/193** (182 + 11 live), corpus-unit 84, cascade-persist 10, event 15,
> panes 4, display 7, gnosis 79, template 14, preflight GREEN, typecheck clean; boot 139,325 · end 625,895. Measured cost: sibling margins no
> longer collapse — the header block 125 → **139 px**.
>
> **HUNDRED-AND-THIRTY-SECOND UPDATE `2026-12-16` (D-79 — the cascade record becomes durable, and the real cause was `null`).**
> `astrographer-corpus` **1.4.0**. The filed cause ("a family root through the address door") was wrong: the store's JS crossing admits **no
> `null`**, and an OPEN bundle carries `preImages: null` — `ValueRefusedAtBoundary`, proved counterfactually (a null-free object at the same
> address commits; a string leaf lands; a family root cannot be read literally). The record now lives in the module's own storage record
> **`cascades.json`** beside `corpus.json` (awaited receipt, main-readable, absence as empty text), written in call order and validated at boot
> (malformed → log + empty, never throw). A refused write answers **`cascade-record-failed`** + `hostReason` (and `recordWrite` on
> commit/rollback) with the bundle kept in memory; the **family is reduced** (no `durable`) to the agent's read-only boundary + the record's
> seed shape. Two-boot proof (new battery **`verify:cascade-persist`**, 10 rows): `cascade_get` answers the committed bundle after a relaunch,
> `cascade_list` marks it `stale:true` on the new epoch, `cascade_rollback` refuses `cascade-stale`. **820/820** main, corpus-unit **84/84**
> (64 + 20), cascade-persist **10/10**, event 15, panes 4, display 7, rich 182, gnosis 79, template 14/14, preflight GREEN, typecheck clean.
> Filed **D-80**: the crossing's refusal is unprintable (`[object Object]`) and the no-null rule is undocumented.
>
> **HUNDRED-AND-THIRTY-FIRST UPDATE `2026-12-16` (S2b — the chips move into the margin, the page fills the stage).** `provident-stage`
> (78,175 B; no new authored element): `.stage-doc-page{box-sizing:border-box;min-height:100%}` makes a short document's page reach the stage's
> bottom edge (**456 px in a 456 px scrollport**, `scrollHeight == clientHeight`, **no scrollbar** — the page was 379), the six body surfaces gain
> `stage-body` with a **36 px** bottom inset (the measured 17 px chip + a 19 px gap) so a long document scrolled to the end has its last text line
> at **575** against chip tops at **612** (before: a **3 px** miss), and the chips are inset past the content box (`mode.left 135 < text.left
> 151`; `status.right 860 > text.right 757`, both inside the page's 134…861 border box). Unchanged: ids/content, 0.7rem, `pointer-events:none`, the
> zero-height sticky row (still 0; the page is the same height with it hidden), the divider, the lede summary, `stage_read`, the hidden-page rule.
> **819/819** main (813 + 6), rich **182/182** (168 + 14 live), corpus-unit 64/64, event 15, panes 4, display 7, gnosis 79/79, template 14/14,
> preflight GREEN, typecheck clean; payload boot **139,039** (+256 B). **Limit unchanged from S2:** on a page shorter than the scrollport the chips
> rest at the content's end — the clearance is the inset's, not the pin's.
>
> **HUNDRED-AND-THIRTIETH UPDATE `2026-12-16` (C3 — the chunk basis: impact asks the engine, cached).** `astrographer-corpus` **1.3.0** +
> `astrographer-gnosis` **1.3.0**. `rag_impact {basis:['links','chunks']}` (default both) merges the engine's ONE-hop chunk neighbourhood
> (incoming/outgoing `Link`/`Crosslink`, the `NextSection` sibling, the `DocChild` parent) into the same per-document item set — `bases` and
> `directions` unioned, precedence extended by `crosslinked-by > crosslinks-to > sibling-section > parent-section`, and `unstable:true` on a
> `#pre/` (positional) chunk. Channel: `module:astrographer-corpus.chunk-impact-request` → `module:astrographer-gnosis.chunk-impact-reply`,
> correlated by `requestId`, **one ask per call ever**, a per-document cache keyed `(corpusRevision, watermark)` bounded to 32 documents and
> observable as `cache:'hit'|'miss'` (**three live calls → one engine read**); the consumer owns absence (3000 ms → `engineState:'unavailable'`,
> `engineReason:'no-reply'`), and a late reply fills only the NEXT call's cache. Honest degradation: with no engine the links basis answers in
> full and the chunk counts are zero. **813/813** main (804 + 9), corpus-unit **64/64** (47 + 17), gnosis **79/79** (72 + 7), event 15,
> panes 4, display 7, rich 168, template 14/14, preflight GREEN, typecheck clean; end payload **622,907**. **Filed D-79:** `persistCascades`
> never lands (a durable family root written through the address door), so bundles are activation-local until fixed. `facts` stays cut (ER-01).
>
> **HUNDRED-AND-TWENTY-NINTH UPDATE `2026-12-16` (S2 — the document page's chrome: corner overlays, a lede summary, a divider).**
> `provident-stage` (76,938 B; sheet +557 B): the mode and status lines keep their ids and exact content but become the two children of ONE
> authored zero-height **sticky** row `stage-shell-overlays` at the page's FLOW END — absolutely positioned bottom-left/bottom-right at
> `0.7rem` (11.2 px) on a translucent pill, `pointer-events:none` on the row and both chips, so a press inside a chip reaches the body beneath it.
> The two lines cost **44 px → 0** (the page measures 2,858 px with the row shown AND hidden); the header block is exactly title + summary +
> divider (125 px, gap 0); the chips ride the stage's bottom edge at `scrollTop 0`, mid-page and at the end. `stage-shell-summary` becomes a
> lede (italic, muted, `max-width:62ch` = 546.594 px) and a NEW `hr#stage-shell-divider` parts the header from the body in every mode. No answer
> field, tool, pane, event or record changed (`stage_read.surfaces` untouched). **804/804** main (786 + 18), rich **168/168** (156 + 12 live),
> corpus-unit 47/47, event 15, panes 4, display 7, gnosis 72/72, template 14/14, preflight GREEN, typecheck clean; payload boot
> **137,669 → 138,783** (+0.81 %), end 622,872; authored elements 11 → 13. **Measured limit:** on a page shorter than the scrollport the row has
> nothing to pin and the chips rest at the content's end (403 px page in a 456 px stage) — zero cost either way.
>
> **HUNDRED-AND-TWENTY-EIGHTH UPDATE `2026-12-16` (C1b — the engine payload is the CHUNK GRAPH).** `astrographer-gnosis` **1.2.0**
> (68,140 → 91,398 B): one `Content` per live chunk with `node_id` = `<doc>/c<n>`, retained chunks as `value:''` citation targets, exactly
> one `DocHead`/one `DocEnd`, `NextSection`, `DocChild` from `headingPath` depth, one `Link` per `links[]` entry to the target's head chunk
> (unresolved → **skipped**, since a BROKEN edge blocks publish), and **no `body` node**; the sync answer names `chunks`/`tombstoned`/
> `skipped`/`sent`; the hash covers the chunk + edge + link sets. C2-lite's one-`body`-node baseline row was its PREDECESSOR and is rewritten
> in `verify-gnosis-live.mjs`. An engine-side delete is healed (the mirror forgets, the next pass re-creates, the linker's `Link` re-points).
> No new tool/pane/event. **786/786** main, gnosis **72/72**, corpus-unit 47/47, event 15, panes 4, display 7, rich **156/156**, template
> **14/14**, preflight GREEN, typecheck clean; boot **137,669** · end **621,125**. Filed **D-77** (a live boot row keyed to the realm-port
> delay) and **D-78** (an engine archive of a linked target orphans its linkers).
>
> **HUNDRED-AND-TWENTY-SEVENTH/125th UPDATES `2026-12-16` (Slice 0 + C1a — impact, atomic cascades, and the chunk ledger).**
> `astrographer-corpus` **1.2.0**: `rag_impact` (links basis, both directions, reason precedence + `directions`, `path`, ≤120 + `truncated`),
> the `cascades` family with 7 tools (per-document items carrying their **evidence** — eight members; ≤50 items / ≤64 KB of the bundle's own
> pre-images; one synchronous apply, one journal entry, one delta, one revision bump; `cascade-stale` on revision **or** epoch), the pane rows in
> the owner's own lists, and the four durability fixes **F1–F4**. Plus the chunk ledger: `modules/shared/chunks.ts` as the one splitter and id
> authority (`<doc>/c<n>` minted once, never renumbered; a rename is a reported move; a vanished chunk keeps its entry with `hash:''`), 13 body
> writes through one `setBody`, `graphNodes` speaking `c<n>` with `p<n>` as an alias. **768 → 786** main, corpus-unit **47/47**, template
> **14/14**; payload boot 137,669 · end **621,125**.
>
> **HUNDRED-AND-TWENTY-FOURTH UPDATE `2026-12-15` (U7b — the three duplicate corpus-content panes retire into the corpus module).**
> `astrographer-shell` **1.2.0** (artifact 101,379 → **94,942 B**) declares **TWO panes** (search, settings): `navPane`/`crossPane`/
> `historyPane`, their rows (`nav-slot-*`, `recent-slot-*`, `cross-slot-*`, `journal-slot-*`, `nav-recent-title`, `crosslinks-title`,
> `history-log`, `refresh-ui`), their paints, their actions and the `journal` mirror are RETIRED (a dispatch at a retired id answers
> `unresolved target`), and `astrographer-corpus` **1.1.0** (81,769 → **92,787 B**) owns all three surfaces — with the shell's unique
> features ported FIRST: the Recent section, the durable folder fold, the row-open route and the status line. **ONE new event**:
> `module:astrographer-corpus.document-pick {documentId}` → the shell's existing `openDocument` → `document-open` → `stage-doc`. The
> tree's view state is the owner's own module-only `corpus-view` family; `session` keeps `current` + `display` and behaves as after U7a.
> **729/729** main (708 + 21), event 15, panes 4, display **7/7**, rich **156/156** (150 + 6), gnosis 50/50, **template 12/12** (9 + 3),
> preflight GREEN, typecheck clean; boot payload **180,440 → 137,653** (−23.7 %), end 612,634. Fixed a host-side fold bug (**D-73**): a
> collapsed folder's members were re-painted as unfiled rows, so the fold hid nothing. No foundation defect opened or closed.
>
> **HUNDRED-AND-TWENTY-THIRD UPDATE `2026-12-15` (U7a — the operator's document page is the STAGE module's).** The shell authors NO
> document page: its `stage-document` page, its whole forest (`stage-title` … `stage-conflict`), seven actions, the DOM reads that served
> them and the `pane-editor` pane are RETIRED (shell declares 5 panes; artifact 123,525 → **101,495 B**), and a tree/menu/recent/search
> open is the quiet event `module:astrographer-shell.document-open {documentId,title,summary,body,html,mode,caret,scroll,source}` which
> `provident-stage` adopts and paints as `stage-doc` — the page that carries the rendered WYSIWYG surfaces, the source arms and the mode
> routing. The display state reaches the shell from the editors' `editor-changed` (`caret`/`scroll`/`mode`) and is handed back inside the
> open with a bounded restore window; the corpus write is re-sourced the same way (unchanged names). **708/708** main, event 15, panes 4,
> display **7/7** (same checks, new owner), rich **150/150**, gnosis 50/50, **template 9/9** (D-70 closed), preflight GREEN, typecheck
> clean; boot payload **185,820 → 180,440** (−2.9 %), end 647,417. Closed **D-71**, **D-72**, **D-70**. The diff view and the page-commit conflict warning retire with the page.
> **Undo/redo was never a stage capability** (the stacks lived in the shell's `pane-editor`); **DECIDED `2026-12-15`: it is not to be
> added to the stage** — the host menu's `role: "undo"` gives the rendered contenteditable the browser's own undo, which is the right
> level.
>
> **HUNDRED-AND-TWENTY-SECOND UPDATE `2026-12-15` (S1 — the editing mode is a SETTINGS-pane option).** The `workspace.stageMode`
> control lives in the **settings pane**: `settings-stage-mode-label`, `settings-stage-mode-value`, and three authored options
> `settings-stage-mode-{markdown,html,read}` (`list_targets` rows, own handlers, `is-selected` state painted in place). **The stage page
> authors no mode button** (`stage-mode-control` + its action retired; the stage module's `ID_MODE` line — `stage-shell-mode` —
> and the request route stay for `stage_mode`). **Scope, measured `2026-12-15`:** the STAGE MODULE's page authors none; a TREE
> CLICK still composes the SHELL's carried `doc-<id>` page, which authors `button#stage-mode` ("Edit mode", a cycle that writes
> no record) and `TEXTAREA#stage-edit` — **D-71** (the U7 port is owed; SPEC §4 names the carry).
> One writer: every door runs `applyStageMode` (read-then-write, carries `topK`/`defaultDocumentId`, answers `mode-applied`), and the
> stage adopts it. Persisted (`workspace` is durable): a real press → `tier:'file'` `stageMode:'rich'` → a re-open paints the html arm.
> The family's shape now REFUSES an unroutable `stageMode` at the root write and the member write (adversarial fix, 2 regression rows).
> **701/701** main (681 + 20), rich **148/148** (134 + 14 live), event 15, panes 4, display 7, gnosis 50/50, preflight GREEN, typecheck
> clean; measured cost +658 B of authored markup, +2,694 B boot payload (100,552 B under the working bound). Filed **D-66** (a declared
> pane height is inert), **D-67** (no declaration-level pane order — the settings pane is 6th of 7), **D-68** (`dispatch` races the id
> mirror), **D-69** (`render.mount` accepts only the declared pane body).
>
> **HUNDRED-AND-TWENTY-FIRST UPDATE `2026-12-15` (W2 — the HTML editor gets W1's inline-WYSIWYG + source-arm treatment).**
> `provident-editor-html` **1.1.0** + `provident-stage` **1.1.0** (+ `provident-editor-markdown` **1.1.1**): an HTML document's **`read`
> view is the RENDERED, SANITIZED document** (a new authored `editor-html-read`, painted by the sanitizer's owner on
> `module:provident-stage.editor-read` — the stage forwards, never sanitizes), not escaped text and not editable; `rich` stays the
> sanitized contenteditable; and the stage authors **`editor-html-source`** (raw html in a textarea) so the SAME page-local
> **`surfaceMode`**, the authored `stage-surface-toggle` and **`stage_surface`** govern **both** editors (markdown ⇄ md arms, rich ⇄ html
> arms). A source-arm edit goes through the sanitizer (`<script>`/`<style>`/`onclick`/`javascript:` gone; `<b>` kept) and toggling back
> renders it; the stage adopts the html model so `stage_read`/`editor_html_read`/the DOM agree. `editor_set`/`editor_read` shapes
> unchanged; **one editor per payload** (`editor` named in the set, a mismatch ignored) — the host-side fix that stops an html document's
> plain text becoming the markdown model. **681/681** main (651 + 30), event 15, panes 4, display 7, rich **134** (109 + 25 live), gnosis
> 50/50, preflight GREEN, typecheck clean; read boot 183,126 / W2 state **780,495** (119,505 B headroom). Extended
> **D-62/D-63/D-60/D-58/D-54**.
>
> **HUNDRED-AND-TWENTIETH UPDATE `2026-12-15` (the deployment on the PUBLISHED `provident-electron@0.1.10` — shell layout, measured
> live).** CH-296/D-560 makes the four zone-collapse lanes **14×14 absolute overlays that claim no axis space** (the row is fully claimed:
> `stage 714 → 742`, gap **28 → 0**; the same change reclaims **28 px of height**: `428 → 456`), and a **collapsed** lane stays an overlay
> instead of the sheet's in-flow `14×428` band; CH-294/D-557 makes a **window** resize re-drive the plan (viewport 980 → 1100: `stage 742
> → 862`, gap **148 → 0**), while a pane the operator shrinks keeps its figure and scrolls its **body** (`60 → body 32`, `scrollHeight
> 339`, body 0 → 30, zone 0). The CH-293/D-556 right-zone row re-runs and is not regressed: `{"overflowY":"auto","scrollHeight":700,
> "clientHeight":456,"panes":14,"tallest":100}`. **651/651** main, event 15, panes 4, display 7, rich **109** (99 + 10 live rows: the
> row's axis budget, both lanes' overlay box + hit test, the pane body's own scroll, a real press-collapse/expand, the operator's figure
> write, an emulated window resize), gnosis 50/50, preflight GREEN, typecheck clean; read end **790,799**. Filed **D-64** (a collapsed
> zone hides its panes' bodies, contrary to the record's title) and **D-65** (the published tarball ships no `docs/`); `verify:rich` gains
> CDP focus emulation (a wheel is otherwise never acknowledged on an unfocused window).
>
> **HUNDRED-AND-NINETEENTH UPDATE `2026-12-15` (G2 — the graph view's controls become a HUD).** `provident-graph-view` **1.2.0**:
> the six gesture-redundant toolbar buttons and the `graph-controls` row are DROPPED, and the zoom slider moved INSIDE an authored
> **`graph-hud`** overlay (a SIBLING of `graph-canvas` in `graph-viewport`, **top-right**, `pointer-events:auto`, sheet-styled) beside a
> compact **`graph-reset`**; a real **double-click on the background** resets `{zoom:1,x:0,y:0}` (a node/HUD double-click does not), and a
> press, a wheel or a double-click inside the HUD never pans/zooms the canvas. Page tree: title → status → viewport → (canvas, hud →
> (bar → thumb, reset)); **14 → 8** authored elements and one layout row fewer (viewport top 352 → 315, status gap 37 → 0). The HUD is
> **ON SCREEN WITHOUT SCROLLING**: at `#stage.scrollTop === 0` its box is `324–360` in a 720 px window and `elementFromPoint` at the
> bar's centre answers `graph-zoom-bar` (the bottom-right build answered `null` at 792–828). Tools (`graph_zoom`/`graph_pan`/
> `graph_reset`/`graph_read`) unchanged; caps 120/240 and the hidden-page rule untouched. **651/651** main (645 + 6), event 15, panes 4,
> display 7, rich **99** (85 + 12 + 2 live incl. HUD geometry, HUD press/wheel/double-click ownership, background double-click reset and
> the no-scroll hit-test), gnosis 50/50, preflight GREEN, typecheck clean; read end **790,199**. Extended **D-60** (the assembly flip
> also loses the stage zone's scroll).
>
> **HUNDRED-AND-EIGHTEENTH UPDATE `2026-12-15` (W1 — the markdown editor edits its RENDERED document).** `provident-editor-markdown`
> **1.1.0**: the stage's `editor-md-surface` is a **contenteditable the module paints with the document rendered** (its own bounded
> renderer/serializer: h1–h6, paragraphs, bold/italic/code, fenced blocks, ul/ol one level, blockquote, http(s) links, hr; unsupported
> constructs survive as text; script/style/event attributes stripped; `<div>`/`<br>` = paragraph break), `editor_set`/`editor_read` add
> `html`, and the agent reads the **operator's** markdown. The **source arm** (`editor-md-source`) is a synced authored textarea behind
> the stage's new page-local **`surfaceMode`** (`wysiwyg`|`source`), the authored `stage-surface-toggle` and the **`stage_surface`**
> tool/leaf `rag.stage_surface` (refusals by name). `ctrl+b`/`ctrl+i` on the surface land in the model; the caret survives a repaint
> (`49 → 49`). **645/645** main (584 + 61), event 15, panes 4, display 7, rich **85** (63 + 22 live), gnosis 50/50, preflight GREEN,
> typecheck clean; read end **794,790** (205 KB headroom). Filed **D-62**/**D-63**, extended D-60/D-54/D-45. **W2** (the HTML
> editor's source arm) is carried.
>
> **HUNDRED-AND-SEVENTEENTH UPDATE `2026-12-15` (the graph view's POINTER + KEYBOARD input map; the deployment on the PUBLISHED
> `provident-electron@0.1.9`).** `provident-graph-view` **1.1.0**: the viewport is focusable (`tabindex="0"`, click-to-focus) and every
> key is heard on THAT node; `wheel` pans (unmodified vertical, shift horizontal), arrows pan **40 px** (160 with shift), `+`/`=` and
> `-`/`_` zoom **×1.1/÷1.1 at 4 dp** while the buttons keep **×1.25**, `ctrl/meta+wheel` zooms **anchored at the cursor**, a background
> drag pans anchored to the pointer (a node drag does not pan), and the new **`graph-zoom-bar`/`graph-zoom-thumb`** sets the zoom by
> position over **[0.25, 3]** anchored to the viewport centre. `graph_zoom` accepts `zoom | factor | ratio | anchor` and REFUSES a
> malformed member (`zoom-invalid`); every answer carries the state + a `seq` the client echoes, so `graph_read` cannot disagree with a
> call. All authored (bar/thumb are `list_targets` rows, styling in the module sheet). **584/584** main, **63** rich (21 new live rows
> incl. `graph_read` after each gesture), **50/50** gnosis, preflight GREEN, typecheck clean. The right-zone row (CH-293 / D-556) passes
> on 0.1.9: `{"overflowY":"auto","scrollHeight":700,"clientHeight":428,"panes":14,"tallest":100}`. Filed: **D-60** (an assembly failure
> the live rows had to work around) and **D-61** (readiness ≠ realm-data readiness: the data tools refuse for ~11 s after boot).
>
> **HUNDRED-AND-SIXTEENTH UPDATE `2026-12-15` (the graph view's ENGINE CLUSTER — a bus REQUEST/REPLY).** `provident-graph-view` ASKS
> (`module:provident-graph-view.cluster-request`, quiet, one per show / visible paint turn / dirty flush) and `astrographer-gnosis` ANSWERS
> from its OWN tools (`gnosis_wiki_list` + `gnosis_document_list`) with `module:astrographer-gnosis.cluster-reply` — one wiki node, one node
> per document, one `contains` edge per document, capped **60 wikis / 120 documents**, `reason:'engine-unavailable'` when it cannot read the
> engine. The view correlates by requestId, merges it as a SECOND cluster, names it in `graph-status`, answers `graph_read.clusters`
> (`engineState:'ok'|'unavailable'|'pending'`); the merged graph keeps **120/240** caps. The **3000 ms timeout is the requester's** (D-57) and
> a LATE reply still adopts. Main **574/574** (554 + 6 + 14), event 15, panes 4, display 7, rich 41, gnosis **50/50**, preflight GREEN,
> typecheck clean; read end **784,292** (215 KB headroom). Filed **D-58**/**D-59**, extended D-54/D-55.
>
> **HUNDRED-AND-FIFTEENTH UPDATE `2026-12-15` (a generic GRAPH VIEW).** `provident-graph-view` is loaded: panes-less, ONE template
> (`graph-view` → `stage-graph`), five `graph_*` tools/leaves, one sheet, no data. It derives the corpus as a node/relationship graph from
> `module:astrographer-corpus.corpus-changed` (node per document, directed edge per link) and accepts any graph via `graph_show`. Zoom
> **[0.25, 3]** at a 1.25 step, pan **±4000 px**, reset neutral, `graph_read` bounded at **120/240** with `truncated` — all read back from
> the canvas transform in the rendered HTML. Main **554/554** (512 + 42), event 15, panes 4, display 7, rich **41** (35 + 6 live: geometry,
> a control click, a CDP drag), gnosis 45/45, preflight GREEN, typecheck clean; the read ends **782,307** (218 KB headroom), unit peak
> 871,784. Extended D-54/D-55/D-56/D-45.
>
> **HUNDRED-AND-FOURTEENTH UPDATE `2026-12-14` (modular split U6c — the setting IS the stage's mode).** The last carried gap is closed: the
> stage no longer attempts the `workspace` write — it REQUESTS the mode (`module:provident-stage.mode-request`) and `astrographer-shell`,
> the family's ONE writer, validates + read-then-writes `stageMode` (carrying `topK`/`defaultDocumentId`) and answers
> (`module:astrographer-shell.mode-applied`). The page-mode is the setting, re-routed each time; an invalid mode keeps the standing mode
> and names the reason; the receipt answers `writable` honestly. Main **512/512** (493 + 19), event 15, panes 4, display 7, rich 35,
> gnosis 45/45, preflight GREEN, typecheck clean; the agent read ends **729,286** (270 KB headroom), zero render refusals, zero
> `store-foreign`. Map unchanged (87 ids / 167 leaves). Filed **D-57**, extended **D-45**.
>
> **HUNDRED-AND-THIRTEENTH UPDATE `2026-12-14` (modular split U6b — COMPLETE).** `astrographer-shell` is loaded and `astrographer-app` is
> DELETED: the final map is **shell · corpus · retrieval · gnosis · template · provident-stage · editor-markdown · editor-html** + the host's
> `menus`/`tiles` (`workspace` disabled). **87 module tools / 167 leaves** (was 159/167); the 80 reference `rag.*` names are re-declared on the
> owning modules, so the §2b parity surface still resolves — from the module that answers it. Main **493/493**, event 15, panes 4, display 7,
> rich 35, gnosis 45/45, preflight GREEN; the agent read ends **786,732** (213 KB headroom). Settings fill is
> `settings-astrographer-shell-search`. Filed **D-56**, extended **D-44/D-45**; the app's duplicate audit ring is gone.
>
> **HUNDRED-AND-ELEVENTH UPDATE `2026-12-14` (modular split U5).** `astrographer-gnosis` is loaded: the app's **15 engine tool ids** with
> **15 new `engine_*` leaves**, its OWN `gnosis` service (third declarer, module-scoped), the moved mirror + sync (fed by
> `module:astrographer-corpus.corpus-changed`), **four owned panes** (`pane-gnosis-engine-*`), and **no second audit record** (queries
> emit `query-made`; `retrieval-audit` stays the ONE record — measured 6/6, 1/1). `verify:gnosis` **45/45**, event 15, panes 4,
> display 7, rich 35. Tools/leaves **159/167**. **`npm run verify` 482/482 GREEN** — the app's four duplicate gnosis panes are retired (U6a), the read ends 767,921 of 1,000,000 (232 KB
> headroom); the app declares 6 panes, the gnosis module 4, every pane row re-pointed to `pane-gnosis-engine-*`/`gnosis-engine-*`. **D-54**
> re-read (the surplus is detached-subtree markup, not CSS), **D-55** carries the new guard row.
>
> **HUNDRED-AND-TENTH UPDATE `2026-12-14` (modular split U4).** `astrographer-retrieval` is loaded: the MOVED query engine (BM25 +
> graph + filters + parent-expand + `blockedBy` + the two stores and their qualification), the degenerate stream, the engine store
> entry — and the query audit is now a **real FAMILY** (`retrieval-audit`, `mem`, `module+agent`, one producer + one writer,
> shape-guarded) instead of an in-memory ring. It emits `module:astrographer-retrieval.retrieval-result` on every ANSWERED query, with
> `render` naming what the payload IS (`markdown`/`html`/`read`); the stage's subscription adopts the top result and the SETTING picks
> the surface. Three NEW leaves; the app's `rag.*` and search page untouched. Red **31** → green **459** (twice), event 15, panes 4,
> display 7, rich 35, **gnosis 34/34** on a freshly built local engine copy (`f2ca801`). Filed: **D-51**, **D-52**, **D-53**, **D-44**
> extended. Module tools across the deployment: **144**.
>
> **HUNDRED-AND-NINTH UPDATE `2026-12-14` (modular split U3).** `provident-stage` is loaded: panes-less, three template keys with its
> OWN targets (a landing page, a document shell, a constrained runtime key), five `stage_*` leaves, `requires` both editors, and the
> **event-first handoff** — `corpus-changed` repaints the open document, `retrieval-result` carries the flag while the SETTING picks the
> surface (html→text is lossy and says so), and `stage-handoff` names the mode/editor/source/flag/lossy/page/wire ids. Red 28 → green
> **425** (twice), event 15, panes 4, display **7** (corrected), rich 35. Filed: **D-48**, **D-49**, **D-50**.
>
> **HUNDRED-AND-EIGHTH UPDATE `2026-12-14` (modular split U2).** `astrographer-corpus` is loaded: the durable corpus root, the journal
> address + its own shape pair, **54 corpus tools** under the app's ids with **new `corpus_*` leaves**, three OWNED panes painted by
> the module (`pane-corpus-*`), the `menu-file` item, and `corpus-changed` emitted by its main half and consumed by its own client half.
> The app is untouched (strangler). Red 20 → green **387** (three runs), event 15, panes 4, display 8. Filed: **D-46**, **D-47**,
> **D-44** extended. Module tools across the deployment: 82 → **136**.
>
> **HUNDRED-AND-SEVENTH UPDATE `2026-12-14` (modular split U1).** The two GENERIC editor modules exist — `provident-editor-markdown`
> and `provident-editor-html`, panes-less and data-less (`tools: [editor_set, editor_read]`, public leaves `editor_md_*`/`editor_html_*`,
> no templates/storage/families/addresses/settings/services/`requires`), emitting `editor-changed` and subscribing
> `module:provident-stage.editor-set`. The html module OWNS the sanitizer (string tokenizer, main-half reason). Red 23 → green **363**
> (twice), event 15, panes 4, display 8. Filed: **D-44** (global tool-id domain), **D-45** (cross-module event docs).
>
> **NINETY-SIXTH UPDATE `2026-12-13` (package `0.1.3`, CH-277..282).** **FR-20 P0 ADOPTED**: `provident-electron/types` exists, so
> the module contract is a PACKAGE import — the generated vendor copy, its generator and the drift gate are deleted. P1 verified
> (composed tree + `assembly.json` + the boot census line), P3 verified (battery skeleton, fail-not-skip), P2 landed with one
> residual (**D-39**: the shared preflight flags optional peers inside a materialized deployment). **Doc cleanup**: D-35, D-29,
> D-28, D-3 and D-38 are marked RESOLVED with their evidence (D-29 measured by a new suite row), the stale `OPEN` lines are
> relabelled `PRIOR STATUS`, and FR-01..FR-17 carry their landed/partial state instead of `DRAFT`. Main **335/335**.
>
> **NINETY-FIFTH UPDATE `2026-12-13` (package `provident-electron@0.1.1`).** **TILES ADOPTED**: the window layout is the
> published `tiles` module's `WINDOW_TREE` by DECISION, not by inheritance — the suite asserts the census loads it, that the
> tree declares the `window` root and the `arrangement` split (`left`/`stage`/`right`), and that the composed boot snapshot
> carries the `top`/`bottom` bands. The `workspace` module stays disabled (this app authors its panes itself). Main **334/334**.
>
> **EIGHTY-SIXTH UPDATE `2026-12-11` (engine `ca1750c`).** The engine closed D-36/D-38 by **stating and pinning** the shape
> (§17.1 the per-surface spelling rule, §17.2 the tagged trace with four variants, `tests/wire_shape.rs` 2/2), no wire byte
> changed. Reading the pin here exposed two consumer defects, both fixed: the normaliser knew only two of the four trace
> variants, and the engine's `{code,message}` error projection was swallowed as an empty answer instead of an honest refusal
> (`embedding_unavailable` for `vector`/`hybrid` on the stub-embedding bridge — the harness gap to close next).
>
> **EIGHTY-FIFTH UPDATE `2026-12-11` (engine `67c35a1`).** The replica now USES the engine's depth: `gnosis_query`/`gnosis_stream`
> forward `mode`/`maxHops`/`expand`/`maxParentContext`/`filters` and surface `results` (camelCase, with `parent`/`stale`),
> `citations`, a FLATTENED `trace` and `blockedBy` (absent when the wire says `null`), keeping the raw envelope in `engine`;
> the audit records the real mode. The engine's two wire-shape findings live in **`engine-requests/GNOSIS-WIRE-SHAPE.md`**
> (D-36, D-38). Gnosis live **34/34**; main **328/328**.
>
> **EIGHTY-FOURTH UPDATE `2026-12-11` (engine `67c35a1`, U14).** The Gnosis integration is GREEN against the updated engine
> (`verify:gnosis` 25/25 — status, mirrored query, the live two-store fan-out and its pane, the engine-only address, the
> stream, the audit and the wiki+document CRUD family). Two upstream WIRE-SHAPE findings are catalogued (D-36 re-confirmed:
> snake_case; **D-38**: `trace` is an externally tagged enum, not the documented flat object) — both naming, not capability:
> the engine accepts `mode`/`maxHops`/`expand`/`filters`. The replica-side gap is recorded: the integration forwards only
> `{query, topK}` and surfaces none of `citations`/`trace`/`blocked_by`.
>
> **EIGHTY-THIRD UPDATE `2026-12-10` (foundation `0d8c7b0`, CH-246).** The operator lane is GREEN end to end. Three
> downstream blockers fell in order: the fill handler's placeholder **body** (CH-246's rule — bodyed means the module's own),
> a **deployment dependency gap** (`provident-storeroom` is `--external` in the foundation build; the consumer now installs
> it), and the action dereferencing a **ctx the lane does not pass** (`fn(void 0, …)`). Control → action → `workspace.topK`
> read back, refusal on the host line with the store standing, success clears it, the module's pane repaints, the agent stays
> closed out, security host-only. Live UI **35/35**. The >18-minute suite is RCA'd (`RCA-suite-overtime.md`) and gated by the
> new **`npm run preflight`** (bare-import resolution + a 15 s live boot) in front of every battery.
>
> **EIGHTY-SECOND UPDATE `2026-12-10` (foundation `0d8c7b0`, CH-246).** The blocker was OURS: the fill's handler carried
> the pane-forest placeholder body, and a bodyed handler is the module's own (the host never replaces it — CH-246 warns by
> node and name instead of silently no-opping). Fixed module-side: a BODYLESS handler, no status node in the fill (the
> host's line is the section display; the module's own pane status stays the module's), still contributed last. The OC-4
> row is re-run in this pass.
>
> **EIGHTY-FIRST UPDATE `2026-12-10` (foundation `5ea3a2f`, CH-245/FR-19).** CH-245's fill turn landed and was verified here
> (typecheck/build green; full suite **3,470/2** under Xvfb). The downstream's OC-4 row is **still red**: the lane's shape is
> present and the fill seats, but an operator act on the contributed control does nothing (native and trusted input paths
> both; the fill contributed last makes no difference). Two hypotheses recorded upstream (FR-19): duplicate authored ids
> across the main pane and the isolated fill, and `graphFor`'s render-pipeline-first question for a module that owns panes.
> Main **328/328** on the new head; live UI **30/30** with the remainder pinned.
>
> **EIGHTIETH UPDATE `2026-12-10` (foundation `377e640`, CH-244/FR-18).** The operator lane LANDED: the host authors the
> section frame, the pinned region and its own refusal line, and resolves a contributed bodyless handler against the
> contributing module's actions. Measured downstream: the lane's shape is present and the fill seats, the agent is still
> closed out and the security controls stay host-only — but the ACTION does not run for a fill contributed at RUNTIME
> (`workspace.topK` stays 10), which is the only path a client half has. Filed as **FR-19** (D-37 reopened/partially
> resolved). Main **328/328** on the new head; live UI **30/30**.
>
> **SEVENTY-NINTH UPDATE `2026-12-10` (foundation `0ae41fc`).** The operator surface MEASURED: **pane visibility is populated
> for module panes** — `collapse-<paneId>` stands for all nine (14×14) and ACTS (crosslinks body slot `72 → 0 → 72`), now
> pinned by live checks — while **module-contributed controls are painted and INERT**: the settings section seats them
> (`settings-astrographer-shell-search` 194×73, three children) but the isolated operator graph resolves only the
> foundation's handler bodies, so an operator change never reaches the module (D-37, filed as **FR-18**). Live UI
> **25/25**.
>
> **SEVENTY-EIGHTH UPDATE `2026-12-10` (foundation `0ae41fc`, docs only).** The "host-owned" list is SORTED into two classes:
> **host-owned by design** (pane visibility/collapse/placement — the host's `panes`/`zones` records, `D-186`; security
> controls — `FR-11` §4; native menus/windows/zones) and **expressible but parked** (RAG store management — a durable
> registry the module could own; `STORE_REGISTRY` + `search-store` address it today). Both are now rows in §2 rather than a
> single label.
>
> **SEVENTY-SEVENTH UPDATE `2026-12-10` (foundation `0ae41fc`, no upstream change).** The live UI battery measures EVERY app
> pane's geometry in the assembled app (body, chrome, name — nine panes), which taught the composition contract it now
> asserts: a module pane's content lands in the foundation's BODY SLOT (`body-slot-pane-<name>`) while the declared
> `<name>-list` stays empty, and the bottom zone's chrome is a SIDE HEAD with the title slot hidden. Live UI **21/21**.
>
> **SEVENTY-SIXTH UPDATE `2026-12-10` (foundation `0ae41fc`, no upstream change).** The MCP ALIAS PARITY is a PIN: the
> reference's **37** app tools are mapped to this app's aliases in §2b and every row must RESOLVE in `listTools()` — the red
> run found SIX missing counterparts (`rag.import`, `rag.gnosis_status`, and the four engine wiki/document list/get names),
> now published. The old "36 app tools" claim was stale (the registration is 37) and is corrected by the pin. Main
> **328/328** (+2).
>
> **SEVENTY-FIFTH UPDATE `2026-12-10` (foundation `0ae41fc`, no upstream change).** The MARKDOWN format is pinned: one
> `# Title` per document with its body verbatim, a FENCE-AWARE import (a heading-looking line inside a fenced block stays
> in its document — a regex split had cut such bodies into imaginary documents), a refused PREAMBLE (text before the first
> heading is `markdown-malformed`, per file in `import_directory` with `refusedFiles`), and the format's own TOP-LEVEL
> heading rule asserted rather than assumed. Main **326/326** (+6).
>
> **SEVENTY-FOURTH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The pin reaches the AGGREGATE reads
> (`rag_stats`, `rag_health`, `rag_folders`) — field sets learned from the red run — with each quantity SURFACED by the
> pane that reads it and the two census facts (`rag_health.addresses`/`.families`) ruled NON-UI. The MUTATING answers are
> ruled as a class: proven by REPAINT (the `corpus-changed` delta + the pane assertions), not field-by-field. Main
> **320/320** (+6).
>
> **SEVENTY-THIRD UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The equivalence pin now runs over EVERY
> multi-field answer the UI drives — `rag_query` (graph ∪ fan-out), `rag_get_document`, `rag_journal`, `gnosis_status` —
> each asserted to be exactly its surfaced list plus its documented NON-UI rulings. The red run LEARNED the real field
> sets (`rag_get_document: document, edges, nodes`; `rag_journal: entries`; `gnosis_status: engine, status`) instead of
> guessing them. Main **314/314** (+6).
>
> **SEVENTY-SECOND UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The UI↔MCP equivalence is a PIN, not a
> habit: the suite enumerates `rag_query`'s fields (graph answer ∪ flat fan-out) and requires each to be SURFACED or to
> carry a NON-UI ruling written in §2a of this file — a new field with neither fails. Twenty fields: thirteen surfaced with
> their DOM evidence, seven ruled (with reasons). Main **308/308** (+2).
>
> **SEVENTY-FIRST UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The STAGE NAMES ITS MODE: the authored
> `stage-mode-text` node reads `mode: read|markdown|rich` beside the title, so the operator can read the state the
> Edit-mode control put the document in (the three modes differ only by which editor is displayed). Asserted in the suite
> for both the rich and the read state, and LIVE for visibility (`mode: rich`, 22 px). Main **306/306**, live UI **18/18**.
>
> **SEVENTIETH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The pane ASKS for the answer's
> `expand:'parent'` context and every row names its cluster (`… · parent: <title>`) on both the pane and the search page.
> The pass also fixed a real staleness bug: the open search TAB only repainted on activation, so it showed the previous
> query's rows until re-opened — it now repaints with every query (safe on the declared page). The older row-open check
> now finds its row by `data-doc` instead of by rank. Main **304/304**, live UI **17/17**.
>
> **SIXTY-NINTH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The pane ADDRESSES the stores: a
> `search-store` control cycles the default store → ALL stores (the qualified fan-out) → the engine alone; a qualified
> answer's per-store contexts render as rows (`astrographer-corpus · 1 result`, `gnosis · 2 results`), qualified rows are
> attributed, and an unreachable store answers on its own `search-error` line. Main **302/302**; the live engine leg
> (`verify:gnosis`, **25/25**) asserts the pane's engine context with the bridge running.
>
> **SIXTY-EIGHTH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The Search pane carries the query MODE
> (`search-mode` toggle, `Mode: flat|graph`), and a graph answer's provenance lands beside the rows: one row per hop
> (`storage → architecture · hop 1`) and one per blocked traversal (`blocked: … → … (BROKEN)`), read from the answer's
> `trace`/`blockedBy`. The declared stage paint now NAMES its page (`stage-document`), closing the SIXTY-SEVENTH bug class
> in the fallback branch. Main **296/296**, live UI **16/16**.
>
> **SIXTY-SEVENTH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The **Search tab renders the grounding
> set**: a `Context` heading, one citation row per context node with its LINE SPAN in the rendered markdown, and the
> markdown as a `<pre>` (authored text). The LIVE leg then found a real bug: `paintSearchTab` authored the ACTIVE page, so
> the whole search page rendered inside the DOCUMENT page (zero-height citations, an empty visible search page) while
> every node-suite check passed — fixed by authoring the DECLARED page (`app.render.stage('stage-search')`). Main
> **292/292**, live UI **14/14**.
>
> **SIXTY-SIXTH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The corpus IMPORT is validated before it
> is adopted: a document needs a string `id`, string text fields, and string-only `links`/`tags`; anything else is
> `corpus-malformed` and the standing corpus is untouched (it was a data-loss path — a malformed corpus was accepted and
> REPLACED the corpus). The round-trip is asserted for field fidelity, derived-graph fidelity and stability (one
> round-trip converges). Main **289/289** (+12: 10 unit + 2 adversarial).
>
> **SIXTY-FIFTH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The ASSEMBLED GROUNDING SET lands on
> `rag_query`: `context` (a BFS from the ranked matches over the derived edges, `maxNodes` 50 / `maxDepth` 3, deduped),
> `markdown` (each node's own rendering, `# <title>` for a document head), `lineMap.ranges` (a 0-based
> `{nodeId, startLine, endLine}` per context node), `ranked`, `k` and `engine:'local'`. A no-match query answers an empty
> set; the graph pass assembles hopped documents; a fan-out keeps the default store's block on top. Main **277/277**
> (+12: 9 unit + 3 adversarial). A build-caught escape bug is recorded: the entry half lives in a template literal, so
> escapes double (`\\n`, `\\s+`) — the earlier parent-snippet collapse had silently become `/s+/g/` and is fixed.
>
> **SIXTY-FOURTH UPDATE `2026-12-09` (foundation `0ae41fc`).** The RICH editor gets its LIVE battery (`npm run verify:rich`,
> 9 checks, MCP + CDP): a mid-text keystroke lands at the caret, the caret follows it, the editor keeps its content
> through the apply, and the model stores the change. It found a real defect the node suite could not see — the save's
> forced paint collapsed the caret on every keystroke — fixed by (a) the save RECONCILING instead of forcing a paint and
> (b) capturing the caret at input and restoring it after a repaint (re-focusing a replacement node, 5 s freshness).
> Main **265/265**, rich **9/9**, Gnosis **24/24**.
>
> **SIXTY-THIRD UPDATE `2026-12-09` (foundation `0ae41fc`).** The registry's SECOND store is the **gnosis engine** the module
> already declares: `stores:'all'` merges the corpus and the engine (default-first, deduped by document id, capped by
> `limit`, per-item `store`, a `storeContexts` entry per contributing store), `store:'gnosis'` addresses the engine alone,
> a failed engine is SKIPPED (D6) and `store-unavailable` when addressed alone, and a RESULT filter leaves the engine
> half out (its items cannot be checked against the corpus vocabulary). The engine's wire is snake_case
> (`document_id`/`node_id` — no serde rename in the Rust DTOs); the mapping accepts both spellings. Main **265/265**,
> `verify:gnosis` **24/24** (+4 live cross-store checks).
>
> **SIXTY-SECOND UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** Multi-store ADDRESSING: `store` names a
> registered store, `stores:'all'` fans out and merges default-first with a QUALIFIED answer (per-item `store`,
> `qualified:true`, `storeContexts` with each store's census, the audit naming the store set; a failed store skipped per
> D6). Guards: mutual exclusion, `stores-invalid` (case-sensitive), flat-only, `store-unknown`. The registry holds the
> replica's one document store (`astrographer-corpus`) and says so — a second entry is data, not code. Main **262/262**
> (+15: 10 unit + 5 adversarial), event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, Gnosis **19/19**.
>
> **SIXTY-FIRST UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The reference's filter object is COMPLETE:
> `nodeKind` (`content|fact|reference`, gating the results — the derivation is all content), `edgeType`
> (`link|embed`), `state` (`FRESH|RESOLVED|STALE|BROKEN`) and `target {documentId,nodeId}` gating the hop walk
> (`edgePassesFilters`), each refused as `filters-malformed` when malformed, and a filtered-out edge is never reported in
> `blockedBy`, and the audit log names the applied filter members. Main **247/247** (+15: 10 unit + 4 adversarial + the
> audit check), event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, Gnosis **19/19**.
>
> **SIXTIETH UPDATE `2026-12-09` (foundation `0ae41fc`, no upstream change).** The retrieval result vocabulary is complete:
> `expand:'none'|'parent'` + `maxParentContext` (default 5) attach `parent {documentId, title, snippet, stale}` to the
> top-capped results (snippet falls back to the title; `stale` is false — the derived graph has no STALE state), and
> `blockedBy [{documentId, nodeId, state:'BROKEN'}]` names a graph hop whose link resolves no document (absent on a
> completed walk and in flat mode). Fail-states: `expand-invalid`, `max-parent-context-invalid` (validated first,
> unconditionally). Main **232/232** (+12: 8 unit + 4 adversarial), event **15/15**, panes **4/4**, display **5/5**,
> durable **9/9**, Gnosis **19/19**.
>
> **FIFTY-NINTH UPDATE `2026-12-09` (foundation `0ae41fc`, CH-243).** The **runtime document tabs are ADOPTED**: opening a
> document mints a runtime row under the declared `document` key (`tabs.open` → `focus` → `render.stage(pageId).author`),
> the stage reads/writes go through the page-scoped handle (`stageHandle`/`stageEl`, handle-based `setContent`), and the
> suite asserts the runtime page targets (`doc-architecture`, `doc-storage`). The last two rich failures were the painter,
> not the lookup: the apply re-installs the authored (empty) contenteditable while the caret guard skipped the repaint —
> `reconcileRich()` (repaint on drift) plus a blank-read guard in the rich handler close it. Main **220/220**, event
> **15/15**, panes **4/4**, display **5/5**, durable records **9/9**, Gnosis **19/19**; deploy green.
>
> **FIFTY-EIGHTH UPDATE `2026-12-08` (foundation `659d809`, CH-242 runtime tabs).** The runtime tab door was PROVEN from a
> UI action: the `Tab probe` (a Settings-pane button) opens a runtime row under the declared `document` key
> (`astrographer-app:probe`), focuses it, lists the record (the row active, label `Probe Row`, target `probe-page`), closes
> it with no residue — and `ctx.render.stage('probe-page').author(...)` mints and paints the page. The adoption by the open
> path is the next unit (the two earlier attempts failed in the module flow/check pairing, not the door; **since adopted — see FIFTY-NINTH**). Main **220/220**
> (+3), event **15/15**, panes **4/4**, display **5/5**, Gnosis **19/19**, durable records **9/9**.
>
> **FIFTY-SEVENTH UPDATE `2026-12-08` (foundation `d16ae12`).** The reference's **search tab** via a declared template:
> the module declares `search-current` (label `Search`, target `stage-search`, builder `tab-view-search`), the Search
> pane's **Open tab** focuses it, and the foundation's `driveStageDisplay` shows the search page while the doc/landing
> pages hide; the page is authored whole through `ctx.render.stage()` (the active template's page) with the query, the
> count and clickable rows, and a row opens its document. Main **217/217** (+4), event **15/15**, panes **4/4**, display
> state **5/5**, Gnosis **19/19**, durable records **9/9**. Per-DOCUMENT runtime tabs stay out of reach: a template's
> label and target are AUTHORED and fixed, so N documents would need N declared templates with static labels.
>
> **FIFTY-SIXTH UPDATE `2026-12-08` (foundation `d16ae12`).** The per-document **display state**: the editor's
> caret/scroll is captured when the open moves away and restored when the document comes back — persisted in the
> `session` family (`display: {docId: {caret, scroll}}`), restored through a short settle window (an open's stage can be
> authored more than once; each re-apply resets the caret) and abandoned the moment the operator types. Verifying it
> needs the DOM, so a new MCP+CDP battery asserts `selectionStart` end to end. Two defects fixed on the way: a document
> SWITCH now paints even under a focused editor, and an unchanged markdown stage is not re-authored. Main **213/213**,
> event **15/15**, panes **4/4**, display state **5/5**, Gnosis **19/19**, durable records **9/9**.
>
> **FIFTY-FIFTH UPDATE `2026-12-08` (foundation `d16ae12`).** The reference's `filters` object on `rag_query`, over the
> members that map onto this corpus: `documentPathPrefix` (folder path segments) and `tags` (the same AND rule as the
> `tag:` modifier), with the reference's `filters malformed` refusal for a bad shape and the parsed filters recorded in
> the audit log. Main **213/213** (+4), event **15/15**, panes **4/4**, Gnosis **19/19**, durable records **9/9**.
>
> **FIFTY-FOURTH UPDATE `2026-12-08` (foundation `d16ae12`).** The document SUBTREE shape: `rag_get_document` now carries
> the document's nodes (the head + its sections) and edges (the document flow + its crosslinks) beside the record — the
> reference's `rag.get_document` answer — and `rag_list_nodes` scopes to one document (`{documentId}`). Main **209/209**
> (+2), event **15/15**, panes **4/4**, Gnosis **19/19**, durable records **9/9**.
>
> **FIFTY-THIRD UPDATE `2026-12-08` (foundation `d16ae12`).** The **Settings pane**: the search top-K (1–50), the default
> document the stage shows with nothing open, and the editing mode — the whole `workspace` record is now written/read
> (not top-K alone), the shape validates the two new members, an agent's write repaints the pane, and the saved settings
> APPLY: the default document opens on the next boot and the saved mode seeds a fresh open. Main **207/207** (+5), event
> **15/15**, panes **4/4**, Gnosis **19/19**, durable records **9/9** across three boots.
>
> **FIFTY-SECOND UPDATE `2026-12-08` (foundation `d16ae12`).** The **page-commit warning**: while the editor holds an
> editing mode, an external change to the open document (an agent's `edit_set_content`) raises a stage warning strip;
> typing is REFUSED (the external change stands) until **Overwrite** commits the operator's pending text, which clears
> the strip and re-baselines the diff. Main **202/202** (+4), event **15/15**, panes **4/4**, Gnosis **19/19**,
> persistence **4/4**.
>
> **FIFTY-FIRST UPDATE `2026-12-07` (foundation `d16ae12`).** Retrieval depth: `rag_query` now takes `mode: 'flat'|'graph'`
> and `maxHops` (1–5) — graph mode walks the document links from the BM25 matches, adds the documents not already
> reached, and every result carries its **provenance** (`mode`, `trace` of `{from,to,hop}`, `citations` with `via` and
> `hops`); the audit log records the actual mode. Main **198/198** (+6), event **15/15**, panes **4/4**, Gnosis **19/19**,
> persistence **4/4**.
>
> **FIFTIETH UPDATE `2026-12-07` (foundation `d16ae12`).** The three engine panes — **Gnosis Status** (READY, version,
> subsystems, durability + Refresh), **Gnosis Documents** (the engine's list, a title input + Create, and
> Publish/Unpublish/Archive/Delete on the selected row) and **Gnosis Wikis** (list + Create) — each driving the module's
> own async CRUD tools, row selection in the model, and a repaint on a quiet `gnosis-changed` from an agent's call.
> Live battery grows by five checks (the panes paint, and a UI create → select → delete round trip). Main **192/192**,
> event **15/15**, live panes **4/4**, live Gnosis **19/19**, persistence **4/4**. The matrix's stale gnosis/equivalence/
> record/theme rows are corrected in the same pass.
>
> **FORTY-NINTH UPDATE `2026-12-07` (foundation `d16ae12`, CH-238..240; provident-ssr 0.8.1).** The upstream adopted
> FR-16 Finding 1 (name-scoped provider universe, one scan); the replica adopted Finding 2's `quiet` flag on its
> model-only events (`gnosis-*`, `corpus-applied`, `template-changed`) and made its first pane paint **mount-based**
> (no handle, no event re-emission) so the boot paint no longer falls back to the first click. Click **90–95 ms** DOM,
> script **45.5–45.7 ms**, flushes 55 emitted / 287 read. Main **186/186**, event **15/15**, panes **4/4**, Gnosis
> **14/14**, persistence **4/4**.
>
> **FORTY-EIGHTH UPDATE `2026-12-07` (foundation `ddae6b6`).** Every interaction render is a TARGETED pane/stage apply:
> the boot paint rides the first stage render event (not the first click), a corpus delta repaints only the tree +
> history (+ search while active, + cross-links/stage when the open document changed), the engine events paint the
> gnosis pane only, and the tab action paints the stage. `renderAll` remains only at boot hydration and the explicit
> Refresh. One open's click: flushes emit **55** (was 71) / read **287** (was 339), the DOM paint **90–102 ms** (was
> 196–213), script **45–48 ms** (was 127–147), 53 DOM nodes (was 95), module events **18 + 8** (was 48 + 13).
> Main **186/186**, event **15/15**, live panes **4/4**, live Gnosis **14/14**, persistence **4/4**.
>
> **FORTY-SEVENTH UPDATE `2026-12-07` (foundation `ddae6b6`).** The node-level edit family — `edit_create_node`,
> `edit_delete_node`, `edit_set_edge`, `edit_merge_node`, `edit_split_node` (aliases `rag.create_node`, …), expressed
> as body edits over the derived document graph (a created node appends a section, a delete removes one, an edge is a
> crosslink, merge folds and split cuts a section; heads are refused where the reference refuses them). **78 tools /
> 80 aliases.** Main **186/186**, event **15/15**, live panes **4/4**, live Gnosis **14/14**, persistence **4/4**.
>
> **FORTY-SIXTH UPDATE `2026-12-07` (foundation `ddae6b6`, CH-235; provident-ssr 0.8.0).** The union pass-2 adopted:
> the whole `dist` rebuilt and redeployed, no module source changed, the batteries stay green, and the click/open
> profile stays click-neutral (**137 / 83 / 71 ms**, open **123 ms** at load ~1.2).
>
> **FORTY-FIFTH UPDATE `2026-12-07` (foundation `55cf070`, CH-232..234; provident-ssr 0.7.2).** The whole `dist` rebuilt
> and redeployed onto the pass-1 freshness patch (an unchanged ancestor chain no longer re-merges inside
> `compileLocal`). No module source changed; the batteries stay green (main **178/178**, event **15/15**, live panes
> **4/4**, live Gnosis **14/14**, template persistence **4/4**), and the click/open profile reads **133–147 / 82–87 /
> 76–80 ms** and **104 ms** at load ~3 — the compile-local win is not visible end to end (the controlled compile is
> its instrument).
>
> **FORTY-FOURTH UPDATE `2026-12-07` (foundation `afcb142`).** The document graph projection —
> `rag_list_nodes` (alias `rag.list_nodes`) and `rag_get_edges` (alias `rag.get_edges`): a head node per document,
> a `p` node per body section, `doc-head`/`next-section`/`crosslink` edges (a broken target answers `BROKEN`), the
> reference's 80-character preview bound and its `nodeId` edge filter. Derived over the corpus, never a second
> store. **73 tools / 75 aliases.** Main **178/178**, event **15/15**, live panes **4/4**, live Gnosis **14/14**,
> two-boot persistence **4/4**.
>
> **FORTY-THIRD UPDATE `2026-12-07` (foundation `afcb142`).** The content-window template STORE — the reference's
> `code.template.*` family (get/validate/set/create/delete/reset) over a durable record under the module's own
> storage root, with the reference's `invalid-shape`/`missing-zone` verdicts, the targeted-zone refusal on delete,
> `reset` to the default, and a **fail-disabled boot**. The template pane is rewritten to drive its OWN module's
> tools (validate/save/reset/reload, zone add/drop), and repaints when an agent changes the store. **71 tools / 73
> aliases** across the two modules. Main **173/173**, event **15/15**, live panes **4/4**, live Gnosis **14/14**,
> two-boot persistence **4/4**.
>
> **FORTY-SECOND UPDATE `2026-12-07` (foundation `afcb142`).** The engine's stream surface — `gnosis_stream` (alias
> `rag.gnosis_stream`) calls the engine's `GET /rag/stream` SSE route through the bridge and answers the reference's
> `{chunks}` value (`result`/`done`/`error`), with the stream recorded in the query audit log. The bridge's route
> census gains `/rag/stream`. **65 tools / 67 aliases.** Main **165/165**, event **15/15**, live panes **4/4**, live
> Gnosis **14/14**.
>
> **FORTY-FIRST UPDATE `2026-12-07` (foundation `afcb142`).** Retrieval observability — `get_query_audit_log`
> (alias `rag.audit`): the reference's Unit X audit ring (query, filters, mode, resultCount, ISO timestamp,
> requester; newest first, cap 100), recorded by `rag_query` and `gnosis_query`, with the client's searches stamped
> `requester:'ui'` — and `rag_stream` (alias `rag.stream`): the degenerate `[{type:'result'},{type:'done'}]` /
> `[{type:'error'}]` frames over the SAME query implementation. **64 tools / 66 aliases.** Main **164/164**, event
> **15/15**, live panes **4/4**, live Gnosis **12/12**.
>
> **FORTIETH UPDATE `2026-12-07` (foundation `afcb142`).** `edit_batch` — the reference's `edit.batch` transaction
> over the corpus: ordered ops (`setContent`/`setMeta`/`addTags`/`removeTags`/`setLinks`/`createDocument`/
> `deleteDocument`), atomic (a failed op restores the pre-batch state and names its index), one journal entry and one
> repaint per successful batch, the reference's `{ok,results}`/`{ok,error,failedIndex}` shape. **62 tools / 64
> aliases.** Main **158/158**, event **15/15**, live panes **4/4**, live Gnosis **12/12**.
>
> **THIRTY-NINTH UPDATE `2026-12-07` (foundation `afcb142`, CH-231 / D-493).** The tool door awaits an async
> handler, so the replica RETIRED its cache/pending workaround: `gnosis_status`/`gnosis_query`/`gnosis_sync` and
> the eleven `gnosis.{wiki,document}.*` tools are `async` and answer the engine's settled value on the FIRST call;
> `gnosisCrudCache`, the query cache and the `gnosis-crud` event are gone (a repeated query is a second engine call).
> Main **150/150**, event **15/15**, live panes **4/4**, live Gnosis **12/12** (single settled answers; the poll
> loops are deleted). Red set before the change: main 1 failing (`pending`), live Gnosis 8 failing.
>
> **THIRTY-EIGHTH UPDATE `2026-12-07` (foundation `d344b2f`).** The engine CRUD surface — eleven tools
> (`gnosis_wiki_list`/`get`/`create`, `gnosis_document_list`/`get`/`create`/`update`/`delete`/`publish`/`unpublish`/
> `archive`) over the declared `gnosis` service, cache/pending + the `gnosis-crud` event (the workaround the
> THIRTY-NINTH update retires). **61 tools / 63 aliases.** Main **149/149**, event **15/15**, live panes **4/4**,
> live Gnosis **10/10**.
>
> **THIRTY-SEVENTH UPDATE `2026-12-07` (foundation `d344b2f`, CH-230; provident-ssr 0.7.1).** Nine more corpus tools
> (`rag_recent`, `rag_word_count`, `rag_check`, `rag_cleanup_links`, `rag_export_json`, `rag_import_json`,
> `rag_tag_rename`, `rag_tag_delete`, `rag_link_graph`) — **50 tools / 52 aliases**, the reference's corpus scale.
> Main **144/144**, event **15/15**, live panes **4/4**, live Gnosis **5/5**.
>
> **THIRTY-SIXTH UPDATE `2026-12-07` (foundation `d344b2f`, CH-230; provident-ssr 0.7.1).** Eight more corpus tools:
> `rag_orphans`, `rag_broken_links`, `rag_toc`, `rag_tag_cloud`, `rag_rename_folder`, `rag_delete_folder`,
> `rag_merge_documents`, `rag_split_document` (delta/journaled; aliases `rag.orphans` … `rag.split`). **41 tools / 43
> aliases.** Main **135/135**, event **15/15**, live panes **4/4**, live Gnosis **5/5**.
>
> **THIRTY-FIFTH UPDATE `2026-12-07` (foundation `d344b2f`, CH-230; provident-ssr 0.7.1).** The Gnosis corpus is
> mirrored into the engine (`gnosis_sync` + the query path: create + update with a Content node and one
> DocHead/DocEnd edge; incremental by body/title hash), and the bridge forwards the CRUD routes. A query now returns
> a **real result with a snippet**; live Gnosis **5/5**. 33 tools / 35 aliases. Main **127/127**, event **15/15**,
> live panes **4/4**.
>
> **THIRTY-FOURTH UPDATE `2026-12-07` (foundation `d344b2f`, CH-230; provident-ssr 0.7.1).** The state memoization
> lands: `stateFrom` 53 → **4.5 ms**, click **152 / 91 / 91 ms** (first / after-idle / immediate) and open **132 /
> 67 ms** (first / warm). D-33 and D-31 resolved; the remaining render is the diff (17.7 ms) and the DOM emission.
> Main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**.
>
> **THIRTY-THIRD UPDATE `2026-12-06` (foundation `e3054ea`, CH-228; code `e3054ea`).** The open path paints only
> what changes (`renderForOpen`: tree marker + Recent, cross-links, stage; search/history/gnosis skipped): dirty
> nodes 41 → 39, open 128 → 93 ms warm, real click **111–182 ms**. The remaining cost is the runtime's per-dirty
> compile + state getter (D-33) and the ancestor chain each authored root dirties. Main **127/127**, event **15/15**,
> live panes **4/4**, live Gnosis **4/4**.
>
> **THIRTY-SECOND UPDATE `2026-12-06` (foundation `e3054ea`, CH-228; code `e3054ea`).** CH-225 gives the click and
> the dispatch one render strategy: real-click paint **255 / 181 / 174 ms** (first / after-idle / immediate) from
> 1949 / 1227 / 1209 — D-32 resolved. An apply from an event handler is now gated after-turn, so the gnosis status
> is a pipeline mount. CH-226–228 land the collapsed-zone head row, test-display isolation and the collapsed strip.
> Main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**.
>
> **THIRTY-FIRST UPDATE `2026-12-06` (foundation `0d6ae25`, CH-224; code `0d6ae25`).** The document tools
> (Edit mode / Undo / Redo / Changes / status) moved out of the stage into a host-composed **Document pane**
> (`pane-editor`, top zone), matching the reference's `editor-toolbar`; the stage page is now empty and its whole
> content is one `ctx.render.stage().author` forest, which fixes the duplicated/mis-ordered stage after the first
> document change. Main **126/126**, event **15/15**, live panes **4/4**, live Gnosis **4/4**.
>
> **THIRTIETH UPDATE `2026-12-06` (foundation `0d6ae25`, CH-224; code `0d6ae25`).** The **stage** moved to one
> `ctx.render.stage().author` intent (was fifteen applies); the legacy `onRender` event is gone and the suite
> asserts the pipeline's `module:astrographer-app.render`. Two opens: first from the landing **813 ms** (get 811 +
> paint 2), second **91 ms** (get 90 + paint 1), from 944/260 ms. The cold ~800 ms first dispatch remains (D-31).
> Main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**.
>
> **TWENTY-NINTH UPDATE `2026-12-06` (foundation `0d6ae25`, CH-224; code `0d6ae25`).** Whole-dist rebuild and
> fresh profile. CH-224 version-gates the layout paint, so a drag's per-move delivery no longer re-renders the
> forest; CH-223 clamps a zone pane's drag to the window and lets an open menu escape the pane body. Live panes
> **4/4** (grip drag left→right→left, strip 120→180), 30-create burst read **12–81 ms**, live Gnosis **4/4**, main
> **126/126**, event **15/15**.
>
> **TWENTY-EIGHTH UPDATE `2026-12-06` (foundation `6b8038b`, CH-222; code `6b8038b`).** The incremental render
> pipeline (CH-221/CH-222, `provident-ssr` 0.7.0) removes the full-page reload: `author`/`mount` intents are
> applied with `layer-apply` + `move` + `destroy`. The replica was adapted — the model update paints (the render
> event is reported, not a trigger), each pane's declared body is its list space with the controls beside it, and
> the stage still paints in place. Measured: a 30-create burst then one read went from 28–51 s to **11–124 ms**.
> Main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**. Caveat: v1's applier does not carry
> component bindings inside a runtime forest (the replica's forests are plain nodes).
>
> **TWENTY-SEVENTH UPDATE `2026-12-05` (foundation `099c6fc`, CH-220; code `c784289`).** The Gnosis engine is
> connected: the app declares the service (`http://127.0.0.1:3788`), `scripts/gnosis-bridge.mjs` spawns
> ../Gnosis's server, reads its framed transport token and injects the Bearer header, and the main half's
> `gnosis_status`/`gnosis_query` answer through `ctx.service`. The gnosis pane moved into the app (only the
> service-declaring module can call it) and paints READY and the result envelope. Live `npm run verify:gnosis`
> **4/4** (READY, query 200, painted answer); main **126/126**, event **15/15**. Still open: the engine's store
> is not mirrored from the app's corpus (0 results until it is), and a tool could not await (cached/pending +
event — retired in the THIRTY-NINTH update, foundation CH-231).
>
> **TWENTY-SIXTH UPDATE `2026-12-05` (foundation `099c6fc`, CH-220; code `c784289`).** The pane affordances
> resolve on the press (CH-218): verified live after a whole-dist refresh and a fresh profile — the zone strip
> drag widened the left zone 120 → 180 and the grip drag moved `pane-doc-nav` from the left to the right zone,
> with the foundation's own `menus` pane wired again. D-30 is resolved; the client-only UI split is not needed.
> The synthetic path remains the realm `panes` record (D-29). Main **124/124**, event **15/15**, live panes
> **4/4** (`npm run verify:panes`).
>
> **TWENTY-FIFTH UPDATE `2026-12-05` (foundation `1f13d0c`, docs; code `61a83ff`).** The whole-`dist` refresh
> and fresh-profile rule (CH-217) is applied and verified byte-for-byte; the zone strips are wired (dispatch
> resizes the left zone 120 → 160) and pane placement moves through `['panes']`. The **pane** grips, drops,
> strips and collapse controls are not wired in the seeded downstream — D-30 (HIGH): the demo's **full-stack**
> module's late client registration disables every pane affordance, including the foundation's own `menus`
> pane; client-only modules never do. Main **124/124**, event **15/15**.
>
> **TWENTY-FOURTH UPDATE `2026-12-05` (foundation `61a83ff`, CH-216; code `61a83ff`).** Pane/zone
> management is foundation tooling now (`workspace`): host-composed chrome (title bar, drops, collapse,
> strip, vertical top/bottom lanes). The replica **disables `workspace`** on a fresh profile — the
> deployment carries the foundation's `menus` + `workspace` set, but the foundation's sample panes
> (`pane-a`, `pane-inspector`, `gutter-zone`, gutter card) do not stand; the app's own panes and stage are
> the only ones. The app's four panes are reimplemented in the **content-only arm**: the host composes
> their container/head/title slot/drops/collapse/strip, and the module contributes the title ("Documents")
> and body content; the `menus` pane carries the same chrome. Pane placement is agent-visible through the
> realm `panes` record (`provident.data.write` moves `pane-doc-nav` left→right→left, verified). Main
> **124/124**, event **15/15**. D-29: the chrome's controls carry no graph handlers (store is the synthetic
> route).
>
> **TWENTY-THIRD UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** Rich text
> landed in the module's own stage: read / markdown / **rich** modes, an authored `contenteditable`
> whose `innerHTML` the module reads on input (the handler gets no argument), a sanitizer (tags +
> `http(s)` href only), and the HTML stored beside the derived text body. Read mode renders the
> sanitized HTML; a markdown edit clears it. Main **117/117**, event **15/15**. 31 tools / 33
> aliases. Remaining: gnosis, the rest of the ~50-tool surface, the corpus-in-family decision;
> settings overlay/native pickers are manual.
>
> **TWENTY-SECOND UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** The
> page diff landed: `rag_diff` (line LCS) + the stage's **Changes** button, which diffs the body
> against the version the document opened with. The module reads what it painted (its model and
> the compiled node state), so no DOM read is needed for a diff; contenteditable/paste stays the
> foundation editing ask. Two measured host facts: a client `ctx.call` needs a declared `request`
> (`call-undeclared` otherwise), and the stage paint runs after the action turn, so editor mode
> and diff are painted state. Main **111/111**, event **15/15**. 31 tools / 33 aliases.
>
> **TWENTY-FIRST UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** The
> nav draws the session family's **Recent** list (five newest, clickable, restored across a
> relaunch), and folder headers carry their member counts (`▾ Guides (3)`). Main **107/107**, event
> **15/15**. Remaining: rich text, gnosis, the rest of the ~50-tool surface, the corpus-in-family
> decision; settings overlay/native pickers are manual.
>
> **TWENTIETH UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** Bulk
> breadth: `rag_bulk_tag`, `rag_bulk_delete`, `rag_folders`, `rag_replace_in_corpus`, `rag_health`
> (+ `rag.bulk_tag` / `rag.bulk_delete` / `rag.folders` / `rag.replace` / `rag.health` aliases) —
> **30 tools / 32 aliases**. The tree derives its folder order from the corpus, so an imported or
> moved folder gets its own header. Main **102/102**, event **15/15**. Remaining: rich text, gnosis,
> the rest of the ~50-tool surface, the corpus-in-family decision; settings overlay/native pickers
> are manual.
>
> **NINETEENTH UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** Tool
> breadth grew: `rag_related`, `rag_duplicate_document`, `rag_append_content` and `rag_move_folder`
> (delta-emitting, journaled), with `rag.related` / `rag.duplicate` / `rag.append` /
> `rag.move_folder` aliases. The module publishes **25 tools / 27 aliases**. Main **95/95**, event
> **15/15**. Remaining: rich text, gnosis, the rest of the ~50-tool surface, the corpus-in-family
> decision; settings overlay/native pickers are manual.
>
> **EIGHTEENTH UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** The
> display state is now a declared realm family: `session` holds `{current, collapsed, recent}`, the
> `session-shape` repair seeds the default, open/collapse write it, and a two-boot probe restores
> the saved document and collapsed folders. Main **91/91**, event **15/15**. Remaining app gaps:
> rich text, gnosis, tool breadth, the corpus-in-family decision; manual surfaces: settings overlay
> and native pickers.
>
> **SEVENTEENTH UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** The
> search pane now renders the **ranked `rag_query`** page (BM25, `{results,total}`); the local mirror
> is the fallback, and limit/Reset/agent-write paths re-run the ranked query. BM25 tokenizes whole
> words, so `document` no longer matches `documents` (3 matches, not 4). Main **89/89**, event
> **15/15**. Remaining app gaps: rich text, gnosis, tool breadth/display, the corpus-in-family
> decision; the settings overlay/native pickers are manual surfaces.
>
> **SIXTEENTH UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** The app
> layer filled four items: the corpus event is a **delta** (`{changed, removed, journal}`), `rag_query`
> is **BM25-ranked** (title ×3, score returned), the **settings section** is declared with a limit
> control under `settings-astrographer-shell-search`, and the **directory/save dialogues** are declared
> with `import_directory` / `export_markdown_file`. Main **89/89**, event **15/15**. Remaining app
> gaps: rich text, gnosis, a UI ranked search, tool breadth/display, the corpus-in-family decision;
> the settings overlay and native pickers need a manual/live check.
>
> **FIFTEENTH UPDATE `2026-12-05` (foundation `e73b8e8`, CH-211 / D-473; code `18bd1b4`).** Module
> store listeners landed: the replica installs `module:astrographer-app:store:workspace` and a
> `workspace-changed` handler, so an agent `provident.data.write` repaints the UI (topK 3 → `3 of 4
> results`). A changed source releases the module’s pairs and listeners; the guide §4.1 states the
> recommended patterns. D-27 and D-10 are resolved/document. Main **85/85**, event **14/14**.
>
> **FOURTEENTH UPDATE `2026-12-05` (foundation `27ca406`, CH-207 / D-469).** The agent write route
> and the declared-address scope landed: a family declares `authority:module+agent`, an omitted
> host follows the root, and the module’s shape still judges the write; a module-only root answers
> `read-only`. Writes/constraints are scoped to `capabilities.addresses` + family roots + required
> modules, so the replica declares its journal address. The pair lifecycle is closed (withdraw
> removes the module’s pairs); the source-replacement residual remains. Main **84/84**, event
> **14/14**.
>
> **THIRTEENTH UPDATE `2026-12-05` (foundation `bb074e9`, CH-204 / D-467).** The constraint is the
> shape: the `workspace` family declares no record, and the settings record is **created by
> registering `workspace-shape`** — the registration's repair writes `{topK:10}` (a boot-only
> profile proves it, and the suite asserts the family carries no seed). Main **76/76**, event
> **14/14**. Remaining: the agent write route for a family, and constraint lifecycle on withdrawal.
>
> **TWELFTH UPDATE `2026-12-05` (foundation `bb074e9`, CH-204 / D-467).** The settings family no
> longer seeds a value: its **existence is enforced by `workspace-shape`'s repair**, which writes the
> default `{topK:10}` at the record's registration (the profile shows it with no user action). A
> later memberless write is refused (a write attempt's repair has no write route); Reset writes the
> explicit default. Main **75/75**, event **14/14**. The constraints are registered at the module's
> start; the declarative manifest shape + host install remains the UR-09 gap (the repair's default
> is the creation value — no placeholder member).
>
> **ELEVENTH UPDATE `2026-12-05` (foundation `bb074e9`, CH-204 / D-467).** Both store records are
> shaped by constraints: `workspace-shape` on the realm family (top-K) and `journal-shape` on the
> main-store journal (JSON array, ≤50, typed entries; `journal_append` exercises it — a valid note
> lands with a receipt, a bad entry is refused and the journal is unchanged). Main **72/72**,
> event **14/14**. The corpus remains in the storage door (no constraint hook); the declarative
> manifest shape + host compile is still the UR-09 gap.
>
> **TENTH UPDATE `2026-12-05` (foundation `bb074e9`, CH-204 / D-467).** The main half's `ctx.store`
> is the host's profile store: direct reads, journaled writes with receipts, listener verbs
> refused, scoped constraints, no re-entrant writes. The replica moved its audit journal from the
> module storage jail to `['astrographer-journal']` in `provident-profile.json`; the corpus stays
> in the storage door. Main **69/69**, event **14/14**; a two-boot probe restores the journal.
> Not used: a client-side main-store surface, and unscoped writes remain deliberate.
>
> **NINTH UPDATE `2026-12-05` (foundation `1d00780`, CH-203 / D-466; worktree also carries D-467).**
> Modules can install store constraints on their own data. The replica declares a `workspace`
> family (seed `{topK:10}`, durable) and installs `workspace-shape`; the search pane has a
> persisted result limit — a valid value writes the family, an invalid one is refused by the
> constraint, and the value survives a relaunch. Main **68/68**, event **14/14**. Remaining for
> UR-09: the declarative shape + host compile, and the agent write route for a family.
>
> **EIGHTH UPDATE `2026-12-05` (foundation `721b798`, CH-201/CH-202 / D-464/D-465).** FR-14
> **A-3..A-8 are answered**: `ctx.render.pane/stage/mount/withdraw` landed, and the replica migrated
> its four list panes to runtime forests — the 24-slot skeleton is gone. The suite creates 30
> documents past the old 24 and asserts the 30th. Main **63/63**, event **14/14**. D-25 and the
> settings fill region are now in the guide; D-27 records one stale sentence in §3.1. Remaining:
> UR-09 families, the D-10 spelling decision, and the app gaps (settings section, gnosis endpoint,
> rich text, BM25/graph, directory/save, O(corpus) event payload).
>
> **SEVENTH UPDATE `2026-12-05` (foundation `87c294f`, CH-200 / D-463).** Activation is now
> observable: `module.list` projects `status:{loaded, refusal?}` per row, and the replica's
> malformed-update probe sees `{loaded:false, refusal:{reason:'entry-malformed'}}` where it used
> to see a normal row. D-26 is resolved; the suite asserts the app row. Main **61/61**, event
> **14/14**. Remaining asks are unchanged: FR-14's dynamic forest (slot-pool ceiling), the
> families shape/authority, HTTP dynamic tools, and the settings/gnosis/rich-text app gaps.
>
> **SIXTH UPDATE `2026-12-05` (foundation `74f75d9`, CH-199; app batch).** The app layer filled the
> largest gaps that need no new foundation seam: `rag_query` filters (`folder:`, `tag:`, `limit`,
> `total`), link/tag editing (`set_doc_links`, `add_tags`, `remove_tags`, `set_doc_meta` moves a
> document), `rag_stats`, a **durable audit journal** (`rag_journal`, persisted, carried on the
> corpus event and painted by the History pane), `export_markdown`, and 20 `rag.*` public aliases
> over 18 tools. Main suite **60/60**, event battery **14/14**. New finding: **D-26** — a module
> that fails to activate is listed by `module.list` with no refusal (observability). Reads:
> retrieval→REPLICATED (substring + filters/top-K; no BM25/graph expansion), links/tags→REPLICATED,
> history→REPLICATED (journal persisted; repaint asserted), export→REPLICATED; settings section, gnosis engine,
> rich text and the dynamic forest rows remain open.
>
> **FIFTH UPDATE `2026-12-05` (foundation `74f75d9`, CH-199 / D-462).** D-24 is **fixed upstream**:
> an identical registration re-send is no longer a bump, and `clearEventSurface` is the only path
> that withdraws `ctx.events` handlers. The replica's 250 ms watchdog is **gone**; the event
> battery passes **13/13** (including a delayed second mutation, proving the subscription outlives
> the ready handshake). The app-layer merge bug the fix exposed (`list()` omitted `links`) is fixed.
>
> **FOURTH UPDATE `2026-12-04` (foundation `c42b41a`, CH-198).** The event repaint is **green**:
> an agent `create`/`rename`/`import`/`delete` repaints the tree and the open stage with no click
> or Refresh (`npm run verify:event`, 11/11 at that head; 13/13 now). The root cause of the long-running D-23 failure was
> a foundation defect (D-24): the `IPC_READY` registration re-send drops a standing module's
> client-half event subscriptions and the identical re-sent source is not re-evaluated. The
> replica carries a 250 ms re-subscribe watchdog until FR-15 lands. A template's stage builder
> must also answer the page id with no ctx (D-25, fixed in the replica).
>
> **THIRD UPDATE `2026-12-04` (foundation `aa0ee77`, CH-188..192).** The render-path clone is fixed
> (function-preserving container copy), and the targeted `pane-rendered`/`stage-rendered` events +
> `ctx.node` live handle landed; the replica uses them. A fresh open+create event repaint still
> fails because the render-event handle and the corpus event are handled in different module
> client instances; D-23 remains partially open (A-1/A-9/A-10).
>
> **SECOND UPDATE `2026-12-04` (foundation `8098709`, CH-178..187).** The unblock set
> landed: `ctx.call` from actions works (D-21 closed), document tabs activate (D-22
> closed), HTTP module tools and `rag.*` aliases work, and `app.modules.json` owns the
> census. The live run is **46 checks** (now with a module-rendered slot/stage UI, document
CRUD/tags, the menus-pane import item + dialogue). **D-23/FR-14:** the module owns the
rendered values and the event payload updates its model, but an event cannot repaint
immediately (no live render handle); the next action or the Refresh control paints. The call/tab/name rows below are superseded by
> this note; the remaining app-level gaps (rich text, RAG/retrieval, import, gnosis
> engine, settings, ~50 tools) stand.
>
> **PREVIOUS UPDATE `2026-12-04` (foundation `df5a5a5`, D-439/CH-177).** This matrix's body is the
> **pre-update** reading (27 checks, separate client-only modules). The retry changed the
> replica materially: the production foundation build excludes the sample (`demo`), the
> app is one full-stack module (`astrographer-app` + `template` + `gnosis`), the corpus is
> persisted through the module storage door, and the UI uses a module stylesheet. The live
> run is now **33 checks**. The call route (`ctx.call`) is landed but broken from UI actions
> (D-21); the tab door cannot activate a module tab (D-22). Read the body below through
> `FOUNDATION-UPDATE.md` and `DEFECTS.md`; the rows that changed are: storage→REPLICATED,
> styles→REPLICATED, stage→REPLICATED (clean), tabs→SURFACE (D-22), records/families/
> zones/settings/dialogues→landed in the foundation (not exercised), client→main→landed
> but blocked for actions (D-21).

Evidence: `npm run check` (the fresh-profile gate) + the battery set in the banner above. The replica is **nine app
modules** (the modular split, `SPEC-modular-split.md`) plus the foundation's own `menus` and `tiles` in `runtime/`;
`workspace` is deployed but disabled and the sample `demo` module is **not** deployed (the foundation build excludes it).
*(As filed this line said "six app modules plus the foundation's own `demo`/`menus` modules" — a pre-split reading, corrected
`2026-12-18`.)*

Legend: **REPLICATED** = behaviour works and is asserted live; **SURFACE** = the UI/entry
point exists but the behaviour cannot be completed (defect named); **NOT EXPRESSIBLE** =
no module seam; **FOUNDATION** = retained from the shell, not re-implemented.

## 1. Module set

**The deployed set, read off `runtime/modules/*.json` (`2026-12-18`).** The pre-split table that stood here named
`astrographer-data`, `astrographer-search` and `astrographer-tools`, all three retired by `SPEC-modular-split.md` (U6b,
`2026-12-14`); the map below is the deployed one, with the version each manifest carries.

| Module | Version | Kind | Owns |
|---|---|---|---|
| `astrographer-corpus` | 1.12.0 | full-stack | the durable corpus family, links/tags/folders, the journal address, the `corpus-view` and `cascades` families; the documents, cross-links and history panes; 62 tools / 119 leaves; **the commit consults `workspace.policy.engine` and refuses `engine-required`** |
| `astrographer-retrieval` | 1.0.0 | full-stack | the query audit root and the search result list; 3 tools / 7 leaves |
| `astrographer-gnosis` | 2.2.0 | full-stack | the engine service — **declared with `lifecycle`** (`0.4.0`/FR-25: the HOST starts it) — and the four engine panes; 23 tools / 42 leaves (the lifecycle adds no tool: the service state rides the module bus to the settings row) |
| `astrographer-template` | 1.2.0 | full-stack | the durable template record and its pane; 6 tools / 6 leaves |
| `astrographer-shell` | 1.6.0 | full-stack (thin) | the `workspace`/`private`/`session` families (the mode's ONE writer), the settings and search panes, the tab/landing wiring; no tools of its own |
| `provident-stage` | 1.4.0 ⟨CORRECTED `2026-12-20`: the artifact reads 1.4.0⟩ | generic, reusable | the stage shell: title/summary/mode line/status, the page frame, the mode routing, the editors' authored arms, the document receipt. **No undo/redo** (never a stage capability; DECIDED 2026-12-15); 6 tools / 6 leaves |
| `provident-editor-markdown` | 1.1.1 | generic, reusable | the markdown surface (rendered + source arm); owns no data; 2 tools / 2 leaves |
| `provident-editor-html` | 1.2.0 ⟨CORRECTED `2026-12-20`: the artifact reads 1.2.0⟩ | generic, reusable | the html surface (rendered + source + read arm), the sanitizer's OWNER; 2 tools / 2 leaves |
| `provident-graph-view` | 1.3.0 | generic, reusable | the graph page (canvas + HUD), the corpus/engine clusters and the impact markers; 5 tools / 5 leaves |

The app UI is authored provident data (`graph` contributions); interactive behaviour is
module client code (`ctx.action`); server code is a module main half (`entry`).

## 2. Capability matrix

| Astrographer capability | Replica | Evidence / why not |
|---|---|---|
| **SHELL-CHROME** — window frame, tab strip, app name | FOUNDATION | The window/frame/tab strip are the shell's; the replica adds no chrome (D-9: no native menu). |
| **SHELL-CHROME** — settings modal + theme | FOUNDATION | The foundation's modal/theme remain; the replica's panes use the theme tokens and `html[theme]` carrier. |
| **LAYOUT** — the window's tile tree (adopted) | FOUNDATION module, ADOPTED | The window layout is the published **`tiles`** module's `WINDOW_TREE` (`D-510`/`D-526`): `window` (vertical) → `top`, `arrangement` (horizontal: `left` / `stage` / `right`), `bottom`, with the chrome lanes declared at their real child order. The replica LOADS it deliberately (asserted: the census row is loaded, the tree declares the window and the arrangement, and the composed boot snapshot carries the bands) rather than inheriting it. |
| **LAYOUT-ZONES** — four zones, gutters, collapse | FOUNDATION + used | Panes stand in `left`/`right`/`bottom` (the app's four) with the host-composed chrome; placement is the realm `panes` record. No new zones (D-8). |
| **PANES** — visibility / collapse / placement | HOST-OWNED + POPULATED | The operator's placement, its `collapsed` member and the zone collapse live in the HOST's `panes`/`zones` records (`D-186`); the module declares its panes and the host composes the chrome — **including a visibility control per declared pane, module panes included** (`collapse-<paneId>`). MEASURED LIVE (all nine panes): each control stands (14×14) and ACTS — collapsing the crosslinks pane took its body slot `72 → 0` and restored it. No module authority needed, none taken. |
| **PANES** — a declaration's PLACE and SIZE (`order` / `height`) | REPLICATED (declared, minted) | `provident-electron@0.1.11` (`CH-297`/`D-561`) writes a declaration's `order` as the record's creation `index` and its `width`/`height` as the creation figure; the stored `index`/figures stay the operator's after that. `astrographer-shell` declares `order: 0` + `height: 160` on `pane-settings` and `order: 1` on `pane-search`, so the stage-mode control stands FIRST in the right rail at the rail's **`scrollTop 0`** (before: 6th of 7, reach cost 244 px) in a pane whose measured `clientHeight` is the declared **160** (before: the family's 100). Asserted node-side (declaration → record index/figure → composed order, and that every undeclared pane keeps 100) and live (`verify:rich`: rail at rest, the declared `clientHeight`, the hit tests and a real press at `scrollTop 0`). Closed: **D-66**, **D-67**. |
| **PANES** — doc-nav tree | REPLICATED (dynamic forest) | Folder order from the corpus, member counts, expand/collapse, current marker, and a **Recent** section from the session family; asserted. |
| **PANES** — cross-links | REPLICATED | Per-document outgoing rows shown/hidden on open; title updates; asserted. |
| **PANES** — search | REPLICATED | Calls the main half's `rag_query` (BM25, `folder:`/`tag:` modifiers, top-K); the local mirror is the fallback; asserted. | The search TAB renders the answer's assembled grounding set too: a citation row per context node with its line span in the rendered markdown, and the markdown itself as authored text; asserted in the suite and LIVE (`verify:rich` reads the citation's rendered height). The pane also carries the query MODE (flat/graph toggle) and a graph answer's provenance — hop rows and the blocked traversals — plus the STORE ADDRESSING (default → all stores → the engine alone, with per-store context rows and per-row attribution, `search-error` when a store cannot answer); asserted in the suite and LIVE (`verify:gnosis` asserts the pane's engine context with the bridge up).
| **PANES** — template editor | REPLICATED (store-backed) | The pane drives the module's own six template tools: load/validate/save/reset/reload, add/drop zone containers, status through the pipeline, agent-change repaint. |
| **PANES** — gnosis query | REPLICATED | Input + submit over the connected engine: READY, the ranked answer, or the honest refusal; the status text also rides its own pane. |
| **PANES** — gnosis status / documents / wikis | REPLICATED | Three panes: the engine's state (READY/version/subsystems), its documents (list + Create/Publish/Unpublish/Archive/Delete on the selected row) and its wikis (list + Create); each drives the module's own async CRUD tools and repaints on a quiet `gnosis-changed`. |
| **PANES** — history | REPLICATED | The durable main-store journal as a runtime forest (newest first) + a Refresh control; asserted. |
| **PANES** — settings (operator) | REPLICATED (declared section) | `capabilities.settings` section `search` with a limit control writing the `workspace` family; the operator overlay is not in the main rendered-HTML read (manual/live). |
| **TABS** — strip + focus | FOUNDATION + runtime rows + declared templates | The replica declares `Document` and `Search`; a document open mints a RUNTIME row (`CH-242`/`CH-243`: `tabs.open('document', {target:'doc-<id>', …})` → `focus` → `render.stage(pageId).author`), so several documents stand at once with per-row labels/targets; the declared `Document` row is the landing/fallback page. Stage reads/writes are page-scoped (`stageHandle`/`stageEl`, the handle's `clientAPI.apply`); asserted by the runtime page-target checks and the `Tab probe`/`Page probe` (SIXTY-NINTH). |
| **STAGE-DOCUMENT** — landing | REPLICATED | The module's own authored page (`tabs-landing-page`); hidden on open; asserted. |
| **STAGE-DOCUMENT** — document body/traversal | REPLICATED | An app-authored stage page per open document (a runtime page under the declared `document` key; `doc-current` is the landing/fallback) painted from the main half's document; open shows one; the page NAMES its editing mode (`stage-mode-text`); asserted in the suite and LIVE. |
| **STAGE-DOCUMENT** — display state | REPLICATED (session family) | The `session` family holds `{current, collapsed, recent, display}`; open/collapse write it, the boot restores it (two-boot probe); `display` keeps each document's caret/scroll and the editor restores it on reopen (MCP+CDP battery). |
| **EDITING-RICH-TEXT** — contenteditable, paste sanitize | REPLICATED (module-owned) | An authored `contenteditable`; the module reads `innerHTML` on input, sanitizes (tags + `http(s)` href), stores HTML + a derived text body, and renders it in read mode; the editor is RECONCILED after the pipeline's apply (repaint only on drift), a blank DOM read never overwrites non-empty model html — **on EVERY door into the model** (the rendered surface's DOM read, the stage's `editor-set`, the raw-html source arm, the agent's `editor_set`, the main-half mirror), refused **by name** (`blank-over-content`) and answered with the standing model repainted into the just-re-authored node — and the operator's CARET is captured at input and restored after a repaint (re-focusing a replacement node); a MARKDOWN document's html arm is the UP-CONVERSION of its text (its record carries no html by design), so a mode switch never routes an empty set at the editor; asserted in the suite (incl. the no-arg DOM read and the echo-then-switch chain) and LIVE by `verify:rich` (a mid-text keystroke through CDP `Input.insertText`, then the toggle round trip, then the settings mode press — the record must not move, D-95). |
| **EDITING-PAGE-DIFF** | REPLICATED | `rag_diff` (line LCS) + the stage's **Changes** button against the opened version; asserted. |
| **EDITING-COMMIT-WARNING** | REPLICATED | A page-commit conflict guard: an external change to the open document while the editor holds text raises the stage warning strip, refuses further saves (the external change stands) until **Overwrite** commits the pending text and clears the strip. |
| **EDITING-MARKDOWN-MODE** | REPLICATED (basic) | Textarea input writes the view + shared corpus; search sees the edit; asserted. |
| **TEMPLATE-STORE** | REPLICATED | `template_get`/`template_validate`/`template_set`/`template_create`/`template_delete`/`template_reset` (aliases `rag.template_*`): a durable `{root}` record, the reference's `invalid-shape`/`missing-zone` verdicts, `zone-targeted` on a targeted delete, reset to the default, fail-disabled boot; two-boot durability asserted. |
| **DOCUMENT-GRAPH** | REPLICATED (derived projection) | `rag_list_nodes` (+ the `documentId` scope) + `rag_get_edges`: head + section nodes, `doc-head`/`next-section`/`crosslink` edges, 80-char previews, the `nodeId` filter; `rag_get_document` carries the document's subtree (nodes + edges) beside its record; derived over the corpus (no second store). |
| **DOCUMENT-GRAPH** — the cascade MARKERS (`provident-graph-view` 1.3.0) | REPLICATED (a class + an attribute, no new element) | The graph view marks the documents the last `impact`/`cascade` member of `corpus-changed` implicates: `graph-node-affected` + `data-impact="link"|"chunk"|"fact"` on the node it already mints, `graph-edge-affected`/`data-impact` on an implicated document's edges (`data-label` untouched), the presentation in the module SHEET. `graph_read.cascades` answers `{open, committed, items, truncated, engineState?}` from the same member. A stale marker CLEARS on the next paint (the member replaces the previous one; an empty item set clears the page). Measured: **105.3 B per marker** and an IDENTICAL painted census (the 120/240 caps cannot move); a hidden page is still not repainted (D-54). Asserted in `verify` (9 rows) and LIVE with the engine (`verify:gnosis` 6 rows: chunk-basis marks with their 150×56 geometry, a fact-basis move + stale clear, an open bundle's name). |
| **EDITING-NODE-OPS** | REPLICATED (body-backed) | `edit_create_node`/`edit_delete_node`/`edit_set_edge`/`edit_merge_node`/`edit_split_node` over the derived graph: sections append/remove/fold/cut, a crosslink edge writes the document link, heads refused (`head-not-removable`/`head-not-mergable`), an absent node a no-op; positional ids stated. |
| **EDITING-BATCH** | REPLICATED | `edit_batch` (alias `rag.batch`): the reference's transaction shape — ordered ops, atomic rollback with `failedIndex`, one journal entry + one `corpus-changed` delta per success; asserted (eight checks). |
| **HISTORY-UNDO** | RETIRED (U7a `2026-12-15`) | The per-document undo/redo stacks lived in the SHELL's `pane-editor` ("Document"), never in the stage (`provident-stage` carries no undo API, stack or control). Retired with that pane; **DECIDED: not to be re-implemented in the stage** — the host menu's `role: "undo"` gives the rendered contenteditable the browser's undo. The journal stays an audit trail, not an undo log (D-2). |
| **SEARCH-RETRIEVAL** — basic match | REPLICATED | Client-side substring over title/body; asserted. |
| **SEARCH-RETRIEVAL** — BM25/filters/audit | REPLICATED | BM25 (title ×3) with `folder:`/`tag:` modifiers and top-K, `mode: flat / graph` with `maxHops` hop expansion over the document links, per-result provenance (`trace`, `citations`), `expand: 'none' / 'parent'` + `maxParentContext` (`parent {documentId,title,snippet,stale}`, snippet falling back to the title) and `blockedBy [{documentId,nodeId,state:'BROKEN'}]` for a dangling hop, the reference's complete `filters` object — `documentPathPrefix`, `tags`, `nodeKind`, `edgeType`, `state` and `target {documentId,nodeId}` (the last three gating the hop walk; `filters malformed` on any bad shape; a filtered-out edge is never in `blockedBy`), the ASSEMBLED GROUNDING SET (`context`/`markdown`/`lineMap` from the ranked matches, `ranked`, `k`, `engine`), the store ADDRESSING shape (`store:<name>`, `stores:'all'` fan-out with a qualified answer — per-item `store`, `storeContexts` census, `qualified:true` — over a two-store registry: the corpus and the gnosis ENGINE, merged default-first with per-item attribution, a failed store skipped per D6, and a result filter leaving the engine half out, with the mutual-exclusion/flat-only/unknown guards), and the retrieval audit log (`get_query_audit_log`, the actual mode, filters and store set recorded) beside the journal. |
| **RETRIEVAL-STREAM** | REPLICATED (degenerate + engine SSE) | `rag_stream` returns the reference's chunks as a value — `[{type:'result', result}, {type:'done'}]`, or `[{type:'error', error}]` for a validation fail-state — over the same `runQuery`; `gnosis_stream` reads the ENGINE's real `/rag/stream` SSE frames through the bridge and answers `{chunks}`. |
| **DOC-NAV-TREE** — doc heads/folders | REPLICATED (dynamic) | Folders come from the corpus (imports/moves get headers), member counts, current marker, Recent list. |
| **SETTINGS-MODAL-THEME** — operator settings, top-K | REPLICATED (pane + section) | The app's **Settings pane** writes the whole `workspace` record — search top-K, default document, editing mode — and applies it (the default opens at boot, the saved mode seeds a fresh open); the foundation's modal also carries the app's `search` section. |
| **SETTINGS** — module controls in the operator surface | REPLICATED (operator lane) | The module declares its section and authors its controls into the pinned fill; the live measurement seats them (`settings-astrographer-shell-search` 194×73, three children — the hint, `settings-topk`, `settings-status`) but an operator change never reaches the module's action (the isolated operator graph resolves only the foundation's handler bodies; `provident.dispatch` answers `unresolved target` for the same node). FR-18 landed (**CH-244**/`377e640`/`D-505`): the host now authors the section frame, the pinned region and its own refusal line, and resolves a contributed bodyless handler against the contributing module's actions — measured here: the line exists, the fill seats, the agent is still closed out, the security controls stay host-only — but the ACTION does not run for a fill contributed at RUNTIME (the install pass runs in the constructor and in `fillPlaceholders`, which a client-half fill does not pass through; the constructor's pass also reads an empty action table). The lane is GREEN end to end (FR-18 + FR-19 + CH-246): the module contributes a BODYLESS handler into the pinned region, the host installs it from the contributing module's actions, an operator act runs the module's action with no dispatch ctx (the action is ctx-safe and paints its own pane status), the store changes, a refusal shows on `settings-status-<module>-<id>` and a success clears it, the module's own pane repaints, the agent stays closed out and the security controls stay host-only. Live: `verify:rich` 35/35. |
| **SETTINGS** — RAG store management | PARKED (expressible, scoped out) | The reference's settings manage its RAG STORE registry (add/remove/select a store). Here the registry is the module's own constant (`STORE_REGISTRY`: the corpus + the gnosis engine) and the pane's `search-store` control ADDRESSES it; making the registry OPERATOR-EDITABLE needs a durable record (a family the module already owns) and a dynamic registration path — expressible, not blocked, and deliberately postponed. It is NOT a host-owned record: only the security controls are. |
| **IMPORT-FS** — dialogs, directory import, save | REPLICATED | `file`/`directory`/`save` dialogues + `import_file`/`import_directory`/`export_markdown_file`; the pickers are operator-driven (manual/live). `rag_export_json`/`rag_import_json` carry the corpus with field/graph fidelity and converge over one round-trip; an import is VALIDATED before it is adopted (a malformed corpus is refused with the standing corpus intact). The MARKDOWN format is pinned too: one `# Title` per document, a fence-aware import (a heading inside a fenced block stays whole), a refused preamble, and the top-level heading rule asserted. |
| **GNOSIS-ENGINE-SURFACE** | REPLICATED (connected + mirrored + CRUD, async) | Declared `services` + `gnosis_status`/`gnosis_query`/`gnosis_stream`/`gnosis_sync` + the eleven `gnosis.{wiki,document}` CRUD tools, each an async tool answering its settled value on the first call; the corpus is mirrored into the engine (incremental, valid doc-head/doc-end graphs) and a query returns a real snippet; `npm run verify:gnosis` **135/135** (132 + the three D-98 rows; the engine is also the registry's second STORE: `stores:'all'` merges it), the sync's STALE-PRECONDITION arm included: a 409 on a sync write is a NAMED outcome (one retry with the engine's fresh revision, `conflicts:[{documentId, engineRevision, heldRevision, outcome}]` beside `skipped`, bounded at 20) instead of the silence D-98 measured. The engine's wire is PINNED upstream (§17 + `tests/wire_shape.rs`) and the consumer follows it: the trace normaliser covers all four variants, and the engine's `{code,message}` error is a REFUSAL (not an empty answer). The query vocabulary is ADOPTED: `mode`/`maxHops`/`expand`/`maxParentContext`/`filters` are forwarded and `results`/`citations`/`trace`/`blockedBy` are surfaced in the module's vocabulary (raw envelope kept), the audit naming the real mode — `verify:gnosis` **135/135**. |
| **MCP-ENDPOINT-CONTRACT** — `provident.*`/`rag.*`/`edit.*`/`gnosis.*` names | REPLICATED (aliases, per owning module) | **109 module tools** (107 distinct BARE tool names — every one of the 109 module-qualified `module:<name>.<tool>` ids is distinct; `editor_set`/`editor_read` are declared by both editors) and **189 `publicTools` leaves** published under the boot namespace as `rag.*`: the reference's **37** app tools each have a counterpart, pinned by name in §2b, and every leaf is owned by the module that answers it (corpus 119, retrieval 7, gnosis 42, template 6) — no leaf is left with a deleted module; dynamic tools answer over BOTH stdio and HTTP. *(As filed this row read "80 reference `rag.*` names … (corpus 56, retrieval 4, gnosis 19, template 6)", a pre-E1b/C5/split census whose own four figures sum to 85; corrected `2026-12-18` against `runtime/modules/*.json`.)* |
| **MCP/UI EQUIVALENCE** | REPLICATED | The UI drives the same main-half tools an agent calls (`ctx.call`): an agent's create/rename/import/delete repaints the UI, and the live battery drives the engine panes' Create/Delete from the UI. |
| **RECORD ENGINE / DISPLAY PERSISTENCE** | REPLICATED | The `session`/`workspace` families + the main-store journal + the durable corpus and template records; the `session.display` map keeps each DOCUMENT's caret/scroll (the runtime tab is one document, so per-tab is per-document) and the editor restores it on reopen — `verify:display` **11/11** (7 as written; P30's `P30-C1..C4` added four). |
| **DURABILITY — the corpus write gate** | REPLICATED (host-side, `astrographer-corpus`) | One awaited durable write (`corpus.json`, revision envelope), the `corpus-loading` readiness gate and the `corpus-busy` exclusivity gate. A `corpus-busy` **mutation is retried once after a bounded backoff (`BUSY_RETRY_MS` = 60 ms)** and still answers `corpus-busy` when the writer is genuinely stuck (D-82, `2026-12-16`), so an agent write that meets the shell's coalesced trailing save lands instead of being lost — a fresh-profile `verify` used to die at check 183 on exactly that gate. `corpus-loading` is never retried; the cascade tools keep the immediate gate. Pinned by `verify:corpus-unit` **D-82-1..3** (a write 1 ms old, two overlapping agents, a stuck door). |
| **DURABILITY — the cascade commit's WRITE SCOPE and the EMPTY batch** | REPLICATED (host-side, `astrographer-corpus`; D-96/D-97, `2026-12-20`) | A commit may only name the **bundle's OWN items**: a foreign document — or one the corpus does not hold — is refused **`cascade-foreign-document` by name at its index**, before any pre-image or any apply, so every applied document has a pre-image and `cascade_rollback`'s `restored` count is true (before D-96 an unfiltered apply wrote a document the pre-image loop had skipped, and the rollback answered `rolled-back`/`restored:0` without restoring it). An **empty batch** — and a list of non-writes (`[null]`) — is refused **`cascade-empty`** naming the bundle, with no pre-image, no journal entry and no revision bump: the engine guide §9's "nothing was asked is not a successful write", which both halves used to violate (D-97: `committed:0`, a revision bump and a `cascade-committed` journal row). The pane's **Commit control sends one body-less write per pending bundle item** (`cascade.items` → `{documentId}`), never the hard-coded `writes: []` it shipped with, so the press is a real transaction over the bundle's documents — every item pre-imaged, ONE journal entry naming the item count, ONE revision bump — while it deliberately invents no content (the pane holds the item DOCUMENTS, not pending text; a synthesized body would be a stale-write hazard). A **truncated** bundle view or a bundle with no writable item is refused **in the pane** (painted on `corpus-history-status` as `commit refused (cs-N): <why>`), never committed short. Pinned by `verify:corpus-unit` **D-96-1..5 / D-97-1..5** (envelope) and by `verify`'s pane-press rows (assembled). |
| **SECURITY / AUTHORITY / IDEMPOTENCY** | FOUNDATION / HOST-ONLY | The foundation's gate/authority stand, and the security controls (token, exclusion, grants, journal cap) are HOST-ONLY by ruling (`FR-11` §4) — a module may not declare a control that writes them. A module's own SETTINGS section is expressible and used (`D-408`/`C-21`; D-11 resolved for that half). |
| **SECURITY — the HTTP credential (`0.2.0`)** | ADOPTED as documented (`verify:auth` **20/20** — 14 when this row was written; P30's guest tier added six) | 0.2.0 gates an HTTP connection by its credential: a **tokenless profile** authorizes every request as **`guest`** — `provident.*` is exactly `{get_rendered_html, list_targets, get_node_state}`, no resources — and a profile that carries the **shared token** answers **401** to a tokenless request and **`ADMIN_ROLES`** (22 `provident.*` tools) to the one that presents it (`Authorization: Bearer …`, or the `mcp-token` header); stdio is admin unconditionally, so only the three HTTP batteries needed the credential. The token is written **where the profile is created** (`ensureProfileGrant(file, grant, token)` → `{token, enabled:[…]}`, never rewritten; `perRunToken()` = `randomBytes(32).toString('base64url')` in this process's env only; `authHeaders()` on every HTTP transport) because 0.2.0 imports `provident-security.json` exactly ONCE (a retired carrier now minted into `provident-operator-settings.json`) — a standing profile keeps `token: null` and is therefore a guest. **Measured pair:** guest 3 → bearer 22 `provident.*`, the guest set a subset; a WRONG bearer is 401 too. **Parked** (FR-24 §"Parked on 0.2.0"): our **108 `module:*` tools stay published to a guest** (FR-24 C1 — the release supplies `capabilities.auth`, declares no default), operator identity, per-agent tokens (unmintable unattended, in-memory), and the token 0.2.0 paints into the admin panel's DOM. |
| **SECURITY — agent credentials (`0.2.1`, FR-24 ANSWERED)** | ADOPTED as documented (`verify:release` **44/44** — 41 when this row was written; P30's `P30-B1..B3` added three) | 0.2.1 turns the single shared token into an **agent-credential channel**: `issueAgentToken(label, {groups, expiresInDays})` mints a per-agent token whose **tool-group scope filters the published SET** (`allowedToolNames(scope)` — an out-of-scope name is ABSENT from `tools/list`, never present-and-refusing), persisted as a **sha256 digest** in `<profile>/auth/agents.json` (`0600`, `{id,hash,roles,groups?,subject,createdAt,expiresAt?,origin}`), so an issued token **survives a restart** and a revoke is durable; `PROVIDENT_AGENT_TOKEN` + `_ROLES` + `_GROUPS` + `_LABEL` **seed** a scoped credential at boot (unattended — no renderer, no session), and unsetting the token prunes the env rows; every `agent.issue`/`agent.revoke`/`agent.seed`/`agent.prune`/`provider.secret.*` appends a row to **`<profile>/auth/audit.jsonl`** (`0600`); the admin panel **copies the issued bearer once and paints only the outcome** (`#auth-admin-token-out` holds the sentence, no node ever holds the token); a presented-but-unknown or absent credential answers **401 naming `unknown bearer` / `missing bearer`**, and the `Bearer` scheme is matched case-insensitively. **The granularity is the GROUP** (six ids) — `data`-but-not-`code` is expressible, a per-tool allow-list is not. Our app uses the shared token for its batteries (unchanged) and the **scoped + seeded** credentials for this battery's rows. |
| **DURABILITY — the storage door (`0.2.1`, FR-22 ANSWERED)** | ADOPTED as documented (no consumer change) | `ctx.storage(root).write` is now **temp + fsync + rename inside the jail** (a crash leaves the old record or the new one, never a truncated live one; the temp is a random sibling and is removed on any failure), and a refusal is documented as a **RESOLVED VALUE** (`{status:'answered',bytes}` / `{status:'refused',reason,message}`, the 1 MiB `storage-body-refused` bound named) with the **absent main-half family write** stated beside its `ctx.storage`/client-half alternative. `commitDurable`'s existing `status === 'answered'` check matches the new answer exactly — measured: a 1.1 MB body is refused as a value, the live `corpus.json` stays byte-identical, the in-memory document is restored, and `rag_health.lastWrite` names the host reason. |
| **RENDER — the seams (`0.2.1`, FR-23 ANSWERED / §1 partial in practice)** | ADOPTED (`verify:release` rows + `PaneSpec.list`) | (a) a **DECLARED** stage page's apply now emits its `stage-rendered` descriptor in both spellings (`stage` and `stage:<page>`, owner-checked) — 2 events on one open, 0 under 0.1.x; our stage's subscription settles on it, **but the 150 ms bounded re-settle stays**: with it removed, `verify`'s W1/W2 read a blank surface after the surface toggle, so the descriptor covers the composition re-mint and not the toggle's own after-turn. (b) `provident.dispatch` resolves an in-tree id (6/6 measured) and an unresolvable one still answers the same named `unresolved target` tool error — the release documents the **retry obligation** (shape 3), which is what our `dispatchRow` already implements, so the retry stays. (c) `render.mount` accepts an **authored descendant of the module's own pane body** (`Runtime.containsNode`), so a pane can author a group inside its declared body (`PaneSpec.list`) and mount into it: the settings status row now lands in `#settings-pane-status-group` inside `#settings-list`, and the D-69 single-mountable-parent workaround is **gone**. A refusal is a value, so a refused mount is logged by name. |
| **THEME TOKENS / APP CSS** | REPLICATED | `capabilities.styles` composes the app's own stylesheet (`.astro-row`, `.astro-folder`, …) over the foundation's tokens; the composed sheet is asserted. |

## 2a. The query answer's field surfaces (`rag.query`) — the UI↔MCP equivalence pin

`scripts/verify.mjs` asserts that EVERY field `rag_query` answers appears in this table — either with a UI surface or with
an explicit NON-UI ruling (`every query field is surfaced or ruled non-UI`, `every non-UI ruling is documented`). A field
added without one fails the suite, which is the drift this project exists to catch.

| field | surface / ruling |
| --- | --- |
| `query` | the pane's count row (`<n> results for "<query>"`) |
| `total` | the same count row (`<n> of <m> results`) |
| `results` | the pane's row list (`search-slot-<i>`) and the search page's rows |
| `mode` | the pane's `Mode: flat / graph` label (the `search-mode` control) |
| `trace` | a graph answer's hop rows (`search-trace-<i>`: `from → to · hop n`) |
| `blockedBy` | the pane's blocked rows (`search-blocked-<i>`) |
| `store` | `Stores: <name>` on the pane (the addressing the query asked) |
| `storeContexts` | the pane's per-store rows (`search-store-<i>`: `<name> · n results`) |
| `qualified` | the per-row store attribution a qualified answer's rows carry |
| `context` | the search page's citation rows (`stage-search-context-<i>`) |
| `lineMap` | the same citations' line spans (`… · lines a-b`) |
| `citations` | the search page's citation rows (one per context node) |
| `markdown` | the search page's `<pre id="stage-search-markdown">` |
| `ranked` | NON-UI — the scoring detail behind `results`; the rows are shown, the scores are not |
| `k` | NON-UI — the effective cap; the count row already says how many were shown |
| `engine` | NON-UI — `'local'` today; the pane's `Stores:` label names the addressing instead |
| `folder` | NON-UI — the query's folder echo; each row carries its own folder |
| `tags` | NON-UI — the query's tag echo; each row carries its own tags |
| `stores` | NON-UI — the answer's store-name set; the pane shows the addressing it ASKED for |
| `expand` | NON-UI — the pane's request is fixed (always `parent`), so the echoed value is not displayed |

The same pin runs over the other multi-field answers the UI drives:

| field | answer / ruling |
| --- | --- |
| `document` | `rag_get_document` — the stage (title, summary, body, the read view) |
| `nodes` | `rag_get_document` — NON-UI: the derived SECTION nodes; the stage renders the document's body itself |
| `edges` | `rag_get_document` — NON-UI: the derived edges; the crosslinks pane shows the document's LINKS, from which they derive |
| `entries` | `rag_journal` — the History pane's rows (`journal-slot-<i>`) |
| `status` | `gnosis_status` — the Gnosis Status pane's line (`gnosis-status-line`) |
| `engine` | `gnosis_status` — the same pane (READY / version / subsystems) |

And the aggregate/read answers (each QUANTITY a pane paints is surfaced by the pane that reads it — the aggregate is
agent-facing, so a field is SURFACED when the same quantity is on screen from its own read):

| field | answer / ruling |
| --- | --- |
| `documents` | `rag_stats`/`rag_health` — the tree's document rows and the counts the panes paint |
| `folders` | `rag_stats`/`rag_health`/`rag_folders` — the tree's folder headers and member counts |
| `journalEntries` | `rag_stats`/`rag_health` — the History pane's rows (`journal-slot-<i>`) |
| `links` | `rag_stats` — the crosslinks pane's rows |
| `tags` | `rag_stats` — the rows' tags; (the query's `tags` ECHO is ruled NON-UI above — a different field, same name) |
| `addresses` | `rag_health` — NON-UI: the declared storage/address census is a manifest fact with no pane |
| `families` | `rag_health` — NON-UI: the declared family census, same |
| `corpusState` | `rag_health` — the History pane's status row (`corpus-history-status`): `ready` is silence, `in-memory` and `loading` are named there, so a corpus that cannot persist is never silent to the operator (Slice 0 — `SPEC-impact-cascade` §1.3 F3) |
| `revision` | `rag_health` — the History pane's status row (`corpus-history-status`) names it (`… · rev 7`) beside `corpusState`, so an operator can see that the corpus they are reading is the one that was written, and a stale bundle is legible rather than mysterious |
| `epoch` | `rag_health` — NON-UI: the activation token that pairs a revision with a process lifetime; it exists so a durable bundle is not trusted across a relaunch |
| `lastWrite` | `rag_health` — NON-UI: the durability receipt (`{ok, revision, at}` or `{ok:false, reason, hostReason, at}`) is a diagnostic for the agent; its operator-visible consequence is the refusal a mutation answers |
| `tombstoned` | `gnosis_sync` — NON-UI: the retained ledger rows sent to the engine as `Content` nodes with `value:''` (citation targets that still resolve); no pane shows chunk identity |
| `skipped` | `gnosis_sync` — NON-UI: the `links[]` entries no `Link` edge was emitted for, each with `reason` (`broken-link-skipped` / `target-not-mirrored`); the crosslinks pane paints the CORPUS graph, so the engine's skip list is the agent's answer |
| `sent` | `gnosis_sync` — NON-UI: how many documents the pass actually WROTE (`0` for an unchanged corpus); an agent diagnostic, not a display field |
| `engineState` | `rag_impact` — SURFACED by `corpus-impact-title` (`Impact of <doc> (n) · engine unavailable`): a cascade computed while the engine was down is legible to the operator, not only to the agent |
| `engineReason` | `rag_impact` — NON-UI: the agent's diagnostic for WHY (`engine-unavailable` / `no-reply` / `not-mirrored`); the operator-visible consequence is the title's warning |
| `cache` | `rag_impact` — NON-UI: a performance receipt (`hit`/`miss`); nothing on screen changes with it |
| `watermark` | `rag_impact` — NON-UI: the engine epoch the cache is keyed by; a diagnostic |
| `bases` | `rag_impact` item — SURFACED by `corpus-impact-slot-<i>` `data-bases` (emitted only when the union says more than the single `basis` word can) |
| `unstable` | `rag_impact` item — SURFACED by `corpus-impact-slot-<i>` `data-unstable="1"` + ` · positional` in the row text (the C1a re-check warning) |
| `basis` (`chunk`/`fact`) | `rag_impact` item — SURFACED by `corpus-impact-slot-<i>` `data-basis="chunk"|"fact"`: a row implicated by the ENGINE (a neighbouring chunk, or a fact grounded in / homed at the asked one) says so, because its evidence is not in the corpus's own link graph. `link` emits no `data-basis` (the pane's ordinary rows are the links) |
| `chunkBasis` | `rag_impact` counts — NON-UI: how many items the chunk basis touched (a merged item's one reason word can hide it) |
| `crosslinkedBy`/`crosslinksTo`/`siblingSection`/`parentSection` | `rag_impact` counts — NON-UI: per-reason item counts; the reason is already on each row |
| `factHome`/`factCitation` | `rag_impact` counts — NON-UI: the two fact-basis reason counts (E1b). A merged item's one reason word can hide that a fact also implicated it — `bases` names the union on the item, the counts name the answer |
| `facts` (impact item) | `rag_impact` item — NON-UI: the matched fact rows behind the item (`[{factKey, nodeId, home, citesChunk, value?}]`), so a `fact-citation`/`fact-home` reason is auditable in ONE read rather than a second `gnosis_fact_get` per row. Present only on an item a fact reached |
| `facts` (bundle item) | `cascade_create` item — NON-UI: the fact KEYS behind a fact-derived item, an OPTIONAL ninth member (absent on every other item) for the same reason the eight fixed members exist: a durable review artifact's item must defend itself. `externalPending` is untouched by it — a fact's home document is a corpus document a commit lands |
| `home`/`citesChunk` (a fact row) | the reply's fact rows (`chunk-impact-reply`) — NON-UI: `home` = the fact's home node IS the asked chunk (its text changed), `citesChunk` = a citation names it exactly (its grounding changed). The reason word the consumer derives from them is on the impact item; no pane renders a fact row |
| `chunks` | `rag_get_document`/`rag_list_documents` document record — NON-UI: the per-document chunk ledger `[{chunkId, headingPath, hash, start, end}]`, with a retained `hash:''` row for a vanished section. No pane shows a chunk identity (the stage renders the body, the tree a title per document); it exists so a fact can cite `(documentId, chunkId)` across a replace-only wire and so an orphaned citation is detectable (SPEC-impact-cascade §3, scheme D). Not caught by `pinFields` because it is nested inside `document`/`documents`, not a top-level answer key |
| `renamed` | `edit_set_content` (and the other body writes) — NON-UI: the ledger's verdict on a body write. A rename names the chunk whose path moved while its id stood, so a citing fact can be re-pointed deliberately; nothing on screen shows chunk identity |
| `vanished` | `edit_set_content` (and the other body writes) — NON-UI: the chunks whose ledger entry is now retained with `hash:''`; the operator sees the body change, the agent sees the citation risk |
| `status` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the answer's own outcome word; no pane calls these reads, so a refusal is the agent's to read |
| `items` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the engine's node/edge page; the graph view paints the CORPUS graph from its own feed, so C1's chunks are verified by READING this answer, never by a pane |
| `total` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the page's full set size (`graph_read.counts` names its own feed, not this one) |
| `cascades` | `graph_read` — NON-UI as a MEMBER, SURFACED as a PICTURE: `{open, committed, items, truncated, engineState?}` names the bundle state and the marked rows, and the same feed member paints `graph-node-affected`/`data-impact` on the graph's own nodes (C5 — the marks ARE its UI; a pane listing the rows would be the per-item block the review refused, `SPEC-impact-cascade` §5). Not caught by `pinFields` (the pin's `graph_*` set predates it), so the row here is the record |
| `page` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the page index a walk asked for and the engine echoed; paging is an agent concern |
| `pageSize` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the page bound (≤100, the engine's rule); nothing on screen selects it |
| `cursor` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the engine's resume token; the walk lives in the agent |
| `watermark` | `gnosis_nodes`/`gnosis_edges` — NON-UI: the change-seq the page was composed at (C3's cache keys on it; a cache is not a pane) |
| `documentId` | `gnosis_nodes` item — NON-UI: the engine's node row; nothing renders a chunk row |
| `nodeId` | `gnosis_nodes` item — NON-UI: the engine's chunk/node key (C1 makes it the corpus-minted `chunkId`); a pane would name a document, never a chunk |
| `kind` | `gnosis_nodes` item — NON-UI: `Content`/`Fact`/`Reference`/`Community` |
| `factKey` | `gnosis_nodes` item — NON-UI: the fact's key when the row is a `Fact`; ER-01 landed on `origin/main` (`ab10d6a`) and E1a consumes it, so a fact row now has its own read (`gnosis_fact_list`/`gnosis_fact_get`) |
| `target` | `gnosis_nodes` item / `gnosis_edges` pair — NON-UI: the reference target and the edge's `[doc,node]` ends |
| `updatedAt` | `gnosis_fact_list`/`gnosis_fact_get`/`gnosis_fact_create`/`gnosis_fact_update`/`gnosis_fact_delete` item — NON-UI: the engine's write stamp for the fact (non-decreasing across an update, ER-02's register rule); nothing renders a fact row |
| `authorship` | `gnosis_fact_list`/`gnosis_fact_get`/`gnosis_fact_create`/`gnosis_fact_update`/`gnosis_fact_delete` item — NON-UI: the `{source, authority}` record, read-only and OMITTED when absent; a create/update forwards a named record verbatim (an omitted one records `{Agent, Agent}`) because the engine REQUIRES it on the write, and no pane shows who authored a fact. A DELETE carries no authorship at all (the engine's `DeleteFactArgs` is `{caller, wikiId, precondition?}`, so the retired view shows the record the fact last carried) |
| `citations` | `gnosis_fact_list`/`gnosis_fact_get`/`gnosis_fact_create`/`gnosis_fact_update`/`gnosis_fact_delete` item — NON-UI: the fact's grounding set as `[{documentId, nodeId}]` (the reverse filters' own vocabulary; REQUIRED on the create, and REPLACED verbatim by an update — a re-point is an overwrite, never an append); the search page's `citations` row is a different field of a different answer |
| `status` `'created'` | `gnosis_fact_create` — NON-UI: the write's own outcome word (this module's write convention beside the reads' `answered`); no pane shows a fact, and the four engine panes read documents/wikis only |
| `status` `'updated'` / `'deleted'` | `gnosis_fact_update` / `gnosis_fact_delete` — NON-UI: the lifecycle's outcome words, the same convention (`value` holds the updated FactView, or the RETIRED one on a delete); nothing renders them |
| `commitToken` | `gnosis_fact_create`/`gnosis_fact_update`/`gnosis_fact_delete` answer — NON-UI: the decimal `:Change` row seq the write committed (the engine's `payload.commitToken`), which is the `precondition` the next update/delete presents (ER-02's C4 — a mismatch is 409 `conflict` and writes nothing). An agent-only concern; absent if a response carried none |
| `value` (a fact) | `gnosis_fact_create` / `gnosis_fact_update` / `gnosis_fact_delete` / the fact item — NON-UI: a fact IS its value and it is ALWAYS present (unlike a node's chunk text, whose omission keeps a 100-row page under the 1 MB service bound); an update REPLACES it, and nothing renders it |
| `nodeId` (the fact's HOME node) | `gnosis_fact_create` answer — NON-UI: FORWARDED now (ER-02 W1's `nodeId`), so the answer names the CHUNK a caller homed the fact in and `fact-home` can fire; the argument must resolve INSIDE `documentId` and an omitted one keeps the engine's derived `fact-<factKey>` |
| `value` | `gnosis_nodes` item — NON-UI: chunk text, OMITTED by default (`includeValue`), so it is not a display field at all |
| `source` | `gnosis_edges` item — NON-UI: the edge's `[doc,node]` origin |
| `state` | `gnosis_edges` item — NON-UI: the edge's engine state (`null`, or `Fresh`/`Stale` for an embed) |
| `crossWiki` | `gnosis_edges` item — NON-UI: whether the edge crosses wikis (read-only for this consumer) |
| `relationType` | `gnosis_edges` item — NON-UI: the declared relation token when the edge kind is `Relation` |
| `rag_impact` | the cross-links pane: `corpus-impact-title` + `corpus-impact-slot-<0..11>` (`data-doc`, `data-reason`) appended AFTER the link rows; a row press is the existing `document-pick` |
| `cascade_*` | the history pane: `corpus-cascade-state` (state + item count), `corpus-cascade-slot-<0..11>`, and the `corpus-cascade-commit`/`corpus-cascade-rollback` controls (`app.call`, declared in `requests`) |
| `cascades` (family) | NON-UI: the bundle table is the module's own durable record; an agent's write answers `read-only` |
| `rag_impact.counts`/`.path`/`.truncated`/`.directions` | NON-UI: the pane paints reason + title per row; the counts, the chain and the direction set are the agent's answer |

### 2a(ix). `0.5.0`'s AUTHENTICATED SERVICE HANDLE (`FR-FOUNDATION-01`, `2026-12-23`) — nine additions, EVERY ONE **available-and-unconsumed**

`provident-electron@0.5.0` adds a way to tell a service *who the caller is*. §2a's rule applies to each addition, and the
uniform ruling here is **available-and-unconsumed**: the mode is verified by a **BRIDGE** (`docs/guides/services.md` §8 at
`:128`; the operative sentence at `:130-132` — *"the host signs a short-lived Ed25519 capability per service request from the
live invocation, and the bridge verifies it"*), this app's gnosis service is the **DIRECT SPAWN** authenticated by the
deployment's `capture` member (`0.4.2`, `D-116` — still open), and a grep of `app/modules/` for `host-capability`,
`ServiceRequestOptions` and `invocation` answers **zero** while every `ctx.service('gnosis').request(…)` call in the module
passes ONE object — **NINE such sites in `astrographer-gnosis` (`:235`, `:285`, `:343`, `:987`, `:1054`, `:1446`, `:2550`, `:2582`, `:2606`) plus one in `astrographer-retrieval` (`:419`)**. ⟨**CENSUS CORRECTED `2026-12-23` (`R-8`)**: this read *"(`:235`, `:285`, `:343`, `:987`, `:1446`, `:2606`)"* — six of the nine gnosis sites, missing `:1054`, `:2550` and `:2582`, and it ignored the retrieval module's site entirely. The substance is unchanged: **all ten sites pass exactly one object**, so no `ServiceRequestOptions` can ride any of them and §2a(ix)'s uniform ruling holds. Verified by `grep -n 'request('` over the two modules' `index.ts`.⟩ **Nothing below is a surface this app authors; the rows
exist so a later pass cannot add one without a ruling.**

| field / word | surface / ruling |
| --- | --- |
| `auth:'host-capability'` (manifest `services[]`) | **AVAILABLE-AND-UNCONSUMED** — a closed mode on a service DECLARATION (`services.md` §8 `:134-141`; the module author's `modules.md` §5 `:643-647`). `auth` and `capture` beside the mode are REFUSED (no precedence), and `policyDigest`/`allowedModules` in the manifest are refused — **the manifest REQUESTS, the operator APPROVES** (`:165-169`). No declaration in this app names it |
| `capability:{audience, scope, keyIdRef}` (the closed request) | **AVAILABLE-AND-UNCONSUMED** — exactly three members; the allowlist and the digest are NOT the manifest's. `keyIdRef` is the stable ring id the digest covers, so rotating kids inside it needs no re-approval (`:172-175`) |
| `capabilityPolicies` (`<userData>/provident-services.json`, additively beside `services`) + `_control` | **AVAILABLE-AND-UNCONSUMED, and NON-UI for this app** — the OPERATOR's act, one snapshot PER SERVICE (`audience`, `scope`, `keyIdRef`, `allowedModules`, `policyDigest`, `approvedAt`, `approvedBy`; `_control` carries `controlPublicKeys[]`/`controlEndpoint`/`bridgePublicKeys[]`). The digest is **host-computed** over the canonical policy (allowlist sorted-unique); a miss is `approval-required` with a named reason (`policy-missing`, `policy-digest`, `module-not-allowed`, `policy-mismatch`, `control-key`, `control-endpoint`); the allowlist is bounded at **64** names matching `^[a-z][a-z0-9-]{0,63}$` (`:165-171`). This app's `scripts/lib.mjs` writes the SERVICE entry today and no capability entry |
| the Ed25519 **per-call capability** + `Authorization` / `X-Provident-Module` / `X-Provident-Correlation` | **AVAILABLE-AND-UNCONSUMED** — signed from the LIVE invocation handle; `X-Provident-Correlation` is audit-only; a request with **no live handle** is refused by the host BEFORE signing (`service-invocation-required`), and the bridge's own `401` is an ordinary ANSWER (`code:401`) (`:187-189`; `modules.md` §5 `:657-661`). No header of this app's carries one |
| the service-scoped **runtime + control channel** (fd3/fd4 or the external mutually authenticated loopback socket) | **AVAILABLE-AND-UNCONSUMED** — one process, one control connection, one in-memory key ring per service, every consuming module reference-counted (the first release leaves it up, the last stops the process, closes the control connection and drops the ring); the spawned bridge reads JSON-line frames on **fd3** and writes acks on **fd4** (stdout/stderr stay log-only pipes), the external arm uses the operator-provisioned `bridgePublicKeys[]` identity, the handshake is `controlHello{connNonce}` → `controlAuth` (signed, nonce-bound) → the full policy/key/revocation snapshot acked in `seq` order, and a restart is new pipes + new nonce + new `controlAuth` + a fresh snapshot (`:176-186`). Nothing in this app opens one |
| `handler(args, invocation)` | **AVAILABLE-AND-UNCONSUMED** — the invocation is an ADDITIVE second argument (`modules.md` §5 `:646-655`); it is opaque, single-use, module-bound and discarded at the handler's settle (*"never retain, serialize or replay it"*, `:659-660`). No handler in this app declares it |
| `ServiceRequestOptions` (`{ invocation }`) | **AVAILABLE-AND-UNCONSUMED** — the request's options record carrying the one handle a call may use; every request site in this app passes one argument |
| `CapabilityPolicyRequest` (**37 names**) | **AVAILABLE-AND-UNCONSUMED** — the published type contract for the closed request (the package `README`'s `0.5.0` section). Nothing in this app imports it |
| the `capability` **status/panel members** | **AVAILABLE-AND-UNCONSUMED, and NON-UI for this app** — the isolated "Auth settings…" panel's per-service capability section (audience, scope, ring id, the comma-separated module allowlist, **Approve capability**, **Provision control key**; it shows the host digest, the control key ids/states and the live ring kids). **Both writes are admin-gated in main and there is NO MCP tool for them** (`:190-193`) — the same `0.4.1` shape §2a(vi)/`D-105` ruled renderer-only, so a module still reads only `ctx.service(n).state()` and the four `service-*` events (`modules.md` §5 `:660-661`
⟨**CITATION CORRECTED `2026-12-23` (`R-9`)**: `modules.md:660-661` names only `state()` and the operator's `status()`; the four events are `modules.md` §5 **`:639-640`** (*"`ctx.service(name).state()` and hears `service-ready`/`service-exited`/`service-stopped`/`service-refused` on its own event bus"*) and `services.md` §5 **`:109-110`**, which names each event's payload. **The claim is unchanged — the four events exist and are re-emitted as `gnosis-service-state` — only the pointer was wrong**⟩) |

**The consumer's answer is a UNIT, not a row set.** The architect decided (`2026-12-23`) that this app will build a
**production bridge** on this model — declaring the mode between the host and the engine and retiring the direct spawn's
credential path, so FR-27's `capture` arm becomes vestigial. That unit is **`READY TO DESIGN (contract published)` — its rotation half `BLOCKED ON D-132`**
⟨**RE-READ `2026-12-24`**: the rotation half is now **`FIXED UPSTREAM (0.6.0, FR-31) — acceptance B1–B3 OURS`**; the unit stays
`READY TO DESIGN` (nothing is implemented), and **nothing in this section is consumed** — measured: `services.status()` carries **no**
row with a `capability` record, the panel authors **no** `auth-admin-cap-rotate-*`, and `rotate-capability-key` answers
`{"status":"refused","reason":"capability-control-unavailable","message":"runtime-unavailable"}` on the assembled `0.6.0` app
(`app/scripts/verify-acceptance-060.mjs`; FR-31 §8.7).⟩
(⟨**ANNOTATED `2026-12-23`**: this sentence read *"blocked on its spec (`docs/next-steps.md`'s ACTIVE row)"*; the spec exists and FR-30 is
**ADDRESSED** in `0.5.1`, so the queue row is now `READY TO DESIGN` with the rotation half still blocked — kept as filed⟩ `docs/next-steps.md`): until it lands, **nothing in this section is consumed**, `D-116` stays OPEN, and this app's service surface is
exactly §2a(iv)/§2a(vii)'s.

**⟨`2026-12-23` — `0.5.1`: the CONTRACT behind every row above is now PUBLISHED, and not one row's CONSUMPTION ruling moves.⟩**
`provident-electron@0.5.1` is a **documentation-only patch** (*"It adds no wire format: every rule below is the shipped one"*) whose
new page is **`node_modules/provident-electron/docs/guides/capability-bridge.md`** (352 lines, the fifth page under `docs/guides/`,
already covered by `files[]`'s `docs/guides` entry). **It is now a citation co-equal with `services.md`/`modules.md` for this section** —
before it, the encoding, the frame grammar and the key channel were **bundle-only**, which is what FR-30 filed. The rows split as
follows; **every row stays `available-and-unconsumed`** (a grep of `app/modules/` for `host-capability`/`ServiceRequestOptions`/
`invocation` still answers **zero**, and all ten `request(` sites still pass one object):

| row above | documented in `capability-bridge.md`? | consumption |
| --- | --- | --- |
| `auth:'host-capability'` + the `capture`/`auth` refusal | **YES** — `:347-352`, *"supported"*, with `capture` and the operator's vault `auth` **mutually exclusive** (*"admission refuses the conflict; there is no precedence"*) | unconsumed; **`D-116` is now DOCUMENTED INTENDED BEHAVIOUR, not a defect** — the trap is real and the release says so |
| `capability:{audience, scope, keyIdRef}` (closed request) | **YES** — the claims it selects `:42-62`; `keyIdRef` **is not a token claim**, it is the ring id `:295-300` | unconsumed |
| `capabilityPolicies` + `_control` (the operator's file) | **YES** — the control keys and how they reach each arm `:282-293`; the `policyUpdate` fields the digest covers `:248-254`; the digest/allowlist rules stay in `services.md:165-171` | unconsumed **and still NON-UI here**: the capability write surface is `approve` / `provision-control-key` only (`main.mjs:57104`/`:57122`, else `:57140`), no MCP tool |
| the Ed25519 per-call capability + the three headers | **YES** — encoding and bounds `:16`, `:20-77`; the strict order and what a verifier must require `:79-106`; the answer shape `401` `:336-337` | unconsumed; no header of this app's carries one |
| the service-scoped runtime + control channel | **YES for the grammar** — transports and the 65 536-byte bound `:188-194`, handshake `:196-241`, five ops `:248-254`, ack/resync `:245-262`, failure vocabulary `:266-278` | unconsumed; **the ROTATION TRIGGER is neither published nor implemented** (`D-132`) — `overlapKey`/`retireKey` are unreachable, revocation is reachable (the handle's `revoke` `:40760`; `:56704` is the session-change hook that revokes an ended session's subject) |
| `handler(args, invocation)` / `ServiceRequestOptions` | unchanged — `modules.md` §5 `:646-660` (no new page restates it) | unconsumed; no handler declares it |
| `CapabilityPolicyRequest` (37 names) | unchanged — the package README's `0.5.0` section only | unconsumed; nothing imports it |
| the `capability` status/panel members | **partly** — the guide names the operator's side (`services.md:190-193`) and the control-key provisioning; the **ring-kid** provisioning is in neither the guide nor the IPC | unconsumed, still NON-UI for a module (renderer-only, admin-gated, no MCP tool — §2a(vi)/`D-105`) |

**The unexercised residue is a SHORT list, and it is exactly what a bridge unit would have to run:** the nine additions above are
**declarable and documented**, and **no row of this app's exercises one** — this section's ruling is unchanged. The bridge unit is
**`READY TO DESIGN (contract published)`** with its **rotation half blocked on `D-132`** (`docs/next-steps.md`, the ACTIVE row)
⟨**UNBLOCKED `2026-12-24`**: `D-132` is **FIXED UPSTREAM in `0.6.0`** (FR-31, branch (a) — see §2a(x)); the rotation half is drivable, its
rows B1–B3 are unrun⟩.

### 2a(x). `0.6.0`'s FOUR ADDITIONS (`2026-12-24`, read from the tarball — the deployed release stays `0.5.1`) — every one **available**

`provident-electron@0.6.0` adds a stream transport and three module-facing surfaces. §2a's rule applies to each: what this app **sees**,
and whether it **consumes** it. **None of the four is authored or consumed here**; the rows exist so a later pass cannot add one without a
ruling, exactly as §2a(ix)'s do.

| surface | ruling | where it is published (and shipped) |
| --- | --- | --- |
| **the authored DOM event view** — a frozen `{type, key, code, isComposing, modifiers, preventDefault()}` appended as the handler's **last** argument, value still `args[0]` | **AVAILABLE-AND-UNCONSUMED** — **the single most consequential addition in the release for this app**, because it is the missing seam `FR-29`/`D-126` filed and the reason the live-markdown arm's two rules were parked. No authored def in `app/modules/` reads `args[args.length-1]` today; the editor's raw listener (`provident-editor-markdown/index.ts:826-851`) is still the mechanism | `modules.md:667-670`; `renderer.js:8648-8667` (`domEventView`), value-first/view-last `:8942-8944`, a throwing body contained `:8945-8947` |
| **Rotate capability key** — the operator's third capability write, which provisions a ring kid, overlaps the old, and lets the host schedule the retire | **AVAILABLE, AND NON-UI FOR THIS APP** — the panel's act, **admin-gated in main, with no MCP tool** (the same `0.4.1` shape §2a(vi)/`D-105` ruled renderer-only), so no module — and therefore nothing in this app — can drive it. It unblocks the **bridge's** rotation half, which is a unit, not a row | `services.md:195-197`; `renderer.js:22472` (member) / `:22323` (the write); `main.mjs:57625-57627` (gate), `:57650-57654` (dispatch), `:41328-41357` (`rotateRuntime`), `:40285-40286` (`ring.issue` mints the newest active kid); `types.d.ts:857` |
| **`service-status`** — the operator's full bounded row (*state*, endpoint, pid/exit, digest, approval, the token-redacted log ring) on a module's own bus, on every transition and once at activation | **AVAILABLE-AND-UNCONSUMED** — an authored settings row could now paint pid/digest/logs **without the preload**, which is `FR-26`'s STATE ask (`D-105`'s park). This app still reads `ctx.service(name).state()` and the four `service-*` events and nothing more; **no authored row subscribes to `service-status` today** | `services.md:109-113` (`D-627`); emitted at `main.mjs:41483` |
| **`GET /mcp/stream` (authenticated SSE) + the `provident.stream` tool** — `status`/`subscribe`/`unsubscribe` over `module:<module>.<event>`, hints pushed as `notifications/provident/event` | **AVAILABLE-AND-UNCONSUMED, and not a surface this app's own MCP tool set gains** — the host's stream is a **hint** transport (*"Cursor polling remains the authoritative delivery path"*), bounded at **8** subscriptions / **256** pending hints / **512 KiB** queued / **64 KiB** payload, **8** live streams (`429`/`stream-capacity`), `: keepalive` every 15 s, and `stream-unavailable` + `use:"poll"` wherever push cannot land — the same *"no silent downgrade"* shape §2a(i)/(iv) ruled for refusals. **This app's parity pin (§2b) is unchanged**: `provident.stream` is the host's tool, not one of this app's aliases, and no client of ours subscribes | `docs/guides/mcp-streams.md` (new page, **122 lines**: discovery `:10-34`, channels `:36-51`, HTTP `:53-86`, stdio `:88-92`, bounds `:94-100`, refusals `:102-116`, parity `:118-122`); `main.mjs:35360` (`provident.stream` in `ALL_TOOLS`), `:33966` (its `read` group), `:35867-35868` (registration) |

**The consumer's answer stays a UNIT.** Two of the four rows (the event view, the rotation trigger) are the **inputs** that unit needed:
the live-markdown arm's two authored rules and the bridge's rotation half are now writable — **owed work, not blocked work**. **The other
two move no consumption ruling at all.** `docs/next-steps.md` carries the adoption row; `D-126` and `D-132` are **FIXED UPSTREAM** and their
acceptance rows (**FR-29** A1/A2/A4/A5, **FR-31** B1–B3) are **ours and unrun**.

### 2a(xi). `0.7.0`'s ASTRAL–FIRMAMENT PARITY SET (`2026-12-24`, **the deployed release**) — ten surface groups, every one **available**, and ONE row this app DOES consume that the release has broken (`D-136`)

`provident-electron@0.7.0` publishes the parity census as **contracts plus the subsystem stages behind them** (`docs/guides/astral-parity.md`, the
new page; its §4 table — A–G landed, **H pending** — is the authority for what landed). §2a's rule applies to each: what this app **sees**, and whether it
**consumes** it. **Nothing in `app/modules/` touches any of it** — no module calls `ctx.content`, mints a credential, registers an admin
route or opens a bundle — so every row below is a **ruling in advance** of a consumer, exactly as §2a(ix)/(x)'s are. **The exception is
the last row: the paint receipt is the one foundation behaviour this matrix rules CONSUMED, and on this release its viewport trigger is
broken.**

| surface | ruling | where it is published (and shipped) |
| --- | --- | --- |
| **the eleventh door — `MainHalfCtx.content` (`ContentDoor`)**: `listUnits`/`readUnit`/`writeUnit`/`setPresentation`/`putAsset`/`listAssets`, every verb answering a value **or** a `Refusal` | **AVAILABLE-AND-UNCONSUMED, and *authorable today* — which is the point of the absent arm.** Until a host composes a store, every verb answers **`content-store-unavailable`** with the module as its subject: an absence **named by a value** (`D-105`'s rule), not an inert member. No module of ours declares `content` in its manifest, and none calls it | `astral-parity.md:67-87` (the door `:71-80`, the absent arm `:82-85`, `module-storage` stays text-only `:87`) |
| **the binary content store** (B-1): `content/` layout, the **path jail** by real path, the named bounds, sha256 CAS, temp+fsync+rename, the `FileAccessEvent` journal, boot **reconstruction** with **quarantine** (move, never delete), per-module containment, the visibility gate | **AVAILABLE-AND-UNCONSUMED.** The one thing to rule now: **`content/` is a profile entry this app's reset/redeploy path will start carrying** (`ASTRAL_PROFILE_ENTRIES`), and `module-artifacts/{bundles,quarantine}` + `provident-bundle-trust.json` with it. No row of ours writes or reads any of them | `astral-parity.md:89-106` (layout `:95`, jail `:96`, bounds `:97`, digest `:98`, atomic write `:99`, journal `:100`, reconstruction `:101`, containment `:102`, visibility `:103`); `ASTRAL_LIMITS` `:59-62`; profile entries `:64-65` |
| **the sanitized public projection** (B-2): `projectUnit` → a chrome-less HTML fragment, over a **closed writer** (tag set, five global + four tags' attributes, escaped text, URL scheme allow-list, `themeTokens`-only style, depth 16 / 2 000 nodes) | **AVAILABLE-AND-UNCONSUMED.** **A difference worth carrying into any future use:** the census's design reuses a shared render sanitizer and **this host has none to reuse** (its HTML comes from a DOM-bound adapter over a live graph), so the projection carries **its own** closed writer, stated on the page rather than papered over. A consumer must not assume the two sanitizers are the same code | `astral-parity.md:108-129` (the seven rules `:120-126`, the named difference `:114-116`, the CSP carried as a value `:128-129`) |
| **the scoped suite credential** (C-1): `ScopedServiceCredential` at `auth/scoped-credentials.json` (0600/0700), **hash only**, closed scope **`astral:push`**, operator-origin/stdio provisioning, 30-day default / 90-day max, `auth-required` **by name** on expiry or revocation, rotation at `version + 1` | **AVAILABLE, AND NON-UI FOR THIS APP by the same class as §2a(vi)/`D-105`** — provisioning is **operator-origin or stdio-admin only**, so no module and no authored row can mint one. It is also **not the agent token** and **not** the capability ring, and it authorizes **ingestion only** | `astral-parity.md:131-144`; the closed scope registry `:57` |
| **the `pushGraph` ingestion route** (C-2): `POST /channel/ingest/<module>/pushGraph` on the host's **own loopback MCP listener**, Bearer-scoped, `applied`/`noop`/`stale`/`conflict`, 413/429/504 by name | **AVAILABLE-AND-UNCONSUMED, and NOT the same door as this app's bridge.** The page's own *"the MCP-push decision"* keeps the credential off `provident.stream`, the MCP tools and every UI act — so **no new principal reaches anything this app drives**, and our `gnosis-bridge`'s `/batch` admission (`D-115`) is untouched. A consumer wanting both holds two credentials | `astral-parity.md:146-162` (arms `:154-160`, the MCP-push decision `:162`) |
| **guests, public viewers, OIDC and the two public cookies** (D): in-memory guest/viewer sessions, `validateOidcClaims`, a privileged role **refusing the whole claim set**, idle/expiry **by name**, and `provident_guest_session`/`provident_public_viewer_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, derived `Max-Age`) | **AVAILABLE-AND-UNCONSUMED — and structurally unreachable from this app, which sends no HTTP response.** The cookie descriptors are therefore **values, not behaviours**, here: the release defines them (`:53-55`) while refusing the app-origin cookie surface as a parity exception (D-632) | `astral-parity.md:164-176`; cookies `:53-55`; the exception `:27` |
| **signed bundles** (E): Ed25519 over canonical-JSON-minus-signature, `manifestDigest`/`assemblyDigest`, a **public-key-only** trust store, ten named refusals, quarantine with a `refusal.json`, install under `module-artifacts/bundles/<appNamespace>/<bundleId>/` | **AVAILABLE, INSTALL IS OPERATOR/STDIO ONLY (`admin-forbidden` otherwise)** — so this app's deploy path (`npm run deploy`, a local artifact copy) is **not** this route and no row of ours installs a bundle. **Ruled now because it is the first release that can install third-party module code**: nothing in `app/` may drive it without a decision row | `astral-parity.md:178-207` (the signed bytes `:185-190`, the refusals `:192-203`, the layout `:205-207`) |
| **the host bridge `BridgePort`** (F): `connect`/`getStatus`/`disconnect`/`getStaticAddress`/`getPhase1CacheStatus`/`configure`, transport **injected**, targets `provident-app`/`local-web-app`, `offline-caching` **refused** (`bridge-cache-unsupported`), TLS material only by vault reference | **AVAILABLE-AND-UNCONSUMED, AND NOT THE BRIDGE THIS REPO IS BUILDING.** `BridgePort` is the host's outbound bridge to **Firmament**; `docs/specs/unit-service-bridge-capability.md`'s bridge is the **capability control channel** under `FR-30`/`FR-31`. **The two must not be conflated in any row, spec or test name** — and `BridgeTarget`/`BridgeStatus` carry **no `schemaVersion`** (wire shapes) while `BridgeConfigRecord` does | `astral-parity.md:209-224`; the asymmetry `:44-45`; the cache rule `:46-47`, `:220` |
| **exposure metadata, the admin registry, the public-host config, TLS** (G): `ToolExposureMetadata` with `mcpExposed`/`guiOnly`/`adminOnly` defaults, a `tools/list` filter, a **direct-call resolver that answers `tool-unknown` for a hidden name exactly as for an absent one**, `admin-route-collision`, the three dispatch gates + one audit trail, `tls-required` for everything but `disabled` | **AVAILABLE-AND-UNCONSUMED.** **One row of ours is adjacent and is NOT the same surface:** this app's parity pin (§2b) is about **alias names** and the tool set's shape, and §2a(i)/(iv)'s no-enumeration rulings are the same *rule* applied to our own answer fields — the registry is the **host's** set, renderer-only via `window.provident.admin` (IPC, `D-644`), with no MCP tool. Nothing here changes §2b | `astral-parity.md:226-241` (exposure `:230`, admin `:231`, public host `:232`, TLS `:233`, exposure wired `:235-237`, the IPC ruling `:239-241`) |
| **the two new `.d.ts`** — `dist/types/astral-contracts.d.ts` (**750** lines) and `dist/types/refusal.d.ts` (**91**) | **AVAILABLE-AND-UNCONSUMED** — additive type-only surface under `provident-electron/types`. `npm run typecheck` stays clean over `modules/**/*.ts` and **no module of ours imports them**; the same renderer mirror is what `renderer.js:19673` carries | `dist/types/astral-contracts.d.ts`, `dist/types/refusal.d.ts`; the renderer mirror at `dist/renderer/renderer.js:19673` |
| **the layout-paint receipt** (`data-tile-layout`, FR-28) — **the ONE foundation behaviour this matrix rules CONSUMED** (§2a(vii)) | **NOT CONSUMED ON `0.7.0` — `D-136`, HIGH, upstream.** The receipt itself is unchanged and still advances under the operator's own zone write (`P30-C2` GREEN on **all four boots** of both runs, `18 → 19 → 20 → 21`), but the **viewport trigger** its sibling row reads it through is broken: `before:980` (the row's precondition **PASSES**) → `during:1000` → **`after:1000`**, turns `{22,22,22,22}`. **No row may claim *"a viewport change is a layout drive"* on this release**, and no row may be softened to accept `after:1000` | the row: `app/scripts/verify-display-state.mjs:525`, `:530-580`, `:547`; payloads: `/tmp/opencode/gate-070-logs{1,2}/display-{1,2}.log`; the entry: `app/DEFECTS.md` **`D-136`** |

**The rows are rulings, not a queue.** Nine of the ten say **available**; the tenth says **consumed and broken**. **The parity pin (§2b) does not move** — no alias is retired and the tool set's shape is untouched, because every surface above is the host's (`MainHalfCtx`, `window.provident.admin`, profile entries, profile-resident stores) and the one MCP-visible addition is a **filter** over the host's own registry, not a tool. **`0.7.0` names no downstream FR** (`astral-parity.md:4` carries `FR-PROVIDENT-ELECTRON-01` and nothing else), so **no row in `app/foundation-requests/` closes here**; `FR-30`'s sixth deliverable is still **ABSENT** (`capability-bridge.md` byte-identical) and `FR-31`'s two stale strings **survive a third release**.

### 2a(iv). The SERVICE LIFECYCLE's fields and words (`provident-electron@0.4.0` adoption, `2026-12-20`) — every new one has a ruling

`lifecycle` is manifest data, `engine` is a `workspace` member, and the service's state/refusals are the HOST's words. §2a's rule
applies to all of them.

| field / word | surface / ruling |
| --- | --- |
| `lifecycle` (manifest `services[]`) | NON-UI — **a DECLARATION**, admitted as data by the host (`service-lifecycle-malformed:<field>` on a bad member) and visible in `module.list`'s capabilities; it adds no control of its own. `command` absolute (`~`-rooted allowed, expanded by the host), `args` (with the fixed `${PORT}` literal when a port is allocated), `cwd` ∈ `app|userData|module`, `ready` (`http`/`stdout`, bounded), `stop`, `restart`, `port`. **The declaration is not consent**: the operator's enable is |
| `provident-services.json` (`enabled` + `approved`) | NON-UI — **THE OPERATOR'S ACT** (`<userData>/provident-services.json`, 0600, read once at boot). Enabling is `enabled:true` AND `approved` = the **effective-config digest** (manifest merged with the override, its checks and — for a redirect — mode/endpoint/prefix/headers/auth-key/methods). Captured here by `scripts/lib.mjs`'s `approveService` from the HOST's own logged digest |
| `approval-required` (state) | **SURFACED** — the settings row names it (`settings-engine-service`'s `props.data-state`; its value row `settings-engine-service-value` carries the sentence); the host ALSO logs `service-approval-required` with the expected digest (`1`). The module activates; the service does not start; every call refuses `service-approval-required` |
| `engine` (`workspace.policy`) | **SURFACED** — one authored control: the knob row `settings-policy-engine` (`data-knob:"engine"`, `data-value` stating the standing word) and the options `settings-policy-engine-required` / `-optional` (`is-selected` painted in place). It stands AFTER the policy value row, which keeps naming the two approval knobs (`session: … · agent: …`): the value row's height is what the pane's first-viewport budget is measured in, and a third member wrapped it past the fold. DEFAULT `'required'` for an ABSENT member; audited (`engine: <from> → <to>`) |
| `policy-invalid` (engine arm) | NON-UI — **a REFUSAL WORD** — `'policy.engine' must be 'required' or 'optional'`, asked at all THREE addresses the data route accepts (`['workspace']`, `['workspace','policy']`, `['workspace','policy','engine']`); the PANE's own arm refuses with `policy-invalid: 'engine' must be 'required' or 'optional'` (the bare knob). The standing word survives |
| `engine-required` | NON-UI — **a REFUSAL WORD** — the corpus's commit, when no mirror owner answered the prepare and the policy says `required` (or answered nothing, whose default is `required`) and `PROVIDENT_ALLOW_ENGINE_LESS !== '1'`. It carries `policy:{engine, answered}` + `override:'PROVIDENT_ALLOW_ENGINE_LESS'` and writes NOTHING (no corpus write, no journal row, no bundle state change) |
| `PROVIDENT_ALLOW_ENGINE_LESS=1` | NON-UI — **an ENVIRONMENT OVERRIDE a battery DECLARES**, printed in the run (`··  PROVIDENT_ALLOW_ENGINE_LESS=1 is DECLARED for …`) |
| `service-ready` / `service-exited` / `service-stopped` / `service-refused` | NON-UI — **the host's events** on the DECLARING module's bus (`{service, endpoint}` / `{service, code, signal}` / `{service}` / `{service, reason}`). No `service-started`, no token |
| `ctx.service(n).state()` | **SURFACED** (indirectly) — the anonymous view `{status, endpoint?, code?, reason?, probe?}`: `status` ∈ `stopped|starting|ready|exited|refused|approval-required|unreachable`, `endpoint?`, `code?`, `reason?`, `probe?`. The settings row paints exactly these words |
| `settings-engine-service` (+ `-value`) | **SURFACED** — the operator's row beside the policy controls: `state: <status> · probe: <probe> · <endpoint> · <reason> · exit <code>`, painted in place by the shell from `module:astrographer-gnosis.gnosis-service-state`; `data-state` carries the bare status for an agent's read. `pid`/`digest`/`approval`/`logs` are NOT reachable from a module (D-105) |
| `service-disabled` / `service-not-ready` / `service-unreachable` | NON-UI — **the DOOR's refusals** (a lifecycle with no operator entry does not start; a request before ready names the probe it waited on; a remote that fails its probe is `unreachable`). The gnosis panes paint the refusal word they get |
| `mode:'remote'` (override) | NON-UI — **the operator's REDIRECT**: no process, the effective endpoint per request, unchanged paths/methods; this app's `verify:gnosis` uses it to point the module at the battery's own bridge |

### 2a(vi). The `0.4.1` operator settings, the live reload and the platform identity (`CH-333`/`CH-334`, `2026-12-21`) — seven additions and ONE ruling: still renderer-only

`0.4.1` adds an operator surface for the service policy (`provident-electron`'s isolated **Auth settings…** panel), a live reload,
five status fields and one manifest member — seven additions, each ruled below. §2a's rule applies to each — and the ruling for the whole operator surface is the
`0.4.0` precedent's (D-105): **the surface exists, the operator has it, and NOTHING in this app may author it** because the IPC
that backs it has no module route. The evidence is `file:line` in the INSTALLED package, not a guess: the write is
`ipcMain.handle('provident:services:policy')` (`dist/main/main.mjs:55347`), admin-gated in main at `:55348-55350`, the reload fired at `:55370`; its only caller
⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`**: handler **`:57069`**, admin gate **`:57070-57072`** (`{reason:'auth-forbidden'}`), reload call **`:57092`**; the channel constant is **`:7334`**. The `0.4.1` addresses are kept.⟩
is the host's own isolated panel (`s.policy(…)` is invoked at `dist/renderer/renderer.js:22268`, the policy buttons that call it at `:22372-22374` (`:22355` is Refresh, which re-opens the panel), scope `createIsolatedScope` at `:22285`); a module source
that names the bridge is refused at admission (`host-api-token`, `main.mjs:37461` + `:37574-37576` ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`: `:37763` in `admitSource` (`:37761-37766`)**⟩); and NO MCP tool answers for
it (`provident.*` names no service route). So: **PARKED, with the evidence, and no row invented.**

| field / word | surface / ruling |
| --- | --- |
| `provident:services:policy` (`services.policy({module, service, action})`) | NON-UI **for this app** — RENDERER-ONLY and admin-gated: `enable|disable|approve`, the digest composed in MAIN (never by the panel), the file written atomically 0600, the live supervisors reloaded. Its one caller is the host's isolated panel; a module cannot reach it (above). **PARKED** — the operator's path in this app is the host's own **Auth settings…** panel line in the settings overlay (the host authors it; `renderer.js:20910`), not a row of ours. **Its write is also a LOST-UPDATE vector (D-114): it composes from the boot-time snapshot and rewrites the whole file** |
| `provident:services:status` (admin gate) | NON-UI — **the READ is gated too in `0.4.1`** (`main.mjs:55346` ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`: `:57068`**⟩): a session without `admin` gets `[]`, not a refusal, so "no services" and "not an admin" are ONE shape on the wire (D-113). An `auth.mode:'open'` session carries `admin` (`openRoles()`, `:52546` ⟨**`0.5.0`: `:54232`**⟩), so the host's panel works out of the box; in a configured-identity deployment a NON-admin session gets neither the rows nor a working Enable/Approve/Disable (the WRITE refuses `auth-forbidden`, `:55348-55349`). This app never reads it (D-105) |
| `ServiceStatusRecord`'s `enabled` · `approved` · `approvedSnapshot` · `command` · `checks` | NON-UI — the five members `0.4.1` adds to the RENDERER's read (the approved digest, the display snapshot written at approval, the effective command, `kind:path` check descriptions and the bare `enabled` flag). No module-facing sibling exists, exactly as in D-105: `ctx.service(n).state()` and the four bus events are still all a module has, and `settings-engine-service` still paints exactly those |
| `provident-services.json`'s `snapshot` member | NON-UI — **display-only** (`service-config.ts`'s `snapshotOf`): mode/endpoint/command/args/ready/stop/restart/auth-header+secretRef/methods/checks, **never a secret value**, and it is never read for a decision. Our helper MERGES one ENTRY over the standing one and PRESERVES the standing top level (`scripts/lib.mjs`'s `setServiceEntry`: `{...standing, services}`, `chmodSync` 0600 after every write), so an operator's `snapshot`, `checks`, other services and the host's own `version` all survive every capture this app performs — and row `A1` MEASURES both (mode `0o600` on a file that was 0644, `version:1` intact) instead of claiming them |
| the APPROVAL DIGEST (`approved`) | NON-UI — **measured, and unchanged by the bump**: the digest input is the same ten fields with the same `sha256(canonical(…))` in BOTH releases — `0.4.1`: `:39168` (the input object) / `:39226` (`digestOf`); `0.4.0`: `:39154` / `:39212` — so a digest captured under `0.4.0` still stands under `0.4.1` (A/B measured on this host, both releases naming the SAME digest; FOUNDATION-UPDATE 157th). What a FRESH profile still owes is the SEQUENCE — boot → `service-approval-required` naming the digest → approve → boot green (`A1a`/`A1` of `verify:engine-lifecycle`) — and this app's answer is still `scripts/lib.mjs`'s `approveService` (the host's own word, never a re-implementation) |
| the LIVE RELOAD (`refreshServicePolicy`) | NON-UI — **the host's, behind its admin-gated IPC and nothing else**: `provident-services.json` is NOT watched (`A6` — the row was `B4` until the `0.4.2` adoption retired block B: an edit while the app runs changes nothing in 4 s) and takes effect at the next boot (`C1`: `service-disabled`); and NO policy/approval-NAMED event exists (`C2`: the host emits exactly `service-ready`/`service-exited`/`service-stopped`/`service-refused`). **The reload DOES announce itself — through those four**: `supervisor.reload` stops a running child un-quietly (`:39861`), so `service-stopped` (`:39748`) rides the DECLARING module's bus and the restart follows with `service-ready`/`service-refused` — the events this app ALREADY subscribes to (`modules/astrographer-gnosis/index.ts:265-268` republishes the service state from them, which is what repaints `settings-engine-service`). So nothing NEW was wired and nothing waits on a policy-named event; our own policy path (the shell's `workspace.policy`, asked over the bus per prepare: `module:astrographer-corpus.policy-request` → `policy-reply`) is a different record and a service-policy write cannot stale it |
| `appUserModelId` (`capabilities.app`) | NON-UI — **A NEW OPTIONAL MANIFEST MEMBER**, Windows-only: applied with `app.setAppUserModelId` from the same last-active `capabilities.app` declaration as the name/icon (`main.mjs`'s `applyAppBranding`), refused by name at admission (`app-malformed`/`appUserModelId`) and re-judged at the write, reverted to the foundation's `com.provident.electron` when the declarer leaves. **This app declares no `capabilities.app` at all**, so nothing moves — and the value is the PACKAGED app's taskbar/notification identity, so adopting it belongs to a Windows packaging pass, not to a module feature (`CH-334`: the Linux `.desktop` name and the macOS bundle id have no runtime equivalent — packaging-owned, pre-`ready`) |

### 2a(viii). `0.4.3`'s ONE BEHAVIOUR and NO new member — the zone preview moves the REMAINDER (`D-609`, `2026-12-22`)

`provident-electron@0.4.3` adds **no field, no word and no attribute**: its whole change is the arithmetic of the zone-resize
PREVIEW, which used to write one member (the zone's own `width`/`height`) and now writes two (the same member, plus the
stage/arrangement remainder's `flex` basis). That is why this section states one behaviour ruling and a row set rather than a
surface table — and why nothing in this app's authored surface moved.

| what | surface / ruling |
| --- | --- |
| `zonePreviewOf`'s SECOND write — the remainder's `flex` (`dist/renderer/renderer.js:25436-25480`; the remainder's basis at `:25476`/`:25478`, the zone's own size at `:25480`) | **NOT A SURFACE** — it writes the SAME member the DELIVERY already paints (`flex: 0 0 <measured>px` on `#stage`/`#arrangement`, CH-254, read on this app: stage `0 0 742px`, arrangement `0 0 456px`, `min-height: 240px`), which is the release's own `Z5` invariant — "the preview writes the same member the delivery paints" — extended to the BOXES. No module reads it, no MCP read exposes it, and the value lives only for the duration of a gesture: `zoneCommitOf` (`:25482`) and the delivery are UNCHANGED, so `P30-C2`'s forced paint and the operator's zone-size write are untouched |
| the gesture's own geometry (all four strips) | **A GESTURE, NOT A DOCUMENT** — nothing about it is in the rendered markup, so `get_rendered_html`/`get_markdown` cannot see it and only a real pointer can: the rows are `PANES-ZR-0`(left)/`ZR-1`(right)/`ZR-2`(bottom) in `scripts/verify-panes-live.mjs`, which press the strip, move the pointer 40 px along the strip's axis, read the boxes MID-GESTURE (preview, not delivery), release, read again, and put the operator's standing size back through `view.commitZones` |

**The defect the release fixes, measured on this app's own three strips** (each row drags its strip 40 px; `0.4.2` and `0.4.3`
under one instrument, the same standing zones, one run each):

| strip | `0.4.2` MID-GESTURE | `0.4.3` MID-GESTURE |
| --- | --- | --- |
| left (the release record calls this axis "correct") | strip **+12 of 40**, stage **±0**, opposite (right) **−12**, then the release snaps the strip to the pointer and the stage −40 | strip **ON the pointer** (227 vs 227), stage **682 → 642**, opposite **90 → 90**, release moves nothing |
| right (the report's own case) | strip **+23**, stage **±0**, opposite (left) **−23**, release +40 | strip **ON the pointer** (843), stage **682 → 642**, opposite **180 → 180**, no snap |
| bottom | strip **+17**, arrangement **±0**, opposite (top) **−23**, release +40 | strip **ON the pointer** (613), arrangement **456 → 416**, opposite **140 → 140**, no snap |

**Nothing was relaxed to get there and no row was added without its red run:** all three rows were run on `0.4.2` FIRST (they
red on the settled-box rows' own premise — `0.4.2`'s preview lags, its remainder is pinned and its opposite zone gives) and go
green on `0.4.3` with the strip exactly on the pointer, which is also why the tolerance is ±4 px and not "it moved". **D-118**
records what the release record's own narrowing gets wrong (the left strip is the same defect one lag behind, not a correct
axis) — a documentation item for the foundation, not a defect in the fix.

### 2a(vii). `0.4.2`'s THREE ADDITIONS — the `capture` credential, the unhooked exit's inverse, the paint receipt (`2026-12-22`) — every one ruled

`provident-electron@0.4.2` answers FR-27 §1/§2 and FR-28. §2a's rule applies to each addition: a field, word or attribute with no
ruling is the drift this section exists to catch. The `file:line` readings are the INSTALLED bundle's.

| field / word | surface / ruling |
| --- | --- |
| `capture` (the service declaration — on THIS app the operator's field-wise `override.capture`, see D-116; `:37462-37470` the judge, `:37663-37667` the admission) | NON-UI — **a DECLARATION**, admitted as data: `{from:'stdout', prefix, expect?, header, scheme?, maxChars?}`. A malformed member is `service-lifecycle-malformed` with subject `<name>:capture.<field>`; a capture with no `lifecycle` is `<name>:capture.lifecycle`; a capture on `mode:'remote'` is `<name>:capture.mode` (`:39194-39196`). **The VALUE is on NO surface** — not an event, not `state()`, not a `status()` row, not a log line (redacted before the ring's first copy, `:39512`; row `A3e` measures the app's output) — and the approval digest covers the credential SOURCE in force (`:39213-39214`, never the value): `capture` when it is, the operator's vault `auth` when that stands, never both |
| `service-auth-unavailable` (the DOOR's word) | NON-UI — **a REFUSAL WORD** — a declared capture that has not arrived refuses the request instead of forwarding it unauthenticated (`:39897-39900` ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`: `:41400-41402`**⟩); the gnosis panes paint the refusal word they are given. The operator's `auth` WINS over the capture when it stands (`:39887-39892`), and the capture still redacts |
| `data-tile-layout` (`#app-surface`) | **SURFACED** — an attribute on the rendered app root, written at the ENTRY of every admitted layout drive (`dist/renderer/renderer.js:29154-29165` on `0.4.3`; `:29125-29134` was the `0.4.2` rendering — the `0.4.3` preview inserted 29 lines above it), i.e. on exactly the surface `provident.get_rendered_html` already exposes; this app reads it (`P30-C2a`/`P30-C2`) and NO operator control prints a turn number |
| the quit INVERSE (stdin close `:55749`/`:55754`, fatal catch `:55835`, helper `:40002`) | NON-UI — a lifecycle act with no control and no word: the service stops before the app exits. Measured by `A5` (the engine's pid is gone after the client closes) and, one level down, by the adapter's own `BRIDGE-ORPHAN-1` (D-107) |

**The `capture` member's adoption is the whole reason the adapter override left the deployment.** The DIRECT spawn is now the
production form (`modules/astrographer-gnosis/index.ts:3115`), measured by `A3a`/`A3b`/`A3c` (mirror, query, fact read) with `A3d`
as the control that the engine still requires its token. The capture is the DEPLOYMENT's member rather than the manifest's on this
declaration — D-116 records why (a manifest capture refuses the operator's redirect, and this app's live engine battery needs it)
and what ends the workaround (retiring the dev bridge). `scripts/gnosis-bridge.mjs` stays as a TEST-ONLY transport, and D-115
records the one consequence (its `/batch` opt-in is no longer in the production path).

| field / word | surface / ruling |
| --- | --- |
| `lifecycle.env`'s `GNOSIS_SERVER_OLLAMA_URL` / `_MODEL` / `_TIMEOUT_MS` | NON-UI — **a DECLARATION of the engine's embedding provider**, and the reason the direct spawn can answer a query at all: the engine's `state` is the projection of its provider probe (ABSENT ⇒ `Unavailable`, every query `engine_unavailable`; UNREACHABLE ⇒ `Degraded`; REACHABLE ⇒ `Ready`), and its query route requires READY. The value is the OPERATOR's Ollama (`http://127.0.0.1:11434`, `embeddinggemma-2:270m`); the timeout is bounded because the provider call PRECEDES the transport-token line (D-43) and the host's readiness gate is 15 s. `verify:engine-lifecycle` prints WHICH provider its run used (`external` / `stub`) and supplies the deterministic fixture only when nothing serves that URL (`A7` proves the fixture is stopped) — never the deployment's |
| the `service-*` events on the STDIN-CLOSE quit | NON-UI — the inverse now runs on the path that used to skip it (`A5`): no operator control, no word, just an engine that is gone when the client closes the pipe |

### 2a(v). The CRUD arm's NAMED refusals (`D-106`, `2026-12-21`) — the ten wiki/document tools stop answering an anonymous `refused`

`gnosisCrudRun` reduced EVERY non-answer to `{status:'refused'}`: no `reason`, no `message`, no `engineCode`. So the engine's auth
tier (D-103's `401`) and the host's own refusal were ONE shape, and an operator could not tell "your credential was refused" from
"the engine is absent". Each member below is ruled here because §2a's rule is that a field or a word in an answer with no ruling is
exactly the drift this section exists to catch — and two of them (`engine-refused`, `gnosis-malformed`) had no row anywhere.

| field / word | surface / ruling |
| --- | --- |
| `reason` (CRUD refusal) | NON-UI — the CAUSE, and whose it is: the HOST's own word when the door refused (`service-disabled`, `service-approval-required`, `service-not-ready`, `service-unreachable`, `service-timeout`), `engine-unavailable` when the engine refused at its auth tier, `engine-refused` when the engine judged the operation. Absent before this pass — the refusal had no cause at all |
| `message` (CRUD refusal) | NON-UI — the party's own sentence, carried verbatim (the host's, or the engine's `{code,message}` text); the WORD is this module's, the sentence never is |
| `engineCode` (CRUD refusal) | NON-UI — the wire's code on an engine refusal (`unauthenticated`, `validation_error`, `not_found`, `conflict`), kept as a member so no consumer parses a message. Same member the batch arm carries; on the CRUD arm it rides the ENGINE-UNAVAILABLE arm too (a 401 names its tier) |
| `engine-refused` | NON-UI — **a REFUSAL WORD** — the engine accepted the request and refused the OPERATION (an envelope `{payload:{method, error:{code,message}}}`): `engineCode` + the engine's message verbatim. Distinct from `engine-unavailable` (which says the engine could not be used at all) |
| `gnosis-malformed` | NON-UI — **a REFUSAL WORD** — a body that parsed to no object (or to an array): the reader will not invent a result out of it. Already the word the status reader used (`gnosisParsed`); the CRUD arm now answers it too instead of an anonymous `refused` |
| `engine-unavailable` (the CRUD arm) | NON-UI — the ruled class (`§2a(i)`), reached here by the engine's AUTH TIER: `401 {code:'unauthenticated'}` means *"nothing about this request was judged"*, so the answer carries the class, the engine's code and a sentence naming the tier |

### 2a(ii). The POLICY, the PREPARE and the INTENT (`POL1`, `2026-12-20`) — every new field and word has a ruling

`SPEC-batched-commit` §10.1/§10.2/§10.3 added one record, one bus answer, two bundle members and six words. §2a's rule applies to
all of them: a field or a word with no ruling is the drift that section exists to catch.

| field / word | surface / ruling |
| --- | --- |
| `policy` (`workspace.policy`) | **SURFACED** — two authored controls in the settings pane (`settings-policy-require-session` + `-on`/`-off`, `settings-policy-agent-approval` + `-deny`/`-propose`/`-direct`) and the value row `settings-policy-value` (`session: required · agent: propose`); the standing value is stated by `is-selected` on the option and by `props.data-value` on the knob row, so an agent's `list_targets` read sees the same words the operator does |
| `policy-invalid` | NON-UI — **a REFUSAL WORD** — the family's shape refuses a value the module could not act on (`requireSession` not a boolean, `agentMayApprove` outside `deny`/`propose`/`direct`, an unknown knob member), at BOTH addresses (`['workspace']` and `['workspace','policy']`), naming the member; the standing policy survives |
| `policy-changed` (journal `action`) | **SURFACED** — the corpus History pane's rows (`corpus-journal-slot-*`); the detail is `<knob>: <from> → <to> (who: <who>)`, written by the corpus when the shell announces a change |
| `approval-denied` | NON-UI — **a REFUSAL WORD** — the approval is refused: `agentMayApprove:'deny'` (the admin narrowed it shut) or a session that fails the declarative ceiling (`ceiling:'user|admin'` rides the answer). At the op index, zero requests |
| `approval-needs-human` | NON-UI — **a REFUSAL WORD** — `agentMayApprove:'propose'` (the decided DEFAULT): an agent may stage an approval, the op that lands it needs a human act and none is recorded. At the op index, zero requests |
| `approval-needs-session` | NON-UI — **a REFUSAL WORD** — `approval.requireSession` is true and the request carries no authenticated operator session. At the op index, zero requests |
| `policy-unavailable` | NON-UI — **a REFUSAL WORD** — the shell answered no usable policy (no reply inside 1500 ms, a malformed record, a knob value the shape would refuse). Never a permissive fallback |
| `approval` (the answer) | NON-UI — the GRANTED marker (`{decision:'granted', authority:'Agent', ceiling:'user|admin'}`) on a preview that carried an approval; the authority is the cap, never the caller's and never the policy's |
| `commitIntent` (bundle member) | NON-UI — the durable act record (`{operations, corpusRevision, engineBases, deferred, prepared, at}`, PRE-IMAGE-FREE, one writer, one receipt). It is read by `cascade_get` (the full bundle), by an agent's probe after a relaunch and by the `cascade-committing` refusal; **`intent` (the bundle's `'edit'|'delete'` STRING) is a different member and is untouched** |
| `committing` (bundle `state`) | **SURFACED** — the corpus pane's cascade rows (`state`), and `cascade_get` on one answers `stateNote:'started, unconfirmed'` + a message saying the intent names what the attempt was made with. A re-commit refuses; a rollback is not available for an unconfirmed act |
| `cascade-committing` | NON-UI — **a REFUSAL WORD** — a commit over a `committing` bundle: the act was started and not confirmed, so it is NEVER re-snapshotted (`commitIntent` names the first attempt's ops and bases) |
| `cascade-prepare-failed` | NON-UI — **a REFUSAL WORD** — the prepare phase could not complete: the mirror owner refused the sync (`prepareReason` + `documentId`), or did not answer inside 6000 ms. Nothing is committed; the corpus, the journal and the bundle stand |
| `cascade-deferred` | NON-UI — **a REFUSAL WORD** — preparation could not make the bundle expressible: an item still unmirrored after the sync (`target-not-mirrored`) or a broken target (`broken-link-skipped`), scoped to what this commit WRITES, with the item list (option B's shape, now reached only when automatic preparation cannot succeed) |
| `prepared` (the answer) | NON-UI — the pre-phase's receipt on the commit's answer AND on every refusal it caused: `{documents, durationMs, conflicts}` (+ `unavailable:true` when the mirror owner had no store to prepare against). The commit's budget is stated as **prepare + batch** |
| `stateNote` (`cascade_get`) | **SURFACED** — through the message the tool answers (there is no pane row for it: `cascade_get` is the agent's read). `'started, unconfirmed'` is the only value it takes today |
| `engineBases` (inside `commitIntent`) | NON-UI — the ENGINE side of the stamp, keyed by CORPUS id (`{<corpusId>:{documentId, revision}}`), read from the mirror at prepare time: the engine has a second revision space this corpus's stamp cannot see, so the commit records both |

### 2a(i). The batch preview's ANSWER FIELDS and REFUSAL WORDS (`gnosis_batch_preview`, `batch-preview-1`)

The preview writes nothing and no pane reads it, so **every row below is NON-UI** — ruled explicitly here, because a field or a
word that appears in an answer with no ruling is exactly the drift §2a exists to catch. The pin's `pinFields` set does not cover
this answer (`verify.mjs` runs with no bridge, so a pin over it would freeze the REFUSAL shape, not the success one); these rows
are the record.

| field | surface / ruling |
| --- | --- |
| `results` | NON-UI — the engine's one result row per previewed op (`{valid, results}`, the wire's preview body). No pane previews a batch: the preview is the AGENT's probe of what a cascade WOULD write, and the operator's commit path is a later unit by design |
| `status` | NON-UI — the answer's own outcome word (`answered`/`refused`). **`valid` is NOT forwarded**: the status carries validity, so a consumer cannot read a stale `valid:true` out of context |
| `failedOp` | NON-UI — the ZERO-BASED index of the op the engine refused, present only on an op-level refusal (never on a request-level one: nothing failed at an op) |
| `applied` | NON-UI — the engine's `applied` flag (`false` for every ordinary refusal — the transaction rolled back; `true` only when a post-commit side effect failed). An agent's retry decision, never a display |
| `engineCode` | NON-UI — the WIRE's own code on a request-level or op-level refusal (`validation_error`, `invalid_envelope`, `not_found`; `conflict` rides an op-level row too), kept as a member so a consumer needs no message parsing. **On THIS arm (the `/batch` preview) a 401's `unauthenticated` does NOT ride this member** — that arm is the engine-unavailable class below, and the engine's code rides its message. **The CRUD arm is the other way round** (§2a(v), D-106): there a 401 DOES carry `engineCode:'unauthenticated'`, because the CRUD answer has no message-only convention and the operator must be able to tell the auth tier from an absent engine |
| `message` | NON-UI — the engine's (or the host's) own text, carried verbatim; the refusal WORD is the module's, the sentence is the other party's |
| `boundKind` | NON-UI — the discriminator the `cascade-too-large` family gained (`'ops'` / `'request-bytes'`, beside the NUMERIC `bound`). The family's older arms name their measure in TEXT (`items` / `bytes`) and carry no discriminator — spec §5's `'pre-images'` value is emitted by nothing |
| `bound` | NON-UI — the limit itself as a NUMBER (100 ops, 1048576 bytes, or the existing 50 items / 65536 pre-images). Unchanged in kind: it was always a number |
| `operations` | NON-UI — the MEASURED operation count on the `boundKind:'ops'` refusal (the wire's own word for the list, never `ops`) |
| `bytes` | NON-UI — the MEASURED UTF-8 byte length of the serialized request on the `boundKind:'request-bytes'` refusal (the corpus's own spelling) |
| `requestId` (bus) | NON-UI — the correlation id the corpus mints for a chunk-impact or batch-preview ask; a reply that does not name one this half issued is ignored |
| `kind` (bus) | NON-UI — the shared pair's discriminator (`'chunk-impact'` / `'batch-preview'`), read on BOTH halves; an ABSENT kind is `'chunk-impact'`, and the corpus checks it before any cache put, so a preview reply can never be served later as a chunk neighbourhood |
| `op-not-allowed` | NON-UI — **a REFUSAL WORD** — an operation method outside the wire's closed eight, refused LOCALLY with its index and ZERO requests (a claim about the engine's allowlist, not about this unit's policy) |
| `approval-deferred` | **SUPERSEDED `2026-12-20` by §10.1** (the row is kept as filed): `{method:'approveFact'}` is a DECIDABLE op now — see §2a(ii)'s `approval-denied`/`approval-needs-human`/`approval-needs-session` — and the word no longer exists in the module. The refusal is still LOCAL and still writes nothing |
| `not-implemented` | NON-UI — **a REFUSAL WORD** — `dryRun:false`: this unit is preview-only, and the refusal happens BEFORE a commit body is serialized (zero requests) |
| `cascade-too-large` | NON-UI — **a REFUSAL WORD** — the one size family, now carrying `boundKind` + the numeric `bound` + the measured value; the request bytes are the SERIALIZED body's, because the engine's 1 MiB binds on bytes this app's pre-image cap never sees |
| `batch-rejected` | NON-UI — **a REFUSAL WORD** — the engine's REQUEST-level `{code,message}` (a malformed envelope, a limit, a missing `operations` array), with `engineCode` and NO `failedOp` |
| `batch-conflict` | NON-UI — **a REFUSAL WORD** — an op-level `409 conflict` (a stale `base_revision`), the ONE op-level arm a consumer can repair; carries `failedOp` and `applied:false` |
| `engine-unavailable` | NON-UI — **a REFUSAL WORD** — the unserviceable class: the transport host's `bridge_path_refused`/`bridge_unreachable` (a path it does not forward / an engine it cannot reach), the two HOST bodies this deployment's bridge adds for the batch route — `bridge_method_refused` (a non-POST) and `bridge_commit_refused` (a body whose `payload.dryRun` is not `true`, the transport enforcing the same preview-only rule the contract states while the approval authority is undecided) — a 401 `unauthenticated` (the engine's auth tier), an unreachable service, a service answer over the host's own body bound, or a malformed body. **Never** `batch-rejected`: a request the engine never judged is not a rejected batch. The decision is made on the BODY before the status, because the host's body can arrive at the engine's own 400 |
| `dryRun` (the answer) | NON-UI — the answer's own PREVIEW MARKER (`true`). A preview's result rows are byte-identical to a committed run's (the wire's preview-equality rule), so without this member neither an agent nor the future commit path can tell a WOULD-BE id from a durable one by shape |
| `value-invalid` | NON-UI — **a REFUSAL WORD** — an argument this module can judge without a round trip: a non-boolean `dryRun` (`'yes'`, `1`, `null`), and `{ops: [...]}` — the corpus `edit_batch` spelling of this leaf's `operations` argument, named here because the two leaves are one letter apart |
| `unknown-kind` | NON-UI — **a REFUSAL WORD** — the chunk pair's answer to a `kind` this listener does not know (a peer newer than the module): answered rather than swallowed (D-57), carrying the discriminator it did not understand. The corpus ignores such a reply |
| `batch-preview-timeout` | NON-UI — **a REFUSAL WORD** — the service ask did not answer inside its bound (a `timeout`/`no-reply` reason on the transport). Distinct from `engine-unavailable` so a caller can tell "slow" from "absent"; nothing is cached on either |


### 2a(iii). The ENGINE COMMIT ARM's fields and words (`SPEC-batched-commit` §13, `2026-12-20`)

The engine commit arm added **no tool** — the commit travels the BUS (`kind:'batch-commit'`) and the bridge's admission is an env
value — so the census, `pinFields` and `listTools()` are unmoved. What is new is a set of bundle members, refusal words, one
`state` word and the bridge's switch. Every one is ruled here, because a field or a word with no ruling is exactly the drift §2a
exists to catch.

| field / word | surface / ruling |
| --- | --- |
| `engineReceipt` (bundle member + answer) | NON-UI — the ENGINE's receipt on a clean commit: `{commitTokens, cursor, appliedAt}` (`commitTokens` the wire's per-op `:Change` tokens in op order, `cursor` its decimal cursor, `appliedAt` when the corpus took the answer). No pane shows it: the History pane paints `state` and the row's count, and the receipt is the AGENT's evidence that the graph landed. Never present on a partial, an engine-less commit or a refusal |
| `enginePartial` (bundle member + answer) | NON-UI — what a PARTIAL left on the record: `{appliedAt, applied:true, failedOp?, failedItem?, error?:{code,message}, message?}`. It exists only when the engine answered `applied:true` (the graph LANDED and a post-commit side effect failed) |
| `partial` (the answer) | NON-UI — the boolean a consumer branches on instead of parsing a message: `true` exactly when `reason:'cascade-partial'` rides a `status:'committed'` answer (the corpus AND the graph landed) |
| `restored` / `restoreWrite` (the answer) | NON-UI — the `applied:false` arm's evidence: whether the snapshot was written back, and that write's own receipt (`{ok, revision}` / `{ok:false, hostReason}`). A refused restore is NAMEABLE rather than silent |
| `corpusWrite` / `corpusRevision` (the answer) | NON-UI — the corpus leg's own receipt, and the revision it landed at: what a probe compares against `commitIntent.corpusRevision` after a lost answer |
| `deferred` (item `state`) | **SURFACED** — the corpus pane's cascade item rows carry the item's `state` (`corpus-cascade-slot-*`), so a deferred item is visible where the operator reviews the bundle; `cascade_get`/`cascade_list` show the same member. It rides the item's EXISTING member (one writer, the same record — never a second record) |
| `batch-commit` (bus `kind`) | NON-UI — the commit's own discriminator on the existing chunk/prepare pair; a reply naming it is settled BEFORE anything is believed (no cache put, no watermark move), exactly as `batch-preview` is |
| `batch-partial` | NON-UI — **a REFUSAL WORD** — the engine answered `applied:true`: the graph landed and a post-commit side effect failed. The corpus answers `cascade-partial`; the module never retries (there is nothing left to commit) |
| `batch-commit-timeout` | NON-UI — **a REFUSAL WORD** — no answer from the engine inside the commit's clock (`COMMIT_TIMEOUT_MS` = 12000 ms) or a lost transport reply. The bundle STAYS `committing` (it may have landed) and the sentence names the rule: `rederive`, never `retry` (a retried `createDocument` mints a second document silently) |
| `cascade-partial` | NON-UI — **a PARTIAL WORD**, and it rides a `status:'committed'` answer (the corpus leg AND the graph landed): `partial:true` + `reason:'cascade-partial'` + `enginePartial`. The PANE paints it (`cascadeCall` reports `PARTIAL (<bundle>): <reason>` on the history status line) rather than "answered" |
| `cascade-failed` (grown) | NON-UI — **a REFUSAL WORD** — the engine refused an op (`applied:false`): the answer now carries the engine's `failedOp`/`engineCode` beside the corpus's own `failedIndex`, and the corpus has been RESTORED from the snapshot (the revision only ever advances) |
| `cascade-item-deferred` | NON-UI — **a REFUSAL WORD** — a write naming an item preparation could not make expressible (`state:'deferred'`), refused LOCALLY at its index with zero asks. The rest of the bundle still commits |
| `engineReason` (the answer) | NON-UI — the mirror owner's own word for why the engine leg did not land (`engine-unavailable`, `batch-conflict`, `batch-rejected`, `batch-commit-timeout`): the CAUSE, beside `engineCode` (the wire's code). A transport/auth class also DROPS the intent (nothing reached the engine); an op-level refusal keeps it |
| `corpus-busy` (the commit's own arm) | NON-UI — **a REFUSAL WORD already in this matrix**, now also the answer to a SECOND commit of the same bundle while the first is still PREPARING (the window before `commitIntent` exists): no ask, no write, no intent. The refusal covers an act already in flight, not only a busy storage door |
| `stateNote` `'refused, intent kept'` | **SURFACED** — through the message `cascade_get` answers (there is no pane row: the tool is the agent's read). The `applied:false` aftermath used to be an ordinary-looking `open` bundle whose Commit press the tool always refused |
| `PROVIDENT_ALLOW_BATCH_COMMIT` (env) | NON-UI — the transport host's ONE opt-in switch (`=1`, one spelling) admitting an EXPLICIT `payload.dryRun:false` on POST `/batch`. It is in the refusal sentence (`bridge_commit_refused`, 403) and in the README: a loopback client cannot commit on a default deployment |

**Mutating answers** are not pinned field-by-field: they are proven by REPAINT. A write's acknowledgement (`status`,
plus its evidence) is the module's `corpus-changed` delta, and the UI's proof is the pane repainting with the new state —
asserted by the agent-create/rename/delete repaint checks and by every pane assertion that follows a mutation.


## 2b. The reference's tool names → this app's published aliases (the MCP parity pin)

`scripts/verify.mjs` asserts every row below RESOLVES in `listTools()` (`every reference tool has a published counterpart`)
and that the reference's app surface is the pinned **37** tools. The PREFIX differs by design: the host publishes under the
app namespace (`rag.`), so the reference's `edit.*`, `code.template.*` and `gnosis.*` arrive as `rag.*`, and its `rag-stream`
(hyphen) is `rag.stream`. A renamed tool with no updated alias fails the pin.

| reference name | this app's alias |
| --- | --- |
| `rag.list_documents` | `rag.list_documents` |
| `rag.get_document` | `rag.get_document` |
| `rag.query` | `rag.query` |
| `rag.backlinks` | `rag.backlinks` |
| `rag.list_nodes` | `rag.list_nodes` |
| `rag.get_edges` | `rag.get_edges` |
| `rag-stream` | `rag.stream` |
| `get_query_audit_log` | `rag.audit` |
| `edit.set_content` | `rag.set_content` |
| `edit.import_markdown` | `rag.import` |
| `edit.create_node` | `rag.create_node` |
| `edit.delete_node` | `rag.delete_node` |
| `edit.set_edge` | `rag.set_edge` |
| `edit.merge_node` | `rag.merge_node` |
| `edit.split_node` | `rag.split_node` |
| `edit.set_doc_meta` | `rag.set_doc_meta` |
| `edit.batch` | `rag.batch` |
| `code.template.get` | `rag.template_get` |
| `code.template.validate` | `rag.template_validate` |
| `code.template.set` | `rag.template_set` |
| `code.template.create` | `rag.template_create` |
| `code.template.delete` | `rag.template_delete` |
| `code.template.reset` | `rag.template_reset` |
| `gnosis.query` | `rag.gnosis` |
| `gnosis.status` | `rag.gnosis_status` |
| `gnosis.stream` | `rag.gnosis_stream` |
| `gnosis.wiki.list` | `rag.gnosis_wiki_list` |
| `gnosis.wiki.get` | `rag.gnosis_wiki_get` |
| `gnosis.wiki.create` | `rag.gnosis_wiki_create` |
| `gnosis.document.list` | `rag.gnosis_document_list` |
| `gnosis.document.get` | `rag.gnosis_document_get` |
| `gnosis.document.create` | `rag.gnosis_document_create` |
| `gnosis.document.update` | `rag.gnosis_document_update` |
| `gnosis.document.delete` | `rag.gnosis_document_delete` |
| `gnosis.document.publish` | `rag.gnosis_document_publish` |
| `gnosis.document.unpublish` | `rag.gnosis_document_unpublish` |
| `gnosis.document.archive` | `rag.gnosis_document_archive` |

## 3. What the live run proves

```
PASS  provident.dispatch / rag tool / edit tool published
PASS  six panes in the live graph (doc-nav, crosslinks, search, template, gnosis, history)
PASS  landing visible; document section hidden at boot
PASS  tree opens a document (section shown, landing hidden, links updated)
PASS  search reveals the match, hides the non-match, reports the count
PASS  editor writes the view; search sees the edit
PASS  template validates; gnosis surface answers honestly
PASS  rag_list_documents / rag_query / rag_backlinks / edit_set_content / import_markdown
PASS  the stage reaches get_markdown
```

## 4. What "retain foundation theming" meant in practice

- Pane chrome is the foundation's: `pane-frame`, `pane-head`, `pane-grab`,
  `pane-collapse`, `pane-body`, the zone-inherited `pane-in-<zone>` class.
- Content uses `card`, `hint`, `btn`, `counter-value` and the theme tokens
  (`var(--fg)`, `var(--muted)`, `var(--border)`).
- Zones, the tab strip, the stage frame, the theme attribute and the demo panes are the
  foundation's own and were not restyled.
- The replica adds no CSS rule. Where it needed layout state it used inline
  `css.style` (D-4), which is the only style seam a module has.

## 5. Read this with the defects

The matrix above is the **ceiling** of the module contract, not a shortfall of effort:
the missing rows are exactly D-1 (client↔main), D-2/D-3 (storage/records), D-4 (CSS),
D-5 (stage ownership), D-6 (tabs), D-9 (native menu/dialogs), D-10 (tool names),
D-11 (settings). A full Astrographer replication needs those seams in the foundation.
