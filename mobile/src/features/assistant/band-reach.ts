/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { TimeBand } from '@/api/assistant-types';
import { bandTimeAt, msOf, type Stretch } from './time-band';

// A handle held past the track's edge widens the range the track shows (P01 ticket 58, the user's decision,
// 2026-12-01): every frame the edge slides on, faster the further the finger is past it, and stops where the finger
// lets go; never past the reply's reach. No words are shown at a limit.

// The speed a finger this far past the edge, in points, slides it at, and the most, at that distance or further.
export const EDGE_FULL_PAST = 48;
export const EDGE_MINUTES_PER_SECOND = 90;

const MINUTE_MS = 60_000;

// How far the band's range may be widened: the reply's reach, else its range. The main server starts both at now today.
export function reachOf(band: Pick<TimeBand, 'range' | 'reach'>): Stretch {
  return band.reach ?? band.range;
}

// The range shown, `ms` later, while the finger is `past` points beyond its `side`.
export function widened(view: Stretch, reach: Stretch, side: 'left' | 'right', past: number, ms: number): Stretch {
  if (past <= 0) {
    return view;
  }
  const speed = (Math.min(past, EDGE_FULL_PAST) / EDGE_FULL_PAST) * EDGE_MINUTES_PER_SECOND * MINUTE_MS;
  const slid = (speed * ms) / 1000;
  if (side === 'right') {
    const end = Math.min(msOf(view.endAt) + slid, msOf(reach.endAt));
    return end <= msOf(view.endAt) ? view : { startAt: view.startAt, endAt: bandTimeAt(end) };
  }
  const start = Math.max(msOf(view.startAt) - slid, msOf(reach.startAt));
  return start >= msOf(view.startAt) ? view : { startAt: bandTimeAt(start), endAt: view.endAt };
}
