/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  type SharedValue,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { Avatar, color, radius, space } from '@/design-system';
import { SLIDE_MS } from '@/design-system/use-slide';
import { useReduceMotionSetting } from '@/hooks/use-reduce-motion';

// Scratch, for the owner to choose (2026-12-03): two livelier looks of the moment two Users became Friends, each under
// 1.2 s. A: the faces meet with a small overshoot, a soft ring spreads once from where they touch, the title rises in.
// B: the same meeting, and a few small dots in the key and party colours fall and fade from where they touch.
export type MomentMotion = 'a' | 'b';

const APART = 28;
const MEET_MS = 520;
const FACE = 56;
const RING_MS = 520;
const TITLE_MS = 320;
const DOT_MS = 560;
const DOT = 6;

// Where each dot goes: right of left, up then down, its colour.
const DOTS = [
  { x: -46, up: -26, down: 22, tint: color.snuBlue },
  { x: -26, up: -38, down: 30, tint: color.party },
  { x: -8, up: -44, down: 34, tint: color.friend },
  { x: 10, up: -40, down: 28, tint: color.snuBlue },
  { x: 28, up: -34, down: 32, tint: color.party },
  { x: 46, up: -24, down: 20, tint: color.friend },
] as const;

const meet = Easing.bezier(0.34, 1.56, 0.64, 1);

// The motion waits for the sheet to rise, so that the meeting is seen. The phone answers whether it asks for less
// motion only after the first render: the faces start apart, and meet once it says it does not.
function useMeeting(reduce: boolean | null): SharedValue<number> {
  const apart = useSharedValue(reduce === true ? 0 : 1);
  useEffect(() => {
    if (reduce === false) {
      apart.value = withDelay(SLIDE_MS, withTiming(0, { duration: MEET_MS, easing: meet }));
    } else if (reduce === true) {
      apart.value = 0;
    }
  }, [apart, reduce]);
  return apart;
}

function Face({
  apart,
  side,
  children,
}: {
  apart: SharedValue<number>;
  side: -1 | 1;
  children: ReactNode;
}): ReactElement {
  const shifted = useAnimatedStyle(() => ({ transform: [{ translateX: apart.value * side * APART }] }));
  return <Animated.View style={[side === 1 && styles.me, shifted]}>{children}</Animated.View>;
}

function Ring({ moving }: { moving: boolean }): ReactElement | null {
  const spread = useSharedValue(0);
  useEffect(() => {
    if (moving) {
      spread.value = withDelay(
        SLIDE_MS + MEET_MS - 200,
        withTiming(1, { duration: RING_MS, easing: Easing.out(Easing.quad) }),
      );
    }
  }, [moving, spread]);
  const look = useAnimatedStyle(() => ({
    opacity: spread.value === 0 ? 0 : 0.45 * (1 - spread.value),
    transform: [{ scale: 0.5 + spread.value * 1.3 }],
  }));
  return moving ? <Animated.View pointerEvents="none" style={[styles.ring, look]} /> : null;
}

function Dot({ x, up, down, tint, index }: (typeof DOTS)[number] & { index: number }): ReactElement {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      MEET_MS - 160 + index * 18,
      withTiming(1, { duration: DOT_MS, easing: Easing.out(Easing.quad) }),
    );
  }, [index, t]);
  const look = useAnimatedStyle(() => {
    const rise = Math.min(t.value / 0.4, 1);
    const fall = Math.max((t.value - 0.4) / 0.6, 0);
    return {
      opacity: t.value === 0 ? 0 : 1 - fall,
      transform: [{ translateX: x * t.value }, { translateY: up * rise + (down - up) * fall * fall }],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.dot, { backgroundColor: tint }, look]} />;
}

// The two faces coming together, with variant A's ring or variant B's dots; all still where the phone asks for less
// motion.
export function MomentFaces({ name, motion }: { name: string; motion: MomentMotion }): ReactElement {
  const reduce = useReduceMotionSetting();
  const moving = reduce === false;
  const apart = useMeeting(reduce);
  return (
    <View style={styles.faces}>
      {motion === 'a' ? <Ring moving={moving} /> : null}
      <Face apart={apart} side={-1}>
        <Avatar name={name} ring="friend" size="lg" />
      </Face>
      <Face apart={apart} side={1}>
        <Avatar name="나" size="lg" />
      </Face>
      {motion === 'b' && moving ? DOTS.map((dot, index) => <Dot key={index} {...dot} index={index} />) : null}
    </View>
  );
}

// The title and what follows it, rising in once the faces have met.
export function RisingIn({ children }: { children: ReactNode }): ReactElement {
  const reduce = useReduceMotionSetting();
  const shown = useSharedValue(reduce === true ? 1 : 0);
  useEffect(() => {
    if (reduce === false) {
      shown.value = withDelay(SLIDE_MS + MEET_MS - 80, withTiming(1, { duration: TITLE_MS }));
    } else if (reduce === true) {
      shown.value = 1;
    }
  }, [reduce, shown]);
  const look = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: (1 - shown.value) * 8 }] }));
  return <Animated.View style={[styles.rising, look]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  faces: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: space[2] },
  me: { marginLeft: -space[3] },
  ring: {
    position: 'absolute',
    width: FACE * 2,
    height: FACE * 2,
    borderRadius: radius.full,
    borderWidth: 3,
    borderColor: color.friend,
  },
  dot: { position: 'absolute', top: '50%', width: DOT, height: DOT, borderRadius: radius.full },
  rising: { alignItems: 'center', gap: space[2] },
});
