import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { sheetPNG } from "./fixtures/sheet.mjs";
import { inspectSheet } from "../skills/real-closet/scripts/validate.mjs";

function setup(t, count = 3) {
  const dir = mkdtempSync(join(tmpdir(), "closet plan "));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const garments = Array.from({ length: count }, (_, i) => ({
    type: ["trousers", "knit", "coat"][i % 3], description: "private detail " + i,
  }));
  writeFileSync(join(dir, "plan.json"), JSON.stringify(garments));
  const run = (name, ...args) => {
    const file = fileURLToPath(new URL("../skills/real-closet/scripts/" + name + ".mjs", import.meta.url));
    return spawnSync(process.execPath, [file, ...args], { cwd: dir, encoding: "utf8" });
  };
  return { dir, run };
}

test("batch and single prompts resolve type, position, support, angle and canvas", (t) => {
  const { run } = setup(t);
  const batch = run("prompt", "--plan", "plan.json");
  assert.equal(batch.status, 0, batch.stderr);
  const items = JSON.parse(batch.stdout);
  assert.deepEqual(items.map((i) => i.file), ["01.png", "02.png", "03.png"]);
  assert.match(items[0].prompt, /1:1.*brass clips/s);
  assert.match(items[0].prompt, /73 degrees.*RIGHT/);
  assert.match(items[1].prompt, /3:2.*triangular hanger.*78 degrees.*LEFT/s);
  assert.match(items[2].prompt, /1:1.*triangular hanger.*73 degrees.*LEFT/s);
  const single = run("prompt", "--plan", "plan.json", "--index", "2");
  assert.deepEqual(JSON.parse(single.stdout), [items[1]]);
  assert.notEqual(run("prompt", "--plan", "plan.json", "--index", "4").status, 0);
  const args = ["--type", "knit", "--index", "2", "--total", "3", "--description", "private detail 1"];
  assert.equal(run("prompt", ...args).stdout.trim(), items[1].prompt);
  for (const [i, value] of [[1, "unknown"], [3, "0"], [5, "1"], [7, " "]]) {
    const bad = [...args];
    bad[i] = value;
    assert.notEqual(run("prompt", ...bad).status, 0);
  }
});

test("PNG checks reject opaque, damaged, cropped and single-view sheets", () => {
  assert.deepEqual(inspectSheet(sheetPNG()), { width: 80, height: 60 });
  for (const mode of ["opaque", "single", "crop"]) assert.throws(() => inspectSheet(sheetPNG(mode)));
  const corrupt = sheetPNG();
  corrupt[42] ^= 1;
  assert.throws(() => inspectSheet(corrupt), /Damaged/);
  assert.throws(() => inspectSheet(sheetPNG().subarray(0, -12)), /Incomplete/);
});

test("batch reports all bad files and leaves no partial wardrobe", (t) => {
  const { dir, run } = setup(t);
  writeFileSync(join(dir, "01.png"), sheetPNG("opaque"));
  writeFileSync(join(dir, "03.png"), sheetPNG("single"));
  for (const result of [
    run("validate", "--plan", "plan.json"),
    run("build", "--out", "out.html", "--plan", "plan.json"),
  ]) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /01.png: .*transparent.*02.png: missing.*03.png: .*silhouettes/s);
    assert.ok(!existsSync(join(dir, "out.html")));
  }
});

test("ten garments stay in plan order, without leaking source notes or extra files", (t) => {
  const { dir, run } = setup(t, 10);
  for (let i = 1; i <= 10; i++) writeFileSync(join(dir, String(i).padStart(2, "0") + ".png"), sheetPNG());
  writeFileSync(join(dir, "unrelated.png"), "do not include");
  const args = ["--plan", "plan.json"];
  const prompts = JSON.parse(run("prompt", ...args).stdout);
  assert.match(prompts[4].prompt, /73 degrees.*RIGHT/);
  assert.match(prompts[5].prompt, /73 degrees.*LEFT/);
  assert.equal(JSON.parse(run("validate", ...args).stdout).length, 10);
  const result = run("build", "--out", "out.html", "--title", "衣柜", ...args);
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(join(dir, "out.html"), "utf8");
  assert.ok(html.includes('data-title="衣柜"') && !html.includes("private detail") && !html.includes(dir));
  const items = JSON.parse(html.match(/const items = (.+);/)[1]);
  assert.equal(items.length, 10);
  assert.ok(items.every((it, i) => it.sheet && it.kind === ["trousers", "knit", "coat"][i % 3]));
  assert.notEqual(run("build", "--out", "out.html", ...args).status, 0);
});

test("review report requires every garment and distinguishes skips, failures and pending checks", (t) => {
  const { dir, run } = setup(t);
  for (const file of ["01.png", "02.png", "03.png"]) writeFileSync(join(dir, file), sheetPNG());
  const build = run("build", "--out", "set.html", "--plan", "plan.json", "--checklist");
  assert.equal(build.status, 0, build.stderr);
  const file = join(dir, "set.checks.md");
  const blank = readFileSync(file, "utf8");
  assert.equal((blank.match(/^## Garment /gm) || []).length, 3);
  assert.ok(!blank.includes("private detail"));
  const report = () => run("validate", "--report", "set.html");
  const start = report();
  assert.equal(start.status, 1, start.stderr);
  assert.equal(JSON.parse(start.stdout).pending, 3 * 6 + 2 + 9 + 2);
  const checked = blank.replaceAll("- [ ]", "- [x]");
  writeFileSync(file, checked);
  assert.equal(report().status, 0);
  writeFileSync(file, checked.replace("- [x]", "- [-]"));
  assert.match(report().stderr, /reason/);
  for (const [mark, status] of [["!", 1], ["-", 2]]) {
    writeFileSync(file, checked.replace(/^- \[x\] (.*)$/m, "- [" + mark + "] $1 | example reason"));
    const partial = report();
    assert.equal(partial.status, status, partial.stderr);
    assert.equal(JSON.parse(partial.stdout).issues[0].reason, "example reason");
  }
  writeFileSync(file, checked.replace(/^- \[x\] .*$/m, ""));
  assert.match(report().stderr, /Missing/);
});

test("flat lays have their own checks and builds preserve earlier reviews", (t) => {
  const { dir, run } = setup(t);
  writeFileSync(join(dir, "art.png"), sheetPNG("single"));
  const args = ["--out", "flat.html", "art.png", "--checklist"];
  const file = join(dir, "flat.checks.md");
  writeFileSync(file, "previous review");
  assert.notEqual(run("build", ...args).status, 0);
  assert.equal(readFileSync(file, "utf8"), "previous review");
  assert.ok(!existsSync(join(dir, "flat.html")));
  rmSync(file);
  assert.equal(run("build", ...args).status, 0);
  const review = readFileSync(file, "utf8");
  assert.match(review, /simulated profile/);
  assert.doesNotMatch(review, /Both views show/);
});
