/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Fable 5.2  prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, fireEvent, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { FRIEND_PANEL_INSET } from '@/screens/main/friend-panel-inset';
import { LISTS } from '@/screens/main/layout';
import { color, font, mapMark } from '@/design-system';
import { glass } from '@/design-system/tokens';
import { pass, screen } from './support/app';
import { FRIEND_PILL } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';

// The friend panel's received requests and the dot on the map's 친구 button (P06 ticket 191), against the mocks: twelve
// Friends, two with their location off, and three Friend Requests sent to the User (한도경, 김하늘, 박서준).

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const SEARCH = '친구 검색';
const REQUESTS = '받은 요청 · 3';
const DOT = 'friend-request:dot';

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function openPanel(): Promise<User> {
  const user = await openMain();
  await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
  return user;
}

function block(): ReturnType<typeof within> {
  return within(screen.getByTestId('received-requests'));
}

function requestNames(): string[] {
  return block()
    .getAllByRole('button', { name: /님의 요청 수락$/u })
    .map((button) => String(button.props.accessibilityLabel).replace('님의 요청 수락', ''));
}

// Presses the first button of each name in turn, each after the mock answered the one before.
async function pressInTurn(user: User, names: readonly string[]): Promise<void> {
  await names.reduce(async (before, name) => {
    await before;
    const [first] = screen.getAllByRole('button', { name });
    if (first === undefined) {
      throw new Error(`no button ${name}`);
    }
    await user.press(first);
    await pass(1000);
  }, Promise.resolve());
}

// 오늘's count of what waits for the User.
function todayCount(): number {
  const label = String(screen.getByRole('tab', { name: /^오늘/u }).props.accessibilityLabel);
  return Number(/답할 것 (\d+)개/u.exec(label)?.[1] ?? 0);
}

describe("the friend panel's received requests", () => {
  it('stand between the search and the chips, each with 거절 and 수락 in words', async () => {
    await openPanel();

    expect(screen.getByRole('header', { name: REQUESTS })).toBeVisible();
    expect(requestNames()).toEqual(['한도경', '김하늘', '박서준']);
    expect(block().getByText('산업공학과')).toBeVisible();
    expect(block().getAllByRole('button', { name: /님의 요청 거절$/u })).toHaveLength(3);
    expect(block().getAllByText('수락')).toHaveLength(3);
    expect(block().getAllByText('거절')).toHaveLength(3);
  });
});

describe("the friend panel's received requests' title", () => {
  // The owner's change to the pictures (2026-12-02): the title as the groups' titles are, not a number in a circle.
  it('are titled as the groups are, "받은 요청 · 3" in their words and style', async () => {
    await openPanel();

    const title = screen.getByRole('header', { name: REQUESTS });
    const group = screen.getByRole('header', { name: '위치 켜짐 · 10' });
    expect(title).toHaveTextContent(REQUESTS, { exact: true });
    const look = { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: color.inkMuted };
    expect(group).toHaveStyle(look);
    expect(title).toHaveStyle(look);
  });
});

describe("the friend panel's received requests on the friend rows' column", () => {
  // The owner on the pictures (2026-12-02): the requests' faces and names did not line up with the Friends' under them.
  it('draws each request as a friend row is drawn, inside the same side insets as the Friends', async () => {
    await openPanel();

    const inset = { paddingLeft: FRIEND_PANEL_INSET.left, paddingRight: FRIEND_PANEL_INSET.right };
    expect(screen.getByTestId('friend-panel-list').props.contentContainerStyle).toMatchObject(inset);
    expect(screen.getByTestId('received-requests')).toHaveStyle(inset);
    expect(block().getAllByTestId('list-row')).toHaveLength(3);
  });
});

// P06-205: the owner saw the band as a block of its own colour inside the glass panel.
describe("the friend panel's received requests' part", () => {
  it("stands on the panel's own ground, a hairline under it", async () => {
    await openPanel();

    const part = screen.getByTestId('received-requests');
    expect(part).not.toHaveStyle({ backgroundColor: glass.field.ground });
    expect(part).toHaveStyle({ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.border });
  });
});

describe("the friend panel's received requests, under the chips and the search", () => {
  it('stay where they are whichever chip is chosen, as the chips filter only the Friends', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '위치 꺼짐 2' }));

    expect(screen.getByRole('header', { name: REQUESTS })).toBeVisible();
    expect(requestNames()).toEqual(['한도경', '김하늘', '박서준']);
  });

  it('hide while the User searches, and come back when the search is cleared', async () => {
    const user = await openPanel();

    await user.type(screen.getByLabelText(SEARCH), '김민');
    expect(screen.queryByTestId('received-requests')).toBeNull();

    await user.press(screen.getByRole('button', { name: '지우기' }));
    expect(screen.getByRole('header', { name: REQUESTS })).toBeVisible();
  });

  it('are absent when no request waits', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'listFriendRequests';
    await openPanel();

    expect(screen.queryByTestId('received-requests')).toBeNull();
    expect(screen.queryByText(/^받은 요청/u)).toBeNull();
  });
});

