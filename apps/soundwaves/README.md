# Sound Waves

Sound Waves is an audio experiment that attempts to visualise the underlying properties of a sound wave.

![SoundWaves](./render.png)

The experiment uses [Tone.js](https://github.com/Tonejs/Tone.js) and WebGL.

It requires Node.js 22.15 or later and pnpm to build (tested with Node.js 26 and pnpm 12).

## Build

1. `pnpm install` to install all the dependencies
2. `pnpm build` to build the production code

## Run

1. `pnpm start` to run dev server locally
2. Go to http://localhost:9000/

To host the production build, serve `index.html`, `css/`, `media/` and `dist/` from a web server.

## License

Modified from Google's Apache-2.0 code (see [LICENSE](LICENSE)). [CHANGES.md](CHANGES.md) lists the changed files. Some parts have other licenses; see [Licenses in the root README](../../README.md#licenses).
