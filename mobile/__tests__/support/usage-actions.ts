/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { allowUsage, GUIDE_KEYS, identifyUser, TOPICS } from '@/telemetry';
import { type Check, COUNT, ENTRY, FACTS, featureEvents, FLAG, oneOf, shaped, TOPICS_OF, UUID } from './usage-features';
import type { Captured, FakeClient } from './posthog';
import { fakePostHog } from './posthog';
import { POLICY_VERSION } from './policy-gates';

// The usage data's events as the app's own code sends them, for the tests of the five actions and of
// `api_request_failed` (P08 ticket 13): sending started as a sign-in does it, the events read back without the six
// common properties, and the check that every recorded event holds only what the registry lets it.

export const USAGE_TOKEN = 'phc_test';
export const USAGE_USER = '0193a5c1-0000-7000-8000-000000000001';

// The properties every event carries: the build's six, and the envelope's four (P08 ticket 19).
const COMMON = new Set([
  'source',
  'app_version',
  'release_tag',
  'release_commit',
  'runtime_version',
  'platform',
  'ota_update_id',
  'schema_version',
  'session_id',
  'screen',
  'practice',
]);

// Each event of the registry (`src/telemetry/events.ts`) with the properties it may carry, and the fixed words each
// may hold. A `route` is checked by its shape, a main server's `code` by its, the rest by their words.
const REASONS = ['network', 'timeout', 'server_error', 'refused'];
const LIBRARY_CODES = ['seat_taken', 'not_allowed', 'session_ended', 'no_session'];
const ROUTE = /^(?:\/(?:[a-z][a-z-]*|:id))*\/?$/u;
const SERVER_CODE = /^[A-Z][A-Z\d_]*$/u;

const VISIBILITY = oneOf('public', 'private');
const JOIN_HOW = oneOf('invitation_accepted', 'joined_directly', 'request_accepted');
const FRIENDSHIP_HOW = oneOf('request_accepted', 'invite_link_accepted');
const REASON = oneOf(...REASONS);
const SERVER_FAILURE = { reason: REASON, code: shaped(SERVER_CODE) };
const LIBRARY_FAILURE = { reason: REASON, code: oneOf(...LIBRARY_CODES) };

const ANSWER_KIND = oneOf('plan', 'party', 'event', 'lookup', 'study', 'library', 'fresh_guide', 'text');
// A conversation's turn (P08 ticket 18), and the flow an action carries.
const TURN = { context_id: shaped(UUID), turn: COUNT };
// Where an action began (P08 ticket 19), and the main server's id of the request that answered.
const STARTED = { context_id: shaped(UUID), entry: ENTRY };
const ANSWERED = { request_id: shaped(UUID) };
const FLOW = {
  origin: oneOf('none', 'plan', 'party', 'event', 'lookup', 'study', 'library', 'fresh_guide', 'text'),
  origin_topic: oneOf(...TOPICS),
  turns: COUNT,
  ...STARTED,
};
const TOOK = { duration_ms: COUNT };

