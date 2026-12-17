/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import type { LatLng } from '@/api/types';
import type { FitPadding } from '@/map';
import type { MainRoute } from '../use-route';

// A guide's 길찾기 draws the everyday map's walking route, as a building card's does. The route a guide drew leaves with
// the guide, whichever way it closes (✕, ‹, Android's back button, or giving way to a card or the Assistant), so that
// nothing of a closed guide stays on the everyday map (P06 ticket 91). A route drawn outside a guide is left alone.
export function useGuideRoute(
  open: boolean,
  route: Pick<MainRoute, 'routeTo' | 'clear'>,
  // What the guide's lowered sheet leaves of the map, which the way is fitted into (`guideRoutePadding`).
  padding: FitPadding,
): (place: { title: string; position: LatLng }) => void {
  const drawn = useRef(false);
  const clear = useEffectEvent(() => {
    route.clear();
  });
  useEffect(() => {
    if (!open && drawn.current) {
      drawn.current = false;
      clear();
    }
  }, [open]);
  const { routeTo } = route;
  return useCallback(
    (place) => {
      // `routeTo` draws nothing while the phone's place is unknown, off campus or not allowed: a line drawn before,
      // by a building card, is then not the guide's (#842's review). The way is fitted over the
      // guide's low sheet, to which the press lowers it (#854's review).
      drawn.current = routeTo(place, padding) || drawn.current;
    },
    [routeTo, padding],
  );
}
