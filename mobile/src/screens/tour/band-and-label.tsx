/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect } from 'react';
import { Animated as RNAnimated, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, font, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { useSlide } from '@/design-system/use-slide';
import { EASE } from './shasha';

// The practice band and the chapter label of the Tour (P09).

export const BAND_HIGH = 30;

// "연습 중 · 실제로 저장되지 않아요" under the phone's status bar, the whole time Practice lasts, with 그만하기, the one way
// out. It slides down with the app's slide.
export function PracticeBand({ shown, onStop }: { shown: boolean; onStop: () => void }): ReactElement | null {
  const { top } = useSafeAreaInsets();
  const { shown: drawn, progress } = useSlide(shown);
  if (!drawn) {
    return null;
  }
  const slide = {
    transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-(top + BAND_HIGH), 0] }) }],
  };
  return (
    <RNAnimated.View style={[styles.band, { top }, slide]} testID="tour-band">
      <Text style={styles.bandWords}>
        <Text style={styles.bandStrong}>연습 중</Text> · 실제로 저장되지 않아요
      </Text>
      <Pressable accessibilityRole="button" hitSlop={SLOP} onPress={onStop}>
        <Text style={styles.stop}>그만하기</Text>
      </Pressable>
    </RNAnimated.View>
  );
}

const SLOP = { top: 10, bottom: 10, left: 12, right: 12 };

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
    <View pointerEvents="none" style={[styles.labelRow, { top: top + BAND_HIGH + space[6] }]}>
      <Animated.View style={[styles.label, look]}>
        <Text style={styles.labelWords}>{name}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: BAND_HIGH,
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: color.ink,
  },
  bandWords: { ...text.caption, color: color.onPrimary },
  bandStrong: { fontFamily: font.bold, color: color.tourGold },
  stop: { ...text.caption, fontFamily: font.semiBold, color: color.onPrimary },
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
