// modules/module-types.ts — the ONLY bridge between this project and the foundation's module contract.
//
// Q1's package release landed: `provident-electron@0.1.3` publishes `provident-electron/types`
// (`dist/types/module-manifest.d.ts`, the manifest block only, dependency-free), so this file is a RE-EXPORT of the package
// and nothing else. The generated vendor copy it used to carry was deleted with this swap — that was the plan's whole point
// (a one-line change at the seam).
export * from 'provident-electron/types'
export type { ModuleManifest as AppModuleManifest } from 'provident-electron/types'
