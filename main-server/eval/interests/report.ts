/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Consistency, consistencyOf } from './score.ts';
import {
  type Efficiency,
  type Group,
  type Kind,
  type Method,
  type MethodRun,
  pooled,
  type Pooled,
  precisionText,
  recallText,
  type ReportInput,
  shown,
  shownOf,
  type Threshold,
} from './runs.ts';
import { chosenMethods, sweepLines, sweepOf } from './sweep.ts';

export { type Efficiency, type Method, type ScoredMethod, shownOf } from './runs.ts';

// The run's report (README.md, Reading the report): per method, the score of the list topics and of the free words
// over the events, the 파티 and both, pooled over its runs, with intervals; how steady its answers are over the runs;
// each interest's score and balance; what each call costs; and, for a scored method, the trade-off of its threshold.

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
    '## Against the thresholds (all items, pooled)',
    '',
    '| Method | Metric | Interests | Value | Floor | Target |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows
      .filter(({ group }) => group === 'all')
      .flatMap(({ method, kind, pooled: score }) =>
        thresholds
          .filter(({ interests }) => interests === kind)
          .map(({ metric, floor, target, exempt }) => {
            const value = score.score[metric];
            const held = !(exempt ?? []).includes(method.split(' ')[0] ?? method);
            const mark =
              value === null ? '' : value >= target ? ' (target)' : value >= floor ? ' (floor)' : ' (below floor)';
            return `| ${method} | ${metric} | ${kind} | ${shown(value)}${mark}${held ? '' : ' (not held to it)'} | ${floor} | ${target} |`;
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
  const shownFns = runs.map(
    (run) =>
      (interest: string): Set<string> =>
        shownOf(run, interest),
  );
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

function triple({ p, passAtK, passHatK }: Consistency): string {
  return `${shown(p)} / ${shown(passAtK)} / ${shown(passHatK)}`;
}

function steadinessLines(steadiness: Steadiness[]): string[] {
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

function whole(value: number | null): string {
  return value === null ? '–' : value.toFixed(0);
}

function efficiencyLines(methods: { method: string; efficiency: Efficiency | null }[]): string[] {
  return [
    '## Efficiency (every saved call; tokens and times per item reading)',
    '',
    '| Method | Calls | Failed | USD | Input tokens | Output tokens | Calls with tokens | p50 ms | p95 ms |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...methods.flatMap(({ method, efficiency }) =>
      efficiency === null
        ? []
        : [
            `| ${method} | ${efficiency.calls} | ${efficiency.failures} | ${efficiency.costUsd.toFixed(4)} | ${whole(efficiency.inputTokensPerItem)} | ${whole(efficiency.outputTokensPerItem)} | ${efficiency.tokensCounted} | ${whole(efficiency.p50Ms)} | ${whole(efficiency.p95Ms)} |`,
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

export function report(input: ReportInput): { markdown: string; json: unknown } {
  const { cells, events, parties, topics, thresholds, meta, part } = input;
  const sweeps = input.scored.map((scored) => ({ scored, rows: sweepOf(input, scored) }));
  const methods = [...input.methods, ...chosenMethods(sweeps)];
  const rows = rowsOf(input, methods);
  const steadiness = methods.filter(({ runs }) => runs.length > 1).map((method) => steadinessOf(input, method));
  const noTopicFits = (items: string[]): number =>
    items.filter((id) => topics.every((topic) => cells.get(id)?.get(topic) !== 'fits')).length;
  const lines = [
    `# Interest fit: ${part} parts`,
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
    rows: rows.map(({ method, kind, group, pooled: score }) => ({ method, kind, group, pooled: score })),
    steadiness,
    sweeps: sweeps.map(({ scored, rows: sweep }) => ({ method: scored.method, unit: scored.unit, rows: sweep })),
    efficiency: [...input.methods, ...input.scored].map(({ method, efficiency }) => ({ method, efficiency })),
  };
  return { markdown: `${lines.join('\n')}\n`, json };
}
