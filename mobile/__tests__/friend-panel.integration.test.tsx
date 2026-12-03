/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { font } from '@/design-system';
import { screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { FRIEND_PILL } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, press } from './support/markers';
import { startFresh } from './support/mocks';

// The friend panel, the `MainFriends` frame, against the mocks: the frame's twelve Friends, four free, five in class,
// one moving and two with their location off.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const SEARCH = '친구 검색';

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function openPanel(): Promise<Awaited<ReturnType<typeof openMain>>> {
  const user = await openMain();
  await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
  return user;
}

// The Friends in the panel, by the names on their buttons, in the panel's order.
function shownFriends(): string[] {
  return screen
    .getAllByRole('button', { name: /님과 파티 모집하기$/u })
    .map((button) => String(button.props.accessibilityLabel).replace('님과 파티 모집하기', ''));
}

// The groups' heads over the Friends, not the received requests' above the chips.
function sectionHeaders(): unknown[] {
  return within(screen.getByTestId('friend-panel-list'))
    .queryAllByRole('header')
    .map((header) => header.props.children as unknown)
    .filter((words) => typeof words === 'string' && words.includes(' · '));
}

describe('the friend panel', () => {
  it('opens from the friend pill with every Friend, grouped by the location on or off', async () => {
    await openPanel();

    expect(screen.getByRole('header', { name: '친구 12' })).toBeVisible();
    expect(sectionHeaders()).toEqual(['위치 켜짐 · 10', '위치 꺼짐 · 2']);
    expect(shownFriends()).toEqual([
      '강도윤',
      '김민준',
      '박지호',
      '윤태오',
      '이서연',
      '임채원',
      '정하은',
      '조수아',
      '최유나',
      '한지민',
      '서지우',
      '신예린',
    ]);
    expect(screen.getByText('심리학과')).toBeVisible();
  });

  it("sets its title as a tab's bar does: 25 Bold, in a row 50 high with 4 on top (P06 ticket 17)", async () => {
    await openPanel();

    const title = screen.getByRole('header', { name: '친구 12' });
    expect(title).toHaveStyle({ fontFamily: font.bold, fontSize: 25, lineHeight: 32 });
    expect(title.parent).toHaveStyle({ height: 50, paddingTop: 4 });
  });

  it("closes with ✕,with a press on the scrim and with Android's back button", async () => {
    const pressBack = holdBackButton();
    const user = await openPanel();
    await user.press(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('header', { name: '친구 12' })).toBeNull();

    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
    await user.press(screen.getByRole('button', { name: '친구 패널 닫기' }));
    expect(screen.queryByRole('header', { name: '친구 12' })).toBeNull();

    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
    expect(await pressBack()).toBe(true);
    expect(screen.queryByRole('header', { name: '친구 12' })).toBeNull();
  });
});

describe("Android's back button over the friend panel", () => {
  it('closes the panel before the card under it', async () => {
    const pressBack = holdBackButton();
    const user = await openMain();
    await press(user, FRIEND);
    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));

    await pressBack();
    expect(screen.queryByRole('header', { name: '친구 12' })).toBeNull();
    expect(screen.getByTestId('map-card')).toBeVisible();

    await pressBack();
    expect(screen.queryByTestId('map-card')).toBeNull();
  });
});

describe("the friend panel's search and chips", () => {
  // The user's word (2026-11-28): "학과 검색은 필요 없을 것 같아."
  it('filters by name only, not by department, and says so when nobody is found', async () => {
    const user = await openPanel();
    expect(screen.getByPlaceholderText('친구 검색')).toBeVisible();

    await user.type(screen.getByLabelText(SEARCH), '컴퓨터');
    expect(screen.getByText('결과 없음')).toBeVisible();

    await user.press(screen.getByRole('button', { name: '지우기' }));
    await user.type(screen.getByLabelText(SEARCH), '김민');
    expect(shownFriends()).toEqual(['김민준']);
    expect(sectionHeaders()).toEqual([]);

    await user.press(screen.getByRole('button', { name: '지우기' }));
    await user.type(screen.getByLabelText(SEARCH), '서지');
    expect(shownFriends()).toEqual(['서지우']);

    await user.type(screen.getByLabelText(SEARCH), '호');
    expect(screen.getByText('결과 없음')).toBeVisible();
  });

  it('filters by its chips, whose counts stay', async () => {
    const user = await openPanel();
    expect(screen.getByRole('button', { name: '전체 12' })).toBeSelected();

    await user.press(screen.getByRole('button', { name: '위치 꺼짐 2' }));

    expect(shownFriends()).toEqual(['서지우', '신예린']);
    for (const chip of ['전체 12', '위치 켜짐 10']) {
      expect(screen.getByRole('button', { name: chip })).not.toBeSelected();
    }
  });

  it('hides a chip whose count is 0, except 전체', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'listFriends';
    await openPanel();

    expect(screen.getByRole('button', { name: '전체 0' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^위치 켜짐/u })).toBeNull();
    expect(screen.queryByRole('button', { name: /^위치 꺼짐/u })).toBeNull();
  });
});

describe("the friend panel's search of Hangul being typed", () => {
  // The phone's keyboard gives '미' before '민', and 'ㅁ' before both (reported on 2026-11-28 with 'ㅋㅓㅁ' and 결과 없음).
  it('narrows while a Hangul syllable is still being composed, and by first consonants', async () => {
    const user = await openPanel();

    await user.type(screen.getByLabelText(SEARCH), '김미');
    expect(shownFriends()).toEqual(['김민준']);

    await user.press(screen.getByRole('button', { name: '지우기' }));
    await user.type(screen.getByLabelText(SEARCH), 'ㅅㅈ');
    expect(shownFriends()).toEqual(['서지우']);
  });
});

describe("the friend panel's footer and buttons", () => {
  it.each([
    ["the frame's twelve Friends", undefined],
    ['no Friends', 'listFriends'],
  ])('has "위치 공유 설정" and "친구 추가" but no banner of how many share, with %s', async (_, empty) => {
    if (empty !== undefined) {
      process.env.EXPO_PUBLIC_MOCK_EMPTY = empty;
    }
    await openPanel();

    expect(screen.queryByText(/명과 위치 공유 중$/u)).toBeNull();
    expect(screen.getByRole('button', { name: '위치 공유 설정' })).toBeVisible();
    expect(screen.getByRole('button', { name: '친구 추가' })).toBeVisible();
  });

  it('closes and shows 내 정보 at its 위치 공유 card from "위치 공유 설정"', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '위치 공유 설정' }));

    expect(screen.queryByRole('header', { name: '친구 12' })).toBeNull();
    expect(screen.getByRole('tab', { name: '내 정보' })).toBeSelected();
    expect(shownAddress()).toBe('/me?show=sharing');
  });

  it('closes and opens 친구 추가 from "친구 추가"', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '친구 추가' }));

    expect(screen.queryByRole('header', { name: '친구 12' })).toBeNull();
    expect(shownAddress()).toBe('/me/friends/add');
  });
});

// P06-205: the owner found "위치 꺼짐 · 2" under the chip 위치 꺼짐 saying it again.
describe("the friend panel's group heads", () => {
  it('show in no chip of one group', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '위치 꺼짐 2' }));

    expect(sectionHeaders()).toEqual([]);
  });
});
