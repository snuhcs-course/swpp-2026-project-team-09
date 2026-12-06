/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import {
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState,
} from 'react';
import { myUserId } from '@/auth/sign-in';
import { keepSeenSteps, readSeenSteps } from '@/storage/tab-tours';
import { noteTabTourEnded, noteTabTourShown } from '@/telemetry';
import type { TourKept } from './rules';
import type { AnchorName } from './script';
import { TAB_TOURS, tabSteps, tabTourDue, type TourTab } from './tab-tours';

// The tabs' own tours (P09 tickets 09 and 11) as the screens see them: the one running, its 다음 and its end, a tab's
// visit, and the replay of one from 내 정보. A tab's tour runs in Practice (ADR 0016), which starts with it and ends
// with it.

// The tab whose tour runs, and its step: an index into the tab's steps (`TAB_TOURS`).
export interface TabTourRun {
  tab: TourTab;
  at: number;
}

export interface TabTours {
  run: TabTourRun | null;
  // Whether a visit of the tab would start its tour: a step of it is not seen yet, or it is asked for from 내 정보.
  wanted: (tab: TourTab) => boolean;
  // Counts the asks from 내 정보, so that one for the tab already in front starts its tour too.
  asks: number;
  // The tab came to the front: if its tour is wanted, Practice starts and the tour with it, at its first step. An ask
  // from 내 정보 for the tab is over with this visit.
  visit: (tab: TourTab) => void;
  // 다음: the next step, or the end after the last.
  next: () => void;
  // The tour ends, by its last 다음, 건너뛰기, Android's back button, a press of the lit thing or leaving the tab:
  // Practice ends with it, and every step of the tab counts as seen.
  end: () => void;
  // "앱 둘러보기" in 내 정보: the tab in front, and its tour whether or not it was seen.
  replay: (tab: TourTab) => void;
}

const TabToursContext = createContext<TabTours | null>(null);

const SEEN_KEY = 'tab-tours';
const NONE: ReadonlySet<AnchorName> = new Set();

// The steps seen: what the phone keeps, and what this run of the app added, held here so that a tour that ended is
// not due for a moment more while the cache tells its readers.
function useSeen(): { seen: ReadonlySet<AnchorName> | undefined; see: (steps: readonly AnchorName[]) => void } {
  const queryClient = useQueryClient();
  const userId = myUserId();
  const key = [SEEN_KEY, userId];
  const read = useQuery({ queryKey: key, queryFn: () => readSeenSteps(userId), staleTime: Infinity }).data;
  const [added, setAdded] = useState<ReadonlySet<AnchorName>>(NONE);
  const see = (steps: readonly AnchorName[]): void => {
    const next = new Set([...(read ?? []), ...added, ...steps]);
    setAdded(next);
    queryClient.setQueryData<ReadonlySet<AnchorName>>(key, next);
    void keepSeenSteps(userId, next).catch(() => null);
  };
  return { seen: read === undefined ? undefined : new Set([...read, ...added]), see };
}

// Practice, as the Tour's provider starts and ends it: the screens drawn anew over example data, and over the real
// cache again with every real list fetched anew.
export interface TabPractice {
  start: () => void;
  end: () => void;
}

interface ProviderProps {
  // What the phone keeps of the Tour; undefined until it is read.
  kept: TourKept | null | undefined;
  // The Tour's sheets and steps are down.
  idle: boolean;
  practice: TabPractice;
  children: ReactNode;
}

export function TabToursProvider({ kept, idle, practice, children }: ProviderProps): ReactElement {
  const { seen, see } = useSeen();
  const [run, setRun] = useState<TabTourRun | null>(null);
  // The tab asked for from 내 정보, until its visit, and how many asks there were.
  const [{ asked, asks }, setAsk] = useState<{ asked: TourTab | null; asks: number }>({ asked: null, asks: 0 });
  const wanted = (tab: TourTab): boolean => idle && run === null && (asked === tab || tabTourDue(kept, seen, tab));
  const show = (shown: TabTourRun): void => {
    noteTabTourShown(shown.tab, shown.at);
    setRun(shown);
  };
  const tours: TabTours = {
    run,
    wanted,
    asks,
    visit: (tab) => {
      const starts = wanted(tab);
      if (asked === tab) {
        setAsk({ asked: null, asks });
      }
      if (starts) {
        // Practice first, so that the step's usage event is marked as sent in Practice.
        practice.start();
        show({ tab, at: 0 });
      }
    },
    next: () => {
      if (run !== null && run.at + 1 < TAB_TOURS[run.tab].length) {
        show({ ...run, at: run.at + 1 });
      } else {
        tours.end();
      }
    },
    end: () => {
      if (run === null) {
        return;
      }
      // Noted for the usage events (P08 ticket 21) at the step shown last, while Practice is still on.
      noteTabTourEnded(run.tab, run.at);
      see(tabSteps(run.tab));
      practice.end();
      setRun(null);
    },
    replay: (tab) => {
      setAsk({ asked: tab, asks: asks + 1 });
      router.navigate(`/${tab}`);
    },
  };
  return <TabToursContext value={tours}>{children}</TabToursContext>;
}

export function useTabTours(): TabTours | null {
  return use(TabToursContext);
}

// A tab's tour on its visit: as soon as the tab is in front, if the tour is wanted, before the tab's own lists are
// drawn, so that nothing of the User's own shows on the way to "예시 화면". Leaving the tab ends its tour.
export function useTabTour(tab: TourTab): void {
  const tours = useTabTours();
  const focused = useIsFocused();
  const wanted = tours?.wanted(tab) ?? false;
  const asks = tours?.asks ?? 0;
  const visit = useEffectEvent((): void => {
    tours?.visit(tab);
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
  useLayoutEffect(() => {
    if (focused && wanted) {
      visit();
    }
    // `asks`: an ask from 내 정보 for the tab in front changes neither the focus nor, with a step unseen, `wanted`.
  }, [focused, wanted, asks]);
}
