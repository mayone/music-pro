# Changes to Strings

This folder is a modified version of [`harmonics & strings` from googlecreativelab/chrome-music-lab at `e54bb41`](https://github.com/googlecreativelab/chrome-music-lab/tree/e54bb41/harmonics%20%26%20strings), licensed under the Apache License 2.0 (see `LICENSE`). Some parts have other licenses; see [Licenses in the root README](../../README.md#licenses).

The upstream folder holds two experiments. This folder has only the files that Strings runs; the rest are in `apps/harmonics`, except `js/third-party/StartAudioContext.js`, which the live site no longer uses.

The Music Pro contributors changed the files listed below. Most of the changes under `js/` follow Google's code from the live site, downloaded on 2026-12-28. To see what changed in a file, compare it with the same file in the upstream folder above. When you change another file that came from upstream, add it to this list.

## Changed files

- `index.html`
- `js/Thread.js`
- `js/ThreadController.js`
- `js/ThreadGrabber.js`
- `js/index.js`

## Files from the live site that are not in the upstream folder

- `js/Touchstart.js`, changed so that a mouse click also closes the start screen
