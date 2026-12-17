// modules/shared/corpus.ts — the document corpus the replica renders.
//
// Astrographer's corpus is a RAG store on disk. A module cannot read that store
// (see DEFECTS.md), so the replica authors a small corpus as data. It is copied into
// each module at build time; the live copy lives in the hidden `astrographer-corpus`
// node, which the stage edits and the search reads.
export interface Doc {
  readonly id: string
  readonly title: string
  readonly folder: string
  readonly summary: string
  readonly body: string
  readonly links: readonly string[]
}

export const FOLDERS = ['Guides', 'Reference'] as const

export const DOCS: readonly Doc[] = [
  {
    id: 'home',
    title: 'Home',
    folder: 'Guides',
    summary: 'Start here: what Astrographer is and how its surfaces fit together.',
    body:
      'Astrographer is a document workspace built on the Provident SSR producing graph. ' +
      'The left zone holds the document tree and cross-links; the right zone holds search, ' +
      'the content template and the gnosis query; the stage shows the open document.',
    links: ['architecture', 'workflow'],
  },
  {
    id: 'architecture',
    title: 'Architecture',
    folder: 'Guides',
    summary: 'The renderer graph, the main-process services and the persistence seams.',
    body:
      'The renderer is authoritative: synthetic events mutate the graph and the host re-emits ' +
      'the DOM and the SSR fragment. The main process owns the RAG store, markdown import, ' +
      'templates, operator settings and the MCP endpoint.',
    links: ['home', 'storage'],
  },
  {
    id: 'workflow',
    title: 'Workflow',
    folder: 'Guides',
    summary: 'Open, edit, search and link documents.',
    body:
      'Click a document in the tree to open it on the stage. Edit its body in the textarea; ' +
      'the change is visible to search immediately. Search filters by title and body. ' +
      'Cross-links list the outgoing links of the open document.',
    links: ['home', 'search'],
  },
  {
    id: 'storage',
    title: 'Storage & Retrieval',
    folder: 'Reference',
    summary: 'How documents, links and journal entries are persisted.',
    body:
      'In the full app the RAG store is a hash-verified JSON file with an invertible journal, ' +
      'and retrieval runs BM25 plus graph expansion. The module replica keeps the corpus in ' +
      'memory; persistence is one of the missing capabilities listed in DEFECTS.md.',
    links: ['architecture', 'search'],
  },
  {
    id: 'search',
    title: 'Search',
    folder: 'Reference',
    summary: 'Basic and advanced retrieval over the corpus.',
    body:
      'Search matches document titles and bodies. The full app also supports advanced filters, ' +
      'top-K, graph expansion and a query audit log; the replica implements the basic match.',
    links: ['workflow'],
  },
]

/** Node ids are literals on both sides, as the app's own pane graph does it. */
export const corpusNodeId = 'astrographer-corpus'
export const paneNodeId = (name: string): string => `pane-${name}`
export const paneHeadId = (name: string): string => `${name}-head`
export const paneBodyId = (name: string): string => `${name}-list`
export const docSectionId = (id: string): string => `stage-doc-${id}`
export const docViewId = (id: string): string => `stage-view-${id}`
export const docEditId = (id: string): string => `stage-edit-${id}`
export const docModeId = (id: string): string => `stage-mode-${id}`
export const navRowId = (id: string): string => `nav-doc-${id}`
export const navFolderId = (folder: string): string => `nav-folder-${folder.toLowerCase()}`
export const navFolderDocsId = (folder: string): string => `nav-docs-${folder.toLowerCase()}`
export const crossRowId = (source: string, target: string): string => `cross-${source}-${target}`
export const searchRowId = (id: string): string => `search-row-${id}`

export const CORPUS_JSON = JSON.stringify(DOCS)
