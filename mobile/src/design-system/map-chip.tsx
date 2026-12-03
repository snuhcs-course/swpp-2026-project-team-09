/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { glassPanel } from './glass';
import { Icon, type IconName } from './icon';
import { Text } from './scaled-text';
import { color, font, radius, shadow, size } from './tokens';

// The small chips that float over the map at its bottom left: "이어서 · …", "활성 파티 · …", "새내기 가이드", the first
// run's interests line and a made Quest's line (P06-208). One height, padding, round, words and mark size, the
// "이어서" chip's; each chip keeps its own colours, words and press.
export const MAP_CHIP = { height: 34, paddingLeft: 12, paddingRight: 10, borderRadius: radius.full } as const;
export const MAP_CHIP_WORDS = { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18 } as const;
export const MAP_CHIP_MARK = 14;
export const MAP_CHIP_GAP = 6;

// A chip's colours: its ground (a colour with `lift` under it, or null for the panel of glass over the map), its
// line, its words, and its ground while pressed.
export interface MapChipLook {
  ground: string | null;
  line: string | null;
  words: string;
  pressed: string;
  lift?: string;
}

// What leads the words: an icon in its colour, or the dot that says something is live, with its ring.
export type MapChipLead = { icon: IconName; color: string } | { dot: string; ring: string };

interface MapChipProps {
  words: string;
  look: MapChipLook;
  lead?: MapChipLead;
  // The › at the end, for a chip that opens something.
  more?: { color: string };
  onPress: () => void;
  accessibilityLabel?: string;
  testID?: string;
  // Where it stands, as `position` and `bottom`.
  place: StyleProp<ViewStyle>;
  // A second press of its own after a thin line, such as the guide's ✕: the chip is then a frame of two buttons.
  end?: ReactNode;
  // What stands on it, such as a dot of what is unseen at its corner.
  children?: ReactNode;
}

// The space between two chips stacked over the map, the same for every pair.
export const MAP_CHIP_STACK_GAP = 4;

// The touch area reaches the touch minimum at the sides, but above and below only to the middle of the stack's gap,
// so that a press between two chips goes to the nearer one and never past it.
export const MAP_CHIP_SLOP = (size.touchMin - MAP_CHIP.height) / 2;
export const MAP_CHIP_SLOP_Y = MAP_CHIP_STACK_GAP / 2;
const SLOP = { top: MAP_CHIP_SLOP_Y, right: MAP_CHIP_SLOP, bottom: MAP_CHIP_SLOP_Y, left: MAP_CHIP_SLOP } as const;

function Lead({ lead }: { lead: MapChipLead }): ReactElement {
  if ('icon' in lead) {
    return <Icon color={lead.color} name={lead.icon} size={MAP_CHIP_MARK} />;
  }
  return <View style={[styles.dot, { backgroundColor: lead.dot, boxShadow: `0 0 0 2px ${lead.ring}` }]} />;
}

function groundOf({ ground, line, lift = shadow.float }: MapChipLook): ViewStyle {
  return {
    ...(ground === null ? glassPanel : { backgroundColor: ground, boxShadow: lift }),
    ...(line === null ? {} : { borderWidth: 1, borderColor: line }),
  };
}

function Inside({ words, look, lead, more }: Pick<MapChipProps, 'words' | 'look' | 'lead' | 'more'>): ReactElement {
  return (
    <>
      {lead === undefined ? null : <Lead lead={lead} />}
      <Text ellipsizeMode="tail" numberOfLines={1} style={[styles.words, { color: look.words }]}>
        {words}
      </Text>
      {more === undefined ? null : <Icon color={more.color} name="chevronRight" size={MAP_CHIP_MARK} />}
    </>
  );
}

// One chip over the map. A chip of one press is one button; with `end` it is a frame whose words are one button and
// whose end is another, after a thin line.
export function MapChip(props: MapChipProps): ReactElement {
  const { look, onPress, accessibilityLabel, testID, place, end, children } = props;
  const pressed = { backgroundColor: look.pressed };
  if (end === undefined) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        hitSlop={SLOP}
        onPress={onPress}
        style={({ pressed: down }) => [styles.chip, styles.padded, groundOf(look), place, down && pressed]}
        testID={testID}
      >
        <Inside {...props} />
        {children}
      </Pressable>
    );
  }
  return (
    <View style={[styles.chip, groundOf(look), place]} testID={testID}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        hitSlop={{ top: MAP_CHIP_SLOP_Y, bottom: MAP_CHIP_SLOP_Y }}
        onPress={onPress}
        style={({ pressed: down }) => [styles.part, styles.padded, down && pressed]}
      >
        <Inside {...props} />
      </Pressable>
      <View style={styles.line} />
      {end}
      {children}
    </View>
  );
}

const DOT = 6;

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: MAP_CHIP_GAP,
    height: MAP_CHIP.height,
    borderRadius: MAP_CHIP.borderRadius,
  },
  padded: { paddingRight: MAP_CHIP.paddingRight, paddingLeft: MAP_CHIP.paddingLeft },
  part: {
    flexDirection: 'row',
    flexShrink: 1,
    alignItems: 'center',
    gap: MAP_CHIP_GAP,
    height: '100%',
    borderTopLeftRadius: MAP_CHIP.borderRadius,
    borderBottomLeftRadius: MAP_CHIP.borderRadius,
  },
  words: { flexShrink: 1, ...MAP_CHIP_WORDS },
  dot: { width: DOT, height: DOT, borderRadius: radius.full },
  line: { width: 1, height: MAP_CHIP_MARK + 4, backgroundColor: color.border },
});
