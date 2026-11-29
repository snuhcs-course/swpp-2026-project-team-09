/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: an edit of the place alone, of the start alone, a new Quest made, a meeting before an event; a stored
// end and none. Expected values: P06 ticket 88, a start always has an end and every create and edit sends it.

import type { Quest, SubQuest } from '@/api/types';
import { emptyForm, makingOf, meetingOf, type PartyForm, planChangeOf } from '@/features/party/making';

function step(more: Partial<SubQuest> = {}): SubQuest {
  return {
    id: 's1',
    attending: false,
    title: '회의',
    startsAt: '2026-10-06T15:00:00+09:00',
    endsAt: '2026-10-06T16:30:00+09:00',
    place: null,
    completion: 'by_time',
    cancelled: false,
    done: false,
    ended: false,
    ...more,
  };
}

function quest(subQuests: SubQuest[]): Quest {
  return {
    id: 'q1',
    title: '팀플 회의',
    globalEvent: null,
    leader: { id: 'me', name: '홍길동', department: '컴퓨터공학부' },
    capacity: 4,
    joinPolicy: 'open',
    holders: [],
    subQuests,
    classQuest: false,
    waitingJoinRequests: 0,
    board: 'hobby',
    description: '',
    createdAt: '2026-10-01T09:00:00.000Z',
  };
}

function form(more: Partial<PartyForm>): PartyForm {
  return { ...emptyForm(), title: '팀플 회의', ...more };
}

describe('an edit sends the end', () => {
  it('the place alone changed → the stored end is sent, not erased', () => {
    const stored = step();
    const change = planChangeOf(
      quest([stored]),
      form({
        startsAt: stored.startsAt,
        endsAt: stored.endsAt,
        place: { label: '제2공학관' },
      }),
      true,
    );
    expect(change?.content.endsAt).toBe('2026-10-06T16:30:00+09:00');
  });

  it('the end alone changed → a change, with the new end', () => {
    const stored = step();
    const change = planChangeOf(
      quest([stored]),
      form({ startsAt: stored.startsAt, endsAt: '2026-10-06T17:00:00+09:00' }),
      false,
    );
    expect(change?.content).toMatchObject({ startsAt: stored.startsAt, endsAt: '2026-10-06T17:00:00+09:00' });
  });

  it('시간 미정 → neither a start nor an end', () => {
    const change = planChangeOf(quest([step()]), form({ startsAt: null, endsAt: null }), false);
    expect(change?.content).toMatchObject({ startsAt: null, endsAt: null });
  });
});

describe('making sends the end', () => {
  it('a new Quest → its step with the start and the end', () => {
    const made = makingOf(form({ startsAt: '2026-10-06T15:00:00+09:00', endsAt: '2026-10-06T16:00:00+09:00' }));
    expect(made.subQuest).toMatchObject({
      startsAt: '2026-10-06T15:00:00+09:00',
      endsAt: '2026-10-06T16:00:00+09:00',
    });
  });

  it('a meeting before an event → 모이기 with its end', () => {
    const event = {
      id: 'e1',
      title: '설명회',
      description: '',
      startsAt: '2026-10-06T18:00:00+09:00',
      endsAt: null,
      place: null,
      latitude: 37.45,
      longitude: 126.95,
      sourceUrl: null,
      source: null,
    };
    const meeting = meetingOf(
      form({ event, startsAt: '2026-10-06T17:30:00+09:00', endsAt: '2026-10-06T18:00:00+09:00' }),
    );
    expect(meeting).toMatchObject({ startsAt: '2026-10-06T17:30:00+09:00', endsAt: '2026-10-06T18:00:00+09:00' });
  });
});
