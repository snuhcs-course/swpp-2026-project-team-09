/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MapScene } from '@/api/assistant-types';
import { questsQuery } from '@/api/queries';
import type { Quest } from '@/api/types';
import { placedSceneOf } from '@/features/party/party-scene';
import { heldAlone } from '@/features/quests/adapter';
import { useBackToClose } from '@/hooks/use-back-to-close';
import type { Selection } from './use-selection';

export interface QuestScene {
  // The scene of a Quest of the User's own is on screen.
  shown: boolean;
  quest: Quest | null;
  // Its steps on the map, null when none has a place: the map then stays as it is, under the sheet.
  scene: MapScene | null;
  // The step whose mark on the map was pressed, numbered from 1; null for none.
  step: number | null;
  showStep: (step: number) => void;
  // The one way into it: its map card's "일정 보기", a press on its row of the Quest list on the map, and the same on
  // the whole screen, by the main screen's address `/main?scene=<questId>`. An open card gives way to it.
  open: (questId: string) => void;
  // ✕, Android's back button, and a drag down close it to the map.
  close: () => void;
}

// The party scene of a Quest the User holds (the 파티 decisions of 2026-11-29; the user, 2026-11-30: a row of the Quest
// list opens it, not the room). It stands while that Quest is the User's and no answer frame is shown; an answer frame
// that opens closes it.
export function useQuestScene(selection: Selection, framed: boolean): QuestScene {
  const [questId, setQuestId] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const quests = useQuery(questsQuery).data;
  const { close: closeCard } = selection;
  const open = useCallback(
    (id: string): void => {
      closeCard();
      setStep(null);
      setQuestId(id);
    },
    [closeCard],
  );
  const close = useCallback((): void => {
    setQuestId(null);
  }, []);
  useEffect(() => {
    if (framed) {
      setQuestId(null);
    }
  }, [framed]);
  useAskedScene(open);
  const quest = questId === null || framed ? null : (quests?.find(({ id }) => id === questId) ?? null);
  useBackToClose(quest !== null, close, { edge: false });
  const scene = useMemo(() => (quest === null ? null : placedSceneOf(quest.subQuests)), [quest]);
  return { shown: quest !== null, quest, scene, step, showStep: setStep, open, close };
}

// A row of the Quest list on the whole screen comes back by `/main?scene=<questId>`.
function useAskedScene(open: (questId: string) => void): void {
  const { scene } = useLocalSearchParams<{ scene?: string }>();
  useEffect(() => {
    if (scene === undefined) {
      return;
    }
    router.setParams({ scene: undefined });
    open(scene);
  }, [scene, open]);
}

// Who the 같이 row of one's own scene names: the others who are in, the count taking in the User too (the user's phone,
// 2026-11-30: one's own name alone as a chip read oddly). None for a Quest taken alone, which gathers nobody.
export function ownTogetherOf(
  quest: Pick<Quest, 'holders' | 'capacity' | 'takenAlone'>,
  meId: string,
): { holders: Quest['holders']; count: number; capacity: number } | null {
  if (heldAlone(quest)) {
    return null;
  }
  const holders = quest.holders.filter(({ id }) => id !== meId);
  return { holders, count: quest.holders.length, capacity: quest.capacity };
}
