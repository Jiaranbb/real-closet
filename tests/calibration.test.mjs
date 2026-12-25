import { test } from "node:test";
import assert from "node:assert/strict";
import {
  contour,
  classify,
  estimate,
  balance,
  cutNames,
} from "../skills/real-closet/assets/calibration.mjs";

// Deliberately unrelated to the demo clothes. Padding should never change the inferred dimensions.
function sample(multiplier, pad) {
  const w = 100 * multiplier,
    h = 160 * multiplier,
    stride = w + 2 * pad;
  const rgba = new Uint8ClampedArray(stride * (h + 2 * pad) * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (y < h * 0.1 && Math.abs(x - w / 2) > w * 0.05) continue;
      if (y >= h * 0.75 && Math.abs(x - w / 2) < w * 0.25) continue;
      rgba[4 * ((y + pad) * stride + x + pad) + 3] = 255;
    }
  return contour(rgba, stride, { left: pad, top: pad, width: w, height: h });
}
const base = {
  aspect: 0.65,
  bar: 0.1,
  shoulder: 0.8,
  chest: 0.94,
  waist: 0.95,
  lower: 1,
  hem: 0.91,
  split: 0,
};
const side = { aspect: 0.32 };
test("alpha profiling is invariant to padding and resolution and finds the body hem above cuffs", () => {
  const a = sample(1, 0),
    b = sample(4, 60);
  assert.equal(a.hem, 0.75);
  assert.equal(a.hem, b.hem);
  assert.equal(estimate(a, side, undefined, 280).height, estimate(b, side, undefined, 280).height);
});
test("a clip bar and a wooden apex give different cuts, reference hints resolve ambiguity", () => {
  assert.equal(classify({ ...base, bar: 0.7, split: 0.25 }, side), "trousers");
  assert.equal(classify({ ...base, bar: 0.7, hem: 1 }, side), "skirt");
  assert.equal(classify({ ...base, lower: 0.6, hem: 0.98 }, side), "tee");
  assert.equal(classify({ ...base, hem: 0.7 }, side), "short-jacket");
  assert.equal(classify(base, side, "long-dress"), "long-dress");
});
test("same class reacts to shoulder, cuff and side contour changes", () => {
  const f = (features, depth = 0.32) =>
    estimate({ ...base, ...features }, { aspect: depth }, "shirt", 280).height;
  assert.ok(f({ shoulder: 0.71 }) > f({ shoulder: 0.9 }));
  assert.ok(f({ hem: 0.82 }) > f({ hem: 0.98 }));
  assert.ok(f({}, 0.45) > f({}, 0.23));
});
test("the rack pass corrects narrow outerwear independently of garment order and preserves pinned sizes", () => {
  function run(reverse) {
    const inner = estimate(base, side, "shirt", 270);
    const outer = estimate({ ...base, shoulder: 0.71 }, side, "jacket", 270);
    const locked = estimate(base, side, "coat", 270, 183);
    const reference = estimate({ ...base, bar: 0.62 }, side, "skirt", 260);
    const original = outer.height;
    const list = [inner, outer, locked, reference];
    balance(reverse ? list.reverse() : list);
    assert.ok(outer.height > original);
    assert.equal(reference.height, 260);
    assert.equal(locked.height, 183);
    return [outer.height, inner.height];
  }
  assert.deepEqual(run(false), run(true));
});
test("all categories stay within cabinet limits even with extreme input shapes", () => {
  for (const cut of cutNames)
    for (const aspect of [0.22, 0.6, 1.15, 1.8]) {
      const f = estimate({ ...base, aspect }, side, cut, 275);
      assert.ok(f.height > 0 && f.height <= 355 && f.height * aspect <= 214.001);
    }
});
test("a flared dress does not gain length from extra skirt volume in the side view", () => {
  const front = { ...base, aspect: 0.52, waist: 0.53, lower: 0.92, hem: 1 };
  const dress = (depth) => estimate(front, { aspect: depth }, "auto", 275);
  assert.equal(dress(0.22).cut, "dress");
  assert.equal(dress(0.22).height, dress(0.4).height);
});
