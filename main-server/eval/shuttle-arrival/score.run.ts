/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parse } from 'yaml';
import { z } from 'zod';
import { SHUTTLE_BANDS, SHUTTLE_STOP_COUNT, shuttleTimingSchema } from '../../src/shuttle/shuttle-timing.js';
import { type CleanedDay, cleanDay } from '../../scripts/shuttle/departures.ts';
import { loadDays, type ShuttleDay, type ShuttleSet } from '../../scripts/shuttle/sets.ts';
import { deriveTiming } from '../../scripts/shuttle/timing.ts';
import {
  bandOfTime,
  type Estimator,
  gridAsks,
  headwayEstimator,
  standingSince,
  leadAsks,
  LEADS_MINUTES,
  productEstimator,
  type Scored,
  scoreAsks,
  summarise,
  type Summary,
} from './arrival.ts';

// `pnpm eval:shuttle-arrival`: the shuttle's arrival estimate replayed over one logged day (see README.md here). The
// day is SHUTTLE_ARRIVAL_DAY, 2026-11-02 unless set. Only that day's two files are read. The held-out day is refused
// until thresholds.yaml is declared.

const DEVELOPMENT_DAY = '2026-11-02';
const DAYS = new URL('../shuttle-days/', import.meta.url);
const HERE = new URL('./', import.meta.url);
const SEED_TIMING = new URL('../../seed/shuttle-timing.json', import.meta.url);

const thresholdsSchema = z.object({ status: z.enum(['proposed', 'declared']) }).loose();

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function commit(): string {
  const changed = git('status', '--porcelain', '--untracked-files=no') !== '';
  return `${git('rev-parse', '--short', 'HEAD')}${changed ? '-dirty' : ''}`;
}

function readDay(date: string): string {
  return gunzipSync(readFileSync(new URL(`${date}.csv.gz`, DAYS))).toString();
}

function readSetLog(date: string): string {
  return gunzipSync(readFileSync(new URL(`${date}.sets.csv.gz`, DAYS))).toString();
}

const seconds = (value: number): string => (Number.isNaN(value) ? '–' : value.toFixed(0));
const percent = (share: number): string => (Number.isNaN(share) ? '–' : `${(share * 100).toFixed(1)}%`);

const HEADER =
  '| Group | n | MAE s | median abs s | p90 abs s | bias s | within ±1 min | within ±2 min | car >1 min early | car gone at the minute said | car >1 min late |';
const RULE = '| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |';

function row(name: string, summary: Summary): string {
  const s = summary;
  return `| ${name} | ${s.n} | ${seconds(s.maeSeconds)} | ${seconds(s.medianAbsSeconds)} | ${seconds(s.p90AbsSeconds)} | ${seconds(s.biasSeconds)} | ${percent(s.withinOneMinute)} | ${percent(s.withinTwoMinutes)} | ${percent(s.missed)} | ${percent(s.gone)} | ${percent(s.waitedLonger)} |`;
}

function table(groups: [string, readonly Scored[]][]): string[] {
  return [
    HEADER,
    RULE,
    ...groups.filter(([, scored]) => scored.length > 0).map(([name, scored]) => row(name, summarise(scored))),
  ];
}

interface Result {
  name: string;
  how: string;
  estimator: Estimator;
  leads: Scored[];
  grid: Scored[];
}

interface Replay {
  date: string;
  day: ShuttleDay;
  cleaned: CleanedDay;
  sets: Map<number, ShuttleSet>;
  unanswered: { stop: number; at: number }[];
  results: Result[];
}

function loggedDay(date: string): ShuttleDay {
  const [day] = loadDays([{ csv: readDay(date), setLog: readSetLog(date) }]).days;
  if (day?.date !== date) {
    throw new Error(`No logged day ${date}`);
  }
  return day;
}

