/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { endIsUncertain, findBlocks, splitAtSeparators } from '../src/timetable-reading/grid-finding/blocks.js';
import { columnsFromGridLines } from '../src/timetable-reading/grid-finding/grid.js';
import { COLUMN, gridCanvas, HEIGHT, HOUR, LEFT, rowOf } from './timetable-grid-synthetic.js';

// The pixel steps on drawn timetables: the columns from the grid lines, the blocks and their ends.

const BLUE: [number, number, number] = [73, 150, 225];
const TEAL: [number, number, number] = [97, 204, 199];
const COLUMNS = columnsFromGridLines(gridCanvas().image(), 72, 645) ?? [];
// Below the drawn day header, whose letters stand at y 95 to 105.
const HEADER_BOTTOM = 110;

describe('the columns', () => {
  it('come from the vertical grid lines', () => {
    const columns = columnsFromGridLines(gridCanvas().image(), 72, 645);
    expect(columns?.map((column) => [column.weekday, column.left, column.right])).toEqual(
      ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day, index) => [
        day,
        LEFT + index * COLUMN,
        LEFT + (index + 1) * COLUMN,
      ]),
    );
  });
});

describe('the blocks', () => {
  it('are cut at a column edge: two same-coloured blocks side by side become two', () => {
    const canvas = gridCanvas();
    // 근장 on 수 and 목, one colour, touching across the column edge.
    canvas.fill(LEFT + 2 * COLUMN + 1, rowOf(16), LEFT + 4 * COLUMN, rowOf(18), TEAL);
    const blocks = findBlocks(canvas.image(), COLUMNS, HOUR, HEADER_BOTTOM);
    expect(blocks.map((block) => [block.column.weekday, block.y0, block.y1])).toEqual([
      ['wednesday', rowOf(16), rowOf(18)],
      ['thursday', rowOf(16), rowOf(18)],
    ]);
  });

  it('stacked in one colour are split at a thin lighter line', () => {
    const canvas = gridCanvas();
    const x0 = LEFT + 1;
    canvas.fill(x0, rowOf(10), x0 + COLUMN - 1, rowOf(13), BLUE);
    canvas.fill(x0, rowOf(11.5), x0 + COLUMN - 1, rowOf(11.5) + 1, [160, 200, 240]);
    expect(splitAtSeparators(canvas.image(), { x0, x1: x0 + COLUMN - 1, y0: rowOf(10), y1: rowOf(13) })).toEqual([
      rowOf(11.5),
    ]);
    const blocks = findBlocks(canvas.image(), COLUMNS, HOUR, HEADER_BOTTOM);
    expect(blocks.map((block) => [block.y0, block.y1])).toEqual([
      [rowOf(10), rowOf(11.5)],
      [rowOf(11.5) + 1, rowOf(13)],
    ]);
  });
});

describe('a block’s end', () => {
  it('that fade out at the bottom, or reach the picture’s end, have an uncertain end', () => {
    const canvas = gridCanvas();
    const x0 = LEFT + 1;
    canvas.fill(x0, rowOf(10), x0 + COLUMN - 1, rowOf(11), BLUE);
    for (let step = 0; step < 15; step += 1) {
      canvas.fill(x0, rowOf(11) - 15 + step, x0 + COLUMN - 1, rowOf(11) - 14 + step, [
        73 + step * 3,
        150 + step * 2,
        225,
      ]);
    }
    canvas.fill(x0 + COLUMN, rowOf(10), x0 + 2 * COLUMN - 1, rowOf(11), BLUE);
    canvas.fill(x0 + 2 * COLUMN, rowOf(19), x0 + 3 * COLUMN - 1, HEIGHT, BLUE);
    const image = canvas.image();
    const blocks = findBlocks(image, COLUMNS, HOUR, HEADER_BOTTOM);
    expect(blocks.map((block) => [block.column.weekday, endIsUncertain(image, block)])).toEqual([
      ['monday', true],
      ['tuesday', false],
      ['wednesday', true],
    ]);
  });
});
