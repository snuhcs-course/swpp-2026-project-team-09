/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';
import { caseSchema, casesIn, type EvalCase, loadCases, type WorldName } from '../cases.ts';

// The Iteration 5 chat suite (eval/i5/README.md): the cases of eval/cases/ that it froze, each in one cell of the grid
// of features and situations, and its holdout, reworded questions that live only in holdout.yaml. suite.yaml pins each
// case by a hash of its parsed form, so that a frozen case cannot change: the set only grows.

export const FEATURES = [
  'meal',
  'study',
  'booking',
  'events',
  'parties',
  'friends',
  'schedule',
  'shuttle',
  'restaurant',
  'refusal',
  'way',
  // The 새내기 가이드, added with the cases of the review of round one.
  'guide',
] as const;

export const SITUATIONS = ['one', 'friends', 'card', 'several', 'long'] as const;

export type Feature = (typeof FEATURES)[number];
export type Situation = (typeof SITUATIONS)[number];

export const SUITES = ['i5', 'i5-holdout'] as const;

export type SuiteName = (typeof SUITES)[number];

const cellSchema = z.strictObject({
  feature: z.enum(FEATURES),
  situation: z.enum(SITUATIONS),
  // The first 16 hex digits of the SHA-256 of the case as parsed (caseHash).
  hash: z.string().regex(/^[0-9a-f]{16}$/u),
});

export type Cell = z.output<typeof cellSchema>;

const suiteSchema = z.strictObject({
  // How many times a run of the suite runs every case.
  k: z.int().min(1),
  cases: z.record(z.string(), cellSchema),
  holdout: z.record(z.string(), cellSchema),
});

export type I5Suite = z.output<typeof suiteSchema>;

const SUITE_FILE = new URL('suite.yaml', import.meta.url);
const HOLDOUT_FILE = new URL('holdout.yaml', import.meta.url);

export function i5Suite(file: URL = SUITE_FILE): I5Suite {
  return suiteSchema.parse(parse(readFileSync(file, 'utf8')));
}

// The holdout's cases, which no other path loads.
export function holdoutCases(file: URL = HOLDOUT_FILE): EvalCase[] {
  return z.array(caseSchema).parse(parse(readFileSync(file, 'utf8')));
}

// A case's fingerprint: its parsed form, so that comments and layout may change and its meaning may not.
export function caseHash(evalCase: EvalCase): string {
  return createHash('sha256').update(JSON.stringify(evalCase)).digest('hex').slice(0, 16);
}

// The frozen ids whose case is missing or no longer hashes the same.
export function changedSince(cells: Readonly<Record<string, Cell>>, cases: readonly EvalCase[]): string[] {
  const byId = new Map(cases.map((evalCase) => [evalCase.id, evalCase]));
  return Object.entries(cells)
    .filter(([id, { hash }]) => {
      const found = byId.get(id);
      return found === undefined || caseHash(found) !== hash;
    })
    .map(([id]) => id);
}

// The cases a run of the suite takes in `world`, each run `k` times.
export function suiteCases(suite: SuiteName, world: WorldName, frozen: I5Suite = i5Suite()): EvalCase[] {
  const cells = suite === 'i5' ? frozen.cases : frozen.holdout;
  const pool = suite === 'i5' ? loadCases() : holdoutCases();
  return casesIn(pool, world)
    .filter(({ id }) => id in cells)
    .map((evalCase) => repeated(evalCase, frozen.k));
}

function repeated(evalCase: EvalCase, k: number): EvalCase {
  return { ...evalCase, repeat: k };
}

// The cell of a case run, or null for one outside the suite.
export function cellOf(id: string, frozen: I5Suite): Cell | null {
  return frozen.cases[id] ?? frozen.holdout[id] ?? null;
}
