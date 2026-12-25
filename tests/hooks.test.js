import test from "node:test";
import assert from "node:assert/strict";
import { hookProfile } from "../skills/real-closet/assets/hooks.js";
import { createPieces, update } from "../src/women/rack.js";
import { drawWires } from "../src/women/wires.js";

test("mirrored hooks keep their direction through the turn, including even garment counts", () => {
  for (const n of [1, 2, 8, 9, 14]) {
    for (let i = 0; i < n / 2; i++) {
      const j = n - 1 - i;
      for (const open of [0, 0.35, 0.8, 1, 1.02]) {
        const left = hookProfile(i, n, open);
        const right = hookProfile(j, n, open);
        assert.equal(left.r, right.r);
        if (i !== j) {
          assert.equal(left.dir, -1);
          assert.equal(right.dir, 1);
        }
      }
    }
  }
  assert.ok(hookProfile(4, 9, 0).r < hookProfile(3, 9, 0).r);
  assert.equal(hookProfile(4, 9, 1).r, hookProfile(5, 9, 1).r);
});

test("one wire per hanger stays attached through crossfades and rapid reversals", () => {
  const pieces = createPieces();
  for (const index of [0, 3, 5, 8, 4, -1]) {
    for (let step = 0; step < 36; step++) {
      update(pieces, index, 1 / 120);
      const seen = new Set();
      drawWires(pieces, (i, x, open, baseX, baseY) => {
        assert.equal(x, pieces[i].x);
        assert.ok(Math.abs(baseX - x) < 10);
        assert.ok(baseY > 100 && baseY < 120);
        assert.ok(!seen.has(i));
        seen.add(i);
      });
      assert.equal(seen.size, pieces.length);
    }
  }
});
