/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest, SubQuest } from '@/api/types';
import { shownSubQuest } from './adapter';

// The Sub Quest a Quest shows, and, once every one ended, its last one not cancelled while its Party is on: the main
// server keeps such a Quest listed until the Party ends (P06 ticket 95), and its mark, time and place stay with it.
export function shownWhileOn(quest: Quest, partyOn: boolean): SubQuest | null {
  const shown = shownSubQuest(quest);
  if (shown !== null || !partyOn) {
    return shown;
  }
  return quest.subQuests.findLast(({ cancelled }) => !cancelled) ?? null;
}
