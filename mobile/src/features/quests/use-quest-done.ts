/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '@/api/client';
import { QUESTS_KEY, questsQuery } from '@/api/queries';
import type { ShownQuest } from '@/api/quest-parts-types';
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
  // The state a row's circle shows: what was just pressed during the beat, else the Quest's own.
  shown: (questId: string, done: boolean) => boolean;
  // A press on a row's circle: the mark is sent at once and the circle turns at once; the row folds into 완료, or back
  // out of it, after `DONE_BEAT_MS`, so that the ✓ is seen first (the user, 2026-12-02: "체크되는 표시까지는 보고
  // 접혔으면 하네"). A second press in the beat does nothing. A refusal puts the row back where it was and says so.
  press: (questId: string, done: boolean) => void;
}

// The beat between the circle's ✓ and the row's fold.
export const DONE_BEAT_MS = 280;

interface Beat {
  questId: string;
  done: boolean;
  failed: boolean;
  moved: boolean;
  settled: boolean;
  before: ShownQuest[] | undefined;
}

// The row's move at the beat's end: the Quest's mark in the kept list, and the list read again once the main server
// answered, so that a quick answer does not fold the row before the beat ends.
function moveAtBeat(queryClient: QueryClient, beat: Beat): void {
  if (beat.failed) {
    return;
  }
  beat.before = queryClient.getQueryData(questsQuery.queryKey);
  beat.moved = true;
  queryClient.setQueryData(questsQuery.queryKey, (quests) =>
    quests?.map((quest) => (quest.id === beat.questId ? { ...quest, done: beat.done } : quest)),
  );
  if (beat.settled) {
    void queryClient.invalidateQueries({ queryKey: QUESTS_KEY });
  }
}

// The mark sent at once; a refusal puts the row back where it was, and says so.
function sendMark(queryClient: QueryClient, beat: Beat, refused: () => void): void {
  const request = beat.done ? apiClient.markQuestDone(beat.questId) : apiClient.unmarkQuestDone(beat.questId);
  void request
    .catch(() => {
      beat.failed = true;
      if (beat.moved && beat.before !== undefined) {
        queryClient.setQueryData(questsQuery.queryKey, beat.before);
      }
      refused();
    })
    .finally(() => {
      beat.settled = true;
      if (beat.moved || beat.failed) {
        void queryClient.invalidateQueries({ queryKey: QUESTS_KEY });
      }
    });
}

// The Quest list's circles (P06 ticket 190).
export function useDoneMarks(): DoneMarks {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const [turned, setTurned] = useState<ReadonlyMap<string, boolean>>(new Map());
  const beats = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const kept = beats.current;
    return (): void => {
      kept.forEach((timer) => {
        clearTimeout(timer);
      });
    };
  }, []);
  const press = useCallback(
    (questId: string, done: boolean) => {
      if (beats.current.has(questId)) {
        return;
      }
      const beat: Beat = { questId, done: !done, failed: false, moved: false, settled: false, before: undefined };
      setTurned((before) => new Map(before).set(questId, beat.done));
      const end = (): void => {
        beats.current.delete(questId);
        setTurned((before) => new Map([...before].filter(([id]) => id !== questId)));
        moveAtBeat(queryClient, beat);
      };
      beats.current.set(questId, setTimeout(end, DONE_BEAT_MS));
      sendMark(queryClient, beat, () => {
        showToast(DONE_FAILED, { icon: 'failure' });
      });
    },
    [queryClient, showToast],
  );
  const shown = useCallback((questId: string, done: boolean) => turned.get(questId) ?? done, [turned]);
  return { shown, press };
}
