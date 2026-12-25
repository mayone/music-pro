import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { drawFrame, importApp } from './songmaker-src.mjs'
import { addNote, okInSettings, openPage, press, saveDisabled, slideTempo, typeTempo } from './songmaker-page.mjs'

const { MidiData } = await importApp('midi/Data')
const { SongOptions } = await importApp('data/SongOptions')

const options = new SongOptions()
const defaults = options.toJSON()
const song = new MidiData()
song.instrument.add(1, 57)
const midi = await song.encode(options).arrayBuffer()
let saved, stored

beforeEach((t) => {
  saved = []
  stored = defaults
  t.mock.method(globalThis, 'fetch', async (url, { body } = {}) => {
    if (url.endsWith('.mid')) return new Response(midi)
    if (url !== '/Song-Maker/save') return Response.json(stored)
    saved.push(JSON.parse(body.get('data')))
    return Response.json({ id: saved.length })
  })
})

const settled = () => new Promise((resolve) => setTimeout(resolve, 30))

async function save() {
  press('save-button')
  await settled()
}

async function saveNewSong() {
  await openPage()
  addNote(1)
  await save()
}

for (const [name, change, expected] of [
  ['tempo', () => typeTempo(90), { tempo: 90 }],
  ['tempo slider', () => slideTempo(100), { tempo: 240 }],
  ['length', () => okInSettings({ bars: 2 }), { bars: 2 }],
  ['scale', () => okInSettings({ scale: 'pentatonic' }), { scale: 'pentatonic' }],
]) {
  test(`the first change of the ${name} after a save is sent by the next Save`, async () => {
    await saveNewSong()
    change()
    await save()
    assert.deepEqual(saved, [defaults, { ...defaults, ...expected }])
  })
}

for (const [name, tempo, keepTempo] of [
  ['a typed tempo above the maximum', 240, () => typeTempo(300)],
  ['a slider step', 41, () => slideTempo(2)],
]) {
  test(`${name} that keeps the tempo at ${tempo} is not a change`, async () => {
    await openPage()
    addNote(1)
    typeTempo(tempo)
    await save()
    keepTempo()
    await save()
    assert.deepEqual(saved, [{ ...defaults, tempo }])
  })
}

test('an opened song is sent only after its tempo changes', async () => {
  stored = { ...defaults, tempo: 240 }
  await openPage('/songmaker/song/1')
  await settled()
  typeTempo(300)
  await save()
  assert.deepEqual(saved, [])
  typeTempo(90)
  await save()
  assert.deepEqual(saved, [{ ...defaults, tempo: 90 }])
})

test('OK in Settings without a change is not a change and not an undo step', async () => {
  await saveNewSong()
  okInSettings()
  await save()
  assert.equal(saved.length, 1)
  press('undo-button')
  assert.equal(window.location.pathname, '/songmaker/song/1')
  assert.ok(saveDisabled(), 'undo removed the only note')
})

test('undo of a settings change is a change', async () => {
  await saveNewSong()
  okInSettings({ bars: 2 })
  await save()
  press('undo-button')
  await save()
  assert.deepEqual(saved, [defaults, { ...defaults, bars: 2 }, defaults])
})

for (const restart of ['header-settings', 'reset-button']) {
  test(`Save stays disabled while the grid is empty, also after #${restart}`, async () => {
    await openPage()
    typeTempo(90)
    typeTempo(defaults.tempo)
    assert.ok(saveDisabled(), 'a new song')
    addNote(1)
    assert.ok(!saveDisabled(), 'a note')
    press(restart)
    assert.ok(saveDisabled(), 'after Restart')
    typeTempo(110)
    assert.ok(saveDisabled(), 'a new tempo after Restart')
  })
}

test('Back to a saved song leaves Save disabled until the next change', async () => {
  await saveNewSong()
  addNote(2)
  await save()
  window.location.pathname = '/songmaker/song/1'
  drawFrame()
  await settled()
  assert.ok(saveDisabled())
  typeTempo(90)
  await save()
  assert.deepEqual(saved.at(-1), { ...defaults, tempo: 90 })
})
