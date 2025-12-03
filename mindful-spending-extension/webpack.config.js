const path = require("path");
const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  entry: {
    content: "./src/content/content.ts",
    background: "./src/background/background.ts",
    popup: "./src/popup/popup.ts",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        type: "asset/resource",
        generator: {
          filename: "[name][ext]",
        },
      },
    ],
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  plugins: [
    new CopyPlugin({
      patterns: [
        {
          from: "manifest.json",
          to: "manifest.json",
          force: true,
        },
        {
          from: "src/popup/popup.html",
          to: "popup.html",
          force: true,
        },
        {
          from: "src/content/content.css",
          to: "content.css",
          force: true,
        },
        {
          from: "icons",
          to: "icons",
          noErrorOnMissing: true,
        },
      ],
    }),
  ],
};
