/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import type { PickedPlace } from '@/features/places/picked-place';
import { useNearWords } from '@/features/places/use-place-at';
import { PinMap } from '../place-map/place-on-map-sheet';

// Where a place chosen is (P06 ticket 199): a building of the list, or a point of the map near a building.

export const BUILDING_LINE = '학교 건물';
export const MAP_LINE = '지도에서 고른 곳';

// "학교 건물", or "지도에서 고른 곳 · 301동 근처"; null for a name alone.
export function usePlaceLine(picked: PickedPlace | null): string | null {
  const near = useNearWords(picked === null || picked.placeId !== null ? null : picked.position);
  if (picked === null) {
    return null;
  }
  if (picked.placeId !== null) {
    return BUILDING_LINE;
  }
  return near === null ? MAP_LINE : `${MAP_LINE} · ${near}`;
}

// The still small map with the place's pin, over the words of a place being set.
export function SmallMap({
  picked,
  label,
  height,
}: {
  picked: PickedPlace;
  label: string;
  height: number;
}): ReactElement {
  return <PinMap point={{ label, position: picked.position }} small={height} />;
}
