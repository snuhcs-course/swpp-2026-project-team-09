/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import type { CardView } from '@/features/map/adapter';
import { partsAt } from '@/features/map/mark-groups';
import type { ZoomDetail } from '@/map';
import { ZOOM_OFFSET } from '@/map/campus';
import { partingLevel, pressOnMap } from '@/screens/main/use-main-layers';
import type { MainMap, ZoomLevel } from '@/screens/main/use-main-map';
import type { Selection } from '@/screens/main/use-selection';

// A press on a group over several places goes to the first level further in at which its marks come apart (P06-169,
// the owner, 2026-12-01): first it went to the closest zoom; then one level in, where 중앙도서관 and 관정관 were still
// one group and a second press was needed. When no level parts them, the group's card opens. Partitions: marks that
// part at pins, only further in, never (one place); from the whole campus and from pins.

const FIT = 14.9;
const HALL = { latitude: 37.4596, longitude: 126.9519 };
const at = (metres: number): LatLng => ({ latitude: HALL.latitude + metres / 111_000, longitude: HALL.longitude });
const LEVELS: readonly ZoomLevel[] = ['pins', 'names', 'close'];

// The first level from `from` on that parts the points by the merge rule's own overlap.
function firstParting(points: readonly LatLng[], from: number): ZoomLevel | null {
  return LEVELS.slice(from).find((level) => partsAt(points, FIT + ZOOM_OFFSET[level])) ?? null;
}

function group(points: readonly LatLng[]): CardView {
  return { id: 'group:1', position: points[0], cluster: points } as unknown as CardView;
}

function pressAt(points: readonly LatLng[], detail: ZoomDetail): { goTo: jest.Mock; select: jest.Mock } {
  const goTo = jest.fn();
  const select = jest.fn();
  const map = { detail, fitZoom: FIT, goTo } as unknown as MainMap;
  pressOnMap([group(points)], map, { select } as unknown as Selection)('group:1');
  return { goTo, select };
}

describe('a press on a group', () => {
  it('goes from the whole campus straight to the first level that parts it, past a level where it is still one', () => {
    const points = [HALL, at(75)];
    expect(partsAt(points, FIT + ZOOM_OFFSET.pins)).toBe(false);
    const level = firstParting(points, 0);
    expect(level).not.toBeNull();
    expect(level).not.toBe('pins');

    const { goTo, select } = pressAt(points, 'overview');

    expect(goTo).toHaveBeenCalledWith(HALL, level);
    expect(select).not.toHaveBeenCalled();
  });

  it('goes to pins when pins part it', () => {
    expect(partingLevel([HALL, at(400)], 'overview', FIT)).toBe('pins');
  });

  it('never goes back out: from pins it looks only further in', () => {
    expect(partingLevel([HALL, at(400)], 'pins', FIT)).not.toBe('pins');
  });

  it('opens its card when no level parts it', () => {
    const { goTo, select } = pressAt([HALL, HALL], 'overview');

    expect(goTo).not.toHaveBeenCalled();
    expect(select).toHaveBeenCalledWith('group:1');
  });
});
