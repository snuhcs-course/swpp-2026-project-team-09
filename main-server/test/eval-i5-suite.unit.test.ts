/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { CASES_DIRECTORY, loadCases } from '../eval/cases.ts';
import { FIXED_SET } from '../eval/fixed-set.ts';
import { changedSince, FEATURES, holdoutCases, i5Suite, SITUATIONS } from '../eval/i5/suite.ts';

// The Iteration 5 suite stays frozen (eval/i5/README.md, "The freeze"): every case it froze is still there, unchanged,
// and only additions are made.

const suite = i5Suite();
const cases = loadCases();

describe('The Iteration 5 suite', () => {
  it('finds every frozen case unchanged', () => {
    expect(changedSince(suite.cases, cases)).toEqual([]);
  });

  it('finds every holdout case unchanged, and none of them among the case files', () => {
    const holdout = holdoutCases();
    expect(changedSince(suite.holdout, holdout)).toEqual([]);
    const ids = new Set(cases.map(({ id }) => id));
    expect(holdout.filter(({ id }) => ids.has(id))).toEqual([]);
  });

  it("holds only cases of eval/cases/, none of P19's fixed set", () => {
    const fixed = new Set(Object.values(FIXED_SET).flat());
    const inFiles = new Set(loadCases([CASES_DIRECTORY]).map(({ id }) => id));
    expect(Object.keys(suite.cases).filter((id) => fixed.has(id) || !inFiles.has(id))).toEqual([]);
  });

  it('gives every situation at least 10 cases and every feature of the ten at least 10, the way and the guide being outside them', () => {
    const cells = Object.values(suite.cases);
    for (const situation of SITUATIONS) {
      expect(cells.filter((cell) => cell.situation === situation).length, situation).toBeGreaterThanOrEqual(10);
    }
    for (const feature of FEATURES.filter((name) => name !== 'way' && name !== 'guide')) {
      expect(cells.filter((cell) => cell.feature === feature).length, feature).toBeGreaterThanOrEqual(10);
    }
  });
});
