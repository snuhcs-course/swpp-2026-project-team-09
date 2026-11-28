/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type DayEvent, fitEvents } from '../src/assistant/events/event-fit.js';
import { type DayItem, onDay } from '../src/assistant/free-time/free-time.js';
import { at, classAt, DATE, id, NOW, readExample, travel } from './events-example.js';

// The order of an answer of events, read as a day is read, by time: what the asker can be at soonest first, an event
// that runs over several days (an exhibition of weeks) after every event of the day, and those that clash with a Class
// or a Quest last. The first is the pick the model's sentence speaks of.

beforeAll(() => readExample());

const event = (title: string, building: string, start: Date, end: Date | null): DayEvent => ({
  id: title,
  title,
  start,
  end,
  placeId: id(building),
  place: building,
});

// Two weeks before the day to a week after it, open 10:00–18:00 as the published span reads.
const exhibition = (title = '사진전'): DayEvent =>
  event(title, '문화관', onDay('2026-11-06', '10:00'), onDay('2026-11-27', '18:00'));

const titlesOf = (items: DayItem[], dayEvents: DayEvent[]): string[] =>
  fitEvents({ items, date: DATE, now: NOW, locationPlaceId: null, events: dayEvents }, travel).plans.map(
    ({ event: { title } }) => title,
  );

// An afternoon's events and an exhibition of weeks.
const day = (): DayEvent[] => [
  exhibition(),
  event('공연', '두레문예관', at('18:00'), at('20:00')),
  event('설명회', '38동', at('15:00'), at('16:00')),
  event('특강', '24동', at('14:10'), at('14:40')),
];

describe('The events of a day the asker is free all afternoon', () => {
  it('come soonest first, and the exhibition of weeks after them, though it is the longest stay', () => {
    expect(titlesOf([], day())).toEqual(['특강', '설명회', '공연', '사진전']);
  });

  it('put an event that clashes with a Class last, after the exhibition', () => {
    expect(titlesOf([classAt('15:00', '16:00', '301동')], day())).toEqual(['특강', '공연', '사진전', '설명회']);
  });
});

describe('Events of the day under way', () => {
  it('come by when the asker is there: the one reached sooner first, whatever its own start', () => {
    const fair = event('박람회', '문화관', at('10:00'), at('17:00'));
    const talk = event('토크', '24동', at('14:00'), at('15:00'));

    expect(titlesOf([], [talk, fair])).toEqual(['박람회', '토크']);
  });

  it('at the same time, the longer stay first, then the title', () => {
    const short = event('짧은 강연', '38동', at('15:00'), at('15:30'));
    const long = event('긴 강연', '38동', at('15:00'), at('17:00'));
    const same = event('가 강연', '38동', at('15:00'), at('15:30'));

    expect(titlesOf([], [short, long, same])).toEqual(['긴 강연', '가 강연', '짧은 강연']);
  });
});

describe('Two exhibitions', () => {
  it('keep the same order among themselves', () => {
    const near = exhibition('사진전');
    const far = event('조각전', '두레문예관', onDay('2026-11-01', '09:00'), onDay('2026-12-20', '18:00'));

    expect(titlesOf([], [far, near])).toEqual(['사진전', '조각전']);
  });
});
