import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { importApp } from './songmaker-src.mjs'

const { TempoSlider } = await importApp('bottom/TempoSlider')
const { SongOptions } = await importApp('data/SongOptions')

class Element extends EventTarget {
  #value = ''
  style = {}
  classList = { add() {} }
  appendChild() {}
  select() {
    this.selected = true
  }
  get value() {
    return this.#value
  }
  set value(value) {
    this.#value = value === null ? '' : String(value)
  }
}
globalThis.document = { createElement: () => new Element() }

const sent = []
let control

beforeEach(() => {
  sent.length = 0
  control = new TempoSlider(new Element())
  control.on('change', (tempo) => sent.push(tempo))
})

function type(text) {
  control.tempoNumber.value = text
  control.tempoNumber.dispatchEvent(new Event('change'))
}

function slide(position) {
  control.slider.value = position
  control.slider.dispatchEvent(new Event('input'))
}

function open(tempo) {
  control.tempo = tempo
}

for (const [name, setTempo, tempo] of [
  ['a new song', () => {}, 120],
  ['a typed tempo', () => type('90'), 90],
  ['a typed tempo above the maximum', () => type('999'), 240],
  ['a typed tempo below the minimum', () => type('0'), 40],
  ['the slider', () => slide(100), 240],
  ['an opened song', () => open(75), 75],
]) {
  for (const text of ['', 'abc']) {
    test(`"${text}" in the tempo field goes back to the tempo of ${name} and sends nothing`, () => {
      setTempo()
      const position = control.slider.value
      sent.length = 0
      type(text)
      assert.equal(control.tempoNumber.value, String(tempo))
      assert.equal(control.slider.value, position)
      assert.deepEqual(sent, [])
    })
  }
}

test('a typed tempo, the slider and an opened song send their tempo', () => {
  type('90')
  slide(100)
  open(75)
  type('999')
  type('0')
  assert.deepEqual(sent, [90, 240, 75, 240, 40])
})

test('the tempo field selects its text on focus, so the next digits replace it', () => {
  control.tempoNumber.dispatchEvent(new Event('focus'))
  assert.equal(control.tempoNumber.selected, true)
})

test('a song stored without a tempo opens at the last tempo', () => {
  const options = new SongOptions()
  options.fromJSON({ tempo: 90 })
  options.fromJSON({ tempo: null })
  assert.equal(options.tempo, 90)
})
