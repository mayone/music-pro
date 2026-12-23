# Changes to Piano Roll

This folder is a modified version of [`pianoroll` from googlecreativelab/chrome-music-lab at `fd9aa84`](https://github.com/googlecreativelab/chrome-music-lab/tree/fd9aa84c7568b98f0c4a3ff6c742d98248bb14ed/pianoroll), licensed under the Apache License 2.0 (see `LICENSE`). Some parts have other licenses; see [Licenses in the root README](../../README.md#licenses).

The Music Pro contributors changed the files listed below. The changes to the files under `app/` follow Google's code from the live site ([#18](https://github.com/mayone/music-pro/pull/18)). We then changed `app/interface/SoundSelection.js`, `app/mic/Overlay.js` and `app/sound/Player.js` again ([#20](https://github.com/mayone/music-pro/pull/20)). `app/Touchstart.js` is not in the list because upstream does not have it: it came from the live site in #18, and we changed it in #20. To see what changed in a file, compare it with the same file in the upstream folder above. The commits from before the move to `apps/` are in the [history of the old folder](https://github.com/mayone/music-pro/commits/main/chrome-music-lab/pianoroll). When you change another file that came from upstream, add it to this list.

## Changed files

- `README.md`
- `app/Main.js`
- `app/fileplayer/Player.js`
- `app/interface/Interface.js`
- `app/interface/Loader.js`
- `app/interface/Orientation.js`
- `app/interface/Overlay.js`
- `app/interface/PlayButton.js`
- `app/interface/SoundSelection.js`
- `app/mic/Microphone.js`
- `app/mic/Overlay.js`
- `app/mic/Waveform.js`
- `app/roll/Note.js`
- `app/roll/Roll.js`
- `app/roll/Score.js`
- `app/sound/Piano.js`
- `app/sound/Player.js`
- `app/sound/Synth.js`
- `index.html`
- `package.json`
- `style/interface.scss`
- `style/loading.scss`
- `style/main.scss`
- `style/mic.scss`
- `style/roll.scss`
- `webpack.config.js`
