/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { userEvent } from '@testing-library/react-native';
import { pass, screen, startApp } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { idTokenOf } from './support/id-token';
import { SIGN_IN } from './support/live';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, PHONE_NOW, TOKENS } from './support/server';
import { tickRequired } from './support/consent';
import { askGoogle } from '@/auth/google';
import { keep, readKept } from '@/storage/kept';

// A User who agreed on this phone before the account kept a consent (`consented: true`) was carried over quietly to
// version 1 (P08 ticket 11). Since version 2 (ticket 18) the flag no longer stands for an agreement: the consent screen
// asks, and nothing is sent for the User before the answer.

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

const TITLE = '약관에 동의해 주세요';
const NO_CONSENT = { version: null, usage: null };

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// A start of the app with a kept Session, on a phone that kept the earlier consent and the account's `consent`.
async function startOldPhone(consent: { version: number | null; usage: boolean | null }): Promise<void> {
  await keep({ signedIn: true, consented: true, consent, onboardingCompleted: true });
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('PUT /users/me/consent', { status: 204 });
  server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent } });
  await startApp();
  await pass(1000);
  await pass(1000);
}

function consentSent(): unknown[] {
  return server.received('PUT /users/me/consent').map(({ body }) => body);
}

it.each([
  ['no version', NO_CONSENT],
  ['version 1', { version: 1, usage: false }],
  ['version 2', { version: 2, usage: false }],
])(
  'is asked at a start with a kept Session when the account holds %s, and nothing is sent for it',
  async (_case, consent) => {
    await startOldPhone(consent);

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(screen.queryByRole('tab', { name: '지도' })).toBeNull();
    expect(consentSent()).toEqual([]);
    expect(await readKept()).toMatchObject({ consented: true, consent });
  },
);

it('sets the kept flag false once the User agrees to version 3', async () => {
  await startOldPhone({ version: 1, usage: false });
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  // The account as it holds the consent from then on.
  server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: false } } });

  await tickRequired(user);
  await user.press(screen.getByRole('button', { name: '동의하고 시작' }));
  await pass(1000);

  expect(consentSent()).toEqual([{ version: 3, usage: false }]);
  expect(await readKept()).toMatchObject({ consented: false, consent: { version: 3, usage: false } });
});

it("is asked after a sign-in into an account that holds no version: the kept flag may be another User's", async () => {
  await keep({ consented: true });
  server = await askMainServer({ signedIn: false });
  answerMainScreen(server);
  server.on('PUT /users/me/consent', { status: 204 });
  server.on('POST /auth/google', {
    status: 200,
    body: { ...TOKENS, onboarding: { completed: true }, consent: NO_CONSENT },
  });
  jest.mocked(askGoogle).mockResolvedValue({
    kind: 'token',
    idToken: idTokenOf({ email: 'gildong@snu.ac.kr', hd: 'snu.ac.kr', name: '홍길동' }),
  });
  await startApp();
  await pass(1000);
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: SIGN_IN }));
  await pass(1000);
  await pass(1000);

  expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
  expect(consentSent()).toEqual([]);
});
