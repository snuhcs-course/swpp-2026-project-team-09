/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type TimeBand } from '../dto/answer.dto.js';
import { koreaTime } from '../korea-time.js';
import { type DayItem, onDay } from './free-time.js';
import { type ItemKind, itemKind } from './item-words.js';

// A time the User set by hand on the time card may run into their own items (the user, 2026-11-30: "허용하되 고지하는
// 식으로"): the window cuts the asker's own Classes and Quests where it covers them, and each Plan's band says what its
// own times cost. A Friend's items are never cut. A window in the User's words is a range to look in and cuts nothing
// (`askerDayOf`, PR 871's review).

const MINUTE_MS = 60_000;

export interface FixedWindow {
  from: string | null;
  until: string | null;
}

// An item a window cut, its own times kept for the words that name it (PR 871's review: "13:10 수업까지" for a Class at
// 13:00).
export type CutItem = DayItem & { cut?: { start: Date; end: Date } };

// When an item starts as the User knows it, cut or not.
export const ownStart = (item: CutItem): Date => item.cut?.start ?? item.start;

// What a Plan's own times take of one item: `late`, its start; `early`, its end; `inside`, a stretch within it; `whole`,
// all of it.
export interface HandOverlap {
  itemId: string;
  isClass: boolean;
  withOthers?: boolean;
  // 수업, 파티 or 일정, never a title (the user, 2026-11-30: "파티명 전체보다는 그냥 파티 등으로").
  word: string;
  minutes: number;
  side: 'late' | 'early' | 'inside' | 'whole';
  // When the item starts as the User knows it, uncut, for the note that names it (PR 939's review).
  start: Date;
}

// A Plan band's overlap: the card's one line, with the larger overlap's minutes, side, item and kind.
export interface BandOverlap {
  text: string;
  minutes: number;
  side: HandOverlap['side'];
  itemId: string;
  kind: ItemKind;
}

// What a Plan's own times do on each side of its band (P01 ticket 57): it starts inside an item the User leaves then
// (`leaving`, with the walk from it), or its end runs into the next item (`late`, by that many minutes).
export interface BandSides {
  leaving?: { walkMinutes: number | null };
  // `startAt`, when the item reached late starts, by which the app finds it on the lane.
  late?: { minutes: number; startAt: string };
}

// What a band says of its span as the time kept free (P01 ticket 57, `kept-span.ts`), each absent where it says
// nothing; an app before them reads none.
export interface KeptSpanBand {
  // What that time does on each side, for the notes under the bar.
  sides?: BandSides;
  // When the asker reaches the place, where it is later than the leave (`startAt`), and their own walk; the rest of
  // that gap is a wait, for a Friend or an opening.
  arriveAt?: string;
  walkMinutes?: number;
  // How far the card may widen `range` while a handle is held past its edge (P01 ticket 58): a meal's runs past its
  // serving to the day's limit, as a Restaurant may serve between meals. Absent where it is the range itself.
  reach?: { startAt: string; endAt: string };
}

// One item against the window: what is left of it, cut where the window covers it. One covered whole is taken out, so
// that the item after it is the next (PR 871's review); `cutIds` and `whole` still say it was missed.
function cutOne(item: DayItem, from: Date | null, until: Date | null): CutItem[] {
  const covers = (from === null || item.end > from) && (until === null || item.start < until);
  if (!covers) {
    return [item];
  }
  const cut = { cut: { start: item.start, end: item.end } };
  const headLeft = from !== null && item.start < from;
  const tailLeft = until !== null && item.end > until;
  if (headLeft && tailLeft) {
    return [
      { ...item, end: from, ...cut },
      { ...item, start: until, ...cut },
    ];
  }
  if (headLeft) {
    return [{ ...item, end: from, ...cut }];
  }
  if (tailLeft) {
    return [{ ...item, start: until, ...cut }];
  }
  return [];
}

// The asker's items with the window cut out of them, and the ids of those it cut. With only a start fixed, an item under
// way at it ends there; with only an end fixed, an item under way at it starts there.
export function cutByWindow(
  items: readonly DayItem[],
  window: FixedWindow | null | undefined,
  date: string,
): { items: readonly CutItem[]; cutIds?: readonly string[] } {
  if (window === null || window === undefined || (window.from === null && window.until === null)) {
    return { items };
  }
  const from = window.from === null ? null : onDay(date, window.from);
  const until = window.until === null ? null : onDay(date, window.until);
  const kept = items.flatMap((item): CutItem[] => {
    if (
      (from !== null && until === null && item.start >= from) ||
      (until !== null && from === null && item.end <= until)
    ) {
      return [item];
    }
    return cutOne(item, from, until);
  });
  const cutIds = items
    .filter(({ id }) => !kept.some((one) => one.id === id && one.cut === undefined))
    .map(({ id }) => id);
  return cutIds.length === 0
    ? { items }
    : { items: kept.toSorted((a, b) => a.start.getTime() - b.start.getTime()), cutIds };
}

const minutesOf = (from: Date, until: Date): number => Math.round((until.getTime() - from.getTime()) / MINUTE_MS);

