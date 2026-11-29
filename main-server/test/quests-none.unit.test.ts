/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QuestsInput } from '../src/assistant/dto/answer.dto.js';
import { type RecruitingQuestDto } from '../src/quests/dto/quest.dto.js';
import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { questAnswer } from '../src/assistant/recruiting/quest-answer.js';
import { DATE, NOW, placeOf, readExample } from './events-example.js';

// An answer of 파티 to join with no plan names the activity the User asked for, so that the app's 새로 모집 can make a
// 파티 for it with no Plan to build from (`noPlan.recruit`), and its line says the activity. An answer of events
// whose search found none says so without a day, since the search may have covered several.

beforeAll(() => readExample());

const asker = { userId: 'me', name: '유상', me: true, items: [], position: null };

const noneOf = (
  input: QuestsInput,
  event?: { title: string; date: string },
): ReturnType<typeof questAnswer>['noPlan'] =>
  questAnswer({
    input,
    now: NOW,
    asker,
    planning: { first: null, plans: [], dropped: [] },
    placeOf,
    listed: new Map(),
    ...(event === undefined ? {} : { event }),
  }).noPlan;

const text = (noPlan: ReturnType<typeof noneOf>): string[] =>
  (noPlan?.lines ?? []).map((line) => line.map(({ text: words }) => words).join(''));

describe('A 파티 answer with no plan', () => {
  it('for an activity the search found none of, names it and offers to recruit for it', () => {
    const none = noneOf({ kind: 'quests', globalEventId: null, questIds: [], activity: '배드민턴' });

    expect(text(none)).toEqual(['갈 수 있는 배드민턴 파티가 없어요']);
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

// PR 849's review: one already in a 파티 for the event is told so, with no 새로 모집, which the server refuses for them.
describe('A 파티 answer for an event the asker already holds a shared 파티 for', () => {
  it('says they are in one, and offers no 새로 모집', () => {
    const { noPlan } = questAnswer({
      input: { kind: 'quests', globalEventId: 'job-fair', questIds: null },
      now: NOW,
      asker,
      planning: { first: null, plans: [], dropped: [] },
      placeOf,
      listed: new Map(),
      event: { title: '채용박람회', date: DATE },
      inEventParty: true,
    });

    expect(text(noPlan)).toEqual(['이미 이 행사의 파티에 있어요']);
    expect(noPlan).not.toHaveProperty('recruit');
  });
});

describe('A 파티 answer whose 파티 are all full', () => {
  it('says that none has a place left, and offers to recruit', () => {
    const full = {
      quest: { id: 'q1', title: '박람회 둘이 돌아요', steps: [], eventEnd: null, friendNames: [], full: true },
      event: {
        id: 'q1',
        title: '박람회 둘이 돌아요',
        start: new Date(`${DATE}T14:30:00+09:00`),
        end: null,
        placeId: 'p',
        place: null,
      },
      reason: { kind: 'full' as const },
    };
    const { noPlan, dropped } = questAnswer({
      input: { kind: 'quests', globalEventId: null, questIds: ['q1'], activity: '배드민턴' },
      now: NOW,
      asker,
      planning: { first: null, plans: [], dropped: [full] },
      placeOf: () => ({ id: 'p', name: '문화관', number: '73', latitude: 37.46, longitude: 126.95 }),
      listed: new Map(),
    });

    expect(text(noPlan)).toEqual(['자리가 남은 파티가 없어요']);
    expect(noPlan?.recruit).toEqual({ title: '배드민턴' });
    expect(dropped).toMatchObject([{ title: '박람회 둘이 돌아요', reason: '14:30 파티 · 자리가 다 찼어요' }]);
  });
});

// A 파티 as the recruiting list gives it.
const LISTED: RecruitingQuestDto = {
  id: 'q1',
  title: '박람회 같이 가요',
  globalEvent: null,
  leader: { id: 'leader', name: '하나', department: '컴퓨터공학부' },
  holderCount: 1,
  capacity: 4,
  joinPolicy: 'open',
  board: 'career',
  description: '',
  createdAt: `${DATE}T09:00:00+09:00`,
  nextSubQuest: { id: 'q1 step', attending: false, title: '모이기', startsAt: null, endsAt: null, place: null },
  steps: [{ id: 'q1 step', attending: false, title: '모이기', startsAt: null, endsAt: null, place: null }],
};

describe('A 파티 answer for an event whose 파티 none can be judged', () => {
  // PR 828's review: a 파티 listed with no step at a Place ahead, or no Free Time from its start, is neither a plan nor
  // a drop; it is out of reach, not "none to go with".
  it('says that none can be reached in time', () => {
    const { noPlan } = questAnswer({
      input: { kind: 'quests', globalEventId: 'job-fair', questIds: null },
      now: NOW,
      asker,
      planning: { first: null, plans: [], dropped: [] },
      placeOf,
      listed: new Map([['q1', LISTED]]),
    });

    expect(text(noPlan)).toEqual(['제시간에 갈 수 있는 파티가 없어요']);
  });
});

describe('A 파티 answer with no plan for a Global Event', () => {
  it('offers to recruit for the event, with the new 파티’s input the app recalculates as it is', () => {
    const none = noneOf(
      { kind: 'quests', globalEventId: 'job-fair', questIds: null },
      { title: '채용박람회', date: DATE },
    );

    expect(text(none)).toEqual(['같이 갈 파티가 없어요']);
    expect(none?.recruit).toEqual({
      title: '채용박람회',
      input: {
        kind: 'new-quest',
        date: DATE,
        globalEventId: 'job-fair',
        title: null,
        placeId: null,
        time: null,
        people: [{ userId: 'me', constraints: [] }],
      },
    });
  });

  it('offers nothing when the event is not known (ended, or not published)', () => {
    expect(noneOf({ kind: 'quests', globalEventId: 'job-fair', questIds: null })).not.toHaveProperty('recruit');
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
