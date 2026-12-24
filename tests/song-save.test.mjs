import { test } from 'node:test'
import assert from 'node:assert/strict'
import { importApp } from './songmaker-src.mjs'

const { Cloud } = await importApp('cloud/Cloud')
const { MidiData } = await importApp('midi/Data')
const { SongOptions } = await importApp('data/SongOptions')

const options = new SongOptions()
const midiData = new MidiData()
const savedSong = { success: true, id: 6050462171791360, url: 'https://musiclab.chromeexperiments.com/Song-Maker/song/6050462171791360' }

function startSave(t, answer) {
  window.location.pathname = '/songmaker/'
  t.mock.method(globalThis, 'fetch', answer)
  const cloud = new Cloud(options, midiData)
  const events = []
  cloud.emitter.on('save-success', (song) => events.push(['save-success', song]))
  cloud.emitter.on('save-error', () => events.push(['save-error']))
  return { events, finished: cloud.save() }
}

test('a good save reports the song and moves the address to it', async (t) => {
  const { events, finished } = startSave(t, async () => Response.json(savedSong))
  await finished
  assert.deepEqual(events, [['save-success', savedSong]])
  assert.equal(window.location.pathname, '/songmaker/song/6050462171791360')
})

const failures = {
  'a 500': async () => Response.json(savedSong, { status: 500 }),
  'a lost connection': async () => {
    throw new TypeError('Failed to fetch')
  },
  'a 200 with an HTML page': async () => new Response('<!doctype html><p>sorry</p>', { headers: { 'content-type': 'text/html' } }),
  'a 200 without a song id': async () => Response.json({ success: false }),
}

for (const [name, answer] of Object.entries(failures)) {
  test(`${name} reports a failed save and keeps the address`, async (t) => {
    const { events, finished } = startSave(t, answer)
    await finished
    assert.deepEqual(events, [['save-error']])
    assert.equal(window.location.pathname, '/songmaker/')
  })
}

test('a save without an answer fails after 30 seconds', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { events } = startSave(t, (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason))
  }))
  t.mock.timers.tick(29_999)
  await new Promise(setImmediate)
  assert.deepEqual(events, [])
  t.mock.timers.tick(1)
  await new Promise(setImmediate)
  assert.deepEqual(events, [['save-error']])
})
