import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { APPS } from '../scripts/apps.mjs'

const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8')

test('has one card for every app in APPS and no other card', () => {
  const links = [...html.matchAll(/<a class="app" href="([^"]*)">/g)].map((match) => match[1])
  assert.deepEqual(links.sort(), APPS.map(({ name }) => `/${name}/`).sort())
})

test('says it is not an official Google product and links the original', () => {
  assert.ok(html.includes('This is not an official Google product.'))
  assert.ok(html.includes('href="https://musiclab.chromeexperiments.com"'))
})

test('links the source code and the licenses', () => {
  assert.ok(html.includes('href="https://github.com/mayone/music-pro"'))
  assert.ok(html.includes('href="https://github.com/mayone/music-pro#licenses"'))
})

test('is in English', () => assert.ok(html.includes('<html lang="en">')))
