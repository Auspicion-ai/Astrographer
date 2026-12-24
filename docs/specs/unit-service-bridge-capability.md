# Spec — Unit SB: the PRODUCTION SERVICE BRIDGE on `provident-electron@0.5.0`'s host-capability model

- **Status:** **`UNBLOCKED: the contract is published (0.5.1)`** — **`OQ-1`/`OQ-2`/`OQ-3`/`OQ-4`/`OQ-5`/`OQ-6` ANSWERED** by
  `node_modules/provident-electron/docs/guides/capability-bridge.md` (new in **`0.5.1`**, 352 lines; every answer cited in §7's
  annotation below); **`OQ-7`/`OQ-8` remain** (they are consumer/operator-path questions the page does not touch); and **the
  ROTATION half is BLOCKED ON `D-132` (filed as `FR-31`)** — the guide publishes the rotation contract (`:302-317`) and `0.5.1` never initiates a
  rotation (`rotateRuntime` at `main.mjs:40852` has no caller; the panel's capability write accepts `approve`/
  `provision-control-key` only, `:57104`/`:57122`/`:57140`), so `overlapKey`/`retireKey` cannot be exercised. **The DIRECT SPAWN
  still STAYS** until the unit is built, so `D-116` remains live on our path.
  ⟨**RE-STATUS `2026-12-24` — THE ROTATION HALF IS `FIXED UPSTREAM (0.6.0, FR-31) — acceptance B1–B3 OURS`.** The clause above is kept
  as filed (`RCA-8(c)`) and is **no longer this spec's state**: `provident-electron@0.6.0` ships the trigger — the panel's
  **Rotate capability key** (`services.md:195-197`), the admin-gated IPC action (`main.mjs:57650-57654`), `rotateRuntime`
  (`:41328-41357`) with provision + overlap + a **host-scheduled** `retireKey` at `REVOCATION_RETENTION_MS` (`:41349-41355`), and
  `ring.issue` minting the newest active kid (`:40285-40286`). **So the ROTATION RECEIVING HALF now has a sender, and the unit's
  Status is `UNBLOCKED` on BOTH halves.** What is *not* done, and the reason this line does not say "verified": **B1–B3 are OURS and
  UNRUN** — and on this app they are unreachable until this unit exists, which was MEASURED `2026-12-24` on the assembled app
  (`app/scripts/verify-acceptance-060.mjs`): `capability({service:'gnosis', action:'rotate-capability-key'})` answers
  `{"status":"refused","reason":"capability-control-unavailable","message":"runtime-unavailable"}` — no service of this app declares `auth:'host-capability'`, so main
  has no capability runtime (`RUNTIMES` is populated only for capability-mode clients, `main.mjs:41171-41186`), no ring exists, and
  **no request of this app's engine path carries a kid at all**. B1's measurement is *this bridge's* frame log; the bridge is what
  this spec specifies.⟩
  ⟨**SUPERSEDED `2026-12-23` (kept as filed):
  `BLOCKED-ON-UPSTREAM (FR-30)` — SPEC ONLY, design-phase artifact: nothing implemented, no test written, no script run. It was the
  spec the queue's ACTIVE row was blocked on, and it settled only what that row's eight questions can be settled by reading; the
  questions reading could not settle were FILED upstream as `FR-30` (`2026-12-23`, P1). **FR-30 is now ADDRESSED** — five of its six
  deliverables from the published guide, the rotation half as `D-132` (filed as `FR-31`); see `app/foundation-requests/FR-30-capability-control-contract.md`
  §8.⟩ ⟨**AND `D-132` CLOSED UPSTREAM `2026-12-24`** — `0.6.0` ships the trigger (`FR-31` §8); the Status annotation above is the
  reading this line now rests on.⟩
- **Scope:** ONE new process — the bridge the host spawns for the `gnosis` service — plus the exact edits its arrival forces in
  this app's two service declarations, the operator's `provident-services.json`, the deployment helper (`scripts/lib.mjs`), and
  the two batteries whose transport it replaces. It authors no engine route, no framework feature and no package change.
- **The layer of every claim is stated (`RCA-12`).** This file distinguishes four surfaces and never lets one stand for another:
  **BRIDGE-NODE** (the bridge driven as a standalone process, no Electron, no renderer), **HOST/ENVELOPE** (the app's own main
  process driving the host's door — the shape `verify:engine-lifecycle` measures today), **ASSEMBLED-HOST** (the Electron app
  booted over stdio: host + supervisor + bridge + engine, no renderer), and **APP/LIVE** (the deployed app with its window, session
  and panel). §8.4 says exactly what each class can and cannot prove.
