/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ComponentProps, ReactElement } from 'react';
import { Text as NativeText, useWindowDimensions } from 'react-native';

// The most the phone's own font size scales the app's words (P06 ticket 73): above it the rows, columns and numbers
// the screens were drawn for would wrap or be cut. Text set below the cap follows the phone as before.
export const MAX_FONT_SCALE = 1.3;

// The phone's font scale as the app's words follow it, at most `MAX_FONT_SCALE`: what a width that holds words, such as
// a column of times, is multiplied by so that the words keep to one line.
export function useFontScale(): number {
  return Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE);
}

// The app's one Text: React Native's, its scaling capped at `MAX_FONT_SCALE`. Every screen takes it from here (a lint
// rule forbids `Text` from 'react-native' elsewhere); a Text that sets its own scaling, such as a seat number drawn to
// a fixed size, keeps it.
export function Text(props: ComponentProps<typeof NativeText>): ReactElement {
  return <NativeText maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
}
