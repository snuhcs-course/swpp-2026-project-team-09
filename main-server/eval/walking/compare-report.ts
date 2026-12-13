/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { WALKING_METRES_PER_SECOND } from '../../src/travel/walking-graph.js';
import { ABSOLUTE_MINUTES, bootstrap, cumulativeSvg, type Measures, measure, RELATIVE_SHARES } from './compare.ts';

// The walking comparison's report: the 30 stopwatch walks as a distribution with intervals, and the table against
// Kakao on the sample.

export interface TestRow {
  pair: string;
  kind: string;
  walked: number;
  table: number;
  baseline: number;
  // NaN without a Kakao route.
  kakao: number;
  kakaoMetres: number;
}

export interface SampleRow {
  pair: string;
  kind: string;
  from: string;
  to: string;
  straight: number;
  rise: number;
  ours: number;
  ourMetres: number;
  kakao: number;
  kakaoMetres: number;
}

const ESTIMATES: [string, (row: TestRow) => number][] = [
  ['our table', ({ table }) => table],
  ['straight-line baseline', ({ baseline }) => baseline],
  ['Kakao walking route', ({ kakao }) => kakao],
  ["Kakao's path at our flat speed", ({ kakaoMetres }) => kakaoMetres / WALKING_METRES_PER_SECOND],
];

const COLOURS = ['#1f6feb', '#888888', '#d4a017', '#2da44e'];
const KINDS = ['flat', 'uphill', 'downhill', 'long'];

const pct = (share: number): string => `${(share * 100).toFixed(0)}%`;

const shareOf = (values: readonly number[], holds: (value: number) => boolean): string =>
  pct(values.filter((value) => holds(value)).length / values.length);

export function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[middle] ?? Number.NaN)
    : ((sorted[middle - 1] ?? Number.NaN) + (sorted[middle] ?? Number.NaN)) / 2;
}

function distributionRow(name: string, walked: number[], estimated: number[]): string {
  const m: Measures = measure(walked, estimated);
  const ci = (pick: (one: Measures) => number, format: (value: number) => string): string => {
    const { low, high } = bootstrap(walked, estimated, pick, `${name} ${walked.length}`);
    return `${format(low)}–${format(high)}`;
  };
  return [
    `| ${name}`,
    `${m.n}`,
    `${m.mae.toFixed(1)} s (${ci(
      (one) => one.mae,
      (value) => value.toFixed(0),
    )})`,
    ...ABSOLUTE_MINUTES.map((_, index) => {
      const value = pct(m.withinMinutes[index] ?? Number.NaN);
      return index === 1 ? `**${value}** (${ci((one) => one.withinMinutes[1] ?? Number.NaN, pct)})` : value;
    }),
    ...RELATIVE_SHARES.map((_, index) => pct(m.withinShare[index] ?? Number.NaN)),
    `${pct(m.shownShorter)} (${ci((one) => one.shownShorter, pct)})`,
    pct(m.shownLonger),
    `${m.bias.toFixed(0)} s |`,
  ].join(' | ');
}

const kept = (rows: readonly TestRow[], pick: (row: TestRow) => number): TestRow[] =>
  rows.filter((row) => Number.isFinite(pick(row)));

function kindRows(rows: readonly TestRow[]): string[] {
  return KINDS.flatMap((kind) =>
    ESTIMATES.flatMap(([name, pick]) => {
      const subset = kept(
        rows.filter((row) => row.kind === kind),
        pick,
      );
      if (subset.length === 0) {
        return [];
      }
      const m = measure(
        subset.map(({ walked }) => walked),
        subset.map((row) => pick(row)),
      );
      return [
        `| ${kind} | ${m.n} | ${name} | ${m.mae.toFixed(0)} s | ${pct(m.withinMinutes[1] ?? Number.NaN)} | ${pct(m.shownShorter)} | ${m.bias.toFixed(0)} s |`,
      ];
    }),
  );
}

export function testSection(rows: readonly TestRow[]): { lines: string[]; svg: string } {
  const lines = [
    '## The 30 stopwatch walks',
    '',
    '| Estimate | n | MAE (95% CI) | ±1 min | **±2 min** (95% CI) | ±3 min | ±5 min | ±10% | ±20% | ±30% | shown >1 min shorter (late; 95% CI) | shown >1 min longer | mean error |',
    '| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |',
    ...ESTIMATES.flatMap(([name, pick]) => {
      const subset = kept(rows, pick);
      return subset.length === 0
        ? []
        : [
            distributionRow(
              name,
              subset.map(({ walked }) => walked),
              subset.map((row) => pick(row)),
            ),
          ];
    }),
    '',
    'By kind of pair (long: 700 m or more in a straight line; uphill and downhill: a rise of 15 m or more between the',
    'ends). The groups are small, so read the shares as counts; no intervals here.',
    '',
    '| Kind | n | Estimate | MAE | within ±2 min | shown >1 min shorter | mean error |',
    '| --- | --: | --- | --: | --: | --: | --: |',
    ...kindRows(rows),
    '',
    '| Pair | Kind | Walked s | Table s | Baseline s | Kakao s | Kakao m |',
    '| ---: | --- | --: | --: | --: | --: | --: |',
    ...rows.map(
      (row) =>
        `| ${row.pair} | ${row.kind} | ${row.walked} | ${row.table} | ${row.baseline} | ${Number.isFinite(row.kakao) ? row.kakao : '–'} | ${Number.isFinite(row.kakaoMetres) ? row.kakaoMetres : '–'} |`,
    ),
    '',
  ];
  const svg = cumulativeSvg(
    ESTIMATES.map(([name, pick], index) => ({
      name,
      colour: COLOURS[index] ?? '#000',
      errors: kept(rows, pick).map((row) => pick(row) - row.walked),
    })).filter(({ errors }) => errors.length > 0),
  );
  return { lines, svg };
}

