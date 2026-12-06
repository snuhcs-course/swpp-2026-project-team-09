/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type TourTab } from './events';
import { released, track } from './usage';

// The Tour's usage events (P08 ticket 21), worked out here from each move of its state machine, so that the Tour's own
// files hold one call each: `noteTourMove` where `use-tour.tsx` dispatches, and the two below where a tab's tour shows
// a step and ends. Only chapter and step numbers and fixed words: never a line the guide says.

// The Tour's phase as `features/tour/rules.ts` has it (`TourPhase`), by its shape.
interface At {
  chapter: number;
  step: number;
}

export type TourPhaseShape =
  | { kind: 'idle' }
  | { kind: 'offer'; at: At; resumed: boolean }
  | { kind: 'running'; at: At; replay: boolean }
  | { kind: 'ended' };

// Nothing while the privacy policy does not name the Tour (`POLICY.tour`), and nothing PostHog throws reaches it.
function safely(send: () => void): void {
  if (!released('tour')) {
    return;
  }
  try {
    send();
  } catch {
    // The Tour goes on whatever PostHog does.
  }
}

// One move of the Tour, from `phase` to `next`: its start (offered after set-up, offered again from the chapter
// reached, or replayed from 내 정보), each step reached, and its end (the last step passed, 건너뛰기 on the offer, or
// 건너뛰기 at a step). A move that changes neither sends nothing.
export function noteTourMove(phase: TourPhaseShape, next: TourPhaseShape): void {
  safely(() => {
    if (next.kind === 'running') {
      if (phase.kind !== 'running') {
        const offered = phase.kind === 'offer' && phase.resumed ? 'resume' : 'first_offer';
        track('tour_started', { how: next.replay ? 'replay' : offered, chapter: next.at.chapter });
      }
      track('tour_step_reached', { ...next.at, replay: next.replay });
      return;
    }
    if (phase.kind === 'offer' && next.kind === 'idle') {
      track('tour_ended', { how: 'skipped', replay: false });
    } else if (phase.kind === 'running') {
      track('tour_ended', { how: next.kind === 'ended' ? 'finished' : 'stopped', replay: phase.replay, ...phase.at });
    }
  });
}

// A step of a tab's own tour shown, by its place among the tab's steps, from 0. A tab's tour runs in Practice, so the
// event carries `practice` as the Tour's do. A tab's tour runs in Practice, so the
// event carries `practice` as the Tour's do.
export function noteTabTourShown(tab: TourTab, step: number): void {
  safely(() => {
    track('tab_tour_shown', { tab, step });
  });
}

// A tab's own tour ended, at the step it showed last: by its last 다음, 건너뛰기, a press of the lit thing, the back
// button, or leaving the tab. Noted before its Practice ends.
export function noteTabTourEnded(tab: TourTab, step: number): void {
  safely(() => {
    track('tab_tour_ended', { tab, step });
  });
}
