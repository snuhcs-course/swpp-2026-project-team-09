/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { gridGeometry } from '../src/timetable-reading/grid-finding/grid-geometry.js';
import { readFileSync } from 'node:fs';
import { smallCopy } from '../src/timetable-reading/grid-finding/small-copy.js';
import { decodedPicture } from '../src/timetable-reading/picture-grid.js';
import { FIXTURES, NEW_SCREENSHOTS, savedGrid, SCREENSHOTS } from './timetable-grid-screenshots.js';

// The grid found from the screenshot itself, as the server finds it (P06 ticket 213): the picture decoded by the route's
// own decoder (`decodedPicture`, sharp), its small copy made here and not on a phone, and the grid found on that copy. It must be the grid saved for the server's experiment and tests,
// within a pixel of the picture at each block's top and bottom.

async function fromPicture(name: string): Promise<ReturnType<typeof gridGeometry>> {
  return gridGeometry(smallCopy(await decodedPicture(readFileSync(new URL(`${name}.png`, FIXTURES)))));
}

describe.each([...SCREENSHOTS, ...NEW_SCREENSHOTS])('the grid found from the picture of %s', (name) => {
  it('is the saved grid, each block’s top and bottom within a pixel', async () => {
    const saved = savedGrid(name);
    const grid = await fromPicture(name);

    expect(grid?.columns).toBe(saved.columns);
    expect(grid?.blocks).toHaveLength(saved.blocks.length);
    saved.blocks.forEach((block, index) => {
      const found = grid?.blocks[index];
      expect([found?.column, found?.side, found?.fades]).toEqual([block.column, block.side, block.fades]);
      expect(Math.abs((found?.top ?? Number.NaN) - block.top)).toBeLessThanOrEqual(1);
      expect(Math.abs((found?.bottom ?? Number.NaN) - block.bottom)).toBeLessThanOrEqual(1);
    });
  });
});

// The user's 에브리타임 timetable (dark), whose grid `timetable-grid-everytime-dark-2.unit.test.ts` checks on its saved
// copy.
describe('the grid found from the picture of everytime-dark-2', () => {
  it('holds the eleven blocks of the week, Friday’s and Thursday’s 11:00 whole', async () => {
    const grid = await fromPicture('everytime-dark-2');
    const near = (column: number, top: number, bottom: number): boolean =>
      grid?.blocks.some(
        (block) =>
          block.column === column &&
          !block.fades &&
          Math.abs(block.top - top) <= 1 &&
          Math.abs(block.bottom - bottom) <= 1,
      ) ?? false;

    expect(grid?.skipped).toEqual([]);
    expect(grid?.blocks.map(({ column }) => column)).toEqual([0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 4]);
    expect([near(4, 766, 1151), near(3, 497, 666)]).toEqual([true, true]);
  });
});
