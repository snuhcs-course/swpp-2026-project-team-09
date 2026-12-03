/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  added,
  type Cells,
  type Consistency,
  consistencyOf,
  type Counts,
  countsOf,
  macro,
  NO_COUNTS,
  type Score,
  scoreOf,
  shownBy,
  wilson,
} from './score.ts';

// The run's report (README.md, Reading the report): per method, the score of the list topics and of the free words
// over the events, the 파티 and both, pooled over its runs, with intervals; how steady its answers are over the runs;
// each interest's score and balance; what each call costs; and, for a scored method, the trade-off of its threshold.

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
}

export interface ReportInput {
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

const GRIDS: Record<string, readonly number[]> = {
  score: [10, 20, 30, 40, 50, 60, 70, 80, 90],
  embed: [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6],
};

type Kind = 'topics' | 'words';
type Group = 'events' | '파티' | 'all';

interface Pooled {
  counts: Counts;
  runs: number;
  score: Score;
  macroPrecision: number | null;
  macroRecall: number | null;
}

// The counts of all runs together; the score is theirs, and the interval is drawn on one run's worth of cells.
function pooled(cells: Cells, items: readonly string[], interests: readonly string[], runs: MethodRun[]): Pooled {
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

function shown(value: number | null): string {
  return value === null ? '–' : value.toFixed(2);
}

// "0.81 [0.70, 0.89] N=60": the estimate, its 95% interval and the cells it rests on, per run.
function estimate(successes: number, n: number, runs: number): string {
  if (n === 0) {
    return '–';
  }
  const perRun = Math.round(n / runs);
  const interval = wilson(Math.round(successes / runs), perRun);
  return `${(successes / n).toFixed(2)} [${shown(interval?.[0] ?? null)}, ${shown(interval?.[1] ?? null)}] N=${perRun}`;
}

function precisionText({ counts, runs }: Pooled): string {
  return estimate(counts.shownFit, counts.shownFit + counts.shownNotFit, runs);
}

function recallText({ counts, runs }: Pooled): string {
  return estimate(counts.shownFit, counts.shownFit + counts.notShownFit, runs);
}

interface Row {
  method: string;
  kind: Kind;
  group: Group;
  pooled: Pooled;
}

function rowsOf(input: ReportInput, methods: Method[]): Row[] {
  const { cells, events, parties, topics, words } = input;
  const groups: [Group, string[]][] = [
    ['events', events],
    ['파티', parties],
    ['all', [...events, ...parties]],
  ];
  const kinds: [Kind, string[]][] = [
    ['topics', topics],
    ['words', words],
  ];
  return methods.flatMap(({ method, runs }) =>
    kinds.flatMap(([kind, interests]) =>
      groups.map(([group, items]) => ({ method, kind, group, pooled: pooled(cells, items, interests, runs) })),
    ),
  );
}

function overallLines(rows: Row[]): string[] {
  return [
    '## Overall: pooled over the runs (estimate [95% interval] N cells per run)',
    '',
    '| Method | Interests | Items | Precision | Recall | Macro P | Macro R | Unclear left out |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(({ method, kind, group, pooled: score }) => {
      const unclear = (score.counts.unclearShown + score.counts.unclearNotShown) / score.runs;
      return `| ${method} | ${kind} | ${group} | ${precisionText(score)} | ${recallText(score)} | ${shown(score.macroPrecision)} | ${shown(score.macroRecall)} | ${unclear} |`;
    }),
  ];
}

function thresholdLines(rows: Row[], thresholds: Threshold[]): string[] {
  return [
    '## Against the proposed thresholds (all items, pooled)',
    '',
    '| Method | Metric | Interests | Value | Floor | Target |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows
      .filter(({ group }) => group === 'all')
      .flatMap(({ method, kind, pooled: score }) =>
        thresholds
          .filter(({ interests }) => interests === kind)
          .map(({ metric, floor, target }) => {
            const value = score.score[metric];
            const mark =
              value === null ? '' : value >= target ? ' (target)' : value >= floor ? ' (floor)' : ' (below floor)';
            return `| ${method} | ${metric} | ${kind} | ${shown(value)}${mark} | ${floor} | ${target} |`;
          }),
      ),
  ];
}

function sameSets(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((value) => b.includes(value));
}

function sameInAllRuns(values: readonly (readonly string[])[]): boolean {
  const [first = []] = values;
  return values.every((value) => sameSets(value, first));
}

interface Steadiness {
  method: string;
  runs: number;
  all: Consistency;
  fits: Consistency;
  notFits: Consistency;
  sameShown: number;
  sameTopics: number | null;
}

function steadinessOf(input: ReportInput, { method, runs }: Method): Steadiness {
  const { cells, events, parties, topics, words } = input;
  const items = [...events, ...parties];
  const interests = [...topics, ...words];
  const shownFns = runs.map((run) => (interest: string) => shownOf(run, interest));
  const shownSet = (run: MethodRun, id: string): string[] =>
    interests.filter((interest) => shownOf(run, interest).has(id));
  const share = (test: (id: string) => boolean): number => items.filter((id) => test(id)).length / items.length;
  const topicRuns = runs.every(({ itemTopics }) => itemTopics !== null);
  return {
    method,
    runs: runs.length,
    all: consistencyOf(cells, items, interests, shownFns, null),
    fits: consistencyOf(cells, items, interests, shownFns, 'fits'),
    notFits: consistencyOf(cells, items, interests, shownFns, 'does not fit'),
    sameShown: share((id) => sameInAllRuns(runs.map((run) => shownSet(run, id)))),
    sameTopics: topicRuns ? share((id) => sameInAllRuns(runs.map((run) => run.itemTopics?.get(id) ?? []))) : null,
  };
}

