/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Tutorial } from '@/api/tutorial-types';
import type { GuidePosition } from '@/features/tutorial/guide';

// The quest whose guide is on the map, and where the User is in it.
export interface GuideView extends GuidePosition {
  key: string;
}

export interface TutorialGuideFlow {
  guide: GuideView | null;
  // A row of the list: the guide from its start, before a kind is chosen.
  openGuide: (key: string) => void;
  // ✕.
  closeGuide: () => void;
  // ‹ of the bar: back to the list, on the quest's category.
  backToList: () => void;
  // A kind of the choice; null chooses again (the kind's chip in the bar).
  chooseKind: (kind: string | null) => void;
  // A tab.
  goToStep: (step: number) => void;
  // A spot's chip or its pin.
  pickSpot: (spot: number) => void;
}

// `onList` opens the list on a quest's category, or on the first one for a quest without one.
export function useGuideFlow(
  tutorial: Tutorial | undefined,
  onList: (category: string | null) => void,
): TutorialGuideFlow {
  const [guide, setGuide] = useState<GuideView | null>(null);
  const openGuide = useCallback((key: string) => {
    setGuide({ key, kind: null, step: 0, spot: 0 });
  }, []);
  const closeGuide = useCallback(() => {
    setGuide(null);
  }, []);
  const quest = guide === null ? undefined : tutorial?.quests.find(({ key }) => key === guide.key);
  return {
    guide,
    openGuide,
    closeGuide,
    backToList: () => {
      setGuide(null);
      onList(quest?.category ?? null);
    },
    chooseKind: (kind) => {
      setGuide((shown) => (shown === null ? shown : { ...shown, kind, step: 0, spot: 0 }));
    },
    goToStep: (step) => {
      setGuide((shown) => (shown === null ? shown : { ...shown, step, spot: 0 }));
    },
    pickSpot: (spot) => {
      setGuide((shown) => (shown === null ? shown : { ...shown, spot }));
    },
  };
}

// Closes the 파티 scenes a guide opens over: one's own, and a recruiting one without bringing its answer back.
export function closeScenes(
  own: { shown: boolean; close: () => void },
  recruiting: { shown: boolean; dismiss: () => void },
): void {
  if (own.shown) {
    own.close();
  }
  if (recruiting.shown) {
    recruiting.dismiss();
  }
}

// A guide gives way to what opens over the map while it is open: a selected card (a tapped 파티 or invitation push),
// an invitation's or a made Quest's card, or the answer frame. The guide closes, so that its sheet never stays over a
// map that draws something else. What was already there when the guide opened, such as a 파티's scene, closes instead
// (`closeUnder`): 내 정보's 새내기 가이드 opens the list over it (#854's review).
export function useGuideGivesWay(
  open: boolean,
  otherOpen: boolean,
  closeGuide: () => void,
  closeUnder?: () => void,
): void {
  const close = useEffectEvent(closeGuide);
  const clearUnder = useEffectEvent(() => {
    closeUnder?.();
  });
  const was = useRef({ open, otherOpen });
  useEffect(() => {
    const before = was.current;
    was.current = { open, otherOpen };
    if (open && !before.open) {
      if (otherOpen) {
        clearUnder();
      }
    } else if (open && otherOpen && !before.otherOpen) {
      close();
    }
  }, [open, otherOpen]);
}
