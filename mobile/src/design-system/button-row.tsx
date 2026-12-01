/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Button } from './button';
import { Icon, type IconName } from './icon';
import { Text } from './scaled-text';
import { color, font, radius, space, text } from './tokens';

// One action of a row: its words, what a press does, and its state.
export interface RowAction {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  // A fuller name for a screen reader, where the words alone are ambiguous.
  accessibilityLabel?: string;
  // Shown before the words.
  icon?: IconName;
  testID?: string;
  // What cannot be undone, such as withdrawing a consent: outlined in the danger colour.
  danger?: boolean;
}

// `card`: 40 high, for the cards over the map. `bar`: the AI input's height of 50, fully rounded, in the larger type,
// for the answer's fixed row.
export type RowSize = 'card' | 'bar';

interface ButtonRowProps {
  // The main action: filled navy, on the right.
  main?: RowAction | null;
  // The other one: outlined, on the left. Alone, it is the main one (P06-173).
  other?: RowAction | null;
  size?: RowSize;
  // The armed step of an act that cannot be undone (P01 ticket 21): a round grey ✕ of the row's height on the left,
  // with no words, in the other's place, and the main one fills the rest.
  back?: { label: string; onPress: () => void } | null;
  // Where either's words do not fit their half on one line at the phone's font size, as measured, the two stand one
  // above the other, the other's first, each the row's width. Off, the words of a cell keep to one line.
  stackWhenLong?: boolean;
  // The row's own place, such as a footer's padding.
  style?: StyleProp<ViewStyle>;
}

const HEIGHT: Record<RowSize, number> = { card: 40, bar: 50 };
// A button's room beside its words: its padding at each side (`cell` 8, `bar` 20) and its border of 1.
const SIDES: Record<RowSize, number> = { card: 2 * space[2] + 2, bar: 2 * space[5] + 2 };

// Whether every word fits on one line in half of `row`, less the gap, as measured; true until all are measured.
export function rowFits(row: number, words: readonly (number | undefined)[], size: RowSize): boolean {
  if (row <= 0 || words.some((width) => width === undefined)) {
    return true;
  }
  const room = (row - space[2]) / 2 - SIDES[size];
  return words.every((width) => (width ?? 0) <= room);
}

// The button row of the cards over the map and of the answer (the card button rules of 2026-12-01): two cells at
// most, one of them the row's width, two of one width. The main one stands on the right, filled; the other on the
// left, outlined. A button alone is the main one, filled, whichever it was given as (P06-173). Their words stay on one
// line. A third action is an `ActionRow`, never a third cell.
export function ButtonRow(props: ButtonRowProps): ReactElement | null {
  const { size = 'card', back = null, stackWhenLong = false, style } = props;
  const given = { main: props.main ?? null, other: props.other ?? null };
  const lone = given.main === null && back === null;
  const main = lone ? given.other : given.main;
  const other = lone ? null : given.other;
  const [row, setRow] = useState(0);
  const [widths, setWidths] = useState<{ main?: number; other?: number }>({});
  const left = back === null ? other : null;
  if (main === null && left === null && back === null) {
    return null;
  }
  const measured = stackWhenLong && main !== null && left !== null;
  const oneRow = !measured || rowFits(row, [withIcon(widths.other, left), withIcon(widths.main, main)], size);
  return (
    <View style={style} testID={back === null ? 'button-row' : 'confirm-row'}>
      {measured ? (
        <>
          <Measure
            onWidth={(width) => {
              setWidths((last) => ({ ...last, other: width }));
            }}
            size={size}
            words={left.label}
          />
          <Measure
            onWidth={(width) => {
              setWidths((last) => ({ ...last, main: width }));
            }}
            size={size}
            words={main.label}
          />
        </>
      ) : null}
      {/* The cells' own width, inside whatever padding the row's style adds (PR 926's review). */}
      <View
        onLayout={({ nativeEvent }) => {
          setRow(nativeEvent.layout.width);
        }}
        style={oneRow ? styles.row : styles.stack}
        testID="button-row-cells"
      >
        {back === null ? null : <Back {...back} size={size} />}
        {left === null ? null : <Cell action={left} main={false} oneRow={oneRow} size={size} />}
        {main === null ? null : <Cell action={main} main oneRow={oneRow} size={size} />}
      </View>
    </View>
  );
}

