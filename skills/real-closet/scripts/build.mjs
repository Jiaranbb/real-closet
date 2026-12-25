import { readFile, writeFile, mkdir, realpath } from "node:fs/promises";
import { resolve, dirname, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const load = (path) => readFile(resolve(root, path), "utf8");
const usage = "Usage: node build.mjs --out new.html [--clip] garment.png [[--clip] garment.jpg ...]";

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
  if (b.length > 20 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 15) === "WEBPVP8")
    mime = "webp";
  if (!mime) throw Error("Expected PNG, JPEG or WebP: " + file);
  return "data:image/" + mime + ";base64," + b.toString("base64");
}

async function build([flag, out, ...args]) {
  if (flag !== "--out" || !out || extname(out).toLowerCase() !== ".html") throw Error(usage);
  const items = [];
  let clip = false;
  for (const file of args) {
    if (file === "--clip" && !clip) {
      clip = true;
      continue;
    }
    if (file.startsWith("--")) throw Error(usage);
    items.push({ src: await image(file), clip });
    clip = false;
  }
  if (clip || !items.length) throw Error(usage);
  const target = resolve(out);
  await mkdir(dirname(target), { recursive: true });
  if (((await realpath(dirname(target))) + sep).startsWith(root))
    throw Error("Choose an output directory outside the installed skill.");
  const notice = (await load("LICENSE")) + "\n" + (await load("assets/NOTICE.md"));
  const html = (await load("assets/wardrobe.html"))
    .replace("CABINET_IMAGE", await image(resolve(root, "assets/backing.webp")))
    .replace("/*RACK_SCRIPT*/", () => "const items = " + JSON.stringify(items) + ";\n" + script);
  await writeFile(target, "<!--\n" + notice + "\n-->\n" + html, { flag: "wx", mode: 0o600 });
  console.log(target);
}
// Inline the same vector hooks as the demo, with no file:// module imports.
const hooks = (await load("assets/hooks.js")).replace(/^export /gm, "");
const script = hooks + "\n" + (await load("assets/rack.js"));
build(process.argv.slice(2)).catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
