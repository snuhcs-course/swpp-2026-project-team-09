/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync, writeFileSync } from 'node:fs';
import { addTokens, costOf, NO_TOKENS, pricesSchema, type Tokens } from '../cost.ts';
import { harnessError } from '../retry.ts';
import type { CaseRun } from '../runner.ts';
import { usageOf } from '../trace.ts';
import { z } from 'zod';

// `node eval/i5/unerred-cli.ts <run.json>`: writes <run>-unerred.json, the run's cases none of whose runs met an error
// of the harness or the provider (eval/retry.ts), so that a combined scorecard counts them while the cut cases are
// run again. A case whose only failure was the Assistant's own, such as a TIMEOUT, is kept: it is the Assistant's
// failure. Its totals are those of the runs kept.

const source = process.argv[2];
if (source === undefined) {
  console.error('node eval/i5/unerred-cli.ts <run.json>');
  process.exit(1);
}
const savedSchema = z.looseObject({
  name: z.string(),
  options: z.looseObject({ prices: pricesSchema }),
  cases: z.array(z.custom<CaseRun>((value) => typeof value === 'object' && value !== null && 'turns' in value)),
});
const saved = savedSchema.parse(JSON.parse(readFileSync(source, 'utf8')));
const cut = new Set(
  saved.cases.filter(({ turns }) => turns.some((turn) => harnessError(turn) !== null)).map(({ id }) => id),
);
const cases = saved.cases.filter(({ id }) => !cut.has(id));
const turns = cases.flatMap((run) => run.turns);
const tokens = turns.reduce<Tokens>((total, turn) => addTokens(total, usageOf(turn.steps)), NO_TOKENS);
const { prices } = saved.options;
const written = {
  ...saved,
  name: `${saved.name}-unerred`,
  note: "The case runs of the run of the same name none of whose runs met an error of the harness or the provider; the cases cut were run again. A case whose only failure was the Assistant's own keeps its runs here.",
  totals: { cases: cases.length, turns: turns.length, tokens, costUsd: costOf(tokens, prices) },
  discarded: { runs: 0, turns: 0, tokens: NO_TOKENS, costUsd: 0 },
  cases,
};
writeFileSync(source.replace(/\.json$/u, '-unerred.json'), `${JSON.stringify(written, null, 2)}\n`);
console.log(`Kept ${new Set(cases.map(({ id }) => id)).size} cases (${cases.length} runs); cut ${cut.size}.`);
