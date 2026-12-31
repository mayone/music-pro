import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { access, chmod, cp, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { APPS } from '../scripts/apps.mjs'
import { assemble, buildApps, checkPages, checkPnpm, filesLoadedBy, main, pnpmVersionFrom, runOrThrow } from '../scripts/site-build.mjs'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

const SAMPLE_APPS = [
  { name: 'whole', copy: [{ from: 'dist', to: '.' }] },
  { name: 'parts', copy: [{ from: 'index.html' }, { from: 'dist' }, { from: 'audio' }, { from: 'LICENSE' }] },
]

const NOT_NEEDED_ONLINE = [
  'app', 'src', 'style', 'fonts', 'images', 'third_party', 'patches', 'node_modules',
  'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'webpack.config.js', 'README.md', 'CHANGES.md', 'render.png',
]

const PAGE_COMES_FROM_BUILD = ['songmaker']

async function exists(path) {
  return access(path).then(() => true, () => false)
}

async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), 'music-pro-build-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

async function fixture(t) {
  const root = await tempDir(t)
  const files = {
    'package.json': JSON.stringify({ packageManager: 'pnpm@12.29.0' }),
    'apps/whole/dist/index.html': 'whole',
    'apps/whole/dist/build/main.js': '',
    'apps/parts/index.html': 'parts',
    'apps/parts/dist/build/Main.js': '',
    'apps/parts/audio/a.mp3': '',
    'apps/parts/LICENSE': '',
    'apps/parts/node_modules/x.js': '',
    'site/index.html': 'landing',
  }
  for (const [path, body] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true })
    await writeFile(join(root, path), body)
  }
  return { root, dirs: { appsDir: join(root, 'apps'), siteDir: join(root, 'site'), outDir: join(root, 'out'), apps: SAMPLE_APPS } }
}

test('pnpmVersionFrom reads the pnpm version', () => {
  assert.equal(pnpmVersionFrom({ packageManager: 'pnpm@12.29.0' }), '12.29.0')
})

test('pnpmVersionFrom reads the pnpm version in front of an integrity hash', () => {
  assert.equal(pnpmVersionFrom({ packageManager: 'pnpm@12.29.0+sha512.abc123' }), '12.29.0')
})

test('pnpmVersionFrom rejects a package.json without packageManager', () => {
  assert.throws(() => pnpmVersionFrom({}))
})

test('pnpmVersionFrom rejects another package manager and a version range', () => {
  for (const packageManager of ['yarn@4.0.0', 'pnpm@12', 'pnpm@^12.29.0', 'pnpm@12.29.0sha512.abc']) {
    assert.throws(() => pnpmVersionFrom({ packageManager }), packageManager)
  }
})

test('runOrThrow returns when the command succeeds', () => {
  runOrThrow(process.execPath, ['-e', ''], { cwd: repoRoot })
})

test('runOrThrow reports the exit code of a failed command', () => {
  assert.throws(() => runOrThrow(process.execPath, ['-e', 'process.exit(3)'], { cwd: repoRoot }), /exit code 3/)
})

test('runOrThrow reports a command that is not installed', () => {
  assert.throws(() => runOrThrow('music-pro-no-such-command', ['build'], { cwd: repoRoot }), /ENOENT/)
})

test('runOrThrow reports the signal that killed the command', () => {
  assert.throws(() => runOrThrow(process.execPath, ['-e', 'process.kill(process.pid, "SIGTERM")'], { cwd: repoRoot }), /: killed by SIGTERM$/)
})

test('checkPnpm asks for the pnpm version in each app folder', () => {
  const asked = []
  checkPnpm({ appsDir: '/repo/apps', apps: SAMPLE_APPS, expected: '12.29.0', versionIn: (cwd) => (asked.push(cwd), '12.29.0'), log: () => {} })
  assert.deepEqual(asked, ['/repo/apps/whole', '/repo/apps/parts'])
})

test('checkPnpm fails when another pnpm runs in an app folder', () => {
  const versionIn = (cwd) => (cwd.endsWith('parts') ? '11.0.0' : '12.29.0')
  assert.throws(
    () => checkPnpm({ appsDir: '/repo/apps', apps: SAMPLE_APPS, expected: '12.29.0', versionIn, log: () => {} }),
    /pnpm 11\.0\.0 runs in apps\/parts, but package\.json asks for pnpm 12\.29\.0/,
  )
})

function publishedPath(copy, source) {
  const entry = copy.find(({ from }) => from === source)
  return entry && (entry.to ?? entry.from)
}

test('every app publishes its page and its build', () => {
  for (const { name, copy } of APPS) {
    const published = ['index.html', 'dist'].map((path) => publishedPath(copy, path))
    assert.deepEqual(published, PAGE_COMES_FROM_BUILD.includes(name) ? [undefined, '.'] : ['index.html', 'dist'], name)
  }
})

