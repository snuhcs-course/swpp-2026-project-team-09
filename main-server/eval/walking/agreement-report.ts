/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { WALKING_METRES_PER_SECOND } from '../../src/travel/walking-graph.js';
import { ABSOLUTE_MINUTES, bootstrap, cumulativeSvg, type Measures, measure } from './compare.ts';
import { median } from './compare-report.ts';
import { ROUTE_MODES, type RouteMode } from './kakao.ts';

// The agreement report: where our table's paths agree with Kakao's in each route mode, and on the 30 stopwatch walks
// how each does against the walk.

export interface Route {
  seconds: number;
  metres: number;
}

export interface AgreementRow {
  pair: string;
  walked: number | null;
  from: string;
  to: string;
  straight: number;
  rise: number;
  ours: number;
  ourMetres: number;
  kakao: Partial<Record<RouteMode, Route>>;
}

const pct = (share: number): string => `${(share * 100).toFixed(0)}%`;
const share = (values: readonly number[], low: number, high: number): number =>
  values.filter((value) => value >= low && value <= high).length / values.length;
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

function routed(rows: readonly AgreementRow[], mode: RouteMode): (AgreementRow & { route: Route })[] {
  return rows.flatMap((row) => {
    const route = row.kakao[mode];
    return route === undefined || route.metres === 0 ? [] : [{ ...row, route }];
  });
}

function lengthCells(rows: readonly AgreementRow[], mode: RouteMode): string[] {
  const ratios = routed(rows, mode).map((row) => row.ourMetres / row.route.metres);
  return [median(ratios).toFixed(2), pct(share(ratios, 0.9, 1.1)), pct(share(ratios, 0.8, 1.2))];
}

export function agreementSection(rows: readonly AgreementRow[]): string[] {
  const walked = rows.filter((row) => row.walked !== null);
  const sample = rows.filter((row) => row.walked === null);
  const walkerOnOurs = sum(walked.map((row) => row.ourMetres)) / sum(walked.map((row) => row.walked ?? 0));
  return [
    `## Path length, ours / Kakao's, and pace`,
    '',
    `Our path length is recovered from the table's time by inverting Tobler's function, so it carries no pace. ${sample.length} sampled pairs (no walk) and the 30 stopwatch pairs.`,
    '',
    `| Kakao route mode | sample: median ours/Kakao | within ±10% | within ±20% | 30 walks: median ours/Kakao | within ±10% | within ±20% | Kakao's implied pace, all ${rows.length} | the walker's pace over Kakao's distance, 30 walks |`,
    '| --- | --: | --: | --: | --: | --: | --: | --: | --: |',
    ...ROUTE_MODES.map((mode) => {
      const all = routed(rows, mode);
      const pace = sum(all.map((row) => row.route.metres)) / sum(all.map((row) => row.route.seconds));
      const ones = routed(walked, mode);
      const walker = sum(ones.map((row) => row.route.metres)) / sum(ones.map((row) => row.walked ?? 0));
      return `| ${mode} | ${[...lengthCells(sample, mode), ...lengthCells(walked, mode)].join(' | ')} | ${pace.toFixed(3)} m/s (${(pace * 3.6).toFixed(2)} km/h) | ${walker.toFixed(3)} m/s |`;
    }),
    '',
    `For comparison, the walker's pace over our own paths on the 30: ${walkerOnOurs.toFixed(3)} m/s; our table's flat speed: ${WALKING_METRES_PER_SECOND.toFixed(3)} m/s (${(WALKING_METRES_PER_SECOND * 3.6).toFixed(2)} km/h).`,
    '',
  ];
}

type Estimate = [string, (row: AgreementRow) => number | undefined];

const ESTIMATES: Estimate[] = [
  ['our table', ({ ours }) => ours],
  ...ROUTE_MODES.flatMap((mode): Estimate[] => [
    [`Kakao ${mode}, its time`, ({ kakao }) => kakao[mode]?.seconds],
    [
      `Kakao ${mode} path at our flat speed`,
      ({ kakao }) => (kakao[mode]?.metres ?? Number.NaN) / WALKING_METRES_PER_SECOND,
    ],
  ]),
];

