/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of the User's own 파티 for an event (P06 ticket 133): none, one held alone, one held with others, a Quest
// taken alone ("여기로"), and another event's; and where each leads.

import type { Person, Quest } from '@/api/types';
import { ownMarkOf } from '@/features/events/adapter';
import { ownPartyFor, ownPartyHref } from '@/features/events/own-party';

const ME: Person = { id: 'me', name: '홍길동', department: '컴퓨터공학부' };
const MIN_JUN: Person = { id: 'min-jun', name: '김민준', department: '경영학과' };

function questFor(eventId: string, holders: Person[], more: Partial<Quest> = {}): Quest {
  return {
    id: `quest-${eventId}-${String(holders.length)}`,
    title: `${eventId} 같이 가요`,
    globalEvent: { id: eventId, title: `${eventId} 설명회` },
    leader: ME,
    capacity: 4,
    joinPolicy: 'closed',
    holders,
    subQuests: [],
    classQuest: false,
    waitingJoinRequests: 0,
    board: null,
    description: '',
    createdAt: '2026-10-05T09:00:00.000Z',
    ...more,
  };
}

describe('ownPartyFor', () => {
  it('finds none without a Quest of the event, or with another event’s', () => {
    expect(ownPartyFor([], 'night')).toBeNull();
    expect(ownPartyFor([questFor('day', [ME])], 'night')).toBeNull();
  });

  it('finds a 파티 held alone, which leads to its edit form', () => {
    const alone = questFor('night', [ME]);
    const own = ownPartyFor([alone], 'night');

    expect(own).toEqual({ kind: 'alone', quest: alone });
    expect(own === null ? null : ownPartyHref(own)).toEqual({ pathname: '/party-form', params: { questId: alone.id } });
  });

  it('finds a 파티 held with others, which leads to its room', () => {
    const shared = questFor('night', [ME, MIN_JUN]);
    const own = ownPartyFor([shared], 'night');

    expect(own).toEqual({ kind: 'shared', quest: shared });
    expect(own === null ? null : ownPartyHref(own)).toBe(`/room/${shared.id}`);
  });

  it('finds none for a Quest taken alone ("여기로"), which is no 파티', () => {
    expect(ownPartyFor([questFor('night', [ME], { takenAlone: true })], 'night')).toBeNull();
  });
});

describe('ownMarkOf', () => {
  it('says 내 파티 for the Leader and 참여 중 for another Holder, with the fill', () => {
    const shared = questFor('night', [ME, MIN_JUN]);

    expect(ownMarkOf(shared, ME.id)).toEqual({ badge: { kind: 'mine', label: '내 파티' }, fill: '2/4명' });
    expect(ownMarkOf(shared, MIN_JUN.id)).toEqual({ badge: { kind: 'in', label: '참여 중' }, fill: '2/4명' });
  });
});
