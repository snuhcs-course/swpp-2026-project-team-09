/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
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

// How long the line that says where the guide is turned on again stays after it is turned off.
const AWAY_MS = 4000;

// The guide's layer on the account, turned off by the chip's ✕ or the 편의기능 tile's OFF, and on by the tile's ON (P06
// ticket 148): one switch. The main server's answer replaces the cached tutorial. Turned off, `away` holds for a few
// seconds the line that says where to turn it on again. A failure says so in a toast, and nothing changes. While a
// change is on its way, `hiding`, neither control takes a second press.
export function useHidePill(): { hiding: boolean; hidePill: () => void; showPill: () => void; away: boolean } {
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
  const change = useCallback(
    (call: () => Promise<Tutorial>, off: boolean) => {
      setHiding(true);
      call()
        .then(
          (tutorial) => {
            queryClient.setQueryData<Tutorial>(TUTORIAL_KEY, tutorial);
            setAway(off);
          },
          () => {
            showToast(NOT_SAVED);
          },
        )
        .finally(() => {
          setHiding(false);
        });
    },
    [queryClient, showToast],
  );
  return {
    hiding,
    hidePill: () => {
      change(() => apiClient.stopTutorial(), true);
    },
    showPill: () => {
      change(() => apiClient.enableTutorial(), false);
    },
    away,
  };
}