const within =
  (low: number, high: number): ((ratio: number) => boolean) =>
  (ratio: number): boolean =>
    ratio >= low && ratio <= high;

const atOurSpeed = (row: SampleRow): number => row.kakaoMetres / WALKING_METRES_PER_SECOND;

function paceLines(rows: readonly SampleRow[]): string[] {
  const speeds = rows.map((row) => row.kakaoMetres / row.kakao);
  const kakaoSpeed =
    rows.reduce((sum, row) => sum + row.kakaoMetres, 0) / rows.reduce((sum, row) => sum + row.kakao, 0);
  const lengthRatio = rows.map((row) => row.ourMetres / row.kakaoMetres);
  const timeRatio = rows.map((row) => row.ours / row.kakao);
  const commonRatio = rows.map((row) => row.ours / atOurSpeed(row));
  return [
    `- Kakao's implied pace: Σ distance / Σ time = **${kakaoSpeed.toFixed(3)} m/s** (${(kakaoSpeed * 3.6).toFixed(2)} km/h); per pair, median ${median(speeds).toFixed(3)} m/s, from ${Math.min(...speeds).toFixed(3)} to ${Math.max(...speeds).toFixed(3)}. Ours on the flat: ${WALKING_METRES_PER_SECOND.toFixed(3)} m/s (${(WALKING_METRES_PER_SECOND * 3.6).toFixed(2)} km/h), slower uphill and faster gently downhill by Tobler's function.`,
    `- Raw times, ours / Kakao's: median ${median(timeRatio).toFixed(2)}; within ±20% on ${shareOf(timeRatio, within(0.8, 1.2))}.`,
    `- Path lengths, ours / Kakao's (no pace in it): median ${median(lengthRatio).toFixed(2)}; within ±10% on ${shareOf(lengthRatio, within(0.9, 1.1))}, within ±20% on ${shareOf(lengthRatio, within(0.8, 1.2))}.`,
    `- Times at a common speed (Kakao's length at our flat speed, against our time): median ${median(commonRatio).toFixed(2)}; within ±20% on ${shareOf(commonRatio, within(0.8, 1.2))}. What is left is route and slope, not pace.`,
  ];
}

export function sampleSection(rows: readonly SampleRow[], drawn: number, seed: string, perCell: number): string[] {
  const cells = [...new Set(rows.map(({ kind }) => kind))].toSorted();
  const differ = rows
    .toSorted(
      (a, b) => Math.abs(Math.log(b.ourMetres / b.kakaoMetres)) - Math.abs(Math.log(a.ourMetres / a.kakaoMetres)),
    )
    .slice(0, 12);
  return [
    `## Our table against Kakao on ${rows.length} sampled pairs (no walk)`,
    '',
    `${drawn} pairs drawn with seed "${seed}", ${perCell} in each cell of straight line × rise; ${drawn - rows.length} without a Kakao route.`,
    '',
    ...paceLines(rows),
    '',
    '| Cell | n | median time ratio ours/Kakao | median length ratio ours/Kakao | median common-speed ratio |',
    '| --- | --: | --: | --: | --: |',
    ...cells.map((kind) => {
      const subset = rows.filter((row) => row.kind === kind);
      return `| ${kind} | ${subset.length} | ${median(subset.map((row) => row.ours / row.kakao)).toFixed(2)} | ${median(subset.map((row) => row.ourMetres / row.kakaoMetres)).toFixed(2)} | ${median(subset.map((row) => row.ours / atOurSpeed(row))).toFixed(2)} |`;
    }),
    '',
    'Where the two paths differ most in length:',
    '',
    '| Pair | From | To | Straight m | Rise m | Our path m | Kakao path m | Our s | Kakao s |',
    '| --- | --- | --- | --: | --: | --: | --: | --: | --: |',
    ...differ.map(
      (row) =>
        `| ${row.pair} | ${row.from} | ${row.to} | ${row.straight.toFixed(0)} | ${row.rise.toFixed(1)} | ${row.ourMetres.toFixed(0)} | ${row.kakaoMetres} | ${row.ours} | ${row.kakao} |`,
    ),
    '',
  ];
}
