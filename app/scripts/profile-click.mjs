// scripts/profile-click.mjs — precise UI timing for a REAL click: a page-side MutationObserver
// timestamps when the stage title actually changes (the paint a person sees), not an MCP read.
// It measures the first click, a click after an 11 s idle, and an immediate click.
import { sdkImport, electronBinary, ROOT, ensureProfileGrant, guardChild } from '/var/home/rarasey/Projects/Provident-Demo/scripts/lib.mjs'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

// Q5=C: DECLARED, not defaulted. The foundation's invocation two-gate requires BOTH `module` and `code` to call
// any module tool, so a tool-calling battery states that explicitly; a boot-only gate (preflight) declares the minimum.
const GRANT = ['read', 'dispatch', 'data', 'module', 'code']

const profile = '/tmp/opencode/profile-paint'
rmSync(profile, { recursive: true, force: true })
mkdirSync(profile, { recursive: true })
ensureProfileGrant(profile + '/provident-security.json', GRANT)
const child = guardChild(spawn(electronBinary(), [ROOT, `--provident-user-data=${profile}`, '--app-namespace=rag', '--mcp-transport=http', '--mcp-port=3817', '--remote-debugging-port=9349'], { cwd: ROOT, env: { ...process.env }, stdio: 'ignore' }))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws = null
let nextId = 1
const pending = new Map()
for (let i = 0; i < 120; i += 1) {
  try {
    const list = await (await fetch('http://127.0.0.1:9349/json')).json()
    const page = list.find((t) => t.type === 'page')
    if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
  } catch { /* not up */ }
  await sleep(250)
}
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  if (message.id !== undefined && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
}
const send = (method, params = {}) => new Promise((resolve) => { const id = nextId; nextId += 1; pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })) })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value
await send('Runtime.enable')
await sleep(11_000)

async function watchRow(title) {
  const found = await evaluate(`(() => { const el = [...document.querySelectorAll('[id^="corpus-nav-slot-"]')].find((n) => n.textContent.trim() === ${JSON.stringify(title)}); return el ? el.id : null; })()`)
  if (found === null) throw new Error(`no row ${title}`)
  await evaluate(`(() => {
    window.__paintAt = null; window.__clickAt = null;
    window.__target = ${JSON.stringify(title)};
    if (!window.__observer) {
      window.__observer = new MutationObserver(() => {
        const el = document.getElementById('stage-title');
        if (el && el.textContent.trim() === window.__target && window.__paintAt === null) {
          window.__paintAt = performance.now();
        }
      });
      window.__observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
    }
    window.__clickAt = performance.now();
    document.getElementById(${JSON.stringify(found)}).click();
  })()`)
  await sleep(3000)
  return evaluate(`window.__paintAt === null ? -1 : Math.round(window.__paintAt - window.__clickAt)`)
}

console.log('first click (Home from the landing) paint ms', await watchRow('Home'))
await sleep(11_000)
console.log('click after 11 s idle (Architecture) paint ms', await watchRow('Architecture'))
await sleep(1000)
console.log('immediate click (Home) paint ms', await watchRow('Home'))
child.kill()
