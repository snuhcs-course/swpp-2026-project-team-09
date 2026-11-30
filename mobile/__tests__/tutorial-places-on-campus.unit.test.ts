/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { PLACES } from '@/api/mock/data/places';
import { TUTORIAL_CONTENT } from '@/api/mock/data/tutorial';
import type { TutorialStep } from '@/api/tutorial-types';
import type { LatLng } from '@/api/types';
import { CAMPUS_BOUNDS } from '@/map/campus';

// Every place of the 새내기 가이드 lies on campus (the user on 2026-11-30: "연주대는 포기하자"): a quest's places, and
// its guide's steps and spots, as the content holds them (the mock mirrors the main server's file).

type Placed = { place: string } | { point: LatLng };

function positionOf(place: Placed): LatLng | null {
  if ('point' in place) {
    return place.point;
  }
  const found = PLACES.find(({ number }) => number === place.place);
  return found === undefined ? null : { latitude: found.latitude, longitude: found.longitude };
}

function stepPlaces(step: TutorialStep): Placed[] {
  return [...(step.place === undefined ? [] : [step.place]), ...(step.spots ?? []).flatMap(({ place }) => place ?? [])];
}

function offCampus(): string[] {
  return TUTORIAL_CONTENT.flatMap((quest) => {
    const steps = [...(quest.guide?.steps ?? []), ...(quest.guide?.kinds ?? []).flatMap(({ steps: own }) => own)];
    const places: Placed[] = [...quest.places, ...steps.flatMap((step) => stepPlaces(step))];
    return places.flatMap((place) => {
      const at = positionOf(place);
      const { south, west, north, east } = CAMPUS_BOUNDS;
      const inside =
        at === null || (at.latitude >= south && at.latitude <= north && at.longitude >= west && at.longitude <= east);
      return inside ? [] : [`${quest.key} ${JSON.stringify(place)}`];
    });
  });
}

describe("the 새내기 가이드's places", () => {
  it('all lie on campus', () => {
    expect(offCampus()).toEqual([]);
  });
});
