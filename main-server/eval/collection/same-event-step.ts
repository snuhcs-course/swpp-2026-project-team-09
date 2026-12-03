/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  appliedChoice,
  type CandidateEvent,
  type SameEventQuestion,
  type SessionChoice,
  type SessionToCompare,
  type StoredChoice,
} from '../../src/global-events/same-event-choice.js';
import { candidatesLeft, type ComparedSession, namedPosts, refusalOf } from '../../src/global-events/same-event.js';
import { attachesWithoutPlace } from '../../src/global-events/session-comparison.js';
import { GlobalEventState, SessionHold } from '../../src/generated/prisma/client.js';
import { type PostReading } from './reading.ts';
import { type StepOptions, titleMatch, titleSimilarity } from './step-titles.ts';

// The same-event step over one new post with no database (metrics document, 2 B), in the order of the step and from the
// functions it uses: the link rule, the refusing rules, the title rule, then the AI's choice. Nothing it decides stays:
// each post starts from the world as the set gives it.

export type StepMode = 'naive' | 'rules' | 'ai';

export { type StepOptions, titleSimilarity } from './step-titles.ts';

export const NAIVE_SIMILARITY = 0.5;

const A_DAY = 24 * 60 * 60 * 1000;

export type Attachment = 'link' | 'title' | 'similar' | 'ai';

export type SessionFate =
  | { number: number; kind: 'own'; candidates: string[] }
  | { number: number; kind: 'held'; heldFor: SessionHold; candidates: string[] }
  | { number: number; kind: 'attached'; to: string; by: Attachment; candidates: string[] };

export function sessionId(post: string, number: number): string {
  return `${post}#${number}`;
}

// A session the step compares, as the verdict of its checks says: the rules or a Judgement passed it, or it failed only
// where it may still be compared. Only one that passed would be published.
export interface ComparableSession extends ComparedSession {
  number: number;
  place: string | null;
  publishable: boolean;
}

export function comparableSessions({ outputs }: PostReading): ComparableSession[] {
  return outputs.flatMap(({ passed, comparable, number, start, title, place }) =>
    comparable && number !== null && start !== null
      ? [{ number, title, startsAt: start, place, publishable: passed }]
      : [],
  );
}

// The sessions of a stored post a later one may meet: those that would be published. One the step only compared is
// attached, and so is in its event already, or stays a Draft, which is no candidate.
export function publishedSessions(reading: PostReading): ComparableSession[] {
  return comparableSessions(reading).filter(({ publishable }) => publishable);
}

// A post before this one that the set pairs with it, and those of its sessions the pair is about, or all.
export interface Partner {
  reading: PostReading;
  sessions: number[] | null;
}

export interface NewPost {
  reading: PostReading;
  partners: Partner[];
  // The sessions of the post its pairs are about, or all of them when a pair says none.
  sessions: number[] | null;
}

function candidateOf(partner: PostReading, session: ComparableSession): CandidateEvent {
  return {
    id: sessionId(partner.post.post, session.number),
    title: session.title,
    description: partner.post.description,
    startsAt: session.startsAt,
    place: session.place,
    state: GlobalEventState.published,
  };
}

function isIn(scope: number[] | null, number: number): boolean {
  return scope === null || scope.includes(number);
}

// The sessions of a stored post a later one may meet, as the method takes them.
function storedSessions(reading: PostReading, { candidates = 'published' }: StepOptions): ComparableSession[] {
  return candidates === 'read' ? comparableSessions(reading) : publishedSessions(reading);
}

// The sessions of the partners within a day of the session's start, each once.
function candidatesOf(
  { partners }: NewPost,
  { startsAt }: ComparableSession,
  options: StepOptions = {},
): CandidateEvent[] {
  const events = new Map<string, CandidateEvent>();
  for (const { reading, sessions } of partners) {
    for (const session of storedSessions(reading, options)) {
      if (isIn(sessions, session.number) && Math.abs(session.startsAt.getTime() - startsAt.getTime()) <= A_DAY) {
        const event = candidateOf(reading, session);
        events.set(event.id, event);
      }
    }
  }
  return [...events.values()];
}

