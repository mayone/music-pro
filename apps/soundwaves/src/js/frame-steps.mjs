const FRAME_MS = 1000 / 60

export const framesIn = (ms) => ms / FRAME_MS

export const ease = (from, to, frames) => from + (to - from) * (1 - Math.pow(0.9, frames))

export function wholePixels() {
	let rest = 0

	return (pixels) => {
		rest += pixels
		const step = Math.round(rest)
		rest -= step
		return step
	}
}
