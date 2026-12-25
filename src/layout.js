// Hooks are in rest order. For each possible selection, reserve space for
// the front panel and push its neighbours outwards, keeping every hook on the rod.
export function layoutFor(items) {
  const pitch = 43,
    last = items.length - 1;
  const layout = items.map((item) => ({ ...item, poses: [] }));
  for (const [active, selected] of layout.entries()) {
    const width = selected.half * selected.frontScale * 1.012;
    const margin = (n) => width + (n === 0 ? 25 : 114 + (n - 1) * pitch);
    const center = Math.max(margin(active), Math.min(selected.hook, 960 - margin(last - active)));
    selected.poses[active] = [center, 0];
    for (const sign of [-1, 1]) {
      let previous = center;
      for (let i = active + sign; i >= 0 && i <= last; i += sign) {
        const p = layout[i],
          distance = Math.abs(i - active);
        const stop = sign < 0 ? 59 : 901;
        const remaining = sign < 0 ? i : last - i;
        const limit = sign * stop - remaining * pitch;
        const push = distance === 1 ? 25 : distance === 2 ? 10 : 0;
        const gap = distance === 1 ? width + p.sideHalf * 0.9 + 6 : Math.max(pitch, p.sideHalf * 1.07);
        previous = sign * Math.min(limit, Math.max(sign * p.hook + push, sign * previous + gap));
        const pack = distance === 1 ? 1 : Math.min(1, Math.abs(previous - p.hook) / 50);
        p.poses[active] = [previous, p.rest + 10 * pack];
      }
    }
  }
  return layout;
}

// Use the resting silhouettes even as the clothes move. A stationary pointer
// must not start another selection when the next sleeve slides underneath it.
export function hitTest(layout, x, y, contains = () => false) {
  if (x < 5 || x > 956 || y < 124 || y > 658) return -1;
  let closest = -1,
    best = Infinity;
  for (const [i, item] of layout.entries()) {
    if (contains(i, x, y)) return i;
    if (y > item.hem) continue;
    let reach = item.sideHalf;
    if (y < 213) reach *= Math.min(1, Math.max(0.09, (y - 153) / 60));
    if (y > 304 && item.kind === "tee") reach *= 0.6;
    const d = Math.abs(x - item.hook);
    if (d < best && (d <= reach + 2 || (y >= 188 && y <= 450))) {
      best = d;
      closest = i;
    }
  }
  return closest;
}
