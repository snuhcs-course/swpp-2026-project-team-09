/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { LatLng } from '@/api/types';
import { type MapLine, type MapMarker, type MarkerLook, useMarkerImages } from '@/map';
import { type Room, routePaddingOver } from './layout';
import type { MainRoute } from './use-route';
import type { Selection } from './use-selection';

const END_LOOKS: readonly MarkerLook[] = [{ kind: 'route-start' }, { kind: 'route-end' }];

// Over the marks of places, under the Avatars: the ends are the way's, and a face at the start stays seen.
const END_ORDER = 1;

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

// How far apart in degrees two lines' ends may be and still be joined, about 60 m: a walk ends at a stop, and the
// shuttle's road line starts at the nearest point of its loop.
const JOINED = 0.0006;

function joined(one: LatLng | undefined, other: LatLng | undefined): boolean {
  return (
    one !== undefined &&
    other !== undefined &&
    Math.abs(one.latitude - other.latitude) < JOINED &&
    Math.abs(one.longitude - other.longitude) < JOINED
  );
}

// The two ends of a way drawn as lines in order, each starting where the one before ends: a walk, or a walk, a ride and
// a walk. Lines that are no one way, as an answer's several ways, have none.
export function connectedEnds(lines: readonly MapLine[]): MainRoute['ends'] {
  const start = lines[0]?.points[0];
  const end = lines.at(-1)?.points.at(-1);
  const one = lines.every((line, at) => at === 0 || joined(lines[at - 1]?.points.at(-1), line.points[0]));
  return start === undefined || end === undefined || !one ? null : { start, end };
}

// The open round at the way's start and the filled one at its end, the same on every way drawn (P06-189).
export function useRouteEnds(ends: MainRoute['ends']): readonly MapMarker[] {
  const [start, end] = useMarkerImages(END_LOOKS);
  return useMemo(() => {
    if (ends === null || start === undefined || end === undefined) {
      return [];
    }
    return [
      { id: 'route-start', name: '출발', position: ends.start, image: start, order: END_ORDER, passive: true },
      { id: 'route-end', name: '도착', position: ends.end, image: end, order: END_ORDER, passive: true },
    ];
  }, [ends, start, end]);
}
