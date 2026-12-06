/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { RefusalKind } from '@/api/refusal-types';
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

// The version of the events' shape, on every event: 2 since every event carries the envelope (P08 ticket 19), 3 since
// an answer carries its topic and the features of ticket 21 have their own events. The dictionary of every event is
// `docs/usage-events.md`, which a unit test holds to this file.
export const SCHEMA_VERSION = 3;

// Where an action began (P08 ticket 19): a button under an answer of the Assistant, a tapped notification, an invite
// link, a 새내기 가이드, or else the tab it started under; `unknown` before any tab opened.
export type Entry =
  'assistant' | 'push' | 'invite_link' | 'guide' | 'map' | 'party_board' | 'events' | 'today' | 'me' | 'unknown';

// What an action carries: its flow's id, and where it began. A friendship and a timetable import have a flow id only
// while `POLICY.flowOutsideAssistant` is on; a 파티, a plan and a seat's booking always have one.
export interface Started {
  context_id?: ContextId;
  entry: Entry;
}

// The main server's id of the request that answered, a UUID from its `X-Request-Id`. Sent only while
// `POLICY.requestId` is on.
export interface Answered {
  request_id?: string;
}

// The values the privacy policy's part "사용 기록" does not name yet (P08 tickets 19 and 21). Each is built and left
// off, and is turned on with the policy's wording, not before:
// - `requestId`: the request's id on an event;
// - `flowOutsideAssistant`: a flow id for the actions that had none before ticket 19, a friendship and a timetable
//   import (the policy names a flow number for "AI 어시스턴트와의 대화 하나와 그 답에서 시작한 기능" only). What
//   ticket 18 already sends, a fresh flow id for an `origin: none` 파티, plan or seat's booking, is unchanged;
// - `answerShape`: what an answer held beyond its kind: how many Plans, for how many people, why it had none, and the
//   kind of a refusal;
// - `questLifecycle`: `quest_change_*`, a Quest marked done or not, changed, left or ended;
// - `eventsTab`: a Global Event starred, a filter of the 행사 tab chosen, and a press on an event's party button;
// - `partyPost`: what the viewer of a 모집글 is to its 파티 (`viewer`);
// - `pushId`: the random id of a tapped push;
// - `todayAndMap`: what was pressed on the 오늘 tab and on the map;
// - `performance`: how long the app took to start and the map to be ready, and `duration_ms` on the actions that had
//   none (the policy names a time for an answer and for a timetable import only).
export const POLICY: {
  requestId: boolean;
  flowOutsideAssistant: boolean;
  answerShape: boolean;
  questLifecycle: boolean;
  eventsTab: boolean;
  partyPost: boolean;
  pushId: boolean;
  todayAndMap: boolean;
  performance: boolean;
} = {
  requestId: false,
  flowOutsideAssistant: false,
  answerShape: false,
  questLifecycle: false,
  eventsTab: false,
  partyPost: false,
  pushId: false,
  todayAndMap: false,
  performance: false,
};

// Why a kept origin was dropped with no action taking it: its 10 minutes passed, or another tab opened.
export type DroppedReason = 'expired' | 'tab_changed';

// What kind of answer the Assistant gave (`answerKind`): `text` for none of the seven, a refusal among them.
export type AnswerKind = 'plan' | 'party' | 'event' | 'lookup' | 'study' | 'library' | 'fresh_guide' | 'text';

// The answer an action started from, or `none`.
export type Origin = AnswerKind | 'none';

// What an answer was about (P08 ticket 21), finer than its kind and read from the reply's shape alone (`answerTopics`):
// a meal apart from a meeting, a 파티 found apart from one proposed, a seat apart from a room, each Lookup by its own
// kind, and a refusal apart from plain words. `library_bookings` is the card of 내 예약, a cancel or a return.
export const TOPICS = [
  'meal',
  'meet',
  'study',
  'library_seat',
  'library_room',
  'library_bookings',
  'party_find',
  'party_new',
  'event',
  'guide',
  'lookup_way',
  'lookup_friend',
  'lookup_menu',
  'lookup_place',
  'lookup_day',
  'lookup_tutorial',
  'lookup_study',
  'refusal',
  'other',
] as const;

export type Topic = (typeof TOPICS)[number];

// An answer's topics: the first, and all of them in the reply's order, each once.
export interface Topics {
  topic: Topic;
  topics: Topic[];
}

// What an answer held beyond its kind, sent only while `POLICY.answerShape` is on: the Plans it offered, the people
// they are for (the asker among them) and whether that is more than the asker, why an answer has no Plan, and a
// refusal's kind, the main server's own word.
export interface AnswerFacts {
  plans_offered?: number;
  people?: number;
  with_friends?: boolean;
  no_plan?: 'no_menu' | 'no_shared_time' | 'no_fit';
  refusal_kind?: RefusalKind;
}

