// The builder injects items as data URLs, in upload order.
const stage = document.querySelector("main"),
  screenCanvas = stage.querySelector("canvas");
const message = stage.querySelector("output");
const reviewing = location.hash === "#review";
window.addEventListener("hashchange", () => {
  if ((location.hash === "#review") !== reviewing) location.reload();
});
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

function flatView(image, clip) {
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
  c.lineCap = "round";
  c.lineJoin = "round";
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
  const ctx = crop.canvas.getContext("2d");
  const shape = contour(
    ctx.getImageData(crop.left, crop.top, crop.width, crop.height).data,
    crop.width,
    { left: 0, top: 0, width: crop.width, height: crop.height },
  );
  return { canvas, width, height, pivot: width / 2, shape };
}

async function prepare({ src, clip, sheet, kind, drop }, i, count) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const [front, side] = sheet ? readViews(image) : [flatView(image, clip)];
  const { width, height } = front;
  const apex = sheet ? 23 : clip ? 24 : 21;
  const fit = estimate(
    front.shape,
    side?.shape,
    sheet ? kind : clip ? "bottom" : "top",
    height - apex - 2,
    drop,
  );
  const step = Math.min(143, 472 / Math.max(1, count - 1));
  const home = 350 + step * (i - (count - 1) / 2);
  return {
    front,
    side,
    socket: sheet || clip ? 26 : 24,
    step,
    i,
    fit,
    apex,
    get size() {
      return fit.height / fit.base;
    },
    get width() {
      return width * this.size;
    },
    get height() {
      return apex + (height - apex) * this.size;
    },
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
    yaw:
      (home <= 350 ? 1 : -1) *
      Math.acos(clamp((step + 10) / width, 0.3, count === 1 ? 0.94 : 0.78)),
  };
}
function spring(g, key, v, target, w, damping, h) {
  g[v] += ((target - g[key]) * w * w - 2 * w * damping * g[v]) * h;
  g[key] += g[v] * h;
}

