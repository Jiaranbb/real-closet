import { deflateSync } from "node:zlib";

// Tiny independently encoded two-panel fixture, no personal photos.
function chunk(tag, payload) {
  const data = Buffer.concat([Buffer.from(tag), payload]);
  const length = Buffer.alloc(4), checksum = Buffer.alloc(4);
  length.writeUInt32BE(payload.length);
  let sum = -1;
  for (const byte of data) {
    sum ^= byte;
    for (let b = 0; b < 8; b++) sum = (sum >>> 1) ^ (0xedb88320 & -(sum & 1));
  }
  checksum.writeUInt32BE(~sum >>> 0);
  return Buffer.concat([length, data, checksum]);
}

export function sheetPNG(mode = "normal") {
  const header = Buffer.alloc(13), width = 80, height = 60;
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const rows = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const front = x >= 5 && x < 42;
    const side = mode !== "single" && x >= 52 && x < 70;
    if (mode === "opaque" || ((front || side) && y >= (mode === "crop" ? 0 : 5) && y < 55))
      rows[y * (1 + 4 * width) + 4 * x + 4] = 255;
  }
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0)),
  ]);
}
