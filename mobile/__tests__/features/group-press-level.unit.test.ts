/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mapOf } from '../support/main-map-stand-in';
import type { LatLng } from '@/api/types';
import type { CardView } from '@/features/map/adapter';
import { partsAt } from '@/features/map/mark-groups';
import type { MapCamera, ZoomDetail } from '@/map';
import { ZOOM_OFFSET } from '@/map/campus';
import { partingLevel, pressOnMap } from '@/screens/main/use-main-layers';
import type { ZoomLevel } from '@/screens/main/use-main-map';

// A press on a group over several places goes to the first level further in at which its marks come apart (P06-169,
// the owner, 2026-12-01): first it went to the closest zoom; then one level in, where 중앙도서관 and 관정관 were still
// one group and a second press was needed. When no level parts them, it goes to the closest zoom that does, so that
// every one of its things can be reached; a group at one place opens its card. Partitions: marks that part at pins,
// only further in, only past every level, never (one place); from the whole campus and from pins.

const FIT = 14.9;
const HALL = { latitude: 37.4596, longitude: 126.9519 };
const at = (metres: number): LatLng => ({ latitude: HALL.latitude + metres / 111_000, longitude: HALL.longitude });
const LEVELS: readonly ZoomLevel[] = ['pins', 'names', 'close'];

// The first level from `from` on that parts the points by the merge rule's own overlap.
function firstParting(points: readonly LatLng[], from: number): ZoomLevel | null {
  return LEVELS.slice(from).find((level) => partsAt(points, FIT + ZOOM_OFFSET[level])) ?? null;
}

function group(points: readonly [LatLng, ...LatLng[]]): CardView {
  return {
    id: 'group:1',
    kind: 'place-group',
    mark: { type: 'group', kinds: ['party', 'dining'] },
    marker: { name: 'group', short: 'group', count: 2, minutesOld: null },
    subLabel: '',
    title: 'group',
    lines: [],
    primary: null,
    secondary: null,
    position: points[0],
    cluster: points,
  };
}

interface Pressed {
  levels: [LatLng, ZoomLevel][];
  cameras: MapCamera[];
  selected: string[];
}

function pressAt(points: readonly [LatLng, ...LatLng[]], detail: ZoomDetail): Pressed {
  const pressed: Pressed = { levels: [], cameras: [], selected: [] };
  const map = {
    ...mapOf(FIT, { fits: 0, cameras: pressed.cameras }),
    detail,
    goTo: (position: LatLng, level: ZoomLevel): void => {
      pressed.levels.push([position, level]);
    },
  };
  pressOnMap([group(points)], map, {
    select: (id: string): void => {
      pressed.selected.push(id);
    },
  })('group:1');
  return pressed;
}

describe('a press on a group', () => {
  it('goes from the whole campus straight to the first level that parts it, past a level where it is still one', () => {
    const points: [LatLng, LatLng] = [HALL, at(75)];
    expect(partsAt(points, FIT + ZOOM_OFFSET.pins)).toBe(false);
    const level = firstParting(points, 0);
    expect(level).not.toBeNull();
    expect(level).not.toBe('pins');

    const pressed = pressAt(points, 'overview');

    expect(pressed.levels).toEqual([[HALL, level]]);
    expect(pressed.selected).toEqual([]);
  });

  it('goes to pins when pins part it', () => {
    expect(partingLevel([HALL, at(400)], 'overview', FIT)).toBe('pins');
  });

  it('never goes back out: from pins it looks only further in', () => {
    expect(partingLevel([HALL, at(400)], 'pins', FIT)).not.toBe('pins');
  });

  it('goes past every level to the closest zoom that parts things too close for the levels, on their middle', () => {
    const points: [LatLng, LatLng] = [HALL, at(40)];
    expect(firstParting(points, 0)).toBeNull();

    const pressed = pressAt(points, 'names');

    expect(pressed.selected).toEqual([]);
    expect(pressed.cameras).toHaveLength(1);
    const [camera] = pressed.cameras;
    expect(camera?.centre.latitude).toBeCloseTo(HALL.latitude + 20 / 111_000, 7);
    expect(partsAt(points, camera?.zoom ?? 0)).toBe(true);
    expect(partsAt(points, (camera?.zoom ?? 0) - 0.1)).toBe(false);
  });

  it('opens its card when its things stand at one place', () => {
    const pressed = pressAt([HALL, HALL], 'overview');

    expect(pressed.levels).toEqual([]);
    expect(pressed.cameras).toEqual([]);
    expect(pressed.selected).toEqual(['group:1']);
  });
});
