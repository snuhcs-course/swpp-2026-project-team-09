/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { shippedTiming, deriveTiming, ridesAt, type Ride } from '../scripts/shuttle/timing.ts';
import { shuttleTrip } from '../src/assistant/lookup/shuttle-trip.js';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { type ShuttleTiming, shuttleTimingSchema } from '../src/shuttle/shuttle-timing.js';
import { SeedTravel } from '../src/travel/travel.js';
import { walkingTableSchema } from '../src/travel/walking-table.js';
import { cleaned } from './shuttle-fixtures.ts';

// P04 ticket 100: the arrival estimate counts the 25th-percentile ride from the stop a car is at, so that a car
// seldom comes more than a minute before the time said. The ride, the arrival at the destination and so the choice
// between the shuttle and walking stay on the median (ticket 102).

const table = walkingTableSchema.parse(
  JSON.parse(readFileSync(new URL('../seed/walking-table.json', import.meta.url), 'utf8')),
);
const placeId = (name: string): string => table.places.find((place) => place.name === name)?.id ?? '';

const ride = (seconds: number): Ride => ({ from: 1, to: 2, band: '08-11', seconds });

describe('The rides at a percentile', () => {
  it('take the 25th percentile of each pair and band, rounded', () => {
    expect(ridesAt([ride(150), ride(60), ride(120), ride(90)], 0.25)).toEqual({ '1': { '2': { '08-11': 60 } } });
    expect(ridesAt([ride(61.4), ride(200), ride(200), ride(200), ride(200)], 0.25)).toEqual({
      '1': { '2': { '08-11': 200 } },
    });
  });

  it('are written beside the median rides, in the shape travel reads', () => {
    const { day } = cleaned('fault-free');
    const timing = deriveTiming([day]);
    expect(timing.arrivalRides?.['1']?.['2']).toEqual({ '08-11': 90 });
    expect(shuttleTimingSchema.parse(timing)).toEqual(timing);
  });

  it('are shipped only for a pair and band logged on at least two days, as the median rides are', () => {
    const { day } = cleaned('r12-rides');
    const days = [day, { ...day, date: '2026-11-03' }, { ...cleaned('r07-long-visit').day, date: '2026-11-04' }];
    expect(shippedTiming(days).arrivalRides).toEqual({
      '1': { '2': { '08-11': 60 } },
      '4': { '5': { '11-14': 60 } },
      '6': { '7': { '11-14': 60 } },
    });
  });
});

const from = placeId('제1공학관');
const to = placeId('SK경영관');
const at = onDay('2026-11-17', '10:00');
const empty: ShuttleTiming = { days: [], waits: {}, rides: {} };
const boarding = new SeedTravel(table, empty).shuttleWay(from, to, at)?.stops[0]?.order ?? -1;
const before = (boarding + 13) % 14;
const timing: ShuttleTiming = {
  days: [],
  waits: {},
  rides: { [before]: { [boarding]: { '08-11': 45 } }, [boarding]: { [before]: { '08-11': 700 } } },
  arrivalRides: { [before]: { [boarding]: { '08-11': 30 } }, [boarding]: { [before]: { '08-11': 500 } } },
};

describe('The shuttle way', () => {
  it('counts the arrival rides to the boarding stop and round the lap beside the median ones', () => {
    const way = new SeedTravel(table, timing).shuttleWay(from, to, at);
    expect(way?.arrivalRidesToBoarding?.[before]).toBe(30);
    expect(way?.arrivalLapSeconds).toBe(530);
    expect(way?.ridesToBoarding[before]).toBe(45);
    expect(way?.lapSeconds).toBe(745);
  });

  it('keeps the median ride where no arrival ride is known, and for the ride itself', () => {
    const plain = new SeedTravel(table, empty).shuttleWay(from, to, at);
    const way = new SeedTravel(table, timing).shuttleWay(from, to, at);
    const other = (boarding + 5) % 14;
    expect(way?.arrivalRidesToBoarding?.[other]).toBe(plain?.ridesToBoarding[other]);
    expect(way?.stops).toEqual(plain?.stops);
  });

  it('still says the car’s arrival in whole minutes, floored', () => {
    const way = new SeedTravel(table, timing).shuttleWay(from, to, at);
    if (way === null) {
      throw new Error('No shuttle way');
    }
    const trip = shuttleTrip({ ...way, walkToStopSeconds: 0 }, [{ stop: 'x', order: before, at }], at);
    expect(trip.comes).toEqual(onDay('2026-11-17', '10:00'));
    const later = shuttleTrip(
      { ...way, walkToStopSeconds: 0 },
      [{ stop: 'x', order: before, at: new Date(at.getTime() + 45_000) }],
      at,
    );
    expect(later.comes).toEqual(onDay('2026-11-17', '10:01'));
  });
});

describe('The shuttle trip', () => {
  it('says when the car reaches the stop by the arrival ride, and the arrival at the destination by the median', () => {
    const slow: ShuttleTiming = {
      ...timing,
      rides: { [before]: { [boarding]: { '08-11': 200 } }, [boarding]: { [before]: { '08-11': 700 } } },
    };
    const way = new SeedTravel(table, slow).shuttleWay(from, to, at);
    if (way === null) {
      throw new Error('No shuttle way');
    }
    const trip = shuttleTrip({ ...way, walkToStopSeconds: 0 }, [{ stop: 'x', order: before, at }], at);
    expect(trip.comes).toEqual(onDay('2026-11-17', '10:00'));
    const reaches = onDay('2026-11-17', '10:03').getTime();
    expect(trip.arrival).toEqual(new Date(reaches + (trip.rideMinutes + trip.fromStopMinutes) * 60_000));
  });
});
