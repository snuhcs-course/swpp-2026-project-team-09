/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ComponentProps, ReactElement } from 'react';
import { Text as NativeText, PixelRatio, Platform, StyleSheet, useWindowDimensions } from 'react-native';

// The most the phone's own font size scales the app's words (P06 ticket 76): above it the rows, columns and numbers
// the screens were drawn for would wrap or be cut. Text set below the cap follows the phone as before.
export const MAX_FONT_SCALE = 1.3;

// The phone's font scale as the app's words follow it, at most `MAX_FONT_SCALE`: what a width that holds words, such as
// a column of times, is multiplied by so that the words keep to one line.
export function useFontScale(): number {
  return Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE);
}

// The app's one Text: React Native's, its scaling capped at `MAX_FONT_SCALE`. Every screen takes it from here (a lint
// rule forbids `Text` from 'react-native' elsewhere); a Text that sets its own scaling, such as a seat number drawn to
// a fixed size, keeps it, line height and all.
export function Text({ style, ...props }: ComponentProps<typeof NativeText>): ReactElement {
  const capped = props.allowFontScaling === false ? style : lineAtCap(style);
  return <NativeText maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} style={capped} />;
}

type TextStyleProp = ComponentProps<typeof NativeText>['style'];

// On Android `maxFontSizeMultiplier` caps the letters but not their line height, which React Native 0.86 scales by the
// phone's whole scale (PR 816's review). Past the cap the line height is given so that, scaled, it is the cap's.
function lineAtCap(style: TextStyleProp): TextStyleProp {
  const scale = PixelRatio.getFontScale();
  if (Platform.OS !== 'android' || scale <= MAX_FONT_SCALE) {
    return style;
  }
  // `flatten` gives undefined for no style, which its type does not say.
  const lineHeight = (StyleSheet.flatten(style) as { lineHeight?: number } | undefined)?.lineHeight;
  return lineHeight === undefined ? style : [style, { lineHeight: (lineHeight * MAX_FONT_SCALE) / scale }];
}
