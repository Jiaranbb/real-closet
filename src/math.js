export const scale = 700 / 960;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const s = (a, b, x) => {
  let t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
