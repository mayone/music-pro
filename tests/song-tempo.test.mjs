import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { importApp } from './songmaker-src.mjs'

const { TempoSlider } = await importApp('bottom/TempoSlider')
const { SongOptions } = await importApp('data/SongOptions')

class Element extends EventTarget {
  #value = ''
  #limits = {}
  style = {}
  classList = { add() {} }
  appendChild() {}
  selectionStart = 0
  selectionEnd = 0
  setSelectionRange(start, end) {
    this.selectionStart = start
    this.selectionEnd = end
  }
  select() {
    this.setSelectionRange(0, this.value.length)
  }
  get min() {
    return this.#limits.min
  }
  set min(min) {
    this.#limits.min = String(min)
  }
  get max() {
    return this.#limits.max
  }
  set max(max) {
    this.#limits.max = String(max)
  }
  get value() {
    return this.#value
  }
  set value(value) {
    this.#value = value === null ? '' : String(value)
    this.setSelectionRange(this.#value.length, this.#value.length)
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

function useField() {
  const field = control.tempoNumber
  const send = (type) => field.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { button: 0 }))
  let focused = false
  let pressedOnSelection = false
  const enter = () => {
    focused = true
    document.activeElement = field
    send('focus')
  }
  const press = (at) => {
    send('mousedown')
    if (!focused) enter()
    pressedOnSelection = field.selectionStart < field.selectionEnd && field.selectionStart <= at && at <= field.selectionEnd
    if (!pressedOnSelection) field.setSelectionRange(at, at)
  }
  const release = (at) => {
    if (send('mouseup') && pressedOnSelection) field.setSelectionRange(at, at)
  }
  const edit = (text) => {
    const { value, selectionStart, selectionEnd } = field
    field.value = value.slice(0, selectionStart) + text + value.slice(selectionEnd)
    field.setSelectionRange(selectionStart + text.length, selectionStart + text.length)
    send('input')
  }
  return {
    enter,
    pressTab() {
      field.select()
      enter()
    },
    press,
    click(at) {
      press(at)
      release(at)
    },
    drag(from, to) {
      press(from)
      if (!pressedOnSelection) field.setSelectionRange(Math.min(from, to), Math.max(from, to))
      release(to)
    },
    type(digits) {
      for (const digit of digits) edit(digit)
      return field.value
    },
    clear() {
      field.select()
      edit('')
    },
    switchTab({ sendsChange }) {
      if (sendsChange) send('change')
      send('blur')
      enter()
    },
  }
}

test('digits typed after the first click replace the tempo', () => {
  const field = useField()
  field.click(2)
  assert.equal(field.type('90'), '90')
})

test('a second click places the cursor', () => {
  const field = useField()
  field.click(3)
  field.click(2)
  assert.equal(field.type('5'), '1250')
})

test('a click after typing places the cursor', () => {
  const field = useField()
  field.pressTab()
  field.type('90')
  field.click(1)
  assert.equal(field.type('5'), '950')
})

for (const [name, from, to, digits, expected] of [
  ['right to left over the tempo', 3, 0, '90', '90'],
  ['left to right over the tempo', 0, 3, '90', '90'],
  ['right to left over the last digit', 3, 2, '5', '125'],
  ['left to right over the last digit', 2, 3, '5', '125'],
]) {
  test(`a drag ${name} selects what it covers`, () => {
    const field = useField()
    field.drag(from, to)
    assert.equal(field.type(digits), expected)
  })
}

for (const [name, comeBack] of [
  ['', () => {}],
  [' and a click', (field) => field.click(3)],
]) {
  test(`digits typed after each return from another tab${name} replace the tempo`, () => {
    const field = useField()
    field.click(3)
    for (const digits of ['90', '75']) {
      field.clear()
      field.switchTab({ sendsChange: true })
      comeBack(field)
      assert.equal(field.type(digits), digits)
    }
  })

  test(`a half-typed tempo is kept after a return${name} in a browser that sends no change event`, () => {
    const field = useField()
    field.click(3)
    field.type('9')
    field.switchTab({ sendsChange: false })
    comeBack(field)
    assert.equal(field.type('0'), '90')
  })
}

test('a press that ends outside the field does not make the next click select the tempo', () => {
  const field = useField()
  field.press(3)
  field.click(2)
  assert.equal(field.type('5'), '1250')
})

test('a press that ends outside the field does not change what a return from another tab selects', () => {
  const field = useField()
  field.press(3)
  field.clear()
  field.switchTab({ sendsChange: true })
  assert.equal(field.type('90'), '90')
})

for (const [name, comeBack] of [
  ['', () => {}],
  [' and a click', (field) => field.click(2)],
]) {
  test(`a return from another tab${name} keeps the cursor in a tempo that did not change`, () => {
    const field = useField()
    field.click(3)
    field.click(2)
    const { selectionStart, selectionEnd } = control.tempoNumber
    field.switchTab({ sendsChange: false })
    comeBack(field)
    assert.deepEqual([selectionStart, selectionEnd], [2, 2])
    assert.equal(field.type('5'), '1250')
  })
}

test('the first click after the Tab key places the cursor', () => {
  const field = useField()
  field.pressTab()
  field.click(2)
  assert.equal(field.type('5'), '1250')
})

for (const [name, text] of [['with a leading zero', '0090'], ['above the maximum', '999'], ['below the minimum', '0']]) {
  test(`the first click selects a tempo that was typed ${name}`, () => {
    type(text)
    const field = useField()
    field.click(2)
    assert.equal(field.type('75'), '75')
  })
}

test('a song stored without a tempo opens at the last tempo', () => {
  const options = new SongOptions()
  options.fromJSON({ tempo: 90 })
  options.fromJSON({ tempo: null })
  assert.equal(options.tempo, 90)
})
