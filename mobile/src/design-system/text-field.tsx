/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { Icon } from './icon';
import { TextEntry } from './text-entry';
import { color, radius, size, space, text } from './tokens';

// A second point of outline drawn outside the border, so that focus moves nothing.
const FOCUS_RING = `0 0 0 1px ${color.focusRing}`;

interface TextFieldProps {
  // Always visible. A placeholder is an example, not a label.
  label: string;
  // What a screen reader names the input, when it must say more than the label (one of several alike); the label by
  // default.
  accessibilityLabel?: string;
  // Drawn before the label, as the 파티 form marks its fields. A screen reader skips it.
  labelIcon?: ReactNode;
  value: string;
  onChangeText?: (value: string) => void;
  // An example, prefixed "예:".
  placeholder?: string;
  helper?: string;
  // Replaces the helper and turns the outline to the danger colour.
  error?: string;
  multiline?: boolean;
  disabled?: boolean;
  maxLength?: number;
}

// A labelled text input for the profile, the creation of an event and settings.
export function TextField({
  label,
  accessibilityLabel = label,
  labelIcon,
  value,
  onChangeText,
  placeholder,
  helper,
  error,
  multiline = false,
  disabled = false,
  maxLength,
}: TextFieldProps): ReactElement {
  const [focused, setFocused] = useState(false);
  const help = error ?? helper;
  return (
    <View style={styles.field}>
      <Label icon={labelIcon} label={label} />
      <TextEntry
        accessibilityHint={help}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        editable={!disabled}
        maxLength={maxLength}
        multiline={multiline}
        onBlur={() => {
          setFocused(false);
        }}
        onChangeText={onChangeText}
        onFocus={() => {
          setFocused(true);
        }}
        placeholder={placeholder}
        placeholderTextColor={color.inkMuted}
        style={[
          styles.input,
          multiline && styles.multiline,
          error !== undefined && styles.invalid,
          focused && styles.focused,
          disabled && styles.disabled,
        ]}
        value={value}
      />
      {help === undefined ? null : <Help error={error !== undefined} help={help} />}
    </View>
  );
}

// The label, after its icon when it has one.
function Label({ label, icon }: { label: string; icon: ReactNode }): ReactElement {
  if (icon === undefined) {
    return <Text style={styles.label}>{label}</Text>;
  }
  return (
    <View style={styles.labelRow}>
      {icon}
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

function Help({ help, error }: { help: string; error: boolean }): ReactElement {
  return (
    <View style={styles.help}>
      {error ? <Icon color={color.danger} name="alert" size={14} /> : null}
      <Text style={[styles.helpText, error && styles.errorText]}>{help}</Text>
    </View>
  );
}

const MULTILINE_HEIGHT = 96;

const styles = StyleSheet.create({
  field: { gap: space[1] },
  label: { ...text.label, color: color.ink },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  input: {
    ...text.bodyLg,
    minHeight: size.touchMin,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.borderStrong,
    color: color.ink,
    backgroundColor: color.surface,
  },
  multiline: { minHeight: MULTILINE_HEIGHT, textAlignVertical: 'top' },
  focused: { borderColor: color.focusRing, boxShadow: FOCUS_RING },
  invalid: { borderColor: color.danger },
  disabled: { color: color.inkMuted, backgroundColor: color.surfaceSunken },
  help: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  helpText: { ...text.caption, flexShrink: 1, color: color.inkMuted },
  errorText: { color: color.danger },
});
