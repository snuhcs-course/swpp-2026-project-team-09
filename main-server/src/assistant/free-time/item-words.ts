/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type DayItem } from './free-time.js';

// What an item of the User's day is called in every reply, label and tool result that names what bounds or follows a
// plan (P05 ticket 95): a Class is 수업, a Quest with others 파티 (P01 ticket 52), and one taken alone 일정. A Quest is
// never a 수업, and no item is named by its title here.
export type ItemKind = '수업' | '파티' | '일정';

export function itemKind({ isClass, withOthers }: Pick<DayItem, 'isClass' | 'withOthers'>): ItemKind {
  if (isClass) {
    return '수업';
  }
  return withOthers === true ? '파티' : '일정';
}

// "15:30 302동 수업", "13:00 140동 일정", "13:00 수업" without a Place.
export function itemAtWords(
  clock: string,
  item: Pick<DayItem, 'isClass' | 'withOthers'>,
  placeLabel: string | null,
): string {
  return [clock, placeLabel, itemKind(item)].filter((word) => word !== null).join(' ');
}

// "13:00 수업", "13:00 파티", "13:00 일정": an item's time and kind, as the map's mark of the next item and the time card's
// note say it (the user, 2026-11-30: "13:00에 뭐가 있는지가 없어"), never its title.
export function itemClock(clock: string, item: Pick<DayItem, 'isClass' | 'withOthers'>): string {
  return `${clock} ${itemKind(item)}`;
}
