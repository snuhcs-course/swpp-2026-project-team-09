/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, space, text } from '@/design-system';

// One component of the catalogue, under its name.
export function Section({ name, children }: { name: string; children: ReactNode }): ReactElement {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.name}>
        {name}
      </Text>
      {children}
    </View>
  );
}

// Variants side by side, wrapping.
export function Row({ children, gap }: { children: ReactNode; gap?: number }): ReactElement {
  return <View style={[styles.row, gap === undefined ? null : { gap }]}>{children}</View>;
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  name: { ...text.title, color: color.ink },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space[3],
  },
});
