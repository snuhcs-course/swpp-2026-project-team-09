/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { color, MapChip, type MapChipLook } from '@/design-system';
import { INTERESTS_HINT } from '../layout';

export const INTERESTS_HINT_WORDS = '관심을 맡기면 맞는 행사를 알려 드려요';

const LOOK: MapChipLook = { ground: null, line: color.blue100, words: color.snuBlue, pressed: color.blue50 };

// The line over the input for a User of the first run who watches no interest (P05 ticket 09): it opens the
// interests card again. It stands at the left above the row of buttons or in its place, and above the tutorial's
// pill when that is shown. A map chip of glass with a blue line (P06-208).
export function InterestsHint({ bottom, onPress }: { bottom: number; onPress: () => void }): ReactElement {
  return (
    <MapChip
      lead={{ icon: 'bell', color: color.snuBlue }}
      look={LOOK}
      onPress={onPress}
      place={[styles.place, { bottom }]}
      words={INTERESTS_HINT_WORDS}
    />
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: INTERESTS_HINT.left },
});
