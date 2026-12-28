// Without file arguments, keep the original JSON stdin/stdout protocol.
import {readFileSync} from "node:fs";
import {createInterface} from "node:readline";
import {layout_json, layout_report_json, diff_json, changes_json, regions_json, uploads_json, decision_json, variants_json,
        reclaim_json, refresh_grid_json, migration_json, page_delta_json, replay_pages_json} from "./engine.mjs";

function readManifest(filename) {
  const manifest = JSON.parse(readFileSync(filename, "utf8"));
  if (manifest?.format !== "atlaspatch/1" || !manifest.layout) {
    throw new Error(`Expected an atlaspatch/1 manifest in ${filename}`);
  }
  return manifest.layout;
}

const [command = "pack", ...files] = process.argv.slice(2);
const handlers = new Map([["pack", layout_json], ["report",layout_report_json], ["diff", diff_json], ["changes", changes_json], ["regions", regions_json], ["uploads", uploads_json], ["variants", variants_json], ["decision", decision_json],
  ["reclaim", reclaim_json], ["refresh-grid", refresh_grid_json], ["migration", migration_json],
  ["page-delta", page_delta_json], ["replay-pages", replay_pages_json]]);
try {
  if (command === "stream" && files.length === 0) {
    // Python streams one page and strategy at a time through a single engine.
    const lines = createInterface({input:process.stdin, crlfDelay:Infinity});
    for await (const line of lines) {
      const [action, payload] = JSON.parse(line);
      const run = handlers.get(action);
      if (!run) throw new Error("Unknown engine command");
      process.stdout.write(run(JSON.stringify(payload)) + "\n");
    }
  } else {
    const run = handlers.get(command);
    if (!run) throw new Error("Expected one of " + [...handlers.keys()].join(", "));
    if (files.length === 0) {
      process.stdout.write(run(readFileSync(0, "utf8")));
    } else {
      if (!["diff", "changes"].includes(command) || files.length !== 2) {
        throw new Error("Expected diff or changes followed by the old and new atlas.json files");
      }
      const [before, after] = files.map(readManifest);
      const result = run(JSON.stringify({before, after}));
      const error = JSON.parse(result).error;
      if (error) throw new Error(error);
      process.stdout.write(result + "\n");
    }
  }
} catch (error) {
  process.stderr.write(`AtlasPatch: ${error.message}\n`);
  process.exitCode = 2;
}
