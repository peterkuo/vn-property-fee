// Custom minimalist property deed & seal icon for vn-property-fee (#f5f3ec ink on #24473c forest slate).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.04;
  const sealR = n * 0.085;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Architectural pitched roof + deed frame + horizontal ledger lines
      const roofL = distToSegment(u, v, n * 0.20, n * 0.42, n * 0.50, n * 0.19);
      const roofR = distToSegment(u, v, n * 0.50, n * 0.19, n * 0.80, n * 0.42);
      const wallL = distToSegment(u, v, n * 0.28, n * 0.36, n * 0.28, n * 0.80);
      const wallR = distToSegment(u, v, n * 0.72, n * 0.36, n * 0.72, n * 0.80);
      const base = distToSegment(u, v, n * 0.28, n * 0.80, n * 0.72, n * 0.80);
      const line1 = distToSegment(u, v, n * 0.38, n * 0.50, n * 0.62, n * 0.50);
      const line2 = distToSegment(u, v, n * 0.38, n * 0.61, n * 0.55, n * 0.61);
      const seal = Math.hypot(u - n * 0.60, v - n * 0.66);
      const isLine = Math.min(roofL, roofR, wallL, wallR, base, line1, line2) < stroke;
      const isSeal = seal < sealR;
      const color = isSeal ? 0xd4893b : isLine ? 0xf5f3ec : 0x24473c;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
