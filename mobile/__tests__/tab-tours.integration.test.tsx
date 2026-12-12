/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, fireEvent, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress, startApp } from './support/app';
import { answerFirstRun, type User } from './support/first-run';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh, tabToursUnseen } from './support/mocks';
import { answerParty, RUN } from './support/party';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// The tabs' own tours (P09 ticket 09), against the fake main server: on the real screens after the Tour was skipped,
// with no Practice and no "예시 화면"; each step once; a step whose thing is missing left out and shown on a later visit; the lit thing's own press, which
// ends the tour; and the replay from 내 정보's "앱 둘러보기".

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
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// 내 정보's tour.
const ME_LINES = [
  '시간표를 넣어 두면 AI가 수업 사이 빈 시간에 맞춰 짜 줘.',
  '직접 넣어도 되고, 시간표 사진 한 장이면 돼.',
  '위치는 네가 켤 때만 나가. 친구마다 얼마나 보일지도 정할 수 있어.',
  '친구는 여기서 추가해. ID나 초대 링크로 돼.',
];

// A friend of the mock's, which shows only in Practice.
const MOCK_FRIEND = '강도윤';

async function openTab(path: '/party' | '/events' | '/today' | '/me' | '/main'): Promise<void> {
  await act(() => {
    router.navigate(path);
  });
  // The tab settles before its tour starts, and the tour finds its first thing.
  await pass(1000);
  await pass(1000);
  await pass(1000);
}

// The step on screen: the guide's line, lit in a hole on its thing, with no "예시 화면".
function lineShown(): string {
  expect(screen.getByTestId('tab-tour')).toBeOnTheScreen();
  expect(screen.queryByTestId('tour-bubble-alone')).toBeNull();
  expect(screen.getByTestId('tour-hole')).toBeOnTheScreen();
  expect(screen.queryByTestId('tour-example')).toBeNull();
  const line: unknown = screen.getByTestId('tour-line').props.accessibilityLabel;
  return typeof line === 'string' ? line : '';
}

async function next(user: User): Promise<void> {
  await user.press(within(screen.getByTestId('tour-bubble')).getByRole('button', { name: '다음' }));
  await pass(1000);
}

// Every line of the tour on screen, through its last 다음.
async function linesThrough(user: User): Promise<string[]> {
  const lines: string[] = [];
  while (screen.queryByTestId('tab-tour') !== null && lines.length < 5) {
    lines.push(lineShown());
    // oxlint-disable-next-line no-await-in-loop -- the steps one after another
    await next(user);
  }
  return lines;
}

describe('a tab’s own tour', () => {
  it('lights the 파티 tab’s things once, leaving out 모집글 while none is recruiting', async () => {
    const user = await openMain();
    const before = server.received().length;

    await openTab('/party');
    expect(await linesThrough(user)).toEqual([
      '찾기는 모집 중인 파티, 내 파티는 내가 들어간 파티, 초대는 받은 초대야.',
      '직접 모으고 싶으면 여기서 모집글을 써.',
    ]);
    expect(screen.queryByTestId('tab-tour')).toBeNull();
    expect(screen.queryByText(MOCK_FRIEND)).toBeNull();
    expect(server.received().length).toBeGreaterThan(before);

    await openTab('/events');
    expect(lineShown()).toBe('오늘, 이번 주, 파티 모집 중으로 골라 봐.');
    // Leaving a tab ends its tour; its other steps' things are missing here, so the next visit shows nothing.
    await openTab('/party');
    expect(screen.queryByTestId('tab-tour')).toBeNull();
    await openTab('/events');
    expect(screen.queryByTestId('tab-tour')).toBeNull();
  });

  it('ends on a press of the lit thing, which opens what it opens', async () => {
    const user = await openMain();
    await openTab('/party');
    await next(user);
    expect(lineShown()).toBe('직접 모으고 싶으면 여기서 모집글을 써.');

    const write = screen.getByRole('button', { name: '파티 만들기' });
    await fireEvent(write, 'touchStart');
    await user.press(write);
    await pass(1000);
    expect(screen.queryByTestId('tab-tour')).toBeNull();
    expect(shownAddress()).toBe('/party-form');
  });

  it('lights 내 정보’s four things, scrolling to them', async () => {
    const user = await openMain();
    await openTab('/me');
    expect(await linesThrough(user)).toEqual(ME_LINES);
  });
});

