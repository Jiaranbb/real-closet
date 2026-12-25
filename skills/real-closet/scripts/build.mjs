import { randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir, realpath } from "node:fs/promises";
import { resolve, dirname, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";

import { cutNames } from "../assets/calibration.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const load = (path) => readFile(resolve(root, path), "utf8");
const usage =
  "Usage: node build.mjs --out new.html [--title text] [[--drop height] --sheet[=cut] views.png | [--clip] flat.png] ...";

async function image(file) {
  const b = await readFile(file);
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

async function build([flag, out, ...args]) {
  if (flag !== "--out" || !out || extname(out).toLowerCase() !== ".html") throw Error(usage);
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
    const src = await image(file);
    if (sheet && !src.startsWith("data:image/png;"))
      throw Error("Use a transparent two-view PNG for --sheet");
    items.push({ src, clip: option === "--clip", sheet, kind: option?.split("=")[1], drop });
    drop = undefined;
    option = null;
  }
  if (option || drop !== undefined || !items.length) throw Error(usage);
  const target = resolve(out);
  await mkdir(dirname(target), { recursive: true });
  if (((await realpath(dirname(target))) + sep).startsWith(root))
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
  await writeFile(target, "<!--\n" + notice + "\n-->\n" + html, { flag: "wx", mode: 0o600 });
  console.log(target);
}
// Inline the same vector hooks as the demo, with no file:// module imports.
const hooks = (await load("assets/hooks.js")).replace(/^export /gm, "");
const calibration = (await load("assets/calibration.mjs")).replace(/^export /gm, "");
const script = [
  await load("assets/title.js"),
  hooks,
  calibration,
  await load("assets/sheets.js"),
  await load("assets/rack.js"),
].join("\n");
build(process.argv.slice(2)).catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
