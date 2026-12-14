/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useRef } from 'react';
import type { LookupAction } from '@/api/lookup-types';
import { usePlaceGuide } from '@/features/assistant/use-place-guide';
import type { CardView } from '@/features/map/adapter';
import { type RouteTarget, targetOfGuide } from '@/features/map/route-target';
import type { MainRoute } from './use-route';

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

// The way of a card by the shuttle, from the main server's way to its Place: to the card's own point, by the ride the
// answer gives. Null for a way that takes no shuttle, which the walk already drawn is.
export function shuttleWayOf(
  card: Pick<CardView, 'title' | 'position'>,
  guide: GuideAction | null,
): RouteTarget | null {
  if (guide?.ride === undefined) {
    return null;
  }
  return { ...targetOfGuide(guide), title: card.title, position: card.position };
}

// A card's "길찾기": the walk there at once, then by the shuttle when the main server's way to the card's Place takes
// it, as a building's card gives. An answer that fails, or comes after the card closed, leaves the walk.
export function useCardWay(route: Pick<MainRoute, 'routeTo'>): (card: CardView) => void {
  const guideTo = usePlaceGuide();
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return (): void => {
      open.current = false;
    };
  }, []);
  const { routeTo } = route;
  return useCallback(
    (card) => {
      if (!routeTo(card) || card.placeId === undefined) {
        return;
      }
      guideTo(card.placeId)
        .then((guide) => {
          const way = shuttleWayOf(card, guide);
          if (open.current && way !== null) {
            routeTo(way);
          }
        })
        .catch(() => null);
    },
    [routeTo, guideTo],
  );
}
