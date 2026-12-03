/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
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
import { pathMetres, random } from './compare.ts';
import { type SampleRow, sampleSection, type TestRow, testSection } from './compare-report.ts';

// `pnpm walking:compare`: the walking table, the straight-line baseline and Kakao's walking route (the one the app
// already asks, `dapi.kakao.com/v2/routing/walk`, through WalkingRouteService) against the 30 stopwatch walks, and the
// table against Kakao on a seeded sample of pairs with no walk. See README.md here.
//
// WALKING_COMPARE_CALL=probe asks Kakao for one pair and prints its status; WALKING_COMPARE_CALL=all asks for the 30
// walks and the sample, one call a second, and saves the times and lengths in kakao/<date>.json. Without it, nothing
// is called and the saved answers are read. KAKAO_REST_API_KEY is read from the environment and never printed.

const HERE = new URL('./', import.meta.url);
const KAKAO_DAY = process.env.WALKING_COMPARE_DAY ?? '2026-12-03';
const SAVED = new URL(`kakao/${KAKAO_DAY}.json`, HERE);
const SAMPLE_SEED = 'kakao-sample-2026-12-03';
const PER_CELL = 11;
const CALL_GAP_MS = 1000;

const pairSchema = z.object({
  pair: z.string(),
  from: z.string(),
  to: z.string(),
  straightLineMetres: z.number(),
  baselineSeconds: z.number(),
  fromPlaceId: z.string(),
  toPlaceId: z.string(),
});
const walkSchema = z.object({ pair: z.string(), walkedSeconds: z.number() });
const kakaoSchema = z.object({
  pair: z.string(),
  status: z.string(),
  seconds: z.number().nullable(),
  metres: z.number().nullable(),
});
const savedSchema = z.object({ day: z.string(), calls: z.number(), answers: z.array(kakaoSchema) });

type Kakao = z.output<typeof kakaoSchema>;

interface Place {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  row: number;
}

interface Ask {
  pair: string;
  kind: string;
  from: Place;
  to: Place;
}

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function readJson<T>(url: URL, schema: z.ZodType<T>): T {
  return schema.parse(JSON.parse(readFileSync(url, 'utf8')));
}

const table = readJson(new URL('../../seed/walking-table.json', import.meta.url), walkingTableSchema);
const first = readJson(
  new URL('pairs.json', HERE),
  z.object({ test: z.array(pairSchema.extend({ chain: z.string() })) }),
);
const walks = readJson(new URL('walks.json', HERE), z.object({ test: z.array(walkSchema) }));

