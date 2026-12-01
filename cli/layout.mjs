// stdin/stdout adapter for the compiled, independently reusable MoonBit core.
import { readFileSync } from "node:fs";
import { layout_json } from "./engine.mjs";
process.stdout.write(layout_json(readFileSync(0, "utf8")));