// The first official run of evaluation B: equal starts with title similarity, and nothing else. Of several, the closest.
function naiveFate(session: ComparableSession, events: CandidateEvent[]): SessionFate {
  const candidates = events.map(({ id }) => id);
  const [closest] = events
    .filter(({ startsAt }) => startsAt.getTime() === session.startsAt.getTime())
    .map(({ id, title }) => ({ id, similarity: titleSimilarity(session.title, title) }))
    .filter(({ similarity }) => similarity >= NAIVE_SIMILARITY)
    .toSorted((one, other) => other.similarity - one.similarity);
  return closest === undefined
    ? { number: session.number, kind: 'own', candidates }
    : { number: session.number, kind: 'attached', to: closest.id, by: 'similar', candidates };
}

// A stored post's sessions as attachLinked counts them: those the worker sent, and those a Judgement added.
function storedNumbers(reading: PostReading): number[] {
  const parsed = reading.post.sessions.map(({ number }) => number);
  const judged = reading.outputs.flatMap(({ number }) => (number === null ? [] : [number]));
  return [...new Set([...parsed, ...judged])].toSorted((one, other) => one - other);
}

// The link rule, as attachLinked decides: empty when it leaves the post to the rest of the step. It reads the whole store,
// not the set, so every post the body names counts as stored: a Source's posts come in together. One named post outside
// the set has no sessions here to compare with, and is left to the rest of the step.
function linkFates({ reading: { post }, partners }: NewPost, options: StepOptions = {}): SessionFate[] | null {
  const named = namedPosts(post, post.description);
  const linked = partners.filter(({ reading: { post: other } }) =>
    named.some(({ source, key }) => source === other.source && key === other.key),
  );
  const [only] = linked;
  if (named.length === 0 || (named.length === 1 && only === undefined)) {
    return null;
  }
  const allSessions = linked.flatMap(
    ({
      reading: {
        post: { post: name, sessions },
      },
    }) => sessions.map(({ number }) => sessionId(name, number)),
  );
  const numbers = only === undefined ? [] : storedNumbers(only.reading);
  const takesWhole =
    options.linkUnread === true &&
    post.sessions.length === 1 &&
    post.sessions.every(({ readByRules }) => !readByRules) &&
    numbers.length > 1;
  if (only === undefined || named.length > 1 || (numbers.length !== post.sessions.length && !takesWhole)) {
    return post.sessions.map(({ number }) => ({
      number,
      kind: 'held',
      heldFor: SessionHold.link_not_one_to_one,
      candidates: allSessions,
    }));
  }
  // A linked event no one read a time for takes nothing.
  const read = new Set(storedSessions(only.reading, options).map(({ number }) => number));
  if (!(takesWhole ? numbers.slice(0, 1) : numbers).every((number) => read.has(number))) {
    return null;
  }
  return post.sessions.map(({ number }, index) => ({
    number,
    kind: 'attached',
    to: sessionId(only.reading.post.post, numbers[index] ?? number),
    by: 'link',
    candidates: allSessions,
  }));
}

function questionOf(
  newPost: NewPost,
  sessions: ComparableSession[],
  options: StepOptions = {},
): SameEventQuestion | null {
  const asked = new Map<number, SessionToCompare>();
  for (const session of sessions) {
    const at = session.startsAt.getTime();
    const same = asked.get(at);
    const events = candidatesOf(newPost, session, options);
    if (same === undefined) {
      const left = leftBy(session, events, options);
      const ruled = options.asks === 'every' ? false : titleMatch(session, events, options).kind !== 'none';
      if (!ruled && left.length > 0) {
        asked.set(at, { ...session, candidates: left });
      }
    } else {
      same.place = [same.place, session.place].filter((place) => place !== null).join(' / ');
      same.sharedStart = true;
    }
  }
  const { post } = newPost.reading;
  return asked.size === 0
    ? null
    : { post: { title: post.title, text: post.description }, source: post.source, sessions: [...asked.values()] };
}

export type AskAboutPost = (post: string, question: SameEventQuestion) => Promise<SessionChoice[]>;

interface Settled {
  // The events a session of the post went to, for one event cannot take two.
  taken: Set<string>;
  choices: SessionChoice[];
  question: SameEventQuestion | null;
}

