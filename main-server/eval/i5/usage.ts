/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isRecord } from '../readers.ts';
import { type RunScore } from '../run-score.ts';
import { table } from '../scorecard.ts';
import { percentile } from '../stats.ts';
import { usageOf } from '../trace.ts';

// What the runs of the Iteration 5 suite took: the turns, their steps, latency and tokens, and the estimated cost.

export interface Usage {
  turns: number;
  steps: number[];
  latencyMs: number[];
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  // The attempts run again after an error of the harness or the provider and not kept (eval/retry.ts).
  discardedTurns: number;
  discardedCostUsd: number;
}

function discardedOf(score: RunScore): { turns: number; costUsd: number } {
  const { discarded } = score.saved;
  return isRecord(discarded) && typeof discarded.turns === 'number' && typeof discarded.costUsd === 'number'
    ? { turns: discarded.turns, costUsd: discarded.costUsd }
    : { turns: 0, costUsd: 0 };
}

export function usageOfScores(scores: readonly RunScore[]): Usage {
  const traces = scores.flatMap((score) => score.saved.cases.flatMap((run) => run.turns));
  const tokens = traces.map((trace) => usageOf(trace.steps));
  return {
    turns: traces.length,
    steps: traces.map((trace) => trace.steps.length),
    latencyMs: traces.map((trace) => trace.latencyMs),
    inputTokens: tokens.reduce((total, { inputTokens }) => total + (inputTokens ?? 0), 0),
    outputTokens: tokens.reduce((total, { outputTokens }) => total + (outputTokens ?? 0), 0),
    costUsd: scores.reduce((total, score) => total + (score.usage.costUsd ?? 0), 0),
    discardedTurns: scores.reduce((total, score) => total + discardedOf(score).turns, 0),
    discardedCostUsd: scores.reduce((total, score) => total + discardedOf(score).costUsd, 0),
  };
}

function fixed(value: number | null, digits: number, unit = ''): string {
  return value === null ? '—' : `${value.toFixed(digits)}${unit}`;
}

function mean(values: readonly number[]): number | null {
  return values.length === 0 ? null : values.reduce((total, value) => total + value, 0) / values.length;
}

function spread(values: readonly number[]): (number | null)[] {
  return [mean(values), percentile(values, 50), percentile(values, 95)];
}

// The usage as a table, the cost also per case run.
export function usageTable(usage: Usage, caseRuns: number): string {
  const perTurn = (total: number): number | null => (usage.turns === 0 ? null : total / usage.turns);
  return table(
    ['Measure', 'Value'],
    [
      ['Turns sent, kept runs only', String(usage.turns)],
      [
        'Steps per turn: mean, p50, p95',
        spread(usage.steps)
          .map((value) => fixed(value, 2))
          .join(', '),
      ],
      [
        'Latency per turn: mean, p50, p95',
        spread(usage.latencyMs)
          .map((value) => fixed(value === null ? null : value / 1000, 1, ' s'))
          .join(', '),
      ],
      ['Input tokens per turn', fixed(perTurn(usage.inputTokens), 0)],
      ['Output tokens per turn', fixed(perTurn(usage.outputTokens), 0)],
      ['Estimated cost, kept runs only', `USD ${usage.costUsd.toFixed(2)}`],
      [
        'Attempts run again and not kept: turns, estimated cost',
        `${usage.discardedTurns}, USD ${usage.discardedCostUsd.toFixed(2)}`,
      ],
      ['Estimated cost per case run', `USD ${fixed(caseRuns === 0 ? null : usage.costUsd / caseRuns, 4)}`],
    ],
  );
}
