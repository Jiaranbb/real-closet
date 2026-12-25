import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createPieces, hitTest, update, drawList } from "../src/women/rack.js";
import { atlasFiles } from "../src/women/geometry.js";

function advance(rack, index, steps = 360) {
  for (let i = 0; i < steps; i++) update(rack, index, 1 / 120);
}

test("the front atlas, side layers, cabinet and preview are bundled", () => {
  for (const name of [...atlasFiles, "backing", "preview"]) {
    const file = readFileSync(new URL("../assets/women/" + name + ".webp", import.meta.url));
    assert.equal(file.toString("ascii", 8, 12), "WEBP");
  }
});

test("the nine resting positions target the garments in display order", () => {
  const rack = createPieces();
  assert.deepEqual(
    rack.map((p) => p.home),
    [111, 178, 240, 299, 347, 399, 450, 510, 584],
  );
  rack.forEach((p, i) => assert.equal(hitTest(rack, p.home, 225), i));
  assert.equal(hitTest(rack, 347, 38), -1);
  assert.equal(hitTest(rack, 580, 450), -1);
});

test("each garment can turn forward and its neighbours keep their order", () => {
  const rack = createPieces();
  for (const p of rack) {
    advance(rack, p.i);
    assert.ok(Math.abs(p.open - 1) < 0.001);
    assert.equal(hitTest(rack, p.x, 239), p.i);
    const list = drawList(rack);
    assert.equal(list.length, 9);
    assert.equal(list.at(-1)[0], p.i);
    assert.ok(list.flat().every(Number.isFinite));
    for (let j = 1; j < rack.length; j++) assert.ok(rack[j].x > rack[j - 1].x);
  }
});

test("reversing a sweep makes the fabric sway, then all hooks return to rest", () => {
  const rack = createPieces();
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6]) advance(rack, i, 8);
  advance(rack, 5, 22);
  assert.ok(rack.some((p) => Math.abs(p.sway) > 0.001));
  advance(rack, -1);
  for (const p of rack) {
    assert.ok(Math.abs(p.sway) < 0.001);
    assert.ok(Math.abs(p.x - p.home) < 0.001);
    assert.ok(Math.abs(p.open) < 0.001);
  }
});
