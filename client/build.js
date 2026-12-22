const fs = require("node:fs/promises");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { registerHooks } = require("node:module");
const { pathToFileURL } = require("node:url");

async function build() {
    const url = new URL(process.env.INPUT_URL);
    if (url.origin !== "https://github.com" || url.username || url.password || !/^\/[\w.-]+\/[\w.-]+\//.test(url.pathname)) {
        throw new Error("INPUT_URL must point to a GitHub repository.");
    }

    // Packager 20 imports plist's default export. Plist 5 exposes named exports.
    const compat = pathToFileURL(path.join(__dirname, "plist-compat.mjs")).href;
    const hooks = registerHooks({
        resolve(specifier, context, next) {
            if (specifier === "plist" && context.parentURL !== compat && context.conditions.includes("import")) {
                return { url: compat, shortCircuit: true };
            }
            return next(specifier, context);
        }
    });
    const { packager } = await import("@electron/packager");
    hooks.deregister();

    const icon = path.join(__dirname, "lib/octoface.icns");
    execFileSync("iconutil", ["-c", "icns", "octoface/icon.iconset", "-o", icon]);
    const dir = await fs.mkdtemp(path.join(__dirname, "lib/missue-"));
    try {
        await fs.writeFile(path.join(dir, "package.json"), JSON.stringify({
            name: "missue", version: require("./package.json").version, main: "main.js", startUrl: url.href
        }));
        await fs.copyFile("src/main.js", path.join(dir, "main.js"));
        await fs.copyFile("lib/inject.js", path.join(dir, "inject.js"));
        const output = await packager({
            dir, out: "dist", name: "missue", platform: "darwin", arch: "x64",
            electronVersion: "45.8.2", icon,
            overwrite: false, asar: true, prune: false
        });
        if (!output.length) throw new Error("No application was created. Check the output directory.");
        console.log("Packaged", output);
    } finally {
        await fs.rm(dir, { recursive: true, force: true });
    }
}

build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
