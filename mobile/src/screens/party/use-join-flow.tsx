/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useCallback, useEffect, useState } from 'react';
import { friendsQuery, myJoinRequestsQuery, questRemovalsQuery, questsQuery } from '@/api/queries';
import { entryPost, hasRoom, type PostEntry, type PostView } from '@/features/party/posts';
import { JoinSheet } from './join-sheet';
import { joinLabel } from './post-card';
import { usePartyActions } from './use-party-actions';

// Joining a 파티, from every button that does it (2026-11-30): a press opens the confirmation (`JoinSheet`) at once,
// and confirming joins in place. The button then says what was done, and the User stays where they were: nothing
// opens the 모집글, 내 파티 or the room. The 모집글 screen alone leaves, by `onJoined`, for the joined 파티's room.

export interface JoinState {
  label: string;
  // It takes no more presses.
  done: boolean;
}

// "참여하기" or "참여 신청" before the press; then "참여했어요" or "신청했어요". A 파티 the User holds already (`held`, from
// their own Quests) says "참여했어요", a request that waits "신청했어요", and a full one "정원이 다 찼어요", from the start.
export function joinStateOf(
  post: Pick<PostView, 'joinPolicy' | 'role' | 'holders' | 'capacity'>,
  { joined, held }: { joined: boolean; held: boolean },
): JoinState {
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

export type JoinButtonState = JoinState & { busy: boolean };

export interface JoinFlow {
  // A recruiting Quest's post, with the User's request that waits, their Friends and the Leader's removal.
  postOf: (quest: PostEntry) => PostView;
  stateOf: (post: PostView) => JoinButtonState;
  ask: (post: PostView) => void;
  // Joins without the confirmation: the Tour's press of 참여하기 in Practice (P09).
  joinNow: (post: PostView) => void;
  // The confirmation, for the screen to draw.
  sheet: ReactElement;
}

function useEntryPost(): (quest: PostEntry) => PostView {
  const requests = useQuery(myJoinRequestsQuery).data;
  const friends = useQuery(friendsQuery).data;
  const removedIds = useQuery(questRemovalsQuery).data;
  return useCallback(
    (quest) => entryPost(quest, requests ?? [], friends ?? [], removedIds ?? []),
    [requests, friends, removedIds],
  );
}

const NONE_JOINED: ReadonlySet<string> = new Set();

// `readsAgain: false` where the screen already holds the Quests' read, so that mounting it asks the main server nothing
// (a map card). `onJoined` is called with an Open 파티 the User joined; a request to an Approval one waits.
export function useJoinFlow({
  readsAgain = true,
  onJoined,
}: { readsAgain?: boolean; onJoined?: (post: PostView) => void } = {}): JoinFlow {
  const actions = usePartyActions();
  const postOf = useEntryPost();
  const quests = useQuery({ ...questsQuery, refetchOnMount: readsAgain }).data;
  const requests = useQuery(myJoinRequestsQuery).data;
  const [asking, setAsking] = useState<PostView | null>(null);
  const [joined, setJoined] = useState<ReadonlySet<string>>(NONE_JOINED);
  // What was joined stands only until the User's Quests and requests come back from the main server, which they do
  // after every join (`PARTY_KEYS`): then they say it, and a request taken back or a 파티 left reads as it is (PR 859's
  // review).
  useEffect(() => {
    setJoined(NONE_JOINED);
  }, [quests, requests]);
  const [busy, setBusy] = useState<string | null>(null);
  const join = async (chosen: PostView): Promise<void> => {
    setBusy(chosen.questId);
    const went = await actions.join(chosen, true);
    setBusy(null);
    if (went) {
      setJoined((before) => new Set([...before, chosen.questId]));
      if (chosen.joinPolicy !== 'approval') {
        onJoined?.(chosen);
      }
    }
  };
  const stateOf = useCallback(
    (post: PostView): JoinButtonState => {
      const held = quests?.some(({ id }) => id === post.questId) ?? false;
      return { ...joinStateOf(post, { joined: joined.has(post.questId), held }), busy: busy === post.questId };
    },
    [quests, joined, busy],
  );
  const sheet = (
    <JoinSheet
      onClose={() => {
        setAsking(null);
      }}
      onJoin={(chosen) => void join(chosen)}
      post={asking}
    />
  );
  return { postOf, stateOf, ask: setAsking, joinNow: (post) => void join(post), sheet };
}
