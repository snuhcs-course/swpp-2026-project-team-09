/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { type Room, routePaddingOver } from './layout';
import type { MainRoute } from './use-route';
import type { Selection } from './use-selection';

// What the open card is, so that a way drawn from it goes when another takes its place or it closes.
function cardKey(selection: Pick<Selection, 'selected' | 'place' | 'friend' | 'mine'>): string | null {
  if (selection.mine) {
    return 'mine';
  }
  return selection.place?.id ?? selection.friend ?? selection.selected?.id ?? null;
}

// A route belongs to its card (P06-189): a card's 길찾기 keeps the card open and fits the way into the map above it,
// and the way goes when the card closes or another card is chosen. The opening route, which no card asked for, keeps
// its own rule: a tap on empty map or a 길찾기 replaces it.
export function useCardRoute(
  route: MainRoute,
  selection: Pick<Selection, 'selected' | 'place' | 'friend' | 'mine'>,
  room: Pick<Room, 'cardHeight' | 'lowered'>,
): MainRoute {
  const owner = useRef<string | null>(null);
  const key = cardKey(selection);
  const { clear } = route;
  useEffect(() => {
    if (owner.current !== null && owner.current !== key) {
      owner.current = null;
      clear();
    }
  }, [key, clear]);
  const routeTo = useCallback<MainRoute['routeTo']>(
    (target, padding) => {
      const drawn = route.routeTo(target, padding ?? routePaddingOver(room));
      if (drawn) {
        owner.current = key;
      }
      return drawn;
    },
    [route, room, key],
  );
  return useMemo(() => ({ ...route, routeTo }), [route, routeTo]);
}
