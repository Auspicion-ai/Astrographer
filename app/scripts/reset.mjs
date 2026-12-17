// scripts/reset.mjs — drop the demo profile so the next boot re-seeds module rows.
//
// The foundation's module seeding is idempotent BY NAME: a row already in the profile
// is skipped. After changing a module's version/content, reset the profile (or bump the
// version) so the new manifest is seeded rather than the standing row reused.
import { rmSync } from 'node:fs'
import { PROFILE } from './lib.mjs'

rmSync(PROFILE, { recursive: true, force: true })
console.log(`[reset] removed ${PROFILE}`)

// **THE PACKAGED RESET, WITH ITS NAMED SUPPRESSION** (`D-549`, `0.1.6`): the battery profiles live in temp, outside the app
// root, so the call names that fact (`allowOutsideRoot`) instead of carrying a second, local containment rule. The package
// still refuses the root itself, `..`, and a symlink target.
export async function resetWithPackage(paths) {
  const { resetProfile } = await import('provident-electron/reset')
  for (const target of paths) {
    const answer = await resetProfile({ root: ROOT, target, allowOutsideRoot: true })
    if (answer?.ok === false) throw new Error(`[reset] ${target}: ${answer.reason ?? 'refused'}`)
  }
}

