/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { kindShown } from '@/features/assistant/meal-kinds';
import { mealPickWords } from '@/features/assistant/meal-pick';
import { modelWordsOf } from '@/features/assistant/model-words';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { recalculatedWords } from '@/features/assistant/recalculated-words';
import { withFriendsOf } from './meal-list';

// The sentence every answer starts with, the first the low sheet shows (P05 ticket 118; P04 ticket 61 for a meal's
// list; the dock's rule, PR 477's and PR 545's reviews): the Assistant's own words while the Plans on screen are the reply's, whichever of them is chosen and
// with a kind chosen on the phone, which keeps them (P04 ticket 79: the model recommends its first and is never
// rewritten). Once the answer is recalculated, or without the model's words, the words every kind takes then
// (`recalculatedWords`, P04 ticket 97), never the chosen place's row; when only one place is left of many, that it alone
// fits ("김태현과 시간이 맞는 곳은 302동식당뿐이에요 · 11:30 · 걸음 2분").
export function answerWordsOf(said: string, shown: Pick<ShownAnswer, 'answer' | 'source' | 'plan'>): string {
  const words = modelWordsOf(said);
  const { answer, source, plan } = shown;
  if (words !== '' && source !== null && answer?.plans === source.plans) {
    return words;
  }
  if (plan === null || answer === null) {
    return words;
  }
  // A study answer's dropped places are those open only to others, not those out of time (P05 ticket 97).
  if (answer.input.kind === 'meal' && answer.plans.length === 1 && answer.dropped.length > 0) {
    const { note } = mealPickWords(plan, plan.place.label, kindShown(answer));
    const who = withFriendsOf(answer);
    return `${who === null ? '시간이 맞는 곳은' : `${who} 시간이 맞는 곳은`} ${plan.place.label}뿐이에요 · ${note}`;
  }
  return recalculatedWords(words, { answer, source, plan });
}
