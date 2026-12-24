import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { drawFrame, importApp } from './songmaker-src.mjs'

const { Cloud } = await importApp('cloud/Cloud')
const { AbstractInstrument } = await importApp('grid/AbstractInstrument')
const { MidiData } = await importApp('midi/Data')
const { SongOptions } = await importApp('data/SongOptions')

class Grid extends AbstractInstrument {
  rendererClass() {
    return class {
      updateSettings() {}
    }
  }
}

const options = new SongOptions()
const midiData = new MidiData()
const grid = new Grid(null, midiData.instrument)
const cloud = new Cloud(options, midiData)
const events = []

options.on('change', () => {
  events.push('settings')
  grid.reset({ cols: options.totalSubBeats, rows: options.totalNotes, rootNote: options.rootNote, scale: options.scale })
})
midiData.instrument.on('add', ({ time }) => events.push(`note ${time}`))
cloud.emitter.on('load-success', (id) => events.push(`opened ${id}`))

async function midiFile(notes) {
  const song = new MidiData()
  for (const [time, note] of notes) song.instrument.add(time, note)
  return song.encode(options).arrayBuffer()
}

const files = {
  1: await midiFile([[0, 48], [2, 52]]),
  2: await midiFile([[2, 55], [31, 71]]),
}
const answered = {}
const failing = new Set()
const requested = []

beforeEach((t) => {
  events.length = 0
  requested.length = 0
  failing.clear()
  answered[1] = answered[2] = answered.save = Promise.resolve()
  t.mock.method(globalThis, 'fetch', async (url) => {
    const [, id, midi] = url.match(/\/(\d+)(\.mid)?$/) ?? [, 'save']
    requested.push(id)
    await answered[id]
    if (failing.has(id)) return new Response('', { status: 500 })
    if (id === 'save') return Response.json({ id: 3 })
    return midi ? new Response(files[id]) : Response.json(new SongOptions().toJSON())
  })
})

function notesOnGrid() {
  const found = []
  for (let x = 0; x < grid.cols; x++) {
    for (let y = 0; y < grid.rows; y++) {
      if (grid.notes.get(x, y) !== undefined) found.push([x, grid.notes.get(x, y)])
    }
  }
  return found
}

test('the grid shows only the notes of the song that was opened last', async () => {
  await cloud.load('2')
  assert.deepEqual(notesOnGrid(), [[2, 55], [31, 71]])
  await cloud.load('1')
  assert.deepEqual(notesOnGrid(), [[0, 48], [2, 52]])
})

test('a song is reported as opened after its settings and notes are in place', async () => {
  await cloud.load('1')
  assert.deepEqual(events, ['settings', 'note 0', 'note 2', 'opened 1'])
})

test('a late answer for an older address does not replace the current song', async () => {
  let answer
  answered[2] = new Promise((resolve) => {
    answer = resolve
  })
  const older = cloud.load('2')
  await cloud.load('1')
  answer()
  await older
  assert.deepEqual(notesOnGrid(), [[0, 48], [2, 52]])
  assert.deepEqual(events, ['settings', 'note 0', 'note 2', 'opened 1'])
})

function holdAnswer(id) {
  let release
  answered[id] = new Promise((resolve) => {
    release = resolve
  })
  return release
}

async function openSongOne() {
  await cloud.load('1')
  cloud.url.setId('1')
  events.length = 0
  requested.length = 0
}

for (const [result, address] of [['fails', '/songmaker/song/1'], ['works', '/songmaker/song/3']]) {
  test(`Back during a save that ${result} keeps the song on the grid and its address`, async () => {
    await openSongOne()
    if (result === 'fails') failing.add('save')
    const release = holdAnswer('save')
    const saving = cloud.save()
    window.location.pathname = '/songmaker/song/2'
    drawFrame()
    release()
    await saving
    drawFrame()
    await new Promise(setImmediate)
    assert.deepEqual(requested, ['save'])
    assert.deepEqual(notesOnGrid(), [[0, 48], [2, 52]])
    assert.equal(window.location.pathname, address)
  })
}

test('Back after a save opens the song of the address', async () => {
  await openSongOne()
  await cloud.save()
  window.location.pathname = '/songmaker/song/2'
  drawFrame()
  await new Promise((resolve) => cloud.emitter.once('load-success', resolve))
  assert.deepEqual(notesOnGrid(), [[2, 55], [31, 71]])
})

test('a song that is still opening does not replace the song that is saved', async () => {
  await openSongOne()
  const release = holdAnswer('2')
  const opening = cloud.load('2')
  await cloud.save()
  release()
  await opening
  assert.deepEqual(notesOnGrid(), [[0, 48], [2, 52]])
  assert.equal(window.location.pathname, '/songmaker/song/3')
})

test('a late failure for an older address does not leave the current song', async () => {
  const { location } = window
  failing.add('2')
  const release = holdAnswer('2')
  const older = cloud.load('2')
  await cloud.load('1')
  release()
  await assert.rejects(older)
  const after = window.location
  window.location = location
  assert.equal(after, location)
})
