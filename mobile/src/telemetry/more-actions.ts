/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { answeredBy, between, requestIdOf, safely, timed } from './actions';
import { type Method, POLICY, type QuestChange, scrubbedRoute } from './events';
import { libraryFailure, serverFailure } from './failures';
import { readOrigin, takeOrigin } from './flows';
import { sendingNow, track } from './usage';

// The actions `actions.ts` has no room for: a change to a Quest (P08 ticket 21), a seat's booking, and
// `api_request_failed`.

// A change to a Quest the User holds, between its stages (P08 ticket 21): its circle, its settings, a step, its Plan,
// leaving it, ending it. The request runs whatever the policy says; its events are sent only while
// `POLICY.questLifecycle` is on. The flow is read, not taken (`readOrigin`), and the request carries its `context_id`,
// which the main server puts on its own event of the change.
export function trackQuestChange<Answer>(change: QuestChange, request: () => Promise<Answer>): Promise<Answer> {
  // Nothing while the policy does not name it, and nothing for a User who did not choose usage data: the request
  // then carries no flow either, as on the main line.
  if (!POLICY.questLifecycle || !sendingNow()) {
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
