/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { expectSchema } from '../expect.ts';
import { namesOf } from '../normalise.ts';
import { actionRight, LAYERS } from '../p4/report.ts';
import { type RunScore, runsById } from '../run-score.ts';
import { type CaseScore } from '../score.ts';
import { table } from '../scorecard.ts';
import { estimateText, kRates, rateText } from '../stats.ts';
import { type Cell, cellOf, FEATURES, type I5Suite, SITUATIONS } from './suite.ts';
import { harnessError } from '../retry.ts';
import { usageOfScores, usageTable } from './usage.ts';

// The combined scorecard of the Iteration 5 suite (eval/i5/README.md): the runs of each world scored by the scorer's
// rules, put together and cut by the grid. It decides nothing: no threshold was set for this suite.

// The runs of one case in all the scored runs, with its cell.
export interface CaseRuns {
  id: string;
  cell: Cell;
  holdout: boolean;
  knownFailure: string | null;
  runs: number;
  passed: number;
}

// One scored turn's layers: those its expectation checks, and of those the ones it failed.
export interface TurnLayers {
  id: string;
  checked: string[];
  failed: string[];
}

export interface Slice {
  name: string;
  cases: number;
  runs: number;
  passed: number;
  passAtK: number;
  passHatK: number;
}

// The runs that count: a case run again in a later file counts only by that file's runs, which supersede the earlier
// ones (a rerun after a fault of the evaluation was fixed).
export function currentScores(scores: readonly RunScore[]): RunScore[] {
  const lastFile = new Map<string, number>();
  scores.forEach((score, index) => {
    for (const { run } of score.cases) {
      lastFile.set(run.id, index);
    }
  });
  return scores.map((score, index) => ({
    ...score,
    cases: score.cases.filter(({ run }) => lastFile.get(run.id) === index),
  }));
}

// The cases of the scored runs that are in the suite, each with its runs summed over the files that count.
export function caseRunsOf(scores: readonly RunScore[], suite: I5Suite): CaseRuns[] {
  const byId = new Map<string, CaseRuns>();
  for (const score of currentScores(scores)) {
    for (const [id, runs] of runsById(score.cases)) {
      const cell = cellOf(id, suite);
      if (cell === null) {
        continue;
      }
      const found = byId.get(id) ?? {
        id,
        cell,
        holdout: id in suite.holdout,
        knownFailure: runs[0]?.run.knownFailure ?? null,
        runs: 0,
        passed: 0,
      };
      found.runs += runs.length;
      found.passed += runs.filter(({ passed }) => passed).length;
      byId.set(id, found);
    }
  }
  return [...byId.values()];
}

// The pass rate over runs, and pass@k and pass^k over cases, of some cases.
export function sliceOf(name: string, cases: readonly CaseRuns[], k: number): Slice {
  const rates = kRates(cases, k);
  return {
    name,
    cases: rates.cases,
    runs: cases.reduce((total, { runs }) => total + runs, 0),
    passed: cases.reduce((total, { passed }) => total + passed, 0),
    passAtK: rates.passAtK,
    passHatK: rates.passHatK,
  };
}

// Each scored turn read layer by layer, as the P4 report reads the last: the action as if the words were right, so that
// a failure lands in the lowest layer that needs fixing. A live case's every scored turn counts.
export function turnLayersOf({ run, turns }: CaseScore, seeds: RunScore['saved']['seeds']): TurnLayers[] {
  const names = namesOf(seeds);
  const last = turns.length - 1;
  return turns.flatMap(({ index, trace, score }, position) => {
    const written = run.turnExpects[index] ?? (position === last ? run.expect : null);
    if (trace === null || score === null || written === null || written === undefined) {
      return [];
    }
    const expect = expectSchema.parse(written);
    const failedChecks = new Set(score.checks.filter(({ passed }) => !passed).map(({ name }) => name));
    if (actionRight(score, trace, expect, names)) {
      failedChecks.delete('action');
    }
    const checked = LAYERS.filter(({ checkedBy }) => checkedBy(expect));
    return [
      {
        id: run.id,
        checked: checked.map(({ layer }) => layer),
        failed: checked.filter(({ checks }) => checks.some((name) => failedChecks.has(name))).map(({ layer }) => layer),
      },
    ];
  });
}

