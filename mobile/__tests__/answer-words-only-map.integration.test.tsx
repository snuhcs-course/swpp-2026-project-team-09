/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { mapThings } from './support/answer-map';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ME, ON_CAMPUS, openMain } from './support/main';
import { DINNER } from './support/markers';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, MIN_JUN, PHONE_NOW } from './support/server';

// The user on his phone (2026-11-30, alpha check): "지도 상에 별표라던가 파티라던가 그런거는 안뜨는게 맞는 것 같아. 저런
// 것들이 질의 직후 기다리는 화면에서도 남아있더라". From the moment a question is sent until the answer is closed, the
// everyday map's marks are not drawn, whatever the answer is; Friends' faces and the User's own dot stay. Partitions:
// the question waiting, an answer of words only, the answer closed (P06 ticket 112).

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

const WORDS = '오늘 저녁 18:00–19:30에 김민준 님이 시간이 돼요.';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function ask(user: User): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), '오늘 저녁에 누구 돼?');
  await user.press(screen.getByRole('button', { name: '보내기' }));
}

describe("the everyday map's marks while a question is open", () => {
  it('are not drawn while the answer is waiting, nor under an answer of words only, and come back on close', async () => {
    server.on('POST /assistant/messages', {
      status: 200,
      afterMs: 3000,
      body: { text: WORDS, mapButtons: [], cards: [], proposal: null },
    });
    const user = await openMain();
    expect(mapThings()).toContain(DINNER);

    await ask(user);
    await pass(500);

    expect(mapThings()).not.toContain(DINNER);
    expect(mapThings()).toEqual(expect.arrayContaining([MIN_JUN.name, ME]));

    await pass(3000);

    expect(screen.getByText(WORDS)).toBeVisible();
    expect(mapThings()).not.toContain(DINNER);
    expect(mapThings()).toEqual(expect.arrayContaining([MIN_JUN.name, ME]));

    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await pass(500);

    expect(mapThings()).toContain(DINNER);
  });
});
