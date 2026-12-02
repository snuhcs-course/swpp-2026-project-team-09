/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isRefusal } from '@/api/errors';
import { useToast } from '@/design-system';
import type { FriendRequestView } from '@/features/friends/adapter';
import { useBefriend } from '@/features/friends/friend-sheet-asked';
import { useFriendChanges } from '@/features/friends/use-friend-changes';
import { NO_ANSWER } from './words';

export type Answer = 'accept' | 'decline' | 'cancel';

// What an answer to a Friend Request does, and what it says once done, in 친구 요청 and in the friend panel: an
// acceptance opens the new Friend's sheet. A request that waits no more was answered or cancelled meanwhile: the
// requests are fetched again with the change, and the toast says so.
export function useAnswer(): (request: FriendRequestView, answer: Answer) => void {
  const changes = useFriendChanges();
  const showToast = useToast();
  const befriend = useBefriend();
  const sends: Record<Answer, (request: FriendRequestView) => Promise<void>> = {
    accept: ({ id, name }) => befriend(name, () => changes.acceptFriendRequest(id)),
    decline: ({ id }) => changes.declineFriendRequest(id),
    cancel: ({ id }) => changes.cancelFriendRequest(id),
  };
  const says: Record<Answer, (name: string) => string | null> = {
    accept: () => null,
    decline: () => null,
    cancel: () => '친구 요청을 취소했어요',
  };
  return (request, answer) => {
    sends[answer](request).then(
      () => {
        const words = says[answer](request.name);
        if (words !== null) {
          showToast(words, { icon: 'success' });
        }
      },
      (error: unknown) => {
        showToast(isRefusal(error, 404, 'FRIEND_REQUEST_NOT_FOUND') ? '이미 처리된 요청이에요' : NO_ANSWER, {
          icon: 'failure',
        });
      },
    );
  };
}