export const REGISTRY: Readonly<Record<string, Readonly<Record<string, Check>>>> = {
  ...featureEvents({ flow: FLOW, took: TOOK, answered: ANSWERED, failure: SERVER_FAILURE }),
  app_opened: {},
  screen_viewed: { route: shaped(ROUTE) },
  assistant_reply_requested: TURN,
  assistant_reply_completed: {
    ...TURN,
    ...TOOK,
    ...ANSWERED,
    answer_kind: ANSWER_KIND,
    has_action: FLAG,
    steps: COUNT,
    ...TOPICS_OF,
    ...FACTS,
  },
  assistant_reply_failed: { ...TURN, ...TOOK, ...ANSWERED, ...SERVER_FAILURE },
  assistant_answer_requested: TURN,
  assistant_answer_completed: { ...TURN, ...TOOK, ...ANSWERED },
  assistant_answer_failed: { ...TURN, ...TOOK, ...ANSWERED, ...SERVER_FAILURE },
  assistant_origin_dropped: {
    context_id: shaped(UUID),
    turns: COUNT,
    origin: ANSWER_KIND,
    origin_topic: oneOf(...TOPICS),
    reason: oneOf('expired', 'tab_changed'),
  },
  assistant_reply_cancelled: { ...TURN, how: oneOf('stopped', 'new_conversation', 'sent_again') },
  assistant_action_pressed: {
    ...TURN,
    button: oneOf('create', 'save', 'join', 'book', 'route'),
    answer_kind: ANSWER_KIND,
    ...TOPICS_OF,
  },
  party_creation_requested: { visibility: VISIBILITY, ...FLOW },
  party_creation_completed: { visibility: VISIBILITY, ...FLOW, ...ANSWERED, ...TOOK },
  party_creation_failed: { visibility: VISIBILITY, ...FLOW, ...ANSWERED, ...TOOK, ...SERVER_FAILURE },
  party_join_requested: { how: JOIN_HOW, ...FLOW },
  party_join_completed: { how: JOIN_HOW, ...FLOW, ...ANSWERED, ...TOOK },
  party_join_failed: { how: JOIN_HOW, ...FLOW, ...ANSWERED, ...TOOK, ...SERVER_FAILURE },
  solo_plan_creation_requested: FLOW,
  solo_plan_creation_completed: { ...FLOW, ...ANSWERED, ...TOOK },
  solo_plan_creation_failed: { ...FLOW, ...ANSWERED, ...TOOK, ...SERVER_FAILURE },
  friendship_creation_requested: { how: FRIENDSHIP_HOW, ...STARTED },
  friendship_creation_completed: { how: FRIENDSHIP_HOW, ...STARTED, ...ANSWERED, ...TOOK },
  friendship_creation_failed: { how: FRIENDSHIP_HOW, ...STARTED, ...ANSWERED, ...TOOK, ...SERVER_FAILURE },
  seat_booking_requested: FLOW,
  seat_booking_completed: { ...FLOW, ...TOOK },
  seat_booking_failed: { ...FLOW, ...TOOK, ...LIBRARY_FAILURE },
  friend_panel_opened: {},
  timetable_import_requested: STARTED,
  timetable_import_completed: {
    ...TOOK,
    ...STARTED,
    ...ANSWERED,
    classes_added: COUNT,
    left_out_unsure: COUNT,
    left_out_rule: COUNT,
    left_out_over_limit: COUNT,
  },
  timetable_import_failed: { ...TOOK, ...STARTED, ...ANSWERED, ...SERVER_FAILURE },
  timetable_class_added: { from_last_import: FLAG },
  timetable_class_changed: { from_last_import: FLAG },
  timetable_class_deleted: { from_last_import: FLAG },
  push_opened: {
    kind: oneOf('invitation', 'join_request', 'holder_note', 'party_news', 'other'),
    push_id: shaped(UUID),
  },
  assistant_opened: { how: oneOf('input_focused', 'sheet_raised') },
  onboarding_step: { step: oneOf('onboarding_form', 'interests', 'first_run_question', 'tab_tour'), skipped: FLAG },
  guide_viewed: { guide: oneOf('list', ...GUIDE_KEYS) },
  api_request_failed: {
    route: shaped(ROUTE),
    method: oneOf('GET', 'POST', 'PUT', 'PATCH', 'DELETE'),
    reason: REASON,
    ...ANSWERED,
  },
};

// What of a recorded event the registry does not allow, one line each: an event outside it, a property it does not
// list for the event, a value that is not one of its words, or a `code` on anything but `refused`. Empty when all is
// as the registry has it. PostHog's own `$identify` is the SDK's, and carries no properties of ours.
export function outsideRegistry(captured: readonly Captured[]): string[] {
  const wrong: string[] = [];
  for (const { event, properties } of captured) {
    if (event === '$identify') {
      continue;
    }
    const allowed = REGISTRY[event];
    if (allowed === undefined) {
      wrong.push(`${event}: not in the registry`);
      continue;
    }
    for (const [name, value] of Object.entries(properties)) {
      const check = allowed[name];
      if (COMMON.has(name)) {
        continue;
      }
      if (check === undefined) {
        wrong.push(`${event}: ${name} is not its property`);
      } else if (!check(value)) {
        wrong.push(`${event}: ${name} holds ${JSON.stringify(value)}`);
      }
    }
    if ('code' in properties && properties.reason !== 'refused') {
      wrong.push(`${event}: code without refused`);
    }
  }
  return wrong;
}

// Every event a client recorded, sent or still queued.
export function recorded(client: FakeClient): Captured[] {
  return [...client.sent, ...client.queue];
}

