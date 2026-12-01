/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from '../support/secure-store';
import { startFresh } from '../support/mocks';
import { askMainServer, PHONE_NOW } from '../support/server';
import type { ChatMessage, PlanInput, RequestContext } from '@/api/assistant-types';
import { apiClient } from '@/api/client';
import { MEAL_ANSWER, MEAL_ANSWER_REPLY } from '@/api/mock/data/meal-answer';
import { TAP_LOOKUPS } from '@/api/mock/data/tap-lookups';
import { WAY_LOOKUP, WAY_LOOKUP_REPLY } from '@/api/mock/data/way-lookup';
import { googleAvailable } from '@/auth/google';
import { SENT_CAPABILITIES } from '../support/capabilities';

// The Assistant through the main server's client: what the app knew as the User asked goes with every request, which
// says the app can draw an answer on the map. The reply's answer is believed only in the contract's shape.

jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('../support/secure-store'));

const MESSAGES: ChatMessage[] = [{ role: 'user', text: '배고파, 민수랑 같이' }];

const CONTEXT: RequestContext = {
  location: { latitude: 37.4598, longitude: 126.9521 },
  viewport: { south: 37.455, west: 126.945, north: 37.466, east: 126.958 },
  tapped: { kind: 'friend', userId: '0b5f8a2e-6a43-4d4b-9a4b-1f3f6f1c9a02' },
  conditions: null,
  planId: null,
};

const REPLY = { text: '답이에요.', mapButtons: [], cards: [], proposal: null, answer: null };

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  jest.mocked(googleAvailable).mockReset().mockReturnValue(false);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("the Assistant's request to the main server", () => {
  it('carries the context and the capabilities that say the app draws answers', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/messages', { status: 200, body: REPLY });

    await apiClient.askAssistant(MESSAGES, CONTEXT);

    expect(server.received('POST /assistant/messages').map(({ body }) => body)).toEqual([
      {
        clientCapabilities: SENT_CAPABILITIES,
        context: CONTEXT,
        messages: MESSAGES,
      },
    ]);
  });
});

describe("the Assistant's reply from the main server", () => {
  const { answer: _answer, ...BEFORE } = MEAL_ANSWER_REPLY;

  it.each([
    ['with the answer drawn on the map', MEAL_ANSWER_REPLY],
    ['with no answer, null', { ...MEAL_ANSWER_REPLY, answer: null }],
    ['of a main server before the answer, without one', BEFORE],
  ])('is believed %s', async (_, reply) => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/messages', { status: 200, body: reply });

    await expect(apiClient.askAssistant(MESSAGES, CONTEXT)).resolves.toMatchObject(reply);
  });

  it('is refused with an answer of another shape', async () => {
    const server = await askMainServer({ signedIn: true });
    const { chips: _chips, ...malformed } = MEAL_ANSWER;
    server.on('POST /assistant/messages', { status: 200, body: { ...MEAL_ANSWER_REPLY, answer: malformed } });

    await expect(apiClient.askAssistant(MESSAGES, CONTEXT)).rejects.toMatchObject({
      status: 0,
      code: 'UNEXPECTED_ANSWER',
    });
  });
});

describe("the Assistant's Lookup from the main server", () => {
  it.each([
    ['with the Lookup drawn on the map', WAY_LOOKUP_REPLY],
    ['with no Lookup, null', { ...WAY_LOOKUP_REPLY, lookup: null }],
  ])('is believed and kept %s', async (_, reply) => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/messages', { status: 200, body: reply });

    await expect(apiClient.askAssistant(MESSAGES, CONTEXT)).resolves.toMatchObject({ lookup: reply.lookup });
  });

  it('is refused with a Lookup of another shape', async () => {
    const server = await askMainServer({ signedIn: true });
    const { actions: _actions, ...malformed } = WAY_LOOKUP;
    server.on('POST /assistant/messages', { status: 200, body: { ...WAY_LOOKUP_REPLY, lookup: malformed } });

    await expect(apiClient.askAssistant(MESSAGES, CONTEXT)).rejects.toMatchObject({
      status: 0,
      code: 'UNEXPECTED_ANSWER',
    });
  });
});

describe('a recalculation by the main server', () => {
  const INPUT: PlanInput = { ...MEAL_ANSWER.input, window: { from: '12:40', until: null } };
  const LOCATION = { latitude: 37.45016, longitude: 126.95259 };

  it('posts the input and the location, and gives the answer', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/answers', { status: 200, body: MEAL_ANSWER });

    await expect(apiClient.recalculateAnswer(INPUT, LOCATION)).resolves.toEqual(MEAL_ANSWER);
    expect(server.received('POST /assistant/answers').map(({ body }) => body)).toEqual([
      {
        input: INPUT,
        location: LOCATION,
        clientCapabilities: SENT_CAPABILITIES,
      },
    ]);
  });

  it('is refused with an answer of another shape', async () => {
    const server = await askMainServer({ signedIn: true });
    const { chips: _chips, ...malformed } = MEAL_ANSWER;
    server.on('POST /assistant/answers', { status: 200, body: malformed });

    await expect(apiClient.recalculateAnswer(INPUT, null)).rejects.toMatchObject({
      status: 0,
      code: 'UNEXPECTED_ANSWER',
    });
  });
});

describe('a press on the map answered by the main server', () => {
  const TAPPED = { kind: 'place', placeId: TAP_LOOKUPS.a1.scene.places[0]?.place.placeId ?? '' } as const;
  const LOCATION = { latitude: 37.45016, longitude: 126.95259 };

  it("posts what was pressed and the location, and gives the card's Lookup", async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/taps', { status: 200, body: TAP_LOOKUPS.a1 });

    await expect(apiClient.answerTap(TAPPED, LOCATION)).resolves.toEqual(TAP_LOOKUPS.a1);
    expect(server.received('POST /assistant/taps').map(({ body }) => body)).toEqual([
      { tapped: TAPPED, location: LOCATION },
    ]);
  });

  // Off campus the tap says so, and the main server measures the way from the main gate (P06-181).
  it('says the User is off campus, with no position', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/taps', { status: 200, body: TAP_LOOKUPS.a1 });

    await apiClient.answerTap(TAPPED, null, 'off-campus');

    expect(server.received('POST /assistant/taps').map(({ body }) => body)).toEqual([
      { tapped: TAPPED, location: null, locationMissing: 'off-campus' },
    ]);
  });

  it('is refused with a card of another shape', async () => {
    const server = await askMainServer({ signedIn: true });
    server.on('POST /assistant/taps', { status: 200, body: { ...TAP_LOOKUPS.a1, card: { title: '63동' } } });

    await expect(apiClient.answerTap(TAPPED, null)).rejects.toMatchObject({ status: 0, code: 'UNEXPECTED_ANSWER' });
  });
});
