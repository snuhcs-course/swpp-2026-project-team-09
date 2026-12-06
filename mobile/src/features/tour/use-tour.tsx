/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { hashKey, type QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { createContext, type ReactElement, type ReactNode, use, useEffect, useRef, useState } from 'react';
import { startPracticeClient } from '@/api/client';
import { endPractice } from '@/api/practice';
import { LOBBY_KEY } from '@/api/queries';
import { createQueryClient } from '@/api/query-client';
import type { Lobby } from '@/api/types';
import { myUserId } from '@/auth/sign-in';
import { keepTour, readTour } from '@/storage/tour';
import { noteOnboardingStep, noteTourMove } from '@/telemetry';
import { TourAnchorsProvider } from './anchors';
import {
  holdsScreen,
  IDLE,
  moveOf,
  phaseAtStart,
  practising,
  type TourEvent,
  type TourKept,
  type TourPhase,
} from './rules';
import { SHAPE } from './script';
import { TabToursProvider } from './use-tab-tours';

export interface Tour {
  phase: TourPhase;
  // "1분 둘러보기", or "이어서 둘러보기" on the resume sheet.
  accept: () => void;
  // "건너뛰기": the Tour is not offered again by itself.
  decline: () => void;
  // 다음, or a press of the lit thing.
  next: () => void;
  // "건너뛰기" in the guide's bubble: the Tour ends at once and Practice with it, and it is not offered again by itself.
  skip: () => void;
  // "진짜로 시작하기" on the end sheet.
  close: () => void;
  // "앱 둘러보기" in 내 정보: the Tour from its first chapter, whatever the phone keeps.
  replay: () => void;
}

const TourContext = createContext<Tour | null>(null);

const TOUR_KEY = 'tour';

// The Tour after Onboarding left, for the set-up's steps (P08 ticket 18): under the step the tour of the tabs had, so
// that the beta's counts go on. A replay from 내 정보 is not a set-up step.
function noteLeft(phase: TourPhase, event: TourEvent, next: TourPhase): void {
  noteTourMove(phase, next);
  const replayed = phase.kind === 'running' && phase.replay;
  if (replayed || next.kind !== 'idle') {
    return;
  }
  if (event === 'decline' || event === 'skip') {
    noteOnboardingStep('tab_tour', true);
  } else if (event === 'close') {
    noteOnboardingStep('tab_tour', false);
  }
}

// What the phone keeps of the Tour, read once for the signed-in User and changed with each press.
function useKept(): { kept: TourKept | null | undefined; keep: (kept: TourKept) => void } {
  const queryClient = useQueryClient();
  const userId = myUserId();
  const key = [TOUR_KEY, userId];
  const kept = useQuery({ queryKey: key, queryFn: () => readTour(userId), staleTime: Infinity }).data;
  const keep = (next: TourKept): void => {
    queryClient.setQueryData<TourKept | null>(key, next);
    void keepTour(userId, next).catch(() => null);
  };
  return { kept, keep };
}

// The Tour's phase: what the phone keeps decides it once it is read, and the presses after that.
function usePhase(kept: TourKept | null | undefined): [TourPhase, (phase: TourPhase) => void] {
  const [pressed, setPressed] = useState<TourPhase | null>(null);
  if (pressed !== null) {
    return [pressed, setPressed];
  }
  const atStart = kept === undefined ? IDLE : phaseAtStart(kept, SHAPE, { offerUnknown: true, resumes: true });
  return [atStart, setPressed];
}

// The map in front, from wherever the User is: a screen above the tabs is dismissed down to them, since `navigate` from
// one would push a second tab navigator over it.
export function toMap(): void {
  if (router.canDismiss()) {
    router.dismissTo('/main');
  } else {
    router.navigate('/main');
  }
}

// Practice's own query cache (ADR 0016), made when Practice starts and dropped when it ends, when every key of the
// real cache is fetched again so that nothing Practice answered stays behind. The Tour's Practice draws every screen
// anew over it. A tab's own tour's is `inPlace`: only that tab is drawn over it (`TabTourGround`), and the other
// screens stay as they are over the real cache, with what they hold, as the map's conversations.
function usePracticeCache(): {
  cache: QueryClient | null;
  // Practice's cache when every screen is drawn over it, as for the Tour: a tab's tour puts it under its own tab alone.
  whole: QueryClient | null;
  start: (inPlace?: boolean) => void;
  end: () => void;
  // Counts each Practice, so that the screens are drawn anew over each cache.
  round: number;
} {
  const real = useQueryClient();
  const [practice, setPractice] = useState<{ cache: QueryClient; inPlace: boolean } | null>(null);
  const round = useRef(0);
  // The real cache's keys fetched while Practice lasts, and the end of the watch for them.
  const fetched = useRef(new Set<string>());
  const unwatch = useRef<(() => void) | null>(null);
  return {
    cache: practice?.cache ?? null,
    whole: practice !== null && !practice.inPlace ? practice.cache : null,
    round: round.current,
    start: (inPlace = false) => {
      // The User's own name and department from the Lobby the real cache holds, for where Practice shows the User.
      const profile = real.getQueryData<Lobby>(LOBBY_KEY)?.profile;
      startPracticeClient(myUserId(), profile && { name: profile.name, department: profile.department });
      fetched.current = new Set();
      unwatch.current?.();
      unwatch.current = real.getQueryCache().subscribe((event) => {
        if (event.type === 'updated' && event.action.type === 'fetch') {
          fetched.current.add(event.query.queryHash);
        }
      });
      round.current += 1;
      setPractice({ cache: createQueryClient(), inPlace });
    },
    end: () => {
      endPractice();
      unwatch.current?.();
      unwatch.current = null;
      practice?.cache.clear();
      setPractice(null);
      // A real key fetched while Practice lasted was answered by Practice: by a tab's tour that started while its tab
      // was drawn, or by a screen that stayed over the real cache during a tab's tour. Each is emptied and fetched
      // again, so that no example shows without "예시 화면". The Lobby is not Practice's and stays.
      const lobby = hashKey(LOBBY_KEY);
      void real.resetQueries({
        predicate: ({ queryHash }) => queryHash !== lobby && fetched.current.has(queryHash),
      });
      void real.invalidateQueries({ refetchType: 'all' });
    },
  };
}

// The Tour (P09) for the signed-in place: its phase and presses for the Tour's layer and 내 정보, the anchors the
// screens register, and Practice. While Practice lasts, `children` (the screens) are drawn anew over Practice's own
// query cache, and again over the real one when it ends; the app's one client answers from the Practice client. A
// tab's own tour starts and ends Practice in place: its tab alone is drawn anew.
// `outside` is drawn over the real cache whatever the Tour does, and only while there is no Practice.
// The Tour as the screens see it: where it stands, and a press for each of its events.
function tourOf(phase: TourPhase, dispatch: (event: TourEvent) => void): Tour {
  const press = (event: TourEvent) => (): void => {
    dispatch(event);
  };
  return {
    phase,
    accept: press('accept'),
    decline: press('decline'),
    next: press('next'),
    skip: press('skip'),
    close: press('close'),
    replay: press('replay'),
  };
}

// The screens over Practice's cache while every screen is in Practice, drawn anew for each Practice and at its end,
// and over the real cache otherwise.
function Screens({
  over,
  round,
  children,
}: {
  over: QueryClient | null;
  round: number;
  children: ReactNode;
}): ReactElement {
  const real = useQueryClient();
  return (
    <QueryClientProvider client={over ?? real} key={over === null ? 'real' : `practice-${String(round)}`}>
      {children}
    </QueryClientProvider>
  );
}

export function TourProvider({ children, outside }: { children: ReactNode; outside?: ReactNode }): ReactElement {
  const { kept, keep } = useKept();
  const [phase, setPhase] = usePhase(kept);
  const practice = usePracticeCache();
  // A session that ends during Practice, by a sign-out or a refused token, takes the Tour away without a press:
  // Practice ends with it, so the next sign-in reaches the server.
  useEffect(
    () => (): void => {
      endPractice();
    },
    [],
  );
  const dispatch = (event: TourEvent): void => {
    const move = moveOf(phase, event, SHAPE);
    if (move.phase === phase) {
      return;
    }
    noteLeft(phase, event, move.phase);
    const was = practising(phase);
    const now = practising(move.phase);
    if (now && !was) {
      practice.start();
      toMap();
    } else if (was && !now) {
      practice.end();
      toMap();
    }
    if (move.keep !== undefined) {
      keep(move.keep);
    }
    setPhase(move.phase);
  };
  const tour = tourOf(phase, dispatch);
  return (
    <TourContext value={tour}>
      <TourHoldsContext value={kept === undefined || holdsScreen(phase)}>
        <TourAnchorsProvider>
          <TabToursProvider idle={phase.kind === 'idle'} kept={kept} practice={practice}>
            {practice.cache === null ? outside : null}
            <Screens over={practice.whole} round={practice.round}>
              {children}
            </Screens>
          </TabToursProvider>
        </TourAnchorsProvider>
      </TourHoldsContext>
    </TourContext>
  );
}

export function useTour(): Tour {
  const tour = use(TourContext);
  if (tour === null) {
    throw new Error('The Tour must be used inside a TourProvider');
  }
  return tour;
}

const TourHoldsContext = createContext(false);

// Whether the Tour's sheets or steps hold the main screen, or what the phone keeps of it is not read yet: the first
// run's cards and the once-only hints wait.
export function useTourHolds(): boolean {
  return use(TourHoldsContext);
}