function estimators(): [string, string, Estimator][] {
  const developmentDay = cleanDay(loggedDay(DEVELOPMENT_DAY));
  return [
    [
      'product, development-day rides',
      `shuttleTrip over the median rides derived from ${DEVELOPMENT_DAY} alone (deriveTiming), waits by the fallback`,
      productEstimator({ ...deriveTiming([developmentDay]), waits: {} }),
    ],
    [
      'product, shipped seed',
      'shuttleTrip over seed/shuttle-timing.json as shipped (rides from 2026-11-02 and 2026-11-03)',
      productEstimator(shuttleTimingSchema.parse(JSON.parse(readFileSync(SEED_TIMING, 'utf8')))),
    ],
    [
      'baseline: positions + distance',
      'shuttleTrip with no timing file: the last stop seen + along-loop distance at 4.15 m/s',
      productEstimator({ days: [], waits: {}, rides: {} }),
    ],
    [
      'baseline: average wait',
      'now + the fallback average wait (210 s, 600 s for 19–21), no positions',
      headwayEstimator,
    ],
  ];
}

function replay(date: string): Replay {
  const day = loggedDay(date);
  const cleaned = cleanDay(day);
  const sets = new Map(day.sets.map((set) => [set.at, set]));
  const setTimes = day.sets.map(({ at }) => at);
  const leads = leadAsks(cleaned, setTimes);
  const { asks: grid, unanswered } = gridAsks(cleaned, setTimes);
  const since = standingSince(day.sets);
  const results = estimators().map(([name, how, estimator]) => ({
    name,
    how,
    estimator,
    leads: scoreAsks(leads, sets, since, estimator),
    grid: scoreAsks(grid, sets, since, estimator),
  }));
  return { date, day, cleaned, sets, unanswered, results };
}

// Minutes at which a predictor named a car's arrival at a stop and no car came there for the rest of the log.
function promised({ sets, unanswered }: Replay, estimator: Estimator): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { stop, at } of unanswered) {
    const set = sets.get(at);
    if (set !== undefined && estimator(set, stop, new Map()).car !== null) {
      const band = bandOfTime(at) ?? '08-11';
      counts.set(band, (counts.get(band) ?? 0) + 1);
    }
  }
  return counts;
}

const byLead = (scored: readonly Scored[], lead: number | null): Scored[] => scored.filter((one) => one.lead === lead);

const stoodBetween = (scored: readonly Scored[], from: number, to: number): Scored[] =>
  scored.filter(({ stoodMinutes }) => stoodMinutes !== null && stoodMinutes >= from && stoodMinutes < to);

const MINUTES = [1, 2, 3, 5];

// The error as a distribution: within ±1, ±2, ±3 and ±5 minutes, and which way the rest fell.
const share = (scored: readonly Scored[], holds: (error: number) => boolean): string =>
  percent(scored.filter(({ error }) => holds(error)).length / scored.length);

function distribution(groups: [string, readonly Scored[]][]): string[] {
  return [
    `| Group | n | ${MINUTES.map((minutes) => `within ±${minutes} min`).join(' | ')} | car >1 min before the time said | car >1 min after it |`,
    `| --- | --: |${MINUTES.map(() => ' --: |').join('')} --: | --: |`,
    ...groups
      .filter(([, scored]) => scored.length > 0)
      .map(
        ([name, scored]) =>
          `| ${name} | ${scored.length} | ${MINUTES.map((minutes) => share(scored, (error) => Math.abs(error) <= minutes * 60)).join(' | ')} | ${share(scored, (error) => error > 60)} | ${share(scored, (error) => error < -60)} |`,
      ),
  ];
}

