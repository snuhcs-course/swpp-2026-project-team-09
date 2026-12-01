/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, Icon, size, space, text } from '@/design-system';
import type { ChatSheetControl } from '../chat-sheet';

const LINE = 32;

// "첫", then "2번째", "3번째", as the owner's words of 2026-12-01 say it.
function ordinal(at: number): string {
  return at === 1 ? '첫' : `${String(at)}번째`;
}

export function oldTurnWords({ at, count }: { at: number; count: number }): string {
  return `${String(count)}개 중 ${ordinal(at)} 질문의 답`;
}

// Over an old turn's answer, one line: which question's answer is on screen, and "최신으로 ›", which puts the latest
// back (P06 ticket 168). Nothing on the latest turn.
export function OldTurnLine({ control }: { control: ChatSheetControl }): ReactElement | null {
  const { viewing, showLatest } = control;
  if (viewing === null) {
    return null;
  }
  return (
    <View style={styles.line} testID="old-turn-line">
      <Text numberOfLines={1} style={styles.words}>
        {oldTurnWords(viewing)}
      </Text>
      <Pressable
        accessibilityLabel="최신으로"
        accessibilityRole="button"
        hitSlop={(size.touchMin - LINE) / 2}
        onPress={showLatest}
        style={({ pressed }) => [styles.latest, pressed && styles.pressed]}
      >
        <Text style={styles.latestWords}>최신으로</Text>
        <Icon color={color.snuBlue} name="chevronRight" size={14} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
    minHeight: LINE,
    marginBottom: space[1],
  },
  words: { ...text.caption, flexShrink: 1, color: color.inkMuted },
  latest: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  latestWords: { ...text.label, color: color.snuBlue },
  pressed: { opacity: 0.6 },
});
