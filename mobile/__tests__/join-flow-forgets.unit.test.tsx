/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { apiClient } from '@/api/client';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { myJoinRequestsQuery } from '@/api/queries';
import { ToastProvider } from '@/design-system';
import type { PostView } from '@/features/party/posts';
import { JoinInPlace } from '@/screens/main/answer/join-in-place';
import type { PartyActions } from '@/screens/party/use-party-actions';
import { settle } from './support/queries';

// PR 859's review: what was joined was remembered for as long as the screen lived, so a request taken back still read
// "신청했어요". The button now says what was done only until the User's requests and Quests come back from the main
// server, then what they say. Partitions: the request in the list read again, then taken back.

jest.mock('expo-router', () => ({ router: { push: jest.fn() }, useIsFocused: (): boolean => true }));

const mockJoin = jest.fn<Promise<boolean>, [PostView, boolean?]>();
jest.mock('@/screens/party/use-party-actions', () => ({
  ...jest.requireActual<object>('@/screens/party/use-party-actions'),
  usePartyActions: (): PartyActions => ({ join: mockJoin, withdraw: jest.fn(), accept: jest.fn(), decline: jest.fn() }),
}));

const PARTY: ShownRecruitingQuest = {
  id: '9a7e0c1d-0000-4f00-8000-0000000c0002',
  title: '테니스 칠 사람',
  globalEvent: null,
  leader: { id: '6d1c3f5e-5555-4a5b-8c9d-000000000006', name: '함재현', department: '컴퓨터공학부' },
  holderCount: 1,
  capacity: 4,
  joinPolicy: 'approval',
  board: 'hobby',
  description: '',
  createdAt: '2026-10-06T03:30:00.000Z',
  nextSubQuest: { id: 's1', title: '테니스', startsAt: '2026-10-06T08:30:00.000Z', endsAt: null, place: null },
  faces: [],
};

const REQUEST = { id: 'r1', quest: PARTY, sentAt: '2026-10-06T03:10:00.000Z' };

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-10-06T03:00:00.000Z') });
  mockJoin.mockReset().mockResolvedValue(true);
  for (const list of ['listQuests', 'listFriends', 'listMyJoinRequests', 'listQuestRemovals'] as const) {
    jest.spyOn(apiClient, list).mockResolvedValue([]);
  }
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('The join button of a 파티 asked to join', () => {
  it('says what the main server says once the requests come back: 신청했어요, then 참여 신청 once taken back', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    await render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <JoinInPlace quest={PARTY} />
        </ToastProvider>
      </QueryClientProvider>,
    );
    await settle();
    await fireEvent.press(screen.getByRole('button', { name: '참여 신청' }));
    await settle();
    await fireEvent.press(within(screen.getByLabelText('참여 확인')).getByRole('button', { name: '참여 신청' }));
    await settle();
    expect(screen.getByRole('button', { name: '신청했어요' })).toBeDisabled();

    await act(() => {
      client.setQueryData(myJoinRequestsQuery.queryKey, [REQUEST]);
    });
    await settle();
    expect(screen.getByRole('button', { name: '신청했어요' })).toBeDisabled();

    await act(() => {
      client.setQueryData(myJoinRequestsQuery.queryKey, []);
    });
    await settle();
    expect(screen.getByRole('button', { name: '참여 신청' })).toBeEnabled();
  });
});
