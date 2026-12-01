/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MapScene } from '@/api/assistant-types';
import type { TimeBand } from '@/api/time-band-types';
import type { Quest, SubQuest } from '@/api/types';
import { fixedOnDay } from '@/features/assistant/booking-day';
import { koreaClock, koreaDateKey } from '@/korea-time';

// The party scene (the 파티 decisions of 2026-11-29): one 파티 drawn in the answer frame. Its steps are numbered on the
// map as its list numbers them, with no person and no way; the time band spans its timed steps over the User's own
// day, whose stretches carry no words. Only what a step has is drawn: one with no place is not on the map, one with no
// time not on the band.

export type PartyStep = Pick<SubQuest, 'id' | 'title' | 'startsAt' | 'endsAt' | 'place'>;

// A span of the User's own day, a Class or another Quest.
export interface OwnSpan {
  startAt: string;
  endAt: string;
}

const MINUTE = 60_000;

const clock = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// No booking of the User's own is left out of their day by its span.
const NO_SPAN = { start: -1, end: -1 };

// The User's own day on the 파티's day, its Classes and Quests, as spans with no words; the 파티 itself, `questId`, left
// out, which the User may hold: its span over itself is no overlap. Another Quest at the same time still is.
export function ownDayOf(date: string | null, quests: readonly Quest[] | undefined, questId: string | null): OwnSpan[] {
  if (date === null || quests === undefined) {
    return [];
  }
  return fixedOnDay(quests, date, NO_SPAN, questId).map(({ start, end }) => ({
    startAt: `${date}T${clock(start)}:00+09:00`,
    endAt: `${date}T${clock(Math.min(end, 24 * 60 - 1))}:00+09:00`,
  }));
}
// A step with no end stands for an hour on the band; the band reaches half an hour past each side of the 파티.
const STEP_MINUTES = 60;
const MARGIN_MINUTES = 30;

const iso = (time: number): string => {
  const korea = new Date(time + 9 * 60 * MINUTE).toISOString().slice(0, 19);
  return `${korea}+09:00`;
};

const tagOf = ({ title, startsAt }: PartyStep): string =>
  startsAt === null ? title : `${koreaClock(startsAt)} ${title}`;

export function partySceneOf(steps: readonly PartyStep[]): MapScene {
  const places = steps.flatMap((step, index) => {
    const { place } = step;
    if (place === null || place.latitude === null || place.longitude === null) {
      return [];
    }
    const point = {
      placeId: place.placeId ?? '',
      label: place.label,
      latitude: place.latitude,
      longitude: place.longitude,
    };
    return [{ place: point, role: 'next' as const, tag: tagOf(step), order: index + 1 }];
  });
  return { people: [], places, routes: [], flags: [] };
}

const endOf = (startsAt: string, endsAt: string | null): number =>
  endsAt === null ? Date.parse(startsAt) + STEP_MINUTES * MINUTE : Date.parse(endsAt);

const DAY_MS = 24 * 60 * MINUTE;
const dayStartOf = (day: string): number => Date.parse(`${day}T00:00:00+09:00`);

// The one day the band shows (PR 840's and 855's reviews: an event 파티's attending step runs over the event's weeks):
// the gathering's day; else that of the first step that starts today or later, one not over first; else today, while a
// step is under way;
// else the first timed step's. Null with no timed step.
export function bandDayOf(steps: readonly PartyStep[], gatheringAt: string | null, now: Date): string | null {
  if (gatheringAt !== null) {
    return koreaDateKey(new Date(gatheringAt));
  }
  const today = koreaDateKey(now);
  const at = now.getTime();
  const timed = steps
    .flatMap(({ startsAt, endsAt }) => (startsAt === null ? [] : [{ startsAt, endsAt }]))
    .toSorted((one, other) => Date.parse(one.startsAt) - Date.parse(other.startsAt));
  const days = timed.map(({ startsAt }) => koreaDateKey(new Date(startsAt))).toSorted();
  const fromToday = timed.filter(({ startsAt }) => koreaDateKey(new Date(startsAt)) >= today);
  const ahead = fromToday.find(({ startsAt, endsAt }) => endOf(startsAt, endsAt) > at) ?? fromToday[0];
  if (ahead !== undefined) {
    return koreaDateKey(new Date(ahead.startsAt));
  }
  const underWay = timed.some(({ startsAt, endsAt }) => Date.parse(startsAt) <= at && endOf(startsAt, endsAt) > at);
  return underWay ? today : (days[0] ?? null);
}

