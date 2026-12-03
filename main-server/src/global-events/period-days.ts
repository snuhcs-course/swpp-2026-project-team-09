/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type JudgedSession } from './judgement-answer.js';
import { readJudgedTime } from './judgement-time.js';

// A Global Event is one sitting within one day (2026-12-03), so a session a Judgement read over several days is published
// as one event per day it is held: each day of its span on one of its weekdays and not left out, at its daily hours.

const A_DAY_MS = 24 * 60 * 60 * 1000;
const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000;

// Every day from the start's to the end's, YYYY-MM-DD in Korea, with its weekday's letter.
function daysOf(start: string, end: string): { day: string; weekday: string }[] {
  const first = readJudgedTime(start.slice(0, 10));
  const last = readJudgedTime(end.slice(0, 10));
  if (first === null || last === null) {
    return [];
  }
  const days: { day: string; weekday: string }[] = [];
  for (let at = first.at.getTime(); at <= last.at.getTime(); at += A_DAY_MS) {
    const day = new Date(at + KOREA_OFFSET_MS).toISOString().slice(0, 10);
    days.push({ day, weekday: readJudgedTime(day)?.weekday ?? '' });
  }
  return days;
}

// The sessions of each day a passing session over a period is held, which share its lines and checks; whether each is
// new is asked again of its own start. A session that fails, or has no period, stays as it is, for an Administrator.
export function openDays(session: JudgedSession, isNew: (start: string) => boolean): JudgedSession[] {
  const { period, start, end } = session;
  if (!session.passed || period === null || start === null || end === null) {
    return [session];
  }
  const { weekdays } = period;
  const held = daysOf(start, end).filter(
    ({ day, weekday }) =>
      (weekdays === null || weekdays.some((each) => each === weekday)) && !period.except.includes(day),
  );
  return held.map(({ day }) => dayOf(session, day, isNew));
}

function nextDay(day: string): string {
  const at = readJudgedTime(day)?.at.getTime() ?? Number.NaN;
  return new Date(at + A_DAY_MS + KOREA_OFFSET_MS).toISOString().slice(0, 10);
}

// Daily hours that close at or before they open, a 주점's "18:00~02:00", end on the next day.
function endOf(day: string, hours: { start: string | null; end: string | null }): string | null {
  if (hours.end === null) {
    return null;
  }
  const overnight = hours.start !== null && hours.end <= hours.start;
  return `${overnight ? nextDay(day) : day}T${hours.end}`;
}

function dayOf(session: JudgedSession, day: string, isNew: (start: string) => boolean): JudgedSession {
  const { hours } = session.period ?? { hours: { start: null, end: null } };
  const start = hours.start === null ? day : `${day}T${hours.start}`;
  const fresh = isNew(start);
  const checks = session.checks.map(({ name, passed }) => ({ name, passed: name === 'newSession' ? fresh : passed }));
  return {
    ...session,
    start,
    end: endOf(day, hours),
    overPeriod: false,
    checks,
    passed: checks.every(({ passed }) => passed),
  };
}