function sliceRow(slice: Slice): string[] {
  return [
    slice.name,
    rateText(slice.passed, slice.runs),
    estimateText(slice.passAtK, slice.cases),
    estimateText(slice.passHatK, slice.cases),
  ];
}

function sliceTable(first: string, slices: readonly Slice[], k: number): string {
  return table(
    [first, 'Pass rate over runs', `pass@${k} over cases`, `pass^${k} over cases`],
    slices.map((slice) => sliceRow(slice)),
  );
}

function gridTable(cases: readonly CaseRuns[]): string {
  return table(
    ['Feature', ...SITUATIONS],
    FEATURES.map((feature) => [
      feature,
      ...SITUATIONS.map((situation) => {
        const inCell = cases.filter(({ cell }) => cell.feature === feature && cell.situation === situation);
        const runs = inCell.reduce((total, item) => total + item.runs, 0);
        const passed = inCell.reduce((total, item) => total + item.passed, 0);
        return runs === 0 ? '' : `${passed}/${runs}`;
      }),
    ]),
  );
}

function layerTable(turns: readonly TurnLayers[]): string {
  return table(
    ['Layer', 'Turns right [95% CI] (N turns that check it)'],
    LAYERS.map(({ layer }) => {
      const checked = turns.filter((turn) => turn.checked.includes(layer));
      return [layer, rateText(checked.filter((turn) => !turn.failed.includes(layer)).length, checked.length)];
    }),
  );
}

// Cases whose runs neither all passed nor all failed.
export function flickering(cases: readonly CaseRuns[]): CaseRuns[] {
  return cases.filter(({ runs, passed }) => passed > 0 && passed < runs);
}

export interface ReportInput {
  scores: readonly RunScore[];
  suite: I5Suite;
  files: readonly string[];
}

function said(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? `${value}` : '—';
}

const cellName = ({ feature, situation }: Cell): string => `${feature} × ${situation}`;

// What the holdout's figure is (eval/i5/README.md): its failures were read in the analyses after the runs at
// e6591215f and cc1aaf80e, so only its first read is a test figure.
const HOLDOUT_READ =
  'The holdout: only its first read, at `e6591215f`, is a test figure. Its failures were read in the analyses after ' +
  'the runs at `e6591215f` and `cc1aaf80e`, and two of them named a cause the later fixes address, so a later read of ' +
  'it is not a test figure.';

// How many case runs met an error of the harness or the provider (eval/retry.ts): run again, and still erring, which
// count as failed runs.
function errorsLine(scores: readonly RunScore[]): string {
  const runs = currentScores(scores).flatMap(({ cases }) => cases.map(({ run }) => run));
  const again = runs.filter(({ attempts }) => (attempts ?? 1) > 1).length;
  const kinds = runs.flatMap(({ retried }) => retried ?? []);
  const of = (kind: string): number => kinds.filter((each) => each === kind).length;
  const harness = runs.filter(({ turns }) => turns.some((turn) => harnessError(turn) !== null)).length;
  const noAnswer = runs.filter(({ turns }) =>
    turns.some((turn) => turn.failure === 'ERROR' && harnessError(turn) === null),
  ).length;
  return (
    'Errors: only an error of the harness or the provider is run again (eval/retry.ts): a step that carries an error, ' +
    "such as the provider's HTTP 429, or a turn with no step, the database timing out. Of the " +
    `${runs.length} case runs that count, ${again} were run again (retries: ${of('provider')} for the provider, ` +
    `${of('database')} for the database); ${harness} still met such an error and count as failed runs, an error and ` +
    `not an answer. ${noAnswer} ended in the Assistant's own no-answer (HTTP 503 with no step error), a failed turn, ` +
    'never run again.'
  );
}

