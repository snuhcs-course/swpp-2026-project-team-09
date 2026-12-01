/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { BandRules, MealInput, TimeBand } from '@/api/assistant-types';
import { koreaClock } from '@/korea-time';
import { stayStartMsOf, walkMsOf } from './band-walk';

export { stayGapMsOf, stayStartMsOf, walkMsOf } from './band-walk';

// The time band's arithmetic. Its times are Korea time with the offset, and the window's are "HH:MM".

export const BAND_STEP_MINUTES = 5;
export const BAND_LEAST_MINUTES = 15;
export type BandBound = 'from' | 'until';
export interface Stretch {
  startAt: string;
  endAt: string;
}
interface Band {
  range: Stretch;
  startAt: string;
  endAt: string;
  arriveAt?: string;
  walkMinutes?: number;
  rules?: BandRules;
}

const MINUTE_MS = 60_000;
export const STEP_MS = BAND_STEP_MINUTES * MINUTE_MS;

const KOREA_OFFSET_MS = 9 * 60 * MINUTE_MS;
const DAY_MS = 24 * 60 * MINUTE_MS;

// Korea's calendar day of a time: "2026-11-28".
function koreaDayOf(ms: number): string {
  return new Date(ms + KOREA_OFFSET_MS).toISOString().slice(0, 10);
}

function dayStartMs(date: string): number {
  return Date.parse(`${date}T00:00:00+09:00`);
}

// The start of the band's day: the Korea day its range starts on.
function bandDayStartMs(band: { startAt: string; range?: Stretch }): number {
  return dayStartMs(koreaDayOf(msOf((band.range ?? band).startAt)));
}

