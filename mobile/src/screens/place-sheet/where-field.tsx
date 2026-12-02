/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, radius, space } from '@/design-system';
import type { PickedPlace } from '@/features/places/picked-place';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { SmallMap, usePlaceLine } from './place-line';
import { PlaceSheet } from './place-sheet';
import { usePlaceSheet } from './use-place-sheet';

export const NO_PLACE = '장소 고르기';
const MAP_HEIGHT = 96;

interface WhereFieldProps {
  words: string;
  picked: PickedPlace | null;
  onSet: (words: string, picked: PickedPlace | null) => void;
}

// `어디서` of an 일정's sheet (P06 ticket 199): what was chosen, a place with a position on a small map with its pin,
// its name and where it is; a press opens the place sheet.
export function WhereField({ words, picked, onSet }: WhereFieldProps): ReactElement {
  const { open, sheet } = usePlaceSheet(words, onSet, picked);
  const line = usePlaceLine(picked);
  const unset = words.trim() === '';
  const shown = unset ? NO_PLACE : words;
  return (
    <View style={styles.field} testID="place-row">
      <Text style={styles.label}>어디서</Text>
      <Pressable
        accessibilityLabel={`어디서 ${shown}${line === null ? '' : ` ${line}`}`}
        accessibilityRole="button"
        onPress={() => {
          // The keyboard goes first, so that the sheet is never behind it.
          dismissKeyboard();
          open();
        }}
        style={({ pressed }) => [styles.box, pressed && styles.pressed]}
      >
        {picked === null ? null : <SmallMap height={MAP_HEIGHT} label={shown} picked={picked} />}
        <View style={styles.row}>
          <Icon color={unset ? color.inkSubtle : color.inkMuted} name="pin" size={18} />
          <View style={styles.words}>
            <Text numberOfLines={1} style={[styles.name, unset && styles.unset]}>
              {shown}
            </Text>
            {line === null ? null : (
              <Text numberOfLines={1} style={styles.line}>
                {line}
              </Text>
            )}
          </View>
          <Icon color={color.inkSubtle} name="chevronRight" size={16} />
        </View>
      </Pressable>
      <PlaceSheet sheet={sheet} />
    </View>
  );
}

const FIELD = 50;

const styles = StyleSheet.create({
  field: { gap: space[1] },
  label: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: color.ink },
  // `언제`'s box, grown by the map above the words.
  box: {
    gap: space[2],
    minHeight: FIELD,
    justifyContent: 'center',
    padding: space[2],
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  words: { flex: 1, minWidth: 0 },
  name: { fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: color.ink },
  unset: { color: color.inkSubtle },
  line: { fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.inkMuted },
});