- **Citations.** `main.mjs` = `app/node_modules/provident-electron/dist/main/main.mjs` on the **installed** `0.5.0`
  (`sha256 bffc19652a29cf449e469987f5bbab4f4c96a9f0e62000cbe85263ff7b487b01`, re-taken this pass; the same hash is recorded in
  `app/DEFECTS.md`, `D-116`'s `RE-TAKEN 2026-12-23` annotation — THE ID IS THE AUTHORITY, the `:<line>` would drift with every insertion).
  ⟨**RE-READ `2026-12-24` — THE INSTALLED PACKAGE IS NOW `0.6.0`, AND EVERY `file:line` ABOVE IS A `0.5.x` ADDRESS.** `0.6.0` was
  ADOPTED from the published package (pack sha256 `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, 27 entries,
  1,795,588 B, `gitHead` `e13be2f0`; `app/package.json` `^0.6.0`; installed `package.json` `0.6.0`; `npm run deploy` ran from the
  published package and the composed bundle reports `0.6.0` at `app/runtime/main/main.mjs:34272`, which is byte-identical to the
  installed `dist/main/main.mjs`, `sha256 9b9450687c4fb5a50550f6bc3aded71f7e7675acfcbb20aabd64137fc6062df4`). The `main.mjs`
  citations in THIS file were not re-taken in this pass and **none of them may be carried forward by arithmetic**: the release
  moved five cited addresses by five different amounts (**`+476`** `capture.mode` `:39426/:39427` → `:39902/:39903`; **`+528`**
  `IPC_SERVICE_STATUS` `:57068` → `:57596`; **`+533`** `stopServicesThenExit` `:57403/:57408` → `:57936/:57941`; **`+493`**
  `createStopThenExit` `:41571` → `:42064`; **`+481`** `stopAllServices` `:40926` → `:41407`) — so each address here is re-read
  against the installed `0.6.0` when this unit is designed, never shifted. **The guide citations are unaffected** (`docs/guides/`
  is published text; `capability-bridge.md` is byte-identical in `0.6.0`, and `services.md` gains the Rotate sentence at
  `:195-197`).⟩ `types.d.ts` = `app/node_modules/provident-electron/dist/types/types.d.ts`. `services.md` /
  `modules.md` = `app/node_modules/provident-electron/docs/guides/{services,modules}.md`. **A guide citation is the contract; a
  `main.mjs` citation is a reading of the shipped implementation and is labelled as such every time it is the only source.**
- **What may not be inferred from this file.** No design row here authorises code. Several questions this spec raises (§7) are
  answered *nowhere in the published guides*, and one of them (the capability encoding) means **a bridge cannot be written from
  the guides alone**. Those are handed to the foundation in §7 and held as `PAD` rows in §11; §9 states what this spec refuses to
  invent.

---

## 0. The architect's rulings (RULED — recorded here, not reopened)

> These five are the architect's, dated `2026-12-23`. This spec applies them; it does not re-derive or challenge them. Where a
> ruling has a consequence the readings force, the consequence is stated as a **REQUIRED CONSEQUENCE** (not a new ruling) and
> cites the reading that forces it.

**D-1 — RULED (recommended arm): the HOST SPAWNS THE BRIDGE (`mode: 'local'`); the bridge spawns/attaches the engine and holds the
engine's captured credential INSIDE ITSELF. `capture` therefore leaves this app's service declaration entirely — which also
removes the D-116 trap for us.**

- Applied in §2 (topology), §3 (the manifest), §5 (the credential), §10 (retirement).
- The trap removal is a reading, not a hope: the refusal is exactly `mode !== 'local' && (declaration.capture !== void 0 ||
  override?.capture !== void 0)` → `` `${name}:capture.mode` `` (`main.mjs:39426-39427`; as filed in `app/DEFECTS.md`, `D-116`), and with
  no `capture` on either side that condition cannot be satisfied. **`D-116`'s premise disappears on this declaration.**

**D-2 — RULED (recommended arm, and it follows from D-1): the fd3/fd4 CONTROL CHANNEL the host owns on a spawned service.**

- The coupling, stated plainly: **local spawn ⇒ fd3/fd4.** The host allocates five stdio slots, `['ignore','pipe','pipe','pipe','pipe']`,
  writes its JSON-line frames to the child's **fd3** and reads the child's acks from **fd4** (`main.mjs:40452-40461`,
  `:40534-40565`; the guide states the same at `services.md:179-181`). The loopback-socket arm
  (`controlEndpoint` + `bridgePublicKeys[]`, `services.md:179-186`) belongs to `mode:'remote'` and is therefore **out** by ruling.
  ⟨**ANNOTATED `2026-12-23` (`0.5.1`) — the arm is now DOCUMENTED as admissible, so this ruling is the CHOSEN arm, not the only
  one.** `docs/guides/capability-bridge.md:347-352`: *"**`mode:'remote'` + `auth:'host-capability'` is supported**. It requires the
  operator entry enabled/approved, a non-empty `controlPublicKeys[]`, and for the external arm a `controlEndpoint` and a non-empty
  `bridgePublicKeys[]` … `capture` and the operator's vault `auth` are **mutually exclusive** with the capability mode."* Two
  consequences, stated and not decided here: **(1)** the `mode:'remote'` arm is a legitimate alternative for **PAD-3**'s transport
  question (§10.2 / OQ-5) — §10.2 already shows `verify:gnosis`'s current transport *is* a remote redirect, so the arm D-2 rules out
  is the shape that battery already runs; **(2)** **the D-2 ruling STANDS** — `mode:'local'` + fd3/fd4 remains this app's arm — but it
  now rests on the architect's choice rather than on an unpublished alternative, and **the architect may revisit it** given the
  published admissibility. Nothing in this annotation reopens D-1 or D-2.⟩
- **The cost, stated:** we implement the bridge side of a documented protocol — read fd3, write fd4, handshake, ack in `seq`
  order, accept a fresh snapshot on every restart — rather than inventing a transport. The handshake's *frame grammar* is only
  partly documented (§7 OQ-2), so part of "documented" is documentation we do not have yet.

**D-3 — RULED: the DIRECT SPAWN is RETIRED when the bridge lands; one form, one path to test.** What must be true before the
retirement is safe is **§10.1**, in four parts: the bridge's red set green, the live leg green **through the bridge**, the
operator approval exercised, and the rollback shape recorded.

**D-4 — RULED (best fit, placeholder until the panel is exercised):** `audience: "astrographer-engine"`,
`scope: "astrographer:engine"`, `keyIdRef: "astrographer-engine-1"`. These are **identity strings** — they are compared for equality
against the operator's snapshot and nothing else; they name no host, no key and no file. **Changing any one of them changes the
policy digest and forces operator re-approval** (§3.3/§3.5): the digest is the SHA-256 of the canonical JSON of exactly
`{audience, scope, allowedModules (sorted-unique), keyIdRef}` (`main.mjs:37578-37586`, `:39415-39416`), and the standing
`policyDigest` is compared against that recomputation on every record build (`:39451`).

**D-5 — RULED (minimal necessary permissions):** `allowedModules` is **exactly the modules that call the engine today** —
`astrographer-gnosis` and `astrographer-retrieval` — **and nothing else.** Widening it is a later, justified change.

- The reading behind the list, **re-taken this pass** (`grep -n 'ctx.service(' app/modules/*/index.ts`, 15 hits in 3 files):
  **nine `request(` sites in `astrographer-gnosis`** (`:235` `/engine/status`, `:285`, `:343`, `:987` `/rag/stream?…`, `:1054`,
  `:1446`, `:2550` `/batch`, `:2582` `/batch`, `:2606` `/rag/query`) plus **one `state()` site** (`:257`), and **one `request(`
  site in `astrographer-retrieval`** (`:419` `/rag/query`). **Zero** in `astrographer-corpus`, `astrographer-shell` (the single hit
  there is a comment, `:214`), `astrographer-template`, `provident-editor-html`, `provident-editor-markdown`,
  `provident-graph-view`, `provident-stage`, `shared`.
- The order is already canonical: `"astrographer-gnosis" < "astrographer-retrieval"`, which the host requires (elements must be
  strictly ascending, `main.mjs:37624`).
- **REQUIRED CONSEQUENCE (not a ruling):** a capability runtime is keyed by **service name across modules** —
  `RUNTIMES.get(client.effective.name)` (`main.mjs:40695`) — and a second module whose effective config differs in
  audience/scope/keyIdRef/policyDigest/endpoint/mode/`lifecycle.command`/`lifecycle.args` is refused
  `capability-service-conflict` (`:40166-40177`, `:40699`). **So retrieval's declaration must carry the same mode, the same triple
  and the same bridge command+args as gnosis's**, or the second module cannot be a client of the one runtime D-5 names it in.
  Today retrieval declares the bare resolution — `services: [{ name: 'gnosis', endpoint: 'http://127.0.0.1:3788', methods:
  ['POST'] }]` (`app/modules/astrographer-retrieval/index.ts:828`) with **no `lifecycle` and no `auth`** — so as things stand it
  would (a) be refused as an incompatible client, and (b) send no capability at all. **Both declarations change in the same unit.**

---

## 1. Purpose — the claim, stated so it can fail

### 1.1 What the capability buys on the host→bridge leg (three falsifiable claims)

For every call a module makes through `ctx.service('gnosis').request(request, { invocation })`:

1. **Per-call identity.** The bridge receives a short-lived Ed25519 token minted by the host **from the live invocation handle**,
   carrying (as read from the installed bundle, `main.mjs:39803-39836`): `v, aud, scope, sub, module, roles[], kind, transport,
   sessionId?, iat, exp, jti, kid` — TTL ≤ 300 000 ms, `exp > now`, `iat ≤ now + 30 000 ms`, token ≤ 8 192 bytes
   (`:37522-37523`, `:37631-37640`). **Falsifier:** a request that presents no token, a tampered token, an expired token or a token
   whose `kid` the bridge's ring does not hold must be refused **at the bridge**, and the engine must see no request for it.
2. **Module attribution.** The same call names the calling module twice — inside the signed claims (`module`) and in
   `X-Provident-Module` — and the bridge refuses a module the operator's `allowedModules` does not name (`services.md:165-171`;
   `main.mjs:39452`). **Falsifier:** a capability for a module outside the allowlist reaching the engine.
3. **Revocation at sign-out.** The host revokes the subject `{kind:'session', value:<windowSessionId>}` with reason
   `session-ended` when the window session ends (`main.mjs:56704`), and a module release revokes `{kind:'module', …}` with reason
   `module-released` (the release's revoke is `main.mjs:40768`, inside `:40761-40772`); each revocation is retained for
   `CAPABILITY_MAX_TTL_MS + CAPABILITY_MAX_SKEW_MS` (= the token's own possible life, `:40157`, `:40884`) and pushed to the bridge
   as a `revoke` frame (`:40306-40314`, inside `sendSnapshot` `:40282-40316`).
   **Falsifier:** a capability whose `sessionId` (or `module`) was revoked **before** its `exp` getting an answer from the engine.

**And it buys one thing on the host leg that the direct spawn does not have:** the host itself refuses a call with **no live
invocation handle before signing** (`service-invocation-required`, `main.mjs:40792-40795`; `services.md:187-189`) — a listener, a
delivery or a client-half call reaches the service door with no principal at all, and is stopped before a token exists.

### 1.2 What it explicitly does NOT buy

- **The engine is still token-authenticated, and only that.** The engine verifies one `Authorization: Bearer <token>`; it knows
  no module, no audience, no scope and no session. Nothing in this spec asks it to.
- **The bridge hides that credential from modules.** After D-1 the engine's token is held **inside the bridge**; no module, no
  event, no `state()`, no `status()` row, no answer body and no log line may carry it (§5.6). Modules keep calling
  `ctx.service('gnosis')` exactly as today — the nine + one call sites gain an `{ invocation }` argument and nothing else.
- **The engine credential never crosses back to a module.** That is a rule, not an accident of the code: §5.6.
- **It is not module isolation, and the door is not a sandbox.** A module can still `fetch` the engine's port directly if it is
  handed one, exactly as `modules.md:633-634` states for the whole service door ("the door is **not a sandbox**: an undeclared
  `fetch` remains possible; the manifest review is the control"). A direct fetch carries no capability and is refused by the
  bridge like any other anonymous request — but a module that never used the door was never attributable in the first place.
- **It does not make attribution independently verifiable inside the engine.** The engine sees the BRIDGE as its one client. What
  the capability buys is that the bridge — the process that holds the engine's credential — knows *which module* a request came
  from and can refuse it. **Per-call identity is exactly as trustworthy as the bridge is**, and no more. (That is why the bridge
  is host-spawned, from a manifest the operator approves, §3.)

### 1.3 The custody change, stated because it is a real cost (not a feature)

**Today** the engine's credential is captured by the **host** (the supervisor's `captureWatcher`, `main.mjs:41127-41141`, injecting
at the door `:41400-41406`), i.e. it lives in the Electron main process. **After D-1** it lives in a child process we ship. What a
compromised bridge can do that today's app cannot: call the engine directly as the app, with no module identity in the path —
which is what a compromised main process does today. What it **cannot** do: mint a capability (the ring's private keys are
host-only in memory, `services.md:172-175`), provision itself into `allowedModules` (the policy file is the operator's, `:14-16`),
or reach another module's calls. This paragraph is the whole threat-model delta of the unit; §7 OQ-1 and §11 PAD-2 carry the parts
the readings cannot close.

---

## 2. Topology and the process model

### 2.1 The chain, in one line

```
module (main half)                     host (Electron main)                 bridge (spawned child)              engine
  ctx.service('gnosis')                  door: resolveInvocation            verifies capability               verifies one
    .request(req, { invocation })  ──►   signs Ed25519 capability     ──►   (aud/scope/module/kid/exp/        Bearer token
                                          (Authorization, module,           jti/revocation), then        ──►  (unchanged:
                                           correlation headers)            forwards with ITS token           src/auth.rs)
                                     ◄──   {status:'answered',code,body}  ◄── relays status + body verbatim  ◄──

  CONTROL CHANNEL (D-2), on the host↔bridge hop only:
      host  ──fd3──►  bridge   controlAuth (signed, nonce-bound), then policyUpdate,
                                provisionKey / overlapKey / retireKey, revoke
      host  ◄─fd4──   bridge   controlHello {connNonce} first, then one {seq, applied, error?} ack per frame
```

**One bearer token on each leg, and they are different tokens.** Host→bridge: an Ed25519 capability, per call, single-use. Bridge→engine:
the engine's own stdout-printed transport token, one per engine life. **Neither crosses to the other leg.**

### 2.2 Who spawns whom

| Hop | Who spawns | Evidence / constraint |
| --- | --- | --- |
| host → bridge | the host's capability runtime, from the declaration's `lifecycle` (`mode:'local'` is `lifecycle !== void 0`, `main.mjs:39423`), with five stdio slots for fd3/fd4 | `main.mjs:40451-40458`, `:40534-40565`; `services.md:176-186` |
| bridge → engine | the bridge, as its own child, with the engine's `--port` and its provider env | today's identical duty in the dev bridge: `app/scripts/gnosis-bridge.mjs:183`; the engine REFUSES `--port 0` (`:38-39`), so a port is allocated by whoever spawns it |
| runtime → process | **one** runtime per service — one process, one control connection, one key ring — with every consuming module reference-counted as a client; **no third spawner** | `services.md:176-178`; `main.mjs:40694-40715`, `:40755-40770` |

### 2.3 What the bridge owns (and what it therefore answers for)

1. **The engine child** — its spawn, its `cwd` (the declaration's `userData`, so the engine's store lands in the app's profile as
   today, `modules/astrographer-gnosis/index.ts:3109`), its `stop` (`sigterm` + the bridge's own grace, today
   `gnosis-bridge.mjs:203-206` calls `shutdown(code)` on the child's exit).
2. **The engine's stdout capture** — the frame `gnosis-server: transport token: ` (`gnosis-bridge.mjs:75`, `:195`) and, on a
   `--engine-port=auto` run, the `listening on http://127.0.0.1:<port>` line (`:196-198`). **Permanent, for the child's whole
   life** — the same duty the host performed under `capture` (`main.mjs:41127-41141`), now ours.
3. **The engine's readiness** — a bounded poll of `/engine/status` before the bridge answers `200` (today 80 × 250 ms,
   `gnosis-bridge.mjs:131-140`). The engine's `/engine/status` is exempt from its transport token
   (`modules/astrographer-gnosis/index.ts:3110-3111`), which is why the bridge's own readiness route can be the same path (§2.6).
4. **Its token** — held in a closure, never persisted, never logged, never framed to the host (§5).
5. **The control channel** — fd3 in, fd4 out: `controlHello {connNonce}` → `controlAuth` → the policy/key/revocation snapshot,
   acked in `seq` order (`services.md:179-186`; `main.mjs:39957-40010`, `:40282-40316`).

### 2.4 The port arrangement (unchanged, for a reason that survives the migration)

The bridge **listens on 3788** — the declared endpoint `http://127.0.0.1:3788` (`modules/astrographer-gnosis/index.ts:3134`) — and
the engine sits one port behind it (**3789** by default, or a bridge-allocated free port on `--engine-port=auto`,
`gnosis-bridge.mjs:37`, `:49`).

The gnosis module already argues the fixed port: `port: {from:'allocated'}` is **per module**, so a host-allocated `${PORT}` on one
declaration would strand the second declarer on a dead endpoint and mint a second engine store
(`modules/astrographer-gnosis/index.ts:3104-3108`). Under D-1 the same fact holds for a second, stronger reason: the runtime is
**keyed by service name** and `compatible()` compares the effective **endpoint** (`main.mjs:40171`), so two modules resolving one
service must agree on the port by construction. **No `port` member; the bridge binds 3788.**

### 2.5 The route table = the measured set of routes this app reaches today

The bridge is an **allowlist**, not a general proxy — the same posture as today's dev bridge, whose table was written to forward
exactly this app's routes (`gnosis-bridge.mjs:2-10`). The set below is re-taken this pass from the module's own path literals and
checks word for word against that table (the dev bridge was built to serve this app and nothing else):

| Route | Match | Reached by |
| --- | --- | --- |
| `/engine/status` | exact | `:235` (status), and the host's readiness probe (§2.6) |
| `/rag/query` | prefix | `:2606`, retrieval `:419` |
| `/rag/stream?…` | prefix | `:987` (the module buffers the frames itself — "no half-open stream crosses the door", `:866-869`) |
| `/documents`, `/documents/…` | exact + prefix | the CRUD family |
| `/wikis`, `/wikis/…` | exact + prefix | the wiki family |
| `/graph/facts` | exact | E1c's one fact write (`gnosis-bridge.mjs:238-242`) |
| `/graph/facts/<key>/{update,delete}` | **exact regex** | ER2 (`gnosis-bridge.mjs:227`, `:243-244`) |
| `/batch` | exact | the batch preview (`:2550`, `:2582`) |

**Exact-vs-prefix is part of the contract, not a style:** a `/batch` prefix would wave through `/batches`, `/batch/`, `/batch?…`
and any sibling the engine later serves (`gnosis-bridge.mjs:228-232`), and a `/graph/facts` prefix would forward
`/graph/facts/merge`, a contract row nothing here consumes (`:238-242`). Everything else answers `404`
`bridge_path_refused` (`:245-248`) — a word the app **already** treats as the transport host speaking, not the engine
(`modules/astrographer-gnosis/index.ts:321-329`).

### 2.6 The readiness route, and why it carries no capability

**The host's readiness probe sends NO headers.** `probeHttp` fetches `new URL(ready.path, endpoint)` with no capability and no
module header (`main.mjs:40634-40650`, called at `:40625-40632`). Therefore the bridge's readiness route **must** be answered
without one, or every boot ends `service-unreachable` (`:40622-40632`).

The bridge therefore exempts **exactly the declared `ready.path`** — today `/engine/status`
(`modules/astrographer-gnosis/index.ts:3153`) — from capability verification, and proxies it to the engine's own unauthenticated
route. This is not a hole we are opening: the engine's `/engine/status` is already unauthenticated (`:3110-3111`), so the exempt
route exposes nothing the engine does not already expose directly on its own port.

**Do not move `ready.path` to a bridge-invented route.** Any change to the lifecycle moves the effective-config digest
(`normalizeLifecycle`, `main.mjs:39538-39553`, folded into the digest at `:39480`) and forces a re-approval for no gain.

### 2.7 The `/batch` admission is inherited, not dropped

The dev bridge carries a pure admission decision for the engine's **commit** surface — `/batch` is the one place a client speaks to
the engine without passing a module, so the bridge must decide; the arm is **OFF by default**, admits only an explicit
`payload.dryRun === true`, and the opt-in is `PROVIDENT_ALLOW_BATCH_COMMIT=1` with one spelling (`app/scripts/bridge-admission.mjs:1-30`).
**Under D-1 the production bridge is that same place.** The rules to carry, unchanged:

- the decision is `import { batchAdmission } from './bridge-admission.mjs'` — **not re-implemented** (the module exists so the rule
  is measurable twice, `bridge-admission.mjs:6-9`);
- the refusal word stays `bridge_commit_refused` (403) and keeps naming the env;
- the method check comes first (405 `bridge_method_refused`).

**The admission's *switch* moves, and that is a re-approval event:** the bridge's env is part of the digest-covered lifecycle
(`main.mjs:39538-39553`), so enabling commits is an operator edit of `lifecycle.env` (or the override's `env`), not a battery's
private export. Its default — off — is what production gets.

---

## 3. The declaration and the policy

### 3.1 The manifest request (a CLOSED request: three members, no more)

`modules/astrographer-gnosis/index.ts:3132-3157` becomes (the changed members only):

```jsonc
services: [{
  name: 'gnosis',
  endpoint: 'http://127.0.0.1:3788',
  methods: ['GET', 'POST'],
  auth: 'host-capability',
  capability: {                                   // D-4's triple — identity strings only
    audience: 'astrographer-engine',
    scope: 'astrographer:engine',
    keyIdRef: 'astrographer-engine-1',
  },
  lifecycle: {
    command: "<absolute POSIX path to the app's node binary>",   // the BRIDGE now, not the engine
    args: ["<absolute POSIX path to the production bridge>", "--port", "3788", "--engine-port", "3789"],
    cwd: 'userData',
    env: { /* the three GNOSIS_SERVER_OLLAMA_* values move here, forwarded by the bridge */ },
    ready: { probe: 'http', path: '/engine/status', timeoutMs: 15000 },
    stop: 'sigterm',
    restart: { max: 2, backoffMs: 500 },
  },
}]
```

Rules this shape obeys, each with its reading:

- **Exactly `{audience, scope, keyIdRef}`.** Any fourth member is refused by name (`capability.<key>`,
  `main.mjs:37595-37604`), and `policyDigest`/`allowedModules` in a manifest is a self-proof the host refuses
  (`services.md:165-166`).
- **No `capture` beside the mode** — `auth` + `capture` is `` `${name}:auth` `` (`main.mjs:37830`; `services.md:166`).
- **No operator `auth` in the override beside the mode** — `` `${name}:auth` `` (`main.mjs:39439`).
- **`auth` without `capability` is `` `${name}:capability.mode` ``** (`main.mjs:37834-37835`), and capability mode requires a
  conforming module name (`^[a-z][a-z0-9-]{0,63}$`, `:37527`, `:37831`).
- **`lifecycle` is what makes it `local`** (`main.mjs:39423`); without it the mode is `remote` and the external arm's gate
  (`controlEndpoint` + `bridgePublicKeys[]`) applies (`:39457`).
- **The engine's provider env moves to the bridge's lifecycle** and the bridge forwards it to the engine child. Today those three
  values sit on the engine's own lifecycle (`modules/astrographer-gnosis/index.ts:3148-3152`) because the host spawns the engine;
  after D-1 the engine is the bridge's child, so the values must reach the bridge. The comment that explains *why* the timeout is
  bounded before the token is printed (`:3146-3147`, `D-43`) applies verbatim to the bridge's own spawn.

### 3.2 The operator's policy snapshot — one per SERVICE, additively beside `services`

`<userData>/provident-services.json`, after the panel's `Approve capability` (`services.md:143-163`, `:190-193`):

```jsonc
{
  "version": 1,                                  // preserved, never rebuilt (scripts/lib.mjs:229-233)
  "services": {
    "astrographer-gnosis": {
      "gnosis": {
        "enabled": true,
        // NOTE: no "override": { "capture": … } — it is REFUSED in capability mode (main.mjs:39439). See §3.6.
        "approved": "<the host's effective-config digest, re-captured after the declaration changed>"
      }
    }
  },
  "capabilityPolicies": {
    "services": {
      "gnosis": {
        "audience": "astrographer-engine",
        "scope": "astrographer:engine",
        "keyIdRef": "astrographer-engine-1",
        "allowedModules": ["astrographer-gnosis", "astrographer-retrieval"],   // D-5, strictly ascending
        "policyDigest": "<host-computed: sha256 of the canonical policy JSON>",
        "approvedAt": "…", "approvedBy": "…"
      }
    },
    "_control": {
      "gnosis": {
        "controlPublicKeys": [{ "kid": "control-gnosis-…", "publicKey": "-----BEGIN PUBLIC KEY-----\n…",
                                "notBefore": "…", "approvedBy": "…", "approvedAt": "…" }]
        // controlEndpoint / bridgePublicKeys: ABSENT — the local arm, by D-2
      }
    }
  }
}
```

- The snapshot is keyed by **service name only** (`capabilityPolicies.services[declaration.name]`, `main.mjs:39443`) — every
  consuming module shares one policy; that is what makes D-5's two names one allowlist and not two.
- Member grammar: exactly `{audience, scope, keyIdRef, allowedModules, policyDigest, approvedAt, approvedBy}`
  (`main.mjs:37606-37628`); `allowedModules` 1..64 names matching `^[a-z][a-z0-9-]{0,63}$`, no duplicates, **strictly ascending**
  (`:37616-37625`; `services.md:170-171`); `policyDigest` is 64 lowercase hex (`:37626`).

### 3.3 TWO digests, two approvals — do not conflate them

| Digest | Over what | Who computes it | Where it is compared |
| --- | --- | --- | --- |
| the **effective-config digest** (`services[module][service].approved`) | `{module, service, mode, endpoint, pathPrefix?, headers?, methods, lifecycle (incl. env/ready/port), checks}` — and `auth`/`capture` when one stands (`main.mjs:39468-39482`) | the host | `approval = entry.approved === digest ? 'approved' : 'approval-required'` (`:39482-39483`), logged with the digest (`:40978`) |
| the **capability policy digest** (`capabilityPolicies.services[service].policyDigest`) | **exactly** `{audience, scope, allowedModules (sorted-unique), keyIdRef}` (`main.mjs:37578-37586`, `:39415-39416`) | the host, at the panel's `approve` (`:39694-39701`) | recomputed on every record build; a mismatch is `policy-digest` (`:39451`) |

**The capability triple is NOT inside the effective-config digest**, and the policy snapshot is **not** inside the entry's
approval. Two independent approvals, and the migration (§10) needs **both** re-taken: the declaration changed (lifecycle,
endpoint role, `auth`) *and* a capability snapshot appears for the first time.

### 3.4 The control key: operator-provisioned, half-sealed

- `Provision control key` generates an Ed25519 pair **in main**, seals the private half in the vault under `control:<kid>`
  (`main.mjs:57104-57121`, the seal at `:57107`; the read side is `readControlKey: (kid) => vault.open('control:' + kid)` at
  `:56828`) and writes the public half into `capabilityPolicies._control[service].controlPublicKeys` (`withControlKey`,
  `:39719-39734`).
- The runtime loads the **newest active** key as its signer (`activeControlKey`, `:40213-40223`; `loadControlKey`, `:40263-40281`),
  so provisioning a fresh key then reloading moves the signer and leaves the older key for its overlap.
- Capability mode with **no** active control key is `approval-required` reason `control-key` (`:39456`), and a start that cannot
  load one fails `capability-control-unavailable` with `service-capability-unavailable {reason:'control-key'}`
  (`:40685-40690`).
- **Provisioning a control key does NOT change the policy digest** (it writes `_control`, not `services`, `:39719-39734`) — so it
  does not force re-approval of the capability policy. It is a separate operator act, and §7 OQ-1 is about how the bridge is
  supposed to learn the public half.

### 3.5 What forces re-approval

| Change | Digest that moves | Refusal / state we then see |
| --- | --- | --- |
| `audience`, `scope`, `keyIdRef` or `allowedModules` in the snapshot (including D-4's placeholders being replaced) | capability policy digest | `policy-digest` → state `approval-required`, log `service-capability-approval-required {reason:'policy-digest'}` (`main.mjs:39451`, `:40986-40990`) |
| the manifest's triple differing from the snapshot's | — (a mismatch, not a digest) | `policy-mismatch` (`:39455`) |
| a module not in `allowedModules` | — | `module-not-allowed` (`:39452`), **per module** (`services.md:169`) |
| no snapshot for the service | — | `policy-missing` (`:39447`) |
| a malformed snapshot | — | `policy-malformed` (`:39450`) |
| no active control public key | — | `control-key` (`:39456`) |
| **any** lifecycle/endpoint/method/env/check change (the bridge instead of the engine, the provider env moving, a new `ready.path`) | effective-config digest | `approval-required` + the host's own `service-approval-required {digest}` line (`:40978`) |
| rotating kids **inside** the ring (same `keyIdRef`) | **none** | `services.md:172-175`: `keyIdRef` is the stable ring id the digest covers |
| provisioning a new control key | **none** | §3.4 |

A service whose record is refused outright — e.g. a standing `override.capture` beside the mode — is dropped **before a record
exists**: one `service-config-refused` log line (`main.mjs:41472`, `:40956`), **no `service-*` event**, no state. That is D-116's
shape one field over, and §3.6 is how we do not walk into it.

### 3.6 What the migration must REMOVE from the standing policy file

`app/profile-engine/provident-services.json:3-19` currently carries exactly what capability mode refuses:

```json
"services": { "astrographer-gnosis": { "gnosis": {
  "enabled": true,
  "override": { "capture": { "from": "stdout", "prefix": "gnosis-server: transport token: ",
                             "header": "Authorization", "scheme": "Bearer" } },
  "approved": "def012ca…" } } }
