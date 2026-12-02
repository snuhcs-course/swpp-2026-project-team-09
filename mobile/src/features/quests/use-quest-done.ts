/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '@/api/client';
import { QUESTS_KEY, questsQuery } from '@/api/queries';
import { useToast } from '@/design-system';

// How long a pressed circle shows its new state before the row moves, during which a second press takes it back
// (P06 ticket 190).
export const DONE_HOLD_MS = 700;

export const DONE_FAILED = '요청하지 못했어요. 다시 시도해 주세요';

interface Marking {
  questId: string;
  done: boolean;
}

// Marks the whole Quest done for the User, or takes the mark away (P06 ticket 190). The Quest moves at once in the
// kept list, before the main server answers; a refusal puts it back where it was and says so.
export function useSetQuestDone(): (marking: Marking) => void {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const { mutate } = useMutation({
    mutationFn: ({ questId, done }: Marking) =>
      done ? apiClient.markQuestDone(questId) : apiClient.unmarkQuestDone(questId),
    onMutate: async ({ questId, done }) => {
      await queryClient.cancelQueries({ queryKey: QUESTS_KEY });
      const before = queryClient.getQueryData(questsQuery.queryKey);
      queryClient.setQueryData(questsQuery.queryKey, (quests) =>
        quests?.map((quest) => (quest.id === questId ? { ...quest, done } : quest)),
      );
      return { before };
    },
    onError: (_error, _marking, context) => {
      if (context?.before !== undefined) {
        queryClient.setQueryData(questsQuery.queryKey, context.before);
      }
      showToast(DONE_FAILED, { icon: 'failure' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUESTS_KEY }),
  });
  return mutate;
}

export interface DoneMarks {
  // The state a row's circle shows: what was pressed while it waits, else the Quest's own.
  shown: (questId: string, done: boolean) => boolean;
  // A press on a row's circle: the circle and the row change at once, and the row moves after `DONE_HOLD_MS`; a
  // second press in that time takes it back, and nothing is sent.
  press: (questId: string, done: boolean) => void;
}

// The Quest list's circles (P06 ticket 190).
export function useDoneMarks(): DoneMarks {
  const setDone = useSetQuestDone();
  const [waiting, setWaiting] = useState<ReadonlyMap<string, boolean>>(new Map());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const kept = timers.current;
    return (): void => {
      kept.forEach((timer) => {
        clearTimeout(timer);
      });
    };
  }, []);
  const settle = useCallback((questId: string) => {
    timers.current.delete(questId);
    setWaiting((before) => {
      const next = new Map(before);
      next.delete(questId);
      return next;
    });
  }, []);
  const press = useCallback(
    (questId: string, done: boolean) => {
      const timer = timers.current.get(questId);
      if (timer !== undefined) {
        clearTimeout(timer);
        settle(questId);
        return;
      }
      setWaiting((before) => new Map(before).set(questId, !done));
      timers.current.set(
        questId,
        setTimeout(() => {
          settle(questId);
          setDone({ questId, done: !done });
        }, DONE_HOLD_MS),
      );
    },
    [setDone, settle],
  );
  const shown = useCallback((questId: string, done: boolean) => waiting.get(questId) ?? done, [waiting]);
  return { shown, press };
}
