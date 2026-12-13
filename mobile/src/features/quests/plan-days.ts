/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { koreaClock, koreaDate, koreaDateKey, koreaDaysAfter, sameKoreaDay } from '@/korea-time';
import type { PlanStepView } from './room-adapter';

// A Quest is on one day (P06 ticket 180): its `일정` says the day once in its title, "내일 · 12월 2일 (수)", and each
// step only its clock. A Quest made over several days before that keeps its steps, each new day under a small line.

const DAY_MS = 24 * 60 * 60 * 1000;

// "오늘 · 12월 1일 (화)", "내일 · 12월 2일 (수)", else "12월 5일 (토)".
export function questDayWords(instant: string, now: Date): string {
  const at = new Date(instant);
  const days = koreaDaysAfter(now, at);
  const date = koreaDate(at);
  if (days === 0) {
    return `오늘 · ${date}`;
  }
  return days === 1 ? `내일 · ${date}` : date;
}

// "17:00–18:30", or "17:00" with no end or one on another day.
export function clockRange(startsAt: string, endsAt: string | null): string {
  const ends =
    endsAt !== null && Date.parse(endsAt) > Date.parse(startsAt) && sameKoreaDay(new Date(startsAt), new Date(endsAt));
  return ends ? `${koreaClock(startsAt)}–${koreaClock(endsAt)}` : koreaClock(startsAt);
}

export type PlanRow = { kind: 'step'; step: PlanStepView; number: number } | { kind: 'day'; words: string };

export interface PlanDays {
  // The day of the Quest's first timed step, for the list's title; null while no step has a time.
  day: string | null;
  // The instant that day was read from, which the step sheets keep their times on.
  dayAt: string | null;
  rows: PlanRow[];
}

// The steps with their clocks alone, numbered from `firstNumber`, and a day line where a later day begins.
export function planDays(steps: readonly PlanStepView[], now: Date, firstNumber = 1): PlanDays {
  const dayAt = steps.find(({ subQuest }) => subQuest.startsAt !== null)?.subQuest.startsAt ?? null;
  const rows: PlanRow[] = [];
  let shownDay = dayAt === null ? null : koreaDateKey(new Date(dayAt));
  steps.forEach((step, index) => {
    const { startsAt, endsAt } = step.subQuest;
    if (startsAt !== null) {
      const key = koreaDateKey(new Date(startsAt));
      if (key !== shownDay) {
        shownDay = key;
        rows.push({ kind: 'day', words: questDayWords(startsAt, now) });
      }
    }
    const time = startsAt === null ? '' : clockRange(startsAt, endsAt);
    rows.push({ kind: 'step', step: { ...step, time }, number: index + firstNumber });
  });
  return { day: dayAt === null ? null : questDayWords(dayAt, now), dayAt, rows };
}

// `instant` moved to the day of `dayAt`, at the same clock: Korea keeps no summer time, so a day is 24 hours.
export function onDayOf(instant: string, dayAt: string): string {
  const days = koreaDaysAfter(new Date(instant), new Date(dayAt));
  return new Date(Date.parse(instant) + days * DAY_MS).toISOString();
}
