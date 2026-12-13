/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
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

// People named as a card names them: three by name, then how many more, "김민준, 이서연, 박지호 외 1명".
export function namedWords(names: readonly string[]): string {
  const more = names.length > NAMED ? ` 외 ${String(names.length - NAMED)}명` : '';
  return `${names.slice(0, NAMED).join(', ')}${more}`;
}

// What the card of a 파티's or a Quest's mark says under its name, for the User's own and another's (A04 ticket 22):
// when, the next step's day, start and end or 시간 미정 (`stepWhen`); where, or nothing; and who, the others' names up to three, then how
// many more and the Holders over the Quest's capacity, but nothing for a Quest taken alone.
export function whenWhereWho(
  quest: Pick<Quest, 'holders' | 'capacity' | 'takenAlone' | 'bookedRoom'> & Partial<Pick<Quest, 'classQuest'>>,
  { start, end, label, now, meId }: Shown,
): { icon: CardIcon; text: string }[] {
  const others = quest.holders.filter(({ id }) => id !== meId).map(({ name }) => name);
  const count = `${String(quest.holders.length)}/${String(quest.capacity)}명`;
  return [
    { icon: 'clock', text: stepWhen(start, end, now) },
    ...(label === '' ? [] : [{ icon: 'pin' as const, text: placeWithRoom(label, quest.bookedRoom) }]),
    // Nobody else holds a Quest taken alone or a class, so neither has a line of who holds it.
    ...(heldAlone(quest) || quest.classQuest === true
      ? []
      : [{ icon: 'users' as const, text: others.length === 0 ? count : `${namedWords(others)} · ${count}` }]),
  ];
}