// The client the layer made last, which holds this test's events.
export function lastClient(): FakeClient {
  const client = fakePostHog().clients.at(-1);
  if (client === undefined) {
    throw new Error('The layer made no PostHog client');
  }
  return client;
}

// The events of reach (P08 ticket 18), which the main screen sends as it opens and as a test types into the AI input:
// none of an action's.
const REACH = new Set([
  '$identify',
  'app_opened',
  'screen_viewed',
  'assistant_opened',
  'friend_panel_opened',
  'onboarding_step',
  'guide_viewed',
]);

// The properties of the events of this name, in order, without the six common ones.
export function sentOf(client: FakeClient | null, name: string): Record<string, unknown>[] {
  return (client === null ? [] : recorded(client))
    .filter(({ event }) => event === name)
    .map(({ properties }) => Object.fromEntries(Object.entries(properties).filter(([key]) => !COMMON.has(key))));
}

// What ties a flow's events together (P08 ticket 18), left out by `actionEvents`: `flowEvents` reads it.
const FLOW_NAMES = new Set(['origin', 'origin_topic', 'context_id', 'turn', 'turns', 'duration_ms']);

// Where an action began and which request answered it (P08 ticket 19), left out by both: `entryEvents` reads them.
const TIE_NAMES = new Set(['entry', 'request_id']);

// The events of ticket 19 that are no stage of the five actions: a recalculated answer's, and a dropped origin's.
// `actionEvents` and `flowEvents` leave them out, as the tests of the actions were written before them; a test of
// theirs reads them with `sentOf`.
const BESIDE_ACTIONS = new Set([
  'assistant_answer_requested',
  'assistant_answer_completed',
  'assistant_answer_failed',
  'assistant_origin_dropped',
]);

// The events of the five actions and api_request_failed, each with its own properties only, in order, without what
// ties a flow together.
export function actionEvents(client: FakeClient): [string, Record<string, unknown>][] {
  return recorded(client)
    .filter(({ event }) => !REACH.has(event) && !BESIDE_ACTIONS.has(event))
    .map(({ event, properties }) => [
      event,
      Object.fromEntries(
        Object.entries(properties).filter(
          ([name]) => !COMMON.has(name) && !FLOW_NAMES.has(name) && !TIE_NAMES.has(name),
        ),
      ),
    ]);
}

// Each action event with where it began, in order: [event, entry].
export function entryEvents(client: FakeClient): [string, unknown][] {
  return recorded(client)
    .filter(({ properties }) => 'entry' in properties)
    .map(({ event, properties }) => [event, properties.entry]);
}

// The events with what ties their flow together only: `origin`, `context_id`, `turn`, `turns`.
export function flowEvents(client: FakeClient | null): [string, Record<string, unknown>][] {
  if (client === null) {
    return [];
  }
  return recorded(client)
    .filter(({ event }) => !REACH.has(event) && !BESIDE_ACTIONS.has(event))
    .map(({ event, properties }) => [
      event,
      Object.fromEntries(
        Object.entries(properties).filter(
          ([name]) => FLOW_NAMES.has(name) && name !== 'duration_ms' && name !== 'origin_topic',
        ),
      ),
    ]);
}

// Sending started as a sign-in starts it, for a User who chose usage data under the documents that name the gates'
// values (P08 ticket 22), so that a gate a test turns on releases them; gives the client with nothing recorded.
export function startUsage(): FakeClient {
  process.env.EXPO_PUBLIC_POSTHOG_TOKEN = USAGE_TOKEN;
  allowUsage(true, POLICY_VERSION);
  identifyUser(USAGE_USER);
  const client = lastClient();
  forgetRecorded(client);
  return client;
}

export function forgetRecorded(client: FakeClient): void {
  client.queue = [];
  client.sent.length = 0;
}

// The events of an action in an integration test: its stages, and the `api_request_failed` of its own request, by its
// scrubbed route. The others are left out: the main screen reads again at any moment, and the fake main server
// answers a route a test did not set with 404, as GET /parties/mine answers 404 NOT_IN_PARTY for a User in no Party.
export function eventsOfAction(client: FakeClient | null, route?: string): [string, Record<string, unknown>][] | null {
  if (client === null) {
    return null;
  }
  return actionEvents(client).filter(
    ([event, properties]) => event !== 'api_request_failed' || properties.route === route,
  );
}
