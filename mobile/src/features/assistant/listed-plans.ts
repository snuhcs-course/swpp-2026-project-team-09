/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, Plan } from '@/api/assistant-types';
import type { RecruitingQuest } from '@/api/party-types';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { koreaDayWord } from '@/korea-time';

// An answer whose Plans are a list, the events of a day or a week or the 파티 to join (the user's phone, 2026-11-30): its
// card lists them as a meal answer's and a study answer's (`mealCard`), its camera keeps every candidate, and a press
// on its pick opens no box, for the list says what the box did: a 파티's opens its scene (`openPartyScene`).
export function listsPlans({ input, plans }: Pick<AnswerReply, 'input' | 'plans'>): boolean {
  return (input.kind === 'events' || input.kind === 'quests') && plans.length > 0;
}

// The Plan's day before a time when it is not today, "모레(일) 18:00", as the pick's label writes it.
export function withDayOf(plan: Pick<Plan, 'startAt' | 'band'>, words: string): string {
  const day = koreaDayWord(plan.startAt, new Date(plan.band.now));
  return day === '' || words.startsWith(day) ? words : `${day} ${words}`;
}

// The recruiting 파티 of a 파티 answer's Plan, whose scene its chosen row and its pick open; null for any other answer,
// and for a Plan from a main server that sends no Quest.
export function partyOf({ input }: Pick<AnswerReply, 'input'>, plan: Plan | null | undefined): RecruitingQuest | null {
  return input.kind === 'quests' ? (plan?.quest ?? null) : null;
}

// Opens the scene of that 파티 (the user's phone, 2026-11-30: its label opened nothing) through `open`, as a post card
// of the chat opens it; false when there is none to open. The scene draws no faces, which the answer's Quest lacks.
export function openPartyScene(
  answer: Pick<AnswerReply, 'input'>,
  plan: Plan | null | undefined,
  open: ((quest: ShownRecruitingQuest) => void) | undefined,
): boolean {
  const quest = partyOf(answer, plan);
  if (quest === null || open === undefined) {
    return false;
  }
  open({ ...quest, faces: [] });
  return true;
}
