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
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import Animated, { FadeIn } from 'react-native-reanimated';
import { myPartyQuery, questsQuery } from '@/api/queries';
import { Avatar, Button, color, font, Icon, type IconName, radius, shadow, space, text } from '@/design-system';
import { useFriendFacts } from '@/features/assistant/use-tap-answer';
import { useFriendProfile } from '@/features/friends/use-friend-profile';
import { type CardMark, type CardView, friendIdOf } from '@/features/map/adapter';
import type { PlaceTabs } from '@/features/map/place-tabs';
import { noteOf } from '@/features/quests/room-adapter';
import { CardFacts } from './card-facts';
import { FavoriteToggle } from '../events/favorite-toggle';
import { NoteBubble } from '../room/note-bubble';
import { Choices, GroupMark } from './card-choices';
import { CARD, CARD_DROP } from './layout';
import { useFollowsLowered } from './lowered-away';
import { PLACE } from './place-looks';
import { PlaceTabsHead } from './place-tabs-head';
import { StudyRows } from './study-rows';

// What the card draws of a thing, which a Friend's card has also for a Friend whom the map does not show.
type CardContent = Pick<
  CardView,
  'id' | 'mark' | 'subLabel' | 'title' | 'lines' | 'primary' | 'study' | 'choices' | 'event'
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
  // The main button, first among the card's buttons, such as a Friend's "만나고 싶다"; the card's own one is then
  // secondary, and the buttons wrap to a second line where they do not fit.
  lead?: ReactNode;
  // A tab for each thing at the card's place, which stand in for its head (P06 ticket 92); a press on one selects it.
  tabs?: PlaceTabs | null;
}

// What stands at the card's head: a person's Avatar, with the status for a Friend, the place's icon on a round of its
// kind's colour, or a group's round of its kinds.
function Leading({ mark }: { mark: CardMark }): ReactElement {
  if (mark.type === 'person') {
    return (
      <Avatar
        name={mark.name}
        source={mark.photo === null ? undefined : { uri: mark.photo }}
        status={mark.presence ?? undefined}
      />
    );
  }
  if (mark.type === 'group') {
    return <GroupMark kinds={mark.kinds} />;
  }
  const { tint, icon } = PLACE[mark.place];
  return (
    <View
      style={[
        styles.round,
        (mark.place === 'dining' || mark.place === 'library') && styles.service,
        { backgroundColor: tint },
      ]}
    >
      <Icon color={color.onPrimary} name={icon} size={20} />
    </View>
  );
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

// A Global Event's card has its ☆ left of the X; a place's card that lists events has none, its rows show ★.
export function Head({
  card,
  onClose,
}: {
  card: Pick<CardContent, 'mark' | 'subLabel' | 'title'> & Partial<Pick<CardContent, 'event'>>;
  onClose: () => void;
}): ReactElement {
  const { mark, subLabel, title, event } = card;
  return (
    <View style={styles.head}>
      <Leading mark={mark} />
      <View style={styles.words}>
        <Text
          numberOfLines={1}
          style={
            mark.type === 'person'
              ? styles.personLabel
              : [styles.placeLabel, { color: mark.type === 'group' ? color.inkMuted : PLACE[mark.place].tint }]
          }
        >
          {subLabel}
        </Text>
        <Text accessibilityRole="header" numberOfLines={2} style={styles.title}>
          {title}
        </Text>
      </View>
      {event === undefined ? null : <FavoriteToggle eventId={event.id} style={styles.favorite} />}
      <CloseButton onClose={onClose} />
    </View>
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

export function Line({ icon, words }: { icon: IconName; words: string }): ReactElement {
  return (
    <View style={styles.line}>
      <Icon color={color.inkMuted} name={icon} size={16} />
      <Text style={styles.lineWords}>{words}</Text>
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
function Lines({ card, onSeen }: Pick<CardProps, 'card' | 'onSeen'>): ReactElement | null {
  const userId = friendIdOf(card.id);
  const facts = useFriendProfile(userId)?.facts ?? null;
  const tapped = useFriendFacts(userId);
  if (card.lines.length === 0 && facts === null && tapped === null) {
    return null;
  }
  const friendId = facts?.friendId ?? null;
  const since = facts?.since ?? null;
  return (
    <View style={styles.lines}>
      {facts === null ? null : <SeenRow onPress={onSeen} seen={facts.seen} />}
      {tapped === null ? (
        card.lines.map(({ icon, text: words }) => <Line icon={icon} key={`${icon}:${words}`} words={words} />)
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
      {children}
    </Animated.View>
  );
}

// The card of what was pressed on the map: the leading mark, the sub-label, the title, a person's 한마디, the lines or
// the choices, and the card's button. A Friend's card is their profile, with its rows among the lines.
export function Card(props: CardProps): ReactElement {
  const { card, onClose, onChoose, onHeight, tabs = null } = props;
  return (
    <CardFrame onHeight={onHeight}>
      {tabs === null ? (
        <Head card={card} onClose={onClose} />
      ) : (
        <PlaceTabsHead
          close={<CloseButton onClose={onClose} />}
          event={card.event}
          onChoose={(id) => onChoose?.(id)}
          tabs={tabs}
        />
      )}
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

// Under the head: a person's 한마디, the lines or the choices, and the card's button.
function Body({ card, onPrimary, onChoose, onSeen, lead }: CardProps): ReactElement {
  return (
    <>
      <Note mark={card.mark} />
      <Lines card={card} onSeen={onSeen} />
      {card.study === undefined ? null : <StudyRows key={`study:${card.id}`} study={card.study} />}
      <Choices card={card} key={card.id} onChoose={onChoose} />
      <View style={[styles.buttons, lead !== undefined && styles.wrap]}>
        {lead}
        {card.primary === null ? null : (
          <View style={styles.primary}>
            <Button
              disabled={card.primary.action === 'join' && card.primary.done === true}
              full
              onPress={onPrimary}
              variant={lead === undefined ? 'primary' : 'secondary'}
            >
              {card.primary.label}
            </Button>
          </View>
        )}
      </View>
    </>
  );
}

const ROUND = 40;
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
    gap: GAP,
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: color.surface,
    boxShadow: shadow.mapCard,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  round: { alignItems: 'center', justifyContent: 'center', width: ROUND, height: ROUND, borderRadius: radius.full },
  service: { borderRadius: radius.md },
  words: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  // The frame's sub-labels are the caption's size, heavier: a person's in the semi-bold weight and grey, a place's
  // in the bold weight and its kind's colour.
  personLabel: { ...text.caption, fontFamily: font.semiBold, color: color.inkMuted },
  placeLabel: { ...text.caption, fontFamily: font.bold },
  title: { ...text.title, color: color.ink },
  close: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    width: CLOSE,
    height: CLOSE,
    marginTop: -space[2],
    marginRight: -space[2],
  },
  // Beside the X, at its height, with no room between their touch areas taken from the title.
  favorite: { alignSelf: 'flex-start', marginTop: -space[2], marginRight: -space[3] },
  lines: { gap: space[1] },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  seen: { minHeight: SEEN_HEIGHT },
  pressed: { opacity: 0.6 },
  grow: { flexGrow: 1 },
  lineWords: { ...text.body, flexShrink: 1, color: color.inkMuted },
  buttons: { flexDirection: 'row', gap: space[2] },
  wrap: { flexWrap: 'wrap' },
  primary: { flexGrow: 1, flexShrink: 1 },
  body: { gap: GAP },
});
