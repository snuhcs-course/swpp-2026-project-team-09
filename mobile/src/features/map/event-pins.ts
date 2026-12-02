/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ListedGlobalEvent } from '@/api/types';

// How a Global Event's pin looks: `favorite` with the star, for a Favorite Event; `plain`, any other.
export type EventLook = 'favorite' | 'plain';

export interface EventPin {
  event: ListedGlobalEvent;
  look: EventLook;
}

// Which of the published events stand on the everyday map, in their order, each with its look. The map keeps a
// Favorite Event until it ends, which the list it comes from decides, and puts no other event on it: the others are in
// the 행사 tab and are found by asking the Assistant (`.scratch/iteration-4/agentic-map-design.md`, Watching
// interests). While the interest marks choose the events (`forInterestMarks`, once the main server answered the
// matches), every event is passed on and the marks keep those that match a watched interest, and every Favorite Event
// (`interest-marks.ts`). An event the User went to see on the map from elsewhere stands for that visit
// (`standingId`, its card's id; P06-206).
export function eventPins(
  events: readonly ListedGlobalEvent[],
  forInterestMarks = false,
  standingId: string | null = null,
): EventPin[] {
  return events.flatMap((event): EventPin[] => {
    if (event.favorite) {
      return [{ event, look: 'favorite' }];
    }
    return forInterestMarks || standingId === `event:${event.id}` ? [{ event, look: 'plain' }] : [];
  });
}
