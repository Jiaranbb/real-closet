import { garments } from "./garments.js";
import { layoutFor, hitTest } from "./layout.js";
import { createPieces, update, drawList } from "./motion.js";
import { geometry, sideGeometry } from "./geometry.js";
import { setup } from "./renderer.js";

const stage = document.querySelector("#stage");
const canvas = stage.querySelector("canvas");
const scene = stage.querySelector("#scene");
const poster = stage.querySelector("#preview");
const status = document.querySelector("#status");
const layout = layoutFor(garments);
const pieces = createPieces(layout);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let render,
  selection = -1,
  animation = 0,
  last = 0,
  elapsed = 0;
const draw = () => render(drawList(pieces, layout));

function resize() {
  const width = 4 * Math.ceil(Math.min(3840, stage.clientWidth * devicePixelRatio * 1.12) / 4);
  if (width && canvas.width !== width) {
    canvas.width = width;
    canvas.height = (width * 3) / 4;
    if (render) draw();
  }
}
new ResizeObserver(resize).observe(stage);

function tick(now) {
  // Short, bounded substeps keep springs stable when a frame takes longer than usual.
  let dt = Math.min(0.07, (now - last) / 1000);
  last = now;
  elapsed += dt;
  while (dt > 0) {
    const h = Math.min(dt, 1 / 120);
    update(pieces, selection, h);
    dt -= h;
  }
  draw();
  animation = elapsed < 2.9 ? requestAnimationFrame(tick) : 0;
}

function select(index) {
  if (selection === index) return;
  selection = index;
  stage.dataset.selected = String(index);
  stage.querySelector("output").textContent = layout[index]?.name ?? "All garments";
  if (!render) return;
  cancelAnimationFrame(animation);
  elapsed = 0;
  last = performance.now();
  if (reduced.matches) {
    for (let i = 0; i < 360; i++) update(pieces, selection, 1 / 120);
    draw();
  } else animation = requestAnimationFrame(tick);
}

function connectInput(paths, context) {
  const contains = (i, x, y) => context.isPointInPath(paths[i], x, y, "evenodd");
  function point(event) {
    const r = stage.getBoundingClientRect();
    select(
      hitTest(
        layout,
        ((event.clientX - r.left) * 960) / r.width,
        ((event.clientY - r.top) * 720) / r.height,
        contains,
      ),
    );
  }
  stage.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (e.isTrusted && e.pointerType !== "mouse") stage.setPointerCapture(e.pointerId);
    point(e);
  });
  stage.addEventListener("pointermove", (e) => {
    if (e.isPrimary) point(e);
  });
  stage.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") select(-1);
  });
  stage.addEventListener("pointercancel", () => select(-1));
  document.addEventListener("pointerdown", (e) => {
    if (!stage.contains(e.target)) select(-1);
  });
  stage.addEventListener("keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const n = layout.length;
    switch (e.key) {
      case "ArrowLeft":
        select(selection <= 0 ? n - 1 : selection - 1);
        break;
      case "ArrowRight":
        select((selection + 1) % n);
        break;
      case "Home":
        select(0);
        break;
      case "End":
        select(n - 1);
        break;
      case "Escape":
        select(-1);
        break;
      default:
        return;
    }
    e.preventDefault();
  });
}

function fallback(message) {
  render = null;
  cancelAnimationFrame(animation);
  scene.hidden = true;
  poster.hidden = false;
  stage.dataset.ready = "false";
  stage.setAttribute("aria-busy", "false");
  status.textContent = message;
  status.hidden = false;
}
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  fallback("Restoring the wardrobe…");
});

async function load(name) {
  const image = new Image();
  image.src = new URL("../assets/" + name + ".webp", import.meta.url);
  await image.decode();
  return image;
}

async function init() {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    premultipliedAlpha: true,
  });
  if (!gl) return fallback("Static preview · WebGL 2 unavailable");
  const [contours, background, ...panels] = await Promise.all([
    fetch(new URL("../assets/contours.json", import.meta.url)).then((r) => r.json()),
    load("backing"),
    ...layout.map((p) => load(p.asset)),
    ...layout.map((p) => load("side_" + p.asset)),
  ]);
  const paths = contours.map((loops) => {
    const path = new Path2D();
    for (const [first, ...points] of loops) {
      path.moveTo(...first);
      for (const point of points) path.lineTo(...point);
      path.closePath();
    }
    return path;
  });
  const buffer = document.createElement("canvas");
  const ctx = buffer.getContext("2d", { willReadFrequently: true });
  const meshes = pieces.map((p, i) => {
    const image = panels[i],
      w = (buffer.width = image.width),
      h = (buffer.height = image.height);
    ctx.drawImage(image, 0, 0);
    return geometry(p, ctx.getImageData(0, 0, w, h).data, w, h, layout[i]);
  });
  meshes.push(...pieces.map((p, i) => sideGeometry(p, layout[i])));
  buffer.width = buffer.height = 1;

  function mount() {
    resize();
    render = setup(canvas, panels, meshes, pieces, layout);
    draw();
    if (gl.isContextLost()) return;
    scene.hidden = false;
    poster.hidden = status.hidden = true;
    stage.setAttribute("aria-busy", "false");
    stage.dataset.ready = "true";
    stage.dataset.selected = String(selection);
  }
  canvas.addEventListener("webglcontextrestored", () => {
    try {
      mount();
    } catch (error) {
      report(error);
    }
  });
  mount();
  connectInput(paths, ctx);
}

function report(error) {
  console.error(error);
  fallback("Static preview · Reload to retry");
}
init().catch(report);
