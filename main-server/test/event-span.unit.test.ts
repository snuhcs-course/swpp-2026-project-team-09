/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Plan } from '../src/assistant/dto/answer.dto.js';
import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { type DayEvent, fitEvents } from '../src/assistant/events/event-fit.js';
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
