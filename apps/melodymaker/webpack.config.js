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

const path = require('path');

module.exports = {
	entry: {
		"Main": "./src/Main",
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
		filename: '[name].js'
	},
	resolve: {
		alias: {
			style: path.resolve(__dirname, 'style/')
		},
		modules: ["style", "src", "node_modules"],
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
	module: {
		rules: [
			{
				test: /\.s[ac]ss$/i,
				use: [
					// Creates `style` nodes from JS strings
					"style-loader",
					// Translates CSS into CommonJS
					"css-loader",
					// Compiles Sass to CSS
					"sass-loader",
				],
			},
			{
				test: /\.png$/,
				type: "asset/inline",
			},
			{
				// The icon font that style/icons.scss loads
				test: /\.(eot|ttf|woff)$/,
				type: "asset/resource",
				generator: {
					filename: "fonts/[name][ext]",
				},
			}
		]
	}
};