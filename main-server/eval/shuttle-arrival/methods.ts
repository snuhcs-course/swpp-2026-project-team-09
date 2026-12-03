/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { bandAt, fallbackRideSeconds, type ShuttleBand, SHUTTLE_STOP_COUNT } from '../../src/shuttle/shuttle-timing.js';
import { clockTime } from '../../scripts/shuttle/clock.ts';
import { type CleanedDay } from '../../scripts/shuttle/departures.ts';
import { ridesOf } from '../../scripts/shuttle/timing.ts';
import { arrival, lastSet } from '../../scripts/shuttle/visits.ts';
import { type Estimator } from './arrival.ts';

// Other ways to estimate the next arrival from the same logged positions, for comparison only: none is in the product.
// Each takes the stop each car is at, as the product does, and may also use when the car was first seen there.

const SECOND = 1000;
const MINUTE = 60 * SECOND;

// 정문, 38동 and 신소재공동연구소, where cars stand between rounds.
const PARKING_STOPS = new Set([0, 4, 5]);

export type Rides = (from: number, to: number, band: ShuttleBand) => number;

export interface Method {
  rides: Rides;
  // Count the ride from when the car was first seen at its stop, not from now. The rides are timed arrival to arrival.
  fromArrival: boolean;
  // Per stop, the usual time a car stands there: a car that has stood longer leaves no earlier than now, so it comes
  // no earlier than now + the ride less that dwell.
  dwell: readonly number[] | null;
  // Leave out a car that has stood this long at a parking stop, as not in service; null keeps every car.
  parkedAfterMinutes: number | null;
}

function quantile(values: readonly number[], share: number): number {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(share * sorted.length) - 1))] ?? Number.NaN;
}

// The rides of a day as a quantile per pair and band, with the along-loop fallback where the day has none.
export function quantileRides(day: CleanedDay, share: number): Rides {
  const samples = new Map<string, number[]>();
  for (const { from, to, band, seconds } of ridesOf(day)) {
    const key = `${from} ${to} ${band}`;
    samples.set(key, [...(samples.get(key) ?? []), seconds]);
  }
  const values = new Map([...samples].map(([key, list]) => [key, quantile(list, share)]));
  return (from, to, band) => values.get(`${from} ${to} ${band}`) ?? fallbackRideSeconds(from, to);
}

// Per stop, the median time from a car's first set at the stop to its last, over the day's visits in service.
export function dwellByStop(day: CleanedDay): number[] {
  const byStop: number[][] = Array.from({ length: SHUTTLE_STOP_COUNT }, () => []);
  for (const visits of day.visits.values()) {
    for (const visit of visits) {
      if (bandAt(Number(clockTime(arrival(visit)).slice(0, 2))) !== null && visit.next !== null) {
        byStop[visit.stop]?.push((lastSet(visit) - arrival(visit)) / SECOND);
      }
    }
  }
  return byStop.map((list) => (list.length === 0 ? 0 : quantile(list, 0.5)));
}

const minuteOf = (time: number): number => Math.floor(time / MINUTE) * MINUTE;

function lapsUntil(first: number, from: number, lap: number): number {
  return first >= from || lap <= 0 ? first : first + Math.ceil((from - first) / lap) * lap;
}

export function methodEstimator({ rides, fromArrival, dwell, parkedAfterMinutes }: Method): Estimator {
  return ({ at, cars }, stop, since) => {
    const band = bandAt(Number(clockTime(at).slice(0, 2))) ?? '08-11';
    const before = (stop - 1 + SHUTTLE_STOP_COUNT) % SHUTTLE_STOP_COUNT;
    const lap = (rides(stop, before, band) + rides(before, stop, band)) * SECOND;
    let best: { comes: number; car: string } | null = null;
    for (const [car, order] of cars) {
      const first = since.get(car) ?? at;
      if (parkedAfterMinutes !== null && PARKING_STOPS.has(order) && at - first >= parkedAfterMinutes * MINUTE) {
        continue;
      }
      const ride = order === stop ? lap : rides(order, stop, band) * SECOND;
      let comes = (fromArrival ? first : at) + ride;
      if (dwell !== null) {
        comes = Math.max(comes, at + ride - (dwell[order] ?? 0) * SECOND);
      }
      comes = minuteOf(lapsUntil(comes, at, lap));
      if (comes >= at && (best === null || comes < best.comes)) {
        best = { comes, car };
      }
    }
    // As the product falls back: the average wait, shown in whole minutes.
    return best ?? { comes: at + (band === '19-21' ? 10 : 4) * MINUTE, car: null };
  };
}