// The steps the band of `day` spans: those that start on it, each cut at the day's end; with none, those under way
// over it, cut to the day.
function stepsOnDay(steps: readonly PartyStep[], day: string): { start: number; end: number }[] {
  const from = dayStartOf(day);
  const until = from + DAY_MS;
  const spans = steps.flatMap(({ startsAt, endsAt }) =>
    startsAt === null ? [] : [{ start: Date.parse(startsAt), end: endOf(startsAt, endsAt) }],
  );
  const starting = spans.filter(({ start }) => start >= from && start < until);
  const kept = starting.length > 0 ? starting : spans.filter(({ start, end }) => start < until && end > from);
  return kept.map(({ start, end }) => ({ start: Math.max(start, from), end: Math.min(end, until) }));
}

// The scene of a 파티, or none when no step has a place: the everyday map then stays, as nothing is to be fitted.
export function placedSceneOf(steps: readonly PartyStep[]): MapScene | null {
  const scene = partySceneOf(steps);
  return scene.places.length === 0 ? null : scene;
}

// The User's stretches cut to the band, by start, those that overlap or touch made one: two items that begin before the
// range are both cut to its start, and the band draws no two stretches of one start (the user's phone, 2026-11-30).
function joined(cut: readonly { start: number; end: number }[]): { start: number; end: number }[] {
  const merged: { start: number; end: number }[] = [];
  for (const one of cut.toSorted((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last === undefined || one.start > last.end) {
      merged.push({ ...one });
    } else if (one.end > last.end) {
      last.end = one.end;
    }
  }
  return merged;
}

// The band of the 파티's steps on `day` (`stepsOnDay`), from the first start to the last end, or null for none.
export function partyBandOf(
  steps: readonly PartyStep[],
  mine: readonly OwnSpan[],
  now: Date,
  day: string | null,
): TimeBand | null {
  const timed = day === null ? [] : stepsOnDay(steps, day);
  if (timed.length === 0) {
    return null;
  }
  const start = Math.min(...timed.map((one) => one.start));
  const end = Math.max(...timed.map((one) => one.end));
  const from = start - MARGIN_MINUTES * MINUTE;
  const until = end + MARGIN_MINUTES * MINUTE;
  const cut = mine.flatMap((span) => {
    const cutFrom = Math.max(Date.parse(span.startAt), from);
    const cutUntil = Math.min(Date.parse(span.endAt), until);
    return cutUntil > cutFrom ? [{ start: cutFrom, end: cutUntil }] : [];
  });
  const busy = joined(cut).map((one) => ({ startAt: iso(one.start), endAt: iso(one.end) }));
  const untimed = steps.filter(({ startsAt }) => startsAt === null).length;
  const span = `${koreaClock(iso(start))}–${koreaClock(iso(end))}`;
  return {
    range: { startAt: iso(from), endAt: iso(until) },
    now: iso(now.getTime()),
    lanes: [{ userId: 'me', name: '나', busy }],
    startAt: iso(start),
    endAt: iso(end),
    text: untimed === 0 ? span : `${span} · 시간 미정 ${untimed}개`,
  };
}

// The number of the step a mark of the scene stands for (`answer:next:<number>:<place>`), or null for another mark.
export function stepOfMark(id: string): number | null {
  const number = /^answer:next:(\d+):/u.exec(id)?.[1];
  return number === undefined ? null : Number(number);
}
