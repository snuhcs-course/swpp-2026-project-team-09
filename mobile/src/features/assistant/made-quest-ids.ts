/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { queryOptions, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { practiceOn } from '@/api/practice-on';
import { QUESTS_KEY } from '@/api/queries';
import { keep, readKept } from '@/storage/kept';

const MADE_QUESTS_KEY = ['made-quests'] as const;

// The Quests made from a Plan on this phone, by id. Nothing the main server sends marks such a Quest, so the phone
// keeps the id of each that POST /plans made; another phone of the User does not know it.
export const madeQuestIdsQuery = queryOptions({
  queryKey: MADE_QUESTS_KEY,
  queryFn: async (): Promise<string[]> => (await readKept()).madeQuests,
  staleTime: Infinity,
});

// Changes wait for each other, so that one does not write over another made at once.
let written: Promise<unknown> = Promise.resolve();

function rewrite(change: (ids: readonly string[]) => string[]): void {
  written = written
    .then(async () => {
      const { madeQuests } = await readKept();
      await keep({ madeQuests: change(madeQuests) });
    })
    .catch(() => null);
}

// Changes the ids on the phone and, once read, those the app holds. In the Tour's Practice (ADR 0016) only those the
// app holds change: Practice's Quests are examples, so every id the phone keeps looks ended there, and a Quest made in
// Practice is none of the User's. What the app holds in Practice is gone when Practice ends.
function useChangeIds(): (change: (ids: readonly string[]) => string[]) => void {
  const queryClient = useQueryClient();
  return useCallback(
    (change) => {
      queryClient.setQueryData<string[]>(MADE_QUESTS_KEY, (ids) => (ids === undefined ? undefined : change(ids)));
      if (!practiceOn()) {
        rewrite(change);
      }
    },
    [queryClient],
  );
}

// Keeps a Quest that POST /plans made, and reads the User's Quests again, so that a read begun before the Quest was
// made cannot come after and drop it.
export function useKeepMadeQuest(): (questId: string) => void {
  const queryClient = useQueryClient();
  const changeIds = useChangeIds();
  return useCallback(
    (questId) => {
      changeIds((ids) => (ids.includes(questId) ? [...ids] : [...ids, questId]));
      void queryClient.invalidateQueries({ queryKey: QUESTS_KEY, exact: true });
    },
    [queryClient, changeIds],
  );
}

export function useDropMadeQuests(): (gone: readonly string[]) => void {
  const changeIds = useChangeIds();
  return useCallback(
    (gone) => {
      changeIds((ids) => ids.filter((id) => !gone.includes(id)));
    },
    [changeIds],
  );
}
