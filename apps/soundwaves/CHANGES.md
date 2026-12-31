# Changes to Sound Waves

This folder is a modified version of [`soundwaves` from googlecreativelab/chrome-music-lab at `fd9aa84`](https://github.com/googlecreativelab/chrome-music-lab/tree/fd9aa84c7568b98f0c4a3ff6c742d98248bb14ed/soundwaves), licensed under the Apache License 2.0 (see `LICENSE`). Some parts have other licenses; see [Licenses in the root README](../../README.md#licenses).

Not kept: `third_party/`, which the npm packages replace, the old build files (`gulpfile.js`, `package-lock.json`), and files that nothing uses: `src/piano.js`, `src/js/keys.js`, `src/js/ios-shim.js`, `src/js/start-audio-context.js`, `src/js/color-frag.glsl`, `src/media/face-asleep.svg` and `src/media/face-awake.svg`.

The Music Pro contributors changed the files listed below. Some of the changes follow Google's code from the live site, downloaded on 2026-12-31. To see what changed in a file, compare it with the same file in the upstream folder above. The commits from before the move to `apps/` are in the [history of the old folder](https://github.com/mayone/music-pro/commits/main/chrome-music-lab/soundwaves). When you change another file that came from upstream, add it to this list.

## Changed files

- `README.md`
- `css/main.css` (upstream: `src/css/main.css`)
- `index.html` (upstream: `src/index.html`)
- `package.json`
- `src/js/dots-frag.glsl`
- `src/js/dots.js`
- `src/js/main.js`

`media/` was `src/media/` upstream; its files are unchanged.

## Files from other places

- `src/js/keyboard/` and `src/js/data/Colors.js`: from `chords/app/` in [the same upstream repository at `e54bb41`](https://github.com/googlecreativelab/chrome-music-lab/tree/e54bb41/chords/app). They are the readable source of `src/js/piano.js`, which they replace. We changed `Piano.js`, and the import paths in `Key.js`
- `src/js/Touchstart.js`: from the live site, changed so that a mouse click also closes the start screen
