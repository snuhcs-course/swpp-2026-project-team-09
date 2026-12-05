/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { endPractice, practiceClient } from '@/api/practice';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, startApp } from './support/app';
import { answerFirstRun, cardsShown, finishOnboarding, type Held, TIMETABLE, type User } from './support/first-run';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// The Tour after Onboarding (P09, ADR 0016), against the fake main server: its start sheet before the first run's
// cards, its steps lit on the map and on an answer in Practice, which asks the main server nothing and leaves nothing
// behind, its end, 건너뛰기 and 그만하기, and its replay from 내 정보.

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
let held: Held;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  held = answerFirstRun(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  // A test that failed in the middle of the Tour leaves no Practice to the next.
  endPractice();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function restart(): Promise<void> {
  await screen.unmount();
  await startApp();
  await pass(1000);
  await pass(500);
}

// What Practice may still send while it lasts: the Lobby, the User's own position and the phone's push registration.
const PASSED_ON = new Set(['POST /lobby', 'POST /positions', 'PUT /users/me/push-token']);

// The requests that reached the main server from the `from`th on, other than those Practice passes on.
function askedSince(from: number): string[] {
  return server
    .received()
    .slice(from)
    .map(({ method, path }) => `${method} ${path}`)
    .filter((route) => !PASSED_ON.has(route));
}

// A friend of the mock's, on the map only in Practice.
const MOCK_FRIEND = '강도윤';

function sheetShown(testID: 'tour-start' | 'tour-end'): boolean {
  return screen.queryByTestId(testID) !== null;
}

async function pressIn(user: User, testID: string, name: string): Promise<void> {
  await user.press(within(screen.getByTestId(testID)).getByRole('button', { name }));
  await pass(500);
}

// The step on screen: the guide's line, lit in a hole on its thing. A step whose thing was not found shows its bubble alone,
// which fails here.
function lineShown(): string {
  expect(screen.queryByTestId('tour-bubble-alone')).toBeNull();
  expect(screen.getByTestId('tour-hole')).toBeOnTheScreen();
  const line: unknown = screen.getByTestId('tour-line').props.accessibilityLabel;
  return typeof line === 'string' ? line : '';
}

async function next(user: User): Promise<void> {
  await pressIn(user, 'tour-bubble', '다음');
  await pass(1000);
}

async function pressLit(user: User): Promise<void> {
  await user.press(screen.getByTestId('tour-press'));
  await pass(3000);
  await pass(3000);
}

async function start(user: User): Promise<void> {
  await pressIn(user, 'tour-start', '1분 둘러보기');
  await pass(1000);
  await pass(1000);
}

describe('the start sheet after Onboarding', () => {
  it('comes before the first run’s cards, which wait behind it', async () => {
    await finishOnboarding();

    expect(sheetShown('tour-start')).toBe(true);
    expect(screen.getByText('서울대학교의 공식 서비스가 아니에요')).toBeVisible();
    expect(cardsShown()).toEqual([]);
  });

  it('is left for good with 건너뛰기, and the first run’s cards come', async () => {
    const user = await finishOnboarding();

    await pressIn(user, 'tour-start', '건너뛰기');
    expect(sheetShown('tour-start')).toBe(false);
    expect(screen.queryByTestId('tour-band')).toBeNull();
    expect(cardsShown()).toEqual([TIMETABLE]);

    await restart();
    expect(sheetShown('tour-start')).toBe(false);
  });

  it('waits while a screen outside the tabs is in front, as an invitation’s would be', async () => {
    await finishOnboarding();
    await act(() => {
      router.navigate('/notifications');
    });
    await pass(1000);
    expect(sheetShown('tour-start')).toBe(false);

    await act(() => {
      router.back();
    });
    await pass(1000);
    expect(sheetShown('tour-start')).toBe(true);
  });

  it('is not offered to a User who finished Onboarding before', async () => {
    held.onboarded = true;
    await openMain();

    expect(sheetShown('tour-start')).toBe(false);
  });
});

describe('Practice at a session’s end', () => {
  it('ends Practice when the signed-in place goes away without a press, as at a session’s end', async () => {
    const user = await finishOnboarding();
    await start(user);
    expect(practiceClient()).not.toBeNull();

    await screen.unmount();
    expect(practiceClient()).toBeNull();
  });
});

describe('the Tour in Practice', () => {
  it('lights each step of 지도 and AI에게 묻기, asks the main server nothing, and leaves nothing behind', async () => {
    const user = await finishOnboarding();
    expect(screen.queryByText(MOCK_FRIEND)).toBeNull();
    const before = server.received().length;

    await start(user);
    expect(screen.getByTestId('tour-band')).toBeVisible();
    expect(screen.getByText(MOCK_FRIEND)).toBeOnTheScreen();
    expect(lineShown()).toBe('여기가 캠퍼스 지도야. 나, 친구, 파티가 전부 여기 보여.');
    await next(user);
    expect(lineShown()).toBe('친구가 지금 어느 건물에 있는지는 여기서 봐.');
    await next(user);
    expect(lineShown()).toBe('오늘 할 일은 전부 퀘스트에 모여. 이따 같이 열어 보자.');
    await next(user);
    expect(lineShown()).toBe('궁금한 건 여기에 물어봐. 한번 눌러 볼래?');
    expect(screen.getByText('밝은 곳을 눌러 봐')).toBeVisible();

    await pressLit(user);
    expect(lineShown()).toBe('AI는 제안만 해. 실행은 네가 눌러야 돼.');
    await next(user);
    expect(lineShown()).toBe('친구랑 먹고 싶으면 + 같이. 둘 다 비는 시간을 찾아 줘.');
    await next(user);
    expect(lineShown()).toBe('마음에 들면 눌러서 퀘스트로 만들어 봐.');

    await pressLit(user);
    expect(sheetShown('tour-end')).toBe(true);
    expect(askedSince(before)).toEqual([]);

    await pressIn(user, 'tour-end', '진짜로 시작하기');
    await pass(1000);
    expect(sheetShown('tour-end')).toBe(false);
    expect(screen.queryByTestId('tour-band')).toBeNull();
    expect(screen.queryByText(MOCK_FRIEND)).toBeNull();
    expect(screen.queryByText('302동식당')).toBeNull();
    expect(screen.queryByText('처음 초대한 친구예요')).toBeNull();
    expect(cardsShown()).toEqual([TIMETABLE]);

    await restart();
    expect(sheetShown('tour-start')).toBe(false);
  });
});

describe('a Tour left in the middle', () => {
  it('stops with 그만하기 after asking, and is not offered again', async () => {
    const user = await finishOnboarding();
    await start(user);

    await user.press(within(screen.getByTestId('tour-band')).getByRole('button', { name: '그만하기' }));
    await pass(500);
    expect(screen.getByText('둘러보기를 그만할까요?')).toBeVisible();
    await user.press(screen.getByRole('button', { name: '계속하기' }));
    await pass(500);
    expect(screen.getByTestId('tour-band')).toBeVisible();

    await user.press(within(screen.getByTestId('tour-band')).getByRole('button', { name: '그만하기' }));
    await pass(500);
    // The dialog's, over the band's.
    const stops = screen.getAllByRole('button', { name: '그만하기' });
    await user.press(stops.at(-1) ?? stops[0]);
    await pass(1000);
    expect(screen.queryByTestId('tour-band')).toBeNull();
    expect(screen.queryByText(MOCK_FRIEND)).toBeNull();

    await restart();
    expect(sheetShown('tour-start')).toBe(false);
  });

  it('is offered again from its start when the app was closed in the middle', async () => {
    const user = await finishOnboarding();
    await start(user);
    await next(user);

    await restart();
    expect(sheetShown('tour-start')).toBe(true);
    expect(screen.queryByTestId('tour-band')).toBeNull();
  });
});

describe('the Tour from 내 정보', () => {
  it('replays from its first step as 앱 둘러보기', async () => {
    held.onboarded = true;
    const user = await openMain();
    await act(() => {
      router.navigate('/me');
    });
    await pass(500);

    await user.press(screen.getByRole('button', { name: '앱 둘러보기' }));
    await pass(1000);
    await pass(1000);

    expect(screen.getByTestId('tour-band')).toBeVisible();
    expect(lineShown()).toBe('여기가 캠퍼스 지도야. 나, 친구, 파티가 전부 여기 보여.');
  });
});
