/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { LONGEST_MEAL_SECONDS } from '../../travel/judgement-constants.js';
import { type AnswerReply, type MealInput, type MeetInput, type TimeBand } from '../dto/answer.dto.js';
import { clockOf, onDay } from '../free-time/free-time.js';
import { type Interval, mealWindow } from '../free-time/meal-fit.js';
import { bandRange, mealBounds, mealReach, type RangeBounds } from '../free-time/band-range.js';
import { koreaDate, koreaTime } from '../korea-time.js';
import { type GatheringArgs, type GatheringNaming, type Naming, type OtherFriend } from './answer-words.js';
import { MINUTE_MS } from './gathering.js';
import { skippedBand } from '../free-time/left-out-classes.js';
import { busyLabel, lanesOf, otherLane, skippedOf } from './meal-scene.js';
import { meetHours, meetWindow } from './meet-gathering.js';
import { windowOf } from './plan-conditions.js';

// The time band of an answer with no plan (P05 ticket 65), so that its time card stays and the User can change the
// window, the people or the Classes left out there.

export type BandRows = Pick<TimeBand, 'lanes' | 'others' | 'skipped'>;

export interface WindowRange {
  // When later than the window's end, carries the range on to it, such as over the item that ends the window.
  reach?: Date;
  // The hours the range runs over (P01 ticket 43); the window's own when not given.
  hours?: RangeBounds;
}

// Everyone's lanes over the window asked, from now when it has begun, and the window as the band's stretch, over the
// one range of a time card (`bandRange`).
export function windowBand(
  window: Interval,
  now: Date,
  rowsOf: (from: Date, until: Date) => BandRows,
  { reach, hours = { opens: window.start, closes: window.end } }: WindowRange = {},
): TimeBand {
  const minute = new Date(Math.ceil(now.getTime() / MINUTE_MS) * MINUTE_MS);
  const start = window.start < minute && minute < window.end ? minute : window.start;
  const end = window.end > start ? window.end : start;
  const { from, until } = bandRange({
    now: minute,
    date: koreaDate(window.start),
    span: { start, end },
    bounds: hours,
    holds: reach === undefined ? [] : [reach],
  });
  return {
    range: { startAt: koreaTime(from), endAt: koreaTime(until) },
    now: koreaTime(now),
    ...rowsOf(from, until),
    startAt: koreaTime(start),
    endAt: koreaTime(end),
    text: `${clockOf(start)}–${clockOf(end)}`,
  };
}

// The asker's other Friends over the range, with no walk: there is no Place to walk to.
export function othersWithoutPlace(
  others: readonly OtherFriend[] | undefined,
  range: { from: Date; until: Date; label: (placeId: string) => string },
): Pick<TimeBand, 'others'> {
  if (others === undefined) {
    return {};
  }
  return { others: others.map((other) => otherLane(other, { walkMinutes: null, after: null }, range)) };
}

// A no-plan answer with its band; an answer with a plan has none.
export function withBand(noPlan: AnswerReply['noPlan'], bandOf: () => TimeBand): AnswerReply['noPlan'] {
  return noPlan === null ? null : { ...noPlan, band: bandOf() };
}

// A meal's: the meal's window as the User narrowed it, or the meal's own when that left none, and the Classes left out,
// over the stretch the meal can be eaten in (`mealBounds`, P01 ticket 46), so that the window can be dragged out of
// where it found no plan.
export function mealNoPlanBand(naming: Naming): TimeBand {
  const { input, now, others } = naming.args;
  const asked = handSpanOf(input, now) ?? windowOf(input);
  const { skipped = [] } = naming.asker;
  const label = (placeId: string): string => naming.placeLabel(placeId);
  const meal = mealWindow(input.date, input.meal);
  const window = asked.start < asked.end ? asked : meal;
  const bounds = mealBounds(window, meal);
  // The lanes run over the reach, past the serving, so that what lies there shows once the range widens (PR 943's
  // review).
  const reachUntil = bandRange({ now, date: input.date, span: window, bounds: { ...bounds, closes: null } }).until;
  const rows = (from: Date, until: Date): BandRows => {
    const to = until > reachUntil ? until : reachUntil;
    return {
      lanes: lanesOf(naming, from, to),
      ...othersWithoutPlace(others, { from, until: to, label }),
      ...(skipped.length === 0 ? {} : { skipped: skippedOf(skipped, naming) }),
    };
  };
  const band = windowBand(window, now, rows, { hours: bounds, reach: window.end });
  const from = new Date(band.range.startAt);
  const reachAsked = { now, date: input.date, span: window, bounds };
  return { ...band, ...mealReach(reachAsked, { from, until: new Date(band.range.endAt) }) };
}

// The span the User set on the card by hand, past the meal's serving too (PR 943's review): from the start set, or the
// meal's, to the end set, or the longest meal after the start. A start that has passed counts as now, as in `leaveOf`
// (PR 943's review). Null for a window not set by hand, and for one whose end has passed too.
function handSpanOf({ date, meal, window }: MealInput, now: Date): Interval | null {
  if (window.byHand !== true || (window.from === null && window.until === null)) {
    return null;
  }
  const set = window.from === null ? mealWindow(date, meal).start : onDay(date, window.from);
  const start = set < now ? now : set;
  const end =
    window.until === null ? new Date(start.getTime() + LONGEST_MEAL_SECONDS * 1000) : onDay(date, window.until);
  return start < end ? { start, end } : null;
}

// A meeting's: the day's hours as the User narrowed them, or the day's own when that left none, over the day's hours,
// and the Classes left out (P05 ticket 70).
export function meetNoPlanBand(naming: GatheringNaming<GatheringArgs<MeetInput>>): TimeBand {
  const { input, now, others } = naming.args;
  const asked = meetWindow(input);
  const { skipped = [] } = naming.asker;
  const label = (placeId: string): string => naming.placeLabel(placeId);
  const hours = meetHours(input.date);
  const rows = (from: Date, until: Date): BandRows => ({
    lanes: lanesOf(naming, from, until),
    ...othersWithoutPlace(others, { from, until, label }),
    ...skippedBand(skipped, (item) => busyLabel(item, label)),
  });
  return windowBand(asked.start < asked.end ? asked : hours, now, rows, {
    hours: { opens: hours.start, closes: hours.end },
  });
}
