export default function heldNotes({ play, change, stop }) {
	const held = []

	return {
		press(note) {
			held.push(note)
			play(note)
		},
		release(note) {
			const sounding = held.at(-1)
			held.splice(held.lastIndexOf(note), 1)
			if (held.length === 0) stop()
			else if (held.at(-1) !== sounding) change(held.at(-1))
		},
		isHeld: (note) => held.includes(note),
	}
}
