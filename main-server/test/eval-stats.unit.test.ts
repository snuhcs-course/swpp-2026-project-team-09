/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type CaseRuns, caseRunsOf, currentScores, flickering, sliceOf } from '../eval/i5/report.ts';
import { scoreRun } from '../eval/run-score.ts';
import { choose, kRates, passAtK, passHatK, percentile, rateText, wilson } from '../eval/stats.ts';
import { badMenus, caseRun, goodMenus, savedRun } from './eval-traces.ts';

// The arithmetic of the scorecards' rates (eval/stats.ts) and the Iteration 5 report's slices (eval/i5/report.ts).

describe('The Wilson interval', () => {
  it('is the whole range with no runs', () => {
    expect(wilson(0, 0)).toEqual({ low: 0, high: 1 });
  });

  it('matches the published values for 5 of 10 and 10 of 10', () => {
    const middle = wilson(5, 10);
    expect(middle.low).toBeCloseTo(0.2366, 4);
    expect(middle.high).toBeCloseTo(0.7634, 4);
    const all = wilson(10, 10);
    expect(all.low).toBeCloseTo(0.7225, 4);
    expect(all.high).toBeCloseTo(1, 10);
  });

  it('never leaves 0 to 1, and narrows as N grows', () => {
    const small = wilson(0, 3);
    expect(small.low).toBeCloseTo(0, 10);
    expect(small.low).toBeGreaterThanOrEqual(0);
    const narrow = wilson(50, 100);
    expect(narrow.high - narrow.low).toBeLessThan(half(wilson(5, 10)));
  });
});

function half({ low, high }: { low: number; high: number }): number {
  return high - low;
}

describe('pass@k and pass^k', () => {
  it('choose counts combinations', () => {
    expect(choose(5, 3)).toBe(10);
    expect(choose(3, 3)).toBe(1);
    expect(choose(2, 3)).toBe(0);
  });

  it('with n = k, pass@k is 1 when any run passed and pass^k only when all did', () => {
    expect(passAtK(3, 0, 3)).toBe(0);
    expect(passAtK(3, 1, 3)).toBe(1);
    expect(passHatK(3, 2, 3)).toBe(0);
    expect(passHatK(3, 3, 3)).toBe(1);
  });

  it('with n > k, takes the unbiased estimates', () => {
    expect(passAtK(5, 2, 3)).toBeCloseTo(0.9, 10);
    expect(passHatK(5, 4, 3)).toBeCloseTo(0.4, 10);
    expect(passAtK(5, 1, 1)).toBeCloseTo(0.2, 10);
  });

  it('refuses k above the runs', () => {
    expect(() => passAtK(2, 1, 3)).toThrow();
    expect(() => passHatK(2, 1, 3)).toThrow();
  });

  it('averages over the cases run at least k times', () => {
    const rates = kRates(
      [
        { id: 'a', runs: 3, passed: 3 },
        { id: 'b', runs: 3, passed: 1 },
        { id: 'c', runs: 3, passed: 0 },
        { id: 'once', runs: 1, passed: 1 },
      ],
      3,
    );
    expect(rates).toEqual({ k: 3, cases: 3, passAtK: 2 / 3, passHatK: 1 / 3 });
  });
});

describe('Percentiles and rates as printed', () => {
  it('interpolates between the closest ranks', () => {
    expect(percentile([5, 1, 4, 2, 3], 50)).toBe(3);
    expect(percentile([1, 2, 3, 4, 5], 95)).toBeCloseTo(4.8, 10);
    expect(percentile([7], 95)).toBe(7);
    expect(percentile([], 50)).toBeNull();
  });

  it('prints the rate, its interval and N', () => {
    expect(rateText(5, 10)).toBe('50.0% [23.7, 76.3] (N = 10)');
    expect(rateText(0, 0)).toBe('— (N = 0)');
  });
});

const meal = { feature: 'meal', situation: 'one', hash: '0000000000000000' } as const;

function caseRuns(id: string, runs: number, passed: number): CaseRuns {
  return { id, cell: meal, holdout: false, knownFailure: null, runs, passed };
}

describe('The slices of the Iteration 5 report', () => {
  it('sums runs over cases and takes pass@k and pass^k per case', () => {
    const slice = sliceOf('meal', [caseRuns('a', 3, 3), caseRuns('b', 3, 2), caseRuns('c', 3, 0)], 3);
    expect(slice).toEqual({ name: 'meal', cases: 3, runs: 9, passed: 5, passAtK: 2 / 3, passHatK: 1 / 3 });
  });

  it('counts a case run again in a later file by that file alone', () => {
    const id = 'grid-meal-card-lunch-here';
    const first = scoreRun(savedRun([1, 2, 3].map((repetition) => caseRun({ id, repetition, turns: [badMenus] }))));
    const rerun = scoreRun(savedRun([1, 2, 3].map((repetition) => caseRun({ id, repetition, turns: [goodMenus] }))));
    const suite = { k: 3, cases: { [id]: meal }, holdout: {} };
    expect(caseRunsOf([first, rerun], suite)).toEqual([
      { id, cell: meal, holdout: false, knownFailure: null, runs: 3, passed: 3 },
    ]);
    expect(currentScores([first, rerun]).map(({ cases }) => cases.length)).toEqual([0, 3]);
  });

  it('lists as flickering only the cases that both passed and failed', () => {
    const ids = flickering([caseRuns('a', 3, 3), caseRuns('b', 3, 2), caseRuns('c', 3, 0), caseRuns('d', 3, 1)]);
    expect(ids.map(({ id }) => id)).toEqual(['b', 'd']);
  });
});
