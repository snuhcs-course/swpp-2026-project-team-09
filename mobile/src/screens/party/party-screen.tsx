/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-23  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { FloatingActionArea, SegmentedTabs } from '@/design-system';
import { usePartyCounts } from '@/features/party/use-party';
import { TourAnchor, useTourAnchor } from '@/features/tour/anchors';
import { useTabTour } from '@/features/tour/use-tab-tours';
import { TabSwipe } from '@/navigation/tab-swipe';
import { TabScreen, type TabSearch } from '../shell/tab-screen';
import { FindTab } from './find-tab';
import { InvitesTab } from './invites-tab';
import { MineTab } from './mine-tab';

export type PartyTab = 'find' | 'mine' | 'invites';

const TABS: readonly PartyTab[] = ['find', 'mine', 'invites'];

interface PartyScreenProps {
  tab: PartyTab;
  onTab: (tab: PartyTab) => void;
}

// The app bar's search: its words, or null while the title shows, and the move to another tab, which closes it.
function usePartySearch(
  tab: PartyTab,
  onTab: (tab: PartyTab) => void,
): { search: TabSearch; toTab: (tab: PartyTab) => void } {
  const [words, setWords] = useState<string | null>(null);
  return {
    search: {
      label: '파티 검색',
      field: '파티 검색어',
      placeholder: '파티 검색',
      words,
      onWords: (next) => {
        if (next !== null && tab !== 'find') {
          onTab('find');
        }
        setWords(next);
      },
    },
    toTab: (next) => {
      if (next !== 'find') {
        setWords(null);
      }
      onTab(next);
    },
  };
}

// The 파티 tab, the `Party` frame: 찾기, 내 파티 and 초대 under its app bar. Its search, in the app bar as 행사's,
// narrows 찾기 within the board chosen; opened from 내 파티 or 초대 it goes to 찾기, and leaving 찾기 closes it. 파티
// 만들기 floats over its three tabs (P06 ticket 52).
export function PartyScreen({ tab, onTab }: PartyScreenProps): ReactElement {
  const counts = usePartyCounts();
  const { search, toTab } = usePartySearch(tab, onTab);
  const write = useTourAnchor('party.write');
  useTabTour('party');
  return (
    <TabScreen search={search} title="파티">
      <FloatingActionArea
        anchor={write}
        icon="pencil"
        label="파티 만들기"
        onPress={() => {
          router.push('/party-form');
        }}
      >
        <TabSwipe onTab={toTab} tab={tab} tabs={TABS} testID="party-tab-swipe">
          <TourAnchor name="party.tabs">
            <SegmentedTabs
              onSelect={toTab}
              segments={[
                { key: 'find', label: '찾기' },
                { key: 'mine', label: '내 파티', count: counts.mine },
                { key: 'invites', label: '초대', count: counts.invites, alert: true },
              ]}
              selected={tab}
            />
          </TourAnchor>
          {tab === 'find' ? <FindTab search={search.words} /> : null}
          {tab === 'mine' ? <MineTab /> : null}
          {tab === 'invites' ? <InvitesTab /> : null}
        </TabSwipe>
      </FloatingActionArea>
    </TabScreen>
  );
}
