/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import {
  type ActionButton,
  type Answered,
  type AnswerFacts,
  type AnswerKind,
  type CancelHow,
  type Entry,
  type Failure,
  type Flow,
  type FriendshipHow,
  type JoinHow,
  type ServerCode,
  type Started,
  type Timed,
  type Topic,
  type Topics,
  uuidOrNull,
  type Visibility,
} from './events';
import {
  answerCame,
  currentTurn,
  keepOrigin,
  latestAnswerKind,
  latestAnswerTopics,
  nextTurn,
  startFlow,
  takeOrigin,
  withContextId,
} from './flows';
import { serverFailure } from './failures';
import { released, track } from './usage';

// The five actions' three stages, and `api_request_failed` (README.md, "Usage data"). An action sends
// `<action>_requested` before its request, then `<action>_completed` once the answer reached the phone, or
// `<action>_failed` with `reason` and `code` worked out from what the request threw. Nothing here changes what a
// request returns or throws, and a failure of PostHog's own stays inside the layer.

// An action that goes to the main server, with the properties its three stages share. `entry`: where it began, when
// its caller knows (P08 ticket 19); left out, it is the notification tapped before it or the tab it starts under.
export type ServerAction =
  | { action: 'assistant_reply' }
  | { action: 'party_creation'; visibility: Visibility; entry?: Entry }
  | { action: 'party_join'; how: JoinHow; entry?: Entry }
  | { action: 'solo_plan_creation'; entry?: Entry }
  | { action: 'friendship_creation'; how: FriendshipHow; entry?: Entry };

// What the Assistant's reply was, for its `_completed` (`answerKind` and the bubble's buttons), with its topics and
// what it held beyond them (P08 ticket 21; all three are sent only while `POLICY.answerTopic` is on). A shape that names
// no topic is `other`.
export interface ReplyShape extends Topics {
  answer_kind: AnswerKind;
  has_action: boolean;
  steps: number;
  facts?: AnswerFacts;
}

// A reply whose shape the caller does not read.
const TEXT_REPLY: ReplyShape = { answer_kind: 'text', has_action: false, steps: 0 };

// A stage of an action: `completed` and `failed` with the main server's id of the request and how long it took,
// `failed` with why.
type Stage =
  | { stage: 'requested' }
  | { stage: 'completed'; answered: Answered & Timed }
  | { stage: 'failed'; answered: Answered & Timed; failure: Failure<ServerCode> };

// How long a request took as an action's stage carries it (P08 ticket 21): nothing while the privacy policy does not
// name it (`POLICY.performance`).
export function timed(started: number): Timed {
  return released('performance') ? { duration_ms: Math.max(0, Date.now() - started) } : {};
}

// The main server's id of a request as an event carries it (P08 ticket 19): nothing while the privacy policy does not
// name it (`POLICY.requestId`), and nothing for an id that is not a UUID.
export function answeredBy(requestId: string | null): Answered {
  const id = released('requestId') ? uuidOrNull(requestId) : null;
  return id === null ? {} : { request_id: id };
}

// The id of the request a thrown refusal answered, or null.
export function requestIdOf(error: unknown): string | null {
  return error instanceof ApiError ? error.requestId : null;
}

// Sends an event without letting anything PostHog throws reach the action.
export function safely(send: () => void): void {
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
        track('party_creation_failed', { ...shared, ...stage.answered, ...stage.failure });
      } else if (stage.stage === 'completed') {
        track('party_creation_completed', { ...shared, ...stage.answered });
      } else {
        track('party_creation_requested', shared);
      }
      break;
    }
    case 'party_join': {
      const shared = { how: action.how, ...flow };
      if (stage.stage === 'failed') {
        track('party_join_failed', { ...shared, ...stage.answered, ...stage.failure });
      } else if (stage.stage === 'completed') {
        track('party_join_completed', { ...shared, ...stage.answered });
      } else {
        track('party_join_requested', shared);
      }
      break;
    }
    case 'solo_plan_creation': {
      if (stage.stage === 'failed') {
        track('solo_plan_creation_failed', { ...flow, ...stage.answered, ...stage.failure });
      } else if (stage.stage === 'completed') {
        track('solo_plan_creation_completed', { ...flow, ...stage.answered });
      } else {
        track('solo_plan_creation_requested', flow);
      }
      break;
    }
  }
}

function sendFriendshipStage(how: FriendshipHow, started: Started, stage: Stage): void {
  const shared = { how, ...started };
  if (stage.stage === 'failed') {
    track('friendship_creation_failed', { ...shared, ...stage.answered, ...stage.failure });
  } else if (stage.stage === 'completed') {
    track('friendship_creation_completed', { ...shared, ...stage.answered });
  } else {
    track('friendship_creation_requested', shared);
  }
}

// Runs `request` between `stages`, and gives back what the request gave or throws what it threw. A request its caller
// gave up sends no `_failed`. The request, made at once, carries `contextId` to the main server (`X-Context-Id`), and
// its `_completed` and `_failed` are told the main server's id of it.
export async function between<Answer>(
  contextId: string | undefined,
  stages: {
    requested: () => void;
    completed: (answer: Answer, answered: Answered & Timed) => void;
    failed: (failure: Failure<ServerCode>, answered: Answered & Timed) => void;
  },
  request: () => Promise<Answer>,
): Promise<Answer> {
  safely(stages.requested);
  const started = Date.now();
  let requestId: string | null = null;
  let answer: Answer;
  try {
    answer = await withContextId(contextId, request, (id) => {
      requestId = id;
    });
  } catch (error) {
    const failure = serverFailure(error);
    if (failure !== null) {
      safely(() => {
        stages.failed(failure, { ...answeredBy(requestIdOf(error) ?? requestId), ...timed(started) });
      });
    }
    throw error;
  }
  safely(() => {
    stages.completed(answer, { ...answeredBy(requestId), ...timed(started) });
  });
  return answer;
}

