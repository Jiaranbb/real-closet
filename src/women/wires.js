import { clamp, s } from "../math.js";
// Atlas coordinates of the metal-to-wood joints, measured separately for each view.
const wireFront = [
  [0, 32],
  [0.6, 28.6],
  [0, 27.9],
  [-0.1, 26.3],
  [0, 27],
  [0.46, 27.5],
  [1.8, 25.5],
  [-0.2, 23.2],
  [0.2, 24.2],
];
const wireSide = [
  [3.3, 20.7],
  [0, 20.7],
  [0.85, 23.35],
  [0.65, 23.4],
  [0.3, 23.5],
  [0.1, 23.5],
  [0.2, 23.5],
  [-0.6, 23.4],
  [0.1, 23.4],
];
function drawWires(props, wire) {
  for (const p of props) {
    const { i, x, open: o } = p;
    const [sx, sy] = wireSide[i],
      [fx, fy] = wireFront[i];
    const t = s(0.242, 0.388, o);
    const tilt = clamp(p.sway, -0.156, 0.156);
    const u =
      sx * Math.cos(-1.7 * o + 0.79 * p.pack) * (1 - t) +
      fx * Math.cos(((p.angle * Math.PI) / 180) * (1 - o)) * t;
    const h = sy + (fy - sy) * t;
    wire(
      i,
      x,
      p.open,
      x + u * Math.cos(tilt) - h * Math.sin(tilt),
      83 + h * Math.cos(tilt) + u * Math.sin(tilt) + 1.45,
      p.pack,
    );
  }
}

export { drawWires, wireFront, wireSide };
