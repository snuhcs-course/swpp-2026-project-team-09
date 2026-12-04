/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { onDay } from '../src/assistant/free-time/free-time.js';
import { type ReportedShuttle, shuttleTrip } from '../src/assistant/lookup/shuttle-trip.js';
import { type Lookup } from '../src/assistant/dto/answer.dto.js';
import { type WayArgs } from '../src/assistant/lookup/way.js';
import { arrivalsOf, type StoredVehicle } from '../src/shuttle/arrivals.js';
import { type ShuttleVehicleDto } from '../src/shuttle/dto/shuttle-vehicle.dto.js';
import { type ShuttleWay } from '../src/travel/travel.js';
import { id, numbered, position, readCampus, reporting, TUESDAY, wayArgs, wayFor } from './way-example.js';

// P04 ticket 101: the estimate counts a car's ride from when it was first reported at its stop, a car that has stood
// longer than the stop's usual dwell comes no earlier than now + the ride − that dwell, and a car standing 10 minutes
// or more at 정문, 38동 or 신소재공동연구소 is left out. A car whose first report is not known is estimated as before.

const DAY = '2026-11-17';
const at = (clock: string): Date => onDay(DAY, clock);

// Boarding at stop 6. From stop 2 the median ride is 600 s and the 25th-percentile one 480 s; from stop 5, 300 and 240.
const legs: ShuttleWay = {
  stops: [
    { order: 6, name: 'board', rideSeconds: 0 },
    { order: 7, name: 'alight', rideSeconds: 120 },
  ],
  walkToStopSeconds: 0,
  waitSeconds: 210,
  walkFromStopSeconds: 60,
  ridesToBoarding: Array.from({ length: 14 }, (_, order) => ({ 2: 600, 5: 300 })[order] ?? 3000),
  lapSeconds: 3000,
  arrivalRidesToBoarding: Array.from({ length: 14 }, (_, order) => ({ 2: 480, 5: 240 })[order] ?? 3000),
  arrivalLapSeconds: 3000,
  dwellSeconds: Array.from({ length: 14 }, (_, order) => ({ 2: 300, 5: 165 })[order] ?? 60),
};

const car = (order: number, now: string, arrivedAt: string | null): ReportedShuttle => ({
  stop: `stop ${order}`,
  order,
  at: at(now),
  arrivedAt: arrivedAt === null ? null : at(arrivedAt),
});

describe('A car whose first report at its stop is known', () => {
  it('is said to come the median ride after it reached the stop, not the hopeful ride after now', () => {
    const trip = shuttleTrip(legs, [car(2, '10:03', '10:00')], at('10:03'));
    expect(trip.comes).toEqual(at('10:10'));
    expect(trip.extraWaitMinutes).toBe(0);
    expect(trip.arrival).toEqual(at('10:13'));
  });

  it('that has stood longer than the usual dwell comes no earlier than now + the ride − the dwell', () => {
    const trip = shuttleTrip(
      { ...legs, dwellSeconds: legs.dwellSeconds?.with(2, 60) },
      [car(2, '10:03', '09:50')],
      at('10:03'),
    );
    expect(trip.comes).toEqual(at('10:12'));
  });

  it('standing at a stop that is not a parking stop is kept however long it stood', () => {
    const trip = shuttleTrip(legs, [car(2, '10:30', '10:00')], at('10:30'));
    expect(trip.passed).toBe('stop 2');
    expect(trip.comes).toEqual(at('10:35'));
  });
});

describe('Cars standing at a parking stop', () => {
  it('are left out after 10 minutes, so that every car standing 20 minutes at stop 5 gives the average wait', () => {
    const trip = shuttleTrip(legs, [car(5, '19:20', '19:00'), car(5, '19:20', '19:00')], at('19:20'));
    expect(trip.passed).toBeNull();
    expect(trip.comes).toEqual(at('19:24'));
  });

  it('are kept under 10 minutes', () => {
    const trip = shuttleTrip(legs, [car(5, '10:09', '10:00')], at('10:09'));
    expect(trip.passed).toBe('stop 5');
    expect(trip.comes).toEqual(at('10:11'));
  });
});

describe('A car whose first report is not known, as right after a deploy', () => {
  const unknown = shuttleTrip(legs, [car(2, '10:03', null)], at('10:03'));

  it('is estimated as before: the hopeful ride from now', () => {
    const before = shuttleTrip(legs, [{ stop: 'stop 2', order: 2, at: at('10:03') }], at('10:03'));
    expect(unknown).toEqual(before);
    expect(unknown.comes).toEqual(at('10:11'));
  });

  it('at a parking stop is kept, however long it may have stood', () => {
    expect(shuttleTrip(legs, [car(5, '19:20', null)], at('19:20')).passed).toBe('stop 5');
  });

  it('or with a known first report but no dwells in the timing, is estimated as before', () => {
    const { dwellSeconds: _, ...plain } = legs;
    expect(shuttleTrip(plain, [car(2, '10:03', '10:00')], at('10:03'))).toEqual(unknown);
  });
});

