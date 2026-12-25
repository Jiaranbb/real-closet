// The builder injects items as data URLs, in upload order.
const stage = document.querySelector("main"),
  screenCanvas = stage.querySelector("canvas");
const message = stage.querySelector("output"),
  nav = stage.querySelector("nav");
const [prev, next] = nav.querySelectorAll("button");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Keep white fabric and details intact on transparent inputs. Only remove
// near-white pixels reachable from the border on opaque product shots.
function isolate(image) {
  const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  const w = (canvas.width = Math.max(1, Math.round(image.width * scale))),
    h = (canvas.height = Math.max(1, Math.round(image.height * scale)));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h),
    rgba = pixels.data;
  if (!rgba.some((v, i) => i % 4 === 3 && v < 128)) {
    const queue = new Uint32Array(w * h);
    let head = 0,
      end = 0;
    function visit(n) {
      const i = n * 4;
      if (rgba[i + 3] && Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) >= 242) {
        rgba[i + 3] = 0;
        queue[end++] = n;
      }
    }
    for (let i = 0; i < w; i++) {
      visit(i);
      visit(w * (h - 1) + i);
    }
    for (let i = 0; i < h; i++) {
      visit(i * w);
      visit(i * w + w - 1);
    }
    while (head < end) {
      const n = queue[head++];
      if (n % w) visit(n - 1);
      if (n % w < w - 1) visit(n + 1);
      if (n >= w) visit(n - w);
      if (n < w * (h - 1)) visit(n + w);
    }
    ctx.putImageData(pixels, 0, 0);
  }
  let left = w,
    top = h,
    right = -1,
    bottom = -1;
  for (let n = 0; n < w * h; n++) {
    if (rgba[4 * n + 3] < 32) continue;
    const x = n % w,
      y = Math.floor(n / w);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < left) throw Error("Empty flat lay");
  return { canvas, left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function prepare({ src, clip }, i, count) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const crop = isolate(image);
  const scale = Math.min((clip ? 158 : 211) / crop.width, (clip ? 325 : 306) / crop.height);
  const w = crop.width * scale,
    h = crop.height * scale;
  const top = clip ? 39 : 31,
    width = Math.max(w + 4, 60),
    height = top + h + 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * 4);
  canvas.height = Math.ceil(height * 4);
  const c = canvas.getContext("2d");
  c.scale(4, 4);
  c.translate(width / 2, 0);
  const brass = c.createLinearGradient(-5, 0, 4, 0);
  ["#593111", "#edba68", "#ffedb3", "#714219", "#d59f45"].forEach((v, k) =>
    brass.addColorStop(k / 4, v),
  );
  // A short rear tip meets the top of the rail, the front wire curves around it.
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(2, 2);
  c.bezierCurveTo(-7, 0, -7, 11, -2, 16);
  c.quadraticCurveTo(0, 19, 0, 23);
  c.lineTo(0, 30);
  c.strokeStyle = "#522706";
  c.lineWidth = 1.65;
  c.stroke();
  c.strokeStyle = brass;
  c.lineWidth = 1.15;
  c.stroke();
  const wood = c.createLinearGradient(0, 23, 0, 54);
  wood.addColorStop(0, "#ffcb82");
  wood.addColorStop(0.32, "#bb7131");
  wood.addColorStop(1, "#733714");
  const span = clip ? w * 0.45 : Math.min(w * 0.42, 67);
  c.beginPath();
  if (clip) {
    c.moveTo(-span, 29);
    c.lineTo(span, 29);
  } else {
    c.moveTo(-span, 49);
    c.quadraticCurveTo(-span * 0.36, 41, -5, 29);
    c.quadraticCurveTo(0, 24, 5, 29);
    c.quadraticCurveTo(span * 0.36, 41, span, 49);
  }
  c.lineWidth = 9;
  c.strokeStyle = "#52270d";
  c.stroke();
  c.translate(0, -1);
  c.strokeStyle = wood;
  c.lineWidth = 8;
  c.stroke();
  c.translate(0, 1);
  c.drawImage(crop.canvas, crop.left, crop.top, crop.width, crop.height, -w / 2, top, w, h);
  if (clip) {
    for (const x of [-span * 0.82, span * 0.82]) {
      c.save();
      c.translate(x, 0);
      const metal = c.createLinearGradient(-4, 0, 4, 0);
      metal.addColorStop(0, "#5e3213");
      metal.addColorStop(0.4, "#f4d797");
      metal.addColorStop(1, "#895424");
      c.fillStyle = metal;
      c.fillRect(-3.5, 30, 7, 17);
      c.restore();
    }
  }
  const step = Math.min(143, 472 / Math.max(1, count - 1));
  const home = 350 + step * (i - (count - 1) / 2);
  return {
    canvas,
    i,
    width,
    height,
    home,
    x: home,
    v: 0,
    pack: 0,
    vp: 0,
    open: 0,
    vo: 0,
    trail: 0,
    vt: 0,
    sway: 0,
    vs: 0,
    tail: 0,
    vh: 0,
    yaw: (home <= 350 ? 1 : -1) * Math.acos(clamp((step + 10) / width, 0.3, count === 1 ? 0.94 : 0.78)),
  };
}
function spring(g, key, v, target, w, damping, h) {
  g[v] += ((target - g[key]) * w * w - 2 * w * damping * g[v]) * h;
  g[key] += g[v] * h;
}

