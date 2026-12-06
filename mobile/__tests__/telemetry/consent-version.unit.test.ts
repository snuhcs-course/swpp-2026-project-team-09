/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { setPracticeOn } from '@/api/practice-on';
import { call } from '@/api/server/http';
import {
  actionPressed,
  allowUsage,
  forgetUser,
  newConversation,
  noteEventStarred,
  noteNoticePressed,
  notePostViewed,
  noteTourMove,
  ORIGIN_MS,
  POLICY,
  pushIdOf,
  type ReplyShape,
  seatBooking,
  track,
  trackAction,
  trackQuestChange,
  trackReply,
} from '@/telemetry';
import { tabSeen } from '@/telemetry/flows';
import { gatesAsShipped, gatesOff, POLICY_VERSION } from '../support/policy-gates';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// The consent-version rule (P08 ticket 22; `released` in `usage.ts`), with the gates as the code ships them: a gate's
// values wait for a User whose copy of the consent holds the version of the documents that names them. A User whose
// copy holds version 2 sends exactly what the main line sends, and a User who did not choose usage data nothing. The
// two gates split off for a value the privacy policy does not name (`answerDetail`, `questMembers`) are here too.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const anything = (value: unknown): value is unknown => value !== undefined;
const PUSH_ID = 'c0ffee00-0000-4000-8000-000000000022';
const HELD = new Set(['topics', 'no_plan', 'refusal_kind']);
const MEAL: ReplyShape = {
  answer_kind: 'plan',
  has_action: true,
  steps: 0,
  topic: 'meal',
  topics: ['meal', 'library_seat'],
  facts: { plans_offered: 3, people: 2, with_friends: true, no_plan: 'no_fit', refusal_kind: 'vague' },
};

let client: FakeClient;
let requests: [path: string, contextId: string | null][];
let now = Date.now();

// A start with nothing kept of what was sent or asked before.
function startOver(): void {
  newConversation();
  seatBooking().booked();
  tabSeen('/today');
  tabSeen('/main');
  client.queue = [];
  client.sent.length = 0;
  requests = [];
}

beforeEach(() => {
  now += 10 * ORIGIN_MS;
  jest.spyOn(Date, 'now').mockImplementation(() => now);
  client = startUsage();
  globalThis.fetch = jest.fn((url: RequestInfo | URL, init?: RequestInit) => {
    const address = typeof url === 'string' ? url : url instanceof URL ? url.href : url.url;
    requests.push([new URL(address).pathname, new Headers(init?.headers).get('X-Context-Id')]);
    return Promise.resolve(new Response('{}', { status: 200 }));
  });
  startOver();
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  gatesOff();
  setPracticeOn(false);
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  globalThis.fetch = realFetch;
  jest.restoreAllMocks();
});

const ask = (): Promise<unknown> =>
  trackReply(
    () => MEAL,
    () => call('POST', '/assistant/messages', anything),
  );
const save = (): Promise<unknown> =>
  trackAction({ action: 'solo_plan_creation' }, () => call('POST', '/quests/own', anything));
const markDone = (): Promise<unknown> => trackQuestChange('done', '1', () => call('PUT', '/quests/1/done', anything));
const remove = (): Promise<unknown> =>
  trackQuestChange('member_removed', '1', () => call('DELETE', '/quests/1/holders/2', anything));
const handOver = (): Promise<unknown> =>
  trackQuestChange('handed_over', '1', () => call('PUT', '/quests/1/leader', anything));

// What the gates hold, once each, in the Tour's Practice.
async function useTheApp(): Promise<void> {
  setPracticeOn(true);
  await ask();
  actionPressed('save', undefined, 'meal');
  await save();
  await markDone();
  await remove();
  noteEventStarred(true);
  notePostViewed('sheet', 'none');
  noteNoticePressed('invitation');
  noteTourMove({ kind: 'idle' }, { kind: 'running', at: { chapter: 0, step: 0 }, replay: true });
  track('push_opened', { kind: 'invitation', ...pushIdOf(PUSH_ID) });
  setPracticeOn(false);
}

const shape = (): [string, string[]][] =>
  recorded(client).map(({ event, properties }) => [event, Object.keys(properties).toSorted()]);
const flows = (): [string, boolean][] => requests.map(([path, contextId]) => [path, contextId !== null]);
const names = (): string[] => recorded(client).flatMap(({ properties }) => Object.keys(properties));

