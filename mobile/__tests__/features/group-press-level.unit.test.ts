/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mapOf } from '../support/main-map-stand-in';
import type { LatLng } from '@/api/types';
import type { CardView, PlaceKind } from '@/features/map/adapter';
import { markGroups, partsAt } from '@/features/map/mark-groups';
import type { MapCamera, ZoomDetail } from '@/map';
import { ZOOM_OFFSET } from '@/map/campus';
import { partingLevel, pressOnMap } from '@/screens/main/use-main-layers';
import type { ZoomLevel } from '@/screens/main/use-main-map';

// A press on a group over several places goes to the first level further in at which its things come apart (P06-169,
// the owner, 2026-12-01): first it went to the closest zoom; then one level in, where 중앙도서관 and 관정관 were still
// one group and a second press was needed. When no level parts them, it goes to the closest zoom past the camera's that
// does; a group at one place opens its card. A press decides by the map's own piling, so that three in a row, the
// middle one first, part where the map parts them (the review of #969). Partitions: things that part at pins, only
// further in, only past every level, never (one place); two and three in a row; from the whole campus, from pins and
// from past the levels.

const FIT = 14.97;
const HALL = { latitude: 37.4596, longitude: 126.9519 };
const at = (metres: number): LatLng => ({ latitude: HALL.latitude + metres / 111_000, longitude: HALL.longitude });
const LEVELS: readonly ZoomLevel[] = ['pins', 'names', 'close'];
const GROUP = 'group:1';

function thing(id: string, position: LatLng, place: PlaceKind = 'official'): CardView {
  return {
    id,
    kind: 'global-event',
    mark: { type: 'place', place },
    marker: { name: id, short: id, count: 0, minutesOld: null },
    subLabel: '',
    title: id,
    lines: [],
    primary: null,
    secondary: null,
    position,
  };
}

// The things of a group in the map's order, as the map keeps them within it.
function within(points: readonly LatLng[]): CardView[] {
  return points.map((position, index) => ({ ...thing(`e${String(index)}`, position), within: GROUP }));
}

function group(points: readonly [LatLng, ...LatLng[]]): CardView[] {
  const whole: CardView = {
    ...thing(GROUP, points[0]),
    kind: 'place-group',
    mark: { type: 'group', kinds: ['official'] },
    cluster: points,
  };
  return [whole, ...within(points)];
}

// The first level from `from` on that parts the things by the map's own piling.
function firstParting(points: readonly LatLng[], from: number): ZoomLevel | null {
  return LEVELS.slice(from).find((level) => partsAt(within(points), FIT + ZOOM_OFFSET[level])) ?? null;
}

interface Pressed {
  levels: [LatLng, ZoomLevel][];
  cameras: MapCamera[];
  selected: string[];
}

function pressAt(points: readonly [LatLng, ...LatLng[]], detail: ZoomDetail, zoomNow: number | null = null): Pressed {
  const pressed: Pressed = { levels: [], cameras: [], selected: [] };
  const map = {
    ...mapOf(FIT, { fits: 0, cameras: pressed.cameras }),
    camera: zoomNow === null ? null : { centre: HALL, zoom: zoomNow },
    detail,
    goTo: (position: LatLng, level: ZoomLevel): void => {
      pressed.levels.push([position, level]);
    },
  };
  pressOnMap(group(points), map, {
    select: (id: string): void => {
      pressed.selected.push(id);
    },
  })(GROUP);
  return pressed;
}

// Whether the map draws the things as one group at a zoom.
function oneOnTheMap(points: readonly LatLng[], zoom: number): boolean {
  return markGroups(
    points.map((position, index) => thing(`e${String(index)}`, position)),
    zoom,
  ).some(({ total }) => total === points.length);
}

describe('a press on a group', () => {
  it('goes from the whole campus straight to the first level that parts it, past a level where it is still one', () => {
    const points: [LatLng, LatLng] = [HALL, at(75)];
    expect(partsAt(within(points), FIT + ZOOM_OFFSET.pins)).toBe(false);
    const level = firstParting(points, 0);
    expect(level).not.toBeNull();
    expect(level).not.toBe('pins');

    const pressed = pressAt(points, 'overview');

    expect(pressed.levels).toEqual([[HALL, level]]);
    expect(pressed.selected).toEqual([]);
  });

  it('goes to pins when pins part it', () => {
    expect(partingLevel(within([HALL, at(400)]), 'overview', FIT)).toBe('pins');
  });

  it('never goes back out: from pins it looks only further in', () => {
    expect(partingLevel(within([HALL, at(400)]), 'pins', FIT)).not.toBe('pins');
  });

  it('goes past every level to the closest zoom that parts things too close for the levels, on their middle', () => {
    const points: [LatLng, LatLng] = [HALL, at(40)];
    expect(firstParting(points, 0)).toBeNull();

    const pressed = pressAt(points, 'names');

    expect(pressed.selected).toEqual([]);
    expect(pressed.cameras).toHaveLength(1);
    const [camera] = pressed.cameras;
    expect(camera?.centre.latitude).toBeCloseTo(HALL.latitude + 20 / 111_000, 7);
    expect(oneOnTheMap(points, camera?.zoom ?? 0)).toBe(false);
    expect(oneOnTheMap(points, (camera?.zoom ?? 0) - 0.1)).toBe(true);
  });

  it('opens its card when its things stand at one place', () => {
    const pressed = pressAt([HALL, HALL], 'overview');

    expect(pressed.levels).toEqual([]);
    expect(pressed.cameras).toEqual([]);
    expect(pressed.selected).toEqual([GROUP]);
  });
});

describe('a press on three in a row, the middle one first', () => {
  // The middle one is the map's first, as an earlier event is; 30 m to each side.
  const points: [LatLng, LatLng, LatLng] = [at(30), HALL, at(60)];

  it('decides as the map draws, at every zoom', () => {
    for (let zoom = FIT; zoom <= 19; zoom += 0.05) {
      expect(partsAt(within(points), zoom)).toBe(!oneOnTheMap(points, zoom));
    }
  });

  it('moves past the camera to a zoom where the map parts them', () => {
    const first = pressAt(points, 'names', FIT + ZOOM_OFFSET.close);
    const [camera] = first.cameras;
    expect(camera).toBeDefined();
    expect(oneOnTheMap(points, camera?.zoom ?? 0)).toBe(false);
    expect(camera?.zoom ?? 0).toBeGreaterThan(FIT + ZOOM_OFFSET.close);
  });
});
