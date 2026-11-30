/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import { CAMPUS_BOUNDS, centreOf, furthestZoom, nativeLevelZoom, project, WHOLE_CAMPUS_ZOOM } from '@/map';
import { EVERYDAY_LIMITS } from '@/screens/main/use-answer-map';

// The user (2026-11-30): "지도를 조금 더 축소할 수 있었으면 … 서울대 전체가 한 화면에 여유롭게 보일 수 있는데까지". The
// everyday map goes out until the whole campus stands in one phone's view with room around it.

// A narrow phone, the map as high as the screen.
const VIEW = { width: 360, height: 780 };
// The room left at each side of the campus, in points.
const ROOM = 16;

// Whether a point stands at least `ROOM` inside the view centred at `centre` at `zoom`.
function withRoom(point: LatLng, centre: LatLng, zoom: number): boolean {
  const [at, middle] = [project(point, zoom), project(centre, zoom)];
  return Math.abs(at.x - middle.x) <= VIEW.width / 2 - ROOM && Math.abs(at.y - middle.y) <= VIEW.height / 2 - ROOM;
}

describe("the everyday map's furthest zoom", () => {
  it('holds the whole campus in a 360-point view, with room at each side', () => {
    const zoom = EVERYDAY_LIMITS.outerZoom ?? Number.POSITIVE_INFINITY;
    const whole = CAMPUS_BOUNDS;
    const centre = centreOf(whole);

    for (const corner of [
      { latitude: whole.north, longitude: whole.west },
      { latitude: whole.south, longitude: whole.east },
    ]) {
      expect(withRoom(corner, centre, zoom)).toBe(true);
    }
  });

  it('is reached by a pinch out: Kakao stops at a level whose zoom is under it', () => {
    const { nativeMinLevel, outerZoom = Number.NEGATIVE_INFINITY } = EVERYDAY_LIMITS;

    expect(nativeLevelZoom(nativeMinLevel)).toBeLessThanOrEqual(outerZoom);
  });

  it('stops the zoom buttons one level further out than the fit zoom, and never past the whole campus', () => {
    // The tests' view of 750 by 1334, and a phone of 411 by 914 (TaeHyun79's review of #887).
    expect(furthestZoom(15.838)).toBeCloseTo(14.838, 6);
    expect(furthestZoom(15.26)).toBe(WHOLE_CAMPUS_ZOOM);
  });
});
