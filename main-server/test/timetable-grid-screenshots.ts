/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { z } from 'zod';
import type { GridGeometry } from '../src/timetable-reading/grid-finding/grid-geometry.js';
import type { SmallCopy } from '../src/timetable-reading/grid-finding/pixels.js';

// The screenshots the grid finding is checked on, read in place from the app's fixtures: each one's small copy and its
// hand-written ground truth. The four of P13 have the copy a phone's native OCR module made, in their saved ML Kit
// output (`<name>.json`); the five of P15-52 (921 × 2000, iPhone), which the app read badly in use, have the copy
// `main-server/eval/timetable-reading/pixels.ts` made (`<name>.pixels.json`). Their owner agreed on 2026-11-18 that
// the five may be public.

export const FIXTURES = new URL('../../mobile/__tests__/fixtures/timetable-ocr/', import.meta.url);
export const SAVED_GRIDS = new URL('../eval/timetable-reading/grids/', import.meta.url);

export const SCREENSHOTS = ['everytime-1', 'snutt-1', 'snutt-2', 'snutt-3'] as const;
export const NEW_SCREENSHOTS = ['everytime-2', 'everytime-dark-1', 'snutt-4', 'snutt-dark-1', 'snutt-grey-1'] as const;

function readJson(url: URL): unknown {
  return JSON.parse(readFileSync(url, 'utf8'));
}

const copySchema = z.object({
  pixels: z.object({ width: z.number(), height: z.number(), scale: z.number(), rgba: z.string() }),
});

const truthSchema = z.object({ times: z.array(z.unknown()) });

const gridSchema = z.object({
  columns: z.number(),
  blocks: z.array(
    z.object({
      column: z.number(),
      top: z.number(),
      bottom: z.number(),
      colour: z.tuple([z.number(), z.number(), z.number()]),
      fades: z.boolean(),
      side: z.enum(['left', 'right']).optional(),
    }),
  ),
});

// The picture's small copy, from `<name>.json` or else `<name>.pixels.json`.
export function savedCopy(name: string): SmallCopy {
  const file = (SCREENSHOTS as readonly string[]).includes(name) ? `${name}.json` : `${name}.pixels.json`;
  return copySchema.parse(readJson(new URL(file, FIXTURES))).pixels;
}

// How many class times the ground truth holds.
export function truthCount(name: string): number {
  return truthSchema.parse(readJson(new URL(`${name}.truth.json`, FIXTURES))).times.length;
}

// The grid saved for the server's experiment and tests (`eval/timetable-reading/grids/<name>.json`).
export function savedGrid(name: string): GridGeometry {
  return gridSchema.parse(readJson(new URL(`${name}.json`, SAVED_GRIDS)));
}
