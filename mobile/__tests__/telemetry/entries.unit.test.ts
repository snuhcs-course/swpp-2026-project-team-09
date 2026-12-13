/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { call } from '@/api/server/http';
import { importSent } from '@/features/timetable-ocr/import-usage';
import {
  actionPressed,
  arrivedBy,
  forgetUser,
  newConversation,
  ORIGIN_MS,
  POLICY,
  type ReplyShape,
  seatBooking,
  trackAction,
  trackAnswer,
  trackReply,
} from '@/telemetry';
import { ARRIVAL_SETTLE_MS, tabSeen } from '@/telemetry/flows';
import type { FakeClient } from '../support/posthog';
import { entryEvents, outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// Where an action began, and a flow for every action (P08 ticket 19): `entry` is the answer's button, the caller's
// word, a tapped notification or the tab; a friendship and a timetable import have a `context_id` of their own, sent
// as X-Context-Id; a kept origin no action took sends one `assistant_origin_dropped`; and a recalculated answer has
// its own three stages.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;
const anything = (value: unknown): value is unknown => value !== undefined;
const PLAN: ReplyShape = { answer_kind: 'plan', has_action: true, steps: 0 };
const A_UUID: unknown = expect.stringMatching(UUID);
const A_NUMBER: unknown = expect.any(Number);

let client: FakeClient;
// Each request's path with its X-Context-Id.
let requests: [path: string, contextId: string | null][];
// A clock the test moves, so that no tab change of an earlier test is taken for this one's.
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
  POLICY.flowOutsideAssistant = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  globalThis.fetch = realFetch;
  jest.restoreAllMocks();
});

const join = (): Promise<unknown> =>
  trackAction({ action: 'party_join', how: 'joined_directly' }, () => call('POST', '/quests/1/join', anything));

async function ask(): Promise<void> {
  await trackReply(
    () => PLAN,
    () => call('POST', '/assistant/messages', anything),
  );
}

describe('entry', () => {
  it.each([
    ['/main', 'map'],
    ['/party', 'party_board'],
    ['/events', 'events'],
    ['/today', 'today'],
    ['/me', 'me'],
  ])('is the tab the action started under: %s → %s, on every stage', async (tab, entry) => {
    tabSeen(tab);
    await join();

    expect(entryEvents(client)).toEqual([
      ['party_join_requested', entry],
      ['party_join_completed', entry],
    ]);
  });

  it('stays the tab under a screen that is no tab', async () => {
    tabSeen('/party');
    tabSeen('/room/[questId]');
    await join();

    expect(entryEvents(client)[0]).toEqual(['party_join_requested', 'party_board']);
  });

  it('is assistant for an action a button under an answer started, whatever its caller says, with origin as before', async () => {
    await ask();
    actionPressed('create');
    await trackAction({ action: 'party_creation', visibility: 'private', entry: 'guide' }, () =>
      call('POST', '/plans', anything),
    );

    expect(sentOf(client, 'party_creation_requested')).toEqual([
      expect.objectContaining({ origin: 'plan', turns: 1, entry: 'assistant' }),
    ]);
  });
});

describe('entry, by what the caller says and by a tapped notification', () => {
  it("is the caller's word for an action from no answer: a guide, a Plan of the Assistant's", async () => {
    await trackAction({ action: 'solo_plan_creation', entry: 'guide' }, () => call('POST', '/quests/own', anything));
    await trackAction({ action: 'solo_plan_creation', entry: 'assistant' }, () => call('POST', '/plans', anything));

    expect(entryEvents(client).map(([, entry]) => entry)).toEqual(['guide', 'guide', 'assistant', 'assistant']);
    expect(sentOf(client, 'solo_plan_creation_requested').map(({ origin }) => origin)).toEqual(['none', 'none']);
  });

  it("is assistant for a seat's booking, also once its button's origin has gone", () => {
    seatBooking().booked();

    expect(entryEvents(client)).toEqual([
      ['seat_booking_requested', 'assistant'],
      ['seat_booking_completed', 'assistant'],
    ]);
  });

  it('is push for the first action after a tapped notification, and the tab again for the next', async () => {
    tabSeen('/party');
    arrivedBy('push');
    tabSeen('/room/[questId]');
    await join();
    await join();

    expect(entryEvents(client).map(([, entry]) => entry)).toEqual(['push', 'push', 'party_board', 'party_board']);
  });

  it('keeps a notification through the tab it opens itself, and forgets it at a later change of tab', async () => {
    arrivedBy('push');
    now += ARRIVAL_SETTLE_MS;
    tabSeen('/party');
    await join();

    arrivedBy('push');
    now += ARRIVAL_SETTLE_MS + 1;
    tabSeen('/events');
    await join();

    expect(entryEvents(client).map(([, entry]) => entry)).toEqual(['push', 'push', 'events', 'events']);
  });

  it('forgets a notification after 10 minutes', async () => {
    arrivedBy('push');
    now += ORIGIN_MS + 1;
    await join();

    expect(entryEvents(client)[0]).toEqual(['party_join_requested', 'map']);
  });
});

const befriend = (how: 'request_accepted' | 'invite_link_accepted', entry?: 'invite_link'): Promise<unknown> =>
  trackAction({ action: 'friendship_creation', how, entry }, () => call('POST', '/friends/requests/1', anything));

