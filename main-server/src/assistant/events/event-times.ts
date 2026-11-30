/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { defaultEndOf, endOfStartsDay } from '../../quests/step-end.js';
import { type SubQuestContent } from '../../quests/dto/quest.dto.js';
import { clockOf } from '../free-time/free-time.js';
import { koreaDate, koreaTime } from '../korea-time.js';

// A Global Event's times as the Assistant reads them (P05 ticket 103), one rule for every reader:
// - With a start and no end: told by its start alone ("19:00 시작"). It is over only once its start's day is, so it is
//   offered all that day and never called under way. The attending step of a Quest for it is busy for an hour from
//   its start, as a step with a start alone (P06 ticket 86).
// - On a day with no time of day (a date-only post, stored at 00:00 with no end or one at 23:59): told by its day alone,
//   "11/30(월)". It makes nobody busy: only a step of the User's Quest with its own time is.

export interface EventTimes {
  start: Date;
  end: Date | null;
}

// A day with no time of day: its start at 00:00 in Korea, and no end or one at 23:59 (`periodEndAt`).
export function isDateOnly({ start, end }: EventTimes): boolean {
  return clockOf(start) === '00:00' && (end === null || clockOf(end) === '23:59');
}

// A start with no end and a time of day.
export const isStartOnly = (times: EventTimes): boolean => times.end === null && !isDateOnly(times);

// When the event is over: its end, else the end of its start's day in Korea.
export function overAt({ start, end }: EventTimes): Date {
  return end ?? endOfStartsDay(start);
}

// When the attending step of a Quest for it is busy: its own times, an hour from a start with no end, none for a day
// with no time of day.
export function attendingBusy(times: EventTimes): EventTimes | null {
  if (isDateOnly(times)) {
    return null;
  }
  return times.end === null ? { start: times.start, end: defaultEndOf(times.start) } : times;
}

// An event's times as a tool gives them to the model: in Korea with the clock, or the days alone, as YYYY-MM-DD, on a
// day with no time of day, so that no time of it is ever said.
export function timesForModel(
  startsAt: string | null,
  endsAt: string | null,
): { startsAt: string | null; endsAt: string | null } {
  if (startsAt === null) {
    return { startsAt: null, endsAt: endsAt === null ? null : koreaTime(new Date(endsAt)) };
  }
  const times = { start: new Date(startsAt), end: endsAt === null ? null : new Date(endsAt) };
  if (isDateOnly(times)) {
    const first = koreaDate(times.start);
    const last = times.end === null ? first : koreaDate(times.end);
    return { startsAt: first, endsAt: last === first ? null : last };
  }
  return { startsAt: koreaTime(times.start), endsAt: times.end === null ? null : koreaTime(times.end) };
}

// The steps as the User's day reads them: an attending one with the times it is busy for, and none for a day with no
// time of day; a step of the User's own as it is.
export function busySteps(steps: readonly SubQuestContent[]): SubQuestContent[] {
  return steps.flatMap((step) => {
    if (!step.attending || step.startsAt === null) {
      return [step];
    }
    const busy = attendingBusy({
      start: new Date(step.startsAt),
      end: step.endsAt === null ? null : new Date(step.endsAt),
    });
    return busy === null ? [] : [{ ...step, endsAt: busy.end === null ? null : busy.end.toISOString() }];
  });
}
