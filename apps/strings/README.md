# Strings

Strings requires Node.js 22.15 or later and pnpm to build (tested with Node.js 26 and pnpm 12).

## Build

1. `pnpm install` to install Tone.js
2. `pnpm build` to copy Tone.js into `dist/`

The files in `js/` are plain scripts. `index.html` loads them directly, so a change there needs no build.

## Run

1. `python3 -m http.server 9000` to serve this folder
2. Go to http://localhost:9000/

To host the app, serve `index.html`, `js/`, `dist/` and `audio/` from a web server.

## License

Modified from Google's Apache-2.0 code (see [LICENSE](LICENSE)). [CHANGES.md](CHANGES.md) lists the changed files. Some parts have other licenses; see [Licenses in the root README](../../README.md#licenses).
