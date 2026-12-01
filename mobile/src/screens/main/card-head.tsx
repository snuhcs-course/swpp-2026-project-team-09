/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, color, font, Icon, MapPerson, radius, space, text } from '@/design-system';
import { RoundGlyph } from '@/design-system/round-number';
import { Text } from '@/design-system/scaled-text';
import type { CardMark, CardView, GroupFace } from '@/features/map/adapter';
import type { PlaceChoice } from '@/features/map/place-tabs';
import { FavoriteToggle } from '../events/favorite-toggle';
import { GroupMark } from './card-choices';
import { PLACE } from './place-looks';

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
  if (mark.type === 'faces') {
    const [first] = mark.faces;
    return (
      <Avatar
        name={first?.name ?? ''}
        source={first === undefined || first.photo === null ? undefined : { uri: first.photo }}
      />
    );
  }
  const { tint, icon } = PLACE[mark.place];
  return (
    <View
      style={[
        styles.round,
        (mark.place === 'dining' || mark.place === 'library') && styles.service,
        { backgroundColor: tint },
      ]}
      testID={`card-lead-${mark.place}`}
    >
      <Icon color={color.onPrimary} name={icon} size={20} />
    </View>
  );
}

// Another thing at the card's place, a soft round of its kind: a press makes it the chosen one.
// A person among faces at one point (P06-176): their face in their status's colour, a place's round's size.
function SmallFace({ face, testID }: { face: GroupFace; testID: string }): ReactElement {
  return (
    <MapPerson
      name={face.name}
      source={face.photo === null ? undefined : { uri: face.photo }}
      spoken={false}
      testID={testID}
      tone={face.presence ?? 'member'}
    />
  );
}

function SmallRound({ choice, onChoose }: { choice: PlaceChoice; onChoose: (id: string) => void }): ReactElement {
  if (choice.kind === 'person') {
    return (
      <Pressable
        accessibilityLabel={choice.title}
        accessibilityRole="button"
        hitSlop={HIT_SLOP}
        onPress={() => {
          onChoose(choice.id);
        }}
        style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
      >
        {choice.face === undefined ? null : <SmallFace face={choice.face} testID={`choice:${choice.id}`} />}
      </Pressable>
    );
  }
  const { soft, tint, icon } = PLACE[choice.kind];
  return (
    <Pressable
      accessibilityLabel={choice.title}
      accessibilityRole="button"
      hitSlop={HIT_SLOP}
      onPress={() => {
        onChoose(choice.id);
      }}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <View style={[styles.small, { backgroundColor: soft }]}>
        <Icon color={tint} name={icon} size={SMALL_ICON} />
      </View>
    </Pressable>
  );
}

// The rest of a place's things past the first, as one round: "+n", read "다른 n개". A press chooses the next of them,
// the head keeps room for the name and ✕; a press chooses the next thing in the place's order (TaeHyun79's review of #881).
function MoreRound({ count, onMore }: { count: number; onMore: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`다른 ${String(count)}개`}
      accessibilityRole="button"
      hitSlop={HIT_SLOP}
      onPress={onMore}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <RoundGlyph height={SMALL} style={[styles.small, styles.more]} width={SMALL}>
        {`+${String(count)}`}
      </RoundGlyph>
    </Pressable>
  );
}

// Two cells at most for the place's other things: both as rounds, or the first and "+n" for the rest.
const MOST_ROUNDS = 2;

function Close({ onClose }: { onClose: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel="닫기"
      accessibilityRole="button"
      hitSlop={HIT_SLOP}
      onPress={onClose}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <Icon color={color.inkMuted} name="x" size={20} />
    </Pressable>
  );
}

interface HeadProps {
  card: Pick<CardView, 'mark' | 'subLabel' | 'title'> & Partial<Pick<CardView, 'event'>>;
  onClose: () => void;
  // The other things at the card's place, in the kinds' order; none on a single card.
  others?: readonly PlaceChoice[];
  onChoose?: (id: string) => void;
  // What "+n" chooses, where the place has more things than the head has cells (`nextOf`).
  next?: string;
  // A press on the name, which opens what 자세히 보기 opens.
  onTitle?: () => void;
}

// The head of a card over the map, the single card's and a place's alike (P06 ticket 106): the chosen thing's round,
// its kind and its name on one line, ★ for an event, a small round for each other thing at the place, and ✕. ★, the
// small rounds and ✕ are cells of one size on the round's centre line.
export function Head({ card, onClose, others = [], onChoose, onTitle, next }: HeadProps): ReactElement {
  const { mark, subLabel, title, event } = card;
  return (
    <View style={styles.head}>
      <View style={styles.lead} testID="card-lead">
        <Leading mark={mark} />
      </View>
      <View style={styles.words}>
        <Text
          numberOfLines={1}
          style={
            mark.type === 'person' || mark.type === 'faces'
              ? styles.personLabel
              : [styles.placeLabel, { color: mark.type === 'group' ? color.inkMuted : PLACE[mark.place].tint }]
          }
        >
          {subLabel}
        </Text>
        <Text accessibilityRole="header" ellipsizeMode="tail" numberOfLines={1} onPress={onTitle} style={styles.title}>
          {title}
        </Text>
      </View>
      {event === undefined ? null : <FavoriteToggle eventId={event.id} style={styles.cell} />}
      <View style={styles.grow} />
      <View style={styles.trail}>
        {(others.length > MOST_ROUNDS ? others.slice(0, 1) : others).map((choice) => (
          <SmallRound choice={choice} key={choice.id} onChoose={(id) => onChoose?.(id)} />
        ))}
        {others.length > MOST_ROUNDS ? (
          <MoreRound
            count={others.length - 1}
            onMore={() => {
              if (next !== undefined) {
                onChoose?.(next);
              }
            }}
          />
        ) : null}
        <Close onClose={onClose} />
      </View>
    </View>
  );
}

const ROUND = 40;
// A cell of the head's buttons; its slop brings the touch area to 44.
const CELL = 40;
const HIT_SLOP = 2;
const SMALL = 32;
const SMALL_ICON = 16;

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center' },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ROUND,
    height: ROUND,
    borderRadius: radius.full,
  },
  service: { borderRadius: radius.md },
  // The same room after every lead, a place's round, a group's or a person's face (P06-173: a Friend's name stood
  // against the face).
  lead: { marginRight: space[3] },
  words: { flexShrink: 1, minWidth: 0 },
  // The frame's sub-labels are the caption's size, heavier: a person's in the semi-bold weight and grey, a place's
  // in the bold weight and its kind's colour.
  personLabel: { ...text.caption, fontFamily: font.semiBold, color: color.inkMuted },
  placeLabel: { ...text.caption, fontFamily: font.bold },
  title: { ...text.title, color: color.ink },
  grow: { flexGrow: 1 },
  // The last cell's icon stands as far from the card's edge as the round does.
  trail: { flexDirection: 'row', alignItems: 'center', marginRight: -space[2] },
  cell: { alignItems: 'center', justifyContent: 'center', width: CELL, height: CELL },
  small: { alignItems: 'center', justifyContent: 'center', width: SMALL, height: SMALL, borderRadius: radius.full },
  more: { fontFamily: font.bold, fontSize: 12, color: color.inkMuted, backgroundColor: color.surfaceSunken },
  pressed: { opacity: 0.6 },
});
