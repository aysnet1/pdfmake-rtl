var path = require('path');
var TerserPlugin = require('terser-webpack-plugin');
var webpack = require('webpack');
var pkg = require('./package.json');

var stringReplaceLoader = path.join(__dirname, './build-tools/string-replace-loader.js');

var banner = '/*! ' + pkg.name + ' v' + pkg.version + ', @license ' + pkg.license + ', @link ' + pkg.homepage + ' */';

var licenses = {
	html: 'Contains htmlparser2 and entities in the file for Node.js, see build/extensions/THIRD-PARTY-LICENSES.md',
	markdown: 'Contains marked, and htmlparser2 and entities in the file for Node.js, see build/extensions/THIRD-PARTY-LICENSES.md',
	latex: 'Contains MathJax and mhchemParser (Apache-2.0), see build/extensions/THIRD-PARTY-LICENSES.md'
};

var supportedBrowsers = {
	"chrome": "109",
	"edge": "109",
	"firefox": "102",
	"safari": "14"
};

var babel = {
	loader: 'babel-loader',
	options: {
		sourceType: 'unambiguous', // some packages are CommonJS
		presets: [
			['@babel/preset-env', { targets: supportedBrowsers, modules: false }]
		]
	}
};

var library = {
	name: 'library',
	mode: 'production',
	entry: {
		'pdfmake': './src/browser-extensions/pdfMake.js',
		'pdfmake.min': './src/browser-extensions/pdfMake.js'
	},
	output: {
		path: path.join(__dirname, './build'),
		filename: '[name].js',
		libraryTarget: 'umd',
		// Workaround https://github.com/webpack/webpack/issues/6642 until https://github.com/webpack/webpack/issues/6525 lands.
		globalObject: `typeof self !== 'undefined' ? self : this`
	},
	resolve: {
		alias: {
			fs: path.join(__dirname, './src/browser-extensions/virtual-fs-cjs.js')
		},
		fallback: {
			crypto: false,
			buffer: require.resolve('buffer/'),
			stream: require.resolve('stream-browserify')
		}
	},
	module: {
		rules: [
			{
				enforce: 'pre',
				test: /\.js$/,
				exclude: /node_modules/,
				use: babel
			},
			// color profile is included in pdfkit.browser.mjs, its path is only a name
			{
				enforce: 'pre',
				test: /pdfkit[/\\]js[/\\]pdfkit\.browser\.mjs$/,
				use: {
					loader: stringReplaceLoader,
					options: {
						replacements: [
							{
								pattern: "new URL('./data/sRGB_IEC61966_2_1.icc', import.meta.url).href",
								replacement: "'data/sRGB_IEC61966_2_1.icc'"
							},
							{
								pattern: 'import.meta.url == null',
								replacement: 'false'
							}
						]
					}
				}
			},
			{
				enforce: "pre",
				test: /\.(cjs|js)$/,
				use: ["source-map-loader"],
			},
			{
				test: /\.m?js$/,
				// match names of packages only: core-js must not be transpiled, its files like "array-buffer.js" would import themselves
				include: /[/\\]node_modules[/\\](@noble|@pdfmake|brotli|buffer|dfa|fflate|fontkit|linebreak|pdfkit|png-js|restructure|sax|unicode-properties|unicode-trie|xmldoc)[/\\]/,
				use: babel
			},
			{
				test: /pdfMake.js$/,
				include: [path.join(__dirname, './src/browser-extensions')],
				use: {
					loader: 'expose-loader',
					options: {
						exposes: 'pdfMake',
					},
				}
			},
			/* temporary bugfix for FileSaver: added hack for mobile device support, see https://github.com/bpampuch/pdfmake/issues/1664 */
			/* waiting to merge and release PR https://github.com/eligrey/FileSaver.js/pull/533 */
			{
				test: /FileSaver.min.js$/,
				use: {
					loader: stringReplaceLoader,
					options: {
						replacements: [
							{
								pattern: '"download"in HTMLAnchorElement.prototype',
								replacement: '(typeof HTMLAnchorElement !== "undefined" && "download" in HTMLAnchorElement.prototype)'
							}
						]
					}
				}
			},
		]
	},
	optimization: {
		minimizer: [
			new TerserPlugin({
				include: /\.min\.js$/,
				extractComments: false,
				terserOptions: {
					format: {
						preamble: banner,
						comments: false,
					},
					compress: {
						drop_console: true
					},
					keep_classnames: true,
					keep_fnames: true
				}
			})
		]
	},
	plugins: [
		new webpack.ProvidePlugin({
			process: 'process/browser', // require "process" library, fix "process is not defined" error, source: https://stackoverflow.com/a/64553486
			Buffer: ['buffer', 'Buffer'] // require "buffer" library, fix "Buffer is not defined" error, source: https://github.com/webpack/changelog-v5/issues/10#issuecomment-615877593
		}),
		new webpack.BannerPlugin({
			banner: banner,
			raw: true
		})
	],
	devtool: 'source-map'
};

/*
 * Optional extensions, see src/extensions. Everything they need is inside of the files, so nothing else is installed.
 * Files for browsers use the HTML parser of the browser, files for Node.js contain their own.
 */
var extensions = [
	['html', './src/extensions/html/index.js', 'pdfMakeHtml'],
	['markdown', './src/extensions/markdown/index.js', 'pdfMakeMarkdown'],
	['latex', './src/extensions/latex/index.js', 'pdfMakeLatex'],
	['node/html', './src/extensions/html/index-node.js', 'pdfMakeHtml'],
	['node/markdown', './src/extensions/markdown/index-node.js', 'pdfMakeMarkdown']
].map(function ([name, file, globalName]) {
	return {
		name: name,
		mode: 'production',
		entry: file,
		output: {
			path: path.join(__dirname, './build/extensions'),
			filename: name + '.js',
			library: { name: globalName, type: 'umd', export: 'default' },
			globalObject: `typeof self !== 'undefined' ? self : this`
		},
		module: {
			rules: [
				{
					test: /\.js$/,
					use: {
						loader: 'babel-loader',
						options: {
							babelrc: false,
							configFile: false,
							sourceType: 'unambiguous',
							presets: [['@babel/preset-env', { targets: supportedBrowsers, modules: false }]]
						}
					}
				}
			]
		},
		performance: { hints: false },
		optimization: {
			minimizer: [
				new TerserPlugin({
					extractComments: false,
					terserOptions: { format: { comments: /^\**!|@license|@preserve|copyright/i } }
				})
			]
		},
		plugins: [
			// the smaller font of MathJax instead of its default one
			new webpack.NormalModuleReplacementPlugin(/^#default-font\/svg\/default/, path.join(__dirname, 'node_modules/@mathjax/mathjax-tex-font/mjs/svg/default.js')),
			new webpack.BannerPlugin({ banner: banner + '\n/*! ' + licenses[name.replace('node/', '')] + ' */', raw: true })
		]
	};
});

module.exports = [library].concat(extensions);
