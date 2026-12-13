/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C's third held-out sample: appends c-331–c-400 to labels/c.gold.yaml, leaving c-001–c-330 as they are. An item both passes
// agree on is the first pass's, `irregular` when either set it; an item they differ on (names included) is the third
// reading's. Usage: node gold.mjs <third.yaml> <differ.json>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const [thirdPath, differPath] = process.argv.slice(2);
const first = parse(readFileSync(new URL('c.first.third.yaml', LABELS), 'utf8')).items;
const second = parse(readFileSync(new URL('c.second.third.yaml', LABELS), 'utf8')).items;
const third = new Map(parse(readFileSync(thirdPath, 'utf8')).items.map((item) => [item.id, item]));
const differ = new Set(JSON.parse(readFileSync(differPath, 'utf8')).map(({ id }) => id));
const added = first.map((item, index) => {
  if (differ.has(item.id)) {
    const settled = third.get(item.id);
    if (settled === undefined) throw new Error(`no third reading of ${item.id}`);
    const { needsHuman, reason, ...rest } = settled;
    return { ...rest, settledBy: 'third-reading', needsHuman: needsHuman === true, reason: reason ?? null };
  }
  return { ...item, irregular: item.irregular || second[index].irregular, settledBy: 'agreement', needsHuman: false, reason: null };
});
const goldUrl = new URL('c.gold.yaml', LABELS);
const text = readFileSync(goldUrl, 'utf8');
const gold = parse(text);
if (gold.items.some(({ id }) => Number(id.slice(2)) > 330)) throw new Error('the gold file already holds new items');
// Appended as text, so that the bytes of c-001–c-330 stay as they are.
const tail = stringify({ items: added }, { lineWidth: 0 }).split('\n').slice(1).join('\n');
writeFileSync(goldUrl, `${text.endsWith('\n') ? text : `${text}\n`}${tail}`);
console.log('gold', parse(readFileSync(goldUrl, 'utf8')).items.length);
