/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C's third held-out sample: the two poster readings of the items that said `poster: unread` as labels/c.first.third.posters.yaml
// and labels/c.second.third.posters.yaml, and those gold items replaced by the first reading where both agree on the
// facts. Only the gold file's appended part (c-331 on) is rewritten. Usage: node posters-gold.mjs <out-1.yaml> <out-2.yaml>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const LABELS = new URL('../../../../../main-server/eval/collection/labels/', import.meta.url);
const [onePath, twoPath] = process.argv.slice(2);
const facts = (x) => JSON.stringify([x.isEvent, x.sessions.map(({ placeText, ...rest }) => rest), x.periods.map(({ placeText, ...rest }) => rest)]);
const first = parse(readFileSync(onePath, 'utf8')).items;
const second = parse(readFileSync(twoPath, 'utf8')).items;
const comment = "# Labels of set C's third held-out sample by an agent that read the posts' poster images, never edited afterwards. Only the posts whose labels said `poster: unread`.";
writeFileSync(new URL('c.first.third.posters.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agent-poster-1', labelledOn: '2026-12-04', items: first }, { lineWidth: 0 })}`);
writeFileSync(new URL('c.second.third.posters.yaml', LABELS), `${comment}\n${stringify({ labeller: 'claude-agent-poster-2', labelledOn: '2026-12-04', items: second }, { lineWidth: 0 })}`);
// The readings differ on one place only: c-394's first sitting, "대운동장", which the first read as 종합운동장. No row of
// places.tsv names 대운동장, so rule 8 (never guess a place) settles it as none, the second reading, as the third reading
// settled c-380's "행정관 앞 잔디광장".
const SETTLED = new Map([['c-394', 'second']]);
const differ = first
  .filter((x, index) => facts(x) !== facts(second[index]) && !SETTLED.has(x.id))
  .map(({ id }) => id);
if (differ.length > 0) throw new Error(`the poster readings differ on ${differ.join(', ')}: a third reading is needed`);
for (const [index, item] of first.entries()) {
  if (SETTLED.get(item.id) === 'second') first[index] = { ...second[index], note: `Settled by rule 8 against the first poster reading's 종합운동장. ${second[index].note ?? ''}`.trim() };
}
const goldUrl = new URL('c.gold.yaml', LABELS);
const text = readFileSync(goldUrl, 'utf8');
const cut = text.indexOf('\n  - id: c-331\n');
const gold = parse(text);
const read = new Map(first.map((item) => [item.id, item]));
const added = gold.items
  .filter(({ id }) => Number(id.slice(2)) > 330)
  .map((item) => {
    const poster = read.get(item.id);
    return poster === undefined ? item : { ...poster, settledBy: item.settledBy, needsHuman: item.needsHuman, reason: item.reason };
  });
const tail = stringify({ items: added }, { lineWidth: 0 }).split('\n').slice(1).join('\n');
writeFileSync(goldUrl, `${text.slice(0, cut + 1)}${tail}`);
console.log('replaced', first.map(({ id }) => id).join(' '));
