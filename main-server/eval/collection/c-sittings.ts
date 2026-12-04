/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type z } from 'zod';
import { type goldCSchema } from './sets-c.ts';

// The sittings of set C's gold labels (README, Set C): a period is one event per open day, and each sitting's title is
// computed from the facts, as the app would show it.

export type GoldItemC = z.infer<typeof goldCSchema>['items'][number];

// Today's policy needs a time of day and one Place; the other also publishes a day alone. A sitting with no Place is
// never published.
export const POLICIES = ['time-and-place', 'day-alone'] as const;
export type Policy = (typeof POLICIES)[number];

// One sitting: a session, or one open day of a period.
export interface GoldUnit {
  id: string;
  key: string;
  kind: 'session' | 'day';
  // `YYYY-MM-DD`, or null for a session whose day the post does not give.
  day: string | null;
  // The same day; a system's sitting is on it when it starts on it.
  lastDay: string | null;
  // Minutes after midnight in Seoul, or null with no time of day.
  startMinute: number | null;
  // `YYYY-MM-DD`, `YYYY-MM-DDTHH:MM` or `none`.
  start: string;
  end: string;
  place: string;
  // The place as written when `place` is none.
  placeText: string | null;
  online: boolean;
  title: string;
}

// What a title is computed from: the sitting's own name, the period it is a day of, and its start.
export interface Titled {
  name: string | null;
  period: number | null;
  start: string;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;
const A_DAY = 24 * 60 * 60 * 1000;

export function minuteOf(time: string): number | null {
  const clock = /T(\d{2}):(\d{2})$/u.exec(time);
  return clock === null ? null : Number(clock[1]) * 60 + Number(clock[2]);
}

export function daysFrom(from: string, to: string): string[] {
  const days: string[] = [];
  for (let at = Date.parse(`${from}T00:00:00Z`); at <= Date.parse(`${to}T00:00:00Z`); at += A_DAY) {
    days.push(new Date(at).toISOString().slice(0, 10));
  }
  return days;
}

function isLeftOut(day: string, except: string[]): boolean {
  return except.some((left) => {
    const [from, to = from] = left.split('..');
    return day >= from && day <= to;
  });
}

// The user's rule (2026-12-03), on both sides alike: one sitting from a post is the post's title, named or not. Among
// several, a sitting with its own name is "title · name"; one without a name, and every day a period expands to, is
// "title (n회차)", numbered by date within the post. The days of a named period are "title · name (n회차)", numbered
// within that period.
export function titlesOf(title: string, rows: Titled[]): string[] {
  if (rows.length === 1) {
    return [title];
  }
  const order = rows.map((row, index) => ({ row, index })).toSorted((x, y) => x.row.start.localeCompare(y.row.start));
  const titles: string[] = [];
  const rounds = new Map<string, number>();
  for (const { row, index } of order) {
    if (row.name !== null && row.period === null) {
      titles[index] = `${title} · ${row.name}`;
    } else {
      const key = row.name === null ? '' : `${row.period ?? ''} ${row.name}`;
      const count = (rounds.get(key) ?? 0) + 1;
      rounds.set(key, count);
      titles[index] = row.name === null ? `${title} (${count}회차)` : `${title} · ${row.name} (${count}회차)`;
    }
  }
  return titles;
}

type Row = Omit<GoldUnit, 'title'> & Titled;

function periodRows(item: GoldItemC): Row[] {
  return item.periods.flatMap((period): Row[] => {
    const where = {
      id: item.id,
      place: period.place,
      placeText: period.placeText,
      online: period.online,
      name: period.name ?? null,
    };
    const { weekdays } = period;
    const [from, to] = period.hours === 'none' ? [null, null] : period.hours.split('-');
    const rows: Row[] = [];
    for (const day of daysFrom(period.from, period.to)) {
      const weekday = WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];
      if ((weekdays === 'all' || weekdays.includes(weekday)) && !isLeftOut(day, period.except)) {
        const start = from === null ? day : `${day}T${from}`;
        const end = to === null ? 'none' : `${day}T${to}`;
        const times = { day, lastDay: day, startMinute: minuteOf(start), start, end };
        rows.push({ ...where, ...times, key: `p${period.n}@${day}`, kind: 'day', period: period.n });
      }
    }
    return rows;
  });
}

export function goldUnits(item: GoldItemC): GoldUnit[] {
  const sessions = item.sessions.map((session): Row => ({
    id: item.id,
    key: `s${session.n}`,
    kind: 'session',
    day: session.start === 'none' ? null : session.start.slice(0, 10),
    lastDay: session.start === 'none' ? null : session.start.slice(0, 10),
    startMinute: minuteOf(session.start),
    start: session.start,
    end: session.end,
    place: session.place,
    placeText: session.placeText,
    online: session.online,
    name: session.name ?? null,
    period: null,
  }));
  const rows = [...sessions, ...periodRows(item)];
  const titles = titlesOf(item.title, rows);
  const units: GoldUnit[] = [];
  for (const [index, { name: _name, period: _period, ...unit }] of rows.entries()) {
    units.push({ ...unit, title: titles[index] });
  }
  return units;
}

export function mayPublish(unit: GoldUnit, isEvent: boolean, policy: Policy): boolean {
  if (!isEvent || unit.place === 'none' || unit.day === null) {
    return false;
  }
  return policy === 'day-alone' || unit.startMinute !== null;
}
