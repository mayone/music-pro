# Music Pro

Music experiments you can play in the browser. Adapted from Google Creative Lab's [Chrome Music Lab](https://musiclab.chromeexperiments.com). This is not an official Google product.

## Apps

| Folder | Experiment | Build | Source |
|---|---|---|---|
| `apps/songmaker` | Song Maker | pnpm + webpack | Restored from the live Song Maker site |
| `apps/arpeggios` | Arpeggios | pnpm + webpack | googlecreativelab/chrome-music-lab at `fd9aa84` |
| `apps/pianoroll` | Piano Roll | pnpm + webpack | googlecreativelab/chrome-music-lab at `fd9aa84`; the app code follows the live site since [#18](https://github.com/mayone/music-pro/pull/18) |
| `apps/melodymaker` | Melody Maker | pnpm + webpack | googlecreativelab/chrome-music-lab at `fd9aa84`; the app code follows the live site |
| `apps/harmonics` | Harmonics | pnpm, no bundler | googlecreativelab/chrome-music-lab at `e54bb41`, folder `harmonics & strings`; the app code follows the live site |
| `apps/strings` | Strings | pnpm, no bundler | googlecreativelab/chrome-music-lab at `e54bb41`, folder `harmonics & strings`; the app code follows the live site |
| `apps/chords` | Chords | pnpm + webpack | googlecreativelab/chrome-music-lab at `e54bb41`; the app code follows the live site |
| `apps/soundwaves` | Sound Waves | pnpm + webpack | googlecreativelab/chrome-music-lab at `fd9aa84`; the app code follows the live site |

Each app has its own `package.json`. All of them are listed in [`scripts/apps.mjs`](scripts/apps.mjs), are on the site and build with pnpm from their own lockfile. [#22](https://github.com/mayone/music-pro/issues/22) lists the experiments that may come next. To build and run an app, see the README in its folder.

### Arpeggios

An arpeggio is a chord played one note at a time. This experiment lets you play arpeggios in different patterns. Tap the wheel to explore major and minor chords.

### Chords

A basic chord has three notes. Press a key on the piano to hear the major or minor chord that starts on it.

### Harmonics

A string that vibrates makes many tones at once. The lowest one is the fundamental, and the others, the harmonics, vibrate 2, 3, 4 or more times as fast. Hold a wave to hear one of the first six.

### Melody Maker

Grids like this one are a common interface for creating melodies. Time moves left to right and pitch goes up to down. Tap to add notes, then use the buttons on the bottom to play and change your melody.

### Piano Roll

Originally, a piano roll was a roll of paper that you fed into a self-playing piano to make it play a piece. This experiment is inspired by piano rolls. You can watch the notes flow by, scrub it back and forth, and change the sounds.

### Sound Waves

Sounds travel through the air like waves through water – but a lot faster. The blue dots represent air molecules bouncing back and forth as sound travels through them. Tap the magnifying glass to zoom in and see a red line graphing the position of one molecule, tracing the shape of the wave.

### Strings

A shorter string vibrates faster and makes a higher note. The strings here are divided into halves, thirds, quarters and so on. Drag across them to pluck, or pull one slowly and let go.

## Build the site

The site needs Node.js 26 and pnpm 12.29.0. `pnpm build` at the repo root builds every app listed in `scripts/apps.mjs` and puts the whole site, with the landing page from `site/`, into `out/`. The build stops when an app page loads a file from this site that is missing from `out/` or empty. `pnpm test` runs the tests in `tests/`. GitHub Actions runs them on every pull request and on every push to `main`.

The Song Maker tests need the packages that `pnpm build` installs. Run `pnpm build` once before `pnpm test`.

## Licenses

- `apps/arpeggios`, `apps/melodymaker`: code from googlecreativelab/chrome-music-lab at `fd9aa84`, Apache License 2.0 (see `LICENSE` in each folder). We changed some of the files; `CHANGES.md` in each folder lists them. The libraries under `third_party/` keep their own licenses (MIT; see the license file or `package.json` in each one). The `examples/` and `test/` folders of `apps/arpeggios/third_party/Tone.js/` also contain other libraries with their own licenses, for example p5.js 0.4.8 (LGPL-2.1). `apps/arpeggios/audio/` and `apps/arpeggios/fonts/` were copied from the Chrome Music Lab site in [#15](https://github.com/mayone/music-pro/pull/15); their license has not been checked. The app code of `apps/melodymaker` follows the live site's code; all 12 JavaScript files there carry Google's Apache-2.0 header. `apps/melodymaker/fonts/` holds the same files as `apps/arpeggios/fonts/`.
- `apps/pianoroll`: based on Apache-2.0 code from googlecreativelab/chrome-music-lab at `fd9aa84` (see `apps/pianoroll/LICENSE`). `apps/pianoroll/CHANGES.md` lists the files we changed. Since [#18](https://github.com/mayone/music-pro/pull/18) the app code follows the live site's code, with fixes from [#20](https://github.com/mayone/music-pro/pull/20). 20 of the 22 JavaScript files under `app/` carry Google's Apache-2.0 header. `app/interface/Overlay.js` has no header, as in upstream. `app/Touchstart.js` came from the live site and carries no license notice. The 5 pieces in `apps/pianoroll/midi/` come from Mutopia (see `apps/pianoroll/midi/README.md`), which publishes each piece under CC BY-SA, CC BY or the public domain; the license of each piece has not been checked.
- `apps/harmonics`, `apps/strings`: based on Apache-2.0 code from googlecreativelab/chrome-music-lab at `e54bb41`, folder `harmonics & strings` (see `LICENSE` in each folder). `CHANGES.md` in each folder lists the files we changed. The code follows the live site's code, with our fixes for audio that does not start or stop. The JavaScript files in `apps/strings/js/` have no license header, as in upstream. `js/Touchstart.js` in both folders came from the live site, with one change, and carries no license notice. `dist/` holds a copy of Tone.js (MIT; see `dist/Tone.LICENSE.md`).
- `apps/chords`: based on Apache-2.0 code from googlecreativelab/chrome-music-lab at `e54bb41` (see `apps/chords/LICENSE`). `apps/chords/CHANGES.md` lists the files we changed. The app code follows the live site's code, with our fixes. `app/Touchstart.js` came from the live site, with one change, and carries no license notice. The 4 piano samples in `apps/chords/audio/` came from the Chrome Music Lab site and are the same files as in `apps/arpeggios/audio/piano/`. We looked for their source and license and did not find them.
- `apps/soundwaves`: based on Apache-2.0 code from googlecreativelab/chrome-music-lab at `fd9aa84` (see `apps/soundwaves/LICENSE`). `apps/soundwaves/CHANGES.md` lists the files we changed. The app code follows the live site's code, with our fixes. The piano in `src/js/keyboard/` and `src/js/data/` is the readable source of upstream's minified `piano.js`, from the `chords` folder at `e54bb41`. `src/js/Touchstart.js` came from the live site, with changes, and carries no license notice. The build writes the licenses of the bundled npm packages to `dist/licenses.txt`.
- `apps/songmaker`: no open-source license. The code was restored from the live Song Maker site; Song Maker is not in Google's open-source chrome-music-lab repository.

## Credits

Chords, Harmonics and Strings come from [googlecreativelab/chrome-music-lab at `e54bb41`](https://github.com/googlecreativelab/chrome-music-lab/tree/e54bb41). Arpeggios, Melody Maker, Piano Roll and Sound Waves come from [googlecreativelab/chrome-music-lab at `fd9aa84`](https://github.com/googlecreativelab/chrome-music-lab/tree/fd9aa84c7568b98f0c4a3ff6c742d98248bb14ed). Thanks to its collaborators [@tambien](https://github.com/tambien), [@ericrosenbaum](https://github.com/ericrosenbaum), [@theceremony](https://github.com/theceremony), [@marklundin](https://github.com/marklundin), [@alexanderchen](https://github.com/alexanderchen), [@borismus](https://github.com/borismus), [@bretmorris](https://github.com/bretmorris), [@gdenisov](https://github.com/gdenisov), [@jasonfarrell](https://github.com/jasonfarrell) and [@jennicheung](https://github.com/jennicheung).
