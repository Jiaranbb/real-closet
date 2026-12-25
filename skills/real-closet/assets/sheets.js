// Each sheet has two photographed supports. Locate their common transparent
// gutter by projection. A wide front panel can extend past the sheet centre.
function readViews(image) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
  const w = (canvas.width = Math.round(image.width * scale));
  const h = (canvas.height = Math.round(image.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h);
  const data = pixels.data;
  const columns = new Uint32Array(w);
  for (let j = 3; j < data.length; j += 4) {
    if (data[j] < 9) data[j] = 0; // Faint matte noise outside the cutout.
    if (data[j] > 80) columns[(j >> 2) % w]++;
  }
  ctx.putImageData(pixels, 0, 0);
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
        if (data[(y * w + x) * 4 + 3] < 96) continue;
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

  // Match physical height and register each hanger at the same suspension point.
  const length = Math.min(351, 214 / front.aspect, clamp(183 / front.aspect, 231, 351));
  return views.map((v) => {
    const k = length / v.height,
      margin = 2;
    const width = (v.end - v.start + 1) * k + 2 * margin;
    const height = length + 23 + margin;
    const surface = document.createElement("canvas");
    const density = Math.min(4, 1250 / height);
    surface.width = Math.ceil(width * density);
    surface.height = Math.ceil(height * density);
    const c = surface.getContext("2d");
    c.scale(surface.width / width, surface.height / height);
    c.imageSmoothingQuality = "high";
    c.drawImage(
      canvas,
      v.start - margin / k,
      v.top - margin / k,
      width / k,
      (length + 2 * margin) / k,
      0,
      23 - margin,
      width,
      length + 2 * margin,
    );
    const shape = contour(data, w, {
      left: v.start,
      top: v.top,
      width: v.end - v.start + 1,
      height: v.height,
    });
    return { shape, canvas: surface, width, height, pivot: (v.pivot - v.start) * k + margin };
  });
}
