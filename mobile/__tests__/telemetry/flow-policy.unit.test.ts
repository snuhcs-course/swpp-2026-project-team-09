/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { call } from '@/api/server/http';
import { importSent } from '@/features/timetable-ocr/import-usage';
import {
  actionPressed,
  forgetUser,
  newConversation,
  ORIGIN_MS,
  POLICY,
  type ReplyShape,
  seatBooking,
  trackAction,
  trackReply,
} from '@/telemetry';
import { tabSeen } from '@/telemetry/flows';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// The flow id of the actions that had none before P08 ticket 19, a friendship and a timetable import. The privacy
// policy names a flow number for a conversation and what starts from its answers only, so
// `POLICY.flowOutsideAssistant` is off: they have no `context_id` on their events and send no X-Context-Id. `entry`
// stays. A 파티, a plan or a seat's booking from no answer is unchanged from main: a fresh `context_id`, on its events
// and its request. What the gate turns on is in entries.unit.test.ts.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;
const anything = (value: unknown): value is unknown => value !== undefined;
const PLAN: ReplyShape = { answer_kind: 'plan', has_action: true, steps: 0 };
const A_UUID: unknown = expect.stringMatching(UUID);

let client: FakeClient;
// Each request's path with its X-Context-Id.
let requests: [path: string, contextId: string | null][];
let now = Date.now();

beforeEach(() => {
  now += 10 * ORIGIN_MS;
  jest.spyOn(Date, 'now').mockImplementation(() => now);
  client = startUsage();
  newConversation();
  // No origin and no notification of an earlier test is kept.
  seatBooking().booked();
  tabSeen('/today');
  tabSeen('/main');
  client.queue = [];
  requests = [];
  globalThis.fetch = jest.fn((url: RequestInfo | URL, init?: RequestInit) => {
    const address = typeof url === 'string' ? url : url instanceof URL ? url.href : url.url;
    requests.push([new URL(address).pathname, new Headers(init?.headers).get('X-Context-Id')]);
    return Promise.resolve(new Response('{}', { status: 200 }));
  });
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  globalThis.fetch = realFetch;
  jest.restoreAllMocks();
});

const join = (): Promise<unknown> =>
  trackAction({ action: 'party_join', how: 'joined_directly' }, () => call('POST', '/quests/1/join', anything));

const befriend = (): Promise<unknown> =>
  trackAction({ action: 'friendship_creation', how: 'request_accepted' }, () =>
    call('POST', '/friends/requests/1', anything),
  );

async function ask(): Promise<void> {
  await trackReply(
    () => PLAN,
    () => call('POST', '/assistant/messages', anything),
  );
}

it('the gate is off', () => {
  expect(POLICY.flowOutsideAssistant).toBe(false);
});

describe('while the policy names a flow for the Assistant only', () => {
  it('a friendship has the tab as its entry, and no context_id on its events or its request', async () => {
    tabSeen('/me');
    await befriend();

    const [requested] = sentOf(client, 'friendship_creation_requested');
    expect(requested).toEqual({ how: 'request_accepted', entry: 'me' });
    expect(sentOf(client, 'friendship_creation_completed')).toEqual([requested]);
    expect(requests).toEqual([['/friends/requests/1', null]]);
  });

  it('a timetable import has none either', async () => {
    tabSeen('/me');
    const sent = importSent();
    await sent.sending(() => call('POST', '/timetable/readings', anything));
    sent.read({ kind: 'none', reason: 'no-hours' }, null, null);

    expect(sentOf(client, 'timetable_import_requested')).toEqual([{ entry: 'me' }]);
    expect(sentOf(client, 'timetable_import_completed')[0]).not.toHaveProperty('context_id');
    expect(requests).toEqual([['/timetable/readings', null]]);
  });

  it('a 파티 made from the tab is unchanged from main: origin none and a fresh context_id, on every stage and the request', async () => {
    await trackAction({ action: 'party_creation', visibility: 'private' }, () => call('POST', '/quests/own', anything));

    const [requested] = sentOf(client, 'party_creation_requested');
    expect(requested).toEqual({ visibility: 'private', origin: 'none', context_id: A_UUID, entry: 'map' });
    expect(sentOf(client, 'party_creation_completed')).toEqual([requested]);
    expect(requests).toEqual([['/quests/own', requested?.context_id]]);
  });

  it("a 파티 joined from the tab has a context_id of its own, and one from an answer the conversation's", async () => {
    await join();
    await ask();
    actionPressed('join');
    await join();

    const [fromTab, fromAnswer] = sentOf(client, 'party_join_requested');
    expect(fromTab).toMatchObject({ origin: 'none', context_id: A_UUID });
    expect(fromAnswer).toMatchObject({ origin: 'plan', entry: 'assistant', context_id: A_UUID });
    expect(fromAnswer?.context_id).not.toBe(fromTab?.context_id);
    expect(requests.filter(([path]) => path === '/quests/1/join').map(([, context]) => context)).toEqual([
      fromTab?.context_id,
      fromAnswer?.context_id,
    ]);
  });
});
