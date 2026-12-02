/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { kindTone, MapChip, type MapChipLook } from '@/design-system';
import { MADE_LINE } from './layout';

const LOOK: MapChipLook = {
  ground: null,
  line: kindTone.party.soft,
  words: kindTone.party.ink,
  pressed: kindTone.party.soft,
};

// The line over the input of a Quest made from a Plan, which says what its flag says and opens its card after
// inviting. It stands at the left above what else stands there over the AI input: a map chip of glass in the 파티's
// colours (P06-208).
export function MadeQuestLine({
  bottom,
  words,
  onPress,
}: {
  bottom: number;
  words: string;
  onPress: () => void;
}): ReactElement {
  return (
    <MapChip
      lead={{ icon: 'flag', color: kindTone.party.ink }}
      look={LOOK}
      onPress={onPress}
      place={[styles.place, { bottom }]}
      testID="made-quest-line"
      words={words}
    />
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: MADE_LINE.left },
});
