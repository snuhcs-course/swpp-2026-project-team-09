/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { Icon } from './icon';
import { type MapPlaceKind, placeKindLook } from './map-kinds';
import { drawnSize, markHalo, markSide } from './map-mark';
import { MarkBadges } from './map-mark-badges';
import { color, font, mapMark, radius } from './tokens';

interface GroupProps {
  // The kinds of the things at the place, in the order they are drawn.
  kinds: readonly MapPlaceKind[];
  selected?: boolean;
  // A Favorite Event is among them: the official part has the filled star in place of its icon.
  starred?: boolean;
  // The red dot: a received invitation among them, or something new.
  dot?: boolean;
  // How many things it holds, when more than its kinds (P06-132).
  count?: number;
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

// The pill's height across its ring and a part's width inside it: 32 from close and while chosen, 24 from far away,
// as the map mark (P06-129).
function sizes(far: boolean, selected: boolean): { side: number; part: number; icon: number } {
  const size = far ? 'small' : 'normal';
  const state = selected ? 'chosen' : 'resting';
  const side = markSide(size, state);
  return { side, part: side - 2 * mapMark.ring, icon: mapMark.glyph[drawnSize(size, state)] };
}

// The pill's box, for what is drawn around it, such as an asking halo. It sits on its centre: no tail.
export function groupPillBox(
  count: number,
  { far = false, selected = false }: { far?: boolean; selected?: boolean } = {},
): { width: number; height: number } {
  const { side, part } = sizes(far, selected);
  const parts = Math.min(count, PILL_PARTS + 1);
  return { width: parts * part + (parts - 1) * SEAM + mapMark.ring * 2, height: side };
}

interface GroupTagProps extends GroupProps {
  // From far away, while the whole campus is in view: the smaller pill.
  far?: boolean;
}

// One kind's part: filled in its colour with a white icon; a 행사's white inside a ring of its navy with a navy icon, as
// its single mark.
function Part({
  kind,
  box,
  icon,
  star,
  first,
}: {
  kind: MapPlaceKind;
  box: number;
  icon: number;
  star: boolean;
  first: boolean;
}): ReactElement {
  const { fill, icon: kindIcon } = placeKindLook(kind);
  const outline = kind === 'official';
  return (
    <View
      style={[
        styles.part,
        { width: box, height: box, backgroundColor: outline ? color.surface : fill },
        outline && { borderWidth: mapMark.ring, borderColor: fill, borderRadius: box / 2 },
        !first && styles.seam,
      ]}
      testID="group-pill-part"
    >
      <Icon color={outline ? fill : color.onPrimary} filled={star} name={star ? 'star' : kindIcon} size={icon} />
    </View>
  );
}

// Several kinds of things at one place (P06-96, P06-129): a pill of the map mark's height split into the kinds' own
// parts, each with its icon, in the app's order of kinds, parted by thin white seams, inside a white ring of 2. Four
// kinds or more: three parts and a white end part with "+N". No name at any level, no tail: it sits on its centre. A
// chosen one is 32 high with the halo in its first kind's colour (P06-207). The red dot stands at its upper right. A screen reader says the kinds.
// A pill's "+N" in a mark's number size (P06-176).
function moreSize(far: boolean): number {
  return mapMark.number[far ? 'small' : 'normal'];
}

// A chosen pill's halo is in its first kind's colour, as a single mark's is in its own (P06-207).
function pillShadow(kinds: readonly MapPlaceKind[], selected: boolean): string {
  return selected ? `${markHalo(placeKindLook(kinds[0] ?? 'party').fill)}, ${mapMark.chosenShadow}` : mapMark.shadow;
}

function GroupTag({
  kinds,
  selected = false,
  starred = false,
  far = false,
  dot = false,
  count = 0,
}: GroupTagProps): ReactElement {
  const { side, part, icon } = sizes(far, selected);
  const shown = kinds.length > PILL_PARTS + 1 ? kinds.slice(0, PILL_PARTS) : kinds;
  const more = kinds.length - shown.length;
  return (
    <View
      accessibilityLabel={kindNames(kinds)}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      accessible
      style={styles.pin}
    >
      <View
        style={[styles.pill, { height: side, borderRadius: side / 2, boxShadow: pillShadow(kinds, selected) }]}
        testID="group-pill"
      >
        <View style={[styles.parts, { borderRadius: part / 2 }]}>
          {shown.map((kind, index) => (
            <Part
              box={part}
              first={index === 0}
              icon={icon}
              key={kind}
              kind={kind}
              star={starred && kind === 'official'}
            />
          ))}
          {more > 0 ? (
            <View style={[styles.part, styles.seam, styles.more, { width: part, height: part }]}>
              <Text style={[styles.moreText, { fontSize: moreSize(far) }]}>{`+${more}`}</Text>
            </View>
          ) : null}
        </View>
        <MarkBadges count={count} dot={dot} />
      </View>
    </View>
  );
}

// The pill, 32 high from close and 24 with the whole campus in view (`far`), as every mark (P06-169). `starred` draws
// the official part's star; `dot` the red dot.
export function MapGroupPin(props: GroupTagProps & { dot?: boolean }): ReactElement {
  return <GroupTag {...props} />;
}

const KIND = 16;
const KIND_ICON = 10;
// The thin white line between two parts.
const SEAM = 1;

const styles = StyleSheet.create({
  pin: { alignItems: 'center', alignSelf: 'flex-start' },
  pill: { borderWidth: mapMark.ring, borderColor: color.surface, backgroundColor: color.surface },
  parts: { flexDirection: 'row', overflow: 'hidden' },
  part: { alignItems: 'center', justifyContent: 'center' },
  seam: { marginLeft: SEAM },
  more: { backgroundColor: color.surface },
  moreText: { fontFamily: font.semiBold, color: color.snuBlue, includeFontPadding: false },
  kind: { alignItems: 'center', justifyContent: 'center', width: KIND, height: KIND, borderRadius: radius.full },
});
