/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import type { MapScene } from '@/api/assistant-types';
import { questsQuery } from '@/api/queries';
import type { Quest } from '@/api/types';
import { cardId } from '@/features/map/adapter';
import { placedSceneOf } from '@/features/party/party-scene';
import type { Selection } from './use-selection';

export interface QuestScene {
  // The scene of a Quest of the User's own is on screen, opened by its map card's "일정 보기".
  shown: boolean;
  quest: Quest | null;
  // Its steps on the map, null when none has a place.
  scene: MapScene | null;
  // The step whose mark on the map was pressed, numbered from 1; null for none.
  step: number | null;
  showStep: (step: number) => void;
  open: (questId: string) => void;
  // ✕, Android's back button, and a drag down close the scene with the card it came from, as an invitation's does.
  close: () => void;
}

// The party scene of a Quest the User holds (the 파티 decisions of 2026-11-29: the map mark's card, "일정 보기", the
// scene). It stands while that Quest's card is the selected one and the answer frame is not shown, and goes with it.
export function useQuestScene(selection: Selection, framed: boolean): QuestScene {
  const [questId, setQuestId] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const selectedId = selection.selected?.id ?? null;
  const quests = useQuery(questsQuery).data;
  const selectedHere = questId !== null && selectedId === cardId.quest(questId);
  useEffect(() => {
    if (questId !== null && !selectedHere) {
      setQuestId(null);
    }
  }, [questId, selectedHere]);
  useEffect(() => {
    setStep(null);
  }, [questId]);
  const quest = selectedHere && !framed ? (quests?.find(({ id }) => id === questId) ?? null) : null;
  const scene = useMemo(() => (quest === null ? null : placedSceneOf(quest.subQuests)), [quest]);
  return { shown: quest !== null, quest, scene, step, showStep: setStep, open: setQuestId, close: selection.close };
}
