/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TutorialChip } from '@/api/tutorial-types';
import { color, eventTone, font, Icon, iconOrFlag } from '@/design-system';
import { Text } from '@/design-system/scaled-text';

// Up to three facts stand in one row; more go two to a row.
const ONE_ROW = 3;
const COLUMNS = 2;

// A place's facts as cells of one width, the user's rule for what a card lists (P06 ticket 86): an odd last cell keeps
// its column's width.
export function Chips({ chips }: { chips: readonly TutorialChip[] }): ReactElement {
  const columns = chips.length <= ONE_ROW ? chips.length : COLUMNS;
  const rows = Array.from({ length: Math.ceil(chips.length / columns) }, (_, row) =>
    chips.slice(row * columns, (row + 1) * columns),
  );
  return (
    <View style={styles.facts}>
      {rows.map((row) => (
        <View key={row.map(({ words }) => words).join('|')} style={styles.factRow}>
          {row.map(({ icon, words }) => (
            <View key={`${icon}-${words}`} style={styles.chip} testID="guide-fact">
              <Icon color={eventTone.words} name={iconOrFlag(icon)} size={15} />
              <Text numberOfLines={1} style={styles.chipWords}>
                {words}
              </Text>
            </View>
          ))}
          {row.length < columns ? <View style={styles.factGap} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  facts: { gap: 6 },
  factRow: { flexDirection: 'row', gap: 6 },
  factGap: { flexGrow: 1, flexBasis: 0 },
  chip: {
    flexGrow: 1,
    flexBasis: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 30,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: 10,
    backgroundColor: color.surface,
  },
  chipWords: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: eventTone.words },
});
