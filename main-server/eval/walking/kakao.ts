/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { readCampusBoundary } from '../../src/common/campus-boundary.js';
import { METRES_PER_DEGREE, metresPerDegreeEast } from '../../src/common/geometry.js';
import { SEED_DIRECTORY } from '../../src/common/seed-directory.js';
import { type Settings } from '../../src/common/settings.js';
import { readSeedPlaces } from '../../src/places/places.seed.js';
import { walkingTableSchema } from '../../src/travel/walking-table.js';
import { WalkingRouteService } from '../../src/walking-route/walking-route.service.js';
import { random } from './compare.ts';

// The pairs the walking comparison asks Kakao about (the 30 stopwatch walks and a seeded sample with no walk), and
// the calls. A route mode other than Kakao's default, BROAD_FIRST, is added to the product's own request on its way
// out, so the product's request is otherwise the one asked; the answers of each mode are saved to their own file.

const HERE = new URL('./', import.meta.url);
export const SAMPLE_SEED = 'kakao-sample-2026-12-03';
export const PER_CELL = 11;
const CALL_GAP_MS = 1000;
export const ROUTE_MODES = ['BROAD_FIRST', 'SHORTEST'] as const;
export type RouteMode = (typeof ROUTE_MODES)[number];
const pairSchema = z.object({
  pair: z.string(),
  from: z.string(),
  to: z.string(),
  straightLineMetres: z.number(),
  baselineSeconds: z.number(),
  fromPlaceId: z.string(),
  toPlaceId: z.string(),
});

export const kakaoSchema = z.object({
  pair: z.string(),
  status: z.string(),
  seconds: z.number().nullable(),
  metres: z.number().nullable(),
});
export const savedSchema = z.object({
  day: z.string(),
  routeMode: z.enum(ROUTE_MODES).default('BROAD_FIRST'),
  calls: z.number(),
  answers: z.array(kakaoSchema),
});

export type Kakao = z.output<typeof kakaoSchema>;

export interface Place {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  row: number;
}

export interface Ask {
  pair: string;
  kind: string;
  from: Place;
  to: Place;
}

export function readJson<T>(url: URL, schema: z.ZodType<T>): T {
  return schema.parse(JSON.parse(readFileSync(url, 'utf8')));
}

export const table = readJson(new URL('../../seed/walking-table.json', import.meta.url), walkingTableSchema);
export const first = readJson(
  new URL('pairs.json', HERE),
  z.object({ test: z.array(pairSchema.extend({ chain: z.string() })) }),
);

export async function places(): Promise<Map<string, Place>> {
  const rowOf = new Map(table.places.map(({ id }, row) => [id, row]));
  const seeded = await readSeedPlaces(SEED_DIRECTORY, await readCampusBoundary(SEED_DIRECTORY));
  return new Map(
    seeded.flatMap(({ id, number, name, latitude, longitude }) => {
      const row = rowOf.get(id);
      const elevation = row === undefined ? undefined : table.places[row]?.elevation;
      return row === undefined || elevation === undefined
        ? []
        : [[id, { id, name: number === null ? name : `${number}동 ${name}`, latitude, longitude, elevation, row }]];
    }),
  );
}

export function metresBetween(one: Place, other: Place): number {
  const north = (other.latitude - one.latitude) * METRES_PER_DEGREE;
  const east = (other.longitude - one.longitude) * metresPerDegreeEast(one.latitude);
  return Math.hypot(north, east);
}

export const tableSeconds = (from: Place, to: Place): number => table.placeToPlace[from.row]?.[to.row] ?? Number.NaN;

// A test pair's kind: long first, then by the rise between the ends.
function kindOf(metres: number, rise: number): string {
  if (metres >= 700) {
    return 'long';
  }
  if (rise >= 15) {
    return 'uphill';
  }
  return rise <= -15 ? 'downhill' : 'flat';
}

export function testAsks(byId: Map<string, Place>): Ask[] {
  return first.test.map(({ pair, fromPlaceId, toPlaceId, straightLineMetres }) => {
    const from = byId.get(fromPlaceId);
    const to = byId.get(toPlaceId);
    if (from === undefined || to === undefined) {
      throw new Error(`Pair ${pair} has a Place the seed lacks`);
    }
    return { pair, kind: kindOf(straightLineMetres, to.elevation - from.elevation), from, to };
  });
}

