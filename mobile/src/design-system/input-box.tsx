/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useState } from 'react';
import { Platform, type StyleProp, StyleSheet, type TextStyle, View, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import { type Caret, CaretMark, CELLS, useCaret } from './input-caret';
import { TextEntry, type TextEntryProps } from './text-entry';
import { color, radius, size, space, text } from './tokens';

// How a box looks. 'form': the forms' fields (`TextField`, the 친구 ID), a strong border and a ring of one point in the
// focus colour. 'entry': the onboarding's fields, a light border at the touch height and a pale ring of three points
// around the key colour.
export type InputLook = 'form' | 'entry';

export type InputBoxProps = Omit<TextEntryProps, 'style' | 'placeholderTextColor' | 'editable'> & {
  look?: InputLook;
  // The danger colour's border, for what was typed wrong.
  invalid?: boolean;
  disabled?: boolean;
  // A fixed height, as the 친구 ID's beside an `lg` button; else the box is as tall as its words and their room.
  height?: number;
  // Drawn before and after the words, inside the border: an icon, a button.
  leading?: ReactNode;
  trailing?: ReactNode;
  // How far the words keep from the box's left and right edges, for something drawn over the field.
  inset?: { left: number; right: number };
  // Styles the box, not the words.
  boxStyle?: StyleProp<ViewStyle>;
  // Latin letters drawn as capitals, while the field keeps what was typed. Not with `leading`.
  capitals?: boolean;
};

// A font whose letters are all one width, so that a capital stands where its small letter would. A 친구 ID is shown in
// it wherever it stands, as it is typed (P06 ticket 205).
export const EVEN_FONT = Platform.select({ ios: 'Menlo', default: 'monospace' });

// What was typed with its Latin letters in capitals, letter for letter.
export function capitalsOf(typed: string): string {
  return typed.replaceAll(/[a-z]/gu, (letter) => letter.toUpperCase());
}

// A field that only looks capital: rewriting its value to capitals while a keyboard composes typed each letter twice
// (P06 ticket 194), and so does `textTransform` on Android. Its own letters and caret are hidden, and the capitals and a
// caret drawn over them in one render, in a font of even widths, so that a selection and its handles stand where they
// would (P06 ticket 205). The field keeps that font while empty too, as a change of font moved the caret; its
// placeholder is drawn here in the app's own font instead.
function Capitals({
  typed,
  placeholder,
  inset,
  disabled,
  caret,
}: {
  typed: string;
  placeholder: string | undefined;
  inset: InputBoxProps['inset'];
  disabled: boolean;
  // Where the caret stands while the field has the focus, else null.
  caret: number | null;
}): ReactElement {
  const empty = typed === '';
  const sides = inset ? { paddingLeft: inset.left, paddingRight: inset.right } : null;
  return (
    <View style={styles.over} testID={empty ? 'input-placeholder' : 'input-capitals'}>
      <View>
        <Text
          numberOfLines={1}
          style={[styles.words, empty ? styles.placeholder : styles.even, disabled && styles.disabledWords, sides]}
        >
          {empty ? (placeholder ?? '') : capitalsOf(typed)}
        </Text>
        {caret === null ? null : (
          <CaretMark
            at={caret}
            left={inset?.left ?? space[4]}
            measure={(onLayout) => (
              <Text onLayout={onLayout} style={[styles.words, styles.even, styles.measure]} testID="input-cell">
                {CELLS}
              </Text>
            )}
          />
        )}
      </View>
    </View>
  );
}

// The words the field holds as each key lands, until its owner gives others: the owner's value comes a commit or more
// behind the keys, and capitals drawn from it stood short of the caret (P06 ticket 205). A value the field itself sent
// is an echo, never a step back.
function useShown(
  value: string | undefined,
  onChangeText: ((text: string) => void) | undefined,
  caret: Caret,
): { words: string; onChangeText: (text: string) => void } {
  const [words, setWords] = useState(value ?? '');
  const [given, setGiven] = useState(value);
  const [sent, setSent] = useState<readonly string[]>([]);
  if (value !== given) {
    setGiven(value);
    const echo = sent.indexOf(value ?? '');
    if (echo === -1) {
      setWords(value ?? '');
      setSent([]);
      caret.given(value ?? '');
    } else {
      setSent(sent.slice(echo + 1));
    }
  }
  return {
    words,
    onChangeText: (next) => {
      caret.typed(next);
      setWords(next);
      setSent((before) => [...before, next]);
      onChangeText?.(next);
    },
  };
}

// Whether the field has the focus, told on to its owner too.
function useFocused(
  onFocus: TextEntryProps['onFocus'],
  onBlur: TextEntryProps['onBlur'],
): { focused: boolean } & Pick<TextEntryProps, 'onFocus' | 'onBlur'> {
  const [focused, setFocused] = useState(false);
  return {
    focused,
    onFocus: (event) => {
      setFocused(true);
      onFocus?.(event);
    },
    onBlur: (event) => {
      setFocused(false);
      onBlur?.(event);
    },
  };
}

// The field's own caret is hidden and the drawn one follows its keys, refusals and selections.
function ownCaret(
  field: TextEntryProps,
  shown: { words: string; onChangeText: (text: string) => void },
  caret: Caret,
): Partial<TextEntryProps> {
  return {
    caretHidden: true,
    onChangeText: shown.onChangeText,
    takes: (next) => {
      const taken = field.takes?.(next) ?? true;
      if (!taken) {
        caret.refused();
      }
      return taken;
    },
    onSelectionChange: (event) => {
      caret.selected(event.nativeEvent.selection);
      field.onSelectionChange?.(event);
    },
  };
}

const MULTILINE_HEIGHT = 96;
// Android draws a field whose colour is 'transparent' in its default ink: white at no alpha hides the words.
const HIDDEN = 'rgba(255, 255, 255, 0)';

interface Looks {
  entry: boolean;
  fixed: number | undefined;
  multiline: boolean;
  disabled: boolean;
}

// The box's style: its look, its height, a row when something stands beside the words, and its state.
function boxLook(
  { entry, fixed, multiline, disabled }: Looks,
  { invalid, focused, beside }: { invalid: boolean; focused: boolean; beside: boolean },
): StyleProp<ViewStyle> {
  return [
    entry ? styles.entryBox : styles.formBox,
    fixed === undefined ? (multiline ? styles.multilineBox : null) : { height: fixed },
    beside && styles.row,
    invalid && styles.invalid,
    focused && (entry ? styles.entryFocused : styles.formFocused),
    disabled && styles.disabled,
  ];
}

// The words' style, which no focus changes.
function wordsLook({ fixed, multiline, disabled }: Looks, inset: InputBoxProps['inset']): StyleProp<TextStyle> {
  return [
    styles.words,
    fixed === undefined ? styles.padded : styles.level,
    multiline && styles.multiline,
    disabled && styles.disabledWords,
    inset && { paddingLeft: inset.left, paddingRight: inset.right },
  ];
}

// The one box every typed field of the app is drawn in: the border, the focus ring, the error and the disabled looks
// are the box's, and the field's own style never changes. On Android a change of a text field's own border or ring
// replaces its background, and its side padding goes back to the platform's: the room's "내용" lost its left inset as
// it took the focus (A04 ticket 15).
export function InputBox({
  look = 'form',
  invalid = false,
  disabled = false,
  height,
  leading,
  trailing,
  inset,
  boxStyle,
  capitals = false,
  multiline = false,
  onFocus,
  onBlur,
  ...field
}: InputBoxProps): ReactElement {
  const { focused, ...focus } = useFocused(onFocus, onBlur);
  const entry = look === 'entry';
  const looks = { entry, fixed: entry ? size.touchMin : height, multiline, disabled };
  const beside = leading !== undefined || trailing !== undefined;
  const caret = useCaret(field.value ?? '');
  const shown = useShown(field.value, field.onChangeText, caret);
  const typed = capitals ? shown.words : '';
  return (
    <View style={[boxLook(looks, { invalid, focused, beside }), boxStyle]}>
      {leading}
      <TextEntry
        {...field}
        {...(capitals ? ownCaret(field, shown, caret) : {})}
        accessibilityState={{ disabled }}
        editable={!disabled}
        multiline={multiline}
        {...focus}
        placeholderTextColor={capitals ? HIDDEN : entry ? color.inkSubtle : color.inkMuted}
        style={[wordsLook(looks, inset), capitals && styles.hidden]}
      />
      {capitals ? (
        <Capitals
          caret={focused && !disabled ? caret.at : null}
          disabled={disabled}
          inset={inset}
          placeholder={field.placeholder}
          typed={typed}
        />
      ) : null}
      {trailing}
    </View>
  );
}

const FORM_RING = `0 0 0 1px ${color.focusRing}`;
const ENTRY_RING = `0 0 0 3px ${color.blue100}`;

const styles = StyleSheet.create({
  formBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.borderStrong,
    backgroundColor: color.surface,
  },
  entryBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  // The box's least height with the border, as the field's own was before it moved inside.
  multilineBox: { minHeight: MULTILINE_HEIGHT },
  row: { flexDirection: 'row', alignItems: 'center' },
  formFocused: { borderColor: color.focusRing, boxShadow: FORM_RING },
  entryFocused: { borderColor: color.snuBlue, boxShadow: ENTRY_RING },
  invalid: { borderColor: color.danger },
  disabled: { backgroundColor: color.surfaceSunken },
  words: {
    ...text.bodyLg,
    flexGrow: 1,
    flexShrink: 1,
    paddingHorizontal: space[4],
    color: color.ink,
    // The web's own outline of a focused field: the box's border and ring say it here.
    outlineWidth: 0,
    outlineStyle: 'solid',
    outlineColor: 'transparent',
  },
  // As tall as the words and their room: at least the touch height with the border.
  padded: { minHeight: size.touchMin - 2, paddingVertical: space[3] },
  // In a box of a fixed height, the words centred in it.
  level: { height: '100%', paddingVertical: 0 },
  multiline: { textAlignVertical: 'top' },
  disabledWords: { color: color.inkMuted },
  over: { ...StyleSheet.absoluteFill, justifyContent: 'center', pointerEvents: 'none' },
  // As tall as its line, centred in the box as the field's own words are.
  even: { flexGrow: 0, fontFamily: EVEN_FONT },
  // From the start, so that the caret never moves with a change of font.
  hidden: { fontFamily: EVEN_FONT, color: HIDDEN },
  placeholder: { flexGrow: 0, color: color.inkMuted },
  // A line of ten cells, laid out unseen, so that the drawn caret knows a cell's width.
  measure: { position: 'absolute', flexGrow: 0, paddingHorizontal: 0, opacity: 0 },
});
