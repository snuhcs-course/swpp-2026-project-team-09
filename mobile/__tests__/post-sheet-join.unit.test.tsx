/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { apiClient } from '@/api/client';
import type { ShownQuest, ShownRecruitingQuest } from '@/api/quest-parts-types';
import { ToastProvider } from '@/design-system';
import type { PostView } from '@/features/party/posts';
import { FindTab } from '@/screens/party/find-tab';
import { openPost } from '@/screens/party/post-opening';
import { PostSheetHost } from '@/screens/party/post-sheet';
import type { PartyActions } from '@/screens/party/use-party-actions';
import { freshWrapper, settle } from './support/queries';

// Joining from the 모집글, the one sheet every screen opens (P06-201): the join sheet covers it, a join that went
// through closes it and opens the room, a cancelled one shows it again, and a request that waits keeps it. A 파티 the
// User holds opens its room in its place. The main server and the joining itself are stand-ins. Partitions: an Open
// 파티, an Approval one, one the User holds. Expected values: the owner's decisions of 2026-12-03 (points 19 and 24).

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    navigate: jest.fn(),
    dismissTo: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canDismiss: (): boolean => false,
    canGoBack: (): boolean => true,
  },
  useIsFocused: (): boolean => true,
  useSegments: (): string[] => ['(signed-in)', '(tabs)', 'party'],
  // Where the 모집글's "지도에서 보기" would start a visit from (P06-206).
  usePathname: (): string => '/party',
  useGlobalSearchParams: (): Record<string, string> => ({}),
}));

const mockJoin = jest.fn<Promise<boolean>, [PostView, boolean?]>();
jest.mock('@/screens/party/use-party-actions', () => ({
  ...jest.requireActual<object>('@/screens/party/use-party-actions'),
  usePartyActions: (): PartyActions => ({ join: mockJoin, withdraw: jest.fn(), accept: jest.fn(), decline: jest.fn() }),
}));

const PARTY: ShownRecruitingQuest = {
  id: '9a7e0c1d-0000-4f00-8000-0000000c0001',
  title: '버들골 저녁 러닝 크루',
  globalEvent: null,
  leader: { id: '6d1c3f5e-5555-4a5b-8c9d-000000000005', name: '최유나', department: '디자인학부' },
  holderCount: 3,
  capacity: 8,
  joinPolicy: 'open',
  board: 'hobby',
  description: '수업 끝나고 버들골 한 바퀴 가볍게 뛰어요!',
  createdAt: '2026-10-06T03:30:00.000Z',
  nextSubQuest: {
    id: '9a7e0c1d-0000-4f00-8000-0000000c0011',
    title: '러닝',
    startsAt: '2026-10-06T10:30:00.000Z',
    endsAt: null,
    place: { placeId: null, label: '버들골 (100동) 입구', latitude: 37.4598, longitude: 126.9521 },
  },
  faces: [],
};

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-10-06T03:00:00.000Z') });
  jest.clearAllMocks();
  mockJoin.mockReset().mockResolvedValue(true);
  jest.spyOn(apiClient, 'listQuests').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listFriends').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listMyJoinRequests').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listQuestRemovals').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listRecruitingQuests').mockResolvedValue([PARTY]);
  jest.spyOn(apiClient, 'listClasses').mockResolvedValue([]);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function shown(element: ReactElement): Promise<void> {
  const Wrapper = freshWrapper();
  await render(
    <Wrapper>
      <ToastProvider>{element}</ToastProvider>
    </Wrapper>,
  );
  await settle();
}

function postSheet(): ReturnType<typeof within> {
  return within(screen.getByLabelText('파티 모집글'));
}

// 찾기 with the 모집글 its cards open, as the tabs draw it.
async function openedFromFind(): Promise<void> {
  await shown(
    <>
      <FindTab search={null} />
      <PostSheetHost />
    </>,
  );
  await fireEvent.press(screen.getByTestId(`post-${PARTY.id}`));
  await settle();
}

describe('joining a 파티 from its 모집글', () => {
  // The owner's point 19 of 2026-12-03: right after joining he saw the post say "이미 참여 중인 파티예요".
  it('asks, joins, closes the post and opens the room', async () => {
    await openedFromFind();
    await fireEvent.press(postSheet().getByRole('button', { name: '참여하기' }));
    await settle();
    expect(screen.queryByLabelText('파티 모집글')).toBeNull();
    const sheet = within(screen.getByLabelText('참여 확인'));
    await fireEvent.press(sheet.getByRole('button', { name: '참여하기' }));
    await settle();

    expect(mockJoin).toHaveBeenCalledWith(expect.objectContaining({ questId: PARTY.id }), true);
    expect(router.push).toHaveBeenCalledWith(`/room/${PARTY.id}`);
    expect(screen.queryByLabelText('파티 모집글')).toBeNull();
    expect(screen.queryByText('이미 참여 중인 파티예요')).toBeNull();
  });

  it('shows the post again when the join sheet is cancelled', async () => {
    await openedFromFind();
    await fireEvent.press(postSheet().getByRole('button', { name: '참여하기' }));
    await settle();
    await fireEvent.press(within(screen.getByLabelText('참여 확인')).getByRole('button', { name: '취소' }));
    await settle();

    expect(postSheet().getByText(PARTY.title)).toBeVisible();
    expect(mockJoin).not.toHaveBeenCalled();
  });

  it('keeps the post of an Approval 파티 after asking, opening nothing', async () => {
    jest.spyOn(apiClient, 'listRecruitingQuests').mockResolvedValue([{ ...PARTY, joinPolicy: 'approval' }]);
    await openedFromFind();
    await fireEvent.press(postSheet().getByRole('button', { name: '참여 신청' }));
    await settle();
    const sheet = within(screen.getByLabelText('참여 확인'));
    expect(sheet.getByText('이 파티에 참여를 신청할까요?')).toBeVisible();
    await fireEvent.press(sheet.getByRole('button', { name: '참여 신청' }));
    await settle();

    expect(mockJoin).toHaveBeenCalledWith(expect.objectContaining({ questId: PARTY.id }), true);
    expect(router.push).not.toHaveBeenCalled();
    expect(postSheet().getByText(PARTY.title)).toBeVisible();
  });
});

describe('the 모집글 of a 파티 the User is in', () => {
  it('opens the room in its place', async () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the host reads only the held Quest's id
    jest.spyOn(apiClient, 'listQuests').mockResolvedValue([{ id: PARTY.id } as ShownQuest]);
    await shown(<PostSheetHost />);
    await act(() => {
      openPost(PARTY.id);
    });
    await settle();

    expect(router.push).toHaveBeenCalledWith(`/room/${PARTY.id}`);
    expect(screen.queryByLabelText('파티 모집글')).toBeNull();
  });
});
