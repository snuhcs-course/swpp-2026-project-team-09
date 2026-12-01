/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { crowdedMealAnswer } from '@/api/mock/data/crowded-meal';
import { SHUTTLE } from '@/api/mock/data/shuttle';
import type { LatLng } from '@/api/types';
import { metresBetween } from '@/features/assistant/answer-drawing';
import { LEG_STYLES, ROUTE_STYLES } from '@/features/assistant/answer-groups';
import { drawingOf } from '@/features/assistant/answer-marks';
import { sceneLines } from '@/features/assistant/meal-marks';
import { rideBetween, shuttleLegsOf, shuttleWalks } from '@/features/assistant/shuttle-legs';
import { ZOOM_OFFSET } from '@/map';
import { heldView, labelViewOf } from '@/screens/main/answer-framing';
import { seen } from '../support/answer-marks';
import { LOWEST, SIZE, STATUS_BAR } from '../support/answer-view';

// A meal Plan's leg by the shuttle drawn as the User goes it (P04 ticket 41): the walk to the stop, the ride along the
// shuttle's road line, and the walk from the stop, with the stops marked and named and its minutes on the ride.
const CROWDED = crowdedMealAnswer('2026-10-07', '2026-10-06T04:00:00Z');
const CHOSEN = CROWDED.plans.findIndex(({ place }) => place.label === '자하연식당 2층');
const PLAN = CROWDED.plans[CHOSEN];
if (PLAN === undefined) {
  throw new Error('No 자하연식당 2층');
}
const LEGS = shuttleLegsOf(PLAN, SHUTTLE);
const WAYS = { paths: new Map<string, LatLng[]>(), legs: LEGS };
const FRAMING = {
  top: STATUS_BAR,
  card: 170,
  pill: true,
  timeBar: 110,
  view: { size: SIZE, closest: LOWEST + ZOOM_OFFSET.close },
};
const VIEW = heldView(labelViewOf(drawingOf(CROWDED, 0), FRAMING), drawingOf(CROWDED, CHOSEN, undefined, null, WAYS));

function stop(name: string): LatLng {
  const one = SHUTTLE.stops.find((each) => each.name === name);
  if (one === undefined) {
    throw new Error(`No stop ${name}`);
  }
  return { latitude: one.latitude, longitude: one.longitude };
}

// How far a point is from a line, in metres, by its nearest of points every metre along it.
function offLine(point: LatLng, line: readonly LatLng[]): number {
  let nearest = Infinity;
  for (const [at, from] of line.slice(0, -1).entries()) {
    const to = line[at + 1] ?? from;
    const steps = Math.max(1, Math.ceil(metresBetween(from, to)));
    for (let step = 0; step <= steps; step += 1) {
      const share = step / steps;
      const on = {
        latitude: from.latitude + (to.latitude - from.latitude) * share,
        longitude: from.longitude + (to.longitude - from.longitude) * share,
      };
      nearest = Math.min(nearest, metresBetween(point, on));
    }
  }
  return nearest;
}

describe('the way to 자하연식당 2층 by the shuttle', () => {
  const drawing = drawingOf(CROWDED, CHOSEN, undefined, VIEW, WAYS);

  it('boards and gets off at the stops the Plan names', () => {
    expect(LEGS.map(({ index, board, getOff }) => [index, board.name, getOff.name])).toEqual([
      [0, '301동', '기숙사삼거리'],
    ]);
  });

  // P04 ticket 76: the way on's pale band first, under the way there's walks in dark blue and its ride in dark purple.
  it('is drawn as a walk to the stop, the ride along the roads, and a walk from the stop, never one straight line', () => {
    expect(drawing.lines.map(({ id, style }) => [id, style])).toEqual([
      ['answer:route:1', LEG_STYLES.walkOn],
      ['answer:route:0:in', LEG_STYLES.walkThere],
      ['answer:route:0:ride', LEG_STYLES.rideThere],
      ['answer:route:0:out', LEG_STYLES.walkThere],
    ]);
    const ride = drawing.lines[2];
    expect(ride?.points.length).toBeGreaterThan(10);
    expect(ride?.points[0]).toEqual(stop('301동'));
    expect(ride?.points.at(-1)).toEqual(stop('기숙사삼거리'));
    expect(drawing.lines[1]?.points).toEqual([PLAN.scene.routes[0]?.from, stop('301동')]);
    expect(drawing.lines[3]?.points).toEqual([stop('기숙사삼거리'), PLAN.scene.routes[0]?.to]);
  });

  it('asks for the paths of its two walks', () => {
    expect(shuttleWalks(LEGS).map(({ lineId }) => lineId)).toEqual(['answer:route:0:in', 'answer:route:0:out']);
  });

  // P04 ticket 75: no straight walk to a stop shows and then turns into its path. The way on's band comes first (76).
  it('draws neither walk while its path is on its way, and the ride all the same', () => {
    const waiting = { ...WAYS, waiting: new Set(['answer:route:0:in', 'answer:route:0:out']) };
    const lines = drawingOf(CROWDED, CHOSEN, undefined, VIEW, waiting).lines.map(({ id }) => id);

    expect(lines).toEqual(['answer:route:1', 'answer:route:0:ride']);
  });
});

