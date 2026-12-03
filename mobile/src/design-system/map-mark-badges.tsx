/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { RoundGlyph } from './round-number';
import { color, font, mapMark, radius } from './tokens';

// A person's glyph badge: `add` a "+" (a press adds the person), `accepted` a "✓", `waiting` a "?".
export type MarkGlyphBadge = 'add' | 'accepted' | 'waiting';

export interface MarkSignals {
  // Something new, or an invitation waiting for the User's answer: the red dot.
  dot?: boolean;
  glyph?: MarkGlyphBadge;
  count?: number;
}

const GLYPH: Record<MarkGlyphBadge, { words: string; ground: string }> = {
  add: { words: '+', ground: color.snuBlue },
  accepted: { words: '✓', ground: color.friend },
  waiting: { words: '?', ground: color.inkMuted },
};

const { badge } = mapMark;

// A count above 9 is "9+": each count drawn is a picture a native map keeps (P06-132).
export function countWords(count: number): string {
  return count > 9 ? '9+' : String(count);
}

// A badge's test id: under its mark's, else `mark-dot`, `mark-badge` or `mark-count`.
function partOf(testID: string | undefined, part: string): string {
  return testID === undefined ? `mark-${part}` : `${testID}:${part}`;
}

// Where the red dot stands on a shape whose upper right corner is rounded by `round`: its centre on the outline, half
// over the edge (P06-205). A mark's own corner keeps `badge.dot.inset`.
function dotOn(round: number): { top: number; right: number } {
  const inset = (1 - Math.SQRT1_2) * round - badge.dot.side / 2;
  return { top: inset, right: inset };
}

// The signals on a mark or a pill (P06-128), one part at fixed corners of its inside: the red dot or a glyph badge at
// the upper right, the count, a dark pill, at the lower right. A glyph badge takes the upper right before the dot.
export function MarkBadges({
  dot = false,
  glyph,
  count = 0,
  round,
  testID,
}: MarkSignals & { round?: number; testID?: string }): ReactElement {
  return (
    <>
      {glyph === undefined ? null : (
        <View style={[styles.glyph, { backgroundColor: GLYPH[glyph].ground }]} testID={partOf(testID, 'badge')}>
          <RoundGlyph height={badge.glyph.side - 2 * badge.edge} style={styles.glyphText}>
            {GLYPH[glyph].words}
          </RoundGlyph>
        </View>
      )}
      {dot && glyph === undefined ? (
        <View style={[styles.dot, round !== undefined && dotOn(round)]} testID={partOf(testID, 'dot')} />
      ) : null}
      {count > 0 ? (
        <View style={styles.count} testID={partOf(testID, 'count')}>
          <RoundGlyph height={badge.count.height - 2 * badge.count.edge} style={styles.countText}>
            {countWords(count)}
          </RoundGlyph>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: badge.dot.inset,
    right: badge.dot.inset,
    width: badge.dot.side,
    height: badge.dot.side,
    borderRadius: radius.full,
    borderWidth: badge.edge,
    borderColor: color.surface,
    backgroundColor: color.danger,
  },
  glyph: {
    position: 'absolute',
    top: badge.glyph.inset,
    right: badge.glyph.inset,
    alignItems: 'center',
    justifyContent: 'center',
    width: badge.glyph.side,
    height: badge.glyph.side,
    borderRadius: radius.full,
    borderWidth: badge.edge,
    borderColor: color.surface,
  },
  glyphText: { fontFamily: font.bold, fontSize: badge.glyph.text, color: color.onPrimary },
  count: {
    position: 'absolute',
    bottom: badge.count.bottom,
    right: badge.count.right,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: badge.count.minWidth,
    height: badge.count.height,
    paddingHorizontal: badge.count.padding,
    borderRadius: radius.full,
    borderWidth: badge.count.edge,
    borderColor: color.surface,
    backgroundColor: color.ink,
    boxShadow: badge.shadow,
  },
  countText: { fontFamily: font.bold, fontSize: badge.count.text, color: color.onPrimary },
});
