/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: the opening with no value (mid-afternoon, late evening, after 23:00), an old step with no end, a stored
// end, an end before the start and one on the next day; a start moved with the first length, with a length set, and
// past midnight; an end at or before the start; the latest start; a range in words. Expected values: P06 ticket 88, the
// user's rule that a start always has an end on its Korea day, worked by hand.

import {
  choiceOf,
  choiceOn,
  type RangeChoice,
  rangeOf,
  rangeWithEnd,
  rangeWords,
  withEnd,
  withStart,
} from '@/features/party/time-range';

const at = (clock: string, date = '2026-10-06'): Date => new Date(`${date}T${clock}:00+09:00`);
const iso = (clock: string, date = '2026-10-06'): string => at(clock, date).toISOString();
const minutes = (clock: string): number => {
  const [hour = 0, minute = 0] = clock.split(':').map(Number);
  return hour * 60 + minute;
};
const choice = (start: string, end: string, length = minutes(end) - minutes(start), day = 0): RangeChoice => ({
  day,
  start: minutes(start),
  end: minutes(end),
  length,
});
const DAYS = 21;

describe('the sheet opens', () => {
  it.each([
    ['13:00', 0, '14:00', '15:00'],
    ['14:37', 0, '15:00', '16:00'],
    ['22:59', 0, '23:00', '23:55'],
    ['23:20', 1, '00:00', '01:00'],
  ])('with no value at %s → day %d, %s → %s', (now, day, start, end) => {
    expect(choiceOf(null, at(now), DAYS)).toEqual({ day, start: minutes(start), end: minutes(end), length: 60 });
  });

  it('on an old step with a start and no end → an hour later', () => {
    expect(choiceOf({ startsAt: iso('19:00', '2026-10-07'), endsAt: null }, at('13:00'), DAYS)).toEqual(
      choice('19:00', '20:00', 60, 1),
    );
  });

  it('on a stored end → that end, and its length kept', () => {
    expect(choiceOf({ startsAt: iso('17:30'), endsAt: iso('19:00') }, at('13:00'), DAYS)).toEqual(
      choice('17:30', '19:00', 90),
    );
  });

  it('on an end at or before the start → an hour later', () => {
    expect(choiceOf({ startsAt: iso('17:30'), endsAt: iso('17:30') }, at('13:00'), DAYS)).toEqual(
      choice('17:30', '18:30', 60),
    );
  });

  it('on an end on the next day → 23:55', () => {
    expect(choiceOf({ startsAt: iso('22:00'), endsAt: iso('01:00', '2026-10-07') }, at('13:00'), DAYS)).toEqual(
      choice('22:00', '23:55'),
    );
  });

  it('on a minute off the five minutes → the five minutes before it', () => {
    expect(choiceOf({ startsAt: iso('20:13'), endsAt: iso('21:17') }, at('13:00'), DAYS)).toEqual(
      choice('20:10', '21:15'),
    );
  });
});

describe('a start moved', () => {
  it('with the first length → the end an hour after it', () => {
    expect(withStart(choice('15:00', '16:00', 60), minutes('17:30'))).toEqual(choice('17:30', '18:30', 60));
  });

  it('with a length the User set → that length kept', () => {
    const set = withEnd(choice('17:30', '18:30', 60), minutes('19:00'));

    expect(withStart(set, minutes('18:00'))).toEqual(choice('18:00', '19:30', 90));
  });

  it('so that the end would pass midnight → the end stops at 23:55, and the length stays for a start moved back', () => {
    const late = withStart(choice('15:00', '16:00', 60), minutes('23:30'));

    expect(late).toEqual(choice('23:30', '23:55', 60));
    expect(withStart(late, minutes('20:00'))).toEqual(choice('20:00', '21:00', 60));
  });

  it('to 23:55 → the latest start, 23:50, and the end 23:55', () => {
    expect(withStart(choice('15:00', '16:00', 60), minutes('23:55'))).toEqual(choice('23:50', '23:55', 60));
  });
});

describe('an end set', () => {
  it('at or before the start → five minutes after it', () => {
    expect(withEnd(choice('17:30', '18:30', 60), minutes('17:00'))).toEqual(choice('17:30', '17:35'));
  });

  it('past 23:55 → 23:55', () => {
    expect(withEnd(choice('23:00', '23:55', 60), 24 * 60)).toEqual(choice('23:00', '23:55'));
  });
});

describe('the instants and the words', () => {
  it('gives the start and the end on the chosen day', () => {
    expect(rangeOf(choice('17:30', '19:00', 90, 1), at('13:00'))).toEqual({
      startsAt: iso('17:30', '2026-10-07'),
      endsAt: iso('19:00', '2026-10-07'),
    });
  });

  it('reads "오늘 15:00–16:00" in a form and "오늘 15:00 – 16:00" in the sheet’s head', () => {
    const range = { startsAt: iso('15:00'), endsAt: iso('16:00') };

    expect(rangeWords(range, at('13:00'))).toBe('오늘 15:00–16:00');
    expect(rangeWords(range, at('13:00'), true)).toBe('오늘 15:00 – 16:00');
  });

  it('gives an old step with no end one an hour later, never past its day', () => {
    expect(rangeWithEnd(iso('19:00'), null)).toEqual({ startsAt: iso('19:00'), endsAt: iso('20:00') });
    expect(rangeWithEnd(iso('23:30'), null)).toEqual({ startsAt: iso('23:30'), endsAt: iso('23:55') });
    expect(rangeWithEnd(iso('22:00'), iso('02:00', '2026-10-07'))).toEqual({
      startsAt: iso('22:00'),
      endsAt: iso('23:55'),
    });
  });
});

// A Quest's day has no limit forward since 날짜 is a month calendar (P06 ticket 192): a step's time keeps it, however far
// on, where the 21 days of the old strip cut it at the 21st.
describe("a step's time on its Quest's day", () => {
  it.each([
    ['today', '2026-10-06', 0],
    ['three weeks on', '2026-10-27', 21],
    ['two months on', '2026-12-06', 61],
  ])('keeps the day %s', (_name, date, days) => {
    const kept = choiceOn(choice('15:00', '16:00'), iso('12:00', date), at('09:00'));

    expect(kept.day).toBe(days);
    expect(rangeOf(kept, at('09:00')).startsAt).toBe(iso('15:00', date));
  });
});
