/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { userEvent } from '@testing-library/react-native';
import { pass, screen, startApp } from './support/app';
import { holdBackButton } from './support/back';
import { allBox, consentBox, tickAll, tickRequired } from './support/consent';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { idTokenOf } from './support/id-token';
import { SIGN_IN } from './support/live';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, PHONE_NOW, TOKENS } from './support/server';
import { askGoogle } from '@/auth/google';
import { CONSENT_NOT_SAVED, type ConsentItem, consentItemLabel, USAGE_ITEM } from '@/screens/consent-screen';
import { USAGE_ASK, USAGE_RECEIVER } from '@/screens/consent-usage-ask';
import { keep, readKept } from '@/storage/kept';

// The consent screen's one ask against the fake main server (P08 ticket 23): "동의하고 시작" with the usage row not
// ticked asks whether to send usage data, and what goes to the account is the answer.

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
const CLOSE = '사용 기록 묻기 닫기';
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

// A new User: the sign-in screen's button, the main server answering with an account that holds no consent.
async function signInNew(): Promise<User> {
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
  return user;
}

// A User from before version 3, asked again at a start with a kept Session.
async function startAskedAgain(): Promise<User> {
  await keep({ signedIn: true, consent: { version: 2, usage: false }, onboardingCompleted: true });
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

// A row's checkbox while the ask is open, which hides the screen under it from a screen reader.
function under(item: ConsentItem): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('checkbox', { name: consentItemLabel(item), includeHiddenElements: true });
}

function asked(): boolean {
  return screen.queryByRole('header', { name: USAGE_ASK.title }) !== null;
}

describe('"동의하고 시작" with the usage row not ticked', () => {
  it('asks before it starts: the title, the sentences and two buttons, and nothing is sent yet', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickRequired(user);
    expect(asked()).toBe(false);
    await press(user, AGREE);

    expect(screen.getByRole('header', { name: USAGE_ASK.title })).toBeVisible();
    for (const sentence of USAGE_ASK.body) {
      expect(screen.getByText(sentence)).toBeVisible();
    }
    expect(screen.getByRole('button', { name: USAGE_ASK.send })).toBeEnabled();
    expect(screen.getByRole('button', { name: USAGE_ASK.startWithout })).toBeEnabled();
    expect(consentSent()).toHaveLength(0);
    expect(under('usage')).not.toBeChecked();
    expect((await readKept()).consent).toEqual(NO_CONSENT);
  });

  it('keeps the screen under it from a screen reader and from a press, so a required row stays ticked', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickRequired(user);
    await press(user, AGREE);

    expect(screen.queryByRole('checkbox', { name: consentItemLabel('terms') })).toBeNull();
    expect(screen.queryByRole('button', { name: AGREE })).toBeNull();
    expect(under('terms')).toBeDisabled();
    await user.press(under('terms'));
    expect(under('terms')).toBeChecked();

    await press(user, USAGE_ASK.send);
    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
  });

  it('names the receiver as the usage row does', () => {
    expect(USAGE_ITEM.sentence).toContain(USAGE_RECEIVER);
    expect(USAGE_ASK.body.join(' ')).toContain(USAGE_RECEIVER);
  });
});

describe("the ask's answers", () => {
  it('sends usage data on after "보내고 시작", and starts', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: true } } });
    const user = await signInNew();

    await tickRequired(user);
    await press(user, AGREE);
    await press(user, USAGE_ASK.send);

    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
    expect((await readKept()).consent).toEqual({ version: 3, usage: true });
  });

  it('sends usage data off after "보내지 않고 시작", and starts', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickRequired(user);
    await press(user, AGREE);
    await press(user, USAGE_ASK.startWithout);

    expect(consentSent()).toEqual([{ version: 3, usage: false }]);
    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
    expect((await readKept()).consent).toEqual({ version: 3, usage: false });
  });

  it('asks a User who is asked again for version 3 the same way', async () => {
    const user = await startAskedAgain();
    server.on('PUT /users/me/consent', { status: 204 });
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: true } } });

    await tickRequired(user);
    await press(user, AGREE);
    expect(asked()).toBe(true);
    await press(user, USAGE_ASK.send);

    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
  });
});

describe('closing the ask', () => {
  it('by its scrim leaves the consent screen as it was, sends nothing, and the next press asks again', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickRequired(user);
    await press(user, AGREE);
    await press(user, CLOSE);

    expect(asked()).toBe(false);
    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(consentBox('usage')).not.toBeChecked();
    expect(consentBox('terms')).toBeChecked();
    expect(consentSent()).toHaveLength(0);
    expect((await readKept()).consent).toEqual(NO_CONSENT);

    await press(user, AGREE);
    expect(asked()).toBe(true);
    expect(consentSent()).toHaveLength(0);
  });

  it("by Android's back does the same", async () => {
    const pressBack = holdBackButton();
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickRequired(user);
    await press(user, AGREE);
    expect(await pressBack()).toBe(true);
    await pass(1000);

    expect(asked()).toBe(false);
    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(consentBox('usage')).not.toBeChecked();
    expect(consentSent()).toHaveLength(0);
  });
});

describe('no ask', () => {
  it('when the usage row is ticked: one press sends yes', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickRequired(user);
    await user.press(consentBox('usage'));
    await user.press(screen.getByRole('button', { name: AGREE }));
    expect(asked()).toBe(false);
    await pass(1000);

    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
  });

  it('after "전체 동의": one press sends yes', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickAll(user);
    await user.press(screen.getByRole('button', { name: AGREE }));
    expect(asked()).toBe(false);
    await pass(1000);

    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
  });

  it('after "전체 동의" and the usage row cleared by the User: one press sends no', async () => {
    server.on('PUT /users/me/consent', { status: 204 });
    const user = await signInNew();

    await tickAll(user);
    await user.press(consentBox('usage'));
    expect(allBox()).not.toBeChecked();
    await user.press(screen.getByRole('button', { name: AGREE }));
    expect(asked()).toBe(false);
    await pass(1000);

    expect(consentSent()).toEqual([{ version: 3, usage: false }]);
  });
});

describe('no ask a second time, when the send failed', () => {
  it.each([
    ['보내고 시작', USAGE_ASK.send, true],
    ['보내지 않고 시작', USAGE_ASK.startWithout, false],
  ])('after "%s": the row shows the answer, and the next press sends it at once', async (_name, button, usage) => {
    server.on('PUT /users/me/consent', refusal(500));
    const user = await signInNew();

    await tickRequired(user);
    await press(user, AGREE);
    await press(user, button);
    expect(screen.getByText(CONSENT_NOT_SAVED)).toBeOnTheScreen();
    expect(consentBox('usage').props.accessibilityState).toMatchObject({ checked: usage });

    server.on('PUT /users/me/consent', { status: 204 });
    await user.press(screen.getByRole('button', { name: AGREE }));
    expect(asked()).toBe(false);
    await pass(1000);

    expect(consentSent()).toEqual([
      { version: 3, usage },
      { version: 3, usage },
    ]);
  });
});
