/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type TimeBand } from '../dto/answer.dto.js';
import { koreaTime } from '../korea-time.js';

// The span a Plan's time card draws (P01 ticket 57, the user's "1 가", 2026-12-01): the time the User keeps free, from
// when they leave to the end, the walk and the stay inside it, the same for a meal, a meet and a study. A start set by
// hand is that leave, so its handle stays where it was dropped; the place's own start is the arrival, which the map's
// label says.

const MINUTE_MS = 60_000;

// When the asker leaves: the start set by hand, now when that has passed (PR 939's review), else a walk before arriving,
// or the arrival when the walk is unknown.
export function leaveOf(
  arrival: Date,
  walkMinutes: number | null,
  { handFrom, now }: { handFrom: Date | null; now: Date },
): Date {
  const hand = handFrom === null || handFrom > now ? handFrom : now;
  if (hand !== null && hand <= arrival) {
    return hand;
  }
  return new Date(arrival.getTime() - (walkMinutes ?? 0) * MINUTE_MS);
}

// The band's span, with the arrival and the asker's own walk beside it where the arrival is later than the leave: the
// gap may hold a wait too, for a Friend or an opening (PR 939's review).
export function keptSpan(
  leave: Date,
  { arrival, end, walkMinutes }: { arrival: Date; end: Date; walkMinutes: number | null },
): Pick<TimeBand, 'startAt' | 'endAt' | 'arriveAt' | 'walkMinutes'> {
  const walk = walkMinutes === null ? {} : { walkMinutes };
  return {
    ...(arrival > leave ? { arriveAt: koreaTime(arrival), ...walk } : {}),
    startAt: koreaTime(leave),
    endAt: koreaTime(end),
  };
}
