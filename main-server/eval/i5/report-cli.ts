/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { scoreRun } from '../run-score.ts';
import { i5Report } from './report.ts';
import { i5Suite } from './suite.ts';

// `pnpm eval:i5 <run.json>…`: the combined scorecard of the Iteration 5 suite's runs, oldest first, written as the last run's
// <date>-<commit>-i5-scorecard.md. It never calls the model.

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Name the runs of the suite and its holdout: pnpm eval:i5 eval/results/<run>.json …');
  process.exit(1);
}
const scores = files.map((file) => scoreRun(JSON.parse(readFileSync(file, 'utf8'))));
// A run's name starts with its day and its commit: 2026-12-04-e6591215f-….
// The last run names the scorecard: a case in several runs counts by its last (eval/i5/report.ts, currentScores).
const dayAndCommit = (scores.at(-1)?.saved.name ?? 'run').split('-').slice(0, 4).join('-');
const out = new URL(`../results/${dayAndCommit}-i5-scorecard.md`, import.meta.url);
writeFileSync(out, i5Report({ scores, suite: i5Suite(), files: files.map((file) => basename(file)) }));
console.log(`Written: ${out.pathname}`);