// Runs an action's request between its stages, and gives back what the request gave or throws what it threw. An
// action that may start from an answer takes its origin and `context_id` at `_requested` (`takeOrigin`); a friendship
// never starts from one (`startFlow`). The request carries the flow's `context_id` to the main server when the flow
// has one.
export function trackAction<Answer>(action: ServerAction, request: () => Promise<Answer>): Promise<Answer> {
  if (action.action === 'assistant_reply') {
    return trackReply(() => TEXT_REPLY, request);
  }
  if (action.action === 'friendship_creation') {
    const started = startFlow(action.entry);
    return between(
      started.context_id,
      {
        requested: () => {
          sendFriendshipStage(action.how, started, { stage: 'requested' });
        },
        completed: (_answer, answered) => {
          sendFriendshipStage(action.how, started, { stage: 'completed', answered });
        },
        failed: (failure, answered) => {
          sendFriendshipStage(action.how, started, { stage: 'failed', answered, failure });
        },
      },
      request,
    );
  }
  const flow = takeOrigin(Date.now(), action.entry);
  return between(
    flow.context_id,
    {
      requested: () => {
        sendFlowStage(action, flow, { stage: 'requested' });
      },
      completed: (_answer, answered) => {
        sendFlowStage(action, flow, { stage: 'completed', answered });
      },
      failed: (failure, answered) => {
        sendFlowStage(action, flow, { stage: 'failed', answered, failure });
      },
    },
    request,
  );
}

// An answer's topics as an event carries them (P08 tickets 21 and 22): its one topic while `answerTopic` releases it,
// and every topic of it only while `answerDetail` does too, since the privacy policy names one word for an answer.
function namedTopics(topic: Topic, topics: Topic[]): Topics {
  if (!released('answerTopic')) {
    return {};
  }
  return released('answerDetail') ? { topic, topics } : { topic };
}

// What an answer held beyond its kind as an event carries it: its counts and its yes/no while `answerTopic` releases
// them, and its two words (why it has no Plan, a refusal's kind) only while `answerDetail` does too, since the privacy
// policy names an answer's shape in counts and yes/no.
function namedFacts(facts: AnswerFacts | undefined): AnswerFacts {
  if (facts === undefined || !released('answerTopic')) {
    return {};
  }
  if (released('answerDetail')) {
    return facts;
  }
  const { plans_offered, people, with_friends } = facts;
  return {
    ...(plans_offered === undefined ? {} : { plans_offered }),
    ...(people === undefined ? {} : { people }),
    ...(with_friends === undefined ? {} : { with_friends }),
  };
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
    turn.context_id,
    {
      requested: () => {
        track('assistant_reply_requested', turn);
      },
      completed: (answer, answered) => {
        const { facts, topic = 'other', topics = [topic], ...shaped } = shape(answer);
        answerCame(shaped.answer_kind, { topic, topics });
        track('assistant_reply_completed', {
          ...turn,
          ...shaped,
          ...namedTopics(topic, topics),
          ...namedFacts(facts),
          ...answered,
          duration_ms: took(),
        });
      },
      failed: (failure, answered) => {
        track('assistant_reply_failed', { ...turn, ...answered, ...failure, duration_ms: took() });
      },
    },
    request,
  );
}

// Recalculates an answer from its changed conditions between its stages (P08 ticket 19): no question, so the
// conversation's turn stays, and its `_completed` and `_failed` carry how long it took.
export function trackAnswer<Answer>(request: () => Promise<Answer>): Promise<Answer> {
  const turn = currentTurn();
  const started = Date.now();
  const took = (): number => Math.max(0, Date.now() - started);
  return between(
    turn.context_id,
    {
      requested: () => {
        track('assistant_answer_requested', turn);
      },
      completed: (_answer, answered) => {
        track('assistant_answer_completed', { ...turn, ...answered, duration_ms: took() });
      },
      failed: (failure, answered) => {
        track('assistant_answer_failed', { ...turn, ...answered, ...failure, duration_ms: took() });
      },
    },
    request,
  );
}

// A reply awaited was let go (P08 ticket 18): 그만, 새 대화, or a new message. Its request goes on and its
// `_completed` still comes, so a cancel is no failure.
export function replyCancelled(how: CancelHow): void {
  safely(() => {
    track('assistant_reply_cancelled', { ...currentTurn(), how });
  });
}

// A button under an answer was pressed: sent with the answer's kind (the latest answer's, unless given), which the
// action it starts takes as its origin, and with the answer's topics. `topic`: the button's own, when its caller knows
// which of the answer's requests it belongs to (P08 ticket 21); else the answer's first.
export function actionPressed(button: ActionButton, answer_kind: AnswerKind = latestAnswerKind(), topic?: Topic): void {
  const latest = latestAnswerTopics();
  const own = topic ?? latest.topic;
  const topics = latest.topics.includes(own) ? latest.topics : [own, ...latest.topics];
  const named = namedTopics(own, topics);
  safely(() => {
    track('assistant_action_pressed', { ...currentTurn(), button, answer_kind, ...named });
  });
  if (button !== 'route') {
    keepOrigin(answer_kind, Date.now(), own);
  }
}
