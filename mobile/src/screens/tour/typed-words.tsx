/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { color, radius, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import type { Rect } from '@/features/tour/anchors';

// The words a step types into the lit input, such as "배고파", a character at a time with a caret, as if the User
// typed them; then the step sends them. Where the phone asks for less motion they show at once.

const KEY_MS = 130;
const SENT_AFTER_MS = 500;
const BLINK_MS = 400;

// How many of the words show, a key at a time; `onDone` once all show.
function useTypedCount(words: string, reduceMotion: boolean, onDone: () => void): number {
  const [count, setCount] = useState(reduceMotion ? words.length : 0);
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (count < words.length) {
      const timer = setTimeout(() => {
        setCount(count + 1);
      }, KEY_MS);
      return (): void => {
        clearTimeout(timer);
      };
    }
    const timer = setTimeout(done, reduceMotion ? 0 : SENT_AFTER_MS);
    return (): void => {
      clearTimeout(timer);
    };
  }, [count, words, reduceMotion]);
  return count;
}

function useBlinking(reduceMotion: boolean): ReturnType<typeof useAnimatedStyle<ViewStyle>> {
  const caret = useSharedValue(1);
  useEffect(() => {
    if (!reduceMotion) {
      caret.value = withRepeat(withTiming(0, { duration: BLINK_MS }), -1, true);
    }
  }, [caret, reduceMotion]);
  return useAnimatedStyle((): ViewStyle => ({ opacity: caret.value > 0.5 ? 1 : 0 }));
}

export function TypedWords({
  hole,
  words,
  onDone,
  reduceMotion,
}: {
  hole: Rect;
  words: string;
  onDone: () => void;
  reduceMotion: boolean;
}): ReactElement {
  const count = useTypedCount(words, reduceMotion, onDone);
  const blinking = useBlinking(reduceMotion);
  const inset = 6 + space[3];
  return (
    <View
      pointerEvents="none"
      style={[
        styles.field,
        {
          left: hole.x + inset,
          top: hole.y + 10,
          width: Math.max(hole.width * 0.76 - inset, 0),
          height: hole.height - 20,
        },
      ]}
      testID="tour-typed"
    >
      <Text style={styles.words}>{words.slice(0, count)}</Text>
      <Animated.View style={[styles.caret, blinking]} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space[2],
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  words: { ...text.bodyLg, color: color.ink },
  caret: { width: 1.5, height: 18, marginLeft: 1, backgroundColor: color.snuBlue },
});