// What the AI answered of a session, as the step reads it from its row, or none.
function storedChoiceOf(session: ComparableSession, { question, choices }: Settled): StoredChoice | null {
  const at = session.startsAt.getTime();
  const asked = question?.sessions.find(({ startsAt }) => startsAt.getTime() === at);
  const choice = choices.find(({ startsAt }) => startsAt.getTime() === at);
  return choice === undefined || asked === undefined
    ? null
    : {
        outcome: choice.outcome,
        askedEventIds: asked.candidates.map(({ id }) => id),
        chosenEventId: choice.globalEventId,
        reason: choice.reason,
      };
}

// The candidates the refusing rules leave, or all of them for a method without the rules.
function leftBy<T extends ComparedSession>(
  session: ComparedSession,
  events: T[],
  { refusals = true }: StepOptions,
): T[] {
  return refusals ? candidatesLeft(session, events) : events;
}

// What the step does with a session it compares, as `compared` in session-comparison.ts does. One that would not be
// published is attached only on ADR 0014's terms, and held where one that would be is its own.
function comparedFate(
  session: ComparableSession,
  events: CandidateEvent[],
  mode: StepMode,
  settled: Settled,
  options: StepOptions = {},
): SessionFate {
  const { number, publishable } = session;
  const candidates = events.map(({ id }) => id);
  const held = (heldFor: SessionHold): SessionFate => ({ number, kind: 'held', heldFor, candidates });
  const attached = (to: string, by: Attachment): SessionFate => {
    settled.taken.add(to);
    return { number, kind: 'attached', to, by, candidates };
  };
  const isAi = mode === 'ai';
  const match = isAi && options.asks === 'every' ? ({ kind: 'none' } as const) : titleMatch(session, events, options);
  if (match.kind === 'one') {
    return isAi && settled.taken.has(match.globalEventId)
      ? held(SessionHold.several_matches)
      : attached(match.globalEventId, 'title');
  }
  if (match.kind === 'several') {
    return held(SessionHold.several_matches);
  }
  const left = leftBy(session, events, options);
  const asked = settled.question?.sessions.find(({ startsAt }) => startsAt.getTime() === session.startsAt.getTime());
  if (!isAi || (asked === undefined && left.length === 0)) {
    return { number, kind: 'own', candidates };
  }
  const applied = appliedChoice(
    storedChoiceOf(session, settled),
    left.map(({ id }) => id),
  );
  if (applied.kind === 'hold') {
    return held(applied.heldFor);
  }
  const chosen = applied.kind === 'attach' ? events.find(({ id }) => id === applied.globalEventId) : undefined;
  const narrow = options.placeTerms !== false;
  if (!publishable && (chosen === undefined || (narrow && !attachesWithoutPlace(session, chosen)))) {
    return held(SessionHold.place_unchecked);
  }
  if (applied.kind === 'own') {
    return { number, kind: 'own', candidates };
  }
  return settled.taken.has(applied.globalEventId)
    ? held(SessionHold.several_matches)
    : attached(applied.globalEventId, 'ai');
}

// What becomes of the sessions of a new post: those the link rule decided, and those with a time it can compare. A session
// with neither never reaches the step.
export async function stepOfPost(
  newPost: NewPost,
  mode: StepMode,
  ask: AskAboutPost,
  options: StepOptions = {},
): Promise<SessionFate[]> {
  const links = mode === 'naive' ? null : linkFates(newPost, options);
  if (links !== null) {
    return links;
  }
  const sessions = comparableSessions(newPost.reading).filter(({ number }) => isIn(newPost.sessions, number));
  if (mode === 'naive') {
    return sessions.map((session) => naiveFate(session, candidatesOf(newPost, session)));
  }
  const question = mode === 'ai' ? questionOf(newPost, sessions, options) : null;
  const settled: Settled = {
    taken: new Set(),
    question,
    choices: question === null ? [] : await ask(newPost.reading.post.post, question),
  };
  return sessions.map((session) =>
    comparedFate(session, candidatesOf(newPost, session, options), mode, settled, options),
  );
}

// Whether a rule refuses a pair, for the failure analysis.
export function isRefused(session: ComparedSession, candidate: ComparedSession): boolean {
  return refusalOf(session, candidate) !== null;
}
