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
  const views = measureViews(data, w, h, 4);
  ctx.putImageData(pixels, 0, 0);
  const [front] = views;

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