// How long an action's request took, on the actions that carried no time before ticket 21. Sent only while
// `POLICY.performance` is on.
export interface Timed {
  duration_ms?: number;
}

// The conversation's id and the turn of its question, from 1.
export interface Turn {
  context_id: ContextId;
  turn: number;
}

// What every stage of an action that may start from an answer carries: the answer's kind, the flow's id, the turn of
// the answer whose button was pressed (none for `origin: none`), and where the action began.
export interface Flow extends Started {
  origin: Origin;
  // The topic of the answer the action started from (P08 ticket 21); none for `origin: none`.
  origin_topic?: Topic;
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

// A pressed row of 알림: a push's five kinds, and a friend request, which no push carries.
export type NoticeWord = PushKind | 'friend_request';

// The tabs that have a tour of their own (`TOUR_TABS` in `features/tour/tab-tours.ts`).
export type TourTab = 'party' | 'events' | 'today' | 'me';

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

// What was done to a Quest the User holds (P08 ticket 21): its circle marked or cleared, its settings or a step of it
// changed, its Plan made again, the User's leaving, the Leader's ending it, removing a member or handing it over.
export type QuestChange =
  | 'done'
  | 'undone'
  | 'settings'
  | 'step_added'
  | 'step_edited'
  | 'step_cancelled'
  | 'replanned'
  | 'left'
  | 'ended'
  | 'member_removed'
  | 'handed_over';

// The 행사 tab's filters, and its ☆ turned on or off.
export type EventsFilter = 'all' | 'today' | 'week' | 'recruiting' | 'starred_on' | 'starred_off';

// An event's party button: 파티 찾기, 파티 만들기, or the User's own 파티 of it opened.
export type EventPartyPress = 'find' | 'make' | 'own';

// What the viewer of a 모집글 is to its 파티.
export type PostViewer = 'leader' | 'member' | 'asked' | 'none';

// A row of the 오늘 tab: a Quest, a Class, a library booking or its 취소·반납, and the link to every Notification.
export type TodayPress = 'quest_row' | 'class_row' | 'booking' | 'booking_act' | 'all_notices';

// A thing pressed on the map: a mark by its card's kind, the User's own dot, or a building.
export type MapThing =
  | 'global_event'
  | 'place_group'
  | 'party'
  | 'shared_quest'
  | 'friend'
  | 'party_member'
  | 'dining'
  | 'shuttle_stop'
  | 'shuttle_vehicle'
  | 'study'
  | 'invitation'
  | 'made_quest'
  | 'class'
  | 'me'
  | 'building';

// How the Tour began: offered after set-up, offered again from the chapter reached, or 앱 둘러보기 in 내 정보.
export type TourStart = 'first_offer' | 'resume' | 'replay';

// How the Tour ended: its last step passed, 건너뛰기 on its offer, or 그만하기 at a step.
export type TourEnd = 'finished' | 'skipped' | 'stopped';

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
  assistant_reply_completed: Turn &
    Answered &
    Topics &
    AnswerFacts & {
      answer_kind: AnswerKind;
      has_action: boolean;
      steps: number;
      duration_ms: number;
    };
  assistant_reply_failed: Turn & Answered & { duration_ms: number } & Failure<ServerCode>;
  // An answer recalculated from its changed conditions, with no model (POST /assistant/answers; P08 ticket 19).
  assistant_answer_requested: Turn;
  assistant_answer_completed: Turn & Answered & { duration_ms: number };
  assistant_answer_failed: Turn & Answered & { duration_ms: number } & Failure<ServerCode>;
  // A pressed button's answer stopped being the origin of the next action, which never came (P08 ticket 19).
  assistant_origin_dropped: {
    context_id: ContextId;
    turns: number;
    origin: AnswerKind;
    origin_topic: Topic;
    reason: DroppedReason;
  };
  assistant_reply_cancelled: Turn & { how: CancelHow };
  assistant_action_pressed: Turn & Topics & { button: ActionButton; answer_kind: AnswerKind };
  party_creation_requested: { visibility: Visibility } & Flow;
  party_creation_completed: { visibility: Visibility } & Flow & Answered & Timed;
  party_creation_failed: { visibility: Visibility } & Flow & Answered & Timed & Failure<ServerCode>;
  party_join_requested: { how: JoinHow } & Flow;
  party_join_completed: { how: JoinHow } & Flow & Answered & Timed;
  party_join_failed: { how: JoinHow } & Flow & Answered & Timed & Failure<ServerCode>;
  solo_plan_creation_requested: Flow;
  solo_plan_creation_completed: Flow & Answered & Timed;
  solo_plan_creation_failed: Flow & Answered & Timed & Failure<ServerCode>;
  friendship_creation_requested: { how: FriendshipHow } & Started;
  friendship_creation_completed: { how: FriendshipHow } & Started & Answered & Timed;
  friendship_creation_failed: { how: FriendshipHow } & Started & Answered & Timed & Failure<ServerCode>;
  seat_booking_requested: Flow;
  seat_booking_completed: Flow & Timed;
  seat_booking_failed: Flow & Timed & Failure<LibraryCode>;
  // A change to a Quest the User holds (P08 ticket 21). Sent only while `POLICY.questLifecycle` is on.
  quest_change_requested: { change: QuestChange } & Flow;
  quest_change_completed: { change: QuestChange } & Flow & Answered & Timed;
  quest_change_failed: { change: QuestChange } & Flow & Answered & Timed & Failure<ServerCode>;
  api_request_failed: { route: ScrubbedRoute; method: Method; reason: Reason } & Answered;
  friend_panel_opened: None;
  assistant_opened: { how: AssistantOpenedHow };
  onboarding_step: { step: OnboardingStep; skipped: boolean };
  timetable_import_requested: Started;
  timetable_import_completed: ImportCounts & Started & Answered & { duration_ms: number };
  timetable_import_failed: Started & Answered & { duration_ms: number } & Failure<ServerCode>;
  timetable_class_added: { from_last_import: boolean };
  timetable_class_changed: { from_last_import: boolean };
  timetable_class_deleted: { from_last_import: boolean };
  // `push_id`: the random id the main server put in the push, only while `POLICY.pushId` is on.
  push_opened: { kind: PushKind; push_id?: string };
  guide_viewed: { guide: GuideViewed };
  // A row of 알림 pressed, on the 오늘 tab or in the list of every Notification (P08 ticket 21).
  notice_pressed: { kind: NoticeWord };
  // The 행사 tab (P08 ticket 21). Sent only while `POLICY.eventsTab` is on.
  event_starred: { on: boolean };
  events_filter_chosen: { filter: EventsFilter };
  event_party_pressed: { what: EventPartyPress };
  // A 모집글 shown, in 찾기's sheet or on its own screen, and the 파티 form opened (P08 ticket 21). `viewer` only while
  // `POLICY.partyPost` is on.
  party_post_viewed: { how: 'sheet' | 'screen'; entry: Entry; viewer?: PostViewer };
  party_form_opened: { mode: 'new' | 'edit' | 'event'; entry: Entry };
  // The 오늘 tab and the map (P08 ticket 21). Sent only while `POLICY.todayAndMap` is on.
  today_pressed: { what: TodayPress };
  map_marker_pressed: { what: MapThing };
  // The Tour (P08 ticket 21): its start, each step reached by its chapter and its place in it (both from 0), and its
  // end, with the step it stopped at.
  tour_started: { how: TourStart; chapter: number };
  tour_step_reached: { chapter: number; step: number; replay: boolean };
  tour_ended: { how: TourEnd; replay: boolean; chapter?: number; step?: number };
  // A tab's own tour: a step of it shown (from 0), and its end, with the step it showed last.
  tab_tour_shown: { tab: TourTab; step: number };
  tab_tour_ended: { tab: TourTab; step: number };
  // How long the app took from its JavaScript's start to its first screen, and the map from the main screen's first
  // draw to its first frame ready (P08 ticket 21). Sent only while `POLICY.performance` is on.
  app_start_measured: { ms: number };
  map_ready_measured: { ms: number };
}

