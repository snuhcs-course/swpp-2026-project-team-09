/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { Avatar, color, font, Icon, type IconName, radius, space, text } from '@/design-system';
import { useEventView } from '@/features/events/use-events';
import { boardName } from '@/features/party/boards';
import type { PostView } from '@/features/party/posts';
import type { PostDetailView } from '@/features/party/use-party';
import { agoWords } from '@/features/quests/room-adapter';
import { EventDetailSheet } from '../events/event-detail-sheet';
import { PlaceWords, usePlaceOnMap } from '../place-map/place-on-map-sheet';
import { Fill } from './post-card';
import { PostReasons } from './post-reasons';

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

// The board, small, and the fill at the other end: the top of a card and of the 모집글.
export function PostTop({ post }: { post: Pick<PostView, 'board' | 'fill'> }): ReactElement {
  return (
    <View style={styles.top}>
      {post.board === null ? null : <PostTag words={boardName(post.board)} />}
      <View style={styles.grow} />
      <Fill words={post.fill} />
    </View>
  );
}

interface InfoLineProps {
  icon: IconName;
  children: string;
  // The lines it may take before "…"; left out, as many as it needs.
  lines?: number;
  // The event of a 파티 for one, in ink and a step darker than a card's muted lines. Blue only with `link`, where the
  // line opens the event (`EventLine`); a card takes the press itself, so its event line is not blue.
  event?: boolean;
  // A card's smaller, muted words, or the 모집글's.
  small?: boolean;
  // A line whose press opens something, in blue: a place picked on the map (P06 ticket 27), or the event's line.
  link?: boolean;
}

// A line after its icon: the time, the place, the members, or the event. Blue only for a line that opens something.
export function InfoLine({
  icon,
  children,
  lines,
  event = false,
  small = false,
  link = false,
}: InfoLineProps): ReactElement {
  const ink = link ? color.blue600 : event || !small ? color.ink : color.inkMuted;
  return (
    <View style={styles.line} testID={event ? 'event-line' : undefined}>
      <View style={small ? styles.smallIcon : styles.icon}>
        <Icon color={link ? color.blue600 : event ? color.ink : color.inkMuted} name={icon} size={16} />
      </View>
      <Text numberOfLines={lines} style={[small ? styles.smallWords : styles.words, { color: ink }]}>
        {children}
      </Text>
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

// The grey box of the time, the place and the rest, each an `InfoLine`.
export function InfoBox({ children }: { children: ReactNode }): ReactElement {
  return <View style={styles.box}>{children}</View>;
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

// The 모집글: its head unless `headed` is false (the sheet draws it as its head), the Leader, a grey box with the time,
// the place, the members and the event, the description and 추천 이유.
export function PostContent({ post, reasons, headed = true }: PostDetailView & { headed?: boolean }): ReactElement {
  const placeOnMap = usePlaceOnMap();
  return (
    <View style={styles.content}>
      {headed ? <PostHead post={post} /> : null}
      <PostHost
        line={`${post.leader.department} · ${agoWords(post.createdAt, now())}`}
        name={post.leader.name}
        role="모집자"
      />
      <InfoBox>
        <InfoLine icon="clock">{post.time}</InfoLine>
        <PlaceWords onOpen={placeOnMap.open} point={post.point}>
          {(link) => (
            <InfoLine icon="pin" link={link}>
              {post.place}
            </InfoLine>
          )}
        </PlaceWords>
        <InfoLine icon="users">{post.members}</InfoLine>
        {post.event === null || post.eventId === null ? null : (
          <EventLine event={{ id: post.eventId, title: post.event }} />
        )}
      </InfoBox>
      {post.description === '' ? null : <Text style={styles.description}>{post.description}</Text>}
      {reasons === null ? null : <PostReasons reasons={reasons} />}
      {placeOnMap.sheet}
    </View>
  );
}

// The icon stands at the middle of the first line: 16 in a line of 20 on a card, of 22 in the 모집글.
const SMALL_DROP = 2;
const DROP = 3;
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
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  smallIcon: { paddingTop: SMALL_DROP },
  icon: { paddingTop: DROP },
  smallWords: { flexShrink: 1, fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  words: { flexShrink: 1, fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  content: { gap: space[4] },
  head: { gap: space[2] },
  title: { ...text.titleLg, color: color.ink },
  host: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  hostWords: { flex: 1, gap: 2 },
  hostName: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  hostLine: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.inkMuted },
  box: {
    gap: space[2],
    paddingVertical: 14,
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
    backgroundColor: color.surfaceSubtle,
  },
  description: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
});
