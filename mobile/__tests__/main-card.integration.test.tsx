/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { BackHandler } from 'react-native';
import { act, fireEvent } from '@testing-library/react-native';
import { pass, screen, shownAddress } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { DINNER, FRIEND, lookOf, MEMBER, PARTY, press, zoomIn } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  withoutInterestMarks();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

const LOOK_CLOSER = '가까이 보기';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// The Global Event "AI 커리어 설명회" stands at the very point of the class "자료구조": one place pill is both, and a
// press on it opens the event's card, the first of its things (P06-177).
const EVENT_PLACE = '행사 1개 · 강의 1개 · 301동 대강당';

// The card's title, its sub-label, its lines and its own button.
const CARDS = [
  ['a Friend', FRIEND, '김민준', '컴퓨터공학부', [], '파티 모집하기'],
  [
    "a member of the User's Party",
    MEMBER,
    '오현우',
    '산업공학과 · 친구 아님',
    ['활성 파티 멤버 · 위치 공유 중'],
    '파티 열기',
  ],
  [
    'the Global Event',
    EVENT_PLACE,
    'AI 커리어 설명회',
    '공식 행사 · 컴퓨터공학부 공지',
    ['오늘 18:00–20:00', '301동 대강당', '같이 갈 파티 1개 모집 중'],
    '같이 갈 사람 찾기',
  ],
  [
    "the User's Party",
    PARTY,
    'AI 커리어 설명회 같이 가요',
    '파티 · 4/6명',
    ['오늘 17:40–20:00', '301동 앞', '김민준, 오현우, 정하은 · 4/6명'],
    '퀘스트 보기',
  ],
  [
    'the Shared Quest',
    DINNER,
    '저녁 약속',
    '비공개 파티 · 김민준과',
    ['오늘 20:10', '학생회관 (63동)', '김민준 · 2/4명', '활성화에 참여하면 서로 위치가 공유돼요'],
    '퀘스트 보기',
  ],
] as const;

describe('a press on a marker of the main screen', () => {
  it.each(CARDS)('opens the card of %s', async (_kind, name, title, subLabel, lines, button) => {
    const user = await openMain();
    expect(screen.queryByTestId('map-card')).toBeNull();

    await press(user, name);

    expect(screen.getByRole('header', { name: title })).toBeVisible();
    expect(screen.getByText(subLabel)).toBeVisible();
    for (const line of lines) {
      expect(screen.getByText(line)).toBeVisible();
    }
    expect(screen.getByRole('button', { name: button })).toBeVisible();
    expect(screen.queryByRole('button', { name: LOOK_CLOSER })).toBeNull();
    expect(screen.getByRole('button', { name: '닫기' })).toBeVisible();
  });

  it("heads a Friend's card with the Avatar and the location on, and a member's with the Avatar alone", async () => {
    const user = await openMain();

    await press(user, FRIEND);
    expect(screen.getByLabelText('김민준 · 위치 켜짐')).toBeVisible();

    await press(user, MEMBER);
    expect(screen.getByLabelText('오현우')).toBeVisible();
  });
});

describe('an open card', () => {
  it('hides the zoom control, and its X closes it and brings the control back', async () => {
    const user = await openMain();

    await press(user, FRIEND);
    expect(screen.queryByRole('button', { name: '확대' })).toBeNull();
    expect(screen.queryByRole('button', { name: '내 위치로 이동' })).toBeNull();

    await press(user, '닫기');
    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(lookOf(FRIEND)).toBe('person:small:on:f1');
    expect(screen.getByRole('button', { name: '확대' })).toBeVisible();
  });

  it('is replaced by the card of another marker that is pressed', async () => {
    const user = await openMain();

    await press(user, FRIEND);
    await press(user, EVENT_PLACE);

    expect(screen.queryByRole('header', { name: '김민준' })).toBeNull();
    expect(screen.getByRole('header', { name: 'AI 커리어 설명회' })).toBeVisible();
    expect(screen.getAllByTestId('map-card')).toHaveLength(1);
  });

  it("is closed by Android's back button, which the app takes when a card opens", async () => {
    const listen = jest.spyOn(BackHandler, 'addEventListener');
    const user = await openMain();
    const before = listen.mock.calls.length;

    await press(user, FRIEND);
    expect(listen).toHaveBeenCalledTimes(before + 1);
    const onBack = listen.mock.lastCall?.[1];
    let taken: boolean | null | undefined = false;
    await act(() => {
      taken = onBack?.({ type: 'hardwareBackPress', timeStamp: 0 });
    });

    expect(taken).toBe(true);
    expect(screen.queryByTestId('map-card')).toBeNull();
  });
});

// The changelog of 11.24 (§ 4-3) takes "가까이 보기" off every card: the User zooms by hand.
describe('no "가까이 보기"', () => {
  it('is on no card, at any level of detail', async () => {
    const user = await openMain();
    for (const presses of [0, 2, 1]) {
      // oxlint-disable-next-line no-await-in-loop -- one level after the other, as a User zooms
      await zoomIn(user, presses);
      // oxlint-disable-next-line no-await-in-loop
      await press(user, EVENT_PLACE);
      expect(screen.getByRole('header', { name: 'AI 커리어 설명회' })).toBeVisible();
      expect(screen.queryByRole('button', { name: LOOK_CLOSER })).toBeNull();
      // oxlint-disable-next-line no-await-in-loop
      await press(user, '닫기');
    }
  });
});

describe('a notice while a card is open', () => {
  it('shows above the card and the credit on it, so that it covers nothing', async () => {
    // No position yet: 길찾기 says so and keeps the card.
    givePhone({ permission: 'granted' });
    const user = await openMain();
    await press(user, DINNER);
    await fireEvent(screen.getByTestId('map-card'), 'layout', {
      nativeEvent: { layout: { x: 16, y: 300, width: 358, height: 180 } },
    });

    await press(user, '길찾기');
    // A press is held until the card knows the way to its building (P06-193).
    await pass(500);

    expect(screen.getByText('위치를 찾는 중이에요')).toBeOnTheScreen();
    // The navigation's 80, the card's bottom 72 above it, its height, the credit's 22 on it, and 8 of clear room.
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 362, left: 16, right: 16 });
    await press(user, '닫기');
    await user.press(screen.getByRole('button', { name: '내 위치로 이동' }));
    // Over the row of buttons, the credit over it, as with no card.
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 236 });
  });
});

describe("a card's button that opens a Quest's room", () => {
  it.each([
    [MEMBER, '파티 열기'],
    [PARTY, '퀘스트 보기'],
  ] as const)("opens the room of the Party's Quest: %s, %s", async (name, button) => {
    const user = await openMain();
    await press(user, name);

    await press(user, button);
    await pass(500);

    expect(shownAddress()).toBe('/room/q-ai');
  });

  // The card button survey of 2026-12-01: the button read "참여하기" on a Party the User holds but does not lead,
  // while its press opened the room.
  it('reads "퀘스트 보기" and opens it, on the card of a Party the User holds but is not in', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty';
    const user = await openMain();
    await press(user, PARTY);

    expect(screen.queryByRole('button', { name: '참여하기' })).toBeNull();
    await press(user, '퀘스트 보기');
    await pass(500);

    expect(shownAddress()).toBe('/room/q-ai');
  });
});
