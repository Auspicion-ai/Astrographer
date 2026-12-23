# L3 — `html-editor` (`HED-`): the local attack surface — seven vectors, and the declared GLOBAL GAP

**Layer:** L3 · **Date:** `2026-12-22` · **AMENDED `2026-12-22` (DR-16 + review pass).** `HED-AV-7` is rewritten to the **ruled** shape: the blank door is
**the rendered door alone** (`D3`), the three freed doors are a lawfully-authorized erase and **not** a hole, and the **door token is a new guard-bypass
question** — a token read from a payload would let a caller claim another door. `HED-AV-6`'s row status moves from **`no row names this arm`** to
**`HED-IT-8`** (`D-128`'s html half, `HED-U2`). **Ceiling:** 110 lines ⟨RAISED from 95 at this amendment: one vector's mitigation changed shape *and* gained a
sub-attack (the token), and a vector that was unrowed became a unit with a door row — a table that kept the old line count would be lying about coverage⟩ ·
**Module:** `provident-editor-html` (`1.2.0`; `HED-U1`/`HED-U2` will move it to `1.3.0` — stated, not landed).
**Design:** `docs/L3/html-editor/design.md` (§1 the five refusals + `E-6'`, §2 the census, §4 the honest edges, §6.1/§6.2 the two owed units).
**Catalog:** `docs/L2/html-editor/integration-cases.md` (`HED-IT-1..9`). **Boundary:** `docs/L2/html-editor/interface.md` (`HED-INV-1..6`, §5 the doors **and
their tokens**).

**Markers:** `READ` = read this pass, `file:line`. **`RUN`: none — no attack was executed and no test was authored.** Every vector below is a **static reading**
of the shipped bytes plus the ruling it would violate if it landed. **Layer declaration (RCA-12):** the vectors, the mitigations and the case ids are
**ENVELOPE** (the artifact's halves against fake contexts — precedent `app/scripts/verify-rich-caret.mjs:71-156`); `HED-AV-2`'s and `HED-AV-7`'s **paint**
witnesses are **APP** and are named as such.

## 0. THE GLOBAL REGISTRY DOES NOT EXIST — declared GAP, no id invented

`READ`: this repository publishes **no global attack-surface analysis and no `AV-xx` / `ATK-E2E-xx` registry** (repository-wide searches for `AV-\d` and
`ATK-E2E` find only prose; `docs/L1/` holds unit contracts and the migration programs, no vector table). The design-phase skill asks each local vector to map
to a global id; **complying without inventing one**, this page registers **local** vectors `HED-AV-1…7` and leaves the global column **`UNMAPPED — GAP`**.
The gap is recorded in the roster and in `docs/pending.md` (the coordinator's), and **no `ATK-E2E-xx` id is cited and no battery is named as if it existed.**

## 1. Boundaries, assets, and what an attacker must already have

| # | Boundary | Who crosses it, with what |
|---|---|---|
| `TB-1` | **the model** — `surfaces[id].html` and its derived `text`; it becomes the record's body and html | the six write paths of `interface.md` §5 (`D1`–`D6`) |
| `TB-2` | **the rendered arm** — a `contenteditable` a human types in | the browser, a paste, another script in the page (not modelled: it can do anything) |
| `TB-3` | **the stage's set payload** (`module:provident-stage.editor-set`) and its read payload (`.editor-read`) | `provident-stage`. `D-375` namespaces an emit to its emitter, so the **names** cannot be forged — **but every member is untrusted input**, composed from a document the agent and a corpus file can write |
| `TB-4` | **the MCP tool surface** (`editor_set`, `editor_html_set`, `editor_read`, `editor_html_read`) | the agent: arbitrary `documentId`, `html`, `text`, `caret`, `scroll` |

**Attacker profiles, in the order this arm must resist them:** (A) **a document** — html that arrived from a corpus file, an import or an agent, now inside a
payload; (B) **the stage's payload** — well-formed JSON with hostile *members*; (C) **the agent** — a tool call with hostile arguments; (D) **the operator** —
a human who may paste, and whose mistakes are D-117/D-95's failure class. **What no profile can do here:** name this module's own event as its emitter, so
`D5`/`D6` are out of reach by construction (`HED-N4`), not by a rule — **and, after `HED-U1`, name a door token from a payload**: the token is a call-site
literal (`interface.md` §5, `HED-INV-6`), so profile (C)'s `args` can never claim the rendered door's guard or another door's freedom (`HED-AV-7(c)`).

## 2. The local vectors

| id | Vector | Attacker, precondition | Impact if it lands | Mitigation (the rule, and the row that measures it) | Global |
|---|---|---|---|---|---|
| `HED-AV-1` | **Format laundering** — a payload that converts a document's format: `editor_html_set` over a **markdown** id (the heading becomes `<h1>` for ever), or an html→text write that clears the record's `flag` | C (one tool call), B | the document's own format is overwritten silently; a later read/route shows markup the author never wrote; the markdown arm's rendered answer no longer equals the record | **NOT mitigated here and not claimed to be.** The *marker* is disarmed on the same payload (`HED-AV-2`); the format conversion is **`D-122`**, filed, host-side, **a separate unit with its own red set** (`HED-O4`). The rows: `HED-IT-4` asserts the disarm **and that the answer is `applied`, not refused**; **no row exists for the refusal** | `UNMAPPED — GAP` |
| `HED-AV-2` | **A marker span arriving by paste / tool / record** — `<span class="md-mark" data-mark="#" contenteditable="false"># </span>`, also in its retired `::before`-era shape | A, B, C (`editor_html_set`), D (a paste — DR-6: no paste path in v1) | a marker that **stands** in this arm would be a marker the agent read would show as markup, and — with `NEG-2` — a route to a class/attribute pass-through | **THE DISARM, by the allow-list alone:** tag dropped (`SPAN` ∉ the 17, `:164`), attributes impossible (`:166-171`), run's text kept (`:144-145`). **No refusal and no log** — the arm does not know what a marker is. Rows: `HED-IT-4`, `HED-IT-5` (the census). **Paint witness (`APP`):** `HED-IT-1`'s `L` clause | `UNMAPPED — GAP` |
| `HED-AV-3` | **An `href` that survives where it should not** — `javascript:`, `JaVaScRiPt:`, `java\tscript:`, an entity-encoded scheme (`jav&#97;script:`), a leading space/NUL, `data:text/html`, a `blob:`, or a protocol-relative `//evil` | A, B, C | a live link the operator can click inside a document surface | `LINK_TEST = /^https?:/i` on the **raw** attribute value (`:56`, `:170`); **any** value failing it keeps **no** `href` at all — the element degrades to a **bare, inert `<a>`** (`:172-174`), so `javascript:`, `data:`, `blob:` and `//evil` are all dropped, not kept. **The value is NOT entity-decoded before the test**, so `jav&#97;script:` fails the scheme test and is dropped too. Row: `HED-IT-6(i)`'s family; **no dedicated href row exists in any layer** | `UNMAPPED — GAP` |
| `HED-AV-4` | **Attribute smuggling through the ONE emitted attribute** — a `href` containing `"` to break out, a second `href` (`<a href="https://x" href="javascript:…">`), or a spoofed `rel` | A, B, C | an injected attribute on an allowed element (the `on*` class the sanitizer exists to prevent) | the value is escaped (`escapeAttribute`: `&`, `"`, `<`, `>` → entities, `:72-74`) **before** it is placed (`:173`); the loop keeps the **last value that PASSES** the test (`:170`), so a later failing `href` cannot displace an earlier passing one and **no failing value is ever stored**; only **one** `href` + one **fixed literal** `rel` are ever emitted; every other attribute of every element is dropped (`:166-171`). Row: `HED-C4`'s census + `HED-IT-5`; **no dedicated row exists** | `UNMAPPED — GAP` |
| `HED-AV-5` | **Silent content loss as an integrity denial** — an unknown **block** element fuses two blocks' text (`h4`–`h6`, `table`, `td`, `figure`, `dl`, `section`), and `<hr>` is deleted outright | A, B (a document that carries them) | the record's **body** silently loses a boundary or a rule; a heading level disappears; nothing is refused and nothing is logged | **NOT mitigated — filed:** `D-120` (`app/DEFECTS.md:8-10`) and `D-121` (`:12-14`), out of v1 scope, owner = this module's next host unit. The **root cause is located** at `HED-N3`: `textFromHtml` only sees sanitized html, so the block break must come from the sanitizer's drop rule. Rows: **NO ROW EXISTS** (measured in `design.md` §5a) | `UNMAPPED — GAP` |
| `HED-AV-6` | **Map-key poisoning** — `documentId: '__proto__'` / `constructor` / `toString` read an **inherited** value, and a write sets the map's prototype | C (one tool call — `editor_html_set`, the **highest-reach door in this module**) | `surfaceOf` answers a record that is not a record (`undefined` members), and **every later unknown id inherits it** — a cross-document leak in an agent-facing surface | **NOT mitigated today — filed and NOW ASSIGNED to this component:** `D-128` (`:36-45`); this arm's two sites are `:319` and `:389`. The fix is one line per half (`Object.create(null)`), it is **this arm's own bytes**, and it is **`HED-U2`** (design §6.2). **Row: `HED-IT-8`** — three door-observable clauses (`__proto__` does not answer as a document; a later unset id still answers the empty record; `constructor`/`toString` are not documents). The markdown halves keep `MDL-UT-27`/`MDL-IT-15` (whose map-identity clause `F-13` found door-unreachable — this row is a door row for that reason) | `UNMAPPED — GAP` |
| `HED-AV-7` | **The blank door, and the door that claims to be another door** — (a) a blank adopted over a live model (D-95's class); (b) a refusal that leaves a blank surface standing (D-117's class); (c) **after `HED-U1`**: a caller whose payload names a **door token**, so a blank handed to the guarded rendered door is answered as if it came from a freed door | D (an undo that empties the host), B, C (a tool call), **and — for (c) — any caller that can shape a payload member** | (a) the shell saves an empty body over the open record (the measured 243→0 class); (c) the **sole guarded door stops guarding**, which is a silent reversal of DR-16 in the one direction that loses data | **(a) and (b) are mitigated on the rendered door ALONE after `HED-U1`** — `blank-over-content` in `applyTo`, text-compared (`:306`), gated on `door === 'rendered-dom'`; the client repaints the standing model and logs (`:557-566`); rows `HED-IT-7` (three doors apply) + `HED-IT-9` (the one door refuses, incl. markup-non-empty/text-empty). **The three freed doors are NOT a hole** — DR-16 rules the same act gets the same answer as component 1, and an operator's erase and an agent's `editor_set({html:''})` are somebody's act (DR-15's reason). **(c) is structurally prevented by the design, and that is the claim a row must keep true:** the token is a **call-site literal**, never read from `payload` (`interface.md` §5); on `D1` the payload *is* the agent's `args`, so a payload-borne token would be a one-member bypass. **`D5`/`D6` still bypass `applyTo`** (`HED-N4`) — latent, unreachable through the emitter namespace, no row | `UNMAPPED — GAP` |

**What this arm's vectors are NOT:** the marker's own surface (component 1's `MDL-AV-1..9`), the stage's authored nodes (`STG-AV-01..07`), the paste **flavour**
(DR-6, an accepted exception), and the shell's record writer (`D-122`b). Those are recorded, not mitigated here.

## 3. The control (happy path) assertion — a vector table without one is unfalsifiable

The control for every vector above is that **an honest document survives**: `editor_html_set({documentId:'d', html:'<h2>t</h2><p>a <strong>b</strong> <a
href="https://example.com/x">l</a></p>'})` answers `applied` and `editor_read` returns that html **with** the `h2`, the `strong`, the `a` with its `href`,
the literal `rel="noreferrer noopener"`, the derived text and `sanitized:true` — measured shape: `app/scripts/verify.mjs:3836-3841`'s W2 row (which already
carries the `<script>` drop **in the same payload**). **Any mitigation that reds this control has bought safety with the feature**: an allow-list that
dropped `A`/`H2`/`STRONG`, or an attribute rule that emitted no `href`, would be "safer" and would have destroyed the editor. `HED-IT-4`'s first clause is the
same control at the marker's edge (`H1` must survive while the `span` must not).

## 4. Malformed / invalid inputs, and the error-log verification

Every invalid input of `interface.md` §7 has an asserted **refusal** and an asserted **absence of mutation** (`HED-IT-6`'s rows), and the sanitizer itself
is **total**: a non-string `html`/`text` is coerced (`String(html === null || undefined ? '' : html)`, `:138`), never thrown; an unterminated tag, an
unterminated attribute quote and an unterminated comment each consume the remainder and end the loop instead of throwing (`:81-88`, `:119-123`).
**A blank is no longer in that list on three doors** (`DR-16`): `html:''` on `D1`/`D2`/`D4` is a **lawful erase** and answers `applied`, so a row that
still expects a refusal there is reding the ruling — while `D3`'s blank DOM read keeps the named refusal and mutates nothing (`HED-IT-9`).

**The log contract, stated because it is the security assertion and not a formatting one:** this arm emits **exactly one** write-path log line —
`blank-over-content` (`:563`), shape `document <id> refused an empty set over <N> characters of model html; the model is painted back` — carrying an **id and
a length**, and **never** a document body, an attribute value, an `href`, a marker's characters or a selection. **A refusal that logged the document it refused
to write would be a disclosure defect.** After `HED-U1` that line is reachable from **`D3` alone** (the only door that can still answer the reason); the
**tool door (`D1`) is a main-half door and logs nothing at all** — a row that asserts a line on it is asserting a rule that does not exist (`F-10`).
`document-required`, `html-required`, `value-required`, `no-document`, `surface-unavailable` and `editor-mismatch` are **answered and not logged**, which is
the state this page records rather than "fixes".

## 5. Accepted exceptions — recorded with their recheck triggers, never as passes

| Surface | Why it is not exercisable | Recheck trigger |
|---|---|---|
| the **true `text/html` paste** — `HED-AV-2`'s most direct route | DR-6: v1 authors no paste handler; CDP has no paste; `execCommand('paste')` is untrusted and needs a clipboard grant; the repo's "paste path" is a selection replace carrying no flavour (SPEC §10.6) | a granted `clipboardReadWrite` + `navigator.clipboard.write` of a `text/html` item + a real `Ctrl+V` is proven to deliver a `paste` event in this Electron build |
| the **record-side html** (`corpus_set_content` stores `html` with no sanitizer) | it is not this module's surface at all: the write happens in `provident-astrographer-corpus`, so `sanitized:true` is a property of the **paint**, never of the **record** (`D-122`b) | a ruling that the record's `html` is a sanitized member (then the corpus module owns the call) **or** an explicit statement that the record stores raw html and every reader must sanitize |

Both are the SPEC's §10.6 / `D-122` records; this page repeats them because a vector table that omitted them would read as coverage of the two classes they
name.

## 6. What this surface does not reach

- **It cannot authenticate its callers.** `TB-3`/`TB-4` are authorised by the host: an `editor_set` from the agent is a lawful write. This module's job is
  *shape*, not *authority*.
- **It cannot bound the browser's own editing.** A paste, a devtools mutation or an extension can produce any DOM. The contract's answer is that the **DOM is
  never the truth**: the model is the sanitizer's output, and the next paint replaces the node (`paintRendered`'s drift rule, `:485-494`).
- **It cannot see the document's format.** The `flag` is the stage's and the shell's (`D-122`), which is exactly why `HED-AV-1` is filed rather than
  mitigated — and why `HED-O4` marks the oracle's home as an **unassigned architectural decision** rather than guessing it here.
- **It has no node test to run** (`HED-N6`): every "row" this page names is a row a future unit must author, and **none of them is green**.

**Verdict:** seven local vectors, each with a mitigation **or** an explicit filing **and now an owner** (`HED-AV-6` → `HED-U2`/`HED-IT-8`; `HED-AV-7` → `D3`
alone plus the token's structural rule), each with the row that measures it or an explicit **`NO ROW EXISTS`**; the global mapping declared **`UNMAPPED — GAP`**
with no id invented; one control that keeps the table falsifiable; one log contract that is a redaction rule **and a door-scoping rule** (the tool door is
silent); two accepted exceptions with their triggers; and one honest reach limit — the format oracle. **No attack was executed, no test was authored, and
nothing was run.**
