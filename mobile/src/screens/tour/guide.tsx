/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useLayoutEffect } from 'react';
import { Image, StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { color } from '@/design-system';
import { GUIDE_NAME } from '@/features/tour/script';
import { GUIDE_CHEER_URI, GUIDE_URI } from './guide-pictures';

// The Tour's guide (P09): its default pose beside every bubble and its cheering pose at the end. Both pictures
// are inside the JavaScript as data URIs (`guide-pictures.ts`), not asset files.

export const GUIDE = { uri: GUIDE_URI };
export const GUIDE_CHEER = { uri: GUIDE_CHEER_URI };

// The pictures' width over their height.
const GUIDE_RATIO = 303 / 360;
const CHEER_RATIO = 401 / 480;

export const SPRING = Easing.bezier(0.34, 1.56, 0.64, 1);
export const EASE = Easing.bezier(0.3, 0.7, 0.2, 1);

const FACE = 54;
const BOB_MS = 1500;
const NOD_MS = 450;
const POP_MS = 600;

// the guide's face beside a bubble: the default pose in a round, bobbing gently, with a nod each time `nod` changes. Still
// where the phone asks for less motion.
export function GuideFace({ nod, reduceMotion }: { nod: number; reduceMotion: boolean }): ReactElement {
  const bob = useSharedValue(0);
  const nodding = useSharedValue(0);
  useEffect((): (() => void) | void => {
    if (reduceMotion) {
      return;
    }
    bob.value = withRepeat(withTiming(1, { duration: BOB_MS, easing: Easing.inOut(Easing.ease) }), -1, true);
    return (): void => {
      cancelAnimation(bob);
    };
  }, [bob, reduceMotion]);
  useEffect(() => {
    if (!reduceMotion) {
      nodding.value = 1;
      nodding.value = withTiming(0, { duration: NOD_MS, easing: SPRING });
    }
  }, [nod, nodding, reduceMotion]);
  const moving = useAnimatedStyle(() => ({
    transform: [
      { translateY: -3 * bob.value },
      { rotate: `${String(-9 * nodding.value)}deg` },
      { scale: 1 - 0.08 * nodding.value },
    ],
  }));
  return (
    <Animated.View style={[styles.face, moving]}>
      <Image accessibilityIgnoresInvertColors source={GUIDE} style={styles.facePicture} />
    </Animated.View>
  );
}

// How far a pop has come, from 0 to 1. It rests at 1 from the first render, which is what any later render of the
// screens may put back, and goes back to 0 to pop only once mounted, while its sheet is still below the screen.
function usePopped(delay: number, ms: number, reduceMotion: boolean): SharedValue<number> {
  const popped = useSharedValue(1);
  useLayoutEffect(() => {
    if (!reduceMotion) {
      popped.value = 0;
      popped.value = withDelay(delay, withTiming(1, { duration: ms, easing: SPRING }));
    }
  }, [delay, ms, popped, reduceMotion]);
  return popped;
}

// A pose that pops in on a sheet, after the sheet has risen a little.
export function GuidePop({
  cheer = false,
  width,
  reduceMotion,
}: {
  cheer?: boolean;
  width: number;
  reduceMotion: boolean;
}): ReactElement {
  const popped = usePopped(150, POP_MS, reduceMotion);
  const look = useAnimatedStyle(() => ({
    opacity: Math.min(1, popped.value * 2),
    transform: [{ scale: 0.6 + 0.4 * popped.value }, { rotate: `${String(-8 * (1 - popped.value))}deg` }],
  }));
  const ratio = cheer ? CHEER_RATIO : GUIDE_RATIO;
  return (
    <Animated.View style={look}>
      <Image
        accessibilityIgnoresInvertColors
        accessibilityLabel={cheer ? `환호하는 ${GUIDE_NAME}` : GUIDE_NAME}
        source={cheer ? GUIDE_CHEER : GUIDE}
        style={{ width, height: width / ratio }}
      />
    </Animated.View>
  );
}

// A chip that pops in after `delay`, as the start sheet's chapters do.
export function Popping({
  delay,
  reduceMotion,
  children,
}: {
  delay: number;
  reduceMotion: boolean;
  children: ReactElement;
}): ReactElement {
  const popped = usePopped(delay, 500, reduceMotion);
  const look = useAnimatedStyle(() => ({
    opacity: Math.min(1, popped.value * 2),
    transform: [{ scale: 0.6 + 0.4 * popped.value }],
  }));
  return <Animated.View style={look}>{children}</Animated.View>;
}

const PICTURE_WIDTH = FACE * 1.18;

const styles = StyleSheet.create({
  face: {
    width: FACE,
    height: FACE,
    borderRadius: FACE / 2,
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: color.tourPaper,
    overflow: 'hidden',
  },
  // The picture at 118% of the round, its upper part in view, as the design page crops it.
  facePicture: {
    position: 'absolute',
    width: PICTURE_WIDTH,
    height: PICTURE_WIDTH / GUIDE_RATIO,
    left: (FACE - 4 - PICTURE_WIDTH) / 2,
    top: (FACE - 4 - PICTURE_WIDTH / GUIDE_RATIO) * 0.3,
  },
});

export { FACE };
