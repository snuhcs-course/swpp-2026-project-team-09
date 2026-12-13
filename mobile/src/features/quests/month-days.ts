/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { koreaDateKey } from '@/korea-time';

// The month calendar of a Quest's 날짜 (P06 ticket 192), on Korea's calendar. A day is counted from today, as the form
// keeps it: 0 today, less than 0 past.

const DAY_MS = 24 * 60 * 60 * 1000;

export interface Month {
  year: number;
  // 1 to 12.
  month: number;
}

export interface MonthDay {
  // Days after today.
  day: number;
  date: number;
  // 0 for Sunday.
  weekday: number;
  // "2026-12-02", Korea's.
  key: string;
}

function dayNumber(year: number, month: number, date: number): number {
  return Date.UTC(year, month - 1, date) / DAY_MS;
}

function todayNumber(today: Date): number {
  return Date.parse(koreaDateKey(today)) / DAY_MS;
}

// The month of the day `day` days after today.
export function monthOf(today: Date, day: number): Month {
  const at = new Date((todayNumber(today) + day) * DAY_MS);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1 };
}

// The month `step` months after `month`.
export function monthAfter({ year, month }: Month, step: number): Month {
  const at = new Date(Date.UTC(year, month - 1 + step, 1));
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1 };
}

export function sameMonth(one: Month, other: Month): boolean {
  return one.year === other.year && one.month === other.month;
}

// "2026년 12월"
export function monthWords({ year, month }: Month): string {
  return `${String(year)}년 ${String(month)}월`;
}

// The month's days, and how many empty cells come before the first so that it stands under its weekday.
export function monthDays({ year, month }: Month, today: Date): { lead: number; days: MonthDay[] } {
  const first = dayNumber(year, month, 1);
  const length = dayNumber(year, month + 1, 1) - first;
  const from = todayNumber(today);
  const days = Array.from({ length }, (_, index): MonthDay => {
    const at = new Date((first + index) * DAY_MS);
    return { day: first + index - from, date: index + 1, weekday: at.getUTCDay(), key: at.toISOString().slice(0, 10) };
  });
  return { lead: days[0]?.weekday ?? 0, days };
}
