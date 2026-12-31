import { test } from 'node:test'
import assert from 'node:assert/strict'
import heldNotes from '../apps/soundwaves/src/js/held-notes.mjs'

function startNotes() {
  const heard = []
  const notes = heldNotes({
    play: (note) => heard.push(`play ${note}`),
    change: (note) => heard.push(`change to ${note}`),
    stop: () => heard.push('stop'),
  })
  return { heard, notes }
}

test('Sound Waves stops when the only held key is released', () => {
  const { heard, notes } = startNotes()
  notes.press('C4')
  notes.release('C4')
  assert.deepEqual(heard, ['play C4', 'stop'])
})

test('Sound Waves goes back to the key that is still held', () => {
  const { heard, notes } = startNotes()
  notes.press('C4')
  notes.press('E4')
  notes.release('E4')
  assert.deepEqual(heard, ['play C4', 'play E4', 'change to C4'])
})

test('Sound Waves keeps the sounding note when an older key is released', () => {
  const { heard, notes } = startNotes()
  notes.press('C4')
  notes.press('E4')
  notes.release('C4')
  assert.deepEqual(heard, ['play C4', 'play E4'])
  notes.release('E4')
  assert.equal(heard.at(-1), 'stop')
})

test('Sound Waves holds a key until the last finger leaves it', () => {
  const { heard, notes } = startNotes()
  notes.press('C4')
  notes.press('C4')
  notes.release('C4')
  assert.equal(notes.isHeld('C4'), true)
  assert.deepEqual(heard, ['play C4', 'play C4'])
  notes.release('C4')
  assert.equal(notes.isHeld('C4'), false)
  assert.equal(heard.at(-1), 'stop')
})
