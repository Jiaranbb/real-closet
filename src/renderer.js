import { vs, fs } from "./shaders.js";
import { clamp, mix, s } from "./math.js";
const { cos, PI } = Math;
export function setup(canvas, images, geometryList, props, layout) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    premultipliedAlpha: true,
  });
  if (!gl) throw new Error("WebGL 2 unavailable");
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    let sh = gl.createShader(type);
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = (n) => gl.getUniformLocation(program, n);
  gl.uniform1i(uniform("useHookOcclusion"), layout[0].turn ? 1 : 0);
  const spread = uniform("spread"),
    pose = uniform("pose"),
    motion = uniform("motion"),
    orient = uniform("orient"),
    opacity = uniform("opacity");
  const textures = images.map((atlas) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso)
      gl.texParameterf(
        gl.TEXTURE_2D,
        aniso.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      );
    return tex;
  });
  const meshes = geometryList.map(({ verts, idx }) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const bind = (kind, data) => {
      gl.bindBuffer(kind, gl.createBuffer());
      gl.bufferData(kind, data, gl.STATIC_DRAW);
    };
    bind(gl.ARRAY_BUFFER, verts);
    bind(gl.ELEMENT_ARRAY_BUFFER, idx);
    for (const [key, n, offset] of [
      ["coord", 3, 0],
      ["uv", 2, 3],
      ["extra", 2, 5],
    ]) {
      let l = gl.getAttribLocation(program, key);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, offset * 4);
    }
    return { vao, count: idx.length };
  });
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return function (list) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (let args of list) {
      let [i, x, y, scale, z, yaw, twist, sway, lag, lift, lum, alpha] = args;
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      const side = i >= props.length,
        id = i % props.length,
        p = props[id];
      const pack = clamp(((p.yaw - p.rest) * 18) / PI);
      // Match the projected sleeve width while the two views trade places.
      // A width discontinuity here looks like a flash at the start of a turn.
      const sideScale = 1 - 0.26 * pack;
      const seamScale = (layout[id].sideHalf * sideScale) / (layout[id].half * Math.max(0.32, cos(yaw)));
      const turned = mix(clamp(seamScale, 0.76, p.frontScale), p.frontScale, s(0.28, 0.78, p.open));
      gl.uniform1f(spread, side ? -0.26 * pack : turned - 1);
      gl.uniform4f(pose, x, y, scale, z);
      gl.uniform4f(motion, sway, lag, lift, 0);
      gl.uniform4f(orient, yaw, twist, lum, side ? 0 : 1);
      gl.bindVertexArray(meshes[i].vao);
      {
        // Project the shadow onto garments already drawn.
        gl.depthMask(false);
        gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.uniform4f(pose, x - 4, y + 6, scale, z - 0.012);
        gl.uniform1f(opacity, -alpha);
        gl.drawElements(gl.TRIANGLES, meshes[i].count, gl.UNSIGNED_SHORT, 0);
        gl.depthMask(true);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform4f(pose, x, y, scale, z);
      }
      gl.uniform1f(opacity, alpha);
      gl.drawElements(gl.TRIANGLES, meshes[i].count, gl.UNSIGNED_SHORT, 0);
    }
  };
}
