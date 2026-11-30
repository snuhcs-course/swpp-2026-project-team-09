/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { Icon, type IconName } from './icon';
import { type MapPlaceKind, placeKindLook } from './map-kinds';
import { TAG } from './map-tag';
import { color, font, halo, markTail, radius, shadow } from './tokens';

interface GroupProps {
  // The kinds of the things at the place, in the order they are drawn.
  kinds: readonly MapPlaceKind[];
  selected?: boolean;
  // A Favorite Event is among them: the official part has the filled star in place of its icon.
  starred?: boolean;
}

// What a screen reader says for the kinds: "공식 행사 · 파티".
function kindNames(kinds: readonly MapPlaceKind[]): string {
  return kinds.map((kind) => placeKindLook(kind).name).join(' · ');
}

// A small round for each kind, in the kind's colour and with its icon, side by side, at the head of a group's card.
// `starred` draws the official round's filled star.
export function KindRounds({ kinds, starred = false }: Omit<GroupProps, 'selected'>): ReactElement {
  return (
    <>
      {kinds.map((kind) => {
        const { fill, icon } = placeKindLook(kind);
        const star = starred && kind === 'official';
        return (
          <View key={kind} style={[styles.kind, { backgroundColor: fill }]}>
            <Icon color={color.onPrimary} filled={star} name={star ? 'star' : icon} size={KIND_ICON} />
          </View>
        );
      })}
    </>
  );
}

// The coloured parts a pill draws: three at most, and past three a white end part with how many more.
export const PILL_PARTS = 3;

// A selected pill is this much larger, as a selected single pin (`map-pin.tsx`).
export const SELECTED_SCALE = 1.18;

// The pill's sizes: from close 28 inside the white ring of 2, from far away 20; a part as wide as the pill is high
// inside the ring; the tail of a single pin, 8 wide and 6 high. A selected pill is `SELECTED_SCALE` larger.
function sizes(
  far: boolean,
  selected: boolean,
): { box: number; icon: number; ring: number; tailHalf: number; tail: number } {
  const base = far ? TAG.bold.far : TAG.bold.near;
  const scale = selected ? SELECTED_SCALE : 1;
  return {
    box: Math.round(base.box * scale),
    icon: Math.round(base.icon * scale),
    ring: TAG.bold.ring,
    tailHalf: Math.round(TAIL_HALF * scale),
    tail: Math.round(TAIL * scale),
  };
}

// The pill's box without its tail, and how far the tail's tip reaches below it, for what is drawn around it, such as an
// asking halo. The tail starts two points up, over the ring's foot, so its tip lies `TAIL_TUCK` short of its height.
export function groupPillBox(
  count: number,
  { far = false, selected = false }: { far?: boolean; selected?: boolean } = {},
): { width: number; height: number; tail: number } {
  const { box, ring, tail } = sizes(far, selected);
  const parts = Math.min(count, PILL_PARTS + 1);
  return { width: parts * box + (parts - 1) * SEAM + ring * 2, height: box + ring * 2, tail: tail - TAIL_TUCK };
}

// One coloured part of a pill: its colour and its white icon.
interface PillPart {
  key: string;
  fill: string;
  icon: IconName;
  // The icon drawn filled: the official part's star.
  filled?: boolean;
}

interface GroupTagProps {
  parts: readonly PillPart[];
  // What a screen reader says for the pill.
  name: string;
  selected?: boolean;
  // From far away, while the whole campus is in view: the smaller pill.
  far?: boolean;
}

// The white tail at the pill's foot, which runs on from the ring: it starts under the ring's foot, over a shadow a point
// wider at each side and a point lower.
function Tail({ half, high }: { half: number; high: number }): ReactElement {
  return (
    <>
      <View
        style={[styles.tailShadow, { borderLeftWidth: half + 1, borderRightWidth: half + 1, borderTopWidth: high }]}
      />
      <View
        style={[
          styles.tail,
          { borderLeftWidth: half, borderRightWidth: half, borderTopWidth: high, marginTop: -(high + 1) },
        ]}
        testID="group-pill-tail"
      />
    </>
  );
}

