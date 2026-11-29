/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { apiClient } from '@/api/client';
import { TUTORIAL_KEY, tutorialQuery } from '@/api/queries';
import type { Tutorial } from '@/api/tutorial-types';
import { useToast } from '@/design-system';

const NOT_SAVED = '지금은 바꿀 수 없어요. 잠시 후 다시 시도해 주세요';

export interface TutorialRead {
  tutorial: Tutorial | undefined;
  // The read failed, and nothing from before is there.
  failed: boolean;
  retry: () => void;
}

export function useTutorial(): TutorialRead {
  const { data, isError, refetch } = useQuery(tutorialQuery);
  return {
    tutorial: data,
    failed: isError && data === undefined,
    retry: () => {
      void refetch();
    },
  };
}

// Hides the map's pill, on the account: the main server's answer, with the tutorial `stopped`, replaces the cached one.
// A failure says so in a toast, and the pill stays. While it is on its way, `hiding`, the ✕ takes no second press.
export function useHidePill(): { hiding: boolean; hidePill: () => void } {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const [hiding, setHiding] = useState(false);
  const hidePill = useCallback(() => {
    setHiding(true);
    apiClient
      .stopTutorial()
      .then(
        (tutorial) => {
          queryClient.setQueryData<Tutorial>(TUTORIAL_KEY, tutorial);
        },
        () => {
          showToast(NOT_SAVED);
        },
      )
      .finally(() => {
        setHiding(false);
      });
  }, [queryClient, showToast]);
  return { hiding, hidePill };
}
