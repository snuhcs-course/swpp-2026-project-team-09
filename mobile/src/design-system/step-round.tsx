/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { RoundNumber } from './round-number';
import { color, font, radius } from './tokens';

// Where a step stands: `ahead` navy, `now` the orange of the step under way or next, `over` grey once behind.
export type StepStand = 'ahead' | 'now' | 'over';

export const STEP_ROUND = 22;

const LOOKS = {
  ahead: { fill: color.snuBlue, ink: color.onPrimary },
  now: { fill: color.party, ink: color.onPrimary },
  over: { fill: color.surfaceSubtle, ink: color.inkFaint },
} as const;

// A step's number in its round, the one every list of a Quest's steps uses: the invitation card's and the room's
// (P06 ticket 90). Its look alone tells where the step stands.
export function StepRound({ number, stand = 'ahead' }: { number: number; stand?: StepStand }): ReactElement {
  const { fill, ink } = LOOKS[stand];
  return (
    <View style={[styles.round, { backgroundColor: fill }]} testID={`step-round-${stand}`}>
      <RoundNumber inside={STEP_ROUND} number={number} style={[styles.number, { color: ink }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // At least its size: never cut (the user's phone, 2026-11-28, P06 ticket 78).
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: STEP_ROUND,
    minHeight: STEP_ROUND,
    borderRadius: radius.full,
  },
  number: { fontFamily: font.bold, fontSize: 12 },
});