function stopwatchRow(name: string, walked: number[], estimated: number[]): string {
  const m = measure(walked, estimated);
  const ci = (pick: (one: Measures) => number, format: (value: number) => string): string => {
    const { low, high } = bootstrap(walked, estimated, pick, `${name} ${walked.length}`);
    return `${format(low)}–${format(high)}`;
  };
  const within = ABSOLUTE_MINUTES.map((_, index) => {
    const value = pct(m.withinMinutes[index] ?? Number.NaN);
    return index === 1 ? `**${value}** (${ci((one) => one.withinMinutes[1] ?? Number.NaN, pct)})` : value;
  });
  return `| ${name} | ${m.n} | ${m.mae.toFixed(1)} s (${ci(
    (one) => one.mae,
    (value) => value.toFixed(0),
  )}) | ${within.join(' | ')} | ${pct(m.shownShorter)} | ${m.bias.toFixed(0)} s |`;
}

function estimatesOf(rows: readonly AgreementRow[], pick: Estimate[1]): { walked: number[]; values: number[] } {
  const kept = rows.flatMap((row) => {
    const value = pick(row);
    return value === undefined || !Number.isFinite(value) || row.walked === null ? [] : [[row.walked, value]];
  });
  return { walked: kept.map(([walked]) => walked ?? 0), values: kept.map(([, value]) => value ?? 0) };
}

export function stopwatchSection(rows: readonly AgreementRow[], chart: string): { lines: string[]; svg: string } {
  const lines = [
    '## Against the 30 stopwatch walks',
    '',
    'Error = estimate − walked. Intervals: 95% percentile bootstrap, 10,000 resamples of the walks. "At our flat speed" is Kakao\'s path length divided by our table\'s flat speed, so it compares the path with the pace held equal.',
    '',
    `![Cumulative share of walks within x minutes](${chart})`,
    '',
    '| Estimate | n | MAE (95% CI) | ±1 min | **±2 min** (95% CI) | ±3 min | ±5 min | shown >1 min shorter | mean error |',
    '| --- | --: | --: | --: | --: | --: | --: | --: | --: |',
    ...ESTIMATES.map(([name, pick]) => {
      const { walked, values } = estimatesOf(rows, pick);
      return stopwatchRow(name, walked, values);
    }),
    '',
  ];
  const colours = ['#1f6feb', '#d4a017', '#e8c766', '#8250df', '#c297ff'];
  const svg = cumulativeSvg(
    ESTIMATES.map(([name, pick], index) => {
      const { walked, values } = estimatesOf(rows, pick);
      return { name, colour: colours[index] ?? '#000', errors: values.map((value, at) => value - (walked[at] ?? 0)) };
    }),
  );
  return { lines, svg };
}

export function differSection(rows: readonly AgreementRow[], reasonOf: (row: AgreementRow) => string): string[] {
  const differ = routed(rows, 'SHORTEST')
    .filter((row) => Math.abs(Math.log(row.ourMetres / row.route.metres)) > Math.log(1.2))
    .toSorted((a, b) => a.ourMetres / a.route.metres - b.ourMetres / b.route.metres);
  return [
    `## Pairs whose paths still differ by more than 20% from Kakao's SHORTEST (${differ.length})`,
    '',
    '| Pair | From | To | Straight m | Rise m | Our path m | SHORTEST m | BROAD_FIRST m | ours / SHORTEST | Likely reason |',
    '| --- | --- | --- | --: | --: | --: | --: | --: | --: | --- |',
    ...differ.map(
      (row) =>
        `| ${row.pair} | ${row.from} | ${row.to} | ${row.straight.toFixed(0)} | ${row.rise.toFixed(1)} | ${row.ourMetres.toFixed(0)} | ${row.route.metres} | ${row.kakao.BROAD_FIRST?.metres ?? '–'} | ${(row.ourMetres / row.route.metres).toFixed(2)} | ${reasonOf(row)} |`,
    ),
    '',
  ];
}

