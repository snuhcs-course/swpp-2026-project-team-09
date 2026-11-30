/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MapScene } from '@/api/assistant-types';
import type { RecruitingQuest } from '@/api/party-types';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import type { NextSubQuest } from '@/api/waiting-types';
import { placedSceneOf } from '@/features/party/party-scene';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { cardOpen } from './use-quest-scene';
import type { Selection } from './use-selection';

export interface RecruitingScene {
  // The scene of a recruiting 파티 is on screen, opened from a card of the Assistant's answer.
  shown: boolean;
  quest: ShownRecruitingQuest | null;
  scene: MapScene | null;
  step: number | null;
  showStep: (step: number) => void;
  // Opens the scene; `back` runs when it closes, which shows the answer it came from again.
  open: (quest: ShownRecruitingQuest, back: () => void) => void;
  close: () => void;
  // Closes it without bringing the answer back, as something else takes the map (PR 858's review).
  dismiss: () => void;
}

// A recruiting 파티's steps: all those ahead from a main server that sends them (P05 ticket 98), else the next one.
// In the order of their starts, those with none last (PR 858's review: the Quest's own order put an event before the
// 모이기 ahead of it).
export function recruitingStepsOf({
  steps,
  nextSubQuest,
}: Pick<RecruitingQuest, 'steps' | 'nextSubQuest'>): readonly NextSubQuest[] {
  return (steps ?? [nextSubQuest]).toSorted((one, other) => startOf(one) - startOf(other));
}

const startOf = ({ startsAt }: NextSubQuest): number =>
  startsAt === null ? Number.POSITIVE_INFINITY : Date.parse(startsAt);

// The party scene of a recruiting 파티 (the 파티 decisions of 2026-11-29: the AI's 파티 stay a list, and an item opens
// the scene). ✕, Android's back button and a drag down close it, back to the answer.
export function useRecruitingScene(): RecruitingScene {
  const [quest, setQuest] = useState<ShownRecruitingQuest | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const back = useRef<(() => void) | null>(null);
  const open = useCallback((chosen: ShownRecruitingQuest, onBack: () => void): void => {
    back.current = onBack;
    setStep(null);
    setQuest(chosen);
  }, []);
  const close = useCallback((): void => {
    setQuest(null);
    back.current?.();
    back.current = null;
  }, []);
  const dismiss = useCallback((): void => {
    setQuest(null);
    back.current = null;
  }, []);
  // Back is the scene's only while the main screen is in front (PR 855's review).
  const focused = useIsFocused();
  useBackToClose(quest !== null && focused, close, { edge: false });
  const scene = useMemo(() => (quest === null ? null : placedSceneOf(recruitingStepsOf(quest))), [quest]);
  return { shown: quest !== null, quest, scene, step, showStep: setStep, open, close, dismiss };
}

// The scene opened from the answer frame: the frame gives way to it, kept, and comes back as it was when it closes.
export function useRecruitingFrom({
  hide,
  showAgain,
  framed,
}: {
  hide: () => void;
  showAgain: (() => void) | null;
  framed: boolean;
}): {
  scene: RecruitingScene;
  openScene: (quest: ShownRecruitingQuest) => void;
} {
  const scene = useRecruitingScene();
  // The answer frame shown again by other means (오늘's 예약, a room request's push) takes the map from the scene.
  const { shown, dismiss } = scene;
  useEffect(() => {
    if (framed && shown) {
      dismiss();
    }
  }, [framed, shown, dismiss]);
  const again = useRef(showAgain);
  useEffect(() => {
    again.current = showAgain;
  }, [showAgain]);
  const { open } = scene;
  const openScene = useCallback(
    (quest: ShownRecruitingQuest): void => {
      hide();
      open(quest, () => {
        again.current?.();
      });
    },
    [hide, open],
  );
  return { scene, openScene };
}

// The scene gives way to what else the map is asked to show (PR 858's review): a card selected (a press, a push's
// address) or an invitation, which close it without bringing the answer back. A card open when it opens is closed, as
// the scene takes its place.
export function useRecruitingGivesWay(
  scene: Pick<RecruitingScene, 'shown' | 'dismiss'>,
  selection: Pick<Selection, 'close'> & Parameters<typeof cardOpen>[0],
  invitationShown: boolean,
): void {
  const wasShown = useRef(false);
  const open = cardOpen(selection);
  const { shown, dismiss } = scene;
  const { close } = selection;
  useEffect(() => {
    if (shown && !wasShown.current) {
      wasShown.current = true;
      close();
      return;
    }
    wasShown.current = shown;
    if (shown && (open || invitationShown)) {
      dismiss();
    }
  }, [shown, open, invitationShown, close, dismiss]);
}
