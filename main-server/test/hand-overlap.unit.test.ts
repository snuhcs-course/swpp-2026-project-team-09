/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mealBounds } from '../src/assistant/free-time/band-range.js';
import { type DayItem } from '../src/assistant/free-time/free-time.js';
import { cutByWindow, overlapBand } from '../src/assistant/free-time/hand-overlap.js';
import { askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';

// A time the User set by hand may run into their own items, and the card says what it costs (the user, 2026-11-30:
// "허용하되 고지하는 식으로 하는건 어떠려나? … 때로는 수업을 한 10분 늦게 가는 것을 생각할 수도 있긴 하잖아").
// Partitions: no window; a window into the start of the next item, out of the end of the item before, both, wholly inside
// one, covering one whole; only a start or only an end fixed; a Quest by its title; the meal's range. Expected values:
// worked by hand.

const DATE = '2026-11-30';
const at = (clock: string): Date => new Date(`${DATE}T${clock}:00+09:00`);
const item = (id: string, start: string, end: string, isClass = true, name = 'Class'): DayItem => ({
  id,
  name,
  start: at(start),
  end: at(end),
  placeId: null,
  isClass,
});

const CLASS_1300 = item('c13', '13:00', '13:50');
const CLASS_1100 = item('c11', '11:00', '11:50');

describe('cutByWindow', () => {
  it('leaves the items as they are with no window, the Assistant’s own answer', () => {
    expect(cutByWindow([CLASS_1300], { from: null, until: null }, DATE)).toEqual({ items: [CLASS_1300] });
    expect(cutByWindow([CLASS_1300], null, DATE)).toEqual({ items: [CLASS_1300] });
  });

  it('cuts the start of the next Class, 10 minutes late', () => {
    const { items, overlaps } = cutByWindow([CLASS_1300], { from: '12:20', until: '13:10' }, DATE);

    expect(items).toEqual([{ ...CLASS_1300, start: at('13:10') }]);
    expect(overlaps).toEqual([{ itemId: 'c13', word: '수업', minutes: 10, side: 'late' }]);
  });

  it('cuts the end of the Class before, 10 minutes early', () => {
    const { items, overlaps } = cutByWindow([CLASS_1100], { from: '11:40', until: '12:30' }, DATE);

    expect(items).toEqual([{ ...CLASS_1100, end: at('11:40') }]);
    expect(overlaps).toEqual([{ itemId: 'c11', word: '수업', minutes: 10, side: 'early' }]);
  });

  it('cuts both, the larger first', () => {
    const { overlaps } = cutByWindow([CLASS_1100, CLASS_1300], { from: '11:45', until: '13:20' }, DATE);

    expect(overlaps?.map(({ itemId, minutes, side }) => [itemId, minutes, side])).toEqual([
      ['c13', 20, 'late'],
      ['c11', 5, 'early'],
    ]);
  });

  it('splits an item the window lies wholly inside', () => {
    const { items, overlaps } = cutByWindow([CLASS_1300], { from: '13:10', until: '13:30' }, DATE);

    expect(items).toEqual([
      { ...CLASS_1300, end: at('13:10') },
      { ...CLASS_1300, start: at('13:30') },
    ]);
    expect(overlaps).toEqual([{ itemId: 'c13', word: '수업', minutes: 20, side: 'inside' }]);
  });

  it('takes out an item the window covers whole', () => {
    const { items, overlaps } = cutByWindow([CLASS_1300], { from: '12:30', until: '14:00' }, DATE);

    expect(items).toEqual([]);
    expect(overlaps).toEqual([{ itemId: 'c13', word: '수업', minutes: 50, side: 'late' }]);
  });
});

describe('cutByWindow with one end fixed, and a Quest', () => {
  it('with only a start fixed, ends the item under way there and leaves the next ones', () => {
    const { items, overlaps } = cutByWindow([CLASS_1100, CLASS_1300], { from: '11:30', until: null }, DATE);

    expect(items).toEqual([{ ...CLASS_1100, end: at('11:30') }, CLASS_1300]);
    expect(overlaps).toEqual([{ itemId: 'c11', word: '수업', minutes: 20, side: 'early' }]);
  });

  it('with only an end fixed, starts the item under way there', () => {
    const { overlaps } = cutByWindow([CLASS_1300], { from: null, until: '13:15' }, DATE);

    expect(overlaps).toEqual([{ itemId: 'c13', word: '수업', minutes: 15, side: 'late' }]);
  });

  it('names a Quest by its own title, never 수업', () => {
    const party = item('q1', '13:00', '15:00', false, '세미나 같이 가요');

    expect(cutByWindow([party], { from: '12:20', until: '13:10' }, DATE).overlaps).toEqual([
      { itemId: 'q1', word: '세미나 같이 가요', minutes: 10, side: 'late' },
    ]);
  });
});

describe('overlapBand', () => {
  it('says each overlap in one line, the larger first', () => {
    const { overlaps } = cutByWindow([CLASS_1100, CLASS_1300], { from: '11:45', until: '13:20' }, DATE);

    expect(overlapBand(overlaps)).toEqual({
      overlap: { text: '수업에 20분 늦어요 · 수업에서 5분 일찍 나와요', minutes: 20, side: 'late', itemId: 'c13' },
    });
  });

  it('says a window inside an item, and nothing for none', () => {
    const { overlaps } = cutByWindow([CLASS_1300], { from: '13:10', until: '13:30' }, DATE);

    expect(overlapBand(overlaps).overlap?.text).toBe('수업 시간과 20분 겹쳐요');
    expect(overlapBand([])).toEqual({});
  });
});

describe('askerItems', () => {
  it('keeps the items whole for the lanes beside the cut ones', () => {
    const day = { ...NO_ASKER_DAY, window: { from: '12:20', until: '13:10' } };
    const read = askerItems([CLASS_1300], day, DATE);

    expect(read.whole).toEqual([CLASS_1300]);
    expect(read.items).toEqual([{ ...CLASS_1300, start: at('13:10') }]);
    expect(read.overlaps).toHaveLength(1);
  });
});

describe("A meal's range", () => {
  it('runs over the meal’s served window, not stopping at the asker’s own items', () => {
    const served = { start: at('11:00'), end: at('16:00') };

    expect(mealBounds({ start: at('12:00'), end: at('12:30') }, served)).toEqual({
      opens: at('11:00'),
      closes: at('16:00'),
    });
  });
});
