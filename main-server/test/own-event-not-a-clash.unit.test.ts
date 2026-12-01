/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { type DayEvent, fitEvents } from '../src/assistant/events/event-fit.js';
import { apartFrom, type DayItem, dayForNewParty } from '../src/assistant/free-time/free-time.js';
import { stepItemsOn } from '../src/assistant/free-time/user-day.service.js';
import { type DayQuest, fitQuests } from '../src/assistant/recruiting/quest-fit.js';
import { at, classAt, DATE, events, id, NOW, placeOf, readExample, travel } from './events-example.js';

// A plan never runs into the User's own Quest for the same Global Event (2026-12-01, the class of PR 920's fault: a
// 파티's time card drew the 파티 as its own overlap). Partitions: the events answer for an event the User attends, and a
// real clash with a Class there; a 파티 for an event the User attends alone, and one at the time of another Quest of
// theirs; a new 파티 for an event a person holds alone, and one they share with others; the step's event carried onto the
// User's day. Expected values: the events example's 기업 설명회, 16:00–17:00
// at 문화관, on a day with a Class until 13:50 alone.

beforeAll(() => readExample());

const SESSION = 'company-session';

// The User's own Quest for the session: its attending step, busy for the event's time.
const attending = (): DayItem => ({
  id: 'my-session-step',
  name: '기업 설명회',
  start: at('16:00'),
  end: at('17:00'),
  placeId: id('문화관'),
  isClass: false,
  globalEventId: SESSION,
});

const morning = (): DayItem => classAt('13:00', '13:50', '24동');

const session = (): DayEvent => {
  const found = events().find(({ id: eventId }) => eventId === SESSION);
  if (found === undefined) {
    throw new Error('no session');
  }
  return { ...found, globalEventId: SESSION };
};

function answerOf(items: DayItem[]): ReturnType<typeof eventAnswer> {
  const planning = fitEvents({ items, date: DATE, now: NOW, locationPlaceId: null, events: [session()] }, travel);
  return eventAnswer({
    input: { kind: 'events', date: DATE, eventIds: null },
    now: NOW,
    asker: { userId: 'me', name: '유상', me: true, items, position: null },
    planning,
    placeOf,
  });
}

describe('The events answer, for an event the User already attends', () => {
  it('is no clash with their own Quest for it, and the band draws that Quest as no busy stretch', () => {
    const items = [morning(), attending()];
    const planning = fitEvents({ items, date: DATE, now: NOW, locationPlaceId: null, events: [session()] }, travel);
    const [plan] = answerOf(items).plans;

    expect(planning.plans.map(({ state }) => state)).toEqual(['not-started']);
    expect(plan?.band.text).not.toContain('겹쳐요');
    expect(plan?.band.lanes[0]?.busy.filter(({ startAt }) => startAt.includes('T16:00'))).toEqual([]);
  });

  it('is still a clash with a Class at its time', () => {
    const items = [morning(), attending(), classAt('16:00', '17:00', '301동')];
    const planning = fitEvents({ items, date: DATE, now: NOW, locationPlaceId: null, events: [session()] }, travel);

    expect(planning.plans.map(({ state, clash }) => [state, clash?.id])).toEqual([['clash', '301동 16:00']]);
    expect(answerOf(items).plans[0]?.band.text).toContain('겹쳐요');
  });
});

const party = (): DayQuest => ({
  id: 'session-party',
  title: '같이 설명회 가요',
  steps: [{ start: at('16:00'), end: at('17:00'), placeId: id('문화관'), place: '문화관', cancelled: false }],
  eventEnd: at('17:00'),
  globalEventId: SESSION,
  friendNames: [],
});

const fit = (items: DayItem[]): ReturnType<typeof fitQuests> =>
  fitQuests({ quests: [party()], itemsOn: () => items, now: NOW, locationPlaceId: null }, travel);

describe('A 파티 for an event the User attends alone', () => {
  it('is not dropped as busy with their own Quest for the event, which joining takes the place of', () => {
    const planning = fit([morning(), attending()]);

    expect(planning.dropped).toEqual([]);
    expect(planning.plans.map(({ quest }) => quest.id)).toEqual(['session-party']);
  });

  it('is still dropped as busy at the time of another Quest of theirs', () => {
    const { globalEventId: _event, ...own } = attending();
    const other: DayItem = { ...own, id: 'dinner', name: '저녁 약속' };

    expect(fit([morning(), other]).dropped).toMatchObject([{ reason: { kind: 'busy', item: { id: 'dinner' } } }]);
  });
});

describe('A new 파티 for an event a person already attends', () => {
  it('leaves out their own steps for it when they hold its Quest alone, which the 파티 takes the place of', () => {
    expect(dayForNewParty([morning(), attending()], SESSION, false).map(({ id: itemId }) => itemId)).toEqual([
      '24동 13:00',
    ]);
  });

  it('keeps those steps busy when they share a 파티 for it with others, which they cannot leave', () => {
    const items = [morning(), attending()];

    expect(dayForNewParty(items, SESSION, true)).toEqual(items);
  });
});

describe('The User’s day', () => {
  it('carries the Global Event of a step’s Quest, and none for a Quest of one’s own', () => {
    const step = {
      id: 's',
      questTitle: '기업 설명회',
      startsAt: `${DATE}T16:00:00+09:00`,
      endsAt: `${DATE}T17:00:00+09:00`,
      place: null,
      cancelled: false,
      attending: false,
    };
    const [forEvent, own] = stepItemsOn(
      [
        { ...step, globalEventId: SESSION },
        { ...step, id: 'o' },
      ],
      DATE,
      () => null,
    );

    expect([forEvent?.globalEventId, own !== undefined && 'globalEventId' in own]).toEqual([SESSION, false]);
  });

  it('leaves out only the steps of the event a plan is of', () => {
    const items = [morning(), attending()];

    expect(apartFrom(items, SESSION).map(({ id: itemId }) => itemId)).toEqual(['24동 13:00']);
    expect(apartFrom(items, 'another-event')).toEqual(items);
    expect(apartFrom(items)).toBe(items);
  });
});
