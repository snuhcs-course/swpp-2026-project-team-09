/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { RefusalKind } from '@/api/refusal-types';
import type { Answered, Entry, Failure, Flow, PushKind, ServerCode } from './events';

// The registry's part of P08 ticket 21 (`events.ts` holds the rest): the features' own events and their words. As
// there, no property is free text: a count, a yes/no, a time in milliseconds, a random id, or a word of a closed list.
// Every one of them waits behind a gate of `policy.ts`, off, until the privacy policy's paragraph that names it is the
// one the Users agreed to.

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

// An answer's topics: the first, and all of them in the reply's order, each once. Sent only while
// `POLICY.answerTopic` is on.
export interface Topics {
  topic?: Topic;
  topics?: Topic[];
}

// What an answer held beyond its kind, sent only while `POLICY.answerTopic` is on: the Plans it offered, the people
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

// A pressed row of 알림: a push's five kinds, and a friend request, which no push carries.
export type NoticeWord = PushKind | 'friend_request';

// The tabs that have a tour of their own (`TOUR_TABS` in `features/tour/tab-tours.ts`).
export type TourTab = 'party' | 'events' | 'today' | 'me';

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

// The events of ticket 21. `UsageEvents` of `events.ts` holds them with the others.
export interface FeatureEvents {
  // A change to a Quest the User holds (P08 ticket 21). Sent only while `POLICY.questLifecycle` is on.
  quest_change_requested: { change: QuestChange } & Flow;
  quest_change_completed: { change: QuestChange } & Flow & Answered & Timed;
  quest_change_failed: { change: QuestChange } & Flow & Answered & Timed & Failure<ServerCode>;
  // A row of 알림 pressed, on the 오늘 tab or in the list of every Notification (P08 ticket 21). Sent only while
  // `POLICY.tabs` is on.
  notice_pressed: { kind: NoticeWord };
  // The 행사 tab (P08 ticket 21). Sent only while `POLICY.tabs` is on, and a press with `what: own` only while
  // `POLICY.partyStanding` is on too.
  event_starred: { on: boolean };
  events_filter_chosen: { filter: EventsFilter };
  event_party_pressed: { what: EventPartyPress };
  // A 모집글 shown, in 찾기's sheet or on its own screen, with what its viewer is to the 파티, and the 파티 form
  // opened (P08 ticket 21). Sent only while `POLICY.tabs` is on, and `viewer` only while `POLICY.partyStanding` is on
  // too.
  party_post_viewed: { how: 'sheet' | 'screen'; entry: Entry; viewer?: PostViewer };
  party_form_opened: { mode: 'new' | 'edit' | 'event'; entry: Entry };
  // The 오늘 tab and the map (P08 ticket 21). Sent only while `POLICY.tabs` is on.
  today_pressed: { what: TodayPress };
  map_marker_pressed: { what: MapThing };
  // The Tour (P08 ticket 21): its start, each step reached by its chapter and its place in it (both from 0), and its
  // end, with the step it stopped at. Sent only while `POLICY.tour` is on.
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
