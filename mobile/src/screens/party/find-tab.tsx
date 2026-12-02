/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { OfficialRecruiting } from '@/api/quest-parts-types';
import { EmptyState, ErrorState, LoadingState, NO_RESULTS, space, useListEnd } from '@/design-system';
import { type BoardFilter, noPostsWords, postsOnBoard } from '@/features/party/finding';
import type { PostView } from '@/features/party/posts';
import { useFindPosts, useOfficialRecruiting } from '@/features/party/use-party';
import { FindBar } from './find-bar';
import { FindCard } from './find-card';
import { JoinSheet, officialSubject } from './join-sheet';
import { OfficialBanner } from './official-banner';
import { openPost } from './post-opening';
import { Seekers } from './seekers';
import { useFindActions } from './use-party-actions';

interface PostsProps {
  board: BoardFilter;
  search: string;
  onOpen: (post: PostView) => void;
}

// The cards of the board chosen that the search finds, in 찾기's order.
function Posts({ board, search, onOpen }: PostsProps): ReactElement {
  const { data: found, isPending, refetch } = useFindPosts(search);
  const posts = found === undefined ? undefined : postsOnBoard(found, board);
  return (
    <>
      {found === undefined && isPending ? <LoadingState /> : null}
      {found === undefined && !isPending ? <ErrorState onRetry={refetch} /> : null}
      {posts?.length === 0 ? <EmptyState words={search.trim() === '' ? noPostsWords(board) : NO_RESULTS} /> : null}
      {(posts ?? []).map((post) => (
        <FindCard key={post.questId} onOpen={onOpen} post={post} />
      ))}
    </>
  );
}

// The join sheet of official recruiting.
function OfficialJoinSheet({
  recruiting,
  onClose,
}: {
  recruiting: OfficialRecruiting | null;
  onClose: () => void;
}): ReactElement {
  const findActions = useFindActions();
  return (
    <JoinSheet
      onClose={onClose}
      onJoin={() => {
        if (recruiting !== null) {
          void findActions.joinOfficial(recruiting);
        }
      }}
      post={recruiting === null ? null : officialSubject(recruiting)}
    />
  );
}

interface FindSheets {
  open: (post: PostView) => void;
  joinOfficial: (recruiting: OfficialRecruiting) => void;
  sheets: ReactElement;
}

// 찾기's sheets: a card opens its 모집글, the one every screen opens (`PostSheetHost`), whose own 파티 is its room;
// the banner opens the join sheet of official recruiting.
function useFindSheets(): FindSheets {
  const [official, setOfficial] = useState<OfficialRecruiting | null>(null);
  return {
    open: ({ questId }) => {
      openPost(questId);
    },
    joinOfficial: setOfficial,
    sheets: (
      <OfficialJoinSheet
        onClose={() => {
          setOfficial(null);
        }}
        recruiting={official}
      />
    ),
  };
}

// 찾기: the board filters, which stay put and narrow the search of the app bar with the board chosen; the banner of official recruiting; the recruiting posts
// ordered by the User's tags, whose cards open their 모집글 in a sheet; and the people looking for company. The build
// that asks the main server has no official recruiting and no people looking for company.
export function FindTab({ search }: { search: string | null }): ReactElement {
  const [board, setBoard] = useState<BoardFilter>('all');
  const searching = search !== null;
  const list = useRef<ScrollView>(null);
  // Another board, or the search opened or closed, starts from its first card, not where the last list was scrolled.
  useEffect(() => {
    list.current?.scrollTo({ y: 0, animated: false });
  }, [board, searching]);
  const end = useListEnd(space[4]);
  const official = useOfficialRecruiting().data ?? [];
  const { open, joinOfficial, sheets } = useFindSheets();
  return (
    <>
      <FindBar board={board} onBoard={setBoard} />
      {official.length === 0 ? null : <OfficialBanner onOpen={joinOfficial} recruiting={official} />}
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: end }]}
        keyboardShouldPersistTaps="handled"
        ref={list}
        testID="find-list"
      >
        <Posts board={board} onOpen={open} search={search ?? ''} />
        <Seekers />
      </ScrollView>
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[3], paddingHorizontal: space[4] },
});