test('every file and folder of an app is published or listed as not needed online', async () => {
  for (const { name, copy } of APPS) {
    if (PAGE_COMES_FROM_BUILD.includes(name)) continue
    const entries = (await readdir(join(repoRoot, 'apps', name))).filter((entry) => !entry.startsWith('.'))
    const forgotten = entries.filter((entry) => publishedPath(copy, entry) !== entry && !NOT_NEEDED_ONLINE.includes(entry))
    assert.deepEqual(forgotten, [], name)
  }
})

test('every path an app copies is needed online, and exists unless the build makes it', async () => {
  for (const { name, copy } of APPS) {
    for (const { from } of copy) {
      assert.ok(!NOT_NEEDED_ONLINE.includes(from), `${name}/${from}`)
      if (from !== 'dist') assert.ok(await exists(join(repoRoot, 'apps', name, from)), `${name}/${from}`)
    }
  }
})

test('every app has a LICENSE, except Song Maker', async () => {
  for (const { name } of APPS) {
    assert.equal(await exists(join(repoRoot, 'apps', name, 'LICENSE')), name !== 'songmaker', name)
  }
})

test('every app that has a LICENSE ships it at /<app>/LICENSE', async () => {
  const appsDir = join(repoRoot, 'apps')
  for (const { name, copy } of APPS) {
    const ships = copy.some(({ from, to = from }) => from === 'LICENSE' && to === 'LICENSE')
    assert.equal(ships, await exists(join(appsDir, name, 'LICENSE')), name)
  }
})

test('Song Maker is built for /songmaker/', async () => {
  const config = await readFile(join(repoRoot, 'apps/songmaker/webpack.config.js'), 'utf8')
  assert.deepEqual(config.match(/publicPath:.*/g), ["publicPath: '/songmaker/',"])
})

test('assemble puts the site and what each app page loads into out/', async (t) => {
  const { root, dirs } = await fixture(t)
  await assemble(dirs)
  assert.equal(await readFile(join(root, 'out/index.html'), 'utf8'), 'landing')
  assert.equal(await readFile(join(root, 'out/whole/index.html'), 'utf8'), 'whole')
  assert.equal(await readFile(join(root, 'out/parts/index.html'), 'utf8'), 'parts')
  for (const path of ['out/whole/build/main.js', 'out/parts/dist/build/Main.js', 'out/parts/audio/a.mp3', 'out/parts/LICENSE']) {
    assert.ok(await exists(join(root, path)), path)
  }
  for (const path of ['out/parts/node_modules', 'out/whole/dist']) {
    assert.ok(!(await exists(join(root, path))), path)
  }
})

test('assemble removes files from an earlier build', async (t) => {
  const { root, dirs } = await fixture(t)
  await mkdir(join(root, 'out'), { recursive: true })
  await writeFile(join(root, 'out/stale.txt'), '')
  await assemble(dirs)
  assert.ok(!(await exists(join(root, 'out/stale.txt'))))
})

test('assemble fails when a listed path is missing', async (t) => {
  const { root, dirs } = await fixture(t)
  await rm(join(root, 'apps/parts/audio'), { recursive: true })
  await assert.rejects(assemble(dirs), /parts\/audio/)
})

test('filesLoadedBy lists the scripts, styles and pictures from this site', () => {
  const html = `
    <base href="/app/"><a href="../other/">Other</a>
    <link href="https://fonts.googleapis.com/css?family=Poppins" rel="stylesheet">
    <link rel="stylesheet" href="./style.css?v=2">
    <script src='dist/Main.js'></script><script defer src=dist/vendor.js></script>
    <img alt="" src="/site%20picture.svg">`
  assert.deepEqual(filesLoadedBy(html, '/app/'), ['app/style.css', 'app/dist/Main.js', 'app/dist/vendor.js', 'site picture.svg'])
})

test('filesLoadedBy leaves out links to pages', () => {
  const html = `
    <link rel="canonical" href="/app/"><link rel="home" href="/">
    <link rel="alternate" hreflang="zh-Hant" href="?lang=zh"><link rel="icon" href="icon.png">`
  assert.deepEqual(filesLoadedBy(html, '/app/'), ['app/icon.png'])
})

async function pageThatLoads(t, script, body) {
  const { root, dirs } = await fixture(t)
  await writeFile(join(root, 'apps/parts/index.html'), `<script src="${script}"></script>`)
  await writeFile(join(root, 'apps/parts/dist/build/Main.js'), body)
  await assemble(dirs)
  return dirs
}

test('checkPages accepts a page when the script it loads is published', async (t) => {
  await checkPages(await pageThatLoads(t, './dist/build/Main.js', 'start()'))
})

test('checkPages rejects a page that loads a script with another name or letter case', async (t) => {
  for (const script of ['dist/build/Bundle.js', 'dist/build/main.js']) {
    const dirs = await pageThatLoads(t, script, 'start()')
    await assert.rejects(checkPages(dirs), new RegExp(`parts/index\\.html loads parts/${script}, but it is not in out/`))
  }
})

test('checkPages accepts a script that the host serves from a folder outside the site', async (t) => {
  for (const script of ['/_vercel/insights/script.js', '/a1b2c3d4e5f6/script.js']) {
    await checkPages(await pageThatLoads(t, script, 'start()'))
  }
})

