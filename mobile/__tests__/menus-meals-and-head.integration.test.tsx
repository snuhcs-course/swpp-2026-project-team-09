/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { act, fireEvent } from '@testing-library/react-native';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, type ViewStyle } from 'react-native';
import { color, space } from '@/design-system';
import { openMenus } from '@/screens/main/map-bottom';
import { pass, screen } from './support/app';
import { answerDining } from './support/dining';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';
import { swipe } from './support/swipe';

// The menu panel's meals and head (A04 tickets 18 and 19), against the fake main server. Its days are 6 October 2026,
// a Tuesday, and the six after. Moved from `menus-screen` for its length.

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

const TUESDAY = '10월 6일 화요일';
const WEDNESDAY = '10월 7일 수요일';

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  const server: FakeServer = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerDining(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

// As a 식당 pin's 메뉴 보기 opens it, at the meal served next.
async function openFromStack(): Promise<User> {
  const user = await openMain();
  await act(() => {
    openMenus();
  });
  await pass(500);
  return user;
}

// The user's words (2026-11-29, A04 ticket 18): on the 파티 tab a sideways swipe moves between 찾기, 내 파티 and 초대;
// on the 메뉴 screen, whose 아침, 점심 and 저녁 are the same tabs, it did nothing ("이것만 수정해줘"). Both now swipe
// through the one `TabSwipe`. Partitions: a swipe left and right from 점심, past 저녁 and 아침, and from the left edge;
// a meal left scrolled and come back to. Expected values: the next or the previous meal, no further than the ends, none
// from the edge (the edge's back); each meal at the place it was left, a meal not yet seen at its top.
const MEAL_SWIPE = 'menus-meal-swipe';

// The panel's list scrolled to `y`, as the phone tells it.
async function scrolled(y: number): Promise<void> {
  const [first] = screen.getAllByTestId('menu-restaurant');
  if (first === undefined) {
    throw new Error('No restaurant');
  }
  await fireEvent.scroll(first, { nativeEvent: { contentOffset: { x: 0, y } } });
}
const LEFT = { fromX: 200, dx: -120 };
const RIGHT = { fromX: 200, dx: 120 };

describe('a sideways swipe between the meals', () => {
  it('moves to the next meal on a swipe left and the previous on a swipe right, no further than the ends', async () => {
    jest.setSystemTime(new Date('2026-10-06T10:00:00+09:00'));
    await openFromStack();

    await swipe(MEAL_SWIPE, LEFT);
    expect(screen.getByRole('tab', { name: '저녁' })).toBeSelected();
    await swipe(MEAL_SWIPE, LEFT);
    expect(screen.getByRole('tab', { name: '저녁' })).toBeSelected();
    await swipe(MEAL_SWIPE, RIGHT);
    await swipe(MEAL_SWIPE, RIGHT);
    expect(screen.getByRole('tab', { name: '아침' })).toBeSelected();
    await swipe(MEAL_SWIPE, RIGHT);
    expect(screen.getByRole('tab', { name: '아침' })).toBeSelected();
  });

  it('leaves a swipe from the left edge to the edge, which goes back', async () => {
    jest.setSystemTime(new Date('2026-10-06T10:00:00+09:00'));
    await openFromStack();

    await swipe(MEAL_SWIPE, { fromX: 4, dx: 120 });

    expect(screen.getByRole('tab', { name: '점심' })).toBeSelected();
  });

  it("keeps each meal's scroll place, and opens a meal not yet seen at its top", async () => {
    jest.setSystemTime(new Date('2026-10-06T10:00:00+09:00'));
    const user = await openFromStack();
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');
    await scrolled(300);

    await user.press(screen.getByRole('tab', { name: '저녁' }));
    await pass(50);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 0, animated: false });
    await swipe(MEAL_SWIPE, RIGHT);
    await pass(50);

    expect(screen.getByRole('tab', { name: '점심' })).toBeSelected();
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 300, animated: false });
  });
});

