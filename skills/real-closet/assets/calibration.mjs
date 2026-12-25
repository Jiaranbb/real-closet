// Shared visual priors in a 700 x 525 cabinet, not customer measurements.
// Each row gives a typical suspended length, upper span, body-to-cuff
// fraction and outerwear allowance. The contours refine these priors.
const silhouettes = {
  cropped: [159, 114, 0.96, 0],
  tee: [183, 120, 0.99, 0],
  shirt: [207, 117, 0.91, 0],
  knit: [216, 114, 0.86, 0],
  cardigan: [222, 126, 0.86, 0.04],
  "short-jacket": [222, 132, 0.77, 0.06],
  jacket: [234, 129, 0.82, 0.08],
  bulky: [240, 135, 0.96, 0.12],
  coat: [315, 142, 0.99, 0.09],
  "mini-dress": [255, 103, 1, 0],
  dress: [288, 104, 1, 0],
  "long-dress": [345, 102, 1, 0],
  shorts: [148, 102, 1, 0],
  "short-skirt": [158, 102, 1, 0],
  skirt: [265, 102, 1, 0],
  "long-skirt": [322, 102, 1, 0],
  trousers: [330, 102, 1, 0],
};
export const cutNames = ["auto", "top", "bottom", ...Object.keys(silhouettes)];
export function isBottom(cut) {
  return cut === "bottom" || ["skirt", "trousers", "shorts", "short-skirt", "long-skirt"].includes(cut);
}
const bound = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function median(list) {
  const sorted = list.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length ? (sorted[middle] + sorted[sorted.length - middle - 1]) / 2 : 0;
}

// Alpha masks, independent of the PNG canvas, crop padding, and image DPI.
// Measure rows in bands so a loose thread or a button cannot set the scale.
export function contour(rgba, stride, { left, top, width, height }) {
  const widths = [];
  let hem = 0,
    centralGap = 0;
  for (let row = 0; row < height; row++) {
    let first = width,
      last = -1,
      middle = 0;
    const offset = 4 * ((row + top) * stride + left) + 3;
    for (let x = 0; x < width; x++) {
      if (rgba[offset + 4 * x] < 96) continue;
      if (first === width) first = x;
      last = x;
      if (Math.abs(x - width / 2) <= width * 0.095) middle++;
    }
    widths.push(Math.max(0, last - first + 1) / width);
    if (middle > width * 0.045) hem = (row + 1) / height;
    else if (row > height * 0.68 && last - first > width * 0.45) centralGap++;
  }
  const band = (a, b) => median(widths.slice(Math.floor(height * a), Math.ceil(height * b)));
  return {
    aspect: width / height,
    bar: band(0.005, 0.025),
    shoulder: band(0.2, 0.3),
    chest: band(0.35, 0.47),
    waist: band(0.46, 0.55),
    lower: band(0.8, 0.92),
    hem: hem || 1,
    split: centralGap / height,
  };
}

export function classify(front, side, hint = "auto") {
  if (Object.hasOwn(silhouettes, hint)) return hint;
  const { aspect, bar, shoulder, chest, waist, lower, hem, split } = front;
  if (hint === "bottom" || (hint === "auto" && bar > 0.39)) {
    if (aspect > 1) return split > 0.09 ? "shorts" : "short-skirt";
    if (split > 0.07 || aspect < 0.6) return "trousers";
    return "skirt";
  }
  if (hint === "auto" && aspect < 0.6 && hem > 0.94) {
    if (waist < 0.82 * lower) return aspect < 0.39 ? "long-dress" : "dress";
    return "coat";
  }
  if (hem < 0.79) return "short-jacket";
  if (hem < 0.83 && (side?.aspect || 0) > 0.3) return "jacket";
  if (hem < 0.88) return "knit";
  if (hem > 0.94 && lower < 0.8 * chest) return aspect > 1.04 ? "cropped" : "tee";
  if (hem > 0.94 && (side?.aspect || 0) > 0.37 && shoulder < 0.78) return "bulky";
  return "shirt";
}

// First fit each item, then compare layers in the same wardrobe. No image ID,
// input position or number of garments participates in scale estimation.
export function estimate(front, side, hint, base, override) {
  const cut = classify(front, side, hint);
  const [length, span, body, allowance] = silhouettes[cut];
  const shoulder = front.aspect * front.shoulder;
  const limit = Math.min(355, 214 / front.aspect);
  const bottom = isBottom(cut);
  let target = length;
  if (bottom) {
    // Keep standard clip-hung reference sizes when their proportions are
    // plausible. A short or narrow piece cannot set the scale of the rack.
    target = bound(base, length * 0.9, length * 1.1);
  } else {
    const byShoulder = bound(span / Math.max(shoulder, 0.1), length * 0.8, length * 1.2);
    const byBody = length * bound(body / front.hem, 0.9, 1.1);
    // Side breadth is a proxy for volume, not measured fabric thickness.
    const ease = side ? bound((side.aspect / front.aspect - 0.45) * 0.12, -0.025, 0.025) : 0;
    // A flared skirt adds side breadth without adding fabric thickness.
    // Anchor dresses with a full skirt mainly by their length class.
    const flared = cut.endsWith("dress") && front.lower > front.waist * 1.25;
    target = flared
      ? length * 0.9 + byShoulder * 0.1
      : (length * 0.45 + byShoulder * 0.35 + byBody * 0.2) * (1 + ease);
  }
  const requested = override ?? target;
  const height = bound(requested, 1, limit);
  return {
    cut,
    height,
    base,
    limit,
    shoulder,
    allowance,
    pinned: override !== undefined,
    changes: requested > limit ? ["cabinet bounds"] : [],
  };
}

export function balance(fits) {
  const layers = fits.filter((f) => ["tee", "shirt", "knit"].includes(f.cut));
  const typical = median(layers.map((f) => f.height * f.shoulder));
  for (const f of fits) {
    if (f.pinned || !f.allowance || !typical || f.shoulder <= 0) continue;
    const minimum = typical * (1 + f.allowance);
    const cap = Math.min(f.limit, silhouettes[f.cut][0] * 1.1);
    if (f.height * f.shoulder < minimum && f.height < cap) {
      f.height = Math.min(cap, minimum / f.shoulder);
      f.changes.push("outer layer clearance");
    }
    if (f.height * f.shoulder < typical * 0.95) f.review = "check shoulder silhouette or cut";
  }
}
