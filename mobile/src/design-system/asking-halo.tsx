/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect } from 'react';
import { StyleSheet } from 'react-native';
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
// How far the glow reaches past the mark's edge: its blur and its spread.
const BLUR = 9;
const SPREAD = 2;
const GLOW = 0.6;
// How far the box grows out of every side at the full breath: a 32 round's growth at 1.08 times. A share of the size
// would grow a named tag's or a pill's ends three times as far as its top and bottom (P06-127).
const BREATH_OUT = 1.28;

interface AskingHaloProps {
  ink: string;
  // The mark's own box, a round or a pill: the glow lies around it and never over it.
  width: number;
  height: number;
  testID?: string;
}

// The glow that breathes around a mark asking for the User's answer (A04 ticket 22): in the mark's own colour and
// shape, still while the phone asks for less motion. It is an outer shadow of a clear box the mark's size, which is
// drawn only outside that box, so it never lies over the mark or its words. It takes no touch.
export function AskingHalo({ ink, width, height, testID }: AskingHaloProps): ReactElement {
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
    const out = interpolate(breath.value, [0, 1], [0, BREATH_OUT]);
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
    boxShadow: `0 0 ${BLUR}px ${SPREAD}px ${seeThrough(ink, GLOW)}`,
  };
  return <Animated.View style={[styles.halo, shape, look]} testID={testID} />;
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', backgroundColor: 'transparent', pointerEvents: 'none' },
});
