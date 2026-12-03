/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { startOfSeoulDay } from '../common/seoul-day.js';

// A Sub Quest with a start always has an end, on the start's day in Korea (P06 ticket 86). The app before it sends a
// start alone, and the step then ends an hour later, stopped at 23:55 of that day, or keeps the end it had when edited.
// The attending Sub Quest follows the Global Event's times, but those a Holder set on its day (P06 ticket 214).

export const STEP_LENGTH_SECONDS = 60 * 60;

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const LAST_END_MS = (23 * 60 + 55) * MINUTE_MS;

// 24:00 of the start's day in Korea: the latest end a step may have.
export function endOfStartsDay(start: Date): Date {
  return new Date(startOfSeoulDay(start).getTime() + DAY_MS);
}

// 23:55 of the start's day, or 24:00 for a start at 23:55 or later, so that the end is after the start.
function lastEndOf(start: Date): Date {
  const day = startOfSeoulDay(start).getTime();
  return new Date(start.getTime() < day + LAST_END_MS ? day + LAST_END_MS : day + DAY_MS);
}

// An hour after the start, stopped at the last end of its day.
export function defaultEndOf(start: Date): Date {
  return new Date(Math.min(start.getTime() + STEP_LENGTH_SECONDS * 1000, lastEndOf(start).getTime()));
}

// An end copied from something that may run for days, such as a Global Event, kept on the start's day: as it is when
// on it, else the last end of that day.
export function endOnStartsDay(start: Date, end: Date): Date {
  return end <= endOfStartsDay(start) ? end : lastEndOf(start);
}

// The times a step had before an edit.
export interface StoredTimes {
  startsAt: Date | null;
  endsAt: Date | null;
}

// The end a step is written with: the end given, or none when null was sent on purpose (an event's 모이기, which may
// have begun earlier); for an end left out, as the app before P06 ticket 86 leaves it whatever was changed, an edit's
// stored end when the start stays, or the stored length from a moved start, kept on its day; else an hour after the
// start. A step with no start has none.
export function writtenEnd(start: Date | null, end: Date | null | undefined, stored?: StoredTimes): Date | null {
  if (start === null || end !== undefined) {
    return end ?? null;
  }
  const was = stored?.startsAt ?? null;
  const wasEnd = stored?.endsAt ?? null;
  if (was === null || wasEnd === null) {
    return defaultEndOf(start);
  }
  if (was.getTime() === start.getTime()) {
    return wasEnd;
  }
  return endOnStartsDay(start, new Date(start.getTime() + wasEnd.getTime() - was.getTime()));
}
