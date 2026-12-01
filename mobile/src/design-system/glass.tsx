/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-25  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactElement, ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { glass } from './tokens';

// The glass layer's levels, from the outside in. What takes each is in the README's § Design system, Glass layer.
export type GlassLevel = 'panel' | 'screen' | 'inner' | 'field' | 'mapChip' | 'darkChip';

export const GLASS_LEVELS: readonly GlassLevel[] = ['panel', 'screen', 'inner', 'field', 'mapChip', 'darkChip'];

interface GlassProps extends Omit<ViewProps, 'style' | 'children'> {
  level: GlassLevel;
  // The caller's layout: size, padding, radius, how the children are laid out. The surface's colours, shadow and the
  // map chip's rim are the level's and win over the caller's.
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

// A see-through surface at a named level, for what the Assistant draws over the map. A caller gives a level and never
// a colour.
//
// A panel, and a whole screen, blurs what is behind it where the phone can blur the map: iOS 26 and later, with the system's Liquid Glass,
// which blurs as the screen is composed, and no white of its own over it. Android cannot blur the Kakao map, which
// draws on a GL surface of its own that a view's blur never sees (A04-03), nor can iOS before 26; there the panel is a
// dense white with no blur.
export function Glass({ level, style, children, ...view }: GlassProps): ReactElement {
  if ((level !== 'panel' && level !== 'screen') || !blurs()) {
    return (
      <View {...view} style={[style, surfaces[level]]}>
        {children}
      </View>
    );
  }
  const fill = [StyleSheet.absoluteFill, surfaces.through, cornersOf(style)];
  return (
    <View {...view} style={[style, surfaces.panelShadow]}>
      <GlassView glassEffectStyle="regular" style={fill} />
      <View style={[fill, surfaces.panelLine]} testID="glass-line" />
      {children}
    </View>
  );
}

// Whether the phone has Liquid Glass, and the API that draws it, which some betas of iOS 26 lack (`expo-glass-effect`
// says to ask both).
function blurs(): boolean {
  return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
}

// The caller's corners, so that the layers under a panel's children are rounded as the panel is, a bottom sheet's
// top corners alone included.
function cornersOf(style: StyleProp<ViewStyle>): ViewStyle {
  const {
    borderRadius,
    borderTopLeftRadius,
    borderTopRightRadius,
    borderBottomLeftRadius,
    borderBottomRightRadius,
    borderTopStartRadius,
    borderTopEndRadius,
    borderBottomStartRadius,
    borderBottomEndRadius,
  } = StyleSheet.flatten(style) ?? {};
  return {
    borderRadius,
    borderTopLeftRadius,
    borderTopRightRadius,
    borderBottomLeftRadius,
    borderBottomRightRadius,
    borderTopStartRadius,
    borderTopEndRadius,
    borderBottomStartRadius,
    borderBottomEndRadius,
  };
}

const surfaces = StyleSheet.create({
  panel: {
    backgroundColor: glass.panel.ground,
    boxShadow: `${glass.panel.shadow}, ${glass.line}`,
  },
  // A whole screen: a panel's look, denser where nothing blurs. It fills the screen, so it casts no shadow.
  screen: { backgroundColor: glass.screen.ground },
  // A blurred panel: the shadow on the panel, and the line on a layer over the blur, which would hide it if it were on
  // the panel itself.
  panelShadow: { backgroundColor: 'transparent', boxShadow: glass.panel.shadow },
  panelLine: { boxShadow: glass.line },
  // A layer under a panel's children: it never takes a touch.
  through: { pointerEvents: 'none' },
  inner: { backgroundColor: glass.inner.ground },
  field: { backgroundColor: glass.field.ground },
  mapChip: {
    backgroundColor: glass.mapChip.ground,
    borderWidth: 1,
    borderColor: glass.mapChip.rim,
    boxShadow: `${glass.mapChip.shadow}, ${glass.line}`,
  },
  darkChip: { backgroundColor: glass.darkChip.ground },
});

// The panel's surface as a style, for a surface over the map whose view cannot be wrapped in `Glass`, such as an
// animated or pressable one: the same white, line and shadow as a panel where nothing blurs (P06-170).
export const glassPanel = { backgroundColor: glass.panel.ground, boxShadow: `${glass.panel.shadow}, ${glass.line}` };
