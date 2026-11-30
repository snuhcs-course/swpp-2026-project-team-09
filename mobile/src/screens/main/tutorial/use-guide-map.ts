/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useEffectEvent, useMemo, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LatLng } from '@/api/types';
import type { Tutorial, TutorialGuide, TutorialGuidePlace, TutorialStep } from '@/api/tutorial-types';
import { type GuidePosition, isChoosing, placesOf, stepAt, stepsAtOnePlace, stepsOf } from '@/features/tutorial/guide';
import { tutorialCategoryTone } from '@/design-system';
import { type MapCamera, type MapLine, type MapMarker, type MarkerLook, useMarkerImages } from '@/map';
import { MID_SHARE } from '../answer/card-caps';
import { listsTop, type Room } from '../layout';
import type { MainMap } from '../use-main-map';
import { useGuidePositions } from './guide-places';
import type { GuideView } from './use-guide-flow';
import type { TutorialFlow } from './use-tutorial-flow';

// What the map draws while a quest's guide is open (the canvas's `MainTut*` boards): the guide's places as its pins,
// and, for numbered steps, the way from the User through them; nothing else of the everyday map but the User. The
// camera fits every place of the guide, and the User unless the guide leaves them out, once as the guide opens and as a
// kind is chosen: the map stays as the steps change.

export const GUIDE_PIN = 'tutorial-guide:';

interface Pin {
  id: string;
  look: MarkerLook;
  position: LatLng;
  label?: string;
  // A step's pin shows that step; a spot's, that spot.
  step?: number;
  spot?: number;
}

type PositionOf = (place: TutorialGuidePlace) => LatLng | null;

// While choosing a kind: every kind's places, small, with their names.
function choicePins(guide: TutorialGuide, ink: string, positionOf: PositionOf): Pin[] {
  const seen = new Set<string>();
  return (guide.kinds ?? []).flatMap(({ steps }) =>
    steps.flatMap(({ place, name }): Pin[] => {
      const position = place === undefined ? null : positionOf(place);
      const key = position === null ? '' : `${String(position.latitude)},${String(position.longitude)}`;
      if (position === null || seen.has(key)) {
        return [];
      }
      seen.add(key);
      return [
        { id: `${GUIDE_PIN}kind:${key}`, look: { kind: 'tutorialStep', shape: 'dot', ink }, position, label: name },
      ];
    }),
  );
}

// One pin for the steps at one place, with the step's number and name: the step shown large with a ring, every other one
// alike, passed or to come (P06 ticket 76).
function stepPins(guide: TutorialGuide, position: GuidePosition, ink: string, positionOf: PositionOf): Pin[] {
  const steps = stepsOf(guide, position.kind);
  const now = stepAt(guide, position)?.index ?? 0;
  return stepsAtOnePlace(steps).flatMap((group): Pin[] => {
    const first = group[0] ?? 0;
    const shown = group.includes(now);
    const at = shown ? now : first;
    const step: TutorialStep | undefined = steps[at];
    const place = step?.place === undefined ? null : positionOf(step.place);
    if (step === undefined || place === null) {
      return [];
    }
    return [
      {
        id: `${GUIDE_PIN}step:${String(at)}`,
        look: { kind: 'tutorialStep', shape: shown ? 'now' : 'step', ink, words: String(at + 1) },
        position: place,
        label: step.name,
        step: at,
      },
    ];
  });
}

// The spots of the step shown, the shown one with its ring, each with its name.
function spotPins(guide: TutorialGuide, position: GuidePosition, ink: string, positionOf: PositionOf): Pin[] {
  const spots = stepAt(guide, position)?.step.spots ?? [];
  return spots.flatMap((spot, at): Pin[] => {
    const place = spot.place === undefined ? null : positionOf(spot.place);
    return place === null
      ? []
      : [
          {
            id: `${GUIDE_PIN}spot:${String(at)}`,
            look: { kind: 'tutorialStep', shape: at === position.spot ? 'spotNow' : 'spot', ink },
            position: place,
            label: spot.name,
            spot: at,
          },
        ];
  });
}

