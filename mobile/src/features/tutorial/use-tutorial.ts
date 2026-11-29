/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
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

// How long the line that says where the guide is seen again stays after the pill's ✕.
const AWAY_MS = 4000;

// Puts the map's pill away, on the account: the main server's answer, with the tutorial `stopped`, replaces the cached
// one, and `away` holds for a few seconds the line that says where to see it again (P06 ticket 87). A failure says so
// in a toast, and the pill stays. While it is on its way, `hiding`, the ✕ takes no second press.
export function useHidePill(): { hiding: boolean; hidePill: () => void; away: boolean } {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const [hiding, setHiding] = useState(false);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const timer = away
      ? setTimeout(() => {
          setAway(false);
        }, AWAY_MS)
      : null;
    return (): void => {
      if (timer !== null) {
        clearTimeout(timer);
      }
    };
  }, [away]);
  const hidePill = useCallback(() => {
    setHiding(true);
    apiClient
      .stopTutorial()
      .then(
        (tutorial) => {
          queryClient.setQueryData<Tutorial>(TUTORIAL_KEY, tutorial);
          setAway(true);
        },
        () => {
          showToast(NOT_SAVED);
        },
      )
      .finally(() => {
        setHiding(false);
      });
  }, [queryClient, showToast]);
  return { hiding, hidePill, away };
}

// Puts the pill back on the map, on the account, for 내 정보's 보기 (P06 ticket 87): the answer replaces the cached
// tutorial. A failure leaves the pill as it was; the list opens all the same.
export function useBringPillBack(): () => void {
  const queryClient = useQueryClient();
  return useCallback(() => {
    apiClient.enableTutorial().then(
      (tutorial) => {
        queryClient.setQueryData<Tutorial>(TUTORIAL_KEY, tutorial);
      },
      () => {
        // The pill stays away; 보기 still opened the list.
      },
    );
  }, [queryClient]);
}
