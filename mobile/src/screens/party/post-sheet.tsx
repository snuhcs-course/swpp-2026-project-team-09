/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { questsQuery } from '@/api/queries';
import {
  BottomSheet,
  EmptyState,
  ErrorState,
  FooterFloor,
  LoadingState,
  SheetScroll,
  space,
  useMoreBelow,
} from '@/design-system';
import type { PostView } from '@/features/party/posts';
import { usePost } from '@/features/party/use-party';
import { FrontSurface } from '@/navigation/front-surface';
import { holdForVisit, useVisitOn, useVisitOrigin } from '@/navigation/map-visit';
import { openCard } from '@/push/asked-card';
import { type Ask, ConfirmSheet } from '../room/confirm-sheet';
import { PostContent, PostHead } from './post-content';
import { PostFooter } from './post-footer';
import { closePost, openRoom, useOpenedPost } from './post-opening';
import { type JoinButtonState, useJoinFlow } from './use-join-flow';

interface PostSheetProps {
  // The post shown, or null while the sheet is closed.
  questId: string | null;
  onClose: () => void;
  // `참여하기` and `참여 신청`, for the join sheet.
  onJoin: (post: PostView) => void;
  // What `신청 취소` asks, for the confirm sheet.
  onAsk: (ask: Ask) => void;
  // The join button once a join went or is on its way.
  joinState: (post: PostView) => JoinButtonState;
}

// The board, the fill and the title over the rule, once the post is there.
function SheetHead({ questId }: { questId: string }): ReactElement | null {
  const post = usePost(questId).data?.post;
  return post === undefined ? null : <PostHead post={post} />;
}

function SheetBody({
  questId,
  onJoin,
  onAsk,
  joinState,
}: Omit<PostSheetProps, 'onClose'> & { questId: string }): ReactElement {
  const { data: detail, isPending, refetch } = usePost(questId);
  const floor = useMoreBelow();
  const origin = useVisitOrigin('모집글');
  if (detail === undefined) {
    return isPending ? <LoadingState /> : <ErrorState onRetry={refetch} />;
  }
  if (detail === null) {
    return <EmptyState words="파티를 찾을 수 없어요" />;
  }
  const { post } = detail;
  const next = post.steps[0]?.place ?? null;
  const placed = next !== null && next.latitude !== null && next.longitude !== null;
  return (
    <View style={styles.body}>
      <SheetScroll {...floor.scrollProps} contentContainerStyle={styles.content} style={styles.scroll}>
        <PostContent
          headed={false}
          onMap={
            placed
              ? (): void => {
                  openCard({ kind: 'party', id: post.questId }, origin());
                  holdForVisit(closePost);
                }
              : undefined
          }
          overlap={detail.overlap}
          post={post}
        />
      </SheetScroll>
      <FooterFloor more={floor.more}>
        <PostFooter
          joinState={joinState(post)}
          onAsk={onAsk}
          onJoin={() => {
            onJoin(post);
          }}
          post={post}
        />
      </FooterFloor>
    </View>
  );
}

// The 모집글: a post slides up over the screen it was opened from, its top scrolling when it is long and the buttons
// staying under it. It gives way to the map while a visit is on, and shows again as it was on the way back (P06-206).
function PostSheet({ questId, onClose, onJoin, onAsk, joinState }: PostSheetProps): ReactElement {
  const visiting = useVisitOn();
  return (
    <BottomSheet
      hidden={visiting}
      head={questId === null ? undefined : <SheetHead questId={questId} />}
      label="파티 모집글"
      onClose={onClose}
      open={questId !== null}
    >
      {questId === null ? null : <SheetBody joinState={joinState} onAsk={onAsk} onJoin={onJoin} questId={questId} />}
    </BottomSheet>
  );
}

// A post of the User's own Quests, the Leader's or a Holder's, is its room.
function useHeldOpensRoom(questId: string | null): boolean {
  const quests = useQuery(questsQuery).data;
  const held = questId !== null && (quests?.some(({ id }) => id === questId) ?? false);
  useEffect(() => {
    if (held && questId !== null) {
      openRoom(questId);
    }
  }, [held, questId]);
  return held;
}

// The 모집글's sheet with its join and confirm sheets, over the tabs. Joining an Open 파티 closes the post and opens
// the room, with the toast "파티에 참여했어요"; asking to join an Approval one keeps the post, which then says the
// request waits.
export function PostSheetHost(): ReactElement {
  const questId = useOpenedPost();
  // Gone with the tabs, as when the User signs out, it forgets the post.
  useEffect(() => closePost, []);
  const held = useHeldOpensRoom(questId);
  const flow = useJoinFlow({
    onJoined: (post) => {
      openRoom(post.questId);
    },
  });
  const [ask, setAsk] = useState<Ask | null>(null);
  return (
    <FrontSurface>
      <PostSheet
        joinState={flow.stateOf}
        onAsk={setAsk}
        onClose={closePost}
        onJoin={flow.ask}
        questId={held ? null : questId}
      />
      {flow.sheet}
      <ConfirmSheet
        ask={ask}
        label="확인"
        onClose={() => {
          setAsk(null);
        }}
      />
    </FrontSurface>
  );
}

const styles = StyleSheet.create({
  body: { flexShrink: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: space[5], paddingBottom: space[1] },
});
