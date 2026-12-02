/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MapScene } from '@/api/assistant-types';
import { questsQuery } from '@/api/queries';
import type { Quest, SubQuest } from '@/api/types';
import { cardId } from '@/features/map/adapter';
import { placedSceneOf } from '@/features/party/party-scene';
import { heldAlone } from '@/features/quests/adapter';
import { inPlanOrder } from '@/features/quests/plan-steps';
import { useBackToClose } from '@/hooks/use-back-to-close';
import type { Selection } from './use-selection';

const NO_STEPS: readonly SubQuest[] = [];

export interface QuestScene {
  // The scene of a Quest of the User's own is on screen.
  shown: boolean;
  quest: Quest | null;
  // Its steps in the order of their starts, those with none last, as the room lists them: the scene's rows, the map's
  // numbers and the time card read these (PR 855's review: a 모이기 before the event was numbered after it).
  steps: readonly SubQuest[];
  // Its steps on the map, null when none has a place: the map then stays as it is, under the sheet.
  scene: MapScene | null;
  // The step whose mark on the map was pressed, numbered from 1; null for none.
  step: number | null;
  showStep: (step: number) => void;
  // The one way into it: its map card's "일정 보기" (`fromCard`), a press on its row of the Quest list on the map, and
  // the same on the whole screen, by the main screen's address `/main?scene=<questId>`. An open card gives way to it.
  open: (questId: string, fromCard?: boolean) => void;
  // Opened by its card's "일정 보기": closing goes back up to that card (P06-206).
  fromCard: boolean;
  // Whether the Quest is one the User holds, whose scene `open` can show: a recruiting 파티 of others has none.
  owns: (questId: string) => boolean;
  // ✕, Android's back button, and a drag down close it: to its card when its card opened it, else to the map.
  close: () => void;
  // Closes it to the map, for what takes the map from it.
  dismiss: () => void;
}

// The party scene of a Quest the User holds (the 파티 decisions of 2026-11-29; the user, 2026-11-30: a row of the Quest
// list opens it, not the room). It stands while that Quest is the User's and nothing else is shown over the map: an
// answer frame, an invitation (`framed`), or a card (`cardOpen`) that opens closes it, as the Quest's going does.
export function useQuestScene(selection: Selection, framed: boolean): QuestScene {
  const [questId, setQuestId] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [fromCard, setFromCard] = useState(false);
  const quests = useQuery(questsQuery).data;
  const { close: closeCard, select } = selection;
  const open = useCallback(
    (id: string, byCard = false): void => {
      closeCard();
      setStep(null);
      setFromCard(byCard);
      setQuestId(id);
    },
    [closeCard],
  );
  const dismiss = useCallback((): void => {
    setQuestId(null);
  }, []);
  const close = useCallback((): void => {
    setQuestId(null);
    if (fromCard && questId !== null) {
      select(cardId.quest(questId));
    }
  }, [fromCard, questId, select]);
  const givesWay = framed || cardOpen(selection);
  const gone = questId !== null && quests !== undefined && !quests.some(({ id }) => id === questId);
  useEffect(() => {
    if (givesWay || gone) {
      setQuestId(null);
    }
  }, [givesWay, gone]);
  useAskedScene(open);
  const quest = questId === null || givesWay ? null : (quests?.find(({ id }) => id === questId) ?? null);
  // Back is the scene's only while the main screen is in front: in the room opened by 퀘스트 보기 it is the room's.
  const focused = useIsFocused();
  useBackToClose(quest !== null && focused, close, { edge: false });
  const steps = useMemo(() => (quest === null ? NO_STEPS : inPlanOrder(quest.subQuests)), [quest]);
  const scene = useMemo(() => (quest === null ? null : placedSceneOf(steps)), [quest, steps]);
  const owns = useCallback((id: string): boolean => quests?.some((held) => held.id === id) ?? false, [quests]);
  return { shown: quest !== null, quest, steps, scene, step, showStep: setStep, open, fromCard, owns, close, dismiss };
}

interface OpenCards {
  selected: object | null;
  friend: string | null;
  place: object | null;
  mine: boolean;
}

// What the map is asked to show besides gives way to it (PR 855's review): a card selected, by a press or by an address
// (a member pressed in the room), a Friend the map does not show, a pressed building, or the User's own card.
export function cardOpen({ selected, friend, place, mine }: OpenCards): boolean {
  return selected !== null || friend !== null || place !== null || mine;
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
