/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type TimeBand } from '../dto/answer.dto.js';
import { type DayItem, onDay } from './free-time.js';
import { itemKind } from './item-words.js';

// A time the User set by hand may run into their own items (the user, 2026-11-30: "허용하되 고지하는 식으로"): the
// window they fixed cuts the asker's own Classes and Quests where it covers them, and the answer says what that costs.
// A Friend's items are never cut, and an answer with no window, the Assistant's own, keeps clear of every item.

const MINUTE_MS = 60_000;

// What the window takes of one item: `late`, the start of an item after the plan's start; `early`, the end of an item
// that began before it; `inside`, the window wholly within an item.
export interface HandOverlap {
  itemId: string;
  // 수업, or a Quest's own title.
  word: string;
  minutes: number;
  side: 'late' | 'early' | 'inside';
}

export interface FixedWindow {
  from: string | null;
  until: string | null;
}

const QUEST_TITLE_MOST = 10;

// A Quest by its own title, cut short; a Class as 수업.
function wordOf(item: DayItem): string {
  if (item.isClass || item.name.trim() === '') {
    return itemKind(item);
  }
  const title = item.name.trim();
  return title.length > QUEST_TITLE_MOST ? `${title.slice(0, QUEST_TITLE_MOST)}…` : title;
}

const minutesOf = (from: Date, until: Date): number => Math.round((until.getTime() - from.getTime()) / MINUTE_MS);

// One item against the window: what is left of it, and what the window took.
function cutOne(
  item: DayItem,
  from: Date | null,
  until: Date | null,
): { kept: DayItem[]; overlap: HandOverlap | null } {
  const after = from ?? item.start;
  const before = until ?? item.end;
  const start = item.start > after ? item.start : after;
  const end = item.end < before ? item.end : before;
  const covers = (from === null || item.end > from) && (until === null || item.start < until);
  if (!covers || start >= end || (from === null && until === null)) {
    return { kept: [item], overlap: null };
  }
  const base = { itemId: item.id, word: wordOf(item), minutes: minutesOf(start, end) };
  const headLeft = from !== null && item.start < from;
  const tailLeft = until !== null && item.end > until;
  if (headLeft && tailLeft) {
    const kept = [
      { ...item, end: from },
      { ...item, start: until },
    ];
    return { kept, overlap: { ...base, side: 'inside' } };
  }
  if (headLeft) {
    return { kept: [{ ...item, end: from }], overlap: { ...base, side: 'early' } };
  }
  if (tailLeft) {
    return { kept: [{ ...item, start: until }], overlap: { ...base, side: 'late' } };
  }
  return { kept: [], overlap: { ...base, side: 'late' } };
}

// The asker's items with the window the User fixed cut out of them, and what it took, the larger first. With only a
// start fixed, an item under way at it ends there; with only an end, an item under way at it starts there.
export function cutByWindow(
  items: readonly DayItem[],
  window: FixedWindow | null | undefined,
  date: string,
): { items: readonly DayItem[]; overlaps?: readonly HandOverlap[] } {
  if (window === null || window === undefined || (window.from === null && window.until === null)) {
    return { items };
  }
  const from = window.from === null ? null : onDay(date, window.from);
  const until = window.until === null ? null : onDay(date, window.until);
  const cut = items.map((item) =>
    from !== null && until === null && item.start >= from
      ? { kept: [item], overlap: null }
      : until !== null && from === null && item.end <= until
        ? { kept: [item], overlap: null }
        : cutOne(item, from, until),
  );
  const overlaps = cut
    .flatMap(({ overlap }) => (overlap === null || overlap.minutes <= 0 ? [] : [overlap]))
    .toSorted((a, b) => b.minutes - a.minutes);
  const kept = cut.flatMap(({ kept: left }) => left).toSorted((a, b) => a.start.getTime() - b.start.getTime());
  return overlaps.length === 0 ? { items } : { items: kept, overlaps };
}

// One overlap in words: "수업에 10분 늦어요", "수업에서 10분 일찍 나와요", "수업 시간과 40분 겹쳐요".
function overlapWords({ word, minutes, side }: HandOverlap): string {
  if (side === 'late') {
    return `${word}에 ${String(minutes)}분 늦어요`;
  }
  return side === 'early'
    ? `${word}에서 ${String(minutes)}분 일찍 나와요`
    : `${word} 시간과 ${String(minutes)}분 겹쳐요`;
}

// The one line under the time card's bar, the larger overlap first; nothing for none.
export function overlapBand(overlaps: readonly HandOverlap[] | undefined): Pick<TimeBand, 'overlap'> {
  const [first] = overlaps ?? [];
  if (first === undefined) {
    return {};
  }
  const text = (overlaps ?? []).map((one) => overlapWords(one)).join(' · ');
  return { overlap: { text, minutes: first.minutes, side: first.side, itemId: first.itemId } };
}

// What the model reads of a plan whose time the User set runs into their own item: the line's words; nothing for none.
export function overlapOf({ band }: { band: Pick<TimeBand, 'overlap'> }): { overlap?: string } {
  return band.overlap === undefined ? {} : { overlap: band.overlap.text };
}

// The one line of every planner's rules for it: the sentence says what the card says, once, and never calls the plan
// free (P01 ticket 50).
export const OVERLAP_RULE =
  '- When the first plan has overlap, the time the User set runs into their own item: say it once, as overlap says it, in your sentence or as the one sentence after it, such as "1시에 가면 수업에 10분 늦어요.", and never say the plan fits their day or that they are free then.';
