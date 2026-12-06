/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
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
import type { Ask } from '../room/confirm-sheet';
import { PostContent, PostHead } from './post-content';
import { PostFooter } from './post-footer';
import { notePostViewed, noteSheet, postViewer, useOpened } from '@/telemetry';

interface PostSheetProps {
  // The post shown, or null while the sheet is closed.
  questId: string | null;
  onClose: () => void;
  // `참여하기` and `참여 신청`, for the join sheet.
  onJoin: (post: PostView) => void;
  // What `신청 취소` and `없애기` ask, for the confirm sheet.
  onAsk: (ask: Ask) => void;
}

// The board, the fill and the title over the rule, once the post is there.
function SheetHead({ questId }: { questId: string }): ReactElement | null {
  const post = usePost(questId).data?.post;
  return post === undefined ? null : <PostHead post={post} />;
}

function SheetBody({ questId, onJoin, onAsk }: Omit<PostSheetProps, 'onClose'> & { questId: string }): ReactElement {
  const { data: detail, isPending, refetch } = usePost(questId);
  const floor = useMoreBelow();
  // The post shown with its content, once per opening (P08 ticket 21).
  useOpened(detail !== undefined && detail !== null, () => {
    if (detail !== undefined && detail !== null) {
      notePostViewed('sheet', postViewer(detail.post.role));
    }
  });
  if (detail === undefined) {
    return isPending ? <LoadingState /> : <ErrorState onRetry={refetch} />;
  }
  if (detail === null) {
    return <EmptyState words="파티를 찾을 수 없어요" />;
  }
  const { post } = detail;
  return (
    <View style={styles.body}>
      <SheetScroll {...floor.scrollProps} contentContainerStyle={styles.content} style={styles.scroll}>
        <PostContent headed={false} post={post} overlap={detail.overlap} />
      </SheetScroll>
      <FooterFloor more={floor.more}>
        <PostFooter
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

// 찾기's 모집글: a pressed card's post slides up over 찾기, as the 행사 tab's detail does, with the 모집글 screen's
// content and buttons. The top scrolls when it is long, the buttons staying under it.
export function PostSheet({ questId, onClose, onJoin, onAsk }: PostSheetProps): ReactElement {
  useOpened(questId !== null, () => {
    noteSheet('/party/post-sheet');
  });
  return (
    <BottomSheet
      head={questId === null ? undefined : <SheetHead questId={questId} />}
      label="파티 모집글"
      onClose={onClose}
      open={questId !== null}
    >
      {questId === null ? null : <SheetBody onAsk={onAsk} onJoin={onJoin} questId={questId} />}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { flexShrink: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: space[5], paddingBottom: space[1] },
});
