/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import type { TimeBand } from '@/api/assistant-types';
import { color, overlapHatch, radius } from '@/design-system';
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
export function Hatch({ stretches, range }: { stretches: readonly Stretch[]; range: Stretch }): ReactElement {
  return (
    <>
      {stretches.map((stretch) => (
        <View key={`hatch-${stretch.startAt}`} style={[styles.hatch, placeOf(stretch, range)]} testID="time-band-hatch">
          <View style={styles.through} testID="time-band-hatch-through" />
          <Svg height="100%" style={StyleSheet.absoluteFill} testID="time-band-hatch-stripes" width="100%">
            <Defs>
              <Pattern
                height={STRIPE_EVERY}
                id="hatch"
                patternTransform="rotate(45)"
                patternUnits="userSpaceOnUse"
                width={STRIPE_EVERY}
              >
                <Rect fill={overlapHatch} height={STRIPE_EVERY} width={STRIPE_WIDTH} />
              </Pattern>
            </Defs>
            <Rect fill="url(#hatch)" height="100%" width="100%" />
          </Svg>
        </View>
      ))}
    </>
  );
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
