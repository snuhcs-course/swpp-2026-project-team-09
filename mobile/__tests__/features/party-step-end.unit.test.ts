/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: an edit of the place alone, of the start alone, a new Quest made, a meeting before an event; a stored
// end and none. Expected values: P06 ticket 88, a start always has an end and every create and edit sends it.

import type { Quest, SubQuest } from '@/api/types';
import {
  emptyForm,
  makingOf,
  meetingOf,
  type PartyForm,
  planChangeOf,
  proposalForm,
  storedEnd,
} from '@/features/party/making';
import { withEvent } from '@/features/party/quest-day';
import { rangeWithEnd } from '@/features/party/time-range';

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

// PR 841's review: an edit makes up no end for a time it did not touch, and a meeting looks at the end too.
// The time the form opens a step with, as `formOf` gives it.
function openedAt({ startsAt, endsAt }: SubQuest): Pick<PartyForm, 'startsAt' | 'endsAt'> {
  return startsAt === null ? { startsAt: null, endsAt: null } : rangeWithEnd(startsAt, endsAt);
}

describe('a time left as it was', () => {
  const attending = step({ id: 'ev', attending: true, title: '설명회', endsAt: null });

  it('an edit of a Quest whose only step is an event without an end → no change, no 모이기', () => {
    expect(planChangeOf(quest([attending]), form(openedAt(attending)), false)).toBeNull();
  });

  it('the place alone changed on a step with no end → its time as stored, no end made up', () => {
    const stored = step({ endsAt: null });
    const change = planChangeOf(quest([stored]), form({ ...openedAt(stored), place: { label: '정문' } }), true);

    expect(change?.content).toMatchObject({ startsAt: stored.startsAt, endsAt: null });
  });

  it('the place alone changed on a Quest whose only step is an event → 모이기 at its start, without an end', () => {
    const long = { ...attending, endsAt: '2026-12-27T18:00:00+09:00' };
    const change = planChangeOf(quest([long]), form({ ...openedAt(long), place: { label: '정문' } }), true);

    expect(change?.content).toMatchObject({ title: '모이기', startsAt: attending.startsAt, endsAt: null });
  });
});

describe('a stored end past midnight', () => {
  it('the place alone changed on a step of 22:30–00:30 → its end cut at 23:55, which the main server takes', () => {
    const late = step({ startsAt: '2026-10-06T22:30:00+09:00', endsAt: '2026-10-07T00:30:00+09:00' });
    const change = planChangeOf(quest([late]), form({ ...openedAt(late), place: { label: '정문' } }), true);

    expect(change?.content).toMatchObject({ startsAt: late.startsAt, endsAt: '2026-10-06T14:55:00.000Z' });
  });

  it('none stored → none, nothing made up', () => {
    expect(storedEnd('2026-10-06T22:30:00+09:00', null)).toBeNull();
  });
});

describe('a meeting for an event', () => {
  const event = {
    id: 'e1',
    title: '설명회',
    description: '',
    startsAt: '2026-10-06T14:00:00+09:00',
    endsAt: '2026-10-06T17:00:00+09:00',
    place: null,
    latitude: 37.45,
    longitude: 126.95,
    sourceUrl: null,
    source: null,
  };

  it('the end alone set earlier than the event’s → 모이기 with the start and that end', () => {
    const chosen = withEvent(form({}), event);

    expect(meetingOf({ ...chosen, endsAt: '2026-10-06T06:00:00.000Z' })).toMatchObject({
      startsAt: event.startsAt,
      endsAt: '2026-10-06T06:00:00.000Z',
    });
  });

  it('the event’s own time → none', () => {
    expect(meetingOf(withEvent(form({}), event))).toBeNull();
  });

  it('a place of the User’s own at the event’s own time → 모이기 at its start, without an end', () => {
    const past = { ...event, startsAt: '2026-09-06T10:00:00+09:00', endsAt: '2026-12-27T18:00:00+09:00' };

    expect(meetingOf(withEvent(form({}), past), true)).toMatchObject({ startsAt: past.startsAt, endsAt: null });
  });

  it('a Proposal at the event’s start → none', () => {
    const proposal = {
      title: '설명회 같이 가요',
      description: '',
      joinPolicy: 'open' as const,
      board: null,
      capacity: 4,
      startsAt: event.startsAt,
      place: null,
      globalEvent: event,
      invitees: [],
    };

    expect(meetingOf(proposalForm(proposal))).toBeNull();
  });
});
