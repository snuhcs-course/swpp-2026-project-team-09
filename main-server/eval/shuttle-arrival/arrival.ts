/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReportedShuttle, shuttleTrip } from '../../src/assistant/lookup/shuttle-trip.js';
import {
  bandAt,
  fallbackRideSeconds,
  fallbackWaitSeconds,
  type ShuttleBand,
  SHUTTLE_STOP_COUNT,
  type ShuttleTiming,
} from '../../src/shuttle/shuttle-timing.js';
import { type ShuttleWay } from '../../src/travel/travel.js';
import { clockTime } from '../../scripts/shuttle/clock.ts';
import { type CleanedDay } from '../../scripts/shuttle/departures.ts';
import { type ShuttleSet } from '../../scripts/shuttle/sets.ts';
import { arrival, lastSet } from '../../scripts/shuttle/visits.ts';

// The shuttle's arrival estimate replayed over a logged day: at an instant, the product's own "when does the next car
// reach stop S" from the positions of that instant's set, against the next arrival of a car at S in the cleaned visits.

const SECOND = 1000;
const MINUTE = 60 * SECOND;

export const LEADS_MINUTES = [10, 5, 2] as const;

// A moment the User asks at: the stop, the instant, and how the sample was drawn.
export interface Ask {
  stop: number;
  at: number;
  // Minutes before the arrival it was drawn for, or null for an instant of the every-minute grid.
  lead: number | null;
  actual: number;
  // The last set the arriving car was seen at the stop in.
  departs: number;
}

export interface Estimate {
  comes: number;
  // The reported car that gave it, or null when the average wait did.
  car: string | null;
}

// `since`: for each car of the set, when it was first seen at the stop it is at, which only the replay knows.
export type Estimator = (set: ShuttleSet, stop: number, since: ReadonlyMap<string, number>) => Estimate;

export interface StopVisit {
  arrives: number;
  departs: number;
}

// Each stop's car visits, in time order of their first set.
export function arrivalsByStop(day: CleanedDay): StopVisit[][] {
  const stops: StopVisit[][] = Array.from({ length: SHUTTLE_STOP_COUNT }, () => []);
  for (const visits of day.visits.values()) {
    for (const visit of visits) {
      stops[visit.stop]?.push({ arrives: arrival(visit), departs: lastSet(visit) });
    }
  }
  return stops.map((times) => times.toSorted((a, b) => a.arrives - b.arrives));
}

export function bandOfTime(at: number): ShuttleBand | null {
  return bandAt(Number(clockTime(at).slice(0, 2)));
}

