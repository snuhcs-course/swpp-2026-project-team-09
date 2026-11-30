/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type MealInput, type PersonConstraint } from '../dto/answer.dto.js';
import { onDay } from '../free-time/free-time.js';
import { earliest, type Interval, latest, mealWindow } from '../free-time/meal-fit.js';
import { type GatheringPerson } from './gathering.js';

// What the User fixed in a plan's input, as the calculation takes it.

export type PersonConditions = Pick<GatheringPerson, 'chosenPlaceId' | 'notBefore' | 'leaveBy'>;

// A start set on the time card by hand is when the asker leaves (P01 ticket 57), not when the meal starts: it holds the
// asker, as their "not before", and not the window the gathering plans in. A start said in words still starts the meal.
// The bands and the steps still read the start the User set (`windowOf`, PR 939's review).
export function handFromOf({ date, window }: Pick<MealInput, 'date' | 'window'>): Date | null {
  return window.byHand === true && window.from !== null ? onDay(date, window.from) : null;
}

// The start the User fixed for the meal itself, which the gathering plans from: one said in words.
export const startSaid = ({ window }: Pick<MealInput, 'window'>): string | null =>
  window.byHand === true ? null : window.from;

// When the asker wanted to start, and the start past which they arrive late: the start said in words and the window's;
// for one set by hand, which is when they leave (P01 ticket 57), a walk after it. Null for none.
export function startAsked(
  input: Pick<MealInput, 'date' | 'window'>,
  walkMinutes: number | null,
  { held, now }: { held: Interval; now: Date },
): { wanted: Date; lateAfter: Date } | null {
  const hand = handFromOf(input);
  if (hand !== null) {
    // A start set before now is now: the asker cannot leave earlier (PR 939's review).
    const wanted = new Date(latest([hand, now]).getTime() + (walkMinutes ?? 0) * 60_000);
    return { wanted, lateAfter: latest([held.start, wanted]) };
  }
  return input.window.from === null ? null : { wanted: onDay(input.date, input.window.from), lateAfter: held.start };
}

// The asker's conditions with a start set by hand as their "not before".
export function withHandFrom(
  conditions: PersonConditions,
  input: Pick<MealInput, 'date' | 'window'>,
): PersonConditions {
  const from = handFromOf(input);
  if (from === null) {
    return conditions;
  }
  const notBefore = conditions.notBefore === undefined ? from : latest([conditions.notBefore, from]);
  return { ...conditions, notBefore };
}

// The meal's window when its food is served, narrowed by the start the User fixed: the end the User fixed ends the meal,
// not its serving (P05 ticket 46).
export function servingWindowOf(input: MealInput): Interval {
  const { start, end } = mealWindow(input.date, input.meal);
  const from = startSaid(input);
  return { start: from === null ? start : latest([start, onDay(input.date, from)]), end };
}

// The end the User fixed for the meal, or null.
export const untilOf = ({ date, window }: MealInput): Date | null =>
  window.until === null ? null : onDay(date, window.until);

// A meal's serving end and whether the end was set on the card by hand, which the meal keeps.
export const servingOf = (input: MealInput): { until: Date | null; keepsEnd: boolean; keepsStart: boolean } => ({
  until: untilOf(input),
  keepsEnd: input.window.byHand === true && input.window.until !== null,
  keepsStart: input.window.byHand === true && input.window.from !== null,
});

// The meal's window narrowed on each side the User fixed. It may come out empty.
export function windowOf({ date, meal, window }: MealInput): Interval {
  const { start, end } = mealWindow(date, meal);
  return {
    start: window.from === null ? start : latest([start, onDay(date, window.from)]),
    end: window.until === null ? end : earliest([end, onDay(date, window.until)]),
  };
}

// A person's constraints. Of several of a kind, the last origin, the latest "not before", and the earliest "leave by"
// hold. A leave-by at a step's Place is no leave-by of the place itself: it is an item of the day (`withStepAhead`).
export function conditionsOf(constraints: readonly PersonConstraint[], date: string): PersonConditions {
  const conditions: PersonConditions = {};
  for (const constraint of constraints) {
    if (constraint.kind === 'from') {
      conditions.chosenPlaceId = constraint.placeId;
    } else if (constraint.kind === 'notBefore') {
      const at = onDay(date, constraint.time);
      conditions.notBefore = conditions.notBefore === undefined ? at : latest([conditions.notBefore, at]);
    } else if (constraint.placeId === undefined) {
      const at = onDay(date, constraint.time);
      conditions.leaveBy = conditions.leaveBy === undefined ? at : earliest([conditions.leaveBy, at]);
    }
  }
  return conditions;
}
