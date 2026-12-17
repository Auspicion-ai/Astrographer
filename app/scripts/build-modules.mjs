// scripts/build-modules.mjs — bundle each app module into the artifact the foundation seeds.
//
// A module is authored as TypeScript whose DEFAULT EXPORT is its manifest
// (`{name, version, capabilities, entry?, client?}`). The foundation reads that
// manifest as JSON, so the build compiles the source and writes one JSON file per
// module. This mirrors the foundation's own module build, but for THIS project's
// module directory — the foundation's source tree is never touched.
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { MODULES_SRC, MODULES_OUT, ROOT, requireFromFoundation } from './lib.mjs'

const { build } = requireFromFoundation('esbuild')

export async function buildModules() {
  const tmp = join(MODULES_OUT, '.build')
  rmSync(MODULES_OUT, { recursive: true, force: true })
  mkdirSync(tmp, { recursive: true })

  const names = readdirSync(MODULES_SRC).filter((name) => {
    try {
      return statSync(join(MODULES_SRC, name, 'index.ts')).isFile()
    } catch {
      return false
    }
  })

  const written = []
  for (const name of names) {
    const entry = join(MODULES_SRC, name, 'index.ts')
    const bundled = await build({
      entryPoints: [entry],
      absWorkingDir: ROOT,
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      target: 'node20',
    })
    const text = bundled.outputFiles?.[0]?.text
    if (typeof text !== 'string' || text === '') throw new Error(`[build-modules] ${entry}: esbuild produced no output`)

    const temp = join(tmp, `${name}.mjs`)
    writeFileSync(temp, text, 'utf8')
    const loaded = await import(`${pathToFileURL(temp).href}?v=${Date.now()}`)
    const manifest = loaded?.default
    if (manifest === null || typeof manifest !== 'object' || Array.isArray(manifest)) {
      throw new Error(`[build-modules] ${entry}: the default export must be a manifest object`)
    }
    // The halves are function STRINGS the foundation compiles at boot. A template-literal
    // escaping slip (a single backslash) can turn into a real newline inside a string and the
    // only report is a stderr boot line (DEFECTS D-26). Compile both halves here so the build
    // fails by name instead.
    for (const half of ['entry', 'client']) {
      const source = manifest[half]
      if (typeof source !== 'string' || source === '') continue
      try {
        new Function(`"use strict"; return (${source});`)
      } catch (error) {
        throw new Error(`[build-modules] ${name}: the ${half} half does not compile — ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    const artifact = join(MODULES_OUT, `${name}.json`)
    writeFileSync(artifact, JSON.stringify(manifest), 'utf8')
    written.push({ name: manifest.name ?? name, artifact, bytes: JSON.stringify(manifest).length })
    console.log(`[build-modules] ${name} → ${artifact} (${written.at(-1).bytes} bytes, module '${manifest.name}')`)
  }

  rmSync(tmp, { recursive: true, force: true })
  return written
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await buildModules()
}
