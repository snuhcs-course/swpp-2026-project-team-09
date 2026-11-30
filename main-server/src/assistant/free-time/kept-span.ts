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

// When the asker leaves: the start set by hand, else a walk before arriving, or the arrival when the walk is unknown.
export function leaveOf(arrival: Date, walkMinutes: number | null, handFrom: Date | null): Date {
  if (handFrom !== null && handFrom <= arrival) {
    return handFrom;
  }
  return new Date(arrival.getTime() - (walkMinutes ?? 0) * MINUTE_MS);
}

// The band's span, with the arrival beside it where it is later than the leave.
export function keptSpan(leave: Date, arrival: Date, end: Date): Pick<TimeBand, 'startAt' | 'endAt' | 'arriveAt'> {
  return {
    ...(arrival > leave ? { arriveAt: koreaTime(arrival) } : {}),
    startAt: koreaTime(leave),
    endAt: koreaTime(end),
  };
}
