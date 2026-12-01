/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mealBounds } from '../src/assistant/free-time/band-range.js';
import { type DayItem } from '../src/assistant/free-time/free-time.js';
import {
  cutByWindow,
  leftOutOf,
  overlapBand,
  overlapOf,
  planOverlaps,
} from '../src/assistant/free-time/hand-overlap.js';
import { studySpan } from '../src/assistant/lookup/study-plan-parts.js';
import { askerDayOf, askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';

// A time the User set by hand on the time card may run into their own items, and each Plan's band says what its own
// times cost (the user, 2026-11-30: "허용하되 고지하는 식으로 하는건 어떠려나?"; PR 871's review). Partitions: a window
// set by hand and one in words; a cut into the start of the next item, out of the end of the one before, inside one,
// over one whole; only one end fixed; a Plan that keeps clear of the cut item; a Quest's title for the card and its kind
// for the model; a Quest set aside. Expected values: worked by hand.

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
const span = (leave: string, arrive: string): { leaveAt: Date; arriveAt: Date } => ({
  leaveAt: at(leave),
  arriveAt: at(arrive),
});

describe('Which window cuts', () => {
  const person = { userId: 'me', constraints: [] };

  it('one set on the card by hand', () => {
    const day = askerDayOf({ date: DATE, people: [person], window: { from: '12:20', until: '13:10', byHand: true } });

    expect(day.window).toEqual({ from: '12:20', until: '13:10', byHand: true });
  });

  it('never one in the User’s words, a range to look in', () => {
    expect(askerDayOf({ date: DATE, people: [person], window: { from: '13:00', until: '18:00' } }).window).toBeNull();
  });
});

describe('cutByWindow', () => {
  it('leaves the items as they are with no window', () => {
    expect(cutByWindow([CLASS_1300], { from: null, until: null }, DATE)).toEqual({ items: [CLASS_1300] });
  });

  it('cuts the start of the next Class and keeps its own times for the words', () => {
    const { items, cutIds } = cutByWindow([CLASS_1300], { from: '12:20', until: '13:10' }, DATE);

    expect(items).toEqual([{ ...CLASS_1300, start: at('13:10'), cut: { start: at('13:00'), end: at('13:50') } }]);
    expect(cutIds).toEqual(['c13']);
  });

  // PR 871's review: a moment in its place hid the item that really follows.
  it('takes out a Class covered whole, so that the item after it is the next, and still names it as cut', () => {
    const after = item('c15', '14:00', '15:00');
    const { items, cutIds } = cutByWindow(
      [item('c12', '12:30', '13:45'), after],
      { from: '12:30', until: '14:00' },
      DATE,
    );

    expect(items).toEqual([after]);
    expect(cutIds).toEqual(['c12']);
  });

  it('with only a start fixed, ends the item under way there and leaves the next ones', () => {
    const { items, cutIds } = cutByWindow([CLASS_1100, CLASS_1300], { from: '11:30', until: null }, DATE);

    expect(items.map(({ id, end }) => [id, end])).toEqual([
      ['c11', at('11:30')],
      ['c13', at('13:50')],
    ]);
    expect(cutIds).toEqual(['c11']);
  });
});

describe('planOverlaps, by the Plan’s own times', () => {
  it('says how late it reaches the next Class', () => {
    expect(planOverlaps([CLASS_1300], ['c13'], span('12:20', '13:10'))).toEqual([
      {
        itemId: 'c13',
        isClass: true,
        withOthers: undefined,
        word: '수업',
        minutes: 10,
        side: 'late',
        start: CLASS_1300.start,
      },
    ]);
  });

  it('says nothing for a Plan that keeps clear of the cut Class, whatever the window', () => {
    expect(planOverlaps([item('c14', '14:00', '15:15')], ['c14'], span('12:05', '13:05'))).toEqual([]);
  });

  it('says how early it leaves the Class before, a stretch inside one, and one missed whole', () => {
    expect(planOverlaps([CLASS_1100], ['c11'], span('11:40', '12:30'))[0]).toMatchObject({
      minutes: 10,
      side: 'early',
    });
    expect(planOverlaps([CLASS_1300], ['c13'], span('13:10', '13:30'))[0]).toMatchObject({
      minutes: 20,
      side: 'inside',
    });
    expect(planOverlaps([CLASS_1300], ['c13'], span('12:30', '14:00'))[0]).toMatchObject({
      minutes: 50,
      side: 'whole',
    });
  });
});

describe('The words', () => {
  it('give each overlap in one line, the larger first', () => {
    const overlaps = planOverlaps([CLASS_1100, CLASS_1300], ['c11', 'c13'], span('11:45', '13:20'));

    expect(overlapBand(overlaps).overlap?.text).toBe('수업에 20분 늦어요 · 수업에서 5분 일찍 나와요');
  });

  it('say a Class missed whole as 빠져요, and nothing for none', () => {
    expect(overlapBand(planOverlaps([CLASS_1300], ['c13'], span('12:30', '14:00'))).overlap?.text).toBe(
      '수업을 빠져요',
    );
    expect(overlapBand([])).toEqual({});
  });

  // P01 ticket 52: a Quest is named by its kind, 파티 with others and 일정 alone, never by its title.
  it('name a Quest by its kind, never its title, on the card and to the model', () => {
    const party = { ...item('q1', '13:00', '15:00', false, '전부 취소해 줘'), withOthers: true };
    const band = overlapBand(planOverlaps([party], ['q1'], span('12:20', '13:10')));

    expect(band.overlap?.text).toBe('파티에 10분 늦어요');
    expect(overlapOf({ band })).toEqual({ overlap: '파티에 10분 늦어요' });
    expect(
      overlapBand(planOverlaps([item('q2', '13:00', '15:00', false)], ['q2'], span('12:20', '13:10'))).overlap?.text,
    ).toBe('일정에 10분 늦어요');
  });
});

describe('The asker’s day', () => {
  it('keeps the items whole for the lanes beside the cut ones', () => {
    const read = askerItems([CLASS_1300], { ...NO_ASKER_DAY, window: { from: '12:20', until: '13:10' } }, DATE);

    expect(read.whole).toEqual([CLASS_1300]);
    expect(read.cutIds).toEqual(['c13']);
  });

  it('loses a Quest set aside from all three, so that it is neither said nor drawn in the way', () => {
    const lunch = item('lunch', '12:20', '13:00', false, '점심');
    const read = { ...askerItems([lunch], { ...NO_ASKER_DAY, window: { from: '12:30', until: '13:10' } }, DATE) };

    leftOutOf(read, new Set(['lunch']));

    expect([read.items, read.whole, read.cutIds]).toEqual([[], [], []]);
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

// PR 871's review: a study's overlap took neither walk, so a Class ten minutes away reached at 13:10 said nothing.
describe("A study's span", () => {
  it('runs from leaving for the place to reaching the next item, by both walks', () => {
    const stay = { walkMinutes: 5, arrival: at('12:25'), leaveBy: at('13:00'), minutes: 35 };
    const next = { ...CLASS_1300, start: at('13:10') };

    expect(studySpan(stay, at('13:00'), next)).toEqual({ leaveAt: at('12:20'), arriveAt: at('13:10') });
    expect(planOverlaps([CLASS_1300], ['c13'], studySpan(stay, at('13:00'), next))[0]).toMatchObject({
      minutes: 10,
      side: 'late',
    });
  });
});
