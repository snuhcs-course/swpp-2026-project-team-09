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

const NOT_SAVED = '지금은 바꿀 수 없어요';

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

// Said in the app's one notice once the guide is turned off: where it is turned on again (P06 tickets 94 and 173).
export const PILL_AWAY = '편의기능에서 다시 켤 수 있어요';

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
}

// The guide's layer on the account, turned off by the chip's ✕ or the 편의기능 tile's OFF, and on by the tile's ON (P06
// ticket 164): one switch. The main server's answer replaces the cached tutorial. Turned off, the notice says where to turn it on
// again. A failure says so in a toast, and nothing changes. While a
// change is on its way, `hiding`, neither control takes a second press. A tutorial the main server keeps `finished`
// stays so whatever `enable` and `stop` do, so its layer is the phone's (PR 951's review).
export function useHidePill(tutorial: Tutorial | undefined): GuideLayer {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const [hiding, setHiding] = useState(false);
  const [finishedOn, turnFinished] = useFinishedLayer();
  const finished = tutorial?.state === 'finished';
  const change = useCallback(
    (call: () => Promise<Tutorial>, off: boolean) => {
      setHiding(true);
      call()
        .then(
          (answer) => {
            queryClient.setQueryData<Tutorial>(TUTORIAL_KEY, answer);
            if (off) {
              showToast(PILL_AWAY);
            }
          },
          () => {
            showToast(NOT_SAVED, { icon: 'failure' });
          },
        )
        .finally(() => {
          setHiding(false);
        });
    },
    [queryClient, showToast],
  );
  return {
    layerOn: finished ? finishedOn : showsPill(tutorial),
    hiding,
    hidePill: () => {
      if (finished) {
        turnFinished(false);
        showToast(PILL_AWAY);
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
  };
}
