import { EventEmitter } from 'node:events'
import { registerHooks } from 'node:module'
import { importApp } from './songmaker-src.mjs'

const standIns = ['grid/Grid', 'input/Manager', 'keyboard/Keyboard', 'mic/Microphone', 'modal/Loading', 'modal/StartSong', 'modal/Share', 'functions/WindowFocus']

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith('.html')) return { url: 'data:text/javascript,export default ""', shortCircuit: true }
    const isAudio = ['tone', './Track'].includes(specifier) && /\/(bottom\/Bottom|sound\/Sound)\.js$/.test(context.parentURL)
    if (isAudio || standIns.includes(specifier)) return { url: import.meta.url, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})
EventEmitter.defaultMaxListeners = Infinity

const anything = new Proxy(function () {}, {
  get: (target, key) => (key === Symbol.toPrimitive ? () => 0 : anything),
  apply: () => anything,
  construct: () => anything,
})
export { anything as Keyboard, anything as Microphone, anything as LoadingModal, anything as ShareModal, anything as WindowFocus }
export { anything as Transport, anything as SoundTrack, anything as Compressor, anything as Gain, anything as Offline, anything as Oscillator }
export { anything as Player, anything as Synth, anything as Time, anything as context, anything as getDestination, anything as now }

let notes, input, dialog
export function Grid(container, options, midiData) {
  notes = midiData
  return anything
}
export class InputManager extends EventEmitter {
  selector = anything
  registerInstrument() {
    input = this
  }
}
export class StartSongModal extends EventEmitter {
  constructor(options) {
    super()
    this.options = options.toJSON()
    dialog = this
  }
}

class Element extends EventTarget {
  #value = ''
  style = {}
  classList = { add() {}, remove() {} }
  get value() {
    return this.#value
  }
  set value(value) {
    this.#value = String(value)
  }
  appendChild() {}
  setAttribute() {}
  removeAttribute(name) {
    delete this[name]
  }
}
const elements = []
const find = (key, value) => elements.findLast((element) => element[key] === value)
window.addEventListener = () => {}
globalThis.Image = Element
globalThis.document = {
  body: new Element(),
  createElement: () => elements[elements.push(new Element()) - 1],
}

let pages = 0
export async function openPage(path = '/songmaker/') {
  window.location.pathname = path
  await importApp(`Main.js?page=${(pages += 1)}`)
}
export const saveDisabled = () => Boolean(find('id', 'save-button').disabled)
export function press(id) {
  const button = find('id', id)
  if (!button.disabled) button.dispatchEvent(new Event('click'))
}
export function addNote(time) {
  notes.instrument.add(time, 57)
  input.emit('song-changed')
}
function enter(control, value, event) {
  control.value = value
  control.dispatchEvent(new Event(event))
}
export const typeTempo = (tempo) => enter(find('name', 'tempo'), tempo, 'change')
export const slideTempo = (position) => enter(find('type', 'range'), position, 'input')
export function okInSettings(change) {
  press('settings-button')
  dialog.emit('options', { ...dialog.options, ...change })
  dialog.emit('cancel')
}