```

**`override.capture` must go**, or the record is refused with `` `gnosis:auth` `` (`main.mjs:39439`) before the service can say
anything (§3.5's last paragraph). The same field is written today by `scripts/lib.mjs`'s `approveService` for the
`verify:engine-lifecycle` battery (`scripts/verify-engine-lifecycle.mjs:49-55`) — that call site dies with the direct spawn (§10.2).

---

## 4. The verification contract inside the bridge

### 4.1 The three headers, and which one is authoritative

| Header | Set by the host as | Authoritative? |
| --- | --- | --- |
| `Authorization: Bearer <capability>` | `authorization: 'Bearer ' + issued.token` (`main.mjs:40823`) | **yes** — the only trust root on this leg |
| `X-Provident-Module: <module>` | `[CAPABILITY_MODULE_HEADER]: module` (`:40824`) | **no.** It is the same variable the token's `module` claim was signed from (`:40815`, `:40824`), so agreement is not independent evidence. The bridge reads it as a *cross-check against a mangled request*, never as the identity. |
| `X-Provident-Correlation: <id>` | `[CAPABILITY_CORRELATION_HEADER]: invocation.correlationId` (`:40825`) | **no** — audit-only (`services.md:187`). It is logged on both legs (§4.4) and never authorises anything. |

### 4.2 The order, and the reason each step sits where it does

The bridge answers **before** it forwards. Ordered so that no unverified value is ever trusted and the cheapest rejection comes first:

1. **Route admission** — method + path against §2.5; else `404 bridge_path_refused` / `405 bridge_method_refused`.
   *(Before any parsing: an unproxied route must not be able to consume verification work.)*
2. **Body bound** — refuse a request body over the bound (§4.3) before reading the rest.
3. **Header shape** — exactly one `Authorization`, scheme `Bearer` (case-insensitive), token 1..8 192 bytes, base64url-only
   (`^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$`; no padding — the host's encoder emits none, `main.mjs:37551-37568`).
   Else `401 bridge_capability_refused {reason:'malformed'}`.
4. **Decode** header and claims as canonical JSON from the two base64url segments (§4.6 says exactly what is *not* re-derived:
   the base64url spelling of the bytes). Else `401 … {reason:'malformed'}`.
5. **Header claims** — `alg === 'Ed25519'`, `kid` a non-empty string (`:39816`). Else `401 … {reason:'malformed'}`.
6. **`kid` known** — the kid must be in the key set the control channel most recently provisioned. Else
   `401 … {reason:'unknown-kid'}`. *(Before the signature: you cannot verify against a key you do not hold.)*
7. **Signature** — Ed25519 over the ASCII signing input `base64url(header) + '.' + base64url(claims)`, verified against that key's
   SPKI PEM (`:37569-37573`; the host's own use of the same call shape is `:40346-40353`). Else `401 … {reason:'signature'}`.
   *(Nothing below this line may read a claim.)*
8. **Claim checks** — `v === 1`; `aud === policy.audience`; `scope === policy.scope`; `iat`/`exp` integers; `exp > iat`;
   `exp - iat ≤ 300000`; `exp > now`; `iat ≤ now + 30000` (`:37631-37640`, `:39832-39833`). Failures answer
   `401 … {reason:'expired'}` (the time arms) or `{reason:'claims'}` (the rest).
9. **Module** — `X-Provident-Module` present and equal to `claims.module` (else `401 … {reason:'module'}`), **and**
   `claims.module` ∈ `policy.allowedModules` (else `403 … {reason:'module-not-allowed'}`). *(The allowlist is checked after the
   signature, because the module name in an unsigned body is not evidence.)*
10. **Revocation** — `jti` not in the revoked set; `{kind:'module', value:claims.module}` and, when present,
    `{kind:'session', value:claims.sessionId}` not revoked-and-unexpired (`retainUntil`, `:40884`, `:40888-40896`). Else
    `401 … {reason:'revoked'}`.
11. **Forward** to the engine on the same path with **its own** `Authorization: Bearer <engine token>`, the same `content-type`,
    and `X-Provident-Correlation` echoed (engine-side observability; nothing else from this leg is forwarded — **the capability is
    consumed here and never passed on**, so the engine never sees it).
12. **Relay** the engine's status and body verbatim, bounded (§4.3).

### 4.2a The ARM names and the WIRE names — the code ships the guide's arms, and the `reason` words are the host's (`2026-12-24`, reconciliation)

**This spec was the drifting document here, and the code is right.** §4.2/§6/§8.2 write a capability failure as a
`reason` word taken from the **host's** vocabulary (`malformed`, `unknown-kid`, `signature`, `expired`, `claims`, `module`,
`module-not-allowed`, `revoked` — `main.mjs`'s own 401/403 reasons), while the published contract a bridge author reads names
the failure by the **arm** that fires (`capability-bridge.md` §2.4's bound table and §3's strict order: `size`, `shape`, `parse`,
`header`, `version`, `key`, `signature`, `audience`/`scope`, `module`, and the time arms `exp<=iat`, `ttl`, `expired`,
`iat-skew`). The shipped verifier (`app/scripts/bridge-capability.mjs`, Unit 1) answers the **guide's arms** — `{ok:false, refusal,
step}` — because that is the published contract, and it does **not** rename them. **The mapping below is ADOPTED, not a code
change**: a bridge maps the arm it got to the wire word the caller sees, at its answer boundary. Row `SB-CAP-*` assertions quote
arms; §4.3/§6's `reason` values are the wire.

| arm (guide §2.4/§3; the verifier's `refusal`) | what it refuses | §4.2 step | wire `reason` (§4.3/§6) |
| --- | --- | --- | --- |
| `size` | raw token over 8 192 UTF-8 bytes, measured **before** decode | 3 (size limb) | `malformed` |
| `shape` | not three non-empty segments; a non-base64url character; `=`/padding; a signature segment that is not 86 characters | 3 | `malformed` |
| `parse` | a segment that is not the canonical JSON **spelling** of what it decodes to (key order, whitespace, escapes, duplicate keys, unknown or mistyped members, a lone surrogate, a non-finite number) | 4 | `malformed` |
| `header` | header ≠ `{alg,kid}` with `alg` **pinned** `Ed25519`, or `header.kid ≠ claims.kid` | 5 | `malformed` |
| `version` | `v !== 1` (the schema gate; a future claim set bumps it) | 8 (`v === 1`) | `claims` |
| `key` | the `kid` is unknown to the ring, retired, before `notBefore`, or past `notAfter`/`overlapUntil` (`unknown-kid` is the wire's only word for the whole arm — a retired or out-of-window kid answers it too) | 6 | `unknown-kid` |
| `signature` | the Ed25519 verify over the exact signing input fails | 7 | `signature` |
| `audience` | `aud` ≠ the configured audience, **or** `scope` ≠ the configured scope (one arm, both limbs) | 8 | `claims` |
| `module` | `claims.module` ≠ `X-Provident-Module`, **or** ∉ `allowedModules` (one arm, both limbs) | 9 | `module` (401) / `module-not-allowed` (403) — the bridge's answer shape splits the limbs |
| `exp<=iat` | `exp - iat <= 0` | 8 (time) | `expired` |
| `ttl` | `exp - iat > 300 000` | 8 (time) | `expired` |
| `expired` | `exp <= now` — **strict**, `now === exp` is already expired | 8 (time) | `expired` |
| `iat-skew` | `iat > now + 30 000` (an OLD `iat` is not a failure) | 8 (time) | `expired` |
| *(no arm — step 11 is STATE)* | `jti` replay and retained revocations: the caller holds this, never the pure function | 10 | `revoked` |

**Two consequences, stated so a later reader does not "fix" the code back into drift.** (1) A row that asserts an arm
(`refusal=ttl`) is asserting the **guide's** word, and the wire word for it is `expired` — both are correct, in their layers.
(2) §6's table is the **bridge's** answer table, so a bridge built on this verifier maps arms to its `reason` values with the
table above; the spec's `★` rows keep their wire words.

### 4.3 The answer shapes

The bridge's own family is `bridge_*` — the family this app already classifies as "a body the TRANSPORT HOST wrote is not the
engine's voice" (`modules/astrographer-gnosis/index.ts:321-329`, where `bridge_path_refused`, `bridge_unreachable`,
`bridge_commit_refused`, `bridge_method_refused` are carried as `engine-unavailable` + `engineCode`). No new family is invented;
the new members join it.

| Status | Body | When |
| --- | --- | --- |
| `401` | `{"code":"bridge_capability_refused","reason":"<malformed\|unknown-kid\|signature\|expired\|claims\|module\|revoked>"}` | the caller is not who it says, or the capability no longer stands |
| `403` | `{"code":"bridge_capability_refused","reason":"module-not-allowed"}` | authenticated, and not permitted |
| `403` | `{"code":"bridge_commit_refused", …}` | §2.7's admission |
| `404` / `405` | `{"code":"bridge_path_refused"}` / `{"code":"bridge_method_refused"}` | §2.5 |
| `413` | `{"code":"bridge_body_refused","message":…}` | a body over the bound |

**Why `401`/`403` and not one word:** `services.md:187-189` fixes the 401 as "the bridge's own **401 is the answer** (`code: 401`),
which a consumer maps to unauthenticated". Our consumer maps **status 401** to *the engine's auth tier*
(`modules/astrographer-gnosis/index.ts:308-319` — "the auth tier is decided by the status too"). So a 401 carrying
`bridge_capability_refused` would be read, by our own module, as "the engine refused at its auth tier" — a false sentence naming
the wrong party. **REQUIRED CONSEQUENCE (host-side, one line):** `gnosisEngineRefusal` must test the body's `code` for the
`bridge_*` family **before** its status-401 arm — the same precedence its own `BATCH_HOST_CODES` arm already asks for
(`:321-330`). That is a module change inside an already-ruled class (`engine-unavailable` + `engineCode`, FEATURE-MATRIX §2a(v)),
and the `§2a` row for the two new words is **owed by the tracker owner**, not written here.

**Bounds.** The host's door allows a 10 s request (`REQUEST_TIMEOUT_MS`, `main.mjs:40154`) and a 1 MiB answer
(`BODY_LIMIT`, `:40155`) and refuses a redirect (`:40837-40839`). The bridge must therefore: bound its **request** body at 1 MiB
(refusing what the door would refuse), bound the **engine's** answer at 1 MiB (relaying `bridge_body_refused` rather than
truncating), follow **no** redirect from the engine, and answer inside the door's 10 s — pinned at **8 s** for the engine leg so
the bridge answers a named body instead of letting the door answer `service-timeout`.

### 4.4 Correlation on both legs

One `X-Provident-Correlation` value per call enters and must be greppable end to end. The bridge logs, per request it *forwards*:

```
[bridge] capability-ok correlation=<id> module=<module> method=<M> path=<p> jti=<jti> kid=<kid> ttl=<exp-iat>ms
[bridge] engine-request correlation=<id> engine=<port> status=<code> ms=<n>
```

and per request it *refuses*: `[bridge] capability-refused correlation=<id> reason=<name> module-header=<value|->`.
The `X-Provident-Correlation` header is echoed to the engine so the engine's own logs (where it keeps them) carry the same id. The
correlation id is **not** trusted for identity, and its absence is not a refusal: the host always sends one
(`main.mjs:40825`), so a missing one is a `malformed` shape of the *header set*, not an authorisation fact — §6 says so explicitly.

### 4.5 Redaction — and the host will NOT do it for us

- **The capability is never logged, never put in an error body, never echoed.** The log lines above name `jti`/`kid`/`ttl`, never
  the token; no refusal body repeats the presented token or a segment of it.
- **The engine token is never logged, never answered, never framed.** §5.6.
- **The host does not scrub the bridge's stdout/stderr in capability mode.** The supervisor's redaction is a `capture`-era feature:
  the capability runtime's `pushLog` truncates and stores, and redacts nothing (`main.mjs:40178-40184`), while the lifecycle
  supervisor's `pushLog2` is the one that splits on `record2.token` (`:41004`) — and in capability mode there is no capture and
  therefore no token to split on. **Whatever the bridge prints, the operator reads.** That is a bridge obligation, and it is a row
  (§8, SB-U-12).

### 4.6 Non-canonical trailing pad bits: **ACCEPTED, deliberately** — the one documented divergence (`2026-12-24`, ruling)

Base64url spends six bits per character, so a segment whose last group is short carries unused **pad bits**: the published
86-character signature segment encodes 64 bytes, which leaves its final character with two significant bits and four pad bits —
**sixteen spellings decode to the same 64 signature bytes**, and only one of them is what the canonical encoder emits. The
verifier **accepts such a variant instead of policing the spelling**, and it does so on purpose, for three reasons:

- **The host's own shape check admits it.** The installed package's base64url admission is an *alphabet* test — `/^[A-Za-z0-9_-]*$/`
  (`main.mjs:12604`), applied through `isValidBase64URL` (`:13616-13622`) — never a re-encode. A token presenting a pad-bit
  variant is therefore a token the host could legitimately issue, and §4.2 step 3's family regex admits it for the same reason.
- **Nothing about it differs in meaning.** The decoded signature bytes are identical and every claim — `v`, `aud`, `scope`,
  `sub`, `module`, `roles`, `kind`, `transport`, `sessionId`, `iat`, `exp`, `jti`, `kid` — is identical, because the variant is a
  different *spelling* of the same bytes. It authorises exactly what the canonical spelling authorises; it is not a second token.
- **A verifier stricter than the issuer would be the defect.** Refusing it would reject a host-minted capability for a reason the
  host would never learn, and every rejection would surface as a bare `401` with no cause (guide `:336-337`). Step 4 therefore
  refuses a segment only when it is not the canonical JSON **text** of what it decodes to — never because its base64url
  *spelling* is non-canonical. What stays refused is unchanged: `=`/padding and any non-alphabet character (step 3, `:30-32`),
  because those are spellings the host's encoder never emits at all.

**Pinned, not accidental:** row **SB-CAP-20** (`app/scripts/verify-bridge-capability-unit.mjs`) constructs the variant — the
published vector's signature segment with only its pad nibble moved — and asserts all three halves of the choice: it is a
**different 541-byte token whose signature segment decodes to the same 64 bytes**, it **verifies** (`ok`), and it yields the
**same claims object** byte for byte. The module carries the same rule as a documented divergence in its header
(`scripts/bridge-capability.mjs`, "NOT the trailing PAD BITS"), so a reader of the code meets the reason where the choice is.

---

## 5. The engine leg

### 5.1 Ownership

The engine is the bridge's child: same `cwd` (`userData`), same fixed port arrangement (§2.4), same provider env forwarded by the
bridge (§3.1), and the bridge reaps it (today's `shutdown(code)` on the child's exit, `gnosis-bridge.mjs:203-206`; its `SIGTERM`
grace then `SIGKILL`, `:145-153`, is the same inverse the host applies to a service it spawns, `services.md:53-56`).

### 5.2 The engine's credential — captured, held, used, never surfaced

- **Captured** from the frame `gnosis-server: transport token: ` on the child's stdout, for the child's whole life
  (`gnosis-bridge.mjs:75`, `:187-201`). The engine prints it **before it binds** (`modules/astrographer-gnosis/index.ts:3113-3117`;
  `D-43`'s provider-before-token note at `gnosis-bridge.mjs:67-70`), so the capture cannot be a readiness gate — the bridge waits
  for both, independently.
- **Held** in a closure variable. Not persisted, not in argv, not in the bridge's env, not in any fd4 frame (the acks carry
  `{seq, applied, error?}` only, `main.mjs:39939-39955`), not in the control snapshot (the bridge only *sends* hello/acks).
- **Used** as `Authorization: Bearer <token>` on every engine request — the same injection the host performed under `capture`
  (`main.mjs:41400-41406`).
- **Never surfaced** — see §5.6.

### 5.3 Readiness on both ends

Two gates, and they are not the same gate:

1. **The engine is up** — the bridge polls the engine's `/engine/status` (unauthenticated, §2.3) until it answers, bounded
   (today 20 s, `gnosis-bridge.mjs:131-140`), **and** the token frame has arrived. Either missing → the bridge exits non-zero
   (today: "the engine did not bind (or printed no token frame)", `:209-213`).
2. **The bridge is up** — the host's own `ready.probe:'http'` fetches the declared path and requires `response.ok`
   (`main.mjs:40634-40650`, called at `:40625-40632`). Because the bridge proxies `/engine/status` only while its engine answers, this second gate is
   satisfied exactly when both hops are up. When it is not, the host itself sets the state to `unreachable` with reason
   `service-unreachable` and closes the control channel (`:40624-40627`), and the door then answers `service-unreachable`
   (`:40785`) — the bridge is never asked to describe its own state to a caller.

### 5.4 Bounded waits

| Wait | Bound | Whose | If it expires |
| --- | --- | --- | --- |
| the host's door, per request | 10 s (`main.mjs:40154`) | host | `service-timeout` to the module |
| the bridge's engine leg | **8 s (ours)**, chosen below the host's bound so the bridge, not the door, names the failure | bridge | `504 bridge_unreachable` (a `bridge_*` word the module already classes as engine-unavailable) |
| the engine's provider probe before it prints its token | 5 s (`modules/astrographer-gnosis/index.ts:3151`) | engine/bridge env | the token arrives late; the bridge's 20 s readiness bound covers it, then §5.3's exit |
| the host's readiness probe | 15 s (`modules/astrographer-gnosis/index.ts:3153`) | host | `service-unreachable` |
| the control handshake's own timers | 10 s default (`main.mjs:39899`) | host | `control-hello-timeout` / `control-auth-timeout` → `control-*` report → state `refused` |

### 5.5 The engine's `401` and the down arms

- **Engine `401`** — the engine did not accept our token. The bridge **relays the engine's own status and body verbatim**
  (`{code:'unauthenticated', message:…}` is the engine's own shape, `modules/astrographer-gnosis/index.ts:3114-3115`) and logs
  `[bridge] engine-refused correlation=<id> status=401`. It does **not** retry, does **not** re-capture (an engine prints its token
  once per life), and does **not** translate the status: the module's existing reader then answers `engine-unavailable` /
  `engineCode:'unauthenticated'` — the correct sentence, because the engine really did refuse at its auth tier.
- **Engine down before ready** — the bridge exits (§5.3); the host answers `service-unreachable` and closes the control channel
  (`main.mjs:40622-40632`).
- **Engine dies after ready** — the bridge must stop answering and exit with its child: the engine's death is the service's death,
  one lifecycle, one authority. **What the host then does is a synchronous cascade, and the order is in the code:** the child's
  exit handler closes the control channel **first** (`main.mjs:40515-40520`) — which fires the channel's `onClose` while the state
  is still `ready`/`starting`, producing `service-control-lost` (`reason:'control-pipe-closed'`) + a `service-refused` event
  (`:40359-40367`) — and only then assigns `state = 'exited'` and logs/emits `service-exited` (`:40521-40526`), after which
  `restart {max:2, backoffMs:500}` (`modules/astrographer-gnosis/index.ts:3155`) rebuilds the pair. **So a row asserts the pair
  `service-control-lost` + `service-exited` in that order** (and `service-exited` alone if the channel was already detached) —
  never a silent stop, and never a state that merely sits at `ready` (§8, SB-A-05).
- **Engine answers a redirect** — refused, never followed (mirroring the door's own rule, `main.mjs:40837-40839`).

### 5.6 The rule, stated as a rule

> **The engine's credential never crosses back to a module.** It is not in an answer body, not in a `state()`, not in a `status()`
> row, not in a log line, not in an event, not in a control frame, not in a file. Its only destination is the engine's own
> `Authorization` header.

This is the successor to the guarantee the framework makes for a declared `capture` ("the value never appears in a log, event,
`state()` or `status()` row", `services.md:51-53`) — a guarantee that **does not transfer automatically** to a bridge we write
(§4.5), which is exactly why it is a row (SB-U-12, SB-L-02).

---

## 6. Refusal and failure table

One row per case. **"Answer"** = what the caller sees; **"log"** = the line the answering layer writes; **"layer"** = who answers,
in §8.4's vocabulary. Cases marked ★ are the brief's mandatory set; the rest are forced by the readings. **⟨`2026-12-24`
— THE `reason` WORDS BELOW ARE THE WIRE, NOT THE ARMS.⟩** They are the **host's** vocabulary (`main.mjs`), which is what a
caller sees; the shipped verifier answers the **guide's arm names** and a bridge maps one to the other. The mapping is §4.2a,
and it is ADOPTED rather than a rename: the code matches the published contract (`capability-bridge.md` §2.4/§3), so this table's
`reason` column is the bridge's answer shape, never the verifier's `refusal`.

| # | Case | Answer | Log | Layer |
| --- | --- | --- | --- | --- |
| ★1 | **no live invocation handle** (a listener, a delivery, a client-half call with no window session) | `{status:'refused', reason:'service-invocation-required', subject:'gnosis'}` — **no HTTP request is made, nothing is signed** (`main.mjs:40792-40795`) | the host's `service-invocation-required` refusal (module log) — **the bridge logs nothing, because nothing arrives** | host door (@host leg) |
| ★2 | **bad signature** | `401 {"code":"bridge_capability_refused","reason":"signature"}` | `[bridge] capability-refused correlation=… reason=signature` | bridge (BRIDGE-NODE) |
| ★3 | **expired** (`exp <= now`) | `401 … {reason:'expired'}` | `… reason=expired` | bridge |
| ★4 | **unknown `kid`** | `401 … {reason:'unknown-kid'}` | `… reason=unknown-kid kid=<kid>` | bridge |
| ★5 | **module not in `allowedModules`** | `403 … {reason:'module-not-allowed'}` | `… reason=module-not-allowed module=<m>` | bridge |
| ★6 | **engine down** | **the bridge exits**; the caller's next request is the host's own refusal — `service-unreachable` (before ready) or `service-exited`/`service-start-failed` (after), with a restart queued | `[bridge] engine exited (<code>)`, then the host's `service-control-lost` and `service-exited` (that order, §5.5) | bridge (its own exit) + host supervision (the state) |
| ★7 | **engine `401`** | the engine's own `401` + body, relayed verbatim → the module answers `engine-unavailable` / `engineCode:'unauthenticated'` (`index.ts:308-319`) | `[bridge] engine-refused correlation=… status=401` + the module's own refusal log | bridge (relay) + module reader |
| ★8 | **malformed header** (absent / non-`Bearer` / non-base64url / >8 192 bytes) | `401 … {reason:'malformed'}` | `… reason=malformed header=<Authorization\|module\|correlation\|->` | bridge |
| ★9 | **oversized body** (>1 MiB) | `413 {"code":"bridge_body_refused"}` — the engine sees nothing | `[bridge] body-refused correlation=… bytes=<n>` | bridge |
| 10 | **capability revoked** (module released, or session ended before `exp`) | `401 … {reason:'revoked'}` | `… reason=revoked subject=<kind:value>` | bridge |
| 11 | **claims disagree** (`v`/`aud`/`scope`/TTL/skew, or header module ≠ `claims.module`) | `401 … {reason:'claims'}` or `{reason:'module'}` | `… reason=claims\|module` | bridge |
| 12 | **route not proxied** | `404 {"code":"bridge_path_refused"}` (`gnosis-bridge.mjs:245-248`) | `[bridge] path-refused method=<M> path=<p>` | bridge |
| 13 | **method not declared** | `405 {"code":"bridge_method_refused"}` | `… method-refused` | bridge |
| 14 | **`/batch` without an explicit preview** | `403 {"code":"bridge_commit_refused", …}` naming `PROVIDENT_ALLOW_BATCH_COMMIT` (`bridge-admission.mjs:17-28`) | `… commit-refused` | bridge |
| 15 | **engine slower than the bridge's 8 s** | `504 {"code":"bridge_unreachable"}` (the door's own 10 s never fires) | `[bridge] engine-timeout correlation=… ms=8000` | bridge |
| 16 | **the capability policy is not approved, no snapshot, wrong digest, malformed, or the module is not in it** | **no call reaches the bridge at all** — state `approval-required`, every call `service-approval-required` (`main.mjs:40786-40787`) | `service-capability-approval-required {module, service, reason}` (`:40986-40990`) | host door (@host leg) |
| 17 | **the standing entry still carries `override.capture` (or `auth`)** | **no record exists**: the service neither starts nor emits an event; calls answer as an unknown/refused service | one `service-config-refused {module, service, reason:'gnosis:auth'}` (`:40956`, `:39439`) | host supervisor (@host leg) — **this is the migration's own trap, §3.6** |
| 18 | **the capability control key cannot be loaded** | start fails; every call `service-start-failed`/`capability-control-unavailable` | `service-capability-unavailable {service, reason:'control-key'}` (`:40684-40690`) | host runtime (@host leg) |
| 19 | **the control handshake fails** (hello timeout, auth timeout, refused ack, oversize, malformed frame, duplicate hello) | state `refused` with the reason; the calls refuse | `service-control-*` with the reason (`:39958-40010`, `:40359-40367`) | host + bridge (the bridge must answer the frames) |

**Not in this table, on purpose:** "the engine rejects the capability" — impossible; the engine never sees one (§1.2). And "the
bridge rejects a request from a module that is not admitted at all" — impossible; a module's declaration is what mints the
client, and a module with no declaration has no `ctx.service('gnosis')` (`modules.md:624`).

---

## 7. Open questions to the foundation

> Each one is a question **the readings cannot answer**, with the exact place the answer would have to be. None of them is
> answered by this spec, and none is answered by inventing a shape.

> **⟨`2026-12-23` — THE RULING ON THIS SECTION.⟩** The questions below that the bundle-reading route cannot answer are no longer held
> open here: they are **FILED upstream** as `app/foundation-requests/FR-30-capability-control-contract.md` (P1), which asks for six
> publications — the capability encoding, the control-frame grammar, the key-distribution/rotation story, the complete refusal set,
> the bridge-is-a-script-or-module answer and the `mode:'remote'` answer. **OQ-1, OQ-2, OQ-3, OQ-4, OQ-5 and OQ-6 are carried there in
> full.** OQ-7 and OQ-8 stay local (they are consumer/operator-path questions, not contract publications). **The bridge is not
> implemented until FR-30's contract lands.** ⟨**ANSWERED `2026-12-23` (`0.5.1`) — the contract HAS landed.** `OQ-1`..`OQ-6` are answered by
> `node_modules/provident-electron/docs/guides/capability-bridge.md`; `OQ-7`/`OQ-8` remain local; and the **rotation half** of `OQ-1` is
> `D-132` (published, no trigger; **filed as `FR-31`**). The questions below are kept as filed, with their answers annotated in place.⟩
> ⟨**RE-STATUS `2026-12-24`**: the rotation half is **FIXED UPSTREAM (0.6.0, FR-31)** — the trigger is published and shipped
> (`services.md:195-197`; `main.mjs:57650-57654`, `:41328-41357`), so nothing in this section is held open on the foundation any
> more. **Acceptance B1–B3 are OURS and UNRUN.**⟩

**OQ-1 — How does a bridge learn the host's CONTROL verifying key(s), and how is a rotation of *that* key supposed to reach it?**
The guide puts `controlPublicKeys[]` in the operator's file and calls them "the host control keys the bridge verifies"
(`services.md:154-160`; the same reading in `types.d.ts:311-313`, "the host's control public key for the bridge to verify"), and
the handshake's first frame the bridge must accept is `controlAuth` — a capability signed with that key (`main.mjs:39844-39880`,
`:39988-40006`). **No distribution channel is named anywhere:** the spawn env is `RESERVED_ENV` + `lifecycle.env` + `PORT`
(`main.mjs:40437-40446`) and carries no key; the child's argv carries no key; and the snapshot that could carry one is sent only
**after** the `controlAuth` the key would authenticate (`:40282-40316`). The only ways left are (i) the bridge reads
`<userData>/provident-services.json` itself — which needs a path nothing passes it, (ii) the operator provisions the bridge's own
copy out of band, or (iii) the local arm is *intended* not to verify `controlAuth` at all, the fd3 pipe being the authentication.
**We cannot tell which.** (Note the asymmetry: the external arm's direction is documented — the host verifies the bridge's
`bridgePublicKeys[]` identity, `:40341-40358` — and nothing says the reverse is required.)

> **RULED `2026-12-23`:** not answered by the bundle-reading route — **filed as FR-30**; the bridge is not implemented until it lands.

**OQ-2 — What is the control channel's frame grammar?** The guide names `controlHello`, `controlAuth`, "the full policy/key/
revocation snapshot", `seq`-ordered acks, the nonce-binding string and its base64url-no-pad signature (`services.md:179-186`). It
does **not** name the snapshot's ops (`policyUpdate`, `provisionKey`, `overlapKey`, `retireKey`, `revoke`), their fields
(`policyDigest/audience/scope/allowedModules/keyIdRef`; `kid/alg/publicKey/notBefore/notAfter`; `subject/at/retainUntil/reason`),
the ack shape `{seq, applied, error?}`, or the 65 536-byte frame bound (`main.mjs:40282-40316`, `:39939-39955`, `:37525`). **A
bridge cannot be written from the guide alone.**

> **RULED `2026-12-23`:** not answered by the bundle-reading route — **filed as FR-30**; the bridge is not implemented until it lands.

**OQ-3 — What is the canonical capability encoding, and where is it published?** The guide says only that the host "signs a
short-lived Ed25519 capability per service request from the live invocation, and the bridge verifies it" (`services.md:130-132`).
The wire facts exist only in the bundle: the signing input is `base64url(canonicalJson(header)) + '.' + base64url(canonicalJson(claims))`
with base64url-no-pad (`main.mjs:37532-37575`), the header is `{alg:'Ed25519', kid}`, the claims are the thirteen named in §1.1
(twelve when the optional `sessionId` is absent), and the TTL/skew/size bounds are `300000`/`30000`/`8192` (`:37522-37523`). **Nothing in `docs/guides/*` states any of it.** For a bridge
author this is the unit's single hardest blocker: the encoding we would verify against is an implementation detail of the release,
not a published contract, and §9 forbids us from inventing one. → **PAD-2.**

> **RULED `2026-12-23`:** not answered by the bundle-reading route — **filed as FR-30**; the bridge is not implemented until it lands.

**OQ-4 — Is the guide's six-reason list of capability refusals complete?** `services.md:167-169` names `policy-missing`,
`policy-digest`, `module-not-allowed`, `policy-mismatch`, `control-key`, `control-endpoint`. The bundle also yields
`policy-request` and `policy-malformed` (`main.mjs:39446-39450`), `capability-service-conflict` (`:40699`),
`capability-control-unavailable` (`:40686`, `:40691`) and `service-capability-refused` (`:41472`). A consumer that maps refusals by
name (§6) needs the whole set.

**OQ-5 — Is `mode:'remote'` + `auth:'host-capability'` admissible *without* `capture`, and what exactly does the bridge owe the
loopback control endpoint?** The guide is silent (its §4 documents the remote arm only for the plain service door,
`services.md:85-99`). The bundle admits it: capability mode with `mode !== 'local'` sets `external`, and the gate is
`controlEndpoint !== undefined` **and** a non-empty `bridgePublicKeys[]`, else `control-endpoint` (`main.mjs:39440`, `:39456-39457`;
`types.d.ts:314-320`). **We are not taking this arm** (D-1/D-2) — but the answer's absence must be recorded, because §10.2 shows
`verify:gnosis`'s current transport *is* a remote redirect and must be re-shaped (PAD-3): either it becomes an external capability
client (needing both the endpoint and a bridge identity, and a control-speaking battery bridge), or it stops redirecting.

**OQ-6 — May a bridge be a module (a `handler(args, invocation)` body), or must it be a host-spawned script?** The readings say
**spawned script** — capability mode needs a `lifecycle` for the local arm (`main.mjs:39423`, `:39426`), the control channel is
`child.stdio[3]`/`[4]` of a spawned child (`:40451-40458`, `:40534-40565`), and a module's main half has neither an inherited fd3/fd4
nor a listen surface (the service door is egress-only, `modules.md:622-634`; `handler(args, invocation)` is the CALLER-side form,
`modules.md:646-655`). But the guide never says it, and "a module with a lifecycle" is not a shape the docs rule out. We need the
foundation's sentence, not our inference.

**OQ-7 — Where can a consumer helper observe the capability policy digest?** The effective-config digest is published in the
host's own refusal line and the app reads it that way (`service-approval-required {digest}`, `main.mjs:40978`, read by
`scripts/lib.mjs:269-274`, used by `approveService` at `:285`). **The capability-approval line carries no digest** — it logs
`{module, service, reason, message}` only (`main.mjs:40986-40990`) — and the digest surfaces only in the operator status row
(`:41540-41548`), behind an admin-gated IPC (`:57068`). So `approveService`'s precedent ("capture the HOST's own word, never
re-implement the digest", `scripts/lib.mjs:205-209`) has **no equivalent** for the capability policy: an unattended leg cannot
approve a capability policy without driving the panel's own preload member (`preload.cjs:329-336`), which is an operator act.
**Ask:** publish the digest in the refusal line (as the effective-config digest is), or confirm the panel is the only path. This
is the gate on row SB-A-01 and on §10.1(c). → **PAD-5.**

**OQ-8 — Is `services.policy` still "the one write"?** `services.md:118-119` says so ("`window.provident.services.policy({module,
service, action})` is the one write (`enable|disable|approve`)"), while §8 of the same guide adds two capability writes
(`:190-193`) and the preload exposes a third member, `services.capability` (`preload.cjs:329-336`; admin-gated in main,
`main.mjs:57095-57097`). The §6 sentence is stale. (Also worth a sentence in the guide: the capability approval and the entry's
`approved` digest are checked **independently** — `:40962`, `:39451` — so an approved capability over a stale entry digest still
starts nothing.)

> **ANSWERED `2026-12-23` (`0.5.1`) — THE CONTRACT PUBLISHED, AND THE ANSWERS ARE THESE.** The questions above stay as filed (they are
> what the readings could not settle); the publication settles them as follows, every citation into
> `node_modules/provident-electron/docs/guides/capability-bridge.md`:
> **OQ-1 — the control key and its rotation:** the **spawned** arm's `controlAuth` need not be verified — *"the fd3/fd4 descriptors are
> created by the host and are OS-private; **the pipe is the authentication** … a local bridge may verify it if it chooses, but it is not
> required to"* (`:284-289`); the external arm **must**, against operator-provisioned control public keys (`:290-293`). No key is passed
> by env/argv/`<userData>` (`:284-286`) — candidate (iii) of the question is the published answer for the local arm. **The rotation half
> is `D-132` (filed as `FR-31`).** ⟨**RE-ANSWERED `2026-12-24` (`0.6.0`)**: the rotation half is **FIXED UPSTREAM (FR-31)** — the
> receiving half has a SENDER (the admin-gated **Rotate capability key** act, `services.md:195-197`), so the answer this OQ needed is
> complete; **B1–B3 are ours and unrun**, and the Status annotation at the head of this file records the measured reason they are
> unreachable here until this unit exists.⟩
> **OQ-2 — the frame grammar:** `:184-278` in full (transports `:188-194`, handshake `:196-241`, the five ops `:248-254`, the ack `:245-246`,
> resync `:256-258`, failure vocabulary `:266-278`).
> **OQ-3 — the canonical encoding:** `:20-77` (canonical JSON, base64url-no-pad, the closed claim set, the contract bounds), the strict order
> `:79-106`, and the worked vector + recipe `:108-182`. *"It is not RFC 7515 compact JWS"* (`:9-10`).
> **OQ-4 — the refusal set is CLOSED and published, in LAYERS:** `:319-337` — eleven approval/start names (`:324-327`: ten names + the
> `service-capability-refused` event name), **thirteen** service-door names (`:329-332`), §5.4's control vocabulary (`:266-278`) and the
> bridge's `401` (`:336-337`).
> **OQ-5 — `mode:'remote'` + `host-capability`:** **supported** (`:347-352`), with `capture`/vault `auth` **mutually exclusive** with the
> mode; the bridge owes `bridgeKid`/`bridgeSignature` at `controlHello` and `controlAuth` verification (`:351-352`). **This makes `D-2`'s
> fd3/fd4 arm the CHOSEN arm rather than the only one — the ruling stands pending the architect (§0 D-2's annotation).**
> **OQ-6 — script or module:** a **host-spawned script** (or an external process on `controlEndpoint`) — *"it is never a module"*
> (`:341-345`).
> **OQ-7 and OQ-8 stay open** (the page does not touch the digest's refusal line or `services.policy`'s "one write" claim); `PAD-5` stands.

---

## 8. Rows and layer

### 8.1 Classes used here

| Class | What it drives | What it is **not** |
| --- | --- | --- |
| **BRIDGE-NODE** | the bridge as a standalone process: a harness writes the fd3 frames (hello→auth→snapshot), signs capabilities with a throwaway ring, and points the bridge at a fake engine | it is **not** the provident envelope (no module, no `ctx`), and **not** the app — a green here says nothing about the host's assembly |
| **@host leg** | the app booted over stdio, no renderer: the host's door + supervisor + the bridge + a real engine (the shape `verify:engine-lifecycle` already has) | not a window, not a panel, not the renderer |
| **ASSEMBLED-HOST** | the app plus the operator acts (panel IPC) and two admitted modules, still no renderer assertions | not a rendered/live reading |
| **APP/LIVE** | the deployed app with a live window, driven over CDP, through the MCP surface | the only class that sees what a user's call actually does |
| **BRIDGE-PURE** ⟨`2026-12-24`, added when Unit 1 landed (`HB-3`)⟩ | the capability verifier as **ONE total pure function** (`scripts/bridge-capability.mjs`), driven in node against the guide's **published worked vector**: no boot, no host, no renderer, no engine, no socket — `transport:'none'`, `dom:'none'`, `guard:'none'` | it is **not** a bridge (no process, no control channel, no engine leg, no policy), **not** the provident envelope (no module, no `ctx`), and **not** the app. A green says the ENCODING and the ORDER the page publishes are implemented — nothing about a host spawning a bridge, a snapshot arriving, an approval existing, or the assembled app |

**And one rule about the declaration itself (`2026-12-24`, the unit's first leg): a leg with no transport declares `none` — never
a false `stdio`.** ⟨The rule is `DECIDED: LEG-TRANSPORT-NONE` (`docs/decisions.md`), and the first `none` row is `BRIDGE-PURE`'s
`bridge-capability-unit`.⟩ The batteries state their capability in `scripts/lib.mjs`'s `BATTERY_CAPABILITIES`, and `stdio` there means *a
host was booted and its pipes carried the measurement*. A leg that boots nothing (Unit 1's own node leg, `bridge-capability-unit`,
which drives the verifier as a pure function against the published vector) declares `transport:'none'`; `none` is a member of the
vocabulary precisely so the honest word exists, and so a leg that quietly grew a transport would have to change this table first.

### 8.2 BRIDGE-NODE rows (the bridge's own answers)

**⟨`2026-12-24` — THESE ROWS ARE UNBUILT, AND THAT IS THE POINT OF THE SECTION.** The shipped verifier's OWN rows are `SB-CAP-*`, §8.2a, class **BRIDGE-PURE** (a fifth class, added when Unit 1 landed). The rows below are the bridge **process**— its own answers — and none of them exists yet: no bridge process, no control channel, no engine leg.⟩

| Row | Scenario | Assertion | Class |
| --- | --- | --- | --- |
| **SB-U-01** | happy path: a valid capability for `astrographer-gnosis` on a proxied path | the fake engine receives **exactly one** request, on that path, with `Authorization: Bearer <engine token>` and **no** capability and no `X-Provident-Module`; the status and body are relayed byte-for-byte | BRIDGE-NODE |
| **SB-U-02** | bad signature (one byte of the signing input flipped) | `401 reason=signature`; engine request count **0** | BRIDGE-NODE |
| **SB-U-03** | expired token | `401 reason=expired`; count 0 | BRIDGE-NODE |
| **SB-U-04** | `kid` not in the snapshot | `401 reason=unknown-kid`; count 0 | BRIDGE-NODE |
| **SB-U-05** | malformed header ×4 (absent, `Basic`, padding present, 9 000 bytes) | each `401 reason=malformed`; count 0 | BRIDGE-NODE |
| **SB-U-06** | a valid capability for a module absent from `allowedModules` | `403 reason=module-not-allowed`; count 0 | BRIDGE-NODE |
| **SB-U-07** | **the allowlist is per module**: gnosis and retrieval both allowed, a third module refused | the two first are forwarded **with their own `module` claim**; the third refused 403 — i.e. the check reads the *claim*, not the service | BRIDGE-NODE |
| **SB-U-08** | **correlation propagated** | the same `X-Provident-Correlation` appears on the engine request and in both bridge log lines (ok-in, engine-out) | BRIDGE-NODE |
| **SB-U-09** | body > 1 MiB | `413 bridge_body_refused`; count 0 | BRIDGE-NODE |
| **SB-U-10** | the fake engine answers `401 {code:'unauthenticated'}` | the relayed status/body are the engine's own, unchanged; the bridge logs `engine-refused status=401` and **does not retry** (count 1) | BRIDGE-NODE |
| **SB-U-11** | engine killed after ready | the bridge stops answering and exits non-zero; no request answered afterwards | BRIDGE-NODE |
| **SB-U-12** | **redaction**: the engine token is a distinctive sentinel value | no byte the bridge writes to stdout/stderr, no answer body and no fd4 frame contains it (the `A3e`-class row, successor to `verify-engine-lifecycle`'s, `:49-55`) | BRIDGE-NODE |
| **SB-U-13** | the control handshake, twice (a restart) | hello → `controlAuth` → snapshot acks in `seq` order; the second run is new pipes, a new `connNonce`, a fresh snapshot — and the ring the bridge holds afterwards is the **second** snapshot's | BRIDGE-NODE |
| **SB-U-14** | **revocation at sign-out, the bridge's half**: a `revoke {subject:{kind:'session',value:S}}` frame, then the NEXT capability carrying `sessionId:S` | `401 reason=revoked`; a capability for another session still forwards | BRIDGE-NODE |
| **SB-U-15** | the route table: an unproxied path, a wrong method, `/batch` without `dryRun:true` | 404 `bridge_path_refused` / 405 `bridge_method_refused` / 403 `bridge_commit_refused` naming the env; engine count 0 | BRIDGE-NODE |
| **SB-U-16** | **order**: a token with a bad signature *and* a disallowed module | `reason=signature` (never `module-not-allowed`) — the allowlist is not an oracle for an unauthenticated caller | BRIDGE-NODE |

### 8.2a BRIDGE-PURE rows — the capability verifier («SHIPPED», `2026-12-24`)

**These rows EXIST AND RUN.** `app/scripts/verify-bridge-capability-unit.mjs` (`npm run verify:bridge-capability-unit`),
**68 rows, 68 PASS · 0 FAIL · exit 0** at this head; **red 62 of 68 with the module absent** (`62 FAIL · 6 PASS`, exit 1 — 61 naming
`the verifier module did not load`, the 62nd `SB-CAP-16b` reporting `unreadable`, and the six pure literals green as they must be; the
first red run was 57 failing rows at commit `f98f209`). Class: **BRIDGE-PURE** —
a pure function in node, `transport:'none'` (`DECIDED: LEG-TRANSPORT-NONE`), no boot, no host, no renderer, no engine, no socket.
They are NOT `SB-U-*`: §8.2's rows are the unbuilt BRIDGE-NODE **process**, and its own answers; these are the **verifier's**
arms, asserted against the guide's published worked vector. §8.4 states what the class cannot prove.

| Row | Assertion (abbreviated) | Anchor |
| --- | --- | --- |
| **THE PUBLISHED VECTOR, AND CANONICALISATION BYTE-FOR-BYTE** | | |
| **SB-CAP-01** | the published 541-byte token verifies against its published SPKI PEM at its own policy (`ok`) | the vector's own figures |
| **SB-CAP-01b** | the claims it reads back ARE the published canonical claims, byte for byte | same |
| **SB-CAP-02a/b** | `canonicalJson(header)`/`(claims)` re-encode to the published segments, byte for byte | `canonicalJson` |
| **SB-CAP-02c** | `sha256(canonicalJson(published policy vector))` IS the page's printed policy digest | the digest is the page's; the verifier never computes one |
| **SB-CAP-02d** | the figures the rows quote are the page's own: `541 / 51 / 402 / 86` | byte and segment lengths |
| **TAMPER, ORDER, AND THE SIGNATURE** | | |
| **SB-CAP-03a/b** | the tampered payload is still canonical JSON, and one changed byte fails `signature` | step 7 |
| **SB-CAP-04** | a `kid` the ring does not hold is refused `key` BEFORE any signature work | step 6 < 7 |
| **SB-CAP-11** | a bad signature AND a disallowed module answers `signature`, never `module` — the allowlist is not an oracle | step 7 < 9 |
| **TIME: THE STRICT EXPIRY AND THE SKEW (the vector's own maximum TTL)** | | |
| **SB-CAP-05a/b/c** | `exp` in the past refuses `expired`; `now === exp` is ALREADY expired (strict); one ms earlier stands | `:70` |
| **SB-CAP-06a/b/c** | an `iat` exactly at the 30 000 ms skew PASSES (effective maximum 330 000 ms); one ms beyond refuses `iat-skew`; an OLD `iat` is not a skew failure | `:71`, `:76-77` |
| **SHAPE: PADDING, ALPHABET, AND THE 8 192-BYTE BOUND** | | |
| **SB-CAP-07a/b** | `=` padding and a `+` (not base64url) in a segment are refused `shape` | `:30-32`, step 2 |
| **SB-CAP-08a/b/c** | the fixtures straddle the bound exactly; over 8 192 B refuses `size`; EXACTLY 8 192 B is not a size refusal (it reaches `parse`) | `:73`, step 1 before decode |
| **CANONICALISATION IS ENFORCED ON THE PAYLOAD** | | |
| **SB-CAP-09a/b/c/d** | unsorted keys, whitespace, an escaped spelling and a duplicate key each refuse `parse` | `:22-26`, step 3 |
| **SB-CAP-09f** | all four altered spellings decode to the SAME claims object as the published payload | the row's control |
| **THE HEADER, AND `alg` PINNED** | | |
| **SB-CAP-10a/b** | `alg:"none"` and `alg:"HS256"` are refused `header` — the algorithm is pinned, never negotiated | `:89-90`, step 4 |
| **SB-CAP-10c** | `header.kid ≠ claims.kid` is refused `header` (the ring HOLDS the header kid, so only the equality check can refuse) | step 4 |
| **SB-CAP-10d** | an unknown header member (`typ`) is refused `parse` (the header is the closed object) | step 3 |
| **AUDIENCE, SCOPE, MODULE, AND THE ALLOWLIST** | | |
| **SB-CAP-12a/b** | a different configured audience, and a different configured scope, each refuse `audience` (one arm, two limbs) | step 8, `:95-97` |
| **SB-CAP-13a/b/c** | a module outside `allowedModules` refuses `module`; `X-Provident-Module` disagreeing with the signed claim refuses `module`; an allowed module with an agreeing header passes — the CLAIM is the identity | step 9 |
| **THE RING'S LIFE ARMS** | | |
| **SB-CAP-14a/b/c/d** | a retired kid, a kid before `notBefore`, past `overlapUntil`, or past `notAfter` each refuse `key` | step 6, `:251`, `:302-309` |
| **SB-CAP-14e** | a kid inside its window verifies (inclusive `notBefore`, exclusive `notAfter`) | same |
| **THE CLOSED CLAIM SET AND ITS TYPES (13 members; 12 mandatory + optional `sessionId`)** | | |
| **SB-CAP-15a..15j** | `jti` not 32 lowercase hex; an unknown member; a role outside guest/user/admin; a `kind`/`transport` outside their sets; a non-integer `iat`; a missing `sub`; a bad `sessionId`; a lone surrogate — all `parse`; `v !== 1` is `version` | step 3 + 5 |
| **SB-CAP-15k** | a TTL over 300 000 ms refuses `ttl` (LATE ROW, mutation A) | step 10 |
| **SB-CAP-15l** | a non-positive lifetime refuses `exp<=iat` (LATE ROW, mutation B) | step 10 |
| **SB-CAP-15m** | a TTL of EXACTLY 300 000 ms is ACCEPTED — the bound is inclusive (LATE ROW, mutation C) | step 10 |
| **REDACTION AND NO LOGGING** | | |
| **SB-CAP-16a** | no refusal repeats the token, a segment of it, its `jti` or the scheme, and the answer is only `{ok}`/`{refusal,step}` | §4.5, SB-U-12's successor |
| **SB-CAP-16b** | the verifier writes nothing (no console, no stdout/stderr) and owns no clock — it imports only `node:crypto` | source census |
| **`now` IS INJECTED** | | |
| **SB-CAP-17a/b** | with `Date` stubbed to throw the vector still verifies; moving ONLY the injected `now` past `exp` refuses `expired` | `:70-71` |
| **TOTALITY: MALFORMED INPUT REFUSES, IT NEVER THROWS** | | |
| **SB-CAP-18a/b/c** | no argument, a null token, a non-string token — each refuses `shape` | guide `:105-106`, §4.2 |
| **SB-CAP-18d** | an empty ring refuses `key` | step 6 |
| **SB-CAP-18e** | missing `requirements` refuses `audience` (fail closed — never “no policy, no check”) | step 8 |
| **SB-CAP-18f** | a non-finite `now` fails closed at the expiry arm (`NaN` compares false) | step 10 |
| **THE BOUNDS ARE THE PUBLISHED ONES, AND THE SURFACE IS CLOSED** | | |
| **SB-CAP-19a** | `CAPABILITY_BOUNDS` IS `300000 / 30000 / 8192` | `:66-77` |
| **SB-CAP-19b** | the module exports exactly `CAPABILITY_BOUNDS, canonicalJson, verifyCapability` — no I/O surface | the closed surface |
| **NON-CANONICAL TRAILING PAD BITS, ACCEPTED ON PURPOSE (the one documented divergence)** | | |
| **SB-CAP-20a** | the variant is a DIFFERENT 541-byte token whose signature segment decodes to the SAME 64 bytes | §4.6; `PAD-BITS-ACCEPTED` |
| **SB-CAP-20b** | the pad-bit variant VERIFIES — accepted deliberately, so the verifier is never stricter than the issuer | §4.6 |
| **SB-CAP-20c** | it yields the SAME claims object, byte for byte — no claim, `jti` or authority moves | §4.6 |

**The late rows are mutation-proven, not asserted** (`DECIDED: SB-CAP-LATE-ROWS-RCA1-DEVIATION`, `RCA-1` self-reported):
`15k`/`15l`/`15m` were authored AFTER the green; mutation **A** (accept a TTL over the maximum) reds `15k` alone, **B** (accept
`exp <= iat`) reds `15l` alone, **C** (treat exactly 300 000 ms as over) reds `15m` plus 16 rows that stand on the vector's own
maximum TTL — and the verifier was restored byte-for-byte (sha256 `3b6a4a86…ece3e`, identical before and after).

**Layer, per row: BRIDGE-PURE, never APP and never BRIDGE-NODE.** A green here proves the ENCODING (`base64url-no-pad` of canonical
JSON, Ed25519 over the signing input) and the ORDER are implemented; it proves nothing about a host spawning a bridge, the
control channel delivering a ring, an operator approving a policy, two modules sharing one runtime, or the engine leg —
`SB-U-*`, `SB-A-*` and `SB-L-*` are **unbuilt/unrun**, and per `RCA-11` the live leg stays this unit's pre-DONE gate.

### 8.3 @host / ASSEMBLED-HOST / APP/LIVE rows

| Row | Scenario | Assertion | Class |
| --- | --- | --- | --- |
| **SB-A-01** | **the panel's approval produces a working capability** (fresh profile) | `services.capability({action:'provision-control-key'})` then `{action:'approve', audience, scope, keyIdRef, allowedModules}` → boot → state `ready`, `service-control-auth` + `service-control-snapshot` in the log, one module call reaching the engine | ASSEMBLED-HOST |
| **SB-A-02** | the allowlist enforced through the host: retrieval **removed** from `allowedModules` | retrieval's declaration is `approval-required` reason `module-not-allowed` and its calls refuse `service-approval-required`; gnosis's calls still answer | ASSEMBLED-HOST |
| **SB-A-03** | **two modules ref-counted** | one runtime, one bridge pid, one control connection for both; module A's release leaves the pid alive, B's release stops it (`main.mjs:40755-40770`) | ASSEMBLED-HOST |
| **SB-A-04** | **sign-out revocation refusing the NEXT request** | close the window session (`session-ended`, `main.mjs:56704`); the next call from that session is refused; the capability minted before the end is refused within `retainUntil` | ASSEMBLED-HOST |
| **SB-A-05** | engine down after ready, on the real supervisor | `service-control-lost` (`control-pipe-closed`) then `service-exited` observed **in that order** (a `service-refused` event between them), the restart runs, and the calls in between refuse — `service-exited`/`service-start-failed`, never a silent `ready` (§5.5) | ASSEMBLED-HOST |
| **SB-A-06** | no live handle (@host leg) | a call with no invocation (a listener/delivery path) answers `service-invocation-required` and the bridge's port receives **zero** connections | @host leg |
| **SB-A-07** | the migration's own trap: a standing `override.capture` beside the mode | the record is refused — exactly one `service-config-refused {reason:'gnosis:auth'}`, no `service-*` event — i.e. §3.6's warning is measured, not remembered | @host leg |
| **SB-L-01** | **the live app's calls flow through the bridge** | the live battery (`verify:gnosis`-shaped) mirrors the corpus (`sent > 0`), answers a query, reads a fact — and the bridge's own request counter is `> 0` with a capability on every request | APP/LIVE |
| **SB-L-02** | the engine token on the live app | the token appears in no app output line, no `status()` row, no answer (the `A3e` successor) | APP/LIVE |

### 8.4 What each class can and cannot prove (`RCA-12`, `RCA-11`)

- **A BRIDGE-NODE green is a bridge green, not an app green.** It proves §4's decisions and §5's custody. It cannot prove the host
  spawns it, that the snapshot arrives, that the panel wrote the policy, that the two modules share one runtime, or that the
  window's session id reaches the revocation path.
- **@host legs prove the host's side** (the door's refusals, the supervisor's states, the digest capture). They still see no
  renderer.
- **ASSEMBLED-HOST proves the operator acts and the ref-count** — the things `approveService`'s precedent also lives in.
- **Only APP/LIVE proves the assembled app.** Per `RCA-11` the live leg is a **pre-DONE gate for this unit, not a parked row**: the
  whole point of the unit is a call that flows host→bridge→engine inside the deployed app, and a node-green cannot see it. Per
  `RCA-12`, no DONE row for this unit may state "the app works" from SB-U greens.
- **A BRIDGE-PURE green is an ENCODING/ORDER green, and nothing else.** `SB-CAP-*` §8.2a drives the verifier as a pure function against
  the guide's published vector: no boot, no host, no renderer, no engine, no socket. It cannot prove that a bridge process exists, that the
  control channel delivered a ring, that an operator approved a policy, that two modules share a runtime, that the window's session reaches
  the revocation path, or that the engine leg works. Per `RCA-11` a UI/app claim from it would be exactly the over-read the class exists to
  prevent.
- **The adversarial pass is mandatory at green (`RCA-3`) and has NOT run.** This spec records no adversarial findings; the register
  will be §3a/§3b of this file after the unit's green, and a package finding goes to `DEFECTS.md`/`HANDOFF.md`, never a patch.

---

## 9. What this spec does not do

1. **No invented capability encoding.** §1.1 and §4.2 read the token's shape from the installed bundle because **that is the only
   place it exists** (§7 OQ-3). The spec does not treat a bundle detail as a contract, and §11 PAD-2 keeps implementation blocked
   until the foundation publishes or confirms it. If the architect rules "implement against the installed `0.5.0` format, pinned by
   version", that ruling is the authorisation — not this document.
2. **No own policy digest.** We never compute `policyDigest`. The canonical JSON is the host's (`capabilityPolicyCanonicalJson`,
   `main.mjs:37578-37586`) and a second implementation of it would be a second authority over a value the host owns — the exact
   rule `scripts/lib.mjs:205-209` states for the effective-config digest and applies at `:285`.
3. **No bypass of the operator-only panel.** The policy surface has **no MCP tool** and both writes are admin-gated in main
   (`services.md:190-193`; `main.mjs:57068`, `:57095-57097`). This spec's approval rows drive the panel's own preload member
   (`preload.cjs:329-336`) — the operator's channel — and never a file write, a log-line scrape, or a hand-computed digest.
4. **No claim that the engine verifies capabilities.** It verifies one Bearer token and nothing else (§1.2). The verifier is the
   bridge (`services.md:130-132`).
5. **No new refusal vocabulary beyond the existing `bridge_*` family** (§4.3) — and the two new members' `FEATURE-MATRIX` §2a row is
   **owed by the tracker owner**, together with the four tracker edits this unit's arrival implies (§10.2). This pass writes no
   tracker.
6. **No code, no test, no script, no run.** Nothing was implemented and nothing was run.
7. **No settlement of §7 or §11.** Every question there stays open until the foundation or the architect answers it.

---

## 10. Retirement and rollback

### 10.1 What must be true before the direct spawn may be retired (D-3's four parts)

| # | Prerequisite | Which rows | Class |
| --- | --- | --- | --- |
| a | **the bridge's red set is green** | SB-U-01 … SB-U-16 | BRIDGE-NODE |
| b | **the live leg is green THROUGH the bridge** | SB-L-01, SB-L-02 | APP/LIVE |
| c | **the operator approval has been exercised on this host** — control key provisioned, capability approved, the host's own digest observed | SB-A-01, SB-A-02 (with SB-A-04's revocation measured in the same assembled session) | ASSEMBLED-HOST |
| d | **the rollback shape is recorded and rehearsed on paper** (§10.3), because a retirement with no inverse is a one-way door | — | — |

Until (a)–(d) hold, **the direct spawn stays** and both forms coexist only as a battery arrangement, never as two production paths
(D-3: "one form, one path to test").

### 10.2 What the retirement touches, file by file

| File | What changes | Why (reading) |
| --- | --- | --- |
| `app/modules/astrographer-gnosis/index.ts:3132-3157` | the declaration: `auth` + `capability` added; `lifecycle.command/args` point at the bridge; the provider env moves into the bridge's lifecycle env; `ready.path` **stays** `/engine/status` | §3.1; the readiness probe carries no headers (`main.mjs:40634-40650`, called at `:40625-40632`) |
| `app/modules/astrographer-retrieval/index.ts:828` | the bare resolution becomes a capability declaration with the **same** triple and the **same** bridge command+args | D-5's consequence: `compatible()` compares endpoint/mode/policy/lifecycle (`main.mjs:40166-40177`), and a mismatch is `capability-service-conflict` (`:40699`) |
| `app/profile*/provident-services.json` (e.g. `profile-engine:3-19`) | `override.capture` **deleted** (it is now refused, `<name>:auth`, `main.mjs:39439`); `approved` re-captured; `capabilityPolicies` added by the panel | §3.2, §3.6 |
| `app/scripts/lib.mjs` | `approveService` (`:285`) still captures the **entry** digest and still must not compute any digest — but its `override` argument must no longer carry a capture. **No capability method is added here** (that would either duplicate the host's digest or bypass the panel — §9.2/§9.3), so the capability approval is PAD-5's problem, not this helper's | §3.3, §7 OQ-7 |
| `app/scripts/verify-engine-lifecycle.mjs:49-55` | `CAPTURE` / `DEPLOYMENT_OVERRIDE` deleted; the A-rows re-point at the bridge (the authenticated chain becomes the capability chain) — including `A3a`-`A3e`'s content and `A5`'s quit row | the rows measure the *credential*, and the credential's home changed |
| `app/scripts/verify-gnosis-live.mjs:30`, `:71` | the leg's own bridge (`bridgeScript`) and the `mode:'remote'` redirect go — a capability declaration **refuses** `mode:'remote'` without `controlEndpoint` + `bridgePublicKeys[]` (`main.mjs:39457`), and `override.auth`/`capture` beside the mode is refused outright (`:39439`) | **PAD-3** decides between (i) an external-capability client (a control-speaking battery bridge), (ii) a run-scoped `lifecycle.args`/`env` override through `approveService` (the override replaces the whole lifecycle field-wise, `mergeLifecycle`, `main.mjs:39508-39529`, and is digest-covered, so each run's fresh store is approved, not smuggled), or (iii) a shared store |
| `app/app.modules.json:1-8` | **NOT TOUCHED — and this is a reading, not an omission.** It carries `schema`, `modulesDir`, `disable`, `update` and **no service data**; the declaration is the module manifest and the policy is `<userData>/provident-services.json` | `app/app.modules.json:1-8` |
| `app/DEFECTS.md` D-116 | **CLOSES.** Its premise is a manifest `capture` that cannot be redirected (`:237-283`); with no capture on either side the refusal cannot fire (§0 D-1) | closing it is the **tracker owner's** act; this pass writes no tracker |
| `app/FEATURE-MATRIX.md` §2a(ix) | every `0.5.0` addition moves from **available-and-unconsumed** to **consumed**, plus the two `bridge_*` words' §2a row (§4.3) | tracker owner's act |
| `app/foundation-requests/README.md:57-60` | the FR-27/`D-116` note's "the capture arm remains the direct-spawn form" becomes historical | tracker owner's act |
| `docs/next-steps.md:30-44` | the ACTIVE row closes; its eight questions are answered here (1→§2.5/§3.1, 2→§3.3/§3.4, 3→§6, 4→§10, 5→§3.2/§11 PAD-5, 6→§1.3/§5.6, 7→§8, 8→§11) | tracker owner's act |

**Nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` is touched** (`AGENTS.md` item 7): the
package findings this spec raises are §7's questions, and they belong in `DEFECTS.md`/`HANDOFF.md` when the tracker owner files
them.

