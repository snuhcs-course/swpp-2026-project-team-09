/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import { Icon } from './icon';
import { color, font, radius, space } from './tokens';

export interface GridToggle {
  key: string;
  name: string;
  on: boolean;
  // Its change is on its way: no press until it is settled.
  busy: boolean;
}

interface ToggleGridProps {
  toggles: readonly GridToggle[];
  onToggle: (key: string) => void;
  // Cells to a row; the last row keeps each cell's width.
  columns?: number;
}

const CELL_HEIGHT = 40;
const GAP = space[2];
const CHECK = 12;

function Cell({ toggle, onToggle }: { toggle: GridToggle; onToggle: (key: string) => void }): ReactElement {
  const { key, name, on, busy } = toggle;
  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled: busy, busy }}
      disabled={busy}
      onPress={() => {
        onToggle(key);
      }}
      style={({ pressed }): StyleProp<ViewStyle> => [
        styles.cell,
        on && styles.on,
        pressed && styles.pressed,
        busy && styles.busy,
      ]}
    >
      <Text numberOfLines={1} style={[styles.name, on && styles.onName]}>
        {name}
      </Text>
      {on ? <Icon color={color.snuBlue} name="check" size={CHECK} testID="toggle-grid-check" /> : null}
    </Pressable>
  );
}

// Choices that are each on or off, inside a card: equal cells in rows of `columns`, each with its name at the left
// and, when on, a check at the right, on the chosen look of a selected `Chip`.
export function ToggleGrid({ toggles, onToggle, columns = 3 }: ToggleGridProps): ReactElement {
  const rows = Array.from({ length: Math.ceil(toggles.length / columns) }, (_, row) =>
    toggles.slice(row * columns, (row + 1) * columns),
  );
  return (
    <View style={styles.grid} testID="toggle-grid">
      {rows.map((row) => (
        <View key={row.map(({ key }) => key).join(' ')} style={styles.row}>
          {Array.from({ length: columns }, (_, index) => {
            const toggle = row[index];
            return (
              <View key={toggle?.key ?? `empty-${String(index)}`} style={styles.place}>
                {toggle === undefined ? null : <Cell onToggle={onToggle} toggle={toggle} />}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  place: { flex: 1, flexBasis: 0, minWidth: 0 },
  cell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    height: CELL_HEIGHT,
    paddingRight: 6,
    paddingLeft: space[2],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  on: { backgroundColor: color.blue100, borderColor: color.snuBlue },
  pressed: { opacity: 0.6 },
  busy: { opacity: 0.6 },
  // 13, not the label's 14, so that the longest name, 외국어·교류, fits beside the check in a third of a card.
  name: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, lineHeight: 20, color: color.ink },
  onName: { color: color.snuBlue },
});
