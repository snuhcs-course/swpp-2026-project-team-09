/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type FetchStatus, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import type { MapScene, Plan } from '@/api/assistant-types';
import { apiClient } from '@/api/client';
import { shuttleQuery } from '@/api/queries';
import type { WalkingRoute } from '@/api/walking-route-types';
import {
  endsOf,
  linesOn,
  linesOfEnds,
  noPath,
  pathsOf,
  type Walk,
  walksOf,
  walksToAsk,
} from '@/features/assistant/answer-walks';
import { linesAlongRides, ridesOf } from '@/features/assistant/answer-rides';
import { withDots } from '@/features/assistant/meal-marks';
import { shuttleLegsOf, shuttleWalks, type Ways } from '@/features/assistant/shuttle-legs';
import { measureLine } from '@/features/shuttle/line';
import type { MapLine } from '@/map';

// At most this many walks of the scene on screen are asked for: a Plan of three people has the User's way and the
// two Friends' ways to the place, and the way on to the next Class comes after them. Each costs one route of the
// team's Kakao quota of 1,000 a day (`main-server/README.md`), so a larger scene keeps its other walks straight.
export const WALKS_PER_SCENE = 3;

// Apart from the everyday route's key, whose entries hold the User's own askings.
const ANSWER_WALK_KEY = ['answer-walk'] as const;

function walkKey(walk: Walk): readonly unknown[] {
  return [...ANSWER_WALK_KEY, endsOf(walk)];
}

interface Answer {
  route: WalkingRoute | undefined;
  // On its way: asked, neither answered nor failed yet, and not held while the phone is offline, when the line stays
  // straight.
  waiting: boolean;
  // Failed, or answered with no path.
  lost: boolean;
}

function answersOf(
  results: readonly {
    data: WalkingRoute | undefined;
    isPending: boolean;
    isError: boolean;
    fetchStatus: FetchStatus;
  }[],
): Answer[] {
  return results.map(({ data, isPending, isError, fetchStatus }) => ({
    route: data,
    waiting: isPending && fetchStatus === 'fetching',
    lost: data === undefined ? isError : noPath(data),
  }));
}

export interface WalkState {
  paths: Ways['paths'];
  waiting: ReadonlySet<string>;
  lost: ReadonlySet<string>;
}

// The ends of the walks asked for whose answers say `which`.
function endsWhere(
  asked: readonly Walk[],
  results: readonly Answer[],
  which: (answer: Answer) => boolean,
): Set<string> {
  return new Set(
    asked.flatMap((walk, at) => {
      const answer = results[at];
      return answer !== undefined && which(answer) ? [endsOf(walk)] : [];
    }),
  );
}

// The paths of a scene's walks, by their lines' ids, once found, the lines of those still on their way, and those of
// the walks asked for that failed or found no path. Only the scene on screen is asked for: at most `WALKS_PER_SCENE`
// walks, each pair of ends once, never a shuttle's ride.
// Kakao's policy keeps a route from being stored: a path is held only while the answer that draws it is on screen
// (`useWalksHeldWhile`), in the running app's memory, so that a place of that answer chosen again asks nothing (P04
// ticket 75). A request whose scene leaves the screen is given up (the query's `signal`). A failure is retried as the
// everyday route's is, and not again when its scene comes back while it is still known. A walk failed or with no path
// has none.
export function useWalkPaths(walks: readonly Walk[]): WalkState {
  const asked = useMemo(() => walksToAsk(walks, WALKS_PER_SCENE), [walks]);
  const results = useQueries({
    queries: asked.map((walk) => ({
      queryKey: walkKey(walk),
      queryFn: ({ signal }: { signal: AbortSignal }): Promise<WalkingRoute> =>
        apiClient.findWalkingRoute(walk.from, walk.to, signal),
      staleTime: Infinity,
      gcTime: Infinity,
      retryOnMount: false,
    })),
    combine: answersOf,
  });
  const found = useMemo(
    () =>
      new Map(
        asked.flatMap((walk, at): [string, WalkingRoute][] => {
          const route = results[at]?.route;
          return route === undefined ? [] : [[endsOf(walk), route]];
        }),
      ),
    [asked, results],
  );
  return useMemo(
    () => ({
      paths: pathsOf(walks, found),
      waiting: linesOfEnds(
        walks,
        endsWhere(asked, results, ({ waiting }) => waiting),
      ),
      lost: linesOfEnds(
        walks,
        endsWhere(asked, results, ({ lost }) => lost),
      ),
    }),
    [walks, found, asked, results],
  );
}

// Drops every walk's path no scene on screen draws once what holds them changes: the answer or the Lookup on screen
// (`frame`, null with none) or the received invitation's or made Quest's card (`card`). A new answer and a closed one
// drop the paths of the one before; choosing between the places of one answer, and the keyboard taking its card away
// and back, keep them. Called after the hooks that ask for walks, whose requests have moved to the scene on screen by
// then.
export function useWalksHeldWhile(frame: object | null, card: object | null): void {
  const client = useQueryClient();
  useEffect(() => {
    client.removeQueries({ queryKey: ANSWER_WALK_KEY, predicate: (query) => query.getObserversCount() === 0 });
  }, [client, frame, card]);
}

// A scene's lines with its walks along their paths (`useWalkPaths`), joined onto their ends. A walk's line is not
// drawn while its path is on its way, nor once it was asked for and failed or found none (`linesOn`); a walk past
// those asked for is drawn as the main server gave it.
//
// A ride by the shuttle that the scene gives stop by stop is drawn along the shuttle's road once the road is known
// (`linesAlongRides`), and straight until then.
export function useAnswerWalks(lines: readonly MapLine[], routes: MapScene['routes']): readonly MapLine[] {
  const walks = useMemo(() => walksOf(routes), [routes]);
  const { paths, waiting, lost } = useWalkPaths(walks);
  const rides = useMemo(() => ridesOf(routes), [routes]);
  const { data: shuttle } = useQuery({ ...shuttleQuery, enabled: rides.length > 0 });
  const loop = useMemo(() => (shuttle === undefined ? null : measureLine(shuttle.line)), [shuttle]);
  return useMemo(
    () => withDots(linesAlongRides(linesOn(lines, paths, new Set([...waiting, ...lost])), rides, loop)),
    [lines, paths, waiting, lost, rides, loop],
  );
}

const NO_ROUTES: MapScene['routes'] = [];

// A meal Plan's ways (P04 ticket 41): its walks' paths, those to and from the stops of its legs by the shuttle among
// them, and those legs, along the shuttle's road line once its route is known.
export function useMealWays(plan: Plan | undefined): Ways {
  const routes = plan?.scene.routes ?? NO_ROUTES;
  const byShuttle = routes.some(({ mode }) => mode === 'shuttle');
  const { data: shuttle = null } = useQuery({ ...shuttleQuery, enabled: byShuttle });
  const legs = useMemo(
    () => (plan === undefined || !byShuttle ? [] : shuttleLegsOf(plan, shuttle)),
    [plan, byShuttle, shuttle],
  );
  const walks = useMemo(() => [...walksOf(routes), ...shuttleWalks(legs)], [routes, legs]);
  const { paths, waiting, lost } = useWalkPaths(walks);
  return useMemo(() => ({ paths, waiting, lost, legs }), [paths, waiting, lost, legs]);
}
