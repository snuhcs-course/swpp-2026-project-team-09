/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useEffectEvent, useMemo, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LatLng } from '@/api/types';
import type { Tutorial, TutorialGuide } from '@/api/tutorial-types';
import type { LabelView } from '@/features/assistant/answer-labels';
import { isChoosing } from '@/features/tutorial/guide';
import { useFontScale } from '@/design-system/scaled-text';
import { type FitPadding, type MapCamera, type MapLine, type MapMarker, useMarkerImages } from '@/map';
import { listsTop, ROUTE_PADDING, type Room } from '../layout';
import type { MainMap } from '../use-main-map';
import { useGuidePositions } from './guide-places';
import { choicePins, guideFitPoints, type Pin, type PositionOf, scenePins } from './scene-marks';
import type { GuideView } from './use-guide-flow';

export { GUIDE_PIN } from './scene-marks';
import type { TutorialFlow } from './use-tutorial-flow';

// What the map draws while a quest's guide is open, its scene (P06 ticket 145): the guide's places on the map's one
// mark in the guide's rose (`kindTone.guide`), the shown step chosen with its number and the answer's pick label, every
// other step pale and numbered with no label, and at a step without a place none chosen, each dimmed; nothing else of
// the everyday map but the User. The camera fits the guide's places alone, over the low sheet, once as the guide opens
// and as a kind is chosen: the map stays as the steps change.

export interface GuideMap {
  markers: MapMarker[];
  lines: MapLine[];
  onPress: (id: string) => void;
}

interface GuideMapDeps {
  flow: TutorialFlow;
  map: MainMap;
  room: Room;
  me: LatLng | null;
  // The walking route of a 길찾기, drawn over the way.
  route: MapLine | null;
  // Something else is over the map: a selected card, the answer frame, or a card nobody asked for.
  overMap: boolean;
}

function pinsOf(
  tutorial: Tutorial,
  view: GuideView,
  positionOf: PositionOf,
  labels: LabelView | null,
): { pins: Pin[]; guide: TutorialGuide } | null {
  const quest = tutorial.quests.find(({ key }) => key === view.key);
  const guide = quest?.guide;
  if (quest === undefined || guide === undefined) {
    return null;
  }
  const pins = isChoosing(guide, view.kind)
    ? choicePins(guide, positionOf)
    : scenePins(guide, view, positionOf, labels);
  return { pins, guide };
}

const CLEAR = 24;

// The guide's sheet at its low step, at the usual font size: its head, its low content and the footer's row with its
// room (#854's review measured 264).
const LOW_SHEET = 264;

// The fit's room around the guide's places (P06 ticket 94): under the lists' top, and over the sheet at its low step,
// the height every scene opens at (P06 ticket 145; ticket 120 opened a step without a place at the middle). The card
// tells no height of its own there, so the fit does not wait for one (#854's review).
export function guideFitInsets(
  insetTop: number,
  insetBottom: number,
): { top: number; right: number; bottom: number; left: number } {
  // The map starts at the screen's top, under the status bar, which the lists' top does not count (#854's review).
  return { top: insetTop + listsTop(insetTop) + CLEAR, right: 48, bottom: insetBottom + LOW_SHEET + CLEAR, left: 48 };
}

// 길찾기's fit in a guide (#854's review): the everyday map's room at the top and the sides, and over the guide's low
// sheet at the bottom, so that both ends of the way show over it.
export function guideRoutePadding(insetBottom: number): FitPadding {
  return { ...ROUTE_PADDING, bottom: insetBottom + LOW_SHEET + CLEAR };
}

