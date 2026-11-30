/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { TimeBand } from '@/api/assistant-types';
import { color, text } from '@/design-system';

// A time set by hand that runs into the User's own items (P01 ticket 50): one slightly see-through line under the bar,
// the main server's words, "수업에 10분 늦어요", with no button. Hidden while the band is moved, until the new answer
// says it: the app reckons no overlap of its own.
export function OverlapLine({
  overlap,
  moving,
}: {
  overlap: TimeBand['overlap'];
  moving: boolean;
}): ReactElement | null {
  if (overlap === undefined || moving) {
    return null;
  }
  return (
    <Text numberOfLines={1} style={styles.line} testID="time-card-overlap">
      {overlap.text}
    </Text>
  );
}

const styles = StyleSheet.create({
  line: { ...text.caption, color: color.warning, opacity: 0.85 },
});