### 10.3 The exact rollback

Ordered, and complete — each step restores one thing the migration changed:

1. **The declarations.** `modules/astrographer-gnosis/index.ts:3132-3157` back to the engine's own lifecycle
   (`command: '~/.cache/gnosis-local/target/debug/gnosis-server'`, `args: ['--port','3788']`, the provider env back on it) and
   **remove** `auth`/`capability`; `modules/astrographer-retrieval/index.ts:828` back to the bare resolution (no lifecycle, no
   mode).
2. **The credential.** Put `override.capture` back in the standing entry —
   `{from:'stdout', prefix:'gnosis-server: transport token: ', header:'Authorization', scheme:'Bearer'}` (the exact member
   `verify-engine-lifecycle.mjs:54` writes) — and re-capture the entry digest with `approveService` (`scripts/lib.mjs:285`), never
   by hand.
3. **The policy file.** Remove `capabilityPolicies` entirely. (With no declaration asking for the mode it is inert, but a stale
   approved snapshot is a standing grant nobody is using, so it goes.)
4. **The batteries.** Restore `verify:engine-lifecycle`'s `DEPLOYMENT_OVERRIDE` and `verify:gnosis`'s `mode:'remote'` redirect; both
   then behave exactly as they did before the unit (the D-116 workaround works again because the capture is back on the override,
   which is the one arrangement its refusal permits).
