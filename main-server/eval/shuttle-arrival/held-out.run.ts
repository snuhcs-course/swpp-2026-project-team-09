/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parse } from 'yaml';
import { z } from 'zod';
import { fallbackRideSeconds, SHUTTLE_BANDS } from '../../src/shuttle/shuttle-timing.js';
import { type CleanedDay, cleanDay } from '../../scripts/shuttle/departures.ts';
import { loadDays, type ShuttleDay } from '../../scripts/shuttle/sets.ts';
import { deriveTiming } from '../../scripts/shuttle/timing.ts';
import { cumulativeSvg, random } from '../walking/compare.ts';
import {
  type Estimator,
  leadAsks,
  LEADS_MINUTES,
  productEstimator,
  type Scored,
  scoreAsks,
  standingSince,
} from './arrival.ts';
import { dwellByStop, methodEstimator } from './methods.ts';

// `pnpm eval:shuttle-held-out`: the declared measure on the held-out day 2026-11-03, first run once after
// thresholds.yaml was declared. Every ride, percentile and dwell comes from the development day 2026-11-02 alone. Only
// estimates made while at least one car is reported are scored. That first run (results/held-out-2026-11-03-ade10983a.md)
// is the only test; P04 ticket 101 was adopted after it, knowing its figures, so a later run is a rerun on an analysed
// day.

const DEVELOPMENT_DAY = '2026-11-02';
const HELD_OUT_DAY = '2026-11-03';
const HERE = new URL('./', import.meta.url);
const ROUNDS = 2000;
const MINUTES = [1, 2, 3, 5] as const;

const thresholdsSchema = z
  .object({
    status: z.enum(['proposed', 'declared']),
    declared: z.string(),
    thresholds: z.object({ withinTwoMinutesAtLeast: z.number(), earlyAtMostShare: z.number() }),
  })
  .loose();

const git = (...args: string[]): string => execFileSync('git', args, { encoding: 'utf8' }).trim();

function commit(): string {
  const changed = git('status', '--porcelain', '--untracked-files=no') !== '';
  return `${git('rev-parse', '--short', 'HEAD')}${changed ? '-dirty' : ''}`;
}

const read = (name: string): string => gunzipSync(readFileSync(new URL(`../shuttle-days/${name}`, HERE))).toString();

function loggedDay(date: string): ShuttleDay {
  const [day] = loadDays([{ csv: read(`${date}.csv.gz`), setLog: read(`${date}.sets.csv.gz`) }]).days;
  if (day?.date !== date) {
    throw new Error(`No logged day ${date}`);
  }
  return day;
}

function methods(development: CleanedDay): [string, Estimator][] {
  const { days, rides, arrivalRides, dwells } = deriveTiming([development]);
  return [
    ['before P04-100 (median ride from now)', productEstimator({ days, waits: {}, rides })],
    ['declared, P04-100 (25th-percentile ride from now)', productEstimator({ days, waits: {}, rides, arrivalRides })],
    [
      'shipped, P04-101 (shuttleTrip from each car’s first sight at its stop)',
      productEstimator({ days, waits: {}, rides, arrivalRides, dwells }, { firstSeen: true }),
    ],
    [
      'reference rebuild of P04-101 (from arrival at the stop, dwell floor, parked left out)',
      methodEstimator({
        rides: (from, to, band) => rides[from]?.[to]?.[band] ?? fallbackRideSeconds(from, to),
        fromArrival: true,
        dwell: dwellByStop(development),
        parkedAfterMinutes: 10,
      }),
    ],
  ];
}

interface Measures {
  n: number;
  mae: number;
  within: number[];
  early: number;
  late: number;
}

function measure(scored: readonly Scored[]): Measures {
  const n = scored.length;
  const share = (holds: (error: number) => boolean): number => scored.filter(({ error }) => holds(error)).length / n;
  return {
    n,
    mae: scored.reduce((sum, { error }) => sum + Math.abs(error), 0) / n,
    within: MINUTES.map((minutes) => share((error) => Math.abs(error) <= minutes * 60)),
    early: share((error) => error > 60),
    late: share((error) => error < -60),
  };
}

// A 95% percentile interval, resampling whole stop visits, so that the samples of one visit at three leads move
// together and do not narrow it.
function clustered(scored: readonly Scored[], pick: (one: Measures) => number, seed: string): [number, number] {
  const byVisit = new Map<string, Scored[]>();
  for (const one of scored) {
    const key = `${one.stop} ${one.actual}`;
    byVisit.set(key, [...(byVisit.get(key) ?? []), one]);
  }
  const clusters = [...byVisit.values()];
  const next = random(seed);
  const values = Array.from({ length: ROUNDS }, () =>
    pick(measure(clusters.flatMap(() => clusters[Math.floor(next() * clusters.length)] ?? []))),
  ).toSorted((a, b) => a - b);
  return [values[Math.floor(0.025 * ROUNDS)] ?? Number.NaN, values[Math.ceil(0.975 * ROUNDS) - 1] ?? Number.NaN];
}

