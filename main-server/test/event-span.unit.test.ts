/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Plan } from '../src/assistant/dto/answer.dto.js';
import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { type DayEvent, fitEvents, openOn } from '../src/assistant/events/event-fit.js';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { at, DATE, id, NOW, placeOf, readExample, travel } from './events-example.js';

// Every Plan of an answer of events carries the event's own span in `event`, whatever the asker's stay: an exhibition
// of weeks, one under way, one with no end (`endAt` null, no end known). The app writes it for the event's time, and
// the Plan's startAt and endAt for when the asker is there.

beforeAll(() => readExample());

const event = (title: string, start: Date, end: Date | null): DayEvent => ({
  id: title,
  title,
  start,
  end,
  placeId: id('문화관'),
  place: '문화관',
});

const planOf = (one: DayEvent): Plan | undefined =>
  eventAnswer({
    input: { kind: 'events', date: DATE, eventIds: null },
    now: NOW,
    asker: { userId: 'me', name: '유상', me: true, items: [], position: null },
    planning: fitEvents({ items: [], date: DATE, now: NOW, locationPlaceId: null, events: [one] }, travel),
    placeOf,
  }).plans[0];

describe('The span of an event in its Plan', () => {
  it.each([
    [
      'an exhibition of weeks',
      (): DayEvent => event('사진전', onDay('2026-11-06', '10:00'), onDay('2026-11-27', '18:00')),
      { startAt: '2026-11-06T10:00:00+09:00', endAt: '2026-11-27T18:00:00+09:00' },
    ],
    [
      'one that started an hour ago',
      (): DayEvent => event('특강', at('12:50'), at('15:00')),
      { startAt: `${DATE}T12:50:00+09:00`, endAt: `${DATE}T15:00:00+09:00` },
    ],
    [
      'one with no end',
      (): DayEvent => event('공연', at('18:00'), null),
      { startAt: `${DATE}T18:00:00+09:00`, endAt: null },
    ],
    [
      'one of the whole day',
      (): DayEvent => event('박람회', at('09:00'), at('22:00')),
      { startAt: `${DATE}T09:00:00+09:00`, endAt: `${DATE}T22:00:00+09:00` },
    ],
  ])('is the event’s own, for %s', (_case, one, span) => {
    expect(planOf(one())?.event).toEqual(span);
  });

  it('is not the stay of an event under way, which the Plan’s own times give', () => {
    const plan = planOf(event('특강', at('12:50'), at('15:00')));

    expect(plan?.startAt).not.toBe(plan?.event?.startAt);
    expect(plan?.endAt).toBe(`${DATE}T15:00:00+09:00`);
  });
});

// An event over several days is open each day within its hours, read from its start's and its end's clock: an
// exhibition published 11/06 10:00 to 11/27 18:00 is open 10:00 to 18:00 on 11/20, never at 23:00.
const exhibition = (): DayEvent => event('사진전', onDay('2026-11-06', '10:00'), onDay('2026-11-27', '18:00'));

describe('An event that runs over several days, on one of its days', () => {
  it('is a stay that ends at its hours’ end, with the real span kept', () => {
    const plan = planOf(exhibition());

    expect(plan?.endAt).toBe(`${DATE}T18:00:00+09:00`);
    expect(plan?.event).toEqual({ startAt: '2026-11-06T10:00:00+09:00', endAt: '2026-11-27T18:00:00+09:00' });
  });

  it('is not planned once its hours of the day are over', () => {
    const late = fitEvents(
      { items: [], date: DATE, now: at('18:30'), locationPlaceId: null, events: [exhibition()] },
      travel,
    );

    expect(late.plans).toEqual([]);
    expect(openOn(exhibition(), DATE)).toMatchObject({ start: at('10:00'), end: at('18:00') });
  });

  it('keeps an event whose hours cross midnight as it is', () => {
    const night = event('밤샘 상영', onDay('2026-11-19', '22:00'), onDay('2026-11-21', '02:00'));

    expect(openOn(night, DATE)).toEqual(night);
  });
});

// PR 828's review: two readings of a span.
describe('An event that ends after midnight, and one of two days', () => {
  it('reads an evening event to 00:30 as of its day, before an exhibition of weeks', () => {
    const late = event('심야 공연', at('19:00'), onDay('2026-11-21', '00:30'));
    const { plans } = fitEvents(
      { items: [], date: DATE, now: NOW, locationPlaceId: null, events: [exhibition(), late] },
      travel,
    );

    expect(plans.map(({ event: { title } }) => title)).toEqual(['심야 공연', '사진전']);
  });

  it('reads a hackathon from 18:00 to 20:00 the next day as running through the night', () => {
    const hackathon = event('해커톤', onDay('2026-11-20', '18:00'), onDay('2026-11-21', '20:00'));

    expect(openOn(hackathon, '2026-11-21')).toEqual(hackathon);
  });
});

// PR 828's review: a fair of two days from 10:00 to 18:00 is not a hackathon from 18:00 to 20:00.
describe('An event of two days by its clocks', () => {
  it('reads a fair 10:00 to 18:00 the next day as open within those hours each day', () => {
    const fair = event('채용박람회', onDay('2026-11-20', '10:00'), onDay('2026-11-21', '18:00'));

    expect(openOn(fair, '2026-11-20')).toMatchObject({
      start: onDay('2026-11-20', '10:00'),
      end: onDay('2026-11-20', '18:00'),
    });
  });
});

// PR 828's review: beyond two days the length tells, whatever the opening time.
describe('An exhibition of weeks that opens at 13:00', () => {
  it('is open 13:00–19:00 each day, never at 23:00', () => {
    const late = event('사진전', onDay('2026-11-06', '13:00'), onDay('2026-11-27', '19:00'));

    expect(openOn(late, DATE)).toMatchObject({ start: at('13:00'), end: at('19:00') });
  });
});
