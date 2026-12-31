import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'

const source = await readFile(new URL('../apps/chords/app/sound/Arp.js', import.meta.url), 'utf8')

const C_MAJOR = ['C4', 'E4', 'G4']
const D_MINOR = ['D4', 'F4', 'A4']
const E_MINOR = ['E4', 'G4', 'B4']

function startArp() {
  const clock = { now: 0 }
  const played = []
  const rewinds = []
  let runStep
  class Sequence {
    constructor(callback) {
      runStep = callback
    }
    start() {
      return this
    }
  }
  class Player {
    loaded = true
    triggerAttackRelease(note, duration, time) {
      played.push(`${note} at ${time}`)
    }
  }
  const transport = {
    state: 'stopped',
    set ticks(value) {
      rewinds.push(value)
    },
    start() {
      this.state = 'started'
    },
    stop() {
      this.state = 'stopped'
    },
  }
  const Tone = { Sequence, getTransport: () => transport, now: () => clock.now }
  let Arp
  runInNewContext(source, { define: (names, factory) => { Arp = factory(Tone, Player) } })
  const arp = new Arp(0.05, 'C4', 'G5')
  return {
    played,
    rewinds,
    transport,
    pressAt(time, notes) {
      clock.now = time
      arp.play(notes)
    },
    step: (time, index) => runStep(time, index),
  }
}

test('Chords plays the three notes of a chord in order', () => {
  const { played, pressAt, step } = startArp()
  pressAt(1, C_MAJOR)
  step(1, Infinity)
  step(1.05, 0)
  step(1.1, 1)
  step(1.15, 2)
  assert.deepEqual(played, ['C4 at 1.05', 'E4 at 1.1', 'G4 at 1.15'])
})

test('Chords starts the steps on the first press and starts them again on the next press', () => {
  const { played, rewinds, transport, pressAt, step } = startArp()
  pressAt(1, C_MAJOR)
  assert.equal(transport.state, 'started')
  assert.deepEqual(rewinds, [])
  step(1.05, 0)
  pressAt(2, D_MINOR)
  assert.equal(transport.state, 'started')
  assert.deepEqual(rewinds, [0])
  step(2.05, 0)
  assert.deepEqual(played, ['C4 at 1.05', 'D4 at 2.05'])
})

test('Chords plays a step that waits during a key change with the note of the old chord', () => {
  const { played, pressAt, step } = startArp()
  pressAt(1, C_MAJOR)
  step(1.05, 0)
  pressAt(1.12, D_MINOR)
  step(1.1, 1)
  step(1.17, 0)
  assert.deepEqual(played, ['C4 at 1.05', 'E4 at 1.1', 'D4 at 1.17'])
})

test('Chords keeps the old chord for a waiting step when two keys go down before it runs', () => {
  for (const secondPress of [1.06, 1.08]) {
    const { played, pressAt, step } = startArp()
    pressAt(1, C_MAJOR)
    pressAt(1.06, D_MINOR)
    pressAt(secondPress, E_MINOR)
    step(1.05, 0)
    step(1.13, 0)
    assert.deepEqual(played, ['C4 at 1.05', 'E4 at 1.13'])
  }
})

test('Chords plays a waiting step of the middle chord when three keys go down before it runs', () => {
  const { played, pressAt, step } = startArp()
  pressAt(1, C_MAJOR)
  pressAt(1.06, D_MINOR)
  pressAt(1.12, E_MINOR)
  step(1.05, 0)
  step(1.11, 0)
  step(1.17, 0)
  assert.deepEqual(played, ['C4 at 1.05', 'D4 at 1.11', 'E4 at 1.17'])
})
