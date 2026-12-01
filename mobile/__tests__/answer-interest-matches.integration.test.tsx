/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { mapThings, row } from './support/answer-map';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerRecalculations, EVENTS_REPLY, QUESTS_REPLY, sayOnMap } from './support/row-four';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// P05 ticket 94: what matches the User's interests, as the main server's showInterestMatches answers it. The reply
// holds one answer, in `answer` and alone in `answers` under its request's key, with no steps: the app draws it, as it draws the answer of a
// press on an interest mark. "both" draws the events and counts the parties in its words, so a reply never holds two
// answers that only a step could open (PR 835's review).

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

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerRecalculations(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// Partitions: "both" and "events" (the events answer drawn), and "parties" (the Quests answer drawn).
describe('what matches the User’s interests', () => {
  it('draws the events answer of "내 관심사에 맞는 거 다 보여 줘", alone in answers, with no steps', async () => {
    const answer = { ...EVENTS_ANSWER, key: 'events 2026-11-17' };
    const reply = {
      ...EVENTS_REPLY,
      text: '오늘 관심 행사 3개를 보여 드려요. 관심 파티도 2개 있어요.',
      answer,
      answers: [answer],
    };

    await sayOnMap(server, '내 관심사에 맞는 거 다 보여 줘', reply);

    expect(mapThings()).toContain('채용박람회 · 13:54 채용박람회');
    expect(row().getByRole('button', { name: '같이 갈 파티' })).toBeEnabled();
  });

  it('draws the Quests answer of "관심사에 맞는 파티 보여 줘"', async () => {
    const answer = { ...QUESTS_ANSWER, key: 'quests chosen' };
    const reply = { ...QUESTS_REPLY, text: '관심 파티 2개를 보여 드려요.', answer, answers: [answer] };

    await sayOnMap(server, '관심사에 맞는 파티 보여 줘', reply);

    expect(mapThings()).toContain('배드민턴 한 게임 · 18:00 배드민턴 한 게임');
    expect(row().getByRole('button', { name: '참여하기' })).toBeEnabled();
  });
});
