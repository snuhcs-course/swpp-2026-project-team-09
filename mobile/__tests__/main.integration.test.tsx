/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { pass, screen } from './support/app';
import { givePhone, ME, ON_CAMPUS, openMain, placeOf } from './support/main';
import { startFresh } from './support/mocks';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const NOT_READY = '준비 중이에요';

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the main screen', () => {
  it('shows the map on the whole campus, with its credit', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();

    expect(screen.getByText('지도는 Android·iOS 빌드에서 보입니다')).toBeVisible();
    expect(screen.getByText('© OpenStreetMap · 국토지리정보원')).toBeVisible();
    // The User's Avatar is at three quarters of its size while the whole campus is in view.
    expect(screen.getByRole('button', { name: ME })).toHaveProp('testID', 'me:small');
  });

  it('has the zoom control over the map', async () => {
    givePhone({ permission: 'granted' });
    await openMain();

    expect(screen.getByRole('button', { name: '확대' })).toBeVisible();
    expect(screen.getByRole('button', { name: '축소' })).toBeVisible();
    expect(screen.getByRole('button', { name: '내 위치로 이동' })).toBeVisible();
  });
});

describe("the main screen's bottom navigation", () => {
  it('has the five slots, with 지도 in the middle as the current one', async () => {
    givePhone({ permission: 'granted' });
    await openMain();

    expect(screen.getByRole('tab', { name: '지도' })).toBeSelected();
    expect(screen.getByRole('tab', { name: /^파티/u })).not.toBeSelected();
    expect(screen.queryByRole('button', { name: '올리기' })).toBeNull();
    expect(screen.getByRole('tab', { name: '행사' })).toBeVisible();
    expect(screen.getByRole('tab', { name: /^오늘/u })).toBeVisible();
    expect(screen.getByRole('tab', { name: '내 정보' })).toBeVisible();
  });

  // A04 ticket 12: what 파티 counted is in 오늘's 답할 것.
  it('counts on 오늘 what waits for the User, a Party opened and an invitation among it, and nothing on 파티', async () => {
    givePhone({ permission: 'granted' });
    await openMain();

    expect(screen.getByRole('tab', { name: /^오늘, 답할 것 \d+개$/u })).toBeVisible();
    expect(screen.getByRole('tab', { name: '파티' })).toBeVisible();
  });

  it('shows no count when the lists cannot be read', async () => {
    process.env.EXPO_PUBLIC_MOCK_FAIL =
      'listParties,listFriendRequests,listQuestInvitations,listQuests,listNotifications';
    givePhone({ permission: 'granted' });
    await openMain();
    await pass(3000);

    expect(screen.getByRole('tab', { name: '파티' })).toBeVisible();
    expect(screen.getByRole('tab', { name: '오늘' })).toBeVisible();
  });

  it("keeps a notice just above the map's credit line, clear of the controls at the right", async () => {
    givePhone({ permission: 'granted' });
    const user = await openMain();

    await user.press(screen.getByRole('button', { name: '내 위치로 이동' }));

    expect(screen.getByText('위치를 찾는 중이에요')).toBeOnTheScreen();
    // In a Party: the navigation's 80, the row of buttons' top 126 above it, the credit's 22 over it, and 8 of clear
    // room; 72 from each side.
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 236, left: 72, right: 72 });
  });
});

describe("a slot of the main screen's bottom navigation", () => {
  it('says nothing for 지도, where the User is, and lowers the AI', async () => {
    givePhone({ permission: 'granted' });
    const user = await openMain();

    await user.press(screen.getByRole('tab', { name: '지도' }));

    expect(screen.queryByText(NOT_READY)).toBeNull();
  });
});

describe('the zoom buttons', () => {
  it('zoom in and out by a factor 1.5 around the middle of the view', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const user = await openMain();
    const far = placeOf(ME);
    const middle = 750 / 2;

    await user.press(screen.getByRole('button', { name: '확대' }));
    const closer = placeOf(ME);
    expect(closer.left - middle).toBeCloseTo((far.left - middle) * 1.5, 3);
    // One press is short of the level from which the Avatar has its full size, and two are past it.
    expect(screen.getByRole('button', { name: ME })).toHaveProp('testID', 'me:small');
    await user.press(screen.getByRole('button', { name: '확대' }));
    expect(screen.getByRole('button', { name: ME })).toHaveProp('testID', 'me');

    await user.press(screen.getByRole('button', { name: '축소' }));
    expect(placeOf(ME).left).toBeCloseTo(closer.left, 3);
    expect(screen.getByRole('button', { name: ME })).toHaveProp('testID', 'me:small');
  });

  // P06 ticket 110: the map opens at the fit zoom as before, and 축소 goes out past it to the map's furthest zoom, one
  // level further out in this view of 750 by 1334 (14.84 from 15.84), and no further.
  it('zoom out from where the map opens to the whole campus, and no further', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const user = await openMain();
    const opened = placeOf(ME);

    await user.press(screen.getByRole('button', { name: '축소' }));
    const out = placeOf(ME);
    expect(out.left - 375).toBeCloseTo((opened.left - 375) / 1.5, 3);

    await user.press(screen.getByRole('button', { name: '축소' }));
    const furthest = placeOf(ME);
    expect(furthest.left - 375).toBeCloseTo((opened.left - 375) / 2, 3);

    await user.press(screen.getByRole('button', { name: '축소' }));
    expect(placeOf(ME)).toEqual(furthest);

    // The press that did nothing is not counted: one press of zoom in is still one step.
    await user.press(screen.getByRole('button', { name: '확대' }));
    expect(placeOf(ME).left - 375).toBeCloseTo((furthest.left - 375) * 1.5, 3);
  });
});
