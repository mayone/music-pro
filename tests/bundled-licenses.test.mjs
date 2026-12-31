import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { licenseOf, packageFolder } from '../scripts/bundled-licenses.mjs'

async function packageWith(t, files) {
  const folder = await mkdtemp(join(tmpdir(), 'music-pro-license-'))
  t.after(() => rm(folder, { recursive: true, force: true }))
  for (const [name, body] of Object.entries(files)) await writeFile(join(folder, name), body)
  return folder
}

test('packageFolder finds the package that a bundled file belongs to', () => {
  const store = '/repo/apps/x/node_modules/.pnpm'
  assert.equal(packageFolder(`${store}/tone@15.1.22/node_modules/tone/build/esm/index.js`), `${store}/tone@15.1.22/node_modules/tone`)
  assert.equal(packageFolder(`${store}/@babel+runtime@7.0.0/node_modules/@babel/runtime/helpers/x.js`), `${store}/@babel+runtime@7.0.0/node_modules/@babel/runtime`)
  assert.equal(packageFolder('/repo/apps/x/src/main.js'), undefined)
  assert.equal(packageFolder(undefined), undefined)
})

test('licenseOf copies the license file of a package', async (t) => {
  const folder = await packageWith(t, { 'package.json': '{"name":"a","version":"1.2.3","license":"MIT"}', 'LICENSE.md': 'Copyright A\n' })
  assert.equal(licenseOf(folder), 'a 1.2.3\n\nCopyright A\n')
})

test('licenseOf names the license when the package has no license file', async (t) => {
  const folder = await packageWith(t, { 'package.json': '{"name":"a","version":"1.2.3","license":"MIT"}' })
  assert.equal(licenseOf(folder), 'a 1.2.3\n\nLicense in package.json: MIT\n')
})

test('licenseOf fails for a package without any license', async (t) => {
  const folder = await packageWith(t, { 'package.json': '{"name":"a","version":"1.2.3"}' })
  assert.throws(() => licenseOf(folder), /a 1\.2\.3 has no license/)
})