test('checkPages rejects a missing file at the site root or in another app', async (t) => {
  for (const script of ['gone.js', 'parts/gone.js', 'whole/gone.js']) {
    const dirs = await pageThatLoads(t, `/${script}`, 'start()')
    await assert.rejects(checkPages(dirs), new RegExp(`loads ${script}, but it is not in out/`))
  }
})

test('checkPages rejects a page that loads an empty script', async (t) => {
  await assert.rejects(checkPages(await pageThatLoads(t, 'dist/build/Main.js', '')), /Main\.js, but it is empty/)
})

test('main stops when a page loads a file that the build did not make', async (t) => {
  const { root } = await fixture(t)
  await writeFile(join(root, 'apps/parts/index.html'), '<script src="dist/Gone.js"></script>')
  await assert.rejects(main({ root, apps: SAMPLE_APPS, versionIn: () => '12.29.0', run: () => {}, log: () => {} }), /loads parts\/dist\/Gone\.js/)
})

test('Chords has every piano sample that it plays, and none is empty', async () => {
  const app = join(repoRoot, 'apps/chords')
  const [, folder] = /new Player\("([^"]+)"/.exec(await readFile(join(app, 'app/sound/Arp.js'), 'utf8'))
  const player = await readFile(join(app, 'app/sound/Player.js'), 'utf8')
  const played = [...player.matchAll(/'([^']+\.mp3)'/g)].map(([, file]) => file)
  assert.equal(played.length, 4)
  const samples = await readdir(join(app, folder))
  for (const file of played) {
    assert.ok(samples.includes(file), file)
    assert.ok((await stat(join(app, folder, file))).size > 0, `${file} is empty`)
  }
})

test('buildApps installs from the lockfile, then builds, in each app folder', () => {
  const calls = []
  buildApps({ appsDir: '/repo/apps', apps: SAMPLE_APPS, run: (command, args, { cwd }) => calls.push([command, args, cwd]) })
  assert.deepEqual(calls, [
    ['pnpm', ['install', '--frozen-lockfile'], '/repo/apps/whole'],
    ['pnpm', ['build'], '/repo/apps/whole'],
    ['pnpm', ['install', '--frozen-lockfile'], '/repo/apps/parts'],
    ['pnpm', ['build'], '/repo/apps/parts'],
  ])
})

test('main checks pnpm, builds every app, then assembles out/', async (t) => {
  const { root } = await fixture(t)
  const steps = []
  await main({
    root,
    apps: SAMPLE_APPS,
    versionIn: (cwd) => (steps.push(`version ${cwd.slice(root.length)}`), '12.29.0'),
    run: (command, args, { cwd }) => steps.push(`${command} ${args[0]} ${cwd.slice(root.length)}`),
    log: () => {},
  })
  assert.deepEqual(steps, [
    'version /apps/whole', 'version /apps/parts',
    'pnpm install /apps/whole', 'pnpm build /apps/whole',
    'pnpm install /apps/parts', 'pnpm build /apps/parts',
  ])
  assert.equal(await readFile(join(root, 'out/parts/index.html'), 'utf8'), 'parts')
})

test('main builds every app in APPS when it gets no list', async (t) => {
  const { root } = await fixture(t)
  const built = new Set()
  const run = (command, args, { cwd }) => built.add(cwd)
  await assert.rejects(main({ root, versionIn: () => '12.29.0', run, log: () => {} }), /missing/)
  assert.deepEqual([...built], APPS.map(({ name }) => join(root, 'apps', name)))
})

test('main builds nothing when the wrong pnpm runs', async (t) => {
  const { root } = await fixture(t)
  const runs = []
  await assert.rejects(main({ root, apps: SAMPLE_APPS, versionIn: () => '11.0.0', run: (...call) => runs.push(call), log: () => {} }), /asks for pnpm 12\.29\.0/)
  assert.deepEqual(runs, [])
  assert.ok(!(await exists(join(root, 'out'))))
})

test('node scripts/build.mjs runs the build and stops at a wrong pnpm', async (t) => {
  const { root } = await fixture(t)
  const [firstApp] = APPS
  await mkdir(join(root, 'apps', firstApp.name), { recursive: true })
  for (const path of ['scripts', 'package.json']) await cp(join(repoRoot, path), join(root, path), { recursive: true })
  const bin = await tempDir(t)
  await writeFile(join(bin, 'pnpm'), '#!/bin/sh\necho 0.0.0\n')
  await chmod(join(bin, 'pnpm'), 0o755)
  const result = spawnSync(process.execPath, [join(root, 'scripts/build.mjs')], { env: { PATH: bin }, encoding: 'utf8' })
  assert.equal(result.status, 1)
  assert.match(result.stderr, new RegExp(`pnpm 0\\.0\\.0 runs in apps/${firstApp.name}, but package\\.json asks for pnpm \\d+\\.\\d+\\.\\d+`))
  assert.ok(!(await exists(join(root, 'out'))))
})
