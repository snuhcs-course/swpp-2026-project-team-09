/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { type DayEvent, type EventPlan, fitEvents } from '../src/assistant/events/event-fit.js';
import { clockOf, type DayItem } from '../src/assistant/free-time/free-time.js';
import { at, DATE, id, placeOf, readExample, travel } from './events-example.js';

// P05 ticket 101 in the events answer. A Global Event with a start and no end is told by its start alone ("19:00
// 시작"), never as under way or over on its day, and is attended for up to an hour. One on a day with no time of day
// is told by its day alone ("11/20(금)"), with no time words, and clashes with nothing.

beforeAll(() => readExample());

const event = (eventId: string, start: string, end: string | null): DayEvent => ({
  id: eventId,
  title: eventId,
  start: at(start),
  end: end === null ? null : at(end),
  placeId: id('문화관'),
  place: '문화관',
});

const day = (now: string, events: DayEvent[], items: DayItem[] = []): ReturnType<typeof fitEvents> =>
  fitEvents({ items, date: DATE, now: at(now), locationPlaceId: null, events }, travel);

const summary = ({ event: { id: eventId }, state, start, end, stayMinutes }: EventPlan): string =>
  `${eventId} ${state} ${clockOf(start)}–${clockOf(end)} (${stayMinutes})`;

const words = (now: string, events: DayEvent[]): string[] =>
  eventAnswer({
    input: { kind: 'events', date: DATE, eventIds: null },
    now: at(now),
    asker: { userId: 'me', name: '유상', me: true, items: [], position: null },
    planning: day(now, events),
    placeOf,
  }).plans.flatMap(({ lines, basis, scene, band }) =>
    [
      lines.map((line) => line.map(({ text }) => text).join('')),
      basis,
      scene.flags.map(({ text }) => text),
      [band.text],
    ].flat(),
  );

describe('An event with a start and no end', () => {
  it('is attended for an hour from its start', () => {
    expect(day('13:50', [event('concert', '18:00', null)]).plans.map((plan) => summary(plan))).toEqual([
      'concert not-started 18:00–19:00 (60)',
    ]);
  });

  it('an hour after its start, is still offered and not under way, not dropped as over', () => {
    const { plans, dropped } = day('19:10', [event('concert', '18:00', null)]);

    expect(plans.map((plan) => summary(plan))).toEqual(['concert not-started 19:10–20:10 (60)']);
    expect(dropped).toEqual([]);
  });

  it('is told by its start alone', () => {
    const told = words('19:10', [event('concert', '18:00', null)]);

    expect(told.join(' / ')).toContain('18:00 시작');
    expect(told.join(' / ')).not.toMatch(/18:00–|도착 ·|볼 수 있어요/u);
  });
});

describe('An event on a day with no time of day', () => {
  it('is attended for an hour from when the asker is there, and clashes with no item', () => {
    const expo = event('expo', '00:00', '23:59');
    const busy = {
      id: 'c',
      name: '자료구조',
      start: at('13:00'),
      end: at('14:00'),
      placeId: id('24동'),
      isClass: true,
    };

    expect(day('13:50', [expo], [busy]).plans.map((plan) => summary(plan))).toEqual([
      'expo not-started 14:04–15:04 (60)',
    ]);
  });

  it('is told by its day alone, with no time of day of its own', () => {
    const told = words('13:50', [event('expo', '00:00', null)]);

    expect(told.join(' / ')).toContain('11/20(금)');
    expect(told.join(' / ')).not.toMatch(/00:00|23:59|시작/u);
  });
});
