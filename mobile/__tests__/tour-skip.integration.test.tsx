/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { endPractice } from '@/api/practice';
import { readTour } from '@/storage/tour';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, startApp } from './support/app';
import { holdBackButton } from './support/back';
import { answerFirstRun, cardsShown, finishOnboarding, TIMETABLE, type User } from './support/first-run';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh, tabToursUnseen, tourNeverMet } from './support/mocks';
import { answerMainScreen, askMainServer, ME_ID, PHONE_NOW } from './support/server';

// 건너뛰기 in the guide's bubble (P09), against the fake main server: on every step of the Tour, also one that waits for a
// press of the lit thing, it ends the Tour and Practice at once with no question, as Android's back button does, and
// the Tour is not offered again by itself. While the bubble is away it stands alone at the top.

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
  await tourNeverMet();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerFirstRun(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  // A test that failed in the middle of the Tour leaves no Practice to the next.
  endPractice();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// A friend of the mock's, on the map only in Practice.
const MOCK_FRIEND = '강도윤';

async function pressInBubble(user: User, name: string): Promise<void> {
  await user.press(within(screen.getByTestId('tour-bubble')).getByRole('button', { name }));
  await pass(500);
  await pass(1000);
}

// "1분 둘러보기" on the start sheet after Onboarding, to the Tour's first step in Practice.
async function startTour(): Promise<User> {
  const user = await finishOnboarding();
  await user.press(within(screen.getByTestId('tour-start')).getByRole('button', { name: '1분 둘러보기' }));
  await pass(500);
  await pass(1000);
  await pass(1000);
  expect(screen.getByTestId('tour-example')).toBeVisible();
  expect(screen.getByText(MOCK_FRIEND)).toBeOnTheScreen();
  return user;
}

function lineShown(): unknown {
  return screen.getByTestId('tour-line').props.accessibilityLabel;
}

// Practice is over and the real screens are back.
function expectTourGone(): void {
  expect(screen.queryByTestId('tour')).toBeNull();
  expect(screen.queryByTestId('tour-example')).toBeNull();
  expect(screen.queryByText(MOCK_FRIEND)).toBeNull();
}

describe('건너뛰기 in the guide’s bubble', () => {
  it('ends the Tour at once with no question, and the Tour is not offered again', async () => {
    const user = await startTour();
    const before = server.received().length;

    await pressInBubble(user, '건너뛰기');
    expectTourGone();
    expect(screen.queryByText('둘러보기를 그만할까요?')).toBeNull();
    expect(cardsShown()).toEqual([TIMETABLE]);
    expect(await readTour(ME_ID)).toEqual({ state: 'declined' });
    // The real screens ask the main server again.
    expect(server.received().length).toBeGreaterThan(before);

    await screen.unmount();
    await startApp();
    await pass(1000);
    await pass(500);
    expect(screen.queryByTestId('tour-start')).toBeNull();
  });

  it('is there on a step that waits for a press of the lit thing', async () => {
    const user = await startTour();
    await pressInBubble(user, '다음');
    await pressInBubble(user, '다음');
    await pressInBubble(user, '다음');
    expect(lineShown()).toBe('궁금한 건 여기에 물어봐. 한번 눌러 볼래?');
    expect(within(screen.getByTestId('tour-bubble')).queryByRole('button', { name: '다음' })).toBeNull();

    await pressInBubble(user, '건너뛰기');
    expectTourGone();
  });
});

describe('the tabs’ own tours after 건너뛰기 in the bubble', () => {
  // The skip ends Practice, which reads every key again, in the same press that keeps the Tour declined: the phone's
  // older "running" must not come back over it, or no tab's tour starts until the app starts again.
  it('leaves the tabs’ own tours due in the same run of the app', async () => {
    await tabToursUnseen();
    const user = await startTour();

    await pressInBubble(user, '건너뛰기');
    expectTourGone();

    await act(() => {
      router.navigate('/me');
    });
    await pass(1000);
    await pass(1000);
    await pass(1000);
    expect(screen.getByTestId('tab-tour')).toBeOnTheScreen();
    expect(lineShown()).toBe('시간표를 넣어 두면 AI가 수업 사이 빈 시간에 맞춰 짜 줘.');
  });
});

describe('건너뛰기 while the bubble is away', () => {
  it('stands alone while a step waits for its thing, and ends the Tour', async () => {
    const user = await startTour();
    expect(screen.queryByTestId('tour-skip-alone')).toBeNull();
    await pressInBubble(user, '다음');
    await pressInBubble(user, '다음');
    await pressInBubble(user, '다음');
    // The press of the lit input asks 배고파; the next step's thing, the answer, is not on screen yet.
    await user.press(screen.getByTestId('tour-press'));
    await pass(600);
    expect(within(screen.getByTestId('tour-bubble')).queryByRole('button', { name: '건너뛰기' })).not.toBeVisible();

    await user.press(screen.getByTestId('tour-skip-alone'));
    await pass(1000);
    expectTourGone();
    expect(await readTour(ME_ID)).toEqual({ state: 'declined' });
  });
});

describe('Android’s back button during the Tour', () => {
  it('ends it as 건너뛰기 does', async () => {
    const back = holdBackButton();
    await startTour();

    expect(await back()).toBe(true);
    await pass(1000);
    expectTourGone();
    expect(await readTour(ME_ID)).toEqual({ state: 'declined' });
  });
});