// An action's icon and the gap before its words take room beside them in its cell (PR 926's review).
const ICON_ROOM = 20 + space[2];

function withIcon(width: number | undefined, action: RowAction): number | undefined {
  return width === undefined || action.icon === undefined ? width : width + ICON_ROOM;
}

function Cell({
  action,
  main,
  size,
  oneRow,
}: {
  action: RowAction;
  main: boolean;
  size: RowSize;
  oneRow: boolean;
}): ReactElement {
  const { label, onPress, busy, disabled, accessibilityLabel, icon, testID, danger } = action;
  const variant = danger === true ? 'danger' : main ? 'primary' : 'secondary';
  return (
    <View style={oneRow ? styles.cell : undefined} testID={main ? 'button-row-main' : 'button-row-other'}>
      <Button
        busy={busy}
        disabled={disabled}
        full
        {...(icon === undefined ? {} : { icon })}
        {...(accessibilityLabel === undefined ? {} : { label: accessibilityLabel })}
        {...(testID === undefined ? {} : { testID })}
        onPress={onPress}
        size={size === 'bar' ? 'bar' : 'cell'}
        variant={variant}
      >
        {label}
      </Button>
    </View>
  );
}

function Back({ label, onPress, size }: { label: string; onPress: () => void; size: RowSize }): ReactElement {
  const side = HEIGHT[size];
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.back, { width: side, height: side }, pressed && styles.pressed]}
      testID="confirm-back"
    >
      <Icon color={color.inkMuted} name="x" size={20} />
    </Pressable>
  );
}

// The words laid out at their own width, unseen, in the button's type, which tells that width.
function Measure({
  words,
  size,
  onWidth,
}: {
  words: string;
  size: RowSize;
  onWidth: (width: number) => void;
}): ReactElement {
  return (
    <Text
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onTextLayout={({ nativeEvent }) => {
        onWidth(Math.max(0, ...nativeEvent.lines.map(({ width }) => width)));
      }}
      style={[styles.measure, size === 'bar' ? styles.measureBar : styles.measureCard]}
      testID="button-row-measure"
    >
      {words}
    </Text>
  );
}

// An action past the row's two cells, as a line of the card: its words in navy and "›", as "예약 취소 ›" reads.
export function ActionRow({ action }: { action: RowAction }): ReactElement {
  const { label, onPress, busy = false, disabled = false, accessibilityLabel, testID = 'action-row' } = action;
  const off = busy || disabled;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
      testID={testID}
    >
      <Text numberOfLines={1} style={[styles.actionWords, off && styles.off]}>
        {label}
      </Text>
      <Icon color={off ? color.inkMuted : color.snuBlue} name="chevronRight" size={16} />
    </Pressable>
  );
}

// As high as the card's other rows ("어디까지 보이나", a place's choices).
const ACTION_ROW_HEIGHT = 44;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[2] },
  stack: { gap: space[2] },
  // Two cells of one width; one alone takes the rest of the row.
  cell: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  back: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: color.surfaceSunken,
  },
  measure: { position: 'absolute', top: 0, left: 0, opacity: 0, pointerEvents: 'none' },
  // `Button`'s `label` and `labelLg` types.
  measureCard: { ...text.label },
  measureBar: { ...text.bodyLg, fontFamily: font.semiBold },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: space[1], minHeight: ACTION_ROW_HEIGHT },
  actionWords: { ...text.label, flexShrink: 1, color: color.snuBlue },
  off: { color: color.inkMuted },
  pressed: { opacity: 0.6 },
});
