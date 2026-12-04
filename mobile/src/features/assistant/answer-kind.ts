/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import type { AssistantReply, PlanInput } from '@/api/assistant-types';
import type { ReplyStep } from '@/api/reply-step-types';
import type { AnswerKind, ReplyShape } from '@/telemetry';

// What kind of answer a reply gave, for the usage data (P08 ticket 18), from its shape alone: never its words. A reply
// of several requests takes its first request's kind; one with none of the seven, a refusal among them, is `text`.

const BY_INPUT: Readonly<Record<PlanInput['kind'], AnswerKind>> = {
  meal: 'plan',
  meet: 'plan',
  events: 'event',
  quests: 'party',
  'new-quest': 'party',
  study: 'study',
};

function stepKind(step: ReplyStep): AnswerKind {
  return step.kind === 'seat' || step.kind === 'room' ? 'library' : BY_INPUT[step.kind];
}

const BY_CARD: Readonly<Record<AssistantReply['cards'][number]['kind'], AnswerKind>> = {
  library: 'library',
  quest: 'party',
  globalEvent: 'event',
  restaurant: 'plan',
};

type Shaped = Pick<
  AssistantReply,
  'cards' | 'proposal' | 'answer' | 'answers' | 'lookup' | 'steps' | 'guide' | 'offers' | 'refusal'
>;

export function answerKind(reply: Shaped): AnswerKind {
  const [firstStep] = reply.steps ?? [];
  if (firstStep !== undefined && (reply.steps?.length ?? 0) > 1) {
    return stepKind(firstStep);
  }
  const answer = reply.answer ?? reply.answers?.[0] ?? null;
  const [firstCard] = reply.cards;
  if (reply.guide !== undefined) {
    return 'fresh_guide';
  }
  if (answer !== null) {
    return BY_INPUT[answer.input.kind];
  }
  if (reply.proposal !== null) {
    return 'party';
  }
  if ((reply.lookup ?? null) !== null) {
    return 'lookup';
  }
  return firstCard === undefined ? 'text' : BY_CARD[firstCard.kind];
}

// Whether the bubble shows at least one button that starts something: a Plan to take, a Proposal, a card, a Lookup's
// button, or an offer.
export function hasAction(reply: Shaped): boolean {
  const answer = reply.answer ?? reply.answers?.[0] ?? null;
  return (
    (answer?.plans.length ?? 0) > 0 ||
    reply.proposal !== null ||
    reply.cards.length > 0 ||
    (reply.lookup?.actions.length ?? 0) > 0 ||
    (reply.offers?.length ?? 0) > 0
  );
}

export function replyShape(reply: Shaped): ReplyShape {
  return { answer_kind: answerKind(reply), has_action: hasAction(reply), steps: reply.steps?.length ?? 0 };
}
