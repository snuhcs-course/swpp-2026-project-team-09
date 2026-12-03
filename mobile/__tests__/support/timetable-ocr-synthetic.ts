/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PixelImage, pixelImage } from '@/features/timetable-ocr/pixels';

// A drawn timetable for the pixel steps' unit tests: a picture 330 wide (717 high unless asked) with grid lines. White
// with grey lines by default; a theme draws it dark.

export const WIDTH = 330;
export const HEIGHT = 717;
// Five columns 60 wide from x = 30; 9:00 at y = 120 and 40 pixels an hour.
export const LEFT = 30;
export const COLUMN = 60;
export const TOP = 120;
export const HOUR = 40;

export function rowOf(hours: number): number {
  return TOP + (hours - 9) * HOUR;
}

export type Colour = [number, number, number];

export interface Theme {
  background: Colour;
  grid: Colour;
}

export const LIGHT: Theme = { background: [255, 255, 255], grid: [225, 225, 225] };
// iOS's dark mode: system background #1c1c1e, separators #2c2c2e.
export const DARK: Theme = { background: [28, 28, 30], grid: [44, 44, 46] };

export class Canvas {
  readonly rgba: Uint8Array;

  constructor(
    readonly height = HEIGHT,
    background: Colour = LIGHT.background,
  ) {
    this.rgba = new Uint8Array(WIDTH * height * 4).fill(255);
    this.fill(0, 0, WIDTH, height, background);
  }

  set(x: number, y: number, [red, green, blue]: Colour): void {
    if (x >= 0 && y >= 0 && x < WIDTH && y < this.height) {
      const index = (y * WIDTH + x) * 4;
      this.rgba[index] = red;
      this.rgba[index + 1] = green;
      this.rgba[index + 2] = blue;
    }
  }

  // Rows and columns are rounded: 9 + 1.55 hours is row 182.00000000000003, which a typed array would not index.
  fill(x0: number, y0: number, x1: number, y1: number, colour: Colour): void {
    for (let y = Math.round(y0); y < Math.round(y1); y += 1) {
      for (let x = Math.round(x0); x < Math.round(x1); x += 1) {
        this.set(x, y, colour);
      }
    }
  }

  image(): PixelImage {
    return pixelImage(WIDTH, this.height, this.rgba);
  }

  base64(): string {
    return encodeBase64(this.rgba);
  }
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function encodeBase64(bytes: Uint8Array): string {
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

// The grid: a vertical line at each column edge and a horizontal one at each hour from 9 to `last`.
export function gridCanvas(columns = 5, theme = LIGHT, height = HEIGHT, last = 21): Canvas {
  const canvas = new Canvas(height, theme.background);
  for (let index = 0; index <= columns; index += 1) {
    canvas.fill(LEFT + index * COLUMN, 90, LEFT + index * COLUMN + 1, rowOf(last), theme.grid);
  }
  for (let hour = 9; hour <= last; hour += 1) {
    canvas.fill(0, rowOf(hour), WIDTH, rowOf(hour) + 1, theme.grid);
  }
  return canvas;
}

// iOS's system colours, as timetable apps paint blocks in dark mode.
export const GREEN: Colour = [48, 209, 88];
export const ORANGE: Colour = [255, 159, 10];
export const BLUE: Colour = [10, 132, 255];