function headerSections({ scores, suite, files }: ReportInput, all: readonly CaseRuns[]): string[] {
  const { k } = suite;
  const options = scores[0]?.saved.options ?? {};
  const stopped = scores.filter(({ saved }) => saved.stoppedBy !== null).map(({ saved }) => saved.name);
  const missing = [...Object.keys(suite.cases), ...Object.keys(suite.holdout)].filter(
    (id) => !all.some((item) => item.id === id),
  );
  return [
    '# Scorecard: the Iteration 5 chat suite',
    `Runs: ${files.map((file) => `\`${file}\``).join(', ')}.`,
    `Model \`${said(options.model)}\` through ${said(options.provider)}, ${said(options.maxSteps)} steps, ` +
      `${said(options.timeoutMs)} ms and ${said(options.maxOutputTokens)} output tokens per call, sampling at the ` +
      `provider's default, commit \`${said(options.commit)}\`; every case run ${k} times.`,
    'Every rate is an estimate with its Wilson 95% interval and N. The pass rate is over case runs, which treats the ' +
      `runs of one case as independent; pass@${k} and pass^${k} are the unbiased estimates per case, averaged over ` +
      'the cases. No threshold was set for this suite before this run, so nothing here passes or fails it.',
    HOLDOUT_READ,
    errorsLine(scores),
    stopped.length === 0 ? '' : `Stopped by the budget: ${stopped.join(', ')}.`,
    missing.length === 0 ? '' : `Not run: ${missing.length} cases (${missing.join(', ')}).`,
  ];
}

function sliceSections(all: readonly CaseRuns[], k: number): string[] {
  const set = all.filter(({ holdout }) => !holdout);
  const holdout = all.filter(({ holdout: isHoldout }) => isHoldout);
  const byFeature = FEATURES.map((feature) =>
    sliceOf(
      feature,
      set.filter(({ cell }) => cell.feature === feature),
      k,
    ),
  );
  const bySituation = SITUATIONS.map((situation) =>
    sliceOf(
      situation,
      set.filter(({ cell }) => cell.situation === situation),
      k,
    ),
  );
  return [
    '## Headline',
    sliceTable('Set', [sliceOf('The suite', set, k), sliceOf('The holdout', holdout, k)], k),
    '## Per feature (the suite)',
    sliceTable('Feature', byFeature, k),
    '## Per situation (the suite)',
    sliceTable('Situation', bySituation, k),
    '## Per cell (the suite), runs passed',
    gridTable(set),
  ];
}

function layerSections(scores: readonly RunScore[], all: readonly CaseRuns[]): string[] {
  const layers = currentScores(scores).flatMap((score) =>
    score.cases.flatMap((scored) => turnLayersOf(scored, score.saved.seeds)),
  );
  const holdoutIds = new Set(all.filter(({ holdout }) => holdout).map(({ id }) => id));
  return [
    '## Per layer',
    "Each scored turn, a live case's every turn included, read layer by layer: the action as if the words were right, " +
      'the tools required and forbidden, the arguments, the cards and map buttons, the Proposal, and the words.',
    '### The suite',
    layerTable(layers.filter(({ id }) => !holdoutIds.has(id))),
    '### The holdout',
    layerTable(layers.filter(({ id }) => holdoutIds.has(id))),
  ];
}

function caseSections(all: readonly CaseRuns[]): string[] {
  const flicker = flickering(all);
  const failing = all.filter(({ runs, passed }) => passed < runs);
  return [
    `## Cases that flicker (${flicker.length})`,
    'Cases whose runs neither all passed nor all failed.',
    flicker.length === 0
      ? 'None.'
      : table(
          ['Case', 'Cell', 'Runs passed'],
          flicker.map(({ id, cell, runs, passed }) => [id, cellName(cell), `${passed}/${runs}`]),
        ),
    `## Failing cases (${failing.length})`,
    table(
      ['Case', 'Cell', 'Runs passed', 'Known failure'],
      failing.map(({ id, cell, runs, passed, knownFailure }) => [
        id,
        cellName(cell),
        `${passed}/${runs}`,
        knownFailure ?? '',
      ]),
    ),
  ];
}

// The combined scorecard in Markdown.
export function i5Report(input: ReportInput): string {
  const all = caseRunsOf(input.scores, input.suite);
  const caseRuns = input.scores.reduce((total, { cases }) => total + cases.length, 0);
  const sections = [
    ...headerSections(input, all),
    ...sliceSections(all, input.suite.k),
    ...layerSections(input.scores, all),
    '## Steps, tokens, latency and cost',
    'Over every turn sent in the runs named, those of runs a later run supersedes included.',
    usageTable(usageOfScores(input.scores), caseRuns),
    ...caseSections(all),
  ];
  return `${sections.filter((section) => section !== '').join('\n\n')}\n`;
}
