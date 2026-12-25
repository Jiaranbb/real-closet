import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export function datedStem(date) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return "Real-closet-" + parts.map(n => String(n).padStart(2, "0")).join("");
}

// Reserve the whole set by creating its HTML exclusively. A leftover video
// or review also owns its number, even if someone moved the HTML elsewhere.
export async function writeDated(dir, html, now = new Date()) {
  const stem = datedStem(now);
  const existing = new Set((await readdir(dir)).map(name => name.toLowerCase()));
  for (let n = 1; ; n++) {
    const name = n === 1 ? stem : stem + "-" + n;
    if ([".html", ".mp4", ".checks.md"].some(ext => existing.has(name.toLowerCase() + ext))) continue;
    const file = join(dir, name + ".html");
    try {
      await writeFile(file, html, { flag: "wx", mode: 0o600 });
      return file;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}
