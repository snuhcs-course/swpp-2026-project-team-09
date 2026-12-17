/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { MapScene } from '@/api/assistant-types';
import type { LatLng } from '@/api/types';
import { type MeasuredLine, nearestAlong, sliceAlong } from '@/features/shuttle/line';
import type { MapLine } from '@/map';
import { routeLineId } from './answer-walks';

// A ride by the shuttle on an answer's map. A shuttle Lookup gives it stop by stop, each stretch a route of role
// `shuttle` with a straight line between two stops; drawn so, the ride cuts across the buildings (the owner's phone,
// 2026-12-17). It is drawn along the shuttle's road instead, as "길찾기" draws it (`useRide`).

// The stretches that follow one another, as one ride: their lines' ids, where it boards and where it gets off.
export interface Ride {
  lineIds: string[];
  from: LatLng;
  to: LatLng;
}

export function ridesOf(routes: MapScene['routes']): Ride[] {
  const rides: Ride[] = [];
  let open: Ride | null = null;
  for (const [index, { role, from, to }] of routes.entries()) {
    if (role !== 'shuttle') {
      open = null;
    } else if (open === null) {
      open = { lineIds: [routeLineId(index)], from, to };
      rides.push(open);
    } else {
      open.lineIds.push(routeLineId(index));
      open.to = to;
    }
  }
  return rides;
}

// The lines with each ride along the shuttle's loop, from where it boards on to where it gets off: its first stretch's
// line takes the whole way, and its later stretches are not drawn. Without the loop (`null`, not known yet or not to
// be had) every line stays as it is.
export function linesAlongRides(
  lines: readonly MapLine[],
  rides: readonly Ride[],
  loop: MeasuredLine | null,
): MapLine[] {
  if (loop === null || rides.length === 0) {
    return [...lines];
  }
  const whole = new Map(
    rides.map((ride): [string, LatLng[]] => [
      ride.lineIds[0] ?? '',
      sliceAlong(loop, nearestAlong(loop, ride.from), nearestAlong(loop, ride.to)),
    ]),
  );
  const later = new Set(rides.flatMap(({ lineIds }) => lineIds.slice(1)));
  return lines.flatMap((line) => {
    const points = whole.get(line.id);
    if (points !== undefined) {
      return [{ ...line, points }];
    }
    return later.has(line.id) ? [] : [line];
  });
}
