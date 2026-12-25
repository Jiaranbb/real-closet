import { readFile } from "node:fs/promises";

export function checklistPath(html) {
  return html.replace(/\.html$/i, ".checks.md");
}

export async function checklist(items) {
  const template = await readFile(new URL("../../references/quality-check.md", import.meta.url), "utf8");
  const [before, section, after] = template.split(/<!-- (?:end )?repeat -->/);
  if (!section || !after) throw Error("Missing garment checklist template");
  const rows = items.map(({ sheet }, i) => {
    const text = section.replace("{number}", String(i + 1).padStart(2, "0"));
    return sheet ? text : text.replace(/^.*Both views show.*$/m,
      "- [ ] The simulated profile uses the supplied front flat lay and the correct hanger.");
  });
  return before.trimEnd() + "\n" + rows.join("\n") + after;
}

// Check completeness against the actual wardrobe, without executing any of its scripts.
export async function report(file) {
  if (!/\.html$/i.test(file)) throw Error("Provide the HTML file paired with its .checks.md file");
  const html = await readFile(file, "utf8");
  const data = html.match(/^[ \t]*const items = (\[.*\]);$/m);
  if (!data) throw Error("Missing Real Closet data");
  const items = JSON.parse(data[1]);
  const expected = await checklist(items);
  const recorded = await readFile(checklistPath(file), "utf8");
  const checks = (text) => text.split(/\r?\n/).filter((s) => s.startsWith("## ") || s.startsWith("- ["));
  const original = checks(expected), actual = checks(recorded);
  if (original.length !== actual.length) throw Error("Missing or extra checklist rows");
  const counts = { passed: 0, failed: 0, skipped: 0, pending: 0 };
  const issues = [];
  let group;
  for (const [i, row] of original.entries()) {
    if (row.startsWith("## ")) {
      if (actual[i] !== row) throw Error("Missing section: " + row);
      group = row.slice(3);
      continue;
    }
    const match = actual[i].match(/^- \[([ x!\-])\] (.+?)(?: \| (.*))?$/);
    if (!match || match[2] !== row.slice(6)) throw Error("Check changed or missing: " + row);
    const [, status, label, reason] = match;
    if (["!", "-"].includes(status) && !reason?.trim())
      throw Error("Give a reason for " + group + ": " + label);
    const state = { x: "passed", "!": "failed", "-": "skipped", " ": "pending" }[status];
    counts[state]++;
    if (state !== "passed") issues.push({ group, label, state, reason });
  }
  return { garments: items.length, ...counts, issues };
}
