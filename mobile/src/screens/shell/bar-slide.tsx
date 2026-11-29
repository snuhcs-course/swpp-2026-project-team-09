/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 ******************************************************************************/

import { type ReactElement, type ReactNode, useEffect, useState } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReduceMotion } from '@/hooks/use-reduce-motion';

// How long the bottom bar takes to slide out of sight or back into its place.
export const BAR_SLIDE_MS = 220;

interface BarSlideProps {
  // Whether the bar gives way.
  hidden: boolean;
  // The bar's whole height, the phone's own bar with it.
  height: number;
  children: ReactNode;
}

// The bottom bar sliding down off the bottom of the screen while it gives way on the map, and back up when it returns
// (A04 ticket 13, asked by the user on 2026-11-29). Only the room it takes at the screen's bottom changes: the bar
// stands at the room's top, so as the room shrinks the bar goes down past the screen's edge, and what sits at the
// screen's bottom follows it. Once it has slid away it is gone, as before. With the phone's "reduce motion" on, it
// goes and comes back at once.
export function BarSlide({ hidden, height, children }: BarSlideProps): ReactElement | null {
  const reduce = useReduceMotion();
  // Whether the bar has finished sliding to where `hidden` asks: the bar is gone only once it has slid away.
  const [asked, setAsked] = useState(hidden);
  const [settled, setSettled] = useState(true);
  if (asked !== hidden) {
    setAsked(hidden);
    setSettled(false);
  }
  const shown = useSharedValue(hidden ? 0 : 1);
  useEffect(() => {
    const target = hidden ? 0 : 1;
    shown.value = reduce ? target : withTiming(target, { duration: BAR_SLIDE_MS, easing: Easing.out(Easing.cubic) });
    const timer = setTimeout(
      () => {
        setSettled(true);
      },
      reduce ? 0 : BAR_SLIDE_MS,
    );
    return (): void => {
      clearTimeout(timer);
    };
  }, [hidden, reduce, shown]);
  const room = useAnimatedStyle(() => ({ height: height * shown.value }));
  if (hidden && (reduce || settled)) {
    return null;
  }
  return (
    <Animated.View style={room} testID="bar-slide">
      {children}
    </Animated.View>
  );
}
