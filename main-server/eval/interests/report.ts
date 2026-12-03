/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { added, type Cells, countsOf, macro, NO_COUNTS, type Score, scoreOf, shownBy } from './score.ts';

// The run's report: per method, the score of the list topics and of the free words over the events, the 파티 and both,
// each interest's own score, and the topics each method gave the free words.

export interface MethodResult {
  method: string;
  // For a method that gives topics: the items' topics and the interests' topics, matched by an equal topic.
  itemTopics: ReadonlyMap<string, readonly string[]> | null;
  interestTopics: ReadonlyMap<string, readonly string[]> | null;
  // For a method that judges each pair: the interests judged to fit, by item.
  judged: ReadonlyMap<string, ReadonlySet<string>> | null;
}

export interface Threshold {
  metric: 'precision' | 'recall';
  interests: 'topics' | 'words';
  floor: number;
  target: number;
}

export interface ReportInput {
  results: MethodResult[];
  cells: Cells;
  events: string[];
  parties: string[];
  topics: string[];
  words: string[];
  thresholds: Threshold[];
  meta: Record<string, unknown>;
}

export function shownOf(result: MethodResult, interest: string): Set<string> {
  if (result.judged !== null) {
    return new Set([...result.judged].filter(([, fits]) => fits.has(interest)).map(([id]) => id));
  }
  if (result.itemTopics === null || result.interestTopics === null) {
    throw new Error(`${result.method} gives neither topics nor judgements`);
  }
  return shownBy(result.itemTopics, result.interestTopics.get(interest) ?? []);
}

interface GroupScore extends Score {
  macroPrecision: number | null;
  macroRecall: number | null;
}

interface Row {
  method: string;
  kind: Threshold['interests'];
  group: 'events' | '파티' | 'all';
  score: GroupScore;
}

function groupScore(
  cells: Cells,
  items: readonly string[],
  interests: readonly string[],
  result: MethodResult,
): GroupScore {
  const each = interests.map((interest) => scoreOf(countsOf(cells, items, interest, shownOf(result, interest))));
  return {
    ...scoreOf(each.map(({ counts }) => counts).reduce((sum, counts) => added(sum, counts), NO_COUNTS)),
    macroPrecision: macro(each.map(({ precision }) => precision)).mean,
    macroRecall: macro(each.map(({ recall }) => recall)).mean,
  };
}

function rowsOf({ results, cells, events, parties, topics, words }: ReportInput): Row[] {
  const groups = [
    ['events', events],
    ['파티', parties],
    ['all', [...events, ...parties]],
  ] as const;
  const kinds = [
    ['topics', topics],
    ['words', words],
  ] as const;
  return results.flatMap((result) =>
    kinds.flatMap(([kind, interests]) =>
      groups.map(([group, items]) => ({
        method: result.method,
        kind,
        group,
        score: groupScore(cells, items, interests, result),
      })),
    ),
  );
}

function shown(value: number | null): string {
  return value === null ? '–' : value.toFixed(2);
}

function overallLines(rows: Row[]): string[] {
  return [
    '## Overall (micro: all cells of the group together; macro: the mean over interests)',
    '',
    '| Method | Interests | Items | Precision | Recall | Macro P | Macro R | Shown fit | Shown not fit | Fit not shown | Unclear left out |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(({ method, kind, group, score }) => {
      const { counts } = score;
      const unclear = counts.unclearShown + counts.unclearNotShown;
      return `| ${method} | ${kind} | ${group} | ${shown(score.precision)} | ${shown(score.recall)} | ${shown(score.macroPrecision)} | ${shown(score.macroRecall)} | ${counts.shownFit} | ${counts.shownNotFit} | ${counts.notShownFit} | ${unclear} |`;
    }),
  ];
}

function thresholdLines(rows: Row[], thresholds: Threshold[]): string[] {
  const all = rows.filter(({ group }) => group === 'all');
  return [
    '## Against the proposed thresholds (micro, all items)',
    '',
    '| Method | Metric | Interests | Value | Floor | Target |',
    '| --- | --- | --- | --- | --- | --- |',
    ...all.flatMap(({ method, kind, score }) =>
      thresholds
        .filter(({ interests }) => interests === kind)
        .map(({ metric, floor, target }) => {
          const value = score[metric];
          const mark =
            value === null ? '' : value >= target ? ' (target)' : value >= floor ? ' (floor)' : ' (below floor)';
          return `| ${method} | ${metric} | ${kind} | ${shown(value)}${mark} | ${floor} | ${target} |`;
        }),
    ),
  ];
}

function perInterestOf({
  results,
  cells,
  events,
  parties,
  topics,
  words,
}: ReportInput): Map<string, Map<string, Score>> {
  const all = [...events, ...parties];
  return new Map(
    [...topics, ...words].map((interest) => [
      interest,
      new Map(
        results.map((result) => [result.method, scoreOf(countsOf(cells, all, interest, shownOf(result, interest)))]),
      ),
    ]),
  );
}

function perInterestLines(methods: string[], perInterest: Map<string, Map<string, Score>>): string[] {
  return [
    '## Each interest, all items (precision / recall, shown fit + shown not fit)',
    '',
    `| Interest | ${methods.join(' | ')} |`,
    `| --- |${methods.map(() => ' --- |').join('')}`,
    ...[...perInterest].map(([interest, byMethod]) => {
      const cells = methods.map((method) => {
        const score = byMethod.get(method);
        return score === undefined
          ? ''
          : `${shown(score.precision)} / ${shown(score.recall)} (${score.counts.shownFit}+${score.counts.shownNotFit})`;
      });
      return `| ${interest} | ${cells.join(' | ')} |`;
    }),
  ];
}

function wordTopicsOf({ results, words }: ReportInput): Map<string, Map<string, readonly string[]>> {
  return new Map(
    results.flatMap(({ method, interestTopics }) =>
      interestTopics === null ? [] : [[method, new Map(words.map((word) => [word, interestTopics.get(word) ?? []]))]],
    ),
  );
}

function wordTopicsLines(words: string[], wordTopics: Map<string, Map<string, readonly string[]>>): string[] {
  return [
    '## The topics each method gave the free words',
    '',
    `| Word | ${[...wordTopics.keys()].join(' | ')} |`,
    `| --- |${[...wordTopics.keys()].map(() => ' --- |').join('')}`,
    ...words.map(
      (word) =>
        `| ${word} | ${[...wordTopics.values()].map((byWord) => (byWord.get(word) ?? []).join(', ')).join(' | ')} |`,
    ),
  ];
}

export function report(input: ReportInput): { markdown: string; json: unknown } {
  const { results, cells, events, parties, topics, words, thresholds, meta } = input;
  const rows = rowsOf(input);
  const perInterest = perInterestOf(input);
  const wordTopics = wordTopicsOf(input);
  const noTopicFits = (items: string[]): number =>
    items.filter((id) => topics.every((topic) => cells.get(id)?.get(topic) !== 'fits')).length;
  const methods = results.map(({ method }) => method);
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
    ...perInterestLines(methods, perInterest),
    '',
    ...wordTopicsLines(words, wordTopics),
  ];
  const json = {
    meta,
    rows,
    perInterest: Object.fromEntries(
      [...perInterest].map(([interest, byMethod]) => [interest, Object.fromEntries(byMethod)]),
    ),
    wordTopics: Object.fromEntries([...wordTopics].map(([method, byWord]) => [method, Object.fromEntries(byWord)])),
  };
  return { markdown: `${lines.join('\n')}\n`, json };
}
