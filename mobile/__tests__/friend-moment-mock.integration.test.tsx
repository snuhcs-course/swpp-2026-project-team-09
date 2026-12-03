/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act } from '@testing-library/react-native';
import { router } from 'expo-router';
import { mockClient } from '@/api/mock/client';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { answered, startFresh } from './support/mocks';

// 친구가 된 순간 (P06 ticket 182) against the mocks: as the main server does, the mock keeps 오늘's record of a new
// friendship, so that the app run on the mock shows it (the owner checks friend requests on the mock alone).

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("the mock's record of a new friendship", () => {
  it("keeps 오늘's row after a request is accepted, which opens the friend sheet again", async () => {
    const user = await openMain();
    await act(() => {
      router.push('/me/friends/requests');
    });
    await pass(500);
    const [first] = screen.getAllByRole('button', { name: '수락' });
    if (first === undefined) {
      throw new Error('no request to accept');
    }
    await user.press(first);
    await pass(1500);
    await user.press(screen.getByRole('button', { name: '확인' }));
    await act(() => {
      router.navigate('/today');
    });
    await pass(1000);

    const row = screen.getByRole('button', { name: /^한도경님과 친구가 됐어요 · 시간표만 서로 보여요/u });
    await user.press(row);
    await pass(1000);

    expect(screen.getByRole('header', { name: '한도경님과 친구가 됐어요' })).toBeVisible();
  });

  // P06-205: the User accepted and saw the friend sheet, as every new friendship of the mock is made, so the record
  // is kept read, as the main server keeps the accepter's.
  it('keeps the record read for the User, who accepted', async () => {
    const user = await openMain();
    await act(() => {
      router.push('/me/friends/requests');
    });
    await pass(500);
    const [first] = screen.getAllByRole('button', { name: '수락' });
    if (first === undefined) {
      throw new Error('no request to accept');
    }
    await user.press(first);
    await pass(1500);

    const made = (await answered(mockClient.listNotifications())).filter(({ kind }) => kind === 'friends-made');
    expect(made.map(({ read }) => read)).toEqual([true]);
  });
});
