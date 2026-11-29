/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { friendsQuery, myJoinRequestsQuery, questRemovalsQuery } from '@/api/queries';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { Button } from '@/design-system';
import { entryPost, type PostView } from '@/features/party/posts';
import { joinLabel } from '../../party/post-card';
import { usePartyActions } from '../../party/use-party-actions';

// The 파티 decisions of 2026-11-29: a recruiting 파티's scene joins in place. "참여하기" joins an Open Quest at once,
// "참여 신청" asks to join an Approval one; then the button says what was done, "참여했어요" or "신청했어요", and
// takes no more presses. A request that already waits says "신청했어요" from the start.
export function joinStateOf(
  post: Pick<PostView, 'joinPolicy' | 'role'>,
  joined: boolean,
): {
  label: string;
  done: boolean;
} {
  const { role } = post;
  if (role.kind === 'leader' || role.kind === 'holder') {
    return { label: '참여했어요', done: true };
  }
  if ((role.kind === 'approval' && role.requestId !== null) || (joined && post.joinPolicy === 'approval')) {
    return { label: '신청했어요', done: true };
  }
  if (joined) {
    return { label: '참여했어요', done: true };
  }
  return { label: joinLabel(post), done: false };
}

export function JoinInPlace({ quest }: { quest: ShownRecruitingQuest }): ReactElement {
  const requests = useQuery(myJoinRequestsQuery).data ?? [];
  const friends = useQuery(friendsQuery).data ?? [];
  const removedIds = useQuery(questRemovalsQuery).data ?? [];
  const post = entryPost(quest, requests, friends, removedIds);
  const actions = usePartyActions();
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const { label, done } = joinStateOf(post, joined);
  const press = async (): Promise<void> => {
    setBusy(true);
    const went = await actions.join(post, true);
    setBusy(false);
    setJoined(went);
  };
  return (
    <Button
      busy={busy}
      disabled={done}
      full
      onPress={() => {
        void press();
      }}
    >
      {label}
    </Button>
  );
}
