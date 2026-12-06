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
import { keepSeenSteps, readSeenSteps } from '@/storage/tab-tours';
import { noteTabTourEnded, noteTabTourShown } from '@/telemetry';
import { useAnchors } from './anchors';
import type { TourKept } from './rules';
import type { AnchorName } from './script';
import { nextStepOn, TAB_TOURS, tabSteps, tabTourDue, type TourTab } from './tab-tours';

// The tabs' own tours (P09 ticket 09) as the screens see them: the one running, its 다음, 건너뛰기 and end, a tab's
// visit, and the replay of one from 내 정보.

// The tab whose tour runs, and its step: an index into the tab's steps (`TAB_TOURS`).
export interface TabTourRun {
  tab: TourTab;
  at: number;
  // How many steps this run showed before this one, for the progress dots.
  before: number;
  // Asked for from 내 정보: every step whose thing is on screen, seen or not.
  whole: boolean;
}

export interface TabTours {
  run: TabTourRun | null;
  // The steps seen, which a tour on a visit leaves out; nothing for a tour asked for from 내 정보, and until read.
  left: ReadonlySet<AnchorName>;
  // Whether a visit of the tab would start its tour: a step of it is not seen yet, or it is asked for from 내 정보.
  wanted: (tab: TourTab) => boolean;
  // Counts the asks from 내 정보, so that one for the tab already in front starts its tour too.
  asks: number;
  // The tab came to the front and settled: its tour starts at the first step not seen yet whose thing is on screen,
  // if any. A step whose thing is missing stays unseen, and a later visit that finds it shows it. An ask from 내 정보
  // for the tab is over with this visit, whether or not a thing of it was on screen.
  visit: (tab: TourTab, names: ReadonlySet<AnchorName>) => void;
  // 다음: the next such step whose thing is on screen now, or the end. A thing that came while the tour ran is not
  // missed.
  next: (names: ReadonlySet<AnchorName>) => void;
  // The tour ends, by its last 다음, a press of the lit thing or leaving the tab. The steps it showed are seen; the
  // others wait for a later visit.
  end: () => void;
  // 건너뛰기, or Android's back button: the tour ends and every step of the tab counts as seen.
  skip: () => void;
  // "앱 둘러보기" in 내 정보: the tab in front, and its whole tour whether or not it was seen.
  replay: (tab: TourTab) => void;
}

const TabToursContext = createContext<TabTours | null>(null);

const SEEN_KEY = 'tab-tours';
const NONE: ReadonlySet<AnchorName> = new Set();

function useSeen(): { seen: ReadonlySet<AnchorName> | undefined; see: (steps: readonly AnchorName[]) => void } {
  const queryClient = useQueryClient();
  const userId = myUserId();
  const key = [SEEN_KEY, userId];
  const seen = useQuery({ queryKey: key, queryFn: () => readSeenSteps(userId), staleTime: Infinity }).data;
  const see = (steps: readonly AnchorName[]): void => {
    // From what the cache holds now, so that two calls in one press both stay.
    const next = new Set([...(queryClient.getQueryData<ReadonlySet<AnchorName>>(key) ?? []), ...steps]);
    queryClient.setQueryData<ReadonlySet<AnchorName>>(key, next);
    void keepSeenSteps(userId, next).catch(() => null);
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

// What the run's step lights: it counts as seen once the step comes on screen.
function litBy({ tab, at }: TabTourRun): readonly AnchorName[] {
  const step = TAB_TOURS[tab][at];
  return step === undefined ? [] : [step.anchor];
}

// No run, for where a tour ends: the end of the one that ran is noted for the usage events (P08 ticket 21), at the
// step it showed last.
function over(run: TabTourRun | null): null {
  if (run !== null) {
    noteTabTourEnded(run.tab, run.at);
  }
  return null;
}

export function TabToursProvider({ kept, idle, children }: ProviderProps): ReactElement {
  const { seen, see } = useSeen();
  const [run, setRun] = useState<TabTourRun | null>(null);
  // The tab asked for from 내 정보, until its visit, and how many asks there were.
  const [{ asked, asks }, setAsk] = useState<{ asked: TourTab | null; asks: number }>({ asked: null, asks: 0 });
  const wanted = (tab: TourTab): boolean => idle && (asked === tab || tabTourDue(kept, seen, tab));
  const left = run === null || run.whole ? NONE : (seen ?? NONE);
  const show = (shown: TabTourRun): void => {
    noteTabTourShown(shown.tab, shown.at);
    see(litBy(shown));
    setRun(shown);
  };
  const tours: TabTours = {
    run,
    left,
    wanted,
    asks,
    visit: (tab, names) => {
      const whole = asked === tab;
      const at = run === null && wanted(tab) ? nextStepOn(tab, -1, names, whole ? NONE : seen) : null;
      setAsk({ asked: whole ? null : asked, asks });
      if (at !== null) {
        show({ tab, at, before: 0, whole });
      }
    },
    next: (names) => {
      const at = run === null ? null : nextStepOn(run.tab, run.at, names, left);
      if (run !== null && at !== null) {
        show({ ...run, at, before: run.before + 1 });
      } else {
        tours.end();
      }
    },
    end: () => {
      setRun(over(run));
    },
    skip: () => {
      if (run !== null) {
        see(tabSteps(run.tab));
      }
      setRun(over(run));
    },
    replay: (tab) => {
      setRun(null);
      setAsk({ asked: tab, asks: asks + 1 });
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

// A tab's tour on its visit: once the tab is in front and settled, if the tour is wanted. A step whose thing is
// missing waits for a later visit. Leaving the tab ends its tour, and the steps not shown yet wait too.
export function useTabTour(tab: TourTab): void {
  const tours = useTabTours();
  const anchors = useAnchors();
  const focused = useIsFocused();
  const wanted = tours?.wanted(tab) ?? false;
  const asks = tours?.asks ?? 0;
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
    // `asks`: an ask from 내 정보 for the tab in front changes neither the focus nor, with a step unseen, `wanted`.
  }, [focused, wanted, asks]);
}
