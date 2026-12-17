/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { userEvent, within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen, startApp } from './support/app';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { answerFirstRun, type Held, interestOf, later, OPERATING_SYSTEMS, type User } from './support/first-run';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { SAVE } from './support/onboarding';
import { fakePostHog } from './support/posthog';
import { answerMainScreen, askMainServer, LOBBY, MIN_JUN, PHONE_NOW } from './support/server';
import { forgetRecorded, outsideRegistry, recorded, sentOf, USAGE_TOKEN } from './support/usage-actions';
import { keep } from '@/storage/kept';

// The set-up's steps in the usage data, against the fake main server with the PostHog stand-in (P08 ticket 18):
// `onboarding_step` as each step is left, finished or skipped: the Onboarding form and its interests, each first run
// card, and the Tour after Onboarding. Partitions: everything skipped; everything finished.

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

const CHOSEN = { version: 3, usage: true } as const;

let server: FakeServer;
let held: Held;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  held = answerFirstRun(server);
  // The Lobby with the account's consent to usage data, once Onboarding is done.
  server.on('POST /lobby', () =>
    held.onboarded
      ? { status: 200, body: { ...LOBBY, consent: CHOSEN } }
      : refusal(403, 'ONBOARDING_REQUIRED', {
          onboarding: { completed: false, suggestion: { name: '홍길동', department: '컴퓨터공학부' } },
        }),
  );
  givePhone({ permission: 'granted', position: ON_CAMPUS });
  // The layer's client outlives a test: what an earlier one recorded is forgotten.
  for (const client of fakePostHog().clients) {
    forgetRecorded(client);
  }
});

afterEach(() => {
  for (const client of fakePostHog().clients) {
    expect(outsideRegistry(recorded(client))).toEqual([]);
  }
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// A new User who chose usage data finishes Onboarding with no interest chosen and lands on the map.
async function finishOnboardingChosen(): Promise<User> {
  process.env.EXPO_PUBLIC_POSTHOG_TOKEN = USAGE_TOKEN;
  await keep({ signedIn: true, consent: CHOSEN, mockAccountConsent: CHOSEN, onboardingCompleted: true });
  await startApp();
  await pass(1000);
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: SAVE }));
  await pass(1000);
  await pass(500);
  return user;
}

function steps(): Record<string, unknown>[] {
  return fakePostHog().clients.flatMap((client) => sentOf(client, 'onboarding_step'));
}

async function pressInTour(user: User, testID: string, name: string): Promise<void> {
  await user.press(within(screen.getByTestId(testID)).getByRole('button', { name }));
  await pass(1000);
}

// The Tour's steps through to its end sheet: 다음, or a press of the lit thing where a step waits for one.
async function finishTour(user: User): Promise<void> {
  await pressInTour(user, 'tour-start', '1분 둘러보기');
  await pass(1000);
  for (let step = 0; step < 14; step += 1) {
    const lit = screen.queryByTestId('tour-press');
    // oxlint-disable-next-line no-await-in-loop -- the Tour's steps one after another
    await (lit === null ? pressInTour(user, 'tour-bubble', '다음') : user.press(lit));
    // oxlint-disable-next-line no-await-in-loop -- an answer on its way
    await pass(3000);
    // oxlint-disable-next-line no-await-in-loop -- an answer on its way
    await pass(3000);
  }
  await pressInTour(user, 'tour-end', '진짜로 시작하기');
}

it('sends each step skipped: no interest chosen, the Tour with 건너뛰기, each first run card left by its own button', async () => {
  const user = await finishOnboardingChosen();
  expect(steps()).toEqual([
    { step: 'onboarding_form', skipped: false },
    { step: 'interests', skipped: true },
  ]);

  await pressInTour(user, 'tour-start', '건너뛰기');
  await later(user);
  await later(user);
  await later(user);

  expect(steps().slice(2)).toEqual([
    { step: 'tab_tour', skipped: true },
    { step: 'first_run_question', skipped: true },
    { step: 'first_run_question', skipped: true },
    { step: 'first_run_question', skipped: true },
  ]);
});

it('sends the Tour finished at its end, and each first run card finished when the User already has its answer', async () => {
  held.classes = [OPERATING_SYSTEMS];
  held.interests = [interestOf('채용', 0)];
  held.friends = [MIN_JUN];
  const user = await finishOnboardingChosen();

  await finishTour(user);

  expect(steps().slice(2)).toEqual([
    { step: 'tab_tour', skipped: false },
    { step: 'first_run_question', skipped: false },
    { step: 'first_run_question', skipped: false },
    { step: 'first_run_question', skipped: false },
  ]);
  // The whole Tour, 14 steps with their answers and screens.
}, 180_000);
