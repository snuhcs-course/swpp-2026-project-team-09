/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { userEvent } from '@testing-library/react-native';
import { pass, screen, startApp } from './support/app';
import { type FakeServer, refusal, type Reply } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { idTokenOf } from './support/id-token';
import { SIGN_IN } from './support/live';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, PHONE_NOW, TOKENS } from './support/server';
import { allBox, consentBox, startWithoutUsage, tickAll, tickRequired } from './support/consent';
import { askGoogle } from '@/auth/google';
import { dropHeldTokens } from '@/auth/tokens';
import { CONSENT_HINT, CONSENT_NOT_SAVED } from '@/screens/consent-screen';
import { keep, readKept } from '@/storage/kept';

// The consent screen against the fake main server (P08 ticket 11): the account's consent decides whether it asks, its
// answer goes to the account with the choice on usage data, and the privacy policy has the part it links to.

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
const AGREE = '동의하고 시작';
const AGREED = { version: 3, usage: false };
const NO_CONSENT = { version: null, usage: null };

type User = ReturnType<typeof userEvent.setup>;

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: false });
  answerMainScreen(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// The sign-in screen's button, the main server answering with the account's consent, or without the field.
async function signInWith(consent: unknown): Promise<User> {
  const body = { ...TOKENS, onboarding: { completed: true }, ...(consent === undefined ? {} : { consent }) };
  server.on('POST /auth/google', { status: 200, body });
  jest.mocked(askGoogle).mockResolvedValue({
    kind: 'token',
    idToken: idTokenOf({ email: 'gildong@snu.ac.kr', hd: 'snu.ac.kr', name: '홍길동' }),
  });
  await startApp();
  await pass(1000);
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: SIGN_IN }));
  await pass(1000);
  return user;
}

// A start of the app with a kept Session.
async function startSignedIn(): Promise<User> {
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  await startApp();
  await pass(1000);
  await pass(1000);
  return userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
}

async function press(user: User, name: string): Promise<void> {
  await user.press(screen.getByRole('button', { name }));
  await pass(1000);
}

function consentSent(): unknown[] {
  return server.received('PUT /users/me/consent').map(({ body }) => body);
}

describe('whether the consent screen asks, after a sign-in on a phone that kept nothing', () => {
  it.each([
    ['no version', NO_CONSENT],
    ['no field', undefined],
  ])('asks for an account with %s', async (_name, consent) => {
    await signInWith(consent);

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
  });

  it('does not ask for an account with version 3, as on a phone after it agreed on another, and keeps its copy', async () => {
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: true } } });
    await signInWith({ version: 3, usage: true });

    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
    expect((await readKept()).consent).toEqual({ version: 3, usage: true });
  });
});

describe('whether the consent screen asks, at a start with a kept Session', () => {
  it('asks a User who agreed on no phone', async () => {
    await keep({ signedIn: true, onboardingCompleted: true });
    await startSignedIn();

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(server.received('POST /lobby')).toHaveLength(0);
  });

  it('does not ask when the copy holds version 3', async () => {
    await keep({ signedIn: true, consented: true, consent: AGREED, onboardingCompleted: true });
    await startSignedIn();

    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
  });

  it('does not ask when the copy holds version 3 and no network answers', async () => {
    await keep({ signedIn: true, consent: AGREED, onboardingCompleted: true });
    server = await askMainServer({ signedIn: true });
    server.on('POST /lobby', 'no-answer');
    await startApp();
    await pass(1000);
    await pass(1000);

    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
  });

  it("follows the Lobby's consent for the next start", async () => {
    await keep({ signedIn: true, consent: AGREED, onboardingCompleted: true });
    server = await askMainServer({ signedIn: true });
    answerMainScreen(server);
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: true } } });
    await startApp();
    await pass(1000);
    await pass(1000);

    expect((await readKept()).consent).toEqual({ version: 3, usage: true });
  });
});

describe('the usage row', () => {
  it('not ticked, is sent as the answer no, a choice made, once the three required rows are ticked', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInWith(NO_CONSENT);

    await tickRequired(user);
    expect(consentBox('usage')).not.toBeChecked();
    expect(allBox()).not.toBeChecked();
    expect(screen.getByRole('button', { name: AGREE })).toBeEnabled();
    expect(screen.queryByText(CONSENT_HINT)).toBeNull();
    await startWithoutUsage(user);
    await pass(1000);

    expect(consentSent()).toEqual([{ version: 3, usage: false }]);
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
    expect((await readKept()).consent).toEqual({ version: 3, usage: false });
  });

  it('ticked by itself with the required rows, is sent as yes, and "전체 동의" shows ticked', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInWith(NO_CONSENT);

    await tickRequired(user);
    await user.press(consentBox('usage'));
    expect(allBox()).toBeChecked();
    await press(user, AGREE);

    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
  });

  it('is sent as it stands last, after a change of mind', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInWith(NO_CONSENT);

    await tickAll(user);
    await user.press(consentBox('usage'));
    expect(consentBox('usage')).not.toBeChecked();
    expect(allBox()).not.toBeChecked();
    await user.press(consentBox('usage'));
    expect(consentBox('usage')).toBeChecked();
    await user.press(consentBox('usage'));
    await press(user, AGREE);

    expect(consentSent()).toEqual([{ version: 3, usage: false }]);
  });
});

describe('"전체 동의"', () => {
  it('sends usage data on, and the next start does not ask again', async () => {
    await keep({ signedIn: true, onboardingCompleted: true });
    const user = await startSignedIn();
    server.on('PUT /users/me/consent', { status: 204 });
    // The account as it holds the consent from then on.
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: true } } });

    await tickAll(user);
    expect(consentBox('usage')).toBeChecked();
    await press(user, AGREE);
    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
    expect((await readKept()).consent).toEqual({ version: 3, usage: true });

    await screen.unmount();
    dropHeldTokens();
    await startApp();
    await pass(1000);
    await pass(1000);
    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
  });
});

describe('a failed "동의하고 시작"', () => {
  it.each<[string, Reply]>([
    ['a refusal', refusal(500)],
    ['no answer', 'no-answer'],
  ])('keeps the User on the screen after %s, says so, and sends again on a second press', async (_name, reply) => {
    server.on('PUT /users/me/consent', reply);
    const user = await signInWith(NO_CONSENT);

    await tickRequired(user);
    await startWithoutUsage(user);
    await pass(1000);
    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(screen.getByText(CONSENT_NOT_SAVED)).toBeOnTheScreen();
    expect((await readKept()).consent).toEqual(NO_CONSENT);

    server.on('PUT /users/me/consent', { status: 204 });
    await press(user, AGREE);
    expect(consentSent()).toHaveLength(2);
    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect((await readKept()).consent).toEqual(AGREED);
  });

  it('leaves "로그아웃" as it was with no row ticked: the User signs out, and nothing is sent', async () => {
    server.on('POST /auth/sign-out', { status: 204 });
    const user = await signInWith(NO_CONSENT);

    await press(user, '로그아웃');
    expect(screen.getByRole('button', { name: SIGN_IN })).toBeVisible();
    expect(consentSent()).toHaveLength(0);
    expect((await readKept()).consent).toEqual(NO_CONSENT);
  });
});
