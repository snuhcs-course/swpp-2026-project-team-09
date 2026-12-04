/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Weekday } from '../labels.js';
import { BLOCK, FAINT, type PixelImage } from './pixels.js';

// ① The grid's columns, in the small copy's pixels, found from its vertical lines.

const WEEK: Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export interface Column {
  weekday: Weekday;
  left: number;
  right: number;
}

// Columns centred on x0 + d × i for the days 0 … last, each edge halfway to the next centre.
function columnsAround(x0: number, d: number, last: number): Column[] {
  return WEEK.slice(0, last + 1).map((weekday, index) => ({
    weekday,
    left: x0 + d * (index - 0.5),
    right: x0 + d * (index + 0.5),
  }));
}

// A pixel of a grid line: grey and a little off the background, lighter or darker (`pixels.ts`).
function gridGrey(image: PixelImage, index: number): boolean {
  return image.kind[index] === FAINT;
}

// Whether a block's coloured pixel meets a pixel of another colour between x − 1 and x.
function colourEdge(image: PixelImage, index: number): boolean {
  const left = index - 1;
  if (image.kind[index] !== BLOCK && image.kind[left] !== BLOCK) {
    return false;
  }
  let difference = 0;
  for (let channel = 0; channel < 3; channel += 1) {
    difference += Math.abs((image.rgba[index * 4 + channel] ?? 0) - (image.rgba[left * 4 + channel] ?? 0));
  }
  return difference > 60;
}

// The pixel columns that are grey, or where a block's side runs, far more often than their neighbours.
function verticalPeaks(image: PixelImage, top: number, bottom: number): number[] {
  const counts: number[] = [];
  const y0 = Math.max(0, Math.round(top));
  const y1 = Math.min(image.height, Math.round(bottom));
  for (let x = 0; x < image.width; x += 1) {
    let count = 0;
    for (let y = y0; y < y1; y += 1) {
      const index = y * image.width + x;
      if (gridGrey(image, index) || (x > 0 && colourEdge(image, index))) {
        count += 1;
      }
    }
    counts.push(count);
  }
  return counts.flatMap((count, x) => {
    const around = [counts[x - 3], counts[x - 2], counts[x + 2], counts[x + 3]].filter((one) => one !== undefined);
    const ground = around.reduce((sum, one) => sum + one, 0) / Math.max(1, around.length);
    const peak = count >= (counts[x - 1] ?? 0) && count > (counts[x + 1] ?? 0);
    return peak && count >= (y1 - y0) * 0.1 && count >= ground * 2 + 5 ? [x] : [];
  });
}

// The even spacing that the most peaks fall on, within a pixel and a half; of two equally good, the wider.
function evenSpacing(peaks: readonly number[], width: number): { d: number; matched: number[] } | null {
  let best: { d: number; matched: number[] } | null = null;
  const tries = peaks.flatMap((anchor) =>
    peaks.flatMap((other) =>
      other > anchor ? [1, 2, 3].map((steps) => ({ anchor, d: (other - anchor) / steps })) : [],
    ),
  );
  for (const { anchor, d } of tries.filter((one) => one.d >= width / 9 && one.d <= width / 4)) {
    const matched = peaks.filter((x) => {
      const offset = (x - anchor) / d;
      return Math.abs(offset - Math.round(offset)) * d <= 1.5;
    });
    if (
      best === null ||
      matched.length > best.matched.length ||
      (matched.length === best.matched.length && d > best.d)
    ) {
      best = { d, matched };
    }
  }
  return best;
}

// The columns from the vertical grid lines: the peaks fitted to evenly spaced lines.
// The block sides stand in for lines that the small copy lost: scaled down to a quarter, a one-pixel line falls
// between the pixels that the scaling reads. The lines not seen are filled in, out to the picture's right edge and
// left until the label strip, which is narrower than a column. The first column is 월.
export function columnsFromGridLines(image: PixelImage, top: number, bottom: number): Column[] | null {
  const spacing = evenSpacing(verticalPeaks(image, top, bottom), image.width);
  if (spacing === null || spacing.matched.length < 3) {
    return null;
  }
  const { d } = spacing;
  let first = Math.min(...spacing.matched);
  let last = Math.max(...spacing.matched);
  while (first - d >= -d * 0.1) {
    first -= d;
  }
  while (last + d <= image.width + d * 0.1) {
    last += d;
  }
  const count = Math.round((last - first) / d);
  return count < 3 || count > 7 ? null : columnsAround(first + d / 2, d, count - 1);
}
