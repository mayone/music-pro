
/********************************************************
Copyright 2016 Google Inc. All Rights Reserved.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

	http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*********************************************************/

import background from './dots'
import createContext from 'webgl-context'
import * as Tone from 'tone'
import math from './math'
import Piano from './keyboard/Piano'
import heldNotes from './held-notes.mjs'
import { ease, framesIn } from './frame-steps.mjs'
import risingTimes from './rising-times.mjs'
import Start from './Start'
import Touchstart from './Touchstart'

Start()
Touchstart()

let gl = createContext({ alpha: true, premultipliedAlpha: false })
let TWOPI = Math.PI * 2.0

// Tone.Master.mute = true

if (gl) {
	// IOS Shim
	window.parent.postMessage("loaded", "*");

	// Need some AA, so enable standard derivatives
	gl.getExtension('OES_standard_derivatives')

	// Alpha blending
	gl.enable(gl.BLEND);
	gl.blendEquation(gl.FUNC_ADD);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	// Get face assets
	let zoomOut = document.querySelector('#zoom-out'),
		zoomIn = document.querySelector('#zoom-in'),
		face = document.querySelector('#face')

	// faceAsleep.style.display = 'none'

	document.addEventListener('DOMContentLoaded', function () {
		face.style.visibility = 'initial'
		gl.canvas.className += ' active'
	})

	let isFocused = false

	face.onclick = () => isFocused = !isFocused

	// Add to DOM
	document.querySelector('#content').appendChild(gl.canvas)

	// Make some synths!
	let synth = new Tone.Synth({ oscillator: { type: "sine" } }).toDestination()
	//synth.frequency.value = 0.0

	let amplitude = 0,
		frequency = 0,
		size = 0,
		scale = 1.0,
		keyRatio = 0.8;

	// Define sizing function
	let resize = () => {

		// Position the face
		// face.style.width = window.innerWidth + 'px'
		// face.style.height = ( window.innerHeight * keyRatio ) + 'px'


		let view = [window.innerWidth, (window.innerHeight * keyRatio)]


		// set the height of the keys
		let keys = document.querySelectorAll('.key')
		if (keys) [].forEach.call(keys, (el) => el.style.height = (window.innerHeight * (1.0 - keyRatio)) + 'px')

		let pixelRatio = devicePixelRatio || 1

		gl.canvas.width = view[0] * pixelRatio
		gl.canvas.height = view[1] * pixelRatio
		gl.canvas.style.width = view[0] + 'px'
		gl.canvas.style.height = view[1] + 'px'


		gl.viewport(...getViewport())
	}


	let getViewport = () => {
		let pixelRatio = devicePixelRatio || 1
		let view = [window.innerWidth * pixelRatio, window.innerHeight * pixelRatio * keyRatio]
		size = Math.max(...view)
		let offset = view.map(d => (d - size) * 0.5)
		return [...offset, size, size]
	}

	window.addEventListener('resize', resize);

	let pOffset = 0.0,
		focus = 0.0
	let timeScale = 0.005
	// define the render loop
	function renderStep(t) {

		// Amplitude is a function of the envelope of the synth
		amplitude = math.map(synth.envelope._sig.getValueAtTime(synth.toSeconds()), 0, 0.3, 0, 1 / 25)
		// amplitude = math.map( synth.envelope.value, 0, 0.3, 0, 1/25 )
		amplitude = math.clamp(amplitude, 0, 1 / 25)


		// The frequency needs to be scaled down so it's possible to see. If it's any faster than 60Hz (the screen refresh rate, then you can't really see it)
		// frequency = frequency.value * 0.0005


		// Set the time frame

		// t - tom,e
		let now = t * timeScale
		let frames = framesIn((now - time) / timeScale)
		time = now
		// time = t * timeScale

		// console.log( synth.now()  )

		// Draw the dots
		focus = ease(focus, isFocused ? 1.0 : 0.0, frames)
		scale = ease(scale, isFocused ? 3.0 : 1.0, frames)
		pOffset = ease(pOffset, isFocused ? .5 : 0.0, frames)
		background(gl, time, frames, frequency, amplitude, 100.0, size, scale, focus, getViewport, pOffset, Math.abs(1.0 - focus) <= 0.01)


		// Add a little head wobble
		let displacement = Math.sin(time * 1.5) * 10.0 * math.normalize(synth.envelope.value, 0, 0.3)


		let pixelRatio = devicePixelRatio || 1

		zoomIn.style.display = isFocused ? 'none' : ''
		zoomOut.style.display = isFocused ? '' : 'none'


		// Set the next draw frame
		requestAnimationFrame(renderStep);
	}


	// Some platforms don't maintain AudioParam.value as a value, therfore it cannot be read
	// Below is a hack to read back the property

	// var StatefulTimelineSignal = function(){ Tone.TimelineSignal.apply(this, arguments)}
	// Tone.extend( StatefulTimelineSignal, Tone.TimelineSignal )


	// let signalVale = 0
	// Object.defineProperty( StatefulTimelineSignal.prototype, 'value', {
	// 	get: function () {
	// 	    return this._toUnits(this._param.value);
	// 	},
	// 	set: function (value) {
	// 	    var convertedVal = this._fromUnits(value);
	// 	    this._initial = convertedVal;
	// 	    this._param.value = convertedVal;
	// 	    signalVale = convertedValue
	// 	}
	// });

	// synth


	// Set the initial position
	let time = 0
	// let buttons = keys(( note ) => synth.triggerAttack( note ), () => synth.triggerRelease() )
	// render( buttons, document.body.querySelector( '#keys' ))

	let piano = new Piano(document.querySelector("#keys"));

	let showWave = (note) => frequency = Tone.Frequency(note) * 0.0005

	// Tone throws when two notes start at the same time, so each call gets a later one.
	let nextTime = risingTimes(() => Tone.now())

	let notes = heldNotes({
		play(note) {
			showWave(note)
			synth.triggerAttack(note, nextTime())
		},
		change(note) {
			showWave(note)
			synth.setNote(note, nextTime())
		},
		stop() {
			synth.triggerRelease(nextTime())
		},
	})

	piano.onkeydown = function (note) {
		try {
			piano.keyDown(note);
			notes.press(note)
		} catch (error) {
			console.log("error in piano.onkeydown", error);
		}
	};

	piano.onkeyup = function (note) {
		try {
			notes.release(note)
			if (!notes.isHeld(note)) piano.keyUp(note);
		} catch (error) {
			console.log("error in piano.onkeyup", error);
		}
	};

	// Pause app when browser is minimized or tab is changed
	document.addEventListener("visibilitychange", function () {
		if (document.visibilityState == "hidden") {
			piano.releaseAll();
		}
	});

	piano.setHighlightColor("#00b6ee");

	resize()

	requestAnimationFrame(renderStep)
} else {
	console.log('NO GL CONTEXT AVAILABLE')
}