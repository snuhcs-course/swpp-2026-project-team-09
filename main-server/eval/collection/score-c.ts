/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type z } from 'zod';
import { type goldCSchema } from './sets.ts';

// Set C's scores (README, Set C): what a system published against what the gold labels say may be published. Whether a
// gold sitting may be published is computed here, under a policy, not labelled.

export type GoldItemC = z.infer<typeof goldCSchema>['items'][number];

// Today's policy needs a time of day and one Place; the other also publishes a day alone. Both need one Place, and a
// span, a period whose days are unknown, needs its first and last day, which it always has.
export const POLICIES = ['time-and-place', 'day-alone'] as const;
export type Policy = (typeof POLICIES)[number];

// One sitting of the gold labels: a session, one day of a period whose weekdays are known, or the span of a period
// whose weekdays are not.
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
  place: string;
  online: boolean;
}

// A session as a system would publish it.
export interface SystemSession {
  id: string;
  number: number;
  startsAt: Date | null;
  placeId: string | null;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;
const A_DAY = 24 * 60 * 60 * 1000;
const KOREA_OFFSET = 9 * 60 * 60 * 1000;

function minuteOf(time: string): number | null {
  const clock = /T(\d{2}):(\d{2})$/u.exec(time) ?? /^(\d{2}):(\d{2})/u.exec(time);
  return clock === null ? null : Number(clock[1]) * 60 + Number(clock[2]);
}

function daysFrom(from: string, to: string): string[] {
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

export function goldUnits(item: GoldItemC): GoldUnit[] {
  const sessions = item.sessions.map((session): GoldUnit => ({
    id: item.id,
    key: `s${session.n}`,
    kind: 'session',
    day: session.start === 'none' ? null : session.start.slice(0, 10),
    lastDay: session.start === 'none' ? null : session.start.slice(0, 10),
    startMinute: minuteOf(session.start),
    place: session.place,
    online: session.online,
  }));
  const periods = item.periods.flatMap((period): GoldUnit[] => {
    const where = { id: item.id, place: period.place, online: period.online };
    if (period.weekdays === 'unknown') {
      return [{ ...where, key: `p${period.n}`, kind: 'span', day: period.from, lastDay: period.to, startMinute: null }];
    }
    const { weekdays } = period;
    const startMinute = period.hours === 'none' ? null : minuteOf(period.hours);
    const units: GoldUnit[] = [];
    for (const day of daysFrom(period.from, period.to)) {
      const weekday = WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];
      if ((weekdays === 'all' || weekdays.includes(weekday)) && !isLeftOut(day, period.except)) {
        units.push({ ...where, key: `p${period.n}@${day}`, kind: 'day', day, lastDay: day, startMinute });
      }
    }
    return units;
  });
  return [...sessions, ...periods];
}

export function mayPublish(unit: GoldUnit, announcesEvent: boolean, policy: Policy): boolean {
  if (!announcesEvent || unit.place === 'none' || unit.day === null) {
    return false;
  }
  return unit.kind === 'span' || policy === 'day-alone' || unit.startMinute !== null;
}

function seoulDay(at: Date): string {
  return new Date(at.getTime() + KOREA_OFFSET).toISOString().slice(0, 10);
}

function seoulMinute(at: Date): number {
  return Math.floor(((at.getTime() + KOREA_OFFSET) % A_DAY) / 60_000);
}

// A published session is right for a sitting that may be published when it is on that day (within a span), at the
// same Place, and at the same minute; or, for a sitting with no time of day, with none of its own.
export function isRightFor(session: SystemSession, unit: GoldUnit, placeIds: Map<string, string>): boolean {
  if (session.startsAt === null || unit.day === null || unit.lastDay === null) {
    return false;
  }
  const day = seoulDay(session.startsAt);
  if (day < unit.day || day > unit.lastDay || session.placeId !== placeIds.get(unit.place)) {
    return false;
  }
  const minute = seoulMinute(session.startsAt);
  return unit.startMinute === null ? minute === 0 : minute === unit.startMinute;
}

export interface Rate {
  k: number;
  n: number;
}

export interface ScoreC {
  // Of the sessions published, those right for a sitting that may be published.
  publishedRight: Rate;
  // Of the sittings that may be published, those a published session is right for.
  found: Rate;
  missed: number;
  wronglyPublished: number;
  // Posts with a published session, against the posts that announce an event.
  events: { precision: Rate; recall: Rate };
}

export function scoreC(
  items: GoldItemC[],
  published: SystemSession[],
  policy: Policy,
  placeIds: Map<string, string>,
): ScoreC {
  let right = 0;
  let publishable = 0;
  const byPost = new Map<string, SystemSession[]>();
  for (const session of published) {
    byPost.set(session.id, [...(byPost.get(session.id) ?? []), session]);
  }
  for (const item of items) {
    const units = goldUnits(item).filter((unit) => mayPublish(unit, item.announcesEvent, policy));
    publishable += units.length;
    const open = new Set(units);
    for (const session of byPost.get(item.id) ?? []) {
      const unit = [...open].find((candidate) => isRightFor(session, candidate, placeIds));
      if (unit !== undefined) {
        open.delete(unit);
        right += 1;
      }
    }
  }
  const ids = new Set(items.map(({ id }) => id));
  const mine = published.filter(({ id }) => ids.has(id));
  const withSession = new Set(mine.map(({ id }) => id));
  const announcing = items.filter(({ announcesEvent }) => announcesEvent);
  const foundEvents = announcing.filter(({ id }) => withSession.has(id)).length;
  return {
    publishedRight: { k: right, n: mine.length },
    found: { k: right, n: publishable },
    missed: publishable - right,
    wronglyPublished: mine.length - right,
    events: {
      precision: { k: foundEvents, n: withSession.size },
      recall: { k: foundEvents, n: announcing.length },
    },
  };
}

// Wilson's 95% interval of a rate.
export function wilson({ k, n }: Rate): [number, number] {
  if (n === 0) {
    return [0, 1];
  }
  const z = 1.959_963_984_540_054;
  const p = k / n;
  const centre = p + (z * z) / (2 * n);
  const spread = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  const denominator = 1 + (z * z) / n;
  return [(centre - spread) / denominator, (centre + spread) / denominator];
}
