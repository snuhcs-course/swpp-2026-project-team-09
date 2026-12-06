/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, radius, size, space, text } from '@/design-system';

// 켜기 after a sentence that says the Master Switch is off: a small outlined button, the secondary button's ground and
// outline at a caption line's scale, so that it reads as something to press and not as the sentence's last word (the
// alpha test of 2026-11-30).
export function MasterOnButton({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel="전체 위치 공유 켜기"
      accessibilityRole="button"
      hitSlop={HIT_SLOP}
      onPress={onPress}
      style={({ pressed }): StyleProp<ViewStyle> => [styles.button, pressed && styles.pressed]}
      testID="master-on-button"
    >
      <Text style={styles.words}>켜기</Text>
    </Pressable>
  );
}

const HEIGHT = 28;
const HIT_SLOP = (size.touchMin - HEIGHT) / 2;

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    minHeight: HEIGHT,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: color.borderStrong,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  pressed: { backgroundColor: color.blue50 },
  words: { ...text.caption, fontFamily: font.semiBold, color: color.snuBlue },
});
