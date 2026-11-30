/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { friendsQuery, myJoinRequestsQuery, questRemovalsQuery, questsQuery } from '@/api/queries';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { Button } from '@/design-system';
import { entryPost, hasRoom, type PostView } from '@/features/party/posts';
import { joinLabel } from '../../party/post-card';
import { JoinSheet } from '../../party/join-sheet';
import { usePartyActions } from '../../party/use-party-actions';

// The 파티 decisions of 2026-11-29: a recruiting 파티's scene joins in place. "참여하기" joins an Open Quest and
// "참여 신청" asks to join an Approval one, each after 찾기's own confirmation (`JoinSheet`, PR 859's review: it says
// what joining ends and shares); then the button says what was done, "참여했어요" or "신청했어요", and takes no more
// presses. A 파티 the User holds already (`held`, from their own Quests) says "참여했어요", a request that waits
// "신청했어요", and a full one "정원이 다 찼어요", as the post does, from the start.
export function joinStateOf(
  post: Pick<PostView, 'joinPolicy' | 'role' | 'holders' | 'capacity'>,
  { joined, held }: { joined: boolean; held: boolean },
): {
  label: string;
  done: boolean;
} {
  const { role } = post;
  if (held || role.kind === 'leader' || role.kind === 'holder') {
    return { label: '참여했어요', done: true };
  }
  if ((role.kind === 'approval' && role.requestId !== null) || (joined && post.joinPolicy === 'approval')) {
    return { label: '신청했어요', done: true };
  }
  if (joined) {
    return { label: '참여했어요', done: true };
  }
  if (!hasRoom(post)) {
    return { label: '정원이 다 찼어요', done: true };
  }
  return { label: joinLabel(post), done: false };
}

export function JoinInPlace({ quest }: { quest: ShownRecruitingQuest }): ReactElement {
  const requests = useQuery(myJoinRequestsQuery).data ?? [];
  const friends = useQuery(friendsQuery).data ?? [];
  const removedIds = useQuery(questRemovalsQuery).data ?? [];
  const post = entryPost(quest, requests, friends, removedIds);
  const held = useQuery(questsQuery).data?.some(({ id }) => id === quest.id) ?? false;
  const actions = usePartyActions();
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState<PostView | null>(null);
  const { label, done } = joinStateOf(post, { joined, held });
  const join = async (chosen: PostView): Promise<void> => {
    setAsking(null);
    setBusy(true);
    const went = await actions.join(chosen, true);
    setBusy(false);
    setJoined(went);
  };
  return (
    <>
      <Button
        busy={busy}
        disabled={done}
        full
        onPress={() => {
          setAsking(post);
        }}
      >
        {label}
      </Button>
      <JoinSheet
        onClose={() => {
          setAsking(null);
        }}
        onJoin={(chosen) => void join(chosen)}
        post={asking}
      />
    </>
  );
}
