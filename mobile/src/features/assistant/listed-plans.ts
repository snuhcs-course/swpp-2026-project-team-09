/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { koreaDayWord } from '@/korea-time';

// An answer whose Plans are a list, the events of a day or a week or the 파티 to join (the user's phone, 2026-11-30): its
// card lists them as a meal answer's and a study answer's (`mealCard`), its camera keeps every candidate, and a press
// on its pick opens no box, for the list says what the box did.
export function listsPlans({ input, plans }: Pick<AnswerReply, 'input' | 'plans'>): boolean {
  return (input.kind === 'events' || input.kind === 'quests') && plans.length > 0;
}

// The Plan's day before a time when it is not today, "모레(일) 18:00", as the pick's label writes it.
export function withDayOf(plan: Pick<Plan, 'startAt' | 'band'>, words: string): string {
  const day = koreaDayWord(plan.startAt, new Date(plan.band.now));
  return day === '' || words.startsWith(day) ? words : `${day} ${words}`;
}
