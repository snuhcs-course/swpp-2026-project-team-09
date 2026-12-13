/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { answeredBy, between, requestIdOf, safely, timed } from './actions';
import { type Method, type QuestChange, scrubbedRoute } from './events';
import { libraryFailure, serverFailure } from './failures';
import { makingNow, readOrigin, takeOrigin } from './flows';
import { released, track } from './usage';

// The actions `actions.ts` has no room for: a change to a Quest (P08 ticket 21), a seat's booking, and
// `api_request_failed`.

// The changes a Leader makes to who holds the Quest: a member removed, the Quest handed over.
const OF_MEMBERS: ReadonlySet<QuestChange> = new Set(['member_removed', 'handed_over']);

// A change to a Quest the User holds, between its stages (P08 ticket 21): its circle, its settings, a step, its Plan,
// leaving it, ending it. The request runs whatever the policy says; its events are sent only while `questLifecycle`
// releases them, and those of a member removed and of a Quest handed over only while `questMembers` does too: the
// privacy policy names a leaving, and neither of those two. The flow is read, not taken (`readOrigin`), and the
// request carries its `context_id`, which the main server puts on its own event of the change.
export function trackQuestChange<Answer>(
  change: QuestChange,
  questId: string,
  request: () => Promise<Answer>,
): Promise<Answer> {
  // Nothing while the gate does not release it for this User (`released`: the gate, the usage choice and the consent
  // version): the request then carries no flow either, as on the main line.
  // Nothing either for a request that is part of making this Quest (`whileMaking`): the making is the action's event.
  if (makingNow(questId) || !released('questLifecycle') || (OF_MEMBERS.has(change) && !released('questMembers'))) {
    return request();
  }
  const shared = { change, ...readOrigin() };
  return between(
    shared.context_id,
    {
      requested: () => {
        track('quest_change_requested', shared);
      },
      completed: (_answer, answered) => {
        track('quest_change_completed', { ...shared, ...answered });
      },
      failed: (failure, answered) => {
        track('quest_change_failed', { ...shared, ...answered, ...failure });
      },
    },
    request,
  );
}

// The Quest a request to the main server is about, by its path: `/quests/:id` and what is under it.
const QUEST_PATH = /^\/quests\/(?<id>[^/?]+)/u;

function questOf(path: string): string | null {
  const id = QUEST_PATH.exec(path)?.groups?.id;
  if (id === undefined) {
    return null;
  }
  try {
    return decodeURIComponent(id);
  } catch {
    return null;
  }
}

// Whether a request to `path` tells the main server it is part of making a Quest (`X-Usage-Part: making`), so that
// the main server sends no `quest_changed` for it: only a request about the Quest being made (`whileMaking`), and
// only for a User the gate releases those events for.
export function makingMark(path: string): boolean {
  const questId = questOf(path);
  return questId !== null && makingNow(questId) && released('questLifecycle');
}

// A seat's booking, whose outcome the caller decides: the library may answer without a booking, and only a read of
// the seats after it tells a seat just taken. `seatBooking()` sends `seat_booking_requested` at once, just before
// `library.book`.
export interface SeatBookingStages {
  booked: () => void;
  // The library answered without a booking: `seat_taken` when the seat is no longer free, `not_allowed` otherwise.
  notBooked: (code: 'seat_taken' | 'not_allowed') => void;
  // The call threw.
  threw: (error: unknown) => void;
}

export function seatBooking(): SeatBookingStages {
  // The seat card is an answer's, whether or not its button's origin is still kept.
  const started = Date.now();
  const flow = takeOrigin(started, 'assistant');
  safely(() => {
    track('seat_booking_requested', flow);
  });
  return {
    booked: () => {
      safely(() => {
        track('seat_booking_completed', { ...flow, ...timed(started) });
      });
    },
    notBooked: (code) => {
      safely(() => {
        track('seat_booking_failed', { ...flow, ...timed(started), reason: 'refused', code });
      });
    },
    threw: (error) => {
      safely(() => {
        track('seat_booking_failed', { ...flow, ...timed(started), ...libraryFailure(error) });
      });
    },
  };
}

// A request to the main server failed for good, as `call` throws it: after the Session followed a refusal, so that a
// 401 a renewal mended is no failure. A request its caller gave up sends nothing. `route` is the request's path by the
// layer's scrubbing, never its query.
export function requestFailed(method: Method, path: string, error: unknown): void {
  const failure = serverFailure(error);
  if (failure === null) {
    return;
  }
  safely(() => {
    track('api_request_failed', {
      route: scrubbedRoute(path),
      method,
      reason: failure.reason,
      ...answeredBy(requestIdOf(error)),
    });
  });
}
