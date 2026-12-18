// modules/shared/pane.ts — the shared pane authoring shape.
//
// This mirrors the foundation's own pane structure (the menus module is the reference):
//   pane node (.pane-frame, record id, inherited zone format)
//     ├─ head row (.pane-head) with the title grip and the collapse control
//     └─ body     (.pane-body), the pane's only scroller
// A module pane is declared in `capabilities.panes`; the renderer composes this forest
// and the view record paints the pane's geometry from its declaration.
const NOOP = `function (ctx) {
  void ctx;
}`

export interface PaneSpec {
  readonly name: string
  readonly title: string
  readonly body: readonly Record<string, unknown>[]
  /**
   * **AUTHORED CHILDREN OF THE DECLARED BODY** (`<name>-list`) — FR-23 §3, `provident-electron@0.2.1`.
   *
   * The declared body is the space a `render.mount` REPLACES the roots of, so a group container authored HERE is the
   * lawful mount parent a mount can address without pruning the pane's static controls: the mount replaces the GROUP's
   * children, the group itself and its siblings stand. Under 0.1.x `ownership.ownsNode` admitted only the declared body
   * (D-69), so this parent answered `accepted` on the remembered intent and nothing landed.
   */
  readonly list?: readonly Record<string, unknown>[]
}

/**
 * **THE CONTENT-ONLY PANE** (the foundation's host-chrome arm, `D-382` B1 / CH-212): the host composes the
 * pane container, its head row, grip, drops, collapse control and resize strip; the module contributes only
 * its title and body under the host's `title-slot-<paneId>` / `body-slot-<paneId>` parents. A module that
 * authors its own container stays the legacy arm and gets none of that chrome.
 */
export interface PaneContribution {
  readonly parent: string
  readonly nodes: readonly Record<string, unknown>[]
}

export function pane(spec: PaneSpec): readonly PaneContribution[] {
  const paneId = `pane-${spec.name}`
  return [
    {
      parent: `title-slot-${paneId}`,
      nodes: [{ type: 'div', css: { id: `${spec.name}-head` }, props: { id: `${spec.name}-head` }, content: spec.title }],
    },
    {
      parent: `body-slot-${paneId}`,
      nodes: [
        { type: 'div', css: { id: `${spec.name}-body` }, props: { id: `${spec.name}-body` }, children: spec.body },
        // The DECLARED body is the list container: the incremental pipeline replaces that space's
        // roots, so the controls must live beside it, never inside it (CH-221/CH-222). A pane that
        // wants a mount beneath the body authors a group here (FR-23 §3) — the mount replaces that
        // group's roots, never the group, so the body's siblings keep standing.
        {
          type: 'div',
          css: { id: `${spec.name}-list` },
          props: { id: `${spec.name}-list` },
          ...(spec.list === undefined ? {} : { children: spec.list }),
        },
      ],
    },
  ]
}

/** A no-op authored pair (the host installs the live action over the same name/event). */
export const NOOP_BODY = NOOP

/** A plain authored button carrying a named handler. */
export function button(id: string, label: string, handler: string, event = 'click', classes: readonly string[] = ['btn']): Record<string, unknown> {
  return {
    type: 'button',
    css: { id, classes: [...classes] },
    content: label,
    handlers: [{ name: handler, event, body: NOOP_BODY }],
  }
}

/** An authored input. */
export function input(id: string, handler: string, event = 'input', props: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    type: 'input',
    css: { id },
    props: { id, ...props },
    handlers: [{ name: handler, event, body: NOOP_BODY }],
  }
}

/** An authored textarea (the replica's markdown-mode editor surface). */
export function textarea(id: string, value: string, handler: string, style: Record<string, string> = {}): Record<string, unknown> {
  return {
    type: 'textarea',
    css: { id, style: { width: '100%', minHeight: '12rem', ...style } },
    props: { id },
    content: value,
    handlers: [{ name: handler, event: 'input', body: NOOP_BODY }],
  }
}

/** An authored row that is hidden until the action reveals it. */
export function hiddenRow(id: string, content: string, handler: string, props: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    type: 'li',
    css: { id, classes: ['is-clickable'], style: { display: 'none' } },
    props: { id, ...props },
    content,
    handlers: [{ name: handler, event: 'click', body: NOOP_BODY }],
  }
}
