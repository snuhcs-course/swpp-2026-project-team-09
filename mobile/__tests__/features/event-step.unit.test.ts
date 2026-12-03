/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: the event's own step of a Quest (P06 ticket 214). The line under it for an event with a start and an end,
// as it is and changed; with a start alone; with a day alone, before and after a time is set; from a main server that
// sends no event time. The time the form opens the step with, and what a new Quest and an edit send for it.

import type { GlobalEvent, SubQuest } from '@/api/types';
import { eventTimeChangeOf, ownEventTimeOf, storedEventTimeOf } from '@/features/party/form-steps';
import { emptyForm, missingOf } from '@/features/party/making';
import { withEvent } from '@/features/party/quest-day';
import { eventNoteOf, startingTimeOf } from '@/features/quests/event-step';

function event(
  startsAt: string,
  endsAt: string | null,
  more: Partial<GlobalEvent> = {},
): GlobalEvent & {
  source: null;
} {
  return {
    id: 'e1',
    title: '학술대회',
    description: '',
    startsAt,
    endsAt,
    place: '신양관 국제회의실',
    latitude: 37.46,
    longitude: 126.95,
    sourceUrl: null,
    source: null,
    ...more,
  };
}

const CONFERENCE = event('2026-12-18T13:00:00+09:00', '2026-12-18T18:00:00+09:00');
const EVENING = event('2026-12-18T19:00:00+09:00', null);
const DAY_ALONE = event('2026-12-18T00:00:00+09:00', null, { timeOfDayKnown: false });

function attending(startsAt: string | null, endsAt: string | null, more: Partial<SubQuest> = {}): SubQuest {
  return {
    id: 'a1',
    attending: true,
    title: '학술대회',
    startsAt,
    endsAt,
    place: null,
    completion: 'by_time',
    cancelled: false,
    ended: false,
    ...more,
  };
}

describe('the line under the event’s step', () => {
  it('says the time is the event’s, and the event’s own once the 파티 changed it', () => {
    expect(eventNoteOf(attending(CONFERENCE.startsAt, CONFERENCE.endsAt))).toEqual({
      note: '행사 시간 그대로예요',
      needsTime: false,
    });
    const changed = attending('2026-12-18T14:00:00+09:00', '2026-12-18T16:00:00+09:00', {
      eventTime: { startsAt: CONFERENCE.startsAt, endsAt: CONFERENCE.endsAt },
    });
    expect(eventNoteOf(changed)).toEqual({ note: '행사는 13:00–18:00', needsTime: false });
  });

  it('says an event without an end starts then and the end may be changed', () => {
    const own = attending(EVENING.startsAt, '2026-12-18T20:00:00+09:00', {
      eventTime: { startsAt: EVENING.startsAt, endsAt: null },
    });
    expect(eventNoteOf(own).note).toBe('행사는 19:00 시작 · 끝은 바꿀 수 있어요');
    expect(eventNoteOf(attending(EVENING.startsAt, null)).note).toBe('행사는 19:00 시작 · 끝은 바꿀 수 있어요');
  });

  it('asks for a time while the event gives only its day, and not once one is set', () => {
    const eventTime = { startsAt: DAY_ALONE.startsAt, endsAt: null, timeOfDayKnown: false };
    expect(eventNoteOf(attending(DAY_ALONE.startsAt, null, { eventTime }))).toEqual({
      note: '행사는 12월 18일 · 시각이 적혀 있지 않아요',
      needsTime: true,
    });
    expect(eventNoteOf(attending(null, null, { eventTime })).needsTime).toBe(true);
    const set = attending('2026-12-18T15:00:00+09:00', '2026-12-18T16:00:00+09:00', { eventTime });
    expect(eventNoteOf(set).needsTime).toBe(false);
  });
});

describe('the form’s event step', () => {
  it('opens with the event’s time, an hour from a start alone, and none for a day alone, which 파티 모집하기 asks for', () => {
    expect(startingTimeOf(CONFERENCE)).toEqual({ startsAt: CONFERENCE.startsAt, endsAt: CONFERENCE.endsAt });
    expect(startingTimeOf(EVENING)).toEqual({ startsAt: EVENING.startsAt, endsAt: '2026-12-18T11:00:00.000Z' });
    expect(startingTimeOf(DAY_ALONE)).toBeNull();
    const today = new Date('2026-12-03T12:00:00+09:00');
    const titled = { ...emptyForm(), title: 't', visibility: 'private' as const };
    expect(missingOf(withEvent(titled, DAY_ALONE, false, today))).toEqual(['time']);
    expect(missingOf(withEvent(titled, CONFERENCE, false, today))).toEqual([]);
  });

  it('sends a time of its own after attending, none at the event’s own', () => {
    expect(ownEventTimeOf({ event: CONFERENCE, eventTime: startingTimeOf(CONFERENCE) })).toBeNull();
    const later = { startsAt: '2026-12-18T14:00:00+09:00', endsAt: '2026-12-18T16:00:00+09:00' };
    expect(ownEventTimeOf({ event: CONFERENCE, eventTime: later })).toEqual(later);
    expect(ownEventTimeOf({ event: EVENING, eventTime: startingTimeOf(EVENING) })).toEqual(startingTimeOf(EVENING));
  });

  it('in an edit, opens with the step’s time and sends it only when changed', () => {
    const quest = { subQuests: [attending(CONFERENCE.startsAt, CONFERENCE.endsAt)] };
    const opened = storedEventTimeOf(quest);
    expect(opened).toEqual({ startsAt: CONFERENCE.startsAt, endsAt: CONFERENCE.endsAt });
    expect(eventTimeChangeOf(quest, { eventTime: opened })).toEqual([]);
    const later = { startsAt: '2026-12-18T14:00:00+09:00', endsAt: '2026-12-18T16:00:00+09:00' };
    expect(eventTimeChangeOf(quest, { eventTime: later })).toEqual([
      { subQuestId: 'a1', content: { title: '학술대회', ...later } },
    ]);
  });
});
