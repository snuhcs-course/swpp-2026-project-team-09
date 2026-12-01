/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { LONGEST_MEAL_SECONDS } from '../../travel/judgement-constants.js';
import { earliest, type Interval } from '../free-time/meal-fit.js';

// A meal's: the window's end is when the food is last served, not when the meal ends (P05 ticket 46). Everyone is there
// at least SERVING_CUTOFF_SECONDS before it, and the meal ends at the earliest leave-by, the end the User set
// (`until`), or LONGEST_MEAL_SECONDS after it starts.
export interface Serving {
  until: Date | null;
  // The end was set on the time card by hand (P01 ticket 51): the meal ends then, when the asker leaves, and runs from
  // its start however long, with no longest meal (P01 ticket 57: the end handle moves the end alone).
  keepsEnd?: boolean;
  // The start was set by hand too (P05 ticket 112).
  keepsStart?: boolean;
}

const MINUTE_MS = 60_000;

const plusMinutes = (at: Date, count: number): Date => new Date(at.getTime() + count * MINUTE_MS);

// The end a person's stay or a meal has: for a meal, the earliest leave-by, the end the User set, or the longest meal
// after `from`, which an end set by hand passes; else the window's end or a leave-by before it.
export function endOf(leaveBys: readonly Date[], from: Date, window: Interval, serving: Serving | undefined): Date {
  if (serving === undefined) {
    return earliest([window.end, ...leaveBys]);
  }
  const until = serving.until === null ? [] : [serving.until];
  if (serving.keepsEnd === true && serving.until !== null) {
    return earliest([...leaveBys, ...until]);
  }
  return earliest([...leaveBys, ...until, plusMinutes(from, LONGEST_MEAL_SECONDS / 60)]);
}
