/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { CardDetail, CardView } from '@/features/map/adapter';
import type { Selection } from '../use-selection';
import { useGuidePositions } from './guide-places';
import { questMakingOf } from './use-guide-quest';
import type { TutorialFlow } from './use-tutorial-flow';

// A 새내기 가이드 item's card on the everyday map (P06 ticket 169): [자세히 보기 | 퀘스트에 넣기], and 일정 보기 alone once
// the item is added; 자세히 보기 and 일정 보기 close the card and open the item's scene.
export interface GuideCard {
  cardOf: (card: CardView) => CardView;
  add: (key: string) => void;
  open: (key: string) => void;
  // What the card's 자세히 보기 does, for the guide's own detail; null for another card's.
  onDetail: (detail: CardDetail) => boolean;
}

export function useGuideCard(flow: TutorialFlow, selection: Pick<Selection, 'close'>): GuideCard {
  const positionOf = useGuidePositions(true);
  const { toQuests } = flow;
  const open = (key: string): void => {
    selection.close();
    flow.openQuest(key);
  };
  return {
    cardOf: (card) => {
      const key = card.guide?.key;
      if (card.kind !== 'guide' || key === undefined || !toQuests.added.has(key)) {
        return card;
      }
      const { detail: _detail, ...rest } = card;
      return { ...rest, primary: { label: '일정 보기', action: 'guide-open', key } };
    },
    add: (key) => {
      const quest = flow.tutorial?.quests.find((one) => one.key === key);
      if (quest?.guide === undefined || toQuests.adding !== null) {
        return;
      }
      const view = { key, kind: null, step: 0, spot: 0 };
      toQuests.add(key, questMakingOf({ quest, guide: quest.guide, view }, positionOf));
    },
    open,
    onDetail: (detail) => {
      if (detail.action !== 'guide') {
        return false;
      }
      open(detail.key);
      return true;
    },
  };
}
