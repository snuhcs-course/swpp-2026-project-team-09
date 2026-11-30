/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// A time set by hand on the time card may run into the User's own items, and the card says so (P01 ticket 50; the user,
// 2026-11-30: "허용하되 고지하는 식으로"). Partitions: the folded track past the User's own item before and after the
// span, a Friend's item that still bounds it; a whole move into the User's next item and one clear of it; a meal and an
// input with no window. Expected values: worked by hand.

import type { MealInput, TimeBand } from '@/api/assistant-types';
import { withDropped, withMovedSpan, withMovedStart } from '@/features/assistant/plan-input';
import { bandNotesOf, foldedRangeOf, runsIntoOwn } from '@/features/assistant/time-band';

const at = (clock: string): string => `2026-11-18T${clock}:00+09:00`;
const stretch = (start: string, end: string): { startAt: string; endAt: string; label: string } => ({
  startAt: at(start),
  endAt: at(end),
  label: '수업',
});

// Lunch 12:00–12:40 between my Classes 11:00–11:50 and 13:00–13:50, over the range 11:00–14:30.
const BAND: TimeBand = {
  range: { startAt: at('11:00'), endAt: at('14:30') },
  now: '2026-11-17T20:00:00+09:00',
  lanes: [{ userId: 'me', name: '나', busy: [stretch('11:00', '11:50'), stretch('13:00', '13:50')] }],
  startAt: at('12:00'),
  endAt: at('12:40'),
  text: '12:00–12:40 · 식사 40분',
};

describe('The folded track', () => {
  it('reaches past the User’s own items on both sides, to 15 minutes beyond their far ends', () => {
    expect(foldedRangeOf(BAND)).toEqual({ startAt: at('11:00'), endAt: at('14:05') });
  });

  // PR 873's review: a long item beside the span took the whole track, the span a tenth of it.
  it('passes a long item of the User’s own by an hour only', () => {
    const long = { ...BAND, lanes: [{ userId: 'me', name: '나', busy: [stretch('13:00', '22:00')] }] };

    expect(foldedRangeOf(long).endAt).toBe(at('14:15'));
  });

  it('still stops 15 minutes past a Friend’s item, which the User cannot run into', () => {
    const withMinsu = {
      ...BAND,
      lanes: [...BAND.lanes, { userId: 'minsu', name: '민수', busy: [stretch('12:50', '14:00')] }],
    };

    expect(foldedRangeOf(withMinsu).endAt).toBe(at('13:05'));
  });
});

describe('runsIntoOwn', () => {
  it('is true for a span moved into the User’s next Class', () => {
    expect(runsIntoOwn(BAND, { startAt: at('12:30'), endAt: at('13:10') })).toBe(true);
  });

  it('is false for a span clear of the User’s items, and for a Friend’s alone', () => {
    expect(runsIntoOwn(BAND, { startAt: at('12:05'), endAt: at('12:45') })).toBe(false);
  });
});

describe('withMovedSpan', () => {
  const meal: MealInput = {
    kind: 'meal',
    date: '2026-11-18',
    meal: 'lunch',
    people: [{ userId: 'me', constraints: [] }],
    window: { from: null, until: null },
    placeId: null,
  };

  it('fixes both ends of a span moved whole, as clocks on the input’s date, marked as set by hand', () => {
    expect(withMovedSpan(meal, at('12:30'), at('13:10'))).toMatchObject({
      window: { from: '12:30', until: '13:10', byHand: true },
    });
  });

  // PR 873's review: "14시 이후에" in words, then the end moved, sent the start as set by hand and cut the Class at 14:00.
  it('sends the other end where the band has it when the User set it in words', () => {
    const said = { ...meal, window: { from: '14:00', until: null } };

    expect(withDropped(said, 'until', at('16:00'), at('14:15'))).toMatchObject({
      window: { from: '14:15', until: '16:00', byHand: true },
    });
  });

  it('marks a handle let go and a whole move clear of the User’s items as set by hand too', () => {
    expect(withDropped(meal, 'until', at('13:10'))).toMatchObject({
      window: { from: null, until: '13:10', byHand: true },
    });
    expect(withMovedStart(meal, at('12:30'))).toMatchObject({ window: { from: '12:30', until: null, byHand: true } });
  });
});

// The user's check, 2026-11-30 (picture 196): lunch 12:00–12:54 before his own 공개 파티 at 13:00, and nothing said of
// what comes after. Both sides are said under the bar, the right by its kind.
describe('bandNotesOf', () => {
  it('says what starts after the span by its kind, beside what ends before it', () => {
    const lunch: TimeBand = {
      ...BAND,
      now: at('11:00'),
      range: { startAt: at('11:00'), endAt: at('14:30') },
      lanes: [{ userId: 'me', name: '나', busy: [{ startAt: at('13:00'), endAt: at('15:00'), label: '파티' }] }],
      startAt: at('12:00'),
      endAt: at('12:54'),
    };

    expect(bandNotesOf(lunch)).toEqual({ left: '11:00 지금', right: '13:00 파티' });
  });
});

// The user's check, 2026-11-30 (picture 240): dinner dragged to start at 17:46 over his 파티 until 18:00, and "· 18:00 파티
// 끝" gone from under the bar. While the span runs into an item, the note still names that item's edge, by its kind.
// Partitions: an overlap at the start, at the end, and on both sides; expected values from the proposal's mock.
describe('bandNotesOf while the span runs into an item', () => {
  const dinner = (startAt: string, endAt: string, busy: TimeBand['lanes'][number]['busy']): TimeBand => ({
    ...BAND,
    now: at('16:00'),
    range: { startAt: at('17:00'), endAt: at('19:30') },
    lanes: [{ userId: 'me', name: '나', busy }],
    startAt: at(startAt),
    endAt: at(endAt),
  });
  const party = { startAt: at('17:00'), endAt: at('18:00'), label: '파티' };
  const lesson = { startAt: at('18:40'), endAt: at('19:30'), label: '수업' };

  it('names the end of the item the start runs into', () => {
    expect(bandNotesOf(dinner('17:46', '18:46', [party]))).toEqual({ left: '18:00 파티 끝', right: null });
  });

  it('names the start of the item the end runs into', () => {
    expect(bandNotesOf(dinner('18:20', '19:20', [lesson]))).toEqual({ left: null, right: '18:40 수업' });
  });

  it('names both when the span runs into an item on each side', () => {
    expect(bandNotesOf(dinner('17:50', '18:50', [party, lesson]))).toEqual({
      left: '18:00 파티 끝',
      right: '18:40 수업',
    });
  });

  // Picture 245: the 파티 at 19:10–19:20 inside dinner 17:46–19:30 left the right end bare.
  it('names an item wholly inside the span on the right, by its start', () => {
    const inside = { startAt: at('19:10'), endAt: at('19:20'), label: '파티' };

    expect(bandNotesOf(dinner('17:46', '19:30', [party, inside]))).toEqual({
      left: '18:00 파티 끝',
      right: '19:10 파티',
    });
  });
});
