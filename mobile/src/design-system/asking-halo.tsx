/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useMotionAllowed } from '@/hooks/use-reduce-motion';
import { seeThrough } from './see-through';

// One breath in and out, each half eased.
const BREATH_MS = 2600;
const STILL = 0.6;
// How far the box grows out of every side at the full breath: a 32 round's growth at 1.08 times. A share of the size
// would grow a named tag's or a pill's ends three times as far as its top and bottom (P06-127).
// The glow's blur and spread say how far it reaches past the mark's edge. A live 파티's (P06-209) is stronger, to be
// seen at a glance on the light map: a solid ring right around the mark that stays, and a wider, brighter glow
// outside the ring.
const LOOKS = {
  asking: { blur: 9, spread: 2, glow: 0.6, out: 1.28, ring: 0 },
  live: { blur: 14, spread: 4, glow: 0.9, out: 2.5, ring: 2 },
} as const;

interface AskingHaloProps {
  ink: string;
  // The mark's own box, a round or a pill: the glow lies around it and never over it.
  width: number;
  height: number;
  live?: boolean;
  testID?: string;
}

// The glow that breathes around a mark asking for the User's answer (A04 ticket 22): in the mark's own colour and
// shape, still while the phone asks for less motion. It is an outer shadow of a clear box the mark's size, which is
// drawn only outside that box, so it never lies over the mark or its words. It takes no touch.
export function AskingHalo({ ink, width, height, live = false, testID }: AskingHaloProps): ReactElement {
  const { blur, spread, glow, out: breathOut, ring } = LOOKS[live ? 'live' : 'asking'];
  const breathing = useMotionAllowed();
  const breath = useSharedValue(breathing ? 0 : STILL);
  useEffect(() => {
    if (breathing) {
      breath.value = 0;
      breath.value = withRepeat(
        withTiming(1, { duration: BREATH_MS / 2, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    }
    return (): void => {
      cancelAnimation(breath);
      breath.value = STILL;
    };
  }, [breathing, breath]);
  const look = useAnimatedStyle(() => {
    const out = ring + interpolate(breath.value, [0, 1], [0, breathOut]);
    return {
      opacity: interpolate(breath.value, [0, 1], [0.55, 1]),
      left: -out,
      top: -out,
      width: width + out * 2,
      height: height + out * 2,
      borderRadius: height / 2 + out,
    };
  });
  const shape = {
    width,
    height,
    borderRadius: height / 2,
    boxShadow: `0 0 ${blur}px ${spread}px ${seeThrough(ink, glow)}`,
  };
  return (
    <>
      <Animated.View style={[styles.halo, shape, look]} testID={testID} />
      {ring > 0 ? <Ring height={height} ink={ink} ring={ring} testID={testID} width={width} /> : null}
    </>
  );
}

interface RingProps {
  ink: string;
  width: number;
  height: number;
  ring: number;
  testID?: string;
}

// The solid ring right around a live 파티's mark, still while the glow breathes.
function Ring({ ink, width, height, ring, testID }: RingProps): ReactElement {
  const rim = {
    left: -ring,
    top: -ring,
    width: width + ring * 2,
    height: height + ring * 2,
    borderRadius: height / 2 + ring,
    borderWidth: ring,
    borderColor: ink,
  };
  return <View style={[styles.halo, rim]} testID={testID === undefined ? undefined : `${testID}-ring`} />;
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', backgroundColor: 'transparent', pointerEvents: 'none' },
});