function steadinessLines(steadiness: Steadiness[]): string[] {
  const triple = ({ p, passAtK, passHatK }: Consistency): string =>
    `${shown(p)} / ${shown(passAtK)} / ${shown(passHatK)}`;
  return [
    '## Steadiness over the runs (p / pass@k / pass^k per cell; posts whose answer is the same in every run)',
    '',
    '| Method | k | All cells | Cells that fit | Cells that do not | Posts shown alike | Posts with the same topics |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...steadiness.map(
      ({ method, runs, all, fits, notFits, sameShown, sameTopics }) =>
        `| ${method} | ${runs} | ${triple(all)} (N=${all.cells}) | ${triple(fits)} (N=${fits.cells}) | ${triple(notFits)} (N=${notFits.cells}) | ${shown(sameShown)} | ${shown(sameTopics)} |`,
    ),
  ];
}

function perInterestLines(input: ReportInput, methods: Method[]): string[] {
  const { cells, events, parties, topics, words } = input;
  const items = [...events, ...parties];
  const count = (interest: string, verdict: string): number =>
    items.filter((id) => cells.get(id)?.get(interest) === verdict).length;
  return [
    '## Each interest: balance of the cells, and precision / recall pooled over the runs',
    '',
    `| Interest | Fit | Do not fit | Unclear | ${methods.map(({ method }) => method).join(' | ')} |`,
    `| --- | --- | --- | --- |${methods.map(() => ' --- |').join('')}`,
    ...[...topics, ...words].map((interest) => {
      const scores = methods.map(({ runs }) => {
        const { score } = pooled(cells, items, [interest], runs);
        return `${shown(score.precision)} / ${shown(score.recall)}`;
      });
      return `| ${interest} | ${count(interest, 'fits')} | ${count(interest, 'does not fit')} | ${count(interest, 'unclear')} | ${scores.join(' | ')} |`;
    }),
  ];
}

function efficiencyLines(methods: { method: string; efficiency: Efficiency | null }[]): string[] {
  const number = (value: number | null): string => (value === null ? '–' : value.toFixed(0));
  return [
    '## Efficiency (every saved call; tokens and times per item reading)',
    '',
    '| Method | Calls | Failed | USD | Input tokens | Output tokens | Calls with tokens | p50 ms | p95 ms |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...methods.flatMap(({ method, efficiency }) =>
      efficiency === null
        ? []
        : [
            `| ${method} | ${efficiency.calls} | ${efficiency.failures} | ${efficiency.costUsd.toFixed(4)} | ${number(efficiency.inputTokensPerItem)} | ${number(efficiency.outputTokensPerItem)} | ${efficiency.tokensCounted} | ${number(efficiency.p50Ms)} | ${number(efficiency.p95Ms)} |`,
          ],
    ),
  ];
}

function wordTopicsLines(methods: Method[], words: string[]): string[] {
  const topical = methods.filter(({ runs }) => runs.every(({ interestTopics }) => interestTopics !== null));
  const header = topical.flatMap(({ method, runs }) => runs.map((_, index) => `${method} ${index + 1}`));
  return [
    '## The topics each run gave the free words',
    '',
    `| Word | ${header.join(' | ')} |`,
    `| --- |${header.map(() => ' --- |').join('')}`,
    ...words.map((word) => {
      const given = topical.flatMap(({ runs }) => runs.map((run) => (run.interestTopics?.get(word) ?? []).join(', ')));
      return `| ${word} | ${given.join(' | ')} |`;
    }),
  ];
}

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

function sweepOf(input: ReportInput, scored: ScoredMethod): SweepRow[] {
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

function sweepLines(scored: ScoredMethod, rows: SweepRow[]): string[] {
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

function chosenMethods(sweeps: { scored: ScoredMethod; rows: SweepRow[] }[]): Method[] {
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

export function report(input: ReportInput): { markdown: string; json: unknown } {
  const { cells, events, parties, topics, thresholds, meta } = input;
  const sweeps = input.scored.map((scored) => ({ scored, rows: sweepOf(input, scored) }));
  const methods = [...input.methods, ...chosenMethods(sweeps)];
  const rows = rowsOf(input, methods);
  const steadiness = methods.filter(({ runs }) => runs.length > 1).map((method) => steadinessOf(input, method));
  const noTopicFits = (items: string[]): number =>
    items.filter((id) => topics.every((topic) => cells.get(id)?.get(topic) !== 'fits')).length;
  const lines = [
    '# Interest fit: development parts',
    '',
    ...Object.entries(meta).map(
      ([key, value]) => `- ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
    ),
    '',
    `Items: ${events.length} events, ${parties.length} 파티. Items no list topic fits in the gold: ${noTopicFits(events)} events, ${noTopicFits(parties)} 파티.`,
    '',
    ...overallLines(rows),
    '',
    ...thresholdLines(rows, thresholds),
    '',
    ...steadinessLines(steadiness),
    '',
    ...perInterestLines(input, methods),
    '',
    ...efficiencyLines([...input.methods, ...input.scored]),
    '',
    ...wordTopicsLines(input.methods, input.words),
    ...sweeps.flatMap(({ scored, rows: sweep }) => ['', ...sweepLines(scored, sweep)]),
  ];
  const json = {
    meta,
    rows: rows.map(({ method, kind, group, pooled: score }) => ({ method, kind, group, ...score })),
    steadiness,
    sweeps: sweeps.map(({ scored, rows: sweep }) => ({ method: scored.method, unit: scored.unit, rows: sweep })),
    efficiency: [...input.methods, ...input.scored].map(({ method, efficiency }) => ({ method, efficiency })),
  };
  return { markdown: `${lines.join('\n')}\n`, json };
}
