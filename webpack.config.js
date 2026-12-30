const path = require('path');
const copyWebpackPlugin = require('copy-webpack-plugin');

// Firefox needs browser_specific_settings to match the existing add-on listing.
// Chrome doesn't use it, so it's left out of that build.
function transformManifest(content, browser) {
  const manifest = JSON.parse(content.toString());
  if (browser === 'chrome') {
    delete manifest.browser_specific_settings;
  }
  return JSON.stringify(manifest, null, 2);
}

const createConfig = (browser) => ({
  name: browser,
  mode: 'development',
  devtool: 'inline-source-map',
  entry: './src/index.ts',
  output: {
    filename: 'content.js',
    path: path.resolve(__dirname, 'dist', browser),
  },
  plugins: [
    new copyWebpackPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, 'src/icons'),
          to: path.resolve(__dirname, 'dist', browser, 'link-icons')
        },
        {
          from: path.resolve(__dirname, 'manifest.json'),
          to: path.resolve(__dirname, 'dist', browser, 'manifest.json'),
          transform: (content) => transformManifest(content, browser),
        },
        {
          from: path.resolve(__dirname, 'icons'),
          to: path.resolve(__dirname, 'dist', browser, 'icons')
        },
      ]
    })
  ],
  module: {
    rules: [
      { 
        test: /\.tsx?$/,
        loader: "ts-loader"
      }
    ]
  },
	resolve: {
		extensions: ['.tsx', '.ts', '.js'],
	},
});

module.exports = ['chrome', 'firefox'].map(createConfig);
