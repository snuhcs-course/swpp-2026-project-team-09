/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type QuestChange, trackQuestChange } from '@/telemetry';
import { practiceClient } from './practice';

// A change to a Quest the User holds, between the usage data's stages (P08 ticket 21), wherever a screen asks the
// app's one client for it. A change made in Practice is on Practice's own data and is no change of the User's.
export function questChange<T>(change: QuestChange, questId: string, request: () => Promise<T>): Promise<T> {
  return practiceClient() === null ? trackQuestChange(change, questId, request) : request();
}
