/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { AssistantReply, PlanInput } from '@/api/assistant-types';
import type { ReplyStep } from '@/api/reply-step-types';
import type { AnswerFacts, AnswerKind, ReplyShape, Topic, Topics } from '@/telemetry';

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

// --- An answer's topics (P08 ticket 21) ---

// What an answer was about, finer than its kind and from its shape alone, never its words: every request of a reply,
// where `answerKind` keeps the first; a meal apart from a meeting; a 파티 found apart from one proposed; a seat apart
// from a room; each Lookup by its own kind; a refusal apart from plain words.

const TOPIC_BY_INPUT: Readonly<Record<PlanInput['kind'], Topic>> = {
  meal: 'meal',
  meet: 'meet',
  events: 'event',
  quests: 'party_find',
  'new-quest': 'party_new',
  study: 'study',
};

// A plan's conditions by their kind, as a button under its answer names its topic.
export function topicOfInput(kind: PlanInput['kind']): Topic {
  return TOPIC_BY_INPUT[kind];
}

const TOPIC_BY_LOOKUP: Readonly<Record<NonNullable<AssistantReply['lookup']>['kind'], Topic>> = {
  way: 'lookup_way',
  friend: 'lookup_friend',
  menu: 'lookup_menu',
  place: 'lookup_place',
  day: 'lookup_day',
  tutorial: 'lookup_tutorial',
  study: 'lookup_study',
};

type Card = AssistantReply['cards'][number];

// A library card: 내 예약, a cancel and a return are the bookings'; a booking or a look at the seats is a room's when
// its space is booked by the room, else a seat's.
export function libraryTopic(library: Pick<Extract<Card, { kind: 'library' }>['library'], 'action' | 'space'>): Topic {
  if (library.action !== 'book' && library.action !== 'seats') {
    return 'library_bookings';
  }
  return library.space?.unit === 'room' ? 'library_room' : 'library_seat';
}

function cardTopic(card: Card): Topic {
  if (card.kind === 'library') {
    return libraryTopic(card.library);
  }
  if (card.kind === 'quest') {
    return 'party_find';
  }
  return card.kind === 'globalEvent' ? 'event' : 'meal';
}

function stepTopic(step: ReplyStep): Topic {
  if (step.kind === 'seat') {
    return 'library_seat';
  }
  return step.kind === 'room' ? 'library_room' : TOPIC_BY_INPUT[step.kind];
}

function answersOf(reply: Shaped): NonNullable<Shaped['answers']> {
  const answers = reply.answers ?? [];
  const single = reply.answer ?? null;
  return single === null || answers.includes(single) ? answers : [single, ...answers];
}

// Every topic of the reply in the order `answerKind` reads it, each once: the steps of several requests, the 새내기
// 가이드, the answers, a Proposal, a Lookup, the cards, a refusal; `other` for none of them.
export function answerTopics(reply: Shaped): Topics {
  const steps = reply.steps ?? [];
  const lookup = reply.lookup ?? null;
  const found: Topic[] = [
    ...(steps.length > 1 ? steps.map((step) => stepTopic(step)) : []),
    ...(reply.guide === undefined ? [] : (['guide'] as const)),
    ...answersOf(reply).map((answer) => TOPIC_BY_INPUT[answer.input.kind]),
    ...(reply.proposal === null ? [] : (['party_new'] as const)),
    ...(lookup === null ? [] : [TOPIC_BY_LOOKUP[lookup.kind]]),
    ...reply.cards.map((card) => cardTopic(card)),
    ...((reply.refusal ?? null) === null ? [] : (['refusal'] as const)),
  ];
  const topics = [...new Set(found)];
  return { topic: topics[0] ?? 'other', topics: topics.length === 0 ? ['other'] : topics };
}

const NO_PLAN = { 'no-menu': 'no_menu', 'no-shared-time': 'no_shared_time', 'no-fit': 'no_fit' } as const;

// What the reply held beyond its kind, in counts, yes/no and fixed words: the Plans of its first answer, the people
// they are for, why it has none, and a refusal's kind.
export function answerFacts(reply: Shaped): AnswerFacts {
  const [answer] = answersOf(reply);
  const refusal = reply.refusal ?? null;
  const refused = refusal === null ? {} : { refusal_kind: refusal.kind };
  if (answer === undefined) {
    return refused;
  }
  const { input } = answer;
  const people = 'people' in input ? input.people.length : null;
  return {
    plans_offered: answer.plans.length,
    ...(people === null ? {} : { people, with_friends: people > 1 }),
    ...(answer.noPlan === null ? {} : { no_plan: NO_PLAN[answer.noPlan.reason] }),
    ...refused,
  };
}

export function replyShape(reply: Shaped): ReplyShape {
  return {
    answer_kind: answerKind(reply),
    has_action: hasAction(reply),
    steps: reply.steps?.length ?? 0,
    ...answerTopics(reply),
    facts: answerFacts(reply),
  };
}
