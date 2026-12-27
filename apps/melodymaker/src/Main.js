/**
 * Copyright 2016 Google Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

require(['domready', 'style/main.scss', 'grid/Grid', 'interface/Bottom', 'sound/Sequencer',
	'tone', 'sound/Player'],
	function (domReady, mainStyle, Grid, Bottom, Sequencer, Tone, Player) {
		domReady(function () {

			const Transport = Tone.Transport;

			window.parent.postMessage("loaded", "*");

			var grid = new Grid(document.body);
			var bottom = new Bottom(document.body);

			bottom.onDirection = function (dir) {
				grid.setDirection(dir);
			};

			var player = new Player();

			var seq = new Sequencer(function (time, step) {
				var notes = grid.select(step);
				player.play(notes, time);
			});

			grid.onNote = function (note) {
				player.tap(note);
			};

			Transport.on('stop', function () {
				grid.select(-1);
			});

			//send the ready message to the parent
			var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
			var isAndroid = /Android/.test(navigator.userAgent) && !window.MSStream;

			//full screen button on iOS
			if (isIOS || isAndroid) {
				// Tone.js fix audio context state on touch devices
				window.addEventListener('touchstart', function () {
					if (Tone.context.state !== 'running') {
						Tone.context.resume();
					}
				}, false);
			} else {
				document.documentElement.addEventListener('click', function () {
					if (Tone.context.state !== 'running') {
						Tone.context.resume();
					}
				}, false);
			}

			window.parent.postMessage('ready', '*');
		});
	});
