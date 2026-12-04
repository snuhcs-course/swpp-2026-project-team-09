/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { DARK_LAYOUT, DrawnTimetable, type Found, LIGHT_LAYOUT } from './timetable-grid-drawn.js';

// P05 ticket 92: the grid finder on drawn timetables of every kind a real one can be. Every class block is sent, but a
// block cut at the picture's top, whose start is not on the picture, and two side by side whose rows or colours are not
// those of two whole classes (PR 811's review).

const BLUE: [number, number, number] = [10, 132, 255];
const ORANGE: [number, number, number] = [255, 159, 10];
const GREEN: [number, number, number] = [48, 209, 88];
const TEAL: [number, number, number] = [88, 192, 182];

const CASES: [string, () => DrawnTimetable, Found][] = [
  [
    'blocks in the first and last columns, light',
    () => new DrawnTimetable(LIGHT_LAYOUT).block(0, 10, 11.25, BLUE).block(4, 15, 16.5, GREEN),
    { blocks: ['0 160–210', '4 360–420'], skipped: [] },
  ],
  [
    'blocks in the first and last columns, dark',
    () => new DrawnTimetable(DARK_LAYOUT).block(0, 10, 11.25, BLUE).block(4, 10, 11.25, TEAL),
    { blocks: ['0 160–210', '4 160–210'], skipped: [] },
  ],
  [
    'blocks on the first hour, right under the day header',
    () => new DrawnTimetable(LIGHT_LAYOUT).block(1, 9, 10.25, BLUE).block(3, 9, 10.25, ORANGE),
    { blocks: ['1 120–170', '3 120–170'], skipped: [] },
  ],
  [
    'a class cut at the picture’s bottom, sent fading for the server to read its end',
    () => new DrawnTimetable({ ...LIGHT_LAYOUT, height: 600 }).block(1, 10, 11.25, BLUE).block(3, 20, 22, ORANGE),
    { blocks: ['1 160–210', '3 560–598 fades'], skipped: [] },
  ],
  [
    'a class cut at the picture’s top, kept back: its start is not on the picture',
    () => {
      const drawn = new DrawnTimetable({ ...LIGHT_LAYOUT, top: 20 }).block(2, 11, 12, ORANGE);
      drawn.fill(31, 0, 89, 60, BLUE);
      return drawn;
    },
    { blocks: ['2 100–140'], skipped: ['0 start-uncertain'] },
  ],
  [
    'classes of 15 minutes, 30 minutes and 4 hours',
    () => new DrawnTimetable(LIGHT_LAYOUT).block(0, 10, 10.25, BLUE).block(1, 10, 10.5, ORANGE).block(2, 13, 17, GREEN),
    { blocks: ['0 160–170', '1 160–180', '2 280–440'], skipped: [] },
  ],
  [
    'a class off the half-hour grid, 10:10–11:20',
    () => new DrawnTimetable(LIGHT_LAYOUT).block(1, 10 + 10 / 60, 11 + 20 / 60, BLUE).block(3, 10, 11, ORANGE),
    { blocks: ['1 167–213', '3 160–200'], skipped: [] },
  ],
  [
    'two classes side by side, sent each with its side',
    () =>
      new DrawnTimetable(LIGHT_LAYOUT)
        .block(1, 10, 11, ORANGE)
        .block(3, 15, 16.5, GREEN, 0, 0.48)
        .block(3, 15, 16.5, BLUE, 0.52, 1),
    { blocks: ['1 160–200', '3 360–420 left', '3 360–420 right'], skipped: [] },
  ],
  [
    'two classes side by side cut at the picture’s top, kept back: their start is not on the picture',
    () => {
      const drawn = new DrawnTimetable({ ...LIGHT_LAYOUT, top: 20 }).block(2, 11, 12, ORANGE);
      drawn.fill(31, 0, 59, 60, BLUE);
      drawn.fill(62, 0, 90, 60, GREEN);
      return drawn;
    },
    { blocks: ['2 100–140'], skipped: ['0 start-uncertain', '0 start-uncertain'] },
  ],
  [
    'two classes side by side that only partly overlap, kept back: their rows are not one range',
    () =>
      new DrawnTimetable(LIGHT_LAYOUT)
        .block(1, 10, 11, ORANGE)
        .block(3, 10, 12, GREEN, 0, 0.48)
        .block(3, 11, 13, BLUE, 0.52, 1),
    { blocks: ['1 160–200'], skipped: ['3 too-narrow', '3 too-narrow'] },
  ],
  [
    'a class right above two side by side, kept back with them: the halves are not one colour',
    () =>
      new DrawnTimetable(LIGHT_LAYOUT)
        .block(1, 10, 11, ORANGE)
        .block(3, 10, 11, GREEN)
        .block(3, 11, 13, BLUE, 0, 0.48)
        .block(3, 11, 13, ORANGE, 0.52, 1),
    { blocks: ['1 160–200'], skipped: ['3 too-narrow', '3 too-narrow'] },
  ],
  [
    'three classes side by side, kept back: a half holds two of them',
    () =>
      new DrawnTimetable(LIGHT_LAYOUT)
        .block(1, 10, 11, ORANGE)
        .block(3, 15, 16.5, GREEN, 0, 0.31)
        .block(3, 15, 16.5, ORANGE, 0.35, 0.65)
        .block(3, 15, 16.5, BLUE, 0.69, 1),
    { blocks: ['1 160–200'], skipped: ['3 too-narrow', '3 too-narrow'] },
  ],
  [
    'two classes back to back in two colours',
    () =>
      new DrawnTimetable(LIGHT_LAYOUT).block(1, 10, 11.25, BLUE).block(1, 11.25, 12.5, ORANGE).block(3, 10, 11, GREEN),
    { blocks: ['1 160–210', '1 210–260', '3 160–200'], skipped: [] },
  ],
  [
    'a Saturday column, six days',
    () =>
      new DrawnTimetable({ ...LIGHT_LAYOUT, columns: 6, columnWidth: 50 })
        .block(0, 10, 11, BLUE)
        .block(3, 13, 14, GREEN)
        .block(5, 10, 11, ORANGE),
    { blocks: ['0 160–200', '3 280–320', '5 160–200'], skipped: [] },
  ],
  [
    'a small picture, 20 pixels an hour',
    () =>
      new DrawnTimetable({ ...LIGHT_LAYOUT, hour: 20, height: 420, top: 80 })
        .block(0, 10, 11.25, BLUE)
        .block(2, 12, 12.75, ORANGE)
        .block(4, 14, 16, GREEN),
    { blocks: ['0 100–125', '2 140–155', '4 180–220'], skipped: [] },
  ],
  [
    'a large picture, 70 pixels an hour',
    () =>
      new DrawnTimetable({ ...LIGHT_LAYOUT, hour: 70, height: 1000, top: 100 })
        .block(0, 10, 11.25, BLUE)
        .block(4, 14, 16, GREEN),
    { blocks: ['0 170–258', '4 450–590'], skipped: [] },
  ],
];

describe.each(CASES)('the grid of a drawn timetable: %s', (_, drawn, expected) => {
  it('sends every class block', () => {
    expect(drawn().found()).toEqual(expected);
  });
});
