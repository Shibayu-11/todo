const path = require("path");
const webpack = require("webpack");

module.exports = {
    entry: "./src/inject.ts",
    mode: "production",
    externals: { electron: "commonjs electron" },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: "ts-loader",
                exclude: /node_modules/
            }
        ]
    },
    resolve: {
        extensions: [".tsx", ".ts", ".js"]
    },
    output: {
        filename: "inject.js",
        path: path.resolve(__dirname, "lib")
    },
    plugins: [
        new webpack.DefinePlugin({
            "process.env.INPUT_URL": JSON.stringify(process.env.INPUT_URL)
        })
    ]
};
