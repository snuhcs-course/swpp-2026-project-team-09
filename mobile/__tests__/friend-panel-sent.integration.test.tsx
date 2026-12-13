/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { mockFriendships } from '@/api/mock/friendships';
import { pass, screen, shownAddress } from './support/app';
import { FRIEND_PILL } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const REQUESTS = '받은 요청 · 3';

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

// P06-210: the panel said nothing of the requests the User had sent; the owner chose a way to 친구 요청 (option 가).
// The mocks hold one sent request, to 백승호.
describe("the friend panel's way to the sent requests", () => {
  const SENT = '보낸 요청 1';

  it("stands on the received requests' heading line, counting the sent ones", async () => {
    await openPanel();

    expect(within(screen.getByTestId('received-requests-head')).getByRole('button', { name: SENT })).toBeVisible();
  });

  it('stands alone under the search when only sent requests wait', async () => {
    for (const id of ['r1', 'r2', 'r3']) {
      mockFriendships.declineFriendRequest(id);
    }
    await openPanel();

    expect(screen.queryByTestId('received-requests')).toBeNull();
    expect(screen.getByRole('button', { name: SENT })).toBeVisible();
  });

  it('is absent with no sent request', async () => {
    mockFriendships.cancelFriendRequest('r4');
    await openPanel();

    expect(screen.getByRole('header', { name: REQUESTS })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^보낸 요청/u })).toBeNull();
  });

  it('opens 친구 요청 on a press', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: SENT }));
    await pass(500);

    expect(shownAddress()).toBe('/me/friends/requests');
  });
});
