/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { color, radius } from './tokens';

interface MapMarkBadgeProps {
  // A pin stands on its tip, so its box grows at the sides and the top; a dot sits on its middle and grows at every
  // side. Either way the point it stands on stays where it was.
  form: 'dot' | 'pin';
  // Something newly posted for the User (`fresh`) or waiting for the User's answer, a received invitation (`asks`):
  // either is a red dot at the upper right, with no glyph, in the red of 오늘's count (A04 ticket 22). Its halo is drawn
  // over the map apart (`AskingHalo`).
  fresh?: boolean;
  asks?: boolean;
  // A pin whose count stands at its upper right: the dot keeps the count readable at the upper left.
  counted?: boolean;
  // Drawn faint: shown for want of anything the User watches.
  faded?: boolean;
  // A tag with its name in it: faded less, so that the name stays readable over the map's own words.
  named?: boolean;
  children: ReactNode;
}

const DOT = 13;
// Its centre on the outline at the upper right, at 45 degrees on a 32 dp round or a pill's round end: that point lies
// this much inside the box's top and side.
const DOT_IN = 4;
// As the "+" of a person's marker: the box grows this much, so that the dot lies whole inside the box the picture is
// made from.
export const MAP_MARK_ROOM = 6;

// An interest mark around a place's pin or dot, or a group's, on the everyday map.
export function MapMarkBadge({
  form,
  fresh = false,
  asks = false,
  counted = false,
  faded = false,
  named = false,
  children,
}: MapMarkBadgeProps): ReactElement {
  const room = fresh || asks ? MAP_MARK_ROOM : 0;
  return (
    <View
      style={[
        styles.box,
        { paddingTop: room, paddingHorizontal: room, paddingBottom: form === 'dot' ? room : 0 },
        faded && (named ? styles.namedFaded : styles.faded),
      ]}
    >
      {children}
      {fresh || asks ? <View style={[styles.dot, counted && styles.leftDot]} testID="asks-dot" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'flex-start' },
  faded: { opacity: 0.5 },
  namedFaded: { opacity: 0.75 },
  dot: {
    position: 'absolute',
    top: DOT_IN,
    right: DOT_IN,
    width: DOT,
    height: DOT,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: color.onPrimary,
    backgroundColor: color.danger,
  },
  leftDot: { right: undefined, left: DOT_IN },
});
