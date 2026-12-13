/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Checks a batch of set C's new posts' labels (current shape: isEvent, names): `node check-batch.ts <batch.yaml> <first id> <last id>`. The batch is `items:` alone.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { placeLabels } from '../../../../../main-server/eval/collection/sets.ts';
import { labelsCSchema } from '../../../../../main-server/eval/collection/sets-c.ts';

const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse } = require('yaml') as typeof import('yaml');
const { z } = require('zod') as typeof import('zod');

const [path, first, last] = process.argv.slice(2);
const parsed = labelsCSchema.safeParse({ labeller: 'check', labelledOn: '2026-12-04', ...parse(readFileSync(path, 'utf8')) });
if (!parsed.success) {
  console.log(z.prettifyError(parsed.error));
  process.exit(1);
}
const places = placeLabels();
const problems: string[] = [];
const from = Number(first.slice(2));
const to = Number(last.slice(2));
const expected = Array.from({ length: to - from + 1 }, (_, index) => `c-${String(from + index).padStart(3, '0')}`);
const ids = parsed.data.items.map(({ id }) => id);
if (ids.join() !== expected.join()) problems.push(`ids are not ${first}…${last} in order`);
for (const item of parsed.data.items) {
  for (const row of [...item.sessions, ...item.periods]) {
    if (row.place !== 'none' && !places.has(row.place)) problems.push(`${item.id}: place "${row.place}" is not a label of places.tsv`);
    if (row.place !== 'none' && row.placeText !== null) problems.push(`${item.id}: placeText is only for place none`);
  }
  if (!item.isEvent && item.sessions.length + item.periods.length > 0) problems.push(`${item.id}: no event but sittings`);
  for (const period of item.periods) if (period.weekdays === 'unknown') problems.push(`${item.id}: weekdays unknown is no longer a label`);
  for (const row of [...item.sessions, ...item.periods]) if (row.name === undefined) problems.push(`${item.id}: every sitting needs name (null when none)`);
}
console.log(problems.length === 0 ? `ok, ${ids.length} items` : problems.join('\n'));
process.exit(problems.length === 0 ? 0 : 1);
