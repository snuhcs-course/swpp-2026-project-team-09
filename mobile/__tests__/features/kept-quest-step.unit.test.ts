/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest, SubQuest } from '@/api/types';
import { shownWhileOn } from '@/features/quests/kept-step';

// A Quest the main server keeps listed past its last end while its Party is on (P06 ticket 97): the map's mark, 내
// 파티's card and the room's head take its last step that is not cancelled, not "시간 미정".

const PLACE = { placeId: null, label: '체육관', latitude: 37.4588, longitude: 126.9516 };

const step = (id: string, startsAt: string, more: Partial<SubQuest> = {}): SubQuest => ({
  id,
  attending: false,
  title: id,
  startsAt,
  endsAt: null,
  place: PLACE,
  completion: 'by_time',
  cancelled: false,
  ended: true,
  ...more,
});

const quest = (subQuests: SubQuest[]): Quest => ({
  id: 'q',
  title: '배드민턴',
  globalEvent: null,
  leader: null,
  capacity: 4,
  joinPolicy: 'open',
  holders: [],
  subQuests,
  classQuest: false,
  waitingJoinRequests: 0,
  board: null,
  description: '',
  createdAt: null,
});

describe('The step a Quest shows once every step ended', () => {
  const ended = quest([
    step('meet', '2026-11-30T19:00:00+09:00'),
    step('play', '2026-11-30T19:10:00+09:00'),
    step('dropped', '2026-11-30T19:30:00+09:00', { cancelled: true }),
  ]);

  it('is its last step not cancelled while its Party is on', () => {
    expect(shownWhileOn(ended, true)?.id).toBe('play');
  });

  // The main server gives the attending step first, then the others as they were made (PR 856 review): the last in time
  // is meant, not the last in the list, and a step with no time is no later one.
  it('is the last by its start, not the last in the list', () => {
    const forEvent = quest([
      step('concert', '2026-11-30T18:00:00+09:00', { attending: true }),
      step('meet', '2026-11-30T17:40:00+09:00'),
      { ...step('after', '2026-11-30T18:00:00+09:00'), startsAt: null },
    ]);

    expect(shownWhileOn(forEvent, true)?.id).toBe('concert');
  });

  it('is none once the Party is off, as before', () => {
    expect(shownWhileOn(ended, false)).toBeNull();
  });

  it('is the step still to come, Party or not', () => {
    const ahead = quest([
      step('meet', '2026-11-30T19:00:00+09:00'),
      step('play', '2026-11-30T20:00:00+09:00', { ended: false }),
    ]);

    expect(shownWhileOn(ahead, true)?.id).toBe('play');
  });
});
