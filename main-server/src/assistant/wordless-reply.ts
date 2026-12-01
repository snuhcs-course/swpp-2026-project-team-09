/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply, type Lookup } from './dto/answer.dto.js';
import { type Presented } from './feature.js';
import { hasFinal, withToward } from './gathering/answer-words.js';
import { withoutWalkSentences, wordlessMealSentence } from './gathering/plan-reply.js';
import { textBeside } from './refusals/refusals.js';
import { wordlessStudySentence } from './lookup/study-plan-words.js';

// What a reply says when no step of the model wrote any text: nothing beside a Lookup, whose lines the app draws as
// the reply's words and sends back as what it said; over a meal or study answer with plans, the rules' one sentence
// made from them (P05 ticket 48, P10 ticket 04), and over an events, 파티, new 파티 or meet answer its first Plan's
// (P05 ticket 118); the fixed sentence over anything else it shows, or a Lookup with no lines, so that no reply goes
// back empty; and no reply at all when it shows nothing.

export const FIXED_SENTENCE = '아래에서 확인해 보세요.';

const hasWords = ({ lines }: Lookup): boolean => lines.some((line) => line.some(({ text }) => text.trim() !== ''));

export function wordlessText({
  cards,
  mapButtons,
  proposal,
  answer,
  lookup,
  refusal,
  select,
}: Presented): string | null {
  // A plan chosen in words (P05 ticket 51), on the answer kept or on the reply's new one: the one sentence its rule asks
  // for.
  if (select !== undefined && (answer === null || answer.plans.some(({ id }) => id === select))) {
    return `${withToward(select)} 골랐어요.`;
  }
  const others = cards.length > 0 || mapButtons.length > 0 || proposal !== null || answer !== null;
  if (!others && lookup === null) {
    return null;
  }
  if (!others && lookup !== null && refusal === null && hasWords(lookup)) {
    return '';
  }
  return (
    wordlessMealSentence(answer) ?? wordlessStudySentence(answer) ?? wordlessPlanSentence(answer) ?? FIXED_SENTENCE
  );
}

// Over an events, a 파티, a new 파티 or a meet answer with Plans, one sentence from its first Plan's own title and
// place (P05 ticket 118: every answer starts with a sentence), as the app writes it for a reply without words; null
// for any other answer, and for one with no Plan.
export function wordlessPlanSentence(answer: AnswerReply | null): string | null {
  const first = answer?.plans[0];
  const kind = answer?.input.kind;
  if (first === undefined || (kind !== 'events' && kind !== 'quests' && kind !== 'new-quest' && kind !== 'meet')) {
    return null;
  }
  if (kind === 'new-quest') {
    return `${first.place.label}에서 ${first.title} 파티를 모집할 수 있어요.`;
  }
  return `${first.title}${closedTitle(first.title) ? '을' : '를'} 추천해요.`;
}

// Whether a title's object particle is 을, as the app reads it (`recalculated-words.ts`, PR 961's review): its bracketed
// end not read ("채용박람회(온라인)를"), a Hangul or digit ending by its final sound, any other ending, such as a Latin
// letter ("AI Summit을"), as closed.
function closedTitle(title: string): boolean {
  const read = title.replace(/\s*\([^)]*\)$/u, '');
  return /[\d가-힣]$/u.test(read) ? hasFinal(read) : true;
}

// Whether a reply with no words of the model's is logged as a warning: not beside a Lookup's lines, nor over a menu's
// answer opened at its Restaurant, which have none by their rules, so that the real cases stand out.
export const warnsOfNoText = ({ answer }: Presented, text: string): boolean =>
  text !== '' && answer?.opened === undefined;

// The model's words as the reply says them: without the walk sentences beside a plan drawn, followed by a sentence for
// each step the server planned into another plan than the one the model worded (P05 ticket 74), and beside a refusal.
export const saidText = (text: string, { answer, addedWords, refusal }: Presented): string => {
  const words = withoutWalkSentences(text, (answer?.plans.length ?? 0) > 0);
  return textBeside([words.trim(), addedWords ?? ''].filter((part) => part !== '').join(' '), refusal);
};
