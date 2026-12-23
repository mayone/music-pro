import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { importApp } from './songmaker-src.mjs'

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

beforeEach((t) => {
  events.length = 0
  answered[1] = answered[2] = Promise.resolve()
  t.mock.method(globalThis, 'fetch', async (url) => {
    const [, id, midi] = url.match(/\/(\d+)(\.mid)?$/)
    await answered[id]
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
