/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type DayItem } from './free-time.js';

// What an item of the User's day is called in every reply, label and tool result that names what bounds or follows a
// plan (P05 ticket 95): a Class is 수업, and a Quest, a 파티 or one taken alone, 일정. A Quest is never a 수업.
export type ItemKind = '수업' | '일정';

export const itemKind = ({ isClass }: Pick<DayItem, 'isClass'>): ItemKind => (isClass ? '수업' : '일정');

// "15:30 302동 수업", "13:00 140동 일정", "13:00 수업" without a Place.
export function itemAtWords(clock: string, item: Pick<DayItem, 'isClass'>, placeLabel: string | null): string {
  return [clock, placeLabel, itemKind(item)].filter((word) => word !== null).join(' ');
}
