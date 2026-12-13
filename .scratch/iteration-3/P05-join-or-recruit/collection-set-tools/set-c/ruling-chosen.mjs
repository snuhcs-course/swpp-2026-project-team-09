/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 21: the user's rulings of 2026-12-03 on what is an event, on the gold file. Of the posts they touch only
// c-199 changes: a sitting only for participants already chosen (the Field Trip's pre-session) is no event. The recruiting
// talks, the contests' open briefings and the volunteering days were labelled as the rulings say already.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { parse, stringify } = require('yaml');
const GOLD = new URL('../../../../../main-server/eval/collection/labels/c.gold.yaml', import.meta.url);
const text = readFileSync(GOLD, 'utf8');
const gold = parse(text);
const item = gold.items.find(({ id }) => id === 'c-199');
item.isEvent = false;
item.sessions = [];
item.periods = [];
item.irregular = false;
item.needsHuman = false;
item.reason = null;
item.settledBy = 'ruling-2026-12-03';
item.note = `Ruling 2026-12-03: a sitting only for participants already chosen (this Field Trip's pre-session) is no event. ${item.note ?? ''}`.trim();
writeFileSync(GOLD, `${text.split('\n')[0]}\n${stringify(gold, { lineWidth: 0 })}`);
console.log('c-199 is no event');