describe('answering a received request in the friend panel', () => {
  it('makes the two Friends on 수락, and the request leaves the block', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '한도경님의 요청 수락' }));
    await pass(1000);

    expect(screen.getByRole('header', { name: '받은 요청 · 2' })).toBeVisible();
    expect(requestNames()).toEqual(['김하늘', '박서준']);
    expect(screen.getByRole('header', { name: '친구 13' })).toBeVisible();
  });

  it('drops it on 거절 without making a Friend', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '김하늘님의 요청 거절' }));
    await pass(1000);

    expect(requestNames()).toEqual(['한도경', '박서준']);
    expect(screen.getByRole('header', { name: '친구 12' })).toBeVisible();
  });
});

describe("the friend panel's rows and footer", () => {
  it('shows a row under "위치 꺼짐" with its name and department only', async () => {
    await openPanel();

    const list = within(screen.getByTestId('friend-panel-list'));
    expect(list.getByText('위치 꺼짐 · 2')).toBeVisible();
    expect(list.queryByText('위치 꺼짐')).toBeNull();
    expect(list.getByText('심리학과')).toBeVisible();
  });

  it('has "위치 공유 설정" and "친구 추가" as two buttons of one width on the footer floor', async () => {
    await openPanel();

    const floor = within(screen.getByTestId('footer-floor'));
    const share = floor.getByRole('button', { name: '위치 공유 설정' });
    const add = floor.getByRole('button', { name: '친구 추가' });
    expect(screen.getByTestId('friend-panel-share')).toHaveStyle({ flex: 1 });
    expect(screen.getByTestId('friend-panel-add')).toHaveStyle({ flex: 1 });
    expect(share).toBeVisible();
    expect(add).toBeVisible();
  });
});

// The list's own events as a phone gives them: 500 of its 900 show.
async function fill(): Promise<void> {
  const list = screen.getByTestId('friend-panel-list');
  await fireEvent(list, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 500 } } });
  await fireEvent(list, 'contentSizeChange', 300, 900);
}

// The panel stays mounted while its list is drawn anew at each opening, so each opening starts at the top (#992's
// review).
describe("the friend panel's list over the footer floor", () => {
  it('fades again when the panel is opened anew after its list was scrolled to the end', async () => {
    const user = await openPanel();
    await fill();
    await fireEvent.scroll(screen.getByTestId('friend-panel-list'), {
      nativeEvent: {
        contentOffset: { x: 0, y: 400 },
        contentSize: { width: 300, height: 900 },
        layoutMeasurement: { width: 300, height: 500 },
      },
    });
    expect(screen.queryByTestId('footer-floor-fade')).toBeNull();

    await user.press(screen.getByRole('button', { name: '친구 패널 닫기' }));
    await pass(300);
    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
    await fill();

    expect(screen.getByTestId('footer-floor-fade')).toBeOnTheScreen();
  });
});

describe("the dot on the map's 친구 button", () => {
  // P06-205: the pill drew its own dot, further onto the pill than any other red dot; the owner wants the map marks' one.
  it("is the map marks' red dot at the pill's upper right, half over its edge", async () => {
    await openMain();

    const pill = screen.getByRole('button', { name: FRIEND_PILL });
    const onEdge = (1 - Math.SQRT1_2) * (LISTS.header / 2) - mapMark.badge.dot.side / 2;
    expect(within(pill).getByTestId(DOT)).toHaveStyle({
      position: 'absolute',
      top: onEdge,
      right: onEdge,
      width: mapMark.badge.dot.side,
      borderColor: color.surface,
      backgroundColor: color.danger,
    });
  });

  it('shows while a received request waits, with 오늘 counting the same requests', async () => {
    await openMain();

    expect(screen.getByTestId(DOT)).toBeVisible();
    expect(screen.getByRole('button', { name: FRIEND_PILL })).toHaveAccessibilityValue({
      text: '12명, 받은 요청 있음',
    });
  });

  it('goes with 오늘’s count when the last request is answered in the panel', async () => {
    const user = await openMain();
    const before = todayCount();
    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));

    await pressInTurn(user, ['한도경님의 요청 거절', '김하늘님의 요청 거절']);
    await user.press(screen.getByRole('button', { name: '닫기' }));
    expect(screen.getByTestId(DOT)).toBeVisible();
    expect(todayCount()).toBe(before - 2);

    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
    await user.press(screen.getByRole('button', { name: '박서준님의 요청 수락' }));
    await pass(1000);
    await user.press(screen.getByRole('button', { name: '닫기' }));

    expect(screen.queryByTestId(DOT)).toBeNull();
    expect(todayCount()).toBe(before - 3);
  });
});

describe("the dot on the map's 친구 button, answered elsewhere or with none", () => {
  it("goes when the requests are answered on 내 정보's 친구 요청 screen", async () => {
    const user = await openMain();
    await act(() => {
      router.push('/me/friends/requests');
    });
    await pass(500);

    await pressInTurn(user, ['거절', '거절', '거절']);
    await act(() => {
      router.navigate('/main');
    });
    await pass(500);

    expect(screen.queryByTestId(DOT)).toBeNull();
  });

  it('is absent when no request waits', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'listFriendRequests';
    await openMain();

    expect(screen.queryByTestId(DOT)).toBeNull();
    expect(screen.getByRole('button', { name: FRIEND_PILL })).toHaveAccessibilityValue({ text: '12명' });
  });
});