5. **The bridge.** Leave it in the tree, unreferenced. No declaration names it, so nothing loads it; its rows go red-by-absence,
   which is the honest signal.

**What rollback cannot undo:** the policy digest history (`approvedAt`/`approvedBy` rows the panel wrote) stays in the file unless
step 3 removes it, and the vault keeps `control:<kid>` seals unless an operator removes them (`main.mjs:57107`). Neither can be
used to call anything once step 1 and 3 are done — an unused key pair is an unused key pair — but they are operator-visible state,
so step 3 should also be read as "remove the grant, not just the reference".

---

## 11. Pending architectural decisions (`PAD` — the architect rules; this spec does not)

| ID | The decision | Why it is not ours | Blocking |
| --- | --- | --- | --- |
| **PAD-1** | **Where the bridge lives and how it ships** — a new `app/scripts/` entry (that directory is currently the batteries' home, and `gnosis-bridge.mjs` is explicitly **test-only**, `DEFECTS.md:538`), or a new `app/bridge/` (or module-adjacent) home, and what `npm run deploy` / the app's artifact set must do about it | it changes the app's shipped artifact and its build legs, which is the architect's surface, not a spec's | before any file is created |
| **PAD-2** | **Whether the bridge may implement against the installed `0.5.0` bundle's UNPUBLISHED encoding** (OQ-3), pinned by version and re-verified on every bump — or waits for the foundation to publish it | §9.1 forbids inventing an encoding; implementing an unpublished one is a ruling about risk, not a reading | **blocks all bridge code** |
| **PAD-3** | **`verify:gnosis`'s transport after the retirement** (OQ-5): external-capability client / run-scoped lifecycle override through `approveService` / shared store | three admissible shapes, three different costs; the first needs a control-speaking battery bridge, the second needs the override's whole-lifecycle replacement, the third loses per-run isolation | before §10.1(b) can be measured |
| **PAD-4** | **The app's word for a bridge capability refusal**, and the precedence fix in `gnosisEngineRefusal` (body-code before status-401, §4.3) — plus the `FEATURE-MATRIX` §2a row that must record it | it adds two answer words to a module's surface, which §2a exists to rule | before SB-U-02..-16 can be *asserted* by the app's own reader (the bridge rows themselves still measure) |
| **PAD-5** | **The capability-approval path for an unattended leg** (OQ-7): publish the policy digest in the refusal line (foundation), or accept that the panel — and therefore a driven renderer session — is the only approval path | either answer changes who may approve, which is an operator-boundary decision | **blocks SB-A-01 and §10.1(c)** |

---

## 12. Cross-references

- **The contract:** `app/node_modules/provident-electron/docs/guides/services.md` §8 (`:128-193`, especially `:130-132`,
  `:143-163`, `:165-171`, `:172-178`, `:179-189`, `:190-193`), §5 (`:105-112`, the four `service-*` events and `state()`), §6
  (`:114-119`), §2 (`:44-56`, `capture`/`stop` — the duties the bridge inherits), §4 (`:85-99`, the remote arm we are not taking);
  `docs/guides/modules.md` §5 (`:606-661`, the declaration, the door's rules, `handler(args, invocation)`,
  `ServiceRequestOptions`), §6 (`:663-677`), §7 (`:679-701`, the refusal vocabulary).
- **What the host already guarantees (cited, never re-asserted as ours):**
  `../Provident-Electron/strata/records/foundation-050-publication.md:34-48` — the host-capability contract (`CAP-1..CAP-5`), the
  per-call identity (`CS-1..CS-15`), the service-scoped runtime and fd3/fd4 control channel, rotation/retirement and retained
  revocation including session-wide revocation at sign-out, the caller threading and the panel (`CG-1..CG-5`, `I-19`, `CC-1`,
  `A2-7`) — and `:50-54` ("Owed": the consumer's `^0.5.0` pin **at adoption**, and the consumer adoptions are theirs).
- **This app's trackers this unit will move:** `app/DEFECTS.md` D-116 (`:237-283`) closes; D-103 (`:516-539`) narrates the
  credential's history and stays as the record of the direct spawn's era; D-104 (`:577-588`) is the quit inverse, unchanged.
  `app/FEATURE-MATRIX.md` §2a(ix) (`:1524-1552`) and §2a(v) (`:1647-1662`) gain the consumption/word rows.
  `app/foundation-requests/README.md:48-69` gains the status line. `app/FOUNDATION-UPDATE.md:2` is the 0.5.0 admission record this
  spec follows. `docs/next-steps.md:30-44` is the row this spec discharges.
- **The artifacts this unit will owe when it is built** (named here, not created): this spec's `§3a`/`§3b` adversarial registers
  (`RCA-3`), a `-greens.md` authored blind and re-run (`RCA-4`), a `-live-pending-battery.md` only for a surface the MCP+CDP reach
  cannot touch (`RCA-11`), and a `archive/reviews/<date>-unit-sb-doc-review.md` after the greens (`RCA-6`/item 10d).
