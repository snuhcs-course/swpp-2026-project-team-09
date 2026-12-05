/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { color, radius } from '@/design-system';
import type { Rect } from '@/features/tour/anchors';
import { useTween } from './tween';

// The lit hole of the Tour (P09): the screen dimmed but for the hole, which opens from a point on the first step's
// thing and slides from one step's place to the next, changing its size on the way, never vanishing between them.
// While a step's thing is not on screen it closes to a point where it was. A gold ring pulses out of it twice, and for
// a step that waits for a press it goes on pulsing and a finger shows the press after a second. The dimmed layer takes
// every press; only the lit thing of a step that waits for a press takes one. The hole's place is held in the layer's
// own state (`useTween`), so that no render of the screens under it can put it back.

const MOVE_MS = 340;
const RING_MS = 1600;
const RING_DELAY = 350;
const TAP_MS = 1500;
const TAP_DELAY = 1000;
const HOLE_RADIUS = radius.md;
// A hole no higher than this is a pill's, as round at its ends as the pills and the input it lights.
const ROUND_BELOW = 72;

function cornerOf(width: number, height: number): number {
  const corner = height <= ROUND_BELOW ? height / 2 : HOLE_RADIUS;
  return Math.max(0, Math.min(corner, width / 2, height / 2));
}

// A length in the path, to a tenth of a point.
function n(value: number): string {
  return String(Math.round(value * 10) / 10);
}

// The dimmed screen with the hole cut out of it: the screen's outline and the hole's rounded one, filled even-odd.
function dimPath(screenWidth: number, screenHeight: number, [x, y, width, height]: readonly number[]): string {
  const left = x ?? 0;
  const top = y ?? 0;
  const right = left + (width ?? 0);
  const bottom = top + (height ?? 0);
  const r = cornerOf(width ?? 0, height ?? 0);
  return (
    `M0 0H${n(screenWidth)}V${n(screenHeight)}H0Z` +
    `M${n(left + r)} ${n(top)}H${n(right - r)}` +
    `A${n(r)} ${n(r)} 0 0 1 ${n(right)} ${n(top + r)}V${n(bottom - r)}` +
    `A${n(r)} ${n(r)} 0 0 1 ${n(right - r)} ${n(bottom)}H${n(left + r)}` +
    `A${n(r)} ${n(r)} 0 0 1 ${n(left)} ${n(bottom - r)}V${n(top + r)}` +
    `A${n(r)} ${n(r)} 0 0 1 ${n(left + r)} ${n(top)}Z`
  );
}

function pointOf(rect: Rect): number[] {
  return [rect.x + rect.width / 2, rect.y + rect.height / 2, 0, 0];
}

interface SpotlightProps {
  // The hole, in the layer's own coordinates; null while the step's thing is not on screen, which dims all of it.
  hole: Rect | null;
  // The layer's size.
  size: { width: number; height: number };
  // Changes with each step, to start its ring again.
  step: number;
  press: (() => void) | null;
  reduceMotion: boolean;
  // The hole takes no press of its own: presses inside it reach the screen under it, as on a tab's own tour.
  through?: boolean;
}

// What takes the presses around a hole that lets them through: four bands of the screen, the hole left open.
function Around({ hole, screen }: { hole: Rect; screen: { width: number; height: number } }): ReactElement {
  const below = hole.y + hole.height;
  const right = hole.x + hole.width;
  const bands = [
    { left: 0, top: 0, width: screen.width, height: Math.max(0, hole.y) },
    { left: 0, top: below, width: screen.width, height: Math.max(0, screen.height - below) },
    { left: 0, top: hole.y, width: Math.max(0, hole.x), height: hole.height },
    { left: right, top: hole.y, width: Math.max(0, screen.width - right), height: hole.height },
  ];
  return (
    <>
      {bands.map((band, at) => (
        <View key={at} onStartShouldSetResponder={() => true} style={[styles.press, band]} />
      ))}
    </>
  );
}

export function Spotlight(props: SpotlightProps): ReactElement {
  const { hole, size, press, through = false } = props;
  const window = useWindowDimensions();
  const screen = size.width > 0 ? size : window;
  // The first hole, which the cut opens from; until it comes all of the screen is dimmed.
  const [first, setFirst] = useState<Rect | null>(hole);
  if (hole !== null && first === null) {
    setFirst(hole);
  }
  const open = through && hole !== null;
  return (
    <View
      onStartShouldSetResponder={open ? undefined : () => true}
      pointerEvents={open ? 'box-none' : 'auto'}
      style={StyleSheet.absoluteFill}
      testID="tour-dim"
    >
      {first === null ? <View style={styles.allDim} /> : <Cut {...props} from={pointOf(first)} screen={screen} />}
      {open ? <Around hole={hole} screen={screen} /> : null}
      {hole === null || press === null ? null : (
        <Pressable
          accessibilityLabel="밝은 곳 누르기"
          accessibilityRole="button"
          onPress={press}
          style={[styles.press, { left: hole.x, top: hole.y, width: hole.width, height: hole.height }]}
          testID="tour-press"
        />
      )}
    </View>
  );
}

