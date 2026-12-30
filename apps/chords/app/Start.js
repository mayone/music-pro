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

define(["tone"], function (Tone) {

	return function(){
		// touchstart cannot do the first unlock, but it resumes a paused context
		["touchstart", "mousedown", "touchend", "click"].forEach(function(type){
			window.addEventListener(type, function(){
				if (Tone.getContext().state !== "running"){
					Tone.getContext().resume();
				}
			});
		});
	};
});
