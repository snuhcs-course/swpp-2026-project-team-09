/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router, useIsFocused } from 'expo-router';
import { type ReactElement, useEffect, useState } from 'react';
import { notePostViewed, postViewer, useOpened } from '@/telemetry';
import { StyleSheet } from 'react-native';
import { EmptyState, ErrorState, FullScreenPanel, LoadingState, space, useToastAbove } from '@/design-system';
import type { PostView } from '@/features/party/posts';
import { usePost } from '@/features/party/use-party';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { TourAnchor } from '@/features/tour/anchors';
import { type Ask, ConfirmSheet } from '../room/confirm-sheet';
import { PostContent } from './post-content';
import { PostFooter } from './post-footer';
import { useJoinFlow } from './use-join-flow';
import { noticePlace } from '../notice-place';

const FOOTER = 81;

function openRoom(questId: string): void {
  router.replace(`/room/${questId}`);
}

// The Leader's own post is the room (P06 ticket 180): it opens in the post's place.
function useOwnPostIsTheRoom(post: PostView | null | undefined): void {
  const own = post?.role.kind === 'leader' ? post.questId : null;
  useEffect(() => {
    if (own !== null) {
      openRoom(own);
    }
  }, [own]);
}

// The post's footer, which the Tour lights and joins through without the question.
function JoinFooter({
  flow,
  onAsk,
  post,
}: {
  flow: ReturnType<typeof useJoinFlow>;
  onAsk: (ask: Ask) => void;
  post: PostView;
}): ReactElement {
  return (
    <TourAnchor
      name="post.join"
      press={() => {
        flow.joinNow(post);
      }}
    >
      <PostFooter
        onAsk={onAsk}
        joinState={flow.stateOf(post)}
        onJoin={() => {
          flow.ask(post);
        }}
        post={post}
      />
    </TourAnchor>
  );
}

// The 모집글, the frame's `PartyPost` under the head 퀘스트: a recruiting post, as 찾기's sheet shows it, and what its
// reader can do with it. A join of an Open 파티 opens its room in the post's place (demo backlog row 8): the post leaves
// the recruiting list once joined, and the screen said "파티를 찾을 수 없어요". A request to an Approval 파티 stays.
export function PostScreen({ questId }: { questId: string }): ReactElement {
  const { data: detail, isPending, refetch } = usePost(questId);
  const post = detail === undefined || detail === null ? detail : detail.post;
  const flow = useJoinFlow({
    onJoined: ({ questId: joined }) => {
      openRoom(joined);
    },
  });
  const [ask, setAsk] = useState<Ask | null>(null);
  useToastAbove(noticePlace({ kind: 'footer', height: FOOTER }, 0).bottom, useIsFocused());
  useOwnPostIsTheRoom(post);
  // The post shown with its content, once per opening (P08 ticket 21).
  useOpened(post !== undefined && post !== null, () => {
    if (post !== undefined && post !== null) {
      notePostViewed('screen', postViewer(post.role));
    }
  });
  return (
    <FullScreenPanel
      footer={post === undefined || post === null ? undefined : <JoinFooter flow={flow} onAsk={setAsk} post={post} />}
      leave={{ kind: 'back', onPress: router.back }}
      title={ROOM_WORDS.title}
    >
      {post === undefined && isPending ? <LoadingState /> : null}
      {post === undefined && !isPending ? <ErrorState onRetry={refetch} /> : null}
      {post === null ? <EmptyState words="파티를 찾을 수 없어요" /> : null}
      {detail === undefined || detail === null ? null : (
        <TourAnchor name="post.body" style={styles.body}>
          <PostContent post={detail.post} overlap={detail.overlap} />
        </TourAnchor>
      )}
      {flow.sheet}
      <ConfirmSheet
        ask={ask}
        label="확인"
        onClose={() => {
          setAsk(null);
        }}
      />
    </FullScreenPanel>
  );
}

const styles = StyleSheet.create({
  body: { padding: space[4] },
});