const { abs } = Math;
function update(props, selection, dt) {
  const a = props[selection];
  // Reserve space for the open item even when many neighbours share the rail.
  const gap = a ? Math.min(32, (410 - a.width) / Math.max(1, props.length - 3)) : 0;
  const tx = a
    ? clamp(
        a.home,
        selection === 0 ? 70 + a.width / 2 : 92 + a.width / 2 + 42 + (selection - 1) * gap,
        selection === props.length - 1
          ? 630 - a.width / 2
          : 604 - a.width / 2 - 42 - (props.length - 2 - selection) * gap,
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
          right +
            Math.min(39, (606 - right) / Math.max(1, props.length - 2 - selection)) * (rel - 1),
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
// Bake only a feathered coverage mask once per view. Offsetting the drawing
// off-canvas isolates its shadow, including the space between the sleeves.
function softCoverage(view) {
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(view.width + 48);
  mask.height = Math.ceil(view.height + 48);
  const ctx = mask.getContext("2d");
  ctx.shadowBlur = 14;
  ctx.shadowColor = "#000";
  ctx.shadowOffsetX = mask.width;
  ctx.drawImage(view.canvas, 24 - mask.width, 24, view.width, view.height);
  return mask;
}

// Both sides share a camera angle. Keep the hanger apex on the wire and
// relax the perspective down the cloth as it hangs under gravity.
function railView(p) {
  return clamp((p.home - 350) / 236, -1, 1) * (1 - clamp(p.open));
}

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
 uniform vec4 geometry;
 uniform float paired;
 uniform float sizeFactor;
 uniform float apex;
 uniform vec4 pose;
 uniform float rail;
 uniform float casting;
 out vec2 coverageUV;
 out vec2 tex;
 out float light;
 void main(){
  vec2 local=uv*geometry.yz+casting*24.*(2.*uv-1.);
  tex=local/geometry.yz;
  coverageUV=(local+24.)/ceil(geometry.yz+48.);
  float x=local.x-geometry.w, y=local.y;
  float cloth=smoothstep(27.,62.,y);
  float a=pose.x*mix(smoothstep(12.,32.,y),1.,paired)+pose.y*uv.y;
  float swing=pose.z+pose.w*uv.y;
  float phase=tex.x*39.+tex.y*1.4;
  float z=cloth*mix(1.,sin(abs(a)),paired)*(12.*(1.-4.*pow(min(.5,abs(tex.x-.5)),2.))+2.6*sin(phase));
  float side=x*cos(a)+z*sin(a);
  float depth=z*cos(a)-x*sin(a);
  float k=1150./(1150.-depth);
  // Keep the wooden hanger apex seated under the wire in both views.
  vec2 point=mix(vec2(0.,apex),k*vec2(side,y),sizeFactor);
  float fall=max(0.,y-apex);
  point.y-=sizeFactor*rail*x*.165*(1.-smoothstep(14.,144.,fall));
  point.x+=sizeFactor*rail*fall*.017;
  vec2 world=vec2(geometry.x,78.)+mat2(cos(swing),sin(swing),-sin(swing),cos(swing))*point;
  world+=casting*vec2(1.6+rail*4.,5.5);
  gl_Position=vec4(world/vec2(350.,-262.5)+vec2(-1.,1.),0.,1.);
  light=1.-cloth*(.12*abs(sin(a))+.012*cos(phase));
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 uniform sampler2D garment;
 uniform float opacity;
 uniform float casting;
 uniform float pack;
 uniform sampler2D coverage;
 in vec2 coverageUV;
 in vec2 tex;in float light;
 out vec4 color;
 void main(){
  float soft=texture(coverage,coverageUV).a;
  if(casting>.5){
    float a=soft*opacity*(.43+.065*pack);
    color=vec4(vec3(.095,.043,.018)*a,a);
    return;
  }
  vec4 col=texture(garment,tex);
  if(col.a<.025)discard;
  float h=tex.y;
  float fabric=smoothstep(.075,.175,h);
  float key=1.+.036*(1.-smoothstep(.1,.38,h));
  float falloff=1.-.115*smoothstep(.33,1.,h);
  float roundness=1.-.21*(1.-soft)*fabric;
  float shade=light*key*falloff*roundness*(1.-.085*pack);
  vec3 warm=mix(vec3(1.024,.993,.952),vec3(1.006,.971,.929),h);
  color=vec4(min(vec3(col.a),col.rgb*shade*warm),col.a)*opacity;
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program, "coverage"), 1);
  const casting = gl.getUniformLocation(program, "casting"),
    rail = gl.getUniformLocation(program, "rail"),
    pack = gl.getUniformLocation(program, "pack");
  const geometry = gl.getUniformLocation(program, "geometry"),
    opacity = gl.getUniformLocation(program, "opacity"),
    apex = gl.getUniformLocation(program, "apex"),
    sizeFactor = gl.getUniformLocation(program, "sizeFactor"),
    paired = gl.getUniformLocation(program, "paired"),
    pose = gl.getUniformLocation(program, "pose");
  const grid = [],
    indices = [],
    cols = 48,
    rows = 64;
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      grid.push(x / cols, y / rows);
      const n = y * (cols + 1) + x;
      if (x < cols && y < rows)
        indices.push(n, n + 1, n + cols + 1, n + 1, n + cols + 2, n + cols + 1);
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
    add(p) {
      p.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, p.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.canvas);
      for (const t of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, t, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      p.mask = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, p.mask);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, softCoverage(p));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
      p.canvas = null;
    },
    draw(list) {
      gl.viewport(0, 0, screenCanvas.width, screenCanvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // Project both sides of a turning garment before drawing either side.
      // Source-atop shadows darken only fabric already behind the garment.
      const render = ({ p, view, angle, alpha }, shadow) => {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, view.mask);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(casting, shadow ? 1 : 0);
        gl.uniform1f(rail, railView(p));
        gl.uniform1f(pack, clamp(p.pack));
        gl.bindTexture(gl.TEXTURE_2D, view.texture);
        gl.uniform1f(opacity, alpha);
        gl.uniform1f(apex, p.apex);
        gl.uniform1f(sizeFactor, p.size);
        gl.uniform1f(paired, p.side ? 1 : 0);
        gl.uniform4f(geometry, p.x, view.width, view.height, view.pivot);
        gl.uniform4f(
          pose,
          angle,
          (p.open - p.trail) * (p.side && p.home === 350 ? -p.yaw : p.yaw) * 0.32,
          p.swing,
          (p.tail - p.sway) * 0.76,
        );
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      };
      for (let i = 0; i < list.length; ) {
        const start = i;
        while (i < list.length && list[i].p === list[start].p) i++;
        if (start > 0) {
          gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
          for (let j = start; j < i; j++) render(list[j], true);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }
        for (let j = start; j < i; j++) render(list[j], false);
      }
    },
  };
}

function fallback() {
  return {
    add(p) {
      p.canvas.hidden = true;
      p.canvas.style.filter =
        "sepia(.08) brightness(.96) drop-shadow(2px 12px 15px #26120655) drop-shadow(0 3px 4px #29140536)";
      Object.assign(p.canvas.style, {
        top: (100 * 78) / 525 + "%",
        width: p.width / 7 + "%",
        height: "auto",
        transformOrigin: (100 * p.pivot) / p.width + "% 0",
      });
      stage.append(p.canvas);
    },
    draw(list) {
      for (const p of pieces) {
        p.front.canvas.hidden = true;
        if (p.side) p.side.canvas.hidden = true;
      }
      list.forEach(({ p, view, angle, alpha }, i) => {
        view.canvas.hidden = false;
        Object.assign(view.canvas.style, {
          left: (p.x - view.pivot) / 7 + "%",
          opacity: alpha,
          zIndex: i,

          transform: `rotate(${p.swing}rad) skewY(${-railView(p) * 0.13}rad) translateY(${(100 * p.apex * (1 - p.size)) / view.height}%) rotateY(${angle}rad) scale(${p.size})`,
        });
      });
    },
  };
}

const paintWire = wardrobeHooks(screenCanvas, items.length);
const renderer = makeRenderer();
let pieces = [],
  selection = -1,
  frame = 0,
  last = 0,
  elapsed = 0;
