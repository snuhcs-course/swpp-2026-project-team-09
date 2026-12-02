/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { koreaClock, koreaDay, koreaDaysAfter, koreaHourMinute, koreaInstant } from '@/korea-time';

// A step's time as the 언제 sheet sets it (P06 ticket 88): a start always has an end, on the start's Korea day and
// after it, both on the clock's five minutes.

export interface TimeRange {
  startsAt: string;
  endsAt: string;
}

export const STEP_MINUTES = 5;
export const HOUR_MINUTES = 60;
// The latest end, 23:55, and so the latest start, 23:50.
export const LAST_END = 24 * HOUR_MINUTES - STEP_MINUTES;
export const LAST_START = LAST_END - STEP_MINUTES;
// The length until the User sets the end.
export const FIRST_LENGTH = HOUR_MINUTES;

// The sheet's choice: the day from today, the start and the end in minutes of that day, and the length a new start
// keeps.
export interface RangeChoice {
  day: number;
  start: number;
  end: number;
  length: number;
}

function onStep(minutes: number): number {
  return Math.floor(minutes / STEP_MINUTES) * STEP_MINUTES;
}

function minutesOf(instant: Date): number {
  const [hour, minute] = koreaHourMinute(instant);
  return hour * HOUR_MINUTES + minute;
}

// The end a start gets from the length: never past 23:55 of the start's day.
export function endFor(start: number, length: number): number {
  return Math.min(start + length, LAST_END);
}

// A start moved: the end follows by the length kept.
export function withStart(choice: RangeChoice, start: number): RangeChoice {
  const kept = Math.min(Math.max(onStep(start), 0), LAST_START);
  return { ...choice, start: kept, end: endFor(kept, choice.length) };
}

// Which end of the range the sheet's lists set.
export type Side = 'start' | 'end';

// What may be chosen on the side set: a start up to 23:50, an end after the start up to 23:55.
export function canChoose(choice: RangeChoice, side: Side, minutes: number): boolean {
  return side === 'start' ? minutes <= LAST_START : minutes > choice.start && minutes <= LAST_END;
}

// An hour with any minute that may be chosen.
export function canChooseHour(choice: RangeChoice, side: Side, hour: number): boolean {
  const first = hour * HOUR_MINUTES;
  return canChoose(choice, side, first) || canChoose(choice, side, first + HOUR_MINUTES - STEP_MINUTES);
}

// An end set by the User: after the start, and from then on the length a new start keeps.
export function withEnd(choice: RangeChoice, end: number): RangeChoice {
  const kept = Math.min(Math.max(onStep(end), choice.start + STEP_MINUTES), LAST_END);
  return { ...choice, end: kept, length: kept - choice.start };
}

// What the sheet opens on: a step's own times, an old step with no end getting one an hour later; with none, the next
// whole hour from now to an hour later. The days run from today to `days` ahead.
// A stored step's time, whose end an old step may lack.
export interface StoredTime {
  startsAt: string;
  endsAt: string | null;
}

export function choiceOf(value: StoredTime | null, today: Date, days: number): RangeChoice {
  if (value === null) {
    const next = Math.floor(minutesOf(today) / HOUR_MINUTES + 1) * HOUR_MINUTES;
    const day = next >= 24 * HOUR_MINUTES ? 1 : 0;
    const start = next % (24 * HOUR_MINUTES);
    return { day, start, end: endFor(start, FIRST_LENGTH), length: FIRST_LENGTH };
  }
  const starts = new Date(value.startsAt);
  const day = Math.min(Math.max(koreaDaysAfter(today, starts), 0), days - 1);
  const start = Math.min(onStep(minutesOf(starts)), LAST_START);
  const fresh = { day, start, end: endFor(start, FIRST_LENGTH), length: FIRST_LENGTH };
  if (value.endsAt === null) {
    return fresh;
  }
  const ends = new Date(value.endsAt);
  if (ends.getTime() <= starts.getTime()) {
    return fresh;
  }
  const sameDay = koreaDaysAfter(starts, ends) === 0;
  return withEnd(fresh, sameDay ? minutesOf(ends) : LAST_END);
}

// The instants of a choice.
export function rangeOf({ day, start, end }: RangeChoice, today: Date): TimeRange {
  const at = (minutes: number): string =>
    koreaInstant(today, day, Math.floor(minutes / HOUR_MINUTES), minutes % HOUR_MINUTES).toISOString();
  return { startsAt: at(start), endsAt: at(end) };
}

// A stored start with its end as the rule has it: an old step with no end gets one an hour later, and an end past the
// start's Korea day stops at 23:55 of it.
export function rangeWithEnd(startsAt: string, endsAt: string | null): TimeRange {
  const starts = new Date(startsAt);
  const start = minutesOf(starts);
  let length = FIRST_LENGTH;
  if (endsAt !== null && Date.parse(endsAt) > starts.getTime()) {
    if (koreaDaysAfter(starts, new Date(endsAt)) === 0) {
      return { startsAt, endsAt };
    }
    length = LAST_END - start;
  }
  const kept = Math.max(endFor(start, length) - start, STEP_MINUTES);
  return { startsAt, endsAt: new Date(starts.getTime() + kept * 60_000).toISOString() };
}

// "15:00"
function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

export function clockWords(minutes: number): string {
  return `${twoDigits(Math.floor(minutes / HOUR_MINUTES))}:${twoDigits(minutes % HOUR_MINUTES)}`;
}

// "오늘 15:00–16:00", as a form's time row shows a step's time; `spaced` for the sheet's head, "오늘 15:00 – 16:00".
export function rangeWords({ startsAt, endsAt }: TimeRange, now: Date, spaced = false): string {
  return `${koreaDay(startsAt, now)} ${koreaClock(startsAt)}${spaced ? ' – ' : '–'}${koreaClock(endsAt)}`;
}

// The days from today to `dayAt`, none before today. No limit forward: a Quest's day is chosen on a month calendar
// (P06 ticket 192).
export function dayIndex(dayAt: string, today: Date): number {
  return Math.max(koreaDaysAfter(today, new Date(dayAt)), 0);
}

// A choice kept on the Quest's day, when it has one.
export function choiceOn(choice: RangeChoice, dayAt: string | null, today: Date): RangeChoice {
  return dayAt === null ? choice : { ...choice, day: dayIndex(dayAt, today) };
}
