/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { apiClient } from '@/api/client';
import { QUESTS_KEY, questsQuery } from '@/api/queries';
import { useToast } from '@/design-system';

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
  // The state a row's circle shows: the Quest's own, which the press changes in the kept list at once.
  shown: (questId: string, done: boolean) => boolean;
  // A press on a row's circle: the mark is sent and the row folds into 완료, or back out of it, at once (the user,
  // 2026-12-02: "그냥 바로 사라지는 편이 좋을 듯"). Undoing is the ✓ in 완료.
  press: (questId: string, done: boolean) => void;
}

// The Quest list's circles (P06 ticket 190).
export function useDoneMarks(): DoneMarks {
  const setDone = useSetQuestDone();
  const press = useCallback(
    (questId: string, done: boolean) => {
      setDone({ questId, done: !done });
    },
    [setDone],
  );
  const shown = useCallback((_questId: string, done: boolean) => done, []);
  return { shown, press };
}
