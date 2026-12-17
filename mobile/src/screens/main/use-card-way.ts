/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useFocusEffect } from 'expo-router';
import { type RefObject, useCallback, useEffect, useRef } from 'react';
import type { LookupAction } from '@/api/lookup-types';
import type { LatLng } from '@/api/types';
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

const sameSpot = (one: LatLng, other: LatLng): boolean =>
  one.latitude === other.latitude && one.longitude === other.longitude;

// The shuttle way a card's "길찾기" drew, kept for as long as that card stays chosen and its screen in front: also while
// the answer frame hides the card, so that the next press brings that way into view and does not draw the walk over it.
export type KeptWay = RefObject<RouteTarget | null>;

export function useKeptWay(cardId: string | null): KeptWay {
  const kept = useRef<RouteTarget | null>(null);
  useEffect(
    () => (): void => {
      kept.current = null;
    },
    [cardId],
  );
  useFocusEffect(
    useCallback(
      () => (): void => {
        kept.current = null;
      },
      [],
    ),
  );
  return kept;
}

// A card's "길찾기": the walk there at once, then by the shuttle when the main server's way to the card's Place takes
// it, as a building's card gives. Only the answer to the last press draws, and none after the card closed or its screen
// was left, also when the User came back before it: leaving dropped the way. A second press brings the shuttle way
// that was drawn into view again, with no walk in between (P06-189): the answer asked anew changes it only when the
// way changed.
export function useCardWay(route: Pick<MainRoute, 'routeTo'>, byShuttle: KeptWay): (card: CardView) => void {
  const guideTo = usePlaceGuide();
  // Counts the presses, and the leavings of the card and of its screen: an answer draws only while its own press is
  // the last of them.
  const turn = useRef(0);
  useFocusEffect(
    useCallback(
      () => (): void => {
        turn.current += 1;
      },
      [],
    ),
  );
  const { routeTo } = route;
  return useCallback(
    (card) => {
      turn.current += 1;
      const mine = turn.current;
      if (byShuttle.current !== null && !sameSpot(byShuttle.current.position, card.position)) {
        byShuttle.current = null;
      }
      if (!routeTo(byShuttle.current ?? card) || card.placeId === undefined) {
        return;
      }
      guideTo(card.placeId)
        .then((guide) => {
          if (turn.current !== mine) {
            return;
          }
          const way = shuttleWayOf(card, guide);
          if (way !== null) {
            byShuttle.current = way;
            routeTo(way);
          } else if (byShuttle.current !== null) {
            byShuttle.current = null;
            routeTo(card);
          }
        })
        .catch(() => null);
    },
    [routeTo, guideTo, byShuttle],
  );
}
