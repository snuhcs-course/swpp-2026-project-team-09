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
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { useCallback, useEffect, useState } from 'react';
import { type TutorialRead, useHidePill, useTutorial } from '@/features/tutorial/use-tutorial';
import { noteGuide, useOpened } from '@/telemetry';
import { type GuideQuest, useGuideQuest } from './use-guide-quest';
import { type TutorialGuideFlow, useGuideFlow } from './use-guide-flow';

// The 새내기 가이드's list: one Tutorial Category's quests; null is the first category.
export interface ShownList {
  category: string | null;
}

export interface TutorialFlow extends TutorialGuideFlow, TutorialRead {
  list: ShownList | null;
  // The key of the quest whose window is open, for a quest without a guide.
  sheet: string | null;
  // The map's pill and the 편의기능 stack's 가이드 tile: the list, on the first category.
  openList: () => void;
  // A category's tab.
  showCategory: (category: string) => void;
  closeList: () => void;
  // Closes the guide and the list, as what comes over the map takes it.
  closeAll: () => void;
  // A row of the list: the quest's guide, or its window without one.
  openQuest: (key: string) => void;
  closeSheet: () => void;
  // The guide's layer off, by the chip's ✕ or the 편의기능 tile, and for a few seconds after it the line that says
  // where to turn it on again; and on, by the tile (P06 ticket 164).
  hidePill: () => void;
  showPill: () => void;
  hiding: boolean;
  away: boolean;
  // The layer is on, and with it the chip (`useHidePill`).
  layerOn: boolean;
  // 퀘스트에 넣기 of an item, one for its scene and its card on the map (P06 ticket 172).
  toQuests: GuideQuest;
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

// `guide_viewed` (P08 ticket 18): the list each time it opens, and a quest's guide or window each time another opens.
// A change of category, or of step in a guide, is the same view.
function useGuideViewed(listOpen: boolean, questKey: string | null): void {
  useOpened(listOpen, () => {
    noteGuide('list');
  });
  useEffect(() => {
    if (questKey !== null) {
      noteGuide(questKey);
    }
  }, [questKey]);
}

export function useTutorialFlow(): TutorialFlow {
  const read = useTutorial();
  const { tutorial, retry } = read;
  const pill = useHidePill(tutorial);
  const toQuests = useGuideQuest(tutorial?.quests);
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
  const closeList = useCallback(() => {
    setList(null);
  }, []);
  const closeSheet = useCallback(() => {
    setSheet(null);
  }, []);
  const guide = useGuideFlow(tutorial, (category) => {
    setList({ category });
  });
  useGuideViewed(list !== null, guide.guide?.key ?? sheet);
  return {
    ...read,
    ...pill,
    toQuests,
    ...guide,
    list,
    sheet,
    openList,
    showCategory,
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
