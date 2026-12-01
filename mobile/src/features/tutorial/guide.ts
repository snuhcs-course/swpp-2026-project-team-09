/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { TutorialGuide, TutorialGuidePlace, TutorialKind, TutorialStep } from '@/api/tutorial-types';

// What a Tutorial Quest's guide on the map shows where (the canvas's `MainTutorialCard*` and `MainTut*` boards, P15
// ticket 53), from the guide the main server serves and where the User is in it.

// Where the User is in a guide: the kind chosen (null before, for a guide with kinds), the step, and the spot of a
// step with several.
export interface GuidePosition {
  kind: string | null;
  step: number;
  spot: number;
}

export function kindOf(guide: TutorialGuide, kind: string | null): TutorialKind | null {
  return guide.kinds?.find(({ key }) => key === kind) ?? null;
}

// Before a kind is chosen: the bubble offers the kinds, and there is no bottom panel.
export function isChoosing(guide: TutorialGuide, kind: string | null): boolean {
  return guide.kinds !== undefined && kindOf(guide, kind) === null;
}

// The steps shown: the guide's, the chosen kind's, or none while choosing.
export function stepsOf(guide: TutorialGuide, kind: string | null): readonly TutorialStep[] {
  return guide.steps ?? kindOf(guide, kind)?.steps ?? [];
}

// The step shown, kept within the steps.
export function stepAt(
  guide: TutorialGuide,
  { kind, step }: GuidePosition,
): { step: TutorialStep; index: number } | null {
  const steps = stepsOf(guide, kind);
  const index = Math.max(0, Math.min(steps.length - 1, step));
  const shown = steps[index];
  return shown === undefined ? null : { step: shown, index };
}

// The places a guide names, every kind's and every spot's, for the map to fit them all in at once: the map stays as
// the steps change.
export function placesOf(guide: TutorialGuide): TutorialGuidePlace[] {
  const steps = [...(guide.steps ?? []), ...(guide.kinds ?? []).flatMap(({ steps: kindSteps }) => kindSteps)];
  const places: TutorialGuidePlace[] = [];
  for (const { place, spots } of steps) {
    if (place !== undefined) {
      places.push(place);
    }
    for (const spot of spots ?? []) {
      if (spot.place !== undefined) {
        places.push(spot.place);
      }
    }
  }
  return places;
}

// The places of the item's numbered marks, for the camera to fit them all (P06 ticket 120): the chosen kind's steps and
// their spots, or every kind's while a kind is to be chosen.
export function markedPlacesOf(guide: TutorialGuide, kind: string | null): TutorialGuidePlace[] {
  if (isChoosing(guide, kind)) {
    return placesOf(guide);
  }
  const places: TutorialGuidePlace[] = [];
  for (const { place, spots } of stepsOf(guide, kind)) {
    if (place !== undefined) {
      places.push(place);
    }
    for (const spot of spots ?? []) {
      if (spot.place !== undefined) {
        places.push(spot.place);
      }
    }
  }
  return places;
}

// Whether the step shown stands at a place, its own or the spot shown's: the sheet then opens low, so that the map
// leads, and middle otherwise, to read the step (P06 ticket 120). None while a kind is to be chosen.
export function atPlace(guide: TutorialGuide, position: GuidePosition): boolean {
  if (isChoosing(guide, position.kind)) {
    return false;
  }
  const step = stepAt(guide, position)?.step;
  const spot = step?.spots?.[position.spot];
  return (spot?.place ?? step?.place) !== undefined;
}

function samePlace(one: TutorialGuidePlace, other: TutorialGuidePlace): boolean {
  if ('place' in one || 'place' in other) {
    return 'place' in one && 'place' in other && one.place === other.place;
  }
  return one.point.latitude === other.point.latitude && one.point.longitude === other.point.longitude;
}

// The steps whose place is the same, as one pin: the 관정 quest's three steps stand at one place.
export function stepsAtOnePlace(steps: readonly TutorialStep[]): number[][] {
  const groups: number[][] = [];
  steps.forEach(({ place }, index) => {
    if (place === undefined) {
      return;
    }
    const group = groups.find((indexes) => {
      const first = steps[indexes[0] ?? -1]?.place;
      return first !== undefined && samePlace(first, place);
    });
    if (group === undefined) {
      groups.push([index]);
    } else {
      group.push(index);
    }
  });
  return groups;
}
