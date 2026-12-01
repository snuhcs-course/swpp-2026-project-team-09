/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import type { LabelView } from '@/features/assistant/answer-labels';
import { atPoint, type MapCamera } from '@/map';
import { sceneLabelSide } from '@/screens/main/tutorial/scene-marks';

// The side of a guide scene's chosen label (P06 ticket 145): right, else left, else above, as room allows at the camera
// the map stands at; never under the sheet nor off the screen. Expected values: a view of 390 by 800 whose labels stay
// between 100 and 500 down (the sheet's low height under it), marks placed by their points in it.

const CAMERA: MapCamera = { centre: { latitude: 37.46, longitude: 126.95 }, zoom: 16 };
const SIZE = { width: 390, height: 800 };
const VIEW: LabelView = { camera: CAMERA, size: SIZE, area: { top: 100, right: 390, bottom: 500, left: 0 } };

function at(x: number, y: number): LatLng {
  return atPoint({ x, y }, CAMERA, SIZE);
}

const WORDS = { tone: 'pick', title: 'IT Service Center', line: '평일 09:00–18:00', number: null } as const;

describe("a scene's label", () => {
  it('stands at the right where there is room', () => {
    expect(sceneLabelSide([at(100, 300)], 0, WORDS, VIEW)).toBe('right');
  });

  it('takes the left at the right edge of the screen', () => {
    expect(sceneLabelSide([at(360, 300)], 0, WORDS, VIEW)).toBe('left');
  });

  it('goes above where both sides cover other marks', () => {
    const points = [at(195, 400), at(150, 400), at(240, 400), at(300, 400), at(90, 400)];

    expect(sceneLabelSide(points, 0, WORDS, VIEW)).toBe('above');
  });

  it('stands at the right without a view yet', () => {
    expect(sceneLabelSide([at(360, 300)], 0, WORDS, null)).toBe('right');
  });
});