// Several things at one place (P06-96): a pill split into their own colours, each part with its icon in white, parted
// by thin white seams, inside a white ring of 2 on the map dot's shadow, and a white tail at its foot whose tip stands on
// the place. Four parts or more: three coloured parts and a white end part with "+N". No name at any level. A selected
// one is `SELECTED_SCALE` larger, with the selected pin's ring.
function GroupTag({ parts, name, selected = false, far = false }: GroupTagProps): ReactElement {
  const { box, icon, ring, tailHalf, tail } = sizes(far, selected);
  const shown = parts.length > PILL_PARTS + 1 ? parts.slice(0, PILL_PARTS) : parts;
  const more = parts.length - shown.length;
  return (
    <View
      accessibilityLabel={name}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      accessible
      style={styles.pin}
    >
      <View
        style={[
          styles.pill,
          { height: box + ring * 2, borderWidth: ring, borderRadius: radius.full },
          selected && styles.selected,
        ]}
        testID="group-pill"
      >
        {shown.map((part, index) => (
          <View
            key={part.key}
            style={[styles.part, { width: box, height: box, backgroundColor: part.fill }, index > 0 && styles.seam]}
            testID="group-pill-part"
          >
            <Icon color={color.onPrimary} filled={part.filled} name={part.icon} size={icon} />
          </View>
        ))}
        {more > 0 ? (
          <View style={[styles.part, styles.seam, styles.more, { width: box, height: box }]}>
            <Text style={[styles.moreText, { fontSize: far ? 9 : 11 }]}>{`+${more}`}</Text>
          </View>
        ) : null}
      </View>
      <Tail half={tailHalf} high={tail} />
    </View>
  );
}

// The kinds' parts, in the app's order of kinds; `starred` draws the official part's star.
function kindParts(kinds: readonly MapPlaceKind[], starred: boolean): PillPart[] {
  return kinds.map((kind) => {
    const { fill, icon } = placeKindLook(kind);
    const star = starred && kind === 'official';
    return { key: kind, fill, icon: star ? 'star' : icon, filled: star };
  });
}

// From close: the pill 28 high inside its ring. `starred` draws the official part's star.
export function MapGroupPin({ kinds, selected, starred = false }: GroupProps): ReactElement {
  return <GroupTag name={kindNames(kinds)} parts={kindParts(kinds, starred)} selected={selected} />;
}

// From far away, when the whole campus is in view: the pill 20 high inside its ring.
export function MapGroupDot({ kinds, selected = false }: GroupProps): ReactElement {
  return <GroupTag far name={kindNames(kinds)} parts={kindParts(kinds, false)} selected={selected} />;
}

// Things of one colour at one place, each part with its own icon (the 새내기 가이드's items whose marks would overlap,
// P06 ticket 119): the same pill, every part in `ink`. A screen reader says `name`.
export function MapIconGroupPin({
  icons,
  ink,
  name,
}: {
  icons: readonly IconName[];
  ink: string;
  name: string;
}): ReactElement {
  return <GroupTag name={name} parts={icons.map((icon, at) => ({ key: `${String(at)}:${icon}`, fill: ink, icon }))} />;
}

const KIND = 16;
const KIND_ICON = 10;
const TAIL_HALF = 4;
const TAIL = 6;
// How far the tail starts above the pill's foot: a point for its shadow and a point into the ring.
const TAIL_TUCK = 2;
// The thin white line between two parts.
const SEAM = 1;

const styles = StyleSheet.create({
  pin: { alignItems: 'center', alignSelf: 'flex-start' },
  pill: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderColor: color.surface,
    backgroundColor: color.surface,
    boxShadow: shadow.dot,
  },
  selected: { boxShadow: `0 0 0 4px ${halo.selected}, ${shadow.dot}` },
  part: { alignItems: 'center', justifyContent: 'center' },
  seam: { marginLeft: SEAM },
  more: { backgroundColor: color.surface },
  moreText: { fontFamily: font.semiBold, color: color.snuBlue, includeFontPadding: false },
  tailShadow: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: markTail.shadow,
  },
  tail: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: markTail.fill,
  },
  kind: { alignItems: 'center', justifyContent: 'center', width: KIND, height: KIND, borderRadius: radius.full },
});
