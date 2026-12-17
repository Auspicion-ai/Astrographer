// modules/shared/chunks.ts — THE CHUNK SPLITTER AND THE LEDGER'S ID AUTHORITY (SPEC-impact-cascade §3, scheme D).
//
// WHY IDENTITY LIVES IN THE IDS: the engine's update route DELETES every edge and node of a document and recreates them
// (`../Gnosis/src/relate/store.rs:4184-4190`), so a diff is not expressible and an ORDINAL renumbers on the first
// insertion. The corpus therefore mints `<documentId>/c<n>` ONCE per chunk and keeps a per-document ledger:
//   · a chunk that matches keeps its id even when its TEXT moves (that is the point of the scheme);
//   · a chunk that disappears KEEPS its ledger entry with `hash:''` — the reviews' finding (§7.2): the update path checks
//     no citation at all, so that retained entry is the only thing standing between a section delete and a silently
//     orphaned fact;
//   · ordinals are never reused and never renumbered: a new chunk takes `max(existing ordinals) + 1`.
//
// WHY THE ONE SHARED SPLITTER: the corpus's old "sections" were BLANK-LINE PARAGRAPH BLOCKS (`graphSections`) while
// `rag_toc` read HEADINGS — two boundaries over one body, so an id minted by one projection could not be cited through
// the other. `splitChunks` is the ONE boundary both halves derive from: headings when the document has them, blank-line
// blocks only when it has none (path `#pre/<n>`, documented UNSTABLE — its boundary is layout, not identity).
//
// WHY ONE FUNCTION RETURNING THE API (`chunksApi`): a module's halves are FUNCTION STRINGS the foundation compiles at
// boot (`scripts/build-modules.mjs`), so an ordinary import cannot reach them. `chunksApi.toString()` is inlined into the
// corpus's entry half, which makes THIS FILE the one source of truth on both sides. The function is self-contained on
// purpose (no module-scope constants, no imports) so that its source text stands alone wherever it is inlined.

export interface Chunk {
  readonly headingPath: readonly string[]
  readonly level: number
  readonly hash: string
  readonly start: number
  readonly end: number
  readonly text: string
}

export interface LedgerEntry {
  readonly chunkId: string
  readonly headingPath: readonly string[]
  readonly hash: string
  readonly start: number
  readonly end: number
}

export interface Rename {
  readonly chunkId: string
  readonly from: readonly string[]
  readonly to: readonly string[]
}

export interface Ledger {
  readonly chunks: readonly LedgerEntry[]
  readonly renamed: readonly Rename[]
  readonly vanished: readonly string[]
}

