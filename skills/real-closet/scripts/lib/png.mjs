// Read only the alpha plane. The original PNG bytes go into the offline HTML.
import * as zlib from "node:zlib";

// Node 20 does not expose zlib.crc32.
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
  return n;
});
function crc32(data) {
  if (zlib.crc32) return zlib.crc32(data);
  let crc = 0xffffffff;
  for (const byte of data) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
  return da <= db && da <= dc ? a : db <= dc ? b : c;
}

export function pngAlpha(bytes) {
  if (bytes.toString("hex", 0, 8) !== "89504e470d0a1a0a")
    throw Error("Expected a transparent two-view PNG");
  const chunks = [];
  let header, transparency, end = false;
  for (let pos = 8; pos + 12 <= bytes.length;) {
    const size = bytes.readUInt32BE(pos);
    const name = bytes.toString("latin1", pos + 4, pos + 8);
    const next = pos + size + 12;
    if (next > bytes.length || crc32(bytes.subarray(pos + 4, next - 4)) !== bytes.readUInt32BE(next - 4))
      throw Error("Damaged PNG chunk: " + name);
    const body = bytes.subarray(pos + 8, next - 4);
    if (name === "IHDR" && pos === 8 && size === 13) header = body;
    if (name === "tRNS") transparency = body;
    if (name === "IDAT") chunks.push(body);
    if (name === "IEND") { end = size === 0; break; }
    pos = next;
  }
  if (!header || !chunks.length || !end) throw Error("Incomplete PNG");
  const width = header.readUInt32BE(0), height = header.readUInt32BE(4);
  const depth = header[8], type = header[9];
  if (!width || !height || width * height > 32 * 1024 * 1024)
    throw Error("Invalid or oversized PNG (maximum 32 megapixels)");
  if (header[10] || header[11] || header[12])
    throw Error("Export as a non-interlaced transparent PNG");
  const indexed = type === 3 && transparency && [1, 2, 4, 8].includes(depth);
  if (!indexed && !([4, 6].includes(type) && [8, 16].includes(depth)))
    throw Error("Use a transparent RGBA PNG with real alpha");
  const bits = indexed ? depth : (type === 6 ? 4 : 2) * depth;
  const step = Math.ceil(bits / 8), pitch = Math.ceil(width * bits / 8) + 1;
  const raw = zlib.inflateSync(Buffer.concat(chunks), { maxOutputLength: pitch * height });
  if (raw.length !== pitch * height) throw Error("Incomplete PNG scanlines");
  const alpha = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const start = y * pitch + 1, filter = raw[start - 1];
    if (filter > 4) throw Error("Invalid PNG filter");
    for (let i = start; filter && i < start + pitch - 1; i++) {
      const left = i >= start + step ? raw[i - step] : 0;
      const above = y ? raw[i - pitch] : 0;
      const corner = y && i >= start + step ? raw[i - pitch - step] : 0;
      raw[i] += filter === 1 ? left : filter === 2 ? above :
        filter === 3 ? (left + above) >>> 1 : paeth(left, above, corner);
    }
    for (let x = 0; x < width; x++) {
      if (indexed) {
        const bit = x * depth;
        const index = (raw[start + (bit >> 3)] >> (8 - depth - (bit % 8))) & ((1 << depth) - 1);
        alpha[y * width + x] = transparency[index] ?? 255;
      } else {
        alpha[y * width + x] = raw[start + (x + 1) * step - depth / 8];
      }
    }
  }
  return { width, height, alpha };
}
