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



define(["tone", "./Player"], function (Tone, Player) {
        const Sequence = Tone.Sequence;
        const Transport = Tone.getTransport();
	var Arp = function(delayTime, lowestNote, highestNote){

		this.delayTime = delayTime;

		/**
		 * The chords to play, each with its notes and start time
		 * @type {Array}
		 * @private
		 */
		this._chords = [];

		this.seq = new Sequence(this._tick.bind(this), [Infinity, 0, 1, 2], delayTime).start(0);
		this.seq.loop = false;

		this.player = new Player("audio/piano", lowestNote, highestNote, 3);
	};

	Arp.prototype.stop = function(){
		Transport.stop();
	};

	Arp.prototype.play = function(notes){
		if (Transport.state === "started"){
			Transport.ticks = 0;
		}
		this._chords.push({ notes: notes, start: Tone.now() });
		Transport.start();
	};

	Arp.prototype.load = function(cb){
		this.player.load();
		this.player.onload = cb;
	};

	Arp.prototype._tick = function(time, index){
		while (this._chords.length > 1 && this._chords[1].start <= time){
			this._chords.shift();
		}
		var notes = this._chords[0].notes;
		if (notes.length > index){
			if (this.player.loaded){
				this.player.triggerAttackRelease(notes[index], this.delayTime * 2.5, time);
			}
		}
	};

	return Arp;
});
