/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useId } from 'react';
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
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useMotionAllowed } from '@/hooks/use-reduce-motion';

export const ASKING_HALO = 84;
// One breath in and out, each half eased.
const BREATH_MS = 2600;
// Drawn over the native map, so over the mark too: its middle stays clear, wider than a 34 dp mark at the smallest
// breath, and the glow lies around it.
const CLEAR = 0.46;
const STILL = 0.6;

// The glow that breathes around a mark asking for the User's answer (A04 ticket 22): in the mark's own colour, still
// while the phone asks for less motion. It takes no touch.
export function AskingHalo({ ink, testID }: { ink: string; testID?: string }): ReactElement {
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
  const look = useAnimatedStyle(() => ({
    opacity: interpolate(breath.value, [0, 1], [0.55, 1]),
    transform: [{ scale: interpolate(breath.value, [0, 1], [0.82, 1.06]) }],
  }));
  const gradient = `halo${useId().replaceAll(/[^\w-]/gu, '')}`;
  return (
    <Animated.View style={[styles.halo, look]} testID={testID}>
      <Svg height={ASKING_HALO} width={ASKING_HALO}>
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={gradient} r="50%">
            <Stop offset={0} stopColor={ink} stopOpacity={0} />
            <Stop offset={CLEAR} stopColor={ink} stopOpacity={0} />
            <Stop offset={CLEAR + 0.04} stopColor={ink} stopOpacity={0.38} />
            <Stop offset={0.76} stopColor={ink} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={ASKING_HALO / 2} cy={ASKING_HALO / 2} fill={`url(#${gradient})`} r={ASKING_HALO / 2} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', width: ASKING_HALO, height: ASKING_HALO, pointerEvents: 'none' },
});
