/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isRefusal } from '@/api/errors';
import { useToast } from '@/design-system';
import type { FriendRequestView } from '@/features/friends/adapter';
import { useFriendChanges } from '@/features/friends/use-friend-changes';
import { becameFriends, NO_ANSWER } from './words';

export type Answer = 'accept' | 'decline' | 'cancel';

// What an answer to a Friend Request does, and what it says once done, in 친구 요청 and in the friend panel. A request
// that waits no more was answered or cancelled meanwhile: the requests are fetched again with the change, and the
// toast says so.
export function useAnswer(): (request: FriendRequestView, answer: Answer) => void {
  const changes = useFriendChanges();
  const showToast = useToast();
  const sends = {
    accept: changes.acceptFriendRequest,
    decline: changes.declineFriendRequest,
    cancel: changes.cancelFriendRequest,
  };
  const says: Record<Answer, (name: string) => string | null> = {
    accept: becameFriends,
    decline: () => null,
    cancel: () => '친구 요청을 취소했어요',
  };
  return (request, answer) => {
    sends[answer](request.id).then(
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