const pct = (share: number): string => `${(share * 100).toFixed(1)}%`;
const range = ([low, high]: [number, number], format: (value: number) => string): string =>
  `${format(low)}–${format(high)}`;

function leadRows(name: string, scored: readonly Scored[]): string[] {
  const groups: [string, Scored[]][] = [
    ...LEADS_MINUTES.map((lead): [string, Scored[]] => [`${lead} min`, scored.filter((one) => one.lead === lead)]),
    ['all leads', [...scored]],
  ];
  return groups.map(([label, subset]) => {
    const m = measure(subset);
    const seed = `${name} ${label}`;
    const within = m.within.map((share, index) =>
      index === 1
        ? `${pct(share)} (${range(
            clustered(subset, (one) => one.within[1] ?? 0, seed),
            pct,
          )})`
        : pct(share),
    );
    return `| ${name} | ${label} | ${m.n} | ${m.mae.toFixed(0)} (${range(
      clustered(subset, (one) => one.mae, seed),
      (value) => value.toFixed(0),
    )}) | ${within.join(' | ')} | ${pct(m.early)} (${range(
      clustered(subset, (one) => one.early, seed),
      pct,
    )}) | ${pct(m.late)} |`;
  });
}

function bandRows(name: string, scored: readonly Scored[]): string[] {
  return SHUTTLE_BANDS.flatMap((band) => {
    const subset = scored.filter((one) => one.band === band && one.lead === 5);
    if (subset.length === 0) {
      return [];
    }
    const m = measure(subset);
    return [
      `| ${name} | ${band} | ${m.n} | ${m.mae.toFixed(0)} | ${pct(m.within[1] ?? 0)} | ${pct(m.early)} | ${pct(m.late)} |`,
    ];
  });
}

interface ReportArgs {
  run: string;
  name: string;
  declared: string;
  asks: number;
  five: Measures;
  withinHolds: boolean;
  earlyHolds: boolean;
  limits: { withinTwoMinutesAtLeast: number; earlyAtMostShare: number };
  results: { name: string; scored: Scored[] }[];
}

function report(args: ReportArgs): string[] {
  const { run, name, declared, asks, five, withinHolds, earlyHolds, limits, results } = args;
  const shipped = results[2]?.scored ?? [];
  const rebuilt = results[3]?.scored ?? [];
  const same = shipped.length === rebuilt.length && shipped.every((one, index) => one.comes === rebuilt[index]?.comes);
  const { withinTwoMinutesAtLeast, earlyAtMostShare } = limits;
  return [
    `# Shuttle arrival estimate on the held-out day ${HELD_OUT_DAY}`,
    '',
    `Run ${new Date().toISOString()} at commit ${run}. The thresholds were declared on ${declared}. ${asks} lead samples (08:00–19:03, a car reported at the moment of the estimate). Rides, the 25th-percentile rides and the dwells come from ${DEVELOPMENT_DAY} alone, so nothing of ${HELD_OUT_DAY}'s positions enters the estimates.`,
    '',
    '## What this run is',
    '',
    `The only test on ${HELD_OUT_DAY} is the declared method's first run, at commit ade10983a (results/held-out-2026-11-03-ade10983a.md): 71.5% within ±2 minutes and 7.6% early, 5 minutes ahead. The P04-101 method's figure there (85.1%, 6.2% early) was read in that same run before the method was adopted, and adopting it was chosen knowing that figure, so this day no longer tests that choice. Every figure below is a rerun on an analysed day.`,
    '',
    '## The declared method against the thresholds',
    '',
    `The declared method, P04-100, 5 minutes ahead (n = ${five.n}): ${pct(five.within[1] ?? 0)} within ±2 minutes (threshold ≥ ${pct(withinTwoMinutesAtLeast)}: **${withinHolds ? 'met' : 'missed'}**), ${pct(five.early)} early by more than a minute (threshold ≤ ${pct(earlyAtMostShare)}: **${earlyHolds ? 'met' : 'missed'}**).`,
    '',
    `The shipped P04-101 row runs the product's own \`shuttleTrip\` with each car's first sight at its stop, as the server keeps it. ${same ? "Its estimates are the same as the reference rebuild's at every sample." : "**Its estimates differ from the reference rebuild's**; see the rows."}`,
    '',
    `![Cumulative share within x minutes, 5 minutes ahead](${name}.svg)`,
    '',
    '## By lead',
    '',
    'Error = estimate − arrival; early = the car came more than a minute before the time said, late = more than a minute after. Intervals: 95%, 2,000 bootstrap resamples of whole stop visits.',
    '',
    '| Method | Lead | n | MAE s (95% CI) | ±1 min | ±2 min (95% CI) | ±3 min | ±5 min | early (95% CI) | late |',
    '| --- | --- | --: | --: | --: | --: | --: | --: | --: | --: |',
    ...results.flatMap(({ name: method, scored }) => leadRows(method, scored)),
    '',
    '## 5 minutes ahead, by band',
    '',
    '| Method | Band | n | MAE s | ±2 min | early | late |',
    '| --- | --- | --: | --: | --: | --: | --: |',
    ...results.flatMap(({ name: method, scored }) => bandRows(method, scored)),
    '',
    '## Limits',
    '',
    '- Two term weekdays, a Monday and a Tuesday in November; the held-out day ends at 19:03. No Friday, rain, exam week or vacation.',
    "- The truth is the operator's own feed: the stop a car is drawn nearest to, in 15-second sets. Where the car really was was not checked on the ground.",
    '- The declared method was chosen on the development day, among methods compared there; the held-out day was read once for it, after the thresholds were declared.',
    '- P04-101 was adopted after that read, knowing its figures on this day: they describe the shipped code on an analysed day, not a test of it.',
    "- The replay knows each car's first sight from the log's start; the server knows it only from the first set after a deploy or a gap in the reports, and a car still at its stop since then is counted from now.",
    '- Only estimates made while a car is reported are scored. The average wait used when none is (P04 ticket 99, backlog) is not part of this measure.',
    '',
  ];
}

