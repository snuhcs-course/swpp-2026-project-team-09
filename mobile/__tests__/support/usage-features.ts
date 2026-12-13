/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { TOPICS } from '@/telemetry';

// The checks of a recorded event's values (`usage-actions.ts`), and the events P08 ticket 21 adds.

export type Check = (value: unknown) => boolean;
type Checks = Readonly<Record<string, Check>>;
export const oneOf =
  (...words: string[]): Check =>
  (value) =>
    typeof value === 'string' && words.includes(value);
export const shaped =
  (pattern: RegExp): Check =>
  (value) =>
    typeof value === 'string' && pattern.test(value);

export const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;
export const COUNT: Check = (value) => typeof value === 'number' && Number.isInteger(value) && value >= 0;
export const FLAG: Check = (value) => typeof value === 'boolean';
export const ENTRY = oneOf(
  'assistant',
  'push',
  'invite_link',
  'guide',
  'map',
  'party_board',
  'events',
  'today',
  'me',
  'unknown',
);

// What ticket 21 adds, each behind its gate of `POLICY`: an answer's topic and shape, a Quest's change, the tabs'
// presses, the Tour, and the two measures.
const TOPIC = oneOf(...TOPICS);
const TOPIC_LIST: Check = (value) => Array.isArray(value) && value.length > 0 && value.every((word) => TOPIC(word));
export const TOPICS_OF = { topic: TOPIC, topics: TOPIC_LIST };
export const FACTS = {
  plans_offered: COUNT,
  people: COUNT,
  with_friends: FLAG,
  no_plan: oneOf('no_menu', 'no_shared_time', 'no_fit'),
  refusal_kind: shaped(/^[a-z]+(?:-[a-z]+)*$/u),
};
const NOTICE = oneOf('invitation', 'join_request', 'holder_note', 'party_news', 'other', 'friend_request');
const change = (flow: Checks): Checks => ({
  ...flow,
  origin_topic: TOPIC,
  change: oneOf(
    'done',
    'undone',
    'settings',
    'step_added',
    'step_edited',
    'step_cancelled',
    'replanned',
    'left',
    'ended',
    'member_removed',
    'handed_over',
  ),
});
const TOUR_TAB = oneOf('party', 'events', 'today', 'me');
const MAP_THING = oneOf(
  'global_event',
  'place_group',
  'party',
  'shared_quest',
  'friend',
  'party_member',
  'dining',
  'shuttle_stop',
  'shuttle_vehicle',
  'study',
  'invitation',
  'made_quest',
  'class',
  'me',
  'building',
);

// The events of ticket 21, with what an action's event carries as `usage-actions.ts` has it.
export function featureEvents({
  flow,
  took,
  answered,
  failure,
}: {
  flow: Checks;
  took: Checks;
  answered: Checks;
  failure: Checks;
}): Readonly<Record<string, Checks>> {
  const changed = change(flow);
  return {
    quest_change_requested: changed,
    quest_change_completed: { ...changed, ...took, ...answered },
    quest_change_failed: { ...changed, ...took, ...answered, ...failure },
    notice_pressed: { kind: NOTICE },
    event_starred: { on: FLAG },
    events_filter_chosen: { filter: oneOf('all', 'today', 'week', 'recruiting', 'starred_on', 'starred_off') },
    event_party_pressed: { what: oneOf('find', 'make', 'own') },
    party_post_viewed: {
      how: oneOf('sheet', 'screen'),
      entry: ENTRY,
      viewer: oneOf('leader', 'member', 'asked', 'none'),
    },
    party_form_opened: { mode: oneOf('new', 'edit', 'event'), entry: ENTRY },
    today_pressed: { what: oneOf('quest_row', 'class_row', 'booking', 'booking_act', 'all_notices') },
    map_marker_pressed: { what: MAP_THING },
    tour_started: { how: oneOf('first_offer', 'resume', 'replay'), chapter: COUNT },
    tour_step_reached: { chapter: COUNT, step: COUNT, replay: FLAG },
    tour_ended: { how: oneOf('finished', 'skipped', 'stopped'), replay: FLAG, chapter: COUNT, step: COUNT },
    tab_tour_shown: { tab: TOUR_TAB, step: COUNT },
    tab_tour_ended: { tab: TOUR_TAB, step: COUNT },
    app_start_measured: { ms: COUNT },
    map_ready_measured: { ms: COUNT },
  };
}
