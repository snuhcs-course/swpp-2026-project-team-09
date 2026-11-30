/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useId, useMemo, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import type { TimeBand } from '@/api/assistant-types';
import { color, overlapHatch, radius } from '@/design-system';
import type { Clash } from '@/features/assistant/band-move';
import { foldedRangeOf, shareOf, type Stretch } from '@/features/assistant/time-band';
import { percent, placeOf } from './band-body';

// Folded, the band's track runs over the free time around the Plan (`foldedRangeOf`, P04 ticket 14, board 1), and its
// handles, its lanes, and a drag read that range; unfolded, the band's whole range.
export function useShownBand(band: TimeBand, folded: boolean): TimeBand {
  return useMemo(() => (folded ? { ...band, range: foldedRangeOf(band) } : band), [band, folded]);
}

// Now on the track, when it lies within the range shown.
// `shareOf` holds a time inside the range, so now is tested against the range itself: a now before tomorrow's axis was
// drawn at its left end (the user's check, 2026-11-30, picture 227).
export function NowMark({ band }: { band: TimeBand }): ReactElement | null {
  const now = Date.parse(band.now);
  if (now < Date.parse(band.range.startAt) || now > Date.parse(band.range.endAt)) {
    return null;
  }
  return <View style={[styles.now, { left: percent(shareOf(band.now, band.range)) }]} testID="time-band-now" />;
}

// The busy stretches drawn red over a lane.
export function Red({ stretches, range }: { stretches: readonly Stretch[]; range: Stretch }): ReactElement {
  return (
    <>
      {stretches.map((stretch) => (
        <View
          key={`clash-${stretch.startAt}`}
          style={[styles.clash, placeOf(stretch, range)]}
          testID="time-band-clash"
        />
      ))}
    </>
  );
}

// The part of the span over the User's own item (the user's 가안, 2026-11-30): at the band's full height, diagonal
// stripes in `overlapHatch` with clear gaps, through which the item's grey bar is seen running on under it, so that what
// it runs into and how far reads with no words. At least HATCH_LEAST wide, so that ten minutes still shows a stripe.
export function Hatch({ clashes, range }: { clashes: readonly Clash[]; range: Stretch }): ReactElement {
  return (
    <>
      {clashes.map((clash) => (
        <HatchPart clash={clash} key={`hatch-${clash.startAt}`} range={range} />
      ))}
    </>
  );
}

// The stripes are drawn at the size the part is laid out at, and drawn again when it changes: a pattern sized "100%"
// kept the size it was first drawn at, a sliver while an end was dragged, and left the rest of the part bare (the
// user's check, 2026-11-30, picture 245).
function HatchPart({ clash, range }: { clash: Clash; range: Stretch }): ReactElement {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const id = `hatch${useId().replaceAll(/[^A-Za-z0-9]/gu, '')}`;
  return (
    <View
      onLayout={({ nativeEvent: { layout } }) => {
        setSize({ width: layout.width, height: layout.height });
      }}
      style={[styles.hatch, placeOf(clash, range)]}
      testID="time-band-hatch"
    >
      <View style={[styles.through, throughEnds(clash)]} testID="time-band-hatch-through" />
      {size.width === 0 ? null : (
        <Svg
          height={size.height}
          key={`${String(size.width)}x${String(size.height)}`}
          style={StyleSheet.absoluteFill}
          testID="time-band-hatch-stripes"
          width={size.width}
        >
          <Defs>
            <Pattern
              height={STRIPE_EVERY}
              id={id}
              patternTransform="rotate(45)"
              patternUnits="userSpaceOnUse"
              width={STRIPE_EVERY}
            >
              <Rect fill={overlapHatch} height={STRIPE_EVERY} width={STRIPE_WIDTH} />
            </Pattern>
          </Defs>
          <Rect fill={`url(#${id})`} height={size.height} width={size.width} />
        </Svg>
      )}
    </View>
  );
}

// The grey bar under the stripes takes the item's round end where the item itself ends inside the part, and runs on
// square where the item goes on past the span, so that it reads as the same bar as the item's outside the band.
function throughEnds({ startAt, endAt, busy }: Clash): ViewStyle {
  const left = startAt === busy.startAt ? radius.full : 0;
  const right = endAt === busy.endAt ? radius.full : 0;
  return {
    borderTopLeftRadius: left,
    borderBottomLeftRadius: left,
    borderTopRightRadius: right,
    borderBottomRightRadius: right,
  };
}

const CLASH_LEAST = 6;
const HATCH_LEAST = 8;
const STRIPE_EVERY = 6;
const STRIPE_WIDTH = 2.5;
// The lane's busy bar, as `TimeBand` draws it.
export const BAR_HEIGHT = 8;

const styles = StyleSheet.create({
  // At least CLASH_LEAST wide, so that ten minutes on a two-hour range still shows, with a white edge where it begins and
  // ends against the band's fill and the grey busy stretch (P01 ticket 50).
  clash: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    minWidth: CLASH_LEAST,
    borderWidth: 1,
    borderColor: color.surface,
    borderRadius: radius.full,
    backgroundColor: color.warning,
  },
  hatch: { position: 'absolute', top: 0, bottom: 0, minWidth: HATCH_LEAST, overflow: 'hidden' },
  // The item's bar under the stripes, in the busy grey, so that it reads as the same item running on.
  through: {
    position: 'absolute',
    top: '50%',
    right: 0,
    left: 0,
    height: BAR_HEIGHT,
    marginTop: -BAR_HEIGHT / 2,
    backgroundColor: color.borderStrong,
  },
  now: { position: 'absolute', top: 0, bottom: 0, width: 2, marginLeft: -1, backgroundColor: color.me },
});
