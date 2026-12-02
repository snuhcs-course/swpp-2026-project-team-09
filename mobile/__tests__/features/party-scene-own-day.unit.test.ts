/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest, SubQuest } from '@/api/types';
import { clashesAt } from '@/features/assistant/band-move';
import { fixedOnDay } from '@/features/assistant/booking-day';
import { bandDayOf, ownDayOf, partyBandOf, type PartyStep } from '@/features/party/party-scene';

// A 파티's scene over the User's own day (the user's phone, 2026-12-01): the scene of their own 파티, opened from the Quest
// list, drew its whole span 17:00–18:30 as an overlap, as the 파티 is in the User's day and ran into itself. Partitions:
// the 파티 the User holds (no overlap), another Quest at the same time (an overlap), a 파티 not joined over a Class
// (an overlap), and a 파티 whose steps are two of the day. Expected values: the picture's "[Alpha] 개발자 선배와의
// 커피챗", 12/02 17:00–18:30 at 제2공학관.

const DAY = '2026-12-02';
const at = (clock: string): string => `${DAY}T${clock}:00+09:00`;
const NOW = new Date('2026-12-01T21:00:00+09:00');

function sub(id: string, title: string, startsAt: string, endsAt: string): SubQuest {
  return {
    id,
    attending: true,
    title,
    startsAt,
    endsAt,
    place: { placeId: 'eng2', label: '제2공학관', latitude: 37.4502, longitude: 126.9526 },
    completion: 'by_time',
    cancelled: false,
    ended: false,
  };
}

function quest(id: string, title: string, subQuests: SubQuest[], classQuest = false): Quest {
  return {
    id,
    title,
    globalEvent: null,
    leader: null,
    capacity: 4,
    joinPolicy: 'open',
    holders: [],
    subQuests,
    classQuest,
    takenAlone: false,
    waitingJoinRequests: 0,
    board: null,
    description: '',
    createdAt: null,
  };
}

const COFFEE = quest('coffee', '[Alpha] 개발자 선배와의 커피챗', [
  sub('coffee-1', '[Alpha] 개발자 선배와의 커피챗', at('17:00'), at('18:30')),
]);
const stepsOf = ({ subQuests }: Quest): PartyStep[] =>
  subQuests.map(({ id, title, startsAt, endsAt, place }) => ({ id, title, startsAt, endsAt, place }));

// The hatch the card draws: the parts of the User's stretches its span covers.
function hatchOf(steps: readonly PartyStep[], quests: readonly Quest[], questId: string | null): string[][] {
  const day = bandDayOf(steps, null, NOW);
  const band = partyBandOf(steps, ownDayOf(day, quests, questId), NOW, day);
  if (band === null) {
    throw new Error('no band');
  }
  return clashesAt(band.lanes, { startAt: band.startAt, endAt: band.endAt }).map(({ startAt, endAt }) => [
    startAt,
    endAt,
  ]);
}

describe('The time card of a 파티’s scene, over the User’s own day', () => {
  it('draws no overlap for the User’s own 파티, which is in their day', () => {
    expect(hatchOf(stepsOf(COFFEE), [COFFEE], COFFEE.id)).toEqual([]);
  });

  it('still draws another Quest of the User’s at the same time as an overlap', () => {
    const dinner = quest('dinner', '저녁 약속', [sub('dinner-1', '저녁 약속', at('18:00'), at('19:00'))]);

    expect(hatchOf(stepsOf(COFFEE), [COFFEE, dinner], COFFEE.id)).toEqual([[at('18:00'), at('18:30')]]);
  });

  it('draws a 파티 not joined over a Class as an overlap', () => {
    const lesson = quest('class', '운영체제', [sub('class-1', '302동 208호', at('16:30'), at('17:45'))], true);

    expect(hatchOf(stepsOf(COFFEE), [lesson], COFFEE.id)).toEqual([[at('17:00'), at('17:45')]]);
  });

  it('leaves out every step of the 파티, not only the first', () => {
    const twoSteps = quest('two', '배드민턴', [
      sub('two-1', '모이기', at('17:00'), at('17:30')),
      sub('two-2', '배드민턴', at('17:30'), at('19:00')),
    ]);

    expect(hatchOf(stepsOf(twoSteps), [twoSteps], twoSteps.id)).toEqual([]);
  });
});

describe('fixedOnDay, the thing itself', () => {
  it('leaves out the Quest it names, and keeps the rest', () => {
    const dinner = quest('dinner', '저녁 약속', [sub('dinner-1', '저녁 약속', at('18:00'), at('19:00'))]);
    const none = { start: -1, end: -1 };

    expect(fixedOnDay([COFFEE, dinner], DAY, none, COFFEE.id).map(({ id }) => id)).toEqual(['dinner-1']);
    expect(fixedOnDay([COFFEE, dinner], DAY, none).map(({ id }) => id)).toEqual(['coffee-1', 'dinner-1']);
  });
});