// Partitions: the shuttle's route not loaded yet; a ride past the loop's start.
describe('a leg by the shuttle without its stops', () => {
  it("is one ride in the shuttle's dark purple, never a walk's blue through buildings, and no dots", () => {
    const drawing = drawingOf(CROWDED, CHOSEN);
    const ride = drawing.lines.find(({ id }) => id === 'answer:route:0');
    expect(ride?.style).toBe(LEG_STYLES.rideThere);
    expect(drawing.lines.some(({ id }) => id.includes(':dot:'))).toBe(false);
  });
});

// What the way by the shuttle says on the map (P04 ticket 80): its stops and its leg's minutes.
describe('the words of the way to 자하연식당 2층 by the shuttle', () => {
  const drawing = drawingOf(CROWDED, CHOSEN, undefined, VIEW, WAYS);
  const [leg] = LEGS;

  // The dots where the line turns purple and back.
  it('marks its two stops with dots alone, named for a screen reader', () => {
    expect(seen(drawing, 'answer:board:0')).toMatchObject({ name: '301동 승차', label: null });
    expect(seen(drawing, 'answer:get-off:0')).toMatchObject({ name: '기숙사삼거리 하차', label: null });
    expect(seen(drawing, 'answer:board:0').symbol).toMatchObject({ type: 'dot', role: 'stop' });
  });

  it('says "13분", the whole leg\'s time, in the way there\'s dark blue, and "셔틀 13분" to a screen reader', () => {
    const label = drawing.things.find(({ id }) => id === 'answer:leg:0:13분');
    expect(label).toBeDefined();
    expect(seen(drawing, 'answer:leg:0:13분')).toMatchObject({
      name: '셔틀 13분',
      label: { tone: 'leg', title: '13분' },
    });
    expect(offLine(label?.position ?? stop('정문'), leg?.ride ?? [])).toBeLessThan(1);
  });
});

// Partitions (P04 ticket 76): the way on by the shuttle with its stops and without; an answer other than a meal's.
describe('a way on by the shuttle', () => {
  const [ride, walk] = PLAN.scene.routes;
  if (ride === undefined || walk === undefined) {
    throw new Error('No two routes');
  }
  const scene = {
    ...PLAN.scene,
    routes: [
      { ...ride, role: 'next' as const },
      { ...walk, role: 'me' as const },
    ],
  };
  const looks = (meal: boolean, ways = WAYS): unknown[] =>
    sceneLines(scene, meal, ways).map(({ id, style }) => [id, style]);

  it('is a pale purple band with pale blue walks, under the way there', () => {
    expect(looks(true)).toEqual([
      ['answer:route:0:in', LEG_STYLES.walkOn],
      ['answer:route:0:ride', LEG_STYLES.rideOn],
      ['answer:route:0:out', LEG_STYLES.walkOn],
      ['answer:route:1', LEG_STYLES.walkThere],
    ]);
  });

  it("says its minutes on the way on's pale pill, not in purple", () => {
    const plans = CROWDED.plans.map((plan, at) => (at === CHOSEN ? Object.assign({}, plan, { scene }) : plan));
    const drawing = drawingOf({ ...CROWDED, plans }, CHOSEN, undefined, null, WAYS);
    expect(seen(drawing, 'answer:leg:0:13분').label).toMatchObject({ tone: 'legOn', title: '13분' });
  });

  it('is one pale purple band when its stops are not known', () => {
    expect(looks(true, { paths: new Map(), legs: [] })).toEqual([
      ['answer:route:0', LEG_STYLES.rideOn],
      ['answer:route:1', LEG_STYLES.walkThere],
    ]);
  });

  // The user's phone, 2026-11-30: no straight line across the campus. Its ride is drawn along the road by a meal's ways
  // alone.
  it('keeps the lines of an answer other than a meal, but its straight ride by the shuttle', () => {
    expect(looks(false)).toEqual([['answer:route:1', ROUTE_STYLES.me]]);
  });
});

describe("a ride past the loop's start", () => {
  it('goes on around the loop from its end to its start', () => {
    const from = SHUTTLE.stops.find(({ name }) => name === '경영대');
    const to = SHUTTLE.stops.find(({ name }) => name === '법과대');
    const ride = from === undefined || to === undefined ? [] : rideBetween(SHUTTLE.line, from, to);
    const length = ride.slice(1).reduce((total, point, at) => total + metresBetween(ride[at] ?? point, point), 0);
    expect(length).toBeGreaterThan(300);
    expect(length).toBeLessThan(2000);
  });
});
