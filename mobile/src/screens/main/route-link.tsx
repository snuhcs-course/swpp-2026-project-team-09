/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { color, size, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { ROUTE_BUTTON } from '@/features/map/route-words';

// "길찾기 ›" at the end of a card's place line (the card button rules of 2026-12-01): navy words, no border and no ground,
// as "예약 취소 ›" reads, in the same place on every card. It never shrinks: the place's words are cut first.
export const ROUTE_LINK = `${ROUTE_BUTTON} ›`;

// Its touch area reaches the design system's minimum above and below the line without making the line taller.
const LINE = 20;
const SLOP = (size.touchMin - LINE) / 2;

export function RouteLink({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={ROUTE_BUTTON}
      accessibilityRole="button"
      hitSlop={{ top: SLOP, bottom: SLOP, left: SLOP, right: SLOP }}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      testID="route-link"
    >
      <Text numberOfLines={1} style={styles.words}>
        {ROUTE_LINK}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { flexShrink: 0, marginLeft: 'auto' },
  pressed: { opacity: 0.6 },
  words: { ...text.label, color: color.snuBlue },
});
