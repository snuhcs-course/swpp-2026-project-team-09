/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import { CAMERA_BOUNDS, CAMPUS_BOUNDS, centreOf, isInside, nativeLevelZoom, project } from '@/map';
import { EVERYDAY_LIMITS } from '@/screens/main/use-answer-map';

// The user (2026-11-30): "지도를 조금 더 축소할 수 있었으면 … 서울대 전체가 한 화면에 여유롭게 보일 수 있는데까지 … 연주대도
// 챙겨도 좋고". The everyday map goes out until the whole campus and 연주대 stand in one phone's view with room around.

const YEONJUDAE: LatLng = { latitude: 37.4447, longitude: 126.9636 };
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
  it('holds the whole campus and 연주대 in a 360-point view, with room at each side', () => {
    const zoom = EVERYDAY_LIMITS.outerZoom ?? Number.POSITIVE_INFINITY;
    const { south, west, north, east } = CAMPUS_BOUNDS;
    const whole = {
      south: Math.min(south, YEONJUDAE.latitude),
      west,
      north,
      east: Math.max(east, YEONJUDAE.longitude),
    };
    const centre = centreOf(whole);

    for (const corner of [
      { latitude: whole.north, longitude: whole.west },
      { latitude: whole.south, longitude: whole.east },
      YEONJUDAE,
    ]) {
      expect(withRoom(corner, centre, zoom)).toBe(true);
    }
  });

  it('is reached by a pinch out: Kakao stops at a level whose zoom is under it', () => {
    const { nativeMinLevel, outerZoom = Number.NEGATIVE_INFINITY } = EVERYDAY_LIMITS;

    expect(nativeLevelZoom(nativeMinLevel)).toBeLessThanOrEqual(outerZoom);
  });

  it('keeps 연주대 within the area the camera may move over', () => {
    expect(isInside(YEONJUDAE, CAMERA_BOUNDS)).toBe(true);
  });
});
