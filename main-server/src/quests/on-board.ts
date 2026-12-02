/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type SubQuestContent } from './dto/quest.dto.js';
import { endOfStartsDay } from './step-end.js';

// How long the 파티 board keeps a Quest with no timed Sub Quest after it was made.
export const UNTIMED_POST_MS = 7 * 24 * 60 * 60 * 1000;

// When a step has passed for the board: at its end, or, for a start with no end, at the end of its start's day in Korea,
// as an event with no end is over (`overAt`). A step with neither is untimed: null.
function overAt({ startsAt, endsAt }: Pick<SubQuestContent, 'startsAt' | 'endsAt'>): Date | null {
  if (endsAt !== null) {
    return new Date(endsAt);
  }
  return startsAt === null ? null : endOfStartsDay(new Date(startsAt));
}

// Whether the 파티 board, and every list that shows it, lists a recruiting Quest with these Sub Quests (P06 ticket 200):
// while a timed one has not passed, an untimed one left or not; with no timed one, for UNTIMED_POST_MS after the Quest
// was made, while a step is not cancelled. A cancelled step has passed. Joining, the room and a Holder's own steps go by
// the Sub Quest's `ended` instead, in which a start with no end never passes.
export function onBoard(
  steps: readonly Pick<SubQuestContent, 'startsAt' | 'endsAt' | 'cancelled'>[],
  createdAt: Date,
  now: Date,
): boolean {
  const timed = steps.flatMap((step) => {
    const over = overAt(step);
    return over === null ? [] : [{ over, cancelled: step.cancelled }];
  });
  if (timed.length === 0) {
    return steps.some(({ cancelled }) => !cancelled) && now.getTime() < createdAt.getTime() + UNTIMED_POST_MS;
  }
  return timed.some(({ over, cancelled }) => !cancelled && now < over);
}
