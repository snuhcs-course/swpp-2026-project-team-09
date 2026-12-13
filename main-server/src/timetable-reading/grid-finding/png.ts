/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

// A PNG screenshot's pixels: 8- or 16-bit RGB or RGBA, not interlaced, what a phone saves. A 16-bit sample keeps its
// high byte.

export interface Rgba {
  width: number;
  height: number;
  rgba: Uint8Array;
}

const SIGNATURE = '89504e470d0a1a0a';

function paeth(left: number, up: number, upLeft: number): number {
  const estimate = left + up - upLeft;
  const toLeft = Math.abs(estimate - left);
  const toUp = Math.abs(estimate - up);
  const toUpLeft = Math.abs(estimate - upLeft);
  return toLeft <= toUp && toLeft <= toUpLeft ? left : toUp <= toUpLeft ? up : upLeft;
}

// Undoes each row's filter in place: `data` holds the rows, each led by its filter byte.
function unfilter(data: Uint8Array, rowBytes: number, height: number, pixelBytes: number): Uint8Array {
  const out = new Uint8Array(rowBytes * height);
  for (let y = 0; y < height; y += 1) {
    const filter = data[y * (rowBytes + 1)] ?? 0;
    for (let x = 0; x < rowBytes; x += 1) {
      const raw = data[y * (rowBytes + 1) + 1 + x] ?? 0;
      const left = x >= pixelBytes ? (out[y * rowBytes + x - pixelBytes] ?? 0) : 0;
      const up = y > 0 ? (out[(y - 1) * rowBytes + x] ?? 0) : 0;
      const upLeft = x >= pixelBytes && y > 0 ? (out[(y - 1) * rowBytes + x - pixelBytes] ?? 0) : 0;
      const predicted = [0, left, up, (left + up) >> 1, paeth(left, up, upLeft)][filter] ?? 0;
      out[y * rowBytes + x] = (raw + predicted) & 0xff;
    }
  }
  return out;
}

// A PNG file, by its path or its bytes, as RGBA bytes.
export function decodePng(source: string | Uint8Array): Rgba {
  const file = typeof source === 'string' ? readFileSync(source) : Buffer.from(source);
  const path = typeof source === 'string' ? source : 'the picture';
  if (file.subarray(0, 8).toString('hex') !== SIGNATURE) {
    throw new Error(`${path}: not a PNG`);
  }
  let width = 0;
  let height = 0;
  let colourType = 0;
  let depth = 8;
  const parts: Buffer[] = [];
  for (let at = 8; at < file.length;) {
    const length = file.readUInt32BE(at);
    const type = file.subarray(at + 4, at + 8).toString('ascii');
    const body = file.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      depth = body[8] ?? 0;
      colourType = body[9] ?? 0;
      if ((depth !== 8 && depth !== 16) || body[12] !== 0 || (colourType !== 2 && colourType !== 6)) {
        throw new Error(`${path}: only 8- or 16-bit RGB or RGBA, not interlaced`);
      }
    } else if (type === 'IDAT') {
      parts.push(body);
    }
    at += 12 + length;
  }
  const sample = depth / 8;
  const pixelBytes = (colourType === 6 ? 4 : 3) * sample;
  const rows = unfilter(inflateSync(Buffer.concat(parts)), width * pixelBytes, height, pixelBytes);
  const rgba = new Uint8Array(width * height * 4);
  for (let index = 0; index < width * height; index += 1) {
    rgba[index * 4] = rows[index * pixelBytes] ?? 0;
    rgba[index * 4 + 1] = rows[index * pixelBytes + sample] ?? 0;
    rgba[index * 4 + 2] = rows[index * pixelBytes + 2 * sample] ?? 0;
    rgba[index * 4 + 3] = colourType === 6 ? (rows[index * pixelBytes + 3 * sample] ?? 255) : 255;
  }
  return { width, height, rgba };
}
