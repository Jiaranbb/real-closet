import { clamp, mix, s } from "../math.js";
const { sin, cos, sqrt, abs, PI } = Math;
function geometry(p, pixels, W, H) {
  const { cx, top, end, coef, i, thick } = p;
  const verts = [],
    idx = [];
  const left = [97, 431, 815, 49, 398, 757, 34, 391, 764][i],
    right = [326, 691, 1011, 372, 721, 1080, 379, 736, 1074][i];
  let lo = cx,
    hi = cx;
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
    lo = Math.min(lo, a);
    hi = Math.max(hi, b);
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
  const half = Math.max(cx - lo, hi - cx) + 3;
  const N = 90,
    M = 112;
  for (let j = 0; j <= M; j++) {
    const f = j / M,
      y = top + (end - top) * f,
      t = y - top;
    const edge = spans[Math.round(t)];
    const prop = s(28, 70, t);
    for (let k = 0; k <= N; k++) {
      let u = (2 * k) / N - 1,
        dx = half * u,
        ax = abs(dx),
        R = Math.max(1, edge[dx < 0 ? 0 : 1]);
      const silk = i === 2;
      let wide = i === 8 ? 85 + 16 * s(0.45, 1, f) : i === 7 ? 98 : i === 6 ? 94 : i === 5 ? 88 : 92;
      const sleeve = i > 2 ? s(0.206, 0.38, f) * (i === 8 ? 1 - s(0.666, 0.719, f) : 1) : 0;
      const bodyR = mix(R, wide, sleeve),
        r = clamp(ax / bodyR);
      const curve = sqrt(1 - r * r);
      let bulge = thick * (0.77 + 0.23 * sin(PI * f)) * curve;
      let wave = sin(dx * 0.14 + f * 2.4) * 1.6 + sin(dx * 0.083 - f * 1.9) * 1.9;
      if (i === 1) wave = 2 * sin((76 * dx) / (110 + 100 * f));
      if (i === 0) wave += sin(dx * 0.082 - 0.3) * 3;
      if (silk) wave = 2.7 * sin(dx * 0.145 + f * 3.35);
      let z = bulge * 0.29 + wave * 0.48 * s(0.2, 0.78, f);
      const sr = Math.max(10, (R - wide) * 0.5),
        sc = wide + sr;
      let armZ = thick * 0.56 + thick * 0.74 * sqrt(Math.max(0, 1 - ((ax - sc) / sr) ** 2));
      z = mix(z, armZ * 0.33, sleeve * s(wide - 13, wide + 13, ax));
      let seam = sleeve * Math.exp(-(((ax - wide) / 13) ** 2));
      let edgeShade = 1 - 0.085 * r * r - 0.14 * seam;
      let shade = mix(0.98, edgeShade, prop);
      verts.push(dx * coef, t * coef, z * prop, (cx + dx) / W, y / H, shade, f);
      if (k < N && j < M) {
        const q = j * (N + 1) + k;
        idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1);
      }
    }
  }
  return { verts: new Float32Array(verts), idx: new Uint16Array(idx) };
}

const halves = [
  null,
  [
    [225, 140],
    [224, 149],
    [232, 178],
    [242, 222],
    [248, 274],
    [249, 346],
    [245, 433],
    [244, 480],
    [248, 517],
    [176, 519],
    [157, 643],
  ],
  [
    [140, 150],
    [145, 185],
    [149, 249],
    [157, 301],
    [162, 379],
    [164, 461],
    [163, 580],
  ],
  [
    [159, 163],
    [153, 226],
    [149, 256],
    [138, 293],
    [140, 348],
    [147, 369],
    [150, 456],
    [153, 518],
    [153, 556],
  ],
  [
    [190, 160],
    [194, 219],
    [191, 260],
    [190, 279],
    [199, 325],
    [206, 373],
    [196, 469],
    [194, 555],
    [193, 615],
    [164, 634],
  ],
];
const cutInfo = [
  [5, 0, 0, 111, 0, 354],
  [4, 235, 140, 180, 0, 307],
  [4, 235, 140, 243, 1, 375],
  [3, 500, 140, 301, 0, 267],
  [3, 500, 140, 344, 1, 274],
  [2, 700, 140, 395, 0, 281],
  [2, 700, 140, 445, 1, 292],
  [1, 860, 140, 500, 0, 249],
  [1, 860, 140, 578, 1, 347],
];