const { abs } = Math;
function update(props, selection, dt) {
  let a = props[selection];
  const tx = a
    ? clamp(
        a.home,
        selection === 0 ? 70 + a.width / 2 : 92 + a.width / 2 + 42 + (selection - 1) * 32,
        selection === props.length - 1
          ? 630 - a.width / 2
          : 604 - a.width / 2 - 42 - (props.length - 2 - selection) * 32,
      )
    : 0;
  let left = tx - (a ? a.width / 2 : 0) - 43,
    right = tx + (a ? a.width / 2 : 0) + 43;
  for (const p of props) {
    const rel = p.i - selection;
    let target = p.home;
    if (a) {
      if (rel === 0) target = tx;
      else if (rel < 0)
        target = Math.min(
          p.home,
          left - Math.min(39, (left - 97) / Math.max(1, selection - 1)) * (-rel - 1),
        );
      else
        target = Math.max(
          p.home,
          right + Math.min(39, (606 - right) / Math.max(1, props.length - 2 - selection)) * (rel - 1),
        );
      target = clamp(target, 95, 602);
    }
    spring(
      p,
      "pack",
      "vp",
      a && p !== a ? clamp((abs(target - p.home) + 11) / 46, 0.15, 1) : 0,
      13,
      0.86,
      dt,
    );
    spring(p, "x", "v", target, 17, 0.79, dt);
    spring(p, "open", "vo", p === a ? 1 : 0, 16, 0.74, dt);
    spring(p, "trail", "vt", p.open, 19, 0.77, dt);
    const accel = (target - p.x) * 17 * 17 - 2 * 17 * 0.79 * p.v;
    p.vs += (-65 * p.sway - 5.75 * p.vs + accel * 0.00205 + p.vo * 0.33) * dt;
    p.sway += p.vs * dt;
    spring(p, "tail", "vh", p.sway, 18, 0.74, dt);
  }
}

function hitTest(props, x, y) {
  if (x < 53 || x > 644 || y < 79 || y > 465) return -1;
  let best = 1e4,
    id = -1;
  for (const p of props) {
    if (y > p.height + 79) continue;
    const d = abs(x - p.x + p.sway * (y - 83)),
      cost = d / (p.open > 0.55 ? 1.9 : 1);
    if (d < Math.max(42, p.open * p.width * 0.54) && cost < best) {
      best = cost;
      id = p.i;
    }
  }
  return id;
}

