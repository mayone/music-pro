const STEP_SECONDS = 0.001

export default function risingTimes(now) {
	let last = -Infinity

	return () => last = Math.max(now(), last + STEP_SECONDS)
}
