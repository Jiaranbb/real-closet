import { clamp, mix, s, scale } from "./math.js";
const { sin, cos, sqrt, abs, PI } = Math;
export function geometry(p, pixels, W, H, garment) {
  // Keep the full texture resolution independent of garment dimensions.
  const { thick } = p,
    top = 0,
    end = H - 1,
    cx = (W - 1) / 2;
  const sx = p.width / W,
    sy = p.h / H;
  const verts = [],
    idx = [];
  const left = 0,
    right = W - 1;

  const rows = [];
  for (let y = top; y <= end; y++) {
    let a = right,
      b = left;
    for (let x = left; x <= right; x++)
      if (pixels[(y * W + x) * 4 + 3] > 122) {
        a = Math.min(a, x);
        b = Math.max(b, x);
      }
    if (a > b) {
      a = cx - 3;
      b = cx + 3;
    }

    rows.push([cx - a, b - cx]);
  }
  const spans = rows.map((row, k) =>
    row.map((_, j) => {
      let total = 0,
        n = 0;
      for (let d = -5; d <= 5; d++) {
        let w = 6 - abs(d);
        n += w;
        total += w * rows[clamp(k + d, 0, rows.length - 1)][j];
      }
      return total / n;
    }),
  );
  const half = W / 2;
  const N = 72,
    M = 96;
  for (let j = 0; j <= M; j++) {
    const f = j / M,
      y = top + (end - top) * f,
      t = y - top;
    const edge = spans[Math.round(t)];
    const prop = s(0.105, 0.295, f);
    for (let k = 0; k <= N; k++) {
      let u = (2 * k) / N - 1,
        dx = half * u,
        ax = abs(dx),
        R = Math.max(1, edge[dx < 0 ? 0 : 1]);
      const wide = W * (garment.kind === "coat" ? 0.355 : 0.31);
      const sleeve = s(0.206, 0.38, f) * (garment.kind === "tee" ? 1 - s(0.48, 0.55, f) : 1);
      const bodyR = mix(R, wide, sleeve),
        r = clamp(ax / bodyR);
      const curve = sqrt(1 - r * r);
      let bulge = thick * (0.77 + 0.23 * sin(PI * f)) * curve;
      let wave = sin(dx * 0.14 + f * 2.4) * 1.6 + sin(dx * 0.083 - f * 1.9) * 1.9;
      let z = bulge * 0.55 + wave * 0.42 * s(0.2, 0.78, f);
      const sr = Math.max(10, (R - wide) * 0.5),
        sc = wide + sr;
      let armZ = thick * 0.56 + thick * 0.74 * sqrt(Math.max(0, 1 - ((ax - sc) / sr) ** 2));
      z = mix(z, armZ * 0.38, sleeve * s(wide - 13, wide + 13, ax));
      let seam = sleeve * Math.exp(-(((ax - wide) / 13) ** 2));
      let edgeShade = 1 - 0.085 * r * r - 0.14 * seam;
      let shade = mix(0.98, edgeShade, prop);
      verts.push(dx * sx, t * sy, z * prop, (cx + dx + 0.5) / W, (y + 0.5) / H, shade, f);
      if (k < N && j < M) {
        const q = j * (N + 1) + k;
        idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1);
      }
    }
  }
  return { verts: new Float32Array(verts), idx: new Uint16Array(idx) };
}

// Same tessellated side surface as the original rack. Each panel has its own
// high-resolution texture, with the measured hook aligned to the rail.
export function sideGeometry(p, garment) {
  const verts = [],
    idx = [];
  const w = garment.sideHalf * 2 * scale;
  const N = 42,
    M = 78;
  // All textures are centred at the hook and face right.
  for (let j = 0; j <= M; j++)
    for (let k = 0; k <= N; k++) {
      const f = j / M,
        u = k / N,
        localY = f * p.h,
        localX = (u - 0.5) * w;
      let z = s(25, 95, localY) * (cos(localX * 0.05) * 5 + 1.2 * sin(f * 4.5 + localX * 0.21));
      const drift = garment.drift;
      verts.push(localX + drift * f, localY, z, u, f, 1, f);
      if (k < N && j < M) {
        const q = j * (N + 1) + k;
        idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1);
      }
    }
  return { verts: new Float32Array(verts), idx: new Uint16Array(idx) };
}
