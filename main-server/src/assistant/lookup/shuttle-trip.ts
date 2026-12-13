/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { PARKED_AFTER_SECONDS, PARKING_STOPS } from '../../shuttle/shuttle-timing.js';
import { shownMinutes, type ShuttleWay } from '../../travel/travel.js';
import { MINUTE_MS } from '../gathering/gathering.js';

// The shuttle a way takes when the User sets out now, in the whole minutes the answer shows. Only the stop a shuttle
// passed last is known, so its arrival at the boarding stop is the ride from there.

// A shuttle reported at the stop it passed last, by the stop's place on the loop, with when it was reported and when
// it was first reported at that stop, or null when that is not known.
export interface ReportedShuttle {
  stop: string;
  order: number;
  at: Date;
  arrivedAt?: Date | null;
}

export interface ShuttleTrip {
  stops: ShuttleWay['stops'];
  toStopMinutes: number;
  rideMinutes: number;
  fromStopMinutes: number;
  // When the shuttle comes to the boarding stop, and the stop it passed last, or null for the timing's average wait.
  comes: Date;
  passed: string | null;
  // At the stop, for a User who sets out now.
  waitMinutes: number;
  // From the time the caught car is said to come to when it is expected by the median rides, waited at the stop, so
  // that comes + extraWaitMinutes + rideMinutes + fromStopMinutes is the arrival (P04 ticket 102); 0 by the average wait.
  extraWaitMinutes: number;
  // Now, or in time for the shuttle reported.
  leave: Date;
  arrival: Date;
}

const plusMinutes = (at: Date, count: number): Date => new Date(at.getTime() + count * MINUTE_MS);

// Down to the minute, so that the User is at the stop by the time it is said to come.
const minuteOf = (time: number): Date => new Date(Math.floor(time / MINUTE_MS) * MINUTE_MS);

// The first of a shuttle's arrivals, a lap apart, at or after `from`.
function lapsUntil(first: number, from: number, lap: number): number {
  return first >= from || lap <= 0 ? first : first + Math.ceil((from - first) / lap) * lap;
}

interface Rides {
  boarding: number | undefined;
  toBoarding: readonly number[];
  lap: number;
}

// When a reported car first reaches the boarding stop at or after `from`, down to the minute. The rides are timed from
// a car's arrival at one stop to its arrival at the next, so where the car's first report at its stop is known the ride
// counts from then; and a car that has stood longer than the stop's usual dwell leaves no earlier than now, so it comes
// no earlier than its report + the ride − that dwell (P04 ticket 101). Else the ride counts from the report.
function reaches(car: ReportedShuttle, rides: Rides, dwell: readonly number[] | null, from: number): Date {
  const { order, at } = car;
  const ride = (order === rides.boarding ? rides.lap : (rides.toBoarding[order] ?? Number.NaN)) * 1000;
  const arrived = dwell === null ? null : (car.arrivedAt ?? null);
  const first =
    arrived === null
      ? at.getTime() + ride
      : Math.max(arrived.getTime() + ride, at.getTime() + ride - (dwell?.[order] ?? 0) * 1000);
  return minuteOf(lapsUntil(first, from, rides.lap * 1000));
}

// A car known to have stood at a parking stop for PARKED_AFTER_SECONDS or more is not in service.
const parked = ({ order, at, arrivedAt }: ReportedShuttle): boolean =>
  PARKING_STOPS.has(order) &&
  arrivedAt !== undefined &&
  arrivedAt !== null &&
  at.getTime() - arrivedAt.getTime() >= PARKED_AFTER_SECONDS * 1000;

// The first reported shuttle that comes to the boarding stop once the User is there; else the average wait. One
// reported at the boarding stop has just left it. A car whose first report at its stop is known is said to come by the
// median rides from then (P04 ticket 101), and one parked is left out. Any other is said to come by the arrival rides
// from its report (ticket 100), so that it seldom comes before the time said; its arrival at the destination counts the
// median rides (ticket 102), so that the choice of the shuttle over walking is not made on a hopeful ride. Without
// dwells in the timing every car is counted from its report.
export function shuttleTrip(legs: ShuttleWay, reported: readonly ReportedShuttle[], now: Date): ShuttleTrip {
  const toStopMinutes = shownMinutes(legs.walkToStopSeconds);
  const rideMinutes = shownMinutes(legs.stops.at(-1)?.rideSeconds ?? 0);
  const fromStopMinutes = shownMinutes(legs.walkFromStopSeconds);
  const atStop = plusMinutes(now, toStopMinutes);
  const boarding = legs.stops[0]?.order;
  const dwell = legs.dwellSeconds ?? null;
  const known = (car: ReportedShuttle): boolean => dwell !== null && (car.arrivedAt ?? null) !== null;
  const said: Rides = {
    boarding,
    toBoarding: legs.arrivalRidesToBoarding ?? legs.ridesToBoarding,
    lap: legs.arrivalLapSeconds ?? legs.lapSeconds,
  };
  const expected: Rides = { boarding, toBoarding: legs.ridesToBoarding, lap: legs.lapSeconds };
  const caught = reported
    .filter((car) => !(known(car) && parked(car)))
    .map((car) => ({ car, comes: reaches(car, known(car) ? expected : said, dwell, atStop.getTime()) }))
    .filter(({ comes }) => comes.getTime() >= atStop.getTime())
    .toSorted((one, other) => one.comes.getTime() - other.comes.getTime())[0];
  const comes = caught?.comes ?? plusMinutes(atStop, shownMinutes(legs.waitSeconds));
  const boards = caught === undefined ? comes : reaches(caught.car, expected, dwell, comes.getTime());
  return {
    stops: legs.stops,
    toStopMinutes,
    rideMinutes,
    fromStopMinutes,
    comes,
    passed: caught?.car.stop ?? null,
    waitMinutes: (comes.getTime() - atStop.getTime()) / MINUTE_MS,
    leave: caught === undefined ? now : plusMinutes(comes, -toStopMinutes),
    extraWaitMinutes: (boards.getTime() - comes.getTime()) / MINUTE_MS,
    arrival: plusMinutes(boards, rideMinutes + fromStopMinutes),
  };
}
