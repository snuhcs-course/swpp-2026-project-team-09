/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import { call } from '@/api/server/http';
import { allowUsage, forgetUser, POLICY, trackAction } from '@/telemetry';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// What a request to the main server carries of the usage data, and what it reads back (P08 ticket 19): X-Session-Id
// and X-App-Release (when the build has a Release) while events are sent, X-Context-Id inside an action; and
// the answer's X-Request-Id, which goes on an event only once the privacy policy names it (`POLICY.requestId`). A
// main server that gives no X-Request-Id, and one that ignores the headers, are answered as before.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const REQUEST_ID = 'c0ffee00-0000-4000-8000-000000000001';
const anything = (value: unknown): value is unknown => value !== undefined;

let client: FakeClient;
let sent: Headers[];

// Answers every request with the status, and the main server's X-Request-Id when it gives one.
function answering(status: number, requestId: string | null = REQUEST_ID, body = '{}'): void {
  globalThis.fetch = jest.fn((_url: RequestInfo | URL, init?: RequestInit) => {
    sent.push(new Headers(init?.headers));
    const headers = requestId === null ? undefined : { 'X-Request-Id': requestId };
    return Promise.resolve(new Response(body, { status, headers }));
  });
}

beforeEach(() => {
  client = startUsage();
  sent = [];
  answering(200);
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  POLICY.requestId = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  delete process.env.EXPO_PUBLIC_RELEASE_TAG;
  globalThis.fetch = realFetch;
});

const join = (): Promise<unknown> =>
  trackAction({ action: 'party_join', how: 'joined_directly' }, () => call('POST', '/quests/1/join', anything));

describe('every request', () => {
  it("carries the usage data's session, the same as the events', and the Release", async () => {
    process.env.EXPO_PUBLIC_RELEASE_TAG = 'snunow/app/26.12.06-1';

    await call('GET', '/quests', anything);
    await join();

    expect(sent.map((headers) => headers.get('X-Session-Id'))).toEqual([client.heldSession(), client.heldSession()]);
    expect(sent.map((headers) => headers.get('X-App-Release'))).toEqual([
      'snunow/app/26.12.06-1',
      'snunow/app/26.12.06-1',
    ]);
    const requested = recorded(client).find(({ event }) => event === 'party_join_requested');
    expect(requested?.properties.session_id).toBe(client.heldSession());
    // Only the action's request is in a flow.
    expect(sent.map((headers) => headers.get('X-Context-Id'))).toEqual([null, requested?.properties.context_id]);
  });

  it('of a build without a Release carries no X-App-Release', async () => {
    await call('GET', '/quests', anything);

    expect(sent[0]?.has('X-App-Release')).toBe(false);
  });

  it("keeps the caller's own headers", async () => {
    await call('POST', '/quests/own', anything, { headers: { 'Idempotency-Key': 'key-1' }, body: {} });

    expect(sent[0]?.get('Idempotency-Key')).toBe('key-1');
    expect(sent[0]?.get('X-Session-Id')).toBe(client.heldSession());
  });
});

describe('a request of a User who did not choose usage data, and a request beside the SDK', () => {
  it('carries neither the session nor the Release', async () => {
    process.env.EXPO_PUBLIC_RELEASE_TAG = 'snunow/app/26.12.06-1';
    allowUsage(false);

    await call('GET', '/quests', anything);
    await join();

    for (const headers of sent) {
      expect(headers.has('X-Session-Id')).toBe(false);
      expect(headers.has('X-App-Release')).toBe(false);
    }
    // As before ticket 19: an action's request names its flow whatever the choice (P08 ticket 18).
    expect(sent.map((headers) => headers.has('X-Context-Id'))).toEqual([false, true]);
  });

  it('does not ask the SDK for the session, which would count as activity', async () => {
    const asked = jest.spyOn(client, 'getSessionId');

    await call('GET', '/quests', anything);
    await call('GET', '/quests', anything);

    expect(sent.map((headers) => headers.get('X-Session-Id'))).toEqual([client.heldSession(), client.heldSession()]);
    expect(asked).not.toHaveBeenCalled();
    asked.mockRestore();
  });
});

describe("the main server's X-Request-Id", () => {
  it('is kept on the refusal the request throws', async () => {
    answering(409, REQUEST_ID, '{"code":"QUEST_FULL"}');

    const error: unknown = await call('POST', '/quests/1/join', anything).catch((thrown: unknown) => thrown);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: 'QUEST_FULL', requestId: REQUEST_ID });
  });

  it('is on no event while the policy does not name it', async () => {
    await join();
    answering(409, REQUEST_ID, '{"code":"QUEST_FULL"}');
    await join().catch(() => null);

    for (const { properties } of recorded(client)) {
      expect(properties).not.toHaveProperty('request_id');
    }
  });

  it('once the policy names it, is on _completed, on _failed and on api_request_failed, and not on _requested', async () => {
    POLICY.requestId = true;

    await join();
    answering(409, 'C0FFEE00-0000-4000-8000-000000000002', '{"code":"QUEST_FULL"}');
    await join().catch(() => null);

    expect(sentOf(client, 'party_join_requested').map((properties) => 'request_id' in properties)).toEqual([
      false,
      false,
    ]);
    expect(sentOf(client, 'party_join_completed')).toEqual([expect.objectContaining({ request_id: REQUEST_ID })]);
    const second = 'c0ffee00-0000-4000-8000-000000000002';
    expect(sentOf(client, 'party_join_failed')).toEqual([expect.objectContaining({ request_id: second })]);
    expect(sentOf(client, 'api_request_failed')).toEqual([
      { route: '/quests/:id/join', method: 'POST', reason: 'refused', request_id: second },
    ]);
  });
});

describe("a main server's X-Request-Id that is missing or malformed", () => {
  it.each([
    ['a main server that gives none', null],
    ['one that is no UUID', 'request 1; DROP TABLE'],
  ])('of %s is on no event, and the action goes on', async (_case, requestId) => {
    POLICY.requestId = true;
    answering(200, requestId);

    await expect(join()).resolves.toEqual({});

    expect(sentOf(client, 'party_join_completed')).toHaveLength(1);
    expect(sentOf(client, 'party_join_completed')[0]).not.toHaveProperty('request_id');
  });

  it('is not there for a request nothing answered', async () => {
    POLICY.requestId = true;
    globalThis.fetch = jest.fn(() => Promise.reject(new TypeError('Network request failed')));

    await join().catch(() => null);

    expect(sentOf(client, 'party_join_failed')).toEqual([expect.objectContaining({ reason: 'network' })]);
    expect(sentOf(client, 'party_join_failed')[0]).not.toHaveProperty('request_id');
  });
});
