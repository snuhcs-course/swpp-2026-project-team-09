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
import { type FitPadding, type MapCamera, type MapLine, type MapMarker, type MarkerLook, useMarkerImages } from '@/map';
import { MID_SHARE } from '../answer/card-caps';
import { listsTop, ROUTE_PADDING, type Room } from '../layout';
import type { MainMap } from '../use-main-map';
import { useGuidePositions } from './guide-places';
import type { GuideView } from './use-guide-flow';
import { useListMarks } from './use-list-marks';
import type { TutorialFlow } from './use-tutorial-flow';

// What the map draws while the list is open: its category's items (`use-list-marks.ts`, P06 ticket 119). What it draws
// while a quest's guide is open (the canvas's `MainTut*` boards): the guide's places as its pins,
// and, for numbered steps, the way from the User through them; nothing else of the everyday map but the User. The
// camera fits every place of the guide, and the User unless the guide leaves them out, once as the guide opens and as a
// kind is chosen: the map stays as the steps change.

export const GUIDE_PIN = 'tutorial-guide:';

interface Pin {
  id: string;
  look: MarkerLook;
  position: LatLng;
  label?: string;
  // Its words are in its look, as the chosen number's two-line label: none under it.
  boxed?: boolean;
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

// The chosen number's look (P06 ticket 121): the meal answer's pick, its number in the guide's navy, with the answer's
// two-line label beside it: the place's name, then the step's hours (its clock chip), else its building line.
function chosenLook(step: TutorialStep, number: number): MarkerLook {
  const hours = step.chips?.find(({ icon }) => icon === 'clock')?.words;
  return {
    kind: 'answer',
    symbol: { type: 'dot', role: 'pick', number, kind: 'event' },
    label: {
      side: 'right',
      tone: 'pick',
      title: step.name ?? step.tab,
      line: hours ?? step.sub ?? null,
      number: null,
      kind: 'event',
    },
  };
}

// One pin for the steps at one place, with the step's number and name: the step shown as the chosen number with its
// two-line label (P06 ticket 121), every other one alike, passed or to come, its name under it (P06 ticket 76); all
// faded and nameless while the step shown has no place (P06 ticket 122).
function stepPins(guide: TutorialGuide, position: GuidePosition, ink: string, positionOf: PositionOf): Pin[] {
  const steps = stepsOf(guide, position.kind);
  const now = stepAt(guide, position)?.index ?? 0;
  // The step shown has no place: every number is faded, and none is chosen (P06 ticket 122).
  const shownStep = steps[now];
  const placeless =
    shownStep?.place === undefined && !(shownStep?.spots ?? []).some(({ place }) => place !== undefined);
  return stepsAtOnePlace(steps).flatMap((group): Pin[] => {
    const first = group[0] ?? 0;
    const shown = group.includes(now);
    const at = shown ? now : first;
    const step: TutorialStep | undefined = steps[at];
    const place = step?.place === undefined ? null : positionOf(step.place);
    if (step === undefined || place === null) {
      return [];
    }
    const look: MarkerLook = shown
      ? chosenLook(step, at + 1)
      : { kind: 'tutorialStep', shape: 'step', ink, words: String(at + 1), ...(placeless ? { faded: true } : {}) };
    // A faded number has no name under it (P06 ticket 122).
    const boxed = shown || placeless;
    return [{ id: `${GUIDE_PIN}step:${String(at)}`, look, position: place, label: step.name, boxed, step: at }];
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

// The room the fit leaves at the bottom before the stage is laid out.
const UNDER_CARD = 240;
const CLEAR = 24;

// The fit's room around the guide's places (P06 ticket 94): under the lists' top, and over the sheet as it opens,
// at the middle step, which covers `MID_SHARE` of the screen whatever it holds (`card-caps.ts`). The card tells no
// height of its own there, so the fit does not wait for one (#854's review).
export function guideFitInsets(
  room: Pick<Room, 'stage'>,
  insetTop: number,
): { top: number; right: number; bottom: number; left: number } {
  const card = room.stage === null ? UNDER_CARD : Math.round((room.stage.height + insetTop) * MID_SHARE);
  // The map starts at the screen's top, under the status bar, which the lists' top does not count (#854's review).
  return { top: insetTop + listsTop(insetTop) + CLEAR, right: 48, bottom: card + CLEAR, left: 48 };
}

// The guide's sheet lowered for 길찾기, at the usual font size: its head, its low content and the footer's row with
// its room (#854's review measured 264).
const LOW_SHEET = 264;

// 길찾기's fit in a guide (#854's review): the everyday map's room at the top and the sides, and over the guide's low
// sheet at the bottom, so that both ends of the way show over it.
export function guideRoutePadding(insetBottom: number): FitPadding {
  return { ...ROUTE_PADDING, bottom: insetBottom + LOW_SHEET + CLEAR };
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
  const list = useListMarks(deps, guideFitInsets);
  useGuideCameraBack(view !== null || flow.list !== null, deps);
  useGuideCamera(drawn?.guide ?? null, view, deps, positionOf);
  if (drawn === null || view === null || tutorial === undefined) {
    // The list's items, while the list is open (P06 ticket 119).
    return list === null ? null : { ...list, lines: [] };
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
            order: 3,
            ...(pin.label === undefined || pin.boxed === true ? {} : { text: pin.label }),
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
