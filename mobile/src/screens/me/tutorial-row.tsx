/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { tutorialQuery } from '@/api/queries';
import { color, Icon, ListRow, RowCard } from '@/design-system';
import { LIST_ADDRESS } from '../main/tutorial/use-asked-list';

// The 새내기 가이드 row of 내 정보, for every User whatever the map's pill does (P06 ticket 76): one row like the
// screen's others, its name and ›, the whole row pressed (the user's phone check of 2026-11-30); it goes to the map
// and opens the list. It shows nothing of the content, but reads it, so that opening 내 정보 asks again for what the
// map could not read, and the pill comes.
export function TutorialRow(): ReactElement {
  useQuery(tutorialQuery);
  return (
    <RowCard>
      <ListRow
        label="새내기 가이드"
        leading={<Icon color={color.inkMuted} name="flag" size={20} />}
        onPress={() => {
          router.navigate(LIST_ADDRESS);
        }}
        title="새내기 가이드"
        trailing={<Icon color={color.inkMuted} name="chevronRight" size={16} />}
      />
    </RowCard>
  );
}
