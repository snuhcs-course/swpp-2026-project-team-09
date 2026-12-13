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
import { Avatar, color, radius, SHEET_HEAD_INSET, space } from '@/design-system';
import { SLIDE_MS } from '@/design-system/use-slide';
import { useReduceMotionSetting } from '@/hooks/use-reduce-motion';

const APART = 28;
const MEET_MS = 520;
const FACE = 56;
const FACES_HIGH = FACE + space[2] * 2;
const RING_MS = 520;
const RING_FROM = 0.5;
const RING_GROWS = 1.3;
const TITLE_MS = 320;
// How far below the faces the ring may still be drawn: past its widest reach, so that no straight edge cuts it.
const RING_BELOW = FACE * (RING_FROM + RING_GROWS) - FACES_HIGH / 2;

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
  const shifted = useAnimatedStyle(() => ({
    // Together at 0, never -0, which a test reads as another place.
    transform: [{ translateX: apart.value === 0 ? 0 : apart.value * side * APART }],
  }));
  return (
    <Animated.View style={[side === 1 && styles.me, shifted]} testID="moment-face">
      {children}
    </Animated.View>
  );
}

// A soft ring that spreads once from where the faces touch, in a box as wide as the sheet whose top is the sheet's own
// rounded top: it never reaches the map above the sheet (P06 ticket 205).
function Ring(): ReactElement {
  const spread = useSharedValue(0);
  useEffect(() => {
    spread.value = withDelay(
      SLIDE_MS + MEET_MS - 200,
      withTiming(1, { duration: RING_MS, easing: Easing.out(Easing.quad) }),
    );
  }, [spread]);
  const look = useAnimatedStyle(() => ({
    opacity: spread.value === 0 ? 0 : 0.45 * (1 - spread.value),
    transform: [{ scale: RING_FROM + spread.value * RING_GROWS }],
  }));
  return (
    <View style={styles.clip} testID="moment-ring-clip">
      <Animated.View style={[styles.ring, look]} testID="moment-ring" />
    </View>
  );
}

// The two faces coming together, both in the Friend's ring as the pair they now are, and the ring spreading from them;
// all still where the phone asks for less motion.
export function MomentFaces({ name }: { name: string }): ReactElement {
  const reduce = useReduceMotionSetting();
  const apart = useMeeting(reduce);
  return (
    <View style={styles.faces}>
      {reduce === false ? <Ring /> : null}
      <Face apart={apart} side={-1}>
        <Avatar name={name} ring="friend" size="lg" />
      </Face>
      <Face apart={apart} side={1}>
        <Avatar name="나" ring="friend" size="lg" />
      </Face>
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
  return (
    <Animated.View style={[styles.rising, look]} testID="moment-words">
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  faces: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: FACES_HIGH,
  },
  // The rings touch, and neither face's letters are covered.
  me: { marginLeft: -space[1] },
  clip: {
    position: 'absolute',
    top: -SHEET_HEAD_INSET.top,
    right: -SHEET_HEAD_INSET.side,
    bottom: -RING_BELOW,
    left: -SHEET_HEAD_INSET.side,
    alignItems: 'center',
    overflow: 'hidden',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    pointerEvents: 'none',
  },
  ring: {
    position: 'absolute',
    top: SHEET_HEAD_INSET.top + FACES_HIGH / 2 - FACE,
    width: FACE * 2,
    height: FACE * 2,
    borderRadius: radius.full,
    borderWidth: 3,
    borderColor: color.friend,
  },
  rising: { alignItems: 'center', gap: space[2] },
});
