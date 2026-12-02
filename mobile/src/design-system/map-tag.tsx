/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { Glass } from './glass';
import { Icon, type IconName } from './icon';
import { type MapPlaceKind, placeKindLook } from './map-kinds';
import { drawnSize, MapMark, markHalo, markSide, type MarkState } from './map-mark';
import { MarkBadges } from './map-mark-badges';
import { seeThrough } from './see-through';
import { color, font, glass, mapMark, radius } from './tokens';

// 내 일정's light tag: its box, the map mark's size far and near as every mark's (P06-169), the round of its icon
// inside, and the icon, the mark's glyph. `rim` and `tint` are the shares of the kind's colour in its border and in the
// icon's round.
export const TAG = {
  far: { box: mapMark.size.small, round: mapMark.size.small - 6, icon: mapMark.glyph.small },
  near: { box: mapMark.size.normal, round: mapMark.size.normal - 8, icon: mapMark.glyph.normal },
  rim: 0.28,
  tint: 0.14,
} as const;

// The kinds drawn as the map mark rather than a light tag, so that they stand out from the map's own icons. A 퀘스트
// held alone is drawn as a 파티 is, told apart by its flag alone.
function isBoldKind(kind: MapPlaceKind): boolean {
  return kind === 'party' || kind === 'quest' || kind === 'official';
}

export interface MapTagProps {
  kind: MapPlaceKind;
  // Short, 8 characters at most: the name beside the icon, from the map's "names" level.
  label?: string;
  count?: number;
  selected?: boolean;
  // Another icon than the kind's own, filled where `filled` is set: a Favorite Event's star.
  icon?: IconName;
  filled?: boolean;
  // From far away, while the whole campus is in view: the small mark.
  far?: boolean;
  // The red dot: something new, or an invitation waiting for the User's answer.
  dot?: boolean;
  // An activated 파티: chosen without the chosen halo, as its green breathing halo lies around it (P06-209).
  live?: boolean;
}

function spokenOf(label: string | undefined, name: string, count: number): string {
  return count > 0 ? `${label ?? name} ${count}` : (label ?? name);
}

function chosenShadow(fill: string, selected: boolean, live: boolean): string {
  if (!selected) {
    return mapMark.shadow;
  }
  return live ? mapMark.chosenShadow : `${markHalo(fill)}, ${mapMark.chosenShadow}`;
}

// A named mark (P06-129): the mark's capsule, its icon at the near end and its short name beside it, at the mark's
// height, with the mark's ring, halo and badges.
function NamedTag({
  kind,
  label,
  count = 0,
  selected = false,
  icon,
  filled = false,
  dot = false,
  live = false,
}: MapTagProps): ReactElement {
  const { fill, icon: kindIcon, name } = placeKindLook(kind);
  const outline = kind === 'official';
  const ink = outline ? fill : color.onPrimary;
  const state: MarkState = selected ? 'chosen' : 'resting';
  const side = markSide('normal', state);
  const step = drawnSize('normal', state);
  return (
    <View
      accessibilityLabel={spokenOf(label, name, count)}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      accessible
      style={styles.pin}
    >
      <View
        style={[
          styles.named,
          {
            height: side,
            paddingLeft: (side - 2 * mapMark.ring - mapMark.glyph[step]) / 2,
            backgroundColor: outline ? color.surface : fill,
            borderColor: outline ? fill : color.surface,
            boxShadow: chosenShadow(fill, selected, live),
          },
        ]}
      >
        <Icon color={ink} filled={filled} name={icon ?? kindIcon} size={mapMark.glyph[step]} />
        <Text numberOfLines={1} style={[styles.name, { color: ink }]}>
          {label}
        </Text>
        <MarkBadges count={count} dot={dot} />
      </View>
    </View>
  );
}

