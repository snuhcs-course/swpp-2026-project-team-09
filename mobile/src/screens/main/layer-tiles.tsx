/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, type IconName } from '@/design-system';

export interface Toggle {
  label: string;
  icon: IconName;
  tint: string;
  on: boolean;
  onPress: () => void;
  // The shuttle while it is not in service: the off tile's grey ground and the words 운행 종료, its icon and words in
  // its own colour while the layer is on. Left out, false.
  notRunning?: boolean;
  // A change on its way: the tile takes no second press.
  busy?: boolean;
}

// A layer's tile of the 편의기능 stack: filled with its colour and ON while the layer is on.
export function LayerToggle({
  label,
  icon,
  tint,
  on,
  onPress,
  notRunning = false,
  busy = false,
}: Toggle): ReactElement {
  const filled = on && !notRunning;
  const ink = filled ? color.onPrimary : on ? tint : color.inkMuted;
  const state = notRunning ? NOT_RUNNING : on ? 'ON' : 'OFF';
  return (
    <Pressable
      accessibilityLabel={`${label} ${on ? '끄기' : '켜기'}${notRunning ? ` · ${NOT_RUNNING}` : ''}`}
      accessibilityRole="togglebutton"
      // Every key set, false too: Android keeps a key that is only left out, and read the tile busy and disabled after
      // its change had ended (the emulator, PR 951).
      accessibilityState={{ checked: on, busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={[styles.tile, { backgroundColor: filled ? tint : color.surfaceSubtle }]}
    >
      <Icon color={ink} name={icon} size={22} />
      <Text style={[styles.label, { color: ink }]}>{label}</Text>
      <Text style={[styles.state, { color: ink }, !on && styles.stateOff]}>{state}</Text>
    </Pressable>
  );
}

const NOT_RUNNING = '운행 종료';

const TILE = { width: 60, height: 64 } as const;

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    width: TILE.width,
    height: TILE.height,
    borderRadius: 14,
  },
  label: { fontFamily: font.semiBold, fontSize: 11, lineHeight: 14 },
  state: { fontFamily: font.bold, fontSize: 9, lineHeight: 12, letterSpacing: 0.54, opacity: 0.9 },
  stateOff: { opacity: 0.7 },
});
