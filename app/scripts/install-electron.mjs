// scripts/install-electron.mjs — make `npm ci` leave a RUNNABLE Electron, not a package that downloads one later.
//
// WHY THIS EXISTS. `electron` 44's published package has NO `postinstall`: `require('electron')` lazily downloads the
// ~120 MB binary the first time it is needed. For a desktop app that is invisible; for THIS app it is a battery timeout
// wearing a costume — `spawnApp` is called inside a 15 s preflight boot and every live battery, and a cold download there
// reports "the app did not reach readiness" rather than "electron is not installed". The app therefore installs its own
// runtime ONCE, during `npm ci`/`npm install`, and this script says so by name when that fails.
//
// It is a no-op when the binary is already present (the common case: the npm cache) and when `electron` is not installed at
// all (`npm ci --omit=dev` in a production image, where nothing spawns it).
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { NODE_MODULES, ROOT } from './lib.mjs'

const pkg = join(NODE_MODULES, 'electron')
if (!existsSync(join(pkg, 'package.json'))) {
  console.log(`[install-electron] electron is not installed (${pkg}) — nothing to do`)
  process.exit(0)
}
const platformBinary = process.platform === 'win32' ? 'electron.exe' : process.platform === 'darwin' ? 'Electron.app' : 'electron'
if (existsSync(join(pkg, 'dist', platformBinary))) {
  console.log(`[install-electron] the electron binary is already present (${join(pkg, 'dist')})`)
  process.exit(0)
}

console.log('[install-electron] downloading the electron binary (once; ~120 MB, cached by @electron/get)')
const answer = spawnSync(process.execPath, [join(pkg, 'install.js')], { cwd: pkg, stdio: 'inherit' })
if (answer.status !== 0) {
  console.error(`[install-electron] the electron binary could not be installed (exit ${answer.status}) — every live battery spawns it, so this is a failing install, not a footnote. Retry "npm ci" in ${ROOT}.`)
  process.exit(answer.status ?? 1)
}
if (!existsSync(join(pkg, 'dist', platformBinary))) {
  console.error(`[install-electron] install.js reported success but ${join(pkg, 'dist', platformBinary)} is absent`)
  process.exit(1)
}
console.log(`[install-electron] electron is runnable: ${join(pkg, 'dist', platformBinary)}`)
