/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { color, Icon, type IconName, kindTone, radius } from '@/design-system';
import type { ContextKind } from '@/features/assistant/card-context';

// Each attached card's kind as the design system colours it: a 공부공간's, a 식당's (the meal's), a 행사's, a 파티's, a
// shuttle stop's, and a building's in the plain grey.
const LOOK: Record<ContextKind, { ink: string; icon: IconName }> = {
  study: { ink: kindTone.study.ink, icon: kindTone.study.icon },
  dining: { ink: kindTone.meal.ink, icon: kindTone.meal.icon },
  event: { ink: kindTone.event.ink, icon: kindTone.event.icon },
  party: { ink: kindTone.party.ink, icon: kindTone.party.icon },
  stop: { ink: kindTone.shuttle.ink, icon: kindTone.shuttle.icon },
  building: { ink: color.inkMuted, icon: 'pin' },
};

const SQUARE = 16;
const GLYPH = 11;

// The kind's small coloured square, with its icon in white: before the words of a question asked about a card, in
// place of the card's name and the words in front of the User's (P06 ticket 85).
export function KindSquare({ kind }: { kind: ContextKind }): ReactElement {
  return (
    <View style={[styles.square, { backgroundColor: LOOK[kind].ink }]} testID={`kind-square-${kind}`}>
      <Icon color={color.onPrimary} name={LOOK[kind].icon} size={GLYPH} />
    </View>
  );
}

const styles = StyleSheet.create({
  square: {
    alignItems: 'center',
    justifyContent: 'center',
    width: SQUARE,
    height: SQUARE,
    borderRadius: radius.sm,
  },
});
