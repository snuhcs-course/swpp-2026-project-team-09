/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  added,
  type Cells,
  type Counts,
  countsOf,
  macro,
  NO_COUNTS,
  type Score,
  scoreOf,
  shownBy,
  wilson,
} from './score.ts';

// What the report and the threshold sweep share: a method's runs, how an interest's shown items are read from a run,
// and the counts of several runs pooled.

// One run of a method: topics matched by an equal topic, or the interests judged to fit each item.
export interface MethodRun {
  itemTopics: ReadonlyMap<string, readonly string[]> | null;
  interestTopics: ReadonlyMap<string, readonly string[]> | null;
  judged: ReadonlyMap<string, ReadonlySet<string>> | null;
}

export interface Efficiency {
  calls: number;
  failures: number;
  costUsd: number;
  inputTokensPerItem: number | null;
  outputTokensPerItem: number | null;
  tokensCounted: number;
  p50Ms: number | null;
  p95Ms: number | null;
}

export interface Method {
  method: string;
  runs: MethodRun[];
  efficiency: Efficiency | null;
}

// A method that scores every pair: matched when the score reaches a threshold, chosen on the development parts.
export interface ScoredMethod {
  method: string;
  unit: string;
  runs: ReadonlyMap<string, ReadonlyMap<string, number>>[];
  efficiency: Efficiency;
}

export interface Threshold {
  metric: 'precision' | 'recall';
  interests: 'topics' | 'words';
  floor: number;
  target: number;
  exempt?: string[];
}

export interface ReportInput {
  part: 'development' | 'held-out';
  methods: Method[];
  scored: ScoredMethod[];
  cells: Cells;
  events: string[];
  parties: string[];
  topics: string[];
  words: string[];
  thresholds: Threshold[];
  meta: Record<string, unknown>;
}

export function shownOf(run: MethodRun, interest: string): Set<string> {
  if (run.judged !== null) {
    return new Set([...run.judged].filter(([, fits]) => fits.has(interest)).map(([id]) => id));
  }
  if (run.itemTopics === null || run.interestTopics === null) {
    throw new Error('A run gives neither topics nor judgements');
  }
  return shownBy(run.itemTopics, run.interestTopics.get(interest) ?? []);
}

export function atThreshold(scores: ReadonlyMap<string, ReadonlyMap<string, number>>, threshold: number): MethodRun {
  const judged = new Map(
    [...scores].map(([id, byInterest]) => [
      id,
      new Set([...byInterest].filter(([, value]) => value >= threshold).map(([interest]) => interest)),
    ]),
  );
  return { itemTopics: null, interestTopics: null, judged };
}

// Events a week on the sources' volume: SNU Now listed 243 posts, nine in ten of them events, over about six weeks;
// extra.snu had 48 new programmes in about five (eval/collection/SET-C.md, The posts). README.md, The volume.
export const EVENTS_PER_WEEK = 50;

export const GRIDS: Record<string, readonly number[]> = {
  score: [10, 20, 30, 40, 50, 60, 70, 80, 90],
  embed: [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6],
};

export type Kind = 'topics' | 'words';
export type Group = 'events' | '파티' | 'all';

export interface Pooled {
  counts: Counts;
  runs: number;
  score: Score;
  macroPrecision: number | null;
  macroRecall: number | null;
}

// The counts of all runs together; the score is theirs, and the interval is drawn on one run's worth of cells.
export function pooled(
  cells: Cells,
  items: readonly string[],
  interests: readonly string[],
  runs: MethodRun[],
): Pooled {
  const each = interests.map((interest) =>
    runs
      .map((run) => countsOf(cells, items, interest, shownOf(run, interest)))
      .reduce((sum, counts) => added(sum, counts), NO_COUNTS),
  );
  const scores = each.map((counts) => scoreOf(counts));
  const counts = each.reduce((sum, interest) => added(sum, interest), NO_COUNTS);
  return {
    counts,
    runs: runs.length,
    score: scoreOf(counts),
    macroPrecision: macro(scores.map(({ precision }) => precision)).mean,
    macroRecall: macro(scores.map(({ recall }) => recall)).mean,
  };
}

export function shown(value: number | null): string {
  return value === null ? '–' : value.toFixed(2);
}

// "0.81 [0.70, 0.89] N=60": the estimate, its 95% interval and the cells it rests on, per run.
export function estimate(successes: number, n: number, runs: number): string {
  if (n === 0) {
    return '–';
  }
  const perRun = Math.round(n / runs);
  const interval = wilson(Math.round(successes / runs), perRun);
  return `${(successes / n).toFixed(2)} [${shown(interval?.[0] ?? null)}, ${shown(interval?.[1] ?? null)}] N=${perRun}`;
}

export function precisionText({ counts, runs }: Pooled): string {
  return estimate(counts.shownFit, counts.shownFit + counts.shownNotFit, runs);
}

export function recallText({ counts, runs }: Pooled): string {
  return estimate(counts.shownFit, counts.shownFit + counts.notShownFit, runs);
}
