/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest } from '@/api/types';

// Whether a press on the ✓ of a Quest done takes the mark away (P06 ticket 190): never once it ended by time, and the
// Leader's mark for every Holder only by the Leader.
export function undoable(quest: Quest, ended: boolean, meId: string): boolean {
  if (quest.classQuest || quest.done !== true || ended) {
    return false;
  }
  return quest.doneForAll !== true || quest.leader?.id === meId;
}
