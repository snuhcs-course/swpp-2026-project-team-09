/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { onDay } from '../src/assistant/free-time/free-time.js';
import { fitNewQuest } from '../src/assistant/recruiting/new-quest-fit.js';
import { fitQuests } from '../src/assistant/recruiting/quest-fit.js';
import { aheadWords } from '../src/assistant/lookup/day.service.js';
import { DATE, id, myDay, NOW, readExample, travel } from './events-example.js';

// P05 ticket 103 in the 파티 answers: a 파티 for an event on a day with no time of day has not "started" at 00:00, and a
// new 파티 for one stays an hour, not until 23:59.

beforeAll(() => readExample());

const dayStart = onDay(DATE, '00:00');
const dayEnd = onDay(DATE, '23:59');

describe('A 파티 to join for an event on a day with no time of day', () => {
  it('is planned, not dropped as started', () => {
    const { plans, dropped } = fitQuests(
      {
        quests: [
          {
            id: 'expo',
            title: 'expo',
            steps: [{ start: dayStart, end: dayEnd, placeId: id('문화관'), place: '문화관', cancelled: false }],
            eventEnd: dayEnd,
            friendNames: [],
          },
        ],
        itemsOn: () => myDay(),
        now: NOW,
        locationPlaceId: null,
      },
      travel,
    );

    expect(dropped).toEqual([]);
    expect(plans.map(({ quest }) => quest.id)).toEqual(['expo']);
  });
});

describe('A new 파티 for an event on a day with no time of day', () => {
  it('stays an hour from its start, not until 23:59', () => {
    const { start, end } = fitNewQuest(
      {
        date: DATE,
        now: NOW,
        placeId: id('문화관'),
        event: { start: dayStart, end: dayEnd },
        time: null,
        people: [{ userId: 'me', items: [], locationPlaceId: null }],
        others: [],
      },
      travel,
    );

    expect(end.getTime() - start.getTime()).toBe(60 * 60 * 1000);
  });
});

describe('The User’s Quest for an event on a day with no time of day, in [Ahead: …]', () => {
  it('is said by its day alone', () => {
    const quest = {
      kind: 'event' as const,
      questId: '00000000-0000-4000-8000-000000000001',
      title: 'expo',
      start: dayStart,
      end: dayEnd,
      placeId: null,
      placeLabel: null,
      people: [],
      mine: true,
      changeable: false,
    };

    expect(aheadWords(quest, '문화관')).toMatch(/^11\/20\(금\) event /u);
  });
});
