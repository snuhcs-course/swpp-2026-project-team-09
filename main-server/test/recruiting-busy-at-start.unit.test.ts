/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type DayItem, onDay } from '../src/assistant/free-time/free-time.js';
import { questAnswer } from '../src/assistant/recruiting/quest-answer.js';
import { type DayQuest, fitQuests } from '../src/assistant/recruiting/quest-fit.js';
import { DATE, id, NOW, placeOf, readExample, travel } from './events-example.js';

// A 파티 that starts while the asker is busy with an item of their own (their own 13:00 파티) is dropped as a clash with
// that item, never as a late arrival at the end of the item plus the walk ("13:00 파티는 13:53에야 도착해요").

beforeAll(() => readExample());

const mine = (): DayItem => ({
  id: 'my-party',
  name: '내 파티',
  start: onDay(DATE, '15:00'),
  end: onDay(DATE, '15:49'),
  placeId: id('24동'),
  isClass: false,
});

const other = (): DayQuest => ({
  id: 'other',
  title: 'other',
  steps: [
    {
      start: onDay(DATE, '15:00'),
      end: onDay(DATE, '16:00'),
      placeId: id('문화관'),
      place: '문화관',
      cancelled: false,
    },
  ],
  eventEnd: null,
  friendNames: [],
});

const planning = (): ReturnType<typeof fitQuests> =>
  fitQuests({ quests: [other()], itemsOn: () => [mine()], now: NOW, locationPlaceId: null }, travel);

describe('A 파티 that starts while the asker is busy', () => {
  it('is dropped as a clash with the item, not as late', () => {
    expect(planning().dropped).toMatchObject([
      { quest: { id: 'other' }, reason: { kind: 'busy', item: { id: 'my-party' } } },
    ]);
  });

  it('says which of their items it lies over', () => {
    const { dropped } = questAnswer({
      input: { kind: 'quests', globalEventId: null, questIds: ['other'] },
      now: NOW,
      asker: { userId: 'me', name: '유상', me: true, items: [mine()], position: null },
      planning: planning(),
      placeOf,
      listed: new Map(),
    });

    expect(dropped.map(({ reason }) => reason)).toEqual(['15:00 파티 · 15:00 일정과 겹쳐요']);
  });
});

// PR 872's review: a 파티 of an event on a day with no time of day starts at 00:00, where an item over midnight (from
// the day before, on the day from 00:00) would make the asker "busy at its start"; it can be joined at any time.
describe('A 파티 of an event on a day with no time of day, after an item over midnight', () => {
  it('is no clash', () => {
    const night: DayItem = { ...mine(), id: 'night', start: onDay(DATE, '00:00'), end: onDay(DATE, '01:00') };
    const expo: DayQuest = {
      ...other(),
      id: 'expo',
      steps: [
        {
          start: onDay(DATE, '00:00'),
          end: onDay(DATE, '23:59'),
          placeId: id('문화관'),
          place: '문화관',
          cancelled: false,
        },
      ],
      eventEnd: onDay(DATE, '23:59'),
    };

    const { plans, dropped } = fitQuests(
      { quests: [expo], itemsOn: () => [night], now: NOW, locationPlaceId: null },
      travel,
    );

    expect(dropped).toEqual([]);
    expect(plans.map(({ quest }) => quest.id)).toEqual(['expo']);
  });
});

// The user's phone, 2026-11-30: "13:00 파티 · 12:30 수업과 겹쳐요" on a day whose Classes are at 09:30 and 15:30. The 파티 was
// the next day's, over that day's 12:30 Class, and its words named no day, so they read as today's.
describe('A 파티 of another day that starts while the asker is in a Class', () => {
  it('says its day before its time', () => {
    const tomorrow = '2026-11-21';
    const lesson: DayItem = {
      id: 'lesson',
      name: '수업',
      start: onDay(tomorrow, '12:30'),
      end: onDay(tomorrow, '13:45'),
      placeId: id('24동'),
      isClass: true,
    };
    const later: DayQuest = {
      ...other(),
      steps: [
        {
          start: onDay(tomorrow, '13:00'),
          end: onDay(tomorrow, '14:00'),
          placeId: id('문화관'),
          place: '문화관',
          cancelled: false,
        },
      ],
    };
    const fitted = fitQuests({ quests: [later], itemsOn: () => [lesson], now: NOW, locationPlaceId: null }, travel);

    const { dropped } = questAnswer({
      input: { kind: 'quests', globalEventId: null, questIds: ['other'] },
      now: NOW,
      asker: { userId: 'me', name: '유상', me: true, items: [lesson], position: null },
      planning: fitted,
      placeOf,
      listed: new Map(),
    });

    expect(dropped.map(({ reason }) => reason)).toEqual(['내일(토) 13:00 파티 · 12:30 수업과 겹쳐요']);
  });
});