// #823's review (A04 ticket 19): on Android the place was given back while the list of the meal before was still
// laid out, so a shorter list cut it, and the cut place was heard as the meal's own; and the places were kept for every
// day alike. Partitions: a scroll heard between the change of meal and the place given back, as Android's cut or a
// fling's last report; another day chosen. Expected values: neither heard; a meal not yet seen on the new day at its top.
describe("each meal's place, once the meal changes", () => {
  it('hears no scroll until the place is given back on the next frame', async () => {
    jest.setSystemTime(new Date('2026-10-06T10:00:00+09:00'));
    const user = await openFromStack();
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');
    await scrolled(300);
    await user.press(screen.getByRole('tab', { name: '아침' }));
    await pass(50);

    // Back at 점심, the shorter list of 아침 still laid out cuts the scroll to its length before the next frame; a
    // press of `fireEvent` lets no time pass.
    await fireEvent.press(screen.getByRole('tab', { name: '점심' }));
    await scrolled(40);
    await pass(50);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 300, animated: false });
    await user.press(screen.getByRole('tab', { name: '아침' }));
    await pass(50);
    await user.press(screen.getByRole('tab', { name: '점심' }));
    await pass(50);

    expect(scrollTo).toHaveBeenLastCalledWith({ y: 300, animated: false });
  });
});

describe("each meal's place, once another day is chosen", () => {
  it('opens a meal not yet seen on another day at its top', async () => {
    jest.setSystemTime(new Date('2026-10-06T10:00:00+09:00'));
    const user = await openFromStack();
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');
    await scrolled(300);
    await user.press(screen.getByRole('tab', { name: '저녁' }));
    await pass(50);

    await user.press(screen.getByRole('button', { name: WEDNESDAY }));
    await pass(500);
    await user.press(screen.getByRole('tab', { name: '점심' }));
    await pass(50);

    expect(scrollTo).toHaveBeenLastCalledWith({ y: 0, animated: false });
  });

  // #825's review: a new day forgot the meal on screen too, while its list stayed where it was.
  it('keeps the place of the meal on screen when another day is chosen', async () => {
    jest.setSystemTime(new Date('2026-10-06T10:00:00+09:00'));
    const user = await openFromStack();
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');
    await scrolled(300);

    await user.press(screen.getByRole('button', { name: WEDNESDAY }));
    await pass(500);
    await user.press(screen.getByRole('tab', { name: '저녁' }));
    await pass(50);
    await user.press(screen.getByRole('tab', { name: '점심' }));
    await pass(50);

    expect(scrollTo).toHaveBeenLastCalledWith({ y: 300, animated: false });
  });
});

// The user's words (2026-11-29, A04 ticket 19): "X에는 동그라미를 별로 넣고 싶지는 않아 … 다른 탭처럼 메뉴 폰트 맞추고
// 하단에 가로줄로 구분선 넣고 싶기도 하네". The screen stays a full screen; its head is a tab's, as 파티's and 오늘's:
// "메뉴" in the tabs' title at the left, the hairline under the head, and ✕ "닫기" at the right, where 파티 has its
// magnifier. Expected values: the tabs' title, 25 on 32 in bold; the line of 1 in the border colour; ✕ after the title.
type Found = ReturnType<typeof screen.getByRole>;

// Where a part stands among a row's own children: the one it is in.
function placeIn(row: Found | null, part: Found): number {
  let at: Found | null = part;
  while (at !== null && at.parent !== row) {
    at = at.parent;
  }
  return at === null || row === null ? -1 : row.children.indexOf(at);
}

describe("the panel's head", () => {
  it("is a tab's head, with ✕ 닫기 at its right", async () => {
    await openFromStack();
    const title = screen.getByRole('header', { name: '메뉴' });
    const row = title.parent;
    const close = screen.getByRole('button', { name: '닫기' });

    expect(title).toHaveStyle({ fontSize: 25, lineHeight: 32 });
    expect(row?.parent).toHaveStyle({ borderBottomWidth: 1, borderBottomColor: color.border });
    expect(placeIn(row, close)).toBeGreaterThan(placeIn(row, title));
  });

  it('is closed by ✕', async () => {
    const back = jest.spyOn(router, 'back');
    const user = await openFromStack();

    await user.press(screen.getByRole('button', { name: '닫기' }));

    expect(back).toHaveBeenCalledTimes(1);
  });

  // The user's phone (2026-11-30, A04 ticket 23): "메뉴 하단의 가로선이랑 날짜 탭들이랑 너무 딱 붙어 있는 것만 수정해서
  // 머지해줘". The day strip keeps the room under the head's line that the 파티 tab's first row leaves, 12.
  it("leaves the 파티 tab's room between the head's line and the days", async () => {
    await openFromStack();
    let strip = screen.getByRole('button', { name: TUESDAY }).parent;
    while (strip !== null && strip.props.contentContainerStyle === undefined) {
      strip = strip.parent;
    }
    const style: unknown = strip?.props.contentContainerStyle;

    expect(StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style])).toMatchObject({
      paddingTop: space[3],
    });
  });
});
