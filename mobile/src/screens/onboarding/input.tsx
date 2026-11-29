/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, RefObject } from 'react';
import type { KeyboardTypeOptions, StyleProp, TextInput, ViewStyle } from 'react-native';
import { InputBox } from '@/design-system';

interface InputProps {
  // What a screen reader calls the field. The words above it are drawn by the screen.
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  // The most characters the field takes. What is typed or pasted beyond it is dropped.
  most?: number;
  onFocus?: () => void;
  onBlur?: () => void;
  // The keyboard's own button.
  onSubmit?: () => void;
  // Tells a screen reader what is wrong with what was typed.
  hint?: string;
  // The phone's own keyboard for it, such as the digits' for a 학번.
  keyboardType?: KeyboardTypeOptions;
  // How far the words keep from the left and right edges, for an icon or a button drawn over the field.
  inset?: { left: number; right: number };
  // Styles the box around the field, not its words.
  style?: StyleProp<ViewStyle>;
  ref?: RefObject<TextInput | null>;
}

// A text input as the `Onboarding` frame draws it, with no label of its own: Onboarding's labels carry a badge, and
// its fields an icon or a button beside them. Its box is the design system's (`InputBox`), in the onboarding's look.
export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  most,
  inset,
  style,
  ref,
  ...on
}: InputProps): ReactElement {
  return (
    <InputBox
      accessibilityHint={on.hint}
      accessibilityLabel={label}
      boxStyle={style}
      inset={inset}
      keyboardType={on.keyboardType}
      look="entry"
      most={most}
      onBlur={on.onBlur}
      onChangeText={onChangeText}
      onFocus={on.onFocus}
      onSubmitEditing={on.onSubmit}
      placeholder={placeholder}
      ref={ref}
      // The keyboard stays for the next interest; a field without a button of its own closes it.
      submitBehavior={on.onSubmit === undefined ? 'blurAndSubmit' : 'submit'}
      value={value}
    />
  );
}
