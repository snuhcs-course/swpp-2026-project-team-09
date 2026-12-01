/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { color, glassPanel, radius, space } from '@/design-system';
import { STRIP_SLOP, type TimeCardGrip } from './time-card-grip';

// The time card's grip and its strip, and the caret on its top edge (out of `time-bar.tsx` for its length), and the
// parts the strip of a step with no time card shares with it (`steps-strip.tsx`, P01 ticket 22).

// The gap over the grip's strip, which the folded height counts (`useFoldedHeight`).
export const STRIP_TOP = space[1];

// The caret's side: a square turned 45°, as the approved page draws it (15 there, 13 on the page before it).
const CARET = 15;

// The caret on the card's top edge, half over the card, at `at` (0–100) across the track's width, the card's padding
// left out as the steps card's is (P01 ticket 23). It is the card's own part, so it moves with the card.
export function Caret({ at }: { at: number }): ReactElement {
  const left: `${number}%` = `${at}%`;
  return (
    <View style={styles.caretRow}>
      <View style={[styles.caret, { left }]} testID="time-card-caret" />
    </View>
  );
}

// The card's face: its corners and the panel's glass, as every surface over the map (P06-170).
export const CARD_FACE = { borderRadius: radius.xl, ...glassPanel } as const;

// The grip's line in the middle of a strip.
export function GripLine(): ReactElement {
  return <View style={styles.grip} />;
}

// The bar's grip in its strip, the card's whole width at its bottom (the user's phone check), under a hairline that
// parts it from the card's content as the answer sheet's header is parted, left out when the card is tucked to the
// strip alone. A drag anywhere on the strip moves the card between tucked, its place, and open (`useTimeCardGrip`); a
// press opens it or folds it again, and a screen reader tucks it away or back.
export function Grip(p: {
  grip: TimeCardGrip;
  folded: boolean;
  onLayout: (event: LayoutChangeEvent) => void;
}): ReactElement {
  const { grip, folded } = p;
  return (
    <GestureDetector gesture={grip.pan}>
      <Pressable
        accessibilityActions={grip.actions}
        accessibilityLabel={`사람별 시간 ${folded ? '펼치기' : '접기'}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: !folded }}
        hitSlop={STRIP_SLOP}
        onAccessibilityAction={({ nativeEvent }) => {
          grip.onAction(nativeEvent.actionName);
        }}
        onLayout={p.onLayout}
        onPress={grip.toggle}
        style={styles.strip}
        testID="time-card-grip"
      >
        {grip.place === 'tucked' || grip.place === 'behind' ? null : (
          <View style={styles.rule} testID="time-card-rule" />
        )}
        <GripLine />
      </Pressable>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  // The card's whole width, its padding included, 20 high from the hairline to the card's edge (`TUCK_STRIP`).
  strip: { alignItems: 'center', marginTop: STRIP_TOP, marginHorizontal: -space[4], paddingVertical: space[2] },
  rule: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: color.border,
  },
  grip: { width: 36, height: 4, borderRadius: radius.full, backgroundColor: color.border },
  caretRow: {
    position: 'absolute',
    top: -CARET / 2,
    right: space[4],
    left: space[4],
    height: CARET,
    pointerEvents: 'none',
  },
  caret: {
    position: 'absolute',
    top: 0,
    width: CARET,
    height: CARET,
    marginLeft: -CARET / 2,
    borderRadius: 2,
    backgroundColor: glassPanel.backgroundColor,
    // The approved page's soft edge, so that the caret reads over a light map.
    boxShadow: '-2px -2px 3px rgba(20, 30, 60, 0.08)',
    transform: [{ rotate: '45deg' }],
  },
});
