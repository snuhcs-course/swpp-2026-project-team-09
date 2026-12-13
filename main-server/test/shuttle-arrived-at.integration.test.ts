/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Test } from '@nestjs/testing';
import { Redis } from 'ioredis';
import { type Observable, of } from 'rxjs';
import { inject } from 'vitest';
import { CollectionService } from '../src/collection/collection.service.js';
import { MESSAGING_CLIENT } from '../src/common/messaging.module.js';
import { PrismaService } from '../src/common/prisma.service.js';
import { REDIS } from '../src/common/redis.module.js';
import { type ShuttleStop, Source } from '../src/generated/prisma/client.js';
import { ShuttleService } from '../src/shuttle/shuttle.service.js';
import { ROUTE_PAGE_STOPS } from './shuttle.js';

// P04 ticket 101: when each vehicle was first reported at its stop is kept in Redis beside the latest set, so two
// main-server pods over one Redis read the same. Only Redis is real here; the stops, the Collection status and the
// socket server are stand-ins. A Redis database of its own keeps the key apart from shuttle.integration.test.ts.
const DATABASE = 9;

const stops: ShuttleStop[] = ROUTE_PAGE_STOPS.map(({ name, left, top }, loopOrder) => ({
  id: `stop ${loopOrder}`,
  seedKey: loopOrder,
  name,
  latitude: 37.46,
  longitude: 126.95,
  loopOrder,
  drawingLeft: left,
  drawingTop: top,
}));

const clients: Redis[] = [];

async function pod(): Promise<ShuttleService> {
  const { REDIS_HOST, REDIS_PORT } = inject('settings');
  const redis = new Redis({ host: REDIS_HOST, port: Number(REDIS_PORT), db: DATABASE });
  clients.push(redis);
  const moduleRef = await Test.createTestingModule({
    providers: [
      ShuttleService,
      {
        provide: PrismaService,
        useValue: { shuttleStop: { findMany: (): Promise<ShuttleStop[]> => Promise.resolve(stops) } },
      },
      { provide: CollectionService, useValue: { recordSuccess: (): Promise<void> => Promise.resolve() } },
      { provide: REDIS, useValue: redis },
      { provide: MESSAGING_CLIENT, useValue: { emit: (): Observable<null> => of(null) } },
    ],
  }).compile();
  return moduleRef.get(ShuttleService);
}

afterAll(async () => {
  await Promise.all(clients.map((client) => client.quit()));
});

const at = (stop: number): { x: number; y: number } => ({
  x: ROUTE_PAGE_STOPS[stop]?.left ?? 0,
  y: (ROUTE_PAGE_STOPS[stop]?.top ?? 0) + 5,
});

const start = Date.now();
const time = (seconds: number): string => new Date(start + seconds * 1000).toISOString();

function store(on: ShuttleService, seconds: number, cars: [string, number][]): Promise<void> {
  return on.storeVehicles({
    source: Source.shuttle_vehicles,
    collectedAt: time(seconds),
    vehicles: cars.map(([carId, stop]) => ({ carId, ...at(stop) })),
  });
}

describe('When each vehicle was first reported at its stop', () => {
  it('is carried from set to set in Redis, unknown until a car moves, and two pods read the same', async () => {
    const one = await pod();
    const other = await pod();
    await clients[0]?.del('shuttle:vehicles');
    await store(one, 0, [
      ['4522', 0],
      ['4521', 5],
    ]);
    // The next set reaches the other pod, as the worker's messages reach one pod each.
    await store(other, 15, [
      ['4522', 0],
      ['4521', 4],
    ]);
    await store(one, 30, [
      ['4522', 0],
      ['4531', 1],
      ['4521', 4],
    ]);

    const read = await one.reportedVehicles();
    expect(read?.map(({ carId, arrivedAt }) => [carId, arrivedAt])).toEqual([
      ['4522', null],
      ['4531', time(30)],
      ['4521', time(15)],
    ]);
    expect(await other.reportedVehicles()).toEqual(read);
    expect((await one.vehicles()).every((vehicle) => !('arrivedAt' in vehicle))).toBe(true);
  });
});
