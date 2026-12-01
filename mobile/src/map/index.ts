/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The app's one map. A screen shows a map with `Map` and nothing else: no screen calls a map SDK or the native
// module.
export {
  CAMERA_BOUNDS,
  CAMPUS_BOUNDS,
  MAIN_GATE,
  CAMPUS_CAMERA,
  centreOf,
  isInside,
  MAX_ZOOM,
  MIN_ZOOM,
  NATIVE_MIN_LEVEL,
  nativeLevelZoom,
  furthestZoom,
  WHOLE_CAMPUS_LEVEL,
  WHOLE_CAMPUS_ZOOM,
  ZOOM_OFFSET,
  type ZoomDetail,
  zoomDetail,
} from './campus';
export { CREDIT_ROOM, Map } from './map';
export { OpeningMap } from './opening-map';
export { IMAGE_MARGIN, MarkerImageStage, unmadeImage, useLooksSettled, useMarkerImages } from './marker-images';
export type { MarkerForm, MarkerLook } from './marker-looks';
export { atPoint, inView, type Point, project, type Size, unproject } from './projection';
export type {
  CameraMove,
  FitOptions,
  FitPadding,
  MapAvatar,
  MapBounds,
  MapCamera,
  MapHandle,
  MapInset,
  MapLine,
  MapMarker,
  MapProps,
  MarkerImage,
  LineStyle,
} from './types';
