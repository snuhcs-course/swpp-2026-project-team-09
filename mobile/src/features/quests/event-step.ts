/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { EventTime, GlobalEvent, SubQuest } from '@/api/types';
import { rangeWithEnd } from '@/features/party/time-range';
import { koreaCalendar, koreaClock } from '@/korea-time';

// The event's own step of a Quest (P06 ticket 214): its time is the event's until the 파티 sets one of its own on the
// event's day, and one grey line under it says how the two stand. The same for every list that draws the step.

export const SAME_AS_EVENT = '행사 시간 그대로예요';
export const SET_THE_TIME = '시간을 정해 주세요';

export function eventTimeOf({ startsAt, endsAt, timeOfDayKnown }: GlobalEvent): EventTime {
  return { startsAt, endsAt, ...(timeOfDayKnown === undefined ? {} : { timeOfDayKnown }) };
}

export function knowsTimeOfDay(time: Pick<EventTime, 'timeOfDayKnown'>): boolean {
  return time.timeOfDayKnown !== false;
}

// The time the step opens with: the event's, its end an hour after a start without one; none for a day alone.
export function startingTimeOf(event: GlobalEvent): { startsAt: string; endsAt: string } | null {
  return knowsTimeOfDay(event) ? rangeWithEnd(event.startsAt, event.endsAt) : null;
}

function sameInstant(one: string | null, other: string | null): boolean {
  return one === null || other === null ? one === other : Date.parse(one) === Date.parse(other);
}

export interface EventNote {
  note: string;
  // The step has no time yet: its event says only the day.
  needsTime: boolean;
}

// The line under the event's step. A step without `eventTime` keeps the event's time, as an older main server sends it.
export function eventNoteOf(step: Pick<SubQuest, 'startsAt' | 'endsAt' | 'eventTime'>): EventNote {
  const event = step.eventTime ?? { startsAt: step.startsAt ?? '', endsAt: step.endsAt };
  const sameStart = step.startsAt === null || event.startsAt === '' || sameInstant(step.startsAt, event.startsAt);
  if (!knowsTimeOfDay(event)) {
    const { month, date } = koreaCalendar(new Date(event.startsAt));
    return { note: `행사는 ${String(month)}월 ${String(date)}일 · 시각이 적혀 있지 않아요`, needsTime: sameStart };
  }
  if (event.startsAt === '') {
    return { note: SAME_AS_EVENT, needsTime: false };
  }
  const start = koreaClock(event.startsAt);
  if (event.endsAt === null) {
    return {
      note: sameStart ? `행사는 ${start} 시작 · 끝은 바꿀 수 있어요` : `행사는 ${start} 시작`,
      needsTime: false,
    };
  }
  const same = sameStart && sameInstant(step.endsAt, event.endsAt);
  return { note: same ? SAME_AS_EVENT : `행사는 ${start}–${koreaClock(event.endsAt)}`, needsTime: false };
}
