import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { garments } from "../src/garments.js";
import { layoutFor, hitTest } from "../src/layout.js";
import { createPieces, update, drawList } from "../src/motion.js";
import { scale } from "../src/math.js";

const layout = layoutFor(garments);
const asset = (name) => readFileSync(new URL("../assets/" + name, import.meta.url));

test("each hanging piece has a contour and both texture views", () => {
  const contours = JSON.parse(asset("contours.json"));
  assert.equal(layout.length, 12);
  assert.equal(contours.length, layout.length);
  assert.equal(new Set(layout.map((g) => g.asset)).size, layout.length);
  for (const [i, g] of layout.entries()) {
    assert.ok(contours[i].some((loop) => loop.length >= 3));
    for (const prefix of ["", "side_"])
      assert.equal(asset(prefix + g.asset + ".webp").toString("ascii", 8, 12), "WEBP");
  }
});

test("opening any garment keeps hooks ordered, with the selected panel facing forward", () => {
  for (const [active, g] of layout.entries()) {
    const [x, yaw] = g.poses[active];
    assert.equal(yaw, 0);
    assert.ok(x - g.half * g.frontScale >= 0 && x + g.half * g.frontScale <= 960);
    let previous = 0;
    for (const p of layout) {
      const [hook] = p.poses[active];
      assert.ok(hook > previous && hook < 960);
      previous = hook;
    }
  }
});

test("resting hook targets stay stable and blank space clears the rack", () => {
  layout.forEach((g, i) => assert.equal(hitTest(layout, g.hook, 340), i));
  assert.equal(hitTest(layout, 398, 340), 4);
  assert.equal(hitTest(layout, 398, 90), -1);
  assert.equal(hitTest(layout, 831, 575), -1);
  assert.equal(
    hitTest(layout, 398, 340, (i) => i === 3),
    3,
  );
});

test("a rapid sweep ends on the leather jacket, sways, settles and resets", () => {
  const pieces = createPieces(layout);
  function advance(index, steps) {
    for (let i = 0; i < steps; i++) update(pieces, index, 1 / 120);
  }
  for (let i = 0; i < 4; i++) advance(i, 6);
  advance(4, 24);
  assert.ok(Math.abs(pieces[4].sway) > 0.001);
  advance(4, 330);
  assert.ok(Math.abs(pieces[4].sway) < 0.001);
  assert.ok(Math.abs(pieces[4].open - 1) < 0.001);
  assert.equal(drawList(pieces, layout).at(-1)[0], 4);
  advance(-1, 360);
  for (const [i, p] of pieces.entries()) {
    assert.ok(Math.abs(p.x - layout[i].hook * scale) < 0.001);
    assert.ok(Math.abs(p.open) < 0.001);
  }
  assert.equal(drawList(pieces, layout).length, 12);
});
