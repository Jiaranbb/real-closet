import { wardrobeHooks } from "../skills/real-closet/assets/hooks.js";
import { drawWires } from "./women/wires.js";
import { createPieces, update, drawList, hitTest } from "./women/rack.js";
import { atlasFiles, buildAtlas } from "./women/geometry.js?v=3";
import { setup } from "./renderer.js?v=3";
const stage = document.querySelector("#stage");
const canvas = stage.querySelector("canvas");
const scene = stage.querySelector("#scene");
const poster = stage.querySelector("#preview");
const status = document.querySelector("#status");
const pieces = createPieces();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let render,
  selection = -1,
  animation = 0,
  last = 0,
  elapsed = 0;
const paintWire = wardrobeHooks(canvas, pieces.length);
const draw = () => {
  render(drawList(pieces));
  drawWires(pieces, paintWire);
};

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
  stage.querySelector("output").textContent = pieces[index]?.name ?? "All garments";
  if (!render) return;
  cancelAnimationFrame(animation);
  elapsed = 0;
  last = performance.now();
  if (reduced.matches) {
    for (let i = 0; i < 360; i++) update(pieces, selection, 1 / 120);
    draw();
  } else animation = requestAnimationFrame(tick);
}

function connectInput() {
  function point(event) {
    const r = stage.getBoundingClientRect();
    select(
      hitTest(
        pieces,
        (700 * (event.clientX - r.left)) / r.width,
        (525 * (event.clientY - r.top)) / r.height,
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
    const n = pieces.length;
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
  image.src = new URL("../assets/women/" + name + ".webp", import.meta.url);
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
  const [sources] = await Promise.all([Promise.all(atlasFiles.map(load)), load("backing")]);
  const { panels, meshes } = buildAtlas(sources, pieces);
  sources.length = 0;
  function mount() {
    resize();
    render = setup(gl, panels, meshes, pieces.length);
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
  connectInput();
}

function report(error) {
  console.error(error);
  fallback("Static preview · Reload to retry");
}
init().catch(report);
