/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest, SubQuest } from '@/api/types';
import { shownSubQuest } from './adapter';
import { inPlanOrder } from './plan-steps';

// The Sub Quest a Quest shows, and, once every one ended, its last one by start not cancelled while its Party is on: the main
// server keeps such a Quest listed until the Party ends (P06 ticket 95), and its mark, time and place stay with it.
export function shownWhileOn(quest: Quest, partyOn: boolean): SubQuest | null {
  const shown = shownSubQuest(quest);
  if (shown !== null || !partyOn) {
    return shown;
  }
  // By start, as the plan shows them: the main server gives the attending step first, then the others as they were
  // made. A step with no time is taken only when no step has one.
  const steps = inPlanOrder(quest.subQuests.filter(({ cancelled }) => !cancelled));
  return steps.findLast(({ startsAt }) => startsAt !== null) ?? steps.at(-1) ?? null;
}
