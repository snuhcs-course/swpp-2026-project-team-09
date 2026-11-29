/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { gridGeometry } from '@/features/timetable-ocr/grid-geometry';

// P05 ticket 92: a drawn timetable of any layout, 330 wide as the native module's small copy, for the grid finder's
// cases: how many day columns and how wide, where 9:00 is, how high an hour is and how high the picture, and its
// background and line colours.

export type Rgb = [number, number, number];

export interface Layout {
  columns: number;
  columnWidth: number;
  left: number;
  top: number;
  hour: number;
  height: number;
  background: Rgb;
  line: Rgb;
}

const WIDTH = 330;

export const LIGHT_LAYOUT: Layout = {
  columns: 5,
  columnWidth: 60,
  left: 30,
  top: 120,
  hour: 40,
  height: 717,
  background: [255, 255, 255],
  line: [225, 225, 225],
};

export const DARK_LAYOUT: Layout = { ...LIGHT_LAYOUT, background: [28, 28, 30], line: [44, 44, 46] };

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64(bytes: Uint8Array): string {
  const out: string[] = [];
  for (let index = 0; index < bytes.length; index += 3) {
    const triple = ((bytes[index] ?? 0) << 16) | ((bytes[index + 1] ?? 0) << 8) | (bytes[index + 2] ?? 0);
    const left = bytes.length - index;
    out.push(
      ALPHABET[(triple >> 18) & 63] ?? '',
      ALPHABET[(triple >> 12) & 63] ?? '',
      left > 1 ? (ALPHABET[(triple >> 6) & 63] ?? '') : '=',
      left > 2 ? (ALPHABET[triple & 63] ?? '') : '=',
    );
  }
  return out.join('');
}

// The grid as the finder gives it: each block as "column top–bottom", with "fades" and its side when it has them, and
// each skipped block as "column reason".
export interface Found {
  blocks: string[];
  skipped: string[];
}

export class DrawnTimetable {
  private readonly rgba: Uint8Array;

  constructor(readonly layout: Layout) {
    this.rgba = new Uint8Array(WIDTH * layout.height * 4).fill(255);
    this.fill(0, 0, WIDTH, layout.height, layout.background);
    const bottom = Math.min(layout.height, layout.top + 13 * layout.hour);
    for (let index = 0; index <= layout.columns; index += 1) {
      const x = layout.left + index * layout.columnWidth;
      this.fill(x, layout.top - 30, x + 1, bottom, layout.line);
    }
    for (let hour = 0; hour <= 12; hour += 1) {
      const y = layout.top + hour * layout.hour;
      this.fill(0, y, WIDTH, y + 1, layout.line);
    }
  }

  // The row of a time, 9.5 for 9:30.
  row(hours: number): number {
    return this.layout.top + (hours - 9) * this.layout.hour;
  }

  fill(x0: number, y0: number, x1: number, y1: number, [red, green, blue]: Rgb): void {
    for (let y = Math.max(0, Math.round(y0)); y < Math.min(this.layout.height, Math.round(y1)); y += 1) {
      for (let x = Math.max(0, Math.round(x0)); x < Math.min(WIDTH, Math.round(x1)); x += 1) {
        const index = (y * WIDTH + x) * 4;
        this.rgba[index] = red;
        this.rgba[index + 1] = green;
        this.rgba[index + 2] = blue;
      }
    }
  }

  // A class block in day column `day` from `from` to `to` hours, across the share `a` to `b` of the column.
  block(day: number, from: number, to: number, colour: Rgb, a = 0, b = 1): this {
    const { left, columnWidth } = this.layout;
    const x0 = left + day * columnWidth + 1;
    this.fill(x0 + (columnWidth - 1) * a, this.row(from), x0 + (columnWidth - 1) * b, this.row(to), colour);
    return this;
  }

  found(): Found | null {
    const grid = gridGeometry({ width: WIDTH, height: this.layout.height, scale: 1, rgba: base64(this.rgba) });
    if (grid === null) {
      return null;
    }
    return {
      blocks: grid.blocks.map(
        ({ column, top, bottom, fades, side }) =>
          `${column} ${Math.round(top)}–${Math.round(bottom)}${fades ? ' fades' : ''}${side === undefined ? '' : ` ${side}`}`,
      ),
      skipped: grid.skipped.map(({ column, reason }) => `${column} ${reason}`),
    };
  }
}
