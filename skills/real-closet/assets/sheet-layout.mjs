// Use the same silhouette thresholds for Node alpha planes and browser RGBA.
export function measureViews(data, w, h, stride = 1) {
  const columns = new Uint32Array(w);
  for (let j = stride - 1; j < data.length; j += stride) {
    if (data[j] < 9) data[j] = 0; // Faint matte noise outside the cutout.
    if (data[j] > 80) columns[Math.floor(j / stride) % w]++;
  }
  const runs = [];
  for (let x = 0; x < w; x++) {
    if (columns[x] < Math.max(2, h * 0.004)) continue;
    const last = runs.at(-1);
    if (!last || x - last.end > Math.max(2, w * 0.009)) runs.push({ start: x, end: x });
    else last.end = x;
  }
  const groups = runs.filter((r) => r.end - r.start > w * 0.04);
  if (groups.length !== 2) throw Error("Expected two silhouettes separated by a transparent gap");
  const views = groups.map(({ start, end }) => {
    let top = h,
      bottom = 0;
    const rows = [];
    for (let y = 0; y < h; y++) {
      let left = w,
        right = -1,
        count = 0;
      for (let x = start; x <= end; x++) {
        if (data[(y * w + x + 1) * stride - 1] < 96) continue;
        left = Math.min(left, x);
        right = x;
        count++;
      }
      if (count < Math.max(2, (end - start) * 0.008)) continue;
      rows[y] = (left + right) / 2;
      top = Math.min(top, y);
      bottom = y;
    }
    if (bottom - top < 0.45 * h) throw Error("Check the height of both views");
    // The wood apex, or the centre of the clip bar, can be off the garment axis.
    const crown = rows
      .slice(top, top + Math.max(3, Math.round((bottom - top) * 0.012)))
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    const pivot = crown[Math.floor(crown.length / 2)];
    const height = bottom - top + 1;
    return { start, end, top, height, pivot, aspect: (end - start + 1) / height };
  });
  const [front, side] = views;
  if (Math.abs(side.height / front.height - 1) > 0.22 || side.aspect > front.aspect * 0.89)
    throw Error("Use a full front view on the left and a narrower side view on the right");
  return views;
}
