import { readFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { report } from "./lib/checklist.mjs";
import { readPlan } from "./lib/plan.mjs";
import { pngAlpha } from "./lib/png.mjs";
import { measureViews } from "../assets/sheet-layout.mjs";

export function inspectSheet(bytes) {
  const { width, height, alpha } = pngAlpha(bytes);
  if (!alpha.includes(0)) throw Error("No fully transparent background");
  const views = measureViews(alpha, width, height);
  if (views.some((v) => v.top === 0 || v.top + v.height === height ||
    v.start === 0 || v.end === width - 1))
    throw Error("Silhouette touches a canvas edge. Leave transparent margins.");
  return { width, height };
}

// Collect every bad item in one pass. Keep only the data URLs requested by the builder.
export async function checkBatch(entries, encode) {
  const failures = [], results = [];
  for (const { path, type } of entries) {
    try {
      const bytes = await readFile(path);
      const size = inspectSheet(bytes);
      results.push(encode ? encode(bytes, type) : { file: basename(path), ...size });
    } catch (error) {
      const issue = error.code === "ENOENT" ? "missing file" : error.message;
      failures.push(basename(path) + ": " + issue);
    }
  }
  if (failures.length) throw Error(failures.join("\n"));
  return results;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args[0] === "--report" && args.length === 2) {
      const result = await report(args[1]);
      console.log(JSON.stringify(result, null, 2));
      if (result.failed || result.pending) process.exitCode = 1;
      else if (result.skipped) process.exitCode = 2;
    } else {
      if (!args.length || (args[0] === "--plan" && args.length !== 2) || args[0] === "--report")
        throw Error("Use --plan plan.json, --report <generated.html> or two-view PNG paths");
      const entries = args[0] === "--plan" ? await readPlan(args[1]) : args.map((path) => ({ path }));
      console.log(JSON.stringify(await checkBatch(entries), null, 2));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
