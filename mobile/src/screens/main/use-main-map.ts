/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type RefObject, useCallback, useRef, useState } from 'react';
import type { LatLng } from '@/api/types';
import {
  CAMPUS_BOUNDS,
  centreOf,
  type FitPadding,
  type MapCamera,
  type MapHandle,
  MAX_ZOOM,
  ZOOM_OFFSET,
  type ZoomDetail,
  zoomDetail,
} from '@/map';
import { useNavCoverOnMain } from '../shell/main-tab-bar';
import { type CameraMoves, useCameraMoves } from './use-camera-moves';

export type ZoomLevel = 'pins' | 'names' | 'close';

// The main screen's map, as the screen's parts hold it: what the camera shows and the moves they ask of it.
export interface MainMap {
  // For `<Map>`.
  ref: RefObject<MapHandle | null>;
  onCameraIdle: (camera: MapCamera) => void;
  onFitZoom: (zoom: number) => void;
  // Where the camera rests. Null until the map is ready.
  camera: MapCamera | null;
  // The zoom at which the whole campus is in view. Null until the map is ready.
  fitZoom: number | null;
  // How much detail the zoom asks for: `overview` while the whole campus is in view.
  detail: ZoomDetail;
  // The moves. One asked before the map is ready is carried out when it is; of several, the last.
  // One press of the zoom in button for 1, of the zoom out button for -1: a factor 1.5 around the view's centre.
  zoomBy: (steps: number) => void;
  // To a position at a level of `ZOOM_OFFSET`. With `orCloser`, a camera that is closer already keeps its zoom.
  goTo: (position: LatLng, level: ZoomLevel, orCloser?: boolean) => void;
  showCampus: () => void;
  // To the closest view that shows all the points inside what the padding leaves of the view, and no closer than
  // the "pins" level, which is where the `Main` frame goes for a route.
  fitTo: (points: readonly LatLng[], padding: FitPadding) => void;
  // The same for a group of marks over several places (P06-132), as close as the closest zoom, where the merge rule
  // asks whether a fit parts them.
  fitGroup: (points: readonly LatLng[], padding: FitPadding) => void;
  // The same for an answer drawn on the map, no closer than the "close" level.
  fitAnswer: (points: readonly LatLng[], padding: FitPadding) => void;
  // To a camera, also one further out than the fit zoom, which the map's own rules then hold.
  moveTo: (camera: MapCamera) => void;
}

// A fit that comes no closer than `offset` above the fit zoom, clear of what the navigation covers.
function useFit(fit: CameraMoves['fit'], offset: number, covered: number): MainMap['fitTo'] {
  return useCallback(
    (points: readonly LatLng[], padding: FitPadding) => {
      fit(points, { ...padding, bottom: padding.bottom + covered }, offset);
    },
    [fit, offset, covered],
  );
}

// The main screen's own camera moves: by steps of zoom, to a place at a level, and back to the whole campus.
function useMoves(move: CameraMoves['move']): Pick<MainMap, 'zoomBy' | 'goTo' | 'showCampus'> {
  const zoomBy = useCallback(
    (steps: number) => {
      move((_fit, zoomNow) => ({ zoom: zoomNow + steps * ZOOM_OFFSET.step }));
    },
    [move],
  );
  const goTo = useCallback(
    (position: LatLng, level: ZoomLevel, orCloser = false) => {
      move((fit, zoomNow) => {
        const zoom = fit + ZOOM_OFFSET[level];
        return { centre: position, zoom: orCloser ? Math.max(zoom, zoomNow) : zoom };
      });
    },
    [move],
  );
  const showCampus = useCallback(() => {
    move((fit) => ({ centre: centreOf(CAMPUS_BOUNDS), zoom: fit }));
  }, [move]);
  return { zoomBy, goTo, showCampus };
}

// Owns the map's handle and follows its camera. The zoom is counted from the fit zoom, which the map gives. A move
// asked before the map is ready is carried out when it is.
export function useMainMap(): MainMap {
  const ref = useRef<MapHandle>(null);
  const [camera, setCamera] = useState<MapCamera | null>(null);
  const [fitZoom, setFitZoom] = useState<number | null>(null);
  const { move, place, fit: fitInto, rested, fitted } = useCameraMoves(ref);
  const onCameraIdle = useCallback(
    (now: MapCamera) => {
      setCamera(now);
      rested(now.zoom);
    },
    [rested],
  );
  const onFitZoom = useCallback(
    (zoom: number) => {
      setFitZoom(zoom);
      fitted(zoom);
    },
    [fitted],
  );
  const { zoomBy, goTo, showCampus } = useMoves(move);
  const covered = useNavCoverOnMain();
  const fitTo = useFit(fitInto, ZOOM_OFFSET.pins, covered);
  const fitGroup = useFit(fitInto, MAX_ZOOM, covered);
  const answerMoves = { fitAnswer: useFit(fitInto, ZOOM_OFFSET.close, covered), moveTo: place };
  const detail = camera === null || fitZoom === null ? 'overview' : zoomDetail(camera.zoom, fitZoom);
  const moves = { zoomBy, goTo, showCampus, fitTo, fitGroup, ...answerMoves };
  return { ref, onCameraIdle, onFitZoom, camera, fitZoom, detail, ...moves };
}
