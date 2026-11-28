/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QuestsInput } from '../src/assistant/dto/answer.dto.js';
import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { questAnswer } from '../src/assistant/recruiting/quest-answer.js';
import { DATE, NOW, placeOf, readExample } from './events-example.js';

// An answer of 파티 to join with no plan names the activity the User asked for, so that the app's 새로 모집 can make a
// 파티 for it with no Plan to build from (`noPlan.recruit`), and its line says the activity. An answer of events
// whose search found none says so without a day, since the search may have covered several.

beforeAll(() => readExample());

const asker = { userId: 'me', name: '유상', me: true, items: [], position: null };

const noneOf = (input: QuestsInput): ReturnType<typeof questAnswer>['noPlan'] =>
  questAnswer({
    input,
    now: NOW,
    asker,
    planning: { first: null, plans: [], dropped: [] },
    placeOf,
    listed: new Map(),
  }).noPlan;

const text = (noPlan: ReturnType<typeof noneOf>): string[] =>
  (noPlan?.lines ?? []).map((line) => line.map(({ text: words }) => words).join(''));

describe('A 파티 answer with no plan', () => {
  it('for an activity the search found none of, names it and offers to recruit for it', () => {
    const none = noneOf({ kind: 'quests', globalEventId: null, questIds: [], activity: '배드민턴' });

    expect(text(none)).toEqual(['지금 갈 수 있는 배드민턴 파티가 없어요']);
    expect(none?.recruit).toEqual({ title: '배드민턴' });
  });

  it('for an activity whose 파티 cannot be reached in time, offers to recruit for it too', () => {
    const none = noneOf({ kind: 'quests', globalEventId: null, questIds: ['q1'], activity: '배드민턴' });

    expect(text(none)).toEqual(['제시간에 갈 수 있는 파티가 없어요']);
    expect(none?.recruit).toEqual({ title: '배드민턴' });
  });

  it('with no activity said, says so plainly and offers nothing', () => {
    const none = noneOf({ kind: 'quests', globalEventId: null, questIds: [] });

    expect(text(none)).toEqual(['맞는 파티가 없어요']);
    expect(none).not.toHaveProperty('recruit');
  });
});

describe('An events answer whose search found none', () => {
  it('says so with no day', () => {
    const { noPlan } = eventAnswer({
      input: { kind: 'events', date: DATE, eventIds: [] },
      now: NOW,
      asker,
      planning: { first: null, plans: [], dropped: [] },
      placeOf,
    });

    expect(text(noPlan)).toEqual(['찾는 행사가 없어요']);
  });
});