function Cut({
  hole,
  screen,
  from,
  step,
  press,
  reduceMotion,
}: SpotlightProps & { screen: { width: number; height: number }; from: number[] }): ReactElement {
  // The last hole, which the cut closes to a point in while the step's thing is not on screen.
  const [last, setLast] = useState<Rect | null>(hole);
  if (hole !== null && hole !== last) {
    setLast(hole);
  }
  let target = [hole?.x ?? 0, hole?.y ?? 0, hole?.width ?? 0, hole?.height ?? 0];
  if (hole === null) {
    target = last === null ? from : pointOf(last);
  }
  const now = useTween(target, { ms: MOVE_MS, reduceMotion, from });
  const [x = 0, y = 0, width = 0, height = 0] = now;
  return (
    <>
      <Svg height={screen.height} pointerEvents="none" style={StyleSheet.absoluteFill} width={screen.width}>
        <Path d={dimPath(screen.width, screen.height, now)} fill={color.scrimStrong} fillRule="evenodd" />
      </Svg>
      {hole === null ? null : (
        <View pointerEvents="none" style={[styles.holeBox, { left: x, top: y, width, height }]} testID="tour-hole">
          <Ring
            corner={cornerOf(width, height)}
            key={`ring-${String(step)}`}
            pulsing={press !== null}
            reduceMotion={reduceMotion}
          />
          {press === null ? null : <Finger key={`finger-${String(step)}`} reduceMotion={reduceMotion} />}
        </View>
      )}
    </>
  );
}

// The gold ring around the hole, out of it twice from the step's start, or on and on for a press.
function Ring({
  corner,
  pulsing,
  reduceMotion,
}: {
  corner: number;
  pulsing: boolean;
  reduceMotion: boolean;
}): ReactElement | null {
  const ring = useSharedValue(0);
  useEffect((): (() => void) | void => {
    if (reduceMotion) {
      return;
    }
    ring.value = withDelay(
      RING_DELAY,
      withRepeat(withTiming(1, { duration: RING_MS, easing: Easing.out(Easing.ease) }), pulsing ? -1 : 2, false),
    );
    return (): void => {
      cancelAnimation(ring);
    };
  }, [ring, pulsing, reduceMotion]);
  const look = useAnimatedStyle(() => ({
    opacity: ring.value === 0 || ring.value === 1 ? 0 : 0.95 * (1 - ring.value),
    transform: [{ scale: 1 + 0.12 * ring.value }],
  }));
  if (reduceMotion) {
    return <View pointerEvents="none" style={[styles.ring, { borderRadius: corner + 2 }, styles.ringStill]} />;
  }
  return <Animated.View pointerEvents="none" style={[styles.ring, { borderRadius: corner + 2 }, look]} />;
}

// A finger that presses the lit thing, from a second after the step starts.
function Finger({ reduceMotion }: { reduceMotion: boolean }): ReactElement | null {
  const tap = useSharedValue(0);
  useEffect((): (() => void) | void => {
    if (reduceMotion) {
      return;
    }
    tap.value = withDelay(TAP_DELAY, withRepeat(withSequence(withTiming(1, { duration: TAP_MS })), -1, false));
    return (): void => {
      cancelAnimation(tap);
    };
  }, [tap, reduceMotion]);
  // In, pressed, out: 0-30% in, 45% pressed, 60% up again, gone by 85%.
  const look = useAnimatedStyle(() => {
    const t = tap.value;
    let opacity = 0;
    let scale = 1.15;
    let shift = 1;
    if (t > 0 && t <= 0.3) {
      opacity = t / 0.3;
      shift = 1 - t / 0.3;
      scale = 1.15 - 0.15 * (t / 0.3);
    } else if (t > 0.3 && t <= 0.6) {
      opacity = 1;
      shift = 0;
      scale = t <= 0.45 ? 1 - 0.2 * ((t - 0.3) / 0.15) : 0.8 + 0.2 * ((t - 0.45) / 0.15);
    } else if (t > 0.6 && t < 0.85) {
      opacity = 1 - (t - 0.6) / 0.25;
      shift = 0;
      scale = 1;
    }
    return { opacity, transform: [{ translateX: 6 * shift }, { translateY: 8 * shift }, { scale }] };
  });
  if (reduceMotion) {
    return null;
  }
  return <Animated.View pointerEvents="none" style={[styles.finger, look]} />;
}

const FINGER = 22;

const styles = StyleSheet.create({
  allDim: { ...StyleSheet.absoluteFill, backgroundColor: color.scrimStrong },
  holeBox: { position: 'absolute' },
  ring: {
    position: 'absolute',
    left: -3,
    top: -3,
    right: -3,
    bottom: -3,
    borderWidth: 2,
    borderColor: color.tourGold,
  },
  ringStill: { opacity: 0.95 },
  press: { position: 'absolute' },
  finger: {
    position: 'absolute',
    right: 8,
    bottom: -14,
    width: FINGER,
    height: FINGER,
    borderRadius: FINGER / 2,
    borderWidth: 2,
    borderColor: color.snuBlue,
    backgroundColor: color.surface,
  },
});