describe('a friendship', () => {
  it('once the policy names it, has a context_id of its own on every stage, sent as X-Context-Id', async () => {
    POLICY.flowOutsideAssistant = true;
    tabSeen('/me');
    await befriend('request_accepted');

    const [requested] = sentOf(client, 'friendship_creation_requested');
    expect(requested).toEqual({ how: 'request_accepted', context_id: A_UUID, entry: 'me' });
    expect(sentOf(client, 'friendship_creation_completed')).toEqual([requested]);
    expect(requests).toEqual([['/friends/requests/1', requested?.context_id]]);
  });

  it('by an invite link began from the link, and a failed one keeps its context', async () => {
    globalThis.fetch = jest.fn(() => Promise.resolve(new Response('{"code":"LINK_USED"}', { status: 409 })));
    await befriend('invite_link_accepted', 'invite_link').catch(() => null);

    const [requested] = sentOf(client, 'friendship_creation_requested');
    expect(requested).toMatchObject({ how: 'invite_link_accepted', entry: 'invite_link' });
    expect(sentOf(client, 'friendship_creation_failed')).toEqual([
      { ...requested, reason: 'refused', code: 'LINK_USED' },
    ]);
  });

  it("leaves an answer's kept origin for the action it was pressed for", async () => {
    await ask();
    actionPressed('join');
    await befriend('request_accepted');
    await join();

    expect(sentOf(client, 'friendship_creation_requested')[0]).not.toHaveProperty('origin');
    expect(sentOf(client, 'party_join_requested')).toEqual([expect.objectContaining({ origin: 'plan' })]);
    expect(sentOf(client, 'assistant_origin_dropped')).toEqual([]);
  });
});

describe('a timetable import', () => {
  it('once the policy names it, has a context_id of its own, and its request carries the context', async () => {
    POLICY.flowOutsideAssistant = true;
    tabSeen('/me');
    const sent = importSent();
    await sent.sending(() => call('POST', '/timetable/readings', anything));
    sent.read({ kind: 'none', reason: 'no-hours' }, null, null);

    const [requested] = sentOf(client, 'timetable_import_requested');
    expect(requested).toEqual({ context_id: A_UUID, entry: 'me' });
    expect(sentOf(client, 'timetable_import_completed')).toEqual([expect.objectContaining(requested ?? {})]);
    expect(requests).toEqual([['/timetable/readings', requested?.context_id]]);
  });

  it('that failed keeps them', () => {
    const sent = importSent();
    sent.failed(new Error('boom'));

    expect(sentOf(client, 'timetable_import_failed')).toEqual([
      expect.objectContaining({ ...sentOf(client, 'timetable_import_requested')[0], reason: 'server_error' }),
    ]);
  });
});

describe('assistant_origin_dropped', () => {
  it('is sent once with tab_changed when another tab opens before any action', async () => {
    await ask();
    actionPressed('create');
    tabSeen('/party');
    tabSeen('/events');
    await join();

    const [turn] = sentOf(client, 'assistant_reply_requested');
    expect(sentOf(client, 'assistant_origin_dropped')).toEqual([
      { context_id: turn?.context_id, turns: 1, origin: 'plan', reason: 'tab_changed' },
    ]);
    expect(sentOf(client, 'party_join_requested')).toEqual([expect.objectContaining({ origin: 'none' })]);
  });

  it('is sent with expired when the next action starts after the 10 minutes', async () => {
    await ask();
    actionPressed('join');
    now += ORIGIN_MS + 1;
    await join();

    expect(sentOf(client, 'assistant_origin_dropped')).toEqual([
      expect.objectContaining({ origin: 'plan', reason: 'expired' }),
    ]);
  });

  it('is sent with expired when a tab opens after the 10 minutes', async () => {
    await ask();
    actionPressed('join');
    now += ORIGIN_MS + 1;
    tabSeen('/me');

    expect(sentOf(client, 'assistant_origin_dropped').map(({ reason }) => reason)).toEqual(['expired']);
  });

  it('is not sent for an origin an action took, nor at a change of tab with none kept', async () => {
    await ask();
    actionPressed('join');
    await join();
    tabSeen('/party');

    expect(sentOf(client, 'assistant_origin_dropped')).toEqual([]);
  });
});

describe('a recalculated answer', () => {
  it("sends its three stages with the conversation's context_id and turn, and carries the context", async () => {
    await ask();
    await trackAnswer(() => call('POST', '/assistant/answers', anything));

    const [turn] = sentOf(client, 'assistant_reply_requested');
    expect(sentOf(client, 'assistant_answer_requested')).toEqual([turn]);
    expect(sentOf(client, 'assistant_answer_completed')).toEqual([{ ...turn, duration_ms: A_NUMBER }]);
    expect(requests.at(-1)).toEqual(['/assistant/answers', turn?.context_id]);
    // It is no question: the next one is turn 2.
    await ask();
    expect(sentOf(client, 'assistant_reply_requested').map((sent) => sent.turn)).toEqual([1, 2]);
  });

  it('that the main server refused sends _failed with why, and throws the refusal on', async () => {
    globalThis.fetch = jest.fn(() => Promise.resolve(new Response('{"code":"PLAN_CHANGED"}', { status: 409 })));

    await expect(trackAnswer(() => call('POST', '/assistant/answers', anything))).rejects.toMatchObject({
      status: 409,
    });

    expect(sentOf(client, 'assistant_answer_failed')).toEqual([
      expect.objectContaining({ reason: 'refused', code: 'PLAN_CHANGED', duration_ms: A_NUMBER }),
    ]);
  });
});
