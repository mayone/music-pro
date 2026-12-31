import * as Tone from 'tone'

export default function Start() {
	// touchstart cannot do the first unlock, but it resumes a paused context
	["touchstart", "mousedown", "touchend", "click"].forEach((type) => {
		window.addEventListener(type, () => {
			if (Tone.getContext().state !== "running") {
				Tone.getContext().resume()
			}
		})
	})
}
