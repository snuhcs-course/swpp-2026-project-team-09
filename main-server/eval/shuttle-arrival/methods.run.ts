/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import {
  fallbackRideSeconds,
  fallbackWaitSeconds,
  SHUTTLE_BANDS,
  SHUTTLE_STOP_COUNT,
  type ShuttleBand,
} from '../../src/shuttle/shuttle-timing.js';
import { bandOf } from '../../scripts/shuttle/clock.ts';
import { type CleanedDay, cleanDay } from '../../scripts/shuttle/departures.ts';
import { loadDays } from '../../scripts/shuttle/sets.ts';
import { deriveTiming, waitCells } from '../../scripts/shuttle/timing.ts';
import {
  arrivalsByStop,
  type Estimator,
  leadAsks,
  LEADS_MINUTES,
  productEstimator,
  type Scored,
  scoreAsks,
  standingSince,
} from './arrival.ts';
import { dwellByStop, methodEstimator, quantileRides, type Rides } from './methods.ts';

// `pnpm eval:shuttle-methods`: ways to estimate the next arrival compared on the development day 2026-11-02 alone,
// and the waits the day shows against the fallback's 210 s and 600 s. It never reads 2026-11-03. Every figure is
// in-sample: the rides, dwells and samples all come from this one day.

const DAY = '2026-11-02';
const HERE = new URL('./', import.meta.url);
const SECOND = 1000;

function readGzip(name: string): string {
  return gunzipSync(readFileSync(new URL(`../shuttle-days/${name}`, HERE))).toString();
}

const git = (...args: string[]): string => execFileSync('git', args, { encoding: 'utf8' }).trim();

function commit(): string {
  const changed = git('status', '--porcelain', '--untracked-files=no') !== '';
  return `${git('rev-parse', '--short', 'HEAD')}${changed ? '-dirty' : ''}`;
}

const percent = (share: number): string => (Number.isNaN(share) ? '–' : `${(share * 100).toFixed(1)}%`);

const shareOf = (scored: readonly Scored[], holds: (error: number) => boolean): number =>
  scored.filter(({ error }) => holds(error)).length / scored.length;

// [name, needs state the server does not keep, estimator]
function methods(day: CleanedDay): [string, string, Estimator][] {
  const timing = deriveTiming([day]);
  const median: Rides = (from, to, band) => timing.rides[from]?.[to]?.[band] ?? fallbackRideSeconds(from, to);
  const dwell = dwellByStop(day);
  const q25 = quantileRides(day, 0.25);
  const q40 = quantileRides(day, 0.4);
  const base = { rides: median, fromArrival: false, dwell: null, parkedAfterMinutes: null };
  return [
    [
      '(a) before P04-100: shuttleTrip, median ride from now',
      'no',
      productEstimator({ days: timing.days, waits: {}, rides: timing.rides }),
    ],
    ['(a′) the same, rebuilt here (check: equals a)', 'no', methodEstimator(base)],
    ['(c) ride from now, the 25th-percentile ride', 'no', methodEstimator({ ...base, rides: q25 })],
    [
      '(P04-100) shuttleTrip, 25th-percentile ride from now; what it does when no first sight is known (check: equals c)',
      'no',
      productEstimator({ days: timing.days, waits: {}, rides: timing.rides, arrivalRides: timing.arrivalRides }),
    ],
    ['(b) median ride from the car’s first set at its stop', 'yes', methodEstimator({ ...base, fromArrival: true })],
    [
      '(b + dwell) as b, no earlier than now + ride − usual dwell',
      'yes',
      methodEstimator({ ...base, fromArrival: true, dwell }),
    ],
    [
      '(b + dwell + parked) as above, a car standing ≥ 10 min at 정문/38동/신소재 left out',
      'yes',
      methodEstimator({ ...base, fromArrival: true, dwell, parkedAfterMinutes: 10 }),
    ],
    [
      '(b + dwell + parked, 40th pct) as above, 40th-percentile rides',
      'yes',
      methodEstimator({ rides: q40, fromArrival: true, dwell, parkedAfterMinutes: 10 }),
    ],
    [
      '(b + dwell + parked, 25th pct) as above, 25th-percentile rides',
      'yes',
      methodEstimator({ rides: q25, fromArrival: true, dwell, parkedAfterMinutes: 10 }),
    ],
    [
      '(P04-101, shipped) shuttleTrip with each car’s first sight at its stop (check: equals b + dwell + parked)',
      'kept in Redis',
      productEstimator({ ...timing, waits: {} }, { firstSeen: true }),
    ],
  ];
}

function methodRow(name: string, state: string, scored: readonly Scored[]): string {
  const byLead = (lead: number): Scored[] => scored.filter((one) => one.lead === lead);
  const cells = LEADS_MINUTES.flatMap((lead) => {
    const subset = byLead(lead);
    return [
      percent(shareOf(subset, (error) => Math.abs(error) <= 120)),
      `**${percent(shareOf(subset, (error) => error > 60))}**`,
    ];
  });
  const mae = scored.reduce((sum, { error }) => sum + Math.abs(error), 0) / scored.length;
  return `| ${name} | ${state} | ${cells.join(' | ')} | ${mae.toFixed(0)} | ${[1, 2, 3, 5].map((minutes) => percent(shareOf(scored, (error) => Math.abs(error) <= minutes * 60))).join(' | ')} | **${percent(shareOf(scored, (error) => error > 60))}** | ${percent(shareOf(scored, (error) => error < -60))} |`;
}

