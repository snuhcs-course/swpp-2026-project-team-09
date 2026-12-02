/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import { Icon, type IconName } from './icon';
import { WaitingDots } from './waiting-dots';
import { color, font, radius, size as sizes, space, text } from './tokens';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'destructive' | 'muted';
type Size = 'md' | 'lg' | 'bar' | 'cell';

interface CommonProps {
  // One `primary` per screen or sheet; everything else is `secondary` or `ghost`. `danger` is for an action that
  // revokes sharing or leaves a Party, and is always confirmed; `destructive`, red and filled, is the answer of a
  // dialog that confirms it. `muted`, a grey fill with ink words and no outline, is a confirm sheet's 취소 (P06 ticket
  // 203).
  variant?: Variant;
  // `md` is 40 points high inside a 48-point touch area; `lg` is the full-width button at the foot of a sheet or form;
  // `bar` is the answer's main button beside the AI input: the input's own height and fully rounded corners. `cell` is
  // one of a row of equal cells: an `md` button's height and type with narrow sides, its words on one line, which
  // their row keeps short enough to fit a third of a phone's width at the largest font.
  size?: Size;
  // Stretches to the container's width.
  full?: boolean;
  // Stands in the middle of the container's width, where it would otherwise stand at its start.
  centred?: boolean;
  // Shown before the label.
  icon?: IconName;
  disabled?: boolean;
  // What it asked is on its way: the dots stand in place of the label, in its colour, and it takes no press.
  busy?: boolean;
  onPress?: () => void;
  testID?: string;
}

type ButtonProps = CommonProps &
  (
    | {
        // The label: a short Korean verb, such as "참여하기".
        children: string;
        // A fuller accessible name where the label alone is ambiguous, such as one of many cards' "관심 없음".
        label?: string;
      }
    // Without words, an `md` button is the icon alone in a square of 40, such as the 파티 member row's, and `label`
    // is what a screen reader says.
    | { children?: undefined; icon: IconName; label: string; size?: 'md'; full?: false }
  );

const LABEL_COLOR: Record<Variant, string> = {
  primary: color.onPrimary,
  secondary: color.snuBlue,
  ghost: color.blue600,
  danger: color.danger,
  destructive: color.onPrimary,
  muted: color.ink,
};

// The touch area of an `md` button reaches the design system's minimum without growing the button.
const MD_HEIGHT = 40;
// The AI input's height for one line (`AI_INPUT.height` of the main screen's layout).
const BAR_HEIGHT = 50;
const MD_HIT_SLOP = (sizes.touchMin - MD_HEIGHT) / 2;
const ICON_ALONE = 20;

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  centred = false,
  icon,
  disabled = false,
  busy = false,
  onPress,
  label,
  testID,
}: ButtonProps): ReactElement {
  const labelColor = disabled ? color.inkMuted : LABEL_COLOR[variant];
  const alone = children === undefined;
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      hitSlop={size === 'md' || size === 'cell' ? MD_HIT_SLOP : undefined}
      onPress={onPress}
      testID={testID}
      style={({ pressed }): StyleProp<ViewStyle> => [
        styles.base,
        styles[size],
        full ? styles.full : styles.hug,
        alone && styles.alone,
        centred && !full && styles.centred,
        styles[variant],
        pressed && pressedStyles[variant],
        disabled && styles.disabled,
      ]}
    >
      {busy ? (
        <WaitingDots label={`${label ?? children ?? ''} · 보는 중`} tint={labelColor} />
      ) : (
        <>
          {icon === undefined ? null : (
            <Icon color={labelColor} name={icon} size={alone ? ICON_ALONE : size === 'md' ? 18 : 20} />
          )}
          {alone ? null : <Words color={labelColor} size={size} words={children} />}
        </>
      )}
    </Pressable>
  );
}

// A button's words, on one line in a `cell`, else wrapping within the button.
function Words({ words, size, color: tint }: { words: string; size: Size; color: string }): ReactElement {
  return (
    <Text
      numberOfLines={size === 'cell' ? 1 : undefined}
      style={[size === 'md' || size === 'cell' ? styles.label : styles.labelLg, styles.words, { color: tint }]}
    >
      {words}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  // Heights are the least: words that do not fit on a line wrap, and the button grows to hold them (P06 ticket 59).
  md: { minHeight: MD_HEIGHT, paddingHorizontal: space[4], paddingVertical: space[1] },
  cell: { minHeight: MD_HEIGHT, paddingHorizontal: space[2], paddingVertical: space[1] },
  lg: { minHeight: sizes.button, paddingHorizontal: space[5], paddingVertical: space[2] },
  bar: { minHeight: BAR_HEIGHT, paddingHorizontal: space[5], paddingVertical: space[2], borderRadius: radius.full },
  full: { alignSelf: 'stretch' },
  hug: { alignSelf: 'flex-start' },
  alone: { width: MD_HEIGHT, paddingHorizontal: 0 },
  centred: { alignSelf: 'center' },
  primary: { backgroundColor: color.snuBlue },
  secondary: { backgroundColor: color.surface, borderColor: color.borderStrong },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: color.surface, borderColor: color.danger },
  destructive: { backgroundColor: color.danger },
  muted: { backgroundColor: color.fillMuted },
  disabled: { backgroundColor: color.surfaceSunken, borderColor: 'transparent' },
  label: { ...text.label },
  labelLg: { ...text.bodyLg, fontFamily: font.semiBold },
  // A button's words are never cut with "…": they wrap within the button, centred.
  words: { flexShrink: 1, textAlign: 'center' },
});

// Pressed: a fill darkens, and a ground is tinted.
const pressedStyles = StyleSheet.create({
  primary: { backgroundColor: color.snuBluePressed },
  secondary: { backgroundColor: color.blue50 },
  ghost: { backgroundColor: color.blue50 },
  danger: { backgroundColor: color.dangerSoft },
  destructive: { opacity: 0.85 },
  muted: { backgroundColor: color.surfaceSunken },
});
