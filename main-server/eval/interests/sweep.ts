/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Score } from './score.ts';
import {
  atThreshold,
  EVENTS_PER_WEEK,
  GRIDS,
  type Method,
  pooled,
  type ReportInput,
  type ScoredMethod,
  shown,
  shownOf,
} from './runs.ts';

// A scored method's trade-off by threshold, and the threshold chosen on the development parts (the best F1).

interface SweepRow {
  threshold: number;
  all: Score;
  topics: Score;
  words: Score;
  // Events shown a week for one interest, the mean over the interests and the runs.
  eventsPerWeek: number;
  partiesPerTen: number;
}

function f1({ precision, recall }: Score): number {
  return precision === null || recall === null || precision + recall === 0
    ? 0
    : (2 * precision * recall) / (precision + recall);
}

export function sweepOf(input: ReportInput, scored: ScoredMethod): SweepRow[] {
  const { cells, events, parties, topics, words } = input;
  const items = [...events, ...parties];
  const interests = [...topics, ...words];
  return (GRIDS[scored.method] ?? []).map((threshold) => {
    const runs = scored.runs.map((scores) => atThreshold(scores, threshold));
    const shownIn = (part: readonly string[]): number =>
      runs.reduce(
        (total, run) =>
          total +
          interests.reduce((sum, interest) => sum + part.filter((id) => shownOf(run, interest).has(id)).length, 0),
        0,
      ) /
      (interests.length * runs.length);
    return {
      threshold,
      all: pooled(cells, items, interests, runs).score,
      topics: pooled(cells, items, topics, runs).score,
      words: pooled(cells, items, words, runs).score,
      eventsPerWeek: (shownIn(events) / events.length) * EVENTS_PER_WEEK,
      partiesPerTen: (shownIn(parties) / parties.length) * 10,
    };
  });
}

// The threshold with the best F1 over all interests and items of the development parts.
export function chosenThreshold(rows: readonly { threshold: number; all: Score }[]): number | null {
  let best: { threshold: number; all: Score } | null = null;
  for (const row of rows) {
    if (best === null || f1(row.all) > f1(best.all)) {
      best = row;
    }
  }
  return best?.threshold ?? null;
}

export function sweepLines(scored: ScoredMethod, rows: SweepRow[]): string[] {
  return [
    `## ${scored.method}: ${scored.unit}, by threshold (pooled over ${scored.runs.length} run(s), all items)`,
    '',
    '| Threshold | Precision | Recall | Topics P / R | Words P / R | Events shown a week, one interest | 파티 shown of 10 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(
      ({ threshold, all, topics, words, eventsPerWeek, partiesPerTen }) =>
        `| ${threshold} | ${shown(all.precision)} | ${shown(all.recall)} | ${shown(topics.precision)} / ${shown(topics.recall)} | ${shown(words.precision)} / ${shown(words.recall)} | ${eventsPerWeek.toFixed(1)} | ${partiesPerTen.toFixed(1)} |`,
    ),
    '',
    `Chosen on the development parts (best F1): ${chosenThreshold(rows) ?? '–'}.`,
  ];
}

export function chosenMethods(sweeps: { scored: ScoredMethod; rows: SweepRow[] }[]): Method[] {
  return sweeps.flatMap(({ scored, rows }) => {
    const threshold = chosenThreshold(rows);
    return threshold === null
      ? []
      : [
          {
            method: `${scored.method} ≥ ${threshold}`,
            runs: scored.runs.map((scores) => atThreshold(scores, threshold)),
            efficiency: scored.efficiency,
          },
        ];
  });
}
