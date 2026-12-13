/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Feature, type FeatureReply, type Presented, type ToolContext } from './feature.js';
import { OFFER_LABEL } from './lookup/quest-way-tools.js';
import { askedReply } from './past-time.js';
import { keptRefusal, lookupBeside, withDroppedRefusal } from './refusals/refusals.js';
import { saidText, warnsOfNoText, wordlessText } from './wordless-reply.js';

// The 새내기 가이드 opens over a reply of words alone (P06 ticket 94): one that draws, shows cards or buttons,
// proposes, answers several requests or asks back keeps the screen it has. A quest's 가는 길 보기 may go with it.
function drawsMore(presented: Presented): boolean {
  return (
    presented.answer !== null ||
    presented.lookup !== null ||
    presented.refusal !== null ||
    presented.proposal !== null ||
    presented.cards.length > 0 ||
    presented.mapButtons.length > 0 ||
    (presented.answers?.length ?? 0) > 0 ||
    (presented.steps?.length ?? 0) > 0 ||
    presented.asks !== undefined ||
    (presented.offers ?? []).some(({ label }) => label !== OFFER_LABEL)
  );
}

// The reply of a run that ended, once the feature has changed what it presented: the model's text, a refusal's lines
// without any, or what a reply with no words says (wordlessText). A run that asked back about a time that has passed
// replies with the question alone, and the feature changes nothing (P05 ticket 80).
export async function replyOf(
  text: string,
  finishReason: string,
  feature: Feature,
  context: ToolContext,
): Promise<FeatureReply | null> {
  const asked = askedReply(context.presented);
  if (asked !== null) {
    return asked;
  }
  await feature.afterRun?.(context);
  const presented = { ...context.presented, cards: feature.cardsAfterRun?.(context) ?? context.presented.cards };
  presented.refusal = keptRefusal(presented);
  presented.lookup = lookupBeside(presented);
  if (presented.answer !== null || presented.lookup !== null || presented.refusal !== null) {
    delete presented.offers;
  }
  if (drawsMore(presented)) {
    delete presented.guide;
  }
  const declined = (words: string): string => withDroppedRefusal(words, context.presented.refusal, presented.refusal);
  const said = saidText(text, presented);
  if (said !== '') {
    return { ...wordsOnEmptyAnswer(presented, said), text: declined(said), noTextFinishReason: null };
  }
  const wordless = wordlessText(presented);
  if (wordless === null) {
    return null;
  }
  const noTextFinishReason = warnsOfNoText(presented, wordless) ? finishReason : null;
  return { ...presented, text: declined(wordless), noTextFinishReason };
}

// An answer with nothing to read, no plan and no line, as "누구 돼?"'s card, carries the model's words as its one line:
// a card with no plan draws only its lines, so the words were on no screen (PR 897's review).
export function wordsOnEmptyAnswer<Shown extends Pick<Presented, 'answer'>>(presented: Shown, said: string): Shown {
  const { answer } = presented;
  if (answer === null || answer.plans.length > 0 || answer.noPlan === null || answer.noPlan.lines.length > 0) {
    return presented;
  }
  return {
    ...presented,
    answer: { ...answer, noPlan: { ...answer.noPlan, lines: [[{ text: said, strong: false }]] } },
  };
}