// The camera's fit: the item's places alone, the User left out, over the low sheet (P06 ticket 145).
function useGuideCamera(
  guide: TutorialGuide | null,
  view: GuideView | null,
  map: MainMap,
  positionOf: PositionOf,
): void {
  const { top: inset, bottom } = useSafeAreaInsets();
  const fit = useEffectEvent(() => {
    if (guide === null || view === null) {
      return;
    }
    const points = guideFitPoints(guide, view.kind, positionOf);
    if (points.length > 0) {
      map.fitTo(points, guideFitInsets(inset, bottom));
    }
  });
  const key = view === null ? null : `${view.key}:${view.kind ?? ''}`;
  useEffect(() => {
    if (key !== null) {
      fit();
    }
  }, [key, guide === null]);
}

// The view a scene's label chooses its side at (`sceneLabelSide`): the camera the map stands at, and the screen
// between the status bar and the low sheet. Null until both are known.
function useSceneView(map: MainMap, room: Room): LabelView | null {
  const { top, bottom } = useSafeAreaInsets();
  const fontScale = useFontScale();
  const { camera } = map;
  const width = room.stage?.width;
  const height = room.stage?.height;
  return useMemo(() => {
    if (camera === null || width === undefined || height === undefined) {
      return null;
    }
    const size = { width, height: height + top };
    const area = { top: top + CLEAR, right: width, bottom: size.height - bottom - LOW_SHEET, left: 0 };
    return { camera, size, area, fontScale };
  }, [camera, width, height, top, bottom, fontScale]);
}

// Closing a guide brings the map back to where the everyday map was when the guide opened, as the answer frame's way
// out does (`use-camera-back.ts`), unless the guide gave way to something over the map (`overMap`): a card selected by
// a push or by `?person=`, which brought the camera to its own place, the answer frame or a card nobody asked for,
// whose own camera then holds.
export function useGuideCameraBack(open: boolean, { map, overMap }: Pick<GuideMapDeps, 'map' | 'overMap'>): void {
  const everyday = useRef<MapCamera | null>(null);
  const wasOpen = useRef(false);
  const remember = useEffectEvent(() => {
    everyday.current = map.camera;
  });
  const goBack = useEffectEvent(() => {
    if (everyday.current !== null && !overMap) {
      map.moveTo(everyday.current);
    }
    everyday.current = null;
  });
  useEffect(() => {
    if (open && !wasOpen.current) {
      remember();
    } else if (!open && wasOpen.current) {
      goBack();
    }
    wasOpen.current = open;
  }, [open]);
}

export function useGuideMap(deps: GuideMapDeps): GuideMap | null {
  const { flow } = deps;
  const { tutorial, guide: view } = flow;
  const positionOf = useGuidePositions(view !== null);
  const labels = useSceneView(deps.map, deps.room);
  const drawn = useMemo(
    () => (tutorial === undefined || view === null ? null : pinsOf(tutorial, view, positionOf, labels)),
    [tutorial, view, positionOf, labels],
  );
  const images = useMarkerImages(drawn?.pins.map(({ look }) => look) ?? []);
  useGuideCameraBack(view !== null, deps);
  useGuideCamera(drawn?.guide ?? null, view, deps.map, positionOf);
  if (drawn === null || view === null || tutorial === undefined) {
    return null;
  }
  const markers = drawn.pins.flatMap((pin, at): MapMarker[] => {
    const image = images[at];
    return image === undefined
      ? []
      : [
          {
            id: pin.id,
            name: pin.label ?? '새내기 가이드 장소',
            position: pin.position,
            image,
            order: pin.order,
            ...(pin.label === undefined || pin.named !== true ? {} : { text: pin.label }),
          },
        ];
  });
  return {
    markers,
    // No line of the guide's own: a real walking way (길찾기's route) or none (the audit of 2026-11-30).
    lines: deps.route === null ? [] : [deps.route],
    // A numbered spot pressed changes the guide's sheet to that step or spot (the redesign's 정할 것 3, 가안).
    onPress: (id) => {
      const pin = drawn.pins.find((one) => one.id === id);
      if (pin?.spot !== undefined) {
        flow.pickSpot(pin.spot);
      } else if (pin?.step !== undefined) {
        flow.goToStep(pin.step);
      }
    },
  };
}
