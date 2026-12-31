import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ease, framesIn, wholePixels } from '../apps/soundwaves/src/js/frame-steps.mjs'

const oneSecondAt = (hz) => Array.from({ length: hz }, () => framesIn(1000 / hz))
const isNear = (actual, expected, limit) => assert.ok(Math.abs(actual - expected) <= limit, `${actual} is not near ${expected}`)

test('the Sound Waves zoom moves a tenth of the way in a 60 Hz frame', () => {
  isNear(ease(1, 3, framesIn(1000 / 60)), 1.2, 1e-9)
})

test('the Sound Waves zoom takes the same time at every refresh rate', () => {
  const after100ms = (hz) => oneSecondAt(hz).slice(0, hz / 10).reduce((scale, frames) => ease(scale, 3, frames), 1)
  for (const hz of [30, 120, 240]) isNear(after100ms(hz), after100ms(60), 1e-9)
})

test('the Sound Waves trail moves the same distance at every refresh rate, in whole pixels', () => {
  for (const hz of [30, 60, 120, 144, 240]) {
    const step = wholePixels()
    const steps = oneSecondAt(hz).map((frames) => step(6 * frames))
    assert.ok(steps.every(Number.isInteger), `${hz} Hz`)
    isNear(steps.reduce((sum, pixels) => sum + pixels, 0), 360, 1)
  }
})
