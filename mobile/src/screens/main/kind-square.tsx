/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { type StyleProp, StyleSheet, type TextStyle, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, Icon, type IconName, kindTone, radius, space } from '@/design-system';
import { type ContextKind, readAsked } from '@/features/assistant/card-context';

// Each attached card's kind as the design system colours it: a 공부공간's, a 식당's (the meal's), a 행사's, a 파티's, a
// Quest's in the Quests' amber, a 새내기 가이드 item's in its rose, a shuttle stop's, and a building's in the plain grey.
const LOOK: Record<ContextKind, { ink: string; icon: IconName }> = {
  study: { ink: kindTone.study.ink, icon: kindTone.study.icon },
  dining: { ink: kindTone.meal.ink, icon: kindTone.meal.icon },
  event: { ink: kindTone.event.ink, icon: kindTone.event.icon },
  party: { ink: kindTone.party.ink, icon: kindTone.party.icon },
  quest: { ink: color.quest, icon: 'flag' },
  guide: { ink: kindTone.guide.ink, icon: kindTone.guide.icon },
  stop: { ink: kindTone.shuttle.ink, icon: kindTone.shuttle.icon },
  building: { ink: color.inkMuted, icon: 'pin' },
};

// A kind's colour and icon, as the examples over the keyboard draw them while a card is attached.
export function kindLook(kind: ContextKind): { tint: string; icon: IconName } {
  return { tint: LOOK[kind].ink, icon: LOOK[kind].icon };
}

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

// A question on one line as the screen shows it: the kind's square before the User's own words when they asked about a
// card, as the answer's caption and the list of questions draw it.
export function AskedLine({ asked, style }: { asked: string; style: StyleProp<TextStyle> }): ReactElement {
  const { kind, words } = readAsked(asked);
  return (
    <View style={styles.line}>
      {kind === null ? null : <KindSquare kind={kind} />}
      <Text numberOfLines={1} style={[style, styles.lineWords]}>
        {words}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  lineWords: { flexShrink: 1 },
  square: {
    alignItems: 'center',
    justifyContent: 'center',
    width: SQUARE,
    height: SQUARE,
    borderRadius: radius.sm,
  },
});
