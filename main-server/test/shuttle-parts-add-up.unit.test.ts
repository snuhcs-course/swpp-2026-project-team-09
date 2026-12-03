/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { type Lookup } from '../src/assistant/dto/answer.dto.js';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { questWay } from '../src/assistant/lookup/quest-way.js';
import { shuttleTrip } from '../src/assistant/lookup/shuttle-trip.js';
import { type WayArgs } from '../src/assistant/lookup/way.js';
import { shuttleTimingSchema } from '../src/shuttle/shuttle-timing.js';
import { type ShuttleWay, type TravelProvider } from '../src/travel/travel.js';
import { CARD, positionOf } from './tutorial-example.js';
import { classAt, id, ME, numbered, position, readCampus, reporting, TUESDAY, wayArgs, wayFor } from './way-example.js';

// P04 ticket 102: the car is said to come by the 25th-percentile ride and expected by the median, so the minutes
// between are shown as a wait at the stop, and the times a User sees add up to the arrival.

beforeAll(() => readCampus());

const timing = shuttleTimingSchema.parse(
  JSON.parse(readFileSync(new URL('../seed/shuttle-timing.json', import.meta.url), 'utf8')),
);
const MINUTE = 60_000;

describe('The seed example: a car at stop 0 at 10:00, boarding at stop 6 in 08-11', () => {
  const median = timing.rides['0']?.['6']?.['08-11'] ?? Number.NaN;
  const hopeful = timing.arrivalRides?.['0']?.['6']?.['08-11'] ?? Number.NaN;
  const legs: ShuttleWay = {
    stops: [
      { order: 6, name: 'board', rideSeconds: 0 },
      { order: 7, name: 'alight', rideSeconds: 120 },
    ],
    walkToStopSeconds: 0,
    waitSeconds: 210,
    walkFromStopSeconds: 60,
    ridesToBoarding: Array.from({ length: 14 }, (_, order) => (order === 0 ? median : 3000)),
    lapSeconds: 3000,
    arrivalRidesToBoarding: Array.from({ length: 14 }, (_, order) => (order === 0 ? hopeful : 3000)),
    arrivalLapSeconds: 3000,
  };
  const now = onDay(TUESDAY, '10:00');
  const trip = shuttleTrip(legs, [{ stop: 'x', order: 0, at: now }], now);

  it('says 10:08 and expects the car at 10:09', () => {
    expect(trip.comes).toEqual(onDay(TUESDAY, '10:08'));
    expect(trip.extraWaitMinutes).toBe(1);
  });

  it('adds up: the time said, the wait, the ride and the walk make the arrival', () => {
    const parts = (trip.extraWaitMinutes ?? 0) + trip.rideMinutes + trip.fromStopMinutes;
    expect(trip.arrival).toEqual(new Date(trip.comes.getTime() + parts * MINUTE));
  });
});

// The travel the examples use, with every car said to reach the boarding stop a minute sooner than expected.
function sooner(travel: TravelProvider): TravelProvider {
  return {
    travel: (from, to, at) => travel.travel(from, to, at),
    walkingSeconds: (from, to) => travel.walkingSeconds(from, to),
    shuttleWay: (from, to, at) => {
      const way = travel.shuttleWay?.(from, to, at) ?? null;
      return way === null
        ? null
        : {
            ...way,
            arrivalRidesToBoarding: way.ridesToBoarding.map((seconds) => Math.max(0, seconds - 60)),
            arrivalLapSeconds: way.lapSeconds - 60,
          };
    },
  };
}

function found(answer: { result: string; lookup?: Lookup }): Lookup {
  if (answer.result !== 'found' || answer.lookup === undefined) {
    throw new Error(`No way: ${answer.result}`);
  }
  return answer.lookup;
}

describe('The basis of a way, a car said a minute before it is expected', () => {
  it('shows the minute as a wait, and the parts add up to the minutes in all', () => {
    const now = onDay(TUESDAY, '11:50');
    const base = wayArgs(now, {});
    const lookup = found(
      wayFor(now, {
        travel: sooner(base.travel),
        location: { at: position('제1공학관'), placeId: id('제1공학관'), onCampus: true },
        toPlaceId: numbered('67').id,
        shuttle: reporting([{ stop: '신소재공동연구소', at: now }]),
      }),
    );
    expect(lookup.basis.slice(0, 2)).toEqual([
      '11:52에 나서 정류장까지 2분 · 11:54 셔틀, 약 4분 뒤',
      '기다림 약 1분 · 타는 시간 9분 · 내려서 걷기 4분 · 모두 16분',
    ]);
  });
});

describe('The quest card, a car said a minute before it is expected', () => {
  it('shows the minute as a wait, so the parts add up to the arrival', () => {
    const now = onDay(TUESDAY, '11:50');
    const args: WayArgs = wayArgs(now, {
      me: {
        userId: ME,
        name: '유상',
        items: [classAt(TUESDAY, '11:00', '11:50', '제1공학관'), classAt(TUESDAY, '13:00', '13:50', '자연과학관6')],
      },
      location: { at: position('제1공학관'), placeId: id('제1공학관'), onCampus: true },
      shuttle: reporting([{ stop: '신소재공동연구소', at: now }]),
    });
    const lookup = found(
      questWay(
        { ...args, travel: sooner(args.travel) },
        {
          title: CARD,
          placeId: numbered('67').id,
          words: 'NH농협두레문예관 2층',
          at: positionOf('67'),
          stayMinutes: 10,
          open: null,
          note: null,
        },
      ),
    );
    expect(lookup.basis[0]).toBe('셔틀: 정류장까지 2분 · 11:54 셔틀 · 기다림 1분 · 타기 9분 · 내려서 4분');
  });
});
