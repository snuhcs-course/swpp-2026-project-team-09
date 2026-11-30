/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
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
}

// A layer's tile of the 편의기능 stack: filled with its colour and ON while the layer is on.
export function LayerToggle({ label, icon, tint, on, onPress }: Toggle): ReactElement {
  const ink = on ? color.onPrimary : color.inkMuted;
  return (
    <Pressable
      accessibilityLabel={`${label} ${on ? '끄기' : '켜기'}`}
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[styles.tile, { backgroundColor: on ? tint : color.surfaceSubtle }]}
    >
      <Icon color={ink} name={icon} size={22} />
      <Text style={[styles.label, { color: ink }]}>{label}</Text>
      <Text style={[styles.state, { color: ink }, !on && styles.stateOff]}>{on ? 'ON' : 'OFF'}</Text>
    </Pressable>
  );
}

// The 새내기 가이드's tile at the stack's top (P06 ticket 124): it opens the guide's list rather than turning a layer on,
// so it says 열기 and is outlined in navy instead of filled.
export function GuideTile({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel="가이드 열기"
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.tile, styles.guide]}
    >
      <Icon color={color.snuBlue} name="compass" size={22} />
      <Text style={[styles.label, styles.guideInk]}>가이드</Text>
      <Text style={[styles.state, styles.guideInk]}>열기</Text>
    </Pressable>
  );
}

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
  guide: { backgroundColor: color.surface, boxShadow: `inset 0 0 0 1.5px ${color.snuBlue}` },
  guideInk: { color: color.snuBlue },
  label: { fontFamily: font.semiBold, fontSize: 11, lineHeight: 14 },
  state: { fontFamily: font.bold, fontSize: 9, lineHeight: 12, letterSpacing: 0.54, opacity: 0.9 },
  stateOff: { opacity: 0.7 },
});
