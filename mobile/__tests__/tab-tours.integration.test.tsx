/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { endPractice } from '@/api/practice';
import { practiceOn } from '@/api/practice-on';
import { TAB_TOURS, type TourTab } from '@/features/tour/tab-tours';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress, startApp } from './support/app';
import { holdBackButton } from './support/back';
import { answerFirstRun, type User } from './support/first-run';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh, tabToursUnseen } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// The tabs' own tours (P09 tickets 09 and 11), against the fake main server, for a User whose own tabs are empty: each
// runs in Practice on example data under "예시 화면" with every step's thing lit, asks the main server nothing, and
// gives the User's own tab back, fetched anew, when it ends by its last 다음, 건너뛰기, Android's back button, a press of
// the lit thing or leaving the tab; and the replay from 내 정보's "앱 둘러보기".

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
  // The Tour declined, as `startFresh` keeps it.
  await startFresh();
  await tabToursUnseen();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerFirstRun(server).onboarded = true;
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  // A test that failed in the middle of a tour leaves no Practice to the next.
  endPractice();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function linesOf(tab: TourTab): string[] {
  return TAB_TOURS[tab].map(({ says }) => says);
}

// A 모집글 of the examples, on 찾기 only in Practice: the fake main server lists none.
const EXAMPLE_POST = '버들골 저녁 러닝 크루';

