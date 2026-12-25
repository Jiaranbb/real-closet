import { sheetPNG } from "./fixtures/sheet.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const skill = fileURLToPath(new URL("../skills/real-closet/", import.meta.url));
const code =
  readFileSync(join(skill, "assets/calibration.mjs"), "utf8").replace(/^export /gm, "") +
  "\n" +
  readFileSync(join(skill, "assets/sheet-layout.mjs"), "utf8").replace(/^export /gm, "") +
  "\n" +
  readFileSync(join(skill, "assets/sheets.js"), "utf8");
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
function split(...rectangles) {
  const w = 240,
    h = 180;
  const data = new Uint8ClampedArray(w * h * 4);
  for (const [l, r, t, b] of rectangles)
    for (let y = t; y < b; y++) for (let x = l; x < r; x++) data[4 * (y * w + x) + 3] = 255;
  const ctx = { drawImage() {}, getImageData: () => ({ data }), putImageData() {}, scale() {} };
  const document = { createElement: () => ({ getContext: () => ctx }) };
  return runInNewContext(code + "\nreadViews", { document, clamp })({ width: w, height: h });
}
test("sheet registration follows the wood at the top, even with an off-centre split", () => {
  const [a, b] = split([20, 148, 25, 171], [75, 85, 8, 30], [169, 222, 22, 169], [201, 208, 9, 25]);
  assert.equal(a.height, b.height);
  assert.ok(a.width > 2 * b.width);
  assert.ok(a.pivot < a.width / 2);
  assert.ok(b.pivot > b.width / 2);
});
test("rejects opaque, single-view, repeated front and undersized profile", () => {
  for (const boxes of [
    [[0, 240, 0, 180]],
    [[15, 131, 6, 170]],
    [
      [5, 95, 5, 171],
      [124, 214, 5, 171],
    ],
    [
      [10, 125, 5, 165],
      [144, 191, 21, 60],
    ],
  ])
    assert.throws(() => split(...boxes), /two silhouettes|height|narrower/);
});
test("flag ordering and invalid combinations", (t) => {
  const d = mkdtempSync(join(tmpdir(), "sheets-"));
  t.after(() => rmSync(d, { recursive: true, force: true }));
  const path = join(d, "private.png"),
    out = join(d, "out.html");
  writeFileSync(path, sheetPNG());
  const run = (...args) =>
    spawnSync(process.execPath, [join(skill, "scripts/build.mjs"), "--out", out, ...args]);
  for (const args of [
    ["--sheet"],
    ["--sheet=other", path],
    ["--drop", "0", "--sheet", path],
    ["--drop", "185", path],
    ["--drop", "271", "--clip", path],
    ["--drop", "190", "--sheet", path, "--drop", "220"],
    ["--drop", "NaN", "--sheet", path],
    ["--sheet=dress"],
    ["--sheet", "--sheet", path],
    ["--clip", "--sheet", path],
    ["--sheet", "--clip", path],
    ["--sheet", join(skill, "assets/backing.webp")],
  ])
    assert.notEqual(run(...args).status, 0);
  assert.equal(
    run(
      "--sheet",
      path,
      "--clip",
      path,
      path,
      "--sheet=bottom",
      path,
      "--drop",
      "255",
      "--sheet=dress",
      path,
      "--sheet=top",
      path,
    ).status,
    0,
  );
  const page = readFileSync(out, "utf8");
  assert.ok(!page.includes(path));
  const items = JSON.parse(page.match(/const items = (.+);/)[1]);
  assert.deepEqual(
    items.slice(3).map((i) => i.drop),
    [undefined, 255, undefined],
  );
  assert.deepEqual(
    items.slice(3).map((i) => i.kind),
    ["bottom", "dress", "top"],
  );
  assert.deepEqual(
    items.slice(0, 3).map((i) => [i.sheet, i.clip]),
    [
      [true, false],
      [false, true],
      [false, false],
    ],
  );
});