// The last set at or before a time, by binary search over the day's set times.
function setAtOrBefore(times: readonly number[], at: number): number | null {
  let low = 0;
  let high = times.length - 1;
  let found: number | null = null;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const time = times[middle] ?? Number.NaN;
    if (time <= at) {
      found = time;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return found;
}

// The next visit to a stop that arrives strictly after an instant, or null when none is logged.
function nextVisit(visits: readonly StopVisit[], at: number): StopVisit | null {
  return visits.find(({ arrives }) => arrives > at) ?? null;
}

// For each arrival at each stop, the instants 10, 5 and 2 minutes before it, each the last set at or before, kept when
// that arrival is still the next one at the stop then (no other car comes in between) and the instant is in service.
// The first minute of the day is left out: a car there may have arrived before the log started.
export function leadAsks(day: CleanedDay, setTimes: readonly number[]): Ask[] {
  const start = (setTimes[0] ?? 0) + MINUTE;
  return arrivalsByStop(day).flatMap((arrivals, stop) =>
    arrivals.flatMap(({ arrives, departs }, index) => {
      const previous = arrivals[index - 1]?.arrives ?? Number.NEGATIVE_INFINITY;
      return LEADS_MINUTES.flatMap((lead) => {
        const at = setAtOrBefore(setTimes, arrives - lead * MINUTE);
        const kept = at !== null && at > previous && at >= start && bandOfTime(at) !== null;
        return kept ? [{ stop, at, lead, actual: arrives, departs }] : [];
      });
    }),
  );
}

// A User who turns up at a random moment: every stop at every whole minute of the day's sets in service hours. Those
// with no later arrival in the log are returned apart.
export function gridAsks(
  day: CleanedDay,
  setTimes: readonly number[],
): { asks: Ask[]; unanswered: Omit<Ask, 'actual' | 'departs'>[] } {
  const first = setTimes[0] ?? 0;
  const last = setTimes.at(-1) ?? 0;
  const arrivals = arrivalsByStop(day);
  const asks: Ask[] = [];
  const unanswered: Omit<Ask, 'actual' | 'departs'>[] = [];
  for (let minute = Math.ceil((first + MINUTE) / MINUTE) * MINUTE; minute <= last; minute += MINUTE) {
    const at = setAtOrBefore(setTimes, minute);
    if (at === null || bandOfTime(at) === null) {
      continue;
    }
    for (const [stop, visits] of arrivals.entries()) {
      const next = nextVisit(visits, at);
      if (next === null) {
        unanswered.push({ stop, at, lead: null });
      } else {
        asks.push({ stop, at, lead: null, actual: next.arrives, departs: next.departs });
      }
    }
  }
  return { asks, unanswered };
}

function ride(timing: ShuttleTiming, from: number, to: number, band: ShuttleBand): number {
  return timing.rides[from]?.[to]?.[band] ?? fallbackRideSeconds(from, to);
}

// The ride the arrival estimate counts, as SeedTravel's: the 25th percentile where the timing has it (P04 ticket 100).
function arrivalRide(timing: ShuttleTiming, from: number, to: number, band: ShuttleBand): number {
  return timing.arrivalRides?.[from]?.[to]?.[band] ?? ride(timing, from, to, band);
}

// The legs the product builds for a boarding stop S, as SeedTravel.shuttleWay does, with no walk to the stop: the User
// is at S. Only `stops[0]`, the rides to S and round the lap, `waitSeconds` and the walks reach the estimate.
export function waysAt(timing: ShuttleTiming, stop: number, band: ShuttleBand): ShuttleWay {
  const before = (stop - 1 + SHUTTLE_STOP_COUNT) % SHUTTLE_STOP_COUNT;
  return {
    stops: [{ order: stop, name: String(stop), rideSeconds: 0 }],
    walkToStopSeconds: 0,
    waitSeconds: timing.waits[stop]?.[band] ?? fallbackWaitSeconds(band),
    walkFromStopSeconds: 0,
    ridesToBoarding: Array.from({ length: SHUTTLE_STOP_COUNT }, (_, order) => ride(timing, order, stop, band)),
    lapSeconds: ride(timing, stop, before, band) + ride(timing, before, stop, band),
    arrivalRidesToBoarding: Array.from({ length: SHUTTLE_STOP_COUNT }, (_, order) =>
      arrivalRide(timing, order, stop, band),
    ),
    arrivalLapSeconds: arrivalRide(timing, stop, before, band) + arrivalRide(timing, before, stop, band),
    ...(timing.dwells === undefined
      ? {}
      : { dwellSeconds: Array.from({ length: SHUTTLE_STOP_COUNT }, (_, order) => timing.dwells?.[order] ?? 0) }),
  };
}

// The product's estimate, `shuttleTrip`, over a timing file. Every car of the set was reported at the set's time, as
// the server's latest set gives them. A car's id stands in for its stop's name, which shuttleTrip only hands back as
// `passed`, so that the scorer knows which car gave the estimate. With `firstSeen`, each car also carries when it was
// first seen at its stop, as the server keeps it in Redis (P04 ticket 101); without, none is known, as right after a
// deploy.
export function productEstimator(timing: ShuttleTiming, { firstSeen = false } = {}): Estimator {
  return ({ at, cars }, stop, since) => {
    const band = bandOfTime(at);
    if (band === null) {
      throw new Error(`No service band at ${clockTime(at)}`);
    }
    const reported: ReportedShuttle[] = [...cars].map(([car, order]) => {
      const arrived = firstSeen ? since.get(car) : undefined;
      return { stop: car, order, at: new Date(at), arrivedAt: arrived === undefined ? null : new Date(arrived) };
    });
    const trip = shuttleTrip(waysAt(timing, stop, band), reported, new Date(at));
    return { comes: trip.comes.getTime(), car: trip.passed };
  };
}

// The baseline that knows no positions: the average wait the product falls back on.
export const headwayEstimator: Estimator = ({ at }) => {
  const band = bandOfTime(at);
  return { comes: at + fallbackWaitSeconds(band ?? '08-11') * SECOND, car: null };
};

export interface Scored extends Ask {
  band: ShuttleBand;
  comes: number;
  car: string | null;
  // How long the car that gave the estimate had stood at its stop by then, in minutes; null without one.
  stoodMinutes: number | null;
  // Estimate minus actual, in seconds: above zero, the car comes before it was said to.
  error: number;
}

// For each set time and car, since when the car has been at the stop it is at, without a set away from it.
export function standingSince(sets: readonly ShuttleSet[]): Map<number, Map<string, number>> {
  const since = new Map<number, Map<string, number>>();
  let current = new Map<string, { stop: number; from: number }>();
  for (const { at, cars } of sets) {
    const next = new Map<string, { stop: number; from: number }>();
    for (const [car, stop] of cars) {
      const before = current.get(car);
      next.set(car, before?.stop === stop ? before : { stop, from: at });
    }
    current = next;
    since.set(at, new Map([...next].map(([car, { from }]) => [car, from])));
  }
  return since;
}

export function scoreAsks(
  asks: readonly Ask[],
  sets: ReadonlyMap<number, ShuttleSet>,
  since: ReadonlyMap<number, ReadonlyMap<string, number>>,
  estimate: Estimator,
): Scored[] {
  return asks.map((ask) => {
    const set = sets.get(ask.at);
    if (set === undefined) {
      throw new Error(`No set at ${clockTime(ask.at)}`);
    }
    const { comes, car } = estimate(set, ask.stop, since.get(ask.at) ?? new Map());
    const band = bandOfTime(ask.at) ?? '08-11';
    const from = car === null ? undefined : since.get(ask.at)?.get(car);
    const stoodMinutes = from === undefined ? null : (ask.at - from) / MINUTE;
    return { ...ask, band, comes, car, stoodMinutes, error: (comes - ask.actual) / SECOND };
  });
}

export interface Summary {
  n: number;
  maeSeconds: number;
  medianAbsSeconds: number;
  p90AbsSeconds: number;
  biasSeconds: number;
  withinOneMinute: number;
  withinTwoMinutes: number;
  // The car came more than a minute before the estimate: a User who comes at the time said misses it.
  missed: number;
  // The car came more than a minute after the estimate: the User waits longer than told.
  waitedLonger: number;
  // The car was last seen at the stop before the minute said: a User who comes then finds it gone.
  gone: number;
}

function quantile(sorted: readonly number[], share: number): number {
  if (sorted.length === 0) {
    return Number.NaN;
  }
  const index = Math.min(sorted.length - 1, Math.ceil(share * sorted.length) - 1);
  return sorted[Math.max(0, index)] ?? Number.NaN;
}

export function summarise(scored: readonly Scored[]): Summary {
  const errors = scored.map(({ error }) => error);
  const absolute = errors.map((error) => Math.abs(error)).toSorted((a, b) => a - b);
  const n = errors.length;
  const share = (test: (error: number) => boolean): number =>
    n === 0 ? Number.NaN : errors.filter((error) => test(error)).length / n;
  return {
    n,
    maeSeconds: n === 0 ? Number.NaN : absolute.reduce((sum, value) => sum + value, 0) / n,
    medianAbsSeconds: quantile(absolute, 0.5),
    p90AbsSeconds: quantile(absolute, 0.9),
    biasSeconds: n === 0 ? Number.NaN : errors.reduce((sum, value) => sum + value, 0) / n,
    withinOneMinute: share((error) => Math.abs(error) <= 60),
    withinTwoMinutes: share((error) => Math.abs(error) <= 120),
    missed: share((error) => error > 60),
    waitedLonger: share((error) => error < -60),
    gone: n === 0 ? Number.NaN : scored.filter(({ comes, departs }) => departs < comes).length / n,
  };
}
