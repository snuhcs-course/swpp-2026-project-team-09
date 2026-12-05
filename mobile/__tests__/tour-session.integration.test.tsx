/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { endPractice, practiceClient } from '@/api/practice';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerFirstRun, finishOnboarding } from './support/first-run';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// The Tour's edges against the rest of the app (P09, ADR 0016): its start sheet waits while a screen outside the tabs
// is in front, and Practice ends with the signed-in place even without a press.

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

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  const server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerFirstRun(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  endPractice();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function startShown(): boolean {
  return screen.queryByTestId('tour-start') !== null;
}

it('waits while a screen outside the tabs is in front, as an invitation’s would be', async () => {
  await finishOnboarding();
  await act(() => {
    router.navigate('/notifications');
  });
  await pass(1000);
  expect(startShown()).toBe(false);

  await act(() => {
    router.back();
  });
  await pass(1000);
  expect(startShown()).toBe(true);
});

it('ends Practice when the signed-in place goes away without a press, as at a session’s end', async () => {
  const user = await finishOnboarding();
  await user.press(within(screen.getByTestId('tour-start')).getByRole('button', { name: '1분 둘러보기' }));
  await pass(1000);
  await pass(1000);
  expect(practiceClient()).not.toBeNull();

  await screen.unmount();
  expect(practiceClient()).toBeNull();
});
