/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest } from '@/api/types';
import { heldAlone } from '@/features/quests/adapter';
import { placeWithRoom } from '@/features/quests/booked-room';
import { stepWhen } from '@/korea-time';
import type { CardIcon } from './adapter';

// How many others a card names before it counts the rest.
const NAMED = 3;

export interface Shown {
  start: string | null;
  end: string | null;
  label: string;
  now: Date;
  meId: string;
}

// What the card of a 파티's or a Quest's mark says under its name, for the User's own and another's (A04 ticket 22):
// when, the next step's day, start and end or 시간 미정 (`stepWhen`); where, or nothing; and who, the others' names up to three, then how
// many more and the Holders over the Quest's capacity, but nothing for a Quest taken alone.
export function whenWhereWho(
  quest: Pick<Quest, 'holders' | 'capacity' | 'takenAlone' | 'bookedRoom'>,
  { start, end, label, now, meId }: Shown,
): { icon: CardIcon; text: string }[] {
  const others = quest.holders.filter(({ id }) => id !== meId).map(({ name }) => name);
  const named = others.slice(0, NAMED).join(', ');
  const more = others.length > NAMED ? ` 외 ${String(others.length - NAMED)}명` : '';
  const count = `${String(quest.holders.length)}/${String(quest.capacity)}명`;
  return [
    { icon: 'clock', text: stepWhen(start, end, now) },
    ...(label === '' ? [] : [{ icon: 'pin' as const, text: placeWithRoom(label, quest.bookedRoom) }]),
    ...(heldAlone(quest)
      ? []
      : [{ icon: 'users' as const, text: others.length === 0 ? count : `${named}${more} · ${count}` }]),
  ];
}
