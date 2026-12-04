/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { scrubPath } from './scrub';

// The event registry (README.md, "Usage data"): every event the app may send to PostHog, each with the type of its
// properties, as the P08 spec's table has them. `track` takes only a name from here and exactly its properties, so a
// new event, or a new property, is a change to this file. No property is free text: `route` is made only by
// `scrubbedRoute` below, a main server's code only by `serverCode`, and every other property is a union of fixed words.

declare const scrubbed: unique symbol;
declare const word: unique symbol;

// A route's pattern with every segment that is not a route word as `:id`, never a query: "/room/:id".
export type ScrubbedRoute = string & { readonly [scrubbed]: true };

// The main server's own word for a refusal, such as QUEST_FULL: capitals and underscores only.
export type ServerCode = string & { readonly [word]: true };

// The library's refusals, a closed list.
export type LibraryCode = 'seat_taken' | 'not_allowed' | 'session_ended' | 'no_session';

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// `network`: nothing answered; `timeout`: the app gave up after its own limit; `server_error`: a 5xx, a 4xx without
// the main server's code, or an answer of a shape the app does not know; `refused`: a 4xx with the main server's code,
// or the library answering without a booking.
export type Reason = 'network' | 'timeout' | 'server_error' | 'refused';

// `code` is there on `refused` only.
export type Failure<Code extends string> = { reason: Exclude<Reason, 'refused'> } | { reason: 'refused'; code: Code };

export type Visibility = 'public' | 'private';
export type JoinHow = 'invitation_accepted' | 'joined_directly' | 'request_accepted';
export type FriendshipHow = 'request_accepted' | 'invite_link_accepted';

// An event without properties of its own.
type None = Record<never, never>;

// A flow's id (P08 ticket 18): a random UUID made on the phone by `flows.ts`, linked to nothing stored.
export type ContextId = string;

// What kind of answer the Assistant gave (`answerKind`): `text` for none of the seven, a refusal among them.
export type AnswerKind = 'plan' | 'party' | 'event' | 'lookup' | 'study' | 'library' | 'fresh_guide' | 'text';

// The answer an action started from, or `none`.
export type Origin = AnswerKind | 'none';

// The conversation's id and the turn of its question, from 1.
export interface Turn {
  context_id: ContextId;
  turn: number;
}

// What every stage of an action that may start from an answer carries: the answer's kind, the flow's id, and the turn
// of the answer whose button was pressed (none for `origin: none`).
export interface Flow {
  origin: Origin;
  context_id: ContextId;
  turns?: number;
}

// A button under an answer: the task it starts (`save` a plan kept alone, `create` a 파티 with others, `join`, `book`),
// or `route` (가는 길), which starts none.
export type ActionButton = 'create' | 'save' | 'join' | 'book' | 'route';

export type CancelHow = 'stopped' | 'new_conversation' | 'sent_again';

// The set-up steps, in their order.
export type OnboardingStep = 'onboarding_form' | 'interests' | 'first_run_question' | 'tab_tour';

// The kinds of a tapped push, from the main server's Notification kind.
export type PushKind = 'invitation' | 'join_request' | 'holder_note' | 'party_news' | 'other';

// The 새내기 가이드's 12 guides, by their keys in the main server's content (`main-server/content/tutorial.yaml`). A key
// not here sends no `guide_viewed`.
export const GUIDE_KEYS = [
  's-card',
  'thousand-won-meals',
  'lost-and-found',
  'laptop-rental',
  'kwanjeong',
  'admin-shuttle',
  'night-shuttle',
  'health-clinic',
  'counseling-center',
  'art-museum',
  'dure-practice-room',
  'gwanaksan-engineering-trail',
] as const;

export type GuideKey = (typeof GUIDE_KEYS)[number];

// What of the 새내기 가이드 was viewed: its list, or one guide.
export type GuideViewed = 'list' | GuideKey;

// How the Assistant was opened: its input took the focus, or the bar's middle raised it.
export type AssistantOpenedHow = 'input_focused' | 'sheet_raised';

