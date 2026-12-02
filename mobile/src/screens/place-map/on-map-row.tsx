/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { color, font, Icon, space } from '@/design-system';
import { Text } from '@/design-system/scaled-text';

export const ON_MAP_WORDS = '지도에서 보기';

// "지도에서 보기 ›" (P06-206): the one way from a screen to the thing's card on the real map, right under the block
// that says when and where. The same row in an event's sheet, a 모집글 and a Quest's room; the screen leaves it out
// where nothing of the thing can stand on the map.
export function OnMapRow({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={ON_MAP_WORDS}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID="on-map-row"
    >
      <Text style={styles.words}>{ON_MAP_WORDS}</Text>
      <Icon color={color.blue600} name="chevronRight" size={16} />
    </Pressable>
  );
}

const ROW_HEIGHT = 44;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[1], minHeight: ROW_HEIGHT },
  pressed: { opacity: 0.6 },
  words: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.blue600 },
});
