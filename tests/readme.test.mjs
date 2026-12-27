import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { APPS } from '../scripts/apps.mjs'

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8')

test('the Apps table has a row for every app in APPS', () => {
  const folders = [...readme.matchAll(/^\| `apps\/([^`]+)` \|/gm)].map((match) => match[1])
  assert.deepEqual(APPS.filter(({ name }) => !folders.includes(name)), [])
})
