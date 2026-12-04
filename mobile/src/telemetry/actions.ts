/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import { isLibraryError, type LibraryFailure } from '@/library/errors';
import {
  type ActionButton,
  type AnswerKind,
  type CancelHow,
  type Failure,
  type Flow,
  type FriendshipHow,
  type JoinHow,
  type LibraryCode,
  type Method,
  type ServerCode,
  scrubbedRoute,
  serverCode,
  type Visibility,
} from './events';
import { answerCame, currentTurn, keepOrigin, latestAnswerKind, nextTurn, takeOrigin, withContextId } from './flows';
import { track } from './usage';

// The five actions' three stages, and `api_request_failed` (README.md, "Usage data"). An action sends
// `<action>_requested` before its request, then `<action>_completed` once the answer reached the phone, or
// `<action>_failed` with `reason` and `code` worked out from what the request threw. Nothing here changes what a
// request returns or throws, and a failure of PostHog's own stays inside the layer.

// An action that goes to the main server, with the properties its three stages share.
export type ServerAction =
  | { action: 'assistant_reply' }
  | { action: 'party_creation'; visibility: Visibility }
  | { action: 'party_join'; how: JoinHow }
  | { action: 'solo_plan_creation' }
  | { action: 'friendship_creation'; how: FriendshipHow };

// What the Assistant's reply was, for its `_completed` (`answerKind` and the bubble's buttons).
export interface ReplyShape {
  answer_kind: AnswerKind;
  has_action: boolean;
  steps: number;
}

// A reply whose shape the caller does not read.
const TEXT_REPLY: ReplyShape = { answer_kind: 'text', has_action: false, steps: 0 };

// A stage of an action, `failed` with why.
type Stage = { stage: 'requested' | 'completed' } | { stage: 'failed'; failure: Failure<ServerCode> };

// Sends an event without letting anything PostHog throws reach the action.
function safely(send: () => void): void {
  try {
    send();
  } catch {
    // The User's action goes on whatever PostHog does.
  }
}

// The stages of an action that may start from an answer: the origin is taken at `_requested` and kept to its end.
function sendFlowStage(
  action: Exclude<ServerAction, { action: 'assistant_reply' | 'friendship_creation' }>,
  flow: Flow,
  stage: Stage,
): void {
  switch (action.action) {
    case 'party_creation': {
      const shared = { visibility: action.visibility, ...flow };
      if (stage.stage === 'failed') {
        track('party_creation_failed', { ...shared, ...stage.failure });
      } else {
        track(`party_creation_${stage.stage}`, shared);
      }
      break;
    }
    case 'party_join': {
      const shared = { how: action.how, ...flow };
      if (stage.stage === 'failed') {
        track('party_join_failed', { ...shared, ...stage.failure });
      } else {
        track(`party_join_${stage.stage}`, shared);
      }
      break;
    }
    case 'solo_plan_creation': {
      if (stage.stage === 'failed') {
        track('solo_plan_creation_failed', { ...flow, ...stage.failure });
      } else {
        track(`solo_plan_creation_${stage.stage}`, flow);
      }
      break;
    }
  }
}

function sendFriendshipStage(how: FriendshipHow, stage: Stage): void {
  if (stage.stage === 'failed') {
    track('friendship_creation_failed', { how, ...stage.failure });
  } else {
    track(`friendship_creation_${stage.stage}`, { how });
  }
}

// Why a request to the main server failed, or null for one its caller gave up, which is no failure:
// - status 0 given up by its own timer: `timeout`; status 0 otherwise: `network`;
// - a 4xx with the main server's code: `refused`, with that code;
// - a 5xx, a 4xx without a code, an answer of an unknown shape (status 0 with UNEXPECTED_ANSWER), or anything that is
//   not an `ApiError`: `server_error`.
export function serverFailure(error: unknown): Failure<ServerCode> | null {
  if (!(error instanceof ApiError)) {
    return { reason: 'server_error' };
  }
  if (error.status === 0) {
    if (error.givenUp === 'caller') {
      return null;
    }
    if (error.givenUp === 'timeout') {
      return { reason: 'timeout' };
    }
    return error.code === null ? { reason: 'network' } : { reason: 'server_error' };
  }
  const code = error.status >= 400 && error.status < 500 ? serverCode(error.code) : null;
  return code === null ? { reason: 'server_error' } : { reason: 'refused', code };
}

const LIBRARY_CODES: Readonly<Record<Exclude<LibraryFailure, 'network'>, LibraryCode>> = {
  sessionEnded: 'session_ended',
  noSession: 'no_session',
  notAllowed: 'not_allowed',
};

