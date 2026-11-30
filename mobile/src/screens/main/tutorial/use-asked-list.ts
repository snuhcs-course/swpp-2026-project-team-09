/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent } from 'react';
import type { ChatSheetControl } from '../chat-sheet';
import type { Selection } from '../use-selection';
import type { TutorialFlow } from './use-tutorial-flow';

// What 내 정보's 보기 asks of the map (P06 ticket 76): the 새내기 가이드's list, by the main screen's address. It also puts
// the map's pill back, if ✕ put it away (P06 ticket 94).
export const LIST_ADDRESS = { pathname: '/main', params: { tutorial: 'list' } } as const;

// Opens the list over the everyday map: what was open over it closes, or a guide opened from the list would give way
// to it at once (`useGuideGivesWay`).
export function useAskedList(
  {
    openList,
    closeGuide,
    closeSheet,
    bringPillBack,
    tutorial: read,
  }: Pick<TutorialFlow, 'openList' | 'closeGuide' | 'closeSheet' | 'bringPillBack' | 'tutorial'>,
  { close }: Pick<Selection, 'close'>,
  { framed, leaveFrame }: Pick<ChatSheetControl, 'framed' | 'leaveFrame'>,
): void {
  const { tutorial } = useLocalSearchParams<{ tutorial?: string }>();
  const open = useEffectEvent(() => {
    if (framed) {
      leaveFrame();
    }
    close();
    closeGuide();
    closeSheet();
    openList();
    // Only the pill ✕ put away: a User never offered the guide reads it without being offered it, and after a read
    // that failed the list says so and reads it again.
    if (read?.state === 'stopped') {
      bringPillBack();
    }
  });
  useEffect(() => {
    if (tutorial === 'list') {
      router.setParams({ tutorial: undefined });
      open();
    }
  }, [tutorial]);
}
