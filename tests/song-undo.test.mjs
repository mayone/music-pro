import { test } from 'node:test'
import assert from 'node:assert/strict'
import { importApp } from './songmaker-src.mjs'

const { bus } = await importApp('data/EventBus')
const { History } = await importApp('history/History')
const { MidiData } = await importApp('midi/Data')
const { SongOptions } = await importApp('data/SongOptions')

const options = new SongOptions()
const history = new History()
const song = new MidiData()

const press = () => bus.emit('history:push', { type: 'start' })

async function open(saved) {
  const file = new MidiData()
  for (const [time, note] of saved) file.instrument.add(time, note, 1, false)
  song.decode(await file.encode(options).arrayBuffer(), options)
}

function notes() {
  const found = []
  song.instrument.forEach(({ time, note }) => found.push([time, note]))
  return found.sort(([a], [b]) => a - b)
}

test('undo reports a change only when it changes the song', () => {
  assert.equal(history.undo(), false, 'an empty history')
  press()
  assert.equal(history.undo(), false, 'a press that changed no note')
  press()
  song.instrument.add(1, 57)
  assert.equal(history.undo(), true, 'a press that added a note')
  assert.deepEqual(notes(), [])
})

test('undo keeps the notes of an opened song', async () => {
  await open([[0, 48], [2, 52]])
  assert.equal(history.undo(), false)
  assert.deepEqual(notes(), [[0, 48], [2, 52]])
})

test('undo removes only the edits of an opened song', async () => {
  await open([[0, 48], [2, 52]])
  press()
  song.instrument.add(20, 59)
  assert.equal(history.undo(), true)
  assert.deepEqual(notes(), [[0, 48], [2, 52]])
  assert.equal(history.undo(), false)
  assert.deepEqual(notes(), [[0, 48], [2, 52]])
})

test('undo does not apply an edit of the previous song to the opened song', async () => {
  press()
  song.instrument.add(4, 55)
  await open([[0, 48], [4, 55]])
  assert.equal(history.undo(), false)
  assert.deepEqual(notes(), [[0, 48], [4, 55]])
})
