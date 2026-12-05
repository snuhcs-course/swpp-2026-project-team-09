/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { color, Icon, ListRow, RowCard } from '@/design-system';
import { useTour } from '@/features/tour/use-tour';

// "앱 둘러보기": the Tour (P09) from its first chapter, whether or not it was seen (HE H7).
export function TourRow(): ReactElement {
  const { replay } = useTour();
  return (
    <RowCard>
      <ListRow
        leading={<Icon color={color.inkMuted} name="info" size={20} />}
        onPress={replay}
        title="앱 둘러보기"
        trailing={<Icon color={color.inkMuted} name="chevronRight" size={16} />}
      />
    </RowCard>
  );
}
