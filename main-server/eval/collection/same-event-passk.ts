/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GoldPair } from './gold.ts';
import { type Kept } from './same-event-runs.ts';
import { type ScoreB } from './score-b.ts';

// The k runs of one method read together (README, "How this follows the course"): per pair, how often it was decided
// right (p), whether once (pass@k) and whether every time (pass^k), by kind of pair, each with a 95% Wilson interval.

export function wilson(k: number, n: number): [number, number] {
  if (n === 0) {
    return [0, 1];
  }
  const z = 1.96;
  const p = k / n;
  const centre = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

function rate(k: number, n: number): string {
  const [low, high] = wilson(k, n);
  return `${k}/${n} (${low.toFixed(2)}–${high.toFixed(2)})`;
}

type Right = (result: 'attached' | 'held' | 'none', sameEvent: boolean) => boolean;

const KINDS: { name: string; of: (pair: GoldPair) => boolean; right: Right }[] = [
  { name: 'True pairs, merged', of: ({ sameEvent }) => sameEvent, right: (result) => result === 'attached' },
  { name: 'True pairs, merged or queued', of: ({ sameEvent }) => sameEvent, right: (result) => result !== 'none' },
  ...['another-round', 'same-time-another-event', 'in-person-or-online'].map((kind) => ({
    name: `Hard negatives, ${kind}: not merged`,
    of: (pair: GoldPair): boolean => !pair.sameEvent && pair.chosenAs === kind,
    right: (result: string): boolean => result !== 'attached',
  })),
  {
    name: 'Other false pairs: not merged',
    of: (pair) =>
      !pair.sameEvent && !['another-round', 'same-time-another-event', 'in-person-or-online'].includes(pair.chosenAs),
    right: (result) => result !== 'attached',
  },
];

export function passTable(pairs: GoldPair[], runs: ScoreB[]): string {
  const k = runs.length;
  const rows = KINDS.map(({ name, of, right }) => {
    const chosen = pairs.filter((pair) => of(pair));
    const counts = chosen.map((pair) =>
      runs.filter((run) => {
        const result = run.pairs.find(({ id }) => id === pair.id)?.result ?? 'none';
        return right(result, pair.sameEvent);
      }),
    );
    const decisions = counts.reduce((sum, each) => sum + each.length, 0);
    const once = counts.filter((each) => each.length > 0).length;
    const always = counts.filter((each) => each.length === k).length;
    return `| ${name} | ${chosen.length} | ${rate(decisions, chosen.length * k)} | ${rate(once, chosen.length)} | ${rate(always, chosen.length)} |`;
  });
  const wrong = runs.map(({ d1 }) => d1);
  return [
    `| Kind | N pairs | p (decisions right of N × ${k}) | pass@${k} | pass^${k} |`,
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
    `Wrong merges per run (D1, strays included): ${wrong.join(', ')}.`,
  ].join('\n');
}

function percentile(values: number[], share: number): number {
  const sorted = values.toSorted((one, other) => one - other);
  return sorted[Math.min(sorted.length - 1, Math.ceil(share * sorted.length) - 1)] ?? 0;
}

export function efficiency(kept: Kept[], posts: number): string {
  const calls = kept.reduce((sum, each) => sum + each.usage.calls, 0);
  const input = kept.reduce((sum, each) => sum + each.usage.tokens.inputTokens, 0);
  const output = kept.reduce((sum, each) => sum + each.usage.tokens.outputTokens, 0);
  const cost = kept.reduce((sum, each) => sum + each.usage.costUsd, 0);
  const ms = kept.flatMap((each) => each.ms ?? []);
  const runs = kept.length;
  return [
    '| Per run | Value |',
    '| --- | --- |',
    `| New posts | ${posts} |`,
    `| Calls | ${(calls / runs).toFixed(1)} (${(calls / runs / posts).toFixed(2)} per new post) |`,
    `| Tokens in / out | ${Math.round(input / runs)} / ${Math.round(output / runs)} |`,
    `| USD | ${(cost / runs).toFixed(4)} (${(cost / runs / posts).toFixed(5)} per new post) |`,
    `| Latency per call, p50 / p95 (N = ${ms.length} calls over ${runs} runs) | ${percentile(ms, 0.5)} ms / ${percentile(ms, 0.95)} ms |`,
  ].join('\n');
}
