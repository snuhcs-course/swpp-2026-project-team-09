/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { Icon } from './icon';
import { InputBox } from './input-box';
import { color, space, text } from './tokens';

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
  const help = error ?? helper;
  return (
    <View style={styles.field}>
      <Label icon={labelIcon} label={label} />
      <InputBox
        accessibilityHint={help}
        accessibilityLabel={accessibilityLabel}
        disabled={disabled}
        invalid={error !== undefined}
        maxLength={maxLength}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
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

const styles = StyleSheet.create({
  field: { gap: space[1] },
  label: { ...text.label, color: color.ink },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  help: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  helpText: { ...text.caption, flexShrink: 1, color: color.inkMuted },
  errorText: { color: color.danger },
});
