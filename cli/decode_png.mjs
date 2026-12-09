// Pillow does not expose the original samples for every 16-bit PNG mode.
// Decode these PNGs using the same RGBA8 conversion as the offline Studio.
import {readFileSync} from "node:fs";
import png from "../studio/vendor/pngjs.cjs";
import {createKit} from "../studio/src/atlas.mjs";

const image = createKit(png).decode(readFileSync(0));
process.stdout.write(image.data);