function chart(results: readonly { name: string; scored: Scored[] }[]): string {
  const colours = ['#888888', '#1f6feb', '#2da44e', '#8250df'];
  return cumulativeSvg(
    results.map(({ name, scored }, index) => ({
      name: name.split(' (')[0] ?? name,
      colour: colours[index] ?? '#000',
      errors: scored.filter(({ lead }) => lead === 5).map(({ error }) => error),
    })),
    6,
    '|estimate − arrival|, minutes, estimates made 5 minutes ahead',
  );
}

test('the shuttle arrival estimate on the held-out day', () => {
  const thresholds = thresholdsSchema.parse(parse(readFileSync(new URL('thresholds.yaml', HERE), 'utf8')));
  if (thresholds.status !== 'declared') {
    throw new Error(`${HELD_OUT_DAY} is held out until eval/shuttle-arrival/thresholds.yaml is declared`);
  }
  const development = cleanDay(loggedDay(DEVELOPMENT_DAY));
  const day = loggedDay(HELD_OUT_DAY);
  const cleaned = cleanDay(day);
  const sets = new Map(day.sets.map((set) => [set.at, set]));
  const asks = leadAsks(
    cleaned,
    day.sets.map(({ at }) => at),
  ).filter(({ at }) => (sets.get(at)?.cars.size ?? 0) > 0);
  const since = standingSince(day.sets);
  const results = methods(development).map(([name, estimator]) => ({
    name,
    scored: scoreAsks(asks, sets, since, estimator),
  }));
  const declaredMethod = results[1];
  if (declaredMethod === undefined) {
    throw new Error('No declared method');
  }
  const five = measure(declaredMethod.scored.filter(({ lead }) => lead === 5));
  const { withinTwoMinutesAtLeast, earlyAtMostShare } = thresholds.thresholds;
  const withinHolds = (five.within[1] ?? 0) >= withinTwoMinutesAtLeast;
  const earlyHolds = five.early <= earlyAtMostShare;
  const run = commit();
  const name = `held-out-${HELD_OUT_DAY}-${run}`;
  const lines = report({
    run,
    name,
    declared: thresholds.declared,
    asks: asks.length,
    five,
    withinHolds,
    earlyHolds,
    limits: thresholds.thresholds,
    results,
  });
  mkdirSync(new URL('results/', HERE), { recursive: true });
  writeFileSync(new URL(`results/${name}.md`, HERE), `${lines.join('\n')}\n`);
  writeFileSync(new URL(`results/${name}.svg`, HERE), `${chart(results)}\n`);
  console.log(lines.join('\n'));
  expect(asks.length).toBeGreaterThan(0);
});