const stopOf = (name: string): ShuttleVehicleDto['stop'] => ({ id: name, name, latitude: 37.46, longitude: 126.95 });
const vehicle = (carId: string, stop: string, receivedAt: string): ShuttleVehicleDto => ({
  carId,
  stop: stopOf(stop),
  receivedAt,
});
const stored = (carId: string, stop: string, receivedAt: string, arrivedAt?: string | null): StoredVehicle => ({
  ...vehicle(carId, stop, receivedAt),
  ...(arrivedAt === undefined ? {} : { arrivedAt }),
});

describe('When each car was first reported at its stop, carried from the set stored before', () => {
  const earlier = '2026-11-17T01:00:00.000Z';
  const now = '2026-11-17T01:00:15.000Z';

  it('keeps the time of a car still at the same stop, and takes the set time for a car that moved or is new', () => {
    const previous = [stored('a', '정문', earlier, '2026-11-17T00:58:00.000Z'), stored('b', '정문', earlier, earlier)];
    const sent = [vehicle('a', '정문', now), vehicle('b', '경영대', now), vehicle('c', '38동', now)];
    expect(arrivalsOf(previous, sent).map(({ carId, arrivedAt }) => [carId, arrivedAt])).toEqual([
      ['a', '2026-11-17T00:58:00.000Z'],
      ['b', now],
      ['c', now],
    ]);
  });

  it('knows no time when no set is stored, as after a gap in the reports or a Redis restart', () => {
    expect(arrivalsOf(null, [vehicle('a', '정문', now)])[0]?.arrivedAt).toBeNull();
  });

  it('knows no time for a car still at the stop of a set stored without times, as right after a deploy', () => {
    const previous = [stored('a', '정문', earlier), stored('b', '정문', earlier)];
    const sent = [vehicle('a', '정문', now), vehicle('b', '경영대', now)];
    expect(arrivalsOf(previous, sent).map(({ arrivedAt }) => arrivedAt)).toEqual([null, now]);
  });

  it('keeps a car unknown while it stays at its stop, and learns its time once it moves', () => {
    const first = arrivalsOf(null, [vehicle('a', '정문', earlier)]);
    const second = arrivalsOf(first, [vehicle('a', '정문', now)]);
    const third = arrivalsOf(second, [vehicle('a', '경영대', '2026-11-17T01:00:30.000Z')]);
    expect([second[0]?.arrivedAt, third[0]?.arrivedAt]).toEqual([null, '2026-11-17T01:00:30.000Z']);
  });
});

// The example's travel with a usual dwell of a minute at every stop, which the frozen timing lacks.
function dwelling(travel: WayArgs['travel']): WayArgs['travel'] {
  return {
    walkingSeconds: (from, to) => travel.walkingSeconds(from, to),
    shuttleWay: (from, to, departure) => {
      const way = travel.shuttleWay?.(from, to, departure) ?? null;
      return way === null ? null : { ...way, dwellSeconds: way.ridesToBoarding.map(() => 60) };
    },
  };
}

function basis(arrivedAt: Date | null): Lookup['basis'] {
  const now = onDay(TUESDAY, '11:50');
  const answer = wayFor(now, {
    travel: dwelling(wayArgs(now, {}).travel),
    location: { at: position('제1공학관'), placeId: id('제1공학관'), onCampus: true },
    toPlaceId: numbered('67').id,
    shuttle: reporting([{ stop: '신소재공동연구소', at: now, arrivedAt }]),
  });
  if (answer.result !== 'found' || answer.lookup === undefined) {
    throw new Error(`No way: ${answer.result}`);
  }
  return answer.lookup.basis;
}

describe('The way', () => {
  beforeAll(() => readCampus());

  it('gives the estimate the first report of each car, so a car parked 20 minutes at 신소재공동연구소 is left out', () => {
    expect(basis(null)[0]).toBe('11:53에 나서 정류장까지 2분 · 11:55 셔틀, 약 5분 뒤');
    expect(basis(onDay(TUESDAY, '11:30'))[0]).toBe(
      '지금 나서 정류장까지 2분 · 오는 셔틀이 안 잡혀 기다림은 이 시간대 평균 4분',
    );
  });
});
