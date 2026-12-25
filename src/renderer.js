import { vs, fs } from "./women/shaders.js?v=3";
import { wireFront, wireSide } from "./women/wires.js";
export function setup(gl, images, geometryList, count) {
  const canvas = gl.canvas;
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
  const hookCut = uniform("hookCut");
  const pose = uniform("pose"),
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

      const side = i >= count;
      gl.bindTexture(gl.TEXTURE_2D, textures[Number(side)]);
      gl.uniform4f(pose, x, y, scale, z);
      gl.uniform4f(motion, sway, lag, lift, 0);
      gl.uniform4f(orient, yaw, twist, lum, side ? 0 : 1);
      gl.bindVertexArray(meshes[i].vao);
      gl.uniform1f(hookCut, (side ? wireSide : wireFront)[i % count][1]);
      gl.uniform1f(opacity, alpha);
      gl.drawElements(gl.TRIANGLES, meshes[i].count, gl.UNSIGNED_SHORT, 0);
    }
  };
}
