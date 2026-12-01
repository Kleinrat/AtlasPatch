// Without file arguments, keep the original JSON stdin/stdout protocol.
import {readFileSync} from "node:fs";
import {layout_json, diff_json, changes_json} from "./engine.mjs";

function readManifest(filename) {
  const manifest = JSON.parse(readFileSync(filename, "utf8"));
  if (manifest?.format !== "atlaspatch/1" || !manifest.layout) {
    throw new Error(`Expected an atlaspatch/1 manifest in ${filename}`);
  }
  return manifest.layout;
}

const [command = "pack", ...files] = process.argv.slice(2);
const handlers = new Map([["pack", layout_json], ["diff", diff_json], ["changes", changes_json]]);
try {
  const run = handlers.get(command);
  if (!run) throw new Error("Expected pack, diff or changes");
  if (files.length === 0) {
    process.stdout.write(run(readFileSync(0, "utf8")));
  } else {
    if (command === "pack" || files.length !== 2) {
      throw new Error("Expected diff or changes followed by the old and new atlas.json files");
    }
    const [before, after] = files.map(readManifest);
    const result = run(JSON.stringify({before, after}));
    const error = JSON.parse(result).error;
    if (error) throw new Error(error);
    process.stdout.write(result + "\n");
  }
} catch (error) {
  process.stderr.write(`AtlasPatch: ${error.message}\n`);
  process.exitCode = 2;
}
