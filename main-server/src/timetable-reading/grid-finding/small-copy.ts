/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SmallCopy } from './pixels.js';

// The copy the grid finding reads, as the app's native OCR module made it (`SnuNowOcrModule.kt`:
// `Bitmap.createScaledBitmap` with filtering, 330 wide): `width` wide (never up), the aspect kept, sampled bilinearly
// at each pixel's centre.
export function smallCopy(image: { width: number; height: number; rgba: Uint8Array }, width = 330): SmallCopy {
  const outWidth = Math.min(width, image.width);
  const scale = image.width / outWidth;
  const outHeight = Math.round(image.height / scale);
  const out = new Uint8Array(outWidth * outHeight * 4);
  const at = (x: number, y: number, channel: number): number =>
    image.rgba[(Math.min(image.height - 1, y) * image.width + Math.min(image.width - 1, x)) * 4 + channel] ?? 0;
  for (let y = 0; y < outHeight; y += 1) {
    const sy = Math.max(0, (y + 0.5) * (image.height / outHeight) - 0.5);
    const y0 = Math.floor(sy);
    const fy = sy - y0;
    for (let x = 0; x < outWidth; x += 1) {
      const sx = Math.max(0, (x + 0.5) * scale - 0.5);
      const x0 = Math.floor(sx);
      const fx = sx - x0;
      for (let channel = 0; channel < 4; channel += 1) {
        const top = at(x0, y0, channel) * (1 - fx) + at(x0 + 1, y0, channel) * fx;
        const bottom = at(x0, y0 + 1, channel) * (1 - fx) + at(x0 + 1, y0 + 1, channel) * fx;
        out[(y * outWidth + x) * 4 + channel] = Math.round(top * (1 - fy) + bottom * fy);
      }
    }
  }
  return { width: outWidth, height: outHeight, scale, rgba: out };
}