// Match the two photographed views at the same projected width during the
// turn. Only the short handoff uses both surfaces. The wire is drawn once.
function surfaces(p) {
  if (!p.side) return [{ p, view: p.front, angle: p.angle, alpha: 1 }];
  const t = clamp(p.open);
  const sign = p.home < 350 ? 1 : -1;
  const halfTurn = clamp((t - 0.2) / 0.19);
  const fade = halfTurn * halfTurn * (3 - 2 * halfTurn);
  // The photo already contains a side view. Extra turn depends on position
  // and crowding only, so mirrored slots never depend on the image crop.
  const distance = Math.abs(p.home - 350) / 236;
  const sideYaw = clamp(0.36 * Math.sqrt(distance) + (55 - Math.min(p.step, 55)) / 60, 0, 0.78);
  const close = Math.min(0.92, sideYaw + p.pack * 0.46);
  const angle = close * (1 - clamp(t / 0.29)) - Math.max(0, t - 0.29) * 1.7;
  const joint = Math.acos(clamp(p.side.width / p.front.width));
  const turn = (joint * (1 - t)) / 0.71;
  const layers = [];
  if (fade < 1) layers.push({ p, view: p.side, angle: sign * angle, alpha: 1 - fade * fade });
  if (fade > 0) layers.push({ p, view: p.front, angle: sign * turn, alpha: fade });
  return layers;
}
function draw() {
  for (const p of pieces) {
    p.swing = clamp(p.sway, -0.156, 0.156);
    paintWire(
      p.i,
      p.x,
      p.open,
      p.x - p.socket * Math.sin(p.swing),
      78 + p.socket * Math.cos(p.swing),
      p.pack,
    );
    p.angle = clamp(p.yaw * (1 - p.open) * (1 + 0.22 * p.pack), -1.31, 1.31);
  }
  const depth = (p) => p.open * 10 - Math.abs(350 - p.home) / 350;
  renderer.draw([...pieces].sort((a, b) => depth(a) - depth(b)).flatMap(surfaces));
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
      : "Garment " + (index + 1) + " of " + items.length,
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
// A private review sheet is available to the generating agent at #review.
// All cutouts use one common scale, so errors can't hide behind overlap.
function reviewSheet(rack) {
  const panel = document.createElement("section");
  panel.style.cssText =
    "background:#faf6ee;color:#39291f;width:100%;padding:20px;box-sizing:border-box";
  const title = document.createElement("h1");
  title.textContent = "Real Closet · Proportion review";
  title.style.cssText = "margin:0 0 12px;font:26px Georgia,serif";
  const grid = document.createElement("div");
  grid.style.cssText =
    "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,292px),1fr));gap:12px";
  panel.append(title, grid);
  for (const p of rack) {
    const card = document.createElement("article");
    const label = document.createElement("b");
    label.textContent =
      String(p.i + 1).padStart(2, "0") + "   " + p.fit.cut + "   /   " + Math.round(p.fit.height);
    const frame = document.createElement("canvas");
    frame.width = 800;
    frame.height = 772;
    frame.style.cssText =
      "display:block;width:100%;height:auto;position:static;filter:none;background:#dcd1bf;border-radius:6px";
    const ctx = frame.getContext("2d");
    ctx.scale(2, 2);
    ctx.fillStyle = "#70523640";
    for (const level of [0, 100, 200, 300, 355]) ctx.fillRect(0, 15 + level, 400, 1);
    for (const [view, x] of [
      [p.front, 128],
      [p.side, 322],
    ]) {
      if (view)
        ctx.drawImage(
          view.canvas,
          x - view.pivot * p.size,
          15 - p.apex * p.size,
          view.width * p.size,
          view.height * p.size,
        );
    }
    card.append(label, frame);
    if (p.fit.review) card.append(p.fit.review);
    grid.append(card);
  }
  stage.closest(".closet").hidden = true;
  document.body.style.padding = "0";
  document.body.append(panel);
}

async function show() {
  stage.ariaBusy = "true";
  message.textContent = "…";
  try {
    // Upload one texture at a time so large sets don't decode all source photos at once.
    const ready = [];
    for (const [i, item] of items.entries()) {
      try {
        const piece = await prepare(item, i, items.length);
        if (!reviewing) {
          renderer.add(piece.front);
          if (piece.side) renderer.add(piece.side);
        }
        ready.push(piece);
      } catch (err) {
        throw Error("Check image " + (i + 1) + " · " + err.message);
      }
    }
    balance(ready.map((p) => p.fit));
    stage.dataset.calibration = JSON.stringify(
      ready.map(({ fit: f }) => ({
        cut: f.cut,
        height: Math.round(f.height),
        changes: f.changes,
        review: f.review,
      })),
    );
    if (reviewing) {
      reviewSheet(ready);
      return;
    }
    pieces = ready;
    stage.dataset.selected = "-1";
    message.textContent = "";
    draw();
  } catch (err) {
    message.textContent = err.message;
  } finally {
    stage.ariaBusy = "false";
  }
}
function point(e) {
  if (!pieces.length) return;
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
show();
