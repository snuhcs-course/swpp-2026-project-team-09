/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, type IconName, size, space } from '@/design-system';

interface TextRowProps {
  children: string;
  onPress: () => void;
  // `action` blue, as "+ 일정 추가" and "+ 친구 초대"; `danger` red and quiet, as the page's last "파티 없애기".
  tone?: 'action' | 'danger';
  disabled?: boolean;
  // Before the words: the danger rows' trash, or the person leaving.
  icon?: IconName;
  testID?: string;
}

// A press that is words alone, at a touch's height, the room's one shape for adding to a list and for removing (P06
// ticket 90): no pill, no box. The danger row, 파티 없애기, 퀘스트 없애기, 나가기 and 일정 삭제, has its icon, the danger
// colour and a hairline above it, at the same height and left edge as "+ 일정 추가".
export function TextRow({
  children,
  onPress,
  tone = 'action',
  disabled = false,
  icon,
  testID,
}: TextRowProps): ReactElement {
  const danger = tone === 'danger';
  return (
    <Pressable
      accessibilityLabel={children.replace(/^\+ /u, '')}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, danger && styles.dangerRow, pressed && styles.pressed]}
      testID={testID}
    >
      {icon === undefined ? null : <Icon color={danger ? color.danger : color.blue600} name={icon} size={16} />}
      <Text style={[styles.words, danger && styles.danger, disabled && styles.disabled]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: size.touchMin,
    paddingVertical: space[2],
  },
  dangerRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border },
  pressed: { opacity: 0.6 },
  words: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.blue600 },
  danger: { color: color.danger },
  disabled: { color: color.inkSubtle },
});
