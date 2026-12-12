/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, font, radius, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { EASE } from './guide';

// Practice's mark and the chapter label of the Tour (P09).

// The room the mark takes under the phone's status bar; the guide's bubble and the chapter label stay below it.
export const MARK_ROOM = 30;

// "예시 화면", small in the top's middle under the phone's status bar the whole time Practice lasts: what is on screen
// is made-up data. It takes no press; the way out of the Tour is 건너뛰기 in the guide's bubble.
export function ExampleMark({ shown }: { shown: boolean }): ReactElement | null {
  const { top } = useSafeAreaInsets();
  if (!shown) {
    return null;
  }
  return (
    <View pointerEvents="none" style={[styles.labelRow, { top: top + space[1] }]} testID="tour-example">
      <View style={styles.mark}>
        <Text style={styles.markWords}>예시 화면</Text>
      </View>
    </View>
  );
}

const LABEL_MS = 1500;

// The chapter's name, which drops in from above for a moment as a chapter starts and leaves by itself. It takes no
// press. Where the phone asks for less motion it is not shown: the bubble says where the Tour is.
export function ChapterLabel({ name, reduceMotion }: { name: string; reduceMotion: boolean }): ReactElement | null {
  const { top } = useSafeAreaInsets();
  const shown = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    shown.value = 0;
    shown.value = withSequence(
      withTiming(1, { duration: LABEL_MS * 0.15, easing: EASE }),
      withTiming(1, { duration: LABEL_MS * 0.6 }),
      withTiming(2, { duration: LABEL_MS * 0.25, easing: EASE }),
    );
  }, [name, shown, reduceMotion]);
  const look = useAnimatedStyle(() => {
    const v = shown.value;
    if (v <= 1) {
      return { opacity: v, transform: [{ translateY: -16 * (1 - v) }, { scale: 0.9 + 0.1 * v }] };
    }
    const out = v - 1;
    return { opacity: 1 - out, transform: [{ translateY: -10 * out }, { scale: 1 - 0.04 * out }] };
  });
  if (reduceMotion) {
    return null;
  }
  return (
    <View pointerEvents="none" style={[styles.labelRow, { top: top + MARK_ROOM + space[6] }]}>
      <Animated.View style={[styles.label, look]}>
        <Text style={styles.labelWords}>{name}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    paddingHorizontal: space[2],
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: color.ink,
    opacity: 0.82,
  },
  markWords: { ...text.caption, fontFamily: font.semiBold, color: color.onPrimary },
  labelRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  label: {
    paddingHorizontal: space[4],
    paddingVertical: space[1] + 1,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: color.ink,
    backgroundColor: color.tourGold,
  },
  labelWords: { ...text.label, fontFamily: font.bold, color: color.ink },
});
