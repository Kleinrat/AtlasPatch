// JSON in and out; omitting the command preserves the original pack protocol.
import {readFileSync} from "node:fs";
import {layout_json, diff_json} from "./engine.mjs";

const command = process.argv[2] ?? "pack";
const handler = {pack:layout_json, diff:diff_json}[command];
if (command !== "pack" && command !== "diff") {
  process.stderr.write("Expected pack or diff\n");
  process.exitCode = 2;
} else {
  process.stdout.write(handler(readFileSync(0,"utf8")));
}
