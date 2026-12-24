# L3 — `markdown-editor`: the local attack surface, mapped (no global registry exists)

**Layer:** L3 · **Date:** `2026-12-22` · **Ceiling:** 115 lines ⟨raised from 110 (`2026-12-22` review pass): `MDL-AV-4` gains the
withdrawn-identity clause and the unverified-undo residual, and the mitigation column cites the residue pre-step's row⟩ (9 local vectors + the registry gap + the two accepted exceptions) · **Module:** `provident-editor-markdown`.
**Authority:** `docs/L3/markdown-editor/design.md` §3–§7 (the order, the retag's proof, the ceiling, the log contract) and
`docs/L2/markdown-editor/interface.md` (`MDL-INV-1…7`, `MDL-BOUND-1…4`). Source list: `app/SPEC-markdown-live-syntax.md` §5's five
threats, extended with the five this design pass found.
⟨**AMENDED `2026-12-22` (review pass)** for **SPEC §11.11**: `MDL-AV-4`'s mitigation is a **save → restore**, not node identity
(§11.11(a)), and the undo stack across a surgical swap is **UNVERIFIED** (`MDL-N21`); `MDL-AV-1`'s residue arm is swept by the paint
**pre-step** (§11.11(a)/(b) review `MDL-AV-R4`); the trigger is **tag divergence** (§11.11(c)).⟩
⟨**AMENDED `2026-12-22`** for **§11.8 `DR-15`** (the blank guard is the **rendered-DOM door's** alone, and the un-erasable rendered
arm is a **named limitation** rather than a mitigation) and **§11.9** (local ids are `UNMAPPED — GAP`, the ceiling is in code units,
the two corpus exclusions are accepted).⟩**
**Markers:** `READ` = read in this pass, `file:line`. `RUN`: **none** — **no attack was executed**; every vector below is a **static
reading** of the code plus the ruling it violates if it lands. A row that is not written yet is named as a row, never as a pass.
**Layer declaration (RCA-12):** the vectors, the mitigations, and the case ids are **envelope** (pure/shim/stub). **`MDL-AV-3` and
`MDL-AV-4`'s caret clauses are assembled-app only** — their rows are `MDL-IT-9` and `MDL-IT-4/6(L)`.

## 1. Trust boundaries and assets

| # | Boundary | Who can cross it, with what |
|---|---|---|
| `TB-1` | **the model** (`surfaces[id].text`) is the one asset: it becomes the document body the shell saves | every write door — the two actions, the tool, the stage's set, the mirror (`design.md` §3.1) |
| `TB-2` | **the DOM** the module paints into a `contenteditable` a human is typing in | the browser's own editing, a paste, another script in the page (`TB-4`) |
| `TB-3` | **the stage's set payload** — the only cross-module route in (`module:provident-stage.editor-set`, `:723`) | `provident-stage`. D-375 namespaces an **emit** to the emitter, so no other module can forge this name — **but the payload's members are untrusted input** (they are composed from a document, which the agent and a corpus file can write) |
| `TB-4` | **the page's own script context** — any code running in the page can reach the surface node | the operator's devtools; a compromised dependency; **not modelled as a threat here** (it can do anything); the module's job is only to not *widen* what a document can do |
| `TB-5` | **the MCP tool surface** (`editor_set`, `editor_md_set`) | the agent: arbitrary `documentId`, `text`, `html`, `caret`, `scroll` |

**Attacker profiles, in the order this component must resist them:** (A) **a document** — text that arrived from a corpus file, an
import, or an agent, and is now inside the model or the DOM; (B) **the stage's payload** — well-formed JSON with hostile *members*;
(C) **the agent** — a tool call with hostile *arguments*; (D) **the operator** — a human who may select, delete and paste, and whose
mistakes are the failure mode D-117 shipped.

## 2. The global registry does not exist — the gap, stated so nothing is invented

`grep -rn 'AV-[0-9]'` over the repository = **0 hits**; `grep -rn 'ATK-E2E'` = **0 hits**. There is **no** `docs/L1` attack-surface
analysis with a global `AV-xx` / `ATK-E2E-xx` registry for this project at this head. **This component therefore invents no global id**
(`MDL-N11`): the table's last column reads `GAP`, the local vocabulary is `MDL-AV-1…9`, and a coordinator must either publish the
registry or accept these as the component's surface vocabulary. `MDL-AV-n` is deliberately shaped like the global id so a later
mapping is mechanical. **`§11.9` (coordinator) records the same measurement and pins the marking: every component's vectors are LOCAL
ids marked `UNMAPPED — GAP`, and no id was invented** — which is what this table's last column already says.

## 3. The local vectors

| id | Vector | Attacker, precondition | Impact if it lands | Mitigation (canonical refusal / invariant) | Cases |
|---|---|---|---|---|---|
| `MDL-AV-1` | **Marker claim**: a `.md-mark` span (pasted, stale, or authored by an older paint with `data-mark`) whose text or attribute asserts a run the operator did not type | A (a paste — DR-6: no paste path in v1, so only the *residue* arm is reachable today); B | a heading in the model that no keystroke produced | **the text is the writer** (`MDL-INV-1`): an attribute grants nothing, the level follows the run's characters, and the assertion is **equivalence with typing**. The **residue** arm is swept by `paintRendered`'s **pre-step** (not by a retag, which never fires in that scenario — `MDL-AV-R4`, `UT-31`) | `UT-5`,`UT-6`,`IT-14`,`UT-31` |
| `MDL-AV-2` | **Markup injection through the rendered arm**: a run, a block text, or a span's content carrying `<script>`; or the retag emitting an element from text | A, B | XSS in the realm; the model carrying a live tag | `markerSpanOf` **escapes** the run; `markerSpanFromDom` sets `textContent` (never `innerHTML`); the serializer's answer is **text only** (`MDL-INV-6`); the retag never assigns `innerHTML` (`MDL-INV-5`) | `UT-1`,`UT-29`(rec.),`IT-1`,`IT-14` |
| `MDL-AV-3` | **The blank read** (D-95's class, live today as D-117): an empty **DOM read** overwrites a live model; or a refusal that paints nothing leaves a blank surface over a live model. **The vector is the ARTEFACT, not the erase**: deliberately emptying from the source arm or via `editor_set` is somebody's act and is **not** this vector (DR-15) | D (an undo firing after a paint), B | **silent data loss** — the shell saves an empty body | `blank-over-content` on the **rendered-DOM door only** (§11.8), marker-blind (`MDL-INV-2`), with the **repaint** (`MDL-IT-9`). **The residual is a NAMED LIMITATION, not a mitigation:** the rendered arm cannot be emptied at all — §11.8's last clause, `docs/pending.md`'s DR-15 entry | `UT-10`,`UT-13`,`IT-8`,`IT-9` |
| `MDL-AV-4` | **Caret / selection theft**: a retag on a non-collapsed selection, one anchored on the block element, **or one whose caret sits inside the run** (§11.11(a)) detaches the operator's place | D (a normal selection) | the operator loses the selection mid-edit; a keystroke lands elsewhere | `retagSafeFor` **declines** and `caretAnchorOf` returns `null` for a position that cannot be written down; the surviving caret is **saved and restored by offset** (`MDL-INV-5`, §11.11(a)) — **node identity is NOT a mitigation** (it was claimed once and withdrawn: the swap's remove steps clamp live ranges); the fallback is the pre-existing rewrite with the offset re-place. **Residuals named, never claimed:** a selection *range* is not restored (`§4.4`), and the **undo stack across a surgical swap is UNVERIFIED** (`MDL-N21`) | `UT-18`,`IT-4`,`IT-6(L)` |
| `MDL-AV-5` | **Retag clobber**: a retag that is only "visually right" is rewritten by the next delivery (`paintRendered:859`, `reconcileSurface:649`), taking the caret (`STG-8`) | — (an implementation mistake, not an attacker) | the caret jumps on every delivery; typing is unusable | **prove-then-replay** on a byte clone, a failed proof **must not mutate the live node** (`MDL-INV-3`, `UT-17`'s sharpest clause), and the plan is **truncated to the first candidate** so the bound is real (`MDL-BOUND-2`, `MDL-AV-R8`) | `UT-16`,`UT-17`,`IT-6`,`IT-12` |
| `MDL-AV-6` | **Unbounded transform**: a pathological document (or a document over the ceiling) makes a paint unbounded | A, B | a hung surface — DR-7's "never a hang" | the ceiling `LIVE_MAX_DOCUMENT_UNITS` + `live:'disabled'` (retag only); `MDL-BOUND-1` (≤1 span/block) and `MDL-BOUND-2` (≤1 block/paint, no recursion, first candidate only); the hoists land first | `UT-14`,`IT-10`,`UT-22` |
| `MDL-AV-7` | **Door divergence**: a write path that bypasses the shared order — the mirror assigns the record directly (`:934-945`), so no refusal, no coercion and no `dirty` rule applies to it | B | a payload adopted with no rule applied — the class D-95 measured (its *blank* arm is now lawfully permissive, §11.8) | the mirror is **routed through `applyTo`** with `door:'mirror'`; **one order, one `dirty` rule** — explicitly **not** to inherit the blank guard, which DR-15 confines to the surface door | `UT-28`(rec.),`IT-8(e)`,`IT-13` |
| `MDL-AV-8` | **Answer forgery / silent refusal**: an unnamed `unchanged` standing in for a refusal (D-117's own shape), or a refusal whose state changed | — (a design fault) | the operator and the agent both read success where the write failed | the **named** words (`interface.md` P3) + the **non-mutation** half of every row + the log grammar's `refusal=` token | `UT-11`,`UT-12`,`UT-13`,`UT-25`,`IT-11` |
| `MDL-AV-9` | **Map-key poisoning**: the surface map is a plain object (`var surfaces = {}`, `:661`/`:729`) and `surfaces[id] = held` (`:118`) — a `documentId` of `__proto__`/`constructor`/`toString`/`text` reaches an **inherited** value, so `surfaceOf` (`:88-92`) answers a record that is not a record and the half's prototype is set from a payload | B, C (`editor_set({documentId:'__proto__'})`) | garbage answers (`undefined` members, a coerced `dirty`), and a prototype set from a caller's object — the same class `B1-ADV-05(a)` measured in `record-engine` | **`Object.create(null)` for both halves' `surfaces`**, so every id is an ordinary own key: **one line, no new refusal word, no vocabulary** (`MDL-N16`) | `UT-27`,`IT-15` |

**What this component's vectors are NOT:** the html arm's allow-list (`HED-4`'s negative decision: it must **not** grow `SPAN`/
`md-mark`), the shell's save path, the paste flavour (DR-6, an accepted exception), and the IME hazard (§11.3, an accepted hazard with
a trigger). Those are recorded, not mitigated here.

## 4. The control (happy path) assertion — a vector table without one is unfalsifiable

The control for every vector above is `MDL-IT-4`'s first clause: **an honest operator types `# ` and gets an `<h1>` whose run is
faded, whose model carries no markup, and whose caret stayed where it was put.** Any mitigation that reds that clause has bought
safety with the feature, which is not a trade this surface may make. `MDL-UT-8` is the same control at string grain.

## 5. Malformed / negative inputs, and the error-log verification

Every invalid input of `design.md` §3.1/§3.3 has an asserted **refusal** and an asserted **absence of mutation** (`interface.md`
P3's table, `MDL-IT-11`'s eight rows). The **log** assertion is part of each: one line, grammar
`<event> refusal=<word> documentId=<id> [measured|ceiling|block|reason]=…`, matched **as a shape** (a regex over the captured lines),
and — the clause that makes it a security assertion rather than a formatting one — **no document text, no run content, no `href`, no
selection characters** (`UT-25`). ⟨`2026-12-22` review pass, `MDL-AV-R7`⟩ **The count and the shape are the positive half and are
asserted FIRST** — *exactly one* line per refusal arm, matching the grammar — because absence alone is satisfied by a refusal that logs
nothing at all, and a silent refusal is `MDL-AV-8`'s own vector. A refusal that logs the document it refused to write is a disclosure
defect, not a debug aid.

## 6. Accepted exceptions (never a pass — with their recheck triggers)

| Surface | Why unreachable from a page session | Recheck trigger |
|---|---|---|
| **the un-erasable rendered arm** — an operator cannot empty a document from the WYSIWYG arm, because the last keystroke reads *blank over content* and the same guard refuses it (**DR-15's named limitation**, §11.8) | **not** an instrument gap: the behaviour is real and is **the ruling's** consequence, carried in `docs/pending.md`'s DR-15 entry | the discriminator §11.8 names lands (a payload member, or the host's `beforeinput` distinguishing a DOM read from an operator's erase), at which point the guard is re-scoped and this row is re-pointed at a real erase row |
| the **true `text/html` paste** (`MDL-AV-1`'s most direct route) | CDP has no paste; `execCommand('paste')` is untrusted and needs a clipboard grant; the repo's "paste path" is a selection replace carrying no flavour (SPEC §10.6) | `Browser.grantPermissions('clipboardReadWrite')` + `navigator.clipboard.write` of a `text/html` item + a real `Ctrl+V` proven to deliver a `paste` event in this Electron build |
| the **real OS IME** composition gate (the mid-composition transform, `MDL-AV-2`'s cousin) | no input method is drivable from a page session; `Input.imeSetComposition` has **never** been invoked in this repo (§10.6) | a host-side input-method driver lands, **or** `imeSetComposition` is probed and `compositionstart`/`compositionend` are observed |

**The IME hazard was v1's**: §11.3 ruled the gate out; ⟨**UNBLOCKED `2026-12-24`** the gate SHIPS (the two authored defs plus the paint-path guard) and `R2` drives it with a synthetic pair — **the real-OS-IME limb remains an accepted hazard with its trigger and is never a pass**.⟩ `input` fires during a composition, and a transform may run mid-composition. It
is recorded as a hazard **with a trigger** (`docs/pending.md`, `LIVE-SYNTAX-COMPOSITION-GATE-BLOCKED-ON-FR-29`) and must never be
written as a pass. Both exceptions belong to `BAT-`'s rows; this document only names them.

## 7. What this surface does not reach

- **It cannot authenticate its callers.** `TB-3`/`TB-5` are authorised by the host: an `editor_set` from the agent is a lawful write.
  The module's job is *shape*, not *authority* — every member is judged (`design.md` §3.1) and no member can name a document other
  than the one it states.
- **It cannot bound the browser's own editing.** A paste, a devtools mutation, or an extension can produce any DOM; the contract's
  answer is that **the DOM is never the truth** (`MDL-INV-4`) — it is a view that the next paint replaces from the model.
- **It could not see the event** (DR-8, `FR-29`) ⟨**UNBLOCKED `2026-12-24`**: **it can now** (`domEventView`, appended last), so the surface HAS key-dependent behaviour and a composition gate to attack — `R2` rows the gate, `A5` rows the containment, and the residual attacks (a forged synthetic pair, a `preventDefault` on a hostile view) are the harness's own doors, not reachable from a page session.⟩