// Looser than R11: every gap between two arrivals at a stop, banded by its start, with no drop rule.
function rawWaits(day: CleanedDay): (band: ShuttleBand) => string {
  const gaps = arrivalsByStop(day).flatMap((visits) =>
    visits.slice(1).map(({ arrives }, index) => ({
      start: visits[index]?.arrives ?? arrives,
      seconds: (arrives - (visits[index]?.arrives ?? arrives)) / SECOND,
    })),
  );
  return (band: ShuttleBand): string => {
    const list = gaps.filter(({ start }) => bandOf(start) === band).map(({ seconds }) => seconds);
    const total = list.reduce((sum, value) => sum + value, 0);
    return list.length < 10
      ? 'no car moved'
      : (list.reduce((sum, value) => sum + value ** 2, 0) / (2 * total)).toFixed(0);
  };
}

function waitLines(day: CleanedDay): string[] {
  const rawWait = rawWaits(day);
  const cells = waitCells([day]);
  const bandMean = (band: ShuttleBand): number => {
    const inBand = cells.filter((cell) => cell.band === band && cell.keptSeconds > 0);
    const kept = inBand.reduce((sum, cell) => sum + cell.keptSeconds, 0);
    return kept === 0 ? Number.NaN : inBand.reduce((sum, cell) => sum + cell.waitSeconds * cell.keptSeconds, 0) / kept;
  };
  const headways = day.headways.filter(({ droppedFor }) => droppedFor === null);
  const headwayMedian = (band: ShuttleBand): number => {
    const list = headways
      .filter(({ start }) => bandOf(start) === band)
      .map(({ start, end }) => (end - start) / SECOND)
      .toSorted((a, b) => a - b);
    return list[Math.floor(list.length / 2)] ?? Number.NaN;
  };
  const cell = (stop: number, band: ShuttleBand): string => {
    const found = cells.find((one) => one.stop === stop && one.band === band);
    return found === undefined || found.keptSeconds === 0 ? '–' : found.waitSeconds.toFixed(0);
  };
  return [
    `## Waits on ${DAY} against the fallback`,
    '',
    'Average wait of a rider who comes at a random moment, Σh² / (2Σh), in seconds. R11 keeps only headways the cleaning trusts: on this day it drops all of 08–11, where cars came into service mid-morning (R9, "first seen mid-day"). The looser column takes every gap between two arrivals at a stop.',
    '',
    '| Band | fallback | observed, R11 kept headways | observed, all arrival gaps (no drop rule) | median kept headway | headways kept |',
    '| --- | --: | --: | --: | --: | --: |',
    ...SHUTTLE_BANDS.map(
      (band) =>
        `| ${band} | ${fallbackWaitSeconds(band)} | ${Number.isNaN(bandMean(band)) || Number.isNaN(headwayMedian(band)) ? '–' : bandMean(band).toFixed(0)} | ${rawWait(band)} | ${Number.isNaN(headwayMedian(band)) ? '–' : headwayMedian(band).toFixed(0)} | ${headways.filter(({ start }) => bandOf(start) === band).length} |`,
    ),
    '',
    `| Stop | ${SHUTTLE_BANDS.join(' | ')} |`,
    `| --: |${SHUTTLE_BANDS.map(() => ' --: |').join('')}`,
    ...Array.from(
      { length: SHUTTLE_STOP_COUNT },
      (_, stop) => `| ${stop} | ${SHUTTLE_BANDS.map((band) => cell(stop, band)).join(' | ')} |`,
    ),
    '',
  ];
}

test('the arrival methods and the waits on the development day', () => {
  const [day] = loadDays([{ csv: readGzip(`${DAY}.csv.gz`), setLog: readGzip(`${DAY}.sets.csv.gz`) }]).days;
  if (day?.date !== DAY) {
    throw new Error(`No logged day ${DAY}`);
  }
  const cleaned = cleanDay(day);
  const sets = new Map(day.sets.map((set) => [set.at, set]));
  const asks = leadAsks(
    cleaned,
    day.sets.map(({ at }) => at),
  );
  const since = standingSince(day.sets);
  const run = commit();
  const lines = [
    `# Shuttle arrival methods and waits, ${DAY}`,
    '',
    `Run ${new Date().toISOString()} at commit ${run}. ${asks.length} lead samples, 08–19. In-sample: rides, dwells and samples all come from ${DAY}; 2026-11-03 was not read.`,
    '',
    'Early = the car came more than a minute before the time said (a User who comes then misses it). Late = more than a minute after. "New state": whether the method needs, per car, when it was first seen at its stop; since P04 ticket 101 the server keeps it in Redis beside the latest set. Rows named after a ticket run the product\'s own `shuttleTrip`; the lettered rows are this file\'s rebuilds.',
    '',
    '| Method | new state | 10 min: ±2 | 10 min: early | 5 min: ±2 | 5 min: early | 2 min: ±2 | 2 min: early | all: MAE s | ±1 | ±2 | ±3 | ±5 | all: early | all: late |',
    '| --- | --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |',
    ...methods(cleaned).map(([name, state, estimator]) =>
      methodRow(name, state, scoreAsks(asks, sets, since, estimator)),
    ),
    '',
    `Usual dwell per stop (median, seconds, stops 0–13): ${dwellByStop(cleaned)
      .map((seconds) => seconds.toFixed(0))
      .join(', ')}.`,
    '',
    ...waitLines(cleaned),
  ];
  mkdirSync(new URL('results/', HERE), { recursive: true });
  writeFileSync(new URL(`results/methods-${DAY}-${run}.md`, HERE), `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
  expect(asks.length).toBeGreaterThan(0);
});
