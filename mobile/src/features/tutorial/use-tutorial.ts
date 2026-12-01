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
import { keepGuideLayer, readGuideLayer } from '@/storage/guide-layer';
import { showsPill } from './rules';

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

// The line that says where the guide is turned on again, held for a few seconds once it is turned off.
function useAway(): [boolean, (away: boolean) => void] {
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
  return [away, setAway];
}

// The layer of a tutorial the main server keeps `finished`, which the phone keeps (`storage/guide-layer`).
function useFinishedLayer(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let mounted = true;
    void readGuideLayer().then((kept) => {
      if (mounted) {
        setOn(kept);
      }
    });
    return (): void => {
      mounted = false;
    };
  }, []);
  const turn = useCallback((next: boolean) => {
    setOn(next);
    void keepGuideLayer(next);
  }, []);
  return [on, turn];
}

export interface GuideLayer {
  // The layer is on, and with it the chip on the map.
  layerOn: boolean;
  hiding: boolean;
  hidePill: () => void;
  showPill: () => void;
  away: boolean;
}

// The guide's layer on the account, turned off by the chip's ✕ or the 편의기능 tile's OFF, and on by the tile's ON (P06
// ticket 164): one switch. The main server's answer replaces the cached tutorial. Turned off, `away` holds for a few
// seconds the line that says where to turn it on again. A failure says so in a toast, and nothing changes. While a
// change is on its way, `hiding`, neither control takes a second press. A tutorial the main server keeps `finished`
// stays so whatever `enable` and `stop` do, so its layer is the phone's (PR 951's review).
export function useHidePill(tutorial: Tutorial | undefined): GuideLayer {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const [hiding, setHiding] = useState(false);
  const [away, setAway] = useAway();
  const [finishedOn, turnFinished] = useFinishedLayer();
  const finished = tutorial?.state === 'finished';
  const change = useCallback(
    (call: () => Promise<Tutorial>, off: boolean) => {
      setHiding(true);
      call()
        .then(
          (answer) => {
            queryClient.setQueryData<Tutorial>(TUTORIAL_KEY, answer);
            setAway(off);
          },
          () => {
            showToast(NOT_SAVED, { icon: 'failure' });
          },
        )
        .finally(() => {
          setHiding(false);
        });
    },
    [queryClient, showToast, setAway],
  );
  return {
    layerOn: finished ? finishedOn : showsPill(tutorial),
    hiding,
    hidePill: () => {
      if (finished) {
        turnFinished(false);
        setAway(true);
        return;
      }
      change(() => apiClient.stopTutorial(), true);
    },
    showPill: () => {
      if (finished) {
        turnFinished(true);
        return;
      }
      change(() => apiClient.enableTutorial(), false);
    },
    away,
  };
}