function lengthOf(metres: number): string | null {
  if (metres >= 80 && metres < 300) {
    return 'short';
  }
  if (metres >= 300 && metres < 700) {
    return 'medium';
  }
  return metres >= 700 && metres <= 1500 ? 'long' : null;
}
function climbOf(rise: number): string {
  if (rise >= 10) {
    return 'up';
  }
  return rise <= -10 ? 'down' : 'level';
}

// A seeded sample stratified by straight line (80–300, 300–700, 700–1,500 m) and rise (up ≥ 10 m, down ≤ −10 m,
// between), PER_CELL in each, none a test pair.
export function sampleAsks(byId: Map<string, Place>): Ask[] {
  const all = [...byId.values()];
  const tested = new Set(first.test.map(({ fromPlaceId, toPlaceId }) => `${fromPlaceId} ${toPlaceId}`));
  const cells = new Map<string, Ask[]>();
  for (const from of all) {
    for (const to of all) {
      const length = lengthOf(metresBetween(from, to));
      if (from.id !== to.id && length !== null && !tested.has(`${from.id} ${to.id}`)) {
        const kind = `${length} ${climbOf(to.elevation - from.elevation)}`;
        cells.set(kind, [...(cells.get(kind) ?? []), { pair: '', kind, from, to }]);
      }
    }
  }
  const next = random(SAMPLE_SEED);
  return [...cells.keys()]
    .toSorted()
    .flatMap((kind) => {
      const pool = [...(cells.get(kind) ?? [])];
      const chosen: Ask[] = [];
      while (chosen.length < PER_CELL && pool.length > 0) {
        const [picked] = pool.splice(Math.floor(next() * pool.length), 1);
        if (picked !== undefined) {
          chosen.push(picked);
        }
      }
      return chosen;
    })
    .map(({ kind, from, to }, index) => ({ pair: `S${index + 1}`, kind, from, to }));
}

// The file of one day's answers in one route mode; BROAD_FIRST's keeps the first run's name.
export function savedFile(day: string, mode: RouteMode): URL {
  return new URL(`kakao/${day}${mode === 'BROAD_FIRST' ? '' : `-${mode.toLowerCase().replace('_', '-')}`}.json`, HERE);
}

export function readSaved(day: string, mode: RouteMode): z.output<typeof savedSchema> | null {
  const file = savedFile(day, mode);
  return existsSync(file) ? readJson(file, savedSchema) : null;
}

// BROAD_FIRST is what the product asks: it sends no route_mode, and Kakao's default is BROAD_FIRST.
function withRouteMode(mode: RouteMode): typeof fetch {
  if (mode === 'BROAD_FIRST') {
    return fetch;
  }
  return (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input);
    url.searchParams.set('route_mode', mode);
    return fetch(url, init);
  };
}

export function service(mode: RouteMode): WalkingRouteService {
  const key = process.env.KAKAO_REST_API_KEY ?? '';
  if (key === '') {
    throw new Error('KAKAO_REST_API_KEY is not set');
  }
  return new WalkingRouteService(withRouteMode(mode), new ConfigService<Settings, true>({ KAKAO_REST_API_KEY: key }));
}

export async function askKakao(routes: WalkingRouteService, { pair, from, to }: Ask): Promise<Kakao> {
  try {
    const answer = await routes.find({
      startLatitude: from.latitude,
      startLongitude: from.longitude,
      endLatitude: to.latitude,
      endLongitude: to.longitude,
    });
    return answer.status === 'OK'
      ? { pair, status: 'OK', seconds: answer.route.duration, metres: answer.route.distance }
      : { pair, status: answer.status, seconds: null, metres: null };
  } catch (error) {
    return { pair, status: `FAILED ${String(error)}`, seconds: null, metres: null };
  }
}

export async function callKakao(asks: readonly Ask[], day: string, mode: RouteMode): Promise<void> {
  const routes = service(mode);
  const answers: Kakao[] = [];
  for (const ask of asks) {
    // oxlint-disable-next-line no-await-in-loop -- one call a second, as the quota asks
    answers.push(await askKakao(routes, ask));
    // oxlint-disable-next-line no-await-in-loop -- one call a second, as the quota asks
    await sleep(CALL_GAP_MS);
  }
  mkdirSync(new URL('kakao/', HERE), { recursive: true });
  const saved = { day, routeMode: mode, calls: answers.length, answers };
  writeFileSync(savedFile(day, mode), `${JSON.stringify(saved, null, 2)}\n`);
  console.log(`${answers.length} calls, ${answers.filter(({ status }) => status === 'OK').length} OK`);
}
