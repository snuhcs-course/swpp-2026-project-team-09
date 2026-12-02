/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Fragment, type ReactElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { CardFact } from '@/api/lookup-types';
import { myPartyQuery, questsQuery } from '@/api/queries';
import { ButtonRow, color, Icon, type IconName, radius, type RowAction, shadow, space, text } from '@/design-system';
import { useFriendFacts } from '@/features/assistant/use-tap-answer';
import { useFriendProfile } from '@/features/friends/use-friend-profile';
import { type CardDetail, type CardView, friendIdOf } from '@/features/map/adapter';
import { Glass } from '@/design-system/glass';
import { nextOf, othersOf, type PlaceTabs } from '@/features/map/place-tabs';
import { noteOf } from '@/features/quests/room-adapter';
import { CardFacts } from './card-facts';
import { NoteBubble } from '../room/note-bubble';
import { Choices } from './card-choices';
import { Head } from './card-head';
import { CARD, CARD_DROP } from './layout';
import { useFollowsLowered } from './lowered-away';
import { StudyRows } from './study-rows';
import { openCardDetail } from './card-detail';
import { RouteLink } from './route-link';
import { placeLineOf, routeOnLine } from './place-line';

// What the card draws of a thing, which a Friend's card has also for a Friend whom the map does not show.
type CardContent = Pick<
  CardView,
  'id' | 'mark' | 'subLabel' | 'title' | 'lines' | 'primary' | 'study' | 'choices' | 'event' | 'detail'
>;

export interface CardProps {
  card: CardContent;
  // The card's own button, where it has one: "길찾기", or one whose feature belongs to another task.
  onPrimary: () => void;
  onClose: () => void;
  // A press on one of the card's choices, such as an event at a place, with the id of the card it opens.
  onChoose?: (id: string) => void;
  // The card's height, once it is laid out and whenever it changes: a toast sits above it.
  onHeight?: (height: number) => void;
  // A press on what the User sees of a Friend. Left out, it opens 위치 공유.
  onSeen?: () => void;
  // The card's added action, such as a Friend's "만나기" or a Quest's "일정 보기": the outlined one beside the
  // card's own, in place of 자세히 보기.
  extra?: RowAction;
  // An outlined action left of an added one that stands as the main, such as a Quest's "완료" beside its "퀘스트 보기"
  // (P06 ticket 190). Left out where the row has no room.
  side?: RowAction;
  // The things at the card's place (P06 ticket 92): the head has a small round for each other one, which selects it.
  tabs?: PlaceTabs | null;
  // 자세히 보기, beside the card's own button, for a card with a `detail`; a press on the name does the same.
  onDetail?: (detail: CardDetail) => void;
  // 길찾기 for a card with a way there: "길찾기 ›" at the end of its place line, unless it is the card's one action.
  onRoute?: () => void;
  // The way there as its building's card says it (P06-193): its lines under the place line, "길찾기 ›" at their end.
  way?: readonly CardFact[];
}

// A card's ✕, at the end of its head.
export function CloseButton({ onClose }: Pick<CardProps, 'onClose'>): ReactElement {
  return (
    <Pressable
      accessibilityLabel="닫기"
      accessibilityRole="button"
      hitSlop={CLOSE_HIT_SLOP}
      onPress={onClose}
      style={styles.close}
    >
      <Icon color={color.inkMuted} name="x" size={20} />
    </Pressable>
  );
}

// The 한마디 the card's person left in the activated 파티, the Quest of the User's Party. `enabled: false`: the map holds
// both reads, and a card that opens asks neither again.
function Note({ mark }: Pick<CardContent, 'mark'>): ReactElement | null {
  const party = useQuery({ ...myPartyQuery, enabled: false }).data;
  const quests = useQuery({ ...questsQuery, enabled: false }).data;
  const quest = quests?.find(({ id }) => id === party?.quest?.id);
  const note = mark.type === 'person' && quest !== undefined ? noteOf(quest, mark.id) : null;
  return note === null ? null : <NoteBubble key={note.notedAt} note={note} />;
}

// A line of the card. A place line with `onRoute` ends with "길찾기 ›", and its words keep to one line, cut first.
export function Line({ icon, words, onRoute }: { icon: IconName; words: string; onRoute?: () => void }): ReactElement {
  return (
    <View style={styles.line}>
      <Icon color={color.inkMuted} name={icon} size={16} />
      <Text numberOfLines={onRoute === undefined ? undefined : 1} style={styles.lineWords}>
        {words}
      </Text>
      {onRoute === undefined ? null : <RouteLink onPress={onRoute} />}
    </View>
  );
}

