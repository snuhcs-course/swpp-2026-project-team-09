/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Opus 5.5   prompted by Jaehyun0320
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { endPractice } from '@/api/practice';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, startApp } from './support/app';
import { answerFirstRun, cardsShown, finishOnboarding, type Held, TIMETABLE, type User } from './support/first-run';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh, tourNeverMet } from './support/mocks';
import { answerMainScreen, askMainServer, ME_ID, PHONE_NOW } from './support/server';
import { signOut } from '@/auth/sign-in';
import { readTour } from '@/storage/tour';

// The Tour after Onboarding (P09, ADR 0016), against the fake main server: its start sheet before the first run's
// cards, its four chapters lit in Practice on the map, an answer, the Quest list, a 모집글 and a room, which asks the
// main server nothing and leaves nothing behind, its end, 건너뛰기 on the start sheet, its offer to a User who met it never,
// its resume after a restart, a sign-out that forgets it, and its replay from 내 정보.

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
  await tourNeverMet();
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
// The signed-in User's name, as the fake main server's Lobby gives it.
const MY_NAME = '홍길동';
// The 모집글 chapter 파티 joins in Practice.
const STORY_POST = '버들골 저녁 러닝 크루';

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

// From the first step of chapter 지도 to the first of chapter AI에게 묻기.
async function toChapterAsk(user: User): Promise<void> {
  await next(user);
  await next(user);
  await next(user);
}

async function pressLit(user: User): Promise<void> {
  await user.press(screen.getByTestId('tour-press'));
  await pass(3000);
  await pass(3000);
}

// Chapters 지도 and AI에게 묻기, from the map to the Quest the answer's main button makes.
async function mapAndAsk(user: User): Promise<void> {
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
  // The answer's own header control, lit: the conversation is kept, and it or the chip over the input shows it again.
  expect(lineShown()).toBe('답을 닫아도 대화는 남아. 여기나 입력창 위 ‘이어서’를 누르면 다시 볼 수 있어.');
  expect(screen.getByTestId('answer-caption')).toBeOnTheScreen();
  await next(user);
  expect(lineShown()).toBe('마음에 들면 눌러서 퀘스트로 만들어 봐.');
  await pressLit(user);
}

// Chapters 퀘스트 and 파티, from the Quest list the Tour opens to the map with the Party's member on it, and the end.
async function questAndParty(user: User): Promise<void> {
  expect(lineShown()).toBe('방금 넣은 게 퀘스트가 됐어. 강의도 약속도 파티도 다 퀘스트야.');
  await next(user);
  expect(lineShown()).toBe('끝낸 건 동그라미를 눌러.');
  await pressLit(user);
  expect(lineShown()).toBe('파티는 여럿이 하는 퀘스트야. 언제, 어디서, 누가 오는지 모집글에 있어.');
  expect(screen.getByText(STORY_POST)).toBeOnTheScreen();
  await next(user);
  expect(lineShown()).toBe('같이 하고 싶으면 참여하기.');
  await pressLit(user);
  expect(lineShown()).toBe('만날 때가 되면 켜. 켠 동안만 멤버끼리 위치가 보여.');
  // The room names the User as the main server does, not as the mock names its own.
  expect(screen.getByText(MY_NAME)).toBeOnTheScreen();
  expect(screen.queryByText('안진영')).toBeNull();
  await pressLit(user);
  expect(lineShown()).toBe('유나가 지도에 떴지? 끄면 다시 안 보여.');
  await next(user);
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
    expect(screen.getByText(/둘러보는 동안 보이는 건 예시고, 아무것도 저장되지 않아/u)).toBeVisible();
    expect(cardsShown()).toEqual([]);
  });

  it('is left for good with 건너뛰기, and the first run’s cards come', async () => {
    const user = await finishOnboarding();

    await pressIn(user, 'tour-start', '건너뛰기');
    expect(sheetShown('tour-start')).toBe(false);
    expect(screen.queryByTestId('tour-example')).toBeNull();
    expect(cardsShown()).toEqual([TIMETABLE]);

    await restart();
    expect(sheetShown('tour-start')).toBe(false);
  });

  it('is offered once to a User past Onboarding whom the phone keeps nothing for', async () => {
    held.onboarded = true;
    const user = await openMain();
    expect(sheetShown('tour-start')).toBe(true);

    await pressIn(user, 'tour-start', '건너뛰기');
    await restart();
    expect(sheetShown('tour-start')).toBe(false);
  });

  it('is offered again after a sign-out, which forgets it', async () => {
    held.onboarded = true;
    const user = await openMain();
    await pressIn(user, 'tour-start', '건너뛰기');
    expect(await readTour(ME_ID)).toEqual({ state: 'declined' });

    await act(() => signOut());
    expect(await readTour(ME_ID)).toBeNull();
  });
});

