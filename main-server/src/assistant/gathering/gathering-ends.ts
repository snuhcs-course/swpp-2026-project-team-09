/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { LONGEST_MEAL_SECONDS } from '../../travel/judgement-constants.js';
import { earliest, type Interval } from '../free-time/meal-fit.js';
import { type Serving } from './gathering.js';

const MINUTE_MS = 60_000;

const plusMinutes = (at: Date, count: number): Date => new Date(at.getTime() + count * MINUTE_MS);

// The end a person's stay or a meal has: for a meal, the earliest leave-by, the end the User set, or the longest meal
// after `from`; else the window's end or a leave-by before it.
export function endOf(leaveBys: readonly Date[], from: Date, window: Interval, serving: Serving | undefined): Date {
  if (serving === undefined) {
    return earliest([window.end, ...leaveBys]);
  }
  const until = serving.until === null ? [] : [serving.until];
  return earliest([...leaveBys, ...until, plusMinutes(from, LONGEST_MEAL_SECONDS / 60)]);
}

// The start of a meal whose end was set by hand: no earlier than the longest meal before it, so that the end is kept.
export function keptEndStart(earliestStart: Date, leaveBys: readonly Date[], serving: Serving | undefined): Date {
  if (serving?.keepsEnd !== true || serving.until === null) {
    return earliestStart;
  }
  const kept = plusMinutes(earliest([...leaveBys, serving.until]), -LONGEST_MEAL_SECONDS / 60);
  return kept > earliestStart ? kept : earliestStart;
}
