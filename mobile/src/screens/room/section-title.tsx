/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, space } from '@/design-system';

interface SectionTitleProps {
  children: string;
  // At the right end, such as 멤버's "3/4명".
  end?: ReactNode;
}

// The title of the room's lists, 일정, 신청, 멤버 and 초대 중: the words alone, with no tile and no "?" (P06 ticket 90).
export function SectionTitle({ children, end }: SectionTitleProps): ReactElement {
  return (
    <View style={styles.title}>
      <Text accessibilityRole="header" style={styles.words}>
        {children}
      </Text>
      <View style={styles.grow} />
      {end}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 32 },
  words: { fontFamily: font.semiBold, fontSize: 17, lineHeight: 24, color: color.ink },
  grow: { flex: 1 },
});