function breakdown({ name, leads: scored, grid: gridScored }: Result): string[] {
  return [
    `## ${name}: the error as a distribution, by how far ahead`,
    '',
    ...distribution([
      ...LEADS_MINUTES.map((lead): [string, Scored[]] => [`${lead} min before`, byLead(scored, lead)]),
      ['all lead samples', scored],
      ['every minute', gridScored],
    ]),
    '',
    `## ${name}: by lead`,
    '',
    ...table([
      ...LEADS_MINUTES.map((lead): [string, Scored[]] => [`${lead} min before`, byLead(scored, lead)]),
      ['every minute', gridScored],
      ['lead samples, the car had stood under 2 min', stoodBetween(scored, 0, 2)],
      ['lead samples, the car had stood 2–10 min', stoodBetween(scored, 2, 10)],
      ['lead samples, the car had stood 10 min or more', stoodBetween(scored, 10, Number.POSITIVE_INFINITY)],
      ['lead samples with no car (average wait)', scored.filter(({ car }) => car === null)],
    ]),
    '',
    `## ${name}: lead samples by band`,
    '',
    ...table(SHUTTLE_BANDS.map((band) => [band, scored.filter((one) => one.band === band)])),
    '',
    `## ${name}: lead samples by stop (loop order)`,
    '',
    ...table(
      Array.from({ length: SHUTTLE_STOP_COUNT }, (_, stop): [string, Scored[]] => [
        String(stop),
        scored.filter((one) => one.stop === stop),
      ]),
    ),
    '',
  ];
}

function report(run: Replay, heading: string): string[] {
  const { date, day, cleaned, unanswered, results } = run;
  const [primary, , positions] = results;
  return [
    `# Shuttle arrival estimate, ${date}`,
    '',
    `${heading} ${day.sets.length} sets, ${[...cleaned.visits.values()].flat().length} cleaned visits.`,
    '',
    'Error = estimate − actual arrival; above zero, the car came before the time the product said.',
    '',
    '## Predictors',
    '',
    ...results.map(({ name, how }) => `- **${name}**: ${how}.`),
    '',
    '## All predictors, lead samples (10, 5 and 2 minutes before each arrival)',
    '',
    ...table(results.map(({ name, leads }) => [name, leads])),
    '',
    '## All predictors, a User who turns up at every whole minute at every stop',
    '',
    ...table(results.map(({ name, grid }) => [name, grid])),
    '',
    `## Promises no car kept: ${unanswered.length} stop-minutes in service hours with no later arrival in the log`,
    '',
    `| Predictor | ${SHUTTLE_BANDS.join(' | ')} |`,
    `| --- |${SHUTTLE_BANDS.map(() => ' --: |').join('')}`,
    ...results.map(({ name, estimator }) => {
      const counts = promised(run, estimator);
      return `| ${name} | ${SHUTTLE_BANDS.map((band) => counts.get(band) ?? 0).join(' | ')} |`;
    }),
    '',
    ...[primary, positions].flatMap((result) => (result === undefined ? [] : breakdown(result))),
  ];
}

function summaries({ results }: Replay): object[] {
  return results.map(({ name, leads, grid }) => ({
    name,
    leads: summarise(leads),
    grid: summarise(grid),
    byLead: Object.fromEntries(LEADS_MINUTES.map((lead) => [lead, summarise(byLead(leads, lead))])),
    byBand: Object.fromEntries(
      SHUTTLE_BANDS.map((band) => [band, summarise(leads.filter((one) => one.band === band))]),
    ),
  }));
}

test('the shuttle arrival estimate over one logged day', () => {
  const date = process.env.SHUTTLE_ARRIVAL_DAY ?? DEVELOPMENT_DAY;
  const thresholds = thresholdsSchema.parse(parse(readFileSync(new URL('thresholds.yaml', HERE), 'utf8')));
  if (date !== DEVELOPMENT_DAY && thresholds.status !== 'declared') {
    throw new Error(`${date} is held out until eval/shuttle-arrival/thresholds.yaml is declared`);
  }
  const run = replay(date);
  const at = new Date().toISOString();
  const commitId = commit();
  const lines = report(run, `Run ${at} at commit ${commitId}. Thresholds: ${thresholds.status}.`);
  mkdirSync(new URL('results/', HERE), { recursive: true });
  const base = new URL(`results/${date}-${commitId}`, HERE);
  writeFileSync(`${base.pathname}.md`, `${lines.join('\n')}\n`);
  writeFileSync(
    `${base.pathname}.json`,
    `${JSON.stringify({ date, commit: commitId, at, summaries: summaries(run) }, null, 2)}\n`,
  );
  console.log(lines.join('\n'));
  expect(run.results[0]?.leads.length).toBeGreaterThan(0);
});
