/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import Reanimated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { color, radius, space, text } from '@/design-system';
import type { Level } from './card-levels';

export const CLOSE_HINT = '놓으면 지도 화면으로 돌아가요';

// How long the card takes to reach a step, or to come back (P04 ticket 52).
export const MOTION_MS = 220;

// The answer sheet's steps, low, middle, and high (`card-levels.ts`), and under low the answer closed (P04 tickets 12
// and 61).
export interface Raising {
  level: Level;
  setLevel: (level: Level) => void;
  // Closes the answer as ✕ does: one more drag down from low, or a fling. Left out, none.
  close?: () => void;
  // 1 while the card is dragged past the close point, else 0. Left out, the card keeps its own.
  past?: SharedValue<number>;
}

// Where "놓으면 지도 화면으로 돌아가요" stands, from the stage's bottom: just above the card's top edge, following the card
// down as it is dragged, and stopping just above the AI input, whose room the card keeps (`barRoom`), so that it is
// never behind the input or below the screen (P04 ticket 29). `maxDrop` is how far it follows.
export const HINT_GAP = space[3];

export function closeHintPlace(cardHeight: number, barRoom: number): { bottom: number; maxDrop: number } {
  return { bottom: cardHeight + HINT_GAP, maxDrop: Math.max(0, cardHeight - barRoom) };
}

interface HintPlace {
  drop: SharedValue<number>;
  cardHeight: number;
  barRoom: number;
}

// The hint while letting go would close the answer, moved down with the card by `drop` as far as `maxDrop`. It stands
// there from the card's start and only shows while `past` is 1, on the UI thread: its coming is no commit of React's,
// and any commit mid-drag drew the card where it stood frames before, a step back up under the finger (P06 ticket 118,
// recorded on the emulator). A screen reader never reads it, as it stands there unseen too.
export function PastHint({ drop, past, cardHeight, barRoom }: HintPlace & { past: SharedValue<number> }): ReactElement {
  const { bottom, maxDrop } = closeHintPlace(cardHeight, barRoom);
  const down = useAnimatedStyle(() => ({
    opacity: past.value,
    transform: [{ translateY: Math.min(Math.max(drop.value, 0), maxDrop) }],
  }));
  return (
    <Reanimated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.hint, { bottom }, down]}
      testID="answer-close-hint"
    >
      <Text style={styles.hintWords}>{CLOSE_HINT}</Text>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  hint: {
    position: 'absolute',
    alignSelf: 'center',
    pointerEvents: 'none',
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    backgroundColor: color.ink,
  },
  hintWords: { ...text.label, color: color.surface },
});