export function chunksApi(): {
  hashOf: (text: unknown) => string
  splitChunks: (body: unknown) => Chunk[]
  reledger: (documentId: string, body: unknown, prev: unknown, prevBody?: unknown) => Ledger
} {
  function textOf(value: unknown): string {
    if (typeof value === 'string') return value
    return value === null || value === undefined ? '' : String(value)
  }

  // THE HASH: FNV-1a (32-bit) in base 36 — small, deterministic, no `crypto` import and no async, because the entry half
  // is a template literal compiled at boot. It answers "did this chunk's text move?", never "is this text authentic".
  function hashOf(text: unknown): string {
    var held = textOf(text)
    var hash = 2166136261
    for (var i = 0; i < held.length; i += 1) {
      hash ^= held.charCodeAt(i)
      hash = Math.imul(hash, 16777619) >>> 0
    }
    return hash.toString(36)
  }

  // ---- THE SPLITTER: ONE BOUNDARY RULE FOR BOTH HALVES ------------------------------------------------------------
  // A document WITH headings: one chunk per heading section (the heading line plus the paragraphs under it, nested
  // headings included as their own chunks), with the ancestry carried as `headingPath`. Text above the first heading is
  // CONTENT — it becomes one preamble chunk rather than being dropped (a dropped chunk is a lost hash and a lost
  // citation target). A document WITHOUT headings: one chunk per blank-line block, path `#pre/<n>`.
  // Heading lines inside a fenced code block are TEXT, not boundaries (the same fence rule the markdown importer uses).
  function splitChunks(body: unknown): Chunk[] {
    var text = textOf(body)
    if (text.trim() === '') return []
    var lines = text.split('\n')
    var offsets = []
    var running = 0
    for (var o = 0; o < lines.length; o += 1) { offsets.push(running); running += lines[o].length + 1 }
    var fenceToken = String.fromCharCode(96, 96, 96)
    var fenced = false
    var headingAt = []
    for (var s = 0; s < lines.length; s += 1) {
      var trimmed = lines[s].replace(/^\s+/, '')
      if (trimmed.indexOf(fenceToken) === 0 || trimmed.indexOf('~~~') === 0) { fenced = !fenced; continue }
      if (fenced) continue
      if (/^(#{1,6})\s+/.test(lines[s])) headingAt.push(s)
    }
    var out: Chunk[] = []
    if (headingAt.length === 0) {
      var blocks: number[][] = []
      var fromLine = -1
      for (var b = 0; b < lines.length; b += 1) {
        if (String(lines[b]).trim() === '') {
          if (fromLine >= 0) { blocks.push([fromLine, b]); fromLine = -1 }
          continue
        }
        if (fromLine < 0) fromLine = b
      }
      if (fromLine >= 0) blocks.push([fromLine, lines.length])
      for (var k = 0; k < blocks.length; k += 1) out.push(chunkOf(lines, offsets, blocks[k][0], blocks[k][1], ['#pre/' + String(k + 1)], 0))
      return out
    }
    // THE PREAMBLE (only when the document has headings above the first one's own content)
    var preamble = -1
    for (var p = 0; p < headingAt[0]; p += 1) if (String(lines[p]).trim() !== '') { preamble = p; break }
    if (preamble >= 0) out.push(chunkOf(lines, offsets, preamble, headingAt[0], ['#pre/1'], 0))
    var stack: Array<{ level: number, text: string }> = []
    for (var h = 0; h < headingAt.length; h += 1) {
      var from = headingAt[h]
      var to = h + 1 < headingAt.length ? headingAt[h + 1] : lines.length
      var match = /^(#{1,6})\s+(.*)$/.exec(lines[from])
      if (match === null) continue
      var level = match[1].length
      var label = String(match[2]).trim()
      while (stack.length > 0 && stack[stack.length - 1].level >= level) stack.pop()
      stack.push({ level: level, text: label })
      var path: string[] = []
      for (var a = 0; a < stack.length; a += 1) path.push(stack[a].text)
      out.push(chunkOf(lines, offsets, from, to, path, level))
    }
    return out
  }

  // One chunk from whole lines [from, to). Trailing blank lines are not part of the chunk (the blank line BELONGS to the
  // boundary); `start`/`end` are character offsets into the body, so a citation can name a span, not just an id.
  function chunkOf(lines: string[], offsets: number[], from: number, to: number, path: string[], level: number): Chunk {
    var last = to - 1
    while (last > from && String(lines[last]).trim() === '') last -= 1
    var held: string[] = []
    for (var i = from; i <= last; i += 1) held.push(lines[i])
    var chunkText = held.join('\n')
    var start = offsets[from]
    return { headingPath: path.slice(), level: level, hash: hashOf(chunkText), start: start, end: start + chunkText.length, text: chunkText }
  }

  function pathKey(path: unknown): string {
    return JSON.stringify(Array.isArray(path) ? path : [])
  }

  function ordinalOf(chunkId: unknown): number {
    var held = textOf(chunkId)
    var cut = held.lastIndexOf('/c')
    if (cut < 0) return 0
    var tail = held.slice(cut + 2)
    if (!/^[1-9][0-9]*$/.test(tail)) return 0
    return Number(tail)
  }

  // "SHARING ≥60 % OF THE OLD CHUNK'S TEXT": a token bag over whitespace-separated words, counted against the OLD chunk's
  // token total. A heading-only chunk shares almost nothing, so a short renamed section mints a NEW id instead of being
  // treated as a rename — conservative ON PURPOSE: the rule may never move an id silently.
  function sharedFraction(oldText: string, newText: string): number {
    var before = textOf(oldText).split(/\s+/)
    var after = textOf(newText).split(/\s+/)
    var bag: { [token: string]: number } = {}
    var i: number
    for (i = 0; i < after.length; i += 1) if (after[i] !== '') bag[after[i]] = (bag[after[i]] || 0) + 1
    var total = 0
    var shared = 0
    for (i = 0; i < before.length; i += 1) {
      if (before[i] === '') continue
      total += 1
      if ((bag[before[i]] || 0) > 0) { bag[before[i]] -= 1; shared += 1 }
    }
    return total === 0 ? 0 : shared / total
  }

  // ---- THE LEDGER: MATCH, RENAME, MINT, RETAIN -------------------------------------------------------------------
  // `prev` is the document's existing ledger (vanished entries included). `prevBody` is the body those offsets were taken
  // from: the ruling's three-argument signature is kept, and the fourth is OPTIONAL because the ledger deliberately
  // carries no text — without the previous body a ≥60 % TEXT comparison is impossible, so a caller that omits it gets
  // path matching only (imports do, and they already carry their ids).
  function reledger(documentId: string, body: unknown, prev: unknown, prevBody?: unknown): Ledger {
    var parsed = splitChunks(body)
    var held: unknown[] = Array.isArray(prev) ? prev : []
    var before = typeof prevBody === 'string' ? prevBody : null
    var entries: Array<{ chunkId: string, headingPath: string[], hash: string, start: number, end: number, ordinal: number, live: boolean, matched: boolean }> = []
    var maxOrdinal = 0
    var i: number
    for (i = 0; i < held.length; i += 1) {
      var row = held[i] as { chunkId?: unknown, headingPath?: unknown, hash?: unknown, start?: unknown, end?: unknown } | null
      if (row === null || typeof row !== 'object') continue
      var ordinal = ordinalOf(row.chunkId)
      if (ordinal <= 0) continue // an entry we cannot name is not an identity
      if (ordinal > maxOrdinal) maxOrdinal = ordinal
      var hash = typeof row.hash === 'string' ? row.hash : ''
      entries.push({
        chunkId: textOf(row.chunkId),
        headingPath: Array.isArray(row.headingPath) ? (row.headingPath as string[]).slice() : [],
        hash: hash,
        start: typeof row.start === 'number' ? row.start : -1,
        end: typeof row.end === 'number' ? row.end : -1,
        ordinal: ordinal,
        live: hash !== '',
        matched: false,
      })
    }
    var renamed: Rename[] = []
    var ids: Array<string | null> = []
    for (i = 0; i < parsed.length; i += 1) ids.push(null)
    // (1) MATCH BY HEADING PATH. A path repeated in the document matches its k-th occurrence, so a duplicated heading
    // keeps its ids instead of re-minting them on every edit (a re-mint would rotate every citation under it).
    var pools: { [key: string]: number[] } = {}
    for (i = 0; i < entries.length; i += 1) {
      if (!entries[i].live) continue
      var poolKey = pathKey(entries[i].headingPath)
      if (pools[poolKey] === undefined) pools[poolKey] = []
      pools[poolKey].push(i)
    }
    for (i = 0; i < parsed.length; i += 1) {
      var pool = pools[pathKey(parsed[i].headingPath)]
      if (pool === undefined) continue
      for (var c = 0; c < pool.length; c += 1) {
        if (entries[pool[c]].matched) continue
        entries[pool[c]].matched = true
        ids[i] = entries[pool[c]].chunkId
        break
      }
    }
    // (2) RENAME: a path that DISAPPEARS while a NEW path appears at the SAME POSITION and shares ≥60 % of the old
    // chunk's text. The old id is kept, the path is updated, and the rename is REPORTED so a citing fact can be
    // re-pointed deliberately. Positions are ranks by `start` (the ledger's own offsets), not ordinal numbers.
    if (before !== null) {
      var order: number[] = []
      for (i = 0; i < entries.length; i += 1) if (entries[i].live) order.push(i)
      order.sort(function (left, right) { return entries[left].start - entries[right].start || entries[left].ordinal - entries[right].ordinal })
      var present: { [key: string]: boolean } = {}
      for (i = 0; i < parsed.length; i += 1) present[pathKey(parsed[i].headingPath)] = true
      for (i = 0; i < parsed.length; i += 1) {
        if (ids[i] !== null) continue
        if (i >= order.length) break
        var candidate = entries[order[i]]
        if (candidate.matched || !candidate.live) continue
        if (present[pathKey(candidate.headingPath)] === true) continue
        var oldText = candidate.start >= 0 && candidate.end >= candidate.start ? before.slice(candidate.start, candidate.end) : ''
        if (sharedFraction(oldText, parsed[i].text) < 0.6) continue
        candidate.matched = true
        ids[i] = candidate.chunkId
        renamed.push({ chunkId: candidate.chunkId, from: candidate.headingPath.slice(), to: parsed[i].headingPath.slice() })
      }
    }
    // (3) MINT: `max(existing ordinals) + 1`, never a reused or renumbered id.
    for (i = 0; i < parsed.length; i += 1) {
      if (ids[i] !== null) continue
      maxOrdinal += 1
      ids[i] = documentId + '/c' + String(maxOrdinal)
    }
    // (4) THE LEDGER: the live chunks in body order, then every unmatched entry RETAINED with `hash:''`.
    var chunks: LedgerEntry[] = []
    for (i = 0; i < parsed.length; i += 1) {
      chunks.push({ chunkId: String(ids[i]), headingPath: parsed[i].headingPath.slice(), hash: parsed[i].hash, start: parsed[i].start, end: parsed[i].end })
    }
    var vanished: string[] = []
    for (i = 0; i < entries.length; i += 1) {
      if (entries[i].matched) continue
      if (entries[i].live) vanished.push(entries[i].chunkId)
      chunks.push({ chunkId: entries[i].chunkId, headingPath: entries[i].headingPath.slice(), hash: '', start: entries[i].start, end: entries[i].end })
    }
    return { chunks: chunks, renamed: renamed, vanished: vanished }
  }

  return { hashOf: hashOf, splitChunks: splitChunks, reledger: reledger }
}

// The typed API for TypeScript consumers, and THE SOURCE the corpus's entry half inlines (one implementation, two
// callers — a second copy is the drift this unit exists to prevent).
export const chunks = chunksApi()
export const hashOf = chunks.hashOf
export const splitChunks = chunks.splitChunks
export const reledger = chunks.reledger
export const CHUNKS_SOURCE = chunksApi.toString()
