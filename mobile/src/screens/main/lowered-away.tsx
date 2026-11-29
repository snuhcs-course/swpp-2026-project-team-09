/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { type ReactElement, type ReactNode, useEffect, useState } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  type AnimatedStyle,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useAiRaised } from '../shell/ai-raised';
import { PAST_CHATS, pastChatsBottom, type Room } from './layout';
import type { TutorialFlow } from './tutorial/use-tutorial-flow';

// How long the AI's input and its lines take to slide out of sight, or back into their place.
export const LOWER_MS = 220;

export interface Away {
  // The bar's middle has lowered the AI.
  lowered: boolean;
  // The lines have slid out of sight: only now are they taken away, as they were at once before.
  gone: boolean;
  style: AnimatedStyle<ViewStyle>;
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
  return { lowered, gone: lowered && (reduce || settled), style };
}

// Whether the bar's middle lowered the AI (A04 ticket 09): the input, mounted so that a draft is kept, and the lines
// over it go. Only on the everyday map: an answer frame hides the bar, and its card keeps its input; nor while the
// 새내기 가이드's list or a quest's window is open, which keep the input as they show it. They slide down by the top of
// the highest of them over the screen's bottom.
export function useLoweredAway(framed: boolean, tutorial: Pick<TutorialFlow, 'list' | 'sheet'>, room: Room): Away {
  const lowered = !useAiRaised().raised && !framed && tutorial.list === null && tutorial.sheet === null;
  return useAway(lowered, pastChatsBottom(room) + PAST_CHATS.height);
}

// A layer over the whole map that moves what it holds with the AI as it is lowered and raised.
export function AwayLayer({ away, children }: { away: Away; children: ReactNode }): ReactElement {
  return (
    <Animated.View style={[styles.layer, away.style]} testID="lowered-away">
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
});
