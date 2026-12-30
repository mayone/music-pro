# Changes to Chords

This folder is a modified version of [`chords` from googlecreativelab/chrome-music-lab at `e54bb41`](https://github.com/googlecreativelab/chrome-music-lab/tree/e54bb41/chords), licensed under the Apache License 2.0 (see `LICENSE`). Some parts have other licenses; see [Licenses in the root README](../../README.md#licenses).

Not copied: `third_party/Tone.js`, which npm's `tone` replaces, and 7 files that nothing uses: `app/interface/ChordLabel.js`, `app/interface/Loader.js`, `style/box.scss`, `style/chordlabel.scss`, `style/loading.scss`, `style/playbutton.scss` and `style/main.scss 2`.

The Music Pro contributors changed the files listed below. Some of the changes under `app/` follow Google's code from the live site, downloaded on 2026-12-30. To see what changed in a file, compare it with the same file in the upstream folder above. When you change another file that came from upstream, add it to this list.

## Changed files

- `README.md`
- `app/Main.js`
- `app/Start.js` (upstream: `app/StartiOS.js`)
- `app/interface/Piano.js`
- `app/interface/Toggle.js`
- `app/keyboard/Piano.js`
- `app/sound/Arp.js`
- `app/sound/Player.js`
- `index.html`
- `package.json`
- `style/keyboard.scss`
- `style/main.scss`
- `style/piano.scss`
- `style/toggle.scss`
- `style/toggleswitch.scss`
- `webpack.config.js`

## Removed files

- `app/Translation.js`: the two labels are in `app/interface/Toggle.js`, in English only

## Files from the live site that are not in the upstream folder

- `app/Touchstart.js`, changed so that a mouse click also closes the start screen
- `audio/piano/`
