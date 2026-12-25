import { scale, clamp, s } from "./math.js";
const { PI, abs } = Math;
const rod = 124 * scale;
export function createPieces(layout) {
  return layout.map(({ hook, half, hem, poses, rest, frontScale }, i) => {
    const home = hook * scale,
      h = (hem - 124) * scale;
    return {
      i,
      home,
      h,
      poses,
      frontScale,
      rest: (rest * PI) / 180,
      thick: layout[i].kind === "coat" ? 24 : layout[i].kind === "jacket" ? 19 : 14,
      width: half * 2 * scale,
      light: 1.055,
      yaw: (rest * PI) / 180,
      vy: 0,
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
function spring(g, key, v, target, w, damping, h) {
  g[v] += ((target - g[key]) * w * w - 2 * w * damping * g[v]) * h;
  g[key] += g[v] * h;
}

export function update(props, selection, dt) {
  let a = props[selection];
  for (const p of props) {
    const target = a ? p.poses[selection][0] * scale : p.home;
    spring(
      p,
      "pack",
      "vp",
      a && p !== a ? clamp((abs(target - p.home) + 11) / 46, 0.15, 1) : 0,
      13,
      0.86,
      dt,
    );
    spring(p, "yaw", "vy", a ? (p.poses[selection][1] * PI) / 180 : p.rest, 16, 0.74, dt);
    spring(p, "x", "v", target, 17, 0.79, dt);
    spring(p, "open", "vo", p === a ? 1 : 0, 16, 0.74, dt);
    spring(p, "trail", "vt", p.open, 19, 0.77, dt);
    const accel = (target - p.x) * 17 * 17 - 2 * 17 * 0.79 * p.v;
    p.vs += (-65 * p.sway - 5.75 * p.vs + accel * 0.00205 + p.vo * 0.33) * dt;
    p.sway += p.vs * dt;
    spring(p, "tail", "vh", p.sway, 18, 0.74, dt);
  }
}

export function drawList(props, layout) {
  const list = props
    .flatMap((p) => {
      const o = p.open,
        yaw = p.rest * (1 - o) * (1 + 0.26 * (1 - s(0.27, 0.89, o)));
      const swing = clamp(p.sway, -0.156, 0.156);
      const z = 0.024 * (p.i + 1.5) + 0.56 * o;
      const build = s(0.242, 0.348, o),
        retire = s(0.291, 0.388, o);
      const args = [];
      if (retire < 1)
        args.push([
          p.i + props.length,
          p.x,
          rod,
          1,
          z,
          ((layout[p.i].turn * PI) / 180) * (1 - o) + 0.12 * p.pack - 0.94 * o,
          -0.39 * (p.open - p.trail),
          swing,
          (p.tail - p.sway) * 0.76,
          0,
          1.02 - 0.065 * p.pack,
          1 - retire,
        ]);
      if (build > 0)
        args.push([
          p.i,
          p.x,
          rod,
          1 + 0.012 * o,
          z + 0.025,
          yaw,
          (p.open - p.trail) * 0.29,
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