function openSharing(): void {
  router.push('/me/location-sharing');
}

// What the User sees of the Friend, a row ("어디까지 보이나") with a touch area of its own, which opens 위치 공유 unless
// the card says otherwise.
function SeenRow({ seen, onPress = openSharing }: { seen: string; onPress?: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel="어디까지 보이나"
      accessibilityRole="button"
      accessibilityValue={{ text: seen }}
      onPress={onPress}
      style={({ pressed }) => [styles.line, styles.seen, pressed && styles.pressed]}
    >
      <Icon color={color.inkMuted} name="lock" size={16} />
      <Text style={[styles.lineWords, styles.grow]}>{seen}</Text>
      <Icon color={color.inkMuted} name="chevronRight" size={16} />
    </Pressable>
  );
}

// The card's lines. A Friend's card is their profile: what the User sees of them before the lines, and their Friend
// ID and since when the two have been Friends after them, each where the main server sends it. The fact lines of the
// main server's card of the Friend stand in place of the lines once they came.
function Lines({
  card,
  onSeen,
  onRoute,
  way = [],
}: Pick<CardProps, 'card' | 'onSeen' | 'way'> & { onRoute: (() => void) | undefined }): ReactElement | null {
  const userId = friendIdOf(card.id);
  const facts = useFriendProfile(userId)?.facts ?? null;
  const tapped = useFriendFacts(userId);
  if (card.lines.length === 0 && way.length === 0 && facts === null && tapped === null) {
    return null;
  }
  const friendId = facts?.friendId ?? null;
  const since = facts?.since ?? null;
  return (
    <View style={styles.lines}>
      {facts === null ? null : <SeenRow onPress={onSeen} seen={facts.seen} />}
      {way.length > 0 && placeLineOf(card) < 0 ? (
        <CardFacts facts={way} {...(onRoute === undefined ? {} : { onRoute })} />
      ) : null}
      {tapped === null ? (
        card.lines.map(({ icon, text: words }, index) => {
          const place = index === placeLineOf(card);
          const line = (
            <Line
              icon={icon}
              key={`${icon}:${words}`}
              onRoute={place && way.length === 0 ? onRoute : undefined}
              words={words}
            />
          );
          return place && way.length > 0 ? (
            <Fragment key={`${icon}:${words}`}>
              {line}
              <CardFacts facts={way} {...(onRoute === undefined ? {} : { onRoute })} />
            </Fragment>
          ) : (
            line
          );
        })
      ) : (
        <CardFacts facts={tapped} />
      )}
      {friendId === null ? null : <Line icon="user" words={friendId} />}
      {since === null ? null : <Line icon="calendar" words={since} />}
    </View>
  );
}

// A card over the map, as the `MapOverviewSelect` frame draws it: above the AI input's place, every kind alike (P06
// ticket 77). While the bar's middle lowers the AI, it comes down to the navigation by the input's own slide, and goes
// back up with it (P06 ticket 81).
// It takes its content's height at once: one frame serves every card, and a layout animation held over from one card
// left the next one taller than its box (P06 ticket 99).
export function CardFrame({ onHeight, children }: Pick<CardProps, 'onHeight'> & { children: ReactNode }): ReactElement {
  const follows = useFollowsLowered(CARD_DROP);
  return (
    <Animated.View
      onLayout={({ nativeEvent: { layout } }) => {
        onHeight?.(layout.height);
      }}
      style={[styles.card, follows]}
      testID="map-card"
    >
      <Glass level="panel" style={styles.glass}>
        {children}
      </Glass>
    </Animated.View>
  );
}

// The card of what was pressed on the map: the leading mark, the sub-label, the title, a person's 한마디, the lines or
// the choices, and the card's button. A Friend's card is their profile, with its rows among the lines.
export function Card(props: CardProps): ReactElement {
  const { card, onClose, onChoose, onHeight, tabs = null, onDetail } = props;
  return (
    <CardFrame onHeight={onHeight}>
      <Head
        card={card}
        onChoose={onChoose}
        onClose={onClose}
        onTitle={detailOf(card, onDetail)}
        next={tabs === null ? undefined : nextOf(tabs, othersOf(tabs)[0]?.id)}
        others={tabs === null ? [] : othersOf(tabs)}
      />
      {tabs === null ? (
        <Body {...props} />
      ) : (
        <Animated.View entering={FadeIn} key={card.id} style={styles.body}>
          <Body {...props} />
        </Animated.View>
      )}
    </CardFrame>
  );
}

