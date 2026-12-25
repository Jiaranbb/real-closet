import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { garment, readPlan, types } from "./lib/plan.mjs";
import { isBottom } from "../assets/calibration.mjs";

const source = await readFile(new URL("../references/image-prompts.md", import.meta.url), "utf8");
function block(name) {
  const text = source.split("## " + name + "\n")[1]?.match(/^\s*```text\n([\s\S]+?)\n```/);
  if (!text) throw Error("Missing prompt block: " + name);
  return text[1];
}

function prompt({ type, description, index, total }) {
  const offset = 2 * index - total - 1;
  const long = ["coat", "dress", "long-dress", "skirt", "long-skirt", "trousers", "bottom"].includes(type);
  const fields = {
    direction: offset < 0 ? "RIGHT" : "LEFT",
    angle: offset === 0 ? 78 : 73,
    support: block(isBottom(type) ? "Clip hanger" : "Wooden hanger"),
    canvas: long ? "a square 1:1 canvas" : "a landscape 3:2 canvas",
    identity: description,
  };
  return block("Two views").replace(/\{(\w+)\}/g, (_, name) => {
    if (!Object.hasOwn(fields, name)) throw Error("Unknown prompt field: " + name);
    return fields[name];
  });
}

try {
  const { values } = parseArgs({
    options: {
      plan: { type: "string" }, type: { type: "string" }, description: { type: "string" },
      index: { type: "string" }, total: { type: "string" }, help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log([
      "Use --plan plan.json [--index N] or --type CUT --index N --total N --description TEXT",
      types.join(", "),
      "Choose by body length, not sleeve length. Use short-jacket for cropped jackets,",
      "jacket for hip length, bulky for boxy shearling, and coat only for long coats.",
      "Use top or bottom if uncertain. The renderer estimates the cut from the silhouette.",
    ].join("\n"));
  } else if (values.plan) {
    if (Object.keys(values).some((key) => !["plan", "index"].includes(key)))
      throw Error("Only --index can be combined with --plan.");
    const entries = await readPlan(values.plan);
    const index = Number(values.index);
    if (values.index !== undefined && (!Number.isSafeInteger(index) || index < 1 || index > entries.length))
      throw Error("Choose an index from 1 to " + entries.length);
    const selected = values.index === undefined ? entries : [entries[index - 1]];
    console.log(JSON.stringify(selected.map((e) => ({ file: e.file, prompt: prompt(e) })), null, 2));
  } else {
    console.log(prompt(garment(values, Number(values.index), Number(values.total))));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