// A time as a window's clock counted from the start of a day: an hour past 23 the next day's, "24:30" for 00:30 of the
// next day (P01 ticket 49), as the main server reads a window's clocks (P05 ticket 91).
function clockFrom(dayStart: number, ms: number): string {
  const minutes = Math.round((ms - dayStart) / MINUTE_MS);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

// A time as a window's clock on `date`, the input's: what a time let go on the band is sent as.
export function windowClockOn(date: string, time: string): string {
  return clockFrom(dayStartMs(date), msOf(time));
}

// A time as a window's clock on the band's day, as its handles let it go.
export function bandClockOf(time: string, band: { startAt: string; range?: Stretch }): string {
  return clockFrom(bandDayStartMs(band), msOf(time));
}

// A meal's band: 5-minute steps, at least 15 minutes, anywhere in its range.
export const MEAL_RULES: BandRules = {
  stepMinutes: BAND_STEP_MINUTES,
  leastMinutes: BAND_LEAST_MINUTES,
  mostMinutes: null,
  earliest: null,
};

function rulesOf(band: Band): BandRules {
  return band.rules ?? MEAL_RULES;
}

// The band's step in milliseconds.
export function stepMsOf(band: Band): number {
  return rulesOf(band).stepMinutes * MINUTE_MS;
}

// The earliest a band may start: its range's start, or its rules' earliest when that is later.
export function earliestMsOf(band: Band): number {
  const { earliest } = rulesOf(band);
  const start = msOf(band.range.startAt);
  return earliest === null ? start : Math.max(start, msOf(earliest));
}

export function msOf(time: string): number {
  return new Date(time).getTime();
}

export function clockAt(ms: number): string {
  return koreaClock(new Date(ms).toISOString());
}

// Korea is a whole number of steps ahead of UTC, so a step of the epoch is a step of Korea's clock.
function stepDown(ms: number, step: number): number {
  return Math.floor(ms / step) * step;
}

function stepUp(ms: number, step: number): number {
  return Math.ceil(ms / step) * step;
}

// Where a handle may stand: inside the range from its earliest start, at least the shortest length from the other
// handle after the walk to the place, and at most the longest.
function kept(ms: number, bound: BandBound, band: Band): number {
  const { leastMinutes, mostMinutes } = rulesOf(band);
  const step = stepMsOf(band);
  const least = leastMinutes * MINUTE_MS;
  const most = mostMinutes === null ? Number.POSITIVE_INFINITY : mostMinutes * MINUTE_MS;
  const [lowest, highest] =
    bound === 'from'
      ? [
          Math.max(stepUp(earliestMsOf(band), step), stepUp(msOf(band.endAt) - most, step)),
          stepDown(msOf(band.endAt) - least - walkMsOf(band), step),
        ]
      : [
          stepUp(stayStartMsOf(band, band) + least, step),
          Math.min(stepDown(msOf(band.range.endAt), step), stepDown(msOf(band.startAt) + most, step)),
        ];
  return Math.min(Math.max(ms, lowest), highest);
}

// The handle moved from `own` toward `wanted`, where it may stand, as a clock on the band's day, past 23 after
// midnight. For a band off the steps the nearest step it may take can lie behind its own time: it then stays. A handle
// pressed where it is stays too.
function moved(own: number, wanted: number, bound: BandBound, band: Band): string {
  const time = kept(wanted, bound, band);
  return clockFrom(bandDayStartMs(band), (wanted - own) * (time - own) <= 0 ? own : time);
}

function ownOf(bound: BandBound, band: Band): number {
  return msOf(bound === 'from' ? band.startAt : band.endAt);
}

export function shareOf(time: string, range: Stretch): number {
  const start = msOf(range.startAt);
  const share = (msOf(time) - start) / (msOf(range.endAt) - start);
  return Math.min(Math.max(share, 0), 1);
}

// A handle's width on the track, in points.
export const HANDLE_WIDTH = 16;

// Whether a band, as wide as it is drawn on a track `trackWidth` wide, is narrower than its two handles, which drawn
// on its ends would cover it: they are drawn outside it then (P01 ticket 17). Before the track is measured, on them.
export function handlesOutside(shown: Stretch, range: Stretch, trackWidth: number): boolean {
  const width = (shareOf(shown.endAt, range) - shareOf(shown.startAt, range)) * trackWidth;
  return trackWidth > 0 && width < 2 * HANDLE_WIDTH;
}

export function droppedAt(bound: BandBound, share: number, band: Band): string {
  const start = msOf(band.range.startAt);
  const time = start + share * (msOf(band.range.endAt) - start);
  const step = stepMsOf(band);
  return moved(ownOf(bound, band), Math.floor(time / step + 0.5) * step, bound, band);
}

export function stepped(bound: BandBound, direction: 1 | -1, band: Band): string {
  const time = ownOf(bound, band);
  const step = stepMsOf(band);
  return moved(time, direction === 1 ? stepDown(time, step) + step : stepUp(time, step) - step, bound, band);
}

// A time as the band writes its times, in Korea time with the offset.
export function bandTimeAt(ms: number): string {
  return `${new Date(ms + KOREA_OFFSET_MS).toISOString().slice(0, 19)}+09:00`;
}

// A clock time of the window on the band's day, with Korea's offset. A range that runs past midnight (a study place
// open to 01:00) puts a clock before its start and no later than its end on the next day (P01 ticket 48); the range is
// the band's own without one.
export function onBandDay(clock: string, band: { startAt: string; endAt?: string; range?: Stretch }): string {
  const [hours = 0, minutes = 0] = clock.split(':').map(Number);
  if (hours >= 24) {
    return bandTimeAt(bandDayStartMs(band) + (hours * 60 + minutes) * MINUTE_MS);
  }
  const { startAt, endAt = startAt } = band.range ?? band;
  const start = msOf(startAt);
  const end = msOf(endAt);
  const past = koreaDayOf(end) !== koreaDayOf(start) && clock < clockAt(start) && clock <= clockAt(end);
  return `${koreaDayOf(past ? start + DAY_MS : start)}T${clock}:00+09:00`;
}

export function clashes(
  busy: readonly Stretch[],
  fixed: MealInput['window'],
  band: { startAt: string; endAt: string; range?: Stretch },
): Stretch[] {
  if (fixed.from === null && fixed.until === null) {
    return [];
  }
  const askedStart = fixed.from === null ? band.startAt : onBandDay(fixed.from, band);
  const askedEnd = fixed.until === null ? band.endAt : onBandDay(fixed.until, band);
  return busy.flatMap(({ startAt, endAt }) => {
    const start = msOf(startAt) < msOf(askedStart) ? askedStart : startAt;
    const end = msOf(endAt) > msOf(askedEnd) ? askedEnd : endAt;
    return msOf(start) < msOf(end) ? [{ startAt: start, endAt: end }] : [];
  });
}

export function clockOf(time: string): string {
  return koreaClock(time);
}

// The busy stretches on each side of the span: the one that ends last before it and the one that starts first after it,
// each with its person's name unless it is the first lane's, the User's own; and whether now is in the range before it.
function aroundOf(band: TimeBand): {
  last: { endAt: string; label?: string; who: string } | undefined;
  next: { startAt: string; label?: string; who: string } | undefined;
  nowBefore: boolean;
} {
  const [own] = band.lanes;
  const all = band.lanes.flatMap(({ userId, name, busy }) =>
    busy.map((stretch) => ({ ...stretch, who: userId === own?.userId ? '' : `${name} ` })),
  );
  const start = msOf(band.startAt);
  const end = msOf(band.endAt);
  // An item the span runs into counts on its side too, so that its edge is still said while they overlap (the user's
  // check, 2026-11-30, picture 240): on the left one begun before the span and ending inside it, on the right any begun
  // after its start, one wholly inside it included (picture 245: "19:10 파티" inside 17:46–19:30).
  const [last] = all
    .filter(({ startAt, endAt }) => msOf(startAt) < start && msOf(endAt) < end)
    .toSorted((a, b) => msOf(b.endAt) - msOf(a.endAt));
  const [next] = all
    .filter(({ startAt }) => msOf(startAt) > start)
    .toSorted((a, b) => msOf(a.startAt) - msOf(b.startAt));
  const now = msOf(band.now);
  return { last, next, nowBefore: now >= msOf(band.range.startAt) && now <= start };
}

// What bounds the span, written between the folded bar's two end times (P04 ticket 82): the busy stretch that ends last
// before it ("13:45 수업 끝"), or now when it is in the range before the span and later than that ("13:50 지금");
// without either, the one that starts first after it ("민수 15:30 수업"). Each is named after its person unless it is
// the first lane's, the User's own. Null when nothing bounds the span.
export interface BandNote {
  side: 'left' | 'right';
  words: string;
}

export function bandNoteOf(band: TimeBand): BandNote | null {
  const leaving = leavingWords(band);
  if (leaving !== null) {
    return { side: 'left', words: leaving };
  }
  const { last, next, nowBefore } = aroundOf(band);
  if (last !== undefined && !(nowBefore && msOf(band.now) > msOf(last.endAt))) {
    return { side: 'left', words: `${last.who}${clockOf(last.endAt)} ${last.label ?? '일정'} 끝` };
  }
  if (nowBefore) {
    return { side: 'left', words: `${clockOf(band.now)} 지금` };
  }
  return next === undefined
    ? null
    : { side: 'right', words: `${next.who}${clockOf(next.startAt)} ${next.label ?? '일정'}` };
}

// What bounds the span on each side, both said under the bar (the user, 2026-11-30: "그 뒤에 무슨 일정이 있는지
// 안보여"): on the left, as `bandNoteOf` says it; on the right, the busy stretch that starts first after it, "13:00 파티",
// by its lane's label, its kind and never a title. Null for a side with nothing.
export function bandNotesOf(band: TimeBand): { left: string | null; right: string | null } {
  const { last, next, nowBefore } = aroundOf(band);
  const lastFirst = last !== undefined && !(nowBefore && msOf(band.now) > msOf(last.endAt));
  const left = lastFirst
    ? `${last.who}${clockOf(last.endAt)} ${last.label ?? '일정'} 끝`
    : nowBefore
      ? `${clockOf(band.now)} 지금`
      : null;
  const right = next === undefined ? null : `${next.who}${clockOf(next.startAt)} ${next.label ?? '일정'}`;
  return { left: leavingWords(band) ?? left, right: lateWords(band) ?? right };
}

// A span set into the User's own items says what it costs on each side, from the main server's facts (P01 ticket 57):
// "13:30 83동 수업에서 나옴 · 걷기 10분" for a start inside an item, "14:50 301동 수업에 20분 늦음" for an end past
// the next. Null without them.
function leavingWords(band: TimeBand): string | null {
  const leaving = band.sides?.leaving;
  const start = msOf(band.startAt);
  const item = band.lanes[0]?.busy.find(({ startAt, endAt }) => msOf(startAt) < start && msOf(endAt) > start);
  if (leaving === undefined || item === undefined) {
    return null;
  }
  const walk =
    leaving.walkMinutes === null || leaving.walkMinutes === 0 ? '' : ` · 걷기 ${String(leaving.walkMinutes)}분`;
  return `${clockOf(band.startAt)} ${item.label ?? '일정'}에서 나옴${walk}`;
}

function lateWords(band: TimeBand): string | null {
  const late = band.sides?.late;
  const item = band.lanes[0]?.busy.find(({ startAt }) => late !== undefined && msOf(startAt) === msOf(late.startAt));
  if (late === undefined || item === undefined) {
    return null;
  }
  return `${clockOf(item.startAt)} ${item.label ?? '일정'}에 ${String(late.minutes)}분 늦음`;
}

const FOLD_MARGIN_MS = 15 * MINUTE_MS;
// How far the folded track passes into the User's own item, at most.
const OWN_PASS_MS = 60 * MINUTE_MS;

// The folded bar's track (P04 ticket 14, board 1): the free time around the span, from 15 minutes before what bounds it
// on the left (a Friend's busy stretch that ends last before it, the far start of the User's own, or now) to 15 minutes
// after what bounds it on the right, within the range.
export function foldedRangeOf(band: TimeBand): Stretch {
  const { before, after } = edgeMsOf(band);
  const startMs = before === null ? null : Math.max(msOf(band.range.startAt), before - FOLD_MARGIN_MS);
  const endMs = after === null ? null : Math.min(msOf(band.range.endAt), after + FOLD_MARGIN_MS);
  return {
    startAt: startMs === null ? band.range.startAt : bandTimeAt(startMs),
    endAt: endMs === null ? band.range.endAt : bandTimeAt(endMs),
  };
}

// When what bounds the span on each side is, null for the range's own end. A Friend's stretch bounds it at its near
// edge; the User's own is passed, as a time set by hand may run into it (P01 ticket 50), and bounds it at its far edge.
function edgeMsOf(band: TimeBand): { before: number | null; after: number | null } {
  const [own] = band.lanes;
  const start = msOf(band.startAt);
  const end = msOf(band.endAt);
  const stretches = band.lanes.flatMap(({ userId, busy }) =>
    busy.map((stretch) => ({ start: msOf(stretch.startAt), end: msOf(stretch.endAt), mine: userId === own?.userId })),
  );
  // An own item longer than an hour is passed by an hour only, so that the span keeps its room (PR 873's review).
  const befores = stretches
    .filter((one) => one.end <= start)
    .map((one) => (one.mine ? Math.max(one.start, one.end - OWN_PASS_MS) : one.end));
  const afters = stretches
    .filter((one) => one.start >= end)
    .map((one) => (one.mine ? Math.min(one.end, one.start + OWN_PASS_MS) : one.start));
  const lastEnd = befores.length === 0 ? null : Math.max(...befores);
  const now = msOf(band.now);
  const nowBefore = now >= msOf(band.range.startAt) && now <= start;
  return {
    before: nowBefore && (lastEnd === null || now > lastEnd) ? now : lastEnd,
    after: afters.length === 0 ? null : Math.min(...afters),
  };
}

// Whether a span covers any of the User's own busy stretches, the first lane's: a whole move into one fixes its end too,
// so that the main server plans over it (P01 ticket 50).
export function runsIntoOwn(band: Pick<TimeBand, 'lanes'>, span: Stretch): boolean {
  const [own] = band.lanes;
  const start = msOf(span.startAt);
  const end = msOf(span.endAt);
  return (own?.busy ?? []).some((stretch) => msOf(stretch.startAt) < end && msOf(stretch.endAt) > start);
}