// Sources read on 2026-12-04; each figure as its source states it, for the population it states.
export const PACE_SECTION = [
  '## The one place we differ on purpose: pace',
  '',
  "Where the paths agree, the times still differ, by pace: Kakao's answers imply about 0.98 m/s (3.5 km/h) on these pairs; our table walks 1.397 m/s (5.03 km/h) on the flat, fitted to the 13 calibration walks (PR #202), slower uphill by Tobler's function. Measured walking speeds of adults and the speeds other services assume sit near ours; Kakao's sits near the speeds used to time crossings for slower walkers.",
  '',
  '| Source | Year | Figure, as stated | Who or what |',
  '| --- | --- | --- | --- |',
  '| An C-S, Jung S, "A Study on Gait Analysis of Normal 20\' Adult Male and Female", J. Korean Phys. Ther. Sci. 8(2), <https://koreascience.kr/article/JAKO200136561030672.page> | 2001 | 1.30 m/s men, 1.27 m/s women | 10 men and 10 women aged 21–24, in a gait lab |',
  '| 한음 et al., "노인보호구역 보행자녹색시간 산정을 위한 보행속도 기준 개선", J. Korea ITS 19(4), <https://doi.org/10.12815/kits.2020.19.4.45> | 2020 | under 65: mean 1.28 m/s; 15th percentile 1.01 m/s | 4,857 pedestrians crossing at Seoul crosswalks, by stopwatch |',
  '| Weidmann U, "Transporttechnik der Fussgänger", IVT ETH Zürich, <https://doi.org/10.3929/ethz-b-000242008> | 1993 | mean 1.34 m/s (4.83 km/h) | mean of 52 published figures, all ages |',
  '| Bohannon RW, "Comfortable and maximum walking speed of adults aged 20–79 years", Age and Ageing 26(1), <https://doi.org/10.1093/ageing/26.1.15> | 1997 | comfortable speed 127.2–146.2 cm/s across the age and sex groups | 230 healthy adults aged 20–79 |',
  '| Tobler W, "Three Presentations on Geographical Analysis and Modeling", NCGIA TR 93-1, <https://escholarship.org/uc/item/05r820mz> | 1993 | 5 km/h on flat ground | walking on footpaths; the function our table uses |',
  '| Mapbox Directions for Swift, LocationSpeed, <https://docs.mapbox.com/ios/directions/api/2.0.0-beta.5/Extensions/LocationSpeed.html> | current | 1.42 m/s (5.11 km/h) | its default pedestrian speed |',
  '| HERE Routing API v8, walking speed, <https://docs.here.com/routing/docs/routing-v8-walking-speed> | current | 1 m/s, "conservative", adjustable | its default pedestrian speed |',
  '| Kakao Mobility walking directions (affiliate API), <https://developers.kakaomobility.com/affiliate/walking/directions> | current | `default_speed` 0 means 4 km/h | a different Kakao API from the one the app asks |',
  "| 국토교통부, 보행교통 개선지표 수립 지침 [별표 5], <https://www.law.go.kr/LSW/flDownload.do?flSeq=159800413> | 2025 | crossing walking speed 1 m/s, after 경찰청's 2022 업무편람 | timing of the walk signal at crosswalks |",
  '| 서울특별시, 횡단보도 보행신호 시간 연장 확대, <https://news.seoul.go.kr/traffic/archives/512963> | 2024 | 1 m/s; in 보호구역 at most 0.7 m/s | crosswalk signal timing for slower walkers |',
  '',
  "Crossing-signal speeds are set low on purpose, so that slow walkers finish crossing; they are not a usual pace. No published walking speed was found for Kakao Map, Naver Map or Google Maps, and none for the walking API the app asks (`dapi.kakao.com/v2/routing/walk`). Not found either: the 20–29 figures of Bohannon's papers (behind a paywall), the 경찰청 업무편람 itself, or a pedestrian speed in 도로용량편람.",
  '',
];
