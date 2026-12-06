/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { RecruitingQuest } from '@/api/party-types';
import type { JoinPolicy, Person, Quest } from '@/api/types';
import { toRecruitRows } from '@/features/events/adapter';

// Whether a row of 파티 찾기/모집 says "승인 후 참여" (P06 ticket 222). Partitions: another's Quest by its Join Policy,
// and the User's own Quest. Expected values: only another's Approval Quest is marked.

const NOW = new Date('2026-10-06T13:00:00+09:00');
const ME: Person = { id: 'me', name: '홍길동', department: '컴퓨터공학부' };
const MIN_JUN: Person = { id: 'min-jun', name: '김민준', department: '경영학과' };
const EVENT = { id: 'night', title: '야간 설명회' };

function recruiting(id: string, joinPolicy: JoinPolicy): RecruitingQuest {
  return {
    id,
    title: '같이 가요',
    globalEvent: EVENT,
    leader: MIN_JUN,
    holderCount: 2,
    capacity: 4,
    joinPolicy,
    board: 'show',
    description: '',
    createdAt: '2026-10-05T09:00:00.000Z',
    nextSubQuest: { id: 'n1', title: '모이기', startsAt: '2026-10-07T17:40:00+09:00', endsAt: null, place: null },
  };
}

const OWN: Quest = {
  id: 'own',
  title: '내가 모은 파티',
  globalEvent: EVENT,
  leader: ME,
  capacity: 4,
  joinPolicy: 'approval',
  holders: [ME, MIN_JUN],
  subQuests: [],
  classQuest: false,
  waitingJoinRequests: 0,
  board: 'show',
  description: '',
  createdAt: '2026-10-05T09:00:00.000Z',
};

describe("a recruit row's approval mark", () => {
  it("another's Approval Quest → marked", () => {
    const [row] = toRecruitRows(EVENT.id, [], [recruiting('r1', 'approval')], ME.id, NOW);

    expect(row).toMatchObject({ questId: 'r1', approval: true });
  });

  it("another's Open Quest → not marked", () => {
    const [row] = toRecruitRows(EVENT.id, [], [recruiting('r1', 'open')], ME.id, NOW);

    expect(row).toMatchObject({ questId: 'r1', approval: false });
  });

  it("the User's own Approval Quest → not marked: they are already in", () => {
    const [row] = toRecruitRows(EVENT.id, [OWN], [], ME.id, NOW);

    expect(row).toMatchObject({ questId: 'own', held: true, approval: false });
  });
});