describe('a step left out for its missing thing', () => {
  it('is shown alone on a later visit once its thing is there, and not again', async () => {
    const user = await openMain();
    await openTab('/party');
    expect(await linesThrough(user)).toHaveLength(2);

    // A 모집글 is recruiting when the app is opened again.
    answerParty(server, { recruiting: [RUN] });
    await screen.unmount();
    await startApp();
    await pass(1000);
    await openTab('/party');
    expect(await linesThrough(user)).toEqual(['모집글을 누르면 언제, 어디서, 누가 오는지 보고 참여할 수 있어.']);

    await openTab('/main');
    await openTab('/party');
    expect(screen.queryByTestId('tab-tour')).toBeNull();
  });
});

describe('a tab’s own tour left with 건너뛰기', () => {
  it('ends with 건너뛰기 in the guide’s bubble, and is not shown again', async () => {
    const user = await openMain();
    await openTab('/party');
    expect(lineShown()).toBe('찾기는 모집 중인 파티, 내 파티는 내가 들어간 파티, 초대는 받은 초대야.');

    await user.press(within(screen.getByTestId('tour-bubble')).getByRole('button', { name: '건너뛰기' }));
    await pass(1000);
    expect(screen.queryByTestId('tab-tour')).toBeNull();
    expect(shownAddress()).toBe('/party');

    // Every step of the tab counts as seen, also the 모집글's, whose thing was missing.
    answerParty(server, { recruiting: [RUN] });
    await screen.unmount();
    await startApp();
    await pass(1000);
    await openTab('/party');
    expect(screen.queryByTestId('tab-tour')).toBeNull();
  });
});

describe('a replay of the tab in front', () => {
  it('shows 내 정보’s whole tour from 내 정보, after a touch of the lit thing cut its tour short', async () => {
    const user = await openMain();
    await openTab('/me');
    await next(user);
    await next(user);
    expect(lineShown()).toBe(ME_LINES[2]);
    // A touch of the lit 위치 공유 ends the tour on 내 정보, with 친구 관리's step not seen yet.
    await fireEvent(screen.getAllByText('위치 공유')[0], 'touchStart');
    await pass(1000);
    expect(screen.queryByTestId('tab-tour')).toBeNull();

    await user.press(screen.getByRole('button', { name: '앱 둘러보기' }));
    await pass(500);
    await user.press(within(screen.getByTestId('tour-choices')).getByRole('button', { name: '내 정보 탭' }));
    await pass(1000);
    await pass(1000);
    await pass(1000);
    expect(shownAddress()).toBe('/me');
    expect(await linesThrough(user)).toEqual(ME_LINES);

    // The ask is over: a later visit shows nothing again.
    await openTab('/main');
    await openTab('/me');
    expect(screen.queryByTestId('tab-tour')).toBeNull();
  });
});

describe('the tabs’ own tours elsewhere', () => {
  it('has none on the map, also after a restart', async () => {
    await openMain();
    expect(screen.queryByTestId('tab-tour')).toBeNull();
    await screen.unmount();
    await startApp();
    await pass(1000);
    expect(screen.queryByTestId('tab-tour')).toBeNull();
  });

  it('is shown again from 내 정보’s 앱 둘러보기, for the tab chosen', async () => {
    const user = await openMain();
    await openTab('/events');
    await linesThrough(user);
    await openTab('/me');
    await linesThrough(user);

    await user.press(screen.getByRole('button', { name: '앱 둘러보기' }));
    await pass(500);
    await user.press(within(screen.getByTestId('tour-choices')).getByRole('button', { name: '행사 탭' }));
    await pass(1000);
    await pass(1000);
    await pass(1000);
    expect(shownAddress()).toBe('/events');
    expect(lineShown()).toBe('오늘, 이번 주, 파티 모집 중으로 골라 봐.');
  });
});

describe('when a tab’s own tour starts', () => {
  it('starts as soon as its first thing is on screen, before the tab has settled', async () => {
    await openMain();
    await act(() => {
      router.navigate('/party');
    });
    await pass(200);
    expect(screen.queryByTestId('tab-tour')).toBeNull();

    // 300 ms after the tab came to the front, with 찾기's tabs on screen; the step then finds its thing.
    await pass(200);
    expect(screen.getByTestId('tab-tour')).toBeOnTheScreen();
    await pass(600);
    expect(lineShown()).toBe('찾기는 모집 중인 파티, 내 파티는 내가 들어간 파티, 초대는 받은 초대야.');
  });
});
