/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { RecruitingQuest } from '@/api/party-types';
import { isRecruitingQuest } from '@/api/server/party-client';
import { recruitingStepsOf } from '@/screens/main/use-recruiting-scene';

// P05 ticket 98: a recruiting Quest carries its steps ahead, so that the AI's 파티 open their scene. Partitions: steps
// sent, none sent (a main server before it), and steps of the wrong shape. Expected values: main-server
// `quests/dto/quest.dto.ts` `RecruitingQuestDto`.

const NEXT = { id: 's1', title: '자료 조사', startsAt: '2026-12-01T06:00:00.000Z', endsAt: null, place: null };
const LATER = { id: 's2', title: '회의', startsAt: null, endsAt: null, place: null };

const QUEST: RecruitingQuest = {
  id: 'q1',
  title: '팀플 회의',
  globalEvent: null,
  leader: { id: 'u1', name: '함재현', department: '컴퓨터공학부' },
  holderCount: 2,
  capacity: 4,
  joinPolicy: 'open',
  board: 'hobby',
  description: '',
  createdAt: '2026-11-30T00:00:00.000Z',
  nextSubQuest: NEXT,
};

describe('The steps of a recruiting 파티', () => {
  it('are those the main server sends, in order', () => {
    expect(recruitingStepsOf({ ...QUEST, steps: [NEXT, LATER] }).map(({ id }) => id)).toEqual(['s1', 's2']);
  });

  // PR 858's review: the Quest's own order put the event first, the 모이기 before it second.
  it('are in the order of their starts, those with none last', () => {
    const event = { ...NEXT, id: 'e', startsAt: '2026-12-01T09:00:00.000Z' };
    const meet = { ...NEXT, id: 'm', startsAt: '2026-12-01T08:40:00.000Z' };

    expect(recruitingStepsOf({ ...QUEST, steps: [LATER, event, meet] }).map(({ id }) => id)).toEqual(['m', 'e', 's2']);
  });

  it('are its next one alone from a main server that sends none', () => {
    expect(recruitingStepsOf(QUEST)).toEqual([NEXT]);
  });
});

describe('The check of a recruiting Quest', () => {
  it.each([
    ['with its steps', { ...QUEST, steps: [NEXT, LATER] }],
    ['without them', QUEST],
  ])('accepts one %s', (_, quest) => {
    expect(isRecruitingQuest(quest)).toBe(true);
  });

  it.each([
    ['steps that are no list', { ...QUEST, steps: NEXT }],
    ['a step of the wrong shape', { ...QUEST, steps: [NEXT, { id: 's2' }] }],
  ])('refuses %s', (_, quest) => {
    expect(isRecruitingQuest(quest)).toBe(false);
  });
});
