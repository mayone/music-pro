import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export function packageFolder(file) {
  return /^.*[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+/.exec(file ?? '')?.[0]
}

export function licenseOf(folder) {
  const { name, version, license } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
  const file = readdirSync(folder).find((entry) => /^(licen[cs]e|copying)/i.test(entry))
  if (!file && typeof license !== 'string') throw new Error(`${name} ${version} has no license`)
  const text = file ? readFileSync(join(folder, file), 'utf8').trim() : `License in package.json: ${license}`
  return `${name} ${version}\n\n${text}\n`
}

export function bundledLicenses(filename) {
  return {
    apply(compiler) {
      const { Compilation, sources } = compiler.webpack
      compiler.hooks.thisCompilation.tap('bundledLicenses', (compilation) => {
        compilation.hooks.processAssets.tap({ name: 'bundledLicenses', stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL }, () => {
          const modules = [...compilation.modules].flatMap((module) => [...(module.modules ?? [module])])
          const folders = new Set(modules.map(({ resource }) => packageFolder(resource)).filter(Boolean))
          const licenses = [...folders].map(licenseOf).sort()
          compilation.emitAsset(filename, new sources.RawSource(licenses.join(`\n${'-'.repeat(80)}\n\n`)))
        })
      })
    },
  }
}
