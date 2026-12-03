/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 19: the user's ruling of 2026-12-03 on the gold file. A post announces an event only when it gives at
// least one day people gather: a period whose open days are unknown is not one. An item with only such periods becomes no
// event, its span kept in the note; an item that also has sittings keeps them and drops those periods. The first files
// stay as they are. Usage: node ruling-span.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const text = readFileSync(GOLD, 'utf8');
const gold = parse(text);
const changed = [];
for (const item of gold.items) {
  const spans = item.periods.filter(({ weekdays }) => weekdays === 'unknown');
  if (spans.length === 0) continue;
  const kept = item.periods.filter(({ weekdays }) => weekdays !== 'unknown');
  const written = spans.map(({ from, to }) => `${from}..${to}`).join(', ');
  const alone = item.sessions.length === 0 && kept.length === 0;
  item.periods = kept;
  if (alone) {
    item.announcesEvent = false;
    item.sessions = [];
    item.irregular = false;
  }
  const what = alone ? 'no day people gather, so no event' : 'its span without open days dropped';
  item.note = `Ruling 2026-12-03: the post gives only the span ${written} and ${what}. ${item.note ?? ''}`.trim();
  item.settledBy = 'ruling-2026-12-03';
  changed.push(`${item.id}${alone ? '' : ' (kept sittings)'}`);
}
writeFileSync(GOLD, `${text.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log(changed.length, changed.join(' '));
