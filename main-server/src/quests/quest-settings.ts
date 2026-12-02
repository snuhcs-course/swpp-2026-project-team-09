/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type JoinPolicy, type Meal, type QuestBoard } from '../generated/prisma/client.js';

// How a new Quest starts. Left out, its first Holder leads it, and it is Closed with capacity 4, no board and an empty
// description.
export interface QuestSettings {
  leaderId?: string;
  capacity?: number;
  joinPolicy?: JoinPolicy;
  board?: QuestBoard;
  description?: string;
  // A Quest taken alone: never a 파티, so it is in no list or count of parties.
  takenAlone?: boolean;
  // A seat's stay at 관정관, which is no busy time (`heldSubQuests`).
  seatStay?: boolean;
  // The meal of a Quest made from a meal's Plan (`heldMealOf`).
  meal?: Meal;
  // A Quest made from a meeting's Plan.
  meet?: boolean;
}
