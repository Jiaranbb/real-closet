import { randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir, realpath, readdir } from "node:fs/promises";
import { resolve, dirname, sep, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";

import { checklist, checklistPath } from "./lib/checklist.mjs";
import { writeDated } from "./lib/output.mjs";
import { record } from "./record.mjs";
import { readPlan } from "./lib/plan.mjs";
import { checkBatch, inspectSheet } from "./validate.mjs";
import { cutNames } from "../assets/calibration.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const load = (path) => readFile(resolve(root, path), "utf8");
const usage =
  "Usage: node build.mjs (--out-dir folder | --out new.html) [--title text] (--plan plan.json | [[--drop height] --sheet[=cut] views.png | [--clip] flat.png] ...) [--checklist]";

async function image(file, sheet = false) {
  const b = await readFile(file);
  if (sheet) {
    try {
      inspectSheet(b);
    } catch (error) {
      throw Error(file + ": " + error.message);
    }
  }
  let mime;
  if (
    b.length > 24 &&
    b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
    b.toString("ascii", 12, 16) === "IHDR"
  )
    mime = "png";
  if (b.length > 4 && b[0] === 255 && b[1] === 216 && b[2] === 255) mime = "jpeg";
  if (
    b.length > 20 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 15) === "WEBPVP8"
  )
    mime = "webp";
  if (!mime) throw Error("Expected PNG, JPEG or WebP: " + file);
  return "data:image/" + mime + ";base64," + b.toString("base64");
}

async function readItems(args) {
  if (args[0] === "--plan") {
    if (args.length !== 2) throw Error(usage);
    return checkBatch(await readPlan(args[1]), (bytes, kind) => ({
      src: "data:image/png;base64," + bytes.toString("base64"),
      kind, sheet: true, clip: false,
    }));
  }
  const items = [];
  let option = null,
    drop;
  for (let i = 0; i < args.length; i++) {
    const file = args[i];
    if (file === "--drop" && !option && drop === undefined) {
      drop = Number(args[++i]);
      if (!Number.isInteger(drop) || drop < 60 || drop > 355)
        throw Error("Expected --drop followed by a hanging height of 60 to 355 scene units");
      continue;
    }
    if (
      !option &&
      (file === "--sheet" || cutNames.some((cut) => file === "--sheet=" + cut) || file === "--clip")
    ) {
      option = file;
      continue;
    }
    if (file.startsWith("--")) throw Error(usage);
    const sheet = !!option?.startsWith("--sheet");
    if (drop !== undefined && !sheet) throw Error("Use --drop immediately before --sheet");
    const src = await image(file, sheet);
    items.push({ src, clip: option === "--clip", sheet, kind: option?.split("=")[1], drop });
    drop = undefined;
    option = null;
  }
  if (option || drop !== undefined || !items.length) throw Error(usage);
  return items;
}

async function build([flag, out, ...args]) {
  const bundle = flag === "--out-dir";
  if (!out || (!bundle && (flag !== "--out" || extname(out).toLowerCase() !== ".html"))) throw Error(usage);
  let title = "";
  if (args[0] === "--title") {
    args.shift();
    title = args.shift()?.trim();
    if (!title || title.startsWith("--") || /[\r\n]/.test(title)) throw Error(usage);
  }
  const safeTitle = title
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const review = args.at(-1) === "--checklist";
  if (review) args.pop();
  const items = await readItems(args);
  const dir = bundle ? resolve(out) : dirname(resolve(out));
  await mkdir(dir, { recursive: true, mode: 0o700 });
  if (((await realpath(dir)) + sep).startsWith(root))
    throw Error("Choose an output directory outside the installed skill.");
  const notice = (await load("LICENSE")) + "\n" + (await load("assets/NOTICE.md"));
  const frame = await load("assets/frame.css");
  const template = await load("assets/wardrobe.html");
  const footer = template.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1] || "";
  const credits = new Map(
    [...footer.matchAll(/<a\b[^>]*?\shref="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[2].trim(), m[1]]),
  );
  if (
    credits.get("Jiaran") !== "https://c.aoao.ai/" ||
    credits.get("Real Closet") !== "https://github.com/Jiaranbb/real-closet"
  ) {
    throw Error("Missing required Real Closet footer credit. Restore assets/wardrobe.html.");
  }
  const html = template
    .replace("WARDROBE_ID", randomUUID())
    .replace("/*FRAME_CSS*/", () => frame)
    .replace("CABINET_IMAGE", await image(resolve(root, "assets/backing.webp")))
    .replace("/*RACK_SCRIPT*/", () => "const items = " + JSON.stringify(items) + ";\n" + script)
    .replace("INITIAL_TITLE", () => safeTitle);
  const page = "<!--\n" + notice + "\n-->\n" + html;
  const reviewText = review ? await checklist(items) : null;
  const target = bundle ? await writeDated(dir, page) : resolve(out);
  const reviewFile = checklistPath(target);
  if (!bundle) {
    if (review && (await readdir(dir)).includes(basename(reviewFile)))
      throw Error("Choose a fresh output name for the checklist");
    await writeFile(target, page, { flag: "wx", mode: 0o600 });
  }
  if (review) await writeFile(reviewFile, reviewText, { flag: "wx", mode: 0o600 });
  console.log(target);
  if (bundle) console.log(await record(target));
}
// Inline the same vector hooks as the demo, with no file:// module imports.
const hooks = (await load("assets/hooks.js")).replace(/^export /gm, "");
const calibration = (await load("assets/calibration.mjs")).replace(/^export /gm, "");
const script = [
  await load("assets/title.js"),
  hooks,
  calibration,
  (await load("assets/sheet-layout.mjs")).replace(/^export /gm, ""),
  await load("assets/sheets.js"),
  await load("assets/rack.js"),
].join("\n");
build(process.argv.slice(2)).catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
