/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import {
  type AgreementRow,
  agreementSection,
  differSection,
  PACE_SECTION,
  type Route,
  stopwatchSection,
} from './agreement-report.ts';
import { pathMetres } from './compare.ts';
import {
  type Ask,
  metresBetween,
  places,
  readJson,
  readSaved,
  ROUTE_MODES,
  type RouteMode,
  sampleAsks,
  tableSeconds,
  testAsks,
} from './kakao.ts';

// `pnpm walking:agreement`: our walking table against Kakao's walking route in its two route modes, BROAD_FIRST (the
// default, what the product asks) and SHORTEST, read from the saved answers; nothing is called. See README.md here.

const HERE = new URL('./', import.meta.url);
const DAYS: Record<RouteMode, string> = { BROAD_FIRST: '2026-12-03', SHORTEST: '2026-12-04' };

// Kakao's path itself is not kept (its operating policy), so a reason is read from the two ends, the two lengths and
// what the walks showed, not from the two paths drawn side by side.
const KNOWN: Record<string, string> = {
  '11': 'our map goes round where people cut through: walked 330 s against our 583 s (development report)',
  S44: 'from 65동, as pair 11: the same cut-through missing in our map',
  '26': 'our map goes round where people cut through: walked 103 s against our 236 s (development report)',
  '27': 'our map goes round where people cut through: walked 186 s against our 431 s (development report)',
  '20': 'both go round: walked 194 s, faster than our shorter path allows; a cut-through neither map has',
  '24': "the walker was late against our table (1,140 s against 901 s): Kakao's longer road to 정문 is nearer the walk",
};

function reasonOf(row: AgreementRow): string {
  const known = KNOWN[row.pair];
  if (known !== undefined) {
    return known;
  }
  if (row.ourMetres > (row.kakao.SHORTEST?.metres ?? Number.NaN)) {
    return 'Kakao has a link our map lacks (on a slope: likely steps)';
  }
  return row.straight < 300
    ? "short pair: Kakao joins each end to its network and goes round by road; our map's footpath or steps cross"
    : 'Kakao keeps to roads and wide walkways; our map crosses by footpaths and steps';
}

const walks = readJson(
  new URL('walks.json', HERE),
  z.object({ test: z.array(z.object({ pair: z.string(), walkedSeconds: z.number() })) }),
);

function answers(mode: RouteMode): Map<string, Route> {
  const saved = readSaved(DAYS[mode], mode);
  if (saved === null) {
    throw new Error(`No saved ${mode} answers for ${DAYS[mode]}`);
  }
  return new Map(
    saved.answers.flatMap(({ pair, seconds, metres }) =>
      seconds === null || metres === null ? [] : [[pair, { seconds, metres }]],
    ),
  );
}

function rowOf(ask: Ask, walked: number | null, kakao: Map<RouteMode, Map<string, Route>>): AgreementRow {
  const { pair, from, to } = ask;
  const ours = tableSeconds(from, to);
  const rise = to.elevation - from.elevation;
  return {
    pair,
    walked,
    from: from.name,
    to: to.name,
    straight: metresBetween(from, to),
    rise,
    ours,
    ourMetres: pathMetres(ours, rise),
    kakao: Object.fromEntries(
      ROUTE_MODES.flatMap((mode) => {
        const route = kakao.get(mode)?.get(pair);
        return route === undefined ? [] : [[mode, route]];
      }),
    ),
  };
}

function modeLine(rows: readonly AgreementRow[]): string {
  const both = rows.flatMap(({ kakao }) =>
    kakao.BROAD_FIRST === undefined || kakao.SHORTEST === undefined ? [] : [[kakao.BROAD_FIRST, kakao.SHORTEST]],
  );
  const changed = both.filter(([broad, shortest]) => broad?.metres !== shortest?.metres);
  const longer = changed.filter(([broad, shortest]) => (shortest?.metres ?? 0) > (broad?.metres ?? 0));
  return `route_mode=SHORTEST changed Kakao's path on ${changed.length} of ${both.length} pairs, so the endpoint reads it; on ${longer.length} of those SHORTEST is the longer path. The product sends no route_mode and gets BROAD_FIRST.`;
}

test('our walking table against Kakao in both route modes', async () => {
  const byId = await places();
  const kakao = new Map(ROUTE_MODES.map((mode) => [mode, answers(mode)]));
  const walkedOf = new Map(walks.test.map(({ pair, walkedSeconds }) => [pair, walkedSeconds]));
  const rows = [
    ...testAsks(byId).map((ask) => rowOf(ask, walkedOf.get(ask.pair) ?? null, kakao)),
    ...sampleAsks(byId).map((ask) => rowOf(ask, null, kakao)),
  ];
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  const name = `walking-agreement-${DAYS.SHORTEST}-${commit}`;
  const { lines, svg } = stopwatchSection(
    rows.filter((row) => row.walked !== null),
    `${name}.svg`,
  );
  const report = [
    "# Walking: where our table agrees with Kakao's walking route",
    '',
    `Run ${new Date().toISOString()} at commit ${commit}, on seed/walking-table.json. Kakao's answers: BROAD_FIRST from kakao/${DAYS.BROAD_FIRST}.json, SHORTEST from kakao/${DAYS.SHORTEST}-shortest.json, the same 30 walked pairs and ${rows.length - 30} sampled pairs, each mode asked once per pair through WalkingRouteService.`,
    '',
    modeLine(rows),
    '',
    ...agreementSection(rows),
    ...lines,
    ...PACE_SECTION,
    ...differSection(rows, reasonOf),
  ];
  mkdirSync(new URL('results/', HERE), { recursive: true });
  writeFileSync(new URL(`results/${name}.md`, HERE), `${report.join('\n')}\n`);
  writeFileSync(new URL(`results/${name}.svg`, HERE), `${svg}\n`);
  console.log(report.join('\n'));
  expect(rows.length).toBeGreaterThan(30);
});