export type EventName = keyof UsageEvents;

// What `track` takes after the name: nothing for an event without properties, otherwise exactly its properties.
export type PropertiesOf<Name extends EventName> = None extends UsageEvents[Name] ? [] : [UsageEvents[Name]];

// What every event carries besides its own properties, added by the layer: the build, and since P08 ticket 19 the
// over-the-air update, the events' version, the PostHog SDK's own session (the same value as its `$session_id`) and
// the scrubbed route of the screen the event was sent on, once the root layout told one.
export interface CommonProperties {
  source: 'app';
  app_version: string;
  release_tag: string;
  release_commit: string;
  runtime_version: string;
  platform: string;
  ota_update_id: string;
  schema_version: typeof SCHEMA_VERSION;
  session_id?: string;
  screen?: ScrubbedRoute;
  // The Tour's Practice is on (P08 ticket 21): what the event tells happened on Practice's own data, and the main
  // server heard none of it. Left out otherwise.
  practice?: true;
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

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu;

// A value as an id may be sent: a UUID, in small letters, or null for anything else.
export function uuidOrNull(value: unknown): string | null {
  return typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null;
}

function isServerCode(code: string): code is ServerCode {
  return SERVER_WORD.test(code);
}

// The main server's code as an event may carry it, or null for anything that is not one word of capitals.
export function serverCode(code: string | null): ServerCode | null {
  return code !== null && isServerCode(code) ? code : null;
}
