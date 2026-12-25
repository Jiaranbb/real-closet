import { clamp, s } from "../math.js";
function spring(g, key, v, target, w, damping, h) {
  g[v] += ((target - g[key]) * w * w - 2 * w * damping * g[v]) * h;
  g[key] += g[v] * h;
}

const { PI, abs } = Math;
const names = [
  "Brown trousers",
  "Pleated skirt",
  "Silk slip dress",
  "Sage shirt",
  "White shirt",
  "Pink sweater",
  "Ivory cardigan",
  "Tweed jacket",
  "Camel coat",
];
// Atlas centre, top, bottom, hook x, garment height, turn, depth, scale, brightness.
// The rail is at y = 83 in a 700 × 525 scene.
const shape = [
  [213, 9, 465, 111, 354, 81, 16, 1.37, 0.91],
  [562, 12, 456, 178, 305, 80, 19, 1.33, 0.86],
  [915, 6, 464, 240, 373, 78, 17, 1.27, 1.02],
  [209, 478, 896, 299, 267, 77, 20, 1.36, 0.96],
  [562, 478, 896, 347, 268, 77, 20, 1.35, 0.96],
  [917, 478, 890, 399, 273, 82, 23, 1.32, 0.98],
  [208, 914, 1346, 450, 286, 80, 24, 1.35, 0.96],
  [561, 914, 1311, 510, 246, 79, 22, 1.29, 0.94],
  [919, 899, 1391, 584, 347, 74, 24, 1.16, 0.99],
];
export function createPieces() {
  return shape.map(([cx, top, end, home, h, angle, thick, scale, light], i) => {
    const coef = h / (end - top);
    return {
      name: names[i],
      cx,
      top,
      end,
      home,
      h,
      angle,
      thick,
      scale,
      light,
      i,
      coef,
      width: [144, 170, 144, 199, 204, 201, 211, 195, 201][i],
      pack: 0,
      vp: 0,
      x: home,
      v: 0,
      open: 0,
      vo: 0,
      sway: 0,
      vs: 0,
      trail: 0,
      vt: 0,
      tail: 0,
      vh: 0,
    };
  });
}
export function update(props, selection, dt) {
  let a = props[selection];
  const tx = a
    ? clamp(
        a.home,
        selection === 0 ? 70 + a.width / 2 : 92 + a.width / 2 + 42 + (selection - 1) * 32,
        selection === 8 ? 630 - a.width / 2 : 604 - a.width / 2 - 42 - (7 - selection) * 32,
      )
    : 0;
  let left = tx - (a ? a.width / 2 : 0) - 43,
    right = tx + (a ? a.width / 2 : 0) + 43;
  for (const p of props) {
    const rel = p.i - selection;
    let target = p.home;
    if (a) {
      if (rel === 0) target = tx;
      else if (rel < 0)
        target = Math.min(
          p.home,
          left - Math.min(39, (left - 97) / Math.max(1, selection - 1)) * (-rel - 1),
        );
      else
        target = Math.max(
          p.home,
          right + Math.min(39, (606 - right) / Math.max(1, 7 - selection)) * (rel - 1),
        );
      target = clamp(target, 95, 602);
    }
    spring(
      p,
      "pack",
      "vp",
      a && p !== a ? clamp((abs(target - p.home) + 11) / 46, 0.15, 1) : 0,
      13,
      0.86,
      dt,
    );
    spring(p, "x", "v", target, 17, 0.79, dt);
    spring(p, "open", "vo", p === a ? 1 : 0, 16, 0.74, dt);
    spring(p, "trail", "vt", p.open, 19, 0.77, dt);
    const accel = (target - p.x) * 17 * 17 - 2 * 17 * 0.79 * p.v;
    p.vs += (-65 * p.sway - 5.75 * p.vs + accel * 0.00205 + p.vo * 0.33) * dt;
    p.sway += p.vs * dt;
    spring(p, "tail", "vh", p.sway, 18, 0.74, dt);
  }
}

export function drawList(props) {
  const list = props
    .flatMap((p) => {
      const o = p.open,
        yaw = ((p.angle * PI) / 180) * (1 - o) * (1 + 0.26 * (1 - s(0.27, 0.89, o)));
      const swing = clamp(p.sway, -0.156, 0.156);
      const z = 0.04 * [0, 1, 2, 3, 4, 6, 7, 5, 4.5][p.i] + 0.56 * o;
      const build = s(0.242, 0.348, o),
        retire = s(0.291, 0.388, o);
      const args = [];
      const sign = [1, 1, 1, 1, 1, -1, -1, -1, -1][p.i];
      if (retire < 1)
        args.push([
          p.i + 9,
          p.x,
          83,
          1,
          z,
          (-1.7 * o + 0.79 * p.pack) * sign,
          -0.39 * (p.open - p.trail) * sign,
          swing,
          (p.tail - p.sway) * 0.76,
          0,
          1.01 - 0.08 * p.pack,
          1 - retire,
        ]);
      if (build > 0)
        args.push([
          p.i,
          p.x,
          83,
          1 + 0.012 * o,
          z + 0.025,
          yaw * sign,
          (p.open - p.trail) * 0.29 * sign,
          swing,
          (p.tail - p.sway) * 0.76,
          0.8 * o,
          p.light * (1 + 0.03 * o),
          build,
        ]);
      return args;
    })
    .sort((a, b) => a[4] - b[4]);
  return list;
}

export function hitTest(props, x, y) {
  if (x < 53 || x > 644 || y < 79 || y > 465) return -1;
  let best = 1e4,
    id = -1;
  for (const p of props) {
    if (y > p.h + 98) continue;
    const d = abs(x - p.x + p.sway * (y - 83)),
      cost = d / (p.open > 0.55 ? 1.9 : 1);
    if (d < Math.max(42, p.open * p.width * 0.54) && cost < best) {
      best = cost;
      id = p.i;
    }
  }
  return id;
}
