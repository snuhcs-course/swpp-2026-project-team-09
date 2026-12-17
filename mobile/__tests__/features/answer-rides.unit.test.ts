/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { MapScene } from '@/api/assistant-types';
import { linesAlongRides, ridesOf } from '@/features/assistant/answer-rides';
import { routeLineId } from '@/features/assistant/answer-walks';
import { measureLine } from '@/features/shuttle/line';
import type { MapLine } from '@/map';

// A shuttle Lookup's ride on the answer's map (the owner's phone, 2026-12-17): "301동 가는 길" drew the ride as
// straight lines from stop to stop, across the buildings, while "길찾기" drew it along the shuttle's road.

// A loop of four corners, run this way round: 정문 at A, a stop at B, the road's corner at C, a stop at D.
const A = { latitude: 37.45, longitude: 126.95 };
const B = { latitude: 37.45, longitude: 126.952 };
const C = { latitude: 37.452, longitude: 126.952 };
const D = { latitude: 37.452, longitude: 126.95 };
const LOOP = measureLine([A, B, C, D, A]);
const GATE = { latitude: 37.4495, longitude: 126.9495 };
const HALL = { latitude: 37.4525, longitude: 126.9495 };
const RIDE = { color: '#6B46C1', width: 4 };
const WALK = { color: '#001A72', width: 5 };

type Route = MapScene['routes'][number];

function route(from: Route['from'], to: Route['to'], role: Route['role']): Route {
  return { userId: 'u', role, from, to, minutes: 3 };
}

// As a shuttle Lookup gives them: the walk not taken, the walk to the stop, the ride stop by stop, the walk on.
const ROUTES = [
  route(GATE, HALL, 'alt'),
  route(GATE, A, 'me'),
  route(A, B, 'shuttle'),
  route(B, D, 'shuttle'),
  route(D, HALL, 'me'),
];
const LINES: MapLine[] = ROUTES.map(({ from, to, role }, index) => ({
  id: routeLineId(index),
  points: [from, to],
  style: role === 'shuttle' ? RIDE : WALK,
}));

describe('the rides of a scene', () => {
  it('takes the stretches by the shuttle that follow one another as one ride, from its first stop to its last', () => {
    expect(ridesOf(ROUTES)).toEqual([{ lineIds: [routeLineId(2), routeLineId(3)], from: A, to: D }]);
  });

  it('takes two rides apart when a walk comes between them', () => {
    const rides = ridesOf([route(A, B, 'shuttle'), route(B, C, 'me'), route(C, D, 'shuttle')]);

    expect(rides.map(({ lineIds }) => lineIds)).toEqual([[routeLineId(0)], [routeLineId(2)]]);
  });

  it('finds none in a scene that is only walked', () => {
    expect(ridesOf([route(GATE, HALL, 'me')])).toEqual([]);
  });
});

describe("a ride's lines on the answer's map", () => {
  it("draws the ride along the shuttle's road, round its corner, in the ride's own style", () => {
    const lines = linesAlongRides(LINES, ridesOf(ROUTES), LOOP);

    expect(lines.find(({ id }) => id === routeLineId(2))).toEqual({
      id: routeLineId(2),
      points: [A, B, C, D],
      style: RIDE,
    });
  });

  it('draws the ride as one line: its later stretches are not drawn', () => {
    const lines = linesAlongRides(LINES, ridesOf(ROUTES), LOOP);

    expect(lines.map(({ id }) => id)).toEqual([routeLineId(0), routeLineId(1), routeLineId(2), routeLineId(4)]);
  });

  it('leaves the walks as they are', () => {
    const lines = linesAlongRides(LINES, ridesOf(ROUTES), LOOP);

    expect(lines.filter(({ style }) => style === WALK)).toEqual([LINES[0], LINES[1], LINES[4]]);
  });

  it("leaves every line as it is while the shuttle's road is not known", () => {
    expect(linesAlongRides(LINES, ridesOf(ROUTES), null)).toEqual(LINES);
  });
});