describe('the Tour in Practice', () => {
  it('lights each step of its four chapters, asks the main server nothing, and leaves nothing behind', async () => {
    const user = await finishOnboarding();
    expect(screen.queryByText(MOCK_FRIEND)).toBeNull();
    const before = server.received().length;

    await start(user);
    expect(screen.getByTestId('tour-example')).toBeVisible();
    expect(screen.getByText(MOCK_FRIEND)).toBeOnTheScreen();
    await mapAndAsk(user);
    await questAndParty(user);
    expect(sheetShown('tour-end')).toBe(true);
    expect(askedSince(before)).toEqual([]);

    await pressIn(user, 'tour-end', '진짜로 시작하기');
    await pass(1000);
    expect(sheetShown('tour-end')).toBe(false);
    expect(screen.queryByTestId('tour-example')).toBeNull();
    for (const practised of [MOCK_FRIEND, '302동식당', '처음 초대한 친구예요', STORY_POST]) {
      expect(screen.queryByText(practised)).toBeNull();
    }
    expect(cardsShown()).toEqual([TIMETABLE]);

    await restart();
    expect(sheetShown('tour-start')).toBe(false);
    // The whole Tour, 14 steps with their answers and screens.
  }, 180_000);
});

describe('a step whose thing has left the screen', () => {
  // As on an iPhone before P09 ticket 12, where the Quest list covered the Tour and was closed to find 샤샤 again.
  it('shows its bubble alone with 다음, also when it waits for a press, and the Tour goes on', async () => {
    const user = await finishOnboarding();
    await start(user);
    await mapAndAsk(user);
    expect(lineShown()).toBe('방금 넣은 게 퀘스트가 됐어. 강의도 약속도 파티도 다 퀘스트야.');
    await next(user);
    expect(lineShown()).toBe('끝낸 건 동그라미를 눌러.');

    await act(() => {
      router.back();
    });
    await pass(3000);
    await pass(3000);
    await pass(500);
    const alone = screen.getByTestId('tour-bubble-alone');
    expect(screen.queryByTestId('tour-hole')).toBeNull();
    expect(within(alone).getByRole('button', { name: '다음' })).toBeOnTheScreen();

    await pressIn(user, 'tour-bubble-alone', '다음');
    await pass(3000);
    await pass(3000);
    expect(lineShown()).toBe('파티는 여럿이 하는 퀘스트야. 언제, 어디서, 누가 오는지 모집글에 있어.');
  }, 120_000);
});

// A Tour the app was closed in, at the first step of chapter AI에게 묻기, and the app opened again.
async function cutOffAtAsk(): Promise<User> {
  const user = await finishOnboarding();
  await start(user);
  await toChapterAsk(user);
  await restart();
  return user;
}

describe('a Tour left in the middle', () => {
  it('is offered again from the chapter reached when the app was closed in the middle', async () => {
    const user = await cutOffAtAsk();
    expect(screen.getByText('이어서 둘러볼래?')).toBeVisible();
    expect(screen.queryByTestId('tour-example')).toBeNull();
    await pressIn(user, 'tour-start', '이어서');
    await pass(1000);
    await pass(1000);
    expect(screen.getByTestId('tour-example')).toBeVisible();
    expect(lineShown()).toBe('궁금한 건 여기에 물어봐. 한번 눌러 볼래?');
  });

  it('is left for good with 그만두기 on the sheet that offers it again', async () => {
    const user = await cutOffAtAsk();
    await pressIn(user, 'tour-start', '그만두기');
    expect(sheetShown('tour-start')).toBe(false);
    expect(cardsShown()).toHaveLength(1);
    await restart();
    expect(sheetShown('tour-start')).toBe(false);
  });
});

describe('the Tour from 내 정보', () => {
  it('replays from its first step as 앱 둘러보기', async () => {
    held.onboarded = true;
    const user = await openMain();
    await pressIn(user, 'tour-start', '건너뛰기');
    await act(() => {
      router.navigate('/me');
    });
    await pass(500);

    await user.press(screen.getByRole('button', { name: '앱 둘러보기' }));
    await pass(500);
    await user.press(within(screen.getByTestId('tour-choices')).getByRole('button', { name: /처음부터 둘러보기/u }));
    await pass(1000);
    await pass(1000);

    expect(screen.getByTestId('tour-example')).toBeVisible();
    expect(lineShown()).toBe('여기가 캠퍼스 지도야. 나, 친구, 파티가 전부 여기 보여.');
  });
});
