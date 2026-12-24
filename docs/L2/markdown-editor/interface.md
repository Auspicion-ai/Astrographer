# L2 — `markdown-editor`: the surface contract the stage, the sibling editor and the batteries read

**Layer:** L2 · **Date:** `2026-12-22` · **Ceiling:** **250** lines ⟨raised from 245 (`2026-12-23`, Unit 0's item-10d documentation review): P3 and P6 now state the **shipped** predicate, before-arm, repaint call and log key set, with the as-authored premise kept visible (`RCA-8(c)`) — the file reads **249** lines after the pass, so the ceiling follows the amendment rather than the amendment being trimmed to fit⟩ ⟨raised from 215 (`2026-12-22` review pass): §11.11 rewrites `MDL-INV-5` as save → surgery → restore, moves `live-disabled` out of P3's closed set, and adds `MDL-N21`; the amendment is not optional prose, so the ceiling follows it⟩ ⟨raised from the `record-engine` 120-line precedent: this component carries §11.1–§11.11 plus `P1`–`P7`, and a contract a downstream wave reads cannot be truncated to fit a figure borrowed from a smaller unit⟩ (amended `2026-12-22` for `DR-15`/§11.8 and the stage's `DR-14`/§11.7; **AMENDED `2026-12-22` (review pass)** for **SPEC §11.11** — (a) the retag's caret is a **save → surgery → restore**, not moved-node identity, (b) interior space folding is a **fourth** named normalisation class, (c) the trigger condition is **tag divergence**) · **Module:** `provident-editor-markdown`
(`app/modules/provident-editor-markdown/index.ts`, version `1.1.1` ⟨**`1.2.1` SHIPPED `2026-12-24`** (the marker rule's **bare-text limb** + **mutate-first/cancel-second**, review `HB-1`: a
Backspace on the new-document path is no longer swallowed, and a press the rule cannot use returns `nothing-to-delete` BEFORE cancelling so the
browser's default stands — one NEW ignored reason, no `status`, no tool, no event, no payload member). **`1.2.0` SHIPPED `2026-12-24`** (the two
DR-8 rule actions `editor-md-marker-backspace` / `editor-md-composition`, additive: the `input` def, its gate and every refusal word unchanged;
the as-filed version is kept)⟩, `panes: []`, `tools: ['editor_set','editor_read']`, one sheet
`provident-editor-markdown-sheet`). **Authority:** `app/SPEC-markdown-live-syntax.md` §9 + §11 (the rulings) under
`docs/L1/component-roster-markdown-live-syntax.md` (the boundary and the `MDL-` index). **This document cites the rulings; it never
re-derives them and never reopens one.**
**Markers:** `READ` = read in this pass, `file:line` named. `RECORDED` = measured elsewhere, quoted with its measurer.
**`RUN`: none.** The design phase runs nothing; no gate, no battery, no live leg, and no line of production code was written.
**Layer declaration (RCA-12):** the renderer, the serializer, the marker span, the retag *decision* and the ceiling are
**envelope/pure** (node + the layout-less DOM shim, or a pure string function). **Every caret claim, every fade claim, and every
painted-block claim are assembled-app only** and are named so in §5. Nothing in this document is app-green.

## 1. What the component is, and what a caller gets

The module is a **view**: it owns no data, and it is the markdown document's renderer, serializer and inline (WYSIWYG) surface. It
paints `renderMarkdown(text)` into the stage's authored `contenteditable` and serializes the edited DOM back to markdown
(`README` of the module: `index.ts:1-45`, `SURFACE_HELPERS` `:51-656`). The live-syntax unit gives that surface **three new
behaviours and one new wire member**, and it changes nothing about the module's capability block.

| Half | File site | What it is |
|---|---|---|
| `entry` (main) | `:659-714` | the two tools (`editor_set`/`editor_read`), the adoption listener, `announce` |
| `client` (realm) | `:718-980` | the two actions, the three authored-id nodes, both arms' paint, the chords, the mirror |
| the sheet | `:1004-1026` | `.md-doc`'s typography — presentation only, and (DR-9) **the marker's faded rule** |

## 2. What this component PROVIDES

### P1 — the marker's shape, and its selector *(DR-1, DR-9; rosters `MDL-T5`)*

- A recognised block prefix is emitted as a span whose **text is the run itself**:
  `<span class="md-mark"># </span>` — i.e. `<span class="md-mark">` + the `#`…`######` characters **and the separating
  spaces** (literal spaces, not `&nbsp;`) + `</span>`, written by the ONE author `markerSpanOf(run)`.
- **No other attribute.** `data-mark`, `contenteditable="false"`, `aria-hidden`, `user-select` — **none of them.** The retired
  `::before` form's `data-mark` is gone with the pseudo-element (SPEC §9 DR-1 supersedes §8's revised DR-1): the run's characters
  *are* the fact, so an attribute would be a second authority for it. Consequences: SPEC §5 threat-3 ("a `data-mark` whose value
  disagrees with the element") is **structurally gone**, and SPEC §6's `marker-mismatch` seam is **stale** (`MDL-N1`).
- The run is **real, editable, selectable text** inside the edit stream: it is not `contenteditable="false"`, it can be selected
  and deleted, and deleting it is what reverts the block (DR-1, §11.3).
- **The published handle, in the scoped form the batteries select by (`docs/L1/component-roster-markdown-live-syntax.md`,
  "Cross-component facts"): `[id="editor-md-surface"] .md-mark`.** The bare class `.md-mark` is the same handle only inside that node;
  the n-th block is `[id="editor-md-surface"] > *` and its run is `:scope > .md-mark`. **The selector is presentation/identity only**:
  it is read by **the sheet, the residue sweep (the paint pre-step and the retag's own step 1), and the batteries**, and by **nothing that decides content** — the block's
  leading *text* is the authority (P2).
- The span is **transparent to the serializer**: `serializeHtml` has no `.md-mark` arm at all. Its text joins the block's text like
  any other text, which is exactly what makes `serialize(render(md)) === md` hold (DR-5, §11.2) and what keeps markers out of the
  model (DR-5's asserted rule) — the model is text, so it cannot carry a span (`MDL-INV-6`).

### P2 — the retag contract *(DR-2 as amended §11.1, DR-3, DR-4, DR-8's veto clause)*

One surgical **block retag**: build the new element, **move the existing child nodes into it**, `replaceChild` in place. It is
evaluated on the **paint path** (`apply` → `paintWithRetry` → `paintAll` → `paintRendered`), which is the one site every door passes
(`editor-md-set`, `editor-md-source-set`, `editor_set`, the mirror, the stage's `editor-set` delivery) — SPEC §11.1.1, and §10.3's
proof that `editor-md-set` reaches only one of the five.

| Clause | The contract |
|---|---|
| **trigger** | **tag divergence** — a **direct child of the surface** whose canonical tag differs from its DOM tag, **only where one side is `h1`…`h6`** (DR-4: headings only). ⟨**AMENDED `2026-12-22` (review pass), §11.11(c) `MDL-AV-R9`**: §9's *keystroke* condition ("the first non-space character after a line-leading marker run") is **SUPERSEDED**, not merely relocated — at the paint path four of the five doors are not keystrokes at all (§10.3). The marker-run test **survives as the *wanted-tag* predicate**: `HEADING_LINE` (§11.2) decides whether the line is a heading at all, and its answer is the block's wanted element.⟩ A plain `<div>`→`<p>` or any other divergence is **not** the retag's business and stays `reconcileSurface`'s |
| **the model decides** | the wanted tag is read off `renderMarkdown(model)`'s own top-level block list. The retag **adds no second parser and no second canonical form** (`MDL-INV-4`) |
| **byte-equality (hard)** | after the surgery, `node.innerHTML` must **equal** `renderMarkdown(model)` byte for byte — `paintRendered:859` compares them and `reconcileSurface:649` rewrites on any difference, which would take the caret with it (`STG-8`) |
| **the caret (save → surgery → restore)** | the caret is **saved** as a block index + a **marker-blind** offset, then **restored** by offset after the surgery (`MDL-INV-5`, §11.11(a)). Node identity carries **nothing**: the swap's remove steps clamp every live range. A caret it cannot express (inside the run, element-anchored, non-collapsed) makes it **decline** |
| **fallback (total)** | if it cannot reach byte-equality it reports `{exact: false}` and the caller runs the **pre-existing** `reconcileSurface` path unchanged. The retag is never *sufficient* for correctness — only *saving* |
| **ancestry veto** | a candidate whose own tag **or** whose wanted tag is in `{PRE, LI, BLOCKQUOTE, UL, OL}` is skipped (§11.1.2, DR-4). Defence in depth: the candidate set is direct children only, so a line **inside** a fence/list/quote is unreachable by construction |
| **marker wrap** | the run the operator typed is wrapped into the span **only by the retag** (the canonical form carries the span; the browser does not write it), from the canonical block's run — never re-derived from the DOM |
| **ceiling gate** | `live === 'disabled'` ⇒ **no retag at all** (P4). The renderer is never gated: one canonical form always (`MDL-INV-4`). ⟨`2026-12-22` review pass⟩ The **residue sweep is not a retag** and is not gated by this clause (`design.md` §3.3 step 2b): it is DOM hygiene, it costs one direct-children scan, and a disabled surface holding a stale empty span forever would be the worse surface |
| **bound** | at most **one** block per paint, zero recursion (`MDL-BOUND-2`): the plan **stops at the first divergent candidate** — a later candidate is a later paint's business (§11.11 review `MDL-AV-R8`) |

### P3 — the refusal words, and the one status vocabulary

The module answers `{status, reason?}` with `status ∈ {applied, unchanged, refused, ignored}` (`:914`, `:119`, `:962`) and the
refusal words in this closed set — **no word below is new except the one marked, and that one is adopted by name from the sibling
arm**: ⟨**RECONCILED `2026-12-24` (the DR-8 unit's documentation review): the set is now FIVE members — `editor-md-set` answers
`{status:'deferred', reason:'composing'}` while a composition is open (`app/modules/provident-editor-markdown/index.ts:1122`), which is
the `input` gate, not a refusal (nothing is dropped: the `compositionend` def lands the transform). The as-filed four-member sentence is
kept above verbatim (`RCA-8(c)`); the word is ADDITIVE and no existing member moved.⟩

| Word | Site today | Why it exists | Ruling / source |
|---|---|---|---|
| `document-required` | `applyTo:110`, `editor_read:705` | no non-empty `documentId` | existing |
| `text-required` | `applyTo:112` | neither `text` nor `html` is a string | existing |
| `html-not-accepted` | **new** at `applyTo`'s `html` arm | `plainTextFromHtml` would turn `<h1>#Title</h1>` into `#Title` and silently lose the heading | **DR-5 as ruled, §9 (`:209-210`)**: refused **by name**; `editor_read` still **advertises** `html` (`answerOf:103`) |
| `blank-over-content` | the **rendered-DOM door ONLY**, in `editor-md-set`'s action body ⟨**SHIPPED `2026-12-23` (Unit 0)**: `:1020-1030`; the as-authored premise, *"today an unnamed `unchanged` at `:962`"*, is what D-117 fixed — kept visible here, not rewritten⟩ | an empty DOM read against a non-empty model **is the paint, not the operator** — a **DOM-read artefact defence** | **DR-15, §11.8 (RULED)**: the guard sits on the door with the artefact, stays **marker-blind**, and **repaints** (D‑117). **THE SHIPPED PREDICATE, both arms** ⟨`2026-12-23`⟩: `isBlankDocument(text)` on the read **and** `isBlankDocument(standing.text) === false` on the record — `trim → strip MARKER_RUN → trim` per line, so `'# '`, `'#'`, `'##  '`, `'######'` are **blank** (§11.12's ruling) and a blank over a **blank** standing model still **applies** (`MDL-UT-13/r6a`/`r6b`; the round-1 "before" arm was `standing.text !== ''`, finding `U0-7`). The refusal returns `{status:'refused', reason:'blank-over-content', documentId}` and **repaints** `paintNow(standing, standing.caret)`; the **log key set that shipped** is `blank-over-content door=surface refusal=blank-over-content documentId=<id>` **plus the model's LENGTH only** (`… over <n> characters of model; the standing model is painted back`) — §7's grammar, no text. **The source arm and `editor_set({text:''})` MAY empty a document** — asserted by `MDL-IT-8/d1..d4`. **`MDL-N2`**: the word is the sibling arm's (`provident-editor-html/index.ts:306`), adopted by name, not invented. **Named limitation** (kept — see the note below): emptying from the **rendered** arm remains impossible — `docs/pending.md`'s DR-15 entry, cited here, not restated |
| `surface-unavailable` | `editor-md-set:955` | the rendered node is not in the DOM | existing |
| `no-document` | `:958`, `:972` | no document has been adopted yet | existing |
| `value-required` | `editor-md-source-set:971` | the textarea door carried no string | existing |
| `editor-mismatch` | `apply:914` | a set shaped for the **other** editor (`status: 'ignored'`) | existing |

**`live-disabled` is NOT a refusal and NOT a member's value** ⟨**AMENDED `2026-12-22` (review pass), `XC-AV-1`**: it was listed in this
closed set *and* called the `live` member's value *and* the SPEC's name for the mode — three classes for one token, one of them wrong⟩.
The token has exactly **one** home, the log vocabulary (`design.md` §6.1):

- it is a **log token**: `live-disabled measured=<units> ceiling=<units> documentId=…` marks the transition **into** the degraded mode, and
  it is emitted by `announce` on the `lastLive` latch — a **log line**, never an answer;
- it is **not** a `status`/`reason` value: nothing is refused when the ceiling is crossed, the surface simply stops retagging (P4) — so no
  door ever answers it, and a row that expects it in an answer is asserting a refusal that does not exist;
- the `live` member's **value** is `'disabled'` (P4), and the SPEC's `live-disabled` (`DR-7`, `:216`) is the **name of the mode**, not a word
  this module exchanges. Three spellings, three places, no interchange between them.

**The blank predicate is marker-blind, and it is SCOPED** (`MDL-INV-2`; DR-15, §11.8): `isBlankDocument(text)` strips a leading
`#{1,6}` run (with its trailing spaces) per line, trims, and answers — a document whose only content is a run is **empty** (DR-1's
corollary, §9 `:191-192`). **It is consulted only where the artefact is**: the rendered-DOM door (`editor-md-set`), which is why
`applyTo` takes an explicit `door` (`design.md` §3.1). Every **other** door — `editor-md-source-set`, `editor_set`, the stage's set,
the mirror — **may hand the model an empty document**, because a textarea's `input` and an explicit set are always somebody's act
(§11.8). The mirror is still routed through `applyTo` (`MDL-N3`) — for **one order and one `dirty` rule**, no longer to inherit the
guard. The repaint that goes with a surface-door refusal is P6.

### P4 — the `live` ceiling member *(DR-7, DR-11 / §11.6)*

- `editor-changed` gains **one additive member**, never a new event: `live?: 'on' | 'disabled'` on the payload both halves already
  emit (`entry:663-676`, `client:762-777`). **Absent reads as `on`** — one reader rule, no default to guess.
- It is a **derived reading, never stored**: `liveStateOf(held.text)` at emit time. No surface record grows a member, so there is
  nothing to migrate and nothing to persist.
- **The editor measures; the stage renders.** The figure (`LIVE_MAX_DOCUMENT_UNITS = 262144` **code units**, L3 §5; §11.9 pins the
  unit and forbids a byte claim) lives here and nowhere else: the stage must not re-derive it, and it must add the member to the
  receipt's de-dupe key (`§11.6`; the stage's `:933-935`) or the operator never sees the transition.
- **The member is a STATE, never an edge** (`2026-12-22`, §11.7): it rides **every** `editor-changed` report and the stage reads it on
  every one. The **edge-triggered painting** the stage does on the `on` → `disabled` crossing is the **stage's** mechanism; no reader
  may infer from this contract that the module emits on edges only, or that a `disabled` → `on` report is withheld. The stage's
  recovery word rides its next ordinary paint turn (§11.7).
- `'disabled'` disables **the retag only** — never the renderer, never the serializer, never a door. "Never a hang" (DR-7) is
  satisfied because the disabled surface does strictly less work than the enabled one.
- The existing member-assertion row (`app/scripts/verify.mjs:2344-2345`) is **extended, not relaxed** (§11.6) — it asserts members
  individually, so an additive member cannot red it by itself.

### P5 — the sheet rule *(DR-9, §10.5)*

`provident-editor-markdown-sheet` gains exactly one rule: `.md-doc .md-mark { opacity: .38 }` — **an opacity on real text and
nothing more.** No `::before` (a pseudo-element's glyph is invisible to `get_rendered_html`), no `display:none`, no
`visibility:hidden`, no `contenteditable`/`user-select`/`aria-hidden` attribute (the run must stay selectable and deletable).
The stage authors `md-doc` on the node it owns (`provident-stage/index.ts:660`) and its own sheet states it never styles the
document (`§10.5` cites `:1274-1278`) — so the rule lives here and cannot leak to the html arm (`html-doc`, `:651`).

### P6 — the D-117 repaint *(SHIPPED `2026-12-23` in Unit 0 — envelope-class; no live row yet)*

A `blank-over-content` refusal **must repaint the standing model**: the client half logs the refusal and calls
`paintNow(standing, standing.caret)` where `standing = surfaceOf(surfaces, id)` is the **unchanged** record the refusal
protected. ⟨**RECONCILED `2026-12-23` (Unit 0): this is the SHIPPED shape** — `:1020-1030`. `standing.caret` is the record's own caret,
not `0`, which is what lets a **focused** node resume where the operator was instead of carrying the emptied node's offset (the round-1
form passed `0` — finding `U0-9`).⟩ ⟨The as-authored premise — *"Today the markdown arm answers `{status:'unchanged'}` and paints nothing
(`:961-963`), so an undo that empties the host leaves a blank surface over a live model (`app/DEFECTS.md:53-62`)"* — is the defect this row
fixed and is **kept visible**, not rewritten (`RCA-8(c)`).⟩ **This arm is the rendered-DOM door's alone** (DR-15, §11.8): the
tool half has no DOM and **never issues `blank-over-content`** — `editor_set({text:''})` clears a document, which is the ruling's
point (`MDL-IT-8/d1..d4` assert that all four non-surface doors still empty). **Rows: `MDL-UT-13/r1..r5`** — the refusal by name, the repaint
(`innerHTML === renderMarkdown(model)`), exactly one log line naming the word and the document with **no body**, plus both controls
(blank-over-empty applies; a non-blank read applies and paints). **LAYER (`RCA-12`): ENVELOPE-CLASS ONLY** — the built artifact's client half
under node's fake DOM; **the live limb this contract also wants (`MDL-IT-8(a)`) is UNWRITTEN**, so the assembled app is not claimed.
**The residual is NAMED, not fixed**: from the **rendered** arm a document still cannot be emptied (its last keystroke reads
blank over content and is refused) — `docs/pending.md`'s DR-15 entry carries the limitation and its trigger (`MDL-N19`), and **this fix does
not lift it**: `MDL-UT-10/m1..m8` are what re-affirm it, since a marker-only read is still refused.

### P7 — the surface the tools and the stage already use (unchanged shapes)

`editor_set({documentId, text?, caret?, scroll?})` → `{status, documentId, text, caret, scroll, dirty, sanitized:false, html}`;
`editor_read({documentId})` → the same answer and **clears `dirty`**; public aliases `editor_md_set`/`editor_md_read`; the actions
`editor-md-set`, `editor-md-source-set`, `editor-md-read`. **Only the `html` write arm changes** (P3's `html-not-accepted`). The
declared capability block is **not touched**: `panes: []`, two tools, one sheet (`:993-1026`), and **no new listener** (`MDL-BOUND-4`).

## 3. What this component CONSUMES (the stage's authored surface, and nothing of its internals)

| Consumed | Where the stage authors it | What this component does with it |
|---|---|---|
| `editor-md-surface` — a `div`, `contenteditable="true"`, classes `md-doc stage-body`, `content` empty | `provident-stage/index.ts:655-664` | paints it; reads its DOM on `input` |
| the handler name `editor-md-set` on that node's `input` | `:663` | this module's **action body**; the def is the stage's |
| `editor-md-source` — a `textarea`, classes `md-source stage-body` | `:665-673` | paints `.value`; reads `selectionStart` |
| the handler name `editor-md-source-set` on that node's `input` | `:672` | this module's action body |
| the wire ids `surfaceId` / `sourceId` / `pageId` on the set payload (D-504) | `:881` | resolve the node; a wire id that does not resolve yet is a **retry**, never a guess (`nodeFor:749-761`) |
| `module:provident-stage.editor-set` (D-375) | the stage's emit | the only cross-module route **in** |
| the page-local `surfaceMode` | the stage's view state | **not consulted**: both arms are painted, the stage decides what stands |
| **the stage's re-author on a `live` edge** (§11.7) — the page is rebuilt on the `on` → `disabled` crossing, which **re-mints** `editor-md-surface` and `editor-md-source` | the stage's own paint turn | the module's next paint runs against a **fresh, empty, usually unfocused** node: the standing DOM, the focused short-circuit and any pre-edge caret are **gone**, and the module must treat it as an ordinary apply. **`MDL-INV-7` states what must hold across that re-mint** (§4); a **selection range** does not survive it, and no row may claim one does |

**Re-entrancy (`MDL-AV-R10`, `2026-12-22` review pass).** A `live` report is announced **synchronously** (`design.md` §3.2 step 5), so the
stage's crossing paint can begin **inside this module's `apply`, before this module's own paint** — and that paint re-authors the page.
Ruled here as the module's half of the rule, because neither side may assume it is the only painter:

- the **outer paint re-resolves its node** from the wire id every time (`nodeFor`); it never carries a node reference across `announce`;
- the outer paint **places no caret** on that turn and passes no `prefer` — the placement belongs to the re-mint's owner, which re-places
  from the *same* record (`§11.7`'s `STG-INV-6`). A second placement is how a caret gets moved twice;
- the **inner (stage's) re-author wins the node**; the outer paint then sees an empty, block-less node and takes §3.4's whole-canonical
  path (`MDL-INV-7`). "Which paint wins" is therefore not a race to be settled: the stage owns the fresh node, this module fills it.

Nothing above the table is read: this contract makes **no claim about the stage's delivery turn, its receipt, its sheet, or its
status line** — those are `STG-`'s (`docs/L2/stage-surface/`).

## 4. Invariants (`MDL-INV-nn`)

| id | Invariant | Falsified by |
|---|---|---|
| `MDL-INV-1` | **The text is the writer** (DR-1): the serializer emits a heading's block text **verbatim**; no element-derived block prefix exists anywhere in it | any `'#'` synthesis in a flush (today `flushHeading:414`) |
| `MDL-INV-2` | **Marker blindness, wherever the predicate sits** (DR-15's own words): every "is there content?" decision is marker-blind, and no site reads `.md-mark` to decide content | a predicate that counts a run as content |
| `MDL-INV-3` | **Retag fidelity**: after `retagBlocks`, either `innerHTML === renderMarkdown(model)` with the block's child nodes **moved, not re-created** (a **content** claim: it is what keeps text and inline markup intact — the *caret* is `MDL-INV-5`'s and is **not** carried by that move, §11.11(a)), or the caller takes the pre-existing path. ⟨the LIVE oracle is the **delivery pair** — the reported text and the surface's html read back — because a node row cannot call the renderer against a painted DOM (`BAT-N10`, SPEC §11.10)⟩ | a retag that is only "visually right" |
| `MDL-INV-4` | **One canonical form**: `renderMarkdown` has exactly one output per model text, gated by no mode; the retag adds no second parser. **Painted-surface caveat** ⟨`MDL-AV-R6`, `2026-12-22` review pass⟩: "the renderer is never gated" is a claim about the **renderer**, not about what stands on the surface — a delivery to a **focused** surface whose serialized text already equals the model is short-circuited (`paintRendered:865`), so the canonical form may not reach a painted node that turn. Any row asserting "a delivery still renders `<h1>` under `disabled`" must say **on an unfocused surface** | a `live`-branched renderer; **and** a row that reads the focused short-circuit as a renderer change |
| `MDL-INV-5` | **Caret locality is SAVE → SURGERY → RESTORE** ⟨**REWRITTEN `2026-12-22` (review pass), §11.11(a) `MDL-AV-R1`**: the former claim ("the retag moves nodes, never re-creates one") is **WITHDRAWN — it is false**. `replaceChild`/`appendChild` run the DOM *remove* steps, which **clamp every live range whose boundary is an inclusive descendant** of the moved node to `(oldParent, index)`, and re-insertion does not restore it; `splitText(n)` leaves a range at exactly `n` in the **head** node, i.e. *inside* the run⟩. The contract: (1) **save** the caret before the commit as **`{block index, marker-blind offset}`** (marker characters count zero positions — DR-3(a)'s rule, which survives); (2) **surgery**; (3) **restore** the offset with the helper the unit already owns (`setRichCaret`, `:611`), converting block index + blind offset back to a document offset. The retag **declines** when the caret cannot be expressed that way — a non-collapsed selection, an element-anchored boundary, or a caret *inside* the run (the decline set of DR-3, extended by one member, no ruling reopened) | any reliance on node identity for the caret; `innerHTML =` inside a retag. **And the undo stack across a surgical swap is UNVERIFIED** (§11.11(a)): no claim may be made in either direction until a row measures it — `MDL-N21` owns that measurement, and D-117's undo argument applies only to the wholesale `innerHTML` write it was written about |
| `MDL-INV-6` | **The model is text**: no span, class or attribute reaches `held.text` on any door — the mirror included | a serializer with a `.md-mark` arm |
| `MDL-INV-7` | **The re-mint case** (§11.7): after the stage re-authors its page on a `live` edge, the next paint **writes `renderMarkdown(model)` whole** into the fresh node (byte-equal by `MDL-INV-3`/`MDL-INV-4`, and no retag is possible because there is no candidate), **re-places the caret and scroll from the record the report carried**, and **re-binds `bindShortcuts`** (a fresh node carries no `__mdShortcuts`). **No invariant of this contract promises a selection RANGE across that re-mint** | a paint that assumes a standing node, a caret, or a listener across the edge |

## 5. Bounds, ceilings, and what no node row can prove (RCA-12)

| Bound | Figure | Class |
|---|---|---|
| `MDL-BOUND-1` | **at most one `.md-mark` span per block** — by construction (the renderer emits ≤1; the paint's **residue pre-step** and the retag's own step 1 drop empty/extra spans — §11.11 review `MDL-AV-R4`) | envelope |
| `MDL-BOUND-2` | the retag touches **≤1 block per paint** — direct children only, no recursion, and the **plan stops at the first divergent candidate** (a second candidate is a second paint's work; `retagBlocks` must not plan over the whole list — §11.11 review `MDL-AV-R8`) | pure |
| `MDL-BOUND-3` | the live ceiling `LIVE_MAX_DOCUMENT_UNITS = 262144` code units (L3 §5) | pure |
| `MDL-BOUND-4` | ⟨**UNBLOCKED `2026-12-24`**: the rule pair lands as ACTIONS the stage's authored defs call (`editor-md-marker-backspace`, `editor-md-composition`) — **no raw listener is added**, and `bindShortcuts` is untouched. As filed:** the listener set is unchanged (`keydown` `bindShortcuts:826-851`, `editor-set` `:928`, the mirror `:934`); DR-8 was blocked on the foundation (§11.3) | envelope (a census) + APP rows (`verify-live-syntax-gate`) |

**What is assembled-app only, and must never be quoted as node-green:** the caret staying where it was put (`MDL-IT-4`), the fade
being perceptible, the retag's **save → restore** across a live caret (`MDL-IT-6`'s `L` half — *not* a node-identity claim, §11.11(a)),
and the operator seeing `'disabled'` (`MDL-IT-10`'s second clause, which is the stage's row). The **`MDL-IT` rows that assert those run on
`verify:live-syntax`** (DR-13, §11.5). The residue sweep is **not** in this list: it is a direct-children DOM operation over the
layout-less shim (`MDL-UT-31`).

## 6. What this component does NOT own

- **No key or composition rule** — Backspace-at-marker and the composition gate are **out of v1** by ruling (§11.3) and wait on
  `FR-29`. ⟨**UNBLOCKED `2026-12-24`**: both rules are OWNED here now as actions, rowed at APP layer; the **real-OS-IME** hazard stays a park with its trigger, never a pass.⟩
- **No paste path** (DR-6): a pasted marker lands as text and the next paint's retag/refresh removes it.
- **No v2 construct**: lists, blockquotes, fences and inline markers are out (DR-4), and the veto is what keeps the retag away
  from them.
- **Not the stage's** delivery, receipt, sheet, status line or `surfaceMode`; **not the html arm's** allow-list (`HED-` records the
  negative decision that it must not grow); **not the harness's** primitives or rows (`BAT-`).

## 7. Findings this layer routes up — recorded, never patched

- **`MDL-N1` — SPEC §6's node-seam list is stale against §9/§11.** It still names `marker-mismatch`, a `data-mark` disagreement and
  a `paste-marker-stripped` token; `marker-mismatch` was retired (§8 DR-1's revision) and P1 removes the attribute that made it
  coherent. §6 predates §9. **Owner: the coordinator** (the SPEC is outside this component's write scope).
- **`MDL-N2` — the refusal word `blank-over-content` is an adoption, not an invention** (P3). D-117's fix shape says "mirror the
  html arm exactly"; the mirror's name is the html arm's (`provident-editor-html/index.ts:306`). **DR-15 (§11.8) keeps the word and
  narrows its door**; if the coordinator prefers an unnamed refusal, the row that asserts D-117 reds on the word only — the repaint
  is the substance.
- **`MDL-N3` — routing the mirror through `applyTo` changes a write path that bypassed every rule** (`:934-945` assigns the record
  directly). **DR-15 supersedes the clause that made it mandatory** ("every door inherits it"): the change is now kept for **one
  order and one `dirty` rule** on every door, and it is stated so, not as a blank-guard inheritance. It is reported because it is a
  behaviour change on a second door, not only on the one the ruling named.
- **`MDL-N19` — DR-15 supersedes DR-5's *"blank predicate on `applyTo` too"*, and the supersession is TOTAL** (§11.8). The corrected
  reading: the predicate is marker-blind wherever it sits, but it **sits on the rendered-DOM door only**; the source arm and
  `editor_set({text:''})` may empty a document. **The limitation the ruling names is carried, not fixed**: emptying from the
  rendered arm stays impossible (the last keystroke reads blank over content and is refused) — `docs/pending.md`'s DR-15 entry owns
  the text and the trigger; this contract cites it and makes **no** claim that the WYSIWYG arm can erase a document.
- **`MDL-N21` — the undo stack across a SURGICAL swap is UNVERIFIED, and no claim may be made until a row measures it** ⟨`2026-12-22`
  review pass, §11.11(a)⟩. The retag swaps one block element (a `replaceChild` plus a `splitText`), which is *not* the wholesale
  `innerHTML` write D-117's undo argument was written about; the browser may or may not keep a coherent undo entry across it. **What is
  owed:** one live measurement (`ctrl+z` after a landed retag; is the previous state restored, and does a second `ctrl+z` reach past the
  paint?) whose **result shapes a row** — not a promise. Until it runs, `design.md` §6.1 logs nothing on undo, **DR-5's `ctrl+z` clause
  is untouched**, and no page in this component may state that undo does or does not survive. The row id is **deliberately unassigned**
  (a phantom id in the batteries' manifest is worse than an owed measurement) — `BAT-`'s owner assigns it with the row.
- **`MDL-N4` — the retag cannot reach an indented heading** (`renderMarkdown` `trim()`s the line at `:276`, so `   # T` renders as a
  heading while the DOM block's text carries the indent, and the surgery declines). The fallback keeps correctness; the caret is
  then re-placed by offset, i.e. today's behaviour. **Accepted, bounded, named** — a v2 source-range unit would close it.
- **`MDL-T4` (carried, parked):** the **rich** arm shows a plain `#` while the markdown arm fades it — a product inconsistency parked
  with the v2 trigger (§10.4/DR-6). **No action in this component**; it is `HED-`'s and the product's.
- **`MDL-T5` (carried, discharged):** the marker span is invisible to the sibling's allow-list — the html arm is transparent for a
  `span` (`MDL-`'s `T5`, roster correction 3), so the marker is disarmed there by the existing allow-list and **no action here**.
