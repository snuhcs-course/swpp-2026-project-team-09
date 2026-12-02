/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { Avatar, color, font, Icon, InfoBox, InfoLine, radius, space, text } from '@/design-system';
import { useEventView } from '@/features/events/use-events';
import { boardName } from '@/features/party/boards';
import type { PostView } from '@/features/party/posts';
import type { PostDetailView } from '@/features/party/use-party';
import { agoWords, stepViewsOf } from '@/features/quests/room-adapter';
import { EventDetailSheet } from '../events/event-detail-sheet';
import { Fill } from './post-card';
import { OnMapRow } from '../place-map/on-map-row';
import { PlanSteps } from '../room/plan-steps';

// What 찾기's cards, 찾기's 모집글 sheet and the 모집글 screen show of a post. The stand-in photo and tags stay off
// them (P06 ticket 12).

// A small grey tag: the board of a post, or 내 파티's "비공개".
export function PostTag({ words }: { words: string }): ReactElement {
  return (
    <View style={styles.board}>
      <Text style={styles.boardWords}>{words}</Text>
    </View>
  );
}

// The board, small, and the fill at the other end: the top of a card and of the 모집글. `mine`: 찾기's card of the
// User's own 파티, tagged 내 파티 in the board's place, as the 행사 tab's recruiting sheet marks it (P06 ticket 180).
export function PostTop({
  post,
  mine = false,
}: {
  post: Pick<PostView, 'board' | 'fill'>;
  mine?: boolean;
}): ReactElement {
  return (
    <View style={styles.top}>
      {mine ? (
        <View style={[styles.board, styles.mine]}>
          <Text style={[styles.boardWords, styles.mineWords]}>내 파티</Text>
        </View>
      ) : null}
      {!mine && post.board !== null ? <PostTag words={boardName(post.board)} /> : null}
      <View style={styles.grow} />
      <Fill words={post.fill} />
    </View>
  );
}

// The Global Event a 파티 is for, as the last line of the 모집글's and the room's box: its title in blue with a ›, whose
// press shows the 행사 tab's detail sheet over them. The sheet has no party button: the User is looking at a 파티 for the
// event already. An event the 행사 tab's list does not hold, such as one that ended, or before the list is read, keeps
// the title the 파티 holds in plain words, without the › and without a press.
export function EventLine({ event }: { event: { id: string; title: string } }): ReactElement {
  const view = useEventView(event.id);
  const [open, setOpen] = useState(false);
  const title = view?.title ?? event.title;
  const label = `행사 · ${title}`;
  return (
    <>
      {view === null ? (
        <View accessibilityLabel={label} accessible>
          <InfoLine event icon="calendar">
            {title}
          </InfoLine>
        </View>
      ) : (
        <Pressable
          accessibilityHint="행사 자세히 보기"
          accessibilityLabel={label}
          accessibilityRole="button"
          hitSlop={{ top: space[2], bottom: space[2] }}
          onPress={() => {
            setOpen(true);
          }}
          style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
        >
          <View style={styles.grow}>
            <InfoLine event icon="calendar" link>
              {title}
            </InfoLine>
          </View>
          <Icon color={color.blue600} name="chevronRight" size={16} testID="event-chevron" />
        </Pressable>
      )}
      <EventDetailSheet
        event={open ? view : null}
        onClose={() => {
          setOpen(false);
        }}
      />
    </>
  );
}

// The Leader's row: the face, the name with `role` after it, and the department with when the post went up. The room
// draws it without a role.
export function PostHost({ name, role, line }: { name: string; role?: string; line: string }): ReactElement {
  return (
    <View style={styles.host}>
      <Avatar name={name} />
      <View style={styles.hostWords}>
        <Text style={styles.hostName}>{role === undefined ? name : `${name} · ${role}`}</Text>
        <Text style={styles.hostLine}>{line}</Text>
      </View>
    </View>
  );
}

// The 모집글's head: the board and the fill, and the title. The sheet draws it as its own head, over the rule.
export function PostHead({ post }: { post: PostView }): ReactElement {
  return (
    <View style={styles.head}>
      <PostTop post={post} />
      <Text accessibilityRole="header" style={styles.title}>
        {post.title}
      </Text>
    </View>
  );
}

// The 모집글 (P06 ticket 180): its head unless `headed` is false (the sheet draws it as its head), the Leader, the
// description, the room's `일정` under the Quest's day, whose event step opens the event, the line when a step falls in
// one of the User's Classes, and the members in a grey box. `onMap`: "지도에서 보기 ›" under the `일정`, given where the
// 파티's card can stand on the map (P06-206).
export function PostContent({
  post,
  overlap,
  headed = true,
  onMap,
}: PostDetailView & { headed?: boolean; onMap?: (() => void) | undefined }): ReactElement {
  return (
    <View style={styles.content}>
      {headed ? <PostHead post={post} /> : null}
      <PostHost
        line={`${post.leader.department} · ${agoWords(post.createdAt, now())}`}
        name={post.leader.name}
        role="모집자"
      />
      {post.description === '' ? null : <Text style={styles.description}>{post.description}</Text>}
      <PlanSteps
        event={post.eventId === null ? null : { id: post.eventId }}
        holder={null}
        questTitle={post.title}
        steps={stepViewsOf(post.steps, now())}
      />
      {onMap === undefined ? null : <OnMapRow onPress={onMap} />}
      {overlap === null ? null : <Text style={styles.overlap}>{overlap}</Text>}
      <InfoBox>
        <InfoLine icon="users">{post.members}</InfoLine>
      </InfoBox>
    </View>
  );
}

// The icon stands at the middle of the first line: 16 in a line of 20 on a card, of 22 in the 모집글.
const BOARD_HEIGHT = 20;

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  grow: { flex: 1 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  pressed: { opacity: 0.6 },
  board: {
    justifyContent: 'center',
    height: BOARD_HEIGHT,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.sm,
    backgroundColor: color.surfaceSubtle,
  },
  boardWords: { fontFamily: font.medium, fontSize: 11, lineHeight: 14, color: color.inkMuted },
  mine: { borderColor: color.friendSoft, backgroundColor: color.friendSoft },
  mineWords: { fontFamily: font.semiBold, color: color.friend },
  content: { gap: space[4] },
  head: { gap: space[2] },
  title: { ...text.titleLg, color: color.ink },
  host: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  hostWords: { flex: 1, gap: 2 },
  hostName: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  hostLine: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.inkMuted },
  description: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
  overlap: { marginTop: -space[2], fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.warning },
});
