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

			const Transport = Tone.getTransport();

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

			// Notes that are played while the audio is locked all sound at the moment it
			// unlocks, so keep only the last one
			var waitingNote = null;
			grid.onNote = function (note) {
				if (Tone.getContext().state === 'running') {
					player.tap(note);
				} else {
					waitingNote = note;
				}
			};

			Transport.on('stop', function () {
				grid.select(-1);
			});

			// Browsers unlock audio on touchend and click, not on touchstart. The grid
			// cancels its touches, so a tap on it never becomes a click
			['touchend', 'click'].forEach(function (type) {
				window.addEventListener(type, function () {
					if (Tone.getContext().state === 'running') {
						return;
					}
					Tone.getContext().resume().then(function () {
						if (waitingNote !== null) {
							player.tap(waitingNote);
							waitingNote = null;
						}
					});
				});
			});

			window.parent.postMessage('ready', '*');
		});
	});
