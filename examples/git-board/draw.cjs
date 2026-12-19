"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {createHash} = require("node:crypto");
const {spawnSync} = require("node:child_process");
const sharp = require("sharp");
const W = 320, H = 72;
const green = "#007962", red = "#b9462e", ink = "#162c39";

function escape(text) {
  return text.replace(/[\u0000-\u001f\ufffe\uffff]/g, " ")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function fit(text, max) {
  const chars = [...text];
  return escape(chars.length <= max ? text : chars.slice(0, max - 9).join("") + "…" + chars.slice(-8).join(""));
}

function svg(width, height, body) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"
    font-family="Arial, sans-serif" fill="${ink}">${body}</svg>`);
}

// Some Sharp builds silently ignore SVG text. Probe actual pixels before drawing.
async function textLayers(images) {
  const sample = svg(96, 32, '<text x="2" y="24" font-size="20">ABC123</text>');
  const alpha = await sharp(sample).ensureAlpha().extractChannel(3).raw().toBuffer();
  if (!process.env.GIT_BOARD_FONT && alpha.some(value => value > 100)) return [];
  const helper = path.join(__dirname, "board.py");
  if (!fs.existsSync(helper)) throw Error("SVG text unavailable. Copy board.py here and install Python with Pillow.");
  const painted = spawnSync(process.env.GIT_BOARD_PYTHON || "python3", ["-B", helper, "--paint-text"], {
    input: JSON.stringify(images.map(image => image.toString())), encoding: "utf8", maxBuffer: 32 * 1024 * 1024
  });
  if (painted.status !== 0)
    throw Error(painted.stderr || "SVG text unavailable. Set GIT_BOARD_PYTHON to Python with Pillow.");
  console.error("Git board: rendering text with Pillow.");
  return JSON.parse(painted.stdout).map((data, i) => {
    images[i] = Buffer.from(images[i].toString().replace(/<text\b[^>]*>[^<]*<\/text>/g, ""));
    return {input: Buffer.from(data, "base64"), left: 0, top: 0};
  });
}

function icon(file) {
  const {icons} = require("lucide");
  const name = /test|spec/i.test(file) ? "FlaskConical" :
    /\.md$/.test(file) ? "FileText" : /\.json$/.test(file) ? "FileJson" :
    /\.(zip|tar|gz)$/.test(file) ? "FileArchive" : /\.csv$/.test(file) ? "FileSpreadsheet" :
    /\.(yml|yaml)$/.test(file) ? "Workflow" : /\.sh$/.test(file) ? "Terminal" : "FileCode";
  return icons[name].map(([tag, attrs]) => {
    const pairs = Object.entries(attrs).map(([key, value]) => `${key}="${value}"`);
    return `<${tag} ${pairs.join(" ")}/>`;
  }).join("");
}

async function cards({base, head, rows}, directory, viewFile) {
  if (rows.length > 500) throw Error("Use a smaller diff (at most 500 paths)");
  fs.mkdirSync(directory);
  const license = path.join(path.dirname(require.resolve("lucide/package.json")), "LICENSE");
  fs.copyFileSync(license, path.join(directory, "Lucide-LICENSE.txt"));
  const view = {base, head, plus: 0, minus: 0, binaries: 0, ids: []};
  const images = [];
  const digest = createHash("sha256");
  rows.sort((a, b) => (b[1] + b[2]) - (a[1] + a[2]));
  for (const [file, plus, minus] of rows) {
    const id = createHash("sha256").update(file).digest("hex") + ".png";
    view.ids.push(id);
    view.plus += plus ?? 0;
    view.minus += minus ?? 0;
    if (plus === null) view.binaries++;
    const name = path.posix.basename(file), dir = path.posix.dirname(file);
    const addedWidth = plus + minus ? Math.round(48 * plus / (plus + minus)) : 0;
    const stats = plus === null ? '<text x="303" y="40" fill="#597081">BIN</text>' :
      `<text x="303" y="23" fill="${green}">+${plus}</text>
       <text x="303" y="41" fill="${red}">−${minus}</text>
       <rect x="255" y="51" width="48" height="4" fill="${plus + minus ? red : "#d7dee2"}"/>
       <rect x="255" y="51" width="${addedWidth}" height="4" fill="${green}"/>`;
    const card = svg(W, H, `
      <rect width="320" height="72" rx="10" fill="white"/>
      <rect x="12" y="18" width="36" height="36" rx="9" fill="#e3f2ef"/>
      <g transform="translate(18 24)" fill="none" stroke="${green}" stroke-width="1.7"
        stroke-linecap="round" stroke-linejoin="round">${icon(file)}</g>
      <svg x="60" y="0" width="184" height="72" overflow="hidden">
        <text y="32" font-size="14" font-weight="bold">${fit(name.trim() ? name : "(blank)", 22)}</text>
        <text y="50" font-size="12" fill="#526875">${fit(dir === "." ? "/" : dir + "/", 26)}</text>
      </svg>
      <g font-size="13" text-anchor="end" font-weight="bold">${stats}</g>`);
    images.push(card);
  }
  const labels = await textLayers(images);
  for (const [i, card] of images.entries()) {
    const image = sharp(card);
    if (labels[i]) image.composite([labels[i]]);
    const png = await image.png().toBuffer();
    fs.writeFileSync(path.join(directory, view.ids[i]), png);
    digest.update(await sharp(png).ensureAlpha().raw().toBuffer());
  }
  view.checksum = digest.update(JSON.stringify(view)).digest("hex");
  fs.writeFileSync(viewFile, JSON.stringify(view) + "\n");
}

// This reader depends on Sharp and two public files (view.json and atlas.json).
// It never imports the producer, loads Git history, or reaches into the source images.
async function atlasReader(directory, ids) {
  const {format, layout} = JSON.parse(fs.readFileSync(path.join(directory, "atlas.json")));
  const entries = new Map(layout.placements.map(p => [p.id, p]));
  if (format !== "atlaspatch/1" || entries.size !== ids.length ||
      entries.size !== layout.placements.length || new Set(ids).size !== ids.length)
    throw Error("Unexpected atlas or card count");
  return async id => {
    const p = entries.get(id);
    if (!p || p.w !== W || p.h !== H || !Number.isInteger(p.page) || p.page < 0 || p.page >= layout.pages)
      throw Error(`Missing or invalid card ${id}`);
    return sharp(path.join(directory, `page-${p.page}.png`))
      .extract({left: p.x, top: p.y, width: W, height: H}).png().toBuffer();
  };
}

async function render({checksum, ...view}, fetchCard, output) {
  const {base, head, ids, plus, minus, binaries} = view;
  const width = 1040, height = 196 + Math.max(1, Math.ceil(ids.length / 3)) * 84;
  const canvas = svg(width, height, `
    <rect width="100%" height="100%" fill="#edf1f3"/>
    <rect width="100%" height="140" fill="${ink}"/>
    <text x="28" y="40" font-size="14" font-weight="bold" fill="#81e5c7" letter-spacing="2">GIT   /   DIFF</text>
    <text x="26" y="88" font-size="36" font-weight="bold" fill="white">Change summary</text>
    <text x="28" y="116" font-size="16" fill="#bfd0db">${escape(base.slice(0, 10))}  →  ${escape(head.slice(0, 10))}</text>
    <g text-anchor="end" font-size="30" font-weight="bold">
      <text x="650" y="86" fill="white">${ids.length}</text>
      <text x="830" y="86" fill="#81e5c7">+${plus}</text>
      <text x="1010" y="86" fill="#ffab91">−${minus}</text>
    </g>
    <g text-anchor="end" font-size="14" fill="#bfd0db">
      <text x="650" y="112">files</text><text x="830" y="112">added lines</text>
      <text x="1010" y="112">removed lines</text>
    </g>
    <text x="28" y="${height - 21}" font-size="13" fill="#526875">Sorted by changed lines   /   ${binaries} binary files excluded from line counts</text>
    <text x="1010" y="${height - 21}" text-anchor="end" font-size="13" fill="#526875">Icons by Lucide and Feather</text>`);
  const images = [canvas];
  const layers = await textLayers(images);
  const digest = createHash("sha256");
  for (const [index, id] of ids.entries()) {
    const input = await fetchCard(id);
    digest.update(await sharp(input).ensureAlpha().raw().toBuffer());
    layers.push({input, left: 28 + index % 3 * 332, top: 160 + Math.floor(index / 3) * 84});
  }
  if (digest.update(JSON.stringify(view)).digest("hex") !== checksum)
    throw Error("View and rendered cards do not match");
  await sharp(images[0]).composite(layers).png().toFile(output);
}

async function main([action, input, directory, output]) {
  const data = JSON.parse(fs.readFileSync(input));
  if (action === "cards") return cards(data, directory, output);
  if (action === "render") return render(data, await atlasReader(directory, data.ids), output);
  if (action === "reference") return render(data, id => fs.readFileSync(path.join(directory, id)), output);
  throw Error("Expected cards, render or reference");
}

main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