function exampleShown(): boolean {
  return screen.queryAllByText(EXAMPLE_POST).length > 0;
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

async function openTab(path: '/party' | '/events' | '/today' | '/me' | '/main'): Promise<void> {
  await act(() => {
    router.navigate(path);
  });
  // The tab draws its examples, and the tour finds its first thing.
  await pass(1000);
  await pass(1000);
}

// The step on screen: the guide's line, lit in a hole on its thing, under "예시 화면".
function lineShown(): string {
  expect(screen.getByTestId('tab-tour')).toBeOnTheScreen();
  expect(screen.queryByTestId('tour-bubble-alone')).toBeNull();
  expect(screen.getByTestId('tour-hole')).toBeOnTheScreen();
  expect(screen.getByTestId('tour-example')).toBeVisible();
  expect(practiceOn()).toBe(true);
  const line: unknown = screen.getByTestId('tour-line').props.accessibilityLabel;
  return typeof line === 'string' ? line : '';
}

// The tour is over, and Practice with it.
function expectTourGone(): void {
  expect(screen.queryByTestId('tab-tour')).toBeNull();
  expect(screen.queryByTestId('tour-example')).toBeNull();
  expect(practiceOn()).toBe(false);
}

async function pressInBubble(user: User, name: string): Promise<void> {
  await user.press(within(screen.getByTestId('tour-bubble')).getByRole('button', { name }));
  await pass(1000);
}

// Every line of the tour on screen, through its last 다음.
async function linesThrough(user: User): Promise<string[]> {
  const lines: string[] = [];
  while (screen.queryByTestId('tab-tour') !== null && lines.length < 5) {
    lines.push(lineShown());
    // oxlint-disable-next-line no-await-in-loop -- the steps one after another
    await pressInBubble(user, '다음');
  }
  return lines;
}

describe('a tab’s own tour, for a User whose tabs are empty', () => {
  it('runs 파티’s on examples under 예시 화면, asks the main server nothing, and gives the real tab back', async () => {
    const user = await openMain();
    const before = server.received().length;

    await openTab('/party');
    expect(lineShown()).toBe(linesOf('party')[0]);
    expect(exampleShown()).toBe(true);
    await pressInBubble(user, '다음');
    expect(lineShown()).toBe(linesOf('party')[1]);
    await pressInBubble(user, '다음');
    expect(lineShown()).toBe(linesOf('party')[2]);
    expect(askedSince(before)).toEqual([]);

    await pressInBubble(user, '다음');
    expectTourGone();
    expect(shownAddress()).toBe('/party');
    // The User's own 찾기, asked of the main server anew, with nothing of the examples left.
    expect(exampleShown()).toBe(false);
    expect(askedSince(before).length).toBeGreaterThan(0);

    // Seen: not again on a later visit, nor after a restart.
    await openTab('/main');
    await openTab('/party');
    expectTourGone();
    await screen.unmount();
    await startApp();
    await pass(1000);
    await openTab('/party');
    expectTourGone();
  });
});

describe('the other tabs’ own tours', () => {
  it.each<TourTab>(['events', 'today', 'me'])('lights every step of %s’s tour on examples', async (tab) => {
    const user = await openMain();
    const before = server.received().length;

    await openTab(`/${tab}`);
    expect(await linesThrough(user)).toEqual(linesOf(tab));
    expectTourGone();
    expect(shownAddress()).toBe(`/${tab}`);
    expect(askedSince(before).length).toBeGreaterThan(0);
  });

  it('starts as the tab comes to the front, with 예시 화면 from the first frame', async () => {
    await openMain();
    await act(() => {
      router.navigate('/party');
    });
    // Practice is on before the tab's own lists are asked for, and the mark with it.
    expect(practiceOn()).toBe(true);
    expect(screen.getByTestId('tour-example')).toBeVisible();
    expect(screen.queryByTestId('tour-bubble')).toBeNull();

    await pass(1000);
    expect(lineShown()).toBe(linesOf('party')[0]);
  });
});

describe('a tab’s own tour cut short', () => {
  it('ends with 건너뛰기 in the guide’s bubble, and is not shown again', async () => {
    const user = await openMain();
    await openTab('/party');
    expect(lineShown()).toBe(linesOf('party')[0]);

    await pressInBubble(user, '건너뛰기');
    expectTourGone();
    expect(exampleShown()).toBe(false);
    expect(shownAddress()).toBe('/party');

    await openTab('/main');
    await openTab('/party');
    expectTourGone();
  });

  it('ends with Android’s back button, on its tab', async () => {
    const back = holdBackButton();
    await openMain();
    await openTab('/events');
    expect(lineShown()).toBe(linesOf('events')[0]);

    expect(await back()).toBe(true);
    await pass(1000);
    expectTourGone();
    expect(shownAddress()).toBe('/events');
  });
});

describe('a tab’s own tour left by a press or by leaving', () => {
  it('ends on a press of the lit thing, which is an example and opens nothing', async () => {
    const user = await openMain();
    const before = server.received().length;
    await openTab('/party');
    await pressInBubble(user, '다음');
    expect(lineShown()).toBe(linesOf('party')[1]);

    await user.press(screen.getByTestId('tab-tour-lit'));
    await pass(1000);
    expectTourGone();
    expect(shownAddress()).toBe('/party');
    // No example 모집글 was asked of the main server.
    expect(askedSince(before).filter((route) => route.includes('/quests/'))).toEqual([]);
  });

  it('ends when the User leaves the tab', async () => {
    await openMain();
    await openTab('/today');
    expect(lineShown()).toBe(linesOf('today')[0]);

    await openTab('/main');
    expectTourGone();
    await openTab('/today');
    expectTourGone();
  });
});

// A row of the sheet 내 정보's "앱 둘러보기" opens.
async function ask(user: User, row: string): Promise<void> {
  await user.press(screen.getByRole('button', { name: '앱 둘러보기' }));
  await pass(500);
  await user.press(within(screen.getByTestId('tour-choices')).getByRole('button', { name: row }));
  await pass(1000);
  await pass(1000);
}

describe('a replay from 내 정보’s 앱 둘러보기', () => {
  it('shows 내 정보’s whole tour again on 내 정보, the tab in front', async () => {
    const user = await openMain();
    await openTab('/me');
    await pressInBubble(user, '건너뛰기');
    expectTourGone();

    await ask(user, '내 정보 탭');
    expect(shownAddress()).toBe('/me');
    expect(await linesThrough(user)).toEqual(linesOf('me'));

    // The ask is over: a later visit shows nothing again.
    await openTab('/main');
    await openTab('/me');
    expectTourGone();
  });

  it('shows another tab’s tour there, though it was seen', async () => {
    const user = await openMain();
    await openTab('/events');
    await linesThrough(user);
    await openTab('/me');
    await linesThrough(user);

    await ask(user, '행사 탭');
    expect(shownAddress()).toBe('/events');
    expect(await linesThrough(user)).toEqual(linesOf('events'));
  });
});

describe('the tabs’ own tours elsewhere', () => {
  it('has none on the map, also after a restart', async () => {
    await openMain();
    expectTourGone();
    await screen.unmount();
    await startApp();
    await pass(1000);
    expectTourGone();
  });
});
