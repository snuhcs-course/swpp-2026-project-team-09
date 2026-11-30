/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import type { LatLng } from '@/api/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MainRoute } from '../use-route';
import { guideRoutePadding } from './use-guide-map';

// A guide's 길찾기 draws the everyday map's walking route, as a building card's does. The route a guide drew leaves with
// the guide, whichever way it closes (✕, ‹, Android's back button, or giving way to a card or the Assistant), so that
// nothing of a closed guide stays on the everyday map (P06 ticket 91). A route drawn outside a guide is left alone.
export function useGuideRoute(
  open: boolean,
  route: Pick<MainRoute, 'routeTo' | 'clear'>,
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
  const { bottom } = useSafeAreaInsets();
  return useCallback(
    (place) => {
      // `routeTo` draws nothing while the phone's place is unknown, off campus or not allowed: a line drawn before,
      // by a building card or the opening route, is then not the guide's (#842's review). The way is fitted over the
      // guide's low sheet, to which the press lowers it (#854's review).
      drawn.current = routeTo(place, guideRoutePadding(bottom)) || drawn.current;
    },
    [routeTo, bottom],
  );
}
