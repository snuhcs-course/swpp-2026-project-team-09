/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { attendingBusy, isDateOnly, isStartOnly, overAt, timesForModel } from '../src/assistant/events/event-times.js';

// P05 ticket 103: one rule for a Global Event with a start and no end, and for one on a day with no time of day.

const at = (text: string): Date => new Date(`${text}:00+09:00`);

describe('A Global Event with a start and no end', () => {
  const concert = { start: at('2026-11-30T19:00'), end: null };

  it('is over only at the end of its start’s day', () => {
    expect(overAt(concert)).toEqual(at('2026-12-01T00:00'));
    expect(isStartOnly(concert)).toBe(true);
  });

  it('makes its attending step busy for an hour from its start', () => {
    expect(attendingBusy(concert)).toEqual({ start: concert.start, end: at('2026-11-30T20:00') });
  });
});

describe('A Global Event on a day with no time of day', () => {
  it('is read as such with no end, or with its end at 23:59, and not with a time', () => {
    expect(isDateOnly({ start: at('2026-11-30T00:00'), end: null })).toBe(true);
    expect(isDateOnly({ start: at('2026-11-06T00:00'), end: at('2026-12-27T23:59') })).toBe(true);
    expect(isDateOnly({ start: at('2026-11-30T10:00'), end: null })).toBe(false);
  });

  it('makes nobody busy', () => {
    expect(attendingBusy({ start: at('2026-11-30T00:00'), end: null })).toBeNull();
  });
});

describe('A Global Event with both times', () => {
  it('is busy and over at its own times', () => {
    const fair = { start: at('2026-11-30T10:00'), end: at('2026-11-30T17:00') };

    expect(attendingBusy(fair)).toEqual(fair);
    expect(overAt(fair)).toEqual(fair.end);
  });
});

describe('The times the model reads', () => {
  it('of a day with no time of day are its days alone', () => {
    expect(timesForModel('2026-11-29T15:00:00.000Z', null)).toEqual({ startsAt: '2026-11-30', endsAt: null });
    expect(timesForModel('2026-11-05T15:00:00.000Z', '2026-12-27T14:59:00.000Z')).toEqual({
      startsAt: '2026-11-06',
      endsAt: '2026-12-27',
    });
  });

  it('of a start alone or both times are in Korea with the clock', () => {
    expect(timesForModel('2026-11-30T10:00:00.000Z', null)).toEqual({
      startsAt: '2026-11-30T19:00:00+09:00',
      endsAt: null,
    });
  });
});
