/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 20: the gold file's `title` is the post's own title. The packets gave extra.snu posts of several sessions
// the first session's title, to which the worker adds "(1회차)"; the 14 such items take the post's title, as
// rules.run.ts records it in `postTitle`. Usage: node own-titles.mjs <rules.json from rules.run.ts>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const own = new Map(JSON.parse(readFileSync(process.argv[2], 'utf8')).map(({ id, postTitle }) => [id, postTitle]));
const text = readFileSync(GOLD, 'utf8');
const gold = parse(text);
const changed = [];
for (const item of gold.items) {
  const title = own.get(item.id);
  if (title !== undefined && title !== item.title) {
    if (item.title !== `${title} (1회차)`) throw new Error(`${item.id}: ${item.title} is not ${title} with "(1회차)"`);
    item.title = title;
    changed.push(item.id);
  }
}
writeFileSync(GOLD, `${text.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log(changed.length, changed.join(' '));
