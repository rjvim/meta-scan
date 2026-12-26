/**
 * Draws the toolbar icons without an image library: a rounded square in the
 * project's primary colour with a white lens, written as PNG with zlib.
 */
import { deflateSync } from "node:zlib";

const PRIMARY = [0x4a, 0x6c, 0xf7] as const;
const SAMPLES = 4;

function crc32(buf: Buffer): number {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

/** Coverage 0..1 of the point (x, y) in a unit square, by shape. */
function shade(x: number, y: number): { bg: boolean; fg: boolean } {
  const r = 0.22;
  const dx = Math.max(Math.abs(x - 0.5) - (0.5 - r), 0);
  const dy = Math.max(Math.abs(y - 0.5) - (0.5 - r), 0);
  const bg = dx * dx + dy * dy <= r * r;
  const lens = Math.hypot(x - 0.44, y - 0.44);
  const ring = lens <= 0.24 && lens >= 0.14;
  // handle: a thick segment from the ring to the lower right
  const ax = 0.61, ay = 0.61, bx = 0.78, by = 0.78;
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  const handle = Math.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay))) <= 0.05;
  return { bg, fg: ring || handle };
}

export function drawIcon(size: number): Buffer {
  const rows: Buffer[] = [];
  for (let py = 0; py < size; py++) {
    const row = Buffer.alloc(1 + size * 4);
    for (let px = 0; px < size; px++) {
      let bg = 0, fg = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const s = shade((px + (sx + 0.5) / SAMPLES) / size, (py + (sy + 0.5) / SAMPLES) / size);
          if (s.bg) bg++;
          if (s.bg && s.fg) fg++;
        }
      }
      const total = SAMPLES * SAMPLES;
      const alpha = bg / total;
      const white = bg ? fg / bg : 0;
      const o = 1 + px * 4;
      row[o] = Math.round(PRIMARY[0] + (255 - PRIMARY[0]) * white);
      row[o + 1] = Math.round(PRIMARY[1] + (255 - PRIMARY[1]) * white);
      row[o + 2] = Math.round(PRIMARY[2] + (255 - PRIMARY[2]) * white);
      row[o + 3] = Math.round(alpha * 255);
    }
    rows.push(row);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8 bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export const ICON_SIZES = [16, 32, 48, 128] as const;
