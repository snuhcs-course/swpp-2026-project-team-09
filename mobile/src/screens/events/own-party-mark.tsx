/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Badge, color, font, text } from '@/design-system';
import type { RecruitRowView } from '@/features/events/adapter';

// A 파티's badge and fill, "내 파티 1/4명", as a row of 파티 찾기/모집 draws them; `after` follows the fill, as
// 관련 행사 고르기's "· 열기".
export function OwnPartyMark({
  mark,
  after,
}: {
  mark: Pick<RecruitRowView, 'badge' | 'fill'>;
  after?: string;
}): ReactElement {
  return (
    <View style={styles.mark}>
      <Badge icon={false} tone={mark.badge.kind === 'leader' ? 'neutral' : 'friend'}>
        {mark.badge.label}
      </Badge>
      <Text style={styles.fill}>{mark.fill}</Text>
      {after === undefined ? null : <Text style={styles.after}>{after}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fill: { ...text.caption, fontFamily: font.semiBold, color: color.party },
  after: { ...text.caption, color: color.inkMuted },
});