// What 자세히 보기 and a press on the name do, for a card that has a detail.
function detailOf(card: CardContent, onDetail: CardProps['onDetail']): (() => void) | undefined {
  const { detail } = card;
  return detail === undefined
    ? undefined
    : () => {
        (onDetail ?? openCardDetail)(detail);
      };
}

// The card's row by the card button rules (2026-12-01): its own action is the main one, filled on the right; its
// added action (a Friend's "만나기", a Quest's "일정 보기"), else 자세히 보기 where it has a detail, is the outlined
// one on the left. 길찾기 is never the main one beside another action.
export function cardRow(
  card: Pick<CardContent, 'primary'>,
  {
    extra,
    side,
    openDetail,
    onPrimary,
    routeOnLine: onLine = false,
  }: { extra?: RowAction; side?: RowAction; openDetail?: () => void; onPrimary: () => void; routeOnLine?: boolean },
): { main: RowAction | null; other: RowAction | null } {
  const { primary } = card;
  const routing = primary?.action === 'route';
  const joining = primary?.action === 'join' ? primary : null;
  const own =
    primary === null || (routing && onLine)
      ? null
      : {
          label: primary.label,
          onPress: onPrimary,
          disabled: joining?.done === true,
          busy: joining?.busy === true,
        };
  const other = extra ?? (openDetail === undefined ? null : { label: DETAIL_WORDS, onPress: openDetail });
  if (routing && other !== null) {
    return { main: other, other: own ?? side ?? null };
  }
  return { main: own, other };
}

export const DETAIL_WORDS = '자세히 보기';

function Buttons({
  card,
  onPrimary,
  extra,
  side,
  openDetail,
  onLine,
}: Pick<CardProps, 'card' | 'onPrimary' | 'extra' | 'side'> & {
  openDetail: (() => void) | undefined;
  onLine: boolean;
}): ReactElement | null {
  const row = cardRow(card, {
    onPrimary,
    routeOnLine: onLine,
    ...(extra === undefined ? {} : { extra }),
    ...(side === undefined ? {} : { side }),
    ...(openDetail === undefined ? {} : { openDetail }),
  });
  return <ButtonRow main={row.main} other={row.other} />;
}

// Under the head: a person's 한마디, the lines or the choices, and the card's buttons.
function Body(props: CardProps): ReactElement {
  const { card, onChoose, onSeen, onDetail, onRoute, extra, side, onPrimary } = props;
  const openDetail = detailOf(card, onDetail);
  const onLine = routeOnLine(card, {
    routes: onRoute !== undefined,
    ...(props.way === undefined ? {} : { way: props.way }),
  });
  return (
    <>
      <Note mark={card.mark} />
      <Lines card={card} onRoute={onLine ? onRoute : undefined} onSeen={onSeen} way={props.way} />
      {card.study === undefined ? null : <StudyRows key={`study:${card.id}`} study={card.study} />}
      <Choices card={card} key={card.id} onChoose={onChoose} />
      <Buttons
        card={card}
        extra={extra}
        onLine={onLine}
        onPrimary={onPrimary}
        openDetail={openDetail}
        {...(side === undefined ? {} : { side })}
      />
    </>
  );
}

// The frame's X is 44; the room around it brings its touch area to the design system's minimum.
const CLOSE = 44;
const CLOSE_HIT_SLOP = 2;
const GAP = 10;
const SEEN_HEIGHT = 44;

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    right: CARD.side,
    bottom: CARD.bottom,
    left: CARD.side,
  },
  // The card's surface is the glass panel over the map, as every card and sheet over it (P06-170, on trial).
  glass: { gap: GAP, padding: space[4], borderRadius: radius.lg },
  // White's own shadow, kept for when the trial ends.
  white: { backgroundColor: color.surface, boxShadow: shadow.mapCard },
  close: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    width: CLOSE,
    height: CLOSE,
    marginTop: -space[2],
    marginRight: -space[2],
  },
  lines: { gap: space[1] },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  seen: { minHeight: SEEN_HEIGHT },
  pressed: { opacity: 0.6 },
  grow: { flexGrow: 1 },
  lineWords: { ...text.body, flexShrink: 1, color: color.inkMuted },
  body: { gap: GAP },
});
