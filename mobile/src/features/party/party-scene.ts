/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MapScene } from '@/api/assistant-types';
import type { TimeBand } from '@/api/time-band-types';
import type { SubQuest } from '@/api/types';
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

// The one day the band shows (PR 840's review: an event 파티's attending step runs over the event's weeks): the
// gathering's day, else that of the first step not over by `now`, else the first timed step's. Null with no timed step.
export function bandDayOf(steps: readonly PartyStep[], gatheringAt: string | null, now: Date): string | null {
  if (gatheringAt !== null) {
    return koreaDateKey(new Date(gatheringAt));
  }
  const timed = steps.flatMap(({ startsAt, endsAt }) => (startsAt === null ? [] : [{ startsAt, endsAt }]));
  const ahead = timed.find(({ startsAt, endsAt }) => endOf(startsAt, endsAt) > now.getTime()) ?? timed[0];
  return ahead === undefined ? null : koreaDateKey(new Date(ahead.startsAt));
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

// The band of the 파티's steps that start on `day`, from the first start to the last end, or null for none.
export function partyBandOf(
  steps: readonly PartyStep[],
  mine: readonly OwnSpan[],
  now: Date,
  day: string | null,
): TimeBand | null {
  const timed = steps.flatMap(({ startsAt, endsAt }) => {
    if (startsAt === null || day === null || koreaDateKey(new Date(startsAt)) !== day) {
      return [];
    }
    return [{ start: Date.parse(startsAt), end: endOf(startsAt, endsAt) }];
  });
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
