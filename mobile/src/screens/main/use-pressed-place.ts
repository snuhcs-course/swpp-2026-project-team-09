/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type LayoutChangeEvent, useWindowDimensions } from 'react-native';
import { apiClient } from '@/api/client';
import type { LatLng, Place } from '@/api/types';
import {
  atPoint,
  type MapCamera,
  type MapMarker,
  type MarkerLook,
  type Point,
  type Size,
  useMarkerImages,
} from '@/map';
import type { ChatSheetControl } from './chat-sheet';
import { placeWords } from './my-card';
import type { Selection } from './use-selection';
import { type MapTap, useMapTap } from './tutorial/use-map-tap';

// A press on a building of the everyday map, found in JavaScript until a native release tells one (row 6's decision
// P1): a tap that no mark's press keeps, turned into a position by the camera at rest and the view's size, and the
// Place `GET /places/at` finds there.

// What watches the View around the map: its touches, and its size.
export type MapTouches = MapTap['touches'] & { onLayout: (event: LayoutChangeEvent) => void };

export interface PressedPlace {
  touches: MapTouches;
  // A press on a mark or a face, which keeps the tap it came with from counting.
  keep: () => void;
  // The pressed Place, marked with the navy dot and the chosen halo (P06-129), under the card.
  markers: readonly MapMarker[];
}

const MARK_ID = 'pressed-place';
const MARK_LOOK: readonly MarkerLook[] = [{ kind: 'pressed' }];

// A tap's answer: the Place found, or, where none is found or the main server cannot answer, a tap on empty map.
function settle(
  live: { onPlace: (place: Place, from?: 'map') => void; onEmpty: () => void },
  place: Place | null,
): void {
  if (place === null) {
    live.onEmpty();
  } else {
    live.onPlace(place, 'map');
  }
}

// The touch's page point is its point in the map: the main screen has no header, and the map starts at the screen's
// top left, under the status bar. Until the View is laid out it counts as large as the window, as the plain ground
// does. The answer to a tap is dropped once another tap or a mark's press came, or presses are no longer taken. A tap
// where the main server finds no Place, or cannot answer, is a tap on empty map: `onEmpty` is called for it.
function usePlaceTap(
  camera: MapCamera | null,
  active: boolean,
  onPlace: (place: Place, from?: 'map') => void,
  onEmpty: () => void,
): Pick<PressedPlace, 'touches' | 'keep'> {
  const screenSize = useWindowDimensions();
  const [laidOut, setLaidOut] = useState<Size | null>(null);
  const size = laidOut ?? { width: screenSize.width, height: screenSize.height };
  const presses = useRef(0);
  const live = useRef({ camera, size, active, onPlace, onEmpty });
  useEffect(() => {
    live.current = { camera, size, active, onPlace, onEmpty };
  });
  const onTap = useCallback((point: Point) => {
    const now = live.current;
    if (now.camera === null) {
      return;
    }
    presses.current += 1;
    const asked = presses.current;
    const answered = (place: Place | null): void => {
      if (asked === presses.current && live.current.active) {
        settle(live.current, place);
      }
    };
    apiClient.findPlaceAt(atPoint(point, now.camera, now.size)).then(
      ({ place }) => {
        answered(place);
      },
      () => {
        answered(null);
      },
    );
  }, []);
  const tap = useMapTap(onTap, active);
  const { keep: keepTap } = tap;
  const keep = useCallback(() => {
    presses.current += 1;
    keepTap();
  }, [keepTap]);
  const onLayout = useCallback(({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    setLaidOut({ width: layout.width, height: layout.height });
  }, []);
  return { touches: { ...tap.touches, onLayout }, keep };
}

// Under every mark, so that a mark near the Place stays seen over its round.
export const PLACE_MARK_ORDER = -1;
// How far apart in degrees two points may be and still be one place, about 5 m.
const SAME_PLACE = 0.00005;

function samePlace(one: LatLng, other: LatLng): boolean {
  return Math.abs(one.latitude - other.latitude) < SAME_PLACE && Math.abs(one.longitude - other.longitude) < SAME_PLACE;
}

// The pressed Place's round, under the marks, and none where a mark stands in it: the mark already shows the place
// (P06-96: the round was drawn over it, a blank navy round over the mark).
export function placeMarks(
  place: Place | null,
  image: MapMarker['image'] | undefined,
  standing: readonly MapMarker[],
): MapMarker[] {
  if (place === null || image === undefined) {
    return [];
  }
  const position = { latitude: place.latitude, longitude: place.longitude };
  if (standing.some((mark) => samePlace(mark.position, position))) {
    return [];
  }
  return [{ id: MARK_ID, name: placeWords(place), position, image, order: PLACE_MARK_ORDER, passive: true }];
}

function usePlaceMark(place: Place | null, standing: readonly MapMarker[]): readonly MapMarker[] {
  const [image] = useMarkerImages(MARK_LOOK);
  return useMemo(() => placeMarks(place, image, standing), [place, image, standing]);
}

function nothingToClear(): void {
  // A tap on empty map clears nothing here.
}

// The building press while `active`, which selects the Place it finds and calls `onEmptyTap` where it finds none; the
// selected Place's mark, unless one of the `standing` marks is in it; and the Place as what was tapped in every request
// while its card is open.
export function usePressedPlace(
  camera: MapCamera | null,
  { place, selectPlace }: Pick<Selection, 'place' | 'selectPlace'>,
  setTapped: ChatSheetControl['setTapped'],
  active: boolean,
  standing: readonly MapMarker[],
  onEmptyTap: () => void = nothingToClear,
): PressedPlace {
  const press = usePlaceTap(camera, active, selectPlace, onEmptyTap);
  const placeId = place?.id ?? null;
  useEffect(() => {
    setTapped(placeId === null ? null : { kind: 'place', placeId });
  }, [setTapped, placeId]);
  return { ...press, markers: usePlaceMark(place, standing) };
}
