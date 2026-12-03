/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  candidatesLeft,
  type ComparedSession,
  matchAmong,
  normalisedTitle,
  type SameEventMatch,
} from '../../src/global-events/same-event.js';

// What a method of the step changes from the step as it runs, for the comparison of methods on set B. Each left out is
// as the step runs.
export interface StepOptions {
  // Which sessions of a stored post are candidates: those that would be published, or also its Drafts with a time a
  // Judgement read and the checks let it compare.
  candidates?: 'published' | 'read';
  // The title rule: equal normalised titles, Dice similarity of the titles' pairs of letters at least this, or none.
  titles?: 'equal' | number | 'off';
  // Whether a post whose own sessions no rule read takes the one stored post its body links.
  linkUnread?: boolean;
  // Which sessions the AI is asked about: those the title rule left, or every one with a candidate, before the rule.
  asks?: 'left' | 'every';
  // Whether the refusing rules leave out candidates before the AI is asked; without them the AI decides every pair.
  refusals?: boolean;
  // Whether a session whose place failed is attached by the AI only on ADR 0014's terms before P05-144 (the same minute,
  // one title within the other), or whenever it answers same, as since.
  placeTerms?: boolean;
  // Whether a session read over a period of days meets the events of its days (P05-146), not only those within a day
  // of its start.
  periodWindow?: boolean;
}

function pairsOfLetters(title: string): string[] {
  const letters = Array.from(normalisedTitle(title));
  return letters.slice(0, -1).map((letter, index) => `${letter}${letters[index + 1] ?? ''}`);
}

// The Dice coefficient of the pairs of letters of two normalised titles, each pair counted as often as it comes.
export function titleSimilarity(first: string, second: string): number {
  const [left, right] = [pairsOfLetters(first), pairsOfLetters(second)];
  if (left.length === 0 || right.length === 0) {
    return normalisedTitle(first) === normalisedTitle(second) ? 1 : 0;
  }
  const rest = [...right];
  let shared = 0;
  for (const pair of left) {
    const at = rest.indexOf(pair);
    if (at !== -1) {
      rest.splice(at, 1);
      shared += 1;
    }
  }
  return (2 * shared) / (left.length + right.length);
}

// The title rule as the method takes it: equal normalised titles as the step has it, or the one most similar title at
// least as similar as the method's bar, with the start to the minute and no refusing rule. A tie is several.
export function titleMatch(
  session: ComparedSession,
  events: (ComparedSession & { id: string })[],
  { titles = 'equal' }: StepOptions,
): SameEventMatch {
  if (titles === 'equal') {
    return matchAmong(session, events);
  }
  if (titles === 'off') {
    return { kind: 'none' };
  }
  const scored = candidatesLeft(session, events)
    .filter(({ startsAt }) => startsAt.getTime() === session.startsAt.getTime())
    .map(({ id, title }) => ({ id, similarity: titleSimilarity(session.title, title) }))
    .filter(({ similarity }) => similarity >= titles)
    .toSorted((one, other) => other.similarity - one.similarity);
  const [best, next] = scored;
  if (best === undefined) {
    return { kind: 'none' };
  }
  return next?.similarity === best.similarity
    ? { kind: 'several', globalEventIds: scored.map(({ id }) => id) }
    : { kind: 'one', globalEventId: best.id };
}

// ADR 0014's terms before P05-144, for the rows measured with them: the starts equal to the minute, and one normalised
// title within the other.
export function withinNarrowTerms(session: ComparedSession, chosen: ComparedSession): boolean {
  const [title, other] = [normalisedTitle(session.title), normalisedTitle(chosen.title)];
  return (
    Math.floor(session.startsAt.getTime() / 60_000) === Math.floor(chosen.startsAt.getTime() / 60_000) &&
    (title.includes(other) || other.includes(title))
  );
}

// The candidates the refusing rules leave, or all of them for a method without the rules.
export function leftBy<T extends ComparedSession>(
  session: ComparedSession,
  events: T[],
  { refusals = true }: StepOptions,
): T[] {
  return refusals ? candidatesLeft(session, events) : events;
}
