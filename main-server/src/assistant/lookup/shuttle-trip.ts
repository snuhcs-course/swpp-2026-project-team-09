/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { shownMinutes, type ShuttleWay } from '../../travel/travel.js';
import { MINUTE_MS } from '../gathering/gathering.js';

// The shuttle a way takes when the User sets out now, in the whole minutes the answer shows. Only the stop a shuttle
// passed last is known, so its arrival at the boarding stop is the ride from there.

// A shuttle reported at the stop it passed last, by the stop's place on the loop, with when it was reported.
export interface ReportedShuttle {
  stop: string;
  order: number;
  at: Date;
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

// When a reported car first reaches the boarding stop at or after `from`, down to the minute, over the given rides.
function reaches(
  { order, at }: ReportedShuttle,
  rides: { boarding: number | undefined; toBoarding: readonly number[]; lap: number },
  from: number,
): Date {
  const ride = order === rides.boarding ? rides.lap : (rides.toBoarding[order] ?? Number.NaN);
  return minuteOf(lapsUntil(at.getTime() + ride * 1000, from, rides.lap * 1000));
}

// The first reported shuttle that comes to the boarding stop once the User is there; else the average wait. One
// reported at the boarding stop has just left it. When it comes is said by the arrival rides (P04 ticket 100), so
// that it seldom comes before the time said; the arrival at the destination counts the median rides (ticket 102), so
// that the choice of the shuttle over walking is not made on a hopeful ride.
export function shuttleTrip(legs: ShuttleWay, reported: readonly ReportedShuttle[], now: Date): ShuttleTrip {
  const toStopMinutes = shownMinutes(legs.walkToStopSeconds);
  const rideMinutes = shownMinutes(legs.stops.at(-1)?.rideSeconds ?? 0);
  const fromStopMinutes = shownMinutes(legs.walkFromStopSeconds);
  const atStop = plusMinutes(now, toStopMinutes);
  const boarding = legs.stops[0]?.order;
  const said = {
    boarding,
    toBoarding: legs.arrivalRidesToBoarding ?? legs.ridesToBoarding,
    lap: legs.arrivalLapSeconds ?? legs.lapSeconds,
  };
  const expected = { boarding, toBoarding: legs.ridesToBoarding, lap: legs.lapSeconds };
  const caught = reported
    .map((car) => ({ car, comes: reaches(car, said, atStop.getTime()) }))
    .filter(({ comes }) => comes.getTime() >= atStop.getTime())
    .toSorted((one, other) => one.comes.getTime() - other.comes.getTime())[0];
  const comes = caught?.comes ?? plusMinutes(atStop, shownMinutes(legs.waitSeconds));
  const boards = caught === undefined ? comes : reaches(caught.car, expected, comes.getTime());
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
