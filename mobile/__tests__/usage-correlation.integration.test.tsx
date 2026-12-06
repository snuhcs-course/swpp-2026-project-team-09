/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { MEAL_ANSWER_REPLY } from '@/api/mock/data/meal-answer';
import { PLAN_QUEST } from '@/api/mock/data/plan-quest';
import { CONSENT_VERSION } from '@/consent/kept-consent';
import { POLICY } from '@/telemetry';
import { POLICY_VERSION, policyNamedFrom } from './support/policy-gates';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen, tellScreens } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { type Captured, fakePostHog } from './support/posthog';
import { answerRecalculations } from './support/row-four';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';
import { outsideRegistry, recorded } from './support/usage-actions';
import { openWithUsage } from './support/usage-app';

// What ties the app's usage events to the main server's (P08 ticket 19), over the fake main server with the PostHog
// stand-in: a question, the button under its answer and the 파티 it makes are one flow in one session; every event
// carries the envelope; each request carries the session, and the flow's requests its context, in headers; a main
// server that answers no X-Request-Id and ignores the headers changes nothing; and the request's id goes on an event
// only once the privacy policy names it.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('./support/secure-store'));
jest.mock('socket.io-client', () => jest.requireActual<typeof FakeSocketModule>('./support/fake-socket'));

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;
const FLOW = [
  'assistant_reply_requested',
  'assistant_reply_completed',
  'assistant_action_pressed',
  'party_creation_requested',
  'party_creation_completed',
];

let server: FakeServer;

beforeEach(async () => {
  // The User agrees on the consent screen to the app's own version of the documents: the gates release their values
  // from that version here, whether it is 2 or 3 (P08 ticket 22).
  policyNamedFrom(CONSENT_VERSION);
  jest.useFakeTimers({ now: PHONE_NOW });
  // The root layout tells the layer each screen, as the app's own does.
  tellScreens(true);
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerRecalculations(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  policyNamedFrom(POLICY_VERSION);
  for (const client of fakePostHog().clients) {
    expect(outsideRegistry(recorded(client))).toEqual([]);
  }
  POLICY.requestId = false;
  tellScreens(false);
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  delete process.env.EXPO_PUBLIC_RELEASE_TAG;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// Asks the Assistant, presses "만들고 초대 보내기" under its answer, and gives the flow's events in order.
async function askAndMake(usage = true): Promise<Captured[]> {
  server.on('POST /assistant/messages', { status: 200, body: MEAL_ANSWER_REPLY });
  server.on('POST /plans', { status: 201, body: PLAN_QUEST });
  const { user, client } = await openWithUsage(server, null, usage);
  await user.type(screen.getByLabelText(AI_INPUT), '배고파, 민수랑 같이');
  await user.press(screen.getByRole('button', { name: '보내기' }));
  await pass(500);
  await user.press(within(screen.getByTestId('ai-input-beside')).getByRole('button', { name: '만들고 초대 보내기' }));
  await pass(500);
  expect(server.received('POST /plans')).toHaveLength(1);
  return client === null ? [] : recorded(client).filter(({ event }) => FLOW.includes(event));
}

it('ties a question, its button and the 파티 it makes: one session, one context, on the events and the requests', async () => {
  process.env.EXPO_PUBLIC_RELEASE_TAG = 'snunow/app/26.12.06-1';

  const events = await askAndMake();

  expect(events.map(({ event }) => event)).toEqual(FLOW);
  const [first] = events;
  const session = first?.properties.session_id;
  const context = first?.properties.context_id;
  expect(session).toMatch(UUID);
  expect(context).toMatch(UUID);
  for (const { properties } of events) {
    expect(properties).toMatchObject({
      session_id: session,
      context_id: context,
      screen: '/main',
      schema_version: 3,
      release_tag: 'snunow/app/26.12.06-1',
    });
    expect(properties).toHaveProperty('ota_update_id');
  }
  expect(events.slice(3).map(({ properties }) => [properties.origin, properties.entry])).toEqual([
    ['plan', 'assistant'],
    ['plan', 'assistant'],
  ]);
  // The two requests of the flow carry the same ids, which the main server puts on its own events.
  const tied = { contextId: context, sessionId: session, appRelease: 'snunow/app/26.12.06-1' };
  expect(server.ties('POST /assistant/messages')).toEqual([expect.objectContaining(tied)]);
  expect(server.ties('POST /plans')).toEqual([expect.objectContaining(tied)]);
  // Every other request carries the session and the Release, and no context of this flow.
  const others = server.ties().filter(({ sessionId }) => sessionId !== null);
  expect(others.length).toBeGreaterThan(2);
  for (const { sessionId, appRelease } of others) {
    expect([sessionId, appRelease]).toEqual([session, 'snunow/app/26.12.06-1']);
  }
});

it('sends no session for a User who did not choose usage data, and the app works as before', async () => {
  const events = await askAndMake(false);

  expect(events).toEqual([]);
  expect(server.ties().map(({ sessionId }) => sessionId)).not.toContainEqual(expect.any(String));
  // The flow's context still goes with its requests; the main server sends no event for this User.
  const [asked] = server.ties('POST /assistant/messages');
  expect(asked?.contextId).toMatch(UUID);
  expect(server.ties('POST /plans')[0]?.contextId).toBe(asked?.contextId);
});

it("puts the main server's request id on no event while the policy does not name it", async () => {
  const events = await askAndMake();

  for (const { properties } of events) {
    expect(properties).not.toHaveProperty('request_id');
  }
});

it("once the policy names it, puts each request's id on the stage that request answered", async () => {
  POLICY.requestId = true;

  const events = await askAndMake();

  const byName = Object.fromEntries(events.map(({ event, properties }) => [event, properties.request_id]));
  expect(byName).toEqual({
    assistant_reply_requested: undefined,
    assistant_reply_completed: server.ties('POST /assistant/messages')[0]?.requestId,
    assistant_action_pressed: undefined,
    party_creation_requested: undefined,
    party_creation_completed: server.ties('POST /plans')[0]?.requestId,
  });
  expect(byName.party_creation_completed).toMatch(UUID);
});
