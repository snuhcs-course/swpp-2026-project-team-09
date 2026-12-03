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
// never published. A span, a period whose open days are unknown, needs its first and last day, which it always has.
export const POLICIES = ['time-and-place', 'day-alone'] as const;
export type Policy = (typeof POLICIES)[number];

// One sitting: a session, one open day of a period, or the span of a period whose open days are unknown.
export interface GoldUnit {
  id: string;
  key: string;
  kind: 'session' | 'day' | 'span';
  // `YYYY-MM-DD`, or null for a session whose day the post does not give.
  day: string | null;
  // The span's last day; the day itself otherwise.
  lastDay: string | null;
  // Minutes after midnight in Seoul, or null with no time of day.
  startMinute: number | null;
  // `YYYY-MM-DD`, `YYYY-MM-DDTHH:MM` or `none`.
  start: string;
  end: string;
  place: string;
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

// One sitting is the post's title. Several: "title · name" for a sitting with a name of its own, "title (n일차)" for
// the open days of a period, counted within it, and "title (n회차)" by start order for the rest.
export function titlesOf(title: string, rows: Titled[]): string[] {
  if (rows.length === 1) {
    return [rows[0].name === null ? title : `${title} · ${rows[0].name}`];
  }
  const order = rows.map((row, index) => ({ row, index })).toSorted((x, y) => x.row.start.localeCompare(y.row.start));
  const titles: string[] = [];
  const rounds = new Map<number | null, number>();
  for (const { row, index } of order) {
    const named = row.name === null ? title : `${title} · ${row.name}`;
    if (row.period === null && row.name !== null) {
      titles[index] = named;
    } else {
      // The open days of a period count within it; the unnamed sessions among themselves.
      const count = (rounds.get(row.period) ?? 0) + 1;
      rounds.set(row.period, count);
      titles[index] = row.period === null ? `${title} (${count}회차)` : `${named} (${count}일차)`;
    }
  }
  return titles;
}

type Row = Omit<GoldUnit, 'title'> & Titled;

function periodRows(item: GoldItemC): Row[] {
  return item.periods.flatMap((period): Row[] => {
    const where = { id: item.id, place: period.place, online: period.online, name: period.name ?? null };
    if (period.weekdays === 'unknown') {
      const span = { day: period.from, lastDay: period.to, startMinute: null, start: period.from, end: period.to };
      return [{ ...where, ...span, key: `p${period.n}`, kind: 'span', period: null }];
    }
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

export function mayPublish(unit: GoldUnit, announcesEvent: boolean, policy: Policy): boolean {
  if (!announcesEvent || unit.place === 'none' || unit.day === null) {
    return false;
  }
  return unit.kind === 'span' || policy === 'day-alone' || unit.startMinute !== null;
}
