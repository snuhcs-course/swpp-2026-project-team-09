/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 10: labels/c.gold.yaml. An item both passes agree on is the first pass's, with `irregular` true when
// either pass set it; an item they differ on is the third reading's. Usage: node gold.mjs <third.yaml> <differ.json>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const [thirdPath, differPath] = process.argv.slice(2);
const first = parse(readFileSync(new URL('c.first.yaml', LABELS), 'utf8')).items;
const second = parse(readFileSync(new URL('c.second.yaml', LABELS), 'utf8')).items;
const third = new Map(parse(readFileSync(thirdPath, 'utf8')).items.map((item) => [item.id, item]));
const differ = new Set(JSON.parse(readFileSync(differPath, 'utf8')).map(({ id }) => id));
const items = first.map((item, index) => {
  if (differ.has(item.id)) {
    const settled = third.get(item.id);
    if (settled === undefined) throw new Error(`no third reading of ${item.id}`);
    const { needsHuman, reason, ...rest } = settled;
    return { ...rest, settledBy: 'third-reading', needsHuman: needsHuman === true, reason: reason ?? null };
  }
  return { ...item, irregular: item.irregular || second[index].irregular, settledBy: 'agreement', needsHuman: false, reason: null };
});
const comment = '# Set C gold labels by agents: the two passes where they agree, a third reading where they differ. No person has checked them yet.';
writeFileSync(new URL('c.gold.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agents', labelledOn: '2026-12-03', items }, { lineWidth: 0 })}`);
console.log('gold', items.length);