async function places(): Promise<Map<string, Place>> {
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

function metresBetween(one: Place, other: Place): number {
  const north = (other.latitude - one.latitude) * METRES_PER_DEGREE;
  const east = (other.longitude - one.longitude) * metresPerDegreeEast(one.latitude);
  return Math.hypot(north, east);
}

const tableSeconds = (from: Place, to: Place): number => table.placeToPlace[from.row]?.[to.row] ?? Number.NaN;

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

function testAsks(byId: Map<string, Place>): Ask[] {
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
function sampleAsks(byId: Map<string, Place>): Ask[] {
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

function service(): WalkingRouteService {
  const key = process.env.KAKAO_REST_API_KEY ?? '';
  if (key === '') {
    throw new Error('KAKAO_REST_API_KEY is not set');
  }
  return new WalkingRouteService(fetch, new ConfigService<Settings, true>({ KAKAO_REST_API_KEY: key }));
}

async function askKakao(routes: WalkingRouteService, { pair, from, to }: Ask): Promise<Kakao> {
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

async function callKakao(asks: readonly Ask[]): Promise<void> {
  const routes = service();
  const answers: Kakao[] = [];
  for (const ask of asks) {
    // oxlint-disable-next-line no-await-in-loop -- one call a second, as the quota asks
    answers.push(await askKakao(routes, ask));
    // oxlint-disable-next-line no-await-in-loop -- one call a second, as the quota asks
    await sleep(CALL_GAP_MS);
  }
  mkdirSync(new URL('kakao/', HERE), { recursive: true });
  writeFileSync(SAVED, `${JSON.stringify({ day: KAKAO_DAY, calls: answers.length, answers }, null, 2)}\n`);
  console.log(`${answers.length} calls, ${answers.filter(({ status }) => status === 'OK').length} OK`);
}

function testRows(asks: readonly Ask[], kakao: Map<string, Kakao>): TestRow[] {
  return asks.map(({ pair, kind, from, to }) => ({
    pair,
    kind,
    walked: walks.test.find((walk) => walk.pair === pair)?.walkedSeconds ?? Number.NaN,
    table: tableSeconds(from, to),
    baseline: first.test.find((one) => one.pair === pair)?.baselineSeconds ?? Number.NaN,
    kakao: kakao.get(pair)?.seconds ?? Number.NaN,
    kakaoMetres: kakao.get(pair)?.metres ?? Number.NaN,
  }));
}

function sampleRows(asks: readonly Ask[], kakao: Map<string, Kakao>): SampleRow[] {
  return asks.flatMap(({ pair, kind, from, to }) => {
    const answer = kakao.get(pair);
    if (answer === undefined || answer.seconds === null || answer.metres === null || answer.metres === 0) {
      return [];
    }
    const ours = tableSeconds(from, to);
    const rise = to.elevation - from.elevation;
    return [
      {
        pair,
        kind,
        from: from.name,
        to: to.name,
        straight: metresBetween(from, to),
        rise,
        ours,
        ourMetres: pathMetres(ours, rise),
        kakao: answer.seconds,
        kakaoMetres: answer.metres,
      },
    ];
  });
}

test('the walking comparison', async () => {
  const byId = await places();
  const tests = testAsks(byId);
  const sample = sampleAsks(byId);
  const mode = process.env.WALKING_COMPARE_CALL;
  if (mode === 'probe') {
    const probe = tests.at(-1);
    if (probe === undefined) {
      throw new Error('No test pair');
    }
    const answer = await askKakao(service(), probe);
    console.log(`probe: ${answer.status} ${answer.seconds ?? ''} s ${answer.metres ?? ''} m`);
    return;
  }
  if (mode === 'all') {
    await callKakao([...tests, ...sample]);
  }
  const saved = existsSync(SAVED) ? readJson(SAVED, savedSchema) : null;
  const kakao = new Map((saved?.answers ?? []).map((answer) => [answer.pair, answer]));
  const commit = git('rev-parse', '--short', 'HEAD');
  const { lines, svg } = testSection(testRows(tests, kakao));
  const name = `walking-compare-${KAKAO_DAY}-${commit}`;
  const report = [
    `# Walking: our table, the straight line and Kakao against the stopwatch`,
    '',
    `Run ${new Date().toISOString()} at commit ${commit}, on seed/walking-table.json. Kakao's answers: ${saved === null ? 'none saved' : `kakao/${KAKAO_DAY}.json, ${saved.calls} calls on ${saved.day}`}.`,
    '',
    "Error = estimate − walked. The threshold, declared on 2026-11-01, is the bold ±2-minute column (at least 70%) with the MAE below the straight-line baseline's. The other columns are diagnostics; the tolerance revised on 2026-11-05, min(25%, 2 minutes), is not a pass/fail line. Intervals: 95% percentile bootstrap, 10,000 resamples of the walks.",
    '',
    `![Cumulative share of walks within x minutes](${name}.svg)`,
    '',
    ...lines,
    ...(saved === null ? [] : sampleSection(sampleRows(sample, kakao), sample.length, SAMPLE_SEED, PER_CELL)),
  ];
  mkdirSync(new URL('results/', HERE), { recursive: true });
  writeFileSync(new URL(`results/${name}.md`, HERE), `${report.join('\n')}\n`);
  writeFileSync(new URL(`results/${name}.svg`, HERE), `${svg}\n`);
  console.log(report.join('\n'));
  expect(tests).toHaveLength(30);
});