// What the timetable's import left out, by its counts.
export interface ImportCounts {
  classes_added: number;
  left_out_unsure: number;
  left_out_rule: number;
  left_out_over_limit: number;
}

export interface UsageEvents {
  app_opened: None;
  screen_viewed: { route: ScrubbedRoute };
  assistant_reply_requested: Turn;
  assistant_reply_completed: Turn & {
    answer_kind: AnswerKind;
    has_action: boolean;
    steps: number;
    duration_ms: number;
  };
  assistant_reply_failed: Turn & { duration_ms: number } & Failure<ServerCode>;
  assistant_reply_cancelled: Turn & { how: CancelHow };
  assistant_action_pressed: Turn & { button: ActionButton; answer_kind: AnswerKind };
  party_creation_requested: { visibility: Visibility } & Flow;
  party_creation_completed: { visibility: Visibility } & Flow;
  party_creation_failed: { visibility: Visibility } & Flow & Failure<ServerCode>;
  party_join_requested: { how: JoinHow } & Flow;
  party_join_completed: { how: JoinHow } & Flow;
  party_join_failed: { how: JoinHow } & Flow & Failure<ServerCode>;
  solo_plan_creation_requested: Flow;
  solo_plan_creation_completed: Flow;
  solo_plan_creation_failed: Flow & Failure<ServerCode>;
  friendship_creation_requested: { how: FriendshipHow };
  friendship_creation_completed: { how: FriendshipHow };
  friendship_creation_failed: { how: FriendshipHow } & Failure<ServerCode>;
  seat_booking_requested: Flow;
  seat_booking_completed: Flow;
  seat_booking_failed: Flow & Failure<LibraryCode>;
  api_request_failed: { route: ScrubbedRoute; method: Method; reason: Reason };
  friend_panel_opened: None;
  assistant_opened: { how: AssistantOpenedHow };
  onboarding_step: { step: OnboardingStep; skipped: boolean };
  timetable_import_requested: None;
  timetable_import_completed: ImportCounts & { duration_ms: number };
  timetable_import_failed: { duration_ms: number } & Failure<ServerCode>;
  timetable_class_added: { from_last_import: boolean };
  timetable_class_changed: { from_last_import: boolean };
  timetable_class_deleted: { from_last_import: boolean };
  push_opened: { kind: PushKind };
  guide_viewed: { guide: GuideViewed };
}

export type EventName = keyof UsageEvents;

// What `track` takes after the name: nothing for an event without properties, otherwise exactly its properties.
export type PropertiesOf<Name extends EventName> = None extends UsageEvents[Name] ? [] : [UsageEvents[Name]];

// What every event carries besides its own properties, added by the layer.
export interface CommonProperties {
  source: 'app';
  app_version: string;
  release_tag: string;
  release_commit: string;
  runtime_version: string;
  platform: string;
}

// A word of a route, as `scrub.ts` keeps it, and a word of the main server's codes.
const ROUTE_WORD = /^[a-z][a-z-]*$/u;
const SERVER_WORD = /^[A-Z][A-Z\d_]*$/u;

// A screen's route from expo-router's pattern ("/room/[questId]"), or a request's path or URL ("/quests/42/join?x=1"),
// as an event may carry it: "/room/:id", "/quests/:id/join".
export function scrubbedRoute(pathOrUrl: string): ScrubbedRoute {
  const route = scrubPath(pathOrUrl);
  if (!isScrubbed(route)) {
    throw new Error('A scrubbed path holds only route words and :id');
  }
  return route;
}

// What `scrubPath` gives: each segment a route word, `:id` or empty.
function isScrubbed(path: string): path is ScrubbedRoute {
  return path.split('/').every((segment) => segment === '' || segment === ':id' || ROUTE_WORD.test(segment));
}

function isServerCode(code: string): code is ServerCode {
  return SERVER_WORD.test(code);
}

// The main server's code as an event may carry it, or null for anything that is not one word of capitals.
export function serverCode(code: string | null): ServerCode | null {
  return code !== null && isServerCode(code) ? code : null;
}
