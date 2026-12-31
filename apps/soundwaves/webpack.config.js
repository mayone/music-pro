const path = require('path');
const { bundledLicenses } = require('../../scripts/bundled-licenses.mjs');

module.exports = {
	entry: {
		"Main": "./src/js/main",
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
		filename: '[name].js'
	},
	resolve: {
		fallback: {
			// typedarray-pool needs it, and webpack does not add Node's modules by itself
			buffer: require.resolve('buffer/'),
		},
	},
	devServer: {
		static: {
			directory: path.join(__dirname, '/'),
			// Skip node_modules and dist: a watcher for each installed file makes the
			// server take tens of seconds to stop and crashes it under a low watcher
			// limit, and a build into dist/ would reload the page
			watch: {
				ignored: (filePath) => /^(node_modules|dist)([\\/]|$)/.test(path.relative(__dirname, filePath)),
			},
		},
		// index.html loads dist/Main.js, so serve the in-memory bundle there
		// instead of the files that an earlier build left in dist/
		devMiddleware: {
			publicPath: '/dist/',
		},
		compress: true,
		port: 9000,
	},
	plugins: [bundledLicenses('licenses.txt')],
	module: {
		rules: [
			{
				test: /\.glsl$/,
				type: 'asset/source',
			}
		]
	}
};
