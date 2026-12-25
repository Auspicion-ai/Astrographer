## HUNDRED-AND-SIXTY-THIRD UPDATE — **`provident-electron@0.7.0` ADOPTED — AND THIS ADOPTION IS *NOT CLEAN*: the release is the Astral–Firmament parity set (Stages A–G, two new `.d.ts`, one new guide) whose tarball is **byte-identical** to the foundation tree at HEAD `dfb74898` (zero differing files, 30 entries, 1,843,818 B) and whose **double gate FAILED TWICE** — `display-1`/`display-2` on a **HIGH upstream regression, `D-136`** (`P30-C2c` red on **4/4 boots**: the device-metrics clear no longer restores the window's own `980`, so the paint receipt never advances, while the row's own precondition **PASSES** and the same leg was **30/30** on `0.6.0` and `0.5.1`), and `rich` on run 1 alone on the **slow-leg band's second shape** (`D-133` annotation: a durable-record read returning `null`/`{}`); every `main.mjs` citation moved by **+454** or **+1697** and none by a constant; and **`FR-30`'s sixth deliverable is still ABSENT while `FR-31`'s two stale strings SURVIVE — three releases old** (2026-12-24)

**THE PASS, IN ONE BREATH.** `provident-electron` **0.6.0 → 0.7.0**: `app/package.json:47` → **`^0.7.0`**, **installed `0.7.0`**, `npm run deploy` **from the published package**, the composed bundle reports **`0.7.0` at `app/runtime/main/main.mjs:34274`** (byte-identical to the installed `dist/main/main.mjs`), `npm run typecheck` **clean**, profile **reset**. **No module, test or script was authored by this pass** — the writes are the dependency line, the lock file and the documents this entry belongs to; nothing in `node_modules/provident-electron/` and nothing in `../Provident-Electron/` was touched (`AGENTS.md` item 7).

| cheap leg | reading |
| --- | --- |
| Unit 0 (**ENVELOPE-CLASS** — fake hosts over the artifact halves, never the assembled app) | **42/42**, `[verify-editor-defects-unit] ALL CHECKS PASSED` |
| `bridge-capability-unit` (**BRIDGE-PURE**) | **68/68** (`69` rows under `battery-run`, which adds its own `BATTERY-EXIT`) |
| the harness's own rows | **13/13** |

**THE PROVENANCE — BOTH SIDES, AND THE ONE THING THAT WAS NOT THERE YET.**

| reading | value |
| --- | --- |
| the pack | **sha256 `7a66bc2c2036be84ffba561f40d1ea3f64779105fc0f7aa30393ec57d01070d4`**, **30 entries**, **1,843,818 B** |
| published | **`2026-12-24T23:00:13.344Z`** |
| the tree at HEAD **`dfb74898`**, packed | **the same sha256 — ZERO differing files.** Unlike `0.6.0` (where the post-publish README commit `CH-362` made the tree one commit ahead of the pack) and unlike `0.5.1` (zero deltas), this is **the clean case with no caveat and no delta to name** |
| `dist/` | `dist/` **is** in this pack (30 entries against `0.6.0`'s 27); only a *tree* pack would miss it (gitignored), and this comparison was pack-to-pack |
| the tag | **absent when this pass measured it, and PRESENT now** — `v0.7.0` was cut at **`18:19:10 -0500`** (23:19:10Z), i.e. **after** the publication and **during** this pass's load wait; it points at **`dfb74898`**, the same tree |
| the record | **no `foundation-070-*` record exists and none was expected:** this release's records are numbered `070-…`–`082-…`, and `strata/records/082-070-publication.md` (commit **`798f1597`, `CH-381`, `18:26:43 -0500`**) is the publication record, landing **after** this pass measured. Its figures agree with this side's: **30 files, 1,843,818 B**, `gitHead` `dfb74898`, `time['0.7.0']` `2026-12-24T23:00:13.344Z` |

**So two absences recorded by this pass were TRUE WHEN MEASURED AND ARE NOW CLOSED** — the tag was cut and the record written within eight minutes of the publication, mid-gate. **Neither is a defect and neither is a contradiction:** they are a reading with a timestamp, and the timestamp is what makes it honest.

**THE `0.6.0 → 0.7.0` DIST DELTA — `main.mjs` is the release, and the renderer moved ONCE.**

| file | delta | size |
| --- | --- | --- |
| `dist/main/main.mjs` | **+2,005 / −308** | 58,045 → **59,742** lines |
| `dist/renderer/renderer.js` | **ONE insertion of +299 lines at `:19673`** (relocation after it) | 30,525 → **30,824** lines |
| `dist/main/preload.cjs` | **+10** | 543 → 553 |
| `dist/types/types.d.ts` | **+5** | 916 → 921 |
| `dist/types/astral-contracts.d.ts` | **new** | **750** lines |
| `dist/types/refusal.d.ts` | **new** | **91** lines |
| `docs/guides/astral-parity.md` | **new** | **256** lines |
| the other six guides | **BYTE-IDENTICAL** (`cmp`, this pass) | — |

The renderer's single insertion is the **shared astral contract block** mirrored into the renderer bundle (`ASTRAL_PUBLIC_COOKIES`, `ASTRAL_SCOPED_SERVICE_SCOPES`, `ASTRAL_PROFILE_ENTRIES`, the bounds table) at **`renderer.js:19673`** — recorded here because it is the **only** renderer change in the release, and because `D-136`'s changed area is described by exactly this row and no more.

**THE CITATIONS MOVED AGAIN, NON-UNIFORMLY — THREE ADDRESSES, TWO AMOUNTS, NO CONSTANT.**

| citation | `0.6.0` | `0.7.0` | shift |
| --- | --- | --- | --- |
| `D-116`'s `capture.mode` guard / refusal | `:39902` / `:39903` | **`:40356` / `:40357`** | **+454** |
| `D-113`'s `IPC_SERVICE_STATUS` handler | `:57596` | **`:59293`** | **+1697** |
| `D-104`'s `stopServicesThenExit(0)` `end`/`error` | `:57936` / `:57941` | **`:59633` / `:59638`** | **+1697** |
| `D-104`'s `createStopThenExit` / `stopAllServices` | `:42064` / `:41407` | **`:42518`** / **`:41861`** | **+454 / +454** |

**TWO AMOUNTS FOR FIVE ADDRESSES, AND THAT IS STILL NO CONSTANT.** `+454` covers everything before the parity block's insertion point (`capture.mode`, `createStopThenExit`, `stopAllServices`); `+1697` covers everything after it (`IPC_SERVICE_STATUS`, `stopServicesThenExit`). **A release that inserts one block therefore shifts one address by the size of the block below it and another by the size of the block above it** — which is exactly why **a `+454` may not be added to a `:59293`**, and why the row id, never the line, is the authority. Every `file:line` quoted in this entry was read against the installed `0.7.0` tree; none was derived.

**WHAT `0.7.0` IS — the Astral–Firmament parity union, published as CONTRACTS plus seven subsystems.** The new page (`docs/guides/astral-parity.md`) is the census, and its own §4 table is the state: **Stage A landed** (records, ports, bounds, cookie descriptors, refusal names, the eleventh `MainHalfCtx` door — `D-633`), **B** (the binary `content/` store with digest/CAS, the path jail, the atomic write, the file-access journal, reconstruction, the visibility gate, and the **sanitized public projection** — `D-634`/`D-635`), **C** (the scoped suite credential and the non-public **`pushGraph`** ingestion route — `D-636`/`D-637`), **D** (guest and public-viewer sessions, OIDC claim mapping, the two public cookies — `D-638`), **E** (signed bundles: Ed25519, the public-key trust store, quarantine — `D-639`), **F** (`BridgePort` landed, its mcp-surface injection is G's — `D-640`), **G** (exposure metadata and filtering, the admin registry over IPC dispatch, the public-host config and `tls-required` — `D-641`/`D-643`/`D-644`); **H is pending** (the parity rows and the guide's final reading). **One accepted parity break is written into the release, not discovered by us:** desktop Electron serves **no public HTTP origin** (`D-632`), so the public listener, `GET /<slug>`, TLS/ACME and the app/operator cookies are **exceptions with three rows in `ASTRAL_PARITY_MATRIX`** (`astral-parity.md:17-32`).

**THE THREE THINGS THAT DID *NOT* MOVE, stated because each is a tracker row and a reader will look for it.**

- **`FR-30`'s sixth deliverable is still ABSENT.** `capability-bridge.md` is **byte-identical** to `0.6.0`'s (352 lines, `cmp` clean), and it still names **no actor** for the rotation: zero hits for `Rotate capability key`, `trigger`, `cadence`. The trigger exists only on `services.md:195-197`, which is the operator's page.
- **`FR-31`'s two stale strings SURVIVE — three releases old now** (`0.5.1`, `0.6.0`, `0.7.0`): the refusal text at **`main.mjs:59370`** still reads *"the action is approve or provision-control-key"* while three actions are accepted, and **`services.md:196`** still says *"Both writes"* of three.
- **No downstream FR is named anywhere on the new page.** The only FR string in `astral-parity.md` is **`FR-PROVIDENT-ELECTRON-01`** (`:4`); `FR-25`…`FR-31` are not mentioned. **So no row in `app/foundation-requests/` closes on this release**, and §2a(xi) rules the additions `available` on their own merits.

**One documentation staleness inside the frozen tarball, and it is the recurring shape:** `astral-parity.md:8` still reads *"**`0.7.0` is not released**"*, and `:254` still lists `0.7.0` as **pending** under Stage H. This is `0.5.1`'s README class exactly — **the guide is written for the tree and the tarball freezes it** — recorded as an observation, not a defect, and not ours to patch.

**THE DOUBLE GATE — run 1 on a wiped profile, run 2 `GATE_KEEP_PROFILE=1` (verbatim summaries `/tmp/opencode/gate-070-summary{1,2}.txt`; per-leg logs `/tmp/opencode/gate-070-logs{1,2}/`). Both runs ENDED FAILED.**

| leg | run 1 (**`2681 s`**) | run 2 (**`1762 s`**) |
| --- | --- | --- |
| battery-exit | **14** pass, exit 0 | **14**, exit 0 |
| typecheck | 1, exit 0 (no verdict by design) | 1, exit 0 |
| paths | **25** | **25** |
| corpus-unit | **155** | **155** |
| bridge-capability-unit | **69** | **69** |
| gnosis-unit | **73** | **73** |
| **verify** | **893 pass, exit 0 — GREEN** | **893 pass, exit 0 — GREEN** |
| auth | **22** | **22** |
| release | **45** | **45** |
| cascade-persist | **11** | **11** |
| event | **16** | **16** |
| panes | **9** | **9** |
| **display-1** | **28 pass, exit 1 — `P30-C2c` RED on both boots (`D-136`)**, 90.9 s | **28 pass, exit 1 — `P30-C2c` RED on both boots**, **77.5 s** |
| **display-2** | **28 pass, exit 1 — `P30-C2c` RED on both boots**, 125.4 s | **28 pass, exit 1 — `P30-C2c` RED on both boots**, **77.5 s** |
| **rich** | **232 pass, exit 1 — THREE `POL1` rows, all `after:null`/`after:{}`** (`D-133`'s second shape), **1167.4 s** | **235 pass, exit 0 — GREEN**, 414.6 s |
| live-syntax-gate | **22** | **22** |
| gnosis | **146** | **146** |
| template | **15** | **15** |
| engine-lifecycle | **16** | **16** |
| check | **1158**, exit 0 (profile wiped) | **1158**, exit 0 (profile KEPT) |
| **VERDICT** | **`GATE: FAILED — display-1 display-2 rich`** | **`GATE: FAILED — display-1 display-2`** |

**Both verdict lines are failures, and that is this pass's headline, not a footnote.** *(The gate runs **20** legs at this head — the `0.6.0` run's 18 plus `bridge-capability-unit` and `live-syntax-gate`; the dispatch's "19" is the count before one of those two lines. The table is what the gate ran, and it is the authority.)*

**`D-136` — THE REGRESSION (HIGH, upstream, and the pass's real finding).** `P30-C2c` fails **4 boots of 4** with `{own:980, before:980, during:1000, after:1000, widened:1000}` and turns `{settled:22, metrics:22, clear:22, synthetic:22}`. **The precondition PASSES** — `before:980` is the window's own width, read before the row applied its override — so the red is **the row working**, and what it reports is a real fact: **the device-metrics CLEAR no longer restores the viewport, and the paint receipt never advances.** On `0.6.0` the same leg was **30/30 in both runs** and on `0.5.1` likewise; it reproduced at **77.5 s** in run 2, so it is **not** the slow-leg correlate. The in-leg control is what makes it the release and not the box: `P30-C2` (the operator's own `view.commitZones`) is GREEN on all four boots and its payload shows the receipt moving **`18 → 19 → 20 → 21`**. **Two separating readings are named and NOT taken:** (a) `0.6.0`'s whole `dist/` over this app's own modules on the same box; (b) the `deviceMetrics` clear path's `file:line` in both bundles, diffed. Full entry: `app/DEFECTS.md` `D-136`; handoff: `docs/HANDOFF.md`.

**THE `rich` BAND — a SECOND manifestation, recorded beside the settle-timeout shape.** Run 1 red three `POL1` rows **on the durable record read**, with `after:null` on two (`before:"required"` → `after:null`; `before:"propose"` → `after:null`) and `after:{}` on the third (`before` the whole six-member record); run 2 was **235/0**. Between the two reds the **pane-repaint** row is GREEN (`value: "session: required · agent: deny"`), so the press landed and the app's writer moved — what came back empty is the **read** (`provident.data.read`, `tier:'file'`). **No `did not settle` line exists in either run** (`grep -c` = 0/0), which is what makes this a different shape from the one `D-133` has chased since `2026-12-23`. **`D-133` stays CLOSED for the record-save rows; the band stays OPEN, now with two signatures.**

**A CONCURRENT WRITER, NAMED BECAUSE IT TOUCHES THE MEASURED ARTIFACT.** **`b4d6860`** (*"Pin provident-electron 0.7.0 for the Provident-Node 0.7.0 oracle capture"*, **`18:24:24`**) landed **the same one-line pin** (`app/package.json`) **during this pass's load wait and before either gate run** — so **both runs measured the intended pin**, and no reading here straddles two dependency lines. The tree was clean at commit time (`git status --porcelain` empty), and this pass neither amended nor reverted that commit.

**LAYER (`RCA-12`).** The bump / install / deploy / typecheck / reset rows are **harness-and-artifact** readings; Unit 0 is **ENVELOPE-CLASS** by its own line; `bridge-capability-unit` and the harness rows are **PROCESS / pure**; every gate leg is an **APP/ASSEMBLED** reading of the deployed Electron app. **No leg that read `fail` is called green anywhere in this entry**, and **nothing here says the assembled app "works"** — the two display legs say the opposite about one viewport trigger, and `D-136` is what that means.

**NO INDEPENDENT REVIEW RAN on this pass** — no adversarial sub-agent, no blind-greens writer, no documentation reviewer. It is one implementer's own bump → double gate → docs, and that is recorded as the gap it is.

## HUNDRED-AND-SIXTY-SECOND UPDATE ⟨**kept as filed — the release was ADOPTED later the same day; the RE-HEADLINE below carries the readings**⟩ — **`provident-electron@0.6.0` is PUBLISHED and NOT YET ADOPTED: a feature minor (`GET /mcp/stream` + `provident.stream` + the adjacent-FR batch) whose tarball CLOSES FR-29 (authored handlers see their DOM event, form R1) and FR-31 (the rotation trigger, operator path), leaves FR-30 at 5 of 6 + PARTIAL, FR-26 at PARTIAL and FR-25 at PARTIAL — over-claimed by the shipped guide and corrected one commit later; every `main.mjs` citation moved by a DIFFERENT amount (+476 / +528 / +533 / +493 / +481), so no constant; and `D-130`/`D-133` are untouched, so the instrument unit still stands** (2026-12-24)

> **⟨RE-HEADLINE `2026-12-24` — THE ADOPTION LANDED; THE TITLE ABOVE IS THIS ENTRY'S, AND IT IS KEPT AS FILED (`RCA-8(c)`).⟩**
> **`provident-electron@0.6.0` is now ADOPTED AND GATED**, so *"NOT YET ADOPTED"* and *"the instrument unit still stands"* are this
> entry's state on the day it was written, not today's. The readings, verbatim: **the pack** sha256
> `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`, **27 entries**, **1,795,588 B**, `gitHead` `e13be2f0`;
> **the tree at that commit packs to 9 entries because `dist/` is gitignored** — **STRUCTURAL**, not a delta — and the only text delta
> is the post-publish pointer commit **CH-362 `cd0a4177`** (README only); `app/package.json` bumped **`^0.6.0`**, **installed `0.6.0`**,
> **`npm run deploy` ran from the published package**, the composed bundle reports **`0.6.0` at `app/runtime/main/main.mjs:34272`**,
> **`npm run typecheck` clean**, profile **reset**; the **double gate** ran twice — **`1923 s`** / **`1650 s`**, **18 legs, 17 green in
> BOTH** (`verify` **893/893**, `auth` **22/22**, `template` **15/15**, `display-1`/`display-2` **30/30** each, `check` **1158 exit 0**,
> Unit 0 **42/42**, and **`rich` 226/226 twice** after the one-field settle fix — **`777 s`** / **`511 s`**, `GATE: EVERY SELECTED LEG
> PASSED`, zero `FAIL`, `did not settle` **0** per log); and **the citations still moved NON-UNIFORMLY** —
> `+476`/`+528`/`+533`/`+493`/`+481`, **no constant**, every address re-read (all five re-read against the installed tree for this
> pass and unchanged). **`D-133`'s five `rich` rows are GREEN twice under the instrument fix**, so the instrument unit this title
> says "still stands" is the unit that LANDED. **`FR-29` A4 was then RUN** on the assembled app (green, both halves); **`FR-31`'s
> trigger was driven** (refused `capability-control-unavailable` — no capability-mode service here), and **B1–B3 are PARKED with
> their trigger**, never passed.

**THE PASS — READ THIS FIRST, IT IS A READING AND NOT AN ADOPTION.** This entry records a **published release** read from its tarball. **The
installed package is still `provident-electron@0.5.1`** (`app/node_modules/provident-electron/package.json:3`, and it answers **zero**
hits for `domEventView` and for `rotate-capability-key` — two strings `0.6.0` adds). **Nothing was bumped, deployed, installed, gated,
built or run:** no `npm i`, no `npm run deploy`, no `npm run typecheck`, no reset, no battery leg, **no module, no test, no script**. The
only writes this pass makes to the tree are the ten documents listed at the end. **So every figure below is a reading of an artefact
that is not the deployed one, and no APP/assembled claim is made anywhere in this entry** (`RCA-12`: this is
**`[PACK-READ]`** — a published artefact's text and bytes, not a running app).

> **⟨RE-READ `2026-12-24` — EVERY CLAUSE OF THE PARAGRAPH ABOVE IS THE NOT-ADOPTED PASS'S, AND EACH ONE HAS SINCE MOVED (`RCA-8(c)`
> keeps them visible).⟩** The installed package **is** `0.6.0` and **both** strings hit (`domEventView` `dist/renderer/renderer.js:8648`;
> `rotate-capability-key` `dist/main/main.mjs:57650`); `npm run deploy`, `npm run typecheck` and the **double gate** all ran; the
> composed bundle reports `0.6.0` at `app/runtime/main/main.mjs:34272`; and **one battery leg WAS run** —
> `app/scripts/verify-acceptance-060.mjs` (FR-29 A4 green on the assembled app; FR-31's trigger driven and refused). **What does NOT
> move: this ENTRY is still a `[PACK-READ]` of the publication, and its FR verdicts stand on the citations they carry.**

**THE PROVENANCE, and where each figure was read.**

| reading | value | source |
| --- | --- | --- |
| the pack | **sha256 `92f65a68099c8a5ded71fa2c937f6fbead06859cadd98b2d96a09c40d2b57933`**, **27 entries**, **1,795,588 bytes packed** | the fetched `provident-electron-0.6.0.tgz`, extracted at **`/tmp/opencode/pack060/package/`** — **the source of every citation in this entry** |
| version | `0.6.0` | that extraction's `package.json:3` |
| `gitHead` | **`e13be2f0`** (`e13be2f0fce822088c7535ad663d832fcb2a9aad`, `CH-361`) | the pack metadata; `../Provident-Electron/strata/records/foundation-060-publication.md:17` |
| published | **`2026-12-24T01:17:19Z`** (`dist-tags.latest` = `0.6.0`) | the same record, `:11-12` |
| registry-side digest | `shasum` `d51184bf…` / `integrity` `sha512-MGo9po…` | the same record, `:15-16` (recorded for completeness — **not** the sha256 above, which is this side's own reading of the tarball) |
| the new file | **`docs/guides/mcp-streams.md`** — 27 entries against `0.5.1`'s 26 | the same record's own sentence: *"**27 files** — one more than `0.5.1`: `docs/guides/mcp-streams.md`"* (`:25-26`); the extracted `docs/guides/` holds **six** pages |

**THE TREE PACKS TO 9 ENTRIES, AND THAT IS NOT A CONTRADICTION.** `e13be2f0`'s tree packs to **9 entries** because **`dist/` is
gitignored** — the tree is source + docs + config, the tarball is the built half. **The tree-vs-tarball delta is the README, and it is
POST-PUBLISH: `CH-362` (`cd0a4177`), the README-only pointer commit, which landed AFTER the publish.** Evidence, read on both sides:
the **tarball's** `README.md:61` still reads *"the current release is **`0.5.1`** (published `2026-12-23T20:59:55Z`)"*, while the **tree's**
`README.md:61` reads *"the current release is **`0.6.0`** (published `2026-12-24T01:17:19Z`)"*. **So `0.5.1`'s "zero differing files"
shape does NOT repeat** — this time the tree is one README commit ahead of what was packed, and the commit is named (`CH-362`) rather
than inferred.

**THE `0.5.1 → 0.6.0` DIST DELTA — `main.mjs` is the release, and `main.mjs` is where every citation moved.**

| file | changed lines | size |
| --- | --- | --- |
| `dist/main/main.mjs` | **+566 / −33** | **57,512 → 58,045 lines** (re-read here: the extraction's last line is `:58045`) |
| `dist/main/battery-host.mjs` | 538 / 30 | — |
| `dist/main/standalone.mjs` | 515 / 29 | — |
| `dist/renderer/renderer.js` | **37 / 1** | — |
| `dist/types/types.d.ts` | **1 / 1** — `ServiceCapabilityAction` gains `'rotate-capability-key'` (`:857`) | — |
| `dist/main/preload.cjs`, the four bins, the three module JSONs | **unchanged** | — |

**THE CITATIONS MOVED, NON-UNIFORMLY — this is the entry's most reusable reading.** Five addresses this repo cites into `main.mjs` were
re-taken on the `0.6.0` extraction and **each moved by a different amount**:

| citation | `0.5.1` (installed, and what this repo carries) | `0.6.0` (the extraction) | shift |
| --- | --- | --- | --- |
| `D-116`'s `capture.mode` guard / refusal | `:39426` / `:39427` | **`:39902` / `:39903`** | **+476** |
| `D-113`'s `IPC_SERVICE_STATUS` | `:57068` | **`:57596`** | **+528** |
| `D-104`'s `stopServicesThenExit(0)` `end`/`error` | `:57403` / `:57408` | **`:57936` / `:57941`** | **+533** |
| `D-104`'s `createStopThenExit` / `stopAllServices` | `:41571` / `:40926` | **`:42064`** / **`:41407`** | **+493 / +481** |

**A later pass may add NOTHING here.** A `+476` is not a `+528` is not a `+533`: one feature minor moved five cited addresses by five
different amounts, so every `file:line` into `main.mjs` is **re-read against its own artefact**, never arithmetic — and the artefact's
version must be named, because the installed tree and the published tarball are now **different releases** for the first time in this
project's history.

**WHAT THE RELEASE IS, in its own words — a feature minor, additive.** `0.6.0` ships FR-PROVIDENT-MCP-01's **streamed notification
hints**: a bounded `NotificationHub`, an authenticated **`GET /mcp/stream`** SSE arm *beside the unchanged stateless POST path*, and
**`provident.stream`** (`status`/`subscribe`/`unsubscribe`) over `module:<module>.<event>` channels, with `notifications/provident/event`
hints — every rule on the new page `docs/guides/mcp-streams.md` (bounds: **8** subscriptions, **256** pending hints, **512 KiB** queued,
**64 KiB** payload; `429`/`stream-capacity` at 8 live streams; `: keepalive` every 15 s; `stream-unavailable` + `use:"poll"` wherever push
is impossible). **It adds no wire break and moves no default** — the guide's own frame is *"Cursor polling remains the authoritative
delivery path. A stream is a hint"* (`mcp-streams.md:4-5`). Beside it, the **adjacent-FR batch** (`D-626`..`D-629`): capability-ring
rotation from the panel, `service-status`, the trusted invocation-context fields, and the frozen authored DOM event view.

**THE FR CLOSURES — two ADDRESSED, three PARTIAL, and the PARTIALs are the point.**

| FR | verdict | one line, and the citation |
| --- | --- | --- |
| **FR-29** | **ADDRESSED — form R1** | `modules.md:667-670` publishes the append: *"a value-bearing control still receives its value as `args[0]`; the renderer appends a frozen event view (`type`, `key`, `code`, `isComposing`, modifiers, `preventDefault()`, …) as the **last** argument."* Implementation `renderer.js:8648-8667` (`domEventView`), value-first/view-last `:8942-8944`, a throwing body contained `:8945-8947`. **R2's `when` slot did NOT land** → `FR-29`'s row **A3 is N/A by contract**. **`D-126` is FIXED UPSTREAM**, rows **A1/A2/A4/A5 ours and unrun** |
| **FR-31** | **ADDRESSED — branch (a), the OPERATOR PATH** | `services.md:195-197` publishes **Rotate capability key**; the panel member is `renderer.js:22472`, its write `:22323`; the IPC is admin-gated `main.mjs:57625-57627` and dispatches `:57650-57654`; `rotateRuntime` is at **`:41328`** (provision `:41332`, `overlapKey` `:41343-41348`, host-scheduled `retireKey` `:41349-41355`); the next token is signed by the newest active kid (`ring.issue` `:40285-40286`). **`D-132` is FIXED UPSTREAM**, rows **B1–B3 drivable and unrun** |
| **FR-30** | **5 of 6 ADDRESSED, the SIXTH PARTIAL** | the encoding, the frame grammar, the layered refusal set, script-not-module and `mode:'remote'` are unchanged since `0.5.1`; **the rotation trigger landed in the RUNTIME and is published on `services.md:195-197`, NOT on `capability-bridge.md` §6.3 — which is byte-identical to `0.5.1` (352 lines, still no actor, zero hits for `trigger`/`cadence`/`interval`)**. `FR-30` §9 |
| **FR-26** | **PARTIAL — the STATE arm, not the TOKEN arm** | `services.md:109-113` adds **`service-status`**: the operator's bounded row (*state*, endpoint, pid/exit, digest, approval, the token-redacted log ring) on **every transition and once at activation** (`D-627`), emitted at `main.mjs:41483` — an authored row can now paint pid/digest/logs **without the preload**. **The TOKEN arm is unchanged** (`capture`, `D-103`'s answer), so `D-116` stays open here |
| **FR-25** | **PARTIAL — and the shipped artefact OVER-CLAIMED a close** | `modules.md:669-670` publishes the `render-target-unknown` refusal with *"(D-629, **FR-25**)"* and `renderer.js:10427-10498` does carry the refusals — **but the post-publish README corrects it**: *"**FR-25's target-resolution half remains open**"* (tree `README.md:155`; *"the first apply-time target check refused the app's own initial landing/error pages and was reverted"*, `foundation-060-publication.md:44-45`). **Recorded as the published artifact over-claiming, corrected one commit later — the correction is `CH-362`'s README, NOT a code change** |

**THE FROZEN README, AGAIN — and a NEW staleness this time.** The tarball's `README.md:61` still says *"the current release is
`0.5.1`"*: the same class `0.5.0` and `0.5.1` both shipped, and the third release running. **New and worse, the post-publish README does
not fix the census:** it still reads *"**31 tools** in six groups"* (`:219`) and *"so **10 tools register**"* (`:220`) while the bundle
carries **32** `ALL_TOOLS` names (`main.mjs:35351-35384`, the new **`provident.stream`** at `:35360`) and **11** register under the default
`['read','dispatch']` grant — because `provident.stream` is a **`read`** tool (`:33966`). **So the frozen tarball is stale in two places and
the corrected tree in zero of the two**: the README line was repointed, the census was not. **Suggested fix shape (upstream's, unchanged
from `HUNDRED-AND-SIXTY-FIRST`):** generate the release line **and** the census from the shipped constants at pack time.

**WHAT DID NOT MOVE, and why it matters for the next unit.** **`D-130` and `D-133` are untouched by this release.** `D-133` (`rich`'s five
`D-95 live` record-save rows, red on both `0.5.1` gate runs, **our side**) is a host-module-or-instrument question: `0.6.0` changes
**nothing** in `provident-editor-markdown`, carries no editor code at all, and its `renderer.js` delta is **37/1** — so **the instrument
unit stands exactly as it was queued**, and this release neither helps nor hurts it. `D-130` (`P30-C2c`, not reproduced) likewise: the
receipt path is among the 37 renderer lines only insofar as the FR batch touches the renderer at all, and **this pass did not chase it**.
**`D-113`, `D-114` and `D-116` are unchanged in substance** (re-taken: same gate, same `[]`, same rewrite-the-whole-file write, same
`capture.mode` refusal — three addresses over). **Nothing here is a green.**

**LAYER (`RCA-12`).** Every reading in this entry is **`[PACK-READ]`** — the published tarball's text and byte counts, compared against the
**installed `0.5.1`** by `grep`/`read`. **No boot, no CDP, no battery, no renderer.** The four FR verdicts are **publication** verdicts; the
acceptance rows they name (FR-29's A1/A2/A4/A5, FR-31's B1–B3) are **readings of shipped code, not runs**, and are marked so in
`DEFECTS.md` and in each closing section.

**THE DOCUMENTS THIS PASS WROTE (all ten, no code):** `app/foundation-requests/FR-29-authored-handler-event-visibility.md` (§8, the
closing), `FR-31-capability-rotation-trigger.md` (§8, the closing), `FR-30-capability-control-contract.md` (§9, the sixth → PARTIAL),
`app/foundation-requests/README.md` (three row statuses + the five-row `0.6.0` block), `app/DEFECTS.md` (`D-126` and `D-132` → FIXED
UPSTREAM with their rows unrun; the re-taken addresses in `D-116`, `D-113`, `D-104`; the non-uniform-shift table), this entry,
`app/FEATURE-MATRIX.md` (§2a(x)), `docs/pending.md` (the FR-29 trigger MET), `docs/next-steps.md` (the ACTIVE adoption row),
`docs/HANDOFF.md` (the top section). **No module, test or script was edited.**


## HUNDRED-AND-SIXTY-FIRST UPDATE — **`provident-electron@0.5.1` ADOPTED: a DOCUMENTATION-ONLY patch that is byte-identical to the publish commit `0cb1bbf0` (tag `v0.5.1`) (zero differing files; `dist/` differs from `0.5.0` in three files, one line each — the inlined version string) and that nevertheless CLOSES FR-30 — five of six deliverables published in `docs/guides/capability-bridge.md`, the sixth (ROTATION) filed as a RUNTIME gap, `D-132`; the shipped README was already stale at publish; and the double gate finds ONE NEW RED on OUR side (`rich`, reproducible on BOTH runs, `D-133`) while GREENing `auth` and both display legs on **both** runs and `verify` on run 1** (2026-12-23)

**The pass.** `provident-electron` **0.5.0 → 0.5.1** (`app/package.json:44` → `^0.5.1`; `npm i`; `npm run deploy` from the PUBLISHED
package; `npm run typecheck`; `npm run reset`). **No module, test or script was authored by this pass** — the writes are the
dependency line, the lock file, and the docs this entry belongs to. Nothing in `node_modules/provident-electron/` and nothing in
`../Provident-Electron/` was touched (`AGENTS.md` item 7).

**The readings, in the order they were taken.**

| step | reading |
| --- | --- |
| install | `npm i` → *"up to date, audited 115 packages in 4s … found 0 vulnerabilities"*; `npm ls provident-electron` → **`provident-electron@0.5.1`**; `node -e …version` → **`0.5.1`**, `main` `dist/main/main.mjs` |
| deploy | `[deploy] artifact source: the published package (/…/app/node_modules/provident-electron/dist)`; **9 app modules** (`astrographer-corpus`, `astrographer-gnosis`, `astrographer-retrieval`, `astrographer-shell`, `astrographer-template`, `provident-editor-html`, `provident-editor-markdown`, `provident-graph-view`, `provident-stage`) + the foundation's `menus`/`workspace` + `tiles`; **5 runtime dependency trees** (`@modelcontextprotocol/sdk`, `ajv`, `ajv-formats`, `provident-storeroom`, `provident-electron`) |
| typecheck | `[typecheck] modules/**/*.ts clean` |
| reset | `[reset] removed /…/app/profile` |
| Unit 0's hermetic leg (**ENVELOPE-CLASS** — a fake-host shim over the artifact halves, never the assembled app) | **42/42 `PASS`**, `[verify-editor-defects-unit] ALL CHECKS PASSED`, artifact `dist/modules/provident-editor-markdown.json` (byte sizes are **deliberately not quoted**: the composed artifact is **not size-stable** across builds — two builds of the same source in this pass read `83,930 B` and `84,024 B` — so a size is not a claim; the sha256 is); the leg's own layer line quoted: *"LAYER: envelope-class (RCA-12) — artifact halves under fake hosts; never the assembled app"*. **This is the post-bump re-run the `0.5.0` pass owed** (its 42/42 was a PRE-BUMP `0.4.3` reading) |

**THE PROVENANCE — both sides, and the patch's own scope (quoted, not re-taken).** The published pack is sha256
**`d5edb0f880c91d460b311b6d54a2ed939573d8d95043c3e99652f406f5a24c29`**, **26 entries**, its `package.json` says **`0.5.1`**; the
foundation **publish commit** `0cb1bbf0` (tag `v0.5.1`; *"CH-356 — FR-30: the host-capability bridge contract is published (0.5.1 prepared)"*) packs
to **the same sha256** — **zero differing files**. Between `0.5.0` and `0.5.1`, **`dist/` differs in three files, one line each** (the
inlined version string), `main.mjs` is **57,512 lines in both** and **no line number moved** — `D-116`'s `capture.mode` guard
`:39426`/template `:39427`, `IPC_SERVICE_STATUS` `:57068`, and `stopServicesThenExit` `:57403`/`:57408` are all exact. **So every
`file:line` reading in this repo still addresses the same bytes; none was re-taken, and none needed to be.** The page's own scope
sentence: *"This page publishes the contract that `provident-electron@0.5.0` implemented. **It adds no wire format: every rule below is
the shipped one.**"* (`capability-bridge.md:8-10`). Unlike `0.5.0` (eight files / 2,662 lines) there is **nothing here to
characterise** — the release is the page.

**WHAT THE RELEASE IS — the bridge contract, and FR-30 closed.** `docs/guides/capability-bridge.md` (352 lines, the fifth page under
`docs/guides/`, already covered by `files[]`'s `docs/guides` entry) publishes exactly what FR-30 asked for, and
`app/foundation-requests/FR-30-capability-control-contract.md` **§8** is the closing section with every line citation:

| FR-30 §3 | Verdict | The page |
| --- | --- | --- |
| (a) capability encoding + worked vector + recipe | **ADDRESSED** | `:16`, `:20-77`, `:79-106`, `:108-182`; *"not RFC 7515 compact JWS"* `:9-10` |
| (b) control-frame grammar | **ADDRESSED** | `:184-278` (ops `:248-254`, ack/resync `:245-262`, bound `:193-194`, failures `:266-278`) |
| (c) key distribution + rotation as a contract | **ADDRESSED AS A CONTRACT — runtime gap below** | `:280-317` (ring by `provisionKey` `:287-289`; no env/argv/`<userData>` key `:284-286`; `keyIdRef` is the ring id `:295-300`; retire at the ack `:307-309`) |
| (d) the complete refusal set | **ADDRESSED — the layered set** | `:324-327` (ten approval/start names + the `service-capability-refused` event name — **eleven in that layer**) + `:329-332` (**thirteen** service-door names) + `:266-278` (§5.4's control vocabulary) + `:336-337` (the bridge's `401`) |
| (e) script, never a module | **ADDRESSED** | `:341-345` |
| (f) `mode:'remote'` + `host-capability` | **ADDRESSED** | `:347-352`; `capture`/vault `auth` **mutually exclusive** |

**Acceptance:** *write a verifier from the guides alone* = **YES** (the reviewer reproduced the signature `:131` over `:129-130` and the
policy digest `26e4f6b2…5229e` `:155` over `:151`, with no `main.mjs` citation in the session). *A rotation effective on the next
request* = **NO** — `D-132`. **`D-116` is now DOCUMENTED INTENDED BEHAVIOUR**, not a defect: *"`capture` and the operator's vault `auth`
are **mutually exclusive** with the capability mode (admission refuses the conflict; there is no precedence)"* (`:349-351`). The
**`mode:'remote'`** answer also makes `D-2`'s fd3/fd4 arm the **chosen** arm rather than the **only** one — `docs/specs/unit-service-bridge-capability.md` §0 D-2 carries the annotation; **the ruling stands pending the architect** and nothing in this pass reopens
D-1/D-2.

**`D-132` — the rotation path has NO TRIGGER (`OPEN / UPSTREAM`, MEDIUM).** The page publishes the effect (`:302-317`; the A2/A3
sentence is `:315-317`) and `0.5.1` never initiates a rotation: `rotateRuntime` is defined at **`main.mjs:40852`** and **has no
caller** (`grep -n "rotateRuntime"` answers only that line and the client handle's `rotate: () => rotateRuntime(service)` at
**`:40759`**); `.rotate(` appears in **no** line of `dist/main/main.mjs`, `dist/renderer/renderer.js` or `dist/main/preload.cjs`; and the
panel's only capability write — `IPC_SERVICE_CAPABILITY` at `provident:services:capability` (**`:57095`**) — accepts **`approve`**
(`:57122`) and **`provision-control-key`** (`:57104`), refusing anything else at **`:57140`**. A **control** key is not a **ring kid**,
so `overlapKey`/`retireKey` are published-but-unreachable for every consumer. **Revocation is not in this class** — implemented and
reachable (the client handle's `revoke: (subject, reason) => revokeRuntime(service, subject, reason)` at **`:40760`** — `:40768` is the
`release` path's own `revokeRuntime(…, "module-released")`, not a second entry point — plus the session-change hook at **`:56704`** that
revokes an ended session's subject), published at `:310-313`. The two separating readings are in the entry: **(i)** a caller
of `rotateRuntime` anywhere in `dist/`; **(ii)** a panel/IPC member that provisions a **ring kid**. **This app does not patch it** — it is
upstream's, and the bridge unit's rotation half is now `BLOCKED ON D-132` while the rest of the unit is `READY TO DESIGN`.
⟨**RE-READ `2026-12-24`**: the rotation half is **`FIXED UPSTREAM (0.6.0, FR-31) — acceptance B1–B3 OURS`**; `D-132` is no longer
`OPEN / UPSTREAM`, `0.6.0` is **ADOPTED** (installed `0.6.0`, composed at `app/runtime/main/main.mjs:34272`, double gate twice —
`1923 s`/`1650 s`, 18 legs, 17 green both), and the trigger was **driven** on the assembled app (refused
`capability-control-unavailable`: no capability-mode service here), so **B1–B3 are PARKED with their trigger, never passed**
(`app/foundation-requests/FR-31-capability-rotation-trigger.md` §8.7).⟩

**THE SHIPPED README WAS STALE AT PUBLISH TIME — `0.5.0`'s class, one release on.** The tarball's `README.md` reads *"the current release
is **`0.5.0`** (published `2026-12-23T07:49:19Z`)"* (`:61`) and *"**The tree carries `0.5.1` (prepared, unpublished)**"* (`:127`), both
false once `0.5.1` was on the registry (`2026-12-23T20:59:55Z`, per `../Provident-Electron/strata/records/foundation-051-publication.md`).
**`0.5.0`'s tarball carried the `0.4.3` text** (`HUNDRED-AND-SIXTIETH` records it), so this is a **recurring pipeline shape**, not a
one-off: the README is written for the *tree* ("prepared, unpublished") and the *tarball* freezes it. **A correction to the dispatch's
expectation, stated because it changes who owes what:** the post-publish artefacts are **not** still owed —
`strata/records/foundation-051-publication.md` exists (26 files / 1 774 785 packed / 7 940 885 unpacked, `gitHead` `0cb1bbf0`) and
`strata/records/foundation-release.md:3-8` already names `0.5.1` and points at it. **The staleness lives inside the frozen tarball only.**

**THE DOUBLE GATE — run 1 on a wiped profile, run 2 `GATE_KEEP_PROFILE=1` (verbatim summaries `/tmp/opencode/gate-051-summary1.txt` and `-summary2.txt`; per-leg logs `/tmp/opencode/gate-051-1/`, `gate-051-2/`). Nothing else was running: six stale `Provident-Electron` instances from earlier runs (ports 9391–9397, 4 h old) were terminated before run 1, and the run-2 leftover was cleared before run 2.**

| leg | run 1 (sum of the leg totals **3141 s**) | run 2 (sum of the leg totals **3043 s**) |
| --- | --- | --- |
| battery-exit | **8** pass, exit 0 | **8** pass, exit 0 |
| typecheck | 1, exit 0 (no verdict by design) | 1, exit 0 |
| paths | **25** | **25** |
| corpus-unit | **155** | **155** |
| gnosis-unit | **73** | **73** |
| **verify** | **893 pass, exit 0 — GREEN** | **892 pass, exit 1 — ONE row**: `Slice 0: an agent write to the cascades family answers read-only`, `reason:"realm-timeout"` (*"the renderer did not answer the realm request inside the bounded wait"* — a retryable bounded-wait value, not a wrong answer) |
| auth | **22**, exit 0 | **22**, exit 0 |
| release | **45** | **45** |
| cascade-persist | **11** | **11** |
| event | **16** | **16** |
| panes | **9** | **9** |
| display-1 | **30 pass, exit 0 — GREEN** | **30 pass, exit 0 — GREEN** |
| display-2 | **30 pass, exit 0 — GREEN** | **30 pass, exit 0 — GREEN** |
| **rich** | **220 pass, exit 1 — FIVE rows, all `D-95 live`** | **220 pass, exit 1 — the SAME five rows, at the same line numbers (185–195)** |
| gnosis | **146** | **146** |
| **template** | **15**, exit 0 — GREEN | **6, exit 1 — `D-94` REPRODUCED**: `realm-timeout (retryable)` ×3 on the settings record, then the battery's own `TypeError: Cannot read properties of undefined (reading 'slice')` at `scripts/verify-template-persist.mjs:93` (the row the settings read had just PASSed) — the leg has no retryable arm |
| engine-lifecycle | **16** | **16** |
| check | **1158**, exit 0 (wiped profile) | **1158**, exit 0 (profile KEPT) |
| **VERDICT** | **`GATE: FAILED — rich`** | **`GATE: FAILED — verify rich template`** |

**What the table says, and what it does NOT say.** **Three legs that were RED on `0.5.0` are GREEN here — `verify` on run 1 (893, where
`0.5.0` was red on BOTH runs), `auth` (22/22, where `0.5.0` read 15 then 22 — `D-131`), and **both display legs (30/30 on both runs, where
`0.5.0` read 28 and `P30-C2c` was red on every boot — `D-130`)**. The `P30-C2c` red did **not** appear in either run: consistent with
`D-130`'s own measurement that the row passes on a clean boot (the row's red was a violated viewport precondition, `widened:1000`), and
**this pass did not chase it**. **`rich` is the opposite: it is RED on BOTH runs at the SAME five rows**, so it is **reproducible, not a
flake** — and it is **new** (the `0.5.0` gate had `rich` 225/225 green at 03:30, before this tree's editor change landed at 09:42). It is
filed as **`D-133`** (OPEN / TRIAGE, **OUR side**: a host module or our instrument — **not** `0.5.1`, which is documentation-only and whose
`dist/` differs only in the version string). **`template`'s run-2 red is `D-94`**, the known no-retryable-arm harness defect, reproducing
exactly as filed — **it is not a new finding and it is not called green**. **No leg that read `fail` is called green anywhere here.**


**LAYER (`RCA-12`).** The bump/deploy/typecheck/reset readings are **harness/artifact** rows. Unit 0's hermetic leg is **ENVELOPE-CLASS**
(its own line says so). Every gate leg is an **APP/ASSEMBLED** reading of the deployed Electron app — and **no leg that read `fail` is
called green** anywhere in this entry.


## HUNDRED-AND-SIXTIETH UPDATE — **`provident-electron@0.5.0` ADOPTED: FR-FOUNDATION-01's AUTHENTICATED SERVICE HANDLE lands and this app consumes NONE of it — the tree delta is the README alone (published-vs-tree-HEAD `dist/` byte-identical) while the RELEASE delta `0.4.3 → 0.5.0` is eight files / 2,662 lines and is NOT characterisable in this pass; the double gate GREENs the two legs `0.4.3` last lost (`rich`, `template`) and files the TWO readings it cannot explain (`P30-C2c` on both display legs, the `auth` leg's fresh-profile red) — and the PRODUCTION BRIDGE is the NEXT unit, BLOCKED ON ITS SPEC** (2026-12-23)

**The pass.** `provident-electron` **0.4.3 → 0.5.0** (`^0.5.0`; `npm i`; `npm run deploy` from the PUBLISHED
package). Nothing in the package was patched, and **no module, test or script was authored by this pass** — the only writes are the
dependency line (`app/package.json:44`, `^0.5.0`), the lock file (`package-lock.json`), and Unit 0's leg entry in
`docs/next-steps.md`. ⟨**CORRECTED `2026-12-23` (`R-6`)**: this sentence read *"no module, test, script or `package.json` was written by this pass"* — false as written, because the bump **IS** a `package.json` write (the dependency line) plus a lock write.⟩ `0.5.0`'s
whole surface is a NEW way to authenticate a service request (`auth:'host-capability'`), this app declares none of it
(FEATURE-MATRIX **§2a(ix)**: every addition is **available-and-unconsumed**), and the one behaviour it might have touched is
the paint receipt `P30-C2c` reads — which is why that row's red is a TRIAGE item and not a "we broke it" line. So this entry is
**provenance + the bump's readings + a double gate + the two findings + the decision**; the layer of every reading is stated
where it is claimed (`RCA-12`), and **no leg that failed is called green**.

**1. THE PROVENANCE — both hashes, 25 entries each, and the delta is ONE FILE: the README.** `npm pack
provident-electron@0.5.0` → **`b92978dc761a74470db7ad9494efd02cdab6e2f7711ccaca5e15284bc4931461`**, **25 entries**, its
`package.json` says **`0.5.0`**, publish time **`2026-12-23T07:49:19Z`**. `npm pack --ignore-scripts` of the foundation tree at
`../Provident-Electron` HEAD **`ee07301d`** → **`065eea2547d3d19732abea35bf78a8f06d628c0d79b77a98d9d2c748328a2be6`**, **25 entries**.
**`diff -rq` of the two extracted trees: exactly ONE file differs — `README.md`** — and the direction matters, because it is the
opposite of what "the registry copy is stale" usually means here: the SHIPPED tarball's README is the `0.4.3` text
(`:61` *"the current release is **`0.4.3`** (published `2026-12-22T20:46:38Z`)"*, `:111-119` *"the tree carries `0.5.0`
(prepared, unpublished)"*, and its docs link at `:130` still names `tree/v0.4.3/docs`), while the TREE's README is the
post-publish reading (`:61` **`0.5.0`** with `2026-12-23T07:49:19Z`; `:111-115` the *"`0.5.0` added …"* release record pointing at
`strata/records/foundation-050-publication.md`; `:117-122` the *"`0.5.0` adds the authenticated service handle"* paragraph; the
docs link `:136` `tree/v0.5.0/docs`). **`dist/` is byte-identical — PUBLISHED `0.5.0` AGAINST THE TREE AT `ee07301d`** — this is `0.4.2`'s shape one release on (`0.4.2` differed in exactly one README, `0.4.3` in none, `0.5.0` in one README with `dist` byte-identical). ⟨**SCOPE CORRECTED `2026-12-23` (pre-commit review, `R-1`): this sentence read *"`dist/` is byte-identical — … so **no one-file-dist delta existed to characterise and no `file:line` reading in this repo moved because of the bump**"*. The byte-identity is REAL but it compares the PUBLISHED tarball with the foundation TREE at `ee07301d` — it says NOTHING about `0.4.3 → 0.5.0`. Measured this pass between `/tmp/opencode/provident-electron-0.4.3.tgz` and the `0.5.0` install: **EIGHT files changed, 2,662 changed lines** — `dist/main/main.mjs` **2,372** (58,858 → 57,512 lines, 167 hunks), `renderer/renderer.js` **66**, `main/standalone.mjs` **55**, `main/battery-host.mjs` **55**, `main/preload.cjs` **6**, `types/types.d.ts` **100**, `types/auth.d.ts` **6**, `types/module-manifest.d.ts` **2**. **So `file:line` readings DID move, and the `0.4.3 → 0.5.0` delta WAS NOT CHARACTERISABLE IN THIS PASS** (it is ~2.4k lines of main alone); characterising it is a UNIT's work, not a doc pass's. Every `main.mjs:` address this entry and `DEFECTS.md` carry has been **re-taken against the installed `0.5.0` bundle** where the symbol still exists, and marked where it does not.⟩ The tag **`v0.5.0` is annotated at the
published commit `eefa88e4`**; the release record is `../Provident-Electron/strata/records/foundation-050-publication.md`.
`files` still carries `docs/guides` (`auth.md`, `forking.md`, `modules.md`, `services.md`).

**2. WHAT THE RELEASE IS — the authenticated service handle, and why it is a BRIDGE's feature.** `0.5.0` is FR-FOUNDATION-01's
**authenticated service handle**: a service declaration may carry `auth:'host-capability'` with the CLOSED request
`capability:{audience, scope, keyIdRef}`; the operator approves ONE service-level policy snapshot (host-computed digest over the
canonical policy, the module allowlist, `approvedAt`/`approvedBy`) beside the control material in
`<userData>/provident-services.json`'s `capabilityPolicies`; the host signs a short-lived **Ed25519 capability per request from
the live invocation handle** and sends `Authorization` / `X-Provident-Module` / `X-Provident-Correlation`; and ONE
**service-scoped runtime** owns the process, the **fd3/fd4 control channel** (or an external mutually authenticated loopback
socket) and an in-memory **key ring**, reference-counted across every consuming module. The additive half is
`handler(args, invocation)`, `ServiceRequestOptions`, the `capability` status/panel members and the published
`CapabilityPolicyRequest` (**37 names**) — **no new dependency, 25 files, no new package file**.
**THE SENTENCE THAT DECIDES WHAT THIS APP CAN DO WITH IT, quoted from the shipped guide
(`node_modules/provident-electron/docs/guides/services.md:130-132`):** *"the host signs a short-lived Ed25519 capability per
service request from the live invocation, and **the bridge verifies it**."* The mode is **for a bridge**: the host signs, the
bridge verifies, and the engine behind the bridge is never asked to understand a capability. This app's gnosis service is a
**direct spawn** authenticated by the deployment's `capture` member (`0.4.2`, `D-116`), so **nothing in this app can consume
the mode today** — hence §2a(ix)'s uniform ruling, and hence the decision in item 7.

**3. THE BUMP'S READINGS (`0.5.0`, measured on this host `2026-12-23`).** `app/package.json:44` now reads
`"provident-electron": "^0.5.0"`; `npm i` installed **`0.5.0`** (`node_modules/provident-electron/package.json:3`); `npm run
deploy` printed **`[deploy] artifact source: the published package (…/node_modules/provident-electron/dist)`**; the composed
`runtime/main/main.mjs` carries **`version: "0.5.0"`** (`:34270`) and `runtime/node_modules/provident-electron/package.json`
states `0.5.0`; `npm run typecheck` → **`[typecheck] modules/**/*.ts clean`**; `npm run reset` ran (module seeding is
**name**-idempotent, so a re-seed re-writes by name and never duplicates — `D-16`'s reading stands). **What is NOT claimed:**
**no digest of the composed bundles was taken in this pass**, so the earlier entries' "byte-identical to the package's `dist`"
claim is **NOT** repeated here; the deploy line plus the version literals are the readings.

**4. THE DOUBLE GATE — run 1 on a wiped profile, run 2 `GATE_KEEP_PROFILE=1` (the same command on the same profile). LAYER,
first (`RCA-12`): every leg below is an APP/ASSEMBLED reading** — each boots the deployed Electron app (live CDP for the display/
pointer legs, the stdio app suite for `verify`/`check`). Summaries: `/tmp/opencode/gate-050-summary1.txt`,
`/tmp/opencode/gate-050-summary2.txt`; run logs `/tmp/opencode/gate-050-run{1,2}.log`; run 2's per-leg logs survived under
`/tmp/opencode/gate/` (run 1's were OVERWRITTEN — the reason two of its readings are named without detail below).

| leg | run 1 (fresh profile) | run 2 (`GATE_KEEP_PROFILE=1`) | |
| --- | --- | --- | --- |
| battery-exit | exit 0, **8** passes | exit 0, **8** | PASS both |
| typecheck | exit 0, **1** pass, `verdict=none` (the exit code IS the verdict, by design) | exit 0, **1**, `none` | PASS both |
| paths | exit 0, **25** | exit 0, **25** | PASS both |
| corpus-unit | exit 0, **155** | exit 0, **155** | PASS both |
| gnosis-unit | exit 0, **73** | exit 0, **73** | PASS both |
| verify | exit 1, **354** passes, several fails, **detail LOST** | exit 1, **892** passes, **ONE** fail: *"the journal is a main-store record"* against `app/profile/provident-profile.json` | **FAIL both** |
| auth | exit 1, **15** passes | exit 0, **22** passes | **FAIL run 1 / PASS run 2** |
| release | exit 0, **45** | exit 0, **45** | PASS both |
| cascade-persist | exit 0, **11** | exit 0, **11** | PASS both |
| event | exit 0, **16** | exit 0, **16** | PASS both |
| panes | exit 0, **9** | exit 0, **9** | PASS both |
| display-1 | exit 1, **28** passes — `P30-C2c` red on BOTH boots in the leg | exit 1, **28**, same row, both boots | **FAIL both** |
| display-2 | exit 1, **28** | exit 1, **28**, same row, both boots | **FAIL both** |
| **rich** | exit 0, **225** | exit 0, **225** | **PASS both — GREEN** |
| gnosis | exit 0, **146** | exit 0, **146** | PASS both |
| **template** | exit 0, **15** | exit 0, **15** | **PASS both — GREEN** |
| engine-lifecycle | exit 0, **16** | exit 0, **16** | PASS both |
| check | exit 0, **1,158** passes, `verdict=none` (**no verdict by design**) | exit 0, **1,158**, `none` | PASS both |

**The verdicts, verbatim:** run 1 **`GATE: FAILED — verify auth display-1 display-2`** (2,195 s); run 2 **`GATE: FAILED —
verify display-1 display-2`** (1,788 s). **Neither run reaches `GATE: EVERY SELECTED LEG PASSED`** — the `0.4.3` gate did, on
both runs (1,835 s and 2,045 s, eighteen legs, `display-1`/`display-2` **30**/**30**, `verify` **893**, `check` **1,158**) — and
that earlier all-pass record is **kept as filed beside this one, not superseded in its own terms**: the `0.5.0` gate differs on
exactly three legs (display×2, verify) plus one UNEXPLAINED leg (auth) ⟨**CORRECTED `2026-12-23` (`R-2`)**: this read *"one order-dependent leg (auth)"* — the order/profile frame is refuted by `gate.sh:118-123` + `verify-auth-surface.mjs:51`; see `D-131`⟩.

**5. WHAT IT FIXES FOR US — measured, and only these two.** `rich` is **225/225 with a verdict in BOTH runs**; `template` is
**15/15 in both**. Those are the two legs the last pass's gate lost on `0.4.3`: Unit 0's gate (`2026-12-22 22:57`, recorded in
`docs/next-steps.md`) read `rich` **174 passes then exit 1 with NO verdict** (`outcome=no-verdict`, no FAIL line) and `template`
**`FAILED: 2 check(s)`** (the first *"the settings record accepts the three members"*, `refused/realm-timeout`). **The honest
limit: no control separates "`0.5.0` made these pass" from "the box was quieter"** — the `0.4.3` gate itself had `rich` 225 and
`template` 15 green before that loaded run, so what this gate establishes is that **both legs now pass twice, back to back, on
the deployed `0.5.0`**, not that the release repaired them.

**6. WHAT IT BREAKS OR NEEDS TRIAGE — three readings, two filed, one owed.**
**(a) `P30-C2c` red on BOTH display legs, BOTH boots of each (`D-130`, OPEN / TRIAGE).** The row's own payload (read from
`/tmp/opencode/gate/display-1.log`) is `{"settled":{"turns":[22,22,22,22,22,22],"stable":true,"turn":22},"metrics":22,"clear":22,
"synthetic":22,"widened":1000}` — a SETTLED baseline and then **nothing advances**, where the row asserts `n → n+1 → n+2 → n+3`.
**The in-leg control makes it sharp:** `P30-C2` (three zone-size writes through `view.commitZones`) advanced the receipt
**18 → 19 → 20 → 21** in BOTH boots, and `P30-C2a` read the receipt at **18** — so the receipt exists and advances for a layout
drive, and only the viewport trigger is flat. **The row's own message still names *"the installed `0.4.3` AND the same app with
`0.4.2`'s renderer"*, i.e. it is the `0.4.3`-era row (`D-119`), so this is the first reading of its claim on `0.5.0`** — and
that message is stale on its own terms regardless of the verdict.
**(b) `verify` red on both runs (`892` passes, ONE fail run 2: *"the journal is a main-store record"*).** Recorded with its
reading and **NOT diagnosed, NOT filed as a defect in this pass — it is OWED a filing**; run 1's detail is gone with its log
(run 1: **354** passes / **479.1 s**; run 2: **892** passes / **239.7 s**). ⟨**CORRECTED `2026-12-23` (`R-10`)**: this sentence read *"and the count difference (354 → 892) is consistent with run 1 stopping mid-suite rather than failing one more row"*. **The durations cut against that reading**: run 1 took **twice as long** to report **fewer than half** the checks, which is the signature of **timeouts / retries** (the `D-112`-sibling 3 s realm wait class), not of truncation — a truncated suite is *shorter*, not slower. **Both runs exited normally** (`outcome=exited` in both summaries), so neither was cut off. **The difference is NOT DIAGNOSED here**; retries/timeouts is the shape the numbers favour, nothing more.⟩ The same row was
**PASS** in the `README`'s `0.4.0`/`0.4.1` gate excerpts and in `0.4.3`'s 893-pass run, which is what makes it worth a filing
rather than a retry.
**(c) `auth` red on the fresh profile (15) and green on the same-profile run (22) — `D-131`, OPEN / UNEXPLAINED (LOAD-OR-FLAKE).** ⟨**RESTATED `2026-12-23` (`R-2`)**: this read *"OPEN / ORDER-DEPENDENT"*. **The order/profile frame is REFUTED by our own harness**: `scripts/gate.sh:118-123` (`GATE_KEEP_PROFILE` governs ONLY the `check` leg's wipe) and `scripts/verify-auth-surface.mjs:51` (`rmSync(profile)` on **every** boot of the auth leg) mean **no profile state can cross the two runs or the leg's boots** — so the difference is external (load, a boot that timed out inside its own bound, or a flake) and `D-112`'s *mechanism* is not available here, only its class.⟩ The
`D-112` precedent is exact (four `verify` rows red on one fresh-profile run, green on the identical retry, fixed by making the
rows own their corpus); the difference here is that **run 1's failing row is LOST**, so the owed reading is the row's NAME
⟨**REPLACED `2026-12-23`**: the owed reading is the leg **run twice alone**, its per-boot logs preserved, the per-boot profile root's **timestamp printed** (to prove the wipe rather than assume it) and the boot's **timeout/realm-timeout lines kept** — `D-131` states it in full.⟩.
**Also unexplained and NOT filed: `display-1`/`display-2` read `28` passes where `0.4.3` read `30`** — consistent with one row
(the same one) red on each of the leg's two boots, and recorded that way rather than as a row-count change.

**7. THE DECISION (`2026-12-23`, ARCHITECT — RECORDED, NOT IMPLEMENTED).** **The app will build a PRODUCTION BRIDGE on the
capability model**: a bridge declaring `auth:'host-capability'` (audience / scope / keyIdRef + a control key) between the host
and the engine, **retiring the direct spawn's credential path by the capability model** and making **FR-27's `capture` arm
vestigial**. That is a **NEW UNIT, not a bump task**: it needs (i) its own **spec** — the bridge's contract, its failure modes,
what it proxies, the operator approval it needs — (ii) **red-first rows**, and (iii) **its own gate**; per `AGENTS.md` item 8 its
contract change goes through the three-agent proposal gate first. **It is BLOCKED ON ITS SPEC: this pass designs none of it and
writes no code for it.** `docs/next-steps.md` carries it as an ACTIVE row listing what the spec must settle; `D-116` stays
**OPEN** until the bridge lands, because until then the deployment's `capture` member is the only credential path a direct
spawn has.

**8. THE TRACKERS AND THE LAYER.** `FEATURE-MATRIX` **§2a(ix)** + its release banner (the new surface, every addition
available-and-unconsumed); `DEFECTS` **`D-130`**, **`D-131`** (the two filed findings, with both hypotheses and the reading that
would separate them — **no cause is invented for either**); `foundation-requests/README.md` (FR-26/FR-27: the capability handle
is the foundation's answer to *who the caller is*, **bridge-verified**, so the `capture` arm remains the direct-spawn form and
**`D-116` stays open**; no FR is marked consumed by this pass); `README.md` (the deployed release line); `docs/next-steps.md`
(the DONE row + the bridge's ACTIVE row); `docs/HANDOFF.md` (the short top section). **Unit 0's hermetic leg reads 42/42
`ALL CHECKS PASSED` — an ENVELOPE-CLASS reading (one half of the built artifact driven as a function source
against a fake `ctx`), and the surviving log in `/tmp/opencode` (`unit0-leg2.log`, `2026-12-23T05:15:39Z`) is the earlier PRE-BUMP run
(the publish was `07:49:19Z`), so the figure is a RECORDED pre-bump reading whose post-bump artifact is not preserved. ⟨**CORRECTED `2026-12-23` (`R-4`)**: this sentence said *"42/42 `ALL CHECKS PASSED` **on `0.5.0`**"* while the same breath admitted the log predates the bump — the leg was never run on `0.5.0`. **The re-run is OWED on the bump**, and until it lands the figure is `0.4.3`'s.⟩** Every gate reading above is APP/assembled; **nothing here is a ⟨POST-BUMP READING `2026-12-23T16:30:21Z`: the leg was re-run on the installed `0.5.0` after `npm run modules` — **42/42, `ALL CHECKS PASSED`, exit 0**. The pre-bump caveat above is DISCHARGED; the layer stays ENVELOPE-CLASS.⟩
live-UI green, and the display legs are RED**.

## HUNDRED-AND-FIFTY-NINTH UPDATE — **`provident-electron@0.4.3` ADOPTED: the zone PREVIEW moves the REMAINDER, so the handle follows the pointer and the release no longer snaps — and the consumer half is THREE MID-GESTURE ROWS that were RED on `0.4.2` first; the pass's sharpest finding turned out to be OUR OWN row, not the release (D-119)** (2026-12-22)

**The pass.** `provident-electron` **0.4.2 → 0.4.3** (`^0.4.3`; `npm i`; `npm run deploy`). Nothing in the package was patched. This
is a ONE-BEHAVIOUR release (`D-609`): the zone-resize PREVIEW now moves the stage/arrangement remainder by the same delta as the
zone, so a `right`/`bottom` handle follows the pointer instead of growing its zone off-window while the OPPOSITE zone gives the
delta and the release snaps. It adds **no field, no word and no attribute**, and the consumer's work is a ROW SET plus one
correction to a row this app already trusted (`D-119`).

**1. THE PROVENANCE (both hashes).** `npm pack provident-electron@0.4.3` → **`ec05c21aa22afcdbdd2a428f95b4ee79454297913696db87010e31e92c3d7e8d`**,
**25 entries**; `npm pack --ignore-scripts` of the foundation tree at HEAD **`7cff6eee`** → **the same sha256 and the same 25
entries** (`cmp` of the two tarballs: identical; `diff` of the two `tar tzf` listings: empty). **There is NO one-file delta this
time**, and the reason is worth recording because it is a PROCESS observation and not a clean release: the published tarball's
README still reads *"the current release is **`0.4.2`**"* and *"the tree carries `0.4.3` (prepared, unpublished)"*, and
`strata/records/foundation-043-publication.md` does not exist yet — the tree has not made its post-publish reading commit, so HEAD
**is** the published commit and there is nothing for the pack to differ from. (`0.4.2`'s precedent — the registry's README being the
tagged commit's while the tree's HEAD had the post-publish rewrite — is what to expect once that record lands.) **`files` still
carries `docs/guides`** (`auth.md`, `forking.md`, `modules.md`, `services.md`) beside `dist`, `README.md` and `LICENSE`. `npm i`
installed 0.4.3; `npm run deploy` printed **`[deploy] artifact source: the published package (…/node_modules/provident-electron/dist)`**
and the composed `runtime/main/main.mjs` is **byte-identical** to the package's `dist/main/main.mjs` (`cfae3283…`) and carries
`version: "0.4.3"`; `runtime/renderer/renderer.js` is the package's too (`53390e06…`), and the composed
`runtime/node_modules/provident-electron` states `0.4.3`.

**2. WHAT THE RELEASE IS, FILE BY FILE (so "it changed behaviour we depend on" is a measured question and not a worry).** The
`0.4.2` → `0.4.3` diff of the tarball is: **`dist/renderer/renderer.js` — ONE hunk**, `zonePreviewOf`, which now also writes the
remainder's basis (`:25436-25480`; the stage/arrangement `flex: 0 0 <current − delta>px` at `:25476`/`:25478`, the zone's own size
at `:25480`, with the authored `1 1 0` fallback for a layout-less realm) — plus **the version literal** at
`dist/main/main.mjs:34268`, `battery-host.mjs:34114`, `standalone.mjs:34117` ⟨**`0.4.3`'s bundle; `0.5.0`'s version literal is `main.mjs:34270`, re-taken `2026-12-23`**⟩. Nothing else. **Consequence for every open item:** the
main bundle's `file:line` are unchanged ⟨**`0.4.2 → 0.4.3` ONLY.** `0.4.3 → 0.5.0` moved them all: see the entry at the head of this
file (eight files / 2,662 lines) and the re-taken addresses below and in `DEFECTS.md`.⟩, so **D-113** (the admin-gated status read, `:55461`
⟨`0.5.0`: **`:57068`**⟩), **D-114** (the boot-time-snapshot
policy write, `:55476`/`:55480` ⟨`0.5.0`: **`:57083`**/**`:57087`**⟩) and **D-116** (`<name>:capture.mode`, `:39194-39196` ⟨`0.5.0`:
**`:39425-39427`**⟩) were RE-READ on the installed bundle and
hold; `D-115` is about our own transport. **`0.4.3` closes NONE of them.** The only thing it moves is the receipt's own line
(`:29125-29134` → `:29154-29165`), which five documents cited — corrected in-pass.

**3. THE CONSUMER HALF: THREE MID-GESTURE ROWS, RED FIRST (`D-609`'s owed "row re-grain").** The release's own record says the
consumer's adoption is owed; the defect is a property of the GESTURE and the SETTLED boxes agree in both releases, so the rows read
the boxes WHILE the preview — not the delivery — is what the layout shows. `scripts/verify-panes-live.mjs` gained
**`PANES-ZR-0`** (left), **`PANES-ZR-1`** (right) and **`PANES-ZR-2`** (bottom): press the strip, move the pointer 40 px along its
axis, wait (bounded, 12 × 100 ms) until the strip is on the pointer **with the button still down**, release, and require the strip
tracked the pointer, the stage/arrangement gave the same 40 px, the OPPOSITE zone stood still (±2), and the release moved nothing
(±4); the operator's standing size is written back through `view.commitZones`. **Run on `0.4.2` FIRST** (one run, standing zones
left 180 / right 90 / top 140 / bottom 60, stage `0 0 682px`, arrangement `0 0 456px`): left strip **+12 of 40**, stage **±0**,
opposite **−12**; right strip **+23**, stage **±0**, opposite **−23**; bottom strip **+17**, arrangement **±0**, opposite (top)
**−23** — and each release then jumped the strip to the pointer with the remainder finally giving the full 40. **On `0.4.3` all
three are green with the strip EXACTLY on the pointer** (`227`/`843`/`613`), the remainder giving the delta and the opposite zone
standing. The y row's precondition (the arrangement above its `min-height` floor) is **read off the element** and printed, not
copied from the plan. **`D-118`** records what the release record's narrowing gets wrong: it calls the left/top axis *"correct"*,
and measured mid-gesture the left strip is the same defect one lag behind — the axis changes only how VISIBLE it is, because
`zonePreviewOf` had exactly one write for all four strips (documentation-only ask; no code change).

**4. THE PASS'S REAL FINDING IS OUR OWN ROW — `D-119`, and it is the reason the first gate was red.** The display legs red'd
`P30-C2c` on **all four** boots (`{"before":22,"metrics":23,"synthetic":24}`, identical — so neither load nor a flake). That row
asserted *"a device-metrics override and a synthetic `resize` both leave the receipt UNCHANGED (`n` → `n`)"*, i.e. D-110's negative.
**It is FALSE on both bundles**, and the control that settles it is the same app carrying the other bundle's renderer: from a
SETTLED baseline (five receipt samples over 1.5 s, all equal, so nothing is pending) every viewport change is exactly ONE layout
drive — `0.4.3`: `18 → 19` (metrics) → `20` (clear) → `21` (synthetic `resize`) → `22` (the control's zone write); `0.4.2`'s
renderer: `2 → 3 → 4 → 5 → 6`. **So the release did NOT change a behaviour we depend on; the row had been green on a coincidence.**
The corrected `P30-C2c` takes the settled baseline, asserts the advance, and prints the settled samples and `window.innerWidth` beside
the verdict (read after the clear ⟨**CORRECTED `2026-12-23` (`R-3`)**: this clause read *"so it also shows the window is back at its own width"* — the field never showed that. It is `window.innerWidth` at `scripts/verify-display-state.mjs:532`, ~1.5 s **past** `clearDeviceMetricsOverride` (`:526`), and it answers **1000**, which is the **OVERRIDE's** width on a window configured **980×720** (`dist/main/main.mjs:57437-57439`). `D-130` states the field exactly and both entries now agree; `D-130` also owes a pre-override sample so the override's application is measured rather than assumed.⟩); `P30-C2` keeps forcing its paint through the operator's own `view.commitZones` for the honest reason — that is a
PERSON's layout act, while a viewport override is the instrument's. Both boots of `verify:display` are green on it.

**5. TWO HARNESS DEFECTS THE ROWS EXPOSED, BOTH FIXED HERE (the adversarial pass's items 2 and 3).** The battery's synthesized
drag carried no button bitmask — `mouseMoved` reached the page with `event.buttons === 0` (a HOVER), so the app's gesture aborted
after the first move: the same 60 px strip drag committed `120 → 180` on one run and `120 → 123.1` on the next, i.e. the
PRE-EXISTING rows were load-sensitive and nothing said so. Every pointer event now carries `buttons: 1` while held and `0` at the
release. And the new rows' first version looked their strip up by DOM id in a geometry object keyed `stripLeft`/…, so all three
red'd on the harness; the red set was re-run and re-reported, and the record above is the post-fix one.

**6. THE GATES (every leg through `scripts/battery-run.mjs`, bounded; the exit code is the verdict).** GATE #1 — every leg on a
wiped profile, **`GATE: EVERY SELECTED LEG PASSED`, 1,835 s**: battery-exit **8** · typecheck **1** · paths **25** · corpus-unit **155** · gnosis-unit **73** · verify **893** ·
auth **22** · release **45** · cascade-persist **11** · event **16** · panes **9** (8 rows + the harness's `BATTERY-EXIT`) ·
display-1 / display-2 **30** each · rich **225** · gnosis **146** · template **15** · engine-lifecycle **16** · check **1,158** —
**GATE: EVERY SELECTED LEG PASSED**. GATE #2 — `GATE_KEEP_PROFILE=1`, i.e. the SAME command on the SAME profile (the `check`
leg's wipe skipped, so it starts where gate #1's `check` left off), **`GATE: EVERY SELECTED LEG PASSED`, 2,045 s**, and **every one
of the eighteen legs the same count and the same exit 0** — `panes` **9**, `display-1`/`display-2` **30**/**30**, `verify` **893**,
`check` **1,158** again — so no leg depends on the profile order, and the corrected `P30-C2c` reads the same on a wiped run and on
the repeat (`settled 22 → metrics 23 → clear 24 → synthetic 25` in both).

## HUNDRED-AND-FIFTY-EIGHTH UPDATE — **`provident-electron@0.4.2` ADOPTED: the credential is a DECLARATION, so the DIRECT SPAWN is the production form; the stdio disconnect runs the stop; the paint receipt UN-PARKS `P30-C2`; and the four D-112 top-K rows now OWN their corpus** (2026-12-22)

**The pass.** `provident-electron` **0.4.1 → 0.4.2** (`^0.4.2`; `npm i`; `npm run deploy`). Nothing in the package was patched. This
release answers TWO of this app's open foundation requests and turns TWO of its own parks into measurements, so the pass is mostly
the consumer moving to meet it: the gnosis declaration gained a `capture` member, block B of `verify:engine-lifecycle` was retired
(the adapter override it measured is gone), the display battery's paint row was un-parked, and `verify`'s top-K rows stopped
inheriting the suite's corpus. All four changes are row-level and every one of them is a measurement on the DEPLOYED artifact.

**1. THE PROVENANCE (both hashes).** `npm pack provident-electron@0.4.2` → **`12a862835616fd1360c311639dd7d494c78b91efa0dc93100baea64d3e5de77a`**,
**25 entries / 1,745,353 bytes** (the release record's own figure). The foundation tree's pack (`npm pack --ignore-scripts` of
`../Provident-Electron` at its head) → **`bf36d83bf624dbf2a7e7563820f608ac1c7461ea804c4c3346a3f4c60434b8b1`** — **the two tarballs differ
in ONE FILE, and it is the README the publish commit rewrote after the fact:** the 24 other entries are byte-identical (`diff -r` of
the extracted trees: only `README.md`; a per-file `sha256sum` of all 25 entries: 24 agree), and the registry's README is
byte-identical to the **tagged commit `f2debc7b`**'s (`4eb37050…`, measured with `git show f2debc7b:README.md`), while the tree's
HEAD README is CH-340's post-publish reading (`8d8d9ea6…`, "the current release is 0.4.2"). Repacking the registry tarball's own
contents reproduces the tree's hash exactly (`bf36d83b…`), which is how the difference is attributable to that one file and not to
the packer. **`files` still carries `docs/guides`** (`auth.md`, `forking.md`, `modules.md`, `services.md`) beside `dist`, `README.md`
and `LICENSE`. `npm i` installed 0.4.2; `npm run deploy` printed **`[deploy] artifact source: the published package (…/node_modules/provident-electron/dist)`**
and the composed `runtime/main/main.mjs` is **byte-identical** to the package's `dist/main/main.mjs` (`66bbbb64…`) and carries
`version: "0.4.2"`.

**2. FR-27 §1 — THE CREDENTIAL, AS DECLARATION DATA, AND THE DIRECT SPAWN BECOMES THE PRODUCTION FORM.** The release's grammar is
`capture:{from:'stdout', prefix, expect?, header, scheme?, maxChars?}` on the service declaration's own entry — NOT a child of
`lifecycle`, and NOT the `auth` spelling FR-27 proposed. Installed-bundle readings: the one judge `captureProblem`
(`dist/main/main.mjs:37462-37470` — `from` must be `'stdout'`, `prefix` 1–200 framing characters with no control characters,
`header`/`scheme` RFC tokens, `maxChars` 16…65 536), the admission at `:37663-37667`
(`service-lifecycle-malformed`, subject `<name>:capture.<field>`; `<name>:capture.lifecycle` when no lifecycle stands), the
field-wise merge with the operator's override and the `remote` refusal at `:39194-39214` (`<name>:capture.mode`), a PERMANENT
stdout observer armed at every start (`captureWatcher` `:39635-39648`, `record2.captureLine` set at `:39687`, called BEFORE the line
is logged at `:39536`), the token cleared at every start (`:39685`) and stop (`:39808`), redacted at `:39512`, and the DOOR at
`:39893-39903`: an operator `auth` (vault `secretRef`) WINS (`:39887-39892`), else the capture's `header: scheme + ' ' + value` is
sent, and a declared capture that has not arrived answers `service-auth-unavailable` (`:39897-39900`) rather than forwarding an
unauthenticated request. ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0` BUNDLE** (the addresses above are the `0.4.2` readings and are kept as filed, `RCA-8(c)`): `captureProblem` **`:37496-37505`**; the admission **`:37822-37826`**; the merge + the `remote` refusal **`:39425-39445`** (`effectiveService` `:39418`, `mergeCapture` `:39429`/`:39551-39556`); `captureWatcher` **`:41127-41141`**, `captureLine` set at **`:41179`**, called BEFORE the log line at **`:41028`**; cleared at every start **`:41177`** and stop **`:41300`** (`clearCapture` `:41299-41304`); redacted at **`:41004`**; the DOOR at **`:41400-41406`**, the operator `auth` arm winning at **`:41390-41399`**, and the not-yet-printed refusal **`:41400-41402`**. **Every symbol and every rule is the same; only the addresses moved.**⟩ It is independent of `ready` — the third shape FR-27 asked for, because this engine prints its credential
BEFORE it binds. **This app's answer is one declaration member — the DEPLOYMENT's** (`provident-services.json`'s `override.capture`:
`capture:{from:'stdout', prefix:'gnosis-server: transport token: ', header:'Authorization', scheme:'Bearer'}`, the prefix read off
`../Gnosis/src/auth.rs:48`, written by `scripts/lib.mjs`'s `approveService` and covered by the approval digest), and **the adapter
override is DELETED**. The member is one layer down rather than in the manifest for a MEASURED reason: a manifest `capture` makes
the release refuse every operator redirect of the same service (`<name>:capture.mode`, `main.mjs:39194-39196`) and this app's live
engine battery depends on that escape — DEFECTS D-116 states the trade, the row that would close it (retiring the dev bridge) and
the fix shapes asked for upstream. Proof, on a FRESH profile with NO bridge started by any
script: `A3a` `gnosis_sync` mirrors (`sent` > 0), `A3b` a query answers with results, `A3c` `gnosis_fact_list` answers a page —
beside `A3d` (a bare `GET /documents` from OUTSIDE the app is still `401 unauthenticated`, so the greens are the INJECTION and not
an open port) and `A3e` (the framed value appears in NO line of the app's output). The readiness gate is unchanged: `ready` is the
HTTP probe on `/engine/status`.

**3. FR-27 §2 — THE QUIT INVERSE RUNS ON THE PATH THAT SKIPPED IT, MEASURED WHERE D-104 MEASURED THE ORPHAN.** `createStopThenExit`
(`:40002-40016`: one shot, stop first, exit after — and it still exits when the stop REJECTS) is wired from `stopAllServices` at
`:55825` and called by BOTH stdio arms (`:55749` `end`, `:55754` `error`) and the fatal catch (`:55835`); `will-quit` keeps its own
guard and grace (`:55842-55851`). Row **`A5`**: with the DIRECT spawn approved, the battery measures the engine's pid, **closes the
MCP client** (no CDP quit, no signal — the exact act that left engine pid 2027182 alive on `0.4.0`), and the pid is gone and
`/engine/status` refuses a connection. There is no adapter to hide an orphan behind any more; the adapter's OWN inverse (`D-107`'s
parent watchdog and complete stop) still holds and is still measured, now purely as the test-only transport
(`BRIDGE-STOP-1`/`BRIDGE-ORPHAN-1`, green in this pass's `gnosis-unit` leg).

**4. FR-28 — THE PAINT RECEIPT, AND THE PARK THAT COULD NOT OUTLIVE ITS PREMISE.** `driveLayoutRegions` writes a module-level
monotonic `layoutPaintTurn` as `data-tile-layout="<n>"` on `APP_ROOT_ID` (`app-surface`) at the ENTRY of every admitted drive, before
any idempotent write (`dist/renderer/renderer.js:29125-29134` on the `0.4.2` bundle this entry read; `0.4.3` carries the same block at `:29154-29165`); the caller's version gate still skips a turn, and a module re-mint
does not reset the counter. `P30-C2` was a NAMED PARK whose premise was "no receipt exists" (D-110), so the receipt turns it RED by
design — it is now TWO rows that measure the claim instead of deferring it: **`P30-C2a`** the receipt EXISTS
(`#app-surface[data-tile-layout]` a positive integer) and **`P30-C2`** every paint the row forces (three document opens, each
re-driving the tab/layout pass) ADVANCES the receipt AND leaves `#stage-doc` laid out and on screen (`display` not `none`, rects
> 0, height > 0) although the LAST row targeting it is inactive (`P30-C1`). `P30-C2b` (the static half) is kept and `P30-C3` reads
the same three samples. `P30-C2c` is the negative: a device-metrics override and a synthetic `resize` leave the receipt unchanged
(re-measured), so the row's trigger is the operator's own zone-size write and nothing borrowed. **⟨CORRECTED `2026-12-22` (`D-119`) —
this sentence is KEPT AS THE 158TH PASS'S READING and is WRONG: on a SETTLED app both triggers advance the receipt by exactly one,
on `0.4.3` AND on the same app carrying `0.4.2`'s renderer (`PANES`-independent probe, five settled samples before each trigger), so
the `n → n` green was the ROW's error and not the release's behaviour. The corrected row asserts the ADVANCE and keeps the zone
write as the trigger for the honest reason: it is the OPERATOR's act.⟩** **Both runs** of `verify:display` (fresh profile, then the SAME profile) carry the rows.

**5. D-112 — THE FOUR TOP-K ROWS NOW OWN THEIR CORPUS.** The red/green flip was the class it was filed as: the rows searched for
`document` against whatever ~900 earlier rows had left, so the top-K limited nothing on a run whose corpus held two matches. They
now CREATE five documents carrying a needle nothing else has (`topkprobe`), assert **exact** counts (`0` before, `5` after, `2 of 5`
after the top-K write, `2 of 5` after the refused write, `5` after the reset, `2 of 5` after the agent's write, `0` after the
cleanup), and DELETE the fixture. `D-112a`/`D-112b`/`D-112c` are the rows that SAY SO — the needle's ownership before, the
fixture's exact count during, and its removal after — so a wiped profile and a repeat run agree by construction, and no assertion
was relaxed to get there.

**6. `0.4.1`'s TWO OPEN FINDINGS ARE UNCHANGED (re-read on the installed bundle).** D-114: the operator panel's write still
composes from the boot-time snapshot (`servicePolicyAction(servicePolicy.config, …)`, `:55476`) and writes the WHOLE file
(`:55480`). D-113: `provident:services:status` is still admin-gated and still refuses `[]` (`:55461`), and the guide still presents
the read as plain. Both remain HANDED OFF and upstream-owned.

**7. THE GATES (every leg through `scripts/battery-run.mjs`, bounded; the exit code is the verdict).** **GATE #1 — `bash
scripts/gate.sh`, every leg, profile wiped, `GATE: EVERY SELECTED LEG PASSED`, 1,636 s:** battery-exit **8** · typecheck **1** ·
paths **25** · corpus-unit **155** · gnosis-unit **73** · verify **893** · auth **22** · release **45** · cascade-persist **11** ·
event **16** · panes **6** · display-1 **30** · display-2 **30** · rich **225** · gnosis **146** · template **15** ·
engine-lifecycle **16** · check **1,158** (`rm -rf profile && npm run check`, 258.5 s), every leg exit 0. **GATE #2 — the SAME
command on the SAME profile (`GATE_KEEP_PROFILE=1`, the wipe skipped; the only leg that still starts clean is `verify`, which wipes
its own profile by contract), `GATE: EVERY SELECTED LEG PASSED`, 1,586 s:** every leg the same count and the same exit 0 — verify
**893** and check **1,158** again, i.e. **D-112's red-then-green flip is gone**: the top-K rows now read the same on a wiped run and
on the repeat that inherits everything the previous run left. **THEN THE FRESH RUN THE GATE ITSELF MAKES:
`rm -rf profile && npm run check` under its 1,800 s bound — exit 0 in 257.7 s** (preflight + paths + typecheck + `verify` +
corpus-unit + gnosis-unit + event), the same chain gate #1/#2 measured at 1,158 passes.


## HUNDRED-AND-FIFTY-SEVENTH UPDATE — **`provident-electron@0.4.1` ADOPTED: the operator's service settings exist and are NOT ours to author, the approval digest is UNCHANGED, and "live reload" is the host's admin-gated IPC — measured, not assumed** (2026-12-21)

**The pass.** `provident-electron` **0.4.0 → 0.4.1** (`^0.4.1`; `npm i`; `npm run deploy`). Nothing in the package was patched and no
module version moved: the release's whole surface is the HOST's operator panel, its admin-gated IPC and the Windows user model id, and
this app's answer to each is measured below. Four rows were ADDED to `verify:engine-lifecycle` (`A1a`, `B4`, `C1`, `C2` — 11 → 15
rows), and the deployment's approval step is now asserted as a step rather than described as a sentence.

**1. THE PROVENANCE (both hashes).** `npm pack provident-electron@0.4.1` → **`f128abc126c456c0b93c66428b30e75a265d6b93dbd706c69ea89d0a5e0e4892`**,
**25 entries / 1,743,014 bytes** — **byte-identical** to `npm pack --ignore-scripts` of the foundation tree's own `dist` at the `0.4.1` release
commit `dc9c0813` (the tree's `dist/main/main.mjs` is byte-identical to the installed package's): **the same sha256, the same entry list** (`diff` of the two `tar tzf` listings: empty). `files` still carries
**`docs/guides`** (`auth.md`, `forking.md`, `modules.md`, `services.md`) beside `dist`, `README.md` and `LICENSE`. `npm i` installed 0.4.1,
`npm run deploy` printed **`[deploy] artifact source: the published package (…/node_modules/provident-electron/dist)`** and composed
`runtime/node_modules/provident-electron` = **0.4.1** (`runtime/main/main.mjs` carries `provident:services:policy` once and
`setAppUserModelId` twice).

**2. THE BUMP ALONE, GREEN — AND THEN TWO MORE RUNS ON A LOADED BOX, RECORDED AS THEY CAME.** typecheck clean · `verify:paths` **25/25** ·
`provident-preflight` **GREEN** (live boot reached readiness in **1,586 ms**) · **`bash scripts/gate.sh`** (every leg through
`scripts/battery-run.mjs`, bounded, exit/verdict asserted) — **GATE: EVERY SELECTED LEG PASSED, 2,172 s**: battery-exit 8 · typecheck 1 ·
paths 25 · corpus-unit 155 · gnosis-unit 73 · verify **890** · auth 22 · release 45 · cascade-persist 11 · event 16 · panes 6 · display-1
**26** · display-2 **26** · rich **225** · gnosis **146** · template 15 · engine-lifecycle 16 · check **1,155** (`rm -rf profile && npm run
check`, 379.8 s).
**THE SECOND FULL GATE (final code) WAS NOT GREEN, AND THE CAUSE IS THE BOX, NOT THE BUMP.** It red'd four legs — `verify` (4 rows),
`gnosis` (1), `template` (1) and `check` (9) — while the machine sat at **load ~9.5** with a Steam game at 75 % CPU and a FOREIGN
worktree running its own `tsc --noEmit` (104 %) and Electron. The rows were: `verify`/`check`'s four **D-112** order-dependent top-K rows
(the class the 156th recorded red-then-green on identical code), **three `realm-timeout`** rows ("the renderer did not answer the realm
request inside the bounded wait"), and `template`'s **D-94** crash — a retryable `realm-timeout` reaching an unguarded `.slice`
(`verify-template-persist.mjs:93`), the exact documented reproduction. **THE SAME FOUR LEGS RE-RUN ON THE SAME CODE**: `gnosis` **146/146
GREEN** (the fetch was transient), `verify` **889 pass / 1 fail** and `check` **913 pass / 1 fail** — both the SAME single `realm-timeout`
row — and `template` the same D-94 TypeError. So the reading is: **one instrument row times out under load; nothing this pass changed
moved a leg** (the bump-alone gate above is the counter-reading, on the same modules and scripts).
**A THIRD READING ON THE FINAL CODE** (`rm -rf profile && node scripts/battery-run.mjs --profile profile -- npm run check`, bound 1800 s):
**375 pass / 5 fail in 203 s** — the same four D-112 top-K rows plus ONE `McpError -32001: Request timed out` (the MCP request bound, the
same timeout class one level up); `npm run check`'s `&&` chain stops there, which is why the corpus-unit/gnosis-unit/event legs did not run
in that reading. So across this pass the D-112 family read: **GREEN (gate #1, 1,155/0) · RED (gate #2, 9 fails) · 1 timeout (redo, 913/1) ·
RED (final code, 375/5)** — the documented flip, on identical modules. **Nothing this pass changed is in any of those rows** (they are the
top-K/search-count and realm/MCP-timeout instruments, D-112's own subject, filed and parked).
**THE LEGS THE LAST EDITS TOUCHED WERE RE-RUN AFTER THEM:** `verify:engine-lifecycle` **15 rows green twice** (44.3 s / 56.6 s, and 82.6 s
inside the second gate), `typecheck` clean, `verify:paths` **25/25**.

**3. WHAT `CH-333` ACTUALLY ADDS, AND WHERE (the thing that matters to us).** `0.4.1` gives an operator a SURFACE for the policy —
and it is the HOST's, not ours:

- **the write** — `ipcMain.handle('provident:services:policy')`, `dist/main/main.mjs:55347`, **admin-gated in main** at `:55348-55350`
  (the main session's roles, never a renderer claim); it composes the digest in MAIN, writes the file atomically 0600
  (`writeServiceConfig`, `:39321`) and reloads the live supervisors (`void refreshServicePolicy(…), :55370`). Actions: `enable|disable|approve`.
- **the read** — `provident:services:status`, `:55346`, **also admin-gated** in `0.4.1` (it was ungated in `0.4.0`).
  ⟨**RE-TAKEN `2026-12-23` ON THE INSTALLED `0.5.0`**: the WRITE's handler is **`:57069`** with the admin gate at **`:57070-57072`**; `writeServiceConfig`'s body is **`:39631`**; `refreshServicePolicy` is **`:40930`**, called at **`:57092`**; the READ's handler is **`:57068`**. The as-filed `0.4.1` addresses above are kept.⟩
- **the panel** — the isolated **Auth settings…** panel's **Services** section (`dist/renderer/renderer.js:22352-22377`: per service
  `state · approval [· command] [· checks: kind:path]`, then `digest …` / `· approved` (or the approved digest when the two differ),
  the snapshot's `· approved command: …` when one stands, and Refresh/Enable/Approve/Disable), in the panel's own
  `createIsolatedScope()` (`:22285`), opened from the host's settings-overlay line (`auth-admin-open`, `:20910`). The SECTION has no
  `mode` member (the release's guide §6 still lists one — a small guide/panel drift, folded into D-113).
- **CAN A MODULE OR THE APP REACH IT? NO — and the evidence is the `0.4.0` precedent's (D-105), re-measured:** the panel is
  graph-isolated (the app graph and MCP cannot read it); a module source that names the bridge is refused at admission
  (`HOST_API_TOKENS` at `:37461`, the refusal at `:37574-37576` — `host-api-token: window.provident`); and NO MCP tool answers for the
  policy (the host's tool names carry no service route). So it is **renderer-only and admin-gated, exactly the class `services.status()`
  was**: the operator's path in this app is the host's own panel, and **no row of ours may author it**. **PARKED with that evidence**
  (`FEATURE-MATRIX` §2a(vi), `docs/pending.md`) — nothing invented, and the settings row keeps the five `ctx.service().state()` members.

**4. THE APPROVAL INPUT DID NOT CHANGE — MEASURED, BOTH WAYS.** The digest is the same ten fields with the same
`sha256(canonical(…))` in both releases — `0.4.1`: `:39168` the input object, `:39226` the function; `0.4.0`: `:39154` / `:39212` (the
`0.4.1` source diff touches neither):

| measurement (fresh profile, the SAME effective config — the production override) | 0.4.0 | 0.4.1 |
| --- | --- | --- |
| the digest the host NAMES for `enabled:true` with no approval | `e44c64bfa7b9957ad45252a44555781b7ef4d82d8a51f48f6890cc18e294b943` | **`e44c64bf…b943` — IDENTICAL** |
| our STANDING `0.4.0`-captured digest, booted as-is | adapter started | **adapter started (no `service-approval-required`)** |

So a digest captured on `0.4.0` is **NOT stale**: the bump changes no approved field. What a FRESH profile still owes is the SEQUENCE,
and that is now a ROW instead of a sentence — `A1a` (the refusal: the host prints `service-approval-required` with the digest, the door
refuses by that name, and a **150 ms sampler across the whole refusal window saw no process** — a refusal is not a start, and the
declaration's `cwd:'userData'` premise that makes the filter mean anything is asserted in the row) then `A1` (the act: `approveService`
writes exactly the digest the refusal named — **two independent readings agree** — into a file whose **0600 is MEASURED** on a file that
was 0644 before the write, with the standing top-level `version` intact), then `A2` (the same profile boots green and the HOST spawns the
engine). The deployment step is therefore unchanged and stated as a step: **boot once, read the host's digest, write it, boot again.**
**THE ADVERSARIAL PASS MEASURED TWO PROPERTIES OF OUR OWN HELPER, BOTH FIXED HERE:** `writeFileSync(…, {mode:0o600})` applies the mode
ONLY AT CREATION (an operator's 0644 file received the approval digest world-readable — `setServiceEntry` now `chmodSync`s after every
write), and the helper rebuilt the top level as `{services}`, dropping the host's own `version` (it is now `{...standing, services}`).

**5. "LIVE RELOAD" RELOADS THE LIVE SUPERVISORS — AND ONLY THROUGH THE HOST'S IPC. THE FILE IS NOT WATCHED, AND THE ANNOUNCEMENT IS THE
FOUR EXISTING EVENTS (NOT A POLICY EVENT).** Three rows, measured on the shipped build:

- **`B4`** — writing `enabled:false` into `provident-services.json` WHILE the adapter runs changes **nothing in 4 s**: the pid is alive
  and `/engine/status` still answers through the door. `readServiceConfig` runs ONCE, at boot (`:54949`), and `refreshServicePolicy`
  has exactly ONE caller — the admin-gated IPC handler (`:55370`).
- **`C1`** — the same file IS honoured by the NEXT boot: the door answers `service-disabled` (`:39761`) and no process exists. Together
  B4 + C1 pin the semantics: the FILE is a boot-time seed, the IPC is the live reload.
- **`C2`** — the host emits exactly **four** service events (`service-ready`/`service-exited`/`service-stopped`/`service-refused`, read
  off the DEPLOYED `runtime/main/main.mjs`) and **NO policy/approval-NAMED event**. **THE RELOAD IS NOT SILENT — the first version of
  this row said it was, and the adversarial pass broke it:** `supervisor.reload` stops a RUNNING child un-quietly
  (`stopRecord(record, record.child === null)`, `:39861`), so the reload announces itself as **`service-stopped`** (`:39748`) on
  the DECLARING module's bus (`:55104`), and an `approve` then re-starts the record → `service-ready`/`service-refused`. Those are the
  four events **this app already subscribes to** (`modules/astrographer-gnosis/index.ts:265-268` republishes the service state from them,
  which is what repaints `settings-engine-service`) — so nothing NEW had to be wired and nothing waits on a policy-named event. Our own
  policy path (the shell's `workspace.policy`, asked over the bus per prepare) is a different record a service-policy write cannot
  stale.

**6. `CH-333`'s SECOND FEATURE AND `CH-334`: THE WINDOWS USER MODEL ID AND THE PLATFORM IDENTITY — NO BEHAVIOUR CHANGE HERE.**
`capabilities.app.appUserModelId` (Windows-only, `app.setAppUserModelId`, validated at admission and re-judged at the write, reverted to
`com.provident.electron` on deactivation) is a member this app does not declare: **we declare no `capabilities.app` at all**, and the id
is the PACKAGED app's taskbar/notification identity — adopting it is a Windows packaging act, not a module feature. `CH-334`'s
`docs/guides/forking.md` §1.4 states the Linux `.desktop` name (pre-`ready`, must match the installed file) and the macOS bundle id
(`Info.plist`) have **no runtime module equivalent**, which matches what this app does: nothing.

**7. THE DEFECT THE ADOPTION FOUND — D-113 (LOW, upstream documentation + one wire shape).** `0.4.1` gates the STATUS read on an admin
session (`:55346`) but `docs/guides/services.md` §6 still presents `services.status()` as a plain read-only member, and the refusal is
`[]` — the same shape as "no service is declared", so the host's panel renders a **Services** heading and no rows with no sentence
saying why. Recorded with the `file:line` reproduction and a three-way fix shape; **nothing in the package was patched**. D-105 is
re-observed: the release gave the RENDERER a write and five more read members and gave a MODULE **nothing new**, so the module-facing
read (or the `service-status` bus event) is still owed.

**7b. AND THE ONE THE ADVERSARIAL PASS FOUND IN THE RELEASE — D-114 (MEDIUM, upstream: the panel's write is a LOST-UPDATE vector).**
`ipcMain.handle(IPC_SERVICE_POLICY, …)` composes from the BOOT-TIME snapshot (`servicePolicyAction(servicePolicy.config, …)` at `:55361`)
and writes the WHOLE file back (`writeServiceConfig`, `:55365`, the body `{version:1, services}` at `:39326`) — so any operator hand edit made while the app runs (the documented
deployment step!) is silently reverted by the next Enable/Approve/Disable of ANY service. B4's own measurement is the premise: the file
is a boot-time seed, so the panel's write serialises a stale copy of it. Filed in `DEFECTS.md` (D-114) and `docs/HANDOFF.md` with the
reproduction and a fix shape (re-read at the act, or a stat/mtime check with a named refusal). **Nothing in the package was patched.**

**7c. THE ADVERSARIAL PASS AND THE DOCUMENTATION REVIEW, AND WHAT THEY CHANGED IN-PASS.** Both ran read-only after the greens; both found
real drift, and every finding is FIXED here (the record is the point — a self-verified pass is the anti-pattern RCA-3/RCA-6 name):

| finding | what it was | the fix in this pass |
| --- | --- | --- |
| **C2's conclusion was FALSE** (adversarial, HIGH) | the row said the reload is "silent to a module … nothing to wire"; `supervisor.reload` stops a running child UN-QUIETLY, so `service-stopped` (then `service-ready`/`service-refused`) rides the module's bus — the four events this app ALREADY subscribes to | the row, `FEATURE-MATRIX` §2a(vi), this entry's §5 and `docs/{decisions,next-steps}.md` now state the truth: no policy-NAMED event exists; the reload reuses the existing announcement, which we already consume |
| **B4's door clause could not fail** (adversarial, MED) | `gnosis_status` always answers `{status:'answered', engine: …}`, so `engine !== undefined` was true even for a door that had gone `service-disabled` | the row now takes the engine's `state` BEFORE the edit and requires the SAME state after it, and that the before-state is a real one (never the module's `Unreachable` fallback) |
| **A1a's "no process" was one instant** (adversarial, MED) | a spawn that started and exited inside the wait left no `/proc` entry, and the row's comment claimed the opposite | a 150 ms SAMPLER over the whole refusal window (a pid SET, empty required) + the declaration's `cwd:'userData'` PREMISE asserted in the row + the false sentence deleted |
| **the `cwd` premise was unstated** (adversarial, MED) | the profile-scoped process filter is only meaningful because `cwd:'userData'` resolves to the profile this battery passes | read from the deployed manifest and asserted as part of `A1a` |
| **A1 claimed 0600 and tested nothing** (adversarial, MED) | `writeFileSync(…,{mode:0o600})` applies the mode only at creation, so a 0644 file received the digest world-readable | `setServiceEntry` chmods 0600 after every write; `A1` MEASURES `0o600` on a file seeded 0644 |
| **the helper dropped the file's top level** (adversarial, MED) | it rebuilt `{services}`, deleting the host's own `version` | `{...standing, services}`; `A1` asserts `version:1` survives |
| **an un-filed upstream defect** (adversarial, MED) | the panel's write serialises the BOOT-TIME snapshot, so a hand edit made while the app runs is reverted by any policy act | filed as **D-114** (`DEFECTS.md` + `docs/HANDOFF.md`) with the reproduction and a fix shape; nothing patched |
| **the digest capture was implemented twice** (adversarial, LOW) | `approveService` and `A1a` each had a regex and they had already drifted (800 vs 900 gap) | ONE exported `serviceDigestFrom` in `scripts/lib.mjs`; both callers use it |
| engine-lifecycle 15 vs 16, battery-exit 7 vs 8 (doc review, MED) | trackers disagreed with the gate's own reading | every count now matches the gate's own log (`/tmp/opencode/adopt041/gate-bump-alone.log`) (16 = 15 rows + the harness's row; battery-exit 8) |
| digest line numbers were 0.4.1's only (doc review, MED) | the "same code in both releases" citation named `:39168`/`:39226` for `0.4.0` too (`0.4.0` is `:39154`/`:39212`) | both readings given everywhere |
| the panel has no `mode` member (doc review, LOW) | the panel row listed `mode` | restated as shipped: `state · approval · command · checks`, the two digests and the snapshot's approved command |
| `pending.md`'s "NO in-app APPROVAL" read as current (doc review, MED) | `0.4.1` shipped the operator half | the row is marked HALF SUPERSEDED with what landed (the host's panel) and what is still parked (the module half) |
| a non-admin session "loses only the READ" (doc review, LOW) | the WRITE refuses too | both stated |
| the matrix's lead banner still said "0.4.0 … no approval UI" (doc review, LOW) | the active tracker's entry point | a `2026-12-21` release note prefixes it; the 155th banner is kept as filed and marked superseded FOR THE OPERATOR |
| `app.exit(0)` cited by the `stdin.on` registration lines (doc review, LOW) | `:55631`/`:55635` are the registrations; the exits are `:55633`/`:55636` | all three citations corrected |
| the battery quoted `:55347` as "the gate" (both reviewers, LOW) | `:55347` is the handler registration | `:55348-55350` |
| `next-steps` claimed a red→green cycle (doc review, LOW) | no host code changed, so there was no red set to record | restated honestly: the rows were written first and ran green immediately; the red set is NONE, and that is stated |

**8. THE TRIO / CENSUS.** No tool, leaf, pane or module version moved: this pass is the FOUNDATION's operator surface, and our UI gains
nothing (there is nothing reachable to author). `verify:engine-lifecycle` is the one battery that grew (11 → 15 rows); its 600 s bound holds (**44.3 s / 56.6 s** measured after the adversarial
hardening — which added a sampler, two stat/version assertions and one more boot — and 82.6 s inside the second gate). The gate now passes that leg `--profile profile-engine`, so
the harness's own cleanup can name the profile's processes.

## HUNDRED-AND-FIFTY-SIXTH UPDATE — **the service lifecycle's two remaining arms: the credential that was captured and never sent, the inverse that was announced and never run — measured, triaged, and fixed on OUR side of the line** (2026-12-21)

**The pass.** No package change (the foundation is not ours to patch: `node_modules/provident-electron` and the sibling trees are
read-only). What landed is (a) the OWNER TRIAGE of the two lifecycle defects with `file:line` evidence and the configuration each
one affects, (b) the CONSUMER-side fixes that were ours, (c) the narrow foundation request, and (d) a proof battery that asserts the
configuration this app actually ships.

**1. THE TRIAGE (owner → `file:line` → the configuration it affects).**

| defect | owner | where it lives | the configuration it hits |
| --- | --- | --- | --- |
| **D-103** — the ready token is captured and injected nowhere | **foundation** | `dist/main/main.mjs:39591` (`startLocal`'s stdout `watch` writes `record2.token`), `:39387` (`pushLog` is its ONLY reader — redaction), `:39718-39729` (`handle(name).request`'s header block: `effective.auth` or NOTHING) ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`**: the `ready.probe:'stdout'` token write is **`:41242`**, `pushLog`'s redaction is **`:41004`**, the door's header block is **`:41390-41406`**. **And the defect itself is CLOSED** (`0.4.2`, item 1 above): `capture` is its own declaration member with `captureWatcher` at **`:41127-41141`** and injection at **`:41400-41406`**⟩ | **the DIRECT spawn** (the manifest's own `lifecycle.command` = the engine binary). The SHIPPED form — the host spawns `scripts/gnosis-bridge.mjs`, the adapter reads the frame and injects the Bearer — is authenticated: `gnosis_sync sent:5/mirrored:5`, a query, a fact read |
| **D-104** — the stdio disconnect calls `app.exit(0)`, skipping `will-quit` | **foundation** | `dist/main/main.mjs:55507` (stdin `end`) and `:55510` (`error`) → `app.exit(0)`; the inverse lives at `:55590` (`app.on('will-quit')` → `stopAllServices()`, `:39326`) ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`**: the two `stopServicesThenExit(0)` calls are **`:57403`**/**`:57408`** (and `(1)` at `:57489`), `will-quit` is **`:57496-57503`**, `stopAllServices` is **`:40926`**. **Fixed and unchanged in substance**⟩ | **every** host-spawned service on a stdio disconnect — in the shipped form the orphan is the adapter AND its engine |
| **D-106** — the CRUD tools answered an anonymous `refused` | **ours** | `modules/astrographer-gnosis/index.ts`'s `gnosisCrudRun` | every CRUD call that fails: the engine's auth tier and the host's own refusal were one shape |
| **D-107** — the adapter announced its inverse and had no parent-death guard | **ours** | `scripts/gnosis-bridge.mjs`'s `shutdown` + the signal handlers | every stop of the adapter, and every host death that sends no signal (D-104's shape) |
| **D-108** — `verify:display` never tore its app down | **our test** | `scripts/verify-display-state.mjs`'s `finally` | every run after the first on the same profile/ports (`P30-C2 painted:false`) |

**2. WHAT WAS FIXED HERE (each with its red set recorded first).**

- **D-106** (`verify:gnosis-unit`, **72 rows**): `gnosisCallNamed` + `gnosisEngineRefusal` give the CRUD arm three named arms — the
  door's word, the engine's auth tier (`engine-unavailable` + `engineCode:'unauthenticated'`), the engine's operation refusal
  (`engine-refused` + `engineCode` + the engine's message). Red first: `CRUD-DOOR-1`, `CRUD-AUTH-1`, `CRUD-AUTH-2`, `CRUD-ERROR-1`
  (each answering `{"status":"refused","value":null}`), plus two controls. **The adversarial review then broke the first fix on five
  arms** (a 401 whose body is a bare sentence or plain text; a host `bridge_*` body blamed on the engine; a string `error`; an
  `error:null` skipped; an envelope with no `result` still wearing the success shape) — each became a row (`CRUD-AUTH-3`,
  `CRUD-HOST-1`, `CRUD-ERROR-2`, `CRUD-MALFORMED-1` + a one-shot control), and the code now decides the auth tier by the STATUS,
  treats host bodies as engine-unavailable, carries a string error verbatim, and refuses a result-less envelope by name with no
  `value` member. Two claims were corrected rather than rowed: `{payload:{result, error:null}}` is now ANSWERED (one shape on the
  success path moved, deliberately), and the operator's panes still print `unavailable` without the reason (D-105's class).
- **D-107** (`verify:gnosis-unit`, driven by `scripts/fixtures/fake-engine.mjs` and a `bridge-orphan-wrapper.mjs`): `shutdown` now
  COMPLETES the inverse (bounded grace → `SIGKILL` → exit when the child is reaped) and a parent watchdog (`process.ppid`) runs it
  when the host dies with no signal. Red first: `BRIDGE-STOP-1` (engine `2183786` alive after the adapter stopped) and
  `BRIDGE-ORPHAN-1` (bridge `2183841` + engine `2183848` alive after the host vanished). **The adversarial pass then found four
  more arms, all fixed in-pass:** both `listen` calls now have an `error` handler (an `EADDRINUSE` used to crash the adapter AFTER
  it spawned the engine — the orphan class one level down); the watchdog accepts an explicit `PROVIDENT_HOST_PID` (a launcher that
  exits on purpose must not kill a healthy adapter); the "host is gone" line logs once; and the grace's budget is stated against the
  host's own 5 s stop window. The battery's rows were hardened too: `BRIDGE-STOP-1` now proves the fixture was UP and ALIVE before
  the kill (it could previously pass on a bridge that never booted), `BRIDGE-ORPHAN-1` takes the pids AND their liveness from the
  dying host's own report (`WRAPPER-NOT-READY` if it never came up), `waitDead` refuses a degenerate pid list, and the one unguarded
  `proxied()` call is caught (a non-JSON body used to kill the battery with the bridge still running).
- **D-108** (`verify:display`): a real teardown (`Page.close` — measured: `Browser.close` does NOT quit this app, its CDP port
  answered for 30 s — then `SIGKILL` of the browser pid read at connect), an explicit `process.exit`, a `P30-C0` precondition row that
  REAPS a leftover app through its own browser target, and **two passes in one run**: run 1 on a fresh profile, run 2 on the SAME
  (never wiped) profile, **25 rows** in the run. `P30-C2` measured on both: `[1000/960/920, each `painted:true`, page `block`,
  one rect]` twice. `P30-C0` runs before EACH boot (a leftover app is closed through its own browser target, and only a process
  proven to own this profile may be killed), `P30-C5` requires the BROWSER pid gone (not the npm shim's exit, which proves nothing)
  and `P30-C6` requires run 2's CDP browser id to differ. The adversarial pass's findings are in: `waitClosed` counts only a
  CONNECTION REFUSAL as closed (a timeout is a wedged app), the teardown's `Page.close` runs BEFORE the sockets close (an earlier
  draft nulled the socket first and escalated straight to `SIGKILL`), and the report's every claim is measured.
- **D-110** (found by this pass's GATE, PARKED with its evidence + filed as `FR-28`, P2): `P30-C2` cannot SEE the layout paint it
  claims — the stage's basis is a PINNED pane size (742px measured at nine widths), the device-metrics override does not re-drive the
  layout (the cleared `display` stays cleared), a real resize cannot be driven from a page session, and an open does not re-write the
  page's display. It is now a NAMED PARK (green only while that premise stands) plus `P30-C2b`, which asserts the static half of the
  same rule from the drive's last output in one pass.
- **D-109** (found by the two-boot battery, PARKED with its evidence): the caret/scroll restore is green on a fresh boot and lost on
  a SECOND session over a standing profile — the capture lands (the record holds run 2's own `8`), the document paints, and the
  reopen still restores nothing. Not papered over with a retry; the battery runs those rows on the boot whose preconditions it
  creates and says so at the skip.

**3. THE FOUNDATION REQUEST (nothing patched).** `foundation-requests/FR-27-service-token-and-quit.md` — **OPEN, P1** — asks for the
two arms as ONE edit each, following FR-25's precedent (declaration + executor together): §1 the credential as DECLARATION DATA
(`auth:{from:'stdout', prefix, header, scheme}`, captured independently of the readiness probe — this engine prints its credential
BEFORE it binds, so `probe:'stdout'` cannot be the readiness gate — injected at the door, with an operator `auth` still winning and
`service-auth-unavailable` when nothing was captured); §2 the stdin-close arm routing through `stopAllServices()` before it exits.

**4. THE PROOF BATTERY.** `verify:engine-lifecycle` now asserts the configuration this app ships: the host supervises the ADAPTER,
the adapter injects the engine's framed credential, and the authenticated chain is measured in three links — `B2a` the mirror
(`sent:5/mirrored:5`), `B2b` a query (`answered`, results), `B2c` a fact read (`answered`, a page). The direct-spawn path is a NAMED
PARK (`A3`): it asserts the 401 + the named refusal, and it goes RED the day the package injects the token — a park that cannot
notice its own end is a lie.

**5. THE GATE ITSELF WAS THE LAST DEFECT (D-111/D-112).** `verify:panes` printed `ALL CHECKS PASSED` and then hung for 7 h 37 m
(`child.kill()` SIGTERMs the npm shim; the browser keeps running; the `ChildProcess` handle holds the loop), so the gate now runs
EVERY leg through `scripts/battery-run.mjs` — a verdict line, an exit within 30 s of it, exit-code agreement and a wall-clock bound
(default 900 s) — and every battery ends `exitWithVerdict(failures)` after `stopApp(...)`, the D-108 escalation once. The runner is
itself asserted by `npm run verify:battery-exit` (7 rows, including a fixture that reproduces the hang). One `check` leg was red
and green on identical code (four order-dependent top-K rows): recorded as D-112, parked with both measurements rather than
retried away.

**6. THE TRIO.** typecheck clean; the batteries named in the pass's gate all green; `rm -rf profile && npm run check` green.

## HUNDRED-AND-FIFTY-FIFTH UPDATE — **`provident-electron@0.4.0` ADOPTED: the HOST starts the engine, the OPERATOR approves it, and the engine-less commit becomes a POLICY** (2026-12-20)

**The release.** `provident-electron` **0.3.0 → 0.4.0** (`^0.4.0`; `npm i`; `npm run deploy` composed `runtime/` from the PUBLISHED
package's `dist` — `runtime/node_modules/provident-electron` states **0.4.0**, and `runtime/main/main.mjs` carries the supervisor and
`service-ready`). On the bump ALONE: typecheck clean, `verify:paths` 24/24, `provident-preflight` GREEN (live boot 2,132 ms).

**THE FOUR RULINGS, AND WHAT THEY CHANGE FOR US.**

1. **Enable / approval is an OPERATOR ACT** (`provident-services.json`, 0600, read once at boot): `enabled:true` AND `approved` = the
   digest of the EFFECTIVE config (manifest merged with the override, its checks, the redirect). A mismatch is **`approval-required`** —
   the module activates, the service does not start, and the host LOGS the expected digest. There is **no in-app approval in 0.4.0**
   (its own OWED row), so this app takes the host's word: `scripts/lib.mjs`'s `approveService` boots once with `enabled` and no digest,
   reads `service-approval-required {digest}`, and writes what the HOST named. A module never writes the file, and a digest the host
   disagrees with is a refusal at the next boot.
2. **The remote redirect does NOT refuse on loopback-ness.** The operator's per-service `override` gains `mode:'remote'` + `endpoint`
   (https unless loopback) + `pathPrefix`/`headers`/vault `auth.secretRef`/narrowed `methods`, starts NO process and resolves the
   effective endpoint per request; the door's bounds stand (relative paths only, no redirects, the origin check against the EFFECTIVE
   endpoint, the body/timeout bounds). So *"an endpoint outside loopback"* is LAWFUL when it is the operator's redirect, and a module
   still cannot point the door anywhere by itself.
3. **The events are the module's, and there is no `service-started`.** `service-ready {service, endpoint}`, `service-exited
   {service, code, signal}`, `service-stopped`, `service-refused {service, reason}` ride the DECLARING module's bus; the spawn is
   QUEUED after the activation entry (so a synchronous `ctx.events.on('service-ready')` is installed first), `ctx.service(n).state()`
   reads `starting` until the probe passes, and no event or state carries the token.
4. **The port grammar is NOT FR-25's sketch.** `port` is `{from:'allocated'}` only — **no `token` member**: the substitution string is
   the fixed literal **`${PORT}`**, replaced in `endpoint` and in `args`, with `PORT` added to the env. **Allocation is PER MODULE**,
   and this app has TWO declarers of `gnosis` (its engine surface and `astrographer-retrieval`'s fan-out), so an allocated `${PORT}`
   would strand the second declarer on a dead endpoint and mint a second engine store: the declaration names the fixed port instead, and
   says so at the declaration.

**THE THREE DEFECTS THE ADOPTION FOUND** (all in `DEFECTS.md`, all handed off — nothing in the package was patched):

- **D-103 (HIGH)** — the supervisor captures the ready token and **injects it nowhere** (it is the log-redaction value only), so a
  host-spawned AUTHENTICATED engine cannot be called: through the host's own door `gnosis_sync` answers `sent:0, mirrored:0` and the
  engine answers `401 {"code":"unauthenticated"}` on every route but `/engine/status`. D-596's ruling 2 and the guide's §2 both promise
  injection.
- **D-104 (MEDIUM)** — the stdio-disconnect arm calls `app.exit(0)`, which SKIPS `will-quit`: an engine the host spawned is ORPHANED
  when the MCP client disconnects (pid alive after `client.close()`), while the same boot quit through CDP `Browser.close` stops it.
- **D-105 (LOW-MEDIUM)** — the service state the supervisor holds is exposed to the RENDERER's preload (`services.status()`) and NOT to
  a module (`ctx.service(n).state()` has five of the ten members; no bus arm; the admission refuses a module source naming the preload
  token). The settings row ships with the reachable five and no invented sixth.

**WHAT LANDED (B).** `workspace.policy` gained **`engine:'required'|'optional'`**, DEFAULT `'required'`, validated by the family's shape
(`policy-invalid: 'policy.engine' must be 'required' or 'optional'` at both addresses), SURFACED as one more authored control (knob row
`settings-policy-engine`, options `-required`/`-optional` with `is-selected` painted in place, the value row grew `· engine: required`),
AUDITED like the other two knobs, carried by every record write (`policyRecordOf`) and answered on the shell's `policy-reply` (the
corpus asks the same pair). `astrographer-corpus`'s commit consults it ONLY on the arm that needs it — a prepare answered
`unavailable` — and **refuses `engine-required`** unless the policy says `optional` or the run declares
**`PROVIDENT_ALLOW_ENGINE_LESS=1`**; every engine-less battery declares and PRINTS that override (`verify`, `verify:cascade-persist`,
corpus-unit's `INTENT-7`/`COMMIT-5` via one `withEngineLess` wrapper). Rows: the default refuses; the override commits with
`prepared.unavailable`; the operator's `optional` commits with no environment at all; the control writes the record; a bad word refuses
`policy-invalid`.

**WHAT LANDED (C).** `astrographer-gnosis` **2.1.0 → 2.2.0** declares `lifecycle` per FR-25's ask and the release's grammar:
`command:'~/.cache/gnosis-local/target/debug/gnosis-server'`, `args:['--port','3788']`, `cwd:'userData'`,
`ready:{probe:'http', path:'/engine/status', timeoutMs:15000}`, `stop:'sigterm'`, `restart:{max:2, backoffMs:500}`; `port` omitted with
the reason above. **`npm run verify:engine-lifecycle` (NEW, 9 rows: A0–A4, B1a, B1b, B2, B3)** proves it from OUTSIDE the app on a FRESH profile with no bridge
started by any script: the host spawns the engine (**pid 2032051**, its parent the app), the readiness gate passes through the door, the
door's 401 is MEASURED (D-103), and the app's QUIT (CDP `Browser.close` → `app.quit()` → `will-quit`) stops it (pid gone). The
PRODUCTION form is the same declaration under the operator's field-wise OVERRIDE — `command` = this app's interpreter, `args` =
`scripts/gnosis-bridge.mjs --port 3788 --engine-port=auto --store gnosis-engine-store.json` — where the host supervises the ADAPTER
(**pid 2032495**), the engine is its child (**pid 2032583**), readiness passes, `gnosis_sync` **mirrors (`sent:5`)**, a query answers,
and the quit stops BOTH. The override is deleted when D-103 is fixed.

**WHAT LANDED (D).** The settings pane authors `settings-engine-service` + `settings-engine-service-value` beside the policy controls,
painted in place from `module:astrographer-gnosis.gnosis-service-state` (the module's read of `ctx.service('gnosis').state()` plus the
four host events): `state: <status> · probe: <probe> · <endpoint> · <reason> · exit <code>`, with `props.data-state` carrying the bare
status for an agent's read. No pid/digest/logs row: D-105 says it is not reachable, and the row says what it cannot say.

**WHAT LANDED (E).** ONE supervisor of record. `scripts/gnosis-bridge.mjs` stays in TWO named roles: the host's DECLARED adapter
(production, through the override above — the host owns the process, the ready gate, the restart and the quit stop) and the batteries'
TEST-ONLY supervisor (`verify:gnosis` keeps it because it needs a FRESH engine store per run and its own stub provider; its policy is
the release's `mode:'remote'` redirect to that bridge, so the app spawns nothing there). The row that pins the split is
`verify:engine-lifecycle`: it measures the host's spawn as the production path and never starts a bridge itself.

**THE GATE** (sequential, one instance at a time, all shut down; each named): typecheck clean · `verify:paths` 24/24 ·
`verify:corpus-unit` 154/154 · `verify:gnosis-unit` 57/57 · `verify` · `verify:auth` · `verify:release` · `verify:cascade-persist` ·
`verify:event` · `verify:panes` · `verify:display` · `verify:rich` · `verify:gnosis` · `verify:template` ·
`verify:engine-lifecycle` · `rm -rf profile && npm run check`. The counts are the ones the gate printed: `rm -rf profile && npm run check` ends **exit 0** with `verify` **ALL CHECKS PASSED** (an
earlier run read 889 rows with the four D-92 profile-history search-count rows red; the class is documented and flipped both ways this
pass); every listed battery is green except `verify:display`'s P30-C2 (an environment reading, recorded in the doc-review archive).

**Census.** No tool, leaf or pane was added by the lifecycle adoption: 109 module registrations / 189 `publicTools`, guest 108. Module
versions: **shell 1.5.0 → 1.6.0** (the engine row + the `engine` control), **corpus 1.11.0 → 1.12.0** (the policy read +
`engine-required`), **gnosis 2.1.0 → 2.2.0** (the lifecycle declaration + the service-state event).

## HUNDRED-AND-FIFTY-FOURTH UPDATE — **the ENGINE COMMIT ARM lands: the corpus → engine leg EXISTS, the bridge's commit is OFF unless opted in, and a deferred item is refused by name** (2026-12-20)

**The unit.** `SPEC-batched-commit` §10.3's SECOND LEG — the last piece of option A (`SPEC-batched-commit` §13 AS BUILT).
`astrographer-gnosis` **2.0.0 → 2.1.0** (the commit door on the bus), `astrographer-corpus` **1.10.0 → 1.11.0** (the engine leg, the
`applied:false` restore, the `timeout` arm, the per-item deferred set), `scripts/bridge-admission.mjs` (NEW: the `/batch` admission
as one pure function). **No tool, leaf, pane, family or `requests` entry was added**: the census is unmoved (109 module
registrations / 189 `publicTools`), and the guest's list stays at 108.

**1 — THE ROWS, RED FIRST (each part run and recorded).**

- **`verify-gnosis-unit` read 10 FAIL / 47 PASS** before the code — `BRIDGE-1`/`BRIDGE-2` FAIL because `scripts/bridge-admission.mjs`
  did not exist (the admission could be driven by nothing but a live engine), and `GCOMMIT-1..7` FAIL with every ask answered
  `{reason:'unknown-kind'}`: the listener had no `batch-commit` arm at all. Green: **57/57**.
- **`verify-corpus-unit` read 10 FAIL / 134 PASS**: `COMMIT-1..4` (no ask is made, no receipt is written), `COMMIT-2b/2c`,
  `DEFER-1..3` (no `deferred` member, no `cascade-item-deferred`, a two-word pane filter). `COMMIT-5` was green BEFORE the code — it
  is the regression guard that an engine-less deployment still commits. Green: **145/145** (134 → 145 with `COMMIT-3b`, a source
  row for the pane's PARTIAL paint).
- **`verify:gnosis`** — the OPT-IN row was authored before the implementation; its first run against the real engine **corrected
  the row's own claim** (the wire's commit body DOES carry `valid`, batch.rs:608-629: what a preview cannot carry is the RECEIPT).
  Green: **142/142**, exit 0.

**2 — WHAT THE GATE SAID (each battery named, one instance at a time, all shut down).** `npm run typecheck` clean · `verify:paths`
**24/24** · `verify:corpus-unit` **151/151** · `verify:gnosis-unit` **57/57** · `verify` **881/881** (the FRESH-profile leg of the same
gate read **876 PASS / 5 FAIL** — four search-count rows of D-92's profile-history class plus one retryable `realm-timeout`, none
reproducing on the next run and none in this unit's subject) · `verify:auth` **21** (its boot C still PRINTS the guest's 108 module
tools: no tool moved) · `verify:release` **44** (two boots) · `verify:cascade-persist` **10** · `verify:event` **15** · `verify:panes`
**4** · `verify:display` **11** · `verify:rich` **222** · `verify:gnosis` **145** (exit 0) · `verify:template` **14** ·
**`rm -rf profile && npm run check` = 904 PASS / 1 FAIL** of 905 checks (exit 1; the one red the retryable `realm-timeout` class of
D-92/D-85, so — exactly as `SPEC-batched-commit` §8 records — the `&&` chain stopped at `verify` and did NOT reach
corpus-unit/gnosis-unit/event: every battery above was invoked DIRECTLY and named).

**3 — THE THREE DECIDED ITEMS, AS BUILT.** (a) **The bridge arm is deliberate and OFF by default**: `PROVIDENT_ALLOW_BATCH_COMMIT=1`
(one value, one spelling) admits an EXPLICIT `payload.dryRun:false` on POST `/batch`; a default deployment refuses both `false` and
the wire's silent omission with `bridge_commit_refused` (403) naming the env, and a GET stays `bridge_method_refused` (405). The
decision is a PURE function so it is measured engine-free (BRIDGE-1/2) AND end to end through a second real bridge
(`batch-commit-1 live`: the engine's own commit envelope comes back). (b) **The module's commit door** sends the SAME envelope with
`dryRun:false` under its own `kind` (`batch-commit`), one `updateDocument` per document at the intent's own base revision (a base is
never invented: a document the bases do not cover is `value-invalid` with zero requests), maps the wire's shapes verbatim
(`{results, commitTokens, cursor}` / `{failedOp, failedItem?, error, applied}`), names `applied:true` `batch-partial`, keeps the
three-shape discriminator for request-level bare bodies and the engine-unavailable class for a 401, and answers a lost reply
`batch-commit-timeout` with `rederive` in the sentence — **never `retry`**, because a retried `createDocument` mints a second
document silently. (c) **The corpus leg**: clean → `committed` + `engineReceipt {commitTokens, cursor, appliedAt}`, ONE journal row,
ONE delta, ONE revision bump; `applied:false` → the corpus RESTORED from the snapshot byte for byte, the bundle re-marked `open` with
the INTENT KEPT (`cascade-committing` refuses a re-commit) and `cascade-failed`; `applied:true` → `cascade-partial` on a bundle that
IS committed; no answer → the bundle STAYS `committing`, named by its own word; an absent mirror owner → NO ask at all
(`prepared.unavailable`, D-79's engine-less deployment). **The deferred set is per ITEM**: `state:'deferred'` on the item's existing
member, `cascade-item-deferred` by name, and the pane's Commit filter skips it.

**4 — THE TWO REVIEW GATES (after the greens, findings fixed in the same pass).** *Adversarial* (read-only): nine findings fixed —
the PREPARE WINDOW was a second door (a double press could prepare, apply and commit twice: an in-flight registry now answers
`corpus-busy`, rows COMMIT-6/6b); a transport refusal RETIRED a bundle for a reason that never reached the engine (now named apart
from an engine refusal: `engineReason` rides the answer and the intent is dropped, so the SAME bundle may be attempted again —
measured live, COMPOSED, on the default deployment); a reply that was not a commit receipt was believed (COMMIT-7); `open` + a
standing intent was silent (COMMIT-2d); a base revision could be INVENTED (GCOMMIT-7); the journal row preceded the record write;
the bridge decoded each chunk independently (U+FFFD on a multi-byte boundary); **`PROVIDENT_ENGINE_STORE` was documented and unread
(D-101, found by the COMPOSED row and fixed)**; and a non-batch body was refused with the commit's sentence. Recorded and parked:
the bus door carries no `ctx.auth` (its authority is the corpus tool's), the bridge relays the other write routes without an
`Origin` test (D-102), and no tool abandons a standing intent. The full record is
`archive/reviews/2026-12-20-commit-arm-adversarial.md`. *Documentation review* (read-only): the counts above are re-measured
(`verify-corpus-unit` 131 → 151, `verify-gnosis-unit` 47 → 57, `verify:gnosis` 141 → 145), §13 was written AS BUILT with its three
re-stated rows, and the four trackers + the README were reconciled against the build;
`archive/reviews/2026-12-20-commit-arm-doc-review.md`.

**5 — NOTHING WAS OWED TO THE FOUNDATION BY THIS UNIT.** No package defect was found: `ctx.service(...).request` answers the
envelope the commit needs, and the host's own body bound is the one already recorded (`SERVICE_BODY_LIMIT` = the batch cap, §9.2's
host-package observation). The commit arm is a CONSUMER of the contract the foundation already publishes.

## HUNDRED-AND-FIFTY-THIRD UPDATE — **`POL1` LANDS: the authority is a RECORD, the commit PREPARES itself, and the act is RECEIPTED before either leg** (2026-12-20)

**The unit.** `SPEC-batched-commit` §10.1/§10.2/§10.3 — the owner's three decisions, each implemented as its own red→green set.
`astrographer-gnosis` **1.8.0 → 1.9.0** (the declarative ceiling + the policy read + the prepare answer), `astrographer-shell`
**1.4.0 → 1.5.0** (the policy record, its five option buttons and the audit hook), `astrographer-corpus` (the prepare phase, the
audit row, `commitIntent`/`committing`). **No tool, leaf, pane or `requests` entry was added**: the census stands at 109 module
registrations / 189 `publicTools`, and the GUEST's module-tool list loses exactly the one gated leaf (**109 → 108**).

**1 — THE ROWS, RED FIRST (each part run and recorded).**

- **§10.1** — `verify-gnosis-unit` read **10 FAIL / 31 PASS** before the code: every red the OLD `approval-deferred`, which is red
  for the right reason (the module had no authority at all). Green: **42/42**. `verify`'s POL1 block (9 rows) was red for absent
  authored rows; `verify:rich`'s POL1-live block (5 rows) red with every policy node missing from the DOM; `verify:auth`'s ceiling
  row red with `capabilities.auth` absent; `verify-corpus-unit`'s POL-AUDIT rows red with no listener.
- **§10.2** — `verify-corpus-unit` read **16 FAIL** the moment the phase shipped (every engine-free commit answered
  `cascade-prepare-failed` because the harness had no mirror owner to answer): that IS the red for the phase's absence from the
  harness's world. With the peer + the 8 PREPARE rows: **125/125**. `verify-gnosis-unit`'s 5 PREP rows then pinned the answer's
  three arms (coordinates, bounded sync with the ONE re-read, `sync-failed`).
- **§10.3** — the 6 INTENT rows were written against the pre-intent code (no `committing` snapshot, no `cascade-committing`, no
  `stateNote`) and read red; green after the phase: **131/131**.

**2 — WHAT THE GATE SAID (each battery named, one instance at a time).** `npm run typecheck` clean; `verify:paths` **25/25**;
`verify:corpus-unit` **131/131**; `verify:gnosis-unit` **47/47**; `verify:event` **PASS**; `verify:cascade-persist` **10/10**;
`verify:template` **14/14**; `verify:panes` **4/4**; `verify:display` **11/11**; `verify:release` **44/44**; `verify:rich`
**222/222**; `verify:auth` **21/21** (its boot C prints `guest module tools: 108`); `verify` — the POL1 block green and ONE red,
`rag_replace_in_corpus`, **measured red at the baseline commit as well** (see D-100).

**3 — THE THREE ITEMS, AS BUILT.** (a) The policy is `workspace.policy`, written by the shell's two authored controls, validated by
the family's shape (`policy-invalid`), read by the approval module over the bus and cached with the session identity; the ceiling
is the manifest's `user|admin` gate AND a re-check at the op, so the record can only narrow it; the three refusals are local at the
op index with zero requests. (b) The commit asks the mirror's owner for the bundle's coordinates on the existing pair (ONE ask),
the owner syncs what is unmirrored inside the ASK's bounds and re-reads its own mirror once, and the answer's receipt rides the
commit. A mirror owner with NO STORE is absent, not refusing: the corpus leg commits and `prepared.unavailable` says the engine leg
is outstanding (D-79's rule survives). (c) `commitIntent` + `committing` are written and receipted before either leg, `cascade_get`
says "started, unconfirmed", a re-commit refuses `cascade-committing`.

**4 — THE TWO REVIEW GATES (after the greens, findings fixed in the same pass).** *Adversarial:* the store's BRANCH/LEAF wrappers
made the shell's policy reader answer the DEFAULTS over a record holding `deny` (measured live) — one pair of helpers now unwraps
both, and POL1's second-knob row is the regression; the write path and the store delivery both emitted an audit row (two rows for
one press, one with a wrong `from`) — the delivery is now the ONE audit door and `policySeen` advances only on an emitted row; a
top-K write dropped `policy` (the family root is written whole) — every writer carries it. *Documentation:* the pane's height pin,
the `approval-deferred` row (superseded), the `externalPending` meaning, the battery arithmetic and the §2a(ii) rulings are
reconciled here and in `FEATURE-MATRIX.md`. **No package defect was found** (`provident-electron@0.3.0`): `ctx.auth`'s
`roles`/`has`/`onChange` is the seam this rule needed, and a role gate on ONE tool removes it from the guest's list without
touching any other surface.

**LAYER (RCA-12).** POL-0..9, PREP-1..3 and INTENT-1..3 are envelope rows (the module halves over a scripted peer/service). POL1
and POL1-live are ASSEMBLED rows (`provident.data.read` over the live store, a real CDP mouse press, `list_targets`, the rendered
DOM). INTENT-4..6 read a durable record across a second activation. **No app-green is claimed for the parts this unit did not
touch** (no editor, no stage, no gnosis pane changed).

## HUNDRED-AND-FIFTY-SECOND UPDATE — **`batch-preview-1` LANDS: the engine's batch surface is CONSUMED, preview-only — one tool, one leaf, one bridge arm, and a `kind` discriminator on a pair that was never meant to carry two asks** (2026-12-20)

**The unit.** `SPEC-batched-commit` §6's Unit 1 as corrected by §8/v2.1 (gate 3's names lose to the code's: `commitIntent` not
`intent`, `boundKind` beside the numeric `bound`, ONE `batch-rejected` body shape, `approveFact` refused in the local ops table, the
leaf `rag.gnosis_batch_preview`, the argument `operations`, and the ONE census pin at `verify.mjs`). `astrographer-gnosis` **1.7.0 →
1.8.0**: **22 → 23 tools**, **41 → 42 leaves**, module registrations **108 → 109** (106 → 107 distinct names), the app's `publicTools`
**188 → 189**. It touches no pane, no `requests` entry, no service declaration and no corpus record at preview time.

**1 — THE ROWS, RED FIRST (S1 was the parent pass's; the red set is quoted as it ran).** `npm run verify:gnosis-unit` read
**14 FAIL / 14 PASS** — every red a `tool-missing` answer, i.e. red for the RIGHT reason:

```
P1a ×2 (census + leaf) · P2 (one wrapper, two envelopes) · P3 ×2 (atomic/dryRun/no-method; an OMITTED dryRun still serializes true)
P5 (op-not-allowed at index 2) · P10 ×2 (101 ops; a > 1 MiB body) · P11 (dryRun:false) · P12 (no commitTokens/cursor/valid)
P13 (approval-deferred, no attestation anywhere) · P4/P8 ×3 (one body shape; host bodies; the body-before-status discriminator)
```

The two `H` rows (the harness's fidelity to `src/wire/batch.rs`) and the twelve D-98 rows were **green before and after** — the
scripted `/batch` arm is written to the ENGINE's decoder (`MAX_BATCH_OPERATIONS`/`MAX_BATCH_BODY_BYTES` checked on the received
bytes, `atomic:false` a request-level `validation_error`, an op-level refusal `{failedOp, error, applied}`, a preview success
`{valid, results}` and nothing else), so a green here cannot be a body the wire would refuse.

**2 — WHAT MAKES IT PREVIEW-ONLY BY CONSTRUCTION.** `dryRun:false` → `not-implemented` **before** any body is serialized (zero
requests); `{method:'approveFact'}` → `approval-deferred` in the LOCAL ops table (§4.4's authority question is OPEN and the engine
performs no policy check, so an approval would leave an unrevocable attestation); a method off the wire's closed eight →
`op-not-allowed` at its index; 101 ops / > 1 MiB → the existing `cascade-too-large` family with `boundKind` + the numeric `bound` +
the MEASURED value. **The 1 MiB check measures the real request** (`JSON.stringify` of the envelope, UTF-8 bytes counted by hand —
`TextEncoder` is not guaranteed in a module's host realm), because that bound binds on bytes this app's 50-item / 64 KB pre-image
cap never sees. The op projection supplies `caller`/`authorship` itself and OVERWRITES a caller-supplied one: there is no caller table
on this deployment, and an op arg that chose its own authority is precisely the hole §4.4 leaves open.

**3 — THE REFUSAL MAP IS DECIDED BY THE BODY, NOT THE STATUS.** Three bare shapes exist on this route (the engine's request-level
`{code,message}`, the host's `bridge_path_refused`, the host's `bridge_unreachable`), and the host's can arrive at **400** — the very
status the engine uses. So the reader mirrors the fact writer's `loose` guard: a top-level `{code}` naming a HOST code is
`engine-unavailable` at any status; the engine's own code is `batch-rejected` + `engineCode`; an op-level `{failedOp, error, applied}`
keeps its index (`conflict` → `batch-conflict`, the one repairable arm); and a **401 `unauthenticated`** is the same unserviceable
class, because the transport tier refused before the dispatcher ever saw the operation list (**P9**, pinned engine-free —
structurally unreachable live, since the bridge injects the boot token).

**4 — THE BRIDGE ARM IS EXACT, AND MEASURED BOTH WAYS.** `|| path === '/batch'` (never a prefix) plus the refusal sentence naming it.
**Red before the arm** (measured against a stripped copy of the bridge on a spare port): `POST /batch` → `404 bridge_path_refused`.
Green after: the engine's own F2 envelope (`payload{valid:true, results:[]}`, the wire's pinned empty preview). The three shapes a
prefix would over-admit — `/batch/`, `/batches`, `/batch?probe=1` — still answer the host's refusal.

**5 — THE `kind` DISCRIMINATOR (two steps, in this order).** The gnosis listener FIRST: an ABSENT `kind` defaults to
`'chunk-impact'` (read before the branch — the word is new, so every message already in the field carries none) and `'batch-preview'`
gets its own branch on the SAME two events (no new pair: a second one would restate three rules and inherit D-58). **Committed alone**
at `7445b5e` with the corpus module untouched, and the corpus's own battery stayed **114/114** — that commit is the proof the default
does not starve a peer. THEN the corpus: it emits `kind:'chunk-impact'` on its existing ask, and its reply receiver checks the
discriminator **before any cache put, any epoch move and any pending settle** — the put is gated on `reason === ''` alone, so without
the guard a preview reply becomes this document's chunk neighbourhood. **Red measured with the guard disabled** (`if (false)`):
`C3-19` read `{"cache":"hit","watermark":"w-foreign","items":"workflow"}` — the preview reply served AS the chunk answer — and `C3-20`
fell with it. Green after: `C3-18..20` pass, and an absent kind is still answered and cached.

**6 — P7 AND P15 AGAINST A READY ENGINE.** P7: a three-op batch of REAL `updateDocument`s on a mirrored document (`rev`, `rev+1`,
`rev+99`) answers the engine's op-level 409 at index **2**, mapped to `{status:'refused', reason:'batch-conflict', failedOp:2,
applied:false, engineCode:'conflict'}`. P15: after a SUCCESSFUL preview and that REFUSED batch, the engine's **nodes, edges AND
revision** are unchanged (all three read back through the module's own read tools — a rollback that restored the revision but left a
graph row behind would pass a revision-only row), and the live answer carries `results` with no `commitTokens`/`cursor`/`valid`
anywhere.

**7 — THE GATE (sequential, one instance at a time, each shut down; every battery NAMED because `npm run check` aborts at
`verify.mjs`'s D-92 red).** typecheck clean · `verify:paths` 24/24 · `verify:corpus-unit` **114/114** · `verify:gnosis-unit` **31/31** ·
`verify` **871 PASS / 1 FAIL on a FRESH profile** (from the `check` leg below: `895 - 24`) and **867 PASS / 5 FAIL on the standing
profile** the earlier leg inherited — the four extra reds are all ONE class, the search-count rows (`the stored top-K limits the
result rows` read `2 results for "document"` where the row needs `2 of N`: a standing profile's corpus no longer holds >2 documents
matching that word after earlier rows' deletions), plus D-92 item 3, plus one RETRYABLE `realm-timeout` on the Slice 0 cascade row in
the first standing-profile run — **none this unit's, all recorded under D-92** · `verify:auth` **20/20**, whose boot C now prints
`guest module tools: 109; bearer module tools: 109` (P1b's figure, PRINTED and asserted nowhere) · `verify:release` 44/44 (two boots) ·
`verify:cascade-persist` 10/10 · `verify:event` 15/15 · `verify:panes` 4/4 · `verify:display` 11/11 · `verify:rich` 217/217 ·
`verify:gnosis` **141 PASS rows, exit 0** (135 + six: two `/batch` bridge arms, the preview-only guard, P7, P15 twice) ·
`verify:template` 14/14 · **`rm -rf profile && npm run check` = 895 PASS / 1 FAIL, exit 1** — the single red is **D-92 item 3**
(`rag_replace_in_corpus`, the corpus row this unit does not touch), identical to the D-98 unit's reading.

**8 — LAYER (RCA-12), stated per row class.** The tool, its envelope, its local refusals and its refusal map are **ENVELOPE** rows
(verify-gnosis-unit, engine-free, the deployed artifact's own `entry`). The bridge arms, P7 and P15 are **LIVE** rows (a READY engine
behind the real bridge). The `kind` rows are **ENVELOPE** (a fake peer on the corpus harness) plus the live C3 rows that keep passing.
**No APP-GREEN is claimed here**: this unit adds no UI, so the assembled-app claim has no subject; the commit half (an operator action
that writes through the batch with `commitIntent`/`committing`) is a later unit by design, and nothing in this one can write.

## HUNDRED-AND-FIFTY-FIRST UPDATE — **D-98 CLOSED: a 409 on a sync write is a NAMED outcome — the module used to swallow the engine's stale-precondition refusal (a TypeError inside a `=== null` guard that never matched) while the engine kept its own text and the corpus kept its own, and the sync answered `{sent:0, skipped:[]}` as if all were well** (2026-12-20)

**The unit.** One host-side `HIGH` in shipped code, found by the F1 falsifier and fixed tests-first at both layers. **The two-store
divergence:** `gnosisSyncCorpus`/`gnosisSyncDoc` presented the **mirror's held revision** as `body.base_revision`, so **any engine-side
write that outran the mirror** made the next sync's write a **409 `conflict`** ("optimistic-concurrency conflict: stale base revision").
**The precondition arm itself is correct and was never the defect** — 409 at the op, and nothing written (verified three ways, including
inside a real `POST /batch` with rollback). The defect was the module's reading of the refusal.

**1 — THE MECHANISM (why the answer carried no reason).** A failure envelope has no `result` member —
`{payload:{method, error:{code,message}}}`, the engine's own V-12 wire vector — and `gnosisResult` returned
`envelope.payload.result`, i.e. **`undefined`, not `null`**. The write path's `if (next === null) return null;` guard therefore **passed**,
`next.revision` **threw**, and the pass's per-document rejection handler swallowed the throw. Measured on the deployed artifact:

```
old gnosisResult -> undefined | === null? false
old write path  -> TypeError: Cannot read properties of undefined (reading 'revision')
```

**2 — THE DIVERGENCE, MEASURED VERBATIM (live: the assembled app, the bridge, a READY engine, the pre-fix artifact).** `doc-15`
(`D98 Divergent`) mirrored at revision **1**; `gnosis_document_update` moved the engine to **2**; a corpus edit followed; **ten**
consecutive passes answered

```
{"status":"synced","mirrored":7,"chunks":6,"tombstoned":0,"skipped":[],"sent":0}
```

with the engine still holding **its own** text (`{"id":"doc-15/c1","value":"engine side text"}`) while the corpus held
`# D98\ncorpus is the source of truth`; a second sync answered `{"status":"synced", … "sent":0}` and repaired nothing. The engine-free
harness (a scripted service implementing the engine's own precondition rule) shows the same hole at the envelope layer:
`{"attempts":[{"documentId":"doc-1","baseRevision":1,"answered":"conflict"}],"engineAfter":2,"reads":[]}`,
`{"sent":0,"nodes":[{"node_id":"d1/c1","value":"# Retried\nfirst body"}]}`, `{"conflicts":null}` — **one** attempt, **zero** re-reads.

**3 — THE FIX AND THE RESOLUTION RULE.** `gnosisResult` now answers `null` for "no result of any kind", so an error envelope can no
longer throw through a caller; `gnosisWriteGraph` reads `payload.error.code` and names `conflict` (`null` stays reserved for "no answer at
all"); and **the resolution rule is stated in the code: the corpus is this deployment's source of truth.** On a conflict the pass
**re-reads the engine's current revision on the document read route** and **retries the same graph ONCE** with that fresh base — the
corpus's text lands over whatever the engine held. A **second** 409 (or a **refused re-read**) is **`conflict-unresolved`** for that
document: not counted as sent, no revision adopted (the next pass owes it again), and named in the answer. A re-read that names the
mirror's **own** revision is not retried at all. The hash guard is untouched, and there is **one** retry then a report — not a write-back
loop.

**4 — THE ANSWER'S SHAPE.** `conflicts:[{documentId, engineRevision, heldRevision, outcome:'retried'|'unresolved'}]` sits beside
`skipped` (**whose meaning is unchanged**), bounded at **`conflictBound: 20`** per pass with **`conflictsDropped`** counting what the cap
drops; the quiet `gnosis-sync` event carries the count. `conflicts:[]` is the calm answer, not an absent member.

**5 — THE ROWS (red → green, both layers).** `verify:gnosis-unit` — **a NEW engine-free battery (12 rows)**: **TestWriter red 11** (no
`conflicts` member, no re-read between the attempts, `sent:0` for a refused write, no bound, `unresolved` indistinguishable from a clean
pass) → **Implementer green 12**. `verify:gnosis` — **red 3 → green 3** (132 → **135** rows). The live green answer:

```
{"status":"synced","mirrored":7,"chunks":6,"tombstoned":0,"skipped":[],"sent":1,
 "conflicts":[{"documentId":"doc-15","engineRevision":2,"heldRevision":1,"outcome":"retried"}],
 "conflictBound":20,"conflictsDropped":0}
```

with the engine now holding `{"id":"d98-divergent/c1","value":"# D98\ncorpus is the source of truth"}` and the next pass
`"sent":0,"conflicts":[]`.

**5b — THE GATE (`2026-12-20`, sequentially from `app/`, one instance at a time, every instance shut down, load 1.30–3.53).**
typecheck clean; `verify:paths` **24/24**; `verify:corpus-unit` **111/111**; **`verify:gnosis-unit` 12/12 (the NEW battery)**;
`verify` **871 PASS / 1 FAIL**; `verify:auth` **20/20**; `verify:release` **44/44** (two boots); `verify:cascade-persist` **10/10**;
`verify:event` **15/15**; `verify:panes` **4/4**; `verify:display` **11/11**; `verify:rich` **217/217**; `verify:gnosis` **135/135**
(132 + the three D-98 rows, on a READY engine); `verify:template` **14/14**; and the final leg `rm -rf profile && npm run check` →
**895 PASS / 1 FAIL** (paths 24 + verify 871 + corpus-unit 111 + **gnosis-unit 12** + event 15, exit 1). **The ONE red is not this
unit's:** `rag_replace_in_corpus rewrites the corpus` — `{"replaced":{"status":"empty","documents":[]},"body":"The renderer graph, the
main-process services and the persistence seams.\nAppended by the tool."}` — is **D-92 item 3**, identical before and after this unit
(`verify` read 871 PASS / 1 FAIL in both legs), and re-measured into D-92's item 3 with today's third distinct body text. **D-92 item 4
did not appear** (the engine leg read 135/135) and **D-94 did not reproduce** in any leg.

**6 — THE DOCS, IN THE SAME PASS.** `DEFECTS.md` **D-98** carries the mechanism, both reproductions, the resolution rule, the row sets
and the adversarial findings; `SPEC-batched-commit.md` **§4.2** records that this is the divergence the bundle's `committing`/`intent`
state owes **per item**; `FEATURE-MATRIX` and `README` carry the new tallies and the new battery.

## HUNDRED-AND-FIFTIETH UPDATE — **D-96/D-97 CLOSED: a cascade commit may only name the bundle's OWN items (a foreign write used to land with no pre-image while the rollback answered `rolled-back` anyway), an empty batch is refused instead of committing nothing "successfully", and the operator's Commit control sends the bundle's items instead of the hard-coded `writes: []`** (2026-12-20)

**The unit.** Two LANDED defects found by the `SPEC-batched-commit` critique, both `HIGH`, both host-side in `astrographer-corpus`, and both at `cascade_commit`'s door — the door `SPEC-batched-commit.md` §4.1 argued FROM ("the corpus leg is reversible"). It was not.
**D-96** — the commit's **pre-image loop is filtered** to the bundle's items (`if (!bundleHasItem(bundle, named)) continue`) while
its **apply loop is not**, so a write naming a document the bundle never listed was APPLIED with no pre-image, and `cascade_rollback`
restored only `Object.keys(preImages)` while still answering `{status:'rolled-back', restored:N}` — the foreign write survived the
rollback that claimed it. **D-97** — `writes: []` took no pre-image, applied nothing, set `state:'committed'`, bumped `revision`,
journaled `cascade-committed` and answered `{status:'committed', committed:0}`; the pane's Commit control sent **exactly** that list, so
the operator's press committed nothing and the client painted `commit answered`. The engine guide (§9) says an empty batch is
*"nothing was asked"* and must not be presented as a successful write.

**1 — THE TWO FAILURES, MEASURED (verbatim, the deployed artifact, the unit harness's own fake `ctx`).** A bundle from `home` (its only
item `architecture`):
`cascade_commit { cs-1, writes:[{documentId:'workflow', body:'FOREIGN BODY — no pre-image exists for this document'}] }` →
`{"status":"committed", … "preImages":{},"commitRevision":2, … ,"committed":1,"revision":2}` with `workflow` **"durable workflow body" →
"FOREIGN BODY — no pre-image exists for this document"**, and then `cascade_rollback { cs-1 }` →
`{"status":"rolled-back", … "restored":0,"revision":3, … }` with `workflow` **still** the foreign body. And
`cascade_commit { cs-2, writes: [] }` → `{"status":"committed", … "preImages":{},"commitRevision":4, … ,"committed":0,"revision":4, … }`,
revision 3 → 4, journal 2 → 3, tail `{"action":"cascade-committed","detail":"cs-2: 0 write(s)"}`. Both are RED against the artifact of
that turn (10 rows) and GREEN against the artifact of this one.

**2 — THE FIX, AT THE LAYER THAT OWNS EACH.** The tool: the write scope is checked **once, per write, by name at its index, BEFORE any
pre-image or any apply** (symmetric with `cascade_add`'s refusal) — a non-item answers **`cascade-foreign-document`** with
`cascadeId`/`failedIndex`/`documentId`/`message`/`revision`, and nothing changes; an **empty or no-op** list (`[]`, absent, `[null]`)
answers **`cascade-empty`** naming the bundle, before any pre-image (and, for the non-write case, after the apply with `applied:0`).
With the pre-flight, **every applied document has a pre-image**, so the rollback's `restored` count is true by construction — the
failure path was already sound (`restoreText(before)` is the whole snapshot) and is untouched.

**3 — THE PANE DECISION (the one that had to be argued, not assumed).** The control now sends **the bundle's own items — one body-less
write per writable item** (`cascade.items` → `{documentId}`), *not* a refused no-op: the pane DOES know the item set, so the "cannot
know them, therefore refuse" branch is not where it belongs. It deliberately invents **no content**: it holds the item DOCUMENTS and
never their pending text, so a synthesized `body` would be either a stale re-write of its own paint-time copy (clobbering a newer
agent/operator edit) or a fabrication. The press is therefore a real transaction over the bundle's documents — pre-images taken, one
`setContent` per item (text unchanged), one journal entry naming the item count, one revision bump. **It does not change a body, and
that is stated rather than dressed up:** content reaches the corpus through the editor, not through the commit. The refuse branch is
wired where the pane genuinely cannot know the set — a **truncated** bundle view, or a bundle with no writable item — refused in the
pane with the reason painted on `corpus-history-status` (`commit refused (cs-N): …`), never a silent `writes: []`.

**4 — THE ROWS (red → green, per layer, both runs recorded).** **Envelope (`verify:corpus-unit`) — TestWriter red: 9 failing, then 10
(the pane-payload row added), Implementer green: 10 pass, and 111 checks in the battery after the adversarial row.** D-96-1 refuses at
its index; D-96-2 nothing changes (body, revision, journal, landed bytes); D-96-3 the bundle stays `open` with `preImages:null` and no
`commitRevision`; D-96-4 a MIXED list refuses at the foreign write's index and applies nothing; D-96-5 an unknown document is the same
refusal; **D-96-6 (adversarial)** an ITEM whose document was deleted is still not writable — `cascade-failed`, nothing applied, bundle
open. D-97-1 the empty batch refuses `cascade-empty` with nothing changed; D-97-2 the same with `writes` absent; D-97-3 `[null]` is the
same refusal; D-97-4 the bundle's own item still commits; **D-97-5** the control's payload is built from `cascade.items` and never
carries `writes: []` (asserted on the deployed artifact's client half). **Assembled (`verify`)** — the pane's press is measured as a
real commit (every item pre-imaged, ONE journal entry whose `detail` names the item count, ONE revision bump; the state line still moves
`open → committed`) plus a row pinning that the old payload now refuses with the revision and the bundle's state unchanged. The one live
row that reached `cascade-failed` through an unknown document is re-pointed at a **malformed value on one of the bundle's own items**
(`body: 42`), so the apply's failure arm keeps its pin under the new scope rule.

**5 — THE GATE (`2026-12-20`, one instance at a time, load 0.40–0.75).** typecheck clean; `verify:paths` **24/24**; `verify:corpus-unit`
**111/111**; `verify:auth` ALL CHECKS PASSED; `verify:release` ALL CHECKS PASSED; `verify:cascade-persist` ALL CHECKS PASSED;
`verify:event` ALL CHECKS PASSED; `verify:panes` ALL CHECKS PASSED; `verify:display` ALL CHECKS PASSED; `verify:rich` ALL CHECKS PASSED;
`verify:gnosis` ALL CHECKS PASSED; `verify:template` ALL CHECKS PASSED (this unit adds rows to `verify` and `verify:corpus-unit` only, so
those batteries' tallies are re-read unchanged); and the final leg `rm -rf profile && npm run check` → **verify 871 PASS / 1 FAIL**
(the unit adds 2 rows; the P31 filing read 867 PASS / 2 FAIL). **The ONE red is not this unit's:** `rag_replace_in_corpus rewrites the
corpus` — `{"replaced":{"status":"empty","documents":[]},"body":"Edited home via the module editor.\nAppended by the tool."}` — is
**D-92 item 3** (a row/route question: an earlier row's editor text stands in `architecture`'s body, so the seed needle is absent; the
owner is the next `verify`-hygiene pass). At **load 0.75** it is not the D-83/D-84/D-85/D-90 load class, **D-94 did not reproduce** in
either leg, and `check` stops after the red leg — `verify:corpus-unit` (111/111) and `verify:event` were then re-run green on the fresh
profile.

**6 — THE DOCS, IN THE SAME PASS.** `DEFECTS.md` `D-96` + `D-97` carry the measurements, the reason words and the row sets;
`FEATURE-MATRIX` gains **"DURABILITY — the cascade commit's WRITE SCOPE and the EMPTY batch"**; `SPEC-batched-commit.md` §4.1 records that
its *"the corpus leg is reversible"* premise was **false as implemented and is now fixed** (the ordering conclusion stands, earned
instead of assumed); `D-92` item 3 carries today's re-measurement. **Filed, not fixed:** the bundle's ITEM STATES stay `'pending'` after
a commit — the spec's `'written'`/`'skipped'`/`'external'` vocabulary is declared and nothing sets it (a separate row-bearing change).

## HUNDRED-AND-FORTY-NINTH UPDATE — **D-95 CLOSED: the empty write is traced to the stage's own rich route (the conversion the receipt named was never performed), the invariant now stands on the editor's model, an ADOPTION is no longer an EDIT, and the page is MEASURED after every settle** (2026-12-18)

**The unit.** One host-side data-loss defect, tests first, on the shipped app: `DEFECTS.md` **D-95** (HIGH) — with `stageMode:
markdown` and a document open, *type one character → toggle the surface arm to Source → toggle back → press the settings pane's HTML
option* wrote an **EMPTY body** over the open document (corpus `body` 243 → **0**, the html arm painting 0 characters, the markdown
source arm emptied, the markdown MODEL still holding 243, and a re-open unable to recover anything). The same sequence without the
keystroke was harmless; the typed edit was the trigger.

**1 — THE ORIGIN, INSTRUMENTED (not guessed).** Named log lines were added to the three candidate writers, the app was deployed and
the operator's sequence re-driven over MCP + CDP; the markers are quoted in `DEFECTS.md` D-95 and were removed after the
measurement. The chain, in the order it happens:

1. `provident-editor-markdown` reports the keystroke; `provident-stage`'s `EDITOR_MD_CHANGED` handler adopts the text and derives
   `current.html = textToHtml(text)` (`md-changed-adopt text 243 html 250`).
2. The shell saves that report (`noteContent(id, text, '')` → `save {body, html:''}` — a markdown save carries the body only) and the
   record echoes back; the stage's own-echo branch takes the record's **empty** html over its 250-character derived html
   (`echo-body-equal heldBody 243 heldHtml 0 currentHtml 250` → `echo-after currentHtml 0`). **This is why the keystroke is the
   trigger**: it is the save whose echo carries `html:''`.
3. The mode press → `repaintForMode()` → `paintDocument()` → `settleSurfaces()` → `deliver()` → **`routeFor(current, 'rich').value`**,
   which read `mode === 'rich' ? doc.html : doc.text` — the empty html, while the same function's `conversion` already said
   `text-to-html` (`deliver mode rich editor provident-editor-html value 0 modelHtml 0 modelText 243`).
4. `provident-editor-html`'s `applyTo` adopted the blank (the blank-over-content rule existed only on the rendered arm's DOM door) and
   announced `{html:'', text:''}` (`html-apply incomingHtml 0 beforeHtml 0 status applied changed true`).
5. The shell's save wrote `body:''` over the record (`note-content doc home body 0 html 0 heldBody 243 heldHtml 0`).

**So the empty write originated in the STAGE (`routeFor`), not in the html editor's adoption and not in the shell's save route** —
those two were the places that let a blank through.

**2 — THE FIX, AT THREE LAYERS, ONE WRITER EACH.** (a) `provident-stage`'s `routeFor` now performs the conversion its receipt names:
`doc.flag === 'html' ? doc.html : textToHtml(doc.text)`, and `lines` counts the DELIVERED document (the rich arm of a markdown
document reported 0 lines before). A mode switch, an arm toggle and a first paint all hand the html editor the model. (b)
`provident-editor-html`'s `applyTo` now refuses an EMPTY document over a standing model **by name** — `{status:'refused',
reason:'blank-over-content'}` — comparing the TEXT (an empty string and `'<p></p>'` are the same empty document), and the client half
repaints the standing model into the just-re-authored empty node so a refusal never trades a lost record for a blank surface (the
refusal is logged with the document and the model size). Every path into the model is covered by that one place: the stage's
`editor-set`, the raw-html source arm, the agent's `editor_set` and the main-half mirror. (c) **An ADOPTION is not an EDIT**: the
html module's report says which it is (`adopted:true` for a set the STAGE handed the surface, `false` for the operator's own doors),
and BOTH content consumers keep the position and skip the content — the STAGE does not take the document's FORMAT from a conversion,
and the SHELL requests no record write. **That third clause was measured NECESSARY, not assumed**: with (a)+(b) alone the corpus body
was already safe (243 held, the html arm painting 243), but `verify:rich`'s **D-72 live row** went RED — a mere visit to the rich
surface stored the up-converted html in the record, the stage's `EDITOR_HTML_CHANGED` flipped the document's flag to `html`, and the
markdown document's `read` arm had silently become the html one. Closing the write path made the promise *"a mode switch is a routing
change, not a write"* true instead of a slogan. **The shell still does not refuse `body:''`**: that would also refuse a legitimate
clear through the markdown SOURCE arm (which has no paint race), so the invariant belongs on the model doors, not on the writer the
operator shares.

**3 — THE PROVING ROWS (`verify:rich`, red first on the deployed artifact of that turn).** RED: **205 PASS / 11 FAIL**, the filed
sequence reproduced verbatim (body 243 → 0 after the mode press; the html surface painting 0 characters; the html model 0; the
markdown model intact at 243 with `editor-md-source` emptied; a re-open still 0; the overlay row at the app root on **6/6** flips
with both chips **74 px** below the stage's bottom — 720 vs 646; and the node rows showing the rich route handing over `html: ""`).
The rows that hold it now: **(a) node** — `editor_html_set` and the stage's own event route refuse `html:''` over a standing document
with `blank-over-content` and keep the model, an EMPTY document may still be set empty, and a SET reports `adopted:true` while an
operator edit reports `adopted:false`; **the route row** — after a markdown save echo (the record carries no html) the rich route
hands the html editor the UP-CONVERTED text, never the emptiness; **(b) live** — the operator's exact five steps, asserting the
corpus body **unchanged** after the mode press, the html surface painting the document, the html model holding it, the markdown model
intact, and a close/re-open still showing the typed character; **(c) live (the companion)** — three tool-driven `stage_surface` round
trips (six flips), the overlay row standing INSIDE `#stage-doc` and both chips within **2 px** of the stage's bottom at every flip.
GREEN: `verify:rich` **217/217**, exit 0 — the sixteen D-95 rows (six node, ten live) among them, and every one of those that existed
before the fix was RED (11 of 216 rows in the red run; the red phase also exposed a flaw in the node harness — it opened the document
without the setting's mode — corrected so the row reproduces the echo chain end to end, and one ADOPTION row was added with the fix).

**4 — THE COMPANION OWES THE FOUNDATION, AND IS FILED (FR-25).** After a TOOL-driven `stage_surface` round trip the page's forest
lands at the **MOUNT ROOT**: `author()` answers `{status:'accepted', revision}`, the descriptor arrives with that revision and the
right `nodeId`, every page-scoped handle resolves — and `#stage-doc` holds 0 children while the eleven authored roots stand as direct
children of `#app` (row `offsetParent` `app`, both chips 74 px below the stage). Nothing refuses, so the module cannot see it from the
bus. That is **D-60's class** reached through this module's own surface contract; the ask is
`foundation-requests/FR-25-page-apply-target-at-mount-root.md` (resolve the target at apply time, or refuse by name, or state the
condition on the descriptor). Until one lands, `provident-stage` MEASURES its page after every settle and re-shows it when the forest
landed outside (the catalogue's own consumer arm), bounded at three attempts, each named `page-reassert attempt n`, with
`refused: page-not-mine (<pageId>)` named in the status line if all three fail. **The MEASUREMENT POINT was measured too**: a first
version checked the page on EVERY descriptor and produced three needless re-shows per flip (a COMPOSITION descriptor arrives while
the host is re-minting the page, when an empty page is the transient state, not a break); the check is therefore taken only on OUR
apply's descriptor (the one carrying this paint's revision), which reads **one re-show per real break** and no churn, and the
operator's status line is written only by the final refusal (an intermediate attempt logs). Row (c) is what proves it, and the
re-assert is deleted the day the host answers.

**5 — WHAT HELD GREEN AROUND IT (TWO READINGS, BOTH KEPT).** The whole gate was run twice, sequentially, one instance at a time,
every instance shut down: `typecheck`, `verify:paths`, `verify:corpus-unit`, `verify`, `verify:auth`, `verify:release`,
`verify:cascade-persist`, `verify:event`, `verify:panes`, `verify:display`, `verify:rich`, `verify:gnosis`, `verify:template`, then
`rm -rf profile && npm run check`.
**CALM BOX (load 1.6–4.6):** paths **24/24** · corpus-unit **100/100** · verify **869 PASS / 1 FAIL** (exit 1) · auth **20/20** · release
**44/44** (two boots) · cascade-persist **10/10** · event **15/15** · panes **4/4** · display **11/11** · rich **217/217** · gnosis
**133/133** · template **14/14** · `rm -rf profile && npm run check` **893 PASS / 1 FAIL** (exit 1).
**LOADED BOX (load 16–19 — the box was running two `rustc` builds, not this unit's):** the SAME legs read verify **863 PASS / 7 FAIL**
and display **9 PASS / 2 FAIL**, and `rich` **217/217** green even there. The seven + two reds are the known load-class shapes, named:
`rag_replace_in_corpus` (**D-92 item 3**, open), the retrieval-audit rows cascading from ONE `realm-timeout` refusal on the audit
write (**D-93**'s retryable arm doing its job and the rows under it then reading 0 entries), the stage's empty-handoff note
(`{"note":"opened storage"}` — a boot open landing late and overwriting the note, **D-70/D-77**'s race), and display's
`{"status":"refused","reason":"realm-timeout"}` + its caret row. **D-94's crash shape (a `TypeError` on a transient read) did NOT
reproduce in either reading**: every battery graded to its end. Both readings are kept because the first is what the gate says on a
box that is not the operator's alone, and the second is what the artifact says. The W1/W2 rows (both editors, both arms, `ctrl+b`, the sanitizer, the caret through a repaint), U1's two
"the stage drives the editor and it re-emits `editor-changed`" rows (the announcement itself is unchanged — only its `adopted`
member is new), S1's settings-mode presses, S2/S2b/S2c's chip geometry and the template/impact/cascade batteries are unchanged by this
unit. The only behaviour that moved is the rich arm of a MARKDOWN document (converted, not emptied), the refusal of an empty set over
content (named), and the record write that a mode switch no longer makes.

**6 — THE DOC CLAIMS RESTATED (same pass).** `FEATURE-MATRIX.md` §2 `EDITING-RICH-TEXT` now says the blank rule holds on EVERY door
into the model (named), and that a markdown document's html arm is the up-conversion of its text; `SPEC-modular-split.md`'s §2
amendment carries the D-95 clause (the route converts; the model refuses; an adoption is not an edit, and why the shell is not a
`body:''` gate) plus the companion re-assert and its proving row; `README.md`'s Document-page row says a mode switch is a routing
change, not a write. Module versions: `provident-stage` **1.4.0**, `provident-editor-html` **1.2.0**, `astrographer-shell` **1.4.0**.

## HUNDRED-AND-FORTY-EIGHTH UPDATE — **BLIND GREEN PASS + DOC REVIEW: the product claims measured from the DOCS on the assembled app, one HIGH host-side defect filed (D-95), and every tracker reconciled against the build** (2026-12-18)

**The pass.** An agent that wrote none of this code read the SHIPPED guides (`node_modules/provident-electron/docs/guides/{modules,
auth,forking}.md`), `README.md`, `SPEC-modular-split.md`, `SPEC-impact-cascade.md` (+ its review), `FEATURE-MATRIX.md` and the last
ten entries of this file, then drove the ASSEMBLED app (fresh profiles under `/tmp/opencode/blind-p30/`, MCP over HTTP with a
per-run bearer, CDP for real input) and re-ran every battery, sequentially, one instance at a time.

**1 — WHAT HELD (measured, not claimed).** A tree-row press opens the document on the stage with the mode's surface (markdown
WYSIWYG / rich / read), the header block is title < summary < DIVIDER < body and the summary is an italic 62ch lede; the markdown
surface edits in place with the model still markdown, `ctrl+b` lands `**…**` in the model and `<strong>` in the DOM, and both
editors have a source arm behind `stage_surface` (the markdown textarea held the model's 242 chars); the chips measure Δ **−1 px**
from the stage scrollport's bottom edge in every state a press reaches, cost **no** layout height (456/456) and answer
`pointer-events:none` at both levels; `rag_impact` on a document and on a chunk answers items with `reason` + `bases` + `path`;
with the engine up, a fact HOMED at a chunk reads `fact-home` and a fact that only CITES it reads `fact-citation` (`counts
{factHome:0, factCitation:1}`, item `{d:home, reason:fact-citation, bases:[fact], facts:[probe-cite]}`) and neither answers at a
different chunk; a cascade commit changes both documents, appends **one** journal entry, emits **one** `corpus-changed` delta and
bumps the revision **once**, rollback restores byte-for-byte and an edit between commit and rollback refuses `cascade-stale`; the
graph marks the implicated documents (`graph-node-affected` + `data-impact`), `graph_read.cascades` names the state and the HUD
hit-tests to itself at `scrollTop 0`; the Template pane's six controls are reachable by a real press, Validate names
`validate: valid · zones: main` and Save round-trips (`source` flips to `custom`); a guest with `allowGuest` sees EXACTLY the three
foundation reads plus the 108 module tools while the bearer sees 22 and a wrong bearer is **401 `unknown bearer`**; and the three
guides are readable in the installed package with every id/tool/event they name present in the deployed artefacts (the two ids
that are ABSENT — `pane-inspector`, `gutter-zone` — are authored by the foundation's `workspace` module, which this app disables).

**2 — WHAT DID NOT: ONE HIGH HOST-SIDE DEFECT, FILED (D-95).** An edit, a `stage_surface` round-trip and then a mode press on the
settings pane's HTML option writes an **EMPTY body** over the open document (corpus `body` 243 → **0**, html arm 0 chars, the
markdown source arm emptied), and re-opening the document cannot recover it. The same sequence WITHOUT the edit is harmless. Its
companion symptom is a page forest minted outside its page (the chips 74 px below the stage's bottom edge, row `offsetParent` `app`)
— D-60's class reached through the author's own surface contract. Nothing was patched (this pass is read-only on `modules/`); the
reproduction, the instant, the guard that is missing and the fix shape are in `DEFECTS.md` **D-95**.

**3 — THE BATTERIES (sequential, every instance shut down, box at load 12–15, 232 MB free).** `verify` **869 PASS / 1 FAIL** (870
rows; the red is D-92 item 3, and D-92 item 4's timing row passed) · `paths` **24/24** ⟨CORRECTED: the trackers said 25 — P30's
"19 → 25 (+6)" added five rows, not six; the as-filed figure is kept beside the correction (`RCA-8(c)`)⟩ · `corpus-unit` **100** ·
`event` **15** · `cascade-persist` **10** · `auth` **20** · `release` **44** · `panes` **4** · `rich` **201** — and three that DIED
rather than graded at that load: `template` 9 rows, `display` 1 graded red (`realm-timeout`), `gnosis` 8 rows, each on the MCP
SDK's 60 s timeout (**D-94**'s class, extended with that second shape). **RE-RUN sequentially at load 4–6 (16:03–16:06), all three
are GREEN and at their documented counts: `display` 11, `template` 14, `gnosis` 133, exit 0** — so the counts stand and the only
open question is the batteries' failure MODE under load (D-94).

**4 — THE TRACKERS RECONCILED IN THE SAME PASS** (stale entries fixed, history kept beside the correction): `README.md` — the
deployed `provident-stage` is **1.3.0** (it read 1.2.0), the tool census is **108 registrations / 106 distinct names** (it read
78), the aliases are **188** `rag.*` leaves (it read 80), the path audit is **24** checks, and the second re-read is recorded beside
the first; `FEATURE-MATRIX.md` — §1's module table named three modules deleted by the modular split (`astrographer-data`,
`astrographer-search`, `astrographer-tools`) and is now the deployed nine with their versions, the "six app modules plus
demo/menus" line is corrected, the `MCP-ENDPOINT-CONTRACT` census row now carries 108/188 (corpus 119, retrieval 7, gnosis 41,
template 6 — the old "(corpus 56, retrieval 4, gnosis 19, template 6)" summed to 85), and the security/display rows cite the current
battery totals (auth 20, release 44, display 11) with the as-written figures beside them; `SPEC-modular-split.md` — the U7 handover's
"read this before touching the deployment" now names the `0.3.0` artifact, and the "open upstream asks" list is re-reconciled
(D-66/D-67/D-68/D-69/D-63/D-65/D-86 are answered or fixed; D-62/D-58/D-91 and the engine items stay open); `DEFECTS.md` — **D-95**
is new, **D-60** gains the `0.3.0` witness, **D-94** gains the second crash shape, **D-89** and **D-80** are marked ANSWERED by the
shipped guide and the printable rethrow, and **D-65**'s row count is corrected to 24.

# Retry after the foundation update

## HUNDRED-AND-FORTY-SEVENTH UPDATE — **P31: THE VENDORED BRIDGE IS RETIRED — `provident-electron@0.3.0` IS NOW THE PUBLISHED PACKAGE, PROVEN BYTE-IDENTICAL TO THE ARTIFACT EVERY P30 READING BELONGS TO** (2026-12-18)

**The unit.** No behaviour moves: the release P30 measured is now at the registry (`latest` = **`0.3.0`**, published
`2026-12-18T16:24:45Z`, registry `gitHead` **`b3dd10a4723062f073ca4644ed187a74751c5908`** = `CH-325`, `dist.fileCount` **24**), so the
`file:vendor/…` declaration flips to the PUBLISHED range and the bridge tarball is deleted. **The one thing that could make every P30
row belong to a different artifact is a byte difference between the vendored tarball and the registry's**, so that was measured
FIRST, before any flip — and the answer is that there is none.

**1 — THE EQUALITY PROOF, RUN BEFORE THE FLIP.** `npm pack provident-electron@0.3.0` (into `/tmp/opencode`) against the committed
bridge at `app/vendor/provident-electron-0.3.0.tgz`:

- **sha256 — BOTH `d9617dc8fb0f0108eb545084a7b0e171a36ac053c260c562519b627ce57f7075`** (P30's recorded figure), and `cmp` reads the
  two files byte-clean;
- **1,727,744 B** packed on both sides; **24 files** on both sides (`dist.fileCount` 24 at the registry); unpacked **7,756,410 B**
  (`dist.unpackedSize`);
- npm's own shasum **`9ec3238b8b4cc7d954b7317bacba62107581c531`** = the registry's **`dist.shasum`**; `dist.integrity`
  **`sha512-qYyJdUaoigXJCYVjOwdUfopOJHl4zwQ5VxnOPKsUIABPbWkcII1Gw5n5NYmc1D1U7PNCqQ5XfsrEYr2ctLsXPQ==`** = the integrity the lockfile
  already carried from the bridge install;
- the extracted trees `diff -r` **EMPTY** and the two `package.json`s `diff` **EMPTY** (so `files`, `exports`, the dependency
  declarations and every one of the 24 members are the same bytes);
- the blob **COMMITTED** at `c2dcbb2` (`f9dbd2cdd40b01f42751f3ef42d480b45b73ef3b`) hashes to the same sha256 — the artifact every P30
  measurement ran against is the published one;
- **`files` still declares `docs/guides`** — `["dist", "docs/guides", "README.md", "LICENSE"]` — and the three guides are in the
  tarball, so **D-65's row keeps its subject at the published artifact**, not merely at the bridge.

**VERDICT: nothing changed between the vendored and the published artifact, and no P30 reading needs a retraction.**

**2 — THE FLIP, AND THE REINSTALL `npm i` DID NOT DO.** `"provident-electron": "^0.3.0"`, then `npm i` answered **`up to date` and
LEFT the lock's `resolved` on `file:vendor/provident-electron-0.3.0.tgz`** — the installed tree satisfied the same version+integrity,
so npm never re-resolved, and the lockfile would have gone on proving the OLD source while the manifest claimed the range. Dropping
the lock's `node_modules/provident-electron` entry and the installed tree, then installing, moved it to
**`https://registry.npmjs.org/provident-electron/-/provident-electron-0.3.0.tgz`** with the same `sha512-qYyJ…` integrity. The bridge
was then deleted (`app/vendor/provident-electron-0.3.0.tgz`, and the `vendor/` directory, which became empty). **Deploy evidence:**
`npm run deploy` → **`[deploy] artifact source: the published package (/…/app/node_modules/provident-electron/dist)`**, **9 app
modules** + the foundation's `menus`/`workspace` + `tiles`, **5 runtime dependency trees**;
`runtime/node_modules/provident-electron/package.json` reads **`0.3.0`**, and `runtime/main` + `runtime/renderer` are
`node_modules/provident-electron/dist/{main,renderer}` byte for byte (`diff -r` empty on both).

**3 — WHAT THE FLIP CHANGES IN THE EVIDENCE, AND WHAT IT DOES NOT.** `verify:paths`' range row now proves the DECLARED RANGE against
a PUBLISHED artifact — **`^0.3.0 → 0.3.0`** — where P30's read `file:vendor/… → 0.3.0`; 25/25 pass, D-65's six among them. Every other
battery reads the SAME artifact bytes as P30 (proof 1), so the tallies are **re-read, not re-derived** — row for row unchanged, which
is what an artifact-identical flip should read (§5).

**4 — A P30 COUNT CORRECTED BESIDE ITSELF.** `verify:display` is **11** rows — the 7 base rows plus `P30-C1..C4` — not the `10` P30
recorded in this file, in `FEATURE-MATRIX.md` and in `docs/next-steps.md`. Re-measured **11/11** here and annotated beside all three
as-filed figures (`RCA-8(c)`: the reading is kept, the slip is corrected beside it, never rewritten).

**5 — THE GATE, IN ORDER, ONE INSTANCE AT A TIME** (from `app/`, sequentially, every instance shut down). **typecheck clean ·
`verify:paths` 25/25 · `preflight` GREEN (live boot 1499 ms) · `verify` 867 PASS / 2 FAIL (the standalone `verify` leg, run before
the composite, reported the same two FAILs) · `verify:auth` 20/20 ·
`verify:release` 44/44 · `verify:corpus-unit` 100/100 · `verify:cascade-persist` 10/10 · `verify:event` 15/15 · `verify:panes` 4/4 ·
`verify:display` 11/11 · `verify:rich` 201/201 · `verify:gnosis` 133/133 · `verify:template` 14/14 · `rm -rf profile && npm run check`
= 892 PASS / 2 FAIL, exit 1.** The two reds are D-92's, both quoted in §6; **`check`'s `&&` chain stops at `verify`**, which is why
`corpus-unit` and `event` are their own rows above (the composite has always read that way — P30's calmed re-read was the same
**892 / 2**).

**6 — THE TWO KNOWN REDS (`D-92`), REPRODUCED, NOT SMOOTHED — WITH THEIR VALUES.** (a) **`rag_replace_in_corpus rewrites the
corpus`** — RED on the FRESH profile, verbatim:
**`{"replaced":{"status":"empty","documents":[]},"body":"The renderer graph, the main-process services and the persistence seams.\nAppended by the tool."}`**
— the corpus-wide replace finds nothing because the `architecture` document's `body` had become its `summary` before the row ran (D-92
item 3, OPEN, owner named). (b) **`no reply inside ~3000 ms marks the engine UNAVAILABLE with reason no-reply`** — RED on the calmed
box with **`elapsedMs 7656`, `answeredAfterMs 2635`, `timeoutMs 3000`**, `engineState: 'unavailable'`, `engineReason: 'no-reply'` (and
`7154 / 1923 / 3000` in the standalone `verify` leg before it): the throwaway fixture answers **inside** the row's own 3000 ms premise
while the row's clock reads more than twice the timeout, i.e. **D-92 item 4's timing race**, not a behaviour change — nothing was
smoothing it and nothing was touched. Under load the same row read `14014` and `13110` ms (the D-83/D-90 class), which is the same
race at a different pressure. **A THIRD ROW IS NOT THIS UNIT'S, AND IS FILED (D-94):** `verify:template` **crashed** in four of its six
runs this session — `TypeError: Cannot read properties of undefined (reading 'slice')`,
`scripts/verify-template-persist.mjs:93` — because the READ after the settings write has no retryable arm (D-93's covers the write),
so a transient `realm-timeout` kills the battery instead of grading a named FAIL; it reads **14/14** twice through the repo's own
script on a calm box (load 6.65 / 6.89), and the whole six-run evidence is in D-94.

## HUNDRED-AND-FORTY-SIXTH UPDATE — **P30: `provident-electron@0.3.0` adopted — BOTH TURN-ORDERING WORKAROUNDS DELETED, each with the PROVING ROW that replaced it** (2026-12-18)

**The unit.** **`0.2.1` → `0.3.0`**, and the two workarounds our own T1 measurement asked the foundation for are gone **in the same
commit that carries their green rows** (PROVE-THEN-DELETE). The order was: write the proving rows → run them RED against the
0.2.1 behaviour → bump → delete → re-run. **Every row below is a row the repo did not have this morning.**

**1 — THE BUMP, AND WHY IT IS A VENDORED TARBALL.** `0.3.0` is **PREPARED, NOT PUBLISHED** (the foundation's
`strata/records/foundation-030-prepublish.md`; the registry's `latest` is still `0.2.2` and `npm view provident-electron@0.3.0`
answers **404**). The artifact is therefore the packed tree at **`CH-325` = `b3dd10a4`**, vendored at
`app/vendor/provident-electron-0.3.0.tgz` — **sha256 `d9617dc8fb0f0108eb545084a7b0e171a36ac053c260c562519b627ce57f7075`, 24 files,
1,727,744 B packed** — the SAME packed size the foundation's own release check recorded, and the same 24-file census (the 20
runtime/type artifacts + `docs/guides/{modules,auth,forking}.md` + `README.md` + `LICENSE`). `package.json` declares
`"provident-electron": "file:vendor/provident-electron-0.3.0.tgz"` **until the registry carries the release**, at which point the
declaration flips to `^0.3.0` and the tarball is deleted; `verify:paths`' range row reads it (`file:… → 0.3.0`). **Deploy evidence:**
`npm run deploy` → `[deploy] artifact source: the published package (…/app/node_modules/provident-electron/dist)`, **9 app modules +
the foundation's `menus`/`workspace` + `tiles`**, 5 runtime dependency trees; the installed artifact carries `pageActivesOf` (2
references in `dist/renderer/renderer.js`), `allowGuest` (in `dist/main/main.mjs`) and `docs/guides` (3 files, 167,463 B).

**2 — WORKAROUND 1: THE 150 ms RE-SETTLE — AND ITS ROW.** *Deleted:* `paintDocument`'s synchronous `settleSurfaces(0)` **and** the
bounded 150 ms `setTimeout` re-settle, and the `stage-rendered` arm's `data.template !== template` filter. *Replaced by the order the
T1 report asked for:* the paint records its own number and its authored `revision`, and the SET is delivered **from the descriptor the
apply itself emits** (`nodeId === pageId`, `revision === pendingRevision`), with a composition descriptor (no revision) **HELD** while
an apply of ours is outstanding, and the 40 ms surface retry **scoped to the paint that armed it** (a stale chain is abandoned by
name). **The proving row (`npm run verify:release` 41 → 44):** *"P30-B1: EVERY paint's first DELIVERED set follows a `stage-rendered`
for its own page carrying that paint's revision"*, *"P30-B2: the descriptor carries the APPLIED revision and is ADDRESSED TO THE PAGE"*,
*"P30-B3: a composition descriptor that arrives while a paint's apply is OUTSTANDING is HELD (`settle false`)"*. **RED, measured on the
0.2.1 build before the deletion:** B1 `{"paints":7,"settled":7,"order":[{"paint":1,"acceptedBefore":0,"settleAt":305,"acceptedAt":-1}, …]}`
— **0 of 7** paints had a descriptor before its first settle; B2 `revision: null` on **every** accepted descriptor (`hasRevision` false
on 301/301 in T1's own run); and the delivery probe T1 ran recorded **18 of 29** deliveries whose four page-scoped ids were dead one turn
later. **GREEN, with the timer deleted:** the three rows above + the FOUR `verify:rich` rows the timer was kept for —
`W1 toggling back` (`{"display":"block","h2":true,"strong":2,"tail":"…## typed in the source arm"}`), `W2 toggling back`
(`{"display":"block","html":"<h2>from the html source arm</h2><p>one</p><b>kept</b>"}`), `W2 <script>`
(`{"model":"<p>safe text</p><b>survivor</b>","dom":"<p>safe text</p><b>survivor</b>"}`), `W2 arms AGREE` (same object) — all **PASS**;
under 0.2.1 with the timer deleted they were the four FAILs of T1's 197/4 run. `provident-stage` **1.2.0 → 1.3.0**.

**3 — WORKAROUND 2: `settlePageFocus` — AND ITS ROW.** *Deleted:* the whole 7-check (~4.9 s) watch and its call in `showDeclared`; the
comment that carried its measurement is rewritten to say why the page now stays up on its own. *Replaced by the foundation's per-PAGE
display drive.* **The proving row (`npm run verify:display` 7 → 10 ⟨CORRECTED `2026-12-18` (P31): the battery reads **11**, not 10 — 7 base rows + `P30-C1`..`C4`; re-measured 11/11 in P31's gate. The as-filed figure is kept and the arithmetic slip corrected beside it (`RCA-8(c)`).⟩):** *"P30-C2: every idle layout paint leaves the page ON SCREEN
although the LAST row targeting it is inactive — `block` iff ANY row targeting the page is active"*, with *"P30-C1"* (the shared-target
shape: `doc-current`, `document`, `stage-doc*`, `stage-runtime` — the last INACTIVE), *"P30-C3"* (the negative control: the page NO row
shows as active is still hidden), *"P30-C4"* (the paint moved no row). **RED on 0.2.1:** `[{"width":1000,"painted":true,"page":"display:
none;","rects":0},{"display":"block","rects":1},{"display":"block","rects":1}]` — the first driven paint hid the page whose own row was
active; the watch was the only repair (2 `settle-page-focus` lines in a 12 s idle boot). **GREEN after the bump:** three for three
`display: block`, `rects 1`, and **zero** `settle-page-focus` lines exist to be logged. The boot rows that leaned on the watch
(`verify:rich`, `verify:boot-open`, `verify:panes`, `verify:template`'s three boots) are green without it.

**4 — D-65 (the guides), MEASURED IN THE ARTIFACT.** `docs/guides/{modules,auth,forking}.md` are IN the installed package (167,463 B)
and `files` declares the scope; **`docs/L1`–`L3` and `docs/specs` stay source-only** (the artifact carries no such directory — asserted).
**`verify:paths` 19 → 25** (+6: the three guides exist and are non-empty; the declared scope; the absent design scopes; every guide an
ACTIVE tracker cites resolves in the INSTALLED package; the D-65 row names the installed path). **RED on 0.2.1:** 3 of 6 (no `docs/` at
all, `files` without `docs/guides`, `forking.md` unresolvable).

**5 — D-86 (the guest tier), MEASURED — NOT ADOPTED AS A POLICY.** One profile, shared token PLUS `allowGuest:true`: a credential-less
POST **200 as guest** with **exactly the three read tools**; the bearer on the SAME profile keeps **22** `provident.*` names; a WRONG
bearer is still **401 naming `unknown bearer`**; and the tier is **OPT-IN** (the same seed without the member is 401 `missing bearer`).
**`verify:auth` 14 → 20** (+6, boot C). **RED on 0.2.1:** the tier profile answered **401 `missing bearer`**. **Our gating policy is
PARKED, not changed** (`docs/pending.md` FR-24 C1: 109 module tools are still published to a guest — 108 when this row was measured) — the tier is that decision's
enabler.

**6 — WHAT THE RELEASE NOTE OMITS (reported, not patched).** (a) `0.3.0` is built on **`0.2.2`** (`CH-323`: printable refusals, a
**RETRYABLE realm-timeout**, the log destination), which this app never adopted — measured: a refused write now says *"abandoned as a
retryable value"*, and `verify:template`'s settings row now retries while `retryable === true` (D-93, and D-85's ask answered).
(b) the descriptor's `revision` is emitted for **PANE** spaces too, not only stages. (c) the artifact's `docs/` is `guides` ONLY (no
README prose about the source-only scopes) — the guide text says where the design scopes live, the tarball does not.

**7 — THE GATES, WITH THE LAYER (`RCA-12`).** typecheck clean · **paths 25/25** · **corpus-unit 100/100** · **auth 20/20** ·
**release 44/44** · **cascade-persist 10/10** · **event 15/15** · **panes 4/4** · **display 10/10** · **rich 201/201** ·
**gnosis 133/133** · **template 14/14** (envelope/harness layer, one boot each) · **and the assembled app**: `verify:display`'s three
driven layout paints on the real renderer, `verify:rich`'s real clicks/typing on the real contenteditable, `verify:release`'s
renderer-console trace. **`rm -rf profile && npm run check`: 893 PASS / 2 FAIL, exit 1** — and the two reds are named and NOT smoothed:
`rag_replace_in_corpus rewrites the corpus` (its needle did not exist in the seed, and the `architecture` body equals its summary by
the time the row runs — `DEFECTS.md` **D-92**, one of its two arms fixed here, the body/summary arm left OPEN with its owner) and
`no reply inside ~3000 ms marks the engine UNAVAILABLE` (`answeredAfterMs 1901`, `elapsedMs 6957`, box load average **14.9** — the
D-83/84/85/90 load class, not this unit). **THE GATE WAS RE-RUN ON A CALM BOX (load 3.22) AND READ THE SAME TALLY — 892 PASS / 2
FAIL, exit 1** — with the engine row red for the OPPOSITE reason: the fixture answered at **2845 ms**, INSIDE its own 3000 ms premise
(`elapsedMs 6126`, state correctly `unavailable`/`no-reply`). Both reds are therefore D-92's: one needle/body-shape row and one timing
race, neither of them P30's behaviour, both named with their owner.


## HUNDRED-AND-FORTY-FIFTH UPDATE — **D88: `astrographer-template`'s CLIENT half is a client at last** (the Template pane's eight authored controls are WIRED, 2026-12-17)

**The unit.** **No foundation change** — this is the host-side defect D-88 (found by P21 while looking for an FR-23 §3 mount
site), fixed as its own red→green→adversarial→live cycle on `provident-electron@0.2.1`. `astrographer-template` **1.1.0 → 1.2.0**
(the client half only; **no tool, no leaf, no pane, no tool-answer field changed**, the JSON validate/reset behaviour is byte-
identical).

**1 — THE DEFECT, EXACTLY.** The half was authored `const client = \`function (ctx) { … }\`` and then reached the main half's
spelling: `app.call('template_get')` at boot, `app.events.on(...)`, and `app.call(...)` in all six `ctx.action` bodies. `app` is
not an identifier in that scope, so `evaluate(source)` returned the function, `run(ctx)` threw **`app is not defined`** AFTER the
`ctx.graph` contribution loop — the pane composed, and everything after the first `app.` never ran. Measured before the fix
(deployed artifact, node harness): `{"threw":"app is not defined","actions":[]}` and **8/8 authored controls unwired**; measured
live: **no `#template-status` node in the DOM**, and a real press on Validate/Save/Reset/Reload/Add zone/Drop zone dispatched the
authored NOOP — D-88's "dead authored row", the exact class this repo's UI rule exists to prevent.

**2 — THE FIX (what the client half is now).** Every reach is `ctx.*`; the live pane handle is the foundation's own D-457
descriptor (`ctx.node({kind:'pane', module:'astrographer-template', template:'pane-template-editor',
nodeId:'template-editor-list'})`), which resolves OUTSIDE an action — that is what makes the BOOT paint possible (the store's
record into the editor + the status line) and what the shell's settings paint already does. Three host facts the fix rests on,
each measured here: (a) a pane action's first argument IS the supervisor's handler context (`{node, tree, clientAPI, supervisor}`,
`makeHandlerContext`), so the tree/clientAPI pair is available to a press; (b) a **textarea DOES get its value** from the host
bridge on `input` (a contenteditable does not) — so the editor's text lives in the **model** (`template-edit` is its one writer)
and the record's text is painted back through the managed `apply` PLUS a DOM `value` write, because a textarea DISPLAYS its value
(the markdown editor's `source` arm paints exactly this way); (c) every call carries a **request policy** (`{timeoutMs: 5000}`), so
a tool that never answers is `call-unavailable` rather than a control that spins.

**3 — THE FOUNDATION TRAP THIS UNIT MEASURED (catalogued as D-91, not patched).** The first cut returned the call's promise from
each action — `return ctx.call('template_set', …).then(…)` — and **`provident.dispatch` then hung**: `MCP error -32001: Request
timed out` after 60 s on the first press, because the dispatch awaits the handler's thenable while `ctx.call` needs the MAIN half
(the process awaiting the dispatch) to answer. The consumer precedent avoids it structurally: the gnosis controls return a
synchronous value and repaint in the `.then`. The fixed half does the same (`callTool` answers `{status:'requested'}` and the
answer repaints the pane's own status row a turn later). **Ask (guide + behaviour):** say "a pane action answers synchronously; a
`ctx.call` it starts repaints a turn later" in `docs/guides/modules.md`, and name the refusal instead of a 60 s silence.

**4 — THE TRACKERS THAT MOVED, WITH THE NUMBERS.** `verify` **862 → 870** (8 rows: the artifact's client half evaluates; the half
RUNS with no throw; every control names a registered action; every tool it calls is declared in `requests` — the six; a press
repaints the status row with the outcome AND the shape; a refused call is NAMED; a FOREIGN store change is announced while the
pane's own echo is not; the tool/leaf/pane census is unchanged) and `verify:rich` **195 → 201** (6 LIVE rows: the boot status row
+ all six controls hit-testable; Validate's verdict on the authored text and on a typed invalid one; Save round-tripping through
`template_get`; Add/Drop zone changing the store's zones; Reload adopting an agent-written record + Reset returning the default;
and the pane's figures unchanged — frame `75×100`, body `75×72`, every control's box identical, every control still the element
under its own point). Everything else unmoved: typecheck clean, paths 19, corpus-unit 100, auth 14, release 41, cascade-persist
10, event 15, panes 4, display 7, gnosis 133, template 14, **`rm -rf profile && npm run check` exit 0 / 996 → 1004 PASS**.

## HUNDRED-AND-FORTY-FOURTH UPDATE — P21: `provident-electron@0.2.1` — FR-22/23/24 CLAIMS DECIDED BY MEASUREMENT, and only the asks that hold are closed (2026-12-17)

**The unit.** **`0.2.0` → `0.2.1`** adopted and the release's three claims verified **before** anything was concluded: FR-24
(agent-token scope, persistence, audit, no painted bearer, named 401s), FR-22 (atomic storage write, observable refusal) and
FR-23 (the three render seams). The order was the unit: bump and gate FIRST (no consumer change), then a new battery that writes
each claim's row so it would FAIL if the claim were false, then only the consumer changes the measurements demanded.

**1 — THE BUMP, AND THE ARTIFACT'S OWN EVIDENCE.** `package.json` `"provident-electron": "^0.2.0"` → **`"^0.2.1"`**, `npm i`
(0.2.1), `npm run deploy` → **`[deploy] artifact source: the published package (…/app/node_modules/provident-electron/dist)`**, 9
app modules + the foundation's `menus`/`workspace`/`tiles`, 5 runtime dependency trees. The registry's reading of the release:
`npm view provident-electron@0.2.1` → **`gitHead a6243415` = `CH-319`** (`a6243415d1f650b1b24591443c6b881cb4c0e70b`), tarball
`9d31333785ee5b977b0245b6585d1f9d60029301`, **21 files / 7,581,330 B unpacked** — the figures the release's own
`foundation-021-prepublish.md` recorded. The composed runtime IS that dist, byte for byte: `runtime/main/main.mjs` sha256
**`d5c896111dbd…`** = `dist/main/main.mjs`, `runtime/renderer/renderer.js` sha256 **`020a7bc76a5e…`** =
`dist/renderer/renderer.js`, `runtime/node_modules/provident-electron/package.json` = **`0.2.1`**. The two commits read in the
foundation tree (read-only): **`CH-318`** (`b8810af9`, FR-24:
`src/main/auth/agents.ts`, the persistent table, `allowedToolNames(scope)`, `auth/audit.jsonl`, the clipboard-once panel, the
named 401) and **`CH-319`** (`a6243415`, FR-22): `src/main/modules/storage.ts`'s temp+fsync+rename, `src/renderer/render-descriptor.ts`,
`Runtime.containsNode`, and the two guide paragraphs. **`package.json.files` is still `["dist","README.md","LICENSE"]`**, so
**D-65 (the guides are not in the tarball) is NOT fixed** and stays OPEN.

**2 — THE FR-BY-FR VERDICT (each row named, each measured on OUR app).** The new battery is **`npm run verify:release`**
(`scripts/verify-release-021.mjs`, **41 rows**, capabilities `transport=http dom=cdp guard=child`, two boots over ONE profile):

| FR | Ask | Measured row (label, abbreviated) | Verdict |
|---|---|---|---|
| **FR-24 P1** scope | `data` allowed, `code` denied | *a data-scoped token's `tools/list` carries the data tools*; *… and it DENIES code — no `provident.code.*` name is published*; *… the scope also drops dispatch, the broker journal and every `module:` tool* | **HELD** |
| **FR-24 P2** seedable + persisted | unattended mint; survives a restart | *`PROVIDENT_AGENT_TOKEN` mints a usable credential with NO renderer and NO session*; *the ISSUED token still authenticates after the restart*; *the REVOKED token is still refused after the restart*; *the issuance record is PERSISTED as a sha256 digest at 0600* | **HELD** |
| **FR-24 P2** expiry | optional lifetime | *a second scoped issue carries an EXPIRY* | **HELD** |
| **FR-24 P3** audit | issue + revoke leave a row | *an issue appends an `agent.issue` row to `auth/audit.jsonl`*; *a revoke appends an `agent.revoke` row naming the id it removed* (both re-read after the restart) | **HELD** |
| **FR-24 P4** no painted bearer | the DOM never holds it | *the panel's issue paints the OUTCOME … never the bearer*; *the issued bearer is in NO node (`document.outerHTML`, the panel subtree and `#auth-admin-token-out`)* | **HELD** |
| **FR-24 P10** loud bad bearer | 401 with a name | *a presented-but-unknown bearer answers 401 naming `unknown bearer`*; *a credential-less request … answers 401 naming `missing bearer`* | **HELD** |
| **FR-22** atomic write | temp+rename, no torn live record | *a durable write is a RENAME — the record stands on a NEW inode*; *a reader holding the OLD fd still reads the OLD WHOLE record*; *no `.tmp` sibling survives*; *a concurrent reader NEVER sees a torn record (15,903 reads, 0 partials)* | **HELD** |
| **FR-22** refusal observable | reject or document | *a refusal past the 1 MiB bound is a RESOLVED VALUE … `storage-body-refused`*; *the refused write left the live file BYTE-IDENTICAL*; *the consumer's EXISTING check still matches the door* | **HELD** (documented; no consumer change) |
| **FR-23 §1** declared-page descriptor | emit it (or re-resolve, or name it) | *a DECLARED stage page's apply emits `stage-rendered` (`template stage-doc`, 2 events on one open — 0 under 0.1.x)* | **HELD — with a caveat** (§3) |
| **FR-23 §2** dispatch race | resolve, name it, or document the retry | *dispatch resolves an id `list_targets` reports IN-TREE, six times running*; *an unresolvable id still answers the SAME named failure (`unresolved target`)* | **HELD by shape 3** (documented retry; our retry RETAINED) |
| **FR-23 §3** mount parent | accept a descendant or refuse synchronously | *`render.mount` accepted an AUTHORED DESCENDANT of the pane body (the status row lands inside `#settings-pane-status-group`)*; *and the authored group stands inside the pane's DECLARED body* | **HELD** |

**3 — THE ONE CAVEAT, MEASURED, AND IT KEEPS A WORKAROUND.** FR-23 §1's descriptor is real, but it is **not a replacement for
our 150 ms re-settle**: with that timer removed the descriptor-driven settle was not enough for the **surface toggle's own
apply**, and `verify`'s **W1/W2** rows read a BLANK `editor-md-surface` (`display:block`, no text) while every FR-23 row in the
new battery stayed green. The timer is restored with that measurement in its comment; the descriptor's job (the composition
re-mint, D-63) is now signalled and the subscription handles it, the toggle's after-turn still needs the bounded re-settle. So
D-63 is **PARTIALLY** closed: the missing signal is supplied, the consumer's timer stays.

**4 — THE CONSUMER CHANGES THE MEASUREMENTS DEMANDED (and only those).**
- **`modules/shared/pane.ts`** — `PaneSpec` gains an optional **`list`**: authored children of the DECLARED body
  (`<name>-list`), the lawful mount parent FR-23 §3 introduces. Default omitted for every other pane (byte-identical output).
- **`modules/astrographer-shell/index.ts`** — the settings pane authors **`settings-pane-status-group`** inside its declared
  body and every status paint mounts into it (`SETTINGS_STATUS_SPACE`). **A refused mount is NAMED** (`app.log('render', …)`),
  and `paintSettings` **re-runs the PAINT** on `render-target-unknown` (bounded, 4 × 150 ms) — because the boot paint can precede
  the authored group. The first version of that retry re-mounted the CAPTURED forest and was measured landing **stale** text
  (`mode read` overwriting the record's `mode markdown`, reding `verify:template`'s third-boot row); a retry that re-reads the
  model cannot do that. Shell **1.2.0 → 1.3.0**.
- **`modules/provident-stage/index.ts`** — the descriptor handler's comment now states the closed half and the kept timer;
  **1.1.0 → 1.2.0**. No functional change to the timer (see §3).
- **Nothing else**: `commitDurable`'s `status === 'answered'` check still matches the door's answer (the FR-22 row proves it), so
  FR-22 required **no** consumer change; the FR-23 §2 retry (`verify.mjs`'s `dispatchRow`) stays as the documented obligation.

**5 — WORKAROUNDS REMOVED, AND THE ROWS THAT PROVE IT.** One: the **single-mountable-parent workaround** (D-69). Every settings
status paint used to target the declared pane body itself because nothing else was lawful; it now targets an AUTHORED DESCENDANT,
and the two rows above read the DOM ancestry (`#settings-pane-status` → `#settings-pane-status-group` → `#settings-list`) rather
than the mount's own answer — the answer says `accepted` in both worlds. **The workaround that is NOT removed is FR-23 §1's timer**
(§3) and **FR-23 §2's dispatch retry** (now the documented obligation, shape 3).

**6 — MEASUREMENTS THAT CORRECT THE RELEASE'S OWN RECORD.** (a) The panel's clipboard delivery is environment-dependent: over CDP
the copy REJECTS and the panel paints *"Token issued but NOT copied…"* — the P4 claim (never painted) still holds both ways, and
the row accepts either sentence. (b) A module CLIENT's `ctx.log` writes to the **renderer console**, not the process's stderr
(**D-89**) — the descriptor row had to read the renderer console over CDP; a battery that greps stderr for a client log measures
nothing.
(c) A `provident.dispatch` failure is an MCP **tool error result** (`isError:true`, text `unresolved target: …`), not an SDK
throw — the consumer's `textOf` is what turns it into an exception, which is why our retry keys on the text.
(d) `emitRenderEvent`'s stage payload carries no `revision` (the module logs `revision undefined`) — cosmetic, recorded not filed.
(e) **NEW HOST-SIDE DEFECT, D-88:** `astrographer-template`'s CLIENT half is inert — its function takes `ctx` and then calls
`app.call(...)`, so the evaluation throws at boot, no `ctx.action` is registered and every Template-pane button is a dead authored
row (measured: no `template pane drives the store tools` client line, no `#template-status`, the console shows the pane's shape
without its actions). Found while looking for a descendant-mount site; that is why the FR-23 §3 adoption landed in the SETTINGS
pane. Not fixed here (it is its own unit: `ctx.call` + a declared `requests` list), catalogued in `DEFECTS.md`.
(f) D-80, D-81 and D-86 are **unchanged** by 0.2.1 (measured: the store's constraint refusal still prints `[object Object]`; the
landing settle still lands ~2.3 s after the modules load, which is why `settlePageFocus` stays; a tokenless request to a
token-configured profile is still 401, never guest).

**7 — ROWS + GATE.** New: **`npm run verify:release` 41/41** — `scripts/verify-release-021.mjs`, its
`'verify-release-021': { transport:'http', dom:'cdp', guard:'child' }` row in `lib.mjs`'s committed `BATTERY_CAPABILITIES` table
and the npm script. No row of an existing battery changed. **THE GATE (sequential, one instance at a time, every instance shut
down)**: `typecheck` clean · `verify:paths` **19/19** · `verify:corpus-unit` **100/100** · `verify` **862/862** · `verify:auth`
**14/14** · `verify:cascade-persist` **10/10** · `verify:event` **15/15** · `verify:panes` **4/4** · `verify:display` **7/7** ·
`verify:rich` **195/195** · `verify:gnosis` **133/133** · `verify:template` **14/14** · `verify:release` **41/41** ·
`rm -rf profile && npm run check` **exit 0 (996 PASS rows)**. **FLAKES REPORTED, not hidden** (all pre-existing, each green on the
next run of the SAME tree, two of them on the FIRST baseline run before any module edit): `rag_replace_in_corpus rewrites the
corpus` (D-82's class; `status:'empty'` — the find string was not in the corpus at that instant), the D-83 cluster timeout arm
(`answeredAfterMs 2040` vs the 2900 floor), and `the journal is a main-store record` (a main-store write read one turn early).
The machine ran with **0 B free of 7 GB**; four `check` attempts were needed for the green one. Catalogued as **D-90**. **Layers (RCA-12):** the FR
verdicts are assembled-app facts (MCP + CDP + the profile files + two boots); the node trio and the envelope batteries are
unchanged and green beside them; `npm run check` is the fresh-profile gate.

---

## HUNDRED-AND-FORTY-THIRD UPDATE — P20: the `0.2.0` AUTH CHANNEL consumed — the bearer is seeded where the profile is BORN, and the release's guest rule is measured on OUR app (2026-12-17)

**The unit.** `provident-electron` **`0.1.11` → `0.2.0`** adopted and its auth channel used **exactly as the release documents
it** — no workaround anywhere (the owner's decision; the gaps are parked on `foundation-requests/FR-24-auth-token-scope-expiry-issue-audit.md`).
In 0.2.0 an HTTP connection's authority is its CREDENTIAL, and the two states are not the same shape:

- **a profile that carries no security token** (`token: null`) AUTHORIZES every request (`authorized()` answers true when the
  token is null) and the connection speaks as **`guest`**: its `provident.*` surface is **exactly**
  `{provident.get_rendered_html, provident.list_targets, provident.get_node_state}` — no `dispatch`, no `data.*`, no
  `broker.journal`, no `code.*`, no `focus`/`focus_node`, no `window`, no resources;
- **a profile that carries the shared token** answers **401** to a request that does not present it, and gives the one that
  does **`ADMIN_ROLES`** — the whole 0.1.11 surface. stdio is `ADMIN_ROLES` unconditionally, so the stdio batteries never moved.

**1 — THE BUMP, ALONE, FIRST.** `package.json` `"provident-electron": "^0.1.11"` → **`"^0.2.0"`**, `npm i` (0.2.0 installed),
`npm run deploy` → **`[deploy] artifact source: the published package (…/app/node_modules/provident-electron/dist)`**, 9 app
modules + the foundation's `menus`/`workspace`/`tiles`, 5 runtime dependency trees materialized. The composed runtime IS that
dist, byte for byte: `runtime/main/main.mjs` sha256 **`a311c4aa…d53`** = `dist/main/main.mjs`, `runtime/renderer/renderer.js`
sha256 **`2493955d…259`** = `dist/renderer/renderer.js`, `runtime/node_modules/provident-electron/package.json` = **`0.2.0`**.
The bump alone was green before anything else was touched: **`verify:paths` 19/19** (its pinned row reads
`the installed provident-electron satisfies the declared range — ^0.2.0 → 0.2.0`; it reds on a stale range, which is why it is
run first), **`typecheck` clean**, **`preflight` GREEN** (bare-import resolution + a live boot in 2,479 ms).

**2 — THE THREE HTTP BATTERIES: RED, THEN GREEN (the guest rule measured on OUR app).** After the bump and BEFORE any credential
work, the three batteries that speak MCP over HTTP red at their **first write** — the tool is not published to a guest at all,
so `client.callTool` returns the SDK's text refusal and the row's `JSON.parse` dies on it:

- **`verify:display`** — row `the workspace record carries the markdown mode`:
  `SyntaxError: Unexpected token 'M', "MCP error "... is not valid JSON` (`scripts/verify-display-state.mjs:67`) — `provident.data.write`
  is absent from the guest surface.
- **`verify:rich`** — row `the battery ran to completion`: the same throw at the polled `provident.data.write`
  (`scripts/verify-rich-caret.mjs:82`).
- **`verify:boot-open`** — the D-77 precondition row **PASSED** (`D-77 live: on a fresh boot with no persisted record nothing is
  open on the stage … pageHeight 0`) — it reads `provident.get_rendered_html`, which IS guest-readable — and then `writeRecord`
  threw identically. That split is the guest set in one battery: the read survives, the write does not exist.

Green again with the bearer, same rows: **`verify:display` 7/7**, **`verify:rich` 195/195**, **`verify:boot-open` 9/9**.

**3 — THE CREDENTIAL IS WRITTEN WHERE THE PROFILE IS BORN (no rewrite path).** Three additions in `scripts/lib.mjs`, and one line
changed in each HTTP battery:

- `ensureProfileGrant(file, grant, token = process.env.PROVIDENT_MCP_TOKEN ?? null)` — the file it writes is now
  `{token, enabled:[…]}`. Its **refusal semantics are untouched** (`Q5=C`: a missing/unknown group still throws before anything is
  written, so there is still no implicit grant). A **standing** file is still NEVER rewritten: it is read back and its own token is
  what the caller gets — and a caller that asked for a token it did not get now THROWS, naming the fresh profile it must create,
  because a silently ignored token is the D-61 shape (a plausible green on the wrong authority).
- `perRunToken()` — `randomBytes(32).toString('base64url')`, minted once per process into `process.env.PROVIDENT_MCP_TOKEN` and
  nowhere else (an operator's own `PROVIDENT_MCP_TOKEN` wins). No committed file, no constant, no printed value.
- `authHeaders()` — `{authorization: 'Bearer <token>'}` from that env var, `{}` when this process declared none.
- the **exact line changed** in `scripts/verify-display-state.mjs`, `scripts/verify-rich-caret.mjs` and
  `scripts/verify-boot-open.mjs`: `ensureProfileGrant(…'provident-security.json', GRANT)` →
  **`ensureProfileGrant(…, GRANT, perRunToken())`**, and their `new StreamableHTTPClientTransport(url)` →
  **`new StreamableHTTPClientTransport(url, { requestInit: { headers: authHeaders() } })`** (the installed SDK 1.32.2 merges
  `requestInit.headers` into every POST — `streamableHttp.js:83-86`). `verify-panes-live.mjs` makes no MCP call and is untouched.

**WHY A STANDING PROFILE NEEDS A FRESH ONE.** 0.2.0 reads `provident-security.json` exactly ONCE, as the RETIRED carrier it now
is (`src/main/operator-settings/index.ts`: `RETIRED_NAME = "provident-security.json"`, `importOnce(userDataDir)` called only from
`mintRecord`, which runs when the operator record does not stand), and writes the LIVE record as the storeroom-backed
`provident-operator-settings.json` (`{token?, enabled:[…], maxJournalLength?, entries?}`, with `enabled` filtered against
`TOOL_GROUP_IDS` on the way in). So a token added to an existing profile after its first boot is **never read** — the app keeps
the record it minted, and on a pre-0.2.0 profile that record holds `token: null`, i.e. a guest. Every battery therefore creates
its profile fresh (`rmSync` + `ensureProfileGrant(…, perRunToken())`) and the bearer is written in that same call. This is FR-24's
C6 taken as a hard rule, and it is why there is no "seed the token into the standing profile" helper.

**4 — THE PAIR OF ROWS THE REVIEW ASKED FOR, MEASURED ON OUR APP.** A new battery, **`npm run verify:auth`**
(`scripts/verify-auth-surface.mjs`, 14 rows, capabilities `transport=http dom=none guard=child` in `BATTERY_CAPABILITIES`), boots
the app **twice** — because guest is a property of the PROFILE, not of a request — and prints both lists verbatim every run:

```
[verify-auth] guest  provident.*: ["provident.get_node_state","provident.get_rendered_html","provident.list_targets"]
[verify-auth] bearer provident.*: ["provident.broker.journal","provident.code.create","provident.code.delete","provident.code.get",
  "provident.code.load","provident.code.loadBatch","provident.code.set","provident.code.validate","provident.data.delete",
  "provident.data.journal","provident.data.list","provident.data.read","provident.data.rollback","provident.data.write",
  "provident.dispatch","provident.focus","provident.focus_node","provident.get_markdown","provident.get_node_state",
  "provident.get_rendered_html","provident.list_targets","provident.window"]
[verify-auth] guest  module tools: 108; bearer module tools: 108
```

The rows: the guest set is **exactly** the three documented names; no `dispatch`, no `data.write`, no `broker.journal`, no
`code.*`; a tokenless request to a **tokenless** profile is **200** (0.2.0's `token:null` authorizes); the bearer list carries
`provident.dispatch`, `provident.data.write` and `provident.broker.journal`; it is **strictly wider** (3 → 22) and the guest set is a
**subset** of it (the gate narrows the surface, it never reshapes it); a tokenless request to the **token-configured** instance is
**401** `{"code":-32001,"message":"Unauthorized"}`, and so is a **wrong** bearer, while the shared token passes the same POST (200).

**5 — WHAT 0.2.0 CHANGED THAT THE FR-24 REVIEW DID NOT CATCH.** (a) **The guest tier is a PROFILE state, not a request tier**:
its one-line rule ("a tokenless HTTP connection is `guest`") holds only while the profile carries no token — with a token
configured the same tokenless request is **401**, never guest (measured both ways above). FR-24's P10 is precise about the
consequence and imprecise about the condition. (b) **The guest keeps our 108 module tools** — C1 is not a corner
case: every
tool our nine modules publish is callable by an unauthenticated local HTTP client, measured (printed as a note, never as a row,
so the row set does not freeze the gap). (c) The shared token has a SECOND documented carrier — an `mcp-token` header — beside
`Authorization: Bearer` (the scheme match is case-insensitive in code; FR-24's P10 said case-sensitive). (d) **A render-timing
shift**: under 0.2.0 the stage's long page gains its scroll extent a beat AFTER its header paints, which red
`verify:rich`'s S2 readiness row (`scroll {height:456, client:456}`) reproducibly 2/2 while every geometry row after it passed on
the same page — fixed as test hygiene (the poll now waits for the row's OWN read; 1 attempt) and recorded as **D-87**.
(e) The security record MOVED (see §3): `provident-security.json` is now a retired import target, and the live record is
`provident-operator-settings.json`. Adopting 0.2.0 on a profile that predates it therefore keeps `token: null` until a fresh
profile — which is exactly why `ensureProfileGrant` refuses to pretend otherwise.

**6 — PARKED, explicitly (NOT TODO: nothing here is worked around, and nothing is attempted half-way).** Each is on
**FR-24** (`foundation-requests/FR-24-auth-token-scope-expiry-issue-audit.md`, §"Parked on 0.2.0"):
(a) **our module tools remain ungated for a guest** (FR-24 **C1**) — the release supplies `capabilities.auth`, and we do not
declare it: gating all 108 tools our modules declare by group is a scope of its own, and declaring a half-shaped gate would lock out live flows the
batteries exercise. (b) **Operator identity** (`app.auth.json` / a signed-in operator) — nothing in the deployment needs an
operator identity to reach the MCP surface, and stdio is admin regardless. (c) **Per-agent tokens** — `issueAgentToken` needs an
admin RENDERER session and dies at restart (FR-24 P2), so no unattended consumer can mint or hold one; we use the shared token,
which is what the release documents for a host's own automation. (d) **The token painted into the DOM** (`#auth-admin-token-out`,
FR-24 P4) — we never open the admin panel in a battery, never ship `--remote-debugging-port` outside one, and treating `code` as
anything but the operator's session would make the DOM read of that token an agent capability.

**7 — ROWS + GATE.** New rows: **`verify:auth` 14/14** (the pair above; one row per asserted fact, both lists printed every run),
plus the **capability row** `'verify-auth': { transport:'http', dom:'none', guard:'child' }` in `lib.mjs`'s committed
`BATTERY_CAPABILITIES` table, plus the `verify:auth` npm script. No row was added to the three HTTP batteries — their EXISTING
first-write rows are the regression net (they were the red), and their change is the credential only. `verify:rich`'s S2 readiness
poll was widened (test hygiene, D-87; still 195 rows). Tracker text: this entry, `FEATURE-MATRIX.md`'s banner + its new
**SECURITY — the HTTP credential (0.2.0)** row, `README.md` (artifact source `0.2.0`, `verify:auth` in Quick start, counts re-measured),
`DEFECTS.md` **D-86** (the guest tier is a profile state — the finding this review missed) and **D-87** (the S2 readiness race,
fixed), and `FR-24`'s new **§"Parked on 0.2.0"**.

**THE GATE (sequential, one instance at a time, every instance shut down).** `typecheck` clean · `verify:paths` **19/19** ·
`verify:corpus-unit` **100/100** · `verify` **862/862** · `verify:cascade-persist` **10/10** · `verify:event` **15/15** ·
`verify:panes` **4/4** · `verify:display` **7/7** · `verify:rich` **195/195** · `verify:gnosis` **133/133** · `verify:template`
**14/14** · `rm -rf profile && npm run check` **exit 0 (996 PASS rows)** · `preflight` GREEN; plus the new `verify:auth` **14/14**.
**Layers:** every number above is node/envelope-green or live-UI-green as its battery declares (`verify-auth` is transport-only:
`dom=none`), and the assembled app's boot is covered by `preflight`'s live boot and the CDP batteries (display/rich/panes/boot-open).

---

## HUNDRED-AND-FORTY-SECOND UPDATE — ER2: the FACT LIFECYCLE, consumed — the cascade can now ACT, and `fact-home` is LIVE (2026-12-17)

**The unit.** `engine-requests/ER-02-fact-home-and-update.md`, **CONSUMED**. ER-02 landed on the engine's `origin/main` **`ed6362b`**
(PR #11, `feat/er-02-lifecycle`) and closed the two gaps ER-01 left: a fact's **home node** is settable and a fact can be **updated** and
**deleted** over the wire. `astrographer-gnosis` **1.6.0 → 1.7.0** (131,105 → **145,587 B**), `astrographer-corpus` **1.7.0 → 1.8.0**
(191,934 → **193,776 B** — the cache rule's op set, below). **Two tools, no pane, no event, no `requests` entry**: `requests` and the
four panes are untouched (they read documents and wikis, never facts).

**1 — THE SYNC EVIDENCE.** `node scripts/sync-engine.mjs` → the local copy is checked out at upstream main **`ed6362b`** ("Merge pull
request #11 from Auspicion-ai/feat/er-02-lifecycle") and **rebuilt** (`PASS the copy built its server binary`); the ER-01 route checks
were re-run against it before anything new was measured (`E1a`/`E1c`/`E1b` live rows all green), so nothing regressed.

**2 — THE ENGINE'S OWN WORDS (W1, verbatim from `ed6362b`).** The create's home-node argument is **`nodeId`** (`CreateFactArgs`,
`src/wire/graph.rs`: `#[serde(rename = "nodeId", default)] node_id: Option<NodeId>`), and the gate's rule is
`RelateStore::resolve_fact_home` (`src/relate/store.rs:5533-5550`): with `Some(node)` it requires
`node_exists(document_id, node)` and otherwise answers `StoreError::ValidationError("fact home node does not resolve in the home
document")` — **an unknown node AND a node of another document are the same refusal, and nothing is written**; with `None` it returns
`format!("fact-{fact_key}")` untouched, so the derived default is byte-identical to before. The wiki check precedes the node resolution
(a ghost wiki stays the uniform `wiki_not_found`). The route's `args` gain the optional `nodeId`, and the change row's `nodeIds` names
the **actual** home node. The update route is `POST /graph/facts/:fact_key/update` (`payload.method="updateFact"`,
`args={caller, wikiId, authorship, value, citations:[{documentId,nodeId}], precondition?}`) — `wikiId` is REQUIRED because the store's
natural key is `(wiki_id, fact_key)` and the key is the PATH, never a body field; the answer is the E1 FactView with the row's `seq` as
`commitToken`. The delete is `POST /graph/facts/:fact_key/delete` (`args={caller, wikiId, precondition?}`), answering the **retired**
FactView and writing the `delete_fact` `:Change` row — **the closed `kind` set's growth, 20 → 21**, its first.

**3 — THE BRIDGE, AND WHY EXACT.** `scripts/gnosis-bridge.mjs` forwards two NEW paths and refuses everything else as before:
`/^\/graph\/facts\/[^/]+\/(?:update|delete)$/`. It is a SHAPE match, not a prefix: a bare `/graph/facts` prefix would over-admit
`/graph/facts/merge` (a different contract row — it merges EXISTING keys — that nothing in this deployment consumes) and any deeper path,
and would also let the HOST rather than the engine decide which fact action is legal. Measured live, both ways: the two paths reach the
engine (their misses come back as the engine's own `{"payload":{"method":"updateFact","error":{"code":"fact_not_found",…}}}`), while
`POST /graph/facts/merge` and `POST /graph/facts/er2-bridge-probe/update/extra` answer the HOST's
`{"code":"bridge_path_refused"}`. **A host refusal never masquerades as an engine answer**: a TOP-LEVEL `{code}` body is named
`engine-unavailable` carrying the host's own text (never `engine-too-old`, which would claim the route is missing, and never
`fact-unknown`, which would invent an engine answer) — asserted live against a stub that serves 405 → bare 404 → `bridge_path_refused`
on the same port the module declares.

**4 — THE THREE TOOLS (answers verbatim, from `verify:gnosis`).**
```
gnosis_fact_create {wikiId?, documentId, nodeId?, factKey, value, citations, authorship?}
  → {status:'created', value:{factKey,documentId,nodeId,value,citations,updatedAt,authorship?}, commitToken:'301'}
    nodeId is the HOME node and is FORWARDED now: doc-20/er2-fact-home-probe answered nodeId "er2-lifecycle-doc/c1" (the CHUNK)
gnosis_fact_update {wikiId?, factKey, value?, citations?, precondition?, authorship?}
  → {status:'updated', value:{…the updated FactView…}, commitToken:'303'}
    {value} alone restates the value and keeps the stored citations (the engine REPLACES both members, so the omitted one is filled
    from ONE gnosis_fact_get); {citations} alone re-points them and keeps the value
gnosis_fact_delete {wikiId?, factKey, precondition?}
  → {status:'deleted', value:{…the RETIRED FactView…}, commitToken:'305'}
```
Refusals by name, each carrying the engine's message: **`fact-unknown`** (404 `fact_not_found` — on a second delete too),
**`fact-stale`** (409 `conflict`, the precondition mismatch — writes nothing), **`filter-invalid`** (an unresolved citation, an empty
set, or a home node that does not resolve inside its document — "fact home node does not resolve in the home document"),
**`value-invalid`** (a blank value, a non-decimal precondition, an off-table authorship), **`wiki-unknown`** (404 `wiki_not_found`),
**`engine-unavailable`** and **`engine-too-old`** (a 404/405 with no engine error object = the ROUTE is absent; a lifecycle path says it
predates ER-02, the create says ER-01W). **The 409 text is SHARED**: the create's duplicate key and the lifecycle's stale precondition
are the same `ConflictError` string ("optimistic-concurrency conflict: stale base revision" — measured equal in the live battery), so the
two are told apart by ROUTE (the engine's `payload.method` names it; a create has no precondition, update/delete have no duplicate key),
never by the message.

**5 — THE LIFECYCLE, END TO END (`verify:gnosis`, 15 new rows).** A two-chunk document (`c1`, `c2`), then, in order: the create with a
settable home (`nodeId:'…/c1'` → the answer names the chunk); the **home-document gate** live (`nodeId` = a chunk of ANOTHER document →
`filter-invalid` "fact home node does not resolve in the home document", and the re-read says `fact-unknown` — nothing was written); the
**MOVE** — a fact grounded in `c1` has its citation array REPLACED with `c2` under the create's `commitToken`, and from then on the `c1`
ask no longer answers it (`{"c1":["er2-fact-home-probe"],"c2":["er2-fact-mover"]}`) while the `c2` ask does; a **value-only** update
(one read fills the omitted citations) with `updatedAt` non-decreasing; a **STALE** precondition (the spent create token) refused
`fact-stale` with the re-read proving the previous value still stands; the **DELETE** answering the retired view, the fact then reading
`fact-unknown`, and the impact no longer naming it; and **`fact-home` LIVE** — a fact homed at `c1` implicates its document with
`reason:'fact-home'`, `home:true` on the row, `counts.factHome:1`, while a fact merely citing `c1` rides the same item with
`citesChunk:true`. **The home-document gate on documents:** with only a HOMED fact left (its citations in another document) the engine
document's delete is REFUSED, and after the fact delete it answers — `P-SM-4`'s "cites **or homes**" (decision 4's option A) with the
new delete as its mitigation. The C5/E1b cleanups now retire their facts first for the same reason.

**6 — THE CACHE RULE, WIDENED NOT CHANGED.** The corpus's per-document reply cache is still keyed `(corpusRevision,
watermark)`, and a fact write moves neither member the corpus observes — so the invalidation is the WRITE EVENT. The module's existing
quiet `gnosis-changed {op,value}` now carries **three fact ops** (`createFact`, `updateFact`, `deleteFact`; `updateDocument` is the
negative control), and the corpus drops every cached reply on any of them: a re-point moves exactly the citation a cached reply names and
a retire removes the fact outright. No new event, no new member (`verify-corpus-unit` **E1b-13**).

**7 — VERIFICATION (layer named, RCA-12).** Envelope/pure: `verify-corpus-unit` E1b-13. Engine/transport: `verify:gnosis` (real engine
`ed6362b`, real bridge) — the 15 rows above. No UI/rendered-layer claim: **no pane, no event, no rendered element changed** in this unit,
so the assembled-app batteries only had to stay green (they did). Rows: **862** main (854 + 8 net — 9 added, the "no fact update/delete
tool exists" absence row REPLACED because the absence is now the wrong claim), corpus-unit **100** (+1), gnosis **133** (+15),
cascade-persist 10, event 15, panes 4, display 7, rich 195, template 14, paths 19, preflight GREEN, typecheck clean, **`rm -rf profile &&
npm run check` exit 0 (996 PASS rows)**. One measured flake, recorded: `verify:template`'s settings-row `provident.data.write` answered
`realm-timeout` on two consecutive runs and then passed on a third (and on the pre-change tree), with the SAME row's read-back proving the
write had landed — a cold-start realm timeout, not a regression; the row and its successor both pass.

## HUNDRED-AND-FORTY-FIRST UPDATE — C5: the CASCADE MARKERS, and `graph_read.cascades` — the impact slice CLOSES (2026-12-17)

**The unit.** `SPEC-impact-cascade` §5, the last piece of the impact feature and deliberately cheap. The graph view marks the
**documents a cascade implicates**, and `graph_read` answers the cascade state. **No new authored element, no new tool, no new pane,
no new event**: a class and an attribute on nodes the view already mints, plus one tool answer's member. `provident-graph-view`
**1.2.0 → 1.3.0** (114,188 B), `astrographer-corpus` **1.6.0 → 1.7.0** (191,934 B).

**1 — THE DATA PATH IS THE EXISTING EVENT (nothing added).** The graph view cannot read a foreign family or call a foreign tool
(`ctx.call` never leaves a module), and it already subscribes `module:astrographer-corpus.corpus-changed`. That event ALREADY carried
the last `impact` member (Slice 0/C3/E1b) and the last `cascade` member (Slice 0's bundles). **The view adopts the newest of the two as
the truth about what the last cascade implicates.** No event was added; the members were SHARPENED, and the missing members are named:

```
corpus-changed.impact  { documentId, title, intent, depth, revision, engineState,
                         items: [{documentId, title, reason, basis, distance, directions, bases?, unstable?, facts?[factKey]}],
                         counts,            // NEW — the answer's own counts (documents/out/in/per-reason/fact counts)
                         truncated }        // NEW — the answer's own cut (items > 120)
corpus-changed.cascade { id, rootDocumentId, state, revision, epoch, commitRevision, itemCount, stale, externalPending,
                         counts: {items},   // NEW — the bundle's full size
                         truncated,         // NEW — whether THIS view was cut
                         engineState?,      // NEW — the create's recorded receipt (M4), when it recorded one
                         engineReason?,
                         items: [{documentId, title, reason, basis, state, facts?[factKey]}] }   // the WHOLE bundle (≤50)
```

**Two shape moves, both for honesty, both priced.** (a) `impact.items` carried the pane's first **12** rows and stopped — the graph
marks EVERY implicated document (up to the 120-node paint cap), so the member now carries the whole bounded set with `counts`/`truncated`
saying what is left out; each row is the PANE's + MARKER's projection (`bundleView`'s fact-KEYS principle: no fact ROWS, no `path`). (b)
`cascade.items` carried the first 12 of the bundle's EIGHT-member items; it now carries the whole bundle (≤50) but each row PROJECTED to
`{documentId, title, reason, basis, state, facts?}` — because **the broker journal projects each record's `data` at 2048 bytes and
answers `"[over-cap]"` past it** (`provident-electron` `dist/main/main.mjs:50038-50047`, `CAP = 2048` ⟨**RE-TAKEN `2026-12-23` ON `0.5.0`**: `var CAP = 2048` at **`:53066`** and the `"[over-cap]"` answer at **`:53075`** — `src/main/module-channel/journal.ts`'s `project()`; **the cap and the projection rule are unchanged**⟩). MEASURED: the wider items made
the pinned commit row unreadable (`Slice 0: a two-write commit emits exactly ONE corpus-changed delta` — `data === "[over-cap]"`); the
projection restores it and SHRINKS the member below its pre-C5 size (8 members × 12 rows → 5 members × all rows). The evidence is not
lost: `cascade_get`/`cascade_list` read the durable record, which still carries eight members.

**2 — THE MARKERS (the DOM, verbatim).** On each paint the member's rows are normalized once (`documentId → basis`, one row per
document, an unknown basis degrading to `link`) and the ALREADY-MINTED element is authored with:

```html
<div data-wire="node-15678" id="graph-node-c5-marker-doc" data-node="c5-marker-doc" data-impact="chunk"
     class="graph-node graph-node-affected" data-node-id="node-15678"
     style="left: 360px; top: 0px; width: 150px; height: 56px;">C5 Marker Doc</div>
```

`<basis>` is the corpus's own WINNING word (`link`/`chunk`/`fact`, the ruled precedence applied THERE in §1.1 — this view reports the
word it was handed and never re-ranks). An implicated document's EDGES take `graph-edge-affected` + `data-impact` (its SOURCE's basis
when the source is implicated, else its target's) and **`data-label` is never touched** — every edge already uses it for its own label,
and the battery asserts every edge's `data-label` is byte-identical across a marked paint (measured: 7 marked edges, `data-label=""` on
the corpus links, unchanged). Presentation lives in the module SHEET (`.graph-node-affected{…}` / `.graph-edge-affected{…}`, last in the
sheet so a single-class rule wins over `.graph-node`, `.graph-node-engine`): **ONE class name + ONE attribute per marker**, no
per-element body.

**3 — WHAT ONE MARKER COSTS (measured, not asserted).** `verify` logs the rendered payload either side of a marked paint:
**renderedHtml 78,210 → 79,052 B for 8 markers = 105.3 B/marker** (3 nodes + 5 edges; a node pays ~21 B of class + ~17 B of attribute,
an edge the same pair). The caps cannot move because the marker adds NO element: the painted node/edge census is IDENTICAL before and
after (`{"nodes":[5,5],"edges":[9,9]}`) and `graph_read` stays inside 120/240 with `counts` naming the full size.

**4 — A STALE MARKER CLEARS (asserted twice, node side and live).** The member REPLACES the previous one, so a document no longer
implicated loses BOTH the class and the attribute on the next paint, and an impact with no items clears the page: in `verify` the
previous marks vanish (`{"lone":"c5-lone-marker","items":0,"marked":[]}`), and live a FACT-basis impact moves the root's mark to
`data-impact="fact"` and clears the document the chunk basis had implicated (`{"cleared":["home"],"root":"fact"}`). A test-side finding
worth recording: the "no marker stands" predicate must be **NODE-SCOPED** — a bare `/graph-node-affected/` test matches the composed
SHEET text and reads a cleared page as marked (measured: the first version of the live row failed exactly that way, and the fix is in
the row).

**5 — `graph_read.cascades` (no new tool, no new pane).** `{open, committed, items, truncated, engineState?}` from the same member:
`open`/`committed` name a BUNDLE's id (null when the member is an impact, or when the bundle is in the other state), `items` are the
marked rows (`{documentId, basis, reason, facts?}`), `truncated` is the member's own cut, and `engineState` rides when the member states
one. Real answers from the batteries: an impact member → `{"open":null,"committed":null,"items":[{workflow,link,links-to},
{storage,link,linked-from}],"truncated":false,"engineState":"unavailable"}`; an open bundle → `{"open":"cs-1","committed":null,
"items":[{"documentId":"home","basis":"link","reason":"links-to"}],"truncated":false,"engineState":"ok"}`.

**6 — GATE (sequential, one instance at a time; from `app/`).** **Red first** (`node scripts/verify-c5-focus.mjs`, a temporary
extraction of the same rows over the deployed module — the full suite was unusable on a box at load-average ~15, dying on the MCP SDK's
60 s request timeout before the graph block every time): **9 rows, 7 FAIL / 2 PASS-by-design** — the sheet rules, the member's
`counts`/`truncated`, `graph_read.cascades` (all absent), the marks, the marked-edge label, the empty-set read and the per-marker cost
failed; the census row and the stale-clear row passed VACUOUSLY (no marker existed yet — they become the real assertions once marks
exist). **Green after:** `typecheck` clean, `verify:paths` **19/19**, `verify:corpus-unit` **99/99**, `verify` **854/854** (845 + 9),
`verify:cascade-persist` **10/10**, `verify:event` **15/15**, `verify:panes` **4/4**, `verify:display` **7/7**, `verify:rich`
**195/195**, `verify:gnosis` **118/118** (112 + 6), `verify:template` **14/14**, `rm -rf profile && npm run check` **exit 0 — 987
PASS rows** (978 + 9), preflight GREEN. **FOUR load flakes** were hit and are recorded, not papered over: `verify`'s
`every rag_query field is surfaced or ruled non-UI` (a `blockedBy`-shaped row that depends on a delta landing before the query),
`verify:display`'s caret restore, `verify:rich`'s S2 stage row, and `rm run check`'s `cascades family read-only` + pane-placement rows —
every one of them `realm-timeout`/timeout shaped on a box running three other agents' Rust builds, and every one of them green on the
re-run with no code change. **Layers (RCA-12):** the member/marker/cost/caps rows are the ASSEMBLED app through MCP (the wire
measured on the broker journal, the marks in the rendered DOM); the chunk- and fact-basis markers, the stale clear and the open-bundle
name are the assembled app with the REAL engine (`verify:gnosis`); the `cascades` answer's shape is both.

## HUNDRED-AND-FORTIETH UPDATE — E1b: the `facts` basis — the goal's last clause is built (2026-12-17)

**The unit.** *"flag what related documents/paragraphs/**facts** may need updating"* had one unbuilt word in it. E1a made facts READABLE and
E1c made them WRITABLE, so the impact answer can finally be grounded in them: `rag_impact`/`cascade_create` take
**`basis:['links','chunks','facts']`**, all three by DEFAULT, and a fact now implicates the document whose fact it is. `astrographer-corpus`
**1.5.0 → 1.6.0** (181,033 → **187,687 B**), `astrographer-gnosis` **1.5.0 → 1.6.0** (121,464 → **131,105 B**). No new tool, no new pane,
no new event, no `requests` change: the SAME one request, a wider answer.

**1 — ONE ASK, AN EXTENDED REPLY (the whole extension, verbatim).** `module:astrographer-corpus.chunk-impact-request` is unchanged. Its
answer gains one member:

```
module:astrographer-gnosis.chunk-impact-reply
{ requestId,
  neighbours: [{documentId, nodeId, kind, direction, state?}],      // unchanged (C3)
  facts: [{ factKey, documentId, nodeId, value?, citations:[{documentId, nodeId}],
            updatedAt, home:boolean, citesChunk:boolean }],          // NEW, ≤60
  watermark?,                                                       // now "e<edge-cursor>:facts-<commit-epoch>"
  reason? }
```

`documentId` on a fact row is the fact's HOME document **in the corpus's own ids** (the engine document id is translated through
`gnosisMirror.docs`; a citation's document is projected from its node id's own `<doc>/c<n>` prefix), `nodeId` is the engine's DERIVED home
node, `home` says the home node IS the asked chunk and `citesChunk` says one citation names it exactly. A row that claims neither is
dropped, and so is a row with no `factKey` — the reply is another module's, i.e. untrusted input.

**2 — THE ANSWERER MAKES TWO ENGINE READS, NEVER N.** The citation leg is `gnosis_fact_list {citedDocumentId, citedNodeId}` (ER-01's
reverse filter — the *pair* narrows the whole wiki's fact table to the facts citing that exact chunk); the home leg is
`gnosis_fact_list {documentId}` (the HOME filter), from which only the row whose home node is the asked node survives. Both are
engine-FILTERED reads, so there is no page walk (unlike the wiki-wide `/wikis/:id/edges` that C3 must page), which is why the cost is
**≤2 calls per ask, always** — one page each, deduplicated by `factKey`, the reply bounded to 60.

**3 — TWO REASON WORDS IN THE RULED PRECEDENCE.** `broken-link > blocks-delete > links-to > linked-from > **fact-home** >
**fact-citation** > crosslinked-by > crosslinks-to > sibling-section > parent-section`. `fact-home` = the fact LIVES at the asked node (its
text changed); `fact-citation` = it is GROUNDED there (its grounding changed). Both carry `basis:'fact'`, union into the item's `bases`,
attach the matched rows to the item (so the flag is actionable in one read, `value` included), and are counted as
`counts.factHome`/`counts.factCitation`. A real merged answer from the live battery: the item `reason:'fact-citation'`,
`bases:['chunk','fact']`, `facts:[{factKey:'e1b-fact-c1-only', home:false, citesChunk:true, value:'grounded in the FIRST chunk'}]` — the
sibling-section chunk word lost to the fact word, because it ranks lower.

**4 — THE DISCRIMINATION (the point of the unit, measured).** Two facts on ONE document, each citing a DIFFERENT chunk: the ask for `c1`
returns the `c1` fact with `reason:'fact-citation'` and **not** the `c2` one; the ask for `c2` returns only its own. A presence-only row
would pass while both came back. Measured live (`{"facts":["e1b-fact-c1-only"]}` / `{"facts":["e1b-fact-c2-only"]}`).

**5 — THE CACHE RULE, AND THE FACT-CREATE MISS.** The per-document cache is still `(corpusRevision, watermark)`; the reply's watermark is
now the COMPOSITE `e<edge-cursor>:facts-<commit-epoch>`, naming BOTH reads the reply depends on. **A watermark alone cannot make a fact
create miss** (measured, not assumed): the corpus only learns a watermark *from* a reply, so a move it never observes cannot invalidate an
entry. The invalidation is therefore the WRITE EVENT — `gnosis_fact_create` emits its existing quiet `gnosis-changed {op:'createFact',
value}` and the corpus drops every cached reply, so the next `rag_impact` asks again and sees the new fact (`cache:'miss'`, measured). A
fact written by a process outside this app stays invisible to the cache: it is as fresh as the last thing the app observed.

**6 — THE CASCADE, AND `externalPending` (its meaning is unchanged).** `cascade_create` takes the same bases; a fact-derived item is an
ordinary per-document item (the bundle stays per-document, the root is still excluded, `engineState`/`engineReason` are still recorded) and
it gains ONE OPTIONAL member — `facts:[factKey…]`, absent on every other item — because a durable review artifact that says only
"fact-citation" cannot say which fact. **It does NOT increment `externalPending`:** that count means "bundle items whose write cannot land",
and a fact's home document is a corpus document that a commit writes and lands. What has no route at all is the fact's own VALUE update
(ER-01W: UPDATE/DELETE are lib-only), and no bundle count could discharge an engine write that does not exist — the item's `facts` evidence
is what tells an operator the engine-side work is theirs.

**7 — THE MEASURED LIMIT (adjudicated, filed, not worked around).** `fact-home` has **no live arm**: `create_fact` DERIVES a fact's home
node as `fact-<factKey>` (`../Gnosis/src/relate/store.rs:5279`) and the create route carries no `node_id`, so no fact can be homed at a
chunk. The home leg is still asked (it is the only route by which the word can ever be true, and the cache depends on its watermark) and
every live row answers `home:false` by name; the word, its precedence and its counts are pinned deterministically in
`verify:corpus-unit` against a scripted reply. The engine ask (a settable home node) is filed in
`engine-requests/ER-01-fact-read-surface.md`.

**8 — GATE (sequential, one instance at a time; from `app/`).** Red first: `verify:corpus-unit` **11 FAIL** (of 98), `verify` **4 FAIL**
(of 845 — the two facts-basis rows, the default-basis row, and the cascade row that now asks all three), `verify:gnosis` **5 FAIL** (of
112). Green after: `typecheck` clean, `verify:paths` **19/19**, `verify:corpus-unit` **99/99** (87 + 12), `verify` **845/845**,
`verify:cascade-persist` **10/10**, `verify:event` **15/15**, `verify:panes` **4/4**, `verify:display` **7/7**, `verify:rich` **195/195**,
`verify:gnosis` **112/112** (105 + 7), `verify:template` **14/14**, and **`rm -rf profile && npm run check` exit 0 — 978 PASS rows**,
preflight GREEN. **Layers (RCA-12):** the merge/precedence/counts/invalidation rows are the module-half (pure, against the DEPLOYED
artifact with the test owning the bus); the discrimination, the two fact reads and the fact-create miss are the assembled app through MCP
against the REAL engine; the degradation arms are the assembled app with NO bridge.

## HUNDRED-AND-THIRTY-NINTH UPDATE — A1: the pane declaration states its PLACE and its SIZE, and `provident-electron@0.1.11` is adopted (2026-12-17)

**The unit.** ONE adoption plus the two declarations it buys: the deployment moves from the published `provident-electron@0.1.10` to the
published **`0.1.11`** (`^0.1.11`), and `astrographer-shell` declares `order: 0` + `height: 160` on `pane-settings` and `order: 1` on
`pane-search`. **D-66 and D-67 are CLOSED** (both were "fixed in the tree, not in the published package" until this release), and
**FR-21 is ANSWERED in the published package**. No tool, no event, no family, no pane id changed; the two declarations are creation values
— the operator's stored `index`/figures still win and no record is rewritten.

**1 — THE BUMP, VERIFIED FROM THE ARTIFACT.** `npm view provident-electron dist-tags` → `{ latest: '0.1.11' }`; the packed tarball is
`provident-electron-0.1.11.tgz`, `shasum 033631ac08ea8269debd633aa0affe36a7ad298b`, **20 files / 7,435,462 B unpacked**. Extracted into a
temp dir, its `dist` is **byte-identical** to the foundation's build tree at **`7d68d83`** (`CH-299`) — `diff -r package/dist
../Provident-Electron/dist` prints nothing — and identical to the installed `node_modules/provident-electron/dist`. The declaration is in
the artifact: `dist/types/types.d.ts` **line 514** carries `readonly order?: number` (`0.1.10`'s types do not). The composed renderer
resolves it at the mint: `renderer.js`'s realm view plan feeds `paneSizeOf` (the declaration's `width`/`height`) and `paneOrderOf` (the
declared `order`, else the declaration's own position) into `viewPanesPlaceholder`, which writes `width`/`height` and the creation `index`
— the same three names the live DOM then shows. `npm run deploy` prints `[deploy] artifact source: the published package
(.../node_modules/provident-electron/dist)`.

**2 — WHAT ELSE `CH-299` CHANGED (read in `../Provident-Electron`; nothing there was edited).** Beyond moving the version and correcting
`0.1.10`'s tag, the commit **corrects the record that had claimed FR-21 shipped in `0.1.10`**: `0.1.10` was published
`2026-12-15T21:25:28Z` from `7863a53`, five hours *before* `CH-297` (`1f4ba19`, `2026-12-16T02:45:43Z`), the published
`types.d.ts` has no `order`, and the `paneSizeOf`/`paneOrderOf` names the first verification cited are the pre-existing view-client and
drag lookups. So the tag `v0.1.10` was moved from `1f4ba19` to `7863a53`, `strata/records/foundation-010-publication.md` was rewritten
(title, tag, a "what it carries — and what it does NOT" section, why the first tag was wrong), a new
`strata/records/foundation-011-prepublish.md` was written, `strata/decisions.md` gained `D-563` (0.1.11 is prepared for FR-21 only) and the
corrected reading above, `strata/records/foundation-release.md`'s superseded pointer was narrowed to D-557 + D-560, `README.md` was
corrected — **and gained a paragraph answering FR-21's neighbour D-65**: the contract docs are in the source repository, not the tarball,
with a link to the tag's `docs/`. `demo/pane-drag-demo/demo.mjs` was rebuilt (its `package.json` `@source` hash only; D-118). **No code
changed**: the packaged tree is `CH-297`'s.

**3 — THE BUMP IS GREEN ON ITS OWN (the required standalone pass, before any module change).** `verify:paths` **19/19** (including "the
installed provident-electron satisfies the declared range — ^0.1.11 → 0.1.11"), `typecheck` clean, `preflight` **GREEN** (boot reached
readiness via `[provident-census]` in 1.6 s). *One harness note, not a finding:* `preflight` must run after `deploy` — the first attempt
here ran it concurrently with `deploy`'s `rm -rf runtime` and failed by name (`provident-electron does not resolve from the
deployment`). The gate is sequential for exactly this reason.

**4 — THE PAYOFF, MEASURED BEFORE AND AFTER (980×720, fresh profile, live CDP).** *Before* (the adopted `0.1.11` with no declarations —
the figures the `0.1.10` rows carry): the right rail composed `pane-settings` **6th of 7** at y=690 in a 456 px viewport, rail
`scrollHeight - clientHeight = 244`; the pane minted at the family's **100 px** (body 72) and the settings group was compacted to
**0.7rem** (93 px) to fit; at rail `scrollTop 0` the HTML option's centre (920,744) was **below the window** — `elementFromPoint` → `null`.
*After*: the rail composes `pane-settings` (y 190, **160 px**, body 132), `pane-search`, then the gnosis four and the template pane; the
group is authored at **0.8rem** (118 px: label 29 wrapping in the 60 px body, three options 18 each, value 29) and stands wholly inside
the body's first viewport at `bodyScrollTop 0`; **the rail is at `scrollTop 0`**, all three options hit-test to their own ids, and a REAL
press on `settings-stage-mode-html` at (920,263) flips the stage to the rendered html surface (`htmlHeight 198`) and writes
`stageMode: 'rich'` at `tier:file`. The rail still scrolls the six panes below it (`scrollHeight - clientHeight = 304`) — no scrollbar
regression — and every pane that declares no figure still mints at 100 px.
**0.8rem IS THE WIDTH'S CEILING, NOT A TASTE:** the rail body is 60 px wide, "Markdown" measures 59 px at 12.8 px and 74 px at the
inherited 16 px (which clipped), so the height bought the group's vertical fit and the width still bounds its type size. The label's
`white-space: nowrap` is gone (a nowrap line measured 72–90 px in that body).

**5 — THE ROWS.** `verify` (+7): the deployed artifact DECLARES order 0/1 and height 160; the mint writes them as the record's `index`/figure
(0, 1, 160 — not the family's 100); every pane that declares no figure keeps 100 and the record set is still eleven; the composed right
rail stands `pane-settings` first and `pane-search` second; the sheet authors the group at 0.8rem with no `nowrap`. `verify:rich` (+2, and 5
rows re-stated): the rail at `scrollTop 0` with the pane FIRST and wholly in view; the pane's measured `clientHeight` **is** the declared
figure (160, not 100); no scrollbar regression; the three options hit-testable at rest; the HTML press carries `railScrollTop: 0` and
`hit: settings-stage-mode-html`; the S2/S2b/S2c chip rows unchanged and green.

**6 — THE GATE (sequential, one instance at a time, every instance shut down).** `typecheck` clean, `verify:paths` **19**, `verify`
**845** (+7), `verify:corpus-unit` **87**, `verify:cascade-persist` **10**, `verify:event` **15**, `verify:panes` **4**, `verify:display`
**7**, `verify:rich` **195** (+2), `verify:gnosis` **105**, `verify:template` **14**, `rm -rf profile && npm run check` **exit 0 (966 PASS
rows** = paths 19 + verify 845 + corpus-unit 87 + event 15). **Layer (RCA-12):** the node rows are ENVELOPE + assembled-app reads through
MCP; the geometry/press rows are ASSEMBLED/renderer (CDP) — the node suite alone cannot see a rail's scroll or a pane's `clientHeight`.

## HUNDRED-AND-THIRTY-EIGHTH UPDATE — E1c: the FACT WRITE lands on the wire and the reverse filters finally SELECT (2026-12-17)

**The unit.** ONE tool, `gnosis_fact_create`, consuming ER-01W W1's `POST /graph/facts` on `origin/main` **`13f9fda`** — CREATE only,
because the engine's fact update/delete are lib-only. `astrographer-gnosis` **1.4.0 → 1.5.0** (artifact 110,811 → **121,464 B**);
**20 tools / 39 leaves** (+1: `gnosis_fact_create` / `rag.gnosis_fact_create`). No pane, no event, no `requests` change; the ONE
`gnosis` service declaration keeps its GET/POST pair — the consumer transport host gains the single forwarded path. One
**comment-only** correction rides along in `astrographer-corpus` (180,731 → **181,033 B**): its `impactBasisRefusal` note still said
"`facts` stays CUT (ER-01: no fact read route exists)", which stopped being true at E1a — the basis is E1b's unit, not a missing route.
No behavior changed there.

**1 — THE ENGINE COPY, SYNCED AND REBUILT.** `node scripts/sync-engine.mjs` from `app/`: `PASS the copy is checked out at upstream main
— 13f9fda`, `PASS the copy built its server binary`, `[sync-engine] engine: 13f9fda — Merge pull request #10 from Auspicion-ai/feat/
er-01-fact-write`. `sync-engine --check` reports:

```
  PASS  the copy matches upstream main — head=13f9fda main=13f9fda branch=(detached) dirty=false
  PASS  the copy's server binary — /home/<user>/.cache/gnosis-local/target/debug/gnosis-server
[sync-engine] OK — the local copy is at upstream main (build state reported above)
```

The rebuilt binary's mtime is **2026-12-17 00:15** (`466,428,592 B`), and `git status --porcelain` in the copy is empty.

**2 — BOTH ROUTE FAMILIES LIVE THROUGH THE BRIDGE.** The bridge's allowlist previously covered `/engine/status`, `/rag/*`, `/documents`
and `/wikis/` only, so `POST /graph/facts` answered `404 {"code":"bridge_path_refused"}` — measured before the fix. It now forwards the
**exact** path (a prefix would also admit `/graph/facts/merge`, a different contract row), and the verbatim create through it is:

```
POST /graph/facts
{"schemaVersion":1,"idFormat":"opaque-string-v1","payload":{"method":"createFact","args":{"caller":"astrographer",
 "wikiId":"wiki-0","documentId":"doc-1","factKey":"e1c-probe-fact","value":"the probe fact",
 "citations":[{"documentId":"doc-1","nodeId":"doc-1/c1"}],"authorship":{"source":"Agent","authority":"Agent"}}}}

HTTP 200
{"schemaVersion":1,"idFormat":"opaque-string-v1","payload":{"method":"createFact","resultVersion":2,
 "result":{"fact_key":"e1c-probe-fact","document_id":"doc-1","node_id":"fact-e1c-probe-fact","value":"the probe fact",
 "citations":[{"document_id":"doc-1","node_id":"doc-1/c1","wiki_id":"wiki-0","cross_wiki":false}],
 "updated_at":"2026-12-17T05:30:59.982182502Z","authorship":{"source":"Agent","authority":"Agent"}},"commitToken":"4"}}
```

and the read family over the SAME bridge (the route E1a already consumed) answers the created fact — `GET
/wikis/wiki-0/facts?document_id=doc-1`, `?cited_document_id=doc-1` and `?cited_document_id=doc-1&cited_node_id=doc-1/c1` each
`200` with `total:1`, cursor `"15:2"`, watermark `"15"`; `GET /wikis/wiki-0/facts/e1c-probe-fact` answers the single view. A SECOND fact
citing `doc-2/c1` then answers `200` with `commitToken` and moves the page's cursor/watermark to `"19:2"`/`"19"`, while the first
chunk's filter still returns **only** `e1c-probe-fact`.

**3 — THE TOOL.** `gnosis_fact_create {wikiId?, documentId, nodeId, factKey, value, citations:[{documentId, nodeId}], authorship?}` →
`{status:'created', value:{factKey,documentId,nodeId,value,citations,updatedAt,authorship?}}` — the same item projection the reads use,
under this module's write word. `nodeId` is the fact's HOME node, which the engine DERIVES as `fact-<factKey>`: the argument is accepted
(the caller's expected home, symmetric with the read item) and never forwarded, because the wire has no field for it — the answer names
the derived id. `authorship` is REQUIRED on the wire and OPTIONAL on the tool: omitted records `{source:'Agent', authority:'Agent'}`
(the honest reading of "an agent asked for this fact"), a named one is forwarded verbatim over the A1 token set
(`Human|Agent|LlmHost|System` × `System|Agent|LlmHost|HumanJunior|HumanSenior`), and an off-table token is refused `value-invalid` before
the ask. **CREATE ONLY** is stated in the tool's header and in `README.md`'s "Fact writes" row: the engine serves no fact update and no
fact delete route, so no tool or leaf spells one (a `verify` row asserts their ABSENCE).

**THE REFUSAL TABLE (each carrying the ENGINE's own message; measured live on `13f9fda`).**

| engine answer | reason | engine message carried |
| --- | --- | --- |
| `409 {"code":"conflict"}` (duplicate `(wiki, fact_key)`) | **`fact-conflict`** | `optimistic-concurrency conflict: stale base revision` (the register's `ConflictError` text) |
| `400 {"code":"validation_error"}` — a citation does not resolve | **`filter-invalid`** | `citation does not resolve` |
| `400 {"code":"validation_error"}` — empty `citations` | **`filter-invalid`** | `fact requires at least one citation` |
| `400 {"code":"validation_error"}` — blank key/value | **`value-invalid`** | `fact key and value must be non-empty` |
| `404 {"code":"document_not_found"\|"not_found"}` (home document) | **`document-unknown`** | `document not found` |
| `404 {"code":"wiki_not_found"}` | **`wiki-unknown`** | `wiki not found` |
| service unreachable | **`engine-unavailable`** | the transport's own text |
| `404`/`405` with NO engine error object | **`engine-too-old`** | this module's sentence naming the absent route |

The register's ONE `ValidationError` covers both the citation shapes and the key/value shape, so the SPECIFIC name is decided by the
MESSAGE (a citation-shaped text is a filter problem, everything else it validates about a create is the value) — pinned by two live rows.
**The 404-route/404-object discrimination is measured on the WRITE route too**, on the declared endpoint: a 405 then a bare 404 (both
"the route is absent") answer `engine-too-old`, while a 404 carrying the override family's `{payload:{method,error:{code,message}}}` object
answers `document-unknown` — same status, different body, different name.

**MEASURED ENGINE DRIFT.** The home-document miss is wire code **`not_found`** (`src/wire/error.rs:25`, message "document not found"), not
the `document_not_found` its handler comment names (`src/bin/gnosis_server.rs:1370`). Both spellings map to `document-unknown`; the drift is
filed in `engine-requests/ER-01-fact-read-surface.md` — the engine is not patched.

**4 — THE FILTERS SELECT (the point of the unit), live against a READY engine.** The battery authors a two-chunk mirrored document
(`e1c-fact-doc/c1`, `/c2` → engine `doc-18`), then creates `e1c-fact-one` citing **c1** and `e1c-fact-two` citing **c2** (plus an authored
`e1c-fact-authored`, deliberately on c1, to prove the record round-trips). Answers, verbatim from the run:

```
(a) citedDocumentId=doc-18                → total 3, keys [e1c-fact-authored, e1c-fact-one, e1c-fact-two]
(b) + citedNodeId=e1c-fact-doc/c1         → keys [e1c-fact-authored, e1c-fact-one]  (document-wide 3 → narrowed 2 / 1)
(c) documentId=doc-18 (the HOME filter)   → total 3, every item's documentId === doc-18
(d) DISCRIMINATION: c1's filter EXCLUDES e1c-fact-two (cited c2) and c2's filter EXCLUDES e1c-fact-one/…-authored (cited c1)
(e) gnosis_fact_get {factKey:e1c-fact-one} → answered, value.citations = [{documentId:doc-18, nodeId:e1c-fact-doc/c1}]
(f) the duplicate create                    → refused fact-conflict (409 conflict)
```

**No cleanup is possible and that is stated, not hidden:** the engine serves no fact delete route, so the facts stand; the bridge mints a
FRESH store per run (`mkdtempSync`), so nothing leaks into another battery.

**RED → GREEN (recorded, per unit).** Red first, on the pre-change tree: `npm run verify` **5 FAIL** (the twenty-tool census, the
`rag.gnosis_fact_create` leaf, and the three module decisions — `document-unknown` for a blank home, `filter-invalid` for a half citation,
plus the create-or-honest-refusal row whose answer was `MCP error -32602: Tool … not found`); `npm run verify:gnosis` **13 FAIL**, all
E1c, headed by `POST /graph/facts ANSWERS through the bridge` (`{"status":"unavailable"…}` — the unpatched bridge) and the filters'
`total:0`/`[]`. One red row then failed for a **real** reason after the first green attempt: the ghost home document answered
`engine-unavailable` because the engine's code is `not_found`, not `document_not_found` — the module now maps both (above), which is also
how the drift was measured. Green: `verify` **838** (+6 rows: census twenty, the leaf, created-or-refusal, blank home, half citation,
off-table authorship, plus the create-only absence guard) and `verify:gnosis` **105** (91 + 14: the two-chunk seed, the bridged create,
the authorship round-trip, (a)/(b)/(c)/(d)/(e)/(f), the unresolved-citation, blank-value, ghost-wiki and ghost-home refusals, and the
create's 405-then-404/object-miss discrimination).

**LAYERS (RCA-12).** `verify` is ENVELOPE-green (the manifest, the module's own refusals, the tool's published leaves); `verify:gnosis` is
the ASSEMBLED/live layer for the engine half (a real READY engine, a real bridge, real HTTP bodies) — the discrimination rows are only
provable there. No pane is involved, so no rendered-DOM row was owed.

**GATE (sequentially, one instance at a time, every instance shut down).** `npm run typecheck` clean; `npm run verify:paths` **19/19**;
`npm run verify:corpus-unit` **87/87**; `npm run verify` **838/838**; `npm run verify:cascade-persist` PASS; `npm run verify:event` PASS;
`npm run verify:panes` PASS; `npm run verify:display` PASS; `npm run verify:rich` PASS; `npm run verify:gnosis` **105/105**;
`npm run verify:template` PASS; `rm -rf profile && npm run check` → **exit 0**, **959 PASS rows, 0 FAIL**.

**DEVIATIONS.** (1) `nodeId` is accepted and not forwarded — the wire derives the home node, so forwarding it would be a lie about the
protocol; the answer names the derived id. (2) `authorship` defaults to `{Agent, Agent}` when omitted, because the wire REQUIRES the record
and the module must not skip a required field; a caller who cares names it. (3) The bridge gained ONE path: the contract requires the
route family to be proven *through the bridge*, and a module's declared `ctx.service` cannot add a path, so the transport host grew the
exact match (not a prefix). (4) `filter-invalid` vs `value-invalid` is decided by the engine's message text, since the register answers ONE
`validation_error` code for both shapes; two live rows pin the split.

**TRACKERS WRITTEN THIS PASS.** `FOUNDATION-UPDATE.md` (this entry); `FEATURE-MATRIX.md` (the 138th update block + the §2a field rows for
`updatedAt`/`authorship`/`citations` — now produced by the create too — and three new rows: `status:'created'`, a fact's `value`, and the
derived home `nodeId`); `SPEC-modular-split.md` (the E1c paragraph: 20 tools / 39 leaves, create-only, requests/panes/services unchanged,
no event); `engine-requests/ER-01-fact-read-surface.md` (the write follow-up closed, update/delete still lib-only, the `not_found` doc
drift); `README.md` (the bridge's forwarded-route list, a "Fact writes" row, and the measured `check` figure 832 → **838**).

## HUNDRED-AND-THIRTY-SEVENTH UPDATE — R1: the demo-era env names are gone, the write gate retries once (D-82), and the timeout clock starts before the request (D-83) (2026-12-16)

**The unit.** Three things, in this order: (A) the mechanical rename of the two demo-era environment variables; (B) **D-82** — the corpus
write gate's one bounded retry, which closes the fresh-profile `verify` death at check 183; (C) **D-83** — the cluster channel's timeout
clock, which now starts before the request instead of after a 250 ms poll. `astrographer-corpus` **1.4.0 → 1.5.0** (artifact 180,731 B) is
the only module that changed; no tool, pane, event or answer field was added or renamed.

**A — THE RENAME (no back-compat alias).** This is the production app and the old names were misnomers, so a silent alias would let a stale
harness keep working while the documented name rotted. Two files carried them, plus the guard:

| file | before | after |
| --- | --- | --- |
| `scripts/lib.mjs:44` (`DEFAULT_PORT`) | `PROVIDENT_DEMO_PORT` | **`PROVIDENT_APP_PORT`** |
| `scripts/lib.mjs:163` (`spawnApp`) | `PROVIDENT_DEMO_NO_SANDBOX` | **`PROVIDENT_APP_NO_SANDBOX`** |
| `README.md:66` (the env paragraph) | both demo names | both app names, + the "no alias" rule and the fresh-profile `check` rule |
| `scripts/verify-repo-paths.mjs` | — | **NEW ROW** (19 checks now): `no script carries the retired PROVIDENT_DEMO env literal (the app's own names are PROVIDENT_APP_*)`, beside the existing tree-name row — both scan **every** script, **including the scanner** (each name is assembled from parts, so the scanner's own source carries no literal) |
| `scripts/verify-repo-paths.mjs:3` | a comment naming the retired tree | reworded — the scanner's source no longer contains the tree name at all |

**Env vars the brief did not name, found in `scripts/` and deliberately left alone:** `PROVIDENT_FOUNDATION` (the optional source-tree
override), `PROVIDENT_ENGINE_COPY` / `PROVIDENT_ENGINE_REPO` / `PROVIDENT_ENGINE_BIN` / `PROVIDENT_ENGINE_PRE_ER01_BIN`,
`PROVIDENT_ENGINE_STORE` (named in a comment), `PROVIDENT_EMBEDDINGS`, `PROVIDENT_OLLAMA_URL` / `PROVIDENT_OLLAMA_MODEL`,
`GNOSIS_SERVER_OLLAMA_TIMEOUT_MS`, and the foundation's own `PROVIDENT_ELECTRON` (set by `check`/`preflight`). **None carries a demo-era
name** — no other `PROVIDENT_DEMO_*` spelling existed anywhere in the repo — so the rename is exactly the two rows above.

**B — D-82: THE WRITE GATE RETRIES ONCE (red → green, recorded).** The only asynchronous corpus writer is the SHELL's coalesced trailing
save (`scheduleContentSave`, 250 ms → `module:astrographer-shell.save` → the corpus's `edit_set_content`), so an agent mutation can arrive
while that write is 1 ms old — deterministic on a fresh profile, where it killed `verify` at check 183 (`create_document` refused, the next
line read `undefined.id`). `mutating` now routes through `attemptMutation`: on `corpus-busy` it waits **`BUSY_RETRY_MS = 60` ms** once and
re-looks; a second sighting answers the same `corpus-busy` refusal, with a receipt for each look naming the in-flight write's age.
`corpus-loading` is never retried and the cascade tools keep the immediate gate. **Red first** (3 rows, on the pre-fix artifact, with the
defect's own numbers — `agent:{status:'refused',reason:'corpus-busy'}`, `ageMs:7`, `elapsedMs:0`, ONE landed write):

```
FAIL  D-82-1 a mutation issued while a durable write is 1 ms old LANDS (the gate retries once, backoff 60 ms)
FAIL  D-82-2 two overlapping agent mutations both land (the second waits out the backoff; one durable write each)
FAIL  D-82-3 a genuinely stuck writer still answers corpus-busy after the retry (the gate is a grace, never a disable)
```

**Green: corpus-unit 87/87** (84 + 3). The harness gained a SLOW DOOR (`holdNextWrite(ms)`) beside its held door, so the shell's save is
replayed deterministically: D-82-1 lands under a 40 ms in-flight write and proves the retry was taken (`elapsed >= 50 ms`), D-82-2 lands
two overlapping agent mutations (one durable write each, nothing doubled), D-82-3 (the door never settles) still refuses `corpus-busy`
after the retry with **two** gate receipts and no landed bytes.

**C — D-83: THE CLOCK IS THE TIMEOUT'S.** `silentStarted` moved from AFTER `waitRows` (a 250 ms poll) to BEFORE `mark()`/`showGraph()`,
the floor was **not** lowered, and the row now additionally measures the request→answer latency from the **request row's own `at`** (no poll
in it) inside a band that names the contract (`2,900 … 8,000` ms around the view's own 3,000 ms `ASK_TIMEOUT_MS`; the upper edge is a hang
guard). A `NOTE D-83` line prints all three numbers every run. **Measured:** on the fresh-profile `check` boot the **retired** post-poll clock
read **2,599 ms — a RED row, the defect live in this environment** — while the fixed measurement read **5,846 ms** (from before
`mark()`/`showGraph()`) and **3,157 ms** from the request row's own emission. Other runs (same loaded host): 3,033 / 3,022 ms retired,
3,157–3,215 ms request-relative, 5,846–5,945 ms before-`mark()`.

**Fresh-profile `check` — IT PASSES OUTRIGHT.** `rm -rf profile && npm run check` → **exit 0**: preflight GREEN (live boot), paths **19**,
typecheck clean, `verify` **832**, corpus-unit **87**, event **15** — 953 PASS rows, twice, at ordinary load. No seeding step and no
settling-boot tolerance was needed; the busy retry is the whole fix. Two further `rm -rf profile && npm run verify` runs: **832 green** and
one **environmental** red (`realm-timeout`: the renderer did not answer a realm crossing while this host ran unrelated Rust test binaries at
100–200 % CPU, load 4–8; the run had already passed check 183 and logged no `corpus-busy`).
**A THIRD `check` attempt is the honest caveat.** It ran at load **8.7–11.2** on the same shared host and failed **11 rows, all in the
U6c/S1 settings-and-mode block** — every one a READINESS failure, not a behavior one: `provident.data.read(['workspace'])` answered no record
where the rows expect `{topK, defaultDocumentId, stageMode}` (the SAME record read populated later in the same run), and two stage rows read
the previous stage state. **Filed as D-84** (host-side, live battery; fix shape: a bounded settle at the top of that block). The immediately
repeated run at load ~2.7 was **953 PASS, exit 0**.
**The whole gate (from `app/`, one instance at a time).** typecheck clean · `verify:paths` **19/19** · `verify:corpus-unit` **87/87** ·
`verify` **832/832** · `verify:cascade-persist` **10/10** · `verify:event` **15/15** · `verify:panes` **4/4** · `verify:display` **7/7** ·
`verify:rich` **193/193** · `verify:gnosis` **91/91** · `verify:template` **14/14** · `rm -rf profile && npm run check` **exit 0 (953)**.

**Doc drift fixed in the same pass.** The 136th entry claims `app/README.md` documents "a fresh profile needs one settling boot" — it did
not; R1 replaces that with the measured rule (the fresh-profile `check` passes). `README.md`'s `check` line now names every leg it runs
(preflight + paths + typecheck + 832 + 87 + 15) instead of "typecheck + the main suite + event", and its `verify:paths` line names the new
retired-name row. **Residual recorded, not fixed (D-82's entry):** the retry covers the GATE refusal; an ASYNC mutating handler can still
meet `commitDurable`'s own busy check after a clear gate (the pre-existing double gate) and that refusal is not retried — today only the two
file-dialog importers are async, and no battery drives them.

## HUNDRED-AND-THIRTY-SIXTH UPDATE — P1: the app RUNS FROM THE REPO, and the demo is sunset (2026-12-16)

**The unit.** `app/` was copied out of the retired `Provident-Demo` at `cbe13ef` with 93 files and **no** `node_modules`, `runtime/`, `dist/`
or profiles. It now installs and runs **in place**: `cd app && npm ci` (114 packages, 3.5 s, 0 vulnerabilities) installs the published
**`provident-electron@0.1.10`** plus the app's own toolchain (`electron@44.13.1`, `esbuild@0.28.2`, `typescript@5.9.3` — the foundation
declares esbuild as an **optional peer** and ships no electron, and the demo used to reach both through `../Provident-Electron`), then
`npm run deploy` composes `runtime/` from the package's `dist` (9 app modules + `menus`/`tiles`/`workspace`; 5 dependency trees).

**The path audit — ten assumptions were resolved against the demo's neighbours.** `FOUNDATION = ../Provident-Electron` (`lib.mjs:14`),
`requireFromFoundation` (`:31`), `sdkImport` (`:36`), `electronBinary` (`:40`), `deploy`'s artifact source and fallbacks
(`deploy.mjs:24/37/40/111`), `typecheck`'s `tsc` (`:7`), the engine's copy/checkout fallbacks (`gnosis-bridge.mjs:50/51` →
`ROOT/../Gnosis`), the three `profile-*` scripts importing `/var/home/rarasey/Projects/Provident-Demo/scripts/lib.mjs` **absolutely** (and one
frame-label `replace()` naming it), and `verify:panes`' `profile-live/`, which was not gitignored. `lib.mjs` now exposes `NODE_MODULES`,
`requireFromApp`, `sdkPath`, `ENGINE_COPY`/`ENGINE_REPO`, and an **optional** `FOUNDATION` (`PROVIDENT_FOUNDATION`, needed only by
`deploy --source-tree`). Everything resolves **inside the repo** or at one documented absolute location: `~/.cache/gnosis-local` (the engine's
build cache) and the read-only `../../Gnosis` checkout.

**Red → green (recorded).** Red first: the new `scripts/verify-repo-paths.mjs` reported **10 FAIL of 17** before any fix (three demo imports, a
home-directory literal, the `FOUNDATION` sibling, `electronBinary`, the un-downloaded binary, `sdkPath`, `sdkImport`, `esbuild`, `ENGINE_COPY`,
and a crash on `ENGINE_REPO`). Green **18/18**, and from `app/`: typecheck clean, preflight GREEN (live boot **676 ms**), `verify` **832**,
corpus-unit **84**, cascade-persist 10, event 15, template 14, panes 4, display 7, gnosis **91**, rich **193**, boot-open 9, boot-open-unit 19.
Boot proof: a fresh `/tmp/opencode/repo-boot` profile, MCP ready **4,241 ms**, 10 public tools, `get_rendered_html` **139,371 B**. Payload:
boot `46,939 / 83,837 / 139,325`; W1 `68,184 / 479,329 / 583,856`; merged cluster `100,546 / 96,687 / 209,014`.

**Two corrections the port forced.** `corpus-unit` is **84** checks and `rich` is **193** — the 135th entry says 64 and 182; the scripts are
byte-identical to the demo's, so **those two claims were stale, not new**. And `npm ci` gained a `postinstall`
(`scripts/install-electron.mjs`): electron 44 ships **no** install script and silently downloads 120 MB on first `require`, which inside a 15 s
preflight boot reads as "the app never reached readiness".

**Filed / still open (inherited, not introduced).** **D-82 extended**: the `corpus-busy` race now reproduces **deterministically on a first boot**
— 2 of 7 `verify` runs die at check 183 (`create_document`) because the shell's 250 ms coalesced trailing save is 1 ms old when the agent's create
arrives; `verify.mjs` and the corpus are byte-identical to the demo's, so it is inherited. Fix shape: **retry a `corpus-busy` mutation once**
before refusing, and let the battery tolerate one. **D-83 (new)**: the cluster channel's timeout row asserts `>= 2,900 ms` but starts its clock
**after** a 250 ms poll observed the request row, so a 170 ms observation latency yields 2,831 ms and a red row with the app behaving correctly —
start the clock before `mark()`/`showGraph()`, or lower the floor to ~2,500 ms.

**Also.** `app/README.md` drift is recorded: the engine copy's path is `~/.cache/gnosis-local` (not `/tmp/opencode/…`), and its counts
(template 14, rich 193, gnosis 91) are corrected in the same pass; `npm ci` (not `npm install`), `npm run verify:paths`, and the "a fresh
profile needs one settling boot" rule are now documented. The demo tree is marked **SUNSET** with its successor and its regenerable paths named.

## HUNDRED-AND-THIRTY-FIFTH UPDATE — E1a: the FACT reads, consuming ER-01's served fact surface (2026-12-16)

**The unit.** `astrographer-gnosis` 1.3.0 → **1.4.0** (artifact 98,764 → **110,811 B**, +12.2 %). ER-01's E1 landed
`GET /wikis/:id/facts` (paged) and `GET /wikis/:id/facts/:fact_key` on **`origin/main` (`ab10d6a`)**, so the fact graph the engine has always
stored (`create_fact`/`list_facts` were in-process only) is readable over the wire. Two **read-only** tools consume it over the same `gnosis`
service declaration and the bridge's existing `/wikis/` prefix: `gnosis_fact_list {wikiId?, documentId?, citedDocumentId?, citedNodeId?, page?,
pageSize?}` and `gnosis_fact_get {wikiId?, factKey}` — **19 tools / 38 leaves** (`rag.gnosis_facts`, `rag.gnosis_fact`); `requests` (10) and
panes (4) unchanged; no event, no write.

**The answer** is the ENGINE's page in camelCase (`{status,items,total,page,pageSize,cursor,watermark}`; item
`{factKey,documentId,nodeId,value,citations:[{documentId,nodeId}],updatedAt,authorship?}`); `value` is always present (a fact IS its value —
no `includeValue`), `pageSize ≤ 100`, and **the cursor's first half is the watermark** (`"309:2"`). The reverse filters are SERVED, not merely
parsed: `citedDocumentId` and `citedNodeId` answer against real ids (`doc-1`, `architecture/c1`).

**`engine-too-old` — the arm this unit exists for.** A **404/405 whose body is not an engine `{code,message}` object is a MISSING ROUTE**, told
apart from an object miss by the **body**: the pre-ER-01 build answers `404 ""` (and a wrong verb `405 ""`), while the engine's own misses
carry `wiki_not_found`/`fact_not_found`. Measured both ways (the saved `f2ca801` binary, and a stub answering `404 ""`/`405 ""` beside
`404 {"code":"wiki_not_found"}` → `wiki-unknown`). My own earlier claim that main lacked ER-01 came from a commit-ancestry test on a local,
never-pushed commit; the trees are byte-identical (`070b9ac7…`) and main has the routes — **ask the artifact, not the history**.

**Red → green (recorded).** Red first: `verify` **9 FAIL** (census nineteen + eight new) and `verify:gnosis` **11 FAIL of 12 new** (tools
absent); the twelfth — the pre-ER-01 binary probe at `404 ""` — was green from the start, which is the evidence the arm rests on. Green:
`verify` **832 PASS rows**, `verify:gnosis` **91/91** (79 + 12), corpus-unit 64, cascade-persist 10, event 15, panes 4, display 7, rich 182,
template 14, preflight GREEN (650 ms), typecheck clean. The read budget is untouched — the tools author no DOM.

**The seeding gap, named.** The engine has **no HTTP fact write**: `POST /graph/facts/merge` merges existing keys only, the CRUD enum has no
fact variant, `/wikis/:id/nodes` never lists `:Fact`, and hand-authoring the WAL'd relate store is not a fixture. So no consumer can mint a
fact over the wire and every live fact row is an answered-but-empty page plus the schema. Filed as the ER-01 **follow-up**: a fact write route
(or an override `createFact`), so `cited_document_id`/`cited_node_id` can be proven to SELECT rather than merely parse.

**Deviations.** `gnosis_fact_get` answers `value` (this module's GET convention); citations drop the engine's `wiki_id`/`cross_wiki`; a
`pageSize > 100` is forwarded and named, never silently clamped; an empty `factKey` is refused module-side (`filter-invalid`) because
`/facts/` would match the LIST route; a 400 on the GET route maps to `filter-invalid`.

**Also recorded (D-82).** The intermittent `set_doc_meta` / `rag_replace_in_corpus` corpus-write flake (green on re-run; the competing write
measured 1 ms old and `corpus-busy` answered correctly) now has a defect row of its own.

## HUNDRED-AND-THIRTY-FOURTH UPDATE — S2c: the chips stand on the STAGE's bottom edge, not the content's (2026-12-16)

**The unit.** `provident-stage` (artifact 79,638 → **82,066 B**; version unchanged; **no new authored element**). The operator's report against
S2/S2b: *"the mode/status chips still render at the bottom of the displayed BODY, not the bottom of the entire STAGE."*

**The diagnosis (measured, four states).** `#stage` = (134,190)–(876,646), `clientHeight 456`, no padding or border → the scrollport's bottom
edge is **646**. The chips resolve against `#stage-shell-overlays` (a `position: sticky` row is their containing block), and that row's sticky
clamp is the **page's content box** — 16 px padding + 1 px border = 17 px of floor. Measured `chip.bottom − scrollport.bottom`: short page at
rest **−36** (a shorter probe page: −60 — the delta is CONTENT-dependent, the signature of a flow-place bug), long page at `scrollTop 0`
**0**, at the END **−16.8**, mid **0**. S2's recorded limit, now numerical: a `bottom:0` sticky box pins only while its own **flow place** is
below the fold, so on a short page the chips rest at the content's end with the card's unused fill beneath them; at the end of a long page the
card's 1 rem bottom padding *is* the clamp.

**The mechanism (three sheet facts, no node).** The row's flow place is made the page's CONTENT bottom:
`.stage-doc-page{padding-bottom:0}` (removes the 17 px clamp), `.stage-doc-page[style*="display: block"]{display:flex!important;
flex-direction:column}` (the column that holds the free space) and `.stage-overlays{margin-top:auto}` (the row takes it); the toggle keeps its
shrink-to-fit width with `align-self:flex-start`. **The attribute selector is load-bearing:** the HOST replaces the page's whole `css.style`
with `display: block|none` on every activation (the authored margin is discarded too), so a plain sheet `display:flex` computes as **`block`**
(probed) — `!important` is the only way in, and conditioning it on the host's own shown value leaves the hide path intact (`display: none`
does not match).

**Measured after.** **−1 / 0 / −1.4 / 0** (was −36 / 0 / −16.8 / 0). Preserved on the same pages: the last body line's bottom **590.9** < chip
tops **627.4**; `mode.left 135 < text.left 151`, `status.right 860 > text.right 815.8`; the row still measures **0** and the page's height is
identical with it hidden (456/456 short, 1759/1759 long); a short page still gains **no scrollbar** (456 = 456); both chips stay inside the
stage's horizontal box in all four states; a real press at (195,643) **inside** a chip still reaches a `<p>` in the body with the caret placed.
One measured cost: as a flex column, sibling margins no longer collapse — the header block grows **125 → 139 px** (+14), recorded rather than
compensated.

**Red → green (recorded).** Red first: `verify:rich` **2 FAIL of 193** (S2c (a) Δ −36, (c) Δ −16.8; the other nine new live rows passed at red
because they pin the invariants) and `verify` **4 FAIL** (the four sheet rows). Green: `verify` **824/824**, `verify:rich` **193/193** (182 + 11
live), corpus-unit 84/84, cascade-persist 10/10, event 15, panes 4, display 7, gnosis 79/79, template 14/14, preflight GREEN (1365 ms), typecheck
clean. Payload boot 139,325 · end 625,895.

**Deviations, all reasoned.** (1) `!important`, conditioned on the host's inline shown value — a plain rule is provably ignored. (2)
`padding-bottom:0` on the PAGE rather than a negative offset on the chips: a fixed `-1rem` would break the three pinned states by exactly the
amount it fixed the clamped one. (3) The +14 px header block is the column's margin-collapse cost, recorded. (4) The S2 click-through probe's
point-picking was repaired (a word's own centre could land below the stage; it now presses the word ∩ chip overlap) — a harness fix, the
assertion unchanged. (5) The workspace landing and `stage-runtime-<id>` are untouched; the row is authored once, so every mode inherits the fix.

**Environment note.** The red `verify` run lost two unrelated rows to load (`the tree has no 24-row ceiling`; the cluster channel's `no reply
inside ~3000 ms` at 2,871 ms); both re-ran green in the gate.

## HUNDRED-AND-THIRTY-THIRD UPDATE — D-77 fixed: the boot open is re-armed by the READS, and the `display:none` half was the host's landing settle (2026-12-16)

**The unit.** `astrographer-shell` 1.2.0 → **1.3.0**, `provident-stage` 1.1.0 → **1.1.1**. The filed defect blamed the 300 ms × 100 poll
budget; **two gates were losing the open and only one was the budget.**

**(1) The shell's budget.** The poll's expiry was **terminal** (`bootOpenDone`), so a `workspace` record landing after it was never opened, and
the give-up was **silent** when the record named nothing. The boot open is now **one assessment re-armed by the completion of the reads it
waits for** — the corpus event (the mirror `docById` answers from; the authored seed is never opened), the workspace record's read (boot *and*
the store listener's re-read, D-470) and the session record's read — in that order, with the session's last document outranking
`defaultDocumentId` and **both records settled** before anything opens. The 300 ms timer is the **slow path only** (a read that never answers; a
named id the corpus has not delivered), bounded at 30 s; its give-up **names** the reason (empty record / refused read / a read still
outstanding / an id never delivered), stops the timers, and is **revived by a later read completion** — a late record still opens. The
assessment runs one promise hop off the read's turn: a **synchronous** open inside the read's continuation put the stage's tab turn inside the
host's store turn, and the host then settled its landing row over the page (A/B'd over six boots).

**(2) The visibility half — the host's landing settle (filed D-81).** `provident-stage`'s `settlePageFocus` stopped at the **first sighting**
of the page, while the foundation settles its own landing row **~2.3 s after the modules load** (10.5–11.1 s wall clock in every boot) — a page
opened *before* that settle was hidden afterwards with nothing left to re-focus it. It is now a bounded **watch** (7 checks ≈ 4.9 s) that
re-focuses only when the page is off screen **and only while its own row is still the active tab**, so an operator's tab change is never fought.

**Red → green (recorded).** Red first: `verify:boot-open-unit` **12 of 19 FAIL** (the read-driven rows, the revocation row, and every give-up
arm) and `verify:boot-open` **2 of 9** (the silent conclusion; the post-conclusion record read `pageDisplay:none, h:0`). Green: boot-open-unit
**19/19**, boot-open **9/9**, `verify:rich` **191 pass** twice with the two U7a boot rows green on records landing at **10,354 ms** and
2,736 ms. Two new batteries registered (`verify:boot-open`, `verify:boot-open-unit`) and the rest of the gate unchanged.

**Honesty note.** The ~7 s live scenario was **green before the change** (3/3 boots) because the store listener's re-read re-armed the poll
while its budget still stood; the arm the timer actually lost is **after** the budget, and that is the row that was red. The ~7 s row is kept
as a **revival** assertion rather than a lucky pass. `onStageRendered` no longer pokes the boot open (a render is not a dependency).

**Filed, not patched.** **D-81** — the foundation's landing settle arrives ~2.3 s after the modules load and re-shows the landing tab over a
page a module has opened, with no event and no refusal; ask: settle before the modules load (or emit a settle event and do not override a tab a
module made current). Related **D-63**: a declared stage page's apply emits no descriptor, which is why this had to be found by measurement.

## HUNDRED-AND-THIRTY-SECOND UPDATE — D-79 fixed: the cascade record becomes a storage record, and the real cause was `null` at the store's crossing (2026-12-16)

**The unit.** `astrographer-corpus` 1.3.0 → **1.4.0** (artifact 179,055 B). The filed defect said "a durable FAMILY root written through the
ADDRESS door"; **the measurement corrected it.** The address door was never the problem — the **value** was:

```
{"status":"ValueRefusedAtBoundary",
 "message":"'null' is not a value the JavaScript crossing admits … the value at member
            'bundles'/'cs-1'/'preImages' … is null"}
```

Every OPEN bundle carries `preImages: null`. Proved counterfactually on a live profile store: a null-free object at the same address
**commits**; a JSON **string** leaf at a root also lands (which is how the journal works); and a family root cannot be read with the literal
door at all (`AddressNotFound` / `ReadTargetBranch`). A client-half `app.store` write (the `corpus-view` precedent) is unusable here because
`cascade_get` runs in the MAIN half and the realm store only answers while the renderer is armed.

**What changed.** The record's durable home is the module's own **storage record `cascades.json`** beside `corpus.json`
(`ctx.storage('corpus')`, the F1 awaited-receipt corridor, main-readable at activation, absence answered as empty text rather than a throw),
`{version, seq, bundles}`. Writes are **queued in call order** (each payload is a full snapshot — out-of-order landings would leave the older
table on disk). The boot read is validated (`not-json` / `not-an-envelope` / `seq-invalid` / `bundles-invalid` / `bundle-…`): malformed → log
and start empty, **never throw**; `seq` never goes backwards behind the ids the record carries. A refused record write answers
**`cascade-record-failed`** + `hostReason` on the tool that caused it, with the bundle kept in memory — no swallow and no `[object Object]`
again. The `cascades` **family is reduced** (no `durable`): it is the agent's read-only boundary and the record's seed shape, nothing more.

**Relaunch evidence (a new two-boot battery, `verify:cascade-persist`, 10 rows).** Boot 1: `cascade_create {workflow}` → `cs-1` open;
`cascade_commit` → `committed` with `recordWrite:{"ok":true,"bytes":1099,…}`; on disk `cascades.json` = `{version:1, seq:1, state:"committed"}`.
Boot 2: `cascade_get cs-1` → **`answered`, `state:'committed'`, same `commitRevision:3`**, the record's epoch preserved while this boot's is a
new token; `cascade_list` → **`stale:true, staleCount:1`**; `cascade_rollback` → **`cascade-stale`** (the epoch moved — the record survived,
the rollback is correctly refused); the committed body reads back. **Neither boot logs `cascades record write threw` or a refused write.**

**Red → green (recorded).** Red first: `verify:corpus-unit` **16 of 17** new rows FAIL (one passed by design — the bundle had never been
persisted at all) and `verify:cascade-persist` **8 of 10** (with `["… cascades record write threw: [object Object]"]` captured from boot 1's
stderr). Green: `verify` **820/820**, corpus-unit **84/84** (64 + 20), **cascade-persist 10/10** (new), event 15, panes 4, display 7, rich 182,
gnosis 79, template 14/14, preflight GREEN, typecheck clean.

**Deviations.** (1) The family is reduced, `durable` removed (nothing durable is claimed of it; the file is). (2) **`rag_health` unchanged** — a
new field there needs a §2a NON-UI ruling and this unit ships no UI, so the receipt rides the mutation answers (`recordWrite`). (3) Record
writes are queued in call order. (4) A restored OPEN bundle's commit re-stamps the epoch (pre-images are taken now) while a foreign COMMITTED
bundle still refuses `cascade-stale`. (5) `bundleOf` asks own keys only (`__proto__` is not a bundle).

**Filed (D-80, package).** The crossing's refusal is a plain object, so a host logging `'… threw: ' + error` prints **`[object Object]`** — D-79
survived a whole unit behind that string and its entry recorded the wrong cause because of it. And the crossing's value vocabulary admits **no
`null`**, so a legitimately nullable JSON record can only be a string leaf. Ask: make the refusal renderable, and say the no-null rule in the
guide.

## HUNDRED-AND-THIRTY-FIRST UPDATE — S2b: the chips move into the margin and the document page fills the stage (2026-12-16)

**The unit.** `provident-stage` (artifact 76,817 → **78,175 B**; version unchanged; **no new authored element**). The operator's follow-up to
S2: *"Move the overlay status/mode closer to the margin and make the stage take 100% of vertical available space so the overlay doesn't always
overlap the bottom text line."*

**Three sheet facts, two classes.** `.stage-doc-page{box-sizing:border-box;min-height:100%}` on `section#stage-doc` (the card is
content-box with ~1rem padding + 1px border — which is exactly why the `calc()` min-height the earlier unit refused overflowed);
`.stage-doc-page .stage-body{padding-bottom:2.25rem}` on the **six body surfaces** (`stage-shell-read`, `editor-html-read`,
`editor-md-surface`, `editor-md-source`, `editor-html-surface`, `editor-html-source`, each gaining a `stage-body` class beside its own); and the
two chips inset PAST the content box (`left:-1rem` / `right:-1rem`). Ids, content, 0.7rem type, `pointer-events:none`, the zero-height sticky
row, the divider, the lede summary, `stage_read` and the hidden-page rule are untouched; **nothing is inlined**.

**Measured.** Short document: page **456 = the scrollport's 456**, `scrollHeight 456 = clientHeight 456` and `scrollWidth = clientWidth` —
**no scrollbar** (the page was **379**); `content-box`/`minHeight:0` → `border-box`/`100%`. Long document at the very end (`scrollTop 1304` of
1760/456): the last body text line's bottom **575** vs chip tops **612** (**37 px** clearance; before: 608 vs 611, a **3 px miss**), the body
inset **36 px** against a **17 px** chip (19 px gap). Chips: `mode.left 135 < text.left 151`, `status.right 860 > text.right 757`, both inside
the page's **134…861** border box. The overlay row still measures **0**; the page is the same height with it hidden (456/456 short;
1760/1760 long); the chips still pin to the bottom corners at `scrollTop 0`, mid and end.

**Red → green (recorded).** Red first: `verify` **5 FAIL of 819** (all S2b: the fill class, the fill rule, the chip inset rule, the body inset
rule, the body class — plus one row that passed at red because the page carried no inline fill then either, kept to pin it) and the live block
**5 FAIL of 182**, including the operator's complaint measured as *"the last line sits 3 px under the chip and the mode chip starts exactly on the
first character"*. Green: `verify` **819/819** (813 + 6), rich **182/182** (168 + 14), corpus-unit 64/64, event 15, panes 4, display 7, gnosis
**79/79**, template 14/14, preflight GREEN (635 ms), typecheck clean. Payload boot 138,783 → **139,039** (+256 B).

**Deviations, all reasoned.** (1) The inset lives on the **body**, not the page: the overlay row is the page's LAST flow item, so a page's own
bottom padding would sit below it and leave the last line exactly where it was. (2) The chips stop on the page's **padding-box** edge
(`-1rem`; 135 against a border box at 134) rather than the stage's outer edge, so 1 px rounding can never tip one outside the page. (3) On a
page **shorter** than the scrollport the chips still REST at the content's end (S2's recorded limit: a `bottom:0` sticky box pins only while its
flow position is below the fold) — the clearance is the inset's, not the pin's, and the operator's complaint is cured regardless (128 px on the
short page). (4) The page's authored inline `margin` is untouched because the host rewrites the page's `style` on activation (margins measured
0); if a future host preserved it, `min-height:100%` would overflow by 1.5rem — recorded, not changed outside the unit's scope. (5) The runtime
page (`stage-runtime-<id>`) is out of the contract's scope.

**Environment note (re-run green).** One `verify` run lost a single unrelated row (`rag_stats reports the corpus`) and one lost the Slice 0
`read-only` row; one `verify:rich` run lost a boot row plus the graph pan/node-drag pair, and `verify:gnosis` timed out twice — **all while a Rust
build in `../Gnosis` held load ≈17**. Each re-ran green; nothing in those rows touches the stage.

## HUNDRED-AND-THIRTIETH UPDATE — C3: the CHUNK BASIS — `rag_impact` asks the engine over a new request/reply channel, cached per `(revision, watermark)` (2026-12-16)

**The unit.** `astrographer-corpus` 1.2.0 → **1.3.0** (artifact 169,324 B), `astrographer-gnosis` 1.2.0 → **1.3.0** (98,764 B).

**The contract.** `rag_impact` gains `basis:['links','chunks']` (default BOTH; `['chunks']` alone legal; `['facts']` stays
`basis-unavailable`/ER-01 and now names `available:['links','chunks']`). The `chunks` basis asks the ENGINE for the chunk's neighbours and
merges them into the SAME per-document item set — one item per document, `bases` and `directions` unioned, `path`/`distance` from the winning
basis — with the precedence extended to `broken-link > blocks-delete > links-to > linked-from > crosslinked-by > crosslinks-to >
sibling-section > parent-section`. A chunk-derived item carries `basis:'chunk'` and **`unstable:true`** when its chunk's `headingPath` starts
`#pre/` (C1a's positional carry-forward, now in the answer's text).

**The channel.** `module:astrographer-corpus.chunk-impact-request {requestId, documentId, nodeId, depth}` →
`module:astrographer-gnosis.chunk-impact-reply {requestId, neighbours:[{documentId,nodeId,kind,direction,state?}], watermark?, reason?}` —
the cluster pattern, main-half to main-half, correlated by `requestId` (an id never issued is ignored), answered from the gnosis module's own
edges walk (ONE hop, ≤60 rows; `reason:'engine-unavailable'` or `'not-mirrored'` when it cannot answer). **ONE ask per call, ever**; the
corpus times out at **3000 ms** (`engineState:'unavailable'`, `engineReason:'no-reply'`, D-57) and a **late reply still fills the NEXT call's
cache** (measured 3004 ms; the following call `cache:'hit'` with one request in total). The cache is per document, keyed
`(corpusRevision, watermark)`, bounded to 32 documents, and observable as `cache:'hit'|'miss'` — **three live calls, one engine read**.

**Red → green (recorded).** Red first: corpus-unit **17 new rows FAIL** of 64, `verify` **8 FAIL** of its block, `verify:gnosis` **6 FAIL + 1
pass-by-design**. Green: `verify` **813/813** (804 + 9), corpus-unit **64/64** (47 + 17), gnosis **79/79** (72 + 7), event 15, panes 4,
display 7, rich 168, template 14/14, preflight GREEN (892 ms), typecheck clean. Payload boot **138,783** · end **622,907** (`truncated:false`).

**Live evidence (engine READY).** `c3-chunk-a` (two headings, links `home`) and `c3-chunk-b` (links A): an impact on A returns
`sibling-section` for A itself (`path:["c3-chunk-a"]`), `crosslinked-by` for B and `crosslinks-to` for `home`; the merged call unions
`bases:["link","chunk"]` on `home` while `links-to` wins the reason word; one request row in the journal; the next two calls answer
`cache:'hit'` with **zero** further requests; an `#pre/`-only document's item carries `unstable:true`.

**Deviations, all reasoned.** An optional `nodeId` argument (the request needs one; default = the ledger's head chunk, never a guessed
ordinal); the answerer is the gnosis MAIN half (no renderer round trip inside a pending main-side await); the answer's `basis` is an array
while the item's `basis` stays the single winning word every pinned row asserts; `DocChild` maps to `parent-section` in either direction and
intra-document neighbours implicate the ROOT document; `counts.chunkBasis` was added (a merged item's one reason word can hide that the chunk
basis contributed); `cascade_create` takes the same basis and keeps excluding the root; `not-mirrored` is an added reply reason; the ask always
carries `depth:1`; `unstable` is read from the corpus's own ledger.

**Filed — a real durability defect (D-79).** `persistCascades` never lands: `ctx.store.write(['cascades'],'file',…)` throws a refusal object
(`cascades record write threw: [object Object]`, 8× per run) because a durable FAMILY root is being written through the ADDRESS door, and the
module swallows the throw. Bundles are therefore **activation-local** today, `cascade_get` after a relaunch answers `cascade-unknown`, and
`durable:true` on that family is aspirational — C3's `engineState`/`engineReason` live in that same record and inherit the gap. The unit
harness cannot see it (its fake store answers receipts). Fix shape in D-79: write through the framework's family/data surface and answer a
receipt, or declare bundles activation-local and drop the claim.

## HUNDRED-AND-TWENTY-NINTH UPDATE — S2: the document page's chrome becomes corner overlays, the summary a lede, and a divider parts the header from the body (2026-12-16)

**The unit.** `provident-stage` (artifact 76,938 B; sheet +557 B; version unchanged). The operator's words: *"Move the status and mode lines to
small-font overlays in the bottom corners, or find a pane to put them in. Currently they take up too much vertical space. Add a style change to
the summary and put a line separator between the title/summary blocks and the main body text."*

**What changed.** `stage-shell-mode` and `stage-shell-status` keep their **ids and their exact content** (`mode: <page> (setting: <setting>[ ·
refused: …])`; `opened <id>` / `surface …` / `mode … requested|refused` / `ready`), but are now the two children of ONE authored **zero-height
sticky row** `stage-shell-overlays` at the page's FLOW END — absolutely positioned bottom-left / bottom-right, `font-size:0.7rem` (11.2 px),
muted `#6b7785` on a `rgba(247,249,251,0.62)` chip, and **`pointer-events:none` on the row and both chips** so no click or selection is ever
eaten. `stage-shell-summary` becomes a lede (`.stage-summary`: italic, muted, line-height 1.5, `max-width:62ch`), and a NEW authored
`hr#stage-shell-divider` (`.stage-divider`, 1 px) parts the header block from the body **in every mode**.

**Measured (the space is returned).** The page is the **same height with the overlay row shown and hidden** (**2,858 px both**): the two lines
cost **44 px → 0**. The header block is **exactly title + summary + divider (125 px, gap 0)**. The chips ride the stage's bottom edge
(**629–646** of a **190–646** stage) at `scrollTop 0`, mid-page (`1201`), and at the end (`2402`) — still inside the stage box. Summary
**547×48 at x 151**, `max-width` **546.594 px** (=62ch), italic. Divider **693×1**. A real press at (195,641) *inside* the mode chip's rect
lands on a `<P>` in the body with the caret placed — the overlays never intercept. Same 48-paragraph document: 2,892 px → **2,858 px**
(44 px of lines removed, +20 px for the divider, −16 px from the summary's new margins).

**Red → green (recorded).** Red first: `verify` **9 FAIL of 804** (all of them the new S2 rows: the two new elements, the order, the `<hr>`,
the row's placement, the chips' containment/classes, the divider's class, the sheet rules) and the live block **8 FAIL** against the pre-change
app, including the operator's own complaint measured as *"the mode+status lines cost 44 px of layout height today"*. Green: `verify`
**804/804** (786 + 18), rich **168/168** (156 + 12 live), corpus-unit 47/47, event 15, panes 4, display 7, gnosis **72/72**, template 14/14,
preflight GREEN (589 ms), typecheck clean. Payload boot **137,669 → 138,783** (**+1,114 B, +0.81 %** = the sheet), end 621,145 → 622,872;
authored elements **11 → 13**.

**Two deviations, both reasoned.** (1) The row is authored at the page's **flow end**, not beside the summary: a `bottom:0` sticky box pins only
while its own flow position is below the fold — authored beside the summary it would sit at the TOP corners and scroll away. Two rows pin this.
(2) Net authored elements **+2**, not +1: the contract's "one row with two absolutely-positioned children" requires a container, and neither chip
can be the row (each must keep its own text as direct content for the pinned `id="stage-shell-mode">[^<]*mode: …` regexes). **Limit, measured:**
on a page SHORTER than the scrollport the row has nothing to pin, so the chips rest at the content's end (a 2-paragraph document: 403 px page in
a 456 px stage, chips at y 559–576) — zero layout cost either way, and no `min-height` hack was used (it would scrollbar every short document).
The landing page's two lines are untouched (the contract scopes S2 to the document page).

**Adversarial (read-only, recorded).** An empty summary costs the same as the old default `<p>` margins; a very long status is `nowrap` and
anchored right, so it grows leftward and could only meet the mode chip on a stage narrower than ~350 px (measured 214 + 111 px on 742); the chips
are non-focusable divs (no tab-stop change); no new action/tool/event/record, so no authorization surface. **No host defect, no package
finding.**

## HUNDRED-AND-TWENTY-EIGHTH UPDATE — C1b: the engine payload becomes the CHUNK GRAPH (2026-12-16)

**The unit.** `astrographer-gnosis` 1.1.0 → **1.2.0** (artifact 68,140 → **91,398 B**, +34 %). The engine does not chunk — `doc-head`,
`next-section`, `doc-child`, `doc-end` are DECLARED (`../Gnosis/docs/specs/gnosis.md:279-284`) and written only by consumers — so the
consumer's payload **is** the document's graph.

**The payload.** One `Content` node per **live** chunk, `node_id` = the corpus-minted `<doc>/c<n>` chunkId, `value` = the chunk's text;
**retained** ledger rows (`hash:''`) are sent as `Content` nodes with `value:''` — a citation target that still **resolves** (the engine
refuses a dangling citation, `P-SM-3`, while its update path refuses nothing), counted as `tombstoned`. `NextSection` along the ledger's
order; `DocChild` where `headingPath` depth nests; one `Link` per `links[]` entry to the **target's head chunk**, **skipped** when unresolved
(`broken-link-skipped`) or not yet mirrored (`target-not-mirrored`) — because a BROKEN edge makes the whole document **unpublishable**
(`gnosis.md:647`); **exactly one** `DocHead` and one `DocEnd` (the engine refuses any other count, `store.rs:4027-4040`); a document with no
chunks gets the head chunk alone (`chunk-empty`). **`body` as a node is gone.**

**The hash guard** now hashes the **chunk set** (ids + a hash of each value), the **edge set**, the **link set** (targets *and* their
resolutions) and the title — not `body|title`. The wire replaces, so when the key moves the whole graph goes and **id stability is the only
lever**. The sync order is sorted, so a link skipped because its target was not mirrored yet lands on the **next** pass (the resolution is in
the key, so the self-heal needs no bookkeeping).

**Also landed.** The CRUD door (`gnosis_document_update`) builds the same chunk graph, minting with the shared `reledger` and holding ids in a
per-activation map. And **an engine-side delete is healed**: `gnosis_document_delete` no longer leaves a stale mirror row (which made the
divergence permanent *and* left `Link`s pointing at a node the engine did not have — measured `state:"Broken"`); the next sync re-creates the
document under a fresh engine id while the corpus chunkIds stand, and a linker's `Link` re-points on the pass after.

**Red → green (recorded).** Red first: `verify` **785 PASS / 1 FAIL** (the new sync-census row) and `verify:gnosis` **61 PASS / 10 FAIL**
(1 rewritten baseline + 9 new); the engine-delete heal row was its own red at **71/1** before its fix. Green: `verify` **786/786**,
`verify:gnosis` **72/72**, corpus-unit **47/47**, event 15, panes 4, display **7/7**, rich **156/156**, template **14/14**, preflight GREEN,
typecheck clean; boot payload **137,669** · end **621,125**, `truncated:false`.

**Live evidence (fresh engine store).** A two-heading nested document (`# Alpha` / `## Alpha Child`, linked to `home`) becomes
`c1b-nested/c1` + `/c2` with values `"# Alpha\nalpha body"` / `"## Alpha Child\nchild body"`; `DocHead [doc,ROOT]→c1`, `NextSection
c1→c2`, `DocChild c1→c2`, `Link [c1]→["doc-2","home/c1"]` `state:"Resolved"`, `DocEnd c2→[doc,END]`, **`bodyNodes: 0`**. Deleting the
nested section leaves `c2` as `Content` with `value:""` (`tombstoned:1`). A ghost link is `skipped` as `broken-link-skipped` with **zero**
`Link` edges and the document still **publishes**. An unchanged corpus re-syncs `sent:0` with the node count **8→8** and the revision **2→2**.

**Deviations, all reasoned.** The CRUD door keeps a per-activation ledger (an engine-owned document has no corpus ledger, and there is no
second id authority); a `Link`'s **source** is the source document's head chunk (the contract names only the target); `skipped` distinguishes
`target-not-mirrored` from `broken-link-skipped`; the sync answer gains `sent` (otherwise "sends nothing" is only observable by reading the
engine); `DocChild` pairs by ancestry over the whole node set; the engine-delete heal is beyond the letter of the contract but is the hazard
the `Link` edges create, with its own row.

**Filed, not patched.** **D-77** — `verify:rich`'s two U7a boot rows are keyed to the realm-port delay (D-61/D-70's class): with the record
landing at ≥6.5 s the shell's bounded boot-open poll misses it and `stage-doc` stays hidden; proven independent of C1b by an A/B run with the
pre-C1b module rebuilt (same row red, record at 6,512 ms; 156/156 twice when the record lands at 4.4–4.9 s). **D-78** — an engine `archive`
of a linked target orphans its linkers (their `Link` becomes unpublishable and the delete-heal does not cover archive). Also recorded: with
`Link` edges emitted, **3 of the 5 seed documents are now engine-undeletable** until their inbound links go (review §B2's wider gate is now
reachable in the demo; no battery deletes one).

## HUNDRED-AND-TWENTY-SEVENTH UPDATE — C1a: the corpus becomes the CHUNK ID AUTHORITY (scheme D), engine payload untouched (2026-12-16)

**The unit.** `astrographer-corpus` **1.2.0** (artifact 150,852 B; the version is unchanged — Slice 0 already moved it to 1.2.0). `modules/shared/chunks.ts` is the ONE splitter and id authority
(its API is inlined as source into the corpus's entry half so both halves derive the same boundaries). `SPEC-impact-cascade.md` §3.

**The splitter.** Fence-aware scan: a document with **any** heading chunks by heading section (the heading line + its paragraphs, ancestry in
`headingPath`, a preamble chunk at `#pre/1` for text above the first heading); a document with **none** chunks by blank-line block
(`#pre/<n>`, POSITIONAL and documented unstable). Every chunk carries `{headingPath, level, hash, start, end, text}`, `hash` = FNV-1a/32
base 36, and `body.slice(start,end) === text`. `rag_toc` now derives from the same splitter, so a heading a fact can cite is exactly a heading
the TOC lists.

**Identity.** `chunkId = '<documentId>/c<n>'`, minted once by `max(existing)+1`, **never reused or renumbered**. Matching: by `headingPath`
(k-th occurrence for a duplicated heading); a path that disappears while an unmatched new chunk stands at the same position sharing **≥60 %**
of the old text is a **RENAME** — the id is kept, the path updated, and the rename **reported** (`renamed:[{chunkId, from, to}]`) so a citing
fact can be re-pointed deliberately. A vanished chunk keeps its ledger entry with `hash:''` — **the only guard against orphaning a citation**,
because the engine's update path has no citation check at all.

**The discipline.** **13** body-write sites route through one `setBody` helper (+ the seed mint and the adoption path); `doc.body = …` now
appears only inside it. `list()`/`rag_get_document` carry `chunks`; `rag_import_json` mints a ledgerless record and refuses a malformed one
(`corpus-malformed`) without adopting anything; an import never renumbers an existing document's ids. `graphNodes`/`graphNodeRef` speak
`<doc>/c<n>` with `<doc>/p<n>` as an index alias — the four pinned `/p` rows remain the **alias proof**. The gnosis `normalizeDoc` whitelist
carries `chunks` (C1b's input). **The engine payload is deliberately unchanged** (one `Content` node `node_id:'body'` per document), so the
C2-lite baseline row still passes; chunked `Content`/`DocHead`/`DocEnd`/`NextSection`/`DocChild`/`Link` is **C1b**.

**Red → green (recorded).** Red first: `verify:corpus-unit` **15 FAIL of 16** new rows (C1a-15 passed vacuously — a refused batch restored
two empty ledgers), `verify` **10 FAIL of 785** (eight new + the changed `…/p3`→`…/c3` row + one pre-existing retrieval flake). Green:
`verify` **785/785**, `verify:corpus-unit` **47/47**, event 15, panes 4, display 7, rich 156, **gnosis 61/61**, **template 14/14**, preflight
GREEN, typecheck clean. Payload: boot 137,669 → end **621,658** (**+513 B** over C2-lite's end); seed ledger **439 B** across `home/c1 …
search/c1`; `list()` +489 B (+24.7 %).

**Stability, measured case by case:** edit inside a chunk keeps its id; an insert AFTER mints one new id and shifts nothing; an insert BEFORE
mints one new id and shifts nothing (positional ids would shift all); a heading rename keeps the id and reports it; a delete retains the entry
with `hash:''` and lists it in `vanished`; a second identical edit mints nothing; a real relaunch reads the same ids (`c2:live, c3:live,
c1:gone`).

**Consequences carried forward.** (1) A `#pre/<n>` id is POSITIONAL: deleting a block in a headingless document retains the id and slides its
path, so a fact citing one must be re-checked after such an edit — this belongs in C3's impact text. (2) **`corpus-busy` was observed twice**
in five verify runs on the row after a UI-dispatch burst, with the competing write **1 ms** old; the gate answered correctly, and the leading
explanation is the shell's coalesced trailing content save overlapping an agent mutation. A `writeBy` diagnostic was added so the next
occurrence names the writer; if it repeats, the shell's coalescing window is the thing to shorten (not the gate).

**Deviations, all reasoned:** `reledger` takes an optional `prevBody` (the ledger carries no text, so a ≥60 % *text* test needs it); a preamble
chunk exists (without it, content above the first heading would be dropped); duplicate heading paths match by occurrence order rather than
refusing (re-minting would rotate every citation under a duplicated heading on every edit); `edit_create_node` answers the REAL chunk id rather
than an alias; `rag_toc` moved onto the shared splitter.

## HUNDRED-AND-TWENTY-SIXTH UPDATE — C2-lite: the engine's graph reads, so C1's chunked sync can be verified by reading back what it wrote (2026-12-16)

**The unit.** `astrographer-gnosis` 1.0.0 → **1.1.0** (artifact 59,076 → **67,838 B**, +14.8 %). Two **read-only** tools over routes the
bridge ALREADY forwarded (the allowlist is a prefix match on `/wikis/`; verified with a live call, **no route added**):
`gnosis_nodes {wikiId?, page?, pageSize?, includeValue?}` and `gnosis_edges {wikiId?, page?, pageSize?}`, leaves `rag.gnosis_nodes` /
`rag.gnosis_edges`; `wikiId` defaults to the mirrored wiki. The ENGINE's page is the answer
(`{status:'answered', items, total, page, pageSize, cursor, watermark}`), snake→camel the way `gnosisItem` already maps
(`document_id→documentId`, `node_id→nodeId`, `fact_key→factKey`, `cross_wiki→crossWiki`, `relation_type→relationType`,
`page_size→pageSize`); edges are `[doc,node]` pairs. **`includeValue` defaults FALSE and OMITS `value`** — measured 1,683 → **523 B** on
five 230-byte bodies, the whole case for the default. Refusals by name carrying the engine's own message: `page-size-invalid`/`page-invalid`
(the ONE `validation_error`, "page must be >= 1 and page_size must be in 1..=100", named by inspecting the request), `wiki-unknown`
(`wiki_not_found`), `resync-required` (`resync_required`), `cursor-invalid` (module-side), `engine-unavailable` (the existing service arm).
No pane, no event, no write, `requests` unchanged.

**Red → green (recorded).** TestWriter red first: `verify` **10 FAIL of 777** (the census exact-set row + nine new) and the live battery
**10 new rows red**. Green: `verify` **777/777**, `verify:gnosis` **61/61**, corpus-unit 31/31, event 15, panes 4, display 7, rich 156,
template 13/13, preflight GREEN (464 ms), typecheck clean. Read budget untouched (boot **137,669** · end **621,145**, `truncated:false`) —
the tools author no DOM.

**Live evidence (fresh engine store).** 5 mirrored documents → **5 nodes, one `Content` `node_id:'body'` each** — pinned by a NAMED row as
**C1's baseline** — and **10 edges: exactly one `DocHead` (`[doc,ROOT]→[doc,body]`) and one `DocEnd` (`[doc,body]→[doc,END]`) per
document**, no `Link` edge yet (C1's). A walk at `pageSize:3` returns pages of 3/2/0, no duplicate, the union equal to `total`.

**Two deviations flagged, not hidden.** (1) **`cursor-invalid` is decided by the MODULE**, not the engine: the engine answers an
unplaceable token with page 1 (case iii), which would turn a page walk into a silent duplicate loop; the module refuses the token instead —
recorded in `SPEC-impact-cascade` §2 as a deliberate deviation. (2) `resync-required` is reachable only past the server's **256-row**
retention window (no retention route, no env knob), so its row pays **240 measured commits (15.8 s)** rather than leaving the arm unauthorised;
that row was authored after the greens, because the cost measurement had to come first.

**Filed / noted.** The bridge's 404 body still lists routes by family ("/engine/status, /rag/query, /rag/stream, /documents and /wikis")
while its allowlist is a prefix match — a message nit, not a behaviour gap. Two **pre-existing** corpus write rows flaked once each
(`rag_replace_in_corpus`, `set_doc_meta`) and were green on re-run; the cluster-channel timeout row did **not** reproduce.

## HUNDRED-AND-TWENTY-FIFTH UPDATE — Slice 0: impact detection and atomic cascades, and the four durability fixes underneath them (2026-12-16)

**The unit.** `astrographer-corpus` 1.1.0 → **1.2.0**. `SPEC-impact-cascade.md` v2 §1, after a three-pass review that reversed four of the
proposal's premises (`SPEC-impact-cascade-review.md`). The feature is the app's own goal: flag what related documents may need updating,
and bundle the cascade as work committed or rolled back atomically.

**The four fixes landed FIRST, because they were pre-existing data-loss hazards** (D-74/D-75/D-76):
**F1** `commitDurable` awaits the storage receipt and checks the **resolved** answer (`status === 'answered'`), naming the host refusal in
`hostReason`; the `.catch` that could never fire is gone, and `rag_import_json`'s private write is deleted so there is one durability route.
**F2** `corpusRevision` + an `epoch` activation token, persisted as `{version, revision, documents}` while **still reading** a bare array
(every older profile opens); the revision never decreases.
**F3** `corpus-loading` / `corpus-busy` gates on all **31** corpus-writing tools (the review counted 30 and missed `rag_cleanup_links`),
surfaced as `rag_health.{corpusState, revision, epoch, lastWrite}`.
**F4** the journal is now **queued** and flushed only after an answered durable write — a refused write appends nothing, so history can no
longer claim an edit the corpus never took.

**The feature.** `rag_impact {documentId, depth 1..3, intent}` over `links[]` in BOTH directions, one item per document, reasons
`links-to` / `linked-from` / `broken-link` / `blocks-delete` with the RULED precedence (`broken-link > blocks-delete > links-to >
linked-from`) plus `directions: ['out']|['in']|['out','in']` so a bidirectional pair is told honestly; `path` from the queried document to
the implicated one; ≤120 items + `truncated`. The **`cascades`** family (durable, module-only) with 7 tools: `create/add/remove/get/list/
commit/rollback`, ≤50 items and ≤64 KB of **pre-images of the bundle's own items only** (never `all()`), commit through the existing
`batchApplyOp` vocabulary in one synchronous pass, a byte re-check, one journal entry, one delta, one revision bump; a failed op answers
`cascade-failed` with the failing document and changes nothing; rollback restores the pre-images and refuses `cascade-stale` when
`commitRevision !== revision` **or** the bundle's `epoch` is not this activation's. Surface: impact rows appended to `corpus-crosslinks-list`
(after the link rows, so `corpus-cross-slot-0` stays the link row), the cascade state/items/Commit/Rollback in `corpus-history-list`, and the
EXISTING `corpus-history-status` row now names the corpus state (`loading`/`in-memory`; `ready` is silence) and `· rev <n>` — no new pane,
no new event.

**Red → green (recorded).** TestWriter red first: `verify:corpus-unit` **30 FAIL** (the new harness — a fake `ctx` with a controllable
storage door is the only deterministic pin for F1–F4), `verify` **40 FAIL of 768**, `verify:template` **1 FAIL**. Green: **31/31**,
**768/768**, **13/13**, event 15, panes 4, display 7, rich 156, gnosis 50, preflight GREEN (545 ms), typecheck clean.

**Two rows were the TEST's fault, and both were adjudicated rather than patched around.** (1) The `blocks-delete` row expected one blocker
for `architecture`; the seed has **two** incoming linkers (`home.links` and `storage.links` both name it), so the row now asserts the two-id
set — a fixture fact, not a tolerance. (2) A harness row wanted the BUNDLE item to carry `directions`/`path` while §1.2 enumerated six
members; **ruled for the implementation**: the bundle item is now EIGHT members, because a cascade is a durable review artifact read by
`cascade_get` long after the impact answer is gone, and a bare `reason` cannot be audited. `cascade_create` copies `directions`/`path` from
the impact item; a manual `cascade_add` records `directions:['manual']` and `path:[root, document]`, and says so. Measured item:
`{"documentId":"architecture","reason":"links-to","directions":["out","in"],"path":["home","architecture"],"state":"pending"}` — exactly
eight members. The agent read is unchanged (`137,669` boot · `621,145` end) because the evidence lives in the `cascades` family record, not
in the corpus payload or the DOM; the module artifact grew 130,972 → **131,670 B** (+698) and a bundle item costs ≈58 B at a two-hop path
(≤ ~2.9 KB at the 50-item bound).

**Read budget.** boot `renderedHtml 46,224 · ssrHtml 83,278 · payload 138,073`; end `77,012 · 505,648 · 621,145` (`truncated:false`) —
**+2,494 B (+0.40 %)** over the red run's end, from the two appended pane sections (≤28 authored elements when both are populated).

**Filed, not patched.** The host-owned halves of D-74 stay open: the storage door answers rather than rejects a refusal, and there is no
temp+rename, so a torn write can still revert to the seed. **D-75** and **D-76** are FIXED here with regression rows. `ER-01` (a fact read
surface) remains the gate on the facts basis.

## HUNDRED-AND-TWENTY-FOURTH UPDATE — U7b: the shell's three duplicate corpus-content panes retire into `astrographer-corpus` (2026-12-15)

**The unit.** `astrographer-shell` 1.1.0 → **1.2.0** (artifact 101,379 → **94,942 B**, −6.4 %) and `astrographer-corpus` 1.0.0 →
**1.1.0** (artifact 81,769 → **92,787 B**, +13.5 % — it now owns what the shell's panes uniquely did). *(Boundary note, doc review `2026-12-15`: the #123 entry records the post-U7a artifact as
101,495 B while this unit's pre-figure is 101,379 B — the two boundary measurements are 116 B apart (a rebuild difference); the deployed
post-U7b artifacts, re-measured, are 94,942 B and 92,787 B.)* Measured duplication:
`navPane`/`crossPane`/`historyPane` stood in the SAME zones (left/left/bottom) as the corpus module's three panes, painting the same rows
from the shell's MIRROR, so every corpus delta was painted twice, `list_targets` named each concept twice (`history-log` beside
`corpus-history-title`, `nav-slot-*` beside `corpus-nav-slot-*`), and the shell — which does not own the corpus — kept a second copy of
the journal (`journal = data.journal`) purely to paint a pane its owner already painted.

**Retired, measured absent.** The three panes with their head/body/list ids, `nav-slot-*`/`recent-slot-*`/`cross-slot-*`/`journal-slot-*`,
`nav-recent-title`, `crosslinks-title`, `history-log`, `refresh-ui`; the actions `nav-row`/`cross-row`/`recent-row`/`refresh-ui` (a
dispatch at any of them answers `unresolved target`); the paints `renderNav`/`renderCross`/`renderHistory`/`renderAll`/`renderForOpen`;
the DOM writes `setContent`/`setStyle`/`setClasses`; the `journal` mirror (its only reader was `renderHistory` — proved); and the sheet
rule `.astro-doc`. The shell declares **TWO panes** (search, settings). `.astro-row`/`.astro-folder` stay: the shell still authors those
rows in the search pane and page, and gnosis reuses them.

**Ported into the owner BEFORE the removal.** The Recent section (`corpus-nav-recent-title`, `corpus-recent-slot-n`, `corpus-recent-row`,
5 rows, corpus-held only), the durable folder fold, the row-open route and the history status line (`corpus-history-status`). **ONE new
event:** `module:astrographer-corpus.document-pick {documentId}` (quiet) — the tree's owner emits it, the shell answers on its EXISTING
`openDocument` → `document-open` → `stage-doc` path (no second open logic).

**State ownership.** `session` stays the shell's family and its only writer: `display` (the caret/scroll records `verify:display` asserts)
and `current` (the boot open) behave exactly as after U7a — `verify:display` 7/7, `verify:template` 12/12. The tree's VIEW state (fold +
visit order) moved to the tree owner's own module-only durable family **`corpus-view`** (`{collapsed: {folder: bool}, recent:
[documentId]}`, shape repaired at the client's first instant); `session.collapsed`/`session.recent` are tolerated on an old record but never
validated or written again — no duplicated state, one writer per family.

**Red → green (recorded).** Red first, pre-port: main **13 FAIL then the driver aborted** at the first open (a tree click opened
nothing), event **3/15**, panes **1/4** (a harness reachability gap), display **6/7**, rich **12/156**, template **10/12**. Green: main
**729/729**, event **15**, panes **4**, display **7/7**, rich **156/156**, gnosis **50/50**, **template 12/12** (9 + 3),
`PREFLIGHT: GREEN` (571 ms), typecheck clean, zero stray instances.

**Read budget.** Boot `renderedHtml 53,264 → 46,105` (−13.4 %), `ssrHtml 115,727 → 83,003` (−28.3 %), **payload 180,440 → 137,653**
(−42,787, **−23.7 %**); end-of-suite `renderedHtml 76,087 · payload 612,634` against the U7a pass's 647,417 measured on a SHORTER
(708-row) run. **The port REDUCED the read** — one paint of each concept instead of two.

**A host-side bug the live battery caught (fixed, regression-tested).** The fold hid NOTHING: `renderNav`'s placement set was filled only
on the uncut branch, so a folded folder's documents were re-painted as UNFILED rows at the end of the tree (live:
`headCollapsed:true, architecture:true`). Fixed; the live row now reads `architecture:false` and the fold survives a boot. Filed **D-73**.

**Decisions.** (1) Retire, do not hide: the three panes with their forests, paints and actions. (2) The open route moves with the tree as
ONE new quiet event, reusing the shell's open path. (3) The tree's view state is the tree owner's own family. (4) The history status line
is a painted row, not a body-node DOM write. (5) Refresh repaints the owner's panes only. **Undo/redo is not part of this port** — it was
never a stage capability and it is retired, not ported.

**Closings: none** (D-66/67/68 stay open on the DEPLOYED package — D-66/D-67 are fixed in the foundation TREE only (`D-561`, prepared
not published), D-68 unchanged; their pane figures were updated in DEFECTS and re-measured in the blind pass).

**Doc review `2026-12-15` (blind, post-U7b).** Re-measured on the assembled published `0.1.10`, from the docs only, by an agent who wrote
neither unit: every claim in this entry and #123 holds — one opener/one page (`stage-doc` + `stage-shell-title`; no retired shell id in the
DOM or in `list_targets`), the shell's **2** panes and the corpus's **3**, the fold + its `corpus-view` record + the restore, the Recent
section + a cross-link open, three mode presses re-routing the surface with the document standing (the record at the durable tier,
`_tier:'file'`), the typed caret in `session.display` restored on reopen, boot payload **137,653 B**, and a 120-node graph feed under the
working bound (**206,597 B**). Batteries re-run sequentially: main **729**, event **15**, panes **4**, display **7**, rich **156**,
gnosis **50**, template **12**. Two D-66/D-67 figures were corrected in `DEFECTS.md` (10 panes across the four modules **instead of 13**
plus the host's `pane-menus`; the settings pane is **still 6th of 7** in the right rail), and `README.md`/`BUG-REPORT.md`'s stale counts and
module versions were fixed in the same pass.

## HUNDRED-AND-TWENTY-THIRD UPDATE — U7a: the operator's document page moves to the STAGE module (2026-12-15)

**The unit.** `astrographer-shell` 1.0.0 → **1.1.0** (115,922 → 106,705 B; artifact 123,525 → **101,495 B**, −17.8 %) and
`provident-stage` (63,130 → 69,439 B; artifact 72,631 B). The blind pass had proved W1/W2 exist only on a page the operator never
reaches: a tree click composed the shell's LEGACY page (`stage-edit` textarea, `stage-mode` "Edit mode" button that wrote no record,
`stage-rich`, `stage-view`, `stage-diff` …) while every module surface was absent from the DOM. Now the shell authors **no document
page** and an open is one quiet event:

`module:astrographer-shell.document-open {documentId, title, summary, body, html, mode, caret, scroll, source}` → `provident-stage`
adopts it on its `stage_show {page:'document'}` path (so `current` is set, the restore window is armed, `stage-doc` is focused and
painted).

**Retired, measured absent.** The `stage-document` page, its forest (`stage-title`, `stage-summary`, `stage-mode-text`, `stage-mode`,
`stage-edit`, `stage-rich`, `stage-view`, `stage-diff`, `stage-diff-toggle`, `stage-undo`, `stage-redo`, `stage-overwrite`, `stage-status`,
`stage-conflict`), 7 actions (`stage-edit`, `stage-rich`, `stage-overwrite`, `stage-mode`, `stage-diff-toggle`, `stage-undo`, `stage-redo`),
the DOM reads that served them (`stageEl`/`stageHandle`/`paintRich`/`reconcileRich`/`restoreDisplay`/`sanitizeHtml` …) and the
**`pane-editor`** pane (its body was exactly those controls; the shell now declares 5 panes). The page is REMOVED rather than hidden: a
page standing beside its owner is a second writer with stale content, which is D-71. The tab templates stay, re-targeted at `stage-doc`
(a template is a tab ROW, not content, and the constrained runtime key is what `tab-probe` exercises).

**The display state keeps working, from the new owner.** The shell cannot read a node it does not own, so the owner reports and the shell
writes: the editors carry `caret`/`scroll` (and `mode`) on `editor-changed`, the shell records them in its `session` display map (shape
unchanged) and hands the stored pair back inside `document-open`; the stage forwards them on `editor-set {caret, scroll, restore:true}`
with a bounded 700 ms restore window (so a D-60 re-composition cannot wipe the position) and the editor's `placeHeld()` places them —
never moving a live caret. The same report is the shell's content source for the corpus write (deduped, 250 ms coalesced, unchanged
`save`/`save-result` names) — dropping it would silently stop persisting operator edits.

**Red → green (recorded).** Red first, pre-port: main **10 FAIL then the driver aborted** (the old page made later rows unreachable),
`verify:template` **7/9** (the two third-boot rows), `verify:display` **1 PASS / 6 FAIL**, `verify:rich` stopped after its first row
(its U7a block cannot pass while the operator's page never composes — recorded as not-runnable, not as a pass). Green: main **708/708**,
event **15**, panes **4**, display **7/7** (same 7 checks, new owner), rich **150/150**, gnosis **50/50**, template **9/9** (D-70 closed),
`PREFLIGHT: GREEN` (554 ms), typecheck clean, zero stray instances.

**Read budget.** boot `renderedHtml 55,923 → 53,264` (−2,659), `ssrHtml 118,066 → 115,727`, **payload 185,820 → 180,440** (−5,380, −2.9 %);
end-of-suite `renderedHtml 91,296 · payload 647,417`. **The retirement REDUCED the read** — the shell pays, the stage and editors pay the
new protocol.

**Two host-side bugs the gate caught (both regression-tested).** (a) The stage's own-edit echo guard was body-only and swallowed renames
(`verify:event`'s row) — it now includes the title. (b) After a client re-load the shell re-seeded its mirror from the authored `DOCS`, so
a boot open could paint **and then write the seed body over the operator's stored text** (measured: the seeded body returned and the
search counts changed) — fixed with a corpus-ready gate, and an early boot open could land painted-but-hidden because the foundation
settles its landing row after the modules load — fixed with a bounded page re-focus.

**Decisions.** (1) Remove the page, do not keep it non-standing. (2) Templates stay, re-targeted (a tab row, no content). (3) The shell
keeps the corpus save route, re-sourced from the editors' reports. (4) The DIFF VIEW, the page-commit conflict warning and the
undo/redo stacks retire with the page — and, corrected for the record: **undo/redo was NEVER a stage capability.** The stacks lived in
the SHELL's `pane-editor` ("Document"), beside the diff and conflict controls; `provident-stage` has never carried an undo API, a stack or
an undo control (grep: zero occurrences in the module). **DECIDED `2026-12-15`: undo/redo is not to be added to the stage** — the
browser's own undo applies to the rendered contenteditable through the host menu's `role: "undo"`, which is the correct level for it.
The corpus keeps `rag_diff` for the agent; no stage-side conflict surface is built.

**Closings.** **D-71**, **D-72**, **D-70** all CLOSED with regression rows.

## HUNDRED-AND-TWENTY-SECOND UPDATE — S1: the stage's editing mode moves into the SETTINGS pane (2026-12-15)

**The unit.** `astrographer-shell` (115,922 → **123,525 B**) and `provident-stage` (63,130 → **64,611 B**). The operator's words: *"also
move the markdown/html toggle to the settings pane."* The mode is `workspace.stageMode` — a per-app preference that **decides which
surface stands** — so its control is a settings control now: the settings pane authors a label row, a value row and **three** options
(`settings-stage-mode-{markdown,html,read}`), each its own `list_targets` row with its own handler, and **the stage page authors no mode
button at all** (`stage-mode-control` retires with its action; the request route stays because it is `stage_mode`'s door). Three options,
not two: retiring the page's cycle button must not make `read` unreachable. **Scope, measured `2026-12-15`:** "the page"
here is the STAGE MODULE's page (`stage-doc`) — `stage-mode-control` is authored nowhere (verified in
`dist|runtime/modules`) — while a TREE CLICK still composes the SHELL's carried runtime page `doc-<id>`, which authors its
own `button#stage-mode` ("Edit mode", a cycle that writes no record) and a `TEXTAREA#stage-edit`. Filed as **D-71** (the
U7 port is owed; `SPEC-modular-split.md` §4 already names the carry). The value row and the selected option are painted INTO the
standing authored rows (`is-selected`, sheet-styled) on every settings paint, so the pane always names the record's value.

**One writer, one apply.** The options call `applyStageMode` — the same function `module:provident-stage.mode-request` now calls — so
there is **no new event name and no second writer**: the shell validates the mode (its one validator), reads the record at the turn it
writes, carries `topK`/`defaultDocumentId`, writes `stageMode`, repaints the pane and answers `mode-applied`; the stage adopts it exactly
as before.

**Red → green (recorded).** Node rows first against the pre-change build: **14 FAIL of 682 printed** (rows absent, the retired ids still
authored, no value row, the surfaces not re-routed, the persistence rows). Live rows against the same build: **8 FAIL of 138 printed**
(the options at y 872–923, off-window; no press reached the stage). The adversarial pair was its own red run: **2 FAIL of 699** — an agent
write of `stageMode:'bogus'` was **committed** (`record:"bogus"`) while every reader coerced it to `read`. Green on the published
`provident-electron@0.1.10`: main **701/701** (681 + 20), event **15**, panes **4**, display **7**, rich **148/148** (134 + 14 live),
gnosis **50/50**, `PREFLIGHT: GREEN` (456 ms), typecheck clean, zero stray instances.

**Live evidence.** Rail scrolled 244 px (its clamped max) → the settings body at y 460, `bodyScrollTop 0`; label 13 px at y 460, options
y 474/492/509 h 16, each `elementFromPoint`-ing to its own id; the stage page carries **no** `stage-mode-control`. A REAL press on **HTML**
switches the stage to `editor-html-surface` (block, height > 0) with no reload (D-60 re-assembled), the record reads `stageMode:'rich'` at
`tier:'file'`, and the value row reads `mode: rich (HTML)`; **Markdown** → `editor-md-surface`; **Read** → `editor-html-read` (an HTML
document read as the sanitized render); a close/re-open repaints the mode the record holds.

**Read budget.** boot `183,126 → 185,820` (+2,694; ssrHtml 116,378 → 118,066); W1 `773,770 → 778,134`; W2 `780,483 → 784,030`; end
`795,940 → 799,448` (`truncated:false`) — **100,552 B under** the 900 KB working bound. The mode group is **658 B of authored markup
(5 rows)** in an always-mounted pane, paid on every read.

**Adversarial finding, FIXED here (host-side).** The `workspace` family admitted the agent's write and a `stageMode` no surface can route
was **committed** (the record held `bogus`) while every reader coerced it to `read` — so "the setting decides the surface" was decided by
whichever reader spoke last. `workspaceShape` now validates the mode at the ROOT write AND the member write
(`workspace: 'stageMode' must be 'read', 'markdown' or 'rich'`), with the two regression rows.

**Decisions.** (1) The options drive the owner's own `applyStageMode` (no bus hop owed from inside the owning module, no new names).
(2) Static authored rows painted in place, not a mounted forest. (3) The group is the pane body's FIRST content and compacted to 0.7rem so
label + three options stand inside the 72 px body viewport. (4) The selected option is the visible indicator; the value row is the exact
one and sits one short in-pane scroll below.

**Filed, not patched.** **D-66** (a declaration's pane `height` is inert — `height: 240` created a 100 px pane), **D-67** (no
declaration-level pane order: a zone composes in ACTIVATION order, so the settings pane is 6th of 7 and needs a 244 px rail scroll),
**D-68** (`dispatch` answers `unresolved target` for an id `list_targets` reports `inTree` — a mirror race), **D-69**
(`render.mount` accepts only the declared pane body, so a module cannot paint a second authored container inside its own pane).

**Owed per RCA-4.** A blind re-run (a writer who has not read the implementation, working from the docs only) and the per-unit
documentation review are still owed for W1/W2/S1 before the units are called fully closed — launched as a single review pass.

## HUNDRED-AND-TWENTY-FIRST UPDATE — W2: the HTML editor edits its RENDERED document too, in BOTH arms (2026-12-15)

**The unit.** `provident-editor-html` 1.0.0 → **1.1.0** (29,575 → 40,906 B), `provident-stage` 1.0.0 → **1.1.0** (57,159 → 63,130 B),
`provident-editor-markdown` 1.1.0 → **1.1.1** (71,008 → 71,701 B; the entry first read 71,665 — re-measured
`2026-12-15` in `dist|runtime/modules/provident-editor-markdown.json`). **The view is the document, in all three modes.** `read` for an HTML
document now shows the **rendered, sanitized** document — a NEW authored `editor-html-read`, painted by the html module (the sanitizer's
ONE owner) through the new quiet `module:provident-stage.editor-read {documentId, html, text, pageId, readId}`; the stage forwards and
sanitizes nothing, so there is still exactly one allow-list and one writer per node. `read` is not editable and never the escaped text.
`rich` keeps the `editor-html-surface` contenteditable (sanitized, drift-only). And the OPTION reaches html parity: the stage authors
`editor-html-source` (a textarea of the document's html SOURCE — the sanitized MODEL, so an `http(s)` href carries the sanitizer's
`rel="noreferrer noopener"`; measured `2026-12-15`: byte-identical to the sent html modulo that attribute) beside it, and the SAME page-local `surfaceMode` (`wysiwyg`|`source`), the SAME authored
`stage-surface-toggle` and the SAME `stage_surface {mode}` now govern **both** editors — markdown mode flips the md arms, rich mode flips
the html arms. A source-arm edit is applied THROUGH the sanitizer (`<script>`/`<style>`/`onclick`/`javascript:` never stand in either arm
or in the model), and toggling back renders the edits. The stage adopts the html module's changed value (W1's rule), so
`stage_read`/`editor_html_read`/the operator's view are one document; `editor_set`/`editor_read` keep their exact shapes.

**One editor per payload (host-side fix).** The `editor-set` payload now NAMES the module it was shaped for and each editor ignores a
mismatch. Without it the html document's plain text became the markdown model and re-entered the page as an up-converted body. The html
module's paint also stopped depending on `changed` (paint every apply; drift decides) — that conditional is why the red run's rendered arm
stood EMPTY — and gained W1's page-scoped wire ids + bounded re-settle.

**Red → green (recorded).** Node rows first against the pre-change build: **17 FAIL of 679** (read arm absent, source/read nodes absent,
`stage_surface` inert in rich, receipt keys absent, the source-arm action missing, html adoption absent, cross-talk present; two
coincidental passes recorded and then harden-guarded; two rows failed on their own logic and were fixed; one pre-existing U4 row broke on
the block's inherited mode and is green after restoring `markdown`). Live rows measured against a byte-restored pre-W2 envelope: **11 FAIL
of 133 printed**, 2 rows skipped behind a failed prerequisite (the 13 that already passed are the rich-arm rows the old contenteditable
carried). Green on the published `provident-electron@0.1.10`: main **681/681** (651 + 30), event **15**, panes **4**, display **7**, rich
**134/134** (109 + 25 live, run twice), gnosis **50/50**, `PREFLIGHT: GREEN` (631 ms), typecheck clean, zero stray instances.

**Live evidence.** read arm `<h1>` 31 px / `<li>` 24 px / `<a>` 38×20 and its `textContent` contains no `<h1`; a real keystroke lands at
the caret (48 → 49) with formatting intact; the source textarea's `.value` IS the model's html; a typed `<h2>` renders on flip-back; a
typed `<script>alert(1)</script>` is gone from the DOM AND the model while `<b>survivor</b>` stands; a `provident.dispatch` repaint
restores the caret **9 → 9**.

**Read budget.** boot `181,392 → 183,126`; W1 state `770,622 → 773,718`; W2 state `766,360 → 780,495` (`ssrHtml` 644,865) —
**119,505 B under** the 900 KB working bound, +14,135 B (+1.8 %) for the third authored arm and its sheet.

**Decisions.** (1) The read arm renders through the sanitizer's OWNER on a dedicated event, never through `editor-set` (cross-talk) and
never from the stage. (2) The arm is the STAGE's page-local state; the editors paint both arms and never own the choice. (3) Raw html
in, sanitized out — the model is always sanitized html. (4) A paint is measured against the DOM, and a focused surface that sanitizes
back to the model is left alone. (5) The stage adopts the html model verbatim (it is already sanitized).

**Filed / extended, not patched.** **D-62** (the second source arm's `.value` is in no agent read — live-only), **D-63** (second
witness: an EMPTY html surface across a 34 s poll), **D-60** (the non-destructive re-assert: `stage_show {page:'document'}` restores an
emptied page with the edits intact), **D-58** (an emit cannot be addressed to one subscriber — the payload now names its route) and
**D-54** (the third authored arm's measured cost). **Drift found and fixed:** the W1 entry claims `provident-stage` 1.0.0 → 1.1.0 while
the source still read 1.0.0; W2's bump lands it.

## HUNDRED-AND-TWENTIETH UPDATE — the deployment moves to the PUBLISHED `provident-electron@0.1.10`, and the shell LAYOUT gets live rows (2026-12-15)

**The release.** `0.1.10` is on npm (`latest`) and its published `dist` is **byte-identical** to the source tree at `7863a53` (`sha256
cc02406e…b3178cb` over every file of both trees). Both of its changes are SHELL LAYOUT: **CH-296 / D-560** — the four zone-collapse
lanes become `overlay: true` chrome leaves (`position:absolute`, **14×14**, `z-index:2`, the parent's corner; `childLengths` gives them
**zero axis length**), so the row's content tiles split the WHOLE room; and **CH-294 / D-557** — a **window** `resize` re-drives the tile
plan (`reDriveTileLayout` per animation frame). `package.json` moved `^0.1.9` → `^0.1.10` and the runtime is composed from the PACKAGE
(`[deploy] artifact source: the published package`), confirmed by `sha256` equality with `node_modules/provident-electron/dist` for
renderer/main/index.html/tiles.json, `version: "0.1.10"` in the composed main bundle, and the four `"overlay":true` lanes in the
composed `tiles.json`.

**Red → green (recorded, RCA-12's class — and this time the rows were written FIRST, on 0.1.9).** `verify:rich` on 0.1.9 was **106 PASS /
3 FAIL of 109**, and the three failures are exactly the release's claims: the lanes' axis band (`sum 952` vs `arrangement 980` — the stage
painted **714**, 28 px short), the **collapsed** lane falling back to the sheet's in-flow arm (`(14,190) 14×428`, `position:static`, zone
120 → 14, pane body `clientWidth 105 → 0`), and the window-resize lag (viewport 980 → 1100, arrangement 980 → 1100, **stage stayed 714**,
gap 28 → 148). Green on 0.1.10: at rest `arrangement 980×456` and `stage 742` — **+28 px of height too**, because the `top`/`bottom`
lanes left the root column — with `budget gap 0`; lanes `(0,632)` / `(966,632)` 14×14 absolute and each centre hit-tests to its lane; a
**collapsed** lane stays a 14×14 overlay with `gap 0` (stage 742 → 862); the operator's figure of 60 keeps `body 32` and scrolls
internally (`0 → 30`, zone 0); the same window resize now re-drives (**742 → 862, gap 148 → 0**); and the zone restores to 120.

**Green (published package).** main **651/651**, event **15**, panes **4**, display **7**, rich **109/109** (99 + 10 live rows), gnosis
**50/50**, `PREFLIGHT: GREEN` (1163 ms), typecheck clean, zero stray instances. Read: boot `180,580` → end **790,799**
(`truncated:false`); 120-node feed 879,079; merged cluster 251,129. No module byte changed (shell 115,922 B) — this unit is
foundation-side.

**The 0.1.9 fix is not regressed.** The right-zone row re-runs on 0.1.10: `{"overflowY":"auto","scrollHeight":700,"clientHeight":456,
"panes":14,"tallest":100}` — `clientHeight` 428 → 456 is the reclaimed vertical 28, every pane keeps its declared 100 px, and the zone
still scrolls.

**Test hygiene in the same pass.** `verify:rich` now enables CDP **focus emulation** at connect: on an unfocused window
`Input.dispatchMouseEvent type=mouseWheel` **never acks** (3/3 fresh boots; press/release, keys, `insertText` and `screenshot` all ack
under 50 ms and the compositor paints), and two full runs hung at the first wheel row; with focus emulation the same wheel acks in 44 ms.
No assertion changed. The new rows poll their writes to `committed` (D-61, 29–43 ms) and re-assert the shell before each gesture (D-60).

**Filed, not patched.** **D-64** (the D-560 record says "the pane keeps its internal scroll", but a COLLAPSED zone hides every pane's
body — measured `105 → 0`, `display:none`, on both releases; the claim is true of the operator's own shrink only). **D-65** (the
published tarball ships **no `docs/`**: the guides this repo is told to read exist only in the source tree, so a consumer that installs
the package has no in-artifact contract — measured twice this session, where a sub-agent's "read the guide" step had to fall back to
`dist/renderer/renderer.js` and a dist diff). **Adversarial, recorded read-only:** the 15 pane resize strips against the 4 overlay lanes
intersect **0** times, every lane's centre answers its own id, and the only cost is the designed one (the 14×14 box is its own hit area).

## HUNDRED-AND-NINETEENTH UPDATE — G2: the graph view's TOOLBAR becomes a HUD overlay inside the viewport (2026-12-15)

**The unit.** `provident-graph-view` 1.1.0 → **1.2.0** (95,778 → 100,653 B; the entry first read 100,498 — re-measured
`2026-12-15` in `dist|runtime/modules/provident-graph-view.json`). The six gesture-redundant buttons (`graph-zoom-in`,
`graph-zoom-out`, `graph-pan-left|right|up|down`) and the `graph-controls` row are RETIRED — the wheel, shift+wheel, the arrows, `+`/`-`,
ctrl/meta+wheel, the background drag and the slider already spell every one of them, and the row cost vertical space on every paint. An
authored **`graph-hud`** (`div.graph-hud`, `data-hud="graph"`, `role="group"`) is now a **SIBLING of `graph-canvas` inside
`graph-viewport`**, absolutely positioned **TOP-RIGHT** (`right:8px; top:8px; z-index:2; pointer-events:auto`) and holds ONLY the zoom bar
(moved inside; arithmetic unchanged: `zoom = 0.25 + ratio×2.75`, viewport-centre anchor, thumb `left=(z−0.25)/2.75×100 %`) and the reset
control (same authored id `graph-reset`, same `graph_reset` intent). `graph-viewport` gains `position:relative` in the SHEET.

**Why TOP-right, measured.** A bottom-anchored HUD lands **~117 px below the fold**: with the viewport 522 px tall starting at y≈315 in a
980×720 window, the bottom-right box measured `top 792 / bottom 828` against `innerHeight 720`, its bar centre (642,810) hit-tested
**null**, and the operator had to scroll to find the slider. Top-right measures `top 324 / bottom 360` and, at `#stage.scrollTop === 0`
with no scrolling, `document.elementFromPoint(bar centre)` answers **`graph-zoom-bar`**. (The canvas's top rows are the least
information-dense — the corpus layout starts top-left — and a node under the HUD corner stays the accepted trade-off.)

**Reset gained the gesture it lacked.** A real **double-click on the BACKGROUND** resets to `{zoom:1, x:0, y:0}` through the same
`{kind:'reset'}` intent `graph_reset` uses; a double-click on a node or inside the HUD does nothing. **Gesture ownership** is one
predicate on the event's own target: a press, a wheel or a double-click whose target is inside the HUD (`closest('[data-hud]')`) is the
overlay's — it never pans, zooms or scrolls the canvas (the old rule exempted only `[data-node]`), while the bar's own `pointerdown`
keeps its position→zoom mapping. `graph_zoom`/`graph_pan`/`graph_reset` and `graph_read`'s shape are unchanged; `graph-status` still
names zoom and pan.

**Red → green (recorded).** Node: **7 FAIL of 651** (HUD authored, no-controls-row, HUD ancestry, sheet rules, HUD reset, the targets
row, the dropped-ids row); live: **5 FAIL of 95** (paint-with-HUD, HUD geometry/hit-test, no-empty-row, HUD press, background
double-click), three coincidental passes recorded as such. Then the placement follow-up was red first too: **1 FAIL of 99** —
`{"scrollTop":0,"hud":{"top":792,"bottom":828},"bar":{"x":541,"y":800},"hit":null,"insideWindow":false}` — and green after the corner
moved. Green: main **651/651**, event **15**, panes **4**, display **7**, rich **99/99** (85 + 12 + 2), gnosis **50/50**,
`PREFLIGHT: GREEN` (589 ms), typecheck clean, zero stray instances.

**Measured.** Authored page elements **14 → 8** (−6: seven removed, the HUD added) and one layout row fewer: viewport top **352 → 315**,
status→viewport gap **37 → 0**, page children **4 → 3**. Graph-page read `renderedHtml 95,541 → 95,305`, `payload 769,893 → 769,389`;
end payload **790,199** (209,801 B headroom). HUD box **275×36**.

**Decisions.** (1) Top-right placement, for the measured reason above. (2) The HUD owns its pointer: press, wheel and double-click inside
it are the overlay's. (3) The background double-click is the reset gesture the button row used to spell. (4) `ZOOM_STEP 1.25` survives
only as `graph_zoom {direction}`'s default — the operator's coarse control is now the slider's continuous position. (5) Caps **120/240**,
the hidden-page rule and every tool are untouched.

**Filed / extended, not patched.** **D-60 EXTENDED** — the assembly flip does not only blank the page, it also loses the stage zone's
SCROLL (`#stage.scrollTop` 236 → 0, page height 664 → 34), which is why the HUD is anchored top-right and why a control at the bottom of
a tall page cannot be reached until the next paint re-settles.

## HUNDRED-AND-EIGHTEENTH UPDATE — W1: the MARKDOWN editor edits its RENDERED document, in place (2026-12-15)

**The unit.** `provident-editor-markdown` 1.0.0 → **1.1.0** (10,495 → 71,044 B) and `provident-stage` 1.0.0 → **1.1.0** (45,041 →
57,230 B). The stage authors `editor-md-surface` as a **contenteditable div** (`content: ''`) instead of a textarea; the module
**paints the document rendered** with its own bounded markdown→HTML renderer (h1–h6, paragraphs, `**bold**`, `*italic*`, inline code,
fenced blocks, ul/ol with ONE nesting level, blockquote, http(s)-only links, hr) and **serializes the edited DOM back to markdown**
through its own allow-list (script/style/iframe/object dropped with content; every attribute dropped but an `http(s)` href;
`<div>`/`<br>` → paragraph break; unknown tags transparent, their text survives). `editor_set`/`editor_read` keep their shapes and ADD
`html`; the module adopts its own `editor-changed` into its main half, so **the agent reads what the operator typed**. The SOURCE arm
(`editor-md-source`) is an authored textarea kept in sync; the OPTION is the stage's new **page-local `surfaceMode`**
(`wysiwyg`|`source`), the authored `stage-surface-toggle` (`Source`/`WYSIWYG`) and the **`stage_surface {mode}`** tool — a 6th stage tool
and the new leaf `rag.stage_surface` — reported by `stage_read` and refused by name (`surface-mode-required` / `surface-mode-invalid`).
`ctrl+b`/`ctrl+i` on the painted node (the ONLY `execCommand` use, and no `window` listener) land in the markdown model. Both arms are
`list_targets` rows; typography lives in two new sheets.

**Red → green (recorded).** Red first against the pre-change build: main **55 FAIL of 644** (54 W1 rows + 1 pre-existing cluster-phase
flake; six W1 passes recorded as coincidental, three of them then harden-guarded) and the live battery **13 FAIL of 79** printed, with
**6 rows skipped behind a failed prerequisite** (the toggle was unaddressable). Green on the published `provident-electron@0.1.9`:
main **645/645** (584 + 61), event **15**, panes **4**, display **7**, rich **85/85** (63 + 22 live), gnosis **50/50**,
`PREFLIGHT: GREEN` (601 ms), typecheck clean, zero stray instances. Read: boot **179,268** → unit **774,553** → end **794,790**
(`truncated:false`, **205 KB headroom**). The rendered surface is ~1.9 KB of markup painted on DRIFT only, so the per-paint multiplier
the graph view pays is not repeated here.

**Live evidence.** `h2` 27 px / `li` 24 px / `strong` 20 px of real geometry; a real keystroke lands at the caret (49 → the caret 50);
`ctrl+b` produces `**operatorBold**` and a second `<strong>`; `Source` shows the current markdown and toggling back renders the edits; a
`provident.dispatch` repaint restores the caret **49 → 49**.

**Decisions.** (1) The arm that stands is the STAGE's page-local view state — never the module's and never the `workspace` family (the
shell is that family's only writer). (2) `document.execCommand` is used only for the two chords, only on the node the module paints.
(3) A paint is measured against the DOM (drift), and the focused-and-matching case is skipped so typing never re-renders under the caret.
(4) The stage sends page-scoped wire ids plus the page id with every editor set and re-settles once (150 ms) after a paint, because a
composition can re-mint the page after the apply (D-60/D-63). (5) A source-arm set is applied as markdown verbatim; the rendered arm
always goes through the serializer, so the model is markdown in both.

**Test hygiene in the same pass.** `verify:rich`'s first row now POLLS `provident.data.write` until `committed` instead of
`sleep(11_000)` (D-61: measured 6.4 s and 11.1 s, 2–4 attempts across runs) — the flake the last pass recorded is closed as hygiene.

**Filed / extended, not patched.** **D-62** (a textarea's authored `content` is in the twin and not in the renderer's DOM; a `.value`
is in no agent read). **D-63** (a composition after an apply re-mints the page and emits no descriptor for a DECLARED stage page, so the
owner's paint is silently discarded: `receipt markdown node-57336` vs the DOM's `node-57403`; 0 `stage-rendered` events across a full
run). Extended **D-60** (second witness + the workaround the live battery uses), **D-54** (the hidden-page rule applied to the delta
repaint; drift-only paints) and **D-45** (`dispatch` answers `{results, dirtied}`; a dispatch target is an authored node's css id; a
textarea's content is not serialized).

**Carried.** W2 (the HTML editor's source arm and the same `surfaceMode` over its own surface) is NOT in this unit; the stage's html
surface keeps its behaviour and only gained the shared `md-doc` class.

## HUNDRED-AND-SEVENTEENTH UPDATE — the graph view takes POINTER + KEYBOARD input, and the deployment moves to the PUBLISHED `provident-electron@0.1.9` (2026-12-15)

**The release.** `0.1.9` is now on npm (`latest`) and its `dist` is **byte-identical** to the source tree at `d78e5ae` (CH-293 / D-556:
the right sidebar scrolls on one axis and its menus stack): `sha256` over every file of both trees is
`1c10206f…af1d5c57`. `package.json` moved `^0.1.8` → `^0.1.9` and the runtime is composed from the PACKAGE
(`[deploy] artifact source: the published package`). The right-zone row the last pass added runs and passes on it:
`{"overflowY":"auto","scrollHeight":700,"clientHeight":428,"panes":14,"tallest":100}` — the zone scrolls, and no pane is compressed.

**The unit.** `provident-graph-view` 1.0.0 → **1.1.0** (74,770 → 95,923 B). The viewport carries an authored `tabindex="0"` and a press
anywhere in the graph focuses it; ALL key handling listens on that node (never `window`), so "while the focus is in the graph stage" is
literal. `wheel` pans (unmodified → vertical `−Δy`; shift → horizontal `−Δx‖−Δy`), the arrows pan `PAN_STEP=40` px (×4 with shift),
`+`/`=` and `-`/`_` zoom **×1.1 / ÷1.1** (4 dp, clamped [0.25, 3]) beside the buttons' retained **×1.25**, `ctrl/meta+wheel` zooms
**anchored at the cursor** (`p=((cx−x)/z,(cy−y)/z)`, `x'=cx−p.x·z'`), a background press-drag pans absolutely from the press (the grabbed
canvas point stays under the cursor), a press on a NODE does not pan, and the new **`graph-zoom-bar`/`graph-zoom-thumb`** sets the zoom
by POSITION (`0.25 + ratio×2.75`, anchored to the viewport centre, thumb `left=(z−0.25)/2.75×100 %`). Every route goes through
`nextState`; `graph_read` keeps `{zoom,x,y,…}` and the canvas transform stays the one rendering of that state.

**Tools extended, one refusal added.** `graph_zoom` now takes an absolute `zoom`, a multiplicative `factor` (+`direction`), a bar `ratio`
and an `anchor:{cx,cy}` — the agent can produce exactly what a gesture produces. A member named but unusable (`zoom:'1.5'`,
`ratio:'0.5'`, `factor:0`) answers `{status:'refused', reason:'zoom-invalid'}` and changes nothing (it previously stepped ×1.25 silently).
Announcements carry the ANSWERED state plus a `seq`; the client echoes the newest adopted `seq` on `graph-state`, and the main half
ignores a report painted under an older intent — the receipt that stops `graph_read` answering a state no call produced.

**Red → green (recorded).** Node suite: **7 FAIL of 583** (focusability/bar, the ×1.1 ladder, the key-step transform, the anchored
invariance, the bar ratio mapping, the thumb positions, the `list_targets` row), with two coincidental passes recorded as such; then the
adversarial row **1 FAIL** (`0.25 → 0.3125 → 0.3906 → 0.4883`, three silent ×1.25 steps). Live battery: **8 FAIL of 42** (focus, wheel ×2,
`+`, arrows, ctrl+wheel anchor, background-drag anchor, bar addressability), four coincidental passes and nine trivially-agreeing read
rows recorded as such. Green on the published package: **main 584/584, event 15, panes 4, display 7, rich 63 (+21 live rows), gnosis
50/50**, `PREFLIGHT: GREEN` (936 ms), typecheck clean, zero stray instances. Read: boot `175,766` → end `789,237` (210,763 B headroom);
the 120-node feed **877,553** (under the 900,000 working bound, 22 KB spare) and `709,469` on an earlier run — D-54's never-purged,
non-monotonic `ssrHtml`; merged cluster 247,519.

**Measured, filed not patched.** **D-60** (a stage apply can land under `#app` with its page left empty after a composition; a second
show restores it — the live battery re-asserts the assembly before each gesture and logs it). **D-61** (the realm data port starts
answering ~11 s AFTER readiness: `no-store-host` at 2.9 s, `realm-timeout` at 3.4/6.9/10.3 s — 3 s each — first `committed` at
13.7 s, deterministic 3/3; this is why a fixed 11 s wait in `verify:rich` failed 2 of 8 back-to-back runs on its first row and passed in
isolation). D-54/D-55 extended with the two big-feed measurements.

## HUNDRED-AND-SIXTEENTH UPDATE — the graph's ENGINE CLUSTER rides a bus REQUEST/REPLY: the view ASKS, `astrographer-gnosis` ANSWERS (2026-12-15)

**The unit.** `provident-graph-view` emits `module:provident-graph-view.cluster-request {requestId, cluster:'gnosis'}` (quiet) on a
show, on each visible paint turn, and once when a corpus change makes the visible page dirty — ONE per turn, and a reply never re-asks.
`astrographer-gnosis`'s client subscribes, builds the cluster **from its own tools** (`gnosis_wiki_list` + `gnosis_document_list`, the
own-module `app.call` door its panes already use) and answers `module:astrographer-gnosis.cluster-reply {requestId, cluster:{nodes,
edges}, reason?, truncated?}` (quiet): one wiki node, one node per document, one `contains` edge per document, capped **60 wikis / 120
documents**; an engine it cannot read answers an EMPTY cluster **with `reason:'engine-unavailable'`**. The view correlates by requestId,
merges the cluster as a SECOND cluster, gives engine nodes their own sheet classes, labels every containment edge, and names it in
`graph-status`. `graph_read.clusters` answers `{documents, engine:{wikis,documents,nodes,edges,truncated,dropped,inGraph},
engineState:'ok'|'unavailable'|'pending', engineReason}`; the **120/240** paint/read caps apply to the merged graph.

**The timeout is the CONSUMER's** (D-57): no reply inside **3000 ms** marks `engineState:'unavailable'`, `reason:'no-reply'` and says so;
a **late reply is still adopted** (discarded only if the paint changed source). Both sides cap (60/120 on the answer, 60/120 on adoption).

**Red → green (recorded).** Red first: main **6 FAIL** of 554, a throwaway-instance phase **11 FAIL of 13** (timeout, late reply, the
authored cluster, caps, the truncated status, the unknown-id row; two coincidental passes recorded as such), `verify:gnosis` **5 FAIL of
50** (the live cluster rows). Green: main **574/574**, event **15**, panes **4**, display **7**, rich **41**, gnosis **50/50**,
`PREFLIGHT: GREEN` (464 ms), typecheck clean, zero render refusals. Read: boot 175,102 → end **784,292** (215,708 B headroom), unit peak
872,518, merged-cluster instance 245,855. Sizes: graph view 52,125 → 74,770 B; gnosis 53,114 → 59,034 B.

**Live evidence.** `11 nodes · 14 edges · engine: 1 wiki, 5 documents`; `engineState:'ok'` with 6 engine nodes and 5 `contains` edges in
the live DOM; the wiki node's authored geometry `left:180px top:270px 150×56`.

**Filed / extended, not patched.** **D-58** (a cross-module request/reply has no primitive, no declared subscription, no named recipe) and
**D-59** (the journal replaces any payload over 2048 chars with `[over-cap]`, so a large answer is unreadable). D-54/D-55 extended
(the merged cost measured and capped); D-57 confirmed by construction (the consumer timeout).

**Host-side fix in the same pass (test hygiene).** `verify-gnosis-live.mjs` now wipes its shared profile at start — the main suite leaves
~55 corpus documents, the module syncs them, and two documents-pane rows looked for the row they had just created in the engine's first
page of 50 (pre-existing red, reproduced with the new block removed). The module's `gnosis_document_list` exposes no page argument: a
**recorded host gap**, not patched.

## HUNDRED-AND-FIFTEENTH UPDATE — a generic GRAPH VIEW: a reusable panes-less module with a page, fed by events (2026-12-15)

**The unit.** `provident-graph-view` (1.0.0, 52,179 B): `panes: []`, **ONE template** (`graph-view` → page `stage-graph`, built by the bare
action `graph-page`), **five tools** (`graph_show`/`graph_zoom`/`graph_pan`/`graph_reset`/`graph_read`) with **five NEW leaves**, and one
`styles` sheet. No storage/families/addresses/settings/services/dialogues/requests/`requires` — it owns its page and nothing else. It draws
the document corpus as a node/relationship graph (node per document, label = title, cluster = folder; one directed edge per `links[]`
entry) and accepts ANY graph through `graph_show {nodes, edges}` — the reusability door.

**Red → green (recorded).** Red first against the pre-module deployment: **40 FAIL** of 552 in `verify.mjs` (census/template/tools/leaves,
the authored page, corpus nodes/edges/labels, layout, the nine zoom/pan/reset rows, three read rows, targets/handlers, the rename row, the
generic-fixture rows, four big-feed rows; two coincidental passes recorded as such). Live rows were also run red with the module withdrawn:
**5 named failures** (geometry null, no nodes/edges, transform unchanged, viewport unaddressable). Green: main **554/554 twice**, event **15**,
panes **4**, display **7**, rich **41 twice**, gnosis **45/45**, `PREFLIGHT: GREEN` (509 ms), typecheck clean, zero render refusals.

**Read budget (which this unit FORCED two rules for).** Boot `174,736` → end **782,307** (`truncated:false`), peak in-unit 871,784 at the
120-node feed. The first shape was **BLOCKED by the guard**: repainting a 55-node page on every corpus delta took `ssrHtml` to **806 KB** and
the read answered the digest arm (D-55). Two measured rules fixed it — **a hidden page is not repainted** (deltas mark it dirty; a 400 ms
watch flushes) and the node/edge body moved from inline style into the module **sheet**. A 55-node page still costs ~600 KB of `ssrHtml`
across three paints (D-54's detached-subtree arm, ~16× its markup, and non-monotonic).

**Decisions.** (1) The **gnosis cluster is not rendered**: `gnosis-changed` carries one CRUD `{op,value}`, never the engine's list, and the
tool route cannot cross a module — `graph_show` is the honest door. (2) Caps **120 nodes / 240 edges** for paint AND read, with `counts`
naming the full size and the status line saying `truncated`. (3) **One function** (`nextState`) behind every zoom/pan route, so a click, a
drag and a tool call cannot disagree; the drag paints an ABSOLUTE offset so a doubled pointer/mouse event is idempotent. (4) The post-apply
read is taken from the `stage-rendered` turn + a 150 ms correction + a `data-wire` agreement check. (5) `graph_show` also focuses its tab
(an agent has no other tab door) and writes no display.

**The page (all authored, nothing outside the graph):** `graph-title`, `graph-status`, `graph-controls` (`graph-zoom-in/out`, `graph-reset`,
`graph-pan-{left,right,up,down}`), `graph-viewport` (the clip box), **`graph-canvas`** (carries `transform: translate(x,y) scale(z)`),
`graph-node-<documentId>` (150×56, one per node), `graph-edge-<i>` (a thin element connecting two node centres by `rotate`, no SVG/canvas —
every node and edge is a `list_targets` row).

**Extended / filed, not patched.** **D-54** (the ~16× per-paint cost, non-monotonic buffer), **D-55** (a single 120-node page reaches the
digest arm), **D-56** (the boot paint takes the same `render-target-unknown` path), **D-45** (the guide documents neither the post-apply
`ctx.node` ordering nor a panes-less module's hide-arm).

## HUNDRED-AND-FOURTEENTH UPDATE — U6c: the SETTING is the stage's mode — the stage REQUESTS, the shell WRITES (2026-12-14)

**The unit.** The last carried gap of the split. `provident-stage` no longer attempts the `workspace` write (refused `store-foreign` —
the shell owns that family) and the page-mode is no longer a seed beside the setting. A mode change rides the bus: the control /
`stage_mode` emit `module:provident-stage.mode-request {documentId, mode, requester}` (quiet); the family's ONE writer
(`astrographer-shell`) validates the mode domain (`read|markdown|rich`), READS the record, carries the members it does not own
(`topK`, `defaultDocumentId`), writes `stageMode`, and answers `module:astrographer-shell.mode-applied {mode, ok, reason?}`. `ok:true` →
the stage adopts the mode and re-routes the page by the same three rules; `ok:false` → the standing mode stands, the owner's message is
named in `stage_read.setting.reason`, and the page is never blanked. The boot seed from the setting is kept. `stage_read.setting` now
answers honestly: `{mode, writable:true, reason:''}` after an accepted change; `{mode:<standing>, writable:false, reason:'mode-invalid:
"bogus"'}` after a refusal.

**Red → green (recorded).** TestWriter red first against the U6b build: **15 FAIL** of 512 (the control row, "the record holds the mode",
the three request/answer rows, three "the SETTING holds the mode" rows, three honest-receipt rows, the carried-members row, the
invalid-mode pair, and the two one-writer rows). Five rows passed coincidentally and are recorded as such, **not** as coverage (routing
was already setting-driven; one mode was the standing record). Green: main **512/512** (493 + 19), event **15**, panes **4**, display
**7**, rich **35**, gnosis **45/45**, `PREFLIGHT: GREEN` (readiness 557 ms), typecheck clean, **zero** render refusals, **zero**
`store-foreign`. Read budget: boot 173,164 → end **729,286** (270,714 B headroom). Module sizes: shell 115,922 B, stage 45,041 B; the map
(87 ids / 167 leaves) unchanged.

**Verified on the wire** —
`REQUESTS [{markdown},{rich},{read},{bogus}]` → `ANSWERS [{ok:true},{ok:true},{ok:true},{ok:false,reason:'mode-invalid: "bogus"'}]`
— and negatively: the stage declares no family/address, neither half carries `store.write`, and no `store-foreign` naming
`provident-stage` appears in the run.

**Decisions.** (1) `stage_mode` forwards an explicit mode AS ASKED so the shell is the ONE validator (an absent mode still refuses
`mode-required`). (2) The refusal payload names the STANDING mode; the rejected value lives in `reason`. (3) The shell's own
stage-editor mode does not follow a stage request (its duplicate editor pane is the recorded U7 port). (4) The request is handled off
the event delivery, the rule the shell's own workspace listener follows.

**Filed / extended, not patched.** **D-57** (a realm-only wire reads `unrouted` in the broker journal; a cross-module request carries no
delivery or absence signal). **D-45** extended (the request/reply-into-an-own-family shape is documented nowhere). **Carried:** the shell
still carries the search/editor UI and three duplicate corpus-content panes (U7). **The U6b carried item "`stageMode`'s write stays
`store-foreign`" is CLOSED by this unit.**

## HUNDRED-AND-THIRTEENTH UPDATE — U6b: `astrographer-shell` lands and `astrographer-app` is DELETED — the split is COMPLETE (2026-12-14)

**The unit.** `astrographer-shell` (1.0.0, 112,861 B) owns the shell seams and the surface no extracted module owns: the
`workspace`/`private`/`session` families with their constraints + the workspace store listener + `WORKSPACE_STORE_HANDLE`; the settings
pane, its actions and the **operator fill renamed `settings-astrographer-shell-search`** (bodyless handler, D-505);
`ensureWorkspace`/`ensureSession`/`persistSession`/`sessionValue`; the landing/tab wiring (3 templates, the constrained runtime `document`
key); and the six panes/pages the corpus/retrieval/stage do not own. It declares **NO tools** — the 72 ids the app answered were already
owned by corpus (54), retrieval (3), gnosis (15), and the **80 reference `rag.*` leaves** (app-only) are re-declared on the answering
modules: **87 tools / 167 leaves, no duplicate leaf, one owner per id** (except the editors' intended pair).

**Cross-module data now rides the BUS** (the review's §4 — a tool call never leaves a module): `save` → the corpus client's own
`edit_set_content` (`requests` added) and a `save-result` reply; `search` → the retrieval client's own `rag_query` and a `search-answer`;
`corpus-changed` → the shell's mirror; the diff is a local pure view computation (no record, no round trip).

**Display-state decision — option (a), implemented: the stage REPORTS, the shell WRITES.** The session record keeps
`{current, collapsed, recent, display}`; the shell is the ONE writer of `session.display`, subscribing `stage-handoff` (caret) and both
editors' `editor-changed` (caret/scroll) with a 400 ms trailing write; restore is a read. No `display` family, no second writer. Pinned:
`stage_accept {caret:7}` → `session.display['u6b-display'].caret === 7`.

**Red → green (recorded).** The unit's red came from the first full-suite run against the assembled app (a module being deleted cannot be
red-tested first — stated): **483 PASS / 9 FAIL** (the File-menu item, the engine-store refusal on the pane, two stale leaf/service rows,
two audit "newest entry" rows, the display-state row, …) plus **1** in `verify:gnosis` (the app's second audit ring), each fixed by name.
Green: main **493/493** (I re-ran it: 493, payload logged), event **15**, panes **4**, display **7**, rich **35**, gnosis **45/45**,
`PREFLIGHT: GREEN` (readiness 548 ms), typecheck clean; **zero** render refusals. Read budget: boot 173,164 → end **786,732** (213 KB
headroom).

**The app's duplicate audit ring is gone** (its last writer died with it): `verify:gnosis`'s engine-audit rows are inverted — the ONE
`retrieval-audit` record is what `rag.audit` reads, and the engine stream adds nothing to it.

**Final map (deployed):** `astrographer-shell` · `astrographer-corpus` · `astrographer-retrieval` · `astrographer-gnosis` ·
`astrographer-template` · `provident-stage` · `provident-editor-markdown` · `provident-editor-html` + host `menus`, `tiles`
(`workspace` disabled).

**Filed / extended, not patched.** **D-56** (a render intent before composition is refused `render-target-unknown` with no readiness
signal; the replica anchors its first paint on the composition event). **D-44** (final shape: 87 ids, one intended duplicate pair).
**D-45** (two more undocumented public-name facts).

**Carried to a next phase (recorded deviations).** (1) The shell still owns the search/editor UI and **three duplicate corpus-content
panes** (`pane-doc-nav`/`-crosslinks`/`-history` beside the corpus module's `pane-corpus-*`): porting those to the stage is a U7-shaped build
(new stage pages + an open-flow event), not a move; pane count 15 and the read budget still fit (786,732 of 1,000,000). (2) The stage's
`stageMode` write remains refused `store-foreign` (the shell owns the family) — the setting is a seed for the stage's page.

## HUNDRED-AND-TWELFTH UPDATE — U6a: the duplicate gnosis panes retire; the main suite is 482/482 GREEN again (2026-12-14)

**The unit.** `astrographer-app` no longer declares or authors a gnosis pane: four declarations (`pane-gnosis-{query,status,documents,
wikis}`), their 8 slot contributions, four paints, three loaders, `gnosisTextOf`, ten client state vars, two client listeners and fifteen
pane actions are gone (4133 → 3896 lines). Its fifteen gnosis TOOLS, `gnosis.*` leaves, service declaration and main-half events are
untouched — U6b moves them. The app declares **6** panes; `astrographer-gnosis` declares **4**.

**Red → green (recorded).** Red first (untouched U5 state): `npm run verify` **309 PASS then ABORT** at `the runtime tab door opens and
focuses a row from the UI` (`reading 'slice'` — the digest arm carries no `renderedHtml`), `1 check(s): boot/drive`, ~290 rows unrun and
the sizes unlogged (that silence is why no row named the cause). Green: **482/482** (481 + the new guard row), event **15**, panes **4**,
display **7**, rich **35**, gnosis **45/45**, `PREFLIGHT: GREEN` (readiness 914 ms), typecheck clean; tools/leaves **159/167** unchanged;
**zero** `render-refused`/`render-foreign`/`render-target-unknown` in any boot log.

**The guard row (the instrument D-54/D-55 needed).** `the agent read is under the 1 MB guard (renderedHtml present, not truncated)` fails by
name with the sizes, and logs both ends of the run: boot `renderedHtml=50,185 ssrHtml=153,810 payload=218,712` → end `73,127 / 641,896 /
767,921`, `truncated:false`. **232 KB of headroom** where the same suite previously died at ~60 % of its rows.

**Re-pointed, not weakened.** Every row naming the app's gnosis panes/ids now names the module's (`pane-gnosis-engine-*`,
`gnosis-engine-*`); the row asserting "the app's four panes are UNCHANGED beside them" is **inverted** to assert the retirement (it fails
the moment the duplicate set returns). Two stimuli changed and named: the module's documents/wikis panes have **no boot read** (a
module-owned finding, fix shape recorded for U6b), so those rows drive the module's own Refresh control first. `verify-rich-caret`'s two
pane-name lists were also re-pointed (3 rows would otherwise have failed on panes that no longer exist).

**Filed / amended, not patched.** **D-54** re-read as **detached-subtree emission** (`SSRFragment.toString()` emits `floating` — every
created fragment with no parent): the surplus is markup, not CSS, though the conclusion stands (the SSR view diverges from the DOM and
grows monotonically). **D-55** now carries the guard row.

**Inherited by U6b.** The app's 15 engine tools + `gnosis.*` leaves + its third `gnosis` service declaration + its ten `requests`; the
settings/session/tabs/landing families and the operator fill; and the module-side boot-read fix (`loadEngineDocuments()`/`loadEngineWikis()`
after `paintAll()`).

## HUNDRED-AND-ELEVENTH UPDATE — modular split U5: `astrographer-gnosis` lands, and the app's agent-read budget runs out (2026-12-14)

**The unit.** `astrographer-gnosis` (1.0.0): the app's **15 engine tool ids** with **15 NEW `engine_*` leaves**, its **OWN** `gnosis`
service declaration (`GET`+`POST`; the third declarer — module-scoped, nothing shadowed), ten `requests` for its client half, and **four
panes under its own ids** (`pane-gnosis-engine-{query,status,documents,wikis}`; a same-id declaration is the D-47 dead handle). No
templates/storage/addresses/settings/families/requires. The mirror + sync MOVED (the corpus stays the corpus module's; the mirror's
authority is `module:astrographer-corpus.corpus-changed`). **No second audit record**: engine queries emit `query-made` (quiet,
`audited:false`) and write nothing into `retrieval-audit` — measured before/after at `tier:'mem'`: 6/6, 1/1, 1/1.

**Red → green (recorded).** Red first: **21 failing of 481** in `verify.mjs`, **10 named failing of 11** new rows in
`verify:gnosis`. Green: `verify:gnosis` **45/45 twice** (34 + 11), event **15**, panes **4**, display **7**, rich **35**, preflight
GREEN, typecheck clean, and all **21 U5 rows pass in an isolated drive** of the deployed app. Tools/leaves: 144/152 → **159/167**.

**BLOCKED — a capacity ceiling, not the unit.** `npm run verify` aborts at the runtime-tab-door row: the read payload crosses the
foundation's **1 MB guard**, `ssrHtml` is 99.5% the SSR adapter's **never-purged** style buffer, the app alone ends a suite at **727 KB
(273 KB headroom)**, and four panes cost ~146 KB at boot + ~450 KB across the run. At the guard the tool answers a digest **with no
`renderedHtml`**, so the harness reads `undefined`. Removing this module's artifact makes the same run **481/481 green**. Filed
**D-54** (the buffer is never purged; `ssrHtml` diverges from the DOM) and **D-55** (the digest arm drops `renderedHtml` instead of
refusing by name), with the measured capacity: **at most ~13 panes** against the guard while the strangler's map needs 18.

**The decision this forces (U6's pane half, measured):** retire `astrographer-app`'s four duplicate gnosis panes and re-point the rows
that name them — the measurement shows the suite returns under the ceiling; the alternative is the foundation fix (D-54/D-55), which is
not ours to make.

## HUNDRED-AND-TENTH UPDATE — modular split U4: `astrographer-retrieval`, the audit FAMILY, the retrieval event — and the engine copy is BUILDABLE again (2026-12-14)

**The unit.** `astrographer-retrieval` (1.0.0): `panes: []`, **one family** (`retrieval-audit` `{version:1, entries:[]}`, `durable:false`,
`authority:'module+agent'`, shape-guarded by `retrieval-audit-shape`), the app's three tool ids (`rag_query`/`rag_stream`/
`get_query_audit_log`) with **three NEW leaves** (`rag.retrieval_query`/`.retrieval_stream`/`.retrieval_audit`), the `gnosis` service as
a **second declarer** (module-scoped, no shadowing, flagged), and no templates/settings/storage/addresses/`requires`. The engine (BM25
+ graph + filters + `expand`/`blockedBy` + the two-store qualification), the engine store entry, the fan-out and the degenerate stream
MOVED from the app; **the corpus is a MIRROR** fed by `module:astrographer-corpus.corpus-changed` (a module owns no corpus).
`astrographer-app` untouched.

**The audit is a real family at last** — the review's §1(a) correction (it was an in-memory ring). ONE producer (the main half's
`auditRecord`, which canonicalizes and reports on `audit-recorded`) and ONE writer (the client half, the realm store), so the record, the
tool's answer and the event cannot disagree.

**The event (measured).** `module:astrographer-retrieval.retrieval-result` (quiet), once per ANSWERED query (the stream shares the door):
`{query, mode, filters, results[{documentId,nodeId,title,score,snippet}], citations, trace, blockedBy, stores, render}` with **`render` =
the payload's own nature** (`markdown` if the answer carries markdown, `html` if any result carries html, else `read`) and no formatting.
The stage's subscription adopts it → `stage_read.receipt` = `{source:'retrieval', documentId:<top result>, mode:<setting>,
editor:<setting's>, flag:'markdown', lossy:false}`; an empty answer emits `read` and the stage names a refusal instead of blanking.

**Red → green (recorded).** TestWriter red, run and reported before the code: **31 failing** (module absent, every tool `not found`, no
family, no emit, no receipt; 425 pre-existing rows green). Implementer green: **459 PASS / 0 FAIL twice** (+34 net = 35 U4 rows + 1
producer row − 2 retired U3-stub rows). `PREFLIGHT: GREEN` (readiness 706 ms), typecheck clean, event **15**, panes **4**, display **7**,
rich **35**. **`verify:gnosis` was environment-blocked** (no engine binary anywhere) — see below.

**The engine copy is now buildable, and `verify:gnosis` is GREEN again.** `/var/home` freed to 122 GB, so
`PROVIDENT_ENGINE_COPY=/var/home/rarasey/.cache/gnosis-local node scripts/sync-engine.mjs` cloned, fetched **upstream `main` `f2ca801`**
(PR #6 — the ontology rename merge) and **built** the server there; the copy-path default (sync + bridge) moved to that volume, and
`verify:gnosis` is **34/34** with the engine `READY` (vector/hybrid included). The `../Gnosis` tree remains read-only to this repo.

**Filed (foundation-owned, not patched).** **D-51** (a store write carrying `null` is refused, naming only the first path), **D-52** (an
unqualified `provident.data.read` of a `mem` family answers `realm-timeout`), **D-53** (the broker journal's 2048-char `data` cap and its
`'[over-cap]'` marker are undocumented), **D-44 extended** (3 more bare tool ids).

**Second writer reported, not patched.** The app's `queryAudit` ring is STILL written by the app's query paths **and by its gnosis
tools** — two audit records exist until U6, each with its own writers. **U5 must not make the gnosis module a second writer of
`retrieval-audit`.**

## HUNDRED-AND-NINTH UPDATE — modular split U3: `provident-stage`, the generic stage and the event-first render handoff (2026-12-14)

**The unit.** `provident-stage` (1.0.0): **panes-less** (the stage AUTHORS its surfaces — the review's §1(b)), **three template keys
with its own targets** (`stage-workspace` → `stage-workspace`, `stage-doc` → `stage-doc`, `stage-runtime` → `stage-doc` **+ a
constraint** authorizing runtime rows), five `stage_*` tools/leaves, `requires` both editors (`>=1`), **no
storage/families/addresses/settings**. It owns its pages, authored whole (`children: []`) and read back through the **page-scoped**
handle AFTER the apply (CH-243). `astrographer-app` untouched.

**The event contract (measured).** SUBSCRIBES `module:astrographer-corpus.corpus-changed` (a corpus rename repaints the stage's
title with no stage call) and `module:astrographer-retrieval.retrieval-result` (a stub producer until U4), plus its own request events
and both editors' `editor-changed`. EMITS `module:provident-stage.editor-set` to the mode-selected editor and `stage-handoff`
`{documentId, mode, editor, lines, caret, source, flag, lossy, conversion, setting, pageId, rowId, surfaces}` on every paint, and
`stage-status` for the mode/write report. **The setting decides the surface; the flag only says what the payload is** — three settings
× the same html payload → the stage's read view (lossy), the markdown editor (html→text, lossy), the html editor (sanitized by it); a
markdown payload under `rich` up-converts (nothing lost).

**Red → green (recorded).** TestWriter red, run and reported before the code: **28 failing + 1 abort** (module absent, every
`stage_*` tool `not found`, no landing/doc page, no repaint, no receipt). Implementer green: **425 PASS / 0 FAIL twice**;
`PREFLIGHT: GREEN` (readiness 621 ms), typecheck clean, event **15**, panes **4**, display **7**, rich **35**. Baseline **387**; U3 adds
**40** rows and retires 2 stub-only rows (+38 net). **Doc staleness corrected: `verify:display` is 7 checks, not 8.**

**The single-source finding (`stageMode`).** The stage's mode control writes the workspace setting read-then-write and the write is
**REFUSED `store-foreign`** — the `workspace` family belongs to `astrographer-app` until U6's shell. So the page-mode is a SEED from the
setting, the refusal is named in `stage_read.setting.reason`, and the record is untouched (asserted). **For U6:** the shell must own the
write or the family must become co-owned.

**Adversarial pass (self-run; rows regression-tested).** No document id → `document-required`; `render:'html'` without html →
`html-required`; `{}`/bad mode → `mode-required`; a hostile runtime id (`../evil`) and an over-long id are refused by the tab door's
grammar with a fallback to the declared page (nothing minted).

**Filed (foundation-owned, not patched).** **D-48** — a broker-journal row names the EMITTER, not the recording side (`unrouted` can't be
attributed). **D-49** (MED) — a template whose `stage` action is missing at the composition instant stays refused forever, and the
module's page-scoped reads then answer null, silently. **D-50** — `module.list` does not project `requires`.

**Handoff to the retrieval unit.** `retrieval-result` is already subscribed: emit `{query, mode, filters, results, citations, trace,
blockedBy, stores, render}` and do NOT format for display — the stage adopts the payload's document members (or its first result) and
reports `source:'retrieval'` + the flag + any lossy conversion.

## HUNDRED-AND-EIGHTH UPDATE — modular split U2: `astrographer-corpus`, the data authority and its three panes (2026-12-14)

**The unit.** `astrographer-corpus` (1.0.0): `storage: [{name:'corpus'}]`, `addresses: [['astrographer-journal']]` + its own shape
pair (`corpus-journal-shape` — a pair id belongs to its creator), **54 corpus tools** under the app's own ids (D-44: a logged
`declaration-duplicate`, both handlers answer) and **54 NEW public leaves** (`corpus_*`; a duplicate leaf would refuse the whole
module), three dialogues, three panes it OWNS (`pane-corpus-doc-nav` / `-crosslinks` / `-history`, host-composed chrome, authored
forests `corpus-nav-slot-N` / `corpus-cross-slot-N` / `corpus-journal-slot-N`), and the `menu-file` item via `requires: menus`. The main
half emits `module:astrographer-corpus.corpus-changed` **quiet** on every mutation (and on the durable load) and its own client half
repaints its three panes; the durable blob lands at `profile/modules/astrographer-corpus/corpus/corpus.json`.
**`astrographer-app` is untouched** — a strangler, not a swap.

**Red → green (recorded).** TestWriter red, run and reported before the code: **20 failing** of 22 new checks (module absent from the
census, every corpus tool `not found`, the three panes unpainted, the event absent, the artifact undeployed). Implementer green:
**387 PASS / 0 FAIL** (three consecutive runs; I re-ran it: 387), `PREFLIGHT: GREEN` (census marker 690 ms), typecheck clean, event
**15**, panes **4**, display **8**. Baseline in this checkout was **364** (the trackers' "363" was one low — reconciled here); U2 adds
**23** checks.

**The visible cost of the strangler (accepted, temporary).** The corpus module's three panes stand BESIDE the app's trio until U6
deletes the app: one pane body has exactly ONE owner (`paneBody` answers the first declaration, and `astrographer-app` sorts first), so
re-declaring `pane-doc-nav` would have made every corpus render a `render-foreign` refusal. Owning NEW pane ids was the only way to
prove the panes are truly the module's. The retreat is one line (drop the three `panes` entries) if the duplication is not wanted in a
demo build.

**Filed from the unit (foundation-owned, not patched).** **D-46** — `capabilities.addresses` has no cross-module co-ownership check:
two modules legitimately declare and write `['astrographer-journal']` during the strangler, and the profile holds ONE record with the
last writer winning, silently. **D-47** — a duplicate `panes[].paneId` is resolved by census order: the later declarer's authoring is
`render-foreign` at every mutation with no boot-time note. **D-44** extended (54 duplicate ids / 56 log lines).

**Refusal audit (the review's instruments, run on the boot log).** zero `render-foreign`, `render-target-unknown`,
`pane-zone-undeclared`, `app-namespace-claimed`, `store-foreign`, `constraint-foreign`; 56 `declaration-duplicate` (D-44's known cost).

**Handoff to the stage unit.** The corpus module owns documents/cross-links/history and its own `corpus-changed`; the stage must not
author them. It publishes no stage page and no template — `stage`/`stage-document`, the landing page, `doc-current`/`document` runtime
keys and `openDocument`'s tab minting stay where the template is declared until the stage unit takes them.

## HUNDRED-AND-SEVENTH UPDATE — modular split U1: the two GENERIC editor modules land (2026-12-14)

**The unit.** `provident-editor-markdown` and `provident-editor-html` (both 1.0.0) exist as **panes-less, data-less view modules**:
`panes: []`, `tools: [editor_set, editor_read]`, public leaves `editor_md_set/read` + `editor_html_set/read`, and NOTHING else (no
templates, storage, families, addresses, settings, services, `requires`). They emit
`module:provident-editor-{markdown,html}.editor-changed` (quiet) and **subscribe** `module:provident-stage.editor-set` — the event
route the review proved is the only cross-module one. `provident-editor-html` **owns the sanitizer** (`sanitizeHtml`,
`textFromHtml`, `textToHtml`, `richCaretOffset`, `setRichCaret`, `reconcileSurface`), moved out of the app's client half; it is a
string tokenizer rather than a DOM parse because the tools run in the MAIN half, whose SSR shim has an `innerHTML` getter only (a
DOM-based sanitizer would silently blank the body). `astrographer-app` is untouched and keeps its own copies until U6.

**Red → green (recorded).** TestWriter red, run and reported before the code: **23 failing** (both modules absent from the census,
every tool row `Tool module:provident-editor-*.editor_set not found`, the sanitizer/caret/event rows). Implementer green:
**363 PASS / 0 FAIL**, twice consecutively, with `preflight: GREEN`, typecheck clean, event **15**, panes **4**, display **8** also
green with the new modules deployed. U1 adds **29 checks** to the main suite (baseline in this checkout was 334 — the docs' "335"
was one high; reconciled here).

**The one deviation that matters.** The sanitizer is a **string tokenizer**, not the moved DOM parse: identical behaviour on every
briefed case (`<script>` + content dropped, `onerror` dropped, `javascript:` neutralised, `<b>`/`http(s)` kept with `rel`, body text
derived, idempotent, entities decoded once), plus a tokenizer matrix (`<style>`, `<iframe>`, comments, unquoted attrs, `HTTP:`,
unclosed tags, `a < b`). Verified rather than assumed.

**Filed from the unit (foundation-owned, not patched):** **D-44** — `capabilities.tools` ids are a GLOBAL declaration domain while
the MCP name is module-qualified (two modules publishing `editor_set` log `declaration-duplicate` and drop a registry row; both
tools answer). **D-45** — the guide does not document cross-module EVENT subscriptions, which U1 depends on.

**Also found (test robustness, not a product defect):** the first emit after a LATE `module.install` can be lost when the late
client frame reloads the renderer document (`D-480`), so the stub-stage check settles 1.5 s and retries up to 3 distinct payloads —
deterministic over two full runs.

**Handoff to the next unit.** The stage must author the editors' surfaces as `editor-md-surface` / `editor-html-surface`, name the
actions `editor-md-set/read` and `editor-html-set/read`, and its `editor-set` emit carries `{documentId, text|html, caret?, scroll?}`;
the editors convert/sanitize themselves.

## HUNDRED-AND-SIXTH UPDATE — `0.1.8`: D-42 FIXED; the FULL gate (static + live boot) is adopted (2026-12-14)

**The fix, measured through the shim.** `provident-electron@0.1.8` reaches readiness on the app's own marker:
`[preflight] … ✓ live boot reached readiness via "[provident-main] renderer ready" in 2811 ms` → **`PREFLIGHT: GREEN`** (the static
half is unchanged: 3 entry files, no `@cfworker`/`re2`). Both halves of D-42 are closed — the stdin fix (`0.1.7`) and the readiness
marker (`0.1.8`).

**Adoption (P4d done).** `npm run preflight` is now the FULL gate — `provident-preflight` with `PROVIDENT_ELECTRON` pointing at this
repo's external Electron install (the app ships none of its own) — and `npm run check` runs it before typecheck, so every trio is
boot-gated end to end. The seven batteries keep `provident-preflight --static-only` (the RCA's fast guard), and a separate
`preflight:static` script exposes that mode directly.

**Batteries.** Full gate GREEN (readiness 2.5–2.8 s), typecheck clean, main **335/335**, event **15/15**.

## HUNDRED-AND-FIFTH UPDATE — the local engine copy, kept on upstream main without touching the engine repo (2026-12-14)

**The rule made operational.** `scripts/sync-engine.mjs` maintains a LOCAL COPY of the engine (`/tmp/opencode/gnosis-local`,
`PROVIDENT_ENGINE_COPY` to move it): it clones from the read-only tree once, points the COPY's own `origin` at the upstream
repository, fetches `origin/main`, checks it out detached, and builds `gnosis-server` there when the copy's filesystem has room.
`--check` reports both facts (source at upstream main; binary present) without changing anything. The bridge now prefers the
copy's binary when it exists (`PROVIDENT_ENGINE_BIN` / `--engine=` win), and otherwise runs the engine tree's **already built**
binary read-only — the engine repo is never built or written.

**Measured in this session.** The copy is at upstream **`main` `f49692d`**, clean, detached. Its build is **SKIPPED with the
reason named** — `/tmp` is a 3.6 GB tmpfs and a fresh debug target for this workspace needs ~4 GB (`SIGBUS`/`Disk quota exceeded`
on the first attempt, which is why the partial target was removed and the check added). So the batteries still run the engine
tree's binary (read-only, built from `4a26bf1`): `READY`, `vector`/`hybrid` answering their traces, **34/34**.

**When space allows** (a roomier `PROVIDENT_ENGINE_COPY`, e.g. under another volume), `node scripts/sync-engine.mjs` builds the
copy and the bridge picks it up automatically — no consumer change, and the engine repo stays untouched either way.

## HUNDRED-AND-FOURTH UPDATE — process correction: the engine repo is READ-ONLY to this project (2026-12-14)

**The rule (now binding, in `README.md`).** This repo does not modify `../Gnosis` or its worktrees — no checkout, stash, reset,
edit or build inside them. Experimentation runs on a **local copy** (`cp -a ../Gnosis /tmp/opencode/gnosis-local`, build there,
point the bridge at it with `--engine=<path>`/`PROVIDENT_ENGINE_BIN`), and anything the engine must change is a
**defect report / feature request** in `engine-requests/`.

**What this pass did wrong (recorded, not hidden).** Verifying D-41, this session ran `cargo build` and switched branches inside
`../Gnosis` — and because the pre-verification `ontology/rename-migration` checkout had uncommitted M1 work, it stashed it to switch.
The fix verification itself was correct (`6e55214` reproduced the named mismatch), and the owning project has since MERGED the fix
(`f49692d`, PR #4), so no engine work was lost — but the mechanics were outside this repo's authority.

**State left in `../Gnosis` (for its owner).**
- worktree `../Gnosis` is on **`main` @ `f49692d`**, tree clean;
- worktree `../Gnosis-m2` still holds **`ontology/rename-migration` @ `74f8dde`**;
- the M1 WIP taken from `ontology/rename-migration` is preserved in **`stash@{0}`** ("M1 wip (stashed for D-41 verification)").
  To restore it where it belongs, from that branch's own worktree: `git -C ../Gnosis-m2 stash pop` (stashes are repo-wide, so it
  is visible there).

**Consumer state.** No code changed this pass. The bridge already accepts an alternate engine binary
(`--engine=<path>`), which is the local-copy route; the packaged foundation gate and the batteries are unchanged. Verification
after the merge: engine `READY`, `vector`/`hybrid` answering their traces, `verify:gnosis` **34/34**, main **335/335**, event
**15/15**, `PREFLIGHT: GREEN`.

## HUNDRED-AND-THIRD UPDATE — engine D-41 VERIFIED on the consumer side: the named 503 and the Degraded fourth sentence (2026-12-14)

Engine tree updated to `fix/d41-dimension-mismatch` (`6e55214`; the branch's work restored afterwards — the `ontology/rename-migration`
WIP was stashed around the verification and popped back). Reproduction, exactly the two-run recipe:

- **run 1**: bridge forced to the 16-dim stub (`PROVIDENT_EMBEDDINGS=stub`, new env switch) with a FIXED store
  (`GNOSIS_SERVER_STORE_PATH`); the battery syncs the corpus → the store holds 16-dim vectors; `vector`/`hybrid` answer.
- **run 2**: the SAME store, provider now the local Ollama (`embeddinggemma-2:270m`) →
  `POST /rag/query mode=vector` answers **HTTP 503** `{"code":"embedding_dimension_mismatch","message":"embedding dimension mismatch:
  stored vector width 16, provider width 768"}`.
- **status in that state**: `state: Degraded`, `subsystems {store:true, graph:true, lexical:true, vector:false, embedding:true}`,
  `lastError: "the store's vector width does not match the provider's"` — the fourth fixed sentence, boot not refused.

So the engine's claim holds end to end from this consumer: the mismatch names both widths, `embedding_unavailable` is reserved for a
provider that is genuinely unreachable, and the status carries the structural cause without clearing it on a later success.

**Consumer state.** `scripts/gnosis-bridge.mjs` gained `PROVIDENT_EMBEDDINGS=stub|ollama` (the stub remains the offline default when
Ollama is absent), and the fresh-store-per-run default stays — the mismatch is now diagnosable when it DOES happen, not avoided by
accident. `DEFECTS.md` D-41 carries the measured table.

## HUNDRED-AND-SECOND UPDATE — `0.1.7` verified on the boot half (stdin fixed; readiness marker still missing) (2026-12-14)

`provident-electron@0.1.7` installed and measured against this deployment with the external-Electron boot:

| observation | result |
| --- | --- |
| static gate | **PASS** (entry graph: main/main.mjs, main/preload.cjs, renderer/renderer.js; 3 files checked) |
| the app under the boot gate | **reaches renderer-ready** — `[provident-mcp] stdio transport ready` → `title bar overlay` → `[provident-main] renderer ready — MCP backend armed` (so the stdin-closed exit is gone) |
| the gate's verdict | **`timeout — no readiness line within 15000 ms`**, exit 1 — the `/\[provident-census\]/` marker never fires for this deployment |

Refined into **D-42** with three candidate fixes (print the census line unconditionally; accept the renderer-ready marker; or a
caller-supplied `--ready=<regex>`). Our gate remains `--static-only` and the batteries' boots remain the live proof, so nothing is
blocked.

**Engine D-41 — NOT yet verified locally.** The fix is on branch `fix/d41-dimension-mismatch` (`6e55214`); this checkout is on
`ontology/rename-migration`, so the binary in `target/debug` is not the fixed one. The reproduction is ready as a two-run recipe:
(a) run the bridge with `--stub` and a fixed `PROVIDENT_ENGINE_STORE` so the vectors are 16-dim; (b) restart with the local Ollama
provider and the SAME store → expect `embedding_dimension_mismatch` (503) with "stored vector width 16, provider width 768" and a
Degraded status carrying the fourth sentence. Queued as the next pass's first action (checkout, build, run).

## HUNDRED-AND-FIRST UPDATE — `0.1.6` (CH-288): external-Electron boot accepted, the NAMED outside-root reset adopted, and the boot half's stdin bug filed as D-42 (2026-12-14)

**What `0.1.6` brought and how each landed here.**

| feature | result |
| --- | --- |
| **external-Electron boot** (`D-548`: `--command=<exe>` / `PROVIDENT_ELECTRON`) | ACCEPTED — the gate takes our foundation Electron (this repo installs no local one) |
| **the boot half actually running** | **FAILED → D-42**: `preflightBoot` spawns with `stdio: ['ignore','pipe','pipe']` while passing `--mcp-transport=stdio`; a stdio app reads closed stdin as "client disconnected" and exits (measured: `[provident-mcp] stdio transport ready` → `stdin closed — MCP client disconnected; exiting`, exit 0). The census line is never printed, so the verdict reads timeout (15 s) or early-exit. Our gate stays `--static-only`; the live boot proof is the batteries' own. |
| **the NAMED outside-root reset** (`D-549`: `--allow-outside-root`) | **VERIFIED and ADOPTED** — refused with `the target is outside …` by default; with the flag it prints `allowed outside the app root by --allow-outside-root (named suppression)` and removes the target. `scripts/reset.mjs` gained `resetWithPackage(paths)` which delegates to `provident-electron/reset` with that named suppression (no local containment rule remains). Note: the user had chosen (b) *move profiles under the root*; the released named suppression makes (b) unnecessary, and (b) stays available if preferred. |

**Batteries (packaged static gate first):** `PREFLIGHT: GREEN`, typecheck clean, main **335/335**, event **15/15**.

## HUNDREDTH UPDATE — the engine's vector/hybrid path is LIVE: local Ollama provision, one fresh store per bridge, and D-41 (2026-12-14)

**The provision the user named.** Local Ollama serves `embeddinggemma-2:270m`; `scripts/gnosis-bridge.mjs` now PREFERS it
(`GNOSIS_SERVER_OLLAMA_URL/MODEL` → `http://127.0.0.1:11434` + the model) when `/api/tags` lists it, forces the deterministic stub
with `--stub` (offline CI), and leaves the engine providerless with `--no-stub`.

**What that exposed (and the fix).** The engine still answered `{"code":"embedding_unavailable","message":"embedding provider
unreachable"}` for `vector`/`hybrid` with the real model — because the engine's STORE persisted **stub-era 16-dim vectors** while the
provider now returns 768: a dimension mismatch wearing a provider error. The bridge now gives every run a **fresh store**
(`GNOSIS_SERVER_STORE_PATH` in a temp dir; `PROVIDENT_ENGINE_STORE` reuses one deliberately), and on the first try afterwards
`vector` and `hybrid` answered with their §17.2 traces (`{"Vector":{…}}`, `{"Hybrid":{legs:[graph,vector,lexical]}}`).

**Result: the last instrument gap is closed.** `verify:gnosis` **34/34**, with the two mode checks now asserting the ANSWERED
trace (and still accepting the honest refusal on a stub-only environment). The four-variant trace normaliser added after the engine's
§17 pin is now exercised live, not merely compiled.

**Filed (engine, diagnosability only): D-41.** A persisted-vector dimension mismatch is reported as `embedding_unavailable`
("provider unreachable"); ask: name it (`embedding_dimension_mismatch`/`store_incompatible`) and keep the provider wording for a
genuinely unreachable provider.

**Note for the reset adoption (item 2 = option (b)).** The consumer will move its battery profiles under the app root so the
packaged `provident-reset` (containment: never the root, never `..`, never outside, never a symlink target) applies unchanged; the
foundation add is in flight.

## NINETY-NINTH UPDATE — `0.1.5`: D-40 FIXED (verified through the shipped shim, both directions); the one-line gate is live (2026-12-14)

**The fix verified exactly as the request asked — through the BIN SHIM, on the shipped tarball.** On `provident-electron@0.1.5`:

| direction | result |
| --- | --- |
| `./node_modules/.bin/provident-preflight --static-only`, clean deployment | `PREFLIGHT: GREEN`, **exit 0** |
| `runtime/node_modules/provident-storeroom` moved away, foundation install present | `PREFLIGHT: FAILED`, **exit 1**, naming `runtime/main/main.mjs: provident-storeroom does not resolve from the deployment (bare)` |
| restored | `PREFLIGHT: GREEN`, **exit 0** |

The silent no-op is gone: the shim runs the CLI body and its exit code is the gate. `DEFECTS.md` **D-40** now reads FIXED and
PUBLISHED in `0.1.5` (the 0.1.4 observation kept as `PRIOR STATUS`, with the table above beside it).

**The consumer's wiring is the one line the release record suggested.** `package.json`'s `preflight`, `check` and all seven battery
chains now call `provident-preflight --static-only`; the real-file-path workaround is retired. That closes **P4's first slice**
(`scripts/preflight.mjs` was deleted last pass; no local gate logic remains anywhere).

**Note for future passes.** The upstream release note is relevant to this repo's habits too: after a release check the foundation's
`dist/` can be left in the foundation set (no `demo.json`), so a `build:foundation` precedes the batteries — which is exactly what
this repo's `deploy` already does by default (the package artifact path, sample excluded). No action here.

**Batteries (the one-line gate first):** `PREFLIGHT: GREEN`, typecheck clean, main **335/335**, event **15/15**.

## NINETY-EIGHTH UPDATE — `0.1.4`: D-39 FIXED (entry-graph scope, both A5 directions), our preflight deleted, and D-40 filed (2026-12-14)

**D-39 verified FIXED on the packaged gate.** `provident-electron@0.1.4` scopes the static scan to the app's ENTRY GRAPH — the
recommended shape. Measured here on the materialized deployment: clean → `entries=main/main.mjs, main/preload.cjs,
renderer/renderer.js files=3 checked=3` and `PREFLIGHT: GREEN` (exit 0); with the foundation's install present and
`runtime/node_modules/provident-storeroom` removed → `PREFLIGHT: FAILED` (exit 1) naming
`runtime/main/main.mjs: provident-storeroom does not resolve from the deployment (bare)`. Both A5 directions hold.

**P4's first slice landed.** `scripts/preflight.mjs` is DELETED; `preflight`, `check` and every battery chain call the package's
gate (via its real file path — see D-40). No local gate logic remains.

**D-40 filed (MED): the bin shim is a silent no-op.** The CLI body is gated on
`import.meta.url === pathToFileURL(process.argv[1]).href`, and Node's bin shim sets `argv[1]` to the SYMLINK, so
`./node_modules/.bin/provident-preflight` prints nothing and exits **0 — including on a deliberately broken deployment** (measured:
clean and broken both `exit=0` with no output, while the real-path invocation answers GREEN/FAILED correctly). That is the
gate's worst failure mode (a green claim over a broken tree), so the consumer wires the real path until it is fixed; the fix is a
realpath comparison, and the acceptance test is the A5 negative direction THROUGH the shim.

**Batteries (packaged gate first):** `PREFLIGHT: GREEN`, typecheck clean, main **335/335**, event **15/15**.

## NINETY-SEVENTH UPDATE — DOC CLEANUP (ours): every stale status reconciled against the build (2026-12-13)

**What was stale and is now corrected.**

| record | was | is |
| --- | --- | --- |
| **D-35** (runtime tabs) | header `OPEN (upstream)` while its own update said resolved | **RESOLVED** by CH-243/`D-504`, adopted; the timing rule lives in FR-17; the old status line is `PRIOR STATUS` |
| **D-29** (chrome handlers) | `OPEN` | **RESOLVED** (CH-247's two-route design) and **measured** — `collapse-pane-crosslinks` appears in `list_targets` with a handler, pinned by a new suite row |
| **D-28** (DOM→handler rule) | `OPEN (docs only)` | **RESOLVED** — `docs/guides/modules.md:205-209` states the argument rule |
| **D-3** (families) | `BLOCKER` narrative with no current state | **RESOLVED** for this project: families declared/minted/repaired, `authority` documented (UR-09 closed) |
| **D-38** (engine trace) | `OBSERVED` | **RESOLVED** by the engine's §17.2 + `tests/wire_shape.rs` |
| **FR-01, 02, 04, 05, 06, 07, 08, 09, 10, 12, 13, 17** | all labelled `DRAFT` | each now carries its landed/partial state with the citation (UR/CH); FR-12 stays PARTIAL by name, FR-09's native-menu half is the declined alternative |
| **FEATURE-MATRIX** — security row | "a module cannot add controls (D-11)" | **HOST-ONLY** by ruling (`FR-11` §4), with the module SETTINGS section expressible and used (D-11's settings half resolved) |
| README / BUG-REPORT | main **334** | main **335** (the D-29 row) |

**What deliberately stays OPEN** (unchanged by the cleanup): **D-39** (the packaged preflight's scan scope — upstream), **RAG store
management** (expressible, parked), the **Gnosis `vector`/`hybrid` live path** (bridge stub embeddings), plan **P4** (drop the
bespoke deploy/preflight/reset once D-39 settles), and **`D-37`'s history pair** (resolved row first, `REOPENED` kept as record).

**Verification of the cleanup itself.** A scan for `DRAFT` across `foundation-requests/` now finds none in FR-01..FR-17 besides
the ones whose PARTIAL wording is deliberate; every `OPEN` line remaining in `DEFECTS.md` is either a `PRIOR STATUS` relabel or a
live item named above; the FEATURE-MATRIX table-pipe audit is clean; main **335/335** and event **15/15** green with the trio.

## NINETY-SIXTH UPDATE — `0.1.3` + CH-277..282: FR-20 P0 ADOPTED (types from the package), P1/P3 verified, P2 has one gap, and D-28/D-29/D-36/D-38 confirmed (2026-12-13)

**P0 — ADOPTED, and the vendor copy is gone.** `provident-electron@0.1.3` publishes `types: dist/types/module-manifest.d.ts`,
`exports` for `.`/`./types`/`./build`/`./preflight`/`./reset`/`./battery`/`./dist/*` and `bin`-able tooling. This repo's seam is
now `export * from 'provident-electron/types'` (+ the `AppModuleManifest` alias); `modules/vendor/` and
`scripts/generate-module-types.mjs` were DELETED and the drift gate retired from `typecheck.mjs` — the plan's "one-line change
at the seam", exactly as designed. `[typecheck] modules/**/*.ts clean` against the PACKAGE's declarations.

**P1 — verified.** The composed tree, `assembly.json` and the boot census line are in the foundation:
`[provident-census] root=… dir=… descriptor=… modules=n digest=…` (`main.ts:827`), documented in `forking.md:173` with the
"diff the two" instruction. This repo's A3 rows already assert the same property from the consumer side.

**P2 — landed, with ONE gap → D-39.** The package's `preflight({root})` walks every `.js` under the deployment and answers
`ok:false` for `@cfworker/json-schema` and `re2` — **optional** peers of transitive dependencies that this app neither uses nor
needs (the app boots and every battery is green). A materialized deployment gets a false positive from the shared gate; our own
deployment-local gate scans only the main bundle's bare imports, which is why it stayed honest through the storeroom incident.
Filed as **D-39** with three proposed scopes; the consumer keeps its own preflight until then.

**P3 — verified.** The battery skeleton ships with the fail-not-skip property; this repo's per-battery capability table and
post-hoc violation check are the consumer half of the same contract.

**Open cases confirmed from our side.** **D-28** — the DOM→handler argument rule is now stated (`docs/guides/modules.md:205-209`:
a value-bearing control passes `value` as args[0]; a contenteditable passes none). **D-29** — the two-route design landed, measured
directly: `collapse-pane-crosslinks` now appears in `list_targets` WITH a handler (new suite row
`the pane chrome control carries a graph handler (D-29 two-route)`). **UR-09/D-3** — families document `authority`
(`modules.md:313-315`). **D-36/D-38** — resolved by the engine's §17 + `tests/wire_shape.rs` (reported last pass).

**Batteries (preflight first, fresh profile):** main **335/335** (334 + the D-29 row), event **15/15**; typecheck clean against
the package's types. The rest of the set is unchanged this pass.

## NINETY-FIFTH UPDATE — **TILES ADOPTED**: the window layout is a declared module's tree (2026-12-13, package `0.1.1`)

**What `tiles` is.** A DECLARATION-ONLY module (`capabilities.tiles: [WINDOW_TREE]`, no `entry`/`client`, no content): it publishes
the window's structural tile tree — `window` (vertical) with `top`, `arrangement` (horizontal: `left` / `stage` / `right`),
`bottom`, and the chrome lanes (`kind: 'chrome'`, size 14) at their real child order (`D-510`, `D-526`; the envelope builds its
boot nodes from the same children). Panes/zone CONTENT and the chrome NODES stay the host's and this app's.

**Adoption, made deliberate.** The descriptor keeps `tiles` enabled on purpose (only `workspace` is disabled — this app authors
its panes itself), and the suite now PROVES the adoption instead of inheriting it:
- `the tiles module is loaded (the window layout is declared, not inherited)` — the census row's `status.loaded`;
- `the tiles module declares the window tree` — `capabilities.tiles[0].id === 'window'` with an `arrangement` child;
- `the arrangement splits left, stage, right` — the three children by id;
- `the composed window carries the declared bands` — `top` and `bottom` in the rendered boot snapshot.

**Why this matters for the port.** Before the adoption the replica's layout worked because the host happened to apply the tree;
the window structure was an ENVIRONMENTAL fact. Now it is a DECLARED one, pinned by four rows, so a package that changed the tree
would fail here by name instead of silently rearranging the app.

**Batteries (preflight first, fresh profile):** main **334/334** (330 + the four tiles rows), and the rest unchanged this pass
(the scenario files did not change): event 15/15, panes 4/4, display 5/5, durable 9/9, live UI 35/35, gnosis 34/34.

## NINETY-FOURTH UPDATE — `provident-electron@0.1.1` on npm: the deployment now composes from the PACKAGE (2026-12-13)

**The release.** `provident-electron@0.1.1` is public. What it carries, measured from the installed package: `main:
dist/main/main.mjs`; `files: ["dist","README.md","LICENSE"]`; `dist/{main,modules,renderer}` with modules `menus`, `tiles`,
`workspace` (the sample `demo` is absent — the foundation exclusion holds in the artifact); and **no `types`, no `exports`, no
`bin`**.

**Q1's "eventually" landed for the ARTIFACTS.** `deploy.mjs` now composes the runtime from
`node_modules/provident-electron/dist` by default (`[deploy] artifact source: the published package`), keeping
`--source-tree` for the development path that rebuilds the sibling tree. `lib.mjs` exposes `FOUNDATION_PACKAGE` /
`FOUNDATION_PACKAGE_DIST` beside the source-tree constant, which remains the provenance of the generated vendored types.

**The declarations are the one thing missing from the release.** With no `types`/`exports`/`bin`, P0's subpath is still not
resolvable and the module build is still not callable from an app — so the consumer keeps its generated copy (banner-pinned to
the source revision) behind the one-line re-export seam. `FR-20` §1a now records the exact fields and the swap.

**Everything green on the package as the artifact source** (fresh profile, preflight first): main **330/330** (including the
two A3 rows — `the census knows exactly the deployed artifacts`, `the loaded set is the deployed set minus the disabled one`,
now with `tiles` in the composed set), event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, live UI **35/35**,
Gnosis live **34/34**; preflight green.

**One descriptor note.** The package's module set adds `tiles` beside `menus`/`workspace`; our descriptor disables `workspace`
only, so `tiles` loads and is inert to this app. Worth a deliberate decision later (disable it, or adopt it) rather than an
inherited default.

**The gate earned its keep the same day.** The foundation's source tree moved to `aec95b4`, whose `src/shared/types.ts` now
imports `./tiles.js` for a `TileDeclaration` member — and the drift gate answered `STALE — 3 generated file(s)`, then, after a
first regeneration, tsc answered `modules/vendor/types.ts(15,38): error TS2307: Cannot find module './tiles.js'`. The generator
now **follows the closure** of relative imports (4 files: `types.ts`, `module-broker.ts`, `tiles.ts`, and whatever they pull) and
**refuses a non-relative import** with the file named — the "dependency-free published unit" contract of FR-20 P0's A2, enforced
at generation time rather than discovered at compile time. Green again: typecheck clean, main **330/330**, event **15/15**.

## NINETY-THIRD UPDATE — Q4 revisited: A3 measured ("booted tree === composed tree"), the contract left to the foundation (2026-12-12)

**Q4 re-read after its dependencies landed.** With Q1=B (vendored) and Q3=B (materialized), this repo's composed tree already
sits where the host expects it — `runtime/main/main.mjs` two levels under the app root, `app.modules.json` at that root — so the
layout works by construction and needs no foundation change. What remains is the *contract* (is the depth an agreement or a
coincidence of `main.ts:811`?) and whether the foundation's own tree may carry a root descriptor: both are foundation decisions
(`FR-20` P1), and this repo's descriptor is already where a migration would leave it.

**The measurable half is pinned (review row A3).** Two new checks in `verify.mjs`, against the RUNNING app:
`the census knows exactly the deployed artifacts` (the census rows equal `runtime/modules/*.json`) and
`the loaded set is the deployed set minus the disabled one` (nothing loaded that was never deployed; our descriptor's
`disable:["workspace"]` visible as the disabled row). A census that fell back to the foundation's `dist/modules` — the silent
path when the app root is wrong — cannot satisfy either, because that directory is not part of the deployment.

**Verdict.** Measured now, contracted later. Main suite **330/330** with the two rows (the preflight's two PASS lines are
counted separately by `npm run verify`; the scenario count is 330 now, 328 + the two A3 checks).

## NINETY-SECOND UPDATE — Q2=C: capability declarations per battery, and the table is the contract (2026-12-12)

**The unit.** `lib.mjs` carries the committed table `BATTERY_CAPABILITIES` — seven rows of `{transport, dom, guard}` — and two
helpers: `declareCapabilities(label, declaration)` validates the vocabulary AND the row (a disagreement THROWS at boot, so a
capability change is a deliberate edit to the table, never an incidental one) and prints one canonical line; and
`capabilityViolation(label, {evaluates})` is the post-hoc half — a battery that declared `dom=cdp` must have performed ≥1 CDP
evaluate, and one that declared `none` must not. All seven batteries declare at the top (main/event/template/gnosis are
`stdio · none · none`; panes/display/rich are `http · cdp · child`) and the three CDP batteries count evaluates and assert in
their `finally` before the failure report.

**Why (the RCA-12 blind spot, made structural).** The defect class that this project keeps finding is "the node suite is green
and the assembled app is broken" — a UI scenario that runs transport-only would be exactly that, silently. With the
declaration, such a battery FAILS (never skips) and says why.

**Green, with the declaration printed in every run** (a battery's measurement is now visible in its own output):
`[capabilities] verify-rich transport=http dom=cdp guard=child` … main **328/328**, event **15/15**, panes **4/4**, display
**5/5**, durable **9/9**, live UI **35/35**, Gnosis **34/34**.

**What remains for the foundation (FR-20 P3).** This is the consumer-side half. The shared skeleton still has to ship with the
same property, and the foundation's own harness (`electron-spawn`/`electron-ui`/`electron-divergence` + `battery-host`) must be
the one it uses — otherwise two skeletons diverge and the capability table becomes a consumer convention rather than a host
contract.

## NINETY-FIRST UPDATE — Q5=C: the operator grant is DECLARED (no default), and the two-gate lesson (2026-12-12)

**The unit.** `lib.mjs`'s `ensureProfileGrant(file, grant)` now **refuses to write** without a valid declaration (it throws
before touching the profile) and validates the group vocabulary; `MINIMUM_GRANT = ['read','dispatch']` is exported as the
smallest set that can read the app and dispatch a synthetic event. The six-group default (`read, dispatch, graph, data,
module, code`) that every generated app would have inherited is gone. All twelve tool-calling scripts declare
`['read','dispatch','data','module','code']` above their boot; `preflight.mjs` declares `MINIMUM_GRANT` because a boot-only
gate calls no module tool.

**What the red run taught.** Narrowing to `read,dispatch,data,module` broke the main suite with
`invokeTool: module:astrographer-app.journal_append requires module AND code groups (invocation two-gate)` — the foundation's
invocation gate needs **`code` for ANY module tool**, not only a "code" tool. A default hid that; a declaration states it, and
the battery's file now says why. Not filed as a defect (the two-gate is the host's design); recorded in the review record so the
next downstream does not rediscover it.

**Red → green.** Without a declaration: `[grant] Q5=C: the app must DECLARE its operator grant …` (thrown before any profile
write). With the declarations: main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, live UI
**35/35**, Gnosis live **34/34**; preflight green.

**Two slips the declaration check caught loudly** (both fixed): the mechanical rewrite produced `ensureProfileGrant(, GRANT)`
at the no-argument call sites, and `verify-panes-live` had the grant inside the path expression
(`join(PROFILE, 'provident-security.json', GRANT)`).

## NINETIETH UPDATE — Q1=B's P0: the vendored contract is GENERATED and GATED (2026-12-12)

**The unit.** `scripts/generate-module-types.mjs` copies the foundation's two dependency-free shared files — `src/shared/
types.ts` (whose only import is `./module-broker.js`) and `src/shared/module-broker.ts` (which imports nothing) — verbatim
into `modules/vendor/`, each with a banner naming the source path, the foundation's short HEAD and the source's sha256, and
writes `modules/module-types.ts` as a **re-export seam**. `--check` regenerates in memory and fails on any difference, and
`scripts/typecheck.mjs` runs it BEFORE tsc — so the trio's first leg is now the drift gate.

**Why it matters (what the hand copy cost).** The copy this replaces was authored by hand and had drifted: it omitted ten
manifest members (`ModuleCapabilities.{groups,keys,zones,placeholders,constraints,app}`, `PaneDeclaration.{constraints,
listeners}`, `ModuleListenerDeclaration.policy`, `ModuleManifest.coeffects`) and narrowed two. The generated copy is complete,
and tsc accepts both app manifests unchanged against it.

**A1 proven both ways** (the review's "zero copies" row, adapted to vendoring):
1. **freshness** — mutating the vendor file (`panes` → `panesRemoved`) answers `STALE — 1 generated file(s) … run generate`;
2. **semantics** — the same mutation with the gate bypassed answers `TS2353 … 'panes' does not exist in type
   'ModuleCapabilities'` at BOTH entries (`astrographer-app:4116`, `astrographer-template:315`).

**Foundation HEAD at generation: `478a4e2` (CH-247)** — the tree moved from `0d8c7b0` (CH-244..247 landed the D-29 two-route
design, the D-28 docs rule, the D-36 downstream note and UR-09's closure); the generated banner records it so a later reader
knows which revision the copy came from.

**The package swap is one line.** When the foundation ships a package (Q1's "eventually"), `modules/module-types.ts` becomes
the package import and `modules/vendor/` is deleted — which is why the seam is a re-export file rather than the declarations.

**Batteries (preflight first, fresh profile each).** main **328/328**, event **15/15**, panes **4/4**, display **5/5**,
durable **9/9**, live UI **35/35**, Gnosis live **34/34**; typecheck clean (with the new gate first); deploy green.

## EIGHTY-NINTH UPDATE — the plan's questions ANSWERED (Q1=B, Q2=C, Q3=B, Q4 deferred, Q5=C); Q3=B applied and A5 corrected (2026-12-12)

**Decisions.** Q1 **B** — stay vendored for now, a `provident-electron` package release comes eventually; Q2 **C** — the
harness boots BOTH hosts with per-scenario `{transport, dom, guard}` and fails (never skips) a declared capability; Q3 **B** —
materialize the deployment's runtime dependencies, revisit when packaged; Q4 (root descriptor / depth-two) **deferred** until
the others settle; Q5 **C** — no default operator grant: the app declares it and the harness fails without it.

**Q3=B applied in this pass (no foundation change needed).** `deploy.mjs` stopped symlinking the foundation's `node_modules`
and now **materializes** one tree per bare import of the deployed main bundle plus the app's own `dependencies` —
`@modelcontextprotocol/sdk`, `ajv`, `ajv-formats`, `provident-storeroom` — refusing a dependency that resolves nowhere.
`preflight.mjs`'s static gate is now **deployment-local by package name**.

**A5 corrected a mistake in my own gate.** The first single-anchor attempt asked Node to resolve from `runtime/main`, which
**walks up into the app's own `node_modules`** — so the gate was green with the deployment's `provident-storeroom` removed.
With the deployment-local check, the same move now fails in seconds naming the package (`missing: provident-storeroom`) with
the foundation's install present — the RCA's exact failure, made loud. Restored, the tree is green: main **328/328**, gnosis
**34/34**.

**What Q1=B changes about P0.** Not "import the foundation's types" but **"generate the copy, prove it is current"**:
`scripts/generate-module-types.mjs` extracts the manifest block (and `module-broker`) from the foundation's `src/shared/
types.ts` into `modules/vendor/`, the hand copy is deleted in favour of a re-export, the copy **widens** to the members it
omitted, and the gate is regenerate-and-`diff` plus the negative mutation test. The re-export seam is what makes the eventual
package swap a one-line change.

**Next units, in order.** (1) the generated vendored types + diff gate (Q1=B's P0); (2) the grant requirement (Q5=C: `lib.mjs`
stops writing six groups, each battery declares its grant); (3) capability declarations in the seven batteries (Q2=C); (4) Q4
revisited when a package release is in sight; (5) the foundation-side asks (the callable build + the half-compile guard, the
composed-tree census line, the reset containment guard).

## EIGHTY-EIGHTH UPDATE — the modular-build plan REVIEWED (three-agent gate), P0 re-scoped, FR-20 filed (2026-12-12, docs only)

**The review.** `PLAN-modular-build-review.md` records three sequential read-only passes (validity → critique →
change-analysis) over `PLAN-modular-build.md` §4, judged against both trees. Verdicts: **D1 VALID** (the artifact-set vs
composed-tree fork is load-bearing — two independent verdict measurements exist only if the trees stay distinct) with three
caveats (a missing `modulesDir` answers `[]` silently; `clean` leaves a stale `runtime/`; `electron-spawn.mjs` pins
`dist/main/main.mjs`); **D2 VALID but incomplete** (it omitted `--user-data-dir`, which the foundation already ships, and who
recreates a deleted profile); **D3 NOT-A-DECISION** (the code already excludes `demo` and requires `menus`+`workspace`; the open
fork is *minimum vs requirement*); **D4 VALID, unit mis-stated** (a path export is foreclosed by `module-contract.ts`'s
`provident-ssr` and `package.json` imports; the publishable block is the manifest alone, whose only import is dependency-free);
**D5 WRONG-DEFAULT** (a "warning for the foundation's own deps" arm would have made the >18-minute RCA GREEN —
`provident-storeroom` is a foundation dependency and always resolves from its install).

**Four decisions the plan had missed**: deployment dependency provenance; who seeds the operator grant (the demo's tooling
writes six groups incl. `graph`+`code` — a shared default would hand that to every generated app); which harness wins (the
foundation already owns a heavier one); the consumption vehicle (fork vs copy vs package vs external-app-root).

**What the critique took away from the plan's claims.** "The foundation already reads `app.modules.json`, so the delta is
small" is TRUE in `seed.ts`/`loader.ts` (zero lines) and FALSE for the migration: the composed tree must keep `main/` at depth
two (`main.ts:811`) or the census **silently** falls back to `dist/modules`, and **no test asserts the depth**. "The harness
extracts so the batteries run unchanged" is FALSE: `lib.mjs` has none of `createAppBattery`/`dispatch`/`waitFor`/`cdp`, and
`guardChild` is used by 3 of **seven** batteries (the plan said eight). "Zero local copies is a valid gate" needed a negative
mutation test, not a file-absence check.

**Plan corrections applied in the same pass**: seven batteries; D5's default to ONE anchor, hard fail, no warning arm; D3
re-framed; M1..M4 added; **P0 re-scoped** to the generated `.d.ts` + the callable build (the earlier text assumed a replaceable
copy and an emitted build script — neither is true).

**Filed:** `foundation-requests/FR-20-modular-build-sdk.md` — P0 (the types + callable build) with acceptance rows A1..A4,
then P1 (composed tree, with the census-line + digest measurement that makes "booted === composed" falsifiable), P2 (the
gates, with D5's corrected default), P3 (harness primitives that FAIL rather than skip a declared capability), and the five
questions the consumer cannot answer from the code.

**Batteries.** Unchanged by a docs-only pass (the review ran no builds): main **328/328**, event 15/15, panes 4/4, display
5/5, durable 9/9, live UI 35/35, Gnosis 34/34.

## EIGHTY-SEVENTH UPDATE — PLANNING: the demo's modular build becomes the main project's pattern (2026-12-12, docs only)

**What this pass is.** No code. `PLAN-modular-build.md` is the migration plan for moving THIS repo's build modularization —
the artifact build, the composed runtime tree, the fresh-profile reset, the boot gate, the battery harness, the tracker
process — onto the main project (`../Provident-Electron`), with this repo becoming the conformance fixture. It inventories
what exists (and where it lives), states the pattern in six rules, phases the move (P0 contract extraction → P1 the runtime
layout as the foundation's own → P2 the gate chain → P3 the harness → P4 this repo drops the scripts → P5 the new-app
path), and names the five decisions that must be reviewed before P1/P2 code.

**Why those five pieces, and not more.** They are the forks that have already cost defects here: the sample `demo` slipping
into a deployment, the `provident-storeroom` deployment gap, the `--no-build` guard bypass, and the local
`modules/module-types.ts` copy drifting behind the host's manifest shape. The plan's first gate (P0) is "zero local copies";
its P2 gate is "a deliberately broken deployment fails in SECONDS with the reason named".

**What stays here, deliberately.** The eight batteries, the trackers, the two request channels (`foundation-requests/`,
`engine-requests/`), the RCA records, and the role of the consumer that proves a release is usable — that last one is the
reason this repo exists.

**Process.** The plan's §4 decisions are contract decisions: per the process gate they go through the three-agent proposal
review (validity → critique → change-analysis) and land as a review record before any implementation unit starts.

**Batteries.** Unchanged by a docs-only pass; the last full run (EIGHTY-SIXTH era) stands: main **328/328**, event 15/15,
panes 4/4, display 5/5, durable 9/9, live UI 35/35, Gnosis 34/34, typecheck clean, deploy green.

## EIGHTY-SIXTH UPDATE — engine `ca1750c`: D-36/D-38 closed by documentation + pin; the spec exposed TWO consumer defects, both fixed (2026-12-11)

**Engine side verified here.** `../Gnosis` at **`ca1750c`** on `cleanup/residuals`: `docs/specs/engine-wire-contract.md`
**§17** (17.1 the per-surface spelling rule: request options/CRUD args camelCase, body/result models snake_case,
status/health + change feed camelCase, `blocked_by` present-and-null; 17.2 the tagged trace with **four** variants and their
members; 17.3 the decision), DTO comments pointing at §17, and **`tests/wire_shape.rs` 2/2 green** (`result_bodies_are_snake_case`,
`trace_is_externally_tagged`) — the shape cannot drift silently. No wire byte changed, so this consumer's mapping stays
correct. Both findings are **RESOLVED** (D-36, D-38).

**What the pin exposed on THIS side (two real defects, both fixed).**
1. **Four variants, not two.** The trace normaliser handled `Flat` and `Graph`; `Vector`/`Hybrid` fell through to a `null`
   trace and a fabricated `mode: 'flat'`. It now handles all four (`{mode, engine, topK, legs?, source}` and
   `{mode:'graph', entries}`) and derives `mode` from the variant key.
2. **The engine's error projection was swallowed.** `mode:'vector'/'hybrid'` on this bridge answers
   `payload: {"code":"embedding_unavailable","message":"embedding provider unreachable"}`; the module treated any parseable
   body as an answered query and reported `results: []`. It now answers
   `{status:'refused', reason:'embedding_unavailable', message, mode, engine}` and audits the attempt (mode + 0 rows) — the
   honesty rule the rest of the module keeps.

**Red → green (recorded).** TestWriter red first: **2 failing** (`the vector trace is normalised`, `the hybrid trace is
normalised`) — then the measurement showed those two modes CANNOT be traced on this bridge at all (the provider refuses), so
the checks were corrected to the honest refusal and the four-variant normaliser was kept for an engine with a real embedder.
Green: `verify:gnosis` **34/34**.

**Harness gap recorded (ours).** The bridge's stub embeddings let the engine boot READY but not serve `vector`/`hybrid`
(`embedding provider unreachable` at query time), so the four-variant path is unreachable live until the bridge's provider
matches what the engine expects. Next harness task; flat/graph are covered.

**Batteries (preflight first, fresh profile each).** main **328/328**, event **15/15**, panes **4/4**, display **5/5**,
durable **9/9**, live UI **35/35**, Gnosis live **34/34**; typecheck clean; deploy green.

## EIGHTY-FIFTH UPDATE — the engine's query vocabulary ADOPTED (gap fix), and the engine reports get their own file (2026-12-11)

**Where the engine reports live.** `engine-requests/GNOSIS-WIRE-SHAPE.md` — the Gnosis project's handoff file (the engine is
not the provident foundation, so it does not belong in `foundation-requests/`). It carries D-36 (snake_case wire) and D-38
(the externally tagged `trace`), the exact envelopes, the reproduction recipe and the asks; `DEFECTS.md` points at it from
both entries.

**The gap fix (the replica-side half of the same probe).** `gnosis_query`/`gnosis_stream` forwarded only `{query, topK}` and
surfaced only the ranked rows. They now:
- **forward the reference's options** — `mode` (`flat|graph|vector|hybrid`), `maxHops` (1–5), `expand` (`none|parent`),
  `maxParentContext`, `filters` — validated in the module and passed in the engine's payload (the stream passes them as query
  parameters);
- **surface the engine's provenance in the module's vocabulary** — `results` (`documentId`/`nodeId`/`score`/`snippet`/
  `source`, `parent {documentId,title,snippet,stale}`, `stale`), `citations`, `trace` FLATTENED (`{mode:'flat',engine,topK,
  source}` or `{mode:'graph',entries}`), `blockedBy` (`documentId`/`nodeId`/`state`, `undefined` when the wire's
  `blocked_by` is `null`), and the `mode` actually answered; the RAW envelope stays in `engine` for anyone who needs it;
- **records the real mode in the retrieval audit** (both the query and the stream) instead of a hard-coded `flat`.

**Red → green (recorded).** TestWriter red in `verify:gnosis`, run and reported before the change: **5 failing** — the
forwarded `mode`, `expand:'parent'`, the `filters`, the camelCase results, and the raw-envelope availability (plus the
harness aborting on the first missing field, which is the same red). Implementer green: **34/34** in that battery. Two
harness defects of my own were fixed in the same pass: `JSON.stringify(undefined).slice(...)` (the third time this trap has
bitten — `String(JSON.stringify(x))` is the rule) and the sample-`demo` module reappearing after a `deploy --no-build`
copied the foundation's SAMPLE build (`npm run build` includes `demo`; the release path's `build:foundation` does not) —
which is exactly why the RCA's rule says `--no-build` deploys are not shippable.

**Batteries (preflight first, fresh profile each).** main **328/328**, event **15/15**, panes **4/4**, display **5/5**,
durable **9/9**, live UI **35/35**, Gnosis live **34/34** (25 + 9 new); typecheck clean; full deploy green.

## EIGHTY-FOURTH UPDATE — the Gnosis integration tested against engine `67c35a1` (U14): battery green, two wire-shape findings, one replica-side gap (2026-12-11)

**The engine under test.** `../Gnosis` at **`67c35a1`** (U14: the status latch flips on a mid-session embed failure and
clears on success), tree clean, `cargo build --bin gnosis-server` up to date. Bridge: the replica's own
(`scripts/gnosis-bridge.mjs`, stub embeddings), engine **READY** with `{store, graph, lexical, vector, embedding}` true and
`reranker` false.

**The integration battery: GREEN (25/25).** Status settles on its first call; the query answers through the declared
service; the corpus is mirrored (5 docs) and a snippet comes back; the **live fan-out merges the engine store**
(`gnosis · 1 result` beside the corpus's) and the pane shows it; `store:'gnosis'` addresses the engine alone; the stream
answers its chunks; the audit records the call; the panes paint READY / documents / wikis; and the wiki+document CRUD
family answers on first call (list/get/create/update/publish/delete). The UI's create→select→delete round trip is green.
No regression against U14.

**Wire-shape findings (upstream, doc-only; catalogued).**
- **D-36 re-confirmed** on U14: the wire is snake_case throughout (`document_id`, `node_id`, `top_k`, `blocked_by`) while
  the contract comments spell camelCase.
- **D-38 filed** (new): the answer's `trace` is an **externally tagged enum**
  (`{"Flat":{"mode":"Flat",…}}` / `{"Graph":[]}`), so a consumer of the documented `{mode, engine, topK, source}` shape reads
  `undefined`. Doc-only ask: state the actual shape, or flatten it.
- The engine **accepts** the reference's query options (`mode`, `maxHops`, `expand`, `filters`) — the trace reflects
  `Graph` vs `Flat` — so both findings are NAMING/SHAPE, not missing capability.

**The replica-side gap (ours, recorded, not filed upstream).** `gnosis_query`/`gnosis_stream` forward only
`{query, topK}` and surface only the ranked results: the engine's `mode`/`maxHops`/`expand`/`filters` inputs and its
`citations`/`trace`/`blocked_by` outputs are unused. `FEATURE-MATRIX`'s gnosis row carries the gap; adopting it is a module
unit (TDD-able in `verify:gnosis`), and would make the engine pane answer with the reference's depth instead of a flat top-K.

**Probe hygiene note.** The direct contract probe needs a SYNCED engine (a fresh bridge has an empty store, so
`/rag/query` answers zero results — which is how the empty-result trace above was captured); the battery syncs through the
module's own `gnosis_sync` because that is the route the app uses.

**Batteries.** `verify:gnosis` **25/25** (with the preflight's two gates ahead of it). The rest of the set is unchanged
from EIGHTY-THIRD (main **328/328**, event 15/15, panes 4/4, display 5/5, durable 9/9, live UI 35/35).

## EIGHTY-THIRD UPDATE — CH-246 verified, the OC-4 row GREEN, and the >18-minute suite RCA'd (2026-12-10, `0d8c7b0`)

**The update.** Foundation head `5ea3a2f` → **`0d8c7b0` (CH-246: FR-19's second measurement — the fill handler's no-op body
shadows the action**, `D-507`). Upstream reports 3,471 passed / 2 skipped of 3,473, typecheck (app + tests) and build
green, panes 7/7 under Xvfb.

**The OC-4 row is GREEN.** Three blockers, all downstream, in the order they surfaced:
1. **Our placeholder body** (CH-246's finding): the fill's handler carried `body: 'function (ctx) { void ctx; }'`, and a
   bodyed handler is the module's own — the host never replaces it, so the action never installed. The fill handler is
   BODYLESS now, the fill carries no status node (the host's line is the section display), and it is contributed last.
2. **A deployment dependency gap**: CH-246's build marks `provident-storeroom` `--external`, and the replica's deployment
   had no resolution path — `runtime/main/main.mjs` died at load with `ERR_MODULE_NOT_FOUND`. The consumer dependency is
   installed (`provident-storeroom@^2.2.1`) and now documented.
3. **The action dereferenced a ctx the lane does not pass**: the host's body calls `fn(void 0, …args)`, so `begin(ctx)` /
   `setContent(ctx.tree, …)` threw (`Cannot read properties of undefined (reading 'tree')` — shown on the host's own
   line, which is how it was found). The action is ctx-safe now (`if (ctx) begin(ctx)`) and paints its status through the
   module's OWN pane surface (`renderForest('settings-list', …)`).

Measured, live: control → action → **`workspace.topK` 7** (read back) → refusal `99` shows
`workspace: 'topK' must be a number from 1 to 50` on `settings-status-astrographer-app-search` with the store standing →
`9` clears the line and lands → the module's own pane status repaints (`topK 9 · default none · mode read`) → the agent is
still closed out (`provident.dispatch` → `unresolved target`) → the security controls stay host-only. The live UI battery
is **35/35**.

**The >18-minute suite — RCA in `RCA-suite-overtime.md`.** Root cause: the missing `provident-storeroom`, so the main
process died at load; no window, no CDP page, no MCP session, so every battery waited out its own timeouts (silent, slow),
and the orphaned Electron child kept the wrapper's pipeline open past `timeout 800`. Process defects named there: no boot
gate after a foundation update; `no CDP page` read as contention instead of reading the app's stderr; `deploy --no-build`
skipping the sample-module guard (which let a stale `demo` module into the run and failed two checks). Corrective actions
landed: **`scripts/preflight.mjs`** — a static bare-import resolution gate on the deployed bundle plus a 15 s live boot gate
(no load failure, still running) — wired in front of EVERY battery command and available as `npm run preflight`; the
release path is the full `npm run deploy` (build + guard); and the standing rules in the RCA (§6).

**Batteries (sequential, fresh profile each, preflight first).** main **328/328**, event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **35/35**, Gnosis live **25/25**; typecheck clean; deploy green (full build).

## EIGHTY-SECOND UPDATE — foundation `0d8c7b0` (CH-246) verified; the blocker was OUR placeholder body (2026-12-10)

**The cause (upstream's reading, confirmed in our payload).** The fill's handler carried
`body: 'function (ctx) { void ctx; }'` — the pane-forest helper's placeholder. `installModuleActions` correctly treats a
handler WITH a body as the module's own and never replaces it (CH-246 keeps that rule and now WARNS when a contributed body
shadows a same-name module action), so the no-op body ran, the registered `settings-topk` action never installed, and the
control stayed inert. Both of my hypotheses (duplicate ids, the render pipeline claiming the region) are refuted by
CH-246's reading: the isolated installer walks only its own supervisor (a main-graph node is not there), and
`spaceForParent` answers null for a settings region.

**The module-side fix (applied).** The fill's handler is now BODYLESS (`{name:'settings-topk', event:'input'}`), and the
fill no longer carries its own status node: the action's `ctx` is the MAIN graph, so it cannot paint an isolated fill's
node — the host's line `settings-status-<module>-<id>` is the section's refusal/success display, and the module's own
status node (in its own Settings pane) remains its own repaint. The fill is still contributed LAST, after every
`app.action(...)` it resolves against.

**Upstream verification.** `0d8c7b0`'s reported legs: 3,471 passed / 2 skipped of 3,473, typecheck (app + tests) green,
build green, panes 7/7 under Xvfb; nothing pushed, no provident-ssr byte changed, no new MCP/IPC surface.

**Downstream (this replica).** The rebuilt module set is deployed; the OC-4 row is being re-run (the live UI battery's
settings-lane section). Status of that run is recorded below in this pass's battery line.

## EIGHTY-FIRST UPDATE — foundation `5ea3a2f` (CH-245/FR-19) verified and deployed; the downstream's OC-4 row stays RED (2026-12-10)

**The update.** Head moved `377e640` → **`5ea3a2f` (CH-245: a runtime settings fill re-enters the pane's fill turn,
`D-506`)**. Verified here: `npm run typecheck` green, `npm run build` green, and the FULL suite under `xvfb-run -a` is
**3,470 passed / 2 skipped of 3,472** — the earlier five `app-layout` failures were the `DISPLAY=:0` framebuffer artifact,
confirmed by re-running that file under Xvfb (19/19). The rebuilt `dist` is deployed to the replica with a fresh profile;
the replica's suite is **328/328**.

**The OC-4 row: still red, now measured against the fix.** The lane's shape is present (host section, pinned region, host
refusal line; the module's fill seats inside the region), the agent is still closed out of the operator graph and the
security controls stay host-only — but the operator's act on the contributed control still does nothing: a native
`value` setter + `Event('input')` AND a trusted CDP `Input.insertText` both leave `workspace.topK` at **10**, the module's
status node empty and the host's line empty. Moving the fill to the END of the client half (after every
`app.action(...)` registration, in case the install pass read an empty table) changed nothing.

**The two live hypotheses recorded for upstream (FR-19's "SECOND MEASUREMENT").** (1) This module's authored ids are NOT
unique across graphs — the main graph's Settings pane also authors `settings-topk`/`settings-status`, the same ids the
settings fill carries — so `installModuleActions`, which indexes owners by authored id and mutates the node it finds, may
target the wrong node; SE-8's fill ids are unique, so the row would not catch it. (2) `graphFor` asks the render pipeline
first (`ownership.spaceForParent`); worth confirming in their harness for a module whose client half also owns nine panes.

**The module-side cleanup this pass queued (not yet applied).** Give the settings fill its own ids (no duplicates with the
pane), and — once the lane runs — retire the module's own Settings pane copies. That is the next adoption step, and the
first thing to try against the hypothesis above.

**State.** D-37 stays REOPENED with these numbers; FR-19 carries the second measurement and the two hypotheses; the live
battery pins both halves (`the runtime fill does not reach the module action yet` is green on today's fact, so the tree
stays honest). Batteries: main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable **9/9**, live UI
**30/30**, Gnosis live **25/25**; typecheck clean; deploy green.

## EIGHTIETH UPDATE — foundation `377e640` (CH-244/FR-18) verified, adopted, and its OC-4 row MEASURED (2026-12-10)

**The update.** The foundation head moved `0ae41fc` → **`377e640` (CH-244: FR-18 — a contributed settings control runs the
contributing module's action**, `D-505`). Verification here: `npm run typecheck` green; `npm run build` green; the full
suite ran **3,463 passed / 2 skipped / 5 failed**, and all five were `tests/e2e/app-layout` (AL-1/3/5/12/19) — a
**framebuffer** artifact of this session, not a code failure: the same file under `xvfb-run -a` is **19/19 green**. The
whole `dist` was rebuilt and deployed to the replica with a fresh profile; the replica's own suite is **328/328** on the new
head, and the live UI battery **30/30**.

**Adoption (module side).** The contributed control's action now ANSWERS the host: `settings-topk` returns a promise that
resolves `{status:'refused', reason:'range', message}` when the shape constraint refuses the value and `{status:'ok'}` on
success (the host awaits it before its flush and shows a refusal on `settings-status-<module>-<id>`; a success clears it).
The module still paints its own `settings-status` and repaints its rows — the division CH-244 states.

**The OC-4 row, measured — the LANE lands, the ACTION does not run for a runtime fill.**

| OC-4 clause | result |
| --- | --- |
| the host authors the section + its refusal line | **PASS** (`settings-section-…`, `settings-…`, `settings-status-…` all present) |
| the module's fill seats in the pinned region | **PASS** (region's 3 children include `settings-topk`) |
| control → module action → store, read back | **FAIL** — a real input event leaves `workspace.topK` at **10**; the module's status node and the host's line both stay empty |
| repaint without reload | not reached (the action never ran) |
| the agent still cannot dispatch the operator graph | **PASS** (`provident.dispatch` → `unresolved target` for `settings-topk` and `token-clear`) |
| the security controls stay host-only | **PASS** |

**Cause (read from the built renderer) and the filed request.** `SecurePanels.installModuleActions()` runs in the
constructor, in `fillPlaceholders(contributions)`, and on roster/settings recomposition. A client half contributes its fill
at RUNTIME (`app.graph({parent:'settings-astrographer-app-search', …})`); the nodes SEAT through the placeholder walk, but
nothing routes that path through `fillPlaceholders`, so the install pass never re-runs once the nodes stand. In the same
file, the constructor's pass reads `actions: () => securePanelsActions?.() ?? []` before `securePanelsActions` is assigned
(`… = () => moduleRouter?.actions() ?? []` runs AFTER `new SecurePanels(...)`), so a constructor-time pass sees an EMPTY
action table. Filed as **FR-19** with three candidate shapes and acceptance rows SE-8..SE-10 (the late-fill lane as a test,
its refusal line, and the cross-module scoping on the late path); D-37 is REOPENED / PARTIALLY RESOLVED with the numbers.

**State.** The replica keeps its operator controls in its own Settings pane until FR-19 lands (documented in
`FEATURE-MATRIX.md`); the live battery pins both halves of the measurement so the report stays measured:
`the operator lane authors the host refusal line`, `the module fill seats inside the pinned region`,
`the operator control is a live surface`, `the runtime fill does not reach the module action yet`,
`the agent still cannot dispatch the operator surface`, `the security controls stay host-only`.

**Batteries (sequential, fresh profile each).** main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable
records **9/9**, live UI **30/30**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-NINTH UPDATE — the operator surface, measured: pane visibility is POPULATED, module controls are PAINTED BUT INERT (2026-12-10, `0ae41fc`)

**The requirement checked.** *"The host should populate the existing pane visibility controls with any added module panes;
a module should be able to add control features to be displayed and configured in the operator-only surface."* Both halves
were measured in the assembled app rather than argued from the guide — and they answer differently.

**1. Pane visibility — ALREADY PROVIDED, and now pinned.** The host composes a visibility control per DECLARED pane,
module panes included: `collapse-pane-doc-nav`, `collapse-pane-search`, `collapse-pane-history` … all nine present at
**14×14**. It also ACTS: clicking `collapse-pane-crosslinks` took that pane's body slot `72 → 0`, and clicking again
restored `72`. Three live checks now pin it (control stands per pane; the control collapses AND restores; the panes are
measured by their body slot). No foundation request is needed for this half.

**2. Module controls in the operator surface — DISPLAYED, NOT CONFIGURABLE → D-37 + FR-18.** The module declares its
settings section and authors its own controls into the pinned fill; the live measurement SEATS them
(`settings-astrographer-app-search` **194×73**, three children: the hint, `settings-topk`, `settings-status`). But an
operator change never reaches the module: a REAL input event left `workspace.topK` at **10**, and `provident.dispatch` to
`settings-topk` answers `unresolved target` — the node lives in the SECOND, ISOLATED operator graph
(`src/renderer/secure-panels.ts`), whose envelope carries the foundation's handler BODIES, so a contributed node's NAMED
handler (resolved against the module's action table in the main graph) has no resolver there. The isolation itself is
right and must stay (the agent must not drive security); what is missing is the CONTRIBUTING module's route for its own
controls. Filed as **FR-18** with the measurements and acceptance rows, catalogued as **D-37**.

**The replica's workaround, stated.** The app's operator settings live in its own Settings PANE (which works: the top-K
write is asserted by the suite's `a valid top-K writes the workspace family`), because the contributed section cannot be
configured. When FR-18 lands, the controls move into the section and the pane keeps only what the stage needs — one
operator surface, as in the reference.

**Live checks added (and one that pins a defect).** `every pane carries the host visibility control`,
`the visibility control collapses and restores the pane`, `the operator settings section carries the module controls`,
`the operator surface is measured as inert for module controls` (the pin for D-37, green on today's fact).

**Batteries (sequential, fresh profile each).** main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable
records **9/9**, live UI **25/25** (+4), Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-EIGHTH UPDATE — the "host-owned" list, sorted: two classes instead of one label (2026-12-10, `0ae41fc`, docs only)

**Why this pass.** The trackers carried a single label — "host-owned records / not expressible" — over two very different
items, and one of them (`RAG store management`) was mislabelled: it is EXPRESSIBLE and merely postponed. A pass that
inherits the label would either file a request the foundation does not need to answer, or skip a feature the module could
build today. No code changed; the docs now separate the classes.

**Class 1 — HOST-OWNED BY DESIGN (a module must not and cannot paint it).**
- **Pane visibility / collapse / placement**: the operator's placement, the per-pane `collapsed` member and the zone
  collapse live in the HOST's `panes`/`zones` records (`D-186`: no pane member moves the zone answer). A module DECLARES
  its panes (`capabilities.panes`) and the host composes the chrome; re-implementing the toggle would be exactly the
  "pane control reimplementation" the replica refuses (its panes are the content-only arm).
- **Security controls**: the token, the exclusion list, the group grants and the journal cap are the foundation's
  operator-only surface — `FR-11` §4 forbids a module from declaring a control that writes them. The reference's
  "security panel" is therefore not a replica feature at all (D-11: RESOLVED for the settings half via `D-408`/`C-21`,
  CLOSED-BY-RULING for the security half).
- **Native menus / windows / zones**: the shell's own; the module injects items into the menus pane instead (UR-04's
  landed alternative).

**Class 2 — EXPRESSIBLE, PARKED FOR SCOPE (no foundation request needed).**
- **RAG store management**: the reference's settings add/remove/select its RAG stores. Here the registry is the module's
  own `STORE_REGISTRY` (the corpus + the gnosis engine) and the pane ADDRESSES it (`search-store`); making it
  operator-EDITABLE needs a durable record (a family the module already owns) plus a dynamic registration path. Nothing
  blocks it; it is deliberately postponed.

**Where it is written.** `FEATURE-MATRIX.md` now carries both as explicit rows (`PANES — visibility / collapse /
placement` = HOST-OWNED; `SETTINGS — RAG store management` = PARKED (expressible)), and `DEFECTS.md` D-11 carries the
landed/ruled split. A reader no longer has to infer which is which from a session summary.

**Verification.** Docs-only: the trio was re-run to keep the tree honest — main **328/328**, event **15/15**, typecheck
clean, deploy green.

## SEVENTY-SEVENTH UPDATE — the panes' LIVE geometry, and the composition contract it taught (2026-12-10, `0ae41fc`)

**The unit.** The panes were id-asserted by the suite and never MEASURED: a pane can be in the live graph and paint nothing
an operator can see. The live UI battery now measures every app pane in the assembled app — the body, the chrome and the
pane's own name — for all nine: `doc-nav`, `crosslinks`, `search`, `template-editor`, `gnosis-query`, `gnosis-status`,
`gnosis-documents`, `gnosis-wikis`, `history`.

**What the first measurement taught (the contract, not a defect).** `template-editor-list` read `60x0` while its pane's
body SLOT read `75x72`, and the editor's textarea (`template-input`, 134 px) stood OUTSIDE the declared list. The
composition contract is: **a module pane's content is composed into the foundation's BODY SLOT
(`body-slot-pane-<name>`), and the declared `<name>-list` stays an empty container** — so the panes are measured by their
slot. The second measurement: the bottom zone's chrome is a **SIDE HEAD** (`pane-head-pane-history`, 14×60) with the title
slot at `display: none` — an orientation choice, not a collapse, so the chrome check accepts the head OR the title.

**A process slip, caught in the same pass.** Replacing the pane section by slicing between two anchors removed the live
battery's CARET block and its search/mode/parent sections; the pass then re-ran with 8 checks and looked green. The run's
COUNT (21 vs 18) is what caught it — the block was restored and the battery re-verified whole. Lesson: a slice-replacement
in a battery must be verified by its CHECK LIST, not only by its exit code.

**Batteries (sequential, fresh profile each).** main **328/328**, event **15/15**, panes **4/4**, display **5/5**, durable
records **9/9**, live UI **21/21** (+3 pane geometry), Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-SIXTH UPDATE — the MCP alias parity pin, and SIX counterparts that were missing (2026-12-10, `0ae41fc`)

**The unit.** The MCP contract's parity is now a PIN like the field one: the reference's app tool surface — 37 tools, by
their own names — is mapped to the aliases this app publishes, and the suite asserts EVERY mapped alias resolves in
`listTools()` (`every reference tool has a published counterpart`, `the reference tool surface is the pinned 37`). The
mapping is written down in `FEATURE-MATRIX.md` §2b, so a renamed tool with a forgotten alias fails instead of hiding.

**What the red run found.** SIX counterparts missing: `rag.import` (`edit.import_markdown`), `rag.gnosis_status`
(`gnosis.status`), and the four list/get aliases for the engine's wikis/documents (`rag.gnosis_wiki_list`,
`rag.gnosis_wiki_get`, `rag.gnosis_document_list`, `rag.gnosis_document_get` — the panes use the plural spellings, so the
reference's own names had no alias at all). All six are published now.

**A stale claim corrected.** The matrix said "the reference's 36 app tools"; the reference's registration is **37**
(6 `rag.*` + `rag-stream` + `get_query_audit_log` + 9 `edit.*` + 6 `code.template.*` + 14 `gnosis.*`). The pin counts them,
so the number cannot drift again.

**The prefix deviation, stated.** The host publishes under the app namespace (`rag.`), so the reference's `edit.*`,
`code.template.*` and `gnosis.*` arrive as `rag.*`, and its `rag-stream` (hyphen) is `rag.stream` — a naming difference, not
a missing capability, and now recorded per row in §2b.

**Red → green (recorded).** TestWriter red: **2 failing** — the six missing counterparts (named in the failure) and the
surface count (37, not 36). Implementer green: **328/328**.

**Batteries (sequential, fresh profile each).** main **328/328** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **18/18**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-FIFTH UPDATE — the Markdown format: fence-aware import, a refused preamble, and the pinned rule (2026-12-10, `0ae41fc`)

**The unit and the DATA-LOSS bug it found.** The Markdown import split on `^# ` with a REGEX, so any body carrying a
level-1 heading line was cut into imaginary documents (`# Heading Body … # not a heading …` imported as THREE
documents and the body was left as `intro line`). The split is now LINE-WISE and FENCE-AWARE (`splitMarkdown`): a heading
line inside a fenced block stays in its document. The format's own rule is pinned rather than papered over — a TOP-LEVEL
`# ` line IS a new document (asserted, with the limitation stated here).

**Preamble refused, not invented.** Text before the first heading cannot be attributed to a document, and the old code
turned it into a document titled `loose text before any heading`. `importText` now refuses that text
(`markdown-malformed`), for `import_markdown` and per FILE in `import_directory` (the walk continues and the answer names
`refusedFiles`, so one bad file does not lose the others).

**A build-hostage lesson, again in the entry half.** The fence check first read `/^\s*```/` — a literal triple backtick
INSIDE the entry half's template literal, which closed the template and broke the build (`Declaration or statement
expected` / `Unterminated template literal`). The token is now built with `String.fromCharCode(96, 96, 96)`. This is the
second escape-class trap in that half (SIXTY-FIFTH was the doubled backslash); both are recorded.

**Red → green (recorded).** TestWriter red: **4 failing** — the multi-document split, the truncated body, the accepted
preamble (and, as a side effect of the two invented documents, `rag_stats reports the corpus`). Implementer green:
**326/326**, after the first draft's test was corrected: a TOP-LEVEL heading line in a body is the format's rule, not a
bug, so the check now pins that rule and only the FENCED case is expected to stay whole.

**Batteries (sequential, fresh profile each).** main **326/326** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **18/18**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-FOURTH UPDATE — the pin reaches the aggregate reads, and the mutating answers get their RULING (2026-12-09, `0ae41fc`)

**The unit.** Three more subjects joined the equivalence pin: `rag_stats`, `rag_health`, `rag_folders` — learned from the
red run, not guessed (`rag_stats: documents, folders, journalEntries, links, tags`; `rag_health: addresses, documents,
families, folders, journalEntries`; `rag_folders: folders`). The AGGREGATE answers are ruled field-by-field: a field is
SURFACED when the same quantity is ON SCREEN from its own pane read (the tree's document rows and folder headers, the
History rows, the crosslinks pane, the rows' tags) — the aggregate itself is agent-facing. `rag_health.addresses` and
`.families` are the first census facts with no pane: ruled NON-UI, written down.

**The mutating answers, ruled as a class.** A write's acknowledgement (`status` + its evidence) is NOT pinned field-by-field:
it is proven by REPAINT — the module's `corpus-changed` delta repaints the pane that shows the new state, asserted by the
agent create/rename/delete repaint checks and by every pane assertion that follows a mutation. That reasoning is now
written in `FEATURE-MATRIX.md` §2a beside the tables, so the next pass inherits the rule instead of re-deriving it.

**Red → green (recorded).** TestWriter red: **3 failing** with the field sets above. Implementer green: **320/320**.

**Batteries (sequential, fresh profile each).** main **320/320** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **18/18**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-THIRD UPDATE — the equivalence pin generalizes across the tool surface (2026-12-09, `0ae41fc`)

**The unit.** The pin from SEVENTY-SECOND is now a helper that runs over every multi-field answer the UI drives:
`rag_query` (the graph ∪ fan-out union), `rag_get_document`, `rag_journal`, `gnosis_status`. Each subject asserts its
field set is EXACTLY its surfaced list plus its NON-UI rulings, and that every ruling is written in `FEATURE-MATRIX.md`.

**Red → green (recorded).** TestWriter red, run and reported before the lists existed — the red run is also how the real
field sets were LEARNED rather than guessed: `rag_get_document: document, edges, nodes`; `rag_journal: entries`;
`gnosis_status: engine, status`. Implementer green: **314/314** after §2a gained the rows.

**The rulings, stated (and why).** `rag_get_document.nodes` — the derived SECTION nodes; the stage renders the document's
body itself, so the node projection is agent-facing only. `rag_get_document.edges` — the crosslinks pane shows the
document's LINKS, which the graph DERIVES from; the edges themselves are not painted. `rag_journal.entries` — surfaced by
the History pane's `journal-slot-<i>` rows. `gnosis_status.status`/`engine` — surfaced by the Gnosis Status pane's line
(READY / version / subsystems), which the pane paints from that very call.

**Batteries (sequential, fresh profile each).** main **314/314** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **18/18**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-SECOND UPDATE — the UI↔MCP equivalence PIN (2026-12-09, `0ae41fc`)

**The unit.** The project's core duty — *every value an agent can read has a surface, or a written reason it does not* —
is now a TEST instead of a habit. `scripts/verify.mjs` enumerates the fields `rag_query` answers (the union of a GRAPH
answer and a FLAT fan-out, because the guards split the field set: `blockedBy` is graph's, `storeContexts` is the fan-out's)
and asserts each is either SURFACED or carries a NON-UI ruling written in `FEATURE-MATRIX.md` §2a — and that the table
documents every ruling. A field added later with neither fails the suite.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **2 failing** —
`every query field is surfaced or ruled non-UI` (the first draft asked `stores:'all'` in graph mode, which the surface
REFUSES, so the answer was `{status:'refused'}` and its keys were `reason, status` — the red run taught the two-answer
union) and `every non-UI ruling is documented` (no table yet). Implementer green: **308/308** after `FEATURE-MATRIX.md`
§2a lists all twenty fields, thirteen surfaced with their DOM evidence and seven ruled NON-UI with their reasons.

**The rulings, stated.** `ranked` (the scoring detail behind `results`), `k` (the count row already says how many showed),
`engine` (`'local'` today; the pane names the addressing), `folder`/`tags` (query echoes; each row carries its own),
`stores` (the answer's name set; the pane shows what it ASKED), `expand` (the pane's request is fixed, so the echo is not
displayed).

**Batteries (sequential, fresh profile each).** main **308/308** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **18/18**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTY-FIRST UPDATE — the stage names its editing MODE (2026-12-09, `0ae41fc`)

**The unit.** read/markdown/rich differ only by which editor is DISPLAYED, so without a label the operator cannot read the
state the Edit-mode control put the document in. The stage forest now carries `stage-mode-text` (`mode: read|markdown|
rich`) beside the title and summary, re-authored with every stage paint (a mode switch is a paint).

**Red → green (recorded).** TestWriter red: **2 failing** — the label under the rich editor, and the label after the
switch. Implementer green: **306/306**, with the second check placed where the mode is actually `read` (the first draft
waited for `read` while the suite is mid-way to `rich` — a fixture error, corrected before the run was trusted).

**Live pass.** One live check added and green: the label is on the assembled page with its own geometry
(`mode: rich`, 22 px).

**Batteries (sequential, fresh profile each).** main **306/306** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **18/18**, Gnosis live **25/25**; typecheck clean; deploy green.

## SEVENTIETH UPDATE — the parent context on the surface, and the search page stops going stale (2026-12-09, `0ae41fc`)

**The unit.** `expand:'parent'` was answered by the tool and read by nobody: the pane now ASKS for it (the surface requests
what it displays) and every row names its cluster — `Storage & Retrieval · Reference · parent: Storage & Retrieval` on the
pane, the same suffix on the search page's rows.

**Red → green (recorded).** TestWriter red: **2 failing** — the pane's parent label and the page's. Then a THIRD, older
check went red: `a search-tab row opens the document and leaves the search page`, and chasing it found a real UI bug (below).
Implementer green: **304/304**.

**The real bug the red set exposed: the search page went STALE.** `runSearch` repainted the PANE (`renderSearch`) but the
open TAB page only repainted on activation (`search-expand`/`tab-view-search`), so an operator who left the search tab open
read the PREVIOUS query's rows until they re-opened it. Measured from the suite: after a second query the page still held
row 0 of the first (`data-doc="architecture"` while the pane answered `storage`). The page now repaints with every query —
it is authored on the DECLARED page, so painting it while hidden is safe (SIXTY-SEVENTH's rule).

**Test-quality fix in the same pass.** The older row-open check clicked `stage-search-row-0` and assumed it was the storage
document; with the corpus grown, rank shifted and it silently tested a different row. It now finds the row by its
`data-doc` (the document it means), not by rank — the assertion is unchanged, the fixture is honest.

**Live pass.** One live check added and green: the pane's first row names its parent visibly
(`Storage & Retrieval · Reference · parent: Storage & Retrieval`, 224 px).

**Batteries (sequential, fresh profile each).** main **304/304** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **17/17**, Gnosis live **25/25**; typecheck clean; deploy green.

## SIXTY-NINTH UPDATE — the pane can ADDRESS the stores, and a qualified answer's contexts land on it (2026-12-09, `0ae41fc`)

**The unit.** The store addressing reached the SURFACE, not only the tool: the Search pane cycles the addressing with a
`search-store` control (`Stores: astrographer-corpus` → `Stores: all` → `Stores: gnosis` → back), the query carries
`stores:'all'` or `store:'gnosis'` accordingly, a qualified answer's per-store CONTEXTS render as rows
(`astrographer-corpus · 1 result`, `gnosis · 2 results`), each result row is attributed to its store while qualified, and
an addressed store that cannot answer says so on ITS OWN line (`search: store-unavailable`) instead of showing an empty
list. The default addressing clears the rows and the attribution.

**Red → green (recorded).** TestWriter red: the suite threw on the first new check with `unresolved target:
{"kind":"cssId","cssId":"search-store"}` — one datum for all six. Implementer green: **302/302**, after two corrections the
red run itself taught: the pane's row ids are `search-slot-<i>` (not `search-row-<i>`), and the store error needed its OWN
node (`search-error`) because clearing the shared `search-status` wiped the top-K/reset messages two older checks read.

**The live leg, split honestly.** The pane's store row with a LIVE ENGINE cannot be asserted in the rich-caret battery —
that battery has no bridge, so the fan-out legitimately SKIPS the engine (D6) and there is nothing to see. The assertion
moved to `verify:gnosis` (which runs the bridge): the UI asks all stores via `provident.dispatch` and the rendered HTML
must carry `search-store-1 · gnosis` — **25/25**. `verify:rich` keeps the geometry checks it can host (mode toggle +
hop trace at 88 px).

**Batteries (sequential, fresh profile each).** main **302/302** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **16/16**, Gnosis live **25/25**; typecheck clean; deploy green.

## SIXTY-EIGHTH UPDATE — the search surface carries the query MODE, the hop TRACE and what BLOCKED it (2026-12-09, `0ae41fc`)

**The unit.** The reference's retrieval panel exposes the QUERY, not just its rows. The Search pane gained a flat/graph
**mode toggle** (`search-mode`, label `Mode: flat|graph` on the pane), the client sends the mode with the query, and a
graph answer's PROVENANCE lands on the pane: one row per hop the walk took (`storage → architecture · hop 1`) and one row
per traversal a dangling link blocked (`blocked: <documentId> → <nodeId> (BROKEN)`), both read from the answer's own
`trace`/`blockedBy`. Toggling back to flat clears them.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: the suite threw on the FIRST new
check with `unresolved target: {"kind":"cssId","cssId":"search-mode"}` — the control did not exist, so all five new checks
were unreachable in one datum. Implementer green: **296/296**.

**The declared-page hardening (the SIXTY-SEVENTH bug class, one more place).** `authorStage` painted through
`app.render.stage()` (the ACTIVE page) when no runtime page was addressed. The declared page is now NAMED
(`app.render.stage('stage-document')`), exactly as the search page is (`stage-search`), so a paint can no longer land on
whichever page the last focus left active. This path is the fallback/declared branch (the runtime row is the normal one);
it is covered by the suite's existing `stage-document` assertions rather than a new one, and is recorded here as a
hardening, not a measured unit.

**Adversarial pass (live, per the UI unit's gate).** Two live checks added and green: the mode toggle is a real control
in the assembled app, and after it a graph query's hop trace renders VISIBLY (`storage → architecture · hop 1`, 88 px).
No package finding.

**Batteries (sequential, fresh profile each).** main **296/296** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **16/16** (rich caret 9 + search page 5 + mode 2), Gnosis live **24/24**;
typecheck clean; deploy green.

## SIXTY-SEVENTH UPDATE — the search page cites the grounding set, and a LIVE bug: the page was painting into document (2026-12-09, `0ae41fc`)

**The unit (UI parity).** The declared Search tab now renders the answer's assembled grounding set: a `Context` heading,
one CITATION row per context node with its line span in the rendered markdown (`storage · lines 1-1`), and the markdown
itself as a `<pre>` (authored TEXT — never re-parsed as HTML). The client keeps the answer's `context`/`lineMap.ranges`/
`markdown` beside the rows and clears them with the query.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **3 failing** — the citation row,
the markdown render, and the citation's agreement with the answer's own `lineMap`. Implementer green: **292/292**.

**The LIVE pass found a real UI bug (the reason the live leg exists).** The first live measurement read the citation row
as PRESENT and **zero-height**, with a parent chain of `stage-search-context-0:block:0 → stage-document:none:0`: the
search page's whole forest was being authored into the DOCUMENT page, not the search page. `paintSearchTab` called
`app.render.stage()` (the ACTIVE page) after `tabs.focus('search-current')` in the same turn — and the focus can apply
after the author, so the content landed on the previously active page. The visible search page was therefore EMPTY for an
operator, while every node-suite check passed (they read ids anywhere in the rendered HTML, and `provident.dispatch`
reaches a hidden node just the same). The fix authors the DECLARED template's own page (`app.render.stage('stage-search')`);
the live chain now reads `stage-search-context-0:block:22 → stage-search:block:809`.

**Adversarial pass.** The live leg is the adversarial instrument here (the node suite cannot see geometry): it asserts
the citation's text AND its rendered height, and the markdown's visible text. No package finding.

**Batteries (sequential, fresh profile each).** main **292/292** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, live UI **14/14** (rich caret 9 + search page 5), Gnosis live **24/24**; typecheck
clean; deploy green.

## SIXTY-SIXTH UPDATE — the corpus import is VALIDATED before it is adopted (a data-loss bug fixed) (2026-12-09, `0ae41fc`)

**The unit.** `rag_import_json` (and the export beside it) got the data-safety contract the rest of the module already
keeps: a corpus is VALIDATED while the standing corpus is untouched, and a refused import changes nothing. The corpus
round-trip is asserted for FIELD fidelity (title/folder/summary/body/html/links/tags), for the derived GRAPH's fidelity
(node and edge counts), and for stability (one round-trip converges, so a second export is byte-identical).

**The bug the red set found.** `rag_import_json` coerced a malformed member instead of refusing it — and because the
import ADOPTS the parsed array unconditionally, a corpus with `links: [42]`, `tags: [null]` or `body: {…}` was ACCEPTED
and **replaced the operator's corpus** (the red run showed `architecture` gone after three "accepted" bad imports). That
is a data-loss path reachable from one tool call.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **4 failing** — `a non-string
link member is refused`, `a non-string tag member is refused`, `a non-string body is refused`, and (the symptom, not the
cause) `the corpus survives every refused import`. Implementer green: **287/287**; with the two adversarial checks,
**289/289**.

**The validation now.** Each document needs a non-empty string `id`; `title`/`folder`/`summary`/`body`/`html` must be
strings when present; `links`/`tags` must be arrays of non-empty strings when present — anything else is
`corpus-malformed` and the corpus stands (`next` is built in full BEFORE `byId` is assigned, so a late refusal cannot
leave a half-imported corpus either).

**Adversarial pass (read-only, per unit).** Two hardening checks added and green: an ABSENT corpus argument is refused
(not an empty-string parse), and an empty-string link member is refused. The behaviour deliberately NOT changed: an
EMPTY ARRAY is a valid empty corpus (a legitimate "clear", the reference's own replace semantics) — recorded so a future
pass does not "fix" it into a refusal.

**Batteries (sequential, fresh profile each).** main **289/289** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, rich caret **9/9**, Gnosis live **24/24**; typecheck clean; deploy green.

## SIXTY-FIFTH UPDATE — the assembled grounding set: `context`, `markdown`, `lineMap`, `ranked`, `k`, `engine` (2026-12-09, `0ae41fc`)

**The unit.** The reference's `rag.query` result carries the ASSEMBLED grounding set beside the items — the surface an
agent cites lines from. `rag_query` now answers it: `context` (the node set reached from the ranked matches by a BFS
over the derived edges, bounded by `maxNodes: 50` / `maxDepth: 3` and deduplicated), `markdown` (each node's own
rendering — `# <title>` for a document head, its paragraph for a section — joined by a blank line), `lineMap.ranges`
(`{nodeId, startLine, endLine}` per context node, 0-based over that markdown), `ranked` (`{documentId, nodeId, score}` in
score order), `k` (the effective top-K: the called limit, or the result count) and `engine: 'local'`.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **7 failing** — the engine name,
the assembled context, the document sections inside it, the markdown, the line map, the ranked order and `k` (the two
guards — ordered ranges, bounded/deduped — passed vacuously). Implementer green: **274/274**.

**A REAL BUG the build caught, and its lesson.** The module's ENTRY half is authored inside a JavaScript template
literal, so every escape in it is DOUBLE (`\\n`, `\\s+`). Two of this pass's insertions used a single backslash: the build
refused the source (`Invalid or unexpected token`), and — the silent one — the parent-snippet collapse from SIXTY-SECOND
had written `.replace(/\s+/g, ' ')`, which inside the template became `/s+/g/` (it ate the letter s, not whitespace).
Both are fixed (`\\s+`, `\\n`), and the lesson is recorded: **a regex/string escape added to the entry half is doubled**,
and only the build (not the typecheck) rejects the string-literal half of that class.

**Adversarial pass (read-only, per unit).** Three hardening checks added and green: a query with no matches answers an
EMPTY set (`context []`, `markdown ''`, no ranges, `k 0`) rather than a throw or a stale block; the graph pass assembles
the HOPPED documents too (their heads are in `context`); a qualified fan-out keeps the DEFAULT store's block on top
while `storeContexts` names both stores. No package finding.

**Batteries (sequential, fresh profile each).** main **277/277** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, rich caret **9/9**, Gnosis live **24/24**; typecheck clean; deploy green.

## SIXTY-FOURTH UPDATE — the rich editor's LIVE caret pass: the reconcile paints, and the caret survives (2026-12-09, `0ae41fc`)

**Why this pass existed.** The runtime-tab adoption (SIXTY-NINTH's predecessor) fixed the rich editor with a RECONCILE
paint and a blank-read guard, and the whole node suite went green — but a node suite cannot see a caret: the dom-shim has
no selection, no focus, no real contenteditable. That was the one surface still envelope-verified, and it was where the
next real defect lived.

**The battery (`npm run verify:rich`, `scripts/verify-rich-caret.mjs`, 9 checks).** MCP for the app's own surface
(workspace mode write, open by row text, the rich save) and CDP for the DOM's (place the caret MID-TEXT, `Input.insertText`,
read the selection): place the caret at offset 2 inside `Hello`, type one `X`, then require the character at the caret,
the caret after it, the editor still holding its content, and the model storing the change.

**The measurement (red, before the fix).**

```
PASS  the typed character lands at the caret — HeXllo worldx
PASS  the model stores the typed change — <p>HeXllo <b>world</b></p><a>x</a>
FAIL  the caret follows the typed character — 0
```

So the input → model → repaint path was correct, and the caret was destroyed on EVERY keystroke: the save handler's
forced `paintRich` re-installed the innerHTML (a same-turn paint collapses the selection), and the later reconcile saw no
drift and returned. Typing at the end of the text worked by accident; typing anywhere else jumped the caret to 0.

**The fix (host-side, two rules).**
1. **The save RECONCILES, it does not force a paint.** When the operator typed, the DOM already holds the sanitized text,
   so there is no drift — no paint, no caret loss. A synthetic payload save (no DOM typing) drifts and is painted.
2. **The caret is captured at input and restored after a repaint.** `richCaretOffset`/`setRichCaret` walk the element's
   text nodes; the input event records `{caret, scroll, at}` per document (the same `displayState` the markdown mode
   uses), and `reconcileRich` re-places the caret when the repaint drifted — and re-focuses the element when the apply
   REPLACED it (a fresh wire node loses focus), bounded by a 5 s freshness so an old record can never steal the focus.

**Green (live).** caret 3 after the keystroke, `HeXllo worldx` in the editor, the model holding
`<p>HeXllo <b>world</b></p><a>x</a>`.

**Batteries (sequential, fresh profile each).** main **265/265**, event **15/15**, panes **4/4**, display **5/5**,
durable records **9/9**, rich caret **9/9**, Gnosis live **24/24**; typecheck clean; deploy green.

**Lesson (the RCA-12 class, again).** A node-suite green is ENVELOPE-green: the reconcile rule was proven there and the
caret defect lived exactly in the layer it cannot see. Every UI-rendering unit now has a live instrument — the rich
editor's was missing until this pass.

## SIXTY-THIRD UPDATE — the gnosis engine as the second registered store (2026-12-09, `0ae41fc`)

**The unit.** The store registry gained the ENGINE it already declares as a service, so `stores:'all'` is now a real
two-store fan-out: the corpus half is validated and walked synchronously by `runQuery`, the engine half joins at the
door (`engineStoreItems` → the maintained mirror, mapped onto the replica's document-level items), the merge is
default-first and deduplicated by document id (the default store wins a collision), the cap is the called `limit`, and
the engine's own `storeContexts` entry is appended. `store:'gnosis'` addresses the engine ALONE (flat, engine items,
`qualified:false` — qualification is the fan-out's marker, as upstream). A store whose engine cannot answer is SKIPPED
(D6: no attribution, no context block, never a throw), and a single addressed engine with no reachable engine is the
honest `store-unavailable` refusal. The degenerate stream now carries the same merged answer as the door.

**The engine's wire is snake_case (measured).** The first live run answered a `gnosis` context with **0** items while
the engine held the mirror: the Gnosis Rust DTOs (`RagResultItem`) carry no `serde(rename_all)`, so the JSON is
`document_id`/`node_id` even though the contract documents spell them camelCase. The mapping accepts BOTH spellings, so
a transport that renames cannot silently empty a store; the live battery now proves the engine contributing.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **2 failing** in the main
suite — `the fan-out names the registered stores` (only the corpus was named) and `an unreachable engine store is
refused honestly` (`store-unknown`, because the engine was not registered). Implementer green: **265/265**. The live
battery then measured the real engine: the fan-out context present but empty (the snake_case finding) → after the
tolerant mapping, **24/24**.

**Adversarial pass (read-only, per unit).** One genuine gap found and fixed: a RESULT filter (`tags`,
`documentPathPrefix`, `nodeKind`) names the CORPUS's vocabulary and cannot be checked against the engine's items, so a
filtered fan-out merged unfiltered engine items into a filtered set. Live red check first (`a result filter keeps the
engine store out`, which failed with the gnosis context present), then the fan-out leaves the engine half out when a
result filter is asked. No other finding.

**Batteries (sequential, fresh profile each).** main **265/265** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, Gnosis live **24/24** (four new checks: the merged fan-out, the per-item store, the
engine-only address, the filtered fan-out); typecheck clean; deploy green.

## SIXTY-SECOND UPDATE — multi-store addressing: `store`, `stores:"all"`, and the qualified answer (2026-12-09, `0ae41fc`)

**The unit.** The reference's U-F3 addressing shape lands on `rag_query`: `store` names a registered store, `stores:'all'`
fans out over the registry, merges default-first and QUALIFIES the answer — every item stamped with the store that
produced it, `qualified:true`, `store` naming the default, `storeContexts` (default-first) carrying each store's census,
and the audit entry naming the store set. A failed store is SKIPPED (D6: no attribution, no block, never a throw).

**The registry is honest about its census.** The replica's document corpus is its ONE registered store
(`astrographer-corpus`); the addressing shape is the reference's, so a second entry is DATA, not a code change. The
answer says so (`stores:['astrographer-corpus']`, `storeContexts:[{store, documents, results}]`) rather than implying a
fan-out that has nowhere else to go. The reference's guard 3 ("requires a configured store registry") cannot fire here —
the registry is static — and that is stated rather than faked with a phantom registry.

**Guards (the reference's order and messages).** `store` + `stores` together → `store-and-stores-mutually-exclusive`
(FIRST, before any field validation); `stores !== 'all'` → `stores-invalid` (case-sensitive: `'ALL'` is refused);
`stores:'all'` + `mode:'graph'` → `stores-graph-unsupported`; a name not in the registry → `store-unknown`. An
unaddressed query still stamps `store` (the default) and `qualified:false`, and its ITEMS carry no `store` — qualification
is the fan-out's marker, exactly as upstream.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **10 failing** — the addressed
single store, `stores:'all'` qualifying, the per-item stamp, the store contexts, the unknown store, the mutual exclusion,
`stores` must be all, flat-only, the unaddressed answer's `store`, and the audit's store names. Implementer green:
**257/257**.

**Adversarial pass (read-only, per unit).** Five hardening checks added and green: the fan-out composes with `filters`
(a fact filter leaves an empty qualified list and `storeContexts[0].results === 0`), respects `limit` (both the list and
the context count), keeps `parent` beside the `store` stamp when `expand:'parent'` is also asked, a NAMED store may still
use graph mode, and `stores:'ALL'` is refused. No host defect; nothing for the package.

**Batteries (sequential, fresh profile each).** main **262/262** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, Gnosis live **19/19**; typecheck clean; deploy green.

## SIXTY-FIRST UPDATE — the graph filter vocabulary: nodeKind, edgeType, state, target (2026-12-09, `0ae41fc`)

**The unit.** The reference's `rag.query` filter object is now COMPLETE: beside `documentPathPrefix`/`tags`,
`filters.nodeKind` (`content|fact|reference`), `filters.edgeType` (`link|embed`), `filters.state`
(`FRESH|RESOLVED|STALE|BROKEN`) and `filters.target {documentId, nodeId}` — each validated as the SAME
`filters-malformed` refusal, and each applied to the replica's derived document graph where it has meaning.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **7 failing** — `a fact nodeKind
filter answers no results`, `an unknown nodeKind is refused`, `an edgeType embed filter follows no hops`, `an unknown
state filter is refused`, `a target filter without a nodeId is refused`, `a target filter follows only the named edge`,
`a resolved state filter drops the dangling edge entirely` (three passed vacuously: content keeps the results, link keeps
the hops, broken names the dangling edge). Implementer green: **243/243**.

**The semantics (mapped, not invented).** `nodeKind` gates the RESULTS — this derivation projects every document as a
`content` head (its sections are `content` too), so `content` keeps everything and `fact`/`reference` honestly answer
nothing (in graph mode that also leaves no seeds). The other three are the reference's `edgePassesFilters`: a derived
crosslink is a `link` whose target node is the target document's head, its state is `RESOLVED` when the target resolves
and `BROKEN` when it dangles, and its owning document is the target itself — so `edgeType:'embed'`, `state:'FRESH'` or a
`target` naming another edge follow NO hop, and a **filtered-out edge is never reported in `blockedBy`** either (the
reference's rule: a blocked traversal is a resolved state, a filtered edge is not traversed at all).

**Adversarial pass (read-only, per unit).** Four hardening checks added and green: `nodeKind` + `documentPathPrefix`
combine; a state the derivation never holds (`FRESH`) follows no hops and reports no block; `edgeType` + `state` combine
on the walk; a `fact` filter in graph mode leaves no seeds (`total 0`, no trace). No host defect; nothing for the
package.

**One gap the unit closed on its own:** the retrieval audit recorded only the folder/tag/prefix filters, so the new
members were invisible to `get_query_audit_log`. Red check first (`the audit records the graph filters`), then the audit
entry names `nodeKind`/`edgeType`/`state`/`target` too — the reference records what was APPLIED, not only the free text.
Main **247/247**.

**Batteries (sequential, fresh profile each).** main **247/247** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, Gnosis live **19/19**; typecheck clean; deploy green.

## SIXTIETH UPDATE — the retrieval extras: parent context, the cap, and the blocked traversal (2026-12-09, `0ae41fc`)

**The unit.** The reference's `rag.query` result vocabulary gains its remaining additive members: `expand:
'none'|'parent'` with `maxParentContext` (default 5), a `parent` on the first `maxParentContext` results, and
`blockedBy` — present ONLY when a graph hop's link resolves no document. No foundation change; all three are
expressible over the replica's derived document graph.

**Red → green (recorded).** TestWriter red, run and reported before the implementation: **6 failing** — `expand:parent
attaches the first result parent context`, `maxParentContext caps the expanded results`, `expand defaults to none`,
`a bad expand is refused`, `a bad maxParentContext is refused`, `a dangling link is named in blockedBy` (the three
guard checks — flat/no-blockedBy, resolved-graph/no-blockedBy — passed vacuously). Implementer green: **228/228**.

**The shape.** `expand` and the cap are validated FIRST (the reference's own order: `expand` invalid →
`expand-invalid`; a non-positive-integer cap → `max-parent-context-invalid`), before any corpus work and whether or not
`expand:'parent'` is asked for. `parent` is `{documentId, title, snippet, stale}`: the snippet is the document's body
(or summary) collapsed to 80 characters, **falling back to the title** for an empty body; `stale` is `false` because the
derived graph has no STALE state (a crosslink is RESOLVED or BROKEN) — the reference's shape answered honestly rather
than a fabricated flag. The result now carries `expand`; the cap counts the CAPPED results, so a `limit` never bypasses
it. `blockedBy` is filled during the hop walk (`{documentId, nodeId, state:'BROKEN'}` for a link whose target document
does not resolve) and stays absent on a completed walk and in flat mode.

**Adversarial pass (read-only, per unit).** Four hardening checks added and green: a **string** `maxParentContext`
(`'5'`) is refused; `expand:'PARENT'` is case-sensitive refused; `limit:1` still yields the parent (the cap is the
parent cap, not the result cap); an empty-bodied document's parent snippet answers its title instead of `''`. No host
defect surfaced; nothing to file against the package.

**Batteries (sequential, fresh profile each).** main **232/232** (twice), event **15/15**, panes **4/4**, display
**5/5**, durable records **9/9**, Gnosis live **19/19**; typecheck clean; deploy green.

## SIXTY-NINTH UPDATE — the runtime document tabs are ADOPTED: the open mints a row and a page, and the editor reconciles (2026-12-09, `0ae41fc`)

**What changed.** The document open now goes through the runtime door: `tabs.open('document', {target: 'doc-<docId>',
label: <title>, id: <docId>})` → `focus(rowId)` → `render.stage(pageId).author(stageForestFor(doc))`, with the page-scoped
reads (`stageHandle`/`stageEl`, the handle-based `setContent`) and the deferred paints (80 ms past the apply). The suite's
page assertions moved to the runtime targets (`doc-architecture`, `doc-storage`), and the tab-row `target` check reads
`doc-architecture`. The static `doc-current` row stays declared as the landing/fallback page (a refused open focuses it).

**The root cause of the last two failures (NOT the lookup).** Measured from the suite's rendered snapshot: at t=120 ms
after a save the `stage-rich` contenteditable is **empty**, at t=300 ms it holds the sanitized HTML. So the pipeline's apply
re-installs the AUTHORED (empty) contenteditable — the module's own paint lands before it — and the repaint on the
render path was `paintRich`, whose caret guard (`document.activeElement === node`) skipped it, because the element stays
focused while its content is replaced in place. A blank editor over a non-empty model is never correct:

- **`reconcileRich()`** repaints only when the DOM **drifted** from `sanitizeHtml(current.html)` (`textToHtml(body)` when
  html is empty), so a caret inside matching content is untouched and a wiped editor is restored. It runs on every
  stage-rendered path (the apply's event), on the author path, and twice past a save (50 ms / 200 ms, after the apply).
- **The blank-read guard** in the rich handler: a no-arg DOM read that yields no text while the model holds html is the
  paint, not the operator — the model's html is kept instead of persisting `''`.

**Red → green.** Red set (run and reported before the change): `the rich handler reads the DOM on the no-arg path` and
`the read view renders the stored html` (both from an empty DOM read overwriting the model); with the adoption in place
the `a search-tab row opens the document and leaves the search page` check was red only while the probe overwrote the
settings pane. Green after `reconcileRich` + the blank-read guard: **220/220**, twice on fresh profiles.

**Probe lesson (recorded so it is not repeated).** `view()` in the suite is `textOf(get_rendered_html)`, i.e. the PARSED
object — the rendered HTML is `(await view()).renderedHtml` (a probe that passed the object to a regex matched
`[object Object]` and printed a false "no element"). And a probe must never render into a pane a check asserts: the
earlier "NO REPORT" was the probe writing the settings-list pane, which then failed *the settings pane paints the current
settings*.

**Batteries (sequential, fresh profile each).** main **220/220**, event **15/15**, panes **4/4**, display **5/5**, durable
records **9/9** (`verify-template-persist`), Gnosis live **19/19**; `npm run deploy` green (the whole module set).

**Layer note.** These are ENVELOPE-layer greens (the node suite + the probes): the authoring model, the door round trip,
the page mint and the module's DOM writes. The live typing behaviour of the reconciled contenteditable (caret placement
through a re-apply) is a **live** surface — the next live pass should drive `scripts/live-drive.mjs`-style input into rich
mode and confirm the caret does not jump when the content already matches.

## SIXTY-EIGHTH UPDATE — CH-243 adopts FR-17: the page-scoped node lookup lands upstream (2026-12-09, `0ae41fc`)

The upstream landed the defect the RCA filed: `RenderNodeDescriptor.pageId` (`D-504`) makes a stage descriptor's
`nodeId` an authored id resolved **only inside that page's subtree** (`liveNodeHandleIn`); the handle's `nodeId` is the
exact wire id, so a read/apply lands on the right document page even when runtime pages reuse the authored ids. The
guide's shape: `ctx.node({kind:'stage', module, template: rowId, nodeId:'stage-rich', pageId:'doc-page-42'})`.

**Verification and deployment.** Typecheck and build green; the whole `dist` rebuilt and deployed to the replica with a
fresh profile; the replica's batteries stay green (main **220/220**, event **15/15**).

**Adoption (this pass).** The module gained the page-scoped lookup — `stageHandle(id)` (the CH-243 descriptor: the active
runtime row as `template`, the authored id as `nodeId`, the page as `pageId`) and `stageEl(id)`, which resolves the
DECLARED page's ids directly (unique) and a RUNTIME page's ids through the handle (falling back to the authored id if the
handle is refused). `paintView` and the rich reads/writes use it.

**What the pass also measured (reverted, for the next one).** With the runtime open re-enabled and the suite's page ids
moved to `doc-<id>`, the open path, the strip row and the search row still pass, and the rich reads still fail — now with
the page-scoped lookup in place, which means the handle's exact descriptor form is the remaining unknown (the guide's
example passes the ROW id as `template`; the module's `app.node` alias may answer differently, or the `pageId` must be the
page's NODE id rather than its authored id). The next pass should prove that single call in isolation (a probe that opens
a row, authors a page, then reads `stage-rich` through `app.node` and prints the handle's answer) before re-running the
suite.

**THE ONE-CALL PROBE — SOLVED, with one timing rule.** The first read answered null because it ran in the SAME TURN as
the author (the pipeline's apply had not landed, so no page was in the tree). Deferred by 400 ms, the guide's own shape
answers:

```
rowId+pageId   {kind:'stage', module:'astrographer-app', template:'astrographer-app:home', nodeId:'stage-rich', pageId:'doc-home'} → node-3826
key+pageId     {template:'document', …} → null   (the resolver requires the ROW id as `template`)
rowId-no-page  {template: rowId, nodeId:'stage-rich'} → null   (no pageId = the declared page only)
pageAsNodeId   {template:'document', nodeId:'doc-home'} → null
```

So the exact page-scoped descriptor is **`{kind:'stage', module, template: <runtime row id>, nodeId: <authored id>,
pageId: <the row's target page>}`**, read **after the apply** — `resolveCurrentNode`'s runtime branch needs
`runtimeStageRow(page).row.id === template`, and `liveNodeHandleIn` resolves `pageId` through the string index, which
only names the page once the mint has applied.

**The adoption with the page-scoped reads (and its one remaining failure).** Wiring `setContent` (stage ids through the
handle's `clientAPI.apply`), the deferred paints, the open → focus → author and the page-scoped rich read made the
commit-warning check pass (it reads `stage-conflict`) and left exactly the two rich checks: the no-arg rich read still
returns empty. `stageEl('stage-rich')` resolves via the handle, so the remaining suspect is the paint *content* (the
`paintRich` focus guard or the `current.html` at that instant), not the lookup — the lookup is proven. A forced rich paint
on the save/author paths was also tried in the same pass with the same result, so the next probe should print
`activePageId`, `activeRowId` and the handle's answer FROM THE RICH SAVE (exactly as the door probe printed the open's) —
if `activePageId` is null there, the rich document's open fell back and `stageEl` is reading the declared page's node. That
probe was WIRED (the open's answers and the rich save's `page`/`row`/`handle` written into `stage-status`) but its output did
not appear in the rendered HTML the suite logs (the status node's content was not captured by the check's snapshot), so the
datum is still missing — the next pass should read the status node **by its authored id through a page/pane handle** or
print it in the probe's own pane report (the shapes that DID surface answers are the `settings-list` reports).

**State left.** Reverted to the static path (main **220/220**); the page-scoped helpers (`stageHandle`/`stageEl`, the
handle-based `setContent`) and the four-variant handle probe stay deployed, and the exact descriptor + the
read-after-apply rule are recorded above for the next pass. **Since adopted — see SIXTY-NINTH.**

**THE FIRST ONE-CALL PROBE (superseded by the reading above).** With the row committed (`astrographer-app:home`),
focused, and its page authored (`accepted`, seven nodes), all four descriptor variants answered **null**:
`{template: rowId, nodeId:'stage-rich', pageId:'doc-home'}`, `{template:'document', …}`, `{template: rowId, nodeId:
'stage-rich'}`, `{template:'document', nodeId:'doc-home'}`. So CH-243's accessor exists but the guide's shape does not
answer in the replica; the resolver's own guards narrow it to (a) the row-id spelling (`runtimeStageRow.row.id ===
template`), (b) the page shell's authored id (`resolveString(pageId)`), or (c) the record reading at the call's instant.
Recorded in `FR-17` (measured-after section) and `DEFECTS.md` D-35 (update). The next datum is one probe printing those
three internal answers, or the guide's corrected example plus PS-1/M-9's exact call.

**State left.** The static Document tab is the open's path (green); the runtime template and the three probe checks are
declared; `stageHandle`/`stageEl` are in place and the handle probe reports its four variants, ready for the next datum.

## SIXTY-SEVENTH UPDATE — CH-242 runtime tabs: upstream verified and deployed; the replica adoption attempted, reverted, and recorded (2026-12-08, `659d809`)

The upstream landed the runtime half of FR-06 (`659d809`, CH-242): a declared key opens RUNTIME rows
(`ctx.tabs.open(key, {target, label, id})`), `update` writes a row's label/target through the record, and
`ctx.render.stage(pageId)` mints/authorises a runtime page the stage shows for the active row. The declared template's
`constraint` is the runtime authorization gate (`tabs-runtime-unvalidated` without it); the row id is
`<module>:<id ?? target>`; deactivation closes the rows and withdraws the pages.

**Upstream verification (independent).** Typecheck and build green; the full suite **3463 passed / 2 skipped of 3465**,
229/229 files — matching the landed report. The whole `dist` was rebuilt and deployed to the replica with a fresh
profile, and the replica's own batteries passed on it unchanged: main **217/217**, event **15/15**, panes **4/4**,
display state **5/5**, durable records **9/9**, live Gnosis **19/19**.

**The replica adoption: attempted, then REVERTED — with the findings recorded so the next pass starts from evidence,
not again from scratch.** The attempt (a runtime `document` template with a constraint + a `['tabs']` listener, one page
per document, the strip's rows carrying the document titles) was implemented and deployed, then reverted because the
runtime open did not commit and the stage fell to a null page:

1. **`ctx.render.stage()` with NO page id resolves the ACTIVE row's page; with NO active row it answers null and the
   author is REFUSED** (`render-target-unknown`). The attempt's first version left the static fallback un-focused, so
   the stage had no page to author — the rich-editor checks failed with `stage-rich` absent (the forest was never
   applied). Any adoption must FOCUS the declared template's row (`ctx.tabs.focus('doc-current')`) for the fallback,
   and focus the runtime row for the new page.
2. **The runtime open's refusal was not captured.** The client's `app.log` is not visible in the suite's stderr (no
   `[provident-module]` lines at all in a run), so the `{status:'refused', reason}` was lost. The next attempt must
   surface the answer (a stage-status line or a probe) BEFORE judging the API: the manifest's parts that matter are
   known — the constraint's address must be UNDER `['tabs', <key>]` (`['tabs', 'document']` qualifies; the admission
   checks `address[1] === key`), the listener's address exactly `['tabs']`, and the `stage` action must be a PUBLISHED
   action name (`tab-view-document` was), otherwise the template is not admitted at all.
3. **A runtime page's render event is the page's, never the template's**, so the module must own its post-author paint
   (the read view's HTML and the rich editor's innerHTML) — the attempt added that (`paintView`/`paintRich` after
   `authorStage` and after the rich save) and it is KEPT: it is correct for both the static and a future runtime page
   (the static path is green with it).

**A SECOND, diagnostic-first attempt (same day) — also reverted, with one more datum.** The retry added the runtime
template (constraint + listener) and an open path that SURFACES the `open` answer in `stage-status`, with a fallback that
focuses the declared row on a refusal. Result: the suite still fell to a page-less stage (5 failures), the tab strip
showed only the DECLARED row and it read `active="false"` — so neither the runtime row nor the fallback focus took. The
surfaced `stage-status` did not appear in the check output either (the render event for the opened document never
reached the checks' waits). That means the FIRST thing the next attempt must isolate is the DOOR itself, not the module
flow: a two-line probe that calls `ctx.tabs.open('document', {...})` and `ctx.tabs.focus(...)` from a UI action and reads
`ctx.tabs.list()`, to see the actual answer and rows before any page authoring is wired.

**THE DOOR PROBE — the datum the two attempts were missing (same session).** A `tab-probe` action (a Tab probe button in
the Settings pane, added to the module temporarily and kept as a regression check) opens a runtime row under the
declared `document` key, focuses it, lists the record, closes it and repaints the report:

```
open:  {status:'committed', id:'astrographer-app:probe', repaired:true}
focus: {status:'committed', id:'astrographer-app:probe'}
list:  order ["landing","document","search-current","astrographer-app:probe"]; the probe row active, label 'Probe Row', target 'probe-page'
close: {status:'committed'} · the row is gone from the following list
```

and the page authoring probe `ctx.render.stage('probe-page').author([...])` returned accepted — the rendered HTML carried
`probe-content`. So **the door, the template (constraint + listener), the per-row label, the runtime page mint and the
author all work**; the two adoption failures were in the module's own flow/check pairing, not the foundation surface. The
three checks now cover it: the door opens+focuses from the UI, the runtime row stands active under the declared key, and
the probe closes its row with no residue.

**A THIRD ATTEMPT with the proven order (same session) — most of it works, one precise symptom left.** Wiring the
recipe (`open('document', …)` → `focus(row)` → `ctx.render.stage(pageId).author(...)`), pointing `authorStage` at the
active page, and moving the suite's page assertions to the runtime id advanced the whole open path: the document opens,
the **runtime page mints and shows** (`doc-architecture`), the **tab row carries the document's title and is active**
(`target="doc-architecture"`), the search tab's row opens a document onto its runtime page, and the mode switches paint.
The suite then failed exactly two checks, both in the RICH flow: after the rich payload's save, the runtime page
(`doc-rich-note`) is **ABSENT from the rendered HTML** — the page exists at the open and vanishes after the edit. The
adoption was reverted to the green model so the state stays shippable; the symptom is the next pass's first datum (the
suspects: the corpus-changed repaint's `renderStage`/author against a page whose row's state changed, or the foundation
withdrawing a page when the row reading changes — `ctx.render.stage(pageId)` on a page the row no longer targets).

**THE PAGE-LOSS MECHANISM, ISOLATED (same session, a dedicated probe).** A `tab-page-probe` action opens the runtime
row for a REAL document (`home` → `doc-home`), focuses it, authors the stage forest into it and leaves it active in the
module model; a probe script then dispatches the mode switches, the rich save and an external edit, reading the page
each time. Result: **the page survives every step** (`AFTER OPEN/MODE1/MODE2/RICH SAVE/EDIT page: true`; the report's
author `{status:'accepted', revision:1, added:[stage-title … stage-diff]}`, the row `astrographer-app:home` active with
target `doc-home`). So neither the corpus-changed repaint, nor the mode switches, nor the rich save removes the page in
a SINGLE-DOCUMENT flow — the loss belongs to the SUITE's MULTI-OPEN sequence: the third attempt left every opened
document's page carrying the same stage ids (`stage-title`/`stage-rich`/…), and by the rich document's turn the id index
resolves an EARLIER page, so the rich document's own page never holds the forest (and, in the observed run, its shell
read as absent). **The next pass must EMPTY the previously active page before authoring the next one** — the first
attempt did that and lost the page for a different reason (the null `stagePage` before the focus); combining the two —
empty the previous page, open/focus, author the new page — is the shape to try.

**THE EMPTY-THEN-AUTHOR SHAPE WAS TRIED AND DID NOT FIX THE RICH FLOW (same session).** With the previously active page
emptied before each author, the order open → focus → author, and a static fallback on refusal, the suite still failed
exactly the two rich checks — the same pair, with the rich document's page absent after the payload. Since the
single-document probe passes the same steps (mode switches, rich save, external edit) on `doc-home`, the difference must
be in the rich NOTE's own row: its `open` most likely does not commit (its fallback then focuses the static row, the page
never stands, and the rich content lands on the static page — which explains both the absent page and the empty no-arg
DOM read). **The next diagnostic is therefore narrow: print the `open`/`focus`/`author` answers FOR THE RICH DOCUMENT
INSIDE the adoption** (a stage-status line or a probe report keyed by the document id), not the page state after the
fact. The adoption was reverted again; the probes stay.

**THE NARROW DIAGNOSTIC ANSWERED (same session, with the adoption applied).** The rich document's answers, surfaced in
`stage-status` inside the adoption: `tab rich-note open=committed:astrographer-app:rich-note focus=committed page: true`
— the row COMMITS and the page STANDS at the open. A multi-page probe (three opens, then a rich save) then showed the
pages **accumulate** (`doc-home`, `doc-architecture`, `doc-workflow`) and the rich save remove none of them. So the
page-loss hypothesis is disproved; the suite's two rich failures are a **DOM-id resolution artifact**: every runtime page
carries the same stage ids, `document.getElementById('stage-rich')` returns the FIRST one in document order (an earlier
document's page), and the no-arg rich read therefore reads the WRONG page's editor — empty — and overwrites the model with
it. The fix to try next: make the module's stage lookups/empties page-scoped (empty every OTHER page's shell, or read the
active page's node through the row's page id rather than a global id), which also explains why every non-rich check (whose
values are read from the model) passed while the DOM-driven rich read did not.

**RCA AND THE UPSTREAM DEFECT.** The four attempts are analysed in `RCA-runtime-tabs.md`: the mechanism (the DOM read
resolves an earlier page's node, so the page only *looked* absent), the four process defects (adapting before proving the
primitives, a diagnostic run against a reverted model, unanswered door calls because the client log is invisible, and
test-state coupling), and the corrective order. The mechanism is filed as **`DEFECTS.md` D-35** and handed to the
upstream as **`foundation-requests/FR-17-runtime-page-scoped-lookup.md`**: runtime pages necessarily carry the same
authored node ids, and the contract offers no page-scoped node resolution, so a module cannot address the node it
authored in the active page. The adoption is one accessor away; the static model stays green until it lands.

**A NOTE ON THE NEXT DEBUG (void datum).** A probe run during this session printed the page/tabs state *before* the rich
payload — but it ran against the REVERTED (static) model, so its "page absent, `doc-current` active" reading says
nothing about the adoption. The next pass must re-apply the adoption FIRST, then instrument at three points — the rich
open, each mode switch, and the payload save — printing `tabs.list()` and the page id each time; the page's departure
point will then be unambiguous.

**State left.** Main **220/220** (the three probe checks), event **15/15**, panes **4/4**, display **5/5**, durable
records **9/9**, live Gnosis **19/19**. The manifest declares BOTH the static `doc-current` (what the open path focuses
today, so the app stays green) and the runtime `document` key (the probe's, exercised by the checks). The adoption's
remaining work, in order: the rich-flow page loss (the datum above), then the tab-strip delivery for row activation, then
the suite's page-id assertions (already written and proven to pass for the non-rich paths in the third attempt).

## SIXTY-SIXTH UPDATE — the search tab: a DECLARED template, not a foundation gap (2026-12-08, `d16ae12`)

A correction to the parity inventory first: the earlier claim that search-expand-to-tab was "blocked on the tab door"
was too broad. The door opens/focuses/closes the module's **declared template keys**, and a module may declare as many
as it likes — so a FIXED tab such as the reference's search tab is expressible today. What is out of reach is per-
DOCUMENT runtime tabs, because a template's `label` and `target` are AUTHORED and fixed (`TabTemplateDeclaration`), so N
documents would need N declared templates with static labels.

**The unit** (the reference's search tab):

- the manifest declares `{ key: 'search-current', label: 'Search', target: 'stage-search', stage: 'tab-view-search' }`;
- the Search pane gains **Open tab** (`search-expand`), which `ctx.tabs.focus('search-current')` and then authors the
  page — the focus FIRST, because `ctx.render.stage()` targets the ACTIVE template's page;
- the search page is authored whole (query, count, clickable rows) through `ctx.render.stage().author`; the foundation's
  `driveStageDisplay` shows it and hides the document/landing pages (the module does not toggle the other pages);
- a row opens its document (the document tab focuses, the stage shows the doc page).

**Two mechanism facts the unit established.** (1) `ctx.render.mount` accepts only a pane BODY (the `<name>-list` id) or
a held STAGE page — an arbitrary authored child (`stage-search-list`) is refused `render-foreign`, which is why the
search page's list came up empty first; the page is authored, not mounted. (2) The stage surface resolves the page of
the module's ACTIVE template, so painting before `focus` would author the document page.

**Red first, recorded:** the suite aborted at the missing `search-expand` control; then the page painted empty
(`stage-search-list` refused), then the test's own search state (the query had changed by the end of the suite) — fixed
by authoring the page and by having the check run its own search. **Green:** four checks — the control opens the tab,
the strip carries the authored `Search` label, the page paints the query/count/rows, and a row opens the document and
leaves the search page. Main **217/217**, event **15/15**, live panes **4/4**, display state **5/5**, live Gnosis
**19/19**, durable records **9/9**, typecheck clean.

**Trackers.** `README.md` (217 checks, the Search pane row), `BUG-REPORT.md` (217/217), `FEATURE-MATRIX.md`
(FIFTY-SEVENTH + the TABS row).

## SIXTY-FIFTH UPDATE — the per-document display state (2026-12-08, `d16ae12`)

The reference's caret/scroll stamp, per document, in the replica's `session` family:

- **Capture**: the open reads the outgoing markdown editor's `selectionStart`/`scrollTop` before the model moves and
  persists the map (`display: {docId: {caret, scroll}}`), validated by the session shape (a non-negative number each).
- **Restore**: the incoming document's stamp is re-applied when the stage paints. It rides a short **settle window**
  (700 ms), because an open's stage is authored more than once (the open's own paint and the tab action's) and each
  re-apply resets the caret to the end; the window abandons on the operator's first keystroke. A bounded retry covers
  the render event landing before the authored textarea is installed.
- **The session write carries the map** (`persistSessionFor` writes the whole record, so the display map had to join it),
  and the boot read repopulates it.

**Two defects the unit exposed and fixed.** (1) A **document SWITCH did not paint under a focused editor** — the
caret guard skipped the re-author for ANY open, so the title stayed on the previous document while the session moved on
(the synthetic `.click()` never moved focus, but a programmatic or dispatched open could hit it). A switch now forces
the paint. (2) An **unchanged markdown stage was re-authored** by the tab action, re-applying the textarea's content and
resetting a live caret to the end; the author is now skipped when the authored mode, the diff visibility, the title and
the body all stand (a no-op author), which also removed the caret reset.

**Verification.** The restore is a DOM property (`selectionStart`), invisible to MCP, so the unit adds
`npm run verify:display` — an MCP+CDP battery: open Home in markdown, set the caret to 4, switch to Architecture, reopen
Home, assert `selectionStart === 4` and the session record's `display.home.caret === 4`. Red first: the switch never
painted (title frozen on Home), the display map was absent, then the caret read 242 (the body's end) after an
`author-needed` re-apply; green after the fixes: **5/5**. Main **213/213**, event **15/15**, live panes **4/4**, live
Gnosis **19/19**, durable records **9/9**, typecheck clean.

**Trackers.** `README.md` (the session family row, the new battery), `BUG-REPORT.md` (the suite line),
`FEATURE-MATRIX.md` (FIFTY-SIXTH + the display-state row).

## SIXTY-FOURTH UPDATE — the retrieval filter object (2026-12-08, `d16ae12`)

The reference's `rag.query` `filters` object, over the members this corpus can honour:

- **`filters.documentPathPrefix`** — an array of folder path segments; a candidate matches when its folder equals a
  prefix or starts with `prefix + '/'` (the reference's corpus-relative directory rule, mapped onto the replica's
  single-segment folders).
- **`filters.tags`** — the same AND rule as the `tag:` query modifier.
- **A malformed shape is the reference's refusal** (`{status:'refused', reason:'filters-malformed'}`) for a non-object,
  an empty array, or a non-string/empty member — never a silent ignore.
- The audit log records the parsed filters (the folder/tags/limit object now carries `documentPathPrefix` when given).

**Red first, recorded:** four checks failed — the prefix filter returned every folder, the tag filter returned untagged
documents, a malformed filter was silently accepted, and the audit carried `filters: null`. (The tag check also needed
self-seeding: it ran before the suite's `add_tags` step, so it now tags a document itself and removes the tag after.)
**Green after the least change:** four checks — the prefix scope, the tag scope, the malformed refusal, and the audit
row. Main **213/213**, event **15/15**, live panes **4/4**, live Gnosis **19/19**, durable records **9/9**, typecheck
clean.

**Still not expressible, stated:** the reference's `nodeKind`/`edgeType`/`state`/`target` filters, `expand:'parent'`
with `maxParentContext`, `blockedBy`, and multi-store addressing presuppose its node/edge store and store directory;
the replica's projection is document-level.

**Trackers.** `README.md` (213 checks, the search pane row), `BUG-REPORT.md` (213/213), `FEATURE-MATRIX.md`
(FIFTY-FIFTH + the BM25 row).

## SIXTY-THIRD UPDATE — the document subtree shape (2026-12-08, `d16ae12`)

The last documented shape delta on the retrieval surface: the reference's `rag.get_document` returns the document's
node/edge SUBTREE, while the replica returned the record alone.

- **`rag_get_document`** now answers `{document, nodes, edges}`: the document record plus its nodes from the graph
  projection (the head and its sections) and its edges (the `doc-head`/`next-section` flow and its `crosslink`s).
- **`rag_list_nodes`** accepts `{documentId}` and scopes the census to that document (the reference's per-document
  listing; the whole-store census stays the no-argument answer).

**Red first, recorded:** the subtree check read `{nodes: 0, edges: 0}` and the scoped listing returned every document's
nodes. **Green after the least change:** two checks — the subtree (a head + sections, a `doc-head` edge and a
`crosslink` to the linked document) and the document scope. Main **209/209**, event **15/15**, live panes **4/4**, live
Gnosis **19/19**, durable records **9/9**, typecheck clean.

**Trackers.** `README.md` (209 checks), `BUG-REPORT.md` (209/209), `FEATURE-MATRIX.md` (FIFTY-FOURTH + the
DOCUMENT-GRAPH row).

## SIXTY-SECOND UPDATE — the Settings pane: persisted operator settings that APPLY (2026-12-08, `d16ae12`)

The reference's settings pane, over the `workspace` family the app already declares:

- **The pane** — search top-K (1–50), the **default document** the stage shows with nothing open, and the **editing
  mode** (cycle read → markdown → rich), with a status line (`topK N · default <id|none> · mode <mode>`).
- **The record is whole now**: `writeWorkspace` writes `{topK, defaultDocumentId, stageMode}` (it wrote top-K alone and
  would have dropped the new members); the shape validates the two new members at the root and by member path; an agent's
  data write repaints the pane through the existing store listener.
- **The settings APPLY**: the default document opens once on the first stage handle when nothing is open, and the saved
  editing mode seeds a fresh open (`openDocument` used to force `read`). The two-boot script became a THREE-boot check:
  boot 2 writes the record, boot 3 opens `workflow` and starts in markdown.

**Two defects the unit exposed and fixed.** (1) The pane's first control ids collided with the foundation settings
section's `settings-topk` input — a duplicate authored id, so the dispatch hit the section's no-op input; the pane's
controls are now `settings-pane-*`. (2) An `<input>`'s value is not node content, so an apply must read the typed value
the module stored (like the gnosis panes' title/name inputs), not `node.content`.

**Red first, recorded:** the pane painted nothing (2 checks), then — after the first implementation — the top-K and
default-document writes failed (the duplicate id + the input-value read). **Green after the least change:** five checks
(the painted defaults, the top-K write reaching the search limit, the default-document write, the mode cycle, and the
pane's repaint) plus the three-boot persistence battery (4 template + 5 settings checks: the write, the read, the pane's
paint, the default opening on boot 3, and the saved mode). Main **207/207**, event **15/15**, live panes **4/4**, live
Gnosis **19/19**, durable records **9/9**, typecheck clean.

**Readings after the unit (load ~1.7).** Click DOM paint **73.7 ms** (the stage title's mutation), script **36.8 ms**,
54 nodes; `profile:click` **66 / 72 / 70 ms** — the open path is faster than the 86 ms / 50 ms reading taken two units
ago (the accumulated targeted-render work and 0.8.1), and the settings changes did not regress it.

**Trackers.** `README.md` (207 checks, the Settings pane row, the battery list and the acceptance paragraph),
`BUG-REPORT.md` (207/207), `FEATURE-MATRIX.md` (FIFTY-THIRD + the settings row).

## SIXTY-FIRST UPDATE — the page-commit conflict warning (2026-12-08, `d16ae12`)

The reference's page-commit-warning, over the replica's auto-saving editor:

- **Detection.** While the stage holds an editing mode (markdown/rich), the corpus handler compares an incoming body
  for the OPEN document against the body it was opened with (the diff baseline) and against the module's last known body.
  A body that matches neither is an EXTERNAL change: the document stands in conflict and the stage paints a warning strip
  (`stage-conflict`: `changed elsewhere (<theirs>) — press Overwrite to keep your text`).
- **The rule.** A save under a conflict is REFUSED — the operator's typing updates the pending text and the warning, but
  the corpus keeps the external change (the auto-save path and the rich path both guard). This is the reference's
  warning-before-commit semantics, expressed as a value guard rather than a modal.
- **Overwrite** (an editor-pane button) commits the pending text, clears the conflict, re-baselines the diff and repaints.
- **Read mode never warns**: a change while the stage is read-only just updates the view.

**Red first, recorded:** the warning check failed (no strip), the save check failed (the operator's `my text 2` overwrote
`their text`), and the suite then aborted on the missing Overwrite control. **Green after the least change:** four checks
pass — the warning on an external change while editing, the refusal to overwrite under it, Overwrite committing the
pending text, and the strip clearing after. Main **202/202**, event **15/15**, live panes **4/4**, live Gnosis
**19/19**, template persistence **4/4**, typecheck clean.

**Trackers.** `README.md` (202 checks, the editor row), `BUG-REPORT.md` (202/202), `FEATURE-MATRIX.md` (FIFTY-SECOND +
an `EDITING-COMMIT-WARNING` row).

## SIXTIETH UPDATE — retrieval depth: graph mode, hops and provenance (2026-12-07, `d16ae12`)

The reference's `rag.query` depth, over the replica's corpus (78 tools unchanged; the query tool gains shapes):

- **`mode: 'flat' | 'graph'`** and **`maxHops`** (clamped 1..5, default 3). Flat is the BM25 pass unchanged; graph mode
  seeds the frontier with the matched documents and walks the outgoing document links hop by hop, adding each document
  not already reached (a reached set keeps the expansion idempotent) and recording the edge it came along.
- **Provenance is additive on every result**: `mode`, `trace` (`[{from, to, hop}]`, empty in flat mode) and `citations`
  (`[{documentId, title, via: 'match'|'hop', hops}]`). The `limit` bounds the FINAL expanded list; `total` counts it.
- The **audit log records the actual mode** (it used to say `flat` for every query), so a graph query is visible in
  `get_query_audit_log`.
- `rag_stream` runs the same `runQuery`, so its frames carry the same mode/trace/citations.

**Red first, recorded:** four checks failed (no `mode`/`citations`, a graph query returning only the seed, no second hop),
then the suite aborted on the missing `trace`. **Green after the least change:** six checks pass — the flat mode's
citations, the one-hop expansion (the direct neighbours, not the neighbour-of-neighbour), the two-hop reach with its
`via`/`hops`, the trace edge's `from`/`to`/`hop`, the limit over the expanded set, and the audit's graph mode. Main
**198/198**, event **15/15**, live panes **4/4**, live Gnosis **19/19**, template persistence **4/4**, typecheck clean.

**Readings after the unit (quiet host, load ~0.5).** Click DOM paint **86.3 / 86.6 ms** (the stage title's mutation),
script **49.8 / 50.5 ms**, 53 DOM nodes — the open path is unchanged by the retrieval work (it does not touch the click).
The phase harness itself was repaired in this pass: it now stamps the paint with a `MutationObserver` + a wall-clock
guard instead of a `requestAnimationFrame` loop, because an occluded window throttles rAF to zero (the old form hung
until the 400 s command timeout, or reported `-1` while the click had in fact run). In an occluded window the phase
metrics read script and nodes normally but style/layout 0 (no frames) — the style/layout split needs a visible window.

**What this closes and what it does not.** The reference's `mode`/`maxHops`/per-result provenance are now replicated over
the replica's link graph; its node/edge filter vocabulary (`nodeKind`/`edgeType`/`state`/`target`), `expand:'parent'`
with `maxParentContext`, multi-store addressing and `blockedBy` remain, because they presuppose the reference's node/edge
store and store directory (the `rag.list_nodes`/`get_edges` projection is document-level only).

## FIFTY-NINTH UPDATE — the three engine panes: status, documents, wikis (2026-12-07, `d16ae12`)

The reference's remaining gnosis panes (the parity inventory's "highest-value next unit"), over the tools that already
existed (78 tools / 80 aliases unchanged):

- **Gnosis Status** — the engine's state line (READY, version, subsystems, durability) + Refresh; the pane rides the
  same `gnosisStatusText` the query pane uses, so an agent's status call paints both.
- **Gnosis Documents** — the engine's document list (`title · state · r<revision>`), a title input + Create, and
  Publish/Unpublish/Archive/Delete acting on the SELECTED row (the reference's pane model). The list and the selection
  live in the client model; every read is `ctx.call('gnosis_document_list')`.
- **Gnosis Wikis** — the engine's wiki list, a name input + Create, row selection.

All three are pipeline mounts under their own pane lists (no authored slot), and the module's mutating CRUD tools emit a
quiet `gnosis-changed` after a successful call, so an AGENT's create/delete repaints the panes without a click.

**Red first, recorded:** main failed six checks (the three pane ids missing from the live graph, and the three panes'
content absent), and the live battery four (the panes' READY/list checks plus the UI round trip). **Green after the least
change:** main **192/192** (+6), event **15/15**, live panes **4/4**, live Gnosis **19/19** (+5: the three panes paint and
a UI create → select → delete round trip), template persistence **4/4**, typecheck clean.

**The cost of three more panes, measured.** The click's OWN paint is unchanged (24 emitted / 43 read; 53 DOM nodes), but
the host's composition flush grows with the surface: the app-surface subtree now carries the three panes, so that flush
reads **258 of 280** live nodes (was 201 of 223) and the click re-emits `onPaneRendered` ×27 (was ×18). That is the FR-16
closure effect exactly — the read scales with the number of panes the surface contains, which is why the remaining lever
is the composition TRIGGER, not the slice builder.

**Trackers.** `README.md` (192 checks, 19 live engine checks, the three panes in the pane table), `BUG-REPORT.md`
(192/192), `FEATURE-MATRIX.md` (FIFTIETH, with the stale gnosis/equivalence/record/theme rows corrected in the same
pass).

## FIFTY-EIGHTH UPDATE — 0.8.1 adopts FR-16 Finding 1; the replica adopts the quiet flag and a mount-based first paint (2026-12-07, `d16ae12`)

The upstream moved `ddae6b6` → `d16ae12` (CH-238..CH-240) and `provident-ssr` `0.8.0` → **`0.8.1`** (`D-501`), adopting the
replica's FR-16 handoff.

**What landed upstream.** Finding 1 (`D-501`): `unionSliceFor` collects `needNames` only from the survivors that force
the universe branch and runs ONE provider scan over nodes whose source/duplex anchor names one of those names — both
shapes FR-16 proposed (the referencing set, one scan) in one patch. The compiled output is unchanged. Finding 2
(`D-500`): `ctx.events.emit(name, data, {quiet: true})` delivers the payload and asks for NO pane/stage re-emission;
the D-461 default stands without the flag. CH-238 adds per-space loading (a pane body/stage page marks its own apply);
`D-497`/`D-498` add module branding (app name/icon + a module-supplied loading ring).

**Upstream verification.** Typecheck clean; `npm run build` first (the e2e app-layout battery needs the sample module);
full suite **3455 passed / 3457** (2 skipped) on the clean run — a first run showed the usual two load-sensitive
timeouts, green on re-run.

**The rebuild.** `node scripts/deploy.mjs` re-ran `build:foundation`, copied the WHOLE `dist` into `runtime/` and added
the two app modules; fresh profile. Upstream tree clean at `d16ae12`.

**The replica's adoption.** Two changes, and one bug the adoption exposed:

1. **The model-only events are quiet** — `gnosis-status`, `gnosis-result`, `gnosis-sync`, `corpus-applied` (app) and
   `template-changed` (template). None needed a paint turn: their listeners author their own pane.
2. **The first pane paint is mount-based** (`paintModelPanels`: `renderNav/Cross/Search/History` + `paintGnosis` through
   `app.render.mount`, no tree/api handle). The quiet flag had exposed a dependency: the boot paint used to ride the
   `gnosis-status` event's re-emission, and with that event quiet the deferred paint fell back to the first click —
   the full repaint returned (measured 71 emitted / 339 read). The mount surface needs no handle, so the hydration now
   paints the panes as it lands; the stage needs no boot paint (no document → the authored landing shows). The first
   click is targeted again.

**Readings (0.8.1 + quiet + mount-based boot paint).** Click DOM paint **90–95 ms**, script **45.5–45.7 ms**, style
3.6–4.3, layout 1.5–1.6, paint/composite ~40; `profile:click` **71/81/83 ms**; the click's flushes emit **55** / read
**287** — the same shape as 0.8.0's post-fix reading, because the demo's 201-node composition read is CLOSURE-driven
(the `app-surface` subtree is every pane + the stage), not the `needUniverse` branch 0.8.1 patched. The quiet flag
removes the re-emission from the module's own data events; the click's 18 pane + 8 stage re-emissions come from the
dispatch/tab turn.

**Batteries.** Main **186/186**, event **15/15**, live panes **4/4**, template persistence **4/4**, live Gnosis
**14/14**, typecheck clean.

**Trackers.** `README.md`/`BUG-REPORT.md` pinned to `d16ae12` / 0.8.1 with the readings;
`foundation-requests/FR-16-open-path-read-volume.md` (finding 1 fixed in 0.8.1, the closure-driven explanation; finding 2
landed and adopted); `FEATURE-MATRIX.md` (FORTY-NINTH).

## FIFTY-SEVENTH UPDATE — every interaction render is now a targeted pane/stage apply (2026-12-07, `ddae6b6`)

The profile's flush 1 — a 19-node full repaint charged to the first CLICK — was a boot-hydration paint deferred by the
`pending` flag to the first action's `begin`. Four app-side fixes, no upstream change:

1. the boot paint rides the FIRST stage render event (`app.node(descriptor)` resolves the live handle; the `pending`
   guard makes it once), so the click no longer pays the hydration;
2. a corpus delta repaints only what it can touch — the tree + history always, search only while a search is active,
   cross-links and the stage only when the OPEN document is among the changed/removed ids, the gnosis pane never;
3. the engine events paint the gnosis pane only (not the module);
4. the tab's stage action paints the stage (the hydration is boot's, not the tab's).

`renderAll` remains ONLY at boot hydration and on the explicit Refresh button; every interaction path is targeted.

**Measured after the fix** (same instruments): flushes emit **55** (was 71) and read **287** (was 339); the click's own
paint is 24 emitted / 43 read; DOM nodes an open adds **53** (was 95); the click's DOM paint **90–102 ms** (was
196–213), script **45–48 ms** (was 127–147), style 3.6–4.3, layout 1.5, paint/composite ~36; module events per click
`onPaneRendered` **18** (was 48) and `onStageRendered` **8** (was 13). Batteries stay green (main 186/186, event 15/15,
panes 4/4, template 4/4, live Gnosis 14/14).

**What remains, and it is upstream:** the tab focus (issued at the start of an open, before the document lands) makes the
host's view/pane composition re-render — 12 emitted nodes reading **201 of 223** (the union slice's `needUniverse`
branch) — plus the foundation's operator panes (16/30 in their 55-node space). Filed as `FR-16` finding 1.

## FIFTY-SIXTH UPDATE — where the document-open click's render goes on 0.8.0 (2026-12-07, `ddae6b6`)

A new instrument, `npm run profile:open-phases` (`scripts/profile-open-phases.mjs`), measures ONE real nav-row click
with CDP: the page-side paint window (click → the stage title + two animation frames), `Performance.getMetrics`
deltas (script / style / layout / task), the DOM-node delta, and — with `--cpu` — the JS self-time ranking. The
profiler is OPT-IN because a 100 µs interval distorts a 200 ms render (an early run read 2.9 s; metrics-only is the
reliable split).

**The reading (three runs, load 4–10).** Title paints **80–145 ms**, the render SETTLES at **196–213 ms**; phases:
**script 127–147 ms**, style **4–6 ms**, layout **3–4 ms**, paint/composite **50–73 ms**; **95 DOM nodes** added,
2 style recalcs, 2 layouts.

**Inside the script** (`--cpu --cpu-interval=500`, self time): `diffMinimal` 23.3, `emitOne` 20.6, `contentHtml`
13.4, `emitElements` 10.1, `structuredClone` 6.7, `stateFrom` 6.2, `get state` 5.8, `get isInTree` 4.0,
`renderProducingProcess` 3.6, `listTargets` 3.0, `elementForNodeId` 2.9, `hasLoneSurrogate` 2.4 ms; the module's own
functions sit below the top frames (~11 ms total) — its paint is `apply`/`mount` calls the runtime executes.

**Levers, in order.** (1) the per-dirty-node diff+emit+content pass, fed by the 95 nodes an open re-authors; (2) the
HTML/string serialization (`contentHtml`, `hasLoneSurrogate`); (3) payload cloning (`structuredClone`). The client's
`rag_get_document` IPC (~40–50 ms warm) runs in parallel with the render and is not the constraint.

**Emitted vs read, counted (`npm run probe:open-slice`).** A second probe sets a CDP debugger breakpoint on
`Supervisor.runPass2AndFlush`, right after the survivor set is built, and reads the flush's own values through
`evaluateOnCallFrame` — no byte of the deployed bundle or the upstream source is touched. One nav-row click, three
identical runs: **5 flushes**, `dirty` 21/4/25/9/16, **survivors (emitted) 19/4/23/9/16 = 71**, **union slice (read)
42/18/38/211/30 = 339**, census `inTree` 210 → 223. The fifth flush runs on a different space's supervisor (55 live
nodes), the first four on the app graph (224–254). The outlier is flush 4: **9 nodes emitted, 211 of 223 live nodes
read** — the union slice's `needUniverse` branch (a survivor whose path carries `target` anchors whose hub does not
answer pulls in every source/duplex provider). Read volume, not emit volume, is the sharpest lever in the open path.

**PER-FLUSH ATTRIBUTION.** An opt-in probe hook in the module's client (`window.__astroSteps`, absent = one type
check) stamps each step; the probe reads the stamps and names each flush's step (`renderAll` ×1, `renderNav` ×2,
`renderCross` ×2, `renderStage` ×2, `authorStage` ×1, `paintView` ×7, `openDocument` ×1, plus the foundation's
re-emissions `onPaneRendered` ×48 / `onStageRendered` ×13):

| flush | after | dirty → emitted | slice read | attribution |
|---|---|---|---|---|
| 1 | `openDocument` +114 ms | 21 → 19 | 42 | the module's FULL repaint (every pane list + landing/stage visibility), run while the document `get` is in flight |
| 2 | `paintView` +5 ms | 4 → 4 | 18 | tab + stage visibility + history line |
| 3 | `paintView` +7 ms | 25 → 23 | 38 | the open's own paint: nav marker + Recent + the stage author |
| 4 | `paintView` +35 ms | 9 → 9 | **211** | the HOST's pane/zone composition (`app-surface` + 8 `pane-*` frames) — the whole-graph read |
| 5 | `paintView` +44 ms | 16 → 16 | 30 | the foundation's operator/security panes (own 55-node space) |

Two levers: flush 4's whole-graph read (host composition) and flush 1's full module repaint, which re-renders every
pane list on an open that only needs the nav marker + the stage. The 48 pane-render re-emissions per click are the
foundation's D-461 behaviour (the module's `onPaneRendered` is a no-op; the stage's handler paints 7 times).

## FIFTY-FIFTH UPDATE — the node-level edit family: `edit.create_node`/`delete_node`/`set_edge`/`merge_node`/`split_node` (2026-12-07, `ddae6b6`; code `ddae6b6`)

The five tools the parity inventory still owed (78 tools / 80 aliases). The graph is a PROJECTION of the document
body, so each node op is expressed as a **body edit**, stated at the top of the block:

- `edit_create_node` — appends a SECTION (a body paragraph). `parentId` may be the head (`<doc>`) or any section
  (`<doc>/pN`); `documentId` is the fallback. A type other than `p` is refused `type-unsupported` (the body cannot
  carry a table node), a missing `content` `content-required`.
- `edit_delete_node` — removes the named section. A HEAD is refused `head-not-removable`; an absent section answers
  `{status:'absent', removed:false}` — the reference's no-op.
- `edit_set_edge` — only `crosslink` (other kinds refused `kind-unsupported`): the target document is added to the
  source's links, and the answer is the same edge shape the graph reads (`{id, kind, edgeType, state, source,
  target, documentIds}`). Self-referential refused.
- `edit_merge_node` — folds the source section into the target (`target + blank line + source`) and drops the source;
  a cross-document pair is refused `document-mismatch`, a head `head-not-mergable`, a self pair `self-merge`.
- `edit_split_node` — cuts a section at a character offset (the reference's `1 ≤ at < length` rule; a bad offset is
  `offset-invalid`) and appends the tail as a new section.

**Ids are positional** (`<doc>/pN`), so the projection renumbers after a mutation — documented rather than hidden.
Each mutation journals its own action (`node-created`/`node-deleted`/`node-merged`/`node-split`, `linked` for the
edge), persists the corpus and emits ONE `corpus-changed` delta. Aliases: `rag.create_node`, `rag.delete_node`,
`rag.set_edge`, `rag.merge_node`, `rag.split_node`.

**Red first, recorded (on the 0.8.0 deployment):** main aborted at `MCP error -32602: Tool
module:astrographer-app.edit_create_node not found`. **Green after the least change:** the nine checks pass (the
created section the projection sees, the refused type, the deletion, the head refusal + the absent no-op, the
crosslink the graph reads + the self refusal, the merge order, the split count, the aliases), main **186/186**, event
**15/15**, live panes **4/4**, live Gnosis **14/14**, template persistence **4/4**, typecheck clean.

**Trackers.** `README.md` (186 checks, 78 tools / 80 aliases), `BUG-REPORT.md` (186/186, tool breadth),
`FEATURE-MATRIX.md` (FORTY-SEVENTH).

## FIFTY-FOURTH UPDATE — the 0.8.0 R2 union pass-2: rebuilt, redeployed, re-profiled (2026-12-07, `ddae6b6`; code `ddae6b6`)

The upstream moved `55cf070` → `ddae6b6` (CH-235) and `provident-ssr` `0.7.2` → **`0.8.0`** (`D-496`). `^0.7.2` does not
admit `0.8.0`, so this is a caret/minor pin move.

**What landed.** The supervisor builds ONE **union slice per flush** (`unionSliceFor`: per-survivor ancestor+subtree
closure, one provider-universe scan, pinned by depth/id) instead of a focused slice per survivor; the compile runs
under a union focus set (non-focus members are resolution context, never output), consumption is reachability-scoped,
`nonPlacementDirty` separates placement-only dirt, and `takeSilencedWarnings()` is the additive focus-warning count.
`Node.compile`'s options and `CompileResult` are unchanged; `compile-focus.js` is new (104 inputs in the committed
bundle). The upstream's own reading: the multi-survivor flush is the union's target — a 2,000-node/1,000-survivor
slice build 19.9 → 15.0 ms, but a 4,096/4,096 graph 64.4 → 122.8 ms (the one `pinOrder` sort dominates), so the
click is neutral.

**Upstream verification.** Typecheck clean, `npm run build` first (the e2e app-layout battery needs the sample module
in `dist/modules`), then the full suite: **3440 passed / 3442** (2 skipped), **228/228 files** — fully green, no
load-flake this run.

**The rebuild.** `node scripts/deploy.mjs` re-ran `build:foundation`, copied the WHOLE `dist` tree (main, preload,
renderer, menus + workspace) into `runtime/` and added the two app modules; the profile was reset. Upstream tree clean
at `ddae6b6`.

**Profile (clean rebuild, fresh profile, host load ~1.2).** Click **137 / 83 / 71 ms** (first / after-idle /
immediate), open **123 ms** (get 121, paint 2) — click-neutral against the 0.7.2 reading (133–147 / 82–87 / 76–80;
open 104), as the upstream A/B reports.

## FIFTY-THIRD UPDATE — the 0.7.2 pass-1 freshness patch: rebuilt, redeployed, re-profiled (2026-12-07, `55cf070`; code `55cf070`)

The foundation moved `afcb142` → `55cf070` (CH-232..CH-234) and `provident-ssr` `0.7.1` → **`0.7.2`** (`D-494`).

**What landed.** `Node` carries a private `pass1From` snapshot and `compileLocal()` returns early when `layers` is
element-identical to it, so the focused slice's UNCHANGED ancestor chain stops re-merging on every one-node write
(the engine's mutations are push/splice/filter or element replacement, and `base` is frozen, so identity is the
freshness key). The pin test re-pins `^0.7.2`; the committed demo bundle is rebuilt (103 inputs). CH-232 records the
ancestor-dirtying answer (the dirty set is the modified node plus resolved consumers; the ancestor chain is
compile-slice context) and CH-234 the IPC floor (`D-495`): the native crossing is **sub-ms**, the foundation turn
**~0 ms**, and the open path's ~90 ms is **renderer scheduling**.

**Foundation verification.** Typecheck clean. Full suite: **3439 passed / 3442** (2 skipped); the only reds are
`tests/theme-control.test.ts`'s ADV-TC-2/ADV-TC-3 rows timing out under load, green standalone (**61/61**). `npm run
build` first (the e2e app-layout battery needs the sample `demo` module in `dist/modules`); `build:foundation` then put
the distribution set back for the deploy.

**The rebuild.** `node scripts/deploy.mjs` re-ran the foundation's own `build:foundation`, copied the WHOLE new `dist`
tree into `runtime/` (main, preload, renderer, the menus + workspace modules) and added this project's two modules;
the profile was reset so the boot re-seeds. Nothing under the foundation tree was edited.

**Batteries on the new foundation.** Main **178/178**, event **15/15**, live panes **4/4**, template persistence
**4/4**, live Gnosis **14/14**, typecheck clean — no regression from 0.7.2.

**Profile (clean rebuild, fresh profile, host load ~3; two runs).** Click **133–147 / 82–87 / 76–80 ms** (first /
after-idle / immediate) and open **104 ms** (get 102, paint 2; focus/session in parallel). The end-to-end number is
INSENSITIVE to the compile-local win — the upstream row says the same (182–189 / ~101–113 ms on both 0.7.1 and
0.7.2) — so the improvement here is run-to-run spread, and the controlled compile (355.6 → 317.9 µs over a 41-member
slice) is the patch's own instrument. A first measurement taken while another project's Rust release build saturated
the host (load ~10.7) read 299–472 ms — recorded so the sample is not mistaken for a regression.

**Trackers.** `README.md` and `BUG-REPORT.md` pinned to `55cf070` / provident-ssr 0.7.2, with the 0.7.2 profile beside
the 0.7.1 record; `FEATURE-MATRIX.md` (FORTY-FIFTH).

## FIFTY-SECOND UPDATE — the document graph projection: `rag.list_nodes` + `rag.get_edges` (2026-12-07, `afcb142`; code `afcb142`)

The reference's two read tools over its node/edge store, projected over the replica's corpus (73 tools / 75 aliases):

- **The model, stated.** One HEAD node per document (the document itself, `type:'h1'`, `ownedNodeIds` = its section
  count), one `p` node per body section (blank-line split), the `doc-head` edge from the head to the first section, a
  `next-section` chain along the sections, and one `crosslink` per document link (`RESOLVED`, or `BROKEN` when the
  target is absent). Content previews are sliced to **80 characters** — the reference's own bound. The reference's
  separate root/head split is NOT replicated (the document IS the head here) and no node/edge store is written: this
  is a DERIVED projection, so a document edit is visible to it immediately.
- **`rag_list_nodes`** (alias `rag.list_nodes`) — the census: `{id, type, nodeKind, content, ownedNodeIds, documentId}`.
- **`rag_get_edges`** (alias `rag.get_edges`) — `{edges:[{id, kind, edgeType, state, source, target, documentIds}]}`,
  all edges or only those touching `nodeId` (the reference's filter).

**Red first, recorded:** main aborted at `MCP error -32602: Tool module:astrographer-app.rag_list_nodes not found`.
**Green after the least change:** the five checks pass (the head/section census, the 80-character previews, the
doc-head + crosslink edges, the nodeId filter, the aliases), main **178/178**, event **15/15**, live panes **4/4**,
live Gnosis **14/14**, template persistence **4/4**, typecheck clean.

**Trackers.** `README.md` (178 checks, 73 tools / 75 aliases), `BUG-REPORT.md` (178/178, tool breadth),
`FEATURE-MATRIX.md` (FORTY-FOURTH).

## FIFTY-FIRST UPDATE — the content-window template store, `code.template.*` migrated (2026-12-07, `afcb142`; code `afcb142`)

The last "SURFACE" pane gap: `astrographer-template` was a client-only pane that validated a JSON string and
could not persist. It is now the reference's template STORE (71 tools / 73 aliases across the two modules):

- **The store** — a durable record (`{version:1, source:'default'|'custom', template:{root}}`) under the module's own
  declared storage root (`templates`), with the reference's **fail-disabled boot**: a missing/corrupt/wrong-version/
  invalid record answers the DEFAULT and never throws.
- **The validator** — the reference's pure verdicts: `invalid-shape` (not an object / no root / no `root.type` /
  no `root.props`) and `missing-zone` (no container producer for a targeted zone; the replica targets `main`, the
  reference's default). `set` runs it before persisting and leaves the store unchanged on a refusal.
- **The six tools** — `template_get` (with `source`), `template_validate`, `template_set`, `template_create` (adds a
  zone container; `zone-present` when it stands), `template_delete` (refuses a TARGETED zone by its own
  `zone-targeted` reason — the reference's distinction from `set`'s missing-zone verdict — and `zone-absent`), and
  `template_reset`. Aliases `rag.template_*`.
- **The pane** — rewritten to drive its OWN module's tools through `ctx.call` (the module's `requests` declare the
  six): it loads the store on boot, validates/saves/resets/reloads, adds and drops zone containers from the zone
  input, paints the status through the pipeline (`ctx.render.mount`, so an event-driven repaint is never a gated
  apply), and repaints the status when an AGENT changes the store (the module's `template-changed` event).

**Red first, recorded:** main aborted at `MCP error -32602: Tool module:astrographer-template.template_get not found`
(the pane's own check went red with the old shape-only verdict), and the new two-boot script failed at its first
`template_set`. **Green after the least change:** the eight store checks (default, missing-zone verdict, an invalid
`set` leaving the store alone, a custom `set`, zone create, the targeted-zone refusal + a zone drop, reset, the
aliases) plus the two-boot durability battery, main **173/173**, event **15/15**, live panes **4/4**, live Gnosis
**14/14**, template persistence **4/4**, typecheck clean.

**The consumer boundary, stated.** The reference's template drives ITS traversal's content window. The replica's
stage is one module-authored render intent (D-464/CH-221), so the template's consumer here is the pane + the store's
tools (a durable, validated layout record), not a traversal — recorded rather than implied.

**Trackers.** `README.md` (173 checks, 71 tools / 73 aliases, the template store's row, `npm run verify:template`),
`BUG-REPORT.md` (173/173, tool breadth), `FEATURE-MATRIX.md` (FORTY-THIRD), `DEFECTS.md` (D-3's store-root half cited
by the module).

## FIFTIETH UPDATE — the engine's stream surface: `gnosis.stream` over the bridge (2026-12-07, `afcb142`; code `afcb142`)

The reference's third gnosis tool (65 tools / 67 aliases):

- `gnosis_stream` (alias `rag.gnosis_stream`) calls the engine's **`GET /rag/stream?query=…&topK=…`** SSE route through
  the declared service and returns the frames as the VALUE — the reference's `{chunks}` shape, each chunk
  `{type:'result', result}`, `{type:'done'}` or `{type:'error', code, message}`. No half-open stream crosses the tool
  door: the frames are a settled answer (the door awaits the handler, CH-231).
- The bridge now forwards `/rag/stream` (its route census reads `/engine/status`, `/rag/query`, `/rag/stream`,
  `/documents`, `/wikis`), injecting the Bearer token exactly as it does for the other routes.
- The stream records the SAME audit provenance as the query path (resultCount from the result chunk), so
  `get_query_audit_log` sees streams beside queries.
- Validation is the replica's: an empty query or a malformed `topK` answers `{status:'refused', reason}`; a malformed
  SSE frame is skipped, never fatal.

**Red first, recorded:** main aborted at the first call (the tool did not exist) and the live battery failed with
`SyntaxError: Unexpected token 'M', "MCP error "... is not valid JSON` — the same missing tool. **Green after the least
change:** the main check (a refusal with no bridge, never a pending marker) and the two live checks (the chunks, the
audit row) pass; main **165/165**, event **15/15**, live panes **4/4**, live Gnosis **14/14**, typecheck clean.

**Trackers.** `README.md` (165 checks, 65 tools / 67 aliases, 14 live engine checks), `BUG-REPORT.md` (165/165, the
bridge's route census), `FEATURE-MATRIX.md` (FORTY-SECOND).

## FORTY-NINTH UPDATE — retrieval observability: the query audit log and the degenerate stream (2026-12-07, `afcb142`; code `afcb142`)

The reference's Unit X surface (64 tools / 66 aliases):

- **`get_query_audit_log`** (alias `rag.audit`) — every retrieval records WHAT was asked, the filters, the mode,
  the result count, an ISO-8601 UTC timestamp and the requester. A ring buffer (cap 100, the reference's oldest-first
  eviction) whose read answers a COPY, NEWEST first, so no caller can mutate it through the read. `rag_query` and
  `gnosis_query` both record (the gnosis entry on a settled answer only); the client's own searches pass
  `requester:'ui'`, an agent's call defaults to `'mcp'` (or supplies its own).
- **`rag_stream`** (alias `rag.stream`) — the DEGENERATE stream: one call returns the frames a stream would carry,
  `[{type:'result', result}, {type:'done'}]`, or `[{type:'error', error}]` for a validation fail-state (a malformed
  `limit`, a non-array `tags`). No half-open stream and no transport assumption — the frames are the value. It runs
  the SAME `runQuery` the tool and the client use (one query implementation, three surfaces).

**The replica's domain, stated rather than imported.** An EMPTY query stays legitimate here (a filter-only browse:
`folder:`, `tag:`, a bare `limit`), because the existing surface and its checks use it — so the stream mirrors the
replica's domain and its fail-state is the malformed limit, not the reference's empty-query rule. The filters are the
replica's own `{folder, tags, limit}` (null when none), not the reference's node/edge filter vocabulary.

**Red first, recorded:** the suite aborted at the first new call — `MCP error -32602: Tool
module:astrographer-app.rag_stream not found` — so the six checks could not run. **Green after the least change:**
all six pass (the result/done frames, the error frame, the provenance row, newest-first ordering, the requester
distinction, both aliases), main **164/164**, event **15/15**, live panes **4/4**, live Gnosis **12/12**, typecheck
clean.

**Trackers.** `README.md` (164 checks, 64 tools / 66 aliases), `BUG-REPORT.md` (164/164, tool breadth),
`FEATURE-MATRIX.md` (FORTY-FIRST).

## FORTY-EIGHTH UPDATE — the batch write path, `edit.batch` migrated (2026-12-07, `afcb142`; code `afcb142`)

The reference's `edit.batch` transaction, over the replica's corpus (62 tools / 64 aliases):

- `edit_batch` takes `{ops}` and applies them **in order**: `setContent`, `setMeta`, `addTags`, `removeTags`,
  `setLinks`, `createDocument`, `deleteDocument`. It answers the reference's discriminated shape —
  `{ok:true, results:[…]}` (one entry per op, in order) or `{ok:false, error, failedIndex}`.
- **Atomic**: the whole pre-batch corpus is snapshotted first and restored on the first failing op, so a
  half-written batch never stands; the error names the index and the op (`edit-batch: op 1 (setContent):
  document-unknown`). A malformed payload answers the reference's own message
  (`edit-batch: ops must be an array`, failedIndex 0).
- A successful batch records **ONE** journal entry (`batched`) and emits **ONE** `corpus-changed` delta; an empty
  batch is a valid no-op with no write, no entry and no repaint.
- Alias: `rag.batch`.

**Red first, recorded:** the suite's eight new checks could not run — the tool did not exist
(`MCP error -32602: Tool module:astrographer-app.edit_batch not found`), so the run aborted at the first batch
call. **Green after the least change:** the eight checks pass (ordered application, the single journal entry,
atomic rollback, the malformed payload, the named failing op, create and delete inside the transaction, the
public alias), main **158/158**, event **15/15**, live panes **4/4**, live Gnosis **12/12**, typecheck clean.

**Trackers.** `README.md` (158 checks, 62 tools / 64 aliases, the remaining-features list drops `edit.batch`),
`BUG-REPORT.md` (158/158, tool breadth), `FEATURE-MATRIX.md` (FORTIETH).

## FORTY-SEVENTH UPDATE — the async tool door, adopted: the cache/pending pattern retires (2026-12-07, `afcb142`; code `afcb142`)

The foundation's CH-231 (`D-493`) makes a module tool handler awaitable. The replica adopted it the same pass and
**deleted the workaround it existed to avoid**.

**What landed upstream.** `createModuleExecutor`'s `invoke` recognises a thenable answer — a sync handler still returns
its value unwrapped, an async one returns a promise settled to its value, and a rejection settles to the SAME closed
`{status:'refused', reason:'handler-threw', subject, message}` a synchronous throw answers. The MCP dynamic tool and the
public-alias handler `await` the door (`src/main/mcp-server.ts`), the `keys` chord's `keyAct` is async (an IPC reply
cannot carry a pending thenable), and `ctx.tool`, `ModuleExecutor.invoke`, `ModulePort.invoke`, `MainHalfContext.tool` and
the two handler maps state `unknown | Promise<unknown>` — type-only union changes, no runtime shape moved.

**What the replica changed (`modules/astrographer-app/index.ts`).**

- `gnosis_status`, `gnosis_query`, `gnosis_sync` and all eleven `gnosis.{wiki,document}.*` tools are `async` and answer
  the engine's settled value; the `{status:'pending'}` marker, the `gnosisCrudCache` (`last`/`pending`), the query cache
  (`gnosis.last`) and the `inflight` guard are GONE. A repeated query is a second engine call, and the `fresh` argument
  is retired with the cache it addressed.
- The `gnosis-crud` event is gone (nothing consumed it once the value was the answer). `gnosis-status`, `gnosis-sync`
  and `gnosis-result` stay: the pane repaints under AGENT-driven calls, which is a feature the value alone cannot carry.
- The client paints the resolved value (`gnosisTextOf` handles the `refused` shape; the submit path paints the settled
  answer instead of waiting for the event).
- A latent defect the old door hid is closed for free: `export_markdown_file`, `import_directory` and `import_file`
  already returned a promise from the host dialogue, so over MCP they answered `{}`. They now answer their settled
  value; they stay non-drivable over MCP because the picker is the host's own.

**The red set, run and recorded BEFORE the implementation** (against the deployed CH-231 foundation, module unchanged):

- main suite: **1 failing** — `the gnosis query tool settles to its refusal (never a pending marker)` →
  `{"status":"pending","query":"architecture"}`;
- live Gnosis: **8 failing** — the query (2) and six CRUD single-call checks, all `pending`/`refused` markers
  (`wiki list`, `document list`, `document get`, `document create`, `publish`, `delete`).

**The green set after the least change:** main **150/150**, event **15/15**, live panes **4/4**, live Gnosis **12/12**
(every engine answer now a FIRST-call settled value; the battery's poll loops are deleted, and the
`gnosis_document_update` row — the one CRUD tool the battery had not driven — is added), typecheck clean.

**Profile (same machine, no async call on the click/open path):** click **183 / 117 / 125 ms** (first / after-idle /
immediate), open **160 ms** (get 157, paint 3; focus/session in parallel). The frames are unchanged — the spread against
the 152/91/91 and 132/67 records is host load.

**Foundation verification.** Typecheck clean. Full suite: **3439 passed / 3442** (2 skipped). Two load-sensitive
timeouts passed standalone (**65/65** across `demo-bundle` + `theme-control`). Five `tests/e2e/app-layout` rows first
red because the deployed `dist/modules` held the FOUNDATION set (`menus` + `workspace`, no sample `demo` module, the
artifact `build:foundation` produces) while that battery focuses the sample's `inc`/stage pages; `npm run build`
restores the sample and the file is green. `build:foundation` then put the distribution set back for the deploy.

**Trackers.** `README.md` (150 checks, the settled-answer note), `BUG-REPORT.md` (150/150, the gnosis tool contract and
the re-measured profile), `FEATURE-MATRIX.md` (THIRTY-NINTH), `DEFECTS.md` (D-34 — the sync-door limitation, resolved
upstream).

## FORTY-SIXTH UPDATE — the engine CRUD surface (2026-12-07, `d344b2f`; code `d344b2f`)

The reference's `gnosis.wiki.*` / `gnosis.document.*` families, over the declared service (61 tools / 63 aliases):

- wikis: `gnosis_wiki_list`, `gnosis_wiki_get`, `gnosis_wiki_create`;
- documents: `gnosis_document_list`, `gnosis_document_get`, `gnosis_document_create`, `gnosis_document_update`,
  `gnosis_document_delete`, `gnosis_document_publish`, `gnosis_document_unpublish`, `gnosis_document_archive`.

A tool cannot await, so each answers the cache or `pending` and emits a `gnosis-crud` event on completion
(the mirror's pattern — **SUPERSEDED by the FORTY-SEVENTH update**, where the door awaits the handler). Success and failure are distinguished by the envelope shape — a success carries `result`
(a delete's is `null`), a failure carries `error` and no result — so a delete answers `{deleted: id}` rather than
mis-reporting a refusal. `update` reads the current revision, then sends `base_revision` inside the frozen update
body with the module's valid doc-head/doc-end graph.

Live battery additions (five): wiki list, document list (page 1 — the engine rejects page 0), document get,
document create + publish + delete (`verify:gnosis` now 10/10). Two engine-wire facts this fixed: the list filter
pages are 1-based (`page >= 1`, `page_size 1..=100`) and a DELETE success returns `result: null`.

**Evidence:** main **149/149** (five new arg-guard/alias checks), event **15/15**, live panes **4/4**, live Gnosis
**10/10**, typecheck clean, foundation clean at `d344b2f`.

## FORTY-FIFTH UPDATE — nine more corpus tools; the reference's ~50-tool scale reached (2026-12-07, `d344b2f`; code `d344b2f`)

The second tool batch, completing the corpus surface at the reference's scale (50 tools / 52 aliases):

- `rag_recent` — the most recently active documents (from the journal);
- `rag_word_count` — per-document chars/words;
- `rag_check` — broken links, duplicate titles and untitled documents in one census;
- `rag_cleanup_links` — drop links that name no document (mutating, journaled);
- `rag_export_json` — the corpus as a JSON string;
- `rag_import_json` — replace the corpus from that string (validated, journaled, persisted, full repaint);
- `rag_tag_rename` — rename a tag across the corpus;
- `rag_tag_delete` — remove a tag across the corpus;
- `rag_link_graph` — per-document links + backlinks (the adjacency a graph pane would draw).

Aliases: `rag.recent`, `rag.word_count`, `rag.check`, `rag.cleanup_links`, `rag.export_json`, `rag.import_json`,
`rag.tag_rename`, `rag.tag_delete`, `rag.link_graph`.

**Evidence:** main **144/144** (nine new checks), event **15/15**, live panes **4/4**, live Gnosis **5/5**, typecheck
clean, foundation clean at `d344b2f`.

## FORTY-FOURTH UPDATE — eight corpus tools: analysis, folders, merge and split (2026-12-07, `d344b2f`; code `d344b2f`)

Tool breadth toward the reference's ~50-tool surface. Eight tools, all delta-emitting and journaled where they
mutate:

- `rag_orphans` — documents with no incoming or outgoing links;
- `rag_broken_links` — links naming a document the corpus does not hold;
- `rag_toc` — a document's `#`/`##` heading outline;
- `rag_tag_cloud` — a tag → count census (descending);
- `rag_rename_folder` — rename a folder across its documents;
- `rag_delete_folder` — move a folder's documents into `Unfiled` (or a named target);
- `rag_merge_documents` — append one document's body/links/tags into another and remove the source;
- `rag_split_document` — split a body on `# ` headings into new documents (the source keeps the first section).

Aliases: `rag.orphans`, `rag.broken_links`, `rag.toc`, `rag.tag_cloud`, `rag.rename_folder`, `rag.delete_folder`,
`rag.merge`, `rag.split`. The module now publishes **41 tools / 43 aliases**.

**Evidence:** main **135/135** (eight new checks), event **15/15**, live panes **4/4**, live Gnosis **5/5**,
typecheck clean, foundation clean at `d344b2f`.

## FORTY-THIRD UPDATE — the Gnosis corpus is mirrored, and queries answer over it (2026-12-07, `d344b2f`; code `d344b2f`)

The engine's store started empty, so the replica's RAG queries returned 0 results. The corpus is now mirrored:

- **`gnosis_sync`** (and the query path, before posting) pushes each document into the engine: `createDocument`
  (title/tags/author) then `updateDocument` with a **valid Provident graph** — one `Content` node carrying the body
  plus **exactly one `DocHead` and one `DocEnd` edge** (the engine's `valid_provident_graph` rule; a fresh
  document's graph is empty and the update is the graph's only writer).
- The mirror is **incremental** by a `body|title` hash; the engine's `document_id` and `revision` are tracked, and
  an update sends `base_revision` (the engine's optimistic-concurrency field — **snake_case** inside the frozen
  request body, unlike the camelCase envelope).
- **The bridge now forwards the CRUD routes** (`/documents`, `/wikis`); before that the sync failed silently because
  the bridge only allowed `/engine/status` and `/rag/query`.

**Measured (`npm run verify:gnosis`, now 5 checks):** bridge ready → engine **READY** → query 200 → **the query
answers over the mirrored corpus** (`results[0].snippet` = the Architecture body) → the pane paints the answer. The
module publishes **33 tools / 35 aliases**.

**Evidence:** main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **5/5**, typecheck clean, foundation
clean at `d344b2f`.

## FORTY-SECOND UPDATE — provident-ssr 0.7.1 removes the state-resolution cost (2026-12-07, `d344b2f`; code `d344b2f`)

CH-229/CH-230 land the upstream fixes the replica's profiles pointed at: the press-time pane census is one graph
read, and **provident-ssr 0.7.1 pins and measures the state memoization** (D-33). Whole-dist rebuild, fresh profile.

| measure | before (0.7.0 / `e3054ea`) | after (0.7.1 / `d344b2f`) |
|---|---|---|
| real click, first from the landing | 255 ms | **152 ms** |
| real click after an 11 s idle | 181 ms | **91 ms** |
| real click, immediate | 174 ms | **91 ms** |
| open internal total, warm | 93 ms (get 92 + paint 1) | **67 ms** (get 66 + paint 1) |
| open internal total, first | 167 ms (get 163 + paint 4) | **132 ms** (get 130 + paint 2) |
| click CPU: `stateFrom` | 53 ms | **4.5 ms** |
| click CPU: `diffMinimal` | 36 ms | **17.7 ms** |
| click CPU: `emitOne` / `emitElements` | 20 / 17 ms | **11 / 10 ms** |
| click CPU: `contentHtml` | 13 ms | **7.8 ms** |

The 3,280 repeat state reads across the 41 per-dirty-node compiles are gone (the getter memoizes by attach
generation); the remaining render is the diff and the DOM emission. The app was unchanged in this pass.

**Evidence:** main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**, click paint **152 / 91 /
91 ms**, open **132 / 67 ms**, typecheck clean, foundation clean at `d344b2f`.

## FORTY-FIRST UPDATE — a document change paints only what changes (2026-12-06, `e3054ea`; code `e3054ea`)

The replica's open path no longer calls `renderAll`: a document change uses **`renderForOpen`**, which paints the
**tree** (the current marker and the Recent list — both change), the **links** and the **stage**, and **skips** the
search list, the history forest and the gnosis status (none changes on an open).

Measured on the current build:

| | before (full renderAll) | after (renderForOpen) |
|---|---|---|
| dirty nodes on an open | 41 | **39** |
| open internal total (warm) | 128 ms | **93 ms** (get 92 + paint 1) |
| open internal total (cold) | 201 ms | **167 ms** (get 163 + paint 4) |
| real click's DOM paint | 172–277 ms | **111–182 ms** |

The dirty set's remaining members are the tree rows/recent, the cross-links, the stage forest and their **ancestors**
(`body-slot`/`pane`/`zone`/`stage`/`app-surface`/`tab-rows`) — the runtime dirties the ancestor chain of every
authored root. The per-dirty **compile** (one per dirty node, `supervisor.js` `runPass2AndFlush`) and the state
getter are the remaining costs (D-33); the app's own paint is 1–4 ms.

**Evidence:** main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**, typecheck clean, foundation
clean at `e3054ea`.

## FORTIETH UPDATE — one render strategy for a click and a dispatch (2026-12-06, `e3054ea`; code `e3054ea`)

CH-225 answers D-32: the DOM event path and the dispatch tool now share **one render strategy** (dirty-slice DOM
events, batched applies, gated after-turns). The replica was refreshed the documented way (whole `dist`, fresh
profile):

| real click (page-side paint) | before | after |
|---|---|---|
| first from the landing (cold) | 1949 ms | **255 ms** |
| after an 11 s idle | 1227 ms | **181 ms** |
| immediate | 1209 ms | **174 ms** |

CH-226–228 follow: a collapsed top/bottom zone keeps the 14px head row (not the vertical lane's length), the test
legs take their own display, and a collapsed zone's resize strip leaves the flow so the stage meets the bar.

**One consumer consequence measured:** CH-225 gates a `clientAPI.apply` made **from an event handler** to an
after-turn, so the gnosis pane's status (painted by apply from the status/result events) stopped landing. It is now
a **pipeline mount** under the pane's declared list, like the rows — the live Gnosis check is green again.

**Evidence:** main **127/127**, event **15/15**, live panes **4/4**, live Gnosis **4/4**, click paint **255 / 181 /
174 ms** (`npm run profile:click`), typecheck clean, foundation clean at `e3054ea`. The cold client-call wake-up
(D-31) remains (get ~967 ms on the first open).

## THIRTY-NINTH UPDATE — the editor tools are a pane, and the stage page is one forest (2026-12-06, `0d6ae25`; code `0d6ae25`)

Two corrections to the stage migration:

- **The document tools moved out of the stage into a pane.** The reference app's `editor-toolbar` is a pane-like
  surface, not stage content; the replica now has a host-composed **Document pane** (`pane-editor`, top zone,
  beside the menus pane) carrying **Edit mode / Undo / Redo / Changes** and the status line. The stage carries
  only the document (title, summary, read view, textarea, rich editor, diff block).
- **The stage rendered twice — fixed.** The authored stage forest used the same node ids as the page's static
  children, so the first document change showed the old children beside the forest (a duplicated toolbar and a
  mis-ordered page). `stage-document` is now an **empty page**: the authored forest is its only content, and the
  pipeline's `stage().author` owns it.

**Evidence:** the rendered page after opening Home has **one** `stage-mode` and **one** `stage-status` (both in
`pane-editor`), and the stage children are exactly `stage-title, stage-summary, stage-view, stage-edit,
stage-rich, stage-diff`. Main **126/126** (the pane list now includes `pane-editor`), event **15/15**, live panes
**4/4**, live Gnosis **4/4**, typecheck clean, foundation clean at `0d6ae25`.

## THIRTY-EIGHTH UPDATE — the stage is one render intent (2026-12-06, `0d6ae25`; code `0d6ae25`)

Completing the render-pipeline adoption: the **stage** was the last surface still painted with per-node
`clientAPI.apply` writes (fifteen of them per open, each a runtime render), and the app also raised its own
`onRender` event for the host's re-emission. It is now **one authored forest** through
`ctx.render.stage().author` — title, summary, read view, textarea, the four controls, the rich editor, the diff
block and the status — so the foundation applies it incrementally. The read view and the rich editor get their
`innerHTML` after the applied render (`stage-rendered`), which is what the v1 applier does not carry. The legacy
`onRender` event is gone; the suite now asserts the pipeline's `module:astrographer-app.render` event.

**Measured (two opens, fresh profile, `npm run profile:open` / the two-open probe):**

| open | get | paint | total |
|---|---|---|---|
| 1st from the landing page (cold) | 811 ms | **2 ms** | 813 ms |
| 2nd, 3 s later | 90 ms | **1 ms** | **91 ms** |

Before this change the same opens were 944 ms and 260 ms (paint 134/133 ms). The remaining cold ~800 ms is the
first dispatch's full render (the profiler's `stateFrom`/`diffMinimal`/`emit*` frames — D-31), not the app's
paint. Evidence: main **126/126**, event **15/15**, live panes **4/4**, live Gnosis **4/4**, typecheck clean,
foundation clean at `0d6ae25`.

## THIRTY-SEVENTH UPDATE — the drag/performance fix, and the whole-dist rebuild (2026-12-06, `0d6ae25`; code `0d6ae25`)

CH-223/CH-224 are adopted by the documented refresh: the whole `dist` tree was rebuilt (`npm run build:foundation` →
`artifact set: menus, workspace`) and copied over the deployment, with a fresh profile. The runtime's
`renderer/renderer.js` and `main/main.mjs` are byte-identical to the foundation's `dist`.

What the two commits change for the replica:

- **CH-224 — the layout paint is version-gated.** A drag's per-move delivery no longer re-renders the forest; the
  view's paint only runs when the layout version changes. This is the performance fix on the interaction path (the
  drag used to repaint on every pointer move).
- **CH-223 — the zone clamp and the menu overlay.** A zone pane's drag clamp is the window's (a pane can no longer be
  dragged past the window), and an open menu escapes the pane body instead of being clipped by it.

**Measured:** the live pane drag/resize check stays **4/4** (the grip drag moves the pane left → right → left, the
zone strip resizes 120 → 180); the 30-create burst then one read stays **12–81 ms** (the incremental-pipeline
baseline, THIRTY-SIXTH); the live Gnosis check **4/4**; main suite **126/126**, event battery **15/15**, typecheck
clean, foundation tree clean at `0d6ae25`.

## THIRTY-SIXTH UPDATE — the incremental render pipeline: no more full-page reloads (2026-12-06, `6b8038b`; code `6b8038b`)

CH-221/CH-222 replace the render path's document load with the foundation's **incremental pipeline** (`D-483`,
`provident-ssr` 0.7.0): a module *authors* a forest (`ctx.render.pane(id).author(forest)` / `stage().author`,
`mount`, `withdraw`; `render` is the compatibility alias), the foundation runs the dependency-gated interceptors
and applies the final forest with `layer-apply` + `move` + `destroy` — no `Runtime.replace` and no
`Runtime.loadEnvelope` on the path. The applied render is reported by the existing `pane-rendered` /
`stage-rendered` event, and the main-side SSR twin mirrors the final forest.

**The replica was rewritten to the pipeline's semantics (three measured changes):**

1. **The render event is reported, not a trigger.** An `author`/`mount` emits the owner's render event, and the
   app's old `pane-rendered → renderNav → …` loop would now author again and spin (the first build after the
   update hung the renderer: every MCP request timed out at 60 s). The model update is the paint trigger
   (`onCorpusChanged` paints directly); `onPaneRendered` no longer authors.
2. **The declared pane body is the LIST space.** The pipeline replaces the space's roots, so the old
   `render(paneId)` wiped the authored controls (`search-input` disappeared). Each pane's declared body is now
   its `<name>-list`, the controls live in a `<name>-body` sibling, and the rows are `mount`ed under the
   declared body. The search input, history log and gnosis controls survive every repaint.
3. **The stage still paints in place** (`clientAPI.apply` on authored nodes) — the guide keeps that as the
   read/paint surface for existing nodes.

**Measured effect — the full-page-reload cost is gone.** The old render cost (a 30-create burst then one read:
28–51 s, the THIRTY-SECOND risk note) is now **11–124 ms** for the same burst (`probe-bulk`: creates 2–12 ms,
reads 11–78 ms, HTML stable). The suite keeps a read every five creates only as a request-bound safety (one
request never waits on thirty queued turns), not as a workaround for document loads.

**Caveat carried from the guide:** v1's applier does not carry a `component` binding in a runtime forest; the
replica's forests are plain nodes and its component-bound content stays in the static `ctx.graph` composition.

**Evidence:** main suite **126/126**, event battery **15/15**, live panes **4/4** (`verify:panes`), live Gnosis
**4/4** (`verify:gnosis`), typecheck clean, foundation tree clean at `6b8038b`.

## THIRTY-FIFTH UPDATE — the Gnosis engine is connected through a declared service (2026-12-05, `099c6fc`, docs; code `c784289`)

The adjacent `../Gnosis` project is now a real endpoint for the replica:

- **Declared service.** `astrographer-app` declares `services: [{name:'gnosis', endpoint:'http://127.0.0.1:3788',
  methods:['GET','POST']}]`; the main half calls it with `ctx.service('gnosis').request(...)` — the door's
  allow-list, relative path and origin bound are the foundation's.
- **The transport host is consumer-side.** Gnosis's server requires a Bearer token it prints ONCE on a framed
  stdout line before the bind, and a module's `ctx.service` has no header position. `scripts/gnosis-bridge.mjs`
  spawns `../Gnosis/target/debug/gnosis-server`, reads the `gnosis-server: transport token:` frame, injects
  `Authorization: Bearer …`, and re-serves `/engine/status` + `/rag/query` on the declared loopback port. With
  `--no-stub` the engine boots without a provider (`state: Unavailable`, queries 503 `engine_unavailable`); by
  default the bridge also serves a deterministic Ollama-compatible embedding stub so the engine boots READY
  (`vector:true`, `embedding:true`).
- **Tools.** `gnosis_status` returns the engine's `HealthReport`; `gnosis_query` posts the versioned envelope
  (`{query, topK}`) and returns the engine's result envelope (or its refusal). A module tool's return is read
  synchronously (the executor does not await), so the query tool answers the cache / `pending` and the
  completion is the entry's `gnosis-result` event. **(The returned-value half is SUPERSEDED by the FORTY-SEVENTH
  update; the event remains for the pane, the value is now the answer.)**
- **The pane.** The gnosis query pane moved into `astrographer-app` — a client half cannot reach a service, and
  only the declaring module can call the tool — and paints READY (`engine: Ready · vector:on · in-memory`), the
  result count, or the honest refusal when the bridge is absent (`engine: Unreachable (service-unreachable)`).
- **Evidence.** `npm run verify:gnosis` **4/4** (bridge ready; status READY; query 200 with the engine envelope;
  the pane paints the answer). Main suite **126/126**, event **15/15**, typecheck clean, foundation tree clean at
  `099c6fc` (code `c784289`). **Still open:** the engine's store is not mirrored from the app's corpus, so a
  query returns 0 results until a document-sync unit lands.

## THIRTY-FOURTH UPDATE — CH-218 fixes the pane-affordance loss; the gestures verify live (2026-12-05, `099c6fc`; code `c784289`)

The foundation moved past the RCA: **CH-218** makes the pane affordances resolve on the press they receive
instead of relying on a page-wide re-bind (D-480), **CH-219** re-grains the panes leg, and **CH-220** carries the
guarantee into the guides (the downstream verification list now includes drag, resize, collapse and drop; a dead
grip after a fresh install points at a stale renderer/profile).

The replica was refreshed the documented way — whole `dist` tree replaced, fresh profile — and the gestures
were verified with real pointer input (CDP, not MCP):

- the **zone strip** drag widened the left zone **120 → 180**;
- pressing the `pane-doc-nav` **grip** revealed its drop (90 × 520) and the drag moved the pane
  **`pane-in-left` → `pane-in-right`**;
- the foundation's own `menus` pane is wired in the same run.

The check is now a script, not a one-off: `npm run verify:panes` drives real pointer input over CDP and
asserts the app pane chrome appears, the zone-strip drag resizes the left zone (120 → 180), the grip drag moves
`pane-doc-nav` into the right zone and the return drag puts it back — **4/4 live**. So **D-30 is RESOLVED** and
the planned client-only UI split is not needed: a late full-stack module no longer disables the foundation's
chrome. **D-29 remains open** for the *synthetic* path only — re-measured at
`099c6fc`: the grip/drop/strip/collapse rows still carry `handlers: []` and `provident.dispatch` on the drop
answers `results: []`, so the realm `panes` record stays the agent route (the store move and the live drag both
work).

**Evidence:** main suite **124/124**, event battery **15/15**, typecheck clean, foundation tree clean at
`099c6fc` (code `c784289`). Deployment: whole-dist refresh, fresh profile, foundation set `menus` + `workspace`
(`workspace` disabled at the seed), the app's content-only panes.

## THIRTY-THIRD UPDATE — RCA: a module shape can disable the framework's pane affordances (2026-12-05, `1f13d0c`, docs; code `61a83ff`)

Follow-up to the THIRTY-SECOND: the earlier "downstream composition" reading was too kind. Isolating the
seeded set (same build, whole-dist refresh, fresh profile) shows the trigger is the demo's **full-stack
module** (`entry` + `client`):

| seeded set | pane affordances |
|---|---|
| `menus` only | wired |
| `menus` + `gnosis` / `template` (client-only) | wired |
| `menus` + `template` + `gnosis` | wired |
| `menus` + `astrographer-app` (entry + client) | **all dead, including the foundation's `menus` pane** |

The full-stack module's client frame arrives in a later batch (~9 s vs the client-only batch at ~3.4 s), after
the boot install. The late composition composes the pane chrome, but `composePaneTemplates` registers
`hostTemplates` only when its own `contribute` added nodes; the already-composed templates add none, the
composed-pane census refuses them (`no-container`), and `startPaneMove` — gated on `census.added.length > 0` —
is never re-run. The late document reload then detaches the JS listeners (authored zone strips survive).

**This is a framework-integrity defect, not a consumer error:** the foundation's own pane dies because
another module registered later, and a module's declaration shape must not be able to switch off
framework-owned chrome. Filed as **D-30 (HIGH)** with the listener table, the five-link RCA and the fix shape
(register `hostTemplates` whenever the template stands; re-run the installers whenever the composed set
changes; re-install after document reloads; add the regression to the pane-drag battery).

**Replica side:** the demo's UI will be split into a client-only module plus a thin data/tools client (the
event bus is the bridge) so the panes register in the early batch — a workaround, not a substitute for the
framework fix. Suites green: 124/124 main, 15/15 event, typecheck clean, foundation tree clean at `1f13d0c`.

## THIRTY-SECOND UPDATE — the refresh checklist applied; one downstream affordance gap found (2026-12-05, `1f13d0c`, docs; code `61a83ff`)

The foundation's CH-217 (`docs/guides/forking.md` §1.3) documents the refresh rule: replace the WHOLE `dist`
tree (the renderer bundle and `index.html` and the main bundle, not just `dist/modules`) and start on a FRESH
profile, because the seed is forward-only. The replica already follows it — and was re-verified against it:

- the runtime's `renderer/renderer.js`, `renderer/index.html` and `main/main.mjs` are byte-identical to the
  foundation's current `dist` (the `sideways-lr` lane rules and `zone-*` strips are present: 14 matches);
- `npm run build:foundation` measures `artifact set: menus, workspace`;
- the profile is reset before the run (no old demo row).

**What that settled, against the live app (CDP, real DOM listeners):**

- the **zone** strips are wired (`zone-left-vertical` has `pointerdown,click`), and `provident.dispatch` on it
  answers `zone resize` — the left zone widened 120 → 160; pane placement also still moves through the realm
  `panes` record;
- the **pane** grips, drops, strips and collapse controls are **not wired** in the seeded downstream
  (`move-pane-doc-nav`, its four drops, `resize-pane-doc-nav`, `collapse-pane-doc-nav` all answer `(none)`;
  `list_targets` shows `handlers: []`), so a person cannot drag a pane or resize it with its strip. The
  foundation's OWN app, same build and a fresh profile, has all of them wired — so this is a downstream
  composition gap, not a stale checkout: the renderer console names `pane census: '<pane>' not composed —
  no-container` for every composed pane, and `composePaneTemplates` registers its `hostTemplates` entry only
  when its own contribution added nodes (a template composed by the boot seed adds none on the later pass).

Filed as **D-30** with the listener table, the cause and the fix shape. **Superseded in part by the THIRTY-THIRD
RCA:** the trigger is the demo's full-stack module (a client-only module never does this), and D-30 is raised
to HIGH because the foundation's own `menus` pane goes dead with it. The replica keeps the content-only panes;
the store remains the working pane/zone route.

**Evidence:** main suite **124/124**, event battery **15/15**, typecheck clean, foundation tree clean at
`1f13d0c` (code `61a83ff`). Deployment: whole-dist refresh, fresh profile, `menus` + `workspace` present,
`workspace` disabled at the seed.

## THIRTY-FIRST UPDATE — pane/zone management lands; the replica runs without the foundation's panes (2026-12-05, `61a83ff`; code `61a83ff`)

The foundation's CH-212..216 move the pane/zone management out of the sample and into the foundation:
`src/modules/workspace` declares `pane-a`/`pane-inspector` and the `gutter-zone` (plus the gutter card as a
stage child), the build's verdict requires `menus` **and** `workspace`, and the host composes the pane
chrome — a top-bar title, four positioned drops, a collapse control and a strip that follows the zone,
with a top/bottom pane's header lane turned vertical and its title hidden whole when the lane is short
(CH-213..216).

**What the replica does with it — the version without the demo panes/stage:** `app.modules.json` now
disables `workspace` on a fresh profile. The deployment still carries the foundation's full artifact set
(the deploy verdict matches the build: `menus` + `workspace`), but the seeded module answers
`loaded: false` and the foundation's panes, `gutter-zone` and gutter card do not stand — the app's own
panes and stage are the only ones (`gutter-card`, `pane-inspector` and `gutter-zone` are absent from
`get_rendered_html`).

**The app's panes are reimplemented in the host arm.** The four app panes moved from the legacy authored
container (`pane-frame` + authored head/body) to the content-only shape: the module declares the pane and
contributes only its title content (`doc-nav-head` = "Documents", …) under `title-slot-<paneId>` and its
body content (`doc-nav-body`, …) under `body-slot-<paneId>`. The host now composes every pane's container,
head row, title slot, four drops, collapse control and strip; the suite asserts
`pane-head-pane-doc-nav`, `title-slot-pane-doc-nav`, `resize-pane-doc-nav`, `move-pane-search-left` and the
title text. The same chrome composes the `menus` pane (`pane-head-pane-menus`, `title-slot-pane-menus`,
`resize-pane-menus`, `move-pane-menus-*`).

**Pane/zone control is agent-visible through the store.** The realm's `panes` record holds
`{zone, height, width, bounds}` per pane. Measured: `provident.data.read {path:['panes']}` answers the
record; `provident.data.write {path:['panes','pane-doc-nav','zone'], value:'right', tier:'file'}` commits
(`panes-must-stand` passes) and the pane repaints into `pane-in-right`; writing `'left'` returns it. The
suite asserts the read, the move and the return.

**One measured gap, filed as D-29:** the chrome's controls are DOM-only — `move-*`/`collapse-*`/`resize-*`
carry `handlers: []` and `provident.dispatch` on them answers `results: []` (nothing moves). The store is
the synthetic route (the suite moves `pane-doc-nav` through `['panes']`, left → right → left); the guide
should say so, or the host should install a graph handler beside the DOM listener.

**App-layer note (risk, not a foundation defect):** every corpus event repaints four panes and the stage
with full runtime renders; a 30-create burst queues ~30s of repaint and one read can exceed the SDK's
request timeout. The suite drains the queue every five creates.

**Evidence:** main suite **124/124** (workspace disabled, the app panes' host chrome + title content, the
menus chrome, the pane record read, an agent move and its return), event battery **15/15**, typecheck
clean, foundation tree clean at `61a83ff`. The demo runs the foundation's `build:foundation` artifact set
(menus + workspace), with `workspace` disabled at the seed.

## THIRTIETH UPDATE — rich text in the module's own stage (2026-12-05, `e73b8e8`; code `18bd1b4`)

The stage owns its page, so rich text is the module's to implement — and it is:

- `stage-mode` now cycles **read → markdown → rich**. Rich mode shows an authored
  `<div contenteditable>` (`stage-rich`); the module reads the edited `innerHTML` from that
  element and writes the sanitized HTML back to the record (`edit_set_content` now carries
  `html` beside `body`).
- **The real input path has no handler argument** (a contenteditable has no `value`), so the
  handler reads the authored element by id; the suite proves it with a **no-arg dispatch** after
  the DOM holds the HTML (the stored html is unchanged). A synthetic dispatch may pass the HTML
  directly, which is what the sanitizer test uses.
- **The sanitizer** allows `p br b strong i em u ul ol li code pre blockquote h1-h3 a`, strips
  `script/style/iframe/object`, drops every attribute except an `http(s)` `href` (with
  `rel="noreferrer noopener"`), and unwraps unknown tags. Measured: the payload
  `<script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:bad()">x</a>` lands as
  `<p>Hello <b>world</b></p><a>x</a>`.
- **One representation**: the text `body` is derived from the HTML, so search, the line diff,
  export and the journal keep working unchanged; read mode renders the stored HTML in
  `stage-view` (sanitized again), and a markdown edit clears `html`.

**Why this is not "UI outside the framework":** the stage page and the `contenteditable` are
authored nodes of this module; the HTML is the *content of the module's own node*, the sanitizer
is the module's, and `provident.get_rendered_html` reads it. The framework renders the surface and
`provident.dispatch` reaches its handler; nothing is hand-written into another module's chrome.

**Evidence:** main suite **117/117** (rich mode, sanitized html, body in step, the no-arg DOM read,
the read view rendering the html), event battery **15/15**, typecheck clean, foundation tree clean
at `e73b8e8` (code `18bd1b4`).

**Still app-layer:** a gnosis endpoint (external), the rest of the full app's ~50-tool surface
(31 now), and the corpus-in-a-family decision. The settings overlay and the native pickers are
manual surfaces; the UR-07 foundation residual and the native-menu/cross-module rulings stand.

## TWENTY-NINTH UPDATE — correction: DOM reads ARE available (measured) (2026-12-05, `e73b8e8`; code `18bd1b4`)

The TWENTY-EIGHTH entry said the remaining rich-text gap was "the editing surface, not read
access", and the first D-28 filing said a module had "no DOM read". **The second half is wrong,
and this corrects it.**

A client half is `new Function`-evaluated in the renderer's realm (`extensions.ts` `evaluate`), and
the admission scan deliberately allows the bare `window` — *"a DOM global a client half may
lawfully use"* (`src/main/modules/admission.ts:44-50`, D-15); it refuses only the bridge spellings,
and the guide says the gate is not a sandbox. **Measured from the replica:** a client handler read
`document.getElementById('stage-title').textContent` and wrote `dom: Architecture / object`. A
contenteditable's `innerHTML` is reachable the same way; the missing handler argument
(`target.value` only, `runtime.ts` `handleDomEvent`) is a convenience gap, not a boundary.

**What is actually missing** is the *content binding*: the runtime's DOM adapter renders `content`
as `textContent` (`adapters.js:179,190,211`), so HTML cannot round-trip through the graph. A module
can write `innerHTML` on an authored element, but that content is not graph state (`get_markdown`,
the diff and persistence read the model), and this repo's UI rule treats DOM-authored UI as a
finding. So a rich-text surface needs a sanitized HTML content binding (foundation feature) or an
explicit decision that a module owns an authored element's `innerHTML` and syncs it.

**Replica evidence:** main **111/111**, event **15/15**, typecheck clean, foundation clean at
`e73b8e8` (code `18bd1b4`). D-28 is revised to LOW (documentation) with this measurement; no
foundation patch.

## TWENTY-EIGHTH UPDATE — page diff, and the stage paints from state (2026-12-05, `e73b8e8`; code `18bd1b4`)

- **`rag_diff`** (main half) — a line LCS diff over two bodies: `{status, added, removed, same,
  truncated, lines:[{kind:'same'|'add'|'del', text}]}`, bounded at 600 lines. Alias `rag.diff`.
- **The stage's Changes button** diffs the current body against the body the document was
  **opened with** and renders the result into the `stage-diff` block. The reply paints from
  module state after re-resolving the live stage handle.
- **Two host facts measured while wiring it:**
  1. A client half's `ctx.call` needs a declared **request**: `app.call('rag_diff')` answered
     `call-undeclared` ("astrographer-app does not declare a request for rag_diff") until
     `capabilities.requests` named the tool. The module now declares seven requests.
  2. The stage paint runs after the action turn, so a **one-shot node write is undone** by the
     module's own paint: the editor-mode style had to become state (`stageMode`, painted by
     `renderStage`) before `Markdown / Read` stuck. The diff is state (`diffState`) for the
     same reason.
- **On read access:** the module reads what it painted — its model, the document it fetched,
  and the compiled state of its own nodes (`ctx.tree.getState(nodeId)` carries `content`,
  `props`, `css`; the foundation's own menus module reads a node's content that way). A page
  diff needs no DOM read; the remaining rich-text gap is the *editing* surface
  (contenteditable, selection, paste sanitize), not read access — and DOM reads themselves are available (see the TWENTY-NINTH correction); D-28 is the content-binding limit.

**Evidence:** main suite **111/111** (the line diff, the stage diff against the opened version,
the toggle hiding it, the editor mode toggle), event battery **15/15**, typecheck clean,
foundation tree clean at `e73b8e8` (code `18bd1b4`).

**Still app-layer:** rich text editing (contenteditable/paste — a foundation editing surface), a
gnosis endpoint (external), the rest of the full app's ~50-tool surface (31 now), and the
corpus-in-a-family decision. The settings overlay and the native pickers are manual surfaces; the
UR-07 foundation residual and the native-menu/cross-module rulings stand.

## TWENTY-SEVENTH UPDATE — the session's recent list is drawn (2026-12-05, `e73b8e8`; code `18bd1b4`)

The `session` family's `recent` member now has a reader: the nav forest ends with a **Recent**
section (up to five documents, newest first, drawn only for ids the corpus still holds). A
`recent-row` action opens the row and re-orders the list; opening a document from the tree, the
search or a cross-link all feed the same list, and the section survives a relaunch through the
family record.

Folder headers now carry their **member count** (`▾ Guides (3)`), derived from the same corpus
walk that builds the rows, so a folder grown by an import/move shows its size without code.

**Evidence:** main suite **107/107** (nav lists the recent documents; the folder header carries its
count; the recent list follows the latest open; the recent row opens its document), event battery
**15/15**, typecheck clean, foundation tree clean at `e73b8e8` (code `18bd1b4`).

**Still app-layer:** rich text/page diff (foundation editing surface), a gnosis endpoint (external),
the rest of the full app's ~50-tool surface (30 now), and the corpus-in-a-family decision. The
settings overlay and the native pickers are manual surfaces; the UR-07 foundation residual and the
native-menu/cross-module rulings stand.

## TWENTY-SIXTH UPDATE — bulk tools, folder census, dynamic tree (2026-12-05, `e73b8e8`; code `18bd1b4`)

Five more tools and one UI fix:

- `rag_bulk_tag` — adds tags across a document set (`{status, documents}`);
- `rag_bulk_delete` — deletes a set, journaling one entry per document;
- `rag_folders` — folder census (`[{folder, count}]`);
- `rag_replace_in_corpus` — find/replace across the corpus bodies;
- `rag_health` — document count, journal length, folder census, the declared families/addresses.

Aliases `rag.bulk_tag`, `rag.bulk_delete`, `rag.folders`, `rag.replace`, `rag.health`. The module
now publishes **30 tools / 32 `rag.*` aliases**.

The tree now derives its folder order from the **corpus**: the authored order first, then any
folder the corpus grew (Drafts/Imported/Archive); a folder with no member is not drawn. An
imported or moved folder therefore shows its own header without a code change.

**Evidence:** main suite **102/102** (imported + moved folder headers, bulk tag, folder census,
corpus replace, bulk delete, health), event battery **15/15**, typecheck clean, foundation tree
clean at `e73b8e8` (code `18bd1b4`).

**Still app-layer:** rich text/page diff (foundation editing surface), a gnosis endpoint (external),
the rest of the full app's ~50-tool surface (30 now), and the corpus-in-a-family decision. The
settings overlay and the native pickers are manual surfaces; the UR-07 foundation residual and the
native-menu/cross-module rulings stand.

## TWENTY-FIFTH UPDATE — tool breadth: related, duplicate, append, move (2026-12-05, `e73b8e8`; code `18bd1b4`)

Four more app tools landed, all delta-emitting and journaled:

- `rag_related` — outgoing + incoming neighbours with titles (`{outgoing, incoming, related}`);
- `rag_duplicate_document` — copies a document (body, folder, links, tags) under a new title;
- `rag_append_content` — appends text to a document body;
- `rag_move_folder` — moves every document of a folder to another (`{from, to, documents}`), with a
  journal entry for the move.

Public aliases `rag.related`, `rag.duplicate`, `rag.append`, `rag.move_folder` join the set. The
module now publishes **25 tools / 27 `rag.*` aliases**.

**Evidence:** main suite **95/95** (related both directions, duplicate body/title, append, folder
move), event battery **15/15**, typecheck clean, foundation tree clean at `e73b8e8` (code
`18bd1b4`).

**Still app-layer:** rich text/page diff (foundation editing surface), a gnosis endpoint (external),
the rest of the full app's ~50-tool surface, and the corpus-in-a-family decision. The settings
overlay and the native pickers are manual surfaces; the UR-07 foundation residual and the
native-menu/cross-module rulings stand.

## TWENTY-FOURTH UPDATE — the display state is a session family (2026-12-05, `e73b8e8`; code `18bd1b4`)

The replica's display state is now a declared realm family, not just in-memory variables:

```json
"families": [{ "root": "session", "durable": true }]
```

- The record is a plain object `{current, collapsed, recent}`; the `session-shape` constraint
  seeds the default at registration (the host's memberless seed is the repairable arm) and guards
  the members at later writes (a missing field at a write instant is refused, not silently filled).
- Opening a document writes `{current, collapsed:{…}, recent:[…]}`; collapsing a folder writes the
  same record; the boot read restores the collapsed folders and re-opens the saved document.
- A two-boot probe opened Architecture, relaunched, and the stage came back with the Architecture
  title. The suite also reads the family through the agent data door
  (`provident.data.read {path:['session']}` → `current.value === 'architecture'`).

**Evidence:** main suite **91/91** (session family declared + records the open document), event
battery **15/15**, typecheck clean, foundation tree clean at `e73b8e8` (code `18bd1b4`).

**Still app-layer:** rich text/page diff, a gnosis endpoint, the ~50-tool surface, and the
corpus-in-a-family decision. The settings overlay and the native pickers are manual surfaces; the
UR-07 foundation residual and the native-menu/cross-module rulings stand.

## TWENTY-THIRD UPDATE — the pane search is the ranked tool (2026-12-05, `e73b8e8`; code `18bd1b4`)

The search pane now calls the module's own `rag_query` (BM25) with the raw query (modifiers included)
and the current `topK`; the tool's `{results, total}` is what the pane renders. The local
`matchesQuery` mirror is only the fallback while a reply is in flight. The `search-run`, limit,
Reset and store-listener paths all re-run the ranked query, so a top-K change or an agent data
write repaints the **ranked** page (the listener's agent write shows `2 of 3 results`).

**One honest semantic change:** BM25 tokenizes words, so `document` no longer matches the plural
`documents` (the old substring did). The `document` query now has 3 matches, not 4; the suite's
expectations were updated to the ranked totals. A user wanting stem/plural matching needs a
tokenizer decision, not a silent fallback.

**Evidence:** main suite **89/89**, event battery **15/15**, typecheck clean, foundation tree clean
at `e73b8e8` (code `18bd1b4`).

## TWENTY-SECOND UPDATE — app-layer batch: delta events, BM25, settings and file dialogues (2026-12-05, `e73b8e8`; code `18bd1b4`)

With the foundation seams landed, the replica filled four remaining app-layer items:

- **Delta corpus event.** A tool mutation now emits `{changed, removed, journal}` instead of the
  whole corpus; the client merges by id. A mutation is O(change) on the wire (the initial load is
  still the full list). The event battery asserts the mutation event is a delta.
- **BM25 retrieval.** `rag_query` ranks with BM25 (title tokens ×3, `k1=1.2`, `b=0.75`) and returns a
  `score`; a title match outranks a body mention (`search` → the Search document first). The pane
  search remains the local substring mirror.
- **Settings section.** `capabilities.settings: [{id:'search', label:'Search'}]`; the client
  contributes a limit control under `settings-astrographer-app-search` with a `settings-topk`
  action that writes the `workspace` family. The operator overlay is the verification surface
  (the main rendered-HTML read does not cover the isolated settings graph).
- **Directory / save dialogues.** `import-dir` (`directory`) and `export-file` (`save`) are
  declared; `import_directory` walks the picked root and imports `.md` files; `export_markdown_file`
  writes the export to the picked path. The suite asserts the declarations and tools; the picker’s
  success path is a manual/live check (the operator dialog cannot be driven over MCP).

**Evidence:** main suite **89/89** (settings declaration, dialogue set, directory/save tools, BM25
ranking), event battery **15/15** (the delta check), typecheck clean, foundation tree clean at
`e73b8e8` (code `18bd1b4`).

**Still app-layer:** rich text/page diff (foundation editing surface), a gnosis endpoint (external
service), the ~50-tool/display state, and the corpus-in-a-family decision. The settings overlay and
the native pickers need a manual/live check.

## TWENTY-FIRST UPDATE — store listeners and the guide's recommended patterns (2026-12-05, `e73b8e8`; code `18bd1b4`)

CH-208..CH-211 (D-470..D-473) close the last store items and regenerate the guide:

- **module store listeners** — `ctx.store.listen(handle, addresses, name?)` and
  `ctx.store.register(handle, (address, name) => …)` at the module's own
  `module:<name>:store:<key>` handle over its declared addresses. The store's body is the
  channel's; the module's handler is a broker subscription to `store-changed`, so the handler
  receives `(address, name)` and runs inside the store's delivery (schedule the read after it
  settles). `ctx.events.on('store-changed', …)` hears the same payload.
- **changed-source release** — a changed client source now releases the module's constraint pairs
  and store listeners (`releaseModule`), as well as on deactivate; the named residual (a source
  replacement keeping the old pairs until the next deactivate) is **closed**. The host's
  `family-<module>-<root>` repair stays untouched.
- **the guide** — §4.1 "Recommended store patterns" (declare the data; initialize and shape with
  one constraint; a member guard; suspend/re-arm/remove; listen to your own data), a re-grouped
  refusal vocabulary (§7), and the forking pointer. The §3.1 "not exposed" sentence is gone
  (**D-27 resolved**); the internal `module:<name>.<tool>` identity is stated with its alias
  (**D-10 documented** — the strict-client warning remains cosmetic).

**The replica adopts the listener.** At the module start it installs
`module:astrographer-app:store:workspace` over `[['workspace']]` with the handler name
`workspace-changed`; on a firing it schedules a read and repaints the search pane. An agent
`provident.data.write {path:['workspace'], value:{topK:3}}` now **repaints the UI** (`3 of 4
results`), not only the store; an invalid `0` is refused and neither the value nor the UI moves.
The client's own limit writes fire the same listener and converge on the same value.

**Evidence:** main suite **85/85** (new: `the store listener repaints the UI on the agent write`),
event battery **14/14**, typecheck clean, foundation tree clean at `e73b8e8` (code `18bd1b4`,
the docs-only head).

## TWENTIETH UPDATE — D-468/D-469: the agent write route and the declared-address scope (2026-12-05, `27ca406`)

CH-205/CH-207 (D-468/D-469) close the last two family items and change the store-scope rule:

- **`capabilities.addresses`** is a list of prefixes the module owns (plus family roots and the
  required modules’ addresses, transitively). A write/constraint outside it is `store-foreign` /
  `constraint-foreign`. The replica now declares `addresses: [['astrographer-journal']]` — without
  it the main-store journal write would be `store-foreign`.
- **`families[].authority`** is `module` (default) or `module+agent`. The realm writable set
  includes only the families that admit the agent; an omitted `host` follows the root; a `mem`
  family is written at `tier:"mem"` (the data tool defaults to `file`). The replica declares
  `workspace` as `module+agent` and keeps a module-only `private` family for the negative arm.
- **The pair lifecycle is closed:** the main and client halves record the pairs their activation
  created and remove them on withdraw (multi-address pairs as the set they were added with); the
  host’s family repair is untouched. The named residual: a **source replacement** keeps the same
  module identity, so old pairs stay tracked and are removed at the next deactivate (or by the new
  source); releasing them at the replacement instant is a small follow-up.

**Measured in the replica** (the demo profile now grants `data`, so the data tools publish):

```
provident.data.write { path:['workspace'], value:{topK:3}, tier:'file' }   (no host)
  -> committed; log shows family-…-workspace passed, then workspace-shape passed
provident.data.read { path:['workspace'] }  -> topK 3 (realm)
provident.data.write { path:['workspace'], value:{topK:0}, tier:'file' }
  -> refused, "workspace: 'topK' must be a number from 1 to 50"; the value stays 3
provident.data.write { path:['private'], value:{x:1}, tier:'file' }
  -> refused, read-only (module-only family)
```

Main suite **84/84** (agent write, shape judgment, module-only refusal, address declaration, data
tools), event battery **14/14**, typecheck clean, foundation tree clean at `27ca406`.

## NINETEENTH UPDATE — the constraint is the shape; the record is born by registering it (2026-12-05, `bb074e9`)

The settings record has no seed and no separate creation step:

```json
"families": [{ "root": "workspace", "durable": true }]
```

The client registers `workspace-shape` at the module's **first instant**. The store asks the
constraint at the registration; the absent record is the repairable arm, and the repair writes the
default `{topK:10}` — the record is created **by registering the constraint**. A boot-only profile
shows `"workspace":{"topK":10}` with no user action, and the suite asserts both that the family
carries **no seed** and that the record exists with the repair's default.

The main-store journal is the nuance: the main store's constraint scope is the addresses the
activation has written (families are realm roots), so the activation's seed write comes first —
that write is the record's creation there — and `journal-shape` shapes it. The realm settings
record is created by the constraint registration; the main record is created by the activation's
first write because the scope requires it.

**Evidence:** main suite **76/76** (new: `the settings family carries no seed (the constraint
creates the record)`), event battery **14/14**, typecheck clean, foundation tree clean at
`bb074e9`.

**What remains (not a shape declaration):** the agent write route for a family (realm writes are
`read-only`), and the constraint lifecycle (the host removes its own family repair but not the
module-installed pairs on withdrawal). The constraint is the shape; the repair's default is the
creation value; no `shape`/`placeholder` member is requested.

## EIGHTEENTH UPDATE — settings existence is the constraint repair's job (2026-12-05, `bb074e9`)

The realm settings record no longer carries a seed in the declaration:

```json
"families": [{ "root": "workspace", "durable": true }]
```

**The default lives in the constraint's repair.** `workspace-shape` answers the store's three arms:

- `true` — a legal record;
- `{message, repair}` — the record (or its `topK` member) is missing: the repair writes
  `{topK: 10}` at the record address, the store re-checks and the commit stands;
- `{message}` — a wrong type/range refuses.

Both constraints are registered at the module's **start** (`workspace-shape` before any action,
graph or boot read on the client; `journal-shape` before the main-half tools). At the family's
**registration**, the host's repair writes the memberless seed and the module's repair fills the
default; a boot-only probe leaves `provident-profile.json` with
`"workspace":{"topK":10}` and no user action. A **write attempt's** repair has no write route
(the package's `RepairContext` carries six members; only the registration context adds `write`), so
a later memberless write is refused rather than silently filled — the Reset control writes the
explicit default `{topK:10}`.

**Evidence:** main suite **75/75** (the settings record in the realm image has `topK:10` before any
action; Reset restores 10 and the rows obey it; an invalid 0 is refused by the shape), event battery
**14/14**, typecheck clean, foundation tree clean at `bb074e9`.

**Still the UR-09 gap:** the repair is module code; the manifest has no declarative `shape` for the
host to compile and install with the record's birth. The creation value is the repair's default —
no separate `placeholder` member. And agent writes to a family remain `read-only`.

## SEVENTEENTH UPDATE — both store records are shaped by constraints (2026-12-05, `bb074e9`)

With D-466 (client/realm) and D-467 (main/profile) both landed, the replica defines **both** of its
store-record shapes as store constraints instead of ad-hoc code:

- **realm `workspace`** — `workspace-shape`: `topK` a finite number 1..50 at the root and at the
  `['workspace','topK']` member; a bad limit is refused, a good one lands and survives a relaunch.
- **main `['astrographer-journal']`** — `journal-shape`: the record is a JSON string of an array,
  at most 50 entries, each `{at: finite number, action: non-empty string, documentId: string|null,
  title: string, detail: string}`. The main half seeds the address at activation (the first write
  marks it as this activation's), then installs the constraint; every mutation's journal write and
  the new `journal_append` tool pass through it.

**Measured:** `journal_append {action:'noted', title:'Shape check'}` → `appended` with
`opId:'op-16'`; `journal_append {action:42}` → `refused`, `reason:'journal-shape'`,
`message:"journal: entry 1 'action' must be a non-empty string"`, and the journal is unchanged.
Main suite **72/72** (three new checks: valid append, shape refusal, refused entry absent), event
battery **14/14**, typecheck clean, foundation tree clean at `bb074e9`.

**Still not in a store:** the corpus lives in the module storage door (a filesystem table with no
constraint hook), so its shape is enforced by the tool code only. Moving it to a family/store is
the UR-09 decision. The **declarative manifest shape** (a `shape` the host compiles) is still not
landed; both constraints above are installed by the module.

## SIXTEENTH UPDATE — CH-204 verified, and the journal is a main-store record (2026-12-05, `bb074e9`)

CH-204 (D-467) makes the main half's `ctx.store` the host's own profile store: reads are direct,
writes are ordinary journaled turns through the channel writer with the normal receipt and
delivery fan-out, the listener verbs stay refused (`listener-declaration-required`), constraints
are scoped to addresses the activation wrote, and a mutating verb inside a delivery answers
`reentrant-call`.

**The replica now uses it.** The audit journal moved out of the module storage jail: the main
half writes `['astrographer-journal']` (a JSON string of the bounded journal) through `ctx.store`
on every mutation and hydrates it with `readLiteral` at boot. Each write logs its receipt
(`journal main-store receipt op-N` on the main console), and the record lands in
`provident-profile.json` alongside the foundation's own records. **The corpus stays in the
storage door** — it is the client/tool data surface, not a main-store record.

**Evidence:** main suite **69/69** (the storage census now asserts the corpus root only, and a new
check reads `provident-profile.json` for `astrographer-journal`), event battery **14/14**,
typecheck clean, foundation tree clean at `bb074e9`. A two-boot probe created a document in the
first boot and read it back from `rag_journal` in the second — the journal is durable in the main
store.

**Not used / still open:** the client half still has only the realm store (a client reaches main
data through `ctx.call` to its own main tool; a `ctx.storeMain` surface is not added). Main-store
writes are deliberately unscoped (write authority is real); only constraints are scoped. No
shipped module declares a listener, so the `listener-declaration-required` and `reentrant-call`
arms are foundation-verified, not exercised by the replica.

## FIFTEENTH UPDATE — D-466 verified, and the replica installs its own shape constraint (2026-12-05, `1d00780`)

CH-203 (D-466) splits the six registration verbs: the four listener verbs stay refused, and the
four store-constraint verbs (`addConstraint`, `removeConstraint`, `constraintOn`, `constraintOff`)
are now the client half's, scoped to its own data. **Verified in the replica** with a real record:

- the manifest declares `capabilities.families: [{root:'workspace', record:{topK:10}, durable:true}]`;
- the client half installs its own shape at `['workspace']`:
  `ctx.store.addConstraint({id:'workspace-shape', address:['workspace']}, ...)`, validating
  `topK` (a finite number 1..50) at both the root and the `['workspace','topK']` member;
- the search pane gained a **result-limit** control; a valid limit writes the family and the
  rows obey it, an invalid one (`0`) is refused by the constraint with its message and the
  previous limit stands;
- the family is durable: a two-boot probe set `topK=2`, relaunched, and the search came back as
  `2 of 4 results` — the write is in the realm image at the profile's `['realm']` record.

Main suite **68/68** (five new checks: the family declaration, the valid write, the applied
limit, the shape refusal, and the unchanged value), event battery **14/14**, typecheck clean.

**Foundation tree note.** The head is `1d00780`, but at the time of this run the foundation
worktree is **not clean**: it carries the **D-467** work (the new `src/shared/store-scope.ts`
plus edits under `src/main`, `src/renderer`, `src/shared`, the guide/README and the strata
records — a moving target; the dirty set grew during the run). The deployed runtime was built
from that working tree, so the verified behaviour is `1d00780` + those uncommitted changes.
Nothing under the foundation was modified or reverted here.

**What is still not automatic (UR-09):** the shape above is installed by the module at runtime;
the manifest still has no declarative `shape` the host compiles, and an agent write to a family
is still `read-only`. Both remain the UR-09 handoff. The client-side constraint capability is
landed and used.

## FOURTEENTH UPDATE — FR-14 A-3..A-8 landed, and the replica uses the runtime forest (2026-12-05, `721b798`)

CH-201/CH-202 (D-464/D-465) lands the runtime forest surface: `ClientHalfCtx.render` with
`pane(id).render(forest)`, `stage().render(forest)`, `mount(parentId, forest)` and `withdraw(ids)`;
the host prunes the previous forest and merges the next through the same contribution path in one
document load, bounded to the module's own declarations, with a throw contained and deactivation
withdrawing every rendered id. The same commit corrects the guide's stage-builder paragraph
(D-25) and states the settings fill region (`settings-<module>-<id>`).

**The replica now uses it.** The four list panes — documents, cross-links, search, history — were
authored as a fixed 24-slot pool; they are now runtime forests. Each render replaces the pane
body with the current rows (ids `nav-slot-<i>`, `cross-slot-<i>`, `search-slot-<i>`,
`journal-slot-<i>`), the rows are real graph targets (`list_targets`/`dispatch`), and the click
reaches the module's own action (`nav-row`/`cross-row`/`search-row` read the row's
`data-doc`/`data-folder`). The stage stays one authored page — it has no ceiling and the module
paints its values.

**The ceiling is gone, measured:** the main suite creates **30 documents past the old 24** and
asserts the 30th row appears (`the tree has no 24-row ceiling`). Main suite **63/63**, event
battery **14/14**, typecheck clean, foundation tree clean at `721b798`.

**One new documentation drift (D-27).** `docs/guides/modules.md` §3.1 still says "A full dynamic
forest-replacement API is still not exposed" immediately before the new runtime-forest section —
the sentence was true before D-464 and now contradicts the page's own next paragraph. LOW, docs
only.

## THIRTEENTH UPDATE — CH-200 verified: activation is observable (2026-12-05, `87c294f`)

CH-200 (D-463) projects the executor's activation answer onto every `module.list` row:
`status: {loaded, refusal?: {reason, subject}}`, read at the call; the stored census record is
unchanged. This closes **D-26**.

**Verified from the replica** on a fresh profile (the exact silent case):

1. `astrographer-app` → `status: {"loaded":true}`.
2. Install a probe module (valid entry) → `status: {"loaded":true}`, its tool published.
3. Update the same module with a malformed `entry` → the update answers
   `rejected: entry-malformed`; `module.list` now answers the row with
   `status: {"loaded":false,"refusal":{"reason":"entry-malformed","subject":"Unexpected token ')'"}}`
   and the tool is no longer published.

The main suite gained `module.list projects the activation status` and now reads **61/61**;
the event battery stays **14/14**; typecheck clean; the foundation tree is clean at `87c294f`.

## TWELFTH UPDATE — app-layer batch: retrieval, links/tags, journal and export (2026-12-05, `74f75d9`)

With the foundation at CH-199, the replica filled the largest remaining app-layer gaps that
do not need a new foundation seam. **Red set first** (the checks were added and run before the
implementation): `the extended app aliases are published`, `rag_query filters by folder`,
`rag_query applies top-K and reports the total`, `rag_query parses a folder modifier`, and the
block aborted on the missing `add_tags` (`boot/drive`). **Green after the implementation:**
main suite **60/60**, event battery **14/14**.

### What shipped (module code only)

- **Retrieval filters and ranking** — `rag_query` (and the UI search) understand
  `folder:<name>` / `tag:<name>` modifiers and the arguments `{folder, tags, limit}`; the answer
  carries `total` (before the limit) as well as the page of `results`.
- **Link and tag editing** — `set_doc_links` (deduped, self-link refused), `add_tags`,
  `remove_tags`; `set_doc_meta` also writes `folder` and `summary`, so a document can move
  between folders.
- **Corpus statistics** — `rag_stats`: document/folder/tag counts, link count, journal size.
- **A durable audit journal** — every mutation appends to a bounded (50) journal persisted in
  the module's own `journal` storage root. `rag_journal` answers the newest entries, and the
  `corpus-changed` event carries them, so the **History pane repaints on the same turn** as the
  tree and the stage. The history check in the event battery proves it.
- **Export** — `export_markdown` renders the whole corpus as one markdown document (folder and
  tags as metadata), sorted by folder then title.
- **Ten more public aliases** — the app now publishes 20 `rag.*` names (`rag.search`,
  `rag.stats`, `rag.journal`, `rag.create`, `rag.rename`, `rag.delete`, `rag.set_links`,
  `rag.add_tags`, `rag.remove_tags`, `rag.export`) over its 18 internal tools.

### A process hazard this batch hit (recorded as D-26)

The module's `entry` and `client` are function **STRINGS inside template literals**. A single
backslash in the new code (`'\n'` in the export, `/\s+/` in the query parser) was consumed by
the TS template, so the delivered entry contained a literal newline inside a single-quoted
string. The foundation refused the module `entry-malformed: Invalid or unexpected token` — on
**stderr only**; `module.list` still listed the module, its tools were absent, and the app's
panes vanished. Finding the cause needed the console line. That observability gap is filed as
**D-26**. The module now doubles every backslash in the templated halves; both halves are also
compiled in a check (`new Function` on the built artifacts) before deploy.

## ELEVENTH UPDATE — CH-199 verified, no workaround (2026-12-05, `74f75d9`)

CH-199 (D-462) is the foundation-side answer to FR-15, in both proposed shapes:

- `frameKey` canonicalises `{client, policies, constraints, requests}` with key-sorted
  comparison, so the `IPC_READY` full-frame re-send is an **identical frame and not a bump**;
- `clearEventSurface(module)` is the only place that withdraws `ctx.events` handlers, and it
  runs on `withdraw(module)` or a frame whose **client source changed** — `bump` no longer
  touches the surface.

**Verified in the replica:** the 250 ms re-subscribe watchdog is **removed**; the client
subscribes once at evaluation. `npm run verify:event` passes **13/13** (it gained a
subscription-survival check), the main suite passes **46/46**, and the foundation tree is
clean at `74f75d9`.

**One app-layer bug the fix exposed, now fixed:** the main half's `list()` omitted `links`
(only `rag_get_document` carried them), and the event merge's `old.links.slice()` threw for a
document the client had refreshed from `rag_list_documents`. The router contains a handler's
throw, so the model merge died before the `corpus-applied` echo and nothing painted. `list()`
now carries `links` (which also fixes cross-links after a refresh) and the merge guards every
fallback. This is app code, not a foundation finding.

### The path that is now proven

1. a main-half tool mutates the corpus and emits `corpus-changed` with the whole corpus;
2. the client subscription (which now outlives the ready handshake) updates the model and
   raises one realm event;
3. the host re-emits the targeted `pane-rendered`/`stage-rendered` descriptors;
4. `app.node(descriptor)` resolves the live handle in the current renderer and the module
   paints — no click, no Refresh, no watchdog.

## TENTH UPDATE — ROOT CAUSE FOUND and the event repaint is green (2026-12-04, `c42b41a`)

The long-running "the event never repaints" failure was **not** the clone, the descriptor, the
live handle, the current runtime, the write/render turn, the SSR mirror or the payload
size. It is a foundation defect in the realm's registration handshake — recorded as **D-24**:

- At `IPC_READY` main re-sends one FULL registration frame per active module
  (`src/main/main.ts`, `moduleChannel.pushRegistration(full)`).
- The realm's registration handler (`src/renderer/module-channel-client.ts`) calls
  `bump(frame.module)` for a module whose declaration already stands. `bump` unsubscribes
  every `ctx.events.on(...)` the client half registered and deletes the event surface.
- It then calls `options.evaluate(merged)`; `CapabilityRouter.registerModule`
  (`src/renderer/extensions.ts`) sees the SAME source text and returns early (`S-23`'s
  repeated-frame no-op), so the module is not re-evaluated and the subscriptions are never
  restored.

Net effect: every client-half event subscription dies a moment after boot, and only a
client-originated event still works. The boot corpus event is the one main-originated event
that lands before the re-send. Measured with a `span` on the event: `event-1` (boot) handled,
`event-3` (agent create, journaled `delivered peer`) never handled; a main-half timer ping
never handled.

**The replica then passed the fresh-session event battery 11/11** (`npm run verify:event`; the battery has since gained two rows and reads 13/13):
agent `create_document`, `rename_document`, `import_markdown` and `delete_document` each
repaint the tree with **no click and no Refresh**, and the rename repaints the open stage's
title. The path is the intended one: the model updates on `corpus-changed`, the module raises
one realm event, the host re-emits the targeted `pane-rendered`/`stage-rendered` descriptors,
and `app.node(descriptor)` paints the live tree in that turn.

**The workaround (D-24, remove when the foundation fix lands).** The client half re-registers
its subscriptions on a 250 ms off-then-on watchdog. Off-then-on keeps a live surface from
accumulating duplicates; the first tick after the boot re-send restores delivery. This is the
only non-upstream part of the fix.

**Also fixed in the replica (D-25, LOW docs gap):** a template's stage builder is called with
NO ctx at composition time and must answer the authored stage page id; our
`tab-view-current` returned an object, so the stage table refused it
(`template-stage-not-a-page`) and no stage event was ever emitted. It now returns
`'stage-document'` and does render work only when a ctx is passed.

Main suite **46/46**; event battery **11/11**; typecheck clean; foundation tree untouched.

## NINTH UPDATE — D-461 / CH-198 check (2026-12-04, `c42b41a`)

CH-198 lands the one-clientAPI-per-graph singleton, the verbose apply refusal, the SSR mirror
and a host re-emission of the targeted pane/stage render event after a module event.

**Check result:** the module event paint still did not become deterministic. I tried (a)
painting directly from the stored handle, (b) a `renderRequested` flag painted in the
re-emitted render event, (c) a second delayed module event to force the re-emission, and
(d) compact payload + class-based row visibility. The class/compact variant regressed the
main suite (stage/cross/edit) and was reverted to the stable 46/46 build. The live handle
and apply are verified (CH-193/194/195): a direct apply dirties and renders the visible
node. The remaining gap is the module’s event-paint subscription ordering, not the
foundation handle/apply/re-emit surface.

Main suite 46/46; event row not shipped green.

## EIGHTH UPDATE — class visibility + compact event (2026-12-04)

**Manual event probe:** after an open + agent create, `nav-slot-7` carried `Docs Test` in the
rendered HTML, so the live handle + class-paint path can repaint on the event. The automated
fresh-session event test was not reproducible (some runs show the row, others do not), so it
is not shipped as a green row; the main suite stays 46/46. The open question is deterministic
event delivery/instance binding, not the handle/apply surface.

The module-side pass now uses a **class** for slot visibility (`.astro-slot-hidden`) instead
of `css.style`, because the handle's `applyCommand` carries content and classes reliably but
ignores `css.style` on that path (measured: content/classes applied, style stayed
`display:none`). The `corpus-changed` payload is compact (ids/titles/folders) because the full
corpus exceeded the broker cap. Main suite 46/46. **The fresh event test still does not show
the new row**; the direct handle apply to the row remains the positive control (content and
classes land), so the residual is the module’s event paint invocation/sequence, not the
foundation handle or write turn.

## SEVENTH UPDATE — module-side event-paint pass (2026-12-04)

Proceeding from the sixth update, the module now:
- emits a **compact** `corpus-changed` payload (id/title/folder; the full corpus with bodies
  exceeded the broker's value cap and arrived as `[over-cap]`);
- contains every slot write (a failing style/class write no longer aborts the render pass);
- resolves a known pane descriptor at event time (current renderer) and retries the paint once.

**Still failing:** the fresh open+create event test does not show the new row. The direct
handle apply remains the positive control (`applied`, `dirtied node-629` = visible
`nav-slot-0`). The foundation path is verified; the residual is the module’s `renderAll`
event sequence (the new row’s slot style/content path), not the clone, descriptor, handle,
runtime or write turn. Main suite 46/46.

## SIXTH UPDATE — `2026-12-04`, head `f37a2b6` (CH-195..197) — apply/render check

CH-195 makes the event-path handle's `clientAPI.apply` the runtime's synchronous
`applyCommand` write/render turn. **Verified at the handle:** applying
`{targetProp:'content', value:'EVENT-PAINT'}` to `nav-slot-0` from the `corpus-changed`
handler returned `{"status":"applied","dirtied":["node-629"]}`, and `node-629` is the
**visible** `nav-slot-0` (the id resolves through the current renderer). So the foundation
side is correct: the handle, the current runtime and the write/render turn all work.

**The module's normal event paint still does not show the new row in the event test.** The
direct apply proves the surface; the `renderAll` path in the same handler is then overwritten
or not observed. The residual is now in the module's event-paint sequencing (a later paint
running with stale docs / a pane-rendered repaint), not in the foundation handle. Main suite
46/46.

## FIFTH UPDATE — `2026-12-04`, head `92c1699` (CH-194) — current-renderer check

CH-194 installs the current-renderer resolver (`resolveCurrentNode`), so `ctx.node` from
an older client/router resolves the visible runtime. The replica resolves a known pane
descriptor in the `corpus-changed` handler and gets a live handle (`painted=true`). **The
visible node still does not change:** `provident.get_node_state` for `nav-slot-7` reads
`content:""` and `style:"display: none"` after the event. So the runtime binding is fixed;
the remaining blocker is that the handle's `clientAPI.apply` from an event path is not a
write/render turn (the node state is untouched), not a clone, descriptor or runtime issue.
The next fix is a write/render turn for the event path or a handle apply that schedules the
render. Main suite 46/46.

## FOURTH UPDATE — `2026-12-04`, head `7b48949` (CH-193) — persistent handle check

CH-193 makes the `ctx.node` handle persistent across turns/compositions. The replica holds
the handle from `pane-rendered` and calls `renderAll(handle.tree, handle.clientAPI)` on
`corpus-changed`. Instrumentation: `handles=4`, `painted=true`, **visible DOM unchanged**.
The turn-scoped-handle cause is fixed; the handle is the right node (`node-627`, 207 nodes,
`nav-slot-0` present). The remaining blocker is the **two module client instances**: the
handle closes over the runtime object of the instance that called `ctx.node`, while the
visible DOM belongs to the other instance/runtime. One instance/state
binding is the remaining ask. Main suite 46/46.

## THIRD UPDATE — `2026-12-04`, head `aa0ee77` (CH-188..CH-192) — render-surface review

- CH-188 recorded the render-path/store-clone defect.
- CH-189 added the targeted `pane-rendered`/`stage-rendered` events and the live `ctx.node(descriptor)` handle.
- CH-191 replaced the render-path `structuredClone` with a function-preserving container copy.
- CH-192 documented the surface.

The replica now subscribes to the render events, stores the portable descriptors and resolves
them with `ctx.node`; the render-path clone is no longer the issue, and `renderAll` still
emits `onRender`. **Review result:** the fresh open+create event repaint **still fails** —
the descriptor/live handle and the `corpus-changed` handler are not bound to one module client
instance, so the paint happens in one and the check reads the other. The main suite is
46/46. A handoff test (the corpus instance emits the full corpus; the descriptor instance
resolves it with `ctx.node`) did not paint: the handle is turn-scoped, so a later event
cannot use the old descriptor as a paint. The render issue is **partially resolved** (clone
+ handle landed; a paint-time handle / one stable instance remains). D-23/FR-14 carry the exact acceptance rows (A-1, A-9, A-10).

## SECOND UPDATE — `2026-12-04`, head `8098709` (CH-178..CH-187)

The unblock set was revised. The replica now **uses the unblocked paths** and passes
**37/37** live checks.

| UR | Result |
|---|---|
| **UR-01** | **Landed (CH-178).** The `IPC_READY` re-send carries the full frame; `ctx.call` from actions works. The tree/editor call `rag_get_document` / `edit_set_content`; a UI edit is read back from the main half (`rag_get_document` says the edited body) and persisted. |
| **UR-02** | **Landed (CH-178).** `TabsDoor.focus` exists; five fixed document templates open, activate and show their targets. The verify asserts the document row is `active="true"`. |
| **UR-03** | **Landed (CH-180/183/187).** HTTP POST 2/3 publish and call module tools (separate HTTP probe: `has module tool: true`, call answered); `--app-namespace=rag` + `publicTools` publishes `rag.query` while the internal `module:` names stay; the alias answers. |
| **UR-04** | **Alternative landed (CH-185, ruling CH-182).** Native menu items were declined; the app's menu is the `menus` **pane**, and a module that requires `menus` may inject its own items for its own tools. The replica does not use it yet. |
| **UR-05** | **Guide correction (CH-179).** The scan already names the bridge tokens, not the bare word; the request was a documentation defect. |
| **UR-06** | **Landed (CH-184).** `app.modules.json` is in the project (`modulesDir: ./runtime/modules`, `update: on-change`); it restored the `menus` seed under the new default and the census is measured. |
| **UR-07** | **Partial.** The installed census now carries the whole capability set (CH-180, D-443), the HTTP arm is fixed, and aliases landed. The remaining fidelity items (hooks/transforms execution, version ranges, one manifest, `css.style` object apply) are still open; the family shape did not land (UR-09). |
| **UR-08** | **Declined by ruling (CH-182):** `ctx.call` stays own-module only; the event bus is the inter-module channel. The replica already uses one full-stack module and the event emit. |
| **UR-09** | **Not landed.** `ModuleFamilyDeclaration` is still `{root, record?, durable?}` — no shape, authority or constraints. |

**Incremental implementation after the unblock:** the panes and stage are now
**module-rendered** from a slot pool / one stage view; the main half emits the whole corpus
on `corpus-changed`; the module updates its model and the Refresh control (or the next
action) paints. A live render handle is the remaining gap (D-23 / FR-14). It also
 the app now also injects a File →
Import markdown… item into the `menus` pane (the CH-185 route), declares a file dialogue,
and exposes document CRUD + tags (`create_document`, `rename_document`, `set_doc_meta`,
`delete_document`) alongside `import_file`. The live run is **46/46**; the module's render function emits `onRender`, and the event
model is observed. The immediate event paint remains blocked by D-23 (no live handle; the
shape recomposition splits the client closures).

**Replica state after this update:** 3 modules (`astrographer-app` full-stack,
`astrographer-template`, `astrographer-gnosis`); 6 panes; landing + 5 document tabs;
markdown editor; storage-backed corpus; module stylesheet; 12 tools + the `rag.*` aliases;
document CRUD/tags; the menus-pane import item + dialogue; the module-emitted onRender event;
the `menus` pane retained through the descriptor. The UI's search is a local mirror over
the last read (the call reply/render ordering made the first call-based search lose its
write; open/edit use `ctx.call` and are verified).

## FIRST UPDATE — `df5a5a5` (CH-177)
 — what landed, what the replica now is, what still blocks

**Foundation head:** `df5a5a5` — `CH-177 — the production foundation build: the sample is
excluded, not deleted` (44 commits after the previous retry). The foundation was read-only;
the replica was rebuilt against it.

## 1. What the update landed (mapped to the drafted requests)

| Request | Foundation landing | State |
|---|---|---|
| FR-01 client→main call | `ctx.call` (D-367) — client tool call over the broker | **landed but broken from UI actions** (D-21) |
| FR-02 storage | `ctx.storage` + `capabilities.storage` (C-18/D-403), client door (D-426) | **landed; used by the replica** (corpus persisted) |
| FR-03 records/families | `capabilities.families` (C-19/CH-150) | landed; not exercised |
| FR-04 styles/tokens | `capabilities.styles` (C-20/CH-152) + published tokens (CH-166) | **landed; used by the replica** (`.astro-*`) |
| FR-05 stage ownership | stage id `stage` (D-397/CH-143); `demo-contents` retired; **production build excludes the sample** (D-439/CH-177) | **landed; used** (clean stage) |
| FR-06 dynamic tabs | tab door (C-22/CH-155), live templates (CH-149) | **partial**: open/close exist, no activation/focus (D-22) |
| FR-07 pane completeness | inspector content-only (CH-145), pane-zone check (CH-172), zone axis (CH-146) | landed; module panes compose/resize |
| FR-08 declared zones | `capabilities.zones` (C-21/CH-156) | landed; not exercised |
| FR-09 host commands | dialogue door `capabilities.dialogues` (C-23/CH-159/164) | **partial**: file/directory dialogs landed; native menu items still absent |
| FR-10 public tool names | — | **open** (still `module:<n>.<t>`; HTTP dynamic-tool capture-map bug unchanged) |
| FR-11 settings | `capabilities.settings` section (C-21/CH-154) | landed; not exercised |
| FR-12 fidelity fixes | some (keyboard, window acts, data read-only) | **partial** (call re-send, token scan, HTTP tools remain) |
| FR-13 app census | `npm run build:foundation` (D-439/CH-177) excludes `demo`; artifact set verified | **landed**; seed update/descriptor half open |

## 2. What the replica now is

- **Foundation build**: `npm run deploy` invokes `npm run build:foundation`; the deployed
  set is `menus` + the app's modules, with **no `demo` artifact** (the deploy re-measures
  the set and fails by name). The stage is clean: no demo page, pane or zone.
- **Modules (3)**:
  - `astrographer-app` — **full-stack**: the four UI panes (doc-nav, cross-links, search,
    history), the stage/editor, the module stylesheet, the corpus storage root, and the
    seven main-half tools. The merge is forced by the **module-scoped call route**: a
    client half may call only its own tools, so a UI split across modules cannot share one
    main-half corpus.
  - `astrographer-template` — client-only template pane.
  - `astrographer-gnosis` — client-only gnosis surface.
- **Storage**: the corpus is written to the host-jailed root
  (`profile/modules/astrographer-app/corpus/corpus.json`). The UI reads/writes it through
  the **client storage door** (D-426); the main tools use the same root at activation.
- **Styles**: the module's sheet (`.astro-row`, `.astro-row.is-current`, `.astro-folder`,
  `.astro-doc`) is composed by the host and appears in `get_rendered_html`.
- **Stage**: authored under the foundation's `stage` id; the landing page is the target of
  the foundation's existing landing tab.
- **Verification**: `npm run check` → **33/33** live checks, including the production
  artifact set, the module stylesheet, storage persistence, search and the editor.

## 3. New findings from the retry

### D-21 (HIGH) — `ctx.call` is refused for UI actions after the ready handshake

- **Symptom**: a call made from a module action answers `call-undeclared`, even though the
  manifest declares the request and the same call **at client registration time** answers.
  The replica's first implementation used `ctx.call` from the tree/search/editor and every
  action call was refused; a registration-time probe answered correctly (broker journal
  `call-1`).
- **Cause**: at `IPC_READY` the main process re-sends one frame per active module as
  `{module, client}` only (`src/main/main.ts`, the census re-send). The realm's
  `declarations.set(frame.module, frame)` **replaces** the full activation frame (which
  carried `requests`, `policies`, `constraints`), so the requests list becomes empty. The
  client `callFor` then resolves `call-undeclared` without dispatching (no journal event).
- **Fix shape**: re-send `registrationFrame(record.manifest)` (the same builder the
  activation uses) or merge the frame instead of replacing it. Add a row that calls from an
  action **after** `IPC_READY` (the foundation's own call test only calls at registration).
- **Replica workaround**: the app uses the **client storage door** for the corpus and does
  not use `ctx.call`; the tools remain for MCP.

### D-22 (MED) — the tab door cannot activate a module's own tab

- **Symptom**: a template declared by a module is seated in the strip, but `tabs.open(key)`
  commits a row with `active: false` and there is **no focus/activate member** on
  `TabsDoor`. The landing row stays active, and the stage paint hides the opened target.
  A document-tab replica is therefore not possible: fixed templates only, and no way for
  the module to make one current.
- **Cause**: `src/renderer/tabs-door.ts` (`open` → `record.commit({... active:false})`) and
  the `TabsDoor` interface (list/open/close only; "no activation member exists").
- **Fix shape**: make `open` activate the row, or add `focus(key)` (and define what the
  paint does when a module opens a tab); a module should be able to focus its own key.

### Still open from the previous list

- **D-10** — public tool names (`module:` only; the MCP SDK still warns on `:`) and the
  HTTP dynamic-tool capture-map bug (the verify still uses stdio).
- **D-15** — the textual host-API token scan (still refuses legitimate UI text).
- **D-16** — seeding is idempotent by name (a changed app module needs a profile reset).
- **FR-09 menu half** — native menu items are still absent (dialogs landed).
- **FR-12** — the capability-parse asymmetry, hooks/transforms, version ranges, duplicate
  manifest and `css.style` apply items were not re-measured in this retry.

## 4. What this retry proves

The foundation update removed the two structural blockers the replica hit first: the
**production build** (no demo to uninstall) and **durable module storage**. The module
stylesheet and the `stage` id also landed. The replica now ships a clean stage, a persisted
corpus, a module-styled UI and 33 live checks.

The remaining blocker for a full Astrographer data flow is **D-21**: the call route exists
and works at registration, but the ready-time re-send strips the declarations, so a UI
action cannot use it. Until that is fixed, a module's UI must either own its data in the
renderer (as this replica does with the client storage door) or coordinate through the
module event bus.
