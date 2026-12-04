/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { gridGeometry } from '../src/timetable-reading/grid-finding/grid-geometry.js';
import { savedCopy } from './timetable-grid-screenshots.js';

// P05 tickets 90 and 92: the user's 에브리타임 timetable (dark, 1032 × 2000). Friday's one class, a long name over seven
// lines at the picture's right edge, was kept back as cut at its top, and Thursday's 공학수학 2 was cut in two. The
// server's test of the same picture is timetable-reading-everytime-dark-2.unit.test.ts.

describe('the grid of the user’s 에브리타임 timetable', () => {
  const grid = gridGeometry(savedCopy('everytime-dark-2'));
  const blocks = grid?.blocks.map(({ column, top, bottom, fades }) => [
    column,
    Math.round(top),
    Math.round(bottom),
    fades,
  ]);

  it('sends all eleven blocks of the week and keeps none back', () => {
    expect(grid?.skipped).toEqual([]);
    expect(grid?.blocks.map(({ column }) => column)).toEqual([0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 4]);
  });

  it('sends Friday’s 13:00–15:50 block whole, at the picture’s right edge, and Thursday’s 11:00 block in one piece', () => {
    expect(blocks).toContainEqual([4, 766, 1151, false]);
    expect(blocks).toContainEqual([3, 497, 666, false]);
  });
});