function sideAtlas(sources) {
  const c = document.createElement("canvas");
  c.width = 1440;
  c.height = 3840;
  const g = c.getContext("2d", { willReadFrequently: true });
  cutInfo.forEach(([source, ox, oy, hook, right], i) => {
    const px = (i % 3) * 480,
      py = Math.floor(i / 3) * 1280;
    if (i === 8 && sources[6]) {
      g.save();
      g.beginPath();
      g.rect(px, py, 480, 1280);
      g.clip();
      g.drawImage(sources[6], px, py, 480, 1280);
      g.restore();
      return;
    }
    let a = source === 5 ? null : halves[source];
    g.save();
    g.beginPath();
    g.rect(px, py, 480, 1280);
    g.clip();
    g.translate(px + 240, py + 8);
    g.scale(3, 3);
    g.translate(-hook, -82);
    if (a) {
      g.beginPath();
      const edge = right ? 700 : 0;
      g.moveTo(edge, 40);
      function pt(x, y) {
        g.lineTo((ox + x) * 0.5, (oy + y) * 0.5);
      }
      pt(a[0][0], 0);
      for (let pair of a) pt(...pair);
      pt(a[a.length - 1][0], 880);
      g.lineTo(edge, 520);
      g.closePath();
      g.clip();
    }
    g.drawImage(sources[source], 0, 0, 700, 525);
    if (i === 7) {
      g.clearRect(421, 331, 99, 158);
      g.clearRect(423, 287, 96, 44);
      g.clearRect(502, 288, 18, 40);
    }
    if (i === 1) g.clearRect(110, 390, 170, 100);
    if (i === 2) g.clearRect(170, 250, 42, 140);
    if (source === 2) {
      g.lineWidth = 0.95;
      g.strokeStyle = "#b38747";
      g.beginPath();
      g.moveTo(hook, 108);
      g.bezierCurveTo(hook + 1, 97, hook - 3, 80, hook + 1, 82);
      g.stroke();
      g.strokeStyle = "#ffdf95";
      g.lineWidth = 0.35;
      g.stroke();
    }
    g.restore();
  });
  return c;
}

function sideGeometry(p) {
  const i = p.i,
    verts = [],
    idx = [],
    px = (i % 3) * 480,
    py = Math.floor(i / 3) * 1280;
  const N = 42,
    M = 78;
  for (let j = 0; j <= M; j++)
    for (let k = 0; k <= N; k++) {
      const localX = (k / N - 0.5) * 158,
        localY = (j / M) * 404;
      const f = clamp(localY / p.h);
      let z = s(25, 95, localY) * (cos(localX * 0.05) * 5 + 1.2 * sin(f * 4.5 + localX * 0.21));
      verts.push(
        localX,
        localY - 1,
        z,
        (px + 240 + localX * 3) / 1440,
        (py + 8 + localY * 3) / 3840,
        1,
        f,
      );
      if (k < N && j < M) {
        const q = j * (N + 1) + k;
        idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1);
      }
    }
  return { verts: new Float32Array(verts), idx: new Uint16Array(idx) };
}

export const atlasFiles = [
  "fronts",
  "01_coats",
  "02_knitwear",
  "03_tops",
  "04_dresses_skirts",
  "05_trousers",
  "side_8_coat",
];

export function buildAtlas(sources, pieces) {
  const front = sources[0];
  const buffer = document.createElement("canvas");
  // Mesh boundaries were traced at 1122 × 1402. Keep the original full-size texture on the GPU.
  buffer.width = 1122;
  buffer.height = 1402;
  const ctx = buffer.getContext("2d");
  ctx.drawImage(front, 0, 0, buffer.width, buffer.height);
  const pixels = ctx.getImageData(0, 0, buffer.width, buffer.height).data;
  const meshes = pieces.map((p) => geometry(p, pixels, buffer.width, buffer.height));
  buffer.width = buffer.height = 1;
  return { panels: [front, sideAtlas(sources)], meshes: [...meshes, ...pieces.map(sideGeometry)] };
}