describe('the gates as shipped, by the version of the consent', () => {
  it("a User whose consent is version 2 sends exactly the main line's events and properties", async () => {
    await useTheApp();
    const main = { sent: shape(), flows: flows() };
    startOver();

    gatesAsShipped();
    allowUsage(true, POLICY_VERSION - 1);
    await useTheApp();

    expect(main.sent.map(([event]) => event)).toEqual([
      'assistant_reply_requested',
      'assistant_reply_completed',
      'assistant_action_pressed',
      'solo_plan_creation_requested',
      'solo_plan_creation_completed',
      'push_opened',
    ]);
    expect(shape()).toEqual(main.sent);
    expect(flows()).toEqual(main.flows);
    expect(pushIdOf(PUSH_ID)).toEqual({});
  });

  it('a User whose consent is version 3 sends what the gates hold, each event of the Practice marked', async () => {
    gatesAsShipped();
    await useTheApp();

    expect(client.events()).toEqual(
      expect.arrayContaining([
        'quest_change_requested',
        'quest_change_completed',
        'event_starred',
        'party_post_viewed',
        'notice_pressed',
        'tour_started',
      ]),
    );
    expect(sentOf(client, 'assistant_reply_completed')[0]).toMatchObject({ topic: 'meal', plans_offered: 3 });
    expect(sentOf(client, 'solo_plan_creation_completed')[0]).toMatchObject({ duration_ms: 0 });
    expect(sentOf(client, 'push_opened')[0]).toMatchObject({ kind: 'invitation', push_id: PUSH_ID });
    expect(flows()).toContainEqual(['/quests/1/done', true]);
    // Every event, whatever it is: none sent in the Practice goes without the mark, and none after it carries it.
    expect(recorded(client).filter(({ properties }) => properties.practice !== true)).toEqual([]);
    track('friend_panel_opened');
    expect(recorded(client).at(-1)?.properties).not.toHaveProperty('practice');
    // What the privacy policy does not name stays held: an answer's other topics and words, a member removed.
    expect(names().filter((name) => HELD.has(name))).toEqual([]);
    expect(sentOf(client, 'quest_change_requested').map(({ change }) => change)).toEqual(['done']);
  });
});

describe('the gates as shipped, for the other copies of the consent', () => {
  it('a later version of the documents releases them too, and a copy with no version does not', async () => {
    gatesAsShipped();
    allowUsage(true, POLICY_VERSION + 1);
    await markDone();
    expect(sentOf(client, 'quest_change_completed')).toHaveLength(1);

    allowUsage(true);
    await markDone();
    expect(sentOf(client, 'quest_change_completed')).toHaveLength(1);
  });

  it('a User who did not choose usage data sends nothing, whatever the version', async () => {
    gatesAsShipped();
    allowUsage(false, POLICY_VERSION);
    await useTheApp();

    expect(recorded(client)).toEqual([]);
    // As on the main line, the reply's and the plan's requests name a flow whatever the choice; a Quest's change,
    // which had none there, has none.
    expect(flows()).toEqual([
      ['/assistant/messages', true],
      ['/quests/own', true],
      ['/quests/1/done', false],
      ['/quests/1/holders/2', false],
    ]);
  });
});

describe('the two gates held for a value the privacy policy does not name', () => {
  it('answerDetail adds every topic of an answer and its two words, and nothing without answerTopic', async () => {
    POLICY.answerDetail = true;
    await ask();
    expect(names().filter((name) => HELD.has(name))).toEqual([]);

    POLICY.answerTopic = true;
    await ask();
    actionPressed('save', undefined, 'meal');

    expect(sentOf(client, 'assistant_reply_completed')[1]).toMatchObject({
      topic: 'meal',
      topics: ['meal', 'library_seat'],
      no_plan: 'no_fit',
      refusal_kind: 'vague',
    });
    expect(sentOf(client, 'assistant_action_pressed')[0]).toMatchObject({ topics: ['meal', 'library_seat'] });
  });

  it('questMembers holds a member removed and a Quest handed over while it is off, outside any flow', async () => {
    POLICY.questLifecycle = true;
    await remove();
    await handOver();
    await markDone();

    expect(sentOf(client, 'quest_change_requested').map(({ change }) => change)).toEqual(['done']);
    expect(flows()).toEqual([
      ['/quests/1/holders/2', false],
      ['/quests/1/leader', false],
      ['/quests/1/done', true],
    ]);
  });

  it('questMembers sends them once it is on with questLifecycle, and not on its own', async () => {
    POLICY.questMembers = true;
    await remove();
    expect(recorded(client)).toEqual([]);

    POLICY.questLifecycle = true;
    await remove();
    await handOver();

    expect(sentOf(client, 'quest_change_completed').map(({ change }) => change)).toEqual([
      'member_removed',
      'handed_over',
    ]);
  });
});