// Why a call to 관정도서관 failed, by the `LibraryError`'s kind only: nothing of the library but these fixed words.
// Anything else thrown is `server_error`.
export function libraryFailure(error: unknown): Failure<LibraryCode> {
  if (!isLibraryError(error)) {
    return { reason: 'server_error' };
  }
  return error.kind === 'network' ? { reason: 'network' } : { reason: 'refused', code: LIBRARY_CODES[error.kind] };
}

// Runs `request` between `stages`, and gives back what the request gave or throws what it threw. A request its caller
// gave up sends no `_failed`.
async function between<Answer>(
  stages: {
    requested: () => void;
    completed: (answer: Answer) => void;
    failed: (failure: Failure<ServerCode>) => void;
  },
  request: () => Promise<Answer>,
): Promise<Answer> {
  safely(stages.requested);
  let answer: Answer;
  try {
    answer = await request();
  } catch (error) {
    const failure = serverFailure(error);
    if (failure !== null) {
      safely(() => {
        stages.failed(failure);
      });
    }
    throw error;
  }
  safely(() => {
    stages.completed(answer);
  });
  return answer;
}

// Runs an action's request between its stages, and gives back what the request gave or throws what it threw. An
// action that may start from an answer takes its origin and `context_id` at `_requested` (`takeOrigin`), and its
// request carries that `context_id` to the main server.
export function trackAction<Answer>(action: ServerAction, request: () => Promise<Answer>): Promise<Answer> {
  if (action.action === 'assistant_reply') {
    return trackReply(() => TEXT_REPLY, request);
  }
  if (action.action === 'friendship_creation') {
    return between(
      {
        requested: () => {
          sendFriendshipStage(action.how, { stage: 'requested' });
        },
        completed: () => {
          sendFriendshipStage(action.how, { stage: 'completed' });
        },
        failed: (failure) => {
          sendFriendshipStage(action.how, { stage: 'failed', failure });
        },
      },
      request,
    );
  }
  const flow = takeOrigin();
  return between(
    {
      requested: () => {
        sendFlowStage(action, flow, { stage: 'requested' });
      },
      completed: () => {
        sendFlowStage(action, flow, { stage: 'completed' });
      },
      failed: (failure) => {
        sendFlowStage(action, flow, { stage: 'failed', failure });
      },
    },
    () => withContextId(flow.context_id, request),
  );
}

// Asks the Assistant between its stages (P08 ticket 18): each question is the conversation's next turn, carries the
// conversation's `context_id` to the main server, and its `_completed` and `_failed` carry how long it took. `shape`
// reads the reply's kind and buttons.
export function trackReply<Answer>(
  shape: (answer: Answer) => ReplyShape,
  request: () => Promise<Answer>,
): Promise<Answer> {
  const turn = nextTurn();
  const started = Date.now();
  const took = (): number => Math.max(0, Date.now() - started);
  return between(
    {
      requested: () => {
        track('assistant_reply_requested', turn);
      },
      completed: (answer) => {
        const shaped = shape(answer);
        answerCame(shaped.answer_kind);
        track('assistant_reply_completed', { ...turn, ...shaped, duration_ms: took() });
      },
      failed: (failure) => {
        track('assistant_reply_failed', { ...turn, duration_ms: took(), ...failure });
      },
    },
    () => withContextId(turn.context_id, request),
  );
}

// A reply awaited was let go (P08 ticket 18): 그만, 새 대화, or a new message. Its request goes on and its
// `_completed` still comes, so a cancel is no failure.
export function replyCancelled(how: CancelHow): void {
  safely(() => {
    track('assistant_reply_cancelled', { ...currentTurn(), how });
  });
}

// A button under an answer was pressed: sent with the answer's kind (the latest answer's, unless given), which the action it starts takes as its origin.
export function actionPressed(button: ActionButton, answer_kind: AnswerKind = latestAnswerKind()): void {
  safely(() => {
    track('assistant_action_pressed', { ...currentTurn(), button, answer_kind });
  });
  if (button !== 'route') {
    keepOrigin(answer_kind);
  }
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
  const flow = takeOrigin();
  safely(() => {
    track('seat_booking_requested', flow);
  });
  return {
    booked: () => {
      safely(() => {
        track('seat_booking_completed', flow);
      });
    },
    notBooked: (code) => {
      safely(() => {
        track('seat_booking_failed', { ...flow, reason: 'refused', code });
      });
    },
    threw: (error) => {
      safely(() => {
        track('seat_booking_failed', { ...flow, ...libraryFailure(error) });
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
    track('api_request_failed', { route: scrubbedRoute(path), method, reason: failure.reason });
  });
}
