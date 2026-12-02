/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient } from '@/api/client';
import type { PlaceAt } from '@/api/room-types';
import type { LatLng, Place } from '@/api/types';
import { metresBetween } from '@/features/quests/walking-times';
import type { PickedPlace } from './picked-place';

// What the map view's sheet shows for the point under its pin, and what choosing it gives.
export interface PlaceAtView {
  // "제1공학관 301동", "제1공학관 근처" or "지도에서 고른 위치".
  words: string;
  hint: string;
  choice: PickedPlace;
}

const POINT_HINT = '직접 찍은 위치 · 가장 가까운 건물 기준';

export function toPlaceAt(at: PlaceAt, point: LatLng): PlaceAtView {
  if (at.place === null) {
    const words = '지도에서 고른 위치';
    return { words, hint: '직접 찍은 위치', choice: { placeId: null, position: point, words } };
  }
  const { id, name, number, latitude, longitude } = at.place;
  if (at.relation === 'near') {
    const words = `${name} 근처`;
    return { words, hint: POINT_HINT, choice: { placeId: null, position: point, words } };
  }
  const words = number === null ? name : `${name} ${number}동`;
  return { words, hint: '건물 위치예요', choice: { placeId: id, position: { latitude, longitude }, words } };
}

function placeAtKey(point: LatLng | null): (string | number | undefined)[] {
  return ['place-at', point?.latitude, point?.longitude];
}

function askPlaceAt(point: LatLng | null): Promise<PlaceAt> {
  return point === null ? Promise.reject(new Error('No point')) : apiClient.findPlaceAt(point);
}

// The Place at the point, asked when the camera stops there: `shown`, what the card says, keeps the last place's words
// while the next point is asked, so that the card does not blink as the map moves; `chosen`, what a press gives, is
// the point's own answer, undefined until it comes. Both are undefined for no point (outside the campus).
export function usePlaceAt(point: LatLng | null): { shown: PlaceAtView | undefined; chosen: PlaceAtView | undefined } {
  const { data, isPlaceholderData } = useQuery({
    queryKey: placeAtKey(point),
    queryFn: () => askPlaceAt(point),
    enabled: point !== null,
    placeholderData: keepPreviousData,
    select: (at: PlaceAt) => (point === null ? undefined : toPlaceAt(at, point)),
  });
  if (point === null) {
    return { shown: undefined, chosen: undefined };
  }
  return { shown: data, chosen: isPlaceholderData ? undefined : data };
}

function placeOf(at: PlaceAt): Place | null {
  return at.place;
}

// The User's position comes about every 5 s; a few steps from where the Place was asked, it is still the same Place.
const ASK_AGAIN_METRES = 30;

// The point last asked about, which follows `point` once it is more than ASK_AGAIN_METRES away, comes, or goes.
function useAskedPoint(point: LatLng | null): LatLng | null {
  const [asked, setAsked] = useState(point);
  const moved = point === null || asked === null ? point !== asked : metresBetween(asked, point) > ASK_AGAIN_METRES;
  if (moved) {
    setAsked(point);
  }
  return moved ? point : asked;
}

// The Place a point is in or near, the one a Friend at the building level is shown, null for none, and undefined until
// it is known. It is asked again only once the point has moved more than 30 m from where it was asked, and the last
// answer stays until the new one comes.
export function usePlaceNear(point: LatLng | null): Place | null | undefined {
  const asked = useAskedPoint(point);
  return useQuery({
    queryKey: placeAtKey(asked),
    queryFn: () => askPlaceAt(asked),
    enabled: asked !== null,
    select: placeOf,
    placeholderData: keepPreviousData,
  }).data;
}

// The Place at a thing's own point, for its card (P06-193): null for none, for no point and after a failure, and
// undefined while it is asked. No other point's answer stands in while it is asked.
export function usePlaceOf(point: LatLng | null): Place | null | undefined {
  const { data, isError } = useQuery({
    queryKey: placeAtKey(point),
    queryFn: () => askPlaceAt(point),
    enabled: point !== null,
    select: placeOf,
  });
  return point === null || isError ? null : data;
}

// "301동 근처": the building a point picked on the map is in or near, by its number where it has one (P06 ticket 199).
export function nearWordsOf(at: PlaceAt): string | null {
  if (at.place === null) {
    return null;
  }
  const { name, number } = at.place;
  return `${number === null ? name : `${number}동`} 근처`;
}

// The words of the building near a point, null for none, unknown, or no point.
export function useNearWords(point: LatLng | null): string | null {
  return (
    useQuery({
      queryKey: placeAtKey(point),
      queryFn: () => askPlaceAt(point),
      enabled: point !== null,
      select: nearWordsOf,
    }).data ?? null
  );
}
