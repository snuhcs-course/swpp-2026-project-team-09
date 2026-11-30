/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createContext, type ReactElement, type ReactNode, useContext, useEffect, useState } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  type AnimatedStyle,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { CARD_DROP, PAST_CHATS, pastChatsBottom, type Room } from './layout';

// How long the AI's input and its lines take to slide out of sight, or back into their place.
export const LOWER_MS = 220;

export interface Away {
  // The bar's middle has lowered the AI.
  lowered: boolean;
  // The lines have slid out of sight: only now are they taken away, as they were at once before.
  gone: boolean;
  style: AnimatedStyle<ViewStyle>;
  // The slide itself, from 0 in place to 1 out of sight, which what follows the input reads (`LoweredSlide`).
  down: SharedValue<number>;
}

// The AI's input and the lines over it sliding down out of sight, fading as they go, while the bar's middle lowers the
// AI, and back up when it raises it (A04 ticket 13, asked by the user on 2026-11-29). They go down by `drop`, the
// height of the highest of them over the screen's bottom, behind the bottom bar. With the phone's "reduce motion" on,
// they go and come back at once.
export function useAway(lowered: boolean, drop: number): Away {
  const reduce = useReduceMotion();
  // Whether the lines have finished sliding to where `lowered` asks.
  const [asked, setAsked] = useState(lowered);
  const [settled, setSettled] = useState(true);
  if (asked !== lowered) {
    setAsked(lowered);
    setSettled(false);
  }
  const down = useSharedValue(lowered ? 1 : 0);
  useEffect(() => {
    const target = lowered ? 1 : 0;
    down.value = reduce ? target : withTiming(target, { duration: LOWER_MS, easing: Easing.out(Easing.cubic) });
    const timer = setTimeout(
      () => {
        setSettled(true);
      },
      reduce ? 0 : LOWER_MS,
    );
    return (): void => {
      clearTimeout(timer);
    };
  }, [lowered, reduce, down]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - down.value,
    transform: [{ translateY: drop * down.value }],
  }));
  return { lowered, gone: lowered && (reduce || settled), style, down };
}

// The input and the lines over it while the room has the AI lowered (`useFramedRoom`, which the map's credit reads
// too): they slide down by the top of the highest of them over the screen's bottom.
export function useLoweredAway(room: Room): Away {
  return useAway(room.lowered === true, pastChatsBottom(room) + PAST_CHATS.height);
}

// A layer over the whole map that moves what it holds with the AI as it is lowered and raised.
export function AwayLayer({ away, children }: { away: Away; children: ReactNode }): ReactElement {
  return (
    <Animated.View style={[styles.layer, away.style]} testID="lowered-away">
      {children}
    </Animated.View>
  );
}

// The lowered AI's slide, for what comes down with its input rather than going out of sight: an open card on the map
// (P06 ticket 81). Null where no input slides.
export const LoweredSlide = createContext<SharedValue<number> | null>(null);

// What follows the input's slide down by `drop`, on the same value, so that the two move as one.
export function useFollowsLowered(drop: number): AnimatedStyle<ViewStyle> {
  const slide = useContext(LoweredSlide);
  return useAnimatedStyle(() => ({ transform: [{ translateY: slide === null ? 0 : drop * slide.value }] }));
}

// What stands over the AI input at the map's bottom, such as the zoom stack and the layers button: it comes down with
// the input's slide by the room the input takes over the navigation, as an open card does, and goes back up with it.
// What it holds keeps its own place; only the whole moves.
export function FollowsLowered({ children, testID }: { children: ReactNode; testID?: string }): ReactElement {
  const follows = useFollowsLowered(CARD_DROP);
  return (
    <Animated.View style={[styles.layer, follows]} testID={testID}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
});
