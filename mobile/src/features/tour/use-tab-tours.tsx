/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { createContext, type ReactElement, type ReactNode, use, useEffect, useEffectEvent, useState } from 'react';
import { myUserId } from '@/auth/sign-in';
import { keepSeenTabs, readSeenTabs } from '@/storage/tab-tours';
import { noteTabTourEnded, noteTabTourShown } from '@/telemetry';
import { useAnchors } from './anchors';
import type { TourKept } from './rules';
import type { AnchorName } from './script';
import { nextStepOn, tabTourDue, type TourTab } from './tab-tours';

// The tabs' own tours (P09 ticket 09) as the screens see them: the one running, its 다음 and end, a tab's visit, and
// the replay of one from 내 정보.

// The tab whose tour runs, and its step: an index into the tab's steps (`TAB_TOURS`).
export interface TabTourRun {
  tab: TourTab;
  at: number;
}

export interface TabTours {
  run: TabTourRun | null;
  // Whether a visit of the tab would start its tour: due, or asked for from 내 정보.
  wanted: (tab: TourTab) => boolean;
  // The tab came to the front and settled: its tour starts at the first step whose thing is on screen, if any.
  visit: (tab: TourTab, names: ReadonlySet<AnchorName>) => void;
  // 다음: the next step whose thing is on screen now, or the end. A thing that came while the tour ran is not missed.
  next: (names: ReadonlySet<AnchorName>) => void;
  // The tour ends, by its last 다음, a press of the lit thing or the back button, and is not shown by itself again.
  end: () => void;
  // "앱 둘러보기" in 내 정보: the tab in front, and its tour whether or not it was seen.
  replay: (tab: TourTab) => void;
}

const TabToursContext = createContext<TabTours | null>(null);

const SEEN_KEY = 'tab-tours';

function useSeen(): { seen: ReadonlySet<TourTab> | undefined; see: (tab: TourTab) => void } {
  const queryClient = useQueryClient();
  const userId = myUserId();
  const key = [SEEN_KEY, userId];
  const seen = useQuery({ queryKey: key, queryFn: () => readSeenTabs(userId), staleTime: Infinity }).data;
  const see = (tab: TourTab): void => {
    const next = new Set(seen ?? []).add(tab);
    queryClient.setQueryData<ReadonlySet<TourTab>>(key, next);
    void keepSeenTabs(userId, next).catch(() => null);
  };
  return { seen, see };
}

interface ProviderProps {
  // What the phone keeps of the Tour; undefined until it is read.
  kept: TourKept | null | undefined;
  // The Tour's sheets and steps are down.
  idle: boolean;
  children: ReactNode;
}

export function TabToursProvider({ kept, idle, children }: ProviderProps): ReactElement {
  const { seen, see } = useSeen();
  const [run, setRun] = useState<TabTourRun | null>(null);
  const [asked, setAsked] = useState<TourTab | null>(null);
  const wanted = (tab: TourTab): boolean => idle && (asked === tab || tabTourDue(kept, seen, tab));
  const tours: TabTours = {
    run,
    wanted,
    visit: (tab, names) => {
      const at = run === null && wanted(tab) ? nextStepOn(tab, -1, names) : null;
      if (at !== null) {
        setAsked(null);
        noteTabTourShown(tab, at);
        setRun({ tab, at });
      }
    },
    next: (names) => {
      const at = run === null ? null : nextStepOn(run.tab, run.at, names);
      if (run !== null && at !== null) {
        noteTabTourShown(run.tab, at);
        setRun({ tab: run.tab, at });
      } else {
        tours.end();
      }
    },
    end: () => {
      if (run !== null) {
        noteTabTourEnded(run.tab, run.at);
        see(run.tab);
      }
      setRun(null);
    },
    replay: (tab) => {
      setRun(null);
      setAsked(tab);
      router.navigate(`/${tab}`);
    },
  };
  return <TabToursContext value={tours}>{children}</TabToursContext>;
}

export function useTabTours(): TabTours | null {
  return use(TabToursContext);
}

// How long a tab waits after coming to the front before its tour starts: its lists load and its things register.
const SETTLE_MS = 1200;

// A tab's tour on its visit: once the tab is in front and settled, if the tour is wanted. A tab whose things are all
// missing waits for the next visit. Leaving the tab ends its tour.
export function useTabTour(tab: TourTab): void {
  const tours = useTabTours();
  const anchors = useAnchors();
  const focused = useIsFocused();
  const wanted = tours?.wanted(tab) ?? false;
  const visit = useEffectEvent((): void => {
    tours?.visit(tab, anchors?.names ?? new Set());
  });
  const left = useEffectEvent((): void => {
    if (tours?.run?.tab === tab) {
      tours.end();
    }
  });
  useEffect(() => {
    if (!focused) {
      left();
    }
  }, [focused]);
  useEffect((): (() => void) | void => {
    if (!focused || !wanted) {
      return;
    }
    const timer = setTimeout(visit, SETTLE_MS);
    return (): void => {
      clearTimeout(timer);
    };
  }, [focused, wanted]);
}