// A 파티, a 퀘스트 or a 행사 on the map (P06-61, P06-71, P06-129): the map mark, 32 from close and 24 from far away, a
// 파티 and a 퀘스트 filled with a white icon, a 행사 white in a ring of its colour. From the "names" level it grows into
// a capsule with its name. A chosen one is 32 with the halo. It sits on its centre.
function BoldTag(props: MapTagProps): ReactElement {
  const { kind, label, count = 0, selected = false, icon, filled = false, far = false, dot = false, live } = props;
  if (label !== undefined && !far) {
    return <NamedTag {...props} />;
  }
  const { fill, icon: kindIcon, name } = placeKindLook(kind);
  return (
    <MapMark
      filled={filled}
      glyph={icon ?? kindIcon}
      haloless={live}
      ink={fill}
      label={spokenOf(label, name, count)}
      outline={kind === 'official'}
      signals={{ count, dot }}
      size={far ? 'small' : 'normal'}
      state={selected ? 'chosen' : 'resting'}
    />
  );
}

// A 파티, a 퀘스트 and a 행사 are the map mark (`BoldTag`); 내 일정, the light tag below.
export function MapTag(props: MapTagProps): ReactElement {
  return isBoldKind(props.kind) ? <BoldTag {...props} /> : <LightTag {...props} />;
}

// 내 일정 on the map, as the changelog of 11.24 (§ 4-4) and the `Main` board draw it: a light tag on glass with
// the kind's line icon in the kind's colour, on that colour at 14%. 24 from far away and 32 closer, as every mark, and
// with its name beside the icon from the "names" level. A chosen one keeps its icon and round, with a border and the
// chosen halo in its kind's colour (P06-207). It sits on its middle.
function LightTag({
  kind,
  label,
  count = 0,
  selected = false,
  icon,
  filled = false,
  far = false,
  dot = false,
}: MapTagProps): ReactElement {
  const { fill, icon: kindIcon, name } = placeKindLook(kind);
  const named = label !== undefined && !far;
  const size = far ? TAG.far : TAG.near;
  return (
    <View
      accessibilityLabel={spokenOf(label, name, count)}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      accessible
      style={styles.pin}
    >
      <View
        style={[
          styles.frame,
          { height: size.box, borderColor: seeThrough(fill, TAG.rim) },
          named ? styles.namedFrame : { width: size.box },
          selected && [styles.selectedFrame, { borderColor: fill, boxShadow: `${markHalo(fill)}, ${TAG_SHADOW}` }],
        ]}
      >
        <Glass level="inner" style={[styles.fill, named && styles.namedTag]}>
          <View
            style={[
              styles.round,
              { width: size.round, height: size.round, backgroundColor: seeThrough(fill, TAG.tint) },
            ]}
            testID="light-tag-round"
          >
            <Icon color={fill} filled={filled} name={icon ?? kindIcon} size={size.icon} />
          </View>
          {named ? (
            <Text numberOfLines={1} style={[styles.name, { color: color.ink }]}>
              {label}
            </Text>
          ) : null}
        </Glass>
        <MarkBadges count={count} dot={dot} />
      </View>
    </View>
  );
}

const NAME_WIDTH = 120;
const TAG_SHADOW = '0 2px 8px rgba(14, 19, 48, 0.12)';

const styles = StyleSheet.create({
  pin: { alignItems: 'center', alignSelf: 'flex-start' },
  named: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingRight: 10,
    borderRadius: radius.full,
    borderWidth: mapMark.ring,
  },
  frame: { borderRadius: radius.full, borderWidth: 1, boxShadow: TAG_SHADOW },
  selectedFrame: { borderWidth: 1.5 },
  fill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  round: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  name: { maxWidth: NAME_WIDTH, fontFamily: font.semiBold, fontSize: 11.5, lineHeight: 14, letterSpacing: -0.12 },
  namedTag: { gap: 5, paddingRight: 9, paddingLeft: 3 },
  // Under a named tag's glass, white at 50%, so that the map's own words under the tag do not read through its name.
  namedFrame: { backgroundColor: glass.mapChip.ground },
});
