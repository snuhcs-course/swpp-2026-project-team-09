/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useId } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useLoop } from '@/hooks/use-loop';
import { useMotionAllowed } from '@/hooks/use-reduce-motion';

export const ASKING_HALO = 84;
const BREATH_MS = 2600;
const BREATH = { inputRange: [0, 0.5, 1], easing: Easing.inOut(Easing.ease) };
// Drawn over the native map, so over the mark too: its middle stays clear, wider than a 34 dp mark at the smallest
// breath, and the glow lies around it.
const CLEAR = 0.5;

// The glow that breathes around a mark asking for the User's answer (A04 ticket 22): in the mark's own colour, still
// while the phone asks for less motion. It takes no touch.
export function AskingHalo({ ink, testID }: { ink: string; testID?: string }): ReactElement {
  const breathing = useMotionAllowed();
  const round = useLoop(breathing, BREATH_MS, Easing.linear);
  const gradient = `halo${useId().replaceAll(/[^\w-]/gu, '')}`;
  const breath = breathing
    ? {
        opacity: round.interpolate({ ...BREATH, outputRange: [0.55, 1, 0.55] }),
        transform: [{ scale: round.interpolate({ ...BREATH, outputRange: [0.82, 1.06, 0.82] }) }],
      }
    : styles.still;
  return (
    <Animated.View style={[styles.halo, breath]} testID={testID}>
      <Svg height={ASKING_HALO} width={ASKING_HALO}>
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={gradient} r="50%">
            <Stop offset={0} stopColor={ink} stopOpacity={0} />
            <Stop offset={CLEAR} stopColor={ink} stopOpacity={0} />
            <Stop offset={CLEAR + 0.08} stopColor={ink} stopOpacity={0.42} />
            <Stop offset={1} stopColor={ink} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={ASKING_HALO / 2} cy={ASKING_HALO / 2} fill={`url(#${gradient})`} r={ASKING_HALO / 2} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', width: ASKING_HALO, height: ASKING_HALO, pointerEvents: 'none' },
  still: { opacity: 0.8 },
});
