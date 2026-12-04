/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The arithmetic every rate of a scorecard is given with: its Wilson 95% interval and N, pass@k and pass^k of cases
// run several times, and latency percentiles.

// z for a two-sided 95% interval.
const Z95 = 1.959_963_984_540_054;

export interface Interval {
  low: number;
  high: number;
}

// The Wilson score interval of `passed` out of `n`, at 95%; [0, 1] when n is 0.
export function wilson(passed: number, n: number, z: number = Z95): Interval {
  if (n === 0) {
    return { low: 0, high: 1 };
  }
  const p = passed / n;
  const z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return { low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}

// n choose r, 0 when r is out of range.
export function choose(n: number, r: number): number {
  if (r < 0 || r > n) {
    return 0;
  }
  let result = 1;
  for (let index = 1; index <= r; index += 1) {
    result = (result * (n - r + index)) / index;
  }
  return result;
}

// The unbiased estimate that at least one of k runs passes, from c passes in n runs (Chen et al., 2021):
// 1 − C(n−c, k) / C(n, k). With n = k it is 1 when any run passed.
export function passAtK(n: number, c: number, k: number): number {
  if (k > n) {
    throw new Error(`pass@${k} needs at least ${k} runs, not ${n}`);
  }
  return 1 - choose(n - c, k) / choose(n, k);
}

// The estimate that all of k runs pass, from c passes in n runs: C(c, k) / C(n, k). With n = k it is 1 only when every
// run passed.
export function passHatK(n: number, c: number, k: number): number {
  if (k > n) {
    throw new Error(`pass^${k} needs at least ${k} runs, not ${n}`);
  }
  return choose(c, k) / choose(n, k);
}

// The p-th percentile (0–100) by linear interpolation between the closest ranks; null for no values.
export function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) {
    return null;
  }
  const sorted = values.toSorted((a, b) => a - b);
  const rank = (p / 100) * (sorted.length - 1);
  const below = Math.floor(rank);
  const above = Math.ceil(rank);
  const low = sorted[below] ?? 0;
  const high = sorted[above] ?? low;
  return low + (high - low) * (rank - below);
}

// A rate as a scorecard prints it: "72.3% [65.1, 78.5] (N = 120)", or "— (N = 0)".
export function rateText(passed: number, n: number): string {
  if (n === 0) {
    return '— (N = 0)';
  }
  const { low, high } = wilson(passed, n);
  return `${((passed / n) * 100).toFixed(1)}% [${(low * 100).toFixed(1)}, ${(high * 100).toFixed(1)}] (N = ${n})`;
}

// A case run several times: its runs and how many passed.
export interface RepeatedCase {
  id: string;
  runs: number;
  passed: number;
}

export interface KRates {
  k: number;
  // The cases with at least k runs.
  cases: number;
  passAtK: number;
  passHatK: number;
}

// pass@k and pass^k over the cases run at least k times: the mean of each case's estimate.
export function kRates(repeated: readonly RepeatedCase[], k: number): KRates {
  const counted = repeated.filter(({ runs }) => runs >= k);
  const mean = (estimate: (item: RepeatedCase) => number): number =>
    counted.length === 0 ? 0 : counted.reduce((total, item) => total + estimate(item), 0) / counted.length;
  return {
    k,
    cases: counted.length,
    passAtK: mean(({ runs, passed }) => passAtK(runs, passed, k)),
    passHatK: mean(({ runs, passed }) => passHatK(runs, passed, k)),
  };
}

// A mean of per-case estimates printed with a Wilson interval, its passes read as estimate × N.
export function estimateText(estimate: number, n: number): string {
  return rateText(Math.round(estimate * n), n);
}

// The scorecard's line of pass@k and pass^k, k the fewest runs of a repeated case.
export function passKLine(cases: readonly RepeatedCase[]): string {
  const k = Math.min(...cases.map(({ runs }) => runs));
  const rates = kRates(cases, k);
  return (
    `Over the ${rates.cases} cases run at least ${k} times, the unbiased estimates are pass@${k} ` +
    `${estimateText(rates.passAtK, rates.cases)} and pass^${k} ${estimateText(rates.passHatK, rates.cases)}, ` +
    'each a Wilson 95% interval over the cases (N).'
  );
}

function seconds(milliseconds: number | null): string {
  return milliseconds === null ? '—' : `${(milliseconds / 1000).toFixed(1)} s`;
}

// The median and the 95th percentile of latencies in milliseconds, as seconds.
export function latencyPercentiles(latenciesMs: readonly number[]): [string, string] {
  return [seconds(percentile(latenciesMs, 50)), seconds(percentile(latenciesMs, 95))];
}
