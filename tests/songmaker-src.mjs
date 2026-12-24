import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'

const src = new URL('../apps/songmaker/src/', import.meta.url)

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith('.scss')) return { url: 'data:text/javascript,', shortCircuit: true }
    const file = new URL(`${specifier}.js`, specifier.startsWith('.') ? context.parentURL : src)
    if (file.href.startsWith(src.href) && existsSync(file)) return { url: file.href, format: 'module', shortCircuit: true }
    return nextResolve(specifier, context)
  },
})

globalThis.window = {
  innerWidth: 1280,
  location: { pathname: '/songmaker/' },
  history: {
    pushState(state, title, path) {
      window.location.pathname = path
    },
  },
}
let nextFrame
globalThis.requestAnimationFrame = (callback) => {
  nextFrame = callback
}

export const drawFrame = () => nextFrame(0)

export const importApp = (module) => import(module)
