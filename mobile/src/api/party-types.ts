/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SubQuestContent } from './room-types';
import type { Board, JoinPolicy } from './types';
import type { NextSubQuest, QuestSummary } from './waiting-types';

// What the 파티 tab sends and reads besides the Quests and the lists of what waits.

// GET /quests/recruiting: an Open or Approval Quest that the User does not hold, with a Sub Quest ahead.
export interface RecruitingQuest extends QuestSummary {
  nextSubQuest: NextSubQuest;
  // Every Sub Quest ahead, `nextSubQuest` first (P05 ticket 98); absent from a main server before it.
  steps?: NextSubQuest[];
}

// POST /quests/own. `board` exactly when the Join Policy is not `closed`. Its steps as `subQuests`, one or more in their
// order (P06 ticket 82), or as one `subQuest`.
export interface QuestMaking {
  title: string;
  description: string;
  capacity: number;
  joinPolicy: JoinPolicy;
  board?: Board;
  subQuest?: Partial<SubQuestContent> & { title: string };
  subQuests?: (Partial<SubQuestContent> & { title: string })[];
  // A Quest taken alone, Closed with no board and for one: a to-do of the User's own (P05 ticket 87).
  takenAlone?: boolean;
}

// PATCH /quests/:questId: what changes, the rest left out.
export type QuestChange = Partial<Pick<QuestMaking, 'title' | 'description' | 'capacity' | 'joinPolicy' | 'board'>>;
