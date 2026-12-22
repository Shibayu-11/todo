import { readFile } from "node:fs/promises";
import { build } from "esbuild";

const header = await readFile("greasemonkey.header", "utf8");
await build({
    entryPoints: ["add-item-to-missue.user.ts"],
    outfile: "greasemonkey/add-item-to-missue.user.js",
    format: "iife",
    bundle: true,
    target: "es2020",
    banner: { js: header.trimEnd() },
    legalComments: "inline"
});
