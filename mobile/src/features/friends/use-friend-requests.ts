/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { friendRequestsQuery } from '@/api/queries';
import type { ScreenData } from '@/api/screen-data';
import { type FriendRequestsView, toFriendRequestViews } from './adapter';

// The Friend Requests sent to the User and those the User sent, the newest first.
export function useFriendRequests(): ScreenData<FriendRequestsView> {
  const { data, isPending, isError, refetch } = useQuery({ ...friendRequestsQuery, select: toFriendRequestViews });
  return {
    data,
    isPending,
    isError,
    refetch: () => {
      void refetch();
    },
  };
}

// Whether a Friend Request sent to the User waits for an answer: the map's 친구 button shows its dot. The same list
// gives 오늘's rows of the requests and their count, so the two go on and off together.
export function useRequestWaits(): boolean {
  const { data } = useQuery({ ...friendRequestsQuery, select: ({ received }) => received.length > 0 });
  return data === true;
}
