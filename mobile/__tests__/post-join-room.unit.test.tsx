/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { apiClient } from '@/api/client';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { ToastProvider } from '@/design-system';
import type { PostView } from '@/features/party/posts';
import { PostScreen } from '@/screens/party/post-screen';
import type { PartyActions } from '@/screens/party/use-party-actions';
import { freshWrapper, settle } from './support/queries';

// The 모집글 screen is the one place a join leaves (demo backlog row 8, 2026-12-04): its post leaves the recruiting list
// once joined, and the screen said "파티를 찾을 수 없어요" under the toast. The main server and the joining itself are
// stand-ins. Partitions: an Open 파티 joined, the join refused, and an Approval 파티 asked.

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useIsFocused: (): boolean => true,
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

async function shown(questId: string): Promise<void> {
  const Wrapper = freshWrapper();
  await render(
    <Wrapper>
      <ToastProvider>
        <PostScreen questId={questId} />
      </ToastProvider>
    </Wrapper>,
  );
  await settle();
}

// Presses the post's button, then the confirmation's.
async function confirm(words: string): Promise<void> {
  await fireEvent.press(screen.getByRole('button', { name: words }));
  await settle();
  await fireEvent.press(within(screen.getByLabelText('참여 확인')).getByRole('button', { name: words }));
  await settle();
}

describe('The 모집글 screen after its 참여하기', () => {
  it("opens the joined 파티's room in its place", async () => {
    mockJoin.mockImplementation(() => {
      jest.spyOn(apiClient, 'listRecruitingQuests').mockResolvedValue([]);
      return Promise.resolve(true);
    });
    await shown(PARTY.id);

    await confirm('참여하기');

    expect(mockJoin).toHaveBeenCalledWith(expect.objectContaining({ questId: PARTY.id }), true);
    expect(router.replace).toHaveBeenCalledWith(`/room/${PARTY.id}`);
  });

  it('stays when the join is refused', async () => {
    mockJoin.mockResolvedValue(false);
    await shown(PARTY.id);

    await confirm('참여하기');

    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '참여하기' })).toBeEnabled();
  });

  it('stays on an Approval 파티, whose request waits', async () => {
    jest.spyOn(apiClient, 'listRecruitingQuests').mockResolvedValue([{ ...PARTY, joinPolicy: 'approval' }]);
    await shown(PARTY.id);

    await confirm('참여 신청');

    expect(mockJoin).toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '신청했어요' })).toBeDisabled();
  });
});
