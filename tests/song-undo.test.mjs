import { test } from 'node:test'
import assert from 'node:assert/strict'
import { importApp } from './songmaker-src.mjs'

const { bus } = await importApp('data/EventBus')
const { History } = await importApp('history/History')
const { MidiData } = await importApp('midi/Data')

const history = new History()
const song = new MidiData()

const press = () => bus.emit('history:push', { type: 'start' })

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
