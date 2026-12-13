/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import { pathMetres } from './compare.ts';
import { type SampleRow, sampleSection, type TestRow, testSection } from './compare-report.ts';
import {
  type Ask,
  askKakao,
  callKakao,
  first,
  type Kakao,
  metresBetween,
  PER_CELL,
  places,
  readJson,
  readSaved,
  ROUTE_MODES,
  SAMPLE_SEED,
  sampleAsks,
  service,
  tableSeconds,
  testAsks,
} from './kakao.ts';

// `pnpm walking:compare`: the walking table, the straight-line baseline and Kakao's walking route (the one the app
// already asks, `dapi.kakao.com/v2/routing/walk`, through WalkingRouteService) against the 30 stopwatch walks, and the
// table against Kakao on a seeded sample of pairs with no walk. See README.md here.
//
// WALKING_COMPARE_CALL=probe asks Kakao for one pair and prints its status; WALKING_COMPARE_CALL=all asks for the 30
// walks and the sample, one call a second, and saves the times and lengths in kakao/<date>[-<mode>].json. Without it,
// nothing is called and the saved answers are read. WALKING_COMPARE_ROUTE_MODE picks Kakao's route mode, BROAD_FIRST
// (what the product asks) by default. KAKAO_REST_API_KEY is read from the environment and never printed.

const HERE = new URL('./', import.meta.url);
const KAKAO_DAY = process.env.WALKING_COMPARE_DAY ?? '2026-12-03';
const ROUTE_MODE = z.enum(ROUTE_MODES).parse(process.env.WALKING_COMPARE_ROUTE_MODE ?? 'BROAD_FIRST');

const walkSchema = z.object({ pair: z.string(), walkedSeconds: z.number() });

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

const walks = readJson(new URL('walks.json', HERE), z.object({ test: z.array(walkSchema) }));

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
    const answer = await askKakao(service(ROUTE_MODE), probe);
    console.log(`probe: ${answer.status} ${answer.seconds ?? ''} s ${answer.metres ?? ''} m`);
    return;
  }
  if (mode === 'all') {
    await callKakao([...tests, ...sample], KAKAO_DAY, ROUTE_MODE);
  }
  const saved = readSaved(KAKAO_DAY, ROUTE_MODE);
  const kakao = new Map((saved?.answers ?? []).map((answer) => [answer.pair, answer]));
  const commit = git('rev-parse', '--short', 'HEAD');
  const { lines, svg } = testSection(testRows(tests, kakao));
  const name = `walking-compare-${KAKAO_DAY}${ROUTE_MODE === 'BROAD_FIRST' ? '' : `-${ROUTE_MODE.toLowerCase()}`}-${commit}`;
  const report = [
    `# Walking: our table, the straight line and Kakao against the stopwatch`,
    '',
    `Run ${new Date().toISOString()} at commit ${commit}, on seed/walking-table.json. Kakao's answers: ${saved === null ? 'none saved' : `${saved.routeMode}, ${saved.calls} calls on ${saved.day}`}.`,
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
