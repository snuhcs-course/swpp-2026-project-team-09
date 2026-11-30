/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { LONGEST_MEAL_SECONDS } from '../../travel/judgement-constants.js';
import { earliest, type Interval } from '../free-time/meal-fit.js';

// A meal's: the window's end is when the food is last served, not when the meal ends (P05 ticket 46). Everyone is there
// at least SERVING_CUTOFF_SECONDS before it, and the meal ends at the earliest leave-by, the end the User set
// (`until`), or LONGEST_MEAL_SECONDS after it starts.
export interface Serving {
  until: Date | null;
  // The end was set on the time card by hand (P01 ticket 51): the meal ends then, when the asker leaves, and when the
  // time from the earliest start is longer than the longest meal, the start follows the end, not the end the start.
  keepsEnd?: boolean;
  // The start was set by hand too: the meal is the span as set, however long (P05 ticket 112).
  keepsStart?: boolean;
}

const MINUTE_MS = 60_000;

const plusMinutes = (at: Date, count: number): Date => new Date(at.getTime() + count * MINUTE_MS);

// Both ends of a meal set on the time card by hand: the span is kept as set, with no longest meal (P05 ticket 112).
const keepsSpan = ({ until, keepsEnd, keepsStart }: Serving): boolean =>
  keepsEnd === true && keepsStart === true && until !== null;

// The end a person's stay or a meal has: for a meal, the earliest leave-by, the end the User set, or the longest meal
// after `from`; else the window's end or a leave-by before it.
export function endOf(leaveBys: readonly Date[], from: Date, window: Interval, serving: Serving | undefined): Date {
  if (serving === undefined) {
    return earliest([window.end, ...leaveBys]);
  }
  const until = serving.until === null ? [] : [serving.until];
  if (keepsSpan(serving)) {
    return earliest([...leaveBys, ...until]);
  }
  return earliest([...leaveBys, ...until, plusMinutes(from, LONGEST_MEAL_SECONDS / 60)]);
}

// The start of a meal whose end was set by hand: no earlier than the longest meal before it, so that the end is kept.
export function keptEndStart(earliestStart: Date, leaveBys: readonly Date[], serving: Serving | undefined): Date {
  if (serving?.keepsEnd !== true || serving.until === null || keepsSpan(serving)) {
    return earliestStart;
  }
  const kept = plusMinutes(earliest([...leaveBys, serving.until]), -LONGEST_MEAL_SECONDS / 60);
  return kept > earliestStart ? kept : earliestStart;
}
