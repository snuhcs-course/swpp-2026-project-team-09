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

// Up to three short facts stand in one row; otherwise two to a row. A fact too long for half the bubble, a phone
// number with its name or a shuttle's times, has a row of its own, and every fact's words wrap rather than end in "…":
// a fact takes no press, and nothing else on the card says it (#842's review).
const ONE_ROW = 3;
const COLUMNS = 2;
const SHORT = 6;
const LONG = 12;

function long({ words }: TutorialChip): boolean {
  return words.length > LONG;
}

// How many cells a row of a place's facts has, and its rows, in the facts' order.
export function factRows(chips: readonly TutorialChip[]): { columns: number; rows: TutorialChip[][] } {
  const fitting = chips.filter((chip) => !long(chip));
  const columns =
    fitting.length <= ONE_ROW && fitting.every(({ words }) => words.length <= SHORT) ? fitting.length : COLUMNS;
  const rows: TutorialChip[][] = [];
  let row: TutorialChip[] = [];
  for (const chip of chips) {
    if (long(chip)) {
      if (row.length > 0) {
        rows.push(row);
        row = [];
      }
      rows.push([chip]);
    } else {
      row.push(chip);
      if (row.length === columns) {
        rows.push(row);
        row = [];
      }
    }
  }
  return { columns, rows: row.length > 0 ? [...rows, row] : rows };
}

// A place's facts as cells of one width, the user's rule for what a card lists (P06 ticket 91): an odd last cell keeps
// its column's width, and a long fact's cell takes its row.
export function Chips({ chips }: { chips: readonly TutorialChip[] }): ReactElement {
  const { columns, rows } = factRows(chips);
  return (
    <View style={styles.facts}>
      {rows.map((row) => (
        <View key={row.map(({ words }) => words).join('|')} style={styles.factRow}>
          {row.map(({ icon, words }) => (
            <View key={`${icon}-${words}`} style={styles.chip} testID="guide-fact">
              <Icon color={eventTone.words} name={iconOrFlag(icon)} size={15} />
              <Text style={styles.chipWords}>{words}</Text>
            </View>
          ))}
          {row.length < columns && !row.some((chip) => long(chip)) ? <View style={styles.factGap} /> : null}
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
