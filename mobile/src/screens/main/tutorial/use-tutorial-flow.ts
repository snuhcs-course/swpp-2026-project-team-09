/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useState } from 'react';
import { type TutorialRead, useBringPillBack, useHidePill, useTutorial } from '@/features/tutorial/use-tutorial';
import { type TutorialGuideFlow, useGuideFlow } from './use-guide-flow';

// The 새내기 가이드's list: one Tutorial Category's quests; null is the first category.
export interface ShownList {
  category: string | null;
  // The item whose mark was pressed on the map: its mark has its label and its row is highlighted (P06 ticket 119).
  chosen?: string | null;
}

export interface TutorialFlow extends TutorialGuideFlow, TutorialRead {
  list: ShownList | null;
  // The key of the quest whose window is open, for a quest without a guide.
  sheet: string | null;
  // The map's pill, and 보기 of 내 정보: the list, on the first category.
  openList: () => void;
  // A category's tab, which lets the chosen item go.
  showCategory: (category: string) => void;
  // A mark of the list pressed on the map.
  chooseItem: (key: string) => void;
  closeList: () => void;
  // Closes the guide and the list, as what comes over the map takes it.
  closeAll: () => void;
  // A row of the list: the quest's guide, or its window without one.
  openQuest: (key: string) => void;
  closeSheet: () => void;
  // The pill's ✕, and for a few seconds after it the line that says where to see the guide again.
  hidePill: () => void;
  hiding: boolean;
  away: boolean;
  // 내 정보's 보기 puts the pill back (P06 ticket 94).
  bringPillBack: () => void;
}

// A row of the list: the quest's guide, or its window without one; the list closes.
function openQuestOf(
  tutorial: TutorialRead['tutorial'],
  key: string,
  to: { setList: (list: null) => void; setSheet: (key: string) => void; openGuide: (key: string) => void },
): void {
  const quest = tutorial?.quests.find((one) => one.key === key);
  if (quest === undefined) {
    return;
  }
  to.setList(null);
  if (quest.guide === undefined) {
    to.setSheet(key);
  } else {
    to.openGuide(key);
  }
}

export function useTutorialFlow(): TutorialFlow {
  const read = useTutorial();
  const { tutorial, retry } = read;
  const pill = useHidePill();
  const bringPillBack = useBringPillBack();
  const [list, setList] = useState<ShownList | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const openList = (): void => {
    setList({ category: null });
    // A read that failed is asked again, rather than shown as it failed.
    if (tutorial === undefined) {
      retry();
    }
  };
  const showCategory = useCallback((category: string) => {
    setList((shown) => (shown === null ? shown : { category }));
  }, []);
  const chooseItem = useCallback((key: string) => {
    setList((shown) => (shown === null ? shown : { ...shown, chosen: key }));
  }, []);
  const closeList = useCallback(() => {
    setList(null);
  }, []);
  const closeSheet = useCallback(() => {
    setSheet(null);
  }, []);
  const guide = useGuideFlow(tutorial, (category) => {
    setList({ category });
  });
  return {
    ...read,
    ...pill,
    bringPillBack,
    ...guide,
    list,
    sheet,
    openList,
    showCategory,
    chooseItem,
    closeList,
    closeAll: () => {
      guide.closeGuide();
      closeList();
    },
    openQuest: (key) => {
      openQuestOf(tutorial, key, { setList, setSheet, openGuide: guide.openGuide });
    },
    closeSheet,
  };
}
