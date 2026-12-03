/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnsweredPeriod, type AnsweredSession, type Weekday, WEEKDAYS } from './judgement-answer.js';
import { isWrittenClock, isWrittenDay, readJudgedTime, writtenDays } from './judgement-time.js';
import { normalised, quotedPieces } from './quoted-lines.js';

// The checks of what a Judgement gives beyond a session's time and place (P05-128): its name, and for a session over
// several days the weekdays, the daily hours and the days left out. It reads only what a line writes, and a value it
// cannot find fails.

// A round's number alone, as extra.snu labels its rows: "[1회차]", "2회차", "3차".
const ROUND_ONLY = /^[[(]?\s*\d+\s*(?:회차|회|차)?\s*[\])]?$/u;

// The name is in its lines, and is neither the post's title, which names the post and not one of its sessions, nor a
// round's number, which the title rule counts itself.
export function nameInLines({ name, lines }: AnsweredSession, title: string): boolean {
  if (name === null) {
    return true;
  }
  const written = normalised(name);
  const isName = written !== '' && written !== normalised(title) && !ROUND_ONLY.test(written);
  return isName && quotedPieces(lines.name).some((piece) => piece.includes(written));
}

// A period's weekdays, hours or days left out are each quoted; one held every day at no given hours needs no line.
export function periodQuoted({ period, lines }: AnsweredSession): boolean {
  const states =
    period !== null &&
    (period.weekdays !== null || period.hours.start !== null || period.hours.end !== null || period.except.length > 0);
  return !states || lines.period.length > 0;
}

const DAY = '[월화수목금토일]';
// A weekday's letter that starts no other word: "20일 휴관" is a date, not 일요일.
const ALONE = String.raw`(?<![\p{L}\d])`;
const RANGE = new RegExp(String.raw`${ALONE}(${DAY})(?:요일)?\s*[~∼\-–]\s*(${DAY})(?:요일)?(?![\p{L}\d])`, 'gu');
const NAMED = new RegExp(String.raw`(${DAY})요일|\((${DAY})\)|매주\s*(${DAY})`, 'gu');
const LISTED = new RegExp(String.raw`${ALONE}${DAY}(?:\s*[·,、/]\s*${DAY})+(?![\p{L}\d])`, 'gu');
const CLOSED = new RegExp(String.raw`${ALONE}(${DAY})(?:요일)?\s*(?:은|는)?\s*(?:휴관|휴무|휴강|제외|쉽니다|쉼)`, 'gu');

function asWeekday(letter: string | undefined): Weekday | null {
  return WEEKDAYS.find((weekday) => weekday === letter) ?? null;
}

// "화~일" is 화 to 일 in the order 월 … 일.
function between(from: Weekday, to: Weekday): Weekday[] {
  const start = WEEKDAYS.indexOf(from);
  const end = WEEKDAYS.indexOf(to);
  return start <= end ? WEEKDAYS.slice(start, end + 1) : [...WEEKDAYS.slice(start), ...WEEKDAYS.slice(0, end + 1)];
}

export interface WrittenWeekdays {
  open: Set<Weekday>;
  closed: Set<Weekday>;
}

// The weekdays a line says the event is held on, and those it says it is not. "매일" is every day, "평일" 월 to 금,
// "주말" 토 and 일; a day left out ("월요일 휴관") makes the others open.
export function writtenWeekdays(line: string): WrittenWeekdays {
  const open = new Set<Weekday>();
  const closed = new Set<Weekday>();
  for (const [, letter] of line.matchAll(CLOSED)) {
    const weekday = asWeekday(letter);
    if (weekday !== null) {
      closed.add(weekday);
    }
  }
  const add = (days: readonly Weekday[]): void => {
    for (const day of days) {
      open.add(day);
    }
  };
  if (/매일|연중/u.test(line)) {
    add(WEEKDAYS);
  }
  if (line.includes('평일')) {
    add(WEEKDAYS.slice(0, 5));
  }
  if (line.includes('주말')) {
    add(['토', '일']);
  }
  for (const [, from, to] of line.matchAll(RANGE)) {
    const [start, end] = [asWeekday(from), asWeekday(to)];
    if (start !== null && end !== null) {
      add(between(start, end));
    }
  }
  for (const match of line.matchAll(NAMED)) {
    const weekday = asWeekday(match[1] ?? match[2] ?? match[3]);
    if (weekday !== null && !closed.has(weekday)) {
      open.add(weekday);
    }
  }
  for (const [listed] of line.matchAll(LISTED)) {
    add((listed.match(/[월화수목금토일]/gu) ?? []).flatMap((letter) => asWeekday(letter) ?? []));
  }
  if (closed.size > 0 && open.size === 0) {
    add(WEEKDAYS.filter((weekday) => !closed.has(weekday)));
  }
  for (const weekday of closed) {
    open.delete(weekday);
  }
  return { open, closed };
}

function clockOf(value: string | null): { hour: number; minute: number } | null {
  const match = value === null ? null : /^(\d{2}):(\d{2})$/u.exec(value.trim());
  return match === null ? null : { hour: Number(match[1]), minute: Number(match[2]) };
}

// Each weekday given is written as a day it is held, and none written as left out; every day of the span needs no line
// unless one leaves a weekday out. Each hour given is written. Each day left out is written.
export function periodInLines(period: AnsweredPeriod | null, pieces: string[], now: Date): boolean {
  if (period === null) {
    return true;
  }
  const written = pieces.map((piece) => writtenWeekdays(piece));
  const open = new Set(written.flatMap(({ open: days }) => Array.from(days)));
  const closed = new Set(written.flatMap(({ closed: days }) => Array.from(days)));
  const weekdaysWritten =
    period.weekdays === null
      ? closed.size === 0
      : period.weekdays.length > 0 && period.weekdays.every((weekday) => open.has(weekday) && !closed.has(weekday));
  const hoursWritten = [period.hours.start, period.hours.end].every((hour) => {
    if (hour === null) {
      return true;
    }
    const clock = clockOf(hour);
    return clock !== null && pieces.some((piece) => isWrittenClock(piece, clock));
  });
  const exceptWritten = period.except.every((day) => {
    const time = readJudgedTime(day);
    return time !== null && pieces.some((piece) => writtenDays(piece).some((each) => isWrittenDay(each, time, now)));
  });
  return weekdaysWritten && hoursWritten && exceptWritten;
}
