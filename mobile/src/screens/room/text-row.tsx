/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, size, space } from '@/design-system';

interface TextRowProps {
  children: string;
  onPress: () => void;
  // `action` blue, as "+ 일정 추가" and "+ 친구 초대"; `danger` red and quiet, as the page's last "파티 없애기".
  tone?: 'action' | 'danger';
  disabled?: boolean;
  testID?: string;
}

// A press that is words alone, at a touch's height, the room's one shape for adding to a list and for its last row
// (P06 ticket 90): no pill, no box.
export function TextRow({ children, onPress, tone = 'action', disabled = false, testID }: TextRowProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={children.replace(/^\+ /u, '')}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={testID}
    >
      <Text style={[styles.words, tone === 'danger' && styles.danger, disabled && styles.disabled]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: 'center', minHeight: size.touchMin, paddingVertical: space[2] },
  pressed: { opacity: 0.6 },
  words: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.blue600 },
  danger: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.danger },
  disabled: { color: color.inkSubtle },
});
