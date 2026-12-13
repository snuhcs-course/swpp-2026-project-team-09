/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { type UseQueryResult, useQueries, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { apiClient } from '@/api/client';
import { CLASSES_KEY, classesQuery, placesQuery, QUESTS_KEY } from '@/api/queries';
import { type ScreenData, askAgain, someFailed, somePending } from '@/api/screen-data';
import type { Place, TimetableClass } from '@/api/types';
import { type ClassDraft, saveOf } from './class-form';
import { classChanged } from '@/features/timetable-ocr/import-usage';
import { noteClassesWritten, settledForWrite } from './versions';

export interface Timetable {
  classes: TimetableClass[];
  places: Place[];
}

type Results = [UseQueryResult<TimetableClass[]>, UseQueryResult<Place[]>];

function combine(results: Results): ScreenData<Timetable> {
  const [classes, places] = results;
  const isPending = somePending(results);
  const isError = someFailed(results);
  return {
    data: isPending || isError ? undefined : { classes: classes.data ?? [], places: places.data ?? [] },
    isPending,
    isError,
    refetch: askAgain(results),
  };
}

// The User's classes in the main server's order, and the Places they are held in.
export function useTimetable(): ScreenData<Timetable> {
  return useQueries({ queries: [classesQuery, placesQuery], combine });
}

interface ClassChanges {
  // Adds the class without `classId`, and replaces it with one. Gives the saved class, or throws the refusal.
  save: (classId: string | null, draft: ClassDraft) => Promise<TimetableClass>;
  remove: (classId: string) => Promise<void>;
}

// The changes to the timetable, refused with VersionsRefusal `unfinished` while a switch of versions is unfinished.
// After each, the classes and the Quests are fetched again, so that the timetable,
// 내 정보's week and today's Class Quests follow. The answer does not wait for them.
export function useClassChanges(): ClassChanges {
  const queryClient = useQueryClient();
  const changed = useCallback((): void => {
    void queryClient.invalidateQueries({ queryKey: CLASSES_KEY });
    void queryClient.invalidateQueries({ queryKey: QUESTS_KEY });
    // Not a change made elsewhere, for the timetable versions.
    void noteClassesWritten().catch(() => null);
  }, [queryClient]);
  const save = useCallback(
    async (classId: string | null, draft: ClassDraft): Promise<TimetableClass> => {
      const body = saveOf(draft);
      await settledForWrite();
      const saved = await (classId === null ? apiClient.addClass(body) : apiClient.replaceClass(classId, body));
      classChanged(classId === null ? 'added' : 'changed', classId, saved.id);
      changed();
      return saved;
    },
    [changed],
  );
  const remove = useCallback(
    async (classId: string): Promise<void> => {
      await settledForWrite();
      await apiClient.deleteClass(classId);
      classChanged('deleted', classId);
      changed();
    },
    [changed],
  );
  return { save, remove };
}
