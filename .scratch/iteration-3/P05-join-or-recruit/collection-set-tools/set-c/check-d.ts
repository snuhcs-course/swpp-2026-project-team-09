/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Checks a batch of set D labels against set-d.yaml: `node check-d.ts <batch.yaml> <first id> <last id>`.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readCollectionFile } from '../../../../../main-server/eval/collection/sets.ts';
import { labelsDSchema, setDSchema } from '../../../../../main-server/eval/collection/sets-c.ts';

const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse } = require('yaml') as typeof import('yaml');
const { z } = require('zod') as typeof import('zod');

const [path, first, last] = process.argv.slice(2);
const parsed = labelsDSchema.safeParse({ labeller: 'check', labelledOn: '2026-12-03', ...parse(readFileSync(path, 'utf8')) });
if (!parsed.success) {
  console.log(z.prettifyError(parsed.error));
  process.exit(1);
}
const pairs = readCollectionFile('set-d.yaml', setDSchema).filter(({ id }) => id >= first && id <= last);
const problems: string[] = [];
if (parsed.data.items.map(({ id }) => id).join() !== pairs.map(({ id }) => id).join()) problems.push(`ids are not ${first}…${last} in order`);
for (const [index, item] of parsed.data.items.entries()) {
  const pair = pairs[index];
  if (pair !== undefined && (item.a.id !== pair.a || item.b.id !== pair.b)) problems.push(`${item.id}: a and b are not ${pair.a} and ${pair.b}`);
}
console.log(problems.length === 0 ? `ok, ${parsed.data.items.length} items` : problems.join('\n'));
process.exit(problems.length === 0 ? 0 : 1);
