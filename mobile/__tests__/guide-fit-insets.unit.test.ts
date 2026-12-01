/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { listsTop } from '@/screens/main/layout';
import { guideFitPoints } from '@/screens/main/tutorial/scene-marks';
import { guideFitInsets, guideRoutePadding } from '@/screens/main/tutorial/use-guide-map';

// The guide's fit leaves the frame's card its room as the card opens (#854's review): it used to wait for a height the
// card never told, and fitted the places behind it. Every scene opens low (P06 ticket 145; before, a step without a
// place opened at the middle and the fit left the middle card its room).

describe("the guide's fit", () => {
  it('leaves the low sheet its room at the bottom', () => {
    expect(guideFitInsets(40, 24).bottom).toBeGreaterThanOrEqual(24 + 264);
  });

  // #854's review: the map starts at the screen's top, under the status bar, which the lists' top does not count.
  it("leaves the status bar and the lists' top over the places", () => {
    expect(guideFitInsets(40, 24).top).toBeGreaterThanOrEqual(40 + listsTop(40));
  });

  // #854's review: 길찾기's way was fitted as if the sheet were not there, its southern end behind it.
  it("fits 길찾기's way over the guide's low sheet", () => {
    expect(guideRoutePadding(24).bottom).toBeGreaterThanOrEqual(24 + 264);
  });
});

// The scene fits the item's places alone (P06 ticket 145): it used to fit the User too, and a User far from campus
// pushed the places into a corner.
describe("the scene's fit points", () => {
  it("are the item's places and its spots', and no one else's", () => {
    const hall = { latitude: 37.459, longitude: 126.95 };
    const centre = { latitude: 37.46, longitude: 126.952 };
    const guide = {
      steps: [
        { tab: '신청', title: '온라인 신청' },
        { tab: '대여', title: '방문 대여', place: { point: hall } },
        { tab: '단과대', title: '단과대', spots: [{ name: '경청', place: { point: centre } }, { name: '없음' }] },
      ],
    };

    expect(guideFitPoints(guide, null, (place) => ('point' in place ? place.point : null))).toEqual([hall, centre]);
  });
});
