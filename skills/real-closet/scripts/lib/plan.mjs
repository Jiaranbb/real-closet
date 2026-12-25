import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { cutNames } from "../../assets/calibration.mjs";

export const types = cutNames.filter((name) => name !== "auto");

export function garment(item, index, total) {
  if (!Number.isSafeInteger(index) || !Number.isSafeInteger(total) || index < 1 || index > total)
    throw Error("Use a one-based index between 1 and the total number of garments.");
  if (!types.includes(item?.type))
    throw Error(`Item ${index}: choose a type from ${types.join(", ")}`);
  if (typeof item.description !== "string" || !item.description.trim())
    throw Error(`Item ${index}: supply a garment description`);
  return {
    index, total, type: item.type, description: item.description.trim(),
    file: String(index).padStart(2, "0") + ".png",
  };
}

// Resolve only the numbered files beside this manifest. Never scan a photo directory.
export async function readPlan(path) {
  const data = JSON.parse(await readFile(path, "utf8"));
  if (!Array.isArray(data) || !data.length) throw Error("Expected an ordered array of garments.");
  return data.map((item, i) => {
    const entry = garment(item, i + 1, data.length);
    return { ...entry, path: resolve(dirname(path), entry.file) };
  });
}