// A shared cloth grid turns around the hook. The shoulder turns first,
// the lower folds lag behind, and the rail stays fixed.
function makeRenderer() {
  const gl = screenCanvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return fallback();
  const program = gl.createProgram();
  function shader(kind, source) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
 layout(location=0) in vec2 uv;
 uniform vec3 geometry;
 uniform vec4 pose;
 out vec2 tex;
 out float light;
 void main(){
  tex=uv;
  float x=(uv.x-.5)*geometry.y, y=uv.y*geometry.z;
  float cloth=smoothstep(27.,62.,y);
  float a=pose.x*smoothstep(12.,32.,y)+pose.y*uv.y;
  float swing=pose.z+pose.w*uv.y;
  float phase=uv.x*39.+uv.y*1.4;
  float z=cloth*(12.*(1.-4.*pow(abs(uv.x-.5),2.))+2.6*sin(phase));
  float side=x*cos(a)+z*sin(a);
  float depth=z*cos(a)-x*sin(a);
  float k=1150./(1150.-depth);
  vec2 world=vec2(geometry.x,78.)+k*mat2(cos(swing),sin(swing),-sin(swing),cos(swing))*vec2(side,y);
  gl_Position=vec4(world/vec2(350.,-262.5)+vec2(-1.,1.),0.,1.);
  light=1.-cloth*(.14*abs(sin(a))+.044*cos(phase)+.045*uv.y);
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 uniform sampler2D garment;
 in vec2 tex;in float light;
 out vec4 color;
 void main(){color=texture(garment,tex);color.rgb*=light;}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const geometry = gl.getUniformLocation(program, "geometry"),
    pose = gl.getUniformLocation(program, "pose");
  const grid = [],
    indices = [],
    cols = 48,
    rows = 64;
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      grid.push(x / cols, y / rows);
      const n = y * (cols + 1) + x;
      if (x < cols && y < rows) indices.push(n, n + 1, n + cols + 1, n + 1, n + cols + 2, n + cols + 1);
    }
  for (const [target, data] of [
    [gl.ARRAY_BUFFER, new Float32Array(grid)],
    [gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices)],
  ]) {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, data, gl.STATIC_DRAW);
  }
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  return {
    remove(p) {
      gl.deleteTexture(p.texture);
    },
    add(p) {
      p.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, p.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.canvas);
      for (const t of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, t, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      p.canvas = null;
    },
    draw(list) {
      gl.viewport(0, 0, screenCanvas.width, screenCanvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const p of list) {
        gl.bindTexture(gl.TEXTURE_2D, p.texture);
        gl.uniform3f(geometry, p.x, p.width, p.height);
        gl.uniform4f(
          pose,
          p.angle,
          (p.open - p.trail) * p.yaw * 0.32,
          p.swing,
          (p.tail - p.sway) * 0.76,
        );
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
}

function fallback() {
  return {
    add(p) {
      Object.assign(p.canvas.style, {
        top: (100 * 78) / 525 + "%",
        width: p.width / 7 + "%",
        height: "auto",
        transformOrigin: "50% 0",
      });
      stage.append(p.canvas);
    },
    remove(p) {
      p.canvas.remove();
    },
    draw(list) {
      list.forEach((p, i) =>
        Object.assign(p.canvas.style, {
          left: (p.x - p.width / 2) / 7 + "%",
          zIndex: i,
          transform: "rotate(" + p.swing + "rad) rotateY(" + p.angle + "rad)",
        }),
      );
    },
  };
}

const renderer = makeRenderer();
let pieces = [],
  page = 0,
  selection = -1,
  frame = 0,
  last = 0,
  elapsed = 0;
function draw() {
  for (const p of pieces) {
    p.swing = clamp(p.sway, -0.156, 0.156);
    p.angle = clamp(p.yaw * (1 - p.open) * (1 + 0.22 * p.pack), -1.31, 1.31);
  }
  const depth = (p) => p.open * 10 - Math.abs(350 - p.home) / 350;
  renderer.draw([...pieces].sort((a, b) => depth(a) - depth(b)));
}
function tick(now) {
  let dt = Math.min(0.07, (now - last) / 1000);
  last = now;
  elapsed += dt;
  while (dt > 0) {
    const step = Math.min(1 / 120, dt);
    update(pieces, selection, step);
    dt -= step;
  }
  draw();
  if (elapsed < 2.9) frame = requestAnimationFrame(tick);
}
function select(index) {
  if (index === selection) return;
  selection = index;
  stage.dataset.selected = String(index);
  stage.setAttribute(
    "aria-label",
    index < 0
      ? "Wardrobe. Swipe or press arrow keys to browse."
      : "Garment " + (page * 9 + index + 1) + " of " + items.length,
  );
  cancelAnimationFrame(frame);
  if (reduced.matches) {
    for (let i = 0; i < 360; i++) update(pieces, selection, 1 / 120);
    draw();
  } else {
    elapsed = 0;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
const pages = Math.ceil(items.length / 9);
async function show(n) {
  if (n < 0 || n >= pages || stage.ariaBusy === "true") return;
  stage.ariaBusy = "true";
  prev.disabled = next.disabled = true;
  message.textContent = "…";
  const group = items.slice(9 * n, 9 * n + 9);
  try {
    const prepared = await Promise.all(
      group.map(async (item, i) => {
        try {
          return await prepare(item, i, group.length);
        } catch {
          throw Error("Check image " + (9 * n + i + 1));
        }
      }),
    );
    cancelAnimationFrame(frame);
    pieces.forEach(renderer.remove);
    pieces = prepared;
    pieces.forEach(renderer.add);
    page = n;
    selection = -1;
    stage.dataset.selected = "-1";
    nav.querySelector("span").textContent = n + 1 + " / " + pages;
    message.textContent = "";
    draw();
  } catch (err) {
    message.textContent = err.message;
  } finally {
    prev.disabled = page === 0;
    next.disabled = page === pages - 1;
    stage.ariaBusy = "false";
  }
}
nav.hidden = pages === 1;
prev.onclick = () => show(page - 1);
next.onclick = () => show(page + 1);
function point(e) {
  if (nav.contains(e.target)) return;
  const r = stage.getBoundingClientRect();
  select(
    hitTest(pieces, (700 * (e.clientX - r.left)) / r.width, (525 * (e.clientY - r.top)) / r.height),
  );
}
stage.onpointerdown = point;
stage.onpointermove = (e) => {
  if (e.pointerType === "mouse" || e.buttons) point(e);
};
stage.onpointerleave = (e) => {
  if (e.pointerType === "mouse") select(-1);
};
stage.onkeydown = (e) => {
  if (!pieces.length) return;
  const actions = {
    ArrowRight: () => select((selection + 1) % pieces.length),
    ArrowLeft: () => select(selection <= 0 ? pieces.length - 1 : selection - 1),
    Escape: () => select(-1),
    Home: () => select(0),
    End: () => select(pieces.length - 1),
    PageUp: () => show(page - 1),
    PageDown: () => show(page + 1),
  };
  if (Object.hasOwn(actions, e.key)) {
    e.preventDefault();
    actions[e.key]();
  }
};
new ResizeObserver(() => {
  screenCanvas.width = Math.min(3200, stage.clientWidth * devicePixelRatio);
  screenCanvas.height = screenCanvas.width * 0.75;
  draw();
}).observe(stage);
screenCanvas.addEventListener("webglcontextrestored", () => location.reload());
show(0);
