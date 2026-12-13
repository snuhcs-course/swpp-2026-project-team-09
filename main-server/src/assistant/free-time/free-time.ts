/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Weekday } from '../../generated/prisma/client.js';
import { LONGEST_TIMED_SECONDS, OPEN_SUB_QUEST_SECONDS } from '../../travel/judgement-constants.js';
import { koreaTime } from '../korea-time.js';

// Free Time: a day's items and the intervals between them, for any User. Nothing here is sent to the model as it is.

const DAY_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS = [
  Weekday.sunday,
  Weekday.monday,
  Weekday.tuesday,
  Weekday.wednesday,
  Weekday.thursday,
  Weekday.friday,
  Weekday.saturday,
];

// One entry of a User's day: a Class meeting, or a timed Sub Quest of a Quest they hold.
export interface DayItem {
  // A Class meeting's is its ClassTime's, a Quest's item its Sub Quest's.
  id: string;
  // The course name or the Quest's title.
  name: string;
  start: Date;
  end: Date;
  // Null for an item without a Place.
  placeId: string | null;
  isClass: boolean;
  // A Quest's step whose Quest has other Holders, a 파티; absent or false for a Class and a Quest alone (P01 ticket 52).
  withOthers?: boolean;
  // The Global Event the step's Quest is for; absent for a Class and a Quest of one's own.
  globalEventId?: string;
}

// The items of a day apart from those of the Global Event a plan is of (2026-12-01: an event the User already attends
// read as clashing with their own Quest for it): a plan never runs into itself, and runs into anything else.
export function apartFrom(items: readonly DayItem[], globalEventId?: string): readonly DayItem[] {
  return globalEventId === undefined ? items : items.filter((item) => item.globalEventId !== globalEventId);
}

// A person's day for a new 파티 of the Global Event. Their own steps for it are left out when they hold its Quest
// alone, which the 파티 takes the place of. A Quest for it shared with others is not given up (`SHARED_QUEST_HELD`), so
// its steps stay busy and the 파티 is not planned for them (PR 921's review).
export function dayForNewParty(
  items: readonly DayItem[],
  globalEventId: string | null,
  sharing: boolean,
): readonly DayItem[] {
  return sharing ? items : apartFrom(items, globalEventId ?? undefined);
}

// A stretch of Free Time: its previous item ends where it starts, unless now cut it, and its next item starts where it
// ends. The first of a day has no previous item, and the last no next item.
export interface FreeInterval {
  start: Date;
  end: Date;
  previous: DayItem | null;
  next: DayItem | null;
}

const MINUTE_MS = 60 * 1000;
const END_OF_DAY = '24:00';

// A time on a calendar day in Korea. A clock past 23 is the next day's (P05 ticket 91): the app sends a window's time
// past midnight as hours past 24, counted from the input's date ("24:30" is 00:30 of the next day).
export function onDay(date: string, clock: string): Date {
  const [hours = 0, minutes = 0] = clock.split(':').map(Number);
  return new Date(Date.parse(`${date}T00:00:00+09:00`) + (hours * 60 + minutes) * MINUTE_MS);
}

// A window's clock as it is said, on its own day: "24:30" is "00:30". "24:00" stays: it is the end of today in the
// model's own clocks (`clockTime`), and comes back to the model as it wrote it.
export function shownClock(clock: string): string {
  if (clock === END_OF_DAY) {
    return clock;
  }
  const [hours = 0, minutes = 0] = clock.split(':').map(Number);
  return `${String(hours % 24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function startOfDay(date: string): Date {
  return onDay(date, '00:00');
}

export function endOfDay(date: string): Date {
  return new Date(startOfDay(date).getTime() + DAY_MS);
}

export function weekdayOf(date: string): Weekday {
  return WEEKDAYS[new Date(date).getUTCDay()] ?? Weekday.monday;
}

// HH:MM in Korea, rounded down.
export function clockOf(at: Date): string {
  return koreaTime(at).slice(11, 16);
}

export function dateOf(time: string | null): Date | null {
  return time === null ? null : new Date(time);
}

export function byStart(a: { start: Date }, b: { start: Date }): number {
  return a.start.getTime() - b.start.getTime();
}

// Whether something is taken at its own end: it has one, and is not longer than the limit.
export function endsInTime(start: Date, end: Date | null): end is Date {
  return end !== null && end.getTime() - start.getTime() <= LONGEST_TIMED_SECONDS * 1000;
}

// When an attending Sub Quest, or an own step with no end, stops being busy; a step of the User's own with an end is busy
// to it (`stepItemsOn`, P05 ticket 102). A step of the User's own has an end on its start's day since P06 ticket 86: only
// the attending step, whose times are its Global Event's, comes here without one.
export function busyEnd(start: Date, end: Date | null): Date {
  return endsInTime(start, end) ? end : new Date(start.getTime() + OPEN_SUB_QUEST_SECONDS * 1000);
}

// Every interval between the items of a day, including before the first and after the last. Overlapping or touching
// items leave none between them, and without items the whole day is one. None starts earlier than now.
export function freeTimeOf(items: readonly DayItem[], date: string, now: Date): FreeInterval[] {
  const intervals: FreeInterval[] = [];
  let start = startOfDay(date);
  let previous: DayItem | null = null;
  for (const item of items.toSorted(byStart)) {
    if (item.start > start) {
      intervals.push({ start, end: item.start, previous, next: item });
    }
    if (item.end > start) {
      start = item.end;
      previous = item;
    }
  }
  const end = endOfDay(date);
  if (end > start) {
    intervals.push({ start, end, previous, next: null });
  }
  return intervals
    .filter((interval) => interval.end > now)
    .map(({ start: from, end: to, previous: before, next }) => ({
      start: from < now ? now : from,
      end: to,
      previous: before,
      next,
    }));
}