// The way through the numbered steps' places, from the first to the last: the leg to the step shown in short dots, the
// others in dashes. No leg starts at the User: a straight line from them is no way to walk, so the place's pin stands
// alone until 길찾기 draws the walking route (P06 ticket 91).
function wayOf(guide: TutorialGuide, position: GuidePosition, ink: string, positionOf: PositionOf): MapLine[] {
  if (guide.together === true || isChoosing(guide, position.kind)) {
    return [];
  }
  const now = stepAt(guide, position)?.index ?? 0;
  let from: LatLng | null = null;
  return stepsOf(guide, position.kind).flatMap(({ place }, at): MapLine[] => {
    const to = place === undefined ? null : positionOf(place);
    if (to === null) {
      return [];
    }
    const start = from;
    from = to;
    if (start === null) {
      return [];
    }
    return [
      {
        id: `${GUIDE_PIN}way:${String(at)}`,
        points: [start, to],
        style: at === now ? { color: ink, width: 4, dash: [1, 8] } : { color: ink, width: 3, dash: [6, 6] },
      },
    ];
  });
}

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
): { pins: Pin[]; guide: TutorialGuide } | null {
  const quest = tutorial.quests.find(({ key }) => key === view.key);
  const guide = quest?.guide;
  if (quest === undefined || guide === undefined) {
    return null;
  }
  const { ink } = tutorialCategoryTone;
  const pins = isChoosing(guide, view.kind)
    ? choicePins(guide, ink, positionOf)
    : [...stepPins(guide, view, ink, positionOf), ...spotPins(guide, view, ink, positionOf)];
  return { pins, guide };
}

// The room the fit leaves at the top, under the lists' top: the top card with its title and steps' tabs and its grip.
const TOP_CARD = 160;
// The room the fit leaves at the bottom before the stage is laid out.
const UNDER_CARD = 240;
const CLEAR = 24;

// The fit's room around the guide's places (P06 ticket 94): under the top card, and over the frame's card as it opens,
// at the middle step, which covers `MID_SHARE` of the screen whatever it holds (`card-caps.ts`). The card tells no
// height of its own there, so the fit does not wait for one (#854's review).
export function guideFitInsets(
  room: Pick<Room, 'stage'>,
  insetTop: number,
): { top: number; right: number; bottom: number; left: number } {
  const card = room.stage === null ? UNDER_CARD : Math.round((room.stage.height + insetTop) * MID_SHARE);
  return { top: listsTop(insetTop) + TOP_CARD + CLEAR, right: 48, bottom: card + CLEAR, left: 48 };
}

// The camera's fit: the places between the top card and the frame's card.
function useGuideCamera(
  guide: TutorialGuide | null,
  view: GuideView | null,
  deps: GuideMapDeps,
  positionOf: PositionOf,
): void {
  const { map, room, me } = deps;
  const { top: inset } = useSafeAreaInsets();
  const fit = useEffectEvent(() => {
    if (guide === null || view === null) {
      return;
    }
    const places = placesOf(guide).flatMap((place) => positionOf(place) ?? []);
    const points = guide.withoutUser === true || me === null ? places : [...places, me];
    if (points.length > 0) {
      map.fitTo(points, guideFitInsets(room, inset));
    }
  });
  const key = view === null ? null : `${view.key}:${view.kind ?? ''}`;
  useEffect(() => {
    if (key !== null) {
      fit();
    }
  }, [key, guide === null]);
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
  const drawn = useMemo(
    () => (tutorial === undefined || view === null ? null : pinsOf(tutorial, view, positionOf)),
    [tutorial, view, positionOf],
  );
  const images = useMarkerImages(drawn?.pins.map(({ look }) => look) ?? []);
  useGuideCameraBack(view !== null, deps);
  useGuideCamera(drawn?.guide ?? null, view, deps, positionOf);
  if (drawn === null || view === null || tutorial === undefined) {
    return null;
  }
  const { ink } = tutorialCategoryTone;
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
            order: 3,
            ...(pin.label === undefined ? {} : { text: pin.label }),
          },
        ];
  });
  return {
    markers,
    lines: [...wayOf(drawn.guide, view, ink, positionOf), ...(deps.route === null ? [] : [deps.route])],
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
