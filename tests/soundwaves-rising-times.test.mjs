import { test } from 'node:test'
import assert from 'node:assert/strict'
import risingTimes from '../apps/soundwaves/src/js/rising-times.mjs'

test('Sound Waves gives each note a later time while the audio clock stands still', () => {
  const next = risingTimes(() => 2)
  const times = [next(), next(), next()]
  assert.equal(times[0], 2)
  assert.ok(times[1] > times[0] && times[2] > times[1])
  assert.ok(times[2] - times[0] < 0.01)
})

test('Sound Waves follows the audio clock when it moves on', () => {
  let now = 1
  const next = risingTimes(() => now)
  next()
  now = 5
  assert.equal(next(), 5)
})
