import { execFileSync, spawnSync } from 'node:child_process'
import { access, cp, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises'
import { dirname, join, normalize } from 'node:path'
import { APPS } from './apps.mjs'

export function pnpmVersionFrom(packageJson) {
  const match = /^pnpm@(\d+\.\d+\.\d+)(\+.+)?$/.exec(packageJson.packageManager ?? '')
  if (!match) throw new Error('package.json needs "packageManager": "pnpm@<version>"')
  return match[1]
}

export function runOrThrow(command, args, options) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.status === 0) return
  const reason = result.error?.message ?? (result.signal ? `killed by ${result.signal}` : `exit code ${result.status}`)
  throw new Error(`${command} ${args.join(' ')} failed in ${options.cwd}: ${reason}`)
}

function pnpmVersionIn(cwd) {
  return execFileSync('pnpm', ['--version'], { cwd, encoding: 'utf8' }).trim()
}

export function checkPnpm({ appsDir, apps, expected, versionIn = pnpmVersionIn, log = console.log }) {
  for (const { name } of apps) {
    // At the repo root pnpm switches itself to the packageManager version, so
    // check the pnpm that actually runs in each app folder.
    const actual = versionIn(join(appsDir, name))
    log(`pnpm ${actual} in apps/${name}`)
    if (actual !== expected) throw new Error(`pnpm ${actual} runs in apps/${name}, but package.json asks for pnpm ${expected}`)
  }
}

export function buildApps({ appsDir, apps, run = runOrThrow }) {
  for (const { name } of apps) {
    const cwd = join(appsDir, name)
    run('pnpm', ['install', '--frozen-lockfile'], { cwd })
    run('pnpm', ['build'], { cwd })
  }
}

export async function assemble({ appsDir, siteDir, outDir, apps }) {
  await rm(outDir, { recursive: true, force: true })
  await cp(siteDir, outDir, { recursive: true })
  for (const { name, copy } of apps) {
    for (const { from, to = from } of copy) {
      const source = join(appsDir, name, from)
      await access(source).catch(() => {
        throw new Error(`missing ${name}/${from}`)
      })
      const target = join(outDir, name, to)
      await mkdir(dirname(target), { recursive: true })
      await cp(source, target, { recursive: true })
    }
  }
}

export function filesLoadedBy(html, pagePath) {
  const page = new URL(pagePath, 'https://site.invalid')
  const tags = html.matchAll(/<(?:script|img|link)\b[^>]*?\s(?:src|href)=(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/g)
  return [...tags]
    .map(([, double, single, bare]) => new URL(double ?? single ?? bare, page))
    .filter(({ origin, pathname }) => origin === page.origin && !pathname.endsWith('/'))
    .map(({ pathname }) => decodeURIComponent(pathname.slice(1)))
}

export async function checkPages({ outDir, apps }) {
  const published = new Set(await readdir(outDir, { recursive: true }))
  const servedByHost = (file) => file.includes('/') && !published.has(file.split('/')[0])
  for (const { name } of apps) {
    const html = await readFile(join(outDir, name, 'index.html'), 'utf8')
    for (const file of filesLoadedBy(html, `/${name}/`)) {
      if (servedByHost(file)) continue
      if (!published.has(normalize(file))) throw new Error(`${name}/index.html loads ${file}, but it is not in out/`)
      if ((await stat(join(outDir, file))).size === 0) throw new Error(`${name}/index.html loads ${file}, but it is empty`)
    }
  }
}

export async function main({ root, apps = APPS, run, versionIn, log }) {
  const appsDir = join(root, 'apps')
  const expected = pnpmVersionFrom(JSON.parse(await readFile(join(root, 'package.json'), 'utf8')))
  checkPnpm({ appsDir, apps, expected, versionIn, log })
  buildApps({ appsDir, apps, run })
  const outDir = join(root, 'out')
  await assemble({ appsDir, siteDir: join(root, 'site'), outDir, apps })
  await checkPages({ outDir, apps })
}
