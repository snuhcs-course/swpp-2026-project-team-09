/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { type RefObject, useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { shuttleQuery } from '@/api/queries';
import type { LatLng } from '@/api/types';
import { kindTone, useToast } from '@/design-system';
import type { RouteTarget } from '@/features/map/route-target';
import { useWalkingRoute } from '@/features/map/use-walking-route';
import { nearestAlong, sliceAlong } from '@/features/shuttle/line';
import { toShuttleView } from '@/features/shuttle/adapter';
import { type FitPadding, type LineStyle, MAIN_GATE, type MapLine } from '@/map';
import { ROUTE_PADDING } from './layout';
import type { MainMap } from './use-main-map';
import type { Me } from './use-me';

// The route line as the `Main` frame draws it: dots of the Quest's colour, the party's navy (`kindTone`), 3 wide, a dash
// of 2 after each gap of 6.
export const ROUTE_STYLE: LineStyle = { color: kindTone.party.ink, width: 3, dash: [2, 6] };

const RIDE_ID = 'walking-route:ride';

// The shuttle's ride on a route: its line in the shuttle's colour, wider than a walk (P06-173).
export const RIDE_STYLE: LineStyle = { color: kindTone.shuttle.ink, width: 5 };

export const NO_WAY = '길을 찾지 못했어요';

export interface MainRoute {
  // For `<Map>`: the route's first walk, or null.
  line: MapLine | null;
  // Every line of the route: the walk, or the walk to the shuttle, its ride and the walk on (P06-173).
  lines: readonly MapLine[];
  // "길찾기": draws the way the answer measured (P06-173), from `from` when it gives one, such as the main gate off
  // campus, else from the User's position, to the place, by the shuttle's ride when it gives one, in place of the line
  // that is drawn; brings the whole way into view, with no toast (P06-189); the same way pressed again only brings it into view again. Without a start it draws nothing and answers false:
  // it shows the explanation before the location prompt when the permission is missing, and otherwise brings the
  // map to the place and says why, "캠퍼스 밖에 있어요" off campus. Nothing is drawn later for it either, when the
  // position comes. `padding` fits the way into what a sheet leaves of the map, such as the 새내기 가이드's
  // (`ROUTE_PADDING` by default).
  routeTo: (place: RouteTarget, padding?: FitPadding) => boolean;
  // A tap on empty map (P15 ticket 55): drops the line that is drawn or on its way. A "길찾기" draws again as before.
  clear: () => void;
}

// Calls back when the screen is left: it loses the focus or is closed.
function useLeaving(onLeave: () => void): void {
  const leave = useEffectEvent(onLeave);
  useFocusEffect(
    useCallback(
      () => (): void => {
        leave();
      },
      [],
    ),
  );
}

// Drops the route that is drawn or on its way and any toast still to come for it: for a tap on empty map, and for
// leaving the screen.
function useDismiss(clear: () => void, wanted: RefObject<boolean>): () => void {
  return useCallback((): void => {
    wanted.current = false;
    clear();
  }, [clear, wanted]);
}

// The main screen's one route: the way a "길찾기" asks for, and none by itself. The screen drew the way to the User's
// next Quest when it opened, a walk with no word on what the line was; that is gone (2026-12-17). Leaving the screen
// drops whatever is drawn, and `clear` drops what is drawn or on its way.
// The ride drawn: the part of the shuttle's loop from the boarding stop to the alighting stop, once the loop is known;
// `failed` when the loop cannot be had, as a walk's leg not found.
function useRide(ride: RouteTarget['ride'] | null): { line: MapLine | null; failed: boolean } {
  const asked = ride !== null && ride !== undefined;
  const { data, isLoadingError } = useQuery({ ...shuttleQuery, enabled: asked });
  const drawn = useMemo(() => {
    if (ride === null || ride === undefined || data === undefined) {
      return null;
    }
    const { line } = toShuttleView(data);
    const points = sliceAlong(line, nearestAlong(line, ride.board), nearestAlong(line, ride.alight));
    return { id: RIDE_ID, points, style: RIDE_STYLE };
  }, [ride, data]);
  // Only a loop never had: a refetch that fails keeps the loop drawn (#974's review).
  return { line: drawn, failed: asked && isLoadingError };
}

// A walk's line, once its route is found.
function walkLine(route: ReturnType<typeof useWalkingRoute>['route'], id: string): MapLine | null {
  return route?.status === 'OK' ? { id, points: route.route.line, style: ROUTE_STYLE } : null;
}

interface Legs {
  // The way from `start` to `to`: one walk, or by `ride`'s shuttle the walk to it, the ride and the walk on.
  ask: (start: LatLng, to: LatLng, ride?: RouteTarget['ride']) => void;
  clear: () => void;
  failed: boolean;
  first: MapLine | null;
  lines: readonly MapLine[];
}

// The legs of the route drawn (P06-173).
export function useLegs(): Legs {
  const walk = useWalkingRoute();
  const walkOn = useWalkingRoute();
  const [ride, setRide] = useState<RouteTarget['ride'] | null>(null);
  const { line: rideLine, failed: rideFailed } = useRide(ride);
  const { clear: clearWalk, ask: askWalk } = walk;
  const { clear: clearOn, ask: askOn } = walkOn;
  const clear = useCallback((): void => {
    clearWalk();
    clearOn();
    setRide(null);
  }, [clearWalk, clearOn]);
  const ask = useCallback(
    (start: LatLng, to: LatLng, by?: RouteTarget['ride']): void => {
      setRide(by ?? null);
      if (by === undefined) {
        clearOn();
        askWalk(start, to);
      } else {
        askWalk(start, by.board);
        askOn(by.alight, to);
      }
    },
    [askWalk, askOn, clearOn],
  );
  const notOk = (route: typeof walk.route): boolean => route !== undefined && route.status !== 'OK';
  const failed = walk.isError || walkOn.isError || rideFailed || notOk(walk.route) || notOk(walkOn.route);
  const first = useMemo(() => walkLine(walk.route, 'walking-route'), [walk.route]);
  const last = useMemo(() => walkLine(walkOn.route, 'walking-route:on'), [walkOn.route]);
  const lines = useMemo(
    () => [first, rideLine, last].flatMap((one) => (one === null ? [] : [one])),
    [first, rideLine, last],
  );
  return { ask, clear, failed, first, lines };
}

function wayKey(points: readonly LatLng[]): string {
  return points.map(({ latitude, longitude }) => `${String(latitude)},${String(longitude)}`).join(' ');
}

// A way the User asked for that is not found says so; a leg not found takes the whole way away, so that no ride or
// walk is left drawn alone (#974's review).
function useSaysNoWay(failed: boolean, wanted: RefObject<boolean>, clear: () => void): void {
  const showToast = useToast();
  useEffect(() => {
    if (failed && wanted.current) {
      wanted.current = false;
      clear();
      showToast(NO_WAY, { icon: 'failure' });
    }
  }, [failed, wanted, showToast, clear]);
}

export function useRoute(map: MainMap, me: Me): MainRoute {
  const legs = useLegs();
  const { ask, clear } = legs;
  const from = me.position;
  // The route at hand is one the User asked for: only that one says when no way is found.
  const wanted = useRef(false);
  // The way the User asked for last, by its points, while it is drawn or on its way.
  const drawn = useRef<string | null>(null);
  const dismiss = useDismiss(clear, wanted);
  useLeaving(dismiss);
  useSaysNoWay(legs.failed, wanted, clear);
  const routeTo: MainRoute['routeTo'] = ({ position, from: given, ride: by }, padding = ROUTE_PADDING) => {
    // Off campus every 길찾기 walks from the main gate, as the main server measures a way from there (the owner's phone,
    // 2026-12-02): a card or an answer that says no start of its own is walked from the gate too.
    const measured = given ?? (me.offCampus ? { label: '정문', position: MAIN_GATE } : undefined);
    const start = measured?.position ?? from;
    if (measured === undefined && me.permission === 'checking') {
      return false;
    }
    if (start === null) {
      if (!me.sayWhyNotHere()) {
        map.goTo(position, 'pins', true);
      }
      return false;
    }
    const points = by === undefined ? [start, position] : [start, by.board, by.alight, position];
    // The same way pressed again is not asked again: the camera is only brought to the whole of it (P06-189, 가).
    const key = wayKey(points);
    if (drawn.current !== key || legs.lines.length === 0) {
      wanted.current = true;
      drawn.current = key;
      ask(start, position, by);
    }
    // No toast for a way drawn: the card it belongs to says where it leads (P06-189).
    map.fitTo(points, padding);
    return true;
  };
  const drop = useCallback((): void => {
    drawn.current = null;
    dismiss();
  }, [dismiss]);
  return { line: legs.first, lines: legs.lines, routeTo, clear: drop };
}
