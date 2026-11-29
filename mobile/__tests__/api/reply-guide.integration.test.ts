/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from '../support/secure-store';
import { startFresh } from '../support/mocks';
import { askMainServer, PHONE_NOW } from '../support/server';
import type { ChatMessage, RequestContext } from '@/api/assistant-types';
import { apiClient } from '@/api/client';
import { googleAvailable } from '@/auth/google';

// The 새내기 가이드 a reply opens, from the main server (P06 ticket 87): believed as a quest's key or null for the list;
// any other shape is left out and the rest of the reply kept. Partitions: a key, null, a number, none.

jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('../support/secure-store'));

const MESSAGES: ChatMessage[] = [{ role: 'user', text: '관정 예약 어떻게 해?' }];

const CONTEXT: RequestContext = {
  location: { latitude: 37.4598, longitude: 126.9521 },
  viewport: null,
  tapped: null,
  conditions: null,
  planId: null,
};

const REPLY = {
  text: '관정도서관 예약은 가이드에서 볼 수 있어요.',
  mapButtons: [],
  cards: [],
  proposal: null,
  answer: null,
  lookup: null,
};

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  jest.mocked(googleAvailable).mockReset().mockReturnValue(false);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function replyWith(guide: unknown): Promise<unknown> {
  const server = await askMainServer({ signedIn: true });
  server.on('POST /assistant/messages', { status: 200, body: { ...REPLY, guide } });
  return apiClient.askAssistant(MESSAGES, CONTEXT);
}

describe('the guide a reply opens', () => {
  it("is believed as a quest's key", async () => {
    await expect(replyWith({ questKey: 'kwanjeong' })).resolves.toMatchObject({ guide: { questKey: 'kwanjeong' } });
  });

  it('is believed as the list', async () => {
    await expect(replyWith({ questKey: null })).resolves.toMatchObject({ guide: { questKey: null } });
  });

  it('is left out in another shape, and the reply kept', async () => {
    const reply = await replyWith({ questKey: 7 });

    expect(reply).toMatchObject({ text: REPLY.text });
    expect(reply).not.toHaveProperty('guide');
  });
});