// What one Plan's own times cost of the items the window cut: from when the asker leaves the item before (`leaveAt`) to
// when they reach the next (`arriveAt`), against each item whole. The larger first; none when the Plan keeps clear.
export function planOverlaps(
  whole: readonly DayItem[] | undefined,
  cutIds: readonly string[] | undefined,
  { leaveAt, arriveAt }: { leaveAt: Date; arriveAt: Date },
): HandOverlap[] {
  const ids = new Set(cutIds ?? []);
  return (whole ?? [])
    .filter(({ id }) => ids.has(id))
    .flatMap((item): HandOverlap[] => {
      const base = {
        itemId: item.id,
        isClass: item.isClass,
        withOthers: item.withOthers,
        word: itemKind(item),
        start: item.start,
      };
      if (item.start >= leaveAt && item.end <= arriveAt) {
        return [{ ...base, minutes: minutesOf(item.start, item.end), side: 'whole' }];
      }
      if (item.start >= leaveAt && item.start < arriveAt) {
        return [{ ...base, minutes: minutesOf(item.start, arriveAt), side: 'late' }];
      }
      if (item.end > leaveAt && item.end <= arriveAt) {
        return [{ ...base, minutes: minutesOf(leaveAt, item.end), side: 'early' }];
      }
      if (item.start < leaveAt && item.end > arriveAt) {
        return [{ ...base, minutes: minutesOf(leaveAt, arriveAt), side: 'inside' }];
      }
      return [];
    })
    .filter(({ minutes }) => minutes > 0)
    .toSorted((a, b) => b.minutes - a.minutes);
}

// Whether a word ends in a final consonant, for its particle.
function hasFinal(word: string): boolean {
  const last = word.codePointAt(word.length - 1) ?? 0;
  return last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0;
}

// One overlap in words: "수업에 10분 늦어요", "수업에서 10분 일찍 나와요", "수업 시간과 40분 겹쳐요", "수업을 빠져요".
function wordsOf(word: string, { minutes, side }: Pick<HandOverlap, 'minutes' | 'side'>): string {
  if (side === 'late') {
    return `${word}에 ${String(minutes)}분 늦어요`;
  }
  if (side === 'early') {
    return `${word}에서 ${String(minutes)}분 일찍 나와요`;
  }
  return side === 'inside'
    ? `${word} 시간과 ${String(minutes)}분 겹쳐요`
    : `${word}${hasFinal(word) ? '을' : '를'} 빠져요`;
}

// Each side's overlap, for the notes under the bar: an item under way when the User leaves (`early`, or `inside` one
// that holds the whole span), and the next item reached late.
function sidesOf(overlaps: readonly HandOverlap[], walkMinutes: number | null): Pick<TimeBand, 'sides'> {
  const leaving = overlaps.some(({ side }) => side === 'early' || side === 'inside');
  const late = overlaps.find(({ side }) => side === 'late');
  const sides = {
    ...(leaving ? { leaving: { walkMinutes } } : {}),
    ...(late === undefined ? {} : { late: { minutes: late.minutes, startAt: koreaTime(late.start) } }),
  };
  return Object.keys(sides).length === 0 ? {} : { sides };
}

// The one line under a Plan's bar, the larger overlap first, and each side's; nothing for none. `walkMinutes`, the
// asker's walk to the place.
export function overlapBand(
  overlaps: readonly HandOverlap[],
  walkMinutes: number | null = null,
): Pick<TimeBand, 'overlap' | 'sides'> {
  const [first] = overlaps;
  if (first === undefined) {
    return {};
  }
  return {
    ...sidesOf(overlaps, walkMinutes),
    overlap: {
      text: overlaps.map((one) => wordsOf(one.word, one)).join(' · '),
      minutes: first.minutes,
      side: first.side,
      itemId: first.itemId,
      kind: itemKind(first),
    },
  };
}

// What the model reads of a Plan whose times run into the User's own item: the larger one, by its kind; nothing for
// none.
export function overlapOf({ band }: { band: Pick<TimeBand, 'overlap'> }): { overlap?: string } {
  const { overlap } = band;
  return overlap === undefined ? {} : { overlap: wordsOf(overlap.kind, overlap) };
}

// The one line of every planner's rules for it: the sentence says what the card says, once (P01 ticket 50).
export const OVERLAP_RULE =
  '- A plan with overlap answers a time the User set on the card: say its overlap once, as it is written, in your sentence or as the one after it, such as "수업에 10분 늦어요.".';

// A person's day with these items left out, the window's cut of them too: the Quest a plan sets aside goes when the new
// one is made, so it is neither said nor drawn in the way (PR 871's review).
export function leftOutOf(
  person: { items: readonly DayItem[]; whole?: readonly DayItem[]; cutIds?: readonly string[] },
  ids: ReadonlySet<string>,
): void {
  person.items = person.items.filter(({ id }) => !ids.has(id));
  if (person.whole !== undefined) {
    person.whole = person.whole.filter(({ id }) => !ids.has(id));
  }
  if (person.cutIds !== undefined) {
    person.cutIds = person.cutIds.filter((id) => !ids.has(id));
  }
}

// What a dated plan's own times cost of the asker's items a window set by hand cut on `date` (studying together).
export function datedOverlap(
  asker:
    | {
        wholeByDate?: Readonly<Record<string, readonly DayItem[]>>;
        cutIdsByDate?: Readonly<Record<string, readonly string[]>>;
      }
    | undefined,
  date: string,
  span: { leaveAt: Date; arriveAt: Date },
): Pick<TimeBand, 'overlap' | 'sides'> {
  return overlapBand(planOverlaps(asker?.wholeByDate?.[date], asker?.cutIdsByDate?.[date], span));
}
