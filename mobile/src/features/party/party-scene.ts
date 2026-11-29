/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MapScene } from '@/api/assistant-types';
import type { TimeBand } from '@/api/time-band-types';
import type { SubQuest } from '@/api/types';
import { koreaClock } from '@/korea-time';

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

// The band of the 파티's timed steps, from the first start to the last end, or null for a 파티 with none.
export function partyBandOf(steps: readonly PartyStep[], mine: readonly OwnSpan[], now: Date): TimeBand | null {
  const timed = steps.flatMap(({ startsAt, endsAt }) => {
    if (startsAt === null) {
      return [];
    }
    const start = Date.parse(startsAt);
    return [{ start, end: endsAt === null ? start + STEP_MINUTES * MINUTE : Date.parse(endsAt) }];
  });
  if (timed.length === 0) {
    return null;
  }
  const start = Math.min(...timed.map((one) => one.start));
  const end = Math.max(...timed.map((one) => one.end));
  const from = start - MARGIN_MINUTES * MINUTE;
  const until = end + MARGIN_MINUTES * MINUTE;
  const busy = mine.flatMap((span) => {
    const cutFrom = Math.max(Date.parse(span.startAt), from);
    const cutUntil = Math.min(Date.parse(span.endAt), until);
    return cutUntil > cutFrom ? [{ startAt: iso(cutFrom), endAt: iso(cutUntil) }] : [];
  });
  const untimed = steps.length - timed.length;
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

// The step the low panel names after "다음": the first whose time is not over by `now`, a step with no time counting
// as not over; the last step once all are over (`over`). Null for a 파티 with no step.
export function nextStepOf(
  steps: readonly PartyStep[],
  now: Date,
): { step: PartyStep; number: number; over: boolean } | null {
  const at = now.getTime();
  const index = steps.findIndex(({ startsAt, endsAt }) => {
    if (startsAt === null) {
      return true;
    }
    const end = endsAt === null ? Date.parse(startsAt) + STEP_MINUTES * MINUTE : Date.parse(endsAt);
    return end > at;
  });
  const shown = index === -1 ? steps.length - 1 : index;
  const step = steps[shown];
  return step === undefined ? null : { step, number: shown + 1, over: index === -1 };
}

// The low panel's one line (the scene's heights, 2026-11-30): the step whose mark was pressed, numbered from 1, or else
// the next one after "다음": "다음 · 1 자료 조사 15:00 · 제2공학관"; once every step is over, the last with no "다음".
// Null for a 파티 with no step.
export function lowLineOf(steps: readonly PartyStep[], now: Date, pressed: number | null = null): string | null {
  const next = nextStepOf(steps, now);
  const chosen = pressed === null ? undefined : steps[pressed - 1];
  const shown = chosen === undefined ? next : { step: chosen, number: pressed ?? 0 };
  if (shown === null) {
    return null;
  }
  const { step, number } = shown;
  const time = step.startsAt === null ? '시간 미정' : koreaClock(step.startsAt);
  const line = `${number} ${step.title} ${time} · ${step.place?.label ?? '장소 미정'}`;
  return number === next?.number && !next.over ? `다음 · ${line}` : line;
}

// The number of the step a mark of the scene stands for (`answer:next:<number>:<place>`), or null for another mark.
export function stepOfMark(id: string): number | null {
  const number = /^answer:next:(\d+):/u.exec(id)?.[1];
  return number === undefined ? null : Number(number);
}
